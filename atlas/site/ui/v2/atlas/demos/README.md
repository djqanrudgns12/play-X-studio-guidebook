# 화면 도감 실물 만들기

분류마다 파일 셋을 씁니다. 한 분류의 파일은 한 사람만 고칩니다.

| 파일 | 내용 |
|---|---|
| `demos/<분류>.js` | 실물. `UIA.push(({demo,phone,…})=>{ demo('id',{…}) })` |
| `demos/<분류>.css` | 그 분류에서만 쓰는 스타일. 클래스는 `ua-<분류>-`로 시작 |
| `minis/<분류>.js` | 목록에 쓰는 정지 그림. `mini('id', win(...))` |

분류 이름: `regions` 화면 구성, `moving` 이동과 찾기, `input` 누르고 고르기, `windows` 창과 패널, `status` 상태와 알림, `layout` 간격과 배치, `look` 모양과 글자, `motion` 움직임.

## 실물 하나의 형식
```js
demo('bottom-sheet', {
  init: {open: true},                        // open이 있으면 '다시 열기' 버튼이 생기고 Escape로 닫힙니다.
  knobs: {                                   // 조절판. 최대 3개, 선택지는 3개까지. s.height는 고른 번호입니다.
    height: ['높이', ['화면 절반', '거의 전체']],
    size: {label: '안쪽 여백', min: 0, max: 40, step: 2, value: 16, unit: 'px'}  // 숫자는 막대
  },
  html: (s, uid, {reduced}) => phone('…'),   // 상태로 그림을 만듭니다. 부수 효과를 넣지 않습니다.
  line: s => ['고정 글 ', '강조할 값', ' 이어지는 글'],  // 홀수 번째(1, 3, 5)가 파란 글자입니다. 합쳐서 110자 이하, '주세요.'로 끝납니다.
  note: s => '지금 16px입니다.',              // 그림 아래 한 줄. 없어도 됩니다.
  on: {save(api, el, ev) { api.set({saved: true}, '저장했습니다.') }},  // data-on="save"를 누를 때
  mount(box, api) {},                        // 글자 입력, 끌기, 스크롤처럼 html만으로 안 되는 것
  again: '다시 보기'                          // open이 없는 움직임 실물의 되풀이 버튼 글자. false면 숨깁니다.
})
```

- `data-tag="손잡이"`를 붙인 요소에 이름표가 붙습니다. 한 실물에 4개, 하나에 12자까지입니다. 왼쪽·오른쪽을 정하려면 `data-side="left"`를 더합니다. `${tag('손잡이','right')}`로 써도 됩니다.
- `data-on="close"`와 `data-on="open"`, `data-on="pick"`(체크·라디오), `data-on="page"`(뒤 화면 누름)는 틀이 처리합니다.
- `api.set()`은 그림을 다시 그립니다. 글자를 치는 칸이 있는 실물은 `mount`에서 요소를 직접 바꿉니다. 한글 조합 중에 다시 그리면 글자가 깨집니다.
- 타이머는 `api.after(밀리초, 함수)`, 이벤트는 `{signal: api.signal}`로만 겁니다.
- 뒤 화면을 막는 창은 `phone(창, {shut: true})`입니다. 배경에 `inert`가 걸려 키보드로도 눌리지 않습니다.

## 지킬 것
1. 알려 주는 부품만 파랑(`--px-accent`, `--px-accent-bright`, `--px-accent-soft`), 나머지는 회색입니다.
2. 색, 모서리, 그림자, 글자 크기는 `tokens.css`의 `--px-*`만 씁니다. `#fff`, `rgb()`를 직접 쓰지 않습니다. 굵기는 400, 500, 600, 700만 씁니다.
3. 전역 `position: fixed`, `showModal()`, `showPopover()`, `document`와 `window`에 거는 이벤트, `body` 바꾸기를 하지 않습니다. 모두 틀 안에서 끝냅니다.
4. 움직임은 부를 때 한 번입니다. `infinite`를 쓰지 않습니다. 계속 도는 부품도 5초 안에 멈춥니다. 움직임은 `transform`과 `opacity`만 씁니다.
5. 글감은 알림장, 출석, 퀴즈, 급식표, 과제 제출, 수업 게임에서만 고릅니다. 학생 이름은 가온, 나래, 다온, 라온만 씁니다.
6. 누르는 곳은 실제로 눌리고 결과가 보입니다. 휴대폰 틀 안의 버튼은 32px 이상, 틀 밖은 44px 이상입니다.
7. 휴대폰 틀 `phone()`은 264×428px(좁은 화면 240×336px), 컴퓨터 틀 `desk()`은 최대 520×330px, 흰 판 `board()`는 약 320px 폭입니다. 폭이 필요한 배치는 `board(내용,'is-wide')`(최대 480px)를 씁니다. 폭 320px 화면에서도 틀 안에 들어가야 합니다.
8. 설명은 합쇼체, 버튼 글자는 `저장`, `닫기`처럼 짧게 적습니다. 이모지, 화살표 문자, 줄표를 쓰지 않습니다. 아이콘은 `ic('bell',18)`처럼 lucide 이름으로 씁니다.

## 확인
```sh
node atlas/site/build/check-ui-demos.mjs windows
```
모든 조절 조합을 그려 보고 이름표 개수, 문장 길이, 금지한 표현을 검사한 뒤 `out-lab/windows.html`에 견본판을 만듭니다.
