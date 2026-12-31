"""Turns the baked scenes into the small files the game loads.
Usage: python3 pack_scenes.py TEXDIR BAKEDIR OUTDIR GLTF_TRANSFORM ROOM [ROOM ...]"""
import os, sys, json, shutil, subprocess
import OpenEXR, numpy as np
from pyoidn import denoise
from PIL import Image
TEX, BAKE, OUT, GT, *ROOMS = sys.argv[1:]; os.makedirs(OUT, exist_ok=True)
OFFICE = {'walnut', 'floor', 'leather', 'rug', 'paper', 'metal', 'cork'}; BIG = {'tile', 'porcelain', 'plaster', 'paving', 'concrete'}
EXPOSURE = {'parlour': .95, 'kitchen': .75, 'laundry': .95, 'hostel': .95, 'compound': .75, 'lab': .9}
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.power(np.maximum(x, 1e-9), 1 / 2.4) - .055)
for room in ROOMS:
    I = json.load(open(f'{BAKE}/{room}.json')); ch = OpenEXR.File(f'{BAKE}/{room}.exr').channels(); rgb = next((v.pixels for k, v in ch.items() if k in ('RGB', 'RGBA')), None)
    m = (np.stack([ch[c].pixels for c in 'RGB'], -1) if rgb is None else rgb[..., :3]).astype(np.float32)
    m = denoise(np.ascontiguousarray(np.nan_to_num(m).clip(0)), filter_type='RTLightmap').clip(0)
    I['range'] = float(np.percentile(m.max(-1), 99.6)); I['exposure'] = EXPOSURE[room]
    Image.fromarray((srgb((m / I['range']).clip(0, 1)) * 255 + np.random.rand(*m.shape)).clip(0, 255).astype(np.uint8)).save(f'{OUT}/{room}_light.webp', quality=86, method=6)
    for n, v in I['materials'].items(): v['tint'] = [round(x, 3) for x in v['tint']]
    json.dump(I, open(f'{OUT}/{room}.json', 'w'), separators=(',', ':'), ensure_ascii=False); shutil.copy(f'{BAKE}/{room}_env.hdr', f'{OUT}/{room}_env.hdr')
    for s in {v['set'] for v in I['materials'].values()} - OFFICE:
        for k in 'cnr':
            if os.path.exists(f'{OUT}/{s}_{k}.webp'): continue
            n = (1024 if k != 'r' else 512) if s in BIG else (512 if k != 'r' else 256); Image.open(f'{TEX}/{s}_{k}.webp').convert('RGB').resize((n, n), Image.LANCZOS).save(f'{OUT}/{s}_{k}.webp', quality=80 if k == 'n' else 78, method=6)
    t = f'{BAKE}/{room}_t.glb'; subprocess.run([GT, 'weld', f'{BAKE}/{room}_raw.glb', t], check=True, stdout=subprocess.DEVNULL); subprocess.run([GT, 'meshopt', t, f'{OUT}/{room}.glb', '--level', 'high', '--quantize-position', '16', '--quantize-normal', '10', '--quantize-texcoord', '14'], check=True, stdout=subprocess.DEVNULL)
    print(room, round(I['range'], 2), os.path.getsize(f'{OUT}/{room}.glb') // 1024, 'KB model', os.path.getsize(f'{OUT}/{room}_light.webp') // 1024, 'KB light', flush=True)
