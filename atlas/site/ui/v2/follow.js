'use strict'
// 박준효 · 찰떡쌤 공식 채널 안내 및 30일/180일 노출 제어 모듈
const brandIcon=(name,size=16)=>`<svg class="px-brand-icon" aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor">${window.BRAND_ICONS?.[name]||''}</svg>`

const followStore=(()=>{
 const DAY=86400000
 let sessionShown=false
 const empty=()=>({v:1,shownAt:null,dismissedAt:null,engagedAt:null,optOut:false})
 const load=()=>{
  const raw=readStore('follow',null)
  if(!raw||typeof raw!=='object'||raw.v!==1)return empty()
  return {
   v:1,
   shownAt:typeof raw.shownAt==='number'?raw.shownAt:null,
   dismissedAt:typeof raw.dismissedAt==='number'?raw.dismissedAt:null,
   engagedAt:typeof raw.engagedAt==='number'?raw.engagedAt:null,
   optOut:raw.optOut===true
  }
 }
 const save=s=>saveStore('follow',s)
 const canShowCompleteCard=()=>{
  if(sessionShown)return false
  const s=load(),now=Date.now()
  if(s.optOut)return false
  if(s.shownAt&&now<s.shownAt)return false
  const last=Math.max(s.shownAt||0,s.dismissedAt||0)
  if(last&&now-last<30*DAY)return false
  if(s.engagedAt&&now-s.engagedAt<180*DAY)return false
  return true
 }
 const markShown=()=>{sessionShown=true;const s=load();s.shownAt=Date.now();if(!save(s))sessionShown=true}
 const markDismissed=()=>{sessionShown=true;const s=load();s.dismissedAt=Date.now();save(s)}
 const markEngaged=()=>{const s=load();s.engagedAt=Date.now();save(s)}
 const markOptOut=()=>{sessionShown=true;const s=load();s.optOut=true;s.dismissedAt=Date.now();save(s)}
 return {load,canShowCompleteCard,markShown,markDismissed,markEngaged,markOptOut}
})()

let followTrigger=null
function ensureFollowDialog(){
 let dlg=document.getElementById('followDialog')
 if(dlg)return dlg
 dlg=document.createElement('dialog')
 dlg.id='followDialog'
 dlg.className='px-dialog'
 dlg.setAttribute('aria-labelledby','followTitle')
 if(typeof dlg.showModal!=='function'){
  dlg.classList.add('compatFinder')
  dlg.setAttribute('role','dialog')
  dlg.setAttribute('aria-modal','true')
  if(!('open' in dlg))Object.defineProperty(dlg,'open',{get:()=>dlg.hasAttribute('open')})
  dlg.showModal=()=>dlg.setAttribute('open','')
  dlg.close=()=>dlg.removeAttribute('open')
  dlg.addEventListener('keydown',e=>{
   if(e.key!=='Tab')return
   const nodes=[...dlg.querySelectorAll('a[href],button:not([disabled])')]
   if(!nodes.length)return
   const first=nodes[0],last=nodes[nodes.length-1]
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  })
 }
 dlg.addEventListener('click',e=>{
  if(e.target===dlg)closeFollowDialog()
  const close=e.target.closest('[data-follow-close]')
  if(close)closeFollowDialog()
  const ext=e.target.closest('[data-follow-channel]')
  if(ext)followStore.markEngaged()
 })
 dlg.addEventListener('cancel',e=>{e.preventDefault();closeFollowDialog()})
 document.body.append(dlg)
 return dlg
}

function closeFollowDialog(){
 const dlg=document.getElementById('followDialog')
 if(!dlg||!dlg.open)return
 dlg.close()
 const t=followTrigger
 followTrigger=null
 if(t&&t.isConnected&&!(narrow.matches&&t.closest('#nav')&&!document.body.classList.contains('hasNav'))&&t.getClientRects().length){
  t.focus({preventScroll:true})
 }else{
  const opener=$('#bar [data-action="menu"]'),fallback=opener?.getClientRects().length?opener:$('#nav [data-action="menu"]')
  if(fallback?.isConnected)fallback.focus({preventScroll:true})
 }
}

function openFollowDialog(triggerEl){
 const creators=DATA.creators||[]
 const dlg=ensureFollowDialog()
 followTrigger=triggerEl||document.activeElement
 const wasInDrawer=narrow.matches&&document.body.classList.contains('hasNav')
 if(wasInDrawer)drawer(false)
 const spot=ART['t2-creator-studio']?`<div class="px-dialog-spot"><img src="${ART['t2-creator-studio']}" width="240" height="135" loading="lazy" decoding="async" alt=""></div>`:''
 const body=creators.map(person=>`<section class="px-creator-group"><h3>${esc(person.name)}</h3><ul>${person.channels.map(ch=>`<li><a class="px-channel-row" data-follow-channel href="${esc(ch.url)}" target="_blank" rel="noopener noreferrer">${brandIcon(ch.platform,16)}<span><strong>${esc(ch.label)}</strong><small>${esc(ch.handle)}</small></span>${icon('external-link',16)}<span class="sr-only">(새 창)</span></a></li>`).join('')}</ul></section>`).join('')
 dlg.innerHTML=`<div class="px-dialog-head">${spot}<button type="button" class="bare px-dialog-close" data-follow-close aria-label="창 닫기">${icon('x',20)}</button><h2 id="followTitle" tabindex="-1">만든 사람</h2><p class="px-dialog-sub">수업과 제작 기록을 나누는 채널입니다.</p></div><div class="px-dialog-body">${body}</div>`
 dlg.showModal()
 dlg.querySelector('#followTitle')?.focus({preventScroll:true})
}

function footerCreators(){
 return `<span class="px-footer-creators">만든 사람 박준효 · 찰떡쌤 · <button type="button" class="textlink px-inline-btn" data-open-follow>채널 보기</button></span>`
}

function renderFollowCompleteCard(){
 if(!followStore.canShowCompleteCard())return ''
 followStore.markShown()
 const spot=ART['t2-quiz-complete']?`<img class="px-spot-inline" src="${ART['t2-quiz-complete']}" width="160" height="90" loading="lazy" decoding="async" alt="">`:''
 return `<section class="px-follow-inline" aria-label="만든 사람 채널 안내">${spot}<div><h3>학습을 마쳤습니다</h3><p>새 수업 자료와 제작 소식을 박준효 · 찰떡쌤 채널에서 살펴볼 수 있습니다.</p><div class="px-follow-inline-actions"><button type="button" class="px-btn-secondary" data-open-follow>채널 보기</button><button type="button" class="textlink px-inline-btn" data-follow-optout>다시 보지 않기</button></div></div></section>`
}

window.PX_FOLLOW={open:openFollowDialog,close:closeFollowDialog,completeCard:renderFollowCompleteCard,store:followStore}
window.addEventListener('px:quiz-complete',e=>{
 const target=e.detail?.target
 if(!target||target.querySelector('.px-follow-inline'))return
 const html=renderFollowCompleteCard()
 if(html)target.insertAdjacentHTML('beforeend',html)
})
