// 창과 패널
UIA.push(({demo,phone,btn,closeX,scrim,picks,tag})=>{
const ITEMS=[['색연필',true],['풀',true],['가위',false]]
demo('modal',{
 init:{open:true},
 knobs:{size:['크기',['작은 창','화면 전체']],outside:['바깥 누름',['닫지 않음','닫기']],buttons:['버튼',['하나','둘']]},
 html:s=>phone(s.open?`${scrim(s.outside===1)}<div class="ua-panel ${s.size?'ua-windows-full':'is-center'}" role="group" aria-label="제출 확인"${tag('대화상자','right')}>
  <div class="ua-hd"><b>과제를 제출합니까?</b>${s.size?closeX():''}</div><p class="ua-sub">제출한 뒤에는 고칠 수 없습니다.</p>
  <div class="ua-btns ua-windows-pair"${tag('버튼','right')}>${s.buttons?btn('취소','close'):''}${btn('제출','close','is-main')}</div></div>${s.size?'':`<i class="ua-windows-spot"${tag('막힌 뒤 화면','left')}></i>`}`:'',{shut:s.open}),
 line:s=>['제출 버튼을 누르면 ',s.size?'화면 전체를 덮는':'화면 가운데에 뜨는',' 모달로 한 번 더 확인해 주세요. 닫을 때까지 뒤 화면은 누를 수 없게 하고, 바깥을 누르면 ',s.outside?'닫히게':'닫히지 않게',' 하고, 버튼은 ',s.buttons?'취소와 제출 두 개':'제출 하나','만 넣어 주세요.']
})
demo('bottom-sheet',{
 init:{open:true},
 knobs:{height:['높이',['화면 절반','거의 전체']],back:['뒤 화면',['막기','계속 조작']],close:['닫기',['끌어서','닫기 버튼']]},
 html:s=>phone(s.open?`${s.back?'':scrim(true)}<div class="ua-panel is-bottom${s.back?' is-open-back':''}" style="height:${s.height?88:54}%" role="group" aria-label="준비물 확인"${tag('시트','right')}>
  ${s.close?'':`<button type="button" class="ua-grab" data-grab data-on="close" aria-label="아래로 끌거나 눌러 닫기"${tag('손잡이','right')}></button>`}
  <div class="ua-hd"><b>준비물 확인</b>${s.close?closeX():''}</div>${picks(ITEMS)}</div>${s.back?'':`<i class="ua-windows-spot"${tag('막힌 뒤 화면','left')}></i>`}`:'',{shut:s.open&&!s.back}),
 line:s=>['알림을 누르면 준비물 목록이 ',s.height?'화면을 거의 채우는':'화면 절반 높이의',' 바텀 시트로 올라오게 하고, 열린 동안 뒤 알림장은 ',s.back?'계속 누를 수 있게':'누를 수 없게',' 하고, ',s.close?'오른쪽 위 닫기 버튼으로':'손잡이를 아래로 끌어',' 닫게 해 주세요.'],
 // 손잡이를 끄는 동안 시트가 손가락을 따라오고, 많이 내리면 닫힙니다. 누르기만 해도 닫힙니다.
 mount(box,api){
  const grab=box.querySelector('[data-grab]'),sheet=grab?.parentElement
  if(!grab)return
  let from=null,moved=0
  const o={signal:api.signal}
  grab.addEventListener('pointerdown',e=>{from=e.clientY;moved=0;grab.setPointerCapture(e.pointerId);sheet.style.transition='none'},o)
  grab.addEventListener('pointermove',e=>{if(from===null)return;moved=Math.max(0,e.clientY-from);sheet.style.transform=`translate3d(0,${moved}px,0)`},o)
  const end=()=>{if(from===null)return;from=null;if(moved>70)api.set({open:false},'아래로 끌어 닫았습니다.');else{sheet.style.transition='transform var(--px-dur-panel) var(--px-ease)';sheet.style.transform=''}}
  grab.addEventListener('pointerup',end,o);grab.addEventListener('pointercancel',end,o)
  grab.addEventListener('click',e=>{if(moved>4){e.stopPropagation();moved=0}},o)
 }
})
})

UIA.push(({demo,phone,desk,page,appBar,note,NOTES,btn,closeX,scrim,ic,tag})=>{
const items=NOTES.slice(0,4)
const screen=(s,over,opt={})=>phone(s.open?over:'',{shut:s.open,items,...opt})
const focus=(api,q)=>api.el(q)?.focus({preventScroll:true})
const hideLabels=api=>{
 const toggle=api.root.querySelector('[data-tags][aria-pressed=true]')
 if(!toggle)return
 const active=api.root.querySelector(':focus')
 toggle.click()
 active?.focus({preventScroll:true})
}
const listen=(api,el,type,fn)=>el.addEventListener(type,fn,{signal:api.signal})
const feedback=(api,text)=>{api.cap(text);api.say(text)}
const escape=(api,fn)=>listen(api,api.box,'keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fn()}
})

demo('non-modal-dialog',{
 init:{open:true},
 knobs:{start:['처음 자리',['오른쪽 아래','왼쪽 위']]},
 html:s=>screen(s,`<div class="ua-panel ua-windows-timer" role="dialog" aria-label="퀴즈 타이머" style="--x:${s.start?8:92}%;--y:${s.start?4:88}%"${tag('비모달 창')}>
  <div class="ua-hd"><button type="button" data-on="move" aria-label="타이머 이동, 끌거나 방향키로 옮깁니다">${ic('move',16)}타이머</button>${closeX()}</div>
  <b role="timer">00:05</b><div>${btn('시작','run','is-main')}${btn('초기화','reset')}</div></div>`,{shut:false}),
 note:s=>s.open?'제목 줄을 끌거나 방향키로 옮깁니다. 뒤의 알림도 누를 수 있습니다.':'',
 line:s=>['퀴즈 타이머를 화면 ',s.start?'왼쪽 위':'오른쪽 아래','에 비모달 창으로 띄우고, 창을 옮기거나 뒤의 알림을 누를 수 있게 해 주세요.'],
 mount(box,api){
  if(!api.s.open)return
  const panel=api.el('.ua-windows-timer'),handle=api.el('[data-on=move]'),frame=panel.parentElement
  let drag,moved=false
  const space=()=>[frame.clientWidth-panel.offsetWidth,frame.clientHeight-panel.offsetHeight]
  const pos=()=>space().map((size,i)=>size*parseFloat(panel.style.getPropertyValue(i?'--y':'--x'))/100)
  const move=(x,y)=>{
   hideLabels(api)
   const [w,h]=space(),ratio=(v,max)=>Math.max(4,Math.min(max-4,v))/max*100+'%'
   panel.style.setProperty('--x',ratio(x,w))
   panel.style.setProperty('--y',ratio(y,h))
  }
  listen(api,handle,'pointerdown',e=>{
   if(!e.isPrimary||e.button)return
   const [x,y]=pos()
   drag={x:e.clientX-x,y:e.clientY-y,id:e.pointerId};moved=false
   handle.setPointerCapture(e.pointerId)
  })
  listen(api,handle,'pointermove',e=>{
   if(drag?.id!==e.pointerId)return
   moved=true;move(e.clientX-drag.x,e.clientY-drag.y)
  })
  listen(api,handle,'lostpointercapture',()=>{drag=null})
  listen(api,handle,'click',e=>{
   if(e.detail&&moved)return
   const [x,y]=pos(),[w,h]=space();move(x>w/2?0:w,y>h/2?0:h)
  })
  listen(api,handle,'keydown',e=>{
   const d={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key]
   if(!d)return
   e.preventDefault()
   const [x,y]=pos();move(x+d[0],y+d[1])
  })
  const run=api.el('[data-on=run]'),clock=api.el('[role=timer]')
  let left=5,timer
  const show=()=>{clock.textContent='00:0'+left;run.textContent=timer?'멈춤':left===5?'시작':'계속'}
  const tick=()=>{
   timer=--left?api.after(1000,tick):null
   show()
   if(!left){run.textContent='다시';api.say('퀴즈 시간이 끝났습니다.')}
  }
  listen(api,run,'click',()=>{
   if(!left)left=5
   if(timer){clearTimeout(timer);timer=null}else timer=api.after(1000,tick)
   show()
  })
  listen(api,api.el('[data-on=reset]'),'click',()=>{clearTimeout(timer);timer=null;left=5;show()})
 }
})

const insist=api=>{
 const panel=api.el('.ua-panel')
 if(!api.reduced)panel.animate(['translateY(-50%)','translateY(-50%) scale(1.04)','translateY(-50%)'].map(transform=>({transform})),220)
 feedback(api,'바깥을 눌러도 닫히지 않습니다.')
}
const cancel=api=>api.set({open:false,removed:false,action:null},'취소했습니다.')
const cancelOnEscape=(box,api)=>{if(api.s.open)escape(api,()=>cancel(api))}
demo('alert-dialog',{
 init:{open:true},
 knobs:{word:['버튼 글자',['삭제','확인']],blue:['버튼 색',['빨강','파랑']]},
 html:(s,u)=>screen(s,`<div class="ua-scrim" data-on="insist"></div>
  <div class="ua-panel is-center ua-windows-alert" role="alertdialog" aria-labelledby="${u}-ask" aria-describedby="${u}-warn"${tag('경고창')}>
  ${ic('triangle-exclamation-point',28)}<b id="${u}-ask">준비물 알림을 지웁니까?</b><p class="ua-sub" id="${u}-warn">지운 알림은 복구할 수 없습니다.</p>
  <div class="ua-btns">${btn('취소','close')}${btn(s.word?'확인':'삭제','remove',s.blue?'is-main':'ua-windows-danger')}</div></div>`,
  {items:!s.open&&s.removed?items.filter((_,i)=>i!==1):items}),
 line:s=>['알림을 지우기 전에 경고창을 띄우고, 바깥을 눌러도 닫히지 않게 해 주세요. 취소 옆에 ',s.blue?'파란색':'빨간색',' 버튼을 두고 “',s.word?'확인':'삭제','” 문구를 넣어 주세요.'],
 on:{insist,remove(api){api.set({open:false,removed:true},'준비물 알림을 지웠습니다.')},close:cancel},
 mount:cancelOnEscape,
 note:s=>!s.open&&s.removed?'준비물 알림을 지웠습니다.':''
})

const actions=['맨 위에 고정','읽음으로 표시','보관함으로 이동']
const changed=[
 [['준비물','맨 위에 고정됨'],items[0],...items.slice(2)],
 items.map((x,i)=>i===1?['준비물','읽음']:x),
 items.filter((_,i)=>i!==1)
]
demo('action-sheet',{
 init:{open:true},
 knobs:{count:['동작 수',['세 가지','두 가지']]},
 html:s=>screen(s,`${scrim(true)}<div class="ua-windows-actions" role="dialog" aria-label="준비물 알림"${tag('액션 시트')}>
  <div><b>준비물</b>${actions.slice(0,3-s.count).map((x,i)=>`<button type="button" data-on="act" data-i="${i}">${x}</button>`).join('')}</div>
  ${btn('취소','close')}</div>`,{items:s.open?items:changed[s.action]||items}),
 line:s=>['준비물 알림의 액션 시트를 화면 아래에 띄워 ',s.count?'고정과 읽음 표시':'고정, 읽음 표시, 보관',' 중 하나를 고르게 하고, 취소 버튼은 아래에 따로 놓아 주세요.'],
 on:{act(api,b){api.set({action:+b.dataset.i,open:false},actions[b.dataset.i])},close:cancel},
 mount:cancelOnEscape,
 note:s=>s.open?'':(['준비물 알림을 맨 위에 고정했습니다.','준비물 알림을 읽음으로 표시했습니다.','준비물 알림을 보관함으로 옮겼습니다.'][s.action]||'')
})

const pages=[
 ['알림장',ic('notebook',18),items],
 ['출석',ic('users',18),[['가온','출석'],['나래','출석'],['다온','출석']]],
 ['퀴즈',ic('trophy',18),[['덧셈 퀴즈','다섯 문제'],['뺄셈 퀴즈','세 문제']]],
 ['급식표',ic('utensils',18),[['월요일','비빔밥, 미역국'],['화요일','현미밥, 두부조림']]]
]
demo('drawer',{
 init:{open:true,at:0},
 knobs:{right:['나오는 쪽',['왼쪽','오른쪽']],wide:['폭',['화면의 2/3','거의 전체']],clear:['뒤 어둡게',['예','아니요']]},
 html:s=>screen(s,`<div class="ua-scrim" data-on="close" style="opacity:${s.clear?0:1}"></div>
  <div class="ua-panel ua-windows-drawer is-${s.right?'right':'left'}" style="width:${s.wide?91:66.67}%" role="dialog" aria-label="우리 반 메뉴"${tag('드로어',s.right?'right':'left')}>
  <div class="ua-hd"><b>우리 반</b>${closeX()}</div>
  ${pages.map(([label,icon],i)=>`<button type="button" class="ua-b" data-on="visit" data-i="${i}"${i===s.at?' aria-current="page"':''}>${icon}${label}</button>`).join('')}</div>`,
  {title:'우리 반 '+pages[s.at][0],items:pages[s.at][2]}),
 line:s=>['우리 반 메뉴를 화면 ',s.right?'오른쪽':'왼쪽','에서 나오는 드로어로 만들고, ',s.wide?'화면을 거의 다':'화면 폭의 3분의 2를',' 덮게 해 주세요. 열린 동안 뒤 화면은 ',s.clear?'밝게 유지해':'어둡게 해',' 주세요.'],
 on:{visit(api,b){api.set({at:+b.dataset.i,open:false},pages[b.dataset.i][0]+' 화면입니다.')}}
})

demo('side-sheet',{
 init:{open:true,at:0},
 knobs:{names:['표시 내용',['알림과 명단','알림만']]},
 html:(s,u)=>desk(`<div class="ua-windows-split">
  <div><b>알림 목록</b>${items.slice(1).map(([title],i)=>`<button type="button" data-i="${i}" data-on="detail" aria-expanded="${s.open&&s.at===i}" aria-controls="${u}-detail">${title}${ic('chevron-right',16)}</button>`).join('')}</div>
  <div class="ua-windows-detail" role="group" aria-label="알림 내용" id="${u}-detail"${s.open?tag('사이드 시트','right'):' hidden'}>
   <div class="ua-hd"><b>내용</b>${closeX()}</div><div aria-live="polite"><b>${items[s.at+1][0]}</b><p>${items[s.at+1][1]}</p>
   ${s.names?'':`<b>읽은 사람</b><p>${['가온, 나래','다온','나래, 라온'][s.at]}</p>`}</div></div></div>`),
 line:s=>['알림을 고르면 목록 폭을 줄이고 오른쪽에 사이드 시트를 열어 ',s.names?'알림 내용만':'알림 내용과 읽은 사람 명단을',' 보여 주세요.'],
 on:{detail(api,b){
   const at=+b.dataset.i,open=!api.s.open||api.s.at!==at
   api.set({open,at},open?items[at+1].join(', '):'사이드 시트를 닫았습니다.')
  },
  close(api){api.set({open:false});focus(api,`[data-i="${api.s.at}"]`)}}
})

// 같은 알림 버튼에 붙여서 안에 동작이 있는지 비교합니다.
const position=['자리',['위','아래','오른쪽']]
const bell=(s,u,tip)=>{
 const label=s.mute?'알림 켜기':'알림 끄기'
 const attrs=tip?`aria-label="준비물 알림" aria-pressed="${!s.mute}" aria-describedby="${u}-tip"`:
  `aria-label="준비물 알림 설정" aria-haspopup="dialog" aria-expanded="${s.open}"${s.open?` aria-controls="${u}-pop"`:''}`
 const bubble=tip?`<span role="tooltip" id="${u}-tip" class="ua-windows-tip ua-windows-tail"${tag('툴팁')}>${label}</span>`:
  s.open?`<div class="ua-panel ua-windows-pop${s.plain?'':' ua-windows-tail'}" id="${u}-pop" role="dialog" aria-label="준비물 알림 설정"${tag('팝오버')}>
   <div class="ua-hd"><b>준비물 알림</b>${closeX()}</div>${btn(label,'mute','is-main is-wide')}</div>`:''
 const anchor=`<div class="ua-windows-anchor" data-pos="${s.pos}">
  <button type="button" class="ua-b" data-on="bell" ${attrs}>${ic(s.mute?'bell-off':'bell',22)}</button>${bubble}</div>`
 return phone('',{page:page({body:`<div class="ua-windows-bell">${note(['준비물',s.mute?'알림 꺼짐':'알림 켜짐'])}${anchor}
  <div class="ua-windows-foot">${tip?btn('보기','preview'):note(items[2])}</div></div>`})})
}
const shutPop=(api,patch={})=>{api.set({open:false,...patch});focus(api,'[data-on=bell]')}
demo('popover',{
 init:{open:true},
 knobs:{pos:position,plain:['꼬리',['있음','없음']]},
 html:(s,u)=>bell(s,u,false),
 line:s=>['준비물 알림 버튼을 누르면 바로 ',position[1][s.pos],'에 ',s.plain?'꼬리가 없는':'꼬리가 달린',' 팝오버를 띄워 주세요. 안에서 알림을 켜거나 끄게 하고, 바깥을 누르면 닫아 주세요.'],
 on:{bell(api){if(api.s.open)shutPop(api);else{api.set({open:true});focus(api,'[data-on=mute]')}},
  close:api=>shutPop(api),mute(api){shutPop(api,{mute:!api.s.mute});api.say(api.s.mute?'알림을 껐습니다.':'알림을 켰습니다.')}},
 mount(box,api){
  if(!api.s.open)return
  escape(api,()=>shutPop(api))
  listen(api,box,'click',e=>{
   if(e.target.closest('.ua-windows-anchor'))return
   const i=api.all('[data-on=page]').indexOf(e.target.closest('[data-on=page]'))
   api.set({open:false})
   api.all('[data-on=page]')[i]?.click()
  })
 }
})
demo('tooltip',{
 knobs:{pos:position,wait:['뜨는 때',['바로','잠깐 뒤']]},
 html:(s,u)=>bell(s,u,true),
 line:s=>['준비물 알림 버튼에 마우스를 올리거나 키보드로 초점을 맞추면 버튼 ',position[1][s.pos],'에 동작 이름을 알려 주는 툴팁을 ',s.wait?'0.7초 뒤에':'바로',' 띄워 주세요.'],
 note:()=>'종에 마우스를 올리거나 Tab으로 이동합니다. 휴대폰에서는 보기를 누릅니다.',
 on:{bell(api){api.set({mute:!api.s.mute},api.s.mute?'알림을 켰습니다.':'알림을 껐습니다.')}},
 mount(box,api){
  const tip=api.el('[role=tooltip]'),trigger=api.el('[data-on=bell]'),area=trigger.parentElement
  let timer
  const hide=()=>{clearTimeout(timer);tip.classList.add('is-off')}
  const show=()=>{
   hide()
   const reveal=()=>tip.classList.remove('is-off')
   if(api.s.wait)timer=api.after(700,reveal)
   else reveal()
  }
  listen(api,area,'pointerenter',e=>{if(e.pointerType!=='touch')show()})
  listen(api,area,'pointerleave',()=>{if(!trigger.matches(':focus-visible'))hide()})
  listen(api,trigger,'focus',show)
  listen(api,trigger,'blur',()=>{if(!area.matches(':hover'))hide()})
  listen(api,api.el('[data-on=preview]'),'click',show)
  listen(api,box,'click',e=>{if(e.target.closest('[data-on=page]'))hide()})
  escape(api,hide)
  show()
 }
})

demo('scrim',{
 init:{open:true},
 knobs:{shade:{label:'진하기',min:0,max:60,step:5,value:40,unit:'%'},stay:['막을 누르면',['닫기','그대로']]},
 html:s=>screen(s,`<div class="ua-scrim ua-windows-shade" style="opacity:${s.shade/100}" data-on="${s.stay?'insist':'close'}"></div>
  <i class="ua-windows-spot"${tag('스크림','left')}></i>
  <div class="ua-panel is-center" role="dialog" aria-label="준비물"><div class="ua-hd"><b>준비물</b>${closeX()}</div>
  <p class="ua-sub">색연필, 풀, 가위</p></div>`),
 on:{insist},
 mount(box,api){
  // 막대는 선택 버튼과 달리 닫힌 창을 자동으로 열지 않습니다.
  if(api.s.open||!box.dataset.shade)box.dataset.shade=api.s.shade
  else if(+box.dataset.shade!==api.s.shade)api.after(0,()=>api.set({open:true}))
 },
 line:s=>['준비물 창 뒤에 검은 막인 스크림을 깔고 불투명도를 ',s.shade+'%','로 맞춰 주세요. 막을 누르면 창이 ',s.stay?'그대로 남게':'닫히게',' 해 주세요.'],
 note:s=>s.open?(s.stay?'막을 눌러도 창이 남습니다.':'창 뒤의 막을 누르면 창이 닫힙니다.'):''
})

const sums=['3 + 2','4 + 5','6 + 1']
const inks=['var(--px-tone-teal)','var(--px-tone-purple)','var(--px-accent)']
const photo=i=>`<svg viewBox="0 0 180 122" aria-hidden="true">
 <rect width="180" height="122" fill="var(--px-tone-orange-soft)"/>
 <rect x="9" y="8" width="162" height="78" rx="4" fill="${inks[i]}"/>
 <text x="90" y="44" text-anchor="middle" fill="var(--px-bg-canvas)">${sums[i]} = ?</text>
 <path d="M22 75h23M52 75h6" stroke="var(--px-bg-canvas)" stroke-width="4" stroke-linecap="round"/>
 ${[0,1,2].map(j=>`<g transform="translate(${33+j*57} ${i===j?76:88})">
  <circle cy="48" r="29" fill="${inks[(i+j+1)%3]}"/>
  <circle r="21" fill="var(--px-text-primary)"/><circle cy="4" r="17" fill="var(--px-tone-orange-soft)"/>
  <path d="M-18 -3Q-4 -4 3 -12Q10 -4 18 -5Q12 -21 0 -20Q-17 -19 -18 -3" fill="var(--px-text-primary)"/>
  <g fill="var(--px-text-primary)"><circle cx="-7" cy="3" r="1.7"/><circle cx="7" cy="3" r="1.7"/></g>
  <path d="M-4 10q4 5 8 0" fill="none" stroke="var(--px-text-primary)" stroke-width="2" stroke-linecap="round"/></g>`).join('')}</svg>`
const thumbs=s=>sums.map((sum,i)=>`<button type="button" data-on="photo" data-i="${i}" aria-label="${i+1}번 사진, ${sum}"${s.open&&s.at===i?' aria-current="true"':''}>${photo(i)}${s.open?'':`<b>${i+1}번 문제</b>`}</button>`).join('')
const exitPhoto=api=>{api.set({open:false});focus(api,`[data-i="${api.s.at}"]`)}
const stepPhoto=(api,d)=>{
 const at=(api.s.at+d+3)%3
 api.set({at},`${at+1}번 사진, ${sums[at]}`)
}
demo('lightbox',{
 init:{open:true,at:0},
 knobs:{strip:['사진 목록',['숨기기','아래에 표시']]},
 html:s=>phone(s.open?`<div class="ua-windows-light" role="dialog" aria-label="퀴즈 사진 크게 보기">
  <div class="ua-hd"><b>퀴즈 시간</b>${closeX()}</div>
  <div class="ua-windows-photo" role="img" aria-label="${sums[s.at]} 퀴즈를 푸는 우리 반"${tag('라이트박스')}>${photo(s.at)}</div>
  <div class="ua-hd">${btn(ic('chevron-left',18)+'이전','prev')}<span>${s.at+1} / 3</span>${btn('다음'+ic('chevron-right',18),'next')}</div>
  ${s.strip?`<div class="ua-windows-strip">${thumbs(s)}</div>`:''}</div>`:'',
  {page:s.open?'':page({title:'퀴즈 사진',body:`<div class="ua-windows-gallery">${thumbs(s)}</div>`})}),
 line:s=>['퀴즈 사진을 누르면 화면을 가득 덮는 라이트박스에서 크게 보고 이전과 다음으로 넘기게 해 주세요. 아래에는 ',s.strip?'작은 사진 목록도 보여':'사진 순서만 표시해',' 주세요.'],
 on:{photo(api,b){const entering=!api.s.open;api.set({open:true,at:+b.dataset.i},b.getAttribute('aria-label'));if(entering)focus(api,'.ua-x')},
  prev:api=>stepPhoto(api,-1),next:api=>stepPhoto(api,1),close:exitPhoto},
 mount(box,api){
  if(!api.s.open)return
  escape(api,()=>exitPhoto(api))
  listen(api,box,'keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();stepPhoto(api,e.key==='ArrowRight'?1:-1)
  })
 }
})

const hints=[
 [ic('file-text',20),'문제','누를 때마다 덧셈 문제가 바뀝니다.'],
 [ic('timer',20),'시간','문제를 풀 시간을 고릅니다.'],
 [ic('check',20),'정답','덧셈의 답을 확인합니다.']
]
const endTour=api=>{api.set({open:false,step:0},'안내를 마쳤습니다.');focus(api,'[data-on=tool]')}
const advance=api=>api.s.step===2?endTour(api):api.set({step:api.s.step+1},hints[api.s.step+1][2])
demo('coachmark',{
 init:{open:true,step:0,q:0},
 knobs:{skip:['건너뛰기',['보이기','숨기기']]},
 html:s=>phone(`<div class="ua-windows-quiz">${appBar('덧셈 퀴즈')}
  <div class="ua-windows-tools">${hints.map(([icon,title],i)=>`<button type="button" data-on="tool" data-i="${i}"${s.open?(s.step===i?' class="ua-windows-lit"':' inert'):''}>${icon}${title}</button>`).join('')}</div>
  <div class="ua-windows-sum">${sums[s.q]} = ${s.answer?[5,9,7][s.q]:'?'}<p class="ua-sub">푸는 시간 ${s.long?20:10}초</p></div></div>
  ${s.open?`${scrim()}<div role="dialog" aria-label="퀴즈 사용 안내" class="ua-panel ua-windows-hint" style="--at:${(s.step+.5)*100/3}%"${tag('코치마크')}>
  <div class="ua-hd"><b>${hints[s.step][1]}</b><span>${s.step+1} / 3</span></div>
  <p>${hints[s.step][2]}</p><div class="ua-btns">${s.skip?'':btn('건너뛰기','skip')}${btn(s.step===2?'마침':'다음','next','is-main')}</div></div>`:''}`,{page:''}),
 line:s=>['덧셈 퀴즈를 처음 열면 코치마크로 문제, 시간, 정답 버튼을 차례로 비춰 사용법을 알려 주세요. ',s.skip?'다음 버튼만':'다음과 건너뛰기 버튼을',' 넣어 주세요.'],
 on:{skip:endTour,next:advance,tool(api,b){
  if(api.s.open){advance(api);focus(api,'.ua-windows-lit');return}
  const s=api.s
  api.set([{q:(s.q+1)%3,answer:false},{long:!s.long},{answer:!s.answer}][b.dataset.i])
 }},
 mount(box,api){if(api.s.open)escape(api,()=>endTour(api))}
})

// 실제 Tab은 도감 탐색에 남겨 두고, 그림 속 테두리만 옮깁니다.
const stops=['닫기','취소','제출','알림장','과제']
const count=s=>s.free?5:3
const current=s=>s.i%count(s)
const where=s=>`${current(s)>2?'뒤 화면':'창 안'}의 ${current(s)+1}번 ${stops[current(s)]} 버튼`
demo('focus-trap',{
 init:{i:0},
 knobs:{free:['가두기',['함','안 함']]},
 html:s=>{
  const target=i=>`<span class="ua-b${current(s)===i?' ua-windows-focus':''}">${i<count(s)?`<b>${i+1}</b>`:''}${i?stops[i]:ic('x',16)}</span>`
  return phone(`<div class="ua-windows-trap" role="img" aria-label="현재 초점은 ${where(s)}에 있습니다.">
   <div class="ua-hd">${target(3)}${target(4)}</div>
   <div class="ua-panel is-center"${tag(s.free?'포커스 트랩 해제':'포커스 트랩')}><div class="ua-hd"><b>과제 제출</b>${target(0)}</div>
   <p class="ua-sub">제출합니까?</p><div class="ua-btns">${target(1)}${target(2)}</div></div></div>
   <div class="ua-windows-foot">${btn('Tab 한 번','tab','is-main is-big')}</div>`,{page:''})
 },
 line:s=>['과제 제출 창의 포커스 트랩을 ',s.free?'끄고':'켜고',', Tab을 누를 때마다 초점이 ',s.free?'창 밖의 알림장과 과제까지 이동하게':'창 안에서 닫기, 취소, 제출 순서로 돌게',' 해 주세요.'],
 note:s=>`현재 ${where(s)}에 초점이 있습니다.`,
 on:{tab(api){const i=(current(api.s)+1)%count(api.s);api.set({i},where({...api.s,i}))}}
})
})
