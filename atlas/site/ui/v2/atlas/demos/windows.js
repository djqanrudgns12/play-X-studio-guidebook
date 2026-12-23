// 창과 패널
UIA.push(({demo,phone,btn,closeX,scrim,picks,tag})=>{
const ITEMS=[['색연필',true],['풀',true],['가위',false]]
demo('modal',{
 init:{open:true},
 knobs:{size:['크기',['작은 창','화면 전체']],outside:['바깥 누름',['닫지 않음','닫기']],buttons:['버튼',['하나','둘']]},
 html:s=>phone(s.open?`${scrim(s.outside===1)}<div class="ua-panel ${s.size?'ua-windows-full':'is-center'}" role="group" aria-label="제출 확인"${tag('대화상자','right')}>
  <div class="ua-hd"><b>과제를 제출합니까?</b>${s.size?closeX():''}</div><p class="ua-sub">제출한 뒤에는 고칠 수 없습니다.</p>
  <div class="ua-btns"${tag('버튼','left')}>${s.buttons?btn('취소','close'):''}${btn('제출','close','is-main')}</div></div>${s.size?'':`<i class="ua-windows-spot"${tag('막힌 뒤 화면','left')}></i>`}`:'',{shut:s.open}),
 line:s=>['제출 버튼을 누르면 ',s.size?'화면 전체를 덮는':'화면 가운데에 뜨는',' 모달로 한 번 더 확인해 주세요. 닫을 때까지 뒤 화면은 누를 수 없게 하고, 바깥을 누르면 ',s.outside?'닫히게':'닫히지 않게',' 하고, 버튼은 ',s.buttons?'취소와 제출 두 개':'제출 하나','만 넣어 주세요.']
})
demo('bottom-sheet',{
 init:{open:true},
 knobs:{height:['높이',['화면 절반','거의 전체']],back:['뒤 화면',['막기','계속 조작']],close:['닫기',['끌어서','닫기 버튼']]},
 html:s=>phone(s.open?`${s.back?'':scrim(true)}<div class="ua-panel is-bottom${s.back?' is-open-back':''}" style="height:${s.height?88:54}%" role="group" aria-label="준비물 확인"${tag('시트','right')}>
  ${s.close?'':`<button type="button" class="ua-grab" data-grab data-on="close" aria-label="아래로 끌거나 눌러 닫기"${tag('손잡이','right')}></button>`}
  <div class="ua-hd"><b>준비물 확인</b>${s.close?closeX():''}</div>${picks(ITEMS)}</div>${s.back?'':`<i class="ua-windows-spot"${tag('막힌 뒤 화면','left')}></i>`}`:'',{shut:s.open&&!s.back}),
 line:s=>['알림을 누르면 준비물 목록이 ',s.height?'화면을 거의 채우는':'화면 절반 높이의',' 바텀 시트로 올라오게 하고, 열린 동안 뒤 알림장은 ',s.back?'계속 누를 수 있게':'누를 수 없게',' 하고, ',s.close?'오른쪽 위 닫기 버튼으로':'손잡이를 아래로 끌어',' 닫게 해 주세요.'],
 // 손잡이를 끄는 동안 시트가 손가락을 따라오고, 많이 내리면 닫힙니다. 누르기만 해도 닫힙니다.
 mount(box,api){
  const grab=box.querySelector('[data-grab]'),sheet=grab?.parentElement
  if(!grab)return
  let from=null,moved=0
  const o={signal:api.signal}
  grab.addEventListener('pointerdown',e=>{from=e.clientY;moved=0;grab.setPointerCapture(e.pointerId);sheet.style.transition='none'},o)
  grab.addEventListener('pointermove',e=>{if(from===null)return;moved=Math.max(0,e.clientY-from);sheet.style.transform=`translate3d(0,${moved}px,0)`},o)
  const end=()=>{if(from===null)return;from=null;if(moved>70)api.set({open:false},'아래로 끌어 닫았습니다.');else{sheet.style.transition='transform var(--px-dur-panel) var(--px-ease)';sheet.style.transform=''}}
  grab.addEventListener('pointerup',end,o);grab.addEventListener('pointercancel',end,o)
  grab.addEventListener('click',e=>{if(moved>4){e.stopPropagation();moved=0}},o)
 }
})
})
