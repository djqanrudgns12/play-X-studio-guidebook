'use strict'
// 방문 키는 뒤로/앞으로 이동에, 글 ID는 목차 재진입과 새 탭에 사용합니다.
const progressStore=(()=>{
 const read=()=>{const d=readStore('progress',null);return d&&d.v===1&&d.items&&typeof d.items==='object'?d:{v:1,items:{}}}
 const hash=list=>{let h=2166136261;const s=list.join('|');for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
 const get=(id,list)=>{const d=read(),cur=d.items[id],h=hash(list);return cur&&cur.h===h&&Array.isArray(cur.c)?cur.c.filter(n=>Number.isInteger(n)&&n>=0&&n<list.length):[]}
 const set=(id,list,checked)=>{const d=read();d.items[id]={h:hash(list),c:[...new Set(checked)].sort((a,b)=>a-b)};const ok=saveStore('progress',d);window.PXAccount?.scheduleSync?.();return ok}
 const clear=()=>{const ok=saveStore('progress',{v:1,items:{}});window.PXAccount?.scheduleSync?.();return ok}
 return {get,set,clear}
})()
const readingMemory=(()=>{
 const visits=new Map()
 let recent=readStore('recentV2',[])
 if(!Array.isArray(recent))recent=[]
 recent=recent.filter(s=>s&&typeof s.path==='string'&&s.path.startsWith('read/')&&item(s.path.slice(5))).slice(0,18)
 let timer,ignoredKey
 const sections=()=>Array.from(main.querySelectorAll('article [data-rail]'))
 function remember(){
  clearTimeout(timer)
  if(ignoredKey===entryKey||!pathNow||!entryKey||main.hasAttribute('aria-busy')||main.classList.contains('lost'))return
  const nodes=sections()
  const anchor=nodes.filter(n=>n.getBoundingClientRect().top<=112).pop()
  const state={path:pathNow,y:Math.max(0,scrollY),anchor:anchor?.dataset.rail,offset:anchor?.getBoundingClientRect().top||0,opened:[...main.querySelectorAll('details')].flatMap((n,i)=>n.open?[i]:[]),query:main.querySelector('.dict input')?.value,group:main.querySelector('#wordFilter')?.value,rank:main.querySelector('.rank')?.dataset.selected,lesson:main.querySelector('.lesson [aria-pressed=true]')?.dataset.lesson,mode:main.querySelector('.publish [aria-pressed=true]')?.textContent,tab:main.querySelector('.exhibit [aria-pressed=true]')?.textContent}
  visits.set(entryKey,state)
  if(visits.size>60)visits.delete(visits.keys().next().value)
  if(!pathNow.startsWith('read/'))return
  recent=[state,...recent.filter(s=>s.path!==pathNow)].slice(0,18)
  saveStore('recentV2',recent)
 }
 function restore(key,path){
  const s=visits.get(key)||recent.find(o=>o.path===path)
  if(!s){window.scrollTo(0,0);return}
  const input=main.querySelector('.dict input'),sel=main.querySelector('#wordFilter')
  if(input){if(sel&&s.group)sel.value=s.group;input.value=s.query||'';input.oninput()}
  const rank=main.querySelector('.rank')
  if(rank&&s.rank&&rank.dataset.group.split(',').includes(s.rank))rank.outerHTML=ranked(+s.rank,rank.dataset.group.split(',').map(Number))
  if(s.lesson)main.querySelectorAll('[data-lesson]')[Number(s.lesson)]?.click()
  if(s.mode)Array.from(main.querySelectorAll('.publish .tabs button')).find(b=>b.textContent===s.mode)?.click()
  if(s.tab)Array.from(main.querySelectorAll('.exhibit .tabs button')).find(b=>b.textContent===s.tab)?.click()
  main.querySelectorAll('details').forEach((d,i)=>d.open=!!s.opened?.includes(i))
  const node=sections().find(n=>n.dataset.rail===s.anchor)
  const y=node?scrollY+node.getBoundingClientRect().top-s.offset:s.y
  window.scrollTo(0,Math.max(0,y||0))
  const start=scrollY
  if(node)document.fonts?.ready.then(()=>requestAnimationFrame(()=>{
   if(pathNow===path&&node.isConnected&&Math.abs(scrollY-start)<3)window.scrollBy(0,node.getBoundingClientRect().top-s.offset)
  }))
 }
 function resume(){
  const r=recent[0]
  return r?link(r.path,icon('rotate-ccw-clock',16)+'<span>이어 읽기　<b>'+esc(item(r.path.slice(5)).name)+'</b></span>'+icon('arrow-right',16),'resume'):''
 }
 const clear=()=>{ignoredKey=entryKey;clearTimeout(timer);recent=[];visits.clear();saveStore('recentV2',[]);saveStore('uiRecent',[]);progressStore.clear();document.querySelectorAll('.resume').forEach(n=>n.remove())}
 function schedule(){clearTimeout(timer);timer=setTimeout(remember,180)}
 window.addEventListener('pagehide',remember)
 window.addEventListener('scroll',schedule,{passive:true})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()})
 main.addEventListener('toggle',schedule,true)
 return {remember,restore,resume,clear,list:()=>recent,schedule}
})()
const utility=document.createElement('aside')
utility.id='utility';utility.hidden=true
document.body.append(utility)
let utilityTrigger,utilityKind='',pendingContext=null
const railTargets=()=>[...main.querySelectorAll('article,[data-rail]')]
function closeUtility(returnFocus=true){
 if(utility.hidden)return
 utility.hidden=true;utilityKind='';utility.innerHTML=''
 if(returnFocus&&utilityTrigger?.isConnected)utilityTrigger.focus({preventScroll:true})
}
function showUtility(kind,title,html){
 if(utility.hidden)utilityTrigger=document.activeElement
 utilityKind=kind;utility.hidden=false;utility.dataset.mode=kind;utility.setAttribute('aria-label',title)
 utility.innerHTML=`<div class="grip"><span>${icon('grip-vertical',16)}<b>${title}</b></span><button class="bare" data-dismiss-panel aria-label="패널 닫기">${icon('x',20)}</button></div>${html}`
 const grip=utility.querySelector('.grip')
 let active
 grip.onpointerdown=e=>{
  if(e.target.closest('button')||!matchMedia('(min-width:768px)').matches)return
  const rect=utility.getBoundingClientRect()
  active=[e.clientX-rect.left,e.clientY-rect.top];grip.setPointerCapture(e.pointerId)
 }
 grip.onpointermove=e=>{
  if(!active)return
  const x=Math.max(8,Math.min(innerWidth-utility.offsetWidth-8,e.clientX-active[0])),y=Math.max(8,Math.min(innerHeight-utility.offsetHeight-8,e.clientY-active[1]))
  Object.assign(utility.style,{left:x+'px',top:y+'px',bottom:'auto',right:'auto'})
 }
 grip.onpointerup=grip.onlostpointercapture=()=>active=null
 utility.querySelector('[data-dismiss-panel]').onclick=()=>closeUtility()
 utility.querySelector('button').focus({preventScroll:true})
}
function openMap(){
 if(utilityKind==='map'){closeUtility();return}
 const targets=railTargets()
 const list=readingMemory.list().filter(s=>s.path!==pathNow).slice(0,8)
 showUtility('map','빠른 이동',`<div class="panelScroll"><div class="mapTop">${textAction('contents','전체 목차')}${textAction('lexicon','용어 백과')}</div>${targets.length?`<h3>현재 글</h3>${targets.map((t,i)=>`<button data-jump="${i}">${esc(t.dataset.rail||'맨 위') }${icon('chevron-right',15)}</button>`).join('')}`:''}<h3>최근 읽은 글</h3>${list.map(s=>link(s.path,esc(item(s.path.slice(5)).name)+icon('arrow-right',15))).join('')||'<p>다른 글을 읽으면 여기에 표시됩니다.</p>'}${atlasList('uiRecent').length?`<h3>최근 본 화면 용어</h3>${atlasList('uiRecent').map(x=>link('ui/'+x.id,esc(x.ko)+icon('arrow-right',15))).join('')}`:''}<button data-clear-history>읽기 기록 지우기</button></div>`)
 utility.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
  const n=targets[+b.dataset.jump]
  closeUtility(false)
  if(n.tagName==='DETAILS')n.open=true
  n.tabIndex=-1;n.focus({preventScroll:true});n.scrollIntoView({block:'start'})
 })
 utility.querySelector('[data-clear-history]').onclick=()=>{readingMemory.clear();closeUtility();say('저장한 읽기 기록을 지웠습니다.')}
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!utility.hidden){e.preventDefault();closeUtility()}
})
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(a){pendingContext=a.dataset.ctx??null;closeUtility(false)}
 if(e.target.closest('[data-map]'))openMap()
 if(e.target.closest('[data-action="menu"],[data-action="search"]'))closeUtility(false)
})
window.addEventListener('resize',()=>{utility.removeAttribute('style')})
if(window.visualViewport){
 const syncVV=()=>{
  const vv=window.visualViewport
  document.documentElement.style.setProperty('--px-vv-h',Math.round(vv.height)+'px')
  document.documentElement.style.setProperty('--px-vv-top',Math.round(vv.offsetTop)+'px')
  if(!utility.hidden&&utility.style.left){
   const r=utility.getBoundingClientRect()
   const x=Math.max(8,Math.min(vv.width-r.width-8,r.left))
   const y=Math.max(vv.offsetTop+8,Math.min(vv.offsetTop+vv.height-r.height-8,r.top))
   utility.style.left=x+'px';utility.style.top=y+'px'
  }
 }
 window.visualViewport.addEventListener('resize',syncVV)
 window.visualViewport.addEventListener('scroll',syncVV)
 syncVV()
}
