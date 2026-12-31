"""Recolours and shrinks a character's textures."""
import glob, numpy as np, cv2
def tint(im, rgb, gain, a=None):
    l = im[..., :3].astype(np.float32).mean(-1) / 255; l = l / max(np.median(l if a is None or (a > 128).sum() < 50 else l[a > 128]), .02); l = np.minimum(l, 1.7) if max(rgb) < .006 else l; c = np.array(rgb[::-1], np.float32); lin = l[..., None] ** gain * c; s = np.where(lin <= .0031308, lin * 12.92, 1.055 * np.power(lin.clip(1e-6), 1 / 2.4) - .055); return (s.clip(0, 1) * 255).astype(np.uint8)
def tone(im, k):   # lighter or darker skin, leaving the brightest and darkest spots alone
    f = im.astype(np.float32) / 255; return ((1 - (1 - f) ** np.array(k[::-1], np.float32)).clip(0, 1) * 255).astype(np.uint8) if min(k) >= 1 else (f * np.array(k[::-1], np.float32) * 255).astype(np.uint8)
def even(im, k): m = np.median(im[..., :3].reshape(-1, 3), 0); return (m + (im[..., :3].astype(np.float32) - m) * k).clip(0, 255).astype(np.uint8)
def zone(shape, x0, x1, y0, y1): h, w = shape[:2]; m = np.zeros((h, w), bool); m[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)] = True; return m
# where each garment's cloth, shirt and tie sit in its texture: x from, x to, y from, y to
ZONES = {'jacket_and_bowtie': dict(shirt=[(.74, 1, 0, .22)], tie=[(.79, .97, .23, .44)], keep=[(.82, .92, .56, .75)]), 'suit_tie_and_jacket': dict(shirt=[(.75, 1, 0, .21)], tie=[(.75, 1, .215, .56)], keep=[(.84, .94, .56, .66)]),
    'female_suit': dict(shirt=[(.62, 1, 0, .30)], keep=[(.72, 1, .30, 1)]), 'double-breasted': dict(shirt=[(.42, .80, .05, .20)], tie=[(.44, .53, .175, .32)], keep=[(.8, 1, 0, .2)]),
    'dinner_jacket': dict(coat=[(0, .165, 0, .39), (.33, .66, 0, .385), (.38, .67, .67, 1), (.16, .24, .38, .44)], shirt=[(.46, .61, .385, .67)], tie=[(.62, .84, .87, 1)], rest=True)}
def dress(im, folder, R):
    c = im[..., :3]; z = next((v for k, v in ZONES.items() if k in folder), {}); area = lambda n: np.any([zone(c.shape, *q) for q in z.get(n, [])], 0) if z.get(n) else np.zeros(c.shape[:2], bool)
    shirt, tie, keep = area('shirt'), area('tie'), area('keep'); cloth = area('coat') if z.get('rest') else ~(shirt | tie | keep)
    knit = 'sweater' in folder or 'coverall' in folder; med = np.median(c[cloth & (c.max(-1) > 25)].reshape(-1, 3), 0); plain = np.where((cloth & (c.max(-1) > 25))[..., None], c, med).astype(np.float32); plain = (med + (plain - med) * (1 if knit else .5)).clip(0, 255).astype(np.uint8)
    out = np.where(cloth[..., None], tint(plain, R['coat'], .9), (c * .55).astype(np.uint8)); out = np.where((shirt & (c.min(-1) > 120))[..., None], np.array([206, 212, 214], np.uint8), out)
    if tie.any(): out = np.where(tie[..., None], tint(even(c, .35), R['tie'], .8), out)
    return out.astype(np.uint8)
def run(R, NAME, PACKS, rd, save, normal, fits):
    sk = rd(glob.glob(f"{PACKS}/{R['skin']}/*.png")[0])[..., :3]; print('skin', sk.shape); sk = tone(sk, R['tone']) if 'tone' in R else sk
    if 'lipmask' in R: m = cv2.resize(R['lipmask'], sk.shape[1::-1])[..., None] * .62; f = sk.astype(np.float32); l = f.mean(-1, keepdims=True); l = l / max(float((l * m).sum() / max(m.sum(), 1)), 1); sk = (f * (1 - m) + (np.array(R['lips'][::-1], np.float32) * l) * m).clip(0, 255).astype(np.uint8)
    save(sk, 'skin_c', 2048 if NAME == 'viktor' else 1536, 84)
    g = cv2.cvtColor(sk, cv2.COLOR_BGR2GRAY); hp = g.astype(np.float32) - cv2.GaussianBlur(g, (0, 0), sk.shape[0] / 170); rng = np.random.default_rng(4); pore = cv2.GaussianBlur(rng.standard_normal(g.shape).astype(np.float32), (0, 0), 1.3) * 9
    save(normal((128 + hp * 1.5 + pore).clip(0, 255).astype(np.uint8), 2.6), 'skin_n', 1024, 80)
    ey = rd(glob.glob(f"{PACKS}/makehuman_system_assets_cc0/eyes/materials/{R['eye']}_eye.png")[0])[..., :3]
    if NAME != 'viktor': gr = ey.mean(-1, keepdims=True); w = np.clip((gr - 95) / 50, 0, 1) * .6; ey = (ey * (1 - w) + gr * 1.02 * w).clip(0, 255).astype(np.uint8)
    save(ey, 'eye_c', 512, 90)
    for k, x in fits.items():
        if k == 'eyes': continue
        d = [f for f in glob.glob(f'{x.dir}/*.png') + glob.glob(f'{x.dir}/*.jpg') if not any(q in f.lower() for q in ('norm', 'spec', 'bump', '_hn'))]
        if not d: print('no texture', k, x.dir); continue
        im = rd(d[0]); a = im[..., 3:] if im.ndim == 3 and im.shape[2] == 4 else None
        if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
        print(k, d[0].split('/')[-1], im.shape)
        c = im[..., :3]
        if NAME != 'viktor':
            H = R.get('hairc')
            if k == 'brows': c = tint(c, tuple(x * (.4 if max(H) > .1 else 1) for x in H), .8, a[..., 0] if a is not None else None)
            if k in ('hair', 'tache', 'beard'): c = tint(c, H, .85, a[..., 0] if a is not None else None)
            if k == 'glasses': c = tint(even(c, .3), R['frame'], .6)
            if k == 'hat': c = tint(np.full_like(c, 90) if 'maga' in x.dir else c, R['felt'], .8)
            if k == 'suit': c = dress(im, x.dir, R)
            if k == 'glasses' and 'modern' in x.dir and a is not None: a = np.where(a < 250, 26, a).astype(np.uint8) if R.get('clear') else np.maximum(a, 235)
        if k in R.get('grey', ()): c = tint(c, {'brows': (.10, .095, .09), 'tache': (.085, .083, .08), 'hair': (.17, .16, .15)}[k], .8)
        if NAME == 'viktor' and k == 'hat': c = tint(c, R['felt'], .9)
        if NAME == 'viktor' and k == 'suit':
            hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV); warm = ((hsv[..., 1] > 90) & ((hsv[..., 0] < 28) | (hsv[..., 0] > 165))); white = c.min(-1) > 135; med = np.median(c.reshape(-1, 3), 0); flat = np.where((white | warm)[..., None], med, med + (cv2.GaussianBlur(c, (0, 0), 7).astype(np.float32) - med) * .25).clip(0, 255).astype(np.uint8); t = tint(flat, R['coat'], .75); c = np.where(white[..., None], c, t); wt = tint(im[..., :3], R['tie'], .5); c = np.where(warm[..., None], wt, c)
        save(np.dstack([c, a]) if a is not None else c, f'{k}_c', 1024 if k in ('suit', 'hair') else 512, 86)
        n = [f for f in glob.glob(f'{x.dir}/*.png') if any(q in f.lower() for q in ('norm', '_hn'))]
        b = [f for f in glob.glob(f'{x.dir}/*.png') if 'bump' in f.lower()]
        if n and k in ('hat', 'hair', 'suit') and not (k == 'hair' and 'braided' in x.dir and False): save(rd(n[0])[..., :3], f'{k}_n', 1024 if k == 'hair' else 512, 82)
        elif b:
            q = rd(b[0]); q = q if q.ndim == 2 else cv2.cvtColor(q[..., :3], cv2.COLOR_BGR2GRAY); q = cv2.GaussianBlur(cv2.resize(q, (1024, 1024)), (0, 0), 2.2).astype(np.float32); yy, xx = np.mgrid[:1024, :1024]; weave = (((xx + yy) // 2) % 4 < 2) * 2.5 + rng.standard_normal((1024, 1024)) * 4; save(normal((q * .5 + 64 + weave).clip(0, 255).astype(np.uint8), 2.4), f'{k}_n', 1024, 80)
    if 'scarf' in R:
        y, x = np.mgrid[:256, :256].astype(np.float32); knit = (np.abs(((x / 16 + np.abs((y / 16) % 1 - .5)) % 1) - .5) * 2); knit = cv2.GaussianBlur(knit, (0, 0), 1.2)
        save(tint(np.repeat((110 + knit * 90)[..., None], 3, -1).astype(np.uint8), R['scarf'], 1), 'scarf_c', 256); save(normal((knit * 255).astype(np.uint8), 2.2), 'scarf_n', 256)
