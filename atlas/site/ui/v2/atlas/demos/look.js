// 모양과 글자
UIA.push(({demo,board,phone,btn,tag,ic})=>{
const range=(label,min,max,value,unit='px',step=1)=>({label,min,max,value,unit,step})
const sheet=body=>board(body,'ua-look-board')
const box=(cls,body,name='',style='')=>`<div class="ua-look-${cls}"${name?tag(name):''}${style?` style="${style}"`:''}>${body}</div>`
const action=(s,label)=>btn(s.done?ic('check',16)+'저장 취소':label,'save','is-main')
const save=api=>api.set({done:!api.s.done},api.s.done?'저장을 취소했습니다.':'저장했습니다.')
const prep='<b>준비물</b><span>색연필, 풀, 가위</span>'
const card=(name,style)=>box('card',prep,name,style)

demo('border-radius',{
 knobs:{r:range('반지름',0,40,20),top:['자리',['네 모서리','위쪽만']]},
 html:s=>sheet(box('corners',box('round',prep)+action(s,'알림장 저장'),'라운드',`--curve:${s.r}px${s.top?' '+s.r+'px 0 0':''}`)),
 line:s=>['알림장 카드와 저장 버튼은 ',s.top?'위쪽 두 모서리에만':'네 모서리 모두에',' 반지름 ',s.r+'px','의 라운드를 적용해 주세요.'],
 on:{save}
})
demo('pill-shape',{
 knobs:{short:['글 길이',['길게','짧게']]},
 html:s=>{
  const label=s.short?'저장':'우리 반 알림장 저장'
  const chip=`<span>${s.short?'준비물':'내일 준비물'}</span>`
  return sheet(box('pill',chip+action(s,label),'알약 모양')+box('pill is-round',chip+btn(s.done?'저장 취소':label,'save')))
 },
 note:()=>'아래쪽은 모서리만 살짝 둥글고, 위쪽은 양 끝이 반원입니다.',
 line:s=>['알림장의 ',s.short?'‘준비물’ 칩과 ‘저장’':'‘내일 준비물’ 칩과 ‘우리 반 알림장 저장’',' 버튼을 글 길이에 상관없이 양 끝이 반원인 알약 모양으로 만들어 주세요.'],
 on:{save}
})
demo('border',{
 knobs:{size:range('굵기',1,6,3),dash:['모양',['실선','점선']]},
 html:s=>sheet(card('테두리',`border:${s.size}px ${s.dash?'dotted':'solid'} var(--px-${s.gray?'text-muted':'accent'})`)+
  btn(s.gray?'파란색으로 변경':'회색으로 변경','color')),
 line:s=>['알림장 준비물 카드에 ',s.size+'px',' 두께의 ',(s.gray?'회색 ':'파란색 ')+(s.dash?'점선':'실선'),' 테두리를 둘러 주세요.'],
 on:{color:api=>api.set({gray:!api.s.gray},api.s.gray?'파란색 테두리입니다.':'회색 테두리입니다.')}
})
demo('hairline',{
 knobs:{thick:['구분선',['1px','3px']]},
 html:s=>sheet(box('rules',`<span>월요일 비빔밥</span><i style="height:${s.thick?3:1}px"></i><span>화요일 카레밥</span>`,s.thick?'굵은 선':'헤어라인')+
  box('zoom',[1,3].map(n=>`<div class="${n===(s.thick?3:1)?'is-blue':''}">${n}px<i style="height:${n*(s.zoom?8:1)}px"></i></div>`).join(''))+
  btn(s.zoom?ic('zoom-out',16)+'원래 크기':ic('zoom-in',16)+'8배 확대','zoom')),
 line:s=>['급식표에서 요일 사이를 ',s.thick?'1px 헤어라인보다 굵은 3px 선':'1px 헤어라인','으로 구분해 주세요.'],
 on:{zoom:api=>api.set({zoom:!api.s.zoom},api.s.zoom?'원래 크기입니다.':'선을 8배로 확대했습니다.')}
})

const shadow=name=>name?`var(--px-shadow-${name})`:'none'
demo('drop-shadow',{
 knobs:{depth:['진하기',['진하게','옅게','없음']],narrow:['퍼짐',['넓게','좁게']]},
 html:s=>{
  const level=[['dialog','sheet'],['float','card'],[]][s.depth][s.narrow]
  return sheet(box('shadow',card('그림자','box-shadow:'+shadow(level)))+(level?'':box('sample','다시 켰을 때','','box-shadow:'+shadow(s.narrow?'card':'float'))))
 },
 line:s=>['알림장 카드의 그림자를 ',s.depth===2?'끄고, 다시 켜면':s.depth?'옅게 넣고':'진하게 넣고',' ',s.narrow?'좁게':'넓게',' 퍼지도록 해 주세요.']
})
demo('elevation',{
 knobs:{level:range('높이',0,3,2,'층')},
 html:s=>sheet(box('lift',card('엘리베이션',`box-shadow:${shadow(['','card','float','sheet'][s.level])};transform:translateY(-${s.level*12}px)`))+
  box('side',`옆모습 <b>${s.level}층</b><i style="bottom:${s.level*12}px"></i>`)),
 line:s=>['알림장 카드의 엘리베이션을 ',s.level+'층','에 맞춰 ',['바닥에 붙이고 그림자를 없애','살짝 띄우고 작은 그림자를 넣어','띄우고 넓은 그림자를 넣어','가장 높이 띄우고 그림자를 넓고 진하게 넣어'][s.level],' 주세요.']
})
const game=ic('trophy',32)+'<b>우리 반 퀴즈</b>'
demo('gradient',{
 knobs:{dir:['방향',['가로','세로','대각선']],soft:['색의 세기',['진하게','연하게']]},
 html:s=>sheet(box('poster ua-look-gradient'+(s.soft?' is-soft':''),game,'그라데이션',`--angle:${[90,180,135][s.dir]}deg`)),
 line:s=>['퀴즈 표지에 파란색에서 보라색으로 이어지는 그라데이션을 ',['왼쪽에서 오른쪽으로','위에서 아래로','왼쪽 위에서 오른쪽 아래로'][s.dir],' ',s.soft?'연하게':'진하게',' 넣어 주세요.']
})
demo('glassmorphism',{
 knobs:{blur:range('흐림',0,24,10)},
 html:s=>sheet(box('scene',box('glass',game,'글래스모피즘','--blur:'+s.blur+'px'))),
 note:()=>'뒤의 무늬가 글자와 겹쳐 잘 안 읽히면 유리판의 흐림을 높입니다.',
 line:s=>['퀴즈 제목에 글래스모피즘을 적용해 반투명 유리판을 깔고, 뒤에 비치는 무늬의 흐림을 ',s.blur+'px','로 맞춰 주세요.']
})
demo('flat-design',{
 knobs:{raised:['표현',['플랫','입체']]},
 html:s=>sheet(box('quiz'+(s.raised?' is-raised':''),ic('gamepad-2',36)+`<b>${(s.n||1)+2} + 4 = ?</b>`+btn('다음 문제','next','is-main'),s.raised?'입체 표현':'플랫 디자인')),
 line:s=>['퀴즈 카드와 다음 문제 버튼에 ',s.raised?'플랫 디자인 대신 빛과 그림자로 입체감을 더해':'빛과 그림자를 뺀 플랫 디자인을 적용해',' 주세요.'],
 on:{next:api=>{const n=(api.s.n||1)+1;api.set({n},`${n+2} 더하기 4입니다.`)}}
})
demo('opacity',{
 knobs:{alpha:range('불투명도',0,100,60,'%',5)},
 html:s=>sheet(box('checks',box('poster',game,'불투명도','opacity:'+s.alpha/100))+`<b>${s.alpha}%</b>`),
 line:s=>['퀴즈 표지의 바탕과 제목, 그림을 한데 묶어 불투명도를 ',s.alpha+'%','로 맞춰 주세요.']
})

const role=['적용할 곳',['제목','본문']]
const weights={400:'regular',500:'medium',600:'semibold',700:'bold'}
const target=s=>s.body?'본문':'제목'
const em=s=>(s.space/100).toFixed(2)+'em'
demo('letter-spacing',{
 knobs:{space:range('자간',-8,20,12,'%'),body:role},
 html:s=>{
  const line=(str,active)=>active?box('track',[...str].map(c=>`<span>${c}</span>`).join(''),'자간',`letter-spacing:${em(s)};--gap:${Math.abs(s.space)/100}em`):str
  return sheet(box('type',`<div>${line('준비물',!s.body)}</div><div>${line('색연필과 가위',s.body)}</div>`)+`<b>${em(s)}</b>`)
 },
 note:s=>s.space?`글자 크기의 ${Math.abs(s.space)}%만큼 ${s.space<0?'좁혔습니다.':'넓혔습니다.'}`:'기본 간격입니다.',
 line:s=>['알림장 준비물 카드에서 ',target(s),'의 자간만 ',em(s),'으로 조절해 주세요.']
})
demo('line-height',{
 knobs:{height:range('줄간격',100,220,160,'%',5),big:['글자 크기',['보통','크게']]},
 html:s=>sheet(box('leading'+(s.big?' is-big':''),['내일은 소풍입니다.','아홉 시에 모입니다.','물과 도시락을','꼭 챙겨 옵니다.'].map(x=>`<div>${x}</div>`).join(''),'줄간격',`line-height:${s.height}%;--gap:${(s.height-100)/100}em`)),
 line:s=>['알림장 본문은 ',s.big?'큰 글씨':'보통 크기 글씨','로 쓰고 줄간격은 글자 크기의 ',s.height+'%','로 맞춰 주세요.']
})
demo('font-weight',{
 knobs:{weight:range('글자 굵기',400,700,700,'',100),body:role},
 html:s=>{
  const part=(str,active)=>active?box('ink',str,'글자 굵기',`font-weight:var(--px-fw-${weights[s.weight]})`):str
  return sheet(box('type',`<div>${part('준비물',!s.body)}</div><div>${part('색연필과 가위',s.body)}</div>`)+
   box('weights',Object.keys(weights).map(n=>`<span class="${+n===s.weight?'is-blue':''}" style="font-weight:var(--px-fw-${weights[n]})">${n}</span>`).join('')))
 },
 line:s=>['알림장 준비물 카드에서 ',target(s),'의 글자 굵기만 ',String(s.weight),'으로 지정해 주세요.']
})

const full='금요일에는 우리 반이 함께 도서관에 갑니다. 빌린 책과 독서 기록장을 가방에 넣어 옵니다.'
const width=range('글 폭',55,100,80,'%',5)
const limit=s=>s.rows+'-'+s.width
demo('text-truncation',{
 knobs:{rows:['줄 수',['한 줄','두 줄']],width},
 html:(s,u)=>{
  const more=s.more===limit(s)
  return sheet(`<div class="ua-look-cut" id="${u}-text" style="width:${s.width}%;-webkit-line-clamp:${more?'unset':s.rows+1}"${tag(more?'전체 글':'말줄임')}>${full}</div>
   <button type="button" class="ua-b is-text" data-on="more" aria-expanded="${more}" aria-controls="${u}-text">${more?'접기':'더 보기'}${ic(more?'chevron-up':'chevron-down',16)}</button>`)
 },
 line:s=>['알림장 목록의 글 폭을 카드 너비의 ',s.width+'%','로 맞춰 주세요. ',s.rows?'두 줄':'한 줄','을 넘으면 말줄임표를 붙이고 더 보기를 누르면 글 전체를 펼쳐 주세요.'],
 on:{more:api=>{const key=limit(api.s);api.set({more:api.s.more===key?'':key})}}
})
demo('word-break',{
 knobs:{split:['어절 처리',['낱말째 넘김','중간에서 끊음']],width:range('글 폭',6.5,8.5,8,'em',.5)},
 html:s=>{
  const row=(split,active)=>box('wrap'+(active?'':' is-muted'),'금요일은 <b>현장체험학습</b>',active?'어절 줄바꿈':'',`width:${s.width}em;word-break:${split?'break-all':'keep-all'}`)
  return sheet(row(s.split,true)+row(!s.split,false))
 },
 note:s=>s.split?'위에서는 낱말이 끊기고, 아래에서는 통째로 넘어갑니다.':'위에서는 낱말이 통째로 넘어가고, 아래에서는 끊깁니다.',
 line:s=>['알림장 본문 폭을 ',s.width+'em','으로 맞추고, 어절 줄바꿈은 ',s.split?'줄 끝에서 낱말 중간도 끊을 수 있게':'낱말이 다 들어가지 않으면 통째로 다음 줄로 넘기게',' 해 주세요.']
})
demo('typographic-hierarchy',{
 knobs:{same:['글의 차례',['차례가 있음','모두 같음']]},
 html:s=>sheet(box('order'+(s.same?'':' is-ranked'),'<div>금요일 급식표</div><div>현미밥, 미역국, 불고기</div><div>후식은 사과입니다.</div>','타이포그래피 위계')),
 line:s=>['급식표의 타이포그래피 위계를 ',s.same?'없애 제목과 메뉴, 후식을 같은 크기와 굵기로 표시해':'살려 제목은 크고 굵게, 메뉴는 보통으로, 후식은 작게 표시해',' 주세요.']
})

// 기기 글꼴에 숫자 폭 기능이 없어도 1과 8의 차이를 비교할 수 있게 한 자리씩 놓습니다.
demo('tabular-nums',{
 init:{score:111},
 knobs:{uneven:['숫자 폭',['고정','숫자마다 다름']]},
 html:s=>{
  const row=fixed=>{
   const digits=[...String(s.score)].map(n=>`<span aria-hidden="true" class="${!fixed&&n==='1'?'is-one':''}">${n}</span>`).join('')
   return `<div><span>${fixed?'고정폭':'다른 폭'}</span><b role="img" aria-label="${s.score}점" class="${fixed?'is-fixed':''}">${digits}점</b></div>`
  }
  return sheet(box('scores',row(!s.uneven)+row(s.uneven),s.uneven?'다른 폭 비교':'고정폭 숫자')+btn(s.score===988?'처음 점수':ic('plus',16)+'점수 올리기','add'))
 },
 line:s=>['퀴즈 점수판에 ',s.uneven?'고정폭 숫자와 비교할 수 있게 숫자마다 폭이 다른 점수도 표시해':'고정폭 숫자를 써서 점수가 바뀌어도 각 자리를 맞춰',' 주세요.'],
 on:{add:api=>{const old=api.s.score,score=old===988?111:old+(old%100===11?77:23);api.set({score},`${score}점입니다.`)}}
})
demo('serif-sans-serif',{
 knobs:{sans:['글꼴',['세리프','산세리프']]},
 html:s=>{
  const row=sans=>box('face'+(sans?'':' is-serif')+(sans===!!s.sans?' is-blue':''),'<span aria-hidden="true"><i>가</i></span>가을 소풍 안내',sans===!!s.sans?sans?'산세리프':'세리프':'')
  return sheet(row(false)+row(true))
 },
 note:()=>'확대한 ‘가’에서 획 끝의 장식을 비교합니다. 기기에 따라 두 글꼴이 비슷할 수 있습니다.',
 line:s=>['알림장의 가을 소풍 제목에는 세리프와 산세리프 중 ',s.sans?'획 끝이 깔끔한 산세리프':'획 끝에 장식이 있는 세리프',' 글꼴을 써 주세요.']
})

const shades=[['보통','muted','5.27'],['연하게','placeholder','3.04'],['진하게','primary','16.56']]
demo('color-contrast',{
 knobs:{ink:['글자색',shades.map(a=>a[0])]},
 html:s=>{
  const [,tone,ratio]=shades[s.ink],pass=Number(ratio)>=4.5
  return sheet(box('contrast','내일 준비물은 색연필입니다.','색상 대비','color:var(--px-text-'+tone+')')+
   box('ratio',`<b>${ratio} : 1</b>${ic(pass?'circle-check':'circle-x',18)}${pass?'통과':'부족'}`))
 },
 note:()=>'흰 배경의 일반 크기 글자는 4.5 대 1 이상이면 통과합니다.',
 line:s=>['알림장 본문의 흰 배경과 ',['회색','연한 회색','짙은 회색'][s.ink],' 글자의 색상 대비를 ',shades[s.ink][2]+' 대 1',s.ink===1?'로 낮춘 비교 예를 보여 주세요.':'로 맞춰 주세요.']
})
const states=[[ic('circle-check'),'저장했습니다.','success'],[ic('triangle-exclamation-point'),'마감 5분 전입니다.','warning'],[ic('circle-x'),'저장하지 못했습니다.','danger']]
demo('semantic-color',{
 knobs:{mix:['색의 뜻',['뜻에 맞게','뒤섞기']]},
 html:s=>sheet(box('states',states.map(([icon,msg],i)=>{
  const tone=states[(i+(s.mix?2:0))%3][2]
  return `<div style="color:var(--px-${tone});background:var(--px-${tone}-soft)">${icon}${msg}</div>`
 }).join(''),'시맨틱 컬러')),
 note:s=>s.mix?'색을 뒤섞은 예입니다. 저장에 성공했는데도 오류처럼 보입니다.':'색을 구별하기 어려워도 그림과 글로 뜻을 알 수 있습니다.',
 line:s=>['과제 제출 화면의 시맨틱 컬러를 ',s.mix?'일부러 뒤섞은 비교 예로 성공은 빨강, 주의는 초록, 오류는 주황':'성공은 초록, 주의는 주황, 오류는 빨강','으로 정하고 그림과 글도 함께 보여 주세요.']
})

const colors=[['파랑','accent'],['보라','tone-purple'],['초록','success']]
const screen=(s,cls,name,icon,style)=>phone(box('screen '+cls,
 `<div${name==='강조색'?'':tag(name)}>${icon}<b>우리 반 알림장</b></div><div>${prep}</div><div><b>독서 기록장</b><span>월요일까지 제출합니다.</span></div>
 <span${name==='강조색'?tag(name):''}>${action(s,'알림장 저장')}</span>`,'',style),{page:''})
demo('accent-color',{
 knobs:{hue:['강조색',colors.map(a=>a[0])],many:['쓰는 곳',['버튼만','여기저기']]},
 html:s=>screen(s,s.many?'is-many':'','강조색',ic('bell'),`--tone:var(--px-${colors[s.hue][1]})`),
 line:s=>['알림장 화면에서 ',colors[s.hue][0],' 계열의 강조색을 ',s.many?'제목과 카드, 저장 버튼에 모두':'화면의 약 10%를 차지하는 저장 버튼에만',' 써 주세요.'],
 on:{save}
})
demo('dark-mode',{
 knobs:{mode:['화면',['어둡게','밝게','기기 설정']]},
 html:s=>screen(s,['is-dark','is-light','is-auto'][s.mode],['다크 모드','밝은 화면','기기 설정'][s.mode],[ic('moon'),ic('sun'),ic('monitor')][s.mode]),
 note:s=>s.mode===2?'기기의 밝은 화면과 어두운 화면 설정을 따라갑니다.':'',
 line:s=>['알림장 화면에서 다크 모드를 ',['켜서 어두운 바탕에 밝은 글씨를 써','꺼서 밝은 바탕에 어두운 글씨를 써','기기 설정에 따라 자동으로 켜고 꺼'][s.mode],' 주세요.'],
 on:{save}
})
demo('high-contrast-mode',{
 knobs:{normal:['선명도',['고대비','보통']]},
 html:s=>screen(s,s.normal?'is-normal':'is-high',s.normal?'보통 화면':'고대비 모드',ic('contrast')),
 line:s=>['알림장 화면에서 고대비 모드를 ',s.normal?'끄고 옅은 바탕과 그림자로 카드를 구분해':'켜고 그림자와 옅은 바탕을 없앤 뒤 글자와 테두리를 진하게 표시해',' 주세요.'],
 on:{save}
})
})
