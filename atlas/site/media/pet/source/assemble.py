"""Blender에서 몸, 부품, 뼈대를 조립해 GLB로 냅니다.
blender -b -P assemble.py -- <body.npz> <out.glb> [렌더 폴더]"""
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shape

argv = sys.argv[sys.argv.index('--') + 1:]
TRIS, TEX = 17000, 1024
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
B = lambda p: Vector((p[0], -p[1], p[2]))
srgb = lambda c: [((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c]


def material(name, color, rough=.5, emit=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes['Principled BSDF']
    c = (*srgb(color), 1)
    n.inputs['Base Color'].default_value = c
    n.inputs['Roughness'].default_value = rough
    if emit:
        n.inputs['Emission Color'].default_value = c
        n.inputs['Emission Strength'].default_value = emit
    return m


def obj(name, verts, faces, mat, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    if smooth:
        me.shade_smooth()
    return o


def pick(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def coords(o):
    a = np.empty(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get('co', a)
    a = a.reshape(-1, 3)
    a[:, 1] *= -1
    return a


# ── 몸 ──
src = np.load(argv[0])
V, F = src['V'].copy(), src['F']
V[:, 1] *= -1
body = obj('Body', V, F, material('body', (1, 1, 1), .58))
pick(body)
bm = bmesh.new(); bm.from_mesh(body.data)
if sum((f.calc_center_median() - Vector((0, 0, .5))).dot(f.normal) for f in bm.faces if f.calc_center_median().z > .6) < 0:
    bmesh.ops.reverse_faces(bm, faces=bm.faces)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.to_mesh(body.data); bm.free()
d = body.modifiers.new('d', 'DECIMATE'); d.ratio = TRIS / len(F); d.use_symmetry = True; d.symmetry_axis = 'X'
bpy.ops.object.modifier_apply(modifier='d')
body.data.shade_smooth()
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.006)
bpy.ops.object.mode_set(mode='OBJECT')


def bake(o):
    """UV 삼각형마다 원래 위치를 보간해 무늬를 바로 칠합니다."""
    me = o.data
    me.calc_loop_triangles()
    P, uv = coords(o), me.uv_layers.active.data
    img = np.full((TEX, TEX, 3), np.nan)
    pos, at = [], []
    for t in me.loop_triangles:
        a = np.array([uv[l].uv[:] for l in t.loops]) * TEX - .5
        p = P[list(t.vertices)]
        x0, y0 = np.maximum(np.floor(a.min(0)).astype(int) - 1, 0)
        x1, y1 = np.minimum(np.ceil(a.max(0)).astype(int) + 2, TEX)
        e1, e2 = a[1] - a[0], a[2] - a[0]
        det = e1[0] * e2[1] - e1[1] * e2[0]
        if abs(det) < 1e-9:
            continue
        X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
        r = np.stack([X - a[0, 0], Y - a[0, 1]], -1)
        u = (r[..., 0] * e2[1] - r[..., 1] * e2[0]) / det
        v = (e1[0] * r[..., 1] - e1[1] * r[..., 0]) / det
        m = (u > -.02) & (v > -.02) & (u + v < 1.02)
        if m.any():
            pos.append(p[0] + u[m][:, None] * (p[1] - p[0]) + v[m][:, None] * (p[2] - p[0]))
            at.append(np.stack([Y[m], X[m]], 1))
    pos, at = np.concatenate(pos), np.concatenate(at)
    img[at[:, 0], at[:, 1]] = np.concatenate([shape.paint(c) for c in np.array_split(pos, 8)])
    for _ in range(10):
        hole = np.isnan(img[..., 0])
        if not hole.any():
            break
        for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
            r = np.roll(img, s, ax)
            fill = hole & ~np.isnan(r[..., 0])
            img[fill] = r[fill]
            hole &= ~fill
    img = np.nan_to_num(img, nan=.35)
    im = bpy.data.images.new('body', TEX, TEX)
    im.pixels.foreach_set(np.dstack([img, np.ones((TEX, TEX))]).astype(np.float32).ravel())
    im.pack()
    return im


# 면을 줄인 뒤에도 원래 곡면의 방향을 써서 음영 얼룩을 없앱니다.
P0 = coords(body); G = np.stack([(shape.body(P0 + e) - shape.body(P0 - e)) for e in np.eye(3) * 1.5e-3], 1)
G /= np.maximum(np.linalg.norm(G, axis=1, keepdims=True), 1e-9); G[P0[:, 2] < .003] = (0, 0, -1); G[:, 1] *= -1
body.data.normals_split_custom_set_from_vertices([tuple(v) for v in G])
mat = body.data.materials[0]
tex = mat.node_tree.nodes.new('ShaderNodeTexImage'); tex.image = bake(body)
mat.node_tree.links.new(tex.outputs['Color'], mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'])

# ── 뼈대 ──
arm = bpy.data.armatures.new('Rig')
rig = bpy.data.objects.new('Rig', arm)
scene.collection.objects.link(rig)
pick(rig); bpy.ops.object.mode_set(mode='EDIT')
spec = shape.bones()
name = lambda n: 'mixamorig' + n
for n, (parent, at) in spec.items():
    e = arm.edit_bones.new(name(n)); e.head = B(at)
    kids = [B(q) for _, (pp, q) in spec.items() if pp == n]
    nxt = kids[0] if len(kids) == 1 else None
    ends = {'Head': (0, 0, .90), 'Hips': (0, 0, .300), 'Spine2': (0, 0, .505)}
    if n in ends: nxt = B(ends[n])
    if nxt is None:
        up = Vector((0, 0, .04))
        if 'Hand' in n: up = B(shape.ARM * np.array([1 if 'Left' in n else -1, 1, 1])) * .05
        if 'Toe' in n: up = Vector((0, -.04, 0))
        if n == 'Tail5': up = B(shape.tail_points()[-1]) - e.head
        nxt = e.head + up
    e.tail = nxt; e.use_connect = False
for n, (parent, _) in spec.items():
    if parent: arm.edit_bones[name(n)].parent = arm.edit_bones[name(parent)]
bpy.ops.object.mode_set(mode='OBJECT')


def skin(o, names, w):
    for i, n in enumerate(names):
        idx = np.nonzero(w[:, i] > 1e-4)[0]
        if len(idx):
            g = o.vertex_groups.new(name=name(n))
            for k in idx: g.add([int(k)], float(w[k, i]), 'REPLACE')
    o.parent = rig
    o.modifiers.new('rig', 'ARMATURE').object = rig


def relax(o, names, w, rounds=14):
    """이웃과 섞어 관절 주름을 풀되 머리와 귀의 경계는 그대로 둡니다."""
    e = np.empty(len(o.data.edges) * 2, int); o.data.edges.foreach_get('vertices', e); e = e.reshape(-1, 2)
    e = np.concatenate([e, e[:, ::-1]])
    n = np.bincount(e[:, 0], minlength=len(w))[:, None]
    fix = (w[:, [names.index(k) for k in names if k == 'Head' or 'Ear' in k]].sum(1) > .5)[:, None]
    for _ in range(rounds):
        s = np.zeros_like(w); np.add.at(s, e[:, 0], w[e[:, 1]])
        w = np.where(fix, w, .45 * w + .55 * s / n)
    np.put_along_axis(w, np.argsort(w, 1)[:, :-4], 0, 1)
    return names, w / w.sum(1, keepdims=True)


skin(body, *relax(body, *shape.weights(coords(body))))

# ── 꼬리: 5개 뼈에 고르게 나눈 관 ──
path = shape.tail_points()
fine = np.linspace(0, 1, 40)
pts = np.stack([np.interp(fine, np.linspace(0, 1, 16), path[:, i]) for i in range(3)], 1)
for _ in range(3): pts[1:-1] = (pts[:-2] + 2 * pts[1:-1] + pts[2:]) / 4
ring, tv, tw = 16, [], []
tan = np.gradient(pts, axis=0); tan /= np.linalg.norm(tan, axis=1, keepdims=True)
side = np.cross(tan[0], [0, 0, 1.]); side /= np.linalg.norm(side)
rows = [(i, pts[i], .036 - .006 * fine[i]) for i in range(40)]
end = rows[-1]
rows += [(39, end[1] + tan[-1] * .030 * math.sin(a), .030 * math.cos(a)) for a in (.35, .7, 1.05, 1.35)]
for i, c, r in rows:
    side = side - tan[i] * side.dot(tan[i]); side /= np.linalg.norm(side); up = np.cross(tan[i], side)
    for k in range(ring):
        a = 2 * math.pi * k / ring
        tv.append(c + r * (math.cos(a) * side + math.sin(a) * up))
        s = np.clip(fine[i] * 5 - .5, 0, 4); lo = int(s); u = shape.smooth(0, 1, s - lo)
        q = np.zeros(5); q[lo] = 1 - u; q[min(4, lo + 1)] += u; tw.append(q)
tf = [(r * ring + k, r * ring + (k + 1) % ring, (r + 1) * ring + (k + 1) % ring, (r + 1) * ring + k) for r in range(len(rows) - 1) for k in range(ring)]
tf.append(tuple(range((len(rows) - 1) * ring, len(rows) * ring)))
tail = obj('Tail', [B(p) for p in tv], tf, material('tail', (.196, .247, .353), .58))
skin(tail, [f'Tail{i + 1}' for i in range(5)], np.array(tw))


# ── 얼굴과 버튼: 원점이 부품 중심이라 크기만 바꿔 깜빡이고 누릅니다 ──
def attach(o, bone, matrix):
    o.parent = rig; o.parent_type = 'BONE'; o.parent_bone = name(bone)
    bpy.context.view_layer.update()
    o.matrix_world = matrix


def frame(x, z, lift=0, fn=shape.body, upright=False):
    p, n = shape.front(x, z, fn)
    n = B(n).normalized()
    if upright: n = Vector((n.x * .55, n.y, n.z * .3)).normalized()
    up = Vector((0, 0, 1)); up = (up - n * up.dot(n)).normalized(); right = up.cross(n)
    m = Matrix((right, up, n)).transposed().to_4x4(); m.translation = B(p) + n * lift
    return m


def dome(name_, r, mat_, seg=28, rings=12):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1)
    for v in bm.verts: v.co = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]))
    me = bpy.data.meshes.new(name_); bm.to_mesh(me); bm.free(); me.materials.append(mat_); me.shade_smooth()
    o = bpy.data.objects.new(name_, me); scene.collection.objects.link(o); return o


def stroke(name_, line, r, mat_):
    """표면에 붙는 둥근 선. line은 (x, z) 목록."""
    cu = bpy.data.curves.new(name_, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True
    mid = frame(sum(p[0] for p in line) / len(line), sum(p[1] for p in line) / len(line), 0, shape.head)
    inv = mid.inverted()
    sp = cu.splines.new('POLY'); sp.points.add(len(line) - 1)
    for q, (x, z) in zip(sp.points, line):
        p, n = shape.front(x, z, shape.head); q.co = (*(inv @ (B(p) + B(n) * r * .35)), 1)
    o = bpy.data.objects.new(name_, cu); scene.collection.objects.link(o); pick(o); bpy.ops.object.convert(target='MESH')
    o = bpy.context.object; o.name = name_; o.data.materials.clear(); o.data.materials.append(mat_); o.data.shade_smooth()
    attach(o, 'Head', mid); return o


def slab(name_, outline, h, mat_, bevel):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in outline])
    top = bmesh.ops.extrude_face_region(bm, geom=[f])['geom']
    bmesh.ops.translate(bm, verts=[g for g in top if isinstance(g, bmesh.types.BMVert)], vec=(0, 0, h))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name_); bm.to_mesh(me); bm.free(); me.materials.append(mat_)
    o = bpy.data.objects.new(name_, me); scene.collection.objects.link(o); pick(o)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    bpy.ops.object.modifier_apply(modifier='b'); o.data.shade_smooth()
    bpy.ops.object.shade_auto_smooth(angle=math.radians(50)) if hasattr(bpy.ops.object, 'shade_auto_smooth') else None
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    return o


ink, black, white = material('ink', (.150, .185, .270), .6), material('eye', (.055, .062, .085), .16), material('glint', (1, 1, 1), .3, .9)
pink, red = material('nose', (.945, .530, .530), .45), material('tongue', (.930, .470, .480), .5)
for side, k in (('L', 1), ('R', -1)):
    m = frame(k * shape.EYE[0], shape.EYE[1], .002, shape.head, True)
    eye = dome('Eye' + side, (.0355, .0385, .0150), black); attach(eye, 'Head', m)
    for i, (x, y, r) in enumerate(((-.0115, .0135, .0088), (.0105, -.0125, .0042))):
        g = dome(f'Glint{side}{i}', (r, r, .0035), white, 14, 8); g.parent = eye
        g.matrix_parent_inverse = Matrix(); g.location = (x, y, .0150 * math.sqrt(max(0, 1 - (x / .0355) ** 2 - (y / .0385) ** 2)) + .0008)
    a = np.linspace(.12 * math.pi, .88 * math.pi, 13)
    stroke('Happy' + side, [(k * (shape.EYE[0] - .004) + .031 * math.cos(t), shape.EYE[1] - .046 + .029 * math.sin(t)) for t in a], .0060, ink)
nose = dome('Nose', (.0225, .0145, .0125), pink, 20, 10); attach(nose, 'Head', frame(*shape.NOSE, .001, shape.head))
for v in nose.data.vertices:
    if v.co.y < 0: v.co.x *= 1 + v.co.y / .024
a = np.linspace(math.pi, 2 * math.pi, 11)
half = [(-.0235 + .0235 * math.cos(t), .640 + .0165 * math.sin(t)) for t in a]
stroke('MouthSmile', half + [(-x, z) for x, z in half[-2::-1]], .0034, ink)
stroke('MouthSad', [(.026 * math.cos(t), .620 + .014 * math.sin(t)) for t in a[::-1] - math.pi], .0036, ink)
stroke('MouthLine', [(0, .657), (0, .649), (0, .641)], .0030, ink)
hole = dome('MouthOpen', (.0215, .0225, .0070), ink, 24, 10); attach(hole, 'Head', frame(0, .621, -.0015, shape.head))
tongue = dome('Tongue', (.0140, .0100, .0045), red, 18, 8); tongue.parent = hole; tongue.matrix_parent_inverse = Matrix(); tongue.location = (0, -.0095, .0036)

w, l = .0165, .0470
cross = [(-w, l), (-w, w), (-l, w), (-l, -w), (-w, -w), (-w, -l), (w, -l), (w, -w), (l, -w), (l, w), (w, w), (w, l)]
pad = slab('Pad', cross, .0150, material('pad', (.106, .392, .855), .38), .0050)
attach(pad, 'Spine1', frame(*shape.PAD, -.0045, shape.torso))
g = shape.KEY_GAP
for n, (x, z), c in (('KeyUp', (0, g), (.945, .390, .390)), ('KeyLeft', (-g, 0), (.255, .745, .545)), ('KeyRight', (g, 0), (.975, .775, .300)), ('KeyDown', (0, -g), (.330, .690, .925))):
    m = frame(*shape.KEYS, 0, shape.torso)
    q, _ = shape.front(shape.KEYS[0] + x, shape.KEYS[1] + z, shape.torso)
    m.translation = B(q) - m.col[2].to_3d() * .0045
    o = slab(n, [(.0172 * math.cos(t), .0172 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 28, endpoint=False)], .0150, material(n, c, .38), .0046)
    attach(o, 'Spine1', m)

total = 0
for o in scene.objects:
    if o.type == 'MESH':
        o.data.calc_loop_triangles(); total += len(o.data.loop_triangles)
print('삼각형', total, '몸', len(body.data.loop_triangles))
bpy.ops.export_scene.gltf(filepath=argv[1], export_format='GLB', export_animations=False, export_image_format='AUTO', export_yup=True, export_skins=True)
print('GLB', os.path.getsize(argv[1]))

if len(argv) > 2:
    for n in ('HappyL', 'HappyR', 'MouthSad', 'MouthOpen', 'Tongue'): bpy.data.objects[n].hide_render = True
    scene.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in scene.render.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
    scene.render.resolution_x = scene.render.resolution_y = 640
    scene.view_settings.view_transform = 'Standard'
    wd = bpy.data.worlds.new('w'); scene.world = wd; wd.use_nodes = True
    wd.node_tree.nodes['Background'].inputs[0].default_value = (.83, .86, .90, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .75
    for loc, e, s in (((-1.6, -2.4, 2.6), 60, 1.8), ((2.2, -1.6, 1.2), 22, 2.2), ((0, 2.4, 2.2), 30, 1.5)):
        li = bpy.data.lights.new('l', 'AREA'); li.energy = e; li.size = s
        lo = bpy.data.objects.new('l', li); lo.location = loc; lo.rotation_euler = (Vector((0, 0, .5)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); scene.collection.objects.link(lo)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.12; scene.collection.objects.link(cam); scene.camera = cam

    def shot(file, deg, h=.5):
        a = math.radians(deg); c = Vector((0, 0, .5)); cam.location = c + Vector((math.sin(a) * 4, -math.cos(a) * 4, h - .5))
        cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler(); scene.render.filepath = f'{argv[2]}/{file}.png'; bpy.ops.render.render(write_still=True)

    def turn(n, axis, deg):
        b = rig.pose.bones[name(n)]; bpy.context.view_layer.update(); h = b.head.copy()
        b.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h) @ b.matrix; bpy.context.view_layer.update()

    for f, d in (('front', 0), ('quarter', 35), ('side', 90), ('back', 180)): shot(f, d)
    rest = {b.name: b.matrix_basis.copy() for b in rig.pose.bones}
    # 웃는 인사(어깨뼈가 35%를 나눠 맡음), 걷기 중간, 앉은 다리, 두 손 박수
    turn('LeftShoulder', 'Y', -28); turn('LeftArm', 'Y', -52); turn('LeftForeArm', 'Y', -28); turn('Head', 'Y', 7)
    turn('RightUpLeg', 'X', 32); turn('RightLeg', 'X', -48); turn('LeftUpLeg', 'X', -26)
    shot('pose-wave', 0); shot('pose-wave-q', 40)
    for b in rig.pose.bones: b.matrix_basis = rest[b.name]
    for k, n in ((1, 'Left'), (-1, 'Right')):
        turn(n + 'UpLeg', 'X', 78); turn(n + 'Leg', 'X', -40)
        turn(n + 'Arm', 'Z', -k * 62); turn(n + 'ForeArm', 'Z', -k * 38)
    turn('Head', 'Z', 35)
    shot('pose-sit', 0); shot('pose-sit-q', 50)
