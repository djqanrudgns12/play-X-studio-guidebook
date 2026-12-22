"""고양이 집을 세 겹으로 렌더합니다: 전체(home), 불 켠 전체(home-lit), 앞벽만 남긴 덮개(home-front).
blender -b -P home.py -- <집 원본.glb> <출력 폴더> [한 변 px]"""
import bpy, bmesh, math, sys
import numpy as np
from mathutils import Vector

a = sys.argv[sys.argv.index('--') + 1:]
PX = int(a[2]) if len(a) > 2 else 760
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a[0])
sc = bpy.context.scene
o = [o for o in sc.objects if o.type == 'MESH'][0]; me = o.data
bm = bmesh.new(); bm.from_mesh(me)
img = [n.image for n in me.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and n.image.colorspace_settings.name == 'sRGB'][0]
w, h = img.size; px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(h, w, 4)
# 지붕 남색을 고양이 털색에 맞춥니다.
lum = px[..., :3].mean(-1); navy = np.clip((.52 - lum) / .16, 0, 1) * (px[..., 2] > px[..., 0] * 1.05) * (px[..., 2] < .62); goal = np.array([.205, .272, .400]); mean = np.median(px[navy > .9][:, :3], 0)
px[..., :3] = px[..., :3] * (1 - navy[..., None]) + np.clip(px[..., :3] * goal / mean, 0, 1) * navy[..., None]; img.pixels.foreach_set(px.ravel()); img.update()
n = len(me.vertices); C = np.zeros((n, 3)); lv = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', lv)
uv = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
C[lv] = px[np.clip(uv[:, 1] * h, 0, h - 1).astype(int), np.clip(uv[:, 0] * w, 0, w - 1).astype(int), :3]
M = np.array(o.matrix_world); V = np.empty(n * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
x, y, z = V.T; r, g, b = C.T
beige = (r - b > .045) & (np.abs(x) < .34) & (y > -.30) & (z < .72) & ((y > -.14) | (z > .29))
buttons = (np.abs(x) > .155) & (y < -.24) & (z < .205)
cushion = (b - r > .13) & (z < .36) & ~buttons & (np.abs(x) < .36)
bm.free()
# 이음매에서 갈라진 점을 합친 뒤 이웃과 섞어 경계를 매끈하게 합니다.
_, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); inv = inv.ravel(); k = inv.max() + 1
e = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', e); e = inv[e].reshape(-1, 2); e = np.concatenate([e, e[:, ::-1]])
deg = np.maximum(np.bincount(e[:, 0], minlength=k), 1)


def region(mask):
    s = np.zeros(k); np.maximum.at(s, inv, mask.astype(float))
    for _ in range(40): s = .35 * s + .65 * np.bincount(e[:, 0], weights=s[e[:, 1]], minlength=k) / deg
    return s[inv] > .5


inside, wall = region(beige | cushion), region(beige)
fv = np.empty(len(me.polygons) * 3, int); me.polygons.foreach_get('vertices', fv); f_in = inside[fv.reshape(-1, 3)].sum(1) >= 2

lin = lambda c: tuple(((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c) + (1,)
mat = me.materials[0]; bs = [q for q in mat.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'][0]
for l in list(bs.inputs['Roughness'].links) + list(bs.inputs['Metallic'].links): mat.node_tree.links.remove(l)
bs.inputs['Roughness'].default_value = .42; bs.inputs['Metallic'].default_value = 0; bs.inputs['Coat Weight'].default_value = .25; bs.inputs['Coat Roughness'].default_value = .25


def flat(name, color, rough=.7):
    m = bpy.data.materials.new(name); m.use_nodes = True; q = m.node_tree.nodes['Principled BSDF']
    q.inputs['Base Color'].default_value = lin(color); q.inputs['Roughness'].default_value = rough; return m


me.materials.append(flat('wall', (.985, .925, .840))); me.materials.append(mat)
f_wall = wall[fv.reshape(-1, 3)].sum(1) >= 2
me.polygons.foreach_set('material_index', np.where(f_wall, 1, np.where(f_in, 2, 0)).astype(np.int32)); me.shade_smooth(); me.update()
# 안쪽 벽의 뚫린 곳을 뒤에서 받치는 둥근 벽
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, location=(0, .02, .30)); bowl = bpy.context.object; bowl.scale = (.40, .35, .47); bpy.ops.object.shade_smooth(); bowl.data.materials.append(me.materials[1])
bm = bmesh.new(); bm.from_mesh(bowl.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -.25 or v.co.z < -.58], context='VERTS'); bm.to_mesh(bowl.data); bm.free()

cp = bpy.context.preferences.addons['cycles'].preferences
try: cp.compute_device_type = 'METAL'; cp.get_devices(); [setattr(d, 'use', d.type == 'METAL') for d in cp.devices]; sc.cycles.device = 'GPU'
except Exception as e: print('CPU로 렌더', e)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 128; sc.cycles.use_denoising = True; sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = PX, PX; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'
wd = sc.world or bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground')
bg.inputs[0].default_value = (.86, .90, 1, 1); bg.inputs[1].default_value = .62


def lamp(kind, loc, energy, size, color=(1, 1, 1), to=(0, 0, .4)):
    li = bpy.data.lights.new('l', kind); li.energy = energy; li.color = color
    if kind == 'AREA': li.size = size
    else: li.shadow_soft_size = size
    q = bpy.data.objects.new('l', li); q.location = loc; q.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(q); return q


lamp('AREA', (-1.5, -2.2, 2.6), 46, 1.6); lamp('AREA', (2.2, -1.4, 1.2), 12, 2.0); lamp('AREA', (0, 2.2, 2.0), 22, 1.4)
lamp('POINT', (0, -.02, .54), .80, .14, (1, .90, .76))
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
# 고양이 화면과 같은 렌즈와 내려보는 각도
fov, tilt, wide = math.radians(14), .16, 1.12; far = wide / 2 / math.tan(fov / 2); cam.data.angle = fov
t = Vector((0, 0, .455)); cam.location = t + Vector((0, -far, far * tilt)); cam.rotation_euler = (t - cam.location).to_track_quat('-Z', 'Y').to_euler()


def shot(name): sc.render.filepath = f'{a[1]}/{name}.png'; bpy.ops.render.render(write_still=True)


shot('home')
glow = [lamp('POINT', (0, -.02, .54), 1.9, .12, (1, .70, .36))]
shot('home-lit')
for q in glow: q.hide_render = True
bowl.hide_render = True; sc.cycles.samples = 48; sc.cycles.use_denoising = False
solid = bpy.data.materials.new('solid'); solid.use_nodes = True; nt = solid.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(em.outputs[0], out.inputs[0])
hole = bpy.data.materials.new('hole'); hole.use_nodes = True; nt = hole.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); hd = nt.nodes.new('ShaderNodeHoldout'); nt.links.new(hd.outputs[0], out.inputs[0])
me.materials[0] = solid; me.materials[1] = me.materials[2] = hole
shot('home-mask')
