// 공개 빌드를 배포하기 전에 실제 산출물과 목차가 가리키는 파일을 대조합니다.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, lstatSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createContext, runInContext, runInNewContext } from 'node:vm'

const root = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../../../pages-v2/', import.meta.url))
const read = file => readFileSync(join(root, file), 'utf8')
const files = new Set()
function walk(dir = '') {
  for (const name of readdirSync(join(root, dir))) {
    const path = dir ? dir + '/' + name : name
    const item = lstatSync(join(root, path))
    assert(!item.isSymbolicLink(), '심볼릭 링크가 있습니다. ' + path)
    if (item.isDirectory()) { walk(path); continue }
    assert(item.isFile() && item.size > 0 && item.size <= 25 * 1024 ** 2, '파일 크기 오류 ' + path)
    files.add(path)
  }
}
walk()

const raw = read('scripts/catalog.js')
const start = 'Object.assign(window,'
assert(raw.startsWith(start) && raw.endsWith(')'), '목차 파일의 형식을 확인합니다.')
const {DATA, ART, SOURCES, BRAND_ICONS, PX_VERSION, PX_RELEASE} = JSON.parse(raw.slice(start.length, -1))
assert.equal(PX_RELEASE, true, '내부 검토본입니다.')
assert.match(PX_VERSION, /^[a-f0-9]{12}$/)
const html = read('index.html')
for (const path of ['scripts/catalog.js', 'scripts/reader.js', 'styles/guide.css']) {
  assert(html.includes(path + '?v=' + PX_VERSION), '시작 화면의 빌드가 다릅니다. ' + path)
}
const headersExpected = readFileSync(fileURLToPath(new URL('./headers.txt', import.meta.url)), 'utf8').replace(/\r\n/g, '\n').trim()
assert.equal(read('_headers').replace(/\r\n/g, '\n').trim(), headersExpected, '_headers가 기준 headers.txt와 다릅니다.')
assert.match(read('_headers'), /Content-Security-Policy: .*frame-ancestors 'none'/)
assert.match(read('robots.txt'), /^Allow: \/$/m)
assert.match(read('robots.txt'), /^Disallow: \/api\/$/m)
assert(html.includes('href="privacy.html"'), 'index.html에 정적 개인정보처리방침 링크가 필요합니다.')
assert(html.includes('href="terms.html"'), 'index.html에 정적 이용약관 링크가 필요합니다.')

const guideCss = read('styles/guide.css')
assert(guideCss.includes('--px-accent:'), 'guide.css에 --px-accent 토큰이 포함되어야 합니다.')
const fontFaces = [...guideCss.matchAll(/@font-face\{[^}]*\}/g)].map(m => m[0])
assert.equal(fontFaces.length, 1, 'guide.css의 @font-face는 정확히 1개여야 합니다. 실제 ' + fontFaces.length)
assert(/font-family:\s*["']?PX Guide["']?/.test(fontFaces[0]), '@font-face 패밀리는 PX Guide여야 합니다.')
const cssFontMatch = fontFaces[0].match(/url\(\.\.\/(fonts\/ui\.woff2\?v=([a-f0-9]{12}))\)/)
assert(cssFontMatch, '@font-face URL 형식이 올바르지 않습니다: ' + fontFaces[0])
const preloadMatch = html.match(/<link[^>]*rel="preload"[^>]*href="(fonts\/ui\.woff2\?v=([a-f0-9]{12}))"[^>]*>/)
assert(preloadMatch, 'index.html에 fonts/ui.woff2 preload가 누락되었습니다.')
assert.equal(preloadMatch[1], cssFontMatch[1], 'preload와 @font-face의 글꼴 URL/해시가 다릅니다.')
const uiFontSize = lstatSync(join(root, 'fonts/ui.woff2')).size
if (uiFontSize > 300000) console.warn('[check-public] fonts/ui.woff2 경고(300KB 초과):', uiFontSize)
assert(uiFontSize <= 360000, 'fonts/ui.woff2 크기 상한 초과: ' + uiFontSize)

// ADR-0007 성능 예산 및 초기 카탈로그 허용 키 검사
const catalogBuf = readFileSync(join(root, 'scripts/catalog.js'))
const readerBuf = readFileSync(join(root, 'scripts/reader.js'))
const cssBuf = readFileSync(join(root, 'styles/guide.css'))
const catalogGz = gzipSync(catalogBuf, { level: 9 }).length
const initJsGz = catalogGz + gzipSync(readerBuf, { level: 9 }).length
const cssGz = gzipSync(cssBuf, { level: 9 }).length
assert(catalogBuf.length <= 550 * 1024, '초기 catalog.js 원본 상한(550KB) 초과: ' + catalogBuf.length)
assert(catalogGz <= 150 * 1024, '초기 catalog.js gzip 상한(150KB) 초과: ' + catalogGz)
assert(initJsGz <= 230 * 1024, '초기 JS 합계 gzip 상한(230KB) 초과: ' + initJsGz)
assert(cssGz <= 40 * 1024, 'styles/guide.css gzip 상한(40KB) 초과: ' + cssGz)
const ALLOWED_CHAPTER_KEYS = new Set(['id','name','cat','sub','slug','lead','signals','alias','en','demo','archived','topics','deep','badge','depth','scope','obs','flags','fact'])
for (const ch of DATA.items) {
  // 분야 첫 화면의 한 줄 판단입니다. 본문이 첫 화면 자료로 새지 않게 꼴과 길이를 묶어 둡니다.
  if (ch.fact) assert(ch.fact.length === 2 && ['free','pick','decide'].includes(ch.fact[0]) && ch.fact[1].length > 0 && ch.fact[1].length <= 60, '한 줄 판단의 꼴이나 길이 오류: ' + ch.id)
  for (const k of Object.keys(ch)) {
    assert(ALLOWED_CHAPTER_KEYS.has(k), '초기 카탈로그에 비허용 키 유입: ' + ch.id + '.' + k)
  }
}

const expected = new Set(['index.html', '404.html', 'privacy.html', 'terms.html', 'robots.txt', '_headers', 'styles/guide.css',
  'favicon.ico', 'favicon.svg', 'favicon-16x16.png', 'favicon-32x32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og-image.png', 'site.webmanifest',
  'scripts/catalog.js', 'scripts/reader.js', 'scripts/refs.js', 'scripts/optics.js', 'scripts/concepts.js', 'scripts/errors.js', 'scripts/mypage.js', 'scripts/community.js',
  'scripts/chat-index.js', 'models/station.glb', 'models/coast.glb', 'models/cat.glb'])
assert(gzipSync(readFileSync(join(root, 'scripts/mypage.js')), { level: 9 }).length <= 15 * 1024, 'scripts/mypage.js gzip 상한(15KB) 초과')
assert(gzipSync(readFileSync(join(root, 'scripts/community.js')), { level: 9 }).length <= 20 * 1024, 'scripts/community.js gzip 상한(20KB) 초과')
assert(read('privacy.html').includes('Google API Services User Data Policy'), 'privacy.html 필수 조항 누락')
assert(read('terms.html').includes('서비스 이용약관'), 'terms.html 내용 누락')
for (const engine of ['arcade','babylon','billboard','drawing','excalibur','konva','matter','pet','phaser','pixi','planck','rapier','space'])
  expected.add('engines/' + engine + '.js')
expected.add('fonts/ui.woff2')
for (const name of ['Pretendard-OFL','Godot-docs-CC-BY-3.0','simple-icons-CC0','babylon','excalibur','konva','lucide','matter-js','phaser','pixi','planck','rapier','three'])
  expected.add('licenses/' + name + '.txt')
// Tier-1 (7종) · Tier-2 (4종) 에셋 및 용량 예산 검사
const t1Keys = ['t1-beginner','t1-intermediate','t1-expert','t1-theory','t1-deploy','t1-2d','t1-3d']
let t1Total = 0
for (const k of t1Keys) {
  assert.match(ART[k] || '', /^images\/t1-[a-z0-9-]+-[a-f0-9]{8}\.webp$/, 'Tier-1 키/파일명 오류: ' + k)
  const sz = lstatSync(join(root, ART[k])).size
  assert(sz <= 10240, 'Tier-1 개당 용량 초과: ' + k + ' ' + sz)
  t1Total += sz
}
assert(t1Total <= 61440, 'Tier-1 합계 용량 초과: ' + t1Total)
const t2Keys = ['t2-empty-saved','t2-empty-search','t2-quiz-complete','t2-creator-studio']
let t2Total = 0
for (const k of t2Keys) {
  assert.match(ART[k] || '', /^images\/t2-[a-z0-9-]+-[a-f0-9]{8}\.webp$/, 'Tier-2 키/파일명 오류: ' + k)
  const sz = lstatSync(join(root, ART[k])).size
  assert(sz <= 40960, 'Tier-2 개당 용량 초과: ' + k + ' ' + sz)
  t2Total += sz
}
assert(t2Total <= 163840, 'Tier-2 합계 용량 초과: ' + t2Total)
// 브랜드 마스터 아이콘 (Prism Play-X) 다규격 및 HTML 연결 검증
assert.match(ART['brand-mark'] || '', /^images\/brand-mark-[a-f0-9]{8}\.webp$/, '브랜드 마크(라이트) 누락/형식 오류')
assert.match(ART['brand-mark-dark'] || '', /^images\/brand-mark-dark-[a-f0-9]{8}\.webp$/, '브랜드 마크(다크) 누락/형식 오류')
for (const tag of ['href="favicon.ico"', 'href="favicon.svg"', 'href="favicon-16x16.png"', 'href="apple-touch-icon.png"', 'href="site.webmanifest"', 'og-image.png']) {
  assert(html.includes(tag), 'index.html 브랜드 아이콘 링크 누락: ' + tag)
}
const manifest = JSON.parse(read('site.webmanifest'))
assert(manifest.short_name === 'Play-X Studio' && Array.isArray(manifest.icons) && manifest.icons.length === 2, 'site.webmanifest 형식 오류')
// SNS 브랜드 아이콘 3종 및 creators.json 검증
for (const b of ['instagram','threads','youtube']) assert(BRAND_ICONS?.[b], 'BRAND_ICONS 누락: ' + b)
assert(Array.isArray(DATA.creators) && DATA.creators.length === 2, 'creators 2명 필수')
assert.deepEqual(DATA.creators.map(c => c.name), ['박준효', '찰떡쌤'], '공식 크레딧 이름 불일치')
const allowedHosts = new Set(['www.instagram.com', 'www.threads.com', 'www.youtube.com'])
let channelCount = 0
for (const person of DATA.creators) {
  for (const ch of person.channels || []) {
    const u = new URL(ch.url)
    assert.equal(u.protocol, 'https:', '채널 URL은 https여야 합니다: ' + ch.url)
    assert(allowedHosts.has(u.hostname), '허용되지 않은 채널 도메인: ' + u.hostname)
    channelCount++
  }
}
assert.equal(channelCount, 5, '검증된 채널 수는 5개여야 합니다.')
for (const path of [...Object.values(ART), ...Object.values(SOURCES).flatMap(s => s.split(',').map(v => v.trim().split(' ')[0]))]) {
  assert.match(path, /^images\/[a-z0-9-]+\.webp$/)
  expected.add(path)
}
// 전체 용어 요약은 첫 화면 목록에 싣지 않고 terms.js로 따로 보냅니다.
const termsHead = 'DATA.terms=', termsRaw = read('scripts/terms.js')
expected.add('scripts/terms.js')
assert(DATA.terms.length === 0 && termsRaw.startsWith(termsHead) && termsRaw.endsWith(';'), '용어 요약 파일의 형식을 확인합니다.')
const TERMS = JSON.parse(termsRaw.slice(termsHead.length, -1))
assert(DATA.items.length && TERMS.length && DATA.choices.length, '목차가 비었습니다.')
// 용어 설명은 분야마다 한 파일입니다. 용어는 자기 분야의 파일에 있어야 펼칠 때 찾을 수 있습니다.
const lexiconHead = 'Object.assign(window.PX_LEXICON=window.PX_LEXICON||{},'
const LEXICON = Object.fromEntries(DATA.termGroups.map((g, i) => {
  const path = 'scripts/lexicon-' + i + '.js', raw = read(path)
  expected.add(path)
  assert(raw.startsWith(lexiconHead) && raw.endsWith(');'), '용어 설명 파일의 형식을 확인합니다. ' + path)
  return [g.name, JSON.parse(raw.slice(lexiconHead.length, -2))]
}))
for (const t of TERMS) assert(LEXICON[t.group]?.[t.term]?.[0] && LEXICON[t.group][t.term][5]?.startsWith('https://') && t.short && t.star >= 1 && t.star <= 5, '용어 설명 누락 ' + t.term)
const errorsRaw = read('scripts/errors.js')
assert(errorsRaw.startsWith('window.PX_ERRORS=') && errorsRaw.endsWith(';'), '오류 사전 파일의 형식을 확인합니다.')
const ERRORS = JSON.parse(errorsRaw.slice('window.PX_ERRORS='.length, -1))
const itemIdSet = new Set(DATA.items.map(o => o.id))
assert(Array.isArray(DATA.errorIndex) && DATA.errorIndex.length >= 60, '오류 사전 색인이 부족합니다: ' + (DATA.errorIndex?.length || 0))
for (const e of DATA.errorIndex) {
  assert.match(e.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, '오류 사전 id 형식 오류 ' + e.id)
  const full = ERRORS[e.id]
  assert(full && full.causes?.length >= 2 && full.refs?.length >= 1, '오류 사전 상세 누락 ' + e.id)
  assert(full.refs.every(([, u]) => typeof u === 'string' && u.startsWith('https://')), '오류 사전 출처 오류 ' + e.id)
  assert(!full.link || itemIdSet.has(full.link), '오류 사전 연결 글 누락 ' + e.id + ' -> ' + full.link)
}
for (const {id} of DATA.items) {
  assert.match(id, /^[a-z][a-z0-9]+$/)
  const path = 'entries/' + id + '.js'
  expected.add(path)
  const entry = read(path)
  const entryBytes = lstatSync(join(root, path)).size
  if (entryBytes > 24 * 1024) console.warn('[check-public] 개별 본문 경고(24KB 초과):', id, entryBytes)
  assert(entryBytes <= 48 * 1024, '개별 본문 상한(48KB) 초과: ' + id + ' ' + entryBytes)
  const prefix = 'PX_PAGES.' + id + '='
  assert(entry.startsWith(prefix) && entry.endsWith(';'), '본문 형식 오류 ' + id)
  const body = JSON.parse(entry.slice(prefix.length, -1))
  assert(body.id === id && body.lead && body.refs?.length, '본문 또는 근거 누락 ' + id)
  assert(Array.isArray(body.keyTerms) && Array.isArray(body.leadTerms), '사전 계산 핵심 용어 누락 ' + id)
}
// 챗봇 지식: 색인의 모든 조각이 정해진 파일에 있고 링크가 실제 글이나 용어로 이어져야 합니다.
const PX_CHAT_INDEX = runInNewContext(read('scripts/chat-index.js') + ';PX_CHAT_INDEX', {TextEncoder})
const chunks = new Map()
for (let i = 0; i < 64; i++) {
  const name = String(i).padStart(2, '0'), path = 'chat/' + name + '.json'
  expected.add(path)
  for (const [id, chunk] of Object.entries(JSON.parse(read(path)))) {
    assert.equal(PX_CHAT_INDEX.shardOf(id), name, '챗봇 자료 위치 오류 ' + id)
    assert(chunk.id === id && chunk.title && chunk.body && /^#[a-z]/.test(chunk.link) && (!chunk.url || chunk.url.startsWith('https://')), '챗봇 자료 형식 오류 ' + id)
    chunks.set(id, chunk)
  }
}
for (const name of ['cards.txt', 'vectors.bin', 'basis.bin']) expected.add('chat/' + name)
const cards = read('chat/cards.txt').split('\n')
assert.equal(cards[0], PX_CHAT_INDEX.rev, '뜻 검색 표와 색인의 판이 다릅니다.')
assert.deepEqual(cards.slice(1).map(c => c.split('\t')[0]), Array.from(PX_CHAT_INDEX.meta, m => m[0]), '뜻 검색 표의 순서가 색인과 다릅니다.')
assert.equal(lstatSync(join(root, 'chat/vectors.bin')).size, PX_CHAT_INDEX.meta.length * 256, '뜻 검색 벡터 크기가 다릅니다.')
assert.equal(lstatSync(join(root, 'chat/basis.bin')).size, 262144, '뜻 검색 축 크기가 다릅니다.')
assert.deepEqual([...chunks.keys()].sort(), Array.from(PX_CHAT_INDEX.meta, m => m[0]).sort(), '챗봇 색인과 자료가 다릅니다.')
for (const {id} of DATA.items) assert(chunks.has('a:' + id), '챗봇 자료에 빠진 글 ' + id)
assert.equal([...chunks.keys()].filter(id => id.startsWith('t:')).length, TERMS.length, '챗봇 자료의 용어 수가 다릅니다.')
// 화면 도감: #ui를 열 때만 받는 파일입니다. 용어 160개가 모두 원고와 실물을 갖고, 첫 화면에는 실리지 않아야 합니다.
const uiGz = path => { expected.add(path); return gzipSync(readFileSync(join(root, path)), {level: 9}).length }
const UI_CATS = ['regions', 'moving', 'input', 'windows', 'status', 'layout', 'look', 'motion']
const uiBox = {matchMedia: () => ({matches: false}), document: {}, ResizeObserver: class {}, AbortController}
uiBox.window = uiBox
const uiContext = createContext(uiBox)
for (const [name, limit] of [['index', 40], ['atlas', 40], ...UI_CATS.map(c => [c, 34]), ['compare', 10]]) {
  const path = 'scripts/ui-' + name + '.js', size = uiGz(path)
  assert(size <= limit * 1024, '도감 파일 상한(' + limit + 'KB) 초과: ' + path + ' ' + size)
  runInContext(read(path), uiContext, {filename: path})
}
const uiCssSize = uiGz('styles/ui-atlas.css')
assert(uiCssSize <= 30 * 1024, '도감 스타일 상한(30KB) 초과: ' + uiCssSize)
const PX_UI = uiBox.PX_UI, uiIds = new Set(PX_UI.index.terms.map(t => t.id)), termSet = new Set(TERMS.map(t => t.term))
PX_UI.flush()
assert.equal(uiIds.size, 160, '도감 용어 수가 다릅니다.')
for (const t of PX_UI.index.terms) {
  const text = PX_UI.text[t.id]
  assert(text && text.refs.length >= 2 && PX_UI.minis[t.id] && (text.fork || PX_UI.defs[t.id]), '도감 원고나 실물 누락 ' + t.id)
  assert(termSet.has(t.term), '도감에서 백과로 가는 연결 누락 ' + t.id)
  if (text.origin?.img) {
    assert.match(text.origin.img, /^images\/ui-[a-z0-9-]+-[a-f0-9]{8}\.webp$/)
    assert(lstatSync(join(root, text.origin.img)).size <= 40960, '유래 그림 용량 초과 ' + t.id)
    expected.add(text.origin.img)
  }
}
for (const t of TERMS) for (const [id] of t.ui || []) assert(uiIds.has(id), '백과에서 도감으로 가는 연결 오류 ' + t.term)
for (const c of PX_UI.index.chapters) for (const t of c.terms) assert(termSet.has(t), '설명집에 없는 용어 ' + t)
for (const s of PX_UI.index.sets) assert(s.how !== 'one' || PX_UI.defs[s.demo], '비교 실물 누락 ' + s.id)
assert(!html.includes('ui-atlas') && !/scripts\/ui-|styles\/ui-/.test(raw), '도감 파일이 첫 화면에 실렸습니다.')
assert(lstatSync(join(root, 'models/cat.glb')).size <= 1.5e6, '고양이 모형 용량 초과')
for (const k of ['petIdle', 'petFace', 'petHome', 'petHomeLit', 'petHomeFront']) assert(lstatSync(join(root, ART[k])).size <= 30720, '고양이 준비 그림 용량 초과 ' + k)
assert.deepEqual([...files].sort(), [...expected].sort(), '누락된 파일이나 공개 목록 밖의 파일이 있습니다.')
console.log('공개 빌드 검사 통과', PX_VERSION, '· 원고', DATA.items.length, '· 파일', files.size)
