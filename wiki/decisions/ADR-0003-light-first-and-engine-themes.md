---
id: adr-0003-light-first-and-engine-themes
category: decision
status: accepted
updated: 2026-12-22
code_refs:
  - atlas/site/ui/tokens.css
  - atlas/site/ui/optics.css
  - atlas/site/ui/v2/concepts.css
---

# ADR-0003: v1 라이트 모드 우선 출시 및 다크 확장 조건

## 배경
기존 12종 인터랙티브 엔진 시연과 `optics.css`/`concepts.css` 인라인 SVG·캔버스 색상이 라이트 배경 기준으로 하드코딩되어 있습니다.

## 결정
1. v1 리뉴얼은 `color-scheme: light` 단일 완성도 극대화에 집중합니다.
2. `tokens.css`에 `.dark` 확장 슬롯을 예약해 두고, 모든 컴포넌트는 시맨틱 토큰(`--px-*`)만 참조하게 합니다.
3. 다크 모드는 12종 엔진 캔버스 및 SVG 상태색의 테마 계약이 정리된 이후 별도 마일스톤(v2)으로 활성화합니다.
