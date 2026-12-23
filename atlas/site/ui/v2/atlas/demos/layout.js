// 간격과 배치
UIA.push(({demo,board,tag,phone,appBar,NOTES,btn,ic})=>{
demo('padding',{
 knobs:{size:{label:'안쪽 여백',min:0,max:40,step:2,value:16,unit:'px'}},
 html:s=>board(`<div class="ua-layout-ghost">알림장</div><div class="ua-layout-card ua-hatch-in" style="padding:${s.size}px"${tag('패딩','right')}><div class="ua-layout-body"${tag('내용','left')}><b>준비물</b><span>색연필, 풀, 가위</span></div></div><div class="ua-layout-ghost">내일 일정</div>`),
 note:s=>`빗금 친 안쪽이 패딩입니다. 지금 ${s.size}px입니다.`,
 line:s=>['준비물 카드의 안쪽 여백(패딩)을 ',s.size+'px','로 바꾸고, 카드와 카드 사이 간격은 그대로 두게 해 주세요.']
})

const range=(label,min,max,value,step=2,unit='px')=>({label,min,max,value,step,unit})
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const div=(cls,body,attr='')=>`<div class="ua-layout-${cls}"${attr}>${body}</div>`
const wide=body=>board(body,'is-wide ua-layout-board')
const size=n=>n+'px'
const width=range('폭',55,100,80,5,'%')
const center=['가운데','위','아래']
const align=['center','start','end']
const names=['가온','나래','다온','라온']
const choose=(api,el)=>api.set({selected:+el.dataset.i},el.querySelector('b').textContent+' 선택')
const toggle=api=>api.set({done:!api.s.done})
const confirm=(s,label='확인')=>`<button type="button" class="ua-b is-main" data-on="confirm" aria-label="${label}" aria-pressed="${!!s.done}">${s.done?ic('check',16)+label+' 완료':label}</button>`
const scrollAttr=' tabindex="0" role="region" aria-label="알림장 목록"'

demo('margin',{
 knobs:{size:range('바깥 여백',0,40,16),sides:['자리',['위아래','네 쪽']]},
 html:s=>wide(div('stack',div('ghost','알림장')+div('outside ua-hatch-out',
  div('card',div('body','<b>준비물</b><span>색연필, 풀, 가위</span>'),` style="margin:${s.size}px${s.sides?'':' 0'}"`),tag('마진'))+div('ghost','내일 일정'))),
 note:s=>s.size?`준비물 카드 바깥의 주황색 빗금이 ${s.size}px만큼 자리를 차지합니다.`:'마진이 없어 위아래 카드와 맞닿습니다.',
 line:s=>['알림장에서 준비물 카드의 ',s.sides?'네 쪽에':'위아래에',' 마진을 ',size(s.size),'만큼 두고 카드 안쪽은 그대로 유지해 주세요.']
})
demo('gap',{
 knobs:{size:range('칸 사이',0,32,16),axis:['방향',['가로','세로']]},
 html:s=>wide(div('gap',names.slice(0,3).map(n=>`<b>${n}</b>`).join(''),
  ` style="flex-direction:${s.axis?'column':'row'};gap:${s.size}px"${tag('갭')}`)),
 note:s=>s.size?'파란 빗금은 칸 사이에만 생깁니다.':'갭이 없어 칸끼리 맞닿습니다.',
 line:s=>['출석부의 이름 칸을 ',s.axis?'세로':'가로','로 나란히 놓고, 바깥 여백 없이 칸 사이에만 ',size(s.size),'의 갭을 넣어 주세요.']
})

const groups=(n,cols,gap,attr='',cls='')=>div('groups '+cls,times(n,i=>`<b>${i+1}</b>`),
 ` style="grid-template-columns:repeat(${cols},minmax(0,1fr));gap:${gap}px"${attr}`)
const cols=[3,2,4]
demo('grid',{
 knobs:{col:['한 줄에',['세 칸','두 칸','네 칸']],gap:range('칸 사이',0,16,8),guide:['칸 선',['켜기','끄기']]},
 html:s=>wide(div('title',ic('users',18)+'퀴즈 모둠 번호')+groups(8,cols[s.col],s.gap,tag('그리드'),s.guide?'':'ua-layout-guide')),
 line:s=>['퀴즈 모둠 카드를 한 줄에 ',cols[s.col]+'개씩',' 그리드로 배치하고, 칸 사이는 ',size(s.gap),'로 맞추고 칸 선은 ',s.guide?'숨겨':'보여',' 주세요.']
})
const across=['양 끝','왼쪽','가운데']
demo('flexbox',{
 knobs:{x:['가로',across],y:['세로',center]},
 html:s=>wide(div('title',ic('gamepad-2',18)+'퀴즈 점수')+div('flex',times(3,i=>`<b style="height:${[74,104,62][i]}px">${names[i]}<span>${[8,10,5][i]}점</span></b>`),
  ` style="justify-content:${['space-between','start','center'][s.x]};align-items:${align[s.y]}"${tag('플렉스박스')}`)),
 line:s=>['퀴즈 점수 카드를 플렉스박스로 한 줄에 놓고, 가로로는 ',['양 끝까지 고르게 벌리고','왼쪽에 모으고','가운데에 모으고'][s.x],' 세로로는 ',center[s.y],'에 맞춰 주세요.']
})
const tiles=['출석','퀴즈','과제']
demo('bento-grid',{
 init:{selected:0},
 knobs:{side:['큰 칸',['왼쪽','오른쪽']]},
 html:s=>wide(div('bento',tiles.map((name,i)=>{
  const big=s.selected===i
  return `<button type="button" data-on="select" data-i="${i}" aria-label="${name}" aria-pressed="${big}"${big?` style="grid-column:${1+s.side}/span 2"${tag('큰 칸')}`:''}>
   ${[ic('user-check',22),ic('gamepad-2',22),ic('clipboard-check',22)][i]}<b>${name}</b>${big?`<span>${['24명 중 23명','10문제 중 6문제','제출 18명'][i]}</span>`:''}</button>`
 }).join(''),tag('벤토 그리드','left'))),
 on:{select:choose},note:()=> '작은 칸을 누르면 그 칸이 커집니다.',
 line:s=>['우리 반 첫 화면을 벤토 그리드로 만들고, ',tiles[s.selected],' 칸을 ',s.side?'오른쪽':'왼쪽','에 크게 놓아 주세요. 작은 칸을 누르면 그 칸이 커지게 해 주세요.']
})

// 같은 풍경을 여러 틀에 넣어 해의 모양과 양 끝의 잘림을 비교합니다.
const scene=(fit='xMidYMid slice',i=-1)=>`<svg class="ua-layout-scene${i%2===1?' ua-layout-muted':''}" viewBox="0 0 200 100" preserveAspectRatio="${fit}" aria-hidden="true">
 <rect width="200" height="100" fill="var(--px-accent-soft)"/><circle cx="${i<0?73:i%2?110:90}" cy="28" r="16" fill="var(--px-accent)"/>
 <path d="M0 74L34 36L80 81L${i<0?137:124} 20L200 89V100H0Z" fill="var(--px-accent-bright)"/>
 <path d="M0 90L58 63L112 88L176 51L200 65V100H0Z" fill="var(--px-accent)"/></svg>`
demo('masonry',{
 knobs:{mode:['사진 배치',['메이슨리','줄 맞춤']]},
 html:s=>{
  const photo=i=>div('photo',scene(undefined,i)+`<b>${i+1}</b>`,` style="height:${[108,60,88,58,106,78][i]}px"`)
  return wide(div('title',ic('image',18)+'사진 퀴즈')+div('photos',s.mode?times(6,photo):times(3,i=>div('pile',photo(i)+photo(i+3))),tag(s.mode?'그리드':'메이슨리')))
 },
 line:s=>['사진 퀴즈에서 크고 작은 사진을 세 열로 놓고 ',s.mode?'메이슨리 대신 줄마다 사진 윗부분을 맞춰':'메이슨리로 각 열의 사진을 빈 곳 없이 쌓아',' 주세요.']
})
const horizontal=['왼쪽','가운데','오른쪽']
demo('alignment',{
 knobs:{x:['가로',horizontal],y:['세로',center]},
 html:s=>wide(div('align',`<b>과제 제출</b><span>금요일까지</span>${confirm(s)}`,
  ` style="--x:${[0,50,100][s.x]}%;--y:${[50,0,100][s.y]}%;justify-items:${['start','center','end'][s.x]};align-content:${align[s.y]}"${tag('정렬 기준선')}`)),
 on:{confirm:toggle},
 line:s=>['과제 제출 카드의 글과 확인 버튼을 가로로는 ',horizontal[s.x],'에, 세로로는 ',center[s.y],'에 맞춰 정렬해 주세요.']
})

const diary=[...NOTES,['퀴즈 대회','금요일 2교시'],['독서 기록장 제출','수요일까지'],['수업 게임','모둠별 준비']]
const entry=([title,sub])=>div('entry',`<b>${title}</b><span>${sub}</span>`)
const feed=(body,over='')=>phone(div('scroll',body,scrollAttr)+over,{page:''})
const scrollPositions=new WeakMap()
const keepScroll=(box,api)=>{
 const list=api.el('.ua-layout-scroll')
 list.scrollTop=scrollPositions.get(box)||0
 list.addEventListener('scroll',()=>scrollPositions.set(box,list.scrollTop),{signal:api.signal})
}
demo('sticky',{
 knobs:{stick:['붙이기',['켜기','끄기']],offset:['위쪽 여백',['없음','8px']]},
 html:s=>feed(appBar()+['5월 12일 월요일','5월 13일 화요일'].map((day,i)=>
  div('day',div('date'+(s.stick?' ua-layout-loose':''),`<b>${day}</b>`,` style="top:${s.offset?8:0}px;margin-top:${s.offset?8:0}px"`)+diary.slice(i*4,i*4+4).map(entry).join(''))).join(''),
  `<i class="ua-layout-stop${s.stick?' ua-layout-loose':''}" style="top:${s.offset?8:0}px"${tag(s.stick?'스티키 끔':'스티키')}></i>`),
 mount:keepScroll,
 note:()=> '알림장을 위로 밀어 날짜가 어디에서 멈추는지 살펴봅니다.',
 line:s=>['알림장 날짜 위에 ',s.offset?'8px의 여백을 두고':'여백을 두지 않고',', 스크롤할 때 날짜가 ',s.stick?'글과 함께 올라가도록 스티키를 꺼':'화면 위에 붙어 있도록 스티키를 켜',' 주세요.']
})
demo('fixed-positioning',{
 knobs:{side:['버튼 자리',['오른쪽 아래','왼쪽 아래']]},
 html:s=>feed(appBar()+diary.map(entry).join('')+div('tail','알림장 끝'),
  `<button type="button" class="ua-b is-main ua-layout-fixed" style="${s.side?'left':'right'}:12px" data-on="jump"${tag('고정 배치')}>${ic('arrow-up',16)}맨 위</button>`),
 mount(box,api){api.el('.ua-layout-scroll').scrollTop=140},
 on:{jump(api){const list=api.el('.ua-layout-scroll');list.scrollTop=0;list.focus({preventScroll:true});api.say('맨 위로 이동했습니다.')}},
 note:()=> '알림장을 움직여도 맨 위 버튼은 제자리에 있습니다.',
 line:s=>['알림장 화면 ',s.side?'왼쪽':'오른쪽',' 아래에 맨 위 버튼을 고정 배치하고, 누르면 첫 알림까지 올라가게 해 주세요.']
})

demo('z-index',{
 knobs:{top:['맨 앞',tiles],overlap:['겹침',['많이','조금']]},
 html:s=>{
  const order=[[0,1,2],[1,0,2],[2,1,0]][s.top]
  return wide(div('depth',tiles.map((name,i)=>div('layer',`<b>${name}</b>${s.top===i?'<span>3층</span>':''}`,
   ` style="z-index:${3-order.indexOf(i)};left:${i*(s.overlap?16:9)}%;top:${i*(s.overlap?58:32)}px;align-content:${i>s.top?'end':'space-between'}"${i===s.top?tag('맨 앞'):''}`)
  ).join('')+div('levels',order.map((i,j)=>`<b>${3-j}층 ${tiles[i]}</b>`).join(''),tag('z-index','right'))))
 },
 line:s=>['출석, 퀴즈, 과제 카드를 ',s.overlap?'조금만':'많이',' 겹쳐 놓고 ',tiles[s.top],' 카드의 z-index를 가장 높여 맨 앞에 보이게 해 주세요.']
})
const foods=['보리밥','미역국','달걀말이','깍두기','사과']
const atEnd=list=>list.scrollTop+list.clientHeight>=list.scrollHeight-1
demo('overflow',{
 knobs:{mode:['넘친 내용',['스크롤','자르기','넘쳐 보이기']]},
 html:s=>wide(div('title',ic('utensils',18)+'오늘의 급식')+div('tray',div('limit',foods.map(x=>`<span>${x}</span>`).join(''),
  ` style="overflow:${['auto','hidden','visible'][s.mode]}"${s.mode?'':' tabindex="0" role="region" aria-label="급식 메뉴"'}${tag('오버플로')}`)+(s.mode?'':btn('더 보기','more','is-text')))),
 mount(box,api){
  if(api.s.mode)return
  const list=api.el('.ua-layout-limit'),more=api.el('[data-on=more]')
  list.addEventListener('scroll',()=>{more.textContent=atEnd(list)?'처음으로':'더 보기'},{signal:api.signal})
 },
 on:{more(api){const list=api.el('.ua-layout-limit');list.scrollTop=atEnd(list)?0:list.scrollHeight}},
 note:s=>['상자 안을 스크롤하면 나머지 두 가지도 보입니다.','상자 아래 두 가지는 잘립니다.','나머지 두 가지는 상자 밖에 보입니다.'][s.mode],
 line:s=>['급식표를 세 줄 높이로 만들고 오버플로가 생기면 ',['상자 안에서 스크롤해 더 볼 수 있게 해','넘치는 메뉴를 잘라','나머지 메뉴를 상자 밖까지 보여'][s.mode],' 주세요.']
})

const ratios=['16:9','4:3','1:1']
demo('aspect-ratio',{
 knobs:{ratio:['종횡비',ratios],width},
 html:s=>wide(div('ratio',div('photo',scene()+`<b>${ratios[s.ratio]}</b>`,` style="width:${s.width}%;aspect-ratio:${ratios[s.ratio].replace(':','/')}"${tag('종횡비')}`))),
 line:s=>['사진 퀴즈의 그림 폭을 화면의 ',s.width+'%','로 잡고, 화면 크기가 바뀌어도 ',ratios[s.ratio],' 종횡비를 유지해 주세요.']
})
demo('object-fit',{
 knobs:{fit:['이미지 맞춤',['채우기','모두 보이기','늘이기']]},
 html:s=>wide(div('fit',scene(['xMidYMid slice','xMidYMid meet','none'][s.fit]),tag('이미지 맞춤'))),
 note:s=>['양옆이 잘려도 해는 둥급니다.','그림 전체가 보이고 위아래가 빕니다.','그림을 세로로 늘려 해가 길쭉합니다.'][s.fit],
 line:s=>['사진 퀴즈의 정사각형 칸에 이미지 맞춤을 적용해 ',['비율을 지키면서 칸을 채우고 양옆을 잘라','위아래가 비어도 그림 전체를 비율에 맞게 보여','비율과 관계없이 그림을 칸에 맞게 늘려'][s.fit],' 주세요.']
})
const notice='<b>현장 체험 학습</b><span>금요일 9시 출발</span><b>준비물</b><span>도시락, 물, 모자</span>'
demo('print-layout',{
 knobs:{view:['보기',['종이','화면']]},
 html:s=>wide(s.view?div('screen',div('title',ic('bell',16)+'알림장 목록')+div('papertext',notice)+confirm(s),tag('화면')):
  div('sheet',div('papertext',notice),tag('인쇄 화면'))),
 on:{confirm:toggle},
 note:s=>s.view?'화면에는 목록과 확인 버튼도 있습니다.':'A4 종이에는 안내 글만 남습니다.',
 line:s=>['알림장의 인쇄 화면은 A4에 안내 글만 나오게 하고, ',s.view?'일반 화면에서는 목록과 확인 버튼도 보여':'미리 보기에서는 목록과 확인 버튼을 숨겨',' 주세요.']
})

const points=[480,768,1024]
const columns=w=>1+points.filter(p=>w>=p).length
demo('breakpoint',{
 knobs:{w:range('화면 폭',320,1280,768,16)},
 html:s=>wide(div('ticks',points.map(p=>`<span style="left:${p/12.8}%">${p}</span>`).join('')+
  `<i style="width:${s.w/12.8}%"></i>`,tag('브레이크포인트'))+
  div('sample',groups(8,columns(s.w),4),` style="width:${s.w/12.8}%"`)),
 note:s=>`폭 ${s.w}px에서는 한 줄에 ${columns(s.w)}개씩 놓입니다.`,
 line:s=>['모둠 카드의 브레이크포인트를 480, 768, 1024px로 정해 한 열씩 늘리고, 폭 ',size(s.w),'에서는 ',columns(s.w)+'열','로 보여 주세요.']
})
const devices=['휴대폰','태블릿','컴퓨터']
demo('responsive-layout',{
 knobs:{device:['기기',devices]},
 html:s=>wide(div('device ua-layout-d'+s.device,groups(6,s.device+1,6),tag('반응형 배치'))),
 note:s=>`${devices[s.device]} 화면에 모둠 카드를 ${s.device+1}열로 놓습니다.`,
 line:s=>['퀴즈 모둠 카드에 반응형 배치를 적용하고 ',devices[s.device],' 화면에서는 한 줄에 ',(s.device+1)+'개씩',' 보이게 해 주세요.']
})
demo('whitespace',{
 knobs:{space:['여백',['넉넉하게','빽빽하게']]},
 html:s=>wide(div('notice',entry(diary[0])+div('space','',` style="height:${s.space?2:36}px"`)+entry(diary[1]),
  ` style="padding:${s.space?4:22}px"${tag('여백')}`)),
 line:s=>['알림장에서 같은 묶음 안의 글은 가까이 두고, 일정과 준비물 사이의 여백을 ',s.space?'2px로 좁혀':'36px로 넓혀',' 주세요.']
})
demo('safe-area',{
 knobs:{safe:['안전 영역',['지킴','안 지킴']]},
 html:s=>phone(div('safe',`<b>오늘의 과제</b>${entry(['독서 기록장','금요일까지'])}${confirm(s,'과제 제출')}`,
  ` style="inset:${s.safe?0:34}px 0 ${s.safe?0:28}px"`)+
  `<i class="ua-layout-camera"></i><i class="ua-layout-handle"></i><i class="ua-layout-bound"${tag('안전 영역')}></i>`,{page:''}),
 on:{confirm:toggle},
 line:s=>['과제 제출 화면에서 ',s.safe?'안전 영역을 무시하고 제목과 제출 버튼을 화면 맨 위와 맨 아래에 붙여':'카메라와 아래 손잡이에 가리지 않도록 제목과 제출 버튼을 안전 영역 안에 놓아',' 주세요.']
})

const layers=['마진','테두리','패딩','내용']
demo('box-model',{
 init:{selected:2},
 knobs:{pad:['패딩',['24px','40px']]},
 html:s=>wide(div('model',layers.map((x,i)=>`<button type="button" class="ua-layout-band ${['ua-hatch-out','','ua-hatch-in',''][i]}" data-on="select" data-i="${i}" aria-pressed="${i===s.selected}"><b>${x}</b></button>`).join(''),
  ` style="--pad:${s.pad?40:24}px"${tag('박스 모델')}`)),
 on:{select:choose},
 note:s=>['마진은 테두리 바깥의 여백입니다.','테두리는 카드의 경계입니다.','패딩은 테두리와 내용 사이의 여백입니다.','글이나 그림이 들어가는 자리입니다.'][s.selected],
 line:s=>['알림장 카드의 박스 모델에서 마진과 테두리는 그대로 두고 내용 둘레에 패딩을 ',s.pad?'40px':'24px','만큼 넣어 주세요.']
})
demo('flex-wrap',{
 knobs:{wrap:['줄바꿈',['다음 줄','한 줄']],width},
 html:s=>wide(div('title',ic('users',18)+'퀴즈 참가자')+div('chips',[...names,'1모둠','2모둠','3모둠','4모둠'].map(x=>`<span>${x}</span>`).join(''),
  ` style="width:${s.width}%;flex-wrap:${s.wrap?'nowrap':'wrap'}"${tag('줄바꿈 배치')}`)),
 line:s=>['퀴즈 참가자 칸을 화면 폭의 ',s.width+'%','로 정하고, ',s.wrap?'줄바꿈 배치를 쓰지 말고 한 줄을 넘는 이름은 잘라':'줄바꿈 배치로 칸에 맞지 않는 이름을 다음 줄에 놓아',' 주세요.']
})
const passage='금요일에는 우리 반이 함께 현장 체험 학습을 갑니다. 도시락과 물을 챙겨 아침 아홉 시까지 교실에 모입니다.'
demo('max-width',{
 knobs:{limit:['최대 너비',['켜기','끄기']],width:{...width,min:40,value:100}},
 html:s=>wide(div('reader',div('page',div('read',passage,` style="max-width:${s.limit?'none':'10em'}"${tag('최대 너비')}`),` style="width:${s.width}%"`))),
 line:s=>['알림장 본문 영역을 화면 폭의 ',s.width+'%','로 잡고 ',s.limit?'최대 너비 제한 없이 글을 영역 전체에 펼쳐':'글의 최대 너비를 한글 열 글자 폭으로 제한해 가운데에 놓아',' 주세요.'],
 mount(box,api){
  const el=api.el('.ua-layout-read'),r=box.ownerDocument.createRange()
  const watch=new ResizeObserver(()=>{
   r.selectNodeContents(el)
   const first=r.getClientRects()[0]
   if(!first)return
   const y=first.top
   let n=0
   while(n<passage.length){
    r.setStart(el.firstChild,n);r.setEnd(el.firstChild,n+1)
    if(r.getBoundingClientRect().top>y+1)break
    n++
   }
   api.cap(`첫 줄에 공백을 포함해 ${n}자가 들어갑니다.`)
  })
  watch.observe(el)
  api.signal.addEventListener('abort',()=>watch.disconnect(),{once:true})
 }
})
const steps=[4,8,12,16,24,32]
demo('spacing-scale',{
 knobs:{scale:['간격',['4의 배수','제각각']]},
 html:s=>wide(div('scale',(s.scale?[7,19,5,30,14,23]:steps).map(n=>`<div><b>${n}px</b><i style="width:${n/32*100}%"></i></div>`).join(''),tag('간격 체계'))),
 note:s=>s.scale?'막대 끝이 4px 눈금과 어긋납니다.':'모든 막대가 4px 눈금에 맞습니다.',
 line:s=>['알림장 카드에 쓸 간격 체계를 ',s.scale?'7, 19, 5, 30, 14, 23px로 각각 정해':'4, 8, 12, 16, 24, 32px로 통일해',' 주세요.']
})

// 왼쪽 창과 오른쪽 알림장이 같은 스크롤 위치를 씁니다.
demo('viewport',{
 knobs:{rows:['창 높이',['두 칸','세 칸']]},
 html:(s,u)=>wide(div('view',
  div('map',times(diary.length,i=>`<span>${i+1}</span>`)+
   `<div class="ua-layout-thumb" role="scrollbar" tabindex="0" aria-label="보이는 범위" aria-controls="${u}-view" aria-orientation="vertical" aria-valuenow="0" style="height:${(2+s.rows)/diary.length*100}%">${ic('grip-horizontal',20)}</div>`)+
  div('zoom',diary.map(([title,sub],i)=>entry([`${i+1}. ${title}`,sub])).join(''),` id="${u}-view" style="height:${(2+s.rows)*76}px"${scrollAttr}${tag('뷰포트')}`))),
 note:()=> '왼쪽의 파란 창을 끌거나 위아래 방향키로 옮깁니다.',
 line:s=>['긴 알림장에서 뷰포트에 알림 ',s.rows?'세':'두',' 개가 보이게 하고, 스크롤할 때 전체 목록에서 지금 보는 범위를 표시해 주세요.'],
 mount(box,api){
  const bar=api.el('.ua-layout-thumb'),list=api.el('.ua-layout-zoom'),o={signal:api.signal}
  const max=(diary.length-2-api.s.rows)*76,travel=()=>bar.parentElement.clientHeight-bar.offsetHeight
  const sync=()=>{
   const y=list.scrollTop
   bar.style.transform=`translateY(${travel()*y/max}px)`
   bar.setAttribute('aria-valuenow',Math.round(100*y/max))
   bar.setAttribute('aria-valuetext',`${Math.floor(y/76)+1}번부터 ${Math.ceil((y+list.clientHeight)/76)}번까지`)
  }
  let from
  bar.addEventListener('pointerdown',e=>{bar.setPointerCapture(e.pointerId);from=e.clientY-list.scrollTop*travel()/max},o)
  bar.addEventListener('pointermove',e=>{if(bar.hasPointerCapture(e.pointerId))list.scrollTop=(e.clientY-from)*max/travel()},o)
  bar.addEventListener('keydown',e=>{
   const h=list.clientHeight,y=list.scrollTop
   const next={ArrowUp:y-76,ArrowDown:y+76,PageUp:y-h,PageDown:y+h,Home:0,End:max}[e.key]
   if(next!=null){e.preventDefault();list.scrollTop=next}
  },o)
  list.addEventListener('scroll',sync,o)
  sync()
 }
})
})
