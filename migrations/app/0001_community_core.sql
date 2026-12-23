-- Play-X Studio 커뮤니티·회원·관리자 기본 스키마 (APP_DB: play-x-community)
-- 시각은 ISO-8601 UTC 문자열(YYYY-MM-DDTHH:MM:SSZ), 식별자는 UUID 또는 슬러그 TEXT를 사용합니다.

-- 1. 역할(등급) 정의
CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  rank INTEGER NOT NULL CHECK (rank >= 0),
  is_system INTEGER NOT NULL DEFAULT 1 CHECK (is_system IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 2. 세부 권한 정의
CREATE TABLE IF NOT EXISTS permissions (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('post', 'comment', 'community', 'member', 'admin')),
  description TEXT NOT NULL
);

-- 3. 역할-권한 연결표 (RBAC)
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id TEXT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- 4. 회원 계정 (비밀번호는 반드시 해시값만 저장하며 평문은 저장하지 않습니다)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  email_verified INTEGER NOT NULL DEFAULT 0 CHECK (email_verified IN (0, 1)),
  password_hash TEXT,
  auth_provider TEXT NOT NULL DEFAULT 'email' CHECK (auth_provider IN ('email', 'google', 'github', 'kakao', 'naver')),
  auth_subject TEXT,
  nickname TEXT NOT NULL UNIQUE,
  display_name TEXT,
  school_level TEXT CHECK (school_level IS NULL OR school_level IN ('elementary', 'middle', 'high', 'other')),
  bio TEXT NOT NULL DEFAULT '',
  role_id TEXT NOT NULL DEFAULT 'member' REFERENCES roles(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'withdrawn')),
  suspended_until TEXT,
  suspend_reason TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  last_login_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS users_provider_subject
  ON users(auth_provider, auth_subject)
  WHERE auth_subject IS NOT NULL;
CREATE INDEX IF NOT EXISTS users_role_status ON users(role_id, status);
CREATE INDEX IF NOT EXISTS users_created_at ON users(created_at DESC);

-- 5. 로그인 세션 (토큰 원문 대신 SHA-256 해시만 저장합니다)
CREATE TABLE IF NOT EXISTS user_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  ip_hash TEXT,
  user_agent TEXT,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS user_sessions_user_expires ON user_sessions(user_id, expires_at);
CREATE INDEX IF NOT EXISTS user_sessions_expires ON user_sessions(expires_at);

-- 6. 관리자·운영자 전용 등록부
CREATE TABLE IF NOT EXISTS admin_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '운영자',
  scope_note TEXT NOT NULL DEFAULT '',
  granted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  granted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 7. 관리자 작업 감사 로그 (회원 정지, 등급 변경, 글 숨김 등 추적용)
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('user', 'post', 'comment', 'board', 'report', 'setting')),
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  before_json TEXT,
  after_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS admin_audit_created ON admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS admin_audit_target ON admin_audit_logs(target_type, target_id);
CREATE INDEX IF NOT EXISTS admin_audit_actor ON admin_audit_logs(actor_user_id, created_at DESC);

-- 8. 게시판 분류
CREATE TABLE IF NOT EXISTS boards (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  read_min_rank INTEGER NOT NULL DEFAULT 0 CHECK (read_min_rank >= 0),
  write_min_rank INTEGER NOT NULL DEFAULT 10 CHECK (write_min_rank >= 0),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 9. 회원 게시글
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  board_id TEXT NOT NULL REFERENCES boards(id),
  author_id TEXT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'hidden', 'deleted')),
  is_pinned INTEGER NOT NULL DEFAULT 0 CHECK (is_pinned IN (0, 1)),
  is_locked INTEGER NOT NULL DEFAULT 0 CHECK (is_locked IN (0, 1)),
  view_count INTEGER NOT NULL DEFAULT 0 CHECK (view_count >= 0),
  like_count INTEGER NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  comment_count INTEGER NOT NULL DEFAULT 0 CHECK (comment_count >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  deleted_at TEXT
);
CREATE INDEX IF NOT EXISTS posts_board_feed ON posts(board_id, status, is_pinned DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS posts_author ON posts(author_id, created_at DESC);

-- 10. 댓글·대댓글
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES users(id),
  parent_id TEXT REFERENCES comments(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'hidden', 'deleted')),
  like_count INTEGER NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS comments_post_created ON comments(post_id, status, created_at ASC);
CREATE INDEX IF NOT EXISTS comments_author ON comments(author_id, created_at DESC);

-- 11. 게시글 반응 (좋아요·북마크, 회원당 종류별 1회)
CREATE TABLE IF NOT EXISTS post_reactions (
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('like', 'bookmark')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (post_id, user_id, kind)
);
CREATE INDEX IF NOT EXISTS post_reactions_user ON post_reactions(user_id, kind, created_at DESC);

-- 12. 신고 및 모더레이션 접수
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL REFERENCES users(id),
  target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment', 'user')),
  target_id TEXT NOT NULL,
  reason_code TEXT NOT NULL CHECK (reason_code IN ('spam', 'abuse', 'privacy', 'copyright', 'other')),
  detail TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  handled_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  handled_note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  handled_at TEXT
);
CREATE INDEX IF NOT EXISTS reports_status_created ON reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS reports_target ON reports(target_type, target_id);

-- 기본 역할 4단계 시드
INSERT OR IGNORE INTO roles (id, name, description, rank, is_system) VALUES
  ('member', '일반 회원', '게시글 작성, 댓글, 좋아요·북마크, 신고 등 기본 커뮤니티 활동을 할 수 있습니다.', 10, 1),
  ('verified_teacher', '인증 교사', '일반 회원 권한에 더해 교사 인증 배지와 수업 자료 공유 권한을 갖습니다.', 20, 1),
  ('moderator', '운영자', '공지 작성·고정, 신고 처리, 부적절한 게시글·댓글 숨김과 복구를 수행합니다.', 50, 1),
  ('super_admin', '최고 관리자', '회원 등급·상태 변경, 관리자 임명, 게시판 설정, 감사 로그 열람 등 전체 권한을 갖습니다.', 100, 1);

-- 세부 권한 20종 시드
INSERT OR IGNORE INTO permissions (id, category, description) VALUES
  ('post:read', 'post', '공개 게시글 열람'),
  ('post:create', 'post', '새 게시글 작성'),
  ('post:edit_own', 'post', '본인 게시글 수정'),
  ('post:delete_own', 'post', '본인 게시글 삭제'),
  ('post:moderate', 'post', '타인 게시글 숨김·복구·잠금'),
  ('post:pin', 'post', '게시글 상단 고정 및 공지 작성'),
  ('comment:create', 'comment', '댓글·대댓글 작성'),
  ('comment:edit_own', 'comment', '본인 댓글 수정'),
  ('comment:delete_own', 'comment', '본인 댓글 삭제'),
  ('comment:moderate', 'comment', '타인 댓글 숨김·복구'),
  ('community:react', 'community', '게시글 좋아요·북마크 토글'),
  ('community:share_lesson', 'community', '인증 교사 전용 수업 자료·사례 등록'),
  ('community:report', 'community', '부적절한 글·댓글·회원 신고'),
  ('report:resolve', 'admin', '접수된 신고 검토 및 처리'),
  ('member:read_list', 'member', '관리 화면에서 회원 목록·상태 조회'),
  ('member:manage_status', 'member', '회원 이용 정지·해제 처리'),
  ('member:manage_role', 'member', '회원 등급(역할) 변경'),
  ('admin:manage_profiles', 'admin', '운영자·관리자 임명 및 해제'),
  ('admin:view_audit', 'admin', '관리자 작업 감사 로그 열람'),
  ('admin:manage_boards', 'admin', '게시판 생성·순서·권한 설정');

-- 역할별 기본 권한 연결
INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES
  -- 일반 회원 (member)
  ('member', 'post:read'),
  ('member', 'post:create'),
  ('member', 'post:edit_own'),
  ('member', 'post:delete_own'),
  ('member', 'comment:create'),
  ('member', 'comment:edit_own'),
  ('member', 'comment:delete_own'),
  ('member', 'community:react'),
  ('member', 'community:report'),
  -- 인증 교사 (verified_teacher)
  ('verified_teacher', 'post:read'),
  ('verified_teacher', 'post:create'),
  ('verified_teacher', 'post:edit_own'),
  ('verified_teacher', 'post:delete_own'),
  ('verified_teacher', 'comment:create'),
  ('verified_teacher', 'comment:edit_own'),
  ('verified_teacher', 'comment:delete_own'),
  ('verified_teacher', 'community:react'),
  ('verified_teacher', 'community:share_lesson'),
  ('verified_teacher', 'community:report'),
  -- 운영자 (moderator)
  ('moderator', 'post:read'),
  ('moderator', 'post:create'),
  ('moderator', 'post:edit_own'),
  ('moderator', 'post:delete_own'),
  ('moderator', 'post:moderate'),
  ('moderator', 'post:pin'),
  ('moderator', 'comment:create'),
  ('moderator', 'comment:edit_own'),
  ('moderator', 'comment:delete_own'),
  ('moderator', 'comment:moderate'),
  ('moderator', 'community:react'),
  ('moderator', 'community:share_lesson'),
  ('moderator', 'community:report'),
  ('moderator', 'report:resolve'),
  ('moderator', 'member:read_list'),
  ('moderator', 'admin:view_audit'),
  -- 최고 관리자 (super_admin: 전체 권한)
  ('super_admin', 'post:read'),
  ('super_admin', 'post:create'),
  ('super_admin', 'post:edit_own'),
  ('super_admin', 'post:delete_own'),
  ('super_admin', 'post:moderate'),
  ('super_admin', 'post:pin'),
  ('super_admin', 'comment:create'),
  ('super_admin', 'comment:edit_own'),
  ('super_admin', 'comment:delete_own'),
  ('super_admin', 'comment:moderate'),
  ('super_admin', 'community:react'),
  ('super_admin', 'community:share_lesson'),
  ('super_admin', 'community:report'),
  ('super_admin', 'report:resolve'),
  ('super_admin', 'member:read_list'),
  ('super_admin', 'member:manage_status'),
  ('super_admin', 'member:manage_role'),
  ('super_admin', 'admin:manage_profiles'),
  ('super_admin', 'admin:view_audit'),
  ('super_admin', 'admin:manage_boards');

-- 기본 게시판 4개 시드
INSERT OR IGNORE INTO boards (id, name, description, read_min_rank, write_min_rank, sort_order) VALUES
  ('notice', '공지사항', 'Play-X Studio 업데이트와 운영 안내를 올립니다.', 0, 50, 1),
  ('free', '자유·질문', '게임 제작 중 궁금한 점이나 이야기를 나눕니다.', 0, 10, 2),
  ('showcase', '작품 공유', '직접 만든 수업용 게임과 프로토타입을 공유합니다.', 0, 10, 3),
  ('tips', '수업 활용 팁', '교실 적용 경험과 바이브코딩 노하우를 나눕니다.', 0, 10, 4);
