// 고양이 동작: 화면이나 three에 의존하지 않는 순수 계산입니다. 좌표는 키 1.0, x=캐릭터 왼쪽, y=위, z=정면.
// OS의 동작 줄이기 설정은 읽지 않습니다. 멈춤은 사용자가 고른 '가만히 있기'만 따릅니다. (design.md 마스코트 예외)
export const CHANNELS = ['hx','hy','hz','hrx','hry','hrz','srx','sry','srz','nrx','nry','nrz',
  'lx','ly','lz','rx','ry','rz','gl','gr','flx','fly','flz','flp','frx','fry','frz','frp','cl','cr',
  'eye','lid','tilt','big','gx','gy','open','earL','earR','tailX','tailY','tailC',
  'k0','k1','k2','k3','pad','p0','p1','p2','p3','pp','squash','yaw','roll','pitch','spin','piv','up']
const N = CHANNELS.length, I = Object.fromEntries(CHANNELS.map((k, i) => [k, i]))
export {I}
export const RIG = {shoulder: [.125, .468, 0], clav: [.05, .47, 0], arm: [Math.cos(Math.PI / 6), -.5, 0], l1: .12, l2: .148,
  hip: [.086, .235, 0], ankle: [.09, .062, 0], t1: .0981, t2: .0752, hips: .25, spine: [.05, .065, .065], chest: .43}
const {PI, sin, cos, min, max, abs, exp, sign} = Math, TAU = PI * 2
const TURNS = [I.yaw, I.roll, I.pitch, I.spin]
export const clamp = (v, a, b) => min(b, max(a, v))
export const smooth = (a, b, x) => {const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)}
const mix = (a, b, t) => a + (b - a) * t
const wrap = a => a - TAU * Math.round(a / TAU)
const back = t => {t = clamp(t, 0, 1); const c = 1.35; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2}
/** 준비 뒤 튀어나와 머무르고 돌아오는 세기. 준비 동안은 반대로 살짝 움직입니다. */
const beat = (t, wait, rise, hold, fall, dip = .09) => t < wait ? -dip * sin(PI * t / wait)
  : t < wait + rise ? back((t - wait) / rise) : t < wait + rise + hold ? 1 : 1 - smooth(0, fall, t - wait - rise - hold)
/** a~b에 켜지고 c~d에 꺼지는 창 */
const win = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t))
const hump = (t, a, b) => sin(PI * clamp((t - a) / (b - a), 0, 1))
const ring = (t, at, k, w) => t < at ? 0 : exp(-k * (t - at)) * cos((t - at) * w)

// ── 자세를 만드는 작은 도구 ──
const hand = (p, k, x, y, z) => {const o = k > 0 ? I.lx : I.rx; p[o] = k * x; p[o + 1] = y; p[o + 2] = z}
/** 손을 가슴 기준 위치로 옮깁니다. */
const shift = (p, k, x, y, z, w = 1) => {const o = k > 0 ? I.lx : I.rx; p[o] += (k * x - p[o]) * w; p[o + 1] += (y - p[o + 1]) * w; p[o + 2] += (z - p[o + 2]) * w}
/** 손을 바닥 기준 위치에 짚습니다. 몸이 숙여져도 손은 그 자리에 남습니다. */
const plant = (p, k, x, y, z, w = 1) => {shift(p, k, x, y, z, w); const g = k > 0 ? I.gl : I.gr; p[g] = max(p[g], w)}
const both = (p, x, y, z, w = 1) => {shift(p, 1, x, y, z, w); shift(p, -1, x, y, z, w)}
const foot = (p, k, x, y, z, pitch) => {const o = k > 0 ? I.flx : I.frx; p[o] = k * RIG.ankle[0] + x; p[o + 1] = RIG.ankle[1] + y; p[o + 2] = z; p[o + 3] = pitch}
const step = (p, k, x, y, z, pitch, w = 1) => {const o = k > 0 ? I.flx : I.frx; p[o] += (k * x - p[o]) * w; p[o + 1] += (y - p[o + 1]) * w; p[o + 2] += (z - p[o + 2]) * w; p[o + 3] += (pitch - p[o + 3]) * w}
const ears = (p, l, r = l) => {p[I.earL] += l; p[I.earR] += r}
const glow = (p, w, i) => {p[I.k0 + i] = max(p[I.k0 + i], w)}
const look = (p, s, x, y, w = 1) => {p[I.gx] += x * w; p[I.gy] += y * w}

/** 팔을 내려 편하게 선 자세. 모든 동작은 여기서 시작합니다. */
function stand(p, s) {
  p.fill(0)
  const breath = sin(s.breath), slow = sin(s.sway)
  p[I.eye] = 1; p[I.big] = 1.06; p[I.piv] = .42
  p[I.hx] = .007 * slow; p[I.hy] = -.0045 + .0022 * breath; p[I.hrz] = -.020 * slow
  p[I.srx] = -.014 * breath; p[I.srz] = .030 * slow; p[I.nrz] = -.024 * slow; p[I.nrx] = .012 * breath
  p[I.cl] = p[I.cr] = .035 * breath
  hand(p, 1, .236 + .003 * breath, .272 + .004 * breath, .040); hand(p, -1, .236 + .003 * breath, .272 + .004 * breath, .040)
  foot(p, 1, 0, 0, 0, 0); foot(p, -1, 0, 0, 0, 0)
  p[I.tailX] = .24 * sin(s.tail); p[I.tailY] = .06 * sin(s.tail * .5); p[I.tailC] = .08 * sin(s.tail - 1)
}

/** 엉덩이를 바닥에 붙이고 다리를 앞으로 뻗어 앉습니다. */
function sitting(p, w, s) {
  p[I.hy] -= .128 * w; p[I.hz] -= .035 * w; p[I.srx] += .10 * w; p[I.nrx] -= .05 * w
  for (const k of [1, -1]) {
    const o = k > 0 ? I.flx : I.frx
    p[o] += k * .022 * w; p[o + 1] += .004 * w; p[o + 2] += .128 * w; p[o + 3] -= (1.02 + .10 * sin(s.sway * 1.3 + k)) * w
    shift(p, k, .150, .262, .128, w)
  }
  p[I.tailY] -= .30 * w; p[I.tailX] += .35 * w
}

/** 네 발로 섭니다. low가 1에 가까울수록 배를 낮춥니다. */
function prowl(p, w, low = 0) {
  p[I.hrx] += 1.02 * w; p[I.srx] += .24 * w; p[I.nrx] -= (1.26 - .06 * low) * w
  p[I.hy] -= (.022 + .075 * low) * w; p[I.hz] -= (.105 + .02 * low) * w
  for (const k of [1, -1]) {
    plant(p, k, .092 + .03 * low, .046, .135 + .035 * low, w); step(p, k, .084 + .03 * low, .062, -.115 - .02 * low, 0, w)
  }
  p[I.tailY] += .35 * w
}

/** 네모난 식빵처럼 손발을 몸 아래로 접어 앉습니다. */
function loafing(p, w, s) {
  p[I.hrx] += .86 * w; p[I.srx] += .20 * w; p[I.nrx] -= 1.06 * w; p[I.hy] -= .135 * w; p[I.hz] -= .085 * w
  for (const k of [1, -1]) {plant(p, k, .058, .066, .085, w); step(p, k, .098, .050, -.045, .1, w)}
  p[I.tailX] += .55 * w; p[I.tailY] -= .1 * w
}

const STRIDE = {walk: [.064, .60], trot: [.078, .52], sneak: [.052, .66], dash: [.120, .42]}
/** 디딘 발은 몸이 나아간 만큼 정확히 뒤로 갑니다. 그래서 화면에서 발이 미끄러지지 않습니다. */
function gait(ph, half, duty) {
  const u = ((ph % 1) + 1) % 1, swing = clamp((u - duty) / (1 - duty), 0, 1), e = swing * swing * swing * (swing * (6 * swing - 15) + 10)
  return {u, swing, along: u < duty ? half - 2 * half * u / duty : -half + 2 * half * e, lift: u < duty ? 0 : sin(PI * swing) ** 1.25}
}
/** 걷는 동안의 몸 방향과 세기. 나아가는 방향은 s.head(0=앞, π/2=화면 오른쪽)입니다. */
function travel(p, t, s) {
  const stop = s.halt === undefined ? 1 : 1 - smooth(0, .24, t - s.halt), w = smooth(0, .22, t) * stop
  p[I.yaw] = s.turn * smooth(0, .26, t) * (s.halt === undefined ? 1 : 1 - smooth(.05, .40, t - s.halt))
  const a = s.head - p[I.yaw]; return {w, sx: sin(a), cx: cos(a)}
}
function upright(p, t, s, kind) {
  const {w, sx, cx} = travel(p, t, s), [half, duty] = STRIDE[kind], bouncy = kind === 'trot', ph = s.phase
  for (const k of [1, -1]) {
    const g = gait(ph + (k > 0 ? 0 : .5), half, duty), o = k > 0 ? I.flx : I.frx, d = g.along * w
    p[o] = k * (.090 - .024 * w) + d * sx; p[o + 1] = RIG.ankle[1] + (bouncy ? .055 : .036) * g.lift * w; p[o + 2] = d * cx
    p[o + 3] = w * (g.u < duty ? .30 * smooth(duty * .72, duty, g.u) - .20 * (1 - smooth(0, .09, g.u)) : .34 * (1 - smooth(0, .5, g.swing)) - .22 * smooth(.6, 1, g.swing))
    const a = sin(TAU * (g.u + .15))
    if (bouncy) shift(p, k, .205, .315 + .045 * abs(a), .02 - .120 * a, w); else shift(p, k, .186, .262 + .018 * abs(a), -.112 * a, w)
  }
  const beat2 = cos(2 * TAU * (ph - .06)), sw = sin(TAU * (ph + .02))
  p[I.hy] += w * (-.0135 - .0062 * beat2); p[I.hrz] += w * .060 * sw; p[I.hry] += w * .11 * sin(TAU * ph)
  p[I.srx] += (bouncy ? .09 : .055) * w; p[I.srz] -= w * .062 * sw; p[I.sry] -= w * .16 * sin(TAU * ph); p[I.nry] += w * .04 * sin(TAU * ph) - .22 * p[I.yaw] * w
  p[I.nrx] += w * (-.03 + .026 * beat2); p[I.nrz] += w * .03 * sw; p[I.tailX] += w * .34 * sin(TAU * ph + 1); p[I.tailY] += (bouncy ? .5 : .2) * w
  if (bouncy) {p[I.up] += w * .030 * max(0, -beat2); p[I.squash] += w * .018 * -beat2; ears(p, -.10 * beat2 * w)}
  // 출발 직전에는 가는 쪽 반대로 살짝 실렸다가 나아갑니다.
  p[I.srx] -= .07 * hump(t, 0, .2); if (s.halt !== undefined) p[I.srx] -= .06 * hump(t, s.halt, s.halt + .34)
  return w
}
function fours(p, t, s, kind) {
  const {w, sx, cx} = travel(p, t, s), [half, duty] = STRIDE[kind], fast = kind === 'dash', ph = s.phase
  prowl(p, w, fast ? .10 : .55)
  for (const k of [1, -1]) {
    // 살금살금은 대각선 발을 함께, 우다다는 앞발과 뒷발을 번갈아 모읍니다.
    const f = gait(ph + (fast ? (k > 0 ? .50 : .60) : (k > 0 ? .5 : 0)), half, duty), r = gait(ph + (fast ? (k > 0 ? 0 : .10) : (k > 0 ? 0 : .5)), half, duty), h = k > 0 ? I.lx : I.rx, o = k > 0 ? I.flx : I.frx, up = fast ? .07 : .045
    p[h] += f.along * sx * w; p[h + 1] += up * f.lift * w; p[h + 2] += f.along * cx * w
    p[o] += r.along * sx * w; p[o + 1] += up * .8 * r.lift * w; p[o + 2] += r.along * cx * w; p[o + 3] += (.5 * r.lift + (r.u > duty * .7 && r.u < duty ? .3 : 0)) * w
  }
  const c = cos(TAU * ph), c2 = sin(TAU * ph)
  if (fast) {p[I.hrx] += .17 * c * w; p[I.srx] -= .26 * c * w; p[I.nrx] += .10 * c * w; p[I.up] += .045 * max(0, c2) * w; p[I.squash] += .03 * c2 * w; ears(p, -.42 * w); p[I.tailY] += .45 * w; p[I.tailX] += .3 * c * w}
  else {p[I.hrz] += .05 * sin(TAU * ph) * w; p[I.srz] -= .05 * sin(TAU * ph) * w; p[I.hy] += .006 * cos(2 * TAU * ph) * w; ears(p, .18 * w); p[I.tailX] += .28 * sin(s.tail * 1.6) * w; p[I.tailY] -= .25 * w}
  return w
}

// ── 끌려 있을 때 ──
/** 목덜미를 잡혀 매달린 공통 자세. 흔들림(s.swing)과 위아래 당김(s.pull)은 화면 쪽 진자가 줍니다. */
function hung(p, t, s) {
  const w = smooth(0, .14, t)
  p[I.piv] = .62; p[I.roll] = s.swing * .95; p[I.squash] += clamp(s.pull * .10 + .035, -.10, .16) * w
  p[I.hrz] -= s.swing * .35; p[I.srz] -= s.swing * .15; p[I.nrz] -= s.swing * .25
  p[I.cl] += .22 * w; p[I.cr] += .22 * w
  for (const k of [1, -1]) step(p, k, .086, .058 - .012 * k * s.swing, .020 - .04 * s.pull, .45, w)
  p[I.tailX] -= s.swing * .8; return w
}

// 각 동작은 (자세, 시작 뒤 시간, 상태, 표정)을 받습니다. sec가 없으면 다른 요청이 올 때까지 이어집니다.
export const ACTIONS = {
  idle: {fn() {}},
  // ── 잠깐씩 하는 몸짓 ──
  glance: {sec: 2.6, fn(p, t, s) {
    const w = beat(t, .12, .32, 1.5, .5, .05), side = s.seed > .5 ? 1 : -1, flip = 1 - 2 * smooth(1.2, 1.55, t)
    p[I.nry] += .52 * w * flip * side; p[I.sry] += .12 * w * side * (1 - 2 * smooth(1.25, 1.7, t)); look(p, s, .9 * side * flip, 0, w)
    p[I.nrz] += .07 * w * flip * side; ears(p, .22 * w)
  }},
  // 왼쪽, 오른쪽, 위를 천천히 살피다가 갸웃합니다.
  lookaround: {sec: 5.2, fn(p, t, s) {
    const m = s.seed > .5 ? 1 : -1, a = win(t, .1, .55, 1.35, 1.75) * m - win(t, 1.55, 2.05, 2.95, 3.3) * m, u = win(t, 3.1, 3.5, 4.1, 4.45), q = win(t, 4.2, 4.45, 4.85, 5.2)
    p[I.nry] += .60 * a; p[I.sry] += .22 * a; p[I.hry] += .10 * a; p[I.srz] -= .05 * a; look(p, s, a, .7 * u, 1)
    p[I.nrx] -= .30 * u; p[I.srx] -= .06 * u; p[I.nrz] += .20 * q * m; ears(p, .2 * abs(a) + .3 * u, .2 * abs(a) + .3 * u); p[I.hx] += .012 * a
  }},
  // 손차양을 하고 까치발로 멀리 봅니다.
  scout: {sec: 3.6, fn(p, t, s) {
    const w = win(t, .1, .5, 3.1, 3.6), m = s.seed > .5 ? 1 : -1, pan = sin((t - .5) * 1.9) * w * m, toe = win(t, .4, .8, 2.9, 3.3)
    shift(p, m, .120, .690, .165, w); p[m > 0 ? I.cl : I.cr] += .5 * w; shift(p, -m, .200, .300, .02, w); p[I.nry] += .42 * pan; p[I.sry] += .20 * pan; look(p, s, pan, -.1, 1)
    p[I.up] += .022 * toe; for (const k of [1, -1]) step(p, k, .09, .074, 0, .42, toe); p[I.nrx] += .05 * w; p[I.srx] += .06 * w; ears(p, .3 * w)
  }},
  earflick: {sec: .9, fn(p, t, s) {const e = exp(-5 * t) * sin(t * 34); p[s.seed > .5 ? I.earL : I.earR] += .55 * e; p[I.nrz] += .06 * hump(t, 0, .9) * (s.seed > .5 ? 1 : -1)}},
  tailcurl: {sec: 2.2, fn(p, t) {const w = hump(t, 0, 2.2) ** 2; p[I.tailC] += .55 * w; p[I.tailY] += .45 * w; p[I.hrz] += .03 * w}},
  tilt: {sec: 2.0, fn(p, t, s) {const m = s.seed > .5 ? 1 : -1, w = beat(t, .1, .26, 1.1, .4, .06); p[I.nrz] += .26 * w * m; p[I.srz] -= .04 * w * m; p[I.big] += .08 * w; p[m > 0 ? I.earL : I.earR] += .4 * w}},
  yawn: {sec: 2.7, fn(p, t, s, f) {
    const w = win(t, .15, .85, 1.7, 2.3), shut = win(t, .5, .8, 1.8, 2.1)
    p[I.nrx] -= .22 * w; p[I.srx] -= .10 * w; p[I.open] = w; p[I.squash] += .03 * w; shift(p, 1, .055, .590, .215, w); p[I.cl] += .3 * w; ears(p, -.35 * w); p[I.up] += .004 * w
    if (shut > .4) f.eyes = 'sleep'; else if (t > 2.0) p[I.lid] = .3 * (1 - smooth(2.2, 2.7, t))
  }},
  stretch: {sec: 4.0, fn(p, t, s, f) {
    // 앞으로 엎드려 엉덩이를 치켜드는 기지개, 이어서 한쪽 다리를 쭉 뻗습니다.
    const w = win(t, 0, .5, 3.5, 4.0), a = win(t, .4, 1.0, 1.9, 2.5), b = win(t, 2.3, 2.8, 3.2, 3.6), shake = a * .012 * sin(t * 30)
    prowl(p, w); p[I.hrx] += .52 * a; p[I.srx] += .10 * a - .12 * b; p[I.nrx] -= .30 * a; p[I.hy] += .020 * a; p[I.hz] -= .035 * a
    for (const k of [1, -1]) plant(p, k, .115, .046, .135 + .165 * a + .02 * b, w)
    step(p, s.seed > .5 ? 1 : -1, .10, .145 + shake, -.255, 1.1, b); p[I.tailY] += .9 * a + .3 * b; p[I.tailX] += .5 * sin(t * 9) * b
    p[I.yaw] = .62 * w * (s.seed > .5 ? 1 : -1); p[I.open] = .9 * win(t, .7, 1.1, 1.7, 2.1); if (a > .4 || b > .5) f.eyes = 'sleep'; ears(p, -.3 * a)
  }},
  groom: {sec: 5.0, fn(p, t, s, f) {
    // 앉아서 앞발을 핥고 볼을 닦습니다.
    const w = win(t, 0, .5, 4.5, 5.0), m = s.seed > .5 ? 1 : -1, lick = win(t, .5, .7, 1.6, 1.8) + win(t, 3.0, 3.15, 3.6, 3.75), rub = win(t, 1.7, 1.95, 2.9, 3.1) + win(t, 3.7, 3.85, 4.4, 4.55), b = sin(t * 15)
    sitting(p, w, s); shift(p, m, .045, .580 + .012 * b, .225, lick); p[I.nrx] += .16 * lick + .02 * b * lick
    shift(p, m, .150 + .018 * b, .640 + .050 * sin(t * 11), .165, rub); p[m > 0 ? I.cl : I.cr] += .45 * rub + .2 * lick; p[I.nrz] += m * (.24 + .04 * sin(t * 11)) * rub; p[I.nrx] += .12 * rub; ears(p, m > 0 ? -.4 * rub * abs(b) : 0, m < 0 ? -.4 * rub * abs(b) : 0)
    if (lick > .5) {f.blep = b > -.3; f.eyes = 'sleep'} if (rub > .5) f.eyes = 'happy'
  }},
  scratch: {sec: 2.7, fn(p, t, s, f) {
    const w = win(t, 0, .4, 2.2, 2.7), g = win(t, .4, .55, 2.0, 2.2), m = s.seed > .5 ? 1 : -1, j = sin(t * 46) * g
    sitting(p, w, s); shift(p, m, .215 + .012 * j, .700 + .020 * j, .045, g); p[m > 0 ? I.cl : I.cr] += .75 * g; p[I.nrz] -= m * (.30 + .02 * j) * g; p[I.nrx] += .08 * g; p[I.srz] -= m * .06 * g; p[m > 0 ? I.earL : I.earR] += (-.4 + .3 * j) * g; if (g > .4) f.eyes = 'squeeze'
  }},
  sneeze: {sec: 1.9, fn(p, t, s, f) {
    const inh = win(t, .1, .85, .95, 1.0), hit = t > .98 ? exp(-5.5 * (t - .98)) : 0, twitch = sin(t * 22) * inh
    p[I.nrx] -= (.26 + .02 * twitch) * inh - .42 * hit; p[I.srx] -= .14 * inh - .26 * hit; p[I.open] = .5 * inh * (.7 + .3 * twitch) + .8 * hit; p[I.squash] += .05 * inh - .12 * ring(t, .98, 7, 20); p[I.up] += .03 * hump(t, .98, 1.12)
    both(p, .19, .36, .10, inh); both(p, .27, .30, -.10, hit); ears(p, .2 * inh - .6 * hit); if (t > .55 && t < 1.35) f.eyes = 'squeeze'; else if (t < .55) p[I.lid] = .35 * inh; if (t > 1.35) {f.mouth = 'flat'; p[I.nrz] += .10 * win(t, 1.35, 1.5, 1.7, 1.9)}
  }},
  shake: {sec: 1.5, fn(p, t, s, f) {
    // 물기를 털듯 머리부터 꼬리까지 부르르 떱니다.
    const w = win(t, .12, .3, .95, 1.35), a = t * 38; p[I.srx] += .10 * w; p[I.nry] += .42 * sin(a) * w; p[I.nrz] += .14 * cos(a) * w; p[I.sry] -= .22 * sin(a - .7) * w; p[I.hry] += .20 * sin(a - 1.4) * w; p[I.tailX] += .9 * sin(a - 2) * w
    ears(p, .8 * sin(a) * w, -.8 * sin(a) * w); both(p, .26, .30, .03, w); p[I.hy] -= .02 * w; if (w > .2) {f.eyes = 'squeeze'; f.mouth = 'wavy'}
  }},
  dustoff: {sec: 2.3, fn(p, t, s, f) {
    // 툭툭 먼지를 털고 아무 일 없었다는 얼굴을 합니다.
    const w = win(t, 0, .25, 1.6, 1.9), b = t * 5.2, a = max(0, sin(PI * (b % 2))), c = max(0, sin(PI * ((b + 1) % 2)))
    shift(p, 1, .130 + .06 * a, .285 - .02 * a, .150 + .04 * a, w); shift(p, -1, .130 + .06 * c, .285 - .02 * c, .150 + .04 * c, w); p[I.nrx] += .26 * w; p[I.nrz] += .08 * sin(b * PI) * w; p[I.srx] += .08 * w; p[I.hrz] += .05 * sin(b * PI) * w
    p[I.lid] = .30 * w; const proud = win(t, 1.75, 2.0, 2.15, 2.3); p[I.nrx] -= .12 * proud; if (proud > .3) f.eyes = 'sleep'
  }},
  glare: {sec: 2.6, fn(p, t, s, f) {
    // 허리에 손을 얹고 발을 구르며 째려봅니다.
    const w = win(t, 0, .22, 2.25, 2.6), tap = max(0, sin(t * 13)); both(p, .165, .290, .055, w); p[I.cl] += .15 * w; p[I.cr] += .15 * w
    p[I.lid] = .46 * w; p[I.tilt] = .30 * w; f.mouth = 'sad'; p[I.nrx] += .07 * w; p[I.nrz] += .08 * w; p[I.srx] += .05 * w; step(p, 1, .10, .062, .03, -.34 * tap, w); ears(p, -.38 * w); p[I.tailX] += .9 * sin(t * 8) * w; p[I.tailY] += .3 * w
  }},
  purr: {fn(p, t, s, f) {
    const w = smooth(0, .3, t), hum = sin(t * 58) * .0016; p[I.nrz] += (.15 * sin(t * 1.5)) * w; p[I.nrx] -= .06 * w; p[I.hx] += hum * w; p[I.srz] += .05 * sin(t * 1.5 + .5) * w; both(p, .115, .420, .150, w); f.eyes = 'happy'; ears(p, -.18 * w); p[I.tailY] += .45 * w; p[I.tailC] += .3 * sin(t * 2.2) * w; p[I.squash] += .012 * sin(t * 3) * w
  }},
  // ── 이동 ──
  walk: {go: 1, fn(p, t, s) {upright(p, t, s, 'walk')}},
  trot: {go: 1, fn(p, t, s, f) {const w = upright(p, t, s, 'trot'); p[I.open] = .5 * w; if (s.seed > .6 && w > .5) f.eyes = 'happy'}},
  sneak: {go: 1, fn(p, t, s) {const w = fours(p, t, s, 'sneak'); p[I.big] += .10 * w}},
  dash: {go: 1, fn(p, t, s, f) {const w = fours(p, t, s, 'dash'); p[I.open] = .7 * w; if (w > .4) f.eyes = s.seed > .5 ? 'squeeze' : 'open'; p[I.big] += .1 * w}},
  // 웅크렸다가 s.air초 동안 뛰어오릅니다. 위치는 화면 쪽이 포물선으로 옮깁니다.
  crouch: {sec: .24, next: 'leap', fn(p, t, s) {
    const w = smooth(0, .16, t); p[I.yaw] = s.turn * .8 * w; p[I.hy] -= .062 * w; p[I.squash] -= .10 * w; p[I.srx] += .26 * w; p[I.nrx] -= .16 * w; both(p, .245, .290, -.125, w); ears(p, -.3 * w); p[I.big] += .06 * w
  }},
  leap: {fn(p, t, s, f) {
    const T = s.air || .5, u = clamp(t / T, 0, 1), rise = 1 - smooth(.35, .7, u), fall = smooth(.5, .95, u); p[I.yaw] = s.turn * .8
    p[I.squash] += .13 * rise * smooth(0, .1, u) + .03 * fall; p[I.srx] += .20 * rise - .10 * fall; p[I.nrx] -= .16 * rise - .10 * fall
    both(p, .30, .47 + .06 * rise, .10, 1); for (const k of [1, -1]) step(p, k, .096, .085 + .03 * hump(u, 0, 1), k * .06 * rise - .02 * fall, .65 * rise - .15 * fall)
    p[I.tailY] += -.7 * rise + .9 * fall; p[I.open] = .6; ears(p, -.4 * rise + .3 * fall)
  }},
  land: {sec: .55, snap: .75, fn(p, t) {
    const e = exp(-7.5 * t), q = ring(t, 0, 7.5, 19); p[I.squash] -= .125 * q; p[I.hy] -= .040 * max(0, q); p[I.srx] += .13 * e; p[I.nrx] += .07 * q; both(p, .285, .330, .07, e); ears(p, -.4 * e)
  }},
  // ── 잡혀서 끌려갈 때: 여러 반응이 번갈아 나옵니다 ──
  dangle: {held: 1, fn(p, t, s, f) {
    // 목덜미를 잡혀 축 늘어진 채 뾰로통합니다.
    const w = hung(p, t, s); for (const k of [1, -1]) {shift(p, k, .165 + .01 * sin(t * 2 + k), .300, .130, w); step(p, k, .092, .078 + .006 * sin(t * 2.4 + k), .060, .25, w)}
    p[I.lid] = .48 * w; p[I.tilt] = .22 * w; f.mouth = 'sad'; ears(p, -.42 * w); p[I.nrx] += .10 * w; p[I.tailY] -= .6 * w; p[I.tailC] += .5 * w; look(p, s, .5 * sin(t * .9), .4, w)
  }},
  flail: {held: 1, fn(p, t, s, f) {
    // 눈을 질끈 감고 팔다리를 버둥거립니다.
    const w = hung(p, t, s), a = t * 21; for (const k of [1, -1]) {shift(p, k, .27 + .04 * sin(a + k * 1.4), .42 + .13 * sin(a * .93 + k * 1.7), .10 + .09 * cos(a + k), w); step(p, k, .10 + .02 * sin(a * .8), .100 + .045 * sin(a * 1.07 + k * 1.6), .085 * cos(a * 1.07 + k * 1.6), .5 + .5 * sin(a + k), w)}
    p[I.sry] += .26 * sin(a * .5) * w; p[I.hry] -= .30 * sin(a * .5) * w; p[I.hrz] += .16 * cos(a * .5) * w; p[I.nrz] += .16 * sin(a * .5 + .6) * w; p[I.nrx] += .06 * sin(a) * w; f.eyes = 'squeeze'; f.mouth = 'wavy'; ears(p, -.5 * w + .2 * sin(a) * w); p[I.tailX] += .9 * sin(a * .6) * w; p[I.tailY] += .4 * w
  }},
  airrun: {held: 1, fn(p, t, s, f) {
    // 허공에서 열심히 달립니다.
    const w = hung(p, t, s), a = t * 19; for (const k of [1, -1]) {step(p, k, .084, .098 + .040 * sin(a + (k > 0 ? 0 : PI)), .095 * cos(a + (k > 0 ? 0 : PI)), .6 * sin(a + (k > 0 ? 1 : 1 + PI)), w); shift(p, k, .185, .345 + .035 * cos(a), .115 * cos(a + (k > 0 ? PI : 0)), w)}
    p[I.yaw] = .55 * sign(s.swing || s.seed - .5) * w * min(1, abs(s.swing) * 3 + .5); p[I.srx] += .16 * w; p[I.nrx] -= .14 * w; p[I.lid] = .34 * w; p[I.tilt] = .30 * w; f.mouth = 'wavy'; ears(p, -.30 * w); p[I.tailY] += .5 * w; p[I.tailX] += .4 * sin(a * .5) * w
  }},
  cling: {held: 1, fn(p, t, s, f) {
    // 위로 손을 뻗어 매달리고 다리를 하나씩 찹니다.
    const w = hung(p, t, s), a = t * 6.5; both(p, .205, .690, .070, w); p[I.cl] += .55 * w; p[I.cr] += .55 * w; for (const k of [1, -1]) step(p, k, .086, .066 + .050 * max(0, sin(a + (k > 0 ? 0 : PI))), .085 * max(0, sin(a + (k > 0 ? 0 : PI))) - .02, .4, w)
    p[I.nrx] -= .20 * w; look(p, s, .25 * sin(t * 2), -.9, w); p[I.big] += .16 * w; f.mouth = 'wavy'; if (t % 1.6 > .9) f.eyes = 'squeeze'; ears(p, -.30 * w); p[I.hrz] += .07 * sin(a) * w; p[I.squash] += .05 * w
  }},
  wriggle: {held: 1, fn(p, t, s, f) {
    // 온몸을 비틀며 빠져나가려고 용을 씁니다.
    const w = hung(p, t, s), a = t * 9.5, g = .5 + .5 * sin(t * 2.2); for (const k of [1, -1]) {shift(p, k, .235, .560 + .05 * sin(a + k), .110, w); step(p, k, .080 + k * .030 * sin(a), .095 + .030 * max(0, sin(a * 1.3 + k * 1.5)), .070 * sin(a + k * .6), .5, w)}
    p[I.sry] += .46 * sin(a) * w; p[I.hry] -= .52 * sin(a) * w; p[I.srz] += .16 * cos(a) * w; p[I.nrz] -= .18 * sin(a - .5) * w; p[I.nrx] += (.12 - .24 * g) * w; p[I.squash] += .07 * sin(a * 2) * w; p[I.cl] += .4 * w; p[I.cr] += .4 * w; f.eyes = 'squeeze'; f.mouth = 'wavy'; p[I.open] = g > .7 ? .7 * w : 0; ears(p, -.55 * w); p[I.tailX] += 1.1 * sin(a * .7) * w; p[I.tailY] += .5 * w
  }},
  swipe: {held: 1, fn(p, t, s, f) {
    // 잡은 손을 노려보며 앞발을 휘두릅니다.
    const w = hung(p, t, s), b = t * 4.6, n = Math.floor(b), k = n % 2 ? -1 : 1, v = sin(PI * (b % 1)) ** 1.5; both(p, .190, .440, .150, w); shift(p, k, .150 + .10 * cos(PI * (b % 1)), .690, .190, v * w); p[k > 0 ? I.cl : I.cr] += .6 * v * w
    p[I.nrx] -= .24 * w; p[I.sry] -= k * .22 * v * w; p[I.nrz] += k * .10 * v * w; look(p, s, .3 * k * v, -.9, w); p[I.lid] = .40 * w; p[I.tilt] = .34 * w; f.mouth = 'sad'; p[I.open] = .75 * v * w; ears(p, -.62 * w); for (const q of [1, -1]) step(p, q, .092, .080 + .02 * sin(t * 13 + q), .05 * sin(t * 13 + q * 1.5), .4, w); p[I.tailX] += .9 * sin(t * 11) * w; p[I.tailC] += .4 * w
  }},
  sulk: {held: 1, fn(p, t, s, f) {
    // 팔짱을 끼고 고개를 홱 돌립니다.
    const w = hung(p, t, s), m = s.seed > .5 ? 1 : -1, peek = win(t % 2.6, 1.7, 1.85, 2.3, 2.45); shift(p, 1, -.030, .372, .182, w); shift(p, -1, -.030, .352, .166, w)
    p[I.nry] += m * (.46 - .22 * peek) * w; p[I.nrx] -= .12 * w; p[I.nrz] -= m * .08 * w; if (peek > .5) {p[I.lid] = .5; p[I.tilt] = .2; look(p, s, -m * 1.2, 0, 1)} else f.eyes = 'sleep'; f.mouth = 'sad'; ears(p, -.25 * w); step(p, 1, .086, .070, .03, .4 - .5 * max(0, sin(t * 11)), w); p[I.tailX] += .7 * sin(t * 6) * w
  }},
  whirl: {held: 1, fn(p, t, s, f) {
    // 세게 흔들리면 눈이 빙글빙글 돕니다.
    const w = hung(p, t, s), a = t * 9; both(p, .28, .33 + .03 * sin(a), .02 + .03 * cos(a), w); p[I.nrz] += .22 * cos(a) * w; p[I.nrx] += .15 * sin(a) * w; f.eyes = 'dizzy'; f.mouth = 'wavy'; ears(p, -.4 * w); for (const k of [1, -1]) step(p, k, .10, .075 + .012 * sin(a + k), .03 * cos(a + k), .5, w)
  }},
  // ── 떨어져 바닥을 찍을 때 ──
  plunge: {snap: .4, fn(p, t, s, f) {
    // 두 발을 모아 내리꽂습니다.
    const w = smooth(0, .07, t); p[I.squash] += .10 * w; both(p, .270, .590, .02, w); p[I.cl] += .4 * w; p[I.cr] += .4 * w; for (const k of [1, -1]) step(p, k, .075, .056, .03, -.1, w); p[I.nrx] += .10 * w; p[I.big] += .14 * w; p[I.open] = .8 * w; ears(p, .55 * w); p[I.tailY] += .9 * w
  }},
  slam: {sec: 1.0, snap: 1, fn(p, t, s, f) {
    // 쿵: 납작하게 눌렸다가 출렁이며 돌아옵니다.
    const q = ring(t, 0, 5.6, 17.5), e = exp(-4.6 * t), k0 = s.power || 1; p[I.squash] -= .33 * q * k0; p[I.hy] -= .075 * max(0, q); p[I.srx] += .24 * e; p[I.nrx] += .13 * q
    both(p, .300, .245, .075, e); for (const k of [1, -1]) step(p, k, .130, .062, .012, 0, min(1, e * 1.3)); ears(p, -.75 * q); p[I.tailY] += .9 * e; p[I.cl] += .25 * e; p[I.cr] += .25 * e
    if (t < .46) {f.eyes = 'squeeze'; f.mouth = 'wavy'} else {p[I.big] += .12 * (1 - smooth(.6, 1, t)); f.mouth = 'flat'}
  }},
  hero: {sec: 1.7, snap: .8, fn(p, t, s, f) {
    // 한쪽 무릎과 주먹으로 착지했다가 고개를 듭니다.
    const w = 1 - smooth(1.15, 1.6, t), q = ring(t, 0, 7, 18), head = smooth(.5, .8, t); p[I.squash] -= .15 * q; p[I.hy] -= .115 * w; p[I.hz] -= .02 * w; p[I.srx] += .46 * w; p[I.sry] += .20 * w; p[I.nrx] += (.26 - .72 * head) * w
    plant(p, -1, .115, .052, .200, w); shift(p, 1, .300, .420, -.110, w); step(p, 1, .115, .062, .085, 0, w); step(p, -1, .095, .070, -.115, .8, w); p[I.lid] = .30 * w * head; p[I.tilt] = .16 * w; if (t < .5) f.eyes = 'sleep'; p[I.tailY] += .8 * w; ears(p, .1 * w)
  }},
  tumble: {fn(p, t, s, f) {
    // 던져지면 몸을 말고 빙글 돕니다.
    const w = smooth(0, .1, t), T = s.air || .6; p[I.piv] = .40; p[I.roll] = -(s.dir || 1) * TAU * (s.spins || 1) * clamp(t / T, 0, 1); p[I.srx] += .42 * w; p[I.nrx] += .28 * w; both(p, .150, .300, .170, w); for (const k of [1, -1]) step(p, k, .080, .150, .110, .2, w); f.eyes = s.seed > .5 ? 'squeeze' : 'dizzy'; f.mouth = 'wavy'; ears(p, -.5 * w)
  }},
  splat: {sec: 2.5, snap: .8, fn(p, t, s, f) {
    // 배로 철퍼덕 엎어졌다가 고개만 들고, 짚고 일어납니다.
    const w = 1 - smooth(1.7, 2.35, t), q = ring(t, 0, 8, 20), lift = win(t, .75, 1.0, 1.7, 2.0); p[I.hrx] += 1.28 * w; p[I.srx] += .16 * w; p[I.nrx] -= (.52 + .46 * lift) * w; p[I.hy] -= (.150 + .02 * max(0, q)) * w; p[I.hz] -= .06 * w; p[I.squash] -= .16 * q
    for (const k of [1, -1]) {plant(p, k, .250, .040, .200, w); step(p, k, .150, .045, -.170, 1.25, w)} p[I.yaw] = .35 * (s.dir || 1) * w; if (t < .8) f.eyes = 'squeeze'; else if (t < 1.7) f.eyes = 'dizzy'; f.mouth = 'wavy'; ears(p, -.55 * w); p[I.tailY] += (.2 + .7 * exp(-3 * t)) * w; p[I.nrz] += .12 * sin(t * 7) * lift
  }},
  skid: {sec: 1.15, fn(p, t, s, f) {
    // 미끄러지며 버팁니다.
    const w = win(t, 0, .06, .75, 1.1), d = s.dir || 1; p[I.yaw] = d * .75 * w; p[I.srx] -= .22 * w; p[I.hy] -= .05 * w; p[I.hz] -= .02 * w; both(p, .290, .430 + .03 * sin(t * 26), .02, w); for (const k of [1, -1]) step(p, k, .09, .064, .095, -.38, w); p[I.big] += .16 * w; f.mouth = 'wavy'; ears(p, .4 * w); p[I.tailY] += .7 * w
  }},
  // ── 앉고 눕고 자기 ──
  sit: {rest: 1, fn(p, t, s) {const w = smooth(0, .55, t); sitting(p, w, s); p[I.srx] += .16 * hump(t, 0, .6); p[I.nrx] += .08 * hump(t, .35, .85); const a = sin(t * .55) * sin(t * .23 + 1); p[I.nry] += .34 * a * smooth(1, 2, t); look(p, s, a, 0, .8); p[I.tailX] += .25 * sin(t * 1.4) * w}},
  loaf: {rest: 1, fn(p, t, s) {
    const w = smooth(0, .6, t), a = sin(t * .42), nod = smooth(.2, 1, sin(t * .31 - 1)); loafing(p, w, s); p[I.yaw] = .42 * w * (s.seed > .5 ? 1 : -1); p[I.nry] += .26 * a * w - .25 * p[I.yaw]; p[I.lid] = (.22 + .34 * nod) * w; p[I.squash] += .010 * sin(s.breath) * w; p[I.nrx] += .06 * nod * w; ears(p, p[I.earL] + .3 * max(0, sin(t * 1.7) - .93) * 14, 0)
  }},
  lie: {rest: 1, fn(p, t, s, f) {
    // 배를 깔고 턱을 괸 채 꼬리를 살랑입니다.
    const w = smooth(0, .7, t); p[I.hrx] += 1.30 * w; p[I.srx] += .14 * w; p[I.nrx] -= (1.00 - .05 * sin(t * .8)) * w; p[I.hy] -= .152 * w; p[I.hz] -= .06 * w; for (const k of [1, -1]) {plant(p, k, .080, .066, .235, w); step(p, k, .092, .060 + .055 * max(0, sin(t * 1.9 + (k > 0 ? 0 : PI))), -.215, 1.35, w)}
    p[I.yaw] = .50 * w * (s.seed > .5 ? 1 : -1); p[I.nry] -= .3 * p[I.yaw]; p[I.nrz] += .09 * sin(t * .8) * w; p[I.tailX] += .55 * sin(t * 1.5) * w; p[I.tailY] += .5 * w; p[I.lid] = .16 * w
  }},
  lounge: {rest: 1, fn(p, t, s) {
    // 옆으로 길게 누워 손으로 머리를 받칩니다.
    const w = smooth(0, .75, t), m = s.seed > .5 ? 1 : -1; p[I.piv] = .42; p[I.roll] = -m * 1.18 * w; p[I.up] = -.245 * w; p[I.nrz] += m * .55 * w; p[I.srz] += m * .20 * w; p[I.yaw] = m * .14 * w
    shift(p, m, .200, .640, .060, w); p[m > 0 ? I.cl : I.cr] += .5 * w; shift(p, -m, .125, .300, .120 + .01 * sin(t * 2), w); step(p, -m, .080, .085 + .02 * sin(t * 1.3), .070, .2, w); p[I.tailY] += .5 * w; p[I.tailX] += .5 * sin(t * 1.7) * w; p[I.lid] = .20 * w
  }},
  sleep: {rest: 1, fn(p, t, s, f) {
    // 식빵 자세로 꾸벅이다가 몸을 말고 잠듭니다.
    const w = smooth(0, .6, t), nod = smooth(.8, 2.0, t), deep = smooth(3.6, 4.8, t), jerk = hump(t, 1.4, 1.9) * .16 + hump(t, 2.7, 3.2) * .20, b = sin(s.breath * .8), m = s.seed > .5 ? 1 : -1
    loafing(p, w, s); p[I.nrx] += (.24 * nod - jerk - .06 * deep + .03 * b) * w; p[I.nrz] += m * (.10 * nod + .26 * deep); p[I.yaw] = m * .55 * w; p[I.nry] -= .3 * p[I.yaw] - m * .16 * deep; p[I.hy] -= .022 * deep; p[I.hrx] += .16 * deep; p[I.squash] += .020 * b * nod
    ears(p, -.30 * nod); p[I.tailX] = mix(p[I.tailX], .9, deep); p[I.tailC] += .5 * deep; if (t > 1.1 && !(t > 1.5 && t < 1.85) && !(t > 2.8 && t < 3.1)) f.eyes = 'sleep'; else p[I.lid] = .55 * w; if (deep > .5) p[I.open] = .16 + .10 * b
  }},
  wake: {sec: 1.9, fn(p, t, s, f) {
    loafing(p, 1 - smooth(.35, .95, t), s); const w = win(t, .5, .95, 1.35, 1.8); both(p, .285, .650, .02, w); p[I.cl] += .5 * w; p[I.cr] += .5 * w; p[I.nrx] -= .20 * w; p[I.srx] -= .14 * w; p[I.open] = w * .9; p[I.up] += .012 * w; p[I.squash] += .05 * w; if (t < .45 || w > .5) f.eyes = 'sleep'; else p[I.lid] = .4 * (1 - smooth(1.4, 1.9, t))
  }},
  // 뒹굴뒹굴: 옆으로 누워 몸을 한 바퀴 굴리고 배를 보입니다.
  rollover: {sec: 4.4, fn(p, t, s, f) {
    const w = win(t, 0, .55, 3.7, 4.4), m = s.seed > .5 ? 1 : -1, r = smooth(.6, 1.7, t), wig = win(t, 1.6, 1.9, 3.3, 3.6); p[I.piv] = .42; p[I.roll] = -m * 1.52 * w; p[I.up] = -.215 * w; p[I.spin] = -m * TAU * r; p[I.nrz] += m * .12 * w
    for (const k of [1, -1]) {shift(p, k, .150 + .02 * sin(t * 9 + k), .380 + .03 * sin(t * 9 + k * 2), .170, w); step(p, k, .100, .120 + .02 * sin(t * 8 + k * 2), .080, .3, w)} p[I.srz] += .16 * sin(t * 7) * wig; p[I.hrz] -= .20 * sin(t * 7) * wig; if (t > .7) f.eyes = 'happy'; p[I.open] = .6 * wig; p[I.tailX] += .7 * sin(t * 7) * wig
  }},
  knead: {sec: 4.2, fn(p, t, s, f) {
    // 꾹꾹이
    const w = win(t, 0, .5, 3.7, 4.2), a = t * 5.6; prowl(p, w, .35); p[I.yaw] = .5 * w * (s.seed > .5 ? 1 : -1); for (const k of [1, -1]) {const v = max(0, sin(a + (k > 0 ? 0 : PI))); plant(p, k, .080, .046 + .055 * v, .165, w)} p[I.srz] += .07 * sin(a) * w; p[I.nrz] += .08 * sin(a) * w; f.eyes = 'happy'; p[I.tailY] += .4 * w; p[I.tailX] += .4 * sin(a * .5) * w
  }},
  // ── 신나게 놀기 ──
  tailchase: {sec: 3.6, fn(p, t, s, f) {
    // 제 꼬리를 쫓아 빙글빙글 돌다가 휘청합니다.
    const w = win(t, 0, .3, 2.2, 2.55), m = s.seed > .5 ? 1 : -1, a = smooth(.1, 2.4, t), d = win(t, 2.4, 2.6, 3.2, 3.6), ph = t * 5; prowl(p, w, .15); p[I.yaw] = m * TAU * 3 * a; p[I.nry] += m * .55 * w; p[I.hrz] += m * .10 * w; p[I.srz] += m * .20 * w
    for (const k of [1, -1]) {const f1 = gait(ph + (k > 0 ? .5 : 0), .05, .5), r = gait(ph + (k > 0 ? 0 : .5), .05, .5), h = k > 0 ? I.lx : I.rx, o = k > 0 ? I.flx : I.frx; p[h] += m * f1.along * w; p[h + 1] += .05 * f1.lift * w; p[o] -= m * r.along * w; p[o + 1] += .05 * r.lift * w}
    p[I.srz] += .16 * sin(t * 8) * d; p[I.hx] += .03 * sin(t * 8 - .6) * d; p[I.nrz] += .20 * cos(t * 8) * d; both(p, .28, .36, .04, d); if (d > .2) {f.eyes = 'dizzy'; f.mouth = 'wavy'} else p[I.open] = .5 * w; p[I.tailX] += m * .8 * w
  }},
  pounce: {sec: 1.15, next: 'leap', fn(p, t, s) {
    // 엉덩이를 씰룩이며 노립니다. 끝나면 뛰어듭니다.
    const w = smooth(0, .3, t), wig = win(t, .35, .5, 1.0, 1.12); prowl(p, w, 1); p[I.yaw] = s.turn * .8 * w; p[I.hy] += .055 * wig; p[I.hrz] += .20 * sin(t * 27) * wig; p[I.hx] += .020 * sin(t * 27) * wig; p[I.tailX] += .9 * sin(t * 13) * wig; p[I.tailY] += .3 * w; p[I.big] += .20 * w; ears(p, .35 * w); p[I.nry] -= .3 * p[I.yaw]
  }},
  punch: {sec: 2.7, fn(p, t, s, f) {
    // 냥펀치 여섯 번과 마무리 한 방
    const w = win(t, 0, .2, 2.3, 2.7), b = (t - .25) * 5.6, n = Math.floor(b), v = n >= 0 && n < 8 ? sin(PI * (b % 1)) ** 1.6 : 0, k = n % 2 ? -1 : 1, last = win(t, 1.75, 1.95, 2.1, 2.35); p[I.yaw] = (s.seed > .5 ? .72 : -.72) * w
    both(p, .105, .470, .150, w); if (n < 8) shift(p, k, .040, .500, .285, v * w); shift(p, 1, .030, .640, .240, last); p[I.sry] -= k * .26 * v * w + .3 * last; p[I.srx] += .10 * w; p[I.hy] -= .02 * w + .006 * sin(t * 30) * w; p[I.lid] = .30 * w; p[I.tilt] = .26 * w; f.mouth = v > .5 || last > .5 ? 'smile' : 'sad'; p[I.open] = .5 * last; for (const q of [1, -1]) step(p, q, .105, .062, q * .045, 0, w); ears(p, -.3 * w); p[I.up] += .035 * hump(t, 1.72, 2.05); p[I.tailX] += .6 * sin(t * 12) * w
  }},
  swat: {sec: 1.1, fn(p, t, s, f) {
    const w = win(t, 0, .15, .8, 1.1), m = (s.aim || 0) >= 0 ? 1 : -1, v = hump(t, .22, .42) + hump(t, .5, .7); shift(p, m, .190, .600, .160, w); shift(p, m, .300, .500, .200, v * w); p[m > 0 ? I.cl : I.cr] += .4 * w; p[I.sry] += m * .20 * v; p[I.srz] -= m * .08 * w; p[I.nry] += m * .25 * w; look(p, s, m, 0, w); p[I.big] += .16 * w; ears(p, .3 * w)
  }},
  spinjump: {sec: 1.25, fn(p, t, s, f) {
    const dip = win(t, 0, .16, .2, .28), u = clamp((t - .24) / .55, 0, 1), air = 4 * u * (1 - u), q = ring(t, .79, 9, 20); p[I.up] += .24 * air; p[I.spin] = TAU * smooth(.02, .98, u); p[I.hy] -= .05 * dip + .036 * max(0, q); p[I.squash] += .07 * win(t, .22, .3, .35, .5) - .09 * dip - .10 * q; both(p, .15 + .16 * (1 - air), .40 + .10 * air, .06, max(dip, air ** .5)); for (const k of [1, -1]) step(p, k, .07, .085, 0, .6, air ** .6); p[I.srx] += .14 * dip; if (t > .75) f.eyes = 'happy'; p[I.open] = air
  }},
  backflip: {sec: 1.45, fn(p, t, s, f) {
    const dip = win(t, 0, .2, .26, .34), u = clamp((t - .30) / .62, 0, 1), air = 4 * u * (1 - u), q = ring(t, .92, 8, 19), tuck = win(u, .08, .3, .7, .95); p[I.piv] = .40; p[I.up] += .34 * air; p[I.pitch] = -TAU * smooth(.04, .96, u); p[I.hy] -= .060 * dip + .045 * max(0, q); p[I.squash] += .08 * win(t, .28, .34, .4, .55) - .10 * dip - .13 * q
    both(p, .26, .28, -.12, dip); both(p, .30, .62, .02, win(t, .28, .36, .42, .55)); both(p, .130, .270, .165, tuck); for (const k of [1, -1]) step(p, k, .080, .155, .100, .2, tuck); p[I.srx] += .16 * dip + .36 * tuck; p[I.nrx] += .24 * tuck - .16 * win(t, .24, .3, .36, .5); p[I.yaw] = .5 * (s.seed > .5 ? 1 : -1) * win(t, 0, .2, 1.0, 1.35); if (t > .95) {f.eyes = 'happy'; both(p, .30, .56, .06, win(t, .98, 1.1, 1.25, 1.45)); p[I.open] = 1 - smooth(1.25, 1.45, t)}
  }},
  hop: {sec: 1.2, fn(p, t) {
    for (const [a, h] of [[.10, .075], [.58, .105]]) {const u = clamp((t - a) / .34, 0, 1), air = 4 * u * (1 - u), d = hump(t, a - .10, a + .02) + .8 * hump(t, a + .32, a + .48); p[I.up] += h * air; p[I.squash] += .05 * air - .07 * d; p[I.hy] -= .028 * d; both(p, .27, .42 + .05 * air, .07, max(0, air) ** .7); ears(p, -.5 * air + .4 * d); p[I.tailY] += .5 * air}
  }},
  jump: {sec: 1.05, fn(p, t, s, f) {
    const dip = smooth(0, .17, t) * (1 - smooth(.17, .25, t)), u = clamp((t - .21) / .46, 0, 1), air = 4 * u * (1 - u), land = ring(t, .67, 9, 20)
    p[I.up] += .24 * air; p[I.hy] -= .055 * dip + .036 * max(0, land); p[I.squash] += .09 * smooth(.19, .26, t) * (1 - smooth(.30, .5, t)) - .09 * dip - .10 * land
    for (const k of [1, -1]) {shift(p, k, .262, .300, -.10, dip); shift(p, k, .315, .505, .05, air ** .6); const o = k > 0 ? I.flx : I.frx; p[o + 1] += .040 * air; p[o + 2] -= .018 * air; p[o + 3] += .5 * air}
    p[I.srx] += .15 * dip + .08 * max(0, land); p[I.nrx] -= .10 * air; if (air > .15) f.eyes = 'happy'; p[I.open] = air; p[I.tailY] += .6 * (u < .5 ? -air : air)
  }},
  trip: {sec: 3.0, fn(p, t, s, f) {
    // 걷다가 발이 걸려 넘어지고, 아무도 못 봤는지 살핍니다.
    const fall = win(t, .10, .34, 1.15, 1.7), q = ring(t, .34, 8, 20), d = s.dir || 1, chk = win(t, 1.7, 1.9, 2.7, 3.0); p[I.yaw] = d * 1.0 * (1 - smooth(1.4, 1.9, t)); p[I.hrx] += 1.30 * fall; p[I.srx] += .14 * fall + .2 * hump(t, 0, .2); p[I.nrx] -= .62 * fall; p[I.hy] -= .150 * fall; p[I.hz] -= .02 * fall; p[I.squash] -= .12 * q
    for (const k of [1, -1]) {plant(p, k, .200, .040, .250, fall); step(p, k, .100, .050, -.180, 1.3, fall)} if (t > .3 && t < 1.2) f.eyes = 'squeeze'; if (t < 1.7) f.mouth = 'wavy'; p[I.nry] += .55 * sin((t - 1.7) * 7.5) * chk; look(p, s, sin((t - 1.7) * 7.5), 0, chk); shift(p, 1, .150, .690, -.02, chk); p[I.cl] += .5 * chk; if (chk > .1) f.mouth = 'flat'; ears(p, -.3 * fall - .2 * chk)
  }},
  heart: {sec: 2.4, fn(p, t, s, f) {
    // 볼에 손을 모았다가 하트를 날립니다.
    const a = win(t, .05, .35, .85, 1.0), b = win(t, .9, 1.1, 1.8, 2.3); both(p, .050, .565, .215, a); both(p, .235, .520, .190, b); p[I.nrz] += .14 * a - .10 * b; p[I.nrx] += .06 * a - .06 * b; p[I.srx] += .06 * b; p[I.up] += .012 * hump(t, .85, 1.1); if (a > .4) f.eyes = 'sleep'; if (b > .1) {f.eyes = 'wink'; p[I.open] = .55 * b} p[I.hrz] += .05 * sin(t * 6) * b; ears(p, .15 * b); p[I.tailY] += .5 * b
  }},
  adore: {sec: 2.4, fn(p, t, s, f) {const w = win(t, .1, .35, 1.9, 2.4); both(p, .085, .560, .200, w); p[I.nrz] += .12 * sin(t * 5) * w; p[I.srz] -= .06 * sin(t * 5) * w; p[I.up] += .012 * abs(sin(t * 5)) * w; if (w > .4) f.eyes = 'heart'; p[I.open] = .5 * w; p[I.tailY] += .5 * w; p[I.tailX] += .5 * sin(t * 5) * w}},
  giggle: {sec: 1.9, fn(p, t, s, f) {const w = win(t, .05, .3, 1.5, 1.9), j = abs(sin(t * 15)); both(p, .050, .565, .212, w); p[I.nrx] += .14 * w; p[I.cl] += (.15 + .10 * j) * w; p[I.cr] += (.15 + .10 * j) * w; p[I.squash] -= .018 * j * w; p[I.nrz] += .10 * w; f.eyes = 'happy'; ears(p, -.15 * w)}},
  bow: {sec: 1.9, fn(p, t, s, f) {const w = win(t, .1, .5, 1.05, 1.55); p[I.hrx] += .32 * w; p[I.srx] += .42 * w; p[I.nrx] += .16 * w; p[I.hz] -= .03 * w; both(p, .070, .300, .160, w); if (w > .4) f.eyes = 'happy'; ears(p, -.2 * w); p[I.tailY] += .7 * w}},
  surprise: {sec: .62, fn(p, t) {
    const dip = hump(t, 0, .13), pop = hump(t, .11, .41), land = hump(t, .41, .61); p[I.squash] += -.10 * dip + .08 * pop - .055 * land; p[I.hy] -= .028 * dip + .018 * land; p[I.up] += .062 * pop; ears(p, .4 * pop); p[I.nrx] -= .10 * pop; p[I.open] = pop * .7; p[I.big] += .18 * pop; p[I.tailY] += .5 * pop; both(p, .285, .400, .055, pop)
  }},
  wave: {sec: 1.95, fn(p, t, s, f) {
    const w = beat(t, .13, .30, 1.0, .42), m = sin(TAU * 2.0 * (t - .36)) * win(t, .30, .5, 1.4, 1.65); shift(p, 1, .334 + .040 * m, .628 - .012 * abs(m), .085, w); p[I.cl] += .62 * w; p[I.nrz] += .15 * w; p[I.srz] -= .06 * w; p[I.hrz] -= .035 * w; p[I.hx] -= .010 * w; p[I.sry] += .05 * m * w
    if (t > .3 && t < 1.55) f.eyes = 'happy'; p[I.open] = max(0, w) * .8; ears(p, .12 * w); p[I.tailX] += .4 * m * w; p[I.up] += .010 * abs(m) * w
  }},
  dance: {sec: 6.2, fn(p, t, s, f) {
    // 좌우 흔들기, 손 구르기, 한 바퀴 돌고 마무리 포즈
    const w = win(t, 0, .25, 5.9, 6.2), b = t * 2.05, s1 = sin(PI * b), hit = abs(cos(PI * b)) ** 3, part = t < 2 ? 0 : t < 3.9 ? 1 : 2, end = win(t, 4.9, 5.1, 5.8, 6.1)
    p[I.hx] += .030 * s1 * w; p[I.hy] -= (.006 + .020 * hit) * w; p[I.hrz] += .125 * s1 * w; p[I.srz] -= .175 * s1 * w; p[I.nrz] += .13 * s1 * w; p[I.sry] += .16 * s1 * w; p[I.nrx] += .07 * hit * w
    for (const k of [1, -1]) {const v = .5 + .5 * s1 * k, a = t * 9 + (k > 0 ? 0 : PI); if (part === 1) shift(p, k, .095, .400 + .055 * sin(a), .190 + .040 * cos(a), w); else if (part === 0) shift(p, k, .292, .330 + .215 * v, .10, w); else shift(p, k, .300, .520 + .05 * hit, .06, w); const o = k > 0 ? I.flx : I.frx; p[o + 1] += .030 * max(0, -s1 * k) ** 2 * w; p[o + 3] += .32 * max(0, -s1 * k) ** 2 * w}
    p[I.spin] = TAU * smooth(4.0, 4.85, t); p[I.up] += .05 * hump(t, 4.0, 4.85); shift(p, 1, .320, .640, .05, end); shift(p, -1, .170, .300, .06, end); p[I.cl] += .4 * end; p[I.srz] += .10 * end; if (t > .4 && t < 5.9) f.eyes = part === 1 ? 'open' : 'happy'; p[I.open] = .55 * w; p[I.tailX] -= .55 * s1 * w; glow(p, w * hit, Math.floor(b) % 4); p[I.pad] = max(p[I.pad], .7 * hit * w)
  }},
  play: {sec: 3.6, fn(p, t, s, f) {
    const w = win(t, 0, .28, 3.2, 3.6), b = t * 4.4, i = Math.floor(b), on = sin(PI * (b % 1)), key = [0, 2, 3, 1, 2, 0, 1, 3, 2, 1, 3, 0, 2, 3, 1, 0][i % 16], off = [[0, .0290], [-.0290, 0], [.0290, 0], [0, -.0290]][key], turn = i % 2
    // 눌리는 순간에만 버튼이 들어가고 빛납니다.
    shift(p, 1, .118 + off[0] * .45, .283 + off[1] * .45, .178 - (turn ? .014 * on : 0), w); shift(p, -1, .116, .283 + .008 * sin(b), .178 - (turn ? 0 : .014 * on), w)
    if (turn) {p[I.p0 + key] = on * w; glow(p, on * w, key)} else {p[I.pp] = on * w; p[I.pad] = on * w}
    p[I.nrx] += .23 * w; p[I.srx] += .05 * w; p[I.nrz] += .08 * sin(b * .7) * w; p[I.srz] += .05 * sin(b * .7) * w; ears(p, .2 * w); f.blep = t > .8 && t < 2.6
    if (t > 2.85) {const v = win(t, 2.85, 3.0, 3.4, 3.6); if (v > .5) f.eyes = 'happy'; p[I.nrx] -= .25 * v; p[I.open] = v; both(p, .30, .55, .07, v)}
  }},
  dizzy: {sec: 2.0, fn(p, t, s, f) {const w = win(t, 0, .18, 1.4, 2.0), a = t * 8.2; p[I.nrz] += .22 * cos(a) * w; p[I.nrx] += .15 * sin(a) * w; p[I.srz] += .10 * cos(a - .7) * w; p[I.hx] += .020 * cos(a - 1) * w; ears(p, -.3 * w); for (const k of [1, -1]) shift(p, k, .290, .345 + .02 * sin(a + k), .05, w); f.eyes = 'dizzy'; f.mouth = 'wavy'}},
  tapped: {sec: .7, fn(p, t, s) {const i = s.key ?? 0, w = hump(t, 0, .28), g = 1 - smooth(.2, .7, t); if (i > 3) {p[I.pp] = w; p[I.pad] = g} else {p[I.p0 + i] = w; glow(p, g, i)} p[I.squash] -= .05 * w; p[I.nrx] += .14 * hump(t, 0, .6); ears(p, .2 * w)}},
  // ── 대화할 때 ──
  listen: {fn(p, t) {const w = smooth(0, .35, t); p[I.nrz] += .11 * w; p[I.nrx] += .035 * w + .012 * sin(t * 2.1) * w; p[I.srx] += .045 * w; ears(p, .28 * w, .16 * w); p[I.sry] += .06 * w; p[I.tailX] *= .7; p[I.big] += .05 * w}},
  search: {fn(p, t) {
    const w = smooth(0, .22, t), i = t * 3.1; p[I.nrx] += .19 * w; p[I.srx] += .035 * w; p[I.pad] = w * (.5 + .5 * cos(i * TAU)); p[I.pp] = w * max(0, sin(i * TAU)) ** 3; shift(p, -1, .078, .322, .180, w); shift(p, 1, .200, .305, .118, w); p[I.nry] += .06 * sin(i * PI) * w
  }},
  think: {fn(p, t) {
    const w = smooth(0, .40, t), side = smooth(4.6, 5.3, t % 10) * (1 - smooth(9.3, 10, t % 10)), a = 1 - side
    // 볼에 손을 대고 갸웃합니다. 5초쯤 뒤에는 반대쪽으로 바꿉니다.
    for (const [k, v] of [[1, a], [-1, side]]) {shift(p, k, .172, .548, .176, w * v); shift(p, -k, .095, .345, .165, w * v)}
    p[I.nrz] += w * .16 * (a - side); p[I.nry] += w * .13 * (a - side); p[I.nrx] -= .055 * w + .018 * sin(t * 1.6) * w; p[I.srz] += w * .035 * (a - side); p[I.hx] += w * .008 * (side - a); p[I.gy] -= .6 * w; p[I.gx] += .5 * (a - side) * w
    const run = (t * 1.35) % 4; for (let i = 0; i < 4; i++) {const d = min(abs(run - i), 4 - abs(run - i)); glow(p, w * smooth(1, 0, d), i)} p[I.tailX] += .18 * sin(t * 1.6) * w; ears(p, .10 * w * a, .10 * w * side)
  }},
  explain: {fn(p, t) {
    const w = smooth(0, .35, t), a = .5 + .5 * sin(t * 2.3), b = .5 + .5 * sin(t * 2.3 + 2.1), talk = max(0, sin(t * 11.5)) * (.45 + .55 * abs(sin(t * 2.9)))
    shift(p, 1, .232 + .035 * a, .372 + .042 * a, .150, w); shift(p, -1, .215 + .025 * b, .318 + .030 * b, .135, w * .9); p[I.nrx] += w * (.02 + .045 * sin(t * 2.3 + .6)); p[I.nry] += .08 * sin(t * 1.15) * w; p[I.nrz] += .04 * sin(t * 1.7) * w; p[I.sry] += .05 * sin(t * 1.15 - .3) * w; p[I.open] = talk * .62 * w; ears(p, .08 * w)
  }},
  happy: {sec: 1.35, fn(p, t, s, f) {
    const h = t < .75 ? t : t - .62, u = clamp((h - .12) / .42, 0, 1), air = sin(PI * u), dip = hump(h, 0, .14) + .7 * hump(h, .54, .72), w = win(t, .05, .2, 1.05, 1.35)
    p[I.up] += .075 * air * (t < .75 ? 1 : .6); p[I.hy] -= .026 * dip; p[I.squash] += .05 * air - .07 * dip; both(p, .300, .520 + .02 * air, .065, w); p[I.cl] += .3 * w; p[I.cr] += .3 * w; if (t > .1 && t < 1.2) f.eyes = 'happy'; p[I.open] = w; p[I.tailY] += .35 * w; for (let i = 0; i < 4; i++) glow(p, w * .8, i)
  }},
  sad: {sec: 1.9, fn(p, t, s, f) {
    const w = beat(t, .10, .30, .95, .5, .04), shrug = hump(t, .2, .9); if (w > .3) f.mouth = 'sad'; p[I.lid] = .28 * max(0, w); p[I.tilt] = -.26 * w; ears(p, -.42 * w); p[I.nrx] += .11 * w; p[I.nrz] += .10 * w; p[I.cl] += .30 * shrug; p[I.cr] += .30 * shrug; both(p, .262, .335 + .02 * shrug, .135, w); p[I.tailY] -= .4 * w
  }},
  // ── 집 안: 앉은 채로만 움직입니다 ──
  nestle: {rest: 1, fn(p, t, s) {
    const w = smooth(0, .4, t), c = t * .5 + s.seed * 6, a = sin(c) * .7 + sin(c * 2.3 + 1) * .3, u = max(0, sin(c * .7 + 2)) ** 3; sitting(p, w, s); const on = smooth(.6, 1.4, t); p[I.nry] += .46 * a * on; p[I.sry] += .14 * a * on; p[I.nrx] -= .20 * u * on; p[I.nrz] += .10 * sin(c * 1.4) * on; look(p, s, 1.1 * a, -.8 * u, on); ears(p, .3 * max(0, sin(c * 3.1) - .8) * 4, .3 * max(0, sin(c * 2.7 + 1) - .8) * 4); p[I.tailX] += .3 * sin(t * 1.3)
  }},
  peekout: {rest: 1, sec: 3.4, fn(p, t, s) {
    // 턱에 손을 얹고 밖을 내다봅니다.
    const w = win(t, 0, .4, 2.9, 3.4), pan = sin((t - .4) * 1.8) * w; sitting(p, 1, s); p[I.srx] += .22 * w; p[I.nrx] -= .14 * w; both(p, .135, .330, .200, w); p[I.nry] += .50 * pan; p[I.sry] += .12 * pan; look(p, s, 1.2 * pan, 0, 1); p[I.big] += .10 * w; ears(p, .28 * w)
  }},
  nestyawn: {rest: 1, sec: 2.6, fn(p, t, s, f) {const w = win(t, .1, .8, 1.6, 2.2); sitting(p, 1, s); p[I.nrx] -= .20 * w; p[I.srx] -= .08 * w; p[I.open] = w; shift(p, 1, .055, .590, .215, w); p[I.cl] += .3 * w; ears(p, -.35 * w); if (w > .4) f.eyes = 'sleep'; else if (t > 1.8) p[I.lid] = .35}},
  nestdoze: {rest: 1, sec: 9, fn(p, t, s, f) {const w = win(t, .4, 1.6, 8.0, 8.8), jerk = hump(t, 4.2, 4.7) * .2, b = sin(s.breath * .8); sitting(p, 1, s); p[I.nrx] += (.24 + .03 * b - jerk) * w; p[I.nrz] += .20 * w * (s.seed > .5 ? 1 : -1); p[I.srx] += .06 * w; ears(p, -.28 * w); p[I.squash] += .012 * b * w; if (w > .6 && !(t > 4.25 && t < 4.6)) f.eyes = 'sleep'; else p[I.lid] = .5 * w}},
  nestsway: {rest: 1, fn(p, t, s, f) {
    // 집째 들려 흔들립니다. 문턱을 붙잡고 반대쪽으로 버팁니다.
    const w = smooth(0, .16, t), g = clamp((s.swing || 0) * 2.2, -1, 1), hard = smooth(.25, .75, abs(g)); sitting(p, w, s); both(p, .245, .300, .185, w); p[I.srz] += g * .26 * w; p[I.hrz] += g * .10 * w; p[I.nrz] += g * .26 * w; p[I.nry] -= g * .30 * w; p[I.hx] -= g * .035 * w
    p[I.big] += .16 * w; p[I.open] = .65 * hard * w; f.mouth = 'wavy'; if (hard > .7 || t % 2.9 > 2.3) f.eyes = 'squeeze'; ears(p, -.40 * w - .15 * hard); p[I.squash] += .012 * sin(t * 21) * w; p[I.tailX] -= g * .9 * w; p[I.tailY] += .5 * w
  }},
  nestbump: {rest: 1, sec: 1.7, snap: .7, fn(p, t, s, f) {
    // 집이 바닥을 찍으면 안에서 통통 튀고 잠깐 어질어질합니다.
    const a = abs(sin(t * 7.4)) * exp(-3 * t), q = ring(t, 0, 5, 18), e = exp(-2.4 * t); sitting(p, 1, s); p[I.up] += .10 * a; p[I.squash] -= .17 * q; both(p, .270, .350 + .10 * a, .130, e); p[I.nrz] += .20 * sin(t * 9) * e; p[I.srz] -= .08 * sin(t * 9 - .6) * e; ears(p, -.55 * q)
    f.eyes = t < .5 ? 'squeeze' : t < 1.3 ? 'dizzy' : 'open'; f.mouth = 'wavy'
  }},
  nestwave: {rest: 1, sec: 1.9, fn(p, t, s, f) {const w = beat(t, .1, .28, .95, .42), m = sin(TAU * 2 * (t - .36)) * win(t, .3, .5, 1.3, 1.6); sitting(p, 1, s); shift(p, 1, .285 + .03 * m, .600, .110, w); p[I.cl] += .55 * w; p[I.nrz] += .14 * w; if (t > .3 && t < 1.5) f.eyes = 'happy'; p[I.open] = .7 * max(0, w)}},
}
const LEVEL = {dizzy: 5, sad: 5, happy: 5, tumble: 7, plunge: 7, slam: 6, splat: 6, hero: 6, skid: 6, land: 6, leap: 6, crouch: 5, pounce: 5, think: 3, explain: 3, search: 3, listen: 2, idle: 0, glance: 0, earflick: 0, tailcurl: 0, tilt: 0, lookaround: 0}
export const PRIORITY = Object.fromEntries(Object.entries(ACTIONS).map(([k, a]) => [k, LEVEL[k] ?? (a.held ? 8 : a.go || a.rest ? 1 : 4)]))
/** 화면 쪽이 나아가는 방향으로 몸을 얼마나 돌릴지 정합니다. 옆으로 갈 때도 얼굴이 보이게 덜 돌립니다. */
export const facing = head => {const a = abs(wrap(head)); return sign(wrap(head)) * (a < PI / 2 ? a * .68 : 1.07 + (a - PI / 2) * .98)}

/** 스프링은 1/120초로 나눠 계산해 초당 장면 수가 달라도 같은 모양으로 흔들립니다. */
export class Spring {
  constructor(k, d, x = 0) {this.k = k; this.d = d; this.x = x; this.v = 0}
  step(to, dt, push = 0) {this.v += (this.k * (to - this.x) - this.d * this.v + push) * dt; this.x += this.v * dt; return this.x}
}

export class Motion {
  constructor(random = Math.random) {
    this.random = random; this.s = {breath: 0, sway: 0, tail: 0, phase: 0, dir: 1, head: PI / 2, turn: 0, swing: 0, pull: 0, seed: .3}
    this.name = 'idle'; this.t = 0; this.pose = new Float64Array(N); this.goal = new Float64Array(N); this.off = new Float64Array(N); this.offV = new Float64Array(N); this.vel = new Float64Array(N); this.age = 9
    this.face = {eyes: 'open', mouth: 'smile', blep: false}; this.pop = 1
    this.tail = Array.from({length: 5}, (_, i) => [new Spring(150 - i * 19, 11 - i * 1.1), new Spring(150 - i * 19, 11 - i * 1.1)])
    this.ear = [new Spring(420, 17), new Spring(420, 17)]; this.gaze = [new Spring(210, 27), new Spring(210, 27)]; this.head = [new Spring(52, 13), new Spring(52, 13)]; this.look = [0, 0]
    this.blinkIn = 2; this.blink = 0; this.lid = 1; this.lastVx = 0; this.still = false; this.breathRate = TAU / 3.7; this.queue = null
    this.goalPose(this.pose)
  }
  /** 다음 동작을 시작합니다. 지금 자세와 속도를 이어받으므로 되감기지 않습니다. */
  play(name, extra = {}) {
    const a = ACTIONS[name]; if (!a) return false
    this.name = name; this.t = 0; delete this.s.halt; Object.assign(this.s, {seed: this.random()}, extra); if (a.go) this.s.phase = sin(this.s.head) > 0 ? .30 : .80
    this.goalPose(this.goal); const keep = 1 - (a.snap || 0) // 바닥을 찍는 순간은 앞 자세와 섞지 않아야 무겁게 보입니다.
    for (let i = 0; i < N; i++) {this.off[i] = (this.pose[i] - this.goal[i]) * keep; this.offV[i] = this.vel[i] * keep}
    // 한 바퀴 돈 뒤 되감기지 않도록 각도 차이는 가까운 쪽으로 셉니다.
    for (const i of TURNS) this.off[i] = wrap(this.off[i])
    this.age = 0; return true
  }
  /** 우선순위가 더 높은 동작이 진행 중이면 받지 않습니다. */
  request(name, extra) {const sec = ACTIONS[this.name].sec; if (PRIORITY[name] < PRIORITY[this.name] && (sec === undefined || this.t < sec)) return false; return this.play(name, extra)}
  get going() {return !!ACTIONS[this.name].go}
  get resting() {return !!ACTIONS[this.name].rest}
  halt() {if (this.going && this.s.halt === undefined) this.s.halt = this.t}
  goalPose(p) {
    const f = this.face, eyes = f.eyes, mouth = f.mouth; f.eyes = 'open'; f.mouth = 'smile'; f.blep = false
    stand(p, this.s); ACTIONS[this.name].fn(p, this.t, this.s, f); if (f.eyes !== eyes || f.mouth !== mouth) this.pop = 0
  }
  /** 이동량은 키 단위로 받습니다. 걷기는 실제 이동량으로만 위상을 진행합니다. */
  advance(dt, moved = 0) {
    dt = min(dt, .1); const s = this.s
    if (this.still) return this.pose
    s.breath += dt * this.breathRate; if (sin(s.breath) < -.999) this.breathRate = TAU / (3.2 + this.random())
    s.sway += dt * .62; s.tail += dt * 1.75; this.t += dt; this.age += dt; this.pop = min(1, this.pop + dt * 9)
    const a = ACTIONS[this.name], to = facing(s.head)
    s.turn += wrap(to - s.turn) * min(1, dt * 9)
    if (a.go) {const [half, duty] = STRIDE[this.name]; s.phase = (s.phase + abs(moved) / (2 * half / duty)) % 1}
    if ((a.sec !== undefined && this.t >= a.sec) || (s.halt !== undefined && this.t - s.halt > .42)) {const next = this.queue || a.next || this.after || 'idle'; this.queue = null; this.play(next)}
    this.goalPose(this.goal)
    // 이전 자세와의 차이를 임계 감쇠로 0까지 줄입니다.
    const w = 13, e = exp(-w * this.age)
    for (let i = 0; i < N; i++) {
      const c = clamp(this.offV[i] * .5 + w * this.off[i], -30, 30), now = this.goal[i] + (this.age < 1.2 ? (this.off[i] + c * this.age) * e : 0)
      let d = now - this.pose[i]; if (TURNS.includes(i)) d = wrap(d)
      this.vel[i] = clamp(d / max(dt, 1e-3), -9, 9); this.pose[i] = now
    }
    this.follow(dt, moved / max(dt, 1e-3)); return this.pose
  }
  follow(dt, vx) {
    const p = this.pose, v = this.vel, n = max(1, Math.ceil(dt * 120)), h = dt / n, ax = clamp((vx - this.lastVx) / max(dt, 1e-3), -14, 14); this.lastVx = vx
    const turn = clamp(v[I.hry] + v[I.yaw] + v[I.sry] + v[I.spin] * .5, -8, 8), nod = v[I.nrx] + v[I.nrz] * .5, lift = clamp(v[I.up] + v[I.squash] * .5 + (this.s.fall || 0), -4, 4)
    for (let q = 0; q < n; q++) {
      this.tail.forEach(([x, y], i) => {const lag = .55 * i; x.step(p[I.tailX] * (.45 + .20 * i) + .10 * sin(this.s.tail - lag) + (i ? (this.tail[i - 1][0].x - x.x) * .25 : 0), h, -turn * (5 + 2 * i) - ax * (.5 + .35 * i) - min(vx, 1.2) * 1.4); y.step(p[I.tailY] * .5 + p[I.tailC] * .5 * i / 2, h, -lift * 9 - v[I.hy] * 14)})
      this.ear[0].step(p[I.earL], h, -nod * 26 - lift * 60 - ax * 3); this.ear[1].step(p[I.earR], h, -nod * 26 - lift * 60 + ax * 3)
      for (let k = 0; k < 2; k++) {this.gaze[k].step(clamp(this.look[k] + p[I.gx + k], -1.3, 1.3), h); this.head[k].step(this.look[k], h)}
    }
    this.blinkIn -= dt; if (this.blinkIn <= 0) {this.blink = .16; this.blinkIn = this.random() < .2 ? .26 : 1.8 + this.random() * 3.6} this.blink = max(0, this.blink - dt)
    this.lid = this.blink ? 1 - sin(PI * this.blink / .16) : 1
  }
}

/** 두 마디 역기구학: 어깨(엉덩이)에서 목표까지 위·아래 마디의 방향을 구합니다. */
export function reach(root, to, l1, l2, pole) {
  let d = [to[0] - root[0], to[1] - root[1], to[2] - root[2]]; const len = Math.hypot(...d), L = clamp(len, abs(l1 - l2) + 1e-4, (l1 + l2) * .9995); d = d.map(v => v / (len || 1))
  const a = Math.acos(clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)), dot = pole[0] * d[0] + pole[1] * d[1] + pole[2] * d[2]
  let n = pole.map((v, i) => v - d[i] * dot); const m = Math.hypot(...n) || 1; n = n.map(v => v / m)
  const up = d.map((v, i) => v * cos(a) + n[i] * sin(a)), mid = root.map((v, i) => v + up[i] * l1), end = root.map((v, i) => v + d[i] * L)
  return {up, low: end.map((v, i) => (v - mid[i]) / l2), short: max(0, len - L)}
}
