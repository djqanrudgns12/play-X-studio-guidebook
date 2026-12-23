'use strict'
// Play-X Studio Obsidian Atelier v2 · 풀블리드 흑요석 풀인터랙티브 푸터 모듈
const PX_FOOTER=(()=>{
 const CREATOR_META={
  '박준효':{role:'게임 제작 · 3D',short:'3D · 게임',handle:'@odnaw.t'},
  '찰떡쌤':{role:'교육 앱 · 바이브코딩',short:'교육 앱',handle:'@chaltteokteacher'}
 }
 const RING_R=19.5
 const RING_C=+(2*Math.PI*RING_R).toFixed(2)
 let mounted=false,copyTimer=null,rafId=0,scrollRaf=0,visible=false
 let curX=180,curY=110,tarX=180,tarY=110,activeLit=false
 let hostEl=null,ringCircle=null

 const monoMark=`<svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" width="20" height="20"><path class="px-f-mark-body" d="M29.8 32 L42.4 13.8 C43 13 43.8 12.6 44.8 12.6 H51.2 C52.4 12.6 53 13.9 52.3 14.9 L40.3 32 L52.3 49.1 C53 50.1 52.4 51.4 51.2 51.4 H44.8 C43.8 51.4 43 51 42.4 50.2 Z"/><path class="px-f-mark-play" fill-rule="evenodd" d="M13 15.2 C13 13 15.4 11.7 17.3 12.8 L44.3 29.6 C46 30.7 46 33.3 44.3 34.4 L17.3 51.2 C15.4 52.3 13 51 13 48.8 Z M20.5 23.4 V40.6 L34.6 32 Z"/></svg>`

 function watermarkSVG(idSuffix,cls){
  const grad=idSuffix?`<defs><linearGradient id="pxWmGrad${idSuffix}" x1="0" y1="0" x2="0.92" y2="1"><stop offset="0%" stop-color="currentColor" stop-opacity="0.056"/><stop offset="58%" stop-color="currentColor" stop-opacity="0.028"/><stop offset="100%" stop-color="currentColor" stop-opacity="0.008"/></linearGradient></defs>`:''
  const fill=idSuffix?`url(#pxWmGrad${idSuffix})`:'currentColor'
  return `<div class="${cls}" aria-hidden="true"><div class="px-f-wm-frame"><div class="px-f-wm"><svg viewBox="0 0 1120 190" preserveAspectRatio="xMinYMax meet">${grad}<text x="-5" y="164" text-anchor="start" fill="${fill}" font-weight="700" font-size="182" letter-spacing="-7">SCHOOL-X</text></svg></div></div></div>`
 }

 function creatorCardsHTML(){
  const creators=DATA.creators||[]
  return creators.map((person,idx)=>{
   const meta=CREATOR_META[person.name]||{role:'기획 · 제작',short:'제작',handle:person.channels?.[0]?.handle||''}
   const btns=(person.channels||[]).map(ch=>`<a class="px-f-sbtn" href="${esc(ch.url)}" target="_blank" rel="noopener noreferrer" data-follow-channel data-f-preview="${esc(ch.label+' · '+ch.handle)}" aria-label="${esc(person.name+' '+ch.label+' '+ch.handle)} (새 창)">${brandIcon(ch.platform,ch.platform==='youtube'?15:14)}<span class="sr-only">${esc(ch.label)} (새 창)</span></a>`).join('')
   return `<div class="px-f-card" data-f-card="${idx}" data-default-readout="${esc(meta.handle)}">
    <div class="px-f-card-top">
     <button type="button" class="px-f-person" data-open-follow aria-label="${esc(person.name)} 공식 채널 목록 열기"><strong>${esc(person.name)}</strong><span class="px-f-role-full">${esc(meta.role)}</span><span class="px-f-role-short">${esc(meta.short)}</span></button>
    </div>
    <div class="px-f-card-foot">
     <div class="px-f-icons">${btns}</div>
     <span class="px-f-readout" aria-live="off">${esc(meta.handle)}</span>
    </div>
   </div>`
  }).join('')
 }

 function buildHTML(){
  const reviewLink=PX_RELEASE?'':`<a class="px-f-link" href="review/index.html">PRD 보고서</a>`
  return `<div class="px-f-grain" aria-hidden="true"></div>
  <div class="px-f-spot" aria-hidden="true"></div>
  <div class="px-f-wm-layers" aria-hidden="true">${watermarkSVG('Base','px-f-wm-layer px-f-wm-base')}${watermarkSVG('','px-f-wm-layer px-f-wm-lit')}</div>
  <div class="px-f-inner">
   <div class="px-f-brand-col">
    <div class="px-f-head-row">
     <a href="#home" class="px-f-lockup" data-f-route="home">
      <span class="px-f-mark">${monoMark}</span>
      <span class="px-f-titles"><b>Play-X Studio</b><small>SCHOOL-X</small></span>
     </a>
     <button type="button" class="px-f-top is-mobile-top" data-f-top aria-label="맨 위로 이동">
      <svg class="px-f-ring" viewBox="0 0 44 44" aria-hidden="true"><circle class="px-f-ring-bg" cx="22" cy="22" r="${RING_R}"/><circle class="px-f-ring-fg" cx="22" cy="22" r="${RING_R}" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C}"/></svg>
      ${icon('arrow-up',15)}
     </button>
    </div>
    <nav class="px-f-nav" aria-label="푸터 빠른 이동">
     <a class="px-f-link" href="#contents" data-f-route="contents">전체 목차</a>
     <a class="px-f-link px-f-desk-only" href="#scenes" data-f-route="scenes">시연</a>
     <a class="px-f-link px-f-desk-only" href="#lexicon" data-f-route="lexicon">용어 백과</a>
     <a class="px-f-link" href="#sources" data-f-route="sources">자료와 출처</a>
     <a class="px-f-link" href="privacy.html">개인정보처리방침</a>
     <a class="px-f-link" href="terms.html">이용약관</a>
     ${reviewLink}
     <button type="button" class="px-f-link px-f-copy" data-f-copy aria-label="현재 페이지 주소 복사">${icon('link',13)}<span>주소 복사</span></button>
    </nav>
    <div class="px-f-meta">
     <span class="px-f-copytext">© School-X · 박준효 · 찰떡쌤</span>
     <span class="px-f-dot" aria-hidden="true"></span>
     <button type="button" class="px-f-meta-btn" data-open-follow>채널 전체 보기${icon('arrow-up-right',13)}</button>
    </div>
   </div>
   <div class="px-f-creators-wrap" aria-label="만든 사람 공식 채널">
    <div class="px-f-creators">${creatorCardsHTML()}</div>
   </div>
   <button type="button" class="px-f-top is-desk-top" data-f-top aria-label="맨 위로 이동">
    <svg class="px-f-ring" viewBox="0 0 44 44" aria-hidden="true"><circle class="px-f-ring-bg" cx="22" cy="22" r="${RING_R}"/><circle class="px-f-ring-fg" cx="22" cy="22" r="${RING_R}" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C}"/></svg>
    ${icon('arrow-up',16)}
   </button>
  </div>`
 }

 function stepSpotlight(){
  rafId=0
  if(!hostEl||!visible)return
  curX+=(tarX-curX)*0.15
  curY+=(tarY-curY)*0.15
  hostEl.style.setProperty('--fx',curX.toFixed(1)+'px')
  hostEl.style.setProperty('--fy',curY.toFixed(1)+'px')
  if(Math.abs(tarX-curX)>0.35||Math.abs(tarY-curY)>0.35){
   rafId=requestAnimationFrame(stepSpotlight)
  }
 }

 function updateScrollProgress(){
  scrollRaf=0
  if(!hostEl)return
  const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight)
  const p=Math.min(1,Math.max(0,window.scrollY/max))
  const offset=(RING_C*(1-p)).toFixed(2)
  for(const c of hostEl.querySelectorAll('.px-f-ring-fg'))c.style.strokeDashoffset=offset
 }

 function scheduleScroll(){
  if(!scrollRaf)scrollRaf=requestAnimationFrame(updateScrollProgress)
 }

 function bindInteractions(el){
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')

  if(typeof IntersectionObserver==='function'){
   const io=new IntersectionObserver(entries=>{
    visible=entries.some(en=>en.isIntersecting)
    if(!visible&&rafId){cancelAnimationFrame(rafId);rafId=0}
   },{threshold:0.01})
   io.observe(el)
  }else{
   visible=true
  }

  el.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch')return
   visible=true
   const rect=el.getBoundingClientRect()
   tarX=e.clientX-rect.left
   tarY=e.clientY-rect.top
   if(reducedMotion.matches||!activeLit){
    curX=tarX;curY=tarY;activeLit=true
    el.style.setProperty('--fx',curX.toFixed(1)+'px')
    el.style.setProperty('--fy',curY.toFixed(1)+'px')
    el.classList.add('is-lit')
   }
   if(!reducedMotion.matches&&!rafId)rafId=requestAnimationFrame(stepSpotlight)
  },{passive:true})

  el.addEventListener('pointerleave',()=>{
   activeLit=false
   el.classList.remove('is-lit')
   if(rafId){cancelAnimationFrame(rafId);rafId=0}
  })

  const setCardPreview=(card,text,lit)=>{
   const out=card?.querySelector('.px-f-readout')
   if(!out)return
   out.textContent=text||card.dataset.defaultReadout||''
   out.classList.toggle('is-active',!!lit)
  }

  el.addEventListener('pointerover',e=>{
   const btn=e.target.closest('[data-f-preview]')
   if(!btn)return
   setCardPreview(btn.closest('.px-f-card'),btn.dataset.fPreview+' ↗',true)
  })
  el.addEventListener('pointerout',e=>{
   const btn=e.target.closest('[data-f-preview]')
   if(!btn)return
   const next=e.relatedTarget?.closest?.('[data-f-preview]')
   if(next&&next.closest('.px-f-card')===btn.closest('.px-f-card'))return
   setCardPreview(btn.closest('.px-f-card'),'',false)
  })
  el.addEventListener('focusin',e=>{
   const btn=e.target.closest('[data-f-preview]')
   if(btn)setCardPreview(btn.closest('.px-f-card'),btn.dataset.fPreview+' ↗',true)
  })
  el.addEventListener('focusout',e=>{
   const card=e.target.closest('.px-f-card')
   if(!card)return
   const next=e.relatedTarget?.closest?.('[data-f-preview]')
   if(next&&next.closest('.px-f-card')===card)return
   setCardPreview(card,'',false)
  })

  el.addEventListener('click',async e=>{
   const ext=e.target.closest('[data-follow-channel]')
   if(ext){followStore?.markEngaged?.();return}

   const topBtn=e.target.closest('[data-f-top]')
   if(topBtn){
    const behavior=reducedMotion.matches?'auto':'smooth'
    window.scrollTo({top:0,behavior})
    return
   }

   const copyBtn=e.target.closest('[data-f-copy]')
   if(copyBtn){
    try{
     await navigator.clipboard.writeText(location.href)
     copyBtn.classList.add('is-copied')
     copyBtn.innerHTML=`${icon('check',13)}<span>복사됨</span>`
     say?.('현재 페이지 주소를 복사했습니다.')
     clearTimeout(copyTimer)
     copyTimer=setTimeout(()=>{
      copyBtn.classList.remove('is-copied')
      copyBtn.innerHTML=`${icon('link',13)}<span>주소 복사</span>`
     },1600)
    }catch{
     say?.('브라우저 주소창에서 링크를 복사할 수 있습니다.')
    }
   }
  })

  window.addEventListener('scroll',scheduleScroll,{passive:true})
  window.addEventListener('resize',scheduleScroll,{passive:true})
  updateScrollProgress()
 }

 function mount(){
  hostEl=document.getElementById('siteFooter')
  if(!hostEl)return
  if(mounted)return
  mounted=true
  hostEl.innerHTML=buildHTML()
  ringCircle=hostEl.querySelector('.px-f-ring-fg')
  bindInteractions(hostEl)
 }

 function sync(key){
  mount()
  if(!hostEl)return
  for(const a of hostEl.querySelectorAll('[data-f-route]')){
   const match=a.dataset.fRoute===key
   if(match)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
  }
  scheduleScroll()
 }

 return {mount,sync}
})()
window.PX_FOOTER=PX_FOOTER
