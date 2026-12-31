"""Takes the police photo of every realistic character with the game's own camera. Usage: photos.py URL OUTDIR (site must be running)"""
import sys, base64, io, re
from PIL import Image
from playwright.sync_api import sync_playwright
src = open(__file__.replace('tools/photos.py', 'src/cast.js')).read(); KEYS = 'id name job g coat hair hat eyes neck face long skin mouth brow jaw'.split()
people = [dict(zip(KEYS, [int(v) if re.fullmatch(r'\d+', v) else v.strip("'") for v in re.findall(r"'[^']*'|\d+", l)])) for l in re.findall(r"^  c\((.*)\),$", src, re.M)]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(); pg.goto(sys.argv[1] + '#retake'); pg.wait_for_function('() => !!window.__photo', timeout=120000)
    for q in people:
        u = pg.evaluate('(q) => window.__photo(q)', q); assert u and u.startswith('data:'), q['id']; im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); im.save(f"{sys.argv[2]}/{q['id']}_photo.webp", quality=86, method=6); print(q['id'], im.size)
