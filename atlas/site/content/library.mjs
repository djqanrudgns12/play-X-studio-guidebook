import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {tree,tracks,pairs,routes} from './tree.mjs'
import {supplemental} from './v2/supplement.mjs'
import {leads,sentences} from './v2/teaching.mjs'
import {scenarios} from './v2/rankings.mjs'
import {galleries,queries} from './visuals.mjs'

export function assemble(){
 const records=JSON.parse(readFileSync(new URL('records.json',import.meta.url)))
 const entries=name=>JSON.parse(readFileSync(new URL('v2/'+name+'.json',import.meta.url)))
 records.push(...supplemental,...entries('hosts'))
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
 const cats=[],groups=[],items=[],seen=new Set()
 assert.equal(records.length,byId.size,'원고 ID 중복')
 function bind(id,cat,sub,slug,archive=false){
  const o=byId.get(id)
  assert(o&&!seen.has(id)&&/^[a-z][a-z0-9]+$/.test(id),'분류표의 항목을 확인합니다. '+id)
  seen.add(id)
  assert(o.refs.length&&o.refs.every(([label,u])=>label&&new URL(u).protocol==='https:'),'원문 주소 '+id)
  assert(o.lead&&o.risk&&o.fit,'본문 누락 '+id)
  assert.equal(!!o.archived,archive,'지원 종료 분리 '+id)
  const body=[o.lead,o.risk,o.fit,o.essay,o.prompt].flat(4).filter(Boolean).join(' ')
  assert(!/(세요|어요|해요|까요|예요|이에요|해 줘)[.!?]/.test(body),'문체 '+id)
  assert(o.next.every(k=>byId.has(k)&&!byId.get(k).archived&&k!==id),'연관 글 '+id)
  items.push({...o,cat,sub,slug,signals:queries[id]?.split('|')||[]})
 }
 for(const [label,fields] of tree){
  groups.push([label,cats.length,cats.length+fields.length])
  for(const [id,name,icon,lead,subs] of fields){
   assert(!cats.some(d=>d.id===id)&&subs.length&&new Set(subs.map(a=>a[0])).size===subs.length)
   cats.push({id,name,icon,lead,subs:subs.map(([slug,t])=>[slug,t])})
   for(const [slug,sub,list] of subs)for(const k of list.split(' '))bind(k,id,sub,slug)
  }
 }
 bind('legacy','deploy','지원 종료 기록','archive',true)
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
 return {items,cats,groups,tracks,pairs,choices:scenarios,galleries,routes}
}
