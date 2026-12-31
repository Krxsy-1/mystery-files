"""Builds one crime scene, bakes its light and exports it for the game.
Usage: python3 scenes.py TEXDIR OUTDIR ROOM [preview|bake]     ROOM: parlour kitchen laundry hostel compound lab
1 unit is about 58 cm. The floor is y = 0, the room is 11 wide and 10 deep, and the detective stands at (0, 2.45, 4.2) looking towards -z."""
import sys, os
ROOM, WHAT = sys.argv[3], (sys.argv + ['preview'])[4]; sys.argv = [sys.argv[0], sys.argv[1], sys.argv[2], WHAT]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'office.py')).read().split('# ---------- room shell')[0])
import json, contextlib, numpy as np
from mathutils import noise as mnoise
random.seed(sum(map(ord, ROOM))); MOVERS = ('fridge', 'boxlid', 'wrap', 'potlid', 'cold', 'drawer'); groups = {'room': [], 'glow': [], 'hide': [], 'pivot': [], **{m: [] for m in MOVERS}}; G = 'room'; SAY, WINDOWS, LAMPS = [], [], []
MATS = {
    'walnut': ('walnut', (1, 1, 1), 2.6), 'pine': ('walnut', (2.6, 2.3, 2.0), 2.2), 'boards': ('floor', (1, 1, 1), 3.4), 'leather': ('leather', (1.5, 1.25, 1.1), 1.3), 'wool': ('rug', (1.3, 1.3, 1.3), 2.6), 'papers': ('paper', (1, 1, 1), 1.5),
    'steel': ('brushed', (.56, .57, .58), 2.4, 1), 'chrome': ('metal', (.62, .63, .65), 1.5, 1), 'iron': ('metal', (.05, .052, .056), 1.5, .5), 'black': ('metal', (.02, .021, .023), 1.6, 0), 'brass': ('metal', (.62, .42, .18), 1.5, 1), 'white': ('metal', (.74, .75, .75), 1.8, 0), 'cream': ('metal', (.62, .57, .45), 1.8, 0),
    'red': ('metal', (.36, .025, .03), 1.6, 0), 'blue': ('metal', (.03, .10, .30), 1.6, 0), 'green': ('metal', (.02, .13, .06), 1.6, 0), 'grey': ('metal', (.18, .19, .2), 1.8, 0), 'yellow': ('metal', (.55, .36, .03), 1.6, 0), 'glassy': ('metal', (.012, .02, .016), 1.4, 0), 'amber': ('metal', (.11, .03, .006), 1.4, 0),
    'tile': ('tile', (1, 1, 1), 3.2), 'porcelain': ('porcelain', (1, 1, 1), 2.1), 'plaster': ('plaster', (.80, .82, .78), 4.6), 'greenwall': ('plaster', (.27, .37, .33), 4.6), 'bluewall': ('plaster', (.34, .46, .56), 4.6), 'creamwall': ('plaster', (.80, .70, .52), 4.6), 'dado': ('plaster', (.10, .16, .15), 4.6), 'ceiling': ('ceiling', (.9, .9, .9), 4.4),
    'concrete': ('concrete', (1, 1, 1), 3.4), 'block': ('tile', (.36, .35, .33), 5.2), 'paving': ('paving', (1, 1, 1), 3.4), 'zinc': ('zinc', (.9, .9, .9), 3), 'leaf': ('leaf', (1, 1, 1), .9), 'bark': ('cork', (.35, .28, .22), 1.2), 'card': ('paper', (.40, .255, .14), 1.6),
    'linen': ('cloth', (.72, .72, .74), 1.5), 'plum': ('cloth', (.17, .035, .075), 1.5), 'navy': ('cloth', (.035, .06, .15), 1.5), 'denim': ('cloth', (.09, .14, .24), 1.2), 'olive': ('cloth', (.14, .17, .08), 1.5), 'ankara': ('cloth', (.62, .28, .04), 1.2), 'rose': ('cloth', (.45, .16, .19), 1.4), 'net': ('cloth', (.62, .68, .72), 1.5), 'char': ('cloth', (.05, .052, .058), 1.4), 'teal': ('cloth', (.03, .19, .19), 1.4), 'tarp': ('cloth', (.17, .19, .21), 2.4),
}
GLOW = {'warm': ((1, .72, .38), 5), 'tube': ((.86, .95, 1), 4), 'pink': ((1, .12, .5), 5), 'indigo': ((.14, .24, 1), 5), 'screen': ((.25, .5, 1), 1.6), 'cold': ((.75, .9, 1), 3), 'ember': ((1, .22, .03), 5), 'lime': ((.1, 1, .3), 3), 'redlamp': ((1, .04, .02), 3)}
for k, (c, s) in GLOW.items(): MATS[k] = ('glow', c, 1, 0, s)
_mat = mat
def mat(n):
    if n not in GLOW: return _mat(n)
    if n not in mats:
        m = mats[n] = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*GLOW[n][0], 1); e.inputs[1].default_value = GLOW[n][1]; t.links.new(e.outputs[0], t.nodes['Material Output'].inputs[0])
    return mats[n]
_finish = finish
def finish(o, m, *a, **k):
    global G; was = G
    if m in GLOW: G = 'glow'
    o = _finish(o, m, *a, **k); G = was; return o

# ---------- furniture placement: build round the origin, then move the whole piece; `say` makes it tappable
@contextlib.contextmanager
def at(x=0, z=0, ry=0, y=0, say=None, tilt=None):
    n = {k: len(v) for k, v in groups.items()}; yield
    M = Matrix.Translation(P(x, y, z)) @ Matrix.Rotation(ry, 4, 'Z') @ (Matrix.Rotation(tilt[1], 4, tilt[0]) if tilt else Matrix()); new = [o for k in n for o in groups[k][n[k]:]]; C.view_layer.update()
    for o in new: o.matrix_world = M @ o.matrix_world
    C.view_layer.update()
    if say: SAY.append((say, [o for o in new if o.type == 'MESH']))
@contextlib.contextmanager
def mover(name, x=0, y=0, z=0):
    """Everything made inside belongs to one part that opens in the game, turning or sliding from the point given."""
    global G; was = G; e = bpy.data.objects.new('pivot_' + name, None); S.collection.objects.link(e); e.location = P(x, y, z); groups['pivot'].append(e); G = name; yield; G = was
def ribbon(pts, w, m, thick=.02):
    """A bent strip: straps, cables under tape, belts."""
    return tube(pts, w, m)
def fold(x0, x1, y0, y1, z, m, waves=7, amp=.09, depth=None, nx=140, ny=26, seed=0, gather=0):
    """Hanging cloth with real folds, facing z."""
    me = bpy.data.meshes.new('f'); vs, fs = [], []
    for j in range(ny + 1):
        v = j / ny
        for i in range(nx + 1):
            u = i / nx; w = math.sin((u * waves + .35 * math.sin(u * 9 + seed) + .1 * v) * 2 * math.pi) * amp * (.45 + .55 * v) + .06 * mnoise.noise((u * 5 + seed, v * 3, seed)); pull = (u - .5) * gather * math.sin(v * math.pi)
            vs.append(P(x0 + (x1 - x0) * (u - pull), y1 + (y0 - y1) * v + .012 * math.sin(u * waves * 6.28), z + w))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    me.from_pydata(vs, [], fs); o = bpy.data.objects.new('f', me); S.collection.objects.link(o); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = .02; return finish(o, m)
def drape(w, d, h, m, x=0, z=0, y=0, over=.55, seed=0, wrinkle=.05, n=70, side=1.0):
    """A sheet lying on a mattress and falling over its edges."""
    me = bpy.data.meshes.new('d'); vs, fs = [], []; W, D = w + 2 * over, d + 2 * over
    for j in range(n + 1):
        for i in range(n + 1):
            px, pz = (i / n - .5) * W, (j / n - .5) * D; ex, ez = max(0, abs(px) - w / 2), max(0, abs(pz) - d / 2); e = max(ex, ez); k = min(e, .12)
            cx = math.copysign(min(abs(px), w / 2) + (k * .8 if ex else 0) * side, px); cz = math.copysign(min(abs(pz), d / 2) + (k * .8 if ez else 0) * side, pz)
            q = mnoise.noise((px * 1.1 + seed, pz * 1.1, seed)) + .5 * mnoise.noise((px * 2.7, pz * 2.7 + seed, seed)); rip = .05 * math.sin((px if ez > ex else pz) * 11 + seed) * min(1, e * 3)
            cx += math.copysign(rip, px) * (ex > 0); cz += math.copysign(rip, pz) * (ez > 0); vs.append(P(x + cx, y + h - max(0, e - .05) + wrinkle * q * (1 if e == 0 else .3), z + cz))
    for j in range(n):
        for i in range(n): a = j * (n + 1) + i; fs.append((a, a + n + 1, a + n + 2, a + 1))
    me.from_pydata(vs, [], fs); o = bpy.data.objects.new('d', me); S.collection.objects.link(o); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = .035; return finish(o, m)
def heap(w, h, d, x, y, z, m, seed=0, rough=.35):
    """A dropped shirt, a sack, a bin bag."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1, location=P(x, y, z)); o = C.active_object
    for v in o.data.vertices:
        c = v.co.normalized(); q = mnoise.noise(c * 1.7 + Vector((seed, 0, 0))) + .6 * abs(mnoise.noise(c * 4.1 + Vector((0, seed, 0)))) + .3 * abs(mnoise.noise(c * 9 + Vector((seed, seed, 0)))); r = 1 + rough * q; v.co = Vector((c.x * w / 2 * r, c.y * d / 2 * r, max(-.0, c.z) * h * r))
    return finish(o, m)
def pillow(w, d, h, x, y, z, m, ry=0, rx=0, seed=0):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=30, size=2, location=(0, 0, 0)); o = C.active_object; bm = bmesh.new(); bm.from_mesh(o.data); top = [v for v in bm.verts]; g = bmesh.ops.duplicate(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:]); low = [e for e in g['geom'] if isinstance(e, bmesh.types.BMVert)]; bmesh.ops.reverse_faces(bm, faces=[e for e in g['geom'] if isinstance(e, bmesh.types.BMFace)])
    for s, vs in ((1, top), (-1, low)):
        for v in vs:
            a, b = v.co.x, v.co.y; k = max(0, (1 - a ** 4) * (1 - b ** 4)) ** .55; pin = 1 - .10 * (a * a) * (1 - b * b) - .0; pin2 = 1 - .10 * (b * b) * (1 - a * a); q = .12 * mnoise.noise((a * 2 + seed, b * 2, s)); v.co = Vector((a * w / 2 * pin2, b * d / 2 * pin, s * h / 2 * k * (1 + q)))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002); bm.to_mesh(o.data); o.location = P(x, y, z); o.rotation_euler = (rx, 0, ry); return finish(o, m)

# ---------- everyday things
def shell(floor, wall, side=None, ceil='plaster', h=5, w=11, d=10, dado=None, skirt=None, gap=None):
    box(w, .1, d + 4, 0, -.05, 1.5, floor, 0)
    if gap: a, b, t = gap; box(a + w / 2, h, .1, (a - w / 2) / 2, h / 2, -d / 2 - .05, wall, 0); box(w / 2 - b, h, .1, (b + w / 2) / 2, h / 2, -d / 2 - .05, wall, 0); box(b - a, h - t, .1, (a + b) / 2, (h + t) / 2, -d / 2 - .05, wall, 0)
    else: box(w, h, .1, 0, h / 2, -d / 2 - .05, wall, 0)
    for s in (-1, 1): box(.1, h, d + 4, s * (w / 2 + .05), h / 2, 1.5, side or wall, 0)
    if ceil: box(w, .1, d + 4, 0, h + .05, 1.5, ceil, 0)
    global G; was = G; G = 'hide'; box(w, h, .1, 0, h / 2, 7.05, wall, 0); G = was
    if dado: box(w, 1.7, .03, 0, .85, -d / 2 + .015, dado, .005); [box(.03, 1.7, d + 2, s * (w / 2 - .015), .85, 1, dado, .005) for s in (-1, 1)]
    if skirt: e = gap[0] - .16 if gap else w / 2; box(e + w / 2, .26, .07, (e - w / 2) / 2, .13, -d / 2 + .035, skirt, .02); [box(.07, .26, d + 2, s * (w / 2 - .035), .13, 1, skirt, .02) for s in (-1, 1)]
def window(x, y, z, w, h, ry=0, frame='white', bars=False, louvre=False, energy=60, col=(.32, .5, .95)):
    with at(x, z, ry, y):
        for s in (-1, 1): box(.12, h + .2, .2, s * (w / 2 + .03), 0, .04, frame, .02); box(w + .2, .12, .2, 0, s * (h / 2 + .03), .04, frame, .02)
        box(.07, h, .1, 0, 0, .03, frame, .015); box(w + .5, .09, .36, 0, -h / 2 - .12, .14, frame, .02)
        if louvre: [box(w, .012, .24, 0, -h / 2 + .16 + i * .26, .05, 'chrome', .004, rx=-.6) for i in range(int(h / .26))]
        if bars: [cyl(.022, h, -w / 2 + (i + .5) * w / 7, 0, .16, 'iron', n=12) for i in range(7)]; [box(w, .04, .02, 0, q * h / 3, .16, 'iron', .005) for q in (-.5, .5)]
    WINDOWS.append({'p': [x, y, z], 'w': w, 'h': h, 'r': ry})
    f = (math.sin(ry), math.cos(ry)); light('AREA', (x + f[0] * .3, y, z + f[1] * .3), energy, col, to=(x + f[0] * 4, y - 2.2, z + f[1] * 4), size=w, shape='RECTANGLE', size_y=h)
def bottle(x, z, m='glassy', y=0, lie=None, label='papers', s=1):
    pts = [(0, 0), (.085, 0), (.095, .02), (.095, .34), (.085, .40), (.036, .50), (.033, .62), (.042, .625), (.042, .655), (0, .655)]
    with at(x, z, lie or random.random() * 6, y + (.095 * s if lie is not None else 0), tilt=('X', math.pi / 2) if lie is not None else None): lathe([(r * s, h * s) for r, h in pts], 0, 0, 0, m, 32); lathe([(.0965 * s, .1 * s), (.0965 * s, .28 * s)], 0, 0, 0, label, 32); lathe([(0, .66 * s), (.045 * s, .66 * s), (.047 * s, .62 * s)], 0, 0, 0, 'brass', 20)
def cup(x, z, y=0, m='red', lie=None):
    with at(x, z, lie or 0, y + (.1 if lie is not None else 0), tilt=('X', 1.45) if lie is not None else None): lathe([(0, .01), (.075, .01), (.075, 0), (.08, 0), (.112, .255), (.118, .262), (.112, .265), (.105, .25), (.072, .02), (0, .02)], 0, 0, 0, m, 36)
def bucket(x, z, m, r=.38, h=.62):
    with at(x, z): lathe([(0, 0), (r * .8, 0), (r - .008, h - .05), (r + .035, h - .05), (r + .04, h), (r - .03, h), (r * .75, .05), (0, .05)], 0, 0, 0, m, 48); tube([(-r, h - .06, 0), (-r * .9, h * .62, r * .75), (0, h * .42, r * 1.02), (r * .9, h * .62, r * .75), (r, h - .06, 0)], .013, 'chrome')
def plastic_chair(x, z, ry, m='white', say=None, y=0):
    with at(x, z, ry, y, say=say):
        cushion(.86, .07, .82, 0, .78, 0, m, puff=-.3)
        for sx in (-1, 1):
            for sz, k in ((1, .06), (-1, -.12)): tube([(sx * .36, .76, sz * .34), (sx * .39, .4, sz * .37 + k * .5), (sx * .42, 0, sz * .4 + k)], .042, m, 6)
            tube([(sx * .4, .78, -.36), (sx * .45, 1.2, -.42), (sx * .44, 1.24, .1), (sx * .42, 1.2, .34), (sx * .4, .8, .36)], .04, m, 10)
        for i in range(5): tube([(-.28 + i * .14, .78, -.37), (-.28 + i * .14, 1.25, -.45), (-.26 + i * .13, 1.66, -.52)], .034, m, 6)
        tube([(-.42, .82, -.37), (-.42, 1.5, -.5), (-.2, 1.74, -.55), (.2, 1.74, -.55), (.42, 1.5, -.5), (.42, .82, -.37)], .045, m, 12)
def stand_fan(x, z, ry, say=None, blade='teal', h=2.3):
    with at(x, z, ry, say=say):
        lathe([(0, .09), (.1, .1), (.38, .05), (.42, .02), (.42, 0), (0, 0)], 0, 0, 0, 'black'); cyl(.03, h - .1, 0, h / 2, 0, 'chrome', n=20); cyl(.045, .6, 0, .4, 0, 'black', n=20); box(.2, .34, .14, 0, h - .42, .02, 'black', .04); lathe([(0, -.16), (.1, -.15), (.15, 0), (.13, .16), (0, .18)], 0, h, -.12, 'black'); groups[G][-1].rotation_euler = (math.pi / 2, 0, 0)
        for zc, k in ((.14, 1), (-.06, -1)):
            for i in range(30): a = i * math.pi / 15; tube([(math.cos(a) * .1, h + math.sin(a) * .1, zc + .05 * k), (math.cos(a) * .4, h + math.sin(a) * .4, zc + .045 * k), (math.cos(a) * .62, h + math.sin(a) * .62, .04)], .0065, 'chrome', 4)
            for r in (.1, .35, .52): ring(r, .008, 0, h, zc + (.05 - .05 * (r > .5)) * k, 'chrome')
        ring(.63, .018, 0, h, .04, 'chrome'); cyl(.08, .03, 0, h, .2, 'white', rot=(math.pi / 2, 0, 0), n=30)
        for i in range(3):
            a = i * 2.094 + .5; blade_(math.cos(a) * .3, h + math.sin(a) * .3, .05, a, blade)
def ring(r, t, x, y, z, m, axis='z'):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=t, major_segments=64, minor_segments=10, location=P(x, y, z), rotation=(math.pi / 2, 0, 0) if axis == 'z' else (0, 0, 0)); return finish(C.active_object, m)
def blade_(x, y, z, a, m, l=.5, w=.34):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=P(x, y, z)); o = C.active_object; o.scale = (l / 2, .012, w / 2); o.rotation_euler = (.3, -a, 0); return finish(o, m)
def bulb(x, y, z, drop=.7, energy=70, col=(1, .72, .4), m='warm', shade=None):
    tube([(x, y + drop, z), (x + .01, y + drop / 2, z), (x, y, z)], .012, 'black'); cyl(.05, .13, x, y - .04, z, 'black', n=20); lathe([(0, -.25), (.07, -.22), (.1, -.14), (.07, -.04), (.04, 0)], x, y - .08, z, m, 28)
    if shade: lathe([(.07, .05), (.12, .03), (.42, -.22), (.43, -.24), (.41, -.22), (.11, .02), (.06, .04)], x, y - .02, z, shade)
    light('POINT', (x, y - .42, z), energy, col, shadow_soft_size=.12)
def tube_light(x, y, z, ry=0, energy=120, col=(.8, .92, 1), l=2.1, on=True):
    with at(x, z, ry, y): box(l + .1, .07, .16, 0, .05, 0, 'white', .02); cyl(.034, l, 0, -.02, 0, 'tube' if on else 'white', rot=(0, math.pi / 2, 0), n=16); [box(.05, .13, .1, s * (l / 2 + .02), 0, 0, 'white', .015) for s in (-1, 1)]
    if on: light('AREA', (x, y - .1, z), energy, col, to=(x + .001, 0, z), size=l, shape='RECTANGLE', size_y=.12)
def door(x, z, ry, w=1.6, h=3.6, m='walnut', open_=0, say=None, frame='walnut'):
    with at(x, z, ry, say=say):
        for s in (-1, 1): box(.16, h + .1, .24, s * (w / 2 + .08), h / 2, 0, frame, .02)
        box(w + .32, .16, .24, 0, h + .13, 0, frame, .02)
        with at(-w / 2, .02, open_):
            box(w, h, .08, w / 2, h / 2, 0, m, .015)
            for yy_, hh in ((h * .26, h * .36), (h * .72, h * .40)):
                for s in (-1, 1): box(w * .68, hh, .03, w / 2, yy_, s * .045, m, .025)
            for s in (-1, 1): lathe([(0, 0), (.06, 0), (.06, .02), (.03, .04), (.03, .09), (.065, .12), (.05, .17), (0, .18)], w - .14, h * .47, s * .04, 'brass', 28); groups[G][-1].rotation_euler = (math.pi / 2 * s, 0, 0)
def carton(x, y, z, w, h, d, ry=0): box(w, h, d, x, y + h / 2, z, 'card', .012, ry=ry); box(w * 1.002, .004, .09, x, y + h + .002, z, 'cream', 0, ry=ry)
def slipper(x, y, z, ry, m='blue', strap='black'):
    """A rubber slipper: footbed, sole and two straps from the toe post."""
    with at(x, z, ry, y):
        me = bpy.data.meshes.new('s'); bm = bmesh.new(); n = 40; rings = []
        for h, k in ((0, .94), (.012, 1), (.075, 1), (.09, .95)):
            rr = []
            for i in range(n): a = 2 * math.pi * i / n; c, q = math.cos(a), math.sin(a); wd = .155 + .035 * c - .03 * math.exp(-((c + .1) / .35) ** 2); rr.append(bm.verts.new((c * .44 * k, q * wd * k + .02 * c, h + .02 * max(0, -c))))
            rings.append(rr)
        for a, b in zip(rings, rings[1:]):
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); bm.to_mesh(me); o = bpy.data.objects.new('s', me); S.collection.objects.link(o); finish(o, m)
        for s in (-1, 1): tube([(.27, .085, -.02), (.2, .2, s * .05 - .01), (.02, .2, s * .13), (-.1, .085, s * .145)], .02, strap, 8)
def light(kind, loc, energy, col, **kw):
    l = bpy.data.lights.new(kind, kind); l.energy = energy; l.color = col; o = bpy.data.objects.new(kind, l); S.collection.objects.link(o); o.location = P(*loc); to = kw.pop('to', None)
    if to: o.rotation_euler = (P(*to) - P(*loc)).to_track_quat('-Z', 'Y').to_euler()
    for k, v in kw.items(): setattr(l, k, v)
    LAMPS.append(o); return o
WORLD = (.01, .012, .018)

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rooms.py')).read()); SET[ROOM]()

# ---------- join and record what can be tapped
C.view_layer.update(); boxes = []
for text, objs in SAY:
    c = [o.matrix_world @ v.co for o in objs for v in o.data.vertices]; lo = [min(p[i] for p in c) for i in range(3)]; hi = [max(p[i] for p in c) for i in range(3)]; boxes.append({'t': text, 'lo': [round(v, 2) for v in (lo[0], lo[2], -hi[1])], 'hi': [round(v, 2) for v in (hi[0], hi[2], -lo[1])]})
def join(k):
    if not groups[k]: return None
    for x in C.selected_objects: x.select_set(False)
    for o in groups[k]: o.select_set(True)
    C.view_layer.objects.active = groups[k][0]; bpy.ops.object.join(); o = C.active_object; o.name = k; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
def pick(o):
    for x in C.selected_objects: x.select_set(False)
    o.select_set(True); C.view_layer.objects.active = o
def layout(objs, res):
    """Light map layout: each object is unwrapped alone, scaled by its real size, then the pieces are packed in rows."""
    items = []
    for o in objs:
        pick(o); o.data.uv_layers.new(name='Light'); o.data.uv_layers.active = o.data.uv_layers['Light']; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.004, area_weight=0, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
        d = o.data; uv = np.zeros(len(d.loops) * 2, np.float32); d.uv_layers['Light'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); uv -= uv.min(0); d.calc_loop_triangles(); t = np.zeros(len(d.loop_triangles) * 3, np.int32); d.loop_triangles.foreach_get('loops', t); q = uv[t.reshape(-1, 3)]; a, b = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]; flat = np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]).sum() / 2; s = o.matrix_world.to_scale(); real = sum(f.area for f in d.polygons) * abs(s.x * s.y)
        near = min((o.matrix_world @ Vector(c) - e).length for c in o.bound_box for e in EYES); uv *= math.sqrt(real / max(flat, 1e-9)) * min(1.6, max(.7, 6.5 / max(near, 1)) if real < 30 else 1); items.append([o, uv, *uv.max(0)])
    items.sort(key=lambda i: -i[3]); pad = 3.0; k = 260.0
    while True:   # the largest scale, in texels per unit, at which every row fits
        x = y = pad; row = 0; at_ = []
        for o, uv, w_, h_ in items:
            a, b = max(w_ * k, 2) + pad, max(h_ * k, 2) + pad
            if x + a > res: x = pad; y += row; row = 0
            at_.append((x, y)); x += a; row = max(row, b)
        if y + row <= res and max(i[2] for i in items) * k + 2 * pad <= res: break
        k *= .985
    for (o, uv, w_, h_), (x, y) in zip(items, at_): o.data.uv_layers['Light'].data.foreach_set('uv', ((uv * k + [x, y]) / res).astype(np.float32).ravel()); o.data.uv_layers.active = o.data.uv_layers['UVMap']
    print('light map', round(k), 'texels a unit', len(items), 'objects', flush=True)
EYES = [P(*e) for e in [(0, 2.45, 4.2), *STATIONS.get(ROOM, {}).values()]]
def split(o):
    """The camera turns but never moves, so faces that point away from it can never be seen. They still block light, but are not exported."""
    M = o.matrix_world; N = M.to_3x3().inverted().transposed(); back = [p.index for p in o.data.polygons if all((N @ p.normal).dot(e - M @ p.center) <= 0 for e in EYES)]
    if not back: return True
    h = o.copy(); h.data = o.data.copy(); S.collection.objects.link(h); groups['hide'].append(h); back = set(back)
    for x, drop in ((o, True), (h, False)): bm = bmesh.new(); bm.from_mesh(x.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if (f.index in back) == drop], context='FACES'); bm.to_mesh(x.data); bm.free()
    return len(o.data.polygons) > 0
if MODE == 'bake': C.view_layer.update(); groups['room'] = [o for o in groups['room'] if split(o)]
total = lambda: sum(len(p.vertices) - 2 for o in groups['room'] for p in o.data.polygons)
if total() > 150000:   # thin out only what is dense
    big = [o for o in groups['room'] if len(o.data.polygons) > 900]; n = sum(len(p.vertices) - 2 for o in big for p in o.data.polygons); ratio = max(.12, 1 - (total() - 150000) / n)
    for o in big: pick(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = ratio; bpy.ops.object.modifier_apply(modifier='d')
parts = [m for m in MOVERS if groups[m]]; PIV = {e.name[6:]: [round(v, 3) for v in (e.matrix_world.translation.x, e.matrix_world.translation.z, -e.matrix_world.translation.y)] for e in groups['pivot']}
if MODE == 'bake': layout(groups['room'] + [o for m in parts for o in groups[m]], 2048)
room, glow, hide = join('room'), join('glow'), join('hide'); moving = [join(m) for m in parts]
if glow: glow.visible_diffuse = glow.visible_shadow = False
tris = {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in (room, glow) if o}; print('triangles', tris, flush=True)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*WORLD, 1)
S.render.engine = 'CYCLES'; cy = S.cycles; cy.device = 'CPU'; cy.max_bounces = 6; cy.sample_clamp_indirect = 6; S.view_settings.view_transform = 'AgX'
if MODE == 'preview':
    for q in WINDOWS: bpy.ops.mesh.primitive_plane_add(size=1, location=P(q['p'][0], q['p'][1], q['p'][2])); o = C.active_object; o.scale = (q['w'], q['h'], 1); o.rotation_euler = (math.pi / 2, 0, q['r']); o.data.materials.append(emit_ := bpy.data.materials.new('sky')); emit_.use_nodes = True; e = emit_.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (.03, .05, .1, 1); emit_.node_tree.links.new(e.outputs[0], emit_.node_tree.nodes['Material Output'].inputs[0]); o.visible_shadow = o.visible_diffuse = False
    cam = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', cam); S.collection.objects.link(c); S.camera = c; cam.lens = 20; cy.samples = 24; cy.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 560, 560; S.view_settings.exposure = .3
    for n, e in STATIONS.get(ROOM, {}).items(): c.location = P(*e); c.rotation_euler = (P(*LOOK[n]) - c.location).to_track_quat('-Z', 'Y').to_euler(); cam.lens = 32; S.render.filepath = f'{OUT}/{ROOM}_{n}.png'; bpy.ops.render.render(write_still=True)
    c.location = P(0, 2.45, 4.6); c.rotation_euler = (P(0, 1.75, -2) - c.location).to_track_quat('-Z', 'Y').to_euler(); cam.lens = 20
    cy.samples = 40; cy.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 1100, 660; S.view_settings.exposure = .3; S.render.filepath = f'{OUT}/{ROOM}.png'; bpy.ops.render.render(write_still=True); sys.exit()

# ---------- bake
pick(room); room.data.uv_layers.active = room.data.uv_layers['Light']
im = bpy.data.images.new(ROOM, 2048, 2048, float_buffer=True, alpha=False)
every = {m.name: m for o in (room, *moving) for m in o.data.materials}.values()
for m in every: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
cy.samples = 40
for m in every: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0   # bare metal takes no diffuse light, so it would bake black
b = S.render.bake; b.margin = 3; b.use_pass_color = False; b.use_pass_indirect = b.use_pass_direct = True
# lids are lifted away while the room is baked, so the insides get light; the drawer is baked pulled out
aside = [o for o in moving if o.name in ('boxlid', 'wrap', 'potlid', 'drawer')]; slide = next((o for o in moving if o.name == 'drawer'), None)
for o in (room, *moving):
    for q in aside: q.hide_render = o is room
    if slide: slide.location = P(0, 0, .62) if o is slide else P(0, 0, 0); C.view_layer.update()
    pick(o); o.data.uv_layers.active = o.data.uv_layers['Light']; b.use_clear = o is room; bpy.ops.object.bake(type='DIFFUSE')
if slide: slide.location = P(0, 0, 0); C.view_layer.update()
im.filepath_raw = f'{OUT}/{ROOM}.exr'; im.file_format = 'OPEN_EXR'; im.save(); print('baked', ROOM, flush=True)
for m in every: nd = m.node_tree.nodes; nd.remove(nd.active)
for n, m in mats.items():
    if n not in GLOW: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = MATS[n][3] if len(MATS[n]) > 3 else 0
for l in LAMPS: l.visible_camera = True   # the lamps themselves belong in the reflections
cam = bpy.data.cameras.new('e'); c = bpy.data.objects.new('e', cam); S.collection.objects.link(c); S.camera = c; c.location = P(0, 1.9, .5); c.rotation_euler = (math.pi / 2, 0, 0); cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'
cy.samples = 160; cy.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 256, 128; S.view_settings.view_transform = 'Raw'; S.render.image_settings.file_format = 'HDR'; S.render.filepath = f'{OUT}/{ROOM}_env.hdr'; bpy.ops.render.render(write_still=True)
for x in C.selected_objects: x.select_set(False)
for o in (room, glow, *moving):
    if o: o.select_set(True)
for m in mats.values(): n = m.node_tree; n.nodes.clear(); b = n.nodes.new('ShaderNodeBsdfPrincipled'); t = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(b.outputs[0], t.inputs[0])
bpy.ops.export_scene.gltf(filepath=f'{OUT}/{ROOM}_raw.glb', use_selection=True, export_apply=True, export_normals=True, export_tangents=False, export_materials='EXPORT', export_image_format='NONE')
used = {m.name for o in (room, glow, *moving) if o for m in o.data.materials}
json.dump({'movers': PIV, 'say': boxes, 'windows': WINDOWS, 'glow': {k: [*v[0], v[1]] for k, v in GLOW.items() if k in used}, 'materials': {k: {'set': v[0], 'tint': v[1], 'metal': v[3] if len(v) > 3 else 0} for k, v in MATS.items() if k in used and k not in GLOW}}, open(f'{OUT}/{ROOM}.json', 'w'))
