"""Renders the out-of-focus night city seen through the office window. Usage: python3 skyline.py OUT.webp"""
import sys, math, random, bpy, numpy as np
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; random.seed(8)
def tower_mat(seed, lit, tint):
    m = bpy.data.materials.new('t'); m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links; N.clear(); out = N.new('ShaderNodeOutputMaterial'); add = N.new('ShaderNodeAddShader'); e = N.new('ShaderNodeEmission'); b = N.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (.03, .035, .045, 1); b.inputs['Roughness'].default_value = .55
    g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], mp.inputs[0]); u = N.new('ShaderNodeMath'); u.operation = 'ADD'; L.new(mp.outputs[0], u.inputs[0]); L.new(mp.outputs[1], u.inputs[1])
    def grid(src, size, gap):
        d = N.new('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = size; L.new(src, d.inputs[0]); f = N.new('ShaderNodeMath'); f.operation = 'FRACT'; L.new(d.outputs[0], f.inputs[0]); c = N.new('ShaderNodeMath'); c.operation = 'GREATER_THAN'; c.inputs[1].default_value = gap; L.new(f.outputs[0], c.inputs[0]); i = N.new('ShaderNodeMath'); i.operation = 'FLOOR'; L.new(d.outputs[0], i.inputs[0]); return c.outputs[0], i.outputs[0]
    (ma, ia), (mb, ib) = grid(u.outputs[0], 2.6, .42), grid(mp.outputs[2], 3.3, .46); co = N.new('ShaderNodeCombineXYZ'); L.new(ia, co.inputs[0]); L.new(ib, co.inputs[1]); co.inputs[2].default_value = seed; w = N.new('ShaderNodeTexWhiteNoise'); L.new(co.outputs[0], w.inputs[0]); on = N.new('ShaderNodeMath'); on.operation = 'LESS_THAN'; on.inputs[1].default_value = lit; L.new(w.outputs[0], on.inputs[0])
    p = on.outputs[0]
    for q in (ma, mb): k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L.new(p, k.inputs[0]); L.new(q, k.inputs[1]); p = k.outputs[0]
    sc = N.new('ShaderNodeMath'); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = 5; L.new(p, sc.inputs[0]); r = N.new('ShaderNodeMix'); r.data_type = 'RGBA'; L.new(w.outputs[1], r.inputs[0]); r.inputs[6].default_value = (*tint, 1); r.inputs[7].default_value = (.75, .85, 1, 1); L.new(r.outputs[2], e.inputs[0]); L.new(sc.outputs[0], e.inputs[1]); L.new(e.outputs[0], add.inputs[0]); L.new(b.outputs[0], add.inputs[1]); L.new(add.outputs[0], out.inputs[0]); return m
ms = [tower_mat(i * 7.3, l, c) for i, (l, c) in enumerate([(.16, (1, .62, .28)), (.26, (1, .72, .4)), (.10, (1, .55, .2)), (.34, (.95, .85, .65))])]
def tower(x, y, w, d, h):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, h / 2 - 40)); o = bpy.context.active_object; o.scale = (w, d, h); o.data.materials.append(random.choice(ms))
    if random.random() < .5: bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, h - 40 + 4)); q = bpy.context.active_object; q.scale = (w * .5, d * .5, 9); q.data.materials.append(ms[2])
for row, (y, n, lo, hi) in enumerate([(95, 13, 30, 62), (170, 18, 45, 105), (280, 24, 60, 170), (430, 30, 70, 210), (640, 36, 70, 190)]):
    for i in range(n): sp = y * 2.6; x = -sp / 2 + sp * (i + random.random() * .7) / n; w = random.uniform(.55, 1.05) * sp / n; tower(x, y + random.uniform(-12, 12), w, w, random.uniform(lo, hi) * (.62 if abs(x) < 26 and row == 0 else 1))
bpy.ops.mesh.primitive_plane_add(size=2000, location=(0, 500, -40)); g = bpy.context.active_object; m = bpy.data.materials.new('wet'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.01, .012, .015, 1); b.inputs['Roughness'].default_value = .25; g.data.materials.append(m)
def dot(x, y, z, c, k, r=.7):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=10, ring_count=6, location=(x, y, z)); e = bpy.data.materials.new('d'); e.use_nodes = True; n = e.node_tree; q = n.nodes.new('ShaderNodeEmission'); q.inputs[0].default_value = (*c, 1); q.inputs[1].default_value = k; n.links.new(q.outputs[0], n.nodes['Material Output'].inputs[0]); bpy.context.active_object.data.materials.append(e)
for i in range(34): dot(random.uniform(-70, 70), random.uniform(55, 88), -36 + random.uniform(0, 6), random.choice([(1, .5, .15), (1, .55, .2), (1, .85, .6), (1, .08, .05)]), 40)
for i in range(5): dot(random.uniform(-150, 150), random.uniform(270, 420), random.uniform(70, 150), (1, .05, .04), 60, 1.3)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.022, .03, .05, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
cam = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', cam); S.collection.objects.link(c); S.camera = c; c.location = (0, 0, 12); c.rotation_euler = (math.radians(90.5), 0, 0); cam.angle = math.radians(68); cam.dof.use_dof = True; cam.dof.focus_distance = 14; cam.dof.aperture_fstop = .16; cam.clip_end = 3000
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 160; S.cycles.use_denoising = True; S.cycles.max_bounces = 3; S.render.resolution_x, S.render.resolution_y = 1536, 1024; S.view_layers[0].use_pass_z = True
S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = -.4; S.render.filepath = '/tmp/sky.png'; bpy.ops.render.render(write_still=True)
from PIL import Image
im = np.asarray(Image.open('/tmp/sky.png').convert('RGB')).astype(np.float32) / 255; h = im.shape[0]; y = np.linspace(0, 1, h)[:, None, None]; haze = np.exp(-((y - .52) / .2) ** 2) * .16; im = im * (1 - haze) + haze * np.array([.30, .30, .36]); Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(sys.argv[1], quality=86, method=6)
