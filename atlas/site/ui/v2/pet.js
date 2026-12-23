'use strict'
// 바이브냥. 화면 전체를 바닥 삼아 돌아다니고, 잡히면 버둥거리고, 놓은 자리에 쿵 내려앉습니다. 집에 넣으면 안에서만 놉니다.
// 움직임은 모두 시간 계산으로 그려 OS의 동작 줄이기와 전역 CSS 전환 해제의 영향을 받지 않습니다.
// 멈춤은 '가만히 있기'와 '숨기기'로만 정합니다. (design.md 마스코트 예외)
window.PXPet=(()=>{
 const S=chatStore,SIZES={wide:{s:120,m:160,l:208},mid:{s:104,m:136,l:172},small:{s:84,m:108,l:134}},VIEW=2.1
 const NAMES={wave:'인사',jump:'점프',dance:'춤',backflip:'공중제비',spinjump:'회전',punch:'냥펀치',stretch:'기지개',groom:'세수',rollover:'뒹굴기',tailchase:'꼬리잡기',play:'게임',sleep:'낮잠'}
 // 키의 몇 배를 1초에 가는지
 const SPEED={walk:.30,sneak:.15,trot:.58,dash:2.3},HOUSE=1.72,SEAT=.112,INSIDE=.80,HOLD=.20,SMALL=.6
 // [동작, 나올 비중]. 최근에 한 동작은 다시 고르지 않습니다.
 const PLAY=[['glance',2],['lookaround',5],['scout',2.4],['earflick',1],['tailcurl',1],['tilt',2],['yawn',1.5],['stretch',2.6],['groom',3],['scratch',2],['sneeze',1.2],['shake',1.2],['knead',1.7],['tailchase',1.4],['rollover',1.8],['punch',1.4],['hop',.8],['jump',.7],['spinjump',.6],['backflip',.6],['play',1.6],['dance',1],['heart',.6],['wave',.9],['giggle',.8]]
 // 뛰는 동작은 본문 양옆 여백에서만, 그것도 가끔 합니다.
 const JUMPY=/^(hop|jump|spinjump|backflip)$/
 const REST=[['sit',4],['loaf',4],['lie',2],['lounge',2]],SOFT=[['glance',3],['earflick',2],['tailcurl',2],['tilt',1],['lookaround',2]],NEST=[['peekout',4],['nestyawn',2],['nestdoze',2.4],['nestwave',1.6]]
 const box=document.createElement('div');box.id='pet';box.hidden=true
 box.innerHTML=`<img class="petStill" src="${ART.petIdle||''}" alt="" draggable="false"><canvas aria-hidden="true"></canvas><button class="petHit" aria-label="바이브냥에게 질문" aria-describedby="petTip"></button><span id="petTip" class="srOnly">끌어서 옮기거나 화살표 키로 걷게 합니다. 오른쪽 단추, 길게 누르기, Shift와 F10으로 메뉴를 엽니다.</span>`
 const el=(tag,id,html='')=>{const n=document.createElement(tag);n.id=id;n.innerHTML=html;n.hidden=true;return n}
 const hit=box.querySelector('.petHit'),canvas=box.querySelector('canvas'),still=box.querySelector('img'),menu=el('div','petMenu')
 const house=el('div','petHome',`<img src="${ART.petHome||''}" alt="" draggable="false"><img class="lit" src="${ART.petHomeLit||''}" alt="" draggable="false"><button aria-label="바이브냥 집으로 부르기" aria-describedby="petHomeTip"></button><span id="petHomeTip" class="srOnly">끌거나 화살표 키로 옮깁니다.</span>`),shade=el('div','petHomeShade'),front=el('div','petHomeFront',`<img src="${ART.petHomeFront||''}" alt="" draggable="false">`),air=el('canvas','petFx'),mew=el('div','petMew')
 menu.setAttribute('role','menu');menu.setAttribute('aria-label','바이브냥 메뉴');for(const n of [shade,front,air,mew])n.setAttribute('aria-hidden','true');document.body.append(shade,house,box,front,air,mew,menu)
 let pet=null,fx=null,failed=false,loading=false,raf=0,last=0,acc=0,H=160,drawn='',slot=null,ratio=2,tier=0,late=0,good=0,patience=25,FOOT=.18
 // 자리: x는 가운데, y는 발이 닿는 바닥, z는 바닥에서 뜬 높이입니다. 모두 화면 px입니다.
 let x=0,y=0,z=0,scale=1,mode='free',go=null,fly=null,fall=null,slide=null,drag=null,perch=null,freeze=0,parked=false,wasHome='',later=null,nextAct=0,restUntil=0,recent=[],plays=1,gap=0,placedUntil=0,nextJump=performance.now()+12e3,nextVisit=performance.now()+rand(35e3,7e4),guest=false,guestUntil=0,hurry=false,scrolled=0,fxHut=0,chaseAt=0,sides=null,sidesAt=0
 let press=0,clicks=[],active=performance.now(),asleep=false,stroke=0,strokeAt=0,cursor={x:-999,y:-999,t:0},swatAt=0,bug=null,nextBug=performance.now()+rand(5e4,9e4),besideAt=0,perchAt=0,seen='',mewUntil=0,spoken=0
 const pend={a:0,v:0,pull:0,pv:0}
 // 집: x·y는 바닥 자리(px), z는 들린 높이, k는 크기, r은 기울기, q는 눌림입니다. 크기·기울기·눌림은 스프링으로 움직입니다.
 const hut={x:0,y:0,z:0,k:SMALL,kv:0,r:0,rv:0,q:0,qv:0,hold:null,fall:null,over:false,follow:false}
 function rand(a,b){return a+Math.random()*(b-a)}
 const now=()=>performance.now(),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),motionless=()=>S.settings.petStill,ease=t=>1-(1-t)**3
 const kind=()=>innerWidth>=1280?'wide':innerWidth>=768?'mid':'small',left=()=>S.settings.petSide==='left'
 const pick=(list,ok=()=>true)=>{list=list.filter(([n])=>ok(n));const l=list.filter(([n])=>!recent.includes(n)),all=l.length?l:list;let r=Math.random()*all.reduce((s,[,w])=>s+w,0);const n=(all.find(([,w])=>(r-=w)<=0)||all[0])[0];recent=[...recent,n].slice(-9);return n}

 /* 3D를 쓸 수 없을 때 대신 쓰는 동작표 */
 const LOOP=/^(idle|walk|trot|sneak|dash|leap|plunge|tumble|dangle|flail|airrun|cling|sulk|whirl|wriggle|swipe|sit|loaf|lie|lounge|sleep|nestle|purr|think|explain|search|listen)$/
 const ghost={name:'idle',t:0,s:{},queue:null,after:null,look:[0,0],get going(){return /^(walk|trot|sneak|dash)$/.test(this.name)},get resting(){return /^(sit|loaf|lie|lounge|sleep|nest.*|peekout)$/.test(this.name)},play(n,e){this.name=n;this.t=0;Object.assign(this.s,e);return true},request(n,e){return this.play(n,e)},halt(){if(this.going)this.play(this.queue||this.after||'idle');this.queue=null},
  advance(dt){this.t+=dt;if(!LOOP.test(this.name)&&this.t>({crouch:.24,pounce:1.15,land:.4}[this.name]||1.7)){const n=this.queue||(/crouch|pounce/.test(this.name)?'leap':this.after||'idle');this.queue=null;this.play(n)}}}
 const act=()=>pet?pet.motion:ghost,name=()=>act().name
 const force=(n,extra)=>{if(motionless())return;act().queue=null;act().play(n,extra);wake()}

 /* ── 자리 재기 ── */
 const lowest=()=>{const t=document.getElementById('tabbar');return innerHeight-(kind()==='small'&&t&&!t.hidden?t.offsetHeight+6:10)}
 const wall=()=>kind()==='wide'?Math.max(0,$('#nav')?.getBoundingClientRect().right||0):0
 const ceiling=()=>Math.max(0,$('#bar')?.getBoundingClientRect().bottom||0)+H*1.02
 const housed=()=>S.settings.petHouse&&!S.settings.petHidden&&!slot
 /** 크기가 k일 때 집이 놓이는 자리. g는 바닥, y는 방석 위에 앉는 높이입니다. 커질 때 화면 밖으로 나가지 않게 안으로 밉니다. */
 const den=(k=1)=>{const s=H*HOUSE,m=s*k*.47+6,n=S.settings.petHomePos?0:wall(),cx=hut.hold?hut.x:clamp(hut.x,n+m,Math.max(n+m,innerWidth-m)),g=hut.hold?hut.y:clamp(hut.y,Math.min(ceiling()-H*1.02+s*k*.86,lowest()-2),lowest()-2);return {s,k,cx,g,top:g-s*k*.95,x:cx,y:g-SEAT*s*k}}
 function hutRest(){const p=S.settings.petHomePos,s=H*HOUSE*SMALL*.47;if(Array.isArray(p)&&p.every(Number.isFinite)){hut.x=p[0]*innerWidth;hut.y=p[1]*innerHeight}else{hut.x=left()?wall()+10+s:innerWidth-10-s;hut.y=lowest()-2}}
 const bounds=()=>({a:wall()?wall()-H*.3:H*.34,b:innerWidth-H*.36,c:Math.min(ceiling(),lowest()-H*.2),d:lowest()})
 /** 본문 양옆 여백. 스크롤해도 글이 지나가지 않아 여기서 쉬고 뜁니다. */
 function lanes(){
  if(sides&&now()-sidesAt<900)return sides;let L=innerWidth,R=0;for(const e of document.querySelectorAll('#main :is(h1,h2,h3,p,li,pre,td,blockquote,figcaption,dd)')){if(e.closest('.onpage'))continue;const r=e.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)continue;L=Math.min(L,r.left);R=Math.max(R,r.right)}
  const b=bounds(),half=H*.34;if(L>R){L=innerWidth*.3;R=innerWidth*.7}const l=[b.a,Math.max(b.a,L-half)],r=[Math.min(b.b,R+half),b.b];sidesAt=now();return sides={l,r}
 }
 // 양쪽 여백이 고양이보다 좁은 화면입니다. 집에 더 자주, 더 오래 머뭅니다.
 const tight=()=>{const {l,r}=lanes();return Math.max(l[1]-l[0],r[1]-r[0])<H*.5},nextTrip=()=>now()+(tight()?rand(3e4,6e4):rand(6e4,13e4))
 const laneAt=px=>{const {l,r}=lanes(),m=H*.14;return px<=l[1]+m?'l':px>=r[0]-m?'r':''}
 const blocked=(px,py)=>{if(!housed())return false;const e=den(SMALL);return Math.abs(px-e.cx)<e.s*.42&&py>e.top+H*.3&&py<e.g+H*.9}
 /** 여백에서 덜 가리는 자리를 고릅니다. 여백이 모자라면 글이 없는 빈 곳도 봅니다. near면 가까운 쪽을 우선합니다. */
 function sideSpot(near){
  const {l,r}=lanes(),b=bounds(),phone=kind()==='small',top=phone?Math.max(b.c,b.d-H*1.6):b.c,list=[]
  for(let i=0;i<30;i++){const open=i>13,px=rand(...(open?[b.a,b.b]:i%2?r:l)),py=clamp(phone||open?rand(top,b.d):y+rand(near?-1.2:-3,near?1.2:3)*H,top,b.d),hide=cover(px,py);if(open&&hide)continue;list.push({px,py,hide,d:Math.hypot(px-x,py-y),c:hide*1.6+(open?1.5:0)+(blocked(px,py)?12:0)+Math.hypot(px-x,(py-y)*.5)/H*(near?.8:.36)+Math.random()*2})}
  return list.sort((a,b)=>a.c-b.c)[0]
 }
 const inside=(px,py)=>{const b=bounds();return [clamp(px,Math.min(b.a,b.b),b.b),clamp(py,b.c,b.d)]}
 const start0=()=>{const d=den(),s=d.cx>innerWidth/2?-1:1;return inside(d.cx+s*(housed()?H*1.02:-H*.35),d.g+2)}
 const ours=n=>box.contains(n)||menu.contains(n)||house.contains(n)||front.contains(n)||n===shade||n===air||n===mew
 /** 그 자리에 서면 무엇을 가리는지. 누를 것은 크게, 글은 조금 셉니다. */
 function cover(px,py){let c=0;for(const [a,b] of [[0,-.06],[-.24,-.2],[.24,-.2],[0,-.45],[-.24,-.8],[.24,-.8]]){const e=document.elementsFromPoint(clamp(px+a*H,1,innerWidth-2),clamp(py+b*H,1,innerHeight-2)).find(n=>!ours(n));if(!e)continue;if(e.closest('a,button,input,select,textarea,video,canvas,iframe,summary,[role=button]'))c+=3;else if(e.closest('p,li,h1,h2,h3,h4,td,pre,code,blockquote'))c+=1}return c}
 /** 올라설 수 있는 카드와 그림의 윗변 */
 function ledges(){
  const out=[],b=bounds();for(const e of document.querySelectorAll('#main :is(article,section,figure,img,aside,table,pre,div,a,button,details,canvas,video)')){
   const r=e.getBoundingClientRect();if(r.width<H*1.4||r.height<48||r.top<b.c||r.top>b.d-H*.45||r.left<b.a-H*.4||r.right>innerWidth+4||r.width>innerWidth*.9)continue
   if(!/^(IMG|CANVAS|VIDEO|TABLE|PRE)$/.test(e.tagName)){const s=getComputedStyle(e);if(/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(s.backgroundColor)&&s.backgroundImage==='none'&&s.boxShadow==='none'&&parseFloat(s.borderTopWidth)<1)continue}
   if(out.some(o=>Math.abs(o.r.top-r.top)<10&&Math.abs(o.r.left-r.left)<40))continue;out.push({e,r});if(out.length>15)break
  }return out
 }

 function layout(){
  H=SIZES[kind()][S.settings.petSize]||SIZES[kind()].m;const tall=slot?46:H,px=Math.round(tall*VIEW),dpr=Math.max(1,devicePixelRatio||1)
  // 한 단계 크게 그려 줄이면 윤곽과 수염처럼 가는 선이 또렷해집니다.
  ratio=clamp([dpr<1.5?2:dpr*1.34,dpr<1.5?1.5:dpr,Math.max(1,dpr*.75),1][tier],1,Math.max(1,1180/px));FOOT=pet?.ground??.18
  const key=px+'/'+ratio+!!pet;if(key!==drawn){drawn=key;box.style.setProperty('--pet',tall+'px');box.style.setProperty('--foot',FOOT);canvas.style.width=canvas.style.height=still.style.width=still.style.height=px+'px';pet?.resize(px,ratio)}
  const s=H*HOUSE;for(const n of [house,front])n.style.width=n.style.height=s+'px';shade.style.width=s+'px';shade.style.height=s*.2+'px';if(!hut.hold&&!hut.fall)hutRest();sides=null
  shade.hidden=house.hidden=!housed()||document.body.classList.contains('gate-open');fx?.resize(Math.round(H*5),Math.round(H*4.2),Math.min(2,dpr))
  document.documentElement.style.setProperty('--pet-room','12px');putHut()
 }
 function put(){
  front.hidden=house.hidden||!(mode==='home'&&(!fly||fly.t/fly.T>.55)||fly?.leaving&&fly.t/fly.T<.22)
  if(slot){canvas.style.transform=still.style.transform='';return}
  const w=H*VIEW,g=1-FOOT,dpr=devicePixelRatio||1,snap=v=>go||fly||fall||drag?v:Math.round(v*dpr)/dpr
  box.style.transform=`translate3d(${snap(x-w/2).toFixed(2)}px,${snap(y-z-w*g).toFixed(2)}px,0) rotate(${mode==='home'&&!fly?hut.r.toFixed(4):0}rad) scale(${scale.toFixed(3)})`
  if(!mew.hidden){const s=x>innerWidth-160?-1:1;mew.style.transform=`translate3d(${(x+s*H*.30).toFixed(1)}px,${Math.max(8,y-z-H*scale*1.12).toFixed(1)}px,0) translateX(${s<0?-100:0}%)`}
 }
 /** 머리 위의 짧은 소리 글자. 화면 낭독기에는 읽히지 않습니다. */
 const cry=(list,ms=900,always)=>{if(slot||motionless()||!always&&now()-spoken<2600)return;spoken=now();mew.textContent=list[Math.random()*list.length|0];mew.hidden=false;mewUntil=now()+ms;mew.animate?.([{opacity:0,scale:.6},{opacity:1,scale:1.08,offset:.18},{opacity:1,scale:1,offset:.3},{opacity:1,offset:.8},{opacity:0,scale:.96}],{duration:ms,easing:'ease-out',fill:'forwards'})}
 const crown=()=>{if(!pet||slot)return [x,y-z-H*scale];const [a,b]=pet.head(),w=H*VIEW;return [x+(a-.5)*w*scale,y-z+(b-1+FOOT)*w*scale]}

 /* ── 이동 ── */
 const calmDown=()=>{go=null;fly=null;fall=null;slide=null;perch=null;z=0}
 function haltWalk(){if(!go)return;go=null;act().halt()}
 function walkTo(X,Y,gait='walk',done){[X,Y]=perch?[X,Y]:inside(X,Y);const dx=X-x,dy=Y-y;if(Math.hypot(dx,dy)<8){done?.();return}go={X,Y,gait,v:0,wait:gait==='dash'?.18:.1,done};act().play(gait,{head:Math.atan2(dx,dy)})}
 function jumpTo(X,Y,{pre='crouch',h,done,on=null,den:home=false,leaving=false,name:n}={}){
  const d=Math.hypot(X-x,Y-y),T=clamp(.40+d/(H*8)+Math.max(0,Y-y)/(H*14),.42,1),wait=pre==='pounce'?1.15:pre?.24:0
  go=null;perch=null;slide=null;fly={x,y,X,Y,t:0,T,wait,h:h??clamp(H*.34+d*.18+Math.max(0,y-Y)*.12,H*.34,H*1.2),done,on,den:home,leaving,from:scale}
  const extra={head:Math.abs(X-x)<H*.15?0:Math.atan2(X-x,(Y-y)*.3),air:T,dir:X<x?-1:1};act().play(pre||n||'leap',extra)
 }
 function arrive(){const g=go;go=null;if(g.gait==='dash'&&g.v>H*.5){act().s.dir=g.X<x?-1:1;act().play('skid',{dir:Math.sin(act().s.head||0)<0?-1:1})}else act().halt();g.done?.()}
 /** 바닥 위로 무엇이 떨어졌을 때 가까운 카드를 살짝 흔듭니다. */
 function quake(power,qx=x,qy=y){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const e=document.elementsFromPoint(clamp(qx,1,innerWidth-2),clamp(qy-4,1,innerHeight-2)).find(n=>!ours(n)&&n.closest('#main')),c=e?.closest('article,figure,section,li,a,button,p,h1,h2,h3,table,div')
  if(c&&c.offsetHeight<innerHeight*.9)c.animate?.([{translate:'0 0'},{translate:`0 ${3.5*power}px`},{translate:`0 ${-1.8*power}px`},{translate:`0 ${.8*power}px`},{translate:'0 0'}],{duration:340,easing:'ease-out'})
 }
 const wiggle=(p=1)=>{hut.qv-=1.7*p;hut.rv+=(Math.random()<.5?-1:1)*.5*p}
 const keepPlace=()=>S.save({petPos:[+(x/innerWidth).toFixed(4),+(y/innerHeight).toFixed(4)],petHome:mode==='home'})
 function rest(n,ms){restUntil=now()+ms;force(n)}
 function touchdown(power,next){x=Math.round(x);z=0;freeze=.055;fx?.thud(x,y,H,power);quake(power);if(power>.8)cry(['쿵!'],700,true);act().play(next,{power,dir:act().s.dir});nextAct=now()+3200}

 /* ── 집 ── */
 function enterHome({pre='crouch',quiet=false,guest:g=false}={}){
  if(!S.settings.petHouse)return;const d=den();mode='home';guest=g;guestUntil=now()+(tight()?rand(45e3,9e4):rand(2e4,45e3));wasHome='';parked=false;act().after='nestle';hit.setAttribute('aria-label','바이브냥 집에서 꺼내기');S.save({petHome:!g})
  if(motionless()||quiet){calmDown();x=d.x;y=d.y;scale=INSIDE;settle('nestle');return}
  jumpTo(d.x,d.y,{pre,den:true,h:H*.42,done(){wiggle();fx?.puff(x,y-H*.05,H*.8,0,4);act().play('nestle');nextAct=now()+rand(2500,5000);if(Math.random()<.6){const [a,b]=crown();fx?.hearts(a,b,H,2)}}})
 }
 function leaveHome(done,to){
  if(mode!=='home'){done?.();return}mode='free';guest=false;nextVisit=nextTrip();act().after=null;hit.setAttribute('aria-label','바이브냥에게 질문');S.save({petHome:false})
  const [X,Y]=to||start0();if(motionless()){calmDown();x=X;y=Y;scale=1;settle('idle');done?.();return}
  asleep=false;wiggle(.7);jumpTo(X,Y,{h:H*.5,leaving:true,done(){keepPlace();plays=0;nextAct=now()+1500;done?.()}})
 }
 function goHome({guest:g=false,gait='dash'}={}){
  if(mode==='home'||!S.settings.petHouse)return;calmDown();const d=den(SMALL),near=d.cx+(d.cx>innerWidth/2?-1:1)*H*.95,into=()=>{if(!drag&&!hut.hold&&mode==='free'&&!go&&!fly)enterHome({guest:g})}
  Math.hypot(near-x,d.g-y)<H*1.6||motionless()?enterHome({guest:g}):travel(near,d.g+2,gait,()=>gait==='dash'?setTimeout(into,620):into())
 }
 /** 멀리 갈 때는 글 위를 가로지르지 않고 화면 아래쪽으로 돌아갑니다. */
 function travel(X,Y,gait,done){
  [X,Y]=inside(X,Y);const low=lowest();if(Math.abs(X-x)<H*2.4||Math.max(y,Y)>low-H*.5&&Math.min(y,Y)>low-H*.7){walkTo(X,Y,gait,done);return}
  const last=()=>Y<low-H*.5?walkTo(X,Y,gait==='dash'?'trot':gait,done):done?.(),over=()=>walkTo(X,Y<low-H*.5?low:Y,gait==='walk'?'trot':gait,last);y<low-H*.5?walkTo(x,low,'trot',over):over()
 }
 /** 멈춘 채로 자세만 갖춥니다. */
 function settle(n){if(!pet){ghost.name=n;return}const m=pet.motion;m.still=false;m.play(n);for(let i=0;i<70;i++)m.advance(1/60);m.still=motionless()}

 /* ── 집 끌기: 매달려 흔들리고, 놓으면 쿵 내려앉아 출렁입니다 ── */
 const inHut=()=>mode==='home'&&!fly
 function putHut(){
  if(house.hidden)return;const {s,cx,g}=den(hut.k),sx=hut.k*(1-hut.q*.5),sy=hut.k*(1+hut.q),t=`translate3d(${(cx-s/2).toFixed(2)}px,${(g-hut.z-s*.95).toFixed(2)}px,0) rotate(${hut.r.toFixed(4)}rad) scale(${sx.toFixed(4)},${sy.toFixed(4)})`,far=clamp(hut.z/s*2.2,0,1)
  house.style.transform=front.style.transform=t;shade.style.transform=`translate3d(${(cx-s/2).toFixed(2)}px,${(g-s*.115).toFixed(2)}px,0) scale(${(hut.k*(1-.28*far)*(1-hut.q*.4)).toFixed(4)})`;shade.style.opacity=(1-.55*far).toFixed(3)
 }
 const flicker=()=>house.children[1].animate?.([{opacity:1},{opacity:0},{opacity:.9},{opacity:.1},{opacity:.7},{opacity:0}],{duration:520})
 function moveHut(dt){
  if(house.hidden)return false;const roomy=mode==='home'||drag||fly?.den,want=hut.over?1.07:roomy?1:hut.hold?.74:SMALL
  if(motionless()){hut.k=want;hut.r=hut.q=hut.rv=hut.qv=hut.kv=0;if(hut.hold)carry(0);else hut.z=0;putHut();return !!hut.hold}
  for(let n=Math.max(1,Math.ceil(dt*120)),h=dt/n,i=0;i<n&&dt;i++){hut.kv+=(210*(want-hut.k)-17*hut.kv)*h;hut.k+=hut.kv*h;const K=hut.hold?[46,3.6]:[150,8.5];hut.rv+=(-K[0]*hut.r-K[1]*hut.rv)*h;hut.r=clamp(hut.r+hut.rv*h,-.62,.62);hut.qv+=(-330*hut.q-11.5*hut.qv)*h;hut.q=clamp(hut.q+hut.qv*h,-.30,.20)}
  if(hut.hold)carry(dt);else if(hut.fall)dropping(dt)
  // 안에서 자면 숨에 맞춰 지붕이 살짝 오르내립니다.
  const doze=inHut()&&name()==='nestdoze';if(doze)hut.q+=Math.sin(act().s.breath*.8||0)*.0009
  house.classList.toggle('lit',hut.over||inHut()&&!doze);putHut()
  return !!(hut.hold||hut.fall||Math.abs(want-hut.k)>.002||Math.abs(hut.kv)>.01||Math.abs(hut.r)>.002||Math.abs(hut.rv)>.01||Math.abs(hut.q)>.002||Math.abs(hut.qv)>.02)
 }
 function grabHut(e){
  const {s,cx,g}=den(hut.k);closeTip();hut.fall=null;hut.hold={gx:(e.clientX-cx)/(s*hut.k),gy:(e.clientY-(g-hut.z))/(s*hut.k),px:e.clientX,py:e.clientY,vx:0,vy:0,ov:0,t:now(),since:now(),next:now()+900};hut.x=cx;hut.y=g;hut.qv+=2.4;house.classList.add('held')
  if(motionless())return;if(inHut()){act().play('nestsway');cry(['냥?!','지진이다냥!','어어어…'],1000,true)}
  else if(mode==='free'&&!parked&&!slot&&!fly&&!fall&&!drag){go=null;perch=null;asleep=false;hut.follow=true;act().queue=null;act().play('surprise');chaseAt=now()+620;cry(['내 집!','어디 가냥!','냥?!'],1000,true)}
 }
 function carry(dt){
  const h=hut.hold,{s}=den(1),u=ease(Math.min(1,(now()-h.since)/170)),k=s*hut.k;if(now()-h.t>60){h.vx*=Math.exp(-9*dt);h.vy*=Math.exp(-9*dt)}
  if(dt){hut.rv-=clamp((h.vx-h.ov)/H,-3,3)*.34;h.ov=h.vx;hut.qv+=clamp(-h.vy/H,-6,6)*dt*3.2}
  const c=Math.cos(hut.r),n=Math.sin(hut.r),X=h.px-(h.gx*c-h.gy*n)*k,Y=h.py-(h.gx*n+h.gy*c)*k;hut.x=clamp(X,k*.3,innerWidth-k*.3);hut.y=clamp(Y+k*.15*u,k*.8,lowest()-2);hut.z=Math.max(0,hut.y-Y)
  if(dt&&inHut()&&now()>h.next){h.next=now()+rand(1500,2800);cry(['멀미난다냥…','어디 가냥?','꽉 잡았다냥!','우와아'],1100)}
 }
 function dropHut(){
  const h=hut.hold;hut.hold=null;house.classList.remove('held');const s=H*HOUSE*hut.k,quick=now()-h.t<90&&!motionless(),X=clamp(hut.x+(quick?h.vx*.10:0),s*.47+6,innerWidth-s*.47-6),Y=clamp(hut.y+(quick?h.vy*.07:0),ceiling()-H*1.02+s*.86,lowest()-2)
  S.save({petHomePos:[+(X/innerWidth).toFixed(4),+(Y/innerHeight).toFixed(4)],petSide:X<innerWidth/2?'left':'right'});seen=place()
  if(motionless()){hut.x=X;hut.y=Y;hut.z=0;moveHut(0);return}hut.fall={t:0,x:hut.x,y:hut.y,X,Y,z:hut.z,top:Math.max(hut.z+s*.06,s*.20),dir:h.vx<0?-1:1,push:quick?Math.min(1,Math.abs(h.vx)/(H*9)):0}
 }
 function dropping(dt){
  const f=hut.fall;f.t+=dt;if(f.hop){const u=clamp(f.t/f.T,0,1);hut.z=f.h*4*u*(1-u);if(u===1){hut.fall=null;hut.z=0;hut.qv-=2.4;fxHut=now()+900;fx?.puff(hut.x,hut.y,H,0,4)}return}
  const up=.13,hang=.05,down=.13,v=f.t,u=Math.min(1,v/(up+hang+down));hut.x=f.x+(f.X-f.x)*ease(u);hut.y=f.y+(f.Y-f.y)*ease(u);hut.z=v<up?f.z+(f.top-f.z)*ease(v/up):v<up+hang?f.top:f.top*(1-((v-up-hang)/down)**2.1);if(u<1)return
  const s=H*HOUSE*hut.k;hut.x=f.X;hut.y=f.Y;hut.z=0;hut.q=-.20;hut.qv=0;hut.rv+=f.dir*(1.3+1.8*f.push);freeze=.045;fxHut=now()+1300;fx?.thud(hut.x,hut.y,s*.72,1);quake(1.1,hut.x,hut.y);flicker();hut.fall={hop:1,t:-.05,T:.21,h:s*.055}
  if(inHut()){act().play('nestbump');cry(['쿵!','아이쿠!'],800,true);nextAct=now()+3500;return}
  // 고양이 위에 내려놓으면 그대로 집 안에 들어갑니다.
  if(mode==='free'&&!drag&&!fly&&!fall&&!slot&&!parked&&Math.abs(x-hut.x)<s*.32&&y>hut.y-s*.55&&y<hut.y+H*.25){enterHome({quiet:true,guest:true});act().play('nestbump');cry(['냥?!'],900,true);nextAct=now()+3500;return}
  if(hut.follow){hut.follow=false;go=null;nextAct=now()+700;plays=1;if(Math.random()<.6){plays=0;nextVisit=0}else if(mode==='free'&&!drag&&!fly&&!fall)act().play('happy')}
 }
 /** 집이 들려 가면 바깥에 있던 고양이가 쫓아갑니다. */
 function chaseHut(t){
  if(!hut.hold||!hut.follow||mode!=='free'||drag||fly||fall||slot||parked||motionless())return;const side=x<hut.x?-1:1,X=hut.x+side*H*.95,Y=clamp(hut.y,ceiling(),lowest()),d=Math.hypot(X-x,Y-y);aim(hut.x,hut.y-hut.z-H*.4,1)
  if(go?.chase){[go.X,go.Y]=inside(X,Y)}else if(t>chaseAt&&d>H*.9&&!/^(surprise|skid)$/.test(name())){walkTo(X,Y,d>H*4?'dash':'trot');if(go)go.chase=true;chaseAt=t+500}
 }

 /* ── 채팅창 옆에 서기 ── */
 function besidePanel(){
  const p=document.getElementById('chat');if(!p||p.hidden)return null;const r=p.getBoundingClientRect(),room=H*1.05,low=lowest();if(r.left-wall()>room)return inside(r.left-H*.52,low);if(innerWidth-r.right>room)return inside(r.right+H*.52,low);return r.top>room+20?[clamp(r.left+r.width/2,H*.5,innerWidth-H*.5),r.top+3]:inside(r.left<innerWidth/2?innerWidth-H*.5:H*.5,low)
 }
 function chatChanged(open){
  if(slot)return
  if(open){parked=true;const to=besidePanel();if(!to)return;if(motionless()){if(mode==='home'){const g=guest;leaveHome(null,to);wasHome=g?'guest':'user'}calmDown();[x,y]=to;put();return}
   if(mode==='home'){const g=guest;leaveHome(null,to);wasHome=g?'guest':'user'}else moveBeside(to)}
  else{parked=false;if(wasHome){const g=wasHome==='guest';wasHome='';goHome({guest:g})}else{keepPlace();nextAct=now()+rand(1500,3000)}}
 }
 function moveBeside(to){const d=Math.hypot(to[0]-x,to[1]-y);if(d<30||drag||fly||fall)return;if(d>H*2.2||Math.abs(to[1]-y)>H*.8)jumpTo(...to,{h:clamp(d*.25,H*.4,H*1.1)});else walkTo(...to,'trot')}

 /* ── 스스로 움직이기 ── */
 const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')||!!String(getSelection()||'')||modal.open||!!document.fullscreenElement
 const idleNow=()=>!motionless()&&!slot&&menu.hidden&&!drag&&!fly&&!fall&&!go&&!slide&&(name()==='idle'||act().resting&&!asleep)
 const jumped=()=>{nextJump=now()+rand(2e4,45e3)},canJump=()=>now()>nextJump
 const rested=()=>{nextAct=now()+300;keepPlace()}
 /** 지금보다 덜 가리는 자리가 있을 때만 비켜섭니다. */
 function goSide(gait='trot'){const t=sideSpot(true);if(t.hide>=cover(x,y)||t.d<H*.4)return false;perch=null;walkTo(t.px,t.py,gait,rested);return true}
 /** 여백 안에서 좌우로 낮게 폴짝 넘습니다. 여백이 좁으면 하지 않습니다. */
 function sideHop(){
  const k=laneAt(x);if(!k||perch||!canJump())return false;const [a,b]=lanes()[k],X=clamp(x+(x-a>b-x?-1:1)*rand(.8,1.7)*H,a,b),[,Y]=inside(X,y+rand(-.3,.3)*H);if(Math.abs(X-x)<H*.55||blocked(X,Y))return false
  jumped();jumpTo(X,Y,{pre:Math.random()<.4?'pounce':'crouch',h:H*rand(.26,.42),done:rested});return true
 }
 function wander(){
  if(Math.random()<.5&&sideHop())return true
  // 대부분 여백에 머물고, 글이 없는 빈 곳이 있으면 가끔 나가 봅니다.
  let t=sideSpot(false);if(Math.random()<.28&&kind()!=='small'){for(let i=0;i<8;i++){const [px,py]=inside(x+rand(-5,5)*H,y+rand(-2,2)*H);if(cover(px,py)===0&&!blocked(px,py)&&Math.hypot(px-x,py-y)>H*.8){t={px,py,d:Math.hypot(px-x,py-y)};break}}}
  if(t.d<H*.5)return false;const r=Math.random()
  const gait=Math.abs(t.px-x)>H*2.4?(r<.4?'dash':'trot'):r<.24?'trot':r<.42?'sneak':'walk'
  // 가다가 멈춰 두리번거리고 다시 갑니다.
  if(gait==='walk'&&t.d>H*1.4&&Math.random()<.45){const k=rand(.35,.65);walkTo(x+(t.px-x)*k,y+(t.py-y)*k,gait,()=>{act().queue=['lookaround','scout','glance','tilt'][Math.random()*4|0];nextAct=0})}else travel(t.px,t.py,gait,rested)
  return true
 }
 /** 카드 윗변에서도 글을 가리지 않는 끝자리만 씁니다. */
 function climb(any){
  const {l,r:right}=lanes(),all=[];for(const o of ledges()){if(o.e===perch?.e)continue;for(const s of [l,right]){const a=Math.max(o.r.left+H*.2,s[0]-H*.2),b=Math.min(o.r.right-H*.2,s[1]+H*.2);if(a>b&&!any)continue;const X=a>b?rand(o.r.left+H*.35,o.r.right-H*.35):rand(a,b);if((any||cover(X,o.r.top)<=1)&&Math.hypot(X-x,o.r.top-y)<H*(any?9:3.2))all.push({e:o.e,X,Y:o.r.top+2})}}
  if(!all.length)return false;const {e,X,Y}=all[Math.random()*all.length|0];jumped();jumpTo(X,Y,{pre:Math.random()<.35?'pounce':'crouch',on:{e},done(){nextAct=now()+rand(700,1800)}});return true
 }
 function strollLedge(){const r=perch.e.getBoundingClientRect(),m=H*.35;for(let i=0;i<5;i++){const X=rand(r.left+m,r.right-m);if(Math.abs(X-x)<H*.4||cover(X,y)>1)continue;walkTo(X,y,Math.random()<.3?'sneak':'walk',()=>{nextAct=now()+rand(900,2600)});return true}return false}
 const visit=()=>goHome({guest:true,gait:Math.abs(x-hut.x)>H*5||Math.random()<.35?'dash':'trot'})
 function decide(t){
  if(hut.hold||hut.fall)return
  if(parked){if(t-besideAt>400){besideAt=t;const to=besidePanel();if(to)moveBeside(to)}if(t>nextAct&&name()==='idle'&&!go&&!fly){nextAct=t+rand(4500,9000);act().request(pick(SOFT))}return}
  if(mode==='home'){
   // 스스로 들어온 때에는 놀다가 나옵니다. 사용자가 넣은 때에는 꺼낼 때까지 있습니다.
   if(guest&&t>guestUntil&&t-active<6e4&&/^(nestle|idle)$/.test(name())){leaveHome();return}
   if(t>nextAct&&(name()==='nestle'||name()==='idle')){nextAct=t+rand(5200,12000);if(t-active>9e4)act().play('nestdoze');else act().play(pick(NEST))}return
  }
  if(t-active>15e4&&!asleep&&!perch){if(S.settings.petHouse&&S.settings.walk&&name()==='idle'){visit();return}if(name()==='idle'||act().resting){asleep=true;force('sleep');return}}
  if(asleep)return
  const roam=S.settings.walk&&!document.body.classList.contains('gate-open')
  // 스크롤해서 글이 발밑으로 들어오면 여백으로 비켜섭니다.
  if(hurry&&t-scrolled>220&&t>placedUntil){hurry=false;if(roam&&!typing()&&cover(x,y)>0&&goSide())return}
  if(t<nextAct)return
  if(typing()){nextAct=t+rand(4e3,8e3);if(name()==='idle')act().play(Math.random()<.4?'sit':pick(SOFT));restUntil=t+9e3;return}
  if(act().resting){if(t<restUntil)return;act().play(['stretch','yawn','shake','idle'][Math.random()*4|0]);nextAct=t+rand(2500,4200);return}
  // 하던 동작을 끊지 않고, 끝나면 잠깐 숨을 고른 뒤 다음을 고릅니다.
  if(name()!=='idle'){gap=0;return}
  if(!gap)gap=t+rand(200,1500);if(t<gap)return
  gap=0;if(bug){chaseBug();return}
  // 한 번 움직이면 제자리 동작을 한두 가지 한 뒤에 다시 나섭니다.
  const r=Math.random(),lane=laneAt(x)
  if(roam&&t>placedUntil){
   if(!perch&&cover(x,y)>0&&goSide(r<.5?'walk':'trot'))return
   if(plays<=0){plays=1+Math.round(Math.random()*1.6);if(S.settings.petHouse&&t>nextVisit){visit();return}if(perch&&r<.5&&strollLedge()||r<.3&&canJump()&&climb()||wander())return}
  }
  plays--;if(r>.88){rest(pick(REST),rand(5e3,11e3));nextAct=restUntil;return}
  const n=pick(PLAY,v=>!JUMPY.test(v)||lane&&canJump());if(JUMPY.test(n))jumped();act().play(n);nextAct=0
  if(roam&&t>nextBug&&!perch&&lane){nextBug=t+rand(8e4,16e4);bug={x:x+H*1.1*(Math.random()<.5?-1:1),y:y-H*1.3,t:0,life:rand(11,16),a:Math.random()*6}}
 }
 /* 나비: 쳐다보고, 쫓고, 뛰어들고, 놓칩니다 */
 function chaseBug(){const d=bug.x-x;if(bug.t<2){act().play('lookaround',{seed:d>0?.9:.1});nextAct=now()+1500}else if(Math.abs(d)>H*.9){const s=lanes()[laneAt(x)]||[x-H,x+H];walkTo(clamp(bug.x-Math.sign(d)*H*.4,...s),y+rand(-.5,.5)*H,'trot',()=>{nextAct=now()+200})}else if(canJump()){jumped();const s=lanes()[laneAt(x)]||[x-H,x+H];jumpTo(clamp(x+d*.7,...s),y,{pre:Math.random()<.5?'pounce':'crouch',h:H*.62,done(){nextAct=now()+900;if(bug)bug.push=1}})}else{act().play('swat',{aim:d});nextAct=now()+1300}}
 function flyBug(dt){if(!bug)return;bug.t+=dt;const gone=bug.t>bug.life,a=bug.t+bug.a,k=gone?3:1;if(bug.push){bug.push=0;bug.v=-H*1.7}bug.v=(bug.v||0)*Math.exp(-2.5*dt);const tx=x+Math.sin(a*.8)*H*1.25,ty=gone?-H:y-H*(1.05+.35*Math.sin(a*1.7));bug.x+=((tx-bug.x)*.9+Math.sin(a*5.1)*H*.35)*dt*(gone?.4:1);bug.y+=((ty-bug.y)*1.4*k+Math.cos(a*6.3)*H*.4+bug.v)*dt;if(bug.t>bug.life+2.4)bug=null}

 /* ── 동작에 맞춰 나오는 효과 ── */
 let was='idle',wasT=0
 function effects(){
  const m=act(),n=m.name,t=m.t;if(n!==was||t<wasT){was=n;wasT=0}
  const at=v=>wasT<v&&t>=v||v===0&&wasT===0,every=(d,o=0)=>Math.floor((t-o)/d)!==Math.floor((wasT-o)/d)&&t>o
  if(fx&&!slot){
   const [a,b]=crown(),dir=Math.sin(m.s.head||0)<0?-1:1,k=H*scale
   if(n==='flail'||n==='cling'||n==='wriggle'){if(every(.24))fx.sweat(a,b,k)}
   else if(n==='nestsway'){if(every(.5,.3))fx.sweat(a,b,k)}
   else if(n==='nestbump'){if(every(.24,.35)&&t<1.3)fx.add('star',a+k*.30*Math.cos(t*7),b+k*.04+k*.06*Math.sin(t*7),{r:k*.045,life:.45,spin:4,tone:'star'})}
   else if(n==='swipe'){if(at(.05))fx.anger(a,b,k);if(every(.217,.1))fx.hit(a+k*rand(-.16,.16),b-k*.02,k*.6)}
   else if(n==='airrun'){if(every(.3))fx.wind(x,y-z,k,m.s.swing>0?1:-1)}
   else if(n==='sulk'||n==='glare'){if(at(.2))fx.anger(a,b,k)}
   else if(n==='whirl'||n==='dizzy'){if(every(.22))fx.add('star',a+k*.34*Math.cos(t*7),b-k*.02+k*.08*Math.sin(t*7),{r:k*.05,life:.5,spin:4,tone:'star'})}
   else if(n==='land'){if(at(0))fx.puff(x,y,k,0,6)}
   else if(n==='skid'){if(every(.06)&&t<.7)fx.puff(x+dir*k*.12,y,k,-dir,2)}
   else if(n==='dash'){if(every(.09))fx.puff(x-dir*k*.15,y,k,dir,2);if(every(.12))fx.wind(x,y,k,dir)}
   else if(n==='trot'){if(every(.34))fx.puff(x-dir*k*.08,y,k*.7,dir,1)}
   else if(n==='heart'){if(at(1.1))fx.hearts(a,b+k*.3,k,5)}
   else if(n==='adore'||n==='purr'){if(every(.55,.2))fx.hearts(a,b,k,1)}
   else if(n==='knead'){if(every(1.1,.6))fx.hearts(a,b,k,1)}
   else if(n==='dance'||n==='play'){if(every(n==='dance'?.42:.6,.3))fx.notes(a,b,k)}
   else if(n==='sleep'){if(every(1.7,2.2))fx.zed(a,b+k*.05,k)}
   else if(n==='nestdoze'){if(every(1.7,1.8)&&t<8)fx.zed(a,b+k*.05,k)}
   else if(n==='surprise'){if(at(.05))fx.bang(a,b,k)}
   else if(n==='think'||n==='search'){if(at(.35))fx.ask(a,b,k)}
   else if(n==='happy'){if(at(.2))fx.sparkle(a,b,k,6)}
   else if(n==='sneeze'){if(at(.97)){fx.breath(a+k*.02,b+k*.42,k);cry(['엣취!'],800,true)}}
   else if(n==='swat'){if(at(.32)||at(.6))fx.hit(x+(m.s.aim>=0?1:-1)*k*.36,y-z-k*.52,k)}
   else if(n==='punch'){if(t<1.8&&every(.18,.34))fx.hit(x+(m.s.seed>.5?1:-1)*k*rand(.26,.36),y-z-k*rand(.44,.56),k*.7);if(at(1.95))fx.hit(x+(m.s.seed>.5?1:-1)*k*.36,y-z-k*.66,k*1.3)}
   else if(n==='tailchase'){if(every(.16,.2)&&t<2.4)fx.puff(x,y,k*.7,0,2)}
   else if(n==='spinjump'){if(at(.8))fx.puff(x,y,k,0,6);if(at(.45))fx.sparkle(a,b,k,4)}
   else if(n==='backflip'){if(at(.93)){fx.puff(x,y,k,0,8);fx.sparkle(a,b,k,6)}}
   else if(n==='jump'||n==='hop'){if(at(.72))fx.puff(x,y,k*.8,0,4)}
   else if(n==='dustoff'||n==='shake'){if(every(.2,.2)&&t<1.4)fx.breath(x+k*rand(-.2,.2),y-k*rand(.1,.5),k)}
   else if(n==='trip'){if(at(.36)){fx.thud(x,y,H,.45);cry(['꽈당'],800,true)}}
   else if(n==='wave'||n==='nestwave'){if(at(.35))cry(['냥!','야옹'],1000)}
   else if(n==='yawn'||n==='nestyawn'){if(at(.9))cry(['하암…'],1300)}
   else if(n==='sad'){if(at(.5))fx.sweat(a,b,k)}
   else if(n==='surprise'&&at(.3))fx.bang(a,b,k)
  }
  wasT=Math.max(t,1e-6)
 }

 /* ── 한 장면 ── */
 function tick(t){
  raf=0;if(box.hidden||document.visibilityState!=='visible')return
  const raw=(t-last)/1000;let dt=Math.min(.1,raw);last=t;acc+=dt
  const n=name(),busy=drag||go||fly||fall||slide||bug||hut.hold||hut.fall||hut.live||fx?.count()||stroke>0||!/^(idle|glance|sit|loaf|lie|lounge|sleep|nestle|nestdoze)$/.test(n),fps=asleep&&!busy?24:busy||slot?60:30
  if(acc<1/fps-.004){raf=requestAnimationFrame(tick);return}
  const step=Math.min(.1,acc);acc=0;pace(raw,busy)
  dt=freeze>0?0:step;if(freeze>0)freeze-=step
  let moved=0;chaseHut(t);const swinging=moveHut(dt)
  if(motionless()&&!drag&&!hut.hold){if(fly){x=fly.X;y=fly.Y;if(fly.den)scale=INSIDE}if(fly||go||fall){calmDown();if(!fly)go=null}z=0}
  if(drag)hold(dt);else{pend.a+=(0-pend.a)*Math.min(1,step*14)}
  // 걷던 카드가 화면 밖으로 나가면 뛰어내립니다.
  if(go&&perch){const r=perch.e.getBoundingClientRect(),b=bounds();if(!perch.e.isConnected||!r.width||r.top<b.c-H*.5||r.top>b.d){go=null;follow(t)}else go.Y=y=r.top+2}
  if(go&&dt){
   go.wait-=dt
   const dx=go.X-x,dy=go.Y-y,d=Math.hypot(dx,dy),top=SPEED[go.gait]*H
   if(go.wait<=0){go.v+=(Math.min(top,Math.max(top*.3,d*2.4))-go.v)*Math.min(1,dt*(go.gait==='dash'?9:6));const s=Math.min(d,go.v*dt);if(d>.4){x+=dx/d*s;y+=dy/d*s;act().s.head=Math.atan2(dx,dy)}moved=s/H;if(d-s<(go.gait==='dash'?H*.25:1))arrive()}
  }
  if(fly&&dt){
   const f=fly;if(f.wait>0)f.wait-=dt;else{
    f.t+=dt;const u=Math.min(1,f.t/f.T);if(f.on){f.Y=f.on.e.getBoundingClientRect().top+2}else if(f.den){const d=den();f.X=d.x;f.Y=d.y}
    x=f.x+(f.X-f.x)*u;y=f.y+(f.Y-f.y)*u;z=f.h*4*u*(1-u)+(f.z0||0)*(1-u);scale=f.from+((f.den?INSIDE:1)-f.from)*ease(u)
    if(u===1){fly=null;z=0;if(f.on)perch=f.on;if(f.crash)f.crash();else{act().play('land');f.done?.();if(later){const l=later;later=null;force(...l)}}}
   }
  }
  if(fall&&dt){
   // 살짝 솟았다가 멈칫, 그리고 그대로 내리꽂습니다.
   fall.t+=dt;const v=fall.t,up=.15,hang=.06,down=.125;z=v<up?fall.z+(fall.top-fall.z)*ease(v/up):v<up+hang?fall.top:fall.top*(1-((v-up-hang)/down)**2.1)
   if(v>up+hang)act().s.fall=-3;if(v>=up+hang+down){const f=fall;fall=null;act().s.fall=0;touchdown(f.power,f.end)
    act().queue=f.dizzy?'dizzy':f.end==='hero'?null:['glare','glare','dustoff','dustoff','shake','sulkless','giggle'][Math.random()*7|0].replace('sulkless','scout');keepPlace()}
  }
  if(slide&&dt){slide.v*=Math.exp(-4.2*dt);const X=x+slide.v*dt,[cx]=inside(X,y);x=cx;moved=Math.abs(slide.v*dt)/H*.2;if(Math.abs(slide.v)<H*.12||cx!==X){slide=null;keepPlace()}}
  if(perch&&!go&&!fly&&t-perchAt>120)follow(t)
  hut.live=swinging;if(inHut()&&!drag){const {s,cx,g}=den(hut.k),v=SEAT*s*hut.k*(1+hut.q);x=cx+Math.sin(hut.r)*v;y=g-hut.z-Math.cos(hut.r)*v;scale=INSIDE*hut.k}
  if(stroke>0){stroke-=step;if(name()!=='purr'&&(name()==='idle'||name()==='listen'||PLAYFUL())&&!motionless())act().play('purr');if(stroke<=0&&name()==='purr')act().play(mode==='home'?'nestle':['adore','heart','giggle'][Math.random()*3|0])}
  const m=act();m.s.swing=inHut()?hut.r:pend.a;m.s.pull=pend.pull
  if(bug)aim(bug.x,bug.y,1);flyBug(dt)
  if(pet){m.still=motionless()&&!drag;pet.frame(dt,moved,slot?0:Math.min(.32,z/H))}else{ghost.advance(motionless()?0:dt);spriteFrame()}
  // 오래 자리를 비우면 자는 자세에서 그리기를 멈춥니다. 손을 대면 다시 움직입니다.
  const away=!drag&&!fly&&!go&&(asleep&&t-active>21e4||mode==='home'&&t-active>3e5&&name()==='nestdoze'&&act().t>3&&act().t<4)
  if(!away)effects();if(!mew.hidden&&t>mewUntil)mew.hidden=true;put();paint(step)
  if(!drag&&!fly&&!fall&&!go&&!motionless()&&!slot)decide(t)
  if((motionless()&&!drag&&!hut.hold||away)&&!fx?.count()&&mew.hidden)return
  raf=requestAnimationFrame(tick)
 }
 const PLAYFUL=()=>act().resting&&!asleep||/^(glance|tilt|earflick|tailcurl|lookaround|scout|nestle|peekout)$/.test(name())
 function paint(dt){
  if(!fx)return;if(slot){air.hidden=true;return}const w=Math.round(H*5),h=Math.round(H*4.2),at=now()<fxHut?[hut.x,hut.y-H*.5]:[x,y-z],ox=Math.round(at[0]-w/2),oy=Math.round(at[1]-h*.52),far=clamp((z/H-.20)/.12,0,1)
  const extra=bug||far>0?(g,r,X,Y)=>{if(far>0){const k=clamp(1-z/H*.35,.35,1);g.setTransform(r,0,0,r*.26,(x-X)*r,(y-Y)*r);const c=g.createRadialGradient(0,0,0,0,0,H*.36*k);c.addColorStop(0,fx.tone('shade'));c.addColorStop(1,'transparent');g.globalAlpha=.34*far*k;g.fillStyle=c;g.beginPath();g.arc(0,0,H*.36*k,0,7);g.fill();g.globalAlpha=1}if(bug)fx.butterfly(g,r,X,Y,bug.x,bug.y,H*.085*Math.min(1,bug.t*2,Math.max(0,(bug.life+2.4-bug.t)*1.2)),bug.t*17,.35*Math.sin(bug.t*2))}:null
  const on=fx.draw(dt,ox,oy,extra,hut.fxed!==now()<fxHut);hut.fxed=now()<fxHut;if(air.hidden===on)air.hidden=!on;if(on)air.style.transform=`translate3d(${ox}px,${oy}px,0)`
 }
 /** 느리면 한 단계씩 낮추고, 여유가 돌아오면 다시 올립니다. 낮춘 채로 굳지 않습니다. */
 function pace(raw,busy){
  if(!pet||!busy||raw>.4)return;if(raw>.034){late+=1;good=0}else{late=Math.max(0,late-.34);good+=raw}
  if(late>42&&tier<3){tier++;late=good=0;patience=Math.min(240,patience*1.8);pet.quality(tier);layout()}else if(good>patience&&tier>0){tier--;good=0;pet.quality(tier);layout()}
 }
 function follow(t){perchAt=t;const r=perch.e.isConnected?perch.e.getBoundingClientRect():null,b=bounds();if(!r||!r.width||r.top<b.c-H*.5||r.top>b.d){perch=null;y=clamp(y,-H*.2,innerHeight+H);const {px:X,py:Y}=sideSpot(true);if(!motionless()){if(Math.abs(X-x)<H*2)jumpTo(X,Y,{pre:null,h:H*.3,done:rested});else walkTo(X,Y,'trot',rested)}else{x=X;y=Y}return}y=r.top+2;x=clamp(x,r.left+H*.2,r.right-H*.2)}
 function spriteFrame(){
  const t=ghost.t,n=ghost.name,b=Math.sin(now()/1000*1.7);let sx,sy=1+.008*b,r=.6*b,up=0
  if(/^(surprise|jump|happy|hop|spinjump|backflip)$/.test(n)){const u=Math.min(1,t/.6),a=4*u*(1-u);up=a*.2;sy+=.05*a;if(n==='backflip'||n==='spinjump')r=-360*u}
  else if(/^(flail|airrun|whirl|cling|wriggle|swipe)$/.test(n)){r=13*Math.sin(t*19);sy+=.04*Math.sin(t*23)}else if(n==='tumble')r=360*Math.min(1,t/(ghost.s.air||.6))*(ghost.s.dir||1);else if(/^(slam|land|hero|splat)$/.test(n))sy-=.30*Math.exp(-6*t)*Math.cos(t*18)
  else if(/^(wave|dance|dizzy|play|shake|tailchase)$/.test(n))r=9*Math.sin(t*8)*(1-Math.min(1,t/2.4));else if(ghost.going){r=5*Math.sin(t*9);up=.02*Math.abs(Math.sin(t*9))}else if(n==='sleep'||ghost.resting)sy=.94+.012*b;else if(n==='think'||n==='search')r=4*Math.sin(t*2.2);else if(n==='sad'||n==='crouch')sy=.93
  r+=pend.a*40;sx=2-sy;still.style.transform=`translateY(${(-up*H).toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`
 }
 function wake(){if(!raf&&!box.hidden){last=now();acc=1/60;raf=requestAnimationFrame(tick)}}
 function stir(){active=now();if(asleep){asleep=false;force('wake');nextAct=now()+2200}wake()}

 /* ── 잡고 끌기 ── */
 const HELD={fast:['flail','airrun','wriggle'],slow:['flail','wriggle','swipe','cling','airrun'],still:['swipe','sulk','dangle','wriggle','cling']}
 function grab(e,a){
  clearTimeout(press);press=0;closeTip();const home=mode==='home';calmDown();stroke=0;bug=null;parked=false;if(home){mode='free';act().after=null;hit.setAttribute('aria-label','바이브냥에게 질문');wiggle(.7)}wasHome='';guest=false;nextVisit=nextTrip()
  drag={px:e.clientX,py:e.clientY,vx:0,vy:0,ax:0,t:now(),since:now(),next:now()+rand(1300,2000),turns:0,sign:0,spun:0,from:[x,y-z],still:0};box.classList.add('held');asleep=false;act().queue=null;act().play('flail');cry(['냐앙!','으냐냐!','냥?!','냐아아!'],1000,true);if(fx){const [p,q]=crown();fx.bang(p,q,H)}
 }
 function hold(dt){
  // 목덜미를 잡힌 것처럼 손끝 아래에 매달려 흔들립니다.
  const d=drag,u=ease(Math.min(1,(now()-d.since)/170)),fx0=d.px,fy0=d.py+H*.70,X=d.from[0]+(fx0-d.from[0])*u,Y=d.from[1]+(fy0-d.from[1])*u
  scale+=(1-scale)*Math.min(1,dt*10);if(now()-d.t>60){d.vx*=Math.exp(-9*dt);d.vy*=Math.exp(-9*dt)}
  const speed=Math.hypot(d.vx,d.vy)/H,push=clamp((d.vx-(d.ov||0))/H,-3,3);d.ov=d.vx;pend.v+=(-58*pend.a-5.2*pend.v)*dt-push*.42;pend.a=clamp(pend.a+pend.v*dt,-.95,.95);pend.pv+=(-120*pend.pull-11*pend.pv)*dt+clamp(d.vy/H,-6,6)*dt*9;pend.pull=clamp(pend.pull+pend.pv*dt,-1,1)
  const b=bounds();x=clamp(X,H*.2,innerWidth-H*.2);const feet=Math.min(Y,b.d-2);y=clamp(feet+H*HOLD*u,H*.9,b.d);z=Math.max(0,y-feet)
  d.still=speed<.35?d.still+dt:0;const over=overHouse();if(over!==d.over){d.over=over;hut.over=over;if(over)cry(['집이다!'],900,true)}
  if(d.turns>=5){d.turns=0;d.spun=now();act().play('whirl');d.next=now()+1500}
  else if(now()>d.next){d.next=now()+rand(1100,2300);const list=d.still>1.1?HELD.still:speed>3.4?HELD.fast:HELD.slow,l=list.filter(n=>n!==name());act().play(l[Math.random()*l.length|0]);if(Math.random()<.4)cry(d.still>1.1?['흥.','내려 줘냥','…']:['으냐냐!','놔라냥!','냐아앙!','어지러워!'],1000)}
 }
 const overHouse=()=>{if(house.hidden||!drag)return false;const {s,cx,g}=den();return Math.abs(drag.px-cx)<s*.46&&drag.py>g-s*.9&&drag.py<g+s*.1}
 function drop(){
  const d=drag,speed=Math.hypot(d.vx,d.vy),over=overHouse();drag=null;box.classList.remove('held');hut.over=false;nextAct=now()+3500;placedUntil=now()+12e3
  if(over){enterHome({pre:null});return}
  if(motionless()){z=0;keepPlace();settle('idle');put();return}
  S.save({petHome:false})
  if(speed>H*8.5&&now()-d.t<90){
   // 던지면 몸을 말고 날아가 구르거나 미끄러집니다.
   const k=Math.min(1,H*22/speed),[X,Y]=inside(x+d.vx*.24*k,y+d.vy*.20*k),dir=d.vx<0?-1:1,z0=z;jumpTo(X,Y,{pre:null,name:'tumble',h:H*.42});fly.T=clamp(.42+Math.hypot(X-x,Y-y)/(H*11),.45,.85);fly.z0=z0;act().s.air=fly.T;act().s.dir=dir;act().s.spins=fly.T>.62?2:1;cry(['냐아아아!'],900,true)
   fly.crash=()=>{const r=Math.random();if(r<.45){touchdown(1.05,'splat');act().s.dir=dir}else if(r<.8){z=0;act().play('skid',{dir});slide={v:dir*H*2.1};fx?.puff(x,y,H,0,8);act().queue='dizzy'}else touchdown(1.1,'hero');keepPlace()};return
  }
  fall={t:0,z,top:Math.max(z+H*.12,H*.40),power:1,end:Math.random()<.24?'hero':'slam',dizzy:now()-d.spun<2500};act().play('plunge')
 }
 hit.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;stir();hit.setPointerCapture(e.pointerId);hit._at={sx:e.clientX,sy:e.clientY,id:e.pointerId}
  if(e.pointerType!=='mouse')press=setTimeout(()=>{press=0;hit._at=null;openMenu()},500)
 })
 hit.addEventListener('pointermove',e=>{
  const a=hit._at;if(!a){if(e.pointerType==='mouse'){const s=Math.abs(e.movementX)+Math.abs(e.movementY);if(now()-strokeAt>500)hit._rub=0;strokeAt=now();hit._rub=(hit._rub||0)+s;if(hit._rub>H*2.4&&!motionless()&&!slot)stroke=.8}return}
  if(slot)return
  if(!drag){if(Math.hypot(e.clientX-a.sx,e.clientY-a.sy)<6)return;grab(e,a)}
  const d=drag,t=now(),dt=Math.max(4,t-d.t);d.vx+=((e.clientX-d.px)/dt*1000-d.vx)*.42;d.vy+=((e.clientY-d.py)/dt*1000-d.vy)*.42
  const s=Math.abs(d.vx)>H*2.6?Math.sign(d.vx):0;if(s&&s!==d.sign){d.turns=t-(d.turned||0)<420?d.turns+1:1;d.turned=t;d.sign=s}d.px=e.clientX;d.py=e.clientY;d.t=t;active=t;wake()
 })
 const release=e=>{clearTimeout(press);const a=hit._at;hit._at=null;if(drag){drop();hit._skip=now();wake()}else if(!a&&e.pointerType!=='mouse')hit._skip=now()}
 hit.addEventListener('pointerup',release);hit.addEventListener('pointercancel',release)
 hit.addEventListener('click',()=>{
  if(hit._skip&&now()-hit._skip<350||name()==='dizzy')return;stir();closeTip();clicks=clicks.filter(t=>now()-t<2200);clicks.push(now())
  if(mode==='home'&&!slot){leaveHome(()=>act().queue='wave');cry(['냥!'],800,true);return}
  haltWalk();if(clicks.length>=5){clicks=[];force('dizzy');return}
  if(guideChat.isOpen()){if(fly||fall)return;const n=Math.random()*5|0;n===0?force('wave'):n===1?force('giggle'):n===2?force('swat',{aim:cursor.x-x}):force('tapped',{key:Math.random()*5|0});return}
  if(!fly&&!fall)force('surprise');guideChat.open()
 })
 hit.addEventListener('contextmenu',e=>{e.preventDefault();clearTimeout(press);hit._at=null;stir();if(menu.hidden)openMenu()})
 hit.addEventListener('keydown',e=>{
  if(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10'){e.preventDefault();openMenu();return}
  const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!v||slot||fly||fall||drag)return;e.preventDefault();stir();if(mode==='home'){leaveHome();return}perch=null
  const [X,Y]=inside((go?.X??x)+v[0]*H*.6,(go?.Y??y)+v[1]*H*.6);if(motionless()){x=X;y=Y;put();keepPlace()}else if(go&&go.gait==='trot'){go.X=X;go.Y=Y}else walkTo(X,Y,'trot',()=>{keepPlace();nextAct=now()+4e3})
 })
 hit.addEventListener('pointerenter',()=>{stir();if(name()==='idle'&&!motionless())act().request('listen')});hit.addEventListener('pointerleave',()=>{hit._rub=0;if(name()==='listen'&&!guideChat.isOpen())force('idle')})
 const door=house.querySelector('button')
 door.addEventListener('pointerdown',e=>{if(e.button!==0)return;stir();door.setPointerCapture(e.pointerId);door._at=[e.clientX,e.clientY]})
 door.addEventListener('pointermove',e=>{
  const a=door._at;if(!a)return;if(!hut.hold){if(Math.hypot(e.clientX-a[0],e.clientY-a[1])<6)return;grabHut(e)}
  const h=hut.hold,t=now(),dt=Math.max(4,t-h.t);h.vx+=((e.clientX-h.px)/dt*1000-h.vx)*.42;h.vy+=((e.clientY-h.py)/dt*1000-h.vy)*.42;h.px=e.clientX;h.py=e.clientY;h.t=active=t;wake()
 })
 const letGo=()=>{door._at=null;if(hut.hold){dropHut();door._skip=now();wake()}};door.addEventListener('pointerup',letGo);door.addEventListener('pointercancel',letGo)
 door.addEventListener('click',()=>{if(door._skip&&now()-door._skip<350)return;stir();if(mode==='home')leaveHome(()=>act().queue='wave');else goHome()})
 door.addEventListener('contextmenu',e=>{e.preventDefault();stir();if(!hut.hold)openMenu()})
 door.addEventListener('keydown',e=>{const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!v||hut.hold||hut.fall)return;e.preventDefault();stir();const {cx,g}=den(hut.k);hut.x=cx;hut.y=g;hut.hold={vx:0,vy:0,t:0};hut.x+=v[0]*H*.5;hut.y+=v[1]*H*.5;hut.z=H*.06;dropHut()})
 function aim(px,py,k){const w=slot?.getBoundingClientRect(),cx=w?w.left+w.width/2:x,cy=w?w.top+w.height/2:y-z-H*.7;act().look[0]=clamp((px-cx)/260,-1,1)*k;act().look[1]=clamp((py-cy)/260,-.8,1)*k}
 addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;cursor={x:e.clientX,y:e.clientY,t:now()};if(asleep){if(Math.hypot(e.clientX-x,e.clientY-y+H*.4)<H)stir()}else active=now();if(drag||bug)return
  const dx=e.clientX-x,dy=e.clientY-(y-z-H*.6),far=Math.hypot(dx,dy);aim(e.clientX,e.clientY,far<520?1:far<860?1-(far-520)/340:0)
  // 앞에서 커서가 얼쩡거리면 앞발로 툭 칩니다.
  if(mode==='free'&&!parked&&idleNow()&&now()-swatAt>9e3&&Math.abs(dx)>H*.34&&Math.abs(dx)<H*.85&&Math.abs(dy)<H*.5&&Math.random()<.10){swatAt=now();act().play('swat',{aim:dx});nextAct=now()+1800}
 },{passive:true})
 addEventListener('scroll',()=>{active=scrolled=now();hurry=true;sides=null;if(perch&&!go&&!fly)follow(now());if(asleep)stir();else wake()},{passive:true})
 addEventListener('keydown',()=>{active=now();if(asleep)stir()},{passive:true})
 addEventListener('resize',()=>{closeMenu();const p=S.settings.petPos;if(drag)return;calmDown();layout();if(mode==='home'){const d=den();x=d.x;y=d.y}else if(Array.isArray(p))[x,y]=inside(p[0]*innerWidth,p[1]*innerHeight);else [x,y]=start0();if(parked){const to=besidePanel();if(to)[x,y]=to}put();wake()})
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){active=now();wake()}})

 async function load(){
  if(pet||failed||loading)return;loading=true
  try{
   if(navigator.connection?.saveData)throw Error('데이터 절약')
   await PX_LOAD.script('engines/pet.js')
   const css=getComputedStyle(document.documentElement);fx=PX_MEDIA.petFx(air,k=>css.getPropertyValue('--px-pet-'+k).trim())
   const made=await PX_MEDIA.pet(canvas,{data:await PX_LOAD.model('cat')});if(location.protocol!=='file:'&&made.renderer.getContext().isContextLost())throw Error('그래픽')
   const {name:n,after,s}=ghost;pet=made;pet.motion.after=after;layout();if(n!=='idle'&&!motionless())pet.motion.play(n,s);if(motionless())settle(mode==='home'?'nestle':'idle');pet.frame(0);box.classList.add('live');canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pet=null;failed=true;box.classList.remove('live');wake()})
  }catch{failed=true;layout()}finally{loading=false;wake()}
 }
 const place=()=>S.settings.petSide+S.settings.petSize+kind()+S.settings.petHouse
 function sync(){
  const off=S.settings.petHidden||document.body.classList.contains('gate-open');box.hidden=off&&!slot;if(box.hidden){mew.hidden=air.hidden=front.hidden=true;if(house.hidden)shade.hidden=true}
  document.querySelector('[data-pet-call]')?.toggleAttribute('hidden',!S.settings.petHidden)
  const key=place();layout()
  if(key!==seen){const first=!seen;seen=key;if(first){const p=S.settings.petPos;if(S.settings.petHome&&S.settings.petHouse){enterHome({quiet:true})}else if(Array.isArray(p)&&p.every(Number.isFinite))[x,y]=inside(p[0]*innerWidth,p[1]*innerHeight);else [x,y]=start0()}
   else if(mode==='home'){if(!S.settings.petHouse)leaveHome();else{const d=den();x=d.x;y=d.y}}else if(!fly&&!drag&&!perch)[x,y]=inside(x,y)}
  put();if(!box.hidden){if(pet&&motionless()&&!pet.motion.still){calmDown();settle(mode==='home'?'nestle':'idle')}else if(pet)pet.motion.still=motionless();wake()}
 }

 /* ── 메뉴 ── */
 function openMenu(){
  haltWalk();closeTip();const off=motionless(),home=mode==='home',seg=(k,label,opts)=>`<div class="petSeg" role="group" aria-label="${label}"><span>${label}</span>${opts.map(([v,t])=>`<button role="menuitemradio" aria-checked="${S.settings[k]===v}" data-set-size="${v}">${t}</button>`).join('')}</div>`
  menu.innerHTML=`<button role="menuitem" data-act="chat">${icon('message-circle',17)}${guideChat.isOpen()?'채팅 닫기':'채팅 열기'}</button><button role="menuitem" data-act="new">${icon('square-pen',17)}새 대화</button>${S.settings.petHouse&&!slot?`<button role="menuitem" data-act="home">${icon('house',17)}${home?'집에서 꺼내기':'집에 넣기'}</button>`:''}<button role="menuitemcheckbox" aria-checked="${off}" data-act="still">${icon(off?'check':'pause',17)}가만히 있기</button><div class="petActs" role="group" aria-label="동작 시키기">${Object.entries(NAMES).map(([k,n])=>`<button role="menuitem" data-do="${k}"${off?' disabled':''}>${n}</button>`).join('')}</div>${seg('petSize','크기',[['s','작게'],['m','보통'],['l','크게']])}<button role="menuitem" data-act="side">${icon('move-horizontal',17)}집을 ${left()?'오른쪽':'왼쪽'}으로 옮기기</button><button role="menuitem" data-act="hide">${icon('eye-off',17)}숨기기</button><button role="menuitem" data-act="settings">${icon('settings-2',17)}설정</button>`
  menu.hidden=false;const r=slot?slot.getBoundingClientRect():{left:x-H*.4,right:x+H*.4,top:y-z-H,bottom:y},w=menu.offsetWidth,h=menu.offsetHeight,over=r.top-h-8>=12
  // 위에 자리가 없으면 옆에 펼쳐 고양이를 가리지 않습니다.
  menu.style.left=(over?clamp(r.right-w,12,innerWidth-w-12):r.left-w-8>=12?r.left-w-8:clamp(r.right+8,12,innerWidth-w-12))+'px';menu.style.top=clamp(over?r.top-h-8:r.bottom-h,12,Math.max(12,innerHeight-h-12))+'px';menu.querySelector('button').focus({preventScroll:true});if(!off&&!home)act().request('listen')
 }
 function closeMenu(back=false){if(menu.hidden)return;menu.hidden=true;nextAct=Math.max(nextAct,now()+1200);if(back)hit.focus({preventScroll:true});if(name()==='listen'&&!guideChat.isOpen())force('idle')}
 menu.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const a=b.dataset.act,n=b.dataset.do
  if(b.dataset.setSize){S.save({petSize:b.dataset.setSize});sync();menu.querySelectorAll('[data-set-size]').forEach(v=>v.setAttribute('aria-checked',v===b));return}
  closeMenu(!['chat','new','settings','hide'].includes(a))
  if(n){stir();const run=()=>{nextAct=now()+6500;if(n==='sleep'){rest('sleep',2e4);nextAct=restUntil}else force(n)};mode==='home'?leaveHome(()=>{act().queue=n;nextAct=now()+7e3}):fly||fall?later=[n]:run()}
  else if(a==='chat')guideChat.toggle();else if(a==='new')guideChat.fresh();else if(a==='settings')guideChat.settings()
  else if(a==='home'){stir();mode==='home'?leaveHome():goHome()}
  else if(a==='still'){S.save({petStill:!motionless()});sync();if(!motionless()&&mode!=='home')force('happy');say(motionless()?'바이브냥이 가만히 있습니다.':'바이브냥이 다시 움직입니다.')}
  else if(a==='side'){const home=mode==='home';S.save({petSide:left()?'right':'left',petHomePos:null});if(home){const g=guest;mode='free';act().after=null;layout();seen=place();enterHome({guest:g})}sync()}
  else if(a==='hide'){S.save({petHidden:true});sync();say('왼쪽 메뉴 아래 바이브냥 부르기로 다시 부릅니다.')}
 })
 menu.addEventListener('keydown',e=>{const b=[...menu.querySelectorAll('button:not(:disabled)')],i=b.indexOf(document.activeElement);if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();b[(i+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+b.length)%b.length].focus()}else if(e.key==='Home'||e.key==='End'){e.preventDefault();b.at(e.key==='Home'?0:-1).focus()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeMenu(true)}else if(e.key==='Tab')closeMenu()})
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!hit.contains(e.target))closeMenu()})

 /* 첫 안내는 한 번만, 7초 */
 let tip
 function closeTip(){tip?.remove();tip=null}
 function greet(){if(S.settings.greeted||box.hidden||guideChat.isOpen()||mode==='home')return;S.save({greeted:true});calmDown();nextAct=now()+7200;tip=document.createElement('div');tip.id='petBubble';tip.setAttribute('role','status');tip.innerHTML='<b>바이브냥입니다. 무엇이 궁금합니까?</b><small>누르면 질문을 받습니다. 끌어서 옮기거나 집에 넣을 수 있습니다.</small>';document.body.append(tip);const w=tip.offsetWidth;tip.style.left=clamp(x+H*.4-w,12,innerWidth-w-12)+'px';tip.style.bottom=innerHeight-y+H+14+'px';force('wave');setTimeout(closeTip,7000)}

 document.addEventListener('click',e=>{if(e.target.closest('[data-pet-call]')){S.save({petHidden:false});sync();stir();if(mode!=='home')force('wave')}})
 const begin=()=>{sync();if(!box.hidden){nextAct=now()+rand(2500,4500);load().then(()=>setTimeout(greet,700))}}
 let chatting=false
 new MutationObserver(()=>{const was=box.hidden,open=document.body.classList.contains('chatOpen');sync();if(was&&!box.hidden)begin();if(open!==chatting){chatting=open;chatChanged(open)}}).observe(document.body,{attributes:true,attributeFilter:['class']})
 const ready=()=>(window.requestIdleCallback||(f=>setTimeout(f,350)))(begin,{timeout:2500});document.readyState==='complete'?ready():addEventListener('load',ready,{once:true})
 return {
  react(n,extra){if(asleep)stir();active=now();if(motionless())return;if(drag)return;if(fly||fall){later=[n,extra];return}if(n==='listen'&&/^(think|explain|search|listen)$/.test(name()))return;haltWalk();force(n,extra)},
  dock(node){slot=node;if(node){calmDown();if(mode==='home'){mode='free';act().after=null;wasHome=guest?'guest':'user'}scale=1;act().s.head=0;node.classList.add('live');node.append(box);box.classList.add('docked');box.style.transform='';force('idle')}else if(box.classList.contains('docked')){box.classList.remove('docked');document.body.insertBefore(box,front);if(wasHome){const g=wasHome==='guest';enterHome({quiet:true,guest:g})}}if(!node&&/^(think|explain|search|listen)$/.test(name()))force('idle');sync()},
  sync,debug:()=>({name:name(),x,y,z,H,mode,guest,lane:laneAt(x),cover:mode==='free'&&!slot?cover(x,y):0,hut:{x:hut.x,y:hut.y,z:hut.z,k:hut.k,r:hut.r,busy:!!(hut.hold||hut.fall)},scale,busy:!!(drag||fly||fall||go||slide),perch:!!perch,live:!!pet,failed,asleep,ratio,tier,frame:pet?.motion.t,effects:fx?.count()||0}),play:force,walk:()=>wander(),climb:()=>climb(true),visit,home:goHome,out:leaveHome,bug:()=>{nextBug=0;bug={x:x+H,y:y-H*1.3,t:0,life:12,a:1};nextAct=0},hold:ms=>{nextAct=now()+ms;hurry=false},
 }
})()
