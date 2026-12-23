# Play-X Studio Wiki 색인

모든 에이전트 탐색은 이 파일에서 시작합니다. 세부 규약은 [AGENTS.md](../AGENTS.md)와 [design.md](../design.md)를 따릅니다.

## 디자인 규격 (`wiki/design/`)
- [tokens.md](design/tokens.md) — 3계층 `--px-*` 컬러·곡률·높이·60-30-10·AA 대비 규격
- [typography.md](design/typography.md) — 8단계 스케일·4종 굵기·입력칸 시스템 스택·서체 전략
- [components.md](design/components.md) — 수준 게이트·Quiet Chrome 셸·하이브리드 모듈·`meta` 띠·배너 3종·`observe`·9개 분야 공통 첫 화면
- [responsive.md](design/responsive.md) — 3축 반응형(폭·높이/방향·컨테이너)·정본 치수·가로/태블릿/전자칠판·필수 8케이스
- [motion.md](design/motion.md) — 잔상 0% GPU 단일 패널 전환 및 `prefers-reduced-motion` 규약
- [a11y.md](design/a11y.md) — WCAG 2.2 AA 대비·320px 리플로와 200% 확대 독립 검사·표 열 이름·키보드/ARIA
- [ui-atlas.md](design/ui-atlas.md) — 화면 용어 도감 PRD: 화면 넷·그림 규칙·합격 기준

## 아키텍처 (`wiki/architecture/`)
- [routes-and-state.md](architecture/routes-and-state.md) — 해시 라우트·`#errors` 예정·본문 불러오기 복구·`data-rail` 선별·`px-guide-*` 저장소
- [build-and-csp.md](architecture/build-and-csp.md) — 정적 빌드·CSP·원고 빌드 검사·`chapters` 허용 키·성능 예산·CI 게이트
- [ui-atlas-build.md](architecture/ui-atlas-build.md) — 화면 용어 도감 구현 계획: 주소·원고와 실물 계약·5단계·위험
- [auth-and-sync.md](architecture/auth-and-sync.md) — Google OAuth 2.0 서버 인증·세션 쿠키·학습 동기화·법무 페이지 계약

## 콘텐츠 (`wiki/content/`)
- [style-guide.md](content/style-guide.md) — 합쇼체·Plain-Only·확장 키 14종·`kind`×`depth`·조사 대응표·상투 방지 7대 금지선
- [ui-atlas-terms.md](content/ui-atlas-terms.md) — 화면 용어 도감 용어표: 8분류 160개·비교 18장·설명집 13장·중복 정리

## 의사결정 (`wiki/decisions/`)
- [ADR-0001-level-gate-and-deeplinks.md](decisions/ADR-0001-level-gate-and-deeplinks.md) — 3단계 수준 게이트와 기존 딥링크 공존
- [ADR-0002-typography-and-font-calibration.md](decisions/ADR-0002-typography-and-font-calibration.md) — 서체 유지 및 라이브 교정 선행
- [ADR-0003-light-first-and-engine-themes.md](decisions/ADR-0003-light-first-and-engine-themes.md) — v1 라이트 전용 출시 및 다크 확장 조건
- [ADR-0004-beginner-learning-path-and-low-complexity.md](decisions/ADR-0004-beginner-learning-path-and-low-complexity.md) — 초보자 러닝 패스·퀴즈·프롬프트 빌더 저복잡도 설계
- [ADR-0005-sidebar-by-task.md](decisions/ADR-0005-sidebar-by-task.md) — 사이드바를 하는 일 기준 5묶음·9분야로 재편
- [ADR-0006-hybrid-presentation-and-style-system.md](decisions/ADR-0006-hybrid-presentation-and-style-system.md) — 토스페이먼츠 Clarity × Stripe 스펙 × 클리닉 하이브리드 소개 체계
- [ADR-0007-global-hybrid-rollout.md](decisions/ADR-0007-global-hybrid-rollout.md) — 하이브리드 체계 전역 확장: 분야 파일·`kind`×`depth`·P0 10건·3축 반응형·Phase 0~5
- [ADR-0008-what-to-include.md](decisions/ADR-0008-what-to-include.md) — 글과 용어를 넣고 버리는 기준, 뺀 글의 주소 연결
- [ADR-0009-floating-cat-and-chat.md](decisions/ADR-0009-floating-cat-and-chat.md) — 떠 있는 고양이와 채팅창, 가이드북 검색 답변
- [ADR-0010-content-by-level.md](decisions/ADR-0010-content-by-level.md) — (제안) 입문·전문가 등 수준별 내용 구분과 현재 UI/UX 문제
- [ADR-0011-ui-atlas.md](decisions/ADR-0011-ui-atlas.md) — 화면 용어 도감을 용어 백과의 탭으로 두는 결정
- [ADR-0012-google-oauth.md](decisions/ADR-0012-google-oauth.md) — Google OAuth 2.0 서버 주도 인증 및 마이페이지 지연 로드

## 운영·스키마
- [SCHEMA.md](SCHEMA.md) · [log.md](log.md)
