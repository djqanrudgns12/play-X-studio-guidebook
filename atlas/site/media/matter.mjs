import {timeline,background,object,swatch} from './base.mjs'
import Matter from 'matter-js'
function physics(canvas){
 const c=canvas.getContext('2d'),all=[]
  const {Engine,Bodies,Body,Composite}=Matter,engine=Engine.create(),blocks=[]
  const fixed=(x,y,w,h)=>Bodies.rectangle(x,y,w,h,{isStatic:true})
  const floor=fixed(480,490,960,44)
  for(let j=0;j<6;j++)for(let i=0;i<4;i++) blocks.push(Bodies.rectangle(484+56*i,441-55*j,54,54,{friction:.48,restitution:.15}))
  const ball=Bodies.circle(75,104,42,{restitution:.63,density:.007})
  Body.setVelocity(ball,{x:13.4,y:0})
  Composite.add(engine.world,[floor,fixed(-10,250,20,600),fixed(970,250,20,600),...blocks,ball])
  for(let n=0;n<360;n++){
   all.push([...blocks,ball].map(({position:p,angle})=>[p.x,p.y,angle]))
   Engine.update(engine,1000/60)
  }
  Composite.clear(engine.world,false);Engine.clear(engine)
  return n=>{
   background(c);c.fillStyle='#507097';c.fillRect(0,468,960,3)
   all[n].forEach(([x,y,a],i)=>i===24?object(c,x,y,84,84,a,'#ff9473',true):object(c,x,y,54,54,a,swatch[[1,0,5,3][i%4]]))
  }
}
window.PX_MEDIA.matter=host=>timeline(host,physics(host.querySelector('canvas')),null,360)
