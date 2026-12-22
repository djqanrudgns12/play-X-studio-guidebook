"""트리포에서 받은 몸통을 다듬고 무늬를 굽습니다. (numpy, scipy, pillow, trimesh)
python body.py clean <원본.glb> <high.npz>
python body.py paint <high.npz> <low.npz> <ao.npy> <out 폴더>
python body.py home <집 렌더 폴더> <out 폴더>"""
import io, os, sys
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shape

TEX = 2048
NAVY, WHITE = np.array([.205, .272, .400]), np.array([.972, .975, .982])
INNER, BLUSH, SOLE = np.array([.720, .800, .890]), np.array([.990, .610, .600]), np.array([.975, .640, .640])


def neighbours(F, n):
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    e = np.concatenate([e, e[:, ::-1]])
    a = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)).tocsr()
    a.data[:] = 1
    return diags(1 / np.maximum(np.asarray(a.sum(1)).ravel(), 1)) @ a


def normals(V, F):
    t = V[F]
    f = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    n = np.zeros_like(V)
    for i in range(3): np.add.at(n, F[:, i], f)
    if np.einsum('ij,ij->i', t[:, 0], np.cross(t[:, 1], t[:, 2])).sum() < 0: n = -n  # 부피가 음수면 감긴 방향이 반대입니다.
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


def clean(src, out):
    import trimesh
    m = trimesh.load(src, process=False, force='mesh')
    V0, F, uv = np.array(m.vertices), np.array(m.faces), np.array(m.visual.uv)
    img = np.asarray(m.visual.material.baseColorTexture.convert('RGB'), float) / 255
    h, w = img.shape[:2]
    col = img[np.clip((1 - uv[:, 1]) * h, 0, h - 1).astype(int), np.clip(uv[:, 0] * w, 0, w - 1).astype(int)]
    V0 = V0 - (V0.min(0) + V0.max(0)) / 2 * [1, 0, 1]
    V0[:, 1] -= V0[:, 1].min()
    # glTF: y가 위. 트리포는 z 또는 x가 정면이라 주둥이 방향으로 찾습니다. 결과는 (x=캐릭터 왼쪽, f=정면, z=위).
    snout = V0[(V0[:, 1] > .60) & (V0[:, 1] < .70)]
    white = col.sum(1) > 1.8
    face = V0[(V0[:, 1] > .60) & (V0[:, 1] < .70) & white].mean(0) - snout.mean(0)
    if abs(face[0]) > abs(face[2]): s = np.sign(face[0]); V = np.stack([-s * V0[:, 2], s * V0[:, 0], V0[:, 1]], 1)
    else: s = np.sign(face[2]); V = np.stack([s * V0[:, 0], s * V0[:, 2], V0[:, 1]], 1)
    # UV 이음매에서 갈라진 꼭짓점을 합칩니다.
    key, first, inv = np.unique(np.round(V, 6), axis=0, return_index=True, return_inverse=True)
    inv = inv.ravel(); n = len(key)
    cnt = np.bincount(inv, minlength=n)[:, None]
    C = np.zeros((n, 3)); np.add.at(C, inv, col); C /= cnt
    V, F = V[first], inv[F]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 2] != F[:, 0])]
    A = neighbours(F, n)
    for _ in range(12):
        V = V + .50 * (A @ V - V); V = V - .52 * (A @ V - V)
    # 원본에 새겨진 입 홈은 지우고, 표정 부품이 놓일 매끈한 주둥이로 만듭니다.
    m_ = shape.smooth(.135, .080, np.abs(V[:, 0])) * shape.smooth(.560, .600, V[:, 2]) * shape.smooth(.735, .690, V[:, 2]) * (V[:, 1] > .08)
    for _ in range(700): V = V + (.6 * m_)[:, None] * (A @ V - V)
    # 볼록함이 줄어든 만큼 주둥이를 다시 살짝 부풀립니다.
    q = np.sqrt((V[:, 0] / .085) ** 2 + ((V[:, 2] - .648) / .055) ** 2)
    V[:, 1] += .010 * np.exp(-1.4 * q ** 2) * (V[:, 1] > .08)
    lum = C.mean(1)
    ear = (V[:, 2] > .80) & (lum > .5) & (np.abs(V[:, 0]) > .085)
    w_ = (lum > .62).astype(float) * ~ear
    for _ in range(26): w_ = w_ + .7 * (A @ w_ - w_)
    e_ = ear.astype(float)
    for _ in range(18): e_ = e_ + .7 * (A @ e_ - e_)
    np.savez(out, V=V, F=F, white=w_, ear=e_)
    print('정리', n, len(F), V.min(0).round(3), V.max(0).round(3), '흰색 비율', (w_ > .5).mean().round(3))


def raster(low):
    """UV 삼각형마다 원래 위치와 법선을 보간합니다."""
    P, F, UV = low['V'], low['F'], low['UV'] * TEX - .5
    pos, at = [], []
    for t, a in zip(F, UV):
        p = P[t]
        x0, y0 = np.maximum(np.floor(a.min(0)).astype(int) - 1, 0)
        x1, y1 = np.minimum(np.ceil(a.max(0)).astype(int) + 2, TEX)
        e1, e2 = a[1] - a[0], a[2] - a[0]
        det = e1[0] * e2[1] - e1[1] * e2[0]
        if abs(det) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
        r0, r1 = X - a[0, 0], Y - a[0, 1]
        u, v = (r0 * e2[1] - r1 * e2[0]) / det, (e1[0] * r1 - e1[1] * r0) / det
        m = (u > -.05) & (v > -.05) & (u + v < 1.05)
        if m.any():
            pos.append(p[0] + u[m][:, None] * (p[1] - p[0]) + v[m][:, None] * (p[2] - p[0]))
            at.append(np.stack([Y[m], X[m]], 1))
    return np.concatenate(pos), np.concatenate(at)


def paint(high, low, ao, out):
    from PIL import Image
    H, L = np.load(high), np.load(low)
    V, F, AO = H['V'], H['F'], np.load(ao)
    A = neighbours(F, len(V))
    for _ in range(4): AO = AO + .6 * (A @ AO - AO)
    N = normals(V, F); tree = cKDTree(V)
    pos, at = raster(L)
    d, i = tree.query(pos, k=6, workers=6)
    w = 1 / np.maximum(d, 1e-5) ** 2; w /= w.sum(1, keepdims=True)
    mix = lambda f: (f[i] * w).sum(1)
    edge = lambda f, s: shape.smooth(.5 - s, .5 + s, mix(f))
    col = np.broadcast_to(NAVY, pos.shape).copy()

    def lay(m, c): col[...] = col * (1 - m[:, None]) + c * m[:, None]
    lay(edge(H['white'], .10), WHITE); lay(edge(H['ear'], .14), INNER)
    x, f, z = np.abs(pos[:, 0]), pos[:, 1], pos[:, 2]
    cheek = np.exp(-(((x - .150) / .032) ** 2 + ((z - .640) / .023) ** 2) ** 1.25)
    lay(cheek * .62 * (f > .05) * edge(H['white'], .10), BLUSH)
    # 앉거나 구를 때 보이는 발바닥 젤리
    sole, c, k = (z < .010), (.099, -.010), .0024
    lay(shape.smooth(k, -k, (np.hypot((x - c[0]) / .034, (f - c[1]) / .028) - 1) * .030) * sole, SOLE)
    for dx, df in ((-.036, .050), (-.012, .066), (.013, .066), (.036, .050)):
        lay(shape.smooth(k, -k, np.hypot(x - c[0] - dx, f - c[1] - df) - .0105) * sole, SOLE)
    # 틈의 그늘은 검정 대신 남색을 살짝 섞어 탁해지지 않게 합니다.
    a = np.clip(mix(AO), 0, 1)
    a = 1 - .62 * (1 - shape.smooth(.10, .92, a))
    col = col * (a[:, None] + (1 - a[:, None]) * np.array([.10, .14, .26]))
    img = np.full((TEX, TEX, 3), np.nan); img[at[:, 0], at[:, 1]] = col
    for _ in range(12):
        hole = np.isnan(img[..., 0])
        if not hole.any(): break
        for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
            r = np.roll(img, s, ax); fill = hole & ~np.isnan(r[..., 0]); img[fill] = r[fill]; hole &= ~fill
    img = np.where(np.isnan(img), NAVY, img)
    Image.fromarray((np.clip(img[::-1], 0, 1) * 255 + .5).astype(np.uint8)).save(f'{out}/body.png')
    d, i = tree.query(L['V'], k=4); w = 1 / np.maximum(d, 1e-5) ** 2; w /= w.sum(1, keepdims=True)
    n = (N[i] * w[..., None]).sum(1); n /= np.linalg.norm(n, axis=1, keepdims=True); n[L['V'][:, 2] < .0035] = (0, 0, -1)
    np.save(f'{out}/normals.npy', n)
    print('무늬', len(pos), os.path.getsize(f'{out}/body.png'))


def home(src, out):
    """집 렌더에 바닥 그림자를 깔고, 고양이 앞을 가릴 앞벽 덮개를 오려 냅니다."""
    from PIL import Image
    from scipy.ndimage import binary_dilation, gaussian_filter, label
    read = lambda k: np.asarray(Image.open(f'{src}/{k}.png').convert('RGBA'), float) / 255
    full, lit, mask = read('home'), read('home-lit'), read('home-mask')[..., 3]
    n = len(mask); y, x = np.mgrid[:n, :n] / n
    hole = np.clip(full[..., 3] - mask, 0, 1); ids, k = label(hole > .5); big = ids == np.argmax(np.bincount(ids.ravel())[1:]) + 1
    big |= binary_dilation(big, iterations=round(n * .014)) & (full[..., 2] - full[..., 0] > .10) & (full[..., 2] > .5)  # 턱에 남은 방석 조각
    hole = shape.smooth(.16, .42, gaussian_filter(big.astype(float), n * .0042))
    d = np.sqrt(((x - .5) / .47) ** 2 + ((y - .925) / .070) ** 2)
    shade = .34 * np.clip(1 - d, 0, 1) ** 1.3

    def save(c, alpha, name, ground=True):
        a = alpha + (shade * (1 - alpha) if ground else 0)
        rgb = np.where(a[..., None] > 1e-4, (c * alpha[..., None] + np.array([.10, .13, .20]) * (a - alpha)[..., None]) / np.maximum(a, 1e-4)[..., None], 0)
        Image.fromarray((np.dstack([rgb, a]).clip(0, 1) * 255 + .5).astype(np.uint8)).save(f'{out}/{name}.webp', quality=88, alpha_quality=92, method=6)
        print(name, os.path.getsize(f'{out}/{name}.webp'))
    save(full[..., :3], full[..., 3], 'home'); save(lit[..., :3], lit[..., 3], 'home-lit'); save(full[..., :3], full[..., 3] * (1 - hole), 'home-front', False)


if __name__ == '__main__':
    {'clean': clean, 'paint': paint, 'home': home}[sys.argv[1]](*sys.argv[2:])
