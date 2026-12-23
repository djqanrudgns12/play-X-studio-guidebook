"""고양이 집을 세 겹으로 렌더합니다: 전체(home), 불 켠 전체(home-lit), 앞벽만 남긴 덮개용 마스크(home-mask).
blender -b -P home.py -- <집 원본.glb> <출력 폴더> [한 변 px]   (bpy 모듈이면 python home.py -- ...)
색은 원본 무늬에서 부위만 읽고, 고양이와 같은 점토 색으로 새로 칠합니다."""
import bpy, math, sys
import numpy as np
from mathutils import Matrix, Vector

a = sys.argv[sys.argv.index('--') + 1:]
PX = int(a[2]) if len(a) > 2 else 760
ROOF, TRIM, PLASTER, WALL, CUSHION = (.475, .690, .665), (.940, .655, .540), (.985, .945, .880), (.965, .900, .815), (.590, .725, .865)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a[0])
sc = bpy.context.scene
o = [o for o in sc.objects if o.type == 'MESH'][0]; me = o.data
img = [n.image for n in me.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and n.image.colorspace_settings.name == 'sRGB'][0]
w, h = img.size; px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(h, w, 4)
n = len(me.vertices); C = np.zeros((n, 3)); lv = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', lv)
uv = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
C[lv] = px[np.clip(uv[:, 1] * h, 0, h - 1).astype(int), np.clip(uv[:, 0] * w, 0, w - 1).astype(int), :3]
M = np.array(o.matrix_world); V = np.empty(n * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
N = np.empty(n * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3) @ M[:3, :3].T; up, face = N[:, 2], -N[:, 1]
x, y, z = V.T; r, g, b = C.T
teal, coral = (g > r + .10) & (g > b - .06) & (z > .42), r - b > .32
coral |= ~teal & (z > .74) & (np.abs(x) < .125) & (y > -.12)  # 굴뚝 밑동
# 문틀 뒤의 빈 방. 방석은 그 안에서 위를 보는 바닥과, 문턱까지 나온 파란 앞면입니다.
outer = (face > .3) & (y < -.24) & ((np.abs(x) > .235) | (z > .50))  # 문 옆과 위의 바깥벽
blue = (b > r + .03) & (z < .37) & (z > .06) & (np.abs(x) < .29)
room = (np.abs(x) < .305) & (y > -.315) & (y < .345) & (z > .075) & (z < .62) & ~teal & ~(coral & (y < -.27)) & ~outer | blue
soft = room & (z < .37) & ((up > .25) | blue)
# 이음매에서 갈라진 점을 합친 뒤 이웃과 섞어 경계를 매끈하게 합니다.
_, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); inv = inv.ravel(); k = inv.max() + 1
e = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', e); e = inv[e].reshape(-1, 2); e = np.concatenate([e, e[:, ::-1]])
deg = np.maximum(np.bincount(e[:, 0], minlength=k), 1)


def region(mask, rounds=12):
    s = np.zeros(k); np.maximum.at(s, inv, mask.astype(float))
    for _ in range(rounds): s = .35 * s + .65 * np.bincount(e[:, 0], weights=s[e[:, 1]], minlength=k) / deg
    t = np.clip((s[inv] - .35) / .30, 0, 1); return t * t * (3 - 2 * t)


lin = lambda c: np.array([((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c])
paint = np.broadcast_to(lin(PLASTER), (n, 3)).copy(); inside = region(room)
for m_, c in ((region(teal), ROOF), (region(coral & ~room), TRIM), (inside, WALL), (region(soft, 24), CUSHION)): paint = paint * (1 - m_[:, None]) + lin(c) * m_[:, None]
layer = me.color_attributes.new('clay', 'FLOAT_COLOR', 'POINT'); layer.data.foreach_set('color', np.c_[paint, np.ones(n)].astype(np.float32).ravel())


def clay(name):
    """고양이 표면과 같은 두 겹의 손자국: 넓은 눌림과 고운 결."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; q = t.nodes['Principled BSDF']; new, link = t.nodes.new, t.links.new
    q.inputs['Roughness'].default_value = .92; q.inputs['Specular IOR Level'].default_value = .25
    col = new('ShaderNodeVertexColor'); col.layer_name = 'clay'; at = new('ShaderNodeTexCoord'); last = None
    for scale, strength, dist in ((11, .55, .010), (75, .30, .0035)):
        no = new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 1; link(at.outputs['Object'], no.inputs['Vector'])
        bu = new('ShaderNodeBump'); bu.inputs['Strength'].default_value = strength; bu.inputs['Distance'].default_value = dist; link(no.outputs[0], bu.inputs['Height'])
        if last: link(last.outputs[0], bu.inputs['Normal'])
        last = bu
    link(col.outputs['Color'], q.inputs['Base Color']); link(last.outputs[0], q.inputs['Normal']); return m


fv = np.empty(len(me.polygons) * 3, int); me.polygons.foreach_get('vertices', fv); f_in = (inside > .5)[fv.reshape(-1, 3)].sum(1) >= 2
me.materials.clear(); me.materials.append(clay('shell')); me.materials.append(clay('room'))
me.polygons.foreach_set('material_index', f_in.astype(np.int32)); me.shade_smooth(); me.update()
# 앉은 고양이의 귀가 문틀에 가리지 않게 벽과 문을 높이고, 굴뚝까지 화면에 들어오게 줄입니다. 바닥 높이는 그대로입니다.
t = np.clip((z - .15) / .30, 0, 1); V[:, 2] += .09 * t; V *= .875
me.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); me.vertices.foreach_set('co', V.ravel()); me.update(); bpy.context.view_layer.update()

cp = bpy.context.preferences.addons['cycles'].preferences
for kind in ('METAL', 'OPTIX', 'CUDA'):
    try:
        cp.compute_device_type = kind; cp.get_devices(); on = [d for d in cp.devices if d.type == kind]
        if on:
            for d in cp.devices: d.use = d.type == kind
            sc.cycles.device = 'GPU'; print('렌더 장치', kind); break
    except TypeError: pass
sc.render.engine = 'CYCLES'; sc.cycles.samples = 192; sc.cycles.use_denoising = True; sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = PX, PX; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'
wd = sc.world or bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground')
bg.inputs[0].default_value = (.94, .95, 1, 1); bg.inputs[1].default_value = .62


def lamp(kind, loc, energy, size, color=(1, 1, 1), to=(0, 0, .4)):
    li = bpy.data.lights.new('l', kind); li.energy = energy; li.color = color
    if kind == 'AREA': li.size = size
    else: li.shadow_soft_size = size
    q = bpy.data.objects.new('l', li); q.location = loc; q.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(q); return q


lamp('AREA', (-1.5, -2.2, 2.6), 54, 1.6, (1, .97, .92)); lamp('AREA', (2.2, -1.4, 1.2), 12, 2.0); lamp('AREA', (0, 2.2, 2.0), 22, 1.4)
lamp('POINT', (0, -.05, .46), 1.15, .14, (1, .92, .82))
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
# 고양이 화면과 같은 렌즈와 내려보는 각도
fov, tilt, wide = math.radians(14), .16, 1.12; far = wide / 2 / math.tan(fov / 2); cam.data.angle = fov
t = Vector((0, 0, .455)); cam.location = t + Vector((0, -far, far * tilt)); cam.rotation_euler = (t - cam.location).to_track_quat('-Z', 'Y').to_euler()


def shot(name): sc.render.filepath = f'{a[1]}/{name}.png'; bpy.ops.render.render(write_still=True)


shot('home')
glow = [lamp('POINT', (0, -.05, .46), 1.9, .12, (1, .70, .36))]
shot('home-lit')
for q in glow: q.hide_render = True
sc.cycles.samples = 48; sc.cycles.use_denoising = False
solid = bpy.data.materials.new('solid'); solid.use_nodes = True; nt = solid.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(em.outputs[0], out.inputs[0])
hole = bpy.data.materials.new('hole'); hole.use_nodes = True; nt = hole.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); hd = nt.nodes.new('ShaderNodeHoldout'); nt.links.new(hd.outputs[0], out.inputs[0])
me.materials[0] = solid; me.materials[1] = hole
shot('home-mask')
