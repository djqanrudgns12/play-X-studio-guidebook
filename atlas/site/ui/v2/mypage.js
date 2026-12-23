'use strict'
// 마이페이지 지연 로드 모듈 (scripts/mypage.js)
window.PX_MYPAGE=(()=>{
 const SCHOOLS=[['','선택 안 함'],['elementary','초등학교'],['middle','중학교'],['high','고등학교'],['other','기타']]
 let authMode='login'

 function formatTime(ms){
  if(!ms)return '동기화 대기 중'
  try{return new Date(ms).toLocaleString('ko-KR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}
  catch{return '방금 전'}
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
     let out=c.toDataURL('image/webp',0.84)
     if(!out.startsWith('data:image/webp'))out=c.toDataURL('image/jpeg',0.84)
     URL.revokeObjectURL(url)
     resolve(out)
    }catch(err){URL.revokeObjectURL(url);reject(err)}
   }
   img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('이미지를 읽지 못했습니다.'))}
   img.src=url
  })
 }
 function schoolOptionsHTML(selected){
  return SCHOOLS.map(([v,l])=>`<option value="${v}"${selected===v?' selected':''}>${l}</option>`).join('')
 }
 function emailAuthHTML(){
  const isReg=authMode==='register'
  return `<div class="px-mp-auth-sep"><span>또는 이메일 계정으로 시작하기</span></div>
   <div class="px-mp-auth-tabs" role="tablist" aria-label="이메일 인증 방식">
    <button type="button" role="tab" class="px-mp-auth-tab" aria-selected="${!isReg}" data-mp-auth-tab="login">${icon('log-in',15)}<span>이메일 로그인</span></button>
    <button type="button" role="tab" class="px-mp-auth-tab" aria-selected="${isReg}" data-mp-auth-tab="register">${icon('user-plus',15)}<span>이메일 회원가입</span></button>
   </div>
   ${isReg
    ?`<form class="px-mp-form px-mp-auth-form" data-mp-auth-form="register">
      <div class="px-mp-grid2">
       <label class="px-mp-field"><span>이메일</span><input type="email" name="email" autocomplete="email" required maxlength="254" placeholder="teacher@school.kr"></label>
       <label class="px-mp-field"><span>비밀번호</span><input type="password" name="password" autocomplete="new-password" required minlength="8" maxlength="128" placeholder="영문·숫자·특수문자 중 2종, 8자 이상"></label>
      </div>
      <div class="px-mp-grid3">
       <label class="px-mp-field"><span>이름</span><input type="text" name="name" autocomplete="name" required maxlength="24" placeholder="예: 김교사"></label>
       <label class="px-mp-field"><span>닉네임 (선택)</span><input type="text" name="nickname" minlength="2" maxlength="24" placeholder="게시판 표시 이름"></label>
       <label class="px-mp-field"><span>학교급 (선택)</span><select name="schoolLevel">${schoolOptionsHTML('')}</select></label>
      </div>
      <div class="px-turnstile-slot" data-turnstile-slot="register"></div>
      <div class="px-mp-form-foot">
       <p class="px-mp-status" data-mp-auth-status role="status" aria-live="polite"></p>
       <button type="submit" class="px-btn-primary">${icon('user-plus',16)}회원가입</button>
      </div>
     </form>`
    :`<form class="px-mp-form px-mp-auth-form" data-mp-auth-form="login">
      <div class="px-mp-grid2">
       <label class="px-mp-field"><span>이메일</span><input type="email" name="email" autocomplete="email" required maxlength="254" placeholder="teacher@school.kr"></label>
       <label class="px-mp-field"><span>비밀번호</span><input type="password" name="password" autocomplete="current-password" required maxlength="128" placeholder="비밀번호 입력"></label>
      </div>
      <div class="px-turnstile-slot" data-turnstile-slot="login"></div>
      <div class="px-mp-form-foot">
       <p class="px-mp-status" data-mp-auth-status role="status" aria-live="polite"></p>
       <button type="submit" class="px-btn-primary">${icon('log-in',16)}이메일로 로그인</button>
      </div>
     </form>`}`
 }
 function accountCardHTML(st,showEmailForm=true){
  const banner=st.error?`<div class="px-mp-banner" role="alert"><span>${esc(st.error)}</span><button type="button" class="bare" data-mp-clear-error aria-label="안내 닫기">${icon('x',16)}</button></div>`:''
  if(st.signedIn){
   const providerLabel=st.authProvider==='email'?'이메일 인증 계정':'Google OAuth 2.0 인증 계정'
   return `${banner}<section class="px-mp-card">
    <div class="px-mp-card-head">
     <div class="px-mp-head-row">
      <h2>계정 연결됨</h2>
      <div class="px-mp-pills">
       <span class="px-mp-role-pill">${icon('shield',14)}<span>${esc(st.roleName||'일반 회원')}</span></span>
       <span class="px-mp-sync-pill">${icon('check',14)}<span>${st.syncing?'동기화 중':esc(formatTime(st.lastSyncedAt))}</span></span>
      </div>
     </div>
     <p>프로필, 보관함, 완료 확인표, 학습 환경과 커뮤니티 활동이 계정에 안전하게 저장됩니다.</p>
    </div>
    <div class="px-mp-rows">
     <div class="px-mp-row">
      <div><b>${esc(st.email)}</b><small>${esc(providerLabel)}</small></div>
      <div class="px-mp-actions">
       <a href="#community" class="px-btn-secondary">${icon('message-square',15)}커뮤니티</a>
       <button type="button" class="px-btn-secondary" data-mp-sync>${icon('refresh-cw',15)}지금 동기화</button>
       <button type="button" class="px-btn-secondary" data-account-logout>${icon('log-out',15)}로그아웃</button>
      </div>
     </div>
    </div>
   </section>`
  }
  if(st.enabled){
   return `${banner}<section class="px-mp-card">
    <div class="px-mp-card-head"><h2>로그인 · 회원가입</h2><p>로그인하면 보관함, 완료 확인표, 프로필을 여러 기기에서 이어 쓰고 커뮤니티에 글을 작성할 수 있습니다.</p></div>
    <div class="px-mp-actions">
     <button type="button" class="px-google-btn" data-account-google>${pxAccount.GOOGLE_MARK}<span>Google 계정으로 로그인</span></button>
    </div>
    ${showEmailForm?emailAuthHTML():''}
    <p class="px-mp-help">기본 프로필과 이메일만 사용하며 광고·외부 공유에 쓰지 않습니다. <a href="privacy.html">개인정보처리방침</a> · <a href="terms.html">이용약관</a></p>
   </section>`
  }
  return banner
 }
 function html(sectionSlug='profile'){
  const st=pxAccount.get()
  const sec=pxAccount.sectionOf(sectionSlug)
  const sid=sec[0]
  const sideNav=pxAccount.SECTIONS.map(([id,label,ic])=>`<a href="#mypage/${id}" class="px-mp-nav-link"${id===sid?' aria-current="page"':''}>${icon(ic,17)}<span>${esc(label)}</span>${icon('chevron-right',15)}</a>`).join('')
  let body=''
  if(sid==='profile'){
   const presetBtns=pxAccount.PRESETS.map(([key,title])=>`<button type="button" class="px-mp-preset" data-avatar-preset="${key}" aria-pressed="${!st.avatar&&st.avatarPreset===key}" aria-label="${esc(title)} 아이콘 선택">${icon(key,18)}<span>${esc(title)}</span></button>`).join('')
   const restoreBtn=st.signedIn&&st.hasGoogleAvatar?`<button type="button" class="px-btn-secondary" data-avatar-google>Google 사진 복원</button>`:''
   body=`${accountCardHTML(st,true)}
   <section class="px-mp-card">
    <div class="px-mp-card-head"><h2>프로필 아이콘</h2><p>상단 메뉴, AI 채팅창, 커뮤니티 작성자 프로필에 함께 반영됩니다.</p></div>
    <div class="px-mp-avatar-row">
     <div class="px-mp-avatar-preview">${pxAccount.avatarHTML(76,'px-mp-avatar-lg')}</div>
     <div class="px-mp-avatar-controls">
      <div class="px-mp-actions">
       <label class="px-btn-primary px-mp-upload-btn">${icon('upload',16)}<span>이미지 업로드</span><input type="file" accept="image/png,image/jpeg,image/webp" data-avatar-file hidden></label>
       ${restoreBtn}
       ${st.avatar?`<button type="button" class="px-btn-secondary" data-avatar-clear>${icon('trash',16)}이미지 삭제</button>`:''}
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
    <div class="px-mp-card-head"><h2>기본 정보</h2><p>사용자 메뉴와 마이페이지, 게시판에 보이는 이름과 소개입니다.</p></div>
    <form class="px-mp-form" data-mp-profile-form>
     ${st.signedIn?`<label class="px-mp-field"><span>연결된 이메일</span><input type="email" value="${esc(st.email)}" readonly disabled></label>`:''}
     <div class="px-mp-grid2">
      <label class="px-mp-field"><span>이름</span><input type="text" name="name" maxlength="24" required value="${esc(st.name)}" placeholder="예: 김교사"></label>
      ${st.signedIn?`<label class="px-mp-field"><span>닉네임</span><input type="text" name="nickname" minlength="2" maxlength="24" required value="${esc(st.nickname)}" placeholder="게시판 표시 이름"></label>`:''}
     </div>
     <div class="px-mp-grid2">
      <label class="px-mp-field"><span>역할 · 한 줄 소개</span><input type="text" name="role" maxlength="48" value="${esc(st.role)}" placeholder="예: 초등 수업 게임 제작"></label>
      ${st.signedIn?`<label class="px-mp-field"><span>학교급</span><select name="schoolLevel">${schoolOptionsHTML(st.schoolLevel)}</select></label>`:''}
     </div>
     <div class="px-mp-form-foot">
      <p class="px-mp-status" role="status" aria-live="polite"></p>
      <button type="submit" class="px-btn-primary">${icon('check',16)}변경 사항 저장</button>
     </div>
    </form>
   </section>`
  }else if(sid==='preferences'){
   const large=document.body.classList.contains('large')
   const lv=LEVEL_LABELS[getLevel()||'expert']||'전문가'
   body=`<section class="px-mp-card">
    <div class="px-mp-card-head">
     <div class="px-mp-head-row"><h2>학습 환경</h2>${st.signedIn?'<span class="px-mp-sync-pill">계정 자동 동기화</span>':''}</div>
     <p>가이드북 읽기 화면과 수준 설정을 관리합니다.</p>
    </div>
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
   if(st.signedIn){
    body=`<section class="px-mp-card">
     <div class="px-mp-card-head"><h2>공용 컴퓨터와 세션 관리</h2><p>교실·실습실 공용 컴퓨터에서 사용했다면 사용 후 로그아웃하고 이 기기의 기록을 함께 지우십시오.</p></div>
     <div class="px-mp-rows">
      <div class="px-mp-row">
       <div><b>학습 데이터 동기화</b><small>마지막 동기화: ${esc(formatTime(st.lastSyncedAt))}</small></div>
       <button type="button" class="px-btn-secondary" data-mp-sync>${icon('refresh-cw',15)}지금 동기화</button>
      </div>
      <div class="px-mp-row">
       <div>
        <b>로그아웃</b>
        <label class="px-mp-check"><input type="checkbox" data-mp-clear-local><span>이 기기에 남은 보관함·완료 확인표·읽기 기록도 함께 지우기</span></label>
       </div>
       <button type="button" class="px-btn-secondary" data-mp-logout-opt>${icon('log-out',15)}로그아웃</button>
      </div>
     </div>
    </section>
    <section class="px-mp-card">
     <div class="px-mp-card-head"><h2>계정 및 서버 데이터 삭제</h2><p>Play-X Studio 서버에 저장된 프로필, 세션, 보관함·완료 확인표 동기화 기록을 삭제합니다. 작성한 게시글이 있는 경우 식별 정보만 익명화됩니다.</p></div>
     <div class="px-mp-rows">
      <div class="px-mp-row">
       <div><b>회원 탈퇴</b><small>삭제 후에는 복구할 수 없습니다.</small></div>
       <button type="button" class="px-btn-danger" data-mp-delete-account>${icon('trash',15)}계정 삭제</button>
      </div>
     </div>
     <p class="px-mp-help"><a href="privacy.html">개인정보처리방침</a> · <a href="terms.html">이용약관</a></p>
    </section>`
   }else{
    body=`${accountCardHTML(st,false)}
    <section class="px-mp-card">
     <div class="px-mp-card-head"><h2>이 브라우저에 저장된 정보</h2><p>비로그인 상태의 이름, 소개, 아이콘은 이 브라우저에만 저장됩니다. 함께 쓰는 컴퓨터에서는 사용 후 초기화하십시오.</p></div>
     <div class="px-mp-rows">
      <div class="px-mp-row">
       <div><b>로컬 프로필 초기화</b><small>이 브라우저의 이름, 소개, 아이콘을 처음 상태로 되돌립니다.</small></div>
       <button type="button" class="px-btn-secondary" data-mp-reset>초기화</button>
      </div>
     </div>
     <p class="px-mp-help"><a href="privacy.html">개인정보처리방침</a> · <a href="terms.html">이용약관</a></p>
    </section>`
   }
  }
  return `${pageIntro('마이페이지',sec[3])}
  <div class="px-mp-layout">
   <aside class="px-mp-side" aria-label="마이페이지 섹션">
    <div class="px-mp-side-profile">
     ${pxAccount.avatarHTML(44,'px-mp-side-avatar')}
     <div><b>${esc(st.name)}</b><small>${esc(st.signedIn?st.email:st.role)}</small></div>
    </div>
    <nav class="px-mp-nav">${sideNav}</nav>
   </aside>
   <div class="px-mp-body">${body}</div>
  </div>`
 }
 function mount(){
  const layout=main.querySelector('.px-mp-layout')
  if(!layout)return ()=>{}
  let tsHandle=null
  const slot=layout.querySelector('[data-turnstile-slot]')
  if(slot){
   tsHandle=pxAccount.mountTurnstile(slot,slot.dataset.turnstileSlot||'login')
  }
  const onChange=async e=>{
   const input=e.target.closest('[data-avatar-file]')
   if(!input||!input.files?.[0])return
   const file=input.files[0]
   if(file.size>5*1024*1024){say('5MB 이하의 이미지를 선택해 주십시오.');input.value='';return}
   try{
    const dataUrl=await resizeAvatar(file)
    await pxAccount.updateProfile({avatar:dataUrl})
    say('프로필 아이콘을 변경했습니다.')
    pathNow='';render()
   }catch(err){
    say(err?.message||'이미지 파일을 처리하지 못했습니다.')
   }
  }
  const onClick=async e=>{
   const tab=e.target.closest('[data-mp-auth-tab]')
   if(tab){
    authMode=tab.dataset.mpAuthTab==='register'?'register':'login'
    pathNow='';render()
    return
   }
   if(e.target.closest('[data-mp-clear-error]')){
    pxAccount.clearError()
    pathNow='';render()
    return
   }
   if(e.target.closest('[data-mp-sync]')){
    const ok=await pxAccount.syncNow()
    say(ok?'학습 데이터를 동기화했습니다.':'동기화에 실패했습니다. 네트워크를 확인해 주십시오.')
    pathNow='';render()
    return
   }
   if(e.target.closest('[data-mp-logout-opt]')){
    const clearLocal=Boolean(layout.querySelector('[data-mp-clear-local]')?.checked)
    await pxAccount.logout(clearLocal)
    return
   }
   const preset=e.target.closest('[data-avatar-preset]')
   if(preset){
    try{
     await pxAccount.updateProfile({avatar:'',avatarPreset:preset.dataset.avatarPreset})
     say('프로필 아이콘을 변경했습니다.')
     pathNow='';render()
    }catch(err){say(err?.message||'프로필 아이콘을 변경하지 못했습니다.')}
    return
   }
   if(e.target.closest('[data-avatar-google]')){
    try{
     await pxAccount.updateProfile({restoreGoogleAvatar:true})
     say('Google 프로필 사진으로 복원했습니다.')
     pathNow='';render()
    }catch(err){say(err?.message||'프로필 사진을 복원하지 못했습니다.')}
    return
   }
   if(e.target.closest('[data-avatar-clear]')){
    try{
     await pxAccount.updateProfile({avatar:''})
     say('프로필 이미지를 삭제하고 기본 아이콘으로 되돌렸습니다.')
     pathNow='';render()
    }catch(err){say(err?.message||'프로필 이미지를 삭제하지 못했습니다.')}
    return
   }
   if(e.target.closest('[data-mp-toggle-large]')){
    const large=document.body.classList.toggle('large')
    saveStore('large',large)
    pxAccount.scheduleSync()
    say(large?'본문 글자를 키웠습니다.':'기본 글자 크기입니다.')
    pathNow='';render()
    return
   }
   const resetBtn=e.target.closest('[data-mp-reset]')
   if(resetBtn){
    if(resetBtn.dataset.sure){
     pxAccount.resetLocal()
     say('프로필 설정을 초기화했습니다.')
     pathNow='';render()
    }else{
     resetBtn.dataset.sure='1'
     resetBtn.textContent='한 번 더 누르면 초기화'
    }
    return
   }
   const delBtn=e.target.closest('[data-mp-delete-account]')
   if(delBtn){
    if(delBtn.dataset.sure){
     delBtn.disabled=true
     try{await pxAccount.deleteAccount()}
     catch(err){delBtn.disabled=false;say(err?.message||'계정을 삭제하지 못했습니다.')}
    }else{
     delBtn.dataset.sure='1'
     delBtn.textContent='한 번 더 누르면 영구 삭제'
    }
   }
  }
  const onSubmit=async e=>{
   const aForm=e.target.closest('[data-mp-auth-form]')
   if(aForm){
    e.preventDefault()
    const mode=aForm.dataset.mpAuthForm
    const fd=new FormData(aForm)
    const status=aForm.querySelector('[data-mp-auth-status]')
    const btn=aForm.querySelector('button[type="submit"]')
    const turnstileToken=tsHandle?.getToken?.()||''
    if(tsHandle?.required&&!turnstileToken){
     if(status){status.className='px-mp-status is-error';status.textContent='보안 확인을 완료해 주십시오.'}
     return
    }
    if(btn)btn.disabled=true
    if(status){status.className='px-mp-status';status.textContent='처리 중입니다...'}
    try{
     if(mode==='register'){
      await pxAccount.registerEmail({
       email:String(fd.get('email')||'').trim(),
       password:String(fd.get('password')||''),
       name:String(fd.get('name')||'').trim(),
       nickname:String(fd.get('nickname')||'').trim()||undefined,
       schoolLevel:String(fd.get('schoolLevel')||'')||undefined,
       turnstileToken
      })
     }else{
      await pxAccount.loginEmail({
       email:String(fd.get('email')||'').trim(),
       password:String(fd.get('password')||''),
       turnstileToken
      })
     }
     pathNow='';render()
    }catch(err){
     tsHandle?.reset?.()
     if(status){status.className='px-mp-status is-error';status.textContent=err?.message||'인증에 실패했습니다.'}
    }finally{
     if(btn)btn.disabled=false
    }
    return
   }
   const pForm=e.target.closest('[data-mp-profile-form]')
   if(!pForm)return
   e.preventDefault()
   const fd=new FormData(pForm)
   const name=String(fd.get('name')||'').trim()
   const role=String(fd.get('role')||'').trim()
   const patch={name,role}
   if(fd.has('nickname'))patch.nickname=String(fd.get('nickname')||'').trim()
   if(fd.has('schoolLevel'))patch.schoolLevel=String(fd.get('schoolLevel')||'')
   const status=pForm.querySelector('.px-mp-status')
   const submitBtn=pForm.querySelector('button[type="submit"]')
   if(!name){if(status)status.textContent='이름을 입력해 주십시오.';return}
   if(submitBtn)submitBtn.disabled=true
   try{
    await pxAccount.updateProfile(patch)
    if(status){status.className='px-mp-status';status.textContent='프로필 정보를 저장했습니다.'}
    say('프로필 정보를 저장했습니다.')
    const sideB=layout.querySelector('.px-mp-side-profile b')
    if(sideB)sideB.textContent=name
   }catch(err){
    if(status){status.className='px-mp-status is-error';status.textContent=err?.message||'저장에 실패했습니다.'}
    say(err?.message||'프로필을 저장하지 못했습니다.')
   }finally{
    if(submitBtn)submitBtn.disabled=false
   }
  }
  layout.addEventListener('change',onChange)
  layout.addEventListener('click',onClick)
  layout.addEventListener('submit',onSubmit)
  return ()=>{
   tsHandle?.destroy?.()
   layout.removeEventListener('change',onChange)
   layout.removeEventListener('click',onClick)
   layout.removeEventListener('submit',onSubmit)
  }
 }
 return {html,mount}
})()
