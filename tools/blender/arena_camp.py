# The camp: a clearing of trodden earth with five stone-edged hollows and four things to hide behind.   python arena_camp.py [preview|draft|final]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'
import arena_kit as AK; AK.RICH, AK.GLOW = 1.04, True
begin(); seed(37); SUN = unit([-.66, .40, .64]); HX, HY = 11., 6.5
NEST = [(-9, 4.6), (9, 4.6), (-9, -4.4), (9, -4.4), (0, 5.2)]; ROCK = [(-4.7, .7, 1.1), (4.8, .5, 1.2), (-2.1, -2.7, .85), (2.9, -3.1, .9)]; LW, LH, LY = 36., 27., 2.5
def out_(x, y): return np.maximum(np.abs(x) - HX, np.abs(y) - HY) - .25 + .45 * noise(P3(x, y) * .5 + 3)
def hollow(x, y): return np.min([np.hypot(np.asarray(x, float) - a, np.asarray(y, float) - b) for a, b in NEST], 0)
def terr(x, y): x, y = np.asarray(x, float), np.asarray(y, float); o = np.maximum(np.abs(x) - HX, np.abs(y) - HY); return (.10 * fbm(P3(x, y) * .6, 4) + .35 * sstep(1, 6, o) + .5 * sstep(4, 12, y - 5)) * sstep(.1, 2, o) + .5 * sstep(4, 9, o) * (np.abs(x) > 11)

# ---- trodden earth
def ground(px):
    W, H = px, round(px * LH / LW); X, Y = np.meshgrid((np.arange(W) + .5) / W * LW - LW / 2, (np.arange(H) + .5) / H * LH - LH / 2 + LY); q = P3(X, Y); mid = fbm(q * 1.6 + 21, 5); o = np.maximum(np.abs(X) - HX, np.abs(Y) - HY); nd = hollow(X, Y)
    path = np.min([np.abs((X - a) * math.sin(t) - (Y - b) * math.cos(t)) + .7 * noise(q * .35 + i * 9) for i, (a, b, t) in enumerate([(0, 0, .46), (0, 0, -.46), (0, 1, PI / 2), (0, 4.6, 0), (0, -4.6, 0)])], 0); tread = np.clip(1 - sstep(.2, 2.6, path + .8 * mid), 0, 1) * sstep(1.2, -.6, o); tread = np.maximum(tread, .8 * sstep(2.4, 1.2, nd))
    ht, col, moss = soil(q, o * .8 + .9 + .5 * fbm(q * .45 + 50, 3), tread, nd, 0x4a4433, 0x8b7d63, .06)
    return X, Y, ht[::-1], np.clip(col * .92, 0, 1)[::-1], moss[::-1]
X, Y, ht, col, moss = ground(3072 if MODE == 'final' else 2304); nx, ny = (1300, 975) if MODE == 'final' else (900, 675); GX, GY = np.meshgrid(np.linspace(-LW / 2, LW / 2, nx), np.linspace(-LH / 2, LH / 2, ny) + LY); hz = np.asarray(Image.fromarray(ht.astype(np.float32)).resize((nx, ny), Image.BOX))[::-1]
put(mesh('earth', P3(GX, GY, terr(GX, GY) + hz).reshape(-1, 3), grid(nx, ny), m_painted('trod', col, ht, moss, .014, .92), np.stack([GX / LW + .5, (GY - LY) / LH + .5], -1).reshape(-1, 2)), layer='floor')
rock = m_stone('rock', 0x4a463d, 0x857e70, .66); ring = m_stone('ringstone', 0x6a665d, 0xa39d90, .12, scale=1.6); bark = m_bark('bark', moss=.55); wood = m_bark('wood', 0x3c2f20, 0x8a7252, 0.); M = greens(rich=True); G = garden(M); dead = M['dead']; solids = []; cells = {}

# ---- hollows, each with its ring of stones
for n, (x, y) in enumerate(NEST):
    ob = []; m = 17; a = 0.
    e = np.sort((np.arange(m) + rng.uniform(-.2, .2, m)) / m) * 2 * PI
    for i in range(m): l = (e[(i + 1) % m] - e[i]) % (2 * PI) * 1.3; a = e[i] + l / 2.6; ob.append(put(boulder(f'n{n}_{i}', ring, 300 + n * 40 + i, (l * .53, rr(.17, .23), rr(.13, .2)), 8, .045, 5), (x + math.cos(a) * 1.3, y + math.sin(a) * 1.3, .04), (rr(-.12, .12), rr(-.12, .12), a + PI / 2), layer='nest'))
    for i in range(3): ob.append(put(litter(f'nl{n}{i}', dead, 34, .75, .12), (x + rr(-.15, .15), y + rr(-.15, .15), -.13), (0, 0, i), layer='floor'))
    th, rad = np.meshgrid(np.linspace(0, 2 * PI, 65), [1.0, 1.1, 1.22, 1.34, 1.46, 1.62]); z = np.broadcast_to(np.array([.03, .13, .2, .2, .13, .02])[:, None], th.shape); solids.append((f'nest{n}', [o for o in ob if o['L'] == 'nest'], P3(x + np.cos(th) * rad, y + np.sin(th) * rad, z).reshape(-1, 3), grid(65, 6), True))

# ---- two boulders, a stump, a fallen trunk's root plate
def solid(name, me, at, rot, more=()):
    o = put(me, at, rot, layer='solid'); return o
def shape(ob, thin):
    bpy.context.view_layer.update(); V = np.empty(len(ob.data.vertices) * 3, np.float32); ob.data.vertices.foreach_get('co', V); return V
def twin(sd, size, chops, rough, at, rot, sub=4):
    """the same boulder again with fewer points, for the game"""
    import mathutils; me = boulder(f'tw{sd}', None, sd, size, chops, rough, sub); m = mathutils.Matrix.Translation(at) @ mathutils.Euler(rot).to_matrix().to_4x4(); V = np.array([m @ v.co for v in me.vertices]); F = np.array([p.vertices[:] for p in me.polygons]); keep = V[F][:, :, 2].max(1) > -.03; return V, F[keep]
for i in (0, 1):
    x, y, r = ROCK[i]; size = (r * 1.12, r * 1.0, r * [.95, .8][i]); at = (x, y, r * .28); rot = (.08, -.06, [.7, 2.2][i]); ob = [solid(f'rock{i}', boulder(f'rock{i}', rock, [812, 829][i], size, 13, .085, 7), at, rot)]; V, F = twin([812, 829][i], size, 13, .085, at, rot)
    for j in range(7): a = rr(0, 6.28); put(boulder(f'rk{i}{j}', rock, 840 + j + i * 9, (rr(.1, .24),) * 2 + (rr(.08, .16),), 8, .06, 5), (x + math.cos(a) * r * 1.12, y + math.sin(a) * r * 1.08, .02), (0, 0, a), layer='floor')
    solids.append((f'rock{i}', ob, V, F, False))
def stump(name, mat, R, H, sd, m=360, n=260):
    T_, S_ = np.meshgrid(np.arange(m) / m * 2 * PI, np.linspace(0, 1.3, n)); x, y = np.cos(T_), np.sin(T_); s1 = np.minimum(S_, 1); inn = np.clip((S_ - 1) / .3, 0, 1); foot = np.exp(-s1 * H / .3); q = np.stack([x * 1.7, y * 1.7, s1 * H * .5 + sd], -1); r = R * (.8 + .5 * foot * (.55 + .45 * np.cos(T_ * 7 + 1.5 * noise(P3(x, y, sd)))) ** 1.2) * (1 + .1 * ridged(q * 1.3, 4) * (1 - inn)); top = H * (1 + .16 * noise(P3(x * 1.5, y * 1.5, sd + 4)) + .03 * noise(P3(x * 6, y * 6, sd + 4)) * (1 - inn)); z = s1 * top - inn ** .6 * H * .07 * (1 + .6 * noise(P3(x * (1 - inn) * 3, y * (1 - inn) * 3, sd))) ; r = r * np.where(S_ > 1, 1 - inn * .999, 1); r = np.where((S_ > 1) & (inn < .25), r, r); return np.stack([x * r, y * r, z], -1), np.stack([T_ / (2 * PI) * 9, s1 * H + inn], -1)
grain = (lambda s: (lambda uv, co: s.done(s.pbr(s.mix(s.map(s.noise(co, 1.6, 5), .5, .66, 0, .8), s.mix(s.math('ADD', s.math('MULTIPLY', s.math('SINE', s.math('ADD', s.math('MULTIPLY', uv, 60.), s.math('MULTIPLY', s.noise(co, 2.5, 4), 14.))), .3), .5), srgb(0x5f5038), srgb(0x9a8662)), srgb(0x49592a)), .85, s.bump(s.noise(co, 30, 4), .02, .6))))(s.n('ShaderNodeSeparateXYZ', Vector=s.n('ShaderNodeUVMap').outputs[0]).outputs[1], s.n('ShaderNodeNewGeometry').outputs['Position']))(Mat('grain'))
def cutme(me): me.polygons.foreach_set('material_index', (np.arange(len(me.polygons)) // 360 >= 201).astype(np.int32)); return me
for i, (H, sd) in ((2, (.62, 3)), (3, (.74, 11))):
    x, y, r = ROCK[i]; P, uv = stump(f's{i}', bark, r * .92, H, sd); ob = [solid(f'rock{i}', cutme(mesh(f'rock{i}', P.reshape(-1, 3), grid(360, 260, True), [bark, grain], uv.reshape(-1, 2))), (x, y, -.04), (0, 0, 0))]; Q = P[::8][:, ::6]; Q = np.concatenate([Q, P[-1:, ::6]]); V = Q.reshape(-1, 3) + [x, y, -.04]; solids.append((f'rock{i}', ob, V, grid(Q.shape[1], Q.shape[0], True), False))
    for j in range(4): a = j * 1.6 + i; bark_root(bark, lambda u, v: 0., [(x + math.cos(a) * r * .8, y + math.sin(a) * r * .8, .06), (x + math.cos(a + .1) * r * 1.15, y + math.sin(a + .1) * r * 1.15, .02), (x + math.cos(a + .25) * r * 1.6, y + math.sin(a + .25) * r * 1.6, -.05)], .11, .03, 60 + j + i * 5, 'floor', 50, 14)

# ---- pennants of plain linen behind the hollows; the game gives them their colour
linen = (lambda s: s.done((lambda uv: s.n('ShaderNodeMixShader', i0=.25, i1=s.pbr(s.mix(s.map(s.noise(uv, 40, 4), .3, .7, .0, .16), srgb(0xd8d2c6), srgb(0x9c9484)), .9, s.bump(s.noise(uv, 90, 3), .006, .6), .1), i2=s.n('ShaderNodeBsdfTranslucent', Color=srgb(0xd8d2c6)).outputs[0]).outputs[0])(s.n('ShaderNodeNewGeometry').outputs['Position'])))(Mat('linen')); bamboo = m_leaf('bamboo', 0x8a7446, 0x9c8652, 0x9c8652, .4, 0, .3, side=3)
for n, (x, y) in enumerate(NEST):
    sx = 1 if x > 0 else -1; px, py = (x + sx * 1.62, y + .7) if x else (x + 1.75, y + 1.1); q = tube([(px, py, -.2), (px + .02 * sx, py, 1.4), (px + .07 * sx, py + .03, 2.85)], [.045, .042, .034], 80, 12, .02, n, 1, .03); V = q[0].reshape(80, 12, 3); kn = np.arange(80) % 14 == 0; c0 = V.mean(1, keepdims=True); V = c0 + (V - c0) * (1 + .28 * kn)[:, None, None]; put(mesh(f'pole{n}', V.reshape(-1, 3), q[1], bamboo, np.stack([np.full(960, .5), np.repeat(np.arange(80) / 80, 12)], -1), {'lv': np.full(960, rng.random())}), layer=f'pole{n}'); cells[f'pole{n}'] = py - .06
    q = tube([(px + .1 * sx, py, 2.7), (px - .45 * sx, py - .05, 2.74), (px - 1.0 * sx, py - .1, 2.7)], [.028, .026, .022], 30, 10, .02, n, 1, .02); put(mesh(f'arm{n}', q[0], q[1], bamboo, np.stack([np.full(300, .5), np.full(300, .5)], -1), {'lv': np.full(300, .4)}), layer=f'pole{n}')
    U, W = np.meshgrid(np.linspace(0, 1, 90), np.linspace(0, 1, 120)); drop = 1.35 + .05 * np.sin(U * 5 + n) - .26 * np.abs(U - .5) ** 1.2 * 2 + .012 * noise(P3(U * 60, U * 0, n)); fold = .055 * np.sin(U * 13 + W * 1.5 + n) * (.25 + W) + .05 * noise(P3(U * 3, W * 2, n * 7)); put(mesh(f'cloth{n}', np.stack([px - sx * (.1 + U * .86) + .02 * np.sin(W * 4), py - .08 - .05 * U + fold, 2.7 - W * drop], -1).reshape(-1, 3), grid(90, 120), linen), layer=f'banner{n}'); cells[f'banner{n}'] = py - .16

# ---- the camp at the edge of the wood: lean-tos, a cold fire, baskets and jars
taken = [(x, y, 1.9) for x, y in NEST]; strip_ = m_leaf('thatch', 0x544a34, 0x7d6d4c, 0x94855e, .75, .15, .1, 1.)
def leanto(x, y, yaw, L, w=3.2, d=2.0, h=1.9):
    ob = []; R = lambda p: (x + p[0] * math.cos(yaw) - p[1] * math.sin(yaw), y + p[0] * math.sin(yaw) + p[1] * math.cos(yaw), p[2] + float(terr(x, y)))
    for a in (-w / 2, 0, w / 2): q = tube([R((a, -d / 2, -.2)), R((a, -d / 2, h * .6)), R((a + rr(-.05, .05), -d / 2, h + .12))], [.07, .06, .05], 40, 14, .1, a); put(mesh('post', q[0], q[1], wood, q[2]), layer=L); q = tube([R((a, -d / 2 - .25, h + .1)), R((a, 0, h * .62)), R((a, d / 2 + .1, .1))], [.05, .05, .05], 40, 12, .1, a + 3); put(mesh('raft', q[0], q[1], wood, q[2]), layer=L)
    q = tube([R((-w / 2 - .3, -d / 2, h)), R((0, -d / 2, h + .03)), R((w / 2 + .3, -d / 2, h))], [.06, .06, .05], 40, 14, .1, 9); put(mesh('beam', q[0], q[1], wood, q[2]), layer=L); p = []; dx = np.array([math.cos(yaw), math.sin(yaw)]); bk = yaw + PI / 2; sl = -math.atan2(h, d + .2)
    for row in range(13):
        for i in range(80): t = (row + rr(-.25, .25)) / 13; q0 = R((rr(-w / 2 - .25, w / 2 + .25), -d / 2 - .35 + t * (d + .2), h + .26 - t * h * .93)); p.append(leaf(q0, bk + rr(-.18, .18), sl + .12 + rr(-.05, .08), rr(.55, .85), rr(.06, .11), strap, rr(.0, .12), rr(-.3, .3), 0, 0, 7, 1))
    put(mesh('thatch', *(lambda q: (q[0], q[1], strip_, q[2], {'lv': q[3]}))(join(p))), layer=L); cells[L] = y - d / 2 - .3; taken.append((x, y, 1.9))
leanto(-5.4, 9.9, PI + .18, 'hutA'); leanto(5.6, 10.1, PI - .22, 'hutB', 2.9)
def jar(name, mat, R, H, sd): z = np.linspace(0, 1, 60); r = R * (.5 + .55 * np.sin(PI * np.clip(z, 0, .82) ** .8 / .86) ** .9 - .1 * sstep(.75, .85, z) + .14 * sstep(.86, 1, z)); z2 = np.concatenate([z, 1 - .5 * np.linspace(0, 1, 20)]); r2 = np.concatenate([r, r[-1] * np.linspace(.88, .7, 20)]); th = np.arange(72) / 72 * 2 * PI; T_, Z_ = np.meshgrid(th, z2 * H); R2 = r2[:, None] * (1 + .02 * noise(P3(np.cos(T_) * 1.5, np.sin(T_) * 1.5, Z_ * 3 + sd))); return mesh(name, np.stack([np.cos(T_) * R2, np.sin(T_) * R2, Z_], -1).reshape(-1, 3), grid(72, 80, True), mat)
clay = m_stone('clay', 0x6a4632, 0x95694c, .1, scale=1.5)
for i, (x, y, r) in enumerate([(-7.6, 8.7, .3), (-7.1, 9.1, .24), (-3.4, 8.9, .27), (7.5, 9.1, .3), (3.7, 9.3, .26), (4.2, 8.8, .2)]): put(jar(f'jar{i}', clay, r, r * 2.1, i), (x, y, float(terr(x, y)) - .02), (rr(-.05, .05), rr(-.05, .05), i), layer='low'); taken.append((x, y, .3))
for i in range(9): a = i / 9 * 2 * PI; put(boulder(f'fire{i}', rock, 900 + i, (.2, .16, .13), 8, .06, 5), (-.4 + math.cos(a) * .62, 9.3 + math.sin(a) * .56, float(terr(0, 9.3)) + .02), (0, 0, a), layer='low')
for i in range(6): a = i * 1.05; q = tube([(-.4 + math.cos(a) * .5, 9.3 + math.sin(a) * .5, float(terr(0, 9.3)) + .08), (-.4 + math.cos(a) * .2, 9.3 + math.sin(a) * .2, float(terr(0, 9.3)) + .17), (-.4 - math.cos(a) * .1, 9.3 - math.sin(a) * .1, float(terr(0, 9.3)) + .26)], [.05, .05, .035], 30, 12, .2, i); put(mesh('log', q[0], q[1], wood, q[2]), layer='low')
for i, (x, y, yaw) in enumerate([(-2.1, 9.5, 1.9), (1.5, 9.6, 1.2)]): c, s = math.cos(yaw), math.sin(yaw); z = float(terr(x, y)) + .2; q = tube([(x - c * .9, y - s * .9, z), (x, y, z + .02), (x + c * .9, y + s * .9, z)], [.24, .22, .23], 90, 40, .12, i + 40); V = q[0].reshape(90, 40, 3); put(mesh('seat', np.concatenate([q[0], V[:1].mean(1), V[-1:].mean(1)]), [q[1], np.array([[3600, (j + 1) % 40, j] for j in range(40)] + [[3601, 3560 + j, 3560 + (j + 1) % 40] for j in range(40)])], bark, np.concatenate([q[2], [[0, 0], [0, 0]]])), layer='low'); taken.append((x, y, 1.))
B_ = [(-13.2, 1.6, .9), (-14.4, 2.8, 1.3), (13.4, .6, 1.0), (14.6, -.8, 1.3), (-12.6, -6.4, .5), (12.8, -1.8, .45), (-12.4, .4, .4), (10.8, 8.6, .8), (11.8, 9.4, 1.1), (-11.4, 8.7, .7), (12.4, 3.0, .35), (-3.2, -7.9, .35), (5.6, -7.7, .3)]
for i, (x, y, r) in enumerate(B_): put(boulder(f'b{i}', rock, 140 + i, (r, r * rr(.75, .95), r * rr(.6, .8)), 11, .075, 6), (x, y, float(terr(x, y)) + r * .2), (rr(-.2, .2), rr(-.2, .2), rr(0, 6)), layer='low' if r < .55 else f'rk{i}'); taken.append((x, y, r)); cells.update({f'rk{i}': y - r * .7} if r >= .55 else {})
trunk(bark, terr, -15.2, 12.6, 1.05, 3, 'treeL', 9); trunk(bark, terr, 16.6, 8.6, .95, 4, 'treeR', 14, 7, (.5, .4)); cells.update(treeL=11.4, treeR=7.4); taken += [(-15.2, 12.6, 2.1), (16.6, 8.6, 1.9)]
for i, (p, a, b) in enumerate([([(-14.6, 11.6, None), (-12.8, 9.8, None), (-11.0, 7.9, None), (-8.6, 7.3, None), (-6.8, 7.5, -.1)], .26, .04), ([(16.0, 7.6, None), (14.6, 6.4, None), (13.0, 6.6, None), (11.6, 7.2, None), (10.4, 7.6, -.1)], .24, .04), ([(16.4, 7.2, None), (15.2, 4.2, None), (13.4, 2.2, None), (12.4, 1.4, None)], .22, .04), ([(-15.6, 11.4, None), (-15.2, 7.6, None), (-13.4, 5.2, None), (-12.2, 3.0, None), (-12.0, 1.6, -.05)], .22, .04)]): bark_root(bark, terr, p, a * 1.55, b * 1.6, 20 + i)
wild = Wild(G, terr, lambda x, y: float(out_(x, y)), taken); wild.cells = cells; wild.k = 1.28; rim = lambda x, y: float(np.exp(-((out_(x, y) - 1.1) / .9) ** 2)); BOX = (-21, -10, 21, 17)
wild.sow('banana', 9, (-21, -9, -14.4, 14), (.85, 1.2), 1., keep=True); wild.sow('banana', 9, (14.4, -9, 21, 14), (.85, 1.2), 1., keep=True); wild.sow('banana', 7, (-12, 11.5, 12, 16), (.9, 1.2), 1., keep=True)
for k, n, sc, r in [('taro', 30, (.75, 1.2), .5), ('split', 14, (.8, 1.15), .6), ('fern', 72, (.55, 1.2), .4), ('palm', 9, (.9, 1.3), .7), ('broad', 18, (.6, 1.1), .4)]: wild.sow(k, n, BOX, sc, r, rim, True)
wild.sow('bush', 56, BOX, (.9, 1.8), .5, lambda x, y: float(sstep(2.6, 5, out_(x, y)))); wild.sow('grass', 150, BOX, (.5, 1.1), .0, rim); wild.sow('tall', 20, BOX, (.7, 1.1), .2, rim); wild.sow('cover', 420, BOX, (.8, 1.5), .35); wild.sow('clover', 240, BOX, (.7, 1.3), .05, rim); wild.sow('dead', 120, BOX, (.8, 1.2), .2); wild.sow('few', 90, BOX, (.8, 1.2), .0, rim)
for i in range(120): # sparse growth and dead leaves at the edge of the clearing itself
    x, y = rr(-HX, HX), rr(-HY, HY); o = max(abs(x) - HX, abs(y) - HY)
    if rng.random() > float(sstep(-2.4, 0, o)) or hollow(x, y) < 1.7 or min(math.hypot(x - a, y - b) - r for a, b, r in ROCK) < .3: continue
    put(G[['few', 'few', 'clover'][i % 3]][i % 3], (x, y, .02), (0, 0, x), rr(.4, .8), 'floor')
for x, y, r in ROCK:
    for i in range(7): a = rr(0, 6.28); put(G['clover' if i % 2 else 'grass'][i % 3], (x + math.cos(a) * r * 1.05, y + math.sin(a) * r * 1.05, 0), (0, 0, a), rr(.25, .42), 'floor')
# dusk: a pool of warm light over the clearing, blue-green darkness round it, lanterns at its rim
gl = m_glow('paper', 0xffb35c, 9.)
for i, (x, y, side) in enumerate([(-12.0, 1.9, 1), (12.1, 2.3, -1), (-5.9, 7.5, 1), (4.9, 7.5, -1), (-11.9, -6.7, 1), (12.0, -6.6, -1)]): lantern(wild, x, y, 2.5, bamboo, wood, gl, i, .7, side)
lamp((-4.6, 4.4, 12.5), 15000, 0xffe2b8, 1.1, (.2, -.5, 0), 96, 1.)
sun(SUN, 0x86b4c4, .55, 3., (0x3b6462, .62), 0x18221a); st = Stage('camp', lambda x, y: np.where(np.maximum(np.abs(x) - HX, np.abs(y) - HY) < .05, -.03, terr(x, y)), lambda uv: dusk(uv[..., 0], uv[..., 1]), 1.1, (12, 12) if MODE == 'draft' else (22, 22), .75 if MODE == 'draft' else 1.); print('scene ready', len(bpy.context.scene.objects), flush=True)
if MODE == 'preview': st.beauty(os.path.join(TMP, 'camp_preview.jpg'), 20, .5)
else:
    a = st.top(22, 13, 0, 0, 2048, lambda o: o.get('L') == 'floor', 'floor'); im = Image.fromarray(grade(a, st.exp)); im.save(os.path.join(st.dir, 'floor.png')); t = st.g.mat(st.g.tex(im, 'WEBP', 86), 'floor'); st.g.add('floor', [(-HX, -HY, 0), (HX, -HY, 0), (HX, HY, 0), (-HX, HY, 0)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], t)
    st.ground(.3, hole=(-HX + .35, HX - .35, -HY + .35, HY - .35)); st.cards(cells, own=[f'banner{i}' for i in range(5)], solids=solids); st.save(); st.gimg.save(os.path.join(st.dir, 'ground.jpg')); st.atlas.save(os.path.join(st.dir, 'atlas.png'))
    json.dump(dict(rocks=[dict(name=f'rock{i}', x=x, z=-y, r=r) for i, (x, y, r) in enumerate(ROCK)], nests=[dict(name=f'nest{i}', x=x, z=-y, r=1.3) for i, (x, y) in enumerate(NEST)], bushes=[]), open(os.path.join(OUT, 'camp.json'), 'w'), indent=1)
