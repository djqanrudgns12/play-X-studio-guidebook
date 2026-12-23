---
id: arch-auth-and-sync
category: architecture
status: active
updated: 2026-12-23
code_refs:
  - atlas/server/auth.mjs
  - atlas/server/test/auth.test.mjs
  - atlas/site/ui/v2/account.js
  - atlas/site/ui/v2/mypage.js
  - atlas/site/ui/privacy.html
  - atlas/site/ui/terms.html
  - migrations/0002_auth.sql
---

# Google OAuth 2.0 인증 · 세션 · 동기화 계약

이 문서는 [ADR-0012](../decisions/ADR-0012-google-oauth.md)의 기술 규격을 정리합니다.

## 1. 서버 엔드포인트 (`functions/api/auth/*` → `atlas/server/auth.mjs`)
| 경로 | 메서드 | 역할 | 보안 검증 |
|---|---|---|---|
| `/api/auth/google` | `GET` | Google OAuth 동의 화면 이동 | `returnTo` 내부 해시 정규식 검증, PKCE(S256)+`state`+`nonce` HMAC 쿠키(10분) |
| `/api/auth/callback` | `GET` | 토큰 교환·세션 발급·복귀 | `state`·쿠키 만료 검증 후 즉시 쿠키 폐기, Google JWKS(RS256) 서명·`iss`/`aud`/`exp`/`nonce`/`email_verified` 검증 |
| `/api/auth/me` | `GET` | 로그인 상태·프로필·동기화 상태 조회 | `Origin` 일치 확인(존재 시), 24시간 경과 세션 슬라이딩 갱신 |
| `/api/auth/profile` | `PATCH` | 이름·역할·아바타 저장 및 Google 사진 복원 | `Origin` 일치 + `application/json` + 세션 필수, 아바타 data URL 96 KiB 이하 |
| `/api/auth/sync` | `PUT` | `saved`·`progress`·`level`·`large` 저장 | `Origin` 일치 + `application/json` + 세션 필수, 본문 36 KiB 이하 |
| `/api/auth/logout` | `POST` | 세션 DB 삭제 및 쿠키 만료 | `Origin` 일치 필수, 멱등 응답 |
| `/api/auth/account` | `DELETE` | 회원 탈퇴 및 서버 데이터 영구 삭제 | `Origin` 일치 + `{ confirm: true }` + 세션 필수, `sessions`·`user_state`·`users` 원자 삭제 |

## 2. 쿠키 · 비밀값 · 아바타 CSP 정책
- **쿠키 이름**: HTTPS 운영에서는 `__Host-px_session`, `__Host-px_oauth`(`HttpOnly; Secure; SameSite=Lax; Path=/`), `localhost`/`127.0.0.1` 로컬 HTTP 개발에서는 `px_session`, `px_oauth`를 사용합니다.
- **세션 저장**: DB `sessions.token_hash`에는 원문 토큰 대신 `HMAC-SHA256(AUTH_SECRET, "session:" + rawToken)` 해시만 저장합니다.
- **환경 변수**: `wrangler.toml`에 `AUTH_ENABLED = "1"`을 두고, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`은 Cloudflare Pages Secrets 및 비추적 `.dev.vars`에만 저장합니다.
- **Google 프로필 사진**: `img-src 'self' data: blob:` CSP를 유지하기 위해 콜백 시 서버가 `*.googleusercontent.com`에서만 이미지를 1회 받아(3초 타임아웃, 128 KiB 제한, 리다이렉트 차단) `data:` URL로 캐시합니다.

## 3. 클라이언트 동기화 및 병합 규칙
- `px-guide-accountOwner`에 마지막 로그인 사용자 ID를 기록합니다.
- **게스트 → 로그인**: `saved`와 `progress`(동일 해시 기준)를 합집합 병합해 기록 유실을 막고 서버로 올립니다.
- **다른 계정 전환**: 이전 계정의 로컬 잔재를 섞지 않고 새 계정의 서버 상태로 교체합니다.
- **지연 로드**: `#mypage` 진입 시에만 `PX_LOAD.script('scripts/mypage.js')`를 불러옵니다.

## 4. 공개 법무 페이지와 크롤러 계약
- 정적 HTML `/privacy.html`(개인정보처리방침)과 `/terms.html`(이용약관)을 공개 산출물에 포함합니다.
- JS 미실행 검증 크롤러 대응을 위해 `index.html`의 `#siteFooter` 초기 정적 HTML과 `footer.js` 동적 푸터 모두에 `privacy.html`·`terms.html` 링크를 유지합니다.
- `robots.txt`는 `Allow: /`와 `Disallow: /api/`를 사용합니다.
