'use strict'
// 토스페이먼츠 Clarity × Stripe 결정 스펙 × Before/After 클리닉 하이브리드 전역 UI (ADR-0006 · ADR-0007)
// 중첩 테두리 0 · 광학 좌측 정렬 · 4-kind 맞춤 렌더 · 3축 반응형(@container · 높이/방향 · 5단 폭)

const HYBRID_KIND_BY_CAT={basics:'do',design:'concept',mechanics:'do',art:'concept',engine:'tool',frontend:'tool',platform:'tool',backend:'service',deploy:'service'}
const QUICK_SPECS={
 do:[['time','clock-3','예상 소요'],['prep','folder-open','준비물'],['output','file-check','끝나면 남는 것']],
 concept:[['scene','compass','이런 장면에서'],['decide','sliders-horizontal','정할 값'],['myth','info','헷갈리기 쉬운 점']],
 tool:[['pick','circle-check','고를 때'],['avoid','circle-x','피할 때'],['device','monitor-smartphone','학교 기기에서']],
 service:[['free','circle-check','무료로 되는 것'],['over','info','한도를 넘으면'],['school','shield-check','학교에서 쓸 때']]
}
const NOTICE_META={
 sunset:{label:'종료 안내',icon:'info',cls:'is-danger'},
 age:{label:'연령·학교 제한',icon:'shield-check',cls:'is-danger'},
 terms:{label:'약관·권리 주의',icon:'info',cls:'is-warn'},
 billing:{label:'자동 과금 주의',icon:'info',cls:'is-warn'}
}

function resolveArticleKind(o){
 return o?.extras?.kind||HYBRID_KIND_BY_CAT[o?.cat]||'concept'
}

function formatYearMonth(ym){
 const [y,m]=String(ym||'').split('-')
 return y&&m?`${y}년 ${Number(m)}월`:ym
}

// 목록 줄 아래의 한 줄 판단: 글의 빠른 요약(quick)에서 성격에 맞는 칸 하나만 읽습니다.
const ROW_FACTS={free:'무료로 되는 것',pick:'고를 때',decide:'정할 값'}
// 분야마다 그 화면에서 가장 먼저 필요한 고르기 방법을 앞에 둡니다. 한 가지뿐이면 전환 단추를 그리지 않습니다.
const ENTRY_VIEWS={
 basics:['triage'],design:['triage'],mechanics:['triage','scene'],art:['route','triage'],
 engine:['route','scene','triage'],frontend:['route','triage'],platform:['route','triage'],
 backend:['reach','route','triage'],deploy:['span','route','triage']
}
const ENTRY_LABELS={triage:'막힌 증상',scene:'시연',route:'상황별 추천',reach:'공유 범위',span:'관리 범위'}
const ENTRY_SCENES={
 mechanics:[['pointer','konva'],['jump','platformer'],['body','matter'],['collision','excalibur'],['joint','planck']],
 engine:[['arcade','arcade'],['matter','matter'],['excalibur','excalibur'],['konva','konva'],['pixi','pixi'],['rapier','rapier'],['babylon','babylon'],['box2d','planck']]
}

function triageBody(list){
 return `<div class="px-triage-grid" role="group" aria-label="증상 선택">${list.map((t,i)=>`<button type="button" class="px-triage-btn" data-triage-idx="${i}" aria-pressed="${i===0}"><span class="px-triage-dot" aria-hidden="true"></span><span>${esc(t.label)}</span></button>`).join('')}</div>
  <div class="px-triage-rx" aria-live="polite"></div>`
}

function entryView(c,view){
 if(view==='triage')return triageBody(DATA.triage[c.id])
 if(view==='route'){
  const list=routeChoices[c.id]
  return ranked(list[0],list)+`<p class="px-entry-more">${textAction('recommend/'+list[0],'전체 '+list.length+'개 상황 보기')}</p>`
 }
 if(view==='reach')return flow(0)
 if(view==='span')return `<p class="px-entry-note">번호가 커질수록 직접 바꿀 수 있는 범위와 관리할 일이 함께 늘어납니다.</p>
  <ol class="px-spectrum-grid">${c.subs.map(([slug,title,about],i)=>`<li>${link('topic/'+c.id+'/'+slug,`<span class="px-sp-no">${i+1}</span><b>${esc(title)}</b><small>${esc(about)}</small>`)}</li>`).join('')}</ol>`
 return `<div class="px-scene-strip">${ENTRY_SCENES[c.id].map(([id,img])=>{
  const o=item(id)
  return link('read/'+id,`<img width="580" height="298" loading="lazy" decoding="async" src="${ART[img]}" alt=""><span><b>${esc(o.name)}</b>${icon('play',13)}</span>${o.obs?`<small>${esc(o.obs)}</small>`:''}`)
 }).join('')}</div>`
}

// 분야 첫 화면의 고르기 상자. 바이브 코딩은 증상만, 나머지는 분야에 맞는 방법을 단추로 전환합니다.
function renderEntryBox(c){
 const views=ENTRY_VIEWS[c.id].filter(v=>v!=='triage'||DATA.triage?.[c.id]?.length)
 if(!views.length)return ''
 const single=views.length===1
 return `<section class="px-triage px-entry" aria-labelledby="entryHeading">
  <div class="px-triage-head">
   <h2 id="entryHeading">${single?icon('stethoscope',18)+' 지금 막힌 증상에서 바로 시작합니다':icon('compass',18)+' 지금 상황에서 바로 시작합니다'}</h2>
   <span class="px-triage-hint">${single?'증상을 고르면 원인과 바로 열 글을 보여 줍니다':'찾는 방법을 바꿔 가며 필요한 글을 고릅니다'}</span>
  </div>
  ${single?'':`<div class="px-utabs px-entry-tabs" role="group" aria-label="찾는 방법">${views.map((v,i)=>`<button type="button" data-entry="${v}" aria-pressed="${!i}">${ENTRY_LABELS[v]}</button>`).join('')}</div>`}
  ${views.map((v,i)=>`<div class="px-entry-view is-${v}" data-entry-view="${v}"${i?' hidden':''}>${entryView(c,v)}</div>`).join('')}
 </section>`
}

const rowFact=o=>o.fact?`<span class="px-row-fact"><b>${ROW_FACTS[o.fact[0]]}</b><span>${esc(o.fact[1])}</span></span>`:''

function topicRow(o,label,steps){
 const tag=o.badge?`<em class="px-row-tag">${esc(o.badge)}</em>`:''
 if(steps)return `<div class="px-step-row">${link('read/'+o.id,`<span class="px-row-idx">${label}</span><span class="px-row-body"><strong>${esc(o.name)}${flagBadges(o)}${tag}</strong><small>${esc(o.lead)}</small></span>${icon('chevron-right',17)}`)}${bookmark(o.id)}</div>`
 const live=o.demo||conceptIds.includes(o.id)?`<em class="px-row-tag is-live">${icon('play',12)}시연</em>`:''
 return `<div class="px-step-row">${link('read/'+o.id,`<span class="px-row-body"><strong>${esc(o.name)}${flagBadges(o)}${live}${tag}</strong><small>${esc(o.depth==='C'&&o.scope?o.scope:o.lead)}</small>${rowFact(o)}</span>${icon('chevron-right',17)}`)}${bookmark(o.id)}</div>`
}

// 9개 분야가 함께 쓰는 첫 화면: 이동 단추 → 고르기 상자 → 묶음 띠(설명 · 판단 문장 · 글 목록)
function renderTopicCategory(c,group){
 const subs=allSubs(c.id),all=members(c.id),activeGroup=+group||0,steps=c.steps
 const numbered=steps||c.id==='deploy'
 const pair=steps?-1:PAIRS.findIndex(([,ids])=>ids.some(i=>item(i).cat===c.id))
 const tabs=steps
  ?`<nav class="px-stepper" aria-label="단계별 이동">
   <div class="px-stepper-head">
    <span class="px-stepper-meta">순서대로 따라가기 · <b>${activeGroup?`${activeGroup} / ${subs.length}단계`:`전체 ${subs.length}단계`}</b></span>
    ${link('topic/'+c.id,`${icon('list',15)}<span>전체 ${subs.length}단계 보기</span><small>${all.length}</small>`,'px-stepper-all'+(activeGroup===0?' chosen':''))}
   </div>
   <ol class="px-stepper-track">${subs.map((t,i)=>{
    const stepNum=i+1,slug=c.subs[i][0]
    const count=all.filter(o=>o.sub===t).length
    const isActive=activeGroup===stepNum,isPassed=activeGroup>stepNum
    const stateCls=isActive?' is-active':isPassed?' is-passed':''
    return `<li class="px-stepper-item${stateCls}">${link('topic/'+c.id+'/'+slug,`<span class="px-stepper-dot" aria-hidden="true">${isPassed?icon('check',14):stepNum}</span><span class="px-stepper-label">${esc(t)}</span><small class="px-stepper-count">${count}편</small>`,'px-stepper-node'+(isActive?' chosen':''))}</li>`
   }).join('')}</ol>
  </nav>`
  :`<nav class="px-step-rail px-fold-tabs" aria-label="묶음별 이동">${['전체',...subs].map((t,i)=>{
  const slug=i?c.subs[i-1][0]:''
  const count=i?all.filter(o=>o.sub===t).length:all.length
  return link('topic/'+c.id+(slug?'/'+slug:''),`${i&&numbered?`<span class="px-sr-num">${i}</span>`:''}<span>${esc(t)}</span><small>${count}</small>`,activeGroup===i?'chosen':'')
 }).join('')}<button type="button" class="px-tabs-toggle" aria-expanded="false" data-tabs-toggle>전체 주제 펼치기</button></nav>`

 const bands=subs.map((s,i)=>{
  if(activeGroup&&i!==activeGroup-1)return ''
  const subset=all.filter(o=>o.sub===s)
  const [,,about,guide,mark]=c.subs[i]
  const live=steps?0:subset.filter(o=>o.demo||conceptIds.includes(o.id)).length
  const scenes=subset[0].en?`<div class="genregrid">${subset.map(o=>link('read/'+o.id,`<div>${image(o.id,o.name+' 원리 시연 정지 화면')}<span>${icon('play',14)} 0:08</span></div><h3>${o.name} <small>${o.en}</small></h3>${rowFact(o)}`)).join('')}</div><p class="fine">원리 시연 정지 화면 · Canvas 2D · Play-X Studio · 2026.12.21</p>`:''
  return `<section class="px-step-band${activeGroup?' is-single':''}">
   <div class="px-step-spine" aria-hidden="true">
    <span class="px-spine-num">${numbered?i+1:icon(mark,15)}</span>
    <span class="px-spine-line"></span>
   </div>
   <div class="px-step-grid${scenes?' is-scenes':''}">
    <div class="px-step-info">
     <div class="px-step-kicker">${numbered?icon(mark,15):''}<span>${steps?`${i+1}단계 · `:''}${subset.length}편${live?` · 시연 ${live}편`:''}</span></div>
     <h2>${esc(s)}</h2>
     <p class="px-step-about">${esc(about)}</p>
     <p class="px-step-gate${steps?'':' is-when'}">${icon(steps?'circle-check':'compass',16)}<span><b>${steps?'다음 단계 기준':'이럴 때 봅니다'}</b>${esc(guide)}</span></p>
    </div>
    ${scenes?`<div class="px-step-scenes">${scenes}</div>`:`<div class="px-step-rows">${subset.map((o,j)=>topicRow(o,`${i+1}.${j+1}`,steps)).join('')}</div>`}
   </div>
  </section>`
 }).join('')

 const checked=c.checked?`<p class="px-topic-checked">${icon('clock-3',15)}<span><b>무료 한도와 요금 확인일</b> ${c.checked[0]===c.checked[1]?c.checked[0]:c.checked.join(' ~ ')} · 학기를 시작하기 전에 각 글의 공식 문서에서 다시 확인합니다.</span></p>`:''
 return `<div class="category px-step-cat">${pageIntro(c.name,c.lead,pair===-1?'':link('compare/'+pair,icon('columns-2',17)+'비교하기','soft'))}${checked}${tabs}${activeGroup?'':renderEntryBox(c)}<div class="px-step-flow">${bands}</div></div>`
}

function renderHybridBanners(o){
 const m=o?.extras?.meta
 if(!m)return ''
 const list=[]
 if(m.sunset){
  const nowYM=new Date().toISOString().slice(0,7)
  const ended=nowYM>m.sunset.date
  const heading=ended?`${formatYearMonth(m.sunset.date)} 종료됨`:`${formatYearMonth(m.sunset.date)} 종료 예정`
  const moves=(m.sunset.moveTo||[]).map(id=>item(id)).filter(Boolean).map(t=>link('read/'+t.id,`${esc(t.name)} 보기${icon('arrow-right',14)}`,'px-banner-link')).join('')
  list.push(`<aside class="px-banner is-danger" aria-label="${esc(heading)}">${icon('info',17)}<div class="px-banner-body"><b>${esc(heading)}</b><p>${esc(m.sunset.what)}</p>${moves?`<div class="px-banner-links"><span>옮길 곳</span>${moves}</div>`:''}</div></aside>`)
 }
 if(m.notice){
  const info=NOTICE_META[m.notice.kind]||NOTICE_META.terms
  list.push(`<aside class="px-banner ${info.cls}" aria-label="${esc(info.label)}">${icon(info.icon,17)}<div class="px-banner-body"><b>${esc(info.label)}</b><p>${rich(m.notice.text)}</p></div></aside>`)
 }
 return list.join('')
}

function renderMetaStrip(o,compact=false){
 const m=o?.extras?.meta
 if(!m||(!m.version&&!m.checked))return ''
 const parts=[]
 if(m.version){
  const vText=[m.version.label,m.version.value].filter(Boolean).join(' ')
  parts.push(`<span><b>판</b>${esc(vText)}${m.version.released&&!compact?` <small>(${esc(m.version.released)})</small>`:''}</span>`)
 }
 if(m.checked){
  parts.push(`<span><b>확인일</b>${esc(m.checked)}${compact?'':' <small>· 요금·한도는 학기 시작 전 공식 문서 재확인</small>'}</span>`)
 }
 return `<div class="px-meta-strip${compact?' is-compact':''}" aria-label="기준 정보">${parts.join('')}</div>`
}

function renderQuickFacts(o){
 const q=o?.extras?.quick
 if(!q)return ''
 const kind=resolveArticleKind(o)
 const spec=QUICK_SPECS[kind]||QUICK_SPECS.do
 const entries=spec.filter(([k])=>q[k]!=null)
 if(!entries.length)return ''
 return `<dl class="px-q3" aria-label="한눈에 보기">${entries.map(([k,ic,label])=>`<div class="px-q3-item"><dt>${icon(ic,15)} ${esc(label)}</dt><dd>${esc(q[k])}</dd></div>`).join('')}</dl>`
}

function renderObservePanel(o){
 const list=o?.extras?.observe
 if(!list?.length)return ''
 return `<section class="px-hsec px-observe" data-rail="관찰 포인트">
  <div class="px-hsec-head"><h2>시연에서 확인할 점</h2><p>위 시연의 조작부를 직접 움직여 아래 차이를 확인합니다.</p></div>
  <ol class="px-obs-list">${list.map((ob,i)=>`<li><span class="px-obs-ctrl">${icon('eye',15)}<b>${esc(ob.control)}</b></span><p>${rich(ob.see)}</p></li>`).join('')}</ol>
 </section>`
}

function renderClinicPanel(o){
 const cl=o.extras?.clinic
 if(!cl||!cl.cases?.length)return ''
 const mode=cl.mode||'request'
 const multi=cl.cases.length>1
 const railLabel=mode==='myth'?'오해와 실제':'실전 클리닉'
 const railAttr=o.extras?.builder?'':` data-rail="${railLabel}"`
 return `<section class="px-hsec px-clinic${mode==='myth'?' is-myth':''}"${railAttr} data-clinic-id="${esc(o.id)}" data-clinic-mode="${esc(mode)}">
  <div class="px-hsec-head">
   <h2>${esc(cl.title)}</h2>
   ${cl.intro?`<p>${rich(cl.intro)}</p>`:''}
   ${multi?`<div class="px-utabs" role="group" aria-label="사례 선택">${cl.cases.map((cs,i)=>`<button type="button" data-clinic-case="${i}" aria-pressed="${i===0}">${esc(cs.label)}</button>`).join('')}</div>`:''}
  </div>
  <div class="px-clinic-stage" aria-live="polite"></div>
 </section>`
}

function clinicCaseHTML(cs,mode='request'){
 const isMyth=mode==='myth'
 const artImg=cs.art&&ART[cs.art]?`<div class="px-clinic-media">${image(cs.art,cs.label+' 장면 예시')}</div>`:''
 const goodBlock=isMyth
  ?`<p class="px-good-quote">${esc(cs.good)}</p>`
  :`<div class="px-stage-code">
    <div class="px-stage-bar"><span>바로 복사해서 사용</span><button type="button" class="px-stage-copy" data-action="copy" data-copy-text="${esc(cs.good)}" aria-label="조건을 보탠 요청문 복사">${icon('copy',14)}<span>복사</span></button></div>
    <p class="px-stage-text">${esc(cs.good)}</p>
   </div>`
 return `<div class="px-clinic-grid">
  <div class="px-clinic-col is-bad">
   <div class="px-col-label">${icon('circle-x',16)}<span>${isMyth?'흔한 오해':'모호한 시도'}</span></div>
   <p class="px-bad-quote">${esc(cs.bad)}</p>
   <div class="px-col-sub">${isMyth?'왜 어긋납니까':'이렇게 두면 생기는 문제'}</div>
   <ul class="px-col-list">${(cs.bugs||[]).map(b=>`<li>${rich(b)}</li>`).join('')}</ul>
  </div>
  <div class="px-clinic-col is-good">
   <div class="px-col-label">${icon('circle-check',16)}<span>${isMyth?'실제 동작':'조건을 보탠 요청'}</span></div>
   ${goodBlock}
   <div class="px-col-sub">${isMyth?'현장에서 확인할 것':'실행 뒤 확인할 것'}</div>
   <ul class="px-col-list">${(cs.verify||[]).map(v=>`<li>${rich(v)}</li>`).join('')}</ul>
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
   ${p.rows.map(r=>`<div class="px-spec-tr" role="row">${r.map((cell,ci)=>`<div role="cell">${ci>0?`<span class="px-col-label-m">${esc(p.cols[ci]||'')}</span>`:''}${ci===0?`<strong>${esc(cell)}</strong>`:`<span>${rich(cell)}</span>`}</div>`).join('')}</div>`).join('')}
  </div>
 </section>`
}

function renderHybridTop(o){
 if(!o?.extras)return ''
 return renderHybridBanners(o)+renderMetaStrip(o)+renderQuickFacts(o)
}

function renderHybridPanels(o){
 if(!o?.extras)return ''
 return renderBuilderPanel(o)+renderClinicPanel(o)+renderSpecPanel(o)
}

// 하위 호환 별칭
function renderHybridArticleHead(o){
 return renderHybridTop(o)+renderHybridPanels(o)
}

function renderHybridChecklist(o){
 const checks=o?.extras?.checks
 if(!checks?.length)return ''
 return `<div class="px-checklist" data-check-id="${esc(o.id)}">
  <div class="px-check-head">
   <strong>${icon('list-checks',17)}<span>실행 완료 확인표</span><em class="px-check-local">이 기기에 저장됨</em></strong>
   <div class="px-check-meta"><span class="px-check-count"></span><button type="button" class="px-check-reset" data-check-reset>${icon('refresh-cw',13)}초기화</button></div>
  </div>
  <div class="px-check-track" aria-hidden="true"><div class="px-check-fill"></div></div>
  <div class="px-check-list" role="group" aria-label="완료 확인 체크리스트">${checks.map((c,i)=>`<button type="button" class="px-check-row" role="checkbox" aria-checked="false" data-check-idx="${i}"><span class="px-chk-box" aria-hidden="true">${icon('check',13)}</span><span><b>${esc(c[0])}</b><small>${rich(c[1])}</small></span></button>`).join('')}</div>
 </div>`
}

function renderTrapItem(title,cause,fix,verify,linkId,openFirst,singleText){
 if(!cause||!fix){
  return `<details class="px-trap"${openFirst?' open':''}><summary><span>${esc(title)}</span>${icon('chevron-down',17)}</summary><p class="px-trap-single">${rich(singleText||'')}</p></details>`
 }
 const refLink=linkId&&item(linkId)?textAction('read/'+linkId,item(linkId).name+' 보기'):''
 return `<details class="px-trap"${openFirst?' open':''}><summary><span>${esc(title)}</span>${icon('chevron-down',17)}</summary><div class="px-trap-grid"><div class="px-trap-cause"><b>원인</b><p>${rich(cause)}</p></div><div class="px-trap-fix"><b>바로 푸는 방법</b><p>${rich(fix)}</p>${verify?`<p class="px-trap-verify"><strong>고쳐졌는지 확인</strong> ${rich(verify)}</p>`:''}${refLink}</div></div></details>`
}

function renderHybridTraps(o){
 const h=o?.howto,ext=o?.extras
 const items=[]
 if(h?.traps?.length){
  h.traps.forEach(([title,text],i)=>{
   const td=ext?.trapsDetail?.[i]
   items.push(renderTrapItem(title,td?.cause,td?.fix,td?.verify,td?.link,i===0,text))
  })
 }
 if(ext?.traps?.length){
  ext.traps.forEach((tp,i)=>{
   items.push(renderTrapItem(tp.symptom,tp.cause,tp.fix,tp.verify,tp.link,!items.length&&i===0,''))
  })
 }
 if(!items.length)return ''
 return `<section class="traps px-traps" data-rail="막힐 때"><h2>${icon('life-buoy',19)} 막힐 때</h2><div class="px-trap-list">${items.join('')}</div></section>`
}

function renderHybridHowto(o){
 const h=o.howto
 if(!h)return ''
 const checkHtml=renderHybridChecklist(o)||`<p class="howdone">${icon('circle-check',18)}<span><b>다 됐는지 확인</b>${esc(h.done)}</span></p>`
 return `<section class="howto px-howto" data-rail="하는 순서">
  <h2>${icon('list-checks',19)} 하는 순서</h2>
  <ol>${h.steps.map(([title,text])=>`<li><h3>${esc(title)}</h3><p>${rich(text)}</p></li>`).join('')}</ol>
  ${checkHtml}
 </section>${renderHybridTraps(o)}`
}

// howto가 없는 글에서도 checks와 extras.traps를 독립 렌더링합니다(ADR-0007 P0-5).
function renderHybridStandalone(o){
 if(!o?.extras)return ''
 const chk=o.extras.checks?.length?`<section class="px-hsec" data-rail="확인표">${renderHybridChecklist(o)}</section>`:''
 const trp=renderHybridTraps(o)
 return chk+trp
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

function renderVersusStrip(x,y){
 const pairKey=x.id<y.id?x.id+'|'+y.id:y.id+'|'+x.id
 const v=DATA.versus?.[pairKey]
 if(!v)return ''
 const side=(o,first)=>`<div><b>${esc(o.name)} 고를 때</b><p>${rich(first?v.pickA:v.pickB)}</p><a target="_blank" rel="noopener noreferrer" href="${esc(first?v.srcA:v.srcB)}" aria-label="${esc(o.name)} 근거 문서 새 창으로 열기">근거 문서${icon('arrow-up-right',14)}</a></div>`
 return `<section class="px-versus-strip" aria-label="선택 요약">
  ${side(x,x.id<y.id)}
  ${side(y,y.id<x.id)}
 </section>`
}

function mountHybrid(o,c){
 // 0. 320-479px 단계·분류 탭 펼치기 토글
 const foldNav=main.querySelector('.px-fold-tabs')
 const foldBtn=foldNav?.querySelector('[data-tabs-toggle]')
 if(foldNav&&foldBtn){
  foldBtn.onclick=()=>{
   const open=foldNav.classList.toggle('is-open')
   foldBtn.setAttribute('aria-expanded',String(open))
   foldBtn.textContent=open?'접기':(foldNav.getAttribute('aria-label')==='단계별 이동'?'전체 단계 펼치기':'전체 주제 펼치기')
  }
 }

 // 분야 첫 화면의 찾는 방법 전환
 const entryBox=main.querySelector('.px-entry')
 if(entryBox){
  const picks=[...entryBox.querySelectorAll('[data-entry]')],views=[...entryBox.querySelectorAll('[data-entry-view]')]
  picks.forEach(b=>{b.onclick=()=>{
   picks.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
   views.forEach(v=>{v.hidden=v.dataset.entryView!==b.dataset.entry})
  }})
 }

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

 // 2. 실전 클리닉 / 오해와 실제 탭
 const clinicBox=main.querySelector('.px-clinic')
 if(clinicBox&&o?.extras?.clinic){
  const cases=o.extras.clinic.cases
  const mode=o.extras.clinic.mode||'request'
  const btns=[...clinicBox.querySelectorAll('[data-clinic-case]')]
  const stage=clinicBox.querySelector('.px-clinic-stage')
  const show=i=>{
   const cs=cases[i];if(!cs)return
   btns.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
   stage.innerHTML=clinicCaseHTML(cs,mode)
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

 // 4. 인터랙티브 완료 체크리스트 (howto 독립 동작)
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

// 오류 메시지 사전 (#errors · #errors/<slug>, ADR-0007 Phase 5)
const ERROR_KIND_LABELS={message:'오류 문구',symptom:'화면 증상'}

function errorRowHTML(e){
 const toolLabel=ERROR_TOOLS[e.tool]||e.tool
 const kindLabel=ERROR_KIND_LABELS[e.kind]||e.kind
 const title=e.kind==='message'?`<code>${esc(e.message)}</code>`:`<strong>${esc(e.message)}</strong>`
 return `<a href="#errors/${esc(e.id)}" class="px-err-row"><div class="px-err-row-main"><div class="px-err-meta"><span class="px-err-tool">${esc(toolLabel)}</span><span class="px-err-kind is-${esc(e.kind)}">${esc(kindLabel)}</span></div>${title}<p>${esc(e.meaning)}</p></div>${icon('chevron-right',17)}</a>`
}

function errorsPage(slug=''){
 const list=DATA.errorIndex||[]
 if(slug){
  const e=window.PX_ERRORS?.[slug]
  if(!e)return loadError(true)
  const toolLabel=ERROR_TOOLS[e.tool]||e.tool
  const kindLabel=ERROR_KIND_LABELS[e.kind]||e.kind
  const related=e.link?item(e.link):null
  return `<article class="px-err-detail">
   <a href="#errors" class="px-err-back">${icon('arrow-left',16)}<span>오류 메시지 사전 목록</span></a>
   <header class="px-err-hero">
    <div class="px-err-meta"><span class="px-err-tool">${esc(toolLabel)}</span><span class="px-err-kind is-${esc(e.kind)}">${esc(kindLabel)}</span><span class="px-err-count">원인 ${e.causes.length}가지</span></div>
    <h1 class="${e.kind==='message'?'is-code':''}">${esc(e.message)}</h1>
    ${e.variants?.length?`<div class="px-err-variants"><span>비슷하게 뜨는 문구</span><div>${e.variants.map(v=>`<code>${esc(v)}</code>`).join('')}</div></div>`:''}
   </header>
   <dl class="px-err-summary" aria-label="오류 요약">
    <div><dt>${icon('compass',15)}<span>어디서 보입니까</span></dt><dd>${esc(e.where)}</dd></div>
    <div><dt>${icon('info',15)}<span>무슨 뜻입니까</span></dt><dd>${esc(e.meaning)}</dd></div>
   </dl>
   <section class="px-err-causes" aria-labelledby="errCausesTitle">
    <div class="px-hsec-head">
     <h2 id="errCausesTitle">원인을 가르는 확인 순서</h2>
     <p>위에서부터 확인해 내 화면과 맞는 원인을 고릅니다.</p>
    </div>
    <ol class="px-cause-list">${e.causes.map((c,i)=>`<li class="px-cause-item">
     <div class="px-cause-head"><span class="px-cause-num">${String(i+1).padStart(2,'0')}</span><h3>${esc(c.cause)}</h3></div>
     <dl class="px-cause-dl">
      <div><dt>${icon('stethoscope',15)}<span>이렇게 구분합니다</span></dt><dd>${esc(c.tell)}</dd></div>
      <div><dt>${icon('wrench',15)}<span>조치</span></dt><dd>${esc(c.fix)}</dd></div>
     </dl>
    </li>`).join('')}</ol>
   </section>
   <section class="px-err-ask" aria-labelledby="errAskTitle">
    <div class="px-hsec-head"><h2 id="errAskTitle">AI에게 바로 건네는 질문</h2><p>오류 문구와 함께 아래 조건을 붙여 보내면 엉뚱한 우회를 막을 수 있습니다.</p></div>
    <div class="px-stage-code">
     <div class="px-stage-bar"><span>바로 복사해서 사용</span><button type="button" class="px-stage-copy" data-action="copy" data-copy-text="${esc(e.ask)}" aria-label="AI 질문 문장 복사">${icon('copy',14)}<span>복사</span></button></div>
     <p class="px-stage-text">${esc(e.ask)}</p>
    </div>
   </section>
   <div class="px-err-guards">
    <aside class="px-err-dont" aria-label="피해야 할 행동">
     <div class="px-guard-title">${icon('circle-x',16)}<b>피해야 할 행동</b></div>
     <p>${esc(e.dont)}</p>
    </aside>
    <aside class="px-err-done" aria-label="해결 확인">
     <div class="px-guard-title">${icon('circle-check',16)}<b>해결 확인</b></div>
     <p>${esc(e.done)}</p>
    </aside>
   </div>
   ${related?`<section class="px-err-related"><h2>함께 볼 가이드</h2>${link('read/'+related.id,`${groupIcon(cat(related.cat),19)}<span><b>${esc(related.name)}</b><small>${esc(related.lead)}</small></span>${icon('arrow-right',17)}`,'px-err-link-card')}</section>`:''}
   <details class="essay resources"><summary>${icon('book-open',20)}<span>근거와 참고 자료 · ${e.refs.length}</span>${icon('chevron-down',17)}</summary>${refsHTML(e.refs)}</details>
  </article>`
 }
 const msgCount=list.filter(e=>e.kind==='message').length
 const symCount=list.filter(e=>e.kind==='symptom').length
 const toolCounts=new Map()
 for(const e of list)toolCounts.set(e.tool,(toolCounts.get(e.tool)||0)+1)
 const toolOpts=[...toolCounts.entries()].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<option value="${esc(k)}">${esc(ERROR_TOOLS[k]||k)} (${n})</option>`).join('')
 return `<div class="px-err-index">
  ${pageIntro('오류 메시지 사전',`터미널과 브라우저에서 자주 만나는 오류 ${list.length}건을 모았습니다. 오류 문구를 그대로 붙여 넣으면 파일 경로와 숫자를 정리해 원인과 AI 질문 문장을 바로 찾아 줍니다.`)}
  ${typeof lexiconSwitch==='function'?lexiconSwitch('errors'):''}
  <div class="px-err-bar">
   <label class="dict px-err-search">${icon('search')}<input type="search" id="errSearch" aria-label="오류 문구 또는 화면 증상 검색" placeholder="예: Module not found, CORS, 404, 검은 화면"></label>
   <select id="errTool" aria-label="도구별 필터"><option value="">모든 도구 (${list.length})</option>${toolOpts}</select>
  </div>
  <div class="px-err-pills" role="group" aria-label="유형별 필터">
   <button type="button" class="px-err-pill" data-err-kind="" aria-pressed="true">전체 <span>${list.length}</span></button>
   <button type="button" class="px-err-pill" data-err-kind="message" aria-pressed="false">오류 문구 <span>${msgCount}</span></button>
   <button type="button" class="px-err-pill" data-err-kind="symptom" aria-pressed="false">화면 증상 <span>${symCount}</span></button>
  </div>
  <p class="fine" id="errStatus" role="status"></p>
  <div id="errList" class="px-err-list"></div>
 </div>`
}

function mountErrors(slug=''){
 if(slug)return
 const input=$('#errSearch'),toolSel=$('#errTool'),status=$('#errStatus'),host=$('#errList')
 if(!input||!toolSel||!host)return
 const pills=[...main.querySelectorAll('[data-err-kind]')]
 let kind=''
 const draw=()=>{
  const raw=input.value.trim(),tool=toolSel.value
  const pool=raw?matchErrors(raw,indexErrors.length):indexErrors
  const filtered=pool.filter(e=>(!kind||e.kind===kind)&&(!tool||e.tool===tool))
  status.textContent=filtered.length
   ?(raw||kind||tool?`${filtered.length}건의 오류를 찾았습니다.`:`전체 ${filtered.length}건 · 항목을 누르면 원인 판별 순서와 AI 질문 문장을 봅니다.`)
   :'일치하는 오류가 없습니다. 오류 문구 앞부분이나 도구 이름을 줄여 검색해 보십시오.'
  if(!filtered.length){
   host.innerHTML=`<div class="empty">${ART['t2-empty-search']?`<img class="px-empty-spot" src="${ART['t2-empty-search']}" width="200" height="113" loading="lazy" decoding="async" alt="">`:''}<h2>일치하는 오류가 없습니다</h2><p>파일 경로나 따옴표는 빼고 핵심 영문 문구 또는 증상을 입력해 보십시오.</p></div>`
   return
  }
  host.innerHTML=filtered.map(errorRowHTML).join('')
 }
 let timer=0
 input.oninput=()=>{clearTimeout(timer);timer=setTimeout(draw,90)}
 toolSel.onchange=draw
 pills.forEach(p=>{
  p.onclick=()=>{
   kind=p.dataset.errKind||''
   pills.forEach(b=>b.setAttribute('aria-pressed',String(b===p)))
   draw()
  }
 })
 draw()
}
