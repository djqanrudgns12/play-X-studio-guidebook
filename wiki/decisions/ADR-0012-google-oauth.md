---
id: adr-0012-google-oauth
category: decision
status: accepted
updated: 2026-12-23
code_refs:
  - atlas/server/auth.mjs
  - atlas/site/ui/v2/account.js
  - atlas/site/ui/v2/mypage.js
  - migrations/0002_auth.sql
---

# ADR-0012: Google OAuth 2.0 서버 주도 인증 및 마이페이지 지연 로드

## 결정
Play-X Studio의 선택적 로그인 기능은 **Cloudflare Pages Functions + 기존 D1(`CHAT_DB`)** 기반의 **서버 주도 Google OAuth 2.0(Authorization Code + PKCE S256 + OIDC JWKS 검증 + `HttpOnly` 세션 쿠키)**으로 구현하며, 마이페이지 상세 UI는 `scripts/mypage.js`로 지연 로드합니다.

## 까닭
1. **CSP 무변경**: 브라우저에 외부 Google JS SDK나 외부 Auth 도메인 호출을 넣지 않으므로 `script-src 'self' 'wasm-unsafe-eval'`, `connect-src 'self'`, `img-src 'self' data: blob:`, `frame-ancestors 'none'`, `form-action 'none'` 계약을 그대로 유지합니다.
2. **번들 예산 보호**: 초기 JS(230 KiB gzip)와 CSS(40 KiB gzip) 여유를 지키기 위해 상단 사용자 메뉴·인증 상태·동기화 훅만 초기 번들(`account.js`)에 남기고, `#mypage` 렌더링·폼·아바타 업로드는 `scripts/mypage.js`로 분리합니다.
3. **비로그인 하위 호환과 공용 기기 보호**: 비로그인(게스트) 이용자는 기존과 동일하게 모든 문서를 열람합니다. Google OAuth 요청에는 `prompt=select_account`를 포함하고, 로그아웃 시 "이 기기에 남은 기록 함께 지우기" 선택지를 제공합니다.
4. **정식 런칭 요건 충족**: 비민감 스코프(`openid`, `email`, `profile`)만 요청하며 정적 법무 페이지(`/privacy.html`, `/terms.html`)와 `robots.txt`(`Allow: /`, `Disallow: /api/`)를 공개 산출물에 포함합니다.

## 결과
- D1 마이그레이션 `migrations/0002_auth.sql`(`users`, `sessions`, `user_state`)과 `functions/api/auth/*` 엔드포인트 7종을 추가합니다.
- 학습 설정 4종(`saved`, `progress`, `level`, `large`)은 로그인 시 계정에 동기화하며, AI 챗봇 대화 본문(IndexedDB)과 기존 기기·IP 한도(`ask.mjs`)는 기존 동작을 유지합니다.
