# The lagoon: a round stone platform in still, dark water. Its rings are separate pieces that can fall.   python arena_lagoon.py [preview|final]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'
import arena_kit as AK; AK.RICH, AK.GLOW = 1.08, True
begin(); seed(23); SUN = unit([-.72, .44, .5]); WL = -.45; RINGS = [(5.8, 7., 'ring0'), (4.6, 5.8, 'ring1'), (3.4, 4.6, 'ring2'), (0, 3.4, 'core')]; S = 7.05

# ---- the platform, drawn in circles
def platform(px=2048):
    t = (np.arange(px) + .5) / px * 2 * S - S; X, Y = np.meshgrid(t, t); q = P3(X, Y); wx = X + .03 * noise(q * 1.3) + .012 * noise(q * 4) + .005 * noise(q * 14); wy = Y + .03 * noise(q * 1.3 + 40) + .012 * noise(q * 4 + 9) + .005 * noise(q * 14 + 5); r, a = np.hypot(wx, wy), np.arctan2(wy, wx) / (2 * PI) + .5; r0 = np.hypot(X, Y)
    B = [0, 1.15, 2.3, 3.4, 4.6, 5.8, 7.]; N = [1, 7, 11, 13, 19, 25]; g = np.random.default_rng(5); d = np.full_like(X, 9.); I = np.zeros(X.shape, int); lx, ly = X * 0, X * 0; base = 0
    for k in range(6):
        m = (r0 >= B[k]) & (r0 < B[k + 1]) if k < 5 else r0 >= B[k]; rad = np.minimum(np.where(B[k] > 0, r - B[k], 9), B[k + 1] - r) - .012; n = N[k]; cut = np.sort((np.arange(n) + g.uniform(-.22, .22, n)) / n + g.random() * .3) % 1; cut = np.sort(cut)
        if n > 1: j = np.searchsorted(cut, a) % n; lo = cut[(j - 1) % n]; hi = cut[j]; da = np.minimum((a - lo) % 1, (hi - a) % 1) * 2 * PI * np.maximum(r, .2) - .009; dd = np.minimum(rad, da); c = .5 * np.hypot(.09, .09); q_ = np.where((rad < .09) & (da < .09), .09 - np.hypot(.09 - np.minimum(rad, .09), .09 - np.minimum(da, .09)), dd)
        else: j = np.zeros_like(I); q_ = rad
        d = np.where(m, q_, d); I = np.where(m, base + j, I); lx = np.where(m, ((a * n) % 1 - .5) * .8, lx); ly = np.where(m, r - (B[k] + B[k + 1]) / 2, ly); base += n
    an = g.uniform(0, PI, base)[I]; cr = np.abs(lx * np.cos(an) + ly * np.sin(an) + .1 * noise(q * 2.2 + 3) + .03 * noise(q * 9 + 31)); d = np.where((g.random(base) < .16)[I], np.minimum(d, cr - .006), d)
    th = np.arctan2(Y, X); line = lambda v, w: 1 - sstep(w * .6, w, np.abs(v)); rel = -.016 * (line(r0 - .98, .035) + line(r0 - .32, .03) + line(r0 - (.64 + .2 * np.abs(np.cos(th * 4))), .035)) * (r0 < 1.15); band = (r0 > 4.6) * (r0 < 5.8); rel += -.014 * band * (line(r0 - 4.8, .03) + line(r0 - 5.6, .03) + line(r0 - 5.2 - .22 * np.sin(th * 26), .04)); rel *= sstep(-.45, .1, fbm(q * .9 + 14, 4))
    ed = sstep(5.3, 7.1, r0 + 1.2 * fbm(q * .7 + 60, 4)) * .8; ht, col, moss = dressed(q, d, I, base, lx, ly, ed, 8, (0x7d7b74, 0x96938a, 0x86806f), relief=rel); col *= (1 + rel * 22)[..., None]; return ht[::-1], np.clip(col, 0, 1)[::-1], moss[::-1]
ht, col, moss = platform(2048 if MODE == 'final' else 1600); H = ht[::-1]; pm = m_painted('plat', col, ht, moss); nr, na = 300, 900; R_, A_ = np.meshgrid(np.linspace(0, 1, nr), np.arange(na) / na * 2 * PI, indexing='ij'); R_ = R_ * 7; X, Y = R_ * np.cos(A_), R_ * np.sin(A_); px = H.shape[0]; ix = np.clip(((X + S) / (2 * S) * px).astype(int), 0, px - 1); iy = np.clip(((Y + S) / (2 * S) * px).astype(int), 0, px - 1); Z = H[iy, ix] - .03 - .05 * sstep(6.93, 7., R_) ** 2
plat = [put(mesh('plat', P3(X, Y, Z).reshape(-1, 3), grid(na, nr, True), pm, np.stack([X / (2 * S) + .5, Y / (2 * S) + .5], -1).reshape(-1, 2)), layer='plat')]
side = m_stone('side', 0x4c473d, 0x857d6e, .35, wet=WL - .05); g = np.random.default_rng(3)
def wall(at, strip):
    out_ = []
    for row, (z, hh) in enumerate([(-.27, .5), (-.79, .5), (-1.27, .44)]):
        n = 36 - row; e = np.sort((np.arange(n) + g.uniform(-.25, .25, n)) / n)
        for i in range(n):
            a0, a1 = e[i], e[(i + 1) % n] + (i == n - 1); l = (a1 - a0) * 2 * PI * 7 - .02; m = (a0 + a1) / 2; me = block(f'w{row}{i}{strip}', side, (l, .5, hh - .015), 400 + row * 50 + i, .045, .018, 6, 22 if strip else 14); o = put(me, (at + m * 2 * PI * 7, .25 + g.uniform(-.015, .02), z) if strip else (math.cos(m * 2 * PI) * 6.72, math.sin(m * 2 * PI) * 6.72, z), (0, 0, 0 if strip else m * 2 * PI + PI / 2), layer='strip' if strip else 'plat'); out_.append(o)
    return out_
plat += wall(0, False)

# ---- water and banks
def lake(x, y): x, y = np.asarray(x, float), np.asarray(y, float); a = np.arctan2(y, x); return np.hypot(x / 11.9, (y - .3) / np.where(y > .3, 9.4, 9.1)) * (1 + .055 * np.sin(3 * a + 2) + .045 * np.sin(5 * a + .6) + .03 * np.sin(9 * a)) + .05 * noise(P3(x, y) * .55)
def terr(x, y): x, y = np.asarray(x, float), np.asarray(y, float); k = lake(x, y); return WL - 1.3 + 1.42 * sstep(.72, 1.06, k) + .55 * sstep(1.03, 1.35, k) + .8 * sstep(1.35, 2., k) + .14 * fbm(P3(x, y) * .5, 4) * sstep(.95, 1.2, k)
out_ = lambda x, y: (float(lake(x, y)) - 1.) * 10.
earth = m_earth('earth', 0x5a4630, 0x241b12, .7); land(terr, earth, lambda x, y: np.clip(1.1 - .4 * (lake(x, y) < 1.03), 0, 1))
X, Y = np.meshgrid(np.linspace(-20, 20, 260), np.linspace(-14, 14, 200)); wm = m_water('water', 0x0a2018, 0x3a5224, .014, .05); put(mesh('water', P3(X, Y, WL).reshape(-1, 3), grid(260, 200), wm, attr={'shal': sstep(.84, 1.02, lake(X, Y))}), layer='low')
rock = m_stone('rock', 0x4a463d, 0x857e70, .62, wet=WL); old = m_stone('old', 0x575045, 0x968c7c, .55, wet=WL); bark = m_bark('bark'); M = greens(rich=True); G = garden(M); taken = []; cells = {}
def stone(x, y, r, i, L=None): put(boulder(f'b{i}', rock, 70 + i, (r, r * rr(.75, .95), r * rr(.6, .8)), 11, .075, 6 if r > .4 else 5), (x, y, max(float(terr(x, y)), WL - .25) + r * .2), (rr(-.2, .2), rr(-.2, .2), rr(0, 6)), layer='low' if r < .55 else f'rock{i}'); taken.append((x, y, r)); cells.update({f'rock{i}': y - r * .7} if r >= .55 else {})
for i, q in enumerate([(-12.3, 3.6, 1.0), (-13.6, 4.9, 1.4), (-11.2, 5.0, .5), (12.6, -1.0, .9), (13.9, .3, 1.3), (12.0, -2.2, .45), (-12.6, -3.6, .8), (-13.4, -2.4, .5), (4.4, 9.6, .8), (5.5, 10.2, 1.1), (3.6, 9.3, .4), (-4.0, 10.6, 1.1), (-2.9, 10.0, .55), (10.9, 5.8, .55), (11.5, 6.6, .9), (-10.6, -6.2, .55), (9.9, -6.7, .6), (10.6, -5.9, .35), (-9.4, 1.9, .3), (9.2, 3.0, .28), (-14.8, .4, 1.1), (15, 5, 1.2)]): stone(*q, i)
for i in range(60): # small stones along the waterline
    a = rr(0, 6.28); r = [q for q in np.arange(6, 18, .1) if lake(math.cos(a) * q, math.sin(a) * q) > .985]
    if r: x, y = math.cos(a) * r[0], math.sin(a) * r[0]; put(boulder(f's{i}', rock, 200 + i, (rr(.1, .3), rr(.09, .24), rr(.07, .16)), 8, .06, 4), (x, y, WL + .02), (0, 0, rr(0, 6)), layer='low')
# drowned columns and a fallen trunk
def shaft(name, H, R, sd): 
    m, n = 300, 260; T_, S_ = np.meshgrid(np.arange(m) / m * 2 * PI, np.linspace(0, 1.12, n)); inn = np.clip((S_ - 1) / .12, 0, 1); z = np.minimum(S_, 1) * H; x, y = np.cos(T_), np.sin(T_); P = np.stack([x * R, y * R, z], -1); r = R - .03 * (.5 - .5 * np.cos(T_ * 18)) ** 1.5 + .03 * fbm(P * 1.7 + sd, 5) + .013 * ridged(P * 4 + sd, 3) - .07 * sstep(.25, .5, fbm(P * 1.4 + sd * 3, 4)); 
    for a in (.35, H - .5): r += .05 * np.exp(-((z - a) / .06) ** 2) + .035 * np.exp(-((z - a - .16) / .05) ** 2)
    top = H - .3 * (.5 * x + .5 * noise(P3(x * 2, y * 2, sd))) - .1; z = np.where(S_ <= 1, np.minimum(z, top), top + inn * .1 * noise(P3(x * inn * 3, y * inn * 3, sd))); r = r * (1 - inn) * np.where(S_ <= 1, 1 - .12 * sstep(-.12, 0, z - top), .88); return mesh(name, np.stack([x * r, y * r, z], -1).reshape(-1, 3), grid(m, n, True), old)
for i, (x, y, h_, L) in enumerate([(8.4, 7.6, 1.9, 'colA'), (10.2, 3.9, .85, 'low'), (-8.2, 8.0, 1.2, 'colB')]): put(shaft(f'sh{i}', h_ + .5, .56, i + 1), (x, y, WL - .5), (.03 * i, -.04 + .03 * i, i), layer=L); taken.append((x, y, .7))
cells.update(colA=6.9, colB=7.3); put(shaft('lying', 2.6, .54, 7), (4.9, 8.5, WL + .08), (PI / 2, .12, 1.25), layer='low'); taken.append((6.2, 8.3, 1.2))
q = tube([(-13.5, 8.2, .5), (-11.4, 7.0, .1), (-9.6, 5.9, -.3), (-8.0, 5.2, -.62)], [.5, .44, .36, .22], 170, 44, .16, 9); put(mesh('log', q[0], q[1], bark, q[2]), layer='log'); cells['log'] = 5.0; taken += [(-12.5, 7.6, .8), (-10.5, 6.4, .7)]
trunk(bark, terr, -15.4, 12.6, 1.1, 3, 'treeL', 9); trunk(bark, terr, 16.2, 9.4, 1.0, 4, 'treeR', 14, 7, (.5, .4)); cells.update(treeL=11.4, treeR=8.2); taken += [(-15.4, 12.6, 2.1), (16.2, 9.4, 1.9)]
for i, (p, a, b) in enumerate([([(15.4, 8.6, None), (13.6, 7.9, None), (12.0, 7.6, None), (10.6, 6.9, -.35), (9.6, 6.0, -.6)], .28, .05), ([(15.6, 8.2, None), (14.4, 5.6, None), (12.8, 4.0, None), (11.0, 3.0, -.4), (10.2, 2.4, -.7)], .24, .05), ([(-14.7, 11.6, None), (-12.4, 10.4, None), (-10.0, 9.6, None), (-7.8, 9.0, -.4), (-6.6, 8.3, -.65)], .3, .05), ([(16.2, 8.0, None), (15.8, 4.2, None), (14.8, 1.8, None)], .22, .05), ([(-15.8, 11.4, None), (-15.6, 7.6, None), (-14.6, 6.2, None), (-12.0, 2.4, -.3), (-11.0, 1.4, -.7)], .24, .05)]): bark_root(bark, terr, p, a * 1.55, b * 1.6, 20 + i)
wild = Wild(G, terr, out_, taken); wild.cells = cells; wild.k = 1.28; rim = lambda x, y: float(np.exp(-((lake(x, y) - 1.14) / .1) ** 2)); BOX = (-21, -10, 21, 17)
wild.sow('banana', 8, (-21, -9, -14.5, 14), (.85, 1.2), 1., keep=True); wild.sow('banana', 8, (14.5, -9, 21, 14), (.85, 1.2), 1., keep=True); wild.sow('banana', 6, (-11, 11.5, 13, 16), (.9, 1.2), 1., keep=True)
for k, n, sc, r in [('taro', 34, (.75, 1.2), .5), ('split', 10, (.8, 1.1), .6), ('fern', 60, (.6, 1.2), .4), ('palm', 9, (.9, 1.3), .7), ('broad', 16, (.6, 1.1), .4)]: wild.sow(k, n, BOX, sc, r, rim, True)
wild.sow('bush', 46, BOX, (.9, 1.8), .5, lambda x, y: float(sstep(1.3, 1.5, lake(x, y)))); wild.sow('grass', 150, BOX, (.6, 1.2), .05, lambda x, y: float(np.exp(-((lake(x, y) - 1.04) / .05) ** 2))); wild.sow('cover', 420, BOX, (.8, 1.5), .2); wild.sow('clover', 200, BOX, (.7, 1.3), .1); wild.sow('dead', 80, BOX, (.8, 1.2), .2); wild.sow('few', 90, BOX, (.8, 1.2), .1)
for i in range(400): # reeds with their feet in the water, in stands
    x, y = rr(-16, 16), rr(-9, 11); k = float(lake(x, y))
    if .93 < k < 1.02 and float(noise(P3(x, y) * .5 + 7)) > .12: wild.plant('tall', x, y, rr(.7, 1.15), WL - .1, .1)
cream = m_leaf('cream', 0xcfc3a4, 0xe0d8c0, 0xe0d8c0, .5, .4, .0); lot = lotus('lotus', cream)
for cx, cy, n, sp in [(-9.7, -3.4, 22, 1.1), (9.6, .9, 18, .9), (-9.4, 2.9, 12, .8), (8.7, -4.9, 16, .9), (1.6, 8.5, 18, 1.1), (-5.6, 8.1, 10, .7), (-6.9, -6.4, 9, .7), (3.4, -8.0, 8, .8)]:
    pads = []
    for i in range(n * 6):
        if len(pads) >= n: break
        x, y, r = cx + rng.normal() * sp, cy + rng.normal() * sp * .7, rr(.14, .4)
        if math.hypot(x, y) < 7.5 + r or lake(x, y) > .97 or any(math.hypot(x - a, y - b) < (r + c) * .92 for a, b, c in pads): continue
        pads.append((x, y, r)); put(lily(f'ly{cx}{i}', M['taro'], r), (x, y, WL + .006), (0, 0, rr(0, 6)), layer='low')
    for x, y, r in pads[:max(1, n // 9)]: put(lot, (x + r * .9, y - .05, WL + .01), (0, 0, x), rr(.85, 1.2), 'low')
for i in range(60): a, r = rr(0, 6.28), rr(7.6, 10); put(G['few'][i % 5], (math.cos(a) * r, math.sin(a) * r * .85, WL + .004), (0, 0, a * 7), rr(.4, .7), 'low') if lake(math.cos(a) * r, math.sin(a) * r * .85) < .95 else 0
sh = Shade(SUN)
for i in range(50): a = rng.random(); sh.at(*[(rr(-19, -10), rr(-8, 11)), (rr(-13, 13), rr(9, 13)), (rr(11, 18), rr(-7, 11)), (rr(-12, 12), rr(-10, -8))][0 if a < .4 else 1 if a < .7 else 2 if a < .92 else 3], rr(.5, 1.), rr(9, 13))
for x, y, k in [(-5.6, 2.9, .45), (4.9, -4.0, .4), (3.4, 5.4, .4)]: sh.at(x, y, k, 14)
sun(SUN, 0xffd3a0, 6.6, 1.9, (0x86a6ac, .95), 0x3c4628); st = Stage('lagoon', lambda x, y: np.maximum(terr(x, y), WL), lambda uv: (morning(uv[..., 0], uv[..., 1], .75)[0], np.array([.50, .56, .36])), 1.2, (12, 12) if MODE == 'draft' else (22, 22), .75 if MODE == 'draft' else 1.); print('scene ready', len(bpy.context.scene.objects), flush=True)
if MODE == 'preview': st.beauty(os.path.join(TMP, 'lagoon_preview.jpg'), 20, .5)
else:
    a = st.top(2 * S, 2 * S, 0, 0, 1792, lambda o: o.get('L') == 'plat', 'top'); top = grade(a, st.exp)
    for o in wall(300, True): pass
    only(lambda o: o.get('L') == 'strip'); cam = camera((2 * PI * 7, 300 + PI * 7, 0)); cam.location = (300 + PI * 7, -20, -.63); cam.rotation_euler = (PI / 2, 0, 0); PH = 244; b = render(os.path.join(st.dir, 'strip'), cam, 1792 * 2, round(1792 * 2 * 1.3 / (2 * PI * 7)), 16); b[..., :3] /= np.maximum(b[..., 3:], .3); an = (np.arange(b.shape[1]) + .5) / b.shape[1] * 2 * PI; lit = 1. + 2.6 * np.maximum(0, (np.cos(an) * SUN[0] + np.sin(an) * SUN[1])); b[..., :3] *= lit[None, :, None] * np.array([1.05, 1., .92]); strip = np.asarray(Image.fromarray(grade(b, st.exp)).resize((1792, 256), Image.LANCZOS)); im = Image.fromarray(np.vstack([top, strip])); im.save(os.path.join(st.dir, 'plat.png')); t = st.g.mat(st.g.tex(im, 'WEBP', 86), 'platform'); k = 1792 / 2048
    ga = np.zeros((8, 128, 4), np.uint8); gx = np.linspace(0, 1, 128); ga[..., :3] = (6, 10, 7); ga[..., 3] = (np.exp(-gx * 3.2) * (1 - gx) * 235).astype(np.uint8); sh_t = st.g.mat(st.g.tex(Image.fromarray(ga), 'WEBP', 90), 'shade', True, True); n = 128; th = np.arange(n + 1) / n * 2 * PI; c_, s_ = np.cos(th), np.sin(th)
    for r0, r1, name in RINGS:
        Vs, Us, Fs, cnt = [], [], [], 0; topuv = lambda x, y: np.stack([(x + S) / (2 * S), 1 - k + k * (y + S) / (2 * S)], -1); sv = lambda z: (1 - k) * np.clip((z + 1.28) / 1.3, .02, .985)
        rows = [(r0 + .012 if r0 else .001, 0), (r1 - .03, 0)]; A = [topuv(c_ * r, s_ * r) for r, z in rows]
        for (r, z), u in zip(rows, A): Vs.append(P3(c_ * r, s_ * r, z)); Us.append(u)
        Fs.append(grid(n + 1, 2)[:, ::-1]); cnt = 2 * (n + 1)
        for r, z in [(r1 - .03, 0), (r1 - .012, -.018), (r1 - .004, -.05), (r1 - .004, -1.25)]: Vs.append(P3(c_ * r, s_ * r, z)); Us.append(np.stack([th / (2 * PI), np.full(n + 1, sv(z))], -1))
        Fs.append(grid(n + 1, 4)[:, ::-1] + cnt); cnt += 4 * (n + 1)
        if r0:
            for r, z in [(r0 + .004, -1.25), (r0 + .012, 0)]: Vs.append(P3(c_ * r, s_ * r, z)); Us.append(np.stack([th / (2 * PI), np.full(n + 1, sv(z))], -1))
            Fs.append(grid(n + 1, 2)[:, ::-1] + cnt); cnt += 2 * (n + 1)
        st.g.add(name, np.concatenate(Vs), np.concatenate(Fs), np.concatenate(Us), t); i = RINGS.index((r0, r1, name)); V = np.concatenate([P3(c_ * (r1 - .1), s_ * (r1 - .1), WL + .02), P3(c_ * (r1 + .75) + .3, s_ * (r1 + .75) - .18, WL + .02)]); U = np.concatenate([np.stack([0 * th, th * 0 + .5], -1), np.stack([0 * th + 1, th * 0 + .5], -1)]); st.g.add(f'shade{i}', V, grid(n + 1, 2)[:, ::-1], U, sh_t); nd = st.g.j['nodes']; nd[-2]['children'] = [len(nd) - 1]; st.g.j['scenes'][0]['nodes'].pop()
    for o in plat: o.hide_render = True
    st.ground(.3, water=WL); st.cards(cells); st.save(); st.gimg.save(os.path.join(st.dir, 'ground.jpg')); st.atlas.save(os.path.join(st.dir, 'atlas.png'))
