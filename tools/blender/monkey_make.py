"""The monkey of the jungle games, sculpted as one smooth body from distance fields and written as assets/models/monkey.bin (five of them, 0-4: red, blue, yellow, green, white, each its own character on the same joints).
   python monkey_make.py out.bin [cell in mm]      needs numpy; Blender (bpy) only to thin the mesh out.
Everything is made in the modelling stance (arms out, legs apart) in the space of the joints that src/scene/cast/monkey.js moves."""
import sys, json, math, struct, numpy as np
OUT = sys.argv[1]; CELL = float(sys.argv[2]) / 1000 if len(sys.argv) > 2 else 0.006; TRIS = int(sys.argv[3]) if len(sys.argv) > 3 else 19000
F = np.float32; WHO = int(sys.argv[4]) if len(sys.argv) > 4 else 0
# who is who. girth: belly and body, limb: thickness, head: extra on the skull (wide, high), chin: depth of the jaw, ear: (size, height), nose: size, cheek: how full, peak: how deep the hairline dips
WHOS = [dict(girth=1, limb=1, head=(1, 1), chin=1.05, ear=(.86, .2), nose=1, cheek=1, peak=.035), dict(girth=1.17, limb=1.2, head=(1.08, .96), chin=1.32, ear=(.72, .23), nose=1.4, cheek=1.1, peak=.02), dict(girth=.86, limb=.86, head=(.93, 1.06), chin=.9, ear=(1.12, .19), nose=.8, cheek=.86, peak=.07),
        dict(girth=1.28, limb=1.08, head=(1.09, 1), chin=1, ear=(1, .16), nose=1.12, cheek=1.32, peak=.1), dict(girth=1.02, limb=.94, head=(1, 1.03), chin=1.1, ear=(.8, .18), nose=1.18, cheek=.95, peak=.05)]
ME = WHOS[WHO]; GI, LI = ME['girth'], ME['limb']
# ---------------------------------------------------------------- skeleton
L, ARM, FOOT = 0.17, 0.235, 0.06
HY = 2 * L + 0.02 + FOOT
J = {  # name: parent, place, stance turn (about z)
 'hips': (None, (0, HY, 0), 0), 'spine': ('hips', (0, .09, 0), 0), 'chest': ('spine', (0, .16, 0), 0), 'neck': ('chest', (0, .13, 0), 0), 'head': ('neck', (0, .04, .03), 0),
 'armL': ('chest', (.098, .062, -.005), 1.12), 'foreL': ('armL', (0, -ARM, 0), 0), 'handL': ('foreL', (0, -ARM, 0), 0), 'curlL': ('handL', (0, -.092, 0), 0), 'tipsL': ('curlL', (0, -.05, 0), 0), 'thumbL': ('handL', (-.048, -.03, .008), 0),
 'legL': ('hips', (.085, -.02, 0), .3), 'shinL': ('legL', (0, -L, 0), 0), 'footL': ('shinL', (0, -L, 0), -.3),
 'tail': ('hips', (0, .0, -.115), 0), 'tail2': ('tail', (0, 0, -.2), 0), 'tail3': ('tail2', (0, 0, -.2), 0), 'tail4': ('tail3', (0, 0, -.2), 0),
 'earL': ('head', (.165 * ME['head'][0], ME['ear'][1], -.03), 0), 'jaw': ('head', (0, .085, -.01), 0), 'brL': ('head', (.09, .4, .155), 0),
}
for n in [k for k in J if k.endswith('L')]:
    p, (x, y, z), a = J[n]; J[n[:-1] + 'R'] = (p[:-1] + 'R' if p.endswith('L') else p, (-x, y, z), -a)
NAMES = list(J); IDX = {n: i for i, n in enumerate(NAMES)}
def glob(n, stance=True):
    p, t, a = J[n]; a = a if stance else 0; c, s = math.cos(a), math.sin(a); m = np.array([[c, -s, 0, t[0]], [s, c, 0, t[1]], [0, 0, 1, t[2]], [0, 0, 0, 1.0]]); return m if p is None else glob(p, stance) @ m
G = {n: glob(n) for n in NAMES}
W = lambda n, v: (G[n] @ np.array([*v, 1.0]))[:3]
# ---------------------------------------------------------------- shapes
smin = lambda a, b, k: np.minimum(a, b) - np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
smax = lambda a, b, k: -smin(-a, -b, k)
def cone(p, a, b, r1, r2):
    a = np.asarray(a, F); b = np.asarray(b, F); ba = b - a; l2 = float(ba @ ba); pa = p - a; h = np.clip(pa @ ba / l2, 0, 1); return np.linalg.norm(pa - h[:, None] * ba, axis=1) - (r1 + (r2 - r1) * h)
def egg(p, c, r, m=None):  # c centre, r three radii, m turned axes (rows)
    q = p - np.asarray(c, F); q = q if m is None else q @ np.asarray(m, F).T; r = np.asarray(r, F); k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def rot(ax, a):
    c, s = math.cos(a), math.sin(a); return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax])
class Prim:
    def __init__(s, bone, kind, args, k, tag='fur'): s.bone, s.kind, s.args, s.k, s.tag = bone, kind, args, k, tag
    def d(s, p): return cone(p, *s.args) if s.kind == 'c' else egg(p, *s.args)
P = []
def C(bone, a, b, r1, r2, k=.03, tag='fur'):
    P.append(Prim(bone, 'c', (W(bone, a), W(bone, b), r1, r2), k, tag))
def O(bone, c, r, k=.05, m=None, tag='fur'):
    R = G[bone][:3, :3]; M = (np.eye(3) if m is None else np.asarray(m)) @ R.T; P.append(Prim(bone, 'e', (W(bone, c), r, M), k, tag))
def both(fn):
    for s, d in (('L', 1), ('R', -1)): fn(s, d)
def tuft(bone, a, d, l, r, bend=(0, 0, 0), k=.016, n=4):  # a pointed lock of fur
    a = np.array(a, float); d = np.array(d, float); d /= np.linalg.norm(d); b = np.array(bend, float); pts = [a + d * l * t + b * l * t * t for t in np.linspace(0, 1, n + 1)]
    for i in range(n): C(bone, pts[i], pts[i + 1], r * (1 - i / n) ** .8 + .0035, r * (1 - (i + 1) / n) ** .8 + .0035, k if i == 0 else .006)
# body: a pear
O('hips', (0, .035, .012 * GI), (.148 * GI, .135, .135 * GI), .06); O('spine', (0, .05, .03 * GI), (.125 * GI, .135, .118 * GI), .07); O('chest', (0, .03, 0), (.108, .105, .09), .07); C('neck', (0, -.05, 0), (0, .06, .02), .06, .062, .05)
def limbs(s, d):
    C('arm' + s, (0, .01, 0), (0, -ARM, 0), .05 * LI, .035 * LI, .035); C('fore' + s, (0, 0, 0), (0, -ARM * .55, 0), .036 * LI, .045 * LI, .02); C('fore' + s, (0, -ARM * .55, 0), (0, -ARM * .9, 0), .045 * LI, .036 * LI, .02)
    # hand: back, three fingers, thumb. palm looks to -z, thumb towards the body
    h, c, t = 'hand' + s, 'curl' + s, 'tips' + s; C(h, (0, .03, 0), (0, -.02, 0), .029, .031, .012, 'skin'); O(h, (.002 * d, -.058, 0), (.06, .058, .032), .022, tag='skin')
    for i, (x, ln, a) in enumerate(((-.041, .95, -.17), (.002, 1.08, 0), (.044, .92, .2))):
        x *= d; a *= d; e1 = (x + math.sin(a) * .05, -.05 * ln, .004); e2 = (x + math.sin(a) * .05 + math.sin(a) * .045, -.056 * ln, -.003); C(c, (x * .93, .012, 0), e1, .0245, .0225, .009, 'skin'); C(t, (e1[0], e1[1] + .05, .004), (e1[0] + math.sin(a) * .045, e1[1] + .05 - .05 * ln, -.004), .0228, .0245, .006, 'skin')
    C('thumb' + s, (.012 * d, .004, 0), (-.03 * d, -.034, -.012), .027, .0235, .016, 'skin'); C('thumb' + s, (-.03 * d, -.034, -.012), (-.05 * d, -.078, -.016), .0232, .0255, .006, 'skin')
    # leg and foot
    C('leg' + s, (0, 0, 0), (0, -L, .012), .078 * LI, .047 * LI, .05); C('shin' + s, (0, 0, .012), (0, -L * .82, 0), .047 * LI, .041 * LI, .03)
    f = 'foot' + s; C(f, (0, .035, -.004), (0, -.012, -.012), .036, .042, .016, 'skin'); C(f, (0, -.022, -.03), (.01 * d, -.022, .075), .038, .047, .03, 'skin'); O(f, (.008 * d, -.03, .085), (.062, .031, .05), .03, tag='skin')
    for x, z0, ln, r, a in ((-.036, .11, .056, .0285, -.25), (.006, .125, .055, .0225, .02), (.041, .118, .047, .0215, .2), (.068, .1, .037, .0195, .42)):
        x *= d; a *= d; m = (x + math.sin(a) * ln * .55, -.022, z0 + ln * .55); C(f, (x * .9, -.03, z0 - .02), m, r * .95, r * .92, .01, 'skin'); C(f, m, (x + math.sin(a) * ln, -.037, z0 + ln), r * .95, r, .006, 'skin')
    # locks: wrist, elbow, ankle, shoulder
    for q in range(9):
        a = q / 9 * 2 * math.pi + .3; l = .05 + .024 * ((q * 7) % 5) / 4; o = np.array([math.cos(a), 0, math.sin(a)]); tuft('fore' + s, o * .03 * LI + [0, -ARM * .8, 0], o * .42 + [0, -1, 0], l, .017, o * .22, .014, 3)
    for q in range(8):
        a = q / 8 * 2 * math.pi + .1; l = .04 + .02 * ((q * 5) % 4) / 3; o = np.array([math.cos(a), 0, math.sin(a)]); tuft('shin' + s, o * .03 * LI + [0, -L * .72, 0], o * .5 + [0, -1, 0], l, .017, o * .22, .014, 3)
    for y, l, b in ((.02, .075, .0), (-.02, .06, .3), (.055, .05, -.2)): tuft('fore' + s, (0, y - .005, -.018), (0, .25 + b, -1), l, .018, (0, .35, 0), .016)
    tuft('arm' + s, (.0, .03, -.015), (.7 * d, .7, -.3), .05, .02, (.3 * d, 0, 0), .02)
both(limbs)
# tail
def tl(u): return np.array([0, 0, -.2 * u])
C('tail', (0, 0, .03), (0, 0, -.05), .036, .024, .03)
NB = len(P)
# head
O('head', (0, .255, -.012), (.178 * ME['head'][0], .19 * ME['head'][1], .168), .03); O('head', (0, .16, -.02), (.15, .12, .14), .06)
both(lambda s, d: O('head', (.083 * d, .315, .088), (.098, .108, .085), .035))        # brow and socket
O('head', (0, .108, .1), (.142, .078, .108), .045); both(lambda s, d: O('head', ((.095 + .03 * (ME['cheek'] - 1)) * d, .13, .085), (.066 * ME['cheek'], .06 * ME['cheek'], .07), .04)) # muzzle, cheeks
O('jaw', (0, -.142 - .062 * (ME['chin'] - 1), .082), (.1, .062 * ME['chin'], .098), .03); C('jaw', (.09, -.03, .03), (.05, -.135, .075), .05, .05, .04); C('jaw', (-.09, -.03, .03), (-.05, -.135, .075), .05, .05, .04)
def ear(s, d):
    M = rot('y', -.5 * d); E = ME['ear'][0]; O('ear' + s, (.068 * d * E, .012, 0), (.092 * E, .098 * E, .026), .02, M, 'ear')
both(ear)
# hair, everybody their own
HAIR = len(P)
TOP = .415 + .19 * (ME['head'][1] - 1)
def whisk(rows):
    def side(s, d):
        for y, z, l, dy, r in rows: tuft('head', (.135 * ME['head'][0] * d, y, z), (.8 * d, dy, -.25), l, r, (.15 * d, -.25 if dy < 0 else .3, 0), .02)
    both(side)
if WHO == 0:  # red: long locks swept over to one side
    for x, z, dx, dz, l, r in ((.0, .06, .7, .75, .17, .05), (.05, .01, .95, .2, .15, .046), (-.05, .035, .3, .7, .14, .046), (-.02, -.035, .6, -.4, .16, .05), (.045, -.07, .8, -.9, .12, .04), (-.065, -.055, .1, -.7, .1, .04), (0, -.12, .3, -1.6, .1, .038)): tuft('head', (x, TOP, z - .02), (dx * .4, 1, dz * .45), l, r, (dx * .85, -.35, dz * .55), .03)
    whisk(((.13, .0, .075, -.45, .028), (.085, -.01, .085, -.8, .028), (.04, -.01, .06, -1.2, .028)))
elif WHO == 1:  # blue: a rocker's quiff rolled up over the brow, combed back behind it, heavy sideburns
    q = [(0, TOP - .02, -.09), (0, TOP + .045, -.03), (0, TOP + .085, .045), (0, TOP + .075, .115), (0, TOP + .035, .13)]
    for i in range(4):
        r0, r1 = (.05, .062, .066, .056, .036)[i:i + 2]
        for x in (-.052, .0, .052): C('head', (x * (1 - .08 * i), q[i][1] - abs(x) * .22, q[i][2]), (x * (1 - .08 * (i + 1)), q[i + 1][1] - abs(x) * .22, q[i + 1][2]), r0 * .82, r1 * .82, .012 if i else .02)
    for x in (-.05, 0, .05): tuft('head', (x, TOP - .05, -.13), (x * 2, -.35, -1), .09, .042, (0, -.5, 0), .03)
    whisk(((.15, .035, .05, -1.6, .034), (.1, .045, .055, -1.8, .032), (.05, .045, .05, -2.0, .028)))
elif WHO == 2:  # yellow: everything tied up on top, bursting out like a pineapple
    C('head', (0, TOP - .02, -.02), (0, TOP + .06, -.025), .048, .026, .03)
    for i in range(9): a = i / 9 * 2 * math.pi + .2; l = .15 + .03 * (i % 3); tuft('head', (0, TOP + .055, -.025), (math.cos(a) * .75, 1.0 + .25 * (i % 2), math.sin(a) * .75), l, .024, (math.cos(a) * .5, -.75, math.sin(a) * .5), .01, 5)
    tuft('head', (0, TOP + .055, -.025), (.05, 1, 0), .17, .026, (.1, 0, 0), .01, 4); whisk(((.1, .0, .055, -.6, .022), (.06, -.01, .045, -1.0, .02)))
elif WHO == 3:  # green: a cloud of curls
    rs = np.random.RandomState(4); g = (1 + 5 ** .5) / 2
    for i in range(46):
        y = 1 - (i + .5) / 46 * 1.25; a = 2 * math.pi * i / g; q = math.sqrt(max(0, 1 - y * y)); d = np.array([math.cos(a) * q, y, math.sin(a) * q])
        if d[2] > .42 and d[1] < .8 or d[2] > .1 and d[1] < .28: continue
        O('head', np.array([0, .275, -.03]) + d * [.185, .195, .17], [.05 + .012 * rs.rand()] * 3, .009)
else:  # white: bald on top but for one wisp, wild wings at the sides, a long beard
    tuft('head', (.01, TOP - .01, .0), (.2, 1, .1), .13, .02, (.9, -.2, .3), .02, 5); tuft('head', (-.012, TOP - .01, -.02), (-.25, 1, -.2), .1, .018, (-.6, -.1, 0), .02, 5)
    def wing(s, d):
        for y, z, l, dy, r in ((.36, -.05, .15, .75, .04), (.3, -.07, .17, .3, .044), (.24, -.08, .15, -.1, .044), (.13, -.03, .13, -.45, .036), (.07, -.02, .12, -.9, .034)): tuft('head', (.13 * d, y, z), (.9 * d, dy, -.4), l, r, (.2 * d, .35 if dy > 0 else -.3, 0), .02)
        for x, z, l in ((.075, .09, .1), (.045, .125, .13)): tuft('jaw', (x * d, -.172, z), (.25 * d, -1, .25), l, .034, (-.2 * d, 0, .25), .022)
    both(wing); tuft('jaw', (0, -.18, .14), (0, -1, .3), .17, .038, (.1, 0, .3), .022)
HAIR = P[HAIR:]
EYE = {s: (np.array([.0835 * d, .302, .118]), np.array([.077, .096, .07])) for s, d in (('L', 1), ('R', -1))}
# mouth, in head space
MW, MY, MK, MO = .124, .08, 3.0, .128
def lip_top(x): return MY - .012 + MK * x * x
def lip_bot(x): return lip_top(x) - MO * np.sqrt(np.maximum(0, 1 - np.minimum(1, np.abs(x) / MW) ** 2.3))
HI = np.linalg.inv(G['head'])
def tohead(p): return (p @ HI[:3, :3].T + HI[:3, 3]).astype(F)
def hole(h, grow=0.0):
    x, y, z = h.T; ax = np.minimum(np.abs(x), MW * 1.25); t = lip_top(ax); b = lip_bot(np.minimum(ax, MW * .999)); sl = 1 / np.sqrt(1 + (2 * MK * ax) ** 2)
    f = smax((y - t) * sl, (b - y) * .75, .012); f = smax(f, (np.abs(x) - MW + .014), .016); return smax(f - grow, -(z - .0), .03)
def headonly(p):
    hd = None
    for q in P[NB:]: e = q.d(p); hd = e if hd is None else smin(hd, e, q.k)
    return hd
def field(p, solid=False):
    d = None
    for q in P[:NB]: e = q.d(p); d = e if d is None else smin(d, e, q.k)
    hd = None
    for q in P[NB:]: e = q.d(p); hd = e if hd is None else smin(hd, e, q.k)
    d = smin(d, hd, .012); h = tohead(p)
    if solid: return d
    for s, sg in (('L', 1), ('R', -1)):
        c, r = EYE[s]; d = smax(d, -egg(h, c, r * .92), .008)
        M = rot('y', -.5 * sg); ec = np.array(J['ear' + s][1]) + [.075 * sg * ME['ear'][0], .014, .03]; d = smax(d, -egg(h, ec, (.062 * ME['ear'][0], .068 * ME['ear'][0], .026), M), .014)         # ear shell
        d = smax(d, -egg(h, (.021 * sg, .142, .213), (.0115, .009, .02), rot('z', .5 * sg)), .008)                                             # nostrils
    d = smax(d, -hole(h), .02)
    return d
# ---------------------------------------------------------------- surface nets on a narrow band
def mesh(f, lo, hi, h):
    lo = np.array(lo); H = h * 4; n = np.ceil((np.array(hi) - lo) / H).astype(int); g = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3); v = np.concatenate([f((lo + (q + .5) * H).astype(F)) for q in np.array_split(g, max(1, len(g) // 60000))])
    g = g[np.abs(v) < H * 1.35]; sub = np.stack(np.meshgrid(*[np.arange(5)] * 3, indexing='ij'), -1).reshape(-1, 3); keys = (g[:, None] * 4 + sub).reshape(-1, 3); N = (n * 4 + 2); K = keys[:, 0] * N[1] * N[2] + keys[:, 1] * N[2] + keys[:, 2]; K = np.unique(K)
    ijk = np.stack([K // (N[1] * N[2]), K // N[2] % N[1], K % N[2]], -1); val = np.concatenate([f((lo + q * h).astype(F)) for q in np.array_split(ijk, max(1, len(ijk) // 60000))])
    full = np.full(int(np.prod(N)), 1e3, F); full[K] = val; full = full.reshape(N); have = full < 900
    c = [full[a:N[0] - 1 + a, b:N[1] - 1 + b, e:N[2] - 1 + e] for a in (0, 1) for b in (0, 1) for e in (0, 1)]; ok = np.ones(c[0].shape, bool); neg = np.zeros(c[0].shape, np.int8)
    for q in c: ok &= q < 900; neg += q < 0
    act = ok & (neg > 0) & (neg < 8); ci = np.argwhere(act); vid = np.full(act.shape, -1, int); vid[act] = np.arange(len(ci)); V = lo + (ci + .5) * h; quads = []
    for ax in range(3):
        a = full; sl0 = [slice(1, -2)] * 3; sl1 = list(sl0); sl1[ax] = slice(2, -1); u, w = a[tuple(sl0)], a[tuple(sl1)]; cr = np.argwhere(((u < 0) != (w < 0)) & (u < 900) & (w < 900)) + 1; s = a[cr[:, 0], cr[:, 1], cr[:, 2]] < 0; o1, o2 = [i for i in range(3) if i != ax]; e1 = np.eye(3, dtype=int)[o1]; e2 = np.eye(3, dtype=int)[o2]
        q = [vid[tuple((cr - e).T)] for e in (0 * e1, e1, e1 + e2, e2)]; q = np.stack(q, -1); flip = s if ax != 1 else ~s; q[~flip] = q[~flip][:, ::-1]; quads.append(q[(q >= 0).all(1)])
    return V, np.concatenate(quads)
def grad(f, p, e=.0012):
    o = np.eye(3) * e; f2 = lambda q: np.concatenate([f(x.astype(F)) for x in np.array_split(q, max(1, len(q) // 60000))]); g = np.stack([f2(p + o[i]) - f2(p - o[i]) for i in range(3)], -1) / (2 * e); l = np.linalg.norm(g, axis=1, keepdims=True); return g / np.maximum(l, 1e-6), l[:, 0], f2(p)
def snap(f, V, n=4):
    for _ in range(n): g, l, d = grad(f, V); V = V - g * np.clip(d / np.maximum(l, .3), -CELL, CELL)[:, None] * .9
    return V
def thin(V, Q, tris, keep=None):
    import bpy
    me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], Q.tolist()); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob); n = len(Q) * 2; vg = ob.vertex_groups.new(name='w')
    if keep is not None:
        for lv in np.unique(keep): vg.add(np.nonzero(keep == lv)[0].tolist(), float(lv), 'REPLACE')
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, tris / n)
    if keep is not None: md.vertex_group = 'w'; md.vertex_group_factor = 1.0; md.invert_vertex_group = True; md.use_collapse_triangulate = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); v = np.empty(len(ev.vertices) * 3); ev.vertices.foreach_get('co', v); ev.calc_loop_triangles(); t = np.empty(len(ev.loop_triangles) * 3, np.int32); ev.loop_triangles.foreach_get('vertices', t); return v.reshape(-1, 3), t.reshape(-1, 3)
smoothstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# ---------------------------------------------------------------- paint: how far inside bare skin (metres, + = skin)
def skin(p):
    h = tohead(p); x, y, z = h.T; m = np.full(len(p), 1e3, F)
    fur = np.full(len(p), 1e3, F); bare = np.full(len(p), 1e3, F); er = np.full(len(p), 1e3, F)
    for q in P:
        if q.tag == 'fur': fur = np.minimum(fur, q.d(p))
        elif q.tag == 'skin': bare = np.minimum(bare, q.d(p))
        else: er = np.minimum(er, q.d(p))
    s = np.clip((fur - bare) * .8, -.05, .05); s = np.maximum(s, np.clip((fur - er) * .8, -.05, .05))
    # face: two lobes over the eyes that meet in a point at the brow; at the sides the hair runs down in front of the ears and round the jaw
    lobes = -smin(-(.118 - np.hypot((np.abs(x) - .076) * .95, (y - .312) * .9)), -(.2 - np.hypot(x * .9, (y - .1) * np.where(y < .1, .72, .95))), ME['peak'])
    zb = .012 + .055 * smoothstep(.16, .4, y) + .03 * smoothstep(.12, .0, y) * smoothstep(-.12, -.02, y) + .006 * np.sin(y * 75)
    face = smin(lobes, (z - zb) * .9, .03); face = np.where((y > (-.112 if WHO == 4 else -.17 - .06 * (ME['chin'] - 1))) & (headonly(p) < .006) & (z > -.02) & (np.abs(x) < .2), face, -.05); headish = 0
    hr = np.full(len(p), 1e3, F)
    for q in HAIR: hr = np.minimum(hr, q.d(p))
    face = np.minimum(face, hr - .005)  # hair stays hair, also where it lies over the face
    # belly: a pear from the breastbone down
    b = p - np.asarray(W('spine', (0, .0, 0)), F); wv = .112 * GI - .055 * GI * smoothstep(-.02, .2, b[:, 1]); bel = np.minimum(wv - np.abs(b[:, 0]), .2 - np.abs(b[:, 1] - .045)); bel = smin(wv - np.sqrt(b[:, 0] ** 2 + np.maximum(0, -b[:, 1] - .0) ** 2 * .62), .235 - b[:, 1], .05); bel = np.minimum(bel, b[:, 2] - .02); bel = np.where((y < -.04) & (np.abs(p[:, 0]) < .14), bel, -.05)
    return np.clip(np.maximum(np.maximum(s, face), bel), -.05, .05)
# ---------------------------------------------------------------- weights
def weights(p):
    D = np.full((len(p), len(NAMES)), 1e3, F)
    for q in P: i = IDX[q.bone]; D[:, i] = np.minimum(D[:, i], q.d(p))
    h = tohead(p); hd, ja = IDX['head'], IDX['jaw']; top = lip_top(np.minimum(np.abs(h[:, 0]), MW)); isj = np.minimum(D[:, hd], D[:, ja])
    m = D.min(1, keepdims=True); w = np.exp(-(D - m) / .014); w[D - m > .06] = 0
    ch = IDX['chest']; w[:, IDX['neck']] *= 1
    # jaw: everything under the mouth, melting into the cheeks at the corners
    s = w[:, hd] + w[:, ja]; mid = top - .055; k = smoothstep(.03, -.045, h[:, 1] - mid + .0) * smoothstep(-.06, .03, h[:, 2]); w[:, ja] = s * k; w[:, hd] = s * (1 - k)
    o = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, o, 1); ww[ww < .02] = 0; return o, ww / ww.sum(1, keepdims=True)
def occl(f, p, n):  # how open the place is: 1 free, 0 buried
    a = np.zeros(len(p)); s = 0
    for i, r in enumerate((.012, .028, .055, .095)): k = .75 ** i; d = np.concatenate([f(x.astype(F)) for x in np.array_split(p + n * r, max(1, len(p) // 60000))]); a += k * np.clip(d / r, 0, 1); s += k
    return a / s
# ---------------------------------------------------------------- the parts
parts = []
def put(V, N, T, bi, bw, mask, ao, kind, loc=None): parts.append((V, N, T, bi, bw, mask, ao, np.full(len(V), kind), np.zeros((len(V), 3)) if loc is None else loc))
def one(n, k): o = np.zeros((k, 4), int); o[:, 0] = IDX[n] if isinstance(n, str) else n; w = np.zeros((k, 4)); w[:, 0] = 1; return o, w
import time; t0 = time.time()
V, Q = mesh(field, (-.75, -.06, -1.05), (.75, 1.55, .45), CELL); print('net', len(V), len(Q), round(time.time() - t0, 1)); V = snap(field, V, 3); V, T = thin(V, Q, TRIS); V = snap(field, V, 2); N, _, _ = grad(field, V)
a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = np.cross(b - a, c - a); wrong = (fn * N[T].sum(1)).sum(1) < 0; print('turned', wrong.mean()); T[wrong] = T[wrong][:, ::-1]
bi, bw = weights(V); hh = tohead(V); inside = np.clip(np.minimum(-np.concatenate([field(q.astype(F), True) for q in np.array_split(V, 4)]) - (.005 + .006 * smoothstep(.03, .09, hh[:, 2])), .03 - np.abs(hole(hh))), -.05, .05); sm = skin(V); sm = np.where((hole(hh) < .025) & (np.abs(hh[:, 0]) < MW + .004) & (hh[:, 2] < .09), np.maximum(sm, .02), sm); put(V, N, T, bi, bw, sm, occl(field, V, N), 0, np.stack([inside, hh[:, 1], hh[:, 2]], -1)); print('body', len(V), len(T), round(time.time() - t0, 1))
HG = G['head']; toW = lambda h: h @ HG[:3, :3].T + HG[:3, 3]
def piece(f, lo, hi, cell, tris, bone, kind, extra=None):
    v, q = mesh(f, lo, hi, cell); v = snap(f, v, 3); v, t = thin(v, q, tris); v = snap(f, v, 2); n, _, _ = grad(f, v); a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; w = (np.cross(b - a, c - a) * n[t].sum(1)).sum(1) < 0; t[w] = t[w][:, ::-1]; o, ww = one(bone, len(v)); put(toW(v), n, t, o, ww, np.zeros(len(v)), np.ones(len(v)), kind, v if extra is None else extra(v)); print('piece', bone, kind, len(t))
muz = lambda h: smin(egg(h, (0, .108, .1), (.142, .078, .108)), smin(egg(h, (.095, .13, .085), (.066, .06, .07)), egg(h, (-.095, .13, .085), (.066, .06, .07)), .02), .045)
def upper(h):
    x, y, z = h.T; t = lip_top(np.minimum(np.abs(x), .11)); sc = .0022 * np.abs(np.sin(x * math.pi / .034 + math.pi / 2)); return smax(smax(np.abs(muz(h) + .021) - .0075, (t - .033 + .1 * x * x * 10 * .3 - sc - y) * .9, .006), smax(y - t - .02, smax(.0 - z + .03, np.abs(x) - .096, .01), .006), .006)
piece(upper, (-.14, .02, 0), (.14, .16, .25), .0035, 1500, 'head', 2)
JG = np.array(J['jaw'][1]); jw = lambda h: egg(h, JG + [0, -.142, .082], (.1, .062, .098))
def lower(h):
    x, y, z = h.T; b = lip_bot(np.minimum(np.abs(x), .1)); sc = .002 * np.abs(np.sin(x * math.pi / .028)); return smax(smax(np.abs(np.hypot(x / .1, (z - .082) / .098) - .66) * .09 - .0062, y - b - .009 + sc, .005), smax(b - .02 - y, smax(.05 - z, np.abs(x) - .066, .01), .005), .005)
piece(lower, (-.12, -.14, 0), (.12, .06, .25), .0035, 1000, 'jaw', 2)
def tongue(h):
    c = JG + [0, -.1, .078]; d = egg(h, c, (.062, .03, .075), rot('x', .22)); d = smin(d, egg(h, c + [0, .012, .04], (.05, .024, .042), rot('x', .3)), .03); return smax(d, -(np.hypot(h[:, 0] * 1.0, (h[:, 1] - c[1] - .045) * .8) - .012), .012)
piece(tongue, (-.1, -.1, -.05), (.1, .08, .24), .005, 600, 'jaw', 3)
# nose: a broad soft button with two holes, darker than the face
nose0 = lambda h: smax(smax(smin(egg(h, (0, .152, .2), (.034, .021, .017)), smin(egg(h, (.022, .145, .199), (.0205, .0165, .0165)), egg(h, (-.022, .145, .199), (.0205, .0165, .0165)), .004), .012), -egg(h, (.0205, .1415, .214), (.0095, .0072, .012), rot('z', .4)), .004), -egg(h, (-.0205, .1415, .214), (.0095, .0072, .012), rot('z', -.4)), .004)
NS = ME['nose']; NC = np.array([0, .148, .19]); nose = lambda h: nose0((h - NC) / NS + NC) * NS
piece(nose, (-.08, .09, .13), (.08, .21, .27), .003, 800, 'head', 4)
def ball(nu, nv, f):
    u = np.linspace(0, 2 * np.pi, nu + 1); v = np.linspace(f[0], f[1], nv + 1); a, b = np.meshgrid(u, v); p = np.stack([np.sin(b) * np.cos(a), np.sin(b) * np.sin(a), np.cos(b)], -1).reshape(-1, 3); t = []
    for j in range(nv):
        for i in range(nu): q = j * (nu + 1) + i; t += [[q, q + nu + 1, q + 1], [q + 1, q + nu + 1, q + nu + 2]]
    return p, np.array(t)
meta = {'joints': [[n, J[n][0], list(J[n][1]), J[n][2]] for n in NAMES], 'eye': {}, 'L': L, 'ARM': ARM}
extra = []
for s, d in (('L', 1), ('R', -1)):
    c, r = EYE[s]; meta['eye'][s] = [c.tolist(), r.tolist()]; n0 = len(NAMES) + len(extra); extra += ['ball' + s, 'up' + s, 'low' + s]  # joints in the unit space of the eye
    p, t = ball(32, 10, (0, np.pi * .62)); o, w = one(n0, len(p)); put(p.copy(), p.copy(), t, o, w, np.zeros(len(p)), np.ones(len(p)), 1, p)
    for q, sg in ((1, 1), (2, -1)):  # lids: a cap over the pole ±y, a rim with some thickness
        cols, rows = 28, 9; pp = []; lo = []
        prof = [(1.0, 1.045 + .0 * i) for i in range(1)]; ang = np.concatenate([np.linspace(0, 1, rows), [1.012, 1.012, .99]]); rad = np.concatenate([np.full(rows, 1.075), [1.06, 1.02, 1.0]])
        for a, rr in zip(ang, rad):
            for i in range(cols + 1):
                e = (i / cols - .5) * math.pi * 1.12; th = a * math.pi / 2; pp.append((rr * math.sin(e) * math.sin(th), sg * rr * math.cos(th), rr * math.cos(e) * math.sin(th))); lo.append((a, sg, e))
        pp = np.array(pp); t = []; w1 = cols + 1
        for j in range(len(ang) - 1):
            for i in range(cols): z = j * w1 + i; t += ([[z, z + w1, z + 1], [z + 1, z + w1, z + w1 + 1]] if sg > 0 else [[z, z + 1, z + w1], [z + 1, z + w1 + 1, z + w1]])
        t = np.array(t); nn = np.zeros_like(pp); fnn = np.cross(pp[t[:, 1]] - pp[t[:, 0]], pp[t[:, 2]] - pp[t[:, 0]]); [np.add.at(nn, t[:, i], fnn) for i in range(3)]; nn[: rows * w1] = pp[: rows * w1]; nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); o, w = one(n0 + q, len(pp)); put(pp, nn, t, o, w, np.full(len(pp), .05), np.ones(len(pp)), 5, np.array(lo))
    # brows: a thick lock lying on the ridge
    pr = [(-.046, -.006, .004), (-.016, .007, .012), (.018, .006, .008), (.052, -.016, -.022)]; B = 'br' + s; bc = np.array(J[B][1]); f = lambda h, pr=pr, bc=bc, d=d: smin(smin(cone(h, bc + np.array(pr[0]) * [d, 1, 1], bc + np.array(pr[1]) * [d, 1, 1], .0095, .0135), cone(h, bc + np.array(pr[1]) * [d, 1, 1], bc + np.array(pr[2]) * [d, 1, 1], .0135, .0115), .01), cone(h, bc + np.array(pr[2]) * [d, 1, 1], bc + np.array(pr[3]) * [d, 1, 1], .0115, .003), .01)
    piece(f, bc - .09, bc + .09, .005, 280, B, 6)
meta['extra'] = extra
# tail: a tube with rings enough to bend well, thick like a brush at the end
nr, nc = 34, 12; u = np.linspace(0, 1, nr + 1); TK = (1, 1.3, .8, 1.15, .95)[WHO]; ra = .0245 * TK * (1 + .1 * u) + (.013, .012, .02, .014, .018)[WHO] * np.exp(-((u - .88) / .09) ** 2); ra[-3:] *= (.86, .55, .02); a = np.linspace(0, 2 * np.pi, nc + 1); uu, aa = np.meshgrid(u, a, indexing='ij'); rr = np.repeat(ra[:, None], nc + 1, 1); zz = -.78 * uu
v = np.stack([rr * np.cos(aa), rr * np.sin(aa), zz], -1).reshape(-1, 3); sl = np.gradient(ra, .78 / nr); n = np.stack([np.cos(aa), np.sin(aa), np.repeat(sl[:, None], nc + 1, 1)], -1).reshape(-1, 3); n /= np.linalg.norm(n, axis=1, keepdims=True); t = []
for i in range(nr):
    for k in range(nc): q = i * (nc + 1) + k; t += [[q, q + 1, q + nc + 1], [q + 1, q + nc + 2, q + nc + 1]]
t = np.array(t); a0, b0, c0 = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; fl = (np.cross(b0 - a0, c0 - a0) * n[t].sum(1)).sum(1) < 0; t[fl] = t[fl][:, ::-1]
x = -v[:, 2] / .2; cu = [np.ones(len(v))] + [smoothstep(i - .55, i + .55, x) for i in (1, 2, 3)] + [np.zeros(len(v))]; o = np.tile([IDX[q] for q in ('tail', 'tail2', 'tail3', 'tail4')], (len(v), 1)); w = np.stack([cu[i] - cu[i + 1] for i in range(4)], -1); put(v + G['tail'][:3, 3], n, t, o, w, np.full(len(v), -.05), np.ones(len(v)), 0, np.tile([-.05, -1, -1], (len(v), 1)))
# ---------------------------------------------------------------- write
off = 0; pos, nor, tri, bi, bw, A, Lc = [], [], [], [], [], [], []
for V, N, T, o, w, m, ao, k, loc in parts: pos.append(V); nor.append(N); tri.append(T + off); bi.append(o); bw.append(w); A.append(np.stack([m, ao, k], -1)); Lc.append(loc); off += len(V)
pos, nor, tri, bi, bw, A, Lc = map(np.concatenate, (pos, nor, tri, bi, bw, A, Lc)); n = len(pos); t = len(tri)
w8 = np.round(bw * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
pack = [('position', np.round(pos * 20000).astype('<i2')), ('local', np.round(np.clip(Lc, -1.6, 1.6) * 20000).astype('<i2')), ('index', tri.astype('<u2')), ('normal', np.round(nor * 127).astype('i1')), ('a', np.stack([np.round((A[:, 0] + .05) * 2550), np.round(A[:, 1] * 255), A[:, 2]], -1).astype('u1')), ('joint', bi.astype('u1')), ('weight', w8.astype('u1'))]
meta.update(n=n, t=t, parts=[p[0] for p in pack]); h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
with open(OUT, 'wb') as f:
    f.write(struct.pack('<I', len(h)) + h)
    for _, x in pack: b = x.tobytes(); f.write(b + b'\0' * (-len(b) % 4))
print('verts', n, 'tris', t, 'bones', len(NAMES) + len(extra), round(time.time() - t0, 1), 's')
