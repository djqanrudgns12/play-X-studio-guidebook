import {el} from './base.mjs'
window.PX_MEDIA.arcade=function(host){

 const P=window.Phaser,container=host.querySelector('.arcade'),toggle=el(host,'play')
 let alive=true,running=false,scene,ball,gfx
 function ui(){
  toggle.innerHTML=window.icon(running?'pause':'play')+(running?'일시 정지':'재생')
  toggle.setAttribute('aria-pressed',String(running))
 }
 function togglePlay(){running=!running;ui();if(running){game.loop.wake();scene.physics.resume()}else{scene.physics.pause();game.loop.sleep()}}
 function reset(){
  ball.body.reset(138,97);ball.body.setVelocity(268,80);ball.setRotation(0)
  if(running)togglePlay()
  game.loop.wake();scene.physics.pause()
 }
 const game=new P.Game({
  type:P.CANVAS,width:960,height:540,parent:container,banner:false,audio:{noAudio:true},backgroundColor:'#11243e',
  input:{keyboard:false,mouse:false,touch:false,gamepad:false},
  physics:{default:'arcade',arcade:{gravity:{x:0,y:370}}},
  scene:{
   create(){
    if(!alive)return
    scene=this
    let grid=this.add.graphics().fillStyle(0x6c9bb9,.38)
    for(let i=0;i<960;i+=32)for(let j=0;j<540;j+=32)grid.fillCircle(i,j,1.2)
    const walls=[[175,421,350],[511,318,213],[822,448,277],[795,167,160]]
    ball=this.add.rectangle(138,97,88,42,0xff966f).setStrokeStyle(2,0xffd8b6)
    this.physics.add.existing(ball)
    ball.body.setCollideWorldBounds(true).setBounce(1,1).setVelocity(268,80)
    walls.forEach(([x,y,w])=>{
     const o=this.add.rectangle(x,y,w,24,0x86c5ff).setStrokeStyle(2,0xc0ebff)
     this.physics.add.existing(o,true);this.physics.add.collider(ball,o)
    })
    gfx=this.add.graphics();this.physics.pause()
    toggle.disabled=false;toggle.onclick=togglePlay;el(host,'reset').onclick=reset
    ui()
   },
   update(_,dt){
    if(!alive||!gfx)return
    if(running)ball.rotation+=dt*.0025
    gfx.clear().lineStyle(3,0x84f5d7,1).strokeRect(ball.body.x,ball.body.y,88,42)
    if(!running)game.loop.sleep()
   }
  }
 })
 const hidden=()=>{if(document.hidden&&running)togglePlay()}
 document.addEventListener('visibilitychange',hidden)
 return ()=>{alive=false;document.removeEventListener('visibilitychange',hidden);game.loop.wake();game.destroy(true)}
}
