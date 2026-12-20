'use strict'
const fieldList=()=>groups.slice(0,-1).map(([t,a])=>link('topic/'+cats[a].id,groupIcon(cats[a])+t)).join('')
const topicsFor=(entry)=>{
 const matches=DATA.terms.filter(t=>t.id===entry.id)
 const context=[entry.lead,entry.fit,entry.risk,entry.essay?.flat().join(' '),entry.caseStudy?.decision].join(' ')
 for(const t of DATA.terms){
  if(matches.includes(t)||t.term.length<2)continue
  if(new RegExp('(^|[^A-Za-z])'+t.term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z])','i').test(context)
    ||(t.ko.length>1&&context.includes(t.ko)))matches.push(t)
 }
 const area={basics:'기획·AI',genre:'게임 규칙',view:'그래픽·3D',engine:'게임 규칙',framework:'게임 규칙',physics:'게임 규칙',mechanics:'게임 규칙',render:'그래픽·3D',assets:'그래픽·3D',motion:'애니메이션',frontend:'웹·앱',platform:'웹·앱',backend:'서버·데이터',deploy:'배포·운영',cloud:'서버·데이터'}
 const weight=t=>(t.id===entry.id?8:0)+(area[entry.cat]===t.group?2:0)+(entry.lead.includes(t.term)?1:0)
 return matches.sort((a,b)=>weight(b)-weight(a)).slice(0,5)
}
function inlineTerms(o){
 const selected=topicsFor(o)
 if(!selected.length)return ''
 return `<div class="definitions" data-rail="핵심 용어"><h2>핵심 용어</h2>${selected.map(t=>termLine(t,o.id)).join('')}</div>`
}
function termLine(t,id){
 return `<details class="term"><summary><b>${esc(t.term)}</b> <span>${esc(t.ko)}</span>${icon('chevron-down',16)}</summary><p>${esc(t.meaning)}</p>${t.example?`<p><strong>예시</strong>　${esc(t.example)}</p><p><strong>차이</strong>　${esc(t.contrast)}</p>`:''}<div>${id===t.id?'':textAction('read/'+t.id,item(t.id).name)}<a target="_blank" rel="noopener noreferrer" href="${esc(t.ref[1])}">원문 ${icon('arrow-up-right',14)}</a>${askChip(item(t.id),t.term+'의 뜻을 다른 예로 설명해 주십시오.')}</div></details>`
}
function lexicon(){
 const facets=[...new Set(DATA.terms.map(t=>t.group))]
 return pageIntro('용어 백과','낯선 용어를 펼치면 실제 예와 헷갈리기 쉬운 차이를 확인할 수 있습니다.')+`<div class="dictRow"><label class="dict">${icon('search')}<input type="search" aria-label="용어 검색" placeholder="예: 충돌, 저장, API"></label><select id="wordFilter" aria-label="용어 분야"><option value="">모든 분야</option>${facets.map(g=>'<option>'+esc(g)+'</option>').join('')}</select></div><div id="dictBody"></div>`
}
function loadLexicon(){
 const box=$('.dict input'),body=$('#dictBody'),filter=$('#wordFilter')
 box.oninput=()=>{
  const q=normalize(box.value)
  const terms=DATA.terms.filter(t=>(!filter.value||filter.value===t.group)&&normalize([t.term,t.ko,...t.aka,t.meaning,t.example,t.contrast].join(' ')).includes(q))
  const facets=[...new Set(terms.map(t=>t.group))]
  body.innerHTML=`<p class="fine" role="status">${terms.length?terms.length+'개 용어':'일치하는 용어가 없습니다. 다른 단어로 검색하거나 분야를 바꿀 수 있습니다.'}</p>`+facets.map(title=>{
   const arr=terms.filter(t=>t.group===title).sort((x,y)=>x.term.localeCompare(y.term,'ko'))
   const top=arr.slice(0,q||filter.value?arr.length:4)
   return `<section class="section">${subTitle(esc(title),'<small>'+arr.length+'개</small>')}${top.map(t=>termLine(t)).join('')}${arr.length>top.length?`<details class="moreTerms"><summary>${arr.length-top.length}개 더 보기 ${icon('chevron-down',16)}</summary>${arr.slice(top.length).map(t=>termLine(t)).join('')}</details>`:''}</section>`
  }).join('')
  if(q&&terms.length===1)body.querySelector('details.term').open=true
 }
 filter.onchange=box.oninput
 box.oninput()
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
function mountReader(entry){
 const el=main.querySelector('article')
 const nodes=[el,...el.querySelectorAll('[data-rail]')]
 const lateral=document.createElement('aside')
 lateral.className='onpage';lateral.setAttribute('aria-label','본문 탐색')
 lateral.innerHTML=`<strong>이 글에서</strong>${nodes.map((n,i)=>`<button data-section="${i}">${i===0?'개요':n.dataset.rail}</button>`).join('')}<hr><button data-cite>${icon('link',15)} 링크 복사</button>`
 main.append(lateral)
 const buttons=lateral.querySelectorAll('[data-section]')
 let frame=0
 function update(){
  frame=0
  let at=0;nodes.forEach((n,i)=>{if(n.getBoundingClientRect().top<=Math.min(innerHeight*.34,230))at=i})
  buttons.forEach((b,i)=>i===at?b.setAttribute('aria-current','location'):b.removeAttribute('aria-current'))
 }
 const scroll=()=>{if(!frame)frame=requestAnimationFrame(update)}
 window.addEventListener('scroll',scroll,{passive:true});update()
 buttons.forEach((b,i)=>b.onclick=()=>{
  const target=nodes[i];if(target.tagName==='DETAILS')target.open=true
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'})
 })
 const copy=async()=>{
  try{await navigator.clipboard.writeText(location.href);say(location.protocol==='file:'?'이 기기의 파일 주소를 복사했습니다.':'글 주소를 복사했습니다.')}
  catch{say('주소 표시줄에서 이 글의 링크를 복사할 수 있습니다.')}
 }
 lateral.querySelector('[data-cite]').onclick=copy
 main.querySelector('[data-articlelink]').onclick=copy
 return ()=>{window.removeEventListener('scroll',scroll);cancelAnimationFrame(frame)}
}
function loadError(missing){
 return `<div class="empty"><h1>${missing?'해당 항목을 찾을 수 없습니다.':'자료를 불러오지 못했습니다.'}</h1><p>${missing?'검색에서 도구 이름이나 비슷한 표현을 찾을 수 있습니다.':'네트워크 상태와 압축 해제한 폴더의 파일을 확인합니다.'}</p><div class="recovery">${textAction('contents','전체 목차')}<button class="soft" data-action="search">검색</button>${missing?'':'<button class="soft" data-retry>다시 시도</button>'}</div></div>`
}
