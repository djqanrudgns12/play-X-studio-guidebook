// Play-X Studio Cloudflare R2 사진·파일 첨부 업로드 및 안전 스트리밍 서버
// R2 바인딩: env.MEDIA_BUCKET · 메타데이터 D1: env.APP_DB (post_attachments)
import {
  authenticateRequest,
  fail,
  hasPermission,
  isoAt,
  jsonResp,
  parseIsoMs,
  requireSameOrigin
} from './auth.mjs'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
const MAX_FILE_BYTES = 10 * 1024 * 1024 // 10 MB
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/
const utf8Fatal = new TextDecoder('utf-8', { fatal: true })

const ALLOWED_TYPES = {
  'image/png': { kind: 'image', ext: 'png', maxBytes: MAX_IMAGE_BYTES, inline: true },
  'image/jpeg': { kind: 'image', ext: 'jpg', maxBytes: MAX_IMAGE_BYTES, inline: true },
  'image/webp': { kind: 'image', ext: 'webp', maxBytes: MAX_IMAGE_BYTES, inline: true },
  'image/gif': { kind: 'image', ext: 'gif', maxBytes: MAX_IMAGE_BYTES, inline: true },
  'application/pdf': { kind: 'file', ext: 'pdf', maxBytes: MAX_FILE_BYTES, inline: false },
  'application/zip': { kind: 'file', ext: 'zip', maxBytes: MAX_FILE_BYTES, inline: false },
  'text/plain': { kind: 'file', ext: 'txt', maxBytes: MAX_FILE_BYTES, inline: false },
  'application/json': { kind: 'file', ext: 'json', maxBytes: MAX_FILE_BYTES, inline: false }
}

function getAppDb(env) {
  const db = env?.APP_DB
  return db?.prepare && db?.batch ? db : null
}

function getBucket(env) {
  const b = env?.MEDIA_BUCKET
  return b?.put && b?.get && b?.delete ? b : null
}

function sanitizeFilename(raw, fallbackExt) {
  const base = String(raw || '')
    .replace(/[/\\]/g, '_')
    .replace(/[\x00-\x1f\x7f"<>:|?*]/g, '')
    .trim()
    .slice(0, 120)
  return base || `upload.${fallbackExt}`
}

function startsWithBytes(bytes, sig) {
  if (bytes.length < sig.length) return false
  for (let i = 0; i < sig.length; i++) if (bytes[i] !== sig[i]) return false
  return true
}

export function verifyFileMagic(mime, bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) return false
  switch (mime) {
    case 'image/png':
      return startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    case 'image/jpeg':
      return startsWithBytes(bytes, [0xff, 0xd8, 0xff])
    case 'image/webp':
      return bytes.length >= 12 &&
        startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
    case 'image/gif':
      return startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
        startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
    case 'application/pdf':
      return startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]) // %PDF-
    case 'application/zip':
      return startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) || startsWithBytes(bytes, [0x50, 0x4b, 0x05, 0x06])
    case 'text/plain': {
      for (let i = 0; i < bytes.length; i++) if (bytes[i] === 0x00) return false
      try { utf8Fatal.decode(bytes); return true } catch { return false }
    }
    case 'application/json': {
      try { JSON.parse(utf8Fatal.decode(bytes)); return true } catch { return false }
    }
    default:
      return false
  }
}

export async function mediaUpload(context, opts = {}) {
  const { request, env } = context
  const now = opts.now ?? Date.now()
  if (request.method !== 'POST') return fail(405, 'method', 'POST 요청만 허용합니다.')
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')

  const db = getAppDb(env)
  const bucket = getBucket(env)
  if (!db || !bucket) return fail(503, 'off', '파일 저장소가 연결되어 있지 않습니다.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')
  if (!hasPermission(auth, 'post:create')) return fail(403, 'forbidden', '파일 업로드 권한이 없습니다.')

  const ct = request.headers.get('Content-Type') || ''
  if (!ct.toLowerCase().includes('multipart/form-data')) {
    return fail(415, 'multipart_required', 'multipart/form-data 형식으로 파일을 보내 주십시오.')
  }
  const cl = Number(request.headers.get('Content-Length'))
  if (Number.isFinite(cl) && cl > MAX_FILE_BYTES + 256 * 1024) {
    return fail(413, 'too_large', '파일 크기는 최대 10MB까지 허용합니다.')
  }

  let form
  try {
    form = await request.formData()
  } catch {
    return fail(400, 'invalid_form', '업로드 요청을 해석하지 못했습니다.')
  }
  const file = form.get('file')
  if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
    return fail(400, 'file_required', '업로드할 file 필드가 필요합니다.')
  }

  const mime = String(file.type || '').split(';')[0].trim().toLowerCase()
  const rule = ALLOWED_TYPES[mime]
  if (!rule) {
    return fail(415, 'unsupported_type', 'PNG·JPG·WebP·GIF 이미지와 PDF·ZIP·TXT·JSON 파일만 업로드할 수 있습니다.')
  }
  if (file.size <= 0 || file.size > rule.maxBytes) {
    const limitMb = Math.round(rule.maxBytes / (1024 * 1024))
    return fail(413, 'too_large', `${rule.kind === 'image' ? '이미지' : '파일'} 크기는 최대 ${limitMb}MB까지 허용합니다.`)
  }

  const bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes.length <= 0 || bytes.length > rule.maxBytes) {
    return fail(413, 'too_large', '허용된 파일 크기를 초과했습니다.')
  }
  if (!verifyFileMagic(mime, bytes)) {
    return fail(415, 'invalid_file_signature', '파일 내용이 선언된 형식과 일치하지 않습니다.')
  }

  const id = crypto.randomUUID()
  const nowIso = isoAt(now)
  const ym = nowIso.slice(0, 7).replace('-', '/')
  const r2Key = `uploads/${ym}/${id}.${rule.ext}`
  const originalName = sanitizeFilename(file.name, rule.ext)

  try {
    await bucket.put(r2Key, bytes, {
      httpMetadata: { contentType: mime },
      customMetadata: { attachmentId: id, uploaderId: auth.row.user_id }
    })
  } catch {
    return fail(502, 'storage_error', '파일 저장소에 업로드하지 못했습니다.')
  }

  try {
    await db.prepare(`
      INSERT INTO post_attachments (id, post_id, uploader_id, r2_key, original_name, mime_type, size_bytes, kind, status, created_at)
      VALUES (?1, NULL, ?2, ?3, ?4, ?5, ?6, ?7, 'pending', ?8)
    `).bind(id, auth.row.user_id, r2Key, originalName, mime, bytes.length, rule.kind, nowIso).run()
  } catch {
    await bucket.delete(r2Key).catch(() => {})
    return fail(500, 'server', '첨부파일 정보를 저장하지 못했습니다.')
  }

  return jsonResp({
    attachment: {
      id,
      url: `/api/media/${id}`,
      originalName,
      mimeType: mime,
      sizeBytes: bytes.length,
      kind: rule.kind,
      status: 'pending',
      createdAt: parseIsoMs(nowIso)
    }
  }, 201)
}

export async function mediaItem(context, opts = {}) {
  const { request } = context
  if (request.method === 'GET') return getMedia(context, opts)
  if (request.method === 'DELETE') return deleteMedia(context, opts)
  return fail(405, 'method', 'GET 또는 DELETE 요청만 허용합니다.')
}

async function getMedia(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, true)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')

  const db = getAppDb(env)
  const bucket = getBucket(env)
  if (!db || !bucket) return fail(503, 'off', '파일 저장소가 연결되어 있지 않습니다.')

  const id = String(params?.id || '').trim()
  if (!ID_RE.test(id)) return fail(400, 'invalid_id', '첨부파일 식별자를 확인해 주십시오.')

  try {
    const [auth, row] = await Promise.all([
      authenticateRequest(request, env, url, now),
      db.prepare(`
        SELECT a.*, p.status AS post_status, p.author_id AS post_author_id, b.read_min_rank AS board_read_min_rank
        FROM post_attachments a
        LEFT JOIN posts p ON p.id = a.post_id
        LEFT JOIN boards b ON b.id = p.board_id
        WHERE a.id = ?1
      `).bind(id).first()
    ])
    if (!row || row.status === 'deleted') return fail(404, 'not_found', '첨부파일을 찾을 수 없습니다.')

    const isUploader = Boolean(auth && auth.row.user_id === row.uploader_id)
    const isMod = hasPermission(auth, 'post:moderate')
    const viewerRank = auth?.row?.role_rank ?? 0
    let isPubliclyCacheable = false

    if (row.status === 'pending') {
      if (!isUploader && !isMod) return fail(404, 'not_found', '첨부파일을 찾을 수 없습니다.')
    } else if (row.status === 'attached') {
      if (row.post_status === 'published' && viewerRank >= (row.board_read_min_rank ?? 0)) {
        isPubliclyCacheable = (row.board_read_min_rank ?? 0) === 0
      } else if (!isUploader && !(auth && auth.row.user_id === row.post_author_id) && !isMod) {
        return fail(404, 'not_found', '첨부파일을 찾을 수 없습니다.')
      }
    }

    const obj = await bucket.get(row.r2_key)
    if (!obj) return fail(404, 'not_found', '저장소에서 파일을 찾을 수 없습니다.')

    const rule = ALLOWED_TYPES[row.mime_type]
    const dispositionType = rule?.inline ? 'inline' : 'attachment'
    const encodedName = encodeURIComponent(row.original_name)
    const headers = new Headers({
      'Content-Type': row.mime_type,
      'Content-Length': String(row.size_bytes),
      'Content-Disposition': `${dispositionType}; filename*=UTF-8''${encodedName}`,
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Cache-Control': isPubliclyCacheable ? 'public, max-age=3600' : 'private, no-store'
    })
    return new Response(obj.body, { status: 200, headers })
  } catch {
    return fail(500, 'server', '첨부파일을 불러오지 못했습니다.')
  }
}

async function deleteMedia(context, opts = {}) {
  const { request, env, params } = context
  const now = opts.now ?? Date.now()
  const url = new URL(request.url)
  if (!requireSameOrigin(request, url, false)) return fail(403, 'origin', '허용되지 않은 요청 출처입니다.')

  const db = getAppDb(env)
  const bucket = getBucket(env)
  if (!db || !bucket) return fail(503, 'off', '파일 저장소가 연결되어 있지 않습니다.')

  const id = String(params?.id || '').trim()
  if (!ID_RE.test(id)) return fail(400, 'invalid_id', '첨부파일 식별자를 확인해 주십시오.')

  const auth = await authenticateRequest(request, env, url, now)
  if (!auth) return fail(401, 'unauthorized', '로그인이 필요합니다.')

  try {
    const row = await db.prepare('SELECT id, uploader_id, r2_key, status FROM post_attachments WHERE id = ?1').bind(id).first()
    if (!row || row.status === 'deleted') return fail(404, 'not_found', '첨부파일을 찾을 수 없습니다.')

    const isUploader = row.uploader_id === auth.row.user_id
    const isMod = hasPermission(auth, 'post:moderate')
    if (!isUploader && !isMod) return fail(403, 'forbidden', '첨부파일 삭제 권한이 없습니다.')

    await bucket.delete(row.r2_key)
    await db.prepare(`UPDATE post_attachments SET status = 'deleted' WHERE id = ?1`).bind(id).run()
    return jsonResp({ ok: true })
  } catch {
    return fail(500, 'server', '첨부파일을 삭제하지 못했습니다.')
  }
}
