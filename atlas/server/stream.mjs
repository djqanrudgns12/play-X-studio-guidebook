import { usageOf } from './quota.mjs'

const encoder = new TextEncoder()

export function events(run, abort, context) {
  let cancelled = false
  return new ReadableStream({
    start(controller) {
      function send(type, data) {
        if (!cancelled) controller.enqueue(encoder.encode('event: ' + type + '\ndata: ' + JSON.stringify(data) + '\n\n'))
      }
      const task = run(send).finally(() => {
        if (!cancelled) controller.close()
      })
      context.waitUntil(task)
    },
    cancel() {
      cancelled = true
      abort.abort()
    }
  })
}

export async function consume(stream, size, send, billing, signal) {
  let answer = '', pending = '', stop, complete = false
  let cited = false, invalid = false
  const raw = {}
  const textBlocks = new Set()

  // 번호가 여러 델타로 나뉘어도 없는 출처를 내보내지 않습니다.
  function write(text, final = false) {
    let part = pending + text
    pending = final ? '' : part.match(/\[\d*$/)?.[0] ?? ''
    part = part.slice(0, part.length - pending.length).replace(/\[(\d+)\]/g, (match, n) => {
      if (/^[1-9]\d?$/.test(n) && Number(n) <= size) {
        cited = true
        return match
      }
      invalid = true
      return ''
    })
    if (part) {
      answer += part
      send('delta', { text: part })
    }
  }

  for await (const event of stream) {
    signal.throwIfAborted()
    switch (event.type) {
      case 'message_start':
        Object.assign(raw, event.message.usage)
        break
      case 'content_block_start':
        if (event.content_block.type === 'text') {
          textBlocks.add(event.index)
          write(event.content_block.text ?? '')
        }
        break
      case 'content_block_delta':
        if (textBlocks.has(event.index) && event.delta.type === 'text_delta') write(event.delta.text)
        break
      case 'content_block_stop':
        textBlocks.delete(event.index)
        break
      case 'message_delta':
        stop = event.delta.stop_reason ?? stop
        // 최종 누적치가 시작 이벤트의 값을 대체합니다.
        for (const [key, value] of Object.entries(event.usage ?? {})) {
          if (value != null) raw[key] = value
        }
        if (stop && event.usage?.output_tokens != null) billing.usage = usageOf(raw)
        break
      case 'message_stop':
        complete = true
        break
      case 'error':
        throw Error()
    }
  }
  signal.throwIfAborted()
  if (!complete || !billing.usage || !['end_turn', 'refusal', 'max_tokens'].includes(stop)) throw Error()
  write('', true)
  if (stop === 'end_turn' && !answer.trim()) stop = 'empty'
  // 거절·잘림·빈 답도 정상적으로 종료된 스트림입니다. 화면은 done.stop에 따라 안내합니다.
  const grounded = stop === 'end_turn' && cited && !invalid
  send('done', { stop, grounded, cached: false, usage: billing.usage })
  return grounded ? answer : null
}
