'use strict'
const fieldList=()=>groups.slice(0,-1).map(([t,a])=>link('topic/'+cats[a].id,groupIcon(cats[a])+t)).join('')
const TERM_LEVELS=['','교양','심화','실무','핵심','필수']
const ERA_NAMES={legacy:'레거시',core:'기본',trend:'최신'}
const termStars=n=>n?`<span class="vstars" role="img" aria-label="중요도 5점 중 ${n}점, ${TERM_LEVELS[n]}"><span aria-hidden="true">${'★'.repeat(n)}<span>${'☆'.repeat(5-n)}</span></span></span>`:''
const eraTag=e=>e&&e!=='core'&&ERA_NAMES[e]?`<i class="era ${e}">${ERA_NAMES[e]}</i>`:''
const termFull=t=>{const d=window.PX_LEXICON?.[t.term];return d?{...t,meaning:d[0],example:d[1],contrast:d[2],say:d[3],ref:d[4]?[d[4],d[5]]:t.ref,seen:d[6],code:d[7],checked:d[8]}:t}
// 용어 하나를 펼칠 때는 그 분야 파일만 받습니다. 전체가 필요하면 한 파일씩 차례로 받고, 끊기면 한 번 더 시도합니다.
const lexiconPart=i=>loadTwice('scripts/lexicon-'+i+'.js')
const lexiconReady=name=>{
 const at=DATA.termGroups.findIndex(g=>g.name===name)
 return at>=0?lexiconPart(at):DATA.termGroups.reduce((wait,_,i)=>wait.then(()=>lexiconPart(i)),Promise.resolve())
}
let termIconCache=null
const termGroupIcon=name=>(termIconCache||(termIconCache={'바이브코딩·AI':icon('sparkles',20),'프로그래밍 기초':icon('braces',20),'개발 도구·협업':icon('git-branch',20),'프런트엔드':icon('panels-top-left',20),'백엔드·데이터':icon('database',20),'웹·앱 플랫폼':icon('monitor-smartphone',20),'배포·인프라':icon('cloud-upload',20),'그래픽·렌더링':icon('layers',20),'애니메이션·리깅':icon('clapperboard',20),'게임 개발':icon('gamepad-2',20),'기획·디자인':icon('pencil-ruler',20),'학교와 권리':icon('school',20)}))[name]||icon('library-big',20)
const lexiconGroups=()=>DATA.termGroups||[...new Set(DATA.terms.map(t=>t.group))].map(name=>({name,subs:[...new Set(DATA.terms.filter(t=>t.group===name).map(t=>t.sub))]}))
function inlineTerms(o){
 const selected=o.keyTerms||[]
 if(!selected.length)return ''
 return `<div class="definitions"${o.extras?'':' data-rail="핵심 용어"'}><h2>핵심 용어</h2>${selected.map(t=>termLine(t,o.id)).join('')}</div>`
}
function termLine(t,id=''){
 return `<details class="term" data-term="${esc(t.term)}" data-from="${esc(id)}"><summary><b>${esc(t.term)}</b><span>${esc(t.ko)}</span><span class="tmeta">${termStars(t.star)}${eraTag(t.era)}</span><em>${esc(t.short||'')}</em>${icon('chevron-down',16)}</summary>${window.PX_LEXICON?.[t.term]?termBody(t,id):'<div class="termBody" data-pending><p class="fine">설명을 불러오는 중입니다.</p></div>'}</details>`
}
function termBody(raw,id=''){
 const t=termFull(raw),o=t.id?item(t.id):null
 return `<div class="termBody"><p>${esc(t.meaning||t.short||'')}</p>${t.seen?`<p><strong>보는 곳</strong>　${esc(t.seen)}</p>`:''}${t.code?`<pre class="termCode" tabindex="0" aria-label="${esc(t.term)} 코드 예시"><code>${esc(t.code)}</code></pre>`:''}${t.example?`<p><strong>예시</strong>　${esc(t.example)}</p>`:''}${t.contrast?`<p><strong>차이</strong>　${esc(t.contrast)}</p>`:''}${t.say?`<small class="sayLabel">AI에게 이렇게 요청</small><div class="say"><p>“${esc(t.say)}”</p><button aria-label="요청 문장 복사" data-action="copy">${icon('copy',17)}</button></div>`:''}${t.aka?.length?`<p class="aka"><strong>다른 이름</strong>　${t.aka.map(esc).join(' · ')}</p>`:''}${t.checked?`<p class="fine">수치 확인일 ${t.checked}</p>`:''}<div class="termLinks">${atlasLinks(t)}${o&&id!==t.id?textAction('read/'+t.id,o.name):''}${t.ref?`<a target="_blank" rel="noopener noreferrer" href="${esc(t.ref[1])}">원문 ${icon('arrow-up-right',14)}</a>`:''}${o?askChip(o,t.term+'의 뜻을 다른 예로 설명해 주십시오.'):''}</div></div>`
}
document.addEventListener('toggle',e=>{
 const d=e.target
 if(!d.matches?.('details.term')||!d.open)return
 const pending=d.querySelector('.termBody[data-pending]')
 if(!pending)return
 const same=x=>x.term===d.dataset.term,t=item(d.dataset.from)?.keyTerms?.find(same)||DATA.terms.find(same)
 lexiconReady(t?.group).then(()=>{
  if(t&&pending.isConnected)pending.outerHTML=termBody(t,d.dataset.from)
 }).catch(()=>{if(pending.isConnected)pending.innerHTML='<p class="fine">설명을 불러오지 못했습니다. 연결을 확인한 뒤 다시 펼칩니다.</p>'})
},true)
function lexiconSwitch(active){
 const errCount=(DATA.errorIndex||[]).length
 return `<nav class="px-lex-switch" aria-label="사전 전환">${link('lexicon',`${icon('library-big',16)}<span>용어 백과</span><small>${(DATA.terms.length||DATA.termCount).toLocaleString('ko-KR')}</small>`,active==='lexicon'?'is-active':'')}${link('ui',`${icon('panels-top-left',16)}<span>화면 도감</span><small>${DATA.uiCount}</small>`,active==='ui'?'is-active':'')}${link('errors',`${icon('terminal',16)}<span>오류 메시지 사전</span><small>${errCount}</small>`,active==='errors'?'is-active':'')}</nav>`
}
function lexicon(query=''){
 const groups=lexiconGroups(),subs=groups.reduce((n,g)=>n+g.subs.length,0)
 const select=(id,label,options)=>`<select id="${id}" aria-label="${label}">${options.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`
 const star=n=>`<span><b aria-hidden="true">★${n}</b> ${TERM_LEVELS[n]}</span>`
 return pageIntro('용어 백과',`AI에게 정확히 요청하고 결과를 알아보는 데 필요한 용어 ${DATA.terms.length.toLocaleString('ko-KR')}개를 ${groups.length}개 분야, ${subs}개 소분류로 정리했습니다. 영어 원어 옆에 한국어 용어를 적고, 바이브 코딩에서의 중요도를 별 다섯 개로 표시했습니다.`)
 +lexiconSwitch('lexicon')
 +`<div class="dictRow lexTools"><label class="dict">${icon('search')}<input type="search" aria-label="용어 검색" placeholder="예: 리깅, 컴포넌트, API, 충돌" value="${esc(query)}"></label>${select('wordFilter','용어 분야',[['','모든 분야'],...groups.map(g=>[g.name,g.name])])}${select('starFilter','중요도',[['0','모든 중요도'],['5','★5 필수만'],['4','★4 핵심 이상'],['3','★3 실무 이상']])}${select('eraFilter','시대',[['','모든 시대'],['legacy','레거시'],['core','기본'],['trend','최신']])}</div>`
 +`<p class="termLegend">${[5,4,3,2,1].map(star).join('')}<span>${eraTag('legacy')} 예전 방식이지만 오래된 코드에서 만남</span><span>${eraTag('trend')} 최근 몇 년 사이 퍼진 흐름</span></p><div id="dictBody"></div>`
}
function termMap(groups){
 return `<nav class="termMap" aria-label="용어 분야 지도">${groups.map((g,gi)=>{
  const arr=DATA.terms.filter(t=>t.group===g.name)
  return `<div class="termArea"><button type="button" data-jump-term="lx-${gi}">${termGroupIcon(g.name)}<b>${esc(g.name)}</b><small>${arr.length}개</small></button><div>${g.subs.map((s,si)=>`<button type="button" data-jump-term="lx-${gi}-${si}">${esc(s)}<small>${arr.filter(t=>t.sub===s).length}</small></button>`).join('')}</div></div>`
 }).join('')}</nav>`
}
function loadLexicon(){
 const box=$('.dict input'),body=$('#dictBody'),filter=$('#wordFilter'),stars=$('#starFilter'),era=$('#eraFilter')
 const groups=lexiconGroups(),hay=new Map()
 const norm=s=>normalize(s).replace(/-/g,'') // "auto rigging"으로도 "Auto-rigging"을 찾습니다.
 const text=t=>{
  if(!hay.has(t)){const f=termFull(t);hay.set(t,norm([f.term,f.ko,...(f.aka||[]),f.short,f.meaning,f.example,f.contrast,f.say].filter(Boolean).join(' ')))}
  return hay.get(t)
 }
 const order=(a,b)=>(b.star||0)-(a.star||0)||a.term.localeCompare(b.term,'ko')
 // 이름은 괄호 풀이와 "A / B" 묶음을 나눠 봅니다. "훅(기능 연결 함수)"도 "훅"으로 바로 찾습니다.
 const names=t=>[t.term,t.ko,...(t.aka||[])].flatMap(w=>[w,...w.split(/ \/ |[()]/)]).map(norm).filter(Boolean)
 const rows=list=>list.map(t=>termLine(t)).join('')
 // 이름과 한 줄 뜻으로 먼저 찾습니다. 검색을 시작하면 설명을 받아 두었다가 본문까지 넓혀 다시 찾습니다.
 let full=null
 const widen=()=>full=full||lexiconReady().then(()=>{hay.clear();if(box.isConnected&&box.value.trim())draw(true)}).catch(()=>{full=null})
 const draw=(keep=false)=>{
  const q=norm(box.value),min=Number(stars.value)||0,narrowed=!!(q||filter.value||min||era.value)
  const terms=DATA.terms.filter(t=>(!filter.value||filter.value===t.group)&&(!min||t.star>=min)&&(!era.value||t.era===era.value)&&(!q||text(t).includes(q)))
  // 입력한 말이 이름 그대로인 용어를 맨 앞에 두고 펼칩니다. "Commit"을 별칭으로 가진 다른 용어가 있어도 Commit이 열립니다.
  const typed=box.value.trim(),same=q?terms.filter(t=>t.term.toLowerCase()===typed.toLowerCase()):[],own=same.find(t=>t.term===typed)||(same.length===1?same[0]:null)
  const exact=q?terms.filter(t=>names(t).includes(q)).sort((a,b)=>(b===own)-(a===own)||order(a,b)):[]
  // 영어는 단어 첫머리만 맞춥니다. "ik"가 "API Key"에 걸리지 않습니다. 용어 이름이 별칭보다 앞에 옵니다.
  const word=box.value.trim().toLowerCase().replace(/-/g,' '),hit=w=>/[가-힣]/.test(q)?norm(w).includes(q):(' '+w.toLowerCase()).split(/[^a-z0-9+#@.]+(?=\S)/).some((_,i,a)=>a.slice(i).join(' ').startsWith(word))
  const near=q?terms.filter(t=>!exact.includes(t)&&[t.term,t.ko,...(t.aka||[])].some(hit)).sort((a,b)=>(hit(b.term)||hit(b.ko))-(hit(a.term)||hit(a.ko))||order(a,b)):[]
  const lead=[...exact,...near].slice(0,Math.max(8,exact.length))
  let html=`<p class="fine" role="status">${terms.length?(narrowed?terms.length.toLocaleString('ko-KR')+'개 용어를 찾았습니다.':'전체 '+terms.length.toLocaleString('ko-KR')+'개 용어'):'일치하는 용어가 없습니다. 다른 단어로 검색하거나 조건을 바꿀 수 있습니다.'}</p>`
  if(!terms.length&&ART['t2-empty-search'])html+=`<img class="px-empty-spot" src="${ART['t2-empty-search']}" width="200" height="113" loading="lazy" decoding="async" alt="">`
  if(!narrowed)html+=termMap(groups)
  if(lead.length)html+=`<section class="section termExact">${subTitle('바로 찾은 용어')}${rows(lead)}</section>`
  html+=groups.map((g,gi)=>{
   const inGroup=terms.filter(t=>t.group===g.name&&!lead.includes(t))
   if(!inGroup.length)return ''
   const must=inGroup.filter(t=>t.star===5).length,core=inGroup.filter(t=>t.star===4).length
   return `<section class="section termGroup" id="lx-${gi}">${subTitle(termGroupIcon(g.name)+esc(g.name),`<small>${inGroup.length}개 · 필수 ${must} · 핵심 ${core}</small>`)}${g.subs.map((s,si)=>{
    const arr=inGroup.filter(t=>t.sub===s).sort(order)
    if(!arr.length)return ''
    const top=narrowed?arr:arr.slice(0,Math.max(4,arr.filter(t=>t.star>=4).length))
    return `<div class="termSub" id="lx-${gi}-${si}"><h3>${esc(s)} <small>${arr.length}개</small></h3>${rows(top)}${arr.length>top.length?`<details class="moreTerms"><summary>${arr.length-top.length}개 더 보기 ${icon('chevron-down',16)}</summary>${rows(arr.slice(top.length))}</details>`:''}</div>`
   }).join('')}</section>`
  }).join('')
  const opened=new Set([...body.querySelectorAll('details.term[open]')].map(d=>d.dataset.term))
  body.innerHTML=html
  if(keep)body.querySelectorAll('details.term').forEach(d=>{if(opened.has(d.dataset.term))d.open=true})
  const first=own||exact.length===1||lead.length===1?body.querySelector('.termExact details.term'):q&&terms.length===1?body.querySelector('details.term'):null
  if(first)first.open=true
  if(q)widen()
 }
 let timer=0
 box.oninput=()=>{clearTimeout(timer);timer=setTimeout(draw,110)}
 filter.onchange=stars.onchange=era.onchange=()=>draw()
 body.onclick=e=>{
  const b=e.target.closest('[data-jump-term]')
  if(!b)return
  const target=document.getElementById(b.dataset.jumpTerm)
  if(!target)return
  target.scrollIntoView({block:'start'})
  const h=target.querySelector('h2,h3');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
 }
 draw()
}
function studyBlock(o){
 const study=o.caseStudy
 if(!study)return ''
 return `<section class="fieldcase" data-rail="제작 사례"><div>${icon('scan',18)} 제작 중 생기는 문제</div><h2>${esc(study.title)}</h2><p>${esc(study.problem)}</p><details><summary>원인과 확인 방법 ${icon('chevron-down',17)}</summary><p>${esc(study.decision)}</p><div class="checkline">${esc(study.test)}</div>${refsHTML(study.refs)}</details></section>`
}
const observations={
 iso:'세 축이 같은 비율로 줄어드는 등각 투영에서 지붕의 두 모서리가 이루는 각도를 확인합니다.',
 projection:'직교와 원근에서 앞쪽 부두와 뒤쪽 나무의 크기 비율을 비교합니다.',
 topdown:'위에서 본 지도는 길의 연결을, 사선 구도는 건물 높이를 읽는 데 유리합니다.',
 three:'실시간 3D에서 시점을 움직이면 가려진 섬 뒤편도 같은 모델에서 그릴 수 있습니다.',
 blender:'모형을 돌려 배의 뒤쪽과 등대의 지붕을 확인합니다. 내보낸 뒤 누락된 면과 재질을 찾는 과정입니다.',
 glb:'GLB 파일 한 개에 담긴 등대와 배의 모양과 색을 확인합니다. 카메라는 이 뷰어에서 설정합니다.',
 mesh:'실시간 3D에서 면 구조를 켜면 바위와 지붕을 이루는 삼각형이 드러납니다.',
 webgl:'정지 그림과 실시간 3D를 번갈아 실행합니다. 후자만 WebGL 2를 사용합니다.',
 body:'그림의 바깥선과 물체가 돌아가기 시작하는 지점을 비교합니다.',
 joint:'두 추의 위쪽 축은 고정되어 있고, 축에서 추까지의 거리는 이동 중에도 유지됩니다.',
 jump:'발판에서 발이 떨어지는 시점과 착지 위치를 확인합니다. 입력 유예 시간은 이 그림에서 측정할 수 없습니다.',
 phaser:'회전하는 주황색 그림 위에 축과 평행한 Arcade Physics의 판정 영역을 겹쳤습니다.'
}
function sharedNote(o){
 const focus=observations[o.id]||extendedMedia[o.id]?.[1]
 return focus?`<div class="notebox"><b>공유 시연</b><span>${focus}</span></div>`:''
}
function selectRailNodes(el){
 const all=[el,...el.querySelectorAll('[data-rail]')]
 if(all.length<=6)return all
 // ADR-0007 P0-7: data-rail 속성은 readingMemory·빠른 이동용으로 유지하고 우측 목차 표시만 최대 6개로 선별합니다.
 const demote=new Set(['함께 읽기','핵심 용어','추천 순위','대표 사례','실무 판단','함께 쓰는 도구','제작 사례'])
 const picked=[all[0]],rest=[]
 for(let i=1;i<all.length;i++){
  if(demote.has(all[i].dataset.rail))rest.push(all[i])
  else picked.push(all[i])
 }
 const combined=[...picked,...rest]
 if(combined.length<=6)return combined
 // 마지막에 근거와 출처가 있으면 6번째 자리에 고정합니다.
 const refsNode=all.find(n=>n.dataset?.rail==='근거와 출처')
 const head=picked.filter(n=>n!==refsNode).slice(0,refsNode?5:6)
 return refsNode?[...head,refsNode]:head
}
function mountReader(entry){
 const el=main.querySelector('article')
 const nodes=selectRailNodes(el)
 const lateral=document.createElement('aside')
 lateral.className='onpage';lateral.setAttribute('aria-label','본문 탐색')
 lateral.innerHTML=`<strong>이 글에서</strong>${nodes.map((n,i)=>`<button data-section="${i}">${i===0?'개요':n.dataset.rail}</button>`).join('')}<hr><button data-cite>${icon('link',15)} 링크 복사</button>`
 main.append(lateral)
 const jumpTo=i=>{
  const target=nodes[i];if(!target)return
  if(target.tagName==='DETAILS')target.open=true
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'})
 }
 // ADR-0007: 1024-1279px(태블릿 가로)에서 우측 목차가 숨으므로 긴 글 제목 아래 컴팩트 목차 칩 1줄(≤6개)을 제공합니다.
 const actionsEl=el.querySelector('.actions')
 let inlineToc=null
 if(actionsEl&&nodes.length>=4){
  inlineToc=document.createElement('nav')
  inlineToc.className='px-inline-toc'
  inlineToc.setAttribute('aria-label','이 글 바로 가기')
  inlineToc.innerHTML=nodes.slice(1).map((n,i)=>`<button type="button" data-inline-sec="${i+1}">${esc(n.dataset.rail)}</button>`).join('')
  actionsEl.after(inlineToc)
  inlineToc.querySelectorAll('[data-inline-sec]').forEach(b=>{b.onclick=()=>jumpTo(+b.dataset.inlineSec)})
 }
 const buttons=lateral.querySelectorAll('[data-section]')
 let frame=0
 function update(){
  frame=0
  let at=0;nodes.forEach((n,i)=>{if(n.getBoundingClientRect().top<=Math.min(innerHeight*.34,230))at=i})
  buttons.forEach((b,i)=>i===at?b.setAttribute('aria-current','location'):b.removeAttribute('aria-current'))
 }
 const scroll=()=>{if(!frame)frame=requestAnimationFrame(update)}
 window.addEventListener('scroll',scroll,{passive:true});update()
 buttons.forEach((b,i)=>{b.onclick=()=>jumpTo(i)})
 const copy=async()=>{
  try{await navigator.clipboard.writeText(location.href);say(location.protocol==='file:'?'이 기기의 파일 주소를 복사했습니다.':'글 주소를 복사했습니다.')}
  catch{say('주소 표시줄에서 이 글의 링크를 복사할 수 있습니다.')}
 }
 lateral.querySelector('[data-cite]').onclick=copy
 main.querySelector('[data-articlelink]').onclick=copy
 return ()=>{window.removeEventListener('scroll',scroll);cancelAnimationFrame(frame);inlineToc?.remove()}
}
// 절차 글은 순서와 확인 기준을 먼저 보여 주고, 막히는 상황은 증상으로 찾게 합니다.
function howtoBlock(o){
 const h=o.howto
 if(!h)return ''
 if(o.extras&&typeof renderHybridHowto==='function')return renderHybridHowto(o)
 return `<section class="howto" data-rail="하는 순서"><h2>${icon('list-checks',20)} 하는 순서</h2><ol>${h.steps.map(([title,text])=>`<li><h3>${esc(title)}</h3><p>${esc(text)}</p></li>`).join('')}</ol><p class="howdone">${icon('circle-check',20)}<span><b>다 됐는지 확인</b>${esc(h.done)}</span></p></section>${h.traps.length?`<section class="traps" data-rail="막힐 때"><h2>${icon('life-buoy',20)} 막힐 때</h2>${h.traps.map(([title,text])=>`<div><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join('')}</section>`:''}`
}
function stepNav(o){
 const c=cat(o.cat)
 if(!c.steps)return ''
 const list=members(c.id),at=list.findIndex(v=>v.id===o.id),label=v=>c.subs.findIndex(([slug])=>slug===v.slug)+1+'단계 · '+v.sub
 const step=(v,name,css)=>v?link('read/'+v.id,`${css==='prev'?icon('arrow-left',18):''}<span><small>${name} · ${esc(label(v))}</small><b>${esc(v.name)}</b></span>${css==='next'?icon('arrow-right',18):''}`,css):''
 const last=at===list.length-1
 return `<nav class="stepnav" aria-label="순서대로 읽기">${step(list[at-1],'이전','prev')}${last?link('topic/deploy',`<span><small>마친 뒤</small><b>배포와 호스팅</b></span>${icon('arrow-right',18)}`,'next'):step(list[at+1],'다음','next')}</nav>`
}
function loadError(missing){
 return `<div class="empty"><h1>${missing?'해당 항목을 찾을 수 없습니다.':'자료를 불러오지 못했습니다.'}</h1><p>${missing?'검색에서 도구 이름이나 비슷한 표현을 찾을 수 있습니다.':'네트워크 상태와 압축 해제한 폴더의 파일을 확인합니다.'}</p><div class="recovery">${textAction('contents','전체 목차')}<button class="soft" data-action="search">검색</button>${missing?'':'<button class="soft" data-retry>다시 시도</button>'}</div></div>`
}
