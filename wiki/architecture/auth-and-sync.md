---
id: arch-auth-and-sync
category: architecture
status: active
updated: 2026-12-23
code_refs:
  - atlas/server/auth.mjs
  - atlas/server/posts.mjs
  - atlas/server/media.mjs
  - atlas/server/turnstile.mjs
  - atlas/server/test/auth.test.mjs
  - atlas/server/test/posts.test.mjs
  - atlas/site/ui/v2/account.js
  - atlas/site/ui/v2/mypage.js
  - atlas/site/ui/v2/community.js
  - atlas/site/ui/privacy.html
  - atlas/site/ui/terms.html
  - migrations/app/0001_community_core.sql
  - migrations/app/0002_auth_unified_and_attachments.sql
---

# 통합 인증 · RBAC · 커뮤니티 · R2 첨부 계약

이 문서는 [ADR-0012](../decisions/ADR-0012-google-oauth.md)를 확장한 통합 인증·동기화·커뮤니티 백엔드 및 지연 로드 프런트엔드 규격을 정리합니다.

## 1. 단일 회원·커뮤니티 정본 D1 (`APP_DB`)
- 운영 `play-x-community`와 프리뷰 `play-x-community-preview`를 `APP_DB`로 바인딩하여 챗봇 전용 `CHAT_DB`(`play-x-chat`)와 분리합니다.
- 스키마는 `migrations/app/0001_community_core.sql`(역할 4단계·권한 20종·회원·세션·관리자·감사 로그·게시판·게시글·댓글·반응·신고)과 `migrations/app/0002_auth_unified_and_attachments.sql`(프로필/아바타·`user_state`·R2 `post_attachments`)로 관리합니다.
- 모든 신규 가입(Google OAuth·이메일)은 `role_id = 'member'`로 고정하며, 클라이언트 입력으로 관리자 권한을 승격할 수 없습니다.

## 2. 서버 엔드포인트 (`functions/api/*`)
| 경로 | 메서드 | 역할 | 보안 검증 |
|---|---|---|---|
| `/api/auth/google`, `/api/auth/callback` | `GET` | Google OAuth 2.0 (PKCE·JWKS) | `returnTo` 내부 해시 제한, `state`/`nonce`/서명/`email_verified` 검증 |
| `/api/auth/register`, `/api/auth/login` | `POST` | 이메일 회원가입·로그인 | `Origin` 일치 + JSON + PBKDF2-SHA256(100,000회) + Turnstile(`register`/`login`) |
| `/api/auth/me`, `/api/auth/profile`, `/api/auth/sync` | `GET`/`PATCH`/`PUT` | 세션·RBAC·프로필·학습 동기화 | `Origin` 일치 + 24시간 슬라이딩 갱신 + 기존 `user.role`(직함) 호환 유지 |
| `/api/auth/logout`, `/api/auth/account` | `POST`/`DELETE` | 로그아웃 및 회원 탈퇴 | 활동 이력 없으면 완전 삭제, 게시글/댓글이 있으면 안전 익명화(`withdrawn`) |
| `/api/posts/boards`, `/api/posts`, `/api/posts/:id` | `GET`/`POST`/`PATCH`/`DELETE` | 게시판 목록·글쓰기·수정·삭제 | 게시판 최소 등급(`write_min_rank`)·RBAC 검사, Turnstile(`post_create`), 운영자 조치 시 `admin_audit_logs` 기록 |
| `/api/posts/:id/comments`, `/api/posts/:id/comments/:commentId` | `GET`/`POST`/`PATCH`/`DELETE` | 댓글·대댓글 CRUD | 잠긴 글 차단, Turnstile(`comment_create`), 삭제 시 스레드 보존 마스킹 |
| `/api/posts/:id/react`, `/api/posts/:id/report` | `POST` | 좋아요·북마크 토글 및 신고 | 회원당 종류별 1회 토글, 중복 미처리 신고 409 차단 |
| `/api/media/upload`, `/api/media/:id` | `POST`/`GET`/`DELETE` | Cloudflare R2(`MEDIA_BUCKET`) 첨부 | 매직바이트 검증, SVG/HTML 차단, `Content-Security-Policy: default-src 'none'; sandbox`, 문서류 `attachment` 강제 |

## 3. 쿠키 · Turnstile · 지연 로드 규약
- **쿠키 이름**: HTTPS 운영 `__Host-px_session`/`__Host-px_oauth`, 로컬 HTTP `px_session`/`px_oauth`. DB에는 `HMAC-SHA256(AUTH_SECRET, "session:" + rawToken)` 해시만 저장합니다.
- **Turnstile**: `TURNSTILE_ENABLED = "1"`일 때만 클라이언트에서 `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit`를 지연 로드하며, 서버 `siteverify`에서 `success`, `action`, `hostname`(운영에 `localhost` 제외)을 fail-closed로 검증합니다.
- **지연 로드**: `#mypage` 진입 시 `scripts/mypage.js`, `#community` 진입 시 `scripts/community.js`를 불러 초기 번들 예산을 유지합니다.
