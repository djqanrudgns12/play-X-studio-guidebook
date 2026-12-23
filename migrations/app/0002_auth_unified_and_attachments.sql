-- 통합 인증(Google OAuth + 이메일 회원가입/로그인) · 학습 상태 동기화 · R2 첨부파일 메타데이터
-- 대상 D1: APP_DB (play-x-community / play-x-community-preview)

-- 1. 기존 users 테이블에 마이페이지 프로필·Google 아바타 컬럼 추가
ALTER TABLE users ADD COLUMN job_title TEXT NOT NULL DEFAULT '수업 게임 제작자';
ALTER TABLE users ADD COLUMN avatar_data TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN avatar_preset TEXT NOT NULL DEFAULT 'user';
ALTER TABLE users ADD COLUMN google_avatar_data TEXT NOT NULL DEFAULT '';

-- 2. 세션 슬라이딩 갱신용 마지막 활동 시각 컬럼 추가
ALTER TABLE user_sessions ADD COLUMN last_seen_at TEXT;

-- 3. 기기 간 학습 상태 동기화 (기존 /api/auth/sync 호환)
CREATE TABLE IF NOT EXISTS user_state (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  saved_json TEXT NOT NULL DEFAULT '[]',
  progress_json TEXT NOT NULL DEFAULT '{"v":1,"items":{}}',
  level TEXT NOT NULL DEFAULT '',
  large INTEGER NOT NULL DEFAULT 0 CHECK (large IN (0, 1)),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  updated_at INTEGER NOT NULL
);

-- 4. 게시글 사진·파일 첨부 메타데이터 (실제 바이너리는 Cloudflare R2 MEDIA_BUCKET 저장)
CREATE TABLE IF NOT EXISTS post_attachments (
  id TEXT PRIMARY KEY,
  post_id TEXT REFERENCES posts(id) ON DELETE CASCADE,
  uploader_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  r2_key TEXT NOT NULL UNIQUE,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  kind TEXT NOT NULL CHECK (kind IN ('image', 'file')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'attached', 'deleted')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS post_attachments_post ON post_attachments(post_id, status);
CREATE INDEX IF NOT EXISTS post_attachments_uploader ON post_attachments(uploader_id, status, created_at DESC);
