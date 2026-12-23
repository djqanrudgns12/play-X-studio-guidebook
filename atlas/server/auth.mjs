// Play-X Studio Google OAuth 2.0 (Authorization Code + PKCE + OIDC JWKS) · 세션 · 프로필 · 동기화 서버
const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { fatal: true })

const OAUTH_TTL_MS = 10 * 60 * 1000
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000
const SESSION_REFRESH_MS = 24 * 60 * 60 * 1000
const JWKS_TTL_MS = 60 * 60 * 1000
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs'
const ALLOWED_PRESETS = new Set(['user', 'sparkles', 'compass', 'book-open', 'box', 'layers'])
const ALLOWED_AVATAR_MIMES = new Set(['image/webp', 'image/jpeg', 'image/png'])
const DATA_AVATAR_RE = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/
const HASH_RETURN_RE = /^#[a-zA-Z0-9/_-]{0,120}$/
const ITEM_ID_RE = /^[a-z0-9-]{1,64}$/
const DEFAULT_ROLE = '수업 게임 제작자'
const MAX_AVATAR_DATA_LEN = 96 * 1024
const MAX_GOOGLE_AVATAR_BYTES = 128 * 1024
const MAX_PROFILE_BODY = 110 * 1024
const MAX_SYNC_BODY = 36 * 1024
const MAX_SMALL_BODY = 4 * 1024

const BASE_HEADERS = {
  'Cache-Control': 'no-store, no-transform',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Resource-Policy': 'same-origin'
}

let jwksCache = { keys: null, fetchedAt: 0 }

export function clearJwksCache() {
  jwksCache = { keys: null, fetchedAt: 0 }
}

function makeHeaders(extra = [], base = BASE_HEADERS) {
  const h = new Headers(base)
  for (const [k, v] of extra) h.append(k, v)
  return h
}

function jsonResp(body, status = 200, extraHeaders = []) {
  const h = makeHeaders(extraHeaders)
  h.set('Content-Type', 'application/json; charset=utf-8')
  return new Response(JSON.stringify(body), { status, headers: h })
}

function fail(status, code, message, extraHeaders = []) {
  return jsonResp({ error: { code, message } }, status, extraHeaders)
}

function redirectResp(location, extraHeaders = []) {
  const h = makeHeaders(extraHeaders)
  h.set('Location', location)
  return new Response(null, { status: 302, headers: h })
}

function bytesToB64(bytes) {
  let out = ''
  const chunk = 0x2000
  for (let i = 0; i < bytes.length; i += chunk) {
    out += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(out)
}

function bytesToB64u(bytes) {
  return bytesToB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64uToBytes(str) {
  if (typeof str !== 'string' || !/^[A-Za-z0-9_-]+$/.test(str)) throw Error('invalid_b64u')
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4))
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function bytesToHex(bytes) {
  let s = ''
  for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0')
  return s
}

function randomToken(numBytes = 32) {
  const bytes = new Uint8Array(numBytes)
  crypto.getRandomValues(bytes)
  return bytesToB64u(bytes)
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const ab = encoder.encode(a)
  const bb = encoder.encode(b)
  const len = Math.max(ab.length, bb.length)
  let diff = ab.length ^ bb.length
  for (let i = 0; i < len; i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0)
  return diff === 0
}

async function hmacBytes(secret, text) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(text)))
}

async function hmacHex(secret, text) {
  return bytesToHex(await hmacBytes(secret, text))
}

async function sha256B64u(text) {
  const buf = await crypto.subtle.digest('SHA-256', encoder.encode(text))
  return bytesToB64u(new Uint8Array(buf))
}

async function signPayload(secret, obj) {
  const body = bytesToB64u(encoder.encode(JSON.stringify(obj)))
  const sig = bytesToB64u(await hmacBytes(secret, 'px-oauth-v1:' + body))
  return body + '.' + sig
}

async function verifyPayload(secret, token) {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [body, sig] = parts
  const expected = bytesToB64u(await hmacBytes(secret, 'px-oauth-v1:' + body))
  if (!timingSafeEqualStr(sig, expected)) return null
  try {
    return JSON.parse(decoder.decode(b64uToBytes(body)))
  } catch {
    return null
  }
}

function isLocalHostname(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]'
}

function cookieContext(url) {
  const secure = url.protocol === 'https:'
  const allowed = secure || isLocalHostname(url.hostname)
  return {
    allowed,
    secure,
    sessionName: secure ? '__Host-px_session' : 'px_session',
    oauthName: secure ? '__Host-px_oauth' : 'px_oauth'
  }
}

function formatCookie(name, value, { secure, maxAge }) {
  const parts = [`${name}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`]
  if (secure) parts.push('Secure')
  return parts.join('; ')
}

function parseCookies(header) {
  const map = new Map()
  if (!header) return map
  for (const raw of header.split(';')) {
    const idx = raw.indexOf('=')
    if (idx <= 0) continue
    const k = raw.slice(0, idx).trim()
    const v = raw.slice(idx + 1).trim()
    if (k && !map.has(k)) map.set(k, v)
  }
  return map
}

function sanitizeReturnTo(raw) {
  if (typeof raw !== 'string') return '#mypage'
  const trimmed = raw.trim()
  return HASH_RETURN_RE.test(trimmed) ? trimmed : '#mypage'
}

function buildAppRedirect(origin, hash, query = {}) {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) {
    if (v != null && v !== '') params.set(k, String(v))
  }
  const qs = params.toString()
  return `${origin}/${qs ? '?' + qs : ''}${sanitizeReturnTo(hash)}`
}

function isConfigured(env) {
  return Boolean(
    env?.AUTH_ENABLED === '1' &&
    env?.GOOGLE_CLIENT_ID?.trim() &&
    env?.GOOGLE_CLIENT_SECRET?.trim() &&
    env?.AUTH_SECRET?.trim()?.length >= 16 &&
    env?.CHAT_DB?.prepare &&
    env?.CHAT_DB?.batch
  )
}

function requireSameOrigin(request, url, allowMissing = false) {
  const origin = request.headers.get('Origin')
  if (origin === null) return allowMissing
  return origin === url.origin
}

async function readJsonBody(request, maxBytes) {
  const ct = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
  if (ct !== 'application/json') return fail(415, 'json', 'JSON 형식으로 보내 주십시오.')
  const cl = Number(request.headers.get('Content-Length'))
  if (Number.isFinite(cl) && cl > maxBytes) return fail(413, 'too_large', '요청 크기를 줄여 주십시오.')
  if (!request.body) return fail(400, 'invalid', '요청 본문이 비어 있습니다.')
  const reader = request.body.getReader()
  const buf = new Uint8Array(maxBytes)
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (size + value.length > maxBytes) {
        void reader.cancel().catch(() => {})
        return fail(413, 'too_large', '요청 크기를 줄여 주십시오.')
      }
      buf.set(value, size)
      size += value.length
    }
    const text = decoder.decode(buf.subarray(0, size))
    const parsed = JSON.parse(text)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return fail(400, 'invalid', '요청 형식을 확인해 주십시오.')
    }
    return parsed
  } catch {
    return fail(400, 'invalid', '요청 형식을 확인해 주십시오.')
  } finally {
    reader.releaseLock()
  }
}

async function getGoogleJwk(kid, now, fetchImpl) {
  const findKey = list => Array.isArray(list) ? list.find(k => k.kid === kid && k.kty === 'RSA') : null
  if (jwksCache.keys && now - jwksCache.fetchedAt < JWKS_TTL_MS) {
    const hit = findKey(jwksCache.keys)
    if (hit) return hit
  }
  const res = await fetchImpl(GOOGLE_JWKS_URL, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(6000)
  })
  if (!res.ok) throw Error('jwks_fetch_failed')
  const data = await res.json()
  if (!Array.isArray(data?.keys)) throw Error('jwks_invalid')
  jwksCache = { keys: data.keys, fetchedAt: now }
  return findKey(data.keys)
}

export async function verifyGoogleIdToken(idToken, { clientId, nonce, now = Date.now(), fetchImpl = fetch }) {
  if (typeof idToken !== 'string') throw Error('id_token_missing')
  const parts = idToken.split('.')
  if (parts.length !== 3) throw Error('id_token_format')
  const [hPart, pPart, sPart] = parts
  const header = JSON.parse(decoder.decode(b64uToBytes(hPart)))
  const payload = JSON.parse(decoder.decode(b64uToBytes(pPart)))
  if (header?.alg !== 'RS256' || typeof header?.kid !== 'string' || !header.kid) {
    throw Error('id_token_alg')
  }
  const jwk = await getGoogleJwk(header.kid, now, fetchImpl)
  if (!jwk) throw Error('id_token_kid')
  const pubKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  )
  const validSig = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    pubKey,
    b64uToBytes(sPart),
    encoder.encode(hPart + '.' + pPart)
  )
  if (!validSig) throw Error('id_token_signature')
  if (payload.iss !== 'https://accounts.google.com' && payload.iss !== 'accounts.google.com') {
    throw Error('id_token_iss')
  }
  if (payload.aud !== clientId) throw Error('id_token_aud')
  if (typeof payload.exp !== 'number' || payload.exp * 1000 <= now - 30_000) throw Error('id_token_exp')
  if (typeof payload.iat === 'number' && payload.iat * 1000 > now + 300_000) throw Error('id_token_iat')
  if (!timingSafeEqualStr(payload.nonce ?? '', nonce)) throw Error('id_token_nonce')
  if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 255) throw Error('id_token_sub')
  if (typeof payload.email !== 'string' || !payload.email || payload.email.length > 254) throw Error('id_token_email')
  if (payload.email_verified !== true) throw Error('id_token_email_unverified')
  return {
    sub: payload.sub,
    email: payload.email,
    emailVerified: true,
    name: typeof payload.name === 'string' ? payload.name : '',
    picture: typeof payload.picture === 'string' ? payload.picture : ''
  }
}

async function fetchGoogleAvatar(pictureUrl, fetchImpl) {
  if (!pictureUrl || typeof pictureUrl !== 'string') return ''
  let parsed
  try {
    parsed = new URL(pictureUrl)
  } catch {
    return ''
  }
  if (parsed.protocol !== 'https:') return ''
  const host = parsed.hostname.toLowerCase()
  if (host !== 'lh3.googleusercontent.com' && !host.endsWith('.googleusercontent.com')) return ''
  try {
    const sized = parsed.href.replace(/=s\d+-c$/, '=s160-c')
    const res = await fetchImpl(sized, {
      redirect: 'manual',
      signal: AbortSignal.timeout(3000)
    })
    if (!res.ok || res.status !== 200) return ''
    const mime = res.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
    if (!ALLOWED_AVATAR_MIMES.has(mime)) return ''
    const buf = new Uint8Array(await res.arrayBuffer())
    if (buf.length === 0 || buf.length > MAX_GOOGLE_AVATAR_BYTES) return ''
    const dataUrl = `data:${mime};base64,${bytesToB64(buf)}`
    return dataUrl.length <= MAX_AVATAR_DATA_LEN ? dataUrl : ''
  } catch {
    return ''
  }
}

function formatUser(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    avatar: row.avatar_data || '',
    avatarPreset: ALLOWED_PRESETS.has(row.avatar_preset) ? row.avatar_preset : 'user',
    hasGoogleAvatar: Boolean(row.google_avatar_data),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastLoginAt: row.last_login_at
  }
}

function formatState(row) {
  if (!row) return null
  let saved = []
  let progress = { v: 1, items: {} }
  try {
    const parsedSaved = JSON.parse(row.saved_json)
    if (Array.isArray(parsedSaved)) saved = parsedSaved
  } catch {}
  try {
    const parsedProgress = JSON.parse(row.progress_json)
    if (parsedProgress && parsedProgress.v === 1 && parsedProgress.items && typeof parsedProgress.items === 'object') {
      progress = parsedProgress
    }
  } catch {}
  return {
    saved,
    progress,
    level: row.level === 'expert' ? 'expert' : '',
    large: Boolean(row.large),
    version: row.version,
    updatedAt: row.updated_at
  }
}

function validateSaved(raw) {
  if (!Array.isArray(raw)) return null
  const out = []
  const seen = new Set()
  for (const item of raw) {
    if (typeof item !== 'string' || !ITEM_ID_RE.test(item)) return null
    if (!seen.has(item)) {
      seen.add(item)
      out.push(item)
      if (out.length > 500) return null
    }
  }
  return out
}

function validateProgress(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.v !== 1) return null
  if (!raw.items || typeof raw.items !== 'object' || Array.isArray(raw.items)) return null
  const entries = Object.entries(raw.items)
  if (entries.length > 300) return null
  const clean = {}
  for (const [id, entry] of entries) {
    if (!ITEM_ID_RE.test(id)) return null
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null
    if (typeof entry.h !== 'string' || entry.h.length < 1 || entry.h.length > 24) return null
    if (!Array.isArray(entry.c) || entry.c.length > 100) return null
    const nums = []
    const seen = new Set()
    for (const n of entry.c) {
      if (!Number.isInteger(n) || n < 0 || n > 500) return null
      if (!seen.has(n)) { seen.add(n); nums.push(n) }
    }
    nums.sort((a, b) => a - b)
    clean[id] = { h: entry.h, c: nums }
  }
  const out = { v: 1, items: clean }
  if (JSON.stringify(out).length > 28_000) return null
  return out
}

async function resolveSession(request, env, url, now) {
  const ctx = cookieContext(url)
  if (!ctx.allowed) return null
  const cookies = parseCookies(request.headers.get('Cookie'))
  const rawToken = cookies.get(ctx.sessionName)
  if (!rawToken || rawToken.length < 20 || rawToken.length > 256) return null
  const tokenHash = await hmacHex(env.AUTH_SECRET.trim(), 'session:' + rawToken)
  const row = await env.CHAT_DB.prepare(`
    SELECT s.token_hash, s.user_id, s.expires_at, s.last_seen_at,
           u.id, u.email, u.name, u.role, u.avatar_data, u.avatar_preset,
           u.google_avatar_data, u.created_at, u.updated_at, u.last_login_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?1 AND s.expires_at > ?2
  `).bind(tokenHash, now).first()
  if (!row) return null
  return { rawToken, tokenHash, row, ctx }
}

export async function authGoogleStart(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'GET') return fail(405, 'method', 'GET 요청만 허용합니다.')
  const url = new URL(request.url)
  const returnTo = sanitizeReturnTo(url.searchParams.get('returnTo'))
  const ctx = cookieContext(url)
  if (!ctx.allowed || !isConfigured(env)) {
    return redirectResp(buildAppRedirect(url.origin, '#mypage', { auth_error: 'unavailable' }))
  }
  const state = randomToken(24)
  const nonce = randomToken(24)
  const codeVerifier = randomToken(32)
  const codeChallenge = await sha256B64u(codeVerifier)
  const oauthCookieVal = await signPayload(env.AUTH_SECRET.trim(), {
    state,
    nonce,
    codeVerifier,
    returnTo,
    exp: now + OAUTH_TTL_MS
  })
  const authUrl = new URL(GOOGLE_AUTH_URL)
  authUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID.trim())
  authUrl.searchParams.set('redirect_uri', `${url.origin}/api/auth/callback`)
  authUrl.searchParams.set('response_type', 'code')
  authUrl.searchParams.set('scope', 'openid email profile')
  authUrl.searchParams.set('state', state)
  authUrl.searchParams.set('nonce', nonce)
  authUrl.searchParams.set('code_challenge', codeChallenge)
  authUrl.searchParams.set('code_challenge_method', 'S256')
  authUrl.searchParams.set('prompt', 'select_account')
  return redirectResp(authUrl.toString(), [
    ['Set-Cookie', formatCookie(ctx.oauthName, oauthCookieVal, { secure: ctx.secure, maxAge: Math.floor(OAUTH_TTL_MS / 1000) })]
  ])
}

export async function authGoogleCallback(context, opts = {}) {
  const { request, env } = context
  const fetchImpl = opts.fetch ?? fetch
  const now = opts.now ?? Date.now()
  if (request.method !== 'GET') return fail(405, 'method', 'GET 요청만 허용합니다.')
  const url = new URL(request.url)
  const ctx = cookieContext(url)
  const clearOauth = ['Set-Cookie', formatCookie(ctx.oauthName, '', { secure: ctx.secure, maxAge: 0 })]

  if (!ctx.allowed || !isConfigured(env)) {
    return redirectResp(buildAppRedirect(url.origin, '#mypage', { auth_error: 'unavailable' }), [clearOauth])
  }
  const oauthErr = url.searchParams.get('error')
  if (oauthErr) {
    const code = oauthErr === 'access_denied' ? 'cancelled' : 'oauth_error'
    return redirectResp(buildAppRedirect(url.origin, '#mypage', { auth_error: code }), [clearOauth])
  }
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const cookies = parseCookies(request.headers.get('Cookie'))
  const oauthPayload = await verifyPayload(env.AUTH_SECRET.trim(), cookies.get(ctx.oauthName))
  if (!code || !state || !oauthPayload || typeof oauthPayload.exp !== 'number' || oauthPayload.exp <= now || !timingSafeEqualStr(oauthPayload.state, state)) {
    return redirectResp(buildAppRedirect(url.origin, '#mypage', { auth_error: 'expired' }), [clearOauth])
  }

  let tokenData
  try {
    const tokenRes = await fetchImpl(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID.trim(),
        client_secret: env.GOOGLE_CLIENT_SECRET.trim(),
        redirect_uri: `${url.origin}/api/auth/callback`,
        grant_type: 'authorization_code',
        code_verifier: oauthPayload.codeVerifier
      }).toString(),
      signal: AbortSignal.timeout(8000)
    })
    if (!tokenRes.ok) {
      return redirectResp(buildAppRedirect(url.origin, '#mypage', { auth_error: 'exchange' }), [clearOauth])
    }
    tokenData = await tokenRes.json()
  } catch {
    return redirectResp(buildAppRedirect(url.origin, '#mypage', { auth_error: 'exchange' }), [clearOauth])
  }

  let claims
  try {
    claims = await verifyGoogleIdToken(tokenData?.id_token, {
      clientId: env.GOOGLE_CLIENT_ID.trim(),
      nonce: oauthPayload.nonce,
      now,
      fetchImpl
    })
  } catch {
    return redirectResp(buildAppRedirect(url.origin, '#mypage', { auth_error: 'verify' }), [clearOauth])
  }

  const googleAvatarData = await fetchGoogleAvatar(claims.picture, fetchImpl)
  const fallbackName = (claims.name || claims.email.split('@')[0] || '선생님').replace(/\s+/g, ' ').trim().slice(0, 24) || '선생님'
  const db = env.CHAT_DB

  try {
    const existing = await db.prepare('SELECT id FROM users WHERE google_sub = ?1').bind(claims.sub).first()
    const userId = existing?.id || crypto.randomUUID()
    const rawSession = randomToken(32)
    const sessionHash = await hmacHex(env.AUTH_SECRET.trim(), 'session:' + rawSession)
    const expiresAt = now + SESSION_TTL_MS

    const stmts = [
      db.prepare('DELETE FROM sessions WHERE rowid IN (SELECT rowid FROM sessions WHERE expires_at <= ?1 LIMIT 32)').bind(now)
    ]
    if (existing) {
      stmts.push(
        db.prepare(`
          UPDATE users
          SET email = ?1,
              email_verified = 1,
              google_avatar_data = CASE WHEN ?2 != '' THEN ?2 ELSE google_avatar_data END,
              last_login_at = ?3
          WHERE id = ?4
        `).bind(claims.email, googleAvatarData, now, userId)
      )
    } else {
      stmts.push(
        db.prepare(`
          INSERT INTO users (
            id, google_sub, email, email_verified, name, role,
            avatar_data, avatar_preset, google_avatar_data,
            created_at, updated_at, last_login_at
          ) VALUES (?1, ?2, ?3, 1, ?4, ?5, ?6, 'user', ?6, ?7, ?7, ?7)
        `).bind(userId, claims.sub, claims.email, fallbackName, DEFAULT_ROLE, googleAvatarData, now)
      )
    }
    stmts.push(
      db.prepare(`
        INSERT INTO sessions (token_hash, user_id, created_at, expires_at, last_seen_at)
        VALUES (?1, ?2, ?3, ?4, ?3)
      `).bind(sessionHash, userId, now, expiresAt)
    )
    await db.batch(stmts)

    return redirectResp(buildAppRedirect(url.origin, oauthPayload.returnTo, { auth: 'ok' }), [
      clearOauth,
      ['Set-Cookie', formatCookie(ctx.sessionName, rawSession, { secure: ctx.secure, maxAge: Math.floor(SESSION_TTL_MS / 1000) })]
    ])
  } catch {
    return redirectResp(buildAppRedirect(url.origin, '#mypage', { auth_error: 'server' }), [clearOauth])
  }
}

export async function authMe(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'GET') return fail(405, 'method', 'GET 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, true)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  if (!isConfigured(env)) return jsonResp({ enabled: false, user: null, state: null })

  try {
    const session = await resolveSession(request, env, url, now)
    if (!session) return jsonResp({ enabled: true, user: null, state: null })
    const stateRow = await env.CHAT_DB.prepare(
      'SELECT saved_json, progress_json, level, large, version, updated_at FROM user_state WHERE user_id = ?1'
    ).bind(session.row.user_id).first()

    const extra = []
    if (now - session.row.last_seen_at >= SESSION_REFRESH_MS) {
      const nextExp = now + SESSION_TTL_MS
      await env.CHAT_DB.prepare('UPDATE sessions SET last_seen_at = ?1, expires_at = ?2 WHERE token_hash = ?3')
        .bind(now, nextExp, session.tokenHash).run()
      extra.push(['Set-Cookie', formatCookie(session.ctx.sessionName, session.rawToken, {
        secure: session.ctx.secure,
        maxAge: Math.floor(SESSION_TTL_MS / 1000)
      })])
    }
    return jsonResp({
      enabled: true,
      user: formatUser(session.row),
      state: formatState(stateRow)
    }, 200, extra)
  } catch {
    return fail(500, 'server', '계정 정보를 불러오지 못했습니다.')
  }
}

export async function authProfile(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'PATCH') return fail(405, 'method', 'PATCH 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  if (!isConfigured(env)) return fail(503, 'off', '로그인 기능이 꺼져 있습니다.')

  const session = await resolveSession(request, env, url, now)
  if (!session) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  const body = await readJsonBody(request, MAX_PROFILE_BODY)
  if (body instanceof Response) return body

  let nextName = session.row.name
  let nextRole = session.row.role
  let nextAvatar = session.row.avatar_data
  let nextPreset = session.row.avatar_preset

  if ('name' in body) {
    if (typeof body.name !== 'string') return fail(400, 'invalid', '이름 형식을 확인해 주십시오.')
    const v = body.name.replace(/\s+/g, ' ').trim()
    if (!v || v.length > 24) return fail(400, 'invalid', '이름은 1자 이상 24자 이하로 입력해 주십시오.')
    nextName = v
  }
  if ('role' in body) {
    if (typeof body.role !== 'string') return fail(400, 'invalid', '소개 형식을 확인해 주십시오.')
    const v = body.role.replace(/\s+/g, ' ').trim()
    if (v.length > 48) return fail(400, 'invalid', '소개는 48자 이하로 입력해 주십시오.')
    nextRole = v
  }
  if ('avatarPreset' in body) {
    if (typeof body.avatarPreset !== 'string' || !ALLOWED_PRESETS.has(body.avatarPreset)) {
      return fail(400, 'invalid', '허용되지 않은 기본 아이콘입니다.')
    }
    nextPreset = body.avatarPreset
  }
  if (body.restoreGoogleAvatar === true) {
    nextAvatar = session.row.google_avatar_data || ''
  } else if ('avatar' in body) {
    if (typeof body.avatar !== 'string') return fail(400, 'invalid', '프로필 이미지 형식을 확인해 주십시오.')
    if (body.avatar !== '' && (body.avatar.length > MAX_AVATAR_DATA_LEN || !DATA_AVATAR_RE.test(body.avatar))) {
      return fail(400, 'invalid', '지원하지 않거나 용량이 큰 이미지입니다.')
    }
    nextAvatar = body.avatar
  }

  try {
    await env.CHAT_DB.prepare(`
      UPDATE users
      SET name = ?1, role = ?2, avatar_data = ?3, avatar_preset = ?4, updated_at = ?5
      WHERE id = ?6
    `).bind(nextName, nextRole, nextAvatar, nextPreset, now, session.row.user_id).run()
    return jsonResp({
      user: formatUser({
        ...session.row,
        name: nextName,
        role: nextRole,
        avatar_data: nextAvatar,
        avatar_preset: nextPreset,
        updated_at: now
      })
    })
  } catch {
    return fail(500, 'server', '프로필을 저장하지 못했습니다.')
  }
}

export async function authSync(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'PUT') return fail(405, 'method', 'PUT 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  if (!isConfigured(env)) return fail(503, 'off', '로그인 기능이 꺼져 있습니다.')

  const session = await resolveSession(request, env, url, now)
  if (!session) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  const body = await readJsonBody(request, MAX_SYNC_BODY)
  if (body instanceof Response) return body

  const saved = validateSaved(body.saved)
  const progress = validateProgress(body.progress)
  const level = body.level === 'expert' ? 'expert' : body.level === '' ? '' : null
  const large = typeof body.large === 'boolean' ? body.large : null
  if (!saved || !progress || level === null || large === null) {
    return fail(400, 'invalid', '동기화 데이터 형식을 확인해 주십시오.')
  }

  try {
    const savedJson = JSON.stringify(saved)
    const progressJson = JSON.stringify(progress)
    const updated = await env.CHAT_DB.prepare(`
      INSERT INTO user_state (user_id, saved_json, progress_json, level, large, version, updated_at)
      VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6)
      ON CONFLICT(user_id) DO UPDATE SET
        saved_json = excluded.saved_json,
        progress_json = excluded.progress_json,
        level = excluded.level,
        large = excluded.large,
        version = user_state.version + 1,
        updated_at = excluded.updated_at
      RETURNING saved_json, progress_json, level, large, version, updated_at
    `).bind(session.row.user_id, savedJson, progressJson, level, large ? 1 : 0, now).first()
    return jsonResp({ state: formatState(updated) })
  } catch {
    return fail(500, 'server', '학습 설정을 동기화하지 못했습니다.')
  }
}

export async function authLogout(context) {
  const { request, env } = context
  if (request.method !== 'POST') return fail(405, 'method', 'POST 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const ctx = cookieContext(url)
  const clearSession = ['Set-Cookie', formatCookie(ctx.sessionName, '', { secure: ctx.secure, maxAge: 0 })]

  if (isConfigured(env) && ctx.allowed) {
    const cookies = parseCookies(request.headers.get('Cookie'))
    const rawToken = cookies.get(ctx.sessionName)
    if (rawToken) {
      try {
        const tokenHash = await hmacHex(env.AUTH_SECRET.trim(), 'session:' + rawToken)
        await env.CHAT_DB.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(tokenHash).run()
      } catch {}
    }
  }
  return jsonResp({ ok: true }, 200, [clearSession])
}

export async function authDeleteAccount(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'DELETE') return fail(405, 'method', 'DELETE 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  if (!isConfigured(env)) return fail(503, 'off', '로그인 기능이 꺼져 있습니다.')

  const session = await resolveSession(request, env, url, now)
  if (!session) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  const body = await readJsonBody(request, MAX_SMALL_BODY)
  if (body instanceof Response) return body
  if (body.confirm !== true) return fail(400, 'invalid', '계정 삭제 확인 값이 필요합니다.')

  const clearSession = ['Set-Cookie', formatCookie(session.ctx.sessionName, '', { secure: session.ctx.secure, maxAge: 0 })]
  try {
    await env.CHAT_DB.batch([
      env.CHAT_DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(session.row.user_id),
      env.CHAT_DB.prepare('DELETE FROM user_state WHERE user_id = ?1').bind(session.row.user_id),
      env.CHAT_DB.prepare('DELETE FROM users WHERE id = ?1').bind(session.row.user_id)
    ])
    return jsonResp({ ok: true }, 200, [clearSession])
  } catch {
    return fail(500, 'server', '계정을 삭제하지 못했습니다.')
  }
}
