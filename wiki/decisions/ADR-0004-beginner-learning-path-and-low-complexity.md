---
id: adr-0004-beginner-learning-path-and-low-complexity
category: decision
status: accepted
updated: 2026-12-22
code_refs:
  - atlas/site/ui/tokens.css
  - atlas/site/ui/v2/lesson.js
---

# ADR-0004: 초보자 러닝 패스 · 퀴즈 · 프롬프트 빌더 저복잡도 설계

## 배경
박준효·찰떡쌤 기획 논의에서 제안된 4카드 커리큘럼, 토스 산길형 러닝 패스, 3문항 퀴즈, 팔로우 유도, HTML 프롬프트 입력 기능을 **UI 복잡도 증가와 과도한 비용 없이** 구현해야 합니다.

## 결정 (2026-12-22 사용자 확정 반영)
1. **4카드 + 단일 히어로 패널**: 자동 회전 캐러셀/화살표를 배제하고 4카드를 ARIA 탭으로 사용해 단일 패널과 5단 목차를 전환합니다.
2. **경량 러닝 패스**: 런타임 Three.js 대신 Blender 사전 렌더 정적 WebP 배경 + 인라인 SVG 경로 + 코드 버튼 `<ol>` 노드로 60fps·접근성·CSP 0비용을 달성합니다.
3. **3문항 · 별 3개 퀴즈**: 기기 내 저장(`px-guide-learn`) + 독립 앵커 근거 이동 + 빌드 검증.
4. **팔로우 유도 (교사·일반 공개용 포함)**: 박준효(Instagram·Threads) · 찰떡쌤(Instagram·Threads·YouTube) 5개 공식 채널을 푸터/사이드바·트랙 완료 화면에 품격 있게 배치합니다(임베드 금지, 모달 30일 쿨다운 `px-guide-follow`).
5. **프롬프트 입력 단계화**: 1단계 로컬 칩 빌더·복사(비용 0원) → 2단계 브라우저 내장 모델 감지 → 3단계 서버 `--with-ask` + Turnstile(승인 및 CSP 변경 필수).
