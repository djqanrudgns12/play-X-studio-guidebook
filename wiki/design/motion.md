---
id: design-motion
category: design
status: active
updated: 2026-12-23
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

## 마스코트 예외
- 바이브냥(`#pet`)은 `requestAnimationFrame`으로 직접 그리며 동작 줄이기 설정을 읽지 않습니다. CSS 전환·키프레임을 쓰지 않아 전역 해제 규칙의 영향도 받지 않습니다. 집(`#petHome`)의 크기·기울기·눌림도 같은 장면 고리에서 스프링으로 계산하며, 뒤판과 앞벽에 같은 변형을 넣습니다. '가만히 있기'에서는 흔들림 없이 자리만 옮깁니다.
- 착지할 때 가까운 카드가 울리는 효과는 바이브냥이 아니라 본문의 움직임이므로 동작 줄이기에서 생략합니다.
- 멈춤은 사용자가 고르는 **가만히 있기**와 **숨기기**로만 정하고 새로고침 뒤에도 유지합니다.
- 다른 탭에서는 그리지 않습니다. 2분 30초간 조작이 없으면 잠들고, 1분 뒤 그리기를 멈춥니다.
- `pages-check.cjs`가 동작 줄이기를 켠 상태에서 움직임과 멈춤을 함께 검사합니다.
