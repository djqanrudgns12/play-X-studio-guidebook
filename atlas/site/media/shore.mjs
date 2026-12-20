import {el} from "./base.mjs"
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
window.PX_MEDIA.island=function(host){
 let gone=false,renderer,scene,dispose=()=>{}
 const stage=host.querySelector('.model'),hint=host.querySelector('.modelnote')
 const controls=host.querySelector('.orbitcontrols'),tabs=host.querySelector('.rendertabs'),image=stage.querySelector('img')
 const showImage=(key)=>{
  window.PX_POSE(host,key);image.hidden=false;controls.hidden=true
  if(renderer)renderer.domElement.hidden=true
 }
 const state=(p,id)=>p.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do===id)))
 tabs.onclick=async e=>{
  const key=e.target.closest('button')?.dataset.do
  if(!key)return
  state(tabs,key)
  if(key!=='three'){showImage(key);return}
  if(renderer){if(scene){image.hidden=true;renderer.domElement.hidden=false;controls.hidden=false;hint.textContent='모형을 드래그하거나 방향키로 회전합니다. 투영만 바꾸면 두 방식의 차이가 보입니다.';resize()}return}
  hint.textContent='Blender에서 만든 GLB를 여는 중입니다.'
  try{
   const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:true})
   if(!gl)throw Error('WebGL 2')
   renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
   renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1))
   const {scene:land}=await new GLTFLoader().parseAsync(await window.PX_LOAD.model('coast'),'')
   dispose=()=>land.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
   if(gone){dispose();return}
   scene=new T.Scene();scene.background=new T.Color('#93cfdf');scene.add(land)
   const ocean=new T.Mesh(new T.PlaneGeometry(140,140),new T.ShaderMaterial({
    vertexShader:'varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}',
    fragmentShader:`varying vec3 pos;
    float hash(vec2 p){return fract(sin(dot(p,vec2(97.52,131.3)))*7234.91);}
    void main(){
     vec2 p=pos.xz;float radius=length(p);
     float d=smoothstep(3.5,15.,radius);
     vec3 tint=mix(vec3(.11,.64,.58),vec3(.012,.115,.29),d);
     vec2 u=mat2(.85,-.53,.53,.85)*p*vec2(1.24,4.3);
     vec2 q=floor(u); vec2 f=fract(u);
     float shine=step(.73,hash(q))*step(abs(f.x-.5),.26)*step(abs(f.y-.5),.049);
     tint+=vec3(.31,.46,.32)*shine;
     tint+=vec3(.055,.105,.075)*(1.0-smoothstep(0.0,.11,abs(sin(radius*5.+sin(p.x*2.)*.23))))*(1.0-d);
     gl_FragColor=vec4(tint,1.);
     #include <colorspace_fragment>
    }`
   }))
   ocean.rotation.x=-Math.PI/2;ocean.position.y=-.01;scene.add(ocean)
   const sun=new T.DirectionalLight(0xffefd9,2.8);sun.position.set(2,10,7);scene.add(sun,new T.HemisphereLight(0xfafaff,0xffe5cc,1.75))
   const back=new T.DirectionalLight(0xfff6ee,1.8);back.position.set(-4,6,-6);scene.add(back)
   canvas.tabIndex=0;canvas.setAttribute('aria-label','등대 섬 모형. 방향키로 각도를 바꿉니다.');stage.append(canvas)
   let az=.56,latitude=.56,pers=false,wire=false,drag
   function render(){
    if(gone||canvas.hidden)return
    const a=stage.clientWidth/stage.clientHeight
    const h=Math.max(12.7,16.8/a),d=19
    const camera=pers?new T.PerspectiveCamera(2*Math.atan(h/2/d)*180/Math.PI,a,.1,100):new T.OrthographicCamera(-h*a/2,h*a/2,h/2,-h/2,.1,100)
    const cs=Math.cos(latitude)
    camera.position.set(Math.sin(az)*cs*d,2.5+Math.sin(latitude)*d,.83+Math.cos(az)*cs*d)
    camera.lookAt(0,2.5,.83);renderer.render(scene,camera)
   }
   resize=()=>{if(gone||canvas.hidden)return;renderer.setSize(stage.clientWidth,stage.clientHeight,false);render()}
   const observer=window.ResizeObserver?new ResizeObserver(resize):null;observer?.observe(stage);window.addEventListener('resize',resize)
   const clean=dispose;dispose=()=>{observer?.disconnect();window.removeEventListener('resize',resize);clean();ocean.geometry.dispose();ocean.material.dispose()}
   const move=(x,y)=>{az+=x;latitude=Math.max(.11,Math.min(1.56,latitude+y));render()}
   canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
   canvas.onpointermove=e=>{if(!drag)return;move((drag[0]-e.clientX)*.012,(e.clientY-drag[1])*.009);drag=[e.clientX,e.clientY]}
   canvas.onlostpointercapture=()=>drag=null
   canvas.onkeydown=e=>{if(e.key.toLowerCase()==='r'){el(controls,'reset').click();return}if(!e.key.startsWith('Arrow'))return;e.preventDefault();move(({ArrowLeft:-.18,ArrowRight:.18})[e.key]||0,({ArrowUp:.12,ArrowDown:-.12})[e.key]||0)}
   controls.onclick=e=>{
    const act=e.target.closest('button')?.dataset.do;if(!act)return
    if(act==='ortho'||act==='pers')pers=act==='pers'
    if(act==='wire')wire=!wire
    if(act==='reset'){az=.56;latitude=.56;wire=false;pers=false}
    land.traverse(o=>{if(o.material)o.material.wireframe=wire})
    el(controls,'wire').setAttribute('aria-pressed',wire);el(controls,'ortho').setAttribute('aria-pressed',!pers);el(controls,'pers').setAttribute('aria-pressed',pers)
    render()
   }
   const live=el(tabs,'three').getAttribute('aria-pressed')==='true'
   if(live){image.hidden=true;controls.hidden=false;hint.textContent='모형을 드래그하거나 방향키로 회전합니다. 카메라 위치는 두고 투영만 바꿀 수 있습니다.'}
   canvas.hidden=!live;resize()
  }catch(err){
   renderer?.dispose();renderer=null;image.hidden=false;controls.hidden=true
   showImage('coast');state(tabs,'coast')
   hint.textContent='이 환경에서는 실시간 3D를 열 수 없습니다. 직교와 원근 정지 화면은 그대로 비교할 수 있습니다.'
  }
 }
 let resize=()=>{}
 return ()=>{gone=true;dispose();renderer?.dispose();renderer?.forceContextLoss()}
}
