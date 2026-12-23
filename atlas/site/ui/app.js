'use strict'
const shell={scenes:'시연 모아 보기',home:'가이드 홈',contents:'전체 목차',paths:'목표별 읽기 순서',saved:'보관함',compare:'도구 비교',sources:'자료와 출처',lexicon:'용어 백과',errors:'오류 메시지 사전',ui:'화면 도감',recommend:'상황별 추천',mypage:'마이페이지',community:'커뮤니티'}
const narrow=matchMedia('(max-width: 1023px)')
let pathNow='',clean,previousFocus,toastTimer,lastQuery='',entryKey='',navPos=0,sequence=0
const navClosed=new Set((()=>{const v=readStore('navClosed',[]);return Array.isArray(v)?v:[]})())
const nav=$('#nav'),main=$('#main'),bar=$('#bar'),modal=$('#find')
function side(key,c,o,sub){
 const entry=(to,i,title,active,badge='')=>`<a href="#${to}" ${active?'aria-current="page"':''}>${icon(i,18)}<span>${title}</span>${badge}</a>`
 const navSection=(gid,title,body)=>{const open=!navClosed.has(gid);return `<section class="px-nav-group"><button type="button" class="px-nav-group-btn" aria-expanded="${open}" aria-controls="nav-grp-${gid}" data-nav-group="${gid}"><span>${title}</span>${icon('chevron-down',16)}</button><div id="nav-grp-${gid}" class="px-nav-items"${open?'':' hidden'}>${body}</div></section>`}
 // 고르는 데 쓰는 화면은 따로 모으지 않고, 그 일이 필요한 묶음 안에 둡니다.
 const extra={
  make:{after:entry('paths','route','목표별 읽기 순서',key==='paths')},
  tools:{before:entry('recommend','list-ordered','상황별 추천',key==='recommend')+entry('compare','columns-2','도구 비교',key==='compare')}
 }
 nav.innerHTML=`<div class="brand"><a href="#/" data-home>${mark}<span><b>Play-X Studio</b><small>School-X</small></span></a><button class="px-nav-close" aria-label="목차 닫기" aria-controls="nav" aria-expanded="true" data-action="menu">${icon('panel-left',20)}${icon('x',20)}</button></div><nav aria-label="분야 탐색" class="navlinks"><div class="primary">${entry('home','house','가이드 홈',key==='home')}</div>${groups.slice(0,-1).map(([name,a,b,gid])=>navSection(gid,name,(extra[gid]?.before||'')+cats.slice(a,b).map(d=>{
  const active=c?.id===d.id
  return `<a href="#topic/${d.id}" ${active?'aria-current="page"':''}>${groupIcon(d)}<span>${d.name}</span></a>${active?`<div class="subnav${d.steps?' is-steps':''}">${allSubs(d.id).map((t,i)=>link(route(d,i),(d.steps?`<i>${i+1}</i>`:'')+`<span>${t}</span>`,t===o?.sub||sub===i+1?'current':'')).join('')}</div>`:''}`
 }).join('')+(extra[gid]?.after||''))).join('')}${navSection('shelf','자료실',entry('lexicon','library-big','용어 백과',key==='lexicon'||key==='errors'||key==='ui')+entry('scenes','circle-play','시연 모아 보기',key==='scenes')+entry('saved','bookmark','보관함',key==='saved','<em id="count">'+savedTotal()+'</em>'))}</nav><div class="px-side-foot"><a href="#community" class="px-side-creators"${key==='community'?' aria-current="page"':''}>${icon('message-square',18)}<span>커뮤니티</span></a><a href="#contents" class="px-side-creators px-side-contents">${icon('list-tree',18)}<span>전체 목차</span></a><button type="button" class="px-side-creators px-side-level" data-level-reset>${icon('sliders-horizontal',18)}<span>수준: 전문가</span></button><button type="button" class="px-side-creators" data-pet-call${chatStore.settings.petHidden?'':' hidden'}>${icon('cat',18)}<span>바이브냥 부르기</span></button><button type="button" class="px-side-creators" data-open-follow>${icon('users',18)}<span>만든 사람</span></button></div>`
 const sc=nav.querySelector('nav');sc.scrollTop=navPos
 const current=sc.querySelector('a[aria-current]')
 if(current){const rect=current.getBoundingClientRect();if(rect.bottom>sc.getBoundingClientRect().bottom||rect.top<sc.getBoundingClientRect().top)sc.scrollTop+=rect.top-sc.getBoundingClientRect().top-85}
 bar.innerHTML=`<button class="bare" data-action="menu" aria-label="목차 열기" aria-controls="nav" aria-expanded="false">${icon('panel-left',20)}</button><div class="crumb">${link('home',`${markSmall}<span class="px-brand-full">Play-X Studio</span><span class="px-brand-short" aria-hidden="true">Play-X</span>`,'smallbrand')}</div>${levelSwitcherHTML()}<button class="searchbtn" aria-label="가이드북 검색" aria-haspopup="dialog" data-action="search" aria-keyshortcuts="Control+K Meta+K">${icon('search',16)}<span>개념과 도구 검색</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button><button class="bare mapBtn" data-map aria-label="빠른 이동과 최근 글">${icon('list-tree',20)}</button>${typeof pxAccount==='object'?pxAccount.userMenuHTML():''}`
}
function article(o){
 const e=o.essay,group=cat(o.cat),next=o.next.map(item)
 const pair=PAIRS.findIndex(([,ids])=>ids.includes(o.id))
 const hasHybrid=!!(o.extras&&typeof renderHybridTop==='function')
 const effKind=hasHybrid?resolveArticleKind(o):''
 const isConceptFirst=hasHybrid&&effKind==='concept'
 const media=o.id==='vibe'?'':conceptIds.includes(o.id)?window.PX_CONCEPTS?.html(o.id)||visualFallback(o):nativeStage(o)|| (o.id==='serverapi'?flow():galleries[o.id]?galleryHTML(o.id):o.id==='station'?trainHTML():stageHTML(o))
 const mediaBlock=media&&!['tauri','flutter','deploy'].includes(o.id)?`<div data-rail="시각 자료">${media}${sharedNote(o)}</div>`:''
 const hybridTop=hasHybrid?renderHybridTop(o):''
 const hybridPanels=hasHybrid?renderHybridPanels(o):''
 const observeBlock=hasHybrid&&typeof renderObservePanel==='function'?renderObservePanel(o):''
 const standaloneExtras=hasHybrid&&!o.howto&&typeof renderHybridStandalone==='function'?renderHybridStandalone(o):''
 const hideTwopoints=hasHybrid&&(group?.steps||o.extras.hideTwopoints)
 const hybridPromptHide=hasHybrid&&((o.extras.clinic&&(o.extras.clinic.mode||'request')==='request')||o.extras.builder)
 return `<article${hasHybrid?` class="px-hybrid-article px-kind-${esc(effKind)}"`:''}>
 
 ${pageIntro(o.name,o.lead)}${shortTerms(o)}
 <div class="actions">${e?`<button data-action="deepen" class="soft bright">${icon('book-open-text',17)}심화 읽기</button>`:''}${pair<0?'':link('compare/'+pair+'/'+o.id,icon('columns-2',17)+'비교하기','soft')}${bookmark(o.id,true)}${askChip(o)}<button class="soft copyurl" aria-label="글 주소 복사" data-articlelink>${icon("link",17)}</button></div>
 ${o.archived?'<p class="warning">지원 종료 · 신규 사용 비추천</p>':''}
 ${hybridTop}
 ${isConceptFirst?mediaBlock+observeBlock+hybridPanels:hybridPanels+mediaBlock+observeBlock}
 ${!hasHybrid&&o.id==='vibe'?lessonBlock():''}${appDelivery(o)}${deliveryTool(o)}${o.id==='introgenre'?`<div class="genrestrip">${genreItems.map(v=>link('read/'+v.id,image(v.id)+v.name)).join('')}</div>${textAction('topic/design/genres','장르별 장면')}`:''}
 <div class="prose">${howtoBlock(o)}${hideTwopoints?'':`<div class="twopoints${hasHybrid?' px-twopoints':''}" data-rail="적용과 제약"><div><h2>${icon('circle-check',19)} ${o.en?'장면 해설':pair>=0?'선택 기준':'적용 사례'}</h2><p>${esc(o.fit)}</p></div><div><h2>${icon('info',19)} ${o.en?'설계할 때 주의점':'제약과 주의점'}</h2><p>${esc(o.risk)}</p></div></div>`}${standaloneExtras}
 ${galleries[o.id]?link('read/station',image('arrival')+'<span><b>열차의 정차 판정</b><small>같은 GLB로 검토하는 이동과 감지 조건</small></span>'+icon('arrow-right',18),'casejump'):''}
 ${['tauri','flutter','deploy'].includes(o.id)?`<details class="essay" data-rail="구성도"><summary>${icon('layers',18)}<span>${structures[o.id][0]}</span>${icon('chevron-down',16)}</summary>${media}</details>`:''}${connections(o)}${contextualRank(o)}${exampleBlock(o)}${hybridPromptHide?'':hasHybrid&&typeof renderHybridPrompt==='function'?renderHybridPrompt(o):promptCard(o)}${inlineTerms(o)}${studyBlock(o)}${e?`<details class="essay"${hasHybrid&&!hybridPromptHide?'':' data-rail="심화 읽기"'} id="deeper"><summary>${icon('book-open-text',21)} <span>${esc(e.length===1?'심화 · '+e[0][0]:e[0][0])}${e.length>1?' 외 '+(e.length-1)+'개 항목':''}</span>${icon('chevron-down',18)}</summary><div class="essaybody">${e.map(([title,p],i)=>`<section id="section${i}"><h3>${esc(title)}</h3><p>${rich(p)}</p></section>`).join('')}</div></details>`:''}
 ${stepNav(o)}<section class="section"${hasHybrid?'':' data-rail="함께 읽기"'}>${subTitle(o.id==='station'?'엔진별 구현 방식':'함께 읽기')}<div class="related">${next.map(v=>link('read/'+v.id,groupIcon(cat(v.cat))+esc(v.name)+icon('chevron-right',16))).join('')}</div></section>
 <details data-rail="근거와 출처" class="essay resources"><summary>${icon('book-open',20)}<span>근거와 참고 자료 · ${o.refs.length}</span>${icon('chevron-down',17)}</summary>${refsHTML(o.refs)}${o.refs.some(r=>r[1].includes('reddit.com'))?'<p class="fine">Reddit은 개별 사용자의 경험을 다룹니다.</p>':''}</details></div></article>`
}
function compare(n=0,a,b){
 if(!PAIRS[n])n=0
 const ids=PAIRS[n][1]
 if(!ids.includes(a))a=ids[0]
 if(!ids.includes(b)||b===a)b=ids.find(id=>id!==a)
 const x=item(a),y=item(b)
 const select=(code,val,values)=>`<label>${code==='family'?'비교 분야':code==='first'?'첫 번째 항목':'두 번째 항목'}<select id="${code}">${values.map(([id,t])=>`<option value="${id}"${id===val?' selected':''}>${t}</option>`).join('')}</select></label>`
 const list=ids.map(id=>[id,id==='ncpserver'?'NCP Server':id==='cloudflareworkers'?'Workers':item(id).name])
 const versusHtml=typeof renderVersusStrip==='function'?renderVersusStrip(x,y):''
 return `<div class="comparison">${pageIntro('도구 비교','두 항목의 쓰임과 제약을 같은 기준으로 비교합니다.')}
 <div class="selectors">${select('family',n,PAIRS.map(([s],i)=>[i,s]))}${select('first',a,list)}${select('second',b,list)}</div>
 ${versusHtml}
 <div class="duo">${[x,y].map(q=>`<div>${q.en?image(q.id):galleries[q.id]&&ART[galleries[q.id][0][0]]?image(galleries[q.id][0][0],q.name+' 사례','compimg'):groupIcon(cat(q.cat),23)}<h2>${q.name}</h2>${typeof renderMetaStrip==='function'?renderMetaStrip(q,true):''}${textAction('read/'+q.id,'본문과 근거')}</div>`).join('')}</div>
 ${familyNote(x,y)}${[['핵심 개념','lead'],['선택 기준','fit'],['제약과 주의점','risk']].map(([title,attr])=>`<section class="criterion"><h3>${title}</h3><div class="duo">${[x,y].map(q=>`<p><strong>${q.name}</strong>${esc(q[attr])}</p>`).join('')}</div></section>`).join('')}
 </div>`
}
function references(){
 const glossaryRefs=[...new Map(DATA.terms.map(termFull).filter(t=>t.ref).map(t=>[t.ref[1],[t.term+' · '+t.ko,t.ref[1]]])).values()]
 const masterRefs=[...new Set([...Object.values(PX_REFS).flat(),...glossaryRefs].map(r=>r[1].split('#')[0]))]
 return pageIntro('자료와 출처','원문과 예제를 분야별로 모았습니다. 각 글에서 실제로 참고한 자료를 따로 확인할 수 있습니다.')+referenceSearch()+`<div id="refCategories"><div class="info"><h2>자료를 읽는 기준</h2><p>기능과 제약은 공식 문서에서, 코드 구조는 GitHub 예제에서 확인합니다. Reddit 토론은 점검할 문제를 찾는 데 사용했습니다. 추천 순위는 특정 조건을 둔 편집 판단입니다.</p><p>2026년 12월 21일 편집 · 중복을 제외한 링크 ${masterRefs.length}개</p></div>${cats.slice(0,-1).map(d=>{
 const r=[...new Map(members(d.id).flatMap(o=>PX_REFS[o.id]).map(v=>[v[1],v])).values()]
 return `<details class="refgroup"><summary>${groupIcon(d)}${d.name} <small>${r.length}</small>${icon('chevron-down',17)}</summary>${refsHTML(r)}</details>`
 }).join('')}<details class="refgroup"><summary>용어 백과 원문 <small>${glossaryRefs.length}</small>${icon('chevron-down',17)}</summary>${refsHTML(glossaryRefs)}</details></div><details class="refgroup"><summary>제작 자산과 라이선스 ${icon('chevron-down',17)}</summary><p>오리지널 3D 모형과 렌더, 장르 시연, 브랜드 표식은 Play-X Studio 가이드용으로 제작했습니다. Unity와 Epic Games의 그림은 각 제작사의 공개 사례입니다. Godot 문서 그림은 CC BY 3.0 조건으로 크기를 조정하고 WebP로 변환했습니다. 아이콘은 Lucide를 사용합니다. 서체는 Pretendard(OFL-1.1) 기반 파생 서브셋입니다. 기획·제작: 박준효 · 찰떡쌤.</p>${refsHTML([['Pretendard 서체 (OFL-1.1)','https://github.com/orioncactus/pretendard']])}${PX_LICENSES.map(([n,h])=>'<a class="ref" target="_blank" rel="noopener noreferrer" href="'+h+'">'+esc(n)+'</a>').join('')}</details>`
}
function savedPage(){
 const emptySpot=ART['t2-empty-saved']?`<img class="px-empty-spot" src="${ART['t2-empty-saved']}" width="220" height="124" loading="lazy" decoding="async" alt="">`:icon('bookmark',24)
 const kept=atlasSaved()
 return pageIntro('보관함','이 기기의 브라우저에 저장한 글과 용어입니다.')+(saved.size||kept?`<div class="rows">${[...saved].reverse().map(i=>row(item(i),true)).join('')}</div>${kept}`:`<div class="empty">${emptySpot}<h2>아직 보관한 글이 없습니다</h2><p>본문이나 목차에서 책갈피를 누르면 여기에 모입니다.</p>${textAction('contents','전체 목차 둘러보기')}</div>`)
}
function say(s){$('#toast').textContent=s;$('#toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('on'),1900)}
function drawer(open){
 if(!narrow.matches){
  // 누른 버튼은 사라지므로, 같은 일을 되돌리는 반대편 버튼으로 초점을 옮깁니다.
  const closed=document.body.classList.toggle('closeNav')
  $((closed?'#bar':'#nav')+' [data-action="menu"]')?.focus({preventScroll:true})
  return
 }
 document.body.classList.toggle('hasNav',open)
 const foot=$('#siteFooter'),tabbar=$('#tabbar')
 $('#work').inert=open;if(foot)foot.inert=open;if(tabbar)tabbar.inert=open;nav.inert=!open
 if(open){previousFocus=document.activeElement;nav.querySelector('button').focus()}
 else previousFocus?.focus?.({preventScroll:true})
}
// 브라우저가 방문 키를 제공하면 별도의 기록 쓰기를 줄입니다.
// 매우 빠른 탐색으로 쓰기 제한에 걸려도 글과 메뉴는 계속 표시합니다.
function saveVisit(state,url){
 try{
  if(url)history.replaceState(state,'',url)
  else history.replaceState(state,'')
 }catch(e){if(e.name!=='SecurityError')throw e}
}
let revision=0
async function render(){
 if(location.hash==='#main'){main.focus();return}
 const cycle=++revision
 let path=location.hash==='#/'?'home':location.hash.slice(1)||'home'
 // 개편 전에 공유된 분류 주소는 새 위치로 바꿔 엽니다.
 const relocated=movedTopic(path)||retiredPath(path)
 if(relocated){
  if(path.startsWith('read/'))setTimeout(()=>say('정리한 글이라 비슷한 내용으로 안내합니다.'),400)
  path=relocated;saveVisit(history.state,'#'+path)
 }
 let [key,x,y,z]=path.split('/')
 if(pathNow===path&&!main.hasAttribute('aria-busy'))return
 readingMemory.remember();closeUtility(false)
 const current=history.state?.playx
 const browserKey=window.navigation?.currentEntry?.key
 const prevIdx=typeof current?.idx==='number'?current.idx:null
 const nextIdx=browserKey?window.navigation?.currentEntry?.index:(current?.path===path&&prevIdx!=null?prevIdx:++sequence)
 entryKey=browserKey||(current?.path===path?current.key:Date.now()+'-'+nextIdx)
 if(current?.key!==entryKey&&(!browserKey||pendingContext!=null))saveVisit({...(history.state&&typeof history.state==='object'?history.state:{}),playx:{path,key:entryKey,idx:nextIdx},context:pendingContext})
 pendingContext=null
 $('#toast').classList.remove('on')
 if(modal.open)modal.close()
 closeFollowDialog()
 closeLevelPopover(false)
 if(typeof pxAccount==='object')pxAccount.closeMenu(false)
 if(narrow.matches)drawer(false)
 if(document.querySelector('.navlinks'))navPos=$('.navlinks').scrollTop
 clean?.();clean=null
 const o=key==='read'?item(x):null,c=o?cat(o.cat):key==='topic'?cat(x):null
 const errSlug=key==='errors'?(x||''):''
 const errItem=errSlug?(DATA.errorIndex||[]).find(e=>e.id===errSlug):null
 const uiRoute=key==='ui'?path.split('/').slice(1):null
 let missing=(!o&&!c&&!Object.keys(shell).includes(key))||(key==='topic'&&y&&!subgroup(c,y))||(key==='errors'&&errSlug&&!errItem)
 let fault=false
 main.setAttribute('aria-busy','true')
 try{
  if(o){
   const resources=[PX_LOAD.article(o.id)]
   if(conceptIds.includes(o.id))resources.push(PX_LOAD.script('scripts/concepts.js').catch(()=>null))
   if(['shader','drawcall','uv'].includes(o.id))resources.push(PX_LOAD.script('scripts/optics.js'))
   await Promise.all(resources)
  }
  if(key==='compare'){
   const family=PAIRS[Number(x)]||PAIRS[0],ids=family[1]
   const idsA=ids.includes(y)?y:ids[0],idsB=ids.includes(z)&&z!==idsA?z:ids.find(i=>i!==idsA)
   await Promise.all([idsA,idsB].map(PX_LOAD.article))
   if(cycle===revision&&(x&&!PAIRS[Number(x)]||y&&!ids.includes(y)||z&&(!ids.includes(z)||z===y)))saveVisit(history.state,'#compare/'+PAIRS.indexOf(family)+'/'+idsA+'/'+idsB)
  }
  if(uiRoute&&await atlasReady(uiRoute))missing=true
  if(key==='lexicon')await termsReady()
  if(key==='errors')await termsReady().catch(()=>null)
  if(key==='sources')await Promise.all([PX_LOAD.script('scripts/refs.js'),termsReady().catch(()=>null),lexiconReady().catch(()=>null)])
  if(key==='errors'&&!missing&&!window.PX_ERRORS)await PX_LOAD.script('scripts/errors.js')
  if(key==='mypage'&&!missing&&!window.PX_MYPAGE)await PX_LOAD.script('scripts/mypage.js')
  if(key==='community'&&!missing&&!window.PX_COMMUNITY)await PX_LOAD.script('scripts/community.js')
 }catch(err){fault=true}
 if(cycle!==revision)return
 main.removeAttribute('aria-busy')
 const isGate=shouldShowGate(key)
 const prevPath=pathNow
 document.body.classList.toggle('gate-open',isGate)
 const footEl=$('#siteFooter');if(footEl)footEl.hidden=isGate
 renderTabBar(key,isGate)
 side(key,c,o,subgroup(c,y))
 document.title=(isGate?'시작 수준 선택':(o?.name||c?.name||(errItem?errItem.message+' · 오류 메시지 사전':uiRoute&&!fault&&!missing&&PX_UI.title(uiRoute)?PX_UI.title(uiRoute)+' · 화면 도감':shell[key])))+' · Play-X Studio'
 if(isGate){
  main.innerHTML=levelGateHTML()
  main.className='gate'
  if(prevPath)main.focus({preventScroll:true})
  pathNow=path
  window.scrollTo(0,0)
  if(narrow.matches)nav.inert=true
  return
 }
 const crumb=missing?breadcrumbHTML('lost'):breadcrumbHTML(key,c,o,subgroup(c,y))
 const views={home,scenes:showcase,contents,lexicon:()=>{try{return lexicon(decodeURIComponent(x||''))}catch{return lexicon()}},errors:()=>errorsPage(errSlug),recommend:()=>decisionPage(x),paths:()=>pageIntro('목표별 읽기 순서','만들고 싶은 장면에서 출발해 필요한 개념을 순서대로 읽습니다.')+pathways(),saved:savedPage,ui:()=>PX_UI.html(uiRoute),sources:references,compare:()=>compare(Number(x)||0,y,z),mypage:()=>pxAccount.mypageHTML(x||'profile'),community:()=>window.PX_COMMUNITY?window.PX_COMMUNITY.html(x,y):pageIntro('커뮤니티','커뮤니티를 불러오는 중입니다.')}
 main.innerHTML=crumb+(fault||missing?loadError(missing):o?article(o):c?category(c,subgroup(c,y)):views[key]())
 PX_FOOTER?.sync(key)
 main.className=fault||missing?'lost':o?'reading':key
 if(fault||missing){
  pathNow=path;if(narrow.matches)nav.inert=true;main.focus();window.scrollTo(0,0)
  const retry=main.querySelector('[data-retry]');if(retry)retry.onclick=()=>{pathNow='';render()}
  return
 }
 if(key==='lexicon')loadLexicon()
 if(key==='errors'&&typeof mountErrors==='function')mountErrors(errSlug)
 if(key==='sources')mountReferences()
 mountDelivery()
 mountAppDelivery()
 mountLesson()
 if(typeof mountHybrid==='function')mountHybrid(o,c)
 const compareSelect=$('#family')
 if(compareSelect)compareSelect.onchange=()=>location.hash='compare/'+compareSelect.value
 for(const sel of [$('#first'),$('#second')].filter(Boolean))sel.onchange=()=>{
  const list=PAIRS[+compareSelect.value][1]
  let a=$('#first').value,b=$('#second').value
  if(a===b){const other=[y,z,...list].find(i=>list.includes(i)&&i!==a);if(sel.id==='first')b=other;else a=other}
  location.hash='compare/'+compareSelect.value+'/'+a+'/'+b
 }
 clean=uiRoute?PX_UI.mount(main,uiRoute):$('.principle')?window.PX_CONCEPTS.mount($('.principle')):$('.nativeStage')?mountNative($('.nativeStage')):$('.exhibit')?mountGallery():$('.train')?mountTrain():mountMedia($('.demo'))
const dropDeck=typeof mountHeroDeck==='function'?mountHeroDeck():()=>{}
 const dropAccount=key==='mypage'&&typeof pxAccount==='object'?pxAccount.mountMypage():()=>{}
 const dropCommunity=key==='community'&&window.PX_COMMUNITY?.mount?window.PX_COMMUNITY.mount(x,y):()=>{}
 if(o){const drop=clean,dropRail=mountRails(),unwatch=mountReader(o);clean=()=>{drop?.();dropDeck();dropAccount();dropCommunity();dropRail();unwatch()}}else{const drop=clean,dropRail=mountRails();clean=()=>{drop?.();dropDeck();dropAccount();dropCommunity();dropRail()}}

 if(pathNow)main.focus({preventScroll:true})
 animatePanelEnter(main,!prevPath||prevPath===path)
 pathNow=path
 readingMemory.restore(entryKey,path)
 if(o)readingMemory.schedule()
 if(narrow.matches)nav.inert=true
}
let finderTrigger
// 기본 대화 상자를 지원하지 않는 브라우저에서도 검색과 키보드 복귀를 유지합니다.
if(typeof modal.showModal!=='function'){
 modal.classList.add('compatFinder')
 modal.setAttribute('role','dialog')
 modal.setAttribute('aria-modal','true')
 if(!('open' in modal))Object.defineProperty(modal,'open',{get:()=>modal.hasAttribute('open')})
 modal.showModal=()=>modal.setAttribute('open','')
 modal.close=()=>modal.removeAttribute('open')
 modal.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return
  const nodes=[...modal.querySelectorAll('input,button,a[href]')]
  const first=nodes[0],last=nodes[nodes.length-1]
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 })
}
function closeFinder(){if(!modal.open)return;modal.close();if(finderTrigger?.isConnected)finderTrigger.focus({preventScroll:true})}
function openFinder(){
 if(modal.open)return
 if(narrow.matches&&document.body.classList.contains('hasNav'))drawer(false)
 finderTrigger=document.activeElement!==document.body?document.activeElement:$('.searchbtn')
 modal.innerHTML=`<div class="finder">${icon('search',21)}<input autocomplete="off" aria-label="개념과 도구 검색" placeholder="용어, 도구, 오류 문구 검색" type="search"><button aria-label="검색 닫기" data-action="dismiss">${icon('x',19)}</button></div><div id="results"></div>`
 const input=modal.querySelector('input')
 input.value=lastQuery
 const update=()=>{
  lastQuery=input.value
  const q=normalize(input.value),parts=input.value.trim().split(/\s+/).map(normalize).filter(Boolean)
  const term=q?indexTerms.find(t=>t.exact.includes(q)):null
  const errHits=q.length>=2?matchErrors(input.value,4):[]
  const strongErr=errHits[0]?._score>=145
  const results=q?items.map(i=>{
   let value=score(i,q)
   if(term?.id===i.id)value=Math.max(175,value)
   if(parts.length>1&&parts.every(part=>i.search.some(field=>field.includes(part))))value+=20
   return [i,value]
  }).filter(([,s])=>s>0).sort((a,b)=>b[1]-a[1]).map(([o])=>o):['vibe','station','unity','godot','matter','react','baas','iaas'].map(item)
  const page=q&&!results.length?(errHits.length?[]:['introgenre','vibe'].map(item)):results
  function hit(o){return link('read/'+o.id,groupIcon(cat(o.cat))+`<span><strong>${esc(o.name)}</strong><small>${cat(o.cat).name} · ${o.sub}</small></span>`+icon('arrow-up-right',16))}
  const cue=term?`<div class="gloss"><strong>${esc(term.term)} · ${esc(term.ko)}</strong><p>${esc(termFull(term).meaning||term.short||'')}</p>${textAction('lexicon/'+encodeURIComponent(term.term),'용어 백과에서 보기')}${atlasLinks(term)}</div>`:''
  const errList=errHits.length?`<p aria-live="polite">오류 메시지 사전 · ${errHits.length}건</p>`+errHits.map(e=>link('errors/'+e.id,icon('terminal',18)+`<span><strong>${esc(e.message)}</strong><small>${esc(ERROR_TOOLS[e.tool]||e.tool)} · ${esc(e.meaning)}</small></span>`+icon('arrow-up-right',16))).join(''):''
  const termHits=q.length>1?indexTerms.filter(t=>t!==term&&t.exact.some(w=>w.startsWith(q))).sort((a,b)=>(b.star||0)-(a.star||0)).slice(0,4):[]
  const termList=termHits.length?'<p>용어 백과</p>'+termHits.map(t=>link('lexicon/'+encodeURIComponent(t.term),icon('library-big',19)+`<span><strong>${esc(t.term)} · ${esc(t.ko)}</strong><small>${esc(t.group)} · ${esc(t.short||'')}</small></span>`+icon('arrow-up-right',16))).join(''):''
  const task=findTasks(q)
  // 이름을 모를 때는 생김새로 찾는 도감으로 넘깁니다.
  const look=q.length>1&&!term?`<a href="#ui" data-ui-ask="${esc(input.value.trim())}">${icon('panels-top-left',18)}<span><strong>화면 도감에서 “${esc(input.value.trim())}” 찾기</strong><small>이름을 몰라도 생김새로 찾습니다</small></span>${icon('arrow-up-right',16)}</a>`:''
  const empty=q&&!results.length&&!task&&!errHits.length?(ART['t2-empty-search']?`<img class="px-empty-spot" src="${ART['t2-empty-search']}" width="180" height="101" loading="lazy" decoding="async" alt="">`:'')+'<div class="topics">'+fieldList()+'</div>':''
  const articleBlock=page.length?`<p aria-live="polite">${['메시','메쉬'].includes(q)?'표면 구조와 생성 서비스 두 가지 뜻이 있습니다. ':''}${q?(results.length?'검색 결과 '+results.length+'건':task?'처음 시작하기':'일치하는 글이 없습니다. 가까운 주제를 선택할 수 있습니다.'):'주요 항목'}</p>${page.map(hit).join('')}`:''
  $('#results').innerHTML=`${cue}${strongErr?errList:''}${task}${articleBlock}${strongErr?'':errList}${termList}${look}${empty}${textAction('contents','전체 목차')}</div>`
 }
 input.oninput=update;update()
 termsReady().then(()=>{if(modal.open&&input.isConnected&&input.value.trim())update()}).catch(()=>null)
 modal.showModal();input.focus();input.select()
}
document.addEventListener('click',async e=>{
 const a=e.target.closest('a'),b=e.target.closest('button')
 if(a){
  if(pathNow==='home'&&(a.hash==='#home'||a.hash==='#/')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
   e.preventDefault()
   if(narrow.matches&&document.body.classList.contains('hasNav'))drawer(false)
   window.scrollTo(0,0)
   return
  }
  if(a.classList.contains('skip')){e.preventDefault();main.focus();main.scrollIntoView();return}
  if(modal.open)modal.close()
  if(!a.hasAttribute('data-follow-channel'))closeFollowDialog()
 closeLevelPopover(false)
  if(typeof pxAccount==='object')pxAccount.closeMenu(false)
  if(a.hash&&a.hash===location.hash){e.preventDefault();if(narrow.matches&&document.body.classList.contains('hasNav'))drawer(false);window.scrollTo(0,0)}
  return
 }
 if(e.target===modal)closeFinder()
 if(levelMenuOpen&&!e.target.closest('.px-level-wrap'))closeLevelPopover(false)
 if(typeof pxAccount==='object'&&pxAccount.isOpen()&&!e.target.closest('.px-user-wrap'))pxAccount.closeMenu(false)
 if(!b)return
 const {action,rank,save}=b.dataset
 if(b.dataset.userToggle!=null){pxAccount.toggleMenu();return}
 if(b.dataset.accountGoogle!=null){pxAccount.startLogin();return}
 if(b.dataset.accountLogout!=null){pxAccount.logout(false);return}
 if(b.dataset.chooseLevel==='expert'){setLevel('expert');pathNow='';if(location.hash&&location.hash!=='#home'&&location.hash!=='#/')location.hash='home';else render();return}
 if(b.dataset.levelReset!=null){clearLevelAndOpenGate();return}
 if(b.dataset.levelToggle!=null){levelMenuOpen=!levelMenuOpen;const pop=document.getElementById('levelPopover');if(pop)pop.hidden=!levelMenuOpen;b.setAttribute('aria-expanded',String(levelMenuOpen));return}
 if(b.dataset.navGroup){const gid=b.dataset.navGroup,panel=document.getElementById('nav-grp-'+gid),open=panel?.hidden;if(panel){panel.hidden=!open;b.setAttribute('aria-expanded',String(open));if(open)navClosed.delete(gid);else navClosed.add(gid);saveStore('navClosed',[...navClosed])};return}
 if(b.dataset.gateToggle){const k=b.dataset.gateToggle,panel=document.getElementById('gate-panel-'+k),open=panel?.hidden;if(panel){panel.hidden=!open;b.setAttribute('aria-expanded',String(open));setDisclosureState(k,open)};return}
 if(b.dataset.openFollow!=null){openFollowDialog(b);return}
 if(b.dataset.followOptout!=null){followStore.markOptOut();b.closest('.px-follow-inline')?.remove();say('이후 이 안내 카드를 표시하지 않습니다.');return}
 if(b.dataset.flow!=null){const i=+b.dataset.flow;$('.flow').outerHTML=flow(i);$('.flow [data-flow="'+i+'"]').focus({preventScroll:true});return}
 if(rank!=null){
  if(pathNow.startsWith('recommend')){location.hash='recommend/'+rank;return}
  const box=b.closest('.rank'),top=b.getBoundingClientRect().top
  box.outerHTML=ranked(+rank,box.dataset.group.split(',').map(Number))
  const focus=main.querySelector('[data-rank="'+rank+'"]')
  focus.focus({preventScroll:true});window.scrollBy(0,focus.getBoundingClientRect().top-top)
 }
 if(save){
  if(saved.has(save))saved.delete(save);else saved.add(save)
  const persisted=saveStore('save',[...saved])
  if(main.className==='saved'){main.innerHTML=breadcrumbHTML('saved')+savedPage()}
  else {b.outerHTML=bookmark(save,b.classList.contains('soft'));$('[data-save="'+save+'"]')?.focus({preventScroll:true})}
  atlasCount()
  if(typeof pxAccount==='object'){pxAccount.syncHeaderButton();pxAccount.scheduleSync()}
  say((saved.has(save)?'보관함에 저장했습니다.':'보관함에서 제거했습니다.')+(persisted?'':' · 이 창에서만 유지됩니다'))
 }
 if(action==='menu'){b.focus({preventScroll:true});drawer(!document.body.classList.contains('hasNav'))}
 if(action==='search'){b.focus({preventScroll:true});openFinder()}
 if(action==='dismiss')closeFinder()
 if(action==='font'){
  const large=document.body.classList.toggle('large');saveStore('large',large);if(typeof pxAccount==='object')pxAccount.scheduleSync();b.setAttribute('aria-pressed',large);say(large?'본문 글자를 키웠습니다':'기본 글자 크기입니다')
 }
 if(action==='deepen'){
  const node=$('#deeper');node.open=true;node.querySelector('summary').focus({preventScroll:true});node.scrollIntoView({block:'start'})
 }
 if(action==='copy'){
  const explicit=b.dataset.copyText
  const p=b.closest('.px-stage-code')?.querySelector('.px-stage-text')||b.parentElement.querySelector('p')
  const text=explicit!=null?explicit:p?p.textContent.slice(1,-1):''
  if(!text)return
  try{await navigator.clipboard.writeText(text);say('문장을 복사했습니다')}
  catch{if(p){const r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r)}say('자동 복사가 제한되어 문장을 선택했습니다.')}
 }
})
$('#veil').onclick=()=>drawer(false)
document.addEventListener('keydown',e=>{
 if(e.target.closest('#utility'))return
 if(e.key==='Escape'&&levelMenuOpen){e.preventDefault();closeLevelPopover(true);return}
 if(e.key==='Escape'&&typeof pxAccount==='object'&&pxAccount.isOpen()){e.preventDefault();pxAccount.closeMenu(true);return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'||e.key==='/'&&!modal.open&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();openFinder();return}
 if(modal.open){
  if(e.isComposing||e.keyCode===229)return
  if(e.key==='Escape'){e.preventDefault();closeFinder();return}
  const list=[...modal.querySelectorAll('input,#results a')],at=list.indexOf(document.activeElement)
  if(e.key==='Enter'&&at===0){e.preventDefault();list[1]?.click()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();list[(at+(e.key==='ArrowDown'?1:-1)+list.length)%list.length]?.focus()}
  return
 }
 if(document.body.classList.contains('hasNav')){
  if(e.key==='Escape')drawer(false)
  if(e.key==='Tab'){const nodes=[...nav.querySelectorAll('a,button')],last=nodes[nodes.length-1]
   if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();nodes[0].focus()}
  }
 }
})
const adapt=()=>{document.body.classList.remove('hasNav','closeNav');$('#work').inert=false;const foot=$('#siteFooter');if(foot)foot.inert=false;const tabbar=$('#tabbar');if(tabbar)tabbar.inert=false;nav.inert=narrow.matches}
narrow.addEventListener?.('change',adapt)
document.body.classList.toggle('large',readStore('large',false))
history.scrollRestoration='manual'

window.addEventListener('hashchange',render)
