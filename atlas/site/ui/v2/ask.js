'use strict'
const askChip=(o,question='')=>`<button class="askHere" data-ask="${esc(question)}" data-source="${esc(o.id)}">${icon('message-circle',17)}이 부분 질문하기</button>`
const conversations=new Map()
let inference
function selectedSources(question,focus){
 const simple=normalize(question),words=question.split(/[\s?,.·!]+/).map(s=>normalize(s.replace(/(이랑|이나|에는|에서|하고|으로|과|와|을|를|은|는|이|가)$/,''))).filter(s=>s.length>=2)
 const candidates=items.filter(o=>!o.archived).map(o=>{
  const title=normalize(o.name)
  let points=title.length>=2&&simple.includes(title)?260:0
  for(const w of words)points+=score(o,w)
  return {o,points}
 }).filter(r=>r.points>=85).sort((a,b)=>b.points-a.points).slice(0,3).map(r=>r.o.id)
 const term=indexTerms.filter(t=>t.exact.some(w=>w.length>1&&simple.includes(w))).sort((a,b)=>(b.id===focus)-(a.id===focus)||b.term.length-a.term.length)[0]
 const fallback=pathNow.startsWith('recommend/')?CHOICES[rankIndex(pathNow.split('/')[1])][3].slice(0,2).map(r=>r[0]):[...main.querySelectorAll('.rankline a,.duo a[href^="#read/"]')].slice(0,2).map(a=>a.hash.slice(6))
 const named=candidates.filter(id=>simple.includes(normalize(item(id).name)))
 const ids=[...new Set([focus,...named,...(named.length&&term?.id!==focus?[]:[term?.id]),...(named.length?[]:candidates),...fallback].filter(id=>item(id)))].slice(0,3)
 return {ids,term:term&&ids.includes(term.id)?term:undefined}
}
function displayChat(history){
 const log=utility.querySelector('.chatlog')
 if(!log)return
 log.innerHTML=history.map(turn=>`<div class="turn"><p class="question">${esc(turn.q)}</p><strong>${esc(turn.label)}</strong><p>${esc(turn.text)}</p><div class="citation">${turn.ids.map(id=>textAction('read/'+id,item(id).name)).join('')}</div></div>`).join('')
 if(log.lastElementChild)log.scrollTop=log.lastElementChild.offsetTop-log.offsetTop
}
function stopInference(){
 if(inference){inference.abort();inference=null}
}
async function openAsk(focus,question=''){
 if(utilityKind==='ask'&&!question){closeUtility();return}
 stopInference()
 const current=pathNow,entry=item(focus)||item(pathNow.split('/')[0]==='read'?pathNow.split('/')[1]:'')
 const subject=entry?.name||main.querySelector('h1')?.innerText||'가이드북'
 const key=current+'|'+(entry?.id||'')
 if(!conversations.has(key))conversations.set(key,[])
 if(conversations.size>12)conversations.delete(conversations.keys().next().value)
 const history=conversations.get(key)
 const suggested=entry?['처음 접하는 용어를 예로 설명해 주십시오.','비슷한 도구와 어떤 차이가 있습니까?','한 가지 동작을 요청하는 짧은 예문이 필요합니다.']:['웹 게임을 링크로 공유하려면 어디에 올립니까?','Unity와 Godot은 어떤 차이가 있습니까?','점수를 저장할 때 서버가 꼭 필요합니까?']
 showUtility('ask','가이드북에 질문',`<div class="chathead"><b>${esc(subject)}</b><button data-reset-talk>대화 지우기</button></div><div class="chatlog" role="log" aria-live="polite"></div><div class="suggest">${suggested.map(q=>`<button>${q}</button>`).join('')}</div><form id="askForm"><label for="askBox" class="sourceModel">답변 방식을 확인합니다.</label><textarea rows="3" id="askBox" maxlength="500" required aria-label="질문 입력" placeholder="어떤 부분이 궁금합니까?">${esc(question)}</textarea><div><small>이름이나 실제 성적은 입력하지 않습니다.</small><button type="submit" disabled>질문 보내기</button></div></form>`)
 const box=utility.querySelector('textarea'),form=box.form,button=form.querySelector('button'),model=form.querySelector('label'),suggest=utility.querySelector('.suggest')
 const refresh=()=>{displayChat(history);suggest.hidden=history.length>0}
 refresh()
 utility.querySelector('[data-reset-talk]').onclick=()=>{stopInference();history.length=0;box.value='';button.disabled=false;button.textContent=provider==='off'?'자료 찾기':'질문 보내기';refresh();box.focus()}
 suggest.querySelectorAll('button').forEach(b=>b.onclick=()=>{box.value=b.textContent;box.focus()})
 box.focus({preventScroll:true})
 let provider='off'
 if(location.protocol!=='file:'&&window.PX_ASK_ENDPOINT!==false){
  const signal=new AbortController(),t=setTimeout(()=>signal.abort(),3000)
  try{
   const r=await fetch('/api/ask',{signal:signal.signal})
   if(r.ok&&r.headers.get('content-type')?.includes('application/json'))provider=(await r.json()).provider||'off'
  }catch{}finally{clearTimeout(t)}
 }
 if(!form.isConnected)return
 model.textContent=provider==='off'?'가이드북 검색 · 질문은 이 기기에서만 처리합니다.':provider+' · 질문과 관련 글 발췌'
 button.disabled=false
 const ready=provider==='off'?'자료 찾기':'질문 보내기'
 button.textContent=ready
 form.onsubmit=async e=>{
  e.preventDefault()
  const q=box.value.trim()
  await termsReady().catch(()=>null)
  if(!q||inference)return
  const {term,ids}=selectedSources(q,entry?.id)
  const ctrl=inference=new AbortController()
  const last=history[history.length-1]
  const turn={q,ids:[],label:'자료 확인 중',text:'관련된 설명을 찾고 있습니다.'}
  history.push(turn);if(history.length>8)history.shift()
  box.value='';button.disabled=true;button.textContent='확인 중';refresh()
  const timer=setTimeout(()=>ctrl.abort(),52000)
  try{
   const pages=await Promise.all(ids.map(PX_LOAD.article))
   if(!form.isConnected||inference!==ctrl){if(history.includes(turn))history.splice(history.indexOf(turn),1);return}
   const excerpts=pages.map(o=>stripMarkup([o.name,o.lead,o.howto&&'순서: '+o.howto.steps.map(s=>s[0]).join(' → '),o.fit,o.risk,o.practice?.answer,o.practice?.prompt||o.prompt||o.project?.prompt].filter(Boolean).join(' ')).slice(0,440))
   const concept=term?(f=>[f.term,f.meaning||f.short,f.example,f.contrast].filter(Boolean).join(' '))(termFull(term)):''
   const scenario=main.querySelector('.rank')?.dataset.selected
   const rank=scenario?CHOICES[scenario]:null
   const notes=rank?[rank[1],rank[2],...rank[3].slice(0,3).map(([id,why])=>item(id).name+' '+why)].join(' '):''
   const context=[subject,concept,notes,...excerpts,last?'앞 질문 '+last.q.slice(0,150)+' / '+last.text.slice(0,140):''].join('\n').slice(0,2050)
   turn.ids=ids
   turn.label='가이드북에서 찾은 내용'
   turn.text=(concept||excerpts.slice(0,2).join('\n\n')||'관련 원고를 찾지 못했습니다. 게임 장르나 만들고 싶은 동작을 넣어 검색할 수 있습니다.')
   if(provider!=='off'){
    const r=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,context}),signal:ctrl.signal})
    if(!r.ok)throw Error('답변 연결')
    const res=await r.json()
    if(!res.text)throw Error('빈 답변')
    turn.text=res.text;turn.label='AI 답변 · 아래 글에서 확인합니다.'
   }
  }catch{
   if(ctrl!==inference)return
   if(!turn.ids.length)turn.text='지금은 답변을 불러오지 못했습니다. 다른 표현으로 다시 질문할 수 있습니다.'
   turn.label=turn.ids.length?'AI 응답 지연 · 관련 원고':'응답 중단'
  }finally{
   clearTimeout(timer)
   if(ctrl!==inference&&history.includes(turn))history.splice(history.indexOf(turn),1)
   if(ctrl===inference){inference=null;button.disabled=false;button.textContent=ready;if(form.isConnected)refresh()}
  }
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ask]')
 if(b)openAsk(b.dataset.source,b.dataset.ask)
})
