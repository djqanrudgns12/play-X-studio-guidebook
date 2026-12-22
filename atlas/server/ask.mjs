import Anthropic from '@anthropic-ai/sdk'
import { answerKey, budgets, documents, parseBody, prompt } from './prompt.mjs'
import { buckets, cachedAnswer, cost, limits, remaining, reserve, resetAt, saveAnswer, settle } from './quota.mjs'
import { consume, events } from './stream.mjs'

const headers = {
  'Cache-Control': 'no-store, no-transform',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Resource-Policy': 'same-origin'
}
const disabled = { code: 'off', message: '지금은 자료 찾기만 이용할 수 있습니다.' }
const invalid = { code: 'invalid', message: '질문과 요청 형식을 확인해 주세요.' }
const unavailable = { code: 'upstream', message: '답변을 불러오지 못했습니다.' }
const tooLarge = { code: 'too_large', message: '요청 크기를 줄여 주세요.' }
const zero = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, usd: 0 }
const fail = (status, error) => Response.json({ error }, { status, headers })

async function read(request) {
  const max = 12 * 1024
  if (Number(request.headers.get('Content-Length')) > max) return fail(413, tooLarge)
  if (!request.body) return fail(400, invalid)
  const reader = request.body.getReader()
  const bytes = new Uint8Array(max)
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (size + value.length > max) {
        void reader.cancel().catch(() => {})
        return fail(413, tooLarge)
      }
      bytes.set(value, size)
      size += value.length
    }
    const body = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size))
    return parseBody(JSON.parse(body)) ?? fail(400, invalid)
  } catch {
    return fail(400, invalid)
  } finally {
    reader.releaseLock()
  }
}

function failure(signal) {
  if (signal.reason?.name === 'TimeoutError') return { code: 'timeout', message: '답변 시간이 초과되었습니다.' }
  if (signal.aborted) return { code: 'cancelled', message: '답변을 중단했습니다.' }
  return unavailable
}

export async function ask(context, Client = Anthropic) {
  const { request, env } = context
  const get = request.method === 'GET'
  const origin = request.headers.get('Origin')
  if (!get && request.method !== 'POST') return fail(405, invalid)
  if ((!get || origin !== null) && origin !== new URL(request.url).origin) {
    return fail(403, { code: 'origin', message: '가이드북에서 질문해 주세요.' })
  }
  const db = env.CHAT_DB
  const status = (provider, limit, remaining, now = Date.now()) => Response.json(
    { provider, limit, remaining, resetAt: resetAt(now) }, { headers })
  const off = () => get ? status('off', 0, 0) : fail(503, disabled)
  if (env.CHAT_ENABLED !== '1' || !env.ANTHROPIC_API_KEY?.trim() || !env.CHAT_SALT?.trim()
    || !db?.prepare || !db.batch) return off()
  const device = request.headers.get('X-PX-Device')
  if ((!get || device !== null) && !/^[\x20-\x7e]{16,64}$/.test(device ?? '')) return fail(400, invalid)

  try {
    const limit = limits(env)
    if (get) {
      const now = Date.now()
      const keys = await buckets(env, request, now)
      return status('haiku', limit.device, await remaining(db, keys, limit), now)
    }
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return fail(415, { code: 'json', message: 'JSON 형식으로 보내 주세요.' })
    }
    const data = await read(request)
    if (data instanceof Response) return data
    const docs = await documents(env.ASSETS, request, data)
    // 느린 요청 본문 수신 중 자정을 넘거나 동시 요청 잠금 시간이 줄어들지 않게 합니다.
    const now = Date.now()
    const keys = await buckets(env, request, now, answerKey(data, docs))
    const cached = await cachedAnswer(db, keys.answer, now)
    const { effort } = data
    const { input, output } = budgets[effort]
    const sources = docs.map(({ id, title, link, url }, i) => ({ n: i + 1, id, title, link, url }))
    // 입력 전체가 캐시 쓰기 단가로 청구되는 경우까지 선점합니다.
    const amount = cached ? 0 : cost({ input: 0, output, cacheRead: 0, cacheWrite: input })
    const id = await reserve(db, keys, limit, amount, now)
    if (!id) return fail(429, { code: 'limit', message: '이용 한도에 도달했거나 답변이 진행 중입니다.' })

    const abort = new AbortController()
    const signal = AbortSignal.any([request.signal, abort.signal, AbortSignal.timeout(90_000)])
    const billing = { usage: zero }
    // 결산 오류 시에도 선점액은 유지되고 잠금은 만료됩니다.
    const release = () => settle(db, id, billing.usage ? cost(billing.usage) : null).catch(() => {})
    try {
      signal.throwIfAborted()
      let stream
      if (!cached) {
        const { messages } = new Client({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 0, logLevel: 'off' })
        const params = await prompt(messages, data, docs, signal)
        if (!params) {
          await release()
          return fail(413, tooLarge)
        }
        signal.throwIfAborted()
        billing.usage = null
        stream = await messages.create(params, { signal })
      }
      const body = events(async send => {
        try {
          send('meta', { effort, sources })
          if (cached) {
            send('delta', { text: cached })
            send('done', { stop: 'end_turn', grounded: true, cached: true, usage: zero })
          } else {
            const answer = await consume(stream, sources.length, send, billing, signal)
            if (answer && keys.answer && !answer.includes(data.question)) {
              await saveAnswer(db, keys.answer, answer, Date.now()).catch(() => {})
            }
          }
        } catch {
          send('error', failure(signal))
        } finally {
          await release()
        }
      }, abort, context)
      return new Response(body, { headers: { ...headers, 'Content-Type': 'text/event-stream; charset=utf-8' } })
    } catch {
      context.waitUntil(release())
      return fail(signal.aborted ? 504 : 502, failure(signal))
    }
  } catch {
    return off()
  }
}
