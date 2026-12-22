"""다듬은 몸통의 틈 그늘을 굽고, 실시간용으로 면을 줄여 UV를 폅니다.
blender -b -P refine.py -- <high.npz> <low.npz> <ao.npy> [면 수]"""
import bpy, math, sys
import numpy as np

a = sys.argv[sys.argv.index('--') + 1:]
TRIS = int(a[3]) if len(a) > 3 else 26000
bpy.ops.wm.read_factory_settings(use_empty=True)
scene, src = bpy.context.scene, np.load(a[0])
V, F = src['V'] * [1, -1, 1], src['F']


def make(name):
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.tolist()); o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); me.shade_smooth()
    return o


o = make('high')
scene.render.engine = 'CYCLES'; scene.cycles.samples = 96; scene.world = bpy.data.worlds.new('w'); scene.world.light_settings.distance = .16
m = bpy.data.materials.new('m'); m.use_nodes = True; o.data.materials.append(m)
o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT')
bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
c = np.empty(len(o.data.vertices) * 4, np.float32); o.data.color_attributes['ao'].data.foreach_get('color', c); np.save(a[2], c.reshape(-1, 4)[:, 0])
bpy.data.objects.remove(o)
o = make('low'); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = TRIS / len(F); bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.004); bpy.ops.uv.pack_islands(margin=.004)
bpy.ops.object.mode_set(mode='OBJECT')
me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles)
P = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', P); t = np.empty(n * 3, int); me.loop_triangles.foreach_get('vertices', t)
l = np.empty(n * 3, int); me.loop_triangles.foreach_get('loops', l); uv = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv)
np.savez(a[1], V=P.reshape(-1, 3) * [1, -1, 1], F=t.reshape(-1, 3), UV=uv.reshape(-1, 2)[l].reshape(-1, 3, 2)); print('줄임', len(me.vertices), n)
