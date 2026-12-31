# The six crime scenes. Loaded by scenes.py, which holds every helper used here.
# Places the detective can step up to: where the eye goes, and what it looks at. src/three/rooms.js uses the same numbers.
STATIONS = {'kitchen': {'fridge': (-2.85, 3.3, -.55), 'bin': (1.75, 3.35, 1.0), 'stove': (1.2, 3.55, -2.1), 'cold': (3.35, 2.6, -1.9), 'pass': (-.35, 3.1, .75), 'wash': (3.2, 2.85, -1.0)}}
LOOK = {'fridge': (-3.5, 3.4, -4.1), 'bin': (1.82, 1.5, -.45), 'stove': (1.22, 1.75, -3.85), 'cold': (3.7, 1.7, -5.6), 'pass': (-.2, 1.35, -.95), 'wash': (4.6, 1.5, -1.05)}
def parlour():
    shell('porcelain', 'greenwall', ceil='plaster', skirt='walnut', gap=(3.0, 5.1, 3.6))
    with at(-1.9, -3.75, say='Three people slept here. None of them remembers.'):
        box(3.5, .34, 1.35, 0, .36, 0, 'leather', .1); [cyl(.05, .2, sx * 1.6, .1, sz * .5, 'walnut', n=16) for sx in (-1, 1) for sz in (-1, 1)]
        for i in (-1, 0, 1): cushion(1.13, .34, 1.12, i * 1.12, .72, .1, 'leather', puff=.22); cushion(1.12, .85, .36, i * 1.12, 1.25, -.48, 'leather', rx=-.18, puff=.1)
        for s in (-1, 1): cushion(.38, .95, 1.4, s * 1.86, .72, 0, 'leather', puff=.06)
        pillow(.85, .8, .32, -1.2, 1.18, .02, 'ankara', ry=.3, rx=1.15, seed=2); pillow(.8, .75, .3, 1.25, 1.12, .05, 'teal', ry=-.35, rx=1.0, seed=5); heap(1.1, .3, .7, .3, .87, .2, 'char', 4)
    with at(1.45, -2.55, -.55, say='The brown chair. Hugo’s last known position.'):
        box(1.35, .34, 1.3, 0, .36, 0, 'leather', .1); cushion(1.15, .34, 1.1, 0, .70, .12, 'leather', puff=.25); cushion(1.25, 1.0, .36, 0, 1.25, -.5, 'leather', rx=-.18, puff=.12); [cushion(.34, .85, 1.35, s * .74, .68, 0, 'leather', puff=.06) for s in (-1, 1)]; [cyl(.05, .2, sx * .55, .1, sz * .5, 'walnut', n=16) for sx in (-1, 1) for sz in (-1, 1)]
    box(5.4, .03, 3.3, -1.2, .015, -1.8, 'wool', .01)
    with at(-1.5, -1.75, say='Six cups, one coaster. Guess which one nobody used.'):
        box(2.2, .07, 1.1, 0, .74, 0, 'walnut', .03); box(1.9, .05, .85, 0, .26, 0, 'walnut', .02); [box(.09, .72, .09, sx * 1.0, .36, sz * .46, 'walnut', .02) for sx in (-1, 1) for sz in (-1, 1)]
        for x, z, m in ((-.85, -.3, 'glassy'), (-.62, .12, 'amber'), (-.4, -.33, 'glassy'), (.92, -.32, 'amber')): bottle(x, z, m, .775)
        for x, z in ((.75, .3), (.55, -.35), (.12, -.38), (-.9, .33)): cup(x, z, .775)
        lathe([(0, 0), (.28, .0), (.34, .05), (.33, .06), (.27, .015), (0, .015)], -.15, .775, .34, 'white'); [heap(.09, .035, .07, -.15 + random.uniform(-.2, .2), .79, .34 + random.uniform(-.13, .13), 'ankara', i) for i in range(9)]
    cup(.35, .5, 0, lie=.8); cup(-3.1, -.6, 0, lie=2.4); cup(3.2, -.9, 0, lie=4.2); bottle(2.7, .3, 'amber', lie=1.1); bottle(-3.4, .7, 'glassy', lie=-.7)
    with at(-4.65, -4.05, .4, say='The speaker. The neighbours have written to it twice.'):
        box(1.15, 2.7, 1.0, 0, 1.35, 0, 'black', .05)
        for y, r in ((.72, .43), (1.72, .43), (2.4, .16)): ring(r, .035, 0, y, .51, 'iron'); lathe([(r, 0), (r * .85, -.03), (r * .35, -.16), (r * .3, -.10), (0, -.06)], 0, y, .52, 'char'); groups['room'][-1].rotation_euler = (math.pi / 2, 0, 0)
        box(.8, .02, .02, 0, .16, .51, 'indigo', 0)
    with at(5.38, -1.1, -math.pi / 2, 2.55, say='No signal. It was like this before the party too.'): box(2.5, 1.45, .1, 0, 0, 0, 'black', .03); box(2.38, 1.33, .01, 0, 0, .052, 'screen', 0)
    light('AREA', (5.1, 2.55, -1.1), 26, (.25, .45, 1), to=(0, 1.5, -1.1), size=2.3, shape='RECTANGLE', size_y=1.3)
    with at(5.0, -1.1, -math.pi / 2): box(2.9, .6, .8, 0, .3, 0, 'walnut', .03); box(.7, .13, .5, -.6, .67, 0, 'black', .02); bottle(.9, .1, 'glassy', .6); cup(.55, .15, .6)
    stand_fan(-4.6, -1.3, 1.0, 'NEPA took light. The fan has not recovered.')
    with at(-3.75, 1.25, .5, say='His own cooler. He took it very seriously.'):
        box(1.35, .72, .85, 0, .38, 0, 'red', .07); box(1.4, .16, .9, 0, .83, 0, 'white', .05); tube([(-.7, .6, 0), (-.86, .62, 0), (-.86, .3, 0), (-.7, .28, 0)], .03, 'white'); tube([(.7, .6, 0), (.86, .62, 0), (.86, .3, 0), (.7, .28, 0)], .03, 'white')
    # Colette's room through the open door
    [box(.18, 3.75, .3, x, 1.87, -5.0, 'walnut', .02) for x in (2.93, 5.17)]; box(2.42, .18, .3, 4.05, 3.68, -5.0, 'walnut', .02); box(4.6, .1, 4.1, 5.0, -.05, -7.05, 'porcelain', 0); box(4.6, .1, 4.0, 5.0, 4.6, -7.1, 'plaster', 0); box(4.6, 4.6, .1, 5.0, 2.3, -9.1, 'creamwall', 0); [box(.1, 4.6, 3.98, x, 2.3, -7.1, 'creamwall', 0) for x in (2.75, 7.25)]
    with at(2.98, -5.12, 1.75): box(2.0, 3.55, .08, 1.0, 1.78, 0, 'walnut', .015); [box(1.4, h, .03, 1.0, y, -.045 * s, 'walnut', .025) for y, h in ((.95, 1.3), (2.6, 1.45)) for s in (-1, 1)]; lathe([(0, 0), (.03, 0), (.03, .07), (.065, .1), (.05, .15), (0, .16)], 1.86, 1.7, .04, 'brass', 28); groups['room'][-1].rotation_euler = (math.pi / 2, 0, 0)
    with at(5.35, -7.35, say='Colette’s bed. She says nobody has been in here.'):
        box(2.9, .5, 2.5, 0, .27, 0, 'walnut', .05); box(.14, 1.7, 2.55, -1.42, .85, 0, 'walnut', .05) if False else box(2.95, 1.9, .14, 0, .95, -1.28, 'walnut', .05); box(2.8, .42, 2.4, 0, .72, 0, 'linen', .14); drape(2.75, 1.7, .98, 'plum', 0, .42, over=.42, seed=3, wrinkle=.07); [pillow(1.2, .85, .36, x, 1.12, -.75, 'linen', ry=q, seed=x) for x, q in ((-.66, .08), (.7, -.05))]
    with at(6.0, -9.0, 0, 3.1): box(1.5, 1.1, .05, 0, 0, 0, 'walnut', .02); box(1.3, .9, .06, 0, 0, .01, 'rose', .005)
    window(-1.9, 2.95, -4.97, 2.3, 1.9, energy=30); fold(-3.75, -2.75, .55, 4.35, -4.5, 'plum', 5, seed=1); fold(-1.05, -.05, .55, 4.35, -4.5, 'plum', 5, seed=4); cyl(.035, 4.1, -1.9, 4.38, -4.5, 'brass', rot=(0, math.pi / 2, 0), n=20)
    pts = [(-5.4 + i * .27, 4.62 - .28 * abs(math.sin(i * .42)), -4.88) for i in range(41)]; tube(pts, .01, 'black', 4)
    for i, p in enumerate(pts[::2]): lathe([(0, -.11), (.035, -.09), (.04, -.04), (.02, 0)], *p, ('warm', 'pink', 'indigo')[i % 3], 16)
    with at(4.6, 1.2, say='Balloons. One has given up.'):
        for x, y, z, m, r in ((0, .42, 0, 'red', .4), (-.55, .38, -.5, 'brass', .37), (.35, .36, -.75, 'blue', .36)): bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=P(x, y, z)); o = C.active_object; o.scale = (1, 1, 1.12); finish(o, m)
    with at(.95, -.35, .5, say='A black and white feather. There is no bird.'): feather()
    bulb(-.9, 3.7, -1.6, 1.3, 120, shade='black'); light('AREA', (-5.1, 4.3, -2.5), 34, (1, .1, .5), to=(1, 0, -3), size=1.6); light('AREA', (5, 4.4, 1.6), 38, (.15, .25, 1), to=(-1, .5, -3), size=1.6); light('POINT', (4.6, 3.7, -6.6), 60, (1, .70, .42), shadow_soft_size=.25)
def feather(l=.62):
    tube([(-l / 2, .03, 0), (0, .06, .02), (l / 2, .035, 0)], .008, 'cream', 8)
    for i in range(44):
        u = i / 43; x = -l * .32 + u * l * .8; w = .11 * math.sin(math.pi * min(1, u * .92 + .1)) ** .7 + .01; m = 'white' if u < .52 else 'black'
        for s in (-1, 1): tube([(x, .055, 0), (x + .035, .062, s * w * .55), (x + .085, .045, s * w)], .0065, m, 3)

def kitchen():
    shell('porcelain', 'tile', ceil='ceiling', gap=(2.8, 4.7, 3.72))
    def counter(x, z, w, ry=0, say=None, shelf=True, d=1.25):
        with at(x, z, ry, say=say):
            box(w, .07, d, 0, 1.5, 0, 'steel', .02); box(w, .16, .03, 0, 1.40, d / 2 - .02, 'steel', .01)
            if shelf: box(w - .1, .05, d - .12, 0, .42, 0, 'steel', .015)
            for sx in (-1, 1):
                for sz in (-1, 1): cyl(.045, 1.46, sx * (w / 2 - .09), .74, sz * (d / 2 - .09), 'chrome', n=20); cyl(.06, .07, sx * (w / 2 - .09), .035, sz * (d / 2 - .09), 'black', n=16)
    def pot(x, z, y, r=.38, h=.42, lid=True):
        with at(x, z, random.random() * 6, y):
            lathe([(0, 0), (r, 0), (r + .01, .02), (r, h), (r + .025, h + .01), (r - .02, h), (r - .03, .03), (0, .03)], 0, 0, 0, 'steel', 56)
            for s in (-1, 1): tube([(s * r, h * .75, -.1), (s * (r + .13), h * .78, -.09), (s * (r + .13), h * .78, .09), (s * r, h * .75, .1)], .018, 'chrome')
            if lid: lathe([(r + .02, h + .01), (r * .8, h + .06), (0, h + .1)], 0, 0, 0, 'steel', 56); lathe([(0, 0), (.03, 0), (.03, .04), (.06, .06), (.05, .09), (0, .09)], 0, h + .09, 0, 'black', 20)
    # the fridge, open and lit, with the half shelf where the box was
    with at(-3.6, -4.15, .12, say='The fridge. One shelf has a clean square on it, the size of a chickwizz box.'):
        w, h, d = 1.75, 3.9, 1.35
        for s in (-1, 1): box(.09, h, d, s * (w / 2 - .045), h / 2 + .1, 0, 'steel', .02)
        box(w, .1, d, 0, h + .06, 0, 'steel', .02); box(w, .5, d, 0, .3, 0, 'steel', .02); box(w - .1, h - .1, .06, 0, h / 2 + .1, -d / 2 + .05, 'white', .01)
        for s in (-1, 1): box(.02, h - .6, d - .15, s * (w / 2 - .1), h / 2 + .3, -.03, 'white', 0)
        for y in (.95, 1.65, 2.35, 3.05):
            for i in range(9): cyl(.009, w - .2, 0, y, -.52 + i * .13, 'chrome', rot=(0, math.pi / 2, 0), n=8)
            [cyl(.012, d - .25, s * .76, y, -.02, 'chrome', rot=(math.pi / 2, 0, 0), n=8) for s in (-1, 1)]
        box(1.4, .05, .06, 0, h - .06, .2, 'cold', 0)
        pot(-.35, 0, 2.37, .3, .3); pot(.42, -.1, 3.07, .28, .26); [bottle(-.6 + i * .24, .15, 'glassy', 3.06, s=.95) for i in range(3)]; [box(.5, .28, .6, -.45 + i * .62, 1.1 + .0, 0, ('white', 'teal')[i], .05) for i in range(2)]
        for i in range(12): bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=.095, location=P(-.55 + (i % 6) * .21, 1.76, .1 - (i // 6) * .25)); finish(C.active_object, ('red', 'yellow')[i % 3 == 1])
        heap(.62, .16, .46, .28, 2.36, .16, 'net', 7, .4)
        box(w, .42, .1, 0, h + .31, d / 2 - .05, 'steel', .02); box(w, .42, d, 0, h + .31, -.06, 'steel', .02); box(.74, .26, .02, 0, h + .31, d / 2 + .005, 'black', .01)
        with mover('fridge', w / 2, .12, d / 2 + .05), at(w / 2, d / 2 + .05, -.42, .12): box(w, h - .1, .12, w / 2, h / 2, 0, 'steel', .03); box(w - .16, h - .3, .05, w / 2, h / 2, .08, 'white', .02); [box(w - .3, .24, .2, w / 2, y, .16, 'white', .03) for y in (1.0, 1.9, 2.8)]; [bottle(.35 + i * .27, .17, ('amber', 'glassy')[i % 2], 1.03, s=.85) for i in range(5)]; tube([(w - .12, 1.6, -.06), (w - .12, 1.6, -.17), (w - .12, 2.5, -.17), (w - .12, 2.5, -.06)], .03, 'chrome')
    light('AREA', (-3.55, 3.55, -3.95), 34, (.78, .9, 1), to=(-3.5, 0, -3.4), size=1.3, shape='RECTANGLE', size_y=.5); light('AREA', (-3.45, 2.2, -3.75), 26, (.78, .9, 1), to=(-1.5, 1, 1.5), size=1.4, shape='RECTANGLE', size_y=2.6)
    # stove under the hood
    with at(.35, -4.2, say='The stove. Cold since eleven. The stew is watching everybody.'):
        box(2.7, 1.42, 1.35, 0, .75, 0, 'steel', .03); [box(1.15, .8, .05, s * .65, .72, .69, 'black', .03) for s in (-1, 1)]; [tube([(s * .65 - .45, 1.2, .72), (s * .65 - .45, 1.2, .8), (s * .65 + .45, 1.2, .8), (s * .65 + .45, 1.2, .72)], .025, 'chrome') for s in (-1, 1)]
        for i in range(6): cyl(.07, .07, -1.1 + i * .44, 1.36, .7, 'black', rot=(math.pi / 2, 0, 0), n=24); box(.012, .1, .02, -1.1 + i * .44, 1.36, .75, 'white', 0)
        for x in (-.9, 0, .9):
            for z in (-.3, .32): ring(.14, .03, x, 1.5, z, 'iron', 'y'); [box(.62, .03, .035, x, 1.55, z, 'iron', .008, ry=a) for a in (0, math.pi / 2)]
        pot(-.9, -.28, 1.57, .42, .62); pot(.9, .3, 1.57, .36, .36, False)
        with mover('potlid', .9, 1.96, .3), at(.9, .3, 0, 1.57): lathe([(.38, .37), (.3, .42), (0, .46)], 0, 0, 0, 'steel', 56); lathe([(0, 0), (.03, 0), (.03, .04), (.06, .06), (.05, .09), (0, .09)], 0, .45, 0, 'black', 20)
        lathe([(0, .02), (.36, .02), (.44, .1), (.43, .1), (.35, .0), (0, 0)], 0, 1.57, .3, 'iron'); tube([(.25, 1.66, .55), (.5, 1.74, .9), (.62, 1.76, 1.05)], .025, 'black')
    with at(.35, -4.25, 0, 3.75): box(3.0, .28, 1.6, 0, -.2, 0, 'steel', .02); box(2.2, .9, 1.1, 0, .4, -.15, 'steel', .03); [box(.62, .05, .9, -1 + i * .67, -.34, .05, 'chrome', .01, rx=.1) for i in range(4)]
    light('AREA', (.35, 3.3, -4.1), 34, (1, .8, .55), to=(.35, 0, -4), size=1.8, shape='RECTANGLE', size_y=.4)
    # knives, ladles and a high shelf
    with at(.35, -4.93, 0, 2.75):
        cyl(.018, 2.8, 0, 0, .1, 'chrome', rot=(0, math.pi / 2, 0), n=12)
        for i in range(8): x = -1.2 + i * .34; tube([(x, .04, .1), (x, -.02, .13), (x, -.55, .13)], .012, 'chrome', 4); (lathe([(0, -.08), (.07, -.05), (.09, .02), (.085, .02), (.06, -.04), (0, -.06)], x, -.6, .15, 'chrome', 24) if i % 2 else box(.13, .2, .012, x, -.62, .13, 'chrome', .005))
    # the cold room: a real room behind a heavy door
    with at(3.75, -4.88, say='The cold room door. Heavy, quiet, and it was not forced.'):
        [box(.2, 4.0, .2, s * 1.05, 2.0, 0, 'steel', .02) for s in (-1, 1)]; box(2.3, .3, .2, 0, 3.87, 0, 'steel', .02)
        with mover('cold', .95, 1.8, .1):
            box(1.9, 3.68, .16, 0, 1.86, .09, 'white', .05); box(1.7, 3.4, .06, 0, 1.86, -.02, 'steel', .02); box(.2, .9, .12, -.72, 1.9, .24, 'chrome', .03); tube([(-.72, 2.1, .3), (-.72, 2.1, .44), (-.25, 2.08, .46)], .045, 'chrome'); [box(.3, .22, .08, .85, y, .19, 'chrome', .02) for y in (.6, 3.1)]
    box(3.0, .1, 2.6, 3.75, -.05, -6.3, 'porcelain', 0); box(3.0, .1, 2.6, 3.75, 3.95, -6.3, 'white', 0); box(3.0, 4.0, .1, 3.75, 2, -7.6, 'steel', 0); [box(.1, 4.0, 2.55, x, 2, -6.33, 'steel', 0) for x in (2.3, 5.2)]
    with at(4.72, -6.55, say='Frozen chicken. Raw, so nobody touched it.'):
        [box(.8, .05, 1.8, 0, y, 0, 'steel', .015) for y in (.5, 1.5, 2.5)]; [cyl(.03, 3.0, sx * .37, 1.5, sz * .86, 'chrome', n=14) for sx in (-1, 1) for sz in (-1, 1)]; [carton(0, y + .03, z, .62, .6, .7, .06 * z) for y in (.5, 1.5) for z in (-.45, .4)]; heap(.6, .35, .7, 0, 2.53, .3, 'net', 4, .4)
    with at(3.35, -6.55, .25, say='A chair, a blanket and a hot water bottle. In a cold room. Somebody planned to stay.'):
        cushion(.95, .09, .85, 0, .95, 0, 'pine', puff=.02); [cyl(.045, .95, sx * .4, .47, sz * .34, 'pine', n=16) for sx in (-1, 1) for sz in (-1, 1)]; [cyl(.04, 1.1, sx * .4, 1.5, -.37, 'pine', n=16) for sx in (-1, 1)]; [box(.8, .16, .05, 0, y, -.37, 'pine', .02) for y in (1.5, 1.9)]
        drape(.9, .8, 1.04, 'rose', 0, 0, over=.5, seed=5, wrinkle=.08); heap(.8, .3, .6, .05, 1.03, -.05, 'plum', 6, .4)
    with at(2.95, -5.75, .1): carton(0, 0, 0, .95, 1.0, .75)
    tube_light(3.75, 3.85, -6.2, 0, 26, l=1.3); light('AREA', (3.6, 3.6, -5.9), 16, (.8, .92, 1), to=(3.6, 0, -6.2), size=1.2)
    # working table in the middle, where the evidence lies
    counter(-1.05, -1.45, 3.3, .06, 'The pass. Someone wiped half of it.')
    with at(-1.05, -1.45, .06):
        with mover('drawer', .85, 1.2, .1): box(1.0, .3, .05, .85, 1.24, .66, 'steel', .012); box(.96, .03, .95, .85, 1.12, .17, 'steel', 0); [box(.03, .22, .95, .85 + s * .47, 1.22, .17, 'steel', 0) for s in (-1, 1)]; box(.96, .22, .03, .85, 1.22, -.3, 'steel', 0); tube([(.6, 1.25, .69), (.6, 1.25, .77), (1.1, 1.25, .77), (1.1, 1.25, .69)], .02, 'chrome'); box(.5, .02, .1, .6, 1.16, .2, 'chrome', .008, ry=.5); box(.42, .02, .08, 1.12, 1.16, -.05, 'chrome', .008, ry=1.2)
    with at(-1.05, -1.45, .06, 1.535):
        box(.95, .06, .62, -1.0, .03, -.15, 'pine', .02); box(.62, .012, .13, -.95, .07, -.05, 'chrome', .004, ry=.3); box(.3, .06, .07, -1.38, .08, .09, 'black', .02, ry=.3); [lathe([(0, 0), (.2, 0), (.3, .03), (.295, .035), (.19, .012), (0, .012)], 1.2, i * .028, -.25, 'white', 48) for i in range(9)]
        for i in range(5): bpy.ops.mesh.primitive_uv_sphere_add(segments=22, ring_count=14, radius=.1, location=P(-1.15 + i * .13, .15, -.3 + .04 * (i % 2))); finish(C.active_object, 'red')
        lathe([(0, 0), (.13, 0), (.14, .3), (.05, .42), (.05, .47), (0, .47)], .72, 0, -.38, 'red', 32); lathe([(0, .47), (.06, .47), (.03, .58), (0, .6)], .72, 0, -.38, 'yellow', 24)
    pot(-2.0, -1.5, .445, .36, .4); pot(-1.0, -1.4, .445, .42, .5); carton(-.1, .445, -1.4, .9, .55, .7, .1)
    counter(4.75, -.9, 3.6, -math.pi / 2, 'The wash up. Every plate is clean except the truth.')
    with at(4.75, -.9, -math.pi / 2, 1.5):
        box(1.1, .02, .8, -.7, .04, .05, 'black', .01); ring(.02, .02, -.7, .05, .05, 'chrome', 'y'); [box(1.2, .05, .05, -.7, .045, .05 + s * .42, 'chrome', .01) for s in (-1, 1)]; tube([(-.7, .03, -.5), (-.7, .9, -.5), (-.7, 1.05, -.3), (-.7, .85, -.05)], .035, 'chrome')
        for i in range(9): lathe([(0, 0), (.24, .02), (.31, .06), (.305, .065), (.235, .03), (0, .012)], .45 + i * .1, .36, .05, 'white', 44); groups['room'][-1].rotation_euler = (0, 1.35, 0)
        [cyl(.012, 1.1, .85, .1, z, 'chrome', rot=(0, math.pi / 2, 0), n=8) for z in (-.2, .3)]
    # the bin
    with at(1.75, -.35, say='The bin. Nobody even folded the box.'):
        lathe([(0, .03), (.46, .03), (.5, 0), (.6, 1.35), (.64, 1.37), (.6, 1.4), (.57, 1.36), (.45, .06), (0, .06)], 0, 0, 0, 'grey', 56); heap(.9, .22, .9, 0, 1.0, 0, 'black', 3, .3); ring(.61, .035, 0, 1.38, 0, 'black', 'y')
        with at(.06, -.06, .35, 1.36):
            W_, D_ = .92, .7; box(W_, .03, D_, 0, .015, 0, 'card', 0); [box(W_, .32, .025, 0, .16, s * D_ / 2, 'card', .004) for s in (-1, 1)]; [box(.025, .32, D_, s * W_ / 2, .16, 0, 'card', .004) for s in (-1, 1)]; box(W_ - .06, .006, D_ - .06, 0, .034, 0, 'papers', 0)
            for i in range(4):
                with at(-.24 + .16 * i, -.17 + .1 * (i % 2), i * 1.3, .055): lathe([(0, 0), (.035, .01), (.018, .05), (.016, .17), (.03, .2), (.028, .23), (0, .235)], 0, 0, 0, 'cream', 16); groups['room'][-1].rotation_euler = (1.5, 0, i)
            with mover('wrap', -.05, .06, .05): drape(.55, .42, .13, 'papers', -.04, .04, over=.07, seed=3, wrinkle=.09, n=36); drape(.3, .3, .15, 'red', .1, -.02, over=.03, seed=9, wrinkle=.03, n=20)
            with mover('boxlid', 0, .33, -D_ / 2), at(0, -D_ / 2, 0, .335, tilt=('X', 0)): box(W_ + .04, .025, D_ + .04, 0, 0, D_ / 2, 'card', .004); box(W_ + .04, .14, .02, 0, -.06, D_ + .02, 'card', .004)
    window(5.49, 3.35, -1.2, 2.6, 1.3, -math.pi / 2, louvre=True, energy=26)
    with at(-5.15, -1.2, math.pi / 2, say='Plates. Enough for a wedding, or for one person with no shame.'):
        for y in (.3, 1.3, 2.3, 3.3): box(2.8, .05, .65, 0, y, 0, 'steel', .015)
        [cyl(.03, 3.6, sx * 1.36, 1.8, sz * .28, 'chrome', n=14) for sx in (-1, 1) for sz in (-1, 1)]
        for y in (1.33, 2.33):
            for k in range(3): [lathe([(0, 0), (.2, 0), (.3, .03), (.295, .035), (.19, .012), (0, .012)], -.95 + k * .85, y + i * .028, 0, 'white', 40) for i in range(random.randint(6, 13))]
        for k in range(3): pot(-.9 + k * .9, 0, 3.33, .34, .4); carton(-.9 + k * .9, .33, 0, .8, .6, .5, .05 * k)
    tube_light(-1.6, 4.9, -1.2, 0, 110); tube_light(2.2, 4.9, -1.2, 0, 24, on=True)

def laundry():
    shell('porcelain', 'bluewall', ceil='plaster', skirt='white')
    with at(-3.35, -3.3, say='The bed. Nobody in this flat has explained the bed.'):
        box(3.3, .45, 2.9, 0, .32, 0, 'walnut', .05); box(.14, 1.9, 2.95, -1.68, .95, 0, 'walnut', .05); box(3.1, .45, 2.75, .05, .75, 0, 'linen', .15); drape(3.05, 2.7, 1.0, 'linen', .05, 0, over=.2, seed=2, wrinkle=.03)
        drape(1.7, 2.6, 1.17, 'rose', .72, .1, over=.55, seed=8, wrinkle=.13); heap(1.5, .5, 1.6, .3, 1.02, .55, 'rose', 6, .45); pillow(.95, 1.25, .36, -1.1, 1.18, -.62, 'linen', ry=.1, seed=1); pillow(.95, 1.2, .36, -1.02, 1.18, .7, 'rose', ry=-.25, seed=3)
    # the washing machine and its plug
    with at(1.35, -4.2, say='The washing machine. In perfect health, and not plugged in.'):
        box(1.12, 1.55, 1.1, 0, .8, 0, 'white', .06); ring(.37, .055, 0, .72, .56, 'chrome'); lathe([(0, .1), (.2, .09), (.34, .02), (.35, 0)], 0, .72, .56, 'glassy'); groups['room'][-1].rotation_euler = (math.pi / 2, 0, 0); box(1.0, .22, .02, 0, 1.4, .555, 'grey', .01); cyl(.085, .06, .3, 1.4, .58, 'chrome', rot=(math.pi / 2, 0, 0), n=30); [cyl(.03, .03, -.05 + i * .11, 1.4, .57, 'white', rot=(math.pi / 2, 0, 0), n=16) for i in range(2)]; box(.3, .14, .02, -.33, 1.4, .565, 'white', .01)
        lathe([(0, 0), (.14, 0), (.14, .34), (.08, .42), (.08, .5), (0, .5)], -.35, 1.575, -.1, 'blue', 30); box(.42, .55, .26, .28, 1.85, -.15, 'yellow', .04)
    tube([(1.95, .35, -4.55), (2.3, .06, -4.3), (2.7, .03, -3.6), (2.25, .03, -3.0), (1.9, .03, -3.25), (2.15, .04, -2.7)], .026, 'white', 14)
    with at(2.17, -2.55, .15, .0, say='The plug. It has not touched a socket all night.'): box(.2, .13, .24, 0, .08, 0, 'white', .035); [box(.03, .05, .13, x, .08, .17, 'brass', .005) for x in (-.055, .055)]; box(.035, .055, .13, 0, .13, .17, 'brass', .005)
    with at(2.55, -4.95, say='The socket. Empty. Switched off, even.'): box(.42, .3, .05, 0, 1.35, 0, 'white', .02); [box(.025, .07, .01, x, y, .028, 'black', 0) for x, y in ((-.06, 1.32), (.06, 1.32), (0, 1.41))]
    heap(.9, .32, .7, .35, .0, -3.05, 'denim', 12, .4); heap(.7, .2, .6, -.95, 0, -1.45, 'char', 5, .4); slipper(-.6, .05, -2.3, .6, 'red', 'white'); slipper(.35, 0, -1.2, 2.2, 'red', 'white')
    # the window he left through
    window(3.7, 2.75, -4.97, 2.0, 2.2, energy=110); fold(4.72, 5.35, .5, 4.3, -4.45, 'net', 4, .11, seed=2, gather=.2); fold(2.2, 2.85, .5, 4.3, -4.48, 'net', 4, .1, seed=6); cyl(.03, 3.4, 3.75, 4.32, -4.48, 'chrome', rot=(0, math.pi / 2, 0), n=16)
    with at(3.5, -4.72, .5, 1.62, say='One slipper on the window sill. The other one left with him.'): slipper(0, 0, 0, 0, 'blue', 'yellow')
    with at(4.75, -1.9, -math.pi / 2, say='The wardrobe. We checked. Only shirts are hiding here.'):
        box(2.6, 3.9, 1.0, 0, 1.97, 0, 'walnut', .03); [box(1.22, 3.6, .05, s * .64, 2.0, .52, 'walnut', .02) for s in (-1, 1)]; [box(.9, 1.4, .02, s * .64, y, .555, 'walnut', .02) for s in (-1, 1) for y in (1.1, 2.85)]; [cyl(.03, .1, s * .12, 1.95, .6, 'brass', rot=(math.pi / 2, 0, 0), n=16) for s in (-1, 1)]; carton(-.6, 3.92, 0, 1.0, .6, .7, .1); box(1.1, .55, .7, .6, 4.2, 0, 'navy', .08)
    with at(-.35, -4.9, say='Hooks. Tunde’s things, Rosa’s things, and one empty peg.'):
        box(1.7, .22, .06, 0, 2.95, 0, 'pine', .02); [tube([(-.6 + i * .4, 2.95, .03), (-.6 + i * .4, 2.93, .16), (-.6 + i * .4, 3.0, .2)], .022, 'brass', 6) for i in range(4)]; fold(-.8, -.4, 1.6, 2.95, .17, 'char', 2, .05, nx=50); fold(-.38, .02, 1.9, 2.93, .17, 'ankara', 2, .05, nx=50)
    with at(-1.05, -4.55, say='The bedside table. Two cups. One of them is not Tunde’s.'): box(.8, 1.0, .7, 0, .5, 0, 'walnut', .03); box(.68, .3, .02, 0, .75, .36, 'walnut', .015); cyl(.03, .05, 0, .75, .39, 'brass', rot=(math.pi / 2, 0, 0), n=16); cup(-.2, .15, 1.0, 'white'); cup(.08, .22, 1.0, 'white')
    with at(-1.0, -4.65, 0, 1.0): lathe([(0, 0), (.17, 0), (.15, .04), (.04, .08), (.035, .5), (0, .5)], .2, 0, -.05, 'brass', 36); lathe([(.36, .42), (.24, .85), (.235, .85), (.35, .42)], .2, 0, -.05, 'cream', 44); lathe([(0, .52), (.08, .56), (.09, .66), (0, .74)], .2, 0, -.05, 'warm', 20)
    light('POINT', (-.8, 1.66, -4.62), 34, (1, .66, .34), shadow_soft_size=.16)
    with at(-2.9, -.35, .5, say='The ironing board. The shirt has a print on it, from a different kind of hurry.'):
        box(2.5, .07, .72, 0, 1.38, 0, 'linen', .035); [tube([(s * .85, 1.35, .22 * s), (0, .7, 0), (-s * .85, .02, .25 * s)], .025, 'chrome', 4) for s in (-1, 1)]; [cyl(.022, .8, s * .85, .03, 0, 'chrome', rot=(math.pi / 2, 0, 0), n=12) for s in (-1, 1)]; heap(.9, .1, .55, .7, 1.41, .0, 'teal', 9, .35)
    with at(4.6, .5, -.5, say='The laundry. Still dry. Nobody was washing anything.'):
        lathe([(0, .02), (.5, .02), (.62, 1.0), (.66, 1.02), (.62, 1.05), (.59, 1.0), (.48, .05), (0, .05)], 0, 0, 0, 'blue', 48); heap(1.15, .42, 1.1, 0, .85, 0, 'linen', 7, .45); heap(.7, .3, .6, .2, 1.02, .15, 'ankara', 4, .5); heap(.6, .25, .6, -.25, 1.05, -.1, 'olive', 9, .5)
    bucket(2.95, -4.25, 'red'); box(2.7, .05, 1.7, -.55, .025, -2.15, 'wool', .02, ry=.08)
    bulb(.6, 3.95, -1.5, 1.05, 110)

def hostel():
    shell('concrete', 'creamwall', ceil='plaster', dado='dado')
    def bunk(x, z, ry, sheets, say):
        with at(x, z, ry, say=say):
            [box(.09, 3.55, .09, sx * 1.72, 1.78, sz * .8, 'iron', .015) for sx in (-1, 1) for sz in (-1, 1)]
            for i, y in enumerate((.72, 2.35)):
                for sz in (-1, 1): box(3.4, .13, .06, 0, y, sz * .8, 'iron', .01)
                for sx in (-1, 1): box(.06, .13, 1.6, sx * 1.72, y, 0, 'iron', .01); box(.05, .05, 1.6, sx * 1.72, y + .75, 0, 'iron', .01)
                box(3.3, .34, 1.5, 0, y + .22, 0, 'olive', .1); drape(3.25, 1.45, y + .42, sheets[i][0], over=.2, seed=i * 3 + x, wrinkle=.06); pillow(.75, 1.05, .28, -1.2, y + .57, .05, sheets[i][1], ry=.2 * (i - .5), seed=i + x); heap(1.5, .3, 1.1, .6, y + .4, .1, sheets[i][2], i * 5 + 3 + x, .45)
            [cyl(.022, 1.62, 1.2 + k * .52, 1.5, .87, 'iron', n=12) for k in (0, 1)] if False else None
            for k in range(5): cyl(.022, .55, 1.4, .55 + k * .4, .9, 'iron', rot=(0, math.pi / 2, 0), n=12)
            [cyl(.026, 2.3, 1.4 + s * .28, 1.25, .9, 'iron', n=12) for s in (-1, 1)]
    bunk(-3.7, -3.95, 0, (('navy', 'linen', 'ankara'), ('linen', 'navy', 'teal')), 'Two beds. Four people sleep here. Do not ask.')
    bunk(4.55, -1.9, -math.pi / 2, (('plum', 'linen', 'char'), ('olive', 'rose', 'navy')), 'The top bunk. Somebody is pretending to be asleep in the group chat too.')
    fold(-5.4, -3.6, .35, 2.28, -3.04, 'ankara', 6, .045, seed=4)
    # the desk with the laptop
    with at(.35, -4.2, say='The laptop. One finger did this.'):
        box(2.7, .08, 1.15, 0, 1.33, 0, 'pine', .02); [box(.09, 1.3, .09, sx * 1.27, .65, sz * .5, 'pine', .015) for sx in (-1, 1) for sz in (-1, 1)]; box(2.5, .28, .04, 0, 1.13, .5, 'pine', .01)
        with at(-.45, .05, .12, 1.37): box(.72, .035, .5, 0, .02, 0, 'grey', .015); box(.62, .004, .26, 0, .04, -.06, 'black', .002); box(.2, .004, .14, 0, .04, .16, 'black', .002); box(.72, .5, .025, 0, .27, -.31, 'grey', .012, rx=-.25); box(.66, .43, .005, 0, .275, -.293, 'screen', 0, rx=-.25)
        [box(.5, .07, .36, .78 + random.uniform(-.03, .03), 1.41 + i * .072, -.2, ('blue', 'red', 'papers', 'green')[i % 4], .012, ry=random.uniform(-.2, .2)) for i in range(6)]; cup(.35, .25, 1.37, 'blue'); bottle(1.15, .2, 'amber', 1.37); box(.55, .01, .7, .35, 1.376, .1, 'papers', 0, ry=.3) if False else None
    light('AREA', (-.12, 1.75, -4.2), 9, (.3, .55, 1), to=(-.1, 2.2, 0), size=.6, shape='RECTANGLE', size_y=.4)
    plastic_chair(1.15, -2.7, 2.2, 'blue', 'The chair is still warm. In every sense.')
    plastic_chair(1.75, -.35, .8, 'white', 'A plastic chair. Six men, one chair, no trust.')
    with at(-1.05, -.7, .2, say='Playing cards, groundnut, and total silence.'):
        carton(0, 0, 0, 1.3, .75, 1.0); [box(.17, .004, .25, random.uniform(-.45, .45), .757 + i * .003, random.uniform(-.3, .3), ('white', 'red')[i % 3 == 0], 0, ry=random.random() * 3) for i in range(14)]; lathe([(0, 0), (.18, 0), (.26, .1), (.25, .1), (.17, .015), (0, .015)], .42, .75, -.28, 'chrome'); cup(-.45, -.3, .755, 'red')
    heap(.5, .42, .4, 2.35, 0, -4.4, 'char', 8, .3); bucket(3.0, -4.4, 'green'); bucket(2.7, -3.7, 'red', .3, .5); [carton(-5.0, .72 * i, -1.2, .95, .7, 1.2, .05 * i) for i in range(3)]
    with at(-5.0, -1.2, 0, 2.17): box(.8, .5, .95, 0, .26, 0, 'navy', .1); tube([(-.0, .5, -.3), (0, .72, -.2), (0, .72, .2), (0, .5, .3)], .03, 'char')
    tube([(-1.75, 3.72, -4.6), (.3, 3.5, -4.55), (2.0, 3.55, -4.5), (5.4, 3.75, -4.4)], .012, 'white', 14)
    for x, m, w, l in ((-1.35, 'linen', .75, 1.2), (-.5, 'navy', .7, 1.05), (1.35, 'ankara', .8, 1.25), (2.2, 'denim', .6, 1.6)): fold(x - w / 2, x + w / 2, 3.55 - l, 3.55, -4.52, m, 2.4, .045, nx=60, seed=x)
    with at(-1.6, -4.55): slipper(0, 0, .3, 1.4, 'blue', 'white'); slipper(.36, 0, .35, 1.75, 'blue', 'white'); slipper(.85, 0, .3, 1.5, 'green', 'yellow')
    window(3.55, 2.95, -4.97, 1.9, 1.7, bars=True, louvre=True, energy=44)
    stand_fan(2.95, -2.75, -.5, 'The fan is facing one bed only. That is how the first argument started.', 'blue')
    with at(-5.3, -2.35, math.pi / 2, say='An iron, a hot plate and one socket. A miracle this building is standing.'): box(.5, .36, .08, 0, 1.6, 0, 'white', .02); tube([(0, 1.5, .08), (.1, 1.0, .15), (.3, .5, .2), (.35, .1, .3)], .02, 'black')
    tube_light(-.6, 4.86, -2.3, 0, 84); light('POINT', (4.4, 1.6, .9), 8, (1, .6, .35), shadow_soft_size=.2)

def compound():
    global WORLD; WORLD = (.10, .13, .20)
    box(16, .1, 15, 0, -.05, 1, 'paving', 0)
    box(11.4, 4.0, .3, 0, 2.0, -5.0, 'block', .02); box(11.5, .14, .45, 0, 4.05, -5.0, 'concrete', .03)
    for i in range(46): x = -5.6 + i * .25; box(.1, random.uniform(.16, .3), .012, x, 4.2, -5.0 + random.uniform(-.1, .1), ('glassy', 'amber', 'green')[i % 3], .003, ry=random.random() * 3, rz=random.uniform(-.35, .35))
    # the house on the left, the boundary on the right
    box(.3, 6.4, 13, -5.6, 3.2, .5, 'creamwall', .02); box(.3, 4.0, 13, 5.6, 2, .5, 'block', .02); box(.45, .14, 13, 5.6, 4.05, .5, 'concrete', .03); box(.07, .9, 13, -5.42, .45, .5, 'dado', .01)
    for i in range(9): box(1.5, .05, 1.55, -5.0, 6.35 - .0, -5.4 + i * 1.5, 'zinc', 0, rz=.16)
    # gate
    with at(1.9, -4.8, say='The gate. Bashir says nobody passed it. Bashir says many things.'):
        for s in (-1, 1): box(.45, 4.5, .5, s * 1.95, 2.25, 0, 'concrete', .03); lathe([(0, .5), (.2, .42), (.26, .26), (.2, .1), (.12, 0), (0, 0)], s * 1.95, 4.5, 0, 'concrete', 32)
        for s in (-1, 1):
            box(1.68, 3.6, .06, s * .86, 1.95, .06, 'black', .01); [box(1.66, .1, .08, s * .86, y, .1, 'iron', .01) for y in (.25, 1.95, 3.65)]; [box(.08, 3.5, .08, s * .86 + k * .8, 1.95, .1, 'iron', .01) for k in (-1, 1)]; [cyl(.025, .5, s * .86 - .7 + i * .2, 3.95, .06, 'iron', .004, n=8) for i in range(8)]
        tube([(-.35, 1.9, .16), (.35, 1.9, .16)], .045, 'chrome'); box(.22, .3, .12, .1, 1.72, .2, 'brass', .04)
    # generator
    with at(-2.45, -2.75, .35, say='Percy’s gen. It sings. That was the problem.'):
        for s in (-1, 1): tube([(s * .72, .12, -.5), (s * .72, 1.2, -.5), (s * .72, 1.32, -.4), (s * .72, 1.32, .4), (s * .72, 1.2, .5), (s * .72, .12, .5), (s * .72, .08, .4), (s * .72, .08, -.4), (s * .72, .12, -.5)], .042, 'iron', 16)
        [cyl(.04, 1.44, 0, y, z, 'iron', rot=(0, math.pi / 2, 0), n=16) for y, z in ((.1, -.42), (.1, .42), (1.3, -.36), (1.3, .36))]
        cushion(1.22, .36, .8, 0, 1.08, 0, 'red', puff=.22); lathe([(0, .05), (.1, .05), (.11, 0), (0, 0)], .3, 1.32, 0, 'black', 30); box(.62, .55, .55, -.28, .55, 0, 'grey', .06); [box(.03, .5, .56, -.55 + i * .07, .55, .02, 'iron', .005) for i in range(8)]; cyl(.27, .55, .32, .5, 0, 'chrome', rot=(0, math.pi / 2, 0), n=40); box(.5, .48, .07, .36, .52, .42, 'black', .03); [cyl(.055, .04, .24 + i * .2, .56, .47, 'yellow', rot=(math.pi / 2, 0, 0), n=20) for i in range(2)]
        tube([(-.5, .62, .3), (-.72, .7, .42), (-.95, .72, .42)], .055, 'iron'); cyl(.13, .4, -.68, .72, -.32, 'zinc', rot=(0, math.pi / 2, 0), n=24); [cyl(.17, .1, sx * .85, .17, -.42, 'black', rot=(0, math.pi / 2, 0), n=30) for sx in (-1, 1)]
    tube([(-1.9, .5, -2.3), (-1.5, .05, -1.9), (-2.6, .03, -1.2), (-4.2, .04, -1.0), (-5.3, .3, -.9), (-5.38, 1.8, -.8)], .03, 'black', 16)
    with at(-.75, -2.75, say='The spot. A dry square on a wet floor, exactly the size of 25 litres.'): box(.72, .006, .95, 0, .004, 0, 'concrete', 0, ry=.2)
    def jerry(x, z, ry, m, lie=False, y=0):
        with at(x, z, ry, y + (.36 if lie else 0), tilt=('Y', math.pi / 2) if lie else None):
            box(.62, 1.05, .82, 0, .54, 0, m, .1, seg=4); box(.2, .1, .3, 0, 1.12, .2, m, .03); tube([(0, 1.04, -.32), (0, 1.26, -.25), (0, 1.26, .08), (0, 1.06, .14)], .055, m); cyl(.09, .14, 0, 1.15, .3, m, n=24); [box(.05, .7, .012, s * .16, .55, .412, m, .005) for s in (-1, 1)]
    with at(1.75, -.95, .4, say='Other jerry cans. All empty. All claiming to be Percy’s.'): jerry(0, 0, 0, 'yellow'); jerry(.85, .15, .5, 'blue'); jerry(-.75, .75, 1.9, 'white', True)
    # a car under its cover
    with at(4.2, -1.65, -1.57 + .04, say='A car under a cover. Tyres flat, tank dry. We checked.'): car_cover()
    # water tank
    with at(-4.5, -4.15, say='The water tank. Full. In this compound, that is suspicious on its own.'):
        [box(.13, 2.3, .13, sx * .62, 1.15, sz * .55, 'iron', .01) for sx in (-1, 1) for sz in (-1, 1)]; box(1.6, .12, 1.45, 0, 2.35, 0, 'iron', .01); [tube([(-.62, .3, z), (.62, 2.1, z)], .03, 'iron') for z in (-.55, .55)]
        lathe([(0, 0), (.72, 0), (.74, .06), (.70, .35), (.74, .42), (.74, .5), (.70, .8), (.74, .87), (.74, .95), (.70, 1.25), (.72, 1.4), (.5, 1.62), (.26, 1.68), (.26, 1.78), (0, 1.8)], 0, 2.42, 0, 'black', 72); tube([(.6, 2.6, .3), (.8, 2.5, .4), (.8, .9, .45), (.8, .7, .6)], .035, 'white', 10)
    bucket(-3.45, -3.8, 'blue')
    # washing line and plants
    tube([(-5.4, 3.75, -1.9), (-2.5, 3.35, -3.4), (.0, 3.75, -4.8)], .012, 'white', 18)
    with at(-2.95, -3.15, .46): fold(-.95, -.1, 1.95, 3.42, 0, 'ankara', 2.6, .05, nx=70, seed=2); fold(.05, .8, 2.2, 3.44, 0, 'linen', 2.2, .05, nx=60, seed=7)
    with at(-4.75, -.2, say='A pot plant. Watered with something. Nothing here is wasted.'): lathe([(0, 0), (.32, 0), (.44, .6), (.5, .62), (.5, .7), (.43, .7), (.4, .6), (0, .58)], 0, 0, 0, 'concrete', 44); palm(0, .6, 0, 13, 1.25)
    with at(-4.7, 1.5): lathe([(0, 0), (.32, 0), (.44, .6), (.5, .62), (.5, .7), (.43, .7), (.4, .6), (0, .58)], 0, 0, 0, 'concrete', 44); palm(0, .6, 0, 11, 1.0)
    # house windows: one dark, one with light
    box(.5, .08, 2.1, -5.25, 1.57, -2.1, 'concrete', .02)
    with at(-5.42, -2.1, math.pi / 2, 2.6): box(1.7, 1.9, .03, 0, 0, 0, 'glassy', 0); [box(.08, 2.0, .14, s * .87, 0, .04, 'white', .01) for s in (-1, 0, 1)]; [box(1.8, .08, .14, 0, s * .97, .04, 'white', .01) for s in (-1, 1)]; [cyl(.02, 1.9, -.7 + i * .235, 0, .12, 'iron', n=10) for i in range(7)]
    with at(-5.42, .7, math.pi / 2, 2.6): box(1.7, 1.9, .03, 0, 0, 0, 'warm', 0); fold(-.85, .1, -.95, .95, .06, 'net', 5, .03, nx=60); [box(.08, 2.0, .14, s * .87, 0, .09, 'white', .01) for s in (-1, 0, 1)]; [box(1.8, .08, .14, 0, s * .97, .09, 'white', .01) for s in (-1, 1)]; [cyl(.02, 1.9, -.7 + i * .235, 0, .16, 'iron', n=10) for i in range(7)]
    light('AREA', (-5.2, 2.6, .7), 46, (1, .68, .36), to=(0, .4, -1), size=1.5)
    with at(-5.4, -.75, math.pi / 2, 3.9): box(.3, .4, .22, 0, 0, .1, 'black', .03); box(.24, .06, .16, 0, -.2, .12, 'warm', 0)
    light('SPOT', (-5.0, 3.7, -.8), 130, (1, .74, .45), to=(-1.6, 0, -2.2), spot_size=2.2, spot_blend=.7, shadow_soft_size=.12)
    box(.9, .02, .5, .3, .012, -.8, 'zinc', 0, ry=.4); heap(.35, .12, .3, 1.35, 0, -2.0, 'net', 3, .5)
    light('AREA', (3, 14, -16), 6500, (1, .62, .42), to=(0, 0, -2), size=9); light('AREA', (0, 12, 3), 900, (.45, .6, 1), to=(0, 0, 0), size=16)
def palm(x, y, z, n, s):
    for i in range(n):
        a = i * 2.4; lift = .75 + .5 * random.random(); L = s * (.8 + .35 * random.random()); pts = [Vector((math.cos(a) * L * t * .75, L * (lift * t * 1.5 - 1.15 * t * t), math.sin(a) * L * t * .75)) for t in [k / 8 for k in range(9)]]; tube([(x + p.x, y + p.y, z + p.z) for p in pts], .016 * s, 'leaf', 4)
        me = bpy.data.meshes.new('p'); vs, fs = [], []
        for k in range(16):
            t = .18 + .8 * k / 15; f = t * 8; q = min(7, int(f)); p = pts[q].lerp(pts[q + 1], f - q); d = (pts[q + 1] - pts[q]).normalized(); side = Vector((-math.sin(a), 0, math.cos(a))); l = s * .34 * math.sin(math.pi * min(1, t * .9 + .1)) + .03
            for sg in (-1, 1): b = len(vs); tip = p + side * sg * l + d * l * .7 - Vector((0, l * .35, 0)); m1 = p + side * sg * l * .5 + d * l * .28; vs += [P(x + v.x, y + v.y, z + v.z) for v in (p, m1 + d * .035 * s, tip, m1 - d * .035 * s)]; fs.append((b, b + 1, b + 2, b + 3))
        me.from_pydata(vs, [], fs); o = bpy.data.objects.new('p', me); S.collection.objects.link(o); m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = .008; finish(o, 'leaf')
def car_cover():
    """A saloon under a dust sheet: side profile swept across, then wrinkled."""
    prof = [(-3.1, .45), (-3.05, .95), (-2.7, 1.22), (-1.6, 1.34), (-1.0, 1.75), (-.4, 2.05), (.6, 2.08), (1.35, 1.8), (2.0, 1.42), (2.75, 1.36), (3.05, 1.05), (3.1, .45)]; n, k = 120, 44; vs, fs = [], []
    X = [p[0] for p in prof]; L = [0]
    for a, b in zip(prof, prof[1:]): L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    for i in range(n + 1):
        s = L[-1] * i / n; q = max(j for j in range(len(L)) if L[j] <= s + 1e-9); q = min(q, len(L) - 2); f = (s - L[q]) / (L[q + 1] - L[q]); x = prof[q][0] + (prof[q + 1][0] - prof[q][0]) * f; top = prof[q][1] + (prof[q + 1][1] - prof[q][1]) * f
        for j in range(k + 1):
            v = j / k * 2 - 1; e = abs(v); hw = 1.22 - .16 * max(0, top - 1.35); flat = .62
            if e < flat: z = v / flat * hw * .86; y = top - .06 * (v / flat) ** 2
            else: t = (e - flat) / (1 - flat); z = math.copysign(hw * (.86 + .14 * math.sin(min(1, t * 2.2) * math.pi / 2)) + .05 * t, v); y = top - .06 - (top - .28) * t ** 1.05
            w = .05 * mnoise.noise((x * 1.3, v * 3, 2)) + .035 * mnoise.noise((x * 4, v * 5, 7)); r = .045 * math.sin(x * 9 + 2 * math.sin(x * 2)) * max(0, (e - .7) / .3); vs.append(P(x, max(.12, y + w), z + math.copysign(r + w, v)))
    for i in range(n):
        for j in range(k): a = i * (k + 1) + j; fs.append((a, a + 1, a + k + 2, a + k + 1))
    me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('c', me); S.collection.objects.link(o); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = .03; finish(o, 'tarp')
    for x in (-1.95, 1.95):
        for s in (-1, 1): cyl(.42, .3, x, .42, s * 1.0, 'black', rot=(math.pi / 2, 0, 0), n=40, bevel=.05); cyl(.24, .32, x, .42, s * 1.0, 'chrome', rot=(math.pi / 2, 0, 0), n=30)

def lab():
    shell('porcelain', 'plaster', ceil='ceiling', dado='bluewall')
    def station(x, z, ry, on=False, say=None, chair=True, y=0):
        with at(x, z, ry, y, say=say):
            box(1.85, .07, 1.15, 0, 1.32, 0, 'pine', .015); [box(.05, 1.3, 1.05, s * .88, .65, 0, 'pine', .01) for s in (-1, 1)]; box(1.75, .7, .03, 0, .95, -.5, 'pine', .01)
            box(1.02, .64, .06, -.1, 1.88, -.22, 'black', .02); box(.95, .56, .005, -.1, 1.89, -.187, 'screen' if on else 'glassy', 0); box(.12, .3, .05, -.1, 1.5, -.27, 'black', .01); box(.5, .025, .32, -.1, 1.367, -.22, 'black', .01)
            box(.86, .035, .3, -.1, 1.375, .22, 'black', .012); [box(.052, .02, .045, -.1 - .36 + c * .0655, 1.4, .125 + r * .055, 'grey', .006) for r in range(4) for c in range(12)]; box(.13, .05, .2, .52, 1.38, .22, 'black', .03); tube([(.52, 1.37, .12), (.6, 1.37, -.1), (.4, 1.37, -.35)], .008, 'black')
            box(.36, .85, .85, .6, .46, -.05, 'black', .02); box(.03, .03, .01, .6, .8, .38, 'lime' if on else 'grey', 0)
            if chair: office_chair(random.uniform(-.2, .1), 1.05, random.uniform(-.6, .6) + math.pi)
    def office_chair(x, z, ry):
        with at(x, z, ry):
            cushion(.86, .15, .82, 0, .85, 0, 'char', puff=.25); cushion(.8, .85, .13, 0, 1.55, -.42, 'char', rx=-.1, puff=.15); tube([(0, .8, -.3), (0, .85, -.52), (0, 1.4, -.5)], .035, 'black'); cyl(.045, .5, 0, .52, 0, 'chrome', n=20)
            for i in range(5): a = i * 1.2566; tube([(0, .26, 0), (math.cos(a) * .25, .2, math.sin(a) * .25), (math.cos(a) * .45, .13, math.sin(a) * .45)], .035, 'black', 5); cyl(.065, .06, math.cos(a) * .45, .065, math.sin(a) * .45, 'black', rot=(math.pi / 2, 0, a), n=18)
    station(-3.9, -4.35, 0); station(-1.95, -4.35, 0); station(0, -4.35, 0, True, 'The one that logs in. It was still on when we came.', chair=False); office_chair(1.3, -3.2, -2.3)
    station(-3.75, -1.1, .02, chair=True); station(-1.8, -1.1, .02, say='The rows. Every screen here has shown that page at least once.', chair=False)
    station(4.7, -2.7, -math.pi / 2); station(4.7, -.7, -math.pi / 2, chair=True)
    light('AREA', (-.1, 1.95, -4.4), 24, (.3, .52, 1), to=(0, 1.6, 0), size=.9, shape='RECTANGLE', size_y=.55)
    window(3.25, 2.9, -4.97, 2.3, 2.0, energy=70); 
    with at(3.25, -4.7, say='The window. The catch is broken, and it was not broken by the wind.'): box(2.6, .1, .4, 0, 1.75, 0, 'white', .02); box(.09, .3, .07, 0, 2.7, -.12, 'chrome', .015); tube([(0, 2.62, -.08), (.05, 2.6, .05), (.2, 2.5, .08)], .022, 'chrome')
    with at(-2.0, -4.93, say='“Lab rules: no food, no noise, no social media.” Two out of three.'): box(3.0, 1.35, .05, 0, 3.45, 0, 'white', .01); [box(3.1, .06, .09, 0, 3.45 + s * .7, .01, 'chrome', .01) for s in (-1, 1)]; [box(.06, 1.45, .09, s * 1.52, 3.45, .01, 'chrome', .01) for s in (-1, 1)]; box(1.0, .05, .14, 0, 2.72, .07, 'chrome', .01)
    with at(-5.1, -2.9, math.pi / 2, say='The server. It remembers everything. That is how we found the lab.'):
        box(1.2, 3.5, 1.0, 0, 1.75, 0, 'black', .03); [box(1.02, .22, .03, 0, .5 + i * .27, .51, 'iron', .01) for i in range(11)]; [box(.035, .03, .01, -.4 + (i % 4) * .08, .5 + (i // 4) * .27, .53, ('lime', 'lime', 'warm')[i % 3], 0) for i in range(40)]
    with at(1.35, -4.75, 0, 4.1, say='The air conditioner. For the computers, not for you.'): box(2.0, .62, .5, 0, 0, 0, 'white', .08); [box(1.8, .03, .1, 0, -.2 + i * .06, .24, 'grey', .005) for i in range(3)]
    with at(2.3, -1.3, .5, say='Her seat. She has not come back to it.'): office_chair(0, 0, 0); 
    with at(2.95, -3.9): lathe([(0, .02), (.3, .02), (.36, .7), (.33, .7), (.27, .04), (0, .04)], 0, 0, 0, 'grey', 40); heap(.5, .16, .5, 0, .5, 0, 'papers', 4, .5)
    for i in range(7): box(.42, .004, .58, random.uniform(.3, 2.6), .006 + i * .002, random.uniform(-2.8, -.4), 'papers', 0, ry=random.random() * 3)
    [tube([(x, .04, -4.9), (x + .3, .03, -3.6), (x + .1, .03, -2.4), (x + .4, .03, -1.6)], .018, 'black', 10) for x in (-2.9, -2.8)]
    tube_light(-2.4, 4.92, -2.4, 0, 84); tube_light(2.2, 4.92, -2.2, 0, 60, on=False); tube_light(-1.6, 4.92, .8, 0, 26)
SET = {k: globals()[k] for k in ('parlour', 'kitchen', 'laundry', 'hostel', 'compound', 'lab')}
