'use strict'
const routeChoices={
 deploy:[0,7,8,9,24,31,25,26,45,46,51],engine:[1,2,14,15,16,13,35,17,18,28,42,19,38,39,43,40,41],
 platform:[3,29,10,11,12,47,48,49],frontend:[4,33,20,44],backend:[5,34,21,6,22,23,30,27,32,50],art:[36,37]
}
const rankLabel=(rows,i)=>{
 const first=rows.findIndex(row=>row[2]===rows[i][2])
 const tie=rows[first+1]?.[2]===rows[i][2]
 return (tie?'공동 ':'')+(first+1)+'위'
}
const labels=['','단독 사용 비추천','조건 변경 필요','추가 작업 필요','적합','우선 추천']
const starRow=n=>`<span class="vstars" role="img" aria-label="5점 중 ${n}점, ${labels[n]}"><span aria-hidden="true">${'★'.repeat(n)}<span>${'☆'.repeat(5-n)}</span></span></span>`
const rankIndex=(k)=>Number.isInteger(+k)&&CHOICES[+k]?+k:0
const present=(id,context)=>DATA.choices.map(([,question,,rows],index)=>({question,index,rows,order:rows.findIndex(t=>t[0]===id)})).filter(d=>d.order>=0&&(context==null||context===d.index))
function scoreHelp(){
 return `<details class="criteria"><summary>별점과 순위의 기준 ${icon('chevron-down',15)}</summary><p>별점은 이 과제에 맞는 정도입니다. 기능이 맞는지, 기존 작업을 살릴 수 있는지, 운영과 기기 점검이 얼마나 늘어나는지 순서대로 봅니다. 같은 별점은 공동 순위입니다. 사용률이나 속도 측정값과 구분합니다. 2026년 12월 21일 기준이며, 학기 시작 전에는 각 글의 공식 자료에서 한도를 다시 확인합니다.</p><ol>${[5,4,3,2,1].map(n=>`<li>${starRow(n)} ${labels[n]}</li>`).join('')}</ol><p>분과 검토용 편집 평가 · 2026.12.21</p></details>`
}
function cardsForRank(idx,limit=3){
 const [,question,rule,rows,group]=CHOICES[idx]
 const heading=location.hash.startsWith('#recommend')?'h2':'h3'
 const rowsHTML=(start,end)=>rows.slice(start,end).map(([id,why,stars],j)=>{
  const o=item(id),i=start+j
  return `<li class="rankline"><a href="#read/${id}" data-ctx="${idx}"><em title="${rankLabel(rows,i)}" aria-label="${rankLabel(rows,i)}">${rows.findIndex(row=>row[2]===stars)+1}</em><div><b>${esc(o.name)}</b>${starRow(stars)}<small>${esc(why)}</small></div>${icon('chevron-right',17)}</a></li>`
 }).join('')
 return `<div class="ranking"><div class="qtext"><${heading}>${esc(question)}</${heading}><p>${esc(rule)}</p>${textAction('compare/'+group+'/'+rows[0][0]+'/'+rows[1][0],'상위 두 후보 비교')}${scoreHelp()}</div><div><ol>${rowsHTML(0,limit)}</ol>${rows.length>limit?`<details class="otherRanks"><summary>나머지 ${rows.length-limit}개와 이유 보기 ${icon('chevron-down',16)}</summary><ol start="${limit+1}">${rowsHTML(limit)}</ol></details>`:''}</div></div>`
}
function ranked(idx=0,subset){
 const list=subset||[0,1,2,3,4,5,6]
 const quick=subset&&list.length>5&&location.hash.startsWith('#topic/')?[...list.slice(0,4),list.indexOf(idx)>4?idx:list[4]]:list
 return `<div class="rank" data-group="${list.join(',')}" data-selected="${idx}"><div class="tabs chooseTabs" aria-label="추천 조건">${quick.map(i=>`<button data-rank="${i}" aria-pressed="${i===idx}">${esc(({0:'공개 저장소',3:'설치 없이 촬영',12:'화면 통일',13:'대형 3D',15:'2D 충돌',16:'3D 충돌'})[i]||CHOICES[i][0])}</button>`).join('')}</div>${cardsForRank(idx,location.hash.startsWith('#recommend')?100:3)}</div>`
}
function decisionPage(key){
 const idx=rankIndex(key)
 const [area,related]=Object.entries(routeChoices).find(([,t])=>t.includes(idx))
 const areaMenu=Object.entries(routeChoices).map(([k,group])=>`<option value="${group[0]}" ${k===area?'selected':''}>${cat(k).name} (${group.length})</option>`).join('')
 const menu=related.map(n=>`<option value="${n}" ${n===idx?'selected':''}>${esc(CHOICES[n][0])} · ${esc(CHOICES[n][1])}</option>`).join('')
 return pageIntro('상황별 추천','분야와 제작 상황을 고르면 적합한 도구와 선택 이유를 비교할 수 있습니다.')+`<div class="pickerPair"><label class="situation">분야<select id="area">${areaMenu}</select></label><label class="situation">제작 상황<select id="scenario">${menu}</select></label></div>${ranked(idx,related)}${adoption()}${survey()}`
}
function adoption(){
 return `<details class="essay stats"><summary>${icon('chart-no-axes-combined')}<span>게임 개발자가 사용하는 엔진 · GDC 2026년 11월</span>${icon('chevron-down',18)}</summary><p>GDC 조사에서 개발자의 35%가 Unreal Engine, 28%가 Unity를 사용한다고 답했습니다. 인디 스튜디오에서 Godot을 쓰는 응답자는 11%로 보고됐습니다. 마지막 수치는 스튜디오 유형까지 포함하므로 앞의 두 값과 같은 축에서 순위를 매기지 않습니다.</p><p>교실에서 처음 만드는 작은 게임은 편집과 배포 부담을 먼저 따집니다. 업계에서 널리 쓴다는 사실만으로 첫 도구를 정하기 어렵습니다.</p>${refsHTML([['GDC · 2026년 11월 조사와 대상','https://gdconf.com/state-of-the-game-industry-november-2026/']])}</details>`
}
function contextualRank(o){
 const match=present(o.id)
 if(!match.length)return ''
 const pref=Number(history.state?.context??-1)
 match.sort((a,b)=>(b.index===pref)-(a.index===pref))
 const detail=({question,index,order,rows})=>link('recommend/'+index,`<span><b>${esc(question)}</b><small>${esc(rows[order][1])}</small></span><strong>${rankLabel(rows,order)} ${starRow(rows[order][2])}</strong>${icon('chevron-right',17)}`,'rankReturn')
 return `<section class="ratings" data-rail="추천 순위"><h2>제작 조건별 순위</h2>${detail(match[0])}${match.length>1?`<details><summary>다른 조건 ${match.length-1}개 ${icon('chevron-down',16)}</summary>${match.slice(1).map(detail).join('')}</details>`:''}${scoreHelp()}</section>`
}
function familyNote(x,y){
 const relevant=present(x.id).filter(d=>d.rows.some(a=>a[0]===y.id))
 if(!relevant.length)return ''
 return `<section class="conditionCompare"><h3>상황별 선택</h3>${relevant.map(({question,index,rows})=>`<div>${link('recommend/'+index,esc(question)+icon('chevron-right',15),'when')}<div class="duo">${[x,y].map(o=>{const j=rows.findIndex(a=>a[0]===o.id);return `<div><strong>${rankLabel(rows,j)} · ${esc(o.name)}</strong> ${starRow(rows[j][2])}<p>${esc(rows[j][1])}</p></div>`}).join('')}</div></div>`).join('')}${scoreHelp()}</section>`
}
const introCards=[['topic/basics','list-checks','바이브 코딩 6단계','만들 것 정하기부터 공개 전 점검까지'],['recommend/0','list-ordered','도구 고르기','제작 목적에 따른 순위'],['lexicon','library-big','용어 백과','뜻과 예시, 헷갈리는 차이']]
function startLinks(){
 return `<div class="starts">${introCards.map(([path,i,title,sub])=>link(path,icon(i,23)+`<span><b>${title}</b><small>${sub}</small></span>`+icon('chevron-right',16))).join('')}</div>`
}
function taskRoute(c,group){
 const groups=routeChoices[c.id]
 if(!groups||group)return ''
 return `<section class="shelf">${subTitle('어떤 상황입니까?',textAction('recommend/'+groups[0],'전체 '+groups.length+'개 상황'))}${ranked(groups[0],groups)}</section>`
}
function promptCard(o){
 const example=o.practice?.prompt||o.prompt||o.project?.prompt
 if(!example)return ''
 return `<details class="essay tryWords" data-rail="요청 예시"><summary>${icon('copy',18)}<span>AI에 전달할 문장</span>${icon('chevron-down',17)}</summary><div class="say"><p>“${esc(example)}”</p><button aria-label="예문 복사" data-action="copy">${icon('copy',17)}</button></div>${o.practice?`<p><b>확인할 점</b>　${esc(o.practice.check)}</p>`:''}${askChip(o,'이 예문에서 빠뜨리기 쉬운 조건은 무엇입니까?')}</details>`
}
function exampleBlock(o){
 const p=o.project,d=o.practice
 return (p?`<details class="essay project" data-rail="대표 사례"><summary>${icon('notebook-tabs',19)}<span>${esc(p.title)} <small>${esc(p.kind)}</small></span>${icon('chevron-down',16)}</summary><div class="essaybody"><section><h3>관찰할 부분</h3><p>${esc(p.observe)}</p></section><section><h3>다른 도구와의 차이</h3><p>${esc(p.versus)}</p></section>${refsHTML([[p.title+' · 근거 확인',p.url]])}</div></details>`:'')+(d?`<details class="essay" data-rail="실무 판단"><summary>${icon('layers',18)}<span>${esc(d.question)}</span>${icon('chevron-down',17)}</summary><div class="essaybody"><p>${esc(d.answer)}</p>${refsHTML([d.ref])}</div></details>`:'')
}
document.addEventListener('change',e=>{if(e.target.id==='scenario'||e.target.id==='area')location.hash='recommend/'+e.target.value})


function wordInLead(sentence,word){
 const a=word.toLowerCase(),s=sentence.toLowerCase()
 if(!/[a-z]/.test(a))return s.includes(a)
 const k=s.indexOf(a)
 return k>=0&&!/[a-z]/.test(s.charAt(k-1)+s.charAt(k+a.length))
}
function shortTerms(o){
 const found=DATA.terms.filter(t=>(t.star||3)>=3&&[t.term,...t.aka].some(a=>a&&a.length>1&&a.length<32&&wordInLead(o.lead,a))&&t.term.toLowerCase()!==o.name.toLowerCase()).sort((a,b)=>(b.id===o.id)-(a.id===o.id)||(b.star||0)-(a.star||0)).slice(0,2)
 const explicit={
  githubpages:['정적 사이트','요청을 받을 때마다 새로 만들지 않고, 준비해 둔 웹 파일을 그대로 보냅니다.'],
  tauri:['WebView','앱의 창 안에서 웹 화면을 보여 주는 운영체제의 기능입니다.'],
  flutter:['프레임워크','화면과 입력을 매번 처음부터 만들지 않도록 기본 구조와 부품을 제공합니다.'],
  unity:['컴포넌트','물체에 붙여 쓰는 기능입니다. 같은 상자에 충돌을 감지하는 기능과 소리를 내는 기능을 따로 붙입니다.'],
  reactnative:['네이티브 화면','운영체제가 제공하는 목록, 버튼과 입력 칸으로 만든 화면입니다.'],
  rapier:['강체','부딪혀도 모양과 크기가 바뀌지 않는 것으로 계산하는 물체입니다.'],
  pwa:['설치와 오프라인 사용','아이콘을 추가해도 모든 화면이 저장되지는 않습니다. 연결이 끊겼을 때 열 자료를 정해야 합니다.'],
  baas:['백엔드','화면 뒤에서 사용자와 기록을 확인하고, 누가 어떤 자료를 읽을 수 있는지 결정합니다.'],
  webgl:['GPU','여러 점과 색을 동시에 계산해 화면을 그리는 장치입니다.'],
  r2:['객체 저장소','문서의 행 대신 그림이나 모형 같은 파일을 이름표와 함께 보관합니다.'],
  cloudflareworkers:['엣지','이용자와 가까운 여러 지역에서 요청을 처리하는 방식입니다.'],
  workersstatic:['정적 파일','만들어 둔 그림과 웹 문서입니다. 점수 집계처럼 요청마다 새로 계산할 부분은 함수가 맡습니다.'],
  game:['게임 루프','입력, 계산, 그리기를 반복해 움직임을 만듭니다.']
 }
 const pairs=explicit[o.id]?[explicit[o.id]]:found.map(t=>[t.term,t.short||termFull(t).meaning])
 if(!pairs.length)return ''
 return `<div class="nearby">${pairs.map(([title,text])=>`<details><summary>${icon('book-open',15)}${esc(title)} 풀이${icon('chevron-down',14)}</summary><p>${esc(text)}</p></details>`).join('')}</div>`
}
function showcase(){
 const areas=[
  ['게임 장르',genreItems.map(o=>[o.id,o.id,o.name])],
  ['2D 조작과 물리 계산',[['excalibur','excalibur','충돌이 시작되는 순간'],['konva','konva','책상 배치 바꾸기'],['pixi','pixi','위성 개수 바꾸기'],['arcade','arcade','회전하는 그림과 충돌 범위'],['matter','matter','상자 넘어뜨리기'],['box2d','planck','두 진자의 주기']]],
  ['3D 장면',[['station','station','정차와 통과'],['rapier','rapier','블록의 연쇄 충돌'],['babylon','babylon','두 축이 함께 도는 원리'],['projection','coast','직교와 원근 비교']]],
  ['움직임과 깊이',[['parallax','parallax','배경의 거리'],['easing','easing','속도 곡선']]]
 ]
 return pageIntro('시연 모아 보기','장면을 선택하고 재생하거나 시간 막대를 옮겨 차이를 확인합니다.')+areas.map(([label,list])=>`<section class="section">${subTitle(label)}<div class="demoGrid">${list.map(([id,img,name])=>{const o=item(id);return link('read/'+id,`<img width="580" height="300" loading="lazy" src="images/${img}.webp" alt=""><b>${esc(name)}</b><small>${esc(o.en||o.name)}</small>${o.obs?`<span class="px-scene-obs">${esc(o.obs)}</span>`:''}`)}).join('')}</div></section>`).join('')+atlasOfConcepts()
}
const publishSteps=[
 ['HTML 폴더','서버 계산 없이 링크로 공유','완성된 폴더를 올립니다. 다른 기기에서 시작 화면과 그림, 소리가 모두 열리는지 확인합니다.','netlify','githubpages'],
 ['점수 제출','서버에서 점수 검증','화면 파일과 전송 경로를 분리합니다. 점수를 두 번 보내도 기록은 하나만 남아야 합니다.','workersstatic','hono'],
 ['큰 3D 파일','가장 큰 파일을 먼저 확인','파일 한 개가 25 MiB를 넘으면 Pages와 Workers 정적 자산에 그대로 올릴 수 없습니다. 모형을 줄이거나 파일 저장소로 분리합니다.','r2','deploy'],
 ['실시간 대전','방의 상태를 유지할 서버','사이트를 닫았다 돌아왔을 때도 현재 차례를 복구해야 합니다. 한 방의 상태를 누가 기록하고 복구할지 정합니다.','colyseus','durableobjects']
]
function deliveryTool(o){
 if(!['githubpages','deploy','workersstatic','r2','netlify','vercel','itch','firebasehosting'].includes(o.id))return ''
 return `<section class="publish fieldcase" data-rail="배포 방식"><h2>무엇을 올립니까?</h2><div class="tabs">${publishSteps.map(([label],i)=>`<button data-mode-pick="${i}">${label}</button>`).join('')}</div><div class="routeAnswer" aria-live="polite"></div></section>`
}
function mountDelivery(){
 const host=main.querySelector('.publish:not(.appGuide)')
 if(!host)return
 const buttons=[...host.querySelectorAll('[data-mode-pick]')]
 const select=i=>{
  const [,title,reason,a,b]=publishSteps[i]
  buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
  host.querySelector('.routeAnswer').innerHTML=`<h3>${title}</h3><p>${reason}</p><div>${textAction('recommend/'+[7,8,8,23][i],['폴더 게시 방식 비교','점수 처리 방식 비교','웹과 서버 구성 비교','방 관리 방식 비교'][i])+[a,b].filter(id=>location.hash!=='#read/'+id).map(id=>textAction('read/'+id,item(id).name)).join('')}</div>${i===2?refsHTML([['Pages 파일 한도','https://developers.cloudflare.com/pages/platform/limits/'],['Workers 정적 자산 한도','https://developers.cloudflare.com/workers/platform/limits/']]):''}`
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>select(i))
 select(location.hash==='#read/r2'?2:0)
}


// 문장을 외우지 않아도 조건을 찾을 수 있게 같은 뜻의 표현을 색인합니다.
const situationsByWord={
 0:'깃허브에 올리기|깃허브 페이지|github pages|링크 공유|URL 배포',
 7:'폴더 올리기|파일만 있어요|저장소 없이|HTML 올리기|폴더 배포',
 8:'점수 전송|서버 붙이기|점수 검증|웹과 서버',
 9:'작품 전시|게임 전시|웹에서 플레이',
 10:'앱 만들기|모바일 게임|아이폰 안드로이드',
 11:'설치 파일|exe 만들기|PC 앱|데스크탑 앱|윈도우 앱|데스크톱 앱',
 12:'화면이 달라요|PC마다 다름|브라우저 차이',
 14:'모형 돌리기|3D 보기|입체 모형',
 15:'회전 충돌|상자가 넘어져요',
 17:'선택지|여러 결말|대화 게임',
 19:'자리 바꾸기|배치도|자리배치',
 22:'인터넷 끊김|오프라인 저장|와이파이 끊김',
 23:'멀티 플레이|같이 하기|실시간 게임',
 27:'내 기록|이어 하기|게임 저장',
 28:'노코드|블록 코딩',
 29:'앱으로 바꾸기|앱스토어|기존 웹 앱|웹을 앱으로',
 32:'랭킹|학급 순위|순위표|점수 모으기',
 35:'C# 수업',43:'별자리',47:'아이패드 앱',48:'무설치|설치 없이|공용 태블릿'
}
const findTasks=q=>{
 if(q.length<2)return ''
 const task=CHOICES.findIndex(([label,title],n)=>normalize(label)===q||normalize(title).includes(q)||(situationsByWord[n]||'').split('|').some(w=>w&&(normalize(w)===q||q.length>3&&q.includes(normalize(w))&&normalize(w).length>=3)))
 return task<0?'':link('recommend/'+task,icon('list-ordered')+'<span><strong>'+esc(CHOICES[task][1])+'</strong><small>상황별 추천 · '+CHOICES[task][3].length+'개 후보</small></span>'+icon('chevron-right',16),'foundTask')
}


function referenceSearch(){
 return `<label class="dict sourceSearch">${icon('search')}<input aria-label="출처 검색" type="search" placeholder="도구, 용어, 사이트 이름"></label><div class="matchingSources"></div>`
}
function mountReferences(){
 const input=main.querySelector('.sourceSearch input'),hits=main.querySelector('.matchingSources')
 const entries=Object.entries(PX_REFS).flatMap(([id,refs])=>refs.map(([name,url])=>[id,name,url]))
 for(const t of DATA.terms.map(termFull))if(item(t.id)&&t.ref)entries.push([t.id,t.term+' · '+t.ko+' · '+t.ref[0],t.ref[1]])
 const list=entries.map(([id,name,url])=>[id,name,url,normalize(name+' '+item(id).name+' '+url+' '+(aliases[id]||''))])
 input.oninput=()=>{
  const q=normalize(input.value)
  main.querySelector('#refCategories').hidden=!!q
  if(!q){hits.innerHTML='';return}
  const seen=new Set()
  const matches=list.filter(([,name,url,terms])=>{
   if(!terms.includes(q)||seen.has(url))return false
   seen.add(url);return true
  })
  const row=([id,name,url])=>`<div class="refPair">${refsHTML([[name,url]])}${textAction('read/'+id,item(id).name+' 글')}</div>`
  hits.innerHTML=`<p class="fine" role="status">${matches.length?matches.length+'건':'찾는 원문이 없습니다. 제품명이나 용어를 확인합니다.'}</p>${matches.slice(0,12).map(row).join('')}${matches.length>12?`<details class="essay"><summary>나머지 ${matches.length-12}건 ${icon('chevron-down',16)}</summary>${matches.slice(12).map(row).join('')}</details>`:''}`
 }
}
