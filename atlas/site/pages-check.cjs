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
// 마스코트는 OS의 동작 줄이기와 관계없이 움직이고, '가만히 있기'로만 멈춥니다.
const mascot = async p => {
  await p.waitForFunction(()=>PXPet.debug().live||PXPet.debug().failed)
  const state=()=>p.evaluate(()=>{const {live,frame,y,name}=PXPet.debug();return {live,frame,y,name}})
  const a=await state()
  assert(a.live,'고양이 3D 모형을 표시하지 못했습니다.')
  await p.waitForFunction(t=>PXPet.debug().frame>t+.2,a.frame)
  await p.focus('#pet .petHit');await p.keyboard.press('Shift+F10')
  await p.click('#petMenu [data-act=still]')
  await p.waitForTimeout(150)
  const b=await state();await p.waitForTimeout(400)
  assert.equal((await state()).frame,b.frame,'가만히 있기에도 고양이가 움직입니다.')
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('px-guide-chat')).petStill),true)
  await p.focus('#pet .petHit');await p.keyboard.press('Shift+F10')
  await p.click('#petMenu [data-act=still]')
  await p.waitForFunction(t=>PXPet.debug().frame>t+.2,b.frame)
}
const conversation = async (p,asked) => {
  // 끌기로는 열리지 않고 놓은 자리에 머물며, 집에 넣고 꺼낼 수 있고, 누르면 열립니다.
  const settled=()=>p.waitForFunction(()=>{const d=PXPet.debug();return !d.busy&&d.z===0})
  await p.waitForFunction(()=>PXPet.debug().live||PXPet.debug().failed)
  // 스스로 걷던 중이면 누를 자리가 어긋나므로, 다음 산책을 미루고 멈출 때까지 기다립니다.
  assert(await p.evaluate(()=>{PXPet.hold(6e4);return PXPet.debug().live}),'고양이 3D 모형을 표시하지 못했습니다.')
  await settled()
  const at=await p.locator('#pet .petHit').boundingBox(),x=at.x+at.width/2,y=at.y+at.height/2
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-60,y-80,{steps:4})
  // 움직이던 중에 바로 놓으면 던지기로 받아들여 멀리 날아갑니다. 잠깐 멈췄다가 놓습니다.
  await p.waitForTimeout(250);await p.mouse.up()
  assert(await p.evaluate(()=>document.querySelector('#chat').hidden),'끌었는데 채팅창이 열렸습니다.')
  const mark=await p.evaluate(()=>{PXPet.hold(6e4);const {x,y}=PXPet.debug();return {x,y}})
  await settled()
  const rest=await p.evaluate(()=>{const {x,y}=PXPet.debug();return {x,y}})
  assert(Math.hypot(rest.x-mark.x,rest.y-mark.y)<2,'놓은 자리에 착지하지 않았습니다.')
  await p.evaluate(()=>PXPet.home())
  await p.waitForFunction(()=>{const d=PXPet.debug();return d.mode==='home'&&!d.busy})
  assert(await p.evaluate(()=>!document.querySelector('#petHomeFront').hidden&&JSON.parse(localStorage.getItem('px-guide-chat')).petHome),'집에 들어간 상태를 저장하지 못했습니다.')
  await p.click('#pet .petHit')
  await p.waitForFunction(()=>{const d=PXPet.debug();return d.mode==='free'&&!d.busy})
  assert(await p.evaluate(()=>{PXPet.hold(6e4);return document.querySelector('#chat').hidden}),'집에서 나오는 누르기에 채팅창이 열렸습니다.')
  // 집도 끌어서 옮깁니다. 끈 뒤에 집에 들어가거나 나오지 않습니다.
  await p.waitForFunction(()=>PXPet.debug().hut.k<.62)
  const door=await p.locator('#petHome button').boundingBox(),hx=door.x+door.width/2,hy=door.y+door.height*.3
  await p.mouse.move(hx,hy);await p.mouse.down();await p.mouse.move(hx-50,hy-90,{steps:5});await p.waitForTimeout(250);await p.mouse.up()
  await p.waitForFunction(()=>{const d=PXPet.debug();return !d.hut.busy&&!d.busy})
  assert(await p.evaluate(()=>{PXPet.hold(6e4);const d=PXPet.debug();return d.hut.z===0&&Math.abs(JSON.parse(localStorage.getItem('px-guide-chat')).petHomePos[0]-d.hut.x/innerWidth)<.01}),'집을 놓은 자리가 저장되지 않았습니다.')
  if(await p.evaluate(()=>PXPet.debug().mode==='home')){await p.evaluate(()=>PXPet.out());await p.waitForFunction(()=>{const d=PXPet.debug();return d.mode==='free'&&!d.busy});await p.evaluate(()=>PXPet.hold(6e4))}
  await p.waitForTimeout(500)
  await p.click('#pet .petHit')
  await p.waitForFunction(()=>document.querySelector('[data-usage]')?.innerText.includes('10/50'))
  await p.click('[data-effort]');await p.click('[data-level=high]')
  const box=p.locator('#chat textarea')
  await box.fill('유니티에서 점프가 두 번 되는 문제를 고치고 싶어요')
  await box.dispatchEvent('keydown',{key:'Enter',isComposing:true})
  assert.equal(asked.length,0,'한글 조합 중에 질문을 보냈습니다.')
  await box.press('Enter')
  await p.waitForSelector('.turnActions [data-deeper]')
  assert.equal(asked[0].effort,'high');assert(asked[0].ids.length>0&&asked[0].ids.length<=12)
  assert.equal(await p.locator('.replyBody img').count(),0,'답변의 HTML이 실행됐습니다.')
  assert.equal(await p.locator('.replyBody li').count(),2)
  assert.match(await p.innerText('[data-usage]'),/11\/50/)
  // 삭제 되돌리기, 보관, 꺼내기
  const menu=async act=>{await p.click('.talkRow .more');await p.click('.chatPopup ['+act+']')}
  await menu('data-delete');await p.waitForSelector('.welcome');await p.click('[data-undo]')
  await p.waitForSelector('.talkRow');await menu('data-keep')
  await p.waitForFunction(()=>!document.querySelector('.talkRow'))
  await p.click('.chatTools [data-settings]');await p.click('.setLink[data-archive]')
  const saved=p.waitForEvent('download');await p.click('.archiveRows [data-export]');assert.match((await saved).suggestedFilename(),/\.md$/)
  await p.click('.archiveRows [data-restore]');await p.waitForSelector('.talkRow[data-current]')
  assert.equal(await p.locator('.mine').count(),1)
  await p.keyboard.press('Escape')
  assert(await p.evaluate(()=>document.querySelector('#chat').hidden&&document.activeElement.classList.contains('petHit')),'닫은 뒤 초점이 고양이로 돌아오지 않았습니다.')
}
// 고양이를 확인하지 않는 검사는 앱의 '가만히 있기' 설정으로 엽니다. 그래픽 카드가 없는 기계가 고양이를 CPU로 계속 그리느라 다른 화면 검사까지 느려지지 않게 합니다.
// 움직이는 고양이와 함께 화면을 옮겨 다니는 확인은 webkit 전체 검사가 맡습니다.
const calm = p => p.addInitScript(()=>{try{const k='px-guide-chat',v=JSON.parse(localStorage.getItem(k)||'{}');if(v.petStill===undefined)localStorage.setItem(k,JSON.stringify({...v,petStill:true}))}catch{}})
const mockAuth = async (p, initialUser = null) => {
  let user = initialUser ? { ...initialUser } : null
  let state = null
  const boards = [
    { id: 'notice', name: '공지사항', description: '운영 안내', readMinRank: 0, writeMinRank: 50, postCount: 0, canWrite: false },
    { id: 'free', name: '자유·질문', description: '질문과 이야기', readMinRank: 0, writeMinRank: 10, postCount: 0, canWrite: true },
    { id: 'showcase', name: '작품 공유', description: '만든 게임 공유', readMinRank: 0, writeMinRank: 10, postCount: 0, canWrite: true },
    { id: 'tips', name: '수업 활용 팁', description: '교실 활용 노하우', readMinRank: 0, writeMinRank: 10, postCount: 0, canWrite: true }
  ]
  const postsStore = []
  const commentsStore = []
  const attachmentsStore = new Map()
  const PNG_TINY = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x60, 0x00, 0x00, 0x00, 0x02, 0x00, 0x01, 0xe2, 0x21, 0xbc, 0x33, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82])

  await p.route('**/api/auth/**', async route => {
    const req = route.request(), u = new URL(req.url())
    if (u.pathname === '/api/auth/me' && req.method() === 'GET') {
      return route.fulfill({ json: { enabled: true, providers: { google: true, email: true }, turnstile: { enabled: false, siteKey: '' }, user, state } })
    }
    if (u.pathname === '/api/auth/register' && req.method() === 'POST') {
      const body = req.postDataJSON() || {}
      user = {
        id: 'u-e2e-1', email: body.email, name: body.name || '테스트교사', nickname: body.nickname || body.name || '테스트교사',
        role: '수업 게임 제작자', roleId: 'member', roleName: '일반 회원', roleRank: 10,
        permissions: ['post:read', 'post:create', 'post:edit_own', 'post:delete_own', 'comment:create', 'comment:edit_own', 'comment:delete_own', 'community:react', 'community:report'],
        status: 'active', schoolLevel: body.schoolLevel || null, bio: '', authProvider: 'email',
        avatar: '', avatarPreset: 'user', hasGoogleAvatar: false, createdAt: Date.now(), updatedAt: Date.now(), lastLoginAt: Date.now()
      }
      return route.fulfill({ status: 201, json: { user } })
    }
    if (u.pathname === '/api/auth/login' && req.method() === 'POST') {
      const body = req.postDataJSON() || {}
      user = user || {
        id: 'u-e2e-1', email: body.email, name: '테스트교사', nickname: '테스트교사',
        role: '수업 게임 제작자', roleId: 'member', roleName: '일반 회원', roleRank: 10,
        permissions: ['post:read', 'post:create', 'comment:create', 'community:react'],
        status: 'active', schoolLevel: null, bio: '', authProvider: 'email',
        avatar: '', avatarPreset: 'user', hasGoogleAvatar: false, createdAt: Date.now(), updatedAt: Date.now(), lastLoginAt: Date.now()
      }
      return route.fulfill({ json: { user } })
    }
    if (u.pathname === '/api/auth/profile' && req.method() === 'PATCH') {
      if (!user) return route.fulfill({ status: 401, json: { error: { code: 'unauthorized', message: '로그인이 필요합니다.' } } })
      const body = req.postDataJSON() || {}
      user = { ...user, ...body, updatedAt: Date.now() }
      return route.fulfill({ json: { user } })
    }
    if (u.pathname === '/api/auth/sync' && req.method() === 'PUT') {
      if (!user) return route.fulfill({ status: 401, json: { error: { code: 'unauthorized', message: '로그인이 필요합니다.' } } })
      const body = req.postDataJSON() || {}
      state = { ...body, version: (state?.version || 0) + 1, updatedAt: Date.now() }
      return route.fulfill({ json: { state } })
    }
    if (u.pathname === '/api/auth/logout' && req.method() === 'POST') {
      user = null; state = null
      return route.fulfill({ json: { ok: true } })
    }
    if (u.pathname === '/api/auth/account' && req.method() === 'DELETE') {
      user = null; state = null
      return route.fulfill({ json: { ok: true } })
    }
    return route.fulfill({ status: 404, json: { error: { code: 'not_found', message: 'not found' } } })
  })

  await p.route('**/api/media/**', async route => {
    const req = route.request(), u = new URL(req.url())
    if (u.pathname === '/api/media/upload' && req.method() === 'POST') {
      if (!user) return route.fulfill({ status: 401, json: { error: { code: 'unauthorized', message: '로그인이 필요합니다.' } } })
      const id = 'att-' + (attachmentsStore.size + 1)
      const att = { id, url: '/api/media/' + id, originalName: 'demo.png', mimeType: 'image/png', sizeBytes: PNG_TINY.length, kind: 'image', status: 'pending', createdAt: Date.now() }
      attachmentsStore.set(id, att)
      return route.fulfill({ status: 201, json: { attachment: att } })
    }
    const id = u.pathname.split('/').pop()
    if (req.method() === 'GET' && attachmentsStore.has(id)) {
      return route.fulfill({ status: 200, contentType: 'image/png', body: PNG_TINY })
    }
    if (req.method() === 'DELETE' && attachmentsStore.has(id)) {
      attachmentsStore.delete(id)
      return route.fulfill({ json: { ok: true } })
    }
    return route.fulfill({ status: 404, json: { error: { code: 'not_found', message: 'not found' } } })
  })

  await p.route('**/api/posts**', async route => {
    const req = route.request(), u = new URL(req.url())
    const segs = u.pathname.replace(/^\/api\/posts\/?/, '').split('/').filter(Boolean)
    if (segs.length === 1 && segs[0] === 'boards' && req.method() === 'GET') {
      const rank = user?.roleRank || 0
      return route.fulfill({ json: { boards: boards.map(b => ({ ...b, postCount: postsStore.filter(x => x.boardId === b.id).length, canWrite: Boolean(user && rank >= b.writeMinRank) })) } })
    }
    if (segs.length === 0 && req.method() === 'GET') {
      const board = u.searchParams.get('board') || ''
      const items = board ? postsStore.filter(x => x.boardId === board) : postsStore
      return route.fulfill({ json: { items, page: 1, limit: 15, total: items.length, hasMore: false } })
    }
    if (segs.length === 0 && req.method() === 'POST') {
      if (!user) return route.fulfill({ status: 401, json: { error: { code: 'unauthorized', message: '로그인이 필요합니다.' } } })
      const body = req.postDataJSON() || {}
      const b = boards.find(x => x.id === body.boardId) || boards[1]
      const atts = (body.attachmentIds || []).map(id => attachmentsStore.get(id)).filter(Boolean)
      const post = {
        id: 'post-' + (postsStore.length + 1), boardId: b.id, boardName: b.name, title: body.title, content: body.content,
        tags: body.tags || [], status: 'published', isPinned: false, isLocked: false, viewCount: 0, likeCount: 0, commentCount: 0,
        attachmentCount: atts.length, attachments: atts,
        author: { id: user.id, nickname: user.nickname, name: user.name, roleId: user.roleId, avatar: '', avatarPreset: 'user' },
        viewer: { liked: false, bookmarked: false, canEdit: true, canDelete: true, canModerate: false, canPin: false },
        createdAt: Date.now(), updatedAt: Date.now()
      }
      postsStore.unshift(post)
      return route.fulfill({ status: 201, json: { post } })
    }
    if (segs.length === 1 && req.method() === 'GET') {
      const post = postsStore.find(x => x.id === segs[0])
      if (!post) return route.fulfill({ status: 404, json: { error: { code: 'not_found', message: 'not found' } } })
      post.viewCount += 1
      return route.fulfill({ json: { post } })
    }
    if (segs.length === 2 && segs[1] === 'react' && req.method() === 'POST') {
      const post = postsStore.find(x => x.id === segs[0])
      const body = req.postDataJSON() || {}
      const active = body.kind === 'like' ? !post.viewer.liked : !post.viewer.bookmarked
      if (body.kind === 'like') { post.viewer.liked = active; post.likeCount += active ? 1 : -1 }
      else post.viewer.bookmarked = active
      return route.fulfill({ json: { kind: body.kind, active, likeCount: post.likeCount } })
    }
    if (segs.length === 2 && segs[1] === 'comments' && req.method() === 'GET') {
      const items = commentsStore.filter(c => c.postId === segs[0])
      return route.fulfill({ json: { items, page: 1, limit: 100, total: items.length, hasMore: false } })
    }
    if (segs.length === 2 && segs[1] === 'comments' && req.method() === 'POST') {
      const post = postsStore.find(x => x.id === segs[0])
      const body = req.postDataJSON() || {}
      const comment = {
        id: 'c-' + (commentsStore.length + 1), postId: segs[0], parentId: body.parentId || null,
        content: body.content, status: 'published', likeCount: 0,
        author: { id: user.id, nickname: user.nickname, name: user.name, roleId: user.roleId, avatar: '', avatarPreset: 'user' },
        createdAt: Date.now(), updatedAt: Date.now()
      }
      commentsStore.push(comment)
      if (post) post.commentCount += 1
      return route.fulfill({ status: 201, json: { comment } })
    }
    return route.fulfill({ status: 404, json: { error: { code: 'not_found', message: 'not found' } } })
  })
}
// 그래픽 카드가 없는 기계에서는 고양이와 모형을 CPU로 그려 오래 걸립니다. 서로 독립인 마스코트(pet)·대화(talk)·글과 목록(read)을 새 브라우저에서 따로 확인합니다.
const run = async (type,width,height,part) => {
  const name = (type===chromium&&width<600?'chromium-mobile':type.name())+(part?'-'+part:'')
  const browser = await type.launch({args:type===chromium?['--enable-unsafe-swiftshader']:[]})
  const limit = setTimeout(()=>{console.error(name,'브라우저 응답 시간 초과');process.exitCode=1;browser.close().catch(()=>{})},55000)
  const errors = [], posts = [], routes = []
  try {
    const p = await browser.newPage({viewport:{width,height},locale:'ko-KR',reducedMotion:'reduce'})
    await p.addInitScript(()=>{try{localStorage.setItem('px-guide-level',JSON.stringify('expert'))}catch{}})
    if(part==='read')await calm(p)
    p.setDefaultTimeout(16500)
    p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
    p.on('console',e=>{ if(e.type()==='error')errors.push(e.text().slice(0,160)) })
    p.on('response',r=>{ if(r.status()>=400)errors.push([r.status(),r.url()]) })
    // 질문 API는 가짜 응답으로 대신해 실제 서버와 요금을 쓰지 않습니다.
    let remaining=0
    const asked=[]
    await p.route('**/api/ask',async route=>{
      const r=route.request()
      if(r.method()==='GET')return route.fulfill({json:{provider:remaining?'haiku':'off',limit:remaining?50:0,remaining,resetAt:Date.now()+36e5}})
      const body=r.postDataJSON();asked.push(body)
      const sse=(type,data)=>'event: '+type+'\ndata: '+JSON.stringify(data)+'\n\n'
      return route.fulfill({contentType:'text/event-stream',body:
        sse('meta',{effort:'low',sources:[{n:1,id:body.ids[0],title:'확인용 출처',link:'#read/unity',url:''}]})+
        sse('delta',{text:'시험 답변입니다. <img src=x onerror=alert(1)> [1]\n\n- **첫째**\n- 둘째'})+
        sse('done',{stop:'end_turn',grounded:true,cached:false,usage:{input:900,output:80,cacheRead:0,cacheWrite:0,usd:0.0001}})})
    })
    // 뜻 검색도 가짜로 답합니다. 브라우저가 보낸 후보 순서를 그대로 돌려줍니다.
    await p.route('**/api/find',route=>{
      const body=route.request().postDataJSON(),order=body.lexical.map(r=>r[0]).slice(0,12)
      assert(body.rev&&body.question&&order.length<=12)
      return route.fulfill({json:{outside:false,picked:0,order,evidence:order}})
    })
    await mockAuth(p)
    p.on('request',r=>{ if(r.method()!=='GET'&&!/\/api\/(ask|find|posts(?:\/.*)?|media(?:\/.*)?|auth\/(register|login|profile|sync|logout|account))$/.test(r.url()))posts.push(r.method()+' '+r.url()) })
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
    if(!part||part==='pet')await mascot(p)
    if(width>=600){
      remaining=40
      if(!part||part==='talk')await conversation(p,asked)
    }
    if(!part||part==='read'){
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
      const box=p.locator('#chat textarea')
      await box.fill('GitHub Pages에서 점수판 서버를 실행할 수 있습니까?')
      await box.press('Enter')
      await p.waitForSelector('.reply .sourceCard[href="#read/githubpages"]')
      assert.equal(await p.innerText('.replyNote'),'가이드북에서 찾은 자료')
      assert.equal(asked.length,0,'서버가 꺼져 있을 때 질문을 보내지 않습니다.')
      assert(await p.evaluate(()=>document.querySelector('#chat').getBoundingClientRect().width===innerWidth))
      await p.click('.chatHead [data-close]')
      await p.waitForFunction(()=>document.querySelector('#chat').hidden&&!history.state?.chat)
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
    }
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
    await mockAuth(p)
    await calm(p)
    await p.goto(base)
    await p.waitForFunction(()=>document.body.classList.contains('gate-open')&&document.querySelector('.px-gate-cta'))
    await p.click('[data-gate-toggle="beginner"]')
    await p.waitForSelector('#gate-panel-beginner:not([hidden])')
    for(const id of ['vibe','introgenre','station']) assert(await p.locator('#gate-panel-beginner a[href="#read/'+id+'"]').count()===1)
    await p.click('.px-gate-cta')
    await p.waitForFunction(()=>!document.body.classList.contains('gate-open')&&pathNow==='home')
    const p2 = await browser.newPage({viewport:{width:1440,height:900},locale:'ko-KR',reducedMotion:'reduce'})
    await mockAuth(p2)
    await calm(p2)
    await p2.goto(base+'#read/station')
    await p2.waitForFunction(()=>!document.body.classList.contains('gate-open')&&pathNow==='read/station')
    console.log(JSON.stringify({name:'fresh-gate-and-deeplink',build,ok:true}))
    // 사이드바 구조: 항목 수를 늘리지 않고, 개편 전 분류 주소도 계속 열려야 합니다.
    const p3 = await browser.newPage({viewport:{width:1440,height:900},locale:'ko-KR',reducedMotion:'reduce'})
    await mockAuth(p3)
    await calm(p3)
    await p3.goto(base+'#topic/basics')
    await p3.waitForFunction(()=>pathNow==='topic/basics')
    const side = await p3.evaluate(()=>({links:document.querySelectorAll('#nav .px-nav-items>a,#nav .primary>a').length,groups:document.querySelectorAll('#nav .px-nav-group').length,steps:document.querySelectorAll('#nav .subnav.is-steps a').length}))
    assert(side.links<=16&&side.groups<=5,'사이드바 항목이 늘었습니다. '+JSON.stringify(side))
    assert.equal(side.steps,6,'바이브 코딩 단계 수')
    // 사이드바 위계: 묶음 제목이 분야 이름보다 굵고 작지 않아야 합니다.
    const type = await p3.evaluate(()=>['.px-nav-group-btn','#nav .px-nav-items>a:not([aria-current])'].map(q=>{const s=getComputedStyle(document.querySelector(q));return [parseFloat(s.fontSize),Number(s.fontWeight)]}))
    assert(type[0][0]>=type[1][0]&&type[0][1]>type[1][1],'사이드바 묶음 제목이 분야보다 약합니다. '+JSON.stringify(type))
    // 접기는 사이드바 머리글, 펼치기는 상단 바에 하나씩만 보이고, 초점은 반대편 버튼으로 이어집니다.
    const toggles = ()=>p3.evaluate(()=>[...document.querySelectorAll('[data-action="menu"]')].filter(n=>n.getClientRects().length).map(n=>({at:n.closest('#nav')?'nav':'bar',y:Math.round(n.getBoundingClientRect().y),focus:n===document.activeElement})))
    const opened = await toggles()
    assert.deepEqual(opened.map(t=>t.at),['nav'],'열린 사이드바의 접기 버튼 위치')
    await p3.click('#nav [data-action="menu"]')
    assert.deepEqual(await toggles(),[{at:'bar',y:opened[0].y,focus:true}],'접은 뒤 펼치기 버튼의 위치와 초점')
    await p3.keyboard.press('Enter')
    assert.deepEqual(await toggles(),[{...opened[0],focus:true}],'펼친 뒤 접기 버튼의 위치와 초점')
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
    // 분야 첫 화면 9개: 묶음 띠, 증상 고르기, 글마다 한 줄, 찾는 방법 전환이 모두 채워져 있어야 합니다.
    const topicIds=await p3.evaluate(()=>DATA.cats.filter(c=>c.subs.length).map(c=>c.id))
    assert.equal(topicIds.length,9,'분야 수')
    for(const width of [1440,390]){
      await p3.setViewportSize({width,height:900})
      for(const id of topicIds){
        await p3.goto(base+'#topic/'+id)
        await p3.waitForFunction(k=>pathNow==='topic/'+k&&document.querySelector('.px-step-band'),id)
        const shown=await p3.evaluate(k=>{
          const c=cat(k),q=s=>[...document.querySelectorAll('#main '+s)]
          return {bands:q('.px-step-band').length,subs:c.subs.length,links:new Set(q('.px-step-band a[href^="#read/"]').map(a=>a.hash)).size,articles:members(k).length,
            guides:q('.px-step-gate').filter(e=>e.textContent.trim().length>20).length,facts:q('.px-row-fact').length,withFact:c.steps?0:members(k).filter(o=>o.fact).length,
            symptoms:q('.px-triage-btn').length,lost:DATA.triage[k].filter(s=>item(s.target)?.cat!==k||!s.cause||!s.action).length,
            services:!!q('.px-topic-checked').length===!!c.checked,over:document.documentElement.scrollWidth-innerWidth,empty:/undefined|\[object/.test(q('.category')[0].innerText)}
        },id)
        const label=id+' '+width+' '+JSON.stringify(shown)
        assert.equal(shown.bands,shown.subs,'묶음 띠 수 '+label)
        assert.equal(shown.links,shown.articles,'글 목록 누락 '+label)
        assert.equal(shown.guides,shown.subs,'판단 문장 누락 '+label)
        assert.equal(shown.facts,shown.withFact,'글 한 줄 요약 누락 '+label)
        assert(shown.symptoms===6&&!shown.lost,'증상 고르기 '+label)
        assert(shown.services&&!shown.empty&&shown.over<=1,'확인일·빈 값·가로 넘침 '+label)
        // 찾는 방법을 모두 눌러 보고, 한 번에 하나만 보이며 내용이 비지 않는지 봅니다.
        const picks=p3.locator('.px-entry-tabs button')
        for(let i=0;i<await picks.count();i++){
          await picks.nth(i).click()
          const views=await p3.evaluate(()=>[...document.querySelectorAll('[data-entry-view]')].filter(v=>v.offsetHeight>0).map(v=>[v.dataset.entryView,v.querySelectorAll('a,button').length]))
          assert(views.length===1&&views[0][0]===await picks.nth(i).getAttribute('data-entry')&&views[0][1]>=4,'찾는 방법 전환 '+label+JSON.stringify(views))
          assert(await p3.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'찾는 방법 가로 넘침 '+label)
        }
        if(await picks.count())await p3.click('.px-entry-tabs [data-entry="triage"]')
        await p3.locator('.px-triage-btn').nth(5).click()
        const target=await p3.evaluate(k=>DATA.triage[k][5].target,id)
        assert.equal(await p3.locator('.px-triage-rx a').getAttribute('href'),'#read/'+target,'증상에서 여는 글 '+label)
      }
    }
    await p3.setViewportSize({width:1440,height:900})
    // 상황별 추천은 상자 안에서 다른 상황으로 바꿔도 그 자리에서 바뀝니다.
    await p3.goto(base+'#topic/engine')
    await p3.waitForFunction(()=>pathNow==='topic/engine'&&document.querySelectorAll('.px-entry .chooseTabs button').length>=4)
    await p3.locator('.px-entry .chooseTabs button').nth(1).click()
    await p3.waitForFunction(()=>document.querySelectorAll('.px-entry .chooseTabs button')[1]?.getAttribute('aria-pressed')==='true'&&document.querySelectorAll('.px-entry .rankline').length>=2)
    await p3.goto(base+'#topic/deploy')
    await p3.waitForFunction(()=>pathNow==='topic/deploy'&&document.querySelectorAll('.px-spectrum-grid li').length===5)
    await p3.goto(base+'#topic/mechanics')
    await p3.waitForFunction(()=>pathNow==='topic/mechanics'&&document.querySelectorAll('.px-scene-strip a').length>=5)
    await p3.goto(base+'#topic/backend')
    await p3.waitForFunction(()=>pathNow==='topic/backend'&&document.querySelectorAll('.px-entry .flow button').length>=4)
    // Phase 5: 오류 메시지 사전 (#errors · #errors/<slug>) + ⌘K 오류 문구 붙여넣기 정규화 매칭
    await p3.goto(base+'#lexicon')
    await p3.waitForFunction(()=>pathNow==='lexicon')
    // 다른 용어의 별칭과 이름이 겹쳐도 주소에 적은 용어가 맨 앞에서 펼쳐집니다.
    for(const term of ['Git','Commit','HEAD']){
      await p3.goto(base+'#lexicon/'+term)
      await p3.waitForFunction(n=>document.querySelector('.termExact details.term')?.dataset.term===n&&document.querySelector('.termExact details.term').open,term)
    }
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
    // Google OAuth + 이메일 회원가입/로그인 마이페이지 및 커뮤니티(글쓰기·R2 첨부·좋아요·댓글) E2E 검증
    await p3.click('[data-user-toggle]')
    await p3.waitForSelector('#userMenuPopover:not([hidden]) [data-account-google]')
    await p3.click('#userMenuPopover a[href="#mypage"]')
    await p3.waitForFunction(()=>pathNow==='mypage'&&Boolean(window.PX_MYPAGE))
    assert(await p3.locator('main [data-account-google]').isVisible(),'마이페이지 Google 로그인 버튼 누락')
    await p3.click('[data-mp-auth-tab="register"]')
    await p3.waitForSelector('[data-mp-auth-form="register"]')
    await p3.fill('[data-mp-auth-form="register"] input[name="email"]','e2e@school.kr')
    await p3.fill('[data-mp-auth-form="register"] input[name="password"]','PlayX2026!pass')
    await p3.fill('[data-mp-auth-form="register"] input[name="name"]','이교사')
    await p3.click('[data-mp-auth-form="register"] button[type="submit"]')
    await p3.waitForSelector('.px-mp-role-pill')
    assert.match(await p3.locator('.px-mp-role-pill').innerText(),/일반 회원/)
    await p3.goto(base+'#community')
    await p3.waitForFunction(()=>pathNow==='community'&&Boolean(window.PX_COMMUNITY))
    await p3.waitForSelector('.px-cm-tab')
    await p3.click('.px-cm-toolbar a[href^="#community/write"]')
    await p3.waitForSelector('[data-cm-editor="new"]')
    await p3.setInputFiles('[data-cm-file-input]',{name:'demo.png',mimeType:'image/png',buffer:Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])})
    await p3.waitForSelector('.px-cm-attach-chip')
    await p3.fill('[data-cm-editor="new"] input[name="title"]','커뮤니티 첫 글 테스트')
    await p3.fill('[data-cm-editor="new"] textarea[name="content"]','사진 첨부와 댓글 연동 확인입니다.')
    await p3.click('[data-cm-editor="new"] button[type="submit"]')
    await p3.waitForSelector('.px-cm-detail-title')
    assert.equal(await p3.locator('.px-cm-gallery-item img').count(),1,'R2 첨부 이미지 미표시')
    await p3.click('[data-cm-react="like"]')
    await p3.waitForFunction(()=>document.querySelector('[data-cm-react="like"]')?.innerText.includes('1'))
    await p3.fill('[data-cm-comment-form] textarea','첫 댓글 테스트입니다.')
    await p3.click('[data-cm-comment-form] button[type="submit"]')
    await p3.waitForSelector('.px-cm-comment-body')
    assert(await p3.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'커뮤니티 상세 가로 넘침')
    assert.equal(await p3.locator('footer a[href="privacy.html"]').count(),1,'푸터 개인정보처리방침 링크 누락')
    assert.equal(await p3.locator('footer a[href="terms.html"]').count(),1,'푸터 이용약관 링크 누락')
    const privRes = await p3.request.get(base+'privacy.html')
    const termsRes = await p3.request.get(base+'terms.html')
    assert.equal(privRes.status(),200,'privacy.html HTTP 200 실패')
    assert.equal(termsRes.status(),200,'terms.html HTTP 200 실패')
    console.log(JSON.stringify({name:'sidebar-and-moved-topics',build,...side,oldAddresses:old.length,hybridVerified:true,loaderRetry:scopeHits,errorsVerified:errTotal,authUiVerified:true,communityVerified:true}))
  } finally {await browser.close()}
}
// ADR-0007 브레이크포인트 ±1px 경계 검증 & WCAG 1.4.4 200% 텍스트 확대 검증
const runBoundaryAndZoom = async () => {
  const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']})
  try {
    const p = await browser.newPage({viewport:{width:1280,height:800},locale:'ko-KR',reducedMotion:'reduce'})
    await mockAuth(p)
    await calm(p)
    await p.addInitScript(()=>{try{localStorage.setItem('px-guide-level',JSON.stringify('expert'))}catch{}})
    p.setDefaultTimeout(16500)
    await p.goto(base+'#topic/basics')
    await p.waitForFunction(()=>window.PX_RELEASE===true&&pathNow==='topic/basics')
    await p.evaluate(()=>document.fonts.ready)
    const checkNoOverflow = async label => {
      const ov=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}))
      assert(ov.sw<=ov.iw+1,`${label} 가로 넘침: scrollWidth=${ov.sw} > innerWidth=${ov.iw}`)
    }
    // 폭 경계 479/480 (6단계 선형 스텝퍼 + 일반 분야 탭 펼치기)
    await p.setViewportSize({width:479,height:800})
    await checkNoOverflow('w479')
    assert(await p.locator('#bar .px-brand-short').isVisible(),'479px 축약 브랜드 미표시')
    assert(await p.locator('.px-stepper').isVisible(),'479px 6단계 스텝퍼 미표시')
    await p.evaluate(()=>{location.hash='topic/engine'})
    await p.waitForFunction(()=>pathNow==='topic/engine')
    await checkNoOverflow('w479-engine')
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
      await mockAuth(p)
      await calm(p)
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
        // 바이브 코딩은 6단계 스텝퍼, 다른 분야는 탭 펼치기를 씁니다.
        assert.equal(await p.locator('.px-stepper .px-stepper-node').count(),6,'320px 6단계 스텝퍼 누락')
        const lastStep=p.locator('.px-stepper .px-stepper-node').last()
        await lastStep.scrollIntoViewIfNeeded()
        const stepBox=await lastStep.boundingBox()
        assert(stepBox.x>=0&&stepBox.x+stepBox.width<=width+1&&stepBox.height>=44,'320px 마지막 단계 접근 실패: '+JSON.stringify(stepBox))
        await p.evaluate(()=>{location.hash='topic/engine'})
        await p.waitForFunction(()=>pathNow==='topic/engine')
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'320px 엔진 분야 가로 넘침')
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
// 화면 도감: 용어를 모두 열어 실물·문장·폭을 확인하고, 찾기부터 보관까지 한 번씩 써 봅니다. step으로 용어를 건너뛰며 볼 수 있습니다.
const runUiAtlas = async (type,width,height,step=1) => {
  const name=`ui-atlas-${type.name()}-${width}`,browser=await type.launch({args:type===chromium?['--enable-unsafe-swiftshader']:[]})
  const limit=setTimeout(()=>{console.error(name,'브라우저 응답 시간 초과');process.exitCode=1;browser.close().catch(()=>{})},90000)
  const errors=[]
  let at='처음'
  try {
    const p=await browser.newPage({viewport:{width,height},locale:'ko-KR',reducedMotion:'reduce'})
    await calm(p);await mockAuth(p)
    await p.addInitScript(()=>{try{localStorage.setItem('px-guide-level',JSON.stringify('expert'))}catch{}})
    p.setDefaultTimeout(12000)
    p.on('pageerror',e=>errors.push(at+' '+e.message.slice(0,160)))
    p.on('console',e=>{if(e.type()==='error')errors.push(at+' '+e.text().slice(0,160))})
    const go=async key=>{at=key;await p.evaluate(h=>{location.hash=h},key);await p.waitForFunction(k=>pathNow===k&&document.querySelector('main .ua'),key)}
    const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' '+at+' 가로 넘침')
    // 가이드 홈에서는 도감 파일을 받지 않습니다.
    const early=[];p.on('request',r=>{if(at==='처음'&&/ui-(index|atlas|compare)/.test(r.url()))early.push(r.url())})
    await p.goto(base+'#home')
    await p.waitForFunction(()=>window.PX_RELEASE===true&&pathNow==='home')
    assert.deepEqual(early,[],'도감 파일을 미리 받았습니다.')
    await go('ui');await fits()
    // 찾기: 생김새로 적어도 앞자리에 나오고, 두 이름을 적으면 비교가 먼저 나옵니다.
    const input=p.locator('[data-ui-find] input'),found=()=>p.$$eval('[data-ui-results] .ua-tile',a=>a.map(x=>x.getAttribute('href').slice(4)))
    await input.fill('아래에서 올라오는 창');assert((await found()).slice(0,3).includes('bottom-sheet'),'생김새 찾기: 바텀 시트')
    await input.fill('모달과 시트');assert(await p.locator('[data-ui-results] .ua-set').count()>0,'두 이름 찾기: 비교')
    await input.fill('쀍뛟');assert(await p.locator('[data-ui-results] .ua-empty').isVisible()&&await p.locator('[data-ui-rest]').isVisible(),'결과 없음 안내')
    await input.fill('')
    // 모습으로 고르기, 짚어 보기, 이름 떠올리기
    await p.locator('[data-ui-look="0"]').click();assert(await p.locator('.ua-cand .ua-tile').count()>1,'모습 후보')
    const pill=p.locator('.ua-names .ua-pill:visible').last(),said=await pill.innerText()
    await pill.click();assert.equal(await p.locator('.ua-said h3').innerText(),said,'짚어 보기 이름')
    await p.locator('.ua-switch button').nth(1).click();assert(await p.locator('.ua-s-game').isVisible(),'예시 화면 바꾸기')
    await p.locator('[data-ui-quiz] [data-q=name]').click();await p.locator('[data-ui-quiz] [data-q=pick]').first().click()
    assert(await p.locator('[data-ui-quiz] [data-q=next]').isVisible(),'떠올리기 다음 단추')
    await fits()
    const {ids,sets,chapters}=await p.evaluate(()=>({ids:PX_UI.index.terms.map(t=>[t.id,!!PX_UI.defs?.[t.id]||t.cat]),sets:PX_UI.index.sets.map(s=>s.id),chapters:PX_UI.index.chapters.map(c=>c.slug)}))
    assert.equal(ids.length,160)
    let pressed=0,stages=0
    for(const [id] of ids.filter((x,i)=>i%step===0)){
      await go('ui/'+id);await fits()
      const now=await p.evaluate(()=>{const s=document.querySelector('.ua-stage'),knob=document.querySelector('.ua-opts [data-knob][aria-pressed=false]');return{h1:document.querySelector('main h1').textContent,box:s?s.querySelector('.ua-box').children.length:-1,fork:!!document.querySelector('.ua-blk .ua-tile'),line:document.querySelector('[data-ui-line]').textContent,knob:!!knob,low:[...document.querySelectorAll('.ua-opts button,.ua-ask .ua-btn')].filter(b=>b.getClientRects().length&&b.getBoundingClientRect().height<40).length,names:[...document.querySelectorAll('.ua-stage button,.ua-stage input:not([type=hidden]),.ua-stage select,.ua-stage textarea')].filter(b=>b.getClientRects().length&&!(b.textContent.trim()||b.getAttribute('aria-label')||b.getAttribute('aria-labelledby')||b.labels?.length)).length}})
      assert(now.h1&&(now.box>0||now.box<0&&now.fork),id+' 실물 없음')
      assert(/주세요\.$/.test(now.line),id+' 요청 문장: '+now.line)
      assert.equal(now.low,0,id+' 누르는 곳이 작습니다.');assert.equal(now.names,0,id+' 이름 없는 단추가 있습니다.')
      if(now.box>0)stages++
      if(now.knob){await p.evaluate(()=>document.querySelector('.ua-opts [data-knob][aria-pressed=false]').click());assert.notEqual(await p.locator('[data-ui-line]').first().textContent(),now.line,id+' 고른 값이 문장에 없습니다.');await fits();pressed++}
    }
    for(const id of sets.filter((x,i)=>i%step===0)){await go('ui/compare/'+id);await fits();assert(await p.locator('.ua-stage .ua-box > *').count()>0,id+' 비교 실물')}
    for(const slug of chapters.filter((x,i)=>i%step===0)){await go('ui/all/'+slug);await fits();assert(await p.locator('.ua-rows > *').count()>3,slug+' 설명집')}
    // 없는 주소, 보관, 백과 연결
    at='ui/nope';await p.evaluate(()=>{location.hash='ui/nope'});await p.waitForSelector('main.lost')
    await go('ui/modal');await p.click('[data-ui-save]');assert.equal(await p.locator('[data-ui-save]').getAttribute('aria-pressed'),'true')
    at='saved';await p.evaluate(()=>{location.hash='saved'});await p.waitForFunction(()=>pathNow==='saved')
    assert(await p.locator('.px-ui-keeps a[href="#ui/modal"]').isVisible(),'보관함에 용어 없음')
    await p.click('[data-ui-drop="modal"]');assert.equal(await p.locator('.px-ui-keeps').count(),0,'보관 해제')
    at='lexicon/Modal';await p.evaluate(()=>{location.hash='lexicon/Modal'});await p.waitForSelector('main a[href="#ui/modal"]')
    await p.evaluate(()=>{location.hash='home'});await p.waitForFunction(()=>pathNow==='home')
    assert.deepEqual(errors,[])
    console.log(JSON.stringify({name,build,stages,pressed,sets:sets.length,chapters:chapters.length,ok:true}))
  } catch(e){console.error(name,at,errors.slice(0,4),String(e.stack).slice(0,420));process.exitCode=1}
  finally {clearTimeout(limit);await browser.close()}
}
;(async()=>{
  if(output)fs.mkdirSync(output,{recursive:true})
  const browsers=posArgs.slice(1)
  assert(browsers.every(n=>['chromium','chromium-mobile','webkit'].includes(n)),'검사 대상 브라우저가 올바르지 않습니다.')
  if(!browsers.length||browsers.includes('chromium')){
    await run(chromium,1440,900,'pet')
    await run(chromium,1440,900,'talk')
    await run(chromium,1440,900,'read')
    await runFreshGate()
    await runBoundaryAndZoom()
    await runUiAtlas(chromium,1280,800)
    await runResponsiveMatrix(chromium,[
      {width:320,height:568,mode:'xs320'},
      {width:844,height:390,mode:'land844'},
      {width:1024,height:768,mode:'tab1024'},
      {width:1280,height:720,mode:'board1280'}
    ])
  }
  if(!browsers.length||browsers.includes('chromium-mobile')){
    await run(chromium,360,740,'pet')
    await run(chromium,360,740,'read')
    await runUiAtlas(chromium,320,640)
  }
  if(!browsers.length||browsers.includes('webkit')){
    await run(webkit,390,844)
    await runUiAtlas(webkit,390,844,6)
    await runResponsiveMatrix(webkit,[{width:844,height:390,mode:'land844'}])
  }
})().catch(e=>{console.error(e.message);process.exitCode=1})
