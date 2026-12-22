"""게임패드 고양이의 치수, 표면, 무늬. 단위는 키 1.0, x=캐릭터 왼쪽, f=정면, z=위."""
import numpy as np

SHOULDER = (.125, .0, .468)
ARM = np.array([np.cos(np.pi / 6), 0, -np.sin(np.pi / 6)])
ELBOW, WRIST, PALM = .120, .225, .268
HIP, KNEE, ANKLE = (.086, .0, .235), (.088, .004, .137), (.090, .0, .062)
EYE, NOSE, MOUTH = (.110, .715), (.0, .678), (.0, .640)
PAD, KEYS, KEY_GAP = (-.064, .326), (.064, .326), .0290


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def ball(p, c, r, n=2.0):
    r = np.asarray(r, float)
    q = np.abs((p - np.asarray(c)) / r)
    return ((q ** n).sum(-1) ** (1 / n) - 1) * r.min()


def cone(p, a, b, ra, rb, flat=1.0):
    a, b = np.asarray(a, float), np.asarray(b, float)
    ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    d = p - (a + t[..., None] * ab)
    d = d * np.array([1, 1 / flat, 1])
    return (np.linalg.norm(d, axis=-1) - (ra + (rb - ra) * t)) * min(1, flat)


def mirror(p):
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    return q


def tri(p, pts, f0, r, thick):
    """둥근 삼각판. 귀 바깥과 안쪽 홈이 같은 식을 씁니다."""
    q = p[..., [0, 2]]
    d, inside = np.full(q.shape[:-1], 9.), np.ones(q.shape[:-1], bool)
    for i in range(3):
        a, b = np.array(pts[i]), np.array(pts[(i + 1) % 3])
        e = b - a
        t = np.clip(((q - a) @ e) / (e @ e), 0, 1)
        d = np.minimum(d, np.linalg.norm(q - a - t[..., None] * e, axis=-1))
        inside &= e[0] * (q[..., 1] - a[1]) - e[1] * (q[..., 0] - a[0]) >= 0
    d = np.where(inside, 0, d)
    lean = f0 - .10 * (p[..., 2] - .86)
    return np.sqrt(d ** 2 + ((p[..., 1] - lean) * r / thick) ** 2) - r


def ears(m):
    return tri(m, [(.085, .850), (.205, .790), (.192, .955)], -.010, .034, .034)


def hollow(m):
    return tri(m, [(.128, .872), (.196, .838), (.188, .932)], .030, .015, .019)


def head(p):
    m = mirror(p)
    d = smin(ball(p, (0, 0, .735), (.243, .205, .200), 2.35), ball(p, (0, .012, .665), (.240, .200, .140), 2.25), .06)
    d = smin(d, ball(p, (0, .165, .640), (.085, .060, .050)), .05)
    ear = -smin(-ears(m), hollow(m), .012)
    return smin(d, ear, .026)


def torso(p):
    d = cone(p, (0, 0, .425), (0, .004, .290), .118, .150, .86)
    return smin(d, ball(p, (0, 0, .485), (.066, .066, .070)), .05)


def arm(p):
    m, s = mirror(p), np.array(SHOULDER)
    d = cone(m, s, s + ARM * WRIST, .047, .043)
    d = smin(d, ball(m, s + ARM * PALM, (.053, .050, .050)), .024)
    return smin(d, ball(m, s + ARM * (PALM - .010) + np.array([-.004, .046, .012]), (.021, .024, .021)), .018)


def leg(p):
    m = mirror(p)
    d = smin(cone(m, HIP, KNEE, .070, .061), cone(m, KNEE, ANKLE, .061, .058), .02)
    d = smin(d, ball(m, (.091, .022, .045), (.067, .086, .049), 2.3), .022)
    for x in (-.026, .026):
        groove = cone(m, (.091 + x, .092, .030), (.091 + x, .118, .072), .004, .004)
        d = -smin(-d, groove, .012)
    return d


def parts(p):
    return {'head': head(p), 'torso': torso(p), 'arm': arm(p), 'leg': leg(p)}


def body(p):
    d = parts(p)
    # 머리와 몸은 얕게만 이어 짧은 목 경계를 남깁니다.
    s = smin(smin(d['torso'], d['arm'], .036), d['leg'], .034)
    s = smin(s, d['head'], .012)
    return np.maximum(s, -p[..., 2] + .0015)


def front(x, z, fn=body):
    """정면에서 본 (x, z)의 표면 위치와 법선."""
    f = np.linspace(.32, -.02, 1400)
    p = np.stack([np.full_like(f, x), f, np.full_like(f, z)], -1)
    hit = np.argmax(fn(p) < 0)
    q, e = p[hit], 1e-3
    g = np.array([fn((q + d)[None])[0] - fn((q - d)[None])[0] for d in np.eye(3) * e])
    return q, g / np.linalg.norm(g)


def step(d, w):
    t = np.clip(.5 - d / (2 * w), 0, 1)
    return t * t * (3 - 2 * t)


def paint(p, w=.0016):
    """무늬는 부피로 정의해 UV 이음매와 관계없이 경계가 맞습니다. 반환값은 선형이 아닌 sRGB."""
    navy, white = np.array([.196, .247, .353]), np.array([.966, .970, .976])
    inner, blush = np.array([.690, .765, .850]), np.array([.985, .640, .620])
    x, f, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]
    d = parts(p)
    col = np.broadcast_to(navy, p.shape).copy()

    def lay(mask, c):
        col[...] = col * (1 - mask[..., None]) + c * mask[..., None]
    is_head = d['head'] < np.minimum(np.minimum(d['torso'], d['arm']), d['leg'])
    q = np.sqrt((x / .197) ** 2 + (np.where(z > .632, (z - .632) / .092, (z - .632) / .098)) ** 2) - 1
    lobe = q * .092
    blaze = np.maximum(x - np.clip((.832 - z) * .62, 0, .115) ** 1.0, z - .822)
    blaze = np.where(z > .60, blaze, 1)
    face = smin(lobe, blaze, .022)
    lay(step(face, w) * is_head * (f > .02), white)
    cheek = np.sqrt(((x - .148) / .040) ** 2 + ((z - .640) / .028) ** 2)
    lay(np.clip(1 - cheek, 0, 1) ** 1.2 * .72 * is_head * (f > .05), blush)
    lay(step(tri(mirror(p), [(.128, .872), (.196, .838), (.188, .932)], .030, .017, .034), w) * is_head * (f > -.006), inner)
    zz = z - .345
    egg = (np.sqrt((x / (.112 - .16 * zz)) ** 2 + (zz / .152) ** 2) - 1) * .112
    lay(step(egg, w) * (~is_head) * (f > .03) * (d['torso'] < np.minimum(d['arm'], d['leg']) + .02), white)
    along = (mirror(p) - np.array(SHOULDER)) @ ARM
    lay(step(.205 - along, w) * (~is_head) * (d['arm'] < np.minimum(d['torso'], d['leg'])), white)
    lay(step(z - .078, w) * (d['leg'] < d['torso']) * (~is_head), white)
    # 앉으면 보이는 발바닥 젤리
    sole = (z < .012) * (~is_head)
    lay(step(np.sqrt(((x - .091) / .030) ** 2 + ((f - .012) / .026) ** 2) * .026 - .026, w) * sole, blush * .98)
    for dx, df in ((-.032, .060), (0, .070), (.032, .060)):
        lay(step(np.hypot(x - .091 - dx, f - df) - .0125, w) * sole, blush * .98)
    return np.clip(col, 0, 1)


BONES = {
    'Hips': (None, (0, 0, .250)), 'Spine': ('Hips', (0, 0, .300)), 'Spine1': ('Spine', (0, 0, .365)),
    'Spine2': ('Spine1', (0, 0, .430)), 'Neck': ('Spine2', (0, 0, .505)), 'Head': ('Neck', (0, 0, .545)),
}


def bones():
    b, s = dict(BONES), np.array(SHOULDER)
    for side, k in (('Left', 1), ('Right', -1)):
        m = np.array([k, 1, 1])
        b[side + 'Shoulder'] = ('Spine2', tuple(np.array((.050, 0, .470)) * m))
        b[side + 'Arm'] = (side + 'Shoulder', tuple(s * m))
        b[side + 'ForeArm'] = (side + 'Arm', tuple((s + ARM * ELBOW) * m))
        b[side + 'Hand'] = (side + 'ForeArm', tuple((s + ARM * WRIST) * m))
        b[side + 'UpLeg'] = ('Hips', tuple(np.array(HIP) * m))
        b[side + 'Leg'] = (side + 'UpLeg', tuple(np.array(KNEE) * m))
        b[side + 'Foot'] = (side + 'Leg', tuple(np.array(ANKLE) * m))
        b[side + 'ToeBase'] = (side + 'Foot', tuple(np.array((.091, .060, .020)) * m))
        b[side + 'Ear1'] = ('Head', tuple(np.array((.160, -.010, .868)) * m))
        b[side + 'Ear2'] = (side + 'Ear1', tuple(np.array((.180, -.012, .925)) * m))
    for i, q in enumerate(tail_points()[::3]):
        if i < 5:
            b[f'Tail{i + 1}'] = (f'Tail{i}' if i else 'Hips', tuple(q))
    return b


def tail_points():
    """엉덩이에서 뒤로 나와 왼쪽으로 말려 정면에서도 보이는 16개 점."""
    t = np.linspace(0, 1, 16)
    c = np.array([[0, -.110, .225], [.020, -.250, .150], [.165, -.270, .110], [.300, -.215, .150], [.335, -.190, .275]])
    from math import comb
    return sum(comb(4, i) * (t ** i * (1 - t) ** (4 - i))[:, None] * c[i] for i in range(5))


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def weights(p):
    """관절 주변의 폭을 직접 정한 피부 가중치. 자동 리깅 결과의 겨드랑이와 목 번짐을 피합니다."""
    names = list(bones())
    w = {n: np.zeros(len(p)) for n in names}
    d, x, z = parts(p), p[:, 0], p[:, 2]
    trunk = np.minimum(np.minimum(d['torso'], d['arm']), d['leg'])
    is_head = smooth(-.010, .010, trunk - d['head']) * smooth(.500, .530, z)
    left = 1 - is_head
    levels = [('Hips', .250), ('Spine', .318), ('Spine1', .382), ('Spine2', .445), ('Neck', .515)]
    spine = {}
    for i, (n, c) in enumerate(levels):
        lo = 1 if i == 0 else smooth(levels[i - 1][1], c, z)
        hi = 1 if i == len(levels) - 1 else 1 - smooth(c, levels[i + 1][1], z)
        spine[n] = lo * hi
    along = (mirror(p) - np.array(SHOULDER)) @ ARM
    s = np.array(SHOULDER)
    off = np.linalg.norm(mirror(p) - (s + np.clip(along, 0, .3)[:, None] * ARM), axis=1)
    in_arm = smooth(-.040, .045, along) * (1 - smooth(.066, .100, off)) * smooth(-.034, .022, d['torso'] - d['arm'])
    in_leg = (1 - smooth(.180, .262, z)) * smooth(.004, .046, np.abs(x)) * (d['arm'] > .01) * smooth(-.040, .012, d['torso'] - d['leg'])
    low = 1 - smooth(.160, .185, z)
    in_leg = np.maximum(in_leg, low) * (1 - in_arm)
    core = (1 - in_arm) * (1 - in_leg)
    for n, v in spine.items():
        w[n] += left * core * v
    ear = smooth(.868, .905, z + .45 * (np.abs(x) - .150)) * smooth(.085, .115, np.abs(x))
    tip = smooth(.905, .950, z)
    w['Head'] += is_head * (1 - ear)
    for side, k in (('Left', 1), ('Right', -1)):
        on = (x * k >= 0).astype(float)
        fore, hand = smooth(ELBOW - .032, ELBOW + .032, along), smooth(WRIST - .022, WRIST + .022, along)
        a = left * in_arm * on
        w[side + 'Arm'] += a * (1 - fore)
        w[side + 'ForeArm'] += a * fore * (1 - hand)
        w[side + 'Hand'] += a * fore * hand
        shin, foot = 1 - smooth(KNEE[2] - .030, KNEE[2] + .030, z), 1 - smooth(ANKLE[2] - .010, ANKLE[2] + .022, z)
        toe = smooth(.045, .080, p[:, 1])
        g = left * in_leg * on
        w[side + 'UpLeg'] += g * (1 - shin)
        w[side + 'Leg'] += g * shin * (1 - foot)
        w[side + 'Foot'] += g * shin * foot * (1 - toe)
        w[side + 'ToeBase'] += g * shin * foot * toe
        w[side + 'Ear1'] += is_head * ear * on * (1 - tip)
        w[side + 'Ear2'] += is_head * ear * on * tip
    m = np.stack([w[n] for n in names], 1)
    keep = np.argsort(m, 1)[:, :-4]
    np.put_along_axis(m, keep, 0, 1)
    return names, m / m.sum(1, keepdims=True)
