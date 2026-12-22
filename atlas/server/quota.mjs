const DAY = 86_400_000
const KST = 9 * 3_600_000
const USD = 1_000_000_000
const encoder = new TextEncoder()

export function limits(env) {
  function value(raw, fallback, unit = 1) {
    const n = Number(raw ?? fallback) * unit
    if (!Number.isSafeInteger(n) || n < 0) throw Error()
    return n
  }
  return {
    daily: value(env.CHAT_DAILY_USD, 1, USD),
    monthly: value(env.CHAT_MONTHLY_USD, 10, USD),
    device: value(env.CHAT_DEVICE_DAILY, 50),
    ip: value(env.CHAT_IP_DAILY, 300),
    concurrent: value(env.CHAT_DEVICE_CONCURRENT, 1)
  }
}

export function resetAt(now) {
  return (Math.floor((now + KST) / DAY) + 1) * DAY - KST
}

// 100만 토큰당 달러 단가를 토큰당 나노달러로 환산합니다.
export function cost({ input, output, cacheRead, cacheWrite }) {
  return input * 100 + output * 500 + cacheRead * 10 + cacheWrite * 125
}

export function usageOf(raw) {
  const usage = {
    input: raw.input_tokens, output: raw.output_tokens,
    cacheRead: raw.cache_read_input_tokens ?? 0, cacheWrite: raw.cache_creation_input_tokens ?? 0
  }
  if (!Object.values(usage).every(n => Number.isSafeInteger(n) && n >= 0)) return null
  return { ...usage, usd: cost(usage) / USD }
}

export async function buckets(env, request, now, cacheKey) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(env.CHAT_SALT),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  async function sign(data) {
    const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode(data))
    return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('')
  }
  const device = request.headers.get('X-PX-Device')
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
  const date = new Date(now + KST).toISOString().slice(0, 10)
  const yesterday = new Date(now + KST - DAY).toISOString().slice(0, 10)
  const [current, previous, address, answer] = await Promise.all([
    sign('device:' + date + ':' + device), sign('device:' + yesterday + ':' + device),
    sign('ip:' + date + ':' + ip), cacheKey && sign('answer:' + cacheKey)
  ])
  return { device: current, previous, ip: address, answer, day: date, month: date.slice(0, 7) }
}

export async function remaining(db, keys, limit) {
  const rows = await db.prepare('SELECT bucket, used FROM chat_meter WHERE bucket IN (?, ?, ?, ?)')
    .bind(keys.day, keys.month, keys.device, keys.ip).all()
  const used = new Map(rows.results.map(row => [row.bucket, row.used]))
  if ((used.get(keys.day) ?? 0) >= limit.daily || (used.get(keys.month) ?? 0) >= limit.monthly) return 0
  return Math.max(0, Math.min(limit.device - (used.get(keys.device) ?? 0), limit.ip - (used.get(keys.ip) ?? 0)))
}

export async function reserve(db, keys, limit, amount, now) {
  const id = crypto.randomUUID()
  // 만료된 요청은 잠금만 풉니다. 최종 사용량을 받지 못한 선점액은 유지합니다.
  const results = await db.batch([
    db.prepare('DELETE FROM chat_active WHERE expires <= ?').bind(now),
    db.prepare('DELETE FROM chat_meter WHERE rowid IN (SELECT rowid FROM chat_meter WHERE expires <= ? LIMIT 32)').bind(now),
    db.prepare('DELETE FROM chat_answers WHERE rowid IN (SELECT rowid FROM chat_answers WHERE expires <= ? LIMIT 32)').bind(now),
    db.prepare(`
      INSERT INTO chat_active(id, device, ip, day, month, reset_at, reserved, expires)
      SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8
      WHERE (SELECT count(*) FROM chat_active WHERE device IN (?2, ?9)) < ?10
        AND coalesce((SELECT used FROM chat_meter WHERE bucket = ?2), 0) < ?11
        AND coalesce((SELECT used FROM chat_meter WHERE bucket = ?3), 0) < ?12
        AND coalesce((SELECT used FROM chat_meter WHERE bucket = ?4), 0) + ?7 <= ?13
        AND coalesce((SELECT used FROM chat_meter WHERE bucket = ?5), 0) + ?7 <= ?14
      RETURNING id`)
      .bind(id, keys.device, keys.ip, keys.day, keys.month, resetAt(now), amount, now + 120_000,
        keys.previous, limit.concurrent, limit.device, limit.ip, limit.daily, limit.monthly)
  ])
  return results.at(-1).results[0]?.id
}

export async function settle(db, id, actual) {
  // id가 살아 있는 경우에만 차액을 돌려줍니다. 중복 정산이나 이전 잠금 해제를 막습니다.
  await db.batch([
    db.prepare(`UPDATE chat_meter SET used = used + ?1 - (SELECT reserved FROM chat_active WHERE id = ?2)
      WHERE ?1 IS NOT NULL AND bucket IN
        (SELECT day FROM chat_active WHERE id = ?2 UNION ALL SELECT month FROM chat_active WHERE id = ?2)`)
      .bind(actual, id),
    db.prepare('DELETE FROM chat_active WHERE id = ?').bind(id)
  ])
}

export async function cachedAnswer(db, key, now) {
  if (!key) return null
  const row = await db.prepare('SELECT answer FROM chat_answers WHERE key = ? AND expires > ?').bind(key, now).first()
  return row?.answer
}

export async function saveAnswer(db, key, answer, now) {
  await db.prepare('INSERT OR REPLACE INTO chat_answers(key, answer, expires) VALUES (?, ?, ?)')
    .bind(key, answer, now + 30 * DAY).run()
}
