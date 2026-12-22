---
id: content-style-guide
category: content
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/content/v2/extras.mjs
  - atlas/site/content/v2/guides.mjs
  - atlas/site/content/library.mjs
  - atlas/site/ui/catalog.js
  - atlas/site/ui/v2/hybrid.js
  - atlas/site/content/v2/terms.json
---

# 문체 · 어투 · 하이브리드 소개 규약

이 문서는 Play-X Studio 가이드북의 **단일 문체·소개 정본**입니다. `바이브 코딩 6단계`(17편) 1차 개편에서 검증한 **Stripe 결정 스펙 × Before/After 클리닉 × 토스페이먼츠 Clarity** 하이브리드 체계를 나머지 8개 분야 보강에도 그대로 적용합니다. 결정 배경은 [ADR-0006](../decisions/ADR-0006-hybrid-presentation-and-style-system.md)에 있습니다.

## 1. 어투와 문장 원칙
- **어미 통일 (간결한 합쇼체)**: 모든 공개 원고(본문, 단계 설명, 클리닉 Before/After 예시, 증상 진단, 확인표)는 **`~합니다`, `~입니다`**를 사용합니다. `library.mjs` 빌드 게이트가 `/(세요|어요|해요|까요|예요|이에요|해 줘)[.!?]/` 패턴을 자동 차단합니다.
- **사람 중심의 친절한 명확성**: AI에게 지시하듯 단답으로 끊거나 추상적인 수식어를 붙이지 않고, **누가·언제·무엇을 보고·어떻게 판정하는지**를 구체적인 행동과 수치로 적습니다.
  - 나쁜 예: "몇 분이면 깔끔하게 자연스러운 게임을 만들 수 있습니다."
  - 좋은 예: "10분 안에 **별 받기 30초**에서 시작·점수·종료 세 동작이 이어지는지 직접 눌러 확인합니다."
- **한 문장 한 개념 · 능동적 동사**: 문장은 1~2줄(40~65자)을 기본으로 하며, "압도적", "혁명적", "완벽한" 같은 과장 수식과 AI 상투어("~하는 것이 중요합니다", "다양한 기능을 활용하면")를 쓰지 않습니다.
- **구분자·숫자·크레딧**: 중점(`·`) 앞뒤 공백을 일관되게 유지하고 수치·단계 번호는 `tabular-nums`로 정렬합니다. 공식 크레딧은 **`박준효`** · **`찰떡쌤`**으로 표기합니다.

## 2. 인라인 강조(`**bold**`, `` `code` ``)와 Plain-Only 계약
`catalog.js`의 `rich()`는 **Escape-then-Transform** 순서로 `esc(s)` 이후에만 `**볼드**` → `<strong>`, `` `코드` `` → `<code>`를 치환합니다. 검색 색인(`o.search`), 용어 매칭(`topicsFor`), 질문 발췌(`excerpts`)와 빌드 문체 검사는 모두 `stripMarkup()`을 먼저 통과합니다.

| 구분 | 대상 필드 | 규칙 |
| --- | --- | --- |
| **강조 허용 (`rich`)** | `howto.steps[][1]`, `howto.traps[][1]`, `essay[][1]`, `extras.clinic.intro`, `cases[].bugs[]`, `cases[].verify[]`, `cases[].whyBody`, `builder.intro`, `builder.slots[].miss`, `builder.ready`, `panel.intro`, `panel.rows[][1..]`, `checks[][1]`, `trapsDetail[].cause/fix`, `promptCheck`, `stepTriage[].cause/action` | 한 항목당 `**강조**` 1~2개 절제 사용. 짝이 맞지 않으면 빌드 실패. |
| **Plain-Only (`esc`, 마크업 금지)** | `name`, `lead`, `fit`, `risk`, `prompt`, `howto.steps[][0]`, `howto.traps[][0]`, `tree.mjs` 제목·설명·통과기준, `extras.badge`, `extras.quick.*`, `clinic.title`, `cases[].label/bad/good/whyTitle`, `builder.title/rail/fallback`, `slots[].label/text`, `panel.title/rail`, `panel.cols[]`, `panel.rows[][0]`, `checks[][0]`, `stepTriage[].label` | `**`·`` ` `` 포함 시 `library.mjs` 빌드가 즉시 실패합니다. 목록·비교·복사문·색인에 원문 기호가 노출되는 사고를 원천 차단합니다. |

- **금지 글리프**: `Pretendard` 서브셋 폰트에 없는 이모지·원문자(`[✅❌⚠①②③④⑤]`)는 모든 필드에서 빌드 오류입니다. 상태·번호 표시는 Lucide 인라인 SVG와 일반 숫자(`1`, `1.1`)로 표현합니다.
- **경고 박스 대비 규칙 (WCAG AA)**: `--px-warning-soft` 배경 위 본문·제목은 반드시 `--px-text-primary`(15.24:1)를 사용하고, `--px-warning` 주황색은 왼쪽 강조선과 아이콘에만 씁니다.

## 3. `extras.mjs` Zero-Conflict 오버레이 계약
- 새 UI 확장 데이터(한눈에 보기 3항목, 클리닉, 조립기, 비교표, 체크리스트, 막힐 때 원인/해결)는 `records.json`에 섞지 않고 `atlas/site/content/v2/extras.mjs`에 분리 보관합니다.
- `library.mjs`는 허용 키(`badge`, `quick`, `clinic`, `builder`, `panel`, `checks`, `trapsDetail`, `promptCheck`)만 `o.extras`로 합성하며, 기존 본문 키(`name`, `lead`, `fit`, `risk`, `howto`, `essay`, `refs` 등)를 덮어쓰려 하면 빌드가 즉시 중단됩니다.
- **선택적 배치 원칙**: 모든 글에 똑같은 클리닉을 기계적으로 복제하지 않습니다.
  - 요청·범위·지침·디버깅처럼 **모호한 시도 vs 고친 요청** 대비가 핵심인 글 → `clinic` (실전 클리닉)
  - 도구·권한·비교·보안처럼 **기준표**가 더 직관적인 글 → `panel` (3열 판단·비교표)
  - 요소 누락 실험이 효과적인 글(`request`, `debug`) → `builder` (칩 조립기, 자유 입력칸 없이 폰트 서브셋 안전 유지)
  - 반복 점검 글(`playcheck`, `safecheck`, `handoff`) → `checks` (실행 완료 확인표, `px-guide-progress` 저장)
- **우측 목차 상한**: 하이브리드 글의 우측 `이 글에서` 레일 항목은 **최대 6개**를 넘기지 않습니다(`pages-check.cjs` 강제).

## 4. 4트랙 분야별 작성 기준 (전체 9개 분야 확장 규약)
나머지 8개 분야의 원고를 보강할 때 아래 4개 트랙에 맞춰 구조를 통일합니다.

| 트랙 | 대상 분야 | 필수 구조 | 권장 `extras.mjs` 확장 |
| --- | --- | --- | --- |
| **A · 절차** | `바이브 코딩 6단계` (`basics`) | `howto`(3~6단계 + `done` + `traps`) 필수, 6단계 세로 스파인 + 증상 진단 바 | `quick` + (`clinic` 또는 `panel`) + 선택적 `builder`/`checks` + `trapsDetail` |
| **B · 개념·원리** | `게임 설계`, `게임 기능 구현`, `그림·모델·소리` | 1문장 정의(`lead`) + 기존 인터랙티브/시각 시연 유지 + 언제 쓰고 무엇을 주의할지(`fit`/`risk`) | `quick` + 오해 vs 실제(`clinic` 또는 3열 `panel`) + 자주 겪는 실수(`trapsDetail`) |
| **C · 도구·엔진** | `엔진과 라이브러리`, `화면과 UI`, `앱 제작 도구` | 한 줄 역할(`lead`) + 선택 기준/제약(`fit`/`risk`) + 공식 문서 출처(`refs`) | `quick` + `panel`(언제 고르고 언제 갈아탈지 3열 비교표) + 복사 요청문(`promptCheck`) |
| **D · 저장·공개 서비스** | `저장과 서버`, `배포와 호스팅` | 무료 한도·학교망/개인정보 제약·공개 범위 명시 + 공식 문서 확인일(`refs`) | `quick` + `panel`(무료 구간·제약·주의점 3열 표) + 공개 전 점검(`checks`) |

## 5. 병렬 작업 경계 및 보호 규칙
- 글의 `id`와 `#read/<id>`, `#topic/<cat>/<slug>` 주소는 변경하지 않습니다.
- `atlas/site/content/v2/terms.json`은 별도 용어 백과 작업과 충돌하지 않도록 수정하지 않습니다.
- UI·토큰·레이아웃 코드는 `atlas/site/ui/**`에서 관리하고, 분야별 내용 보강은 원고 파일(`records.json`, `guides.mjs`, `extras.mjs`)과 출처 검증에 집중합니다.
