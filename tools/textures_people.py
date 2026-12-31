"""Recolours and shrinks a character's textures."""
import glob, numpy as np, cv2
def tint(im, rgb, gain):
    l = im[..., :3].astype(np.float32).mean(-1) / 255; l = l / max(np.median(l), .02); c = np.array(rgb[::-1], np.float32); lin = l[..., None] ** gain * c; s = np.where(lin <= .0031308, lin * 12.92, 1.055 * np.power(lin.clip(1e-6), 1 / 2.4) - .055); return (s.clip(0, 1) * 255).astype(np.uint8)
def run(R, NAME, PACKS, rd, save, normal, fits):
    sk = rd(glob.glob(f"{PACKS}/{R['skin']}/*.png")[0])[..., :3]; print('skin', sk.shape); save(sk, 'skin_c', 2048, 86)
    g = cv2.cvtColor(sk, cv2.COLOR_BGR2GRAY); hp = g.astype(np.float32) - cv2.GaussianBlur(g, (0, 0), sk.shape[0] / 170); rng = np.random.default_rng(4); pore = cv2.GaussianBlur(rng.standard_normal(g.shape).astype(np.float32), (0, 0), 1.3) * 9
    save(normal((128 + hp * 1.5 + pore).clip(0, 255).astype(np.uint8), 2.6), 'skin_n', 1024, 80)
    save(rd(glob.glob(f"{PACKS}/makehuman_system_assets_cc0/eyes/materials/{R['eye']}_eye.png")[0]), 'eye_c', 512, 90)
    for k, x in fits.items():
        if k == 'eyes': continue
        d = [f for f in glob.glob(f'{x.dir}/*.png') if not any(q in f.lower() for q in ('norm', 'spec', 'bump', '_hn'))]
        if not d: print('no texture', k, x.dir); continue
        im = rd(d[0]); a = im[..., 3:] if im.ndim == 3 and im.shape[2] == 4 else None
        if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
        print(k, d[0].split('/')[-1], im.shape)
        c = im[..., :3]
        if k in R.get('grey', ()): c = tint(c, {'brows': (.10, .095, .09), 'tache': (.085, .083, .08), 'hair': (.17, .16, .15)}[k], .8)
        if k == 'hat': c = tint(c, R['felt'], .9)
        if k == 'suit':
            hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV); warm = ((hsv[..., 1] > 90) & ((hsv[..., 0] < 28) | (hsv[..., 0] > 165))); white = c.min(-1) > 135; med = np.median(c.reshape(-1, 3), 0); flat = np.where((white | warm)[..., None], med, med + (cv2.GaussianBlur(c, (0, 0), 7).astype(np.float32) - med) * .25).clip(0, 255).astype(np.uint8); t = tint(flat, R['coat'], .75); c = np.where(white[..., None], c, t); wt = tint(im[..., :3], R['tie'], .5); c = np.where(warm[..., None], wt, c)
        save(np.dstack([c, a]) if a is not None else c, f'{k}_c', 1024 if k in ('suit', 'hair') else 512, 86)
        n = [f for f in glob.glob(f'{x.dir}/*.png') if any(q in f.lower() for q in ('norm', '_hn'))]
        b = [f for f in glob.glob(f'{x.dir}/*.png') if 'bump' in f.lower()]
        if n and k in ('hat', 'hair'): save(rd(n[0])[..., :3], f'{k}_n', 1024 if k == 'hair' else 512, 82)
        elif b:
            q = rd(b[0]); q = q if q.ndim == 2 else cv2.cvtColor(q[..., :3], cv2.COLOR_BGR2GRAY); q = cv2.GaussianBlur(cv2.resize(q, (1024, 1024)), (0, 0), 2.2).astype(np.float32); yy, xx = np.mgrid[:1024, :1024]; weave = (((xx + yy) // 2) % 4 < 2) * 2.5 + rng.standard_normal((1024, 1024)) * 4; save(normal((q * .5 + 64 + weave).clip(0, 255).astype(np.uint8), 2.4), f'{k}_n', 1024, 80)
