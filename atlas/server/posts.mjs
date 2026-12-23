// Play-X Studio 게시판·글쓰기·댓글·반응·신고 API 서버
// 단일 정본 D1: env.APP_DB (play-x-community / play-x-community-preview)
import {
  authenticateRequest,
  fail,
  hasPermission,
  isoAt,
  jsonResp,
  parseIsoMs,
  readJsonBody,
  recordAuditLog,
  requireSameOrigin
} from './auth.mjs'
import { verifyTurnstile } from './turnstile.mjs'

const MAX_POST_BODY = 64 * 1024
const MAX_COMMENT_BODY = 12 * 1024
const MAX_SMALL_BODY = 8 * 1024
const MAX_TITLE_LEN = 120
const MAX_CONTENT_LEN = 20_000
const MAX_COMMENT_LEN = 2_000
const MAX_TAGS = 5
const MAX_TAG_LEN = 24
const MAX_ATTACHMENTS_PER_POST = 5
const ALLOWED_REPORT_REASONS = new Set(['spam', 'abuse', 'privacy', 'copyright', 'other'])
const ALLOWED_PRESETS = new Set(['user', 'sparkles', 'compass', 'book-open', 'box', 'layers'])
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/

function getAppDb(env) {
  const db = env?.APP_DB
  return db?.prepare && db?.batch ? db : null
}

function escapeLike(raw) {
  return raw.replace(/[\\%_]/g, ch => '\\' + ch)
}

function cleanSingleLine(raw, maxLen) {
  if (typeof raw !== 'string') return ''
  return raw.replace(/[\x00-\x1f\x7f]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLen)
}

function cleanMultiline(raw, maxLen) {
  if (typeof raw !== 'string') return ''
  return raw.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').replace(/\r\n/g, '\n').trim().slice(0, maxLen)
}

function parseTags(raw) {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw) || raw.length > MAX_TAGS) return null
  const out = []
  const seen = new Set()
  for (const item of raw) {
    if (typeof item !== 'string') return null
    const tag = cleanSingleLine(item, MAX_TAG_LEN)
    if (!tag) continue
    const key = tag.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      out.push(tag)
    }
  }
  return out
}

function parseAttachmentIds(raw) {
  if (raw === undefined || raw === null) return null
  if (!Array.isArray(raw) || raw.length > MAX_ATTACHMENTS_PER_POST) return false
  const out = []
  const seen = new Set()
  for (const item of raw) {
    if (typeof item !== 'string' || !ID_RE.test(item)) return false
    if (!seen.has(item)) {
      seen.add(item)
      out.push(item)
    }
  }
  return out
}

function parseJsonArray(raw) {
  try {
    const parsed = JSON.parse(raw || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function formatAuthor(row) {
  return {
    id: row.author_id,
    nickname: row.author_nickname || '알 수 없음',
    name: row.author_display_name || row.author_nickname || '알 수 없음',
    roleId: row.author_role_id || 'member',
    avatar: row.author_avatar_data || '',
    avatarPreset: ALLOWED_PRESETS.has(row.author_avatar_preset) ? row.author_avatar_preset : 'user'
  }
}

function formatAttachment(row) {
  return {
    id: row.id,
    url: `/api/media/${row.id}`,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    kind: row.kind,
    createdAt: parseIsoMs(row.created_at)
  }
}

function formatPostSummary(row) {
  return {
    id: row.id,
    boardId: row.board_id,
    boardName: row.board_name || row.board_id,
    title: row.title,
    tags: parseJsonArray(row.tags_json),
    status: row.status,
    isPinned: Boolean(row.is_pinned),
    isLocked: Boolean(row.is_locked),
    viewCount: row.view_count ?? 0,
    likeCount: row.like_count ?? 0,
    commentCount: row.comment_count ?? 0,
    attachmentCount: row.attachment_count ?? 0,
    author: formatAuthor(row),
    createdAt: parseIsoMs(row.created_at),
    updatedAt: parseIsoMs(row.updated_at)
  }
}

function formatPostDetail(row, attachments = [], viewer = null) {
  return {
    ...formatPostSummary(row),
    content: row.content,
    attachments: attachments.map(formatAttachment),
    viewer
  }
}

function formatComment(row, viewerIsMod = false) {
  let content = row.content
  if (row.status === 'deleted') content = '삭제된 댓글입니다.'
  else if (row.status === 'hidden' && !viewerIsMod) content = '숨김 처리된 댓글입니다.'
  return {
    id: row.id,
    postId: row.post_id,
    parentId: row.parent_id ?? null,
    content,
    status: row.status,
    likeCount: row.like_count ?? 0,
    author: row.status === 'deleted' ? null : formatAuthor(row),
    createdAt: parseIsoMs(row.created_at),
    updatedAt: parseIsoMs(row.updated_at)
  }
}

function canReadPost(postRow, auth) {
  if (!postRow || postRow.status === 'deleted') return false
  const viewerRank = auth?.row?.role_rank ?? 0
  const isAuthor = Boolean(auth && auth.row.user_id === postRow.author_id)
  const isMod = hasPermission(auth, 'post:moderate')
  if (postRow.status === 'draft' || postRow.status === 'hidden') {
    return isAuthor || isMod
  }
  return viewerRank >= (postRow.board_read_min_rank ?? 0) || isAuthor || isMod
}

async function loadPostRow(db, postId) {
  return db.prepare(`
    SELECT p.*,
           b.name AS board_name, b.read_min_rank AS board_read_min_rank, b.write_min_rank AS board_write_min_rank,
           u.nickname AS author_nickname, u.display_name AS author_display_name,
           u.role_id AS author_role_id, u.avatar_data AS author_avatar_data, u.avatar_preset AS author_avatar_preset,
           (SELECT count(*) FROM post_attachments a WHERE a.post_id = p.id AND a.status = 'attached') AS attachment_count
    FROM posts p
    JOIN boards b ON b.id = p.board_id
    JOIN users u ON u.id = p.author_id
    WHERE p.id = ?1
  `).bind(postId).first()
}

export async function postsBoards(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'GET') return fail(405, 'method', 'GET 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, true)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  try {
    const auth = await authenticateRequest(request, env, url, now)
    const viewerRank = auth?.row?.role_rank ?? 0
    const canCreatePost = hasPermission(auth, 'post:create')
    const rows = await db.prepare(`
      SELECT b.id, b.name, b.description, b.read_min_rank, b.write_min_rank, b.sort_order,
             (SELECT count(*) FROM posts p WHERE p.board_id = b.id AND p.status = 'published') AS post_count
      FROM boards b
      WHERE b.is_active = 1 AND b.read_min_rank <= ?1
      ORDER BY b.sort_order ASC, b.id ASC
    `).bind(viewerRank).all()

    return jsonResp({
      boards: (rows.results || []).map(b => ({
        id: b.id,
        name: b.name,
        description: b.description,
        readMinRank: b.read_min_rank,
        writeMinRank: b.write_min_rank,
        postCount: b.post_count ?? 0,
        canWrite: Boolean(canCreatePost && viewerRank >= b.write_min_rank)
      }))
    })
  } catch {
    return fail(500, 'server', '게시판 목록을 불러오지 못했습니다.')
  }
}

export async function postsCollection(context, opts = {}) {
  const { request } = context
  if (request.method === 'GET') return listPosts(context, opts)
  if (request.method === 'POST') return createPost(context, opts)
  return fail(405, 'method', 'GET 또는 POST 요청만 허용합니다.')
}

async function listPosts(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, true)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const boardId = (url.searchParams.get('board') || '').trim()
  const authorParam = (url.searchParams.get('author') || '').trim()
  const mine = url.searchParams.get('mine') === '1'
  const rawStatus = (url.searchParams.get('status') || 'published').trim()
  const query = cleanSingleLine(url.searchParams.get('q') || '', 60)
  const page = Math.max(1, Math.min(1000, Number.parseInt(url.searchParams.get('page') || '1', 10) || 1))
  const limit = Math.max(1, Math.min(50, Number.parseInt(url.searchParams.get('limit') || '20', 10) || 20))
  const offset = (page - 1) * limit

  if (boardId && !ID_RE.test(boardId)) return fail(400, 'invalid_board', '게시판 식별자를 확인해 주십시오.')
  if (authorParam && !ID_RE.test(authorParam)) return fail(400, 'invalid_author', '작성자 식별자를 확인해 주십시오.')
  if (!['published', 'draft', 'hidden'].includes(rawStatus)) {
    return fail(400, 'invalid_status', '허용되지 않은 게시글 상태입니다.')
  }

  try {
    const auth = await authenticateRequest(request, env, url, now)
    const viewerRank = auth?.row?.role_rank ?? 0
    const isMod = hasPermission(auth, 'post:moderate')

    if (rawStatus === 'hidden' && !isMod) return fail(403, 'forbidden', '숨김 게시글 조회 권한이 없습니다.')
    if (rawStatus === 'draft' && !auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')
    if (mine && !auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')

    const where = ['b.is_active = 1', 'b.read_min_rank <= ?1', 'p.status = ?2']
    const params = [viewerRank, rawStatus]

    if (boardId) {
      params.push(boardId)
      where.push(`p.board_id = ?${params.length}`)
    }
    if (mine || (rawStatus === 'draft' && !isMod)) {
      params.push(auth.row.user_id)
      where.push(`p.author_id = ?${params.length}`)
    } else if (authorParam) {
      params.push(authorParam)
      where.push(`p.author_id = ?${params.length}`)
    }
    if (query) {
      params.push(`%${escapeLike(query)}%`)
      const idx = params.length
      where.push(`(p.title LIKE ?${idx} ESCAPE '\\' OR p.content LIKE ?${idx} ESCAPE '\\')`)
    }

    const whereSql = where.join(' AND ')
    const countRow = await db.prepare(`
      SELECT count(*) AS total
      FROM posts p
      JOIN boards b ON b.id = p.board_id
      WHERE ${whereSql}
    `).bind(...params).first()
    const total = countRow?.total ?? 0

    const listParams = [...params, limit, offset]
    const rows = await db.prepare(`
      SELECT p.id, p.board_id, p.author_id, p.title, p.tags_json, p.status,
             p.is_pinned, p.is_locked, p.view_count, p.like_count, p.comment_count,
             p.created_at, p.updated_at,
             b.name AS board_name,
             u.nickname AS author_nickname, u.display_name AS author_display_name,
             u.role_id AS author_role_id, u.avatar_data AS author_avatar_data, u.avatar_preset AS author_avatar_preset,
             (SELECT count(*) FROM post_attachments a WHERE a.post_id = p.id AND a.status = 'attached') AS attachment_count
      FROM posts p
      JOIN boards b ON b.id = p.board_id
      JOIN users u ON u.id = p.author_id
      WHERE ${whereSql}
      ORDER BY p.is_pinned DESC, p.created_at DESC
      LIMIT ?${listParams.length - 1} OFFSET ?${listParams.length}
    `).bind(...listParams).all()

    return jsonResp({
      items: (rows.results || []).map(formatPostSummary),
      page,
      limit,
      total,
      hasMore: offset + (rows.results?.length ?? 0) < total
    })
  } catch {
    return fail(500, 'server', '게시글 목록을 불러오지 못했습니다.')
  }
}

async function createPost(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')
  if (!hasPermission(auth, 'post:create')) return fail(403, 'forbidden', '게시글 작성 권한이 없습니다.')

  const body = await readJsonBody(request, MAX_POST_BODY)
  if (body instanceof Response) return body

  const turnstileToken = body.turnstileToken ?? body['cf-turnstile-response']
  const ts = await verifyTurnstile(env, request, turnstileToken, 'post_create', { fetchImpl: opts.fetch })
  if (!ts.ok) return fail(ts.status, ts.code, ts.message)

  const boardId = typeof body.boardId === 'string' ? body.boardId.trim() : ''
  if (!ID_RE.test(boardId)) return fail(400, 'invalid_board', '게시판을 선택해 주십시오.')

  const title = cleanSingleLine(body.title, MAX_TITLE_LEN)
  if (title.length < 2) return fail(400, 'invalid_title', '제목은 2자 이상 120자 이하로 입력해 주십시오.')

  const content = cleanMultiline(body.content, MAX_CONTENT_LEN)
  if (content.length < 1) return fail(400, 'invalid_content', '본문을 입력해 주십시오.')

  const tags = parseTags(body.tags)
  if (tags === null) return fail(400, 'invalid_tags', '태그는 최대 5개까지 문자열로 입력해 주십시오.')

  const status = body.status === 'draft' ? 'draft' : 'published'
  const isPinned = body.isPinned === true ? 1 : 0
  if (isPinned && !hasPermission(auth, 'post:pin')) {
    return fail(403, 'forbidden', '게시글 고정 권한이 없습니다.')
  }

  const attachmentIds = parseAttachmentIds(body.attachmentIds)
  if (attachmentIds === false) {
    return fail(400, 'invalid_attachments', '첨부파일은 게시글당 최대 5개까지 연결할 수 있습니다.')
  }

  try {
    const board = await db.prepare('SELECT id, name, write_min_rank, is_active FROM boards WHERE id = ?1').bind(boardId).first()
    if (!board || !board.is_active) return fail(404, 'board_not_found', '존재하지 않는 게시판입니다.')
    if ((auth.row.role_rank ?? 0) < board.write_min_rank) {
      return fail(403, 'board_write_forbidden', '이 게시판에 글을 작성할 권한이 없습니다.')
    }

    const validAttachmentIds = []
    if (attachmentIds && attachmentIds.length > 0) {
      for (const attId of attachmentIds) {
        const att = await db.prepare(
          'SELECT id, uploader_id, status FROM post_attachments WHERE id = ?1'
        ).bind(attId).first()
        if (!att || att.uploader_id !== auth.row.user_id || att.status !== 'pending') {
          return fail(400, 'invalid_attachments', '연결할 수 없는 첨부파일이 포함되어 있습니다.')
        }
        validAttachmentIds.push(att.id)
      }
    }

    const postId = crypto.randomUUID()
    const nowIso = isoAt(now)
    const stmts = [
      db.prepare(`
        INSERT INTO posts (
          id, board_id, author_id, title, content, tags_json,
          status, is_pinned, is_locked, created_at, updated_at
        ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 0, ?9, ?9)
      `).bind(postId, boardId, auth.row.user_id, title, content, JSON.stringify(tags), status, isPinned, nowIso)
    ]
    for (const attId of validAttachmentIds) {
      stmts.push(
        db.prepare(`UPDATE post_attachments SET post_id = ?1, status = 'attached' WHERE id = ?2 AND uploader_id = ?3 AND status = 'pending'`)
          .bind(postId, attId, auth.row.user_id)
      )
    }
    await db.batch(stmts)

    const saved = await loadPostRow(db, postId)
    const atts = await db.prepare(
      `SELECT id, original_name, mime_type, size_bytes, kind, created_at FROM post_attachments WHERE post_id = ?1 AND status = 'attached' ORDER BY created_at ASC`
    ).bind(postId).all()

    return jsonResp({
      post: formatPostDetail(saved, atts.results || [], {
        liked: false,
        bookmarked: false,
        canEdit: true,
        canDelete: true,
        canModerate: hasPermission(auth, 'post:moderate'),
        canPin: hasPermission(auth, 'post:pin')
      })
    }, 201)
  } catch {
    return fail(500, 'server', '게시글을 저장하지 못했습니다.')
  }
}

export async function postItem(context, opts = {}) {
  const { request } = context
  if (request.method === 'GET') return getPost(context, opts)
  if (request.method === 'PATCH') return updatePost(context, opts)
  if (request.method === 'DELETE') return deletePost(context, opts)
  return fail(405, 'method', 'GET, PATCH, DELETE 요청만 허용합니다.')
}

async function getPost(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, true)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const postId = String(params?.id || '').trim()
  if (!ID_RE.test(postId)) return fail(400, 'invalid_id', '게시글 식별자를 확인해 주십시오.')

  try {
    const [auth, post] = await Promise.all([
      authenticateRequest(request, env, url, now),
      loadPostRow(db, postId)
    ])
    if (!canReadPost(post, auth)) return fail(404, 'not_found', '게시글을 찾을 수 없습니다.')

    let viewCount = post.view_count ?? 0
    if (post.status === 'published' && url.searchParams.get('countView') !== '0') {
      await db.prepare('UPDATE posts SET view_count = view_count + 1 WHERE id = ?1').bind(postId).run()
      viewCount += 1
    }

    const atts = await db.prepare(
      `SELECT id, original_name, mime_type, size_bytes, kind, created_at FROM post_attachments WHERE post_id = ?1 AND status = 'attached' ORDER BY created_at ASC`
    ).bind(postId).all()

    let liked = false
    let bookmarked = false
    if (auth) {
      const reacts = await db.prepare(
        'SELECT kind FROM post_reactions WHERE post_id = ?1 AND user_id = ?2'
      ).bind(postId, auth.row.user_id).all()
      for (const r of reacts.results || []) {
        if (r.kind === 'like') liked = true
        if (r.kind === 'bookmark') bookmarked = true
      }
    }

    const isAuthor = Boolean(auth && auth.row.user_id === post.author_id)
    const isMod = hasPermission(auth, 'post:moderate')
    return jsonResp({
      post: formatPostDetail({ ...post, view_count: viewCount }, atts.results || [], {
        liked,
        bookmarked,
        canEdit: Boolean((isAuthor && hasPermission(auth, 'post:edit_own')) || isMod),
        canDelete: Boolean((isAuthor && hasPermission(auth, 'post:delete_own')) || isMod),
        canModerate: isMod,
        canPin: hasPermission(auth, 'post:pin')
      })
    })
  } catch {
    return fail(500, 'server', '게시글을 불러오지 못했습니다.')
  }
}

async function updatePost(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const postId = String(params?.id || '').trim()
  if (!ID_RE.test(postId)) return fail(400, 'invalid_id', '게시글 식별자를 확인해 주십시오.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  const body = await readJsonBody(request, MAX_POST_BODY)
  if (body instanceof Response) return body

  try {
    const existing = await loadPostRow(db, postId)
    if (!existing || existing.status === 'deleted') return fail(404, 'not_found', '게시글을 찾을 수 없습니다.')

    const isAuthor = existing.author_id === auth.row.user_id
    const canEditOwn = isAuthor && hasPermission(auth, 'post:edit_own')
    const canModerate = hasPermission(auth, 'post:moderate')
    const canPin = hasPermission(auth, 'post:pin')
    if (!canEditOwn && !canModerate && !canPin) {
      return fail(403, 'forbidden', '게시글을 수정할 권한이 없습니다.')
    }

    let nextTitle = existing.title
    let nextContent = existing.content
    let nextTagsJson = existing.tags_json
    let nextStatus = existing.status
    let nextPinned = existing.is_pinned
    let nextLocked = existing.is_locked
    let moderationChanged = false

    const wantsContentEdit = 'title' in body || 'content' in body || 'tags' in body || 'attachmentIds' in body
    if (wantsContentEdit && !canEditOwn) {
      return fail(403, 'forbidden', '본인 게시글 내용만 수정할 수 있습니다.')
    }

    if ('title' in body) {
      const v = cleanSingleLine(body.title, MAX_TITLE_LEN)
      if (v.length < 2) return fail(400, 'invalid_title', '제목은 2자 이상 120자 이하로 입력해 주십시오.')
      nextTitle = v
    }
    if ('content' in body) {
      const v = cleanMultiline(body.content, MAX_CONTENT_LEN)
      if (v.length < 1) return fail(400, 'invalid_content', '본문을 입력해 주십시오.')
      nextContent = v
    }
    if ('tags' in body) {
      const tags = parseTags(body.tags)
      if (tags === null) return fail(400, 'invalid_tags', '태그는 최대 5개까지 문자열로 입력해 주십시오.')
      nextTagsJson = JSON.stringify(tags)
    }
    if ('status' in body) {
      const s = body.status
      if (s === 'hidden') {
        if (!canModerate) return fail(403, 'forbidden', '게시글 숨김 권한이 없습니다.')
        nextStatus = 'hidden'
        moderationChanged = true
      } else if (s === 'published' || s === 'draft') {
        if (existing.status === 'hidden') {
          if (!canModerate) return fail(403, 'forbidden', '숨김 해제 권한이 없습니다.')
          moderationChanged = true
        } else if (!canEditOwn && !canModerate) {
          return fail(403, 'forbidden', '게시글 상태 변경 권한이 없습니다.')
        }
        nextStatus = s
      } else {
        return fail(400, 'invalid_status', '허용되지 않은 게시글 상태입니다.')
      }
    }
    if ('isPinned' in body) {
      if (!canPin) return fail(403, 'forbidden', '게시글 고정 권한이 없습니다.')
      if (typeof body.isPinned !== 'boolean') return fail(400, 'invalid', '고정 여부는 불리언 값이어야 합니다.')
      nextPinned = body.isPinned ? 1 : 0
      moderationChanged = true
    }
    if ('isLocked' in body) {
      if (!canModerate) return fail(403, 'forbidden', '댓글 잠금 권한이 없습니다.')
      if (typeof body.isLocked !== 'boolean') return fail(400, 'invalid', '잠금 여부는 불리언 값이어야 합니다.')
      nextLocked = body.isLocked ? 1 : 0
      moderationChanged = true
    }

    const attachmentIds = 'attachmentIds' in body ? parseAttachmentIds(body.attachmentIds) : null
    if (attachmentIds === false) {
      return fail(400, 'invalid_attachments', '첨부파일은 게시글당 최대 5개까지 연결할 수 있습니다.')
    }

    const nowIso = isoAt(now)
    const stmts = [
      db.prepare(`
        UPDATE posts
        SET title = ?1, content = ?2, tags_json = ?3, status = ?4, is_pinned = ?5, is_locked = ?6, updated_at = ?7
        WHERE id = ?8
      `).bind(nextTitle, nextContent, nextTagsJson, nextStatus, nextPinned, nextLocked, nowIso, postId)
    ]

    if (attachmentIds !== null) {
      const keepSet = new Set(attachmentIds)
      for (const attId of attachmentIds) {
        const att = await db.prepare('SELECT id, post_id, uploader_id, status FROM post_attachments WHERE id = ?1').bind(attId).first()
        const alreadyOnPost = att && att.post_id === postId && att.status === 'attached'
        const ownPending = att && att.uploader_id === auth.row.user_id && att.status === 'pending'
        if (!alreadyOnPost && !ownPending) {
          return fail(400, 'invalid_attachments', '연결할 수 없는 첨부파일이 포함되어 있습니다.')
        }
        if (ownPending) {
          stmts.push(
            db.prepare(`UPDATE post_attachments SET post_id = ?1, status = 'attached' WHERE id = ?2 AND uploader_id = ?3`)
              .bind(postId, attId, auth.row.user_id)
          )
        }
      }
      const currentAtts = await db.prepare(
        `SELECT id FROM post_attachments WHERE post_id = ?1 AND status = 'attached'`
      ).bind(postId).all()
      for (const row of currentAtts.results || []) {
        if (!keepSet.has(row.id)) {
          stmts.push(db.prepare(`UPDATE post_attachments SET status = 'deleted' WHERE id = ?1`).bind(row.id))
        }
      }
    }

    await db.batch(stmts)

    if (moderationChanged) {
      await recordAuditLog(db, {
        actorUserId: auth.row.user_id,
        action: 'post.moderate',
        targetType: 'post',
        targetId: postId,
        reason: typeof body.reason === 'string' ? body.reason : '',
        before: { status: existing.status, isPinned: Boolean(existing.is_pinned), isLocked: Boolean(existing.is_locked) },
        after: { status: nextStatus, isPinned: Boolean(nextPinned), isLocked: Boolean(nextLocked) },
        now
      })
    }

    const updated = await loadPostRow(db, postId)
    const atts = await db.prepare(
      `SELECT id, original_name, mime_type, size_bytes, kind, created_at FROM post_attachments WHERE post_id = ?1 AND status = 'attached' ORDER BY created_at ASC`
    ).bind(postId).all()
    return jsonResp({ post: formatPostDetail(updated, atts.results || []) })
  } catch {
    return fail(500, 'server', '게시글을 수정하지 못했습니다.')
  }
}

async function deletePost(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const postId = String(params?.id || '').trim()
  if (!ID_RE.test(postId)) return fail(400, 'invalid_id', '게시글 식별자를 확인해 주십시오.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  try {
    const existing = await loadPostRow(db, postId)
    if (!existing || existing.status === 'deleted') return fail(404, 'not_found', '게시글을 찾을 수 없습니다.')

    const isAuthor = existing.author_id === auth.row.user_id
    const canDeleteOwn = isAuthor && hasPermission(auth, 'post:delete_own')
    const canModerate = hasPermission(auth, 'post:moderate')
    if (!canDeleteOwn && !canModerate) return fail(403, 'forbidden', '게시글 삭제 권한이 없습니다.')

    const nowIso = isoAt(now)
    await db.batch([
      db.prepare(`UPDATE posts SET status = 'deleted', deleted_at = ?1, updated_at = ?1 WHERE id = ?2`).bind(nowIso, postId),
      db.prepare(`UPDATE post_attachments SET status = 'deleted' WHERE post_id = ?1 AND status = 'attached'`).bind(postId)
    ])

    if (!isAuthor && canModerate) {
      await recordAuditLog(db, {
        actorUserId: auth.row.user_id,
        action: 'post.delete',
        targetType: 'post',
        targetId: postId,
        before: { status: existing.status, title: existing.title },
        after: { status: 'deleted' },
        now
      })
    }
    return jsonResp({ ok: true })
  } catch {
    return fail(500, 'server', '게시글을 삭제하지 못했습니다.')
  }
}

export async function postComments(context, opts = {}) {
  const { request } = context
  if (request.method === 'GET') return listComments(context, opts)
  if (request.method === 'POST') return createComment(context, opts)
  return fail(405, 'method', 'GET 또는 POST 요청만 허용합니다.')
}

async function listComments(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, true)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const postId = String(params?.id || '').trim()
  if (!ID_RE.test(postId)) return fail(400, 'invalid_id', '게시글 식별자를 확인해 주십시오.')

  const page = Math.max(1, Math.min(1000, Number.parseInt(url.searchParams.get('page') || '1', 10) || 1))
  const limit = Math.max(1, Math.min(100, Number.parseInt(url.searchParams.get('limit') || '50', 10) || 50))
  const offset = (page - 1) * limit

  try {
    const [auth, post] = await Promise.all([
      authenticateRequest(request, env, url, now),
      loadPostRow(db, postId)
    ])
    if (!canReadPost(post, auth)) return fail(404, 'not_found', '게시글을 찾을 수 없습니다.')

    const isMod = hasPermission(auth, 'comment:moderate')
    const countRow = await db.prepare('SELECT count(*) AS total FROM comments WHERE post_id = ?1').bind(postId).first()
    const total = countRow?.total ?? 0
    const rows = await db.prepare(`
      SELECT c.*,
             u.nickname AS author_nickname, u.display_name AS author_display_name,
             u.role_id AS author_role_id, u.avatar_data AS author_avatar_data, u.avatar_preset AS author_avatar_preset
      FROM comments c
      JOIN users u ON u.id = c.author_id
      WHERE c.post_id = ?1
      ORDER BY c.created_at ASC
      LIMIT ?2 OFFSET ?3
    `).bind(postId, limit, offset).all()

    return jsonResp({
      items: (rows.results || []).map(r => formatComment(r, isMod)),
      page,
      limit,
      total,
      hasMore: offset + (rows.results?.length ?? 0) < total
    })
  } catch {
    return fail(500, 'server', '댓글을 불러오지 못했습니다.')
  }
}

async function createComment(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const postId = String(params?.id || '').trim()
  if (!ID_RE.test(postId)) return fail(400, 'invalid_id', '게시글 식별자를 확인해 주십시오.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')
  if (!hasPermission(auth, 'comment:create')) return fail(403, 'forbidden', '댓글 작성 권한이 없습니다.')

  const body = await readJsonBody(request, MAX_COMMENT_BODY)
  if (body instanceof Response) return body

  const turnstileToken = body.turnstileToken ?? body['cf-turnstile-response']
  const ts = await verifyTurnstile(env, request, turnstileToken, 'comment_create', { fetchImpl: opts.fetch })
  if (!ts.ok) return fail(ts.status, ts.code, ts.message)

  const content = cleanMultiline(body.content, MAX_COMMENT_LEN)
  if (content.length < 1) return fail(400, 'invalid_content', '댓글 내용을 입력해 주십시오.')

  let parentId = null
  if (body.parentId !== undefined && body.parentId !== null && body.parentId !== '') {
    if (typeof body.parentId !== 'string' || !ID_RE.test(body.parentId)) {
      return fail(400, 'invalid_parent', '상위 댓글 식별자를 확인해 주십시오.')
    }
    parentId = body.parentId
  }

  try {
    const post = await loadPostRow(db, postId)
    if (!post || post.status !== 'published' || !canReadPost(post, auth)) {
      return fail(404, 'not_found', '댓글을 달 수 있는 게시글을 찾을 수 없습니다.')
    }
    if (post.is_locked && !hasPermission(auth, 'comment:moderate')) {
      return fail(403, 'post_locked', '댓글 작성이 잠긴 게시글입니다.')
    }
    if (parentId) {
      const parent = await db.prepare('SELECT id, post_id, status FROM comments WHERE id = ?1').bind(parentId).first()
      if (!parent || parent.post_id !== postId || parent.status === 'deleted') {
        return fail(404, 'parent_not_found', '답글을 달 상위 댓글을 찾을 수 없습니다.')
      }
    }

    const commentId = crypto.randomUUID()
    const nowIso = isoAt(now)
    await db.batch([
      db.prepare(`
        INSERT INTO comments (id, post_id, author_id, parent_id, content, status, created_at, updated_at)
        VALUES (?1, ?2, ?3, ?4, ?5, 'published', ?6, ?6)
      `).bind(commentId, postId, auth.row.user_id, parentId, content, nowIso),
      db.prepare('UPDATE posts SET comment_count = comment_count + 1 WHERE id = ?1').bind(postId)
    ])

    return jsonResp({
      comment: formatComment({
        id: commentId,
        post_id: postId,
        parent_id: parentId,
        content,
        status: 'published',
        like_count: 0,
        author_id: auth.row.user_id,
        author_nickname: auth.row.nickname,
        author_display_name: auth.row.display_name,
        author_role_id: auth.row.role_id,
        author_avatar_data: auth.row.avatar_data,
        author_avatar_preset: auth.row.avatar_preset,
        created_at: nowIso,
        updated_at: nowIso
      }, true)
    }, 201)
  } catch {
    return fail(500, 'server', '댓글을 저장하지 못했습니다.')
  }
}

export async function postCommentItem(context, opts = {}) {
  const { request } = context
  if (request.method === 'PATCH') return updateComment(context, opts)
  if (request.method === 'DELETE') return deleteComment(context, opts)
  return fail(405, 'method', 'PATCH 또는 DELETE 요청만 허용합니다.')
}

async function updateComment(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const postId = String(params?.id || '').trim()
  const commentId = String(params?.commentId || '').trim()
  if (!ID_RE.test(postId) || !ID_RE.test(commentId)) return fail(400, 'invalid_id', '댓글 식별자를 확인해 주십시오.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  const body = await readJsonBody(request, MAX_COMMENT_BODY)
  if (body instanceof Response) return body

  try {
    const existing = await db.prepare(`
      SELECT c.*,
             u.nickname AS author_nickname, u.display_name AS author_display_name,
             u.role_id AS author_role_id, u.avatar_data AS author_avatar_data, u.avatar_preset AS author_avatar_preset
      FROM comments c
      JOIN users u ON u.id = c.author_id
      WHERE c.id = ?1 AND c.post_id = ?2
    `).bind(commentId, postId).first()
    if (!existing || existing.status === 'deleted') return fail(404, 'not_found', '댓글을 찾을 수 없습니다.')

    const isAuthor = existing.author_id === auth.row.user_id
    const canEditOwn = isAuthor && hasPermission(auth, 'comment:edit_own')
    const canModerate = hasPermission(auth, 'comment:moderate')
    if (!canEditOwn && !canModerate) return fail(403, 'forbidden', '댓글 수정 권한이 없습니다.')

    let nextContent = existing.content
    let nextStatus = existing.status
    let moderated = false

    if ('content' in body) {
      if (!canEditOwn || existing.status === 'hidden') return fail(403, 'forbidden', '본인 댓글만 수정할 수 있습니다.')
      const v = cleanMultiline(body.content, MAX_COMMENT_LEN)
      if (v.length < 1) return fail(400, 'invalid_content', '댓글 내용을 입력해 주십시오.')
      nextContent = v
    }
    if ('status' in body) {
      if (!canModerate) return fail(403, 'forbidden', '댓글 숨김·복구 권한이 없습니다.')
      if (body.status !== 'published' && body.status !== 'hidden') {
        return fail(400, 'invalid_status', '허용되지 않은 댓글 상태입니다.')
      }
      nextStatus = body.status
      moderated = true
    }

    const nowIso = isoAt(now)
    await db.prepare('UPDATE comments SET content = ?1, status = ?2, updated_at = ?3 WHERE id = ?4')
      .bind(nextContent, nextStatus, nowIso, commentId).run()

    if (moderated) {
      await recordAuditLog(db, {
        actorUserId: auth.row.user_id,
        action: 'comment.moderate',
        targetType: 'comment',
        targetId: commentId,
        reason: typeof body.reason === 'string' ? body.reason : '',
        before: { status: existing.status },
        after: { status: nextStatus },
        now
      })
    }

    return jsonResp({
      comment: formatComment({ ...existing, content: nextContent, status: nextStatus, updated_at: nowIso }, canModerate)
    })
  } catch {
    return fail(500, 'server', '댓글을 수정하지 못했습니다.')
  }
}

async function deleteComment(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const postId = String(params?.id || '').trim()
  const commentId = String(params?.commentId || '').trim()
  if (!ID_RE.test(postId) || !ID_RE.test(commentId)) return fail(400, 'invalid_id', '댓글 식별자를 확인해 주십시오.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  try {
    const existing = await db.prepare('SELECT id, post_id, author_id, status FROM comments WHERE id = ?1 AND post_id = ?2')
      .bind(commentId, postId).first()
    if (!existing || existing.status === 'deleted') return fail(404, 'not_found', '댓글을 찾을 수 없습니다.')

    const isAuthor = existing.author_id === auth.row.user_id
    const canDeleteOwn = isAuthor && hasPermission(auth, 'comment:delete_own')
    const canModerate = hasPermission(auth, 'comment:moderate')
    if (!canDeleteOwn && !canModerate) return fail(403, 'forbidden', '댓글 삭제 권한이 없습니다.')

    const nowIso = isoAt(now)
    await db.batch([
      db.prepare(`UPDATE comments SET status = 'deleted', updated_at = ?1 WHERE id = ?2`).bind(nowIso, commentId),
      db.prepare('UPDATE posts SET comment_count = MAX(0, comment_count - 1) WHERE id = ?1').bind(postId)
    ])

    if (!isAuthor && canModerate) {
      await recordAuditLog(db, {
        actorUserId: auth.row.user_id,
        action: 'comment.delete',
        targetType: 'comment',
        targetId: commentId,
        before: { status: existing.status },
        after: { status: 'deleted' },
        now
      })
    }
    return jsonResp({ ok: true })
  } catch {
    return fail(500, 'server', '댓글을 삭제하지 못했습니다.')
  }
}

export async function postReact(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'POST') return fail(405, 'method', 'POST 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const postId = String(params?.id || '').trim()
  if (!ID_RE.test(postId)) return fail(400, 'invalid_id', '게시글 식별자를 확인해 주십시오.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')
  if (!hasPermission(auth, 'community:react')) return fail(403, 'forbidden', '반응 등록 권한이 없습니다.')

  const body = await readJsonBody(request, MAX_SMALL_BODY)
  if (body instanceof Response) return body
  const kind = body.kind === 'bookmark' ? 'bookmark' : body.kind === 'like' ? 'like' : null
  if (!kind) return fail(400, 'invalid_kind', '반응 종류는 like 또는 bookmark만 허용합니다.')

  try {
    const post = await loadPostRow(db, postId)
    if (!post || post.status !== 'published' || !canReadPost(post, auth)) {
      return fail(404, 'not_found', '게시글을 찾을 수 없습니다.')
    }

    const exists = await db.prepare(
      'SELECT 1 FROM post_reactions WHERE post_id = ?1 AND user_id = ?2 AND kind = ?3'
    ).bind(postId, auth.row.user_id, kind).first()

    let active
    if (exists) {
      active = false
      const stmts = [
        db.prepare('DELETE FROM post_reactions WHERE post_id = ?1 AND user_id = ?2 AND kind = ?3')
          .bind(postId, auth.row.user_id, kind)
      ]
      if (kind === 'like') {
        stmts.push(db.prepare('UPDATE posts SET like_count = MAX(0, like_count - 1) WHERE id = ?1').bind(postId))
      }
      await db.batch(stmts)
    } else {
      active = true
      const stmts = [
        db.prepare('INSERT OR IGNORE INTO post_reactions (post_id, user_id, kind, created_at) VALUES (?1, ?2, ?3, ?4)')
          .bind(postId, auth.row.user_id, kind, isoAt(now))
      ]
      if (kind === 'like') {
        stmts.push(db.prepare('UPDATE posts SET like_count = like_count + 1 WHERE id = ?1').bind(postId))
      }
      await db.batch(stmts)
    }

    const refreshed = await db.prepare('SELECT like_count FROM posts WHERE id = ?1').bind(postId).first()
    return jsonResp({ kind, active, likeCount: refreshed?.like_count ?? 0 })
  } catch {
    return fail(500, 'server', '반응을 반영하지 못했습니다.')
  }
}

export async function postReport(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'POST') return fail(405, 'method', 'POST 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')
  const db = getAppDb(env)
  if (!db) return fail(503, 'off', '게시판 데이터베이스가 연결되어 있지 않습니다.')

  const postId = String(params?.id || '').trim()
  if (!ID_RE.test(postId)) return fail(400, 'invalid_id', '게시글 식별자를 확인해 주십시오.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')
  if (!hasPermission(auth, 'community:report')) return fail(403, 'forbidden', '신고 권한이 없습니다.')

  const body = await readJsonBody(request, MAX_SMALL_BODY)
  if (body instanceof Response) return body

  const targetType = body.targetType === 'comment' ? 'comment' : 'post'
  const targetId = targetType === 'comment' ? String(body.targetId || '').trim() : postId
  if (!ID_RE.test(targetId)) return fail(400, 'invalid_target', '신고 대상을 확인해 주십시오.')

  const reasonCode = typeof body.reasonCode === 'string' ? body.reasonCode.trim() : ''
  if (!ALLOWED_REPORT_REASONS.has(reasonCode)) {
    return fail(400, 'invalid_reason', '신고 사유를 선택해 주십시오.')
  }
  const detail = cleanMultiline(body.detail || '', 500)

  try {
    const post = await loadPostRow(db, postId)
    if (!canReadPost(post, auth)) return fail(404, 'not_found', '게시글을 찾을 수 없습니다.')
    if (targetType === 'comment') {
      const c = await db.prepare('SELECT id FROM comments WHERE id = ?1 AND post_id = ?2 AND status != \'deleted\'')
        .bind(targetId, postId).first()
      if (!c) return fail(404, 'not_found', '신고 대상 댓글을 찾을 수 없습니다.')
    }

    const dup = await db.prepare(`
      SELECT id FROM reports
      WHERE reporter_id = ?1 AND target_type = ?2 AND target_id = ?3 AND status IN ('open', 'reviewing')
    `).bind(auth.row.user_id, targetType, targetId).first()
    if (dup) return fail(409, 'already_reported', '이미 신고 접수된 대상입니다.')

    const reportId = crypto.randomUUID()
    const nowIso = isoAt(now)
    await db.prepare(`
      INSERT INTO reports (id, reporter_id, target_type, target_id, reason_code, detail, status, created_at)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'open', ?7)
    `).bind(reportId, auth.row.user_id, targetType, targetId, reasonCode, detail, nowIso).run()

    return jsonResp({
      report: {
        id: reportId,
        targetType,
        targetId,
        reasonCode,
        status: 'open',
        createdAt: parseIsoMs(nowIso)
      }
    }, 201)
  } catch {
    return fail(500, 'server', '신고를 접수하지 못했습니다.')
  }
}
