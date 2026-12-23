'use strict'
const askChip=(o,question='')=>`<button class="askHere" data-ask="${esc(question)}" data-source="${esc(o.id)}">${icon('message-circle',17)}이 부분 질문하기</button>`
const guideChat=(()=>{
 const S=chatStore,SHEET=matchMedia('(max-width: 767px)'),DRAWER=matchMedia('(max-width: 1023px)'),ROOMY=matchMedia('(min-width: 1280px)')
 const EFFORT={auto:['자동','질문에 맞춰 고릅니다'],low:['빠르게','짧은 뜻과 방법에 알맞습니다'],medium:['보통','비교와 문제 해결에 알맞습니다'],high:['깊게','조건이 여럿일 때 알맞습니다']}
 const STATE={search:'자료를 찾고 있습니다',think:'답을 정리하고 있습니다'}
 const panel=document.createElement('section')
 panel.id='chat';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','바이브냥과 대화');document.body.append(panel)
 let talk=null,view='talk',engine,engineHits=[],run=null,server={provider:'off'},opener,focusPage='',undo=null,popup=null,listQuery='',dots=0
 const q=s=>panel.querySelector(s),pet=(...a)=>window.PXPet?.react(...a)
 const online=()=>server.provider!=='off'&&server.remaining!==0&&navigator.onLine

 /* ── 글 표시: 모두 이스케이프한 뒤 정해진 표기만 되살립니다 ── */
 function rich(text,sources=[]){
  const inline=s=>esc(s).replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/\[(\d\d?)\]/g,(m,n)=>sources.some(v=>v.n===+n)?`<button class="cite" data-cite="${n}" aria-label="출처 ${n}">${n}</button>`:'')
  return text.split(/(```[\s\S]*?(?:```|$))/).map(part=>{
   if(part.startsWith('```')){const code=part.replace(/^```[^\n]*\n?/,'').replace(/```$/,'').trimEnd();return /^```(?:요청문|프롬프트|prompt)/.test(part)?`<div class="codeBox askBox"><p>AI에게 붙여 넣을 요청문</p><button data-copy-code="요청문" aria-label="요청문 복사">${icon('copy',16)}</button><pre><code>${esc(code)}</code></pre></div>`:`<div class="codeBox"><button data-copy-code="코드" aria-label="코드 복사">${icon('copy',16)}</button><pre><code>${esc(code)}</code></pre></div>`}
   return part.split(/\n{2,}/).map(block=>{
    const rows=block.split('\n').filter(r=>r.trim());if(!rows.length)return ''
    const out=[];let kind='',items=[]
    const flush=()=>{if(items.length)out.push(kind?`<${kind}>${items.map(i=>'<li>'+i+'</li>').join('')}</${kind}>`:'<p>'+items.join('<br>')+'</p>');items=[]}
    for(const r of rows){const n=r.match(/^\s*(?:([-*•])|(\d+)[.)])\s+(.*)$/),k=n?(n[1]?'ul':'ol'):'';if(k!==kind){flush();kind=k}items.push(inline(n?n[3]:r.replace(/^#{1,4}\s+/,'')))}
    flush();return out.join('')
   }).join('')
  }).join('')
 }
 const card=s=>`<a class="sourceCard" data-source-n="${s.n}" href="${esc(s.link)}"><i>${s.n}</i><span>${esc(s.title)}</span></a>`
 const note={ai:'번호가 붙은 문장은 가이드북, 나머지는 AI의 일반 지식입니다',direct:'가이드북에서 바로 찾은 답',found:'가이드북에서 찾은 자료',general:'일반 지식 답변 · 가이드북에 없는 내용입니다',stopped:'여기까지 답하고 멈췄습니다',error:''}
 const userAvatar=()=>window.PXAccount?.avatarHTML?window.PXAccount.avatarHTML(32,'chatAvatarInner'):`<span class="chatAvatarInner is-icon" aria-hidden="true">${icon('user',17)}</span>`
 const catAvatar=()=>`<span class="chatAvatar is-cat" aria-hidden="true">${ART.petFace?`<img src="${ART.petFace}" width="32" height="32" alt="">`:icon('cat',18)}</span>`
 function bubble(m,i,last){
  if(m.role==='user')return `<div class="mine"><p>${esc(m.text)}</p><span class="chatAvatar is-user" aria-hidden="true">${userAvatar()}</span></div>`
  const busy=last&&run
  const foot=busy||m.kind==='command'?'':`<div class="turnActions"><button data-copy-turn="${i}">${icon('copy',16)}복사</button>${last&&['ai','direct','found','stopped'].includes(m.kind)&&online()?`<button data-deeper>${icon('sparkles',16)}더 깊게 답하기</button>`:''}</div>`
  const bodyHTML=busy&&!m.text?`<p class="waiting"><span>${STATE[m.state]||STATE.search}</span><em></em></p>`:rich(m.text,m.sources)+(busy&&m.text?'<span class="streamCursor" aria-hidden="true"></span>':'')
  return `<div class="reply" data-kind="${m.kind||''}">${catAvatar()}<div class="replyContent">${note[m.kind]?`<small class="replyNote">${note[m.kind]}</small>`:''}<div class="replyBody">${bodyHTML}</div>${m.choices?.length?`<div class="choices">${m.choices.map(c=>`<button data-choose="${esc(c.id)}">${esc(c.title)}</button>`).join('')}</div>`:''}${m.sources?.length&&!(busy&&!m.text)?`<div class="sourceCards">${m.sources.map(card).join('')}</div>`:''}${foot}</div></div>`
 }

 /* ── 화면 ── */
 const suggestions=()=>{
  const o=item(focusPage||(pathNow.startsWith('read/')?pathNow.slice(5):''))
  return o?[`${o.name} 쉽게 설명해 주세요`,`${o.name} 쓸 때 주의할 점이 있나요?`,`${o.name} 다음에는 무엇을 읽으면 좋을까요?`]:['바이브 코딩이 뭐예요?','만든 게임을 링크로 나눠 주려면 어떻게 하나요?','유니티와 고도 중 무엇이 쉬워요?']
 }
 const welcome=()=>`<div class="welcome"><img src="${ART.petFace||''}" width="112" height="112" alt=""><h2>무엇이 궁금합니까?</h2><p>가이드북에서 찾아 출처와 함께 답합니다.</p><div>${suggestions().map(s=>`<button data-suggest>${esc(s)}</button>`).join('')}</div></div>`
 function usageLabel(){
  const lim=server.limit||0,left=server.remaining
  if(!lim)return {text:'자료 찾기',warn:false}
  const used=lim-left;return {text:`오늘 ${used}/${lim}`,warn:used/lim>=.8}
 }
 function frame(){
  const u=usageLabel()
  panel.innerHTML=`<aside class="chatList" aria-label="지난 대화"></aside><div class="chatMain"><header class="chatHead"><button class="ghost" data-list aria-label="지난 대화" aria-expanded="${S.settings.listOpen}">${icon('panel-left',20)}</button><span class="petSlot" aria-hidden="true"><img src="${ART.petFace||''}" width="44" height="44" alt=""></span><h1>바이브냥</h1><button class="ghost" data-new aria-label="새 대화">${icon('square-pen',20)}</button><button class="ghost" data-close aria-label="채팅창 닫기">${icon('x',20)}</button></header><div class="chatTools" role="toolbar" aria-label="대화 조절"><button data-effort aria-haspopup="menu" aria-expanded="false">${icon('gauge',16)}<span>추론 <b>${EFFORT[S.settings.effort][0]}</b></span>${icon('chevron-down',14)}</button><button data-usage aria-haspopup="dialog" aria-expanded="false"${u.warn?' class="warn"':''}>${icon('chart-no-axes-column',16)}<span>${u.text}</span></button><button data-settings>${icon('settings-2',16)}<span>설정</span></button></div><div class="chatBody"></div></div>`
 }
 async function drawList(){
  const box=q('.chatList');if(!box)return
  const all=await S.list();if(!box.isConnected)return
  const rows=all.filter(c=>c.id!==undo?.c.id&&(!listQuery||normalize(c.title+c.messages.map(m=>m.text).join(' ')).includes(normalize(listQuery))))
  if(!q('.chatList .newTalk'))box.innerHTML=`<div class="listTop"><button class="ghost only-overlay" data-list aria-label="대화로 돌아가기">${icon('arrow-left',20)}</button><button class="newTalk" data-new>${icon('plus',17)}새 대화</button></div><label class="listFind">${icon('search',16)}<input type="search" placeholder="대화 찾기" aria-label="지난 대화 찾기"></label><div class="listRows"></div><button class="listArchive" data-archive>${icon('archive',17)}보관된 대화</button>`
  const now=new Date();now.setHours(0,0,0,0);const groupOf=c=>c.updatedAt>=+now?'오늘':c.updatedAt>=now-6*864e5?'지난 7일':'이전'
  let g='';q('.listRows').innerHTML=rows.map(c=>{const n=groupOf(c),h=n===g?'':`<h2>${g=n}</h2>`;return h+`<div class="talkRow"${talk?.id===c.id&&view==='talk'?' data-current':''}><button data-open-talk="${c.id}"${talk?.id===c.id?' aria-current="true"':''}>${esc(c.title)}</button><button class="more" data-more="${c.id}" aria-haspopup="menu" aria-label="${esc(c.title)} 관리">${icon('ellipsis',18)}</button></div>`}).join('')||`<p class="listEmpty">${listQuery?'맞는 대화가 없습니다.':'대화를 시작하면 여기에 모입니다.'}</p>`
  if(undo)box.querySelector('.listRows').insertAdjacentHTML('beforebegin',box.querySelector('.undo')?'':`<div class="undo" role="status"><span>대화를 삭제했습니다.</span><button data-undo>실행 취소</button></div>`);else box.querySelector('.undo')?.remove()
 }
 function drawTalk(stick=true){
  const body=q('.chatBody');if(!body)return
  if(!q('.chatLog'))body.innerHTML=`<div class="chatLog" role="log" aria-live="off" tabindex="0" aria-label="대화 내용"></div><p class="chatNotice" role="status" hidden></p><form class="chatForm"><textarea rows="1" maxlength="500" aria-label="질문 입력" placeholder="궁금한 점을 적습니다"></textarea><button class="send" type="submit" aria-label="보내기" disabled>${icon('arrow-up',20)}</button></form><p class="chatHint">이름이나 실제 성적은 적지 않습니다. 답은 출처에서 확인합니다.</p>`
  const log=q('.chatLog'),near=log.scrollHeight-log.scrollTop-log.clientHeight<90
  log.innerHTML=talk?.messages.length?talk.messages.map((m,i)=>bubble(m,i,i===talk.messages.length-1)).join(''):welcome()
  if(talk?.status==='archived')q('.chatForm').hidden=true
  if(stick&&near||stick==='end')log.scrollTop=log.scrollHeight
  button();connection()
 }
 function live(m,partial=false){
  // 답이 들어올 때는 본문 영역만 갱신해 아바타 깜빡임을 막고 읽는 자리와 초점을 지킵니다.
  const log=q('.chatLog'),el=log?.lastElementChild;if(!el||view!=='talk')return
  const near=log.scrollHeight-log.scrollTop-log.clientHeight<90
  if(partial&&el.classList.contains('reply')){
   const bodyEl=el.querySelector('.replyBody')
   if(bodyEl){
    bodyEl.innerHTML=m.text?rich(m.text,m.sources)+(run?'<span class="streamCursor" aria-hidden="true"></span>':''):`<p class="waiting"><span>${STATE[m.state]||STATE.search}</span><em></em></p>`
    if(near)log.scrollTop=log.scrollHeight
    return
   }
  }
  el.outerHTML=bubble(m,talk.messages.length-1,true);if(near)log.scrollTop=log.scrollHeight
 }
 function createStreamer(m,job){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let queue='',rafId=0,closed=false,waiter=null
  const finish=()=>{if(rafId){cancelAnimationFrame(rafId);rafId=0}if(waiter){const r=waiter;waiter=null;r()}}
  const step=()=>{
   rafId=0
   if(job.ctrl.signal.aborted){queue='';finish();return}
   if(!queue.length){if(closed)finish();return}
   const take=reduced?queue.length:Math.max(2,Math.min(18,Math.ceil(queue.length/8)))
   m.text+=queue.slice(0,take);queue=queue.slice(take)
   live(m,true)
   if(queue.length)rafId=requestAnimationFrame(step)
   else if(closed)finish()
  }
  return {
   push(chunk){
    if(!chunk||job.ctrl.signal.aborted)return
    if(reduced){m.text+=chunk;live(m,true);return}
    queue+=chunk
    if(!rafId)rafId=requestAnimationFrame(step)
   },
   flush(){
    closed=true
    if(!queue.length&&!rafId)return Promise.resolve()
    return new Promise(ok=>{waiter=ok;if(!rafId)rafId=requestAnimationFrame(step)})
   },
   cancel(){queue='';closed=true;finish()}
  }
 }
 async function revealText(fullText,m,job){
  if(!fullText)return
  const s=createStreamer(m,job)
  s.push(fullText)
  await s.flush()
 }
 function button(){
  const b=q('.send'),t=q('.chatForm textarea');if(!b)return
  b.disabled=!run&&!t.value.trim();b.type=run?'button':'submit';b.toggleAttribute('data-stop',!!run);b.setAttribute('aria-label',run?'답변 멈추기':'보내기');b.innerHTML=icon(run?'square':'arrow-up',run?16:20)
  t.style.height='auto';t.style.height=Math.min(160,Math.max(52,t.scrollHeight))+'px'
 }
 function notice(text=''){const n=q('.chatNotice');if(n){n.hidden=!text;n.textContent=text}}
 function connection(){
  if(!navigator.onLine)notice('인터넷 연결이 끊겼습니다. 받아 둔 자료에서만 찾습니다.')
  else if(server.remaining===0&&server.limit)notice('오늘 AI 답변을 모두 사용했습니다. 자료 찾기는 계속 쓸 수 있습니다.')
  else notice(S.durable()||!S.settings.saveHistory?'':'이 브라우저에서는 대화가 창을 닫으면 사라집니다.')
 }

 /* ── 설정과 보관함 ── */
 const toggle=(key,label,help='')=>`<label class="setRow"><span><b>${label}</b>${help?`<small>${help}</small>`:''}</span><input type="checkbox" role="switch" data-set="${key}"${S.settings[key]?' checked':''}></label>`
 const segment=(key,label,opts)=>`<div class="setRow"><span><b>${label}</b></span><span class="segment" role="group" aria-label="${label}">${opts.map(([v,t])=>`<button data-pick="${key}" data-value="${v}" aria-pressed="${S.settings[key]===v}">${t}</button>`).join('')}</span></div>`
 const figures=()=>{const {today:t,month:m}=S.usage(),row=(n,d)=>{const all=d.ai+d.free;return `<div><dt>${n}</dt><dd><b>${all}</b>문답<small>AI 없이 답함 ${all?Math.round(d.free/all*100):0}%</small><small>토큰 ${(d.input+d.output).toLocaleString('ko-KR')}</small></dd></div>`};return `<dl class="figures">${row('오늘',t)}${row('이번 달',m)}</dl><p class="fineprint">이 기기에서 쓴 양입니다. ${server.resetAt?'AI 답변 횟수는 '+new Date(server.resetAt).toLocaleString('ko-KR',{hour:'numeric',minute:'2-digit',month:'long',day:'numeric'})+'에 다시 채워집니다.':'AI 답변이 연결되지 않아 자료 찾기로 답합니다.'}</p>`}
 const pageHead=(title,back)=>`<div class="setHead"><button class="ghost" data-back="${back}" aria-label="이전 화면으로">${icon('arrow-left',20)}</button><h2>${title}</h2></div>`
 function drawSettings(){
  q('.chatBody').innerHTML=`<div class="settings">${pageHead('설정','talk')}<button class="setLink" data-archive>${icon('archive',19)}<span><b>보관된 대화</b><small>찾아서 읽고, 꺼내고, 파일로 내보냅니다.</small></span>${icon('chevron-right',18)}</button><h3>바이브냥</h3><div class="setCard">${segment('petSize','크기',[['s','작게'],['m','보통'],['l','크게']])}${segment('petSide','집 자리',[['left','왼쪽'],['right','오른쪽']])}${toggle('petStill','가만히 있기','모든 움직임을 멈춥니다.')}${toggle('walk','산책하기','글과 그림 위를 자유롭게 돌아다닙니다.')}${toggle('petHouse','집 놓기','바이브냥을 끌어다 넣으면 안에서만 놉니다. 집도 끌어서 옮깁니다.')}${toggle('petHidden','바이브냥 숨기기','왼쪽 메뉴 아래에서 다시 부릅니다.')}</div><h3>사용량</h3><div class="setCard pad">${figures()}</div><h3>개인정보</h3><div class="setCard">${toggle('saveHistory','대화 저장','이 브라우저에만 저장합니다.')}<div class="setRow"><span><b>모든 대화 삭제</b><small>보관된 대화도 함께 지웁니다.</small></span><button class="danger" data-clear-all>삭제</button></div></div><p class="fineprint">질문하면 질문과 바로 앞 질문을 서버로 보내 뜻이 가까운 글을 찾습니다. AI 답변을 쓸 때는 최근 문답 2개와 찾은 글의 번호도 보냅니다. 처리는 Cloudflare와 Anthropic의 AI가 맡고, 이 서버는 질문 원문을 기록하지 않습니다. 학생 이름 같은 개인정보는 적지 마십시오.</p></div>`
 }
 async function drawArchive(find=''){
  if(!q('.archiveRows'))q('.chatBody').innerHTML=`<div class="settings">${pageHead('보관된 대화','settings')}<label class="listFind">${icon('search',16)}<input type="search" data-find-archive placeholder="제목과 내용에서 찾기" aria-label="보관된 대화 찾기"></label><div class="archiveRows"></div><p class="fineprint">브라우저 데이터를 지우면 함께 사라집니다. 중요한 대화는 파일로 내보냅니다.</p></div>`
  const rows=(await S.list('archived')).filter(c=>c.id!==undo?.c.id&&(!find||normalize(c.title+c.messages.map(m=>m.text).join(' ')).includes(normalize(find))));if(!q('.archiveRows'))return
  q('.archiveRows').innerHTML=rows.map(c=>`<article><button class="archiveOpen" data-open-talk="${c.id}"><b>${esc(c.title)}</b><small>${new Date(c.updatedAt).toLocaleDateString('ko-KR')} · 문답 ${c.messages.filter(m=>m.role==='user').length}개</small><span>${esc((c.messages.find(m=>m.role!=='user')?.text||'').replace(/[`*#]/g,'').slice(0,90))}</span></button><div><button data-restore="${c.id}">${icon('archive-arrow-up',16)}꺼내기</button><button data-export="${c.id}">${icon('download',16)}내보내기</button><button data-delete="${c.id}">${icon('trash',16)}삭제</button></div></article>`).join('')||`<p class="listEmpty">${find?'맞는 대화가 없습니다.':'보관한 대화가 없습니다. 대화 옆의 더 보기에서 보관할 수 있습니다.'}</p>`
 }
 function show(next){
  view=next;closePopup();panel.dataset.view=next;q('.chatBody').innerHTML=''
  if(next==='settings')drawSettings();else if(next==='archive')drawArchive();else{drawTalk('end')}
  if(next==='talk'&&talk?.status==='archived')q('.chatHint').innerHTML=`보관된 대화입니다. <button data-restore="${talk.id}">꺼내서 이어 묻기</button>`
  drawList()
 }

 /* ── 작은 메뉴 ── */
 function closePopup(back=false){if(!popup)return;const {el,by}=popup;popup=null;el.remove();by.setAttribute('aria-expanded','false');if(back)by.focus({preventScroll:true})}
 function openPopup(by,html,role='menu'){
  if(popup?.by===by){closePopup();return null}closePopup()
  const el=document.createElement('div');el.className='chatPopup';el.setAttribute('role',role);el.innerHTML=html;panel.append(el);popup={el,by};by.setAttribute('aria-expanded','true')
  const a=by.getBoundingClientRect(),b=panel.getBoundingClientRect(),left=Math.max(8,Math.min(a.left-b.left,b.width-el.offsetWidth-8)),below=a.bottom-b.top+6
  Object.assign(el.style,{left:left+'px',top:(below+el.offsetHeight>b.height-8?Math.max(8,a.top-b.top-el.offsetHeight-6):below)+'px'});el.querySelector('button')?.focus({preventScroll:true});return el
 }

 /* ── 검색과 답변 ── */
 const prepare=()=>engine??=PX_LOAD.script('scripts/chat-index.js').then(()=>{const e=PXChatSearch.create(PX_CHAT_INDEX);engineHits=e.docs;return e}).catch(e=>{engine=null;throw e})
 async function chunk(id){
  if(location.protocol==='file:')return null
  const r=await fetch('chat/'+PX_CHAT_INDEX.shardOf(id)+'.json?v='+PX_VERSION);if(!r.ok)throw Error('자료');return (await r.json())[id]
 }
 async function status(){
  if(location.protocol==='file:'||window.PX_ASK_ENDPOINT===false)return
  try{const r=await fetch('/api/ask',{headers:{'X-PX-Device':S.settings.device},signal:AbortSignal.timeout(4000)});if(r.ok&&r.headers.get('content-type')?.includes('json'))server=await r.json()}catch{server={provider:'off'}}
  refreshUsage()
 }
 function refreshUsage(){const b=q('[data-usage]'),u=usageLabel();if(b){b.classList.toggle('warn',u.warn);b.querySelector('span').textContent=u.text}if(view==='talk')connection()}
 const COMMAND=[[/^(춤|댄스)/,'dance','춤을 춥니다.'],[/^(점프|뛰어)/,'jump','힘껏 뜁니다.'],[/^(인사|안녕|하이|손 ?흔들)/,'wave','반갑습니다. 게임을 만들다 막힌 곳을 물어보면 됩니다.'],[/^(앉아|앉기)/,'sit','잠시 앉아 있겠습니다.'],[/^(자라|잘 ?자|낮잠)/,'sleep','조금 쉬겠습니다. 부르면 일어납니다.'],[/^게임 ?(해 ?봐|하자|하기|해 ?줘)/,'play','배에 있는 버튼을 눌러 봅니다.']]
 const sourceOf=(h,n)=>({n,id:h.id,title:h.title,link:h.link,url:h.url||''})
 async function termAnswer(id){
  const name=id.slice(2).replace(/:\d+$/,'');await termsReady();const t=DATA.terms.find(v=>v.term===name);if(!t)return null
  await lexiconReady(t.group);const [meaning,example,contrast]=PX_LEXICON[t.term]
  return {text:`**${t.term}${t.ko&&t.ko!==t.term?' · '+t.ko:''}**\n${meaning} [1]${example?'\n\n**예시** '+example:''}${contrast?'\n\n**차이** '+contrast:''}`,title:t.term}
 }
 // 뜻 검색: 서버가 질문의 뜻과 가까운 글을 골라 줍니다. 연결되지 않으면 브라우저 검색 결과를 그대로 씁니다.
 async function meaning(question,history,r,job){
  if(location.protocol==='file:'||!navigator.onLine||!PX_CHAT_INDEX.rev)return
  try{
   const res=await fetch('/api/find',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({v:1,question,previous:history.at(-1)?.q||'',rev:PX_CHAT_INDEX.rev,lexical:r.lexical||[]}),signal:AbortSignal.any([job.ctrl.signal,AbortSignal.timeout(9000)])})
   if(!res.ok||!res.headers.get('content-type')?.includes('json'))return
   const d=await res.json(),pick=i=>engineHits.at(i);if(d.outside){r.route='outside';return}
   const rows=d.order.map(pick).filter(Boolean);if(!rows.length)return
   Object.assign(r,{route:'ai',hits:rows,evidence:d.evidence.map(i=>pick(i)?.id).filter(Boolean),picked:d.picked})
   if(d.picked&&rows[0].id.startsWith('t:')&&PXChatSearch.asksMeaning(question))Object.assign(r,{route:'direct',direct:rows[0].id})
  }catch(e){if(job.ctrl.signal.aborted)throw e}
 }
 async function found(hits,limit=3){
  const rows=[];for(const h of hits.slice(0,limit)){const c=await chunk(h.id).catch(()=>null),o=item(h.link.match(/^#read\/([a-z0-9]+)/)?.[1]);const lines=(c?.body||o?.lead||'').split('\n').filter(l=>l.length>18),cut=(l,n)=>l.length>n?l.slice(0,n-1).replace(/\s\S*$/,'')+'…':l
   // 첫 자료는 바로 따라 할 수 있게 여러 문장을, 나머지는 한 문장만 보여 줍니다.
   let text='';if(rows.length)text=cut(lines[0]||'',150);else for(const l of lines.slice(0,7)){if(text&&text.length+l.length>620)break;text+=(text?'\n':'')+l}
   rows.push(text)}
  return hits.slice(0,limit).map((h,i)=>`**${h.title}** [${i+1}]\n${rows[i]}`).join('\n\n')
 }
 async function answer(question,{force='',effort=S.settings.effort,chosen=''}={}){
  if(run)return
  if(!talk||talk.status!=='active')talk=S.create(question)
  const mine=talk,past=mine.messages.filter(m=>!m.error&&m.text).slice(-4)
  if(!force)mine.messages.push({role:'user',text:question})
  const m={role:'cat',text:'',sources:[],kind:'',state:'search'};mine.messages.push(m)
  const job=run={ctrl:new AbortController(),m};drawTalk('end');pet('search')
  const done=async(kind,extra={})=>{Object.assign(m,{kind},extra);delete m.state;mine.updatedAt=Date.now();if(run===job)run=null;if(!await S.put(mine)&&S.settings.saveHistory)notice('저장 공간이 부족하거나 저장이 막혀 이 창에서만 대화를 유지합니다.');await S.tidy();if(talk===mine&&view==='talk'){live(m);button();announce(m)}drawList()}
  try{
   const command=!force&&question.length<=14&&COMMAND.find(([re])=>re.test(question.trim()))
   if(command){pet(command[1]);await revealText(command[2],m,job);await done('command');return}
   const began=performance.now(),search=await prepare()
   const history=[];for(let i=0;i<past.length;i++)if(past[i].role==='user'&&past[i+1]?.role==='cat')history.push({q:past[i].text.slice(0,300),a:past[i+1].text.slice(0,300)})
   const page=focusPage||(pathNow.startsWith('read/')?pathNow.slice(5):''),r=search.search(question,{page,history:history.slice(-2)})
   if(!force&&!chosen&&!['direct','choose','refuse'].includes(r.route))await meaning(question,history,r,job)
   const hold=420-(performance.now()-began);if(hold>0)await new Promise(ok=>setTimeout(ok,hold));if(job.ctrl.signal.aborted)throw new DOMException('','AbortError')
   const pick=chosen||(!force&&r.route==='direct'?r.direct:'')
   if(pick){
    const a=pick.startsWith('t:')?await termAnswer(pick):null,h=r.hits.find(v=>v.id===pick)||{id:pick,title:a?.title||pick,link:'#lexicon/'+encodeURIComponent(pick.slice(2))}
    const out=a?a.text:await found([h],1);m.sources=[sourceOf(h,1)];S.count('free');pet('explain');await revealText(out,m,job);pet('happy');await done('direct');return
   }
   if(!force&&r.route==='choose'){S.count('free');pet('listen');await revealText('같은 말이 여러 뜻으로 쓰입니다. 어느 것이 궁금합니까?',m,job);await done('choose',{choices:r.choices.slice(0,5).map(id=>({id,title:id.slice(2)}))});return}
   if(r.route==='outside'||r.route==='refuse'){const out=r.route==='outside'?'게임 제작과 코딩에 관한 질문에 답합니다. 만들고 싶은 장면이나 막힌 오류를 적어 주십시오.':'이 요청은 도울 수 없습니다. 게임 제작이나 코딩에서 막힌 부분을 물어보면 함께 찾겠습니다.';S.count('free');pet('sad');await revealText(out,m,job);await done('outside');return}
   if(!online()){
    m.sources=r.hits.slice(0,3).map((h,i)=>sourceOf(h,i+1));const out=r.hits.length?await found(r.hits):'관련 자료를 찾지 못했습니다. 게임 장르나 도구 이름을 넣어 다시 물어보십시오.'
    S.count('free');pet(r.hits.length?'explain':'sad');await revealText(out,m,job);pet(r.hits.length?'happy':'sad');await done(r.hits.length?'found':'empty');return
   }
   m.state='think';live(m,true);pet('think');await stream({question,kind:r.kind,effort,ids:r.evidence,history:history.slice(-2)},m,job,done)
  }catch(e){
   if(e.name==='AbortError'){m.text||='답변을 멈췄습니다.';pet('idle');await done(m.sources.length?'stopped':'empty');return}
   m.error=true;m.text=m.text||(navigator.onLine?'답변을 불러오지 못했습니다. 잠시 뒤 다시 물어보십시오.':'인터넷 연결을 확인한 뒤 다시 물어보십시오.');pet('sad');await done('error')
  }
 }
 async function stream(body,m,job,done){
  const r=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json','X-PX-Device':S.settings.device},body:JSON.stringify({v:1,...body}),signal:job.ctrl.signal})
  if(!r.ok||!r.body){
   const fail=(await r.json().catch(()=>null))?.error
   if(r.status===429||r.status===503){await status();const search=await prepare(),hits=search.search(body.question,{}).hits;m.sources=hits.slice(0,3).map((h,i)=>sourceOf(h,i+1));m.text=(fail?.message||'지금은 AI 답변을 쓸 수 없습니다.')+'\n\n'+await found(hits);S.count('free');pet('sad');await done('found');return}
   throw Error(fail?.message||'연결')
  }
  const reader=r.body.pipeThrough(new TextDecoderStream()).getReader();let buf='',end=null,started=false
  const streamer=createStreamer(m,job)
  try{
   for(;;){
    const {value,done:over}=await reader.read();if(over)break;buf+=value;let at
    while((at=buf.search(/\r?\n\r?\n/))>=0){
     const raw=buf.slice(0,at);buf=buf.slice(at).replace(/^\r?\n\r?\n/,'')
     const type=raw.match(/^event: ?(.*)$/m)?.[1].trim(),data=[...raw.matchAll(/^data: ?(.*)$/gm)].map(v=>v[1]).join('\n');if(!data)continue
     const d=JSON.parse(data)
     if(type==='meta')m.sources=(d.sources||[]).filter(s=>/^#[a-z]/.test(s.link))
     else if(type==='delta'){if(!started){started=true;pet('explain')}streamer.push(d.text)}
     else if(type==='error')throw Error(d.message)
     else if(type==='done')end=d
    }
   }
   await streamer.flush()
  }catch(err){
   streamer.cancel()
   throw err
  }
  if(!end)throw Error('끊김')
  if(end.stop==='refusal'){m.text='이 질문에는 답할 수 없습니다. 다른 표현으로 묻거나 아래 자료를 확인하십시오.';pet('sad')}
  else if(!m.text.trim()){m.text='답을 만들지 못했습니다. 아래 자료에서 먼저 확인하십시오.';pet('sad')}
  else pet('happy')
  if(end.stop==='max_tokens')m.text+='\n\n답이 길어 여기서 끊겼습니다. 이어서 물어보면 계속 설명합니다.'
  const used=new Set([...m.text.matchAll(/\[(\d\d?)\]/g)].map(v=>+v[1]));if(used.size)m.sources=m.sources.filter(s=>used.has(s.n))
  S.count(end.cached?'free':'ai',end.usage);if(server.remaining>0){server.remaining--;refreshUsage()}
  await done(end.stop==='end_turn'&&!end.grounded?'general':'ai',{usage:end.usage})
 }
 function announce(m){let a=document.getElementById('chatSay');if(!a){a=document.createElement('p');a.id='chatSay';a.className='srOnly';a.setAttribute('aria-live','polite');document.body.append(a)}a.textContent=m.text.replace(/[`*#]|\[\d\]/g,'').slice(0,400)}
 const stop=()=>{run?.ctrl.abort()}

 /* ── 열고 닫기 ── */
 function place(){
  const p=S.settings.windowPos;panel.style.cssText=''
  if(DRAWER.matches||panel.hidden)return
  if(p){panel.style.left=Math.max(12,Math.min(innerWidth-panel.offsetWidth-12,p[0]))+'px';panel.style.top=Math.max(12,Math.min(innerHeight-panel.offsetHeight-12,p[1]))+'px';panel.style.right=panel.style.bottom='auto'}
  else if(S.settings.petSide==='left'){panel.style.left='24px';panel.style.right='auto'}
 }
 const listState=on=>{S.save({listOpen:on});panel.toggleAttribute('data-list-open',on);q('.chatHead [data-list]').setAttribute('aria-expanded',on);place()}
 function open({page='',question=''}={}){
  closeUtility(false);focusPage=page;const first=panel.hidden
  if(first){
   opener=document.activeElement;panel.hidden=false;frame();panel.toggleAttribute('data-list-open',ROOMY.matches&&S.settings.listOpen);panel.setAttribute('aria-modal',DRAWER.matches);place();show('talk');document.body.classList.add('chatOpen')
   requestAnimationFrame(()=>panel.classList.add('ready'));status();prepare().catch(()=>{});window.PXPet?.dock(DRAWER.matches?q('.petSlot'):null)
   if(DRAWER.matches){document.querySelectorAll('#shell,#tabbar,#siteFooter').forEach(n=>n.inert=true);history.pushState({...history.state,chat:true},'')}
  }else if(view!=='talk')show('talk');else if(!talk?.messages.length)drawTalk()
  const box=q('.chatForm textarea');if(question){box.value=question;button()}if(!SHEET.matches||question)box.focus({preventScroll:true});else q('[data-close]').focus({preventScroll:true})
 }
 function close({back=true,pop=true}={}){
  if(panel.hidden)return;stop();closePopup();window.PXPet?.dock(null);panel.classList.remove('ready');panel.hidden=true;panel.innerHTML='';document.body.classList.remove('chatOpen');document.querySelectorAll('#shell,#tabbar,#siteFooter').forEach(n=>n.inert=false)
  if(pop&&history.state?.chat)history.back();if(back)(document.querySelector('#pet:not([hidden]) .petHit')||opener)?.focus?.({preventScroll:true})
 }
 function fresh(){stop();talk=null;if(!ROOMY.matches)listState(false);show('talk');q('.chatForm textarea')?.focus({preventScroll:true})}
 async function drop(id){
  if(undo)await undo.commit();const c=await S.get(id);if(!c)return
  const mark={c,commit:async()=>{clearTimeout(mark.timer);if(undo===mark)undo=null;await S.remove(id)}};undo=mark;mark.timer=setTimeout(async()=>{await mark.commit();if(!panel.hidden){drawList();if(view==='archive')drawArchive()}},8000)
  if(talk?.id===id){stop();talk=null;if(view==='talk')show('talk')}drawList();if(view==='archive'){await drawArchive();q('.archiveRows').insertAdjacentHTML('beforebegin','<div class="undo" role="status"><span>대화를 삭제했습니다.</span><button data-undo>실행 취소</button></div>')}
 }
 async function setStatus(id,status){const c=talk?.id===id?talk:await S.get(id);if(!c)return;c.status=status;c.archivedAt=status==='archived'?Date.now():0;if(status==='active')c.updatedAt=Date.now();await S.put(c);return c}
 function rowMenu(by,id){openPopup(by,`<button role="menuitem" data-rename="${id}">${icon('pencil',16)}이름 바꾸기</button><button role="menuitem" data-keep="${id}">${icon('archive',16)}보관</button><button role="menuitem" data-delete="${id}" class="danger">${icon('trash',16)}삭제</button>`)}

 panel.addEventListener('submit',e=>{e.preventDefault();const t=q('.chatForm textarea'),v=t.value.trim();if(!v||run)return;t.value='';button();answer(v)})
 panel.addEventListener('input',e=>{if(e.target.matches('.chatForm textarea')){button();if(!run)pet('listen')}else if(e.target.matches('.chatList input')){listQuery=e.target.value;drawList()}else if(e.target.matches('[data-find-archive]'))drawArchive(e.target.value)})
 panel.addEventListener('keydown',e=>{
  if(e.target.matches('.chatForm textarea')&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();e.target.form.requestSubmit();return}
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.target.matches('.renameBox')){drawList();return}if(popup)closePopup(true);else if(!ROOMY.matches&&panel.hasAttribute('data-list-open'))listState(false);else if(view!=='talk')show(view==='archive'?'settings':'talk');else close();return}
  if(popup&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();const b=[...popup.el.querySelectorAll('button')],i=b.indexOf(document.activeElement);b[(i+(e.key==='ArrowDown'?1:-1)+b.length)%b.length]?.focus()}
  if(e.key==='Tab'&&DRAWER.matches){const f=[...panel.querySelectorAll('button,a[href],input,textarea')].filter(n=>!n.disabled&&n.offsetParent);const a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
 })
 panel.addEventListener('contextmenu',e=>{const r=e.target.closest('.talkRow');if(r){e.preventDefault();const b=r.querySelector('.more');rowMenu(b,b.dataset.more)}})
 panel.addEventListener('change',e=>{const k=e.target.dataset.set;if(!k)return;S.save({[k]:e.target.checked});if(k==='saveHistory')connection();window.PXPet?.sync()})
 panel.addEventListener('click',async e=>{
  const b=e.target.closest('button,a');if(popup&&!popup.el.contains(e.target)&&popup.by!==b)closePopup();if(!b)return;const d=b.dataset
  if(d.close!=null)close()
  else if(d.new!=null)fresh()
  else if(d.list!=null)listState(!panel.hasAttribute('data-list-open'))
  else if(d.stop!=null)stop()
  else if(d.suggest!=null)answer(b.textContent)
  else if(d.choose){const c=talk.messages.at(-1);c.choices=null;await answer(d.choose.slice(2)+' 뜻',{chosen:d.choose})}
  else if(d.deeper!=null){const last=talk.messages.findLast(m=>m.role==='user');await answer(last.text,{force:'deep',effort:'high'})}
  else if(d.cite){const c=b.closest('.reply').querySelector(`[data-source-n="${d.cite}"]`);c?.focus();c?.scrollIntoView({block:'nearest'})}
  else if(d.copyCode!=null){navigator.clipboard?.writeText(b.parentElement.querySelector('code').textContent).then(()=>say(d.copyCode==='요청문'?'요청문을 복사했습니다.':'코드를 복사했습니다.'),()=>say('복사하지 못했습니다.'))}
  else if(d.copyTurn){navigator.clipboard?.writeText(talk.messages[d.copyTurn].text.replace(/\s?\[\d\]/g,'')).then(()=>say('답변을 복사했습니다.'),()=>say('복사하지 못했습니다.'))}
  else if(d.effort!=null)openPopup(b,Object.entries(EFFORT).map(([k,[n,h]])=>`<button role="menuitemradio" aria-checked="${S.settings.effort===k}" data-level="${k}"><span><b>${n}</b><small>${h}</small></span>${S.settings.effort===k?icon('check',17):''}</button>`).join(''))
  else if(d.level){S.save({effort:d.level});q('[data-effort] b').textContent=EFFORT[d.level][0];closePopup(true)}
  else if(d.usage!=null)openPopup(b,`<div class="usageCard">${figures()}<button data-settings>자세히</button></div>`,'dialog')
  else if(d.settings!=null)show('settings')
  else if(d.archive!=null){if(!ROOMY.matches)listState(false);show('archive')}
  else if(d.back)show(d.back)
  else if(d.pick){S.save({[d.pick]:d.value});b.parentElement.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',n===b));if(d.pick==='petSide'){S.save({windowPos:null,petHomePos:null});place()}window.PXPet?.sync()}
  else if(d.openTalk){stop();talk=await S.get(d.openTalk);if(!ROOMY.matches)listState(false);show('talk')}
  else if(d.more)rowMenu(b,d.more)
  else if(d.keep){closePopup();await setStatus(d.keep,'archived');if(talk?.id===d.keep){talk=null;show('talk')}else drawList();say('보관했습니다. 설정에서 다시 볼 수 있습니다.')}
  else if(d.restore){talk=await setStatus(d.restore,'active');show('talk')}
  else if(d.export){const c=await S.get(d.export),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([S.markdown(c)],{type:'text/markdown'}));a.download=c.title.replace(/[\\/:*?"<>|]/g,' ').trim()+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
  else if(d.delete){closePopup();await drop(d.delete)}
  else if(d.undo!=null){clearTimeout(undo?.timer);undo=null;panel.querySelectorAll('.undo').forEach(n=>n.remove());drawList();if(view==='archive')drawArchive()}
  else if(d.rename){const c=await S.get(d.rename),row=q(`[data-open-talk="${d.rename}"]`);closePopup();const i=document.createElement('input');i.className='renameBox';i.value=c.title;i.maxLength=42;i.setAttribute('aria-label','대화 이름');row.replaceWith(i);i.select();let ended=false;const end=async ok=>{if(ended)return;ended=true;if(ok&&i.value.trim()){const w=talk?.id===c.id?talk:c;w.title=i.value.trim();await S.put(w)}drawList()};i.onkeydown=v=>{if(v.key==='Enter'&&!v.isComposing){v.preventDefault();end(true)}};i.onblur=()=>end(true)}
  else if(d.clearAll!=null){if(b.dataset.sure){stop();await S.clear();talk=null;undo=null;say('모든 대화를 지웠습니다.');b.textContent='삭제';delete b.dataset.sure;drawList()}else{b.dataset.sure='1';b.textContent='한 번 더 누르면 삭제'}}
  else if(b.matches('.sourceCard')&&SHEET.matches)close({back:false,pop:false})
 })
 // 창 끌기와 바텀 시트 끌기
 let grab=null
 panel.addEventListener('pointerdown',e=>{if(!e.target.closest('.chatHead')||e.target.closest('button'))return;const r=panel.getBoundingClientRect();grab={x:e.clientX-r.left,y:e.clientY-r.top,sy:e.clientY};panel.setPointerCapture(e.pointerId)})
 panel.addEventListener('pointermove',e=>{if(!grab||DRAWER.matches)return;S.settings.windowPos=[e.clientX-grab.x,e.clientY-grab.y];place()})
 const drop2=e=>{if(!grab)return;if(SHEET.matches&&e.type==='pointerup'){const dy=e.clientY-grab.sy;if(dy>70)close();else if(dy<-40)panel.dataset.full='1'}else S.save({});grab=null}
 panel.addEventListener('pointerup',drop2);panel.addEventListener('pointercancel',drop2)
 // 모바일 자판이 올라오면 보이는 높이에 맞춥니다.
 window.visualViewport?.addEventListener('resize',()=>{if(SHEET.matches&&!panel.hidden){const v=visualViewport,hide=innerHeight-v.height-v.offsetTop;panel.style.setProperty('--chat-keyboard',Math.max(0,hide)+'px');const l=q('.chatLog');if(l&&hide>80)l.scrollTop=l.scrollHeight}})
 window.addEventListener('popstate',()=>{if(!panel.hidden&&DRAWER.matches&&!history.state?.chat){if(view!=='talk'){history.pushState({...history.state,chat:true},'');show(view==='archive'?'settings':'talk')}else close({pop:false})}})
 window.addEventListener('resize',()=>place());for(const n of ['online','offline'])window.addEventListener(n,()=>{if(!panel.hidden&&view==='talk')connection()})
 window.PXAccount?.subscribe?.(()=>{if(!panel.hidden&&view==='talk')drawTalk(false)})
 DRAWER.addEventListener('change',()=>close({back:false}))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&!panel.contains(document.activeElement)&&!modal.open){e.preventDefault();close()}})
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ask]');if(b)open({page:b.dataset.source||'',question:b.dataset.ask||''})})
 // 기다리는 점은 CSS 애니메이션 대신 글자로 바꿔 OS 설정과 관계없이 진행을 보여 줍니다.
 setInterval(()=>{const n=run&&!panel.hidden&&q('.waiting em');if(n)n.textContent='.'.repeat(1+dots++%3)},380)
 return {open,close,toggle:()=>panel.hidden?open():close(),fresh:()=>{open();fresh()},settings:()=>{open();show('settings')},isOpen:()=>!panel.hidden,panel}
})()
