// 모델의 기준점과 속도를 입력으로 받습니다. 렌더링 및 UI에 의존하지 않습니다.
export function platformState(){
 let count=0,visited=false,stopped=false,left=''
 return function sample(x,v){
  const inside=Math.abs(x)<=.8,still=v===0
  if(inside){
   visited=true;left=''
   if(still&&!stopped){count++;stopped=true}
  }else if(visited){
   left=stopped?'출발':'통과';visited=stopped=false
  }
  const doors=inside&&still
  const state=doors?'정차':inside?'구간 진입':left||(x<0?(still?'진입 전':'접근'):'출발')
  return {inside,doors,count,state}
 }
}
