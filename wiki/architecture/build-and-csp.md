---
id: arch-build-and-csp
category: architecture
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/build/index.mjs
  - atlas/site/build/check-public.mjs
  - atlas/site/build/fonts.py
  - atlas/site/build/headers.txt
  - atlas/site/content/library.mjs
  - atlas/site/pages-check.cjs
  - .github/workflows/pages.yml
---

# 정적 빌드 · 공개 검사 · CSP 계약

> **현행**은 지금 코드가 하는 일, **예정(Phase N)**은 [ADR-0007](../decisions/ADR-0007-global-hybrid-rollout.md) 단계에서 더할 일입니다.

## 1. 빌드 및 공개 방화벽 (현행)
- 공개 출력 폴더: `pages-v2/` (Cloudflare Pages 정적 배포).
- `check-public.mjs`는 산출물 디렉터리와 허용 목록을 `deepEqual`로 검증합니다. 새 공개 파일(예: `scripts/errors.js`)은 `index.mjs`와 `check-public.mjs`에 함께 등록합니다.
- 내부 전용 교정 페이지(`atlas/site/ui/design-lab.html`)와 `wiki/` 마크다운은 `pages-v2/`에 복사하지 않습니다(`lint-wiki.mjs`가 `.md` 유입을 검사).
- CSS는 `@layer reset, tokens, base, shell, components, views, demos;` 7계층으로 묶어 `styles/guide.css` 하나로 냅니다(`index.mjs`).

## 2. 보안 헤더 (CSP)
- `default-src 'self'` · `script-src 'self' 'wasm-unsafe-eval'` · `style-src 'self' 'unsafe-inline'` · `font-src 'self'` · `connect-src 'self'` · `frame-ancestors 'none'` · `form-action 'none'`
- 외부 LLM API 호출과 SNS 임베드 스크립트는 차단돼 있습니다. 전역 확장(ADR-0007)은 CSP를 바꾸지 않습니다.
- 프롬프트 빌더 3단계에서 Cloudflare Turnstile을 들일 때는 `script-src`/`frame-src` 변경이 필요하며 별도 승인 대상입니다.
- 로컬 HTTP 서버는 `_headers`를 적용하지 않으므로, CSP 응답 헤더는 `wrangler pages dev pages-v2`로 확인합니다.

## 3. 서체 빌드·캐시 (현행)
- 원본 `prototype/assets/fonts/PretendardVariable.woff2`와 `docs/evidence/licenses/Pretendard-OFL.txt`가 커밋돼 있고, `fonts.py`가 원본 sha256이 다르면 빌드를 실패시킵니다.
- Node가 원고·UI·`index.html`·`not-found.html` 문자열을 `stdin`으로 `fonts.py`에 넘깁니다. `fonttools[woff]==4.69.1` · `brotli==1.2.1`로 고정합니다.
- `/fonts/*`는 `?v=<ui.woff2 sha256 앞 12자>`로 버스팅하고, `check-public.mjs`가 `preload` URL과 `@font-face` URL의 완전 일치를 검사합니다.

## 4. 캐시 버전 `PX_VERSION`
- **현행**: 원고 데이터·글 본문(`entries`)·UI 스크립트·`optics`·`concepts`·CSS 6종(`tokens` · `base` · `shell` · `components` · `views` · `demos`)·브랜드 아이콘·글꼴 해시를 묶어 sha256 앞 12자를 씁니다.
- **예정(Phase 5)**: 지연 로드 스크립트(`scripts/*.js`)와 이미지까지 **모든 공개 자산**을 해시에 넣어, 어느 파일이 바뀌어도 버전이 바뀌게 합니다.

## 5. 원고 빌드 검사 (`library.mjs`)
| 검사 | 상태 |
|---|---|
| 확장 키 허용 목록, 기존 원고 키 덮어쓰기 금지 | 현행 |
| Plain-Only 칸 마크업 금지, 강조 짝 맞춤, 금지 글리프, 비합쇼체 어미 | 현행 |
| 옛 분류 주소(`moved`)의 이동 위치 존재 | 현행 |
| 확장 키 14종 허용 목록, `kind` · `depth` 값 검사, 깊이별 모듈 예산 | 예정(Phase 0~1b) |
| **칸별 단일 출처**: 같은 글의 같은 칸이 `records.json` · `teaching.mjs` · `guides.mjs` · `fields/*` 중 두 곳 이상이면 실패 | 예정(Phase 0) |
| **파일과 분류 일치**: `fields/<분야>.mjs`의 글은 `tree.mjs` 분류와 같아야 함 | 예정(Phase 0) |
| `quick` 칸 30자 이하, 3열 표 첫 열 12자 이하 | 예정(Phase 1b) |
| `trapsDetail`과 `howto.traps` 길이 일치 | 예정(Phase 1b) |
| `meta.*.src`가 같은 글 `refs`에 있음, 배너 `type`은 `age` · `billing` · `terms`만 | 예정(Phase 1b) |
| 오래된 `meta.checked`는 **경고만**(실패 아님) | 예정(Phase 1b) |
| 같은 문장 3편 이상 반복, 근거 없는 평가어 목록 차단 | 예정(Phase 1b) |

- 허용 키를 바꾸면 질문 기능의 원고 수집기(`chat-sources.mjs`, 병행 작업)의 허용 키도 같은 커밋에서 맞춥니다.
- `extras.mjs` → `fields/basics.mjs` 이관 커밋은 `pages-v2/` 산출물이 **바이트 단위로 같아야** 합니다.

## 6. 목록 데이터(`chapters`) 계약
- **현행 키**: `id` · `name` · `cat` · `sub` · `slug` · `lead` · `signals` · `alias` · `en` · `demo` · `archived` · `topics` · `deep` · `badge`. 글 본문과 확장 데이터는 글별 `entries/<id>.js`로 늦게 불러옵니다.
- **예정(Phase 2)**: 분야 상위 탭의 상태 표시(종료 예정 · 연령 제한 · 과금 전환)와 깊이에 필요한 짧은 값만 더합니다. gzip 증가는 `≤8 KB`.
- **유입 금지 키**: `extras` · `howto` · `essay` · `practice` · `refs` · `meta`. 빌드가 `chapters` 허용 키를 검사합니다(예정).

## 7. 성능·번들 예산 (예정: 빌드 검사)
| 대상 | 경고 | 실패 |
|---|---|---|
| 초기 카탈로그(목록·용어 요약) | — | 원본 `>550 KB` 또는 gzip `>150 KB` |
| 초기 JS 합계 | — | gzip `>230 KB` |
| CSS(`styles/guide.css`) | — | gzip `>40 KB` |
| 글 본문 하나(`entries/<id>.js`) | `24 KB` | `48 KB` |
| 글꼴(`fonts/ui.woff2`) | `300 KB` | `360,000 B` |
| `chapters` 확장 메타 | — | gzip 증가 `>8 KB` |

## 8. 지연 로드 스크립트
- 현행: `scripts/optics.js` · `scripts/concepts.js` · `scripts/lexicon.js` · `scripts/refs.js` · `scripts/reader.js`.
- 예정(Phase 5): 오류 메시지 사전 `scripts/errors.js`(데이터 `atlas/site/content/v2/errors.json`). `#errors/<slug>`를 처음 열 때만 불러옵니다.
- 예정(Phase 5): 목록·검색 조립을 글 수에 비례하는 O(N)으로 바꿉니다(반복문 안의 배열 전체 탐색 제거).

## 9. 검증 게이트와 CI
- **현행 CI(`pages.yml`)**: `index.mjs --public` · `check-public.mjs` · `verify-design-tokens.mjs` · `lint-wiki.mjs` 4개를 실행합니다. `pages-check.cjs`는 로컬에서만 돕니다(Chromium `1440×900` · `360×740`, WebKit `390×844`).
- **예정(Phase 1a)**: `pages-check.cjs`를 CI의 **5번째 게이트**로 넣고 필수 8케이스(뷰포트 7종)와 경계값 `±1px`을 검사합니다. 목록은 [responsive.md](../design/responsive.md) 6절이 정본입니다.
- `pages-check.cjs`는 기존 흐름에 `addInitScript`로 `px-guide-level`을 JSON 문자열 `"expert"`로 넣고, 새 방문(수준 선택 화면)은 별도 컨텍스트에서 검사합니다(현행).
- Playwright WebKit은 실제 Safari가 아니므로 출시 전 실기기 검수를 따로 합니다.
