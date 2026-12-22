import {createHash} from 'node:crypto'
import {readdirSync} from 'node:fs'

// 이전 용어집, 분류·크레딧, 평가·예상 질문은 답변 근거에서 제외한다.
const files = new Set([
  'records.json','fieldnotes.json','v2/terms.json','v2/practice.json','v2/cases.json','v2/hosts.json',
  'lexicon.json','v2/creators.json','v2/lexicon-groups.json','chat-eval.json','chat-questions.json','chat-synonyms.json'
])
const fields = {
  assembled: 'items cats groups moved tracks pairs choices galleries routes',
  a: 'id name en alias lead fit risk note prompt essay howto project archived cat sub slug signals next refs demo',
  h: 'steps done traps',
  p: 'title kind url observe versus prompt',
  q: 'question answer check prompt ref',
  f: 'title problem decision test refs',
  t: 'term ko meaning id aka ref group sub star era short example contrast say'
}
function check(kind, record) {
  const known = fields[kind].split(' ')
  for (const key of Object.keys(record)) {
    if (!known.includes(key)) throw Error('미등록 원고 필드 ' + kind + '.' + key)
  }
}
function tuple(row, size) {
  if (!Array.isArray(row) || row.length !== size) throw Error('원고 열 구성 변경 ' + row[0])
  return row
}

export function chatSources({assembled,terms,practice,fieldnotes}) {
  for (const path of readdirSync(new URL('.', import.meta.url),{recursive:true})) {
    const name = path.replaceAll('\\','/')
    if (name.endsWith('.json') && !files.has(name)) throw Error('미등록 원고 ' + name)
  }
  check('assembled', assembled)
  const {items,choices,pairs} = assembled
  const pages = new Map(items.map(o=>[o.id,o]))
  const docs = new Map()
  function add(id,kind,page,title,alias,paragraphs,url,link='#read/'+page) {
    if (page && !pages.has(page)) throw Error('연결 글 누락 ' + page)
    if (url && new URL(url).protocol !== 'https:') throw Error('원문 주소 오류 ' + id)
    const state = pages.get(page)?.archived ? 'archived' : 'current'
    const parts = []
    let part = ''
    for (const p of paragraphs.flat(Infinity).filter(Boolean)) {
      if (typeof p !== 'string') throw Error('원고 형식 오류 ' + id)
      if (part && part.length + p.length >= 700) {
        parts.push(part)
        part = ''
      }
      part += (part ? '\n' : '') + p
    }
    if (part) parts.push(part)
    if (!parts.length) throw Error('빈 원고 ' + id)
    parts.forEach((body,i)=>{
      const key = i ? id+':'+i : id
      if (docs.has(key)) throw Error('중복 조각 ' + key)
      const doc = {id:key,kind,page,title,alias:[...new Set(alias.filter(Boolean))],body,link,url:url||'',state}
      doc.hash = createHash('sha256').update(JSON.stringify(doc)).digest('hex').slice(0,12)
      docs.set(key,doc)
    })
  }
  for (const page of [...Object.keys(practice),...Object.keys(fieldnotes)]) {
    if (!pages.has(page)) throw Error('원고 대상 누락 ' + page)
  }
  for (const o of items) {
    check('a',o)
    const {id,name,howto:h,project:p} = o
    const url = o.refs[0][1], alias = [o.en,o.alias,...o.signals]
    add('a:'+id,'article',id,name,alias,[o.lead,o.fit,o.risk,o.note,o.prompt],url)
    o.essay?.forEach((row,i)=>{
      const [heading,text] = tuple(row,2)
      add('e:'+id+':'+i,'essay',id,heading,[name], [text],url)
    })
    if (h) {
      check('h',h)
      add('h:'+id,'howto',id,name,alias,[h.steps.map(r=>tuple(r,2)),h.done,h.traps.map(r=>tuple(r,2))],url)
    }
    if (p) {
      check('p',p)
      add('p:'+id,'case',id,p.title,[name,p.kind],[p.observe,p.versus,p.prompt],p.url)
    }
    const q = practice[id], f = fieldnotes[id]
    if (q) {
      check('q',q)
      add('q:'+id,'practice',id,q.question,[name],[q.answer,q.check,q.prompt],q.ref[1])
    }
    if (f) {
      check('f',f)
      add('f:'+id,'field',id,f.title,[name],[f.problem,f.decision,f.test],f.refs[0][1])
    }
  }
  for (const t of terms) {
    check('t',t)
    add('t:'+t.term,'term',t.id||'',t.term,[t.ko,...t.aka],
      [t.ko,t.short,t.meaning,t.example,t.contrast,t.say],t.ref[1],'#lexicon/'+encodeURIComponent(t.term))
  }
  choices.forEach((row,i)=>{
    const [label,title,detail,rank] = tuple(row,5)
    add('r:'+i,'recommend','',label+' · '+title,[label],[detail,...rank.map(r=>{
      const [key,why,stars] = tuple(r,3)
      return pages.get(key).name + '①②③④⑤'[stars-1]+' '+why
    })],'','#recommend/'+i)
  })
  pairs.forEach((row,i)=>{
    const [title,keys] = tuple(row,2)
    const group = keys.map(key=>pages.get(key))
    add('v:'+i,'compare','',title,group.map(o=>o.name),group.map(o=>o.name+' '+o.lead),'','#compare/'+i)
  })
  return [...docs.values()]
}
