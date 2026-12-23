'use strict'
// 수준 선택 게이트 · WAI Disclosure · 브레드크럼 · 수준 스위처 · 모바일 4탭 · WAAPI 스택 전환
const LEVEL_LABELS={beginner:'초보자',intermediate:'중급자',expert:'전문가'}
const STARTER_IDS=['vibe','introgenre','station']
let currentPanelAnim=null,lastNavIndex=null,levelMenuOpen=false

function getLevel(){
 const savedLv=readStore('level','')
 if(savedLv==='expert')return 'expert'
 if(saved.size>0||readingMemory.list().length>0){
  saveStore('level','expert')
  return 'expert'
 }
 return ''
}
const shouldShowGate=key=>key==='home'&&!getLevel()

function setLevel(lv){
 if(lv==='expert'){
  saveStore('level','expert')
  levelMenuOpen=false
  window.PXAccount?.scheduleSync?.()
 }
}

function clearLevelAndOpenGate(){
 saveStore('level','')
 levelMenuOpen=false
 window.PXAccount?.scheduleSync?.()
 pathNow=''
 if(location.hash&&location.hash!=='#home'&&location.hash!=='#/'){
  location.hash='home'
 }else{
  render()
 }
}

function mergeHistoryState(patch){
 const prev=history.state&&typeof history.state==='object'?history.state:{}
 try{history.replaceState({...prev,...patch},'')}catch{}
}

function getDisclosureState(){
 const d=history.state?.gateOpen
 return d&&typeof d==='object'?{beginner:!!d.beginner,intermediate:!!d.intermediate}:{beginner:false,intermediate:false}
}

function setDisclosureState(key,open){
 const next={...getDisclosureState(),[key]:open}
 mergeHistoryState({gateOpen:next})
}

function gateIcon(key){
 const src=ART[key]
 return src?`<span class="px-tier-icon"><img src="${src}" width="72" height="72" decoding="async" alt=""></span>`:''
}

function previewListHTML(trackKey,curriculum){
 const links=STARTER_IDS.map(id=>item(id)).filter(Boolean).map(o=>link('read/'+o.id,`${esc(o.name)}${icon('chevron-right',16)}`,'px-gate-starter')).join('')
 const items=curriculum.map(line=>`<li>${esc(line)}</li>`).join('')
 return `<div class="px-gate-panel-inner"><h4>공개 예정 커리큘럼</h4><ul>${items}</ul><h4>지금 먼저 읽을 수 있는 입문 글</h4><div class="px-gate-starters">${links}</div></div>`
}

function levelGateHTML(){
 const openState=getDisclosureState()
 return `<section class="px-gate" aria-labelledby="gateTitle">
  <div class="px-gate-head">
   <span class="px-gate-brand">${mark}<span><b>Play-X Studio</b><small>School-X 교사용 게임 제작 가이드북</small></span></span>
   <h1 id="gateTitle">어느 단계부터 시작할까요?</h1>
   <p>현재는 전문가 가이드북이 열려 있으며, 초보자·중급자 과정은 순차 공개 예정입니다.</p>
  </div>
  <div class="px-gate-grid">
   <article class="px-gate-card is-soon">
    <div class="px-gate-card-top">${gateIcon('t1-beginner')}<span class="px-badge-soon">준비 중</span></div>
    <h2>초보자</h2>
    <p>기초 이론과 배포 원리부터 2D·3D 첫 장면까지 단계별로 익힙니다.</p>
    <button type="button" class="px-gate-toggle" aria-expanded="${openState.beginner}" aria-controls="gate-panel-beginner" data-gate-toggle="beginner">공개 예정 미리보기${icon('chevron-down',16)}</button>
    <div id="gate-panel-beginner" class="px-gate-panel"${openState.beginner?'':' hidden'}>${previewListHTML('beginner',['01 기초이론 · 게임 루프와 AI 요청 기본','02 배포 원리 · 정적 링크와 저장소 기초','03 2D 기초 · 좌표·충돌·장면 전환','04 3D 기초 · 카메라·모델·정차 판정'])}</div>
   </article>
   <article class="px-gate-card is-soon">
    <div class="px-gate-card-top">${gateIcon('t1-intermediate')}<span class="px-badge-soon">준비 중</span></div>
    <h2>중급자</h2>
    <p>엔진 선택 비교, 상태 관리, 서버 연동과 배포 자동화를 다룹니다.</p>
    <button type="button" class="px-gate-toggle" aria-expanded="${openState.intermediate}" aria-controls="gate-panel-intermediate" data-gate-toggle="intermediate">공개 예정 미리보기${icon('chevron-down',16)}</button>
    <div id="gate-panel-intermediate" class="px-gate-panel"${openState.intermediate?'':' hidden'}>${previewListHTML('intermediate',['01 엔진 비교 · Unity·Godot·웹 엔진','02 데이터 설계 · 로컬 저장과 BaaS','03 배포 구조 · Workers·R2·도메인','04 수업 적용 · 공동 플레이와 검증'])}</div>
   </article>
   <article class="px-gate-card is-active">
    <div class="px-gate-card-top">${gateIcon('t1-expert')}<span class="px-badge-active">이용 가능</span></div>
    <h2>전문가</h2>
    <p>${items.length}편의 원고, 12종 엔진 시연, 52개 상황별 추천, 용어 백과 전체를 바로 봅니다.</p>
    <button type="button" class="px-btn-primary px-gate-cta" data-choose-level="expert">전문가 가이드 시작하기${icon('arrow-right',16)}</button>
   </article>
  </div>
  <div class="px-gate-foot">${footerCreators()}</div>
 </section>`
}

function levelSwitcherHTML(){
 const lv=getLevel()||'expert'
 return `<div class="px-level-wrap">
  <button type="button" class="px-level-chip" aria-expanded="${levelMenuOpen}" aria-controls="levelPopover" data-level-toggle><span>수준: ${esc(LEVEL_LABELS[lv])}</span>${icon('chevron-down',16)}</button>
  <div id="levelPopover" class="px-level-popover"${levelMenuOpen?'':' hidden'}>
   <p class="px-level-title">보기 수준</p>
   <button type="button" class="px-level-opt" aria-pressed="false" data-level-reset><span>초보자</span><small>준비 중</small></button>
   <button type="button" class="px-level-opt" aria-pressed="false" data-level-reset><span>중급자</span><small>준비 중</small></button>
   <button type="button" class="px-level-opt" aria-pressed="${lv==='expert'}" data-choose-level="expert"><span>전문가</span><small>현재</small></button>
   <button type="button" class="px-level-reset" data-level-reset>수준 다시 선택</button>
  </div>
 </div>`
}

function closeLevelPopover(returnFocus=false){
 if(!levelMenuOpen)return
 levelMenuOpen=false
 const pop=document.getElementById('levelPopover')
 const chip=document.querySelector('[data-level-toggle]')
 if(pop)pop.hidden=true
 if(chip){chip.setAttribute('aria-expanded','false');if(returnFocus)chip.focus({preventScroll:true})}
}

function breadcrumbHTML(key,c,o,sub){
 const parts=[['home','홈']]
 if(o){
  if(o.archived){
   parts.push(['contents','전체 목차'],['',o.name])
  }else{
   const g=cat(o.cat)
   if(g)parts.push(['topic/'+g.id,g.name])
   if(g&&o.slug&&o.sub)parts.push(['topic/'+g.id+'/'+o.slug,o.sub])
   parts.push(['',o.name])
  }
 }else if(c){
  parts.push(['topic/'+c.id,c.name])
  const section=c.subs[sub-1]
  if(section)parts.push(['',section[1]])
 }else if(key==='compare'){
  const n=Number((location.hash.split('/')[1])||0)
  const fam=PAIRS[n]||PAIRS[0]
  parts.push(['compare','도구 비교'],['',fam[0]])
 }else if(key==='recommend'){
  const ch=CHOICES[rankIndex(location.hash.split('/')[1])]
  parts.push(['recommend/0',shell.recommend],['',ch[0]])
 }else if(key==='errors'){
  const slug=location.hash.split('/')[1]||''
  const errItem=slug&&(DATA.errorIndex||[]).find(e=>e.id===slug)
  parts.push(['lexicon','용어 백과'])
  if(errItem)parts.push(['errors','오류 메시지'],['',errItem.message])
  else parts.push(['','오류 메시지'])
 }else if(key==='ui'){
  // 도감 파일을 받지 못했으면 이름 없이 도감까지만 적습니다.
  const name=window.PX_UI?.byId?PX_UI.title(location.hash.split('/').slice(1)):''
  parts.push(['lexicon','용어 백과'],name?['ui',shell.ui]:['',shell.ui])
  if(name)parts.push(['',name])
 }else if(key==='mypage'){
  const slug=location.hash.split('/')[1]||''
  const sec=typeof pxAccount==='object'?pxAccount.sectionOf(slug):null
  if(slug&&sec&&sec[0]!=='profile')parts.push(['mypage','마이페이지'],['',sec[1]])
  else parts.push(['','마이페이지'])
 }else if(key==='community'){
  const seg=location.hash.split('/')[1]||''
  const labels={write:'글쓰기',edit:'글 수정',post:'게시글',notice:'공지사항',free:'자유·질문',showcase:'작품 공유',tips:'수업 활용 팁'}
  if(seg&&labels[seg])parts.push(['community','커뮤니티'],['',labels[seg]])
  else parts.push(['','커뮤니티'])
 }else if(key!=='home'){
  parts.push(['',shell[key]||'찾을 수 없는 페이지'])
 }
 const total=parts.length
 const itemsHTML=parts.map(([to,label],i)=>{
  const fromEnd=total-1-i
  const isLast=i===total-1
  const sep=i>0?icon('chevron-right',16):''
  const inner=isLast?`<span aria-current="page">${esc(label)}</span>`:`<a href="#${to}">${esc(label)}</a>`
  return `<li data-from-end="${fromEnd}">${sep}${inner}</li>`
 }).join('')
 return `<nav class="px-crumb" aria-label="현재 위치"><ol>${itemsHTML}</ol></nav>`
}

function renderTabBar(key,isGate){
 let barEl=document.getElementById('tabbar')
 if(!barEl){
  barEl=document.createElement('nav')
  barEl.id='tabbar'
  barEl.className='px-tabbar'
  barEl.setAttribute('aria-label','하단 빠른 탐색')
  document.body.append(barEl)
 }
 barEl.hidden=isGate
 if(isGate)return
 const tabs=[
  ['home','house','홈',key==='home'],
  ['contents','list-tree','목차',key==='contents'||key==='topic'||key==='read'],
  ['lexicon','library-big','용어',key==='lexicon'||key==='errors'||key==='ui'],
  ['saved','bookmark','보관함',key==='saved']
 ]
 barEl.innerHTML=tabs.map(([to,i,label,active])=>`<a href="#${to}"${active?' aria-current="page"':''}>${icon(i,20)}<span>${label}</span></a>`).join('')
}

function resolveNavDirection(){
 const idx=window.navigation?.currentEntry?.index
 const cur=typeof idx==='number'?idx:(typeof history.state?.playx?.idx==='number'?history.state.playx.idx:null)
 if(cur==null||lastNavIndex==null||cur===lastNavIndex){
  lastNavIndex=cur
  return 0
 }
 const dir=cur>lastNavIndex?1:-1
 lastNavIndex=cur
 return dir
}

function cancelPanelAnim(){
 if(currentPanelAnim){currentPanelAnim.cancel();currentPanelAnim=null}
}

function animatePanelEnter(el,skip){
 cancelPanelAnim()
 const dir=resolveNavDirection()
 if(skip||!dir||!el||typeof el.animate!=='function')return
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const dur=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--px-dur-panel'))||190
 const ease=getComputedStyle(document.documentElement).getPropertyValue('--px-ease').trim()||'cubic-bezier(0.2, 0.8, 0.2, 1)'
 currentPanelAnim=el.animate(
  [{opacity:0,transform:`translate3d(${dir*12}px, 0, 0)`},{opacity:1,transform:'translate3d(0, 0, 0)'}],
  {duration:dur,easing:ease}
 )
 currentPanelAnim.onfinish=()=>{currentPanelAnim=null}
 currentPanelAnim.oncancel=()=>{currentPanelAnim=null}
}

function mountRails(){
 const cleanups=[]
 const strip=main.querySelector('.genrestrip')
 if(strip&&!strip.closest('.px-rail-wrap')){
  const wrap=document.createElement('div')
  wrap.className='px-rail-wrap'
  const prev=document.createElement('button')
  prev.type='button';prev.className='px-rail-btn is-prev';prev.setAttribute('aria-label','이전 장르')
  prev.innerHTML=icon('chevron-left',18)
  const next=document.createElement('button')
  next.type='button';next.className='px-rail-btn is-next';next.setAttribute('aria-label','다음 장르')
  next.innerHTML=icon('chevron-right',18)
  strip.parentNode.insertBefore(wrap,strip)
  wrap.append(prev,strip,next)
  const step=()=>Math.max(180,strip.clientWidth*0.75)
  prev.onclick=()=>strip.scrollBy({left:-step(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  next.onclick=()=>strip.scrollBy({left:step(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  const slides=[...strip.children]
  if(slides.length>=2&&typeof IntersectionObserver==='function'){
   const io=new IntersectionObserver(entries=>{
    for(const en of entries){
     if(en.target===slides[0])prev.disabled=en.isIntersecting
     if(en.target===slides[slides.length-1])next.disabled=en.isIntersecting
    }
   },{root:strip,threshold:0.9})
   io.observe(slides[0]);io.observe(slides[slides.length-1])
   cleanups.push(()=>io.disconnect())
  }
 }
 const picksEl=main.querySelector('.picks')
 if(picksEl&&!picksEl.nextElementSibling?.classList.contains('px-rail-dots')){
  const items=[...picksEl.querySelectorAll('.pick')]
  if(items.length>0&&items.length<=5){
   const dots=document.createElement('div')
   dots.className='px-rail-dots';dots.setAttribute('aria-hidden','true')
   dots.innerHTML=items.map((_,i)=>`<span${i===0?' class="is-on"':''}></span>`).join('')
   picksEl.after(dots)
   if(typeof IntersectionObserver==='function'){
    const spans=[...dots.children]
    const io=new IntersectionObserver(entries=>{
     for(const en of entries){
      if(!en.isIntersecting)continue
      const idx=items.indexOf(en.target)
      if(idx>=0)spans.forEach((s,j)=>s.classList.toggle('is-on',j===idx))
     }
    },{root:picksEl,threshold:0.6})
    items.forEach(it=>io.observe(it))
    cleanups.push(()=>io.disconnect())
   }
  }
 }
 return ()=>cleanups.forEach(fn=>fn())
}
