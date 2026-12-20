import { Engine } from '@babylonjs/core/Engines/engine.js'
import { Scene } from '@babylonjs/core/scene.js'
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js'
import { Color3,Color4 } from '@babylonjs/core/Maths/math.color.js'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js'
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js'
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js'
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js'
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder.js'
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js'
import { Mesh } from '@babylonjs/core/Meshes/mesh.js'

// 축과 암은 부모 노드의 각도를 따릅니다. 천문 수치와 무관한 학습 모형입니다.
window.PX_MEDIA.babylon=async (host,signal)=>{
 const canvas=document.createElement('canvas')
 canvas.width=1280;canvas.height=640
 host.append(canvas)
 const engine=new Engine(canvas,true,{preserveDrawingBuffer:true,stencil:false,powerPreference:'low-power'},false)
 const world=new Scene(engine),origin=new Vector3(0,1.01,0),tau=Math.PI*2
 world.clearColor=new Color4(.048,.101,.175,1)
 const camera=new FreeCamera('stand',new Vector3(0,6.1,-12.2),world)
 camera.setTarget(origin);camera.fov=.427;camera.minZ=.1
 const sky=new HemisphericLight('sky',new Vector3(.1,1,-.05),world)
 sky.intensity=.7;sky.groundColor=Color3.FromHexString('#354164')
 const key=new DirectionalLight('key',new Vector3(-.62,-1,.45),world)
 key.diffuse=Color3.FromHexString('#ffdab2');key.intensity=.87
 const rim=new DirectionalLight('rim',new Vector3(.65,-.24,-.6),world)
 rim.diffuse=Color3.FromHexString('#9bcffd');rim.intensity=.75
 function material(hex,gloss=.5,lit=0){
  const m=new StandardMaterial(hex,world)
  m.diffuseColor=Color3.FromHexString(hex)
  m.emissiveColor=m.diffuseColor.scale(lit)
  m.specularColor=new Color3(1,.92,.73).scale(gloss);m.specularPower=48
  return m
 }
 const blue=material('#233451',.4),teal=material('#087e9d',.85,.1),gold=material('#dba24d',.9),bronze=material('#835633',.65),ice=material('#d3ebf0',.5),orange=material('#e28726',.42,.35),mint=material('#88dbcf',.58,.1)
 function place(m,mat,x,y,z,parent){
  m.material=mat;m.parent=parent||null;m.position.set(x,y,z)
  return m
 }
 const cyl=(x,y,d,h,m,p)=>place(CreateCylinder('axle',{height:h,diameter:d,tessellation:80},world),m,x,y,0,p)
 const ring=(x,y,d,w,m,p)=>place(CreateTorus('ring',{diameter:d,thickness:w,tessellation:100},world),m,x,y,0,p)
 const ball=(x,y,d,m,p)=>place(CreateSphere('orb',{diameter:d,segments:30},world),m,x,y,0,p)
 const bar=(x,y,l,w,h,m,p)=>place(CreateBox('bar',{width:l,height:h,depth:w},world),m,x,y,0,p)
 const pivot=(x,p)=>{const n=new TransformNode('pivot',world);n.position.x=x;n.parent=p||null;return n}
 const stars=[]
 for(let i=0;i<156;i++){
  const x=((i*1993)%1517)/79-9.6,y=((i*i*2609)%1759)/140-6.4
  stars.push(place(CreateSphere('star',{diameter:.012+(i%13===0?.035:i%7*.0035),segments:2},world),ice,x,y,4.8))
 }
 Mesh.MergeMeshes(stars,true,true)
 cyl(0,-.11,5.8,.26,blue)
 cyl(0,.025,5.96,.08,bronze);cyl(0,.083,5.89,.06,gold);cyl(0,.155,5.76,.15,blue)
 for(const d of [2.15,3.36,4.3,5.48,5.69])ring(0,.236,d,d>5.5?.048:.014,gold)
 const ticks=[]
 for(let i=0;i<96;i++){
  const t=i*tau/96,h=i%8===0?.18:.074
  const mark=bar(0,.244,h,.022,.014,gold);mark.rotation.y=t;mark.position.set(Math.cos(t)*(2.7-h*.5),.244,-Math.sin(t)*(2.7-h*.5));ticks.push(mark)
 }
 Mesh.MergeMeshes(ticks,true,true)
 cyl(0,.35,1.22,.22,bronze);cyl(0,.49,1.05,.1,gold);cyl(0,.635,.74,.21,blue)
 cyl(0,1,.25,1.4,gold)
 const axis=pivot(0),sat=pivot(2.15,axis)
 for(const y of [.72,.89,1.12,1.26])cyl(0,y,.39,.062,bronze)
 bar(1.075,.81,2.15,.19,.11,gold,axis);bar(1.075,.865,2,.06,.018,bronze,axis)
 cyl(2.15,1.15,.155,.9,bronze,axis);cyl(2.15,.8,.35,.18,gold,axis)
 cyl(2.15,1.13,.26,.09,gold,axis)
 bar(.54,1.19,1.16,.09,.076,gold,sat);cyl(1.08,1.48,.064,.62,gold,sat)
 cyl(1.08,1.19,.17,.09,bronze,sat)
 ball(0,2.06,1.46,orange)
 for(const [h,d]of [[0,1.47],[.21,1.41],[-.21,1.41]])ring(0,2.06+h,d,.014,gold)
 ball(0,2.83,.11,gold)
 const holder=pivot(2.15,axis);holder.position.y=1.84;holder.rotation.z=.32
 ball(0,0,.91,teal,holder);cyl(0,0,.045,1.16,gold,holder)
 ring(0,0,1.075,.032,gold,holder).rotation.x=Math.PI/2
 for(const [h,d]of [[0,.918],[.2,.819],[-.2,.819],[.34,.61],[-.34,.61]])ring(0,h,d,.01,mint,holder)
 ball(1.08,1.82,.33,ice,sat);ring(1.08,1.82,.333,.009,bronze,sat)
 const dispose=()=>{world.dispose();engine.dispose();canvas.remove()}
 const pose=t=>{axis.rotation.y=(-.18+t*.74)*tau;sat.rotation.y=(t*1.86+.1)*tau;world.render()}
 pose(0)
 await Promise.race([world.whenReadyAsync(),new Promise((_,fail)=>{const id=setTimeout(()=>fail(Error('장면 준비 시간 초과')),7000);world.executeWhenReady(()=>clearTimeout(id))})]).catch(e=>{dispose();throw e})
 if(signal.aborted){dispose();return}
 return {draw(t){pose(t);return '중심축의 회전 각도 '+Math.round(t*.74*360)+'° · 위성축의 상대 회전 '+Math.round(t*1.86*360)+'°'},dispose}
}
