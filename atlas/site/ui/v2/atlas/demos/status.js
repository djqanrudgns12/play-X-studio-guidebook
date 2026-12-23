// 상태와 알림
UIA.push(({demo,phone,btn,ic,tag})=>{
demo('toast',{
 init:{open:true},
 knobs:{at:['자리',['아래','위']],time:['머무는 시간',['3초','5초']]},
 html:s=>phone(`<div class="ua-status-save">${btn('알림장 저장','open','is-main is-wide')}</div>${s.open?`<div class="ua-status-toast ${s.at?'is-top':''}" role="group" aria-label="토스트"${tag('토스트','right')}>${ic('check',16)}<span>알림장을 저장했습니다</span></div>`:''}`,{items:[['준비물','색연필, 풀, 가위'],['독서 기록장','월요일까지']]}),
 line:s=>['저장이 끝나면 화면 ',s.at?'위쪽':'아래쪽','에 “알림장을 저장했습니다”라는 토스트를 띄우고, 누르지 않아도 ',s.time?'5초':'3초',' 뒤에 저절로 사라지게 해 주세요.'],
 on:{open:api=>api.set({open:true},'알림장을 저장했습니다')},
 mount(box,api){if(api.s.open&&!api.reduced)api.after(api.s.time?5000:3000,()=>api.set({open:false}))}
})
})

UIA.push(({demo,phone,appBar,note,notes,board,btn,ic,tag,closeX})=>{
const panel=(body,cls='')=>board(body,'ua-status-panel '+cls)
const action=(label,on,cls='')=>btn(label,on,'is-big '+cls)
const listen=(api,el,event,fn)=>el.addEventListener(event,fn,{signal:api.signal})
// 견본판 아래쪽의 짧은 시연도 눈에 들어왔을 때부터 시간을 잽니다.
function whenVisible(api,start,target=api.box){
 const {signal}=api
 const watch=new IntersectionObserver(entries=>{
  if(!signal.aborted&&entries.some(e=>e.intersectionRatio>=.5)){watch.disconnect();start()}
 },{threshold:.5})
 watch.observe(target)
 signal.addEventListener('abort',()=>watch.disconnect(),{once:true})
}

demo('snackbar',{
 init:{open:true,restored:false},
 knobs:{undo:['버튼',['되돌리기','없음']],time:['머무는 시간',['4초','8초']]},
 html:s=>phone(s.open?`<div class="ua-status-snack" style="--stay:${s.time?8:4}s"${tag('스낵바','left')}>
  <span role="status">알림을 지웠습니다.</span>${s.undo?'':btn('되돌리기','undo')}</div>`:'',{
  body:(!s.open&&s.restored?`<div class="ua-status-row"><b>준비물</b>${btn(ic('trash',16)+'지우기','remove')}</div>`:'')+notes(1)+note(['독서 기록장','금요일까지'])+
   (!s.open&&!s.restored?btn('처음 목록 보기','undo','is-wide ua-status-reset'):'')
 }),
 line:s=>['알림을 지우면 화면 아래에 스낵바를 ',s.time?'8초':'4초',' 동안 띄우고, ',s.undo?'버튼 없이 지웠다는 글만 보여':'되돌리기 버튼으로 지운 알림을 복원하게 해',' 주세요.'],
 note:s=>s.open?'준비물 알림을 지웠습니다.':s.restored?'준비물 알림을 다시 지울 수 있습니다.':'시간이 지나도 지운 알림은 돌아오지 않습니다.',
 on:{
  undo(api){api.set({open:false,restored:true},'준비물 알림을 복원했습니다.');api.el('[data-on=remove]').focus()},
  remove(api,el,e){api.set({open:true,restored:false},'준비물 알림을 지웠습니다.');if(!e.detail)api.el('[data-on=undo]')?.focus()}
 },
 mount(box,api){
  const bar=api.el('.ua-status-snack')
  if(!bar)return
  whenVisible(api,()=>{
   bar.classList.add('is-running')
   const expire=()=>api.set({open:false,restored:false})
   api.after(api.s.time?8000:4000,()=>{
    if(bar.matches(':focus-within'))listen(api,bar,'focusout',()=>api.after(0,expire))
    else expire()
   })
  },bar)
 }
})

const warnings=['내일은 도시락을 챙깁니다.','급식 시간이 바뀌었습니다.','급식표를 열 수 없습니다.']
demo('banner',{
 init:{open:true},
 knobs:{kind:['종류',['안내','주의','오류']],close:['닫기',['있음','없음']]},
 html:s=>phone('',{page:`${s.open||s.close?`<div class="ua-status-banner is-${s.kind}"${tag('안내 띠')}>
  ${[ic('info',18),ic('triangle-exclamation-point',18),ic('circle-x',18)][s.kind]}<b role="${s.kind===2?'alert':'status'}">${warnings[s.kind]}</b>${s.close?'':closeX('안내 띠 닫기')}</div>`:''}
  <div class="ua-status-page">${appBar()}${notes(2)}</div>`}),
 line:s=>['알림장 맨 위에 ',['도시락 준비를 알리는 파란색','급식 시간 변경을 알리는 주황색 주의','급식표를 열 수 없다고 알리는 빨간색 오류'][s.kind],' 안내 띠를 두고, ',s.close?'닫기 버튼 없이 계속 보이게':'오른쪽 닫기 버튼을 누를 때까지 보이게',' 해 주세요.']
})

demo('badge',{
 init:{open:true},again:false,
 knobs:{shape:['모양',['숫자','점','글자']]},
 html:s=>panel(`<button type="button" class="ua-status-bell" data-on="read" aria-label="${s.open?'새 알림 3개 읽기':'새 알림 다시 보기'}">
  ${ic('bell',40)}${s.open?`<span class="ua-status-badge is-${s.shape}"${tag('배지')}>${['3','','새 글'][s.shape]}</span>`:''}</button>
  <span class="ua-sub" role="status">${s.open?'새 알림 3개':'모두 읽었습니다.'}</span>`,'ua-status-center'),
 note:s=>s.open?'종을 누르면 읽은 것으로 표시합니다.':'종을 누르면 새 알림이 다시 옵니다.',
 line:s=>['알림장 종 그림 오른쪽 위에 ',['읽지 않은 알림 수를 적은','작은 점 모양의','“새 글”이라고 적은'][s.shape],' 배지를 붙이고, 종을 누르면 배지가 사라지게 해 주세요.'],
 on:{read:api=>api.set({open:!api.s.open},api.s.open?'모두 읽었습니다.':'새 알림이 3개 있습니다.')}
})

demo('hover',{
 knobs:{change:['바뀌는 것',['색','떠오름','테두리']],speed:['빠르기',['빠르게','천천히']]},
 html:(s,u)=>panel(`<div class="ua-status-hover is-${s.change}" style="--speed:${s.speed?'650ms':'120ms'}"${tag('호버')}>
  <button type="button" data-on="more" aria-expanded="false" aria-controls="${u}-list">${ic('notebook',24)}<span><b>내일 준비물</b><span id="${u}-list" hidden>색연필, 풀, 가위</span></span>${ic('chevron-down',18)}</button>${ic('mouse-pointer-2',24)}</div>
  <button type="button" data-on="preview" class="ua-b is-big" aria-pressed="false">${ic('mouse-pointer-2',16)}올린 모습 보기</button>`),
 note:()=>'휴대폰에서는 손가락을 올려도 호버가 작동하지 않아 버튼으로 미리 봅니다.',
 line:s=>['알림 카드에 마우스를 올리면 ',['배경이 연한 파랑으로 바뀌는','카드가 살짝 떠오르는','파란 테두리가 생기는'][s.change],' 호버 효과를 ',s.speed?'천천히':'빠르게',' 보여 주고, 마우스를 떼면 원래대로 돌려 주세요.'],
 on:{
  more(api,el){const sub=el.querySelector('span span');sub.hidden=!sub.hidden;el.setAttribute('aria-expanded',!sub.hidden)},
  preview(api,el){el.setAttribute('aria-pressed',api.el('.ua-status-hover').classList.toggle('is-preview'))}
 },
 mount(box,api){
  if(api.reduced)return
  const card=api.el('.ua-status-hover')
  let touched=false
  const stop=()=>{touched=true;card.classList.remove('is-auto')}
  listen(api,card,'pointerenter',stop)
  listen(api,box,'focusin',stop)
  listen(api,box,'pointerdown',stop)
  whenVisible(api,()=>{
   api.after(240,()=>{if(!touched)card.classList.add('is-auto')})
   api.after(1900,stop)
  })
 }
})

const names=['가온','나래','다온']
demo('focus',{
 init:{at:0,present:[]},
 knobs:{width:['두께',['2px','4px']],gap:['간격',['띄움','붙음']]},
 html:s=>panel(`<b>출석 확인</b><div class="ua-status-focus" style="--ring:${s.width?4:2}px;--gap:${s.gap?0:4}px">
  ${names.map((n,i)=>`<button type="button" class="ua-b" data-on="attend" data-i="${i}" aria-pressed="${s.present.includes(i)}"${s.at===i?tag('포커스'):''}>${n}</button>`).join('')}</div>
  ${action('다음으로','next')}`),
 note:()=>'Tab 키로 옮겨 봅니다. 테두리를 지우면 키보드로 누를 곳을 찾기 어렵습니다.',
 line:s=>['출석부에서 Tab 키를 누를 때마다 다음 이름 버튼으로 포커스를 옮기고, ',s.width?'4px':'2px',' 두께의 파란 테두리를 ',s.gap?'버튼에 붙여':'버튼에서 4px 띄워',' 표시해 주세요.'],
 on:{
  next(api){api.set({at:(api.s.at+1)%names.length});api.all('[data-on=attend]')[api.s.at].focus()},
  attend(api,el){const at=+el.dataset.i,a=api.s.present,was=a.includes(at)
   api.set({at,present:was?a.filter(i=>i!==at):[...a,at]},names[at]+(was?' 출석을 취소했습니다.':' 출석을 확인했습니다.'))}
 },
 mount(box,api){
  listen(api,box,'focusin',e=>{
   const at=+e.target.dataset.i
   if(Number.isInteger(at)&&at!==api.s.at&&e.target.matches(':focus-visible'))api.set({at})
  })
 }
})

demo('pressed',{
 knobs:{look:['누를 때',['작아짐','짙어짐']]},
 html:s=>panel(`<div class="ua-status-press is-${s.look}">
  <div class="ua-status-samples">${['평소','올림','누름'].map((v,i)=>`<span><i${i===2?tag('눌림'):''}>${ic('plus',18)}</i>${v}</span>`).join('')}</div>
  ${action(ic('pointer',18)+'1점 더하기','point','is-main')}<output>0점</output></div>`),
 note:()=>'버튼이나 스페이스 키를 누르고 있으면 눌린 모습이 유지됩니다.',
 line:s=>['수업 게임에서 1점 더하기 버튼을 누르는 동안만 ',s.look?'색이 짙어지는':'크기가 작아지는',' 눌림 효과를 주고, 손을 떼면 원래대로 돌려 주세요.'],
 on:{point(api){const out=api.el('output');out.value=(parseInt(out.value)+1)+'점'}},
 mount(box,api){
  const b=api.el('[data-on=point]')
  listen(api,b,'keydown',e=>{if(e.key==='Enter'||e.key===' '){if(e.repeat)e.preventDefault();b.classList.add('is-down')}})
  for(const name of ['keyup','blur'])listen(api,b,name,()=>b.classList.remove('is-down'))
 }
})

demo('disabled',{
 knobs:{look:['모습',['흐리게','회색']],why:['까닭 글',['있음','없음']]},
 html:(s,u)=>panel(`<b>독서 기록장 제출</b>
  <label class="ua-status-check"><input type="checkbox" data-on="confirm" required${s.ready?' checked':''}>이름을 적었습니다.</label>
  <div${tag(s.ready?'활성':'비활성')}><button type="button" data-on="submit" class="ua-b is-main is-big is-wide ua-status-disabled is-${s.look}"${s.ready?'':' disabled'} aria-describedby="${u}-why">과제 제출</button></div>
  <span class="ua-sub" role="status" id="${u}-why">${s.ready?'제출할 수 있습니다.':s.sent?'독서 기록장을 제출했습니다.':s.why?'':'이름을 확인해야 제출할 수 있습니다.'}</span>`),
 line:s=>['이름 확인란에 표시할 때까지 과제 제출 버튼을 비활성 상태로 두고 ',s.look?'회색으로':'흐리게',' 보여 주세요. ',s.why?'버튼 아래 설명은 생략해':'버튼 아래에 제출할 수 없는 까닭을 적어',' 주세요.'],
 mount(box,api){
  listen(api,api.el('input'),'change',e=>api.set({ready:e.target.checked,sent:false},e.target.checked?'제출할 수 있습니다.':'제출할 수 없습니다.'))
 },
 on:{submit(api){api.set({ready:false,sent:true},'독서 기록장을 제출했습니다.');api.el('input').focus()}}
})

demo('read-only',{
 html:()=>panel(`<div class="ua-status-row"><b>퀴즈 참여 번호</b>${ic('lock-keyhole',18)}</div>${['읽기 전용','비활성'].map((label,i)=>`<label class="ua-status-field">${i?'선택 불가':'선택과 복사 가능'}
  <input class="ua-in" value="482 165" aria-label="퀴즈 참여 번호, ${label}" ${i?'disabled':'readonly'}${tag(label)}></label>`).join('')}`),
 line:()=>['퀴즈 참여 번호를 ', '읽기 전용',' 칸에 넣어, 번호를 고쳐 쓸 수는 없어도 선택해서 복사할 수 있게 해 주세요.'],
 note:()=>'위 칸을 누르면 번호 전체가 선택됩니다. 아래 칸으로는 Tab 키로 이동할 수 없습니다.',
 mount(box,api){const input=api.el('[readonly]');listen(api,input,'click',()=>input.select())}
})

demo('selected',{
 init:{chosen:[0,2]},
 knobs:{one:['고르는 수',['여러 개','한 개']]},
 html:(s,u)=>{
  const chosen=s.one?s.chosen.slice(0,1):s.chosen
  return panel(`<div class="ua-status-row"><b>오늘의 퀴즈</b><output>${chosen.length}개 선택</output></div>
   <div class="ua-status-choices" role="${s.one?'radiogroup':'group'}" aria-label="오늘의 퀴즈">${['그림 퀴즈','초성 퀴즈','소리 퀴즈'].map((v,i)=>
    `<label class="ua-status-choice"${i===chosen[0]?tag('선택'):''}><input type="${s.one?'radio':'checkbox'}" name="${u}-quiz" data-on="choose" data-i="${i}"${chosen.includes(i)?' checked':''}>${v}${ic('check',20)}</label>`).join('')}</div>`)
 },
 line:s=>['오늘의 퀴즈를 카드에서 ',s.one?'하나만':'여러 개',' 고를 수 있게 하고, 선택한 카드에는 파란색과 체크 표시를 함께 쓰고 위에는 고른 개수를 보여 주세요.'],
 mount(box,api){
  listen(api,box,'change',()=>{
   const chosen=api.all('input:checked').map(el=>+el.dataset.i)
   api.set({chosen},chosen.length+'개를 선택했습니다.')
  })
 }
})

const message=(label,icon,title,sub,button,kind='')=>panel(`<div class="ua-status-message ${kind}"${label?tag(label):''}>
 <span>${icon}</span><b role="${kind==='is-error'?'alert':'status'}">${title}</b><p class="ua-sub">${sub}</p>${action(button,'flip',label?'is-main':'')}</div>`,'ua-status-center')
const flip={on:{flip(api){api.set({done:!api.s.done});api.say(api.el('b').textContent)}}}

demo('error-state',{
 ...flip,
 knobs:{cause:['까닭',['연결 끊김','점검 중']]},
 html:s=>!s.done?message('오류 상태',s.cause?ic('cloud-off',32):ic('wifi-off',32),'알림장 저장에 실패했습니다.',s.cause?'저장 공간을 점검하고 있습니다.':'인터넷 연결이 끊겼습니다.','다시 시도','is-error')
  :message('',ic('circle-check',32),'알림장을 저장했습니다.','준비물 안내','오류 다시 보기'),
 line:s=>['알림장 저장에 실패하면 오류 상태 화면에 ',s.cause?'저장 공간을 점검 중이라고':'인터넷 연결이 끊겼다고',' 알리고, 다시 시도 버튼으로 같은 내용을 저장하게 해 주세요.']
})

demo('success-state',{
 ...flip,
 knobs:{next:['다음 할 일',['제출물 보기','과제 목록']]},
 html:s=>!s.done?message('성공 상태',ic('circle-check-big',32),'과제를 제출했습니다.','독서 기록장',s.next?'과제 목록 보기':'제출물 보기','is-success')
  :message('',s.next?ic('list-checks',32):ic('book-open',32),s.next?'남은 과제':'제출한 독서 기록장',s.next?'수학 퀴즈 5문제':'가장 좋아하는 장면을 그렸습니다.','완료 화면 보기'),
 line:s=>['과제를 제출하면 성공 상태 화면에 체크 표시와 과제 이름을 보여 주고, ',s.next?'남은 과제 목록':'방금 제출한 내용','을 볼 수 있는 버튼을 넣어 주세요.']
})

demo('empty-state',{
 ...flip,
 knobs:{guide:['빈 화면',['그림과 안내','아무것도 없음']]},
 html:s=>s.guide?panel(''):s.done?message('',ic('notebook',32),'독서 기록장','금요일까지 제출','빈 상태 다시 보기')
  :message('빈 상태',ic('inbox',36),'아직 과제가 없습니다.','첫 과제로 독서 기록장을 만듭니다.',ic('plus',18)+'첫 과제 만들기'),
 line:s=>['과제 목록이 비어 있을 때 빈 상태 화면에 ',s.guide?'아무것도 표시하지 말아':'그림과 비어 있는 까닭을 보여 주고 첫 과제 만들기 버튼을 넣어',' 주세요.']
})

function move(api,from,to){
 const order=[...api.s.order]
 if(to<0||to>=order.length||from===to)return
 const [item]=order.splice(from,1)
 order.splice(to,0,item)
 api.set({order,item,moved:true},item+' 카드를 '+(to+1)+'번째로 옮겼습니다.')
}
demo('dragged-state',{
 init:{order:['그림','초성','소리'],item:'초성'},
 html:s=>panel(`<b>퀴즈 순서</b><ol class="ua-status-order${s.moved?' is-resting':''}" tabindex="-1">${s.order.map((item,i)=>
  `<li><div class="ua-status-card"${item===s.item?tag(s.moved?'옮긴 카드':'드래그 상태'):''}>
   <span>${ic('grip-vertical',18)}${item}</span>
   ${['위로','아래로'].map((dir,d)=>`<button type="button" data-i="${item}" data-on="${d?'down':'up'}" aria-label="${item} 퀴즈 ${dir}" aria-disabled="${i===(d?2:0)}">${d?ic('arrow-down',18):ic('arrow-up',18)}</button>`).join('')}</div></li>`).join('')}</ol>`),
 note:()=>'카드 왼쪽을 끌거나 오른쪽 버튼과 위아래 방향키로 순서를 바꿉니다.',
 line:()=>['퀴즈 순서를 바꿀 때 드래그 상태인 카드는 살짝 띄우고, 놓을 자리는 점선으로 표시해 주세요. 위아래 버튼으로도 옮기게 해 주세요.'],
 on:{up:(api,b)=>step(api,b,-1),down:(api,b)=>step(api,b,1)},
 mount(box,api){
  const list=api.el('ol'),slots=api.all('li'),cards=api.all('.ua-status-card')
  let drag
  const end=cancel=>{
   if(!drag)return
   const {from,to,id}=drag;drag=null
   if(list.hasPointerCapture(id))list.releasePointerCapture(id)
   list.classList.remove('is-moving')
   for(const el of [...slots,...cards]){el.classList.remove('is-drag','is-drop');el.style.transform=''}
   if(!cancel&&from!==to){
    move(api,from,to)
    api.all('.ua-status-card')[to].querySelector('[aria-disabled=false]').focus({preventScroll:true})
   }
  }
  listen(api,list,'pointerdown',e=>{
   const card=e.target.closest('.ua-status-card')
   if(!card||e.target.closest('button')||e.button!==0||drag)return
   const from=cards.indexOf(card)
   list.focus({preventScroll:true})
   list.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,from,to:from,y:e.clientY,h:slots[1].offsetTop-slots[0].offsetTop}
   list.classList.add('is-moving');card.classList.add('is-drag');slots[from].classList.add('is-drop')
  })
  listen(api,list,'pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const {from,y,h}=drag,dy=Math.max(-from*h,Math.min((cards.length-1-from)*h,e.clientY-y))
   const to=drag.to=from+Math.round(dy/h)
   cards.forEach((card,i)=>{
    const shift=i>from&&i<=to?-h:i<from&&i>=to?h:0
    card.style.transform=`translateY(${i===from?dy:shift}px)${i===from?' scale(.96)':''}`
    slots[i].classList.toggle('is-drop',i===to)
   })
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(api,list,event,e=>{if(e.pointerId===drag?.id)end(event!=='pointerup')})
  listen(api,list,'keydown',e=>{
   if(e.key==='Escape'&&drag){e.preventDefault();e.stopPropagation();end(true)}
   else if(['ArrowUp','ArrowDown'].includes(e.key)&&!drag&&e.target.dataset.i){e.preventDefault();step(api,e.target,e.key==='ArrowUp'?-1:1)}
  })
 }
})
function step(api,b,d){const i=api.s.order.indexOf(b.dataset.i);move(api,i,i+d)}

// 첫 그림이 준비된 다음에 한 번만 움직이고, 결과가 나오면 같은 자리에서 다시 시작합니다.
const loading={
 init:{open:true},again:false,
 on:{open(api,el,e){
  api.set({open:true},'다시 불러옵니다.')
  if(!e.detail)api.el('.ua-status-loading').focus({preventScroll:true})
 }},
 mount(box,api){
  if(!api.s.open)return
  whenVisible(api,()=>{
   if(!api.reduced)api.el('.ua-status-loading').classList.add('is-running')
   api.after(3200,()=>api.set({open:false},'불러왔습니다.'))
  })
 }
}
demo('spinner',{
 ...loading,
 knobs:{size:['크기',['버튼 안','화면 가운데']],text:['글자',['있음','없음']]},
 html:s=>{
  const spin=`<span class="ua-status-spin" aria-hidden="true"${tag('스피너')}><i></i></span>${s.text?'':'불러오는 중'}`
  return panel(`<b>오늘의 퀴즈</b><div class="ua-status-loading ua-status-loadbox" tabindex="-1" role="status" aria-busy="${s.open}" aria-label="${s.open?'퀴즈를 불러오는 중':'퀴즈 준비 완료'}">
   ${s.open?s.size?spin:`<button type="button" class="ua-b is-main is-big" aria-label="퀴즈를 불러오는 중" disabled>${spin}</button>`
   :`${ic('circle-check',28)}<b>그림 퀴즈 5문제</b>${action('다시 불러오기','open')}`}</div>`,'ua-status-center')
 },
 line:s=>['퀴즈를 불러오는 동안 ',s.size?'화면 가운데에 큰':'버튼 안에 작은',' 스피너를 돌리고, ',s.text?'글자는 생략한 뒤':'“불러오는 중”을 함께 표시한 뒤',' 준비가 끝나면 퀴즈를 보여 주세요.']
})

demo('skeleton-screen',{
 ...loading,
 knobs:{shape:['모양',['목록','카드']],motion:['움직임',['은은한 빛','정지']]},
 html:s=>{
  const data=[[ic('pencil',22),'준비물','색연필, 풀, 가위'],[ic('utensils',22),'내일 급식','비빔밥과 미역국'],[ic('book-open',22),'독서 기록장','금요일까지']]
  return panel(`<b>우리 반 알림장</b>
   <div class="ua-status-loading ua-status-feed${s.shape?' is-card':''}${s.motion?'':' is-shine'}" tabindex="-1" role="group" aria-label="알림장" aria-busy="${s.open}"${s.open?tag('스켈레톤'):''}>
   ${data.slice(0,s.shape?1:3).map(([icon,title,sub])=>`<div><i>${s.open?'':icon}</i><b>${s.open?'':title}</b><span>${s.open?'':sub}</span></div>`).join('')}</div>
   ${s.open?'<span role="status">알림을 불러오는 중입니다.</span>':action('다시 불러오기','open')}`)
 },
 line:s=>['알림장을 불러올 때 ',s.shape?'카드':'목록','의 그림과 글 자리에 ',s.motion?'움직이지 않는':'은은한 빛이 지나가는',' 회색 스켈레톤을 보여 주고, 같은 자리에 내용을 채워 주세요.']
})

demo('progress-bar',{
 knobs:{shape:['모양',['막대','동그라미']],number:['숫자',['있음','없음']]},
 html:s=>panel(`<b>독서 기록장 올리기</b>
  <div class="ua-status-meter${s.shape?' is-circle':''}" role="progressbar" aria-label="과제 올리기" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100"${tag('진행률 막대')}>
   <i></i>${s.shape?'<i></i>':''}${s.number?'':'<b>60%</b>'}</div>
  <span class="ua-sub" role="status">올리기를 누르면 시작합니다.</span>${action('올리기','upload')}`,'ua-status-center'),
 line:s=>['과제를 올릴 때 ',s.shape?'동그라미':'가로 막대',' 모양의 진행률 막대를 0%부터 100%까지 채우고, ',s.number?'숫자는 생략해':'진행률을 숫자로도 보여',' 주세요.'],
 on:{upload(api,b){
  const gauge=api.el('[role=progressbar]'),num=gauge.querySelector('b'),info=api.el('[role=status]')
  b.setAttribute('aria-disabled',true);info.textContent='파일을 올리는 중입니다.'
  const tick=n=>{
   gauge.setAttribute('aria-valuenow',n);gauge.style.setProperty('--value',n)
   if(num)num.textContent=n+'%'
   if(n<100)api.after(25,()=>tick(n+1))
   else{info.textContent='파일을 올렸습니다.';b.removeAttribute('aria-disabled');b.textContent='다시 올리기'}
  }
  tick(0)
 }}
})
})
