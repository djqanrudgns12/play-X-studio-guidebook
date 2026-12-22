import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {tree,moved,retired,tracks,pairs,routes} from './tree.mjs'
import {supplemental} from './v2/supplement.mjs'
import {guides,howto} from './v2/guides.mjs'
import {leads,sentences} from './v2/teaching.mjs'
import {scenarios} from './v2/rankings.mjs'
import {galleries,queries} from './visuals.mjs'
import {extras,stepTriage,fieldBodies,fieldOfId,DEFAULT_KIND_BY_CAT} from './v2/fields/index.mjs'
import {versus} from './v2/versus.mjs'

// ADR-0007 확장 키 14종
const EXTRA_KEYS=new Set([
 'badge','quick','clinic','panel','builder','checks','trapsDetail','promptCheck',
 'kind','depth','scope','meta','observe','traps'
])
const BODY_KEYS=new Set(['name','lead','fit','risk','prompt','essay','howto','refs','next','alias','en','demo'])
const VALID_KINDS=new Set(['do','concept','tool','service'])
const VALID_DEPTHS=new Set(['A','B','C'])
const QUICK_KEYS_BY_KIND={
 do:['time','prep','output'],
 concept:['scene','decide','myth'],
 tool:['pick','avoid','device'],
 service:['free','over','school']
}
const NOTICE_KINDS=new Set(['age','billing','terms'])
const VAGUE_WORDS=/(?:강력|유연|간편|손쉽|직관적|다양한|풍부한)/
const HAS_CONCRETE=/(?:\d|명|분|초|줄|개|종|원|달러|MB|GB|KB|MiB|px|%|HTTP|API|Git|SDK|PC|iOS|Android|Web|무료|유료|미만|이상|이하|금지|필수|불가|전환|종료|제한)/
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/
const YM_RE=/^\d{4}-\d{2}$/

const stripMarkup=s=>String(s??'').replace(/\*\*([^*\n]+)\*\*/g,'$1').replace(/`([^`\n]+)`/g,'$1')
const collectStrings=v=>typeof v==='string'?[v]:Array.isArray(v)?v.flatMap(collectStrings):v&&typeof v==='object'?Object.values(v).flatMap(collectStrings):[]
function checkMarkupBalanced(s,label){
 const cleaned=stripMarkup(s)
 assert(!/\*\*|`/.test(cleaned),'짝이 맞지 않는 마크업 '+label+': '+s.slice(0,60))
 assert(!/[✅❌⚠①②③④⑤]/.test(s),'금지 특수 기호 '+label)
}
function checkPlainOnly(s,label){
 assert(!/\*\*|`/.test(String(s??'')),'마크업 금지 칸 '+label+': '+String(s).slice(0,60))
 assert(!/[✅❌⚠①②③④⑤]/.test(String(s??'')),'금지 특수 기호 '+label)
}
function checkNoUnbackedVague(s,label){
 const plain=stripMarkup(s)
 if(VAGUE_WORDS.test(plain))assert(HAS_CONCRETE.test(plain),'근거 없는 평가어 금지 '+label+': '+plain.slice(0,60))
}

export function assemble(){
 const records=JSON.parse(readFileSync(new URL('records.json',import.meta.url)))
 const entries=name=>JSON.parse(readFileSync(new URL('v2/'+name+'.json',import.meta.url)))
 records.push(...supplemental,...entries('hosts'),...guides)
 const cases=entries('cases')
 for(const [key,example] of Object.entries(cases)){
  const o=records.find(i=>i.id===key)
  assert(o&&example.title&&example.observe&&example.versus&&example.prompt&&new URL(example.url).protocol==='https:','사례 '+key)
  o.project=example
 }
 for(const o of records){
  if(leads[o.id])o.lead=leads[o.id]
  if(sentences[o.id])o.prompt=sentences[o.id]
 }
 const byId=new Map(records.map(o=>[o.id,o]))
 for(const [key,guide] of Object.entries(howto)){
  const o=byId.get(key)
  assert(o&&guide.done&&guide.steps?.length>=3&&guide.steps.length<=6&&[...guide.steps,...guide.traps].every(p=>p.length===2&&p.every(Boolean)),'절차 원고 '+key)
  const {refs=[],...body}=guide
  o.howto=body
  o.refs=[...new Map([...o.refs,...refs].map(r=>[r[1],r])).values()]
 }
 // ADR-0007 칸별 단일 출처(SSOT): fields/<분야>.mjs의 body는 기존 소스(records/teaching/guides)와 같은 칸을 중복 정의할 수 없습니다.
 for(const [key,patch] of Object.entries(fieldBodies)){
  const o=byId.get(key)
  assert(o,'분야 원고 대상 없음 '+key)
  for(const [k,v] of Object.entries(patch)){
   assert(BODY_KEYS.has(k),'허용 외 원고 키 '+key+'.'+k)
   if(k==='lead')assert(!leads[key],'칸별 단일 출처 위반(teaching.leads 중복) '+key+'.lead')
   if(k==='prompt')assert(!sentences[key],'칸별 단일 출처 위반(teaching.sentences 중복) '+key+'.prompt')
   if(k==='howto')assert(!howto[key],'칸별 단일 출처 위반(guides.howto 중복) '+key+'.howto')
   const hasExisting=o[k]!=null&&!(Array.isArray(o[k])&&o[k].length===0)&&o[k]!==''
   assert(!hasExisting,'칸별 단일 출처 위반(기존 원고 중복) '+key+'.'+k)
   o[k]=v
  }
 }
 // 사례의 원문 주소는 분야 원고의 refs를 채운 뒤에 더합니다. 먼저 더하면 refs가 두 곳에 있는 것으로 읽힙니다.
 for(const [key,example] of Object.entries(cases)){
  const o=byId.get(key)
  if(!o.refs.some(r=>r[1]===example.url))o.refs=[...o.refs,[example.kind+' · '+example.title,example.url]]
 }
 for(const [key,ext] of Object.entries(extras)){
  const o=byId.get(key)
  assert(o,'확장 대상 없음 '+key)
  for(const k of Object.keys(ext))assert(EXTRA_KEYS.has(k),'오버레이 기존 키 덮어쓰기 금지 '+key+'.'+k)
  o.extras=ext
 }
 const cats=[],groups=[],items=[],seen=new Set()
 const repeatTracker={quick:new Map(),check:new Map(),bad:new Map()}
 const staleChecked=[]
 const todayStr=new Date().toISOString().slice(0,10)
 assert.equal(records.length,byId.size,'원고 ID 중복')

 function trackRepeat(bucket,val,id){
  const key=stripMarkup(val).trim()
  if(!key)return
  const set=bucket.get(key)||new Set()
  set.add(id)
  bucket.set(key,set)
 }

 function bind(id,cat,sub,slug,archive=false){
  const o=byId.get(id)
  assert(o&&!seen.has(id)&&/^[a-z][a-z0-9]+$/.test(id),'분류표의 항목을 확인합니다. '+id)
  seen.add(id)
  if(fieldOfId.has(id))assert.equal(fieldOfId.get(id),cat,'분야 파일과 분류 불일치 '+id+' ('+fieldOfId.get(id)+' !== '+cat+')')
  assert(o.refs.length&&o.refs.every(([label,u])=>label&&new URL(u).protocol==='https:'),'원문 주소 '+id)
  assert(o.lead&&o.risk&&o.fit,'본문 누락 '+id)
  assert.equal(!!o.archived,archive,'지원 종료 분리 '+id)
  for(const [field,val] of [['name',o.name],['lead',o.lead],['fit',o.fit],['risk',o.risk],['prompt',o.prompt]])if(val)checkPlainOnly(val,id+'.'+field)
  for(const [t,d] of o.howto?.steps||[]){checkPlainOnly(t,id+'.step.title');checkMarkupBalanced(d,id+'.step.desc')}
  for(const [t,d] of o.howto?.traps||[]){checkPlainOnly(t,id+'.trap.title');checkMarkupBalanced(d,id+'.trap.desc')}
  for(const [,p] of o.essay||[])checkMarkupBalanced(p,id+'.essay')
  for(const s of collectStrings(o.extras))checkMarkupBalanced(s,id+'.extras')
  if(o.extras){
   const ex=o.extras
   const effKind=ex.kind||DEFAULT_KIND_BY_CAT[cat]||'concept'
   if(ex.kind!=null)assert(VALID_KINDS.has(ex.kind),'허용 외 kind '+id+'.'+ex.kind)
   if(ex.depth!=null)assert(VALID_DEPTHS.has(ex.depth),'허용 외 depth '+id+'.'+ex.depth)
   if(ex.scope!=null)checkPlainOnly(ex.scope,id+'.extras.scope')
   if(ex.badge)checkPlainOnly(ex.badge,id+'.extras.badge')
   if(ex.quick){
    const allowedQ=QUICK_KEYS_BY_KIND[effKind]
    const qKeys=Object.keys(ex.quick)
    assert.equal(qKeys.length,3,'quick은 3칸 고정 '+id)
    for(const k of qKeys){
     assert(allowedQ.includes(k),'kind('+effKind+')에 맞지 않는 quick 키 '+id+'.'+k)
     const v=ex.quick[k]
     checkPlainOnly(v,id+'.extras.quick.'+k)
     assert(v.length>0&&v.length<=30,'quick 값은 30자 이하 '+id+'.'+k+' ('+v.length+'자)')
     checkNoUnbackedVague(v,id+'.extras.quick.'+k)
     trackRepeat(repeatTracker.quick,v,id)
    }
   }
   if(ex.meta){
    const m=ex.meta
    const refUrls=new Set(o.refs.map(r=>r[1]))
    for(const mk of Object.keys(m))assert(['version','checked','sunset','notice'].includes(mk),'허용 외 meta 키 '+id+'.'+mk)
    if(m.version){
     assert(m.version.value&&typeof m.version.value==='string','meta.version.value 누락 '+id)
     checkPlainOnly(m.version.value,id+'.meta.version.value')
     if(m.version.label)checkPlainOnly(m.version.label,id+'.meta.version.label')
     if(m.version.released)assert(DATE_RE.test(m.version.released),'meta.version.released 형식 오류 '+id)
     if(m.version.src)assert(refUrls.has(m.version.src),'meta.version.src가 refs에 없음 '+id)
    }
    if(m.checked){
     assert(DATE_RE.test(m.checked)&&!Number.isNaN(Date.parse(m.checked)),'meta.checked 날짜 오류 '+id)
     assert(m.checked<=todayStr,'meta.checked 미래 날짜 금지 '+id)
     const ageDays=(Date.parse(todayStr)-Date.parse(m.checked))/86400000
     if(ageDays>180)staleChecked.push(id+'('+m.checked+')')
    }
    if(m.sunset){
     assert(YM_RE.test(m.sunset.date)&&m.sunset.what&&m.sunset.src,'meta.sunset 필수 칸 누락 '+id)
     checkPlainOnly(m.sunset.what,id+'.meta.sunset.what')
     assert(refUrls.has(m.sunset.src),'meta.sunset.src가 refs에 없음 '+id)
     if(m.sunset.moveTo)for(const to of m.sunset.moveTo)assert(byId.has(to),'meta.sunset.moveTo 대상 없음 '+id+'->'+to)
    }
    if(m.notice){
     assert(NOTICE_KINDS.has(m.notice.kind)&&m.notice.text&&m.notice.src,'meta.notice 형식 오류 '+id)
     checkMarkupBalanced(m.notice.text,id+'.meta.notice.text')
     assert(refUrls.has(m.notice.src),'meta.notice.src가 refs에 없음 '+id)
    }
   }
   if(ex.observe){
    assert(Array.isArray(ex.observe)&&ex.observe.length>=1&&ex.observe.length<=3,'observe는 1~3개 '+id)
    for(const ob of ex.observe){
     assert(ob.control&&ob.see,'observe 항목 누락 '+id)
     checkPlainOnly(ob.control,id+'.extras.observe.control')
     checkMarkupBalanced(ob.see,id+'.extras.observe.see')
    }
   }
   if(ex.clinic){
    const mode=ex.clinic.mode||'request'
    assert(mode==='request'||mode==='myth','허용 외 clinic.mode '+id+'.'+mode)
    checkPlainOnly(ex.clinic.title,id+'.extras.clinic.title')
    for(const cs of ex.clinic.cases||[]){
     for(const k of ['label','bad','good','whyTitle'])if(cs[k])checkPlainOnly(cs[k],id+'.extras.clinic.'+k)
     if(cs.bad)trackRepeat(repeatTracker.bad,cs.bad,id)
    }
   }
   if(ex.builder){
    for(const k of ['title','rail','fallback'])if(ex.builder[k])checkPlainOnly(ex.builder[k],id+'.extras.builder.'+k)
    for(const sl of ex.builder.slots||[]){checkPlainOnly(sl.label,id+'.extras.builder.label');checkPlainOnly(sl.text,id+'.extras.builder.text')}
   }
   if(ex.panel){
    for(const k of ['title','rail'])if(ex.panel[k])checkPlainOnly(ex.panel[k],id+'.extras.panel.'+k)
    assert(Array.isArray(ex.panel.cols)&&ex.panel.cols.length===3,'panel은 3열 고정 '+id)
    for(const col of ex.panel.cols)checkPlainOnly(col,id+'.extras.panel.col')
    for(const r of ex.panel.rows||[]){
     assert(Array.isArray(r)&&r.length===3,'panel 행 셀 수 불일치(3열 필수) '+id)
     checkPlainOnly(r[0],id+'.extras.panel.row0')
     // 기존 basics는 레거시 호환 허용, depth 지정 신규 글부터 첫 열 12자 이하 강제
     if(ex.depth)assert(r[0].length<=12,'panel 첫 열 12자 초과 '+id+': '+r[0])
     for(let ci=1;ci<r.length;ci++)checkNoUnbackedVague(r[ci],id+'.extras.panel.cell')
    }
   }
   if(ex.checks){
    assert(Array.isArray(ex.checks)&&ex.checks.length>0,'checks 빈 배열 금지 '+id)
    const seenChk=new Set()
    for(const chk of ex.checks){
     assert(chk[0]&&chk[1],'checks 항목 누락 '+id)
     checkPlainOnly(chk[0],id+'.extras.checks.title')
     assert(!seenChk.has(chk[0]),'checks 중복 항목 '+id+': '+chk[0])
     seenChk.add(chk[0])
     trackRepeat(repeatTracker.check,chk[0],id)
    }
   }
   if(ex.trapsDetail){
    assert(o.howto,'trapsDetail은 howto가 있을 때만 사용(없으면 extras.traps 사용) '+id)
    assert.equal(ex.trapsDetail.length,o.howto.traps.length,'trapsDetail과 howto.traps 길이 불일치 '+id)
    for(const td of ex.trapsDetail){
     assert(td.cause&&td.fix,'trapsDetail 필수 칸 누락 '+id)
     if(td.link)assert(byId.has(td.link),'trapsDetail 링크 대상 없음 '+id+'->'+td.link)
    }
   }
   if(ex.traps){
    assert(Array.isArray(ex.traps)&&ex.traps.length>0,'extras.traps 빈 배열 금지 '+id)
    for(const tp of ex.traps){
     assert(tp.symptom&&tp.cause&&tp.fix,'extras.traps 필수 칸 누락 '+id)
     checkPlainOnly(tp.symptom,id+'.extras.traps.symptom')
     checkMarkupBalanced(tp.cause,id+'.extras.traps.cause')
     checkMarkupBalanced(tp.fix,id+'.extras.traps.fix')
     if(tp.verify)checkMarkupBalanced(tp.verify,id+'.extras.traps.verify')
     if(tp.link)assert(byId.has(tp.link),'extras.traps 링크 대상 없음 '+id+'->'+tp.link)
    }
   }
   // depth별 모듈 예산 강제 (depth가 명시된 글 대상)
   if(ex.depth){
    const trapCount=(o.howto?.traps?.length||0)+(ex.traps?.length||0)
    if(ex.depth==='A'){
     assert(ex.quick,'A등급 quick 필수 '+id)
     assert(trapCount>=3,'A등급 함정 3개 이상 필수 '+id)
     assert(o.essay?.length,'A등급 essay 필수 '+id)
     const interactive=[ex.clinic,ex.panel,ex.builder,ex.checks].filter(Boolean).length
     assert(interactive<=2,'A등급 대화형 모듈 최대 2개 초과 '+id)
    }else if(ex.depth==='B'){
     assert(ex.quick,'B등급 quick 필수 '+id)
     assert(trapCount>=2,'B등급 함정 2개 이상 필수 '+id)
     assert(!ex.builder&&!ex.checks,'B등급 builder·checks 금지 '+id)
     assert(!(ex.clinic&&ex.panel),'B등급 clinic·panel 동시 사용 금지 '+id)
    }else if(ex.depth==='C'){
     assert(ex.scope||ex.quick,'C등급 scope 또는 quick 필수 '+id)
     assert(!ex.clinic&&!ex.builder&&!ex.checks,'C등급 clinic·builder·checks 금지 '+id)
    }
   }
  }
  const body=stripMarkup([o.lead,o.risk,o.fit,o.essay,o.prompt,o.howto?.steps,o.howto?.done,o.howto?.traps,collectStrings(o.extras)].flat(4).filter(Boolean).join(' '))
  assert(!/(세요|어요|해요|까요|예요|이에요|해 줘)[.!?]/.test(body),'문체 '+id)
  assert(o.next.every(k=>byId.has(k)&&!byId.get(k).archived&&k!==id),'연관 글 '+id)
  items.push({...o,cat,sub,slug,signals:queries[id]?.split('|')||[]})
 }
 for(const [gid,label,fields] of tree){
  assert(/^[a-z]+$/.test(gid)&&!groups.some(g=>g[3]===gid),'묶음 '+gid)
  groups.push([label,cats.length,cats.length+fields.length,gid])
  for(const [id,name,icon,lead,subs,{steps=false}={}] of fields){
   assert(!cats.some(d=>d.id===id)&&subs.length&&new Set(subs.map(a=>a[0])).size===subs.length)
   assert(subs.every(([slug,t,list,about,guide,mark])=>/^[a-z][a-z0-9]+$/.test(slug)&&t&&list&&about&&guide&&/^[a-z0-9-]+$/.test(mark||'')),'소분류 설명 '+id)
   checkPlainOnly(name,id+'.name');checkPlainOnly(lead,id+'.lead')
   for(const [slug,t,,about,guide] of subs){
    checkPlainOnly(t,id+'/'+slug+'.title');checkPlainOnly(about,id+'/'+slug+'.about');checkPlainOnly(guide,id+'/'+slug+'.guide')
    assert(!/(세요|어요|해요|까요|예요|이에요|해 줘)[.!?]/.test(about+' '+guide),'소분류 문체 '+id+'/'+slug)
   }
   cats.push({id,name,icon,lead,steps,subs:subs.map(([slug,t,,about,guide,mark])=>[slug,t,about,guide,mark])})
   for(const [slug,sub,list] of subs)for(const k of list.split(' '))bind(k,id,sub,slug)
   // 순서가 있는 분야는 글마다 절차를 갖춰야 합니다.
   if(steps)for(const o of items.filter(o=>o.cat===id))assert(o.howto,'절차 누락 '+o.id)
  }
 }
 // 7대 금지선 #1: 동일 문장 3편 이상 반복 차단
 for(const [kindName,map] of Object.entries(repeatTracker)){
  for(const [txt,idSet] of map.entries()){
   assert(idSet.size<3,'반복 문장 3편 이상 금지('+kindName+'): '+[...idSet].join(',')+' -> '+txt)
  }
 }
 if(staleChecked.length)console.warn('[library] 확인일 180일 경과 재확인 필요:',staleChecked.join(', '))
 // versus.mjs 양쪽 출처 및 키 정합성 검증
 for(const [k,v] of Object.entries(versus)){
  const [a,b]=k.split('|')
  assert(a&&b&&a<b&&byId.has(a)&&byId.has(b),'versus 키 형식 오류(알파벳 정렬 필수) '+k)
  assert(v.pickA&&v.pickB&&new URL(v.srcA).protocol==='https:'&&new URL(v.srcB).protocol==='https:','versus 양쪽 근거 필수 '+k)
  checkMarkupBalanced(v.pickA,'versus.'+k+'.pickA');checkMarkupBalanced(v.pickB,'versus.'+k+'.pickB')
  assert(!/(세요|어요|해요|까요|예요|이에요|해 줘)[.!?]/.test(stripMarkup(v.pickA+' '+v.pickB)),'versus 문체 '+k)
 }
 // 증상 고르기: 바이브 코딩은 직접 쓴 문장, 나머지 분야는 [글, 함정 번호]로 글의 함정 문장을 그대로 읽습니다.
 const triage={}
 for(const [catId,source] of Object.entries(stepTriage)){
  assert(cats.some(c=>c.id===catId),'증상 바 대상 분야 오류 '+catId)
  const list=triage[catId]=source.map(t=>{
   if(!Array.isArray(t))return t
   const [target,at]=t,o=byId.get(target)&&items.find(x=>x.id===target)
   assert(o&&o.cat===catId,'증상 바 글과 분야 불일치 '+catId+'/'+target)
   const own=o.extras?.traps?.[at],label=own?.symptom||o.howto?.traps?.[at]?.[0],detail=own||o.extras?.trapsDetail?.[at]
   assert(label&&detail?.cause&&detail.fix,'증상 바 함정 번호 오류 '+target+':'+at)
   return {label,cause:detail.cause,action:detail.fix,target,trap:at}
  })
  assert(new Set(list.map(t=>t.label)).size===list.length,'증상 바 중복 '+catId)
  for(const t of list){
   assert(byId.has(t.target)&&t.label&&t.cause&&t.action,'증상 바 항목 오류 '+catId)
   checkPlainOnly(t.label,catId+'.triage.label');checkMarkupBalanced(t.cause,catId+'.triage.cause');checkMarkupBalanced(t.action,catId+'.triage.action')
   assert(!/(세요|어요|해요|까요|예요|이에요|해 줘)[.!?]/.test(stripMarkup(t.label+' '+t.cause+' '+t.action)),'증상 바 문체 '+catId)
  }
 }
 assert.equal(byId.size,seen.size,'경로 없는 항목')
 for(const [label,,,rank,group] of scenarios){
  assert(rank.length>=2&&new Set(rank.map(r=>r[0])).size===rank.length,label)
  for(const [i,[id,reason,stars]] of rank.entries()){
   assert(pairs[group][1].includes(id)&&reason,'비교 범위 '+label+' / '+id)
   assert(Number.isInteger(stars)&&stars>0&&stars<=5&&(!i||rank[i-1][2]>=stars),'추천 점수 '+label)
  }
 }
 for(const id of [...pairs.flatMap(p=>p[1]),...tracks.flatMap(t=>t[2]),...routes.flatMap(t=>t[3].split(' '))])assert(byId.has(id)&&!byId.get(id).archived,'삭제된 추천 '+id)
 for(const id of Object.keys(queries))assert(byId.has(id),'검색 별칭 '+id)
 const places=new Set(cats.flatMap(c=>[c.id,...c.subs.map(([slug])=>c.id+'/'+slug)]))
 for(const [id,[base,...rest]] of Object.entries(moved))for(const to of [base,...rest.map(r=>r[1])])assert(places.has(to),'옮긴 주소 '+id+' → '+to)
 for(const [id,to] of Object.entries(retired))assert(!byId.has(id)&&(to==='contents'||to.startsWith('read/')&&byId.has(to.slice(5))),'정리한 글 '+id+' → '+to)
 return {items,cats,groups,moved,retired,tracks,pairs,choices:scenarios,galleries,routes,triage,versus}
}
