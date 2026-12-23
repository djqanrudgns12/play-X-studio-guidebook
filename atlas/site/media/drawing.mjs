import {timeline,background,object,swatch} from './base.mjs'
import '../../media/genres.js'
function motion(canvas,id){
 const c=canvas.getContext('2d')
 return n=>{
  const t=n/60
  background(c)
  if(id==='easing'){
   const x=(1-Math.cos(Math.PI*Math.min(1,(t%4)/3.4)))/2
   const p=Math.min(1,(t%4)/3.4)
   ;[p,x,1-(1-p)**3].forEach((u,i)=>{
    const y=128+i*146;c.font='23px Freesentation,sans-serif';c.fillStyle='#cddbfb'
    c.fillText(['일정한 속도','천천히 시작하고 끝내기','빠르게 출발해 감속'][i],68,y-42)
    c.fillStyle='#405577';c.fillRect(74,y-2,812,4);object(c,74+812*u,y,44,44,0,swatch[i],true)
   })
  }else{
   const grad=c.createLinearGradient(0,0,0,540);grad.addColorStop(0,'#183657');grad.addColorStop(1,'#ffb285')
   c.fillStyle=grad;c.fillRect(0,0,960,540);c.fillStyle='#ffd4a4';c.beginPath();c.arc(673,196,63,0,Math.PI*2);c.fill()
   ;[1,2,4].forEach((speed,j)=>{
    c.fillStyle=['#576288','#303f66','#101e36'][j]
    c.beginPath();c.moveTo(-1,541)
    for(let x=-1;x<=961;x+=2){
     let p=(x+t*speed*60)*Math.PI/240
     c.lineTo(x,279+81*j-42*Math.cos(p)-19*Math.sin(p*3)-9*Math.sin(p*5))
    }
    c.lineTo(962,541);c.fill()
    if(j>0)for(let k=-1;k<16;k++){
     let x=k*80-(t*speed*60)%80,y=329+j*81-23*Math.cos(k*2)
     c.beginPath();c.moveTo(x-31,y);c.lineTo(x,y-104);c.lineTo(x+31,y);c.fill()
    }
   })
  }
 }
}
window.PX_MEDIA.drawing=(host,id)=>{
 const canvas=host.querySelector('canvas')
 if(id==='easing'||id==='parallax')return timeline(host,motion(canvas,id),null,id==='easing'?240:480)
 const ctx=canvas.getContext('2d')
 return timeline(host,n=>window.PX_GENRE_DRAW(ctx,id,n/60))
}
window.PX_MEDIA.preview=(canvas,id)=>{
 if(id==='easing'||id==='parallax'){
  const draw=motion(canvas,id)
  return t=>draw(Math.floor(t*60))
 }
 const ctx=canvas.getContext('2d')
 return t=>window.PX_GENRE_DRAW(ctx,id,t)
}
