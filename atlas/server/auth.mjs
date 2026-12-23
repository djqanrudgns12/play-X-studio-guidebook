// Play-X Studio 통합 인증(Google OAuth 2.0 + 이메일 회원가입/로그인) · RBAC · 세션 · 프로필 · 동기화 서버
// 단일 회원 정본 D1: env.APP_DB (play-x-community / play-x-community-preview)
import { turnstilePublicConfig, verifyTurnstile } from './turnstile.mjs'

const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { fatal: true })

const OAUTH_TTL_MS = 10 * 60 * 1000
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000
const SESSION_REFRESH_MS = 24 * 60 * 60 * 1000
const JWKS_TTL_MS = 60 * 60 * 1000
const PBKDF2_ITERATIONS = 100_000
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs'
const ALLOWED_PRESETS = new Set(['user', 'sparkles', 'compass', 'book-open', 'box', 'layers'])
const ALLOWED_AVATAR_MIMES = new Set(['image/webp', 'image/jpeg', 'image/png'])
const ALLOWED_SCHOOL_LEVELS = new Set(['elementary', 'middle', 'high', 'other'])
const DATA_AVATAR_RE = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/
const HASH_RETURN_RE = /^#[a-zA-Z0-9/_-]{0,120}$/
const ITEM_ID_RE = /^[a-z0-9-]{1,64}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const DEFAULT_JOB_TITLE = '수업 게임 제작자'
const MAX_AVATAR_DATA_LEN = 96 * 1024
const MAX_GOOGLE_AVATAR_BYTES = 128 * 1024
const MAX_PROFILE_BODY = 110 * 1024
const MAX_SYNC_BODY = 36 * 1024
const MAX_SMALL_BODY = 8 * 1024
const DUMMY_SALT_B64U = 'cGxheS14LXN0dWRpby1kdW1teQ'

export const BASE_HEADERS = {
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

export function isoAt(ms) {
  return new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z')
}

export function parseIsoMs(value) {
  if (typeof value === 'number') return value
  if (typeof value !== 'string' || !value) return 0
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function makeHeaders(extra = [], base = BASE_HEADERS) {
  const h = new Headers(base)
  for (const [k, v] of extra) h.append(k, v)
  return h
}

export function jsonResp(body, status = 200, extraHeaders = []) {
  const h = makeHeaders(extraHeaders)
  h.set('Content-Type', 'application/json; charset=utf-8')
  return new Response(JSON.stringify(body), { status, headers: h })
}

export function fail(status, code, message, extraHeaders = []) {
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

async function derivePbkdf2(password, saltBytes, iterations = PBKDF2_ITERATIONS) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations },
    key,
    256
  )
  return bytesToB64u(new Uint8Array(bits))
}

export async function hashPassword(password) {
  const salt = new Uint8Array(16)
  crypto.getRandomValues(salt)
  const dk = await derivePbkdf2(password, salt, PBKDF2_ITERATIONS)
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${bytesToB64u(salt)}$${dk}`
}

export async function verifyPassword(password, stored) {
  if (typeof password !== 'string' || typeof stored !== 'string') {
    await derivePbkdf2(typeof password === 'string' ? password : 'dummy', b64uToBytes(DUMMY_SALT_B64U), PBKDF2_ITERATIONS)
    return false
  }
  const parts = stored.split('$')
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') {
    await derivePbkdf2(password, b64uToBytes(DUMMY_SALT_B64U), PBKDF2_ITERATIONS)
    return false
  }
  const iterations = Number(parts[1])
  if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > PBKDF2_ITERATIONS) {
    await derivePbkdf2(password, b64uToBytes(DUMMY_SALT_B64U), PBKDF2_ITERATIONS)
    return false
  }
  try {
    const salt = b64uToBytes(parts[2])
    const derived = await derivePbkdf2(password, salt, iterations)
    return timingSafeEqualStr(derived, parts[3])
  } catch {
    return false
  }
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

function getAppDb(env) {
  const db = env?.APP_DB
  return db?.prepare && db?.batch ? db : null
}

export function isAuthEnabled(env) {
  return Boolean(
    env?.AUTH_ENABLED === '1' &&
    env?.AUTH_SECRET?.trim()?.length >= 16 &&
    getAppDb(env)
  )
}

export function isGoogleConfigured(env) {
  return Boolean(
    isAuthEnabled(env) &&
    env?.GOOGLE_CLIENT_ID?.trim() &&
    env?.GOOGLE_CLIENT_SECRET?.trim()
  )
}

export function requireSameOrigin(request, url, allowMissing = false) {
  const origin = request.headers.get('Origin')
  if (origin === null) return allowMissing
  return origin === url.origin
}

export async function readJsonBody(request, maxBytes) {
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

function normalizeEmail(raw) {
  if (typeof raw !== 'string') return null
  const v = raw.trim().toLowerCase()
  if (!v || v.length > 254 || !EMAIL_RE.test(v)) return null
  return v
}

function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return '비밀번호는 8자 이상 128자 이하로 입력해 주십시오.'
  }
  let classes = 0
  if (/[A-Za-z]/.test(password)) classes++
  if (/[0-9]/.test(password)) classes++
  if (/[^A-Za-z0-9]/.test(password)) classes++
  if (classes < 2) {
    return '비밀번호는 영문, 숫자, 특수문자 중 두 가지 이상을 조합해 주십시오.'
  }
  return null
}

function sanitizeDisplayName(raw, maxLen = 24) {
  if (typeof raw !== 'string') return ''
  return raw.replace(/[\x00-\x1f\x7f]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLen)
}

function sanitizeNickname(raw) {
  const cleaned = sanitizeDisplayName(raw, 24)
  if (cleaned.length < 2 || cleaned.length > 24) return null
  return cleaned
}

async function allocateUniqueNickname(db, desired) {
  const base = sanitizeDisplayName(desired || '선생님', 18) || '선생님'
  const firstCandidate = base.length >= 2 ? base : base + '회원'
  const hit = await db.prepare('SELECT 1 FROM users WHERE nickname = ?1').bind(firstCandidate).first()
  if (!hit) return firstCandidate
  for (let i = 0; i < 8; i++) {
    const suffix = randomToken(3).replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toLowerCase() || String(1000 + i)
    const candidate = `${firstCandidate.slice(0, 19)}_${suffix}`
    const exists = await db.prepare('SELECT 1 FROM users WHERE nickname = ?1').bind(candidate).first()
    if (!exists) return candidate
  }
  return `user_${crypto.randomUUID().slice(0, 8)}`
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
    email: payload.email.trim().toLowerCase(),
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

async function loadRolePermissions(db, roleId) {
  const rows = await db.prepare(
    'SELECT permission_id FROM role_permissions WHERE role_id = ?1 ORDER BY permission_id ASC'
  ).bind(roleId).all()
  return (rows.results || []).map(r => r.permission_id)
}

function isAccountSuspended(row, now) {
  if (!row) return true
  if (row.status === 'withdrawn') return true
  if (row.status === 'suspended') {
    if (!row.suspended_until) return true
    return parseIsoMs(row.suspended_until) > now
  }
  return row.status !== 'active'
}

export function formatUser(row, permissions = []) {
  return {
    id: row.id,
    email: row.email,
    name: row.display_name || row.nickname,
    nickname: row.nickname,
    role: row.job_title ?? DEFAULT_JOB_TITLE,
    roleId: row.role_id || 'member',
    roleName: row.role_name || '일반 회원',
    roleRank: typeof row.role_rank === 'number' ? row.role_rank : 10,
    permissions: Array.isArray(permissions) ? permissions : [...permissions],
    status: row.status || 'active',
    schoolLevel: row.school_level ?? null,
    bio: row.bio ?? '',
    authProvider: row.auth_provider || 'email',
    avatar: row.avatar_data || '',
    avatarPreset: ALLOWED_PRESETS.has(row.avatar_preset) ? row.avatar_preset : 'user',
    hasGoogleAvatar: Boolean(row.google_avatar_data),
    createdAt: parseIsoMs(row.created_at),
    updatedAt: parseIsoMs(row.updated_at),
    lastLoginAt: parseIsoMs(row.last_login_at)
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

async function createSessionForUser(db, env, request, userId, now) {
  const rawSession = randomToken(32)
  const sessionHash = await hmacHex(env.AUTH_SECRET.trim(), 'session:' + rawSession)
  const nowIso = isoAt(now)
  const expIso = isoAt(now + SESSION_TTL_MS)
  const ip = request.headers.get('CF-Connecting-IP') || ''
  const ipHash = ip ? await hmacHex(env.AUTH_SECRET.trim(), 'ip:' + ip) : null
  const ua = (request.headers.get('User-Agent') || '').slice(0, 200) || null

  await db.batch([
    db.prepare('DELETE FROM user_sessions WHERE rowid IN (SELECT rowid FROM user_sessions WHERE expires_at <= ?1 LIMIT 32)').bind(nowIso),
    db.prepare(`
      INSERT INTO user_sessions (id, user_id, token_hash, ip_hash, user_agent, expires_at, created_at, last_seen_at)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7)
    `).bind(crypto.randomUUID(), userId, sessionHash, ipHash, ua, expIso, nowIso)
  ])
  return { rawSession, sessionHash }
}

export async function authenticateRequest(request, env, url = new URL(request.url), now = Date.now()) {
  if (!isAuthEnabled(env)) return null
  const ctx = cookieContext(url)
  if (!ctx.allowed) return null
  const cookies = parseCookies(request.headers.get('Cookie'))
  const rawToken = cookies.get(ctx.sessionName)
  if (!rawToken || rawToken.length < 20 || rawToken.length > 256) return null
  const db = getAppDb(env)
  const tokenHash = await hmacHex(env.AUTH_SECRET.trim(), 'session:' + rawToken)
  const nowIso = isoAt(now)
  const row = await db.prepare(`
    SELECT s.id AS session_id, s.token_hash, s.user_id, s.expires_at, s.revoked_at, s.last_seen_at, s.created_at AS session_created_at,
           u.id, u.email, u.email_verified, u.auth_provider, u.nickname, u.display_name, u.school_level, u.bio,
           u.job_title, u.avatar_data, u.avatar_preset, u.google_avatar_data,
           u.role_id, u.status, u.suspended_until, u.created_at, u.updated_at, u.last_login_at,
           r.name AS role_name, r.rank AS role_rank
    FROM user_sessions s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN roles r ON r.id = u.role_id
    WHERE s.token_hash = ?1 AND s.revoked_at IS NULL AND s.expires_at > ?2
  `).bind(tokenHash, nowIso).first()
  if (!row || isAccountSuspended(row, now)) return null
  const permissions = await loadRolePermissions(db, row.role_id || 'member')
  return {
    rawToken,
    tokenHash,
    row,
    ctx,
    permissions: new Set(permissions),
    permissionList: permissions
  }
}

export function hasPermission(auth, permissionId) {
  return Boolean(auth?.permissions?.has(permissionId))
}

export async function recordAuditLog(db, { actorUserId, action, targetType, targetId, reason = '', before = null, after = null, now = Date.now() }) {
  await db.prepare(`
    INSERT INTO admin_audit_logs (id, actor_user_id, action, target_type, target_id, reason, before_json, after_json, created_at)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
  `).bind(
    crypto.randomUUID(),
    actorUserId ?? null,
    action,
    targetType,
    targetId,
    String(reason || '').slice(0, 300),
    before === null ? null : JSON.stringify(before),
    after === null ? null : JSON.stringify(after),
    isoAt(now)
  ).run()
}

export async function authRegister(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'POST') return fail(405, 'method', 'POST 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const ctx = cookieContext(url)
  if (!ctx.allowed || !isAuthEnabled(env)) return fail(503, 'off', '회원가입 기능이 꺼져 있습니다.')

  const body = await readJsonBody(request, MAX_SMALL_BODY)
  if (body instanceof Response) return body

  const turnstileToken = body.turnstileToken ?? body['cf-turnstile-response']
  const ts = await verifyTurnstile(env, request, turnstileToken, 'register', { fetchImpl: opts.fetch })
  if (!ts.ok) return fail(ts.status, ts.code, ts.message)

  const email = normalizeEmail(body.email)
  if (!email) return fail(400, 'invalid_email', '올바른 이메일 주소를 입력해 주십시오.')

  const pwErr = validatePasswordStrength(body.password)
  if (pwErr) return fail(400, 'invalid_password', pwErr)

  const displayName = sanitizeDisplayName(body.name ?? body.displayName ?? '', 24)
  if (!displayName) return fail(400, 'invalid_name', '이름은 1자 이상 24자 이하로 입력해 주십시오.')

  let explicitNickname = null
  if (body.nickname !== undefined && body.nickname !== null && String(body.nickname).trim() !== '') {
    explicitNickname = sanitizeNickname(body.nickname)
    if (!explicitNickname) return fail(400, 'invalid_nickname', '닉네임은 2자 이상 24자 이하로 입력해 주십시오.')
  }

  let schoolLevel = null
  if (body.schoolLevel !== undefined && body.schoolLevel !== null && body.schoolLevel !== '') {
    if (typeof body.schoolLevel !== 'string' || !ALLOWED_SCHOOL_LEVELS.has(body.schoolLevel)) {
      return fail(400, 'invalid_school_level', '허용되지 않은 학교급 값입니다.')
    }
    schoolLevel = body.schoolLevel
  }

  const jobTitle = typeof body.role === 'string' && body.role.trim()
    ? sanitizeDisplayName(body.role, 48)
    : DEFAULT_JOB_TITLE

  const db = getAppDb(env)
  try {
    const emailDup = await db.prepare('SELECT id FROM users WHERE email = ?1').bind(email).first()
    if (emailDup) return fail(409, 'email_taken', '이미 가입된 이메일 주소입니다.')

    let nickname = explicitNickname
    if (nickname) {
      const nickDup = await db.prepare('SELECT id FROM users WHERE nickname = ?1').bind(nickname).first()
      if (nickDup) return fail(409, 'nickname_taken', '이미 사용 중인 닉네임입니다.')
    } else {
      nickname = await allocateUniqueNickname(db, displayName)
    }

    const userId = crypto.randomUUID()
    const passwordHash = await hashPassword(body.password)
    const nowIso = isoAt(now)

    // 보안 원칙: 모든 신규 가입은 항상 일반 회원('member')으로 고정하며, 클라이언트 입력으로 관리자 승격은 불가합니다.
    await db.prepare(`
      INSERT INTO users (
        id, email, email_verified, password_hash, auth_provider, auth_subject,
        nickname, display_name, school_level, bio, job_title,
        avatar_data, avatar_preset, google_avatar_data,
        role_id, status, created_at, updated_at, last_login_at
      ) VALUES (?1, ?2, 0, ?3, 'email', NULL, ?4, ?5, ?6, '', ?7, '', 'user', '', 'member', 'active', ?8, ?8, ?8)
    `).bind(userId, email, passwordHash, nickname, displayName, schoolLevel, jobTitle, nowIso).run()

    const { rawSession } = await createSessionForUser(db, env, request, userId, now)
    const permissions = await loadRolePermissions(db, 'member')
    const user = formatUser({
      id: userId,
      email,
      display_name: displayName,
      nickname,
      job_title: jobTitle,
      role_id: 'member',
      role_name: '일반 회원',
      role_rank: 10,
      status: 'active',
      school_level: schoolLevel,
      bio: '',
      auth_provider: 'email',
      avatar_data: '',
      avatar_preset: 'user',
      google_avatar_data: '',
      created_at: nowIso,
      updated_at: nowIso,
      last_login_at: nowIso
    }, permissions)

    return jsonResp({ user }, 201, [
      ['Set-Cookie', formatCookie(ctx.sessionName, rawSession, { secure: ctx.secure, maxAge: Math.floor(SESSION_TTL_MS / 1000) })]
    ])
  } catch (err) {
    const msg = String(err?.message || '')
    if (msg.includes('UNIQUE') && msg.includes('email')) return fail(409, 'email_taken', '이미 가입된 이메일 주소입니다.')
    if (msg.includes('UNIQUE') && msg.includes('nickname')) return fail(409, 'nickname_taken', '이미 사용 중인 닉네임입니다.')
    return fail(500, 'server', '회원가입을 처리하지 못했습니다.')
  }
}

export async function authLogin(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'POST') return fail(405, 'method', 'POST 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const ctx = cookieContext(url)
  if (!ctx.allowed || !isAuthEnabled(env)) return fail(503, 'off', '로그인 기능이 꺼져 있습니다.')

  const body = await readJsonBody(request, MAX_SMALL_BODY)
  if (body instanceof Response) return body

  const turnstileToken = body.turnstileToken ?? body['cf-turnstile-response']
  const ts = await verifyTurnstile(env, request, turnstileToken, 'login', { fetchImpl: opts.fetch })
  if (!ts.ok) return fail(ts.status, ts.code, ts.message)

  const email = normalizeEmail(body.email)
  const password = typeof body.password === 'string' ? body.password : ''
  if (!email || !password || password.length > 128) {
    return fail(400, 'invalid', '이메일과 비밀번호를 입력해 주십시오.')
  }

  const db = getAppDb(env)
  try {
    const row = await db.prepare(`
      SELECT u.*, r.name AS role_name, r.rank AS role_rank
      FROM users u
      LEFT JOIN roles r ON r.id = u.role_id
      WHERE u.email = ?1
    `).bind(email).first()

    const valid = await verifyPassword(password, row?.password_hash ?? null)
    if (!row || !valid) {
      return fail(401, 'invalid_credentials', '이메일 또는 비밀번호를 확인해 주십시오.')
    }
    if (isAccountSuspended(row, now)) {
      const code = row.status === 'withdrawn' ? 'account_withdrawn' : 'account_suspended'
      return fail(403, code, '이용이 제한되었거나 탈퇴한 계정입니다.')
    }

    const nowIso = isoAt(now)
    await db.prepare('UPDATE users SET last_login_at = ?1 WHERE id = ?2').bind(nowIso, row.id).run()
    const { rawSession } = await createSessionForUser(db, env, request, row.id, now)
    const permissions = await loadRolePermissions(db, row.role_id || 'member')

    return jsonResp({
      user: formatUser({ ...row, last_login_at: nowIso }, permissions)
    }, 200, [
      ['Set-Cookie', formatCookie(ctx.sessionName, rawSession, { secure: ctx.secure, maxAge: Math.floor(SESSION_TTL_MS / 1000) })]
    ])
  } catch {
    return fail(500, 'server', '로그인을 처리하지 못했습니다.')
  }
}

export async function authGoogleStart(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'GET') return fail(405, 'method', 'GET 요청만 허용합니다.')
  const url = new URL(request.url)
  const returnTo = sanitizeReturnTo(url.searchParams.get('returnTo'))
  const ctx = cookieContext(url)
  if (!ctx.allowed || !isGoogleConfigured(env)) {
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

  if (!ctx.allowed || !isGoogleConfigured(env)) {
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
  const fallbackName = sanitizeDisplayName(claims.name || claims.email.split('@')[0] || '선생님', 24) || '선생님'
  const db = getAppDb(env)
  const nowIso = isoAt(now)

  try {
    let existing = await db.prepare(
      'SELECT id, status, suspended_until, auth_provider FROM users WHERE auth_provider = ?1 AND auth_subject = ?2'
    ).bind('google', claims.sub).first()
    if (!existing) {
      existing = await db.prepare(
        'SELECT id, status, suspended_until, auth_provider FROM users WHERE email = ?1'
      ).bind(claims.email).first()
    }
    if (existing && isAccountSuspended(existing, now)) {
      return redirectResp(buildAppRedirect(url.origin, '#mypage', { auth_error: 'suspended' }), [clearOauth])
    }

    const userId = existing?.id || crypto.randomUUID()
    if (existing) {
      await db.prepare(`
        UPDATE users
        SET email = ?1,
            email_verified = 1,
            google_avatar_data = CASE WHEN ?2 != '' THEN ?2 ELSE google_avatar_data END,
            last_login_at = ?3
        WHERE id = ?4
      `).bind(claims.email, googleAvatarData, nowIso, userId).run()
    } else {
      const nickname = await allocateUniqueNickname(db, fallbackName)
      await db.prepare(`
        INSERT INTO users (
          id, email, email_verified, password_hash, auth_provider, auth_subject,
          nickname, display_name, school_level, bio, job_title,
          avatar_data, avatar_preset, google_avatar_data,
          role_id, status, created_at, updated_at, last_login_at
        ) VALUES (?1, ?2, 1, NULL, 'google', ?3, ?4, ?5, NULL, '', ?6, ?7, 'user', ?7, 'member', 'active', ?8, ?8, ?8)
      `).bind(userId, claims.email, claims.sub, nickname, fallbackName, DEFAULT_JOB_TITLE, googleAvatarData, nowIso).run()
    }

    const { rawSession } = await createSessionForUser(db, env, request, userId, now)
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
  if (!isAuthEnabled(env)) {
    return jsonResp({
      enabled: false,
      providers: { google: false, email: false },
      turnstile: turnstilePublicConfig(env),
      user: null,
      state: null
    })
  }

  const db = getAppDb(env)
  try {
    const session = await authenticateRequest(request, env, url, now)
    const providers = { google: isGoogleConfigured(env), email: true }
    const turnstile = turnstilePublicConfig(env)
    if (!session) return jsonResp({ enabled: true, providers, turnstile, user: null, state: null })

    const stateRow = await db.prepare(
      'SELECT saved_json, progress_json, level, large, version, updated_at FROM user_state WHERE user_id = ?1'
    ).bind(session.row.user_id).first()

    const extra = []
    const lastSeenMs = parseIsoMs(session.row.last_seen_at || session.row.session_created_at)
    if (now - lastSeenMs >= SESSION_REFRESH_MS) {
      const nowIso = isoAt(now)
      const nextExpIso = isoAt(now + SESSION_TTL_MS)
      await db.prepare('UPDATE user_sessions SET last_seen_at = ?1, expires_at = ?2 WHERE token_hash = ?3')
        .bind(nowIso, nextExpIso, session.tokenHash).run()
      extra.push(['Set-Cookie', formatCookie(session.ctx.sessionName, session.rawToken, {
        secure: session.ctx.secure,
        maxAge: Math.floor(SESSION_TTL_MS / 1000)
      })])
    }
    return jsonResp({
      enabled: true,
      providers,
      turnstile,
      user: formatUser(session.row, session.permissionList),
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
  if (!isAuthEnabled(env)) return fail(503, 'off', '로그인 기능이 꺼져 있습니다.')

  const session = await authenticateRequest(request, env, url, now)
  if (!session) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  const body = await readJsonBody(request, MAX_PROFILE_BODY)
  if (body instanceof Response) return body

  let nextName = session.row.display_name || session.row.nickname
  let nextNickname = session.row.nickname
  let nextJobTitle = session.row.job_title ?? DEFAULT_JOB_TITLE
  let nextSchoolLevel = session.row.school_level ?? null
  let nextBio = session.row.bio ?? ''
  let nextAvatar = session.row.avatar_data
  let nextPreset = session.row.avatar_preset

  if ('name' in body) {
    if (typeof body.name !== 'string') return fail(400, 'invalid', '이름 형식을 확인해 주십시오.')
    const v = sanitizeDisplayName(body.name, 24)
    if (!v || v.length > 24) return fail(400, 'invalid', '이름은 1자 이상 24자 이하로 입력해 주십시오.')
    nextName = v
  }
  if ('nickname' in body) {
    const v = sanitizeNickname(body.nickname)
    if (!v) return fail(400, 'invalid_nickname', '닉네임은 2자 이상 24자 이하로 입력해 주십시오.')
    nextNickname = v
  }
  if ('role' in body) {
    if (typeof body.role !== 'string') return fail(400, 'invalid', '소개 형식을 확인해 주십시오.')
    const v = sanitizeDisplayName(body.role, 48)
    if (v.length > 48) return fail(400, 'invalid', '소개는 48자 이하로 입력해 주십시오.')
    nextJobTitle = v
  }
  if ('schoolLevel' in body) {
    if (body.schoolLevel === null || body.schoolLevel === '') {
      nextSchoolLevel = null
    } else if (typeof body.schoolLevel === 'string' && ALLOWED_SCHOOL_LEVELS.has(body.schoolLevel)) {
      nextSchoolLevel = body.schoolLevel
    } else {
      return fail(400, 'invalid_school_level', '허용되지 않은 학교급 값입니다.')
    }
  }
  if ('bio' in body) {
    if (typeof body.bio !== 'string') return fail(400, 'invalid', '자기소개 형식을 확인해 주십시오.')
    const v = body.bio.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim()
    if (v.length > 300) return fail(400, 'invalid', '자기소개는 300자 이하로 입력해 주십시오.')
    nextBio = v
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

  const db = getAppDb(env)
  const nowIso = isoAt(now)
  try {
    if (nextNickname !== session.row.nickname) {
      const nickDup = await db.prepare('SELECT id FROM users WHERE nickname = ?1 AND id != ?2')
        .bind(nextNickname, session.row.user_id).first()
      if (nickDup) return fail(409, 'nickname_taken', '이미 사용 중인 닉네임입니다.')
    }
    await db.prepare(`
      UPDATE users
      SET display_name = ?1, nickname = ?2, job_title = ?3, school_level = ?4, bio = ?5,
          avatar_data = ?6, avatar_preset = ?7, updated_at = ?8
      WHERE id = ?9
    `).bind(nextName, nextNickname, nextJobTitle, nextSchoolLevel, nextBio, nextAvatar, nextPreset, nowIso, session.row.user_id).run()
    return jsonResp({
      user: formatUser({
        ...session.row,
        display_name: nextName,
        nickname: nextNickname,
        job_title: nextJobTitle,
        school_level: nextSchoolLevel,
        bio: nextBio,
        avatar_data: nextAvatar,
        avatar_preset: nextPreset,
        updated_at: nowIso
      }, session.permissionList)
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
  if (!isAuthEnabled(env)) return fail(503, 'off', '로그인 기능이 꺼져 있습니다.')

  const session = await authenticateRequest(request, env, url, now)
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

  const db = getAppDb(env)
  try {
    const savedJson = JSON.stringify(saved)
    const progressJson = JSON.stringify(progress)
    const updated = await db.prepare(`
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

  if (isAuthEnabled(env) && ctx.allowed) {
    const cookies = parseCookies(request.headers.get('Cookie'))
    const rawToken = cookies.get(ctx.sessionName)
    if (rawToken) {
      try {
        const tokenHash = await hmacHex(env.AUTH_SECRET.trim(), 'session:' + rawToken)
        await getAppDb(env).prepare('DELETE FROM user_sessions WHERE token_hash = ?1').bind(tokenHash).run()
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
  if (!isAuthEnabled(env)) return fail(503, 'off', '로그인 기능이 꺼져 있습니다.')

  const session = await authenticateRequest(request, env, url, now)
  if (!session) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  const body = await readJsonBody(request, MAX_SMALL_BODY)
  if (body instanceof Response) return body
  if (body.confirm !== true) return fail(400, 'invalid', '계정 삭제 확인 값이 필요합니다.')

  const db = getAppDb(env)
  const clearSession = ['Set-Cookie', formatCookie(session.ctx.sessionName, '', { secure: session.ctx.secure, maxAge: 0 })]
  try {
    const activity = await db.prepare(`
      SELECT
        (SELECT count(*) FROM posts WHERE author_id = ?1) +
        (SELECT count(*) FROM comments WHERE author_id = ?1) +
        (SELECT count(*) FROM reports WHERE reporter_id = ?1) AS cnt
    `).bind(session.row.user_id).first()

    if ((activity?.cnt ?? 0) === 0) {
      await db.batch([
        db.prepare('DELETE FROM user_sessions WHERE user_id = ?1').bind(session.row.user_id),
        db.prepare('DELETE FROM user_state WHERE user_id = ?1').bind(session.row.user_id),
        db.prepare('DELETE FROM post_reactions WHERE user_id = ?1').bind(session.row.user_id),
        db.prepare('DELETE FROM post_attachments WHERE uploader_id = ?1').bind(session.row.user_id),
        db.prepare('DELETE FROM admin_profiles WHERE user_id = ?1').bind(session.row.user_id),
        db.prepare('DELETE FROM users WHERE id = ?1').bind(session.row.user_id)
      ])
    } else {
      const nowIso = isoAt(now)
      const anonEmail = `withdrawn+${session.row.user_id}@invalid.local`
      const anonNick = `탈퇴회원_${session.row.user_id.slice(0, 8)}`
      await db.batch([
        db.prepare('DELETE FROM user_sessions WHERE user_id = ?1').bind(session.row.user_id),
        db.prepare('DELETE FROM user_state WHERE user_id = ?1').bind(session.row.user_id),
        db.prepare('DELETE FROM post_reactions WHERE user_id = ?1').bind(session.row.user_id),
        db.prepare('DELETE FROM admin_profiles WHERE user_id = ?1').bind(session.row.user_id),
        db.prepare(`
          UPDATE users
          SET email = ?1, email_verified = 0, password_hash = NULL, auth_subject = NULL,
              nickname = ?2, display_name = '탈퇴한 회원', school_level = NULL, bio = '',
              job_title = '', avatar_data = '', avatar_preset = 'user', google_avatar_data = '',
              role_id = 'member', status = 'withdrawn', updated_at = ?3
          WHERE id = ?4
        `).bind(anonEmail, anonNick, nowIso, session.row.user_id)
      ])
    }
    return jsonResp({ ok: true }, 200, [clearSession])
  } catch {
    return fail(500, 'server', '계정을 삭제하지 못했습니다.')
  }
}
