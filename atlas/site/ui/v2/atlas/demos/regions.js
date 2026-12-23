// 화면 구성
UIA.push(({demo,desk,phone,board,tag,ic,lines,NOTES})=>{
const div=(cls,body,attrs='')=>`<div class="ua-regions-${cls}" ${attrs}>${body}</div>`
const key=(on,body,attrs='',i=0)=>`<button type="button" class="ua-regions-key" data-on="${on}" data-i="${i}" ${attrs}>${body}</button>`
const label=name=>`aria-label="${name}" title="${name}"`
const pressed=yes=>`aria-pressed="${yes}"`
const sheet=body=>board(body,'is-wide ua-regions-sheet')
const row=(body,attrs)=>div('row',body,attrs)
const sub=text=>`<span class="ua-sub">${text}</span>`
const scroll=(body,name)=>div('scroll',body,`tabindex="0" role="group" aria-label="${name}"`)
const listen=(api,el,type,fn)=>el.addEventListener(type,fn,{signal:api.signal})
const news=[...NOTES,['수학 퀴즈','목요일 2교시'],['그림일기 제출','금요일까지']]
const meals=['미역국과 잡곡밥','비빔밥과 사과','도시락','카레밥과 배','만둣국과 김치'].map((x,i)=>['월화수목금'[i]+'요일',x])
const feed=items=>items.map(([a,b])=>div('entry',`<b>${a}</b>${sub(b)}`)).join('')
const names=['가온','나래','다온','라온']

demo('header',{
 init:{tab:0},
 knobs:{items:['내용',['메뉴까지','이름만','검색까지']],pin:['스크롤',['위에 고정','함께 올라감']]},
 html:s=>desk(scroll(div('head',row(`<b>하늘반</b>${s.pin?'':ic('pin',15)}<span class="ua-sp"></span>`+
  (s.items===1?'':['알림','급식'].map((x,i)=>key('tab',x,pressed(s.tab===i),i)).join('')))+
  (s.items===2?'<input class="ua-in" type="search" aria-label="글 검색" placeholder="글 검색">':''),
  tag('헤더')+(s.pin?'':' data-stuck'))+feed(s.items!==1&&s.tab?meals:news)+'<p hidden>찾는 글이 없습니다.</p>','하늘반 소식'),{title:'학급 누리집'}),
 line:s=>['학급 누리집 맨 위 헤더에 ',['반 이름과 메뉴를','반 이름만','반 이름과 메뉴, 검색칸을'][s.items],' 넣고, 아래로 내리면 ',s.pin?'글과 함께 올라가게':'맨 위에 고정되게',' 해 주세요.'],
 on:{tab:(api,b)=>api.set({tab:+b.dataset.i},b.textContent+' 목록입니다.')},
 mount(box,api){
  const area=api.el('.ua-regions-scroll'),input=api.el('input')
  if(api.s.pin)listen(api,area,'scroll',()=>area.toggleAttribute('data-away',area.scrollTop>0))
  if(input)listen(api,input,'input',()=>{
   const items=api.all('.ua-regions-entry')
   for(const x of items)x.hidden=!x.textContent.includes(input.value.trim())
   api.el('p').hidden=items.some(x=>!x.hidden)
   area.scrollTop=0
  })
 }
})

const menus=[['알림장',ic('bell',18),news],['출석',ic('clipboard-check',18),names.map((x,i)=>[x,i===1?'결석':'출석'])],['급식표',ic('utensils',18),meals]]
demo('sidebar',{
 init:{tab:0},
 knobs:{side:['자리',['왼쪽','오른쪽']],fold:['처음 폭',['글자까지','아이콘만']]},
 html:s=>desk(div('split',div('side',key('fold',ic('panel-left-close',18),label('메뉴 글자')+` aria-expanded="${!s.fold}"`)+
  menus.map(([x,icon],i)=>key('tab',icon+`<span>${x}</span>`,label(x)+(s.tab===i?' aria-current="page"':''),i)).join(''),tag('사이드바'))+
  scroll(feed(menus[s.tab][2]),menus[s.tab][0]),s.side?'data-right':''),{title:'학급 관리'}),
 line:s=>['학급 관리 화면 ',s.side?'오른쪽':'왼쪽','에 사이드바를 두고 처음에는 ',s.fold?'아이콘만':'아이콘과 메뉴 이름을',' 보여 주세요. 버튼으로 접고 펴며 지금 고른 메뉴를 표시해 주세요.'],
 on:{
  fold(api,b){b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true')},
  tab(api,b){
   const i=+b.dataset.i,area=api.el('.ua-regions-scroll')
   api.el('[aria-current]').removeAttribute('aria-current')
   b.setAttribute('aria-current','page')
   area.innerHTML=feed(menus[i][2])
   area.setAttribute('aria-label',menus[i][0])
   area.scrollTop=0
   api.say(menus[i][0]+' 화면입니다.')
  }
 }
})

const launch=div('rocket',ic('sparkles',20)+ic('rocket',48)+ic('star',16))
demo('hero',{
 knobs:{place:['배치',['글과 그림 나란히','가운데 글']],high:['높이',['화면 절반','거의 전체']],two:['버튼',['하나','둘']]},
 html:s=>desk(div('hero',(s.playing?
  `<div>연습 문제<b>7 × 3 = ?</b>${row(key('solve','21')+key('solve','24','',1))}</div>`:
  `<div>구구단 모험<b>별빛 퀴즈</b>${row(key('start','시작')+(s.two?key('how','방법'):''))}</div>`)+(s.place?'':launch),
  tag('히어로')+` style="height:${s.high?90:50}%"`)+(s.high?'':feed([['오늘의 도전','곱셈 연습 문제']])+lines(2)),{title:'우리 반 수업 게임'}),
 line:s=>['퀴즈 소개 페이지 맨 위에 ',s.high?'첫 화면을 거의 채우는':'화면 절반 높이의',' 히어로를 만들고 ',s.place?'소개 글을 가운데에':'소개 글과 그림을 나란히',' 배치한 뒤 ',s.two?'시작과 방법 버튼을':'시작 버튼만',' 넣어 주세요.'],
 on:{
  start:api=>api.set({playing:true},'7 곱하기 3은 얼마입니까?'),
  solve(api,b){const msg=+b.dataset.i?'다시 도전해 보십시오.':'정답입니다. 별 하나를 얻었습니다.';api.set({playing:false},msg);api.cap(msg)},
  how(api){api.cap('곱셈의 답을 고르면 별을 얻습니다.')}
 }
})

demo('section',{
 init:{part:0},
 knobs:{across:['배치',['위아래','좌우']]},
 html:s=>desk(div('sections',[['준비물','물통','모자'],['일정','9시 출발','2시 귀교']].map(([x,a,b],i)=>
  key('part',`<b>${x}</b>${sub(a)}${sub(b)}`,pressed(s.part===i)+(s.part===i?tag('섹션'):''),i)).join(''),s.across?'data-across':''),{title:'체험 학습 알림장'}),
 line:s=>['체험 학습 알림장을 준비물과 일정 두 섹션으로 나누고, 각 섹션에 소제목을 붙여 ',s.across?'좌우로':'위아래로',' 배치해 주세요.'],
 on:{part:(api,b)=>api.set({part:+b.dataset.i},b.querySelector('b').textContent+' 섹션입니다.')}
})

const limit=s=>s.max?960:720
demo('container',{
 knobs:{width:{label:'창 너비',min:480,max:1440,value:1200,step:60,unit:'px'},max:['최대 너비',['720px','960px']]},
 html:s=>sheet(div('window',div('container',lines(2)+row('<i></i><i></i>')+lines(3),tag('컨테이너')+` style="width:${Math.min(100,limit(s)/s.width*100)}%"`),`style="width:${s.width/14.4}%"`)),
 note:s=>`창 ${s.width}px 안에서 내용은 ${Math.min(s.width,limit(s))}px입니다.`,
 line:s=>['알림장 본문을 가운데 컨테이너에 넣고 창에 맞춰 최대 ',limit(s)+'px','까지 늘려 주세요. 창 너비가 ',s.width+'px','일 때는 본문을 ',Math.min(s.width,limit(s))+'px',' 너비로 보여 주세요.']
})

demo('footer',{
 knobs:{content:['내용',['반 이름','수정일도 표시']]},
 html:s=>desk(div('split',scroll(feed(news)+div('end','<b>하늘반 알림장</b>'+(s.content?sub('5월 12일 수정'):'')),'알림장 끝까지 읽기')+
  div('map',lines(9)+div('end',s.content?ic('calendar',16):'',tag('푸터'))+key('bottom','맨 아래로')))),
 line:s=>['알림장을 끝까지 내리면 본문 아래 푸터에 ',s.content?'반 이름과 마지막 수정일을':'반 이름만',' 보여 주세요.'],
 mount(box,api){
  const a=api.el('.ua-regions-scroll'),jump=api.el('[data-on=bottom]')
  const bottom=()=>a.scrollTop+a.clientHeight>=a.scrollHeight-1
  const sync=()=>{jump.textContent=bottom()?'맨 위로':'맨 아래로'}
  listen(api,a,'scroll',sync)
  listen(api,jump,'click',()=>{
   a.scrollTop=bottom()?0:a.scrollHeight
   api.say(bottom()?'푸터가 보입니다.':'맨 위입니다.')
  })
  if(api.s.content){a.scrollTop=a.scrollHeight;sync()}
 }
})

// 방향키로 묶음 안을 이동하고 탭으로 묶음을 벗어납니다.
const arrows=(api,on,vertical=false)=>{
 const keys=api.all(`[data-on="${on}"]`)
 listen(api,api.box,'keydown',e=>{
  const i=keys.indexOf(e.target),n=keys.length
  if(i<0)return
  const dirs=vertical?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight']
  const j={Home:0,End:n-1,[dirs[0]]:(i+n-1)%n,[dirs[1]]:(i+1)%n}[e.key]
  if(j==null)return
  e.preventDefault()
  if(!vertical){keys[i].tabIndex=-1;keys[j].tabIndex=0}
  keys[j].focus()
 })
}
const tools=[['굵게',ic('letter-b',19)],['기울임',ic('italic',19)],['밑줄',ic('underline',19)],['파란 글씨',ic('palette',19)]]
demo('toolbar',{
 init:{marks:[true,false,false,false],at:0},
 knobs:{below:['자리',['글 위','글 아래']]},
 html:s=>sheet(div('editor',row(tools.map(([x,icon],i)=>key('format',icon,label(x)+' '+pressed(s.marks[i])+` tabindex="${i===s.at?0:-1}"`,i)).join(''),
  tag('툴바')+' role="toolbar" aria-label="글자 꾸미기"')+
  div('paper',`<p style="font-weight:var(--px-fw-${s.marks[0]?'bold':'regular'});font-style:${s.marks[1]?'italic':'normal'};text-decoration:${s.marks[2]?'underline':'none'};color:var(--px-${s.marks[3]?'accent':'text-primary'})">내일은 체험 학습입니다.</p>`+lines(2)),s.below?'data-below':'')),
 line:s=>['알림장 글쓰기 화면에서 글 ',s.below?'아래':'위','에 툴바를 두고 굵게, 기울임, 밑줄, 파란 글씨를 각각 켜고 끌 수 있게 해 주세요.'],
 mount:(box,api)=>arrows(api,'format'),
 on:{format(api,b){
  const at=+b.dataset.i,marks=api.s.marks.map((x,i)=>i===at?!x:x)
  api.set({at,marks},tools[at][0]+(marks[at]?' 적용':' 해제'))
 }}
})

demo('app-bar',{
 knobs:{title:['제목',['내리면 작게','항상 작게']]},
 html:s=>phone(s.home?div('entry','<b>하늘반</b>'+key('return','알림장 열기')):div('app',row(key('back',ic('arrow-left',18),label('뒤로'))+'<b>알림장</b><span class="ua-sp"></span>'+
  key('save',ic(s.saved?'bookmark-check':'bookmark',18),label('알림장 보관')+' '+pressed(!!s.saved)),tag('상단 앱 바'))+
  scroll((s.title?'':'<b>알림장</b>')+feed(news),'알림장 읽기'),s.title?'data-small':''),{page:''}),
 line:s=>['알림장 상단 앱 바 양쪽에 뒤로 가기와 보관 버튼을 두고 제목은 ',s.title?'항상 작게':'처음에는 크게, 아래로 내리면 작게',' 보여 주세요.'],
 mount(box,api){
  const area=api.el('.ua-regions-scroll')
  if(!area)return
  const resize=()=>area.parentElement.toggleAttribute('data-small',api.s.title||area.scrollTop>=32)
  listen(api,area,'scroll',resize)
  area.scrollTop=api.s.y||0
  resize()
 },
 on:{
  back:api=>api.set({home:true,y:0},'하늘반 첫 화면입니다.'),
  return:api=>api.set({home:false}),
  save(api){
   const msg=api.s.saved?'보관을 해제했습니다.':'알림장을 보관했습니다.'
   api.set({saved:!api.s.saved,y:api.el('.ua-regions-scroll').scrollTop},msg)
   api.cap(msg)
  }
 }
})

const parts=[
 ['별빛 퀴즈',ic('rocket',24),'히어로는 첫눈에 어떤 게임인지 알려 줍니다.'],
 ['하루 다섯 문제',ic('star',18),'특징을 읽으면 게임을 어떻게 하는지 알 수 있습니다.'],
 ['“구구단이 쉬워졌습니다.”',ic('user-round',17),'후기는 먼저 해 본 친구의 경험을 들려줍니다.'],
 ['퀴즈 시작',ic('gamepad-2',18),'마지막 버튼은 퀴즈를 시작하는 곳입니다.']
]
const landingPart=s=>s.review&&s.part===2?0:s.part
demo('landing-page',{
 init:{part:0},
 knobs:{review:['후기',['넣기','빼기']]},
 html:s=>desk(div('landing',parts.map(([x,icon],i)=>s.review&&i===2?'':key('part',icon+x,pressed(landingPart(s)===i),i)).join(''),tag('랜딩 페이지')),{title:'게임 소개'}),
 note:s=>parts[landingPart(s)][2],
 line:s=>['별빛 퀴즈 랜딩 페이지에 ',s.review?'후기 없이 소개와 특징만':'소개, 특징, 참가자 후기를',' 차례로 보여 주고 맨 아래에 퀴즈 시작 버튼을 배치해 주세요.'],
 on:{part:(api,b)=>api.set({part:+b.dataset.i},parts[b.dataset.i][2])}
})

const periods=['오늘','이번 주']
demo('dashboard',{
 knobs:{time:['기간',periods]},
 html:s=>{
  const bars=s.time?[14,21,17,23,18]:[2,6,3,7],ticks=s.time?['월','화','수','목','금']:['9시','10시','11시','12시']
  return desk(div('dash',row(['출석','과제 제출','알레르기'].map((x,i)=>div('stat',x+`<b>${(s.time?['116회','93건','5건']:['23명','18건','2건'])[i]}</b>`)).join(''))+
   '<b>'+periods[s.time]+' 과제 제출</b>'+div('bars',bars.map((n,i)=>`<span>${n}<i style="height:${n/Math.max(...bars)*76}px"></i>${ticks[i]}</span>`).join('')),tag('대시보드')),{title:'출석 · 과제 · 급식 알레르기'})
 },
 line:s=>['학급 대시보드 위에는 ',periods[s.time],' 출석, 과제 제출, 급식 알레르기 현황을 숫자로, 아래에는 ',s.time?'요일별':'시간대별',' 과제 제출 건수를 막대그림으로 보여 주세요.']
})

const scenes=[
 [ic('sun',22),ic('trees',48),ic('mountain',64),'숲 체험'],
 [ic('cloud',26),ic('school',54),ic('flag',32),'학교에 모인 날'],
 [ic('cloud-sun',28),ic('sailboat',54),ic('waves-horizontal',36),'바다 체험']
]
const scene=([sky,front,back])=>div('scene',sky+back+front,'aria-hidden="true"')
demo('card',{
 knobs:{pic:['그림',['위','왼쪽','없음']],corner:['모서리',['둥글게','각지게']],edge:['구분',['테두리','그림자']]},
 html:s=>sheet(div('card',(s.pic===2?'':scene(scenes[0]))+div('copy','<b>숲 체험 알림장</b>'+sub('금요일 오전 9시')+
  key('more',s.more?'접기':'준비물',`aria-expanded="${!!s.more}"`)+(s.more?sub('물통, 모자'):'')),
  tag('카드')+(s.pic===1?' data-left':'')+(s.corner?' data-square':'')+(s.edge?' data-shadow':''))),
 line:s=>['숲 체험 알림 카드는 ',['글 위에 그림을 넣고','글 왼쪽에 그림을 넣고','그림 없이 글만 담고'][s.pic],' 모서리를 ',s.corner?'각지게':'둥글게',' 다듬어 ',s.edge?'그림자로':'테두리로',' 구분해 주세요.'],
 on:{more:api=>api.set({more:!api.s.more})}
})

demo('list',{
 init:{at:-1},
 knobs:{space:['줄 높이',['보통','넉넉하게']],end:['오른쪽',['날짜','꺾쇠','없음']]},
 html:s=>sheet(div('list',NOTES.slice(0,4).map(([x,y],i)=>key('read',`<span>${x}${s.at===i?sub(y):''}</span>`+
  [sub('5월 '+(12-i)+'일'),ic(s.at===i?'chevron-up':'chevron-down',17),''][s.end],`aria-expanded="${s.at===i}"`,i)).join(''),tag('목록')+(s.space?' data-loose':''))),
 line:s=>['알림장 목록에 제목을 한 줄에 하나씩 넣어 주세요. 줄 높이는 ',s.space?'넉넉하게':'보통으로',' 맞추고 ',['오른쪽에 날짜를 넣어','오른쪽에 꺾쇠를 넣어','오른쪽은 비워'][s.end],' 주세요.'],
 on:{read:(api,b)=>api.set({at:api.s.at===+b.dataset.i?-1:+b.dataset.i})}
})

const rows=names.map((x,i)=>[x,[19,17,20,18][i],[1,3,0,2][i]])
demo('table',{
 init:{col:0,desc:false},
 knobs:{stripe:['줄무늬',['한 줄씩 번갈아','없음']],pin:['머리글',['위에 고정','함께 올라감']]},
 html:s=>{
  const sorted=rows.slice().sort((a,b)=>(s.desc?-1:1)*String(a[s.col]).localeCompare(String(b[s.col]),'ko',{numeric:true}))
  return sheet(row('<b>이번 달 출석</b><span class="ua-sp"></span>'+(s.pin?'':ic('pin',15)+sub('머리글 고정')))+
   div('table',`<table aria-label="이번 달 출석표"><thead><tr>${['이름','출석','결석'].map((x,i)=>{
   const active=s.col===i
   return `<th scope="col"${active?` aria-sort="${s.desc?'descending':'ascending'}"`:''}>${key('sort',x+(active?ic(s.desc?'arrow-down':'arrow-up',15):ic('arrow-up-down',14)),'',i)}</th>`
  }).join('')}</tr></thead><tbody>${sorted.map(([x,y,z])=>`<tr><th scope="row">${x}</th><td>${y}일</td><td>${z}일</td></tr>`).join('')}</tbody></table>`,
   tag('표')+' tabindex="0" role="group" aria-label="출석표 읽기"'+(s.stripe?'':' data-stripe')+(s.pin?'':' data-stuck')))
 },
 line:s=>['월별 출석표는 ',s.stripe?'모든 줄을 흰색으로 두고':'한 줄씩 번갈아 바탕색을 넣고',' 머리글을 누르면 그 열을 기준으로 정렬해 주세요. 아래로 내릴 때 머리글은 ',s.pin?'내용과 함께 올라가게 해':'위에 고정해',' 주세요.'],
 on:{sort(api,b){const col=+b.dataset.i,desc=col===api.s.col&&!api.s.desc;api.set({col,desc},b.textContent+(desc?' 내림차순':' 오름차순'))}}
})

const faq=[['언제 출발합니까?','금요일 아침 9시입니다.'],['무엇을 챙깁니까?','물통과 모자를 챙깁니다.'],['어디서 만납니까?','운동장에 모입니다.']]
demo('accordion',{
 init:{shown:[0,1]},
 knobs:{many:['여는 방식',['하나만','여러 개']],mark:['표시',['꺾쇠','더하기']]},
 html:(s,u)=>sheet(div('faq',faq.map(([q,a],i)=>{
  const visible=s.many?s.shown.includes(i):s.shown[0]===i
  const icon=s.mark?ic(visible?'minus':'plus',18):ic(visible?'chevron-up':'chevron-down',18)
  return `<div role="heading" aria-level="3">${key('answer',q+icon,`aria-expanded="${visible}" aria-controls="${u}-q${i}"`,i)}</div><p id="${u}-q${i}"${visible?'':' hidden'}>${a}</p>`
 }).join(''),tag('아코디언'))),
 line:s=>['체험 학습 알림장에 질문을 누르면 답이 펼쳐지는 아코디언을 넣고, 답은 ',s.many?'여러 개를 함께':'한 번에 하나만',' 열 수 있게 하며 오른쪽에 ',s.mark?'더하기와 빼기 기호를':'꺾쇠를',' 표시해 주세요.'],
 on:{answer(api,b){
  const i=+b.dataset.i,old=api.s.many?api.s.shown:api.s.shown.slice(0,1)
  api.set({shown:old.includes(i)?old.filter(x=>x!==i):api.s.many?[i,...old]:[i]})
 }},
 mount:(box,api)=>arrows(api,'answer',true)
})

demo('carousel',{
 knobs:{counter:['위치 표시',['점','쪽수']]},
 html:s=>sheet(div('album',div('track',scenes.map((item,i)=>div('slide',scene(item)+'<b>'+item[3]+'</b>',
  `role="group" aria-roledescription="슬라이드" aria-label="${i+1} / 3" aria-hidden="${!!i}"`)).join(''))+
  row(key('prev',ic('chevron-left',18),label('이전 사진'))+
   (s.counter?'<b>1 / 3</b>':scenes.map((x,i)=>key('dot','<i></i>',label(x[3])+` aria-current="${!i}"`,i)).join(''))+
   key('next',ic('chevron-right',18),label('다음 사진'))),tag('캐러셀')+' role="group" aria-roledescription="캐러셀" aria-label="학급 사진"')),
 line:s=>['알림장에 학급 사진을 한 장씩 옆으로 넘기는 캐러셀을 넣고 이전과 다음 버튼 사이에 ',s.counter?'현재 쪽수와 전체 쪽수를':'현재 위치를 점으로',' 표시해 주세요.'],
 mount(box,api){
  const track=api.el('.ua-regions-track'),slides=api.all('.ua-regions-slide')
  let at=0,start=null
  const go=n=>{
   at=(n+slides.length)%slides.length
   track.style.transform=`translate3d(${-100*at}%,0,0)`
   slides.forEach((x,i)=>x.setAttribute('aria-hidden',at!==i))
   api.all('[data-on="dot"]').forEach((x,i)=>x.setAttribute('aria-current',at===i))
   if(api.s.counter)api.el('.ua-regions-row b').textContent=(at+1)+' / 3'
   api.say((at+1)+'번째 사진, '+scenes[at][3])
  }
  listen(api,box,'click',e=>{
   const b=e.target.closest('[data-on]')
   if(b)go(b.dataset.on==='dot'?+b.dataset.i:at+(b.dataset.on==='next'?1:-1))
  })
  listen(api,track,'pointerdown',e=>{
   if(!e.isPrimary||e.button)return
   start=e.clientX
   track.setPointerCapture(e.pointerId)
   track.style.transition='none'
  })
  listen(api,track,'pointermove',e=>{
   if(start!==null&&e.isPrimary)track.style.transform=`translate3d(calc(${-100*at}% + ${e.clientX-start}px),0,0)`
  })
  const end=e=>{
   if(start===null||!e.isPrimary)return
   const dx=e.type==='pointercancel'?0:e.clientX-start
   start=null
   track.style.transition=''
   go(at+(Math.abs(dx)>35?-Math.sign(dx):0))
  }
  listen(api,track,'pointerup',end)
  listen(api,track,'pointercancel',end)
 }
})

demo('avatar',{
 knobs:{size:['크기',['크게','작게']],shape:['모양',['동그라미','둥근 네모']]},
 html:s=>sheet(div('people',row(names.slice(0,s.group?4:1).map(x=>`<b role="img" aria-label="${x}">${x[0]}</b>`).join(''),tag('아바타'))+
  (s.group?'퀴즈 참가자 4명':'가온')+key('group',s.group?'한 명만 보기':'네 명 겹쳐 보기'),
  `style="--face:${s.size?32:52}px;--shape:var(--px-radius-${s.shape?'sm':'full'})"`)),
 line:s=>['퀴즈 참가자 아바타를 ',s.size?'작은':'큰',' ',s.shape?'둥근 네모':'동그라미',' 모양으로 만들고 사진이 없으면 이름 첫 글자를 넣어 주세요. 여러 명은 살짝 겹쳐 주세요.'],
 on:{group:api=>api.set({group:!api.s.group})}
})

demo('divider',{
 knobs:{kind:['구분',['실선','굵은 띠','여백만']]},
 html:s=>sheet(feed([['오늘 급식','비빔밥, 미역국']])+div('rule','',tag(s.kind===2?'여백':'구분선')+` role="separator" data-kind="${s.kind}"`)+feed([['내일 급식','잡곡밥, 달걀말이']])),
 line:s=>['급식표에서 오늘과 내일 메뉴 사이에 ',['가는 구분선을 실선으로 그어','굵은 띠 모양의 구분선을 넣어','구분선 없이 넓은 여백만 두어'][s.kind],' 주세요.']
})

const plan=[['09:00','학교 출발','운동장에 모여 출석을 확인합니다.'],['10:00','숲 관찰','모둠별로 나뭇잎을 살핍니다.'],['12:00','점심','그늘에서 도시락을 먹습니다.'],['14:00','학교 도착','교실에서 인원을 확인합니다.']]
demo('timeline',{
 knobs:{now:['지금 시각',['오전 10시','낮 12시','오후 2시']]},
 html:s=>sheet(div('time',plan.map(([t,x],i)=>key('step',`<i></i>${t}<b>${x}</b>`+(i===s.now+1?'지금':''),
  pressed((s.at??s.now+1)===i)+(i===s.now+1?' aria-current="time"':''),i)).join(''),tag('타임라인'))),
 note:s=>{const [,x,y]=plan[s.at??s.now+1];return `${x} · ${y}`},
 line:s=>['알림장에 체험 학습 일정을 세로 타임라인으로 만들고 ',plan[s.now+1][0],'에는 ',plan[s.now+1][1],' 단계를 강조해 주세요. 일정을 누르면 자세한 내용을 보여 주세요.'],
 on:{step:(api,b)=>api.set({at:+b.dataset.i},plan[b.dataset.i][2])}
})

const alerts=[['안내',ic('info',20),'물통에 이름을 씁니다.'],['주의',ic('triangle-exclamation-point',20),'늦으면 버스를 놓칠 수 있습니다.'],['위험',ic('octagon-exclamation-point',20),'공사 중인 뒷문은 출입 금지입니다.']]
demo('callout',{
 knobs:{kind:['종류',alerts.map(x=>x[0])]},
 html:s=>sheet('<b>체험 학습 알림장</b>금요일 9시에 출발합니다.'+
  div('callout',alerts[s.kind][1]+`<div><b>${alerts[s.kind][0]}</b><p>${alerts[s.kind][2]}</p></div>`,tag('콜아웃')+` data-kind="${s.kind}"`)+
  '오후 2시에 학교에 돌아옵니다.'),
 line:s=>['체험 학습 알림장 본문에 ',alerts[s.kind][0],' 콜아웃을 넣고 ',['파란색 안내','주황색 주의','빨간색 위험'][s.kind],' 아이콘과 함께 “',alerts[s.kind][2],'” 문장을 강조해 주세요.']
})

const ways=['사진','문서','그림']
demo('summary-list',{
 init:{way:0},
 knobs:{stack:['이름과 값',['나란히','위아래']]},
 html:s=>sheet('<b>과제 제출 정보</b>'+ `<dl class="ua-regions-summary" ${s.stack?'data-stack':''}${tag('요약 목록')}>
  <dt>과제</dt><dd>독서 기록장</dd><dt>제출자</dt><dd>가온</dd><dt>제출 형식</dt><dd>${s.edit?
   `<select aria-label="제출 형식">${ways.map((x,i)=>`<option${i===s.way?' selected':''}>${x}</option>`).join('')}</select>`:ways[s.way]}</dd></dl>`+
  key('edit',s.edit?'저장':'수정')),
 line:s=>['과제 제출 정보는 요약 목록으로 만들고 항목 이름과 값을 ',s.stack?'위아래로':'나란히',' 짝지어 보여 주세요. 아래에 제출 형식을 바꿀 수정 버튼을 넣어 주세요.'],
 on:{edit(api){
  if(api.s.edit)api.set({edit:false,way:api.el('select').selectedIndex},'저장했습니다.')
  else{api.set({edit:true});api.el('select').focus()}
 }}
})

demo('hud',{
 knobs:{bottom:['자리',['위쪽','아래쪽']]},
 html:s=>desk(div('game',ic('cloud',42)+ic('mountain',98)+ic('trees',56)+
  row(ic('star',17)+'<b>0점</b>'+ic('timer',17)+'<b>5초</b>'+ic('heart',17)+'<b>3</b>',tag('HUD')+' role="group" aria-label="점수, 남은 시간, 생명"')+
  key('star',ic('star',30),label('별 모으기'))+key('cloud',ic('cloud',28),label('구름'))+
  key('show','정보 숨기기','aria-expanded="true"'),s.bottom?'data-bottom':''),{title:'별 모으기'}),
 note:()=> '별을 누르면 5초 동안 게임을 합니다. 구름을 누르면 생명이 줄어듭니다.',
 line:s=>['별 모으기 게임 화면 ',s.bottom?'아래쪽':'위쪽','에 점수와 남은 시간, 생명이 보이는 HUD를 겹쳐 놓고 숨기거나 다시 켤 수 있게 해 주세요.'],
 mount(box,api){
  const hud=api.el('.ua-regions-row'),[score,time,life]=api.all('b'),star=api.el('[data-on="star"]'),cloud=api.el('[data-on="cloud"]')
  let points=0,seconds=5,lives=3,started=false
  const tick=()=>{
   if(lives&&--seconds){time.textContent=seconds+'초';api.after(1000,tick)}
   else if(lives)finish()
  }
  const finish=()=>{
   time.textContent=seconds+'초'
   cloud.hidden=true
   star.textContent='다시 시작'
   star.removeAttribute('aria-label')
   star.removeAttribute('title')
   api.cap('게임이 끝났습니다. '+points+'점입니다.')
   api.say(points+'점으로 끝났습니다.')
  }
  listen(api,box,'click',e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.on==='show'){
    hud.hidden=!hud.hidden
    b.setAttribute('aria-expanded',!hud.hidden)
    b.textContent=hud.hidden?'정보 보기':'정보 숨기기'
   }else if(!lives||!seconds)api.set({})
   else{
    if(!started){started=true;api.after(1000,tick)}
    if(b===star){points+=10;score.textContent=points+'점';star.style.left=[12,36,20][points/10%3]+'%';api.say(score.textContent)}
    else{life.textContent=--lives;api.say('남은 생명 '+lives);if(!lives){finish();star.focus()}}
   }
  })
 }
})
})
