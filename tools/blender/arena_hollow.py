# The hollow tree: the hornets' own clearing at blue dusk. Paper nests glow in an old hollow tree at the back, its roots run round the clearing.   python arena_hollow.py [preview|draft|final]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'; FINE = MODE == 'final'
import arena_kit as AK; AK.RICH, AK.GLOW = 1.04, True; view_from((0, -20, 16), (0, 1, 1.3), 35., 1.3)
from arena_props import coloured, mix, lin, cells
from arena_light import NESTS
begin(); seed(53); SUN = unit([-.38, .50, .78]); HX, HY = 11., 6.5; TX, TY = -1.1, 11.9; TK = 1.5
ROCK = [(-4.7, .7, 1.1), (4.8, .5, 1.2), (-2.1, -2.7, .85), (2.9, -3.1, .9)]; LW, LH, LY = 36., 27., 2.5
def out_(x, y): return np.maximum(np.abs(x) - HX, np.abs(y) - HY) - .25 + .45 * noise(P3(x, y) * .5 + 3)
def terr(x, y):
    """level where one plays; behind the tree and at both sides the ground climbs into the wood"""
    x, y = np.asarray(x, float), np.asarray(y, float); o = np.maximum(np.abs(x) - HX, np.abs(y) - HY); return (.10 * fbm(P3(x, y) * .6, 4) + .30 * sstep(1, 6, o)) * sstep(.1, 2, o) + 1.5 * sstep(12.2, 19, np.abs(x)) * sstep(-9, 2, y) + 5.4 * sstep(11.2 - 2.2 * sstep(4, 12, np.abs(x - TX)), 19.5, y) + .5 * fbm(P3(x, y) * .3 + 9, 3) * sstep(10, 14, y)

# ---- damp dark earth, soft moss toward the edge
def ground(px):
    W, H = px, round(px * LH / LW); X, Y = np.meshgrid((np.arange(W) + .5) / W * LW - LW / 2, (np.arange(H) + .5) / H * LH - LH / 2 + LY); q = P3(X, Y); mid = fbm(q * 1.4 + 5, 5); o = np.maximum(np.abs(X) - HX, np.abs(Y) - HY)
    path = np.min([np.abs((X - a) * math.sin(t) - (Y - b) * math.cos(t)) + .8 * noise(q * .3 + i * 9) for i, (a, b, t) in enumerate([(0, 0, .3), (0, 0, -.62), (0, 2.6, .05), (0, -3.6, -.04), (-6.5, 0, 1.4), (6.5, 0, 1.75)])], 0); tread = np.clip(1 - .7 * sstep(.2, 2.8, path + .8 * mid), 0, 1) * sstep(1.0, -.9, o); tread = np.maximum(tread, np.exp(-(((X - TX - .1) / 1.9) ** 2 + ((Y - 8.6) / 3.4) ** 2) ** 2) * (.9 + .3 * mid)).clip(0, 1)
    ht, col, moss = soil(q, o * .8 + .95 + .55 * fbm(q * .45 + 50, 3), tread, None, 0x413c37, 0x7d766c, .10); return ht[::-1], np.clip(col * .92, 0, 1)[::-1], moss[::-1]
ht, col, moss = ground(3072 if FINE else 1800); nx, ny = (1300, 975) if FINE else (800, 600); GX, GY = np.meshgrid(np.linspace(-LW / 2, LW / 2, nx), np.linspace(-LH / 2, LH / 2, ny) + LY); hz = np.asarray(Image.fromarray(ht.astype(np.float32)).resize((nx, ny), Image.BOX))[::-1]
put(mesh('earth', P3(GX, GY, terr(GX, GY) + hz).reshape(-1, 3), grid(nx, ny), m_painted('loam', col, ht, moss, .014, .92), np.stack([GX / LW + .5, (GY - LY) / LH + .5], -1).reshape(-1, 2)), layer='floor')
bank = m_earth('bank', 0x4d4236, 0x231c15, .8); land(lambda x, y: np.where((y > 14) | (np.abs(x) > 17), terr(x, y) - .03, -4), bank, lambda x, y: 0 * x + .5, (-40, 40), (-14, 48), (900, 700), .06)
rock = m_stone('rock', 0x43423e, 0x817d74, .85); bark = m_bark('bark', 0x2a231d, 0x786c5c, .75); wood = m_bark('wood', 0x3c2f20, 0x8a7252, 0.); M = greens(rich=True); G = garden(M); dead = M['dead']; solids = []; cells_ = {}

# ---- the hollow tree
def m_col(name, rough=.88, spec=.2): s = Mat(name); return s.done(s.pbr(s.attr('Col').outputs['Color'], rough, None, spec))
def tree():
    m, n = (1100, 820) if FINE else (800, 560); s = np.linspace(-1, 1, m); da = PI * (.50 * s + .50 * s ** 3); t = np.linspace(0, 1, n); A, Z = np.meshgrid(da, -.5 + 9.7 * t ** 1.15); th = A - PI / 2; c, sn = np.cos(th), np.sin(th); q = np.stack([c * 1.9, sn * 1.9, Z], -1); up = np.maximum(Z, 0)
    r = 1.62 + .42 * np.exp(-up / 1.5) + .10 * np.cos(A * 3 + .4) + .16 * fbm(np.stack([c * 1.3, sn * 1.3, Z * .22 + 4], -1), 3) + .30 * sstep(5, 9, Z)
    for a, w, b, h in ((-2.55, .26, 1.7, 1.2), (-1.62, .24, 1.9, 1.25), (-.80, .20, 1.75, 1.35), (.74, .21, 1.9, 1.3), (1.45, .25, 1.7, 1.2), (2.35, .26, 1.8, 1.2)): # buttresses: walls that flow out into the roots
        d = A - a - .10 * np.sin(up * 1.3 + a * 5); r = r + b * np.exp(-(d / (w * (1 + .25 * up))) ** 2) * np.exp(-up / h * 1.15) + .16 * np.exp(-(d / (w * 1.25)) ** 2) * sstep(6, 1, Z)
    r = r - .10 * np.abs(noise(np.stack([c * 3.3, sn * 3.3, Z * .30 + 20], -1))) * sstep(.2, 1.2, Z) # long folds
    # a cleft that opens toward the ground, as in very old trees: ragged sides, leaning, a crack that runs on upward
    u = r * np.sin(A); mid = .16 * Z - .12 + .07 * noise(np.stack([0 * Z, Z * .9, 0 * Z + 3], -1)); side = np.where(u > mid, 11., 27.); rag = .13 * noise(np.stack([0 * Z + side, Z * 1.5, 0 * Z], -1)) + .07 * noise(np.stack([0 * Z + side, Z * 4.3, 0 * Z + 7], -1)) + .03 * noise(np.stack([0 * Z + side, Z * 11., 0 * Z + 2], -1)); front = np.abs(A) < PI / 2
    half = .92 * np.clip(1 - np.maximum(Z, 0) / 3.5, 0, 1) ** .62 * (1 - .20 * np.exp(-np.maximum(Z, 0) / .5)) + .07 * sstep(5.4, 3.0, Z) + rag * sstep(5.2, 3., Z); inn = np.where(front, half - np.abs(u - mid), -3)
    lip = np.exp(-((inn + .10) / .10) ** 2); hole = sstep(.0, .34, inn); k = [3.4, 3.4, .60]; W_ = q + .10 * np.stack([fbm(q * [3, 3, 1.2] + i * 9 + 40, 3) for i in range(3)], -1)
    n1, n2 = np.abs(fbm(W_ * [2.6, 2.6, .46] + 11, 2)), np.abs(fbm(W_ * [5.2, 5.2, .95] + 51, 2)); across = sstep(.10, .0, np.abs(noise(W_ * [2.2, 2.2, 3.6] + 91))) * sstep(-.1, .25, noise(q * [2, 2, 1.4] + 13)); plate = np.clip(np.minimum(sstep(.0, .15, n1), .35 + .65 * sstep(.0, .11, n2)) - .5 * across, 0, 1); fibre, fine = fbm(q * [12, 12, 1.4] + 4, 5), fbm(q * [27, 27, 6.], 4); skin = (1 - .35 * lip) * (1 - hole)
    r = r + skin * (-.085 * (1 - plate) + .022 * fibre + .010 * fine) + .11 * lip * (1 + .3 * fibre); P = np.stack([TX + c * r + .05 * up + .10 * np.sin(up * .7), TY + sn * r + .03 * up, Z], -1); back = TY + .95 + .10 * fibre + .25 * noise(P * [1.3, 1, .5] + 7); P[..., 1] = P[..., 1] * (1 - hole) + back * hole
    P = (P - [TX, TY, 0]) * TK + [TX, TY, 0]; N = unit(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))); N = N * np.where((N[..., 0] * c + N[..., 1] * sn) < 0, -1, 1)[..., None]; hue = noise(q * .9 + 31); C = mix(lin(0x2a221c), lin(0x8a7a68), plate * (.72 + .3 * hue)); C = mix(C, lin(0xb0a290), .45 * sstep(.0, .5, fibre) * plate); C = mix(C, mix(lin(0x5b4632), lin(0xa98d68), sstep(-.4, .4, fibre)), np.clip(lip * .45, 0, .45)); C = mix(C, mix(lin(0x150e09), lin(0x47331f), sstep(-.3, .6, fibre)), hole)
    mo = sstep(.02, .22, .55 * N[..., 2] + .8 * fbm(q * [1.5, 1.5, .8] + 70, 4) + .30 * np.exp(-up / 1.4) + .16 * (1 - plate) - .46) * (1 - hole) * (1 - .6 * lip); tuft = fbm(q * [22, 22, 16.], 3); P = P + N * (mo * (.02 + .02 * tuft))[..., None]; C = mix(C, mix(lin(0x263016), lin(0x68733a), np.clip(.5 + tuft, 0, 1)), mo) * (1 + .22 * fine)[..., None]
    put(coloured('hollow', P.reshape(-1, 3), grid(m, n), np.clip(C, 0, 1).reshape(-1, 3), m_col('old', .9)), layer='treeA'); cells_['treeA'] = TY - 2.4
tree()
def m_paper():
    """grey wasp paper; the light inside comes through where it is thinnest (attribute shine). arena_light.py gives it its colour"""
    s = Mat('paper'); return s.done(s.n('ShaderNodeAddShader', i0=s.pbr(s.attr('Col').outputs['Color'], .9, None, .1), i1=s.n('ShaderNodeEmission', Color=s.attr('shine').outputs['Color'], Strength=1.)))
PAPER = m_paper()
def nest(at, R, H, sd, layer, glow_=1., torn=0.):
    """shells of paper laid over each other from the top, each a little wider than the one above; the way in is low at the front. torn: how much of the lower part is gone"""
    m, n = (300, 300) if FINE else (220, 240); T_, V_ = np.meshgrid(np.linspace(0, 2 * PI, m), np.linspace(.002, .998, n)); c, s = np.cos(T_), np.sin(T_); q = np.stack([c, s, V_ * 2.6 + sd * 3.1], -1); prof = np.sin(PI * V_ ** .82) ** .62 * (1 + .10 * np.sin(PI * V_)); rows = V_ * 5.4 + .30 * np.sin(T_ * 3 + sd) + .55 * noise(q * [1.3, 1.3, 1.1]) + .16 * noise(q * 4); f = rows % 1; k = np.floor(rows); f2 = (rows * 1.0 + .5 + .35 * noise(np.stack([c * 2.1, s * 2.1, k * 7.7 + sd], -1))) % 1
    step_ = (.13 * f ** 1.5 * sstep(1., .94, f)) + .045 * f2 ** 2 * sstep(1., .94, f2); r = R * (prof * (1 + .05 * noise(q * 1.7)) + step_ * prof ** .5) + .004 * fbm(q * 14, 3); Z = -H * V_; door = np.exp(-(((T_ - 1.5 * PI) / .26) ** 2 + ((V_ - .74) / .052) ** 2) ** 2); r = r * (1 - .42 * door)
    tear = sstep(-.03, .03, V_ - (1 - torn) - .10 * noise(np.stack([c * 2.4, s * 2.4, 0 * c + sd], -1)) - .05 * noise(np.stack([c * 9, s * 9, 0 * c + sd], -1))) if torn else 0 * r; r = r * (1 - .97 * tear); Z = Z * (1 - tear) + (-H * (1 - torn) * .75) * tear
    band = .5 + .5 * np.sin(f * 15 + 3 * noise(q * 2.4) + k * 2.1); C = mix(lin(0x8b7a62), lin(0xd4c4a4), band * .75 + .2 * noise(q * 3)); C = mix(C, lin(0x4d3f30), .75 * np.exp(-f / .10)); C = mix(C, lin(0x1d140c), np.clip(door * 1.1 + tear, 0, 1)); E = (.05 + .95 * f ** 1.9 * (.55 + .45 * band)) * (.40 + .85 * V_) + 2.2 * door + 1.3 * tear * (torn > 0); E = E * glow_
    P = np.stack([c * r, s * r, Z], -1).reshape(-1, 3) + at; me = coloured('nest', P, grid(m, n), np.clip(C, 0, 1).reshape(-1, 3), PAPER); a = me.attributes.new('shine', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.clip(E, 0, 4).astype(np.float32).ravel()); o = put(me, layer=layer); o.visible_shadow = False; return o
for i, (x, y, z, R, H, g, torn, L, y_) in enumerate(NESTS): nest((x, y, z), R, H, i, L, g, torn); cells_.setdefault(L, y_); lamp((x + .05, y - R - .25, z - H * (1.12 if L == 'nestA' else .62)), (120 if L == 'nestA' else 250) * g * min(R, .6) * 2, 0xffffff, .22)
lamp((TX + .2, TY - 4.1, 1.15), 170, 0xffffff, .4)
def limb(pts, rad, sd, L, n=220, m=46): q = tube(pts, rad, n, m, .13, sd, 1, .14); return put(mesh('limb', q[0], q[1], bark, q[2]), layer=L)
limb([(TX + 1.5, TY - 1.2, 4.0), (TX + 3.0, TY - 2.4, 4.85), (TX + 4.8, TY - 2.9, 5.05), (TX + 6.7, TY - 2.9, 4.75), (TX + 8.5, TY - 2.6, 5.05), (TX + 10., TY - 2.2, 4.9)], [.85, .55, .40, .28, .17, .06], 71, 'limb'); limb([(TX + 5.8, TY - 2.9, 4.9), (TX + 6.8, TY - 3.5, 4.5), (TX + 8.0, TY - 3.8, 4.7)], [.19, .13, .04], 72, 'limb', 90, 24); cells_['limb'] = TY - 3.3
limb([(TX - 1.7, TY - .8, 4.6), (TX - 3.8, TY - 1.9, 5.5), (TX - 6.2, TY - 2.2, 5.7), (TX - 8.4, TY - 1.7, 6.4)], [.75, .5, .34, .1], 73, 'limb2'); cells_['limb2'] = TY - 2.0
for i, p in enumerate([[(TX + 4.0, TY - 2.8, 4.8), (TX + 4.1, TY - 3.0, 3.6), (TX + 4.0, TY - 3.0, 2.6)], [(TX + 7.8, TY - 2.8, 4.8), (TX + 7.9, TY - 3.0, 3.4), (TX + 7.8, TY - 3.0, 2.4), (TX + 7.9, TY - 3.0, 1.6)], [(TX - 5.0, TY - 2.2, 5.5), (TX - 5.1, TY - 2.4, 3.8), (TX - 5.0, TY - 2.4, 2.5)], [(TX - 2.7, TY - 1.9, 4.8), (TX - 2.9, TY - 2.8, 3.3), (TX - 3.3, TY - 3.5, 2.0), (TX - 3.8, TY - 4.2, 1.0)]]): put(climber(p, M['cover'], f'climb{i}', .18, .05, .016, .12), layer='vine'); cells_['vine'] = TY - 3.6

# ---- roots all round the clearing, none inside it
for i, (p, a, b) in enumerate([([(-4.6, 9.2), (-5.6, 7.75), (-6.9, 7.45), (-9.0, 7.35), (-11.0, 6.95), (-12.3, 5.2), (-12.5, 3.0), (-13.2, .8)], .46, .07), ([(2.6, 9.2), (3.8, 7.75), (5.6, 7.6), (7.6, 7.25), (9.9, 7.35), (11.7, 6.4), (12.3, 4.2), (12.2, 1.9), (13.0, .0)], .46, .06), ([(-5.2, 10.4), (-6.8, 9.3), (-8.6, 8.9), (-11.0, 8.6), (-13.4, 7.2)], .40, .08), ([(3.2, 10.6), (5.0, 9.4), (7.0, 8.7), (9.6, 9.0), (12.4, 8.2)], .40, .08), ([(-3.0, 8.4), (-3.7, 7.2), (-4.9, 6.95), (-6.1, 7.0)], .26, .04), ([(.8, 8.4), (1.5, 7.2), (2.9, 6.95), (4.3, 7.0)], .27, .04), ([(-14.6, -.6), (-12.7, -1.6), (-12.1, -3.6), (-12.5, -5.4), (-11.9, -7.2), (-10.4, -8.0), (-8.6, -8.1)], .34, .05), ([(14.8, -1.2), (12.9, -2.2), (12.2, -4.2), (12.6, -6.0), (11.6, -7.5), (9.8, -7.9), (8.2, -8.2)], .34, .05)]): bark_root(bark, terr, [(x, y, None) for x, y in p], a, b, 20 + i, n=260 if FINE else 160, m=40 if FINE else 26, ridge=.2)

# ---- two mossy boulders, two stumps
def twin(sd, size, chops, rough, at, rot, sub=4):
    """the same boulder again with fewer points, for the game"""
    import mathutils; me = boulder(f'tw{sd}', None, sd, size, chops, rough, sub); m = mathutils.Matrix.Translation(at) @ mathutils.Euler(rot).to_matrix().to_4x4(); V = np.array([m @ v.co for v in me.vertices]); F = np.array([p.vertices[:] for p in me.polygons]); keep = V[F][:, :, 2].max(1) > -.03; return V, F[keep]
for i, sd, hi, yaw in ((0, 836, .92, 1.2), (1, 841, .84, 2.7)):
    x, y, r = ROCK[i]; size = (r * 1.12, r, r * hi); at = (x, y, r * .28); rot = (.08, -.06, yaw); ob = [put(boulder(f'rock{i}', rock, sd, size, 13, .085, 7 if FINE else 6), at, rot, layer='solid')]; V, F = twin(sd, size, 13, .085, at, rot); solids.append((f'rock{i}', ob, V, F, False))
    for j in range(6): a = rr(0, 6.28); put(boulder(f'rk{i}{j}', rock, 840 + j + i * 9, (rr(.1, .22),) * 2 + (rr(.08, .15),), 8, .06, 5), (x + math.cos(a) * r * 1.12, y + math.sin(a) * r * 1.08, .02), (0, 0, a), layer='floor')
def stump(R, H, sd, m=720, n=420):
    """a tree sawn off long ago: rough bark with a foot, a flat top with year rings, a few cracks from the middle"""
    T_, S_ = np.meshgrid(np.linspace(0, 2 * PI, m), np.linspace(0, 1.4, n)); x, y = np.cos(T_), np.sin(T_); s1 = np.minimum(S_, 1); inn = np.clip((S_ - 1) / .4, 0, 1); foot = np.exp(-s1 * H / .28); q = np.stack([x * 1.7, y * 1.7, s1 * H + sd], -1); w = q + .10 * np.stack([fbm(q * [3, 3, 1.6] + i * 9, 3) for i in range(3)], -1)
    plate = np.clip(np.minimum(sstep(0, .16, np.abs(fbm(w * [3.2, 3.2, .8] + 11, 2))), .35 + .65 * sstep(0, .12, np.abs(fbm(w * [6.4, 6.4, 1.6] + 51, 2)))), 0, 1); fibre, fine = fbm(q * [12, 12, 2.] + 4, 5), fbm(q * 26, 4); round_ = 1 + .035 * np.cos(T_ * 3 + sd) + .025 * np.cos(T_ * 5 + sd * 2); r0 = R * (.80 + .46 * foot * (.55 + .45 * np.cos(T_ * 6 + 1.5 * noise(P3(x, y, sd)))) ** 1.3) * round_
    r = (r0 + (-.055 * (1 - plate) + .016 * fibre + .006 * fine) * (1 - inn)) * (1 - inn * .999); top = H * (1 + .05 * noise(P3(x * 1.2, y * 1.2, sd + 4))); rho = 1 - inn; X, Y = x * rho, y * rho; crack = sum(np.exp(-((((T_ - a0 + PI) % (2 * PI) - PI) * rho + .05 * noise(P3(rho * 5, 0 * rho, a0 * 3))) / .018) ** 2) * sstep(e, e - .3, rho) for a0, e in ((.7 + sd, .95), (2.9 + sd, .7), (4.6 + sd, .85))).clip(0, 1); z = s1 * top - .035 * sstep(1., .9, rho) * (S_ > 1) - .02 * crack * (S_ > 1) + .006 * fbm(P3(X * 8, Y * 8, sd), 3) * (S_ > 1)
    age = rho * (1 + .05 * np.cos(T_ * 3 + sd) + .04 * noise(P3(X * 2, Y * 2, sd))); ringy = .5 + .5 * np.sin(age * 58 + 1.2 * noise(P3(age * 7, 0 * age, sd))); cut = mix(lin(0x6d5a43), lin(0xb39a74), np.clip(.30 + .42 * ringy + .25 * fbm(P3(X * 4, Y * 4, sd), 4) + .25 * sstep(.9, .2, rho), 0, 1)); cut = mix(cut, lin(0x2a1f15), np.clip(.85 * crack + .8 * sstep(.93, .97, rho), 0, 1)); cut = mix(cut, lin(0x55612c), .55 * sstep(.12, .4, fbm(P3(X * 1.8, Y * 1.8, sd + 9), 4)))
    N = np.where(S_ > 1, 1., 0.); C = mix(lin(0x2f261f), lin(0x8d7d6a), plate * (.75 + .3 * noise(q * .9 + 31))); C = mix(C, lin(0x59682f), .8 * sstep(.05, .3, fbm(q * [1.6, 1.6, 1.2] + 70, 4) + .35 * foot - .12)); C = C * (1 + .25 * fine)[..., None]; C = mix(C, cut, N); return np.stack([x * r, y * r, z], -1), np.clip(C, 0, 1)
shelf = m_stone('shelf', 0x9a6a3c, 0xdcc096, 0., scale=2.)
for i, H, sd in ((2, .66, 23), (3, .78, 31)):
    x, y, r = ROCK[i]; P, C = stump(r * .92, H, sd); ob = [put(coloured(f'rock{i}', P.reshape(-1, 3), grid(720, 420), C.reshape(-1, 3), m_col(f'stump{i}', .85)), (x, y, -.04), layer='solid')]; Q = P[[0, 40, 90, 150, 210, 260, 296, 304, 330, 380, 419]][:, np.linspace(0, 719, 49).round().astype(int)]; solids.append((f'rock{i}', ob, Q.reshape(-1, 3) + [x, y, -.04], grid(Q.shape[1], Q.shape[0]), False))
    for j in range(5): a = -PI / 2 + (-.9 + j * .42) * (1 if i == 2 else -1); hh = .20 + .11 * (j % 3) + .05 * j; rad = np.hypot(*P[int(300 * hh / H), int((a % (2 * PI)) / (2 * PI) * 719), :2]); o = put(boulder(f'sh{i}{j}', shelf, 700 + j + i * 7, (.15 + .03 * (j % 2), .11, .035), 5, .05, 4), (x + math.cos(a) * rad, y + math.sin(a) * rad, hh), (0, 0, a + PI / 2), layer='solid'); ob.append(o)
    for j in range(4): a = j * 1.6 + i; bark_root(bark, lambda u, v: 0., [(x + math.cos(a) * r * .8, y + math.sin(a) * r * .8, .06), (x + math.cos(a + .1) * r * 1.15, y + math.sin(a + .1) * r * 1.15, .02), (x + math.cos(a + .25) * r * 1.6, y + math.sin(a + .25) * r * 1.6, -.05)], .11, .03, 60 + j + i * 5, 'floor', 50, 14)

# ---- the wood round it: trunks that fade into the dusk, boulders, ferns
for i, (x, y, R, H, lean) in enumerate([(-15.6, 10.8, 1.05, 14, (.3, .3)), (15.2, 10.2, 1.0, 14, (-.4, .3)), (-8.2, 14.6, .62, 14, (.4, 0)), (7.6, 14.2, .7, 14, (-.3, .2)), (11.6, 15.6, .55, 14, (.2, .2)), (-12.2, 15.8, .6, 14, (.1, .2)), (-3.9, 16.6, .5, 14, (.2, .2)), (3.4, 16.4, .55, 14, (.3, .2)), (-19.2, 5.2, .9, 14, (.4, .2)), (19., 4.6, .95, 14, (-.4, .2))]): trunk(bark, terr, x, y, R, 40 + i, f'tr{i}', H, 6 + i % 3, lean); cells_[f'tr{i}'] = y - R
taken = [(TX, TY, 4.6), (-15.6, 10.8, 2.), (15.2, 10.2, 2.)] + [(TX + k * 1.1, 7.9, .9) for k in range(-3, 4)]
for i, (x, y, r) in enumerate([(-13.6, 2.2, .9), (13.8, 1.2, 1.0), (-14.6, 3.6, 1.2), (15.0, 2.8, 1.2), (-12.9, -6.6, .5), (13.0, -6.9, .45), (9.9, 10.4, .8), (-9.8, 10.2, .75), (-3.2, -8.2, .35), (5.6, -8.0, .3)]): put(boulder(f'b{i}', rock, 240 + i, (r, r * rr(.75, .95), r * rr(.6, .8)), 11, .075, 6), (x, y, float(terr(x, y)) + r * .2), (rr(-.2, .2), rr(-.2, .2), rr(0, 6)), layer='low' if r < .55 else f'rk{i}'); taken.append((x, y, r)); cells_.update({f'rk{i}': y - r * .7} if r >= .55 else {})
wild = Wild(G, terr, lambda x, y: float(out_(x, y)), taken); wild.cells = cells_; wild.k = 1.25; rim = lambda x, y: float(np.exp(-((out_(x, y) - 1.3) / .9) ** 2)); BOX = (-23, -10, 23, 21); back = lambda x, y: float(sstep(8.5, 11, y) * (abs(x - TX) > 4.6 or y > 13))
wild.sow('banana', 9, (-23, 0, -15, 14), (.85, 1.2), 1., keep=True); wild.sow('banana', 9, (15, 0, 23, 14), (.85, 1.2), 1., keep=True); wild.sow('banana', 16, (-14, 12.5, 14, 21), (.9, 1.3), .9, keep=True); wild.sow('palm', 14, (-18, 10, 18, 20), (1., 1.5), .7, back, True); wild.sow('split', 12, (-20, 8.5, 20, 18), (.9, 1.3), .6, back, True)
for k, n, sc, r in [('taro', 26, (.7, 1.1), .5), ('split', 10, (.8, 1.1), .6), ('fern', 84, (.55, 1.15), .4), ('broad', 16, (.6, 1.0), .4)]: wild.sow(k, n, BOX, sc, r, rim, True)
wild.sow('fern', 60, (-20, 9, 20, 20), (.8, 1.5), .4, back); wild.sow('bush', 90, BOX, (.9, 1.8), .5, lambda x, y: float(sstep(2.6, 5, out_(x, y)))); wild.sow('grass', 150, BOX, (.5, 1.1), .0, rim); wild.sow('cover', 520, BOX, (.8, 1.5), .35); wild.sow('clover', 240, BOX, (.7, 1.3), .05, rim); wild.sow('dead', 130, BOX, (.8, 1.2), .2); wild.sow('few', 90, BOX, (.8, 1.2), .0, rim)
for i in range(110): # sparse growth and dead leaves at the edge of the clearing itself
    x, y = rr(-HX, HX), rr(-HY, HY); o = max(abs(x) - HX, abs(y) - HY)
    if rng.random() > float(sstep(-2.2, 0, o)) or min(math.hypot(x - a, y - b) - r for a, b, r in ROCK) < .3: continue
    put(G[['few', 'few', 'clover'][i % 3]][i % 3], (x, y, .02), (0, 0, x), rr(.4, .8), 'floor')
for x, y, r in ROCK:
    for i in range(8): a = rr(0, 6.28); put(G['clover' if i % 2 else 'fern'][i % 3], (x + math.cos(a) * r * 1.05, y + math.sin(a) * r * 1.05, 0), (0, 0, a), rr(.25, .42) * (1 if i % 2 else .55), 'floor')
scrap = m_leaf('scrap', 0x9b8b70, 0xc9b996, 0xc9b996, .9, .1, .05, .5, 3); SC = [litter(f'scrap{i}', scrap, 5, .5, .12) for i in range(3)] # shreds of old nests on the ground under the tree
for i, (x, y) in enumerate([(-2.6, 6.2), (.3, 5.9), (2.4, 6.3), (3.9, 5.6), (-4.4, 5.9), (1.3, 4.8)]): put(SC[i % 3], (x, y, .02), (0, 0, i * 1.7), 1., 'floor')

bpy.context.scene.cycles.debug_use_compact_bvh = True; sun(SUN, 0x86b4c4, .55, 3., (0x3b6462, .62), 0x18221a); K_ = dict(draft=.5, final=1.).get(MODE, 1.); st = Stage('hollow', lambda x, y: np.where(np.maximum(np.abs(x) - HX, np.abs(y) - HY) < .05, -.03, terr(x, y)), None, 1.1, (6, 6) if MODE == 'draft' else (14, 14), K_); print('scene ready', len(bpy.context.scene.objects), flush=True)
if MODE == 'preview': st.beauty(os.path.join(TMP, 'hollow_preview.jpg'), 12, .4)
else:
    a = st.top(22, 13, 0, 0, 2048, lambda o: o.get('L') == 'floor', 'floor'); im = Image.fromarray(grade(a, st.exp)); im.save(os.path.join(st.dir, 'floor.png')); t = st.g.mat(st.g.tex(im, 'WEBP', 86), 'floor'); st.g.add('floor', [(-HX, -HY, 0), (HX, -HY, 0), (HX, HY, 0), (-HX, HY, 0)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], t)
    st.ground(.33, (-30, 30), (-10, 26), (-HX + .35, HX - .35, -HY + .35, HY - .35)); st.cards(cells_, solids=solids); st.save()
    json.dump(dict(rocks=[dict(name=f'rock{i}', x=x, z=-y, r=r) for i, (x, y, r) in enumerate(ROCK)], nests=[], bushes=[]), open(os.path.join(OUT, 'hollow.json'), 'w'), indent=1)
