// 움직임
UIA.push(({demo,board,tag})=>{
const EASE=[['일정하게','linear'],['끝에서 감속','cubic-bezier(.16,1,.3,1)'],['처음에 가속','cubic-bezier(.7,0,.84,0)']]
// 같은 시간마다 남긴 발자국입니다. 간격이 넓은 곳이 빠른 곳입니다.
const bez=(x1,y1,x2,y2)=>x=>{let t=x;for(let i=0;i<12;i++){const f=3*(1-t)**2*t*x1+3*(1-t)*t*t*x2+t**3-x,d=3*(1-t)**2*x1+6*(1-t)*t*(x2-x1)+3*t*t*(1-x2);t=Math.min(1,Math.max(0,t-f/(d||1)))}return 3*(1-t)**2*t*y1+3*(1-t)*t*t*y2+t**3}
const F=[x=>x,bez(.16,1,.3,1),bez(.7,0,.84,0)]
demo('easing',{
 again:'다시 출발',
 knobs:{curve:['빠르기',EASE.map(x=>x[0])],time:{label:'시간',min:200,max:1200,step:100,value:700,unit:'ms'}},
 html:s=>board(`<div class="ua-motion-track"${tag('같은 시간 간격','right')}>${Array.from({length:9},(_,i)=>`<i style="left:${(F[s.curve](i/8)*100).toFixed(1)}%"></i>`).join('')}<b class="ua-motion-ball" style="animation-timing-function:${EASE[s.curve][1]};animation-duration:${s.time}ms"></b></div>`),
 note:s=>['자국 사이가 모두 같습니다. 기계처럼 움직입니다.','뒤로 갈수록 촘촘합니다. 도착 직전에 느려집니다.','앞쪽이 촘촘합니다. 천천히 출발해 빨라집니다.'][s.curve],
 line:s=>['알림 카드가 옆으로 옮겨 갈 때 ',['끝까지 같은 빠르기로','빠르게 출발해 도착 직전에 느려지게','천천히 출발해 점점 빨라지게'][s.curve],' 움직이고, 걸리는 시간은 ',(s.time/1000)+'초','로 맞춰 주세요.']
})
})

UIA.push(({demo,board,phone,appBar,ic,tag,btn,NOTES})=>{
const show=(id,def)=>demo(id,{again:'다시 보기',...def})
const panel=(label,body)=>board(`<div class="ua-motion-panel"${tag(label)}>${body}</div>`,'ua-motion-board')
const time={label:'시간',min:200,max:1200,step:100,value:600,unit:'ms'}
const seconds=ms=>ms/1000+'초'
const clock=ms=>`<div class="ua-motion-clock">${ic('timer',16)}<i><b style="width:${ms/12}%"></b></i>${seconds(ms)}</div>`
const pair=(a,b)=>`<div class="ua-motion-pair"><div>처음<div>${a}</div></div>${ic('arrow-right',18)}<div>끝<div>${b}</div></div></div>`
const listen=(api,el,type,fn)=>el.addEventListener(type,fn,{signal:api.signal})
// 끝 모습은 본문에 둡니다. 틀이 첫 재생을 끝내도 자취가 남습니다.
function play(api,el,frames,duration,opts={}){
 if(api.reduced)return
 for(const a of el.getAnimations())a.cancel()
 el.animate(frames,{duration,fill:'backwards',easing:'ease-out',...opts})
}
const enter=(api,el,from,ms=420,delay=0)=>play(api,el,[{transform:from,opacity:0},{transform:'none',opacity:1}],ms,{delay})

show('fade',{
 knobs:{out:['효과',['나타나기','사라지기']],time},
 html:({out,time},u,{reduced})=>{
  const stamp=ic('circle-check',22)
  const trail=[0,.25,.5,.75,1].map(v=>`<i style="opacity:${out?1-v:v}">${stamp}</i>`).join('')
  return panel('페이드',`<div class="ua-motion-slot"><b style="opacity:${out?0:1}">${stamp}제출했습니다.</b></div>
   ${reduced?pair(out?stamp:'빈칸',out?'빈칸':stamp):`<div class="ua-motion-trail" aria-hidden="true">${trail}</div>`}${clock(time)}`)
 },
 mount(box,api){play(api,api.el('.ua-motion-slot b'),{opacity:api.s.out?[1,0]:[0,1]},api.s.time,{easing:'linear'})},
 note:s=>s.out?'점선 안에서 글자가 점점 흐려져 사라집니다.':'같은 자리에서 글자가 점점 또렷해집니다.',
 line:s=>['과제 제출을 알리는 문구에 페이드를 넣어 ',seconds(s.time),' 동안 제자리에서 ',s.out?'점점 흐려지며 사라지게':'점점 또렷해지며 나타나게',' 해 주세요.']
})

const quiz=n=>`<div class="ua-motion-quiz">${n}번 문제<b>${n===1?'3 + 2':'4 + 5'}</b></div>`
show('slide-transition',{
 knobs:{up:['출발 위치',['오른쪽','아래']],time:{...time,value:400}},
 html:({up,time},u,{reduced})=>panel('슬라이드 전환',`${reduced?pair(quiz(1),quiz(2)):
  `<div class="ua-motion-pages" data-up="${up}">${quiz(1)}${quiz(2)}</div>`}
  <div class="ua-motion-way">${up?ic('arrow-up-from-line',20):ic('arrow-left-from-line',20)}${up?'아래에서 위로':'오른쪽에서 왼쪽으로'}</div>${clock(time)}`),
 mount(box,api){
  if(!api.reduced)play(api,api.el('.ua-motion-quiz:last-child'),{transform:[api.s.up?'translateY(100%)':'translateX(100%)','none']},api.s.time)
 },
 line:s=>['퀴즈에서 다음 문제로 넘어갈 때 슬라이드 전환을 넣어 새 화면이 ',s.up?'아래에서 위로':'오른쪽에서 왼쪽으로',' ',seconds(s.time),' 동안 밀려 들어오게 해 주세요.']
})

show('spring-animation',{
 knobs:{bounce:['튐',['적게','많이']]},
 html:s=>{
  const peak=s.bounce?96:76
  return panel('스프링 애니메이션',`<div class="ua-motion-course">
   <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 48H${peak} C${peak} 4 60 4 60 31 M56 25L60 31L64 25"/></svg>
   <i>${ic('star',18)}</i><i style="left:${peak}%"></i><div>${ic('star',22)}</div><span>출발</span><span>도착</span></div>`)
 },
 mount(box,api){
  const path=api.s.bounce?[0,96,43,68,57,60]:[0,76,55,61,60]
  const course=api.el('.ua-motion-course'),unit=course.clientWidth/100
  play(api,course.querySelector('div'),path.map(n=>({
   transform:`translateX(${(n-60)*unit}px)`,easing:'ease-in-out'
  })),api.s.bounce?950:700,{easing:'linear'})
 },
 note:()=> '별이 도착선을 지나쳤다가 되돌아옵니다.',
 line:s=>['수업 게임에서 별이 도착선을 ',s.bounce?'크게 넘어갔다가 몇 번 튀면서':'살짝 넘어갔다가 가볍게 튀면서',' 제자리에 멈추도록 스프링 애니메이션을 넣어 주세요.']
})

const names=['가온','나래','다온','라온']
show('stagger',{
 knobs:{gap:{label:'시작 간격',min:0,max:200,step:20,value:140,unit:'ms'}},
 html:({gap},u,{reduced})=>panel('스태거',names.map((name,i)=>`<div class="ua-motion-row">
  <b>${ic('circle-check',16)}${name}</b><i><span style="margin-left:${gap*i/8}%"></span></i>${gap*i}ms</div>`).join('')+
  (reduced?pair('0명','4명'):'')),
 mount(box,api){api.all('.ua-motion-row b').forEach((el,i)=>enter(api,el,'translateY(12px)',200,i*api.s.gap))},
 note:s=>s.gap?`이름이 ${seconds(s.gap)} 간격으로 나타납니다. 막대의 왼쪽 끝이 시작 시각입니다.`:'네 명의 이름이 한꺼번에 나타납니다.',
 line:s=>['출석 명단에서 ',s.gap?'스태거를 써서 위에서부터 '+seconds(s.gap)+' 간격으로 한 명씩':'스태거를 끄고 모든 이름이 한꺼번에',' 나타나게 해 주세요.']
})

const menu=['비빔밥','감자국','달걀말이','콩나물밥','떡국']
const meal=i=>`<span>${'월화수목금'[i]}요일</span><b>${menu[i]}</b>`
show('scroll-reveal',{
 knobs:{side:['등장 위치',['아래','오른쪽']]},
 html:({side},u,{reduced})=>phone('',{title:'이번 주 급식표',body:`
  <div class="ua-motion-scroll" tabindex="0" role="group" aria-label="아래로 내리는 급식표"${tag('스크롤 리빌')}>
   ${menu.map((_,i)=>`<div><div>${side?ic('arrow-left',20):ic('arrow-up',20)}${meal(i)}</div></div>`).join('')}
  </div>${reduced?pair('빈칸','급식 카드'):btn('다음 급식','more','is-wide')}`}),
 mount(box,api){
  const root=api.el('.ua-motion-scroll'),more=api.el('[data-on=more]')
  if(api.reduced)return
  listen(api,root,'scroll',()=>{more.textContent=root.scrollTop+root.clientHeight>=root.scrollHeight-1?'맨 위로':'다음 급식'})
  if(typeof IntersectionObserver==='undefined')return
  const reveal=row=>enter(api,row.firstElementChild,api.s.side?'translateX(80%)':'translateY(85%)',500)
  const {signal}=api
  const io=new IntersectionObserver(entries=>{
   if(signal.aborted)return
   for(const e of entries)if(e.intersectionRatio>=.5){
    io.unobserve(e.target)
    e.target.firstElementChild.hidden=false
    reveal(e.target)
   }
  },{root,threshold:.5})
  signal.addEventListener('abort',()=>io.disconnect(),{once:true})
  for(const row of root.children){
   if(row.offsetTop+row.offsetHeight/2<=root.clientHeight)reveal(row)
   else{row.firstElementChild.hidden=true;io.observe(row)}
  }
 },
 on:{more(api){
  const el=api.el('.ua-motion-scroll'),top=el.scrollTop+el.clientHeight>=el.scrollHeight-1?0:el.scrollTop+el.children[1].offsetTop
  el.scrollTo({top,behavior:api.reduced?'instant':'smooth'})
 }},
 note:()=> '급식표 안을 아래로 내리면 다음 날 급식이 나타납니다.',
 line:s=>['급식표에 스크롤 리빌을 넣어 아래로 내릴 때 각 카드가 절반쯤 보이면 ',s.side?'오른쪽에서':'아래에서',' 한 번만 나타나게 해 주세요.']
})

const cheer=(api,el)=>{
 const heart=el.querySelector('span'),mode=api.s.mode
 if(mode===0)play(api,heart,{transform:['scale(.7)','scale(1.5)','scale(1)']},400)
 if(mode===1){
  play(api,heart.lastElementChild,{transform:['translateY(100%)','none']},500)
  play(api,heart.lastElementChild.firstElementChild,{transform:['translateY(-100%)','none']},500)
 }
 if(mode===2)enter(api,el.querySelector('b'),'translateY(18px)')
}
show('microinteraction',{
 knobs:{mode:['반응',['튀기','색 채우기','숫자 오르기']]},
 html:({mode},u,{reduced})=>panel('마이크로 인터랙션',`<div class="ua-motion-way">수업 게임</div>
  <button type="button" class="ua-motion-cheer" data-mode="${mode}" data-on="cheer">
   <span>${ic('heart',32)}${mode===1?`<i>${ic('heart',32)}</i>`:''}</span>모둠 응원${mode===2?'<b>1</b>':''}</button>
  ${reduced?pair('응원 전','응원 완료'):''}`),
 mount(box,api){cheer(api,api.el('button'))},
 on:{cheer(api,el){
  const count=el.querySelector('b')
  if(count)count.textContent=+count.textContent+1
  cheer(api,el)
  api.say(count?'응원 '+count.textContent+'회입니다.':'응원을 보냈습니다.')
  if(api.reduced)api.cap('응원을 보냈습니다.')
 }},
 line:s=>['수업 게임에서 모둠 응원 버튼을 누를 때마다 ',['하트가 한 번 톡 튀는','하트에 파란색이 차오르는','응원 수가 하나씩 올라가는'][s.mode],' 마이크로 인터랙션을 넣어 주세요.']
})

function wave(api,el,e){
 const r=el.getBoundingClientRect(),ring=el.querySelector('i')
 ring.style.left=(e?.detail?e.clientX-r.left:r.width*(e ? .5 : .22))+'px'
 ring.style.top=(e?.detail?e.clientY-r.top:r.height*.5)+'px'
 play(api,ring,{transform:['scale(.04)','scale(1)'],opacity:[1,.45]},550)
}
show('ripple',{
 knobs:{size:['물결 크기',['넓게','작게']]},
 html:({size},u,{reduced})=>panel('리플 효과',`<button type="button" class="ua-motion-pad" data-on="score">
  <i style="width:${size?62:152}px"></i><b>1점</b>점수 올리기</button>${reduced?pair('0점','1점'):''}`),
 mount(box,api){wave(api,api.el('button'))},
 on:{score(api,el,e){
  const b=el.querySelector('b'),n=parseInt(b.textContent)
  b.textContent=n+1+'점'
  wave(api,el,e)
  if(api.reduced)api.el('.ua-motion-pair').outerHTML=pair(n+'점',b.textContent)
  api.say(b.textContent)
 }},
 note:()=> '파란 칸의 여러 곳을 눌러 물결의 중심을 옮겨 봅니다.',
 line:s=>['수업 게임에서 점수 칸을 누르면 누른 자리에서 ',s.size?'작은 원이 퍼지도록':'물결이 넓게 퍼지도록',' 리플 효과를 넣어 주세요.']
})

// 포인터를 놓은 뒤에 생기는 누름은 끌기로 처리한 경우에만 거릅니다.
function drag(api,el,axis,move,end,mouseOnly=false){
 let start=null,id,delta=0
 listen(api,el,'pointerdown',e=>{
  if(e.button||!e.isPrimary||mouseOnly&&e.pointerType!=='mouse')return
  id=e.pointerId;start=e[axis];delta=0;el.setPointerCapture(id)
 })
 listen(api,el,'pointermove',e=>{
  if(start===null||e.pointerId!==id)return
  delta=e[axis]-start
  if(Math.abs(delta)>3)move(delta)
 })
 listen(api,el,'lostpointercapture',e=>{
  if(start===null||e.pointerId!==id)return
  start=null;end(delta)
 })
 listen(api,el,'pointercancel',()=>{delta=0})
 el.addEventListener('click',e=>{
  if(e.detail&&Math.abs(delta)>3)e.stopImmediatePropagation()
 },{capture:true,signal:api.signal})
}

show('scroll-snap',{
 knobs:{free:['맞춰 멈추기',['켜기','끄기']]},
 html:({free},u,{reduced})=>panel('스크롤 스냅',`<div class="ua-motion-deck" data-free="${free}" tabindex="0" role="group" aria-label="좌우로 넘기는 급식표">
  ${menu.map((_,i)=>`<div>${meal(i)}</div>`).join('')}</div>
  ${reduced?pair('카드 사이',free?'놓은 자리':'가운데'):''}
  <div class="ua-motion-way">${btn(ic('chevron-left',18)+'이전','prev')}${btn('다음'+ic('chevron-right',18),'next')}</div>`),
 mount(box,api){
  const deck=api.el('.ua-motion-deck'),free=api.s.free,step=()=>deck.children[1].offsetLeft-deck.children[0].offsetLeft
  const go=n=>deck.scrollTo({left:n*step(),behavior:api.reduced?'instant':'smooth'})
  const turn=d=>go((free?deck.scrollLeft/step():Math.round(deck.scrollLeft/step()))+d*(free ? .65 : 1))
  const sync=()=>{
   api.el('[data-on=prev]').setAttribute('aria-disabled',deck.scrollLeft<=1)
   api.el('[data-on=next]').setAttribute('aria-disabled',deck.scrollLeft+deck.clientWidth>=deck.scrollWidth-1)
  }
  deck.scrollLeft=step()*(free?1.45:1)
  if(!free)for(const card of deck.children)play(api,card,{transform:['translateX(40%)','none']},400)
  sync()
  listen(api,deck,'scroll',sync)
  listen(api,deck,'keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
   e.preventDefault()
   if(e.key==='Home'||e.key==='End')go(e.key==='Home'?0:menu.length-1)
   else turn(e.key==='ArrowLeft'?-1:1)
  })
  api.all('button').forEach(b=>listen(api,b,'click',()=>{
   if(b.getAttribute('aria-disabled')!=='true')turn(b.dataset.on==='prev'?-1:1)
  }))
  let left
  drag(api,deck,'clientX',d=>{
   if(left==null){left=deck.scrollLeft;deck.style.scrollSnapType='none'}
   deck.scrollLeft=left-d
  },()=>{
   left=null
   const i=Math.round(deck.scrollLeft/step())
   deck.style.scrollSnapType=''
   if(!free)go(i)
  },true)
 },
 note:s=>s.free?'옆으로 밀고 놓으면 카드 사이에도 멈춥니다.':'옆으로 밀고 놓으면 가장 가까운 카드가 가운데에 맞습니다.',
 line:s=>['급식표를 옆으로 넘길 때 스크롤 스냅을 ',s.free?'끄고 손을 뗀 자리에서 멈추게':'켜서 가장 가까운 카드가 가운데에 맞춰 멈추게',' 해 주세요.']
})

const news=i=>`<div class="ua-motion-news"><b>${NOTES[i][0]}</b><span>${NOTES[i][1]}</span></div>`
show('pull-to-refresh',{
 knobs:{far:['당기는 거리',['짧게','길게']]},
 html:({far},u,{reduced})=>phone(`<div class="ua-page">${appBar('알림장','',btn('새로고침','refresh'))}
  <div class="ua-motion-pull"${tag('당겨서 새로고침')}>
   <div class="ua-motion-way">${ic('arrow-down',18)}${ic('refresh-cw',18)}<span>아래로 ${far?80:40}px</span></div>
   <i style="width:${far?80:40}%"></i>
   <div class="ua-motion-feed" aria-live="polite">${news(0)}${news(1)}</div></div>
  ${reduced?pair('알림 2개','알림 3개'):''}</div>`,{page:''}),
 mount(box,api){
  const area=api.el('.ua-motion-pull'),feed=api.el('.ua-motion-feed'),label=api.el('.ua-motion-way span')
  const button=api.el('button'),limit=api.s.far?80:40,hint=label.textContent
  let busy=false,i=NOTES.length
  const reset=()=>{feed.style.transform='';label.textContent=hint}
  function refresh(){
   if(busy)return
   busy=true
   area.setAttribute('aria-busy',true)
   button.setAttribute('aria-disabled',true)
   label.textContent='불러오는 중'
   feed.style.transform=''
   play(api,api.el('.ua-motion-way svg:last-of-type'),{transform:['rotate(0deg)','rotate(360deg)']},600)
   api.after(api.reduced?0:600,()=>{
    if(feed.children.length===3)feed.lastElementChild.remove()
    i=(i-1+NOTES.length)%NOTES.length
    feed.insertAdjacentHTML('afterbegin',news(i))
    enter(api,feed.firstElementChild,'translateY(-16px)')
    busy=false;reset()
    area.removeAttribute('aria-busy')
    button.removeAttribute('aria-disabled')
    if(api.reduced)api.el('.ua-motion-pair').outerHTML=pair('이전 알림','새 알림')
   })
  }
  listen(api,button,'click',refresh)
  drag(api,area,'clientY',d=>{
   if(busy)return
   if(!api.reduced)feed.style.transform=`translateY(${Math.min(34,Math.max(0,d)*.42)}px)`
   label.textContent=d>=limit?'놓으면 새로고침':hint
  },d=>{if(!busy)d>=limit?refresh():reset()})
  enter(api,feed,'translateY(-28px)')
 },
 note:()=> '알림을 아래로 당겼다가 놓으면 새 알림이 맨 위에 붙습니다.',
 line:s=>['알림장에 당겨서 새로고침을 넣어 목록을 ',s.far?'80px':'40px',' 이상 아래로 당겼다가 놓으면 회전 표시를 띄우고 새 알림을 맨 위에 추가해 주세요.']
})

show('swipe',{
 knobs:{remove:['밀면 보일 버튼',['보관','삭제']]},
 html:({remove},u,{reduced})=>phone('',{body:`<div class="ua-motion-swipe"${tag('스와이프')}>
   <button type="button" class="ua-motion-front" data-on="toggle" aria-controls="${u}-act" aria-expanded="true">
    ${ic('chevrons-left',18)}준비물</button>
   <button type="button" class="ua-motion-action" id="${u}-act" data-on="act">${remove?ic('trash',18)+'삭제':ic('archive',18)+'보관'}</button>
  </div><div class="ua-motion-result" hidden><span></span>${btn('되돌리기','undo')}</div>
  ${reduced?pair('준비물',remove?'삭제':'보관'):''}${news(2)}${news(3)}`}),
 mount(box,api){
  const row=api.el('.ua-motion-swipe'),front=row.firstElementChild,action=row.lastElementChild
  const result=api.el('.ua-motion-result'),undo=api.el('[data-on=undo]')
  let shown=false
  const shift=d=>`translateX(${d}px)`
  function toggle(next){
   const from=front.style.transform||'none'
   shown=next
   action.inert=!shown
   front.setAttribute('aria-expanded',shown)
   front.style.transform=shift(shown?-68:0)
   play(api,front,{transform:[from,front.style.transform]},260)
  }
  toggle(true)
  listen(api,front,'click',()=>toggle(!shown))
  listen(api,row,'keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return
   e.preventDefault();toggle(e.key==='ArrowLeft');front.focus({preventScroll:true})
  })
  drag(api,front,'clientX',d=>{
   if(!api.reduced)front.style.transform=shift(Math.max(-68,Math.min(0,d-(shown?68:0))))
  },d=>toggle(Math.abs(d)>22?d<0:shown))
  listen(api,action,'click',()=>{
   row.hidden=true;result.hidden=false
   result.firstElementChild.textContent=action.textContent+'했습니다.'
   api.say(result.firstElementChild.textContent)
   undo.focus({preventScroll:true})
  })
  listen(api,undo,'click',()=>{
   result.hidden=true;row.hidden=false;toggle(false);front.focus({preventScroll:true})
  })
 },
 note:()=> '준비물을 왼쪽으로 밀면 버튼이 보이고 오른쪽으로 밀면 닫힙니다. 누르거나 방향키로도 바뀝니다.',
 line:s=>['알림장 항목에 스와이프를 넣어 왼쪽으로 밀면 ',s.remove?'삭제':'보관',' 버튼이 보이고 오른쪽으로 밀면 다시 숨게 해 주세요.']
})

const quizzes=[['사과',ic('apple',26)],['당근',ic('carrot',26)]]
show('view-transition',{
 knobs:{large:['그림 크기',['세 배','두 배']]},
 html:({large},u,{reduced})=>panel('화면 전환 모핑',`<div class="ua-motion-morph${reduced?' ua-motion-still':''}" style="--size:${large?80:120}px">
  ${quizzes.map(([name,icon],i)=>`<button type="button" data-on="fruit" data-i="${i}" aria-expanded="false" aria-controls="${u}-fruit">
   <span class="ua-motion-fruit">${icon}</span><span class="ua-motion-thumb">${icon}</span><span>${name} 퀴즈</span>${ic('chevron-right',18)}</button>`).join('')}
  <div class="ua-motion-detail" id="${u}-fruit" hidden></div></div>`),
 mount(box,api){
  const buttons=api.all('button'),detail=api.el('.ua-motion-detail')
  // 같은 그림의 두 위치를 재고, 크기와 위치의 차이만 거꾸로 적용합니다.
  function flip(button){
   const open=detail.hidden,fruit=button.firstElementChild,name=quizzes[button.dataset.i][0]
   const a=fruit.getBoundingClientRect()
   button.setAttribute('aria-expanded',open)
   button.children[2].textContent=open?'목록으로':name+' 퀴즈'
   detail.textContent=name+' 2개와 3개는 몇 개입니까?'
   detail.hidden=!open
   for(const item of buttons)item.hidden=open&&item!==button
   for(const anim of fruit.getAnimations())anim.cancel()
   const b=fruit.getBoundingClientRect()
   play(api,fruit,{transform:[`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`,'none']},500)
  }
  flip(buttons[0])
  for(const button of buttons)listen(api,button,'click',()=>flip(button))
 },
 line:s=>['퀴즈 목록에서 그림을 누르면 화면 전환 모핑으로 작은 그림이 문제 화면 가운데로 이어지며 ',s.large?'두 배':'세 배',' 크기로 커지게 해 주세요.']
})

show('reduced-motion',{
 knobs:{soft:['줄인 뒤',['바로 바꾸기','서서히 바꾸기']]},
 html:({soft},u,{reduced})=>panel('모션 줄이기',`<div class="ua-motion-compare">
  ${['옆으로 밀기',soft?'서서히 바꾸기':'바로 바꾸기'].map((label,i)=>`<div>${label}
   ${reduced?pair('1번 문제','2번 문제'):`<div class="ua-motion-change" data-effect="${i?soft?'fade':'none':'slide'}">
    <span>1번 문제</span><b>2번 문제</b></div>`}</div>`).join('')}</div>`),
 mount(box,api){
  if(api.reduced)return
  const [normal,calm]=api.all('.ua-motion-change b')
  play(api,normal,{transform:['translateX(100%)','none']},750,{delay:300})
  play(api,calm,{opacity:[0,1]},api.s.soft?350:1,{delay:300})
 },
 note:()=> '위아래에서 같은 문제가 바뀝니다. 아래쪽은 자리를 옮기지 않습니다.',
 line:s=>['기기에서 모션 줄이기를 켰다면 퀴즈 화면이 옆으로 미끄러지는 대신 그 자리에서 ',s.soft?'서서히 다음 문제로 바뀌게':'다음 문제로 바로 바뀌게',' 해 주세요.']
})

const times=[100,300,800],choices=[300,100,800]
show('duration',{
 knobs:{pick:['쓸 시간',choices.map(ms=>ms+'ms')]},
 html:({pick},u,{reduced})=>panel('지속 시간',times.map(ms=>`<div class="ua-motion-race" data-picked="${ms===choices[pick]}">
  <b>${ms}ms</b><i><span></span><small style="width:${ms/8}%"></small></i></div>`).join('')+(reduced?pair('출발','도착'):'')),
 mount(box,api){api.all('.ua-motion-race span').forEach((el,i)=>play(api,el,{transform:['scaleX(0)','scaleX(1)']},times[i],{easing:'linear',delay:200}))},
 note:()=> '굵은 막대는 함께 출발하고 가는 선은 걸린 시간입니다. 버튼 반응에는 0.1초, 화면 전환에는 0.3초가 어울립니다.',
 line:s=>['수업 게임에서 점수 막대가 늘어나는 움직임의 지속 시간을 ',seconds(choices[s.pick]),'로 맞춰 주세요.']
})
})
