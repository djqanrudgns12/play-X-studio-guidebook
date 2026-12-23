import {createHash} from 'node:crypto'
import {readdirSync} from 'node:fs'

// 이전 용어집, 분류·크레딧, 평가·예상 질문은 답변 근거에서 제외한다.
const files = new Set([
  'records.json','fieldnotes.json','v2/terms.json','v2/practice.json','v2/cases.json','v2/hosts.json','v2/errors.json',
  'lexicon.json','v2/creators.json','v2/lexicon-groups.json','chat-eval.json','chat-questions.json','chat-synonyms.json','chat-notes.json','chat-vectors.json'
])
const fields = {
  assembled: 'items cats groups moved tracks pairs choices galleries routes triage retired versus',
  a: 'id name en alias lead fit risk note prompt essay howto project archived cat sub slug signals next refs demo extras',
  x: 'badge quick clinic panel builder checks trapsDetail promptCheck kind depth scope meta observe traps',
  h: 'steps done traps',
  p: 'title kind url observe versus prompt',
  q: 'question answer check prompt ref',
  f: 'title problem decision test refs',
  n: 'id page title body url',
  m: 'id kind tool message variants where meaning causes ask dont done link refs',
  t: 'term ko meaning id aka ref group sub star era short example contrast say seen code checked',
  u: 'id name terms ask rows tip'
}
function check(kind, record) {
  const known = fields[kind].split(' ')
  for (const key of Object.keys(record)) {
    if (!known.includes(key)) throw Error('미등록 원고 필드 ' + kind + '.' + key)
  }
}
// 확장 칸은 글마다 모양이 달라 주소를 뺀 문장만 모읍니다.
const texts = v => typeof v === 'string' ? /^https?:|^[a-z0-9-]+$/.test(v) ? [] : [v] : v && typeof v === 'object' ? Object.values(v).flatMap(texts) : []
function tuple(row, size) {
  if (!Array.isArray(row) || row.length !== size) throw Error('원고 열 구성 변경 ' + row[0])
  return row
}

export function chatSources({assembled,terms,practice,fieldnotes,notes=[],errors=[],atlas=[]}) {
  for (const path of readdirSync(new URL('.', import.meta.url),{recursive:true})) {
    const name = path.replaceAll('\\','/')
    if (name.endsWith('.json') && !files.has(name)) throw Error('미등록 원고 ' + name)
  }
  check('assembled', assembled)
  const {items,choices,pairs,cats,tracks,triage={},retired={},versus={}} = assembled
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
    parts.map(s=>s.replace(/\*\*([^*\n]+)\*\*/g,'$1').replace(/`([^`\n]+)`/g,'$1')).forEach((body,i)=>{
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
    if (o.extras) {
      check('x',o.extras)
      const {quick,clinic,panel,builder,checks,trapsDetail,promptCheck,scope,meta,observe,traps} = o.extras
      clinic?.cases.forEach((c,i)=>add('x:'+id+'/'+i,'clinic',id,clinic.title+' · '+c.label,[name],
        [(clinic.mode==='myth'?'흔한 오해 · ':'모호한 요청 · ')+c.bad,c.bugs?.length&&'생기는 문제 · '+c.bugs.join(' '),(clinic.mode==='myth'?'바른 설명 · ':'고친 요청 · ')+c.good,c.verify?.length&&'확인 · '+c.verify.join(' '),c.whyTitle&&c.whyTitle+' '+c.whyBody],url))
      const detail = [quick&&(quick.prep?`준비 · ${quick.prep}. 결과 · ${quick.output}. 걸리는 시간 · ${quick.time}`:texts(quick).join('. ')),
        panel&&[panel.title+'. '+panel.intro,...panel.rows.map(r=>r.join(' · '))],
        builder&&[builder.title+'. '+builder.intro,...builder.slots.map(v=>v.label+' · '+v.text+' · 빠지면 '+v.miss)],
        checks?.map(r=>r.join(' · ')),promptCheck,trapsDetail?.map(t=>t.cause+' '+t.fix),texts(scope),texts(meta),texts(observe),texts(traps)]
      if (detail.flat(2).some(Boolean)) add('x:'+id,'clinic',id,panel?.title||name+' 점검',[name],detail,url)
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
      [t.ko,t.short,t.meaning,t.example,t.contrast,t.say,t.seen&&'보는 곳 · '+t.seen],t.ref[1],'#lexicon/'+encodeURIComponent(t.term))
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
    add('v:'+i,'compare','',title,group.map(o=>o.name),group.map(o=>[o.name+' · '+o.lead,o.name+'에 맞는 경우 · '+o.fit,o.name+'의 제약 · '+o.risk]),'','#compare/'+i)
  })
  // 화면 도감의 비교: 묻는 말마다 용어별 답을 한 줄로 잇습니다. 용어 하나하나는 백과 조각에 이미 있습니다.
  for (const s of atlas) {
    check('u',s)
    add('u:'+s.id,'compare','',s.name,s.terms,[s.ask,...s.rows.map(([ask,...answers])=>ask+' '+tuple(answers,s.terms.length).map((a,i)=>s.terms[i]+' · '+a).join(', ')),s.tip],'','#ui/compare/'+s.id)
  }
  // 분야와 단계: 할 일, 다음으로 넘어가는 기준, 그 안의 글 목록
  for (const c of cats) for (const [i,row] of c.subs.entries()) {
    const [slug,title,lead,guide] = row
    const inside = items.filter(o=>o.cat===c.id && o.slug===slug && !o.archived)
    add('s:'+c.id+'/'+slug,'section','',c.steps?`${c.name} · ${i+1}단계 ${title}`:c.name+' · '+title,[title],
      [c.lead,lead,(c.steps?'다음으로 넘어가는 기준 · ':'이럴 때 봅니다 · ')+guide,inside.length&&'읽을 글 · '+inside.map(o=>o.name).join(', ')],'','#topic/'+c.id+'/'+slug)
  }
  // 글의 함정을 가리키는 증상(trap)은 글 조각에 이미 있으므로 한 번만 싣습니다.
  for (const [cat,rows] of Object.entries(triage)) rows.forEach((t,i)=>t.trap==null&&
    add('d:'+cat+'/'+i,'triage',t.target,t.label,[pages.get(t.target).name],['원인 · '+t.cause,'할 일 · '+t.action],pages.get(t.target).refs[0][1]))
  for (const [key,v] of Object.entries(versus)) {
    const a = pages.get(v.a), b = pages.get(v.b)
    add('v:x:'+key,'compare',v.a,a.name+' · '+b.name+' 고르기',[a.name,b.name],[a.name+'을 고를 때 · '+v.pickA,b.name+'을 고를 때 · '+v.pickB],v.srcA)
  }
  // 보충 지식: 원고에 없는 교실 상황을 공식 문서로 확인해 적은 챗봇 전용 자료
  for (const n of notes) {
    check('n',n)
    // 연결한 글이 정리되었으면 옛 주소와 같은 곳으로 잇습니다.
    const page = pages.has(n.page) ? n.page : retired[n.page]?.replace('read/','')
    if (!pages.has(page)) throw Error('보충 지식의 글 없음 '+n.id+' → '+n.page)
    add('n:'+n.id,'note',page,n.title,[pages.get(page).name],[n.body],n.url)
  }
  // 오류 메시지 사전: 문구와 다른 표기를 별칭으로 넣어 붙여 넣은 오류로도 찾습니다.
  for (const e of errors) {
    check('m',e)
    const page = pages.has(e.link) ? e.link : retired[e.link]?.replace('read/','')
    add('m:'+e.id,'error',page,e.message,e.variants || [],['뜻 · '+e.meaning,'나타나는 곳 · '+e.where,
      ...e.causes.map((c,i)=>`원인 ${i+1} · ${c.cause} 구별 · ${c.tell} 해결 · ${c.fix}`),'하지 말 것 · '+e.dont,'끝난 상태 · '+e.done],e.refs[0]?.[1],'#errors/'+e.id)
  }
  tracks.forEach((row,i)=>{
    const [title,lead,keys] = tuple(row,3)
    add('g:'+i,'track','','목표별 읽기 순서 · '+title,[title],[lead,...keys.map((k,n)=>`${n+1}. ${pages.get(k).name} · ${pages.get(k).lead}`)],'','#paths')
  })
  // 답변이 다음에 읽을 글을 권할 수 있게 연결합니다. 본문 해시에는 넣지 않습니다.
  for (const doc of docs.values()) if (doc.page) doc.next = pages.get(doc.page).next.map(id=>pages.get(id)?.name).filter(Boolean).slice(0,4)
  return [...docs.values()]
}
