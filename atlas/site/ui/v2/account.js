'use strict'
// 우측 상단 사용자 메뉴 · Google OAuth 인증 상태 · 학습 데이터 동기화 코어
// 마이페이지 화면 렌더링과 폼 로직은 scripts/mypage.js로 지연 로드합니다.
const pxAccount=(()=>{
 const DEFAULTS={
  name:'선생님',
  role:'수업 게임 제작자',
  avatar:'',
  avatarPreset:'user'
 }
 const PRESETS=[
  ['user','기본 사람'],
  ['sparkles','아이디어'],
  ['compass','탐색가'],
  ['book-open','가이드'],
  ['box','3D 제작'],
  ['layers','장면 설계']
 ]
 const SECTIONS=[
  ['profile','프로필 설정','user','Google 계정 연결과 프로필 정보를 관리합니다.'],
  ['preferences','학습 환경','sliders-horizontal','보기 수준과 본문 글자 크기를 조절합니다.'],
  ['data','데이터 및 계정','shield-check','동기화, 공용 기기 로그아웃, 계정 데이터를 관리합니다.']
 ]
 const AUTH_ERRORS={
  cancelled:'Google 로그인을 취소했습니다.',
  expired:'로그인 요청 시간이 지났습니다. 다시 시도해 주십시오.',
  unavailable:'현재 서버 로그인 기능이 꺼져 있습니다.',
  verify:'Google 계정 확인에 실패했습니다. 다시 시도해 주십시오.',
  exchange:'Google 인증 응답을 확인하지 못했습니다. 잠시 후 다시 시도해 주십시오.',
  oauth_error:'Google 로그인 처리 중 오류가 발생했습니다.',
  suspended:'이용이 제한된 계정입니다. 관리자에게 문의해 주십시오.',
  server:'서버에서 로그인 세션을 저장하지 못했습니다. 잠시 후 다시 시도해 주십시오.'
 }
 const GOOGLE_MARK='<svg class="px-g-mark" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.71-1.57 2.68-3.89 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.83.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.97 10.71a5.41 5.41 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3.01-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"/></svg>'

 let menuOpen=false
 let syncTimer=0
 let syncing=false
 let lastSyncedAt=0
 let turnstilePromise=null
 let auth={
  enabled:false,
  ready:false,
  signedIn:false,
  user:null,
  providers:{google:false,email:false},
  turnstile:{enabled:false,siteKey:''},
  error:'',
  pendingToast:''
 }
 const listeners=new Set()

 function loadLocal(){
  const raw=readStore('account',null)
  const old=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}
  return Object.fromEntries(Object.entries(DEFAULTS).map(([k,v])=>[k,typeof old[k]==='string'?old[k]:v]))
 }
 let localProfile=loadLocal()

 function activeProfile(){
  if(auth.signedIn&&auth.user){
   return {
    id:auth.user.id||'',
    name:auth.user.name||DEFAULTS.name,
    nickname:auth.user.nickname||auth.user.name||DEFAULTS.name,
    role:auth.user.role??DEFAULTS.role,
    roleId:auth.user.roleId||'member',
    roleName:auth.user.roleName||'일반 회원',
    roleRank:typeof auth.user.roleRank==='number'?auth.user.roleRank:10,
    permissions:Array.isArray(auth.user.permissions)?auth.user.permissions:[],
    schoolLevel:auth.user.schoolLevel||'',
    bio:auth.user.bio||'',
    authProvider:auth.user.authProvider||'google',
    avatar:auth.user.avatar||'',
    avatarPreset:auth.user.avatarPreset||'user',
    email:auth.user.email||'',
    hasGoogleAvatar:Boolean(auth.user.hasGoogleAvatar)
   }
  }
  return {
   ...localProfile,
   id:'',
   nickname:localProfile.name,
   roleId:'',
   roleName:'게스트',
   roleRank:0,
   permissions:[],
   schoolLevel:'',
   bio:'',
   authProvider:'',
   email:'',
   hasGoogleAvatar:false
  }
 }
 function emit(){
  const snapshot=getSnapshot()
  for(const fn of listeners){try{fn(snapshot)}catch{}}
 }
 function getSnapshot(){
  return {
   ...activeProfile(),
   signedIn:auth.signedIn,
   enabled:auth.enabled,
   ready:auth.ready,
   providers:auth.providers,
   turnstile:auth.turnstile,
   syncing,
   lastSyncedAt,
   error:auth.error
  }
 }
 function saveLocal(patch){
  localProfile={...localProfile,...patch}
  const ok=saveStore('account',localProfile)
  syncHeaderButton()
  emit()
  return ok
 }
 function avatarHTML(size=20,cls='px-avatar-el'){
  const p=activeProfile()
  if(p.avatar){
   return `<img class="${cls} is-photo" src="${esc(p.avatar)}" width="${size}" height="${size}" alt="">`
  }
  const preset=PRESETS.some(([k])=>k===p.avatarPreset)?p.avatarPreset:'user'
  return `<span class="${cls} is-icon" aria-hidden="true">${icon(preset,Math.max(15,Math.round(size*0.62)))}</span>`
 }
 function safeReturnHash(explicit){
  const raw=typeof explicit==='string'?explicit:(location.hash||'#mypage')
  return /^#[a-zA-Z0-9/_-]{0,120}$/.test(raw)?raw:'#mypage'
 }
 function loginUrl(returnTo){
  return '/api/auth/google?returnTo='+encodeURIComponent(safeReturnHash(returnTo))
 }
 function userMenuHTML(){
  const p=activeProfile()
  const label=auth.signedIn?`${p.name} 계정 메뉴`:`${p.name} 메뉴`
  let popBody=''
  if(auth.signedIn){
   popBody=`<div class="px-user-pop-head">${avatarHTML(38,'px-user-pop-avatar')}<div><b>${esc(p.name)}</b><small>${esc(p.email||p.role)}</small></div></div>
    <div class="px-user-pop-list">
     <a href="#community" role="menuitem" class="px-user-pop-item">${icon('message-square',16)}<span>커뮤니티</span></a>
     <a href="#mypage" role="menuitem" class="px-user-pop-item">${icon('user',16)}<span>마이페이지</span></a>
     <a href="#mypage/preferences" role="menuitem" class="px-user-pop-item">${icon('sliders-horizontal',16)}<span>학습 환경</span></a>
     <a href="#saved" role="menuitem" class="px-user-pop-item">${icon('bookmark',16)}<span>보관함</span><em class="px-user-pop-badge">${saved.size}</em></a>
    </div>
    <div class="px-user-pop-foot">
     <button type="button" role="menuitem" class="px-user-pop-item is-danger" data-account-logout>${icon('log-out',16)}<span>로그아웃</span></button>
    </div>`
  }else{
   const googleRow=auth.enabled
    ?`<div class="px-user-pop-cta"><button type="button" class="px-google-btn is-compact" data-account-google>${GOOGLE_MARK}<span>Google 계정으로 로그인</span></button><a href="#mypage/profile" role="menuitem" class="px-user-pop-sublink">이메일 로그인 · 회원가입</a></div>`
    :''
   popBody=`<div class="px-user-pop-head">${avatarHTML(38,'px-user-pop-avatar')}<div><b>${esc(p.name)}</b><small>${auth.enabled?'로그인하면 기기 간 동기화됩니다':esc(p.role)}</small></div></div>
    ${googleRow}
    <div class="px-user-pop-list">
     <a href="#community" role="menuitem" class="px-user-pop-item">${icon('message-square',16)}<span>커뮤니티</span></a>
     <a href="#mypage" role="menuitem" class="px-user-pop-item">${icon('user',16)}<span>마이페이지</span></a>
     <a href="#mypage/preferences" role="menuitem" class="px-user-pop-item">${icon('sliders-horizontal',16)}<span>학습 환경</span></a>
     <a href="#saved" role="menuitem" class="px-user-pop-item">${icon('bookmark',16)}<span>보관함</span><em class="px-user-pop-badge">${saved.size}</em></a>
    </div>`
  }
  return `<div class="px-user-wrap">
   <button type="button" class="px-user-btn${auth.signedIn?' is-signed-in':''}" aria-label="${esc(label)}" aria-haspopup="menu" aria-expanded="${menuOpen}" aria-controls="userMenuPopover" data-user-toggle>${avatarHTML(32,'px-user-btn-avatar')}</button>
   <div id="userMenuPopover" class="px-user-popover" role="menu"${menuOpen?'':' hidden'}>${popBody}</div>
  </div>`
 }
 function syncHeaderButton(){
  const wrap=document.querySelector('#bar .px-user-wrap')
  if(!wrap)return
  const wasOpen=menuOpen
  wrap.outerHTML=userMenuHTML()
  menuOpen=wasOpen
  const pop=document.getElementById('userMenuPopover')
  const btn=document.querySelector('[data-user-toggle]')
  if(pop)pop.hidden=!menuOpen
  if(btn)btn.setAttribute('aria-expanded',String(menuOpen))
 }
 function closeMenu(returnFocus=false){
  if(!menuOpen)return
  menuOpen=false
  const pop=document.getElementById('userMenuPopover')
  const btn=document.querySelector('[data-user-toggle]')
  if(pop)pop.hidden=true
  if(btn){btn.setAttribute('aria-expanded','false');if(returnFocus)btn.focus({preventScroll:true})}
 }
 function toggleMenu(){
  menuOpen=!menuOpen
  const pop=document.getElementById('userMenuPopover')
  const btn=document.querySelector('[data-user-toggle]')
  if(pop)pop.hidden=!menuOpen
  if(btn)btn.setAttribute('aria-expanded',String(menuOpen))
  if(menuOpen)pop?.querySelector('a,button')?.focus({preventScroll:true})
 }
 function sectionOf(slug){
  return SECTIONS.find(([id])=>id===slug)||SECTIONS[0]
 }
 function readLocalLearning(){
  const rawProg=readStore('progress',null)
  const progress=rawProg&&rawProg.v===1&&rawProg.items&&typeof rawProg.items==='object'?rawProg:{v:1,items:{}}
  return {
   saved:[...saved].filter(id=>typeof id==='string'&&item(id)),
   progress,
   level:readStore('level','')==='expert'?'expert':'',
   large:Boolean(readStore('large',false))
  }
 }
 function applyLearningToLocal(next){
  const validSaved=(next.saved||[]).map(i=>Object.hasOwn(DATA.retired,i)?DATA.retired[i].slice(5):i).filter(i=>item(i))
  saved=new Set(validSaved)
  saveStore('save',[...saved])
  const countEl=document.getElementById('count')
  if(countEl)countEl.textContent=String(saved.size)
  const prog=next.progress&&next.progress.v===1&&next.progress.items?next.progress:{v:1,items:{}}
  saveStore('progress',prog)
  saveStore('level',next.level==='expert'?'expert':'')
  const large=Boolean(next.large)
  saveStore('large',large)
  document.body.classList.toggle('large',large)
 }
 function mergeProgress(localP,serverP){
  const out={v:1,items:{...(localP?.items||{}),...(serverP?.items||{})}}
  for(const [id,lEntry] of Object.entries(localP?.items||{})){
   const sEntry=serverP?.items?.[id]
   if(sEntry&&sEntry.h===lEntry.h){
    out.items[id]={h:sEntry.h,c:[...new Set([...(sEntry.c||[]),...(lEntry.c||[])])].sort((a,b)=>a-b)}
   }
  }
  return out
 }
 async function pushSync(){
  if(!auth.signedIn||!auth.enabled)return false
  clearTimeout(syncTimer);syncTimer=0
  syncing=true;emit()
  try{
   const payload=readLocalLearning()
   const r=await fetch('/api/auth/sync',{
    method:'PUT',
    credentials:'same-origin',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload),
    signal:AbortSignal.timeout(6000)
   })
   if(r.status===401){
    auth={...auth,signedIn:false,user:null}
    syncHeaderButton()
    return false
   }
   if(!r.ok)return false
   const data=await r.json()
   lastSyncedAt=data?.state?.updatedAt||Date.now()
   return true
  }catch{
   return false
  }finally{
   syncing=false;emit()
  }
 }
 function scheduleSync(){
  if(!auth.signedIn||!auth.enabled)return
  clearTimeout(syncTimer)
  syncTimer=setTimeout(()=>{void pushSync()},800)
 }
 async function reconcileAfterAuth(user,serverState){
  const prevOwner=readStore('accountOwner','')
  const local=readLocalLearning()
  let shouldPush=false
  let target=local
  if(!serverState){
   // 서버에 저장된 상태가 아직 없으면(신규 계정): 다른 계정 잔재가 아니면 로컬을 업로드합니다.
   target=prevOwner&&prevOwner!==user.id?{saved:[],progress:{v:1,items:{}},level:'',large:false}:local
   shouldPush=target.saved.length>0||Object.keys(target.progress.items).length>0||Boolean(target.level)||target.large
  }else if(!prevOwner){
   // 게스트에서 처음 로그인: 기존 브라우저 기록을 유실 없이 합집합 병합합니다.
   const mergedSaved=[...new Set([...(serverState.saved||[]),...local.saved])]
   const mergedProg=mergeProgress(local.progress,serverState.progress)
   const mergedLevel=serverState.level||local.level
   const mergedLarge=Boolean(serverState.large||local.large)
   target={saved:mergedSaved,progress:mergedProg,level:mergedLevel,large:mergedLarge}
   shouldPush=JSON.stringify(mergedSaved)!==JSON.stringify(serverState.saved||[])||
    JSON.stringify(mergedProg)!==JSON.stringify(serverState.progress||{v:1,items:{}})||
    mergedLevel!==(serverState.level||'')||mergedLarge!==Boolean(serverState.large)
  }else{
   // 동일 계정 재접속 또는 다른 계정 전환: 서버 상태를 기준으로 반영합니다.
   target={
    saved:serverState.saved||[],
    progress:serverState.progress||{v:1,items:{}},
    level:serverState.level||'',
    large:Boolean(serverState.large)
   }
  }
  saveStore('accountOwner',user.id)
  applyLearningToLocal(target)
  lastSyncedAt=serverState?.updatedAt||0
  if(shouldPush)await pushSync()
 }
 async function updateProfile(patch){
  if(auth.signedIn&&auth.enabled){
   const r=await fetch('/api/auth/profile',{
    method:'PATCH',
    credentials:'same-origin',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(patch),
    signal:AbortSignal.timeout(8000)
   })
   const data=await r.json().catch(()=>({}))
   if(!r.ok)throw Error(data?.error?.message||'프로필을 저장하지 못했습니다.')
   auth={...auth,user:data.user}
   syncHeaderButton()
   emit()
   return data.user
  }
  saveLocal(patch)
  return activeProfile()
 }
 function startLogin(returnTo){
  closeMenu(false)
  location.assign(loginUrl(returnTo))
 }
 async function refreshMe(){
  const r=await fetch('/api/auth/me',{credentials:'same-origin',signal:AbortSignal.timeout(5000)})
  if(!r.ok||!r.headers.get('content-type')?.includes('json'))return null
  const data=await r.json()
  const enabled=Boolean(data.enabled)
  auth={
   ...auth,
   enabled,
   ready:true,
   signedIn:Boolean(data.user),
   user:data.user||null,
   providers:data.providers||{google:enabled,email:enabled},
   turnstile:data.turnstile||{enabled:false,siteKey:''}
  }
  if(data.user)await reconcileAfterAuth(data.user,data.state||null)
  syncHeaderButton()
  emit()
  return data
 }
 async function registerEmail(payload){
  const r=await fetch('/api/auth/register',{
   method:'POST',
   credentials:'same-origin',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify(payload),
   signal:AbortSignal.timeout(10000)
  })
  const data=await r.json().catch(()=>({}))
  if(!r.ok)throw Error(data?.error?.message||'회원가입에 실패했습니다.')
  auth={...auth,signedIn:true,user:data.user,error:''}
  await reconcileAfterAuth(data.user,null)
  syncHeaderButton()
  emit()
  say('회원가입이 완료되었습니다.')
  return data.user
 }
 async function loginEmail(payload){
  const r=await fetch('/api/auth/login',{
   method:'POST',
   credentials:'same-origin',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify(payload),
   signal:AbortSignal.timeout(10000)
  })
  const data=await r.json().catch(()=>({}))
  if(!r.ok)throw Error(data?.error?.message||'로그인에 실패했습니다.')
  auth={...auth,signedIn:true,user:data.user,error:''}
  await refreshMe().catch(()=>null)
  syncHeaderButton()
  emit()
  say('이메일 계정으로 로그인했습니다.')
  return data.user
 }
 function ensureTurnstileScript(){
  if(window.turnstile?.render)return Promise.resolve(window.turnstile)
  if(turnstilePromise)return turnstilePromise
  turnstilePromise=new Promise((resolve,reject)=>{
   const el=document.createElement('script')
   el.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
   el.async=true
   el.defer=true
   el.onload=()=>{
    if(window.turnstile?.render)resolve(window.turnstile)
    else reject(Error('Turnstile을 초기화하지 못했습니다.'))
   }
   el.onerror=()=>{turnstilePromise=null;reject(Error('보안 확인 스크립트를 불러오지 못했습니다.'))}
   document.head.append(el)
  })
  return turnstilePromise
 }
 function mountTurnstile(container,action,onChange){
  let token='',widgetId=null,disposed=false
  const notify=v=>{token=v||'';try{onChange?.(token)}catch{}}
  if(!container||!auth.turnstile?.enabled||!auth.turnstile?.siteKey){
   return {required:false,getToken:()=>'',reset(){},destroy(){}}
  }
  container.innerHTML='<p class="px-mp-help">보안 확인을 불러오는 중입니다.</p>'
  ensureTurnstileScript().then(ts=>{
   if(disposed||!container.isConnected)return
   container.innerHTML=''
   widgetId=ts.render(container,{
    sitekey:auth.turnstile.siteKey,
    action,
    theme:'light',
    callback:t=>notify(t),
    'expired-callback':()=>notify(''),
    'error-callback':()=>notify('')
   })
  }).catch(()=>{
   if(!disposed&&container.isConnected){
    container.innerHTML='<p class="px-mp-help">보안 확인을 불러오지 못했습니다. 새로고침 후 다시 시도해 주십시오.</p>'
   }
  })
  return {
   required:true,
   getToken:()=>token,
   reset(){
    notify('')
    if(widgetId!=null&&window.turnstile?.reset){try{window.turnstile.reset(widgetId)}catch{}}
   },
   destroy(){
    disposed=true
    if(widgetId!=null&&window.turnstile?.remove){try{window.turnstile.remove(widgetId)}catch{}}
    widgetId=null
   }
  }
 }
 async function logout(clearLocal=false){
  closeMenu(false)
  clearTimeout(syncTimer);syncTimer=0
  try{
   await fetch('/api/auth/logout',{
    method:'POST',
    credentials:'same-origin',
    signal:AbortSignal.timeout(5000)
   })
  }catch{}
  auth={...auth,signedIn:false,user:null,error:''}
  lastSyncedAt=0
  saveStore('accountOwner','')
  if(clearLocal){
   localProfile={...DEFAULTS}
   saveStore('account',localProfile)
   applyLearningToLocal({saved:[],progress:{v:1,items:{}},level:readStore('level',''),large:false})
   readingMemory?.clear?.()
  }
  syncHeaderButton()
  emit()
  say(clearLocal?'로그아웃하고 이 기기의 기록을 지웠습니다.':'로그아웃했습니다.')
  if(pathNow.startsWith('mypage')||pathNow.startsWith('community')||pathNow==='saved'){pathNow='';render()}
 }
 async function deleteAccount(){
  const r=await fetch('/api/auth/account',{
   method:'DELETE',
   credentials:'same-origin',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({confirm:true}),
   signal:AbortSignal.timeout(8000)
  })
  const data=await r.json().catch(()=>({}))
  if(!r.ok)throw Error(data?.error?.message||'계정을 삭제하지 못했습니다.')
  clearTimeout(syncTimer);syncTimer=0
  auth={...auth,signedIn:false,user:null,error:''}
  lastSyncedAt=0
  localProfile={...DEFAULTS}
  saveStore('account',localProfile)
  saveStore('accountOwner','')
  applyLearningToLocal({saved:[],progress:{v:1,items:{}},level:readStore('level',''),large:false})
  readingMemory?.clear?.()
  syncHeaderButton()
  emit()
  say('계정과 서버 데이터를 모두 삭제했습니다.')
  pathNow='';render()
 }
 function consumeUrlAuthStatus(){
  if(!location.search)return
  const sp=new URLSearchParams(location.search)
  const ok=sp.get('auth')
  const err=sp.get('auth_error')
  if(!ok&&!err)return
  sp.delete('auth');sp.delete('auth_error')
  const qs=sp.toString()
  try{history.replaceState(history.state,'',location.pathname+(qs?'?'+qs:'')+location.hash)}catch{}
  if(ok==='ok')auth.pendingToast='Google 계정으로 로그인했습니다.'
  if(err)auth.error=AUTH_ERRORS[err]||AUTH_ERRORS.oauth_error
 }
 async function bootstrap(){
  consumeUrlAuthStatus()
  if(location.protocol==='file:'||window.PX_AUTH_ENDPOINT===false){
   auth={...auth,enabled:false,ready:true}
   emit()
   return
  }
  try{
   const data=await refreshMe()
   if(!data)auth={...auth,enabled:false,ready:true}
  }catch{
   auth={...auth,enabled:false,ready:true}
  }
  syncHeaderButton()
  emit()
  if(auth.pendingToast&&auth.signedIn){
   say(auth.pendingToast)
   auth.pendingToast=''
  }else if(auth.error){
   say(auth.error)
  }
  if(pathNow.startsWith('mypage')||pathNow.startsWith('community')||pathNow==='saved'){pathNow='';render()}
 }
 void bootstrap()

 function mypageHTML(slug='profile'){
  if(window.PX_MYPAGE?.html)return window.PX_MYPAGE.html(slug)
  const sec=sectionOf(slug)
  return `${pageIntro('마이페이지',sec[3])}<p class="px-mp-help">마이페이지를 불러오는 중입니다.</p>`
 }
 function mountMypage(){
  return window.PX_MYPAGE?.mount?window.PX_MYPAGE.mount():()=>{}
 }
 return {
  DEFAULTS,
  PRESETS,
  SECTIONS,
  GOOGLE_MARK,
  get:getSnapshot,
  isOpen:()=>menuOpen,
  avatarHTML,
  userMenuHTML,
  syncHeaderButton,
  closeMenu,
  toggleMenu,
  sectionOf,
  loginUrl,
  startLogin,
  registerEmail,
  loginEmail,
  mountTurnstile,
  logout,
  updateProfile,
  deleteAccount,
  syncNow:pushSync,
  scheduleSync,
  clearError(){auth.error='';emit()},
  resetLocal(){saveLocal({...DEFAULTS})},
  mypageHTML,
  mountMypage,
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
 }
})()
window.PXAccount=pxAccount
