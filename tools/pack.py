"""Turns a bake into the small files the game loads. Usage: python3 pack.py TEXDIR BAKEDIR SKYLINE OUTDIR
Light maps are stored as sRGB WebP divided by a range; the range goes in office.json."""
import os, sys, json, shutil
import OpenEXR, cv2, numpy as np
from PIL import Image
TEX, BAKE, SKY, OUT = sys.argv[1:5]; os.makedirs(OUT, exist_ok=True)
info = {'materials': json.load(open(f'{BAKE}/materials.json')), 'light': {}}
info['materials'].pop('shade', None)
info['materials']['cabinet']['tint'] = [.034, .05, .042]  # the bake lifts half-metal paint, so the game uses a darker coat
BIG = {'walnut', 'floor', 'pad'}
for s in sorted({m['set'] for m in info['materials'].values()}):
    for k in 'cnr':
        n = (1024 if k != 'r' else 512) if s in BIG else (512 if k != 'r' else 256)
        im = Image.open(f'{TEX}/{s}_{k}.webp').convert('RGB'); im.resize((n, n), Image.LANCZOS).save(f'{OUT}/{s}_{k}.webp', quality=80 if k == 'n' else 78, method=6)
def exr(f):
    ch = OpenEXR.File(f).channels(); rgb = next((v.pixels for k, v in ch.items() if k in ('RGB', 'RGBA')), None)
    return (np.stack([ch[c].pixels for c in 'RGB'], -1) if rgb is None else rgb[..., :3]).astype(np.float32)
def srgb(x): return np.where(x <= .0031308, x * 12.92, 1.055 * np.power(np.maximum(x, 1e-9), 1 / 2.4) - .055)
for part in ('desk', 'room'):
    a, b = (exr(f'{BAKE}/{part}_{t}.exr') for t in 'ab')
    maps = {'off': a, 'on': a + b}
    for k, m in maps.items():
        l = np.log1p(np.nan_to_num(m).clip(0) * 60).astype(np.float32); l = cv2.bilateralFilter(cv2.medianBlur(l, 3), 7, .22, 2.5); maps[k] = np.expm1(l) / 60
    top = float(np.percentile(maps['on'].max(-1), 99.7)); info['light'][part] = top
    for k, m in maps.items(): Image.fromarray((srgb((m / top).clip(0, 1)) * 255 + np.random.rand(*m.shape)).clip(0, 255).astype(np.uint8)).save(f'{OUT}/{part}_{k}.webp', quality=88, method=6)
shutil.copy(SKY, f'{OUT}/skyline.webp'); shutil.copy(f'{BAKE}/office_env.hdr', f'{OUT}/env.hdr')
json.dump(info, open(f'{OUT}/office.json', 'w'), separators=(',', ':')); print(info['light'], sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) // 1024, 'KB')
