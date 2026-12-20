const stills={station:['역 전경','청록색 지붕의 역과 두 개의 신호등 사이에 열차가 정차해 있습니다.'],arrival:['열차','차체, 바퀴, 지붕의 장치는 함께 이동합니다.'],platform:['승강장','열차가 움직여도 승강장과 선로는 원래 자리에 남습니다.']}
function trainHTML(){
 return `<figure class="train"><div class="tabs topviews">${Object.entries(stills).map(([id,[label]])=>btn(id,label,id==='station')).join('')}${btn('live',icon('rotate-3d',17)+'3D 실행',false)}</div>
 <div class="trainview">${image('station',stills.station[1])}<span class="tally" hidden></span><output hidden aria-live="polite"></output></div>
 <div class="tabs controls" hidden>${btn('stop',icon('circle-play',16)+'정차')}${btn('pass','통과')}${btn('leave','출발')}${btn('range','판정 구간',true)}${btn('reset',icon('rotate-ccw',16)+'초기화')}</div>
 <p class="description" aria-live="polite">${stills.station[1]}</p>
 <figcaption><span>Three.js 웹 판정 · 엔진별 빌드 미실행 · 2026.12.21 · <span class="engineName">Blender 5.2.3</span></span>${btn('file',icon('download',15)+'GLB 받기')}</figcaption></figure>`
}
function mountTrain(){
 const host=$('.train'),frame=host.querySelector('.trainview'),pic=frame.querySelector('img')
 const tally=host.querySelector('.tally'),output=host.querySelector('output'),caption=host.querySelector('.description'),panel=host.querySelector('.controls'),source=host.querySelector('.engineName')
 let controller,move
 const reset=key=>{
  controller?.abort();move=null
  for(const t of host.querySelectorAll('.topviews button'))t.setAttribute('aria-pressed',t.dataset.do===key)
  pic.hidden=false;tally.hidden=panel.hidden=output.hidden=true;source.textContent='Blender 5.2.3'
  if(stills[key]){pic.srcset=SOURCES[key]||'';pic.src=ART[key];pic.alt=caption.textContent=stills[key][1]}
 }
 host.onclick=async e=>{
  const t=e.target.closest('button');if(!t)return
  const k=t.dataset.do
  if(k==='file')return PX_LOAD.file('station')
  if(stills[k])return reset(k)
  if(k==='live'){
   if(move)return
   reset(k);controller=new AbortController();const {signal}=controller
   caption.textContent='모형을 여는 중입니다.'
   try{
    const timer=setTimeout(()=>{if(!signal.aborted){reset('station');caption.textContent='불러오는 데 10초가 지나 정지 화면으로 전환했습니다.'}},10000)
    signal.addEventListener('abort',()=>clearTimeout(timer),{once:true})
    await PX_LOAD.stage('station');if(signal.aborted)return
    const action=await window.openStation(host,signal);clearTimeout(timer);if(signal.aborted)return
    move=action;pic.hidden=true;tally.hidden=panel.hidden=output.hidden=false
    host.querySelector('[data-do=range]').setAttribute('aria-pressed','true')
    caption.textContent='파란 삼각형은 열차의 중심입니다. 두 선 사이에서 멈추면 초록색으로 바뀝니다. 드래그하거나 방향키로 시점을 돌립니다.'
    source.textContent='r187 · 위치와 정지 상태'
    frame.querySelector('canvas').addEventListener('webglcontextlost',()=>{reset('station');caption.textContent='3D 연결이 끊겨 정지 화면을 표시합니다.'},{once:true,signal})
   }catch(err){if(signal.aborted)return;reset('station');caption.textContent='이 기기에서는 실시간 3D를 열 수 없습니다. 세 개의 정지 그림과 GLB 파일을 제공합니다.'}
   return
  }
  if(!move)return
  const result=move(k)
  if(k==='range')t.setAttribute('aria-pressed',String(result))
 }
 return ()=>controller?.abort()
}
