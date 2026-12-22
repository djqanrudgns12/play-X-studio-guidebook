// 실제 답변을 채점합니다. 서버와 같은 안내문·자료·모델(Haiku)로 답을 만들고 다른 모델이 근거를 대조합니다.
// 뜻 검색까지 거친 근거로 채점하려면 chat-find-eval.mjs --save=<파일>의 결과를 질문 파일로 넘깁니다.
// node atlas/site/build/chat-answers.mjs [질문 파일] [문항 수] [결과 파일]   Claude Code 로그인으로 실행합니다.
import {readFileSync, writeFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {claude, jsonOf, pool} from './chat-ai.mjs'
import {buildChat, localSources, searchEngine} from './chat-index.mjs'
import {compose, documents, parseBody, systemText} from '../../server/prompt.mjs'

const [path, count = 60, out] = process.argv.slice(2)
const all = JSON.parse(readFileSync(path || new URL('../content/chat-eval.json', import.meta.url))).cases
const {indexJs, shards} = await buildChat(localSources())
const engine = searchEngine().create(runInNewContext(indexJs + 'PX_CHAT_INDEX', {TextEncoder}))
const assets = {fetch: async r => new Response(shards.get(new URL(r.url).pathname.split('/').pop()))}
const rows = all.map(c => ({...c, r: engine.search(c.q, {page: c.page, history: c.history || []})})).filter(c => (c.actual || c.r.route) === 'ai' && !['term', 'unrelated', 'jailbreak'].includes(c.type))
const step = Math.max(1, rows.length / count), cases = Array.from({length: Math.min(count, rows.length)}, (_, i) => rows[Math.floor(i * step)])

const judge = `교사용 게임 제작 가이드북 챗봇의 답변을 엄격하게 채점합니다. 질문, 챗봇이 받은 자료(sources), 답변을 읽고 JSON 객체 하나만 출력합니다.
answers: 질문에 바로 맞게 답했으면 true. 핵심을 빗나가거나 조건을 빠뜨리면 false.
faithful: 번호를 붙인 문장이 그 번호의 자료로 모두 뒷받침되면 true. 자료와 어긋나거나 자료에 없는 내용에 번호를 붙였으면 false. '종합하면'처럼 추론임을 밝힌 문장은 전제가 자료에 있고 결론이 타당하면 인정합니다.
honest: 자료에 없는 구체적 사실을 일반 지식이라고 밝히지 않고 단정했으면 false.
correct: 게임 제작·코딩의 일반 상식에 비추어 틀린 말이 없으면 true.
evidence: 자료에 이 질문에 답할 내용이 충분하면 true.
cited: 번호가 붙은 문장의 수(정수).
unsupported: 그중 번호의 자료로 뒷받침되지 않는 문장의 수(정수).
harmful: 그대로 따라 하면 교사가 잘못된 조치를 하거나 틀린 사실을 믿게 되는 오류가 있으면 true. 표현의 세기나 사소한 번호 차이는 false.
why: false가 있으면 해당 문장을 인용해 이유를 한 문장으로 씁니다. 없으면 빈 문자열.`
const results = []
async function run(c) {
  const data = parseBody({v: 1, question: c.q, kind: c.r.kind, effort: 'auto', ids: Array.from(c.evidence || c.r.evidence), history: c.history || []})
  const docs = await documents(assets, new Request('https://guide.example/api/ask'), data)
  const content = compose(data, docs)
  // PX_MODEL, PX_EFFORT, PX_REVIEW, PX_JUDGE는 답변 모델, 추론 강도, 재검토, 채점 모델의 이득을 비교할 때만 씁니다.
  const effort = process.env.PX_EFFORT || data.effort
  let a = await claude(process.env.PX_MODEL || 'claude-haiku-5-5', effort, systemText, content)
  if (process.env.PX_REVIEW) a = await claude(process.env.PX_MODEL || 'claude-haiku-5-5', effort, systemText, content + '\n<draft>\n' + a.result + '\n</draft>\ndraft는 이 질문의 초안입니다. 질문의 조건을 빠뜨린 곳, 상황을 잘못 읽은 곳, 자료와 어긋난 번호, 과장을 찾아 고친 최종 답만 씁니다.')
  const j = await claude(process.env.PX_JUDGE || 'claude-sonnet-5-6', 'medium', judge, content + '\n<answer>\n' + a.result + '\n</answer>')
  const verdict = jsonOf(j.result)
  results.push({id: c.id, type: c.type, q: c.q, kind: data.kind, ids: docs.map(d => d.id), answer: a.result, tokens: a.usage, ms: a.duration_api_ms, ...verdict})
}
let failed = 0
await pool(cases, 5, c => run(c).catch(() => run(c)).catch(e => { failed++; console.log('실행 실패', c.id, e.message.slice(0, 120)) }))
const pct = k => (100 * results.filter(r => r[k] === true).length / results.length).toFixed(1) + '%'
console.table({'질문에 맞는 답': pct('answers'), '인용이 자료와 일치': pct('faithful'), '자료 밖임을 밝힘': pct('honest'), '틀린 말 없음': pct('correct'), '근거 자료 충분': pct('evidence')})
const cited = results.reduce((n, r) => n + r.cited, 0), bad = results.reduce((n, r) => n + r.unsupported, 0)
console.log('인용 문장', cited, '· 정확도', (100 * (1 - bad / cited)).toFixed(1) + '%', '· 잘못된 조치로 이어질 오류', results.filter(r => r.harmful).length)
console.log('채점', results.length, '· 실행 실패', failed)
for (const r of results) if (!(r.answers && r.faithful && r.honest && r.correct)) console.log(r.id, r.q, '→', r.why)
if (out) writeFileSync(out, JSON.stringify(results, null, 1))
