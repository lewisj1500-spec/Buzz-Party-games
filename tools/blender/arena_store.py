# The monkeys' own store in late golden sun: five homes (a woven tray in a ring of stones, under a cloth of its own), baskets, crates and jars to hide behind, bananas hung up at the back.
#   python arena_store.py [preview|draft|final]      the place        python arena_store.py cloth [samples]   the light on the ten cloths, which the game dyes itself
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'; FINE = MODE in ('final', 'cloth')
import arena_kit as AK; AK.RICH, AK.GLOW = 1.04, True; view_from((0, -17.5, 19), (0, .6, 0), 37., 1.3)
from arena_props import coloured, mix, lin, finer
begin(); seed(61); SUN = unit([-.78, -.24, .60]); HX, HY = 11., 6.5
NEST = [(-9, 4.6), (9, 4.6), (-9, -4.4), (9, -4.4), (0, 5.2)]; ROCK = [(-4.7, .7, 1.1), (4.8, .5, 1.2), (-2.1, -2.7, .85), (2.9, -3.1, .9)]; LW, LH, LY = 36., 27., 2.5; MID = (0, -.2)
def out_(x, y): return np.maximum(np.abs(x) - HX, np.abs(y) - HY) - .25 + .45 * noise(P3(x, y) * .5 + 3)
def hollow(x, y): return np.min([np.hypot(np.asarray(x, float) - a, np.asarray(y, float) - b) for a, b in NEST], 0)
def terr(x, y): x, y = np.asarray(x, float), np.asarray(y, float); o = np.maximum(np.abs(x) - HX, np.abs(y) - HY); return (.10 * fbm(P3(x, y) * .6, 4) + .30 * sstep(2, 6, o)) * sstep(.1, 2, o) + 1.8 * sstep(10.5, 17, y) + .9 * sstep(13.5, 19, np.abs(x))

# ---- pale clay, trodden smooth by many trips between the homes and the middle
def ground(px):
    W, H = px, round(px * LH / LW); X, Y = np.meshgrid((np.arange(W) + .5) / W * LW - LW / 2, (np.arange(H) + .5) / H * LH - LH / 2 + LY); q = P3(X, Y); mid = fbm(q * 1.6 + 71, 5); o = np.maximum(np.abs(X) - HX, np.abs(Y) - HY); nd = hollow(X, Y); path = 9 + 0 * X
    for i, (a, b) in enumerate(NEST): d = np.array([MID[0] - a, MID[1] - b]); l = np.linalg.norm(d); d /= l; u = np.clip((X - a) * d[0] + (Y - b) * d[1], 0, l); path = np.minimum(path, np.hypot(X - a - d[0] * u, Y - b - d[1] * u) + .5 * noise(q * .5 + i * 9))
    tread = np.clip(1 - .75 * sstep(.6, 2.6, path + .5 * mid), 0, 1) * sstep(1.3, -.7, o); tread = np.maximum(tread, .8 * sstep(2.6, 1.2, nd)); ht, col, moss = soil(q, o * .8 + .75 + .5 * fbm(q * .45 + 50, 3), tread, None, 0x6d5f50, 0xa39480, .0); return ht[::-1], np.clip(col * .92, 0, 1)[::-1], moss[::-1]
ht, col, moss = ground(3072 if FINE else 1800); nx, ny = (1300, 975) if FINE else (800, 600); GX, GY = np.meshgrid(np.linspace(-LW / 2, LW / 2, nx), np.linspace(-LH / 2, LH / 2, ny) + LY); hz = np.asarray(Image.fromarray(ht.astype(np.float32)).resize((nx, ny), Image.BOX))[::-1]
put(mesh('earth', P3(GX, GY, terr(GX, GY) + hz).reshape(-1, 3), grid(nx, ny), m_painted('clayfloor', col, ht, moss, .012, .92), np.stack([GX / LW + .5, (GY - LY) / LH + .5], -1).reshape(-1, 2)), layer='floor')
def m_col(name, rough=.8, spec=.25, trans=0.): s = Mat(name); c = s.attr('Col').outputs['Color']; b = s.pbr(c, rough, None, spec); return s.done(s.n('ShaderNodeMixShader', i0=trans, i1=b, i2=s.n('ShaderNodeBsdfTranslucent', Color=c).outputs[0]).outputs[0] if trans else b)
ring = m_stone('ringstone', 0x6a665d, 0xa39d90, .10, scale=1.6); rock = m_stone('rock', 0x54503f, 0x8d8673, .5); bark = m_bark('bark', 0x33281e, 0x83715a, .35); wood = m_bark('wood', 0x54422e, 0xa38b62, 0.); plank = m_bark('plank', 0x6a5238, 0xb79a6c, 0.); clay = m_stone('clay', 0x7a4c34, 0xa9775a, .05, scale=1.5); M = greens(rich=True); G = garden(M); dead = M['dead']; straw = m_col('straw', .75); cane = m_leaf('bamboo', 0x8a7446, 0xa08a58, 0xa08a58, .4, 0, .3, side=3); solids = []; cells_ = {}

# ---- basketry
def woven(name, pts, stakes=44, row=.055, sd=0, tones=(0x8a6a3e, 0xc9a66c), deep=.016):
    """over and under: strands laid round upright canes. pts: the side of the basket as (radius, height), from the foot up, over the rim and down inside"""
    p = np.array([(r, 0, z) for r, z in pts], float); c = spline(p, 400); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); rows = max(3, round(L[-1] / row)); n = rows * (7 if FINE else 5) + 1; m = stakes * (9 if FINE else 7); s = np.linspace(0, 1, n); r0, z0 = np.interp(s * L[-1], L, c[:, 0]), np.interp(s * L[-1], L, c[:, 2]); tr, tz = np.gradient(r0), np.gradient(z0); l = np.hypot(tr, tz) + 1e-9; nr, nz = tz / l, -tr / l
    T_, S_ = np.meshgrid(np.linspace(0, 2 * PI, m + 1), s * rows); k = np.floor(np.minimum(S_, rows - 1e-6)); f = np.clip(S_ - k, 0, 1); round_ = np.sqrt(np.clip(1 - (2 * f - 1) ** 2, 0, 1)); over = np.sin(T_ * stakes / 2 + PI * k + .25 * np.sin(k * 3.1 + sd)); h = deep * (round_ * (.45 + .65 * over) + .10 * noise(np.stack([np.cos(T_) * 9, np.sin(T_) * 9, k * 3.3 + sd], -1))); tone = _hash(k, sd); C = mix(lin(tones[0]), lin(tones[1]), np.clip(.30 + .55 * tone + .30 * noise(np.stack([np.cos(T_) * 4, np.sin(T_) * 4, k * 5.1 + sd], -1)) + .18 * over, 0, 1)); C = C * (1 - .62 * (1 - round_) ** 1.5 - .25 * sstep(.1, -.8, over))[..., None]
    R_ = r0[:, None] + nr[:, None] * h; wob = 1 + .012 * np.sin(T_ * 2 + sd) + .010 * np.sin(T_ * 3 + sd * 2); return coloured(name, np.stack([np.cos(T_) * R_ * wob, np.sin(T_) * R_ * wob, z0[:, None] + nz[:, None] * h], -1).reshape(-1, 3), grid(m + 1, n), np.clip(C, 0, 1).reshape(-1, 3), straw)
def _hash(k, sd): return (np.sin(k * 12.9898 + sd * 78.233) * 43758.5453) % 1
def hoop(R, z, r, sd, mat=None, flat=1.): a = np.linspace(0, 2 * PI, 25); q = tube(np.stack([np.cos(a) * R, np.sin(a) * R, 0 * a + z], -1), [r] * 25, 150, 12, .04, sd, flat, .03); return mesh('hoop', q[0], q[1], mat or cane, np.stack([np.full(len(q[0]), .5), np.full(len(q[0]), .5)], -1), {'lv': np.full(len(q[0]), .4)})
def lathe(x, y, prof, m=28): T_ = np.linspace(0, 2 * PI, m + 1); r, z = np.array(prof, float).T; return np.stack([x + np.cos(T_)[None] * r[:, None], y + np.sin(T_)[None] * r[:, None], np.broadcast_to(z[:, None], (len(z), m + 1))], -1).reshape(-1, 3), grid(m + 1, len(z))

# ---- five homes
TRAY = [(.02, .035), (.5, .035), (.86, .045), (.98, .10), (1.05, .20), (1.08, .245), (1.12, .235), (1.12, .14), (1.08, .0)]
SAIL = (1.86, 1.70); SAILS = [(-9.35, 6.95, .16), (9.35, 6.95, -.16), (-11.5, -3.75, .34), (11.5, -3.75, -.34), (0, 7.5, 0.)] # middle x, y and turn of each cloth
def slope(n): return (.98, .86) if n in (2, 3) else (.86, .98) # how far it goes back and up, times half its length... steeper at the back, so that every one faces the camera
def sail(n, w, h):
    """a cloth tied at its four corners: hangs through in the middle, its sides pulled in, folds running out of the ties"""
    U, V_ = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h)); cx, cy, yaw = SAILS[n]; b, u = unit(np.array(slope(n))) * SAIL[1]; X = (U - .5) * SAIL[0] * (1 - .085 * np.sin(PI * V_)); Q = V_ - (V_ - .5) * .10 * np.sin(PI * U); Y = (.5 - Q) * b; Z = 1.86 + (.5 - Q) * u - .20 * np.sin(PI * U) * np.sin(PI * V_) - .05 * np.sin(PI * U) ** 2
    for i, (a, c) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))): du, dv = np.abs(U - a) * SAIL[0], np.abs(V_ - c) * SAIL[1]; d = np.hypot(du, dv); Z = Z + .030 * np.sin(np.arctan2(dv, du + 1e-6) * 11 + n + i) * np.exp(-d / .55) * sstep(.02, .22, d)
    Z = Z + .022 * noise(np.stack([U * 2.6, V_ * 3.4, 0 * U + n * 7], -1)) * np.sin(PI * U) * np.sin(PI * V_); c, s = math.cos(yaw), math.sin(yaw); return np.stack([cx + X * c - Y * s, cy + X * s + Y * c, Z], -1)
for n, (x, y) in enumerate(NEST):
    ob = []; m = 17; e = np.sort((np.arange(m) + rng.uniform(-.2, .2, m)) / m) * 2 * PI
    for i in range(m): l = (e[(i + 1) % m] - e[i]) % (2 * PI) * 1.34; a = e[i] + l / 2.68; ob.append(put(boulder(f'n{n}_{i}', ring, 300 + n * 40 + i, (l * .53, rr(.16, .21), rr(.13, .19)), 8, .045, 5), (x + math.cos(a) * 1.34, y + math.sin(a) * 1.34, .04), (rr(-.12, .12), rr(-.12, .12), a + PI / 2), layer='nest'))
    ob.append(put(woven(f'tray{n}', TRAY, 52, .052, n), (x, y, 0), (0, 0, n), layer='nest')); ob.append(put(hoop(1.09, .245, .026, n), (x, y, 0), layer='nest'))
    th, rad = np.meshgrid(np.linspace(0, 2 * PI, 65), [.01, .8, .96, 1.06, 1.13, 1.22, 1.36, 1.48, 1.64]); z = np.broadcast_to(np.array([.045, .05, .10, .255, .20, .19, .19, .13, .02])[:, None], th.shape); solids.append((f'nest{n}', ob, P3(x + np.cos(th) * rad, y + np.sin(th) * rad, z).reshape(-1, 3), grid(65, 9), True))
    P = sail(n, 90, 82); white = m_col('linen', .9, .1, .3) if n == 0 else white; o = put(coloured(f'sail{n}', P.reshape(-1, 3), grid(90, 82), np.full((90 * 82, 3), .72), white), layer='sail') # throws its shade; the game puts its own dyed cloth there
    L = f'pole{n}'; ys = []
    for (i, j) in ((0, 0), (0, -1), (-1, 0), (-1, -1)): # four canes, cords from the corners
        c = P[i, j]; away = c - P.mean((0, 1)); away[2] = 0; away = unit(away); foot = c + away * .30; g0 = float(terr(foot[0], foot[1])); top = c[2] + .20; q = tube([(foot[0] + away[0] * .10, foot[1] + away[1] * .10, g0 - .25), (foot[0] + away[0] * .05, foot[1] + away[1] * .05, (g0 + top) / 2), (foot[0] - away[0] * .02, foot[1] - away[1] * .02, top)], [.046, .043, .036], 60, 12, .02, n + i, 1, .03); V = q[0].reshape(60, 12, 3); kn = np.arange(60) % 14 == 6; c0 = V.mean(1, keepdims=True); V = c0 + (V - c0) * (1 + .28 * kn)[:, None, None]
        put(mesh('pole', V.reshape(-1, 3), q[1], cane, np.stack([np.full(720, .5), np.repeat(np.arange(60) / 60, 12)], -1), {'lv': np.full(720, rng.random())}), layer=L); q = tube([c, (c + foot) / 2 + [0, 0, .02], (foot[0], foot[1], top - .08)], [.011] * 3, 16, 6, 0, 1, 1, 0); put(mesh('cord', q[0], q[1], wood, q[2]), layer=L); ys.append(foot[1])
    cells_[L] = min(ys) - .05

# ---- in the middle, where the fruit is thrown down: big leaves laid out like a star
fresh = m_leaf('laid', 0x33491f, 0x566b2c, 0x7d7a3a, .5, .1, .5, .25, 9)
gl = np.random.default_rng(8)
for i in range(17): a = i * 2.399 + gl.uniform(-.35, .35); l = gl.uniform(1.35, 2.35) if i % 3 else gl.uniform(1.1, 1.6); off = gl.uniform(-.1, .75) if i % 3 else gl.uniform(.3, 1.1); turn = a + gl.uniform(-.42, .42); V, F, uv, t = leaf((MID[0] + math.cos(a) * off, MID[1] + math.sin(a) * off * .9, .035 + .007 * i), turn, .012, l, l * gl.uniform(.25, .36), lance, .02 + .03 * (i % 2), gl.uniform(.02, .10), .004, 0, 40, 7, gl.uniform(-.05, .05), gl.uniform(0, 1)); put(mesh(f'laid{i}', V, F, dead if i in (4, 11) else fresh, uv, {'lv': np.full(len(V), t)}), layer='floor')
for i in range(7): a = i * 2.4; r = rr(2.2, 2.9); put(litter(f'torn{i}', fresh, 3, .3, .2), (MID[0] + math.cos(a) * r, MID[1] + math.sin(a) * r, .02), (0, 0, a), 1., 'floor')

# ---- to hide behind: a great basket with a lid, crates of green fruit, a water jar, a basket of coconuts
def fruit(name, n, R, r, cols, sd, flat=1., curve=0.):
    g = np.random.default_rng(sd); Vi, Fi = ico(3); P, F, C, k = [], [], [], 0
    for i in range(n): a, l = g.uniform(0, 6.28), R * math.sqrt(g.uniform(0, 1)); s = r * g.uniform(.85, 1.12); rot = np.linalg.qr(g.normal(size=(3, 3)))[0]; V = Vi * [1, 1, flat] @ rot * s; P.append(V + [math.cos(a) * l, math.sin(a) * l, (1 - (l / R) ** 2) * R * .34 + g.uniform(-.04, .04)]); F.append(Fi + k); k += len(Vi); C.append(np.clip(mix(lin(cols[0]), lin(cols[1]), g.uniform(0, 1) + 0 * Vi[:, 0]) * (1 + .18 * fbm(Vi * 6 + i, 3))[:, None], 0, 1))
    return coloured(name, np.concatenate(P), np.concatenate(F), np.concatenate(C), m_col(name, .55, .3))
def crate(x, y, z, w, d, h, yaw, sd, layer):
    """slats nailed to four posts"""
    ob = []; c, s = math.cos(yaw), math.sin(yaw); at = lambda a, b, e: (x + a * c - b * s, y + a * s + b * c, z + e); g = np.random.default_rng(sd); n = max(2, round(h / .23))
    for a in (-1, 1):
        for b in (-1, 1): ob.append(put(block('post', plank, (.10, .10, h), sd + a + 2 * b, .012, .008), at(a * (w / 2 - .06), b * (d / 2 - .06), h / 2), (0, 0, yaw), layer=layer))
    for i in range(n):
        e = (i + .5) * h / n
        for b in (-1, 1): ob.append(put(block('slat', plank, (w * g.uniform(.99, 1.03), .045, h / n * .80), sd * 7 + i * 3 + b, .012, .010), at(0, b * d / 2, e), (g.uniform(-.02, .02), g.uniform(-.018, .018), yaw), layer=layer)); ob.append(put(block('slat', plank, (.045, d * g.uniform(.99, 1.03), h / n * .80), sd * 9 + i * 5 + b, .012, .010), at(b * w / 2, 0, e), (g.uniform(-.018, .018), g.uniform(-.02, .02), yaw), layer=layer))
    ob.append(put(block('floor', plank, (w * .95, d * .95, .05), sd, .01, .01), at(0, 0, .06 if h < .5 else h * .72), (0, 0, yaw), layer=layer)); return ob
def boxed(x, y, z, w, d, h, yaw): c, s = math.cos(yaw), math.sin(yaw); q = [(a * w / 2, b * d / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; V = [(x + a * c - b * s, y + a * s + b * c, z + e) for e in (0, h) for a, b in q]; return np.array(V), np.array([(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)])
belly = lambda z: .50 + .52 * np.sin(PI * np.clip(z, 0, .84) ** .82 / .87) ** .9 - .10 * sstep(.75, .85, z) + .13 * sstep(.87, 1, z)
def jug(x, y, R, H, m): z = np.array([0, .12, .3, .5, .68, .80, .87, 1.]); return lathe(x, y, list(zip(np.append(belly(z) * R * 1.03, [belly(1.) * R * .85, belly(1.) * R * .6]), np.append(z * H * 1.01 - .03, [H - .05, H * .6]))), m)
def jar(name, mat, R, H, sd):
    z = np.linspace(0, 1, 110); r = R * belly(z); r = r + R * .012 * (np.exp(-((z - .62) / .012) ** 2) + np.exp(-((z - .66) / .012) ** 2)); z2 = np.concatenate([z, 1 - .55 * np.linspace(0, 1, 30)]); r2 = np.concatenate([r, r[-1] * np.linspace(.88, .7, 30)]); T_, Z_ = np.meshgrid(np.arange(120) / 120 * 2 * PI, z2 * H); return mesh(name, np.stack([np.cos(T_) * r2[:, None] * (1 + .015 * noise(P3(np.cos(T_) * 1.5, np.sin(T_) * 1.5, Z_ * 3 + sd))), np.sin(T_) * r2[:, None], Z_], -1).reshape(-1, 3), grid(120, 140, True), mat)
x, y, r = ROCK[0]; ob = [put(woven('great', [(.86, 0), (.98, .10), (1.08, .45), (1.06, .80), (.97, 1.00), (.95, 1.03)], 56, .062, 3), (x, y, -.02), layer='solid'), put(woven('lid', [(1.03, .97), (1.05, 1.05), (.98, 1.11), (.60, 1.25), (.20, 1.33), (.13, 1.36), (.12, 1.44), (.06, 1.49), (.0, 1.50)], 40, .050, 8, (0x7a5c36, 0xb8955c)), (x, y, -.02), (.03, -.04, .4), layer='solid'), put(hoop(1.06, 1.0, .030, 4), (x, y, -.02), (.03, -.04, 0), layer='solid')]
for a in (.5, 2.6): q = tube([(x + math.cos(a + d) * (1.09 + .10 * math.sin((d + .16) / .32 * PI)), y + math.sin(a + d) * (1.09 + .10 * math.sin((d + .16) / .32 * PI)), .62 + .20 * math.sin((d + .16) / .32 * PI)) for d in (-.16, -.08, 0, .08, .16)], [.03] * 5, 40, 10, .1, 3, 1, 0); ob.append(put(mesh('grip', q[0], q[1], wood, q[2]), layer='solid'))
V, F = lathe(x, y, [(.90, -.03), (1.06, .22), (1.11, .55), (1.08, .90), (1.08, 1.06), (.62, 1.26), (.2, 1.34), (.12, 1.46), (.0, 1.5)]); solids.append(('rock0', ob, V, F, False))
x, y, r = ROCK[1]; ob = crate(x - .12, y + .06, 0, 1.72, 1.40, .86, .30, 31, 'solid') + crate(x + .22, y - .02, .87, 1.06, .92, .46, -.22, 37, 'solid'); ob.append(put(fruit('mango', 70, .52, .13, (0x3f5226, 0x6c7434), 5, .8), (x + .22, y - .02, 1.12), (0, 0, 0), (.96, .80, .8), 'solid')); ob.append(put(woven('punnet', [(.24, 0), (.30, .10), (.33, .24), (.31, .25), (.27, .10), (.02, .04)], 26, .04, 12), (x - .66, y - .34, .87), layer='solid')); a_, b_ = boxed(x - .12, y + .06, -.03, 1.80, 1.48, .90, .30), boxed(x + .22, y - .02, .86, 1.12, .98, .62, -.22); T1 = lathe(x - .66, y - .34, [(.26, .86), (.35, 1.12), (.28, 1.13), (.05, .92)], 12); V = np.concatenate([a_[0], b_[0], T1[0]]); solids.append(('rock1', ob, V, np.concatenate([a_[1], b_[1] + 8, T1[1] + 16]), False))
x, y, r = ROCK[2]; ob = [put(jar('great jar', clay, .74, 1.16, 3), (x + .06, y + .05, -.03), (.02, -.03, .4), layer='solid'), put(jar('small jar', clay, .34, .56, 7), (x - .62, y - .36, -.02), (.05, .06, 1.4), layer='solid')]; q = tube([(x + .06 + math.cos(a) * .335, y + .05 + math.sin(a) * .335, .965 + .012 * math.sin(a * 5)) for a in np.linspace(0, 2 * PI, 25)], [.028] * 25, 140, 10, .3, 4, 1, 0); ob.append(put(mesh('rope', q[0], q[1], wood, q[2]), layer='solid')); A_, B_ = jug(x + .06, y + .05, .74, 1.16, 26), jug(x - .62, y - .36, .34, .56, 16); solids.append(('rock2', ob, np.concatenate([A_[0], B_[0]]), np.concatenate([A_[1], B_[1] + len(A_[0])]), False))
x, y, r = ROCK[3]; ob = [put(woven('open', [(.62, 0), (.74, .10), (.86, .40), (.90, .62), (.92, .66), (.88, .66), (.82, .45), (.6, .34)], 50, .056, 21, (0x7f6038, 0xbf9a60)), (x, y, -.02), layer='solid'), put(hoop(.90, .665, .030, 6), (x, y, -.02), layer='solid'), put(fruit('coconut', 60, .70, .165, (0x4a3422, 0x8a6a48), 9), (x, y, .50), layer='solid')]; V, F = lathe(x, y, [(.66, -.03), (.80, .2), (.92, .55), (.95, .70), (.74, .74), (.4, .82), (.0, .86)], 26); solids.append(('rock3', ob, V, F, False))

# ---- the store itself: canes with bunches of bananas hung up to ripen, sacks, jars and baskets round it
def bunch(name, ripe, sd):
    """a whole stem of bananas: hands of fingers one above the other, all bending up"""
    g = np.random.default_rng(sd); parts, cols = [], []; q = tube([(0, 0, .25), (.02, 0, -.3), (.0, .01, -1.02), (.05, 0, -1.25)], [.045, .055, .05, .02], 40, 10, .1, sd, 1, .05); parts.append((q[0], q[1], q[2], 0)); cols.append(np.tile(lin(0x6a6a34), (len(q[0]), 1)))
    for h in range(8):
        z = -.02 - h * .125; R = .13 + .03 * math.sin(h * .5); n = 15 - h // 2
        for i in range(n): a = i / n * 2 * PI + h * .7 + g.uniform(-.08, .08); l = (.34 - .014 * h) * g.uniform(.92, 1.08); u = np.array([math.cos(a), math.sin(a), 0]); p0 = u * .05 + [0, 0, z]; q = tube([p0, p0 + u * R + [0, 0, -.02], p0 + u * (R + l * .30) + [0, 0, l * .28], p0 + u * (R + l * .28) + [0, 0, l * .78]], [.014, .046, .048, .016], 12, 8, 0, 0, 1, 0); parts.append((q[0], q[1], q[2], 0)); t = np.repeat(np.linspace(0, 1, 12), 8); c = mix(lin(0x5f7d2c), lin(0xc79a30), np.clip(ripe + g.uniform(-.2, .2) + .1 * (h < 3) + 0 * t, 0, 1)); cols.append(mix(c, lin(0x2c2416), sstep(.93, 1, t) * .9 + .3 * sstep(.10, .0, t)))
    V, F, _, _ = join(parts); return coloured(name, V, F, np.concatenate(cols), m_col(name, .5, .35))
BU = [bunch(f'bunch{i}', r_, 90 + i) for i, r_ in enumerate((.10, .42, .26))]
for sg, L in ((-1, 'rackA'), (1, 'rackB')):
    xs = (2.35, 6.75); y0 = 8.5; k = 0; cells_[L] = y0 - .7
    for a in xs:
        for d in (-.55, .55): q = tube([(sg * a + .06 * d, y0 + d, float(terr(sg * a, y0 + d)) - .2), (sg * a + .02, y0 + d * .45, 1.25), (sg * a - .02 * sg, y0 - d * .10, 2.62)], [.062, .058, .048], 70, 14, .03, a + d, 1, .04); put(mesh('cane', q[0], q[1], cane, np.stack([np.full(980, .5), np.repeat(np.arange(70) / 70, 14)], -1), {'lv': np.full(980, .5 + .3 * d)}), layer=L)
    q = tube([(sg * (xs[0] - .35), y0, 2.40), (sg * 4.5, y0 - .02, 2.34), (sg * (xs[1] + .35), y0, 2.42)], [.066, .064, .058], 120, 16, .03, 5, 1, .03); put(mesh('beam', q[0], q[1], cane, np.stack([np.full(1920, .5), np.repeat(np.arange(120) / 120, 16)], -1), {'lv': np.full(1920, .6)}), layer=L)
    for i in range(5): put(BU[(i + (sg > 0)) % 3], (sg * (2.95 + i * .80), y0 - .04, 2.12 - .05 * (i % 2)), (0, 0, i * 1.9), rr(.92, 1.06), L)
def leanto(x, y, yaw, L, w=3.2, d=2.0, h=1.9):
    R = lambda p: (x + p[0] * math.cos(yaw) - p[1] * math.sin(yaw), y + p[0] * math.sin(yaw) + p[1] * math.cos(yaw), p[2] + float(terr(x, y))); strip_ = bpy.data.materials.get('thatch') or m_leaf('thatch', 0x6b5c3c, 0x9a8656, 0xb39d6a, .75, .15, .1, 1.)
    for a in (-w / 2, 0, w / 2): q = tube([R((a, -d / 2, -.2)), R((a, -d / 2, h * .6)), R((a + rr(-.05, .05), -d / 2, h + .12))], [.07, .06, .05], 40, 14, .1, a); put(mesh('post', q[0], q[1], wood, q[2]), layer=L); q = tube([R((a, -d / 2 - .25, h + .1)), R((a, 0, h * .62)), R((a, d / 2 + .1, .1))], [.05, .05, .05], 40, 12, .1, a + 3); put(mesh('raft', q[0], q[1], wood, q[2]), layer=L)
    p = []; bk = yaw + PI / 2; sl = -math.atan2(h, d + .2)
    for row in range(13):
        for i in range(80): t = (row + rr(-.25, .25)) / 13; p.append(leaf(R((rr(-w / 2 - .25, w / 2 + .25), -d / 2 - .35 + t * (d + .2), h + .26 - t * h * .93)), bk + rr(-.18, .18), sl + .12 + rr(-.05, .08), rr(.55, .85), rr(.06, .11), strap, rr(.0, .12), rr(-.3, .3), 0, 0, 7, 1))
    put(mesh('thatch', *(lambda q: (q[0], q[1], strip_, q[2], {'lv': q[3]}))(join(p))), layer=L); cells_[L] = y - d / 2 - .3
taken = [(x, y, 1.9) for x, y in NEST] + [(a, b, 1.35) for a, b, _ in SAILS] + [(sg * a, 8.4, 1.) for sg in (-1, 1) for a in (2.4, 3.6, 4.8, 6., 6.9)]
for i, (x, y, yaw) in enumerate([(-14.4, 1.0, PI / 2 + .25), (14.6, .8, -PI / 2 - .2)]): leanto(x, y, PI + yaw, f'hut{i}', 3.4, 2.1, 2.0); taken.append((x, y, 2.3))
def small(kind, x, y, s, sd):
    z = float(terr(x, y)) - .02; L = f'g{sd}'; taken.append((x, y, s)); cells_[L] = y - s * .8
    if kind == 'jar': put(jar(f'jar{sd}', clay, s, s * 1.75, sd), (x, y, z), (rr(-.04, .04), rr(-.04, .04), sd), layer=L)
    if kind == 'basket': put(woven(f'bk{sd}', [(s * .72, 0), (s * .88, s * .2), (s, s * .75), (s * .98, s * .95), (s * .93, s * .96), (s * .85, s * .6), (.05, s * .55)], 38, .055, sd), (x, y, z), (rr(-.05, .05), rr(-.05, .05), sd), layer=L); put(hoop(s * .97, s * .95, .026, sd), (x, y, z), layer=L); put(fruit(f'fr{sd}', 26, s * .72, .13, ((0x44562a, 0x6d7336), (0x4a3422, 0x86664a), (0x5a3626, 0x8c5a3c))[sd % 3], sd), (x, y, z + s * .68), layer=L)
    if kind == 'crate': crate(x, y, z, s * 1.9, s * 1.5, s * 1.1, rr(-.4, .4), 50 + sd, L); put(fruit(f'fr{sd}', 40, s * .72, .13, ((0x44562a, 0x6d7336), (0x5a3626, 0x8c5a3c))[sd % 2], sd), (x, y, z + s * .75), layer=L)
for i, (k, x, y, s) in enumerate([('basket', -12.5, 2.35, .52), ('jar', -12.3, -.9, .40), ('jar', -12.95, -1.45, .30), ('crate', -12.55, .75, .50), ('basket', 12.6, 2.2, .50), ('crate', 12.7, .5, .52), ('jar', 12.4, -1.1, .42), ('basket', 13.0, -1.75, .38), ('basket', -1.75, 8.1, .42), ('jar', 1.8, 8.0, .34), ('jar', -7.35, 7.7, .32), ('basket', 7.4, 7.75, .40), ('jar', -5.9, -7.45, .36), ('jar', -5.15, -7.8, .25), ('jar', 6.0, -7.6, .34)]): small(k, x, y, s, i)
for i, (x, y, r) in enumerate([(-15.4, 6.6, 1.1), (15.6, 6.0, 1.1), (-15.6, -3.6, .8), (15.4, -3.8, .8), (-9.6, 10.4, .8), (10.4, 10.2, .9), (-2.9, -8.0, .3), (2.2, -8.1, .32)]): put(boulder(f'b{i}', rock, 340 + i, (r, r * rr(.75, .95), r * rr(.6, .8)), 11, .075, 6), (x, y, float(terr(x, y)) + r * .2), (rr(-.2, .2), rr(-.2, .2), rr(0, 6)), layer='low' if r < .55 else f'rk{i}'); taken.append((x, y, r)); cells_.update({f'rk{i}': y - r * .7} if r >= .55 else {})
trunk(bark, terr, -17.4, 10.4, .8, 3, 'treeL', 10); trunk(bark, terr, 17.8, 9.6, .8, 4, 'treeR', 14, 7, (.5, .4)); cells_.update(treeL=9.4, treeR=8.6); taken += [(-17.4, 10.4, 1.8), (17.8, 9.6, 1.8)]

# ---- banana plants and undergrowth
wild = Wild(G, terr, lambda x, y: float(out_(x, y)), taken); wild.cells = cells_; wild.k = 1.25; rim = lambda x, y: float(np.exp(-((out_(x, y) - 1.4) / .9) ** 2)); BOX = (-23, -10, 23, 18)
wild.sow('banana', 12, (-23, -9, -14.6, 14), (.9, 1.35), 1., keep=True); wild.sow('banana', 12, (14.6, -9, 23, 14), (.9, 1.35), 1., keep=True); wild.sow('banana', 20, (-14, 9.6, 14, 17), (1., 1.45), .9, keep=True); wild.sow('palm', 10, (-16, 9.6, 16, 17), (.9, 1.3), .7, None, True)
for k, n, sc, r in [('taro', 20, (.6, 1.0), .5), ('fern', 50, (.5, 1.0), .4), ('broad', 22, (.6, 1.1), .4)]: wild.sow(k, n, BOX, sc, r, rim, True)
wild.sow('bush', 50, BOX, (.9, 1.7), .5, lambda x, y: float(sstep(3, 5.5, out_(x, y)))); wild.sow('grass', 230, BOX, (.5, 1.2), .0, rim); wild.sow('tall', 34, BOX, (.6, 1.), .2, rim); wild.sow('cover', 260, BOX, (.8, 1.5), .5); wild.sow('clover', 260, BOX, (.7, 1.3), .05, rim); wild.sow('dead', 90, BOX, (.8, 1.2), .2); wild.sow('few', 60, BOX, (.8, 1.2), .0, rim)
for i in range(90):
    x, y = rr(-HX, HX), rr(-HY, HY); o = max(abs(x) - HX, abs(y) - HY)
    if rng.random() > float(sstep(-1.8, 0, o)) or hollow(x, y) < 1.8 or min(math.hypot(x - a, y - b) - r for a, b, r in ROCK) < .3: continue
    put(G[['few', 'grass', 'clover'][i % 3]][i % 3], (x, y, .02), (0, 0, x), rr(.35, .7), 'floor')
sh = Shade(SUN)
for x, y, k in [(-12.5, 5.4, 1.2), (-13.5, 1.5, 1.3), (-12.8, -6.4, 1.1), (12.8, 6.6, 1.2), (13.6, -2.6, 1.1), (-6.2, 9.4, 1.2), (6.4, 9.6, 1.2), (.6, 10.4, 1.3), (-4.4, -8.4, 1.), (4.6, -8.5, 1.), (11.8, -8.2, 1.1), (-9.7, 8.9, 1.), (9.9, 8.9, 1.)]: sh.at(x, y, k)

sun(SUN, 0xffd9a0, 4.6, 2.2, (0x9db4c4, .8), 0x5a4a30); K_ = dict(draft=.5, final=1.).get(MODE, 1.)
if MODE == 'cloth': import arena_props; arena_props.cloths(NEST, sail, SAIL, int(sys.argv[2]) if len(sys.argv) > 2 else 64); sys.exit()
st = Stage('store', lambda x, y: np.where(np.maximum(np.abs(x) - HX, np.abs(y) - HY) < .05, -.03, terr(x, y)), None, 1.1, (6, 6) if MODE == 'draft' else (22, 22), K_); print('scene ready', len(bpy.context.scene.objects), flush=True)
if MODE == 'preview': st.beauty(os.path.join(TMP, 'store_preview.jpg'), 12, .4)
else:
    a = st.top(22, 13, 0, 0, 2048, lambda o: o.get('L') == 'floor', 'floor'); im = Image.fromarray(grade(a, st.exp)); im.save(os.path.join(st.dir, 'floor.png')); t = st.g.mat(st.g.tex(im, 'WEBP', 86), 'floor'); st.g.add('floor', [(-HX, -HY, 0), (HX, -HY, 0), (HX, HY, 0), (-HX, HY, 0)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], t)
    st.ground(.33, (-28, 28), (-12, 26), (-HX + .35, HX - .35, -HY + .35, HY - .35)); st.cards(cells_, solids=solids); st.save()
    json.dump(dict(rocks=[dict(name=f'rock{i}', x=x, z=-y, r=r) for i, (x, y, r) in enumerate(ROCK)], nests=[dict(name=f'nest{i}', x=x, z=-y, r=1.3) for i, (x, y) in enumerate(NEST)], bushes=[]), open(os.path.join(OUT, 'store.json'), 'w'), indent=1)
