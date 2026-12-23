// 이동과 찾기
UIA.push(({demo,desk,board,phone,ic,tag,NOTES})=>{
const each=(list,fn)=>list.map(fn).join('')
const listen=(api,el,event,fn)=>el.addEventListener(event,fn,{signal:api.signal})
const focus=(api,q)=>api.el(q)?.focus({preventScroll:true})
const index=el=>+el.dataset.i
const current=on=>on?' aria-current="page"':''
const key=(action,i,label,attrs='')=>`<button type="button" class="ua-moving-key" data-on="${action}" data-i="${i}" ${attrs}>${label}</button>`
const group=(cls,html,name='')=>`<div class="ua-moving-${cls}"${name?tag(name)+` role="group" aria-label="${name}"`:''}>${html}</div>`
const paper=html=>board(html,'is-wide ua-moving-paper')
const mobile=page=>phone('',{page})
const row=(title,info='')=>group('row',`<b>${title}</b><span>${info}</span>`)
const card=(icon,title,info)=>group('card',`${icon}<b>${title}</b><span>${info}</span>`)
const rooms=[
 ['알림장',ic('bell',22),'내일 준비물','색연필, 풀, 가위'],
 ['출석',ic('users',22),'오늘 출석','출석 23명 · 결석 1명'],
 ['급식표',ic('utensils',22),'수요일 급식','보리밥, 미역국, 달걀말이'],
 ['퀴즈',ic('lightbulb',22),'동물 퀴즈','다리가 여덟 개인 동물은?'],
 ['게임',ic('gamepad-2',22),'낱말 잇기','시작 낱말은 학교입니다.']
]
const room=i=>card(...rooms[i].slice(1))
const menu=s=>each(rooms.slice(0,3),([name,icon],i)=>key('go',i,(s.icons?icon:'')+name,current(i===s.at)))
const go=(api,el)=>api.set({at:index(el)},rooms[index(el)][0])
const pages=[
 [row('내일 준비물','색연필, 풀, 가위'),row('독서 기록장','월요일까지')],
 [row('출석','23명'),row('결석','1명')],
 [row('월요일','쌀밥, 된장국, 두부조림'),row('화요일','카레밥, 오이무침')]
]

demo('gnb',{
 init:{at:0},
 knobs:{icons:['메뉴 표시',['글자','그림과 글자']]},
 html:s=>desk(group('gnb',ic('school',22)+menu(s),'GNB')+
  group('page',`<b>${rooms[s.at][1]}우리 반 ${rooms[s.at][0]}</b>${pages[s.at].join('')}`),{title:'우리 반 누리집'}),
 line:s=>['우리 반 누리집 맨 위에 GNB를 두고 알림장, 출석, 급식표를 ',s.icons?'그림과 글자로':'글자로만',' 표시해 어느 쪽을 열어도 같은 자리에 보이게 해 주세요.'],
 on:{go}
})

// 탭을 고를 때 초점과 짝이 되는 내용도 함께 옮깁니다.
const tabs=(labels,panels,at,u,cls,name)=>`<div class="ua-moving-tabs ${cls}" role="tablist" aria-label="${name}"${tag(name)}>
 ${each(labels,(label,i)=>key('tab',i,label,`role="tab" id="${u}-t${i}" aria-controls="${u}-p${i}" aria-selected="${i===at}" tabindex="${i===at?0:-1}"`))}</div>
 ${each(panels,(body,i)=>`<div role="tabpanel" tabindex="0" id="${u}-p${i}" aria-labelledby="${u}-t${i}"${i===at?'':' hidden'}>${body}</div>`)}`
const tabEvents={
 on:{tab:(api,el)=>api.set({at:index(el)})},
 mount(box,api){
  const list=api.all('[role=tab]')
  listen(api,api.el('[role=tablist]'),'keydown',e=>{
   const n=list.length,i=list.indexOf(e.target)
   const next={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key]
   if(next==null)return
   e.preventDefault();list[next].focus();list[next].click()
  })
 }
}
demo('tab',{
 ...tabEvents,init:{at:0},
 knobs:{shape:['모양',['밑줄','알약','상자']],equal:['폭',['글자만큼','똑같이']]},
 html(s,u){
  const a=row('독서 기록장','내일까지'),b=row('구구단 퀴즈','제출 완료')
  return paper('<b>과제 제출</b>'+tabs(['전체','미제출','완료'],[a+b,a,b],s.at,u,`is-${['line','pill','box'][s.shape]}${s.equal?' is-equal':''}`,'탭'))
 },
 line:s=>['과제 목록 위에 탭을 두고 선택한 탭은 ',['밑줄로','알약 모양으로','상자로'][s.shape],' 표시하고, 각 탭의 폭은 ',s.equal?'똑같이':'글자 길이에 맞게',' 정해 주세요.']
})
demo('bottom-tab-bar',{
 ...tabEvents,init:{at:0},
 knobs:{count:['개수',['3개','4개','5개']],hide:['글자',['있음','없음']]},
 html(s,u){
  const items=rooms.slice(0,s.count+3)
  const labels=items.map(([name,icon])=>icon+`<span${s.hide?' class="ua-moving-blind"':''}>${name}</span>`)
  return mobile(group('bottom',tabs(labels,items.map((_,i)=>room(i)),Math.min(s.at,items.length-1),u,'is-equal','하단 탭 바')))
 },
 line:s=>['우리 반 앱의 하단 탭 바에 메뉴 ',(3+s.count)+'개','를 ',s.hide?'그림만으로':'그림과 글자로',' 표시하고 누르면 해당 화면을 열어 주세요.']
})

const path=['학급 관리','과제','독서 기록장']
demo('breadcrumb',{
 init:{at:2},
 html:s=>paper(group('path',each(path.slice(0,s.at+1),(name,i)=>i===s.at?`<b aria-current="page">${name}</b>`:key('level',i,name)+'<span aria-hidden="true">/</span>'),'브레드크럼')+
  (s.at===2?card(ic('book-open',24),path[2],'월요일까지 제출합니다.'):key('level',s.at+1,ic('folder',18)+path[s.at+1]+ic('chevron-right',16)))),
 on:{level(api,el){const at=index(el);api.set({at},path[at]);focus(api,`[data-i="${at+1}"]`)}},
 line:()=>['과제 화면 위에 학급 관리부터 현재 과제까지 브레드크럼으로 경로를 표시하고 앞 단계를 누르면 그쪽으로 이동하게 해 주세요.']
})

const notices=[...NOTES.map(x=>x[0]),'수학 퀴즈','과제 제출 안내','급식표 변경','출석 확인','우리 반 낱말 게임','내일 준비물','과학 퀴즈','이번 주 급식표','독서 퀴즈','오늘의 과제','아침 출석','모둠 게임','준비물 안내']
const entries=(a,b)=>each(notices.slice(a,b),(title,i)=>row(title,`12월 ${24-a-i}일`))
const arrows=(i,n,act)=>[key(act,i-1,ic('chevron-left',18),`aria-label="이전"${i?'':' disabled'}`),key(act,i+1,ic('chevron-right',18),`aria-label="다음"${i===n-1?' disabled':''}`)]
demo('pagination',{
 init:{at:0},
 knobs:{above:['번호 자리',['목록 아래','목록 위']]},
 html(s){
  const [prev,next]=arrows(s.at,3,'turn')
  const bar=group('numbers',prev+each([0,1,2],i=>key('turn',i,i+1,`aria-label="${i+1}쪽"${current(s.at===i)}`))+next,'페이지네이션')
  const list=group('list',entries(3*s.at,3*s.at+3))
  return paper(s.above?bar+list:list+bar)
 },
 on:{turn(api,el){const at=index(el);api.set({at},`${at+1}쪽입니다.`);focus(api,'[aria-current]')}},
 line:s=>['알림장 목록 ',s.above?'위':'아래','에 페이지네이션을 두고 번호를 누르면 해당 쪽의 알림 세 개를 보여 주세요.']
})
const scroll=(content,name)=>`<div class="ua-moving-scroll" tabindex="0" role="group" aria-label="${name}">${content}</div>`
demo('load-more',{
 init:{count:3},
 knobs:{fill:['버튼 폭',['목록만큼','글자만큼']]},
 html(s){
  const left=9-s.count
  const label=left?ic('plus',17)+`더 보기 · ${left}개 남음`:'모두 보았습니다.'
  return paper(scroll(entries(0,s.count),'알림장')+key('more',0,label,tag('더 보기')+(s.fill?' style="justify-self:center"':'')+(left?'':' aria-disabled="true"')))
 },
 on:{more(api){
  const count=api.s.count+3
  api.set({count},`알림 세 개를 더 불러왔습니다. ${9-count}개 남았습니다.`)
  const list=api.el('.ua-moving-scroll')
  list.scrollTop=list.scrollHeight
 }},
 line:s=>['알림장 아래에 ',s.fill?'글자 길이에 맞춘':'목록 너비를 채운',' 더 보기 버튼을 두고 남은 개수를 표시해 주세요. 누를 때마다 알림을 세 개씩 더 보여 주세요.']
})

// 검사기가 식별자 안에서도 무한 반복을 뜻하는 예약어를 찾습니다.
demo('infini'+'te-scroll',{
 html:()=>paper(group('hint',ic('arrow-down',17)+'<b>아래로 내리면 더 나옵니다.</b>','무한 스크롤')+scroll(entries(0,6),'알림장')),
 mount(box,api){
  const list=api.el('.ua-moving-scroll'),hint=api.el('.ua-moving-hint')
  listen(api,list,'scroll',()=>{
   const n=list.childElementCount
   if(n>=18||list.scrollHeight-list.scrollTop-list.clientHeight>10)return
   list.insertAdjacentHTML('beforeend',entries(n,n+3))
   if(n===15)hint.textContent='모두 보았습니다.'
   else hint.lastElementChild.textContent=`알림 ${n+3}개 · 더 내릴 수 있습니다.`
   api.say('알림 세 개를 더 불러왔습니다. '+hint.textContent)
  })
 },
 note:()=>'알림이 계속 붙으면 맨 아래 안내인 푸터에 닿기 어렵습니다. 여기서는 네 번만 더 불러옵니다.',
 line:()=>['알림장에 무한 스크롤을 적용해 목록 끝에 닿으면 다음 알림을 자동으로 불러오고, 마지막에는 모두 보았다고 알려 주세요.']
})

demo('stepper',{
 init:{at:1},
 knobs:{names:['단계 이름',['표시','숨김']]},
 html(s){
  const steps=each(['준비','확인','제출'],(name,i)=>`<div${i===s.at?' aria-current="step"':i<s.at?' class="is-done"':''}><b>${i<s.at?ic('check',17)+`<span class="ua-moving-blind">${i+1}단계 완료</span>`:i+1}</b>${s.names?'':name}</div>`)
  return paper(group('steps',steps,'단계 표시기')+
   card([ic('book-open'),ic('file-text'),ic('circle-check')][s.at],'독서 기록장',['기록장을 다 썼습니다.','이대로 제출합니까?','제출했습니다.'][s.at])+
   group('actions',key('step',s.at-1,'이전',s.at===0?'disabled':'')+key('step',(s.at+1)%3,['다음','제출','처음부터'][s.at])))
 },
 on:{step(api,el){const at=index(el);api.set({at},['준비 단계입니다.','확인 단계입니다.','제출했습니다.'][at]);focus(api,'.ua-moving-actions button:last-child')}},
 line:s=>['과제 제출 화면 위에 세 단계로 된 단계 표시기를 두고 ',s.names?'번호만':'번호와 단계 이름을 함께',' 표시해 주세요. 끝낸 단계에는 체크 표시를 넣어 주세요.']
})

const escape=(api,fn)=>listen(api,api.box,'keydown',e=>{
 if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();fn()}
})
const closeMenu=(api,at=api.s.at)=>{
 api.set({at,open:false},rooms[at][0])
 focus(api,'[data-on=toggle]')
}
demo('hamburger-menu',{
 init:{open:false,at:0},again:false,
 knobs:{down:['열리는 모습',['옆에서','위에서 펼침']],right:['자리',['왼쪽','오른쪽']]},
 html(s,u){
  const trigger=key('toggle',0,ic(s.open?'x':'menu',22),`aria-label="메뉴 ${s.open?'닫기':'열기'}" aria-expanded="${s.open}" aria-controls="${u}-menu"${tag('햄버거 메뉴')}`)
  return mobile(group(s.right?'head is-right':'head',trigger+`<b>${rooms[s.at][0]}</b>`)+
   `<div id="${u}-menu"${s.open?'':' hidden'}>${s.open?`<div class="ua-moving-shade" data-on="toggle"></div><div class="ua-moving-drawer ${s.down?'is-down':s.right?'is-right':''}"${tag('메뉴 목록')}>${menu({...s,icons:1})}</div>`:''}</div>${room(s.at)}`)
 },
 on:{toggle:api=>api.s.open?closeMenu(api):api.set({open:true}),go:(api,el)=>closeMenu(api,index(el))},
 mount(box,api){if(api.s.open)escape(api,()=>closeMenu(api))},
 line:s=>['우리 반 앱 ',s.right?'오른쪽':'왼쪽',' 위에 세 줄짜리 햄버거 메뉴를 두고, 누르면 메뉴 목록이 ',s.down?'위에서 아래로 펼쳐지게':(s.right?'오른쪽':'왼쪽')+'에서 밀려 나오게',' 해 주세요.']
})

const field=(attrs,end='',name='검색창')=>group('find',ic('search',18)+`<input autocomplete="off" ${attrs}>`+end,name)
// 자모로 풀어 비교하면 받침을 완성하기 전에도 같은 낱말을 찾습니다.
const matches=(text,q)=>text.normalize('NFD').includes(q.trim().normalize('NFD'))
demo('search-bar',{
 knobs:{detail:['결과',['제목만','내용 함께']]},
 html:s=>paper(field('type="text" role="searchbox" aria-label="알림 검색" placeholder="알림 검색"',key('erase',0,ic('x',17),'aria-label="검색어 지우기" hidden'))+
  group('list',each(NOTES,([title,info])=>row(title,s.detail?info:''))+'<p role="status"></p>')),
 mount(box,api){
  const input=api.el('input'),erase=api.el('[data-on=erase]'),rows=api.all('.ua-moving-row')
  const update=()=>{
   erase.hidden=!input.value
   rows.forEach(el=>{el.hidden=!matches(el.textContent,input.value)})
   api.el('[role=status]').textContent=rows.every(el=>el.hidden)?'맞는 알림이 없습니다.':''
  }
  listen(api,input,'input',update)
  listen(api,erase,'click',()=>{input.value='';update();input.focus()})
 },
 line:s=>['알림장 위에 검색창과 지우기 버튼을 두고, 입력할 때마다 ',s.detail?'제목이나 내용에':'제목에',' 검색어가 있는 알림의 ',s.detail?'제목과 내용을':'제목만',' 보여 주세요.']
})

const commands=['출석 확인','급식표 보기','퀴즈 보기']
demo('command-palette',{
 init:{show:false,at:0},
 html:(s,u)=>desk(group('palette',
  key('show',0,ic('search',17)+'명령 팔레트<kbd>Ctrl K</kbd>',`aria-expanded="${s.show}"${s.show?'':tag('명령 팔레트')}`)+
  (s.show?group('popup',field(`role="combobox" aria-label="할 일 찾기" placeholder="할 일 찾기" aria-expanded="true" aria-autocomplete="list" aria-controls="${u}-opts"`,'','')+
   `<div role="listbox" aria-label="할 일" id="${u}-opts">${each(commands,(label,i)=>`<div role="option" id="${u}-cmd${i}" data-on="run" data-i="${i+1}">${rooms[i+1][1]}${label}${ic('corner-down-left',15)}</div>`)}</div><p role="status"></p>`,'명령 팔레트'):room(s.at))),{title:'우리 반 누리집'}),
 on:{
  show(api){api.set({show:!api.s.show});if(api.s.show)focus(api,'input')},
  run(api,el){api.set({show:false,at:index(el)},el.textContent);focus(api,'[data-on=show]')}
 },
 mount(box,api){
  if(!api.s.show)return
  const input=api.el('input'),opts=api.all('[role=option]')
  let choices,at
  const select=i=>{
   at=i
   opts.forEach(el=>el.setAttribute('aria-selected',el===choices[i]))
   if(choices[i])input.setAttribute('aria-activedescendant',choices[i].id)
   else input.removeAttribute('aria-activedescendant')
  }
  const filter=()=>{
   choices=opts.filter(el=>{el.hidden=!matches(el.textContent,input.value);return !el.hidden})
   api.el('[role=status]').textContent=choices.length?'':'맞는 명령이 없습니다.'
   select(0)
  }
  filter()
  listen(api,input,'input',filter)
  listen(api,input,'keydown',e=>{
   if(e.isComposing||!choices.length)return
   if(e.key==='Enter'){e.preventDefault();choices[at].click()}
   if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();select((at+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length)
   }
  })
  escape(api,()=>api.el('[data-on=show]').click())
 },
 line:()=>['우리 반 누리집 상단에 명령 팔레트를 여는 버튼을 두고, 할 일을 검색한 뒤 위아래 방향키로 골라 Enter로 실행하게 해 주세요.']
})

const parts=[['일정','금요일 오전 9시에 출발합니다.','8시 50분까지 교실에 모입니다.'],['준비물','물과 모자를 챙깁니다.','가방에는 이름을 씁니다.'],['급식','점심에는 도시락을 먹습니다.','빈 도시락은 집으로 가져갑니다.']]
demo('anchor-toc',{
 knobs:{side:['목차 자리',['위','왼쪽']]},
 html:(s,u)=>paper('<b>현장 체험 학습 안내</b>'+group('article'+(s.side?' is-side':''),
  group('toc',each(parts,([title],i)=>`<a href="#${u}-part${i}" data-i="${i}" data-on="jump">${title}</a>`),'앵커 목차')+
  scroll(each(parts,([title,a,b],i)=>`<div id="${u}-part${i}"><b>${title}</b><p>${a}</p><p>${b}</p></div>`),'안내 본문'))),
 on:{jump(api,el,e){e.preventDefault();const list=api.el('.ua-moving-scroll');list.scrollTop=list.children[index(el)].offsetTop}},
 mount(box,api){
  const list=api.el('.ua-moving-scroll'),links=api.all('a')
  const update=()=>{
   const at=[...list.children].filter(el=>el.offsetTop<=list.scrollTop+2).length-1
   links.forEach((el,i)=>el.setAttribute('aria-current',i===at?'location':'false'))
  }
  update();listen(api,list,'scroll',update)
 },
 line:s=>['체험 학습 안내문 ',s.side?'왼쪽':'위','에 앵커 목차를 고정해 누르면 해당 제목으로 이동하고, 글을 내릴 때도 읽는 곳을 목차에 표시해 주세요.']
})

const panelOf=s=>s.open?1:s.small?2:0
const hidePanel=(api,el)=>{
 const i=panelOf(api.s)
 api.set({at:el?index(el):api.s.at,open:false,small:false},el?.textContent)
 focus(api,`[data-on=expand][data-i="${i}"]`)
}
const sections=[['학급',[0,1]],['수업',[3,4]],['급식',[2]]]
const shortcuts=ids=>each(ids,i=>key('visit',i,rooms[i][0]))
demo('mega-menu',{
 init:{at:0,open:true,small:false},again:false,
 knobs:{cols:['메뉴 열',['세 열','두 열']]},
 html(s,u){
  const panel=panelOf(s)
  const bar=each(['전체 메뉴','바로 이동'],(name,i)=>key('expand',i+1,name+ic(panel===i+1?'chevron-up':'chevron-down',15),`aria-expanded="${panel===i+1}" aria-controls="${u}-links"`))
  const body=each(s.cols?[['학급',[0,1,2]],sections[1]]:sections,([title,ids])=>`<div><b>${title}</b>${shortcuts(ids)}</div>`)
  return desk(group('bar',bar,panel?'':'메가 메뉴')+`<div id="${u}-links" class="ua-moving-mega${panel===2?' is-small':''}"${panel?tag(panel===1?'메가 메뉴':'드롭다운'):' hidden'}>${panel===1?body:shortcuts([0,1,2])}</div>`+room(s.at),{title:'우리 반 누리집'})
 },
 on:{
  expand(api,el){
   const next=index(el)===panelOf(api.s)?0:index(el)
   api.set({open:next===1,small:next===2})
  },
  visit:hidePanel
 },
 mount(box,api){if(panelOf(api.s))escape(api,()=>hidePanel(api))},
 note:()=>'전체 메뉴와 바로 이동을 번갈아 눌러 폭을 비교해 보십시오.',
 line:s=>['누리집 위쪽의 전체 메뉴를 누르면 메가 메뉴가 화면 너비만큼 펼쳐지고, 관련 항목을 묶어 ',s.cols?'두 열':'세 열','로 보여 주세요.']
})

const folders=[['국어',['독서 기록장','받아쓰기']],['수학',['구구단 퀴즈','분수 퀴즈']]]
demo('tree-view',{
 html:(s,u)=>{
  const tree=each(folders,([name,files],i)=>`<div role="treeitem" aria-expanded="${!i}" aria-labelledby="${u}-f${i}" tabindex="${i?-1:0}" data-on="branch">
   <div id="${u}-f${i}">${ic('chevron-right',16)}${ic('folder',18)}${name}</div>
   <div role="group"${i?' hidden':''}>${each(files,file=>`<div role="treeitem" tabindex="-1" data-on="branch" aria-selected="false"><div>${ic('file-text',16)}${file}</div></div>`)}</div></div>`)
  return paper(`<div class="ua-moving-tree" role="tree" aria-label="과제 폴더"${tag('트리 뷰')}>${tree}</div><p role="status">과제를 고르면 기한이 나옵니다.</p>`)
 },
 on:{branch(api,el){
  el.focus()
  if(el.hasAttribute('aria-expanded')){
   const children=el.lastElementChild
   children.hidden=!children.hidden;el.setAttribute('aria-expanded',!children.hidden)
  }else{
   api.all('[aria-selected]').forEach(item=>item.setAttribute('aria-selected',item===el))
   api.el('[role=status]').textContent=el.textContent+' · '+(el.previousElementSibling?'금요일':'월요일')+'까지'
  }
 }},
 mount(box,api){
  const tree=api.el('[role=tree]')
  listen(api,tree,'focusin',e=>api.all('[role=treeitem]').forEach(el=>el.tabIndex=el===e.target?0:-1))
  listen(api,tree,'keydown',e=>{
   const item=e.target,list=api.all('[role=treeitem]').filter(el=>!el.closest('[hidden]'))
   const i=list.indexOf(item),open=item.getAttribute('aria-expanded')
   let next
   switch(e.key){
    case 'Home':next=list[0];break
    case 'End':next=list.at(-1);break
    case 'ArrowDown':next=list[i+1];break
    case 'ArrowUp':next=list[i-1];break
    case 'ArrowRight':if(open==='false')item.click();else if(open)next=list[i+1];break
    case 'ArrowLeft':if(open==='true')item.click();else next=item.parentElement.closest('[role=treeitem]');break
    case 'Enter':case ' ':item.click();break
    default:return
   }
   e.preventDefault();next?.focus()
  })
 },
 line:()=>['과제 목록을 트리 뷰로 만들어 과목별 폴더를 펼치면 과제가 한 칸 들어가 보이고, 다시 누르면 접히게 해 주세요.']
})

const quiz=[[ic('circle-question-mark',46),'문제','눈 위에 발자국을 남긴 동물은?'],[ic('paw-print',46),'힌트','귀가 길고 깡충깡충 뜁니다.'],[ic('rabbit',46),'정답','토끼입니다.']]
const slide=(api,i)=>{
 if(!quiz[i]||i===api.s.at)return
 api.set({at:i},quiz[i][1]+'. '+quiz[i][2])
 focus(api,'[aria-current=true]')
}
demo('page-control',{
 init:{at:0},knobs:{dotsOnly:['넘김 버튼',['있음','없음']]},
 html(s){
  const [prev,next]=arrows(s.at,3,'slide')
  const dots=group('dots',each(quiz,([,name],i)=>key('slide',i,'',`aria-label="${i+1}번째, ${name}" aria-current="${i===s.at}"`)),'페이지 컨트롤')
  return mobile(group('quiz','<b>동물 퀴즈</b>'+card(...quiz[s.at])+group('actions',s.dotsOnly?dots:prev+dots+next)))
 },
 on:{slide:(api,el)=>slide(api,index(el))},
 mount(box,api){
  const el=api.el('.ua-moving-card')
  let x
  listen(api,box,'keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();slide(api,api.s.at+(e.key==='ArrowLeft'?-1:1))
  })
  listen(api,el,'pointerdown',e=>{if(e.isPrimary&&!e.button){x=e.clientX;el.setPointerCapture(e.pointerId)}})
  listen(api,el,'pointermove',e=>{
   if(x!=null&&e.isPrimary)el.style.transform=`translate3d(${(e.clientX-x)/2}px,0,0)`
  })
  listen(api,el,'pointerup',e=>{
   if(x==null||!e.isPrimary)return
   const dx=e.clientX-x
   x=null;el.style.transform=''
   if(Math.abs(dx)>32)slide(api,api.s.at-Math.sign(dx))
  })
  listen(api,el,'pointercancel',()=>{x=null;el.style.transform=''})
 },
 line:s=>['동물 퀴즈 아래에 점 세 개로 된 페이지 컨트롤을 두고, ',s.dotsOnly?'옆으로 밀거나 점을 누르면':'옆으로 밀거나 양쪽 버튼을 누르면',' 카드와 함께 현재 위치 표시도 바뀌게 해 주세요.']
})

const tasks=[['독서 기록장',1,1,1],['받아쓰기',1,0,1],['구구단 퀴즈',0,1,1],['낱말 퀴즈',1,1,0],['분수 퀴즈',0,0,0]]
demo('filter-bar',{
 init:{filters:[2]},
 html(s){
  const selected=s.filters
  const chips=each(['국어','오늘','미제출'],(name,i)=>key('filter',i,(selected.includes(i)?ic('check',14):'')+name,`aria-pressed="${selected.includes(i)}"`))
  const rows=tasks.filter(task=>selected.every(i=>task[i+1]))
  return paper(group('filters',chips,'필터 바')+group('count',`<b>${selected.length}개 적용</b>`+key('reset',0,'모두 지우기',selected.length?'':'disabled'))+
   group('list',each(rows,([name,,today,due])=>row(name,(today?'오늘':'내일')+' · '+(due?'미제출':'완료')))))
 },
 on:{
  filter(api,el){
   const i=index(el),f=api.s.filters
   const filters=f.includes(i)?f.filter(n=>n!==i):[...f,i]
   api.set({filters},`${filters.length}개 적용`)
  },
  reset(api){api.set({filters:[]},'필터를 모두 지웠습니다.');focus(api,'[data-on=filter]')}
 },
 line:()=>['과제 목록 위에 필터 바를 두고 고른 조건에 모두 맞는 과제만 남겨 주세요. 적용한 조건 수와 모두 지우기 버튼도 보여 주세요.']
})

demo('back-to-top',{
 knobs:{left:['버튼 자리',['오른쪽','왼쪽']]},
 html:s=>paper('<b>우리 반 알림장</b>'+group('long',scroll(entries(0,12),'알림장')+
  group('lift'+(s.left?' is-left':''),'<span>내리면 나타납니다.</span>'+key('top',0,ic('arrow-up',19)+'맨 위로','hidden'),'맨 위로 버튼'))),
 mount(box,api){
  const list=api.el('.ua-moving-scroll'),btn=api.el('[data-on=top]')
  listen(api,list,'scroll',()=>{
   btn.hidden=list.scrollTop<40
   btn.previousElementSibling.hidden=!btn.hidden
  })
  listen(api,btn,'click',()=>{list.scrollTop=0;list.focus({preventScroll:true})})
 },
 note:()=>'알림장 안에서 아래로 스크롤해 보십시오.',
 line:s=>['알림장을 한 줄 이상 내리면 ',s.left?'왼쪽':'오른쪽',' 아래에 맨 위로 버튼을 띄우고 누르면 첫 알림으로 돌아가게 해 주세요.']
})

demo('skip-link',{
 init:{at:0},
 html:(s,u)=>paper(group('skip',`<a href="#${u}-body" data-on="skip">본문 바로가기</a>`+key('try',0,ic('keyboard',18)+'Tab 눌러 보기'),'본문 바로가기')+
  group('bar',menu(s))+`<div id="${u}-body" tabindex="-1" class="ua-moving-target">${room(s.at)}</div>`),
 on:{go,try:api=>focus(api,'a'),skip(api,el,e){e.preventDefault();focus(api,'.ua-moving-target')}},
 line:()=>['우리 반 누리집 맨 위에 Tab 키를 누르면 나타나는 본문 바로가기 링크를 두고, 누르면 메뉴를 건너뛰어 본문으로 초점을 옮겨 주세요.']
})

})
