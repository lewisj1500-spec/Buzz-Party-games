# The ravine: a creep from left to right under a mossy cliff, towards the flat stone where the great cat sleeps.   python arena_ravine.py [preview|draft|final]
#   python arena_ravine.py path [1 | floor]: only the path and its edges anew, put into the finished pictures (1: small and quick, one picture to look at; floor: the path alone)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'
import arena_kit as AK; AK.RICH, AK.GLOW = 1.16, True; view_from((0, -17, 8.5), (0, 1.5, 1.2), 34., 1.24)
begin(); seed(41); SUN = unit([-.66, .40, .64]); HX, HY = 11., 3.5; LANES = [2.8, 1.4, 0., -1.4, -2.8]; WL = -.75; LEDGE = (8.2, 3.6, 1.75, .5); BOWL = (8.6, 0.)
HIDE = [(-6.6, 2.7, .7, 'bush'), (-5.2, .1, .62, 'rock'), (-6.4, -2.5, .66, 'bush'), (-2.4, 1.5, .7, 'bush'), (-1.6, -1.7, .62, 'rock'), (1.3, 2.8, .64, 'rock'), (1.9, -.1, .7, 'bush'), (1.6, -2.8, .66, 'bush'), (4.9, 1.6, .62, 'rock'), (5.0, -1.7, .66, 'bush')]; LW, LH, LY = 34., 18., 3.5
def edge(x, y): return np.maximum(np.abs(np.asarray(x, float)) - HX, np.abs(np.asarray(y, float)) - HY)
def bank(x): return -4.0 + .35 * np.sin(np.asarray(x, float) * .5 + 1) + .2 * np.sin(np.asarray(x, float) * 1.3)
def gap(y): return 2.2 + 1.9 * np.sin(np.maximum(0, np.asarray(y, float) - 5) * .13)
def terr(x, y):
    """two mossy walls stepping up on either side; between them the ravine winds away into the light"""
    x, y = np.asarray(x, float), np.asarray(y, float); q = P3(x, y); w = .7 * fbm(q * .4 + 5, 4) + .16 * fbm(q * 1.8, 4); half = 3.1 - .02 * np.maximum(0, y - 8); a = np.minimum(np.abs(x - gap(y)) - half, y - 5.2 + .9 * (np.abs(x - 8) < 3)) + w * 1.1; b = np.abs(x) - 13.2 + w * 1.5; s = np.logaddexp(a * 3, b * 3) / 3
    st = lambda lo, hi, k: k * sstep(lo, hi, s); z = st(.0, .6, 1.3) + st(.95, 1.45, 1.3) + st(2.2, 2.8, 1.9) + st(4., 4.7, 2.2) + st(6., 7., 2.4) + .35 * np.maximum(0, s - 1) * sstep(0, 1, s); z += (.2 * ridged(q * np.array([.8, .8, 1]) + 8, 4) + .1 * fbm(q * 2.6, 3)) * sstep(0, .5, s) + .06 * fbm(q * .6, 4) * sstep(0, 1, edge(x, y)) + .05 * np.maximum(0, y - 6) * (s < 1)
    g = bank(x) - y; bed = -1.25 * sstep(.0, .9, g) + .95 * sstep(3.2, 4.2, g); return z * (1 - sstep(.2, 1., g) * (s < 0)) + bed * (1 - sstep(-.3, .6, s))
# the floor and its five worn lanes
px = 2880 if MODE == 'final' else 2304; X, Y = np.meshgrid((np.arange(px) + .5) / px * LW - LW / 2, (np.arange(round(px * LH / LW)) + .5) / round(px * LH / LW) * LH - LH / 2 + LY); q = P3(X, Y); # a path worn by many feet: no lanes, but shallow ruts that wander, part and fade, and the tracks of the one who sleeps at its end
tread = sstep(HY + .7, HY - .5, np.abs(Y) + .7 * fbm(q * .8 + 14, 4)) * sstep(14, 10, np.abs(X)) * (.80 + .35 * fbm(q * .7 + 3, 4)); ht, col, moss = soil(q, edge(X, Y) * .8, np.clip(tread, 0, 1), None, 0x54493a, 0x8e7a5c, .1); rut = 0 * X; brim = 0 * X
for i, (x0, y0, a0, l0, w_) in enumerate([(-8.6, 1.9, -.16, 2.3, .13), (-7.2, -1.3, .10, 2.7, .15), (-3.6, .3, .20, 2.2, .12), (-3.9, -2.3, -.12, 1.9, .13), (.2, 1.5, -.22, 2.0, .13), (.0, -.9, .06, 2.6, .15), (3.3, .5, .24, 1.8, .11), (3.7, -2.4, .13, 2.2, .13), (6.4, -.5, -.14, 2.1, .14), (6.0, 2.3, .10, 1.4, .11), (9.2, 1.6, -.2, 1.6, .12), (8.9, -2.1, .16, 1.9, .14)]):
    u_ = (X - x0) * math.cos(a0) + (Y - y0) * math.sin(a0); d_ = (Y - y0) * math.cos(a0) - (X - x0) * math.sin(a0) + .34 * noise(P3(X * .55, 0 * X, i * 17 + 3.)) + .10 * noise(P3(X * 1.9, 0 * X, i * 9 + 40.)) + .07 * fbm(q * 3 + i, 3); live = sstep(l0, l0 * .35, np.abs(u_)) * (.55 + .45 * sstep(-.3, .3, noise(P3(X * .9, Y * .9, i * 5.)))); rut = np.maximum(rut, np.exp(-(d_ / (w_ * 1.25)) ** 2) * live); brim = np.maximum(brim, np.exp(-((np.abs(d_) - w_ * 1.9) / (w_ * .8)) ** 2) * live) # where water ran and feet slid: short, crossing, never side by side
paw = 0 * X; TR = [(-9.4, -.4), (-7.4, 1.35), (-4.6, 1.0), (-3.2, .1), (-.4, .35), (1.6, 1.4), (3.4, .5), (5.2, .3), (6.9, 1.3), (7.7, 2.1)]; tr = spline(np.array([(x, y, 0.) for x, y in TR]), 400); along = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(tr, axis=0), axis=1))])
for i in range(int(along[-1] / .52)):
    k_ = np.searchsorted(along, i * .52 + .1); k_ = min(k_, 398); t_ = unit(tr[k_ + 1] - tr[k_]); n_ = np.array([-t_[1], t_[0], 0]); c_ = tr[k_] + n_ * (.13 if i % 2 else -.13); u_ = (X - c_[0]) * t_[0] + (Y - c_[1]) * t_[1]; v_ = (X - c_[0]) * n_[0] + (Y - c_[1]) * n_[1]
    if (np.hypot(u_, v_) < .3).any() and all(math.hypot(c_[0] - a, c_[1] - b_[0]) > r_ + .1 for a, *b_, r_, _k in HIDE): paw = np.maximum(paw, sstep(1.15, .75, np.hypot((u_ + .04) / .088, v_ / .104))); [paw := np.maximum(paw, sstep(1.2, .75, np.hypot((u_ - a_) / .034, (v_ - b_) / .026))) for a_, b_ in ((.062, -.075), (.092, -.028), (.092, .028), (.062, .075))]
ht = ht - .075 * rut + .024 * brim - .022 * paw; col = col * (1 - .36 * rut - .40 * paw + .10 * brim)[..., None]
nx, ny = (1200, 420) if MODE == 'final' else (950, 325); GX, GY = np.meshgrid(np.linspace(-LW / 2, LW / 2, nx), np.linspace(-LH / 2, LH / 2, ny) + LY); hz = np.asarray(Image.fromarray(ht[::-1].astype(np.float32)).resize((nx, ny), Image.BOX))[::-1]; T_ = terr(GX, GY); s_ = sstep(.5, .1, T_) 
put(mesh('floor', P3(GX, GY, T_ + hz - .8 * sstep(.25, .6, T_)).reshape(-1, 3), grid(nx, ny), m_painted('trod', np.clip(col * .92, 0, 1)[::-1], ht[::-1], moss[::-1], .014, .92), np.stack([GX / LW + .5, (GY - LY) / LH + .5], -1).reshape(-1, 2)), layer='floor')
cliff = m_stone('cliff', 0x453f35, 0x877d6c, .7, scale=.8); land(lambda x, y: np.where(terr(x, y) > .12, terr(x, y), -3), cliff, lambda x, y: 0 * x, (-30, 30), (-10, 46), (1300, 1200), .06)
bed = m_earth('bed', 0x5e5340, 0x2a261c, .4); land(lambda x, y: np.where(y < bank(x) + .35, terr(x, y) - .02, -3), bed, lambda x, y: 0 * x + .3, (-22, 22), (-12, -3), (900, 200), .05)
deep = m_earth('deep', 0x5a4a30, 0x2c2616, .75); land(lambda x, y: np.where((terr(x, y) < .8) & (y > 9), terr(x, y) + .03, -3), deep, lambda x, y: 0 * x + .8, (-8, 12), (9, 46), (400, 700), .06)
glow = Mat('glow'); gz = glow.n('ShaderNodeSeparateXYZ', Vector=glow.n('ShaderNodeNewGeometry').outputs['Position']).outputs[2]; glow.done(glow.n('ShaderNodeEmission', Color=glow.mix(glow.map(gz, -6, 16), srgb(0xb9c078), srgb(0xe8e4b8)), Strength=1.5).outputs[0]); o = put(mesh('glow', [(-70, 60, -30), (70, 60, -30), (70, 60, 40), (-70, 60, 40)], np.array([[0, 1, 2, 3]]), glow.m), layer='low'); o.visible_diffuse = o.visible_shadow = False
U, V = np.meshgrid(np.linspace(-22, 22, 260), np.linspace(-12, -4., 60)); wm = m_water('water', 0x0c1a14, 0x3c4726, .02, .05); put(mesh('water', P3(U, V, WL).reshape(-1, 3), grid(260, 60), wm, attr={'shal': sstep(-.55, 0, terr(U, V) - WL + .1)}), layer='low')
rock = m_stone('rock', 0x4a463d, 0x857e70, .62, wet=WL); pale = m_stone('pale', 0x6b6354, 0xa89d89, .22); bark = m_bark('bark'); M = greens(); G = garden(M); cells = {}; solids = []; taken = []
# the cat's stone: a broad flat slab on two others
def slab(name, mat, R, H, sd, m=420, n=200, chip=.09):
    T, S = np.meshgrid(np.arange(m) / m * 2 * PI, np.linspace(0, 1, n)); x, y = np.cos(T), np.sin(T); out = R * (1 + .1 * noise(P3(x * 1.2, y * 1.2, sd)) + .06 * noise(P3(x * 3.2, y * 3.2, sd)) + .02 * noise(P3(x * 11, y * 11, sd))); a = np.clip(S / .45, 0, 1); b = np.clip((S - .45) / .55, 0, 1); z = a * H; r = out * (1 + .05 * ridged(np.stack([x * 1.5, y * 1.5, z * 7 + sd], -1), 4) - .1 * (1 - a) ** 2); r = np.where(S > .45, out * (1 - b), r); r -= .1 * np.exp(-((S - .45) / .035) ** 2) * (S <= .45); z = np.where(S > .45, H + .035 * fbm(P3(x * r * 1.4, y * r * 1.4, sd), 5) * sstep(0, .1, b) + .03 * np.minimum(b * 6, 1), z); return np.stack([x * r, y * r, z], -1), grid(m, n, True)
P, F = slab('ledge', pale, LEDGE[2], LEDGE[3] - .03, 3); P2, F2 = slab('under', pale, LEDGE[2] * 1.14, .22, 9); lo = [put(mesh('ledge', P.reshape(-1, 3), F, pale), (LEDGE[0], LEDGE[1], .02), layer='solid'), put(mesh('under', P2.reshape(-1, 3), F2, pale), (LEDGE[0] + .15, LEDGE[1] - .05, -.06), layer='solid')]
def thin(P, at, a=8, b=6): Q = np.concatenate([P[::a][:, ::b], P[-1:, ::b]]); return Q.reshape(-1, 3) + at, grid(Q.shape[1], Q.shape[0], True)
V1, F1 = thin(P, (LEDGE[0], LEDGE[1], .02)); V2, F2_ = thin(P2, (LEDGE[0] + .15, LEDGE[1] - .05, -.06)); solids.append(('ledge', lo, np.concatenate([V2, V1]), np.concatenate([F2_, F1 + len(V2)]), False)); taken += [(8.2, 3.6, 2.2), (8.6, 0, 1.2)]
import mathutils
for i, (x, y, r, kind) in enumerate(HIDE):
    taken.append((x, y, r))
    if kind == 'rock':
        size = (r * 1.05, r * .98, r * 1.0); at = (x, y, r * .3); rot = (.05, .08, i * 1.7); ob = [put(boulder(f'bush{i}', rock, 612 + i, size, 12, .08, 7), at, rot, layer='solid')]; me = boulder(f'tw{i}', None, 612 + i, size, 12, .08, 4); m = mathutils.Matrix.Translation(at) @ mathutils.Euler(rot).to_matrix().to_4x4(); V = np.array([m @ v.co for v in me.vertices]); F = np.array([p.vertices[:] for p in me.polygons]); solids.append((f'bush{i}', ob, V, F[V[F][:, :, 2].max(1) > -.03], False))
        for j in range(5): a = rr(0, 6.28); put(boulder(f'rk{i}{j}', rock, 840 + j + i * 9, (rr(.08, .2),) * 2 + (rr(.06, .14),), 8, .06, 5), (x + math.cos(a) * r * 1.15, y + math.sin(a) * r * 1.1, .02), (0, 0, a), layer='floor')
    else:
        put(bush(f'hb{i}', M['bush'], 520, r * .98, .19, oval if i % 2 else lance, .74), (x, y, .02), (0, 0, i), layer=f'bush{i}'); cells[f'bush{i}'] = y - .22
        for j in range(3): a = i + j * 2.1; put(G['fern'][j], (x + math.cos(a) * r * .5, y + math.sin(a) * r * .4, .05), (0, 0, a), rr(.55, .7), f'bush{i}')
        for j in range(5): a = rr(0, 6.28); put(G['clover' if j % 2 else 'cover'][j % 3], (x + math.cos(a) * r * .9, y + math.sin(a) * r * .9, .01), (0, 0, a), rr(.4, .6), 'floor')
B_ = [(-11.8, 3.6, .8), (-12.8, 1.6, 1.1), (12.2, 2.0, .9), (12.9, -.6, 1.1), (-9.0, -5.6, .42), (-4.5, -5.9, .36), (4.2, -5.4, .4), (7.6, -5.8, .42), (.6, -6.3, .3), (-8.2, 4.7, .5), (-1.4, 5.3, .45), (4.6, 5.4, .6), (5.6, 4.4, .36), (-.2, 7.4, .5), (3.6, 9.5, .7), (0.2, 12.5, .8), (11.3, 4.8, .8)]
for i, (x, y, r) in enumerate(B_): put(boulder(f'b{i}', rock, 160 + i, (r, r * rr(.75, .95), r * rr(.6, .8)), 11, .075, 6), (x, y, max(float(terr(x, y)), WL - .2) + r * .18), (rr(-.2, .2), rr(-.2, .2), rr(0, 6)), layer='low' if r < .55 else f'rk{i}'); taken.append((x, y, r)); cells.update({f'rk{i}': y - r * .7} if r >= .55 else {})
for i in range(130): # shingle along the stream
    x = rr(-15, 15); y = float(bank(x)) - rr(-.1, 1.3); put(boulder(f's{i % 14}', rock, 200 + i % 14, (.2, .17, .11), 8, .06, 4) if i < 14 else bpy.data.meshes[f's{i % 14}'], (x, y, float(terr(x, y)) + .03), (0, 0, rr(0, 6)), rr(.4, 1.4), 'low')
def big(name, pts, rad, sd, m=200, twist=2.2, lobes=5, L=None, n=300):
    """a thick trunk, twisted like wrung cloth"""
    q = tube(pts, rad, n, m, .05, sd, 1, .06); V = q[0].reshape(n, m, 3).copy(); th = np.arange(m) / m * 2 * PI; c0 = V.mean(1, keepdims=True); s1 = np.linspace(0, 1, n)[:, None]; k = 1 + .13 * np.cos(th[None] * lobes + s1 * twist * 6 + noise(P3(s1 * 3, 0 * s1, sd)) * 1.5) * (1 - .4 * s1) + .05 * np.cos(th[None] * lobes * 2.7 - s1 * twist * 9) + .06 * ridged(np.stack([np.cos(th)[None] * 2 + 0 * s1, np.sin(th)[None] * 2 + 0 * s1, 0 * th[None] + s1 * 5 + sd], -1), 3); V = c0 + (V - c0) * k[..., None]; put(mesh(name, V.reshape(-1, 3), q[1], bark, q[2]), layer=L)
def giant(name, x, y, R, sd, side, H=9.5):
    """trunk on flying roots, arms reaching over the path"""
    cells[name] = y - R * 1.2; z = 0. ; big(name, [(x, y, z + 1.0), (x + .3 * side, y, z + 2.4), (x + .1 * side, y + .3, z + 4.4), (x + .7 * side, y + .2, z + 6.6), (x + .5 * side, y, H)], [R * 1.25, R, R * .84, R * .8, R * .95], sd, L=name)
    for i in range(9):
        a = i / 9 * 2 * PI + sd; l = R * rr(2.0, 3.1); ex, ey = x + math.cos(a) * l, y + math.sin(a) * l * .8; e = min(float(terr(ex, ey)), 1.2); big(f'{name}r{i}', [(x + math.cos(a) * R * .35, y + math.sin(a) * R * .35, z + 2.9 + rr(-.4, .4)), (x + math.cos(a) * R * 1.0, y + math.sin(a) * R * 1.0, z + 1.75), (x + math.cos(a + .15) * l * .72, y + math.sin(a + .15) * l * .6, (z + e) / 2 + .55), (ex, ey, e + .06), (x + math.cos(a + .1) * l * 1.35, y + math.sin(a + .1) * l * 1.1, e - .3)], [R * .42, R * .36, R * .27, R * .19, R * .08], sd + i, 60, 1.2, 3, name, 110)
    for i, (dx, dz, up) in enumerate([(4.4, 1.5, 6.3), (3.2, 2.7, 7.0)]): big(f'{name}a{i}', [(x + .3 * side, y, z + up - 1.2), (x + side * dx * .4, y - .3, z + up), (x + side * dx * .8, y - .5 + i, z + up + dz * .4), (x + side * dx * 1.35, y - .6 + i, z + up + dz)], [R * .55, R * .42, R * .32, R * .16], sd + 30 + i, 80, 1.6, 3, name, 140)
giant('treeL', -10.4, 6.6, 1.15, 3, 1); giant('treeR', 11.6, 7.4, 1.05, 14, -1)
for i, (x, y, R) in enumerate([(-1.4, 17, .7), (5.6, 20, .8), (.6, 27, .9), (4.0, 33, 1.), (-3.6, 13.4, .7), (7.8, 14.2, .75)]): z = float(terr(x, y)); cells[f'far{i}'] = y - 1; big(f'far{i}', [(x, y, z - .6), (x + .2, y, z + .8), (x - .4 + .2 * i, y, z + 4), (x + .5, y, z + 9), (x + .4, y, 22)], [R * 2.1, R * 1.15, R * .9, R * .8, R * .8], 50 + i, 70, 1.5, 5, f'far{i}', 160)
def hang(x, y, top, l, r, sd, L): big(f'h{sd}', [(x, y, top), (x + rr(-.15, .15), y, top - l * .4), (x + rr(-.3, .3), y, top - l * .75), (x + rr(-.35, .35), y, top - l)], [r, r * .8, r * .6, r * .25], sd, 14, 1, 3, L, 60)
for i in range(30): sd = -1 if i % 2 else 1; x = sd * rr(4.6, 11.5); hang(x + .8, 6.2 + rr(-.8, .6), 9.2, 9.2 - rr(3.6, 6.6), rr(.02, .055), 400 + i, 'hangL' if x < 0 else 'hangR')
cells.update(hangL=5.4, hangR=5.4)
for i, (p, a, b) in enumerate([([(-10.0, 5.2, None), (-8.6, 4.6, None), (-7.2, 4.5, None), (-5.8, 4.1, None), (-4.6, 4.3, -.1)], .3, .06), ([(-11.4, 5.0, None), (-11.2, 3.2, None), (-10.9, 1.4, None), (-11.3, -.4, None), (-11.0, -2.4, -.1)], .3, .06), ([(11.4, 5.6, None), (11.6, 3.6, None), (11.3, 1.6, None), (11.6, -1.0, None), (11.4, -3, -.1)], .28, .05), ([(3.8, 7.2, None), (4.2, 5.6, None), (5.2, 4.7, None), (6.0, 4.4, -.1)], .2, .05)]): bark_root(bark, terr, p, a, b, 20 + i)
for i in range(46): # creepers down the walls
    x = rr(-12, 12); y1 = 8.6 + rr(-1., 2.4)
    if abs(x - 2.2) < 2.6 or terr(x, y1) < 2: continue
    pts = [(x + .25 * math.sin(k * 1.3 + i), y1 - k * .45, float(terr(x, y1 - k * .45)) + .12) for k in range(rng.integers(3, 8))]; put(climber(pts, M['cover'], f'vine{i}', rr(.18, .28), .04, .012, .16, (0, -1, .4)), layer='low')
for i in range(15): # leafy hangers under the arms
    sd = -1 if i % 2 else 1; x = sd * rr(4.2, 11.) + .8; y = 5.8 + rr(-.6, .6); l = rr(1.4, 3.6); pts = [(x + .12 * math.sin(k + i), y, 8.6 - l * k / 4) for k in range(5)]; put(climber(pts, M['cover'], f'lv{i}', rr(.2, .3), .035, .012, .14, (0, -1, .2)), layer='hangL' if x < 0 else 'hangR')
for i in range(34): # the canopy, seen from below its rim
    x = rr(-14, 14); y = rr(5.5, 8.5); z = 7.5 + 1.1 * rr(-.5, 1.) - 1.0 * sstep(5, 11, abs(x)); put(G['bush'][i % 3], (x, y, z), (PI + rr(-.4, .4), rr(-.4, .4), rr(0, 6)), rr(1.3, 2.1), 'canL' if x < -4 else 'canR' if x > 5 else 'canM')
cells.update(canL=4.8, canR=4.8, canM=4.8)
wild = Wild(G, terr, lambda x, y: float(edge(x, y)), taken, lambda x, y: y < float(bank(x)) - .2 or (abs(x - 2.2) < 2.2 and y < 8)); wild.cells = cells; wild.k = 1.25; BOX = (-15, 3.6, 15, 12)
for k, n, sc, r in [('banana', 12, (.8, 1.15), .7), ('taro', 26, (.65, 1.1), .45), ('split', 12, (.75, 1.1), .5), ('fern', 60, (.5, 1.1), .35), ('palm', 9, (.8, 1.2), .6), ('broad', 16, (.5, 1.), .4)]: wild.sow(k, n, BOX, sc, r, None, True)
wild.wet = None
for y0, y1, n in [(12, 20, 60), (20, 40, 90)]: wild.sow('bush', n, (-14, y0, 16, y1), (1., 2.), .4); wild.sow('banana', n // 5, (-9, y0, 12, y1), (.9, 1.5), .5); wild.sow('fern', n // 3, (-8, y0, 10, y1), (.9, 1.5), .3)
wild.sow('bush', 34, (-16, 7, 16, 13), (.9, 1.5), .5); BOX = (-14, -4.4, 14, 11); wild.sow('grass', 160, BOX, (.45, 1.), .0); wild.sow('cover', 300, (-14, 3.6, 14, 11), (.6, 1.3), .1); wild.sow('cover', 40, (-13, -4.4, 13, -3.6), (.4, .7), .0); wild.sow('clover', 200, BOX, (.6, 1.2), .05); [put(G[['cover', 'clover', 'grass'][i % 3]][i % 3], (x_, y_, float(terr(x_, y_)) - .01), (.5 if i % 3 < 2 else 0, 0, 0), rr(.4, .9), 'low') for i in range(170) for x_, y_ in [(rr(-13, 13), rr(-5.1, -3.9))]]; wild.sow('dead', 30, BOX, (.6, 1.), .2)
for i in range(260): # reeds and grass on the bank
    x = rr(-12, 12); y = float(bank(x)) - rr(-.45, .5)
    if y < -HY - .4 and float(noise(P3(x, y) * .6 + 3)) > .0: put(G['grass'][i % 4], (x, y, float(terr(x, y)) - .03), (0, 0, x), rr(.5, .9), 'low')
for i, (x, y, k, z) in enumerate([(-8.4, -6.2, 'taro', 1.), (-7.4, -7.0, 'fern', 1.1), (8.0, -6.6, 'taro', 1.05), (7.0, -7.2, 'fern', 1.1), (-9.4, -5.6, 'banana', .8), (9.3, -5.8, 'split', 1.)]): L = f'front{i // 2}'; cells[L] = -7.3; put(G[k][i % 2], (x, y, max(WL, float(terr(x, y))) - .05), (0, 0, i), z, L)
for i in range(240): # between the lanes: tufts, clover, leaves
    x, y = rr(-HX, HX - 3), rr(-HY, HY); d = min(abs(y - l - .32 * math.sin(x * .55 + k * 2.1)) for k, l in enumerate(LANES))
    if d < .45 or min(math.hypot(x - a, y - b) - c for a, b, c in taken) < .15: continue
    put(G[['few', 'clover', 'clover', 'grass'][i % 4]][i % 3], (x, y, .01), (0, 0, x), rr(.28, .5), 'floor')
for i in range(60): x, y = rr(-HX, HX), rr(-HY, HY); put(G['few'][i % 5], (x, y, .015), (0, 0, x), rr(.4, .8), 'floor') if math.hypot(x - 8.2, y - 3.6) > 2.2 else 0
sh = Shade(SUN)
for x, y, k in [(-7.6, 1.6, .5), (-3.4, -2.8, .5), (-.2, .6, .42), (4.0, .6, .45), (3.6, -2.4, .45), (6.9, 1.8, .45), (-8.6, -1.6, .5), (-11, 3, .7), (11, -2, .6), (-5, 5, .6), (0, -5.5, .6), (7, -5.5, .6), (-9, -5, .6)]: sh.at(x, y, k, 14)
sun(SUN, 0xffe0b6, 6.4, 1.9, (0xb4c6bc, 1.7), 0x5f5a44)
f_ = bpy.data.lights.new('fill', 'SUN'); f_.energy = 1.5; f_.color = srgb(0xdde6c8)[:3]; f_.angle = math.radians(50); fo = bpy.data.objects.new('fill', f_); bpy.context.scene.collection.objects.link(fo); fo.rotation_euler = mathutils.Vector((.35, -.75, .6)).to_track_quat('Z', 'Y').to_euler()
lamp((-2, 24, 20), 26000, 0xffe6a8, 2., (2.6, 13, 0), 60, 1.)
# ---- the edges of the path: roots that reach in flat, fallen leaves, pebbles, turf that hangs over it, and in front a strip with a shape of its own (own dice, so that everything above stays where it was)
g5 = np.random.default_rng(9); r5 = lambda a, b: float(g5.uniform(a, b)); hid = [(x, y, r) for x, y, r, _ in HIDE] + [(8.2, 3.6, 2.1), (8.6, 0, 1.2)]; free = lambda x, y, k: all(math.hypot(x - a, y - b) > c + k for a, b, c in hid)
for i, (x, y, dx, dy, r) in enumerate([(-9.6, 4.3, 1.9, -2.6, .135), (-3.9, 4.5, 2.3, -2.3, .120), (-.2, 4.4, -1.5, -1.9, .10), (3.2, 4.4, -1.0, -2.0, .11), (5.9, 4.3, -1.8, -1.6, .10), (-8.6, -4.1, 2.1, 1.7, .115), (-3.4, -4.1, -1.5, 1.35, .095), (3.6, -4.2, 2.0, 1.6, .115), (9.6, -4.0, -1.9, 1.5, .105)]):
    P_ = [(x + dx * t + .22 * math.sin(t * 5 + i), y + dy * t + .16 * math.cos(t * 6 + i * 2), None) for t in (0, .22, .45, .7, .88)] + [(x + dx, y + dy, -.06)]; bark_root(bark, lambda u, v: float(terr(u, v)) - .42 * r, P_, r, r * .22, 700 + i, 'floor', 120, 18)
    for j, t in enumerate((.3, .55)): sg = 1 if (i + j) % 2 else -1; a0 = math.atan2(dy, dx) + sg * r5(.5, .9); l = r5(.45, .85); qx, qy = x + dx * t + .22 * math.sin(t * 5 + i), y + dy * t + .16 * math.cos(t * 6 + i * 2); bark_root(bark, lambda u, v: float(terr(u, v)) - .36 * r, [(qx, qy, None), (qx + math.cos(a0) * l * .5, qy + math.sin(a0) * l * .5, None), (qx + math.cos(a0 + sg * .3) * l, qy + math.sin(a0 + sg * .3) * l, -.05)], r * .55, r * .15, 740 + i * 2 + j, 'floor', 60, 14)
fallen_ = [litter(f'pl{i}', M['dead'], n, .55, .10) for i, n in enumerate((3, 5, 7, 4))]
for i in range(330):
    x, y = r5(-HX, HX), r5(-HY - .4, HY + .5); near_ = max(sstep(1.2, 3.3, abs(y)), .75 * (not free(x, y, .45)))
    if g5.random() > (.20 + .80 * near_) * (.25 + .75 * float(sstep(-.12, .22, noise(P3(x * .7, y * .9, 55.))))) or math.hypot(x - 8.2, y - 3.6) < 1.9: continue
    put(fallen_[i % 4], (x, y, .012), (0, 0, r5(0, 6)), r5(.7, 1.15), 'floor')
peb = [boulder(f'peb{i}', rock, 960 + i, (1., .85, .6), 9, .06, 4) for i in range(6)]
for i in range(420):
    x, y = r5(-HX, HX), r5(-HY - .3, HY + .4)
    if g5.random() > .14 + .86 * sstep(1.6, 3.4, abs(y)) or not free(x, y, .05): continue
    r = .026 + .062 * g5.random() ** 2.2 * (1.4 if abs(y) > 2.9 else 1); put(peb[i % 6], (x, y, r * .12), (0, 0, r5(0, 6)), r, 'floor')
clump5 = lambda x, k: float(noise(P3(x * .55, 0., k)))
for i in range(330): # turf over the rim, in tongues
    x = r5(-12.5, 12.5); lip_ = -3.42 + .34 * clump5(x, 3.) + .12 * clump5(x * 3, 9.); y = lip_ - r5(0, 1.) ** 1.6 * 1.5; kind = ['clover', 'cover', 'grass', 'clover'][i % 4]; put(G[kind][i % 3], (x, y, float(terr(x, y)) - .005), (0, 0, r5(0, 6)), r5(.32, .55) * (1.25 if y < -4 else 1), 'floor' if y > -3.8 else 'low') # what lies on the floor's own picture has to be in it
for i in range(150): x = r5(-12.5, 12.5); y = 3.55 - .25 * clump5(x, 23.) + r5(0, .5); put(G[['clover', 'cover', 'grass'][i % 3]][i % 3], (x, y, float(terr(x, y)) - .005), (0, 0, r5(0, 6)), r5(.3, .5), 'floor' if y < 3.8 else 'low') if free(x, y, .1) else 0
for i, x0 in enumerate((-10.6, -7.6, -5.2, -1.2, 2.2, 5.6, 8.4, 10.9)): # knots of fern and broad leaf round a stone, with lawn between them
    for j in range(5): a = r5(0, 6.28); d5 = r5(.1, .75); x, y = x0 + math.cos(a) * d5 * 1.3, -4.55 + math.sin(a) * d5 * .55; put(G['fern' if j < 3 else 'taro'][j % 3], (x, y, float(terr(x, y)) - .03), (0, 0, a), r5(.5, .85), 'low')
    r = r5(.2, .34); x, y = x0 + r5(-.8, .8), -4.15 + r5(-.2, .15); put(boulder(f'fs{i}', rock, 990 + i, (r, r * .85, r * .7), 10, .07, 6), (x, y, float(terr(x, y)) + r * .12), (0, 0, r5(0, 6)), layer='low')
def haze(uv, far):
    """the further away, the more it dissolves in warm light; shafts fall in from the left"""
    u, v = uv[..., 0], uv[..., 1]; k = 1 - np.exp(-np.maximum(0, far - 27) / 34); a = (u - .1) + (v - 1) * .9; sh_ = np.maximum(0, noise(np.stack([a * 8, 0 * a, 0 * a + 3], -1))) ** 1.2 + .4 * np.maximum(0, noise(np.stack([a * 21, 0 * a, 0 * a + 8], -1))); return np.clip(.86 * k + .1 * sh_ * sstep(20, 34, far) * sstep(.3, .9, v), 0, .92), np.array([.92, .88, .50])
import gc; [globals().pop(k_, None) for k_ in ('X', 'Y', 'q', 'lane', 'tread', 'ht', 'col', 'moss', 'GX', 'GY', 'hz', 'T_', 's_')]; gc.collect()
st = Stage('ravine', lambda x, y: np.where(edge(x, y) < .05, -.03, np.maximum(terr(x, y), WL)), haze, 1.2, (12, 12) if MODE == 'draft' else (22, 22), .75 if MODE == 'draft' else 1.); st.deep = True; print('scene ready', len(bpy.context.scene.objects), flush=True)
if MODE == 'path':
    part = sys.argv[2] if len(sys.argv) > 2 else ''; quick = part == '1'; st.k = .4 if quick else 1.; st.spp = (8, 8) if quick else (22, 22); done_, st.dir = st.dir, st.dir + '_path'; os.makedirs(st.dir, exist_ok=True); os.environ['AGAIN'] = '1'
    if quick: os.environ.pop('RIG', None); st.beauty(os.path.join(TMP, 'ravine_path.jpg'), 14, .5); sys.exit()
    st.top(22, 7, 0, 0, 2048, lambda o: o.get('L') == 'floor', 'floor'); b = np.array([-HX + .3, HX - .3, -HY + .3, HY - .3]) + [.12, -.12, .12, -.12]; mt = Mat('mask'); mt.done(mt.n('ShaderNodeEmission', Color=(.05, .05, .04, 1)).outputs[0]); o = put(mesh('mask', [(b[0], b[2], .03), (b[1], b[2], .03), (b[1], b[3], .03), (b[0], b[3], .03)], np.array([[0, 1, 2, 3]]), mt.m), layer='low'); o.visible_shadow = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
    top_ = 0. if part == 'floor' else float(uv_of(P3(np.array([-13., 0, 13.]), 4.5, .5))[..., 1].max()); top_ and st.view(lambda o: o.get('L') in ('low', 'floor'), 'ground', (0., 0., 1., top_)) # from there down to the lower edge of the picture
    put_in(st.dir, done_, top_)
elif MODE == 'preview': st.beauty(os.path.join(TMP, 'ravine_preview.jpg'), 20, .5)
else:
    a = st.top(22, 7, 0, 0, 2048, lambda o: o.get('L') == 'floor', 'floor'); g_ = grade(a, st.exp).astype(np.float32); W = g_.shape[1]; m_ = np.zeros(g_.shape[:2], np.float32); n_ = W // 22
    for cols in (range(n_, -1, -1), range(W - n_, W)): # the black hollow beneath the roots at both ends: earth instead
        good = g_[:, cols[0]].copy()
        for c_ in cols: bad = g_[:, c_].mean(1) < 26; m_[bad, c_] = 1; good[~bad] = good[~bad] * .8 + g_[~bad, c_] * .2; g_[bad, c_] = good[bad]
    sm = np.asarray(Image.fromarray(g_.astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)), np.float32); k_ = np.asarray(Image.fromarray((m_ * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(3)), np.float32)[..., None] / 255; im = Image.fromarray((g_ * (1 - k_) + sm * .8 * k_).astype(np.uint8)); im.save(os.path.join(st.dir, 'floor.png')); t = st.g.mat(st.g.tex(im, 'WEBP', 86), 'floor'); st.g.add('floor', [(-HX, -HY, 0), (HX, -HY, 0), (HX, HY, 0), (-HX, HY, 0)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], t)
    st.ground(.22, x=(-24, 24), y=(-10, 44), far=59., hole=(-HX + .3, HX - .3, -HY + .3, HY - .3)); st.cards(cells, own=[f'bush{i}' for i, h in enumerate(HIDE) if h[3] == 'bush'], solids=solids); st.save(); st.gimg.save(os.path.join(st.dir, 'ground.jpg')); st.atlas.save(os.path.join(st.dir, 'atlas.png'))
    json.dump(dict(rocks=[], nests=[], bushes=[dict(name=f'bush{i}', x=x, z=-y, r=r) for i, (x, y, r, k) in enumerate(HIDE)]), open(os.path.join(OUT, 'ravine.json'), 'w'), indent=1)
