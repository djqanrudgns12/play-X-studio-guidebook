import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'

import {platformState} from './arrival.mjs'
window.openStation=async function(root,signal){
 const bytes=await window.PX_LOAD.model('station',signal)
 const {scene:model}=await new GLTFLoader().parseAsync(bytes,'')
 if(signal.aborted)return
 const viewport=root.querySelector('.trainview'),state=root.querySelector('output')
 const world=new T.Scene(),cam=new T.OrthographicCamera(-11,11,8,-8,.1,110)
 const canvas=document.createElement('canvas')
 canvas.tabIndex=0;canvas.setAttribute('aria-label','열차 모형 회전 · 드래그하거나 방향키를 사용합니다.')
 const context=canvas.getContext('webgl2',{antialias:true,powerPreference:'low-power'})
 if(!context)throw Error('WebGL 2')
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true})
 renderer.setPixelRatio(Math.min(1.8,devicePixelRatio||1))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.setClearColor(0xdee9ed)
 const hemi=new T.HemisphereLight(0xfffdfa,0xb8d9ed,1.96)
 const sun=new T.DirectionalLight(0xfff3df,2.15)
 sun.position.set(-8,18,8);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-12,top:12,near:.5,far:60})
 sun.shadow.mapSize.setScalar(viewport.clientWidth<450?1024:2048)
 sun.shadow.bias=-.00032;sun.shadow.normalBias=.018;sun.shadow.radius=3.6
 const edge=new T.DirectionalLight(0xe0faff,1.25)
 edge.position.set(5,10,-12)
 const floor=new T.Mesh(new T.PlaneGeometry(180,180),new T.ShadowMaterial({color:0x244968,opacity:.17}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.335;floor.receiveShadow=true
 const cars=[]
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.name.startsWith('Train_'))cars.push(o)}})
 if(!cars.length){renderer.dispose();throw Error('차체 부품이 없습니다.')}
 const zone=new T.Group()
 const lane=new T.Mesh(new T.BoxGeometry(1.6,.03,3.2),new T.MeshBasicMaterial({color:0x0097ff,transparent:true,opacity:.28,depthWrite:false}))
 lane.position.set(0,1.83,2.74);zone.add(lane)
 const stripe=new T.MeshBasicMaterial({color:0x035dcd})
 for(const x of [-.8,.8]){
  const line=new T.Mesh(new T.BoxGeometry(.07,.055,3.22),stripe)
  line.position.set(x,1.87,2.74);zone.add(line)
 }
 const marker=new T.Mesh(new T.ConeGeometry(.305,.54,24),new T.MeshBasicMaterial({color:0x066df4}))
 marker.rotation.z=Math.PI;marker.position.set(0,5.23,2.74);zone.add(marker)
 const edgeMat=new T.MeshBasicMaterial({color:0xffffff,side:T.BackSide})
 const halo=new T.Mesh(new T.ConeGeometry(.39,.74,24),edgeMat)
 halo.position.y=-.026;marker.add(halo)
 const front=new T.Mesh(new T.BoxGeometry(1.6,.042,.58),stripe)
 front.position.set(0,.79,4.49);zone.add(front)
 for(const x of [-.8,.8]){
  const stop=new T.Mesh(new T.BoxGeometry(.094,.072,1.05),stripe)
  stop.position.set(x,.8,4.43);zone.add(stop)
 }
 const guide=new T.Mesh(new T.BoxGeometry(.09,.07,.84),new T.MeshBasicMaterial({color:0xffffff}))
 guide.position.set(0,.84,4.49);zone.add(guide)
 world.add(model,zone,edge,floor,hemi,sun)
 let sample=platformState()
 const tally=root.querySelector('.tally')
 let x=-4.2,yaw=.54,pitch=.48,frame=0,busy=false,last='',active=true,resume=false
 const show=()=>{
  if(!active)return
  const a=viewport.clientWidth/Math.max(1,viewport.clientHeight)
  const h=Math.max(14.9,22.65/a)
  Object.assign(cam,{left:-h*a/2,right:h*a/2,top:h/2,bottom:-h/2})
  cam.position.set(36*Math.cos(pitch)*Math.sin(yaw),2.12+36*Math.sin(pitch),36*Math.cos(pitch)*Math.cos(yaw))
  cam.lookAt(0,2.12,0);cam.updateProjectionMatrix()
  cars.forEach(o=>o.position.x=x);marker.position.x=x;guide.position.x=x
  const {state:label,doors,count}=sample(x,busy?1:0)
  const info='도착 '+count+'회 · 문 '+(doors?'열림':'닫힘')
  if(info!==tally.textContent)tally.textContent=info
  const arrived=label==='정차'
  state.dataset.arrived=String(arrived)
  if(last!==label){last=label;state.textContent=label}
  stripe.color.set(arrived?0x00ad67:0x005bea);marker.material.color.copy(stripe.color);lane.material.color.copy(stripe.color)
  renderer.render(world,cam)
 }
 const fit=()=>{if(!active||!viewport.clientWidth)return;renderer.setSize(viewport.clientWidth,viewport.clientHeight,false);show()}
 const pause=()=>{cancelAnimationFrame(frame);frame=0}
 const reset=()=>{pause();busy=false;resume=false;sample=platformState();x=-4.2;yaw=.54;pitch=.48;show()}
 let journey='',elapsed=0,prev=0
 function tick(now){
  if(!active||!busy||document.hidden)return
  if(prev)elapsed+=Math.min(100,now-prev)
  prev=now
  const t=Math.min(1,elapsed/(journey==='pass'?3800:2350))
  x=journey==='stop'?-4.2*(1-t)**2:journey==='leave'?4.2*t*t:-4.2+8.4*t
  if(t>=1)busy=false
  show()
  if(busy)frame=requestAnimationFrame(tick)
 }
 function move(v){
  if(v==='reset'){reset();zone.visible=true;show();root.querySelector('[data-do=range]').setAttribute('aria-pressed','true');return}
  if(v==='range'){zone.visible=!zone.visible;show();return zone.visible}
  pause();if(v!=='leave'){x=-4.2;sample(x,1)}
  busy=true;journey=v;prev=0;elapsed=0;frame=requestAnimationFrame(tick)
 }
 const on=(el,n,fn)=>el.addEventListener(n,fn,{signal})
 let drag
 on(canvas,'pointerdown',e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)})
 function rotate(y,p){yaw=y;pitch=Math.min(1.4,Math.max(.15,p));show()}
 on(canvas,'pointermove',e=>{if(drag)rotate(drag[2]-(e.clientX-drag[0])*.009,drag[3]+(e.clientY-drag[1])*.008)})
 on(canvas,'lostpointercapture',()=>drag=null)
 on(canvas,'keydown',e=>{
  if(e.key.toLowerCase()==='r'){reset();return}
  const d={ArrowRight:[-.12,0],ArrowLeft:[.12,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]}[e.key]
  if(d){e.preventDefault();rotate(yaw+d[0],pitch+d[1])}
 })
 const visible=()=>{
  if(document.hidden||!inView){pause();resume=busy}
  else if(resume&&busy){resume=false;prev=0;frame=requestAnimationFrame(tick)}
 }
 let inView=true
 const io=typeof IntersectionObserver==='function'?new IntersectionObserver(([r])=>{inView=r.isIntersecting;visible()}):null
 io?.observe(viewport)
 on(document,'visibilitychange',visible)
 const ro=new ResizeObserver(fit);ro.observe(viewport)
 signal.addEventListener('abort',()=>{
  active=false;pause();io?.disconnect();ro.disconnect()
  const materials=new Set()
  world.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material)}})
  materials.forEach(m=>m.dispose());sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()
 },{once:true})
 viewport.append(canvas);fit();return move
}
