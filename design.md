# Play-X Studio UI/UX 공통 디자인 규약 (`design.md` · Clarity Pro v2.0)

> **상태**: 확정 표준 v2.1 (Phase 1~3 구현 완료 · 전역 하이브리드 확장 [ADR-0007](./wiki/decisions/ADR-0007-global-hybrid-rollout.md) 반영)  
> **정본 지침**: [AGENTS.md](./AGENTS.md) · **위키 색인**: [wiki/index.md](./wiki/index.md) · **CSS 토큰 원본**: [tokens.css](./atlas/site/ui/tokens.css)  
> **핵심 원칙**: Toss Payments Clarity × macOS Sequoia Quiet Chrome · Zero-Hardcoding · AA Contrast · Anti-Wrap Lock · Zero-Afterimage Motion

---

## 1. 디자인 철학과 레퍼런스 차용·배제 매트릭스

Play-X Studio는 교사가 수업 준비 중 도구와 원리를 **가장 빠르게 이해하고 판단하는** 도구형 가이드북입니다. 시각 장식보다 정보 위계, 여백, 대비, 조작 안정성을 우선합니다.

| 레퍼런스 | 차용하는 원칙 | 배제하는 요소 |
|---|---|---|
| **Toss Payments (TDS)** | 한 화면 한 과업, 명확한 큰 제목과 여백, 쿨 미스트 그룹 면, 결과 요약 카드, 모바일 바텀 시트 중심 동선 | UI 크롬·본문 인라인 3D 이모지(Tier-1/2 일러스트는 지정 구역 포컬 포인트로만 허용), 과한 바운스 모션, 전면 블루 배경 섹션, 해요체 강제 변경(본 가이드북은 합쇼체 유지) |
| **macOS Sequoia / Apple HIG** | 평면 무채색 사이드바(Quiet Chrome), 1px 시맨틱 헤어라인, 동심원 곡률, 반투명 툴바 1겹, 선명한 `:focus-visible` 링 | 신호등 창 버튼 장식, 다중 블러 중첩, 11pt 이하 소형 글자 |
| **Linear** | `⌘K` / `Ctrl+K` 섹션 검색 팔레트, 키캡 힌트, 절제된 활성 선택 표시 | 다크 모드 기본 강제, 저대비 회색 텍스트 |
| **Stripe Docs** | 좌 목차 · 중앙 본문 · 우측 On-this-page 3단 읽기 구조, 요청문·코드 원클릭 복사 UX | 과도한 그라디언트 히어로, 다색 배지 남발 |
| **Pinterest** | 보관함·시연 모아 보기의 깔끔한 비주얼 썸네일 그리드 | 학습 순서를 깨는 무한 스크롤 Masonry |

---

## 2. Anti-AI-Slop & Zero-Hardcoding 금지 12조

1. `tokens.css` 밖의 신규·이관 CSS에 원시 hex(`#...`) 또는 `rgb()/rgba()` 직접 작성 금지.
2. 대면적 장식 그라디언트(예: 135도 사이드바 그라디언트, 탁한 회청색 히어로 배경) 금지.
3. 유채색 네온 글로우 그림자(`0 0 ...`), 장식용 블러 블롭 금지.
4. 콘텐츠 카드 위 `backdrop-filter` 남발 금지 (상단 바·모바일 하단 내비·시트/모달 1겹만 절제 허용).
5. UI 아이콘 대용 시스템 이모지 사용 금지 (`Lucide` 모노크롬 16/20/24px 3종만 사용).
6. 좌측 사이드바 레인보우 다색 아이콘 나열 금지 (분야 색은 카드/본문 포컬 포인트로 제한).
7. 정적 글꼴에 없는 중간 굵기(`550`, `620`, `650`) 선언 금지 (`400`, `500`, `600`, `700` 4종만 사용).
8. `transition: all` 및 레이아웃 속성(`width`, `height`, `top`, `left`, `margin`, `padding`) 애니메이션 금지.
9. 썸네일 이미지 초점을 가리는 떠 있는 원형 북마크·배지 금지 (카드 하단 제목 행 우측으로 이동).
10. 브라우저 네이티브 `alert()` / `confirm()` / `prompt()` 사용 금지.
11. 이중·삼중 중첩 테두리 카드 금지 (표면 톤 차이 또는 `1px` 헤어라인으로 구분).
12. `try/catch` 없는 `localStorage` 직접 접근 금지 (Safari 쿠키 차단 대응).

---

## 3. 3계층 시맨틱 CSS 토큰 요약 (`tokens.css`)

- **1계층 (원시값)**: `--px-raw-*` (팔레트, 간격, 곡률, 그림자, 굵기)
- **2계층 (시맨틱)**: `--px-bg-*`, `--px-text-*`, `--px-line-*`, `--px-accent*`, `--px-radius-*`, `--px-fs-*`
- **3계층 (컴포넌트)**: `--px-sidebar-w`, `--px-topbar-h`, `--px-tabbar-h`, `--px-utility-ask-w`, `--px-utility-map-w`, `--px-touch-min`

### 핵심 60-30-10 컬러 & WCAG AA 대비 실측표 (v1 라이트)

| 역할 | 토큰 | 값 | 대비 / 제약 |
|---|---|---|---|
| **60% 표면** | `--px-bg-canvas` / `--px-bg-grouped` / `--px-bg-sidebar` | `#FFFFFF` / `#F4F5F7` / `#F7F7F8` | 사이드바 평면 단색 유지 |
| **30% 텍스트** | `--px-text-primary` / `--px-text-secondary` | `#191F28` / `#4E5968` | 본문·제목 가독성 확보 |
| **30% 보조** | `--px-text-muted` / `--px-text-placeholder` | `#626D7A` / `#8B95A1` | `#626D7A`: 흰색 `5.27:1` · 그룹 `4.83:1` · 선택 `4.69:1` (`#6B7684`는 그룹 4.23:1 미달로 폐기) |
| **30% 구분선** | `--px-line-hairline` / `--px-line-strong` | `#E5E8EB` / `#D1D6DB` | `1px solid` 통일 |
| **10% 강조(텍스트/CTA)** | `--px-accent` / `--px-accent-hover` | `#1B64DA` / `#1552B8` | 흰 배경 대비 `5.3:1` 이상, 화면당 채움 주 CTA 최대 1개 |
| **10% 강조(비텍스트)** | `--px-accent-bright` / `--px-accent-soft` | `#3182F6` / `#E8F3FF` | 포커스 링·진행 바·러닝 패스 선 전용 (흰 배경 글자 금지: 3.7:1) |
| **상태** | `--px-success` / `--px-warning` / `--px-danger` | `#0F7B58` / `#B25E09` / `#C9372C` | 각 연한 배경 토큰과 짝 사용 |

- **다크 모드 정책**: v1은 `color-scheme: light` 전용으로 완성도를 극대화합니다. 12종 엔진 시연의 하드코딩 캔버스/SVG 색상이 테마 대응되기 전에는 다크 스위치를 열지 않으며, `tokens.css`에 `.dark` 확장 슬롯을 예약합니다.

---

## 4. 타이포그래피 & 서체 전략

### 8단계 스케일 (굵기 `400 / 500 / 600 / 700` 고정)

| 단계 | 토큰 | 데스크톱 (≥1024px) | 모바일 (<768px) | 권장 줄간격 / 용도 |
|---|---|---|---|---|
| `display` | `--px-fs-display` | `40px` | `30px` | `1.2` · `700` · 랜딩/히어로 메인 |
| `title1` | `--px-fs-title1` | `32px` | `26px` | `1.28` · `700` · 페이지 H1 |
| `title2` | `--px-fs-title2` | `24px` | `20px` | `1.34` · `700` · 섹션 제목 |
| `title3` | `--px-fs-title3` | `20px` | `18px` | `1.38` · `600` · 카드·패널 제목 |
| `body-l` | `--px-fs-body-l` | `18px` | `17px` | `1.72` · `400` · 가이드 본문 |
| `body` | `--px-fs-body` | `16px` | `16px` | `1.6` · `400` · 일반 본문·목록·입력 |
| `label` | `--px-fs-label` | `15px` | `15px` | `1.35` · `500/600` · 내비·탭·버튼 |
| `caption` | `--px-fs-caption` | `13px` | `13px` | `1.45` · `500` · 메타·배지·푸터 |

- **서체 운용 (`Pretendard v1.3.9` 기반 단일 가변 파생 서브셋 `"PX Guide"`)**:
  - `PretendardVariable.woff2`(`OFL-1.1`) → fontTools `instancer`(`wght=(400,400,700)`)로 단일 가변 파생 서브셋 **`fonts/ui.woff2`**(목표 `≤300,000 B`, 상한 `≤360,000 B` 실측 전 예산)를 생성합니다.
  - OFL 예약 글꼴 이름 준수를 위해 0·13·14번(저작권·라이선스)을 제외한 모든 `name` 레코드(`nameID 25`·`fvar 256+` 포함)에서 `Pretendard`를 제거하고 **`PX Guide`** 계열로 통일합니다. CSS에서도 `Pretendard` 계열 이름을 쓰지 않고 `docs/evidence/licenses/Pretendard-OFL.txt`를 동봉합니다.
  - 캐시는 `?v=<ui.woff2 sha256 앞 12자>`로 버스팅하며 `index.html`의 `preload`(`as=font`, `crossorigin`) URL과 완전 일치를 검사합니다.
  - **입력칸 서체(`--px-font-input`)**: 한글 IME 조합 중 혼합 서체·기준선 흔들림을 막기 위해 시스템 서체 우선 스택(`system-ui, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif`)을 적용합니다.
- **제작 크레딧 & 채널 팔로우 (교사·일반 공개용)**:
  - 공개 크레딧: **`박준효`** · **`찰떡쌤`**.
  - 공식 채널 5종(외부 링크 전용, 임베드 금지): 박준효(`Instagram @odnaw.t`, `Threads @odnaw.t`), 찰떡쌤(`Instagram @chaltteokteacher`, `Threads @chaltteokteach`, `YouTube`).

---

## 5. 곡률 · 높이 · 5단 반응형 · 패널 규격

- **동심원 곡률 (`R_in = max(6px, R_out - pad)`)**: `6px` (`--px-radius-xs`) · `10px` (`--px-radius-sm`) · `14px` (`--px-radius-md`) · `20px` (`--px-radius-lg`) · `28px` (`--px-radius-xl`) · `9999px` (`--px-radius-full`).
- **높이 3단**: 평면 채움 → `1px` 헤어라인 → 떠 있는 요소(`1px` 헤어라인 + `0 8px 24px rgba(15,23,42,.08)`).
- **3축 반응형** (상세 [responsive.md](./wiki/design/responsive.md)): **폭**(5단 브레이크포인트)은 셸 구조만, **높이·방향**(`max-height`·`orientation`)은 화면 점유만, **컨테이너**(`@container`)는 모듈 내부 열 수만 정합니다. 한 미디어 쿼리가 여러 일을 하지 않습니다.
- **단일 5단 브레이크포인트** (경계 `479/480` · `767/768` · `1023/1024` · `1279/1280`만 사용, 실측 정본 치수):

| 구간 | 셸 / 내비게이션 | 본문 · 패널 · 특이사항 |
|---|---|---|
| `320–479px` | 상단 바 `56px` + 하단 4탭 `56px + safe-area` | 1열, 축약 브랜드 `Play-X`, 단계·분류 탭 2줄 이내, `#utility`는 `dvh` 바텀 시트 |
| `480–767px` | 상단 바 `56px` + 하단 4탭 유지 | 1열, 커리큘럼 2×2, 키보드 열림 가림 방어 |
| `768–1023px` | 상단 바 `60px` + 토글 `280px` 목차 드로어 | `#utility` 우측 드로어(닫기 버튼), 폴드 힌지 회피 |
| `1024–1279px` | 좌측 `236px` 사이드바 + 상단 바 `64px` | 우측 목차 없음 → A등급 글 목차 칩 1줄(≤6개), 빠른 이동 `336px` |
| `1280px+` | 좌측 `244px` 사이드바 + 본문 열 최대 `870px`(산문 `42~44em`) + 우측 목차 `160px` | 채팅창 `760×600px`(목록 접힘 `440×640px`) |

- 우측 목차는 현행 `147px`(`reading.css`)을 `160px`로 통일하고, `tokens.css`의 `--px-read-max: 720px` · `--px-rail-w: 208px`와 레거시 `--pad` · `--navH` · `--side`를 정본 값의 `--px-*` 토큰으로 합칩니다(ADR-0007 Phase 1a).
- **높이·방향 축**: 스마트폰 가로(`max-height: 480px` + landscape)는 상단 바 `48px`, 하단 4탭 숨김(4개 목적지는 드로어에서 보장), 상단 바 외 sticky 금지, 시연 `55~62dvh`. 태블릿 가로·전자칠판(`min-width: 1024px` + `max-height: 960px`)은 `quick`을 1줄로 압축합니다.
- **컨테이너 축**: 클리닉 `≥640px` 2열 · 스펙 표 `≥600px` 3열 · 비교 `≥560px` 2열 · 상황별 추천 `≥680px` `1fr 1.3fr`.
- safe-area는 `#work`에 한 번만 더하고, `#work` 밖의 독립 고정 요소에만 따로 적용합니다(중복 가산 금지).
- 모든 터치 조작부 최소 크기 `44×44px`. `⌘K` 키캡은 `(hover: hover) and (pointer: fine)`에서만 표시합니다.

---

## 6. Anti-Wrap Lock 규약
1. 전역 `body`에 `word-break: keep-all; overflow-wrap: anywhere;` 적용.
2. `white-space: nowrap; flex-shrink: 0;`은 **아이콘·키캡과 짝을 이루는 짧은 라벨·배지·단일 버튼**에만 허용.
3. Flex/Grid 가변 제목에는 `min-width: 0`을 반드시 부여하고 긴 제목·탭은 자연 줄바꿈을 허용해 `320px` 재배치와 `200%` 글자 확대(WCAG Reflow/Resize)를 모두 통과.
4. 숫자·시각·수치에는 `font-variant-numeric: tabular-nums` 강제.

---

## 7. 잔상 0% GPU 모션 규약
- 스택 전환(러닝 패스 ↔ 퀴즈 등)은 이전 패널을 쌓지 않고 데이터 준비 완료 후 **DOM을 1회 교체**한 뒤, **새로 들어오는 단일 패널에만** `translate3d(±12px, 0, 0)` + `opacity` 전환(`180~200ms`, `cubic-bezier(0.2, 0.8, 0.2, 1)`)을 적용합니다.
- 기존 `revision` 가드를 DOM 커밋 직전에 재확인하고 연타·뒤로가기·이탈 시 진행 중인 애니메이션을 즉시 취소합니다.
- `prefers-reduced-motion: reduce`에서는 모든 전환을 즉시 정지하고 평면 표시합니다.
- **마스코트 예외**: 떠 있는 게임패드 고양이 '바이브냥'(`#pet`)은 OS의 동작 줄이기 설정을 읽지 않고 같은 동작을 재생합니다. 대신 우클릭·길게 누르기·키보드 메뉴의 **가만히 있기**와 **숨기기**로 언제든 멈출 수 있어야 합니다(WCAG 2.2.2). 채팅창을 포함한 나머지 화면은 위 규칙을 따릅니다.
- 바이브냥과 집은 홈 그림(기차역·도형 모형)과 같은 **무광 점토** 모형입니다. 파우더 블루 털, 크림색 얼굴과 배, 살구색 귀와 코를 쓰고, 집은 크림색 벽·청록 지붕·살구색 문틀입니다. 짙은 남색이나 광택 코팅은 쓰지 않으며, 반짝임은 눈에만 남깁니다.
- 바이브냥은 본문 양옆 여백에서 주로 지냅니다. 뛰는 동작은 여백 안에서 좌우로 낮게만 하고, 누를 것과 글을 가장 덜 가리는 자리를 골라 갑니다. 스크롤해서 글이 발밑에 오면 비켜서고, 입력하거나 글을 선택하는 동안에는 제자리에 머뭅니다. 끌어서 놓으면 그 자리에 내려앉고, 집(`#petHome`)에 넣으면 꺼낼 때까지 집 안에서만 움직입니다. 가끔 스스로 집에 들러 쉬다 나옵니다. 집도 끌거나 화살표 키로 옮깁니다. 효과 색은 `--px-pet-*`만 씁니다. 채팅창은 외곽선 없이 면의 톤 차이와 `--px-shadow-sheet`로 구분합니다. 근거는 [ADR-0009](./wiki/decisions/ADR-0009-floating-cat-and-chat.md)에 있습니다.

---

## 8. 5대 자동 검증 게이트
1. `node atlas/site/build/index.mjs --public`
2. `node atlas/site/build/check-public.mjs`
3. `node atlas/site/build/verify-design-tokens.mjs`
4. `node atlas/site/build/lint-wiki.mjs`
5. `node atlas/site/pages-check.cjs` (현행: Chromium `1440×900` · `360×740`, WebKit `390×844`. ADR-0007 Phase 1a: 필수 8케이스·뷰포트 7종과 경계값 `±1px`, CI 5번째 게이트 편입. 목록은 [responsive.md](./wiki/design/responsive.md) 6절)

---

## 9. 2차 PRD 고도화 체계 요약 (v2.0 합의)

- **3계층 에셋 패키지 (`atlas/site/media/tier/`)**: 출력 파일명에 내용 해시를 포함한 `^images\/[a-z0-9-]+\.webp$` 규칙을 준수합니다.
  - **Tier-1 (3D 스쿼클 7종)**: 알파 WebP q82, `144×144` 단일 2x(개당 `≤10 KB`, 합계 `≤60 KB`). 수준 선택 3개·홈 커리큘럼 4개(한 화면 1세트).
  - **Tier-2 (3D 스팟 4종)**: 알파 WebP `480w` 단일 2x(개당 `≤40 KB`, 합계 `≤160 KB`), `loading="lazy" decoding="async"` + `width`/`height`. 빈 보관함·검색 결과 없음·퀴즈 완주·팔로우 대화상자(한 화면 1개).
  - **Tier-3 (UI + SNS)**: 인라인 SVG(신규 파일 0). Lucide는 `stroke` `16/20/24px`만(`--px-icon-stroke: 1.6`). SNS 3종(Simple Icons CC0)은 별도 `fill` SVG로 `site/media/brand-icons.mjs`에 분리합니다.
- **캐러셀·가로 스냅 레일·스택**: 자동 회전 캐러셀은 전 화면 금지합니다. 가로 스냅 레일은 `767px` 이하 홈 커리큘럼 카드와 `introgenre` `.genrestrip`(8항목)에만 허용(≤12개·전체 보기 경로·다음 항목 12~16% 노출·`IntersectionObserver` 끝 판정). 스택 전환은 `#main` 조기 반환을 `++revision` 앞으로 옮겨 `aria-busy` 잔류를 막습니다.
- **전 라우트 브레드크럼(15종)**: `<main>` 맨 위 H1 앞 `<nav aria-label="현재 위치"><ol>` + `aria-current="page"`. PC 4단 / 태블릿 3단 / 모바일 2단을 CSS `data-depth`로 절삭합니다(`#lexicon/{term}` → `홈 › 용어 백과`). `수준: 전문가 ▾` 스위처는 `<ol>` 밖에 분리하고 `전문가` 선택은 `<button>`으로 `pathNow=''` 후 재렌더합니다.
- **`박준효`·`찰떡쌤` 5채널 팔로우 UX**: `site/content/v2/creators.json` 정본, 4개 진입 지점(푸터·사이드바 하단 `users`·자료와 출처·Phase 3 실제 퀴즈 완주 카드). 자동 모달·자동 시트 금지, 추적·임베드 0(CSP 무변경), `px-guide-follow`로 30일/180일 쿨다운 및 `optOut`을 관리합니다.
- **CSS 7계층 `@layer` (현행)**: `@layer reset, tokens, base, shell, components, views, demos;`. 레거시 6종은 Phase 3에서 토큰 이관을 마쳐 `@layer legacy`를 없앴고, `verify-design-tokens.mjs`는 래칫 0(원시 `hex`·`rgb` 0건, 금지 굵기 0건) 엄격 모드로 검사합니다.

---

## 10. 전역 하이브리드 확장 요약 (ADR-0007)

- **소개 방식은 글마다**: `kind`(`do` 절차 · `concept` 개념 · `tool` 도구 · `service` 서비스) × `depth`(A · B · C)로 모듈 조합과 `quick` 라벨을 정합니다. 계약은 [style-guide.md](./wiki/content/style-guide.md), 화면 부품은 [components.md](./wiki/design/components.md) 10절이 정본입니다.
- **배치**: `concept` 글은 시연을 확장 머리보다 먼저, `service` 글은 연령·과금·약관·종료 배너를 머리에 둡니다. 적용과 제약(`fit` / `risk`)은 `do`를 뺀 세 성격에서 숨기지 않습니다.
- **과유불급**: A등급도 대화형 모듈은 2개까지, B등급은 `clinic`과 `panel` 중 하나, C등급은 범위 한 줄과 적용·제약·비교만 씁니다. 새 별점·백분율 점수·개념 지도 그래프를 만들지 않습니다.
- **배너 색 규칙**: 배너 3종(`age` · `billing` · `terms`)과 종료 안내는 `--px-warning-soft` + `--px-text-primary`, 주황은 왼쪽 선과 아이콘에만 씁니다.
