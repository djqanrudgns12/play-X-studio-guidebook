'use strict'
// 바이브 코딩 입문에서는 입력과 결과가 대응하는 짧은 문장부터 연습합니다.
const requestsToTry=[
 ['열차','station','열차가 역에 오면 문을 엽니다.','열차가 승강장 안에 멈추면 문을 엽니다. 역을 그냥 지나갈 때는 문을 닫아 둡니다.','역을 지날 때도 문이 열립니까?','정차와 통과를 한 번씩 실행합니다. 통과할 때 문이 열리면 ‘멈추면’이라는 조건이 빠진 것입니다.','정차 조건 확인','arrival'],
 ['점프','platformer','버튼을 누르면 점프합니다.','바닥에 서 있을 때 버튼을 누르면 한 번 뜁니다. 누르고 있어도 착지한 뒤 다시 뛰지 않습니다.','길게 누르면 어떻게 됩니까?','한 번 누르기와 길게 누르기를 비교합니다. 길게 눌렀을 때 두 번째로 뛰면 손을 뗄 때까지 새 입력을 막습니다.','점프 장면 보기','platformer'],
 ['책상 배치','konva','책상을 원하는 곳으로 옮깁니다.','책상을 끌었다 놓으면 가장 가까운 칸에 맞춥니다. 다른 책상이 있으면 둘의 자리를 바꿉니다.','빈칸이 아니면 어떻게 합니까?','번호가 다른 두 책상을 겹쳐 놓습니다. 두 번호가 모두 남고 한 칸에 하나씩 놓여야 합니다.','책상 옮기기','konva'],
 ['점수','serverapi','점수를 저장합니다.','끝낸 게임 한 판에 점수를 한 번만 기록합니다. 연결이 끊겨 다시 보내도 합계는 그대로입니다.','한 번 더 보내도 됩니까?','같은 판을 두 번 보내고 새 판을 한 번 보냅니다. 기록은 두 건이어야 합니다.','중복 제출의 원리','server']
]
function lessonBlock(){
 return `<section class="lesson fieldcase" data-rail="요청 연습"><h2>원하는 동작을 어떻게 설명합니까?</h2><div class="tabs" aria-label="예시 선택">${requestsToTry.map(([label],i)=>`<button data-lesson="${i}">${label}</button>`).join('')}</div><div class="lessonText" aria-live="polite"></div></section>`
}
function mountLesson(){
 const box=main.querySelector('.lesson')
 if(!box)return
 const buttons=[...box.querySelectorAll('[data-lesson]')]
 const show=i=>{
  const [,id,before,after,question,check,label,art]=requestsToTry[i]
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
  box.querySelector('.lessonText').innerHTML=`<div class="before"><div><small>첫 문장</small><p>${before}</p><h3>${question}</h3></div>${link('read/'+id,image(art,label))}</div><small>조건을 덧붙인 문장</small><div class="say"><p>“${after}”</p><button data-action="copy" aria-label="조건을 덧붙인 문장 복사">${icon('copy',17)}</button></div><div class="lessonFoot"><details><summary>결과 확인 방법 ${icon('chevron-down',15)}</summary><p>${check}</p></details>${textAction('read/'+id,label)}</div>`
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(i));show(0)
}
