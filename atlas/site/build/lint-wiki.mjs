// Play-X Studio wiki/ 정합성 및 공개-비공개 방화벽 검사
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url)))
const WIKI_DIR = join(ROOT, 'wiki')
const INDEX_FILE = join(WIKI_DIR, 'index.md')
const REQUIRED_FM = ['id', 'category', 'status', 'updated']
const ALLOWED_NO_FM = new Set(['index.md', 'log.md', 'SCHEMA.md'])

const errors = []
const pages = []

function walkMd(dir, base = '') {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name
    if (rel === '_private' || rel.startsWith('_private/')) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) walkMd(full, rel)
    else if (entry.name.endsWith('.md')) pages.push({ rel, full })
  }
}

walkMd(WIKI_DIR)
if (!pages.length) errors.push('wiki/ 아래 문서가 없습니다.')

const indexText = existsSync(INDEX_FILE) ? readFileSync(INDEX_FILE, 'utf8') : ''
if (!indexText) errors.push('wiki/index.md 누락')
else if (indexText.split(/\r?\n/).length > 80) errors.push('wiki/index.md는 80줄 이하로 유지합니다.')

const ids = new Set()
const publicFilesToScan = [
  ...['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'design.md'].filter(f => existsSync(join(ROOT, f))).map(f => ({ rel: f, full: join(ROOT, f) })),
  ...pages.map(p => ({ rel: `wiki/${p.rel}`, full: p.full })),
]

// 1. 파일명 ASCII kebab-case + Frontmatter + 고아 페이지 + 깨진 상대 링크 검사
for (const { rel, full } of pages) {
  const fileName = rel.split('/').pop()
  if (fileName !== 'SCHEMA.md' && !/^[a-z0-9-]+\.md$/.test(fileName) && !/^ADR-[0-9]{4}-[a-z0-9-]+\.md$/.test(fileName)) {
    errors.push(`파일명 규칙 위반 (ASCII kebab-case 또는 ADR-NNNN-slug.md): wiki/${rel}`)
  }
  const text = readFileSync(full, 'utf8')
  if (!ALLOWED_NO_FM.has(rel)) {
    const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
    if (!m) {
      errors.push(`YAML frontmatter 누락: wiki/${rel}`)
    } else {
      const fm = m[1]
      for (const key of REQUIRED_FM) {
        if (!new RegExp(`^${key}:`, 'm').test(fm)) errors.push(`frontmatter 키 누락(${key}): wiki/${rel}`)
      }
      const idMatch = /^id:\s*(\S+)/m.exec(fm)
      if (idMatch) {
        if (ids.has(idMatch[1])) errors.push(`중복 wiki id(${idMatch[1]}): wiki/${rel}`)
        ids.add(idMatch[1])
      }
    }
    if (!indexText.includes(rel)) errors.push(`고아 페이지(wiki/index.md 미등록): wiki/${rel}`)
  }

  for (const lm of text.matchAll(/\[[^\]]*\]\((?!https?:|mailto:|#)([^)#]+)(?:#[^)]*)?\)/g)) {
    const target = lm[1].trim()
    if (target.includes('_private')) {
      errors.push(`비공개 경로 링크 금지: wiki/${rel} -> ${target}`)
      continue
    }
    const resolved = resolve(dirname(full), target)
    if (!existsSync(resolved)) {
      errors.push(`깨진 상대 링크: wiki/${rel} -> ${target} (${relative(ROOT, resolved)})`)
    }
  }
}

// 2. 공개 방화벽 검사 (홈 절대경로 · 개인 메모 유출)
const leakPatterns = [
  [/[A-Za-z]:\\Users\\[^\s`'")]+/g, 'Windows 사용자 홈 절대경로'],
  [/\/Users\/[^\s`'")]+/g, 'macOS 사용자 홈 절대경로'],
]
for (const { rel, full } of publicFilesToScan) {
  const text = readFileSync(full, 'utf8')
  for (const [re, label] of leakPatterns) {
    const hits = text.match(re)
    if (hits) errors.push(`${label} 노출: ${rel} (${hits[0]})`)
  }
}

// 3. pages-v2 내 마크다운 유입 방지
function checkNoMd(dir) {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) checkNoMd(full)
    else if (entry.name.endsWith('.md')) errors.push(`공개 산출물에 마크다운 파일 혼입: ${relative(ROOT, full)}`)
  }
}
checkNoMd(join(ROOT, 'pages-v2'))

if (errors.length) {
  console.error('위키 검증 실패:\n- ' + errors.join('\n- '))
  process.exit(1)
}

console.log(`위키 검증 통과 · 문서 ${pages.length}개 · id ${ids.size}개 · 누출/고아/깨진 링크 0건`)
