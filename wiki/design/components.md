---
id: design-components
category: design
status: active
updated: 2026-12-23
code_refs:
  - atlas/site/ui/app.js
  - atlas/site/ui/tokens.css
  - atlas/site/ui/v2/footer.js
  - atlas/site/ui/v2/hybrid.js
  - atlas/site/ui/v2/components.css
  - atlas/site/ui/v2/shell.css
  - atlas/site/ui/reading.js
---

# 핵심 컴포넌트 규격

## 1. 3단계 수준 선택 랜딩 게이트
- `#home` 초기 상태로 `<main>` 안에 렌더링합니다(모달 아님, 사이드바 숨김).
- `전문가`: 활성 순백 카드 + `#1B64DA` 주 CTA 1개(`전문가 가이드 시작하기 →`).
- `초보자` · `중급자`: 쿨 미스트 표면 + `준비 중` 배지 + WAI Disclosure(`aria-expanded`) 미리보기 버튼으로 공개 예정 목차와 입문 글 3편(`vibe`, `introgenre`, `station`) 다리를 제공합니다.

## 2. Quiet Chrome 사이드바 & 상단 바
- 사이드바: 평면 `#F7F7F8` + `1px` 우측 헤어라인 + **모노크롬 Lucide 16/20px 아이콘**(레인보우 색상 제거). 브랜드 하단에 `수준: 전문가 ▾` 칩 배치.
- 사이드바 구성은 **묶음 5개 · 바로 보이는 항목 16개 이하**입니다(`만드는 순서` · `게임 만들기` · `도구 고르기` · `저장과 공개` · `자료실`). `상황별 추천`과 `도구 비교`처럼 고르는 화면은 따로 모으지 않고 그 일이 필요한 묶음 안에 둡니다. 소분류는 현재 분야만 펼치고, 순서가 있는 분야(`steps`)는 단계 번호를 붙입니다. 분류 기준은 [ADR-0005](../decisions/ADR-0005-sidebar-by-task.md)를 따릅니다.
- 사이드바 글자 위계는 **묶음 제목 > 분야 > 소분류**입니다. 묶음 제목은 `--px-fs-label` 700 `--px-text-primary`, 분야는 같은 크기 400 `--px-text-secondary`에 16px 아이콘, 소분류는 아이콘 없이 `--px-text-muted`입니다. 아이콘이 붙은 분야가 묶음 제목보다 먼저 보이지 않게 합니다.
- 사이드바 여닫기 버튼은 화면에 하나만 보입니다. 열려 있으면 사이드바 머리글 오른쪽 끝(`.px-nav-close`, 드로어에서는 닫기 아이콘), 접혀 있으면 상단 바 왼쪽 끝에 둡니다. 두 자리의 높이를 맞추고, 누르면 초점을 반대편 버튼으로 옮깁니다. `≥1024px`에서 사이드바가 열려 있으면 상단 바 로고도 숨깁니다.
- 상단 바: `backdrop-filter: blur(12px)` 반투명 1겹 + `1px` 하단 헤어라인 + 브레드크럼 + `⌘K` 검색 + 글자 크기. 질문은 떠 있는 고양이와 채팅창(`#chat`)이 맡습니다.
  - `⌘K` 키캡은 `(hover: hover) and (pointer: fine)`일 때만 보입니다. 플랫폼 문자열로 판단하지 않습니다(iPadOS가 `MacIntel`로 보고되기 때문).
  - `320–479px`에서도 축약 브랜드 `Play-X`를 보이고(`#bar .smallbrand`의 `visibility: hidden` 제거), 아이콘만 있는 검색 버튼에는 `aria-label="가이드북 검색"`을 줍니다(예정 Phase 1a).

## 3. 히어로 쇼케이스 & 4열 카드
- 탁한 회청색 그라디언트 제거 → 밝은 미스트 표면(`--px-bg-grouped`/`--px-bg-canvas`) + `20px` 곡률 + `1px` 헤어라인 + 단일 `#1B64DA` CTA.
- 4열 썸네일 카드(`14px` 곡률)의 **이미지 위에 북마크 원형 버튼을 띄우지 않고**, 이미지 아래 제목 행 우측에 조용히 배치합니다.

## 4. 3계층 아이콘 · 스팟 에셋 규격 (`atlas/site/media/tier/`)
- 원본은 `assets/`(1300px 자동 변환 대상)가 아닌 `atlas/site/media/tier/`에 두고, 출력 파일명에 내용 해시를 포함한 `^images\/[a-z0-9-]+\.webp$` 규칙을 지킵니다.
- **Tier-1 (3D 스쿼클 7종)**: 알파 WebP q82, `144×144` 단일 2x(개당 ≤10 KB, 합계 ≤60 KB). 수준 선택 3개·홈 커리큘럼 4개(한 화면 1세트), `alt=""` + 가시 라벨 필수.
- **Tier-2 (3D 스팟 4종)**: 알파 WebP `480w` 단일 2x(개당 ≤40 KB, 합계 ≤160 KB), `loading="lazy" decoding="async"` + `width`/`height` 명시. 빈 보관함·검색 결과 없음·퀴즈 완주·팔로우 대화상자(한 화면 1개), `alt=""`.
- **Tier-3 (UI + SNS)**: 인라인 SVG(신규 파일 0). Lucide는 `stroke` **16/20/24px**만(`stroke-width: var(--px-icon-stroke)`, 기본 `1.6`). SNS 3종(Simple Icons CC0)은 별도 `fill` SVG로 `site/media/brand-icons.mjs` + `licenses/simple-icons-CC0.txt`로 관리(출처·단색·최소 크기 확인 전에는 채널명+외부링크 아이콘으로 제공).
- 금지 구역: 사이드바·상단 바·브레드크럼·버튼·목록 행·읽기 본문·카드 썸네일 위 Tier-1/2 배치 금지, 브랜드 다색·이모지 대체 금지.

## 5. 캐러셀 · 가로 스냅 레일 · 브레드크럼 (실제 라우트 15종)
- **자동 회전 캐러셀은 전 화면 금지**합니다.
- **가로 스냅 레일**: `767px` 이하 전문가 홈 커리큘럼 카드와 `introgenre` `.genrestrip`(8항목, `#topic/design/genres` 연결)에만 허용합니다. 3조건(항목 ≤12개 · 전체 보기 경로 존재 · 다음 항목 12~16% 노출), `IntersectionObserver` 끝 판정(scroll 이벤트 금지), 44px prev/next 버튼(키보드 포커스 접근 허용), ≤5개 mandatory 덱만 6px `aria-hidden` 도트 표시.
- **브레드크럼**: `<main>` 맨 위 H1 앞 `<nav aria-label="현재 위치"><ol>` + `aria-current="page"`. 상단 바 `.crumb`는 브랜드로 축소하고 본문 `.subline`은 제거합니다.
  - `#read/{id}`: PC 4단(`홈 › 분야 › 묶음 › 글`) / 태블릿 3단 / 모바일 2단. `#lexicon/{term}`: `홈 › 용어 백과`.
  - CSS `data-depth`로 리사이즈 재렌더 없이 절삭하며, 현재 항목 한 줄 ellipsis 예외는 본문 H1에 동일 전체 제목이 보일 때만 허용합니다.
  - `수준: 전문가 ▾` 스위처는 `<ol>` 밖 우측 묶음에 분리 배치합니다.

## 6. 초보자 커리큘럼 · 러닝 패스 · 퀴즈 · 팔로우 UX
- 상단 **4카드 커리큘럼 탭**(`기초이론`, `배포 원리`, `2D 기초`, `3D 기초`) — 자동 회전 캐러셀/화살표 없이 단일 히어로 패널과 5단 목차를 전환.
- **러닝 패스**: Blender 사전 렌더 정적 WebP 배경 + 인라인 SVG 경로(`stroke-dashoffset`) + 실제 `<ol><li><a aria-current="step">` 코드 버튼 노드. 강제 잠금 대신 권장 순서 표시.
- **3문항 · 별 3개 퀴즈**: `{q, choices, answer, why, ref:{id, anchor}}`. 기기 내 저장(`px-guide-learn`), 독립 앵커로 근거 원고 점프.
- **팔로우 유도 (`박준효` · `찰떡쌤`, 교사·일반 공개용)**:
  - 데이터 정본은 `site/content/v2/creators.json`(2명, 5채널: `박준효` Instagram `@odnaw.t`·Threads `@odnaw.t`, `찰떡쌤` Instagram `@chaltteokteacher`·Threads `@chaltteokteach`·YouTube `찰떡쌤`).
  - 진입 지점은 본문 푸터 1줄·사이드바 하단 `users` + 「만든 사람」(브랜드 아이콘 없음)·자료와 출처 1줄·(Phase 3) 퀴즈 별 3개 완주 본문 카드. **자동 모달·자동 시트 금지**.
  - 대화상자: ≥768px 440px 중앙 모달, <768px `85dvh` 바텀 시트. Esc·닫기·라우트 이동 시 포커스 복귀(모바일 드로어가 닫힌 상태면 상단 메뉴 버튼으로 복귀). `target="_blank" rel="noopener noreferrer"` + 숨김 `(새 창)`, 추적 파라미터·임베드 0(CSP 무변경).
  - Phase 3 완주 카드는 **실제 퀴즈 완료 이벤트** 기반, `px-guide-follow`로 30일/180일 쿨다운 및 `optOut`을 관리합니다.
- **프롬프트 빌더**: 1단계 로컬 칩 조립·복사(비용 0, CSP 무변경) → 2단계 브라우저 내장 모델 감지 → 3단계 `--with-ask` + Turnstile(승인 및 CSP 변경 필요).

## 7. 모바일 4탭 하단 내비 & 바텀 시트
- 하단 탭: `홈` · `목차` · `용어` · `보관함` (가로 높이 ≤ 480px에서 숨기고, 같은 4개 목적지를 목차 드로어에서 열 수 있게 보장).
- 목차 드로어가 열린 동안 하단 탭(`#tabbar`)은 `inert`로 두고, 드로어는 `align-self: stretch`로 화면 끝까지 늘려 마지막 항목(보관함)이 잘리지 않게 합니다(예정 Phase 1a, 320 · 844 폭 실측 결함).
- 빠른 이동(`#utility`): 모바일 `dvh` + `safe-area-inset-bottom` 반영 상향 바텀 시트, 드래그 핸들 + 닫기 버튼 명시.

## 8. Obsidian Atelier v2 풀블리드 풀인터랙티브 푸터 (`#siteFooter`)
- **사이드바-푸터 분리 (`#shell` Grid)**: `≥1024px`에서 `#nav`를 `position: sticky; height: 100dvh`로 전환해 본문 끝에서 자연 정지시키고, `#siteFooter`를 `#shell` 바깥 100% 풀블리드로 배치합니다(`body.gate-open`에서는 숨김, 모바일 드로어 개방 시 `#siteFooter.inert` 동기화).
- **시각·토큰 규격**: 모든 색상은 `tokens.css`의 `--px-footer-*` 시맨틱 토큰으로 관리합니다(래칫 0). 최하단 별도 바를 제거한 단일 수평 아키텍처(데스크톱 `≤220px`)와 좌측 정렬 이중 `SCHOOL-X` 워터마크(기본 `0.8~5.6%` 페이드 + 포인터 스포트라이트 범위 미세 각성)를 사용합니다.
- **풀인터랙티브 (`site/ui/v2/footer.js`)**: 포인터 스포트라이트(rAF 지수 감쇠, `hover: hover`·`pointer: fine` 한정, `IntersectionObserver` 오프스크린 정지, `prefers-reduced-motion` 정적 폴백), 제작자 아이콘 호버·포커스 시 라이브 핸들 리드아웃(`박준효` · `찰떡쌤`), 실시간 읽기 진행률 링 내장 맨 위로 버튼, 원클릭 현재 주소 복사 및 `say()` 토스트를 제공합니다.
- **모바일 압축 마감**: `≤767px`에서는 상단 1행(브랜드 ↔ 진행률 링) + 2열 컴팩트 벤토 제작자 그리드(`@container (max-width: 316px)`에서 초슬림 1열 가로 행 전환) + 하단 1행 액션·판권으로 구성하고, 고정 4탭 하단 여백을 `#siteFooter`에서 흡수합니다.

## 9. 하이브리드 절차·클리닉·조립기·확인표 컴포넌트 (`site/ui/v2/hybrid.js`)
- **적용 원칙**: 토스페이먼츠 Clarity(여백·1겹 표면·광학 좌측 정렬 0px 오차) + Stripe 결정 스펙 + Before/After 클리닉을 결합합니다. 중첩 테두리를 금지하고, 상세 배경과 데이터 계약은 [ADR-0006](../decisions/ADR-0006-hybrid-presentation-and-style-system.md)과 [style-guide.md](../content/style-guide.md)를 따릅니다.
- **상위 절차 화면 (`.px-step-cat`)**: 6단계 점프 레일(`.px-step-rail`) + 증상 진단 바(`.px-triage`, 6개 증상 선택 시 원인·지금 할 일·추천 글 링크 즉시 갱신) + 토스 스타일 세로 번호 스파인(`.px-step-spine`) + 통과 기준(`.px-step-gate`) + Stripe 2열(`>=1280px`)/1열 행 목록(`.px-step-rows`).
- **본문 확장 블록**:
  - **한눈에 보기 (`.px-q3`)**: 3항목 평면 분할 바. 현행 라벨은 예상 소요 · 준비물 · 끝나면 남는 것이고, 예정(Phase 1b)부터 `kind`별 라벨 표를 씁니다([style-guide.md](../content/style-guide.md) 4.1절). `max-height: 960px`(전자칠판 `1280×720` 포함)에서는 1줄로 압축합니다.
  - **실전 클리닉 (`.px-clinic`)**: 밑줄 탭(`.px-utabs`) + 1겹 헤어라인 50:50 분할(`모호한 시도` vs `조건을 보탠 요청`) + 딥네이비 복사 스테이지(`.px-stage-code`, `--px-surface-stage` 배경 + `--px-text-on-dark` 14.3:1 대비). 예정(Phase 1a)부터 2열 여부는 컨테이너 폭 `≥640px`로 정하고, 스마트폰 가로(`844×390`)처럼 폭이 충분하면 안쪽 여백만 줄여 2열을 유지합니다.
  - **칩 조립 빌더 (`.px-builder`)**: `request` 5요소 · `debug` 4요소 칩 토글(`aria-pressed`), 자유 입력칸 없이 실시간 누락 진단(`.px-bdiag`)과 조립 문장 원클릭 복사.
  - **판단·비교표 (`.px-spec`)**: 클리닉 미사용 6편의 3열 헤어라인 표(`<=767px`에서는 `data-col` 기반 세로 카드 전환). 세로 카드에서도 각 칸의 열 이름(`data-col`)을 화면과 보조기기에 함께 남기고, 첫 열은 12자 이하로 씁니다. 예정(Phase 1a)부터 열 수는 뷰포트가 아니라 컨테이너 폭(`≥600px` 3열)으로 정합니다.
  - **실행 완료 확인표 (`.px-checklist`)**: `playcheck` · `safecheck` · `handoff`용 진행 막대(`transform: scaleX`) + 체크 행(`role="checkbox"`) + `px-guide-progress` 로컬 저장 + 초기화 버튼. 공용 태블릿을 고려해 머리에 "이 기기에 저장됨" 안내를 두고 초기화 버튼은 체크 수와 관계없이 항상 보입니다(예정 Phase 1a).
  - **막힐 때 트러블슈터 (`.px-traps`)**: 네이티브 `<details class="px-trap">`(높이 애니메이션 0) 내부에 원인(`--px-warning-soft` + `--px-text-primary` AA 대비)·바로 푸는 방법·관련 글 링크를 2열 배치합니다. 예정(Phase 1a)부터 `verify`(고쳐졌는지 확인)를 세 번째 칸으로 보이고, `howto`가 없는 글은 독립 `traps`로 같은 컴포넌트를 그립니다.
  - **복사 실패 폴백**: 클립보드가 막힌 학교 관리 기기에서는 `.px-stage-code .px-stage-text`를 선택 상태로 만든 뒤 안내합니다(예정 Phase 1a. 지금은 `.px-stage-bar`의 부모에서 `<p>`를 찾아 선택에 실패합니다).

## 10. 전역 확장 컴포넌트 (예정 · [ADR-0007](../decisions/ADR-0007-global-hybrid-rollout.md))
데이터 계약은 [style-guide.md](../content/style-guide.md) 3~4절, 화면 크기별 동작은 [responsive.md](responsive.md)를 따릅니다.

### 10.1 글 머리 배치 순서 (`kind`별)
| `kind` | 위에서부터 |
|---|---|
| `do` | H1 → `meta` 띠 → 배너 → `quick` → `clinic`/`builder`/`panel` → 하는 순서 |
| `concept` | H1 → `meta` 띠 → **시연(`media`)** → `observe` → `quick` → `clinic`(`myth`) 또는 `panel` → 적용과 제약 |
| `tool` | H1 → `meta` 띠 → 배너 → `quick` → 적용과 제약 → 비교 `panel` |
| `service` | H1 → `meta` 띠 → **배너**(`sunset` · `age` · `terms` · `billing`) → `quick` → 3열 한도 `panel` → 적용과 제약 |

- `concept` 글은 시연을 확장 머리보다 먼저 둡니다. 태블릿 가로(`1024×768`)에서 시연이 첫 화면 밖으로 밀리지 않게 하기 위함입니다.
- `fit` / `risk`(적용과 제약 `.twopoints`)는 `do`를 뺀 세 성격에서 `extras`가 있어도 보입니다.

### 10.2 `meta` 띠
- H1 바로 아래 한 줄의 `caption` 크기 메타 행입니다: `확인한 판 · 확인일 YYYY-MM-DD`. 색은 `--px-text-muted`, 숫자는 `tabular-nums`.
- 표면·테두리를 더하지 않습니다(1겹 원칙). `checked`가 없으면 띠를 그리지 않습니다.

### 10.3 배너 3종 + 종료 예정
- 마크업은 `<aside aria-label="…">`입니다. 라벨: `연령 제한 안내`(`age`) · `과금 전환 안내`(`billing`) · `학교 약관 안내`(`terms`) · `서비스 종료 안내`(`sunset`). 정적 내용이므로 `role="alert"`를 쓰지 않습니다.
- 표면은 `--px-warning-soft` + 글자 `--px-text-primary`, 왼쪽 선과 Lucide 아이콘만 `--px-warning`입니다. 출처 링크(`src`)를 배너 안 끝에 둡니다.
- 여러 개면 `sunset` → `age` → `terms` → `billing` 순으로 같은 표면 안에 쌓고 상자를 겹치지 않습니다.
- `sunset`은 오늘 날짜와 비교해 "종료 예정(YYYY-MM)"과 "종료됨" 문구를 바꿉니다.

### 10.4 시연 관찰 포인트 (`observe`)
- 시연 바로 아래 "이 시연에서 볼 것" 목록(최대 3개). 각 줄은 조작부 이름(`control`, 굵게) + 보이는 변화(`see`)입니다.
- 시연을 감싸거나 덮지 않습니다. 12종 엔진·`concepts`·`optics` 시연의 크기와 조작은 그대로 둡니다.

### 10.5 `myth` 클리닉
- `.px-clinic`과 같은 50:50 분할이지만 라벨은 `오해` / `실제로는`이고, 오른쪽 칸은 딥네이비 복사 스테이지 대신 일반 표면입니다. 복사 버튼을 두지 않습니다.

### 10.6 C등급 간결 행
- `scope` 한 줄("이런 경우에만") → 적용과 제약 2열 → 비교 상대가 있으면 `versus` 한 줄. 클리닉·조립기·확인표와 장식용 안내 상자를 그리지 않습니다.

### 10.7 분야 첫 화면 (9개 분야 공통)
`renderTopicCategory()`(`hybrid.js`) 하나가 9개 분야를 모두 그립니다. 순서는 **제목 → 확인일 → 묶음 이동 단추 → 고르기 상자 → 묶음 띠**입니다.

- **묶음 띠**: 왼쪽에 설명과 판단 문장 상자, 오른쪽에 글 목록을 둡니다. 순서가 있는 `basics`는 번호와 `다음 단계 기준`(초록), 나머지는 묶음 아이콘과 `이럴 때 봅니다`(중립 표면)를 씁니다. `deploy`는 관리 범위가 넓어지는 순서라 번호를 씁니다. `1280px` 이상에서는 왼쪽 설명이 목록을 따라 내려옵니다.
- **글 한 줄**: 이름, 상태 표시(`flags`), `시연`, 그 글에만 있는 부품 이름(`badge`, 없으면 `clinic`과 `panel.rail`에서 읽음), 소개 문장, 한 줄 판단 순서입니다. 한 줄 판단은 글의 `quick`에서 하나만 읽습니다: `service` → `무료로 되는 것`, `tool` → `고를 때`, `concept` → `정할 값`.
- **고르기 상자**: 분야마다 먼저 필요한 방법을 앞에 두고 단추로 전환합니다. 방법이 하나면 단추를 그리지 않습니다.

| 분야 | 고르기 방법(앞이 처음 보이는 것) |
|---|---|
| `basics` · `design` | 막힌 증상 |
| `mechanics` | 막힌 증상 · 시연 |
| `art` · `frontend` · `platform` | 상황별 추천 · 막힌 증상 |
| `engine` | 상황별 추천 · 시연 · 막힌 증상 |
| `backend` | 공유 범위 · 상황별 추천 · 막힌 증상 |
| `deploy` | 관리 범위 5단계 · 상황별 추천 · 막힌 증상 |

- **막힌 증상**은 분야마다 6개입니다. `basics`는 직접 쓴 문장을, 나머지는 `[글, 함정 번호]`로 그 글의 함정(증상 · 원인 · 푸는 방법)을 그대로 읽습니다. 같은 문장을 두 곳에 적지 않습니다.
- 서비스 글이 있는 분야는 제목 아래에 `무료 한도와 요금 확인일`을 적습니다. 날짜는 글의 `meta.checked`에서 모읍니다.
- 데이터가 없는 칸을 빈 틀이나 지어낸 요약으로 채우지 않습니다. 개념 지도 그래프 · 별점 · 백분율 점수는 새로 만들지 않습니다.

### 10.8 `#compare`의 `versus` 줄
- 한 쌍마다 "이것을 고르는 조건 / 저것을 고르는 조건" 두 칸과 양쪽 출처를 둡니다. 문장은 `atlas/site/content/v2/versus.mjs` 한 곳에서 읽습니다. 출처는 칸마다 `근거 문서` 링크로 보이고 새 창에서 엽니다.
- 문장이 있는 쌍은 `tree.mjs`의 `pairs` 묶음 하나 이상에 들어 있어야 화면에서 고를 수 있습니다. 묶음 번호는 공개 주소라 새 묶음은 끝에만 더합니다.
- 컨테이너 폭 `≥560px`에서 2열, 그보다 좁으면 1열로 쌓습니다.

### 10.9 태블릿 가로 목차 칩 (`1024–1279px`)
- 우측 목차가 없는 구간에서 A등급 글은 H1 아래에 목차 칩 **1줄 · 최대 6개**를 둡니다. 칩은 터치 높이 `44px`, 넘치면 그 줄 안에서만 가로로 밀어 봅니다.
- 우측 목차(`≥1280px`)와 칩은 같은 6개 선별 결과를 씁니다(`mountReader()`가 `data-rail`을 지우지 않고 고름).
