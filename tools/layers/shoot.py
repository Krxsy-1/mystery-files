"""Photographs the ten everyday suspects and packs each one's layers into a single sheet.
Usage: EXTRAS=folder-from-extras.py npx vite --config tools/layers/vite.config.js   then   python3 shoot.py OUTDIR [m0 f0 ...]"""
import sys, io, base64, json
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
W, H, COLS = 240, 269, 8; CO, HA = ['red', 'blue', 'green', 'yellow'], ['black', 'ginger', 'blonde', 'grey']
ORDER = ['face', 'eyes-glasses', 'eyes-sunglasses', 'hat-cap', 'hat-fedora', 'hat-beanie'] + [f'coat-{n}-{c}' for n in ('none', 'tie', 'bow', 'scarf') for c in CO] + [f'hair-{h}-{c}' for h in ('none', 'cap', 'fedora', 'beanie') for c in HA] + [f'face-{f}-{c}' for f in ('beard', 'moustache') for c in HA]
RED = {'m1': .62, 'm2': .66, 'f1': .62, 'f3': .6}   # these skins photograph too red under the studio lamp
def calm(im): a = np.asarray(im).astype(np.float32); g = a[..., :3] @ np.array([.3, .59, .11], np.float32); k = RED[who]; a[..., :3] = g[..., None] * (1.06, 1.0, .95) * (1 - k) + a[..., :3] * k; return Image.fromarray(a.clip(0, 255).astype(np.uint8))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for who in sys.argv[2:] or [f'{g}{i}' for g in 'mf' for i in range(5)]:
        pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); pg.goto('http://127.0.0.1:4180/'); pg.wait_for_function('() => !!window.shoot', timeout=120000); out = pg.evaluate('([a, b]) => window.shoot(a, b)', [who, who[0]]); pg.close()
        names = [n for n in ORDER if n in out]; sheet = Image.new('RGBA', (W * COLS, H * -(-len(names) // COLS)))
        for i, n in enumerate(names):
            im = Image.open(io.BytesIO(base64.b64decode(out[n].split(',')[1]))).convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA'); im = calm(im) if n == 'face' and who in RED else im; sheet.paste(im, (i % COLS * W, i // COLS * H))
        sheet.save(f'{sys.argv[1]}/{who}.webp', quality=84, alpha_quality=90, method=6); print(who, len(names), sheet.size, flush=True)
    json.dump({'w': W, 'h': H, 'cols': COLS, 'order': ORDER}, open(f'{sys.argv[1]}/layers.json', 'w'), separators=(',', ':'))
