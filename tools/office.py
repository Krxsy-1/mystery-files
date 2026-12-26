"""Builds the detective's office, bakes its light and exports it for the game.
Usage: python3 office.py TEXDIR OUTDIR [preview|bake]
Coordinates follow the game: x right, y up, z towards the player. 1 unit is 10 cm. The desk top is y = 0."""
import sys, math, os, random, bpy, bmesh
from mathutils import Vector, Matrix
TEX, OUT, MODE = sys.argv[1], sys.argv[2], (sys.argv + ['preview'])[3]
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = bpy.context
P = lambda x, y, z: Vector((x, -z, y)); random.seed(5)
FLOOR = -7.5; CEIL = 20; groups = {'desk': [], 'room': [], 'shade': []}; G = 'room'

# ---------- materials: name -> texture set, tint, tile size in units, extra
MATS = {
    'walnut': ('walnut', (1, 1, 1), 9), 'floor': ('floor', (1, 1, 1), 11), 'leather': ('leather', (1, 1, 1), 4.5), 'pad': ('pad', (1, 1, 1), 4.2), 'wall': ('wall', (1, 1, 1), 14),
    'cork': ('cork', (1, 1, 1), 6), 'rug': ('rug', (1, 1, 1), 9), 'paper': ('paper', (1, 1, 1), 4), 'brass': ('metal', (.62, .42, .18), 3, 1), 'iron': ('metal', (.05, .055, .06), 3, .6), 'steel': ('metal', (.42, .44, .46), 3, 1),
    'card': ('card', (1, 1, 1), 5), 'white': ('paper', (.78, .79, .77), 9), 'burgundy': ('card', (.62, .12, .16), 3), 'navy': ('card', (.12, .2, .42), 3), 'bottle': ('card', (.12, .3, .2), 3), 'ochre': ('card', (.75, .52, .2), 3), 'cabinet': ('metal', (.10, .13, .12), 6, .35),
    'black': ('metal', (.012, .013, .015), 4, 0), 'ceramic': ('paper', (.05, .06, .065), 5), 'coffee': ('paper', (.02, .008, .004), 2),
}
mats = {}
def mat(n):
    if n in mats: return mats[n]
    m = mats[n] = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']
    set_, tint, _, *metal = MATS[n]
    def img(s, cs):
        i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{TEX}/{set_}_{s}.webp', check_existing=True); i.image.colorspace_settings.name = cs; u = t.nodes.new('ShaderNodeUVMap'); u.uv_map = 'UVMap'; t.links.new(u.outputs[0], i.inputs[0]); return i
    x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*tint, 1); t.links.new(img('c', 'sRGB').outputs[0], x.inputs[6]); t.links.new(x.outputs[2], b.inputs['Base Color'])
    sp = t.nodes.new('ShaderNodeSeparateColor'); t.links.new(img('r', 'Non-Color').outputs[0], sp.inputs[0]); t.links.new(sp.outputs[1], b.inputs['Roughness'])
    nm = t.nodes.new('ShaderNodeNormalMap'); nm.uv_map = 'UVMap'; t.links.new(img('n', 'Non-Color').outputs[0], nm.inputs[1]); t.links.new(nm.outputs[0], b.inputs['Normal']); b.inputs['Metallic'].default_value = metal[0] if metal else 0
    return m

# ---------- modelling helpers
def finish(o, m, bevel=0, seg=2, smooth=True, vertical=False, sub=0):
    o.data.materials.clear(); o.data.materials.append(mat(m)); C.view_layer.objects.active = o
    for x in C.selected_objects: x.select_set(False)
    o.select_set(True)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    bpy.ops.object.convert(target='MESH'); o = C.active_object; bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if smooth: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='UVMap'); size = MATS[m][2]; uv = o.data.uv_layers[0].data; mw = o.matrix_world
    ox, oy = random.random(), random.random()
    for p in o.data.polygons:  # box projection in world units, grain along the long side
        n = p.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            v = mw @ o.data.vertices[o.data.loops[li].vertex_index].co; u = (v.y, v.z) if a == 0 else (v.x, v.z) if a == 1 else (v.x, v.y)
            uv[li].uv = ((u[1] if vertical else u[0]) / size + ox, (u[0] if vertical else u[1]) / size + oy)
    groups[G].append(o); return o
def box(w, h, d, x, y, z, m, bevel=.04, ry=0, rx=0, rz=0, vertical=None, seg=2, sub=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=P(x, y, z)); o = C.active_object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.rotation_euler = (rx, -rz, ry)
    return finish(o, m, min(bevel, w * .45, h * .45, d * .45), seg, vertical=(h > max(w, d)) if vertical is None else vertical, sub=sub)
def cyl(r, h, x, y, z, m, r2=None, n=48, rot=(0, 0, 0), bevel=.02):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=P(x, y, z)); o = C.active_object; o.rotation_euler = rot; return finish(o, m, bevel)
def lathe(pts, x, y, z, m, n=64, scale=(1, 1), rz=0):
    me = bpy.data.meshes.new('l'); bm = bmesh.new(); rings = []
    for r, h in pts: rings.append([bm.verts.new((math.cos(a) * r * scale[0], math.sin(a) * r * scale[1], h)) for a in [2 * math.pi * i / n for i in range(n)]] if r > 1e-4 else [bm.verts.new((0, 0, h))])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n; f = [a[i % len(a)], a[j % len(a)], b[j % len(b)], b[i % len(b)]]; f = list(dict.fromkeys(f)); len(f) > 2 and bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); o = bpy.data.objects.new('l', me); S.collection.objects.link(o); o.location = P(x, y, z); o.rotation_euler = (0, 0, rz); return finish(o, m)
def tube(pts, r, m, res=10):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True; sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1); sp.use_endpoint_u = True; sp.order_u = min(4, len(pts)); sp.resolution_u = res
    for q, p in zip(sp.points, pts): q.co = (*P(*p), 1)
    o = bpy.data.objects.new('t', cu); S.collection.objects.link(o); return finish(o, m)
def cushion(w, h, d, x, y, z, m, rx=0, ry=0, puff=.18):
    bpy.ops.mesh.primitive_cube_add(size=1, location=P(x, y, z)); o = C.active_object; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=5); bpy.ops.object.mode_set(mode='OBJECT')
    for v in o.data.vertices:
        a, b, c = v.co * 2; k = (1 - a * a) * (1 - b * b); v.co = Vector((a * w / 2 * (1 + .03 * (1 - c * c)), b * d / 2 * (1 + .03 * (1 - c * c)), c * h / 2 * (1 + puff * k)))
    o.rotation_euler = (rx, 0, ry); return finish(o, m, .12, 3, sub=1)

# ---------- room shell
W, BACK, FRONT = 21, -23, 17; WX0, WX1, WY0, WY1 = -9.5, 12.5, -.8, 16
box(2 * W, .3, FRONT - BACK, 0, FLOOR - .15, (FRONT + BACK) / 2, 'floor', 0, vertical=True); box(2 * W, .3, FRONT - BACK, 0, CEIL + .15, (FRONT + BACK) / 2, 'white', 0)
box(.4, CEIL - FLOOR, FRONT - BACK, -W - .2, (CEIL + FLOOR) / 2, (FRONT + BACK) / 2, 'wall', 0); box(.4, CEIL - FLOOR, FRONT - BACK, W + .2, (CEIL + FLOOR) / 2, (FRONT + BACK) / 2, 'wall', 0); box(2 * W, CEIL - FLOOR, .4, 0, (CEIL + FLOOR) / 2, FRONT + .2, 'wall', 0)
zb = BACK - .2
box(WX0 + W, CEIL - FLOOR, .4, (WX0 - W) / 2, (CEIL + FLOOR) / 2, zb, 'wall', 0); box(W - WX1, CEIL - FLOOR, .4, (WX1 + W) / 2, (CEIL + FLOOR) / 2, zb, 'wall', 0); box(WX1 - WX0, CEIL - WY1, .4, (WX0 + WX1) / 2, (CEIL + WY1) / 2, zb, 'wall', 0); box(WX1 - WX0, WY0 - FLOOR, .4, (WX0 + WX1) / 2, (WY0 + FLOOR) / 2, zb, 'wall', 0)
# windows: deep walnut frames, sashes, sill
for x in (WX0, (WX0 + WX1) / 2, WX1): box(.7, WY1 - WY0 + .8, 1.1, x, (WY0 + WY1) / 2, BACK + .1, 'walnut', .08)
for y in (WY0, WY1): box(WX1 - WX0 + 1.4, .7, 1.1, (WX0 + WX1) / 2, y, BACK + .1, 'walnut', .08)
box(WX1 - WX0 + 2.6, .35, 2.2, (WX0 + WX1) / 2, WY0 + .3, BACK + 1, 'walnut', .1)
for cx in (WX0 + 5.5, WX1 - 5.5):
    box(.3, WY1 - WY0, .5, cx, (WY0 + WY1) / 2, BACK - .1, 'walnut', .06); 
    for y in (4.8, 10.4): box(10.6, .3, .5, cx, y, BACK - .1, 'walnut', .06)
# half-raised slatted blind on the right window
for i in range(17): box(10.2, .05, .75, WX1 - 5.5, 15.4 - i * .32, BACK + .45, 'walnut', .02, rx=.45)
box(10.2, .22, .5, WX1 - 5.5, 15.4 - 17 * .32, BACK + .45, 'walnut', .06)
for x in (WX1 - 9, WX1 - 2): cyl(.025, 5.6, x, 12.7, BACK + .45, 'paper', n=8, bevel=0)
# panelling to desk height, with rail and skirting
def panel(x0, z0, x1, z1, top=1.9):
    L = math.hypot(x1 - x0, z1 - z0); a = math.atan2(-(z1 - z0), x1 - x0); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; nx, nz = math.sin(a), math.cos(a)
    f = lambda w, h, d, t, y, o, b=.05, v=None: box(w, h, d, cx + math.cos(a) * t + nx * o, y, cz - math.sin(a) * t + nz * o, 'walnut', b, ry=a, vertical=v)
    f(L, top - FLOOR, .15, 0, (top + FLOOR) / 2, .08, .0, True); f(L, .32, .5, 0, top, .25, .1); f(L, 1.1, .35, 0, FLOOR + .55, .2, .08); n = max(1, round(L / 5)); w = L / n
    for i in range(n + 1): f(.7, top - FLOOR, .16, -L / 2 + i * w, (top + FLOOR) / 2, .2, .04)
    for i in range(n): f(w - .7, .6, .16, -L / 2 + (i + .5) * w, top - .5, .2, .04); f(w - 1.7, top - FLOOR - 3.4, .14, -L / 2 + (i + .5) * w, (top + FLOOR) / 2 + .3, .18, .09, True)
panel(-W, FRONT, -W, BACK); panel(W, BACK, W, FRONT); panel(-W, BACK, WX0 - 1.4, BACK); panel(WX1 + 1.4, BACK, W, BACK); box(WX1 - WX0 + 1, WY0 - FLOOR, .15, (WX0 + WX1) / 2, (WY0 + FLOOR) / 2, BACK + .08, 'walnut', 0)
# cast iron radiator under the window
for i in range(16): box(.42, 4.4, 1.05, -4.6 + i * .56, FLOOR + 2.9, BACK + 1.2, 'iron', .18, seg=3)
for y in (.95, 4.9): cyl(.2, 9, -.4, FLOOR + y, BACK + 1.2, 'iron', rot=(0, math.pi / 2, 0))
# crown moulding
for a in ((2 * W, .5, 0, BACK + .3), ): box(a[0], .8, .6, a[2], CEIL - .4, a[3], 'white', .2)
for x in (-W + .3, W - .3): box(.6, .8, FRONT - BACK, x, CEIL - .4, (FRONT + BACK) / 2, 'white', .2)
box(24, .12, 17, 1, FLOOR + .06, -8, 'rug', .05)

# investigation board on the left wall, with a brass picture light
bz, bw, bh, by = -8.5, 17, 10.5, 9
box(.18, bh, bw, -W + .12, by, bz, 'cork', .02)
for s in (-1, 1): box(.55, .6, bw + 1.2, -W + .28, by + s * (bh / 2 + .3), bz, 'walnut', .1); box(.55, bh + .1, .6, -W + .28, by, bz + s * (bw / 2 + .3), 'walnut', .1)
for z in (bz - 4, bz + 4): cyl(.28, 3.6, -W + 2.3, by + bh / 2 + 1.9, z, 'brass', rot=(math.pi / 2, 0, 0)); tube([(-W, by + bh / 2 + 1.2, z), (-W + 1, by + bh / 2 + 2.5, z), (-W + 2.3, by + bh / 2 + 2.1, z)], .07, 'brass')
# bookcase on the right wall
z0, z1, d = -20.5, -6.5, 3; xb = W - d / 2
for z in (z0, (z0 + z1) / 2, z1): box(d, 23, .4, xb, FLOOR + 11.5, z, 'walnut', .05)
box(.1, 23, z1 - z0, W - .3, FLOOR + 11.5, (z0 + z1) / 2, 'walnut', 0); box(d + .4, .6, z1 - z0 + .9, xb, FLOOR + 23.1, (z0 + z1) / 2, 'walnut', .12)
for i in range(7):
    y = FLOOR + .4 + i * 3.7; box(d, .3, z1 - z0, xb, y, (z0 + z1) / 2, 'walnut', .04)
    if i == 6: continue
    for side in (0, 1):
        z = z0 + .35 + side * (z1 - z0) / 2; end = z + (z1 - z0) / 2 - .6
        while z < end - .4:
            t, h = random.uniform(.28, .75), random.uniform(1.9, 3.05)
            if random.random() < .1: z += random.uniform(.6, 1.6); continue
            box(random.uniform(1.6, 2.2), h, t, W - 1.75, y + .15 + h / 2, z + t / 2, random.choice(['burgundy', 'navy', 'bottle', 'ochre', 'leather', 'leather', 'black', 'card', 'paper']), .05, rx=random.choice([0, 0, 0, 0, .07])); z += t + .03
# filing cabinets
for i, x in enumerate((-17.6, -13.4)):
    box(4, 13, 5, x, FLOOR + 6.5, BACK + 3, 'cabinet', .1)
    for k in range(4): box(3.7, 3, .16, x, FLOOR + 1.75 + k * 3.15, BACK + 5.55, 'cabinet', .06); tube([(x - .6, FLOOR + 2.4 + k * 3.15, BACK + 5.6), (x - .5, FLOOR + 2.4 + k * 3.15, BACK + 5.95), (x + .5, FLOOR + 2.4 + k * 3.15, BACK + 5.95), (x + .6, FLOOR + 2.4 + k * 3.15, BACK + 5.6)], .07, 'steel'); box(1.2, .5, .06, x, FLOOR + 1.5 + k * 3.15, BACK + 5.66, 'paper', .01)
for k in range(5): box(3, .22 + .1 * (k % 2), 2.4, -13.4 + .12 * math.sin(k * 2), FLOOR + 13.2 + k * .3, BACK + 3, random.choice(['card', 'paper', 'burgundy']), .03, ry=.1 * math.sin(k * 3))
# coat stand with a hat
cyl(.18, 17, 16.8, FLOOR + 8.7, BACK + 2.6, 'walnut'); lathe([(2.1, 0), (2.1, .25), (.8, .6), (.25, 1.4), (.2, 2)], 16.8, FLOOR, BACK + 2.6, 'walnut')
for a in range(5): q = a * 2 * math.pi / 5; tube([(16.8, FLOOR + 15.6, BACK + 2.6), (16.8 + 1.1 * math.cos(q), FLOOR + 15.5, BACK + 2.6 + 1.1 * math.sin(q)), (16.8 + 1.5 * math.cos(q), FLOOR + 16.7, BACK + 2.6 + 1.5 * math.sin(q))], .1, 'walnut')
lathe([(1.75, .12), (1.7, 0), (1.15, .1), (.98, .2), (.92, .9), (.78, 1.35), (.4, 1.42), (0, 1.25)], 16.8, FLOOR + 17.1, BACK + 2.6, 'black', scale=(1, 1.15))

# leather armchair facing the desk
cx, cz = 1.6, -11.5; B = FLOOR
cushion(5.2, 1.7, 5, cx, B + 3.7, cz + .3, 'leather', puff=.35); box(6.4, 1.6, 5.6, cx, B + 2, cz, 'leather', .35, seg=4)
cushion(5.6, 7.4, 1.8, cx, B + 7.6, cz - 2.6, 'leather', rx=-.16, puff=.1)
for s in (-1, 1): cushion(1.5, 3.6, 5.6, cx + s * 3.3, B + 3.6, cz, 'leather', puff=.05); cyl(.85, 5.7, cx + s * 3.35, B + 5.5, cz + .05, 'leather', rot=(math.pi / 2, 0, 0), bevel=.2)
for a in (-1, 1):
    for b in (-1, 1): lathe([(.18, 0), (.3, .5), (.34, 1.25)], cx + a * 2.7, B, cz + b * 2.3, 'walnut', n=20)
for i in range(4):
    for k in range(3): bpy.ops.mesh.primitive_uv_sphere_add(radius=.13, location=P(cx - 1.95 + i * 1.3 + .0 * k, B + 6.2 + k * 1.5, cz - 1.55 - .24 * k)); finish(C.active_object, 'leather')

# ---------- desk
G = 'desk'
box(15.6, .5, 9.8, 0, -.26, 0, 'walnut', .12, seg=4); box(15, .25, 9.2, 0, -.62, 0, 'walnut', .05)
for s in (-1, 1): box(3.9, 6.6, 8.8, s * 5.4, FLOOR + 3.4, 0, 'walnut', .06, vertical=True); box(4.2, .5, 9, s * 5.4, FLOOR + .25, 0, 'walnut', .08)
box(7, 5, .3, 0, -3.2, -4.1, 'walnut', .04)
box(8.7, .05, 5.7, 0, .015, 1.25, 'pad', .02)
for a in (-1, 1): box(.09, .055, 5.5, a * 4.2, .02, 1.25, 'brass', .01); box(8.4, .055, .09, 0, .02, 1.25 + a * 2.7, 'brass', .01)
# banker's lamp (the glass shade is separate, so it can glow)
lx, lz = -5.3, -2.5
lathe([(0, .34), (.35, .33), (.5, .24), (.95, .2), (1.12, .13), (1.15, 0)], lx, 0, lz, 'brass'); cyl(.075, 3.1, lx, 1.75, lz, 'brass', r2=.06); lathe([(0, .5), (.16, .42), (.2, .25), (.12, .08), (.09, 0)], lx, .3, lz, 'brass'); lathe([(0, .3), (.1, .24), (.13, .12), (.08, 0)], lx, 3.25, lz, 'brass')
tube([(lx, 3.1, lz), (lx, 3.3, lz + .25), (lx, 3.05, lz + .55)], .05, 'brass')
for s in (-1, 1): cyl(.09, .1, lx + s * 1.36, 2.95, lz + .5, 'brass', rot=(0, math.pi / 2, 0))
tube([(lx + .5, 2.75, lz + .5), (lx + .5, 2.2, lz + .52), (lx + .5, 1.9, lz + .52)], .012, 'brass'); bpy.ops.mesh.primitive_uv_sphere_add(radius=.05, location=P(lx + .5, 1.87, lz + .52)); finish(C.active_object, 'brass')
# telephone
G = 'shade'; MATS['shade'] = ('paper', (.02, .2, .1), 5)
me = bpy.data.meshes.new('sh'); bm = bmesh.new(); prof = [(math.radians(a), .78 if abs(a) < 80 else .8) for a in range(-88, 89, 8)]; rows = []
for x_ in [-1.34, -1.3] + [i * .2 - 1.2 for i in range(13)] + [1.3, 1.34]:
    k = 1 - .1 * (abs(x_) > 1.32) - .02 * (abs(x_) > 1.25); rows.append([bm.verts.new(P(lx + x_, 2.42 + math.cos(a) * r * k * .86, lz + .55 + math.sin(a) * r * k)) for a, r in prof])
for a, b in zip(rows, rows[1:]):
    for i in range(len(prof) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
for e in (rows[0], rows[-1]): c_ = bm.verts.new(sum((v.co for v in e), Vector()) / len(e)); [bm.faces.new((e[i], e[i + 1], c_)) for i in range(len(e) - 1)]
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.035); bm.to_mesh(me); o = bpy.data.objects.new('sh', me); S.collection.objects.link(o); finish(o, 'shade'); G = 'desk'
px, pz, pr = -6.1, 1.3, .45; R = lambda x, z: (px + x * math.cos(pr) + z * math.sin(pr), pz - x * math.sin(pr) + z * math.cos(pr))
bpy.ops.mesh.primitive_cube_add(size=1, location=P(px, .5, pz)); o = C.active_object
for v in o.data.vertices: v.co = Vector((v.co.x * (1.9 if v.co.z < 0 else 1.0), v.co.y * (1.95 if v.co.z < 0 else .8) + (.22 if v.co.z > 0 else 0), v.co.z * .95))
o.rotation_euler = (0, 0, pr); finish(o, 'black', .22, 5)
x, z = R(0, .52); cyl(.52, .1, x, .72, z, 'steel', rot=(.66, 0, pr)); x, z = R(0, .56); cyl(.22, .12, x, .75, z, 'paper', rot=(.66, 0, pr))
for i in range(10):
    a = .5 + i * .5; u, v = math.cos(a) * .37, math.sin(a) * .37; x, z = R(u, .53 - v * .79); cyl(.07, .11, x, .74 + v * .613, z, 'black', n=20, rot=(.66, 0, pr))
a, b, c, d2 = (R(q, -.3) for q in (-1.05, -.55, .55, 1.05)); tube([(a[0], 1.12, a[1]), (b[0], 1.42, b[1]), (c[0], 1.42, c[1]), (d2[0], 1.12, d2[1])], .14, 'black')
for q in (a, d2): lathe([(0, .3), (.2, .28), (.33, .08), (.33, 0), (0, 0)], q[0], .9, q[1], 'black', n=32)
pts = [(px - 1.3 + math.cos(i * .8) * .085, .13 + math.sin(i * .8) * .07 + .25 * max(0, 1 - i / 25), pz + .2 + i * .02) for i in range(110)]; tube(pts, .025, 'black', 4)
# coffee, saucer, spoon
mx, mz = 5.5, 1.2; lathe([(0, .03), (.8, .06), (.98, .16), (1, .13), (.62, .0), (0, 0)], mx, .0, mz, 'white'); lathe([(0, .12), (.36, .12), (.46, .2), (.52, .95), (.55, .97), (.57, .94), (.5, .16), (.4, .06), (0, .06)], mx, .06, mz, 'white'); cyl(.5, .01, mx, .88, mz, 'coffee', bevel=0)
tube([(mx + .5, .82, mz), (mx + .9, .8, mz), (mx + .88, .4, mz), (mx + .47, .35, mz)], .055, 'white'); tube([(mx - .75, .15, mz + .35), (mx, .14, mz + .72), (mx + .75, .2, mz + .6)], .035, 'steel')
# books, papers and confidential files
for i, (m, w, d3, r) in enumerate((('burgundy', 3.1, 2.2, .18), ('navy', 2.9, 2.1, .05), ('leather', 2.6, 1.9, .3))): box(w, .42, d3, 5.6, .22 + i * .44, -2.9, m, .06, ry=r); box(w - .12, .32, d3 - .08, 5.66, .22 + i * .44, -2.86, 'paper', .02, ry=r)
for i in range(9): box(2.1, .014, 2.97, 2.9 + random.uniform(-.12, .12), .02 + i * .016, -2.9 + random.uniform(-.1, .1), 'paper', 0, ry=random.uniform(-.14, .14))
for i in range(3): box(2.5, .07, 3.2, -1.6 + i * .1, .05 + i * .09, -3 + i * .05, ['card', 'ochre', 'card'][i], .02, ry=.12 - i * .13)
# magnifying glass, pen, paper clips
gx, gz, gr = 3.55, 3.35, -.6; bpy.ops.mesh.primitive_torus_add(major_radius=.68, minor_radius=.075, major_segments=64, location=P(gx, .13, gz)); finish(C.active_object, 'brass'); hx, hz = gx + math.cos(gr) * 1.65, gz - math.sin(gr) * 1.65
cyl(.09, .28, gx + math.cos(gr) * .85, .13, gz - math.sin(gr) * .85, 'brass', rot=(0, math.pi / 2, gr)); cyl(.11, 1.45, hx, .13, hz, 'black', r2=.14, rot=(0, math.pi / 2, gr), bevel=.05)
cyl(.085, 1.7, -3.1, .15, 3.4, 'black', rot=(0, math.pi / 2, .5), r2=.075, bevel=.03); cyl(.09, .1, -3.0, .15, 3.35, 'brass', rot=(0, math.pi / 2, .5))
for i in range(5): x, z, r = 6.6 + random.uniform(-.4, .4), 3 + random.uniform(-.5, .5), random.uniform(0, 3); q = lambda u, v: (x + u * math.cos(r) - v * math.sin(r), .03, z + u * math.sin(r) + v * math.cos(r)); tube([q(-.2, .05), q(.18, .06), q(.2, -.05), q(-.15, -.06), q(-.17, .02), q(.1, .02)], .011, 'steel')

# ---------- join
def join(k):
    for x in C.selected_objects: x.select_set(False)
    for o in groups[k]: o.select_set(True)
    C.view_layer.objects.active = groups[k][0]; bpy.ops.object.join(); o = C.active_object; o.name = k; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
desk, room, shade = join('desk'), join('room'), join('shade')
print('triangles', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in (desk, room)}, flush=True)

# ---------- light
def emit(name, col, k): m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = k; n.links.new(e.outputs[0], n.nodes['Material Output'].inputs[0]); return m
def light(kind, loc, energy, col, **kw):
    l = bpy.data.lights.new(kind, kind); l.energy = energy; l.color = col; o = bpy.data.objects.new(kind, l); S.collection.objects.link(o); o.location = P(*loc)
    to = kw.pop('to', None)
    if to: o.rotation_euler = (P(*to) - P(*loc)).to_track_quat('-Z', 'Y').to_euler()
    for k, v in kw.items(): setattr(l, k, v)
    return o
city = light('AREA', ((WX0 + WX1) / 2, 7.5, BACK - 1.5), 9000, (.42, .62, .95), to=(0, 0, 0), size=22, shape='RECTANGLE', size_y=16)
street = light('AREA', (-4, -3, BACK - 3), 1500, (1, .55, .25), to=(0, 14, 0), size=12)
pics = [light('AREA', (-W + 2.3, by + bh / 2 + 1.6, z), 420, (1, .72, .42), to=(-W, by - 1, z), size=3.4, shape='RECTANGLE', size_y=.3) for z in (bz - 4, bz + 4)]
lamp = light('SPOT', (lx, 2.75, lz + .55), 5200, (1, .72, .4), to=(lx + 1.6, 0, lz + 2.2), spot_size=2.75, spot_blend=.6, shadow_soft_size=.45)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.01, .014, .02, 1)
S.render.engine = 'CYCLES'; cy = S.cycles; cy.device = 'CPU'; cy.max_bounces = 6; S.view_settings.view_transform = 'AgX'
if MODE == 'preview':
    # backdrop and glowing shade for the reference picture
    bpy.ops.mesh.primitive_plane_add(size=1, location=P(1.5, 7.6, BACK - 6)); o = C.active_object; o.scale = (60, 30, 1); o.rotation_euler = (math.pi / 2, 0, 0); o.data.materials.append(emit('sky', (.03, .05, .09), 1)); o.visible_shadow = False
    shade.data.materials[0] = emit('gl', (.02, .30, .12), .55); bpy.ops.mesh.primitive_cylinder_add(radius=.12, depth=2, location=P(lx, 2.62, lz + .55), rotation=(0, math.pi / 2, 0)); C.active_object.data.materials.append(emit('bulb', (1, .75, .45), 14)); C.active_object.visible_shadow = False; shade.visible_shadow = True
    cam = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', cam); S.collection.objects.link(c); S.camera = c; c.location = P(.3, 7.2, 13.5); c.rotation_euler = (P(-.6, 2.6, -8) - c.location).to_track_quat('-Z', 'Y').to_euler(); cam.lens = 24
    cy.samples = 48; cy.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 1000, 620; S.view_settings.exposure = .4; S.render.filepath = f'{OUT}/preview.png'; bpy.ops.render.render(write_still=True); sys.exit()

# ---------- bake: everything except the lamp's own beam, which stays live in the game
def lightmap(o, size, samples):
    C.view_layer.objects.active = o
    for x in C.selected_objects: x.select_set(False)
    o.select_set(True); o.data.uv_layers.new(name='Light'); o.data.uv_layers.active = o.data.uv_layers['Light']; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0025, area_weight=0, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    im = bpy.data.images.new(o.name, size, size, float_buffer=True, alpha=False)
    for m in o.data.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
    cy.samples = samples; b = S.render.bake; b.margin = 6; b.use_pass_color = False; b.use_pass_indirect = True
    for tag, lamp_on in (('a', False), ('b', True)):
        lamp.hide_render = not lamp_on
        for l in (city, street, *pics): l.hide_render = lamp_on
        w.node_tree.nodes['Background'].inputs[1].default_value = 0 if lamp_on else 1; b.use_pass_direct = not lamp_on
        bpy.ops.object.bake(type='DIFFUSE'); im.filepath_raw = f'{OUT}/{o.name}_{tag}.exr'; im.file_format = 'OPEN_EXR'; im.save(); print('baked', o.name, tag, flush=True)
    for m in o.data.materials: nd = m.node_tree.nodes; nd.remove(nd.active)
lightmap(desk, 1024, 300); lightmap(room, 1536, 220)
for l in (city, street, *pics, lamp): l.hide_render = False
w.node_tree.nodes['Background'].inputs[1].default_value = 1
# reflections: what the desk objects see around them
cam = bpy.data.cameras.new('e'); c = bpy.data.objects.new('e', cam); S.collection.objects.link(c); S.camera = c; c.location = P(0, 3.2, 2); c.rotation_euler = (math.pi / 2, 0, 0); cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'
cy.samples = 200; cy.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 512, 256; S.view_settings.view_transform = 'Raw'; S.render.image_settings.file_format = 'HDR'; S.render.filepath = f'{OUT}/office_env.hdr'; bpy.ops.render.render(write_still=True)
for o in (desk, room, shade): o.select_set(True)
for m in mats.values():  # the game assigns textures by material name, so the model stays small
    n = m.node_tree; n.nodes.clear(); b = n.nodes.new('ShaderNodeBsdfPrincipled'); t = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(b.outputs[0], t.inputs[0])
bpy.ops.export_scene.gltf(filepath=f'{OUT}/office_raw.glb', use_selection=True, export_apply=True, export_normals=True, export_tangents=False, export_materials='EXPORT', export_image_format='NONE')
import json; json.dump({k: {'set': v[0], 'tint': v[1], 'metal': v[3] if len(v) > 3 else 0} for k, v in MATS.items()}, open(f'{OUT}/materials.json', 'w'))
