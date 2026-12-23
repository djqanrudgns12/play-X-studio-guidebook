// 화면 도감의 실물과 정지 그림을 검사하고 견본판을 만듭니다.
// node atlas/site/build/check-ui-demos.mjs            모든 분류
// node atlas/site/build/check-ui-demos.mjs windows    한 분류. out-lab/windows.html에 견본판을 만듭니다.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {createRequire} from 'node:module'
import vm from 'node:vm'

const at = p => fileURLToPath(new URL('../../../' + p, import.meta.url))
const read = p => readFileSync(at(p), 'utf8').replaceAll('\r\n', '\n')
const A = 'atlas/site/ui/v2/atlas/'
export const CATS = ['regions', 'moving', 'input', 'windows', 'status', 'layout', 'look', 'motion']
const optional = p => existsSync(at(p)) ? read(p) : ''
export const demoSource = c => optional(A + 'demos/' + c + '.js')
export const miniSource = c => optional(A + 'minis/' + c + '.js')
export const demoCss = c => optional(A + 'demos/' + c + '.css')
export const iconNames = src => [...new Set([...src.matchAll(/\bic\(\s*(?:[^'"()]*\?\s*)?'([a-z0-9-]+)'(?:\s*:\s*'([a-z0-9-]+)')?/g)].flatMap(m => [m[1], m[2]]).filter(Boolean))].sort()

// 용어표의 id를 원고에서 읽습니다. 원고가 아직 없는 분류는 용어표 문서를 씁니다.
const table = read('wiki/content/ui-atlas-terms.md')
const HEAD = {regions: '화면 구성', moving: '이동과 찾기', input: '누르고 고르기', windows: '창과 패널', status: '상태와 알림', layout: '간격과 배치', look: '모양과 글자', motion: '움직임'}
export const wanted = c => {
  if (c === 'compare') return ['cmp-window', 'cmp-space', 'cmp-letter'].map(id => ({id, ko: id, core: true, only: true}))
  const part = table.split('### ' + HEAD[c] + '\n')[1].split('\n###')[0]
  return part.split(' · ').map(s => ({id: s.match(/`([a-z0-9-]+)`/)?.[1], ko: s.replace(/\*\*/g, '').trim().split(' `')[0], core: s.trim().startsWith('**')})).filter(t => t.id)
}
export const FORK = ['popup-window', 'panel'] // 실물 대신 그림을 고르는 갈림길 장입니다.

export function load(cats = CATS) {
  const box = {UIA: [], console, matchMedia: () => ({matches: false}), document: {}, ResizeObserver: class {}, AbortController, setTimeout, clearTimeout}
  box.window = box
  vm.createContext(box)
  vm.runInContext(read(A + 'stage.js'), box, {filename: 'stage.js'})
  const mini = optional(A + 'minis/kit.js')
  if (mini) vm.runInContext(mini, box, {filename: 'minis/kit.js'})
  for (const c of cats) for (const [src, name] of [[demoSource(c), 'demos/' + c], [miniSource(c), 'minis/' + c]]) if (src) vm.runInContext(src, box, {filename: name + '.js'})
  box.PX_UI.flush()
  return box.PX_UI
}

const combos = knobs => Object.entries(knobs || {}).reduce((list, [k, v]) => list.flatMap(s => (Array.isArray(v) ? v[1].map((_, i) => i) : [v.min, v.value, v.max]).map(x => ({...s, [k]: x}))), [{}])
const VOID = new Set(['input', 'br', 'img', 'hr', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'stop', 'use', 'col', 'source'])
function balanced(html) {
  const stack = []
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)) {
    const [, close, name, rest] = m
    if (close) { if (stack.pop() !== name) return name } else if (!VOID.has(name) && !rest.trim().endsWith('/')) stack.push(name)
  }
  return stack.length ? stack.at(-1) : ''
}
const GLYPH = /[→←↔⇒⇐⚡💡🔥✅❌⚠🎯📌👍👉⭐✨🚀💪🎉🙌①②③④⑤—–]/u
const VOICE = /(?:해요|하세요|할까요|네요|거든요|돼요|예요|이에요)(?:[.?!]|\s|$)/
export function check(c, UI = load([c])) {
  const bad = [], src = demoSource(c), css = demoCss(c), minis = miniSource(c)
  const fail = (id, why) => bad.push(id + ': ' + why)
  for (const t of wanted(c)) {
    if (t.only) { /* 비교에서만 쓰는 실물은 목록에 나오지 않습니다. */ }
    else if (!UI.minis?.[t.id]) fail(t.id, '정지 그림이 없습니다')
    else if (balanced(UI.minis[t.id])) fail(t.id, '정지 그림의 태그가 닫히지 않았습니다')
    if (FORK.includes(t.id)) continue
    const def = UI.defs[t.id]
    if (!def) { fail(t.id, '실물이 없습니다'); continue }
    const knobs = Object.entries(def.knobs || {})
    if (t.core && !knobs.length) fail(t.id, '조절판이 없습니다')
    if (knobs.length > 3) fail(t.id, '조절이 셋을 넘습니다')
    if (knobs.length && !def.line) fail(t.id, '요청 문장(line)이 없습니다')
    for (const [k, v] of knobs) {
      if (Array.isArray(v) ? v[1].length < 2 || v[1].length > 3 || v[1].some(x => [...x].length > 12) || [...v[0]].length > 8 : !(v.min < v.max && v.value >= v.min && v.value <= v.max && v.label)) fail(t.id, '조절 ' + k + '의 꼴이나 길이')
    }
    const seen = new Map()
    for (const s of combos(def.knobs)) for (const open of def.init && 'open' in def.init ? [true, false] : [undefined]) {
      const state = {...(def.init || {}), ...s, ...(open === undefined ? {} : {open})}
      let html
      try { html = def.html(state, 'ua0', {reduced: false}); def.note?.(state) } catch (e) { fail(t.id, '그리다 멈춤 ' + e.message); break }
      if (typeof html !== 'string' || !html) { fail(t.id, '빈 그림'); break }
      const open_ = balanced(html); if (open_) fail(t.id, '태그가 맞지 않음 <' + open_ + '>')
      if (/undefined|NaN|\[object/.test(html)) fail(t.id, '값이 비었습니다 ' + html.match(/.{20}(?:undefined|NaN|\[object).{10}/s)?.[0])
      const tags = [...html.matchAll(/data-tag="([^"]*)"/g)].map(m => m[1])
      if (tags.length > 4) fail(t.id, '이름표 ' + tags.length + '개')
      for (const x of tags) if ([...x].length > 12) fail(t.id, '긴 이름표 ' + x)
      for (const m of html.matchAll(/\sid="([^"]+)"/g)) if (!m[1].startsWith('ua0')) fail(t.id, 'id에 uid가 없습니다 ' + m[1])
      for (const m of html.matchAll(/\sname="([^"]+)"/g)) if (!m[1].startsWith('ua0')) fail(t.id, 'name에 uid가 없습니다 ' + m[1])
      if (/<h[1-6]|<main|<nav[\s>]|<header|<footer/.test(html)) fail(t.id, '제목 태그나 랜드마크를 씁니다. div와 b로 바꿉니다')
      if (def.line && open !== false) {
        const line = def.line(state), text = line.join('')
        if (line.length % 2 === 0) fail(t.id, '문장 조각은 홀수 개여야 합니다')
        if ([...text].length > 110) fail(t.id, '문장 ' + [...text].length + '자: ' + text)
        if (!/주세요\.$/.test(text)) fail(t.id, '문장이 주세요.로 끝나지 않습니다: ' + text)
        if (/\s{2}|을를|(?<![길높깊넓나아차사놀풀])이가 /.test(text)) fail(t.id, '문장 띄어쓰기나 조사: ' + text)
        seen.set(JSON.stringify(s), text)
      }
      const words = html.replace(/<[^>]*>/g, ' ')
      if (GLYPH.test(words)) fail(t.id, '금지한 기호 ' + words.match(GLYPH)[0])
      if (VOICE.test(words)) fail(t.id, '말투 ' + words.match(VOICE)[0])
      if (/단추/.test(words)) fail(t.id, '단추 대신 버튼으로 적습니다')
    }
    if (knobs.length && new Set(seen.values()).size < seen.size) fail(t.id, '조절을 바꿔도 문장이 같은 조합이 있습니다')
  }
  const both = src + css + minis
  for (const [re, why] of [[/#[0-9a-fA-F]{3,8}\b(?![^`]*`\s*\/)/, '색을 직접 씁니다'], [/\brgba?\(|\bhsla?\(/, '색을 직접 씁니다'], [/showModal|showPopover|position:\s*fixed|document\.|window\.|localStorage|innerHTML\s*=\s*[^;]*value/, '금지한 기능'], [/\binfinite\b/, '끝없이 되풀이합니다'], [/!important/, '!important'], [/font-weight:\s*(?!400|500|600|700|var)/, '굵기'], [/setTimeout|setInterval|requestAnimationFrame/, 'api.after를 씁니다']]) if (re.test(both)) fail(c, why + ' · ' + both.match(re)[0])
  // 규칙의 몸통을 지우면 선택자만 남습니다. @media와 @keyframes 껍데기는 건너뜁니다.
  const heads = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, '\n').split('\n').map(x => x.replace(/@[^{]*\{/g, '').replace(/[{}]/g, '').trim())
  for (const h of heads.filter(Boolean)) for (const one of h.replace(/\([^()]*\)/g, m => m.replaceAll(',', ' ')).split(',').map(x => x.trim()).filter(Boolean)) if (!/^(from|to|[\d.]+%)$/.test(one) && !one.includes('.ua-' + c)) fail(c, '접두어 없는 선택자 ' + one)
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)/g)) if (!m[1].startsWith('ua-' + c)) fail(c, '접두어 없는 움직임 이름 ' + m[1])
  return [...new Set(bad)]
}

async function icons(src) {
  const require = createRequire(at('atlas/package.json')), out = {}
  for (const name of iconNames(src)) {
    const file = at('atlas/node_modules/lucide/dist/esm/icons/' + name + '.mjs')
    if (!existsSync(file)) throw Error('없는 아이콘 ' + name)
    out[name] = (await import(pathToFileURL(file).href)).default.map(([t, p]) => '<' + t + ' ' + Object.entries(p).map(([k, v]) => k + '="' + v + '"').join(' ') + '/>').join('')
  }
  return out
}
export {icons as atlasIcons}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const only = process.argv.slice(2), cats = only.length ? only : [...CATS, 'compare']
  let count = 0
  for (const c of cats) {
    const UI = load([c]), bad = check(c, UI), list = wanted(c)
    count += bad.length
    console.log(`${c}: 실물 ${list.filter(t => UI.defs[t.id]).length}/${list.filter(t => !FORK.includes(t.id)).length} · 그림 ${list.filter(t => UI.minis?.[t.id]).length}/${list.length} · 고칠 곳 ${bad.length}`)
    for (const b of bad.slice(0, 60)) console.log('  - ' + b)
    if (!only.length) continue
    const src = read(A + 'stage.js') + demoSource(c) + 'ic(\'tag\',ic(\'play\',ic(\'rotate-ccw\''
    const js = `window.UIA=[];window.PX_UI={icons:${JSON.stringify(await icons(src))}};` + read(A + 'stage.js') + '\n' + optional(A + 'minis/kit.js') + '\n' + demoSource(c) + '\n' + miniSource(c) + `
PX_UI.flush()
const LIST=${JSON.stringify(list)},wrap=document.querySelector('main')
for(const t of LIST){const el=document.createElement('section');el.id=t.id;el.innerHTML='<h2>'+t.ko+' <small>'+t.id+(t.core?' · 조절판':'')+'</small></h2><div class="ua-try"><div data-s></div><div class="ua-ask"><div class="ua-opts"></div><p class="ua-line"></p><div class="ua-pic" style="width:200px;margin-top:16px">'+(PX_UI.minis?.[t.id]?'<svg viewBox="0 0 200 136">'+PX_UI.minis[t.id]+'</svg>':'')+'</div></div></div>';wrap.append(el)
if(PX_UI.defs[t.id])PX_UI.stage(el.querySelector('[data-s]'),t.id,{opts:el.querySelector('.ua-opts'),line:el.querySelector('.ua-line'),signal:new AbortController().signal})}`
    mkdirSync(at('out-lab'), {recursive: true})
    writeFileSync(at('out-lab/' + c + '.html'), `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${c} 견본판</title><link rel="stylesheet" href="../pages-v2/styles/guide.css"><style>body{padding:24px}section{padding:24px 0 40px;border-bottom:1px solid var(--px-line-hairline)}\n${read(A + 'atlas.css')}\n${cats.map(demoCss).join('\n')}</style><main id="main" class="ua"></main><script>${js.replaceAll('</script', '<\\/script')}</script></html>`)
    console.log('  견본판 out-lab/' + c + '.html')
  }
  process.exit(count ? 1 : 0)
}
