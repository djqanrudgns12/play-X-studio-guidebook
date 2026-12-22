// Play-X Studio UI/UX 토큰·규약 자동 검증 스크립트 (v2.0 · 래칫 0 엄격 모드)
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url)))
const UI_DIR = join(ROOT, 'atlas/site/ui')
const TOKENS_FILE = join(UI_DIR, 'tokens.css')
const GUIDE_CSS = join(ROOT, 'pages-v2/styles/guide.css')

const REQUIRED_TOKENS = [
  '--px-bg-canvas',
  '--px-bg-grouped',
  '--px-bg-sidebar',
  '--px-text-primary',
  '--px-text-secondary',
  '--px-text-muted',
  '--px-line-hairline',
  '--px-accent',
  '--px-accent-bright',
  '--px-accent-soft',
  '--px-font-ui',
  '--px-font-input',
  '--px-fs-display',
  '--px-fs-title1',
  '--px-fs-title2',
  '--px-fs-title3',
  '--px-fs-body-l',
  '--px-fs-body',
  '--px-fs-label',
  '--px-fs-caption',
  '--px-radius-xs',
  '--px-radius-sm',
  '--px-radius-md',
  '--px-radius-lg',
  '--px-radius-xl',
  '--px-dur-press',
  '--px-sidebar-w',
  '--px-topbar-h',
  '--px-tabbar-h',
  '--px-touch-min',
  '--px-icon-stroke',
  '--px-crumb-max',
]

const ALLOWED_WEIGHT = /^(400|500|600|700|normal|bold|inherit|var\(--px-fw-[a-z-]+\))$/i
const ALLOWED_WIDTH_BP = new Set([479, 480, 767, 768, 1023, 1024, 1279, 1280])
const ALLOWED_HEIGHT_BP = new Set([480, 520, 540, 960])

function walkFiles(dir, ext, base = '') {
  const out = []
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${name.name}` : name.name
    const full = join(dir, name.name)
    if (name.isDirectory()) out.push(...walkFiles(full, ext, rel))
    else if (name.name.endsWith(ext)) out.push(rel)
  }
  return out
}

function findDisallowedWeights(cssText) {
  const bad = []
  for (const m of cssText.matchAll(/font-weight\s*:\s*([^;}{!]+)/gi)) {
    const val = m[1].trim()
    if (!ALLOWED_WEIGHT.test(val)) bad.push(val)
  }
  return bad
}

function findDisallowedImportants(cssText) {
  // 허용 범위: [hidden], prefers-reduced-motion, print, .konvajs-content
  const cleaned = cssText
    .replace(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{[\s\S]*?\}\s*\}/gi, '')
    .replace(/@media\s*print\s*\{[\s\S]*?\}\s*\}/gi, '')
    .replace(/\[hidden\]\s*\{[^}]*\}/gi, '')
    .replace(/\.konvajs-content\s*\{[^}]*\}/gi, '')
  const hits = []
  for (const line of cleaned.split(/\r?\n/)) {
    if (!/!important\b/i.test(line)) continue
    if (/prefers-reduced-motion|@media\s*print|\[hidden\]|\.konvajs-content/i.test(line)) continue
    hits.push(line.trim().slice(0, 80))
  }
  return hits
}

const errors = []

// 1. 에이전트 진입 포인터 표류 검사
for (const file of ['AGENTS.md', 'design.md']) {
  if (!existsSync(join(ROOT, file))) errors.push(`필수 규약 문서 누락: ${file}`)
}
const claudeMd = existsSync(join(ROOT, 'CLAUDE.md')) ? readFileSync(join(ROOT, 'CLAUDE.md'), 'utf8').trim() : ''
if (claudeMd !== '@AGENTS.md') errors.push(`CLAUDE.md 포인터 표류: 기대 "@AGENTS.md", 실제 "${claudeMd}"`)
const geminiMd = existsSync(join(ROOT, 'GEMINI.md')) ? readFileSync(join(ROOT, 'GEMINI.md'), 'utf8').trim() : ''
if (!geminiMd.includes('AGENTS.md') || geminiMd.split(/\r?\n/).length > 2) {
  errors.push('GEMINI.md는 AGENTS.md를 가리키는 짧은 포인터여야 합니다.')
}

// 2. tokens.css 필수 토큰 및 AA 대비·굵기 확인
if (!existsSync(TOKENS_FILE)) {
  errors.push('atlas/site/ui/tokens.css 누락')
} else {
  const tok = readFileSync(TOKENS_FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const t of REQUIRED_TOKENS) {
    if (!tok.includes(`${t}:`)) errors.push(`tokens.css 필수 토큰 누락: ${t}`)
  }
  if (!tok.includes('#1b64da')) errors.push('AA 텍스트/CTA 강조색 --px-raw-blue-600: #1b64da 확인 필요')
  if (!tok.includes('#626d7a')) errors.push('AA 보조 텍스트 --px-raw-gray-500: #626d7a 확인 필요')
  const tokBadW = findDisallowedWeights(tok)
  if (tokBadW.length) errors.push(`tokens.css 비표준 font-weight: ${tokBadW.join(', ')}`)
  if (/font-variation-settings\s*:/i.test(tok)) errors.push('tokens.css font-variation-settings 금지')
}

// 3. 전 CSS 파일 엄격 검사 (래칫 0 — 예외 없음)
const cssFiles = walkFiles(UI_DIR, '.css').sort()
for (const rel of cssFiles) {
  if (rel === 'tokens.css') continue
  const raw = readFileSync(join(UI_DIR, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const hexes = raw.match(/#[0-9a-fA-F]{3,8}\b/g) || []
  const funcs = raw.match(/\b(?:rgb|rgba|hsl|hsla)\s*\(/gi) || []
  const badWeights = findDisallowedWeights(raw)
  const badImp = findDisallowedImportants(raw)
  const transAll = raw.match(/transition\s*:\s*all\b/gi) || []
  const varSettings = raw.match(/font-variation-settings\s*:/gi) || []
  const willChange = raw.match(/will-change\s*:/gi) || []
  const layoutTrans = raw.match(/transition(?:-property)?\s*:[^;{}]*\b(?:width|height|top|left|right|bottom|margin|padding)\b/gi) || []

  if (hexes.length) errors.push(`${rel}: tokens.css 밖 원시 hex ${hexes.length}건 (${[...new Set(hexes)].slice(0, 6).join(', ')})`)
  if (funcs.length) errors.push(`${rel}: tokens.css 밖 rgb/rgba/hsl 함수 ${funcs.length}건`)
  if (badWeights.length) errors.push(`${rel}: 허용 외 font-weight (${badWeights.join(', ')})`)
  if (badImp.length) errors.push(`${rel}: 허용 외 !important (${badImp.length}건)`)
  if (varSettings.length) errors.push(`${rel}: font-variation-settings 금지`)
  if (transAll.length) errors.push(`${rel}: transition: all 금지 (${transAll.length}건)`)
  if (layoutTrans.length) errors.push(`${rel}: 레이아웃 속성 transition 금지 (${layoutTrans.length}건)`)
  if (willChange.length && !rel.startsWith('demos/')) errors.push(`${rel}: 정적 CSS will-change 금지 (${willChange.length}건)`)
  for (const m of raw.matchAll(/@media\s*([^{]+)\{/gi)) {
    const cond = m[1]
    for (const wm of cond.matchAll(/(?:min|max)-width\s*:\s*(\d+)px/gi)) {
      const px = Number(wm[1])
      if (!ALLOWED_WIDTH_BP.has(px)) errors.push(`${rel}: 5단 외 폭 브레이크포인트 @media ${px}px`)
    }
    for (const hm of cond.matchAll(/(?:min|max)-height\s*:\s*(\d+)px/gi)) {
      const px = Number(hm[1])
      if (!ALLOWED_HEIGHT_BP.has(px)) errors.push(`${rel}: 허용 목록 외 높이 브레이크포인트 @media ${px}px`)
    }
  }
}

// 4. UI JS 보안·경계 검사
for (const rel of walkFiles(UI_DIR, '.js').sort()) {
  const js = readFileSync(join(UI_DIR, rel), 'utf8')
  if (/matchMedia\(\s*['"]\((?:min|max)-width:\s*(?:999|1000)px\)['"]\s*\)/.test(js)) {
    errors.push(`${rel}: 구 999px/1000px matchMedia 잔존 (1023px/1024px 사용)`)
  }
  if (/<iframe\b/i.test(js)) errors.push(`${rel}: <iframe> 임베드 금지`)
  if (/<script[^>]+src=["']https?:/i.test(js)) errors.push(`${rel}: 외부 스크립트 태그 금지`)
  for (const m of js.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi)) {
    if (!/rel=["'][^"']*noopener[^"']*noreferrer[^"']*["']/i.test(m[0])) {
      errors.push(`${rel}: target="_blank" 링크에 rel="noopener noreferrer" 누락`)
    }
  }
}

// 5. 빌드 산출물 guide.css 통합 검사 (래칫 0)
if (existsSync(GUIDE_CSS)) {
  const built = readFileSync(GUIDE_CSS, 'utf8')
  const ff = built.match(/@font-face\{[^}]*\}/g) || []
  if (ff.length !== 1) errors.push(`guide.css @font-face 개수 오류: ${ff.length} (기대 1)`)
  else if (!/font-family:\s*["']?PX Guide["']?/.test(ff[0])) errors.push(`guide.css @font-face 패밀리 오류: ${ff[0]}`)
  if (/font-variation-settings\s*:/i.test(built)) errors.push('guide.css에 font-variation-settings 금지')
  const builtNoFace = built.replace(/@font-face\{[^}]*\}/g, '')
  const builtBadW = findDisallowedWeights(builtNoFace)
  if (builtBadW.length) errors.push(`guide.css 비허용 font-weight ${builtBadW.length}건 (${builtBadW.slice(0, 6).join(', ')})`)
}

// 6. design-lab.html 공개 산출물 유입 방지
if (existsSync(join(ROOT, 'pages-v2/design-lab.html'))) {
  errors.push('내부 전용 design-lab.html이 pages-v2/에 포함됐습니다.')
}

if (errors.length) {
  console.error('디자인 토큰 검증 실패:\n- ' + errors.join('\n- '))
  process.exit(1)
}

assert(existsSync(TOKENS_FILE))
console.log(`디자인 토큰 검증 통과 · 필수 토큰 ${REQUIRED_TOKENS.length}개 · 전 CSS 래칫 0 달성 · 위반 0건`)
