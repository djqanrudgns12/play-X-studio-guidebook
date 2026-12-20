import * as T from 'three'
// 두 직교 카메라가 같은 반경으로 움직입니다. 한쪽 그림만 수직축을 기준으로 회전합니다.
function drawTree(){
 const c=document.createElement('canvas');c.width=512;c.height=640
 const pen=c.getContext('2d')
 const shape=(color,...p)=>{pen.fillStyle=color;pen.beginPath();for(let i=0;i<p.length;i+=2)pen.lineTo(p[i],p[i+1]);pen.closePath();pen.fill()}
 shape('#76482d',230,637,246,275,269,287,286,637)
 shape('#a96941',230,637,246,275,253,298,255,637)
 for(const [y,w,t,l,r]of [[523,218,245,'#14655a','#104b49'],[398,182,221,'#29876b','#196354'],[288,143,213,'#44a27a','#267860'],[186,96,182,'#7bc397','#3a9976']]){
  shape(l,256,y-t,256,y+28,256-w,y)
  shape(r,256,y-t,256+w,y,256,y+28)
  shape('rgba(255,255,210,.14)',256,y-t,210,y-20,256-w,y)
  shape('rgba(7,40,48,.16)',256-w,y,256,y+10,256+w,y,256,y+28)
 }
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 return tx
}
window.PX_MEDIA.billboard=async host=>{
 const draw=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
 draw.setSize(1240,620,false);draw.autoClear=false;draw.setScissorTest(true)
 host.append(draw.domElement)
 const stage=new T.Scene(),cam=new T.OrthographicCamera(-2.28,2.28,2.28,-2.28,.1,30)
 const key=new T.DirectionalLight(0xfff1db,2.2);key.position.set(-3,8,3)
 stage.add(key,new T.HemisphereLight(0xe5f4fb,0xfbdec7,1.75))
 const solid=col=>new T.MeshStandardMaterial({color:col,roughness:.72})
 const mesh=(g,m,y=0)=>{const o=new T.Mesh(g,m);o.position.y=y;stage.add(o);return o}
 function plate(r,h,y,c){mesh(new T.CylinderGeometry(r,r,h,80),solid(c),y)}
 plate(1.64,.12,-.41,0x274454);plate(1.7,.2,-.25,0xc08b55);plate(1.7,.095,-.11,0xe9c28d);plate(1.66,.105,-.038,0xb3c7a5)
 const rim=mesh(new T.TorusGeometry(1.44,.012,8,100),solid(0xfff5cd),.026)
 rim.rotation.x=Math.PI/2
 const marker=new T.BoxGeometry(.034,.02,.137),m=solid(0x526550)
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12
  const v=mesh(marker,m,.024);v.position.set(1.54*Math.sin(a),.026,1.54*Math.cos(a));v.rotation.y=a
 }
 const front=mesh(new T.ConeGeometry(.16,.29,3),solid(0xbc5228))
 front.position.set(0,.046,1.37);front.rotation.x=-Math.PI/2
 const mat=solid(0x839c7e)
 const shadow=mesh(new T.CircleGeometry(1,64),mat,.03);shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,.39,1)
 const tree=drawTree(),sprite=mesh(new T.PlaneGeometry(2.52,3.15),new T.MeshBasicMaterial({map:tree,alphaTest:.42,side:T.DoubleSide}),1.61)
 return {draw(t){
  const theta=t*Math.PI*.5
  cam.position.set(9*Math.sin(theta),4.6,9*Math.cos(theta));cam.lookAt(0,1.185,0)
  for(let i=0;i<2;i++){
   sprite.rotation.y=i*theta
   draw.setViewport(620*i,0,620,620);draw.setScissor(620*i,0,620,620)
   draw.setClearColor(i?0xd4eaed:0xe4eaf3);draw.clear();draw.render(stage,cam)
  }
  return '시점 '+Math.round(t*90)+'° · 왼쪽은 고정, 오른쪽은 카메라를 향합니다.'
 },dispose(){
  tree.dispose()
  stage.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
  draw.dispose();draw.domElement.remove()
 }}
}
