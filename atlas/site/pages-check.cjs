// 공개된 정적 사이트에서 글 열기·원고 검색·모형 실행을 확인합니다. 계정과 입력 자료를 사용하지 않습니다.
const { chromium, webkit } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname,'../..')
const rawArgs = process.argv.slice(2)
let base = process.env.PX_CHECK_BASE || 'https://play-x-studio.pages.dev/'
let dir = process.env.PX_CHECK_DIR || path.join(root,'pages-v2')
const posArgs = []
for(let i=0;i<rawArgs.length;i++){
  if(rawArgs[i]==='--base'&&rawArgs[i+1]){base=rawArgs[++i];continue}
  if(rawArgs[i]==='--dir'&&rawArgs[i+1]){dir=path.resolve(rawArgs[++i]);continue}
  posArgs.push(rawArgs[i])
}
if(!base.endsWith('/'))base+='/'
const build = fs.readFileSync(path.join(dir,'index.html'),'utf8').match(/catalog\.js\?v=([a-f0-9]+)/)[1]
const output = posArgs[0]
const run = async (type,width,height) => {
  const name = type===chromium&&width<600?'chromium-mobile':type.name()
  const browser = await type.launch({args:type===chromium?['--enable-unsafe-swiftshader']:[]})
  const limit = setTimeout(()=>{console.error(name,'브라우저 응답 시간 초과');process.exitCode=1;browser.close().catch(()=>{})},55000)
  const errors = [], posts = [], routes = []
  try {
    const p = await browser.newPage({viewport:{width,height},locale:'ko-KR',reducedMotion:'reduce'})
    await p.addInitScript(()=>{try{localStorage.setItem('px-guide-level',JSON.stringify('expert'))}catch{}})
    p.setDefaultTimeout(16500)
    p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
    p.on('console',e=>{ if(e.type()==='error')errors.push(e.text().slice(0,160)) })
    p.on('response',r=>{ if(r.status()>=400)errors.push([r.status(),r.url()]) })
    p.on('request',r=>{ if(r.method()!=='GET'||r.url().includes('/api/ask'))posts.push(r.method()+' '+r.url()) })
    const ready = async key=>{
      await p.waitForFunction(k=>window.PX_RELEASE===true&&pathNow===k&&!document.querySelector('main.lost'),key)
      await p.evaluate(()=>document.fonts.ready)
      assert(await p.isVisible('main h1'))
      const current=p.locator('main > nav[aria-label="현재 위치"] [aria-current="page"]')
      assert.equal(await current.count(),1,key+' 현재 위치 중복 또는 누락')
      assert(await current.isVisible(),key+' 현재 위치 숨김')
      if(key.startsWith('read/')){
        const gap=await p.evaluate(()=>document.querySelector('main h1').getBoundingClientRect().top-
          document.querySelector('main > .px-crumb').getBoundingClientRect().bottom)
        assert(gap>=0 && gap<=24,key+' 경로와 제목 사이 간격 '+gap+'px')
      }
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      routes.push(key)
    }
    const snap = async key=>{
      if(!output)return
      await p.screenshot({path:path.join(output,name+'-'+key+'.png')})
      const tree = await p.locator('body').ariaSnapshot()
      fs.writeFileSync(path.join(output,name+'-'+key+'.txt'),tree)
    }
    const page = await p.goto(base)
    assert.equal(page.status(),200)
    await ready('home')
    assert.equal(await p.evaluate(()=>PX_VERSION),build)
    assert.equal(await p.locator('footer a[href*="review"]').count(),0)
    await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
    const footGeom=await p.evaluate(()=>{
      const nav=document.getElementById('nav'),foot=document.getElementById('siteFooter')
      const nr=nav?.getBoundingClientRect(),fr=foot?.getBoundingClientRect()
      return {navBottom:nr?.bottom??0,footTop:fr?.top??0,footHeight:fr?.height??0,footWidth:fr?.width??0}
    })
    assert(footGeom.footWidth>=width-1,'푸터 풀블리드 폭 확인')
    if(width>=1024){
      assert(footGeom.navBottom<=footGeom.footTop+2,'데스크톱 사이드바는 푸터 상단에서 정지해야 합니다.')
      assert(footGeom.footHeight<=240,'데스크톱 푸터 높이 상한 초과: '+footGeom.footHeight)
    }else if(width<600){
      assert(footGeom.footHeight<=360,'모바일 푸터 높이 상한 초과: '+footGeom.footHeight)
    }
    await p.evaluate(()=>window.scrollTo(0,0))
    await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
    await snap('home')
    if(width>=600){
      await p.click('.cover a[href="#read/station"]')
      await ready('read/station')
      await p.click('[data-do=live]')
      await p.waitForSelector('.trainview canvas:visible')
      await p.click('[data-do=stop]')
      await p.waitForFunction(()=>document.querySelector('.trainview output')?.textContent==='정차')
      assert.match(await p.innerText('.tally'),/1회.*열림/)
      await snap('station')
      await p.goBack()
      await ready('home')
      await p.click('main a[href="#read/unity"]')
      await ready('read/unity')
      assert(await p.locator('.fromsource a[href^="https://"]').count()>0)
      assert.equal(await p.locator('.sheet img').count(),0)
    } else {
      await p.click('main a[href="#recommend/0"]')
      await ready('recommend/0')
      assert.equal(await p.locator('main .rankline a').first().getAttribute('href'),'#read/githubpages')
      await p.locator('main .rankline a').first().click()
      await ready('read/githubpages')
      await p.click('.actions [data-ask]')
      await p.waitForSelector('#askForm button:enabled')
      await p.fill('#askBox','GitHub Pages에서 점수판 서버를 실행할 수 있습니까?')
      await p.click('#askForm button')
      await p.waitForSelector('.citation a[href="#read/githubpages"]')
      assert.equal(await p.innerText('.turn strong'),'가이드북에서 찾은 내용')
      await p.click('[data-reset-talk]')
      assert.equal(await p.innerText('#askForm button'),'자료 찾기')
      await p.click('[data-dismiss-panel]')
      await p.click('#bar .searchbtn')
      await p.fill('#find input','타우리')
      await p.click('#results a[href="#read/tauri"]')
      await ready('read/tauri')
      await p.goBack()
      await ready('read/githubpages')
    }
    await p.evaluate(()=>{location.hash='read/vibe'})
    await ready('read/vibe')
    const crumb=p.locator('main > .px-crumb')
    assert.deepEqual(await crumb.locator('li').allTextContents(),['홈','바이브 코딩 6단계','만들 것 정하기','바이브 코딩'])
    await p.click('main .actions [data-save="vibe"]')
    await crumb.locator('a[href="#topic/basics/plan"]').click()
    await ready('topic/basics/plan')
    for(const route of ['paths','compare','scenes','lexicon','contents','sources','saved']){
      await p.evaluate(route=>{location.hash=route},route)
      await ready(route)
    }
    await p.click('main [data-save="vibe"]')
    assert.equal(await crumb.locator('[aria-current="page"]').innerText(),'보관함')
    assert(await p.isVisible('main .empty'))
    assert.deepEqual(posts,[])
    assert.deepEqual(errors,[])
    console.log(JSON.stringify({name,build,width,height,routes,errors,posts}))
  } catch(e) {
    console.error(name,routes,errors.slice(0,4),String(e.stack).slice(0,350))
    process.exitCode=1
  } finally {clearTimeout(limit);await browser.close()}
}
const runFreshGate = async () => {
  const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']})
  try {
    const p = await browser.newPage({viewport:{width:1440,height:900},locale:'ko-KR',reducedMotion:'reduce'})
    await p.goto(base)
    await p.waitForFunction(()=>document.body.classList.contains('gate-open')&&document.querySelector('.px-gate-cta'))
    await p.click('[data-gate-toggle="beginner"]')
    await p.waitForSelector('#gate-panel-beginner:not([hidden])')
    for(const id of ['vibe','introgenre','station']) assert(await p.locator('#gate-panel-beginner a[href="#read/'+id+'"]').count()===1)
    await p.click('.px-gate-cta')
    await p.waitForFunction(()=>!document.body.classList.contains('gate-open')&&pathNow==='home')
    const p2 = await browser.newPage({viewport:{width:1440,height:900},locale:'ko-KR',reducedMotion:'reduce'})
    await p2.goto(base+'#read/station')
    await p2.waitForFunction(()=>!document.body.classList.contains('gate-open')&&pathNow==='read/station')
    console.log(JSON.stringify({name:'fresh-gate-and-deeplink',build,ok:true}))
    // 사이드바 구조: 항목 수를 늘리지 않고, 개편 전 분류 주소도 계속 열려야 합니다.
    const p3 = await browser.newPage({viewport:{width:1440,height:900},locale:'ko-KR',reducedMotion:'reduce'})
    await p3.goto(base+'#topic/basics')
    await p3.waitForFunction(()=>pathNow==='topic/basics')
    const side = await p3.evaluate(()=>({links:document.querySelectorAll('#nav .px-nav-items>a,#nav .primary>a').length,groups:document.querySelectorAll('#nav .px-nav-group').length,steps:document.querySelectorAll('#nav .subnav.is-steps a').length}))
    assert(side.links<=16&&side.groups<=5,'사이드바 항목이 늘었습니다. '+JSON.stringify(side))
    assert.equal(side.steps,6,'바이브 코딩 단계 수')
    // 다른 글의 시연을 빌려 쓰는 글에서도 시연 설명이 비지 않아야 합니다.
    assert.deepEqual(await p3.evaluate(()=>items.filter(o=>o.demo&&/undefined/.test(stageHTML(o))).map(o=>o.id)),[])
    const old = await p3.evaluate(()=>Object.entries(DATA.moved).flatMap(([id,[,...subs]])=>[id,...subs.map(([slug])=>id+'/'+slug),...subs.map((_,i)=>id+'/'+(i+1))]))
    const lost = await p3.evaluate(list=>list.filter(k=>{const t=movedTopic('topic/'+k)||'topic/'+k,[,c,y]=t.split('/');return !cat(c)||(y&&!subgroup(cat(c),y))}),old)
    assert.deepEqual(lost,[],'열리지 않는 옛 분류 주소')
    for(const [from,to] of [['topic/genre/battle','topic/design/genres'],['topic/physics/principle','topic/mechanics/contact'],['topic/cloud/vm','topic/deploy/vm']]){
      await p3.goto(base+'#'+from)
      await p3.waitForFunction(k=>pathNow===k&&location.hash==='#'+k&&!document.querySelector('main.lost'),to)
    }
    await p3.goto(base+'#topic/basics')
    await p3.waitForFunction(()=>pathNow==='topic/basics'&&document.querySelectorAll('.px-step-band').length===6&&document.querySelectorAll('.px-triage-btn').length===6)
    await p3.locator('.px-triage-btn').nth(2).click()
    await p3.waitForFunction(()=>document.querySelector('.px-triage-rx a')?.getAttribute('href')==='#read/request')
    await p3.goto(base+'#read/request')
    await p3.waitForFunction(()=>pathNow==='read/request'&&document.querySelectorAll('.howto li').length>=3&&document.querySelectorAll('.stepnav a').length===2&&document.querySelectorAll('.px-bchip').length===5)
    assert(await p3.locator('.onpage button[data-section]').count()<=6,'우측 목차 6개 초과 (request)')
    await p3.locator('.px-bchip').nth(3).click()
    await p3.waitForSelector('.px-bdiag.is-warn')
    await p3.locator('.px-bchip').nth(3).click()
    await p3.waitForSelector('.px-bdiag.is-ok')
    await p3.goto(base+'#read/playcheck')
    await p3.waitForFunction(()=>pathNow==='read/playcheck'&&document.querySelectorAll('.px-check-row').length===5)
    await p3.locator('.px-check-row').first().click()
    assert.equal(await p3.locator('.px-check-row').first().getAttribute('aria-checked'),'true')
    await p3.click('[data-check-reset]')
    assert.equal(await p3.locator('.px-check-row').first().getAttribute('aria-checked'),'false')
    await p3.goto(base+'#read/vibe')
    await p3.waitForFunction(()=>pathNow==='read/vibe'&&document.querySelectorAll('.px-q3-item').length===3&&document.querySelectorAll('.px-clinic-col').length===2)
    assert(await p3.locator('.onpage button[data-section]').count()<=6,'우측 목차 6개 초과 (vibe)')
    assert(!(await p3.locator('main').innerText()).includes('**'),'본문에 ** 마크업이 그대로 노출되었습니다.')
    await p3.goto(base+'#read/debug')
    await p3.waitForFunction(()=>pathNow==='read/debug'&&document.querySelectorAll('.px-bchip').length===4)
    await p3.goto(base+'#read/aitool')
    await p3.waitForFunction(()=>pathNow==='read/aitool'&&document.querySelectorAll('.px-spec-tr').length>=3)
    const stageColor=await p3.evaluate(()=>getComputedStyle(document.querySelector('.px-prompt-sec .px-stage-text')).color)
    assert.equal(stageColor,'rgb(230, 240, 251)','요청 스테이지 텍스트 대비 손상: '+stageColor)
    // P0-7: 긴 일반 글(firebase, godot)에서도 우측 목차 6개 상한 유지 + data-rail 보존
    for(const longId of ['firebase','godot']){
      await p3.goto(base+'#read/'+longId)
      await p3.waitForFunction(k=>pathNow===k&&!document.querySelector('main.lost'),'read/'+longId)
      const rc=await p3.locator('.onpage button[data-section]').count()
      assert(rc>=2&&rc<=6,'우측 목차 6개 초과 ('+longId+'): '+rc)
    }
    // P0-2: 본문 등록 실패(HTTP 200 빈 응답) 후 '다시 시도' 복구 검증
    let scopeHits=0
    await p3.route('**/entries/scope.js*',async route=>{
      scopeHits++
      if(scopeHits===1)return route.fulfill({status:200,contentType:'application/javascript',body:'/* malformed empty */'})
      return route.continue()
    })
    await p3.goto(base+'#read/scope')
    await p3.waitForSelector('main.lost [data-retry]')
    await p3.click('main.lost [data-retry]')
    await p3.waitForFunction(()=>pathNow==='read/scope'&&!document.querySelector('main.lost'))
    assert.equal(scopeHits,2,'로더 재시도 네트워크 재요청 실패: '+scopeHits)
    await p3.unroute('**/entries/scope.js*')
    // 일반 분야 상위 탭 진입 패널(deploy 관리 5단계 · mechanics 기능 6묶음 · backend 공유 4단계)
    await p3.goto(base+'#topic/deploy')
    await p3.waitForFunction(()=>pathNow==='topic/deploy'&&document.querySelectorAll('.px-spectrum-grid li').length===5)
    await p3.goto(base+'#topic/mechanics')
    await p3.waitForFunction(()=>pathNow==='topic/mechanics'&&document.querySelectorAll('.px-mech-grid a').length===6)
    await p3.goto(base+'#topic/backend')
    await p3.waitForFunction(()=>pathNow==='topic/backend'&&document.querySelectorAll('.px-cat-entry .flow button').length>=4)
    // Phase 5: 오류 메시지 사전 (#errors · #errors/<slug>) + ⌘K 오류 문구 붙여넣기 정규화 매칭
    await p3.goto(base+'#lexicon')
    await p3.waitForFunction(()=>pathNow==='lexicon')
    await p3.click('.px-lex-switch a[href="#errors"]')
    await p3.waitForFunction(()=>pathNow==='errors'&&window.PX_ERRORS&&document.querySelectorAll('.px-err-row').length>=60)
    const errTotal=await p3.locator('.px-err-row').count()
    assert.equal(errTotal,70,'오류 사전 전체 건수 불일치: '+errTotal)
    await p3.click('[data-err-kind="symptom"]')
    assert.equal(await p3.locator('.px-err-row').count(),14,'화면 증상 필터 건수 불일치')
    await p3.click('[data-err-kind=""]')
    await p3.fill('#errSearch',"Module not found: Can't resolve './src/missing.js'")
    await p3.waitForSelector('.px-err-row[href="#errors/module-not-found"]')
    await p3.click('.px-err-row[href="#errors/module-not-found"]')
    await p3.waitForFunction(()=>pathNow==='errors/module-not-found'&&document.querySelectorAll('.px-cause-item').length>=2)
    const errCrumbs=await p3.locator('main > .px-crumb li').allTextContents()
    assert.deepEqual(errCrumbs.slice(0,3),['홈','용어 백과','오류 메시지'],'오류 상세 브레드크럼 오류')
    const errAskColor=await p3.evaluate(()=>getComputedStyle(document.querySelector('.px-err-ask .px-stage-text')).color)
    assert.equal(errAskColor,'rgb(230, 240, 251)','오류 AI 질문 스테이지 대비 손상: '+errAskColor)
    await p3.click('#bar .searchbtn')
    await p3.fill('#find input',"Module not found: Can't resolve './src/missing.js'")
    await p3.waitForSelector('#results a[href="#errors/module-not-found"]')
    await p3.click('#results a[href="#errors/module-not-found"]')
    await p3.waitForFunction(()=>pathNow==='errors/module-not-found')
    console.log(JSON.stringify({name:'sidebar-and-moved-topics',build,...side,oldAddresses:old.length,hybridVerified:true,loaderRetry:scopeHits,errorsVerified:errTotal}))
  } finally {await browser.close()}
}
// ADR-0007 브레이크포인트 ±1px 경계 검증 & WCAG 1.4.4 200% 텍스트 확대 검증
const runBoundaryAndZoom = async () => {
  const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']})
  try {
    const p = await browser.newPage({viewport:{width:1280,height:800},locale:'ko-KR',reducedMotion:'reduce'})
    await p.addInitScript(()=>{try{localStorage.setItem('px-guide-level',JSON.stringify('expert'))}catch{}})
    p.setDefaultTimeout(16500)
    await p.goto(base+'#topic/basics')
    await p.waitForFunction(()=>window.PX_RELEASE===true&&pathNow==='topic/basics')
    await p.evaluate(()=>document.fonts.ready)
    const checkNoOverflow = async label => {
      const ov=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}))
      assert(ov.sw<=ov.iw+1,`${label} 가로 넘침: scrollWidth=${ov.sw} > innerWidth=${ov.iw}`)
    }
    // 폭 경계 479/480
    await p.setViewportSize({width:479,height:800})
    await checkNoOverflow('w479')
    assert(await p.locator('#bar .px-brand-short').isVisible(),'479px 축약 브랜드 미표시')
    assert(await p.locator('.px-tabs-toggle').isVisible(),'479px 탭 펼치기 미표시')
    await p.setViewportSize({width:480,height:800})
    await checkNoOverflow('w480')
    assert(await p.locator('#bar .px-brand-full').isVisible(),'480px 전체 브랜드 미표시')
    assert(!(await p.locator('.px-tabs-toggle').isVisible()),'480px 탭 펼치기 잔존')
    // 폭 경계 767/768
    await p.setViewportSize({width:767,height:900})
    await checkNoOverflow('w767')
    assert(await p.locator('#tabbar').isVisible(),'767px 하단 탭 미표시')
    await p.setViewportSize({width:768,height:900})
    await checkNoOverflow('w768')
    assert(!(await p.locator('#tabbar').isVisible()),'768px 하단 탭 잔존')
    // 폭 경계 1023/1024
    await p.setViewportSize({width:1023,height:800})
    await checkNoOverflow('w1023')
    assert.equal(await p.evaluate(()=>getComputedStyle(document.getElementById('nav')).position),'fixed','1023px 사이드바 fixed 아님')
    await p.setViewportSize({width:1024,height:800})
    await checkNoOverflow('w1024')
    assert.equal(await p.evaluate(()=>getComputedStyle(document.getElementById('nav')).position),'sticky','1024px 사이드바 sticky 아님')
    // 폭 경계 1279/1280 (#read/vibe 우측 목차 ↔ 인라인 목차 칩 전환)
    await p.evaluate(()=>{location.hash='read/vibe'})
    await p.waitForFunction(()=>pathNow==='read/vibe')
    await p.setViewportSize({width:1279,height:800})
    await checkNoOverflow('w1279')
    assert(await p.locator('.px-inline-toc').isVisible(),'1279px 인라인 목차 미표시')
    assert(!(await p.locator('.onpage').isVisible()),'1279px 우측 목차 잔존')
    await p.setViewportSize({width:1280,height:800})
    await checkNoOverflow('w1280')
    assert(await p.locator('.onpage').isVisible(),'1280px 우측 목차 미표시')
    assert(!(await p.locator('.px-inline-toc').isVisible()),'1280px 인라인 목차 잔존')
    // 높이 경계 479/480/481 (width 844 가로 화면)
    await p.evaluate(()=>{location.hash='topic/basics'})
    await p.waitForFunction(()=>pathNow==='topic/basics')
    for(const h of [479,480,481]){
      await p.setViewportSize({width:844,height:h})
      await checkNoOverflow('h'+h)
      const barH=await p.evaluate(()=>Math.round(document.getElementById('bar').getBoundingClientRect().height))
      if(h<=480){
        assert(barH<=50,`844x${h} 가로 바 높이 초과: ${barH}`)
        assert(!(await p.locator('#tabbar').isVisible()),`844x${h} 하단 탭 숨김 실패`)
      }else{
        assert(barH>=54,`844x${h} 기본 바 높이 복귀 실패: ${barH}`)
      }
    }
    // 200% 텍스트 확대 (--px-font-scale: 2) 오버플로 0 검증
    await p.setViewportSize({width:1280,height:800})
    await p.evaluate(()=>{document.documentElement.style.setProperty('--px-font-scale','2')})
    for(const route of ['read/vibe','errors/module-not-found']){
      await p.evaluate(r=>{location.hash=r},route)
      await p.waitForFunction(r=>pathNow===r,route)
      await checkNoOverflow('zoom200-'+route)
    }
    console.log(JSON.stringify({name:'boundary-and-zoom200',build,ok:true}))
  } finally {await browser.close()}
}
// ADR-0007 필수 추가 뷰포트(320×568 · 844×390 · 1024×768 · 1280×720 · WebKit 844×390) 및 P0 회귀 검증
const runResponsiveMatrix = async (engine, list) => {
  const browser = await engine.launch({args:engine===chromium?['--enable-unsafe-swiftshader']:[]})
  try {
    for(const {width,height,mode} of list){
      const p = await browser.newPage({viewport:{width,height},locale:'ko-KR',reducedMotion:'reduce'})
      await p.addInitScript(()=>{try{localStorage.setItem('px-guide-level',JSON.stringify('expert'))}catch{}})
      p.setDefaultTimeout(16500)
      const errs=[]
      p.on('pageerror',e=>errs.push(e.message.slice(0,160)))
      p.on('console',e=>{if(e.type()==='error')errs.push(e.text().slice(0,160))})
      await p.goto(base+'#topic/basics')
      await p.waitForFunction(()=>window.PX_RELEASE===true&&pathNow==='topic/basics')
      await p.evaluate(()=>document.fonts.ready)
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${engine.name()} ${width}x${height} 가로 넘침`)
      if(mode==='xs320'){
        assert.equal(await p.locator('#bar .searchbtn').getAttribute('aria-label'),'가이드북 검색','320px 검색 버튼 aria-label 누락')
        assert(await p.locator('#bar .px-brand-short').isVisible(),'320px 축약 브랜드 숨김')
        assert(await p.locator('.px-tabs-toggle').isVisible(),'320px 탭 펼치기 버튼 누락')
        await p.click('.px-tabs-toggle')
        assert.equal(await p.locator('.px-tabs-toggle').getAttribute('aria-expanded'),'true')
        // P0-1: 모바일 목차 드로어 높이 및 끝 항목(보관함) 접근
        await p.click('#bar [data-action="menu"]')
        await p.waitForSelector('body.hasNav')
        const navInfo=await p.evaluate(()=>({h:Math.round(document.getElementById('nav').getBoundingClientRect().height),tabInert:!!document.getElementById('tabbar')?.inert}))
        assert(navInfo.h<=height+2,'320px 드로어 화면 밖 잘림: '+navInfo.h)
        assert.equal(navInfo.tabInert,true,'드로어 개방 시 #tabbar inert 누락')
        await p.locator('#nav a[href="#saved"]').scrollIntoViewIfNeeded()
        await p.click('#nav a[href="#saved"]')
        await p.waitForFunction(()=>pathNow==='saved')
      }
      if(mode==='land844'){
        const barH=await p.evaluate(()=>Math.round(document.getElementById('bar').getBoundingClientRect().height))
        assert(barH<=50,'844x390 상단 바 높이 초과: '+barH)
        assert(!(await p.locator('#tabbar').isVisible()),'844x390 하단 탭 숨김 실패')
        const menuH=await p.evaluate(()=>Math.round(document.querySelector('#bar [data-action="menu"]').getBoundingClientRect().height))
        assert(menuH>=44,'844x390 상단 버튼 44px 미달: '+menuH)
        await p.click('#bar [data-action="menu"]')
        await p.waitForSelector('body.hasNav')
        const navH=await p.evaluate(()=>Math.round(document.getElementById('nav').getBoundingClientRect().height))
        assert(navH<=height+2,'844x390 드로어 잘림: '+navH)
        assert(await p.locator('#nav a.px-side-contents').isVisible(),'가로 모드 드로어 전체 목차 링크 누락')
        await p.locator('#nav a[href="#saved"]').scrollIntoViewIfNeeded()
        await p.click('#nav a[href="#saved"]')
        await p.waitForFunction(()=>pathNow==='saved')
        await p.evaluate(()=>{location.hash='read/konva'})
        await p.waitForFunction(()=>pathNow==='read/konva')
        const devH=await p.evaluate(()=>Math.round(document.querySelector('.nativeStage .device').getBoundingClientRect().height))
        assert(devH<=Math.round(height*0.68),'844x390 시연 높이 상한 초과(스크롤 갇힘 위험): '+devH)
      }
      if(mode==='tab1024'){
        await p.evaluate(()=>{location.hash='read/vibe'})
        await p.waitForFunction(()=>pathNow==='read/vibe')
        assert(await p.locator('.px-inline-toc').isVisible(),'1024x768 태블릿 목차 칩 미표시')
        assert(await p.locator('.px-inline-toc button').count()<=5,'태블릿 목차 칩 5개 초과')
      }
      if(mode==='board1280'){
        await p.evaluate(()=>{location.hash='read/vibe'})
        await p.waitForFunction(()=>pathNow==='read/vibe')
        assert(await p.locator('.onpage button[data-section]').count()<=6,'1280x720 우측 목차 6개 초과')
      }
      assert.deepEqual(errs,[],`${engine.name()} ${width}x${height} 콘솔 오류: `+JSON.stringify(errs))
      console.log(JSON.stringify({name:`responsive-${engine.name()}-${width}x${height}`,build,mode,ok:true}))
      await p.close()
    }
  } finally {await browser.close()}
}
;(async()=>{
  if(output)fs.mkdirSync(output,{recursive:true})
  const browsers=posArgs.slice(1)
  assert(browsers.every(n=>['chromium','chromium-mobile','webkit'].includes(n)),'검사 대상 브라우저가 올바르지 않습니다.')
  if(!browsers.length||browsers.includes('chromium')){
    await run(chromium,1440,900)
    await runFreshGate()
    await runBoundaryAndZoom()
    await runResponsiveMatrix(chromium,[
      {width:320,height:568,mode:'xs320'},
      {width:844,height:390,mode:'land844'},
      {width:1024,height:768,mode:'tab1024'},
      {width:1280,height:720,mode:'board1280'}
    ])
  }
  if(!browsers.length||browsers.includes('chromium-mobile'))await run(chromium,360,740)
  if(!browsers.length||browsers.includes('webkit')){
    await run(webkit,390,844)
    await runResponsiveMatrix(webkit,[{width:844,height:390,mode:'land844'}])
  }
})().catch(e=>{console.error(e.message);process.exitCode=1})
