'use strict'
window.PX_POSE=(host,key)=>{
 const img=host.querySelector('img')
 const text=({
  coast:'비스듬히 내려다본 직교 투영입니다. 카메라 각도를 고정하고 직교와 원근을 비교합니다.',
  top:'거의 수직으로 내려다본 직교 투영입니다. 길과 부두의 위치는 잘 보이지만 등대의 높이는 읽기 어렵습니다.',
  isometric:'등각 투영입니다. 세 축을 똑같이 줄여 그립니다. 가로로 45°, 지면에서 약 35.26° 기울인 직교 카메라를 사용했습니다.',
  orthopair:'직교 투영입니다. 원근 그림과 같은 위치에서 찍었습니다. 앞쪽 부두와 뒤쪽 나무가 거리에 따라 작아지지 않습니다.',
  perspective:'원근 투영입니다. 직교 그림과 같은 위치에서 찍었습니다. 가까운 부두가 커 보이고 먼 나무는 작아 보입니다.'
 })[key]
 img.src=ART[key];img.alt=text
 host.querySelector('.modelnote').textContent=text
}
window.PX_DOWNLOAD=()=>PX_LOAD.file('coast')
const compass=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="45" fill="#144a99"/><circle cx="50" cy="50" r="37" fill="#287be6"/><path fill="#f6bc71" d="m75 25-15 35-35 15 15-35Z"/><path fill="#f5faff" d="M75 25 40 40l20 20Z"/><circle cx="50" cy="50" r="5" fill="#153963"/></svg>`
function illustration(o){
 if(o.id==='godot')return `<figure class="referenceShot" data-ill="godot"><div class="tabs">${btn('2d','2D 편집기',true)}${btn('3d','3D 편집기',false)}</div>${image('godot2d','Godot 공식 문서의 2D 편집기 화면')}<p class="modelnote">왼쪽의 씬 트리에서 요소를 고르고, 가운데에서 위치를 맞춘 다음 오른쪽 인스펙터에서 속성을 바꿉니다.</p><figcaption>공식 문서 화면 · Godot 4.8 문서 · 2026.12.21<br>© Juan Linietsky, Ariel Manzur and the Godot community · 크기와 압축 조정 <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0 ${icon('external-link',14)}</a></figcaption></figure>${diagram(o)}`
 if(['raster','svg','pixel'].includes(o.id))return `<figure class="referenceShot" data-ill="svg"><div class="tabs">${btn('16','16픽셀',true)}${btn('48','48픽셀',false)}${btn('128','128픽셀',false)}</div><div class="rasterpair"><div><canvas width="16" height="16" aria-label="확대된 비트맵"></canvas><strong>래스터</strong></div><div>${compass}<strong>SVG</strong></div></div><p class="modelnote">같은 나침반을 동일한 크기로 확대했습니다. 래스터 원본의 픽셀 수만 바꾸면 바늘의 대각선과 원의 가장자리가 달라집니다.</p><figcaption>원리 시연 · Canvas 2D와 SVG · 최근접 보간 · 2026.12.21</figcaption></figure>`
 if(o.id==='depth')return `<figure class="referenceShot" data-ill="depth"><div class="tabs">${btn('behind','나무 뒤',true)}${btn('front','나무 앞',false)}</div><svg class="layerscene" viewBox="0 0 710 300" role="img" aria-label="솔숲에서 주황색 말과 나무의 가림 순서"><defs><g id="pine"><ellipse cx="10" cy="0" rx="46" ry="10" fill="#223d3826"/><path fill="#875646" d="M-7 0v-69H7V0z"/><path fill="#1e675f" d="M0-148-51-26 0-12 51-26Z"/><path fill="#408969" d="M0-148-51-26 0-12Z"/><path fill="#49a87f" d="M0-160-38-63 0-55 38-63Z"/><path fill="#7ac79b" d="M0-160-38-63 0-55Z"/></g><g id="pawn"><ellipse cy="2" rx="35" ry="10" fill="#2b392c38"/><path d="M-28 0L-9-53H9L28 0Q0 16-28 0" fill="#df5426"/><path d="M-28 0L-9-53H-1V8Q-16 8-28 0" fill="#ff8038"/><circle cy="-57" r="21" fill="#ff924a"/><circle cy="-63" cx="-6" r="9" fill="#ffcd8e"/></g></defs><path fill="#d6e9d7" d="M0 0h710v300H0Z"/><path fill="#e9dcbf" d="M-20 136Q188 53 339 140T740 127V216Q568 303 315 213T-20 218Z"/><g stroke="#c5dcca" stroke-width="1.1" fill="none"><path d="M0 0l610 300M120 0l590 290M280 0l430 210M440 0l270 130M600 0l110 54M0 78l453 222M0 155l295 145M0 234l135 66"/><path d="M710 0 100 300M590 0 0 290M430 0 0 210M270 0 0 130M110 0 0 54M710 78 257 300M710 155 415 300M710 234 575 300"/></g><use href="#pine" transform="translate(108 102) scale(.86)"/><use href="#pine" transform="translate(212 115) scale(.64)"/><use href="#pine" transform="translate(594 160) scale(.93)"/><use href="#pine" transform="translate(506 96) scale(.74)"/><use id="piece" href="#pawn" transform="translate(348 171)"/><use id="wood" href="#pine" transform="translate(370 211) scale(1.2)"/><use href="#pine" transform="translate(120 301) scale(1.05)"/><use href="#pine" transform="translate(641 314) scale(.72)"/></svg><p class="modelnote">주황색 말의 발이 나무 밑동보다 위에 있어 먼저 그립니다. 나무를 나중에 그려서 말의 일부가 가려집니다.</p><figcaption>원리 도해 · SVG 레이어 순서 · 2026.12.21</figcaption></figure>`
 return ''
}
function mountIllustration(){
 const f=$('[data-ill]')
 if(!f)return
 const type=f.dataset.ill
 let img
 const draw=n=>{const cvs=f.querySelector('canvas');cvs.width=cvs.height=+n;cvs.getContext('2d').drawImage(img,0,0,+n,+n)}
 if(type==='svg'){
  img=new Image();img.onload=()=>draw(f.querySelector('[aria-pressed=true]').dataset.do)
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(compass)
 }
 f.querySelector('.tabs').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  const act=b.dataset.do
  for(const n of f.querySelectorAll('button'))n.setAttribute('aria-pressed',n===b)
  if(type==='svg'){if(img.complete)draw(act)}
  if(type==='godot'){
   const photo=f.querySelector('img');photo.src=ART['godot'+act];photo.alt='Godot 공식 문서의 '+act.toUpperCase()+' 편집기 화면'
   f.querySelector('p').textContent=act==='2d'?'왼쪽의 씬 트리에서 요소를 고르고, 가운데에서 위치를 맞춘 다음 오른쪽 인스펙터에서 속성을 바꿉니다.':'편집 대상이 입체 공간으로 바뀌어도 왼쪽의 씬 트리와 오른쪽의 인스펙터는 같은 역할을 합니다.'
  }
  if(type==='depth'){
   const p=f.querySelector('#piece'),t=f.querySelector('#wood'),behind=act==='behind'
   p.setAttribute('transform',behind?'translate(348 171)':'translate(348 252)')
   if(behind)t.before(p);else t.after(p)
   f.querySelector('p').textContent=behind?'주황색 말의 발이 나무 밑동보다 위에 있어 먼저 그립니다. 나무를 나중에 그려서 말의 일부가 가려집니다.':'말의 발이 밑동보다 아래에 있어 나무를 먼저 그립니다. 같은 그림 두 장도 그리는 순서가 바뀌면 앞뒤가 달라집니다.'
  }
 }
 return ()=>{if(img)img.onload=null}
}
