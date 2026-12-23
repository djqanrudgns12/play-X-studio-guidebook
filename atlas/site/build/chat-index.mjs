import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {gzipSync} from 'node:zlib'
import {runInNewContext} from 'node:vm'
import {assemble} from '../content/library.mjs'
import {chatSources} from '../content/chat-sources.mjs'
import {chatSets} from '../content/v2/ui/index.mjs'
import {shardOf} from '../../server/shard.mjs'

const read = path => readFileSync(new URL(path,import.meta.url),'utf8')
const json = path => JSON.parse(read('../content/'+path+'.json'))
const clean = s => s.normalize('NFKC').toLowerCase().trim()

function loadSynonyms() {
  try { return json('chat-synonyms').rules || [] }
  catch (e) { if (e.code === 'ENOENT') return []; throw e }
}

export function localSources() {
  let questions = {}
  try { questions = json('chat-questions') }
  catch (e) { if (e.code !== 'ENOENT') throw e }
  let notes = []
  try { notes = json('chat-notes') }
  catch (e) { if (e.code !== 'ENOENT') throw e }
  return {notes,atlas:chatSets(),assembled:assemble(),terms:json('v2/terms'),errors:json('v2/errors'),practice:json('v2/practice'),fieldnotes:json('fieldnotes'),questions}
}

export function searchEngine() {
  return runInNewContext(read('../ui/v2/chat-search.js')+'\nPXChatSearch')
}

export async function buildChat({assembled,terms,practice,fieldnotes,notes=[],errors=[],atlas=[],questions={}}) {
  const docs = chatSources({assembled,terms,practice,fieldnotes,notes,errors,atlas})
  const groups = Array.from({length:64},()=>Object.create(null))
  const stats = {count:docs.length,kinds:{},stale:0,questions:0}
  const accepted = new Map()
  const derived = new Map()
  const byId = new Map()
  const addExtra = (id, text) => {
    if (!text) return
    let list = derived.get(id)
    if (!list) derived.set(id, list = [])
    list.push(text)
  }
  for (const doc of docs) {
    byId.set(doc.id, doc)
    groups[Number(shardOf(doc.id))][doc.id] = doc
    stats.kinds[doc.kind] = (stats.kinds[doc.kind]||0)+1
    const entry = questions[doc.id]
    if (entry && entry.hash === doc.hash) {
      accepted.set(doc.id,entry.q)
      derived.set(doc.id,[...entry.q])
      stats.questions += entry.q.length
    }
  }
  stats.stale = Object.keys(questions).length - accepted.size

  // 1. 원고 관계: 상황별 추천(choices)의 상위 추천 대상 본문에 상황 문맥을 연결한다.
  for (const row of assembled.choices || []) {
    const [label, title, detail, rank] = row
    if (!Array.isArray(rank) || !rank.length) continue
    const maxStar = Math.max(...rank.map(r => r[2]))
    const minStar = Math.max(4, maxStar)
    let picked = 0
    for (const [key, why, stars] of rank) {
      if (stars < minStar) continue
      const target = byId.get('a:' + key)
      if (!target || target.state === 'archived') continue
      addExtra(target.id, stars === maxStar ? `${label} ${title} ${detail} ${why}` : `${label} ${title} ${why}`)
      if (++picked >= 3 && stars < maxStar) break
    }
  }

  // 2. 원고 관계: 용어 별칭의 한글 증상·상황 구절을 연결된 본문 글에 함께 색인한다.
  for (const t of terms || []) {
    if (!t.id || !byId.has('a:' + t.id)) continue
    const phrases = (t.aka || []).filter(a => /[가-힣]+.*\s+.*[가-힣]+/.test(a))
    if (phrases.length) addExtra('a:' + t.id, `${t.term} ${t.ko} ${phrases.join(' ')}`)
  }

  // 3. 교사 일상어 → 기술어 동의어 보강 (원고 개념 일치 문서에만 결정적으로 부여)
  const rules = loadSynonyms().map(r => ({
    when: (r.when || []).map(clean),
    add: r.add || ''
  })).filter(r => r.when.length && r.add)
  for (const doc of docs) {
    if (doc.kind === 'recommend' || doc.kind === 'compare') continue
    const hay = doc.kind === 'term'
      ? clean(doc.title + ' ' + doc.alias.join(' '))
      : clean(doc.title + ' ' + doc.alias.join(' ') + ' ' + doc.body)
    for (const rule of rules) {
      if (rule.when.some(w => hay.includes(w))) addExtra(doc.id, rule.add)
    }
  }

  const engine = searchEngine()
  const limit = 640000
  let indexJs
  for (const scale of [1,.75,.5,.25,.125]) {
    const index = engine.compile(docs,derived,scale)
    indexJs = ';var PX_CHAT_INDEX='+JSON.stringify(index)+';\nPX_CHAT_INDEX.shardOf='+shardOf.toString()+';\n'
    stats.gzip = gzipSync(indexJs).length
    if (stats.gzip <= limit) break
  }
  if (stats.gzip > limit) throw Error('검색 색인 압축 크기 초과 '+stats.gzip)
  const shards = new Map(groups.map((group,i)=>[String(i).padStart(2,'0')+'.json',JSON.stringify(group)]))
  // 서버의 뜻 검색용 표. 카드 한 줄이 색인 번호 하나이며 rev가 같을 때만 번호를 믿습니다.
  const {vectorTable,basis} = await import('./chat-vectors.mjs')
  const lines = docs.map(d=>[d.id,d.page,d.state==='archived'?1:0,(d.title+(d.alias.length?' ('+d.alias.slice(0,3).join(', ')+')':'')+' — '+[...d.body.replace(/\s+/g,' ')].slice(0,170).join('')).replace(/[\t\n]/g,' ')].join('\t'))
  const table = vectorTable(docs,questions)
  stats.vectorless = table.stale
  const rev = createHash('sha256').update(lines.join('\n')).update(table.bin).digest('hex').slice(0,12)
  indexJs += 'PX_CHAT_INDEX.rev='+JSON.stringify(rev)+';\n'
  const find = new Map([['cards.txt',[rev,...lines].join('\n')],['vectors.bin',table.bin],['basis.bin',Buffer.from(basis())]])
  return {indexJs,shards,find,stats}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log((await buildChat(localSources())).stats)
}
