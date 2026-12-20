import K from 'konva'
window.PX_MEDIA.konva=async host=>{
 const cradle=document.createElement('div')
 host.append(cradle)
 const stage=new K.Stage({container:cradle,width:960,height:480}),paper=new K.Layer(),pieces=new K.Layer()
 stage.add(paper,pieces)
 const add=(layer,shape)=>{layer.add(shape);return shape}
 const rect=(layer,props)=>add(layer,new K.Rect(props))
 const label=(l,text,x,y,size,fill)=>add(l,new K.Text({x,y,text,fontSize:size,fontFamily:'system-ui',fontStyle:'bold',fill}))
 rect(paper,{x:0,y:0,width:960,height:480,fill:'#e4edf2'})
 rect(paper,{x:110,y:35,width:740,height:402,cornerRadius:30,fill:'#fafbf8',stroke:'#c5d3dc',strokeWidth:2,shadowColor:'#456078',shadowBlur:24,shadowOffsetY:10,shadowOpacity:.16})
 rect(paper,{x:318,y:53,width:324,height:24,fill:'#215a61',cornerRadius:6})
 for(let i=0;i<6;i++)for(let r=0;r<3;r++){
  rect(paper,{x:137+i*117,y:112+r*103,width:100,height:74,stroke:'#a9c1c7',strokeWidth:2,dash:[7,5],cornerRadius:14})
 }
 const desks=[],colors=['#27768d','#df7545','#5276b4']
 for(let i=0;i<12;i++){
  const group=add(pieces,new K.Group({draggable:true}))
  rect(group,{x:24,y:52,width:52,height:26,fill:'#c0d0d4',cornerRadius:9})
  rect(group,{x:0,y:6,width:100,height:60,shadowColor:'#1c4254',shadowBlur:9,shadowOpacity:.16,shadowOffsetY:6,fill:colors[i%3],cornerRadius:12})
  label(group,String(i+1).padStart(2,'0'),31,21,27,'#fff')
  group.on('dragstart',()=>group.moveToTop())
  group.on('dragend',()=>{
   const col=Math.max(0,Math.min(5,Math.round((group.x()-137)/117))),row=Math.max(0,Math.min(2,Math.round((group.y()-112)/103)))
   const x=137+col*117,y=112+row*103
   const other=desks.find(d=>d!==group&&d.x()===x&&d.y()===y)
   if(other){other.position(group.home);other.home=other.position()}
   group.position({x,y});group.home={x,y}
  })
  desks.push(group)
 }
 const resize=()=>{const scale=host.clientWidth/960;stage.size({width:960*scale,height:480*scale});stage.scale({x:scale,y:scale});stage.draw()}
 const ro=new ResizeObserver(resize);ro.observe(host);resize()
 return {draw:t=>{desks.forEach((d,i)=>{
  const a=i%4+(i%4>1?2:0),b=i%6
  d.position({x:137+117*(a+(b-a)*t),y:112+103*(Math.floor(i/4)+(Math.floor(i/6)-Math.floor(i/4))*t)})
  d.home=d.position()
 });stage.draw();return t<.5?'두 모둠 · 책상을 끌어 위치를 바꿉니다.':'두 줄 · 같은 번호를 유지합니다.'},dispose(){ro.disconnect();stage.destroy();cradle.remove()}}
}
