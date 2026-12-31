"""Extra seamless textures for the crime scenes, made the same way as textures.py. No third-party images.
Usage: python3 textures_scenes.py OUTDIR"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'textures.py')).read().split("wood('walnut'")[0])
def grid(nx, ny, gap, brick=False):
    """Distance to the nearest joint, and a random value for each tile."""
    row = np.floor(yy * ny).astype(int); x = xx * nx + (0.5 * (row % 2) if brick else 0); col = np.floor(x).astype(int) % nx
    d = np.minimum(np.minimum(x % 1, 1 - x % 1) / nx, np.minimum((yy * ny) % 1, 1 - (yy * ny) % 1) / ny); return ss(gap * .6, gap * 1.5, d), rng.random((ny, nx))[row, col], d
f, m = noise(1.3), noise(2.6)
j, r, d = grid(6, 12, .0035, True); c = mix(hexc('#8d8a80'), hexc('#dfe3df'), j); c *= (.93 + .07 * r + .05 * (m - .5))[..., None]; c = mix(c, hexc('#a89a7c'), np.clip((1 - ss(0, .012, d)) * m * 1.1, 0, .6) * j)
save('tile', c, np.clip(.09 + .06 * m + .75 * (1 - j), 0, 1), j * 1.0 + .05 * m, 3, .6 + .4 * j)
j, r, d = grid(2, 2, .003); v = noise(2.9, 3, 1); vein = np.exp(-((v - .5) / .018) ** 2) * m; c = mix(hexc('#b9b3a8'), hexc('#d3cec5'), .5 * m + .5 * r); c = c * (1 - .16 * vein[..., None]); c = mix(hexc('#6b655b'), c, j); c *= (1 - .12 * noise(2.0))[..., None]
save('porcelain', c, np.clip(.16 + .16 * noise(2.2) + .6 * (1 - j), 0, 1), j + .02 * f, 2.2, .65 + .35 * j)
patch = ss(.62, .72, noise(2.7)); c = mix(hexc('#cfccc4'), hexc('#e3e1da'), .6 * m + .4 * f); c *= (1 - .10 * patch - .08 * ss(.6, .9, noise(2.2, 1, 6)))[..., None]
save('plaster', c, .84 + .1 * (f - .5), .45 * f + .5 * noise(1.9) - .12 * patch, 1.0)
d1, e1 = cells(3000); pit = 1 - ss(1.5, 4.5, d1); pit *= noise(1.5) > .6; crack = np.exp(-((noise(3.0) - .5) / .0035) ** 2) * (noise(2.8) > .55); c = mix(hexc('#6f6c66'), hexc('#a19d94'), .55 * m + .45 * f); c *= (1 - .45 * pit - .6 * crack - .25 * ss(.55, .85, noise(2.5)))[..., None]
save('concrete', c, .88 + .1 * (f - .5), f * .6 + .5 * noise(1.8) - .7 * pit - crack, 1.7, 1 - .4 * pit)
# interlocking paving, the kind in most compounds
j, r, d = grid(8, 16, .004, True); c = mix(hexc('#6a5f57'), hexc('#97887c'), .55 * r + .45 * f); c *= (1 - .2 * ss(.5, .85, noise(2.4)))[..., None]; c = mix(mix(hexc('#2c2a22'), hexc('#4a4a30'), noise(2.0)), c, j)
save('paving', c, .9 + .06 * (f - .5), j * 1.3 + .45 * f, 2.6, .5 + .5 * j)
w = np.maximum(np.sin(xx * 2 * np.pi * 110) * (np.floor(yy * 220) % 2 * 2 - 1), np.sin(yy * 2 * np.pi * 110) * (np.floor(xx * 220) % 2 * 2 - 1)) * .5 + .5; fold = noise(3.0, 1, 3); c = mix(hexc('#b8b8b8'), hexc('#efefef'), .5 * w + .3 * f + .2 * m)
save('cloth', c, .95 + 0 * w, .5 * w + .25 * f + 3.0 * fold, 1.1)
b, s = noise(.9, 1, 60), noise(1.2, 40, 1); g = noise(2.4); c = np.dstack([np.ones_like(b)] * 3) * (.80 + .14 * b + .06 * g)[..., None]
save('brushed', c, np.clip(.24 + .22 * g + .12 * (b - .5) + .2 * (s > .88), .05, 1), b, .35)
rust = ss(.50, .72, noise(2.3)); c = mix(hexc('#8a8d8b'), hexc('#a9adab'), m); c = mix(c, mix(hexc('#3d1f12'), hexc('#8a4a24'), f), rust); wave = .5 + .5 * np.sin(xx * 2 * np.pi * 16)
save('zinc', c, .45 + .45 * rust, wave * 6 + .3 * f * rust, 2.2, .7 + .3 * wave)
d, e = cells(2600); c = mix(hexc('#17301a'), hexc('#4d6b34'), .5 * noise(1.6) + .5 * ss(0, 14, d)); save('leaf', c, .55 + 0 * d, ss(0, 5, e), 1.5)
j, r, d = grid(4, 4, .002); c = mix(hexc('#a7a59d'), hexc('#dad9d2'), j) * (.95 + .05 * f)[..., None]; hole = 1 - ss(2, 3.4, cells(1500)[0]); c *= (1 - .35 * hole * j)[..., None]; save('ceiling', c, .92 + 0 * d, j - .5 * hole, 1.4, .8 + .2 * j)
