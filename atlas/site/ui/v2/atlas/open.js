'use strict'
// 화면 도감으로 들어가는 길입니다. 도감 파일은 #ui를 처음 열 때만 받습니다.
let atlasAsk=''
const atlasList=key=>{const v=readStore(key,[]);return Array.isArray(v)?v.filter(x=>x&&/^[a-z0-9-]+$/.test(x.id||'')&&typeof x.ko==='string'):[]}
const atlasCount=()=>{const n=$('#count');if(n)n.textContent=saved.size+atlasList('uiSaved').length}
const atlasEnv={icon,link,say,readStore,saveStore,termLine,terms:()=>DATA.terms,lexiconSwitch:k=>lexiconSwitch(k),syncCount:atlasCount,
 ask(){const q=atlasAsk;atlasAsk='';return q}}
// 주소가 없는 용어면 true를 돌려줍니다. 받지 못하면 던져서 다시 시도 화면을 보입니다.
async function atlasReady(route){
 await Promise.all([PX_LOAD.style('styles/ui-atlas.css'),loadTwice('scripts/ui-index.js'),loadTwice('scripts/ui-atlas.js')])
 PX_UI.env=atlasEnv;PX_UI.ready()
 if(PX_UI.missing(route))return true
 await Promise.all([route[0]==='all'?termsReady():null,...PX_UI.need(route).map(n=>loadTwice('scripts/ui-'+n+'.js'))])
 PX_UI.flush()
 return false
}
// 백과 용어 하나에 도감 그림이 여럿일 수 있습니다(바텀 시트와 사이드 시트).
const atlasLinks=t=>(t?.ui||[]).map(([id,ko])=>textAction('ui/'+id,`${esc(ko)} 그림으로 보기`)).join('')
const atlasSaved=()=>{
 const list=atlasList('uiSaved').reverse()
 return list.length?`<h2 class="px-ui-kept">화면 도감에서 보관한 용어</h2><div class="px-ui-keeps">${list.map(x=>`<span>${link('ui/'+x.id,icon('panels-top-left',17)+`<b>${esc(x.ko)}</b>`)}<button type="button" data-ui-drop="${x.id}" aria-label="보관 해제 · ${esc(x.ko)}">${icon('x',16)}</button></span>`).join('')}</div>`:''
}
document.addEventListener('click',e=>{
 const drop=e.target.closest('[data-ui-drop]'),ask=e.target.closest('[data-ui-ask]')
 if(ask)atlasAsk=ask.dataset.uiAsk
 if(!drop)return
 saveStore('uiSaved',atlasList('uiSaved').filter(x=>x.id!==drop.dataset.uiDrop));atlasCount()
 main.innerHTML=breadcrumbHTML('saved')+savedPage();main.focus({preventScroll:true});say('보관함에서 제거했습니다.')
})
