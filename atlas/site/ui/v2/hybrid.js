'use strict'
// 토스페이먼츠 Clarity × Stripe 스펙 × Before/After 클리닉 하이브리드 UI
// 중첩 테두리 0 · 광학 좌측 정렬 · 시선 분산 최소화 · AA 대비 준수

const HYBRID_STEP_ICONS=['target','wrench','send','play','rotate-ccw','shield-check']

function renderStepCategory(c,group){
 const subs=allSubs(c.id)
 const triageList=DATA.triage?.[c.id]||[]
 const activeGroup=+group||0
 const tabs=`<nav class="px-step-rail" aria-label="단계별 이동">${['전체',...subs].map((t,i)=>{
  const slug=i?c.subs[i-1][0]:''
  const count=i?members(c.id).filter(o=>o.sub===t).length:members(c.id).length
  const chosen=activeGroup===i
  return link('topic/'+c.id+(slug?'/'+slug:''),`${i?`<span class="px-sr-num">${i}</span>`:''}<span>${esc(t)}</span><small>${count}</small>`,chosen?'chosen':'')
 }).join('')}</nav>`

 const triageHtml=!activeGroup&&triageList.length?`<section class="px-triage" aria-labelledby="triageHeading">
  <div class="px-triage-head">
   <h2 id="triageHeading">${icon('stethoscope',18)} 지금 막힌 증상에서 바로 시작합니다</h2>
   <span class="px-triage-hint">증상을 고르면 원인과 바로 열 글을 보여 줍니다</span>
  </div>
  <div class="px-triage-grid" role="group" aria-label="증상 선택">${triageList.map((t,i)=>`<button type="button" class="px-triage-btn" data-triage-idx="${i}" aria-pressed="${i===0}"><span class="px-triage-dot" aria-hidden="true"></span><span>${esc(t.label)}</span></button>`).join('')}</div>
  <div class="px-triage-rx" aria-live="polite"></div>
 </section>`:''

 const bands=subs.map((s,i)=>{
  if(activeGroup&&i!==activeGroup-1)return ''
  const subset=members(c.id).filter(o=>o.sub===s)
  const [,,about,done]=c.subs[i]
  return `<section class="px-step-band${activeGroup?' is-single':''}">
   <div class="px-step-spine" aria-hidden="true">
    <span class="px-spine-num">${i+1}</span>
    <span class="px-spine-line"></span>
   </div>
   <div class="px-step-grid">
    <div class="px-step-info">
     <div class="px-step-kicker">${icon(HYBRID_STEP_ICONS[i]||'list-checks',15)}<span>${i+1}단계 · ${subset.length}편</span></div>
     <h2>${esc(s)}</h2>
     <p class="px-step-about">${esc(about)}</p>
     ${done?`<p class="px-step-gate">${icon('circle-check',16)}<span><b>다음 단계 기준</b>${esc(done)}</span></p>`:''}
    </div>
    <div class="px-step-rows">${subset.map((o,j)=>`<div class="px-step-row">${link('read/'+o.id,`<span class="px-row-idx">${i+1}.${j+1}</span><span class="px-row-body"><strong>${esc(o.name)}${o.badge?`<em class="px-row-tag">${esc(o.badge)}</em>`:''}</strong><small>${esc(o.lead)}</small></span>${icon('chevron-right',17)}`)}${bookmark(o.id)}</div>`).join('')}</div>
   </div>
  </section>`
 }).join('')

 return `<div class="category px-step-cat">${pageIntro(c.name,c.lead)}${tabs}${triageHtml}<div class="px-step-flow">${bands}</div></div>`
}

function renderQuickFacts(q){
 if(!q)return ''
 return `<dl class="px-q3" aria-label="한눈에 보기">
  <div class="px-q3-item"><dt>${icon('clock-3',15)} 예상 소요</dt><dd>${esc(q.time)}</dd></div>
  <div class="px-q3-item"><dt>${icon('folder-open',15)} 준비물</dt><dd>${esc(q.prep)}</dd></div>
  <div class="px-q3-item"><dt>${icon('file-check',15)} 끝나면 남는 것</dt><dd>${esc(q.output)}</dd></div>
 </dl>`
}

function renderClinicPanel(o){
 const cl=o.extras?.clinic
 if(!cl||!cl.cases?.length)return ''
 const multi=cl.cases.length>1
 const railAttr=o.extras?.builder?'':' data-rail="실전 클리닉"'
 return `<section class="px-hsec px-clinic"${railAttr} data-clinic-id="${esc(o.id)}">
  <div class="px-hsec-head">
   <h2>${esc(cl.title)}</h2>
   ${cl.intro?`<p>${rich(cl.intro)}</p>`:''}
   ${multi?`<div class="px-utabs" role="group" aria-label="사례 선택">${cl.cases.map((cs,i)=>`<button type="button" data-clinic-case="${i}" aria-pressed="${i===0}">${esc(cs.label)}</button>`).join('')}</div>`:''}
  </div>
  <div class="px-clinic-stage" aria-live="polite"></div>
 </section>`
}

function clinicCaseHTML(cs){
 const artImg=cs.art&&ART[cs.art]?`<div class="px-clinic-media">${image(cs.art,cs.label+' 장면 예시')}</div>`:''
 return `<div class="px-clinic-grid">
  <div class="px-clinic-col is-bad">
   <div class="px-col-label">${icon('circle-x',16)}<span>모호한 시도</span></div>
   <p class="px-bad-quote">${esc(cs.bad)}</p>
   <div class="px-col-sub">이렇게 두면 생기는 문제</div>
   <ul class="px-col-list">${cs.bugs.map(b=>`<li>${rich(b)}</li>`).join('')}</ul>
  </div>
  <div class="px-clinic-col is-good">
   <div class="px-col-label">${icon('circle-check',16)}<span>조건을 보탠 요청</span></div>
   <div class="px-stage-code">
    <div class="px-stage-bar"><span>바로 복사해서 사용</span><button type="button" class="px-stage-copy" data-action="copy" data-copy-text="${esc(cs.good)}" aria-label="조건을 보탠 요청문 복사">${icon('copy',14)}<span>복사</span></button></div>
    <p class="px-stage-text">${esc(cs.good)}</p>
   </div>
   <div class="px-col-sub">실행 뒤 확인할 것</div>
   <ul class="px-col-list">${cs.verify.map(v=>`<li>${rich(v)}</li>`).join('')}</ul>
  </div>
 </div>
 ${cs.whyTitle?`<div class="px-clinic-why${artImg?'':' no-media'}">${artImg}<div><h3>${esc(cs.whyTitle)}</h3><p>${rich(cs.whyBody)}</p></div></div>`:''}`
}

function renderBuilderPanel(o){
 const b=o.extras?.builder
 if(!b||!b.slots?.length)return ''
 return `<section class="px-hsec px-builder" data-rail="${esc(b.rail||'요청 조립기')}" data-builder-id="${esc(o.id)}">
  <div class="px-hsec-head">
   <h2>${esc(b.title)}</h2>
   <p>${rich(b.intro)}</p>
  </div>
  <div class="px-bchips" role="group" aria-label="${esc(b.title)} 요소 선택">${b.slots.map((s,i)=>`<button type="button" class="px-bchip" data-bslot="${i}" aria-pressed="true">${icon('check',14)}<span>${esc(s.label)}</span></button>`).join('')}</div>
  <div class="px-builder-out" aria-live="polite"></div>
 </section>`
}

function renderSpecPanel(o){
 const p=o.extras?.panel
 if(!p||!p.rows?.length)return ''
 return `<section class="px-hsec px-spec" data-rail="${esc(p.rail||'판단 기준')}">
  <div class="px-hsec-head">
   <h2>${esc(p.title)}</h2>
   ${p.intro?`<p>${rich(p.intro)}</p>`:''}
  </div>
  <div class="px-spec-table" role="table" aria-label="${esc(p.title)}">
   <div class="px-spec-thead" role="row">${p.cols.map(c=>`<div role="columnheader">${esc(c)}</div>`).join('')}</div>
   ${p.rows.map(r=>`<div class="px-spec-tr" role="row">${r.map((cell,ci)=>`<div role="cell" data-col="${esc(p.cols[ci]||'')}">${ci===0?`<strong>${esc(cell)}</strong>`:rich(cell)}</div>`).join('')}</div>`).join('')}
  </div>
 </section>`
}

function renderHybridArticleHead(o){
 const ext=o.extras
 if(!ext)return ''
 return renderQuickFacts(ext.quick)+renderBuilderPanel(o)+renderClinicPanel(o)+renderSpecPanel(o)
}

function renderHybridHowto(o){
 const h=o.howto,ext=o.extras
 if(!h)return ''
 const checks=ext?.checks
 const checkHtml=checks?.length?`<div class="px-checklist" data-check-id="${esc(o.id)}">
  <div class="px-check-head">
   <strong>${icon('list-checks',17)}<span>실행 완료 확인표</span></strong>
   <div class="px-check-meta"><span class="px-check-count"></span><button type="button" class="px-check-reset" data-check-reset>${icon('refresh-cw',13)}초기화</button></div>
  </div>
  <div class="px-check-track" aria-hidden="true"><div class="px-check-fill"></div></div>
  <div class="px-check-list" role="group" aria-label="완료 확인 체크리스트">${checks.map((c,i)=>`<button type="button" class="px-check-row" role="checkbox" aria-checked="false" data-check-idx="${i}"><span class="px-chk-box" aria-hidden="true">${icon('check',13)}</span><span><b>${esc(c[0])}</b><small>${rich(c[1])}</small></span></button>`).join('')}</div>
 </div>`:`<p class="howdone">${icon('circle-check',18)}<span><b>다 됐는지 확인</b>${esc(h.done)}</span></p>`

 const trapsDetail=ext?.trapsDetail
 const trapsHtml=h.traps.length?`<section class="traps px-traps" data-rail="막힐 때">
  <h2>${icon('life-buoy',19)} 막힐 때</h2>
  <div class="px-trap-list">${h.traps.map(([title,text],i)=>{
   const td=trapsDetail?.[i]
   return `<details class="px-trap"${i===0?' open':''}><summary><span>${esc(title)}</span>${icon('chevron-down',17)}</summary>${td?`<div class="px-trap-grid"><div class="px-trap-cause"><b>원인</b><p>${rich(td.cause)}</p></div><div class="px-trap-fix"><b>바로 푸는 방법</b><p>${rich(td.fix)}</p>${td.link&&item(td.link)?textAction('read/'+td.link,item(td.link).name+' 보기'):''}</div></div>`:`<p class="px-trap-single">${rich(text)}</p>`}</details>`
  }).join('')}</div>
 </section>`:''

 return `<section class="howto px-howto" data-rail="하는 순서">
  <h2>${icon('list-checks',19)} 하는 순서</h2>
  <ol>${h.steps.map(([title,text])=>`<li><h3>${esc(title)}</h3><p>${rich(text)}</p></li>`).join('')}</ol>
  ${checkHtml}
 </section>${trapsHtml}`
}

function renderHybridPrompt(o){
 const example=o.practice?.prompt||o.prompt||o.project?.prompt
 if(!example)return ''
 const check=o.extras?.promptCheck||o.practice?.check||''
 return `<section class="px-hsec px-prompt-sec" data-rail="요청 예시">
  <div class="px-hsec-head"><h2>AI에 바로 건네는 요청문</h2></div>
  <div class="px-stage-code">
   <div class="px-stage-bar"><span>요청 예시</span><button type="button" class="px-stage-copy" data-action="copy" data-copy-text="${esc(example)}" aria-label="요청 예시 복사">${icon('copy',14)}<span>복사</span></button></div>
   <p class="px-stage-text">${esc(example)}</p>
  </div>
  ${check?`<p class="px-prompt-check"><b>확인할 점</b>${rich(check)}</p>`:''}
 </section>`
}

function mountHybrid(o,c){
 // 1. 상위 탭 증상 진단 바
 const triageBox=main.querySelector('.px-triage')
 if(triageBox&&c){
  const list=DATA.triage?.[c.id]||[]
  const btns=[...triageBox.querySelectorAll('[data-triage-idx]')]
  const out=triageBox.querySelector('.px-triage-rx')
  const show=i=>{
   const t=list[i];if(!t)return
   btns.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
   const target=item(t.target)
   out.innerHTML=`<div class="px-rx-text"><p><b>원인</b><span>${rich(t.cause)}</span></p><p><b>지금 할 일</b><span>${rich(t.action)}</span></p></div>${target?link('read/'+target.id,`${esc(target.name)} 바로 보기${icon('arrow-right',15)}`,'px-rx-link'):''}`
  }
  btns.forEach((b,i)=>{b.onclick=()=>show(i)})
  if(list.length)show(0)
 }

 // 2. 실전 클리닉 탭
 const clinicBox=main.querySelector('.px-clinic')
 if(clinicBox&&o?.extras?.clinic){
  const cases=o.extras.clinic.cases
  const btns=[...clinicBox.querySelectorAll('[data-clinic-case]')]
  const stage=clinicBox.querySelector('.px-clinic-stage')
  const show=i=>{
   const cs=cases[i];if(!cs)return
   btns.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
   stage.innerHTML=clinicCaseHTML(cs)
  }
  btns.forEach((b,i)=>{b.onclick=()=>show(i)})
  show(0)
 }

 // 3. 칩 조립 빌더 (request 5요소 · debug 4요소)
 const bBox=main.querySelector('.px-builder')
 if(bBox&&o?.extras?.builder){
  const b=o.extras.builder
  const on=b.slots.map(()=>true)
  const btns=[...bBox.querySelectorAll('[data-bslot]')]
  const out=bBox.querySelector('.px-builder-out')
  const draw=()=>{
   const picked=b.slots.filter((_,i)=>on[i])
   const missed=b.slots.filter((_,i)=>!on[i])
   const sentence=picked.length?picked.map(s=>s.text).join(' '):b.fallback
   btns.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(on[i])))
   out.innerHTML=`<div class="px-stage-code">
    <div class="px-stage-bar"><span>조립된 문장 · ${picked.length} / ${b.slots.length}</span><button type="button" class="px-stage-copy" data-action="copy" data-copy-text="${esc(sentence)}" aria-label="조립된 문장 복사">${icon('copy',14)}<span>복사</span></button></div>
    <p class="px-stage-text">${esc(sentence)}</p>
   </div>
   ${missed.length?`<div class="px-bdiag is-warn">${icon('info',16)}<div><b>${esc(missed[0].label)} 빠짐</b><span>${rich(missed[0].miss)}</span></div></div>`:`<div class="px-bdiag is-ok">${icon('circle-check',16)}<div><b>모든 요소가 포함되었습니다</b><span>${rich(b.ready)}</span></div></div>`}`
  }
  btns.forEach((btn,i)=>{btn.onclick=()=>{on[i]=!on[i];draw()}})
  draw()
 }

 // 4. 인터랙티브 완료 체크리스트 (playcheck · safecheck · handoff)
 const cBox=main.querySelector('.px-checklist')
 if(cBox&&o?.extras?.checks){
  const list=o.extras.checks
  const keys=list.map(c=>c[0])
  let checked=new Set(progressStore.get(o.id,keys))
  const rows=[...cBox.querySelectorAll('[data-check-idx]')]
  const countEl=cBox.querySelector('.px-check-count')
  const fillEl=cBox.querySelector('.px-check-fill')
  const draw=()=>{
   const n=checked.size,total=list.length
   rows.forEach((r,i)=>r.setAttribute('aria-checked',String(checked.has(i))))
   countEl.textContent=n===total?`${n} / ${total} 완료`:`${n} / ${total}`
   fillEl.style.transform=`scaleX(${total?n/total:0})`
  }
  rows.forEach((r,i)=>{
   r.onclick=()=>{
    if(checked.has(i))checked.delete(i);else checked.add(i)
    progressStore.set(o.id,keys,[...checked])
    draw()
   }
  })
  cBox.querySelector('[data-check-reset]').onclick=()=>{
   checked=new Set()
   progressStore.set(o.id,keys,[])
   draw()
   say('확인표를 초기화했습니다.')
  }
  draw()
 }
}
