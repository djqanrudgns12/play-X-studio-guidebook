// 누르고 고르기
UIA.push(({demo,board,btn,esc,tag})=>{
demo('text-input',{
 knobs:{help:['도움말',['칸 아래','없음']],check:['확인하는 때',['적는 동안','칸을 떠날 때']]},
 html:(s,u)=>board(`<div class="ua-input-field"><label for="${u}-n"${tag('라벨','left')}>모둠 이름</label>
  <input class="ua-in" id="${u}-n" maxlength="20" autocomplete="off" placeholder="예: 햇살 모둠" aria-describedby="${u}-h"${tag('입력칸','right')}>
  <p class="ua-input-help" id="${u}-h"${s.help?'':tag('도움말','left')}>${s.help?'':'두 글자부터 여덟 글자까지 적습니다.'}</p></div>`),
 line:s=>['모둠 이름을 적는 입력칸을 만들고, 칸 위에 이름표를 늘 보이게 하고, ',s.help?'도움말 없이':'칸 아래에 글자 수 도움말을 두고',' ',s.check?'칸을 떠날 때':'적는 동안',' 글자 수를 확인해 빨간 글씨로 알려 주세요.'],
 // 한글을 조합하는 동안에는 검사하지 않습니다. 다시 그리지 않고 글자만 바꿉니다.
 mount(box,api){
  const input=box.querySelector('input'),help=box.querySelector('.ua-input-help'),base=help.textContent,o={signal:api.signal}
  const check=()=>{const n=[...input.value.trim()].length,bad=n>0&&(n<2||n>8)
   input.setAttribute('aria-invalid',bad);help.classList.toggle('is-bad',bad);help.textContent=bad?(n<2?'두 글자부터 적습니다.':'여덟 글자까지 적습니다.'):n?'쓸 수 있는 이름입니다.':base}
  input.addEventListener('input',e=>{if(!e.isComposing&&!api.s.check)check()},o)
  input.addEventListener('compositionend',()=>{if(!api.s.check)check()},o)
  input.addEventListener('blur',check,o)
 }
})
})
