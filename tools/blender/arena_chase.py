# Run For It: a mossy forest path that rolls past from right to left for ever. Everything repeats after L metres, so each depth is one long picture whose ends meet.
#   python arena_chase.py strips [k spp [name,name]]   python arena_chase.py log | hive | rock   python arena_chase.py pack
# The pictures are taken by a camera without perspective that looks down at a slant; pack() paints them back on simple shapes at their real depth, so the game's camera makes the parallax.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
import arena_kit as AK, mathutils
AK.RICH, AK.GLOW = 1.16, True; MODE = sys.argv[1] if len(sys.argv) > 1 else 'strips'; DIR = os.path.join(TMP, 'chase'); os.makedirs(DIR, exist_ok=True)
L, FAR, LAP, SUN, EXP = 32., 64., 2., unit([-.66, .40, .64]), 1.2; HY = 3.2
# name: slant of the camera, lowest and highest point of the picture (along the slanted up), pixels a metre, period, haze
PASS = dict(bank=(24, -4.2, -.75, 96, L, 0), verge=(14, .54, 3.5, 96, L, 0), wall=(12, .75, 8.2, 96, L, .04), mid=(9, 1.3, 9.2, 64, L, .30), far=(6, -.6, 11.2, 40, FAR, .60), canopy=(12, 4.4, 7.9, 96, L, 0))
def up(p): p = math.radians(p); return np.array([0, math.sin(p), math.cos(p)])
def ring(x, f=1., P=L): R = P / 2 / PI; a = np.asarray(x, float) / R; return R * np.cos(a) * f, R * np.sin(a) * f
def R3(x, y, f=1., k=0., P=L): a, b = ring(x, f, P); return np.stack(np.broadcast_arrays(a + k, b, np.asarray(y, float) * f), -1)
def fold(x, c, P=L): return (np.asarray(x, float) - c + P / 2) % P - P / 2
GAPS = [(-4.6, 3.1), (9.6, 2.5)]
def gap(x): return np.max([sstep(w + .9, w - .7, np.abs(fold(x, c))) for c, w in GAPS], 0)
def terr(x, y):
    """path, then a stepped mossy cliff with two openings; in front the bank falls away"""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); w = .75 * fbm(R3(x, y, .45, 5), 4) + .15 * fbm(R3(x, y, 1.8), 4); s = y - 4.75 + w; st = lambda lo, hi, k: k * sstep(lo, hi, s); g = gap(x + .9 * noise(R3(x, y, 1.1, 90)) + .5 * noise(R3(x, y, 2.6, 120)))
    z = st(.0, .55, 1.35) + st(1.0, 1.5, 1.4) + st(2.2, 2.8, 2.0) + st(3.6, 4.2, 2.4) + .2 * np.maximum(0, s) * (s < 6); z += (.24 * ridged(R3(x, y, .85, 8), 4) + .1 * fbm(R3(x, y, 2.6), 3)) * sstep(0, .5, s); z = z * (1 - .93 * g); z = np.where(y > 9.5, z * sstep(12.5, 9.5, y) + .3, z) if np.any(y > 9.5) else z
    b = -HY - .12 + .16 * fbm(R3(x, 0 * y, .6, 3), 3) - y; return z + (-1.15 * sstep(0, .9, b) - .5 * np.maximum(0, b - .3) + .14 * fbm(R3(x, y, 1.2), 3) * sstep(0, .4, b)) + .05 * fbm(R3(x, y, .8), 3) * sstep(3., 3.6, np.abs(y))
def big(name, pts, rad, sd, mat, m=200, twist=2.2, lobes=5, Ly=None, n=300):
    """a thick trunk, twisted like wrung cloth"""
    q = tube(pts, rad, n, m, .05, sd, 1, .06); V = q[0].reshape(n, m, 3).copy(); th = np.arange(m) / m * 2 * PI; c0 = V.mean(1, keepdims=True); s1 = np.linspace(0, 1, n)[:, None]; k = 1 + .13 * np.cos(th[None] * lobes + s1 * twist * 6 + noise(P3(s1 * 3, 0 * s1, sd)) * 1.5) * (1 - .4 * s1) + .05 * np.cos(th[None] * lobes * 2.7 - s1 * twist * 9) + .06 * ridged(np.stack([np.cos(th)[None] * 2 + 0 * s1, np.sin(th)[None] * 2 + 0 * s1, 0 * th[None] + s1 * 5 + sd], -1), 3); V = c0 + (V - c0) * k[..., None]; return put(mesh(name, V.reshape(-1, 3), q[1], mat, q[2]), layer=Ly)
def lights():
    sun(SUN, 0xffe0b6, 6.4, 1.9, (0xb4c6bc, 1.7), 0x5f5a44); f = bpy.data.lights.new('fill', 'SUN'); f.energy = 2.3; f.color = srgb(0xdde6c8)[:3]; f.angle = math.radians(50); o = bpy.data.objects.new('fill', f); bpy.context.scene.collection.objects.link(o); o.rotation_euler = mathutils.Vector((.35, -.75, .6)).to_track_quat('Z', 'Y').to_euler()
def slant(p, w, cx, cv, cy=0.):
    """a camera without perspective, w metres wide, its middle on height cv along the slanted up"""
    c = bpy.data.cameras.new('s'); o = bpy.data.objects.new('s', c); bpy.context.scene.collection.objects.link(o); c.type = 'ORTHO'; c.ortho_scale = w; c.clip_end = 300; u = up(p); d = np.array([0, u[2], -u[1]]); o.location = np.array([cx, 0, 0]) + u * cv - d * 90 + d * (cy if cy else 0); o.rotation_euler = mathutils.Vector(-d).to_track_quat('Z', 'Y').to_euler(); return o
def save(name, a, k=0.):
    """grade, close the ends over LAP metres, keep"""
    al = a[..., 3:]; rgb = a[..., :3]; np.savez_compressed(os.path.join(DIR, name + '.npz'), a=a.astype(np.float16))

def scene():
    begin(); seed(77); bark = m_bark('bark'); M = greens(); G = garden(M); rock = m_stone('rock', 0x4a463d, 0x857e70, .62); cliff = m_stone('cliff', 0x453f35, 0x877d6c, .72, scale=.8)
    # path
    W0, W1 = -20., 18.; px = 3040; X, Y = np.meshgrid(W0 + (np.arange(px) + .5) / px * (W1 - W0), -3.8 + (np.arange(608) + .5) / 608 * 7.6); q = P3(X, Y); tread = 1 - sstep(2.35, 3.15, np.abs(Y) + .5 * fbm(q * .7 + 9, 4)); lane = np.abs(np.sin(Y * 1.9 + .8 * noise(q * np.array([.25, .5, 1])))); ht, col, moss = soil(q, np.abs(Y) - HY, tread * (.86 + .14 * lane), None, 0x4c4334, 0x907c5e, .05); nx, ny = 1500, 300; GX, GY = np.meshgrid(np.linspace(W0, W1, nx), np.linspace(-3.8, 3.8, ny)); hz = np.asarray(Image.fromarray(ht.astype(np.float32)).resize((nx, ny), Image.BOX)); z = terr(GX, GY)
    put(mesh('path', P3(GX, GY, z + hz - .3 * sstep(-3.0, -3.2, GY) - .3 * sstep(3.15, 3.35, GY)).reshape(-1, 3), grid(nx, ny), m_painted('trod', np.clip(col * .95, 0, 1)[::-1], ht[::-1], moss[::-1], .014, .92), np.stack([(GX - W0) / (W1 - W0), (GY + 3.8) / 7.6], -1).reshape(-1, 2)), layer='path')
    land(lambda x, y: np.where(y > 3.3, terr(x, y), -4), cliff, lambda x, y: 0 * x, (-27, 27), (3.0, 9.4), (1700, 420), .05, 'wall', 'cliff')
    land(lambda x, y: np.where(y < -3.02 + .3 * fbm(R3(x, 0, 1.3, 7), 4), terr(x, y) + .03, -4), m_earth('bed', 0x6a5a42, 0x2e281c, .6), lambda x, y: 0 * x + .8, (-27, 27), (-10, -3), (1300, 260), .06, 'bank', 'bankland')
    land(lambda x, y: np.where((y > 2.95 + .35 * fbm(R3(x, 0, 1.2, 17), 4)) & (y < 4.8 + .5 * noise(R3(x, 0, .9, 37))), np.minimum(terr(x, y), .5) + .3 * np.maximum(0, fbm(R3(x, y, 1.3, 27), 3)) * sstep(3.2, 4., y) + .03, -4), m_earth('foot', 0x6a5a42, 0x2e281c, .7), lambda x, y: 0 * x + .6, (-27, 27), (2.6, 5.4), (1300, 110), .05, 'verge', 'footland')
    bm = bmesh.new(); me = bpy.data.objects['footland'].data; bm.from_mesh(me); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1], context='VERTS'); bm.to_mesh(me); bm.free()
    deep = m_earth('deep', 0x5a4a30, 0x2c2616, .75); land(lambda x, y: .3 + .3 * fbm(R3(x, y, .4), 3), deep, lambda x, y: 0 * x + .8, (-27, 27), (9.2, 22), (500, 150), .06, 'mid', 'midland'); land(lambda x, y: -2.4 + .5 * fbm(R3(x, y, .2, 0, FAR), 3), deep, lambda x, y: 0 * x + .8, (-50, 50), (22, 60), (400, 200), .1, 'far', 'farland')
    glow = Mat('glow'); gz = glow.n('ShaderNodeSeparateXYZ', Vector=glow.n('ShaderNodeNewGeometry').outputs['Position']).outputs[2]; glow.done(glow.n('ShaderNodeEmission', Color=glow.mix(glow.map(gz, -4, 9), srgb(0xaab66e), srgb(0xe8e4b8)), Strength=1.4).outputs[0]); o = put(mesh('glow', [(-120, 62, -20), (120, 62, -20), (120, 62, 30), (-120, 62, 30)], np.array([[0, 1, 2, 3]]), glow.m), layer='far'); o.visible_diffuse = o.visible_shadow = False
    def sow(kind, n, y0, y1, sc, ly, near=None, tilt=.12, x0=-L / 2, x1=L / 2, dz=0., half=1.):
        k = 0
        for _ in range(n * 25):
            if k >= n: break
            x, y = rr(x0, x1), rr(y0, y1)
            if near is not None and rng.random() > near(x, y): continue
            t = float(terr(x, y)) if ly != 'far' else -2.4; t = .3 if ly == 'mid' else t; put(G[kind][rng.integers(len(G[kind]))], (x, y, t - .02 + dz), (rr(-tilt, tilt), rr(-tilt, tilt), rr(0, 6.28)), rr(*sc), ly); k += 1
    def giant(name, x, y, R, sd, side, H=9.5):
        big(name, [(x, y, .7), (x + .3 * side, y, 2.2), (x + .1 * side, y + .3, 4.2), (x + .6 * side, y + .2, 6.4), (x + .5 * side, y, H)], [R * 1.3, R, R * .84, R * .8, R * .95], sd, bark, Ly='wall')
        for i in range(9): a = i / 9 * 2 * PI + sd; l = R * rr(1.9, 2.8); ex, ey = x + math.cos(a) * l * 1.2, max(3.35, y + math.sin(a) * l * .7); e = min(float(terr(ex, ey)), 1.1); big(f'{name}r{i}', [(x + math.cos(a) * R * .35, y + math.sin(a) * R * .35, 2.6 + rr(-.4, .4)), (x + math.cos(a) * R, y + math.sin(a) * R, 1.5), (x + math.cos(a + .15) * l * .8, y + (ey - y) * .7, e / 2 + .5), (ex, ey, e + .05), (x + math.cos(a + .1) * l * 1.6, max(3.3, ey - .1), e - .3)], [R * .42, R * .36, R * .27, R * .19, R * .08], sd + i, bark, 60, 1.2, 3, 'wall', 110)
        for i, (dx, dz, u_) in enumerate([(3.6, 1.2, 5.2), (-2.8, 1.8, 5.8)]): big(f'{name}a{i}', [(x + .2 * side, y, u_ - 1.2), (x + side * dx * .4, y - .3, u_), (x + side * dx * .8, y - .5, u_ + dz * .4), (x + side * dx * 1.4, y - .6, u_ + dz + .5)], [R * .52, R * .4, R * .27, R * .05], sd + 30 + i, bark, 80, 1.6, 3, 'wall', 140)
    giant('gA', -12.2, 5.1, .95, 3, 1); giant('gB', 2.2, 5.4, .8, 14, -1); giant('gC', 14.4, 5.9, .62, 22, -1)
    # stones: along the foot of the cliff, in the bank
    for i, (x, y, r) in enumerate([(-15, 3.9, .5), (-8.6, 4.2, .62), (-6.9, 3.9, .34), (-1.6, 4.1, .5), (5.3, 4.0, .58), (6.5, 3.7, .3), (12.6, 4.2, .5), (-3.8, 6.4, .8), (10.2, 6.2, .7)]): put(boulder(f'b{i}', rock, 160 + i, (r, r * rr(.8, 1), r * rr(.65, .85)), 11, .075, 6), (x, y, float(terr(x, y)) + r * .2), (rr(-.2, .2), rr(-.2, .2), rr(0, 6)), layer='wall' if y > 4.5 else 'verge')
    for i in range(80): x = rr(-16, 16); y = -HY - .1 - abs(rng.normal()) * .9; r = rr(.08, .3) ** 1.0; put(boulder(f's{i % 16}', rock, 200 + i % 16, (.95, .8, .6), 9, .06, 5) if i < 16 else bpy.data.meshes[f's{i % 16}'], (x, y, float(terr(x, y)) + r * .1), (rr(-.3, .3), rr(-.3, .3), rr(0, 6)), r, 'bank')
    for i in range(26): x = rr(-16, 16); s_ = -1 if i % 2 else 1; put(bpy.data.meshes[f's{i % 16}'], (x, s_ * rr(2.7, 3.15), .0), (0, 0, rr(0, 6)), rr(.05, .13), 'path')
    # creepers down the walls and roots over the ledges
    for i in range(34):
        x = rr(-16, 16); y1 = 8.0 + rr(-1.2, .8)
        if gap(x) > .1: continue
        put(climber([(x + .25 * math.sin(k * 1.3 + i), y1 - k * .45, float(terr(x, y1 - k * .45)) + .12) for k in range(rng.integers(4, 8))], M['cover'], f'vine{i}', rr(.18, .28), .04, .012, .16, (0, -1, .4)), layer='wall')
    # undergrowth: big leaves in clumps with quiet between them
    clump = lambda f, k: (lambda x, y: float(sstep(-.05, .35, fbm(R3(x, 0, f, k), 2))))
    sow('taro', 15, 3.6, 4.5, (.75, 1.25), 'verge', clump(.5, 21)); sow('split', 11, 3.8, 4.5, (.85, 1.25), 'verge', clump(.5, 31)); sow('fern', 34, 3.45, 4.5, (.6, 1.2), 'verge', clump(.4, 41)); sow('bush', 12, 3.9, 4.6, (.55, .95), 'verge', clump(.5, 51)); sow('grass', 90, 3.2, 4.2, (.45, .95), 'verge'); sow('cover', 130, 3.2, 4.8, (.6, 1.2), 'verge'); sow('clover', 60, 3.15, 4.0, (.6, 1.), 'verge')
    G_ = lambda x, y: float(gap(x) > .6); W_ = lambda x, y: float(gap(x) < .3)
    sow('fern', 60, 5.2, 9., (.7, 1.35), 'wall', W_); sow('taro', 16, 5.4, 9., (.8, 1.2), 'wall', W_); sow('banana', 8, 5.4, 8.5, (.8, 1.15), 'wall', W_); sow('bush', 22, 5.3, 9., (.6, 1.1), 'wall', W_); sow('cover', 260, 4.6, 9.2, (.7, 1.4), 'wall', None, .4); sow('grass', 60, 4.8, 8.5, (.5, 1.), 'wall')
    sow('bush', 22, 6., 9.2, (.7, 1.15), 'wall', G_); sow('fern', 22, 5.2, 9., (.8, 1.3), 'wall', G_); sow('taro', 6, 5.4, 8., (.8, 1.1), 'wall', G_)
    sow('bush', 60, 10, 17, (1., 1.8), 'mid'); sow('banana', 14, 10, 16, (.9, 1.4), 'mid'); sow('fern', 24, 9.6, 14, (.9, 1.5), 'mid'); sow('palm', 8, 11, 17, (1.1, 1.7), 'mid')
    for i, (x, y, R) in enumerate([(-14, 14, .42), (-8.2, 12.6, .3), (-5.6, 16, .55), (-2.7, 13, .26), (4.6, 15, .4), (8.4, 13, .34), (11.2, 16.5, .55), (14.2, 12.4, .22)]): big(f'mid{i}', [(x, y, -.3), (x + .2, y, 1.2), (x - .4 + .15 * i, y, 4), (x + .4, y, 8), (x + .4, y, 14)], [R * 2, R * 1.15, R * .9, R * .8, R * .8], 50 + i, bark, 70, 1.5, 5, 'mid', 160)
    sow('bush', 120, 27, 50, (1.8, 3.4), 'far', None, .2, -32, 32); sow('banana', 20, 26, 40, (1.4, 2.2), 'far', None, .2, -32, 32); sow('palm', 14, 28, 44, (2, 3), 'far', None, .2, -32, 32)
    for i in range(15): x = -32 + 64 * (i + rr(.1, .9)) / 15; y = rr(28, 50); R = rr(.4, 1.); big(f'far{i}', [(x, y, -3), (x + .2, y, -1), (x + rr(-.6, .6), y, 4), (x + .5, y, 10), (x + .4, y, 20)], [R * 2.1, R * 1.15, R * .9, R * .8, R * .8], 80 + i, bark, 50, 1.5, 5, 'far', 100)
    # canopy fringe and lianas; between them the light comes through
    for i in range(46): x = rr(-16, 16); y = rr(3.4, 4.6); put(G['bush'][i % 3], (x, y, 6.5 + rr(-.1, .7) + .75 * float(gap(x)) - .5 * float(noise(R3(x, 0, .6, 60)))), (PI + rr(-.4, .4), rr(-.4, .4), rr(0, 6)), rr(.7, 1.25), 'canopy')
    for i in range(20): x = rr(-16, 16); y = rr(3.6, 4.5); l = rr(.8, 2.0); put(climber([(x + .12 * math.sin(k + i), y, 7.2 - l * k / 4) for k in range(5)], M['cover'], f'lv{i}', rr(.17, .26), .035, .012, .12, (0, -1, .2)), layer='canopy')
    for i in range(12): x = rr(-16, 16); y = rr(4., 4.6); l = rr(2., 3.6); q = tube([(x, y, 7.6), (x + rr(-.15, .15), y, 7.6 - l * .4), (x + rr(-.3, .3), y, 7.6 - l * .75), (x + rr(-.35, .35), y, 7.6 - l)], [.035, .03, .024, .01], 60, 12, .05, i, 1, .06); put(mesh(f'li{i}', q[0], q[1], bark, q[2]), layer='canopy')
    # the bank in front
    sow('grass', 150, -3.75, -3.15, (.45, .85), 'bank'); sow('clover', 110, -4.4, -3.2, (.6, 1.1), 'bank'); sow('cover', 130, -5.6, -3.5, (.6, 1.2), 'bank'); sow('fern', 60, -6.6, -3.7, (.5, 1.), 'bank', clump(.5, 71)); sow('taro', 22, -6.6, -4.2, (.55, .95), 'bank', clump(.6, 81)); sow('broad', 14, -6.6, -4., (.5, .85), 'bank', clump(.6, 91)); sow('dead', 30, -6, -3.2, (.5, 1.), 'bank'); sow('grass', 80, -6, -3.8, (.6, 1.), 'bank')
    for i in range(230):
        x = rr(-16, 16); y = rr(-3.15, 3.15); e = abs(y)
        if rng.random() > (.22 if e < 2.3 else 1): continue
        put(G['few' if e < 2.3 else ['clover', 'grass', 'clover', 'few'][i % 4]][i % 3], (x, y, .012), (0, 0, x), rr(.3, .55) if e >= 2.3 else rr(.4, .8), 'path')
    sh = Shade(SUN)
    for x, y, k in [(-13, 1.2, .5), (-9.5, -1.6, .5), (-6.6, 2.0, .4), (-3.0, -.4, .42), (.6, 1.7, .5), (3.6, -1.8, .5), (7.0, .8, .45), (10.4, -2.2, .45), (13.4, 1.4, .5), (-11, -5, .6), (-1, -4.6, .6), (8, -5, .6)]: sh.at(x, y, k, 14)
    lights(); lamp((-2, 30, 16), 16000, 0xffe6a8, 2., (2, 14, 0), 70, 1.)
    # the ends meet: whatever stands near one end also stands past the other
    bpy.context.view_layer.update(); n = 0
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH' or o.name in ('path', 'cliff', 'bankland', 'midland', 'farland', 'footland', 'glow'): continue
        P, far = (FAR, 20) if o.get('L') == 'far' else (L, 10); cx = float(np.mean([(o.matrix_world @ mathutils.Vector(c)).x for c in o.bound_box]))
        for s in (-P, P):
            if abs(cx + s) < P / 2 + far: d = o.copy(); d.location = o.location + mathutils.Vector((s, 0, 0)); bpy.context.scene.collection.objects.link(d); n += 1
    print('scene ready', len(bpy.context.scene.objects), 'copies', n, flush=True)

def strips(k=1., spp=22, names=None):
    scene()
    for n in names or ['path', *PASS]:
        if n == 'path': w, h = round((L + LAP) * 96 * k), round(2 * HY * 96 * k); cam = camera((L + LAP, -LAP / 2, 0.))
        else: p, v0, v1, d, P, hz = PASS[n]; w, h = round((P + LAP) * d * k), round((v1 - v0) * d * k); cam = slant(p, P + LAP, -LAP / 2, (v0 + v1) / 2)
        only(lambda o: o.get('L') == n); a = render(os.path.join(DIR, 'r_' + n), cam, w, h, spp); np.savez(os.path.join(DIR, n + '.npz'), a=a.astype(np.float16))

def closed(a, P):
    """the first LAP metres melt into the last ones; what is left is exactly one period"""
    w = a.shape[1]; m = round(w * LAP / (P + LAP)); t = sstep(0, 1, (np.arange(m) + .5) / m)[None, :, None].astype(np.float32); b = a[:, m:].copy(); b[:, -m:] = b[:, -m:] * (1 - t) + a[:, :m] * t; return b
def finish(n, solid=False):
    a = np.load(os.path.join(DIR, n + '.npz'))['a'].astype(np.float32); P = PASS[n][4] if n in PASS else L; a = closed(a, P); al = np.clip(a[..., 3:], 0, 1); rgb = a[..., :3] / np.maximum(al, 1e-3); hz = PASS[n][5] if n in PASS else 0
    lum = rgb.max(-1, keepdims=True); rgb = rgb / np.maximum(1, lum / .42) ** .65 if n in ('verge', 'bank', 'wall', 'canopy') else rgb
    if n == 'verge': rgb = rgb + np.array([.010, .016, .005])
    if hz: h, w = al.shape[:2]; v = np.linspace(1, 0, h)[:, None, None]; f = hz * (.75 + .4 * v); rgb = rgb * (1 - f) + np.array([.80, .80, .42]) * f * (.7 + .3 * v)
    if n == 'canopy': k = sstep(.72, .97, np.linspace(1, 0, len(al)))[:, None, None]; al2 = al + (1 - al) * k; rgb = (rgb * al * (1 - .6 * k) + np.array([.010, .016, .006]) * (al * .6 * k + (1 - al) * k)) / np.maximum(al2, 1e-3); al = al2
    if solid: return Image.fromarray(grade(rgb, EXP))
    g = bleed(grade(rgb, EXP).astype(np.float32), al[..., 0], 8); return Image.fromarray(np.dstack([np.clip(g, 0, 255), al * 255]).astype(np.uint8), 'RGBA')

def log():
    """the fallen trunk across the path: modelled fine, its light baked onto a simple one"""
    begin(); seed(5); bark = m_bark('bark', 0x35281c, 0x8a765a, .62); n, m = 420, 260; H = 2.86; q = tube([(0, -H, .39), (.02, -1.2, .41), (-.02, .8, .40), (0, H, .39)], [.405, .385, .39, .40], n, m, .13, 9, 1, .05); V = q[0].reshape(n, m, 3); put(mesh('body', q[0], q[1], bark, q[2]))
    s = Mat('cut'); c = s.n('ShaderNodeNewGeometry').outputs['Position']; r = s.attr('r').outputs['Fac']; w = s.math('SINE', s.math('ADD', s.math('MULTIPLY', r, 58.), s.math('MULTIPLY', s.noise(c, 4, 3), 5.))); col = s.mix(s.map(w, -.6, .9, 0, .55), srgb(0xc9a06a), srgb(0x8a5f34)); col = s.mix(s.map(s.noise(c, 9, 5), .5, .8, 0, .5), col, srgb(0x6e5232)); col = s.mix(s.map(r, .86, .95), col, srgb(0x3a2a1a)); cut = s.done(s.pbr(col, .85, s.bump(w, .012, .5), .2))
    for e, i in ((0, 0), (1, n - 1)):
        rim = V[i]; c0 = rim.mean(0); rr_ = np.linspace(0, 1, 24)[:, None, None]; D = c0 + (rim[None] - c0) * rr_; D[..., 1] += (-1 if e == 0 else 1) * (.02 * (1 - rr_[..., 0] ** 6)); put(mesh(f'cut{e}', D.reshape(-1, 3), grid(m, 24, True), cut, attr={'r': np.broadcast_to(rr_[..., 0], (24, m)).ravel()}))
    mo = greens(); [put(boulder(f'cush{i}', m_stone('moss', 0x3a4a18, 0x566a24, 1.6), 30 + i, (.16, .3, .07), 6, .05, 5), (rr(-.12, .12), -2.2 + i * .82 + rr(-.2, .2), .765), (0, rr(-.2, .2), rr(-.3, .3)), rr(.7, 1.1)) for i in range(6)]
    cov = cover('cov', mo['cover'], 60, .3, .05, heart, .03); [put(cov, (rr(-.1, .15), rr(-2.4, 2.4), .79), (rr(-.2, .2), rr(-.1, .3), rr(0, 6)), rr(.6, 1.)) for _ in range(7)]
    gm = m_earth('g', 0x907c5e, 0x6a5a42, .1); put(mesh('ground', [(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], np.array([[0, 1, 2, 3]]), gm, attr={'moss': np.zeros(4)})); lights()
    # the simple one: rings of the same trunk, two flat ends
    nn, mm = 26, 24; ii = np.linspace(0, n - 1, nn).round().astype(int); jj = (np.arange(mm + 1) * m / mm).round().astype(int) % m; B = V[ii][:, jj]; W, Hh = 1024, 704; th = np.linspace(0, 1, mm + 1); uv = np.stack(np.broadcast_arrays(.004 + .992 * np.linspace(0, 1, nn)[:, None], (Hh - 446 + 444 * th[None]) / Hh), -1); Vs, Fs, Us = [B.reshape(-1, 3)], [grid(mm + 1, nn)], [uv.reshape(-1, 2)]; c = nn * (mm + 1)
    for e, i in ((0, 0), (1, nn - 1)):
        rim = B[i]; c0 = rim[:-1].mean(0); a = np.arctan2(rim[:, 2] - c0[2], rim[:, 0] - c0[0]); Vs += [c0[None], rim]; mid = np.array([(128 + e * 256) / W, 128 / Hh]); Us += [mid[None], mid + np.stack([np.cos(a) * 122 / W, np.sin(a) * 122 / Hh], -1)]; f = np.array([[c, c + 1 + j, c + 2 + j] for j in range(mm)]); Fs.append(np.concatenate([f, f[:, [0, 2, 2]]], 1)[:, :3] if e == 0 else f[:, [0, 2, 1]]); c += mm + 2
    V_ = np.concatenate(Vs); U_ = np.concatenate(Us); F_ = np.concatenate([Fs[0][:, [0, 1, 2]], Fs[0][:, [0, 2, 3]], Fs[1], Fs[2]]); ce = np.array([0, 0, .39]); nrm = np.cross(V_[F_[:, 1]] - V_[F_[:, 0]], V_[F_[:, 2]] - V_[F_[:, 0]]); mid = V_[F_].mean(1); k = len(Fs[0]) * 2; out = np.where(np.arange(len(F_)) < k, (nrm * (mid - ce) * [1, 0, 1]).sum(1), nrm[:, 1] * mid[:, 1]); F_[out < 0] = F_[out < 0][:, ::-1]
    im = bpy.data.images.new('bake', W, Hh, float_buffer=True, alpha=True); t = Mat('t'); node = t.n('ShaderNodeTexImage', {'image': im}); t.done(t.n('ShaderNodeEmission').outputs[0]); o = put(mesh('low', V_, F_, t.m, U_, smooth=False)); t.t.nodes.active = node; node.select = True; o.visible_shadow = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
    s_ = bpy.context.scene; s_.cycles.samples = 96; bpy.ops.object.select_all(action='DESELECT')
    for x in s_.objects:
        if x.type == 'MESH' and x.name not in ('ground', 'low'): x.select_set(True)
    o.select_set(True); bpy.context.view_layer.objects.active = o; t0 = time.time(); bpy.ops.object.bake(type='COMBINED', use_selected_to_active=True, cage_extrusion=.16, max_ray_distance=.4, margin=6, use_clear=True); print('baked', round(time.time() - t0), 's'); a = np.empty(W * Hh * 4, np.float32); im.pixels.foreach_get(a); np.savez(os.path.join(DIR, 'log.npz'), a=a.reshape(Hh, W, 4)[::-1], V=V_, F=F_, U=U_)

def hive():
    """a paper nest on a liana, seen from the game's side"""
    begin(); seed(3); n, m = 260, 200; t = np.linspace(0, 1, n)[:, None]; th = (np.arange(m) / m * 2 * PI)[None]; prof = np.interp(t, [0, .04, .14, .3, .5, .7, .86, .96, 1.], [.02, .1, .23, .34, .39, .345, .24, .12, .03]); f = t * 8.5 + .22 * noise(P3(np.cos(th) * 1.6 + 0 * t, np.sin(th) * 1.6 + 0 * t, t * 2)); lip = (f % 1) ** 2.2; r = prof * (1 + .11 * (1 - lip) - .03) * (1 + .05 * noise(P3(np.cos(th) * 2 + 0 * t, np.sin(th) * 2 + 0 * t, t * 5 + 3))); z = 3.62 - 1.12 * t + .015 * noise(P3(np.cos(th) * 3 + 0 * t, np.sin(th) * 3 + 0 * t, t * 4)); V = np.stack([r * np.cos(th), r * np.sin(th), z], -1)
    s = Mat('paper'); c = s.n('ShaderNodeNewGeometry').outputs['Position']; b = s.attr('b').outputs['Fac']; g = s.noise(s.n('ShaderNodeMapping', Vector=c, Scale=(1, 1, 7)).outputs[0], 5, 6, .7); col = s.mix(s.map(g, .3, .7), srgb(0xc98f3a), srgb(0xf0cf86)); col = s.mix(s.map(b, .0, .3, .75, 0), col, srgb(0x6b3f18)); col = s.mix(s.map(s.noise(c, 26, 4), .5, .8, 0, .4), col, srgb(0xfbe7b4)); put(mesh('nest', V.reshape(-1, 3), grid(m, n, True), s.done(s.pbr(col, .8, s.bump(g, .02, .7), .2)), attr={'b': lip.ravel()}))
    hole = Mat('hole'); put(mesh('hole', *ico(4), hole.done(hole.pbr(srgb(0x140a04), 1.))), (.05, -.345, 2.93), (0, 0, 0), (.125, .06, .108)); rim = Mat('rim'); T = np.linspace(0, 2 * PI, 40); q = tube([(.05 + .115 * math.cos(a), -.375, 2.93 + .1 * math.sin(a)) for a in T], [.028] * 40, 160, 16, .1, 2); put(mesh('rim', q[0], q[1], rim.done(rim.pbr(srgb(0xb07a34), .8))))
    bark = m_bark('bark', 0x35281c, 0x7a6a4a, .5); M = greens()
    for i in range(3): P = [(.028 * math.sin(k * 1.1 + i * 2.1), .028 * math.cos(k * 1.1 + i * 2.1), 3.52 + k * .3) for k in range(12)]; q = tube(P, [.02] * 12, 200, 14, .1, i); put(mesh(f'v{i}', q[0], q[1], bark, q[2]))
    put(climber([(.03 * math.sin(k), -.02, 6.7 - k * .5) for k in range(7)], M['cover'], 'lv', .13, .2, .008, .08, (0, -1, .2))); put(G_leafcap(M), (0, 0, 3.6)); lights(); p = 14; u = up(p); v0, v1 = 2.4 * u[2], 6.7 * u[2]; w = 1.0; a = render(os.path.join(DIR, 'r_hive'), slant(p, v1 - v0, 0, (v0 + v1) / 2), round(w * 230), round((v1 - v0) * 230), 64); np.savez(os.path.join(DIR, 'hive.npz'), a=a, box=np.array([v0, v1, w, p]))
def G_leafcap(M): return cover('cap', M['cover'], 26, .16, .13, heart, .12)

def blur(a, k):
    for ax in (0, 1): q = np.cumsum(np.pad(a, [(k + 1, k) if i == ax else (0, 0) for i in (0, 1)], 'edge'), ax); m = q.shape[ax]; a = (np.take(q, range(2 * k + 1, m), ax) - np.take(q, range(m - 2 * k - 1), ax)) / (2 * k + 1)
    return a
def rock(n=512, N=40):
    """the ball that hunts them, 2.55 m: round enough to roll, scarred enough to be seen rolling. Colour with its own hollows darkened, and the lie of its surface, both as pictures; the game's lamps light it"""
    R = 2.55; g = np.random.default_rng(12); cuts = [(unit(g.normal(size=3)), g.uniform(.86, .965)) for _ in range(34)]; AX = [((1, 0, 0), (0, 1, 0), (0, 0, 1)), ((-1, 0, 0), (0, -1, 0), (0, 0, 1)), ((0, 1, 0), (-1, 0, 0), (0, 0, 1)), ((0, -1, 0), (1, 0, 0), (0, 0, 1)), ((0, 0, 1), (1, 0, 0), (0, 1, 0)), ((0, 0, -1), (1, 0, 0), (0, -1, 0))]
    def rad(d):
        r = 1 + .035 * fbm(d * 1.3 + 4, 3)
        for c, k in cuts: t = d @ c; r = np.where(t > .3, np.minimum(r, k / np.maximum(t, .3) + .012 * noise(d * 7 + k * 40)), r)
        cr = np.abs(fbm(d * 1.7 + 31, 4)); r = r - .05 * np.exp(-(cr / .018) ** 2) * sstep(-.2, .3, noise(d * 1.1 + 9)); pit = fbm(d * 5.5 + 60, 4); return r + .016 * fbm(d * 6, 5) + .006 * ridged(d * 17, 3) - .03 * sstep(.28, .5, pit) + .012 * sstep(.05, .3, mossy(d))
    def mossy(d): d = d + .09 * np.stack([noise(d * 4 + 5), noise(d * 4 + 25), noise(d * 4 + 45)], -1); return fbm(d * 1.25 + 80, 5) + .25 * fbm(d * 9 + 2, 3) - .02
    def dirs(ax, m, pad=0.):
        t = np.linspace(-1 - pad, 1 + pad, m) if pad == 0 else (np.arange(m) + .5) / m * 2 * (1 + pad) - 1 - pad; a, b = np.meshgrid(t, t); a, b = np.tan(a * PI / 4), np.tan(b * PI / 4); o, u, v = map(np.array, ax); return unit(o + a[..., None] * u + b[..., None] * v)
    pad = 4 / n; C, B = np.zeros((2 * n, 3 * n, 3), np.float32), np.zeros((2 * n, 3 * n, 3), np.float32); Vs, Fs, Us, Ns = [], [], [], []; c = lambda k: np.array(srgb(k)[:3])
    for i, ax in enumerate(AX):
        d = dirs(ax, n, pad); r = rad(d); P = d * r[..., None]; t1 = np.gradient(P, axis=1); t2 = np.gradient(P, axis=0); nn = unit(np.cross(t1, t2)); nn *= np.sign((nn * d).sum(-1, keepdims=True)); cav = sum((r - blur(r, b)) * w for b, w in ((3, 45), (10, 22), (32, 9)))
        a = sstep(-.35, .35, fbm(d * 2.2 + 12, 5)); k = sstep(-.3, .5, fbm(d * 9 + 3, 5)); col = c(0x5c5449) * (1 - a[..., None]) + c(0xa3967f) * a[..., None]; col = col * (1 - .4 * k[..., None]) + c(0xb8aa90) * .4 * k[..., None]; li = sstep(.3, .36, fbm(d * 6.5 + 44, 4)); col = col * (1 - .45 * li[..., None]) + c(0xb9bda0) * .45 * li[..., None]; mk = sstep(.06, .2, mossy(d)); mt = sstep(-.6, .7, fbm((d + .05 * noise(d * 11)[..., None]) * 17 + 8, 5, .7))[..., None]; mc = c(0x34441a) * (1 - mt) + c(0x6b7c30) * mt; col = col * (1 - mk[..., None]) + mc * mk[..., None]; col = col * np.clip(1 + cav, .28, 1.35)[..., None] * (1 + .1 * fbm(d * 30, 3))[..., None]
        y, x = divmod(i, 3); s = (slice(y * n, y * n + n), slice(x * n, x * n + n)); C[s] = np.clip(col, 0, 1); g3 = np.stack([nn[..., 0], nn[..., 2], -nn[..., 1]], -1); B[s] = g3 * .5 + .5
        e = dirs(ax, N); q = e * rad(e)[..., None] * R; tt = np.linspace(0, 1, N); a_, b_ = np.meshgrid(tt, tt); k0, k1 = pad / (1 + pad) / 2, 1 - pad / (1 + pad) / 2; px_ = (x + k0 + (k1 - k0) * a_) / 3; py = (y + k0 + (k1 - k0) * b_) / 2; Vs.append(q.reshape(-1, 3)); Us.append(np.stack([px_, 1 - py], -1).reshape(-1, 2)); F = grid(N, N) + i * N * N; nr = np.cross(q[0, 1] - q[0, 0], q[1, 0] - q[0, 0]) @ e[0, 0]; Fs.append(F if nr > 0 else F[:, ::-1]); Ns.append(e.reshape(-1, 3))
    srgb8 = np.where(C <= .0031308, C * 12.92, 1.055 * np.maximum(C, 1e-6) ** (1 / 2.4) - .055); Image.fromarray((np.clip(srgb8, 0, 1) * 255).astype(np.uint8)).save(os.path.join(DIR, 'rock.png')); Image.fromarray((np.clip(B, 0, 1) * 255).astype(np.uint8)).save(os.path.join(DIR, 'rockn.png')); np.savez(os.path.join(DIR, 'rock.npz'), V=np.concatenate(Vs), F=np.concatenate(Fs), U=np.concatenate(Us), N=np.concatenate(Ns))

def pack():
    begin(); g = GLB(); H = 6.9
    def strip(n, line, W, q=82, solid=False):
        im = finish(n, solid); im.save(os.path.join(DIR, n + '.png')); t = g.mat(g.tex(im, 'WEBP', q), n, not solid, True); line = np.array(line, float)
        if n == 'path': v = (line[:, 0] + HY) / (2 * HY); P = L
        else: p, v0, v1, _, P, _ = PASS[n]; v = (line @ up(p)[1:] - v0) / (v1 - v0)
        V = np.array([(x, y, z) for y, z in line for x in (-W / 2, W / 2)]); uv = np.array([((x + P / 2) / P, a) for a in v for x in (-W / 2, W / 2)]); g.add(n, V, np.array([(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(line) - 1)]), uv, t)
    strip('far', [(40, -5.0), (40, 22)], 92, 78, True); strip('mid', [(9.6, .0), (13.4, .3), (13.8, 14)], 52, 80); strip('wall', [(4.3, -.15), (4.9, .9), (5.7, 2.4), (6.9, 9.)], 40, 82); strip('path', [(-HY, 0), (HY, 0)], 34, 86, True); strip('verge', [(2.6, .0), (3.6, .05), (3.95, 2.7)], 36, 82); strip('canopy', [(4.0, 3.7), (4.0, 11.)], 36, 78); strip('bank', [(-HY - .0, .55), (-HY - .02, -.02), (-3.9, -.75), (-7.2, -2.3)], 32, 84)
    z = np.load(os.path.join(DIR, 'log.npz')); q = z['a'][..., :3].copy(); q[-256:, :512] *= [.72, .74, .82]; im = Image.fromarray(grade(q, EXP)); im.save(os.path.join(DIR, 'log.png')); g.add('log', z['V'], z['F'], z['U'], g.mat(g.tex(im, 'WEBP', 86), 'log'))
    z = np.load(os.path.join(DIR, 'hive.npz')); a = z['a']; al = np.clip(a[..., 3:], 0, 1); c = bleed(grade(a[..., :3] / np.maximum(al, 1e-3), EXP).astype(np.float32), al[..., 0], 8); im = Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA'); im.save(os.path.join(DIR, 'hive.png')); v0, v1, w, p = z['box']; V, F, U = [], [], []
    for i in range(5): y = 2.35 - i * 1.15; b = [0, .22, -.12, .16, -.05][i]; s = -1 if i % 2 else 1; k = len(V); V += [(-s * w / 2, y, v0 / up(p)[2] + b), (s * w / 2, y, v0 / up(p)[2] + b), (s * w / 2, y, v1 / up(p)[2] + b), (-s * w / 2, y, v1 / up(p)[2] + b)]; U += [(0, 0), (1, 0), (1, 1), (0, 1)]; F.append((k, k + 1, k + 2, k + 3))
    g.add('hives', V, np.array(F), U, g.mat(g.tex(im, 'WEBP', 86), 'hives', True, True))
    z = np.load(os.path.join(DIR, 'rock.npz')); g.add('rock', z['V'], z['F'], z['U'], g.mat(g.tex(Image.open(os.path.join(DIR, 'rock.png')), 'WEBP', 84), 'rock'), N=z['N']); nt = g.tex(Image.open(os.path.join(DIR, 'rockn.png')), 'WEBP', 88); m = g.j['materials'][-1]; m['normalTexture'] = dict(index=nt); m['pbrMetallicRoughness']['roughnessFactor'] = .9; del m['extensions']
    g.save(os.path.join(OUT, 'chase.glb'))

if MODE == 'strips': strips(float(sys.argv[2]) if len(sys.argv) > 2 else 1., int(sys.argv[3]) if len(sys.argv) > 3 else 22, sys.argv[4].split(',') if len(sys.argv) > 4 else None)
else: globals()[MODE]()
