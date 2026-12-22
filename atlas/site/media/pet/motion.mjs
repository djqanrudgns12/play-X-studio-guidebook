// 고양이 동작: 화면이나 three에 의존하지 않는 순수 계산입니다. 좌표는 키 1.0, x=캐릭터 왼쪽, y=위, z=정면.
// OS의 동작 줄이기 설정은 읽지 않습니다. 멈춤은 사용자가 고른 '가만히 있기'만 따릅니다. (design.md 마스코트 예외)
export const CHANNELS = ['hx','hy','hz','hrx','hry','hrz','srx','sry','srz','nrx','nry','nrz',
  'lx','ly','lz','rx','ry','rz','flx','fly','flz','flp','frx','fry','frz','frp','cl','cr',
  'eye','happy','open','sad','earL','earR','tailX','tailY','tailC','k0','k1','k2','k3','pad','p0','p1','p2','p3','pp','squash','yaw','up']
const N = CHANNELS.length, I = Object.fromEntries(CHANNELS.map((k, i) => [k, i]))
export const RIG = {shoulder:[.125,.468,0], clav:[.05,.47,0], arm:[Math.cos(Math.PI/6), -.5, 0], l1:.12, l2:.148,
  hip:[.086,.235,0], ankle:[.09,.062,0], t1:.0981, t2:.0752, hips:.25}
const {PI, sin, cos, min, max, abs, exp} = Math, TAU = PI * 2
export const clamp = (v, a, b) => min(b, max(a, v))
export const smooth = (a, b, x) => {const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)}
const back = t => {t = clamp(t, 0, 1); const c = 1.35; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2}
/** 준비 뒤 튀어나와 머무르고 돌아오는 세기. 준비 동안은 반대로 살짝 움직입니다. */
const beat = (t, wait, rise, hold, fall, dip = .09) => t < wait ? -dip * sin(PI * t / wait)
  : t < wait + rise ? back((t - wait) / rise) : t < wait + rise + hold ? 1 : 1 - smooth(0, fall, t - wait - rise - hold)
const REST_L = [.125 + .8660 * .262, .468 - .5 * .262, .012]

/** 팔을 내려 편하게 선 자세. 모든 동작은 여기서 시작합니다. */
function stand(p, s) {
  p.fill(0)
  const breath = sin(s.breath), slow = sin(s.sway)
  p[I.eye] = 1
  p[I.hx] = .006 * slow; p[I.hy] = -.0045 + .0018 * breath; p[I.hrz] = -.018 * slow
  p[I.srx] = -.012 * breath; p[I.srz] = .026 * slow; p[I.nrz] = -.020 * slow; p[I.nrx] = .010 * breath
  p[I.cl] = p[I.cr] = .03 * breath
  hand(p, 1, .236 + .003 * breath, .272 + .004 * breath, .040); hand(p, -1, .236 + .003 * breath, .272 + .004 * breath, .040)
  foot(p, 1, 0, 0, 0, 0); foot(p, -1, 0, 0, 0, 0)
  p[I.tailX] = .22 * sin(s.tail); p[I.tailY] = .05 * sin(s.tail * .5); p[I.tailC] = .06 * sin(s.tail - 1)
}
const hand = (p, k, x, y, z) => {const o = k > 0 ? I.lx : I.rx; p[o] = k * x; p[o + 1] = y; p[o + 2] = z}
const shift = (p, k, x, y, z, w) => {const o = k > 0 ? I.lx : I.rx; p[o] += (k * x - p[o]) * w; p[o + 1] += (y - p[o + 1]) * w; p[o + 2] += (z - p[o + 2]) * w}
const foot = (p, k, x, y, z, pitch) => {const o = k > 0 ? I.flx : I.frx; p[o] = k * RIG.ankle[0] + x; p[o + 1] = RIG.ankle[1] + y; p[o + 2] = z; p[o + 3] = pitch}
const glow = (p, w, i) => {p[I.k0 + i] = max(p[I.k0 + i], w)}

function sitting(p, w, s) {
  p[I.hy] -= .128 * w; p[I.hz] -= .035 * w; p[I.srx] += .10 * w; p[I.nrx] -= .05 * w
  for (const k of [1, -1]) {
    const o = k > 0 ? I.flx : I.frx
    p[o] += k * .022 * w; p[o + 1] += .004 * w; p[o + 2] += .128 * w; p[o + 3] -= (1.02 + .10 * sin(s.sway * 1.3 + k)) * w
    shift(p, k, .150, .262, .128, w)
  }
  p[I.tailY] -= .35 * w; p[I.tailX] += .45 * w
}

// 각 동작은 (자세, 시작 뒤 시간, 상태)를 받습니다. sec가 없으면 다른 요청이 올 때까지 이어집니다.
export const ACTIONS = {
  idle: {fn() {}},
  glance: {sec: 2.6, fn(p, t, s) {
    const w = beat(t, .12, .32, 1.5, .5, .05), side = sin(s.seed * 9) > 0 ? 1 : -1, turn = t > 1.2 ? -side : side
    p[I.nry] += .48 * w * (t > 1.2 ? 1 - 2 * smooth(1.2, 1.55, t) : 1) * side; p[I.sry] += .10 * w * side * (1 - 2 * smooth(1.25, 1.7, t))
    p[I.nrz] += .06 * w * turn; p[I.earL] += .22 * w; p[I.earR] += .22 * w
  }},
  earflick: {sec: .9, fn(p, t, s) {const e = exp(-5 * t) * sin(t * 34); p[s.seed > .5 ? I.earL : I.earR] += .55 * e; p[I.nrz] += .05 * sin(PI * clamp(t / .9, 0, 1)) * (s.seed > .5 ? 1 : -1)}},
  tailcurl: {sec: 2.2, fn(p, t) {const w = sin(PI * clamp(t / 2.2, 0, 1)) ** 2; p[I.tailC] += .55 * w; p[I.tailY] += .22 * w; p[I.hrz] += .02 * w}},
  walk: {fn(p, t, s) {
    // 디딘 발은 몸이 나아간 만큼 정확히 뒤로 갑니다. 그래서 화면에서 발이 미끄러지지 않습니다.
    const dir = s.dir, duty = .60, half = .064, run = smooth(0, .22, t), stop = s.halt === undefined ? 1 : 1 - smooth(0, .24, t - s.halt), w = run * stop
    p[I.yaw] = dir * 1.02 * smooth(0, .30, t) * (s.halt === undefined ? 1 : 1 - smooth(.05, .40, t - s.halt))
    const c = cos(p[I.yaw]), n = sin(p[I.yaw]), ph = s.phase
    for (const k of [1, -1]) {
      const u = (ph + (k > 0 ? 0 : .5)) % 1, swing = clamp((u - duty) / (1 - duty), 0, 1), e = swing * swing * swing * (swing * (6 * swing - 15) + 10)
      const along = u < duty ? half - 2 * half * u / duty : -half + 2 * half * e, lift = u < duty ? 0 : sin(PI * swing) ** 1.25
      const wx = dir * along * w, o = k > 0 ? I.flx : I.frx
      p[o] = k * (.090 - .022 * w) + wx * c; p[o + 1] = RIG.ankle[1] + .034 * lift * w; p[o + 2] = wx * n
      p[o + 3] = w * (u < duty ? .30 * smooth(duty * .72, duty, u) - .20 * (1 - smooth(0, .09, u)) : .30 * (1 - smooth(0, .5, swing)) - .20 * smooth(.6, 1, swing))
      const a = sin(TAU * (u + .15)); shift(p, k, .186, .262 + .018 * abs(a), -.112 * a, w)
    }
    const step = cos(2 * TAU * (ph - .06))
    p[I.hy] += w * (-.0135 - .0058 * step); p[I.hrz] += w * .050 * sin(TAU * (ph + .02)); p[I.hry] += w * .10 * sin(TAU * ph)
    p[I.srx] += .055 * w; p[I.srz] -= w * .055 * sin(TAU * (ph + .02)); p[I.sry] -= w * .15 * sin(TAU * ph); p[I.nry] += w * .04 * sin(TAU * ph) - .22 * p[I.yaw]
    p[I.nrx] += w * (-.03 + .022 * step); p[I.tailX] += w * .32 * sin(TAU * ph + 1); p[I.tailY] += .18 * w
    // 출발 직전에는 가는 쪽 반대로 살짝 실렸다가 나아갑니다.
    p[I.srz] += dir * .06 * sin(PI * clamp(t / .22, 0, 1)); if (s.halt !== undefined) p[I.srx] -= .05 * sin(PI * clamp((t - s.halt) / .34, 0, 1))
  }},
  sit: {fn(p, t, s) {const w = smooth(0, .55, t); sitting(p, w, s); p[I.srx] += .16 * sin(PI * clamp(t / .6, 0, 1)); p[I.nrx] += .08 * sin(PI * clamp((t - .35) / .5, 0, 1))}},
  sleep: {fn(p, t, s) {
    sitting(p, smooth(0, .6, t), s)
    const nod = smooth(.7, 1.9, t), jerk = sin(PI * clamp((t - 1.0) / .5, 0, 1)) * .10
    p[I.eye] = 1 - smooth(.5, 1.5, t) * .97; p[I.nrx] += .30 * nod - jerk + .035 * sin(s.breath) * nod; p[I.nrz] += .14 * nod; p[I.srx] += .07 * nod + .02 * sin(s.breath) * nod
    p[I.earL] -= .30 * nod; p[I.earR] -= .30 * nod; p[I.tailX] *= 1 - .75 * nod
  }},
  wake: {sec: 1.5, fn(p, t, s) {
    sitting(p, 1 - smooth(.75, 1.35, t), s); const w = beat(t, .14, .34, .34, .5)
    for (const k of [1, -1]) shift(p, k, .300, .560, .035, max(0, w)); p[I.nrx] -= .20 * w; p[I.srx] -= .13 * w; p[I.eye] = smooth(.25, .7, t); p[I.open] = max(0, w) * .8; p[I.up] += .006 * max(0, w)
  }},
  surprise: {sec: .62, fn(p, t) {
    const dip = sin(PI * clamp(t / .13, 0, 1)), pop = sin(PI * clamp((t - .11) / .30, 0, 1)), land = sin(PI * clamp((t - .41) / .20, 0, 1))
    p[I.squash] += -.10 * dip + .07 * pop - .055 * land; p[I.hy] -= .028 * dip + .018 * land; p[I.up] += .052 * pop
    p[I.earL] += .35 * pop; p[I.earR] += .35 * pop; p[I.nrx] -= .10 * pop; p[I.open] = pop * .7; p[I.tailY] += .5 * pop
    for (const k of [1, -1]) shift(p, k, .285, .400, .055, pop)
  }},
  wave: {sec: 1.75, fn(p, t) {
    const w = beat(t, .13, .30, .80, .42), m = sin(TAU * 1.95 * (t - .36)) * smooth(.30, .5, t) * (1 - smooth(1.2, 1.45, t))
    shift(p, 1, .334 + .036 * m, .628 - .012 * abs(m), .085, w); p[I.cl] += .62 * w
    p[I.nrz] += .13 * w; p[I.srz] -= .055 * w; p[I.hrz] -= .03 * w; p[I.hx] -= .010 * w; p[I.sry] += .05 * m * w; p[I.happy] = smooth(.28, .40, t) * (1 - smooth(1.25, 1.4, t)); p[I.open] = max(0, w) * .75; p[I.earL] += .12 * w; p[I.earR] += .12 * w; p[I.tailX] += .4 * m * w
  }},
  drag: {fn(p, t, s) {
    const w = smooth(0, .16, t), kick = sin(t * 9.5)
    p[I.hy] += .004 * w; p[I.srx] -= .06 * w; p[I.nrx] += .10 * w; p[I.eye] = 1; p[I.open] = .45 * w; p[I.earL] += .28 * w; p[I.earR] += .28 * w
    for (const k of [1, -1]) {shift(p, k, .285, .425 + .012 * sin(t * 7 + k), .06, w); foot(p, k, k * .012 * w, -.006 * w, (.030 * kick * k + .012) * w, .42 * w)}
    p[I.hrz] += s.lean * .30 * w; p[I.srz] += s.lean * .20 * w; p[I.nrz] -= s.lean * .16 * w; p[I.tailY] -= .30 * w
  }},
  land: {sec: .55, fn(p, t) {
    const e = exp(-7.5 * t), q = cos(t * 19) * e; p[I.squash] -= .115 * q; p[I.hy] -= .036 * max(0, q); p[I.srx] += .11 * e; p[I.nrx] += .06 * q
    for (const k of [1, -1]) shift(p, k, .285, .330, .07, e); p[I.earL] -= .4 * e; p[I.earR] -= .4 * e
  }},
  listen: {fn(p, t, s) {const w = smooth(0, .35, t); p[I.nrz] += .10 * w; p[I.nrx] += .035 * w + .012 * sin(t * 2.1) * w; p[I.srx] += .045 * w; p[I.earL] += .26 * w; p[I.earR] += .16 * w; p[I.sry] += .06 * w; p[I.tailX] *= .7}},
  search: {fn(p, t) {
    const w = smooth(0, .22, t), i = t * 3.1; p[I.nrx] += .19 * w; p[I.srx] += .035 * w; p[I.pad] = w * (.5 + .5 * cos(i * TAU)); p[I.pp] = w * max(0, sin(i * TAU)) ** 3
    shift(p, -1, .078, .325, .172, w); shift(p, 1, .200, .305, .118, w); p[I.nry] += .06 * sin(i * PI) * w
  }},
  think: {fn(p, t) {
    const w = smooth(0, .40, t), side = smooth(4.6, 5.3, t % 10) * (1 - smooth(9.3, 10, t % 10)), a = 1 - side
    // 볼에 손을 대고 갸웃합니다. 5초쯤 뒤에는 반대쪽으로 바꿉니다.
    for (const [k, v] of [[1, a], [-1, side]]) {shift(p, k, .172, .548, .176, w * v); shift(p, -k, .095, .345, .158, w * v)}
    p[I.nrz] += w * .15 * (side - a) * -1; p[I.nry] += w * .13 * (a - side); p[I.nrx] -= .055 * w + .018 * sin(t * 1.6) * w; p[I.srz] += w * .035 * (a - side); p[I.hx] += w * .008 * (side - a)
    const run = (t * 1.35) % 4; for (let i = 0; i < 4; i++) {const d = min(abs(run - i), 4 - abs(run - i)); glow(p, w * smooth(1, 0, d), i)}
    p[I.tailX] += .18 * sin(t * 1.6) * w; p[I.earL] += .10 * w * a; p[I.earR] += .10 * w * side
  }},
  explain: {fn(p, t) {
    const w = smooth(0, .35, t), a = .5 + .5 * sin(t * 2.3), b = .5 + .5 * sin(t * 2.3 + 2.1), talk = max(0, sin(t * 11.5)) * (.45 + .55 * abs(sin(t * 2.9)))
    shift(p, 1, .232 + .035 * a, .372 + .042 * a, .150, w); shift(p, -1, .215 + .025 * b, .318 + .030 * b, .135, w * .9)
    p[I.nrx] += w * (.02 + .045 * sin(t * 2.3 + .6)); p[I.nry] += .08 * sin(t * 1.15) * w; p[I.nrz] += .04 * sin(t * 1.7) * w; p[I.sry] += .05 * sin(t * 1.15 - .3) * w; p[I.open] = talk * .62 * w; p[I.earL] += .08 * w; p[I.earR] += .08 * w
  }},
  happy: {sec: 1.35, fn(p, t) {
    const h = t < .75 ? t : t - .62, u = clamp((h - .12) / .42, 0, 1), air = sin(PI * u), dip = sin(PI * clamp(h / .14, 0, 1)) + .7 * sin(PI * clamp((h - .54) / .18, 0, 1)), w = smooth(.05, .2, t) * (1 - smooth(1.05, 1.35, t))
    p[I.up] += .060 * air * (t < .75 ? 1 : .6); p[I.hy] -= .026 * dip; p[I.squash] += .045 * air - .06 * dip; for (const k of [1, -1]) shift(p, k, .300, .520 + .02 * air, .065, w)
    p[I.cl] += .3 * w; p[I.cr] += .3 * w; p[I.happy] = smooth(.10, .2, t) * (1 - smooth(1.1, 1.22, t)); p[I.open] = w; p[I.tailY] += .35 * w; for (let i = 0; i < 4; i++) glow(p, w * .8, i)
  }},
  sad: {sec: 1.9, fn(p, t) {
    const w = beat(t, .10, .30, .95, .5, .04), shrug = sin(PI * clamp((t - .2) / .7, 0, 1)); p[I.sad] = clamp(w * 1.4, 0, 1); p[I.earL] -= .40 * w; p[I.earR] -= .40 * w; p[I.nrx] += .11 * w; p[I.nrz] += .10 * w
    p[I.cl] += .30 * shrug; p[I.cr] += .30 * shrug; for (const k of [1, -1]) shift(p, k, .262, .335 + .02 * shrug, .135, w); p[I.tailY] -= .4 * w; p[I.eye] = 1 - .22 * w
  }},
  jump: {sec: 1.05, fn(p, t) {
    const dip = smooth(0, .17, t) * (1 - smooth(.17, .25, t)), u = clamp((t - .21) / .46, 0, 1), air = 4 * u * (1 - u), land = t > .67 ? exp(-9 * (t - .67)) * cos((t - .67) * 20) : 0
    p[I.up] += .185 * air; p[I.hy] -= .050 * dip + .034 * max(0, land); p[I.squash] += .075 * smooth(.19, .26, t) * (1 - smooth(.30, .5, t)) - .08 * dip - .085 * land
    for (const k of [1, -1]) {shift(p, k, .262, .300, -.10, dip); shift(p, k, .315, .505, .05, air ** .6); const o = k > 0 ? I.flx : I.frx; p[o + 1] += .034 * air; p[o + 2] -= .018 * air; p[o + 3] += .5 * air}
    p[I.srx] += .15 * dip + .08 * max(0, land); p[I.nrx] -= .10 * air; p[I.happy] = air > .15 ? 1 : 0; p[I.open] = air; p[I.tailY] += .6 * (u < .5 ? -air : air)
  }},
  dance: {sec: 4.2, fn(p, t) {
    const w = smooth(0, .25, t) * (1 - smooth(3.8, 4.2, t)), b = t * 2.05, s1 = sin(PI * b), hit = abs(cos(PI * b)) ** 3
    p[I.hx] += .026 * s1 * w; p[I.hy] -= (.006 + .018 * hit) * w; p[I.hrz] += .115 * s1 * w; p[I.srz] -= .165 * s1 * w; p[I.nrz] += .12 * s1 * w; p[I.sry] += .16 * s1 * w; p[I.nrx] += .06 * hit * w
    const two = floorHalf(b); for (const k of [1, -1]) {const v = .5 + .5 * s1 * k; two ? shift(p, k, .292, .330 + .215 * v, .10, w) : shift(p, k, .135 + .07 * v, .330 + .05 * v, .165, w); const o = k > 0 ? I.flx : I.frx; p[o + 1] += .024 * max(0, -s1 * k) ** 2 * w; p[o + 3] += .32 * max(0, -s1 * k) ** 2 * w}
    p[I.happy] = smooth(.3, .45, t) * (1 - smooth(3.75, 3.95, t)); p[I.open] = .55 * w; p[I.tailX] -= .55 * s1 * w; glow(p, w * hit, Math.floor(b) % 4); p[I.pad] = max(p[I.pad], .7 * hit * w)
  }},
  play: {sec: 3.4, fn(p, t) {
    const w = smooth(0, .28, t) * (1 - smooth(3.0, 3.4, t)), b = t * 4.4, i = Math.floor(b), on = sin(PI * (b % 1)), key = [0, 2, 3, 1, 2, 0, 1, 3, 2, 1, 3, 0, 2, 3, 1, 0][i % 16], off = [[0, .0295], [-.0295, 0], [.0295, 0], [0, -.0295]][key], turn = i % 2
    // 눌리는 순간에만 버튼이 들어가고 빛납니다.
    shift(p, 1, .118 + off[0] * .45, .287 + off[1] * .45, .172 - (turn ? .014 * on : 0), w); shift(p, -1, .116, .287 + .008 * sin(b), .172 - (turn ? 0 : .014 * on), w)
    if (turn) {p[I.p0 + key] = on * w; glow(p, on * w, key)} else {p[I.pp] = on * w; p[I.pad] = on * w}
    p[I.nrx] += .23 * w; p[I.srx] += .05 * w; p[I.nrz] += .07 * sin(b * .7) * w; p[I.srz] += .05 * sin(b * .7) * w; p[I.earL] += .2 * w; p[I.earR] += .2 * w
    if (t > 2.75) {const v = smooth(2.75, 2.9, t) * (1 - smooth(3.2, 3.4, t)); p[I.happy] = v > .5 ? 1 : 0; p[I.nrx] -= .25 * v; p[I.open] = v}
  }},
  dizzy: {sec: 1.7, fn(p, t) {const w = smooth(0, .18, t) * (1 - smooth(1.1, 1.7, t)), a = t * 8.2; p[I.nrz] += .20 * cos(a) * w; p[I.nrx] += .15 * sin(a) * w; p[I.srz] += .08 * cos(a - .7) * w; p[I.hx] += .014 * cos(a - 1) * w; p[I.eye] = 1 - .62 * w; p[I.sad] = w; p[I.earL] -= .3 * w; p[I.earR] -= .3 * w; for (const k of [1, -1]) shift(p, k, .290, .345 + .02 * sin(a + k), .05, w)}},
  tapped: {sec: .7, fn(p, t, s) {const i = s.key ?? 0, w = sin(PI * clamp(t / .28, 0, 1)), g = 1 - smooth(.2, .7, t); if (i > 3) {p[I.pp] = w; p[I.pad] = g} else {p[I.p0 + i] = w; glow(p, g, i)} p[I.squash] -= .03 * w; p[I.nrx] += .14 * sin(PI * clamp(t / .6, 0, 1)); p[I.earL] += .2 * w; p[I.earR] += .2 * w}},
}
const floorHalf = b => Math.floor(b / 4) % 2
export const PRIORITY = {drag: 7, land: 6, jump: 5, dance: 5, play: 5, wave: 4, sad: 5, dizzy: 5, happy: 4, wake: 4, think: 3, explain: 3, search: 3, listen: 2, surprise: 2, tapped: 2, sit: 1, sleep: 1, walk: 1, glance: 0, earflick: 0, tailcurl: 0, idle: 0}

/** 스프링은 1/120초로 나눠 계산해 초당 장면 수가 달라도 같은 모양으로 흔들립니다. */
class Spring {
  constructor(k, d) {this.k = k; this.d = d; this.x = 0; this.v = 0}
  step(to, dt, push = 0) {this.v += (this.k * (to - this.x) - this.d * this.v + push) * dt; this.x += this.v * dt; return this.x}
}

export class Motion {
  constructor(random = Math.random) {
    this.random = random; this.s = {breath: 0, sway: 0, tail: 0, phase: 0, dir: 1, lean: 0, seed: .3}
    this.name = 'idle'; this.t = 0; this.pose = new Float64Array(N); this.goal = new Float64Array(N); this.off = new Float64Array(N); this.vel = new Float64Array(N); this.age = 9
    this.tail = Array.from({length: 5}, (_, i) => [new Spring(150 - i * 19, 11 - i * 1.1), new Spring(150 - i * 19, 11 - i * 1.1)])
    this.ear = [new Spring(420, 19), new Spring(420, 19)]; this.gaze = [new Spring(210, 27), new Spring(210, 27)]; this.head = [new Spring(52, 13), new Spring(52, 13)]; this.look = [0, 0]
    this.blinkIn = 2; this.blink = 0; this.fidgetIn = 9; this.speed = 0; this.vx = 0; this.lastVx = 0; this.still = false; this.breathRate = TAU / 3.7
    stand(this.pose, this.s); this.prev = Float64Array.from(this.pose)
  }
  /** 다음 동작을 시작합니다. 지금 자세와 속도를 이어받으므로 되감기지 않습니다. */
  play(name, extra = {}) {
    if (!ACTIONS[name]) return false
    const was = Float64Array.from(this.pose), v = this.vel
    this.name = name; this.t = 0; delete this.s.halt; Object.assign(this.s, extra, {seed: this.random()}); if (name === 'walk') this.s.phase = this.s.dir > 0 ? .30 : .80
    this.goalPose(this.goal); for (let i = 0; i < N; i++) {this.off[i] = was[i] - this.goal[i]; this.offV ??= new Float64Array(N); this.offV[i] = v[i]} this.age = 0
    return true
  }
  /** 우선순위가 더 높은 동작이 진행 중이면 받지 않습니다. */
  request(name, extra) {const sec = ACTIONS[this.name].sec; if (PRIORITY[name] < PRIORITY[this.name] && (sec === undefined || this.t < sec)) return false; return this.play(name, extra)}
  halt() {if (this.name === 'walk' && this.s.halt === undefined) this.s.halt = this.t}
  goalPose(p) {stand(p, this.s); ACTIONS[this.name].fn(p, this.t, this.s)}
  /** px/초 대신 키 단위 속도를 받습니다. 걷기는 실제 이동량으로만 위상을 진행합니다. */
  advance(dt, moved = 0) {
    dt = min(dt, .1); const s = this.s
    if (this.still) return this.pose
    s.breath += dt * this.breathRate; if (sin(s.breath) < -.999) this.breathRate = TAU / (3.2 + this.random())
    s.sway += dt * .62; s.tail += dt * 1.75; this.t += dt; this.age += dt
    if (this.name === 'walk') s.phase = (s.phase + abs(moved) / (2 * .064 / .60)) % 1
    const a = ACTIONS[this.name]
    if ((a.sec !== undefined && this.t >= a.sec) || (s.halt !== undefined && this.t - s.halt > .42)) {const after = this.name === 'drag' ? 'land' : 'idle'; this.play(this.queue || after); this.queue = null}
    this.goalPose(this.goal)
    // 이전 자세와의 차이를 임계 감쇠로 0까지 줄입니다.
    const w = 13, e = exp(-w * this.age)
    for (let i = 0; i < N; i++) {
      const c = clamp((this.offV?.[i] || 0) * .5 + w * this.off[i], -9, 9), now = this.goal[i] + (this.age < 1.2 ? (this.off[i] + c * this.age) * e : 0)
      this.vel[i] = clamp((now - this.pose[i]) / max(dt, 1e-3), -6, 6); this.pose[i] = now
    }
    this.follow(dt, moved / max(dt, 1e-3)); return this.pose
  }
  follow(dt, vx) {
    const p = this.pose, n = max(1, Math.ceil(dt * 120)), h = dt / n, ax = clamp((vx - this.lastVx) / max(dt, 1e-3), -14, 14); this.lastVx = vx
    const swing = this.vel[I.hry] + this.vel[I.yaw] + this.vel[I.sry], nod = this.vel[I.nrx] + this.vel[I.nrz] * .5
    for (let q = 0; q < n; q++) {
      this.tail.forEach(([x, y], i) => {const lag = .55 * i; x.step(p[I.tailX] * (.45 + .20 * i) + .10 * sin(this.s.tail - lag) + (i ? (this.tail[i - 1][0].x - x.x) * .25 : 0), h, -swing * (5 + 2 * i) - ax * (.5 + .35 * i) - vx * 2.2); y.step(p[I.tailY] * .5 + p[I.tailC] * .5 * i / 2, h, -this.vel[I.up] * 9 - this.vel[I.hy] * 14)})
      this.ear[0].step(p[I.earL], h, -nod * 26 - this.vel[I.up] * 60 - ax * 3); this.ear[1].step(p[I.earR], h, -nod * 26 - this.vel[I.up] * 60 + ax * 3)
      for (let k = 0; k < 2; k++) {this.gaze[k].step(this.look[k], h); this.head[k].step(this.look[k], h)}
    }
    this.blinkIn -= dt; if (this.blinkIn <= 0) {this.blink = .17; this.blinkIn = this.random() < .18 ? .26 : 2 + this.random() * 4} this.blink = max(0, this.blink - dt)
    this.lid = this.blink ? 1 - sin(PI * this.blink / .17) : 1
  }
}
export {I}

/** 두 마디 역기구학: 어깨(엉덩이)에서 목표까지 위·아래 마디의 방향을 구합니다. */
export function reach(root, to, l1, l2, pole) {
  let d = [to[0] - root[0], to[1] - root[1], to[2] - root[2]]; const len = Math.hypot(...d), L = clamp(len, abs(l1 - l2) + 1e-4, (l1 + l2) * .9995); d = d.map(v => v / (len || 1))
  const a = Math.acos(clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)), dot = pole[0] * d[0] + pole[1] * d[1] + pole[2] * d[2]
  let n = pole.map((v, i) => v - d[i] * dot); const m = Math.hypot(...n) || 1; n = n.map(v => v / m)
  const up = d.map((v, i) => v * cos(a) + n[i] * sin(a)), mid = root.map((v, i) => v + up[i] * l1), end = root.map((v, i) => v + d[i] * L)
  return {up, low: end.map((v, i) => (v - mid[i]) / l2), short: max(0, len - L)}
}
