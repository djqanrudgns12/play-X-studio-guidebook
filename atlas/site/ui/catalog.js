'use strict'
const $=s=>document.querySelector(s)
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const stripMarkup=x=>String(x??'').replace(/\*\*([^*\n]+)\*\*/g,'$1').replace(/`([^`\n]+)`/g,'$1')
const rich=x=>esc(x??'').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`\n]+)`/g,'<code>$1</code>')
const icon=window.icon=(name,size=19)=>`<svg class="icon" aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]||''}</svg>`
const markSvg=`<svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" width="40" height="40"><defs><linearGradient id="pxm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e5ebf3"/><stop offset="50%" stop-color="#b9c4d3"/><stop offset="100%" stop-color="#8b98ab"/></linearGradient><linearGradient id="pxp" x1="0.1" y1="0.05" x2="0.9" y2="0.95"><stop offset="0%" stop-color="#5cc4ff"/><stop offset="45%" stop-color="#2b7df5"/><stop offset="100%" stop-color="#154cc2"/></linearGradient></defs><path d="M29.8 32 L42.4 13.8 C43 13 43.8 12.6 44.8 12.6 H51.2 C52.4 12.6 53 13.9 52.3 14.9 L40.3 32 L52.3 49.1 C53 50.1 52.4 51.4 51.2 51.4 H44.8 C43.8 51.4 43 51 42.4 50.2 Z" fill="url(#pxm)"/><path fill-rule="evenodd" d="M13 15.2 C13 13 15.4 11.7 17.3 12.8 L44.3 29.6 C46 30.7 46 33.3 44.3 34.4 L17.3 51.2 C15.4 52.3 13 51 13 48.8 Z M20.5 23.4 V40.6 L34.6 32 Z" fill="url(#pxp)"/></svg>`
const mark=ART['brand-mark']?`<span class="px-brand-mark"><img src="${ART['brand-mark']}" width="40" height="40" decoding="async" alt=""></span>`:`<span class="px-brand-mark">${markSvg}</span>`
const markSmall=ART['brand-mark']?`<span class="px-brand-mark px-brand-mark-sm"><img src="${ART['brand-mark']}" width="24" height="24" decoding="async" alt=""></span>`:`<span class="px-brand-mark px-brand-mark-sm">${markSvg}</span>`
const image=(name,alt='',className='')=>{
 const source=SOURCES[name]&&!['arrival','platform','coast'].includes(name)?' srcset="'+SOURCES[name]+'" sizes="'+(name==='station'?'(max-width:640px) 96vw, 810px':(['cradle','server'].includes(name)?'300px':'(max-width:820px) 92vw, 870px'))+'"':''
 return `<img class="${className}" decoding="async" alt="${esc(alt)}"${source} src="${ART[name]}"${name==='station'?' fetchpriority="high"':''}>`
}
const {cats,items}=DATA
const {groups,pairs:PAIRS,tracks:TRACKS,choices:CHOICES,galleries}=DATA
groups.push(['참고',cats.length,cats.length+1,'etc'])
cats.push({id:'lab',name:'실험실',icon:'flask-conical',lead:'분과 공동 과제로 준비합니다.',subs:[]})
const cat=id=>cats.find(c=>c.id===id)
const item=id=>items.find(i=>i.id===id)
const members=c=>items.filter(i=>i.cat===c&&!i.archived)
const allSubs=c=>cat(c).subs.map(s=>s[1])
const genreItems=items.filter(o=>o.en)
const route=(d,i)=>'topic/'+d.id+'/'+d.subs[i][0]
const movedTopic=path=>{
 const [key,x,y]=path.split('/')
 const old=key==='topic'&&Object.hasOwn(DATA.moved,x)?DATA.moved[x]:null
 if(!old)return ''
 const now=cat(x),[base,...rest]=old
 if(now&&(!y||now.subs.some(([slug])=>slug===y)))return ''
 const to=y?(/^\d+$/.test(y)?rest[y-1]:rest.find(([slug])=>slug===y))?.[1]:base
 return to?'topic/'+to:now?'':'topic/'+base
}
const retiredPath=path=>{
 const [key,id]=path.split('/')
 return key==='read'&&Object.hasOwn(DATA.retired,id)?DATA.retired[id]:''
}
const subgroup=(d,key)=>d?(d.subs.findIndex(([k])=>k===key)+1||(+key>0&&+key<=d.subs.length?+key:0)):0

const conceptIds=['astar','pool','seed','rig','sprites','particles']
const extendedMedia={

 reactthreefiber:['island','React에서 관리할 수 있는 카메라와 모형의 관계를 Three.js로 확인합니다.'],
 playcanvas:['island','웹 편집기에서 내보낸 모형을 읽을 때 확인할 앞뒤 면과 시점입니다. 실제 실행은 Three.js입니다.'],
 tripo:['island','생성한 모델을 검토하듯 등대 뒤쪽과 지붕의 면을 살핍니다. 이 모델은 Blender로 제작했습니다.'],
 meshy:['island','입체 모델의 뒤쪽과 재질 경계를 확인합니다. 이 예시는 Blender 원본이며 생성 결과로 사용하지 않습니다.'],
 box2d:['planck','Box2D 계열의 진자 관절을 Planck.js로 실행합니다. Box2D 원본과의 성능 비교에는 사용할 수 없습니다.'],
 gdevelop:['platformer','조건과 행동으로 나눌 수 있는 점프 규칙을 Canvas로 그렸습니다.'],
 construct:['puzzle','같은 조각의 위치를 바꾸는 규칙을 Canvas로 그렸습니다.'],
 defold:['shooter','물체를 생성하고 화면에서 제거하는 규칙을 Canvas로 그렸습니다.'],
 cocos:['puzzle','조각이 맞닿을 때의 규칙을 Canvas로 그렸습니다.'],
 pygame:['racing','입력과 위치 갱신을 반복하는 원리를 Canvas로 그렸습니다.'],
 flame:['platformer','게임 루프가 입력과 위치를 갱신하는 과정을 Canvas로 그렸습니다.'],
 collision:['excalibur','두 직사각형의 겹침을 Excalibur로 확인합니다.'],
 follow:['racing','장면의 배경과 조작 대상이 이동하는 관계를 관찰합니다.'],
 pointer:['konva','터치와 마우스로 같은 도형의 위치를 바꿉니다.']
}
const liveKind={billboard:'billboard',babylon:'babylon',rapier:'rapier',excalibur:'excalibur',konva:'konva',pixi:'pixi',iso:'island',projection:'island',three:'island',blender:'island',mesh:'island',glb:'island',webgl:'island',topdown:'island',arcade:'arcade',phaser:'arcade',matter:'matter',body:'matter',box2d:'planck',joint:'planck',easing:'easing',parallax:'parallax',jump:'platformer'}
const aliases={godot:'고도엔진 고도엔진4 GDScript 고도닷',three:'쓰리제이에스 쓰리js 스리제이에스 3js threejs',projection:'원근 직교 투영 카메라 거리 평행',body:'충돌 박스 안 닿았는데 충돌 히트박스',arcade:'판정 안 돌아감',jump:'점프가 안 돼요 점프가 안돼요',unitycli:'터미널 cli 유니티cli',topdown:'옆에서 위에서 사이드뷰',meshy:'메시 메쉬 메시AI 메쉬AI',glb:'블렌더 파일 gltf 3D 가져오기',deploy:'링크 주소 만들기 배포 페이지스 cloudflarepages',r2:'용량 제한 25MiB',flutter:'플러터',baas:'기기 간 기록 공유 로그인',platformer:'점프 액션',defense:'타워디펜스 타워디펜스게임',motionpref:'윈도우 재생 안 됨 애니메이션 끄기',depth:'2.5 차원 앞뒤 순서 가려짐',parallax:'시차 스크롤 배경',phaser:'페이져 페이저 2D',tauri:'타우리 타우 리 설치',responsive:'태블릿 아이폰 안드로이드 폴드 화면 잘림'}
const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[\s_.·/]+/g,'')
for(const o of items){
 o.demo=o.demo||liveKind[o.id]||extendedMedia[o.id]?.[0]
 o.search=[o.name,[o.alias,aliases[o.id],o.signals.join(' ')].join(' '),o.sub+' '+cat(o.cat).name,stripMarkup([o.lead,...o.topics].join(' '))].map(normalize)
}
// 전체 용어 요약은 백과·검색·질문·출처를 열 때 한 번 받습니다. 끊기면 한 번 더 시도합니다.
const indexTerms=[]
const loadTwice=file=>PX_LOAD.script(file).catch(()=>new Promise(done=>setTimeout(done,400)).then(()=>PX_LOAD.script(file)))
const termsReady=()=>loadTwice('scripts/terms.js').then(()=>{
 if(indexTerms.length)return
 for(const t of DATA.terms){
  indexTerms.push({...t,exact:[t.term,t.ko,...t.aka].map(normalize)})
  const o=t.id&&item(t.id)
  if(o)o.search[1]+=normalize([t.term,t.ko,...t.aka].join(' '))
 }
})
const ERROR_TOOLS={browser:'브라우저·콘솔',deploy:'배포·네트워크',terminal:'터미널·설치',vite:'Vite',react:'React',next:'Next.js',supabase:'Supabase',firebase:'Firebase',git:'Git·GitHub',phaser:'Phaser',godot:'Godot',unity:'Unity',three:'Three.js',ai:'AI 도구'}
function normalizeErrorText(raw){
 return String(raw??'').toLowerCase().normalize('NFKC')
  .replace(/(^|[\s:(=\[])(['"`])[^'"`]*\2/g,'$1 ')
  .replace(/(?:[a-z]:)?(?:\/|\\)[\w.@/~-]+/g,' ')
  .replace(/:\d+(?::\d+)?/g,' ')
  .replace(/\b(?!4\d\d\b|5\d\d\b)\d+\b/g,' ')
  .replace(/[^a-z0-9가-힣]+/g,' ')
  .trim()
}
const indexErrors=(DATA.errorIndex||[]).map(e=>{
 const normMsg=normalizeErrorText(e.message)
 const normVars=(e.variants||[]).map(normalizeErrorText).filter(Boolean)
 const tokenPool=new Set([normMsg,...normVars].join(' ').split(' ').filter(w=>w.length>=2))
 const normAll=normalize([e.id,e.tool,ERROR_TOOLS[e.tool]||'',e.message,...(e.variants||[]),e.meaning].join(' '))
 return {...e,normMsg,normVars,tokenPool,normAll}
})
function matchErrors(rawQuery,limit=4){
 const trimmed=String(rawQuery??'').trim()
 if(!trimmed)return []
 const nq=normalizeErrorText(trimmed)
 const qFlat=normalize(trimmed)
 const qTokens=[...new Set(nq.split(' ').filter(w=>w.length>=2))]
 const scored=[]
 for(const e of indexErrors){
  let s=0
  if(nq&&(e.normMsg===nq||e.normVars.includes(nq)))s=220
  else if(nq.length>=6&&(nq.includes(e.normMsg)||e.normVars.some(v=>v.length>=6&&nq.includes(v))))s=185
  else if(nq.length>=4&&(e.normMsg.includes(nq)||e.normVars.some(v=>v.includes(nq))))s=145
  else if(qTokens.length>=2){
   let hit=0
   for(const w of qTokens)if(e.tokenPool.has(w))hit++
   const ratio=hit/Math.max(2,Math.min(qTokens.length,e.tokenPool.size||2))
   if(hit>=2&&ratio>=0.5)s=Math.round(90+ratio*45)
  }
  if(!s&&qFlat.length>=2&&e.normAll.includes(qFlat))s=75
  if(s>0)scored.push({...e,_score:s})
 }
 return scored.sort((a,b)=>b._score-a._score||a.id.localeCompare(b.id)).slice(0,limit)
}
function score(o,q){
 if(o.signals.some(s=>normalize(s)===q))return 205+(o.id==='mesh'?1:0)
 let [name,tags,area,rest]=o.search
 if(name===q||o.id===q)return 160
 if(name.includes(q))return 106
 if(tags.includes(q))return 94
 if(area.includes(q))return 74
 if(rest.includes(q))return 48
 if(q.length<3)return 0
 let count=0
 const text=o.search.join(' ')
 for(let i=0;i<q.length-1;i++)if(text.includes(q.slice(i,i+2)))count++
 return count/(q.length-1)>=.64?count/q.length*26:0
}
const readStore=(k,f)=>{try{return JSON.parse(localStorage.getItem('px-guide-'+k))??f}catch{return f}}
const saveStore=(k,v)=>{try{localStorage.setItem('px-guide-'+k,JSON.stringify(v));return true}catch{return false}}
let saved=new Set(readStore('save',[]).map(i=>Object.hasOwn(DATA.retired,i)?DATA.retired[i].slice(5):i).filter(i=>item(i)))
const bookmark=(id,withText=false)=>`<button type="button" class="bookmark ${withText?'soft':''}" data-save="${id}" aria-label="${saved.has(id)?'보관 해제':'보관'} · ${esc(item(id).name)}" aria-pressed="${saved.has(id)}">${icon(saved.has(id)?'bookmark-check':'bookmark',18)}${withText?(saved.has(id)?'보관 해제':'보관'):''}</button>`
const link=(to,label,css='')=>`<a href="#${to}" class="${css}">${label}</a>`
const groupIcon=(d,size=18)=>`<span class="gicon ${d.id}">${icon(d.icon,size)}</span>`
const textAction=(to,label)=>link(to,label+icon('chevron-right',16),'textlink')
const subTitle=(a,b='')=>`<div class="heading"><h2>${a}</h2>${b}</div>`
const FLAG_LABELS={sunset:'종료 예정',age:'연령 제한',billing:'과금 주의',terms:'약관 주의'}
const flagBadges=o=>(o.flags||[]).map(f=>FLAG_LABELS[f]?`<em class="px-flag-tag is-${esc(f)}">${FLAG_LABELS[f]}</em>`:'').join('')
const row=(o,sub=false)=>{
 const compact=o.depth==='C'&&o.scope
 const desc=compact?o.scope:o.lead
 return `<div class="row${compact?' is-compact':''}">${link('read/'+o.id,`${sub?groupIcon(cat(o.cat)):''}<span><strong>${esc(o.name)}${flagBadges(o)}${o.deep?icon('book-open-text',16):''}${o.demo||conceptIds.includes(o.id)?icon('circle-play',16):''}</strong><small>${sub?cat(o.cat).name+'　/　':''}${esc(desc)}</small></span>${icon('chevron-right',17)}`)}${bookmark(o.id)}</div>`
}
const pageIntro=(name,desc='',end='')=>`<div class="pageintro"><div><h1>${esc(name)}</h1>${desc?`<p>${esc(desc)}</p>`:''}</div>${end}</div>`
const refsHTML=list=>list.map(([name,url])=>{
 const domain=new URL(url).hostname.replace(/^www\./,'')
 const kind=domain.includes('reddit.com')?'커뮤니티':domain==='github.com'?'GitHub':domain
 return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="ref"><span>${esc(name)}</span><small>${esc(kind)} ${icon('arrow-up-right',15)}</small></a>`
}).join('')
const HERO_DECK=[
 {id:'station',art:'station',altArt:'arrival',alt:'청록색 지붕의 역과 주황색 열차를 입체로 만든 장면',icon:'box',kind:'3D로 보는 게임 규칙',title:'열차가 멈춘 순간',desc:'열차가 역을 지나치면 왜 도착으로 기록되지 않는지 정차와 통과 조건을 비교합니다.',cta:'정차와 통과 비교',credit:'Blender · Three.js',live:''},
 {id:'introgenre',art:'racing',alt:'레이싱 게임 트랙과 차량 이동 장면',icon:'layers',kind:'8가지 장르 규칙 비교',title:'게임 장르의 차이',desc:'플랫포머·퍼즐·레이싱·디펜스가 어떤 입력과 판정 구조로 갈리는지 살펴봅니다.',cta:'여덟 장면 살펴보기',credit:'Canvas 2D · 레이싱',live:'racing'},
 {id:'platformer',art:'platformer',alt:'절벽 끝에서 점프하는 플랫포머 장면',icon:'sparkles',kind:'입력 보정과 점프 감각',title:'플랫포머와 코요테 타임',desc:'절벽을 막 떠난 직후에도 점프를 허용하면 조작감이 어떻게 달라지는지 확인합니다.',cta:'점프 판정 살펴보기',credit:'Canvas 2D · 플랫포머',live:'platformer'},
 {id:'parallax',art:'parallax',alt:'앞쪽 숲과 먼 산이 다른 속도로 흐르는 배경 레이어 장면',icon:'compass',kind:'2D 화면의 깊이감',title:'배경 레이어와 시차',desc:'앞쪽 숲은 빠르게, 먼 산은 느리게 움직여 평면 그림에 입체감을 만드는 원리입니다.',cta:'배경 시차 보기',credit:'Canvas 2D · 시차',live:'parallax'},
 {id:'easing',art:'easing',alt:'세 가지 속도 곡선을 비교하는 움직임 장면',icon:'target',kind:'가속과 감속의 차이',title:'속도 곡선과 손맛',desc:'같은 거리를 이동해도 출발과 정지 속도를 어떻게 설계하느냐에 따라 느낌이 바뀝니다.',cta:'속도 곡선 비교',credit:'Canvas 2D · 이징',live:'easing'}
]
let heroDeckIndex=0
function heroCardHTML(card,idx,total){
 const num=String(idx+1).padStart(2,'0'),all=String(total).padStart(2,'0')
 const badgeLabel=card.live?'호버하여 시연 재생':'호버하여 도착 비교'
 return `<div class="px-deck-card" data-deck-card data-live="${esc(card.live||'')}">
  <div class="px-deck-copy">
   <div class="px-deck-kind">${icon(card.icon,17)}<span>${esc(card.kind)}</span></div>
   <h2 id="leadtitle">${esc(card.title)}</h2>
   <p>${esc(card.desc)}</p>
   <div class="px-deck-cta-row">
    ${link('read/'+card.id,esc(card.cta)+icon('arrow-right',17),'px-btn-primary px-deck-cta')}
   </div>
   <div class="px-deck-bar">
    <span class="px-deck-count" aria-live="polite" aria-atomic="true"><b>${num}</b> / ${all}</span>
    <div class="px-deck-dots" role="tablist" aria-label="핵심 카드 선택">${HERO_DECK.map((c,i)=>`<button type="button" role="tab" class="px-deck-dot" aria-selected="${i===idx}" aria-label="${i+1}번 카드: ${esc(c.title)}" data-deck-go="${i}"></button>`).join('')}</div>
    <div class="px-deck-nav">
     <button type="button" class="px-deck-btn" data-deck-step="-1" aria-label="이전 카드">${icon('chevron-left',18)}</button>
     <button type="button" class="px-deck-btn is-next" data-deck-step="1" aria-label="다음 카드"><span>다음</span>${icon('chevron-right',18)}</button>
    </div>
   </div>
  </div>
  <div class="px-deck-media${card.altArt?' has-alt':''}" data-deck-media>
   ${image(card.art,card.alt,'px-deck-still')}
   ${card.altArt?image(card.altArt,'열차가 역 승강장에 정차한 도착 장면','px-deck-alt'):''}
   ${card.live?'<canvas class="px-deck-canvas" width="480" height="270" aria-hidden="true"></canvas>':''}
   <span class="px-deck-pill" data-deck-pill>${icon('play',13)}<span>${badgeLabel}</span></span>
   <small class="px-deck-credit">${esc(card.credit)}</small>
  </div>
 </div>`
}
function feature(){
 const total=HERO_DECK.length
 const idx=((heroDeckIndex%total)+total)%total
 const next1=HERO_DECK[(idx+1)%total],next2=HERO_DECK[(idx+2)%total]
 return `<section class="px-hero-deck" aria-roledescription="카드덱" aria-labelledby="leadtitle" tabindex="0">
  <div class="px-deck-stack" aria-hidden="true">
   <div class="px-deck-ghost is-back"><span>${esc(next2.title)}</span></div>
   <div class="px-deck-ghost is-mid"><span>${esc(next1.title)}</span></div>
  </div>
  <div class="px-deck-stage">${heroCardHTML(HERO_DECK[idx],idx,total)}</div>
 </section>`
}
function mountHeroDeck(){
 const deck=main.querySelector('.px-hero-deck')
 if(!deck)return ()=>{}
 const stage=deck.querySelector('.px-deck-stage')
 const midLabel=deck.querySelector('.px-deck-ghost.is-mid span')
 const backLabel=deck.querySelector('.px-deck-ghost.is-back span')
 const total=HERO_DECK.length
 let anim=null,touchX=null,touchY=null,raf=0,playing=false,playToken=0

 const stopLive=()=>{
  playing=false
  playToken++
  if(raf){cancelAnimationFrame(raf);raf=0}
  const cardEl=stage.querySelector('[data-deck-card]')
  if(cardEl){
   cardEl.classList.remove('is-playing')
   const pill=cardEl.querySelector('[data-deck-pill] span')
   if(pill)pill.textContent=cardEl.dataset.live?'호버하여 시연 재생':'호버하여 도착 비교'
  }
 }
 const startLive=async()=>{
  if(playing||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const cardEl=stage.querySelector('[data-deck-card]')
  if(!cardEl)return
  const liveId=cardEl.dataset.live
  playing=true
  const token=++playToken
  cardEl.classList.add('is-playing')
  const pill=cardEl.querySelector('[data-deck-pill] span')
  if(pill)pill.textContent=liveId?'시연 재생 중':'도착 장면 비교 중'
  if(!liveId)return
  const canvas=cardEl.querySelector('.px-deck-canvas')
  if(!canvas)return
  try{
   await PX_LOAD.script('engines/drawing.js')
   if(token!==playToken||!canvas.isConnected||!window.PX_MEDIA?.preview)return
   const ctx=canvas.getContext('2d')
   ctx.setTransform(0.5,0,0,0.5,0,0)
   const draw=window.PX_MEDIA.preview(canvas,liveId)
   let t0=performance.now(),lastPaint=0
   const tick=now=>{
    if(token!==playToken||!canvas.isConnected)return
    if(now-lastPaint>=33){
     lastPaint=now
     draw(((now-t0)/1000)%8)
    }
    raf=requestAnimationFrame(tick)
   }
   draw(0)
   raf=requestAnimationFrame(tick)
  }catch{
   if(token===playToken)stopLive()
  }
 }
 const go=(nextIdx,dir=1)=>{
  const target=((nextIdx%total)+total)%total
  if(target===heroDeckIndex)return
  stopLive()
  heroDeckIndex=target
  if(anim){anim.cancel();anim=null}
  stage.innerHTML=heroCardHTML(HERO_DECK[target],target,total)
  if(midLabel)midLabel.textContent=HERO_DECK[(target+1)%total].title
  if(backLabel)backLabel.textContent=HERO_DECK[(target+2)%total].title
  const card=stage.firstElementChild
  if(card&&typeof card.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   anim=card.animate(
    [{opacity:0.25,transform:`translate3d(${dir*24}px, 0, 0) scale(0.985)`},{opacity:1,transform:'translate3d(0, 0, 0) scale(1)'}],
    {duration:200,easing:'cubic-bezier(0.2, 0.8, 0.2, 1)'}
   )
   anim.onfinish=anim.oncancel=()=>{anim=null}
  }
  if(deck.matches(':hover'))startLive()
 }
 const onClick=e=>{
  const stepBtn=e.target.closest('[data-deck-step]')
  if(stepBtn){const d=Number(stepBtn.dataset.deckStep)||1;go(heroDeckIndex+d,d);return}
  const dotBtn=e.target.closest('[data-deck-go]')
  if(dotBtn){const to=Number(dotBtn.dataset.deckGo);go(to,to>=heroDeckIndex?1:-1)}
 }
 const onKey=e=>{
  if(e.key==='ArrowRight'){e.preventDefault();go(heroDeckIndex+1,1)}
  else if(e.key==='ArrowLeft'){e.preventDefault();go(heroDeckIndex-1,-1)}
 }
 const onTouchStart=e=>{if(e.touches.length===1){touchX=e.touches[0].clientX;touchY=e.touches[0].clientY}}
 const onTouchEnd=e=>{
  if(touchX==null||!e.changedTouches.length)return
  const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY
  touchX=touchY=null
  if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.3)go(heroDeckIndex+(dx<0?1:-1),dx<0?1:-1)
 }
 deck.addEventListener('click',onClick)
 deck.addEventListener('keydown',onKey)
 deck.addEventListener('pointerenter',startLive)
 deck.addEventListener('pointerleave',stopLive)
 deck.addEventListener('touchstart',onTouchStart,{passive:true})
 deck.addEventListener('touchend',onTouchEnd,{passive:true})
 return ()=>{
  stopLive()
  if(anim)anim.cancel()
  deck.removeEventListener('click',onClick)
  deck.removeEventListener('keydown',onKey)
  deck.removeEventListener('pointerenter',startLive)
  deck.removeEventListener('pointerleave',stopLive)
  deck.removeEventListener('touchstart',onTouchStart)
  deck.removeEventListener('touchend',onTouchEnd)
 }
}
const picks=[
 [ART.unity8?'unity8':'engine','unity','Unity의 조명과 재질',ART.unity8?'URP 예제 네 장면':'렌더링과 프리팹'],
 ['racing','introgenre','게임 장르의 차이','여덟 장면으로 보는 규칙'],
 ['cradle','matter','물리 엔진과 충돌','Matter.js 충돌 시연'],
 ['server','serverapi','점수를 저장하는 위치','기기와 서버의 차이']]
function picker(){
 return `<div class="picks">${picks.map(([art,id,title,line])=>`<div class="pick">${link('read/'+id,`<div class="thumb">${image(art)}</div>`)}<div class="pick-head">${link('read/'+id,`<h3>${title}</h3><p>${line}</p>`)}${bookmark(id)}</div></div>`).join('')}</div>`
}
function survey(){
 const cols=[['웹 기술',10281,[['React',41.5],['Next.js',20.6],['FastAPI',18.5],['Vue.js',17.2],['Svelte',7.8],['Hono',2.8]]],['클라우드와 개발 인프라',10889,[['AWS',41.8],['Vite',28.1],['Cloudflare',24.6],['Firebase',11.1],['Supabase',6.9]]]]
 return `<details class="essay stats"><summary>${icon('list-ordered')}<span>기술별 사용 경험 · Stack Overflow 2026</span>${icon('chevron-down',18)}</summary><p>지난 1년간 해당 기술을 사용했다고 답한 비율입니다. 여러 항목을 선택할 수 있습니다. 위 추천 순서는 각 제작 조건에 따른 편집 판단입니다.</p><div class="charts">${cols.map(([t,n,rows])=>`<div><h3>${t}</h3><small>응답자 ${n.toLocaleString('ko-KR')}명 · 복수 응답</small>${rows.map(([name,x])=>`<div class="barrow"><span>${name}</span><div><i style="width:${x}%"></i></div><b>${x}%</b></div>`).join('')}</div>`).join('')}</div>${refsHTML([['조사 결과와 문항','https://survey.stackoverflow.co/2026/technology/data'],['표본과 조사 방법','https://survey.stackoverflow.co/2026/methodology']])}</details>`
}
function home(){
 return `<div class="homeHead"><h1>게임 제작 가이드북</h1>${readingMemory.resume()}</div>${startLinks()}${feature()}<section class="section">${subTitle('장면으로 보는 원리',textAction('scenes','시연 모아 보기'))}${picker()}</section><section class="section">${subTitle('상황별 추천',textAction('recommend/0','모든 상황 보기'))}${ranked()}${adoption()}${survey()}</section>`
}
function contents(){
 return pageIntro('전체 목차','분야 아래의 세부 주제에서 필요한 글을 바로 열 수 있습니다.')+groups.slice(0,-1).map(([name,a,b])=>`<section class="section">${subTitle(name)}<div class="directory">${cats.slice(a,b).map(c=>`<div>${link('topic/'+c.id,groupIcon(c,20)+c.name+icon('chevron-right',16),'dirhead')}<div>${c.subs.map(([k,s])=>link('topic/'+c.id+'/'+k,s)).join('')}</div></div>`).join('')}</div></section>`).join('')+`<section class="section">${subTitle('참고')}${textAction('topic/lab','실험실 · 준비 중')}</section>`
}
function pathways(){
 return TRACKS.map(([name,lead,ids],i)=>`<section class="track"><div><small>경로 0${i+1}</small><h2>${name}</h2><p>${lead}</p></div><ol>${ids.map((id,n)=>`<li>${link('read/'+id,`<span>${n+1}</span> ${item(id).name} ${icon('chevron-right',16)}`)}</li>`).join('')}</ol></section>`).join('')
}
function category(c,group){
 if(c.id==='lab')return pageIntro('실험실',c.lead)+`<div class="empty">${icon('flask-conical',32)}<h2>실험실</h2><p>분과원이 직접 만든 실험은 조작 전후의 차이와 재현 방법, 작은 화면과 키보드에서의 동작을 확인한 뒤 수록합니다.</p>${textAction('read/matter','가이드에 수록된 물리 시연 보기')}</div>`
 return renderTopicCategory(c,group)
}
function flow(index=0){
 const [label,title,detail,path]=DATA.routes[index]
 return `<section class="flow"><h2>기록을 어디까지 공유합니까?</h2><div class="tabs" aria-label="공유 범위">${DATA.routes.map(([name],i)=>`<button data-flow="${i}" aria-pressed="${i===index}">${name}</button>`).join('')}</div><div class="flowresult" aria-live="polite"><h3>${title}</h3><p>${detail}</p><div>${path.split(' ').map(id=>link('read/'+id,groupIcon(cat(item(id).cat))+item(id).name)).join(icon('chevron-right',16))}</div></div></section>`
}
