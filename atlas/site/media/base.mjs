export const el=(p,k)=>p.querySelector('[data-do="'+k+'"]')
export const timeline=(parent,draw,stop,frames=480)=>{
 const seek=parent.querySelector('input'), toggle=el(parent,'play'),time=parent.querySelector('output')
 let on=false, pos=0, raf=0, prev=0
 function paint(){draw(pos);seek.value=pos;time.textContent=(pos/60).toFixed(1)+' s'}
 function frame(now){
   if(!on)return
   if(!prev)prev=now
   const n=Math.floor(Math.min(100,now-prev)*.06)
   if(n){prev=now-((now-prev)% (1000/60));pos=(pos+n)%frames;paint()}
   raf=requestAnimationFrame(frame)
 }
 function play(b){
   cancelAnimationFrame(raf);on=b;prev=0
   toggle.innerHTML=window.icon(b?'pause':'play')+(b?'일시 정지':'재생')
   toggle.setAttribute('aria-pressed',String(on))
   if(on)raf=requestAnimationFrame(frame)
 }
 toggle.onclick=()=>{if(!on&&pos>=frames-1){pos=0;paint()}play(!on)}
 el(parent,'reset').onclick=()=>{play(false);pos=0;paint()}
 seek.max=frames-1;seek.oninput=()=>{play(false);pos=+seek.value;paint()}
 const visibility=()=>{if(document.hidden)play(false)}
 document.addEventListener('visibilitychange',visibility)
 paint()
 return ()=>{play(false);document.removeEventListener('visibilitychange',visibility);stop?.()}
}
export function background(c){
 const g=c.createLinearGradient(0,0,960,540);g.addColorStop(0,'#132949');g.addColorStop(1,'#0a1528')
 c.fillStyle=g;c.fillRect(0,0,960,540)
 c.fillStyle='#ffffff24'
 for(let i=0;i<960;i+=32)for(let j=0;j<540;j+=32)c.fillRect(i,j,1.8,1.8)
}
export const swatch=['#68cddb','#79aaff','#f19770','#72d7b1','#f5ce84','#aeacf7']
export function object(c,x,y,w,h,a,color,ball=false){
 c.save();c.translate(x,y);c.rotate(a)
 const grad=c.createLinearGradient(-w/3,-h/2,w/2,h/2)
 grad.addColorStop(0,'#fafaff');grad.addColorStop(.28,color);grad.addColorStop(1,color+'be')
 c.shadowColor='#0004';c.shadowBlur=12;c.shadowOffsetY=6;c.fillStyle=grad
 c.beginPath(); if(ball)c.arc(0,0,w/2,0,Math.PI*2)
 else if(c.roundRect)c.roundRect(-w/2,-h/2,w,h,5)
 else c.rect(-w/2,-h/2,w,h)
 c.fill();c.shadowBlur=0;c.shadowOffsetY=0;c.strokeStyle='#ffffffb5';c.lineWidth=1.7;c.stroke()
 if(!ball){c.fillStyle='#0002';c.fillRect(-w/2+3,h/2-9,w-6,8)}
 c.restore()
}
// 미리 계산한 고정 간격 프레임으로 느린 기기에서도 앞뒤 탐색 결과를 유지한다.
