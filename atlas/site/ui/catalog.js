'use strict'
const $=s=>document.querySelector(s)
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const stripMarkup=x=>String(x??'').replace(/\*\*([^*\n]+)\*\*/g,'$1').replace(/`([^`\n]+)`/g,'$1')
const rich=x=>esc(x??'').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`\n]+)`/g,'<code>$1</code>')
const icon=window.icon=(name,size=19)=>`<svg class="icon" aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]||''}</svg>`
const markSvg=`<svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" width="40" height="40"><defs><linearGradient id="pxm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e5ebf3"/><stop offset="50%" stop-color="#b9c4d3"/><stop offset="100%" stop-color="#8b98ab"/></linearGradient><linearGradient id="pxp" x1="0.1" y1="0.05" x2="0.9" y2="0.95"><stop offset="0%" stop-color="#5cc4ff"/><stop offset="45%" stop-color="#2b7df5"/><stop offset="100%" stop-color="#154cc2"/></linearGradient></defs><path d="M29.8 32 L42.4 13.8 C43 13 43.8 12.6 44.8 12.6 H51.2 C52.4 12.6 53 13.9 52.3 14.9 L40.3 32 L52.3 49.1 C53 50.1 52.4 51.4 51.2 51.4 H44.8 C43.8 51.4 43 51 42.4 50.2 Z" fill="url(#pxm)"/><path fill-rule="evenodd" d="M13 15.2 C13 13 15.4 11.7 17.3 12.8 L44.3 29.6 C46 30.7 46 33.3 44.3 34.4 L17.3 51.2 C15.4 52.3 13 51 13 48.8 Z M20.5 23.4 V40.6 L34.6 32 Z" fill="url(#pxp)"/></svg>`
const mark=ART['brand-mark']?`<span class="px-brand-mark"><img src="${ART['brand-mark']}" width="40" height="40" decoding="async" alt=""></span>`:`<span class="px-brand-mark">${markSvg}</span>`
const markSmall=ART['brand-mark']?`<span class="px-brand-mark px-brand-mark-sm"><img src="${ART['brand-mark']}" width="24" height="24" decoding="async" alt=""></span>`:`<span class="px-brand-mark px-brand-mark-sm">${markSvg}</span>`
const image=(name,alt='',className='')=>{
 const source=SOURCES[name]&&!['arrival','platform','coast'].includes(name)?' srcset="'+SOURCES[name]+'" sizes="'+(name==='station'?'(max-width:640px) 96vw, 810px':(['cradle','server'].includes(name)?'300px':'(max-width:820px) 92vw, 870px'))+'"':''
 return `<img class="${className}" decoding="async" alt="${esc(alt)}"${source} src="${ART[name]}"${name==='station'?' fetchpriority="high"':''}>`
}
const {cats,items}=DATA
const {groups,pairs:PAIRS,tracks:TRACKS,choices:CHOICES,galleries}=DATA
groups.push(['참고',cats.length,cats.length+1,'etc'])
cats.push({id:'lab',name:'실험실',icon:'flask-conical',lead:'분과 공동 과제로 준비합니다.',subs:[]})
const cat=id=>cats.find(c=>c.id===id)
const item=id=>items.find(i=>i.id===id)
const members=c=>items.filter(i=>i.cat===c&&!i.archived)
const allSubs=c=>cat(c).subs.map(s=>s[1])
const genreItems=items.filter(o=>o.en)
const route=(d,i)=>'topic/'+d.id+'/'+d.subs[i][0]
const movedTopic=path=>{
 const [key,x,y]=path.split('/')
 const old=key==='topic'&&Object.hasOwn(DATA.moved,x)?DATA.moved[x]:null
 if(!old)return ''
 const now=cat(x),[base,...rest]=old
 if(now&&(!y||now.subs.some(([slug])=>slug===y)))return ''
 const to=y?(/^\d+$/.test(y)?rest[y-1]:rest.find(([slug])=>slug===y))?.[1]:base
 return to?'topic/'+to:now?'':'topic/'+base
}
const retiredPath=path=>{
 const [key,id]=path.split('/')
 return key==='read'&&Object.hasOwn(DATA.retired,id)?DATA.retired[id]:''
}
const subgroup=(d,key)=>d?(d.subs.findIndex(([k])=>k===key)+1||(+key>0&&+key<=d.subs.length?+key:0)):0

const conceptIds=['astar','pool','seed','rig','sprites','particles']
const extendedMedia={

 reactthreefiber:['island','React에서 관리할 수 있는 카메라와 모형의 관계를 Three.js로 확인합니다.'],
 playcanvas:['island','웹 편집기에서 내보낸 모형을 읽을 때 확인할 앞뒤 면과 시점입니다. 실제 실행은 Three.js입니다.'],
 tripo:['island','생성한 모델을 검토하듯 등대 뒤쪽과 지붕의 면을 살핍니다. 이 모델은 Blender로 제작했습니다.'],
 meshy:['island','입체 모델의 뒤쪽과 재질 경계를 확인합니다. 이 예시는 Blender 원본이며 생성 결과로 사용하지 않습니다.'],
 box2d:['planck','Box2D 계열의 진자 관절을 Planck.js로 실행합니다. Box2D 원본과의 성능 비교에는 사용할 수 없습니다.'],
 gdevelop:['platformer','조건과 행동으로 나눌 수 있는 점프 규칙을 Canvas로 그렸습니다.'],
 construct:['puzzle','같은 조각의 위치를 바꾸는 규칙을 Canvas로 그렸습니다.'],
 defold:['shooter','물체를 생성하고 화면에서 제거하는 규칙을 Canvas로 그렸습니다.'],
 cocos:['puzzle','조각이 맞닿을 때의 규칙을 Canvas로 그렸습니다.'],
 pygame:['racing','입력과 위치 갱신을 반복하는 원리를 Canvas로 그렸습니다.'],
 flame:['platformer','게임 루프가 입력과 위치를 갱신하는 과정을 Canvas로 그렸습니다.'],
 collision:['excalibur','두 직사각형의 겹침을 Excalibur로 확인합니다.'],
 follow:['racing','장면의 배경과 조작 대상이 이동하는 관계를 관찰합니다.'],
 pointer:['konva','터치와 마우스로 같은 도형의 위치를 바꿉니다.']
}
const liveKind={billboard:'billboard',babylon:'babylon',rapier:'rapier',excalibur:'excalibur',konva:'konva',pixi:'pixi',iso:'island',projection:'island',three:'island',blender:'island',mesh:'island',glb:'island',webgl:'island',topdown:'island',arcade:'arcade',phaser:'arcade',matter:'matter',body:'matter',box2d:'planck',joint:'planck',easing:'easing',parallax:'parallax',jump:'platformer'}
const aliases={godot:'고도엔진 고도엔진4 GDScript 고도닷',three:'쓰리제이에스 쓰리js 스리제이에스 3js threejs',projection:'원근 직교 투영 카메라 거리 평행',body:'충돌 박스 안 닿았는데 충돌 히트박스',arcade:'판정 안 돌아감',jump:'점프가 안 돼요 점프가 안돼요',unitycli:'터미널 cli 유니티cli',topdown:'옆에서 위에서 사이드뷰',meshy:'메시 메쉬 메시AI 메쉬AI',glb:'블렌더 파일 gltf 3D 가져오기',deploy:'링크 주소 만들기 배포 페이지스 cloudflarepages',r2:'용량 제한 25MiB',flutter:'플러터',baas:'기기 간 기록 공유 로그인',platformer:'점프 액션',defense:'타워디펜스 타워디펜스게임',motionpref:'윈도우 재생 안 됨 애니메이션 끄기',depth:'2.5 차원 앞뒤 순서 가려짐',parallax:'시차 스크롤 배경',phaser:'페이져 페이저 2D',tauri:'타우리 타우 리 설치',responsive:'태블릿 아이폰 안드로이드 폴드 화면 잘림'}
const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[\s_.·/]+/g,'')
for(const o of items){
 o.demo=o.demo||liveKind[o.id]||extendedMedia[o.id]?.[0]
 o.search=[o.name,[o.alias,aliases[o.id],o.signals.join(' ')].join(' '),o.sub+' '+cat(o.cat).name,stripMarkup([o.lead,...o.topics].join(' '))].map(normalize)
}
// 전체 용어 요약은 백과·검색·질문·출처를 열 때 한 번 받습니다. 끊기면 한 번 더 시도합니다.
const indexTerms=[]
const loadTwice=file=>PX_LOAD.script(file).catch(()=>new Promise(done=>setTimeout(done,400)).then(()=>PX_LOAD.script(file)))
const termsReady=()=>loadTwice('scripts/terms.js').then(()=>{
 if(indexTerms.length)return
 for(const t of DATA.terms){
  indexTerms.push({...t,exact:[t.term,t.ko,...t.aka].map(normalize)})
  const o=t.id&&item(t.id)
  if(o)o.search[1]+=normalize([t.term,t.ko,...t.aka].join(' '))
 }
})
const ERROR_TOOLS={browser:'브라우저·콘솔',deploy:'배포·네트워크',terminal:'터미널·설치',vite:'Vite',react:'React',next:'Next.js',supabase:'Supabase',firebase:'Firebase',git:'Git·GitHub',phaser:'Phaser',godot:'Godot',unity:'Unity',three:'Three.js',ai:'AI 도구'}
function normalizeErrorText(raw){
 return String(raw??'').toLowerCase().normalize('NFKC')
  .replace(/(^|[\s:(=\[])(['"`])[^'"`]*\2/g,'$1 ')
  .replace(/(?:[a-z]:)?(?:\/|\\)[\w.@/~-]+/g,' ')
  .replace(/:\d+(?::\d+)?/g,' ')
  .replace(/\b(?!4\d\d\b|5\d\d\b)\d+\b/g,' ')
  .replace(/[^a-z0-9가-힣]+/g,' ')
  .trim()
}
const indexErrors=(DATA.errorIndex||[]).map(e=>{
 const normMsg=normalizeErrorText(e.message)
 const normVars=(e.variants||[]).map(normalizeErrorText).filter(Boolean)
 const tokenPool=new Set([normMsg,...normVars].join(' ').split(' ').filter(w=>w.length>=2))
 const normAll=normalize([e.id,e.tool,ERROR_TOOLS[e.tool]||'',e.message,...(e.variants||[]),e.meaning].join(' '))
 return {...e,normMsg,normVars,tokenPool,normAll}
})
function matchErrors(rawQuery,limit=4){
 const trimmed=String(rawQuery??'').trim()
 if(!trimmed)return []
 const nq=normalizeErrorText(trimmed)
 const qFlat=normalize(trimmed)
 const qTokens=[...new Set(nq.split(' ').filter(w=>w.length>=2))]
 const scored=[]
 for(const e of indexErrors){
  let s=0
  if(nq&&(e.normMsg===nq||e.normVars.includes(nq)))s=220
  else if(nq.length>=6&&(nq.includes(e.normMsg)||e.normVars.some(v=>v.length>=6&&nq.includes(v))))s=185
  else if(nq.length>=4&&(e.normMsg.includes(nq)||e.normVars.some(v=>v.includes(nq))))s=145
  else if(qTokens.length>=2){
   let hit=0
   for(const w of qTokens)if(e.tokenPool.has(w))hit++
   const ratio=hit/Math.max(2,Math.min(qTokens.length,e.tokenPool.size||2))
   if(hit>=2&&ratio>=0.5)s=Math.round(90+ratio*45)
  }
  if(!s&&qFlat.length>=2&&e.normAll.includes(qFlat))s=75
  if(s>0)scored.push({...e,_score:s})
 }
 return scored.sort((a,b)=>b._score-a._score||a.id.localeCompare(b.id)).slice(0,limit)
}
function score(o,q){
 if(o.signals.some(s=>normalize(s)===q))return 205+(o.id==='mesh'?1:0)
 let [name,tags,area,rest]=o.search
 if(name===q||o.id===q)return 160
 if(name.includes(q))return 106
 if(tags.includes(q))return 94
 if(area.includes(q))return 74
 if(rest.includes(q))return 48
 if(q.length<3)return 0
 let count=0
 const text=o.search.join(' ')
 for(let i=0;i<q.length-1;i++)if(text.includes(q.slice(i,i+2)))count++
 return count/(q.length-1)>=.64?count/q.length*26:0
}
const readStore=(k,f)=>{try{return JSON.parse(localStorage.getItem('px-guide-'+k))??f}catch{return f}}
const saveStore=(k,v)=>{try{localStorage.setItem('px-guide-'+k,JSON.stringify(v));return true}catch{return false}}
let saved=new Set(readStore('save',[]).map(i=>Object.hasOwn(DATA.retired,i)?DATA.retired[i].slice(5):i).filter(i=>item(i)))
const bookmark=(id,withText=false)=>`<button type="button" class="bookmark ${withText?'soft':''}" data-save="${id}" aria-label="${saved.has(id)?'보관 해제':'보관'} · ${esc(item(id).name)}" aria-pressed="${saved.has(id)}">${icon(saved.has(id)?'bookmark-check':'bookmark',18)}${withText?(saved.has(id)?'보관 해제':'보관'):''}</button>`
const link=(to,label,css='')=>`<a href="#${to}" class="${css}">${label}</a>`
const groupIcon=(d,size=18)=>`<span class="gicon ${d.id}">${icon(d.icon,size)}</span>`
const textAction=(to,label)=>link(to,label+icon('chevron-right',16),'textlink')
const subTitle=(a,b='')=>`<div class="heading"><h2>${a}</h2>${b}</div>`
const FLAG_LABELS={sunset:'종료 예정',age:'연령 제한',billing:'과금 주의',terms:'약관 주의'}
const flagBadges=o=>(o.flags||[]).map(f=>FLAG_LABELS[f]?`<em class="px-flag-tag is-${esc(f)}">${FLAG_LABELS[f]}</em>`:'').join('')
const row=(o,sub=false)=>{
 const compact=o.depth==='C'&&o.scope
 const desc=compact?o.scope:o.lead
 return `<div class="row${compact?' is-compact':''}">${link('read/'+o.id,`${sub?groupIcon(cat(o.cat)):''}<span><strong>${esc(o.name)}${flagBadges(o)}${o.deep?icon('book-open-text',16):''}${o.demo||conceptIds.includes(o.id)?icon('circle-play',16):''}</strong><small>${sub?cat(o.cat).name+'　/　':''}${esc(desc)}</small></span>${icon('chevron-right',17)}`)}${bookmark(o.id)}</div>`
}
const pageIntro=(name,desc='',end='')=>`<div class="pageintro"><div><h1>${esc(name)}</h1>${desc?`<p>${esc(desc)}</p>`:''}</div>${end}</div>`
const refsHTML=list=>list.map(([name,url])=>{
 const domain=new URL(url).hostname.replace(/^www\./,'')
 const kind=domain.includes('reddit.com')?'커뮤니티':domain==='github.com'?'GitHub':domain
 return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="ref"><span>${esc(name)}</span><small>${esc(kind)} ${icon('arrow-up-right',15)}</small></a>`
}).join('')
function feature(){
 return `<section class="cover" aria-labelledby="leadtitle"><div class="miniature">${image('station','청록색 지붕의 역과 주황색 열차를 입체로 만든 장면')}</div><div class="lead"><div class="kind">${icon('box',18)} 3D로 보는 게임 규칙</div><h2 id="leadtitle">열차가 멈춘 순간</h2><p>열차가 역을 지나치면 왜 도착으로<br>기록되지 않는지 살펴봅니다.</p>${link('read/station','정차와 통과 비교'+icon('arrow-right',17),'cta')}</div><small>Blender · Three.js</small></section>`
}
const picks=[
 [ART.unity8?'unity8':'engine','unity','Unity의 조명과 재질',ART.unity8?'URP 예제 네 장면':'렌더링과 프리팹'],
 ['racing','introgenre','게임 장르의 차이','여덟 장면으로 보는 규칙'],
 ['cradle','matter','물리 엔진과 충돌','Matter.js 충돌 시연'],
 ['server','serverapi','점수를 저장하는 위치','기기와 서버의 차이']]
function picker(){
 return `<div class="picks">${picks.map(([art,id,title,line])=>`<div class="pick">${link('read/'+id,`<div class="thumb">${image(art)}</div>`)}<div class="pick-head">${link('read/'+id,`<h3>${title}</h3><p>${line}</p>`)}${bookmark(id)}</div></div>`).join('')}</div>`
}
function survey(){
 const cols=[['웹 기술',10281,[['React',41.5],['Next.js',20.6],['FastAPI',18.5],['Vue.js',17.2],['Svelte',7.8],['Hono',2.8]]],['클라우드와 개발 인프라',10889,[['AWS',41.8],['Vite',28.1],['Cloudflare',24.6],['Firebase',11.1],['Supabase',6.9]]]]
 return `<details class="essay stats"><summary>${icon('list-ordered')}<span>기술별 사용 경험 · Stack Overflow 2026</span>${icon('chevron-down',18)}</summary><p>지난 1년간 해당 기술을 사용했다고 답한 비율입니다. 여러 항목을 선택할 수 있습니다. 위 추천 순서는 각 제작 조건에 따른 편집 판단입니다.</p><div class="charts">${cols.map(([t,n,rows])=>`<div><h3>${t}</h3><small>응답자 ${n.toLocaleString('ko-KR')}명 · 복수 응답</small>${rows.map(([name,x])=>`<div class="barrow"><span>${name}</span><div><i style="width:${x}%"></i></div><b>${x}%</b></div>`).join('')}</div>`).join('')}</div>${refsHTML([['조사 결과와 문항','https://survey.stackoverflow.co/2026/technology/data'],['표본과 조사 방법','https://survey.stackoverflow.co/2026/methodology']])}</details>`
}
function home(){
 return `<div class="homeHead"><h1>게임 제작 가이드북</h1>${readingMemory.resume()}</div>${startLinks()}${feature()}<section class="section">${subTitle('장면으로 보는 원리',textAction('scenes','시연 모아 보기'))}${picker()}</section><section class="section">${subTitle('상황별 추천',textAction('recommend/0','모든 상황 보기'))}${ranked()}${adoption()}${survey()}</section>`
}
function contents(){
 return pageIntro('전체 목차','분야 아래의 세부 주제에서 필요한 글을 바로 열 수 있습니다.')+groups.slice(0,-1).map(([name,a,b])=>`<section class="section">${subTitle(name)}<div class="directory">${cats.slice(a,b).map(c=>`<div>${link('topic/'+c.id,groupIcon(c,20)+c.name+icon('chevron-right',16),'dirhead')}<div>${c.subs.map(([k,s])=>link('topic/'+c.id+'/'+k,s)).join('')}</div></div>`).join('')}</div></section>`).join('')+`<section class="section">${subTitle('참고')}${textAction('topic/lab','실험실 · 준비 중')}</section>`
}
function pathways(){
 return TRACKS.map(([name,lead,ids],i)=>`<section class="track"><div><small>경로 0${i+1}</small><h2>${name}</h2><p>${lead}</p></div><ol>${ids.map((id,n)=>`<li>${link('read/'+id,`<span>${n+1}</span> ${item(id).name} ${icon('chevron-right',16)}`)}</li>`).join('')}</ol></section>`).join('')
}
function category(c,group){
 if(c.id==='lab')return pageIntro('실험실',c.lead)+`<div class="empty">${icon('flask-conical',32)}<h2>실험실</h2><p>분과원이 직접 만든 실험은 조작 전후의 차이와 재현 방법, 작은 화면과 키보드에서의 동작을 확인한 뒤 수록합니다.</p>${textAction('read/matter','가이드에 수록된 물리 시연 보기')}</div>`
 if(c.steps&&typeof renderStepCategory==='function')return renderStepCategory(c,group)
 const subs=allSubs(c.id),pair=PAIRS.findIndex(([,ids])=>ids.some(i=>item(i).cat===c.id))
 const entryPanel=typeof renderCategoryEntryPanel==='function'?renderCategoryEntryPanel(c,group):taskRoute(c,group)
 return `<div class="category">${pageIntro(c.name,c.lead,pair===-1?'':link('compare/'+pair,icon('columns-2',17)+'비교하기','soft'))}<nav class="tabs smalltabs${subs.length>=4?' px-fold-tabs':''}" aria-label="하위 영역">${['전체',...subs].map((t,i)=>link('topic/'+c.id+(i?'/'+c.subs[i-1][0]:''),(i&&c.steps?i+'. ':'')+t,+group===i?'chosen':'')).join('')}${subs.length>=4?'<button type="button" class="px-tabs-toggle" aria-expanded="false" data-tabs-toggle>전체 주제 펼치기</button>':''}</nav>
 ${entryPanel}${subs.map((s,i)=>{
 if(+group&&i!==+group-1)return ''
 const subset=members(c.id).filter(o=>o.sub===s)
 const [,,about,done]=c.subs[i]
 return `<section class="section">${subTitle((c.steps?`<span class="stepno">${i+1}단계</span>`:'')+s,`<small>${subset.length}편</small>`)}<p class="subabout">${esc(about)}</p>${done?`<p class="subdone">${icon('circle-check',18)}<span><b>다음으로 넘어가는 기준</b> ${esc(done)}</span></p>`:''}${subset[0].en?`<div class="genregrid">${subset.map(o=>link('read/'+o.id,`<div>${image(o.id,o.name+' 원리 시연 정지 화면')}<span>${icon('play',14)} 0:08</span></div><h3>${o.name} <small>${o.en}</small></h3>`)).join('')}</div><p class="fine">원리 시연 정지 화면 · Canvas 2D · Play-X Studio · 2026.12.21</p>`:`<div class="rows">${subset.map(o=>row(o)).join('')}</div>`}</section>`
 }).join('')}</div>`
}
function flow(index=0){
 const [label,title,detail,path]=DATA.routes[index]
 return `<section class="flow"><h2>기록을 어디까지 공유합니까?</h2><div class="tabs" aria-label="공유 범위">${DATA.routes.map(([name],i)=>`<button data-flow="${i}" aria-pressed="${i===index}">${name}</button>`).join('')}</div><div class="flowresult" aria-live="polite"><h3>${title}</h3><p>${detail}</p><div>${path.split(' ').map(id=>link('read/'+id,groupIcon(cat(item(id).cat))+item(id).name)).join(icon('chevron-right',16))}</div></div></section>`
}
