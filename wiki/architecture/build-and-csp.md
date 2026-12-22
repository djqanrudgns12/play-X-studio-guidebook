---
id: arch-build-and-csp
category: architecture
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/build/index.mjs
  - atlas/site/build/check-public.mjs
  - atlas/site/build/headers.txt
  - atlas/site/pages-check.cjs
---

# 정적 빌드 · 공개 검사 · CSP 계약

## 빌드 및 공개 방화벽
- 공개 출력 폴더: `pages-v2/` (Cloudflare Pages 정적 배포).
- `check-public.mjs`는 산출물 디렉터리와 허용 목록을 `deepEqual`로 검증합니다.
- 내부 전용 교정 페이지(`atlas/site/ui/design-lab.html`)와 `wiki/` 마크다운은 절대 `pages-v2/`에 복사하지 않습니다.

## 용어 백과 전달 방식
- 첫 화면의 `catalog.js`에는 용어를 싣지 않습니다. 용어가 늘어도 첫 화면 용량은 그대로입니다.
- 글에 보일 용어(핵심 용어 최대 5개, 제목 아래 풀이 최대 2개)는 빌드가 `content/term-links.mjs`로 골라 글 파일의 `keyTerms`와 `leadTerms`에 넣습니다.
- 이름·분류·한 줄 뜻 전체는 `scripts/terms.js`에 있고, 백과·검색·질문·출처를 처음 열 때 한 번 받습니다(`termsReady()`, `catalog.js`). 받지 못해도 글 검색은 됩니다.
- 뜻·예시·차이·요청 문장은 분야별 파일 `scripts/lexicon-<번호>.js`에 나눕니다. 번호는 `lexicon-groups.json`의 분야 순서입니다.
- 글에서 용어를 펼치면 그 분야 파일 하나만 받습니다. 백과에서 검색을 시작하거나 출처 목록을 열 때만 전체를 한 파일씩 차례로 받습니다(`lexiconReady()`, `reading.js`).
- 용어에는 보는 곳(`seen`), 짧은 코드(`code`, 240자까지), 수치 확인일(`checked`, `2026.12.22` 형식)을 더 적을 수 있습니다.

## 보안 헤더 (CSP)
- `default-src 'self'` · `script-src 'self' 'wasm-unsafe-eval'` · `style-src 'self' 'unsafe-inline'` · `font-src 'self'` · `connect-src 'self'` · `frame-ancestors 'none'` · `form-action 'none'`
- 외부 LLM API 호출과 SNS 임베드 스크립트는 차단되어 있습니다.
- 향후 프롬프트 빌더 3단계에서 Cloudflare Turnstile을 도입할 때는 **CSP `script-src`/`frame-src` 허용 변경이 필수**입니다.

## 서체 빌드·캐시 & CI 계약 (v2.0)
- **원본·라이선스**: CI 체크아웃에서 읽을 수 있도록 `prototype/assets/fonts/PretendardVariable.woff2`(약 2.06 MB, sha256 고정)와 `docs/evidence/licenses/Pretendard-OFL.txt`를 커밋할 예정이며, `fonts.py`가 원본 sha256 불일치 시 빌드를 실패시킵니다.
- **Node `stdin` 문자 수집**: 로컬 잔여 `entries/*.js` 오염과 `PX_VERSION` 순환을 없애기 위해 Node가 메모리의 문자열(원고·UI·`index.html`·`not-found.html`)을 `stdin`으로 `fonts.py`에 전달합니다. 로컬 정리는 `basename==='pages-v2'`일 때만 허용합니다.
- **버전 고정·`preload` 일치**: `fontTools`·`brotli` 버전을 Phase 1b 첫 빌드 실측값으로 `==` 고정합니다. `/fonts/*`는 `immutable` 7일이므로 `?v=<ui.woff2 sha256 앞 12자>`를 쓰고, `index.html`의 `<link rel="preload" as="font" crossorigin>` URL과 `@font-face` URL의 완전 일치를 `check-public.mjs`가 검사합니다.
- **CI 게이트 확장(`pages.yml`)**: 현재 2개만 실행하는 CI에 `verify-design-tokens.mjs`와 `lint-wiki.mjs`를 추가합니다(Phase 0 문서 선행 커밋 필수).

## Phase 1 선행 수정 대기 항목 (Phase 1a / 1b 분리)
- **Phase 1a (지금 착수 가능, 보호 11개 파일 외)**: `tokens.css`·`design.md` v2.0 반영, `verify-design-tokens.mjs` 허용 목록 검사, `pages.yml` 게이트 추가, `pages-check.cjs` 기준 URL/산출물 경로 인자화, 원본 서체·OFL 추가(`.gitignore`는 줄 덧붙이기만).
- **Phase 1b (병행 11개 파일 커밋 후 인수)**:
  1. **`PX_VERSION` 캐시 버스팅 누락 (`index.mjs:122`)**: `style.css`, `edition.css`, `reading.css`, `optics.css`, `tokens.css`, 서체 바이트 전체를 해시에 포함하고 레거시 6종을 `@layer legacy{…}`로 감쌉니다.
  2. **`fonts.py` 전환**: `stdin` 수집, `fvar` `400/400/700` 및 이름 붙은 인스턴스 4종 검사, OFL 0·13·14번 외 `Pretendard` 이름 잔존 0건 검사.
  3. **로컬 `_headers` CSP 검증**: 로컬 HTTP 서버는 `_headers`를 적용하지 않으므로, 후보 빌드는 `wrangler pages dev pages-v2`(버전 `4.151.3`)로 CSP 응답 헤더 및 콘솔 오류 0건을 확인합니다.
  4. **`pages-check.cjs` 흐름 분리**: 기존 흐름은 `addInitScript`로 `px-guide-level: '"expert"'`를 JSON 문자열로 주입하고, 새 방문(수준 선택 화면)은 별도 컨텍스트에서 검사합니다.
