const examples={
 billboard:['빌보드','같은 평면 그림을 세웠습니다. 시간 막대를 끝까지 옮겨 나무를 옆에서 봅니다. 받침대의 주황색 표시는 처음 정면이던 곳입니다.','직교 카메라와 평면 회전 · Three.js','고정한 나무 그림과 시점을 따라 회전하는 나무 그림',.74],
 babylon:['Babylon.js','파란 행성은 중심축을 따라 움직입니다. 작은 위성은 행성을 따라가면서 그 주위를 회전합니다. 크기와 주기는 설명을 위해 정했습니다.','장면 계층과 회전 · Babylon.js 9','두 개의 회전축으로 연결한 천체 모형',.253],
 rapier:['Rapier 3D','공이 아래쪽 블록을 밀 때 맨 위 블록이 기울어지는 순서를 확인합니다.','충돌 계산 · Rapier 0.21, 화면 · Three.js','공과 블록이 놓인 입체 실험대',.31],
 excalibur:['Excalibur','노란 문과 흰색 상자가 겹치는 순간을 찾습니다. 그림의 크기와 판정 영역이 다릅니다.','판정 · Excalibur BoundingBox, 그림 · Canvas','차량과 충전 문의 판정 영역',.73],
 pixi:['PixiJS','시간을 옮기면 같은 무대 안에서 화면에 보이는 위성의 수가 변합니다.','표시 목록 · PixiJS 8','네 개의 궤도를 도는 위성',.84],
 konva:['Konva','재생 후 책상을 끌어 다른 칸으로 옮깁니다. 빈칸이 아니면 두 책상이 자리를 바꿉니다.','도형 이동과 겹침 처리 · Konva 10','책상 열두 개가 놓인 교실 평면도',0]
}
function nativeStage(o){
 const e=examples[o.demo]
 if(!e)return ''
 const [name,desc,engine,alt]=e
 return `<figure class="nativeStage" data-kind="${o.demo}"><div class="device"><img src="images/${o.demo}.webp" alt="${alt}"><button class="start" data-native aria-label="${name} 시연 시작">${icon('play',24)}</button></div><div class="playtools"><button data-launch>${icon('play',16)}시연 시작</button><input type="range" min="0" max="210" value="0" aria-label="장면 이동" disabled><button aria-label="처음으로" data-begin disabled>${icon('rotate-ccw',16)}</button></div><output>정지 화면</output><p>${desc}</p><figcaption>실제 실행 · ${engine}</figcaption></figure>`
}
function mountNative(host){
 const kind=host.dataset.kind,slot=host.querySelector('.device'),range=host.querySelector('input'),play=host.querySelector('[data-launch]'),home=host.querySelector('[data-begin]'),start=host.querySelector('.start'),status=host.querySelector('output')
 const ctrl=new AbortController()
 let api,timer=0,zero=0,running=false
 const paint=()=>{status.textContent=api.draw(range.value/210)}
 function pause(){cancelAnimationFrame(timer);running=false;play.textContent='재생'}
 function step(now){
  if(ctrl.signal.aborted||!running)return
  range.value=Math.min(210,Math.floor((now-zero)*.06));paint()
  if(+range.value<210)timer=requestAnimationFrame(step);else pause()
 }
 async function toggle(){
  if(play.disabled)return
  if(!api){
   start.disabled=play.disabled=true;status.textContent='장면을 준비합니다.'
   try{
    await PX_LOAD.script('engines/'+kind+'.js')
    if(ctrl.signal.aborted)return
    api=await PX_MEDIA[kind](slot,ctrl.signal)
    if(ctrl.signal.aborted){api?.dispose();return}
    start.hidden=slot.querySelector('img').hidden=true;home.disabled=range.disabled=false
    slot.querySelector('canvas')?.setAttribute('aria-label',examples[kind][3])
    paint()
   }catch(e){
    status.textContent='실행할 수 없어 정지 화면으로 표시합니다.'
    slot.querySelector('img').hidden=start.hidden=false;api?.dispose();api=null
    return
   }finally{start.disabled=play.disabled=false}
  }
  if(running){pause();return}
  if(+range.value===210)range.value=0
  running=true;zero=performance.now()-range.value/.06;play.textContent='정지';timer=requestAnimationFrame(step)
 }
 play.onclick=start.onclick=toggle
 range.oninput=()=>{pause();paint()}
 home.onclick=()=>{pause();range.value=0;paint()}
 if(kind==='konva')slot.addEventListener('pointerdown',e=>{if(!api||e.target.closest('button')||(!running&&[0,210].includes(+range.value)))return
  pause();range.value=+range.value<105?0:210;paint()
 },{signal:ctrl.signal,capture:true})
 const ob=new IntersectionObserver(items=>{if(!items[0].isIntersecting&&running)pause()})
 ob.observe(host)
 return ()=>{ctrl.abort();ob.disconnect();cancelAnimationFrame(timer);api?.dispose()}
}
