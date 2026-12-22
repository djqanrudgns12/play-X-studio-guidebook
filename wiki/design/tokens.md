---
id: design-tokens
category: design
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/ui/tokens.css
  - atlas/site/build/verify-design-tokens.mjs
---

# 디자인 토큰 규격 (`--px-*`)

단일 진실원은 [tokens.css](../../atlas/site/ui/tokens.css)입니다. 3계층 구조를 지킵니다.

1. **원시값 (`--px-raw-*`)**: 중립 그레이스케일, 블루/그린/앰버/레드 팔레트, 4px 간격, 6종 곡률, 3종 그림자.
2. **시맨틱 (`--px-bg-*`, `--px-text-*`, `--px-line-*`, `--px-accent*`, `--px-fs-*`, `--px-radius-*`)**: 컴포넌트는 이 계층만 참조합니다.
3. **컴포넌트 (`--px-sidebar-w`, `--px-topbar-h`, `--px-tabbar-h`, `--px-utility-*`, `--px-touch-min`)**: 레이아웃 치수 전용.

## 핵심 규칙
- **60-30-10 절제**: 중립 표면 60%(`#FFFFFF`·`#F4F5F7`·`#F7F7F8`), 텍스트·구분선 30%, 강조색 10% 이하.
- **강조색 이원화**: 텍스트·채움 CTA는 `--px-accent`(`#1B64DA`, 흰 배경 대비 5.3:1+), 포커스 링·진행 막대·경로 선 등 비텍스트는 `--px-accent-bright`(`#3182F6`).
- **보조 텍스트 보정**: `--px-text-muted`는 `#626D7A`(흰색 `5.27:1` · 그룹 `#F4F5F7` `4.83:1` · 선택 `#E8F3FF` `4.69:1`).
- **레거시 이관**: 기존 6개 CSS(`style.css`, `edition.css`, `reading.css`, `optics.css`, `v2/book.css`, `v2/concepts.css`)는 Phase 2에서 점진 이관합니다. `concepts.css`와 `optics.css`의 도해 내부 광원·UV·알고리즘 상태색은 각 시연의 시맨틱 토큰으로 분리 유지합니다.
