'use strict'
// 우측 상단 사용자 메뉴 · 마이페이지(프로필 아이콘·비밀번호 변경·학습 환경·데이터)
// 브라우저 로컬 저장소(px-guide-account)에 보관하며, 추후 서버 인증 API로 교체하기 쉽게 분리했습니다.
const pxAccount=(()=>{
 const DEFAULTS={
  signedIn:true,
  name:'선생님',
  email:'teacher@playx.school',
  role:'수업 게임 제작자',
  avatar:'',
  avatarPreset:'user',
  passwordHash:'',
  passwordUpdatedAt:0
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
  ['profile','프로필 설정','user','프로필 아이콘과 기본 정보를 관리합니다.'],
  ['password','비밀번호 변경','lock','계정 비밀번호를 설정하거나 변경합니다.'],
  ['preferences','학습 환경','sliders-horizontal','보기 수준과 본문 글자 크기를 조절합니다.'],
  ['data','데이터 및 계정','shield-check','이 브라우저에 저장된 기록과 로그인 상태를 관리합니다.']
 ]
 let menuOpen=false
 const listeners=new Set()

 function load(){
  const raw=readStore('account',null)
  return {...DEFAULTS,...(raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{})}
 }
 let state=load()

 function emit(){
  for(const fn of listeners){try{fn(state)}catch{}}
 }
 function save(patch){
  state={...state,...patch}
  const ok=saveStore('account',state)
  syncHeaderButton()
  emit()
  return ok
 }
 async function hashSecret(text){
  const data=new TextEncoder().encode('px-local-v1:'+text)
  if(crypto?.subtle?.digest){
   const buf=await crypto.subtle.digest('SHA-256',data)
   return Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('')
  }
  let h=2166136261
  for(const b of data){h^=b;h=Math.imul(h,16777619)}
  return (h>>>0).toString(16)
 }
 function avatarHTML(size=20,cls='px-avatar-el'){
  if(state.signedIn&&state.avatar){
   return `<img class="${cls} is-photo" src="${esc(state.avatar)}" width="${size}" height="${size}" alt="">`
  }
  const preset=state.signedIn&&PRESETS.some(([k])=>k===state.avatarPreset)?state.avatarPreset:'user'
  return `<span class="${cls} is-icon" aria-hidden="true">${icon(preset,Math.max(15,Math.round(size*0.62)))}</span>`
 }
 function userMenuHTML(){
  const label=state.signedIn?`${state.name} 계정 메뉴`:'계정 메뉴 (로그아웃됨)'
  const popBody=state.signedIn
   ?`<div class="px-user-pop-head">${avatarHTML(38,'px-user-pop-avatar')}<div><b>${esc(state.name)}</b><small>${esc(state.email)}</small></div></div>
     <div class="px-user-pop-list">
      <a href="#mypage" role="menuitem" class="px-user-pop-item">${icon('user',16)}<span>마이페이지</span></a>
      <a href="#mypage/password" role="menuitem" class="px-user-pop-item">${icon('lock',16)}<span>비밀번호 변경</span></a>
      <a href="#saved" role="menuitem" class="px-user-pop-item">${icon('bookmark',16)}<span>보관함</span><em class="px-user-pop-badge">${saved.size}</em></a>
     </div>
     <div class="px-user-pop-foot">
      <button type="button" role="menuitem" class="px-user-pop-item is-danger" data-account-logout>${icon('log-out',16)}<span>로그아웃</span></button>
     </div>`
   :`<div class="px-user-pop-head is-out">${icon('user',20)}<div><b>로그아웃 상태</b><small>브라우저 프로필에 다시 연결할 수 있습니다.</small></div></div>
     <div class="px-user-pop-list">
      <button type="button" role="menuitem" class="px-user-pop-item" data-account-login>${icon('log-in',16)}<span>다시 로그인</span></button>
      <a href="#mypage" role="menuitem" class="px-user-pop-item">${icon('user',16)}<span>마이페이지</span></a>
     </div>`
  return `<div class="px-user-wrap">
   <button type="button" class="px-user-btn${state.signedIn?'':' is-out'}" aria-label="${esc(label)}" aria-haspopup="menu" aria-expanded="${menuOpen}" aria-controls="userMenuPopover" data-user-toggle>${avatarHTML(32,'px-user-btn-avatar')}</button>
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
 function logout(){
  closeMenu(false)
  save({signedIn:false})
  say('로그아웃했습니다.')
  if(pathNow.startsWith('mypage')){pathNow='';render()}
 }
 function login(){
  closeMenu(false)
  save({signedIn:true})
  say(`${state.name} 프로필로 다시 연결했습니다.`)
  if(pathNow.startsWith('mypage')){pathNow='';render()}
 }
 function sectionOf(slug){
  return SECTIONS.find(([id])=>id===slug)||SECTIONS[0]
 }
 function mypageHTML(sectionSlug='profile'){
  const sec=sectionOf(sectionSlug)
  const sid=sec[0]
  if(!state.signedIn){
   return `${pageIntro('마이페이지','프로필 아이콘과 계정 설정을 관리합니다.')}
   <section class="px-mp-card px-mp-logged-out">
    <div class="px-mp-out-icon">${icon('user',28)}</div>
    <h2>현재 로그아웃 상태입니다</h2>
    <p>이 브라우저에 저장된 프로필로 다시 로그인하면 프로필 아이콘 설정과 비밀번호 변경을 이용할 수 있습니다.</p>
    <div class="px-mp-actions">
     <button type="button" class="px-btn-primary" data-account-login>${icon('log-in',17)}다시 로그인하기</button>
     <a href="#home" class="px-btn-secondary">가이드 홈으로</a>
    </div>
   </section>`
  }
  const sideNav=SECTIONS.map(([id,label,ic])=>`<a href="#mypage/${id}" class="px-mp-nav-link"${id===sid?' aria-current="page"':''}>${icon(ic,17)}<span>${esc(label)}</span>${icon('chevron-right',15)}</a>`).join('')
  let body=''
  if(sid==='profile'){
   const presetBtns=PRESETS.map(([key,title])=>`<button type="button" class="px-mp-preset" data-avatar-preset="${key}" aria-pressed="${!state.avatar&&state.avatarPreset===key}" aria-label="${esc(title)} 아이콘 선택">${icon(key,18)}<span>${esc(title)}</span></button>`).join('')
   body=`<section class="px-mp-card">
    <div class="px-mp-card-head"><h2>프로필 아이콘</h2><p>상단 메뉴와 AI 채팅창의 내 프로필 아이콘에 함께 반영됩니다.</p></div>
    <div class="px-mp-avatar-row">
     <div class="px-mp-avatar-preview">${avatarHTML(76,'px-mp-avatar-lg')}</div>
     <div class="px-mp-avatar-controls">
      <div class="px-mp-actions">
       <label class="px-btn-primary px-mp-upload-btn">${icon('upload',16)}<span>이미지 업로드</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-avatar-file hidden></label>
       ${state.avatar?`<button type="button" class="px-btn-secondary" data-avatar-clear>${icon('trash',16)}이미지 삭제</button>`:''}
      </div>
      <p class="px-mp-help">PNG·JPG·WebP 이미지를 올리면 160×160 정사각형으로 자동 최적화되어 저장됩니다.</p>
     </div>
    </div>
    <div class="px-mp-preset-block">
     <span class="px-mp-label">기본 아이콘 선택</span>
     <div class="px-mp-presets">${presetBtns}</div>
    </div>
   </section>
   <section class="px-mp-card">
    <div class="px-mp-card-head"><h2>기본 정보</h2><p>가이드북 화면에 표시되는 표시 이름과 소개입니다.</p></div>
    <form class="px-mp-form" data-mp-profile-form>
     <label class="px-mp-field"><span>이름</span><input type="text" name="name" maxlength="24" required value="${esc(state.name)}" placeholder="예: 김교사"></label>
     <label class="px-mp-field"><span>이메일</span><input type="email" name="email" maxlength="64" value="${esc(state.email)}" placeholder="teacher@playx.school"></label>
     <label class="px-mp-field"><span>역할 · 한 줄 소개</span><input type="text" name="role" maxlength="48" value="${esc(state.role)}" placeholder="예: 초등 수업 게임 제작"></label>
     <div class="px-mp-form-foot">
      <p class="px-mp-status" role="status" aria-live="polite"></p>
      <button type="submit" class="px-btn-primary">${icon('check',16)}변경 사항 저장</button>
     </div>
    </form>
   </section>`
  }else if(sid==='password'){
   const hasPw=!!state.passwordHash
   const updatedText=state.passwordUpdatedAt?new Date(state.passwordUpdatedAt).toLocaleString('ko-KR'):'아직 설정되지 않았습니다.'
   body=`<section class="px-mp-card">
    <div class="px-mp-card-head"><h2>비밀번호 변경</h2><p>${hasPw?'현재 비밀번호를 확인한 뒤 새 비밀번호로 변경합니다.':'현재 로컬 프로필에 비밀번호가 설정되어 있지 않습니다. 새 비밀번호를 바로 등록할 수 있습니다.'}</p></div>
    <p class="px-mp-meta">최근 변경: <b>${esc(updatedText)}</b></p>
    <form class="px-mp-form" data-mp-password-form>
     ${hasPw?'<label class="px-mp-field"><span>현재 비밀번호</span><input type="password" name="current" autocomplete="current-password" required placeholder="현재 비밀번호 입력"></label>':''}
     <label class="px-mp-field"><span>새 비밀번호</span><input type="password" name="next" autocomplete="new-password" minlength="8" required placeholder="8자 이상 입력"></label>
     <label class="px-mp-field"><span>새 비밀번호 확인</span><input type="password" name="confirm" autocomplete="new-password" minlength="8" required placeholder="새 비밀번호 다시 입력"></label>
     <div class="px-mp-form-foot">
      <p class="px-mp-status" role="status" aria-live="polite"></p>
      <button type="submit" class="px-btn-primary">${icon('lock',16)}비밀번호 변경</button>
     </div>
    </form>
   </section>`
  }else if(sid==='preferences'){
   const large=document.body.classList.contains('large')
   const lv=LEVEL_LABELS[getLevel()||'expert']||'전문가'
   body=`<section class="px-mp-card">
    <div class="px-mp-card-head"><h2>학습 환경</h2><p>가이드북 읽기 화면과 수준 설정을 관리합니다.</p></div>
    <div class="px-mp-rows">
     <div class="px-mp-row">
      <div><b>현재 보기 수준</b><small>현재 ${esc(lv)} 가이드북으로 보고 있습니다.</small></div>
      <button type="button" class="px-btn-secondary" data-level-reset>수준 다시 선택</button>
     </div>
     <div class="px-mp-row">
      <div><b>본문 글자 크게 보기</b><small>${large?'현재 큰 글자 모드가 켜져 있습니다.':'기본 크기로 표시하고 있습니다.'}</small></div>
      <button type="button" class="px-btn-secondary" data-mp-toggle-large aria-pressed="${large}">${large?'기본 크기로':'글자 키우기'}</button>
     </div>
     <div class="px-mp-row">
      <div><b>보관한 글</b><small>현재 ${saved.size}편의 글을 보관함에 담아 두었습니다.</small></div>
      <a href="#saved" class="px-btn-secondary">보관함 열기</a>
     </div>
    </div>
   </section>`
  }else{
   body=`<section class="px-mp-card">
    <div class="px-mp-card-head"><h2>데이터 및 계정</h2><p>모든 프로필 정보는 이 브라우저에만 저장되며 외부 서버로 전송되지 않습니다.</p></div>
    <div class="px-mp-rows">
     <div class="px-mp-row">
      <div><b>프로필 초기화</b><small>이름, 아이콘, 비밀번호 설정을 기본 상태로 되돌립니다.</small></div>
      <button type="button" class="px-btn-secondary" data-mp-reset>초기화</button>
     </div>
     <div class="px-mp-row">
      <div><b>로그아웃</b><small>현재 브라우저 세션에서 로그아웃합니다.</small></div>
      <button type="button" class="px-btn-secondary px-mp-danger-btn" data-account-logout>${icon('log-out',16)}로그아웃</button>
     </div>
    </div>
   </section>`
  }
  return `${pageIntro('마이페이지',sec[3])}
  <div class="px-mp-layout">
   <aside class="px-mp-side" aria-label="마이페이지 섹션">
    <div class="px-mp-side-profile">
     ${avatarHTML(44,'px-mp-side-avatar')}
     <div><b>${esc(state.name)}</b><small>${esc(state.role)}</small></div>
    </div>
    <nav class="px-mp-nav">${sideNav}</nav>
   </aside>
   <div class="px-mp-body">${body}</div>
  </div>`
 }
 function resizeAvatar(file){
  return new Promise((resolve,reject)=>{
   const url=URL.createObjectURL(file)
   const img=new Image()
   img.onload=()=>{
    try{
     const size=160,c=document.createElement('canvas')
     c.width=c.height=size
     const ctx=c.getContext('2d')
     const side=Math.min(img.naturalWidth,img.naturalHeight)
     const sx=(img.naturalWidth-side)/2,sy=(img.naturalHeight-side)/2
     ctx.drawImage(img,sx,sy,side,side,0,0,size,size)
     let out=c.toDataURL('image/webp',0.86)
     if(!out.startsWith('data:image/webp'))out=c.toDataURL('image/jpeg',0.86)
     URL.revokeObjectURL(url)
     resolve(out)
    }catch(err){URL.revokeObjectURL(url);reject(err)}
   }
   img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('이미지를 읽지 못했습니다.'))}
   img.src=url
  })
 }
 function mountMypage(){
  const layout=main.querySelector('.px-mp-layout')
  if(!layout)return ()=>{}
  const onChange=async e=>{
   const input=e.target.closest('[data-avatar-file]')
   if(!input||!input.files?.[0])return
   const file=input.files[0]
   if(file.size>5*1024*1024){say('5MB 이하의 이미지를 선택해 주십시오.');input.value='';return}
   try{
    const dataUrl=await resizeAvatar(file)
    save({avatar:dataUrl})
    say('프로필 아이콘을 변경했습니다.')
    pathNow='';render()
   }catch{
    say('이미지 파일을 처리하지 못했습니다.')
   }
  }
  const onClick=e=>{
   const preset=e.target.closest('[data-avatar-preset]')
   if(preset){
    save({avatar:'',avatarPreset:preset.dataset.avatarPreset})
    say('프로필 아이콘을 변경했습니다.')
    pathNow='';render()
    return
   }
   if(e.target.closest('[data-avatar-clear]')){
    save({avatar:''})
    say('프로필 이미지를 삭제하고 기본 아이콘으로 되돌렸습니다.')
    pathNow='';render()
    return
   }
   if(e.target.closest('[data-mp-toggle-large]')){
    const large=document.body.classList.toggle('large')
    saveStore('large',large)
    say(large?'본문 글자를 키웠습니다.':'기본 글자 크기입니다.')
    pathNow='';render()
    return
   }
   const resetBtn=e.target.closest('[data-mp-reset]')
   if(resetBtn){
    if(resetBtn.dataset.sure){
     save({...DEFAULTS})
     say('프로필 설정을 초기화했습니다.')
     pathNow='';render()
    }else{
     resetBtn.dataset.sure='1'
     resetBtn.textContent='한 번 더 누르면 초기화'
    }
   }
  }
  const onSubmit=async e=>{
   const pForm=e.target.closest('[data-mp-profile-form]')
   if(pForm){
    e.preventDefault()
    const fd=new FormData(pForm)
    const name=String(fd.get('name')||'').trim()
    const email=String(fd.get('email')||'').trim()
    const role=String(fd.get('role')||'').trim()
    const status=pForm.querySelector('.px-mp-status')
    if(!name){if(status)status.textContent='이름을 입력해 주십시오.';return}
    save({name,email,role})
    if(status)status.textContent='프로필 정보를 저장했습니다.'
    say('프로필 정보를 저장했습니다.')
    const sideB=layout.querySelector('.px-mp-side-profile b')
    const sideS=layout.querySelector('.px-mp-side-profile small')
    if(sideB)sideB.textContent=name
    if(sideS)sideS.textContent=role
    return
   }
   const pwForm=e.target.closest('[data-mp-password-form]')
   if(pwForm){
    e.preventDefault()
    const fd=new FormData(pwForm)
    const cur=String(fd.get('current')||'')
    const next=String(fd.get('next')||'')
    const confirm=String(fd.get('confirm')||'')
    const status=pwForm.querySelector('.px-mp-status')
    const setMsg=(msg,err=false)=>{if(status){status.textContent=msg;status.classList.toggle('is-err',err)}}
    if(state.passwordHash){
     const curHash=await hashSecret(cur)
     if(curHash!==state.passwordHash){setMsg('현재 비밀번호가 일치하지 않습니다.',true);return}
    }
    if(next.length<8){setMsg('새 비밀번호는 8자 이상으로 입력해 주십시오.',true);return}
    if(next!==confirm){setMsg('새 비밀번호 확인이 일치하지 않습니다.',true);return}
    const nextHash=await hashSecret(next)
    save({passwordHash:nextHash,passwordUpdatedAt:Date.now()})
    pwForm.reset()
    setMsg('비밀번호를 변경했습니다.')
    say('비밀번호를 변경했습니다.')
    pathNow='';render()
   }
  }
  layout.addEventListener('change',onChange)
  layout.addEventListener('click',onClick)
  layout.addEventListener('submit',onSubmit)
  return ()=>{
   layout.removeEventListener('change',onChange)
   layout.removeEventListener('click',onClick)
   layout.removeEventListener('submit',onSubmit)
  }
 }
 return {
  get:()=>({...state}),
  isOpen:()=>menuOpen,
  avatarHTML,
  userMenuHTML,
  closeMenu,
  toggleMenu,
  logout,
  login,
  mypageHTML,
  mountMypage,
  sectionOf,
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
 }
})()
window.PXAccount=pxAccount
