// 원고 조각과 예상 질문의 뜻을 벡터로 바꿔 저장합니다. 새로 쓰거나 고친 조각만 계산합니다.
// node atlas/site/build/chat-vectors.mjs          Cloudflare 로그인(wrangler login)으로 Workers AI를 부릅니다.
// node atlas/site/build/chat-vectors.mjs --check  계산할 것이 남았는지만 봅니다.
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {DIMS, embedModel, project} from '../../server/find.mjs'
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

// 공개본에 싣는 표: 색인과 같은 순서로 놓고, 낡은 줄은 0으로 비워 낱말 검색만 쓰게 합니다.
export function vectorTable(docs, questions = {}) {
  const {stamps, rows} = savedVectors(), out = new Int8Array(docs.length * ROW)
  let stale = 0
  docs.forEach((d, i) => { if (stamps[d.id] === stampOf(d, questions[d.id]?.q)) out.set(rows.get(d.id), i * ROW); else stale++ })
  return {bin: Buffer.from(out.buffer), stale}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {localSources} = await import('./chat-index.mjs')
  const sources = localSources(), docs = chatSources(sources), {stamps, rows} = savedVectors()
  const asked = d => sources.questions[d.id]?.q || []
  const todo = docs.filter(d => stamps[d.id] !== stampOf(d, sources.questions[d.id]?.q))
  console.log('조각', docs.length, '· 계산할 조각', todo.length)
  if (process.argv.includes('--check') || !todo.length) process.exit(todo.length ? 1 : 0)
  const dir = mkdtempSync(join(tmpdir(), 'px-embed-')), port = 8797
  writeFileSync(join(dir, 'w.js'), 'export default{async fetch(r,e){try{return Response.json(await e.AI.run(...await r.json()))}catch(x){return Response.json({error:String(x)},{status:500})}}}')
  writeFileSync(join(dir, 'wrangler.toml'), 'name="px-embed-local"\nmain="w.js"\ncompatibility_date="2026-10-01"\n[ai]\nbinding="AI"\nremote=true\n')
  const server = spawn('npx', ['-y', 'wrangler@4.151.3', 'dev', '--port', String(port)], {cwd: dir, detached: true, stdio: ['ignore', 'pipe', 'pipe']})
  try {
    await new Promise((ok, no) => { server.stdout.on('data', d => String(d).includes('Ready on') && ok()); server.on('exit', () => no(Error('wrangler 실행 실패'))); setTimeout(() => no(Error('wrangler 준비 시간 초과')), 90_000) })
    const B = basis()
    const embed = async (list, tries = 4) => {
      const r = await fetch('http://localhost:' + port, {method: 'POST', body: JSON.stringify([embedModel, {text: list}])}).then(r => r.json())
      if (r.data) return r.data.map(v => project(v, B))
      if (!tries) throw Error(r.error); await new Promise(ok => setTimeout(ok, 1500)); return embed(list, tries - 1)
    }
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
  } finally { try { process.kill(-server.pid) } catch {} rmSync(dir, {recursive: true, force: true}) }
  const ids = docs.map(d => d.id).sort()
  writeFileSync(at('chat-vectors.json'), '{\n' + ids.map(id => JSON.stringify(id) + ':' + JSON.stringify(stamps[id])).join(',\n') + '\n}\n')
  writeFileSync(at('chat-vectors.bin'), Buffer.concat(ids.map(id => Buffer.from(rows.get(id).slice().buffer))))
  console.log('저장', ids.length)
}
