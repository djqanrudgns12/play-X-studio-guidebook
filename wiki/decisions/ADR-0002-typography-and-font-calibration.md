---
id: adr-0002-typography-and-font-calibration
category: decision
status: accepted
updated: 2026-12-22
code_refs:
  - atlas/site/build/fonts.py
  - atlas/site/ui/tokens.css
  - atlas/site/ui/design-lab.html
---

# ADR-0002: 서체 전략 및 라이브 교정 선행

## 배경
현재 빌드는 `Freesentation`을 JS 등장 문자만 동적 서브셋해 약 237 KiB로 제공합니다. `Pretendard` v1.3.9(`OFL-1.1`) 전환 요청이 있으나, 동일한 서브셋 방식을 쓰면 사용자 입력 한글이 누락되는 문제는 그대로 남습니다.

## 결정 (2026-12-22 사용자 확정 및 Claude·Codex 3턴 합의)
1. 전역 UI·읽기 서체를 **`Pretendard`**(`v1.3.9`, `SIL OFL 1.1`) 기반 **단일 가변 파생 서브셋 `fonts/ui.woff2`**(패밀리명 **`"PX Guide"`**)로 통일합니다. (목표 `≤300,000 B`, 상한 `≤360,000 B` — Phase 1b 실측 확정.)
2. `Pretendard v1.3.9` 공식 OFL은 `Pretendard`를 예약 글꼴 이름으로 지정하므로, OFL 필수 0·13·14번을 제외한 모든 `name` 레코드(`nameID 25` 및 `fvar 256+` 인스턴스 PS명 포함)에서 `Pretendard`를 제거하고 `PX Guide` 계열로 통일합니다. CSS에서도 `Pretendard` 계열 이름을 쓰지 않고 `docs/evidence/licenses/Pretendard-OFL.txt`를 동봉합니다.
3. 인스턴스 처리(`wght=(400,400,700)`) 후 `fvar` 축 `400/400/700`과 이름 붙은 인스턴스 `{400,500,600,700}` 정확 일치를 검사합니다. 상한 `360 KB` 초과, 축 불일치, 또는 Windows 100% 배율 13·15px 가독성 실패 시 정적 4종(A2)과 같은 총량 기준으로 전환합니다(`FONT_SOURCE` 상수).
4. 검색·질문·프롬프트 입력칸과 사용자 입력 재표시 영역은 한글 IME 조합 중 혼합 서체·기준선 흔들림을 막기 위해 **시스템 서체 우선** `--px-font-input`을 적용합니다.
5. `fonts.py`는 Node 메모리 문자열을 `stdin`으로 수신하며, `?v=<ui.woff2 sha256 앞 12자>` 캐시 버스팅과 `index.html` `preload` URL 완전 일치를 강제합니다.
