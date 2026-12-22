'use strict'
// 대화는 IndexedDB에, 설정과 사용량은 px-guide-chat에 둡니다. 저장이 막히면 이 창에서만 유지합니다.
const chatStore=(()=>{
 const LIMIT=100,defaults={effort:'auto',petSize:'m',petSide:'right',petStill:false,petHidden:false,petHouse:true,petHome:false,petPos:null,petHomePos:null,walk:true,listOpen:true,saveHistory:true,greeted:false,windowPos:null,device:'',usage:{}}
 const stored=readStore('chat',{})
 const settings={...defaults,...(stored&&typeof stored==='object'&&!Array.isArray(stored)?stored:{})}
 const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')
 if(!/^[a-f0-9]{24}$/.test(settings.device))settings.device=uid()
 const memory=new Map()
 let base,durable=true
 const save=patch=>{Object.assign(settings,patch);return saveStore('chat',settings)}
 const open=()=>base??=new Promise(resolve=>{
  let ask
  try{ask=indexedDB.open('px-guide-chat',1)}catch{durable=false;resolve(null);return}
  ask.onupgradeneeded=()=>ask.result.createObjectStore('conversations',{keyPath:'id'}).createIndex('status','status')
  ask.onsuccess=()=>{ask.result.onversionchange=()=>ask.result.close();resolve(ask.result)}
  ask.onerror=ask.onblocked=()=>{durable=false;resolve(null)}
 })
 const work=async(mode,fn)=>{
  const db=settings.saveHistory?await open():null
  if(!db)return null
  return new Promise((resolve,reject)=>{const tx=db.transaction('conversations',mode),req=fn(tx.objectStore('conversations'));tx.oncomplete=()=>resolve(req?.result);tx.onerror=tx.onabort=()=>reject(tx.error)})
 }
 async function list(status='active'){
  const rows=new Map((await work('readonly',s=>s.getAll()).catch(()=>[])||[]).map(c=>[c.id,c]))
  for(const c of memory.values())rows.set(c.id,c)
  return [...rows.values()].filter(c=>c.status===status).sort((a,b)=>b.updatedAt-a.updatedAt)
 }
 const get=async id=>memory.get(id)||await work('readonly',s=>s.get(id)).catch(()=>null)||null
 /** 저장 공간이 없으면 false를 돌려주고 대화는 메모리에 남깁니다. */
 async function put(c){
  const copy=JSON.parse(JSON.stringify(c))
  if(!settings.saveHistory){memory.set(c.id,copy);return true}
  try{const ok=await work('readwrite',s=>s.put(copy));if(ok===null){memory.set(c.id,copy);return false}memory.delete(c.id);return true}catch{memory.set(c.id,copy);return false}
 }
 async function remove(id){memory.delete(id);const db=await open();if(db)await new Promise(r=>{const tx=db.transaction('conversations','readwrite');tx.objectStore('conversations').delete(id);tx.oncomplete=tx.onerror=()=>r()})}
 async function clear(){memory.clear();const db=await open();if(db)await new Promise(r=>{const tx=db.transaction('conversations','readwrite');tx.objectStore('conversations').clear();tx.oncomplete=tx.onerror=()=>r()})}
 /** 오래된 대화는 지우지 않고 보관함으로 옮깁니다. */
 async function tidy(){for(const c of (await list()).slice(LIMIT)){c.status='archived';c.archivedAt=Date.now();await put(c)}}
 const create=title=>({id:uid(),title:title.replace(/\s+/g,' ').trim().slice(0,42),status:'active',createdAt:Date.now(),updatedAt:Date.now(),archivedAt:0,messages:[]})
 const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date())
 function count(kind,used={}){
  const all=Object.fromEntries(Object.entries(settings.usage).sort().slice(-62)),d=all[day()]||={ai:0,free:0,input:0,output:0}
  if(kind==='ai')d.ai++;else d.free++
  d.input+=used.input||0;d.output+=used.output||0;save({usage:all})
 }
 function usage(){
  const zero=()=>({ai:0,free:0,input:0,output:0}),today={...zero(),...settings.usage[day()]},month=zero()
  for(const [k,v] of Object.entries(settings.usage))if(k.startsWith(day().slice(0,7)))for(const f in month)month[f]+=v[f]||0
  return {today,month}
 }
 const markdown=c=>'# '+c.title+'\n\n'+new Date(c.createdAt).toLocaleString('ko-KR')+'\n\n'+c.messages.map(m=>m.role==='user'?'## 질문\n\n'+m.text:'## 답변\n\n'+m.text+(m.sources?.length?'\n\n'+m.sources.map(s=>'- ['+s.n+'] '+s.title+(s.url?' · '+s.url:'')).join('\n'):'')).join('\n\n')+'\n'
 return {settings,save,list,get,put,remove,clear,tidy,create,count,usage,markdown,durable:()=>durable&&settings.saveHistory}
})()
