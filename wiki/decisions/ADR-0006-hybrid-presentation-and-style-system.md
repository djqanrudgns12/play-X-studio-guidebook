---
id: adr-0006-hybrid-presentation-and-style-system
category: decisions
status: accepted
updated: 2026-12-22
code_refs:
  - atlas/site/ui/v2/hybrid.js
  - atlas/site/ui/v2/components.css
  - atlas/site/ui/tokens.css
  - atlas/site/ui/catalog.js
  - atlas/site/ui/app.js
  - atlas/site/ui/reading.js
  - atlas/site/ui/v2/reading-state.js
  - atlas/site/content/library.mjs
  - atlas/site/content/v2/extras.mjs
  - atlas/site/content/v2/guides.mjs
---

# ADR-0006 · 토스페이먼츠 Clarity × Stripe 스펙 × 클리닉 하이브리드 소개 체계

## 배경
- 기존 글 소개 화면은 문체가 간결한 대신 맥락과 절차의 연결이 얇아 "AI에게 전달하는 메모"처럼 읽히는 구간이 많았습니다.
- 상위 절차 페이지(`#topic/basics`)에서 6단계의 흐름·통과 기준·지금 겪는 증상별 진입점이 한눈에 드러나지 않아 어디서부터 읽어야 할지 파악하기 어려웠습니다.
- 본문 내부에서 핵심 용어 강조, 모호한 요청과 조건을 보탠 요청의 대비, 체크리스트·오류 원인 풀이가 평면 텍스트에 섞여 위계가 약했습니다.
- 중첩된 테두리 박스를 늘리면 오히려 시선이 분산되므로, 토스페이먼츠 개발자 문서의 여백·단일 표면·광학 좌측 정렬 원칙과 Stripe 스펙의 2열 구조, Before/After 클리닉의 실전 교정력을 결합할 필요가 있었습니다.

## 결정
1. **하이브리드 레이아웃 & 시각 원칙 (`hybrid.js`, `components.css`, `tokens.css`)**
   - **중첩 테두리 0 · 광학 좌측 정렬**: H1, 3항목 요약 바(`.px-q3`), 클리닉/조립기/비교표, 하는 순서의 좌측 기준선을 0px 오차로 맞춥니다.
   - **상위 6단계 화면 (`renderTopicCategory`, 2026-12-23부터 9개 분야 공용)**: 상단 6단계 점프 레일 + 증상 진단 바(6개 대표 증상 → 원인/할 일/바로 열 글) + 토스 스타일 세로 번호 스파인(1~6) + 통과 기준 + 2열(`>=1280px`)/1열 스펙 목록으로 구성합니다.
   - **본문 확장 모듈 (`renderHybridArticleHead`, `renderHybridHowto`, `renderHybridPrompt`)**:
     - 한눈에 보기 3항목(예상 소요 · 준비물 · 끝나면 남는 것)
     - 선택적 실전 클리닉(1겹 헤어라인 50:50 분할, 밑줄 탭, 딥네이비 `--px-surface-stage` 복사 스테이지) 또는 3열 판단·비교표(`.px-spec-table`)
     - 칩 조립 빌더(`request` 5요소 · `debug` 4요소 — 자유 입력칸 대신 칩 토글로 폰트 서브셋 안전 유지 및 실시간 누락 경고)
     - 실행 완료 확인표(`playcheck` · `safecheck` · `handoff`, `px-guide-progress` 로컬 저장)
     - 네이티브 `<details>` 기반 `막힐 때` 트러블슈터(원인·바로 푸는 방법·관련 글 링크, 높이 애니메이션 0)
   - **우측 목차 상한**: 하이브리드 글은 우측 `이 글에서` 항목을 6개 이하로 제한합니다.
2. **안전한 인라인 마크업 & 빌드 강제 (`catalog.js`, `library.mjs`)**
   - `rich()`는 반드시 `esc()` 직후에만 `**bold**`와 `` `code` ``를 치환합니다.
   - 목록·제목·검색·복사문 등에 마크업이 새지 않도록 Plain-Only 필드 집합을 `library.mjs`에서 빌드 시 강제합니다.
   - 금지 글리프(`[✅❌⚠①②③④⑤]`)와 비합쇼체 어미를 `stripMarkup()` 이후 자동 차단합니다.
3. **Zero-Conflict 데이터 분리 (`extras.mjs`)**
   - 확장 데이터는 `atlas/site/content/v2/extras.mjs`에만 추가하며, 기존 원고 키(`records.json`)를 덮어쓰는 충돌은 빌드에서 차단합니다.
   - 1차 파일럿으로 `바이브 코딩 6단계` 17편 전체를 **별 받기 30초** 공통 교실 예제로 일관 개편하고, 나머지 8개 분야의 4트랙 기준을 [style-guide.md](../content/style-guide.md)에 확정합니다.
   - **갱신 메모 (2026-12-22, [ADR-0007](ADR-0007-global-hybrid-rollout.md))**: 전역 확장에서 이 오버레이 구조를 분야 파일(`atlas/site/content/v2/fields/<분야>.mjs`, 원고 `body` + 확장 `extras`)로 옮기고 `extras.mjs`는 호환용 다시 내보내기로 남깁니다. "4트랙 = 분야" 대응은 글 단위 `kind`(`do` · `concept` · `tool` · `service`) × `depth`(A · B · C)로 바뀌었고, 확장 키는 14종으로 닫혔습니다. 충돌 차단도 "기존 원고 키 덮어쓰기 금지"에서 **칸별 단일 출처 검사**로 넓어집니다.
4. **WCAG AA 대비 & 토큰 래칫 0 유지**
   - `--px-warning-soft` 위 텍스트는 `--px-text-primary`(15.24:1)로 고정하고 주황색은 아이콘·좌측 선에만 사용합니다.
   - 신규 스테이지·상태 테두리 토큰 7종을 `tokens.css`에 추가해 원시 색상 하드코딩 0건을 유지합니다.

## 결과
- `바이브 코딩 6단계` 상위 탭과 17편 전수가 5대 검증 게이트(빌드 · `check-public` · `verify-design-tokens` · `lint-wiki` · `pages-check.cjs`) 및 PC 1440 / 랩톱 1100 / 모바일 390 시각 검수를 통과했습니다.
- 기존 글 `id`, 공유 링크(`#read/...`), 옛 분류 리다이렉트(`moved`), `terms.json`과의 하위 호환이 100% 유지됩니다.
- 나머지 8개 분야 내용 보강 작업은 [style-guide.md](../content/style-guide.md)의 `kind` × `depth` 규약과 확장 키 계약을 따라 병행·확장합니다(전역 확장 순서는 [ADR-0007](ADR-0007-global-hybrid-rollout.md)).

## 버린 대안
- **모든 글에 동일한 Before/After 클리닉 일괄 삽입**: 도구 비교·권한 경계·되돌리기 비교 글에는 억지 대비가 되어 정보 밀도를 떨어뜨리므로 3열 비교표(`panel`)와 선택 배치했습니다.
- **프롬프트 빌더에 자유 텍스트 입력칸 넣기**: 서브셋 폰트 범위 밖 문자·복잡도 증가 우려가 있어, 칩 토글 + 즉시 복사 방식으로 단순·안전하게 유지했습니다.
- **기존 `records.json` 필드에 확장 스키마 병합**: 병렬 원고 작업과 병합 충돌 위험이 커 `extras.mjs` 오버레이 분리 구조를 채택했습니다.
