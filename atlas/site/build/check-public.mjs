// 공개 빌드를 배포하기 전에 실제 산출물과 목차가 가리키는 파일을 대조합니다.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, lstatSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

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
const {DATA, ART, SOURCES, PX_VERSION, PX_RELEASE, PX_ASK_ENDPOINT} = JSON.parse(raw.slice(start.length, -1))
assert.equal(PX_RELEASE, true, '내부 검토본입니다.')
assert.equal(PX_ASK_ENDPOINT, false, '공개 가이드북의 질문은 기기 안에서 처리합니다.')
assert.match(PX_VERSION, /^[a-f0-9]{12}$/)
const html = read('index.html')
for (const path of ['scripts/catalog.js', 'scripts/reader.js', 'styles/guide.css']) {
  assert(html.includes(path + '?v=' + PX_VERSION), '시작 화면의 빌드가 다릅니다. ' + path)
}
assert.match(read('_headers'), /Content-Security-Policy: .*frame-ancestors 'none'/)
assert.match(read('robots.txt'), /^Disallow: \/$/m)

const expected = new Set(['index.html', '404.html', 'robots.txt', '_headers', 'styles/guide.css',
  'scripts/catalog.js', 'scripts/reader.js', 'scripts/refs.js', 'scripts/optics.js', 'scripts/concepts.js', 'scripts/lexicon.js',
  'models/station.glb', 'models/coast.glb'])
for (const engine of ['arcade','babylon','billboard','drawing','excalibur','konva','matter','phaser','pixi','planck','rapier','space'])
  expected.add('engines/' + engine + '.js')
for (const weight of [400,500,600,700]) expected.add('fonts/' + weight + '.woff2')
for (const name of ['Freesentation-OFL','Godot-docs-CC-BY-3.0','babylon','excalibur','konva','lucide','matter-js','phaser','pixi','planck','rapier','three'])
  expected.add('licenses/' + name + '.txt')
for (const path of [...Object.values(ART), ...Object.values(SOURCES).flatMap(s => s.split(',').map(v => v.trim().split(' ')[0]))]) {
  assert.match(path, /^images\/[a-z0-9-]+\.webp$/)
  expected.add(path)
}
assert(DATA.items.length && DATA.terms.length && DATA.choices.length, '목차가 비었습니다.')
const lexiconRaw = read('scripts/lexicon.js')
assert(lexiconRaw.startsWith('window.PX_LEXICON=') && lexiconRaw.endsWith(';'), '용어 설명 파일의 형식을 확인합니다.')
const LEXICON = JSON.parse(lexiconRaw.slice('window.PX_LEXICON='.length, -1))
for (const t of DATA.terms) assert(LEXICON[t.term]?.[0] && LEXICON[t.term][5]?.startsWith('https://') && t.short && t.star >= 1 && t.star <= 5, '용어 설명 누락 ' + t.term)
for (const {id} of DATA.items) {
  assert.match(id, /^[a-z][a-z0-9]+$/)
  const path = 'entries/' + id + '.js'
  expected.add(path)
  const entry = read(path)
  const prefix = 'PX_PAGES.' + id + '='
  assert(entry.startsWith(prefix) && entry.endsWith(';'), '본문 형식 오류 ' + id)
  const body = JSON.parse(entry.slice(prefix.length, -1))
  assert(body.id === id && body.lead && body.refs?.length, '본문 또는 근거 누락 ' + id)
}
assert.deepEqual([...files].sort(), [...expected].sort(), '누락된 파일이나 공개 목록 밖의 파일이 있습니다.')
console.log('공개 빌드 검사 통과', PX_VERSION, '· 원고', DATA.items.length, '· 파일', files.size)
