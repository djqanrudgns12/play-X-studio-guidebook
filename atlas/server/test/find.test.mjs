import test from 'node:test'
import assert from 'node:assert/strict'
import { DIMS, WIDTH, evidence, find, fuse, groupOf, parseCards, parseFind, project, reorder, select } from '../find.mjs'

const origin = 'https://guide.example'
const rows = [['a:git', 'git', 0, '되돌리기 — 저장한 때로 돌아갑니다'], ['h:git', 'git', 0, '되돌리기 순서'], ['a:jump', 'jump', 0, '점프'],
  ['t:Commit', 'git', 0, 'Commit'], ['a:old', 'old', 1, '지난 도구'], ['v:12', '', 0, '비교'], ['v:12:1', '', 0, '비교 이어서']]
const raw = ['rev1', ...rows.map(r => r.join('\t'))].join('\n')
// 축 k에만 값이 있는 벡터로 뜻이 어느 자료와 가까운지 정합니다.
const vectors = new Int8Array(rows.length * DIMS * 2)
rows.forEach((_, i) => { vectors[i * DIMS * 2 + i] = 127; vectors[i * DIMS * 2 + DIMS + i] = 127 })
const basis = new Int8Array(DIMS * WIDTH)
for (let k = 0; k < DIMS; k++) basis[k * WIDTH + k] = 127
const near = i => Array.from({ length: WIDTH }, (_, k) => k === i ? 1 : 0)

function fixture({ reply = '1', meaning = 0, used = {}, ...settings } = {}) {
  const calls = []
  const env = {
    ASSETS: { fetch: async r => new Response({ 'cards.txt': raw, 'vectors.bin': vectors, 'basis.bin': basis }[new URL(r.url).pathname.split('/').pop()]) },
    AI: { run: async (model, input) => {
      calls.push([model, input])
      if (model.includes('bge')) return { data: [near(meaning)] }
      if (reply instanceof Error) throw reply
      return { choices: [{ message: { content: reply } }] }
    } },
    CHAT_DB: { prepare: () => ({ bind: name => ({ first: async () => ({ used: used[name.split(':')[0]] ?? 1 }) }) }) },
    ...settings
  }
  const run = (data = {}, headers = {}, method = 'POST') => find({ env, request: new Request(origin + '/api/find', {
    method, headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: method === 'GET' ? undefined : typeof data === 'string' ? data : JSON.stringify({ v: 1, question: '어제 걸로 돌리고 싶어요', previous: '', rev: 'rev1', lexical: [], ...data }) }) })
  return { env, calls, run }
}

test('뜻이 가까운 글을 먼저 찾고 재정렬 답의 순서를 따른다', async () => {
  const f = fixture({ reply: '2, 1', meaning: 2 })
  const body = await (await f.run()).json()
  assert.equal(f.calls.length, 2)
  assert.equal(body.outside, false)
  assert.equal(body.picked, 2)
  assert.equal(body.order[1], 2)
  assert.equal(new Set(body.order.map(i => groupOf(rows[i][0], rows[i][1]))).size, body.order.length)
})

test('답이 되는 자료가 없다는 판정은 범위 밖으로 전한다', async () => {
  assert.equal((await (await fixture({ reply: '0' }).run()).json()).outside, true)
  assert.equal(reorder('0, 2', [5, 6]).outside, false)
  assert.deepEqual(reorder('모르겠습니다', [5, 6]).order, [5, 6])
  assert.deepEqual(reorder('9, 2, 2', [5, 6]).order, [6, 5])
})

test('재정렬이 실패하거나 하루 한도를 넘으면 합친 순위로 답한다', async () => {
  for (const setting of [{ reply: Error('끊김') }, { used: { rank: 301 } }]) {
    const f = fixture({ meaning: 2, ...setting })
    const response = await f.run()
    assert.equal(response.status, 200)
    assert.equal((await response.json()).order[0], 2)
    if (setting.used) assert.equal(f.calls.length, 1)
  }
})

test('하루 검색 한도, 장부·AI 연결 없음, 자료 판 불일치에서는 값을 주지 않는다', async () => {
  const over = fixture({ used: { find: 3001 } })
  assert.equal((await over.run()).status, 429)
  assert.equal(over.calls.length, 0)
  const alone = fixture({ CHAT_DB: undefined })
  assert.equal((await alone.run()).status, 429)
  assert.equal(alone.calls.length, 0)
  assert.equal((await fixture({ AI: undefined }).run()).status, 503)
  assert.equal((await fixture().run({ rev: 'old' })).status, 409)
})

test('출처와 형식을 먼저 확인하고 AI를 부르지 않는다', async () => {
  const f = fixture()
  for (const [data, headers, method, status] of [
    [{}, { Origin: 'https://other.example' }, 'POST', 403], [{}, {}, 'GET', 405], ['{', {}, 'POST', 400],
    [{ question: ' ' }, {}, 'POST', 400], [{ question: '가'.repeat(501) }, {}, 'POST', 400], [{ lexical: [[-1, 1]] }, {}, 'POST', 400],
    [{ lexical: Array(41).fill([0, 1]) }, {}, 'POST', 400], [{}, { 'Content-Type': 'text/plain' }, 'POST', 400]
  ]) assert.equal((await f.run(data, headers, method)).status, status)
  assert.equal(f.calls.length, 0)
  assert.equal(parseFind({ v: 2 }), null)
})

test('낱말 점수를 더하고 지원 종료 자료는 낮추며 근거에는 형제 조각을 붙인다', () => {
  const { cards } = parseCards(raw)
  const query = project(near(4), basis)
  const plain = fuse(cards, vectors, query, []), boosted = fuse(cards, vectors, project(near(0), basis), [[2, 9]])
  assert.ok(plain[4] < 1)
  assert.ok(boosted[2] > boosted[5])
  assert.deepEqual(select(cards, boosted).slice(0, 2), [0, 2])
  assert.deepEqual(evidence(cards, boosted, [0, 2]), [0, 1, 2])
  assert.equal(groupOf('v:12:1', ''), 'v:12')
})
