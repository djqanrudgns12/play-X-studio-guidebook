// 챗봇 자료를 만들고 채점할 때 쓰는 모델 연결입니다. 공개본에는 들어가지 않습니다.
import {spawn} from 'node:child_process'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

// Claude Code 로그인으로 한 번 묻습니다. API 키를 쓰지 않습니다.
export function claude(model, effort, system, input) {
  return new Promise((resolve, reject) => {
    const p = spawn('claude', ['-p', '--model', model, '--effort', effort, '--system-prompt', system, '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--no-session-persistence', '--output-format', 'json'])
    let text = ''
    p.stdout.on('data', d => text += d)
    p.on('close', () => { try { const j = JSON.parse(text); j.is_error ? reject(Error(j.result)) : resolve(j) } catch { reject(Error(text.slice(0, 200))) } })
    p.stdin.end(input)
  })
}
export const jsonOf = (text, open = '{', close = '}') => JSON.parse(text.slice(text.indexOf(open), text.lastIndexOf(close) + 1))

// Workers AI를 wrangler 로그인으로 부르는 임시 서버입니다. 다 쓰면 stop()을 부릅니다.
// PX_EMBED_URL에 같은 bge-m3를 띄운 로컬 주소를 주면 임베딩은 그쪽으로 보내 무료 사용량을 아낍니다.
export async function localAI(port = 8797, {embedOnly = false} = {}) {
  const local = process.env.PX_EMBED_URL
  const post = (url, model, input) => fetch(url, {method: 'POST', body: JSON.stringify([model, input])}).then(r => r.json())
  if (local && embedOnly) return {run: (model, input) => post(local, model, input), stop() {}}
  const dir = mkdtempSync(join(tmpdir(), 'px-ai-'))
  writeFileSync(join(dir, 'w.js'), 'export default{async fetch(r,e){try{return Response.json(await e.AI.run(...await r.json()))}catch(x){return Response.json({error:String(x)},{status:500})}}}')
  writeFileSync(join(dir, 'wrangler.toml'), 'name="px-local-ai"\nmain="w.js"\ncompatibility_date="2026-10-01"\n[ai]\nbinding="AI"\nremote=true\n')
  const server = spawn('npx', ['-y', 'wrangler@4.151.3', 'dev', '--port', String(port)], {cwd: dir, detached: true, stdio: ['ignore', 'pipe', 'pipe']})
  const stop = () => { try { process.kill(-server.pid) } catch {} rmSync(dir, {recursive: true, force: true}) }
  try {
    await new Promise((ok, no) => {
      server.stdout.on('data', d => String(d).includes('Ready on') && ok())
      server.on('exit', () => no(Error('wrangler 실행 실패')))
      setTimeout(() => no(Error('wrangler 준비 시간 초과')), 90_000).unref()
    })
  } catch (e) { stop(); throw e }
  async function run(model, input, tries = 3) {
    const out = await post(local && model.includes('bge-m3') ? local : 'http://localhost:' + port, model, input).catch(e => ({error: String(e)}))
    if (!out.error) return out
    if (!tries) throw Error(out.error)
    await new Promise(ok => setTimeout(ok, 1500))
    return run(model, input, tries - 1)
  }
  return {run, stop}
}

export async function pool(list, size, work) {
  const queue = [...list]
  await Promise.all(Array.from({length: size}, async () => { while (queue.length) await work(queue.shift()) }))
}
