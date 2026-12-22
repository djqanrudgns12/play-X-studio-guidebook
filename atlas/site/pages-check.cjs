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
    console.log(JSON.stringify({name:'sidebar-and-moved-topics',build,...side,oldAddresses:old.length,hybridVerified:true}))
  } finally {await browser.close()}
}
;(async()=>{
  if(output)fs.mkdirSync(output,{recursive:true})
  const browsers=posArgs.slice(1)
  assert(browsers.every(n=>['chromium','chromium-mobile','webkit'].includes(n)),'검사 대상 브라우저가 올바르지 않습니다.')
  if(!browsers.length||browsers.includes('chromium')){await run(chromium,1440,900);await runFreshGate()}
  if(!browsers.length||browsers.includes('chromium-mobile'))await run(chromium,360,740)
  if(!browsers.length||browsers.includes('webkit'))await run(webkit,390,844)
})().catch(e=>{console.error(e.message);process.exitCode=1})
