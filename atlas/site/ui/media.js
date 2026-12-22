const captions={
 arcade:['Phaser 4.3.0 · Arcade Physics','주황색 직사각형이 돌아가도 민트색 충돌 영역은 수평을 유지합니다. 두 모양의 모서리를 비교합니다.'],
 matter:['Matter.js 0.20.0','공에 가장 먼저 닿는 상자와 그 위 상자가 서로 다른 방향으로 기울어집니다. 시간 막대를 옮겨 첫 충돌을 확인합니다.'],
 planck:['Planck.js 1.5.1','같은 각도에서 놓은 두 진자입니다. 축과 추 사이의 거리가 짧은 쪽을 기준으로 왕복 횟수를 비교합니다.'],
 platformer:['Canvas 2D · 플랫포머','절벽을 떠난 직후에도 점프를 잠시 허용합니다. 이 기법을 코요테 타임이라고 합니다.'],
 racing:['Canvas 2D · 레이싱','도로 가장자리의 간격과 곡률을 바꾸면 평면에서도 전진하는 느낌이 생깁니다.'],
 rhythm:['Canvas 2D · 리듬','선이 빛나는 순간이 입력의 기준입니다. 이 시연에는 소리가 없습니다.'],
 shooter:['Canvas 2D · 슈터','발사 전의 빛과 탄환 사이의 빈틈이 피할 시점을 알려 줍니다.'],
 roguelike:['Canvas 2D · 로그라이크','기둥에 가려진 공간이 드러나는 시점과 적이 한 칸 움직이는 시점을 비교합니다.'],
 defense:['Canvas 2D · 타워 디펜스','길이 꺾이는 곳에서는 한 포탑이 같은 적을 오랫동안 공격할 수 있습니다.'],
 strategy:['Canvas 2D · 전략','선택한 유닛이 갈 수 있는 칸과 이동을 확정한 경로를 다른 표시로 구분합니다.'],
 puzzle:['Canvas 2D · 퍼즐','조각이 사라진 자리에 다른 조각이 떨어지면서 다음 조합이 생깁니다.'],
 easing:['Canvas 2D · 속도 곡선','같은 시간에 출발해 같은 거리를 갑니다. 중간에 멈추면 속도를 다르게 설계한 결과가 보입니다.'],
 parallax:['Canvas 2D · 배경 레이어','앞쪽 숲이 가장 빠르고 먼 산은 가장 느립니다. 세 겹의 이동 속도만 달리한 2D 그림입니다.']
}
const btn=(act,name,pressed)=>`<button data-do="${act}"${pressed==null?'':' aria-pressed="'+pressed+'"'}>${name}</button>`
const islandTabs=`<div class="rendertabs tabs">${btn('coast','사선',true)}${btn('top','위에서',false)}${btn('isometric','등각',false)}${btn('orthopair','직교',false)}${btn('perspective','원근',false)}${btn('three',icon('rotate-3d',17)+'실시간 3D',false)}</div>`
function stageHTML(o){
 const id=o.demo
 if(!id)return window.PX_OPTICS?.html(o.id)||illustration(o)||diagram(o)
 if(id==='island')return `<figure class="demo" data-kind="island">${islandTabs}
 <div class="model">${image('coast','등대와 배가 있는 섬을 비스듬히 내려다본 장면')}</div>
 <div class="orbitcontrols tabs" hidden>${btn('ortho','직교',true)}${btn('pers','원근',false)}${btn('wire','면 구조',false)}${btn('reset',icon('rotate-ccw',16)+'초기화')}</div>
 <p class="modelnote" aria-live="polite">비스듬히 내려다본 직교 투영입니다. 실시간 3D를 열면 카메라 위치를 고정하고 직교와 원근을 비교할 수 있습니다.</p>
 <figcaption><span>사전 렌더 · Blender 5.2.3　/　실시간 · Three.js r187<br>Play-X Studio · 2026.12.21</span>${btn('download',icon('download',16)+'GLB 받기')}</figcaption></figure>`
 const [engine,desc]=captions[id]||['Canvas 2D · '+item(id).name,item(id).lead]
 const actual=['matter','planck','arcade'].includes(id)
 return `<figure class="demo" data-kind="${id}"><div class="player">${image(id,desc,'poster')}<button class="start" data-do="start" aria-label="시연 재생">${icon('play',25)}</button></div>
 <div class="playtools">${btn('play',icon('play',16)+'재생')}${id==='arcade'?'<span class="grow"></span>':'<input type="range" aria-label="장면 이동" min="0" max="479" value="0"><output>0.0 s</output>'}<button data-do="reset" aria-label="처음으로">${icon('rotate-ccw',17)}</button></div>
 <p class="modelnote">${esc(desc)}</p>
 <figcaption><span>${actual?'실제 엔진':'원리 시연'} · ${engine} · 2026.12.21</span><span class="status">정지 화면</span></figcaption></figure>`
}
function mountMedia(host){
 if(!host)return document.querySelector('.optics')?window.PX_OPTICS.mount(document.querySelector('.optics')):mountIllustration()
 const kind=host.dataset.kind
 let dispose,observer,timer,ended=false
 if(kind==='island'){
  // 정지 컷은 라이브러리 없이 전환한다. 3D 요청 시에만 모듈을 읽는다.
  const tabs=host.querySelector('.rendertabs')
  tabs.onclick=async e=>{
   const target=e.target.closest('button');if(!target)return
   if(target.dataset.do==='three'){
    try{
     const driver=await PX_LOAD.stage(kind)
     if(ended||!target.isConnected||dispose)return
     dispose=driver(host,kind)
     tabs.onclick(e)
    }catch{host.querySelector('.modelnote').textContent='실시간 3D를 열 수 없습니다. 정지 화면으로 전환합니다.'}
    return
   }
   tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===target)))
   const key=target.dataset.do
   window.PX_POSE(host,key);return
  }
  host.querySelector('[data-do=download]').onclick=window.PX_DOWNLOAD
  const initial=({iso:'isometric',topdown:'top'})[location.hash.split('/')[1]];if(initial)tabs.querySelector('[data-do='+initial+']').click()
  return ()=>{ended=true;dispose?.()}
 }
 const play=host.querySelector('[data-do=play]'),start=host.querySelector('.start'),poster=host.querySelector('.poster'),stage=host.querySelector('.player'),seek=host.querySelector('input'),status=host.querySelector('.status')
 const reset=host.querySelector('[data-do=reset]')
 let mounted=false
 async function prepare(go){
  if(mounted||ended)return
  mounted=true
  const part=document.createElement(kind==='arcade'?'div':'canvas')
  if(kind==='arcade'){part.className='arcade';play.disabled=true}
  else {part.width=960;part.height=540}
  part.setAttribute('aria-hidden','true')
  stage.append(part)
  function failure(){
   mounted=false;dispose?.();part.remove();play.disabled=false;poster.hidden=start.hidden=false
   status.textContent='시연을 열지 못해 정지 화면으로 표시합니다.';bind()
  }
  try{
   status.textContent='시연을 준비합니다.'
   const driver=await PX_LOAD.stage(kind)
   if(ended||!host.isConnected)return
   const target=seek?.value
   dispose=driver(host,kind)
   const ready=()=>{
    if(ended)return
    start.hidden=poster.hidden=true;status.textContent='실행 장면'
    if(go)play.onclick();else if(seek){seek.value=target;seek.oninput()}
   }
   if(kind==='arcade'){
    let tries=0
    const wait=()=>{if(ended)return;if(!play.disabled)return ready();if(tries++>100)return failure();timer=setTimeout(wait,90)}
    wait()
   }else ready()
   if(window.IntersectionObserver){observer=new IntersectionObserver(e=>{if(!e[0].isIntersecting&&play.getAttribute('aria-pressed')==='true')play.click()});observer.observe(host)}
  }catch(err){failure()}
 }
 function bind(){
  start.onclick=()=>{prepare(true);play.focus({preventScroll:true})}
  play.onclick=()=>prepare(true)
  if(seek)seek.oninput=()=>prepare(false)
  reset.onclick=()=>{if(seek)seek.value=0;prepare(false)}
 }
 bind()
 return ()=>{ended=true;observer?.disconnect();clearTimeout(timer);dispose?.()}
}
const structures={
 godot:['Godot의 씬 구성 예','CharacterBody2D|이동과 충돌 처리','Sprite2D|화면에 보이는 그림','CollisionShape2D|닿는 영역의 모양'],
 unity:['Unity 오브젝트 구성 예','GameObject|플레이어 하나','Sprite Renderer|화면에 보이는 그림','Box Collider 2D|닿는 영역의 모양','Rigidbody 2D|물리 시뮬레이션'],
 unitycli:['명령 실행 흐름','Unity CLI|프로젝트와 명령 지정','Unity Editor|대상 프로젝트 열기','결과 로그|변경과 실패 확인'],
 unreal:['Pixel Streaming 구성','GPU 서버|엔진에서 장면 그리기','영상 전송|압축한 화면 전달','브라우저|입력 신호 돌려보내기'],
 vibe:['작게 나누는 첫 시연','입력|손을 떼는 순간','변화|캐릭터 점프','확인|바닥에 착지'],
 loop:['타워 디펜스의 반복','판단|적의 이동 경로 읽기','선택|포탑의 위치 정하기','피드백|통과한 적의 수 확인'],
 introgenre:['같은 지도에서 달라지는 장르','배치 위치|타워 디펜스','통과 시점|플랫포머','해결 순서|퍼즐'],
 baas:['진행 기록을 다시 여는 과정','기기 A|로그인하고 저장','백엔드|계정과 권한 확인','기기 B|내 기록 불러오기'],
 deploy:['검토와 배포의 순서','Git 저장소|변경 사항 기록','미리보기|폰과 PC에서 검토','운영 주소|확인한 판 공개'],
 tripo:['이미지로 만든 초안 검수','원화|앞면과 실루엣','생성 모형|뒷면과 빈틈','게임 화면|크기와 재질'],
 meshy:['모형을 게임으로 옮길 때','시각 모델|표면과 재질','충돌 모델|단순한 경계','실행 화면|위치 일치 확인'],
 higgsfield:['영상 에셋의 쓰임','원본 이미지|장면과 구도','카메라 연출|이동과 전환','영상 클립|오프닝과 건너뛰기'],
 tauri:['설치형 앱의 구성','웹 화면|기존 HTML과 UI','WebView|운영체제의 웹 표시 기능','Rust 코어|허용된 기기 기능 연결'],
 flutter:['Flutter 게임 화면 예','Flutter|메뉴와 설정','GameWidget|게임을 넣을 자리','Flame|반복 갱신과 그리기'],
 api:['질의를 보내는 경로','브라우저|질문과 문서 주소','서버 함수|요청 제한과 키 보관','LLM 서비스|답변 생성'],
 state:['점프 상태의 전환','바닥|점프 입력 허용','공중|추가 입력 제한','착지|다음 점프 허용']
}
function diagram(o){
 const data=structures[o.id]
 if(!data)return ''
 const [title,...cols]=data
 return `<figure class="diagram"><h3>${title}</h3><div>${cols.map((s,i)=>{let [a,b]=s.split('|');return `<div><small>0${i+1}</small><strong>${a}</strong><span>${b}</span></div>`}).join('')}</div><figcaption>개념도 · Play-X Studio · 2026.12.21</figcaption></figure>`
}
