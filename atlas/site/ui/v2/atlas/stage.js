'use strict'
// 화면 도감의 실물 틀입니다. 실물 하나는 상태(s) 하나로 그림과 요청 문장을 함께 만듭니다.
// demo(id,{knobs,init,html,line,note,on,mount,again}) 형식은 demos/README.md에 적었습니다.
;(()=>{
const UI=window.PX_UI=window.PX_UI||{}
const defs=UI.defs=Object.create(null)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ic=(name,size=20)=>`<svg class="ua-ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI.icons?.[name]||''}</svg>`
const tag=(name,side)=>` data-tag="${esc(name)}"${side?` data-side="${side}"`:''}`

/* 배경이 되는 우리 반 알림장: 비교할 때 글과 색이 바뀌지 않도록 한곳에 둡니다. */
const NOTES=[['현장 체험 학습 안내','금요일 9시 출발'],['준비물','색연필, 풀, 가위'],['독서 기록장','월요일까지'],['급식 안내','수요일은 도시락'],['학부모 상담','신청은 이번 주까지']]
const note=([title,sub],end='')=>`<button type="button" class="ua-note-item" data-on="page"><b>${esc(title)}</b><span>${esc(sub)}</span>${end}</button>`
const notes=(n=5)=>NOTES.slice(0,n).map(x=>note(x)).join('')
const appBar=(title='우리 반 알림장',left='',right='<i class="ua-face" aria-hidden="true"></i>')=>`<div class="ua-appbar">${left}<b>${esc(title)}</b><span class="ua-sp"></span>${right}</div>`
const page=({shut=false,title,items,body}={})=>`<div class="ua-page"${shut?' inert':''}>${appBar(title)}${body??(items?items.map(x=>note(x)).join(''):notes())}</div>`
// 휴대폰 틀. over는 화면 위에 겹치는 것(창, 알림)입니다.
const phone=(over='',opt={})=>`<div class="ua-dev ua-phone">${opt.page===''?'':opt.page||page(opt)}${over}</div>`
// 컴퓨터 창 틀. 넓은 화면에서 쓰는 부품에 씁니다.
const desk=(body='',{title='우리 반 알림장',over=''}={})=>`<div class="ua-dev ua-desk"><div class="ua-chrome" aria-hidden="true"><i></i><i></i><i></i><span>${esc(title)}</span></div><div class="ua-view">${body}</div>${over}</div>`
// 부품 하나를 크게 보여 주는 흰 판입니다.
const board=(body='',cls='')=>`<div class="ua-board${cls?' '+cls:''}">${body}</div>`
const btn=(label,on='',cls='')=>`<button type="button" class="ua-b${cls?' '+cls:''}"${on?` data-on="${on}"`:''}>${label}</button>`
const closeX=(label='닫기')=>`<button type="button" class="ua-x" data-on="close" aria-label="${label}">${ic('x',18)}</button>`
const scrim=(open=false)=>`<div class="ua-scrim"${open?' data-on="close"':''}></div>`
const lines=(n=3,cls='')=>`<div class="ua-lines${cls?' '+cls:''}" aria-hidden="true">${'<i></i>'.repeat(n)}</div>`
const picks=(list,kind='check',on='pick')=>`<div class="ua-picks">${list.map(([label,checked],i)=>`<button type="button" class="ua-pick is-${kind}" role="${kind==='radio'?'radio':'checkbox'}" aria-checked="${!!checked}" data-on="${on}" data-i="${i}"><i aria-hidden="true"></i><span>${esc(label)}</span></button>`).join('')}</div>`
const kit={esc,ic,tag,note,notes,NOTES,appBar,page,phone,desk,board,btn,closeX,scrim,lines,picks,
 demo:(id,def)=>{if(defs[id])throw Error('같은 실물이 둘입니다 '+id);defs[id]=def},
 mini:(id,svg)=>{(UI.minis=UI.minis||Object.create(null))[id]=svg}}
UI.kit=kit
// 분류별 파일은 뼈대보다 먼저 도착할 수도 있어 줄을 세워 두었다가 등록합니다.
UI.queue=window.UIA=window.UIA||[]
UI.flush=()=>{while(UI.queue.length)UI.queue.shift()(kit)}
UI.flush()

/* 조절판 */
const knobList=def=>Object.entries(def?.knobs||{})
const first=def=>({...(def.init||{}),...Object.fromEntries(knobList(def).map(([k,v])=>[k,v.value??0]))})
UI.stateOf=first
const isRange=v=>!Array.isArray(v)
const optsHTML=(def,s,uid)=>knobList(def).map(([k,v])=>isRange(v)
 ?`<div class="ua-opt"><label for="${uid}-${k}">${esc(v.label)}</label><div class="ua-range"><input type="range" id="${uid}-${k}" data-knob="${k}" min="${v.min}" max="${v.max}" step="${v.step||1}" value="${s[k]}"><output for="${uid}-${k}">${s[k]}${esc(v.unit||'')}</output></div></div>`
 :`<div class="ua-opt" role="group" aria-label="${esc(v[0])}"><span aria-hidden="true">${esc(v[0])}</span><div>${v[1].map((x,i)=>`<button type="button" class="ua-pill" data-knob="${k}" data-v="${i}" aria-pressed="${s[k]===i}">${esc(x)}</button>`).join('')}</div></div>`).join('')
const plain=parts=>parts.map(String).join('')
const word=x=>esc(x).replace(/z-index/g,'<span class="ua-nw">z-index</span>')
const lineHTML=(parts,old)=>parts.map((x,i)=>i%2?`<mark${old&&old[i]!==x?' class="is-new"':''}>${word(x)}</mark>`:word(x)).join('')
UI.lineText=(id,s)=>plain(defs[id].line(s||first(defs[id])))

const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const moving=root=>root.getAnimations?root.getAnimations({subtree:true}):[]
const finish=root=>{for(const a of moving(root)){try{a.finish()}catch{a.cancel()}}}

let count=0
// 실물 하나를 자리(host)에 올립니다. 화면을 떠나면 signal이 모든 이벤트와 타이머를 거둡니다.
UI.stage=(host,id,{tags=true,opts=null,line=null,text='',signal,compact=false,state={}}={})=>{
 const def=defs[id],uid='ua'+(++count),say=UI.say||(()=>{})
 if(!def)return null
 let s={...first(def),...state},old=null,round=null,showTags=tags
 const hasOpen='open' in s
 host.innerHTML=`<div class="ua-stage${compact?' is-compact':''}" data-demo="${id}"><div class="ua-box"></div><div class="ua-tags" aria-hidden="true"></div><p class="ua-cap" hidden></p><div class="ua-foot"></div></div>`
 const root=host.firstElementChild,box=root.querySelector('.ua-box'),layer=root.querySelector('.ua-tags'),cap=root.querySelector('.ua-cap'),foot=root.querySelector('.ua-foot')
 const againText=()=>def.again===false?'':hasOpen?(s.open?'다시 열기':'열기'):def.again||''
 const drawFoot=()=>{
  const label=againText(),canTag=tags&&!!box.querySelector('[data-tag]')
  const html=(label?`<button type="button" class="ua-foot-b" data-again>${ic(hasOpen&&!s.open?'play':'rotate-ccw',16)}${esc(label)}</button>`:'')+(canTag?`<button type="button" class="ua-foot-b" data-tags aria-pressed="${showTags}">${ic('tag',16)}이름표</button>`:'')
  if(foot.innerHTML!==html)foot.innerHTML=html
  foot.hidden=!html
 }
 // 이름표: 옆에 자리가 있으면 선을 그어 바깥에 적고, 좁으면 부위 위에 바로 붙입니다.
 const drawTags=()=>{
  layer.innerHTML='';
  const parts=[...box.querySelectorAll('[data-tag]')].filter(el=>el.getClientRects().length)
  root.classList.toggle('has-tags',!!(showTags&&parts.length))
  if(!showTags||!parts.length)return
  const run=moving(box).filter(a=>a.playState!=='finished').map(a=>{const t=a.currentTime,end=a.effect?.getComputedTiming().endTime;if(Number.isFinite(end))a.currentTime=end;return[a,t]})
  const base=root.getBoundingClientRect(),frame=(box.querySelector('.ua-dev,.ua-board')||box).getBoundingClientRect()
  const room=Math.min(frame.left-base.left,base.right-frame.right)
  const at=parts.map(el=>{const r=el.getBoundingClientRect(),c=getComputedStyle(el),boxed=c.backgroundColor!=='rgba(0, 0, 0, 0)'||c.borderTopWidth!=='0px';return{off:boxed?0:7,name:el.dataset.tag,side:el.dataset.side||(r.left+r.width/2<frame.left+frame.width/2-8?'left':'right'),l:Math.max(r.left,frame.left),r:Math.min(r.right,frame.right),t:Math.max(r.top,frame.top),b:Math.min(r.bottom,frame.bottom)}})
  for(const [a,t] of run)a.currentTime=t
  if(room>=84){
   for(const side of ['left','right']){
    let last=-99
    for(const p of at.filter(x=>x.side===side).sort((a,b)=>a.t+a.b-b.t-b.b)){
     const mid=(p.t+p.b)/2,y=Math.max(last+30,Math.min(p.b-6,mid))-base.top;last=y+base.top
     // 상자는 가장자리에, 글자는 바로 바깥에 점을 찍어 내용을 덮지 않습니다.
     const el=document.createElement('span'),dot=side==='left'?Math.max(frame.left+5,p.l-p.off):Math.min(frame.right-5,p.r+p.off)
     const edge=side==='left'?frame.left-base.left:base.right-frame.right,run=side==='left'?dot-frame.left:frame.right-dot
     el.className='ua-tag is-'+side
     el.style.cssText=`top:${y}px;${side==='left'?'right':'left'}:${side==='left'?base.right-dot:dot-base.left}px;--ua-run:${Math.round(run+12)}px;--ua-room:${Math.round(edge-26)}px`
     el.innerHTML=`<i></i><b>${esc(p.name)}</b>`
     layer.append(el)
    }
   }
   return
  }
  const used=[]
  for(const p of at){
   const el=document.createElement('span')
   el.className='ua-ring';el.innerHTML=`<b>${esc(p.name)}</b>`
   el.style.cssText=`left:${p.l-base.left-2}px;top:${p.t-base.top-2}px;width:${p.r-p.l+4}px;height:${p.b-p.t+4}px`
   layer.append(el)
   const b=el.firstChild,h=22,w=b.offsetWidth
   // 위, 아래, 안쪽 순서로 보면서 다른 이름표를 피하고, 되도록 이름이 붙은 다른 부위도 덮지 않습니다.
   const left=Math.min(p.l,frame.right-w),right=Math.max(p.r-w,frame.left)
   const spots=[[left,p.t-h],[right,p.t-h],[right,p.b],[left,p.b],[right,p.t+2],[left,p.t+2]].filter(([,y])=>y>=frame.top-h&&y+h<=frame.bottom+h)
   const free=spots.filter(([x,y])=>!used.some(u=>x<u.x+u.w+4&&x+w+4>u.x&&y<u.y+h&&y+h>u.y))
   const others=at.filter(q=>q!==p&&!(q.l<=p.l&&q.r>=p.r&&q.t<=p.t&&q.b>=p.b))
   const [x,y]=free.find(([x,y])=>!others.some(q=>x<q.r&&x+w>q.l&&y<q.b&&y+h>q.t))??free[0]??spots[0]??[left,p.t]
   used.push({x,y,w});b.style.cssText=`left:${x-p.l+2}px;top:${y-p.t+2}px`
  }
 }
 const hideTags=()=>{if(showTags&&root.classList.contains('has-tags')&&layer.querySelector('.ua-ring')){showTags=false;drawTags();drawFoot()}}
 const timers=new Set(),halt=()=>{timers.forEach(clearTimeout);timers.clear();round?.abort()}
 // 창이 열리면 초점도 창 안으로 옮깁니다. 창이 아닌 실물은 누르던 버튼에 둡니다.
 const enter=()=>{const el=box.querySelector('[role$=dialog],.ua-panel[role=group]')?.querySelector('button,input,[tabindex="0"]');el?.focus({preventScroll:true});return !!el}
 const api={get s(){return s},box,root,uid,get signal(){return round.signal},get reduced(){return calm()},say,
  el:q=>box.querySelector(q),all:q=>[...box.querySelectorAll(q)],
  after(ms,fn){const t=setTimeout(()=>{timers.delete(t);fn()},ms);timers.add(t);return t},
  set(patch,msg){s={...s,...patch};draw(true);if(msg)say(msg)},
  // 설명 줄이 늘거나 줄면 실물 자리가 움직이므로 이름표도 다시 놓습니다.
  cap(text){const was=cap.offsetHeight;cap.textContent=text;cap.hidden=!text;if(cap.offsetHeight!==was)drawTags()}}
 const clickable=()=>[...box.querySelectorAll('[data-on]')]
 function draw(live=false){
  const act=document.activeElement,inside=box.contains(act)
  const key=inside?[act.dataset.on||'',act.dataset.i||'',clickable().filter(n=>n.dataset.on===act.dataset.on).indexOf(act)]:null
  halt();round=new AbortController();signal?.addEventListener('abort',()=>round.abort(),{once:true,signal:round.signal})
  box.innerHTML=def.html(s,uid,{reduced:calm()})
  api.cap(def.note?def.note(s):'')
  def.mount?.(box,api)
  if(!live)finish(box)
  drawFoot();drawTags()
  if(line&&def.line){const parts=def.line(s);line.innerHTML=lineHTML(parts,old);old=parts}
  if(inside){
   const same=clickable().filter(n=>n.dataset.on===key[0])
   const next=(key[1]&&same.find(n=>n.dataset.i===key[1]))||same[key[2]]||foot.querySelector('[data-again]')||box.querySelector('button,input')
   next?.focus({preventScroll:true})
  }
 }
 if(line&&!def.line)line.textContent=text
 if(opts){
  opts.innerHTML=optsHTML(def,s,uid);opts.hidden=!opts.innerHTML
  opts.addEventListener('click',e=>{
   const b=e.target.closest('button[data-knob]');if(!b)return
   s={...s,[b.dataset.knob]:+b.dataset.v,...(hasOpen?{open:true}:{})}
   opts.querySelectorAll(`[data-knob="${b.dataset.knob}"]`).forEach(x=>x.setAttribute('aria-pressed',x===b))
   draw(true);say(b.closest('.ua-opt').getAttribute('aria-label')+' '+b.textContent)
  },{signal})
  opts.addEventListener('input',e=>{
   const r=e.target.closest('input[data-knob]');if(!r)return
   s={...s,[r.dataset.knob]:+r.value};r.parentElement.querySelector('output').textContent=r.value+(def.knobs[r.dataset.knob].unit||'')
   draw(false)
  },{signal})
 }
 box.addEventListener('click',e=>{
  const b=e.target.closest('[data-on]');hideTags()
  if(!b||!box.contains(b)||b.disabled||b.getAttribute('aria-disabled')==='true')return
  const name=b.dataset.on,fn=def.on?.[name]
  if(fn)fn(api,b,e)
  else if(name==='close'&&hasOpen){
   if(!box.contains(document.activeElement))b.focus?.({preventScroll:true})
   api.set({open:false},'닫았습니다.');foot.querySelector('[data-again]')?.focus({preventScroll:true})
  }
  else if(name==='open'&&hasOpen){api.set({open:true},'열었습니다.');enter()}
  else if(name==='pick'){
   const radio=b.getAttribute('role')==='radio'
   if(radio)b.parentElement.querySelectorAll('[role=radio]').forEach(x=>x.setAttribute('aria-checked',x===b))
   else b.setAttribute('aria-checked',b.getAttribute('aria-checked')!=='true')
   say(b.textContent+(b.getAttribute('aria-checked')==='true'?' 고름':' 뺌'))
  }
  else if(name==='page'){b.classList.add('is-hit');say('뒤 화면이 눌렸습니다.');api.after(900,()=>b.classList.remove('is-hit'))}
 },{signal})
 root.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!hasOpen||!s.open)return
  e.preventDefault();e.stopPropagation();api.set({open:false},'닫았습니다.');foot.querySelector('[data-again]')?.focus({preventScroll:true})
 },{signal})
 foot.addEventListener('click',e=>{
  if(e.target.closest('[data-again]')){if(hasOpen)s={...s,open:true};draw(true);say(hasOpen?'열었습니다.':'다시 보여 줍니다.');if(!hasOpen||!enter())foot.querySelector('[data-again]')?.focus({preventScroll:true})}
  if(e.target.closest('[data-tags]')){showTags=!showTags;drawTags();drawFoot();foot.querySelector('[data-tags]')?.focus({preventScroll:true})}
 },{signal})
 // 폭이 바뀌거나 글꼴이 늦게 오면 이름표 자리만 다시 잡습니다.
 const watch=new ResizeObserver(()=>drawTags());watch.observe(root)
 document.fonts?.ready.then(()=>{if(!signal?.aborted&&root.isConnected)drawTags()})
 signal?.addEventListener('abort',()=>{watch.disconnect();halt()},{once:true})
 draw(false)
 return {replay(){if(hasOpen)s={...s,open:true};draw(true)},set:api.set,get s(){return s},text:()=>def.line?plain(def.line(s)):text}
}
})()
