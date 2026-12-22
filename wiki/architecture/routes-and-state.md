---
id: arch-routes-and-state
category: architecture
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/ui/app.js
  - atlas/site/ui/catalog.js
  - atlas/site/ui/load.js
  - atlas/site/ui/reading.js
  - atlas/site/ui/v2/reading-state.js
---

# 해시 라우트 & 상태 관리 계약

## 현행 라우트 (`app.js`)
- `home`, `scenes`, `contents`, `paths`, `saved`, `compare`, `sources`, `lexicon`, `errors`, `recommend`, `read`, `topic`
- `shell` 객체에 등록된 키만 정상 라우트로 처리하며 나머지는 `missing`으로 분기합니다.

## 오류 메시지 사전 `#errors/<slug>` (현행 · [ADR-0007](../decisions/ADR-0007-global-hybrid-rollout.md))
- 용어 백과의 하위 주소입니다. 브레드크럼은 `홈 › 용어 백과 › 오류 메시지`(상세 화면은 4단으로 오류 문구 추가)이고 **사이드바 항목(16개)은 늘리지 않습니다**. `#errors`(slug 없음)는 사전 목록입니다.
- 데이터는 `atlas/site/content/v2/errors.json`(70건), 화면 상세 데이터는 `scripts/errors.js`로 처음 열 때만 불러옵니다(`PX_LOAD.script`).
- 항목마다 원인 2~4개와 판별법(`이렇게 구분합니다` / `조치`), 딥네이비 AI 질문 복사 스테이지, 피해야 할 행동·해결 확인을 둡니다. `⌘K` 검색과 사전 검색은 오류 문구의 대소문자·따옴표·경로·행/열 숫자를 정규화(HTTP 4xx/5xx 보존)해 `#errors/<slug>`로 연결합니다.
- `slug`는 한 번 공개하면 바꾸지 않습니다(글 `id`와 같은 하위 호환 규칙).

## 분류 주소 이동 (`#topic/...`)
- 분류를 옮기거나 합치면 `atlas/site/content/tree.mjs`의 `moved`에 옛 주소와 새 위치를 남깁니다. `movedTopic()`(`catalog.js`)이 옛 소분류 이름과 옛 번호 주소(`#topic/engine/1`)를 모두 새 주소로 바꾸고, 방문 기록은 늘리지 않습니다.
- 글을 빼면 같은 파일의 `retired`에 옛 id와 대신 볼 글을 남깁니다. `retiredPath()`(`catalog.js`)가 `#read/<옛 id>`를 새 글로 바꾸고 안내 문구를 띄웁니다. 저장한 책갈피도 새 글로 바뀝니다.
- `library.mjs`가 이동할 위치가 실제로 있는지 빌드 때 검사하고, `pages-check.cjs`가 옛 주소 전체를 브라우저에서 확인합니다.
- 줄이거나 합치는 글도 `#read/<id>` 주소는 살립니다.
- `px-guide-navClosed`에는 묶음 id(`make` · `game` · `tools` · `publish` · `shelf`)를 저장합니다. 개편 전 값(`quick`, `g0`~`g5`)은 무시됩니다.

## 글 본문 불러오기 (`load.js`)
- 같은 스크립트 경로는 한 번만 요청하고, 네트워크 실패·10초 초과뿐 아니라 `entries/<id>.js`가 불러와졌는데 `PX_PAGES[id]`가 등록되지 않은 경우(`본문 오류`)에도 캐시(`scripts` Map)에서 지워 '다시 시도' 버튼이나 재진입 때 복구합니다(현행).

## 우측 목차와 `data-rail` (`reading.js` · `reading-state.js`)
- 글 안의 `[data-rail]` 요소는 우측 목차(`reading.js`의 `mountReader()`), 빠른 이동 시트와 읽던 위치 복원(`reading-state.js`의 `readingMemory`, 저장 기준 `anchor: dataset.rail`)이 함께 씁니다. 가로 스냅 레일(`shell.js`의 `mountRails()`)과는 관계가 없습니다.
- 우측 목차는 `selectRailNodes()`(`reading.js`)가 `data-rail` 속성은 그대로 둔 채 표시할 6개만 우선순위로 고릅니다(현행). 빠른 이동과 위치 복원은 모든 `data-rail`을 계속 씁니다.
- `1024–1279px`의 목차 칩(`.px-inline-toc`)과 `≥1280px`의 우측 목차는 같은 선별 결과를 씁니다.

## Phase 1·3 예약 라우트 & 저장소 키
- `#level`: 수준 재선택 화면
- `#learn/basic/...`, `#learn/mid/...`: 초·중급자 커리큘럼 네임스페이스 예약
- 저장소 키(반드시 `try/catch` 래퍼 `readStore`/`saveStore` 경유):
  - 기존: `px-guide-save`, `px-guide-large`, `px-guide-recentV2`, `px-guide-navClosed`
  - 활성 v2: `px-guide-level`, `px-guide-follow`, `px-guide-progress`
  - 신규 예약: `px-guide-learn`
- 전역 확장(ADR-0007)은 새 저장소 키를 만들지 않습니다.

## 딥링크 공존 & 알려진 선행 수정 항목
1. **게이트 표시 조건**: `home` 경로이면서 `px-guide-level`이 없을 때만 표시. `#read/…` 같은 공유 링크에는 절대 띄우지 않으며, 기존 `save`/`recentV2` 사용자는 자동으로 `expert`를 부여해 게이트를 건너뜁니다.
2. **전문가 버튼 렌더 & `#main` 조기 반환 순서** (Phase 1 반영): `#home` 게이트의 「전문가」 선택은 `<a href="#home">`가 아닌 `<button>`으로 구현해 `pathNow=''` 후 명시적으로 `render()`합니다. 스택 전환 시 `#main` 조기 반환을 `++revision` 앞으로 옮겨 진행 중 글 로딩 무효화·`aria-busy` 잔류 버그를 막습니다.
3. **`history.state` 병합 규칙**: 준비 중 카드의 Disclosure 펼침 상태를 홈 방문 기록에 저장할 때 기존 `history.state.context`(추천 선택 문맥)를 덮어쓰지 않고 병합합니다.
4. **`px-guide-follow` 상태 스키마**: `{ v: 1, shownAt: ms|null, dismissedAt: ms|null, engagedAt: ms|null, optOut: false }`. `recentV2`는 읽기 위치 저장소이므로 3편 방문 조건은 제외하고, 실제 퀴즈 완료 이벤트·`max(shownAt, dismissedAt)` + 30일·`engagedAt` + 180일·`!optOut` 조건으로 제어합니다. 저장 실패 시 현재 페이지 실행 중 1회로 제한합니다.
5. **퀴즈 근거 앵커 우선순위**: `#read/<id>` 뒤에 붙일 독립 안정 앵커 ID 계약과 `readingMemory.restore()`와의 스크롤 우선순위를 Phase 3에서 확정합니다.
6. **`px-guide-progress` 체크리스트 저장 스키마**: `{ v: 1, items: { [id]: { h: fnvHash, c: number[] } } }`. 완료 확인표(`playcheck`, `safecheck`, `handoff` 등)의 체크 상태를 기기 안에 보관합니다. 항목 문구가 바뀌어 해시(`h`)가 달라지면 기존 체크 배열을 무시하며, `readingMemory.clear()`(읽기 기록 지우기)를 부르면 함께 초기화됩니다.
   - **공용 기기 안내 (현행)**: 학교 태블릿은 여러 학생이 함께 쓰므로 확인표 머리에 "이 기기에 저장됨"을 적고, 초기화 버튼을 체크 수와 관계없이 항상 보입니다. 계정·서버 동기화는 하지 않습니다.
   - `checks`와 `extras.traps`는 `howto`가 없는 글에서도 독립 렌더링(`renderHybridStandalone`)되며 같은 키에 저장됩니다.
