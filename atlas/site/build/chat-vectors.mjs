// 원고 조각과 예상 질문의 뜻을 벡터로 바꿔 저장합니다. 새로 쓰거나 고친 조각만 계산합니다.
// node atlas/site/build/chat-vectors.mjs          Cloudflare 로그인(wrangler login)으로 Workers AI를 부릅니다.
// node atlas/site/build/chat-vectors.mjs --check  계산할 것이 남았는지만 봅니다.
import {createHash} from 'node:crypto'
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {DIMS, embedModel, project} from '../../server/find.mjs'
import {localAI} from './chat-ai.mjs'
import {chatSources} from '../content/chat-sources.mjs'

const at = name => new URL('../content/' + name, import.meta.url)
const ROW = DIMS * 2
export const stampOf = (doc, q = []) => createHash('sha256').update(JSON.stringify([embedModel, doc.hash, q])).digest('hex').slice(0, 12)
export function savedVectors() {
  if (!existsSync(at('chat-vectors.json'))) return {rows: new Map(), stamps: {}}
  const stamps = JSON.parse(readFileSync(at('chat-vectors.json'))), bin = readFileSync(at('chat-vectors.bin'))
  return {stamps, rows: new Map(Object.keys(stamps).map((id, i) => [id, new Int8Array(bin.buffer, bin.byteOffset + i * ROW, ROW)]))}
}
export const basis = () => { const b = readFileSync(at('chat-basis.bin')); return new Int8Array(b.buffer, b.byteOffset, b.length) }

// 공개본에 싣는 표: 본문과 예상 질문의 벡터를 더해 한 줄로 줄이고 색인과 같은 순서로 놓습니다. 낡은 줄은 0으로 비워 낱말 검색만 쓰게 합니다.
export function vectorTable(docs, questions = {}) {
  const {stamps, rows} = savedVectors(), out = new Int8Array(docs.length * DIMS)
  let stale = 0
  docs.forEach((d, i) => { if (stamps[d.id] === stampOf(d, questions[d.id]?.q)) { const r = rows.get(d.id); for (let k = 0; k < DIMS; k++) out[i * DIMS + k] = Math.round((r[k] + r[DIMS + k]) / 2) } else stale++ })
  return {bin: Buffer.from(out.buffer), stale}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {localSources} = await import('./chat-index.mjs')
  const sources = localSources(), docs = chatSources(sources), {stamps, rows} = savedVectors()
  const asked = d => sources.questions[d.id]?.q || []
  const todo = docs.filter(d => stamps[d.id] !== stampOf(d, sources.questions[d.id]?.q))
  console.log('조각', docs.length, '· 계산할 조각', todo.length)
  if (process.argv.includes('--check') || !todo.length) process.exit(todo.length ? 1 : 0)
  // 하루 무료 사용량이 끝나거나 연결이 끊겨도 계산한 줄은 남깁니다. 다시 실행하면 남은 조각만 계산합니다.
  const save = () => {
    const ids = docs.map(d => d.id).filter(id => rows.has(id)).sort()
    writeFileSync(at('chat-vectors.json'), '{\n' + ids.map(id => JSON.stringify(id) + ':' + JSON.stringify(stamps[id])).join(',\n') + '\n}\n')
    writeFileSync(at('chat-vectors.bin'), Buffer.concat(ids.map(id => Buffer.from(rows.get(id).slice().buffer))))
    console.log('저장', ids.length)
  }
  const ai = await localAI(8797, {embedOnly: true})
  try {
    const B = basis()
    const embed = async list => (await ai.run(embedModel, {text: list})).data.map(v => project(v, B))
    const quantize = v => { const m = Math.hypot(...v) || 1; return Int8Array.from(v, x => Math.max(-127, Math.min(127, Math.round(x / m * 127)))) }
    const jobs = []
    for (let i = 0; i < todo.length; i += 6) jobs.push(todo.slice(i, i + 6))
    await Promise.all(Array.from({length: 6}, async () => {
      while (jobs.length) {
        const group = jobs.shift(), list = group.flatMap(d => [d.title + ' (' + d.alias.slice(0, 5).join(', ') + ')\n' + d.body, ...asked(d)])
        const got = await embed(list)
        let n = 0
        for (const d of group) {
          const body = got[n++], qs = got.slice(n, n += asked(d).length)
          const mean = qs.length ? body.map((_, k) => qs.reduce((s, v) => s + v[k], 0)) : body
          const row = new Int8Array(ROW)
          row.set(quantize(body)); row.set(quantize(mean), DIMS)
          rows.set(d.id, row); stamps[d.id] = stampOf(d, sources.questions[d.id]?.q)
        }
      }
    }))
  } finally { ai.stop(); save() }
}
