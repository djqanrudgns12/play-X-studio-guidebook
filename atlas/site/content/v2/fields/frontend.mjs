// 화면과 UI(frontend) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
 webui:{
  lead:'게임의 프런트엔드는 학생이 보고 조작하는 화면입니다. 움직이는 공은 그림으로 그리고, 답을 쓸 자리에는 웹 문서의 입력칸과 버튼을 놓습니다.',
  fit:'공을 피하다가 낱말로 답하는 게임이라면 움직이는 공과 답안지를 따로 만듭니다. 답안지에서는 키보드만으로 글자를 고치고 제출할 수 있어야 합니다.',
  risk:'게임판에 그려 넣은 ‘제출’이라는 글씨를 화면 읽기 도구가 버튼으로 알아보지는 못합니다. 웹 문서에 실제 버튼을 두고 이름을 붙입니다.',
  essay:[
   ['공과 답안지를 따로 만듭니다','브라우저는 웹 문서의 입력칸과 버튼을 각각 구별합니다. 이렇게 문서를 이루는 요소들의 구조를 DOM이라고 합니다. 게임판으로 쓰는 캔버스는 그 안에 무엇을 그려도 통째로 한 장의 그림입니다. 공이 어디에 있는지는 게임이 계산하지만 학생이 답을 쓸 곳은 브라우저도 알아야 합니다. 마우스를 내려놓고 **Tab으로 입력칸에 갈 수 있는지**부터 살핍니다.'],
   ['설정 창을 열면 초점과 이동 키를 묶습니다','소리를 줄이려고 설정 창을 열면 키보드로 조작할 위치인 초점도 창 안으로 옮깁니다. Tab을 계속 눌러도 창 뒤의 답안지로 빠져나가면 안 됩니다. 창 뒤 요소에 `pointer-events: none`을 줘 클릭을 막아도 Tab 초점은 넘어갈 수 있습니다. 게임 전체에서 방향키를 받는 코드가 있다면 창을 열 때 잠시 멈추고 닫을 때 다시 켭니다.'],
   ['받침을 확정하는 Enter를 구별합니다','‘바람’을 쓰자마자 Enter를 누르면 한글 입력기가 마지막 받침을 확정하는 데 그 키를 쓸 수 있습니다. 한글 입력기에서 글자를 조합하는 동안에는 게임이 그 키를 가져가지 않게 합니다. 조합 중인지 알려 주는 `isComposing`이 끝 무렵에는 이미 꺼져 있을 수도 있습니다. MDN의 예제에서는 이 경우를 구별하려고 예전 방식의 키 코드 `229`도 함께 살핍니다. 이 검사는 게임 단축키에 두고, 채점은 답안지가 제출될 때만 합니다.'],
   ['화면이 뜨는 시간과 반응하는 시간을 따로 잽니다','시작 버튼이 늦게 나타나는 일과 눌러도 반응이 늦는 일은 살펴볼 수치가 다릅니다. Google은 웹페이지의 방문 기록을 모바일과 컴퓨터로 나눠 봅니다. 각 수치를 작은 것부터 늘어놓고 **75% 지점**을 권장값과 비교합니다. 교실에서 한 번 눌러 본 시간만으로 전체 학생의 경험을 판단하기는 어렵습니다.']
  ],
  prompt:'공은 캔버스에 그리고 답안지는 HTML 양식으로 만들어 주십시오. 입력칸과 설정 창에서는 게임이 방향키와 한글 조합 키를 받지 않게 합니다. 채점은 양식의 submit 한 곳에서만 합니다. ‘바람’을 입력한 직후 Enter로 제출해도 마지막 받침이 남고 한 번만 채점되는지 확인해 주십시오.',
  refs:[
   ['MDN: 캔버스 그림과 접근성 (영어)','https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas'],
   ['W3C: 키보드 조작 기준 (영어)','https://www.w3.org/TR/WCAG22/#keyboard'],
   ['MDN: 클릭이 닿는 곳을 정하는 pointer-events (영어)','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/pointer-events'],
   ['W3C: 대화상자의 키보드 이동 규칙 (영어)','https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'],
   ['MDN: 글자 조합 중의 키 입력 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event'],
   ['OpenSearch Dashboards: 한국어 입력에서 Enter가 겹치는 사례 (영어)','https://github.com/opensearch-project/OpenSearch-Dashboards/issues/12845'],
   ['MDN: 제출 양식의 submit 이벤트 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event'],
   ['Google: 웹페이지의 로딩과 반응 속도 지표 (영어)','https://web.dev/articles/vitals']
  ],
  next:['react','vue','svelte'],
  howto:{
   steps:[
    ['글자를 쓸 자리를 만듭니다','게임판에는 공을 그리고 그 옆에 HTML 입력칸과 제출 버튼을 놓습니다. Tab을 눌러 입력칸과 버튼에 차례로 테두리가 보이는지 확인합니다.'],
    ['그림 위를 눌러 봅니다','점수판의 투명한 배경에 `pointer-events: none`을 주고 설정 버튼은 배경 밖에 둡니다. 빈 곳을 누르면 게임판이 반응하고 버튼을 누르면 설정 창이 열려야 합니다.'],
    ['채점 횟수를 셉니다','한글로 ‘바람’을 쓰고 바로 Enter를 누릅니다. 마지막 받침이 남아 있는지 보고 제출 버튼으로 답했을 때와 채점 횟수를 비교합니다.'],
    ['설정 창을 닫아 봅니다','설정 창 안에서 Tab으로 한 바퀴 돈 뒤 창을 닫습니다. 다시 설정 버튼에 초점이 보이는지 살핍니다.']
   ],
   done:'답을 고치는 동안에는 방향키로 글자 사이만 오갈 수 있고, 답을 내면 한 번만 채점됩니다.',
   traps:[
    ['공이 점수판 뒤를 지날 때만 눌리지 않습니다','점수판의 빈 곳도 클릭을 가로챌 수 있습니다.'],
    ['한글로 답하고 Enter를 한 번 눌렀는데 두 번 채점됩니다','글자 조합과 답안 제출을 구별하지 못했을 수 있습니다.'],
    ['답안의 오타를 고치려고 방향키를 누르면 캐릭터도 움직입니다','게임이 입력칸에서 누른 키도 처리합니다.']
   ]
  }
 },
 responsive:{
  lead:'반응형 화면은 기기의 너비와 높이에 따라 글과 버튼의 자리를 바꿉니다. 휴대폰에서는 주소창을 펼친 만큼 게임판 아래가 잘릴 수 있습니다.',
  fit:'가로로 든 태블릿에서는 게임판 오른쪽에 규칙을 놓습니다. 세로로 돌리면 규칙을 아래로 옮겨 답을 쓰고 제출할 자리를 남깁니다.',
  risk:'가로 화면으로 잠가야만 시작할 수 있게 만들면 지원하지 않는 브라우저에서는 첫 문제도 열지 못합니다. 잠금이 풀려 있어도 진행할 수 있게 양쪽 배치를 준비합니다.',
  essay:[
   ['주소창과 자판이 가리는 자리는 다릅니다','브라우저에서 웹페이지가 보이는 영역을 뷰포트라고 합니다. `100dvh`는 주소창이 접히고 펼쳐질 때 달라지는 뷰포트 높이를 따릅니다. 그런데 낱말을 적으려고 화면 키보드를 열면 같은 단위를 써도 버튼이 가려질 수 있습니다. 기본 동작에서는 키보드 높이만큼 값이 줄지 않기 때문입니다. **답안 전체를 위로 밀어 올릴 수 있게** 만들면 자판을 내리지 않고도 제출할 수 있습니다.'],
   ['배경만 화면 끝까지 넓힙니다','화면 가장자리까지 색을 채우려고 `viewport-fit=cover`를 지정했다면 카메라가 있는 부분과 홈 표시줄을 살핍니다. 글자나 버튼을 놓아도 가리지 않는 곳이 안전 영역입니다. 기기를 돌리면 피해야 할 가장자리도 달라집니다. 화면이 파이지 않은 쪽은 안전 여백이 아예 없을 수 있으므로 버튼을 둘 때는 평소의 안여백도 남깁니다.'],
   ['그림 바깥의 눌리는 곳까지 잽니다','화살표를 작게 그려도 둘레의 빈 곳까지 눌리면 버튼은 그림보다 큽니다. 웹 접근성 지침인 WCAG 2.2의 AA 기준에는 작은 버튼의 간격을 따지는 예외가 있습니다. 작은 버튼을 감싼 사각형 한가운데에 지름 24 CSS 픽셀인 원을 그립니다. 이 원이 다른 버튼이나 다른 작은 버튼에 그린 원과 겹치면 간격 예외를 쓸 수 없습니다. 연달아 누르는 좌우 이동 버튼이라면 처음부터 누를 범위를 넓게 잡는 편이 낫습니다.'],
   ['기기를 돌릴 수 없어도 문제를 풀게 합니다','화면 방향을 잠그는 기능은 주로 모바일 기기의 전체 화면에서 쓸 수 있고 브라우저에 따라 지원이 다릅니다. 잠금이 되는 기기에서도 웹 접근성 AA 기준은 **활동 자체에 특정 방향이 꼭 필요할 때**만 한 방향 제한을 허용합니다. 낱말 게임에서 규칙을 옆에 두고 싶다는 이유만으로 세로 진행을 막지 않습니다.']
  ],
  prompt:'낱말 게임에서 가로 화면은 규칙을 오른쪽에, 세로 화면은 아래에 두어 주십시오. 화면 방향을 잠그지 않고 확대를 허용합니다. 화면 높이는 100dvh에 맞추되 넘치면 스크롤되게 하고, 배경을 끝까지 채울 때는 상하좌우 버튼에 기본 여백과 안전 여백 중 큰 값을 둡니다. 글자를 200%로 키우거나 자판을 띄워도 마지막 줄까지 내려가 답을 제출할 수 있는지 확인해 주십시오.',
  refs:[
   ['Google: 주소창과 화면 높이 단위 (영어)','https://web.dev/blog/viewport-units'],
   ['WebKit: 화면 가장자리와 안전 영역 (영어)','https://webkit.org/blog/7929/designing-websites-for-iphone-x/'],
   ['MDN: 화면 너비와 확대 설정 (영어)','https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport'],
   ['W3C: WCAG 2.2의 최소 누름 영역과 간격 (영어)','https://www.w3.org/TR/WCAG22/#target-size-minimum'],
   ['W3C: 방향 제한의 예외 (영어)','https://www.w3.org/TR/WCAG22/#orientation'],
   ['Apple: 버튼을 누를 수 있는 영역 (영어)','https://developer.apple.com/design/human-interface-guidelines/buttons'],
   ['Android Developers: 터치 영역과 여백 (영어)','https://developer.android.com/guide/topics/ui/accessibility/apps'],
   ['MDN: 화면 방향 잠금의 제약 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock'],
   ['W3C: 글자 크기 조절 (영어)','https://www.w3.org/TR/WCAG22/#resize-text'],
   ['W3C: 누름 영역의 강화 기준 (영어)','https://www.w3.org/TR/WCAG22/#target-size-enhanced']
  ],
  next:['tailwind','motionpref','webui'],
  howto:{
   steps:[
    ['글자를 키웁니다','페이지의 `viewport` 설정에 `width=device-width`를 넣고 확대를 허용합니다. 규칙의 글자를 200%로 키워도 끝까지 읽고 창을 닫을 수 있어야 합니다.'],
    ['주소창을 펼칩니다','세로 화면에서 주소창을 펼쳤다가 접습니다. 두 상태 모두 제출 버튼 아래까지 보이는지 살핍니다.'],
    ['기기를 돌립니다','가로로 돌렸을 때 양옆의 버튼이 화면 가장자리에서 충분히 떨어져 있는지 봅니다. 카메라에 가린 글자가 없어야 합니다.'],
    ['답을 써 봅니다','화면 키보드를 띄운 채로 답을 씁니다. 자판을 내리지 않고도 입력한 답을 읽고 제출 버튼까지 갈 수 있는지 봅니다.']
   ],
   done:'기기를 돌리거나 글자를 키운 뒤에도 답이 보이고 제출 버튼을 정확히 누를 수 있습니다.',
   traps:[
    ['처음 열면 제출 버튼이 잘리다가 화면을 밀면 나타납니다','주소창이 차지한 높이가 게임판 높이에서 빠지지 않았습니다.'],
    ['화면 아래쪽의 다음 버튼이 홈 표시줄에 걸칩니다','조작 막대가 안전 영역을 벗어났습니다.'],
    ['두 손가락으로 벌려도 규칙의 글자가 커지지 않습니다','페이지가 브라우저에 확대를 막도록 요청했습니다.']
   ]
  }
 },
 motionpref:{
  lead:'동작 줄이기는 기기에서 불필요한 움직임을 덜어 달라고 요청하는 설정입니다. 공이 날아가는 수업 시연은 학생이 직접 재생하고 멈출 수 있게 둡니다.',
  fit:'공을 던져 날아가는 길을 살펴보는 수업에 맞습니다. 배경이 흔들리지 않으면 학생은 공이 어느 순간부터 아래로 떨어지는지에 집중할 수 있습니다.',
  risk:'화면을 번쩍이는 정답 효과는 동작 줄이기를 켠 학생에게만 숨겨서는 안 됩니다. 모든 학생이 볼 수 있는 고정된 정답 표시로 바꿉니다.',
  essay:[
   ['수업에 필요한 움직임을 남깁니다','정답을 알리는 글자가 통통 튀면 공이 튀는 장면과 겹칩니다. 이때는 글자를 제자리에 두고 공만 움직이게 합니다. 웹 접근성 지침인 WCAG의 AAA 기준은 조작에 따라 생기는 움직임을 끌 수 있도록 하되 **기능이나 정보 전달에 꼭 필요한 동작**에는 예외를 둡니다. 먼저 정지된 공을 보여 주고 학생이 재생을 누른 뒤에는 보고 싶은 지점에서 멈추게 합니다.'],
   ['요청을 읽고 게임에서 효과를 바꿉니다','기기가 브라우저에 동작 줄이기 요청을 전하면 `prefers-reduced-motion`의 값이 `reduce`가 됩니다. 이 값을 읽고 문제 카드가 날아오는 대신 제자리에 나타나도록 정하는 일은 게임이 맡습니다. `no-preference`는 학생이 선호를 밝히지 않았다는 뜻입니다. 이때도 수업 시연과 해설은 재생 버튼을 누를 때까지 기다리게 할 수 있습니다.'],
   ['흐르는 예문과 바뀌는 순위는 기준이 다릅니다','문제 옆에서 자동으로 흐르는 예문은 **5초를 넘기는지** 살핍니다. 같은 자리에 새 순위가 뜬다면 이 시간 기준이 적용되지 않습니다. 다른 내용과 함께 자동으로 갱신되는 순위표라면 학생이 갱신을 멈추거나 간격을 바꿀 수 있게 합니다. 움직임이나 갱신이 활동에 꼭 필요할 때는 예외를 둡니다.'],
   ['번쩍임은 짧게 끝나도 따로 셉니다','섬광은 어느 1초를 잘라 보아도 3회를 넘지 않는지 봅니다. WCAG A 기준에는 일반 섬광과 적색 섬광의 기준값을 모두 밑돌 때 적용하는 예외가 있습니다. AAA 기준에는 이 예외가 없습니다. 효과가 금세 끝난다는 사실만으로 예외에 해당한다고 볼 수 없습니다. 두 기준을 따로 판정하기 어렵다면 점수 옆에 정답 글씨만 남깁니다.']
  ],
  prompt:'공의 궤적 시연과 해설은 모두 멈춘 채로 열고 재생과 일시 정지 버튼을 제공해 주십시오. 정답은 번쩍임 없이 고정된 글씨로 표시합니다. 동작 줄이기를 켜면 카드 이동과 배경 흔들림만 뺍니다. 페이지를 연 뒤 설정을 바꿔도 배경은 멈추고 공과 해설을 직접 재생·정지할 수 있는지 확인해 주십시오.',
  refs:[
   ['MDN: 기기의 동작 줄이기 설정 (영어)','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion'],
   ['W3C: 자바스크립트에서 동작 줄이기 적용 (영어)','https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40'],
   ['MDN: 설정을 바꾸는 순간 감지하기 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/MediaQueryList/change_event'],
   ['W3C: 조작으로 생긴 애니메이션 (영어)','https://www.w3.org/TR/WCAG22/#animation-from-interactions'],
   ['W3C: 움직임과 자동 갱신 제어 (영어)','https://www.w3.org/TR/WCAG22/#pause-stop-hide'],
   ['W3C: 섬광 횟수와 예외 기준 (영어)','https://www.w3.org/TR/WCAG22/#three-flashes-or-below-threshold'],
   ['W3C: 섬광에 관한 강화 기준 (영어)','https://www.w3.org/TR/WCAG22/#three-flashes'],
   ['W3C: 자동으로 나오는 소리 제어 (영어)','https://www.w3.org/TR/WCAG22/#audio-control']
  ],
  next:['tailwind','responsive','webui'],
  howto:{
   steps:[
    ['시연과 장식을 가릅니다','공과 해설은 멈춘 채로 시작합니다. 재생을 누르면 공이 움직이며, 학생은 원하는 장면에서 해설까지 함께 멈출 수 있어야 합니다.'],
    ['기기 설정을 읽습니다','화면 꾸밈 규칙인 CSS와 그림을 그리는 자바스크립트에서 각각 동작 줄이기 설정을 확인합니다. 설정을 켜고 문제를 풀면 장식의 움직임만 사라집니다.'],
    ['문제를 푸는 도중에 바꿉니다','게임을 열어 둔 채 동작 줄이기를 껐다가 다시 켭니다. 새로 고침을 하지 않아도 다음 문제부터 배경이 멈춰 있어야 합니다.']
   ],
   done:'동작을 줄인 상태에서도 학생이 공과 해설을 원하는 때에 시작하고 멈출 수 있습니다.',
   traps:[
    ['문제 카드는 더 이상 날아오지 않는데 배경은 계속 흔들립니다','그림을 그리는 코드가 기기 설정을 읽지 않습니다.'],
    ['기기에서 동작을 줄여도 새로 고침을 해야 효과가 사라집니다','처음 읽은 설정이 계속 남아 있습니다.'],
    ['시연을 멈췄는데도 자동으로 시작한 해설이 계속 들립니다','공과 해설을 멈추는 동작이 따로 있습니다.']
   ]
  }
 },
 tailwind:{
  lead:'Tailwind CSS는 미리 정한 이름을 붙여 글자색과 여백, 배치를 바꾸는 도구입니다. 4판은 예전 설정 파일을 자동으로 읽지 않습니다.',
  fit:'점수판과 설정 창의 버튼에 같은 색을 쓰고 싶을 때 고릅니다. 화면을 꾸미는 규칙을 적는 CSS에서 색을 정하고 두 버튼에 같은 이름을 붙입니다.',
  risk:'학교에서 브라우저를 바꿀 수 없다면 4판의 지원 범위부터 살핍니다. 기준보다 오래된 브라우저까지 지원해야 하는 기존 게임은 3.4를 유지하는 방법이 있습니다.',
  essay:[
   ['AI가 만든 설정에서 판을 가려냅니다','웹 개발 도구 Vite에 Tailwind CSS를 연결해 달라고 했는데 AI가 `@tailwind base`로 시작하는 세 줄을 건넸다면 3판 예시입니다. 4판은 앱이 읽는 CSS에서 한 줄로 불러옵니다. CSS를 가공하는 PostCSS를 쓰던 프로젝트라면 플러그인 이름도 살핍니다. 4판에서는 이 플러그인이 `@tailwindcss/postcss`로 분리됐습니다. Vite용 플러그인을 쓸 때 예전 PostCSS 설정까지 그대로 덧붙이지 않습니다.'],
   ['배경과 글씨에 같은 색 이름을 씁니다','꾸미는 규칙에 붙이는 이름을 클래스라고 합니다. 예를 들어 CSS의 `@theme` 안에서 `--color-mint-500`이라는 색을 정해 봅니다. 같은 색을 점수판의 배경에는 `bg-mint-500`으로, 설정 창의 글씨에는 `text-mint-500`으로 지정할 수 있습니다. 색을 바꾸고 나서 한쪽만 그대로라면 그곳에 다른 색 이름을 썼는지, 이름을 조각으로 나눠 적었는지 살핍니다.'],
   ['휴대폰에서 보일 모양부터 적습니다','가로로 긴 화면에서는 점수판을 왼쪽에 붙이고 휴대폰에서는 가운데로 옮긴다고 생각해 봅니다. 먼저 어느 너비에나 적용할 가운데 정렬을 적고, 충분히 넓어진 뒤에만 왼쪽 정렬로 바꿉니다. 기본 설정에서 `sm:`은 **40rem 이상**이라는 뜻입니다. rem은 웹 문서의 기본 글자 크기를 기준으로 한 단위이며 공식 예시의 경계는 640픽셀입니다.'],
   ['설치 전후에 게임판 위치도 비교합니다','점수판 글자색만 시험하면 게임판이 밀린 까닭을 놓치기 쉽습니다. Tailwind CSS를 기본 방식으로 불러오면 브라우저마다 다른 기본 모양을 맞추는 Preflight도 함께 들어옵니다. Preflight가 들어오면 기본 문서 흐름에서 캔버스가 한 줄을 따로 차지합니다. 원래 게임판 옆에 있던 메뉴가 아래로 내려갔다면 캔버스에 적용된 `display: block`부터 살핍니다.']
  ],
  prompt:'Vite로 만든 게임에 Tailwind CSS 4판을 연결해 주십시오. 점수판과 설정 버튼의 색은 @theme에서 정합니다. 정답과 오답의 클래스 이름은 각각 끝까지 적습니다. 설정 버튼에 focus-visible:outline-2를 넣고 Tab으로 옮겨 갔을 때 테두리가 보이는지 확인해 주십시오.',
  refs:[
   ['Tailwind Labs: 4.3.5 출시 기록 (영어)','https://github.com/tailwindlabs/tailwindcss/releases/tag/v4.3.5'],
   ['Tailwind CSS: 4판 전환과 브라우저 지원 범위 (영어)','https://tailwindcss.com/docs/upgrade-guide'],
   ['Tailwind CSS: Vite에 설치하기 (영어)','https://tailwindcss.com/docs/installation/using-vite'],
   ['Tailwind CSS: 색과 글꼴 설정 (영어)','https://tailwindcss.com/docs/theme'],
   ['Tailwind CSS: 스타일 이름을 찾는 방식 (영어)','https://tailwindcss.com/docs/detecting-classes-in-source-files'],
   ['Tailwind CSS: 너비별 배치 (영어)','https://tailwindcss.com/docs/responsive-design'],
   ['Tailwind CSS: 기본 스타일 Preflight (영어)','https://tailwindcss.com/docs/preflight'],
   ['Tailwind CSS: 키보드 초점에 맞춘 표시 (영어)','https://tailwindcss.com/docs/hover-focus-and-other-states']
  ],
  next:['responsive','motionpref','webui'],
  howto:{
   steps:[
    ['지원 범위를 살핍니다','4판은 Safari 16.4, Chrome 111, Firefox 128 이상을 대상으로 합니다. 수업에 쓸 기기의 브라우저 버전을 대조합니다.'],
    ['Vite에 연결합니다','`npm install tailwindcss @tailwindcss/vite`를 실행합니다. `vite.config.ts`에서 `@tailwindcss/vite`를 tailwindcss로 불러옵니다. 플러그인 목록에 `tailwindcss()`를 추가합니다.'],
    ['점수에 색을 입힙니다','앱이 읽는 CSS에 `@import "tailwindcss";`를 넣고 `npm run dev`로 엽니다. 점수에 `text-green-600`을 붙여 글자가 초록색으로 보이는지 확인합니다.'],
    ['공통 색을 정합니다','CSS에 `@theme { --color-mint-500: oklch(0.72 0.11 178); }`를 적습니다. 설정 버튼에 `bg-mint-500`을 붙여 배경이 민트색으로 바뀌는지 봅니다.'],
    ['창을 넓힙니다','점수판에 `text-center sm:text-left`를 붙이고 창을 넓힙니다. 기본 설정에서 40rem 미만은 가운데, 40rem부터 왼쪽으로 붙는지 살핍니다.']
   ],
   done:'기본 색과 직접 정한 색이 모두 보이고 창의 너비에 맞춰 점수 위치가 달라집니다.',
   traps:[
    ['기본 색은 나오는데 설정 파일에 적은 우리 반 색만 사라졌습니다','옛 설정 파일이 연결되지 않았습니다.'],
    ['오답일 때 글자가 빨간색으로 바뀌지 않습니다','빌드할 때 색 이름을 온전히 읽을 수 없습니다.'],
    ['휴대폰에선 왼쪽에 있던 점수가 창을 넓히자 가운데로 옵니다','너비 조건을 반대로 적용했습니다.'],
    ['설치한 뒤 게임 설명과 제목 사이가 붙었습니다','기본 바깥 여백이 초기화됐습니다.']
   ]
  }
 },
 react:{
  lead:'점수판, 문제 창, 설정 화면처럼 값이 바뀌면 함께 바뀌어야 하는 부분을 부품으로 나눠 만드는 도구입니다. 게임 장면은 캔버스에 맡기고 그 둘레의 화면을 담당합니다.',
  fit:'여러 화면이 같은 점수를 보여 주고 창이 열리고 닫히는 게임에 맞습니다. Phaser 공식 템플릿처럼 게임과 화면을 나누면 각각 따로 고칠 수 있습니다.',
  risk:'버튼 두세 개와 캔버스 하나뿐이면 HTML과 JavaScript만으로 충분합니다. 빌드 없이 HTML 파일 하나를 조금씩 넓혀 가려면 Vue를 봅니다.',
  howto:{
   steps:[
    ['TypeScript 예제로 시작합니다','npm create vite@latest my-game -- --template react-ts로 폴더를 만듭니다. 그 안에서 npm install과 npm run dev를 차례로 실행합니다.'],
    ['게임이 들어갈 빈 상자를 둡니다','자식이 없는 div를 하나 만들고 게임은 그 안에만 그립니다. 점수판과 버튼은 그 상자의 **안이 아니라 옆**에 둡니다.'],
    ['시작과 정리를 한곳에 씁니다','useLayoutEffect에서 게임을 만들고, 같은 자리의 정리 함수에서 destroy(true)를 부른 뒤 ref를 비웁니다.'],
    ['점수만 화면으로 보냅니다','캐릭터의 좌표는 게임 안에서만 바꿉니다. 점수와 목숨처럼 **글자로 보여 줄 값**이 바뀔 때만 React 상태를 고칩니다.']
   ],
   done:'게임 화면에 들어가면 캔버스가 하나, 나가면 0개입니다. 여러 번 드나들어도 한 번 누른 점프가 한 번만 됩니다.',
   traps:[
    ['개발 중에 게임 화면을 열면 캔버스가 두 개 겹쳐 보입니다','먼저 만든 게임을 치우지 않은 채 하나를 더 만들었습니다.'],
    ['문제를 빠르게 넘기면 앞에서 고른 문제가 뒤늦게 나타납니다','먼저 보낸 요청의 답이 나중에 도착했습니다.'],
    ['캐릭터가 움직일 때마다 점수판까지 버벅거립니다','위치를 React 상태에 넣어 화면 전체가 매번 다시 그려집니다.']
   ]
  },
  essay:[
   ['두 번 실행되는 것은 검사입니다','개발 중에 앱을 StrictMode로 감싸 두면 React는 시작과 정리를 **한 번 더** 돌려 봅니다. 정리 함수가 빠진 게임은 이때 캔버스가 겹쳐 보입니다. 배포한 화면에서는 이 검사가 돌지 않으므로 문제가 없어진 것처럼 보일 수 있습니다. StrictMode를 끄거나 “한 번만 실행” 표시를 두면 방을 나갔다 들어올 때 연결이 남는 문제가 그대로입니다. 정리 함수를 고칩니다.'],
   ['음소거 버튼이 게임을 처음부터 시작시킬 때','게임을 만드는 코드가 음소거 값을 함께 지켜보면, 버튼을 누를 때마다 게임을 없애고 새로 만듭니다. **게임을 만드는 코드와 소리를 바꾸는 코드**를 따로 둡니다. 서버 연결도 마찬가지입니다. 연결은 그대로 두고 받은 순간의 최신 음소거 값만 읽으려면 useEffectEvent를 씁니다.'],
   ['느리다고 느끼면 먼저 재 봅니다','모든 함수를 useMemo로 감싸 달라고 하면 코드만 늘어날 수 있습니다. 개발 화면에서 점수판을 Profiler로 감싸 이동만 할 때도 다시 그려지는지 봅니다. React Compiler는 화면 부품과 훅을 자동으로 최적화하지만 **게임 엔진의 일반 함수**까지 바꾸지는 않습니다.'],
   ['옛 예제는 시작하는 줄부터 다릅니다','ReactDOM.render로 시작하는 코드는 19판에서 실행되지 않습니다. react-dom/client의 **createRoot**로 바꿉니다. script 태그로 불러오던 UMD 파일도 19판부터 나오지 않으므로 예전 수업용 HTML을 다시 쓸 때 주소를 확인합니다.']
  ],
  prompt:'React 19와 Vite로 캔버스 게임과 점수판을 나눠 만들어 주십시오. 게임은 자식이 없는 div에 붙이고 좌표는 게임 안에서만 바꿉니다. 점수와 목숨만 React 상태로 보냅니다. 정리 함수에서 반복 실행과 입력 이벤트를 멈추고 만든 캔버스를 지웁니다. 음소거를 바꿔도 게임이 다시 시작하지 않아야 합니다. StrictMode를 켠 개발 화면에서 세 번 드나든 뒤 캔버스 수와 점프 횟수가 맞는지 확인해 주십시오.',
  refs:[
   ['React: 19.3.1 릴리스 (영어)','https://github.com/react/react/releases/tag/v19.3.1'],
   ['React: 시작과 정리를 맞추기 (영어)','https://react.dev/learn/synchronizing-with-effects'],
   ['React: 개발 중 두 번 실행하는 검사 (영어)','https://react.dev/reference/react/StrictMode'],
   ['Phaser: React와 연결하는 공식 예제 (영어)','https://github.com/phaserjs/template-react/blob/main/src/PhaserGame.jsx'],
   ['React: 연결은 두고 최신 값 읽기 (영어)','https://react.dev/blog/2025/10/01/react-19-2'],
   ['React: 다시 그린 횟수 재기 (영어)','https://react.dev/reference/react/Profiler'],
   ['React: 컴파일러가 최적화하는 범위 (영어)','https://react.dev/learn/react-compiler/introduction'],
   ['React: 19판으로 옮길 때 바뀐 점 (영어)','https://react.dev/blog/2024/04/25/react-19-upgrade-guide'],
   ['Vite: 프로젝트 만들기 (영어)','https://vite.dev/guide/']
  ],
  next:['vite','phaser','vue']
 },
 vue:{
  lead:'Vue는 웹 문서의 뼈대인 HTML에 점수처럼 바뀌는 값을 연결하는 도구입니다. 기존 퀴즈에 파일 변환 절차 없이 점수판을 붙일 수 있습니다.',
  fit:'게임을 그대로 두고 점수와 남은 기회만 메뉴에 보여 줄 때 맞습니다. 게임에서 새 점수를 알려 줄 때 Vue가 읽는 숫자만 바꿉니다.',
  risk:'게임 엔진을 shallowRef에 보관하면 그 안의 점수까지 Vue가 따라가지는 않습니다. 점수는 별도로 전달받아 표시합니다.',
  essay:[
   ['점수를 적어 둘 곳을 하나 정합니다','게임이 새 점수를 보내면 기록판과 결과 창이 모두 바뀌어야 합니다. Vue에서 값이 바뀔 때 화면이 따라 바뀌는 성질을 반응성이라고 합니다. 점수 하나라면 `ref`로 점수를 저장할 자리를 만들고 게임이 보낸 값을 `score.value`에 적습니다. 두 화면이 이 값을 함께 읽으면 결과 창을 열 때 점수를 다시 복사할 필요가 없습니다.'],
   ['숫자를 꺼낸 자리에 따라 결과가 달라집니다','현재 안정판은 3.5.48이고 3.6.0-rc.20은 출시 후보입니다. 3.5부터 바뀐 규칙을 볼 때는 **어느 함수에서 꺼낸 숫자인지** 살핍니다. `reactive`로 묶은 기록에서 점수만 꺼내 다른 변수에 대입하면 그때의 숫자만 복사됩니다. 화면 부품이 바깥에서 받은 값에는 예외가 있습니다. 단일 파일 부품의 `script setup` 안에서 바깥 값을 받는 `defineProps`의 반환값을 나눠 쓰면 이후의 변경도 따라갑니다.'],
   ['창을 닫아도 게임은 이어집니다','게임을 이어 가면서 기록판만 닫으려면 어느 쪽이 타이머를 켰는지 살핍니다. 부품을 화면에서 없앨 때 Vue가 부르는 함수가 `onUnmounted`입니다. 여기서 기록판이 직접 만든 타이머는 끄되 게임 전체의 시간을 재는 타이머는 그대로 둡니다. 메뉴를 없애지 않고 잠시 숨겼을 때도 구별합니다.']
  ],
  prompt:'기존 HTML 퀴즈에 Vue 점수판을 붙여 주십시오. 게임 엔진은 shallowRef에 보관하고 점수는 별도 ref에 적습니다. 기록판을 닫아도 게임은 계속합니다. 닫힌 사이 얻은 점수가 다시 열었을 때 반영되고 타이머가 겹쳐 돌지 않는지 확인해 주십시오.',
  refs:[
   ['Vue: 안정판과 출시 후보 목록 (영어)','https://github.com/vuejs/core/releases'],
   ['Vue: 기존 HTML에 기능 더하기 (영어)','https://vuejs.org/guide/introduction.html'],
   ['Vue: 점수처럼 바뀌는 값 다루기 (영어)','https://vuejs.org/guide/essentials/reactivity-fundamentals.html'],
   ['Vue: shallowRef가 지켜보는 범위 (영어)','https://vuejs.org/api/reactivity-advanced.html#shallowref'],
   ['Vue: 3.5부터 달라진 속성 분해 (영어)','https://vuejs.org/api/sfc-script-setup.html#reactive-props-destructure'],
   ['Vue: 화면 부품을 제거할 때의 정리 (영어)','https://vuejs.org/api/composition-api-lifecycle.html#onunmounted'],
   ['Vue: 표시를 유지하거나 제거하는 조건 (영어)','https://vuejs.org/guide/essentials/conditional.html']
  ],
  next:['webui','react','svelte']
 },
 svelte:{
  lead:'Svelte는 화면 부품을 웹 브라우저에서 실행할 코드로 미리 바꾸는 도구입니다. 5판에서도 옛 메뉴를 남겨 두고 타이머만 새 문법으로 만들 수 있습니다.',
  fit:'제한 시간이 다 되면 제출 버튼을 잠그는 퀴즈에 어울립니다. 시간을 재는 숫자와 그 숫자로 판단할 조건을 나눠 적습니다.',
  risk:'기존 웹 문서에 점수 하나를 더하려고 파일을 변환하는 단계까지 마련해야 한다면 일이 늘어납니다. 이때는 HTML에 바로 붙일 수 있는 Vue도 검토합니다.',
  essay:[
   ['새 문법을 쓸 범위는 부품 하나입니다','Svelte는 화면의 구조와 모양, 동작을 적은 부품을 브라우저용 자바스크립트로 바꿉니다. 이렇게 코드를 미리 바꾸는 과정을 컴파일이라고 합니다. 변환을 마친 뒤에도 부품들이 함께 쓰는 실행 코드는 남습니다. 5판은 4판 문법의 부품을 여전히 읽을 수 있지만 공식 문서는 새 작업에 옛 방식을 권하지 않습니다.'],
   ['제출 가능 여부는 시계를 보고 판단합니다','5판에서 `$`로 시작해 값의 역할을 컴파일러에 알려 주는 문법을 룬이라고 합니다. 남은 시간을 직접 줄이는 동안 제출 가능 여부까지 매번 따로 바꾸면 두 곳을 맞춰야 합니다. 대신 **남은 시간이 있는가**라는 식을 적어 둡니다. 새 문제에서 시간을 채웠을 때도 같은 식으로 버튼을 열 수 있습니다. 타이머에 룬을 쓰기 시작했다면 그 안에 남은 옛 계산식도 함께 옮깁니다.'],
   ['타이머를 켠 곳에 끄는 일도 맡깁니다','타이머를 화면에 붙일 때 Svelte가 `onMount`를 부릅니다. 여기서 시간을 세기 시작했다면 멈추는 함수도 함께 돌려줍니다. Svelte는 타이머를 화면에서 없앨 때 이 함수를 실행합니다. 다음 문제로 넘어가도 타이머를 화면에 남겨 둔다면 새 문제의 제한 시간으로 숫자를 다시 맞춥니다.']
  ],
  prompt:'Svelte 5의 룬으로 타이머를 만들어 주십시오. 문제에서 받은 제한 시간과 줄어드는 남은 시간을 구분합니다. 제출 가능 여부는 남은 시간에서 계산합니다. 시간이 다 되면 제출이 막히고 새 문제를 열면 다시 풀리는지 시험합니다. 타이머를 제거한 뒤 이전 타이머도 멈추는지 확인해 주십시오.',
  refs:[
   ['Svelte: Svelte 5.63.0 출시 기록 (영어)','https://github.com/sveltejs/svelte/releases/tag/svelte%405.63.0'],
   ['Svelte: 화면 부품을 변환하는 과정 (영어)','https://svelte.dev/docs/svelte/overview'],
   ['Svelte: 5판으로 옮기는 방법 (영어)','https://svelte.dev/docs/svelte/v5-migration-guide'],
   ['Svelte: 옛 문법을 섞을 때 나오는 오류 (영어)','https://svelte.dev/docs/svelte/compiler-errors'],
   ['Svelte: 화면이 사라질 때의 정리 함수 (영어)','https://svelte.dev/docs/svelte/lifecycle-hooks'],
   ['Svelte: 실행 코드와 브라우저 지원 (영어)','https://svelte.dev/docs/svelte/faq'],
   ['Svelte: 두 문법을 나누는 기준 (영어)','https://svelte.dev/docs/svelte/legacy-overview'],
   ['Vue: 기존 HTML에 기능 더하기 (영어)','https://vuejs.org/guide/introduction.html'],
   ['Svelte: 브라우저 최소 지원 버전 (영어)','https://svelte.dev/docs/svelte/browser-support']
  ],
  next:['webui','react','vue']
 },
 angular:{
  lead:'Angular는 입력 검사와 화면 이동을 한 앱 안에서 다루는 도구입니다. 문제은행을 만들 때는 여러 화면의 동작과 모양을 나눠 적는 방법부터 익힙니다.',
  fit:'출제 화면에서 정답을 빠뜨렸는지 검사하고 미리보기로 넘어갈 때 저장 여부를 묻는 문제은행에 맞습니다. 이동을 취소하면 작성 중인 문제를 그대로 두게 합니다.',
  risk:'점수 하나를 표시하기 위해 화면 부품을 만드는 규칙부터 배워야 한다면 준비할 일이 늘어납니다. 기존 HTML에 바로 붙일 수 있는 Vue로도 점수를 표시할 수 있습니다.',
  essay:[
   ['입력 검사와 화면 이동을 따로 정합니다','정답을 비우면 입력칸 옆에 안내를 띄웁니다. 미리보기로 넘어가려 할 때는 `CanDeactivate`라는 기능으로 이동을 허용할지 정합니다. 화면 부품을 만들려면 세 가지를 익힙니다. 동작은 TypeScript라는 언어의 클래스로 묶고, 화면 구조는 HTML로 적습니다. 부품이 들어갈 자리는 CSS 선택자로 가리킵니다.'],
   ['설치한 날이 달라도 지원 종료일은 같습니다','Angular는 주요 버전을 내는 주기를 12개월로 바꿨습니다. 지원 기간은 보통 24개월입니다. 처음 12개월은 정기 업데이트를 제공하고 이후 12개월은 중대 오류와 보안 문제만 고칩니다. 22판의 정기 지원은 2027년 6월, 장기 지원은 2028년 6월까지로 안내합니다. 학기 중에 22.3.4를 설치해도 22판의 지원 일정이 적용됩니다.']
  ],
  prompt:'문제은행에 정답 필수 입력 검사를 넣어 주십시오. 저장 전 미리보기로 넘어가려 할 때 CanDeactivate로 확인하고 이동을 취소하면 원고를 남깁니다. 불러오는 중에 미리보기를 닫아도 사라진 화면에 결과를 쓰지 않는지 확인해 주십시오.',
  refs:[
   ['Angular: 22.3.4 배포 기록 (영어)','https://github.com/angular/angular/releases/tag/v22.3.4'],
   ['Angular: 주요 판별 지원 일정 (영어)','https://angular.dev/reference/releases'],
   ['Angular: 화면 부품의 구성 (영어)','https://angular.dev/guide/components'],
   ['Angular: 편집 화면에서 떠나기 전 확인 (영어)','https://angular.dev/guide/routing/route-guards'],
   ['Angular: 화면을 닫을 때의 정리 (영어)','https://angular.dev/guide/components/lifecycle'],
   ['Angular: 입력값 검사 (영어)','https://angular.dev/guide/forms/form-validation'],
   ['Angular: 개발 도구의 호환 범위 (영어)','https://angular.dev/reference/versions'],
   ['Vue: 기존 HTML에 기능 더하기 (영어)','https://vuejs.org/guide/introduction.html']
  ],
  next:['react','vue','svelte']
 },
 htmx:{
  lead:'htmx는 서버가 보낸 웹 문서 조각으로 화면 일부를 바꾸는 도구입니다. 기록표에서 점수 한 줄만 바꾸려면 서버에 그 줄을 요청합니다.',
  fit:'이미 게임 기록표를 출력하는 서버가 있고 한 줄씩 고쳐 보여 주고 싶을 때 고릅니다. 저장 버튼에 바꿀 위치와 범위를 적어 두면 나머지 표는 그대로 남습니다.',
  risk:'마우스를 움직일 때마다 서버에 공의 위치를 묻는 게임은 답을 기다리는 동안 손을 따라가지 못합니다. 공은 브라우저가 움직이고 한 판이 끝난 뒤 기록만 서버로 보냅니다.',
  essay:[
   ['새 점수를 담은 행을 서버에서 받습니다','게임이 끝나자마자 새 기록이 표에 뜨게 하려면 먼저 서버에서 어떤 답이 오는지 살핍니다. htmx가 기대하는 답은 웹 문서의 구조를 적는 HTML입니다. 서버가 ‘저장 완료’라고만 알려 주면 새 점수를 어디에도 표시할 수 없습니다. 서버가 기록을 저장한 뒤 그 점수와 저장 버튼을 담은 **표 한 줄**을 만들어 보내도록 합니다.'],
   ['저장 버튼이 들어 있는 행을 찾습니다','표에서 한 행을 나타내는 HTML 이름이 `tr`입니다. 버튼에 `hx-target="closest tr"`을 적으면 버튼을 감싸는 가장 가까운 행이 교체 대상입니다. 여기에 `hx-swap="outerHTML"`을 더하면 행 자체를 갈아 끼웁니다. 새 행에 다음 저장 버튼도 함께 넣어야 같은 줄을 다시 고칠 수 있습니다.'],
   ['4판으로 옮기기 전에 저장 실패를 시험합니다','정식 출시된 최신판은 4.0.2입니다. 다만 설치 도구인 npm에서 판을 생략하면 기존 사용자를 위해 기본값으로 남겨 둔 2.0.11이 설치됩니다. 4판을 지정하는 명령은 `npm install htmx.org@4.0.2`입니다. 두 판은 저장에 실패했을 때 표를 다르게 처리합니다. 교체할 칸에 오류 문서가 통째로 들어오지 않는지 시험합니다.']
  ],
  prompt:'htmx 4.0.2에서 기록을 저장하면 서버가 저장 버튼까지 포함한 행을 HTML로 돌려주게 해 주십시오. 학생 이름 같은 입력값은 서버에서 HTML 이스케이프해 넣습니다. 누른 버튼에서 가장 가까운 행만 바꿉니다. 400번대와 500번대 응답은 표에 넣지 말고 실패 사실을 따로 알립니다. 같은 행에 연달아 저장한 뒤에도 다른 행이 남는지 확인해 주십시오.',
  refs:[
   ['htmx: 4.0.2 출시 태그 (영어)','https://github.com/bigskysoftware/htmx/releases/tag/v4.0.2'],
   ['htmx: 4판 정식 출시와 기본 설치판 (영어)','https://four.htmx.org/announcements/2026-08-28-htmx-4.0.0-is-released/'],
   ['htmx: 2판의 설치와 응답 처리 (영어)','https://htmx.org/docs/'],
   ['htmx: 4판의 응답과 속성 처리 (영어)','https://four.htmx.org/docs/'],
   ['htmx: 교체할 행 찾기 (영어)','https://htmx.org/attributes/hx-target/'],
   ['htmx: 화면을 교체하는 범위 (영어)','https://htmx.org/attributes/hx-swap/'],
   ['htmx: 서버에서 화면을 받기 좋은 경우 (영어)','https://htmx.org/essays/when-to-use-hypermedia/']
  ],
  next:['django','webui','react']
 },
 shadcn:{
  lead:'shadcn/ui는 버튼이나 대화 상자의 코드를 프로젝트에 복사해 주는 도구입니다. 다시 받을 때는 직접 고친 줄이 바뀌는지 먼저 봅니다.',
  fit:'퀴즈와 낱말 게임의 힌트 버튼을 같은 모양으로 맞출 때 고릅니다. 두 화면이 함께 쓰는 버튼 파일에서 모양을 정합니다.',
  risk:'부품 소스 코드를 직접 관리하지 않고 패키지 갱신만으로 유지하려 할 때는 번거롭습니다. 코드를 손대지 않을 화면이라면 npm으로 설치해 불러 쓰는 일반 UI 라이브러리를 고릅니다.',
  essay:[
   ['내가 고친 줄도 함께 관리합니다','버튼을 받아 모서리를 둥글게 고치면 그 모양은 내 프로젝트 파일에 남습니다. 새 예제에서 눈에 띄는 변경을 발견해도 파일 전체를 교체할 필요는 없습니다. `--dry-run`은 바뀔 파일을 살필 때, `--diff`는 그 안에서 가져올 줄을 고를 때 씁니다.'],
   ['같은 이름의 창도 바탕이 다릅니다','Dialog 문서에는 Base UI, React Aria, Radix UI 예제가 있습니다. 이미 쓰는 부품 파일에서 어떤 라이브러리를 불러오는지 먼저 찾습니다. 여기서는 **Radix UI**를 골랐을 때의 열기 버튼과 키보드 동작을 살펴봅니다.'],
   ['힌트를 닫아야 시험이 끝납니다','초점은 다음 키 입력을 받을 자리입니다. 학생이 키보드로 문제를 풀다가 힌트를 열었다면, 창 안에서 마지막 버튼까지 가 봅니다. 이번에는 거꾸로 이동해 봅니다. 창을 닫은 뒤 손을 마우스로 옮기지 않고도 다음 동작을 할 수 있어야 합니다.']
  ],
  prompt:'프로젝트에서 쓰는 대화 상자의 바탕 라이브러리를 알려 주십시오. Radix라면 힌트 창을 열어 둔 채 Tab을 눌러도 배경으로 넘어가지 않게 해 주십시오. 고친 파일을 덮어쓰기 전에 차이를 보여 주고, Esc로 닫은 뒤 초점이 돌아가는 곳을 확인해 주십시오.',
  refs:[
   ['shadcn/ui: 부품 코드를 받는 방식 (영어)','https://ui.shadcn.com/docs'],
   ['shadcn/ui: 부품 추가와 변경 내역 (영어)','https://ui.shadcn.com/docs/cli'],
   ['shadcn/ui: Radix 대화 상자 예제 (영어)','https://ui.shadcn.com/docs/components/radix/dialog'],
   ['Radix: 대화 상자의 키보드 동작 (영어)','https://www.radix-ui.com/primitives/docs/components/dialog'],
   ['Radix: 대화 상자 구현 (영어)','https://raw.githubusercontent.com/radix-ui/primitives/main/packages/react/dialog/src/dialog.tsx']
  ],
  next:['react','tailwind','webui'],
  howto:{
   steps:[
    ['바탕 확인','이미 쓰는 부품 파일에서 바탕이 Radix인지 확인하고 Dialog 문서에서 Radix UI를 고릅니다. 문서 아래 API Reference에 Radix UI 안내가 보입니다.'],
    ['기존 파일 대조','터미널에서 pnpm dlx shadcn@latest add dialog --dry-run을 실행합니다. 파일을 쓰기 전에 어떤 부분이 바뀔지 보입니다.'],
    ['열기 버튼 연결','새 부품이면 미리 보기 옵션을 빼고 실행합니다. 예제의 DialogTrigger에는 ‘힌트 보기’를, DialogTitle에는 ‘첫 단서’를 넣습니다. 버튼을 누르면 창에 제목이 뜹니다.']
   ],
   done:'키보드만으로 힌트 창을 열고 닫은 뒤 같은 버튼에서 다시 열 수 있으면 됩니다.',
   traps:[
    ['부품을 다시 받았더니 직접 바꾼 모서리 모양이 사라집니다','기존 파일을 덮어쓰는 옵션을 켰습니다.'],
    ['Tab을 누르자 힌트 창 뒤에 있는 답안 칸으로 커서가 갑니다','배경까지 조작할 수 있게 창을 열었습니다.'],
    ['Esc로 닫은 뒤 ‘힌트 보기’ 버튼에 초점이 돌아오지 않습니다','창을 연 버튼이 화면에서 사라졌습니다.']
   ]
  }
 },
 zustand:{
  lead:'Zustand는 여러 화면이 점수처럼 함께 쓸 값을 한곳에 보관하는 도구입니다. 게임과 점수판이 같은 저장소를 읽도록 연결합니다.',
  fit:'Phaser로 만든 게임 옆에 React로 점수판을 붙일 때 알맞습니다. 게임 화면을 가리지 않고도 밖에서 득점을 볼 수 있습니다.',
  risk:'발판 위치를 한 장면에서만 쓴다면 다른 화면에 알릴 필요가 없습니다. 발판의 움직임은 그 장면 안에서 관리합니다.',
  essay:[
   ['점수를 더하는 곳은 하나로 정합니다','게임과 점수판 양쪽에서 정답 점수를 더하면 한 문제를 두 번 셀 수 있습니다. `createStore`로 만든 저장소 하나를 두 곳에 건넵니다. Phaser가 `setState`로 점수를 바꾸면 React는 `useStore`로 그중 점수만 골라 읽습니다.'],
   ['소리를 낼 때는 전후 점수를 봅니다','값이 바뀔 때마다 할 일을 미리 등록하는 것을 구독이라고 합니다. 저장소 전체를 구독하면 남은 기회가 줄어도 알림이 옵니다. 득점 소리를 맡은 장면에서는 새 점수가 이전보다 클 때만 소리를 냅니다.']
  ],
  prompt:'Phaser와 React가 같은 Zustand 저장소를 쓰게 해 주십시오. 점수는 Phaser에서만 바꾸고 장면이 끝나면 소리 구독을 해제합니다. 다시 시작한 뒤 기회만 줄었을 때와 득점했을 때의 소리 횟수를 비교해 주십시오.',
  refs:[
   ['Zustand: 독립 저장소 만들기 (영어)','https://zustand.docs.pmnd.rs/reference/apis/create-store'],
   ['Zustand: React에서 값 읽기 (영어)','https://zustand.docs.pmnd.rs/reference/hooks/use-store'],
   ['Phaser: 장면 종료 신호 (영어)','https://docs.phaser.io/api-documentation/namespace/scenes-events'],
   ['Zustand: 중첩된 값 바꾸기 (영어)','https://zustand.docs.pmnd.rs/learn/guides/immutable-state-and-merging'],
   ['Zustand: 구독과 갱신 (영어)','https://raw.githubusercontent.com/pmndrs/zustand/main/README.md'],
   ['Zustand: 구독 해제 구현 (영어)','https://raw.githubusercontent.com/pmndrs/zustand/main/src/vanilla.ts']
  ],
  next:['phaser','react','scoring']
 },
 motion:{
  lead:'Motion과 GSAP은 웹 화면에 움직임을 붙이는 도구입니다. 카드가 사라지는 순간을 다룰지, 여러 동작의 순서를 짤지 먼저 정합니다.',
  fit:'React에서 문제 카드를 한 장씩 넘길 때는 Motion을 고릅니다. 막이 열리고 제목과 단서가 차례로 나타나는 연출에는 GSAP이 어울립니다.',
  risk:'버튼 색이나 투명도만 부드럽게 바꾸는 화면이라면 별도 라이브러리를 더할 필요가 없습니다. 퇴장 추적이나 순서 제어가 없다면 브라우저 기본 CSS transition으로 처리합니다.',
  essay:[
   ['사라질 카드에는 이름표가 필요합니다','Motion의 `AnimatePresence`는 자신이 감싼 카드 중 무엇이 빠졌는지 살핍니다. 문제마다 고유한 번호를 이름표로 쓰면 같은 자리에 다른 문제가 들어와도 둘을 구별합니다. 한 장씩 읽는 화면에서는 `mode="wait"`로 앞 카드가 나간 뒤 다음 카드를 보여 줍니다.'],
   ['이동을 줄여도 색은 바뀝니다','MotionConfig의 `reducedMotion`은 기본값이 `never`이므로 `user`로 바꿔야 기기 설정을 따릅니다. 이때 이동·배치 동작은 꺼져도 **투명도와 배경색 변화**는 남습니다. 이동 연출이 꺼진 상태에서도 정답을 읽을 수 있는지 확인합니다. GSAP은 `gsap.matchMedia()`로 기기의 동작 줄이기 조건을 따로 나눕니다.'],
   ['코드를 나눌 때는 허가문을 확인합니다','Motion의 공개 코드는 MIT 허가를 따릅니다. 코드 사본이나 상당 부분을 배포할 때는 저작권과 허가 고지를 함께 넣습니다. GSAP에는 별도의 무상 표준 허가가 있습니다. Webflow의 시각적 애니메이션 제작 기능과 경쟁하는 편집기를 만든다면 금지 용도 조항을 확인합니다. 그 조항에 해당하면 사전 서면 동의가 필요합니다.']
  ],
  prompt:'React 문제 카드에 Motion을 붙여 주십시오. AnimatePresence에 mode="wait"를 지정하고 문제 번호를 key로 써 카드 한 장씩 교체합니다. MotionConfig의 reducedMotion은 user로 두고, 카드가 겹치지 않는지와 동작 줄이기에서도 정답을 읽을 수 있는지 확인해 주십시오.',
  refs:[
   ['Motion: React에서 퇴장 동작 붙이기 (영어)','https://motion.dev/docs/react-animate-presence'],
   ['Motion: 기기의 동작 줄이기 설정 (영어)','https://motion.dev/docs/react-motion-config'],
   ['GSAP: Timeline으로 순서 조절하기 (영어)','https://gsap.com/docs/v3/GSAP/Timeline/'],
   ['GSAP: 기기 설정에 맞춰 동작 분기하기 (영어)','https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/'],
   ['MDN: CSS 전환 사용하기 (영어)','https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Transitions/Using'],
   ['Motion: MIT 허가문 (영어)','https://raw.githubusercontent.com/motiondivision/motion/main/LICENSE.md'],
   ['Webflow: GSAP 표준 사용 조건 (영어)','https://gsap.com/community/standard-license/']
  ],
  next:['motionpref','easing','react']
 },
 astro:{
  lead:'Astro는 글과 그림을 미리 웹 문서로 만드는 도구입니다. 실험 모형을 움직이는 코드는 학생이 그 모형까지 내려왔을 때 불러올 수 있습니다.',
  fit:'단원 해설이 길고 맨 아래에만 학생이 조작할 실험이 있을 때 잘 맞습니다. 설명만 읽고 나간 학생은 실험 코드를 내려받지 않아도 됩니다.',
  risk:'학생마다 자기 풀이가 담긴 페이지를 접속할 때 만들려면 정적 배포만으로는 부족합니다. 서버 어댑터를 추가해 그 페이지에 export const prerender = false를 넣거나, 여러 페이지가 요청마다 달라진다면 Next.js나 Nuxt를 고릅니다.',
  essay:[
   ['모형이 보이면 코드를 받습니다','달의 모양을 설명하는 글 아래에 날짜를 조절하는 모형을 둡니다. Astro는 글과 그림을 미리 만든 HTML에 담습니다. 모형처럼 따로 코드를 받아 움직이는 부분을 **섬**이라고 부릅니다. `client:visible`을 붙이면 학생이 스크롤을 내려 모형이 보일 때 코드를 받기 시작합니다. 학생이 실행 버튼을 누를 때까지 기다리지는 않습니다.'],
   ['글과 모형을 따로 시험합니다','브라우저 개발자 도구에서 Network 탭을 연 채로 단원에 들어갑니다. 첫 화면에 모형이 보이는 기기라면 바로 코드를 요청해도 정상입니다. 모형이 안 보이는 기기에서는 천천히 아래로 내려 봅니다. 모형이 나타날 때 요청이 뜨는지 보고 날짜를 바꿔 달의 모양도 확인합니다.'],
   ['예전 자료집은 Astro 판도 확인합니다','Astro 7의 새 Rust 컴파일러는 닫히지 않은 HTML 태그를 자동으로 고쳐 주지 않고 오류로 잡습니다. 예전 자료집을 옮긴 뒤에는 다시 빌드해 화면을 확인합니다. 외부 입력이 담긴 오류 객체를 문자열로 바꾸지 않고 템플릿에 넣을 때 HTML로 실행되던 보안 문제는 **7.4.14**에서 고쳤습니다.']
  ],
  prompt:'달의 모양을 설명하는 글과 그림은 정적 HTML로 만듭니다. 글 아래의 날짜 조절 모형은 React 같은 프레임워크 부품으로 만들어 client:visible로 불러오게 해 주십시오. 모형이 화면 밖에 있을 때와 안에 들어온 뒤의 코드 요청을 비교하고 날짜를 바꿔 시험해 주십시오.',
  refs:[
   ['Astro: 7.5.3 릴리스 (영어)','https://github.com/withastro/astro/releases/tag/astro%407.5.3'],
   ['Astro: 요청이 올 때 페이지 만들기 (영어)','https://docs.astro.build/en/guides/on-demand-rendering/'],
   ['Astro: 상호작용하는 섬 (영어)','https://docs.astro.build/en/concepts/islands/'],
   ['Astro: 화면 부품을 불러오는 시점 (영어)','https://docs.astro.build/en/guides/framework-components/'],
   ['Astro: 화면이 반응하지 않을 때 (영어)','https://docs.astro.build/en/guides/troubleshooting/'],
   ['Astro: client:only 설정 오류 (영어)','https://docs.astro.build/en/reference/errors/no-client-only-hint/'],
   ['Astro: 7판의 변화 (영어)','https://astro.build/blog/astro-7/'],
   ['Astro: 템플릿 출력 보안 수정 (영어)','https://github.com/withastro/astro/security/advisories/GHSA-r7x2-725f-h4m9']
  ],
  next:['nextjs','nuxt','sveltekit']
 },
 nextjs:{
  lead:'Next.js는 React 화면에 주소와 서버 기능을 붙이는 도구입니다. 정적 파일로 내보낸 퀴즈에서 답안을 제출받으려면 별도 서버가 필요합니다.',
  fit:'이미 만든 React 퀴즈를 단원별로 나누어 학생에게 보낼 때 씁니다. 공개할 문제를 미리 정해 두면 단원마다 바로 열 수 있는 페이지가 생깁니다.',
  risk:'로그인한 학생을 확인하거나 정답을 감춰야 한다면 채점을 어디서 할지 먼저 정합니다. Next.js 서버를 실행하거나 정적 문제 화면에서 별도 채점 서버로 답을 보냅니다.',
  howto:{
   steps:[
    ['공개할 단원을 고릅니다','주소에서 단원 이름만 바뀐다면 `generateStaticParams()`에 그 목록을 넣습니다. 목록 밖의 주소를 받지 않도록 `export const dynamicParams = false`로 정합니다.'],
    ['정적 파일을 만듭니다','`next.config.js`에 `output: \'export\'`를 지정하고 `next build`를 실행합니다. 출력 위치를 바꾸지 않았다면 `out` 폴더에 단원별 HTML이 생깁니다.'],
    ['문제 주소로 바로 들어갑니다','정적 웹 서버에서 `out`의 내용을 엽니다. 목록에서 고른 단원 주소를 새 탭에 붙여 넣고 그 자리에서 새로고침합니다.']
   ],
   done:'목록을 거치지 않고도 해당 단원의 첫 문제가 뜨고 그림까지 보입니다.',
   traps:[
    ['빌드할 때 ReferenceError: window is not defined가 뜹니다','첫 화면을 미리 그리다가 브라우저 창의 정보를 읽었습니다.'],
    ['특정 단원 주소에서만 404가 나옵니다','주소 목록에 그 단원이 빠졌을 수 있습니다.'],
    ['그림을 넣은 뒤 Export with Image Optimization API 오류가 납니다','그림을 요청할 때 크기를 바꿔 줄 서버가 없습니다.']
   ]
  },
  essay:[
   ['서버에서 그린 문제도 학생에게 갑니다','서버 컴포넌트는 서버 쪽에서 화면을 만드는 React 부품입니다. 정적 내보내기에서는 학생이 들어오기 전에 빌드하는 컴퓨터가 이 부품을 실행합니다. 결과는 첫 화면을 그릴 HTML과 페이지를 이동할 때 쓸 데이터에 담깁니다. **정답을 화면에서 숨기기만 하면** 학생에게 보낸 파일에 답이 남을 수 있습니다. 공개할 문제만 골라 보내고 정답은 채점하는 곳에 남겨 둡니다.'],
   ['문제를 받는 주소와 답을 내는 주소를 나눕니다','학생이 누구든 같은 문제를 본다면 문제 목록을 파일로 만들어 둘 수 있습니다. 특정 주소의 요청을 처리하는 함수를 Route Handler라고 합니다. 정적 내보내기는 이 함수에서 읽기 요청인 `GET`만 지원합니다. 함수가 있는 파일에 `export const dynamic = \'force-static\'`을 명시합니다. 답안을 보내는 `POST` 요청은 별도 서버에서 받습니다. 서버를 함께 운영할 때도 요청을 가로채는 Proxy만 믿지 말고, 교사용 집계 자료를 읽는 서버 코드에서 권한을 다시 확인합니다.'],
   ['예전 예제를 가져오면 설치된 판부터 봅니다','Next.js 16을 빌드하는 컴퓨터에는 Node.js 20.9.0 이상이 필요합니다. 2026년 12월 보안 공지에는 Server Actions가 여러 주소로 연쇄 이동(리디렉션)할 때 플랫폼 인증 정보가 노출될 수 있는 문제가 포함됐습니다. 수정판은 16 계열 **16.5.2**와 15 계열 15.5.31입니다. 15판의 보안 업데이트 기한은 2027년 1월 31일까지로 연장됐습니다.']
  ],
  prompt:'React 단원 퀴즈를 Next.js로 만듭니다. 공개할 주소를 미리 정하고 문제만 정적 파일로 내보내 주십시오. 정답은 채점 서버에만 둡니다. 학생이 받는 파일에 정답이 없는지, 단원 주소를 새로고침해도 같은 문제가 뜨는지 확인해 주십시오.',
  refs:[
   ['Next.js: 16.5.3 릴리스 (영어)','https://github.com/vercel/next.js/releases/tag/v16.5.3'],
   ['Next.js: App Router 정적 내보내기 (영어)','https://nextjs.org/docs/app/guides/static-exports'],
   ['Next.js: 12월 보안 수정 (영어)','https://nextjs.org/blog/december-2026-security-release'],
   ['Next.js: 지원 기간 (영어)','https://nextjs.org/support-policy'],
   ['Next.js: 브라우저에서만 부품 불러오기 (영어)','https://nextjs.org/docs/app/guides/lazy-loading'],
   ['Next.js: 동적 주소 목록 만들기 (영어)','https://nextjs.org/docs/app/api-reference/functions/generate-static-params'],
   ['Next.js: 내보낼 때 이미지 오류 (영어)','https://nextjs.org/docs/messages/export-image-api'],
   ['Next.js: 16판으로 옮기기 (영어)','https://nextjs.org/docs/app/guides/upgrading/version-16']
  ],
  next:['astro','nuxt','sveltekit']
 },
 nuxt:{
  lead:'Nuxt는 Vue로 만든 화면을 주소별로 엮어 주는 도구입니다. 게임 목록의 링크를 따라가며 각 게임의 안내 페이지를 미리 만들 수 있습니다.',
  fit:'게임 모음에서 학생에게 보충 문제 하나만 골라 보내고 싶을 때 씁니다. 규칙은 먼저 보여 주고 게임판은 학생의 브라우저에서 시작할 수 있습니다.',
  risk:'같은 앱에서 학생의 최신 기록을 조회하려면 정적 파일만 올려서는 안 됩니다. nuxt build로 만든 앱을 서버에서 실행하거나 기록을 조회할 서버를 따로 둡니다.',
  essay:[
   ['목차에 없는 보충 문제를 살핍니다','`npx nuxt generate`를 실행하면 Nuxt가 첫 페이지와 고정 주소에서 출발해 HTML에 담긴 링크를 따라갑니다. 교사가 주소만 적어 나눠 준 보충 문제는 이 과정에서 빠질 수 있습니다. 특히 주소 끝의 단원 이름에 따라 내용이 바뀌는 페이지라면 **목록에서 열 수 있는지** 살펴봅니다. 배포할 폴더는 `.output/public`입니다.'],
   ['게임판 때문에 안내 글까지 늦출 필요는 없습니다','게임 규칙은 페이지 안에 미리 적어 둡니다. 브라우저 창이 필요한 게임판만 `<ClientOnly>`로 감싸거나 화면에 붙은 뒤 `onMounted`에서 시작합니다. 앱 전체에 `ssr: false`를 켜면 안내문까지 JavaScript가 실행된 뒤에야 보입니다. 서버 배포라면 게임 경로에만 `routeRules`로 `ssr: false`를 줄 수 있습니다.'],
   ['옛 예제는 폴더와 지원 기한을 확인합니다','Nuxt 3은 **2026년 7월 31일**에 지원이 끝나 보안 수정도 받지 않습니다. 4판에서는 화면 코드를 기본으로 `app/`에 둡니다. 외부에 연 개발 서버에서 이전 빌드의 비공개 설정이 새던 문제는 `nuxt` 4.7.0에서 고쳤습니다. 그래도 개발 서버는 인증 없이 프로젝트 파일을 내주므로 수업 때는 배포 주소를 보냅니다.']
  ],
  prompt:'Nuxt로 게임 안내서를 만듭니다. 목록에서 연결되지 않은 보충 문제 주소는 prerender.routes에 넣어 주십시오. 게임판은 onMounted에서 시작합니다. 생성한 폴더에 보충 문제 파일이 있고 그 주소로 곧장 들어가도 첫 문제가 바뀌지 않는지 확인해 주십시오.',
  refs:[
   ['Nuxt: 4.7.1 릴리스 (영어)','https://github.com/nuxt/nuxt/releases/tag/v4.7.1'],
   ['Nuxt: 지원 일정 (영어)','https://nuxt.com/docs/4.x/community/roadmap'],
   ['Nuxt: 단원 링크와 정적 페이지 생성 (영어)','https://nuxt.com/docs/4.x/getting-started/prerendering'],
   ['Nuxt: 렌더링 방식과 서버 기능 (영어)','https://nuxt.com/docs/4.x/guide/concepts/rendering'],
   ['Nuxt: 첫 화면이 달라질 때 (영어)','https://nuxt.com/docs/4.x/guide/best-practices/hydration'],
   ['Nuxt: 개발 서버 보안 수정 (영어)','https://github.com/nuxt/nuxt/security/advisories/GHSA-h5xj-x893-p5f7'],
   ['Vue: 배포판의 경고 설정 (영어)','https://vuejs.org/api/compile-time-flags'],
   ['Nuxt: 4판의 기본 폴더 (영어)','https://nuxt.com/blog/v4']
  ],
  next:['astro','nextjs','sveltekit']
 },
 sveltekit:{
  lead:'SvelteKit은 Svelte 화면을 주소별로 묶어 배포하는 도구입니다. 공개 자료실과 교사 편집 화면을 함께 운영할지에 따라 배포 설정이 달라집니다.',
  fit:'모두 같은 자료를 읽는다면 문서 전체를 미리 만들 수 있습니다. 이때 배포할 곳에 맞게 결과물을 바꿔 주는 도구인 어댑터를 정적 사이트용으로 고릅니다.',
  risk:'접속한 교사에 따라 서버가 편집 화면을 만들어야 한다면 정적 어댑터만으로는 부족합니다. Node 서버를 쓴다면 adapter-node를 고르고 공개 자료만 미리 만듭니다.',
  essay:[
   ['자료를 전부 미리 만들 때는 공통 설정을 바꿉니다','SvelteKit 3의 배포 설정은 `vite.config.ts`에 있습니다. 여기에 `adapter-static`을 연결합니다. 모든 페이지에 적용할 공통 파일 `src/routes/+layout.js`에는 `export const prerender = true`를 적습니다. 출력 위치를 바꾸지 않았다면 `build` 폴더에 문서가 생깁니다.'],
   ['공개할 값과 코드에 넣을 값을 구분합니다','`src/env.ts`에 정의하는 설정값은 기본적으로 비공개입니다. 학생이 봐도 되는 자료 주소에만 `public: true`를 붙여 `$app/env/public`에서 읽습니다. `static: true`는 빌드 때 값을 코드에 고정해 넣을지 정하는 옵션이며, 공개 여부는 `public`으로 나눕니다. 교사 편집용 비밀키는 서버에서만 `$app/env/private`로 읽습니다. 서버 요청을 처리한다면 일부 요청의 출처 검사를 고친 `@sveltejs/kit` 3.4.1 이상인지도 살핍니다.']
  ],
  prompt:'SvelteKit 자료실의 공개 문서는 미리 만들고 교사 편집 요청은 Node 서버에서 처리해 주십시오. 비공개 설정은 서버 파일에서만 읽습니다. 공개 문서의 HTML에 제목이 들어 있고 학생에게 보내는 자료에 편집용 키가 없는지 확인해 주십시오.',
  refs:[
   ['SvelteKit: 3.6.0 릴리스 (영어)','https://github.com/sveltejs/kit/releases/tag/%40sveltejs%2Fkit%403.6.0'],
   ['SvelteKit: 정적 사이트 생성 (영어)','https://svelte.dev/docs/kit/adapter-static'],
   ['SvelteKit: Node 서버 배포 (영어)','https://svelte.dev/docs/kit/adapter-node'],
   ['SvelteKit: 환경 변수의 공개 범위 (영어)','https://svelte.dev/docs/kit/environment-variables'],
   ['SvelteKit: 서버 전용 모듈 (영어)','https://svelte.dev/docs/kit/server-only-modules'],
   ['SvelteKit: 3판에서 달라진 설정 위치 (영어)','https://svelte.dev/blog/sveltekit-3-is-here'],
   ['SvelteKit: 서버 요청 출처 검사 수정 (영어)','https://github.com/sveltejs/kit/security/advisories/GHSA-mqj6-p822-rq2j'],
   ['SvelteKit: 페이지 옵션 (영어)','https://svelte.dev/docs/kit/page-options']
  ],
  next:['astro','nextjs','nuxt']
 },
 vitest:{
  lead:'Vitest는 점수 계산처럼 코드에 담긴 규칙을 자동으로 시험하는 도구입니다. 가짜 시계를 쓰면 마감 직전에서 시간을 멈출 수 있습니다.',
  fit:'정답 보너스를 바꿀 때마다 오답 점수와 제한 시간까지 다시 확인할 때 씁니다. Vite로 만든 게임은 기존 설정을 함께 쓸 수 있습니다.',
  risk:'채점 규칙이 맞아도 학생별 화면이 어긋나거나 입력이 섞이는 문제는 남을 수 있습니다. 브라우저를 학생별로 나눠 보는 시험에는 Playwright를 씁니다.',
  essay:[
   ['정답표는 교사가 먼저 씁니다','기존 점수와 보너스를 적고 손으로 합계를 냅니다. 시험에서는 그 값을 게임의 채점 함수가 돌려준 값과 대조합니다. AI가 채점식을 시험 안에 그대로 베끼면 같은 계산 실수가 양쪽에 들어가도 알아채기 어렵습니다.'],
   ['마감 전후를 한 쌍으로 묶습니다','제출 시간을 1초로 정해 봅니다. 1초 뒤에만 확인하면 시작하자마자 제출을 막은 게임도 통과합니다. 가짜 시계를 쓰면 시험 중에 원하는 만큼만 시간을 보낼 수 있습니다. **마지막 1밀리초**를 남겼다가 따로 보내면 너무 이른 마감도 가려낼 수 있습니다.'],
   ['시험 설정을 어디에 둘지 정합니다','Vite는 게임을 실행하고 빌드하는 도구입니다. Vitest는 기본으로 그 설정을 읽으므로 같은 플러그인을 쓰는 게임이라면 시험 항목도 한 파일에 모을 수 있습니다. 별도 `vitest.config`를 두면 `vite.config`를 무시하므로 `mergeConfig`로 공통 설정을 합쳐 씁니다.']
  ],
  prompt:'실제 게임의 채점 함수를 불러와 정답과 오답을 따로 검사해 주십시오. 1초 뒤 제출을 막는 예제에서는 가짜 시계로 999밀리초를 보내고 다시 1밀리초를 보냅니다. 두 시점의 제출 가능 여부와 마감 횟수를 확인하고 매 시험 뒤 시계를 복원해 주십시오.',
  refs:[
   ['Vitest: 첫 함수 시험 (영어)','https://vitest.dev/guide/'],
   ['Vitest: Vite 설정과 우선순위 (영어)','https://vitest.dev/config/'],
   ['Vitest: 시간을 앞당겨 시험하기 (영어)','https://vitest.dev/guide/mocking/timers'],
   ['Vitest: 가짜 시계 명령 (영어)','https://vitest.dev/api/vi'],
   ['Vitest: 시험 뒤 시계 복원 (영어)','https://vitest.dev/guide/mocking/dates'],
   ['Vitest: 소수 비교 (영어)','https://vitest.dev/api/expect'],
   ['Playwright: 여러 사용자 시험 (영어)','https://playwright.dev/docs/browser-contexts']
  ],
  next:['vite','scoring','playcheck'],
  howto:{
   steps:[
    ['채점 예시 정하기','실제 게임의 채점 함수를 score.test.js로 불러옵니다. 기존 1점에 정답 보너스 2점을 더하는 규칙이라면 기대값은 3점입니다. 오답일 때의 기대값도 따로 적습니다.'],
    ['마감 직전에서 멈추기','vi.useFakeTimers()를 먼저 켜고 1초 뒤 마감하는 게임 함수를 실행합니다. vi.advanceTimersByTime(999) 뒤에는 아직 제출할 수 있어야 합니다.'],
    ['남은 시간 보내기','vi.advanceTimersByTime(1)로 마지막 1밀리초를 보냅니다. 마감 함수가 한 번 실행되고 제출이 막히는지 확인합니다.'],
    ['시계 돌려놓기','각 시험 뒤에 실행하는 afterEach에 vi.useRealTimers()를 넣습니다. 다음 시험에서는 실제 시각이 흐릅니다.'],
    ['한 번만 실행하기','Vitest가 설치된 프로젝트에서 `npx vitest run`을 실행합니다. 결과 목록에서 시험 파일 이름과 통과한 개수를 확인합니다.']
   ],
   done:'정답과 오답의 점수가 예상과 같고 제출 가능 여부가 마감선에서 한 번만 바뀝니다.',
   traps:[
    ['시각을 마감 뒤로 바꿔도 제출 버튼이 열려 있습니다','현재 시각만 옮겨 예약한 타이머가 실행되지 않았습니다.'],
    ['게임에서는 열리던 파일을 시험에서만 찾지 못합니다','시험 전용 설정에서 게임의 경로 설정을 빠뜨렸습니다.'],
    ['0.1점과 0.2점을 더했는데 0.3점과 다르다고 나옵니다','소수의 끝자리까지 정확한 일치를 요구했습니다.']
   ]
  }
 },
 playwright:{
  lead:'Playwright는 브라우저를 열어 학생이 누를 버튼과 바뀔 화면을 시험합니다. 두 학생을 구별하려면 쿠키와 저장 공간부터 나눕니다.',
  fit:'같은 방에서 한 명이 답을 냈을 때 옆 학생에게까지 제출 표시가 뜨는지 살핍니다. 교사 컴퓨터에서 두 역할을 동시에 맡길 수 있습니다.',
  risk:'시험용 브라우저를 설치할 공간과 권한이 필요합니다. 점수 계산만 확인할 때는 Vitest로 함수에 값을 넣어 봅니다.',
  essay:[
   ['탭 수보다 로그인 상태를 봅니다','학생 둘이 같은 방에 들어가도 누가 제출했는지는 따로 표시해야 합니다. 탭만 두 개 열면 같은 쿠키를 읽을 수 있습니다. Playwright에서 쿠키와 저장 공간을 따로 갖는 단위를 **브라우저 컨텍스트**라고 합니다. 컨텍스트를 나눴다면 한쪽이 입장할 때 다른 쪽이 그대로인지부터 봅니다.'],
   ['설치는 시험을 돌리는 곳에서 합니다','이 예제에서는 교사의 컴퓨터가 두 학생을 대신합니다. 학생 기기에 설치할 일은 없습니다. 시험용 브라우저는 설치하면 수백 MB를 차지하므로 쓸 종류만 고릅니다. Playwright를 갱신한 뒤에는 그 판에 맞는 브라우저도 준비됐는지 살핍니다.'],
   ['AI가 만든 계획에서 실패 조건부터 찾습니다','앱을 살펴 시험 계획을 문서로 만드는 Playwright의 planner가 짠 계획에서 두 학생의 기대 문구를 찾습니다. 첫째 학생이 답을 낸 뒤 둘째 학생에게도 ‘제출 완료’가 뜬다면 이 시험은 실패해야 합니다. 마지막에는 실패 건수 옆에 건너뛴 항목도 함께 읽습니다.']
  ],
  prompt:'한 시험 안에서 Playwright 브라우저 환경을 두 개 만들고 같은 방에 입장시켜 주십시오. 첫째 학생만 답을 내면 첫째 학생은 제출 완료, 둘째 학생은 미제출인지 toHaveText로 기다려 각각 확인합니다. 기대한 문구를 바꾸거나 실패한 시험을 건너뛰지 말고, 실행한 시험과 건너뛴 항목을 함께 보고해 주십시오.',
  refs:[
   ['Playwright: 브라우저 환경 분리 (영어)','https://playwright.dev/docs/browser-contexts'],
   ['Playwright: 브라우저 설치와 용량 (영어)','https://playwright.dev/docs/browsers'],
   ['Playwright: 실행 옵션 (영어)','https://playwright.dev/docs/test-cli'],
   ['Playwright: 버튼 찾기 (영어)','https://playwright.dev/docs/locators'],
   ['Playwright: 화면을 기다리는 검사 (영어)','https://playwright.dev/docs/test-assertions'],
   ['Playwright: 시험 작성 원칙 (영어)','https://playwright.dev/docs/best-practices'],
   ['Playwright: 시험 작성 에이전트 (영어)','https://playwright.dev/docs/test-agents'],
   ['Vitest: 함수 시험 예제 (영어)','https://vitest.dev/guide/']
  ],
  next:['playcheck','debug'],
  howto:{
   steps:[
    ['시험할 기기 준비','Playwright가 있는 교사용 프로젝트에서 npx playwright install chromium을 실행합니다. 터미널에서 브라우저 설치가 끝났는지 봅니다.'],
    ['두 학생 분리','한 시험에서 browser.newContext()를 두 번 호출하고 각 환경에 페이지를 하나씩 엽니다. 첫째 학생만 입장시켜 둘째 학생은 아직 입장 전인지 확인합니다.'],
    ['나란히 입장','둘째 학생도 같은 방에 들어가도록 시험을 작성합니다. chromium 구성이 있으면 `npx playwright test --project=chromium --headed`로 시험 화면을 띄웁니다. 두 화면에 각자의 이름이 남는지 봅니다.'],
    ['제출 결과 대조','첫째 학생만 답을 내고 각 화면의 상태 글자를 toHaveText로 검사합니다. 첫째 학생은 ‘제출 완료’, 둘째 학생은 ‘미제출’이어야 합니다.']
   ],
   done:'두 학생이 같은 방에 있고 실제로 제출한 학생에게만 완료 표시가 나오면 통과입니다.',
   traps:[
    ['제출 버튼을 누르는 줄에서 strict mode violation이 뜹니다','누를 대상이 하나로 좁혀지지 않았습니다.'],
    ['결과 글자가 잠시 뒤 뜨는데 시험은 먼저 실패합니다','시험이 응답을 기다리지 않고 판정을 내렸습니다.'],
    ['AI가 고친 뒤 실패는 사라졌지만 결과에 skipped가 남습니다','문제의 시험을 실행 목록에서 제외했습니다.']
   ]
  }
 },
 sentry:{
  lead:'Sentry는 앱에서 일어난 오류를 모아 같은 문제끼리 보여 주는 서비스입니다. 수업에 쓰기 전에는 외부로 보낼 기록의 범위부터 정합니다.',
  fit:'교사 기기에서는 보이지 않던 오류가 공개한 게임에서 되풀이될 때 씁니다. 교사가 가상 자료로 오류를 내고 전송 내용을 살펴볼 수 있어야 합니다.',
  risk:'학생 이름과 답안을 걸러 낼 수 없거나 외부 전송 허용 여부가 불분명하면 수집을 끕니다. 가상 답안으로 교사 기기에서 먼저 재현합니다.',
  essay:[
   ['오류 한 건에 따라붙는 기록을 봅니다','자바스크립트 SDK는 기본으로 IP 주소와 요청 쿼리 문자열을 보내므로 `dataCollection`에서 `userInfo`와 `urlQueryParams`를 `false`로 끕니다. 오류 문구에는 학생 답안 대신 ‘제출 실패’처럼 상황만 기록합니다. 이전 행동을 남기지 않으려면 `beforeBreadcrumb`에서 아무것도 반환하지 않습니다. 오류에 학생 정보가 의심되면 `beforeSend`에서 `null`을 반환해 전송을 막습니다.'],
   ['걸러 낼 오류와 보낼 오류를 짝지어 봅니다','가상 이름을 넣은 오류와 이름이 없는 비교용 오류를 하나씩 만듭니다. 둘 다 안 보이면 필터가 제대로 작동했는지 알 수 없습니다. 비교용 오류만 들어오는지 살피고, 화면 재생과 파일 첨부는 시험에서 뺍니다.'],
   ['계정을 만들 사람과 기록할 대상을 구분합니다','무료 관리 계정은 교사 한 명이 씁니다. 개인정보 처리방침은 만 16세 이상이라도 현지 성년에 이르지 않았으면 보호자 허락을 요구합니다. 학생이 Sentry에 로그인하지 않아도 게임에서 보낸 오류에는 학생 정보가 섞일 수 있습니다. 약관의 민감한 개인정보 제한과 학교의 외부 전송 기준을 따로 확인합니다.']
  ],
  prompt:'Sentry로 오류 수집을 시험할 때는 화면 재생과 첨부를 끄고 dataCollection에서 userInfo와 urlQueryParams를 false로 설정해 주십시오. 답안 원문을 오류 문구나 주소에 넣지 않고 행동 기록을 거르며, 학생 정보가 의심되면 beforeSend에서 오류 전체를 버립니다. 가상 이름이 든 오류와 비교용 오류의 전송 여부를 각각 보여 주십시오.',
  refs:[
   ['Sentry: Developer 무료 제공량 (영어)','https://sentry.io/pricing/'],
   ['Sentry: 서비스 이용약관 (영어)','https://sentry.io/terms/'],
   ['Sentry: 미성년자 이용 조건 (영어)','https://sentry.io/privacy/'],
   ['Sentry: 자바스크립트 수집 항목 (영어)','https://docs.sentry.io/platforms/javascript/data-management/data-collected/'],
   ['Sentry: 전송 전 오류 거르기 (영어)','https://docs.sentry.io/platforms/javascript/configuration/filtering/'],
   ['Sentry: 브라우저 수집 설정 (영어)','https://docs.sentry.io/platforms/javascript/configuration/options/'],
   ['Sentry: 사용량 집계 방식 (영어)','https://docs.sentry.io/pricing/quotas/'],
   ['Sentry: 오류 한도와 누락 기록 (영어)','https://docs.sentry.io/pricing/quotas/manage-event-stream-guide/']
  ],
  next:['debug','safecheck']
 },
 vite:{
  lead:'웹 게임을 고치는 즉시 화면에 보여 주고, 다 만들면 인터넷에 올릴 파일 묶음(dist)으로 정리하는 도구입니다. AI가 만든 웹 프로젝트에서 npm run dev가 여는 것이 대개 이 도구입니다.',
  fit:'TypeScript나 이미지, 소리 파일을 나눠 쓰는 웹 게임에 맞습니다. 학생 기기에는 완성된 파일만 전달되므로 아무것도 설치하지 않습니다.',
  risk:'비밀 키를 숨겨 주지는 않습니다. 화면 코드가 읽은 값은 배포 파일에 들어갑니다. HTML 파일 하나로 끝나는 활동이라면 Vite 없이 만들어도 됩니다.',
  howto:{
   steps:[
    ['Node.js 판부터 봅니다','node -v를 실행해 **20.19 이상**인 20판, 또는 22.12 이상인지 확인합니다.'],
    ['예제 폴더를 만들고 켭니다','npm create vite@latest my-game -- --template vanilla-ts로 만들고, 그 폴더에서 npm install과 npm run dev를 실행합니다.'],
    ['올릴 주소에 맞게 base를 적습니다','주소가 아이디.github.io/class-quiz/라면 vite.config.js의 base를 **/class-quiz/**로 둡니다. 도메인 바로 아래에 올리면 바꾸지 않습니다.'],
    ['올리기 전에 완성본을 열어 봅니다','npm run build로 dist를 만들고 npm run preview로 엽니다. 개발 화면과 달리 실제로 올라갈 파일을 보여 줍니다.']
   ],
   done:'preview가 알려 준 주소의 /class-quiz/에서 퀴즈를 끝까지 풀 수 있고, 개발자 도구에 404가 없습니다.',
   traps:[
    ['내 컴퓨터에서는 되던 게임이 GitHub Pages에 올리면 흰 화면만 나옵니다','파일을 한 단계 위 주소에서 찾고 있습니다.'],
    ['배포했더니 public에 넣은 그림만 나오지 않습니다','코드에 적은 그림 주소가 /로 시작합니다.'],
    ['틀린 글자를 넣은 TypeScript 코드인데도 빌드가 성공합니다','빌드 명령에 타입 검사가 빠져 있습니다.']
   ]
  },
  essay:[
   ['VITE_를 붙인 값은 공개되는 값입니다','.env 파일을 Git에서 빼도 화면 코드가 읽은 VITE_ 값은 배포한 JavaScript 안에 들어갑니다. 누구나 개발자 도구에서 볼 수 있습니다. AI가 VITE_OPENAI_API_KEY 같은 이름을 만들었다면 **비밀 키를 공개**하려는 것입니다. 이미 올렸다면 키를 지우고 새로 받은 다음, AI를 부르는 일은 서버로 옮깁니다. 서버를 둘 수 없으면 문제를 수업 전에 만들어 파일로 넣습니다.'],
   ['그림을 넣는 자리가 두 곳입니다','코드에서 **import한 그림**은 이름 뒤에 임의의 글자가 붙어 나옵니다. 그림을 바꾸면 이름도 바뀌므로 학생 브라우저가 옛 그림을 계속 쓰는 일이 줄어듭니다. public 폴더의 파일은 이름 그대로 복사됩니다. 이름이 고정돼야 할 때만 public을 쓰고, 코드에서는 import.meta.env.BASE_URL 뒤에 파일 이름을 붙입니다.'],
   ['설정에 적은 숫자는 글자로 읽힙니다','.env에 VITE_MAX_TRY=3을 적고 1을 더하면 4가 아니라 **31**이 됩니다. Number()로 바꾼 뒤 계산하고, 비어 있거나 숫자가 아니면 시작할 때 알려 달라고 합니다.'],
   ['오래된 학교 브라우저는 완성본으로 시험합니다','Vite 8이 기본으로 맞추는 브라우저는 Chrome과 Edge 111, Firefox 114, Safari 16.4 이상입니다. 개발 화면이 열렸다고 완성본도 열리는 것은 아니므로 **가장 오래된 학생 기기**에서 배포 주소를 엽니다. 대상을 낮춰도 그 브라우저에 아예 없는 기능까지 생기지는 않습니다.']
  ],
  prompt:'이 Vite 프로젝트를 GitHub Pages의 /class-quiz/ 아래에 올릴 수 있게 해 주십시오. 기존 플러그인은 그대로 두고 base만 맞춥니다. 그림과 효과음은 import한 주소를 쓰고, public의 파일은 import.meta.env.BASE_URL 뒤에 이름을 붙여 읽습니다. package.json의 build에 타입 검사가 없으면 tsc --noEmit을 먼저 실행하게 하십시오. VITE_로 시작하는 이름에 비밀 키가 있으면 멈추고 알려 주십시오. 빌드한 뒤 미리보기에서 404가 없는지 확인해 주십시오.',
  refs:[
   ['Vite: 8.4.5까지 바뀐 점 (영어)','https://github.com/vitejs/vite/blob/main/packages/vite/CHANGELOG.md'],
   ['Vite: 시작하기 (영어)','https://vite.dev/guide/'],
   ['Vite: GitHub Pages 등에 올리기 (영어)','https://vite.dev/guide/static-deploy.html'],
   ['Vite: 하위 주소와 완성본 만들기 (영어)','https://vite.dev/guide/build.html'],
   ['Vite: 공개되는 환경 변수 (영어)','https://vite.dev/guide/env-and-mode.html'],
   ['Vite: import한 그림과 public 폴더 (영어)','https://vite.dev/guide/assets.html'],
   ['Vite: TypeScript는 변환만 합니다 (영어)','https://vite.dev/guide/features.html'],
   ['Vite: 기본으로 맞추는 브라우저 (영어)','https://vite.dev/config/build-options.html'],
   ['OpenAI: 노출된 키 다루기 (영어)','https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety']
  ],
  next:['typescript','githubpages','react']
 },
 typescript:{
  lead:'TypeScript는 JavaScript 코드에서 값의 종류와 쓰임이 맞는지 실행 전에 검사하는 언어입니다. 서버가 보낸 점수는 받을 때 따로 확인합니다.',
  fit:'게임판과 결과표가 같은 기록에서 점수를 읽을 때 씁니다. AI가 기록의 항목 이름을 바꾸면 예전 이름으로 읽는 곳을 실행 전에 찾을 수 있습니다.',
  risk:'서버에서 숫자 대신 글자를 보내도 타입 검사만으로는 알아낼 수 없습니다. 앱에서 실제로 받은 값의 종류를 확인한 뒤 합계에 더합니다.',
  howto:{
   steps:[
    ['설치된 판을 봅니다','개발 컴퓨터의 프로젝트에 TypeScript가 없다면 `npm install -D typescript`로 설치합니다. `npx tsc --version`으로 이 프로젝트에서 쓰는 판을 확인합니다.'],
    ['꺼 둔 검사를 찾습니다','`tsconfig.json`의 `compilerOptions`에서 `strict`가 `false`로 꺼져 있지 않은지 봅니다. `noImplicitAny`와 `strictNullChecks`만 따로 꺼 두지는 않았는지도 확인합니다.'],
    ['결과 파일 없이 검사합니다','설정 파일이 있는 폴더에서 `npx tsc --noEmit`을 실행합니다. 다음 단계에서 새로 생긴 오류를 구별할 수 있도록 지금 나온 결과를 남깁니다.'],
    ['오타를 잡는지 시험합니다','연습용 복사본에서 점수를 읽는 `record.score`를 `record.scroe`로 바꿔 검사합니다. 잘못 쓴 줄을 찾으면 원래대로 되돌립니다.']
   ],
   done:'점수 항목을 잘못 쓴 줄에서 새 오류가 생기고 이름을 바로잡으면 그 오류가 사라집니다.',
   traps:[
    ['함수 입력 옆에 implicitly has an \'any\' type이 뜹니다','어떤 종류의 값을 받는지 검사기가 알아내지 못했습니다.'],
    ['기록을 찾은 줄 다음에 possibly \'undefined\'가 나옵니다','조건에 맞는 기록이 없을 수도 있습니다.'],
    ['항목 이름에 does not exist on type이 뜹니다','선언된 기록에 없는 항목을 읽었습니다.']
   ]
  },
  essay:[
   ['처음 하는 학생과 0점인 학생을 구별합니다','처음 접속한 학생의 기록을 검색하면 결과가 없을 수 있습니다. `strict`에 들어 있는 `strictNullChecks`는 이 가능성을 확인하기 전에 점수를 읽는 코드를 찾아냅니다. 여기서 **점수 자체를 조건으로 쓰면** 문제가 남습니다. `if (score)`는 숫자 0도 빈 문자열도 거짓으로 봅니다. 기록이 있는지 먼저 살피고, 그 안에서 점수가 숫자인지 검사해야 0점도 결과표에 남습니다.'],
   ['빨간 줄이 사라진 이유를 봅니다','TypeScript 6.0부터 엄격한 검사 묶음인 `strict`는 기본으로 켜집니다. 여기에는 입력값의 종류를 알아낼 수 없을 때 오류를 내는 `noImplicitAny`가 들어 있습니다. AI가 입력값에 `any`를 직접 적으면 이 오류가 사라지고 엉뚱한 항목을 읽는 코드도 통과할 수 있습니다. 수정 전후에 점수의 타입이 어떻게 달라졌는지 살핍니다.'],
   ['7판에서도 검사 명령은 같습니다','TypeScript 7부터 Go로 다시 만든 네이티브 컴파일러를 정식으로 배포합니다. 프로젝트에서 실행하는 명령은 여전히 `tsc`입니다. 학생의 브라우저에는 타입 표기를 걷어 낸 JavaScript가 갑니다. 7.1에서 따로 발표한 실험용 WebAssembly 패키지는 **검사기 자체를 브라우저에서 실행**하려는 경우에 씁니다.']
  ],
  prompt:'점수 기록의 타입과 strict 설정을 유지하고 any로 오류를 덮지 마십시오. 서버 점수는 unknown으로 받아 숫자일 때만 더합니다. 기록이 없을 때, 숫자 0일 때, 글자 0일 때의 표시를 각각 확인하고 npx tsc --noEmit 결과를 알려 주십시오.',
  refs:[
   ['Microsoft: TypeScript 7.1.2 릴리스 (영어)','https://github.com/microsoft/TypeScript/releases/tag/v7.1.2'],
   ['Microsoft: 7판 네이티브 컴파일러 (영어)','https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/'],
   ['Microsoft: 7.1판 발표와 설치 (영어)','https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/'],
   ['TypeScript: strict의 기본값 (영어)','https://www.typescriptlang.org/tsconfig/strict.html'],
   ['TypeScript: 검색 결과가 없을 때 (영어)','https://www.typescriptlang.org/tsconfig/strictNullChecks.html'],
   ['TypeScript: any와 타입 단언 (영어)','https://www.typescriptlang.org/docs/handbook/2/everyday-types.html'],
   ['TypeScript: 조건으로 값의 종류 좁히기 (영어)','https://www.typescriptlang.org/docs/handbook/2/narrowing.html'],
   ['TypeScript: 컴파일러 명령 (영어)','https://www.typescriptlang.org/docs/handbook/compiler-options.html']
  ],
  next:['vite','rust','webui']
 },
 rust:{
  lead:'Rust는 소유권 규칙으로 메모리를 관리하는 프로그래밍 언어입니다. 웹용으로 바꾼 Rust 코드는 학생 기기에 Rust를 설치하지 않아도 실행됩니다.',
  fit:'낱말을 세는 Rust 함수가 있다면 웹어셈블리(WebAssembly)로 변환해 웹 자료실에서도 불러 쓸 수 있습니다. 설치형 앱을 만드는 Tauri에서는 화면의 버튼을 눌렀을 때 Rust 함수로 명령을 보낼 수 있습니다.',
  risk:'웹용 Rust 코드로 학생 컴퓨터의 파일 경로를 직접 읽으려 하면 막힙니다. 학생이 파일을 고르면 브라우저가 글을 읽고 Rust 함수에 내용을 넘기도록 만듭니다.',
  essay:[
   ['개발 도구는 제작할 컴퓨터에 설치합니다','제작자는 Rust로 만든 계산 기능을 브라우저에서 실행할 수 있는 형식인 웹어셈블리(WebAssembly)로 바꿉니다. 웹에 올릴 때는 이 파일과 JavaScript를 함께 준비합니다. Windows에서 Tauri 앱을 만들 때는 Rust 외에 Microsoft C++ Build Tools와 웹 화면을 띄우는 WebView2도 필요합니다.'],
   ['첫 빌드는 수업 전에 마칩니다','Apple Silicon Mac 한 대의 측정 사례에서 Rust 안정판 도구 한 벌은 **1.5 GB**였고, 실제 용량은 설치 구성에 따라 달라집니다. 프로젝트마다 빌드 결과가 작업 공간의 `target` 폴더에 쌓여 공간을 더 차지합니다. Tauri 앱을 처음 실행할 때는 필요한 패키지를 내려받고 빌드하느라 몇 분이 걸릴 수 있습니다. 제작용 컴퓨터에서 앱 창이 열리는 것까지 수업 전에 확인합니다.']
  ],
  prompt:'학생이 고른 글을 브라우저에서 읽고, 그 문자열을 웹어셈블리로 변환한 Rust 함수에 전달해 주십시오. 파일 경로는 보내지 않습니다. 낱말 수를 미리 아는 글로 시험하고 파일 선택을 취소하면 이전 결과를 유지합니다.',
  refs:[
   ['Rust: Rust 1.100.1 발표 (영어)','https://blog.rust-lang.org/2026/11/27/Rust-1.100.1/'],
   ['MDN: Rust를 웹어셈블리로 변환하기 (영어)','https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Rust_to_Wasm'],
   ['Rust: 웹 빌드에서 쓸 수 없는 표준 기능 (영어)','https://doc.rust-lang.org/rustc/platform-support/wasm32-unknown-unknown.html'],
   ['Tauri: 웹 화면에서 Rust 함수 부르기 (영어)','https://v2.tauri.app/develop/calling-rust/'],
   ['Tauri: 데스크톱 앱 첫 실행 (영어)','https://v2.tauri.app/develop/'],
   ['Free Mac: Apple Silicon Mac의 Rust 설치 용량 실측 (영어)','https://free-mac.online/blog/rust-cargo-taking-up-space-mac/'],
   ['MDN: 브라우저에서 파일 읽기 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/File_API'],
   ['Tauri: Windows 개발 준비 (영어)','https://v2.tauri.app/start/prerequisites/']
  ],
  next:['vite','typescript','webui']
 }
}

export const extras = {
 webui:{
  kind:'concept',
  depth:'A',
  quick:{scene:'공을 피하다 낱말로 답하는 게임',decide:'게임판과 답안지가 키를 받을 차례',myth:'투명한 그림도 클릭을 가로막습니다'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'시작 화면에서 기다린 이유를 찾습니다',
   intro:'웹페이지의 상태를 나타내는 세 지표와 Google의 권장값입니다.',
   cols:['지표','권장값','시작 화면에서 살필 곳'],
   rows:[
    ['LCP','2.5초 이내','화면에서 큰 비중을 차지하는 그림이나 글이 언제 보입니까?'],
    ['INP','200밀리초 이하','버튼을 누른 뒤 화면에 반응이 보이기까지 얼마나 걸립니까?'],
    ['CLS','0.1 이하','그림이 뒤늦게 뜨면서 누르려던 버튼이 밀립니까?']
   ]
  },
  trapsDetail:[
   {
    cause:'투명한 점수판이 그 아래 공보다 먼저 입력을 받습니다.',
    fix:'배경에는 `pointer-events: none`을 적용합니다. 그 안에 버튼이 있으면 버튼에는 `pointer-events: auto`를 지정합니다.',
    verify:'같은 공을 점수판 안팎에서 누르고 설정 버튼도 눌러 봅니다.'
   },
   {
    cause:'키 누름(`keydown`)에서 바로 채점하면 Mac용 Chrome의 한글 입력에서 Enter 한 번에 이벤트가 두 번 기록돼 중복 채점될 수 있습니다. 키 누름과 양식 제출 양쪽에서 채점해도 점수가 두 번 오릅니다.',
    fix:'키 누름에서 채점하는 코드를 빼고 양식의 `submit`에서만 채점합니다(기본 새로 고침은 막습니다). 글자를 조합하는 동안(`isComposing` 또는 `keyCode === 229`)에는 게임 단축키도 건너뜁니다.',
    verify:'받침이 있는 한글(‘바람’)과 영문으로 각각 답하고 Enter를 누릅니다. 마지막 받침이 남고 제출 버튼으로 냈을 때와 마찬가지로 한 번만 채점되는지 확인합니다.'
   },
   {
    cause:'입력칸의 키 신호가 창 전체에 걸어 둔 이동 코드에도 닿습니다.',
    fix:'입력칸에 초점이 있거나 설정 창이 열려 있으면 게임의 키 처리를 건너뜁니다.',
    verify:'답안에서 방향키로 커서를 옮길 때 캐릭터가 멈춰 있고, 게임판으로 돌아가면 다시 움직이는지 확인합니다.'
   }
  ]
 },
 responsive:{
  kind:'concept',
  depth:'A',
  quick:{scene:'휴대폰 아래에 놓인 제출 버튼',decide:'주소창을 펼친 높이와 누름 영역',myth:'100dvh여도 자판이 버튼을 가릴 수 있습니다'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'버튼을 누를 수 있는 넓이를 비교합니다',
   intro:'웹에서는 CSS 픽셀을 씁니다. 앱 지침의 pt와 dp는 각 플랫폼에서 크기를 재는 단위입니다.',
   cols:['적용 대상','누름 영역','기준의 뜻'],
   rows:[
    ['웹 AA','24×24 CSS 픽셀 이상','간격 등의 예외가 있는 최소 기준입니다.'],
    ['웹 AAA','44×44 CSS 픽셀 이상','예외를 따로 둔 강화 기준입니다.'],
    ['iPhone·iPad','44×44pt 이상','Apple이 일반 버튼에 권하는 크기입니다.'],
    ['Android 앱','48×48dp 이상','Android에서 손가락으로 누르는 영역의 권장 크기입니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'높이가 100vh로 고정된 판은 주소창이 펼쳐졌을 때 보이는 곳보다 클 수 있습니다.',
    fix:'판의 높이를 100dvh에 맞추고 내용이 넘칠 때는 스크롤을 허용합니다.',
    verify:'주소창이 보이는 상태에서 새로 열어 제출 버튼이 온전히 보이는지 확인합니다.'
   },
   {
    cause:'배경을 가장자리까지 채우면서 조작 막대도 같은 위치에 뒀습니다.',
    fix:'아래쪽 안여백을 기본 여백과 env(safe-area-inset-bottom) 중 큰 값으로 정합니다.',
    verify:'세로와 가로에서 홈 표시줄을 건드리지 않고 다음 문제로 넘어갑니다.'
   },
   {
    cause:'브라우저가 페이지의 user-scalable=no나 maximum-scale=1 설정을 따르는 경우 확대가 막힙니다.',
    fix:'확대 금지와 최대 배율 제한을 빼고 긴 규칙은 아래로 넘겨 읽게 합니다.',
    verify:'같은 기기에서 다시 확대하고 마지막 줄과 닫기 버튼까지 찾아봅니다.'
   }
  ]
 },
 motionpref:{
  kind:'concept',
  depth:'A',
  quick:{scene:'공이 날아가는 길을 관찰하는 수업',decide:'배경은 멈추고 공은 직접 재생',myth:'짧은 섬광도 따로 살펴야 합니다'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'자동으로 시작하는 것마다 멈출 방법을 정합니다',
   intro:'아래 예문과 순위표는 문제 옆에 나오며, 움직임이나 갱신을 멈춰도 문제를 풀 수 있습니다.',
   cols:['대상','조건','학생이 쓸 수단'],
   rows:[
    ['흐르는 예문','5초 초과','흐름을 멈추거나 예문을 숨깁니다.'],
    ['순위표','시간 기준 없음','갱신을 멈추거나 숨기거나 갱신 간격을 고릅니다.'],
    ['해설 소리','3초 초과','소리를 멈추거나 기기와 별도로 음량을 조절합니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'CSS에만 동작 줄이기를 적용하면 자바스크립트로 그리는 배경에는 그 조건이 없습니다.',
    fix:'그림을 그리는 코드도 matchMedia로 같은 설정을 읽게 하고 배경을 흔드는 부분만 건너뜁니다.',
    verify:'동작 줄이기를 켠 채 재생했을 때 공만 움직이는지 봅니다.'
   },
   {
    cause:'게임을 열 때 한 번만 설정을 읽었습니다.',
    fix:'`matchMedia`의 결과가 바뀌면 `change`가 발생합니다. 이때 게임이 장식을 계속 움직일지 다시 정하게 합니다.',
    verify:'게임을 닫지 않고 설정을 바꾼 뒤 정답을 한 번 더 맞혀 봅니다.'
   },
   {
    cause:'그림의 재생만 멈추고 해설은 따로 재생하고 있습니다.',
    fix:'해설도 시연과 함께 멈추게 하거나 별도 정지 버튼을 제공합니다.',
    verify:'기기 음량을 바꾸지 않고 시연 정지나 별도 버튼으로 해설 소리가 멈추는지 확인합니다.'
   }
  ]
 },
 tailwind:{
  kind:'tool',
  depth:'A',
  quick:{pick:'점수판과 메뉴에 공통 색을 쓸 때',avoid:'학교 브라우저가 4판 기준보다 낮을 때',device:'Safari 16.4·Chrome 111 이상'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'4.3.5',
    released:'2026-11-06',
    src:'https://github.com/tailwindlabs/tailwindcss/releases/tag/v4.3.5'
   }
  },
  panel:{
   title:'AI가 건넨 파일에서 찾을 단서',
   intro:'기존 3판을 유지할지 4판으로 옮길지 정하고 해당 열을 읽습니다.',
   cols:['확인할 곳','3판의 흔적','4판에서 쓸 방법'],
   rows:[
    ['CSS 첫머리','@tailwind base 등 세 줄','`@import "tailwindcss";`로 불러옵니다.'],
    ['사용자 색','tailwind.config.js에만 정의','`@theme`으로 옮기거나 `@config`로 연결합니다.'],
    ['PostCSS','tailwindcss를 플러그인으로 사용','PostCSS를 계속 쓴다면 `@tailwindcss/postcss`를 씁니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'4판은 예전의 tailwind.config.js를 자동으로 읽지 않습니다.',
    fix:'새 색은 CSS의 @theme에 옮깁니다. 기존 파일을 계속 쓴다면 @config로 실제 경로를 지정하고 지원하는 옵션인지 확인합니다.',
    verify:'같은 색 이름을 쓴 점수판과 설정 버튼 양쪽이 바뀌는지 봅니다.'
   },
   {
    cause:'실행 중에 색 이름을 이어 붙이면 빌드할 때 완성된 클래스 이름을 찾지 못합니다.',
    fix:'정답에는 text-green-600, 오답에는 text-red-600을 통째로 적고 둘 중 하나를 고릅니다.',
    verify:'다시 빌드한 뒤 일부러 틀리고 이어서 맞혀 두 색을 모두 확인합니다.'
   },
   {
    cause:'`sm:`을 붙이면 좁은 화면에서만 적용된다고 생각했습니다.',
    fix:'기본값을 text-center로 쓰고 넓어지면 sm:text-left로 바꿉니다.',
    verify:'기본 40rem 경계 아래에서 가운데로, 경계부터 왼쪽으로 붙는지 봅니다.'
   },
   {
    cause:'기본 스타일인 Preflight가 브라우저의 기본 바깥 여백을 없앱니다.',
    fix:'제목과 설명 사이에 필요한 여백을 직접 지정합니다.',
    verify:'점수판과 설명 창을 각각 열어 문단 사이가 벌어졌는지 봅니다.'
   }
  ]
 },
 react:{
  kind:'tool',
  depth:'A',
  quick:{pick:'점수판과 창이 여러 개인 게임',avoid:'버튼 두세 개뿐인 한 장짜리 앱',device:'만드는 PC에 Node.js가 필요'},
  meta:{
   checked:'2026-12-22',
   version:{value:'19.3.1',released:'2026-10-14',src:'https://github.com/react/react/releases/tag/v19.3.1'}
  },
  trapsDetail:[
   {
    cause:'개발 화면의 **StrictMode**가 시작과 정리를 한 번 더 실행했는데, 정리할 때 첫 게임을 없애지 않았습니다.',
    fix:'게임을 만든 자리의 정리 함수에서 게임, 반복 실행, 입력 이벤트를 모두 치웁니다.',
    verify:'화면을 세 번 드나들며 캔버스가 들어가면 하나, 나가면 0개인지 봅니다.'
   },
   {
    cause:'요청 두 개가 **보낸 순서와 다르게** 끝나 옛 답이 새 답을 덮었습니다.',
    fix:'요청마다 ignore 표시를 두고, 정리될 때 켭니다. 켜진 요청은 성공, 실패, 불러오는 중 표시를 모두 무시합니다.',
    verify:'개발자 도구에서 속도를 Slow 3G로 낮추고 1, 2, 3번을 빠르게 눌러 3번만 남는지 확인합니다.'
   },
   {
    cause:'매 순간 바뀌는 좌표를 **useState**에 넣어 점수판까지 함께 다시 그립니다.',
    fix:'좌표는 ref나 게임 객체에서 바꾸고, 점수가 바뀐 순간에만 상태를 고칩니다.',
    verify:'Profiler로 이동만 할 때와 점수를 얻을 때 점수판이 그려지는 횟수를 비교합니다.'
   }
  ],
  clinic:{
   title:'게임과 화면을 함께 부탁할 때',
   mode:'request',
   cases:[
    {
     label:'게임과 점수판',
     bad:'React로 캔버스 슈팅 게임이랑 점수판을 같이 만들어 주십시오.',
     bugs:['화면을 나갔다 오면 게임이 **두 개 돌아** 총알이 두 발씩 나갑니다.','좌표를 상태에 넣으면 움직일 때마다 점수판까지 다시 그립니다.'],
     good:'빈 div에 캔버스를 붙이고 좌표는 게임 객체에서 바꿔 주십시오. 점수와 목숨만 상태로 보냅니다. 정리할 때 반복 실행과 입력 이벤트를 멈추고 캔버스를 없앱니다.',
     verify:['나갔다 다시 들어와 한 번 눌러 한 발만 나갑니다.','이동만 할 때 점수판이 다시 그려지지 않습니다.'],
     whyTitle:'만든 자리에서 치웁니다',
     whyBody:'React가 모르는 캔버스와 반복 실행은 화면이 바뀌어도 저절로 없어지지 않습니다. **만든 코드 바로 옆**에 없애는 코드를 두면 빠뜨렸는지 한눈에 보입니다.'
    },
    {
     label:'문제 불러오기',
     bad:'스테이지를 바꾸면 문제를 불러오고 음소거 버튼도 붙여 주십시오.',
     bugs:['빠르게 넘기면 먼저 고른 문제가 **나중에 덮어씁니다**.','음소거를 누를 때마다 게임이 처음부터 시작될 수 있습니다.'],
     good:'스테이지 번호가 바뀔 때 문제를 불러오고, 이미 지나간 요청의 결과는 모두 무시해 주십시오. 게임을 만드는 코드와 소리를 바꾸는 코드는 따로 두십시오.',
     verify:['느린 연결에서 1, 2, 3번을 빠르게 눌러 3번 문제만 나옵니다.','게임 도중 음소거를 켜고 꺼도 점수가 그대로입니다.'],
     whyTitle:'지켜보는 값이 재시작을 정합니다',
     whyBody:'React는 코드가 읽는 값이 바뀌면 그 코드를 **정리하고 다시 실행**합니다. 게임을 만드는 코드가 무엇을 읽고 있는지 보면 언제 다시 시작되는지 알 수 있습니다.'
    }
   ]
  }
 },
 vue:{
  kind:'tool',
  depth:'B',
  quick:{pick:'기존 HTML에 점수판을 더할 때',avoid:'게임 속 모든 변화를 추적할 때',device:'기존 페이지에서 빌드 없이 시작 가능'},
  meta:{
   checked:'2026-12-22',
   version:{value:'3.5.48',released:'2026-12-18',src:'https://github.com/vuejs/core/releases'}
  },
  panel:{
   title:'점수판에서 무엇이 달라지는지 고릅니다',
   cols:['담을 값','Vue에서 쓸 방법','변경을 알리는 동작'],
   rows:[
    ['점수 하나','ref','새 숫자를 `score.value`에 적습니다.'],
    ['점수와 기회','reactive','묶음 안에서 `state.score`처럼 해당 값을 바꿉니다.'],
    ['게임 엔진','shallowRef','게임 자체를 교체할 때 바깥의 `.value`를 바꿉니다.']
   ]
  },
  traps:[
   {
    symptom:'게임 점수는 올랐는데 기록판은 첫 점수에 멈춰 있습니다',
    cause:'reactive로 묶은 기록에서 숫자만 꺼내 별도 변수에 복사하면 원래 기록과의 연결이 끊깁니다.',
    fix:'점수판에서 기록의 score 속성을 직접 읽게 합니다. 점수 하나만 다룬다면 ref에 담습니다.',
    verify:'서로 다른 점수를 연달아 얻고 게임 기록과 표시가 매번 같은지 봅니다.'
   },
   {
    symptom:'게임을 통째로 새로 열 때만 점수가 바뀝니다',
    cause:'shallowRef에 담은 게임은 그대로이고 그 안의 점수만 바뀌었습니다.',
    fix:'게임에서 점수를 알릴 때마다 별도의 score.value를 갱신합니다.',
    verify:'게임을 다시 시작하지 않고 같은 판에서 점수를 올려 봅니다.'
   },
   {
    symptom:'기록판을 닫아도 새 기록을 불러오는 타이머가 계속 돕니다',
    cause:'`v-show`로 숨기면 부품이 남아 있으므로 Vue가 `onUnmounted`를 부르지 않습니다.',
    fix:'닫을 때 부품을 없애려면 `v-if`로 바꿉니다. `v-show`로 숨기기만 한다면 닫는 동작에서 타이머를 끄고, 부품을 제거할 때 남은 연결도 정리합니다.',
    verify:'기록판을 닫으면 타이머가 멎고 다시 열면 한 번씩만 갱신되는지 봅니다.'
   }
  ]
 },
 svelte:{
  kind:'tool',
  depth:'B',
  quick:{pick:'시간에 맞춰 제출을 막는 퀴즈',avoid:'파일 변환 없이 HTML만 고칠 때',device:'Chrome 96·Safari 15.2 이상'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'5.63.0',
    released:'2026-12-20',
    src:'https://github.com/sveltejs/svelte/releases/tag/svelte%405.63.0'
   }
  },
  panel:{
   title:'타이머가 다루는 세 가지 값',
   cols:['값','룬','누가 바꾸는지'],
   rows:[
    ['제한 시간','$props()','문제를 내는 쪽이 정해 건넵니다.'],
    ['남은 시간','$state','타이머가 직접 숫자를 줄입니다.'],
    ['제출 가능 여부','$derived','남은 시간에서 계산합니다.']
   ]
  },
  traps:[
   {
    symptom:'시간 제한을 받는 부품에서 legacy_export_invalid가 뜹니다',
    cause:'룬을 쓰는 파일에서 바깥 값을 받으려고 옛 문법인 export let을 붙였습니다.',
    fix:'그 부품에서 받는 값은 $props()에서 꺼내고 내부에서 바꿀 값만 $state에 둡니다.',
    verify:'오류가 사라지고 문제마다 지정한 제한 시간이 처음에 보이는지 확인합니다.'
   },
   {
    symptom:'제출 버튼을 붙인 뒤 legacy_reactive_statement_invalid가 나옵니다',
    cause:'룬을 쓰는 부품에 옛 계산 문법인 $:가 남았습니다.',
    fix:'남은 시간이 있는지를 계산하는 식이라면 $derived로 옮깁니다.',
    verify:'시간이 남았을 때는 제출할 수 있고 다 지나면 버튼이 잠기는지 봅니다.'
   },
   {
    symptom:'다시 시작했더니 이전 타이머까지 돌아갑니다',
    cause:'`onMount`에 비동기 함수(`async`)를 넘기면 정리 함수 대신 Promise가 반환돼 부품을 없앨 때 정리 함수가 실행되지 않습니다.',
    fix:'`onMount`에서 `async`를 빼고, 만든 타이머를 `clearInterval`로 끄는 함수를 바로 돌려줍니다.',
    verify:'첫 문제를 닫으면 시간 기록이 멎고 다음 문제부터는 새 타이머만 움직이는지 봅니다.'
   }
  ]
 },
 angular:{
  kind:'tool',
  depth:'C',
  quick:{pick:'출제와 미리보기를 오가는 문제은행',avoid:'점수만 표시하는 한 화면',device:'Node.js 22.22.3·24.15.0·26+'},
  meta:{
   checked:'2026-12-22',
   version:{value:'22.3.4',released:'2026-12-17',src:'https://github.com/angular/angular/releases/tag/v22.3.4'}
  },
  scope:'여러 화면에 걸쳐 입력 검사와 이동 규칙을 관리하는 문제은행을 만들 때 살펴봅니다.',
  traps:[
   {
    symptom:'게임 미리보기를 닫은 뒤 콘솔에 NG0911이 뜹니다',
    cause:'뒤늦게 끝난 작업이 이미 사라진 화면을 고치려고 했을 수 있습니다.',
    fix:'`destroyRef.destroyed`가 참이면 미리보기가 이미 닫혔으므로 불러온 결과를 화면에 쓰지 않습니다.',
    verify:'불러오는 중에 미리보기를 닫아도 같은 오류가 없고 다시 연 화면에는 새 문제만 보이는지 확인합니다.'
   }
  ]
 },
 htmx:{
  kind:'tool',
  depth:'B',
  quick:{pick:'서버가 기록표 한 줄을 만들 때',avoid:'마우스를 따라 공을 움직일 때',device:'기록을 갱신하려면 서버 연결 필요'},
  meta:{
   checked:'2026-12-22',
   version:{value:'4.0.2',released:'2026-11-18',src:'https://github.com/bigskysoftware/htmx/releases/tag/v4.0.2'}
  },
  panel:{
   title:'서버의 답에 따라 원래 행이 남는지 살핍니다',
   intro:'별도 설정을 하지 않았을 때의 동작입니다. 숫자는 서버가 처리 결과를 알리는 상태 코드입니다.',
   cols:['서버 응답','2판 기본 동작','4판 기본 동작'],
   rows:[
    ['204','행을 그대로 둡니다.','응답을 무시하고 기존 행을 남깁니다.'],
    ['400','잘못된 요청에 대한 답을 표에 넣지 않습니다.','응답 본문을 지정한 자리에 넣습니다.'],
    ['500','서버 오류가 나도 원래 행은 남습니다.','오류 문서가 기록을 대신할 수 있습니다.']
   ]
  },
  traps:[
   {
    symptom:'기록은 저장됐는데 표에 예전 점수가 그대로 보입니다',
    cause:'응답 상태가 204이면 기본 설정에서 응답 본문을 무시하고 화면을 바꾸지 않습니다.',
    fix:'표시까지 바꾸려면 서버가 저장한 점수를 담은 행을 정상 응답 본문으로 돌려주게 합니다.',
    verify:'응답 본문에 새 점수가 있는지 보고 그 줄만 바뀌는지 확인합니다.'
   },
   {
    symptom:'4판으로 바꾸니 기록 한 줄이 통째로 오류 안내로 바뀝니다',
    cause:'4판은 기본 상태에서 서버 오류 응답도 지정한 곳에 넣습니다.',
    fix:'4판의 `htmx.config.noSwap`에 `[204, 304, \'4xx\', \'5xx\']`를 지정해 기존 행을 지킵니다. 실패 안내는 표 밖에 표시합니다.',
    verify:'시험용 서버에서 500 응답을 보내 원래 점수가 남고 실패 안내가 따로 보이는지 확인합니다.'
   },
   {
    symptom:'점수는 바뀌는데 줄 전체에 붙인 표시가 그대로입니다',
    cause:'기본값인 innerHTML은 2판과 4판 모두 행 안쪽만 바꿉니다. 행 자체에 붙은 강조 표시는 그대로 남습니다.',
    fix:'서버에서 표시와 저장 버튼까지 포함한 행 전체를 받습니다. 버튼에는 hx-target="closest tr"과 hx-swap="outerHTML"을 함께 적습니다.',
    verify:'같은 행을 연달아 바꿔도 점수와 강조 표시가 함께 바뀌고 옆줄은 그대로인지 확인합니다.'
   }
  ]
 },
 shadcn:{
  kind:'tool',
  depth:'A',
  quick:{pick:'부품 파일을 직접 다듬을 때',avoid:'패키지 갱신만으로 관리할 때',device:'Tab으로 창 안팎의 이동 확인'},
  meta:{checked:'2026-12-22'},
  trapsDetail:[
   {
    cause:'기존 파일을 바꾸는 `--overwrite` 옵션은 기본으로 꺼져 있습니다. 부품을 추가할 때 이 옵션을 켰는지 살핍니다.',
    fix:'이전 파일에서 바꾼 부분을 복구하고 다음부터는 --diff로 차이를 먼저 봅니다.',
    verify:'다시 받은 파일과 비교해 모서리를 정한 줄이 남았는지 살핍니다.'
   },
   {
    cause:'배경을 잠그는 모달 방식에서 벗어나면 키보드 초점도 창 밖으로 나갈 수 있습니다.',
    fix:'Radix의 Dialog에서 modal을 끈 설정을 찾아 되돌립니다.',
    verify:'Tab과 Shift + Tab으로 양방향을 돌며 창 안에서만 이동하는지 봅니다.'
   },
   {
    cause:'창이 열린 동안 버튼을 없애면 닫을 때 초점을 받을 대상이 사라집니다.',
    fix:'버튼을 DialogTrigger에 연결하고 창이 떠 있는 동안에도 화면에 남겨 둡니다.',
    verify:'Esc를 누른 다음 마우스 없이 Enter로 같은 창을 다시 엽니다.'
   }
  ],
  clinic:{
   title:'힌트 창을 고쳐 달라고 할 때',
   mode:'request',
   cases:[
    {
     label:'파일 갱신',
     bad:'버튼을 새것으로 바꿔 주십시오.',
     bugs:['수업용으로 고친 부분도 사라질 수 있습니다.'],
     good:'기존 파일을 덮어쓰지 말고 버튼 파일의 차이를 먼저 보여 준 뒤 모서리 모양은 남겨 주십시오.',
     verify:['차이 화면에서 모서리 설정 줄이 유지됐는지 확인하고 실제 버튼 모양을 봅니다.'],
     whyTitle:'수정한 줄을 먼저 찾습니다',
     whyBody:'모든 버튼에 적용한 모양은 부품 파일에 들어 있습니다.'
    },
    {
     label:'키보드 이동',
     bad:'힌트 창을 띄워 주십시오.',
     bugs:['창을 닫은 뒤 다음 키 입력을 받을 곳이 빠졌습니다.'],
     good:'Radix 대화 상자를 쓰고 Esc로 닫으면 힌트 버튼에 초점을 돌려주십시오.',
     verify:['Tab으로 버튼을 찾아 Enter로 열고 Esc로 닫은 뒤 다시 Enter를 누릅니다.'],
     whyTitle:'닫은 다음까지 살핍니다',
     whyBody:'학생이 다음에 누르는 키가 어느 버튼에 닿는지까지 정해야 합니다.'
    }
   ]
  }
 },
 zustand:{
  kind:'tool',
  depth:'B',
  quick:{pick:'게임 밖에도 점수판을 둘 때',avoid:'한 장면 안에서만 쓰는 값',device:'재시작 뒤 득점 소리 횟수 확인'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'점수가 바뀔 때 각 역할이 할 일',
   intro:'역할마다 읽고 쓸 값을 나누고 득점과 기회 감소를 따로 시험합니다.',
   cols:['맡은 곳','읽거나 바꾸는 값','확인할 장면'],
   rows:[
    ['Phaser','현재 점수를 읽어 득점분을 더합니다.','정답 하나에 점수가 한 번만 오릅니다.'],
    ['React','선택 함수로 점수 항목만 골라 읽습니다.','기회만 줄 때 점수판이 다시 그려지지 않습니다.'],
    ['효과음','이전 점수와 새 점수를 비교합니다.','기회만 줄거나 감점할 때 득점 소리가 나지 않습니다.']
   ]
  },
  traps:[
   {
    symptom:'다시 시작할 때마다 득점 소리가 겹쳐 들립니다',
    cause:'장면을 다시 시작해도 이전에 등록한 함수가 남을 수 있습니다. 새로 등록한 함수와 함께 같은 득점에 반응해 소리가 겹칩니다.',
    fix:'구독을 시작할 때 `subscribe`가 돌려준 해제 함수를 보관합니다. 장면 종료 신호인 `shutdown`이 오면 그 함수를 한 번 호출합니다.',
    verify:'장면을 거듭 열고 한 번 득점합니다. 소리를 내는 함수가 한 번만 실행되는지 셉니다.'
   },
   {
    symptom:'점수를 고치자 같은 선수의 남은 기회가 사라집니다',
    cause:'Zustand는 맨 바깥 항목만 합칩니다. 선수 안에 점수만 새로 넣으면 나머지 항목이 빠집니다.',
    fix:'기존 선수 정보를 먼저 복사한 다음 그 안의 점수만 바꿉니다.',
    verify:'득점 전후의 선수 정보를 펼쳐 남은 기회가 그대로인지 대조합니다.'
   }
  ]
 },
 motion:{
  kind:'tool',
  depth:'B',
  quick:{pick:'카드 교체나 순서가 있는 연출',avoid:'색·투명도만 바꾸는 단순 전환',device:'동작 줄이기를 켜고 전환 확인'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'수업 중 멈출 자리가 다릅니다',
   intro:'문제 교체와 무대 연출에 각각 필요한 조작을 짚어 봅니다.',
   cols:['조작','선택할 기능','교사가 누를 버튼'],
   rows:[
    ['한 장씩 넘기기','`AnimatePresence`에 `mode="wait"`를 주고 카드 한 장씩 넣습니다.','‘다음’을 누르면 앞 카드가 사라진 뒤 새 카드가 뜹니다.'],
    ['해설하며 멈추기','GSAP의 Timeline에 커튼과 글자 동작을 묶습니다.','‘일시 정지’로 두 동작을 함께 멈춥니다.'],
    ['도입부 다시 보기','같은 Timeline에서 restart를 부릅니다.','‘처음부터’로 막이 열리는 장면을 다시 봅니다.']
   ]
  },
  traps:[
   {
    symptom:'정답을 누르자 카드가 퇴장 동작 없이 사라집니다',
    cause:'카드를 감싼 AnimatePresence까지 함께 없애면 남은 동작을 마칠 수 없습니다.',
    fix:'감싸는 부품은 화면에 두고 그 안의 카드에만 표시 조건과 exit를 붙입니다.',
    verify:'정답을 눌러 카드가 끝까지 흐려진 뒤 사라지는지 봅니다.'
   },
   {
    symptom:'순서를 바꾸면 엉뚱한 카드가 사라집니다',
    cause:'목록에서 몇 번째인지로 카드를 구별하면 순서를 바꿀 때 같은 번호가 다른 카드를 가리킵니다.',
    fix:'AnimatePresence가 직접 감싸는 카드마다 `key`를 지정합니다. 순서를 섞어도 바뀌지 않는 문제 번호를 씁니다.',
    verify:'순서를 섞은 뒤 문제 하나를 지워 선택한 제목과 사라지는 카드가 일치하는지 봅니다.'
   }
  ]
 },
 astro:{
  kind:'tool',
  depth:'B',
  quick:{pick:'해설 사이에 조작할 모형이 있을 때',avoid:'개인별 풀이를 정적 파일로만 제공할 때',device:'실험까지 내려가서 조작 확인'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'7.5.3',
    released:'2026-12-21',
    src:'https://github.com/withastro/astro/releases/tag/astro%407.5.3'
   }
  },
  panel:{
   title:'어느 부분부터 움직여야 합니까?',
   cols:['수업 자료','부품에 붙일 설정','학생이 접속하면'],
   rows:[
    ['단원 해설','정적 HTML','실험 코드를 기다리지 않고 읽습니다.'],
    ['첫 문제','`client:load`','페이지가 열리면서 문제를 조작할 코드도 받기 시작합니다.'],
    ['글 아래 모형','`client:visible`','모형이 화면 안에 들어오면 코드를 요청합니다.']
   ]
  },
  traps:[
   {
    symptom:'React로 만든 퀴즈에서 답을 눌러도 표시가 바뀌지 않습니다',
    cause:'부품에 `client:`로 시작하는 설정이 없으면 모양만 보이고 클릭을 처리할 코드는 빠집니다.',
    fix:'첫 화면의 퀴즈 부품에 `client:load`를 붙입니다.',
    verify:'새로고침하고 다른 답을 골라 선택 표시가 옮겨 가는지 봅니다.'
   },
   {
    symptom:'빌드 도중 NoClientOnlyHint가 나옵니다',
    cause:'브라우저에서만 그리도록 `client:only`를 붙였지만 어떤 도구로 만든 부품인지 적지 않았습니다.',
    fix:'React 부품이면 `client:only="react"`라고 도구 이름까지 적습니다.',
    verify:'다시 빌드한 뒤 오류가 사라지고 브라우저에 퀴즈가 보이는지 확인합니다.'
   }
  ]
 },
 nextjs:{
  kind:'tool',
  depth:'A',
  quick:{pick:'React 퀴즈에 단원별 주소를 붙일 때',avoid:'정적 파일만으로 답안을 받으려 할 때',device:'단원 주소를 새 탭에서 바로 열기'},
  meta:{
   checked:'2026-12-22',
   version:{value:'16.5.3',released:'2026-12-17',src:'https://github.com/vercel/next.js/releases/tag/v16.5.3'}
  },
  panel:{
   title:'정적 내보내기에서 지원하지 않는 기능',
   intro:'Next.js에서 페이지를 구성하는 방식 중 App Router를 기준으로 정리했습니다. 주소 규칙은 배포할 웹 서버에서도 따로 설정할 수 있는지 봅니다.',
   cols:['확인할 곳','내보낼 수 없는 설정이나 기능','수업 전에 할 일'],
   rows:[
    ['단원 주소','`dynamicParams: true` 또는 `generateStaticParams()`가 없는 동적 주소','공개할 단원 이름을 빌드 전에 정합니다.'],
    ['학생 확인','요청 내용에 의존하는 Route Handler와 쿠키 읽기','로그인 판별을 서버로 옮깁니다.'],
    ['주소 규칙','주소 재작성과 리디렉션, 응답 헤더 지정, 요청을 가로채는 Proxy','호스팅에서 필요한 규칙을 지원하는지 살핍니다.'],
    ['자료 수정','배포 후 일부 페이지만 다시 만드는 ISR과 초안 보기 기능인 Draft Mode','문제를 고치면 다시 빌드합니다.'],
    ['그림 변환','기본 이미지 로더를 쓰는 자동 최적화','원본을 보낼지 별도 로더를 쓸지 정합니다.'],
    ['제출과 이동','서버 함수를 호출하는 Server Actions와 이동 경로를 가로채는 Intercepting Routes','제출 서버를 정하고 문제 주소를 직접 열어 봅니다.'],
    ['캐시와 미리받기','Cache Components와 Partial Prefetching','`cacheComponents`와 `partialPrefetching`을 끕니다.']
   ]
  },
  clinic:{
   title:'빌드와 실행을 나눠 요청합니다',
   cases:[
    {
     label:'정적 문제집',
     bad:'퀴즈 전체를 정적 사이트로 만들어 주십시오.',
     bugs:['문제는 떠도 **답안을 받을 곳**이 없습니다.'],
     good:'공개한 문제만 정적 파일로 만들고 제출은 별도 채점 서버로 보냅니다. 정답은 내려보내지 않습니다.',
     verify:['전송한 파일에 정답이 없는지 봅니다.','틀린 답을 보내 채점 결과를 확인합니다.'],
     whyTitle:'왜 틀린 답도 보냅니까?',
     whyBody:'문제를 열어 보는 것만으로는 제출한 값이 서버까지 갔는지 알 수 없습니다.'
    },
    {
     label:'게임 엔진',
     bad:'게임 화면에 use client를 붙여 주십시오.',
     bugs:['엔진을 불러오자마자 `window`를 읽으면 화면을 그리기 전부터 빌드가 멈춥니다.'],
     good:'엔진을 쓰는 부품을 클라이언트 부품 안에서 next/dynamic으로 불러옵니다. 그 부품에만 ssr: false를 지정해 주십시오.',
     verify:['정적 빌드를 끝까지 실행합니다.','브라우저에서 게임판이 뜨는지 봅니다.'],
     whyTitle:'왜 엔진을 따로 불러옵니까?',
     whyBody:'창 크기를 읽는 내 코드보다 엔진이 먼저 실행되면서 창을 찾을 수 있습니다.'
    }
   ],
   mode:'request'
  },
  trapsDetail:[
   {
    cause:'`use client`를 붙인 부품도 빌드할 때 HTML로 미리 그립니다. 이때는 창을 뜻하는 `window`가 없습니다.',
    fix:'창 높이를 읽는 부분은 화면이 뜬 뒤 실행하는 `useEffect` 안으로 옮깁니다. 불러오자마자 `window`를 쓰는 엔진은 클라이언트 부품 안에서 `next/dynamic`의 `ssr: false`로 불러옵니다.',
    verify:'빌드가 끝난 다음 학교 기기에서 게임판 높이가 창에 맞는지 봅니다.'
   },
   {
    cause:'목록 밖의 주소를 막아 두면 빌드 때 빠진 단원을 나중에 요청해도 만들지 않습니다.',
    fix:'`out`에 파일이 없으면 단원을 목록에 넣고 다시 빌드합니다. 파일이 있다면 웹 서버가 그 주소를 어느 파일에 연결하는지 살핍니다.',
    verify:'추가한 단원은 열리고 목록에 없는 단원은 여전히 열리지 않는지 봅니다.'
   },
   {
    cause:'`next/image`의 기본 설정은 학생이 그림을 요청하는 순간에 서버에서 그림을 변환합니다.',
    fix:'원본을 그대로 보내려면 `next.config.js`의 `images` 안에 `unoptimized: true`를 넣습니다.',
    verify:'다시 내보낸 뒤 단원 페이지에서 그림이 빠짐없이 뜨는지 확인합니다.'
   }
  ]
 },
 nuxt:{
  kind:'tool',
  depth:'B',
  quick:{pick:'Vue 게임 목록을 안내서로 만들 때',avoid:'정적 폴더에 기록 서버까지 담으려 할 때',device:'목록을 건너뛰고 게임 주소로 접속'},
  meta:{
   checked:'2026-12-22',
   version:{value:'4.7.1',released:'2026-11-30',src:'https://github.com/nuxt/nuxt/releases/tag/v4.7.1'}
  },
  panel:{
   title:'게임 모음에서 미리 만들 범위',
   cols:['자료','Nuxt가 준비하는 시점','교사가 확인할 결과'],
   rows:[
    ['목차에 연결한 글','생성 명령이 링크를 따라갈 때','게임별 안내 문서가 폴더에 생깁니다.'],
    ['목차에 없는 단원','`prerender.routes`에 주소를 적고 생성할 때','단원 주소를 바로 열어도 본문이 보입니다.'],
    ['개인별 기록','학생이 기록을 요청할 때','서버에서 보낸 최신 기록인지 봅니다.']
   ]
  },
  traps:[
   {
    symptom:'배포 폴더에서 보충 문제의 HTML만 보이지 않습니다',
    cause:'주소 끝에 단원 이름이 들어가는 페이지라면 목록에서 해당 단원으로 이어지는 링크가 빠졌을 수 있습니다.',
    fix:'목록에 링크를 넣거나 `nuxt.config.ts`의 `prerender.routes`에 해당 주소를 적습니다.',
    verify:'다시 생성한 폴더에서 파일을 찾고 새 탭에서 보충 문제 주소를 엽니다.'
   },
   {
    symptom:'개발 중 콘솔에 hydration mismatch 경고가 뜹니다',
    cause:'미리 만든 화면과 브라우저가 처음 그린 화면이 다릅니다. 첫 문제를 양쪽에서 따로 추첨했는지 살핍니다.',
    fix:'추첨이 원인이면 `useState`에 첫 문제 번호를 담아 같은 값을 쓰게 합니다.',
    verify:'개발 중 콘솔 경고가 사라지는지 봅니다. 배포판에서는 상세 경고가 기본으로 꺼져 있으므로 열린 직후 첫 문제가 다른 문제로 바뀌지 않고 답을 누를 수 있는지 확인합니다.'
   }
  ]
 },
 sveltekit:{
  kind:'tool',
  depth:'C',
  quick:{pick:'Svelte로 여러 자료를 한데 묶을 때',avoid:'개인별 화면까지 전부 미리 만들 때',device:'페이지 소스에서 자료 제목 찾기'},
  scope:'이미 Svelte로 만든 화면을 자료실과 편집 페이지로 나눌 때 살핍니다.',
  meta:{
   checked:'2026-12-22',
   version:{
    value:'3.6.0',
    released:'2026-12-22',
    src:'https://github.com/sveltejs/kit/releases/tag/%40sveltejs%2Fkit%403.6.0'
   }
  },
  traps:[
   {
    symptom:'생성한 HTML을 열어 보니 본문 자리가 비었습니다',
    cause:'`export const ssr = false`로 서버에서 그리는 과정을 끄면 미리 만들어도 빈 틀만 남습니다.',
    fix:'안내 글의 `+page.js`나 상위 `+layout.js`에서 `export const ssr = false`를 제거합니다.',
    verify:'다시 빌드한 HTML에서 자료 제목과 본문 첫 문장을 검색합니다.'
   },
   {
    symptom:'빌드 중 서버 전용 파일을 가리키며 Cannot import가 나옵니다',
    cause:'브라우저가 실행하는 코드에서 서버 전용 모듈을 불러왔습니다.',
    fix:'비밀키를 읽는 작업은 서버 파일에 두고 학생에게 보여 줄 결과만 돌려줍니다.',
    verify:'빌드가 끝나면 브라우저가 받은 자료에 편집용 값이 섞이지 않았는지 봅니다.'
   }
  ]
 },
 vitest:{
  kind:'tool',
  depth:'A',
  quick:{pick:'점수와 마감 기준을 따로 시험할 때',avoid:'두 학생의 입장 화면을 대조할 때',device:'교사 컴퓨터에서 채점 함수 시험'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'마감 직전과 정각의 제출 상태',
   intro:'제한 시간이 1초일 때 두 시점의 기대값을 미리 정합니다.',
   cols:['경과 시간','제출 가능 여부','마감 함수 호출 횟수'],
   rows:[
    ['999밀리초','열림','0회'],
    ['1,000밀리초','닫힘','1회']
   ]
  },
  trapsDetail:[
   {
    cause:'가짜 시계에서 `vi.setSystemTime`으로 바꾼 것은 현재 시각입니다. 예약한 마감 함수는 아직 실행되지 않았습니다.',
    fix:'타이머로 마감한다면 advanceTimersByTime으로 남은 시간을 보냅니다.',
    verify:'마감 함수의 호출 횟수가 직전에는 0회, 정각에는 1회인지 봅니다.'
   },
   {
    cause:'별도로 만든 vitest.config가 우선하면 vite.config에 정한 경로 이름이 빠질 수 있습니다.',
    fix:'두 파일에 경로 설정이 있는지 봅니다. 시험 설정을 Vite 파일에 모으거나 mergeConfig로 합칩니다.',
    verify:'시험을 다시 실행해 같은 경로 별칭으로 채점 함수를 오류 없이 불러오는지 봅니다.'
   },
   {
    cause:'컴퓨터가 소수를 근삿값으로 저장해 끝자리에서 차이가 납니다.',
    fix:'근삿값을 허용하는 계산에만 toBeCloseTo를 씁니다. 정수 점수와 합격선 판정은 그대로 비교합니다.',
    verify:'허용할 차이를 넘는 값은 여전히 실패하는지 시험합니다.'
   }
  ]
 },
 playwright:{
  kind:'tool',
  depth:'A',
  quick:{pick:'여러 학생의 화면을 대조할 때',avoid:'점수 계산만 확인할 때',device:'시험용 컴퓨터에 수백 MB 확보'},
  meta:{checked:'2026-12-22'},
  trapsDetail:[
   {
    cause:'같은 조건에 맞는 버튼이 여럿이라 어느 것을 누를지 정할 수 없습니다.',
    fix:'답안 영역으로 범위를 좁힌 다음 역할과 이름으로 제출 버튼을 찾습니다.',
    verify:'같은 이름의 버튼을 다른 영역에 두어도 답안만 제출되는지 봅니다.'
   },
   {
    cause:'isVisible로 그 순간만 읽으면 응답이 오기 전에 판정할 수 있습니다.',
    fix:'`await expect(상태).toHaveText(기대 문구)`처럼 원하는 글자가 뜰 때까지 기다리도록 검사합니다.',
    verify:'기본 제한 시간 5초 안에서 응답을 늦추면 글자가 뜰 때 통과하고 잘못된 글자를 주면 제한 시간 뒤 실패해야 합니다.'
   },
   {
    cause:'실패한 시험을 고치는 AI인 healer가 앱의 기능에 문제가 있다고 판단하면 그 시험을 건너뛸 수 있습니다.',
    fix:'건너뛴 시험의 원인과 변경 내역을 읽고 해당 기능이나 시험을 고쳐 다시 포함합니다.',
    verify:'계획에 있던 두 학생의 제출 상태 검사가 실제로 실행되어 통과했는지 봅니다.'
   }
  ],
  clinic:{
   title:'두 창으로 무엇을 증명할지 정합니다',
   mode:'request',
   cases:[
    {
     label:'입장',
     bad:'두 학생으로 접속해 주십시오.',
     bugs:['한 환경에서 탭만 더 열면 로그인 정보가 섞일 수 있습니다.'],
     good:'각자 새 브라우저 환경을 만들고 한쪽만 로그인해 주십시오.',
     verify:['다른 쪽에 로그인 화면이 남아야 합니다.'],
     whyTitle:'둘째 학생은 잠시 기다립니다',
     whyBody:'두 사람이 모두 입장한 뒤에는 처음부터 정보가 섞였는지 가르기 어렵습니다.'
    },
    {
     label:'실패 처리',
     bad:'실패한 시험을 통과시켜 주십시오.',
     bugs:['실패한 항목을 빼고도 성공으로 볼 수 있습니다.'],
     good:'기대값을 바꾸거나 실패한 시험을 건너뛰지 말고, 실행한 시험과 건너뛴 시험을 구분해 보고해 주십시오.',
     verify:['처음 계획한 제출 상태 비교가 통과 목록에 있는지 읽습니다.'],
     whyTitle:'계획과 결과를 짝지어 봅니다',
     whyBody:'실행하지 않은 항목에서는 두 학생의 답안이 뒤섞여도 실패가 나오지 않습니다.'
    }
   ]
  }
 },
 sentry:{
  kind:'service',
  depth:'B',
  quick:{free:'Developer 월 오류 5,000건',over:'해당 항목의 추가 수집 중단',school:'교사만 관리하고 가상 답안으로 시험'},
  meta:{
   checked:'2026-12-22',
   notice:{kind:'age',text:'Sentry 약관은 만 16세 미만의 이용을 막고 민감한 개인정보 전송을 금지합니다.',src:'https://sentry.io/terms/'}
  },
  panel:{
   title:'같은 오류가 여러 번 들어오면',
   intro:'교사 한 명이 관리하고 학생 30명이 한 달 동안 쓴다고 가정합니다. 재생과 첨부는 켰을 때의 계산입니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['오류','월 5,000건','각자 10건씩이면 30 × 10 = 300건입니다.'],
    ['화면 재생','월 50건','한 명당 2건이면 30 × 2 = 60건입니다. 한도를 10건 초과합니다.'],
    ['첨부 파일','월 1 GB','각자 1 MB씩 한 번 보내면 30 × 1 MB = 30 MB입니다.'],
    ['관리 계정','1명','교사 한 명이 관리하고 학생은 계정을 만들지 않습니다.']
   ]
  },
  traps:[
   {
    symptom:'이름을 지웠는데 오류 상세 주소에 학생 번호가 보입니다',
    cause:'오류의 사용자 항목만 비워도 요청 주소의 경로는 남습니다.',
    fix:'수집을 멈추고 주소 경로에서 학생 번호를 뺍니다. 개인정보가 남은 오류는 전송 전에 버립니다.',
    verify:'가상 번호를 써서 다시 시험합니다. 전송할 주소와 본문 양쪽에서 그 번호가 빠졌는지 확인합니다.'
   },
   {
    symptom:'문제 목록은 한 줄인데 오류 사용량이 계속 늘어납니다',
    cause:'같은 문제로 묶여도 실행할 때마다 들어온 오류를 따로 셉니다.',
    fix:'반복되는 오류를 고치고 같은 동작을 다시 해 봅니다.',
    verify:'같은 동작을 반복해도 해당 오류의 접수 건수가 늘지 않는지 봅니다.'
   }
  ]
 },
 vite:{
  kind:'tool',
  depth:'A',
  quick:{pick:'파일을 나눠 만드는 웹 게임',avoid:'HTML 한 장으로 끝나는 활동',device:'만드는 PC에 Node.js 20.19 이상'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'8.4.5',
    released:'2026-12-21',
    src:'https://github.com/vitejs/vite/blob/main/packages/vite/CHANGELOG.md'
   }
  },
  trapsDetail:[
   {
    cause:'저장소 이름이 주소에 붙는데 **base**가 처음 값인 /로 남아 있습니다.',
    fix:'base를 /class-quiz/처럼 실제 주소에 맞추고 다시 빌드해 dist 전체를 올립니다.',
    verify:'배포한 주소의 Network에서 JavaScript를 /class-quiz/assets/ 아래에서 받는지 봅니다.'
   },
   {
    cause:'/hero.png는 **도메인 맨 위**를 가리킵니다. 코드 속 글자까지 Vite가 고쳐 주지는 않습니다.',
    fix:'그림을 src/assets로 옮겨 import하거나, import.meta.env.BASE_URL 뒤에 hero.png를 붙입니다.',
    verify:'배포한 주소에서 그림이 보이고 요청 주소에 /class-quiz/가 들어 있는지 확인합니다.'
   },
   {
    cause:'Vite는 TypeScript를 JavaScript로 **바꾸기만 하고** 틀린 타입은 검사하지 않습니다.',
    fix:'package.json의 build가 tsc로 시작하지 않으면 tsc --noEmit && vite build로 바꿉니다.',
    verify:'복사본에 const n: number = "오답"을 넣어 빌드가 멈추는지 본 뒤 지웁니다.'
   }
  ],
  panel:{
   title:'어디에 두면 어떻게 나갑니까',
   intro:'파일과 값을 두는 자리에 따라 학생에게 전달되는 모습이 달라집니다.',
   cols:['둔 곳','배포한 뒤','쓰는 방법'],
   rows:[
    ['src/assets','이름에 임의의 글자가 붙습니다. 작은 그림은 코드 안에 들어가기도 합니다','`import hero from "./assets/hero.png"`'],
    ['public','이름과 폴더가 **그대로** 복사됩니다','`import.meta.env.BASE_URL + "hero.png"`'],
    ['VITE_ 값','JavaScript 안에 **글자로 공개**됩니다','공개해도 되는 설정만 둡니다'],
    ['그 밖의 .env','화면 코드에서는 읽히지 않습니다','서버에서 쓸 값만 둡니다']
   ]
  }
 },
 typescript:{
  kind:'tool',
  depth:'A',
  quick:{pick:'여러 화면에서 같은 점수 기록을 읽을 때',avoid:'받은 값도 자동으로 검증된다고 여길 때',device:'변환된 JavaScript로 게임 실행'},
  meta:{
   checked:'2026-12-22',
   version:{value:'7.1.2',released:'2026-12-17',src:'https://github.com/microsoft/TypeScript/releases/tag/v7.1.2'}
  },
  clinic:{
   title:'AI가 고친 점수 코드를 읽는 법',
   cases:[
    {
     label:'기록 이름 맞추기',
     bad:'검사 오류가 나오지 않게 고쳐 주십시오.',
     bugs:['기록을 `any`로 바꾸면 없는 항목을 읽어도 통과할 수 있습니다.'],
     good:'기록의 타입을 유지하고 저장하는 쪽과 읽는 쪽의 점수 이름을 맞춰 주십시오.',
     verify:['수정한 줄에 `any`가 생기지 않았는지 봅니다.','일부러 틀린 항목 이름을 검사기가 찾아내는지 봅니다.'],
     whyTitle:'오타를 왜 다시 넣습니까?',
     whyBody:'수정 뒤에도 검사기가 점수 기록의 모양을 알고 있는지 확인할 수 있습니다.'
    },
    {
     label:'외부 점수 받기',
     bad:'받은 점수를 숫자로 취급합니다.',
     bugs:['`as number`로 숫자라고 적어도 실제로 받은 글자는 바뀌지 않습니다.'],
     good:'서버에서 받은 점수를 아직 종류를 모르는 unknown으로 두고 숫자인 경우에만 계산해 주십시오.',
     verify:['코드에 `as number` 대신 `typeof score === "number"` 같은 실행 시점 검사가 들어 있는지 봅니다.','숫자 0은 점수로 합산되고 글자 ‘0’과 빈칸을 넣으면 안내가 뜨는지 시험합니다.'],
     whyTitle:'타입을 적어도 왜 따로 검사합니까?',
     whyBody:'숫자라고 단정한 표기는 실행할 때 사라집니다. 서버가 보낸 값을 검사할 코드는 직접 남겨야 합니다.'
    }
   ],
   mode:'request'
  },
  trapsDetail:[
   {
    cause:'함수에 어떤 값이 들어오는지 코드만으로 알 수 없을 때 `noImplicitAny`가 알려 줍니다.',
    fix:'이미 확인한 점수만 더하는 함수라면 매개변수를 `score: number`로 적습니다.',
    verify:'그 함수에 숫자를 넘기면 통과하고 글자를 넘기면 오류가 나는지 봅니다.'
   },
   {
    cause:'`find`는 해당 학생의 기록을 찾지 못하면 값이 없다는 뜻인 `undefined`를 돌려줍니다.',
    fix:'기록이 없으면 첫 판 안내를 보여 주고 함수를 끝냅니다. 기록이 있는 경우에만 점수를 읽습니다.',
    verify:'기록이 비어 있을 때는 안내가 뜨고 0점 기록이 있을 때는 숫자가 표시되는지 확인합니다.'
   },
   {
    cause:'기록을 만드는 곳에서는 `score`로 저장하고 결과표에서는 `scroe`로 읽으면 서로 다른 항목으로 봅니다.',
    fix:'기록에 정한 이름을 확인해 틀린 쪽을 고칩니다.',
    verify:'검사를 마치고 결과표가 게임판의 점수와 같은 값을 표시하는지 봅니다.'
   }
  ]
 },
 rust:{
  kind:'tool',
  depth:'C',
  quick:{pick:'Rust 계산 코드를 웹에서 다시 쓸 때',avoid:'웹에서 파일 경로로 직접 읽으려 할 때',device:'웹용 파일은 Rust 설치 없이 실행'},
  scope:'기존 Rust 코드를 웹에 넣거나 Tauri로 설치형 앱을 만들 때 살핍니다.',
  meta:{
   checked:'2026-12-22',
   version:{value:'1.100.1',released:'2026-11-27',src:'https://blog.rust-lang.org/2026/11/27/Rust-1.100.1/'}
  },
  traps:[
   {
    symptom:'같은 글 파일인데 웹 버전에서만 std::fs 읽기 오류가 납니다',
    cause:'브라우저용 WebAssembly 빌드 대상인 `wasm32-unknown-unknown`에서는 운영체제가 필요한 표준 기능이 동작하지 않아 `std::fs`가 항상 오류를 돌려줍니다.',
    fix:'파일 선택과 읽기는 브라우저에 맡기고 글 내용만 Rust 함수에 건넵니다.',
    verify:'낱말 수를 미리 아는 글을 골라 화면의 결과와 맞춰 봅니다.'
   }
  ]
 }
}

// 탭 첫 화면의 증상 고르기: [글, 그 글의 함정 번호]. 문장은 글의 함정에서 읽어 한 곳에만 둡니다.
export const triage = [
  ['webui', 1],
  ['react', 0],
  ['zustand', 0],
  ['nextjs', 1],
  ['playwright', 1],
  ['vite', 0]
]
