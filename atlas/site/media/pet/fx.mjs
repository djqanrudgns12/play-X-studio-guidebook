// 고양이 둘레의 효과: 먼지, 충격 고리, 별, 하트, 음표, 졸음 글자, 땀, 화남 표시, 나비.
// 좌표는 화면 px이고 색은 tokens.css의 --px-pet-*에서 읽습니다. 그릴 것이 없으면 캔버스를 비우고 쉽니다.
const {PI, sin, cos, random, min, max} = Math, TAU = PI * 2
const between = (a, b) => a + random() * (b - a)
const ease = t => 1 - (1 - t) ** 3

const SHAPES = {
  dust(g, p, u) {const r = p.r * (.6 + 1.0 * ease(u)); g.globalAlpha = .95 * (1 - u) ** .9; const c = g.createRadialGradient(0, -r * .1, 0, 0, 0, r); c.addColorStop(0, p.shine); c.addColorStop(.45, p.color); c.addColorStop(1, /^#\w{6}$/.test(p.color) ? p.color + '00' : 'transparent'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill()},
  ring(g, p, u) {const r = p.r * ease(u); g.globalAlpha = .65 * (1 - u) ** 1.5; g.lineWidth = max(.6, p.r * .085 * (1 - u)); g.strokeStyle = p.color; g.beginPath(); g.ellipse(0, 0, r, r * .30, 0, 0, TAU); g.stroke()},
  streak(g, p, u) {const a = p.r * (.55 + .75 * ease(u)), b = p.r * (.55 + 1.05 * ease(min(1, u * 1.5))); g.rotate(p.turn); g.globalAlpha = 1 - u; g.lineWidth = p.w * (1 - u * .6); g.lineCap = 'round'; g.strokeStyle = p.color; g.beginPath(); g.moveTo(a, 0); g.lineTo(b, 0); g.stroke()},
  star(g, p, u) {g.rotate(p.turn + p.spin * u); g.globalAlpha = min(1, (1 - u) * 2.4); const r = p.r * (.4 + .6 * ease(min(1, u * 4))); g.fillStyle = p.color; g.lineJoin = 'round'; g.lineWidth = r * .30; g.strokeStyle = p.color; g.beginPath(); for (let i = 0; i < 10; i++) {const a = i * PI / 5 - PI / 2, q = i % 2 ? r * .46 : r; g.lineTo(cos(a) * q, sin(a) * q)} g.closePath(); g.fill(); g.stroke()},
  sparkle(g, p, u) {const r = p.r * sin(PI * min(1, u * 1.05)); g.globalAlpha = 1; g.fillStyle = p.color; g.beginPath(); for (let i = 0; i < 8; i++) {const a = i * PI / 4, q = i % 2 ? r * .26 : r; g.lineTo(cos(a) * q, sin(a) * q)} g.closePath(); g.fill()},
  heart(g, p, u) {const s = p.r / 16 * (.3 + .7 * ease(min(1, u * 4))) * (1 + .08 * sin(u * 24)); g.rotate(.22 * sin(u * 7 + p.seed * 6)); g.scale(s, s); g.globalAlpha = min(1, (1 - u) * 2.2); g.fillStyle = p.color; g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-22, -2, -14, -18, 0, -7); g.bezierCurveTo(14, -18, 22, -2, 0, 14); g.fill(); g.globalAlpha *= .55; g.fillStyle = p.shine; g.beginPath(); g.ellipse(-7, -6, 3.2, 2.1, -.7, 0, TAU); g.fill()},
  note(g, p, u) {const s = p.r / 16; g.rotate(.25 * sin(u * 8 + p.seed * 6)); g.scale(s, s); g.globalAlpha = min(1, (1 - u) * 2.2) * min(1, u * 8); g.fillStyle = g.strokeStyle = p.color; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.ellipse(-5, 10, 5.4, 4, -.4, 0, TAU); g.fill(); if (p.seed > .5) {g.beginPath(); g.ellipse(9, 7, 5.4, 4, -.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-.2, 9); g.lineTo(-.2, -11); g.lineTo(13.6, -14); g.lineTo(13.6, 6); g.stroke()} else {g.beginPath(); g.moveTo(-.2, 9); g.lineTo(-.2, -13); g.quadraticCurveTo(9, -10, 8, -2); g.stroke()}},
  zed(g, p, u) {const s = p.r * (.55 + .7 * u); g.rotate(-.12 + .16 * sin(u * 5 + p.seed)); g.globalAlpha = sin(PI * min(1, u * 1.02)) * .95; g.strokeStyle = p.color; g.lineWidth = s * .26; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-s / 2, -s / 2); g.lineTo(s / 2, -s / 2); g.lineTo(-s / 2, s / 2); g.lineTo(s / 2, s / 2); g.stroke()},
  drop(g, p, u) {const s = p.r / 10; g.scale(s, s); g.rotate(p.turn || 0); g.globalAlpha = min(1, (1 - u) * 2.5) * min(1, u * 10); g.fillStyle = p.color; g.beginPath(); g.moveTo(0, -11); g.bezierCurveTo(7, -1, 7, 8, 0, 8); g.bezierCurveTo(-7, 8, -7, -1, 0, -11); g.fill(); g.globalAlpha *= .7; g.fillStyle = p.shine; g.beginPath(); g.ellipse(-2.2, 2, 1.3, 2.6, .3, 0, TAU); g.fill()},
  anger(g, p, u) {const s = p.r * (1 + .16 * sin(u * 26)) * ease(min(1, u * 7)); g.globalAlpha = min(1, (1 - u) * 4); g.strokeStyle = p.color; g.lineWidth = s * .26; g.lineCap = 'round'; for (let i = 0; i < 4; i++) {g.save(); g.rotate(i * PI / 2 + .2); g.beginPath(); g.moveTo(s * .30, s * .95); g.quadraticCurveTo(s * .30, s * .30, s * .95, s * .30); g.stroke(); g.restore()}},
  bang(g, p, u) {const s = p.r * ease(min(1, u * 8)); g.rotate(p.turn || 0); g.globalAlpha = min(1, (1 - u) * 4); g.strokeStyle = g.fillStyle = p.color; g.lineWidth = s * .42; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * .15); g.stroke(); g.beginPath(); g.arc(0, s * .85, s * .24, 0, TAU); g.fill()},
  ask(g, p, u) {const s = p.r * ease(min(1, u * 8)); g.rotate(.14 * sin(u * 14)); g.globalAlpha = min(1, (1 - u) * 4); g.strokeStyle = g.fillStyle = p.color; g.lineWidth = s * .34; g.lineCap = 'round'; g.beginPath(); g.arc(0, -s * .45, s * .52, PI * 1.05, PI * 2.35); g.quadraticCurveTo(0, 0, 0, s * .28); g.stroke(); g.beginPath(); g.arc(0, s * .88, s * .22, 0, TAU); g.fill()},
  wind(g, p, u) {g.globalAlpha = .7 * (1 - u); g.strokeStyle = p.color; g.lineWidth = p.w; g.lineCap = 'round'; const d = p.dir * p.r; g.beginPath(); g.moveTo(-d * u, 0); g.lineTo(-d * (u + .9), 0); g.stroke()},
}

export function createFx(canvas, color) {
  const g = canvas.getContext('2d'), list = [], palette = {}
  const tone = k => palette[k] ??= color(k) || 'currentColor'
  let w = 0, h = 0, ox = 0, oy = 0, clean = true
  const add = (kind, x, y, o = {}) => {if (list.length > 90) list.shift(); const p = {kind, x, y, vx: 0, vy: 0, g: 0, drag: 0, r: 10, life: .6, t: -(o.wait || 0), turn: 0, spin: 0, seed: random(), shine: tone('shine'), ...o}; p.color = tone(o.tone || 'dust'); list.push(p); return p}
  const api = {
    add, tone, count: () => list.length,
    /** 쿵. 고리 두 겹, 양옆으로 밀려나는 먼지, 튀는 별과 충격 선 */
    thud(x, y, H, power = 1) {
      add('ring', x, y, {r: H * .95 * power, life: .50, tone: 'dust'}); add('ring', x, y, {r: H * .62 * power, life: .42, tone: 'star', wait: .04})
      for (let i = 0; i < 14; i++) {const s = i % 2 ? 1 : -1, a = between(.04, .40); add('dust', x + s * H * between(.10, .30), y - H * .02, {vx: s * H * between(.9, 2.6) * power, vy: -H * a * 1.6, drag: 4.2, r: H * between(.07, .16) * power, life: between(.45, .85)})}
      for (let i = 0; i < 7; i++) {const a = -PI * (.10 + .80 * i / 6) + between(-.08, .08); add('streak', x, y - H * .05, {turn: a, r: H * .62 * power, w: H * .022, life: .28, tone: 'ink'})}
      for (let i = 0; i < 5 * power; i++) {const s = i % 2 ? 1 : -1, a = -PI / 2 + s * between(.62, 1.15); add('star', x + s * H * .26, y - H * .14, {vx: cos(a) * H * between(1.6, 2.7), vy: sin(a) * H * between(1.9, 3.1), g: H * 7.5, r: H * between(.045, .080), life: between(.6, .9), spin: between(-7, 7), tone: i % 3 ? 'star' : 'spark'})}
    },
    puff(x, y, H, dir = 0, n = 5) {for (let i = 0; i < n; i++) {const s = dir ? -dir : (i % 2 ? 1 : -1); add('dust', x + s * H * between(0, .12), y - H * .02, {vx: s * H * between(.25, 1.1), vy: -H * between(.05, .35), drag: 3.6, r: H * between(.045, .10), life: between(.35, .65)})}},
    hearts(x, y, H, n = 3) {for (let i = 0; i < n; i++) add('heart', x + H * between(-.22, .22), y + H * between(-.05, .1), {vx: H * between(-.12, .12), vy: -H * between(.32, .55), r: H * between(.055, .095), life: between(1.1, 1.7), wait: i * .14, tone: 'heart'})},
    notes(x, y, H) {const s = random() > .5 ? 1 : -1; add('note', x + s * H * between(.28, .40), y + H * .12, {vx: s * H * .14, vy: -H * .32, r: H * .085, life: 1.3, tone: ['note', 'heart', 'star', 'sweat'][random() * 4 | 0]})},
    zed(x, y, H) {add('zed', x + H * .22, y, {vx: H * .12, vy: -H * .20, r: H * .10, life: 2.4, tone: 'note'})},
    sweat(x, y, H, s = random() > .5 ? 1 : -1) {add('drop', x + s * H * .27, y + H * .10, {vx: s * H * between(.25, .6), vy: -H * between(.3, .7), g: H * 2.4, turn: s * .5, r: H * .050, life: .62, tone: 'sweat'})},
    anger(x, y, H) {add('anger', x + H * .24, y + H * .06, {r: H * .085, life: 1.0, tone: 'anger', stick: 1})},
    bang(x, y, H) {add('bang', x + H * .06, y - H * .10, {r: H * .11, life: .8, tone: 'anger', turn: .12, stick: 1})},
    ask(x, y, H) {add('ask', x + H * .22, y - H * .06, {r: H * .11, life: 1.4, tone: 'note', stick: 1})},
    sparkle(x, y, H, n = 5) {for (let i = 0; i < n; i++) add('sparkle', x + H * between(-.42, .42), y + H * between(-.05, .62), {r: H * between(.05, .095), life: between(.4, .7), wait: i * .07, tone: i % 2 ? 'star' : 'spark'})},
    wind(x, y, H, dir) {add('wind', x - dir * H * .30, y - H * between(.10, .62), {dir, r: H * between(.22, .5), w: H * .014, life: .26, tone: 'dust'})},
    hit(x, y, H) {add('sparkle', x, y, {r: H * .13, life: .26, tone: 'star'}); for (let i = 0; i < 5; i++) add('streak', x, y, {turn: i * TAU / 5 + random(), r: H * .13, w: H * .016, life: .2, tone: 'ink'})},
    breath(x, y, H, s = 1) {for (let i = 0; i < 6; i++) add('dust', x, y, {vx: s * H * between(-.4, .4), vy: H * between(.3, 1.1), drag: 3, r: H * between(.03, .06), life: between(.3, .5)})},
    resize(cw, ch, ratio) {if (w === cw && h === ch && canvas._r === ratio) return; w = cw; h = ch; canvas._r = ratio; canvas.width = Math.round(cw * ratio); canvas.height = Math.round(ch * ratio); canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px'},
    /** 캔버스의 왼쪽 위를 (x, y)에 두고 그립니다. */
    draw(dt, x, y, extra, jumped) {
      const dx = jumped ? 0 : x - ox, dy = jumped ? 0 : y - oy; ox = x; oy = y
      if (!list.length && !extra) {if (!clean) {g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); clean = true} return false}
      const r = canvas._r || 1; clean = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = list.length; i--;) {
        const p = list[i]; p.t += dt; if (p.t >= p.life) {list.splice(i, 1); continue} if (p.t < 0) continue
        if (p.stick) {p.x += dx; p.y += dy} const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt
        g.setTransform(r, 0, 0, r, (p.x - x) * r, (p.y - y) * r); SHAPES[p.kind](g, p, p.t / p.life); g.globalAlpha = 1
      }
      extra?.(g, r, x, y); return true
    },
    /** 나비 한 마리. flap은 날갯짓 위상입니다. */
    butterfly(g_, r, x, y, bx, by, size, flap, lean) {
      g_.setTransform(r, 0, 0, r, (bx - x) * r, (by - y) * r); g_.rotate(lean); g_.globalAlpha = 1; const f = .25 + .75 * Math.abs(sin(flap))
      for (const s of [-1, 1]) {g_.save(); g_.scale(s * f, 1); g_.fillStyle = tone('note'); g_.beginPath(); g_.moveTo(0, 0); g_.bezierCurveTo(size * .5, -size * 1.1, size * 1.3, -size * .7, size * .9, 0); g_.bezierCurveTo(size * 1.1, size * .8, size * .3, size * .8, 0, size * .15); g_.fill(); g_.fillStyle = tone('star'); g_.beginPath(); g_.arc(size * .68, -size * .30, size * .17, 0, TAU); g_.arc(size * .55, size * .34, size * .12, 0, TAU); g_.fill(); g_.restore()}
      g_.strokeStyle = tone('ink'); g_.lineCap = 'round'; g_.lineWidth = size * .17; g_.beginPath(); g_.moveTo(0, -size * .32); g_.lineTo(0, size * .42); g_.stroke(); g_.lineWidth = size * .06; g_.beginPath(); g_.moveTo(0, -size * .34); g_.quadraticCurveTo(size * .1, -size * .7, size * .3, -size * .78); g_.moveTo(0, -size * .34); g_.quadraticCurveTo(-size * .1, -size * .7, -size * .3, -size * .78); g_.stroke()
    },
  }
  return api
}
