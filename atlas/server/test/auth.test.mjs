import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import {
  authDeleteAccount,
  authGoogleCallback,
  authGoogleStart,
  authLogin,
  authLogout,
  authMe,
  authProfile,
  authRegister,
  authSync,
  clearJwksCache
} from '../auth.mjs'

const appMigration1 = readFileSync(new URL('../../../migrations/app/0001_community_core.sql', import.meta.url), 'utf8')
const appMigration2 = readFileSync(new URL('../../../migrations/app/0002_auth_unified_and_attachments.sql', import.meta.url), 'utf8')
const ORIGIN = 'https://play-x-studio.pages.dev'
const CLIENT_ID = 'test-client-id.apps.googleusercontent.com'
const CLIENT_SECRET = 'test-client-secret'
const AUTH_SECRET = '0123456789abcdef0123456789abcdef'

class FakeD1 {
  db = new DatabaseSync(':memory:')
  constructor() {
    this.db.exec('PRAGMA foreign_keys = ON;')
    this.db.exec(appMigration1)
    this.db.exec(appMigration2)
  }
  prepare(sql) {
    return {
      bind: (...values) => {
        const args = []
        const stmt = this.db.prepare(sql.replace(/\?(\d*)/g, (_, i) => {
          args.push(values[i ? Number(i) - 1 : args.length])
          return '?'
        }))
        return {
          first: () => stmt.get(...args) ?? null,
          all: () => ({ results: stmt.all(...args) }),
          run: () => stmt.run(...args)
        }
      }
    }
  }
  async batch(commands) {
    this.db.exec('BEGIN')
    try {
      const out = commands.map(q => q.all())
      this.db.exec('COMMIT')
      return out
    } catch (err) {
      this.db.exec('ROLLBACK')
      throw err
    }
  }
  rows(table) {
    return this.db.prepare('SELECT * FROM ' + table).all()
  }
}

function b64u(input) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input)
  return Buffer.from(bytes).toString('base64url')
}

async function createSigner(kid = 'key-1') {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify']
  )
  const pubJwk = await crypto.subtle.exportKey('jwk', pair.publicKey)
  pubJwk.kid = kid
  pubJwk.alg = 'RS256'
  pubJwk.use = 'sig'
  async function signJwt(payload, headerOverrides = {}) {
    const header = { alg: 'RS256', typ: 'JWT', kid, ...headerOverrides }
    const signingInput = b64u(JSON.stringify(header)) + '.' + b64u(JSON.stringify(payload))
    const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(signingInput))
    return signingInput + '.' + b64u(sig)
  }
  return { jwk: pubJwk, signJwt }
}

function parseSetCookies(res) {
  const list = res.headers.getSetCookie ? res.headers.getSetCookie() : []
  const map = new Map()
  for (const line of list) {
    const [pair] = line.split(';')
    const idx = pair.indexOf('=')
    if (idx > 0) map.set(pair.slice(0, idx).trim(), { value: pair.slice(idx + 1).trim(), raw: line })
  }
  return map
}

async function setup(t, envOverrides = {}) {
  clearJwksCache()
  const db = new FakeD1()
  t.after(() => db.db.close())
  const signer = await createSigner('test-kid-1')
  const env = {
    AUTH_ENABLED: '1',
    GOOGLE_CLIENT_ID: CLIENT_ID,
    GOOGLE_CLIENT_SECRET: CLIENT_SECRET,
    AUTH_SECRET,
    APP_DB: db,
    ...envOverrides
  }
  return { db, signer, env }
}

async function completeLogin({ env, signer, now = 1_766_000_000_000, returnTo = '#mypage', claims = {}, origin = ORIGIN, avatarOk = true }) {
  const startUrl = `${origin}/api/auth/google${returnTo ? '?returnTo=' + encodeURIComponent(returnTo) : ''}`
  const startRes = await authGoogleStart({ request: new Request(startUrl), env }, { now })
  assert.equal(startRes.status, 302)
  const googleLoc = new URL(startRes.headers.get('Location'))
  assert.equal(googleLoc.origin, 'https://accounts.google.com')
  assert.equal(googleLoc.searchParams.get('scope'), 'openid email profile')
  assert.equal(googleLoc.searchParams.get('code_challenge_method'), 'S256')
  assert.equal(googleLoc.searchParams.get('prompt'), 'select_account')
  const state = googleLoc.searchParams.get('state')
  const nonce = googleLoc.searchParams.get('nonce')
  const oauthCookieName = origin.startsWith('https:') ? '__Host-px_oauth' : 'px_oauth'
  const startCookies = parseSetCookies(startRes)
  assert.ok(startCookies.has(oauthCookieName))

  const idToken = await signer.signJwt({
    iss: 'https://accounts.google.com',
    aud: CLIENT_ID,
    sub: 'google-sub-12345',
    email: 'teacher@school.kr',
    email_verified: true,
    name: '김교사',
    picture: 'https://lh3.googleusercontent.com/a/photo=s96-c',
    nonce,
    iat: Math.floor(now / 1000) - 5,
    exp: Math.floor(now / 1000) + 3600,
    ...claims
  })

  const seenUrls = []
  const fakeFetch = async (url, init) => {
    const u = String(url)
    seenUrls.push(u)
    if (u === 'https://oauth2.googleapis.com/token') {
      const form = new URLSearchParams(init.body)
      assert.equal(form.get('code'), 'auth-code-xyz')
      assert.equal(form.get('client_id'), CLIENT_ID)
      assert.equal(form.get('client_secret'), CLIENT_SECRET)
      assert.ok(form.get('code_verifier').length >= 32)
      return Response.json({ id_token: idToken, access_token: 'unused' })
    }
    if (u === 'https://www.googleapis.com/oauth2/v3/certs') {
      return Response.json({ keys: [signer.jwk] })
    }
    if (u.startsWith('https://lh3.googleusercontent.com/')) {
      if (!avatarOk) return new Response('not found', { status: 404 })
      return new Response(new Uint8Array([1, 2, 3, 4]), {
        status: 200,
        headers: { 'Content-Type': 'image/png' }
      })
    }
    throw Error('unexpected fetch: ' + u)
  }

  const cbReq = new Request(`${origin}/api/auth/callback?code=auth-code-xyz&state=${encodeURIComponent(state)}`, {
    headers: { Cookie: `${oauthCookieName}=${startCookies.get(oauthCookieName).value}` }
  })
  const cbRes = await authGoogleCallback({ request: cbReq, env }, { now, fetch: fakeFetch })
  const cbCookies = parseSetCookies(cbRes)
  const sessionCookieName = origin.startsWith('https:') ? '__Host-px_session' : 'px_session'
  return { startRes, cbRes, cbCookies, sessionCookieName, seenUrls }
}

test('Google OAuth 전체 로그인·세션 조회·프로필 수정·동기화·로그아웃·탈퇴 흐름 (APP_DB 통합)', async t => {
  const { db, signer, env } = await setup(t)
  const now = 1_766_000_000_000

  // 1. 비로그인 조회
  const guestRes = await authMe({ request: new Request(`${ORIGIN}/api/auth/me`), env }, { now })
  assert.equal(guestRes.status, 200)
  const guestBody = await guestRes.json()
  assert.equal(guestBody.enabled, true)
  assert.equal(guestBody.user, null)
  assert.equal(guestBody.state, null)
  assert.deepEqual(guestBody.providers, { google: true, email: true })

  // 2. OAuth 로그인 완료
  const { cbRes, cbCookies, sessionCookieName, seenUrls } = await completeLogin({ env, signer, now, returnTo: '#mypage/profile' })
  assert.equal(cbRes.status, 302)
  assert.equal(cbRes.headers.get('Location'), `${ORIGIN}/?auth=ok#mypage/profile`)
  assert.ok(seenUrls.some(u => u.includes('=s160-c')))
  const sessionCookie = cbCookies.get(sessionCookieName)
  assert.ok(sessionCookie?.value)
  assert.match(sessionCookie.raw, /HttpOnly/)
  assert.match(sessionCookie.raw, /Secure/)
  assert.match(sessionCookie.raw, /SameSite=Lax/)
  assert.match(cbCookies.get('__Host-px_oauth').raw, /Max-Age=0/)

  // DB에 세션 원문이 저장되지 않았는지 확인
  const sessionRows = db.rows('user_sessions')
  assert.equal(sessionRows.length, 1)
  assert.notEqual(sessionRows[0].token_hash, sessionCookie.value)
  assert.match(sessionRows[0].token_hash, /^[a-f0-9]{64}$/)

  const cookieHeader = `${sessionCookieName}=${sessionCookie.value}`

  // 3. 로그인 후 /api/auth/me 조회 (프런트 호환 필드 + RBAC 권한 포함)
  const meRes = await authMe({ request: new Request(`${ORIGIN}/api/auth/me`, { headers: { Cookie: cookieHeader } }), env }, { now })
  assert.equal(meRes.status, 200)
  const meBody = await meRes.json()
  assert.equal(meBody.enabled, true)
  assert.equal(meBody.user.email, 'teacher@school.kr')
  assert.equal(meBody.user.name, '김교사')
  assert.equal(meBody.user.role, '수업 게임 제작자')
  assert.equal(meBody.user.roleId, 'member')
  assert.equal(meBody.user.roleRank, 10)
  assert.ok(meBody.user.permissions.includes('post:create'))
  assert.equal(meBody.user.hasGoogleAvatar, true)
  assert.ok(meBody.user.avatar.startsWith('data:image/png;base64,'))
  assert.equal(meBody.state, null)

  // 4. 프로필 수정 및 Google 아바타 복원
  const profRes = await authProfile({
    request: new Request(`${ORIGIN}/api/auth/profile`, {
      method: 'PATCH',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ name: '박선생', role: '초등 5학년 게임 수업', schoolLevel: 'elementary', avatar: '', avatarPreset: 'sparkles' })
    }),
    env
  }, { now: now + 1000 })
  assert.equal(profRes.status, 200)
  const profBody = await profRes.json()
  assert.equal(profBody.user.name, '박선생')
  assert.equal(profBody.user.role, '초등 5학년 게임 수업')
  assert.equal(profBody.user.schoolLevel, 'elementary')
  assert.equal(profBody.user.avatar, '')
  assert.equal(profBody.user.avatarPreset, 'sparkles')

  const restoreRes = await authProfile({
    request: new Request(`${ORIGIN}/api/auth/profile`, {
      method: 'PATCH',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ restoreGoogleAvatar: true })
    }),
    env
  }, { now: now + 2000 })
  assert.equal(restoreRes.status, 200)
  assert.ok((await restoreRes.json()).user.avatar.startsWith('data:image/png;base64,'))

  // 5. 학습 상태 동기화
  const syncRes = await authSync({
    request: new Request(`${ORIGIN}/api/auth/sync`, {
      method: 'PUT',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        saved: ['vibe', 'unity', 'vibe'],
        progress: { v: 1, items: { vibe: { h: 'abc123', c: [2, 0, 2] } } },
        level: 'expert',
        large: true
      })
    }),
    env
  }, { now: now + 3000 })
  assert.equal(syncRes.status, 200)
  const syncBody = await syncRes.json()
  assert.deepEqual(syncBody.state.saved, ['vibe', 'unity'])
  assert.deepEqual(syncBody.state.progress.items.vibe.c, [0, 2])
  assert.equal(syncBody.state.level, 'expert')
  assert.equal(syncBody.state.large, true)
  assert.equal(syncBody.state.version, 1)

  // 6. 로그아웃 후 세션 무효화
  const outRes = await authLogout({
    request: new Request(`${ORIGIN}/api/auth/logout`, {
      method: 'POST',
      headers: { Origin: ORIGIN, Cookie: cookieHeader }
    }),
    env
  })
  assert.equal(outRes.status, 200)
  assert.equal(db.rows('user_sessions').length, 0)
  const afterOut = await authMe({ request: new Request(`${ORIGIN}/api/auth/me`, { headers: { Cookie: cookieHeader } }), env }, { now: now + 4000 })
  assert.equal((await afterOut.json()).user, null)

  // 7. 재로그인 시 커스텀 이름 유지 확인 후 회원 탈퇴
  const relogin = await completeLogin({ env, signer, now: now + 5000 })
  const cookie2 = `${sessionCookieName}=${relogin.cbCookies.get(sessionCookieName).value}`
  const me2 = await (await authMe({ request: new Request(`${ORIGIN}/api/auth/me`, { headers: { Cookie: cookie2 } }), env }, { now: now + 5100 })).json()
  assert.equal(me2.user.name, '박선생')
  assert.equal(me2.state.version, 1)

  const delRes = await authDeleteAccount({
    request: new Request(`${ORIGIN}/api/auth/account`, {
      method: 'DELETE',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: cookie2 },
      body: JSON.stringify({ confirm: true })
    }),
    env
  }, { now: now + 6000 })
  assert.equal(delRes.status, 200)
  assert.equal(db.rows('users').length, 0)
  assert.equal(db.rows('user_sessions').length, 0)
  assert.equal(db.rows('user_state').length, 0)
})

test('이메일 회원가입·로그인 · PBKDF2 해시 · 관리자 승격 차단 · 정지 계정 차단', async t => {
  const { db, env } = await setup(t)
  const now = 1_766_100_000_000

  // 약한 비밀번호 거부
  const weakRes = await authRegister({
    request: new Request(`${ORIGIN}/api/auth/register`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'new@school.kr', password: 'onlyletters', name: '이교사' })
    }),
    env
  }, { now })
  assert.equal(weakRes.status, 400)

  // 정상 가입 (클라이언트가 roleId: 'super_admin'을 보내도 무시되고 member로 고정)
  const regRes = await authRegister({
    request: new Request(`${ORIGIN}/api/auth/register`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'Teacher2@School.KR',
        password: 'PlayX2026!password',
        name: '이교사',
        nickname: '코딩선생',
        schoolLevel: 'middle',
        roleId: 'super_admin'
      })
    }),
    env
  }, { now })
  assert.equal(regRes.status, 201)
  const regBody = await regRes.json()
  assert.equal(regBody.user.email, 'teacher2@school.kr')
  assert.equal(regBody.user.nickname, '코딩선생')
  assert.equal(regBody.user.roleId, 'member')
  assert.equal(regBody.user.authProvider, 'email')

  // DB에 비밀번호 평문이 아니라 PBKDF2 해시만 저장되었는지 확인
  const stored = db.rows('users')[0]
  assert.ok(stored.password_hash.startsWith('pbkdf2_sha256$100000$'))
  assert.ok(!stored.password_hash.includes('PlayX2026!password'))
  // 최고 관리자는 자동 등록되지 않음 확인
  assert.equal(db.rows('admin_profiles').length, 0)

  // 중복 이메일 차단
  const dupEmail = await authRegister({
    request: new Request(`${ORIGIN}/api/auth/register`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'teacher2@school.kr', password: 'PlayX2026!password', name: '다른사람' })
    }),
    env
  }, { now: now + 100 })
  assert.equal(dupEmail.status, 409)

  // 잘못된 비밀번호 로그인 차단
  const badPw = await authLogin({
    request: new Request(`${ORIGIN}/api/auth/login`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'teacher2@school.kr', password: 'WrongPassword99' })
    }),
    env
  }, { now: now + 200 })
  assert.equal(badPw.status, 401)

  // 정상 로그인 및 쿠키 발급
  const okLogin = await authLogin({
    request: new Request(`${ORIGIN}/api/auth/login`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'TEACHER2@school.kr', password: 'PlayX2026!password' })
    }),
    env
  }, { now: now + 300 })
  assert.equal(okLogin.status, 200)
  const loginCookies = parseSetCookies(okLogin)
  const sessionVal = loginCookies.get('__Host-px_session')?.value
  assert.ok(sessionVal)

  // 계정 정지 시 로그인 및 기존 세션 즉시 차단
  db.db.prepare(`UPDATE users SET status = 'suspended' WHERE id = ?`).run(stored.id)
  const meSuspended = await authMe({
    request: new Request(`${ORIGIN}/api/auth/me`, { headers: { Cookie: `__Host-px_session=${sessionVal}` } }),
    env
  }, { now: now + 400 })
  assert.equal((await meSuspended.json()).user, null)

  const loginSuspended = await authLogin({
    request: new Request(`${ORIGIN}/api/auth/login`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'teacher2@school.kr', password: 'PlayX2026!password' })
    }),
    env
  }, { now: now + 500 })
  assert.equal(loginSuspended.status, 403)
})

test('Turnstile 검증: 토큰 누락·action 불일치·hostname 불일치 차단 및 정상 통과', async t => {
  const { env } = await setup(t, {
    TURNSTILE_ENABLED: '1',
    TURNSTILE_SITE_KEY: '0x4AAAAAA_test_sitekey',
    TURNSTILE_SECRET: '0x4AAAAAA_test_secret',
    TURNSTILE_HOSTNAMES: 'play-x-studio.pages.dev,localhost'
  })
  const now = 1_766_200_000_000

  // 토큰 누락 -> 400
  const missingRes = await authRegister({
    request: new Request(`${ORIGIN}/api/auth/register`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'ts@school.kr', password: 'PlayX2026!password', name: '검증교사' })
    }),
    env
  }, { now })
  assert.equal(missingRes.status, 400)

  // action 불일치 -> 403
  const wrongAction = await authRegister({
    request: new Request(`${ORIGIN}/api/auth/register`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'ts@school.kr',
        password: 'PlayX2026!password',
        name: '검증교사',
        turnstileToken: 'tok-1'
      })
    }),
    env
  }, {
    now,
    fetch: async () => Response.json({ success: true, action: 'login', hostname: 'play-x-studio.pages.dev' })
  })
  assert.equal(wrongAction.status, 403)

  // 운영 요청에서 localhost hostname 응답 -> 403 차단
  const wrongHost = await authRegister({
    request: new Request(`${ORIGIN}/api/auth/register`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'ts@school.kr',
        password: 'PlayX2026!password',
        name: '검증교사',
        turnstileToken: 'tok-2'
      })
    }),
    env
  }, {
    now,
    fetch: async () => Response.json({ success: true, action: 'register', hostname: 'localhost' })
  })
  assert.equal(wrongHost.status, 403)

  // 정상 siteverify -> 201
  const okRes = await authRegister({
    request: new Request(`${ORIGIN}/api/auth/register`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'ts@school.kr',
        password: 'PlayX2026!password',
        name: '검증교사',
        turnstileToken: 'tok-valid'
      })
    }),
    env
  }, {
    now,
    fetch: async (url, init) => {
      assert.equal(String(url), 'https://challenges.cloudflare.com/turnstile/v0/siteverify')
      const form = new URLSearchParams(init.body)
      assert.equal(form.get('secret'), '0x4AAAAAA_test_secret')
      assert.equal(form.get('response'), 'tok-valid')
      return Response.json({ success: true, action: 'register', hostname: 'play-x-studio.pages.dev' })
    }
  })
  assert.equal(okRes.status, 201)
})

test('보안 검증: Open Redirect · CSRF · state 불일치 · 동의 취소 · 위조 서명 · 미인증 이메일 차단', async t => {
  const { signer, env } = await setup(t)
  const now = 1_766_000_000_000

  const evilStart = await completeLogin({ env, signer, now, returnTo: 'https://evil.example/steal' })
  assert.equal(evilStart.cbRes.headers.get('Location'), `${ORIGIN}/?auth=ok#mypage`)
  const cookie = `${evilStart.sessionCookieName}=${evilStart.cbCookies.get(evilStart.sessionCookieName).value}`

  const csrfProf = await authProfile({
    request: new Request(`${ORIGIN}/api/auth/profile`, {
      method: 'PATCH',
      headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ name: '해커' })
    }),
    env
  }, { now })
  assert.equal(csrfProf.status, 403)

  const cancelRes = await authGoogleCallback({
    request: new Request(`${ORIGIN}/api/auth/callback?error=access_denied`),
    env
  }, { now })
  assert.equal(cancelRes.status, 302)
  assert.equal(cancelRes.headers.get('Location'), `${ORIGIN}/?auth_error=cancelled#mypage`)

  const startRes = await authGoogleStart({ request: new Request(`${ORIGIN}/api/auth/google`), env }, { now })
  const oauthCookie = parseSetCookies(startRes).get('__Host-px_oauth').value
  const badStateRes = await authGoogleCallback({
    request: new Request(`${ORIGIN}/api/auth/callback?code=abc&state=wrong-state`, {
      headers: { Cookie: `__Host-px_oauth=${oauthCookie}` }
    }),
    env
  }, { now })
  assert.equal(badStateRes.headers.get('Location'), `${ORIGIN}/?auth_error=expired#mypage`)

  const unverified = await completeLogin({ env, signer, now: now + 100, claims: { email_verified: false } })
  assert.equal(unverified.cbRes.headers.get('Location'), `${ORIGIN}/?auth_error=verify#mypage`)

  const fakeSigner = await createSigner('test-kid-1')
  const start2 = await authGoogleStart({ request: new Request(`${ORIGIN}/api/auth/google`), env }, { now })
  const loc2 = new URL(start2.headers.get('Location'))
  const oauth2 = parseSetCookies(start2).get('__Host-px_oauth').value
  const forgedJwt = await fakeSigner.signJwt({
    iss: 'https://accounts.google.com',
    aud: CLIENT_ID,
    sub: 'sub-999',
    email: 'a@b.kr',
    email_verified: true,
    nonce: loc2.searchParams.get('nonce'),
    exp: Math.floor(now / 1000) + 600
  })
  const forgedRes = await authGoogleCallback({
    request: new Request(`${ORIGIN}/api/auth/callback?code=c&state=${loc2.searchParams.get('state')}`, {
      headers: { Cookie: `__Host-px_oauth=${oauth2}` }
    }),
    env
  }, {
    now,
    fetch: async url => {
      if (String(url) === 'https://oauth2.googleapis.com/token') return Response.json({ id_token: forgedJwt })
      if (String(url) === 'https://www.googleapis.com/oauth2/v3/certs') return Response.json({ keys: [signer.jwk] })
      throw Error('unexpected')
    }
  })
  assert.equal(forgedRes.headers.get('Location'), `${ORIGIN}/?auth_error=verify#mypage`)
})

test('로컬 HTTP(localhost) 개발 쿠키 분기 및 기능 비활성화 상태 안전 폴백', async t => {
  const { signer, env } = await setup(t)
  const local = await completeLogin({ env, signer, origin: 'http://localhost:8788' })
  assert.equal(local.cbRes.status, 302)
  assert.equal(local.sessionCookieName, 'px_session')
  assert.doesNotMatch(local.cbCookies.get('px_session').raw, /Secure/)

  const disabledEnv = { ...env, AUTH_ENABLED: '0' }
  const meOff = await authMe({ request: new Request(`${ORIGIN}/api/auth/me`), env: disabledEnv })
  const meOffBody = await meOff.json()
  assert.equal(meOffBody.enabled, false)
  assert.equal(meOffBody.user, null)
  assert.equal(meOffBody.state, null)
  const startOff = await authGoogleStart({ request: new Request(`${ORIGIN}/api/auth/google`), env: disabledEnv })
  assert.equal(startOff.headers.get('Location'), `${ORIGIN}/?auth_error=unavailable#mypage`)
})
