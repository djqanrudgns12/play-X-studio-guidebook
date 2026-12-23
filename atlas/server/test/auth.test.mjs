import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import {
  authDeleteAccount,
  authGoogleCallback,
  authGoogleStart,
  authLogout,
  authMe,
  authProfile,
  authSync,
  clearJwksCache
} from '../auth.mjs'

const chatMigration = readFileSync(new URL('../../../migrations/0001_chat.sql', import.meta.url), 'utf8')
const authMigration = readFileSync(new URL('../../../migrations/0002_auth.sql', import.meta.url), 'utf8')
const ORIGIN = 'https://play-x-studio.pages.dev'
const CLIENT_ID = 'test-client-id.apps.googleusercontent.com'
const CLIENT_SECRET = 'test-client-secret'
const AUTH_SECRET = '0123456789abcdef0123456789abcdef'

class FakeD1 {
  db = new DatabaseSync(':memory:')
  constructor() {
    this.db.exec(chatMigration)
    this.db.exec(authMigration)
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
    CHAT_DB: db,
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

test('Google OAuth 전체 로그인·세션 조회·프로필 수정·동기화·로그아웃·탈퇴 흐름', async t => {
  const { db, signer, env } = await setup(t)
  const now = 1_766_000_000_000

  // 1. 비로그인 조회
  const guestRes = await authMe({ request: new Request(`${ORIGIN}/api/auth/me`), env }, { now })
  assert.equal(guestRes.status, 200)
  assert.deepEqual(await guestRes.json(), { enabled: true, user: null, state: null })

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
  const sessionRows = db.rows('sessions')
  assert.equal(sessionRows.length, 1)
  assert.notEqual(sessionRows[0].token_hash, sessionCookie.value)
  assert.match(sessionRows[0].token_hash, /^[a-f0-9]{64}$/)

  const cookieHeader = `${sessionCookieName}=${sessionCookie.value}`

  // 3. 로그인 후 /api/auth/me 조회
  const meRes = await authMe({ request: new Request(`${ORIGIN}/api/auth/me`, { headers: { Cookie: cookieHeader } }), env }, { now })
  assert.equal(meRes.status, 200)
  const meBody = await meRes.json()
  assert.equal(meBody.enabled, true)
  assert.equal(meBody.user.email, 'teacher@school.kr')
  assert.equal(meBody.user.name, '김교사')
  assert.equal(meBody.user.hasGoogleAvatar, true)
  assert.ok(meBody.user.avatar.startsWith('data:image/png;base64,'))
  assert.equal(meBody.state, null)

  // 4. 프로필 수정 및 Google 아바타 복원
  const profRes = await authProfile({
    request: new Request(`${ORIGIN}/api/auth/profile`, {
      method: 'PATCH',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ name: '박선생', role: '초등 5학년 게임 수업', avatar: '', avatarPreset: 'sparkles' })
    }),
    env
  }, { now: now + 1000 })
  assert.equal(profRes.status, 200)
  const profBody = await profRes.json()
  assert.equal(profBody.user.name, '박선생')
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
  assert.equal(db.rows('sessions').length, 0)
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
  assert.equal(db.rows('sessions').length, 0)
  assert.equal(db.rows('user_state').length, 0)
})

test('보안 검증: Open Redirect · CSRF · state 불일치 · 동의 취소 · 위조 서명 · 미인증 이메일 차단', async t => {
  const { signer, env } = await setup(t)
  const now = 1_766_000_000_000

  // Open Redirect 차단 -> #mypage 강제
  const evilStart = await completeLogin({ env, signer, now, returnTo: 'https://evil.example/steal' })
  assert.equal(evilStart.cbRes.headers.get('Location'), `${ORIGIN}/?auth=ok#mypage`)
  const cookie = `${evilStart.sessionCookieName}=${evilStart.cbCookies.get(evilStart.sessionCookieName).value}`

  // CSRF: 잘못된 Origin 차단
  const csrfProf = await authProfile({
    request: new Request(`${ORIGIN}/api/auth/profile`, {
      method: 'PATCH',
      headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ name: '해커' })
    }),
    env
  }, { now })
  assert.equal(csrfProf.status, 403)

  // 동의 취소 (access_denied)
  const cancelRes = await authGoogleCallback({
    request: new Request(`${ORIGIN}/api/auth/callback?error=access_denied`),
    env
  }, { now })
  assert.equal(cancelRes.status, 302)
  assert.equal(cancelRes.headers.get('Location'), `${ORIGIN}/?auth_error=cancelled#mypage`)

  // state 변조 차단
  const startRes = await authGoogleStart({ request: new Request(`${ORIGIN}/api/auth/google`), env }, { now })
  const oauthCookie = parseSetCookies(startRes).get('__Host-px_oauth').value
  const badStateRes = await authGoogleCallback({
    request: new Request(`${ORIGIN}/api/auth/callback?code=abc&state=wrong-state`, {
      headers: { Cookie: `__Host-px_oauth=${oauthCookie}` }
    }),
    env
  }, { now })
  assert.equal(badStateRes.headers.get('Location'), `${ORIGIN}/?auth_error=expired#mypage`)

  // 미인증 이메일 차단
  const unverified = await completeLogin({ env, signer, now: now + 100, claims: { email_verified: false } })
  assert.equal(unverified.cbRes.headers.get('Location'), `${ORIGIN}/?auth_error=verify#mypage`)

  // 다른 키로 서명된 위조 JWT 차단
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
  assert.deepEqual(await meOff.json(), { enabled: false, user: null, state: null })
  const startOff = await authGoogleStart({ request: new Request(`${ORIGIN}/api/auth/google`), env: disabledEnv })
  assert.equal(startOff.headers.get('Location'), `${ORIGIN}/?auth_error=unavailable#mypage`)
})
