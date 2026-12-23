# The courtyard: an old stone terrace the jungle is taking back.   /tmp/bl/bin/python tools/blender/arena_courtyard.py [preview|final]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
import arena_kit as AK; AK.RICH = 1.1
MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'; FINAL = MODE == 'final'
begin(); seed(11); HX, HY = 11., 6.5; SUN = unit([-.66, .40, .64])

# ---- paving, drawn as pictures of height, colour and moss
def paving(px=3072, cell=.6, sd=3):
    g = np.random.default_rng(sd); w, h = 2 * HX + .4, 2 * HY + .4; W, H = px, round(px * h / w); X, Y = np.meshgrid((np.arange(W) + .5) / W * w, (np.arange(H) + .5) / H * h); nx, ny = int(w / cell) + 3, int(h / cell) + 3; ids = -np.ones((ny, nx), int); R = []
    kinds = [(3, 2), (2, 2), (3, 3), (2, 3), (4, 2), (2, 1), (1, 2), (3, 1), (1, 1)]; p = np.array([6, 5, 4, 4, 3, .9, .7, .5, .12]); p /= p.sum()
    for j in range(ny):
        for i in range(nx):
            if ids[j, i] >= 0: continue
            for t in g.choice(len(kinds), 14, p=p).tolist() + [8]:
                a, b = kinds[t]
                if i + a <= nx and j + b <= ny and (ids[j:j + b, i:i + a] < 0).all(): ids[j:j + b, i:i + a] = len(R); R.append((i, j, a, b)); break
    R = np.array(R, float); q = np.stack([X, Y, 0 * X], -1); wx = X + .09 * noise(q * .8) + .022 * noise(q * 3.1 + 5) + .006 * noise(q * 14); wy = Y + .09 * noise(q * .8 + 40) + .022 * noise(q * 3.1 + 70) + .006 * noise(q * 14 + 9); wx += .5; wy += .5
    ci, cj = np.clip((wx / cell).astype(int), 0, nx - 1), np.clip((wy / cell).astype(int), 0, ny - 1); I = ids[cj, ci]; r = R[I] * cell; lx, ly = wx - r[..., 0] - r[..., 2] / 2, wy - r[..., 1] - r[..., 3] / 2; n = len(R); shrink = g.uniform(.006, .02, n)[I]; rad = g.uniform(.03, .1, n)[I]; dx, dy = np.abs(lx) - r[..., 2] / 2 + shrink + rad, np.abs(ly) - r[..., 3] / 2 + shrink + rad
    d = -(np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - rad) # metres inside the stone
    an = g.uniform(0, PI, n)[I]; cr = np.abs(lx * np.cos(an) + ly * np.sin(an) + .1 * noise(q * 2.2 + 3) + .03 * noise(q * 9 + 31)); d = np.where((g.random(n) < .24)[I], np.minimum(d, cr - .006), d)
    big, mid, fine = fbm(q * .35 + 8, 3), fbm(q * 2.4 + 21, 5), fbm(q * 13 + 2, 4); stone = sstep(-.004, .012, d); round_ = 1 - np.exp(-np.maximum(d, 0) / .02)
    ht = stone * (.026 * round_ + g.normal(0, .0045, n)[I] + lx * g.normal(0, .006, n)[I] + ly * g.normal(0, .006, n)[I] + .006 * mid + .0025 * fine) + (1 - stone) * (.004 * mid - .002)
    pit = sstep(.35, .6, fbm(q * 5 + 90, 4)); ht -= stone * pit * .005
    edge = np.minimum(np.minimum(X, w - X), np.minimum(Y, h - Y)); ed = 1 - sstep(.0, 2.6, edge + 1.1 * fbm(q * .7 + 60, 4)); joint = 1 - sstep(.0, .05, d); moss = sstep(.42, .62, joint * .42 + ed * .5 + .32 * fbm(q * 1.4 + 33, 5) + .1 * fine); grow = sstep(.3, .6, fbm(q * .5 + 12, 3) + .45 * ed)
    moss *= np.clip(ed * 1.2 + joint * (.35 + .65 * grow), 0, 1); ht += moss * .012 * (1 + fine)
    c = lambda k: np.array(srgb(k)[:3]); tone = g.uniform(0, 1, n)[I]; hue = g.uniform(0, 1, n)[I]; col = c(0x837d73) * (1 - tone[..., None]) + c(0x9a9489) * tone[..., None]; col = col * (1 - .3 * hue[..., None]) + c(0x8b8070) * .3 * hue[..., None]
    col = col * (1 + .13 * mid + .1 * fine + .1 * big)[..., None]; col = col * (1 - .28 * pit[..., None]); wear = sstep(.0, .09, d) * (1 - sstep(.09, .2, d)); col = col * (1 + .05 * wear[..., None]); stain = sstep(.1, .5, fbm(q * .8 + 77, 5)); col = col * (1 - .16 * stain[..., None]) 
    dirt = c(0x4a3f31) * (1 + .35 * fine[..., None]); col = dirt * (1 - stone[..., None]) + col * stone[..., None]; col *= (1 - .22 * np.exp(-np.maximum(d, 0) / .02) * stone)[..., None]; mc = c(0x39461a) * (1 - sstep(-.3, .5, mid + fine)[..., None]) + c(0x66702f) * sstep(-.3, .5, mid + fine)[..., None]; col = col * (1 - moss[..., None]) + mc * moss[..., None]
    vary = fbm(q * .22 + 51, 3); col *= (.74 + .16 * vary)[..., None]; col = col * (1 - .3 * sstep(.05, .5, fbm(q * .3 + 5, 4))[..., None] * np.array([.0, .12, .3])); return w, h, ht[::-1], np.clip(col, 0, 1)[::-1], moss[::-1]
def img(name, a, colour=False):
    h, w = a.shape[:2]; b = np.ones((h, w, 4), np.float32); b[..., :3] = a if a.ndim == 3 else a[..., None]; i = bpy.data.images.new(name, w, h, float_buffer=True); i.colorspace_settings.name = 'Linear Rec.709' if colour else 'Non-Color'; i.pixels.foreach_set(b[::-1].ravel()); i.pack(); return i
w, h, ht, col, moss = paving(3072 if FINAL else 2048); nx, ny = (1000, 600) if FINAL else (700, 420); X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, nx), np.linspace(-h / 2, h / 2, ny)); H, W = ht.shape
bl = np.asarray(Image.fromarray(ht.astype(np.float32)).resize((nx, ny), Image.BOX))[::-1]; Z = bl - .03
s = Mat('paving'); uv = s.n('ShaderNodeUVMap').outputs[0]; ti = lambda i: s.n('ShaderNodeTexImage', {'image': i, 'interpolation': 'Cubic'}, Vector=uv).outputs[0]; co = s.n('ShaderNodeNewGeometry').outputs['Position']; mk = ti(img('moss', moss)); n1 = s.bump(s.noise(co, 55, 4, .7), .01, .35, s.bump(ti(img('ht', ht)), 1., .8)); n2 = s.bump(s.noise(co, 85, 3, .8), .04, .8, n1); nm = s.n('ShaderNodeMix', {'data_type': 'VECTOR'}, i0=mk, i4=n1, i5=n2).outputs[1]; paved = s.done(s.pbr(ti(img('col', col, True)), .82, nm, .3))
put(mesh('paving', P3(X, Y, Z).reshape(-1, 3), grid(nx, ny), paved, np.stack([X / w + .5, Y / h + .5], -1).reshape(-1, 2)), layer='floor')

# ---- the land around it
POOL = (6.4, 10.4, 3.6, 1.9)
def pool(x, y): a = np.arctan2(y - POOL[1], x - POOL[0]); return np.hypot((x - POOL[0]) / POOL[2], (y - POOL[1]) / POOL[3]) * (1 + .1 * np.sin(3 * a + 1) + .06 * np.sin(5 * a))
def out(x, y): return np.maximum(np.abs(x) - HX - .75, np.abs(y) - HY - .75)
def terr(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); o = out(x, y); b = sstep(0, 7, y - 7); z = -.42 + .55 * sstep(0, 5, o) * (y > -6.8) + 1.1 * b + .16 * fbm(P3(x, y) * .45, 4) * sstep(0, 1.5, o) + .8 * sstep(15, 22, np.abs(x)); p = pool(x, y); z = np.where(p < 1.7, z * sstep(1.0, 1.7, p) + (-.95 + .8 * sstep(.55, 1.15, p)) * (1 - sstep(1.0, 1.7, p)), z); return np.where(o < 0, -.13, z)
def proxy(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); o = np.maximum(np.abs(x) - HX, np.abs(y) - HY); t = terr(x, y); t = np.where(pool(x, y) < 1.02, np.maximum(t, -.22), t); k = sstep(.02, .14, o) * (1 - sstep(.62, .85, o)); return np.where(o < .02, -.04, np.maximum(t, -.05 + .3 * k) * k + t * (1 - k) if True else t)
nx, ny = 700, 560; X, Y = np.meshgrid(np.linspace(-27, 27, nx), np.linspace(-14, 27, ny)); Z = terr(X, Y); Z += .035 * fbm(P3(X, Y) * 2.6, 4)
earth = m_earth('earth', moss=.62); put(mesh('land', P3(X, Y, Z).reshape(-1, 3), grid(nx, ny), earth, attr={'moss': np.clip(1.2 - np.abs(out(X, Y)) * .1, 0, 1) - .5 * (pool(X, Y) < 1.15)}), layer='low')
u, v = np.meshgrid(np.linspace(0, 2 * PI, 90), np.linspace(0, 1, 20)); wm = m_water('water', 0x0b1712, 0x34421f); put(mesh('water', P3(POOL[0] + np.cos(u) * v * POOL[2] * 1.25, POOL[1] + np.sin(u) * v * POOL[3] * 1.25, -.2).reshape(-1, 3), grid(90, 20), wm, attr={'shal': sstep(.7, 1.05, pool(POOL[0] + np.cos(u) * v * POOL[2] * 1.25, POOL[1] + np.sin(u) * v * POOL[3] * 1.25))}), layer='low')

# ---- stones
kerb = m_stone('kerb', 0x5f574b, 0x9b9182, .42); old = m_stone('old', 0x575045, 0x968c7c, .55); rock = m_stone('rock', 0x4a463d, 0x857e70, .62, wet=-.2); g = rng
def course(x0, y0, x1, y1, ny_, sd, gap=.07, top=.3):
    L = math.hypot(x1 - x0, y1 - y0); d = np.array([x1 - x0, y1 - y0]) / L; yaw = math.atan2(d[1], d[0]); t = 0.; i = 0; q = np.random.default_rng(sd)
    while t < L - .3:
        l = min(q.choice([q.uniform(.6, 1.1), q.uniform(1.1, 1.8), q.uniform(1.7, 2.5)]), L - t); l = L - t if L - t - l < .35 else l; m = t + l / 2; p = np.array([x0, y0]) + d * m; k = q.random() if l < 1.8 else 1; hh = q.uniform(.62, .72); z = top - hh / 2 + q.uniform(-.08, .05); r = [q.normal(0, .02), q.normal(0, .02), yaw + q.normal(0, .02)]; nn = np.array([d[1], -d[0]])
        if k < .2: z -= q.uniform(.04, .16); r[0] += q.uniform(-.09, .09); r[1] += q.uniform(-.07, .07); r[2] += q.uniform(-.09, .09)
        elif k < .27: t += l + .02; put(boulder(f'rub{sd}{i}', kerb, sd * 50 + i, (.28, .2, .17), sub=5), (*p, .0), (0, 0, k * 60), layer='low'); put(boulder(f'rubb{sd}{i}', kerb, sd * 50 + i + 9, (.2, .17, .13), sub=5), (*(p + nn * .35 + d * .3), -.04), (0, 0, k * 90), layer='low'); i += 1; continue
        put(block(f'k{sd}_{i}', kerb, (l - .02, q.uniform(.52, .66), hh), sd * 100 + i, q.uniform(.035, .07), .024, 9, 40), (*(p + nn * q.uniform(-.0, .05)), z), r, layer='low'); t += l; i += 1
c = .32; A, B = HX + c, HY + c; course(-A - .3, -B, A + .3, -B, 0, 1); course(A + .3, B, -A - .3, B, 0, 2); course(A, -B + .3, A, B - .3, 0, 3); course(-A, B - .3, -A, -B + .3, 0, 4)
A += .32; B += .32; course(-A - .3, -B, A + .3, -B, 0, 5, top=-.02); course(A + .3, B, -A - .3, B, 0, 6, top=.02); course(A, -B + .3, A, B - .3, 0, 7, top=-.04); course(-A, B - .3, -A, -B + .3, 0, 8, top=-.04)
def column(name, H, R, sd, broken=.35):
    """a round shaft cut with fine flutes and two carved bands, snapped off at the top"""
    m, n = 420, 520; th = np.arange(m) / m * 2 * PI; s_ = np.linspace(0, 1.12, n); T_, S_ = np.meshgrid(th, s_); z = np.minimum(S_, 1) * H; inn = np.clip((S_ - 1) / .12, 0, 1); x, y = np.cos(T_), np.sin(T_); top = H - broken * (.6 * x + .4 * noise(P3(x * 1.7, y * 1.7, sd)) + .5 * noise(P3(x * 4, y * 4, sd))) - .12
    def groove(d, w): return np.exp(-(d / w) ** 2)
    fl = .5 + .5 * np.cos(T_ * 20); inside = lambda a, b: sstep(a, a + .015, z) * (1 - sstep(b - .015, b, z)); r = np.full_like(z, R) * (1 - .05 * z / H); bands = np.zeros_like(z); rel = np.zeros_like(z)
    for a in np.arange(.55, H, 1.75): # stepped waves between two rolls
        b = a + .62; k = inside(a, b); bands = np.maximum(bands, k); q = (T_ * 9 / (2 * PI)) % 1; v = (z - a) / .62; wave = np.abs(v - .5 - .24 * np.sin(q * 2 * PI)) ; spiral = np.hypot((q - .5) * 1.1, v - .5); rel += k * (.028 * (1 - sstep(.05, .09, wave)) + .02 * (1 - sstep(.07, .1, spiral)))
        for e in (a - .07, b + .07): rel += .05 * np.exp(-((z - e) / .05) ** 2)
    r = r - .028 * (1 - fl) ** 1.5 * (1 - bands) + rel - bands * .012; P = np.stack([x * r, y * r, z], -1); n_ = fbm(P * 1.6 + sd, 5); r += .025 * n_ + .012 * ridged(P * 4 + sd, 3); chip = sstep(.28, .5, fbm(P * 1.3 + sd * 3, 4)); r -= chip * .07; z = np.where(S_ <= 1, np.minimum(z, top), top + inn * (.1 * noise(P3(x * inn * 3, y * inn * 3, sd)) + .02)); r = r * (1 - inn); r *= np.where(S_ <= 1, 1 - .12 * sstep(-.12, 0, z - top), .88)
    V = np.stack([x * r, y * r, z], -1).reshape(-1, 3); return mesh(name, V, grid(m, n, True), old)
def pillar(x, y, H, R, sd, L):
    base = terr(x, y) - .1; put(block(f'pl{sd}', old, (2.05, 2.05, .7), sd, .07, .03, 7, 60), (x, y, .05), (0, 0, .05 * sd), layer=L); put(block(f'pm{sd}', old, (1.7, 1.7, .32), sd + 5, .09, .02, 5, 50), (x, y, .52), (0, 0, .05 * sd + .03), layer=L); put(column(f'co{sd}', H, R, sd), (x, y, .64), (.012 * sd, -.01, sd), layer=L)
pillar(-12.2, 7.6, 2.7, .66, 1, 'pilL'); pillar(12.2, 7.6, 1.7, .66, 2, 'pilR')
drum = column('drum', 2.0, .62, 5, .25); put(drum, (9.3, 9.1, .42), (PI / 2, .1, 1.05), layer='low')
# steps at the back, half sunk
for i, (yy, zz, wd) in enumerate([(8.0, .22, 6.6), (8.75, .52, 6.3), (9.5, .82, 6.4), (10.3, 1.1, 6.0)]):
    t = -4.6 - wd / 2 + .3 * i; e = -4.6 + wd / 2; j = 0
    while t < e - .4: l = min(rr(1.1, 1.9), e - t); put(block(f'st{i}{j}', old, (l - .03, .95, .5), 700 + i * 20 + j, .06, .02, 6, 30), (t + l / 2, yy + rr(-.05, .05), zz - .25 + rr(-.05, .02)), (rr(-.03, .03), rr(-.03, .03), rr(-.025, .025)), layer='low'); t += l; j += 1
for i, (x, y, sx, r) in enumerate([(-8.6, 9.7, 1.0, .5), (-.5, 10.4, 1.1, .1), (-9.0, 9.4, .7, .9)]): put(block(f'wall{i}', old, (sx * 1.3, .9, 1.0 + .3 * (i == 1)), 760 + i, .07, .03, 8, 40), (x, y, .75 + (.3 if i == 2 else 0)), (0, .04 * i, r), layer='steps')
B_ = [(-13.0, 3.1, .85), (-14.6, 4.6, 1.2), (-13.4, -5.2, .7), (13.6, 1.4, 1.0), (14.9, .1, 1.5), (13.2, -3.9, .62), (2.6, 9.0, .62), (3.3, 9.7, .9), (10.3, 10.9, 1.0), (9.3, 12.2, 1.3), (4.8, 12.6, 1.0), (-15.5, -2.4, 1.2), (7.4, 8.45, .45), (15.0, 5.4, 1.1), (1.9, 8.4, .32), (13.0, -6.6, .4), (-12.5, .4, .34), (12.6, 3.2, .36), (-2, 13.5, 1.5), (-11.6, 13, 1.3)]
def place_rock(i, x, y, r): put(boulder(f'b{i}', rock, 40 + i, (r, r * rr(.75, .95), r * rr(.6, .8)), 11, .075, 6), (x, y, terr(x, y) + r * .22), (rr(-.2, .2), rr(-.2, .2), rr(0, 6)), layer='low' if r < .5 else f'rock{i}')
for i, q in enumerate(B_): place_rock(i, *q)

# ---- a fig tree in the corner, its roots over the kerb
bark = m_bark('bark')
def root(pts, r0, r1, sd, L='low', n=130, m=26, ridge=.16):
    p = [(x, y, (max(terr(x, y), .22 if -.05 < max(abs(x) - HX, abs(y) - HY) < .7 else -9) if z is None else z) + r0 * .35) for x, y, z in pts]; return put(mesh(f'root{sd}', *(lambda q: (q[0], q[1], bark, q[2]))(tube(p, np.linspace(1, 0, len(p)) ** .75 * (r0 - r1) + r1, n, m, ridge, sd, .85))), layer=L)
def tree(x, y, R, sd, L, H=15, arms=9):
    P = [(x, y, -.6), (x + .1, y, 1.2), (x - .2, y + .3, 4), (x - .5, y + .6, 8), (x - .4, y + .8, H)]; m, n = 220, 240; q = tube(P, [R * 1.2, R * 1.0, R * .8, R * .74, R * .7], n, m, .1, sd, 1, .06); V = q[0].reshape(n, m, 3).copy(); th = np.arange(m) / m * 2 * PI; z = V[..., 2]; c0 = V.mean(1, keepdims=True); but = (np.abs(np.cos(th * arms / 2 + 1.2 * noise(P3(np.cos(th), np.sin(th), sd)))) ** 3)[None] * np.exp(-np.maximum(z - terr(x, y), 0) / 1.1) * 1.5; col_ = .16 * ridged(np.stack([np.cos(th)[None] * 2.4 + 0 * z, np.sin(th)[None] * 2.4 + 0 * z, z * .22], -1), 3); V = c0 + (V - c0) * (1 + but + col_)[..., None]; V[..., 2] = z; return put(mesh(f'tree{sd}', V.reshape(-1, 3), q[1], bark, q[2]), layer=L)
tree(-15.6, 13.6, 1.1, 3, 'treeL', H=9); tree(17.6, 9.6, .95, 4, 'treeR', arms=7)
root([(-15.0, 12.6, None), (-14.2, 11.0, None), (-12.9, 9.6, None), (-11.4, 8.7, None), (-10.4, 7.4, .3), (-9.2, 6.95, .36), (-8.0, 7.2, .3), (-7.3, 7.7, 0)], .33, .05, 1); root([(-15.6, 12.6, None), (-15.2, 8.4, None), (-13.6, 5.6, .1), (-12.2, 4.6, None), (-11.7, 3.4, .33), (-11.75, 2.0, .34), (-12.2, .9, 0)], .28, .04, 2); root([(-16.2, 12.4, None), (-16.4, 7.6, None), (-14.2, 3.0, None), (-13.6, -.5, None), (-13.0, -2.4, None)], .24, .04, 3); root([(-14.6, 13.0, None), (-12.6, 11.4, None), (-10.6, 9.0, None), (-9.0, 8.3, None)], .26, .05, 4)
root([(16.6, 8.8, None), (15.0, 7.4, None), (13.4, 6.2, None), (12.0, 5.6, .3), (11.7, 4.2, .34), (12.1, 2.9, 0)], .25, .04, 5); root([(16.9, 8.6, None), (15.8, 5.0, None), (14.4, 2.6, None), (13.2, 1.6, None), (12.4, -.4, None)], .22, .04, 6)
M = greens(); G = garden(M)
for i, (pts, L) in enumerate([([(-12.7, 7.2, 3.3), (-12.3, 6.95, 2.6), (-11.75, 7.05, 1.7), (-11.6, 6.95, .9), (-11.3, 6.6, .4), (-10.9, 6.3, .06)], 'pilL'), ([(-12.0, 7.6, 3.4), (-12.75, 7.15, 2.8), (-12.95, 7.2, 1.8), (-12.6, 6.7, .8), (-12.0, 6.4, .35)], 'pilL'), ([(12.0, 7.4, 2.4), (11.7, 7.05, 1.9), (12.3, 6.9, 1.1), (12.0, 6.6, .45), (11.3, 6.6, .36), (10.7, 6.2, .05)], 'pilR')]): put(climber(pts, M['cover'], f'vine{i}', .17, .035), layer=L)

# ---- plants: thick at the rim of the picture, open towards the terrace
place = []
def cell(x, y): return f'p{int((x + 30) // 5)}_{int((y + 30) // 2.4)}'
cells = {}
def plant(kind, x, y, s_=1., z=None, tilt=.12):
    me = G[kind][rng.integers(len(G[kind]))]; hh = TALL[kind] * s_; t = float(terr(x, y)) if z is None else z; low = hh < .62 and not (0 < -max(abs(x) - HX, abs(y) - HY) ); L = 'low' if low else cell(x, y)
    if not low: cells[L] = min(cells.get(L, 99), y - .15)
    put(me, (x, y, t - .02), (rr(-tilt, tilt), rr(-tilt, tilt), rr(0, 6.28)), s_, L)
taken = [(x, y, r * 1.05) for x, y, r in B_] + [(-12.2, 7.6, 1.2), (12.2, 7.6, 1.2), (-15.6, 13.6, 2.2), (17.6, 9.6, 1.9), (9.3, 9.1, 1.1)]
def free(x, y, r=.2): return out(x, y) > r - .05 and pool(x, y) > 1.12 + r * .2 and not (-8.4 < x < -1 and 7 < y < 11) and all((x - a) ** 2 + (y - b) ** 2 > (c + r) ** 2 for a, b, c in taken)
def sow(kind, n, box, sc, r=.3, near=None, keep=False):
    k = 0
    for _ in range(n * 30):
        if k >= n: break
        x, y = rr(box[0], box[2]), rr(box[1], box[3])
        if near is not None and rng.random() > near(x, y): continue
        if not free(x, y, r): continue
        plant(kind, x, y, rr(*sc)); k += 1
        if keep: taken.append((x, y, r))
far = lambda x, y: float(sstep(.2, 3.5, out(x, y))); mid = lambda x, y: float(np.exp(-((out(x, y) - 1.3) / 1.1) ** 2))
AR = (-22, -10, 22, 20)
sow('banana', 9, (-21, -9, -14.5, 15), (.85, 1.25), 1.0, keep=True); sow('banana', 9, (14.8, -9, 21, 15), (.85, 1.25), 1.0, keep=True); sow('banana', 6, (-12, 12, 12, 17), (.9, 1.2), 1.0, keep=True)
sow('taro', 13, (-19, -9, -12.6, 12), (.8, 1.2), .55, mid, True); sow('taro', 13, (12.6, -9, 19, 12), (.8, 1.2), .55, mid, True); sow('taro', 9, (-11, 7.6, 12, 13), (.8, 1.15), .5, None, True); sow('split', 8, (-20, -8, -13, 14), (.8, 1.2), .6, None, True); sow('split', 8, (13, -8, 20, 14), (.8, 1.2), .6, None, True)
sow('fern', 34, (-20, -9.5, -12, 14), (.65, 1.25), .42, mid, True); sow('fern', 34, (12, -9.5, 20, 14), (.65, 1.25), .42, mid, True); sow('fern', 16, (-12, 7.4, 12, 15), (.6, 1.1), .4, None, True); sow('fern', 9, (-12, -9.6, 12, -8.0), (.45, .7), .3, None, True); sow('palm', 6, (-20, 2, -14, 15), (.9, 1.3), .7, None, True); sow('palm', 6, (14, -4, 20, 15), (.9, 1.3), .7, None, True); sow('broad', 14, (-20, -9, 20, 16), (.6, 1.1), .4, mid, True); sow('bush', 60, AR, (.9, 1.9), .5, lambda x, y: float(sstep(3, 5.5, out(x, y))))
sow('grass', 120, AR, (.5, 1.1), .08, mid); sow('tall', 14, AR, (.7, 1.1), .2, mid); sow('cover', 420, AR, (.8, 1.5), .15); sow('clover', 260, AR, (.7, 1.3), .1, mid); sow('dead', 120, AR, (.8, 1.2), .1); sow('few', 150, AR, (.8, 1.2), .05, mid)
for a in np.linspace(0, 2 * PI, 30): # reeds and stones round the pool
    x, y = POOL[0] + math.cos(a) * POOL[2] * 1.12, POOL[1] + math.sin(a) * POOL[3] * 1.16
    if out(x, y) > .25: put(boulder(f'ps{a:.2f}', rock, int(a * 90), (rr(.14, .34), rr(.12, .26), rr(.1, .2)), 7, .05, 4), (x, y, -.12), (0, 0, rr(0, 6)), layer='low')
    if out(x, y) > .4 and rng.random() < .35: put(G['grass'][0], (x + rr(-.2, .2), y + .15, -.2), (0, 0, a), rr(.7, 1.1), 'low')
for i in range(17): a, r = rr(0, 6.28), rr(.2, .85); put(lily(f'ly{i}', M['taro'], rr(.13, .3)), (POOL[0] - .7 + math.cos(a) * r * 2.6, POOL[1] + math.sin(a) * r * 1.5, -.195), (0, 0, rr(0, 6)), layer='low')
for x, y, n, w_ in [(-11.3, 5.6, 26, 1.2), (-11.5, -4.6, 18, 1.0), (11.4, 4.7, 20, 1.1), (11.5, -5.4, 20, .9), (6.6, 6.9, 18, 1.0), (-6.2, -6.95, 14, .8), (9.6, 6.9, 14, .8)]: # creepers coming over the edge
    for i in range(n):
        a, b = x + rng.normal() * w_ * .6, y + rng.normal() * w_ * .6; o = max(abs(a) - HX, abs(b) - HY)
        if -.9 < o < .75: put(G['cover' if i % 3 else 'clover'][i % 3], (a, b, .3 if o > .05 else .02), (0, 0, rr(0, 6)), rr(.3, .6), 'low' if o > .05 else 'floor')
for i in range(26): # small growth in the joints of the kerb
    side = rng.integers(4); t = rr(-1, 1); x, y = [(t * HX, HY + rr(.02, .6)), (t * HX, -HY - rr(.35, .65)), (HX + rr(.05, .6), t * HY), (-HX - rr(.05, .6), t * HY)][side]; put(G['cover' if i % 2 else 'clover'][i % 3], (x, y, .27), (0, 0, rr(0, 6)), rr(.3, .55), 'low')
for i in range(22): # leaves the wind has left on the stones
    side = i % 4; t = rr(-1, 1); x, y = [(t * HX, HY - rr(.1, .9)), (t * HX, -HY + rr(.1, .7)), (HX - rr(.1, 1), t * HY), (-HX + rr(.1, 1), t * HY)][side]; put(G['few'][i % 5], (x, y, .008), (0, 0, rr(0, 6)), rr(.45, .75), 'floor')
# canopy nobody sees, only its shade
sm = m_leaf('shade', 0x26381a, 0x3c5422, 0x3c5422); gb = [bush('gob', sm, 260, 1.3, .55, oval, .5), bush('gob2', sm, 200, 1.3, .5, oval, .5)]
def shade(x, y, s_, d): p = np.array([x, y, 0]) + SUN * d; put(gb[rng.integers(2)], p, (rr(-.3, .3), rr(-.3, .3), rr(0, 6)), s_, 'gobo')
for i in range(26):
    a = rng.random(); x, y = [(rr(-20, -11.2), rr(-9, 12)), (rr(-14, 14), rr(7.6, 14)), (rr(11.6, 19), rr(-8, 12)), (rr(-14, 14), rr(-10, -7.4))][0 if a < .42 else 1 if a < .72 else 2 if a < .92 else 3]; shade(x, y, rr(.5, 1.0), rr(9, 13))
for x, y, k in [(-9.9, -1.5, .5), (-8.2, -5.8, .5), (9.8, 5.7, .5), (10.2, -4.9, .5), (3.5, 6.3, .4)]: shade(x, y, k, 14)

sun(SUN, 0xffe0b6, 6.0, 1.9, (0xa9bcc2, 1.35), 0x5a6040); fixed = dict(pilL=6.9, pilR=6.9, treeL=12.4, treeR=8.4, steps=9.2); fixed.update({f'rock{i}': y - r * .7 for i, (x, y, r) in enumerate(B_) if r >= .5}); cells.update(fixed)
def haze(uv):
    """thin morning haze, thicker at the back, with a few slanting shafts from the left"""
    u, v = uv[..., 0], uv[..., 1]; k = .26 * sstep(.62, 1.05, v) + .1 * sstep(.35, .75, v) * sstep(.75, 0, u); a = (u - .1) * 1.0 + (v - 1) * 1.25; sh = np.maximum(0, noise(np.stack([a * 9, 0 * a, 0 * a + 3], -1))) ** 1.3 + .5 * np.maximum(0, noise(np.stack([a * 23, 0 * a, 0 * a + 8], -1))); return np.clip(k + .13 * sh * sstep(.95, .35, u + (1 - v) * .5) * sstep(.45, .95, v), 0, .6), np.array([.56, .63, .47])
st = Stage('courtyard', proxy, haze, 1.1, (12, 12) if MODE == 'draft' else (22, 22), .75 if MODE == 'draft' else 1.)
print('scene ready', len(bpy.context.scene.objects), 'objects', flush=True)
if MODE == 'preview': st.beauty(os.path.join(TMP, 'courtyard_preview.jpg'), 20, .5)
else:
    a = st.top(22, 13, 0, 0, 2048, lambda o: o.get('L') == 'floor', 'floor'); im = Image.fromarray(grade(a, st.exp)); im.save(os.path.join(st.dir, 'floor.png')); t = st.g.mat(st.g.tex(im, 'WEBP', 88), 'floor'); st.g.add('floor', [(-HX, -HY, 0), (HX, -HY, 0), (HX, HY, 0), (-HX, HY, 0)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], t)
    st.ground(.3, hole=(-HX + .35, HX - .35, -HY + .35, HY - .35)); st.cards(cells); st.save(); st.gimg.save(os.path.join(st.dir, 'ground.jpg')); st.atlas.save(os.path.join(st.dir, 'atlas.png'))
