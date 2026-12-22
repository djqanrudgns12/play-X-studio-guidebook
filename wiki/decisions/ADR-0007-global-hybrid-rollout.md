---
id: adr-0007-global-hybrid-rollout
category: decisions
status: accepted
updated: 2026-12-22
code_refs:
  - atlas/site/content/library.mjs
  - atlas/site/content/tree.mjs
  - atlas/site/content/v2/extras.mjs
  - atlas/site/build/index.mjs
  - atlas/site/ui/app.js
  - atlas/site/ui/reading.js
  - atlas/site/ui/v2/reading-state.js
  - atlas/site/ui/load.js
  - atlas/site/ui/v2/hybrid.js
  - atlas/site/ui/v2/shell.css
  - atlas/site/ui/reading.css
  - atlas/site/pages-check.cjs
  - .github/workflows/pages.yml
---

# ADR-0007 · 하이브리드 소개 체계의 전역 확장 (9개 분야 · 특수 뷰 · 3축 반응형)

## 배경
- [ADR-0006](ADR-0006-hybrid-presentation-and-style-system.md)의 1차 적용(`바이브 코딩 6단계` 17편)을 나머지 8개 분야, 새 글 18편, 특수 뷰(홈·분야 상위·상황별 추천·도구 비교·목표별 읽기 순서·시연 모아 보기·용어 백과·전체 목차·보관함·자료와 출처)로 넓힙니다.
- 병행 중인 내용 보강 작업의 조사 결과(판·한도·확인일·종료 예정·연령 제한·함정·비교)를 받을 칸이 지금 틀에는 없습니다. `quick`과 `clinic`의 라벨도 절차 글용으로 고정돼 있습니다.
- 지금 렌더러를 그대로 넓히면 내용이 사라집니다. `extras`가 붙으면 `fit`/`risk` 상자가 숨겨지고(`app.js` `hasHybrid` 분기), `trapsDetail`은 `howto` 안에서만 그려지며, 확장 머리(`quick`·`clinic`·`panel`)가 시연보다 먼저 그려집니다.
- 뷰포트 실측(Chromium 12종 · WebKit 3종)에서 스마트폰 가로·태블릿 가로·전자칠판 화면의 잘림, 스크롤 갇힘, 44px 미달 터치 영역이 확인됐습니다.

## 결정

### 1. 분야 파일과 칸별 단일 출처
- 원고와 확장 데이터를 분야 파일 하나에 둡니다: `atlas/site/content/v2/fields/<분야>.mjs` 9개(`basics` · `design` · `mechanics` · `art` · `engine` · `frontend` · `platform` · `backend` · `deploy`). 각 파일은 `body`(원고 칸)와 `extras`(확장 칸)를 내보내고 `fields/index.mjs`가 모읍니다.
- 두 도구의 비교 문장은 `atlas/site/content/v2/versus.mjs` 한 곳에만 둡니다. 글 안의 비교 패널과 `#compare`가 같은 문장을 읽습니다.
- 지금 `extras.mjs`는 호환용 다시 내보내기(re-export)로 남깁니다.
- `library.mjs`에 빌드 검사 2종을 더합니다.
  - **칸별 단일 출처**: 같은 글의 같은 칸이 `records.json` · `teaching.mjs` · `guides.mjs` · `fields/*` 중 두 곳 이상에 있으면 빌드가 실패합니다(지금은 나중 값이 조용히 덮어씁니다).
  - **파일과 분류 일치**: `fields/<분야>.mjs`에 있는 글은 `tree.mjs`의 분류와 같아야 합니다.
- 확장 키를 늘릴 때는 질문 기능의 원고 수집기(`chat-sources.mjs`, 병행 작업)의 허용 키도 같은 커밋에서 맞춥니다.

### 2. 글 성격(`kind`) × 깊이(`depth`)
- 소개 방식은 분야가 아니라 **글마다** 정합니다. `kind`는 `do`(절차) · `concept`(개념·원리) · `tool`(도구·엔진) · `service`(저장·공개 서비스) 4종입니다. 예를 들어 그림 분야의 이미지·3D 생성 서비스 글은 `service`, 서버 분야의 위치·함수형 서버 설명 글은 `concept`입니다.
- `depth`(A · B · C)마다 쓸 수 있는 모듈 수를 정합니다(예산 표는 [style-guide.md](../content/style-guide.md) 4절).
- 확장 키는 기존 8종에 6종(`kind` · `depth` · `scope` · `meta` · `observe` · `traps`)을 더한 **14종**으로 닫습니다. `clinic.mode`(`request` · `myth`)와 `trapsDetail[].verify`를 기존 키에 더합니다. 필드 계약은 [style-guide.md](../content/style-guide.md) 3절이 정본입니다.

### 3. 넓히기 전에 고칠 결함 (P0 10건)
1. **문서·구현 치수 통일**: 사이드바 `244px`(`≥1280px`) · `236px`(`1024–1279px`), 본문 열 최대 `870px`(산문 `42~44em`), 우측 목차 `160px`(현행 `147px`). 레거시 변수 `--pad` · `--navH` · `--side`는 `--px-*`로 합칩니다.
2. **모바일 목차 드로어**: `align-self: stretch`를 주고, 드로어가 열린 동안 `#tabbar`를 `inert`로 두고 겹침 순서(z-index)를 정리합니다(320 · 844 폭에서 보관함 항목 잘림).
3. **본문 불러오기 복구**: `load.js`는 글 본문 스크립트의 등록이 실패하면 캐시에서 지워 다시 시도할 수 있게 합니다.
4. **320px 상단 바**: 검색 버튼에 `aria-label="가이드북 검색"`을 주고, `#bar .smallbrand`의 `visibility: hidden`을 없애 축약 브랜드 `Play-X`를 보입니다.
5. **`fit`/`risk` 보존**: `extras`가 있어도 `concept` · `tool` · `service` 글은 적용과 제약을 보여 줍니다.
6. **함정 분리**: `traps`와 `checks`를 `howto`와 따로 그리고 `verify`(고쳐졌는지 보는 법)를 표시합니다.
7. **시연 먼저**: `concept` 글은 시연(`media`)을 확장 머리보다 먼저 둡니다.
8. **우측 목차 6개 선별**: `mountReader()`(`reading.js`)는 `data-rail` 속성을 그대로 두고 표시할 6개만 우선순위로 고릅니다. 읽던 위치 복원(`readingMemory`)과 빠른 이동 시트(`reading-state.js`)가 쓰는 `data-rail`은 지우지 않습니다.
9. **복사 실패 폴백**: 클립보드가 막히면 `.px-stage-code .px-stage-text`를 찾아 선택합니다. 지금은 `.px-stage-bar`의 부모에서 `<p>`를 찾아 아무것도 선택하지 못한 채 안내만 띄웁니다.
10. **844×390 가로 화면**: 스크롤 갇힘을 없애고 모든 버튼을 `44px` 이상으로 맞춥니다.

### 4. 3축 반응형
- **폭**(5단 브레이크포인트)은 셸 구조만, **높이·방향**은 화면 점유(상단 바 높이·sticky·시연 높이)만, **컨테이너 폭**(`@container`)은 모듈 내부 열 수만 정합니다. 세부 계약은 [responsive.md](../design/responsive.md)를 따릅니다.

### 5. 성능 예산과 검증
- 초기 카탈로그 원본 `≤550 KB` / gzip `≤150 KB`, 초기 JS gzip 합계 `≤230 KB`, CSS gzip `≤40 KB`, 글 본문 하나 경고 `24 KB` / 실패 `48 KB`, 글꼴 경고 `300 KB` / 실패 `360,000 B`, `chapters` 확장 메타 gzip 증가 `≤8 KB`. 세부는 [build-and-csp.md](../architecture/build-and-csp.md)를 따릅니다.
- `pages-check.cjs` 필수 8케이스(뷰포트 7종)와 경계값 `±1px`을 CI(`pages.yml`)의 5번째 게이트로 넣습니다. Playwright WebKit은 실제 Safari가 아니므로 출시 전 실기기 검수를 따로 합니다.

### 6. 단계 순서
| 단계 | 범위 | 끝났다고 보는 기준 |
|---|---|---|
| **0** | 위키·`design.md` 정본화, `extras.mjs` → `fields/basics.mjs` 이관, 신규 키 스키마와 빌드 검사 | `pages-v2/` 산출물이 이관 전과 **바이트 단위로 같음**, 5대 게이트 통과 |
| **1a** | P0 10건, 3축 반응형 셸, 정본 치수 통일 | 8케이스 E2E와 경계값 `±1px` 통과, CI 5번째 게이트 편입 |
| **1b** | `kind` 4종 글 렌더러(라벨 표·`meta` 띠·배너·`observe`·`myth` 클리닉·독립 `traps`), 시범 10편(`phaser` `supabase` `react` `capacitor` `jump` `glb` `godot` `vite` `firebase` `imageai`) | 시범 10편 렌더 검사와 깊이 예산 검사 통과 |
| **2** | `backend` → `deploy`, 분야 상위 탭과 목록 상태 표시 | 요금·한도·연령 문장에 확인일과 출처가 붙음 |
| **3** | `engine` → `frontend` → `platform`, `versus.mjs`와 `#compare` 연결 | 비교표 33개가 양쪽 출처를 가진 `versus` 한 곳을 읽음 |
| **4** | `mechanics` → `design` → `art`, `#scenes` | 시연 관찰 포인트(`observe`)의 조작부가 실제 화면에 있음 |
| **5** | 새 글 18편, 오류 메시지 사전 70건, `terms.json` 보정, 목록 조립 O(N) 최적화, `PX_VERSION` 전 자산 해시, `#home`, 실기기 마감 | 전체 교차 검증과 실기기 검수 통과 |

- 서비스 분야를 먼저 하는 이유: 요금·한도·학교 약관이 틀리면 수업 당일 멈추므로 독자의 손해가 가장 큽니다.
- 분야 상위 탭과 특수 뷰는 **그 분야의 내용이 들어오는 단계에서 함께** 바꿉니다. 데이터 없이 패널부터 만들면 빈 틀이 되거나 지어낸 내용으로 채워지기 때문입니다.

### 7. 오류 메시지 사전 (구현 완료)
- 주소는 `#errors/<slug>`, 위치는 `홈 › 용어 백과 › 오류 메시지`입니다. 사이드바 항목(16개)은 늘리지 않습니다.
- 70건(`atlas/site/content/v2/errors.json`), 항목마다 원인 2~4개와 원인을 가르는 판별법(`이렇게 구분합니다` / `조치`), AI 질문 복사 스테이지, 피해야 할 행동·해결 확인을 둡니다. 상세 데이터 `scripts/errors.js`는 `#errors`를 처음 열 때만 불러옵니다.
- `⌘K` 검색과 사전 검색은 오류 문구의 대소문자·따옴표·경로·행/열 숫자를 정규화(HTTP 4xx/5xx 보존)해 맞춥니다.

### 구현 현황 (2026-12-22 기준)
- **완료(코드·인프라·검증·오류 사전)**: Phase 0b(`fields/` 9개 분할·`versus.mjs`·`library.mjs` 14키/SSOT/7대 금지선·바이트 동일 리팩터), Phase 1a(P0 10건·3축 반응형·CI 5번째 게이트·`±1px` 경계·200% 확대), Phase 1b(4-`kind` 통합 렌더러·일반 분야 진입 패널·`#compare` `versus` 스트립·`#scenes` `observe[0]` 투영), Phase 5 인프라(오류 메시지 사전 `#errors/<slug>` 70건·`⌘K` 정규화 검색·`catalog.js` O(N) 색인·`relatedTerms` 빌드 사전 계산·`PX_VERSION` 전 자산 해시).
- **완료(내용 보강 트랙, 2026-12-23)**: 9개 분야 글 185편, `versus.mjs`의 비교 문장, 용어 3,149개, 9개 분야가 함께 쓰는 첫 화면([components.md](../design/components.md) 10.7)이 들어왔습니다. 분야별로 달리 만들려던 진입 패널 5종은 하나의 틀과 고르기 방법 전환으로 바꿨습니다. 같은 자리에 같은 정보가 있어야 분야를 옮겨 다녀도 찾는 법을 다시 익히지 않기 때문입니다.

## 결과
- 내용 보강의 조사 항목이 각 칸으로 1:1 대응됩니다(대응표는 [style-guide.md](../content/style-guide.md) 5절).
- 글 `id`, `#read/<id>` 공유 링크, 옛 분류 주소(`moved`), 읽기 기록(`px-guide-*`)은 그대로 유지합니다.
- 사이드바 항목 수(16개)와 CSP는 바뀌지 않습니다.

## 버린 대안
- **`extras/` 분야 디렉터리만 나누기**: 원고(`records.json`)와 확장 데이터가 계속 두 곳에 남아 같은 글을 두 작업이 동시에 고치는 충돌이 그대로입니다.
- **분야 = 트랙 고정**: 그림 분야의 생성 서비스나 서버 분야의 개념 글이 맞지 않는 라벨을 받습니다.
- **Phase 1에서 특수 뷰 9종과 분야 상위 탭 일괄 개편**: 데이터가 없는 상태의 패널은 빈 틀이 됩니다.
- **`quick` 라벨을 글마다 자유롭게 쓰기**: 168편에서 라벨이 흩어집니다. `kind`별 고정 키와 UI 라벨 표 하나로 정합니다.
- **`meta`에 `limits` · `volatile` · `ageNotice` 칸 따로 두기**: 한도는 `service` 패널, 변동성은 `checked`로 충분합니다. 배너 종류를 3종(`age` · `billing` · `terms`)과 `sunset`으로 닫아 남발을 막습니다.
- **사이드바에 오류 메시지 사전 항목 추가**: 16개 상한을 깹니다. 용어 백과의 하위 주소로 둡니다.
