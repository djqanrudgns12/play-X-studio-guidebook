import {timeline,background,object,swatch} from './base.mjs'
import {World,Vec2,DistanceJoint,Circle} from 'planck'
function physics(canvas){
 const c=canvas.getContext('2d'),all=[]
 const world=new World(Vec2(0,9.81)),fixed=world.createBody()
 const bobs=[1.9,3.8].map((length,i)=>{
   const pivot=Vec2(i?7:2.7,.97)
   const b=world.createDynamicBody(Vec2(pivot.x+length*Math.sin(.65),pivot.y+length*Math.cos(.65)))
   b.createFixture(new Circle(.275),{density:1})
   world.createJoint(new DistanceJoint({},fixed,b,pivot,b.getPosition()));return b
 })
 for(let n=0;n<480;n++){
  all.push(bobs.map(b=>[b.getPosition().x*96,b.getPosition().y*96]));world.step(1/60)
 }
 return n=>{
  background(c);object(c,480,82,780,22,0,'#a1bbdc')
  all[n].forEach(([x,y],i)=>{
   const start=i?672:259.2
   c.beginPath();c.moveTo(start,93);c.lineTo(x,y);c.strokeStyle='#cdf1ff';c.lineWidth=3;c.stroke()
   object(c,start,93,14,14,0,'#bfd2fa',true);object(c,x,y,54,54,0,i?'#fa9877':'#62d0ea',true)
  })
 }
}
window.PX_MEDIA.planck=host=>timeline(host,physics(host.querySelector('canvas')),null,480)
