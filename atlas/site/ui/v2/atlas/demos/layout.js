// 간격과 배치
UIA.push(({demo,board,tag})=>{
demo('padding',{
 knobs:{size:{label:'안쪽 여백',min:0,max:40,step:2,value:16,unit:'px'}},
 html:s=>board(`<div class="ua-layout-ghost">알림장</div><div class="ua-layout-card ua-hatch-in" style="padding:${s.size}px"${tag('패딩','right')}><div class="ua-layout-body"${tag('내용','left')}><b>준비물</b><span>색연필, 풀, 가위</span></div></div><div class="ua-layout-ghost">내일 일정</div>`),
 note:s=>`빗금 친 안쪽이 패딩입니다. 지금 ${s.size}px입니다.`,
 line:s=>['준비물 카드의 안쪽 여백(패딩)을 ',s.size+'px','로 바꾸고, 카드와 카드 사이 간격은 그대로 두게 해 주세요.']
})
})
