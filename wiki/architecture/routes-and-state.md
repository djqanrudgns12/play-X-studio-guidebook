---
id: arch-routes-and-state
category: architecture
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/ui/app.js
  - atlas/site/ui/catalog.js
  - atlas/site/ui/v2/reading-state.js
---

# 해시 라우트 & 상태 관리 계약

## 현행 라우트 (`app.js`)
- `home`, `scenes`, `contents`, `paths`, `saved`, `compare`, `sources`, `lexicon`, `recommend`, `read`, `topic`
- `shell` 객체에 등록된 키만 정상 라우트로 처리하며 나머지는 `missing`으로 분기합니다.

## Phase 1·3 예약 라우트 & 저장소 키
- `#level`: 수준 재선택 화면
- `#learn/basic/...`, `#learn/mid/...`: 초·중급자 커리큘럼 네임스페이스 예약
- 저장소 키(반드시 `try/catch` 래퍼 `readStore`/`saveStore` 경유):
  - 기존: `px-guide-save`, `px-guide-large`, `px-guide-recentV2`
  - 신규 예약: `px-guide-level`, `px-guide-learn`, `px-guide-follow`

## 딥링크 공존 & 알려진 선행 수정 항목
1. **게이트 표시 조건**: `home` 경로이면서 `px-guide-level`이 없을 때만 표시. `#read/…` 같은 공유 링크에는 절대 띄우지 않으며, 기존 `save`/`recentV2` 사용자는 자동으로 `expert`를 부여해 게이트를 건너뜁니다.
2. **전문가 버튼 렌더 & `#main` 조기 반환 순서**: `#home` 게이트의 「전문가」 선택은 `<a href="#home">`가 아닌 `<button>`으로 구현해 `pathNow=''` 후 명시적으로 `render()`합니다(`app.js:81`, `:197` 이중 차단 방지). 또한 스택 전환 시 `#main` 조기 반환을 `++revision` 앞으로 옮겨 진행 중 글 로딩 무효화·`aria-busy` 잔류 버그를 막습니다.
3. **`history.state` 병합 규칙**: 준비 중 카드의 Disclosure 펼침 상태를 홈 방문 기록에 저장할 때 기존 `history.state.context`(추천 선택 문맥)를 덮어쓰지 않고 병합합니다.
4. **`px-guide-follow` 상태 스키마**: `{ v: 1, shownAt: ms|null, dismissedAt: ms|null, engagedAt: ms|null, optOut: false }`. `recentV2`는 읽기 위치 저장소이므로 3편 방문 조건은 제외하고, 실제 퀴즈 완료 이벤트·`max(shownAt, dismissedAt)` + 30일·`engagedAt` + 180일·`!optOut` 조건으로 제어합니다. 저장 실패 시 현재 페이지 실행 중 1회로 제한합니다.
5. **퀴즈 근거 앵커 우선순위**: `#read/<id>` 뒤에 붙일 독립 안정 앵커 ID 계약과 `readingMemory.restore()`와의 스크롤 우선순위를 Phase 3에서 확정합니다.
