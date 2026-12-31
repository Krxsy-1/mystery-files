"""Builds one character from MakeHuman parts. Usage: python3 human.py NAME DATA PACKS OUTDIR
DATA is mpfb2's src/mpfb/data folder, PACKS holds the unpacked asset packs. Recipes are in people.py."""
import sys, os, gzip, json, glob, math, re
import numpy as np, cv2
from people import PEOPLE
if re.fullmatch(r'[mf]\d[a-d]', sys.argv[1]): import extras  # daily and endless suspects
NAME, DATA, PACKS, OUT = sys.argv[1:5]; R = PEOPLE[NAME]; os.makedirs(OUT, exist_ok=True)
FU = f'{PACKS}/faceunits01/targets'

def obj(path):
    v, vt, faces, groups, g = [], [], [], [], ''
    for l in open(path, errors='ignore'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': v.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt': vt.append([float(x) for x in p[1:3]])
        elif p[0] == 'g': g = p[1] if len(p) > 1 else ''
        elif p[0] == 'f': faces.append([tuple(int(x) - 1 if x else -1 for x in (q.split('/') + ['', ''])[:2]) for q in p[1:]]); groups.append(g)
    return np.array(v), np.array(vt), faces, groups
def target(path):
    d = np.zeros((N, 3))
    for l in (gzip.open(path, 'rt') if path.endswith('.gz') else open(path)):
        p = l.split()
        if len(p) == 4 and p[0][0] != '#': d[int(p[0])] = [float(x) for x in p[1:]]
    return d
V0, VT, F, GR = obj(f'{DATA}/3dobjs/base.obj'); N = len(V0)
base = V0.copy()
for k, w in R['shape'].items(): base += w * (R.get('soft', 1) if '-old' in k and 'macro' in k else 1) * target(f'{DATA}/targets/{k}.target.gz')
if 'soft' in R:   # part way between young and old
    for k in [q for q in R['shape'] if '-old' in q and 'macro' in q]: base += (1 - R['soft']) * target(f"{DATA}/targets/{k.replace('-old', '-young')}.target.gz")
UNITS = {'blinkL': ['eyeBlinkLeft'], 'blinkR': ['eyeBlinkRight'], 'jaw': ['jawOpen'], 'smile': ['mouthSmileLeft', 'mouthSmileRight'], 'frown': ['mouthFrownLeft', 'mouthFrownRight'], 'pucker': ['mouthFunnel'], 'press': ['mouthPressLeft', 'mouthPressRight'], 'stretch': ['mouthStretchLeft', 'mouthStretchRight'], 'browUp': ['browInnerUp', 'browOuterUpLeft', 'browOuterUpRight'], 'browDown': ['browDownLeft', 'browDownRight'], 'wide': ['eyeWideLeft', 'eyeWideRight'], 'squint': ['eyeSquintLeft', 'eyeSquintRight', 'cheekSquintLeft', 'cheekSquintRight'], 'sneer': ['noseSneerLeft', 'noseSneerRight']}
find = lambda n: glob.glob(f'{FU}/**/{n}.target*', recursive=True)[0]
MORPH = {k: sum(target(find(n)) for n in v) for k, v in UNITS.items()}

class Fit:
    """A garment, hair or eye mesh whose points hang on triangles of the body, so it follows every shape and expression."""
    def __init__(s, folder):
        f = glob.glob(f'{PACKS}/{folder}/*.mhclo')[0]; s.dir = os.path.dirname(f); s.scale = {}; s.hide = set(); rows = []; mode = ''; s.mat = ''
        for l in open(f, errors='ignore'):
            p = l.split()
            if not p or p[0][0] == '#': continue
            if p[0] == 'obj_file': s.obj = p[1]
            elif p[0] == 'material': s.mat = p[1]
            elif p[0] in ('x_scale', 'y_scale', 'z_scale'): s.scale['xyz'.index(p[0][0])] = (int(p[1]), int(p[2]), float(p[3]))
            elif p[0] == 'verts': mode = 'v'
            elif p[0] == 'delete_verts': mode = 'd'
            elif mode == 'v' and re.match(r'^\d', p[0]): rows.append(([int(p[0])] * 3 + [1, 0, 0, 0, 0, 0]) if len(p) == 1 else [int(x) for x in p[:3]] + [float(x) for x in p[3:9]])
            elif mode == 'd' and re.match(r'^[\d-]', p[0]):
                q = l.split(); i = 0
                while i < len(q):
                    if i + 2 < len(q) and q[i + 1] == '-': s.hide.update(range(int(q[i]), int(q[i + 2]) + 1)); i += 3
                    else: s.hide.add(int(q[i])); i += 1
            elif mode and not re.match(r'^[\d-]', p[0]): mode = ''
        a = np.array(rows, float); s.i = a[:, :3].astype(int); s.w = a[:, 3:6]; s.o = a[:, 6:9]
        _, s.vt, s.f, _ = obj(f'{s.dir}/{s.obj}')
    def at(s, b):
        k = np.array([abs(b[s.scale[c][0], c] - b[s.scale[c][1], c]) / s.scale[c][2] if c in s.scale else 1 for c in range(3)])
        return (b[s.i] * s.w[..., None]).sum(1) + s.o * k
    def follow(s, d): return (d[s.i] * s.w[..., None]).sum(1)

# lower the arms: MakeHuman stands with its arms held out
W = json.load(open(f'{DATA}/rigs/standard/weights.default.json'))['weights']
def joint(n): return base[sorted({q[0] for f, g in zip(F, GR) if g == n for q in f})].mean(0)
def pose(P, wts):
    P = P.copy()
    for s, side in ((1, 'l'), (-1, 'r')):
        c, a = joint(f'joint-{side}-shoulder'), -s * math.radians(R.get('arms', 36)) * wts[side]; ca, sa = np.cos(a), np.sin(a); d = P - c
        P[:, 0], P[:, 1] = c[0] + d[:, 0] * ca - d[:, 1] * sa, c[1] + d[:, 0] * sa + d[:, 1] * ca
    return P
arm = {'l': np.zeros(N), 'r': np.zeros(N)}
for bone, l in W.items():
    if not re.search(r'\.(L|R)$', bone) or not re.match(r'(upperarm|lowerarm|wrist|metacarpal|finger|shoulder)', bone): continue
    for i, w in l: arm[bone[-1].lower()][i] += w * (.55 if bone.startswith('shoulder') else 1)

parts = {}   # name -> dict(v, vt, f, morphs)
centre = (joint('joint-l-eye') + joint('joint-r-eye')) / 2; low = centre[1] - R.get('cut', 4.6)
def part(name, P, vt, f, wts, mo, keep=None):
    Q = pose(P, wts); use = [q for q in f if all(Q[c[0], 1] > low for c in q) and (keep is None or keep(q))]
    ids = sorted({c[0] for q in use for c in q}); m = {i: n for n, i in enumerate(ids)}
    parts[name] = dict(v=Q[ids], vt=vt, f=[[(m[a], b) for a, b in q] for q in use], mo={k: d[ids] for k, d in mo.items() if np.abs(d[ids]).max() > .004})
hairkeep = None; hide = set(); collar = centre[1] - 2.15
fits = {k: Fit(p) for k, p in R['parts'].items()}
for k, x in fits.items():
    if k in ('hat', 'suit'): hide |= x.hide
body = [f for f, g in zip(F, GR) if g == 'body']
slim = base.copy()   # the neck narrows below the collar line so it never pokes through a shirt
t = np.clip((centre[1] - 1.5 - slim[:, 1]) / .45, 0, 1); c = joint('joint-neck'); q = 1 - (1 - R.get('neck', .8)) * t * (3 - 2 * t) * t
slim[:, 0] = c[0] + (slim[:, 0] - c[0]) * q; slim[:, 2] = c[2] + (slim[:, 2] - c[2]) * q
part('skin', slim, VT, body, arm, MORPH, lambda q: any(base[c[0], 1] > collar and abs(base[c[0], 0]) < .7 for c in q) or not all(c[0] in hide for c in q))
hatlow = None
if 'hat' in fits:   # hair inside the hat is left out, so none of it can poke through
    HP = fits['hat'].at(base); rim = HP[np.abs(HP[:, 0]) > np.abs(HP[:, 0]).max() * .8, 1].mean() if 'trilby' in R['parts']['hat'] else np.percentile(HP[:, 1], 22)
    hatlow = lambda p, rim=rim: rim + .12
    side = max(np.abs(HP[(HP[:, 1] > rim) & (HP[:, 1] < rim + .5), 0]).max() * (.8 if 'trilby' in R['parts']['hat'] else 1), .5)
for k, x in fits.items():
    P = x.at(base); w = {s: (arm[s][x.i] * x.w).sum(1).clip(0, 1) for s in arm}; mo = {n: x.follow(d) for n, d in MORPH.items()} if k in ('brows', 'lashes', 'tache', 'teeth', 'tongue', 'beard') else {}
    if k in R.get('squash', {}):   # a closer cut: hair drawn in towards the skull
        c = centre + np.array([0, .25, -.75]); P = c + (P - c) * R['squash'][k]
    if k in R.get('widen', {}): P = P.copy(); P[:, 0] *= R['widen'][k]
    if k == 'hair' and hatlow is not None: hairkeep = lambda q, P=P: any(P[c[0], 1] < hatlow(P[c[0]]) for c in q)
    if k in R.get('puff', {}): c = P.mean(0); P = c + (P - c) * R['puff'][k]
    if k in R.get('tilt', {}): c = P.mean(0); a = math.radians(R['tilt'][k]); d = P - c; P = c + np.stack([d[:, 0], d[:, 1] * math.cos(a) - d[:, 2] * math.sin(a), d[:, 1] * math.sin(a) + d[:, 2] * math.cos(a)], 1)
    if k in R.get('move', {}): P = P + np.array(R['move'][k])
    if k == 'suit' and 'collar' in R:   # draw the collar in towards the neck
        t = np.clip((P[:, 1] - (centre[1] - 2.35)) / .5, 0, 1) * np.clip((1.3 - np.abs(P[:, 0])) / .4, 0, 1); q = 1 - (1 - R['collar']) * t; c = joint('joint-neck'); P = P.copy(); P[:, 0] = c[0] + (P[:, 0] - c[0]) * q; P[:, 2] = c[2] + (P[:, 2] - c[2]) * q
    if k == 'hat' and R.get('pinch'):   # crease the crown like a fedora
        lo, hi = P[:, 1].min(), P[:, 1].max(); h = np.clip((P[:, 1] - lo) / (hi - lo) - .45, 0, 1) / .55; c = P.mean(0); d = P - c; r = np.abs(d[:, 2]).max(); P = P.copy(); P[:, 0] = c[0] + d[:, 0] * (1 - R['pinch'] * h * np.clip(d[:, 2] / r * 1.6 + .25, 0, 1)); P[:, 1] -= .17 * np.exp(-(d[:, 0] / .34) ** 2) * np.clip(h * 1.5 - .5, 0, 1)
    if k == 'eyes':
        for s, sg in (('eyeL', 1), ('eyeR', -1)): part(s, P, x.vt, x.f, w, {}, lambda q, sg=sg: P[q[0][0], 0] * sg > 0 and not all(x.vt[c[1], 0] > .86 and x.vt[c[1], 1] < .14 for c in q))   # skip the clear outer shell
    else: part(k, P, x.vt, x.f, w, mo, hairkeep if k == 'hair' and hatlow is not None else None)

if 'scarf' in R:   # two loose turns of knitted cloth and one hanging end
    c = joint('joint-neck'); V, T, FF = [], [], []
    def cloth(path, wide, thick, name):
        n, m = len(path), 14; o0 = len(V)
        for i, (p, out) in enumerate(path):
            up = np.array([0, 1, 0]) if name == 'turn' else np.array([1, 0, 0]); 
            for j in range(m): a = j / m * 2 * math.pi; fold = 1 + .16 * math.sin(a * 5 + i * .35); V.append(p + up * math.cos(a) * wide * fold + out * math.sin(a) * thick * fold); T.append((i * .32, j / m * 3))
        for i in range(n - 1):
            for j in range(m): a, b = o0 + i * m + j, o0 + i * m + (j + 1) % m; FF.append([(q, q) for q in (b, b + m, a + m, a)])
    neck = np.array([c[0], 0, c[2] + .06])
    for y, rx, rz, tilt, ph in ((-1.98, .98, 1.02, .30, .4), (-1.66, .82, .88, .20, 2.4)):
        cloth([(neck + np.array([math.sin(t) * rx, centre[1] + y - math.cos(t) * tilt + .05 * math.sin(3 * t + ph), math.cos(t) * rz]), np.array([math.sin(t), 0, math.cos(t)])) for t in np.linspace(0, 2 * math.pi, 57)], .27, .17, 'turn')
    cloth([(neck + np.array([.30 + .10 * u, centre[1] - 2.25 - 2.1 * u, 1.06 + .30 * math.sin(u * 2.2)]), np.array([0, 0, 1.0])) for u in np.linspace(0, 1, 16)], .34, .10, 'end')
    parts['scarf'] = dict(v=np.array(V), vt=np.array(T), f=FF, mo={})

import bpy, bmesh
bpy.ops.wm.read_factory_settings(use_empty=True); C = bpy.context; S = C.scene
K = R.get('size', 1.0); conv = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1) * K     # Blender is z up
obs = {}; org = centre
for n, p in parts.items():
    v = p['v'] - org; o0 = np.zeros(3)
    if n in ('eyeL', 'eyeR'): o0 = (v.min(0) + v.max(0)) / 2; v = v - o0
    me = bpy.data.meshes.new(n); me.from_pydata(conv(v).tolist(), [], [[c[0] for c in q] for q in p['f']]); uv = me.uv_layers.new(name='UVMap')
    li = [c[1] for q in p['f'] for c in q]; uv.data.foreach_set('uv', p['vt'][li].astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); m = bpy.data.materials.new(n); me.materials.append(m)
    o = bpy.data.objects.new(n, me); o.location = conv(o0[None])[0]; S.collection.objects.link(o); obs[n] = o
    if p['mo']:
        o.shape_key_add(name='Basis')
        for k, d in p['mo'].items(): s = o.shape_key_add(name=k); s.data.foreach_set('co', (conv(v) + conv(d)).astype(np.float32).ravel())
thin = {**{n: 6500 / len(obs[n].data.polygons) for n in ('hat', 'hair', 'suit', 'glasses') if n in obs and len(obs[n].data.polygons) > 6500}, **R.get('thin', {})}
for n, r in thin.items():
    if len(obs[n].data.polygons) > 3000: C.view_layer.objects.active = obs[n]; q = obs[n].modifiers.new('d', 'DECIMATE'); q.ratio = r; bpy.ops.object.modifier_apply(modifier='d')
# soft contact shadows, kept in the vertex colours
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 12 if R.get('quick') else 48; w_ = bpy.data.worlds.new('w'); S.world = w_; w_.light_settings.distance = 1.1
for n in ('lashes', 'tache', 'brows', 'beard', 'glasses'):
    if n in obs: obs[n].visible_diffuse = obs[n].visible_shadow = False; obs[n].hide_render = True
for n in ('skin', 'suit', 'hat', 'hair', 'eyeL', 'eyeR', 'teeth', 'tongue', 'scarf'):
    if n not in obs: continue
    o = obs[n]; a = o.data.color_attributes.new('Color', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = a; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o
    try: bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    except Exception as e: print('AO', n, e)
for n, lo in (('skin', .42), ('teeth', .45), ('tongue', .4), ('eyeL', .8), ('eyeR', .8), ('hair', .3), ('suit', .3), ('hat', .35), ('scarf', .3)):   # never let a crease go fully black
    if n in obs: a = obs[n].data.color_attributes['Color'].data; q = np.zeros(len(a) * 4, np.float32); a.foreach_get('color', q); q = q.reshape(-1, 4); q[:, :3] = lo + (1 - lo) * q[:, :3]; q[:, 3] = 1; a.foreach_set('color', q.ravel())
for o in obs.values(): o.hide_render = False
bpy.ops.export_scene.gltf(filepath=f'{OUT}/{NAME}_raw.glb', export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_morph=True, export_morph_normal=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_yup=True)
print(NAME, {n: (len(o.data.vertices), len(o.data.polygons)) for n, o in obs.items()}, 'eye gap', parts['eyeL']['v'][:, 0].mean() * 2)

# textures
def rd(p): return cv2.imread(p, cv2.IMREAD_UNCHANGED)
def save(im, n, size, q=88):
    h, w = im.shape[:2]; s = size / max(h, w)
    if s < 1: im = cv2.resize(im, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{OUT}/{NAME}_{n}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, q])
def normal(h, k):
    h = h.astype(np.float32) / 255; dx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) * k; dy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) * k; l = np.sqrt(dx * dx + dy * dy + 1); return ((np.dstack([1 / l, dy / l, -dx / l]) * .5 + .5) * 255).astype(np.uint8)
from textures_people import run
if 'lips' in R:   # lip colour goes exactly where the lip shapes move the skin
    lip = sum(np.linalg.norm(target(f'{DATA}/targets/mouth/mouth-{q}lip-volume-incr.target.gz'), axis=1) for q in ('lower', 'upper')); lip = np.clip(lip / np.percentile(lip[lip > .001], 80) * 1.3 - .35, 0, 1); LM = np.zeros((1024, 1024), np.float32)
    for q in body:
        w = np.mean([lip[c[0]] for c in q])
        if w > .02: cv2.fillPoly(LM, [np.array([[VT[c[1], 0] * 1024, (1 - VT[c[1], 1]) * 1024] for c in q]).round().astype(np.int32)], float(w))
    R['lipmask'] = cv2.GaussianBlur(LM, (0, 0), 2.2)
run(R, NAME, PACKS, rd, save, normal, fits)
if 'dyes' in R:   # the same person in every coat and hair colour
    for kind, field, keep in (('coat', 'coat', ('suit_c',)), ('hair', 'hairc', ('hair_c', 'tache_c', 'beard_c', 'brows_c'))):
        for word, rgb in R['dyes'][kind].items():
            run({**R, field: rgb}, f'{NAME}_{word}', PACKS, rd, lambda im, n, size, q=88: n in keep and cv2.imwrite(f'{OUT}/{NAME}_{word}_{n}.webp', cv2.resize(im, (size, round(im.shape[0] * size / im.shape[1])), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 86]), normal, fits)
