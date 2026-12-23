'use strict'
// 화면 도감의 네 화면입니다. app.js가 env(icon, link, say 등)를 건네고 html(route)과 mount(root,route)를 부릅니다.
;(()=>{
const UI=window.PX_UI,{esc}=UI.kit
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)]
const X=()=>UI.index,term=id=>UI.byId[id],name=id=>term(id)?.ko||''
const env=()=>UI.env,icon=(n,s)=>env().icon(n,s)
UI.ready=()=>{
 if(UI.byId)return
 UI.byId=Object.create(null)
 for(const t of X().terms)UI.byId[t.id]=t
}

/* ── 찾기 ──
   띄어쓰기와 어미가 달라도 찾도록 자모 세 개씩 겹치는 정도를 봅니다("붙네"와 "붙는"). 여러 용어에 나오는 흔한 조각은 낮게 칩니다. */
const norm=s=>String(s).toLowerCase().replace(/[^0-9a-z가-힣]+/g,'')
const stem=w=>w.replace(/(입니까|합니까|할까요|습니다|에서|으로|하는|되는|오는|나는|지는|이랑|하고|까지|부터|은|는|이|가|을|를|와|과|랑|도|에|로|의)$/,'')
// 같은 뜻으로 섞어 쓰는 말과 붙여 넣은 기호를 한 가지로 맞춥니다.
const SAME=[[/글씨/g,'글자'],[/단추/g,'버튼'],[/꼭대기|천장/g,'맨위'],[/밑(?!줄)/g,'아래'],[/핸드폰|휴대폰|스마트폰|모바일/g,'폰'],[/클릭하|터치하/g,'누르'],[/클릭/g,'누르'],[/사각형/g,'네모'],[/진짜/g,'정말'],[/까만|까맣|검은/g,'어두운'],[/삭제/g,'지우'],[/대면/g,'올리면'],[/동그라미/g,'동그란']]
const SIGN=[[/[\u2261\u2630]/g,'줄 세 개'],[/[\u22ee\u22ef\u2026]|\.{3}|·{3}/g,'점 세 개'],[/\+/g,'더하기'],[/[\u00d7\u2715]/g,'엑스'],[/>/g,'꺾쇠']]
const swap=(s,table)=>table.reduce((a,[from,to])=>a.replace(from,to),s),same=s=>swap(norm(s),SAME)
const grams=s=>{const n=same(s).normalize('NFD'),o=new Set();for(let i=0;i<n.length-2;i++)o.add(n.slice(i,i+3));return o}
// 어느 물음에나 붙는 말은 닮은 정도를 흐리므로 셈에서 뺍니다. 남는 말이 없으면 적은 그대로 봅니다.
const FILL=/^(때|것|것은|거|게|이거|그거|뭐|뭐예요|뭐라고|이름|부르는|좀|안|더|잘|할|있는|있을|있음|있게|하는|하기|하게|하면|되는|나오는|나옴|보이는|해요|해|주세요|싶음|싶어요|어떻게)$/
const plain=text=>{const all=String(text).split(/[\s,?!.]+/).filter(Boolean),kept=all.filter(w=>!FILL.test(w));return (kept.length?kept:all).join(' ')}
let gramCache=null
function gramTable(){
 if(gramCache)return gramCache
 const df=new Map(),rows=X().terms.map(t=>({t,ko:norm(t.ko),en:norm(t.en),aka:t.aka.map(norm),seek:t.seek.map(same),a:grams([t.ko,...t.aka].join(' ')),s:t.seek.map(grams),b:grams(t.one)}))
 for(const r of rows){r.all=new Set([...r.a,...r.s.flatMap(x=>[...x])]);for(const g of new Set([...r.all,...r.b]))df.set(g,(df.get(g)||0)+1)}
 return gramCache={rows,idf:g=>Math.log((rows.length+1)/((df.get(g)||rows.length)+.5))}
}
UI.search=text=>{
 text=swap(String(text),SIGN)
 const all=norm(text),said=plain(text),words=said.split(' ').map(w=>same(stem(w))).filter(Boolean)
 if(!words.length)return []
 const {rows,idf}=gramTable(),qg=[...grams(said)],total=qg.reduce((n,g)=>n+idf(g),0)||1
 // 어느 용어와도 거의 겹치지 않는 말("태양계 행성")에는 억지로 답하지 않습니다.
 const near=Math.max(...rows.map(r=>qg.reduce((n,g)=>n+(r.all.has(g)||r.b.has(g)?idf(g):0),0)/total))
 if(qg.length&&near<.3)return []
 return rows.map(r=>{
  let p=qg.reduce((n,g)=>n+(r.all.has(g)?idf(g):r.b.has(g)?idf(g)*.7:0),0)*2
  // 모습 말 하나와 통째로 닮았으면 여러 모습 말에 흩어져 닮은 것보다 높게 봅니다.
  p+=Math.max(0,...r.s.map(set=>qg.reduce((n,g)=>n+(set.has(g)?idf(g):0),0)/total))*14
  if(r.ko===all||r.en===all)p+=100
  if(r.aka.includes(all))p+=60
  if(all.length>2&&r.seek.some(s=>s.includes(all)||s.length>3&&all.includes(s)))p+=30
  for(const w of words){
   if(r.ko===w||r.en===w)p+=40
   else if(r.ko.includes(w))p+=w.length>1?14:9
   if(r.aka.includes(w))p+=22
   else if(w.length>1&&r.aka.some(a=>a.includes(w)))p+=8
   if(w.length>1&&r.seek.some(s=>s.includes(w)))p+=8
  }
  return [p,r.t.id]
 }).filter(x=>x[0]>8).sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1])
}
// 두 용어를 함께 적으면 비교를 맨 위에 둡니다. "시트"처럼 뒷말만 적어도 되고, 낱말마다 서로 다른 용어를 가리켜야 합니다.
const setFor=text=>{
 const words=[...new Set(String(text).split(/[\s,?!.]+/).map(w=>norm(stem(w))).filter(w=>w.length>1))],whole=norm(text)
 const hits=words.map(w=>new Set(X().terms.filter(t=>[t.ko,t.en,...t.aka].some(a=>{const n=norm(a);return n===w||n.endsWith(w)&&String(a).split(' ').length>1})).map(t=>t.id)))
 const named=new Set(X().terms.filter(t=>norm(t.ko).length>2&&whole.includes(norm(t.ko))).map(t=>t.id))
 return X().sets.map(s=>{
  const ids=[...new Set(s.ids)],by=hits.map(h=>ids.filter(i=>h.has(i))).filter(a=>a.length)
  const two=by.some((a,i)=>by.some((b,k)=>k>i&&new Set([...a,...b]).size>1&&a.some(x=>b.some(y=>x!==y))))
  return [ids.filter(i=>named.has(i)).length>1?2:two?1:0,s]
 }).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).slice(0,3)
}

/* ── 조각 ── */
const mini=id=>UI.minis?.[id]?`<svg viewBox="0 0 200 136" aria-hidden="true" focusable="false">${UI.minis[id]}</svg>`:''
const tile=(id,sub)=>{const t=term(id);return `<a class="ua-tile" href="#ui/${id}"><span class="ua-pic">${mini(id)}</span><b>${esc(t.ko)}<i>${esc(t.en)}</i></b><span>${esc(sub||t.one)}</span></a>`}
const setLink=s=>`<a class="ua-set" href="#ui/compare/${s.id}"><b>${esc(s.name)}</b><span>${esc(s.ask)}</span></a>`
const nameTag=t=>`${esc(t.ko)} <span class="ua-en" lang="en">${esc(t.en)}</span>`
const saveKey='uiSaved',recentKey='uiRecent'
const list=key=>{const v=env().readStore(key,[]);return Array.isArray(v)?v.filter(x=>x&&typeof x.id==='string'&&typeof x.ko==='string'):[]}
const isSaved=id=>list(saveKey).some(x=>x.id===id)
const saveBtn=id=>{const on=isSaved(id);return `<button type="button" class="ua-btn" data-ui-save="${id}" aria-pressed="${on}">${icon(on?'bookmark-check':'bookmark',18)}<span>${on?'보관 해제':'보관'}</span></button>`}

/* ── 첫 화면 ── 펼친 자리와 찾던 말은 뒤로 돌아왔을 때도 그대로 둡니다. */
const memo={q:'',open:new Set(),sets:false,scene:0,quiz:0,look:-1,swap:{}}
const TRIES=['아래에서 올라오는 창','점 세 개','모달과 시트','글자가 붙어 답답함']
const looks=()=>X().looks
const results=()=>{
 const q=memo.q.trim();if(!q)return ''
 const ids=UI.search(q),sets=setFor(q)
 return `<section class="ua-blk" style="margin-top:var(--px-raw-space-6)"><h2>“${esc(q)}”에 가까운 용어</h2>${sets.length?`<div class="ua-sets">${sets.map(setLink).join('')}</div>`:''}${ids.length?`<div class="ua-tiles">${ids.map(id=>tile(id)).join('')}</div>`:'<p class="ua-empty">가까운 용어가 없습니다. 짧은 생김새 말로 다시 찾거나 아래 그림에서 고릅니다. 예: 줄 세 개, 회색 네모.</p>'}</section>`
}
const group=c=>{
 const all=X().terms.filter(t=>t.cat===c.key),core=all.filter(t=>t.core),open=memo.open.has(c.key),shown=open?all:[...core,...all.filter(t=>!t.core)].slice(0,4)
 return `<div class="ua-grp" id="ua-${c.key}" data-ui-group="${c.key}"><h3 tabindex="-1">${esc(c.name)} <small>${esc(c.ask)}</small></h3><div class="ua-tiles">${shown.map(t=>tile(t.id)).join('')}</div>${shown.length<all.length||open?`<button type="button" class="ua-btn ua-more" data-ui-more="${c.key}" aria-expanded="${open}">${open?'처음 것만 보기':`${esc(c.name)} ${all.length}개 모두 보기`}</button>`:''}</div>`
}
const setsHTML=()=>{const s=X().sets;return `<div class="ua-sets">${(memo.sets?s:s.slice(0,6)).map(setLink).join('')}</div>${memo.sets?'':`<button type="button" class="ua-btn ua-more" data-ui-sets>비교 ${s.length}개 모두 보기</button>`}`}
const home=()=>{const ask=env().ask();if(ask)memo.q=ask;return `<div class="ua"><div class="pageintro"><div><h1>화면 도감</h1><p>화면에서 본 것의 이름을 찾고, 그 이름으로 AI에게 요청합니다.</p></div></div>${env().lexiconSwitch('ui')}
<form class="ua-find" role="search" data-ui-find>${UI.kit.ic('search',20)}<input type="search" name="ua-q" autocomplete="off" aria-label="모습이나 이름으로 찾기" placeholder="모습이나 이름으로 찾습니다" value="${esc(memo.q)}"></form>
<div class="ua-tries"><span>이렇게 적어도 됩니다</span>${TRIES.map(t=>`<button type="button" data-ui-try="${t}">${t}</button>`).join('')}</div>
<div data-ui-results>${results()}</div>
<div data-ui-rest>
<section class="ua-blk" style="margin-top:var(--px-raw-space-8)"><h2>어떤 모습이었습니까?</h2><div class="ua-tiles is-looks" data-ui-looks>${looks().map((l,i)=>`<button type="button" class="ua-tile" data-ui-look="${i}" aria-expanded="false"><span class="ua-pic">${mini(l.pic)}</span><b>${esc(l.name)}</b></button>`).join('')}</div></section>
<section class="ua-blk"><h2>화면에서 짚어 보기</h2><p>궁금한 곳을 가리키거나 누르면 이름이 나옵니다.</p><div data-ui-scene></div></section>
<section class="ua-blk"><h2>헷갈리는 용어</h2><p>둘 가운데 무엇을 말해야 하는지 나란히 놓고 고릅니다.</p><div data-ui-setbox>${setsHTML()}</div></section>
<section class="ua-blk"><h2>종류별로 보기</h2><p>그림 ${X().terms.length}개를 여덟 갈래로 모았습니다.</p><div class="ua-jump" role="group" aria-label="갈래로 바로 가기">${X().cats.map(c=>`<button type="button" class="ua-pill" data-ui-jump="${c.key}">${esc(c.name)}</button>`).join('')}</div>${X().cats.map(group).join('')}</section>
<section class="ua-blk"><h2>이름 떠올리기</h2><p>그림을 보고 이름을 먼저 떠올린 뒤 확인합니다.</p><div data-ui-quiz></div></section>
<section class="ua-blk"><h2>프런트엔드 용어 설명집</h2><p>화면 뒤에서 일하는 용어까지 ${X().glossary.toLocaleString('ko-KR')}개를 ${X().chapters.length}장으로 나눠 글로 읽습니다.</p><div class="ua-row"><a class="ua-btn" href="#ui/all">설명집 펼치기</a></div></section>
</div></div>`}

function mountHome(root,signal){
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal}),box=$('[data-ui-results]',root),rest=$('[data-ui-rest]',root),input=$('[data-ui-find] input',root)
 let told
 const find=()=>{
  memo.q=input.value;box.innerHTML=results()
  const some=!!$('.ua-tile,.ua-set',box);rest.hidden=some
  clearTimeout(told);if(memo.q.trim())told=setTimeout(()=>{if(!signal.aborted)UI.say(some?`가까운 용어 ${$$('.ua-tile',box).length}개`:'가까운 용어가 없습니다.')},700)
 }
 on(input,'input',find)
 on($('[data-ui-find]',root),'submit',e=>{e.preventDefault();$('a',box)?.focus()})
 rest.hidden=!!$('.ua-tile,.ua-set',box)
 // 후보는 누른 그림이 있는 줄 바로 아래에 폅니다. 휴대폰에서도 누른 곳에서 눈을 떼지 않습니다.
 const grid=$('[data-ui-looks]',root)
 const look=(i,back)=>{
  $('.ua-cand',grid)?.remove()
  const tiles=$$('[data-ui-look]',grid),was=tiles[i].getAttribute('aria-expanded')==='true'
  tiles.forEach((b,k)=>b.setAttribute('aria-expanded',k===i&&!was))
  memo.look=was?-1:i
  if(was)return
  const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length,l=looks()[i]
  const el=document.createElement('div');el.className='ua-cand';el.dataset.at=i
  el.innerHTML=`<h3>${esc(l.name)} <small>이 가운데 있습니다</small></h3><div class="ua-tiles">${l.ids.map(id=>tile(id)).join('')}</div>`
  tiles[Math.min(tiles.length-1,(Math.floor(i/cols)+1)*cols-1)].after(el)
  if(back)return
  el.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  UI.say(l.ids.map(name).join(', '))
 }
 if(memo.look>=0)look(memo.look,true)
 on(root,'click',e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.uiTry){input.value=b.dataset.uiTry;find();input.focus({preventScroll:true})}
  if(b.dataset.uiLook)look(+b.dataset.uiLook)
  if(b.dataset.uiMore){
   const k=b.dataset.uiMore,had=memo.open.has(k);had?memo.open.delete(k):memo.open.add(k)
   const old=b.closest('.ua-grp'),n=$$('.ua-tile',old).length
   old.outerHTML=group(X().cats.find(c=>c.key===k));const now=$('#ua-'+k,root)
   if(had){now.scrollIntoView({block:'start'});$('[data-ui-more]',now).focus({preventScroll:true})}else $$('.ua-tile',now)[n]?.focus({preventScroll:true})
  }
  if(b.dataset.uiJump){const g=$('#ua-'+b.dataset.uiJump,root);g.scrollIntoView({block:'start'});$('h3',g).focus({preventScroll:true})}
  if(b.dataset.uiSets!=null){memo.sets=true;const h=$('[data-ui-setbox]',root);h.innerHTML=setsHTML();$$('.ua-set',h)[6]?.focus({preventScroll:true})}
 })
 mountScene($('[data-ui-scene]',root),signal)
 mountQuiz($('[data-ui-quiz]',root),signal)
}

/* 화면에서 짚어 보기. 가리키면 이름이 나오고, 이름을 누르면 자리가 표시됩니다. */
const t=id=>` data-t="${id}"`
const tap=(id,html,cls='')=>`<span class="${cls}"${t(id)}>${html}</span>`
const SCENES=[
['알림장',()=>`<div class="ua-s-top"${t('header')}><b>우리 반 알림장</b><span class="ua-s-nav"${t('gnb')}><i>알림</i><i>과제</i><i>사진</i></span><span class="ua-sp"></span>${tap('search-bar',UI.kit.ic('search',14)+'검색','ua-s-in')}${tap('avatar','가온','ua-s-av')}</div>
<div class="ua-s-ban"${t('banner')}><span>내일은 체험 학습 날입니다.</span><span>닫기</span></div>
<div class="ua-s-hero"${t('hero')}><div><b class="ua-s-h">이번 주에 할 일을<br>한눈에 봅니다</b><p>준비물과 과제를 날짜별로 모았습니다.</p><div class="ua-s-btns">${tap('cta-button','알림 쓰기','ua-s-b is-main')}${tap('secondary-button','지난 알림','ua-s-b')}</div></div><div class="ua-s-art"><i></i><i></i></div></div>
<div class="ua-s-tabs"${t('tab')}><span>오늘</span><span>이번 주</span><span>전체</span></div>
<div class="ua-s-cards">${[['새 글','준비물','색연필, 풀, 가위'],['중요','현장 체험 학습','금요일 9시 출발'],['과제','독서 기록장','월요일까지']].map(([a,b,c])=>`<div class="ua-s-card"${t('card')}>${tap('badge',a,'ua-s-bdg')}${tap('kebab-menu',UI.kit.ic('ellipsis-vertical',16),'ua-s-keb')}<b>${b}</b><p>${c}</p></div>`).join('')}</div>
<div class="ua-s-foot"${t('footer')}><span>가온초등학교 4학년 2반</span><span>이용 안내</span></div>`],
['퀴즈 게임',()=>`<div class="ua-s-game"><div class="ua-s-line"><b>3번 문제</b>${tap('hud','점수 20 · 남은 시간 0:24','ua-s-hud')}</div><div class="ua-s-prog"${t('progress-bar')}><i></i></div><b class="ua-s-h">물이 얼음으로 바뀌는 온도는 몇 도입니까?</b><div class="ua-s-ch"${t('radio-button')}><span>영하 10도</span><span class="is-on">0도</span><span>10도</span><span>100도</span></div><div class="ua-s-btns">${tap('cta-button','정답 확인','ua-s-b is-main')}${tap('ghost-button','힌트 보기','ua-s-b is-ghost')}</div>${tap('toast',UI.kit.ic('check',15)+'답을 저장했습니다','ua-s-toast')}</div>`],
['학급 관리',()=>`<div class="ua-s-app"><div class="ua-s-side"${t('sidebar')}><b>4학년 2반</b><span class="is-on">출석</span><span>과제</span><span>모둠</span><span>상담</span></div><div class="ua-s-main"><span class="ua-s-crumb"${t('breadcrumb')}>학급 관리 / 출석 / 오늘</span><div class="ua-s-line"><b class="ua-s-h">오늘 출석</b><span class="ua-s-seg"${t('segmented-control')}><span class="is-on">표</span><span>자리</span></span></div><div class="ua-s-stat">${[['출석','22명'],['지각','1명'],['결석','1명']].map(([a,b])=>`<div${t('card')}>${a}<b>${b}</b></div>`).join('')}</div>
<div class="ua-s-tb"${t('table')}><div><i>번호</i><i>이름</i><i>등교</i><i>확인</i></div>${[['1','가온','8:32'],['2','나래','8:41'],['3','다온','8:44']].map(r=>`<div>${r.map(x=>`<span>${x}</span>`).join('')}${tap('toggle-switch','','ua-s-tog')}</div>`).join('')}</div><span class="ua-s-pg"${t('pagination')}><span class="is-on">1</span><span>2</span><span>3</span></span></div></div>`]]
function mountScene(host,signal){
 let stop=null
 const draw=()=>{
  stop?.abort();stop=new AbortController();signal.addEventListener('abort',()=>stop.abort(),{once:true,signal:stop.signal})
  const o={signal:stop.signal},html=SCENES[memo.scene][1](),ids=[...new Set([...html.matchAll(/data-t="([^"]+)"/g)].map(m=>m[1]))]
  host.innerHTML=`<div class="ua-switch" role="group" aria-label="예시 화면">${SCENES.map(([n],i)=>`<button type="button" data-i="${i}" aria-pressed="${i===memo.scene}">${n}</button>`).join('')}</div><div class="ua-pick-box"><div><div class="ua-mat"><div class="ua-scene">${html}<div class="ua-spot"><b></b></div></div></div><div class="ua-names" role="group" aria-label="이 화면에 있는 부품">${ids.map(id=>`<button type="button" class="ua-pill" data-id="${id}">${esc(name(id))}</button>`).join('')}</div></div><div class="ua-said"></div></div>`
  const scene=$('.ua-scene',host),spot=$('.ua-spot',host),said=$('.ua-said',host),pills=$$('.ua-names .ua-pill',host)
  let lock=null
  const show=(el,tell)=>{
   if(!el)return
   const a=scene.getBoundingClientRect(),b=el.getBoundingClientRect(),id=el.dataset.t,x=term(id)
   Object.assign(spot.style,{left:b.left-a.left-3+'px',top:b.top-a.top-3+'px',width:b.width+6+'px',height:b.height+6+'px'})
   spot.classList.toggle('is-under',b.top-a.top<28);spot.classList.toggle('is-right',b.left-a.left>a.width*.6);spot.classList.add('is-on');spot.firstChild.textContent=name(id)
   if(said.dataset.id!==id){said.dataset.id=id;said.innerHTML=`<h3>${esc(x.ko)}</h3><span class="ua-en" lang="en">${esc(x.en)}</span><p>${esc(x.one)}</p><a class="ua-btn" href="#ui/${id}">실물 만져 보기</a>`}
   pills.forEach(p=>p.setAttribute('aria-pressed',p.dataset.id===id))
   if(tell)UI.say(x.ko+'. '+x.one)
  }
  scene.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||lock)return;show(e.target.closest('[data-t]'))},o)
  scene.addEventListener('click',e=>{const el=e.target.closest('[data-t]');if(el){lock=lock===el?null:el;show(el,true)}},o)
  pills.forEach(p=>p.addEventListener('click',()=>{lock=$(`[data-t="${p.dataset.id}"]`,scene);show(lock,true)},o))
  $$('.ua-switch button',host).forEach(b=>b.addEventListener('click',()=>{memo.scene=+b.dataset.i;draw();$$('.ua-switch button',host)[memo.scene].focus({preventScroll:true})},o))
  // 좁은 폭에서 숨은 부품은 이름 버튼도 숨깁니다. 폭이 바뀌면 다시 셉니다.
  const seen=el=>el&&el.getClientRects().length>0
  const fit=()=>{
   pills.forEach(p=>p.hidden=!$$(`[data-t="${p.dataset.id}"]`,scene).some(seen))
   if(lock&&!seen(lock))lock=null
   show(lock||$$('[data-t]',scene).find(el=>el.dataset.t===(said.dataset.id||['hero','progress-bar','segmented-control'][memo.scene])&&seen(el))||$$('[data-t]',scene).find(seen))
  }
  const watch=new ResizeObserver(fit);watch.observe(scene);o.signal.addEventListener('abort',()=>watch.disconnect(),{once:true});fit()
 }
 draw()
}

/* 이름 떠올리기. 선택지를 먼저 보이지 않고, 확인한 뒤 다른 장면에서 한 번 더 고릅니다. 점수와 기록은 없습니다. */
function mountQuiz(host,signal){
 const all=X().recall,o={signal}
 let step=0,from=memo.quiz,done=0
 const draw=focus=>{
  if(!all.length){host.closest('section').hidden=true;return}
  const q=all[memo.quiz%all.length],x=term(q.id)
  host.innerHTML=done===3?`<div class="ua-row"><p class="ua-empty" style="margin:0">세 장면을 모두 보았습니다.</p><button type="button" class="ua-btn" data-q="again">다른 세 장면 보기</button></div>`
  :`<div class="ua-quiz"><span class="ua-pic">${mini(q.id)}</span><div><span class="ua-en">세 장면 가운데 ${done+1}번째</span>${step===0?`<h3>이것을 무엇이라고 부릅니까?</h3><p>${esc(q.see)}</p><div class="ua-row"><button type="button" class="ua-btn" data-q="name">이름 확인</button></div>`
   :`<h3>${nameTag(x)}</h3><p>${esc(q.next)} 무엇이 알맞습니까?</p><div class="ua-row">${q.opts.map(i=>`<button type="button" class="ua-pill" data-q="pick" data-id="${i}">${esc(name(i))}</button>`).join('')}</div><div data-why></div>`}</div></div>`
  if(focus)$('button',host)?.focus({preventScroll:true})
 }
 host.addEventListener('click',e=>{
  const b=e.target.closest('[data-q]');if(!b)return
  const q=all[memo.quiz%all.length]
  if(b.dataset.q==='name'){step=1;draw(true);UI.say(name(q.id))}
  if(b.dataset.q==='pick'){
   $$('[data-q=pick]',host).forEach(x=>{const ok=x.dataset.id===q.ok;x.classList.toggle('is-ok',ok);x.classList.toggle('is-no',!ok);x.disabled=true})
   $('[data-why]',host).innerHTML=`<p>${b.dataset.id===q.ok?'':`${esc(name(q.ok))} 쪽이 알맞습니다. `}${esc(q.why)}</p><div class="ua-row"><button type="button" class="ua-btn" data-q="next">${done===2?'마치기':'다음 장면'}</button><a class="ua-btn" href="#ui/${q.ok}">${esc(name(q.ok))} 보기</a></div>`
   $('[data-q=next]',host).focus({preventScroll:true});UI.say(q.why)
  }
  if(b.dataset.q==='next'){memo.quiz=(memo.quiz+1)%all.length;done++;step=0;draw(true)}
  if(b.dataset.q==='again'){done=0;step=0;draw(true)}
 },o)
 draw()
}

/* ── 용어 한 장 ── */
const askBox=(t,extra='')=>`<div class="ua-ask"><h2>AI에게 이렇게 요청합니다</h2><p data-ui-hint>${UI.defs[t.id]?.knobs?'고르는 대로 실물과 문장이 함께 바뀝니다.':'문장을 복사해 상황에 맞게 고칩니다.'}</p><div class="ua-opts"></div><p class="ua-line" data-ui-line></p><div class="ua-row"><button type="button" class="ua-btn is-main" data-ui-copy>${icon('copy',18)}<span>문장 복사</span></button>${extra}</div></div>`
const refs=t=>`<details class="ua-refs"><summary>${icon('book-open-text',16)}확인한 자료 ${t.refs.length}곳</summary>${t.refs.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}${icon('external-link',15)}</a>`).join('')}</details>`
const page=id=>{
 const x=term(id),t={...x,...UI.text[id]},peers=X().terms.filter(p=>p.cat===x.cat),at=peers.findIndex(p=>p.id===id),prev=peers[at-1],next=peers[at+1]
 const sets=X().sets.filter(s=>s.ids.includes(id)),cat=X().cats.find(c=>c.key===x.cat)
 const top=`<div class="ua-head"><div><h1>${nameTag(t)}</h1><p class="ua-lead">${esc(t.one)}</p></div>${saveBtn(id)}</div>`
 const body=t.fork?`<section class="ua-blk" style="margin-top:var(--px-raw-space-8)"><h2>이 가운데 무엇입니까?</h2><p>${esc(t.forkNote)}</p><div class="ua-tiles">${t.fork.map(([i,s])=>tile(i,s)).join('')}</div></section><section class="ua-blk">${askBox(t)}</section>`
 :`<div class="ua-try"><div data-ui-stage></div>${askBox(t)}</div>`
 return `<div class="ua" data-ui-page="${id}">${top}${body}
<div class="ua-two"><section><h2>이럴 때 씁니다</h2><p>${esc(t.use)}</p></section><section><h2>이럴 때는 피합니다</h2><p>${esc(t.avoid)}</p></section></div>
${t.fork&&t.vs.every(([i])=>t.fork.some(f=>f[0]===i))&&!sets.length?'':`<section class="ua-blk"><h2>헷갈리는 용어</h2><div class="ua-tiles is-vs">${t.vs.map(([i,s])=>tile(i,s)).join('')}</div>${sets.length?`<div class="ua-row">${sets.map(s=>`<a class="ua-btn" href="#ui/compare/${s.id}">${icon('columns-2',18)}<span>${esc(s.name)} 나란히 보기</span></a>`).join('')}</div>`:''}</section>`}
${t.aka.length||t.naming?`<section class="ua-small"><h2>다른 이름</h2><p>${t.aka.map(esc).join(', ')}${t.aka.length&&t.naming?'<br>':''}${esc(t.naming||'')}</p></section>`:''}
${t.origin?`<section class="ua-small"><h2>${t.origin.sure?'이름의 유래':'이렇게 기억하면 쉽습니다'}</h2><div class="ua-origin">${t.origin.img?`<img src="${esc(t.origin.img)}" width="640" height="427" loading="lazy" decoding="async" alt="${esc(t.origin.alt)}">`:''}<p>${esc(t.origin.text)}</p></div></section>`:''}
${refs(t)}
<div class="ua-next">${prev?`<a class="ua-btn" href="#ui/${prev.id}">${icon('arrow-left',18)}<span>${esc(prev.ko)}</span></a>`:'<span></span>'}${next?`<a class="ua-btn" href="#ui/${next.id}"><span>${esc(next.ko)}</span>${icon('arrow-right',18)}</a>`:'<span></span>'}${t.term?`<a class="ua-btn" href="#lexicon/${encodeURIComponent(t.term)}">${icon('library-big',18)}<span>용어 백과에서 읽기</span></a>`:`<a class="ua-btn" href="#ui"><span>${esc(cat.name)}</span></a>`}</div></div>`
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);UI.say('문장을 복사했습니다.')}
 catch{
  const a=document.createElement('textarea');a.value=text;a.style.cssText='position:absolute;left:-9999px';document.body.append(a);a.select()
  const ok=document.execCommand('copy');a.remove();UI.say(ok?'문장을 복사했습니다.':'복사하지 못했습니다. 문장을 길게 눌러 복사합니다.')
 }
}
function mountPage(root,id,signal){
 const t={...term(id),...UI.text[id]},host=$('[data-ui-stage]',root),line=$('[data-ui-line]',root)
 const stage=host&&UI.stage(host,id,{opts:$('.ua-opts',root),line,text:t.say,signal})
 if(!stage)line.textContent=t.say
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.uiCopy!=null)copy(line.textContent)
  if(b.dataset.uiSave){
   const on=isSaved(id),ok=env().saveStore(saveKey,on?list(saveKey).filter(x=>x.id!==id):[...list(saveKey),{id,ko:t.ko}])
   b.outerHTML=saveBtn(id);$('[data-ui-save]',root).focus({preventScroll:true});env().syncCount?.()
   UI.say(!ok?'브라우저가 저장을 막아 보관함을 바꾸지 못했습니다.':on?'보관함에서 제거했습니다.':'보관함에 저장했습니다.')
  }
 },{signal})
 env().saveStore(recentKey,[{id,ko:t.ko},...list(recentKey).filter(x=>x.id!==id)].slice(0,8))
}

/* ── 비교 ── */
const table=s=>s.rows?.length?`<div class="ua-tblw" tabindex="0" role="region" aria-label="${esc(s.name)} 비교표"><table class="ua-tbl${s.ids.length>3?' is-four':''}" role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">묻는 말</th>${s.ids.map(i=>`<th scope="col" role="columnheader">${esc(name(i))}</th>`).join('')}</tr></thead><tbody role="rowgroup">${s.rows.map(([q,...a])=>`<tr role="row"><th scope="row" role="rowheader">${esc(q)}</th>${a.map(x=>`<td role="cell">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''
const compare=s=>{
 const side=s.how==='side'||s.how==='race'
 return `<div class="ua" data-ui-compare="${s.id}"><h1>${esc(s.name)}</h1><p class="ua-lead">${esc(s.ask)}</p>${side
 ?`${s.how==='race'?`<div class="ua-row"><button type="button" class="ua-btn" data-ui-race>${icon('play',18)}<span>함께 출발</span></button></div>`:''}<div class="ua-cmp">${s.ids.map((i,n)=>`<div><div data-ui-side="${n}"></div><h2>${esc(s.labels?.[n]||name(i))}</h2><p class="ua-line" data-ui-line="${n}"></p><div class="ua-row"><button type="button" class="ua-btn" data-ui-copy="${n}">${icon('copy',18)}<span>문장 복사</span></button></div></div>`).join('')}</div>`
 :`${s.how==='swap'?`<div class="ua-switch" role="group" aria-label="바꿔 볼 용어">${s.ids.map((i,n)=>`<button type="button" data-ui-swap="${n}" aria-pressed="${n===(memo.swap[s.id]||0)}">${esc(name(i))}</button>`).join('')}</div>`:''}<div class="ua-try"><div data-ui-stage></div><div class="ua-ask"><h2>AI에게 이렇게 요청합니다</h2><p>고르는 대로 실물과 문장이 함께 바뀝니다.</p><div class="ua-opts"></div><p class="ua-line" data-ui-line></p><div class="ua-row"><button type="button" class="ua-btn is-main" data-ui-copy>${icon('copy',18)}<span>문장 복사</span></button></div></div></div>`}
${table(s)}${s.tip?`<p class="ua-lead">${esc(s.tip)}</p>`:''}
<div class="ua-next">${[...new Set(s.ids)].map(i=>`<a class="ua-btn" href="#ui/${i}">${esc(name(i))} 자세히 보기</a>`).join('')}<a class="ua-btn" href="#ui">도감 첫 화면</a></div></div>`
}
function mountCompare(root,s,signal){
 if(s.how==='side'||s.how==='race'){
  const stages=s.ids.map((id,n)=>UI.stage($(`[data-ui-side="${n}"]`,root),id,{tags:false,compact:true,line:$(`[data-ui-line="${n}"]`,root),text:s.say?.[n]||UI.text[id]?.say||'',state:s.states?.[n]||{},signal}))
  root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return
   if(b.dataset.uiCopy)copy($(`[data-ui-line="${b.dataset.uiCopy}"]`,root).textContent)
   if(b.dataset.uiRace!=null)stages.forEach(x=>x?.replay())
  },{signal})
  return
 }
 let stop=null
 const put=n=>{
  stop?.abort();stop=new AbortController();signal.addEventListener('abort',()=>stop.abort(),{once:true,signal:stop.signal})
  // 조절판의 이벤트는 요소에 걸리므로 바꿔 끼울 때 새 요소로 갈아 끼웁니다.
  const opts=$('.ua-opts',root),fresh=opts.cloneNode(false);opts.replaceWith(fresh)
  const id=s.how==='swap'?s.ids[n]:s.demo
  UI.stage($('[data-ui-stage]',root),id,{opts:fresh,line:$('[data-ui-line]',root),text:UI.text[id]?.say||'',signal:stop.signal})
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.uiSwap){$$('[data-ui-swap]',root).forEach(x=>x.setAttribute('aria-pressed',x===b));put(+b.dataset.uiSwap);memo.swap[s.id]=+b.dataset.uiSwap;UI.say(b.textContent)}
  if(b.dataset.uiCopy!=null)copy($('[data-ui-line]',root).textContent)
 },{signal})
 put(s.how==='swap'?memo.swap[s.id]||0:0)
}

/* ── 설명집 ── 뜻과 예시는 용어 백과의 원고를 그대로 씁니다. */
const chapterOf=slug=>X().chapters.find(c=>c.slug===slug)||(slug?null:X().chapters[0])
const glossary=slug=>{
 const ch=chapterOf(slug),byTerm=new Map(env().terms().map(x=>[x.term,x])),rows=ch.terms.map(x=>byTerm.get(x)).filter(Boolean)
 return `<div class="ua"><h1>프런트엔드 용어 설명집</h1><p class="ua-lead">화면에 보이는 것부터 화면 뒤에서 일하는 것까지 ${X().glossary.toLocaleString('ko-KR')}개를 ${X().chapters.length}장으로 나눴습니다. 줄을 누르면 뜻과 예시, 요청 문장이 펼쳐집니다.</p>
<div class="ua-cols"><nav class="ua-toc" aria-label="설명집 장">${X().chapters.map(c=>`<a href="#ui/all/${c.slug}"${c===ch?' aria-current="page"':''}>${esc(c.name)}<small>${c.terms.length}</small></a>`).join('')}</nav><section><h2>${esc(ch.name)}</h2><p class="ua-lead">${esc(ch.note)}</p><div class="ua-rows">${rows.map(x=>env().termLine(x)).join('')}</div></section></div></div>`
}

/* ── app.js와 만나는 곳 ── */
const split=route=>{const [a='',b='',...more]=route;return {a,b,more}}
UI.missing=route=>{
 const {a,b,more}=split(route)
 if(more.length)return true
 if(!a)return false
 if(a==='all')return !!b&&!chapterOf(b)
 if(a==='compare')return !X().sets.some(s=>s.id===b)
 return !!b||!term(a)
}
UI.need=route=>{
 const {a,b}=split(route),of=ids=>[...new Set(ids.map(i=>term(i).cat))]
 if(!a||a==='all')return []
 if(a==='compare'){const s=X().sets.find(x=>x.id===b);return [...of(s.ids),...(s.demo?['compare']:[])]}
 return of([a])
}
// 브레드크럼과 창 제목에 쓰는 이름입니다. 첫 화면이면 빈 값입니다.
UI.title=route=>{const {a,b}=split(route);return !a?'':a==='all'?(b?chapterOf(b).name:'설명집'):a==='compare'?X().sets.find(s=>s.id===b).name:name(a)}
UI.html=route=>{const {a,b}=split(route);return !a?home():a==='all'?glossary(b):a==='compare'?compare(X().sets.find(s=>s.id===b)):page(a)}
UI.mount=(root,route)=>{
 const stop=new AbortController(),{a,b}=split(route),el=$('.ua',root)
 UI.say=env().say
 if(!a)mountHome(el,stop.signal)
 else if(a==='compare')mountCompare(el,X().sets.find(s=>s.id===b),stop.signal)
 else if(a==='all')$('.ua-toc [aria-current]',el)?.scrollIntoView({block:'nearest',inline:'center'})
 else mountPage(el,a,stop.signal)
 return ()=>stop.abort()
}
UI.text=UI.text||Object.create(null)
})()
