# The things that stand or roll in the arenas and have to bear a close look: the great boulder of Run For It, its fallen trunks, the flags of the camp.
#   python arena_props.py rock                  sculpts the boulder (numpy alone): two pictures and a shape in arena/chase, taken in by arena_chase.py pack
#   python arena_props.py logs [samples]        three trunks, modelled fine, light and all baked onto simple ones
#   python arena_props.py flags [samples]       the cloths of the camp
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
from arena_kit import _h
lin = lambda k: np.array(srgb(k)[:3], np.float32)
mix = lambda a, b, k: a * (1 - np.asarray(k)[..., None]) + b * np.asarray(k)[..., None]
def to8(C): return (np.clip(np.where(C <= .0031308, C * 12.92, 1.055 * np.maximum(C, 1e-6) ** (1 / 2.4) - .055), 0, 1) * 255).astype(np.uint8)
def folder(n): d = os.path.join(TMP, n); os.makedirs(d, exist_ok=True); return d
def cells(p, sd=0):
    """for every point the distance to the nearest and the second nearest seed of a loose heap of cells, and that nearest cell's own number 0..1"""
    p = np.asarray(p, float); i0 = np.floor(p).astype(int); b1 = np.full(p.shape[:-1], 9.); b2 = b1.copy(); who = np.zeros_like(b1)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                i = i0 + [dx, dy, dz]; h = [_h(i[..., 0] + sd * 7, i[..., 1], i[..., 2] + k * 101) for k in range(4)]; d = np.sqrt(sum((i[..., k] + .15 + .7 * h[k] - p[..., k]) ** 2 for k in range(3))); new = d < b1; b2 = np.where(new, b1, np.minimum(b2, d)); who = np.where(new, h[3], who); b1 = np.where(new, d, b1)
    return b1, b2, who
def blur(a, k):
    for ax in (0, 1): q = np.cumsum(np.pad(a, [(k + 1, k) if i == ax else (0, 0) for i in (0, 1)], 'edge'), ax); m = q.shape[ax]; a = (np.take(q, range(2 * k + 1, m), ax) - np.take(q, range(m - 2 * k - 1), ax)) / (2 * k + 1)
    return a

# ---------------------------------------------------------------- the boulder
R = 2.55
AX = [((1, 0, 0), (0, 1, 0), (0, 0, 1)), ((-1, 0, 0), (0, -1, 0), (0, 0, 1)), ((0, 1, 0), (-1, 0, 0), (0, 0, 1)), ((0, -1, 0), (1, 0, 0), (0, 0, 1)), ((0, 0, 1), (1, 0, 0), (0, 1, 0)), ((0, 0, -1), (1, 0, 0), (0, -1, 0))]
def stone():
    """the plan of the rock, drawn once: its flat faces, the breaks that run right round it, the scars where pieces came off"""
    g = np.random.default_rng(21); faces = [(unit(g.normal(size=3)), g.uniform(.905, .955)) for _ in range(17)] + [(unit(g.normal(size=3)), g.uniform(.955, .98)) for _ in range(22)]
    breaks = [(unit([.25, .9, .35]), .16, .017), (unit([-.8, .2, .55]), -.30, .013), (unit([.55, -.35, .75]), .36, .015), (unit([.1, .35, -.93]), .22, .010)]
    scars = [(unit(g.normal(size=3)), g.uniform(.10, .26), g.uniform(.012, .026)) for _ in range(64)]; return faces, breaks, scars
def shape(d, plan):
    """how far the surface is from the middle (1 = R), and what it is made of there"""
    faces, breaks, scars = plan; w = d + .045 * np.stack([fbm(d * 2.3 + k * 17, 4) for k in range(3)], -1); r = 1.004 + .03 * fbm(d * 1.2 + 4, 3); tilt = 0 * r
    for i, (c, k) in enumerate(faces): # flat faces, each a little rough, meeting in worn edges
        t = d @ c; cut = np.where(t > .5, k / np.maximum(t, .5) + .010 * fbm(w * 3.1 + i * 5, 4), 9.); tilt = np.where(cut < r, i * .37 % 1, tilt); r = -np.logaddexp(-r * 170, -cut * 170) / 170
    # layers in the stone: thin ledges that come and go
    lay = unit([.18, .92, .30]); q = (w @ lay) * 15 + 1.1 * fbm(d * 1.7 + 60, 3); f = q % 1; ledge = sstep(.02, .30, f) * sstep(1., .86, f); some = sstep(-.05, .30, fbm(d * 1.5 + 90, 3)); r = r - .011 * some * (1 - ledge) * sstep(.3, .7, np.abs(np.sin(np.floor(q) * 12.9)))
    crack = 0 * r; lip = 0 * r
    for i, (c, k, deep) in enumerate(breaks): # one half has slipped a finger's width against the other
        s = w @ c - k + .05 * fbm(d * 3.5 + i * 23, 5); live = sstep(-.28, .02, fbm(d * .9 + i * 31 + 3, 2) + .10); a = np.abs(s); v = np.exp(-(a / (.006 + deep * .42)) ** 1.6) * live; crack = np.maximum(crack, v); lip = np.maximum(lip, np.exp(-((a - .034) / .022) ** 2) * live); r = r - deep * 3.1 * v - .010 * np.exp(-(a / .055) ** 2) * live + .006 * np.tanh(s * 40) * live * np.exp(-(a / .30) ** 2)
    b1, b2, who = cells(w * 2.1 + 3.3, 4); e = b2 - b1; fine = sstep(.052, .0, e) * sstep(-.02, .22, fbm(d * 1.6 + 140, 3)); crack = np.maximum(crack, fine * .75); r = r - .013 * fine - .006 * sstep(.13, .0, e) * sstep(-.02, .22, fbm(d * 1.6 + 140, 3))
    fresh = 0 * r
    for i, (c, a, deep) in enumerate(scars): # shells broken out, their rim sharp on one side
        t = np.arccos(np.clip(d @ c, -1, 1)) + .12 * a * noise(d * 9 + i); u = t / a; inn = u < 1; bowl = deep * np.maximum(0, 1 - u ** 2) ** .75 * (1 + .5 * noise(d * 13 + i)); hit = inn & (bowl > .001); r = np.where(hit, r - bowl, r); fresh = np.where(hit, np.maximum(fresh, sstep(1.0, .86, u) * (.45 + .55 * (i % 3 == 0))), fresh)
    r = r + .0065 * fbm(d * 7, 5) + .0030 * ridged(d * 19, 3) + .0024 * fbm(d * 46, 4) - .010 * sstep(.30, .52, fbm(d * 6.1 + 60, 4)); return r, dict(crack=crack, lip=lip, fresh=fresh, face=tilt, layer=f)
def dirs(ax, t):
    a, b = np.meshgrid(t, t); a, b = np.tan(a * PI / 4), np.tan(b * PI / 4); o, u, v = map(np.array, ax); return unit(o + a[..., None] * u + b[..., None] * v)
def open_sky(r, step):
    """how much of the sky each point sees, 0..1: how high the ground around it rises, in sixteen directions"""
    H, W = r.shape; tot = 0 * r
    for k in range(16):
        a = k / 16 * 2 * PI; top = 0 * r
        for s in (1, 2, 3, 5, 8, 13, 21, 34, 55): dx, dy = round(math.cos(a) * s), round(math.sin(a) * s); l = math.hypot(dx, dy) * step; q = np.roll(r, (-dy, -dx), (0, 1)) - r + l * l / 2 / 1.0; top = np.maximum(top, q / np.hypot(q, l))
        tot += 1 - np.clip(top, 0, 1)
    return tot / 16
def side(job):
    """one of the six sides of the boulder"""
    i, n, N = job; ax = AX[i]; plan = stone(); m = 72; pad = 4 / n; px = 2 * (1 + pad) / n; step = px * PI / 4; t = (np.arange(-m, n + m) + .5) * px - 1 - pad; t0 = time.time()
    d = dirs(ax, t); r0, what = shape(d, plan); low = blur(r0, 30) - r0; mid = blur(r0, 9) - r0 # where rain would stay: hollows, and the lee of the ledges
    q = d + .07 * np.stack([noise(d * 4 + 5), noise(d * 4 + 25), noise(d * 4 + 45)], -1); want = 1.15 * fbm(q * 1.15 + 81, 4) + .22 * fbm(d * 8 + 2, 3) + np.clip(low, -.03, .05) * 9 + np.clip(mid, -.012, .03) * 14 - .10 * what['crack'] - .16 * what['fresh'] - .15; moss = sstep(.0, .13, want)
    b1, _, who = cells(d * 11 + .25 * np.stack([noise(d * 21 + k * 9) for k in range(3)], -1), 1); b3, _, _ = cells(d * 34, 2); cush = np.sqrt(np.clip(1 - (b1 / .78) ** 2, 0, 1)); tuft = np.sqrt(np.clip(1 - (b3 / .8) ** 2, 0, 1)); fuzz = fbm(d * 95, 2)
    r = r0 * (1 - moss) + (blur(r0, 3) + .005 + .016 * cush * moss + .0045 * tuft + .0022 * fuzz) * moss; P = d * r[..., None]; nn = unit(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))); nn *= np.sign((nn * d).sum(-1, keepdims=True)); sky = open_sky(r, step); keen = np.clip((r - blur(r, 3)) * 60, -1, 1); edge = np.clip((r0 - blur(r0, 8)) * 42, 0, 1) * (1 - moss)
    big = sstep(-.35, .35, fbm(d * 1.5 + 12, 4)); grain = fbm(d * 26, 5); spot = sstep(-.3, .5, fbm(d * 8 + 3, 5)); col = mix(lin(0x6e6457), lin(0xa89a84), big); col = mix(col, lin(0xb3a68e), .42 * spot); col = col * (.84 + .34 * what['face'])[..., None]; col = mix(col, lin(0x7a5c40), .42 * sstep(.05, .4, fbm(d * np.array([1.6, 3.6, 1.6]) + 33, 4))) # iron in the stone
    col = mix(col, lin(0x54504a), .35 * sstep(.62, .9, what['layer']) * sstep(-.05, .3, fbm(d * 1.5 + 90, 3))); col = mix(col, lin(0xc6b89c), .50 * what['fresh']); col = mix(col, lin(0xcdbfa4), .55 * edge); col = col * (1 + .30 * grain + .16 * fbm(d * 70, 3))[..., None]
    for f, sd, k, c in ((7.5, 5, .30, 0xc2c4ae), (15., 6, .24, 0xb9b793), (24., 7, .16, 0xd6d6c4)): l1, _, lw = cells(d * f + .10 * noise(d * f * 2.2)[..., None], sd); on = (lw < k) * sstep(-.1, .25, fbm(d * 1.9 + sd * 3, 3)); ringed = .75 + .25 * sstep(.16, .26, l1); col = mix(col, lin(c) * ringed[..., None], .62 * on * sstep(.33, .27, l1) * (1 - what['fresh'] * .7)) # lichen in round spots
    col = col * (1 - .80 * what['crack'] * (1 - moss))[..., None]; tone = np.clip(.42 * cush + .38 * tuft + .30 * sstep(-.5, .6, fuzz) + .22 * fbm(d * 3 + 8, 3) - .1, 0, 1); mc = mix(lin(0x2a2d18), lin(0x74713c), tone); mc = mix(mc, lin(0x8a7434), .55 * sstep(.1, .45, fbm(d * 4.2 + 71, 3))); col = mix(col, mc, moss); col = mix(col, lin(0x2e2a1e), .5 * sstep(.0, .5, moss) * sstep(1., .5, moss)) # damp stone along the edge of the moss
    col = col * (np.clip(sky, 0, 1) ** 1.5 * 1.25 * (1 + .38 * keen))[..., None]; s_ = slice(m, m + n); y, x = divmod(i, 3); at = (slice(y * n, y * n + n), slice(x * n, x * n + n)); c_ = col[s_, s_]; b8 = (np.stack([nn[..., 0], nn[..., 2], -nn[..., 1]], -1) * .5 + .5)[s_, s_]
    # the simple shape: the same surface without what is finer than its own net
    e = dirs(ax, np.linspace(-1, 1, N)); T_ = np.linspace(-1, 1, N); smooth = blur(r, 4); jj = (T_ + 1 + pad) / px - .5 + m; j0 = np.floor(jj).astype(int); f_ = jj - j0; G = lambda a: a[j0][:, j0] * np.outer(1 - f_, 1 - f_) + a[j0 + 1][:, j0] * np.outer(f_, 1 - f_) + a[j0][:, j0 + 1] * np.outer(1 - f_, f_) + a[j0 + 1][:, j0 + 1] * np.outer(f_, f_); q = e * G(smooth)[..., None] * R; tt = np.linspace(0, 1, N); a_, b_ = np.meshgrid(tt, tt); k0, k1 = pad / (1 + pad) / 2, 1 - pad / (1 + pad) / 2
    F = grid(N, N) + i * N * N; nr = np.cross(q[0, 1] - q[0, 0], q[1, 0] - q[0, 0]) @ e[0, 0]; print('side', i, round(time.time() - t0), 's', flush=True)
    return at, c_.astype(np.float32), b8.astype(np.float32), q, F if nr > 0 else F[:, ::-1], np.stack([(x + k0 + (k1 - k0) * a_) / 3, 1 - (y + k0 + (k1 - k0) * b_) / 2], -1).reshape(-1, 2), e.reshape(-1, 3)
def rock(n=512, N=38):
    """2.55 m, round enough to roll, scarred enough to be seen rolling. Two pictures: its colours with the shade of its own hollows, and the lie of its surface; the game's lamps light it"""
    n = int(n); C, B = np.zeros((2 * n, 3 * n, 3), np.float32), np.zeros((2 * n, 3 * n, 3), np.float32); Vs, Fs, Us, Ns = [], [], [], []
    import multiprocessing as mp
    with mp.get_context('fork').Pool(3) as pool:
        for at, c_, b_, q, F, U, e in pool.map(side, [(i, n, N) for i in range(6)], 1): C[at] = c_; B[at] = b_; Vs.append(q); Fs.append(F); Us.append(U); Ns.append(e)
    V = np.concatenate([q.reshape(-1, 3) for q in Vs]); key = np.round(np.concatenate(Ns) * 1e4).astype(int); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); cnt = np.bincount(inv); V = np.stack([np.bincount(inv, V[:, k]) / cnt for k in range(3)], -1)[inv] # no gaps where two sides meet
    d = folder('chase'); Image.fromarray(to8(C)).save(os.path.join(d, 'rock.png')); Image.fromarray((np.clip(B, 0, 1) * 255).astype(np.uint8)).save(os.path.join(d, 'rockn.png')); np.savez(os.path.join(d, 'rock.npz'), V=V, F=np.concatenate(Fs), U=np.concatenate(Us), N=np.concatenate(Ns)); print('rock', len(V), len(np.concatenate(Fs)) * 2, 'triangles; radius', np.linalg.norm(V, axis=1).min().round(3), np.linalg.norm(V, axis=1).max().round(3))

# ---------------------------------------------------------------- the fallen trunks
# All three lie the same way, are as long and as high as each other (that is what the jump is measured by) and differ in everything else: 0 an old oak, 1 a hollow one that sheds its bark, 2 a slim twisted one with lianas.
HALF, SEG, N_, M_, CAP = 2.60, 24, 960, 528, 110
W, HH, CAPPX = 1024, 672, 224 # one trunk's picture: its skin on top, below it the front end and the back end
def m_shown(name='shown', rough=.86):
    """colours as they were worked out per point"""
    t = Mat(name); return t.done(t.pbr(t.attr('Col').outputs['Color'], rough, None, .22))
def coloured(name, V, F, col, mat, uv=None):
    me = mesh(name, V, F, mat, uv); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([col, np.ones((len(col), 1))], 1).astype(np.float32).ravel()); return me
def fallen(kind):
    """skin and two broken ends: points, colours, places in the picture, and the simple shape through a few of the same points"""
    g = np.random.default_rng(50 + kind); s = np.linspace(0, 1, N_)[:, None]; th = (np.arange(M_ + 1) / M_ * 2 * PI)[None]; c, z = np.cos(th), np.sin(th); y0 = (2 * s - 1) * HALF; tw = [0., .05, .42][kind] * y0; q = np.stack(np.broadcast_arrays(np.cos(th + tw), np.sin(th + tw), y0), -1); fr, bk = sstep(.17, .0, s), sstep(.86, 1., s)
    R0 = [.385, .392, .345][kind] * (1 + .05 * noise(np.stack([0 * s, 0 * s, s * 5 + kind * 9], -1))); r = R0 * (1 + [.07, .06, .10][kind] * fbm(q * [1.3, 1.3, .9] + kind * 20, 3)); hue = fbm(q * [2., 2., .8] + 7, 4)
    # the bark
    b1, b2, who = cells(q * [[3.4, 3.4, 1.5], [4.4, 4.4, 2.1], [2.2, 2.2, .5]][kind] + [.16, .42, .16][kind] * np.stack([fbm(q * [3, 3, 1.4] + k * 9, 3) for k in range(3)], -1), kind); e = b2 - b1; plate = sstep(.0, [.34, .28, .5][kind], e); fibre = fbm(q * [15, 15, 1.7] + 4, 5); fine = fbm(q * [34, 34, 7.], 4)
    if kind == 0: # long ridges that part and meet again, cracked across here and there
        w = q + .10 * np.stack([fbm(q * [3, 3, 1.2] + k * 9 + 40, 3) for k in range(3)], -1); n1, n2 = np.abs(fbm(w * [3.6, 3.6, .62] + 11, 2)), np.abs(fbm(w * [6.8, 6.8, 1.15] + 51, 2)); across = sstep(.10, .0, np.abs(noise(w * [2.6, 2.6, 5.2] + 91))) * sstep(-.1, .25, noise(q * [2.2, 2.2, 1.6] + 13)); plate = np.clip(np.minimum(sstep(.0, .15, n1), .35 + .65 * sstep(.0, .11, n2)) - .55 * across, 0, 1); r = r - .062 * (1 - plate) + .016 * fibre + .009 * fine; col = mix(lin(0x241c16), lin(0x7d6d58), plate * (.75 + .35 * hue)); col = mix(col, lin(0xa39480), .45 * sstep(.0, .5, fibre) * plate)
    if kind == 1:
        off = sstep(-.02, .06, fbm(q * [1.1, 1.1, .55] + 31, 4) + .04 * who + .03); lip = np.exp(-((off - .5) / .3) ** 2); bare = fbm(q * [9, 9, .7] + 60, 5); r = r + (1 - off) * (.030 - .040 * (1 - plate) + .010 * fibre) + off * (-.022 + .010 * bare + .003 * fine); skin = mix(lin(0x33281f), lin(0x7c6b56), plate * (.5 + .5 * who)); wood = mix(lin(0x8a7252), lin(0xc4ac84), sstep(-.35, .4, bare)); wood = mix(wood, lin(0x5e4a34), .6 * sstep(.22, .5, fbm(q * [5, 5, 2.4] + 90, 4))); col = mix(skin, wood, off) * (1 - .45 * lip)[..., None]
    if kind == 2: flute = np.cos((th + tw) * 5 + .8 * noise(q * [1, 1, .5])); r = r * (1 + .055 * flute) - .012 * (1 - plate) + .006 * fibre + .003 * fine; col = mix(lin(0x4e4336), lin(0x9b8a70), sstep(-.6, .6, flute + .8 * fibre)); ringy = sstep(.80, .97, np.sin(y0 * 34 + 3 * noise(q * [2, 2, 3.]))) * sstep(-.1, .3, noise(q * [3, 3, 2.] + 8)); col = mix(col, lin(0xb7a688), .45 * ringy); r = r + .004 * ringy
    col = col * (1 + .22 * hue + .30 * fine)[..., None]
    # what grows or sticks out: a stump of a branch, shelves of fungus, lianas
    def lump(a0, y_, wa, wy): d = (th - a0 + PI) % (2 * PI) - PI; return d * R0 / wa, (y0 - y_) / wy
    if kind == 0:
        for a0, y_, k in ((2.52, -.62, .085), (.62, 1.1, .075)): u, v = lump(a0, y_, k, k); d = np.hypot(u, v) + .10 * noise(q * 9); on = sstep(1.12, .96, d); r = r + .05 * np.exp(-(d / 1.7) ** 2) + on * (.17 + .03 * noise(q * [40, 40, 24.])); col = mix(col, mix(lin(0x5a3f28), lin(0xb98f5e), .5 + .5 * np.sin(d * 21)), on * sstep(.98, .80, d))
    shelf = 0 * r
    if kind == 1:
        for a0, y_, k in ((2.62, -1.7, 1.15), (2.42, -1.42, .9), (2.86, -1.30, .8), (.55, -.9, 1.1), (.78, -.62, .85), (.40, -.55, .7), (2.7, .75, 1.), (2.45, 1.0, .7), (.62, 1.5, .9)):
            sgn = 1 if a0 > PI / 2 else -1; u, v = lump(a0, y_, .055 * k, .15 * k); v0 = u * sgn; half = np.sqrt(np.clip(1 - v ** 2, 0, 1)); thick = sstep(-.62, -.42, v0) * sstep(.60, .10, v0) * sstep(0, .25, half); r = r + .135 * k * half * thick; band = .5 + .5 * np.sin(half * 17); shelf = np.maximum(shelf, sstep(.1, .5, half * thick)); col = mix(col, mix(mix(lin(0x7a4a28), lin(0xb98148), band), lin(0xe6d3ac), sstep(.55, .25, half)), sstep(.05, .35, half * thick))
    if kind == 2:
        for a0, tu, k in ((.4, 1.55, .034), (3.0, -1.15, .026), (1.9, 1.9, .020)): d = ((th - a0 - tu * y0 - .25 * np.sin(y0 * 2.3 + a0) + PI) % (2 * PI) - PI) * R0 / math.sqrt(1 + (tu * .35) ** 2); h = np.sqrt(np.clip(1 - (d / k) ** 2, 0, 1)); on = np.abs(d) < k; r = np.where(on, r + k * 1.5 * h, r); col = mix(col, mix(lin(0x4a3a22), lin(0x8f7a4c), .5 + .5 * np.sin(y0 * 60 + d * 90)), on * 1.); col = col * (1 - .55 * np.exp(-((np.abs(d) - k) / .016) ** 2) * ~on)[..., None]
    # moss on the upper side, thick where water stays
    lie = [.17, -.06, .02][kind]; want = .62 * z + .85 * fbm(q * [1.6, 1.6, .85] + 70 + kind * 9, 4) + .25 * fbm(q * [7, 7, 5.], 3) + .20 * (1 - plate) - .62 + lie; moss = sstep(.0, .16, want) * (1 - shelf) * (1 - .8 * fr * (kind != 2)); m1, _, mw = cells(q * [6.5, 6.5, 16 * .16 * 6.5] + .5 * np.stack([noise(q * [7, 7, 18.] + k * 5) for k in range(3)], -1), 11); cush = np.sqrt(np.clip(1 - (m1 / .8) ** 2, 0, 1)); tuft = fbm(q * [26, 26, 26 * .4], 3); r = r + moss * (.012 + .018 * cush + .013 * tuft); mc = mix(mix(lin(0x20230f), lin(0x57582c), np.clip(.45 * cush + .45 * tuft + .2 * mw + .1, 0, 1)), lin(0x6e5c2c), .5 * sstep(.05, .4, fbm(q * 2.2 + 44, 3))); col = mix(col, mc, moss); col = mix(col, lin(0x3a2f20), .55 * sstep(-.55, -.95, z)) # earth below
    # the ends: staves that broke at different lengths. Straight from one edge of the simple shape to the next, so that both have the same outline
    def staves(k, big):
        h = g.uniform(0, 1, SEG) ** 1.6 * big; h[g.integers(0, SEG, 5)] = big; h = h if kind != 2 else big * (.12 + .5 * (.5 + .5 * np.cos(np.arange(SEG) / SEG * 2 * PI - 1.2 + k))) + g.uniform(0, .07, SEG); return h, np.interp(np.arange(M_ + 1) / M_ * SEG, np.arange(SEG + 1), np.append(h, h[0]))[None]
    hf, tf = staves(0, [.34, .30, .34][kind]); hb, tb = staves(1, .26); y = y0 - tf * fr ** 1.5 + tb * bk ** 1.5; r = r * (1 - .10 * fr * (kind != 1) - .10 * bk); raw = sstep(.55, .95, fr + .35 * fbm(q * [12, 12, 1.4] + 77, 4)) * sstep(.02, .2, tf / .34); col = mix(col, mix(lin(0x6b4a2c), lin(0xc09a68), sstep(-.4, .4, fibre)), .8 * raw * (1 - moss))
    cz = [.375, .380, .352][kind]; V = np.stack([r * c, y, cz + r * z * [1., 1., 1.][kind]], -1); V[..., 2] = np.maximum(V[..., 2], -.04); uv = np.stack(np.broadcast_arrays(.004 + .992 * s, (HH - CAPPX - 2 - (HH - CAPPX - 4) * th / (2 * PI)) / HH), -1); uv[..., 1] = 1 - uv[..., 1]
    out = [(V, col, uv, grid(M_ + 1, N_))]; ends = []
    for n, (i, sg) in enumerate(((0, -1), (N_ - 1, 1))):
        rim = V[i]; mid = np.array([rim[:-1, 0].mean(), 0, rim[:-1, 2].mean()]); k = np.linspace(1, 0, CAP)[:, None]; x_, z_ = mid[0] + (rim[None, :, 0] - mid[0]) * k, mid[2] + (rim[None, :, 2] - mid[2]) * k; p = np.stack([x_ * 21, z_ * 21, 0 * x_ + kind * 9 + n * 5], -1); p = p + .3 * noise(p * .4)[..., None]; d1, _, w_ = cells(p, 5); d2, _, w2 = cells(p * 2.7, 6); spike = w_ ** 2.2 * np.clip(1.15 - d1, 0, 1) + .35 * w2 ** 2 * np.clip(1.1 - d2, 0, 1); k_ = k + 0 * x_
        if kind == 2: lean = (tf if n == 0 else tb)[0]; inn = .10 + .30 * (z_ - mid[2]) * (1 if n == 0 else -1) + .08 * spike
        else: inn = -.05 + .15 * spike
        dark = 0 * k_
        if kind == 1: hole = sstep(.80, .60, k_ + .06 * noise(p * .3)); inn = inn * (1 - hole) - 1.25 * hole * sstep(.80, .35, k_); dark = hole
        w = k_ ** 7; yy = (rim[None, :, 1]) * w + sg * (HALF + inn) * (1 - w); rings = .5 + .5 * np.sin(k_ * 46 + 3 * noise(p * .2)); cc = mix(mix(lin(0x7d5532), lin(0xcaa06a), np.clip(.25 + .9 * w_, 0, 1)), lin(0x5a3a20), .35 * rings); cc = mix(cc, lin(0x3a2616), sstep(.62, .95, d1) * .75); cc = mix(cc, lin(0x8c6a48), .5 * sstep(.45, .1, k_)); cc = mix(cc, lin(0x34291f), sstep(.90, .97, k_)); cc = mix(cc, lin(0x1c120a), .9 * dark); cc = mix(cc, lin(0x55552a), .6 * sstep(.15, .4, fbm(p * .16 + 3, 3)) * sstep(.1, .8, k_) * (1 - dark))
        cu = np.array([(CAPPX * (.5 + n)) / W, (CAPPX * .5) / HH]); uvc = cu + np.stack([np.cos(th) * k * (CAPPX / 2 - 3) / W, np.sin(th) * k * (CAPPX / 2 - 3) / HH], -1); P = np.stack([x_, yy, z_], -1); out.append((P, cc, uvc, grid(M_ + 1, CAP))); ends.append((P, uvc))
    # the simple shape: rings close together at the front, where one looks
    si = (np.array([0, .035, .075, .12, .17, .215, .26, .305, .35, .395, .44, .485, .53, .575, .62, .665, .71, .755, .80, .85, .90, .945, 1.]) * (N_ - 1)).round().astype(int); tj = np.arange(SEG + 1) * (M_ // SEG); Vs, Us, Fs, n = [V[si][:, tj].reshape(-1, 3)], [uv[si][:, tj].reshape(-1, 2)], [grid(SEG + 1, len(si))], len(si) * (SEG + 1)
    for e_, (P, uvc) in enumerate(ends): ks = [(0, 20, 45, 75, CAP - 1), (0, 24, 45, 72, CAP - 1), (0, 14, 50, CAP - 1)][kind] if e_ == 0 else (0, 40, CAP - 1); Vs.append(P[list(ks)][:, tj].reshape(-1, 3)); Us.append(uvc[list(ks)][:, tj].reshape(-1, 2)); Fs.append(grid(SEG + 1, len(ks)) + n); n += len(ks) * (SEG + 1)
    return out, np.concatenate(Vs), np.concatenate(Us), Fs
def facing(V, F, away):
    """every side turned outward, squares cut in two, slivers dropped"""
    T_ = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]) if F.shape[1] == 4 else F; n = np.cross(V[T_[:, 1]] - V[T_[:, 0]], V[T_[:, 2]] - V[T_[:, 0]]); T_, n = T_[np.linalg.norm(n, axis=1) > 1e-7], n[np.linalg.norm(n, axis=1) > 1e-7]; bad = (n * away(V[T_].mean(1))).sum(1) < 0; T_[bad] = T_[bad][:, ::-1]; return T_
def logs(spp=48, only_=None):
    d = folder('chase')
    for kind in (0, 1, 2) if only_ is None else (only_,):
        begin(); seed(5 + kind); t0 = time.time(); parts, V, U, Fs = fallen(kind); m = m_shown(); im = bpy.data.images.new('bake', W, HH, float_buffer=True, alpha=True); node = m.node_tree.nodes.new('ShaderNodeTexImage'); node.image = im; m.node_tree.nodes.active = node; node.select = True; obs = []
        for i, (P, c, uv, F) in enumerate(parts):
            q = P.reshape(-1, 3); n = np.cross(q[F[:, 1]] - q[F[:, 0]], q[F[:, 2]] - q[F[:, 0]]); out = n * ((q[F].mean(1) - [0, 0, .38]) * [1, 0, 1] if i == 0 else [0, [0, -1, 1][i], 0]); F = F[:, ::-1] if out.sum() < 0 else F; obs.append(put(coloured(f'part{i}', q, F, np.clip(c, 0, 1).reshape(-1, 3), m, uv.reshape(-1, 2))))
        gm = m_earth('g', 0x907c5e, 0x6a5a42, .1); put(mesh('ground', [(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], np.array([[0, 1, 2, 3]]), gm, attr={'moss': np.zeros(4)}))
        # late sun from behind on the left, as in the painted path; the sky cool; a soft light from the camera's side so that the broken end reads
        sun(unit([-.66, .40, .64]), 0xffd2a0, 5.6, 2.2, (0xa8b8c8, 1.6), 0x6a5236); import mathutils; f = bpy.data.lights.new('fill', 'SUN'); f.energy = 2.8; f.color = srgb(0xf0dcc4)[:3]; f.angle = math.radians(40); o = bpy.data.objects.new('fill', f); bpy.context.scene.collection.objects.link(o); o.rotation_euler = mathutils.Vector((-.30, -.80, .52)).to_track_quat('Z', 'Y').to_euler()
        sc = bpy.context.scene; sc.cycles.samples = int(spp); bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]; print('built', round(time.time() - t0), 's', flush=True); bpy.ops.object.bake(type='COMBINED', margin=5, use_clear=True); a = np.empty(W * HH * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(HH, W, 4)[::-1]
        n = len(Fs[0]); ce = np.array([0, 0, .38]); T_ = [facing(V, Fs[0], lambda q: (q - ce) * [1, 0, 1]), facing(V, Fs[1], lambda q: 0 * q + [0, -1, 0]), facing(V, Fs[2], lambda q: 0 * q + [0, 1, 0])]; T_ = np.concatenate(T_); np.savez(os.path.join(d, f'log{kind}.npz'), a=a, V=V, F=T_, U=U); print('trunk', kind, len(V), 'points', len(T_), 'triangles, high', V[:, 2].max().round(3), 'wide', V[:, 0].min().round(3), V[:, 0].max().round(3), 'long', V[:, 1].min().round(3), V[:, 1].max().round(3), round(time.time() - t0), 's', flush=True)

# ---------------------------------------------------------------- the flags of the camp
NEST = [(-9, 4.6), (9, 4.6), (-9, -4.4), (9, -4.4), (0, 5.2)] # as in arena_camp.py
FW, FH, FLAG = 192, 288, (.94, 1.52) # one flag's picture, and the cloth in metres
def weave(U, V_, n):
    """a pattern of our own, laid thread by thread: steps, not curves. 0 = the plain cloth, 1 = the dark thread. And how much is left of the cloth: a fringe, worn sides, a tear"""
    g = np.random.default_rng(70 + n); X, Y = np.floor(U * 36), np.floor(V_ * 60); band = lambda a, b: (Y >= a) & (Y < b); d = lambda x, y, px, py: np.abs((x % px) - px / 2 + .5) + np.abs(y - py)
    k = band(4, 6) * 1. + band(8, 9) * .7 + band(44, 45) * .7 + band(47, 50) * 1.
    q = d(X, Y, 12, 26); mid = band(12, 41); k = k + mid * (((q < 1.6) | ((q >= 3.4) & (q < 5.2))) * 1. + ((q >= 7) & (q < 8.2)) * .55); q2 = np.minimum(d(X + 6, Y, 12, 14), d(X + 6, Y, 12, 38)); k = np.where(mid & (q2 < 3.1), np.maximum(k, .85 * (q2 >= 1.2)), k); k = np.clip(k, 0, 1) * (.80 + .20 * noise(P3(X * .7, Y * .9, n * 3))) # hand-dyed: never quite even
    thread = .5 + .5 * np.sin(U * 36 * 2 * PI) * np.sin(V_ * 60 * 2 * PI); worn = sstep(.1, .5, fbm(P3(U * 3, V_ * 4, n * 7 + 5), 4)); k = k * (1 - .45 * worn)
    col = np.floor(U * 46); f = col * 7.13 + n; long_ = .90 + .10 * (np.sin(f * 12.9) * 43758.5 % 1) ** .7; bend = .25 * np.sin(V_ * 22 + col * 1.7) * sstep(.86, 1, V_); gapx = np.abs(((U * 46 + bend) % 1) - .5) * 2; al = np.where(V_ > .885, sstep(long_ + .004, long_ - .004, V_) * sstep(.92, .62, gapx), 1.)
    side = np.minimum(U, 1 - U) - .010 - .022 * np.abs(noise(P3(U * 0 + n, V_ * 26, 3.))) - .012 * np.abs(noise(P3(U * 0 + n + 5, V_ * 90, 3.))); al = al * sstep(-.004, .004, side); tx, th_ = g.uniform(.25, .75), g.uniform(.15, .24); tear = sstep(.0, .012, np.abs(U - tx - .012 * np.sin(V_ * 31 + n)) - .035 * np.clip((V_ - (1 - th_)) / th_, 0, 1) ** .8); al = al * np.where(V_ > 1 - th_, tear, 1)
    for _ in range(2): hx, hy, hr = g.uniform(.12, .88), g.uniform(.3, .8), g.uniform(.012, .024); al = al * sstep(.75, 1.05, np.hypot((U - hx) / hr, (V_ - hy) / hr * 1.7) + .3 * noise(P3(U * 60, V_ * 90, n)))
    return k, np.clip(al, 0, 1), thread, worn
def drape(n, sx, px, py):
    """a cloth tied to its arm in five places and let go: the folds come from its own weight and a breath of wind"""
    nx, ny = 46, 76; U, V_ = np.meshgrid(np.linspace(0, 1, nx), np.linspace(0, 1, ny)); g = np.random.default_rng(80 + n); span = FLAG[0] * .90; arm = lambda u: 2.70 + .04 * np.sin(np.clip(u, 0, 1) * PI); wave = (.070 * np.sin(U * (4.4 + .5 * (n % 3)) * PI + n * 1.3) + .022 * np.sin(U * 11 * PI + V_ * 3 + n)) * np.minimum(1, V_ * 4 + .15)
    P = np.stack([px - sx * (.10 + U * span), py - .10 - .05 * U + wave * (n % 2 * 2 - 1), arm(U) - .02 - V_ * FLAG[1]], -1); me = bpy.data.meshes.new(f'cloth{n}'); me.from_pydata(P.reshape(-1, 3).tolist(), [], grid(nx, ny).tolist()); o = bpy.data.objects.new(f'cloth{n}', me); bpy.context.scene.collection.objects.link(o)
    pin = o.vertex_groups.new(name='pin'); ties = [round(i * (nx - 1) / 4) for i in range(5)]; pin.add([t for t in ties] + [t + 1 for t in ties[:-1]] + [t - 1 for t in ties[1:]], 1., 'REPLACE'); m = o.modifiers.new('cloth', 'CLOTH'); c = m.settings; c.quality = 7; c.mass = .22; c.vertex_group_mass = 'pin'; c.tension_stiffness = 22; c.compression_stiffness = 22; c.shear_stiffness = 8; c.bending_stiffness = .35; c.air_damping = 1.6; m.collision_settings.use_self_collision = True; m.collision_settings.self_distance_min = .008; m.point_cache.frame_start, m.point_cache.frame_end = 1, 70
    w = bpy.data.objects.new('wind', None); bpy.context.scene.collection.objects.link(w); bpy.context.view_layer.objects.active = w; w.select_set(True); bpy.ops.object.forcefield_toggle() if w.field is None or w.field.type == 'NONE' else None; w.field.type = 'WIND'; w.field.strength = 26; w.field.noise = 3; w.field.seed = n + 1; w.location = (px - sx * 3, py + 3, 2.2); import mathutils; w.rotation_euler = mathutils.Vector((sx * .75, -.8, .1)).to_track_quat('Z', 'Y').to_euler(); sc = bpy.context.scene; sc.frame_start, sc.frame_end = 1, 70
    for f in range(1, 52 + n * 3): sc.frame_set(f)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; q = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', q); bpy.data.objects.remove(o); bpy.data.objects.remove(w); return q.reshape(ny, nx, 3).astype(float)
def finer(P, w, h):
    """the same surface with more points, bent smoothly between the old ones"""
    def along(A, m): n = len(A); t = np.linspace(0, n - 1, m); i = np.clip(t.astype(int), 0, n - 2); f = (t - i).reshape(-1, *[1] * (A.ndim - 1)); p = lambda k: A[np.clip(i + k, 0, n - 1)]; return .5 * (2 * p(0) + (p(1) - p(-1)) * f + (2 * p(-1) - 5 * p(0) + 4 * p(1) - p(2)) * f ** 2 + (3 * p(0) - p(-1) - 3 * p(1) + p(2)) * f ** 3)
    return along(along(P, h).transpose(1, 0, 2), w).transpose(1, 0, 2)
def flags(spp=64):
    import arena_light, mathutils; d = folder('camp'); sheet, V, F, Us, at = [], [], [], [], []; al_ = []
    for n, (x, y) in enumerate(NEST):
        begin(); sx = 1 if x > 0 else -1; px, py = (x + sx * 1.62, y + .7) if x else (x + 1.75, y + 1.1); P = drape(n, sx, px, py); w, h = 230, 380; Q = finer(P, w, h); U, W_ = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h)); nn = unit(np.cross(np.gradient(Q, axis=1), np.gradient(Q, axis=0))); nn *= np.sign(nn[..., 1].mean()) * -1; Q = Q + nn * (.004 * fbm(P3(U * 9, W_ * 15, n * 5), 5) + .0012 * np.sin(U * 36 * 2 * PI))[..., None]
        k, al, thread, worn = weave(U, W_, n); c = mix(lin(0xd6cdbd), lin(0x6b5c4c), .86 * k) * (.93 + .10 * thread)[..., None]; c = c * (1 - .18 * worn * (1 - k) - .22 * sstep(.6, 1, W_) * np.clip(.5 + fbm(P3(U * 4, W_ * 6, n + 40), 4), 0, 1))[..., None]; edge = np.exp(-((W_ - .015) / .012) ** 2); c = c * (1 - .35 * edge)[..., None]
        t = Mat('cloth'); cc = t.attr('Col').outputs['Color']; m = t.done(t.n('ShaderNodeMixShader', i0=.30, i1=t.pbr(cc, .9, None, .1), i2=t.n('ShaderNodeBsdfTranslucent', Color=cc).outputs[0]).outputs[0]); im = bpy.data.images.new('bake', FW, FH, float_buffer=True, alpha=True); node = m.node_tree.nodes.new('ShaderNodeTexImage'); node.image = im; m.node_tree.nodes.active = node; node.select = True
        G = grid(w, h); q = Q.reshape(-1, 3); fn = np.cross(q[G[:, 1]] - q[G[:, 0]], q[G[:, 2]] - q[G[:, 0]]).sum(0); G = G if fn[1] < 0 else G[:, ::-1]; uv = np.stack([.012 + .976 * U, 1 - (.008 + .984 * W_)], -1); o = put(coloured(f'flag{n}', q, G, np.clip(c, 0, 1).reshape(-1, 3), m, uv.reshape(-1, 2))); put(mesh('ground', [(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], np.array([[0, 1, 2, 3]]), m_stone('gr', 0x4a3c2c, 0x5c4a36, .0)))
        pole = tube([(px, py, -.2), (px + .02 * sx, py, 1.4), (px + .07 * sx, py + .03, 2.85)], [.045, .042, .034], 40, 12, .02, n, 1, .03); put(mesh('pole', pole[0], pole[1], m_stone('po', 0x8a7446, 0x8a7446, 0.))); arm = tube([(px + .1 * sx, py, 2.70), (px - .45 * sx, py - .05, 2.74), (px - 1. * sx, py - .1, 2.70)], [.028, .026, .022], 30, 10, .02, n, 1, .02); put(mesh('arm', arm[0], arm[1], m_stone('ar', 0x8a7446, 0x8a7446, 0.)))
        got = {}; sc = bpy.context.scene; sc.cycles.samples = int(spp); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        for what in ('cool', 'warm'):
            for l in [l for l in sc.objects if l.type == 'LIGHT']: bpy.data.objects.remove(l)
            if what == 'cool': sun(unit([-.42, .52, .74]), 0xffffff, 1.2, 4., (0xffffff, 1.), 0x303030)
            else:
                sun(unit([-.42, .52, .74]), 0x000000, 0., 4., (0x000000, 0.), 0x000000)
                for lx, ly, lz, lg in arena_light.LANTERNS: lamp((lx, ly, lz), 130 * lg, 0xffffff, .22)
            bpy.ops.object.bake(type='COMBINED', margin=4, use_clear=True); a = np.empty(FW * FH * 4, np.float32); im.pixels.foreach_get(a); got[what] = a.reshape(FH, FW, 4)[::-1, :, :3].copy()
        u8, v8 = np.meshgrid((np.arange(FW) + .5) / FW, (np.arange(FH) + .5) / FH); _, A, _, _ = weave((u8 - .012) / .976, (v8 - .008) / .984, n); sheet.append(np.concatenate([got['cool'], got['warm'], A[..., None]], -1)); si, sj = np.linspace(0, w - 1, 10).round().astype(int), np.linspace(0, h - 1, 14).round().astype(int); low = Q[sj][:, si]; V.append(low); Us.append(uv[sj][:, si]); print('flag', n, 'hangs from', low[..., 2].max().round(2), 'to', low[..., 2].min().round(2), 'wide', np.ptp(low[..., 0]).round(2), 'light', got['cool'].mean().round(3), got['warm'].mean().round(3), flush=True)
    np.savez(os.path.join(d, 'flags.npz'), a=np.stack(sheet).astype(np.float32), V=np.stack(V), U=np.stack(Us))

if __name__ == '__main__': globals()[sys.argv[1]](*[int(x) for x in sys.argv[2:]])
