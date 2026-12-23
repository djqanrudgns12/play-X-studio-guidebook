// Cloudflare Turnstile 서버 측 Siteverify 검증 모듈
// 모든 민감한 쓰기 요청(회원가입·로그인·글쓰기·댓글)에서 fail-closed로 봇 토큰을 검증합니다.

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1'])
const ACTION_RE = /^[A-Za-z0-9_-]{1,32}$/

export function isTurnstileEnabled(env) {
  return env?.TURNSTILE_ENABLED === '1'
}

export function turnstilePublicConfig(env) {
  const siteKey = typeof env?.TURNSTILE_SITE_KEY === 'string' ? env.TURNSTILE_SITE_KEY.trim() : ''
  return {
    enabled: isTurnstileEnabled(env) && Boolean(env?.TURNSTILE_SECRET?.trim()) && Boolean(siteKey),
    siteKey: isTurnstileEnabled(env) ? siteKey : ''
  }
}

export function parseAllowedHostnames(env, requestUrl) {
  const raw = typeof env?.TURNSTILE_HOSTNAMES === 'string' ? env.TURNSTILE_HOSTNAMES : ''
  const reqHost = requestUrl?.hostname?.toLowerCase() ?? ''
  const reqIsLocal = LOCAL_HOSTS.has(reqHost)
  const allowed = new Set()
  for (const part of raw.split(',')) {
    const h = part.trim().toLowerCase()
    if (!h) continue
    // 운영 호스트에서는 절대 localhost/127.0.0.1을 허용하지 않습니다.
    if (!reqIsLocal && LOCAL_HOSTS.has(h)) continue
    allowed.add(h)
  }
  return allowed
}

export async function verifyTurnstile(env, request, token, expectedAction, opts = {}) {
  if (!isTurnstileEnabled(env)) {
    return { ok: true, skipped: true }
  }
  if (!ACTION_RE.test(expectedAction ?? '')) {
    return { ok: false, status: 500, code: 'turnstile_config', message: '보안 확인 설정이 올바르지 않습니다.' }
  }
  const secret = typeof env?.TURNSTILE_SECRET === 'string' ? env.TURNSTILE_SECRET.trim() : ''
  const url = new URL(request.url)
  const allowedHostnames = parseAllowedHostnames(env, url)
  if (!secret || allowedHostnames.size === 0) {
    return { ok: false, status: 503, code: 'turnstile_unavailable', message: '보안 확인 서비스를 사용할 수 없습니다.' }
  }
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return { ok: false, status: 400, code: 'turnstile_required', message: '보안 확인을 완료해 주십시오.' }
  }

  const fetchImpl = opts.fetchImpl ?? fetch
  const params = new URLSearchParams({
    secret,
    response: token
  })
  const remoteIp = request.headers.get('CF-Connecting-IP')?.trim()
  if (remoteIp) params.set('remoteip', remoteIp)

  let result
  try {
    const res = await fetchImpl(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: params
    })
    if (!res.ok) throw Error('siteverify_http_' + res.status)
    result = await res.json()
  } catch {
    return { ok: false, status: 403, code: 'turnstile_failed', message: '보안 확인에 실패했습니다. 다시 시도해 주십시오.' }
  }

  const hostname = typeof result?.hostname === 'string' ? result.hostname.toLowerCase() : ''
  const action = typeof result?.action === 'string' ? result.action : ''
  if (
    result?.success !== true ||
    action !== expectedAction ||
    !allowedHostnames.has(hostname)
  ) {
    return { ok: false, status: 403, code: 'turnstile_failed', message: '보안 확인에 실패했습니다. 다시 시도해 주십시오.' }
  }
  return { ok: true, skipped: false, hostname, action }
}
