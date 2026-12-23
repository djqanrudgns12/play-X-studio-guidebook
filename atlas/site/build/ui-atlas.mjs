// 화면 도감의 공개 파일을 묶습니다. 화면·정지 그림(ui-atlas), 이름표(ui-index), 분류별 원고와 실물(ui-<분류>)로 나눕니다.
import {existsSync, readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {CATS, check, load, demoSource, miniSource, demoCss, atlasIcons} from './check-ui-demos.mjs'

const read = p => { const f = fileURLToPath(new URL('../ui/v2/atlas/' + p, import.meta.url)); return existsSync(f) ? readFileSync(f, 'utf8').replaceAll('\r\n', '\n') : '' }
const wrap = code => ';(()=>{\n' + code + '\n})();\n'

export async function atlasFiles({index, text}) {
  const all = [...CATS, 'compare'], UI = load(all), bad = all.flatMap(c => check(c, UI).map(b => c + ' ' + b))
  if (bad.length) throw Error('화면 도감 실물 오류 ' + bad.length + '건\n' + bad.slice(0, 40).join('\n'))
  const stage = read('stage.js'), atlas = read('atlas.js'), compare = read('demos/compare.js')
  const icons = await atlasIcons([stage, atlas, compare, ...CATS.map(demoSource)].join('\n') + "\nic('play') ic('rotate-ccw') ic('tag')")
  const head = 'window.PX_UI=window.PX_UI||{};window.UIA=window.UIA||[];'
  return [
    ['scripts/ui-index.js', head + 'PX_UI.index=' + JSON.stringify(index) + ';'],
    ['scripts/ui-atlas.js', head + 'PX_UI.icons=' + JSON.stringify(icons) + ';' + wrap(stage) + wrap(read('minis/kit.js')) + wrap(atlas) + CATS.map(c => wrap(miniSource(c))).join('')],
    ...CATS.map(c => ['scripts/ui-' + c + '.js', head + 'PX_UI.text=Object.assign(PX_UI.text||{},' + JSON.stringify(text[c]) + ');' + wrap(demoSource(c))]),
    ['scripts/ui-compare.js', head + wrap(compare)],
    ['styles/ui-atlas.css', [read('atlas.css'), read('scene.css'), ...CATS.map(demoCss), read('demos/compare.css')].join('\n')]
  ]
}
