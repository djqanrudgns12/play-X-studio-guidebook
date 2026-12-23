// 원고 조각마다 교사가 실제로 할 법한 질문을 만들어 검색 색인을 넓힙니다.
// node atlas/site/build/chat-questions.mjs          새로 쓰거나 고친 조각만 만듭니다.
// node atlas/site/build/chat-questions.mjs --check  만들 것이 남았는지만 봅니다.
// node atlas/site/build/chat-questions.mjs --kind=term  한 종류만 만듭니다. 여러 작업 폴더가 나눠 만들 때 씁니다.
import {readFileSync, writeFileSync} from 'node:fs'
import {chatSources} from '../content/chat-sources.mjs'
import {claude, jsonOf, pool} from './chat-ai.mjs'
import {localSources} from './chat-index.mjs'

const file = new URL('../content/chat-questions.json', import.meta.url)
let saved = {}
try { saved = JSON.parse(readFileSync(file)) } catch (e) { if (e.code !== 'ENOENT') throw e }
const docs = chatSources(localSources())
const only = process.argv.find(a => a.startsWith('--kind='))?.slice(7)
const todo = docs.filter(d => saved[d.id]?.hash !== d.hash && (!only || d.kind === only))
console.log('조각', docs.length, '· 새로 만들 조각', todo.length)
if (process.argv.includes('--check')) process.exit(todo.length ? 1 : 0)

const system = `초·중등 교사용 게임 제작 가이드북의 검색 색인을 만듭니다. 각 자료를 읽고, 그 자료가 답이 되는 질문을 씁니다.
- 질문하는 사람은 전문 용어를 모르는 교사입니다. 증상, 하고 싶은 일, 수업 상황을 자기 말로 묻습니다. 자료의 제목과 전문 용어를 그대로 쓴 질문은 하나까지만 씁니다.
- 질문마다 쓰는 낱말을 다르게 합니다. 자료에 없는 쉬운 말과 비슷한 말을 많이 씁니다. 한 질문은 10~35자입니다.
- 그 자료만의 내용을 묻습니다. 어느 자료에나 맞는 막연한 질문은 쓰지 않습니다.
- kind가 term이면 낱말을 모르고 뜻을 풀어 묻는 질문("~하는 걸 뭐라고 해요?")과 그 낱말이 필요한 상황의 질문을 씁니다.
JSON 객체만 출력합니다. 키는 자료의 n, 값은 질문 배열입니다. 설명과 코드 표시는 쓰지 않습니다.`
const batches = []
for (const [list, size, want] of [[todo.filter(d => d.kind !== 'term'), 10, 8], [todo.filter(d => d.kind === 'term'), 24, 4]])
  for (let i = 0; i < list.length; i += size) batches.push([list.slice(i, i + size), want])
const known = new Set(docs.map(d => d.id))
// 오래 걸리므로 묶음 열 개마다 저장합니다. 중간에 끊겨도 만든 질문은 남습니다.
const save = () => writeFileSync(file, '{\n' + Object.keys(saved).filter(id => known.has(id)).sort().map(id => JSON.stringify(id) + ':' + JSON.stringify(saved[id])).join(',\n') + '\n}\n')
let done = 0
async function run([list, want], attempt = 1) {
  try {
    const {result} = await claude('claude-haiku-5-5', 'low', system, `자료마다 질문 ${want}개를 씁니다.\n` + JSON.stringify(list.map((d, n) => ({n, kind: d.kind, title: d.title, about: d.alias.slice(0, 3), body: d.body}))))
    const got = jsonOf(result)
    list.forEach((d, n) => {
      const q = got[n]?.filter(s => typeof s === 'string' && s.length > 4 && s.length < 80).slice(0, want)
      if (!q || q.length < 2) throw Error('질문 부족 ' + d.id)
      saved[d.id] = {hash: d.hash, q}
    })
    if (++done % 10 === 0) save()
  } catch (e) {
    if (attempt === 3) { console.log('실패', list[0].id, String(e).slice(0, 160)); return }
    return run([list, want], attempt + 1)
  }
}
await pool(batches, 12, job => run(job))
save()
const left = docs.filter(d => saved[d.id]?.hash !== d.hash).length
console.log('완료 묶음', done + '/' + batches.length, '· 남은 조각', left)
process.exitCode = left ? 1 : 0
