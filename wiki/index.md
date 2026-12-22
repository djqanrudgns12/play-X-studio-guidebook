# Play-X Studio Wiki 색인

모든 에이전트 탐색은 이 파일에서 시작합니다. 세부 규약은 [AGENTS.md](../AGENTS.md)와 [design.md](../design.md)를 따릅니다.

## 디자인 규격 (`wiki/design/`)
- [tokens.md](design/tokens.md) — 3계층 `--px-*` 컬러·곡률·높이·60-30-10·AA 대비 규격
- [typography.md](design/typography.md) — 8단계 스케일·4종 굵기·입력칸 시스템 스택·서체 전략
- [components.md](design/components.md) — 수준 게이트·Quiet Chrome 사이드바·히어로·러닝 패스·퀴즈·시트
- [responsive.md](design/responsive.md) — 5단 브레이크포인트·폴드/힌지·패널 치수·Anti-Wrap Lock
- [motion.md](design/motion.md) — 잔상 0% GPU 단일 패널 전환 및 `prefers-reduced-motion` 규약
- [a11y.md](design/a11y.md) — WCAG 2.2 AA 대비·320px 재배치·200% 확대·키보드/ARIA 계약

## 아키텍처 (`wiki/architecture/`)
- [routes-and-state.md](architecture/routes-and-state.md) — 해시 라우트·`px-guide-*` 저장소·딥링크 공존·`pathNow` 버그 메모
- [build-and-csp.md](architecture/build-and-csp.md) — 정적 빌드·`check-public`·CSP·`PX_VERSION` 캐시 버그 메모

## 콘텐츠 (`wiki/content/`)
- [style-guide.md](content/style-guide.md) — 합쇼체·강조/Plain-Only 계약·`extras.mjs` 오버레이·4트랙 작성 규약

## 의사결정 (`wiki/decisions/`)
- [ADR-0001-level-gate-and-deeplinks.md](decisions/ADR-0001-level-gate-and-deeplinks.md) — 3단계 수준 게이트와 기존 딥링크 공존
- [ADR-0002-typography-and-font-calibration.md](decisions/ADR-0002-typography-and-font-calibration.md) — 서체 유지 및 라이브 교정 선행
- [ADR-0003-light-first-and-engine-themes.md](decisions/ADR-0003-light-first-and-engine-themes.md) — v1 라이트 전용 출시 및 다크 확장 조건
- [ADR-0004-beginner-learning-path-and-low-complexity.md](decisions/ADR-0004-beginner-learning-path-and-low-complexity.md) — 초보자 러닝 패스·퀴즈·프롬프트 빌더 저복잡도 설계
- [ADR-0005-sidebar-by-task.md](decisions/ADR-0005-sidebar-by-task.md) — 사이드바를 하는 일 기준 5묶음·9분야로 재편
- [ADR-0006-hybrid-presentation-and-style-system.md](decisions/ADR-0006-hybrid-presentation-and-style-system.md) — 토스페이먼츠 Clarity × Stripe 스펙 × 클리닉 하이브리드 소개 체계
- [ADR-0008-what-to-include.md](decisions/ADR-0008-what-to-include.md) — 글과 용어를 넣고 버리는 기준, 뺀 글의 주소 연결
- [ADR-0009-floating-cat-and-chat.md](decisions/ADR-0009-floating-cat-and-chat.md) — 떠 있는 고양이와 채팅창, 가이드북 검색 답변

## 운영·스키마
- [SCHEMA.md](SCHEMA.md) · [log.md](log.md)
