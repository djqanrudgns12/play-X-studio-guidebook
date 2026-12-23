// 누르고 고르기
UIA.push(({demo,board,btn,esc,tag,ic,phone,desk,notes,appBar,note})=>{
demo('text-input',{
 knobs:{help:['도움말',['칸 아래','없음']],check:['확인하는 때',['적는 동안','칸을 떠날 때']]},
 html:(s,u)=>board(`<div class="ua-input-field"><label for="${u}-n"${tag('라벨','left')}>모둠 이름</label>
  <input class="ua-in" id="${u}-n" maxlength="20" autocomplete="off" placeholder="예: 햇살 모둠" aria-describedby="${u}-h"${tag('입력칸','right')}>
  <p class="ua-input-help" id="${u}-h"${s.help?'':tag('도움말','left')}>${s.help?'':'두 글자부터 여덟 글자까지 적습니다.'}</p></div>`),
 line:s=>['모둠 이름을 적는 입력칸을 만들고, 칸 위에 이름표를 늘 보이게 하고, ',s.help?'도움말 없이':'칸 아래에 글자 수 도움말을 두고',' ',s.check?'칸을 떠날 때':'적는 동안',' 글자 수를 확인해 빨간 글씨로 알려 주세요.'],
 // 한글을 조합하는 동안에는 검사하지 않습니다. 다시 그리지 않고 글자만 바꿉니다.
 mount(box,api){
  const input=box.querySelector('input'),help=box.querySelector('.ua-input-help'),base=help.textContent,o={signal:api.signal}
  const check=()=>{const n=[...input.value.trim()].length,bad=n>0&&(n<2||n>8)
   input.setAttribute('aria-invalid',bad);help.classList.toggle('is-bad',bad);help.textContent=bad?(n<2?'두 글자부터 적습니다.':'여덟 글자까지 적습니다.'):n?'쓸 수 있는 이름입니다.':base}
  input.addEventListener('input',e=>{if(!e.isComposing&&!api.s.check)check()},o)
  input.addEventListener('compositionend',()=>{if(!api.s.check)check()},o)
  input.addEventListener('blur',check,o)
 }
})

const panel=(html,cls='')=>board(html,'ua-input-panel '+cls)
const B=(text,attr='',cls='')=>`<button type="button" class="ua-b ${cls}" ${attr}>${text}</button>`
const row=(html,attr='')=>`<div class="ua-input-row" ${attr}>${html}</div>`
const listen=(a,el,type,fn)=>el.addEventListener(type,fn,{signal:a.signal})
const stop=e=>{e.preventDefault();e.stopPropagation()}
const clamp=(v,max)=>Math.max(0,Math.min(v,max))
const seq=n=>Array.from({length:n},(_,i)=>i)
const blue='ua-input-blue'
const trigger=u=>`aria-haspopup="menu" aria-controls="${u}-m" aria-expanded="false"`
const menu=(u,items,label,choice=false)=>`<div class="ua-input-menu" role="menu" aria-label="${label}" id="${u}-m" hidden>${items.map((x,i)=>B(x,`role="menuitem${choice?'radio':''}" tabindex="-1"${choice?` aria-checked="${!i}"`:''}`)).join('')}</div>`

// 세 메뉴는 여는 위치만 다르고, 닫을 때는 열었던 곳으로 돌아갑니다.
function menus(a,choose){
 const box=a.box,m=a.el('[role=menu]'),items=[...m.children],keys=a.all('[aria-haspopup]')
 let source=keys[0]
 function show(b,index=0,e){
  source=b;m.hidden=false
  keys.forEach(x=>x.setAttribute('aria-expanded',true))
  if(m.parentElement.matches('.ua-input-desk')){
   const r=m.parentElement.getBoundingClientRect(),p=b.getBoundingClientRect()
   m.style.left=clamp((e?.clientX??p.left)-r.left,r.width-m.offsetWidth)+'px'
   m.style.top=clamp((e?.clientY??p.bottom)-r.top,r.height-m.offsetHeight)+'px'
  }
  items.at(index).focus({preventScroll:true})
 }
 function close(back){
  m.hidden=true;keys.forEach(x=>x.setAttribute('aria-expanded',false))
  if(back)source.focus()
 }
 for(const b of keys){
  listen(a,b,'click',e=>{
   if(e.detail&&b.hasAttribute('data-file')&&!m.hidden)return
   if(m.hidden)show(b);else close(true)
  })
  listen(a,b,'keydown',e=>{
   if(['ArrowDown','ArrowUp','ContextMenu'].includes(e.key)||e.shiftKey&&e.key==='F10'){
    stop(e);show(b,e.key==='ArrowUp'?-1:0)
   }
  })
 }
 listen(a,box,'keydown',e=>{
  if(m.hidden)return
  if(e.key==='Escape'){stop(e);close(true);return}
  if(e.key==='Tab'){close(true);return}
  const i=items.indexOf(e.target),n=items.length
  const j={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key]
  if(j!=null){stop(e);items[j].focus()}
 })
 items.forEach((b,i)=>listen(a,b,'click',()=>{if(!a.s.keep)close(true);choose(i,b,items)}))
 listen(a,box,'focusout',e=>{if(!box.contains(e.relatedTarget))close(false)})
 listen(a,box,'pointerdown',e=>{if(!e.target.closest('[aria-haspopup],[role=menu]'))close(false)})
 return show
}
demo('dropdown',{
 knobs:{up:['펼치는 방향',['아래','위']],keep:['고른 뒤',['닫기','열어 두기']]},
 html:(s,u)=>panel(`<div class="ua-input-pop${s.up?' is-up':''}">
 ${B(`<span>퀴즈 과목 · 국어</span>${ic(s.up?'chevron-up':'chevron-down',18)}`,trigger(u)+tag('드롭다운'),blue+' is-wide')}
 ${menu(u,['국어','수학','과학'],'퀴즈 과목',true)}
 <p class="ua-sub">${s.keep?'골라도 목록이 열려 있습니다.':'고르면 목록이 닫힙니다.'}</p></div>`),
 line:s=>['퀴즈 과목 버튼을 누르면 드롭다운이 ',s.up?'위로':'아래로',' 펼쳐지고, 과목을 고르면 목록을 ',s.keep?'열어 둔 채':'닫고',' 버튼에 고른 과목을 표시해 주세요.'],
 mount(box,a){menus(a,(i,b,items)=>{
  items.forEach(x=>x.setAttribute('aria-checked',x===b))
  a.el('span').textContent='퀴즈 과목 · '+b.textContent
 })}
})
const actions=(u,s)=>menu(u,[ic('pencil',16)+'수정',ic('pin',16)+(s.pin?'고정 해제':'고정'),ic('trash',16)+'삭제'],'더 보기')
function card(s,u,file){
 const name=esc(s.name??(file?'독서 기록장.pdf':'금요일 준비물'))
 const title=(s.pin?ic('pin',16):'')+name
 if(s.gone)return row('삭제했습니다.'+btn('되돌리기','undo'))
 if(s.edit)return `<label for="${u}-edit">제목 수정</label><input class="ua-in" id="${u}-edit" maxlength="18" value="${name}">${row(btn('취소','cancel')+btn('저장','save','is-main'))}`
 if(file)return B(ic('file-text',28)+title,`data-file ${trigger(u)}`,blue)+B('메뉴 열기',trigger(u)+tag('컨텍스트 메뉴'))+actions(u,s)
 return `<div class="ua-input-pop"><div class="ua-hd ua-input-card"><div><b>${title}</b><p class="ua-sub">색연필, 풀, 가위</p></div>${B(ic('ellipsis-vertical',22),trigger(u)+` aria-label="알림 더 보기"`+tag('케밥 메뉴'),blue)}</div>${actions(u,s)}</div>`
}
const cardOps={
 on:{undo:a=>a.set({gone:false}),cancel:a=>a.set({edit:false}),save:a=>a.set({name:a.el('input').value.trim()||a.s.name,edit:false})},
 mount(box,a){
  const input=a.el('input')
  if(input){
   listen(a,input,'keydown',e=>{
    if(!e.isComposing&&['Enter','Escape'].includes(e.key)){stop(e);a.el(e.key==='Enter'?'[data-on=save]':'[data-on=cancel]').click()}
   })
   return
  }
  if(a.s.gone)return
  const show=menus(a,i=>{
   a.set([{edit:true},{pin:!a.s.pin},{gone:true}][i])
   if(!i)a.el('input').select()
  })
  const file=a.el('[data-file]')
  if(!file)return
  let press
  listen(a,file,'contextmenu',e=>{stop(e);press=null;show(file,0,e.clientX||e.clientY?e:null)})
  listen(a,file,'pointerdown',e=>{
   if(e.button)return
   press=e
   a.after(500,()=>{if(press===e)show(file,0,e)})
  })
  for(const t of ['pointerup','pointerleave','pointercancel'])listen(a,file,t,()=>{press=null})
 }
}
demo('context-menu',{...cardOps,
 html:(s,u)=>desk(`<div class="ua-input-desk">${card(s,u,true)}</div>`,{title:'제출한 과제'}),
 note:()=>'파일을 마우스 오른쪽 버튼으로 누르거나 길게 누릅니다. 키보드에서는 Shift와 F10을 함께 누릅니다.',
 line:()=>['제출한 과제 파일을 ','오른쪽 버튼으로 누르거나 길게 누른 자리','에 수정, 고정, 삭제가 있는 컨텍스트 메뉴를 띄워 주세요.']
})
demo('kebab-menu',{...cardOps,html:(s,u)=>panel(card(s,u,false)),
 line:()=>['알림 카드 오른쪽에 ','세로 점 세 개','로 된 케밥 메뉴를 넣고 누르면 수정, 고정, 삭제를 보여 주세요.']
})

const submit={act(a,b){a.cap(b.textContent==='제출'||b.textContent==='과제 제출'?'과제를 제출했습니다.':b.textContent.endsWith('저장')?'과제를 임시 저장했습니다.':'제출을 취소했습니다.')}}
demo('cta-button',{
 knobs:{long:['글자',['과제 제출','제출']],wide:['폭',['화면 폭','글자만큼']],dock:['자리',['글 아래','화면 아래 고정']]},
 html:s=>phone('',{title:'독서 기록장',body:`<div class="ua-input-card">읽은 책과 느낀 점을 적었습니다.<p class="ua-sub">독서 기록장.pdf</p></div>
 <div class="${s.dock?'ua-input-dock':'ua-btns'}">${B(s.long?'제출':'과제 제출','data-on="act"'+tag('CTA'),'is-main is-big'+(s.wide?'':' is-wide'))}</div>`}),
 line:s=>['과제 제출 화면에서 가장 눈에 띄는 CTA 버튼에 “',s.long?'제출':'과제 제출','”이라고 쓰고, 폭은 ',s.wide?'글자에':'화면에',' 맞춰 ',s.dock?'화면 아래에 고정해':'글 아래에 놓아',' 주세요.'],on:submit
})
const action=(x,cls,label)=>B(x,'data-on="act"'+(label?tag(label):''),cls)
demo('secondary-button',{
 knobs:{alt:['보조 동작',['임시 저장','취소']]},
 html:s=>panel('<b>독서 기록장 제출</b>'+row(action(s.alt?'취소':'임시 저장',blue,'보조 버튼')+action('제출','is-main'))),
 line:s=>['과제 제출 버튼 왼쪽에 ',s.alt?'취소':'임시 저장',' 보조 버튼을 놓고 제출 버튼보다 연한 색으로 채워 주세요.'],on:submit
})
demo('ghost-button',{
 knobs:{text:['모양',['테두리만','글자만']]},
 html:s=>panel('<b>과제 제출</b>'+row(action('취소',s.text?'is-text':'ua-input-outline','고스트 버튼')+action('저장')+action('제출','ua-input-dark'))),
 line:s=>['과제 제출 화면에서 취소는 배경을 비운 고스트 버튼으로 만들고 ',s.text?'글자만':'테두리와 글자만',' 파랗게 보여 주세요.'],on:submit
})
demo('icon-button',{
 knobs:{tip:['이름 안내',['툴팁 켜기','툴팁 끄기']]},
 html:(s,u)=>panel(row('알림장'+`<div class="ua-input-icon">${B(ic(s.off?'bell-off':'bell',22),`data-on="bell" aria-label="알림 받기"${s.tip?'':` aria-describedby="${u}-tip"`} aria-pressed="${!s.off}"`+tag('아이콘 버튼'),s.off?blue:'is-main')}${s.tip?'':`<span id="${u}-tip" role="tooltip">알림 받기</span>`}</div>`)),
 line:s=>['알림장에 종 모양 아이콘 버튼을 넣고, 화면 낭독기가 “알림 받기”라고 읽게 하고 툴팁은 ',s.tip?'숨겨':'보여',' 주세요.'],
 on:{bell:a=>a.set({off:!a.s.off},a.s.off?'알림을 켰습니다.':'알림을 껐습니다.')},
 mount(box,a){
  const tip=a.el('span')
  if(!tip)return
  listen(a,box,'keydown',e=>{if(e.key==='Escape')tip.hidden=true})
  for(const t of ['focus','pointerenter'])listen(a,a.el('button'),t,()=>tip.hidden=false)
 }
})
demo('fab',{
 knobs:{side:['자리',['오른쪽 아래','왼쪽 아래']]},
 html:s=>phone(s.write?`<div class="ua-page ua-input-compose">${appBar('새 알림')}<textarea class="ua-in" rows="4" maxlength="60" aria-label="알림 내용" placeholder="내일 준비물"></textarea>${row(btn('닫기','back')+btn('등록','post','is-main'))}</div>`:
 `<div class="ua-page ua-input-scroll">${appBar()}${s.post?note(['새 알림',s.post]):''}${notes()}${note(['과제 제출','목요일까지'])}</div>
 ${B(ic('plus',26),'aria-label="새 글" data-on="write"'+tag('FAB'),'is-main ua-input-fab'+(s.side?' is-left':''))}`,{page:''}),
 line:s=>['알림장 ',s.side?'왼쪽':'오른쪽',' 아래에 둥근 새 글 버튼(FAB)을 띄우고, 목록을 내려도 제자리에 있게 해 주세요.'],
 on:{write(a){a.set({write:true});a.el('textarea').focus()},back:a=>a.set({write:false}),
 post(a){const post=a.el('textarea').value.trim();if(post)a.set({write:false,post});else{a.cap('알림 내용을 적어 주세요.');a.el('textarea').focus()}}}
})

const layout=['배치',['세로','가로']]
const axis=s=>s.across?'가로로':'세로로'
const group=(html,what,s)=>`<div class="ua-input-choices${s.across?' is-row':''}" role="${what==='라디오'?'radiogroup':'group'}" aria-label="${what}"${tag(what)}>${html}</div>`
const option=(label,attr,type='checkbox')=>`<label><input type="${type}" ${attr}>${label}</label>`
demo('checkbox',{
 knobs:{all:['모두 고르기',['있음','없음']],across:layout},
 html:s=>panel(`<b>내일 준비물</b>${s.all?'':`<div class="ua-input-all">${option('모두 고르기','data-all')}</div>`}
 ${group(['연필','풀','가위'].map((x,i)=>option(x,i===1?'':'checked')).join(''),'체크박스',s)}<output class="ua-sub"></output>`),
 line:s=>['알림장 준비물에 여러 개를 고를 수 있는 체크박스를 ',axis(s),' 놓고, ',s.all?'모두 고르기는 빼':'모두 고르기를 넣어 일부만 고르면 가로줄로 표시해',' 주세요.'],
 mount(box,a){
  const all=a.el('[data-all]'),list=a.all('[role=group] input')
  function update(e){
   if(all&&e?.target===all)list.forEach(x=>x.checked=all.checked)
   const n=list.filter(x=>x.checked).length
   if(all){all.checked=n===3;all.indeterminate=n>0&&n<3}
   a.el('output').textContent=`준비물 3개 중 ${n}개를 골랐습니다.`
  }
  listen(a,box,'change',update);update()
 }
})
const radios=(u,items)=>items.map((x,i)=>option(x,`name="${u}-r" value="${i}"${i?'':' checked'}`,'radio')).join('')
demo('radio-button',{
 knobs:{card:['모양',['동그라미','카드']],across:layout},
 html:(s,u)=>panel(`<b>퀴즈 난이도</b><div class="${s.card?'ua-input-tiles':''}">${group(radios(u,['하','중','상']),'라디오',s)}</div><p class="ua-sub">세 단계 중 하나만 고릅니다.</p>`),
 line:s=>['퀴즈 난이도는 ',s.card?'카드':'동그라미',' 모양 라디오 버튼을 ',axis(s),' 놓고 한 번에 하나만 고르게 해 주세요.']
})
demo('toggle-switch',{
 knobs:{left:['자리',['글 오른쪽','글 왼쪽']],state:['상태 글자',['있음','없음']]},
 html:s=>panel(`<div class="ua-input-sound">${ic(s.mute?'volume-x':'volume-2',32)}퀴즈 효과음</div>
 ${B(`<i${tag('토글 스위치',s.left?'left':'right')}></i>소리${s.state?'':`<span>${s.mute?'꺼짐':'켜짐'}</span>`}`,`data-on="sound" role="switch" aria-label="소리" aria-checked="${!s.mute}"`,'ua-input-switch'+(s.left?' is-left':''))}`),
 line:s=>['퀴즈 소리 설정 글 ',s.left?'왼쪽에':'오른쪽에',' 토글 스위치를 놓고, 켜짐과 꺼짐을 ',s.state?'그림으로만':'그림과 글자로',' 표시해 누르는 즉시 반영해 주세요.'],
 on:{sound:a=>a.set({mute:!a.s.mute})}
})
demo('segmented-control',{
 knobs:{three:['개수',['둘','셋']],fit:['폭',['화면 폭','글자만큼']]},
 html:(s,u)=>panel(`<b>오늘 출석</b><div class="ua-input-seg${s.fit?' is-fit':''}" role="radiogroup" aria-label="출석 보기"${tag('세그먼트 컨트롤')}>${radios(u,s.three?['표','자리','요약']:['표','자리'])}</div>
 <div class="ua-input-roster" aria-live="polite"></div>`),
 line:s=>['출석부 위에 ',s.three?'표, 자리, 요약 세 칸':'표와 자리 두 칸','짜리 세그먼트 컨트롤을 ',s.fit?'글자에':'화면에',' 맞는 폭으로 놓고 고르면 아래 보기를 바꿔 주세요.'],
 mount(box,a){
  const view=a.el('.ua-input-roster')
  function change(){
   const i=+a.el(':checked').value
   view.classList.toggle('is-grid',i===1)
   view.innerHTML=i===2?'<b>출석 3명 · 결석 1명</b>':['가온','나래','다온','라온'].map((x,j)=>row(x+`<span>${j===2?'결석':'출석'}</span>`)).join('')
  }
  listen(a,box,'change',change);change()
 }
})

const field=(u,title,html,cls='')=>panel(`<div class="ua-input-field ${cls}"><label for="${u}-in">${title}</label>${html}</div>`)
const options=xs=>xs.map(x=>`<option>${x}</option>`).join('')
demo('select',{
 html:(s,u)=>field(u,'퀴즈 과목',`<select id="${u}-in" class="ua-in ua-input-outline"${tag('선택 상자')}>${options(['국어','수학','과학'])}</select>`),
 note:()=> '기기에 내장된 목록이 열립니다.',
 line:()=>['퀴즈 과목은 선택 상자를 눌러 ', '기기에서 제공하는 목록','에서 하나만 고르게 해 주세요.']
})
demo('combobox',{
 html:(s,u)=>field(u,'급식 메뉴 찾기',`<input class="ua-in ua-input-outline" id="${u}-in" role="combobox" aria-autocomplete="list" aria-controls="${u}-list" aria-expanded="true" placeholder="예: 밥" autocomplete="off"${tag('콤보박스')}>
 <div class="ua-input-list" role="listbox" aria-label="급식 메뉴" id="${u}-list">${['콩밥','비빔밥','미역국','떡국'].map((x,i)=>`<div role="option" aria-selected="false" id="${u}-o${i}">${x}</div>`).join('')}</div><p role="status" class="ua-sub"></p>`),
 line:()=>['급식표에 콤보박스를 넣고 ', '글자를 입력하면',' 그 글자가 들어간 메뉴만 펼쳐 골라 넣을 수 있게 해 주세요.'],
 mount(box,a){
  const input=a.el('input'),list=a.el('[role=listbox]'),items=[...list.children]
  let active,ime=false
  function mark(x){
   active=x
   for(const b of items)b.setAttribute('aria-selected',b===x)
   if(x)input.setAttribute('aria-activedescendant',x.id)
   else input.removeAttribute('aria-activedescendant')
  }
  function show(open=true){
   if(ime)return
   mark(null)
   for(const b of items)b.hidden=!b.textContent.includes(input.value.trim())
   list.hidden=!open||items.every(b=>b.hidden)
   input.setAttribute('aria-expanded',!list.hidden)
   a.el('p').textContent=open&&list.hidden?'해당 메뉴가 없습니다.':''
  }
  function pick(b){input.focus();input.value=b.textContent;show(false)}
  listen(a,input,'compositionstart',()=>{ime=true})
  listen(a,input,'compositionend',()=>{ime=false;show()})
  for(const t of ['input','focus','click'])listen(a,input,t,()=>show())
  listen(a,input,'blur',()=>show(false))
  listen(a,list,'pointerdown',e=>e.preventDefault())
  listen(a,list,'click',e=>{if(e.target.matches('[role=option]'))pick(e.target)})
  listen(a,input,'keydown',e=>{
   if(ime||e.isComposing)return
   if(e.key==='Escape'){stop(e);show(false)}
   if(e.key==='Enter'&&active){stop(e);pick(active)}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    stop(e);if(list.hidden)show()
    const l=items.filter(x=>!x.hidden),i=l.indexOf(active)
    mark(l[e.key==='ArrowDown'?Math.min(i+1,l.length-1):i<0?l.length-1:Math.max(0,i-1)])
   }
  })
 }
})
demo('slider',{
 knobs:{ticks:['눈금',['표시','숨김']]},
 html:(s,u)=>panel(`<div class="ua-input-card">준비물</div>${row(`<label for="${u}-r">글자 크기</label><output for="${u}-r"></output>`)}
 <div${tag('슬라이더')}><input id="${u}-r" class="ua-input-range" type="range" min="1" max="5" value="3">${s.ticks?'':row('12345'.split('').map(x=>`<span>${x}</span>`).join(''),'aria-hidden="true"')}</div>`),
 line:s=>['알림장 글자 크기는 ',s.ticks?'눈금 없는':'다섯 단계 눈금이 있는',' 슬라이더로 조절하고, 손잡이를 움직이면 글자와 단계 표시를 바로 바꿔 주세요.'],
 mount(box,a){
  const r=a.el('input')
  const update=()=>{
   a.el('.ua-input-card').style.fontSize=`var(--px-fs-${['caption','label','body-l','title2','title1'][r.value-1]})`
   a.el('output').textContent=r.value+'단계'
  }
  listen(a,r,'input',update);update()
 }
})
demo('label',{
 knobs:{side:['라벨 자리',['칸 위','칸 왼쪽']]},
 html:(s,u)=>field(u,`<span${tag('입력 라벨')}>과제명</span>`,`<input class="ua-in" id="${u}-in">`,'ua-input-label'+(s.side?' is-left':'')),
 note:()=> '과제명을 누르면 칸에 커서가 놓입니다.',
 line:s=>['과제명 입력 라벨을 칸 ',s.side?'왼쪽':'위','에 붙이고 라벨을 눌러도 바로 적을 수 있게 해 주세요.']
})
demo('placeholder',{
 knobs:{hint:['예시 글',['준비물','제출 기한']]},
 html:(s,u)=>field(u,'알림장 제목',`<input class="ua-in ua-input-outline" id="${u}-in" placeholder="예: ${s.hint?'금요일까지 과제 제출':'내일 준비물은 색연필'}"${tag('플레이스홀더')}>`),
 note:()=> '예시 글은 쓰기 시작하면 사라지므로 칸 위에 이름도 남겨 둡니다.',
 line:s=>['알림장 제목 칸에 “',s.hint?'금요일까지 과제 제출':'내일 준비물은 색연필','”을 플레이스홀더로 흐리게 넣고 입력하면 예시만 사라지게 해 주세요.']
})
demo('textarea',{
 knobs:{fixed:['높이',['글에 맞춰 늘어남','고정']]},
 html:(s,u)=>field(u,'알림장 내용',`<textarea id="${u}-in" class="ua-in ua-input-outline" rows="2" maxlength="120"${tag('여러 줄 입력칸')}>금요일 준비물입니다.\n색연필을 챙깁니다.\n가위와 풀도 필요합니다.</textarea><output class="ua-sub" for="${u}-in"></output>`),
 line:s=>['알림장에 여러 줄 입력칸을 넣고 ',s.fixed?'높이를 두 줄로 고정하고':'글에 맞춰 높이를 늘리고',' 칸 아래에는 글자 수를 표시해 주세요.'],
 mount(box,a){
  const t=a.el('textarea')
  const update=()=>{
   if(!a.s.fixed){t.style.height='auto';t.style.height=t.scrollHeight+2+'px'}
   a.el('output').textContent=`${t.value.length} / 120자`
  }
  listen(a,t,'input',update);update()
 }
})
demo('helper-error-text',{
 knobs:{sample:['처음 상태',['도움말','오류','성공']]},
 html:(s,u)=>field(u,'퀴즈 정답',`<input id="${u}-in" class="ua-in" aria-describedby="${u}-msg" value="${['','다','다람쥐'][s.sample]}">
 <div id="${u}-msg" role="status" class="ua-input-msg"${tag('도움말·오류 문구')}>${ic('info',18)}${ic('circle-x',18)}${ic('circle-check',18)}<span></span></div>`),
 line:s=>['퀴즈 정답 칸 아래에 입력 도움말과 오류 문구를 두고, ',['빈칸에는 세 글자 안내를','세 글자가 아니면 빨간 오류 표시를','세 글자면 초록색 확인 표시를'][s.sample],' 아이콘과 함께 보여 주세요.'],
 mount(box,a){
  const t=a.el('input'),m=a.el('[role=status]')
  function update(e){
   if(e?.isComposing)return
   const n=[...t.value.trim()].length,i=!n?0:n===3?2:1
   t.setAttribute('aria-invalid',i===1)
   m.dataset.state=i
   a.all('svg').forEach((x,j)=>x.style.display=i===j?'':'none')
   m.lastElementChild.textContent=['세 글자로 적습니다.','세 글자가 필요합니다.','세 글자를 채웠습니다.'][i]
  }
  listen(a,t,'input',update);listen(a,t,'compositionend',update);update()
 }
})

demo('date-picker',{
 knobs:{range:['고르는 범위',['하루','여러 날']]},
 html:(s,u)=>panel(`<b>과제 제출일</b>${B(ic('calendar',18)+`<span>3월 ${s.range?'9일부터 13일까지':'9일'}</span>`,`aria-expanded="true" aria-controls="${u}-cal"`+tag('날짜 선택기'),blue)}
 <table role="grid" id="${u}-cal" aria-multiselectable="${!!s.range}"><caption>2026년 3월</caption><thead><tr>${[...'일월화수목금토'].map(x=>`<th>${x}</th>`).join('')}</tr></thead>
 <tbody>${seq(5).map(w=>`<tr>${seq(7).map(i=>w*7+i+1).filter(d=>d<=31).map(d=>`<td><button type="button" aria-label="3월 ${d}일">${d}</button></td>`).join('')}</tr>`).join('')}</tbody></table>`,'ua-input-date'),
 line:s=>['과제 제출일을 누르면 달력이 열리는 날짜 선택기를 넣고 ',s.range?'첫날과 마지막 날을 눌러 여러 날을':'하루만',' 고르게 해 주세요.'],
 mount(box,a){
  const days=a.all('td button'),cal=a.el('table'),b=a.el('button'),range=a.s.range
  let start,cursor=8,saved=[8,range?12:8]
  function move(i){
   cursor=clamp(i,30)
   days.forEach((d,j)=>d.tabIndex=j===cursor?0:-1)
  }
  function paint(i,j){
   days.forEach((d,k)=>d.parentElement.setAttribute('aria-selected',k>=i&&k<=j))
   a.el('span').textContent=`3월 ${i+1}일`+(i!==j?`부터 ${j+1}일까지`:'')
  }
  function toggle(){
   if(start!=null){paint(...saved);move(saved[0]);start=null;a.cap('')}
   cal.hidden=!cal.hidden;b.setAttribute('aria-expanded',!cal.hidden)
   if(cal.hidden)b.focus();else days[cursor].focus()
  }
  move(8);paint(...saved)
  listen(a,b,'click',toggle)
  listen(a,box,'keydown',e=>{
   if(cal.hidden)return
   if(e.key==='Escape'){stop(e);toggle();return}
   const x=cursor%7,n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-x,End:6-x}[e.key]
   if(n!=null){stop(e);move(cursor+n);days[cursor].focus()}
  })
  days.forEach((d,i)=>listen(a,d,'click',()=>{
   move(i)
   if(range&&start==null){start=i;paint(i,i);a.cap('마지막 날을 고릅니다.');return}
   saved=[Math.min(start??i,i),Math.max(start??i,i)];paint(...saved);start=null;toggle()
   a.cap('제출일을 정했습니다.')
  }))
 }
})
const clock=(n,unit,step=1)=>`<select class="ua-in" aria-label="${unit}">${options(seq(n).map(i=>String(i*step).padStart(2,'0')+unit))}</select>`
demo('time-picker',{
 knobs:{half:['분 간격',['10분','30분']]},
 html:s=>panel(`<b>퀴즈 시작 시각</b>${row(ic('clock',20)+clock(24,'시')+clock(s.half?2:6,'분',s.half?30:10),tag('시간 선택기'))}<output class="ua-sub"></output>`),
 line:s=>['퀴즈 시작 시각을 정하는 시간 선택기에서 시와 분을 따로 고르고, 분은 ',s.half?'30분':'10분',' 간격으로 보여 주세요.'],
 mount(box,a){
  const [h,m]=a.all('select')
  h.selectedIndex=9;m.selectedIndex=1
  const update=()=>a.el('output').textContent=`${h.value} ${m.value}에 시작합니다.`
  listen(a,box,'change',update);update()
 }
})
demo('number-stepper',{
 html:()=>panel(`<b>퀴즈 모둠 수</b>${row(B(ic('minus',18),'aria-label="한 모둠 빼기"',blue)+`<b role="spinbutton" tabindex="0" aria-label="모둠 수" aria-valuemin="1" aria-valuemax="8"></b>`+B(ic('plus',18),'aria-label="한 모둠 더하기"',blue),tag('숫자 증감기'))}<p class="ua-sub">1모둠부터 8모둠까지 정합니다.</p>`),
 line:()=>['퀴즈 모둠 수에 숫자 증감기를 넣고 ', '1모둠에서는 빼기, 8모둠에서는 더하기',' 버튼을 누를 수 없게 해 주세요.'],
 mount(box,a){
  const [minus,plus]=a.all('button'),n=a.el('[role=spinbutton]')
  let v
  function set(i){
   v=clamp(i-1,7)+1;n.textContent=v;n.setAttribute('aria-valuenow',v)
   if((v===1&&minus.matches(':focus'))||(v===8&&plus.matches(':focus')))n.focus()
   minus.disabled=v===1;plus.disabled=v===8
  }
  set(4)
  listen(a,minus,'click',()=>set(v-1));listen(a,plus,'click',()=>set(v+1))
  listen(a,n,'keydown',e=>{
   const i={ArrowUp:v+1,ArrowDown:v-1,Home:1,End:8}[e.key]
   if(i){stop(e);set(i)}
  })
 }
})
demo('file-dropzone',{
 html:()=>panel(`<div class="ua-input-paper">${ic('file-text',20)}독서 기록장.pdf</div>
 ${B(ic('upload',22)+'여기에 놓거나 눌러 넣기',tag('파일 놓기 영역'),'ua-input-drop')}`),
 note:()=> '위의 과제 파일을 끌어 넣습니다. 실제 파일은 읽지 않습니다.',
 line:()=>['과제 제출 칸에 점선으로 파일 놓기 영역을 만들고 ', '파일을 끌어 올리면 파란색으로 채우고',' 눌러서도 넣을 수 있게 해 주세요.'],
 mount(box,a){
  const file=a.el('.ua-input-paper'),zone=a.el('button')
  let from,done=false
  const apply=()=>{
   done=!done;file.style.visibility=done?'hidden':''
   zone.classList.toggle('is-over',done)
   zone.lastChild.textContent=done?'독서 기록장.pdf 빼기':'여기에 놓거나 눌러 넣기'
   a.say(done?'과제를 넣었습니다.':'과제를 뺐습니다.')
  }
  function drag(e){
   if(!from)return
   file.style.transform=`translate3d(${e.clientX-from.clientX}px,${e.clientY-from.clientY}px,0)`
   const r=zone.getBoundingClientRect()
   zone.classList.toggle('is-over',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)
  }
  listen(a,zone,'click',apply)
  listen(a,file,'pointerdown',e=>{if(!e.button){from=e;file.setPointerCapture(e.pointerId)}})
  listen(a,file,'pointermove',drag)
  listen(a,file,'pointerup',e=>{drag(e);if(from&&zone.matches('.is-over'))apply()})
  listen(a,file,'lostpointercapture',()=>{from=null;file.style.transform='';zone.classList.toggle('is-over',done)})
 }
})
const colors=['accent','tone-teal','tone-purple','tone-orange']
demo('color-picker',{
 html:(s,u)=>panel(`<div class="ua-input-card">퀴즈 1모둠</div><div class="ua-input-colors" role="radiogroup" aria-label="모둠 색"${tag('색상 선택기')}>${colors.map((c,i)=>`<label style="background:var(--px-${c})"><input type="radio" name="${u}-color" aria-label="${['파랑','청록','보라','주황'][i]}"${i?'':' checked'}>${ic('check',20)}</label>`).join('')}</div>`),
 line:()=>['퀴즈 모둠 카드 아래에 색상 선택기를 놓고 ', '색 조각을 고르는 즉시',' 카드에 그 색을 입혀 주세요.'],
 mount(box,a){
  const paint=()=>{
   const c=colors[a.all('input').indexOf(a.el(':checked'))],card=a.el('.ua-input-card')
   card.style.borderLeft=`10px solid var(--px-${c})`
   card.style.background=`var(--px-${c}-soft)`
  }
  listen(a,box,'change',paint);paint()
 }
})

demo('otp-input',{
 html:()=>panel(`<b>수업 게임 인증번호</b><div class="ua-input-code"${tag('인증번호 입력칸')}>${seq(6).map(i=>`<input class="ua-in" aria-label="${i+1}번째 숫자" inputmode="numeric" autocomplete="off">`).join('')}</div><output class="ua-sub">숫자 여섯 자리를 적습니다.</output>`),
 line:()=>['수업 게임 인증번호 입력칸을 ', '여섯 칸','으로 나누고 숫자를 치면 다음 칸으로 옮기고 붙여 넣으면 한 자리씩 나눠 주세요.'],
 mount(box,a){
  const list=a.all('input')
  function fill(i,s){
   const digits=s.replace(/\D/g,'')
   if(digits.length>=6)i=0
   for(const d of digits.slice(0,6-i))list[i++].value=d
   list[Math.min(i,5)].select()
   a.el('output').textContent=list.every(x=>x.value)?'여섯 자리를 채웠습니다.':'숫자 여섯 자리를 적습니다.'
  }
  list.forEach((x,i)=>{
   listen(a,x,'focus',()=>x.select())
   listen(a,x,'input',e=>{if(!e.isComposing){const v=x.value;x.value='';fill(i,e.data??v)}})
   listen(a,x,'paste',e=>{stop(e);fill(i,e.clipboardData.getData('text'))})
   listen(a,x,'keydown',e=>{
    if(e.isComposing)return
    if(e.key==='Backspace'){
     stop(e);const j=x.value?i:Math.max(0,i-1);list[j].value='';fill(Math.max(0,i-1),'')
    }
    if(['ArrowLeft','ArrowRight'].includes(e.key)){stop(e);list[clamp(i+(e.key==='ArrowLeft'?-1:1),5)].select()}
   })
  })
 }
})
demo('chip',{
 knobs:{remove:['쓰임',['고르기','지우기']]},again:'다시 보기',
 html:s=>panel(`<b>퀴즈 과목</b><div class="ua-input-chips"${tag('칩')}>${['국어','수학','과학'].map((x,i)=>B(x+(s.remove?ic('x',14):''),s.remove?`aria-label="${x} 지우기"`:`aria-pressed="${i===0}"`)).join('')}</div>`),
 line:s=>['퀴즈 과목을 둥근 칩으로 보여 주고 ',s.remove?'각 칩의 지우기 표시를 누르면 사라지게':'칩을 누를 때마다 선택과 해제가 번갈아 되게',' 해 주세요.'],
 mount(box,a){
  for(const b of a.all('button'))listen(a,b,'click',()=>{
   if(!a.s.remove){b.setAttribute('aria-pressed',!b.matches('[aria-pressed=true]'));return}
   const next=b.nextElementSibling||b.previousElementSibling
   b.remove()
   if(next)next.focus()
   else{a.el('.ua-input-chips').textContent='과목을 모두 지웠습니다.';a.root.querySelector('[data-again]').focus()}
  })
 }
})
const sizes=[44,24,56]
demo('touch-target',{
 knobs:{size:['한 변',['44px','24px','56px']]},
 html:s=>panel(`<div class="ua-input-aim"><button type="button" aria-label="알림 받기" style="width:${sizes[s.size]}px;height:${sizes[s.size]}px"${tag('터치 영역')}>${ic('bell',18)}</button><i hidden></i></div><output class="ua-sub">빗금 안팎을 눌러 봅니다.</output>`),
 line:s=>['알림장의 종 아이콘은 그대로 두고 터치 영역만 ',sizes[s.size]+'px',' 정사각형으로 맞춰 주세요.'],
 mount(box,a){
  const b=a.el('button'),dot=a.el('i'),area=dot.parentElement
  listen(a,area,'click',e=>{
   const hit=b.contains(e.target),r=area.getBoundingClientRect()
   dot.hidden=false;dot.classList.toggle('is-miss',!hit)
   dot.style.left=(e.detail?e.clientX-r.left:r.width/2)+'px'
   dot.style.top=(e.detail?e.clientY-r.top:r.height/2)+'px'
   a.el('output').textContent=hit?'맞았습니다.':'빗나갔습니다.'
  })
 }
})
})
