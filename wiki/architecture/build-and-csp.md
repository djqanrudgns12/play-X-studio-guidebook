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
- `default-src 'self'` · `script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com` · `style-src 'self' 'unsafe-inline'` · `font-src 'self'` · `connect-src 'self'` · `frame-src https://challenges.cloudflare.com` · `frame-ancestors 'none'` · `form-action 'none'`
- 외부 LLM API 호출과 SNS 임베드 스크립트는 차단돼 있으며, 회원가입·글쓰기·댓글 스팸 방지용 Cloudflare Turnstile만 `script-src`/`frame-src`에 최소 허용합니다.
- 로컬 HTTP 서버는 `_headers`를 적용하지 않으므로, CSP 응답 헤더는 `wrangler pages dev pages-v2`로 확인합니다.

## 3. 서체 빌드·캐시 (현행)
- 원본 `prototype/assets/fonts/PretendardVariable.woff2`와 `docs/evidence/licenses/Pretendard-OFL.txt`가 커밋돼 있고, `fonts.py`가 원본 sha256이 다르면 빌드를 실패시킵니다.
- Node가 원고·UI·`index.html`·`not-found.html` 문자열을 `stdin`으로 `fonts.py`에 넘깁니다. `fonttools[woff]==4.69.1` · `brotli==1.2.1`로 고정합니다.
- `/fonts/*`는 `?v=<ui.woff2 sha256 앞 12자>`로 버스팅하고, `check-public.mjs`가 `preload` URL과 `@font-face` URL의 완전 일치를 검사합니다.

## 4. 캐시 버전 `PX_VERSION` (현행)
- 원고 데이터·용어·오류 사전·글 본문(`entries`)·UI 스크립트·CSS 6종·브랜드 아이콘·글꼴 해시뿐 아니라 지연 로드 스크립트(`scripts/{optics,refs,concepts,terms,lexicon-<번호>,errors}.js`)와 `images/*` · `models/*` · `engines/*` · `licenses/*`까지 **모든 공개 자산**의 sha256을 묶어 앞 12자를 씁니다. 어느 공개 자산이 바뀌어도 캐시 버전이 갱신됩니다.

## 5. 원고 빌드 검사 (`library.mjs` · `index.mjs`)
| 검사 | 상태 |
|---|---|
| 확장 키 14종 허용 목록, 기존 원고 키 덮어쓰기 금지, `kind` · `depth` 값 및 깊이별 모듈 예산 | 현행 |
| Plain-Only 칸 마크업 금지, 강조 짝 맞춤, 금지 글리프, 비합쇼체 어미 | 현행 |
| 옛 분류 주소(`moved`)의 이동 위치 존재 | 현행 |
| **칸별 단일 출처**: 같은 글의 같은 칸이 `records.json` · `teaching.mjs` · `guides.mjs` · `fields/*` 중 두 곳 이상이면 실패 | 현행 |
| **파일과 분류 일치**: `fields/<분야>.mjs`의 글은 `tree.mjs` 분류와 같아야 함 | 현행 |
| `quick` 칸 30자 이하, 3열 표 첫 열 12자 이하, `trapsDetail`과 `howto.traps` 길이 일치 | 현행 |
| `meta.*.src`가 같은 글 `refs`에 있음, 배너 `kind`는 `age` · `billing` · `terms`만, 오래된 `meta.checked`는 경고만 | 현행 |
| 같은 문장 3편 이상 반복, 근거 없는 평가어 목록 차단(7대 금지선) | 현행 |
| 오류 사전(`errors.json`) 60건 이상, kebab-case `id`, `causes` 2개 이상, `https://` 출처, `link` 실존, 합쇼체·금지 글리프 검사 | 현행 |

- 허용 키를 바꾸면 질문 기능의 원고 수집기(`chat-sources.mjs`, 병행 작업)의 허용 키도 같은 커밋에서 맞춥니다.
- `extras.mjs` → `fields/basics.mjs` 이관 커밋은 `pages-v2/` 산출물 바이트 일치를 검증 완료했습니다.

## 6. 목록 데이터(`chapters`) 계약 (현행)
- **허용 키**: `id` · `name` · `cat` · `sub` · `slug` · `lead` · `signals` · `alias` · `en` · `demo` · `archived` · `topics` · `deep` · `badge` · `depth` · `scope` · `obs` · `flags`. 글 본문과 확장 데이터는 글별 `entries/<id>.js`로 늦게 불러옵니다.
- **유입 금지 키**: `extras` · `howto` · `essay` · `practice` · `refs` · `meta`. `check-public.mjs`가 `ALLOWED_CHAPTER_KEYS`로 매 빌드 검사합니다.

## 7. 성능·번들 예산 (현행: `check-public.mjs` 강제)
| 대상 | 경고 | 실패 |
|---|---|---|
| 초기 카탈로그(글 목록·오류 색인) | — | 원본 `>550 KB` 또는 gzip `>150 KB` |
| 초기 JS 합계 | — | gzip `>230 KB` |
| CSS(`styles/guide.css`) | — | gzip `>40 KB` |
| 글 본문 하나(`entries/<id>.js`) | `24 KB` | `48 KB` |
| 글꼴(`fonts/ui.woff2`) | `300 KB` | `360,000 B` |

## 8. 지연 로드 스크립트
- 현행: `scripts/optics.js` · `scripts/concepts.js` · `scripts/terms.js` · `scripts/lexicon-<번호>.js` · `scripts/refs.js` · `scripts/errors.js` · `scripts/mypage.js` · `scripts/community.js` · `scripts/reader.js`.
- 오류 메시지 사전 `scripts/errors.js`(데이터 `atlas/site/content/v2/errors.json` 70건)는 `#errors` 또는 `#errors/<slug>`를 처음 열 때만 불러옵니다.

### 8.1 용어 백과 전달 방식 (현행)
- 첫 화면의 `catalog.js`에는 용어를 싣지 않습니다. 용어가 늘어도 첫 화면 용량은 그대로입니다.
- 글에 보일 용어(핵심 용어 최대 5개, 제목 아래 풀이 최대 2개)는 빌드가 `content/term-links.mjs`로 골라 글 파일의 `keyTerms`와 `leadTerms`에 넣습니다.
- 이름·분류·한 줄 뜻 전체는 `scripts/terms.js`에 있고, 백과·오류 사전·검색·질문·출처를 처음 열 때 한 번 받습니다(`termsReady()`, `catalog.js`). 받지 못해도 글 검색은 됩니다.
- 뜻·예시·차이·요청 문장은 분야별 파일 `scripts/lexicon-<번호>.js`에 나눕니다. 번호는 `lexicon-groups.json`의 분야 순서입니다.
- 글에서 용어를 펼치면 그 분야 파일 하나만 받습니다. 백과에서 검색을 시작하거나 출처 목록을 열 때만 전체를 한 파일씩 차례로 받습니다(`lexiconReady()`, `reading.js`).
- 용어에는 보는 곳(`seen`), 짧은 코드(`code`, 240자까지), 수치 확인일(`checked`, `2026.12.22` 형식)을 더 적을 수 있습니다.

## 9. 검증 게이트와 CI (현행)
- **CI(`pages.yml`) 5대 게이트**: `index.mjs --public` · `check-public.mjs` · `verify-design-tokens.mjs` · `lint-wiki.mjs` · `pages-check.cjs`(로컬 정적 서버 대상 Chromium + WebKit 필수 8케이스, `±1px` 경계값, 200% 글자 확대, `#errors` 및 `⌘K` 정규화 매칭).
- 크롬 검사는 마스코트(`pet`)·대화(`talk`)·글과 목록(`read`)을 서로 다른 브라우저에서 돌립니다. CI에는 그래픽 카드가 없어 3D를 CPU로 그리므로, 새 검사를 더할 때 한 브라우저에 몰아넣지 않습니다. 고양이를 확인하지 않는 검사는 새 쪽을 열 때 `calm(p)`로 앱의 '가만히 있기'를 켭니다. 쉬는 고양이도 1초에 30번 그려져 다른 화면 검사까지 느려지기 때문이며, 움직이는 고양이와 함께 화면을 옮겨 다니는 확인은 webkit 전체 검사가 맡습니다.
- `pages-check.cjs`는 기존 흐름에 `addInitScript`로 `px-guide-level`을 JSON 문자열 `"expert"`로 넣고, 새 방문(수준 선택 화면)은 별도 컨텍스트에서 검사합니다.
- Playwright WebKit은 실제 Safari가 아니므로 출시 전 실기기 검수를 따로 합니다.
