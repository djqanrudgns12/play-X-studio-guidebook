---
id: adr-0001-level-gate-and-deeplinks
category: decision
status: accepted
updated: 2026-12-22
code_refs:
  - atlas/site/ui/app.js
---

# ADR-0001: 3단계 수준 선택 게이트와 딥링크 공존

## 배경
초기 랜딩에서 `초보자`·`중급자`·`전문가`를 선택할 수 있게 하되, 현재는 `전문가`(= 기존 가이드북 전체)만 활성화하고 기존 공유 링크는 깨지지 않아야 합니다.

## 결정
1. 수준 선택 게이트를 새 경로가 아니라 **`home` 경로의 초기 상태**로 렌더링합니다(`px-guide-level` 미저장 시).
2. `#read/*`, `#recommend/*`, `#lexicon`, `#compare/*`, `#topic/*` 딥링크는 게이트를 거치지 않고 즉시 본문으로 진입합니다.
3. 기존 `save`/`recentV2` 기록이 있는 사용자는 자동으로 `expert`를 부여합니다.
4. `초보자`/`중급자` 카드는 단순 차단이 아닌 WAI Disclosure(`aria-expanded`) 미리보기로 공개 예정 목차와 입문 글 3편(`vibe`, `introgenre`, `station`) 다리를 제공합니다.
5. `localStorage` 차단 환경에서는 세션 메모리로 유지합니다.
