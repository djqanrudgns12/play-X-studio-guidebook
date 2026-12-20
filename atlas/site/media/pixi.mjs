import { Application, Graphics, Container, Text } from 'pixi.js'
import 'pixi.js/unsafe-eval' // CSP를 유지하고 동적 함수 생성 없이 그립니다.
window.PX_MEDIA.pixi=async host=>{
 const app=new Application()
 await app.init({width:960,height:480,resolution:1.25,preference:'webgl',antialias:true,background:'#112842',autoStart:false,sharedTicker:false,hello:false})
 host.append(app.canvas)
 const sky=new Graphics()
 for(let i=0;i<280;i++)sky.circle((i*997)%953,(i*i*39)%478,i%13===0?2:1).fill({color:0xdaebff,alpha:0.25+(i%6)/12})
 for(let n=0;n<4;n++)sky.ellipse(485,245,147+n*78,78+n*40).stroke({color:0x819dc7,alpha:.42,width:1.5})
 app.stage.addChild(sky)
 const field=new Container()
 app.stage.addChild(field)
 const bodies=[]
 for(let i=0;i<42;i++){
  const node=new Graphics(),r=[9,13,6,7,10,4,6][i%7]
  node.circle(0,0,r+4).fill({color:0xa1ceff,alpha:.1})
  node.circle(0,0,r).fill([0xff9568,0x79e5cf,0xffcd77,0x9fbffd][i%4])
  node.circle(-r*.27,-r*.36,r*.37).fill({color:0xffffff,alpha:.5})
  bodies.push(node);field.addChild(node)
 }
 const planet=new Graphics()
 for(let i=6;i>=1;i--)planet.circle(485,245,56+i*8).fill({color:0x5efacd,alpha:.05})
 planet.circle(485,245,56).fill(0x3bb1bd).circle(474,234,44).fill(0x57d3c6)
 planet.ellipse(485,245,85,18).stroke({color:0xfce1a4,width:5})
 app.stage.addChild(planet)
 const legend=new Text({text:'01   /   42',style:{fontFamily:'system-ui',fontSize:22,fill:'#b1d6ee'}})
 legend.position.set(32,28);app.stage.addChild(legend)
 return {draw:t=>{
  const n=Math.min(42,1+Math.floor(t*42))
  bodies.forEach((obj,i)=>{
   const a=(t*6.28*(1.65-(i%4)*.25)+i*2.41)
   obj.visible=i<n
   obj.position.set(485+Math.cos(a)*(147+i%4*78),245+Math.sin(a)*(78+i%4*40))
  })
  legend.text=String(n).padStart(2,'0')+'   /   42'
  app.render();return '표시 중인 위성 '+n+'개'
 },dispose(){app.destroy(true,{children:true})}}
}
