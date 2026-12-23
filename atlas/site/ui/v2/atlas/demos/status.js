// 상태와 알림
UIA.push(({demo,phone,btn,ic,tag})=>{
demo('toast',{
 init:{open:true},
 knobs:{at:['자리',['아래','위']],time:['머무는 시간',['3초','5초']]},
 html:s=>phone(`<div class="ua-status-save">${btn('알림장 저장','open','is-main is-wide')}</div>${s.open?`<div class="ua-status-toast ${s.at?'is-top':''}" role="group" aria-label="토스트"${tag('토스트','right')}>${ic('check',16)}<span>알림장을 저장했습니다</span></div>`:''}`,{items:[['준비물','색연필, 풀, 가위'],['독서 기록장','월요일까지'],['급식 안내','수요일은 도시락']]}),
 line:s=>['저장이 끝나면 화면 ',s.at?'위쪽':'아래쪽','에 "알림장을 저장했습니다"라는 토스트를 띄우고, 누르지 않아도 ',s.time?'5초':'3초',' 뒤에 저절로 사라지게 해 주세요.'],
 on:{open:api=>api.set({open:true},'알림장을 저장했습니다')},
 mount(box,api){if(api.s.open&&!api.reduced)api.after(api.s.time?5000:3000,()=>api.set({open:false}))}
})
})
