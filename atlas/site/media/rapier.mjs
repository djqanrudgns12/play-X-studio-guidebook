import RAPIER from '@dimforge/rapier3d-compat'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
// 한 번의 충돌을 60Hz로 기록합니다. 시간 막대를 거꾸로 이동해도 같은 시각의 위치를 복원합니다.
let ready
window.PX_MEDIA.rapier=async (host,signal)=>{
 await (ready??=RAPIER.init())
 if(signal.aborted)return
 const stage=new T.Scene(),camera=new T.OrthographicCamera(-8.45,8.45,4.23,-4.23,.1,120)
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
 renderer.setSize(1240,620,false)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 host.append(renderer.domElement)
 camera.position.set(8,7.8,13);camera.lookAt(.1,1.35,0)
 const light=new T.DirectionalLight(0xfff3df,2.65)
 light.position.set(-4,10,6);light.castShadow=true
 light.shadow.mapSize.set(1024,1024)
 Object.assign(light.shadow.camera,{left:-10,right:10,bottom:-8,top:8,near:.2,far:32})
 light.shadow.normalBias=.025
 const rim=new T.DirectionalLight(0xbaddff,1.65);rim.position.set(6,6,-6)
 stage.add(new T.HemisphereLight(0xfaffff,0xb0cede,1.82),light,rim)
 const mat=(color,roughness=.62)=>new T.MeshStandardMaterial({color,roughness})
 function mesh(geo,material,x,y,z,parent=stage){
  const obj=new T.Mesh(geo,material);parent.add(obj);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;return obj
 }
 const box=(w,h,d,r,material,...p)=>mesh(new RoundedBoxGeometry(w,h,d,2,r),material,...p)
 const ivory=mat(0xfef5d8),edge=mat(0x184256),brass=mat(0xeca850),aqua=mat(0x087278),lightblue=mat(0x49bfc2),red=mat(0xe44825,.27)
 box(13.9,.52,6.5,.22,edge,0,-.42,0)
 box(13.76,.2,6.37,.09,mat(0xabc5c1),0,-.107,0)
 for(const side of [-1,1]){
  box(13.65,.09,.08,.02,brass,0,.01,3*side)
  for(let i=-12;i<=12;i++)box(.028,.015,i%2?.15:.32,.005,ivory,i/2,.004,2.61*side)
 }
 for(let i=0;i<9;i++)box(.33,.011,.07,.005,ivory,-5.6+.75*i,.004,0)
 const world=new RAPIER.World({x:0,y:-9.81,z:0})
 world.timestep=1/60
 world.createCollider(RAPIER.ColliderDesc.cuboid(6.9,.12,3.18).setTranslation(0,-.12,0).setFriction(.86))
 const pieces=[]
 for(let y=0;y<4;y++)for(let z=0;z<3;z++){
  const pos=[1.15,.55+y*1.105,(z-1)*1.145],m=[aqua,lightblue,brass,ivory][(z+2*y)%4]
  const b=box(1.1,1.1,1.1,.072,m,...pos)
  for(const x of [-.55,.55])mesh(new T.CylinderGeometry(.23,.23,.016,32),m===ivory?aqua:ivory,x,0,0,b).rotation.z=Math.PI/2
  const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...pos))
  world.createCollider(RAPIER.ColliderDesc.cuboid(.55,.55,.55).setFriction(.65).setRestitution(.12),body)
  pieces.push({b,body})
 }
 const sphere=mesh(new T.SphereGeometry(.71,48,32),red,-5,1.25,0)
 for(const offset of [-.14,.14])mesh(new T.TorusGeometry(.694,.023,12,60),ivory,0,0,offset,sphere)
 const ball=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(-5,1.25,.31).setLinvel(8,1.85,0).setCcdEnabled(true))
 world.createCollider(RAPIER.ColliderDesc.ball(.71).setDensity(2.8).setRestitution(.2),ball)
 pieces.push({b:sphere,body:ball})
 const frames=[]
 for(let i=0;i<=210;i++){
  frames.push(pieces.map(({body})=>[body.translation(),body.rotation()]))
  world.step()
 }
 world.free()
 const draw=t=>{
  const frame=frames[Math.round(t*210)];let n=0
  pieces.forEach(({b},i)=>{
   const [pos,rot]=frame[i];b.position.copy(pos);b.quaternion.copy(rot)
   if(i<12&&Math.abs(pos.x-1.15)>.2)n++
  })
  renderer.render(stage,camera)
  return '가로로 0.2 이상 이동한 블록 '+n+' / 12'
 }
 return {draw,dispose(){
  stage.traverse(n=>{n.geometry?.dispose();n.material?.dispose()})
  light.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()
 }}
}
