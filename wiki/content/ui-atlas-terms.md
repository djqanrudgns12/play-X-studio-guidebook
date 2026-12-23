---
id: content-ui-atlas-terms
category: content
status: accepted
updated: 2026-12-23
code_refs:
  - atlas/site/content/v2/terms.json
---

# 화면 용어 도감 용어표

[화면 용어 도감](../design/ui-atlas.md)에 실을 용어와 비교, 설명집의 정본 목록입니다.

## 1. 고른 기준
- 눈으로 봐서 다른 용어와 구별됩니다.
- 수업용 앱을 만들 때 고를 일이 있습니다.
- 이 이름을 쓰면 AI가 만드는 결과가 달라집니다.
- 서로 다른 두 기관 이상의 문서에 나옵니다.

후보 170개를 조사해 4개를 뺐습니다. 초기화 버튼, 거터, 뉴모피즘, 패럴랙스입니다. 남은 166개에서 15개는 다른 용어의 변형으로 합치고, 빠졌던 6개와 교차 검토에서 나온 3개(이미지 맞춤, 인쇄 화면, 스와이프)를 더해 **160개**로 정했습니다.

팝업과 패널은 조사에서 너무 넓은 말이라는 판정을 받았습니다. 선생님이 가장 많이 쓰는 말이므로 싣되, 뜻풀이 대신 **갈림길 장**으로 만듭니다. 팝업을 누르면 모달, 경고창, 팝오버, 토스트, 안내 띠, 바텀 시트 그림이 나오고 그 가운데서 고릅니다.

## 2. 8분류 160개
굵은 이름은 값을 바꾸는 **조절판**(40개)이고 나머지는 한 번 움직이는 **작동 표본**(120개)입니다. 화살표 뒤는 백과의 `term` 값입니다. `나눔`은 백과 한 항목을 도감에서 둘로 보여 주는 용어, `새로`는 백과에 없어 새로 쓸 용어입니다.

| 분류 | 묻는 말 | 전체 | 조절판 | 백과에 있음 | 새로 |
|---|---|---:|---:|---:|---:|
| 화면 구성 | 화면을 어떤 부분으로 나눕니까? | 21 | 5 | 13 | 8 |
| 이동과 찾기 | 다른 내용으로 어떻게 옮겨 갑니까? | 18 | 2 | 8 | 10 |
| 누르고 고르기 | 무엇을 누르고 어떻게 고릅니까? | 28 | 7 | 18 | 10 |
| 창과 패널 | 지금 화면 위에 무엇을 더 엽니까? | 15 | 5 | 8 | 7 |
| 상태와 알림 | 지금 무슨 일이 일어나고 있습니까? | 17 | 8 | 12 | 5 |
| 간격과 배치 | 어디를 얼마나 띄웁니까? | 24 | 7 | 20 | 4 |
| 모양과 글자 | 어떤 모습으로 보이게 합니까? | 23 | 5 | 10 | 13 |
| 움직임 | 언제 어떻게 바뀝니까? | 14 | 1 | 8 | 6 |
| **합계** | | **160** | **40** | **97** | **63** |

### 화면 구성
**헤더** `header` → `HTML header` · **사이드바** `sidebar` → `Sidebar` · **히어로** `hero` → `Hero Section` · 섹션 `section` → 새로 · 컨테이너 `container` → 새로 · 푸터 `footer` → `HTML footer` · 툴바 `toolbar` → `Toolbar` · 상단 앱 바 `app-bar` → 새로 · 랜딩 페이지 `landing-page` → `Landing Page` · 대시보드 `dashboard` → `Dashboard` · **카드** `card` → `Card` · 목록 `list` → 새로 · 표 `table` → `Data Table` · **아코디언** `accordion` → `Accordion` · 캐러셀 `carousel` → `Carousel` · 아바타 `avatar` → `Avatar` · 구분선 `divider` → 새로 · 타임라인 `timeline` → 새로 · 콜아웃 `callout` → 새로 · 요약 목록 `summary-list` → 새로 · HUD `hud` → `HUD`

### 이동과 찾기
GNB `gnb` → `Navigation Bar` · **탭** `tab` → `Tab` · 브레드크럼 `breadcrumb` → `Breadcrumb` · 페이지네이션 `pagination` → 새로 · 더 보기 `load-more` → 새로 · 무한 스크롤 `infinite-scroll` → `Infinite Scroll` · 단계 표시기 `stepper` → `Stepper` · **햄버거 메뉴** `hamburger-menu` → `Hamburger Menu` · 하단 탭 바 `bottom-tab-bar` → 새로 · 검색창 `search-bar` → 새로 · 명령 팔레트 `command-palette` → `Command Palette` · 앵커 목차 `anchor-toc` → 새로 · 메가 메뉴 `mega-menu` → 새로 · 트리 뷰 `tree-view` → 새로 · 페이지 컨트롤 `page-control` → 새로 · 필터 바 `filter-bar` → 새로 · 맨 위로 버튼 `back-to-top` → 새로 · 본문 바로가기 `skip-link` → `Skip Link`

### 누르고 고르기
**드롭다운** `dropdown` → `Dropdown` · 컨텍스트 메뉴 `context-menu` → `Context Menu` · 케밥 메뉴 `kebab-menu` → 새로 · **CTA** `cta-button` → `CTA` · 보조 버튼 `secondary-button` → 새로 · 고스트 버튼 `ghost-button` → 새로 · 아이콘 버튼 `icon-button` → 새로 · FAB `fab` → 새로 · **체크박스** `checkbox` → `Checkbox` · **라디오** `radio-button` → `Radio Group` · **토글 스위치** `toggle-switch` → `Toggle Switch` · **세그먼트 컨트롤** `segmented-control` → 새로 · 선택 상자 `select` → `Select Box` · 콤보박스 `combobox` → `Combobox` · 슬라이더 `slider` → `Slider` · **입력칸** `text-input` → `HTML input` · 입력 라벨 `label` → `label` · 플레이스홀더 `placeholder` → `Placeholder` · 여러 줄 입력칸 `textarea` → `textarea` · 입력 도움말·오류 문구 `helper-error-text` → 새로 · 날짜 선택기 `date-picker` → `Date Picker` · 시간 선택기 `time-picker` → `Time Picker` · 숫자 증감기 `number-stepper` → `Number Input` · 파일 놓기 영역 `file-dropzone` → 새로 · 색상 선택기 `color-picker` → `Color Picker` · 인증번호 입력칸 `otp-input` → 새로 · 칩 `chip` → 새로 · 터치 영역 `touch-target` → `Touch Target`

### 창과 패널
**모달** `modal` → `Modal` · 비모달 창 `non-modal-dialog` → 새로 · 경고창 `alert-dialog` → `Alert Dialog` · **바텀 시트** `bottom-sheet` → `Sheet` 나눔 · 액션 시트 `action-sheet` → 새로 · **드로어** `drawer` → `Drawer` · 사이드 시트 `side-sheet` → `Sheet` 나눔 · **팝오버** `popover` → `Popover` · **툴팁** `tooltip` → `Tooltip` · 스크림 `scrim` → 새로 · 라이트박스 `lightbox` → 새로 · 코치마크 `coachmark` → 새로 · 포커스 트랩 `focus-trap` → `Focus Trap` · 팝업 `popup-window` → 새로 · 패널 `panel` → 새로

### 상태와 알림
**토스트** `toast` → `Toast` · **스낵바** `snackbar` → `Toast` 나눔 · 안내 띠 `banner` → `Banner` · 배지 `badge` → `Badge` · **호버** `hover` → `Hover` · **포커스** `focus` → `Focus` · 눌림 `pressed` → 새로 · **비활성** `disabled` → `disabled` · 읽기 전용 `read-only` → `HTML readonly` · 선택 `selected` → 새로 · 오류 상태 `error-state` → 새로 · 성공 상태 `success-state` → 새로 · 드래그 상태 `dragged-state` → 새로 · **스피너** `spinner` → `Spinner` · **스켈레톤** `skeleton-screen` → `Skeleton UI` · **진행률 막대** `progress-bar` → `Progress Bar` · 빈 상태 `empty-state` → `Empty State`

### 간격과 배치
**마진** `margin` → `Margin / Padding` 나눔 · **패딩** `padding` → `Margin / Padding` 나눔 · **갭** `gap` → `gap` · **그리드** `grid` → `CSS Grid` · 플렉스박스 `flexbox` → `Flexbox` · 벤토 그리드 `bento-grid` → `Bento Grid` · 메이슨리 `masonry` → 새로 · **정렬** `alignment` → 새로 · **스티키** `sticky` → `position` 나눔 · 고정 배치 `fixed-positioning` → `position` 나눔 · **z-index** `z-index` → `z-index` · 오버플로 `overflow` → `overflow` · 종횡비 `aspect-ratio` → `aspect-ratio` · 이미지 맞춤 `object-fit` → `object-fit` · 인쇄 화면 `print-layout` → `Print Stylesheet` · 브레이크포인트 `breakpoint` → `Responsive Breakpoint` · 반응형 배치 `responsive-layout` → `Responsive Design` · 여백 `whitespace` → `White Space` · 안전 영역 `safe-area` → `Safe Area` · 박스 모델 `box-model` → `Box Model` · 줄바꿈 배치 `flex-wrap` → `flex-wrap` · 최대 너비 `max-width` → 새로 · 간격 체계 `spacing-scale` → 새로 · 뷰포트 `viewport` → `Viewport`

### 모양과 글자
**라운드** `border-radius` → `border-radius` · 알약 모양 `pill-shape` → 새로 · 테두리 `border` → 새로 · 헤어라인 `hairline` → 새로 · **그림자** `drop-shadow` → `box-shadow` · 엘리베이션 `elevation` → 새로 · 그라데이션 `gradient` → 새로 · 글래스모피즘 `glassmorphism` → `backdrop-filter` · 플랫 디자인 `flat-design` → 새로 · 불투명도 `opacity` → `opacity` · **자간** `letter-spacing` → `letter-spacing` · **줄간격** `line-height` → `line-height` · 글자 굵기 `font-weight` → 새로 · **말줄임** `text-truncation` → `text-overflow` · 어절 줄바꿈 `word-break` → `word-break` · 타이포그래피 위계 `typographic-hierarchy` → 새로 · 고정폭 숫자 `tabular-nums` → 새로 · 세리프와 산세리프 `serif-sans-serif` → 새로 · 색상 대비 `color-contrast` → `Color Contrast` · 시맨틱 컬러 `semantic-color` → 새로 · 강조색 `accent-color` → 새로 · 다크 모드 `dark-mode` → `Dark Mode` · 고대비 모드 `high-contrast-mode` → 새로

### 움직임
페이드 `fade` → 새로 · 슬라이드 전환 `slide-transition` → 새로 · **이징** `easing` → `Easing` · 스프링 애니메이션 `spring-animation` → `Spring Animation` · 스태거 `stagger` → `Stagger` · 스크롤 리빌 `scroll-reveal` → 새로 · 마이크로 인터랙션 `microinteraction` → `Micro-interaction` · 리플 효과 `ripple` → 새로 · 스크롤 스냅 `scroll-snap` → `scroll-snap-type` · 당겨서 새로고침 `pull-to-refresh` → 새로 · 스와이프 `swipe` → `Swipe` · 화면 전환 모핑 `view-transition` → `View Transitions API` · 모션 줄이기 `reduced-motion` → `Reduced Motion` · 지속 시간 `duration` → 새로

### 한 장 안에서 함께 보여 줄 변형 15개
| 용어 | 함께 보여 줄 이름 |
|---|---|
| 섹션 | 메인 영역, 보조 영역 |
| 히어로 | 첫 화면 영역 |
| 사이드바 | 내비게이션 레일 |
| 반응형 배치 | 분할 화면 |
| 아코디언 | 디스클로저 |
| 칩 | 태그 |
| 케밥 메뉴 | 미트볼 메뉴 |
| 툴팁 | 토글팁 |
| 세그먼트 컨트롤 | 토글 버튼 |
| 드롭다운 | 분할 버튼 |
| 경고창 | 확인창 |
| 모달 | 전체 화면 모달 |
| 고정 배치 | 절대 배치 |
| 플랫 디자인 | 스큐어모피즘 |

### 출처를 더 찾아야 하는 용어
- 살아 있는 출처가 한 곳 이하입니다: 히어로, 랜딩 페이지, 명령 팔레트, 맨 위로 버튼, 비모달 창, 라이트박스, 코치마크, 본문 바로가기.
- 나중에 더해 아직 조사하지 않았습니다: HUD, 입력 라벨, 터치 영역, 포커스 트랩, 성공 상태, 지속 시간, 이미지 맞춤, 인쇄 화면, 스와이프.
- 4단계에서 출처를 확인한 뒤 더할 후보입니다: 별점 입력, 월간 달력 화면, 끌기 손잡이, 일괄 작업 막대, 제자리 편집. 백과의 `Inline Edit`은 코드 편집기 기능이므로 제자리 편집에 연결하지 않습니다.
- 조사한 출처 주소 498개를 모두 열어 보니 62개는 없는 주소, 3개는 연결 실패였습니다. 원고에는 열리는 주소만 옮깁니다.

## 3. 비교 화면 18장
| 주소 | 비교 | 결정을 가르는 질문 | 보여 주는 방법 |
|---|---|---|---|
| `window` | 모달 · 비모달 창 · 바텀 시트 · 드로어 | 어디에서 열리고, 열린 동안 뒤 화면도 써야 합니까? | 바꿔 끼우기 |
| `space` | 마진 · 패딩 · 갭 | 상자 밖, 상자 안, 상자 사이 가운데 어디를 띄웁니까? | 겹쳐 보기 |
| `drawer-sidebar` | 드로어 · 사이드바 | 메뉴가 평소에도 자리를 차지해야 합니까? | 바꿔 끼우기 |
| `tooltip-popover` | 툴팁 · 팝오버 | 읽기만 합니까, 안에서 무언가를 고릅니까? | 나란히 |
| `toast-snackbar` | 토스트 · 스낵바 | 알림 안에 누를 버튼을 넣습니까? 이름은 도구마다 다릅니다. | 나란히 |
| `toast-banner` | 토스트 · 안내 띠 | 저절로 사라져도 됩니까, 닫을 때까지 남아야 합니까? | 나란히 |
| `tab-segmented` | 탭 · 세그먼트 컨트롤 | 다른 내용을 엽니까, 같은 내용을 다르게 봅니까? | 나란히 |
| `page-more` | 페이지네이션 · 더 보기 | 보던 쪽을 다시 찾아가야 합니까, 이어서 훑으면 됩니까? | 나란히 |
| `check-radio` | 체크박스 · 라디오 | 여러 개를 고를 수 있습니까? | 나란히 |
| `check-toggle` | 체크박스 · 토글 스위치 | 나중에 제출합니까, 바로 적용합니까? | 나란히 |
| `select-combobox` | 선택 상자 · 콤보박스 | 글자를 쳐서 목록을 좁혀야 합니까? | 나란히 |
| `label-placeholder` | 입력 라벨 · 플레이스홀더 | 칸의 이름입니까, 적는 모양을 보여 주는 보기입니까? 이름은 늘 있어야 합니다. | 나란히 |
| `sticky-fixed` | 스티키 · 고정 배치 | 늘 같은 자리에 떠 있습니까, 제자리에 있다가 닿으면 붙습니까? | 나란히 |
| `grid-flex` | 그리드 · 플렉스박스 | 줄과 칸을 함께 맞춥니까, 한 방향으로만 놓습니까? | 바꿔 끼우기 |
| `letter-line` | 자간 · 줄간격 | 글자끼리 붙었습니까, 줄끼리 붙었습니까? | 겹쳐 보기 |
| `hover-focus` | 호버 · 포커스 | 가리키기만 했습니까, 지금 입력을 받을 차례입니까? | 나란히 |
| `spinner-skeleton` | 스피너 · 스켈레톤 | 들어올 내용의 자리를 미리 보여 줄 수 있습니까? | 나란히 |
| `easing` | 일정한 속도 · 끝에서 감속 | 끝까지 같은 빠르기로 갑니까, 도착 직전에 느려집니까? | 함께 출발 |

## 4. 설명집 13장 552개
계획할 때는 프런트엔드 370개에 다른 8개 분야의 화면 관련 용어 120개를 더한 490개였습니다. 새 용어 63개를 쓰고 겹치는 하나를 합쳐 552개입니다. 아래 개수는 계획할 때의 것이고, 지금 목록은 `atlas/site/content/v2/ui/glossary.mjs`에 있습니다.

| 장 | 개수 | 장 | 개수 |
|---|---:|---|---:|
| 화면 뼈대와 태그 | 38 | 브라우저의 동작 | 36 |
| 배치와 꾸밈 | 62 | 화면 조립 도구 | 70 |
| 화면 부품과 설계 | 42 | 화면을 그리는 방식 | 50 |
| 쓰기 편한 화면 | 47 | 데이터와 상태 | 16 |
| 움직임 | 23 | 만들고 저장하기 | 46 |
| 기기와 화면 크기 | 26 | 빠르게 보이기 | 20 |
| 그림과 색 | 14 | | |

## 5. 백과에서 정리할 중복
이름을 나눠 쓰는 묶음 39개 가운데 화면 용어끼리 부딪혀 검색을 흐리는 것부터 고칩니다. 나머지는 분야가 달라 이름만 같으므로 검색 결과에 분야를 함께 적습니다.

| 부딪히는 이름 | 지금 | 고칠 방향 |
|---|---|---|
| 바텀 시트 | `Drawer`와 `Sheet` 양쪽의 다른 이름 | `Sheet`에만 남깁니다. |
| 셀렉트박스 | `Dropdown`과 `Select Box` 양쪽 | `Select Box`에만 남깁니다. |
| 콤보박스 | `Dropdown`의 다른 이름이면서 `Combobox` 표제어 | `Dropdown`에서 뺍니다. |
| 드로어와 모달 | `Drawer`의 차이 문장이 모달을 "화면 한가운데 뜨는 창"으로 설명 | 모달은 뒤 화면을 막는 방식이고, 드로어도 막으면 모달 방식이라고 고칩니다. |
| 스낵바 | `Toast`의 다른 이름 | 그대로 두고 도감에서 나눠 보여 줍니다. |
| 마진과 패딩 | 한 항목 | 그대로 두고 도감에서 나눠 보여 줍니다. |
| `:hover`와 호버 | 두 항목 | 코드와 모습으로 역할을 나누고 서로 연결합니다. |
| click | `DOM Event`의 다른 이름 `click / input 이벤트`와 `Click Event`의 `click` | 뜻이 다르므로 그대로 두고 서로 연결합니다. |
| 투명도 | `알파 채널`과 `opacity` 양쪽 | 화면 요소는 `opacity`, 그림 파일은 `알파 채널`로 풀이에 적습니다. |
| 화이트스페이스 | `White Space`와 `white-space` | 여백과 공백 처리로 뜻이 다릅니다. 차이 문장에 서로를 적습니다. |
| 브라우저 렌더링 | `CSR`과 `Rendering` 양쪽의 다른 이름 | `Rendering`에만 남깁니다. |

이름만 같은 다른 뜻은 잘못 연결하지 않습니다. 헤더는 `HTML header`(HTTP 헤더 아님), 브레드크럼은 `Breadcrumb`(오류 흔적 `Breadcrumbs` 아님), 표는 `Data Table`(데이터베이스 표 아님), 스켈레톤은 `Skeleton UI`(캐릭터 골격 아님), 브레이크포인트는 `Responsive Breakpoint`(디버거 중단점 아님), 뷰포트는 `Viewport`(길이 단위 `Viewport Units` 아님)입니다.

이름은 비슷하지만 백과 항목이 다른 것을 설명해 새로 쓰는 용어도 있습니다. 새 항목에서 기존 항목을 관련 용어로 연결합니다.

| 도감 용어 | 백과에 있는 비슷한 항목 | 다른 점 |
|---|---|---|
| 페이지네이션 | `Pagination` | 서버가 목록을 나눠 보내는 방법입니다. 도감은 쪽 번호 부품입니다. |
| 상단 앱 바 | `Navigation Bar` | 주요 화면으로 가는 메뉴입니다. 앱 바는 제목과 동작 아이콘 줄입니다. |
| 파일 놓기 영역 | `File Input`, `Drag and Drop` | 파일 선택 칸과 끄는 조작입니다. 도감은 점선 영역입니다. |
| 정렬 | `justify-content`, `align-items`, `Sorting` | 한 축의 속성이거나 자료의 순서입니다. |
| 강조색 | `accent-color` | 체크박스 색을 바꾸는 속성입니다. 도감은 화면의 포인트 색입니다. |
