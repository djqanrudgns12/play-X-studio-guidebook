import {BoundingBox} from 'excalibur'
window.PX_MEDIA.excalibur=async host=>{
 const canvas=document.createElement('canvas')
 canvas.width=1440;canvas.height=720;host.append(canvas)
 const c=canvas.getContext('2d')
 c.scale(1.5,1.5)
 const block=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const path=(pts,col)=>{c.fillStyle=col;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill()}
 return {draw:t=>{
  const x=62+t*758,y=280-122*Math.sin(t*3.14)
  const box=new BoundingBox(x+10,y+6,x+92,y+83),gate=new BoundingBox(643,159,745,341)
  const pass=box.overlaps(gate)
  const sky=c.createLinearGradient(0,0,0,480);sky.addColorStop(0,'#265486');sky.addColorStop(.7,'#ffd49b');sky.addColorStop(1,'#c5d8d3')
  c.fillStyle=sky;c.fillRect(0,0,960,480)
  dot(256,144,72,'#fce3a8')
  for(let i=0;i<3;i++)for(let z=-1;z<8;z++){
   const a=160*z+36*i,h=140+70*i+(z%3)*32
   path([[a-136,375],[a,h],[a+186,375]],['#9099ac','#5b7693','#36516d'][i])
  }
  block(0,345,960,135,0,'#223950');block(0,345,960,8,0,'#efd398')
  for(let i=0;i<20;i++)block(50*i+6,375,37,5,1,'#5b7789')
  const mint=pass?'#4bf5c3':'#ffca64'
  block(626,134,136,210,12,'#1b3449');block(640,155,108,189,6,'#0e253a');block(640,140,108,7,3,mint)
  for(let i=0;i<6;i++)block(667,183+i*24,56,11,4,pass?mint:'#33516a')
  block(x+2,y+28,98,42,16,'#ed7943');block(x+15,y+9,70,38,13,'#ffd977')
  block(x+25,y+15,48,26,8,'#174462');dot(x+56,y+26,6,'#a7f1fa');block(x+94,y+39,10,16,4,'#fff2fe')
  for(const k of [22,78]){dot(x+k,y+69,18,'#0f2538');dot(x+k,y+69,9,'#bed1da')}
  c.lineWidth=3;c.setLineDash([7,5])
  for(const [b,color] of [[box,'#fff'],[gate,mint]]){c.strokeStyle=color;c.strokeRect(b.left,b.top,b.right-b.left,b.bottom-b.top)}
  c.setLineDash([])
  block(42,35,116,42,21,'#102e46');dot(67,56,6,mint)
  c.fillStyle='#fff';c.font='bold 18px system-ui';c.fillText(pass?'접촉':'대기',86,62)
  return pass?'판정 영역이 겹칩니다.':'두 영역이 떨어져 있습니다.'
 },dispose(){canvas.remove()}}
}
