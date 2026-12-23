// 화면 도감의 원고를 모아 검사하고, 공개 파일에 실을 꼴로 나눕니다.
import regions from './regions.mjs'
import moving from './moving.mjs'
import input from './input.mjs'
import windows from './windows.mjs'
import status from './status.mjs'
import layout from './layout.mjs'
import look from './look.mjs'
import motion from './motion.mjs'
import {sets, looks, recall} from './compare.mjs'
import {chapters} from './glossary.mjs'
import {origins} from './origins.mjs'

export const cats = [
  {key: 'regions', name: '화면 구성', ask: '화면을 어떤 부분으로 나눕니까?', list: regions},
  {key: 'moving', name: '이동과 찾기', ask: '다른 내용으로 어떻게 옮겨 갑니까?', list: moving},
  {key: 'input', name: '누르고 고르기', ask: '무엇을 누르고 어떻게 고릅니까?', list: input},
  {key: 'windows', name: '창과 패널', ask: '지금 화면 위에 무엇을 더 엽니까?', list: windows},
  {key: 'status', name: '상태와 알림', ask: '지금 무슨 일이 일어나고 있습니까?', list: status},
  {key: 'layout', name: '간격과 배치', ask: '어디를 얼마나 띄웁니까?', list: layout},
  {key: 'look', name: '모양과 글자', ask: '어떤 모습으로 보이게 합니까?', list: look},
  {key: 'motion', name: '움직임', ask: '언제 어떻게 바뀝니까?', list: motion}
]
// 여러 부품을 두루 부르는 말입니다. 실물 대신 그림을 놓고 고르게 합니다.
const FORK = {
  'popup-window': {note: '팝업은 갑자기 뜨는 것을 모두 부르는 말입니다. AI에게는 아래에서 고른 이름으로 말해야 원하는 창이 나옵니다.', list: [['modal', '가운데에 뜨고 뒤를 막습니다.'], ['alert-dialog', '정말 할지 짧게 묻습니다.'], ['popover', '누른 버튼 옆에 작게 뜹니다.'], ['bottom-sheet', '아래에서 올라옵니다.'], ['toast', '잠깐 떴다가 사라집니다.'], ['banner', '맨 위에 띠로 남습니다.']]},
  panel: {note: '패널은 화면의 한 구역을 두루 부르는 말입니다. 어디에 있고 늘 보이는지에 따라 아래 이름으로 말합니다.', list: [['sidebar', '옆에 늘 보입니다.'], ['side-sheet', '옆에 붙어 본문과 함께 봅니다.'], ['drawer', '숨어 있다가 옆에서 나옵니다.'], ['bottom-sheet', '아래에서 올라옵니다.'], ['card', '내용 한 덩어리를 담습니다.'], ['toolbar', '도구 버튼을 모읍니다.']]}
}
const LIMIT = {ko: 24, en: 40, one: 55, use: 80, avoid: 80, say: 110, naming: 100}
const GLYPH = /[→←↔⇒⇐⚡💡🔥✅❌⚠🎯📌👍👉⭐✨🚀💪🎉🙌—–]/u
const VOICE = /[가-힣]+(?:해요|세요|할까요|볼까요|거든요|네요|아요|어요|예요|이에요|돼요|줘요|나요|군요|데요|잖아요|할게요|볼게요|을게요)[.?!]?(?:\s|$)/
const len = s => [...String(s ?? '')].length
const host = u => new URL(u).hostname.replace(/^www\./, '').split('.').slice(-2).join('.')

export function buildAtlas({terms}) {
  const bad = [], fail = (id, why) => bad.push(id + ' · ' + why)
  const lexicon = new Set(terms.map(t => t.term)), all = cats.flatMap(c => c.list.map(t => ({...t, cat: c.key}))), byId = new Map()
  for (const t of all) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.id || '') || ['compare', 'all'].includes(t.id)) fail(t.id, 'id 형식')
    if (byId.has(t.id)) fail(t.id, 'id 중복')
    byId.set(t.id, t)
  }
  for (const t of all) {
    for (const [k, n] of Object.entries(LIMIT)) if (len(t[k]) > n || k !== 'naming' && !t[k]) fail(t.id, k + ' ' + len(t[k]) + '/' + n)
    if (t.term && !lexicon.has(t.term)) fail(t.id, '백과에 없는 용어 ' + t.term)
    if (!Array.isArray(t.seek) || t.seek.length < 3) fail(t.id, '모습 말이 3개보다 적습니다')
    if (!Array.isArray(t.vs) || t.vs.length !== 2 || t.vs.some(([i, s]) => !byId.has(i) || i === t.id || !s || len(s) > 60)) fail(t.id, '헷갈리는 용어')
    if (!Array.isArray(t.aka) || t.aka.some(a => !a)) fail(t.id, '다른 이름')
    if (!Array.isArray(t.refs) || t.refs.some(([n, u]) => !n || !/^https:\/\//.test(u)) || new Set(t.refs.map(r => host(r[1]))).size < 2) fail(t.id, '서로 다른 기관의 출처 두 곳')
    if (!/주세요\.$/.test(t.say)) fail(t.id, '요청 문장의 끝')
    const text = [t.ko, t.one, t.use, t.avoid, t.say, t.naming, ...t.seek, ...t.vs.map(v => v[1])].join('\n')
    if (GLYPH.test(text)) fail(t.id, '금지한 기호 ' + text.match(GLYPH)[0])
    const voice = [t.one, t.use, t.avoid, t.naming, ...t.vs.map(v => v[1])].join('\n')
    if (VOICE.test(voice)) fail(t.id, '말투 ' + voice.match(VOICE)[0])
  }
  const known = (id, where) => { if (!byId.has(id)) fail(where, '없는 용어 ' + id) }
  if (new Set(sets.map(s => s.id)).size !== sets.length) fail('비교', 'id 중복')
  for (const s of sets) {
    s.ids.forEach(i => known(i, '비교 ' + s.id))
    if (!s.ask || s.rows.length > 3 || s.rows.some(r => r.length !== s.ids.length + 1) || !['side', 'swap', 'one', 'race'].includes(s.how) || s.how === 'one' && !s.demo) fail('비교 ' + s.id, '형식')
    if (GLYPH.test(JSON.stringify(s)) || VOICE.test([s.ask, s.tip, ...s.rows.flat()].join('\n'))) fail('비교 ' + s.id, '문장')
  }
  for (const l of looks) [l.pic, ...l.ids].forEach(i => known(i, '모습 ' + l.name))
  for (const q of recall) {
    [q.id, q.ok, ...q.opts].forEach(i => known(i, '떠올리기 ' + q.id))
    if (!q.opts.includes(q.ok) || VOICE.test([q.see, q.next, q.why].join('\n'))) fail('떠올리기 ' + q.id, '형식')
  }
  for (const [id, f] of Object.entries(FORK)) { known(id, '갈림길'); f.list.forEach(([i]) => known(i, '갈림길 ' + id)) }
  const listed = new Set()
  for (const c of chapters) for (const t of c.terms) {
    if (!lexicon.has(t)) fail('설명집 ' + c.name, '백과에 없는 용어 ' + t)
    if (listed.has(t)) fail('설명집 ' + c.name, '두 번 실린 용어 ' + t)
    listed.add(t)
  }
  for (const [id, o] of Object.entries(origins)) {
    known(id, '유래')
    if (!o.text || len(o.text) > 120 || GLYPH.test(o.text) || VOICE.test(o.text) || o.art && !o.alt) fail('유래 ' + id, '형식')
  }
  if (bad.length) throw Error('화면 도감 원고 오류 ' + bad.length + '건\n' + bad.slice(0, 40).join('\n'))

  // 백과의 한 항목에 도감 그림이 여럿일 수 있어(시트 등) 배열로 잇습니다.
  const links = {}
  for (const t of all) if (t.term) (links[t.term] ??= []).push([t.id, t.ko])
  const index = {
    cats: cats.map(({key, name, ask}) => ({key, name, ask})),
    terms: all.map(({id, ko, en, cat, core, one, aka, seek, term}) => ({id, ko, en, cat, core: !!core, one, aka, seek, term})),
    sets, looks, recall, chapters, glossary: listed.size, lexicon: terms.length
  }
  const text = Object.fromEntries(cats.map(c => [c.key, Object.fromEntries(c.list.map(({id, use, avoid, vs, say, naming, refs}) => {
    const o = origins[id], f = FORK[id]
    return [id, {use, avoid, vs, say, refs, ...(naming ? {naming} : {}), ...(f ? {fork: f.list, forkNote: f.note} : {}), ...(o ? {origin: o} : {})}]
  }))]))
  return {index, text, links}
}

// 챗봇 자료로 넘기는 비교입니다. 같은 용어를 두 번 견주는 비교(이징)는 붙인 이름을 씁니다.
export const chatSets = () => {
  const ko = new Map(cats.flatMap(c => c.list.map(t => [t.id, t.ko])))
  return sets.map(s => ({id: s.id, name: s.name, terms: s.labels || s.ids.map(i => ko.get(i)), ask: s.ask, rows: s.rows || [], tip: s.tip || ''}))
}
