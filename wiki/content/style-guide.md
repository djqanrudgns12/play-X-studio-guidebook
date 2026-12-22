---
id: content-style-guide
category: content
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/content/v2/extras.mjs
  - atlas/site/content/v2/guides.mjs
  - atlas/site/content/library.mjs
  - atlas/site/content/tree.mjs
  - atlas/site/ui/catalog.js
  - atlas/site/ui/v2/hybrid.js
  - atlas/site/content/v2/terms.json
---

# 문체 · 어투 · 하이브리드 소개 규약

이 문서는 Play-X Studio 가이드북의 **단일 문체·소개 정본**입니다. `바이브 코딩 6단계`(17편) 1차 개편에서 검증한 **Stripe 결정 스펙 × Before/After 클리닉 × 토스페이먼츠 Clarity** 하이브리드 체계를 9개 분야 전체로 넓히는 계약을 담습니다. 결정 배경은 [ADR-0006](../decisions/ADR-0006-hybrid-presentation-and-style-system.md)과 [ADR-0007](../decisions/ADR-0007-global-hybrid-rollout.md)에 있습니다.

> 상태 표기: **현행**은 지금 코드가 강제하는 것, **예정(Phase N)**은 ADR-0007 단계에서 구현할 계약입니다. 아직 없는 파일은 링크 없이 경로만 적습니다.

## 1. 어투와 문장 원칙
- **어미 통일 (간결한 합쇼체)**: 모든 공개 원고(본문, 단계 설명, 클리닉 예시, 증상 진단, 확인표)는 **`~합니다`, `~입니다`**를 씁니다. `library.mjs` 빌드 게이트가 `/(세요|어요|해요|까요|예요|이에요|해 줘)[.!?]/`를 차단합니다(현행).
- **사람 중심의 친절한 명확성**: AI에게 지시하듯 단답으로 끊지 않고 **누가·언제·무엇을 보고·어떻게 판정하는지**를 행동과 수치로 적습니다.
  - 나쁜 예: "몇 분이면 깔끔하게 자연스러운 게임을 만들 수 있습니다."
  - 좋은 예: "10분 안에 **별 받기 30초**에서 시작·점수·종료 세 동작이 이어지는지 직접 눌러 확인합니다."
- **한 문장 한 개념 · 능동적 동사**: 문장은 1~2줄(40~65자)을 기본으로 합니다. "압도적", "혁명적", "완벽한" 같은 과장과 "~하는 것이 중요합니다", "다양한 기능을 활용하면" 같은 상투어를 쓰지 않습니다. 기계로 막는 목록은 6절에 있습니다.
- **조사에 없는 빈도 표현 금지**: "가장 흔한", "많이", "대부분"은 근거 자료가 그 빈도를 말할 때만 씁니다.
- **구분자·숫자·크레딧**: 중점(`·`) 앞뒤 공백을 일관되게 두고 수치·단계 번호는 `tabular-nums`로 정렬합니다. 공식 크레딧은 **`박준효`** · **`찰떡쌤`**입니다.

## 2. 인라인 강조(`**bold**`, `` `code` ``)와 Plain-Only 계약
`catalog.js`의 `rich()`는 **Escape-then-Transform** 순서로 `esc(s)` 이후에만 `**볼드**` → `<strong>`, `` `코드` `` → `<code>`를 바꿉니다. 검색 색인(`o.search`), 용어 매칭(`topicsFor`), 질문 발췌(`excerpts`), 빌드 문체 검사는 모두 `stripMarkup()`을 먼저 거칩니다.

| 구분 | 대상 필드 | 규칙 |
| --- | --- | --- |
| **강조 허용 (`rich`)** | `howto.steps[][1]`, `howto.traps[][1]`, `essay[][1]`, `clinic.intro`, `cases[].bugs[]`, `cases[].verify[]`, `cases[].whyBody`, `builder.intro`, `builder.slots[].miss`, `builder.ready`, `panel.intro`, `panel.rows[][1..]`, `checks[][1]`, `trapsDetail[].cause/fix/verify`, `promptCheck`, `stepTriage[].cause/action` · **신규** `observe[].see`, `traps[].cause/fix/verify`, `meta.notice.text` | 한 항목당 `**강조**` 1~2개. 짝이 맞지 않으면 빌드 실패. |
| **Plain-Only (`esc`, 마크업 금지)** | `name`, `lead`, `fit`, `risk`, `prompt`, `howto.steps[][0]`, `howto.traps[][0]`, `tree.mjs` 제목·설명·판단 문장, `badge`, `quick.*`, `clinic.title`, `cases[].label/bad/good/whyTitle`, `builder.title/rail/fallback`, `slots[].label/text`, `panel.title/rail`, `panel.cols[]`, `panel.rows[][0]`, `checks[][0]`, `stepTriage[].label` · **신규** `kind`, `depth`, `scope`, `meta.version`, `meta.checked`, `meta.sunset.*`, `observe[].control`, `traps[].symptom` | `**`·`` ` ``가 있으면 빌드가 실패합니다. 목록·비교·복사문·색인에 기호가 새는 사고를 막습니다. |

- 신규 키는 **기본적으로 마크업 금지**이고, 위 표의 강조 허용 칸만 예외입니다.
- **금지 글리프**: 서브셋 서체에 없는 이모지·원문자(`[✅❌⚠①②③④⑤]`)는 모든 필드에서 빌드 오류입니다. 상태·번호는 Lucide 인라인 SVG와 일반 숫자(`1`, `1.1`)로 표현합니다.
- **경고 상자 대비 (WCAG AA)**: `--px-warning-soft` 배경 위 글자는 `--px-text-primary`(15.24:1)만 쓰고, `--px-warning` 주황은 왼쪽 선과 아이콘에만 씁니다.

## 3. 확장 키 14종 계약
### 3.1 파일과 단일 출처
- **현행**: 확장 데이터는 `atlas/site/content/v2/extras.mjs`에 두고, `library.mjs`가 허용 키만 `o.extras`로 합칩니다. 기존 원고 키를 덮어쓰면 빌드가 멈춥니다.
- **예정(Phase 0)**: 분야 파일 `atlas/site/content/v2/fields/<분야>.mjs` 9개가 `body`(원고 칸: `lead` · `fit` · `risk` · `essay` · `howto` · `refs` · `next`)와 `extras`(확장 칸)를 함께 내보내고 `fields/index.mjs`가 모읍니다. `extras.mjs`는 호환용 다시 내보내기로 남습니다.
  - **칸별 단일 출처**: 같은 글의 같은 칸이 `records.json` · `teaching.mjs` · `guides.mjs` · `fields/*` 중 두 곳 이상에 있으면 빌드 실패.
  - **파일과 분류 일치**: `fields/<분야>.mjs`의 글은 `tree.mjs` 분류와 같아야 합니다.
  - 이관 첫 커밋은 `pages-v2/` 산출물이 **바이트 단위로 같아야** 합니다.
  - 허용 키를 늘리면 질문 기능의 원고 수집기(`chat-sources.mjs`)의 허용 키도 같은 커밋에서 맞춥니다.

### 3.2 키 목록
| 키 | 상태 | 형태 | 규칙 |
|---|---|---|---|
| `badge` | 현행 | 문자열 | **상태**(예: 종료 예정)나 **그 글에만 있는 모듈**(예: `5요소 빌더`, `권한 경계표`)만. 평가어(추천·인기·필수) 금지 |
| `quick` | 현행 → 확장 | `{ <kind별 키 3개> }` | 칸마다 30자 이하(빌드 강제). 키는 4.1절 표로 고정 |
| `clinic` | 현행 → 확장 | `{ title, intro?, mode?, cases[] }` | `mode`: `request`(기본) · `myth`. 4.3절 |
| `panel` | 현행 | `{ title, intro?, rail?, cols[], rows[][] }` | 3열 표는 첫 열 12자 이하. `service`는 4.1절 고정 열 |
| `builder` | 현행 | `{ title, intro, rail?, slots[], ready, fallback }` | 칩 토글만, 자유 입력칸 금지 |
| `checks` | 현행 | `[[항목, 설명]]` | `px-guide-progress`에 저장. 예정(Phase 1a)부터 `howto` 없이도 그려짐 |
| `trapsDetail` | 현행 → 확장 | `[{ cause, fix, verify, link? }]` | `howto.traps`와 **길이가 같아야** 합니다(빌드 검사). `verify` 추가 |
| `promptCheck` | 현행 | 문자열 | 복사 요청문 아래 점검 한 줄 |
| `kind` | 신규 | `'do'·'concept'·'tool'·'service'` | 글마다 명시합니다. 분야로 추정하지 않습니다 |
| `depth` | 신규 | `'A'·'B'·'C'` | 4.2절 모듈 예산을 빌드가 검사 |
| `scope` | 신규 | 문자열 1줄 | **C등급 전용** "이런 경우에만" 한 줄 |
| `meta` | 신규 | `{ version?, checked, sunset?, notice? }` | 4.4절 |
| `observe` | 신규 | `[{ control, see }]` 3개 이하 | `concept` 시연 관찰 포인트. `control`은 시연 화면에 실제로 있는 조작부 이름과 같아야 하며 브라우저 검사가 확인 |
| `traps` | 신규 | `[{ symptom, cause, fix, verify, link? }]` | `howto`가 **없는** 글의 독립 트러블슈터. `howto`가 있는 글은 `howto.traps` + `trapsDetail`을 씁니다 |

### 3.3 분야 첫 화면에 쓰는 문장
- `tree.mjs`의 소분류는 `[id, 이름, 글 목록, 이 묶음에서 얻는 것, 판단 문장, 아이콘]`입니다. 판단 문장은 순서가 있는 분야에서 "여기까지 됐으면 다음으로"를, 나머지 분야에서 **독자가 지금 놓인 상황**을 한 문장으로 적습니다.
  - 좋은 예: "완성한 웹 퀴즈를 교실 PC에 설치해 실행하려고 합니다."
  - 나쁜 예: "데스크톱 앱 도구를 알아봅니다."(누가 언제 보는지 없음)
- `fields/<분야>.mjs`의 `triage`는 `['글 id', 함정 번호]` 6개입니다. 글 밖에서 읽어도 뜻이 통하는 함정을 고르고, 묶음마다 하나 이상 고르게 넣습니다.

## 4. 글 성격(`kind`) × 깊이(`depth`)
### 4.1 `quick` 세 칸: `kind`별 고정 키
라벨은 글마다 쓰지 않고 UI의 라벨 표 하나에서 정합니다. 글은 키에 값만 넣습니다.

| `kind` | 키 → 화면 라벨 | 값을 쓰는 꼴 | 주로 쓰는 분야 |
|---|---|---|---|
| `do` | `time` 예상 소요 · `prep` 준비물 · `output` 끝나면 남는 것 | 시간 · 준비할 것 · 눈에 보이는 결과물 | `basics`, `howto`가 있는 `mechanics` 글 |
| `concept` | `scene` 쓰이는 장면 · `decide` 정해야 할 것 · `myth` 헷갈리기 쉬운 점 | 게임 속 장면 · 만드는 사람이 고를 값 · 오해 한 줄 | `design`, `mechanics`, `art`, 서버 개념 글 |
| `tool` | `pick` 고르는 경우 · `avoid` 피하는 경우 · `device` 학교 기기에서 | 조건 한 개 · 조건 한 개 · 기기·설치 제약 | `engine`, `frontend`, `platform` |
| `service` | `free` 무료로 되는 것 · `over` 한도를 넘으면 · `school` 학교에서 쓸 때 | 무료 범위 · 넘었을 때 생기는 일 · 연령·계정·학교망 제약 | `backend`, `deploy`, 그림 생성 서비스 글 |

- `service`의 무료 한도 상세와 30명 수업 환산은 `quick`이 아니라 **3열 `panel`**에 씁니다. 열은 `[항목, 무료 한도·요금제, 30명 수업에서는]`으로 고정하고, 환산 칸에는 계산식과 가정(누가 몇 번 하는지)을 함께 적습니다.

### 4.2 깊이별 모듈 예산
| `depth` | 반드시 있는 것 | 쓸 수 있는 것 | 쓰지 않는 것 |
|---|---|---|---|
| **A** | `quick`, 함정 3개 이상, `essay` | 대화형 모듈(`clinic` · `builder` · `checks`) **합계 2개 이하**, `panel`, `observe`, `meta` | 대화형 모듈 3개 이상 |
| **B** | `quick`, 함정 2개 이상 | `clinic`과 `panel` 중 **하나**, `observe`, `meta` | `builder`, `checks`, `clinic`과 `panel` 동시 사용 |
| **C** | `scope` 또는 `quick`, `fit` / `risk` | 비교 상대가 있으면 `versus`를 읽는 비교 `panel`, 근거가 있는 `meta` 배너·`sunset` | `clinic`, `builder`, `checks`, 장식용 안내 상자 |

- 분량은 결과로 확인할 뿐 채우려고 늘리지 않습니다. 해당 없는 칸은 비워 둡니다.
- 이미 실시간 시연·`deliveryTool`·`flow` 구성도가 있는 글에는 **그 내용과 겹치는** `panel`·`clinic`을 더하지 않습니다.
- `fit` / `risk`(적용과 제약)는 `concept` · `tool` · `service` 글에서 숨기지 않습니다(예정 Phase 1a, 지금은 `extras`가 있으면 숨겨짐).

### 4.3 클리닉 두 모드
- **`request`(기본)**: `모호한 시도` → `조건을 보탠 요청`. 고친 요청은 딥네이비 복사 스테이지에 둡니다. 요청·범위·지침·디버깅 글에 씁니다.
- **`myth`**: `오해` → `실제로는`. `bad`는 오해 문장, `bugs`는 그렇게 믿을 때 생기는 일, `good`은 실제 동작, `verify`는 시연이나 화면에서 확인하는 방법입니다. **복사 버튼을 두지 않습니다**(오해를 복사하게 만들지 않음). `concept` 글에 씁니다.

### 4.4 `meta` 띠와 배너
- `version`: 확인한 판(값과 출처). `checked`: 확인일(`YYYY-MM-DD`, 필수).
- `notice`: `{ type, text, src }`. `type`은 **`age`(연령 제한) · `billing`(과금 전환) · `terms`(학교 약관)** 3종만 허용합니다.
- `sunset`: `{ date, text, src }`. 화면은 실행 시점의 오늘 날짜와 `date`를 비교해 "종료 예정"과 "종료됨" 문구를 바꿉니다.
- 모든 `src`는 같은 글의 `refs`에 실제로 있는 항목을 가리켜야 하며 빌드가 검사합니다.
- 오래된 `checked`는 빌드 **경고**로만 알려 재확인 목록에 올립니다(실패 아님).
- 확인일을 `panel.intro` 끝에 적던 임시 방식은 `meta.checked`로 옮깁니다.

## 5. 조사 항목 → 칸 대응표
내용 보강 작업의 항목별 조사 파일은 아래 칸으로 1:1 옮깁니다. 칸에 맞지 않는 내용은 지어내 채우지 않고 비워 둡니다.

| 조사 항목 | 들어갈 칸 |
|---|---|
| `checked` | `meta.checked` |
| `version` | `meta.version` |
| `fit[].when` / `avoid[].when`·`instead` | `fit` / `risk`, `tool`의 `quick.pick` / `quick.avoid`, `concept`의 `quick.scene` |
| `limits` | `service`의 `quick.free` / `quick.over`, 3열 `panel`(`effect`는 `30명 수업에서는` 열) |
| `school` | `quick.school` 또는 `quick.device`, 근거가 약관·연령이면 `meta.notice`(`age` · `terms`) |
| `facts` (과금 전환·서비스 종료) | `meta.notice`(`billing`), `meta.sunset` |
| `facts[].why` | `essay` 심화 해설, `concept`의 `quick.decide` |
| `facts` 중 오해를 바로잡는 것 | `clinic`(`mode: 'myth'`), `concept`의 `quick.myth` |
| `asks` (`bad` · `breaks` · `good` · `check`) | `clinic`(`mode: 'request'`)의 `bad` · `bugs` · `good` · `verify` |
| `start` (`do` · `how` · `expect`) | `howto.steps`, `do`의 `quick` |
| `pitfalls` (`symptom` · `cause` · `fix` · `verify`) | `howto`가 있으면 `howto.traps`(증상) + `trapsDetail`(원인·조치·확인), 없으면 `traps` |
| `versus` (`pick_this` · `pick_that`, 양쪽 출처) | `atlas/site/content/v2/versus.mjs`(예정) → 비교 `panel`과 `#compare` |
| `sources` | `refs` |
| `current_errors` | 칸 없음. 원고를 고치는 목록으로만 씁니다 |

## 6. AI 상투 방지 7대 금지선
| # | 금지 | 막는 방법 |
|---|---|---|
| 1 | 같은 문장이 3편 이상에 반복 | 빌드 검사(`stripMarkup()` 뒤 문장 단위 비교) |
| 2 | 근거 없는 평가어 `강력` · `유연` · `간편` · `손쉽` · `직관적` · `다양한` · `풍부한` | 빌드 검사. 쓰려면 같은 문장에 수치나 조건을 적고 문장을 바꿉니다 |
| 3 | 시연에 없는 조작부를 가리키는 `observe` | 브라우저 검사가 `observe[].control` 존재를 확인 |
| 4 | 3열 표 첫 열이 12자를 넘음 | 빌드 검사 |
| 5 | `별 받기 30초` 공통 예제를 모든 분야에 복제 | `basics` · `mechanics`까지만 사용. 다른 분야는 그 분야의 실제 장면을 씁니다 |
| 6 | 평가·장식용 `badge` | 상태와 고유 모듈만 허용(3.2절) |
| 7 | 새 별점 · 백분율 점수 · 개념 지도 그래프 | 만들지 않습니다. 기존 순위(`rankings.mjs`)는 유지합니다 |

## 7. 병렬 작업 경계 및 보호 규칙
- 글의 `id`와 `#read/<id>`, `#topic/<cat>/<slug>` 주소는 바꾸지 않습니다. 합치거나 줄이는 글도 주소는 살립니다.
- 사이드바 항목 수(16개)는 늘리지 않습니다. 새 글은 기존 소분류 안에 넣습니다.
- `atlas/site/content/v2/terms.json`은 별도 용어 백과 작업과 겹치지 않는지 확인한 뒤에만 고칩니다.
- UI·토큰·레이아웃 코드는 `atlas/site/ui/**`에서, 분야별 내용은 분야 파일과 출처 검증에서 관리합니다. 분야 하나를 끝낼 때마다 5대 검사를 거쳐 따로 올립니다.
