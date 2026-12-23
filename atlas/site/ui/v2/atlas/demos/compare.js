// 비교 화면에서만 쓰는 실물입니다. 한 상태에서 여러 용어가 갈라지는 모습을 보입니다.
UIA.push(({demo,phone,board,btn,closeX,scrim,picks,tag,esc})=>{
/* 자리와 뒤 화면을 따로 고르면 이름이 바뀝니다. */
const WIN=[['모달','비모달 창','화면 가운데에 뜨는'],['모달 방식의 바텀 시트','뒤를 막지 않는 바텀 시트','아래에서 올라오는'],['모달 방식의 드로어','뒤를 막지 않는 사이드 시트','오른쪽 옆에서 나오는']]
demo('cmp-window',{
 init:{open:true},
 knobs:{at:['자리',['가운데','아래','옆']],back:['뒤 화면',['막기','계속 조작']]},
 html:s=>phone(s.open?`${s.back?'':scrim(true)}<div class="ua-panel ${['is-center','is-bottom','is-right'][s.at]}${s.back?' is-open-back':''} ua-compare-win" role="group" aria-label="준비물 확인"${tag(WIN[s.at][s.back].split(' ').pop(),'right')}><div class="ua-hd"><b>준비물 확인</b>${closeX()}</div>${picks([['색연필',true],['풀',false]])}<div class="ua-btns">${btn('저장','close','is-main')}</div></div>`:'',{shut:s.open&&!s.back}),
 note:s=>`이 조합의 이름은 ${WIN[s.at][s.back]}입니다. 뒤 알림을 눌러 확인합니다.`,
 line:s=>['준비물 확인을 ',WIN[s.at][2],' ',WIN[s.at][s.back],(s.at===0&&s.back?'으로':'로')+' 열고, 열린 동안 뒤 알림장은 ',s.back?'계속 누를 수 있게':'누를 수 없게',' 해 주세요.']
})
/* 마진, 패딩, 갭을 한 화면에서 겹쳐 봅니다. */
demo('cmp-space',{
 knobs:{out:{label:'마진',min:0,max:28,step:2,value:12,unit:'px'},pad:{label:'패딩',min:0,max:28,step:2,value:12,unit:'px'},gap:{label:'갭',min:0,max:28,step:2,value:12,unit:'px'}},
 html:s=>board(`<div class="ua-compare-out ua-hatch-out" style="padding:${s.out}px"${tag('마진','left')}><div class="ua-compare-card ua-hatch-in" style="padding:${s.pad}px"${tag('패딩','right')}><div class="ua-compare-row" style="gap:${s.gap}px"><span>색연필</span><span>풀</span><span>가위</span></div></div></div><div class="ua-compare-next">다음 알림</div>`),
 note:s=>`주황은 상자 밖 마진 ${s.out}px, 초록은 상자 안 패딩 ${s.pad}px, 파랑은 칸 사이 갭 ${s.gap}px입니다.`,
 line:s=>['준비물 카드 바깥의 마진은 ',s.out+'px',', 테두리 안쪽의 패딩은 ',s.pad+'px',', 준비물 칸 사이의 갭은 ',s.gap+'px','로 맞춰 주세요.']
})
const em=n=>String(n/100)
demo('cmp-letter',{
 knobs:{letter:{label:'자간',min:-6,max:20,step:1,value:0,unit:''},line:{label:'줄간격',min:100,max:240,step:10,value:160,unit:'%'}},
 html:s=>board(`<div class="ua-compare-text" style="letter-spacing:${s.letter/100}em;line-height:${s.line/100}">내일은 현장 체험 학습 날입니다. 아홉 시까지 운동장으로 모입니다. 물과 모자를 꼭 챙깁니다.</div>`),
 note:s=>s.letter>10?'글자가 흩어져 낱말이 한눈에 안 들어옵니다.':s.letter<-3?'글자끼리 붙어 읽기 힘듭니다.':s.line<130?'줄끼리 붙어 읽던 줄을 놓치기 쉽습니다.':s.line>210?'줄이 멀어 한 덩어리로 보이지 않습니다.':'읽기 편한 범위입니다.',
 line:s=>['알림장 본문의 자간은 ',s.letter?em(s.letter)+'em':'0(기본)',', 줄간격은 글자 크기의 ',(s.line/100)+'배','로 맞춰 주세요.']
})
})
