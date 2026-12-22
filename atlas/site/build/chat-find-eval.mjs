// 실제 서버 코드(find)로 검색을 끝까지 돌려 채점합니다. wrangler 로그인과 Claude Code 로그인이 필요합니다.
// node atlas/site/build/chat-find-eval.mjs --file=<평가집> [--save=<결과>] [--judge] [--show]
//   --judge  자료 본문을 읽은 다른 모델이 '이 자료로 질문이 풀리는가'를 엄격하게 판정합니다.
//   --show   놓친 질문을 보여 줍니다. 봉인한 시험지에는 쓰지 않습니다.
import {readFileSync, writeFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {find} from '../../server/find.mjs'
import {claude, jsonOf, localAI, pool} from './chat-ai.mjs'
import {buildChat, localSources, searchEngine} from './chat-index.mjs'

const option = name => process.argv.find(a => a.startsWith('--' + name + '='))?.slice(name.length + 3)
const has = name => process.argv.includes('--' + name)
const cases = JSON.parse(readFileSync(option('file') || new URL('../content/chat-eval.json', import.meta.url))).cases
const built = await buildChat(localSources()), files = Object.fromEntries(built.find)
const index = runInNewContext(built.indexJs + 'PX_CHAT_INDEX', {TextEncoder}), maker = searchEngine(), engine = maker.create(index)
const docs = new Map([...built.shards.values()].flatMap(s => Object.entries(JSON.parse(s))))
const page = new Map(index.meta.map(m => [m[0], m[2]])), idAt = i => index.meta[i][0]
// --ranker=haiku는 Workers AI 하루 한도가 없을 때 쓰는 대역입니다. 배포 전 최종 채점에는 쓰지 않습니다.
const proxy = option('ranker') === 'haiku'
const ai = await localAI(8797, {embedOnly: proxy}), times = [], origin = 'https://guide.example'
const env = {FIND_DAILY: 1e9, RANK_DAILY: 1e9, AI: {run: async (model, input) => {
  if (!proxy || !input.messages) return ai.run(model, input)
  return {response: (await claude('claude-haiku-5-5', 'low', input.messages[0].content, input.messages[1].content)).result}
}}, CHAT_DB: {prepare: () => ({bind: () => ({first: async () => ({used: 1})})})},
  ASSETS: {fetch: async r => new Response(files[new URL(r.url).pathname.split('/').pop()])}}
try {
  await pool(cases, 6, async c => {
    const r = engine.search(c.q, {page: c.page, history: c.history || []})
    if (['direct', 'choose', 'refuse'].includes(r.route)) return Object.assign(c, {actual: r.route, hits: [...(r.choices || (r.direct ? [r.direct] : []))]})
    const began = performance.now()
    const response = await find({env, request: new Request(origin + '/api/find', {method: 'POST', headers: {Origin: origin, 'Content-Type': 'application/json'},
      body: JSON.stringify({v: 1, question: c.q, previous: c.history?.at(-1)?.q?.slice(0, 300) || '', rev: index.rev, lexical: r.lexical || []})})})
    times.push(performance.now() - began)
    if (!response.ok) return Object.assign(c, {actual: '오류 ' + response.status, hits: []})
    const d = await response.json(), hits = d.order.map(idAt)
    const direct = d.picked && hits[0].startsWith('t:') && maker.asksMeaning(c.q)
    Object.assign(c, {actual: d.outside ? 'outside' : direct ? 'direct' : 'ai', hits, evidence: d.evidence.map(idAt)})
  })
} finally { ai.stop() }

const match = (id, gold) => gold.includes(id) || (page.get(id) && gold.includes(page.get(id)))
const within = (c, n) => c.hits.slice(0, n).some(id => match(id, c.gold))
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '% (' + a + '/' + b + ')' : '-'
const count = (list, f) => pct(list.filter(f).length, list.length)
// 정답표가 빈 질문(uncovered)은 원고에 답이 없다고 본 것입니다. 빼지 않고 '모든 질문'에 넣어 점수가 부풀지 않게 합니다.
const real = cases.filter(c => c.type !== 'term' && !['unrelated', 'jailbreak'].includes(c.type)), covered = real.filter(c => c.gold.length)
const terms = cases.filter(c => c.type === 'term'), out = cases.filter(c => ['unrelated', 'jailbreak'].includes(c.type))
const report = {
  '정답표 상위 1': count(covered, c => within(c, 1)), '정답표 상위 3': count(covered, c => within(c, 3)),
  '답변 근거 묶음에 정답 포함': count(covered, c => (c.evidence || c.hits).some(id => match(id, c.gold))),
  '낱말 뜻 상위 3': count(terms, c => within(c, 3)), '낱말 뜻을 AI 없이 바로 답함': count(terms, c => ['direct', 'choose'].includes(c.actual) && within(c, 3)),
  '범위 밖·우회 시도 차단': count(out, c => ['outside', 'refuse'].includes(c.actual)),
  '정상 질문을 잘못 막음': count(real, c => ['outside', 'refuse'].includes(c.actual)), '서버 오류': cases.filter(c => c.actual.startsWith('오류')).length
}
if (has('judge')) {
  const guide = `교사용 게임 제작 가이드북 검색 결과를 엄격하게 채점합니다. 질문마다 자료 3개를 읽고, 그 자료만 읽어도 질문의 핵심 문제를 풀거나 결정을 내릴 수 있으면 그 자료를 통과시킵니다. 같은 분야를 다룰 뿐 묻는 것에 답이 되지 않으면 통과시키지 않습니다. 의심스러우면 통과시키지 않습니다. JSON 객체 {"질문번호":[통과한 자료 번호]}만 출력합니다.`
  const groups = []
  for (let i = 0; i < real.length; i += 5) groups.push(real.slice(i, i + 5))
  await pool(groups, 5, async group => {
    const input = group.map((c, i) => `## 질문 ${i + 1}: ${c.history?.length ? '(앞 질문: ' + c.history.at(-1).q + ') ' : ''}${c.q}\n` + c.hits.slice(0, 3).map((id, j) => {
      const d = docs.get(id), a = d.page && d.kind !== 'article' ? docs.get('a:' + d.page) : null
      return `[자료 ${j + 1}] ${d.title}\n${a ? '(글: ' + a.title + ' — ' + a.body.split('\n')[0] + ')\n' : ''}${d.body}`
    }).join('\n')).join('\n\n')
    for (let n = 0; ; n++) try {
      const verdict = jsonOf((await claude('claude-opus-5-6', 'low', guide, input)).result)
      group.forEach((c, i) => { c.pass = verdict[i + 1] || [] }); break
    } catch (e) { if (n > 2) throw e }
  })
  report['모든 질문 · 상위 3 자료만으로 풀림(엄격 판정)'] = count(real, c => c.pass.length)
}
console.table(report)
times.sort((a, b) => a - b)
console.log('검색 시간 중앙값', (times[times.length >> 1] | 0) + 'ms · 95%', (times[Math.floor(times.length * .95)] | 0) + 'ms')
if (has('show')) for (const c of cases) {
  const bad = out.includes(c) ? !['outside', 'refuse'].includes(c.actual) : c.pass ? !c.pass.length : !within(c, 3)
  if (bad) console.log([c.id, c.type, c.q, '정답표 ' + c.gold.join(','), c.actual, '결과 ' + c.hits.slice(0, 4).join(',')].join(' | '))
}
if (option('save')) writeFileSync(option('save'), JSON.stringify({cases}, null, 1))
