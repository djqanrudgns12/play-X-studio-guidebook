'use strict'
function galleryHTML(id){
 const list=galleries[id]
 if(!list.some(([k])=>ART[k]))return `<aside class="fromsource"><h2>공식 사례</h2>${refsHTML([...new Map(list.map(a=>[a[4],[a[3],a[4]]])).values()])}</aside>`
 const tabs=list.map(([key,label],i)=>ART[key]?btn(i,label,i===list.findIndex(a=>ART[a[0]])):'').join('')
 const two=id==='unreal'&&ART.unreal9&&ART.unreal10
 return `<figure class="exhibit" data-engine="${id}"><div class="tabs" aria-label="공식 사례">${two?btn('split',icon('columns-2',16)+'조명 비교',true):''}${tabs}</div><div class="sheet"></div><figcaption></figcaption></figure>`
}
function mountGallery(){
 const root=$('.exhibit'),list=galleries[root.dataset.engine]
 const tabs=root.querySelectorAll('[data-do]'),sheet=root.querySelector('.sheet')
 function show(n){
  const split=n==='split'
  const [key,title,desc,credit,url]=list[split?0:+n]
  for(const t of tabs)t.setAttribute('aria-pressed',t.dataset.do===String(n))
  const explain=split?'경계선을 옮기면 고가도로 아래의 차량과 도로에 반사광이 미치는 범위가 달라집니다.':desc
  sheet.classList.toggle('split',split)
  sheet.innerHTML=split?`${image('unreal10','Lumen을 끈 고가도로 아래의 차량')}${image('unreal9','Lumen을 켠 같은 도로','before')}<span class="beforetag">켬</span><span class="aftertag">끔</span><div class="boundary">${icon('move-horizontal',18)}</div><input type="range" min="0" max="100" step="1" value="50" aria-label="Lumen 적용 화면 비율">`:image(key,title+' · '+desc)
  if(split){
   const slider=sheet.querySelector('input')
   slider.oninput=()=>{sheet.style.setProperty('--split',slider.value+'%');slider.setAttribute('aria-valuetext','Lumen 켬 '+slider.value+'%')}
   slider.oninput()
  }
  root.querySelector('figcaption').innerHTML=`<p aria-live="polite">${esc(explain)}</p><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">공식 자료 · ${esc(credit)} ${icon('arrow-up-right',14)}</a><small>원문 확인 2026.12.21 · 화면 예제로 기기별 성능을 판단할 수 없습니다.</small>`
 }
 tabs.forEach(t=>t.onclick=()=>show(t.dataset.do));show(tabs[0].dataset.do)
}
