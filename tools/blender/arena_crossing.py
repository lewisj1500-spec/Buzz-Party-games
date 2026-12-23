# The crossing: a fallen trunk over a quiet river between two great trees, seen from the side. Lianas hang from the canopy.   python arena_crossing.py [preview|draft|final | props]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'
import arena_kit as AK, mathutils; AK.RICH, AK.GLOW = 1.16, True; view_from((0, -20, 5.0), (0, 0, 3.35), 30., 1.26)
WL, SUN = -1.5, unit([-.60, .42, .68])

def props():
    """a liana to hang from (a card, seen from the front) and five fruits, one for each player's colour, with their pictures on one sheet"""
    begin(); seed(9); bark = m_bark('bark', 0x35281c, 0x8a765a, .5); M = greens(); H = 5.0; w = .64
    for i in range(3): q = tube([(.032 * math.sin(k * .9 + i * 2.1), .032 * math.cos(k * .9 + i * 2.1), H + .3 - k * .28) for k in range(20)], [.03] * 20, 420, 14, .1, i); put(mesh(f'v{i}', q[0], q[1], bark, q[2]))
    put(climber([(.04 * math.sin(k * 1.3), -.03, H + .2 - k * .5) for k in range(11)], M['cover'], 'lv', .15, .16, .009, .1, (0, -1, .2)))
    sun(SUN, 0xffe6c4, 6., 1.9, (0xb4cabc, 1.8), 0x5f5a44); f = bpy.data.lights.new('fill', 'SUN'); f.energy = 1.8; f.angle = 1.; o = bpy.data.objects.new('fill', f); bpy.context.scene.collection.objects.link(o); o.rotation_euler = mathutils.Vector((.35, -.75, .6)).to_track_quat('Z', 'Y').to_euler()
    c = bpy.data.cameras.new('s'); o = bpy.data.objects.new('s', c); bpy.context.scene.collection.objects.link(o); c.type = 'ORTHO'; c.ortho_scale = H; o.location = (0, -30, H / 2); o.rotation_euler = (PI / 2, 0, 0); a = render(os.path.join(TMP, 'crossing_liana'), o, round(w * 200), round(H * 200), 64); al = np.clip(a[..., 3:], 0, 1); g = bleed(grade(a[..., :3] / np.maximum(al, 1e-3), 1.2).astype(np.float32), al[..., 0], 8); L_ = Image.fromarray(np.dstack([g, al * 255]).astype(np.uint8), 'RGBA'); L_.save(os.path.join(TMP, 'crossing_liana.png'))
    G = GLB(); n = 24; V = [(s * w / 2, 0, H * k / n) for k in range(n + 1) for s in (-1, 1)]; G.add('liana', V, np.array([(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(n)]), [(s, k / n) for k in range(n + 1) for s in (0, 1)], G.mat(G.tex(L_, 'WEBP', 86), 'liana', True, True), (0, 0, H))
    # fruit: a turned shape, its skin painted by arithmetic. tex: 5 rows, around x along
    tw, th = 512, 200; sheet = np.zeros((th * 6, tw, 3), np.float32); lin = lambda k: np.array(srgb(k)[:3]); parts = []
    U, S = np.meshgrid((np.arange(tw) + .5) / tw, (np.arange(th) + .5) / th); T = U * 2 * PI
    def skin(i, ax, sq, paint, relief): # ax: radii (x, z), sq: how the outline swells
        ph = S * PI; r = np.sin(ph) ** sq[0]; z = np.cos(ph) * (1 + sq[1] * np.cos(ph) ** 2); D = np.stack([np.cos(T) * r, np.sin(T) * r, z], -1); col, bump = paint(D, T, S); sheet[i * th:(i + 1) * th] = np.clip(col, 0, 1)
        m, k = 40, 26; uu, ss = np.meshgrid(np.linspace(0, 1, m + 1), np.linspace(0, 1, k + 1)); p = ss * PI; rr2 = np.sin(p) ** sq[0]; zz = np.cos(p) * (1 + sq[1] * np.cos(p) ** 2); a2 = uu * 2 * PI; R = 1 + relief(np.stack([np.cos(a2) * rr2, np.sin(a2) * rr2, zz], -1), a2, ss); P = np.stack([np.cos(a2) * rr2 * ax[0] * R, np.sin(a2) * rr2 * ax[0] * R, zz * ax[1] * R], -1); pad = .5 / th; uv = np.stack([uu, 1 - (i + pad + ss * (1 - 2 * pad)) / 6], -1); return P.reshape(-1, 3), grid(m + 1, k + 1)[:, ::-1], uv.reshape(-1, 2)
    zero = lambda D, a, s: 0 * s; mix = lambda a, b, k: a * (1 - k[..., None]) + b * k[..., None]
    def pome(D, T, S): k = sstep(-.5, .6, fbm(D * 1.6 + 3, 4)); c = mix(lin(0xa3131c), lin(0xd8323a), k); c = mix(c, lin(0xe8a06a), .5 * sstep(.35, .7, fbm(D * 2.1 + 9, 4)) * sstep(.35, .9, S)); c = mix(c, lin(0x5e1210), .5 * sstep(.45, .6, fbm(D * 9, 3))); return c * (1 - .35 * sstep(.12, .0, S))[..., None], 0
    def plum(D, T, S): c = mix(lin(0x16307e), lin(0x2f5fd0), sstep(-.6, .5, fbm(D * 1.8 + 5, 4))); c = mix(c, lin(0x9db8ea), .45 * sstep(.0, .6, fbm(D * 2.4 + 20, 5))); cre = np.exp(-(np.abs((T + .3) % (2 * PI) - PI) / .09) ** 2); return c * (1 - .5 * cre * np.sin(S * PI))[..., None], 0
    def mango(D, T, S): c = mix(lin(0xe39a12), lin(0xf7cf3a), sstep(-.5, .5, fbm(D * 1.5 + 8, 3))); c = mix(c, lin(0xe0602a), .6 * sstep(.1, .7, D[..., 0] + .5 * fbm(D * 2, 3)) * sstep(.75, .1, S)); return mix(c, lin(0x8a5a1a), .7 * sstep(.52, .6, noise(D * 26))), 0
    def melon(D, T, S): st = .5 + .5 * np.sin(T * 9 + 1.3 * fbm(D * 4, 3)); c = mix(lin(0x0f6e5e), lin(0x35c0a4), sstep(.35, .7, st)); return mix(c, lin(0xc6e8c8), .35 * sstep(.2, .6, fbm(D * 7 + 3, 4)) * sstep(.6, .9, st)), 0
    def coco(D, T, S): c = mix(lin(0xf4efe2), lin(0xd9cdb4), sstep(-.3, .6, fbm(D * np.array([5, 5, 1.4]) + 2, 5))); return mix(c, lin(0xb09a78), .6 * sstep(.72, 1., S) + .5 * sstep(.45, .6, fbm(D * np.array([12, 12, 2]), 4))), 0
    kinds = [('pome', (.27, .25), (1., 0), pome, lambda D, a, s: .03 * np.cos(a * 5) * np.sin(s * PI) + .02 * fbm(D * 2, 2)), ('plum', (.25, .275), (1., 0), plum, lambda D, a, s: -.09 * np.exp(-(((a + .3) % (2 * PI) - PI) / .22) ** 2) * np.sin(s * PI)), ('mango', (.235, .31), (.92, 0), mango, lambda D, a, s: .12 * D[..., 0] * D[..., 2] + .02 * fbm(D * 2 + 4, 2)), ('melon', (.275, .285), (1., 0), melon, lambda D, a, s: .02 * np.cos(a * 9) * np.sin(s * PI)), ('coco', (.25, .28), (.9, 0), coco, lambda D, a, s: .05 * np.cos(a * 3) * np.sin(s * PI) + .02 * fbm(D * 2 + 7, 2))]
    done = [(kd[0], kd[1], skin(i, *kd[1:])) for i, kd in enumerate(kinds)]
    k_ = S[:, :, None]; sheet[5 * th:] = np.where(U[..., None] < .5, lin(0x2e5a1c) * (.7 + .6 * k_) + lin(0x4a5a24) * .5 * np.exp(-((((U * 4) % 1) - .5) / .04) ** 2)[..., None], lin(0x5a4026) * (.7 + .5 * (noise(P3(U * 60, S * 3)) * .5 + .5))[..., None])
    im = Image.fromarray((np.clip(np.where(sheet <= .0031308, sheet * 12.92, 1.055 * np.maximum(sheet, 1e-6) ** (1 / 2.4) - .055), 0, 1) * 255).astype(np.uint8)); im.save(os.path.join(TMP, 'crossing_fruit.png')); t = G.mat(G.tex(im, 'WEBP', 88), 'fruit', False, True)
    for name, ax, (P, F, uv) in done:
        Vs, Fs, Us, c = [P], [F], [uv], len(P)
        q = tube([(0, 0, ax[1] * .93), (.01, 0, ax[1] + .05), (.04, 0, ax[1] + .11)], [.03, .02, .026], 8, 8, .0, 1, 1, 0); u2 = np.stack([.55 + .4 * (np.arange(len(q[0])) % 8) / 8, .02 + .12 * (np.arange(len(q[0])) // 8) / 8], -1); Vs.append(q[0]); Fs.append(q[1] + c); Us.append(u2); c += len(q[0])
        for j in range(3 if name != 'coco' else 0): # two or three leaves at the stalk
            a = j * 2.2 + .5; sg = 9; tt = np.linspace(0, 1, sg)[:, None]; ww = np.linspace(-1, 1, 5)[None]; wd = .075 * np.sin(np.clip(tt, 0, 1) ** .75 * PI) ** .8; ln = .05 + .26 * tt; hh = ax[1] * .97 + .1 * np.sin(tt * 2.4) + .03 * ww ** 2; X = np.stack([math.cos(a) * ln - math.sin(a) * ww * wd, math.sin(a) * ln + math.cos(a) * ww * wd, hh + 0 * ww], -1).reshape(-1, 3); uv2 = np.stack([(.13 + .1 * ww + 0 * tt), .01 + .14 * (1 - tt) + 0 * ww], -1).reshape(-1, 2); Vs.append(X); Fs.append(grid(5, sg) + c); Us.append(uv2); c += len(X)
        V = np.concatenate(Vs); F = np.concatenate(Fs); N = None; G.add('fruit-' + name, V, F, np.concatenate(Us), t)
    G.j['materials'][-1].pop('extensions'); G.j['materials'][-1]['pbrMetallicRoughness']['roughnessFactor'] = .5; G.save(os.path.join(OUT, 'crossing-props.glb'))
if MODE == 'props': props(); sys.exit()

begin(); seed(58)
def mid(y): return 1.6 * np.sin(np.maximum(0, np.asarray(y, float) - 7) * .11)
def shore(x, y): # metres from the edge of the water, positive on land
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); hw = 6.9 - 3.7 * sstep(3.5, 13, y) + .35 * np.maximum(0, -y - 3) * .3; return np.abs(x - mid(y)) - hw + .7 * fbm(P3(x, y) * .42 + 4, 3) + .16 * fbm(P3(x, y) * 1.7, 3)
def terr(x, y): d = shore(x, y); q = P3(*np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float))); return -2.7 + 2.0 * sstep(-1.2, .5, d) + .45 * sstep(.4, 2., d) + .16 * np.maximum(0, d - 1.5) + .16 * fbm(q * .6, 4) * sstep(0, 1, d) + .05 * fbm(q * 2.4, 3)
earth = m_earth('bank', 0x6a583e, 0x2c2417, .75); land(terr, earth, lambda x, y: sstep(.2, 1.6, shore(x, y)) * .8, (-32, 32), (-15, 56), (1200, 1000), .05)
glow = Mat('glow'); gz = glow.n('ShaderNodeSeparateXYZ', Vector=glow.n('ShaderNodeNewGeometry').outputs['Position']).outputs[2]; glow.done(glow.n('ShaderNodeEmission', Color=glow.mix(glow.map(gz, -4, 18), srgb(0x6f8f62), srgb(0xb4c69a)), Strength=.8).outputs[0]); o = put(mesh('glow', [(-90, 70, -30), (90, 70, -30), (90, 70, 40), (-90, 70, 40)], np.array([[0, 1, 2, 3]]), glow.m), layer='low'); o.visible_diffuse = o.visible_shadow = False
U, V = np.meshgrid(np.linspace(-20, 20, 300), np.linspace(-16, 60, 420)); put(mesh('water', P3(U, V, WL).reshape(-1, 3), grid(300, 420), m_water('water', 0x0c1f1a, 0x3a4c2c, .014, .05), attr={'shal': sstep(-1.3, 0, shore(U, V))}), layer='low')
rock = m_stone('rock', 0x46443c, 0x857f70, .62, wet=WL); bark = m_bark('bark'); M = greens(); G = garden(M); cells = {}; solids = []
def big(name, pts, rad, sd, m=200, twist=2.2, lobes=5, L=None, n=300, mat=None, build=False):
    """a thick trunk, twisted like wrung cloth"""
    q = tube(pts, rad, n, m, .05, sd, 1, .06); V = q[0].reshape(n, m, 3).copy(); th = np.arange(m) / m * 2 * PI; c0 = V.mean(1, keepdims=True); s1 = np.linspace(0, 1, n)[:, None]; k = 1 + .13 * np.cos(th[None] * lobes + s1 * twist * 6 + noise(P3(s1 * 3, 0 * s1, sd)) * 1.5) * (1 - .4 * s1) + .05 * np.cos(th[None] * lobes * 2.7 - s1 * twist * 9) + .06 * ridged(np.stack([np.cos(th)[None] * 2 + 0 * s1, np.sin(th)[None] * 2 + 0 * s1, 0 * th[None] + s1 * 5 + sd], -1), 3); V = c0 + (V - c0) * k[..., None]; return put(mesh(name, V.reshape(-1, 3), q[1], mat or bark, q[2]), layer=L)
# the trunk across the water: level on top, so that feet stand on it
lb = m_bark('logbark', 0x33271b, 0x8a775b, .85); n, m = 700, 200; q = tube([(-7.9, .05, -.70), (-4, -.03, -.64), (0, .02, -.63), (4, -.02, -.64), (7.9, .04, -.70)], [.74, .66, .62, .64, .70], n, m, .11, 6, 1, .05); LV = q[0].reshape(n, m, 3).copy(); LV[..., 2] = np.where(LV[..., 2] > -.04, -.04 + (LV[..., 2] + .04) * .25, LV[..., 2]); lo = [put(mesh('log', LV.reshape(-1, 3), q[1], lb, q[2]), layer='solid')]
cut = Mat('cut'); lo_ = [put(boulder(f'cush{i}', m_stone('moss', 0x3a4a18, 0x566a24, 1.6) if i == 0 else bpy.data.materials['moss'], 30 + i, (.42, .2, .06), 6, .05, 5), (-6.2 + i * 1.1 + rr(-.3, .3), rr(-.05, .2), -.03), (0, 0, rr(-.3, .3)), rr(.7, 1.1), layer='solid') for i in range(12)]; lo += lo_
lo += [put(cover(f'lc{i}', M['cover'], 60, .3, .055, heart, .03), (rr(-6.4, 6.4), rr(-.5, -.3), rr(-.45, -.25)), (1.0, 0, 0), rr(.7, 1.1), layer='solid') for i in range(14)]
Q = np.concatenate([LV[::14][:, ::8], LV[-1:, ::8]]); solids.append(('log', lo, Q.reshape(-1, 3), grid(Q.shape[1], Q.shape[0], True), False))
def giant(name, x, y, R, sd, side, H=13):
    """a great tree on flying roots; its arms meet over the river"""
    cells[name] = y - R * 1.0; z = float(terr(x, y)); big(name, [(x - .1 * side, y, z - .6), (x + .3 * side, y, z + 2.4), (x - .1 * side, y + .3, z + 5), (x + .5 * side, y + .2, z + 8), (x + .3 * side, y, H)], [R * 1.6, R, R * .86, R * .82, R * .95], sd, L=name)
    for i in range(10):
        a = i / 10 * 2 * PI + sd; l = R * rr(2.0, 3.0); ex, ey = x + math.cos(a) * l, y + math.sin(a) * l * .8; e = max(WL - .3, float(terr(ex, ey))); big(f'{name}r{i}', [(x + math.cos(a) * R * .35, y + math.sin(a) * R * .35, z + 2.9 + rr(-.5, .5)), (x + math.cos(a) * R, y + math.sin(a) * R, z + 1.7), (x + math.cos(a + .15) * l * .72, y + math.sin(a + .15) * l * .6, (z + e) / 2 + .55), (ex, ey, e + .05), (x + math.cos(a + .1) * l * 1.35, y + math.sin(a + .1) * l * 1.1, e - .4)], [R * .42, R * .36, R * .27, R * .19, R * .08], sd + i, 60, 1.2, 3, name, 110)
    for i, (dx, dz, u_) in enumerate([(5.4, .9, 7.6), (3.6, 2.4, 8.4), (-3., 1.5, 7.2)]): big(f'{name}a{i}', [(x + .3 * side, y, u_ - 1.6), (x + side * dx * .4, y + .2, u_), (x + side * dx * .8, y + .6, u_ + dz * .4), (x + side * dx * 1.4, y + .8, u_ + dz)], [R * .56, R * .42, R * .3, R * .07], sd + 30 + i, 80, 1.6, 3, name, 140)
giant('treeL', -8.9, 1.7, 1.2, 3, 1); giant('treeR', 9.0, 2.1, 1.08, 14, -1)
for i, (x, y, R) in enumerate([(-6.2, 12.5, .5), (-11.4, 9.5, .85), (7.4, 14.5, .8), (11.8, 10.5, .6), (-5.4, 21, .85), (6.4, 26, .7), (-9.6, 18, .5), (13.5, 19, .9), (-4.4, 35, .8), (5.6, 33, 1.1), (1.6, 50, .8), (-15.5, 14, .9), (17, 15, .8), (-14, 24, .7), (-20, 22, 1.), (21, 24, .9), (10.4, 24, .5)]): z = float(terr(x, y)); cells[f'far{i}'] = y - 1; big(f'far{i}', [(x, y, z - .6), (x + .2, y, z + .8), (x + rr(-.8, .8), y, z + 4), (x + rr(-1.2, 1.2), y, z + 9), (x + rr(-1.5, 1.5), y, 24)], [R * 2.1, R * 1.15, R * .9, R * .8, R * .8], 50 + i, 70, 1.5, 5, f'far{i}', 160)
taken = [(-8.9, 1.7, 1.6), (9., 2.1, 1.5)]
for i, (x, y, r) in enumerate([(-6.9, -1.7, .6), (-7.8, -3.2, .8), (7.0, -1.5, .55), (8.3, -2.9, .85), (-6.0, 4.4, .5), (5.4, 5.6, .6), (-4.2, 8.4, .5), (3.8, 9.6, .5), (6.7, 3.2, .45), (-2.2, 6.2, .3)]): put(boulder(f'b{i}', rock, 160 + i, (r, r * rr(.75, .95), r * rr(.6, .8)), 11, .075, 6), (x, y, max(float(terr(x, y)), WL - .15) + r * .12), (rr(-.2, .2), rr(-.2, .2), rr(0, 6)), layer='low' if r < .5 else f'rk{i}'); taken.append((x, y, r)); cells.update({f'rk{i}': y - r * .7} if r >= .5 else {})
for i in range(150):
    s_ = -1 if i % 2 else 1; y = rr(-8, 10); x = s_ * rr(4, 9)
    if abs(shore(x, y)) < .6: put(boulder(f's{i % 14}', rock, 200 + i % 14, (.2, .17, .11), 8, .06, 4) if f's{i % 14}' not in bpy.data.meshes else bpy.data.meshes[f's{i % 14}'], (x, y, max(WL - .05, float(terr(x, y))) + .02), (0, 0, rr(0, 6)), rr(.5, 1.7), 'low')
def hang(x, y, top, l, r, sd, L): q = tube([(x, y, top), (x + rr(-.15, .15), y, top - l * .4), (x + rr(-.3, .3), y, top - l * .75), (x + rr(-.35, .35), y, top - l)], [r, r * .8, r * .6, r * .25], 60, 14, .08, sd, 1, .05); put(mesh(f'h{sd}', q[0], q[1], bark, q[2]), layer=L)
for i in range(30): s_ = -1 if i % 2 else 1; x = s_ * rr(4.4, 11); hang(x, 2.6 + rr(-.6, .8), 10.5, rr(2.6, 5.6), rr(.02, .05), 400 + i, 'hangL' if x < 0 else 'hangR')
for i in range(20): s_ = -1 if i % 2 else 1; x = s_ * rr(3.6, 11); y = 2.4 + rr(-.6, .8); l = rr(1.6, 3.8); put(climber([(x + .12 * math.sin(k + i), y, 9.6 - l * k / 4) for k in range(5)], M['cover'], f'lv{i}', rr(.2, .3), .035, .012, .14, (0, -1, .2)), layer='hangL' if x < 0 else 'hangR')
cells.update(hangL=2.0, hangR=2.0, canL=1.6, canR=1.6, canM=1.6)
for i in range(64): x = rr(-14, 14); put(G['bush'][i % 3], (x, rr(1.8, 5.), 9.2 + 1.0 * rr(-.4, 1.) - 1.0 * sstep(4, 11, abs(x))), (PI + rr(-.4, .4), rr(-.4, .4), rr(0, 6)), rr(1.2, 2.), 'canL' if x < -4.6 else 'canR' if x > 4.6 else 'canM')
for i, (p, a, b) in enumerate([([(-9.6, .4, None), (-8.6, -1.0, None), (-7.6, -1.5, None), (-6.6, -2.3, WL - .2)], .32, .08), ([(9.8, .8, None), (8.9, -.8, None), (7.9, -1.4, None), (6.7, -2.4, WL - .2)], .3, .08), ([(-9.8, 2.8, None), (-7.6, 3.6, None), (-6.2, 3.4, WL - .2)], .28, .07)]): bark_root(bark, terr, p, a, b, 20 + i)
wild = Wild(G, terr, lambda x, y: float(shore(x, y)), taken); wild.cells = cells; wild.k = 1.25; mid_ = lambda x, y: float(np.abs(x) > 6.4 or y > 3)
for box, N in [((-15, 2.5, 15, 12), 1.), ((-15, -7, 15, 2.5), .5)]:
    for k, n_, sc, r in [('banana', 11, (.85, 1.25), .5), ('taro', 26, (.7, 1.2), .3), ('split', 12, (.8, 1.15), .4), ('fern', 50, (.6, 1.15), .15), ('palm', 7, (.9, 1.3), .5), ('broad', 12, (.6, 1.), .3)]: wild.sow(k, int(n_ * N), box, sc, r, None, True)
for y0, y1, n_ in [(7, 20, 150), (20, 50, 260)]: wild.sow('bush', n_, (-27, y0, 27, y1), (1., 2.1), .3); wild.sow('banana', n_ // 6, (-16, y0, 16, y1), (.9, 1.5), .3); wild.sow('fern', n_ // 4, (-14, y0, 14, y1), (.9, 1.5), .1)
BOX = (-14, -8, 14, 12); wild.sow('grass', 260, BOX, (.5, 1.1), -.1); wild.sow('cover', 260, BOX, (.6, 1.3), .1); wild.sow('clover', 180, BOX, (.6, 1.2), .1); wild.sow('tall', 26, (-10, -3, 10, 9), (.7, 1.1), -.25)
lil, lot = [lily(f'lily{i}', M['taro'], .3) for i in range(3)], lotus('lotus', m_leaf('petal', 0xd9b7a4, 0xf0e0d2, 0xf6efe6, .5, .5, .05))
for cx, cy, k_ in [(-4.6, -3.6, 9), (4.9, -3.0, 8), (-3.6, 5.2, 8), (2.2, 7.4, 8), (5.2, 2.4, 6), (-5.6, 1.6, 5)]:
    for i in range(k_): x, y = cx + rng.normal() * .8, cy + rng.normal() * .7; float(shore(x, y)) < -.4 and put(lil[i % 3], (x, y, WL + .012), (0, 0, rr(0, 6)), rr(.7, 1.5), 'low')
    put(lot, (cx + .2, cy, WL + .05), (0, 0, cx), 1.1, 'low')
for i, (x, y, k, z) in enumerate([(-7.0, -7.4, 'taro', 1.3), (-8.0, -7.0, 'banana', 1.0), (7.2, -7.4, 'split', 1.3), (8.2, -7.0, 'fern', 1.4)]): L = f'front{i // 2}'; cells[L] = -7.8; put(G[k][i % 2], (x, y, max(WL - .1, float(terr(x, y)))), (0, 0, i), z, L)
for x, y, k, z in [(-7.5, -1.1, 'split', .9), (-8.3, -1.9, 'fern', 1.1), (-7.0, -1.6, 'fern', .75), (7.6, -1.5, 'fern', .9)]: wild.plant(k, x, y, z, max(WL - .1, float(terr(x, y))), .12, False)
sh = Shade(SUN)
for x, y, k in [(-6.6, .1, .5), (6.9, -.2, .5), (-8, -3, .7), (8, -3, .7), (-4, 5, .7), (4, 6, .7), (0, 9, .6)]: sh.at(x, y, k, 16)
sun(SUN, 0xffe6c4, 6.4, 1.9, (0xaecac0, 1.75), 0x56604c); f_ = bpy.data.lights.new('fill', 'SUN'); f_.energy = 1.7; f_.color = srgb(0xd8e8d4)[:3]; f_.angle = math.radians(50); fo = bpy.data.objects.new('fill', f_); bpy.context.scene.collection.objects.link(fo); fo.rotation_euler = mathutils.Vector((.35, -.75, .6)).to_track_quat('Z', 'Y').to_euler(); lamp((-2, 30, 20), 20000, 0xfff0c0, 2., (1, 14, 0), 64, 1.); lamp((0, -11, 6), 1500, 0xdcebc8, 2.5, (0, 2.5, 9.2), 60, 1.); lamp((-3, -9, 13), 2600, 0xffe8c0, 1.2, (0, 0, -.4), 50, 1.)
def haze(uv, far):
    u, v = uv[..., 0], uv[..., 1]; k = 1 - np.exp(-np.maximum(0, far - 26) / 27); a = (u - .1) + (v - 1) * .9; s_ = np.maximum(0, noise(np.stack([a * 8, 0 * a, 0 * a + 5], -1))) ** 1.2 + .4 * np.maximum(0, noise(np.stack([a * 21, 0 * a, 0 * a + 8], -1))); return np.clip(.84 * k + .12 * s_ * sstep(22, 36, far) * sstep(.3, .9, v), 0, .92), np.array([.30, .43, .26])
def lime(a, al): # the shine on leaves stays green instead of going white
    m = a[..., :3] / np.maximum(al[..., None], .02); hi, lo_ = m.max(-1), m.min(-1); w = sstep(.45, .75, lo_ / np.maximum(hi, 1e-4)) * sstep(.12, .3, hi); return np.concatenate([a[..., :3] * (1 - w[..., None] * (1 - np.array([.62, .78, .36]))), a[..., 3:]], -1)
import gc; gc.collect(); st = Stage('crossing', lambda x, y: np.maximum(terr(x, y), WL), haze, 1.2, (12, 12) if MODE == 'draft' else (22, 22), .75 if MODE == 'draft' else 1.); st.deep = True; fog_ = st.fog; soft = lambda a, al: np.concatenate([a[..., :3] / np.maximum(1, a[..., :3].max(-1, keepdims=True) / np.maximum(al[..., None], .02) / .42) ** .6, a[..., 3:]], -1); st.fog = lambda a, uv, prem=None, y=None: fog_(a if prem is None else soft(a, prem), uv, prem, y); soft_ = soft; soft = lambda a, al: lime(soft_(a, al), al); print('scene ready', len(bpy.context.scene.objects), flush=True)
if MODE == 'preview': st.beauty(os.path.join(TMP, 'crossing_preview.jpg'), 20, .5)
else: st.ground(.4, x=(-24, 24), y=(-13, 50), far=68.); st.cards(cells, (4096, 2560), 80, solids=solids); st.save(); st.gimg.save(os.path.join(st.dir, 'ground.jpg')); st.atlas.save(os.path.join(st.dir, 'atlas.png'))
