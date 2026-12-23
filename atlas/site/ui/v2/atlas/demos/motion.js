// 움직임
UIA.push(({demo,board,tag})=>{
const EASE=[['일정하게','linear'],['끝에서 감속','cubic-bezier(.16,1,.3,1)'],['처음에 가속','cubic-bezier(.7,0,.84,0)']]
// 같은 시간마다 남긴 발자국입니다. 간격이 넓은 곳이 빠른 곳입니다.
const bez=(x1,y1,x2,y2)=>x=>{let t=x;for(let i=0;i<12;i++){const f=3*(1-t)**2*t*x1+3*(1-t)*t*t*x2+t**3-x,d=3*(1-t)**2*x1+6*(1-t)*t*(x2-x1)+3*t*t*(1-x2);t=Math.min(1,Math.max(0,t-f/(d||1)))}return 3*(1-t)**2*t*y1+3*(1-t)*t*t*y2+t**3}
const F=[x=>x,bez(.16,1,.3,1),bez(.7,0,.84,0)]
demo('easing',{
 again:'다시 출발',
 knobs:{curve:['빠르기',EASE.map(x=>x[0])],time:{label:'시간',min:200,max:1200,step:100,value:700,unit:'ms'}},
 html:s=>board(`<div class="ua-motion-track"${tag('같은 시간 간격','right')}>${Array.from({length:9},(_,i)=>`<i style="left:${(F[s.curve](i/8)*100).toFixed(1)}%"></i>`).join('')}<b class="ua-motion-ball" style="animation-timing-function:${EASE[s.curve][1]};animation-duration:${s.time}ms"></b></div>`),
 note:s=>['자국 사이가 모두 같습니다. 기계처럼 움직입니다.','뒤로 갈수록 촘촘합니다. 도착 직전에 느려집니다.','앞쪽이 촘촘합니다. 천천히 출발해 빨라집니다.'][s.curve],
 line:s=>['알림 카드가 옆으로 옮겨 갈 때 ',['끝까지 같은 빠르기로','빠르게 출발해 도착 직전에 느려지게','천천히 출발해 점점 빨라지게'][s.curve],' 움직이고, 걸리는 시간은 ',(s.time/1000)+'초','로 맞춰 주세요.']
})
})
