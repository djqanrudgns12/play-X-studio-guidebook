'use strict'
// 떠다니는 고양이. 움직임은 모두 시간 계산으로 그려 OS의 동작 줄이기와 전역 CSS 전환 해제의 영향을 받지 않습니다.
// 멈춤은 '가만히 있기'와 '숨기기'로만 정합니다. (design.md 마스코트 예외)
window.PXPet=(()=>{
 const S=chatStore,SIZES={wide:{s:80,m:96,l:112},mid:{s:68,m:80,l:96},small:{s:56,m:64,l:72}},VIEW=1.62,FLOOR=.07
 const NAMES={wave:'인사',jump:'점프',dance:'춤',sit:'앉기',sleep:'낮잠',play:'게임하기'}
 const box=document.createElement('div');box.id='pet';box.hidden=true
 box.innerHTML=`<img class="petStill" src="${ART.petIdle||''}" alt="" draggable="false"><canvas aria-hidden="true"></canvas><button class="petHit" aria-label="게임패드 고양이에게 질문" aria-describedby="petTip"></button><span id="petTip" class="srOnly">오른쪽 단추, 길게 누르기, Shift와 F10으로 메뉴를 엽니다.</span>`
 const hit=box.querySelector('.petHit'),canvas=box.querySelector('canvas'),still=box.querySelector('img'),menu=document.createElement('div')
 menu.id='petMenu';menu.hidden=true;menu.setAttribute('role','menu');menu.setAttribute('aria-label','고양이 메뉴');document.body.append(box,menu)
 let pet=null,failed=false,loading=false,raf=0,last=0,acc=0,H=96,x=0,y=0,arc=null,placed='',drawn='',target=null,slot=null,drag=null,press=0,clicks=[],tuck=0,tuckTo=0,active=performance.now(),nextWalk=0,nextFidget=0,asleep=false,slow=0,ratio=Math.min(devicePixelRatio||1,2),sprite={name:'idle',t:0},lastScroll=scrollY
 const now=()=>performance.now(),rand=(a,b)=>a+Math.random()*(b-a),motionless=()=>S.settings.petStill
 const kind=()=>innerWidth>=1280?'wide':innerWidth>=768?'mid':'small'
 const margin=()=>kind()==='wide'?24:kind()==='mid'?20:12
 const ground=()=>{const t=document.getElementById('tabbar');return kind()==='small'&&t&&!t.hidden?t.offsetHeight+6:kind()==='wide'?14:12}
 const home=()=>S.settings.petSide==='left'?(kind()==='wide'?($('#nav')?.getBoundingClientRect().right||0):0)+margin()+H*.36:innerWidth-margin()-H*.36
 const name=()=>pet?pet.motion.name:sprite.name

 function layout(){
  H=SIZES[kind()][S.settings.petSize]||SIZES[kind()].m
  const px=Math.round((slot?44:H)*VIEW),key=px+'/'+ratio+!!pet;if(key!==drawn){drawn=key;box.style.setProperty('--pet',(slot?44:H)+'px');canvas.style.width=canvas.style.height=still.style.width=still.style.height=px+'px';pet?.resize(px,ratio)}
  document.documentElement.style.setProperty('--pet-room',(S.settings.petHidden?0:H+ground())+'px')
 }
 function put(){
  if(slot){canvas.style.transform=still.style.transform='';return}
  const w=H*VIEW,low=innerHeight-ground()+w*FLOOR
  box.style.transform=`translate3d(${(x-w/2).toFixed(2)}px,${(low-w-y+tuck*H*.62).toFixed(2)}px,0)`
 }
 const say2=(n,extra)=>{
  if(motionless())return false
  if(pet)return pet.motion.request(n,extra)
  sprite={name:n,t:0};wake();return true
 }
 const force=(n,extra)=>{if(motionless())return;if(pet)pet.motion.play(n,extra);else sprite={name:n,t:0};wake()}

 /* 3D를 쓸 수 없을 때: 같은 그림을 눌리고 기울이고 뛰게 합니다 */
 function spriteFrame(dt){
  sprite.t+=dt;const t=sprite.t,n=sprite.name,b=Math.sin(now()/1000*1.7);let sx=1,sy=1+.008*b,r=.6*b,up=0
  if(['surprise','jump','happy'].includes(n)){const u=Math.min(1,t/.6),a=4*u*(1-u);up=a*(n==='jump'?.20:.07);sy+=.05*a;if(u===1)sprite.name='idle'}
  else if(['wave','dance','dizzy','play'].includes(n)){r=9*Math.sin(t*8)*(1-Math.min(1,t/2.4));if(t>2.4)sprite.name='idle'}
  else if(n==='think'||n==='search')r=4*Math.sin(t*2.2);else if(n==='walk'){r=4*Math.sin(t*9);up=.02*Math.abs(Math.sin(t*9))}else if(n==='sad'){sy=.95;if(t>1.6)sprite.name='idle'}
  sx=2-sy;still.style.transform=`translateY(${(-up*H).toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`
 }

 /* 본문을 가리지 않는 빈 바닥만 걷습니다 */
 function freeSpan(){
  const step=Math.max(18,H*.24),rows=[innerHeight-ground()-H*.18,innerHeight-ground()-H*.55,innerHeight-ground()-H*.9],half=H*.42
  const clear=c=>rows.every(r=>[c-half,c,c+half].every(v=>{if(v<4||v>innerWidth-4)return false;const e=document.elementsFromPoint(v,r).find(n=>!box.contains(n)&&!menu.contains(n));return !e||e===document.documentElement||['BODY'].includes(e.tagName)||['shell','work','main'].includes(e.id)}))
  let a=x,b=x;while(a-step>half&&clear(a-step))a-=step;while(b+step<innerWidth-half-4&&clear(b+step))b+=step;return [a,b]
 }
 const calm=()=>!motionless()&&!slot&&!guideChat.isOpen()&&menu.hidden&&!drag&&!arc&&y===0&&!target&&document.visibilityState==='visible'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')&&!String(getSelection()||'')&&!modal.open&&!document.fullscreenElement
 /** 끌어 놓거나 자리를 바꿀 때 제자리까지 포물선으로 뜁니다. */
 const leap=()=>{const to=home(),far=Math.abs(to-x);target=null;arc={x,y,to,t:0,T:Math.max(.34,Math.min(1.05,.3+far/1200+y/2600)),h:Math.min(130,18+far*.2)};wake()}
 function wander(){
  nextWalk=now()+rand(25e3,60e3);if(!S.settings.walk||kind()==='small'||!calm()||name()!=='idle')return
  const [a,b]=freeSpan();if(b-a<H*.62*.5)return
  const left=x-a,right=b-x,off=x-home(),dir=Math.abs(off)>H*1.4?-Math.sign(off):left<24?1:right<24?-1:Math.random()<left/(left+right)?-1:1,go=Math.min(rand(24,96),dir>0?right:left);if(go<20)return
  target={x:x+dir*go,dir,v:0,wait:.12};force('walk',{dir})
 }
 function haltWalk(){if(!target)return;target=null;if(pet)pet.motion.halt();else sprite.name='idle'}

 function tick(t){
  raf=0;if(box.hidden||document.visibilityState!=='visible')return
  let dt=Math.min(.1,(t-last)/1000);last=t;acc+=dt
  const busy=drag||target||arc||(pet&&!['idle','sit','sleep','glance'].includes(name()))||tuck!==tuckTo,rate=asleep?10:busy||slot?60:30
  if(acc<1/rate-.004){raf=requestAnimationFrame(tick);return}
  dt=Math.min(.1,acc);acc=0
  // 계속 늦으면 해상도를 먼저, 그다음 장면 수를 줄입니다.
  if(pet&&busy){slow+=dt>.05?1:-.5;slow=Math.max(0,slow);if(slow>40){slow=0;if(ratio>1){ratio=1;layout()}else if(ratio>.75){ratio=.75;layout()}}}
  let moved=0
  if(motionless()&&!drag){if(arc)x=home();y=0;arc=null;target=null}
  if(target){
   target.wait-=dt;const left=(target.x-x)*target.dir,top=.25*H,brake=Math.max(5,left*2.4)
   if(target.wait<0){target.v+=(Math.min(top,brake)-target.v)*Math.min(1,dt*7);const go=Math.min(left,target.v*dt);x+=go*target.dir;moved=go/H;if(left<=.6)haltWalk()}
  }
  if(arc&&!drag){
   arc.t+=dt;const u=Math.min(1,arc.t/arc.T);x=arc.x+(arc.to-arc.x)*(1-(1-u)**2);y=Math.max(0,arc.y*(1-u*u)+arc.h*4*u*(1-u))
   if(u===1){y=0;arc=null;force('land')}
  }
  tuck+=(tuckTo-tuck)*Math.min(1,dt*12);if(Math.abs(tuckTo-tuck)<.004)tuck=tuckTo
  if(pet){if(drag)pet.motion.s.lean+=(Math.max(-1,Math.min(1,-drag.vx/700))-pet.motion.s.lean)*Math.min(1,dt*9);pet.motion.still=motionless();pet.frame(dt,moved)}else spriteFrame(motionless()?0:dt)
  put()
  if(!motionless()&&!slot&&calm()){
   if(t-active>120e3&&!asleep){asleep=true;force('sleep')}
   else if(!asleep&&name()==='idle'){if(t>nextWalk)wander();else if(t>nextFidget){nextFidget=t+rand(8e3,20e3);say2(['glance','glance','earflick','tailcurl'][Math.random()*4|0])}}
  }
  // 가만히 있을 때와 잠든 지 1분이 지나면 더 그리지 않습니다.
  if(motionless()&&!drag&&tuck===tuckTo||asleep&&t-active>180e3)return
  raf=requestAnimationFrame(tick)
 }
 function wake(){if(!raf&&!box.hidden){last=now();acc=1/60;raf=requestAnimationFrame(tick)}}
 function stir(){active=now();if(asleep){asleep=false;force('wake')}wake()}

 async function load(){
  if(pet||failed||loading)return;loading=true
  try{
   if(navigator.connection?.saveData)throw Error('데이터 절약')
   await PX_LOAD.script('engines/pet.js')
   const made=await PX_MEDIA.pet(canvas,{data:await PX_LOAD.model('cat')});if(location.protocol!=='file:'&&made.renderer.getContext().isContextLost())throw Error('그래픽')
   pet=made;layout();pet.frame(0);box.classList.add('live');canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pet=null;failed=true;box.classList.remove('live');wake()})
   if(sprite.name!=='idle'&&!motionless())pet.motion.play(sprite.name)
  }catch{failed=true}finally{loading=false;wake()}
 }
 const place=()=>S.settings.petSide+S.settings.petSize+kind()
 function sync(){
  const off=S.settings.petHidden||document.body.classList.contains('gate-open');box.hidden=off&&!slot
  document.querySelector('[data-pet-call]')?.toggleAttribute('hidden',!S.settings.petHidden)
  layout();if(placed!==place()){placed=place();target=null;if(!drag&&!arc)x=home()}put();if(!box.hidden){if(pet)pet.motion.still=motionless();if(motionless()&&pet){pet.motion.still=false;pet.motion.play('idle');for(let i=0;i<60;i++)pet.motion.advance(1/60);pet.motion.still=true}wake()}
 }

 /* 누르기, 끌기, 길게 누르기, 메뉴 */
 hit.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;stir();hit.setPointerCapture(e.pointerId);drag=null;const at={sx:e.clientX,sy:e.clientY,id:e.pointerId};hit._at=at
  if(e.pointerType!=='mouse')press=setTimeout(()=>{press=0;hit._at=null;openMenu()},500)
 })
 hit.addEventListener('pointermove',e=>{
  const a=hit._at;if(!a)return
  if(!drag){if(Math.hypot(e.clientX-a.sx,e.clientY-a.sy)<6)return;clearTimeout(press);press=0;haltWalk();closeTip();drag={dx:x-a.sx,dy:y+a.sy,vx:0,t:now(),px:e.clientX};box.classList.add('held');force('drag')}
  const t=now(),d=Math.max(1,t-drag.t);drag.vx+=((e.clientX-drag.px)/d*1000-drag.vx)*.3;drag.px=e.clientX;drag.t=t
  x=Math.max(H*.4,Math.min(innerWidth-H*.4,e.clientX+drag.dx));y=Math.max(0,Math.min(innerHeight-ground()-H,drag.dy-e.clientY));wake()
 })
 const release=e=>{
  clearTimeout(press);const was=drag,a=hit._at;hit._at=null;if(was){drag=null;box.classList.remove('held');S.save({petSide:x<innerWidth/2?'left':'right'});if(motionless()){x=home();y=0;put()}else leap();hit._skip=now();wake()}
  else if(!a&&e.pointerType!=='mouse')hit._skip=now()
 }
 hit.addEventListener('pointerup',release);hit.addEventListener('pointercancel',release)
 hit.addEventListener('click',()=>{
  if(hit._skip&&now()-hit._skip<350||name()==='dizzy')return;stir();closeTip();clicks=clicks.filter(t=>now()-t<2200);clicks.push(now());haltWalk()
  if(clicks.length>=5){clicks=[];force('dizzy');return}
  if(guideChat.isOpen()){const n=Math.random()*3|0;n===0?force('wave'):force('tapped',{key:Math.random()*5|0});return}
  force('surprise');guideChat.open()
 })
 hit.addEventListener('contextmenu',e=>{e.preventDefault();clearTimeout(press);hit._at=null;stir();if(menu.hidden)openMenu()})
 hit.addEventListener('keydown',e=>{if(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10'){e.preventDefault();openMenu()}})
 hit.addEventListener('pointerenter',()=>{stir();if(name()==='idle')say2('listen')});hit.addEventListener('pointerleave',()=>{if(name()==='listen'&&!guideChat.isOpen())force('idle')})
 addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!pet)return;if(!asleep)active=now();const w=slot?slot.getBoundingClientRect():null,cx=w?w.left+w.width/2:x,cy=w?w.top+w.height/2:innerHeight-ground()-H*.7-y,dx=e.clientX-cx,dy=e.clientY-cy,far=Math.hypot(dx,dy),k=far<460?1:far<760?1-(far-460)/300:0
  pet.motion.look[0]=Math.max(-1,Math.min(1,dx/260))*k;pet.motion.look[1]=Math.max(-.8,Math.min(1,dy/260))*k
 },{passive:true})
 addEventListener('scroll',()=>{const d=scrollY-lastScroll;if(Math.abs(d)<6)return;lastScroll=scrollY;active=now();haltWalk();tuckTo=kind()==='small'&&!motionless()&&d>0&&scrollY>120?1:0;if(kind()==='small'&&motionless())tuckTo=d>0&&scrollY>120?1:0;if(asleep){asleep=false;force('wake')}wake()},{passive:true})
 addEventListener('keydown',()=>{active=now();haltWalk();if(asleep){asleep=false;force('wake')}},{passive:true})
 addEventListener('resize',()=>{closeMenu();target=null;arc=null;y=drag?y:0;x=home();layout();put();wake()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){active=now();wake()}})

 function openMenu(){
  haltWalk();closeTip();const seg=(k,label,opts)=>`<div class="petSeg" role="group" aria-label="${label}"><span>${label}</span>${opts.map(([v,t])=>`<button role="menuitemradio" aria-checked="${S.settings[k]===v}" data-set-${k==='petSize'?'size':'side'}="${v}">${t}</button>`).join('')}</div>`
  menu.innerHTML=`<button role="menuitem" data-act="chat">${icon('message-circle',17)}${guideChat.isOpen()?'채팅 닫기':'채팅 열기'}</button><button role="menuitem" data-act="new">${icon('square-pen',17)}새 대화</button><hr><button role="menuitemcheckbox" aria-checked="${motionless()}" data-act="still">${icon(motionless()?'check':'pause',17)}가만히 있기</button><div class="petActs" role="group" aria-label="동작 시키기">${Object.entries(NAMES).map(([k,n])=>`<button role="menuitem" data-do="${k}"${motionless()?' disabled':''}>${n}</button>`).join('')}</div><hr>${seg('petSize','크기',[['s','작게'],['m','보통'],['l','크게']])}<button role="menuitem" data-act="side">${icon('move-horizontal',17)}반대쪽으로 옮기기</button><button role="menuitem" data-act="hide">${icon('eye-off',17)}숨기기</button><button role="menuitem" data-act="settings">${icon('settings-2',17)}설정</button>`
  menu.hidden=false;const r=slot?slot.getBoundingClientRect():{left:x-H*.4,right:x+H*.4,top:innerHeight-ground()-H-y},w=menu.offsetWidth,h=menu.offsetHeight
  menu.style.left=Math.max(12,Math.min(innerWidth-w-12,r.right-w))+'px';menu.style.top=Math.max(12,Math.min(innerHeight-h-12,r.top-h-8))+'px';menu.querySelector('button').focus({preventScroll:true});say2('listen')
 }
 function closeMenu(back=false){if(menu.hidden)return;menu.hidden=true;if(back)hit.focus({preventScroll:true});if(name()==='listen'&&!guideChat.isOpen())force('idle')}
 menu.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const a=b.dataset.act,n=b.dataset.do
  if(b.dataset.setSize){S.save({petSize:b.dataset.setSize});sync();menu.querySelectorAll('[data-set-size]').forEach(v=>v.setAttribute('aria-checked',v===b));return}
  closeMenu(!['chat','new','settings','hide'].includes(a))
  if(n){stir();force(n)}
  else if(a==='chat')guideChat.toggle();else if(a==='new')guideChat.fresh();else if(a==='settings')guideChat.settings()
  else if(a==='still'){S.save({petStill:!motionless()});sync();if(!motionless())force('happy');say(motionless()?'고양이가 가만히 있습니다.':'고양이가 다시 움직입니다.')}
  else if(a==='side'){S.save({petSide:S.settings.petSide==='left'?'right':'left'});placed=place();if(motionless())x=home();else{force('jump');leap()}sync()}
  else if(a==='hide'){S.save({petHidden:true});sync();say('왼쪽 메뉴 아래 도우미 보이기로 다시 부릅니다.')}
 })
 menu.addEventListener('keydown',e=>{const b=[...menu.querySelectorAll('button:not(:disabled)')],i=b.indexOf(document.activeElement);if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();b[(i+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+b.length)%b.length].focus()}else if(e.key==='Home'||e.key==='End'){e.preventDefault();b.at(e.key==='Home'?0:-1).focus()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeMenu(true)}else if(e.key==='Tab')closeMenu()})
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!hit.contains(e.target))closeMenu()})

 /* 첫 안내는 한 번만, 6초 */
 let tip
 function closeTip(){tip?.remove();tip=null}
 function greet(){if(S.settings.greeted||box.hidden||guideChat.isOpen())return;S.save({greeted:true});haltWalk();tip=document.createElement('div');tip.id='petBubble';tip.setAttribute('role','status');tip.innerHTML='<b>무엇이 궁금합니까?</b><small>우클릭하거나 길게 누르면 멈출 수 있습니다.</small>';document.body.append(tip);const w=tip.offsetWidth;tip.style.left=Math.max(12,Math.min(innerWidth-w-12,x+H*.4-w))+'px';tip.style.bottom=ground()+H+10+'px';force('wave');setTimeout(closeTip,6000)}

 document.addEventListener('click',e=>{if(e.target.closest('[data-pet-call]')){S.save({petHidden:false});sync();stir();force('wave')}})
 const start=()=>{sync();if(!box.hidden){nextWalk=now()+rand(18e3,32e3);nextFidget=now()+rand(5e3,9e3);load().then(()=>setTimeout(greet,700))}}
 new MutationObserver(()=>{const was=box.hidden;sync();if(was&&!box.hidden)start()}).observe(document.body,{attributes:true,attributeFilter:['class']})
 const ready=()=>(window.requestIdleCallback||(f=>setTimeout(f,350)))(start,{timeout:2500});document.readyState==='complete'?ready():addEventListener('load',ready,{once:true})
 return {
  react(n,extra){if(asleep)stir();active=now();if(n==='idle')force('idle');else if(['think','explain','search','happy','sad','listen'].includes(n)){if(n==='listen'&&['think','explain','search','listen'].includes(name()))return;haltWalk();force(n,extra)}else force(n,extra)},
  dock(node){slot=node;if(node){node.classList.add('live');node.append(box);box.classList.add('docked');box.style.transform=''}else if(box.classList.contains('docked')){box.classList.remove('docked');document.body.insertBefore(box,menu)}if(!node&&['think','explain','search','listen'].includes(name()))force('idle');sync()},
  sync,debug:()=>({name:name(),x,y,H,live:!!pet,failed,asleep,ratio,frame:pet?.motion.t,pose:pet&&Array.from(pet.motion.pose.slice(0,12)),span:freeSpan()}),play:force,walk:()=>{nextWalk=0;wander()},
 }
})()
