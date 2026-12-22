---
id: design-responsive
category: design
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/ui/tokens.css
  - atlas/site/ui/style.css
  - atlas/site/ui/v2/book.css
---

# 반응형 · 패널 치수 · Anti-Wrap 규격

## 단일 5단 브레이크포인트
Phase 1에서 빌드 단일 설정표로부터 CSS `min-width`와 JS `matchMedia` 문자열을 함께 생성해 기존 46종 `@media`와 `999px`/`700px` 이중 기준을 교체합니다.

| 구간 | 셸 & 내비게이션 | 여백 / 패널 |
|---|---|---|
| `320–479px` | 상단 `56px` + 하단 4탭 `56px + safe-area` | 여백 `16px`, 2열 불가 시 1열, `#utility` 하단 시트 |
| `480–767px` | 상단 `56px` + 하단 4탭 유지 | 여백 `20px`, 커리큘럼 2×2, 키보드 열림 가림 방어 |
| `768–1023px` | 상단 `60px` + 토글 `280px` 목차 드로어 | 여백 `24px`, `#utility` 우측 드로어, 폴드 힌지 회피 |
| `1024–1279px` | 좌측 `248px` 사이드바 + 상단 `64px` | 여백 `24px`, 본문 목차는 빠른 이동(`336px`) 통합 |
| `1280px+` | 좌측 `256px` + 본문 최대 `720px` + 우측 목차 `208px` | 열 간격 `24px`, 빠른 이동 패널 상한 `340px`, 채팅창 `760×600px`(목록 접힘 `440×640px`) |

## 폴드·시연·가로 모드
- 접힌 폴드는 `320–479px`, 펼친 폴드는 가용 폭 구간을 따릅니다. `horizontal-viewport-segments` 지원 시 제목·조작부를 한 세그먼트 안에 배치합니다.
- 12종 엔진 및 `concepts`/`optics` 시연 내부는 뷰포트가 아니라 `@container` 폭 기준으로 전환합니다.
- 가로 모드 높이 `<= 480px`에서 하단 4탭을 숨기되 상단 메뉴로 동일 목적지에 접근할 수 있게 합니다.

## Anti-Wrap Lock 정교화
- `white-space: nowrap; flex-shrink: 0`은 아이콘·키캡과 짝을 이루는 **짧은 라벨·배지·버튼**에만 제한합니다.
- 긴 제목·탭·본문은 `word-break: keep-all; overflow-wrap: anywhere`와 `min-width: 0`을 적용해 자연 줄바꿈을 허용합니다.
- 비교표·코드처럼 가로 스크롤이 필요한 요소는 해당 래퍼 내부에서만 스크롤합니다.
