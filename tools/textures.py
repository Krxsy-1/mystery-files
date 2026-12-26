"""Seamless physically based textures for the office, generated from noise. No third-party images.
Usage: python3 textures.py OUTDIR"""
import sys, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
OUT = sys.argv[1]; N = 1024
rng = np.random.default_rng(11)

def noise(beta=2.0, ax=1.0, ay=1.0, n=N):
    """Tiling fractal noise, 0..1. Larger ax stretches features along x."""
    fx = np.fft.fftfreq(n)[None, :] * n * ax; fy = np.fft.fftfreq(n)[:, None] * n * ay
    r = np.sqrt(fx * fx + fy * fy); r[0, 0] = 1
    s = np.fft.fft2(rng.standard_normal((n, n))) / r ** (beta / 2); s[0, 0] = 0
    v = np.real(np.fft.ifft2(s)); lo, hi = np.percentile(v, [0.5, 99.5]); return np.clip((v - lo) / (hi - lo), 0, 1)
mix = lambda a, b, t: a + (b - a) * t[..., None]
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def normal(h, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    n = np.dstack([-dx, dy, np.ones_like(h)]); return n / np.linalg.norm(n, axis=2, keepdims=True) * 0.5 + 0.5
def save(name, col, rough, h, k, ao=None):
    f = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    f(col).save(f'{OUT}/{name}_c.webp', quality=88, method=6); f(normal(h, k)).save(f'{OUT}/{name}_n.webp', quality=86, method=6)
    a = np.ones_like(rough) if ao is None else ao; f(np.dstack([a, rough, np.zeros_like(rough)])).save(f'{OUT}/{name}_r.webp', quality=82, method=6)
def cells(count):
    p = rng.random((count, 2)) * N; q = np.concatenate([p + [i * N, j * N] for i in (-1, 0, 1) for j in (-1, 0, 1)])
    yy, xx = np.mgrid[0:N, 0:N]; d, _ = cKDTree(q).query(np.dstack([xx, yy]).reshape(-1, 2), k=2); d = d.reshape(N, N, 2); return d[..., 0], d[..., 1] - d[..., 0]

yy, xx = np.mgrid[0:N, 0:N] / N
def wood(name, dark, mid, light, rough, boards=0, seed_shift=0.0):
    warp = noise(3.4, 5, 1); fine = noise(1.6, 26, 1); streak = noise(2.2, 14, 1); pore = noise(0.9, 34, 1.0)
    if boards:
        b = np.floor(yy * boards).astype(int); off = rng.integers(0, N, boards)[b]; col = (np.arange(N)[None, :] + off) % N; row = np.arange(N)[:, None] * np.ones((1, N), int)
        warp, fine, streak = (a[row, col] for a in (warp, fine, streak)); tone = rng.random(boards)[b] * 0.32 - 0.16
    else: tone = 0
    rings = 0.5 + 0.5 * np.sin((yy * 5 + warp * 5.2 + seed_shift) * 2 * np.pi); rings = rings ** 1.6
    t = np.clip(0.18 + 0.36 * rings + 0.34 * (streak - 0.35) + 0.22 * (fine - 0.5) + tone, 0, 1)
    c = np.where((t < 0.5)[..., None], mix(hexc(dark), hexc(mid), ss(0, 0.5, t)), mix(hexc(mid), hexc(light), ss(0.5, 1, t)))
    pores = ss(0.70, 0.86, pore) * (0.4 + 0.6 * (1 - rings)); c = c * (1 - 0.5 * pores[..., None]); h = 0.5 - 0.5 * pores + 0.06 * fine; ao = None
    if boards:
        e = np.abs((yy * boards) % 1 - 0.5) * 2; gap = ss(0.975, 0.995, e); c *= (1 - 0.8 * gap)[..., None]; h = h - 1.4 * gap; ao = 1 - 0.7 * gap
    save(name, c, np.clip(rough + 0.16 * pores + 0.12 * (noise(2.6) - 0.5) - 0.05 * rings, 0.05, 1), h, 2.2, ao)
wood('walnut', '#1c100b', '#3f2619', '#6d4730', 0.33); wood('floor', '#170f0b', '#33211a', '#573a29', 0.42, boards=8, seed_shift=0.3)

def leather(name, base, hi, rough):
    d, e = cells(5200); d2, e2 = cells(700); crease = 1 - ss(0, 3.2, e); big = 1 - ss(0, 2.2, e2); m = noise(2.6); f = noise(1.2)
    c = mix(hexc(base), hexc(hi), np.clip(0.55 * m + 0.25 * ss(1, 6, e) + 0.1 * f, 0, 1)); c *= (1 - 0.35 * crease - 0.18 * big)[..., None]
    save(name, c, np.clip(rough + 0.22 * crease + 0.14 * (m - 0.5), 0, 1), -0.8 * crease - 0.5 * big + 0.15 * f + 0.2 * ss(0, 6, e), 1.6, 1 - 0.35 * crease)
leather('leather', '#1d0f0b', '#4a2719', 0.40); leather('pad', '#0f1f19', '#20382d', 0.48)

m, f = noise(3), noise(1.4); save('wall', mix(hexc('#232d29'), hexc('#2e3934'), 0.6 * m + 0.4 * f), 0.82 + 0.1 * (f - 0.5), 0.5 * f + 0.4 * noise(1.9), 0.9)
d, e = cells(9000); d2, e2 = cells(2200); g = noise(1.1); m = noise(2.4)
c = mix(hexc('#5d4129'), hexc('#a87f55'), np.clip(0.25 + 0.4 * g + 0.35 * m, 0, 1)); c *= (1 - 0.55 * (d2 < 3.2) * g - 0.3 * (1 - ss(0, 2, e)))[..., None]; save('cork', c, 0.92 + 0 * g, 0.7 * g + 0.4 * ss(0, 3, e), 2.4)
# wool rug: weave plus a worn border pattern
w = (0.5 + 0.5 * np.sin(xx * 2 * np.pi * 128)) * (0.5 + 0.5 * np.sin(yy * 2 * np.pi * 96)); m = noise(2.2)
pat = (np.abs(((xx * 4) % 1) - 0.5) + np.abs(((yy * 4) % 1) - 0.5)); lines = (np.abs(pat - 0.38) < 0.035) | (np.abs(pat - 0.2) < 0.02); c = mix(hexc('#2a0f15'), hexc('#43161f'), 0.7 * m + 0.3 * w); c = np.where(lines[..., None], mix(hexc('#5d5548'), hexc('#7d7362'), m), c) * (0.62 + 0.5 * w)[..., None]
save('rug', c, 0.96 + 0 * w, w + 0.5 * noise(1.0), 1.4)
f, m = noise(1.0), noise(2.8); save('paper', mix(hexc('#cfcdc3'), hexc('#e6e4dc'), 0.5 * m + 0.5 * f), 0.9 + 0 * f, f, 0.35)
m, f, s = noise(2.3), noise(1.0), noise(1.2, 40, 1); smudge = np.clip(0.55 * m + 0.25 * f + 0.3 * (s > 0.86), 0, 1); save('metal', np.dstack([np.ones_like(m)] * 3) * (0.86 + 0.14 * (1 - smudge))[..., None], 0.2 + 0.36 * smudge, s, 0.25)
f, m = noise(1.1), noise(2.6); w = np.sin(xx * 2 * np.pi * 256) * np.sin(yy * 2 * np.pi * 256); save('card', mix(hexc('#56665a'), hexc('#6d7d6f'), 0.5 * m + 0.5 * f), 0.86 + 0.08 * (f - 0.5), f + 0.15 * w, 0.8)
