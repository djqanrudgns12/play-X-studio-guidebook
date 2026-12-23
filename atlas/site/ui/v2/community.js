'use strict'
// 커뮤니티 게시판 · 글쓰기 · 댓글 · R2 사진/파일 첨부 지연 로드 모듈 (scripts/community.js)
window.PX_COMMUNITY=(()=>{
 const KNOWN_BOARDS=['notice','free','showcase','tips']
 const REPORT_REASONS=[['spam','스팸·광고'],['abuse','비방·욕설'],['privacy','개인정보 노출'],['copyright','저작권 침해'],['other','기타']]
 let boardsCache=[]
 let listQuery=''
 let listPage=1

 function fmtDate(ms){
  if(!ms)return ''
  try{return new Date(ms).toLocaleDateString('ko-KR',{year:'numeric',month:'short',day:'numeric'})}
  catch{return ''}
 }
 function fmtDateTime(ms){
  if(!ms)return ''
  try{return new Date(ms).toLocaleString('ko-KR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}
  catch{return ''}
 }
 function fmtBytes(n){
  if(!n||n<1024)return (n||0)+'B'
  if(n<1024*1024)return (n/1024).toFixed(1)+'KB'
  return (n/(1024*1024)).toFixed(1)+'MB'
 }
 function safeBodyHTML(text){
  return esc(String(text||'')).replace(/\n/g,'<br>')
 }
 function authorAvatarHTML(author,size=28){
  if(!author)return `<span class="px-cm-avatar is-icon" aria-hidden="true">${icon('user',Math.round(size*0.6))}</span>`
  if(author.avatar)return `<img class="px-cm-avatar is-photo" src="${esc(author.avatar)}" width="${size}" height="${size}" alt="">`
  const p=author.avatarPreset||'user'
  return `<span class="px-cm-avatar is-icon" aria-hidden="true">${icon(p,Math.round(size*0.6))}</span>`
 }
 async function api(path,init={}){
  const res=await fetch(path,{credentials:'same-origin',signal:AbortSignal.timeout(15000),...init})
  const data=await res.json().catch(()=>({}))
  if(!res.ok)throw Error(data?.error?.message||`요청을 처리하지 못했습니다. (${res.status})`)
  return data
 }
 async function loadBoards(){
  const data=await api('/api/posts/boards')
  boardsCache=Array.isArray(data.boards)?data.boards:[]
  return boardsCache
 }
 function modeOf(x,y){
  if(x==='write')return {mode:'write',boardId:KNOWN_BOARDS.includes(y)?y:''}
  if(x==='edit'&&y)return {mode:'edit',postId:y}
  if(x==='post'&&y)return {mode:'post',postId:y}
  if(KNOWN_BOARDS.includes(x))return {mode:'list',boardId:x}
  return {mode:'list',boardId:''}
 }
 function html(x,y){
  const m=modeOf(x,y)
  const sub=m.mode==='write'?'게시판에 새 글과 사진·파일을 올립니다.'
   :m.mode==='edit'?'작성한 게시글과 첨부파일을 수정합니다.'
   :m.mode==='post'?'게시글 본문과 첨부파일, 댓글을 확인합니다.'
   :'선생님들과 게임 제작 질문, 작품, 수업 활용 팁을 나누는 공간입니다.'
  return `${pageIntro('커뮤니티',sub)}<div class="px-cm-root" data-cm-root><div class="px-cm-card px-cm-loading">게시판 정보를 불러오는 중입니다.</div></div>`
 }
 function renderList(root,boards,data,boardId,st){
  const activeBoard=boards.find(b=>b.id===boardId)||null
  const canWriteHere=activeBoard?activeBoard.canWrite:boards.some(b=>b.canWrite)
  const writeHref=boardId&&activeBoard?.canWrite?`#community/write/${boardId}`:'#community/write'
  const writeBtn=st.signedIn
   ?(canWriteHere?`<a href="${writeHref}" class="px-btn-primary">${icon('pen-line',16)}<span>글쓰기</span></a>`:`<span class="px-cm-muted">이 게시판은 운영자 이상 작성 가능합니다.</span>`)
   :`<a href="#mypage/profile" class="px-btn-primary">${icon('log-in',16)}<span>로그인하고 글쓰기</span></a>`

  const tabs=[
   `<a href="#community" class="px-cm-tab"${!boardId?' aria-current="page"':''}><span>전체</span></a>`,
   ...boards.map(b=>`<a href="#community/${esc(b.id)}" class="px-cm-tab"${boardId===b.id?' aria-current="page"':''}><span>${esc(b.name)}</span><em>${b.postCount}</em></a>`)
  ].join('')

  const items=Array.isArray(data.items)?data.items:[]
  const rows=items.length?items.map(p=>{
   const tags=(p.tags||[]).map(t=>`<span class="px-cm-tag">#${esc(t)}</span>`).join('')
   return `<article class="px-cm-item">
    <a href="#community/post/${esc(p.id)}" class="px-cm-item-link">
     <div class="px-cm-item-top">
      <span class="px-cm-board-pill">${esc(p.boardName)}</span>
      ${p.isPinned?`<span class="px-cm-flag-pill">${icon('pin',13)}공지</span>`:''}
      ${p.isLocked?`<span class="px-cm-flag-pill">${icon('lock',13)}잠금</span>`:''}
      ${p.attachmentCount?`<span class="px-cm-attach-badge" aria-label="첨부파일 ${p.attachmentCount}개">${icon('paperclip',13)}${p.attachmentCount}</span>`:''}
     </div>
     <h2 class="px-cm-item-title">${esc(p.title)}</h2>
     ${tags?`<div class="px-cm-tags">${tags}</div>`:''}
     <div class="px-cm-item-meta">
      <span class="px-cm-author">${authorAvatarHTML(p.author,22)}<b>${esc(p.author?.nickname||'회원')}</b></span>
      <span>${esc(fmtDate(p.createdAt))}</span>
      <span class="px-cm-stat">${icon('eye',14)}${p.viewCount}</span>
      <span class="px-cm-stat">${icon('heart',14)}${p.likeCount}</span>
      <span class="px-cm-stat">${icon('message-square',14)}${p.commentCount}</span>
     </div>
    </a>
   </article>`
  }).join(''):`<div class="px-cm-empty">${icon('message-square',24)}<h2>아직 등록된 글이 없습니다</h2><p>${activeBoard?esc(activeBoard.description):'첫 번째 질문이나 작품 이야기를 남겨 보십시오.'}</p></div>`

  const pager=(data.page>1||data.hasMore)?`<div class="px-cm-pager">
   <button type="button" class="px-btn-secondary" data-cm-page="${data.page-1}"${data.page<=1?' disabled':''}>${icon('chevron-left',15)}이전</button>
   <span class="px-cm-page-num">${data.page}쪽 · 총 ${data.total}건</span>
   <button type="button" class="px-btn-secondary" data-cm-page="${data.page+1}"${!data.hasMore?' disabled':''}>다음${icon('chevron-right',15)}</button>
  </div>`:''

  root.innerHTML=`<div class="px-cm-toolbar">
   <nav class="px-cm-tabs" aria-label="게시판 분류">${tabs}</nav>
   <div class="px-cm-toolbar-right">
    <form class="px-cm-search" data-cm-search>
     <input type="search" name="q" class="px-cm-input" value="${esc(listQuery)}" maxlength="60" aria-label="게시글 검색" placeholder="제목·내용 검색">
     <button type="submit" class="px-btn-secondary" aria-label="검색">${icon('search',16)}</button>
    </form>
    ${writeBtn}
   </div>
  </div>
  ${activeBoard?`<p class="px-cm-board-desc">${esc(activeBoard.description)}</p>`:''}
  <div class="px-cm-list">${rows}</div>${pager}`
 }
 function attachmentChipsHTML(atts,editable){
  if(!atts.length)return ''
  return `<div class="px-cm-attach-list">${atts.map(a=>{
   const isImg=a.kind==='image'
   const thumb=isImg?`<img src="${esc(a.url)}" class="px-cm-attach-thumb" alt="">`:`<span class="px-cm-attach-icon">${icon('file',18)}</span>`
   if(editable){
    return `<div class="px-cm-attach-chip">${thumb}<div class="px-cm-attach-info"><b>${esc(a.originalName)}</b><small>${esc(fmtBytes(a.sizeBytes))}</small></div><button type="button" class="px-cm-icon-btn" data-cm-remove-att="${esc(a.id)}" aria-label="첨부 제거">${icon('x',15)}</button></div>`
   }
   return `<a href="${esc(a.url)}" class="px-cm-attach-chip"${isImg?' target="_blank" rel="noopener noreferrer"':' download'}>${thumb}<div class="px-cm-attach-info"><b>${esc(a.originalName)}</b><small>${esc(fmtBytes(a.sizeBytes))}</small></div><span class="px-cm-attach-dl">${icon('download',15)}</span></a>`
  }).join('')}</div>`
 }
 function renderDetail(root,post,comments,st,replyTo,editingCommentId){
  const v=post.viewer||{}
  const images=(post.attachments||[]).filter(a=>a.kind==='image')
  const files=(post.attachments||[]).filter(a=>a.kind==='file')
  const imgGrid=images.length?`<div class="px-cm-gallery">${images.map(a=>`<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" class="px-cm-gallery-item"><img src="${esc(a.url)}" loading="lazy" alt="${esc(a.originalName)}"></a>`).join('')}</div>`:''
  const fileList=files.length?attachmentChipsHTML(files,false):''
  const tags=(post.tags||[]).length?`<div class="px-cm-tags">${post.tags.map(t=>`<span class="px-cm-tag">#${esc(t)}</span>`).join('')}</div>`:''

  const commentHTML=comments.length?comments.map(c=>{
   const isMine=Boolean(st.signedIn&&c.author&&st.id&&c.author.id===st.id)
   const isDeleted=c.status==='deleted'
   const isReply=Boolean(c.parentId)
   const bodyPart=editingCommentId===c.id
    ?`<form class="px-cm-comment-edit" data-cm-edit-comment="${esc(c.id)}"><textarea name="content" class="px-cm-textarea" rows="3" maxlength="2000" required>${esc(c.content)}</textarea><div class="px-cm-inline-actions"><button type="submit" class="px-btn-primary">저장</button><button type="button" class="px-btn-secondary" data-cm-cancel-edit>취소</button></div></form>`
    :`<div class="px-cm-comment-body">${safeBodyHTML(c.content)}</div>`
   const actions=!isDeleted?`<div class="px-cm-comment-actions">
    ${st.signedIn&&!post.isLocked?`<button type="button" class="px-cm-text-btn" data-cm-reply="${esc(c.id)}" data-cm-reply-nick="${esc(c.author?.nickname||'회원')}">${icon('corner-down-right',14)}답글</button>`:''}
    ${isMine?`<button type="button" class="px-cm-text-btn" data-cm-start-edit="${esc(c.id)}">${icon('pencil',14)}수정</button><button type="button" class="px-cm-text-btn is-danger" data-cm-del-comment="${esc(c.id)}">${icon('trash',14)}삭제</button>`:''}
   </div>`:''
   return `<li class="px-cm-comment${isReply?' is-reply':''}${isDeleted?' is-deleted':''}">
    <div class="px-cm-comment-head">
     <span class="px-cm-author">${authorAvatarHTML(c.author,24)}<b>${esc(c.author?.nickname||'삭제됨')}</b></span>
     <small>${esc(fmtDateTime(c.createdAt))}</small>
    </div>
    ${bodyPart}${actions}
   </li>`
  }).join(''):`<li class="px-cm-comment-empty">아직 댓글이 없습니다. 첫 댓글을 남겨 보십시오.</li>`

  const commentComposer=post.isLocked
   ?`<p class="px-cm-muted">댓글 작성이 잠긴 게시글입니다.</p>`
   :st.signedIn
    ?`<form class="px-cm-comment-form" data-cm-comment-form>
      ${replyTo?`<div class="px-cm-reply-banner"><span>${esc(replyTo.nick)}님 댓글에 답글 작성 중</span><button type="button" class="px-cm-text-btn" data-cm-clear-reply>취소</button></div>`:''}
      <textarea name="content" class="px-cm-textarea" rows="3" maxlength="2000" required aria-label="댓글 내용" placeholder="따뜻하고 도움이 되는 댓글을 남겨 주십시오."></textarea>
      <div class="px-turnstile-slot" data-turnstile-slot="comment_create"></div>
      <div class="px-mp-form-foot">
       <p class="px-mp-status" data-cm-comment-status role="status" aria-live="polite"></p>
       <button type="submit" class="px-btn-primary">${icon('send',15)}댓글 등록</button>
      </div>
     </form>`
    :`<div class="px-cm-login-prompt"><span>댓글을 작성하려면 로그인이 필요합니다.</span><a href="#mypage/profile" class="px-btn-secondary">로그인하기</a></div>`

  root.innerHTML=`<div class="px-cm-back-row"><a href="#community/${esc(post.boardId)}" class="px-btn-secondary">${icon('arrow-left',15)}목록으로</a></div>
  <article class="px-cm-card px-cm-detail">
   <header class="px-cm-detail-head">
    <div class="px-cm-item-top">
     <span class="px-cm-board-pill">${esc(post.boardName)}</span>
     ${post.isPinned?`<span class="px-cm-flag-pill">${icon('pin',13)}공지</span>`:''}
     ${post.isLocked?`<span class="px-cm-flag-pill">${icon('lock',13)}댓글 잠금</span>`:''}
    </div>
    <h2 class="px-cm-detail-title">${esc(post.title)}</h2>
    <div class="px-cm-item-meta">
     <span class="px-cm-author">${authorAvatarHTML(post.author,28)}<b>${esc(post.author?.nickname||'회원')}</b></span>
     <span>${esc(fmtDateTime(post.createdAt))}</span>
     <span class="px-cm-stat">${icon('eye',14)}조회 ${post.viewCount}</span>
    </div>
   </header>
   <div class="px-cm-detail-body">${safeBodyHTML(post.content)}</div>
   ${imgGrid}${fileList}${tags}
   <footer class="px-cm-detail-foot">
    <div class="px-cm-actions">
     <button type="button" class="px-btn-secondary${v.liked?' is-active':''}" aria-pressed="${Boolean(v.liked)}" data-cm-react="like">${icon('heart',15)}<span>좋아요 ${post.likeCount}</span></button>
     <button type="button" class="px-btn-secondary${v.bookmarked?' is-active':''}" aria-pressed="${Boolean(v.bookmarked)}" data-cm-react="bookmark">${icon('bookmark',15)}<span>${v.bookmarked?'저장됨':'북마크'}</span></button>
     ${st.signedIn?`<button type="button" class="px-btn-secondary" data-cm-toggle-report>${icon('flag',15)}신고</button>`:''}
    </div>
    <div class="px-cm-actions">
     ${v.canEdit?`<a href="#community/edit/${esc(post.id)}" class="px-btn-secondary">${icon('pencil',15)}수정</a>`:''}
     ${v.canDelete?`<button type="button" class="px-btn-danger" data-cm-del-post="${esc(post.id)}">${icon('trash',15)}삭제</button>`:''}
    </div>
   </footer>
   <form class="px-cm-report-box" data-cm-report-form hidden>
    <div class="px-mp-grid2">
     <label class="px-mp-field"><span>신고 사유</span><select name="reasonCode" class="px-cm-select">${REPORT_REASONS.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
     <label class="px-mp-field"><span>상세 내용 (선택)</span><input type="text" name="detail" class="px-cm-input" maxlength="500" placeholder="구체적인 사유를 적어 주십시오."></label>
    </div>
    <div class="px-mp-form-foot">
     <p class="px-mp-status" data-cm-report-status role="status" aria-live="polite"></p>
     <button type="submit" class="px-btn-danger">신고 접수</button>
    </div>
   </form>
  </article>
  <section class="px-cm-card px-cm-comments" aria-label="댓글">
   <h3>댓글 ${comments.length}</h3>
   <ul class="px-cm-comment-list">${commentHTML}</ul>
   ${commentComposer}
  </section>`
 }
 function renderEditor(root,boards,existing,defaultBoardId,attachments,st){
  if(!st.signedIn){
   root.innerHTML=`<div class="px-cm-card px-cm-empty">${icon('log-in',24)}<h2>로그인이 필요합니다</h2><p>게시글 작성과 파일 첨부는 로그인한 회원만 이용할 수 있습니다.</p><a href="#mypage/profile" class="px-btn-primary">로그인 · 회원가입</a></div>`
   return
  }
  const writable=boards.filter(b=>b.canWrite)
  if(!writable.length){
   root.innerHTML=`<div class="px-cm-card px-cm-empty"><h2>글을 작성할 수 있는 게시판이 없습니다</h2><a href="#community" class="px-btn-secondary">목록으로</a></div>`
   return
  }
  const selectedBoard=existing?.boardId||(writable.some(b=>b.id===defaultBoardId)?defaultBoardId:writable[0].id)
  const isEdit=Boolean(existing)
  root.innerHTML=`<div class="px-cm-back-row"><a href="${isEdit?'#community/post/'+esc(existing.id):'#community'}" class="px-btn-secondary">${icon('arrow-left',15)}취소하고 돌아가기</a></div>
  <form class="px-cm-card px-mp-form" data-cm-editor="${isEdit?esc(existing.id):'new'}">
   <div class="px-mp-grid2">
    <label class="px-mp-field"><span>게시판</span><select name="boardId" class="px-cm-select"${isEdit?' disabled':''}>${writable.map(b=>`<option value="${esc(b.id)}"${b.id===selectedBoard?' selected':''}>${esc(b.name)}</option>`).join('')}</select></label>
    <label class="px-mp-field"><span>태그 (쉼표 구분, 최대 5개)</span><input type="text" name="tags" class="px-cm-input" value="${esc((existing?.tags||[]).join(', '))}" maxlength="140" placeholder="예: Phaser, 초등수학, 2D"></label>
   </div>
   <label class="px-mp-field"><span>제목</span><input type="text" name="title" class="px-cm-input" required minlength="2" maxlength="120" value="${esc(existing?.title||'')}" placeholder="제목을 입력해 주십시오."></label>
   <label class="px-mp-field"><span>내용</span><textarea name="content" class="px-cm-textarea" rows="10" required maxlength="20000" placeholder="내용을 입력해 주십시오.">${esc(existing?.content||'')}</textarea></label>
   <div class="px-cm-upload-box">
    <div class="px-cm-upload-head">
     <span>사진·파일 첨부 (최대 5개 · 이미지 5MB / 파일 10MB)</span>
     <label class="px-btn-secondary px-mp-upload-btn">${icon('upload',15)}<span>파일 추가</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,application/zip,text/plain,application/json" data-cm-file-input hidden></label>
    </div>
    <div data-cm-attach-wrap>${attachmentChipsHTML(attachments,true)}</div>
   </div>
   ${!isEdit?'<div class="px-turnstile-slot" data-turnstile-slot="post_create"></div>':''}
   <div class="px-mp-form-foot">
    <p class="px-mp-status" data-cm-editor-status role="status" aria-live="polite"></p>
    <button type="submit" class="px-btn-primary">${icon('check',16)}${isEdit?'수정 저장':'게시글 등록'}</button>
   </div>
  </form>`
 }
 function mount(x,y){
  const root=main.querySelector('[data-cm-root]')
  if(!root)return ()=>{}
  const m=modeOf(x,y)
  let disposed=false
  let tsHandle=null
  let currentPost=null
  let currentComments=[]
  let replyTo=null
  let editingCommentId=null
  let editorAttachments=[]

  const resetTurnstile=()=>{tsHandle?.destroy?.();tsHandle=null}
  const bindTurnstile=()=>{
   resetTurnstile()
   const slot=root.querySelector('[data-turnstile-slot]')
   if(slot)tsHandle=pxAccount.mountTurnstile(slot,slot.dataset.turnstileSlot)
  }

  async function refresh(){
   const st=pxAccount.get()
   try{
    if(m.mode==='list'){
     const boards=await loadBoards()
     const qs=new URLSearchParams({page:String(listPage),limit:'15'})
     if(m.boardId)qs.set('board',m.boardId)
     if(listQuery)qs.set('q',listQuery)
     const data=await api('/api/posts?'+qs.toString())
     if(disposed)return
     renderList(root,boards,data,m.boardId,st)
    }else if(m.mode==='post'){
     const [pData,cData]=await Promise.all([
      api('/api/posts/'+encodeURIComponent(m.postId)),
      api('/api/posts/'+encodeURIComponent(m.postId)+'/comments?limit=100')
     ])
     if(disposed)return
     currentPost=pData.post
     currentComments=cData.items||[]
     renderDetail(root,currentPost,currentComments,st,replyTo,editingCommentId)
     bindTurnstile()
    }else if(m.mode==='write'||m.mode==='edit'){
     const boards=await loadBoards()
     let existing=null
     if(m.mode==='edit'){
      const pData=await api('/api/posts/'+encodeURIComponent(m.postId)+'?countView=0')
      existing=pData.post
      editorAttachments=[...(existing.attachments||[])]
     }else{
      editorAttachments=[]
     }
     if(disposed)return
     renderEditor(root,boards,existing,m.boardId,editorAttachments,st)
     bindTurnstile()
    }
   }catch(err){
    if(disposed)return
    root.innerHTML=`<div class="px-cm-card px-cm-empty"><h2>게시판을 불러오지 못했습니다</h2><p>${esc(err?.message||'잠시 후 다시 시도해 주십시오.')}</p><a href="#community" class="px-btn-secondary">목록으로 돌아가기</a></div>`
   }
  }

  const onChange=async e=>{
   const input=e.target.closest('[data-cm-file-input]')
   if(!input||!input.files?.[0])return
   const file=input.files[0]
   input.value=''
   if(editorAttachments.length>=5){say('첨부파일은 최대 5개까지 올릴 수 있습니다.');return}
   const status=root.querySelector('[data-cm-editor-status]')
   if(status){status.className='px-mp-status';status.textContent='파일을 업로드하는 중입니다...'}
   try{
    const fd=new FormData()
    fd.append('file',file)
    const data=await api('/api/media/upload',{method:'POST',body:fd})
    editorAttachments=[...editorAttachments,data.attachment]
    const wrap=root.querySelector('[data-cm-attach-wrap]')
    if(wrap)wrap.innerHTML=attachmentChipsHTML(editorAttachments,true)
    if(status)status.textContent='첨부파일을 올렸습니다.'
   }catch(err){
    if(status){status.className='px-mp-status is-error';status.textContent=err?.message||'업로드에 실패했습니다.'}
   }
  }

  const onClick=async e=>{
   const pageBtn=e.target.closest('[data-cm-page]')
   if(pageBtn&&!pageBtn.disabled){
    listPage=Math.max(1,Number(pageBtn.dataset.cmPage)||1)
    await refresh()
    window.scrollTo(0,0)
    return
   }
   const remAtt=e.target.closest('[data-cm-remove-att]')
   if(remAtt){
    const id=remAtt.dataset.cmRemoveAtt
    const target=editorAttachments.find(a=>a.id===id)
    if(target?.status==='pending'){await api('/api/media/'+encodeURIComponent(id),{method:'DELETE'}).catch(()=>null)}
    editorAttachments=editorAttachments.filter(a=>a.id!==id)
    const wrap=root.querySelector('[data-cm-attach-wrap]')
    if(wrap)wrap.innerHTML=attachmentChipsHTML(editorAttachments,true)
    return
   }
   const reactBtn=e.target.closest('[data-cm-react]')
   if(reactBtn&&currentPost){
    if(!pxAccount.get().signedIn){say('로그인 후 이용할 수 있습니다.');location.hash='mypage/profile';return}
    reactBtn.disabled=true
    try{
     const kind=reactBtn.dataset.cmReact
     const res=await api('/api/posts/'+encodeURIComponent(currentPost.id)+'/react',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind})
     })
     currentPost.likeCount=res.likeCount
     currentPost.viewer={...(currentPost.viewer||{}),[kind==='like'?'liked':'bookmarked']:res.active}
     renderDetail(root,currentPost,currentComments,pxAccount.get(),replyTo,editingCommentId)
     bindTurnstile()
    }catch(err){say(err?.message||'반응을 저장하지 못했습니다.');reactBtn.disabled=false}
    return
   }
   if(e.target.closest('[data-cm-toggle-report]')){
    const box=root.querySelector('[data-cm-report-form]')
    if(box)box.hidden=!box.hidden
    return
   }
   const delPost=e.target.closest('[data-cm-del-post]')
   if(delPost){
    if(!delPost.dataset.sure){delPost.dataset.sure='1';delPost.textContent='한 번 더 누르면 삭제';return}
    delPost.disabled=true
    try{
     await api('/api/posts/'+encodeURIComponent(delPost.dataset.cmDelPost),{method:'DELETE'})
     say('게시글을 삭제했습니다.')
     location.hash='community'
    }catch(err){delPost.disabled=false;say(err?.message||'삭제하지 못했습니다.')}
    return
   }
   const replyBtn=e.target.closest('[data-cm-reply]')
   if(replyBtn&&currentPost){
    replyTo={id:replyBtn.dataset.cmReply,nick:replyBtn.dataset.cmReplyNick||'회원'}
    renderDetail(root,currentPost,currentComments,pxAccount.get(),replyTo,editingCommentId)
    bindTurnstile()
    root.querySelector('[data-cm-comment-form] textarea')?.focus()
    return
   }
   if(e.target.closest('[data-cm-clear-reply]')&&currentPost){
    replyTo=null
    renderDetail(root,currentPost,currentComments,pxAccount.get(),replyTo,editingCommentId)
    bindTurnstile()
    return
   }
   const startEdit=e.target.closest('[data-cm-start-edit]')
   if(startEdit&&currentPost){
    editingCommentId=startEdit.dataset.cmStartEdit
    renderDetail(root,currentPost,currentComments,pxAccount.get(),replyTo,editingCommentId)
    bindTurnstile()
    return
   }
   if(e.target.closest('[data-cm-cancel-edit]')&&currentPost){
    editingCommentId=null
    renderDetail(root,currentPost,currentComments,pxAccount.get(),replyTo,editingCommentId)
    bindTurnstile()
    return
   }
   const delCom=e.target.closest('[data-cm-del-comment]')
   if(delCom&&currentPost){
    if(!delCom.dataset.sure){delCom.dataset.sure='1';delCom.textContent='삭제 확인';return}
    try{
     await api('/api/posts/'+encodeURIComponent(currentPost.id)+'/comments/'+encodeURIComponent(delCom.dataset.cmDelComment),{method:'DELETE'})
     say('댓글을 삭제했습니다.')
     await refresh()
    }catch(err){say(err?.message||'댓글을 삭제하지 못했습니다.')}
   }
  }

  const onSubmit=async e=>{
   const searchForm=e.target.closest('[data-cm-search]')
   if(searchForm){
    e.preventDefault()
    listQuery=String(new FormData(searchForm).get('q')||'').trim()
    listPage=1
    await refresh()
    return
   }
   const edForm=e.target.closest('[data-cm-editor]')
   if(edForm){
    e.preventDefault()
    const target=edForm.dataset.cmEditor
    const isEdit=target!=='new'
    const fd=new FormData(edForm)
    const status=edForm.querySelector('[data-cm-editor-status]')
    const btn=edForm.querySelector('button[type="submit"]')
    const turnstileToken=tsHandle?.getToken?.()||''
    if(!isEdit&&tsHandle?.required&&!turnstileToken){
     if(status){status.className='px-mp-status is-error';status.textContent='보안 확인을 완료해 주십시오.'}
     return
    }
    const tags=String(fd.get('tags')||'').split(',').map(s=>s.trim()).filter(Boolean).slice(0,5)
    const payload={
     title:String(fd.get('title')||'').trim(),
     content:String(fd.get('content')||'').trim(),
     tags,
     attachmentIds:editorAttachments.map(a=>a.id)
    }
    if(!isEdit){
     payload.boardId=String(fd.get('boardId')||'').trim()
     payload.turnstileToken=turnstileToken
    }
    if(btn)btn.disabled=true
    if(status){status.className='px-mp-status';status.textContent='저장 중입니다...'}
    try{
     const res=isEdit
      ?await api('/api/posts/'+encodeURIComponent(target),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
      :await api('/api/posts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
     say(isEdit?'게시글을 수정했습니다.':'게시글을 등록했습니다.')
     location.hash='community/post/'+res.post.id
    }catch(err){
     tsHandle?.reset?.()
     if(status){status.className='px-mp-status is-error';status.textContent=err?.message||'저장에 실패했습니다.'}
     if(btn)btn.disabled=false
    }
    return
   }
   const cForm=e.target.closest('[data-cm-comment-form]')
   if(cForm&&currentPost){
    e.preventDefault()
    const status=cForm.querySelector('[data-cm-comment-status]')
    const btn=cForm.querySelector('button[type="submit"]')
    const content=String(new FormData(cForm).get('content')||'').trim()
    const turnstileToken=tsHandle?.getToken?.()||''
    if(tsHandle?.required&&!turnstileToken){
     if(status){status.className='px-mp-status is-error';status.textContent='보안 확인을 완료해 주십시오.'}
     return
    }
    if(btn)btn.disabled=true
    try{
     await api('/api/posts/'+encodeURIComponent(currentPost.id)+'/comments',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({content,parentId:replyTo?.id||null,turnstileToken})
     })
     replyTo=null
     say('댓글을 등록했습니다.')
     await refresh()
    }catch(err){
     tsHandle?.reset?.()
     if(status){status.className='px-mp-status is-error';status.textContent=err?.message||'댓글을 등록하지 못했습니다.'}
     if(btn)btn.disabled=false
    }
    return
   }
   const ceForm=e.target.closest('[data-cm-edit-comment]')
   if(ceForm&&currentPost){
    e.preventDefault()
    const cid=ceForm.dataset.cmEditComment
    const content=String(new FormData(ceForm).get('content')||'').trim()
    try{
     await api('/api/posts/'+encodeURIComponent(currentPost.id)+'/comments/'+encodeURIComponent(cid),{
      method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({content})
     })
     editingCommentId=null
     say('댓글을 수정했습니다.')
     await refresh()
    }catch(err){say(err?.message||'댓글을 수정하지 못했습니다.')}
    return
   }
   const rForm=e.target.closest('[data-cm-report-form]')
   if(rForm&&currentPost){
    e.preventDefault()
    const fd=new FormData(rForm)
    const status=rForm.querySelector('[data-cm-report-status]')
    try{
     await api('/api/posts/'+encodeURIComponent(currentPost.id)+'/report',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({reasonCode:String(fd.get('reasonCode')||'other'),detail:String(fd.get('detail')||'').trim()})
     })
     if(status){status.className='px-mp-status';status.textContent='신고를 접수했습니다.'}
     say('신고를 접수했습니다.')
     rForm.hidden=true
    }catch(err){
     if(status){status.className='px-mp-status is-error';status.textContent=err?.message||'신고를 접수하지 못했습니다.'}
    }
   }
  }

  root.addEventListener('change',onChange)
  root.addEventListener('click',onClick)
  root.addEventListener('submit',onSubmit)
  void refresh()
  return ()=>{
   disposed=true
   resetTurnstile()
   root.removeEventListener('change',onChange)
   root.removeEventListener('click',onClick)
   root.removeEventListener('submit',onSubmit)
  }
 }
 return {html,mount}
})()
