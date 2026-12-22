---
id: design-motion
category: design
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/ui/tokens.css
  - atlas/site/ui/app.js
---

# 잔상 0% GPU 모션 규약

## 핵심 원칙
1. **결과 피드백(Toss)**과 **공간 이동(macOS)** 외의 장식 모션은 금지합니다.
2. GPU 합성 속성(`transform`, `opacity`, `clip-path`)만 사용하며 `transition: all` 및 레이아웃 속성 애니메이션을 금지합니다.
3. 기본 커브: `--px-ease: cubic-bezier(0.2, 0.8, 0.2, 1)`. 시간: `hover 120ms`, `panel 190ms`, `sheet 220ms`.

## 스택 전환 잔상 방지 계약 (러닝 패스 ↔ 퀴즈)
- 이전 패널을 DOM에 겹쳐 두지 않습니다. 데이터 준비 완료 후 학습 패널을 **1회 교체**합니다.
- **새로 진입하는 단일 패널에만** `translate3d(±12px, 0, 0)` + `opacity` 전환(`190ms`)을 적용합니다.
- 기존 `revision` 가드를 DOM 커밋 직전에 재확인하고, 연타·뒤로가기·이탈 시 진행 중인 애니메이션을 즉시 취소합니다.
- View Transitions API는 후속 선택 옵션으로만 검토하며, 도입 시에도 루트·이전 스냅샷 캡처를 끄고 `skipTransition()` 콜백 내 `revision`을 재확인합니다.

## 모션 접근성
- `@media (prefers-reduced-motion: reduce)`에서는 모든 전환을 즉시 해제하고 평면 상태로 표시합니다.
