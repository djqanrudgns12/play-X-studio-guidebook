'use strict'
// 같은 결과를 배포할 때 무엇을 어디에 넣어야 하는지 비교합니다.
const deliveryModes=[
 ['웹 링크','브라우저에서 바로 열기','이미 만든 웹 화면을 공유합니다. 카메라 권한을 거절해도 사진 없이 기록을 남길 수 있어야 합니다.','pwa',3],
 ['모바일 설치','기존 웹 화면을 앱에 담기','웹 화면을 유지하고 촬영처럼 필요한 기기 기능만 연결합니다. 설치 파일은 운영체제에 맞게 만듭니다.','capacitor',29],
 ['새 모바일 앱','휴대전화 두 종류에 같은 화면 만들기','지도 아래에 사진 목록과 제출 버튼을 배치합니다. 두 기기에서 글자 크기, 키보드와 화면 회전을 따로 확인합니다.','flutter',10],
 ['PC 설치','웹 화면을 교실 PC에 설치하기','기존 화면을 살리고 운영체제의 웹 표시 기능을 씁니다. 학교 PC에서 설치 권한과 화면 차이를 확인합니다.','tauri',11],
 ['PC 화면 통일','브라우저를 앱에 포함하기','서로 다른 PC에서 같은 버전의 Chromium을 씁니다. 설치 파일의 크기와 브라우저 보안 업데이트 부담이 늘어납니다.','electron',12]
]
const companion={
 ionic:['capacitor','Ionic은 화면을 구성합니다. Capacitor는 그 화면을 앱에 담고 카메라 같은 기기 기능을 연결합니다.'],
 expo:['reactnative','React Native가 기기의 화면을 만듭니다. Expo는 개발 중인 화면을 열고 설치 파일을 만드는 과정을 돕습니다.'],
 flame:['flutter','Flutter는 설정과 메뉴를 만듭니다. Flame은 매 순간 주인공을 움직이고 충돌을 계산합니다.'],
 compose:['kmp','Kotlin Multiplatform은 여러 기기에서 규칙과 데이터를 공유합니다. Compose Multiplatform을 더하면 화면 코드도 공유할 수 있습니다.'],
 reactthreefiber:['three','Three.js가 입체 장면을 그립니다. React Three Fiber는 React 화면의 상태에 맞춰 물체와 조명을 바꿉니다.']
}
function connections(o){
 const spec=companion[o.id]||Object.entries(companion).find(([,v])=>v[0]===o.id)?.flat()
 if(!spec)return ''
 const id=spec[0]
 return `<details class="essay" data-rail="함께 쓰는 도구"><summary>${icon('layers',18)}<span>함께 쓰는 도구 · ${esc(item(id).name)}</span>${icon('chevron-down',16)}</summary><p>${esc(spec[spec.length-1])}</p>${textAction('read/'+id,item(id).name)}</details>`
}
const getMode=id=>({
 pwa:0,capacitor:1,ionic:1,flutter:2,flame:2,reactnative:2,expo:2,nativescript:2,kmp:2,compose:2,maui:2,swiftui:2,jetpack:2,
 tauri:3,wails:3,neutralino:3,winui:3,avalonia:3,qtquick:3,electron:4
})[id]
function deviceSketch(i){
 const phone=i===1||i===2, web=i===0, edge=phone?76:14,w=208-2*edge, screen=phone?84:22, width=208-screen*2
 const bg=phone?'#203d55':'#284965', accent=i===4?'#4750ad':'#146e9b'
 const frame=`<rect width="208" height="134" rx="14" fill="#dceaf4"/>
 <ellipse cx="104" cy="119" rx="${phone?44:86}" ry="6" fill="#719cba" opacity=".22"/>
 ${!phone&&!web?'<path fill="#91aebf" d="M93 94h22l4 20 14 3v3H75v-3l14-3Z"/>':''}
 <rect x="${edge}" y="${phone?7:12}" width="${w}" height="${phone?115:93}" rx="${phone?11:6}" fill="${bg}"/>
 <rect x="${edge+4}" y="${phone?12:16}" width="${w-8}" height="${phone?105:84}" rx="${phone?7:3}" fill="#fff"/>`
 const bar=phone?'<rect x="94" width="20" y="14" height="4" rx="2" fill="#243f53"/>':`<g fill="#96adbe"><circle cx="25" cy="22" r="2"/><circle cx="31" cy="22" r="2"/><circle cx="37" cy="22" r="2"/></g>${web?'<rect x="48" y="19" width="128" height="6" rx="3" fill="#dbe8f6"/>':''}`
 return `<svg class="sampleDevice" viewBox="0 0 208 134" role="img" aria-label="${deliveryModes[i][0]} 화면 예시">${frame}${bar}
 <svg x="${screen}" y="${phone?23:29}" width="${width}" height="${phone?62:51}" viewBox="0 0 160 54" preserveAspectRatio="xMidYMid slice"><path fill="#b8dcce" d="M0 0H160V54H0z"/><path fill="none" stroke="#83bdde" stroke-width="15" d="M0 5C58 52 73-34 118 34L154 61"/><path fill="none" stroke="white" stroke-width="5" d="m15 54 56-45 21 37 30-41 40 16M2 9l150 42M38 0l11 54"/><path fill="${accent}" stroke="#fff" stroke-width="1.6" d="M80 38c-5-7-10-12-10-18a10 10 0 0 1 20 0q0 6-10 18"/><circle cx="80" cy="20" r="3.4" fill="#fff"/></svg>
 <rect x="${screen}" y="${phone?90:85}" width="${width*.43}" height="3" rx="1.5" fill="#849cae"/><rect x="${screen}" y="${phone?96:91}" width="${width*.26}" height="3" rx="1.5" fill="#d8e4eb"/><rect x="${phone?84:142}" y="${phone?103:84}" width="40" height="9" rx="3" fill="${accent}"/>
 ${i===4?'<g transform="translate(157 83)"><rect width="43" height="36" rx="8" fill="#5057ab"/><circle cx="21" cy="18" r="11" fill="none" stroke="white" stroke-width="2"/><path stroke="white" stroke-width="2" d="M10 18h22M21 7q-9 11 0 22 9-11 0-22" fill="none"/></g>':''}</svg>`
}
function appDelivery(o){
 if(o.cat!=='platform')return ''
 return `<section class="publish appGuide fieldcase" data-rail="설치 방식" data-target="${getMode(o.id)}"><h2>같은 지도를 어디에서 엽니까?</h2><div class="tabs">${deliveryModes.map(([s],i)=>`<button data-device-pick="${i}">${s}</button>`).join('')}</div><div class="deviceAnswer" aria-live="polite"></div></section>`
}
function mountAppDelivery(){
 const host=main.querySelector('.appGuide')
 if(!host)return
 const buttons=[...host.querySelectorAll('[data-device-pick]')]
 const select=i=>{
  const [,title,why,id,rank]=deliveryModes[i]
  buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
  host.querySelector('.deviceAnswer').innerHTML=`${deviceSketch(i)}<div><h3>${title}</h3><p>${why}</p>${textAction('recommend/'+rank,item(id).name+' 추천 근거와 대안')}</div>`
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>select(i))
 select(+host.dataset.target||0)
}
