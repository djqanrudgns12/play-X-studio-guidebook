import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {tree,moved,retired,tracks,pairs,routes} from './tree.mjs'
import {supplemental} from './v2/supplement.mjs'
import {guides,howto} from './v2/guides.mjs'
import {leads,sentences} from './v2/teaching.mjs'
import {scenarios} from './v2/rankings.mjs'
import {galleries,queries} from './visuals.mjs'
import {extras,stepTriage} from './v2/extras.mjs'

const EXTRA_KEYS=new Set(['badge','quick','clinic','panel','builder','checks','trapsDetail','promptCheck'])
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

export function assemble(){
 const records=JSON.parse(readFileSync(new URL('records.json',import.meta.url)))
 const entries=name=>JSON.parse(readFileSync(new URL('v2/'+name+'.json',import.meta.url)))
 records.push(...supplemental,...entries('hosts'),...guides)
 const cases=entries('cases')
 for(const [key,example] of Object.entries(cases)){
  const o=records.find(i=>i.id===key)
  assert(o&&example.title&&example.observe&&example.versus&&example.prompt&&new URL(example.url).protocol==='https:','사례 '+key)
  o.project=example
  if(!o.refs.some(r=>r[1]===example.url))o.refs.push([example.kind+' · '+example.title,example.url])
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
 for(const [key,ext] of Object.entries(extras)){
  const o=byId.get(key)
  assert(o,'확장 대상 없음 '+key)
  for(const k of Object.keys(ext))assert(EXTRA_KEYS.has(k),'오버레이 기존 키 덮어쓰기 금지 '+key+'.'+k)
  o.extras=ext
 }
 const cats=[],groups=[],items=[],seen=new Set()
 assert.equal(records.length,byId.size,'원고 ID 중복')
 function bind(id,cat,sub,slug,archive=false){
  const o=byId.get(id)
  assert(o&&!seen.has(id)&&/^[a-z][a-z0-9]+$/.test(id),'분류표의 항목을 확인합니다. '+id)
  seen.add(id)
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
   if(ex.badge)checkPlainOnly(ex.badge,id+'.extras.badge')
   if(ex.quick)for(const [k,v] of Object.entries(ex.quick))checkPlainOnly(v,id+'.extras.quick.'+k)
   if(ex.clinic){
    checkPlainOnly(ex.clinic.title,id+'.extras.clinic.title')
    for(const cs of ex.clinic.cases||[]){
     for(const k of ['label','bad','good','whyTitle'])if(cs[k])checkPlainOnly(cs[k],id+'.extras.clinic.'+k)
    }
   }
   if(ex.builder){
    for(const k of ['title','rail','fallback'])if(ex.builder[k])checkPlainOnly(ex.builder[k],id+'.extras.builder.'+k)
    for(const sl of ex.builder.slots||[]){checkPlainOnly(sl.label,id+'.extras.builder.label');checkPlainOnly(sl.text,id+'.extras.builder.text')}
   }
   if(ex.panel){
    for(const k of ['title','rail'])if(ex.panel[k])checkPlainOnly(ex.panel[k],id+'.extras.panel.'+k)
    for(const col of ex.panel.cols||[])checkPlainOnly(col,id+'.extras.panel.col')
    for(const r of ex.panel.rows||[])if(r[0])checkPlainOnly(r[0],id+'.extras.panel.row0')
   }
   for(const chk of ex.checks||[])if(chk[0])checkPlainOnly(chk[0],id+'.extras.checks.title')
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
   assert(subs.every(([slug,t,list,about,done])=>/^[a-z][a-z0-9]+$/.test(slug)&&t&&list&&about&&!!done===steps),'소분류 설명 '+id)
   checkPlainOnly(name,id+'.name');checkPlainOnly(lead,id+'.lead')
   for(const [slug,t,,about,done] of subs){checkPlainOnly(t,id+'/'+slug+'.title');checkPlainOnly(about,id+'/'+slug+'.about');if(done)checkPlainOnly(done,id+'/'+slug+'.done')}
   cats.push({id,name,icon,lead,steps,subs:subs.map(([slug,t,,about,done])=>[slug,t,about,done||''])})
   for(const [slug,sub,list] of subs)for(const k of list.split(' '))bind(k,id,sub,slug)
   // 순서가 있는 분야는 글마다 절차를 갖춰야 합니다.
   if(steps)for(const o of items.filter(o=>o.cat===id))assert(o.howto,'절차 누락 '+o.id)
  }
 }
 for(const [catId,list] of Object.entries(stepTriage)){
  assert(cats.some(c=>c.id===catId),'증상 바 대상 분야 오류 '+catId)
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
 return {items,cats,groups,moved,retired,tracks,pairs,choices:scenarios,galleries,routes,triage:stepTriage}
}
