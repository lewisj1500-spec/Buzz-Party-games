"""The monkeys of the jungle games, sculpted as smooth bodies from distance fields and written as assets/models/monkey-N.bin (eight of them, each its own character on joints of the same names; 0-7 are player.who, their colours come in the browser).
   python monkey_make.py out.bin [who 0-7] [cell in mm] [triangles of the body]      needs numpy, scipy, pillow, xatlas; Blender (bpy) only to thin the mesh out. A few minutes each.
Everything is made in the modelling stance (arms out, legs apart) in the space of the joints that src/scene/cast/monkey.js moves.
Three grey pictures go into the file as WebP: height (strands of fur, creases of skin), shade (how buried a place is) and coat (where fur ends and skin begins, in locks). The colours are mixed in monkey-skin.js."""
import sys, io, json, math, struct, time, multiprocessing as mp, numpy as np
OUT = sys.argv[1]; WHO = int(sys.argv[2]) if len(sys.argv) > 2 else 0; CELL = float(sys.argv[3]) / 1000 if len(sys.argv) > 3 else 0.0045; TRIS = int(sys.argv[4]) if len(sys.argv) > 4 else 26000; PIX = int(sys.argv[5]) if len(sys.argv) > 5 else 1024
F = np.float32; t0 = time.time()
def say(*a): print(*a, round(time.time() - t0, 1), 's', flush=True)
# who is who. girth: belly and body, limb: thickness, head: extra on the skull (wide, high), chin: depth of the jaw, ear: (size, height), nose: size, cheek: how full, peak: how deep the hairline dips, ridge: the bone over the eyes
WHOS = [dict(girth=1, limb=1, head=(1, 1), chin=1.05, ear=(.86, .2), nose=1, cheek=1, peak=.035, ridge=1), dict(girth=1.17, limb=1.2, head=(1.08, .96), chin=1.32, ear=(.72, .23), nose=1.4, cheek=1.1, peak=.02, ridge=1.35), dict(girth=.86, limb=.86, head=(.93, 1.06), chin=.9, ear=(1.12, .19), nose=.8, cheek=.86, peak=.07, ridge=.7),
        dict(girth=1.28, limb=1.08, head=(1.09, 1), chin=1, ear=(1, .16), nose=1.12, cheek=1.32, peak=.1, ridge=.9), dict(girth=1.02, limb=.94, head=(1, 1.03), chin=1.1, ear=(.8, .18), nose=1.18, cheek=.95, peak=.05, ridge=1.2)]
FIVE = len(WHOS)
for w, m, z, e in zip(WHOS, (.095, .101, .088, .104, .091), ((1, 1, 1), (1.1, 1.04, 1.04), (.88, .92, .96), (1.07, .97, .98), (.95, 1.08, 1.03)), ((.076, .094), (.075, .085), (.08, .101), (.077, .091), (.073, .088))): w.update(mouth=m, muz=z, eye=e)  # width of the mouth; muzzle: wide, high, forward; eyes: wide, high
# The three who came later differ in the bones as well: a broad and hearty one with her hair swept up (5), a long bookish one with a nose, a parting and a bow tie (6), a small round one with a sharp fringe and a plait (7).
WHOS += [dict(girth=1.66, limb=1.6, head=(1.12, .97), chin=1.24, ear=(.7, .165), nose=1.12, cheek=1.42, peak=.03, ridge=.7, mouth=.112, muz=(1.14, 1.0, 1.0), eye=(.074, .083)),
         dict(girth=.8, limb=.76, head=(.86, 1.1), chin=.86, ear=(.92, .2), nose=.9, cheek=.74, peak=.05, ridge=1.1, mouth=.082, muz=(.84, .92, .86), eye=(.07, .088)),
         dict(girth=1.14, limb=.9, head=(1.02, .98), chin=.8, ear=(.8, .15), nose=.62, cheek=1.06, peak=.02, ridge=.5, mouth=.084, muz=(.84, .84, .88), eye=(.084, .09))]
# leg and arm: length of one bone; torso: spine, chest, neck, head above the joint before; wide: shoulders and legs from the middle; bust: size of the chest (wide, high, deep); throat: thickness; jowl: the sides of the jaw (from the middle, thick); gape: how far the mouth opens; face: how far the bare face reaches to the sides; sock: the hollows of the eyes (from the middle, wide, high); tilt: how the eyes lean; earr: ear wide, high, turned to the front;
# brow: thickness, arch, higher, tail (rising outwards), length, further out; tail: thickness, brush, length, where the brush sits; box: room for the sculpture, below and above
BONES = dict(leg=.17, arm=.235, torso=(.09, .16, .13, .04), wide=(.098, .085), bust=(1, 1, 1), throat=1, jowl=(.092, .068), gape=1, face=1, sock=(.083, .098, .108), tilt=.12, earr=(1, 1, -.5), brow=(1, 0, 0, 0, 1, 0), tail=(1, .013, .78, .88), box=((-.78, -.06, -.32), (.78, 1.62, .42)))
for w, b, c in zip(WHOS, (1.05, 1.15, .8, .95, 1.25), ((1, .013), (1.3, .012), (.8, .02), (1.15, .014), (.95, .018))): w.update(brow=(b, 0, 0, 0, 1, 0), tail=(*c, .78, .88))
WHOS[5].update(leg=.158, torso=(.095, .172, .118, .038), wide=(.172, .126), bust=(2.0, 1.28, 1.7), throat=1.9, face=1.2, jowl=(.112, .084), gape=1.1, brow=(.72, .014, .008, 0, 1, .002), tail=(1.55, .006, .5, .8), box=((-.86, -.06, -.36), (.86, 1.62, .46)))
WHOS[6].update(leg=.2, arm=.252, torso=(.108, .188, .16, .05), wide=(.086, .07), bust=(.86, 1.12, .88), throat=.78, face=.88, jowl=(.076, .058), sock=(.073, .084, .106), tilt=.05, earr=(.84, 1.12, -.3), brow=(.88, -.004, .012, .006, .84, -.017), tail=(.72, .03, .86, .93))
WHOS[7].update(leg=.134, arm=.2, torso=(.062, .116, .102, .028), wide=(.086, .088), bust=(.92, .9, .95), throat=.9, jowl=(.084, .06), gape=.8, sock=(.088, .098, .104), tilt=.02, earr=(.9, 1, -.55), brow=(.62, .004, -.004, .012, 1, 0), tail=(.95, .03, .78, .7), box=((-.78, -.1, -.46), (.78, 1.62, .42)))
WHOS = [dict(BONES, **w) for w in WHOS]; ME = WHOS[WHO]; GI, LI = ME['girth'], ME['limb']
# ---------------------------------------------------------------- skeleton
L, ARM, FOOT = ME['leg'], ME['arm'], 0.06; T1_, T2_, T3_, T4_ = ME['torso']
HY = 2 * L + 0.02 + FOOT
J = {  # name: parent, place, stance turn (about z)
 'hips': (None, (0, HY, 0), 0), 'spine': ('hips', (0, T1_, 0), 0), 'chest': ('spine', (0, T2_, 0), 0), 'neck': ('chest', (0, T3_, 0), 0), 'head': ('neck', (0, T4_, .03), 0),
 'armL': ('chest', (ME['wide'][0], .062, -.005), 1.12), 'foreL': ('armL', (0, -ARM, 0), 0), 'handL': ('foreL', (0, -ARM, 0), 0), 'curlL': ('handL', (0, -.092, 0), 0), 'tipsL': ('curlL', (0, -.05, 0), 0), 'thumbL': ('handL', (-.048, -.03, .008), 0),
 'legL': ('hips', (ME['wide'][1], -.02, 0), .3), 'shinL': ('legL', (0, -L, 0), 0), 'footL': ('shinL', (0, -L, 0), -.3),
 'tail': ('hips', (0, .0, -.115), 0), 'tail2': ('tail', (0, 0, -.2), 0), 'tail3': ('tail2', (0, 0, -.2), 0), 'tail4': ('tail3', (0, 0, -.2), 0),
 'earL': ('head', (.165 * ME['head'][0], ME['ear'][1], -.03), 0), 'jaw': ('head', (0, .085, -.01), 0), 'brL': ('head', (.09, .4, .155), 0),
 'rollL': ('foreL', (0, -ARM * .34, 0), 0), 'turnL': ('foreL', (0, -ARM * .68, 0), 0),  # the forearm turns in three steps, so that it never wrings like a cloth
}
if WHO == 7: J.update(plait=('head', (-.292, .385, -.17), 0), plait2=('plait', (0, -.12, 0), 0), plait3=('plait2', (0, -.12, 0), 0), plait4=('plait3', (0, -.12, 0), 0))  # hangs and swings by itself (src/scene/cast/plait.js)
for n in [k for k in J if k.endswith('L')]:
    p, (x, y, z), a = J[n]; J[n[:-1] + 'R'] = (p[:-1] + 'R' if p.endswith('L') else p, (-x, y, z), -a)
NAMES = list(J); IDX = {n: i for i, n in enumerate(NAMES)}
def glob(n, stance=True):
    p, t, a = J[n]; a = a if stance else 0; c, s = math.cos(a), math.sin(a); m = np.array([[c, -s, 0, t[0]], [s, c, 0, t[1]], [0, 0, 1, t[2]], [0, 0, 0, 1.0]]); return m if p is None else glob(p, stance) @ m
G = {n: glob(n) for n in NAMES}
W = lambda n, v: (G[n] @ np.array([*v, 1.0]))[:3]
WD = lambda n, v: G[n][:3, :3] @ np.asarray(v, float)
# ---------------------------------------------------------------- shapes
smin = lambda a, b, k: np.minimum(a, b) - np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
smax = lambda a, b, k: -smin(-a, -b, k)
smoothstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def cone(p, a, b, r1, r2):
    a = np.asarray(a, F); b = np.asarray(b, F); ba = b - a; l2 = float(ba @ ba); pa = p - a; h = np.clip(pa @ ba / l2, 0, 1); return np.linalg.norm(pa - h[:, None] * ba, axis=1) - (r1 + (r2 - r1) * h)
def egg(p, c, r, m=None):  # c centre, r three radii, m turned axes (rows)
    q = p - np.asarray(c, F); q = q if m is None else q @ np.asarray(m, F).T; r = np.asarray(r, F); k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def rot(ax, a):
    c, s = math.cos(a), math.sin(a); return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax])
class Prim:
    def __init__(s, bone, kind, args, k, tag='fur', flow=None):
        s.bone, s.kind, s.args, s.k, s.tag = bone, kind, args, k, tag
        if kind == 'c': a, b, r1, r2 = args; s.mid = (np.asarray(a) + b) / 2; s.R = np.linalg.norm(np.asarray(a) - b) / 2 + max(r1, r2); f = np.asarray(b) - a
        else: s.mid = np.asarray(args[0]); s.R = max(args[1]); f = WD(bone, (0, -1, 0))
        s.mid = s.mid.astype(F); s.flow = unit(np.asarray(f if flow is None else flow, float))
    def d(s, p): return cone(p, *s.args) if s.kind == 'c' else egg(p, *s.args)
    def leaves(s): return [s]
class Bunch:  # shapes that melt together among themselves (each by its own k) before they join the rest: fingers stay apart
    def __init__(s, subs, k): s.subs, s.k = subs, k; l = s.leaves(); s.mid = np.mean([q.mid for q in l], 0).astype(F); s.R = max(np.linalg.norm(q.mid - s.mid) + q.R for q in l)
    def d(s, p): return blend(s.subs, p)
    def leaves(s): return [q for x in s.subs for q in x.leaves()]
class Cut(Bunch):  # a lock cut off with scissors: what lies beyond the plane (a point on it, the way out) is gone, for everybody who asks
    def __init__(s, bunch, at, out): s.of, s.k, s.at, s.out = bunch, bunch.k, np.asarray(at, F), unit(np.asarray(out, F)); s.bone, s.tag, s.mid, s.R = bunch.subs[0].bone, 'fur', bunch.mid, bunch.R; s.flow = unit(np.sum([q.flow for q in bunch.subs], 0))
    def d(s, p): return smax(blend(s.of.subs, p), (p - s.at) @ s.out, .007)
    def leaves(s): return [s]
def blend(prims, p, d=None):  # smooth union; a shape too far away to matter is not asked
    d = np.full(len(p), 9, F) if d is None else d
    for q in prims:
        near = (np.linalg.norm(p - q.mid, axis=1) - q.R) * .85 < d + q.k; n = np.count_nonzero(near)
        if n == 0: continue
        if n > .7 * len(p): d = smin(d, q.d(p), q.k)
        else: i = np.nonzero(near)[0]; d[i] = smin(d[i], q.d(p[i]), q.k)
    return d.astype(F)
P = []
def Cn(bone, a, b, r1, r2, k=.03, tag='fur', flow=None): return Prim(bone, 'c', (W(bone, a), W(bone, b), r1, r2), k, tag, flow)
def On(bone, c, r, k=.05, m=None, tag='fur', flow=None):
    R = G[bone][:3, :3]; M = (np.eye(3) if m is None else np.asarray(m)) @ R.T; return Prim(bone, 'e', (W(bone, c), r, M), k, tag, flow)
C = lambda *a, **k: P.append(Cn(*a, **k)); O = lambda *a, **k: P.append(On(*a, **k))
def both(fn):
    for s, d in (('L', 1), ('R', -1)): fn(s, d)
def tuft(bone, a, d, l, r, bend=(0, 0, 0), k=.016, n=4):  # a pointed lock of fur
    a = np.array(a, float); d = np.array(d, float); d /= np.linalg.norm(d); b = np.array(bend, float); pts = [a + d * l * t + b * l * t * t for t in np.linspace(0, 1, n + 1)]
    P.append(Bunch([Cn(bone, pts[i], pts[i + 1], r * (1 - i / n) ** .75 + .0028, r * (1 - (i + 1) / n) ** .75 + .0028, .006) for i in range(n)], k))
def curve(pts, n):  # a smooth line through the points
    q = np.asarray(pts, float); q = np.concatenate([[2 * q[0] - q[1]], q, [2 * q[-1] - q[-2]]]); out = []
    for t in np.linspace(0, len(pts) - 1, n + 1): i = min(int(t), len(pts) - 2); u = t - i; a, b, c, d = q[i:i + 4]; out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)
def lock(bone, pts, rs, n=10, k=.009, own=.0008):  # a combed lock of hair along a smooth line, as thick as rs says from end to end
    c = curve(pts, n); w = np.interp(np.linspace(0, 1, n + 1), np.linspace(0, 1, len(rs)), rs); return Bunch([Cn(bone, c[i], c[i + 1], w[i], w[i + 1], own) for i in range(n)], k)
NAILS = []   # bone, place of the middle, way to the tip, outward, half width, length (all in the bone's space)
CREASE = []  # bone, points, width, depth, how dark (in the bone's space)
# body: a pear with a tummy that hangs a little
O('hips', (0, .035, .012 * GI), (.148 * GI, .135, .135 * GI), .06); O('spine', (0, .05, .03 * GI), (.125 * GI, .135, .118 * GI), .07); O('chest', (0, .03, 0), (.108 * ME['bust'][0], .105 * ME['bust'][1], .09 * ME['bust'][2]), .07); TH_ = ME['throat']; C('neck', (0, -.05, 0), (0, .06, .02), .06 * TH_, .062 * TH_, .05)
O('hips', (0, .07, .055 * GI), (.112 * GI, .11, .1 * GI), .05)
both(lambda s, d: O('hips', (.062 * d, -.03, -.075), (.075, .075, .06), .05))  # seat
def digit(bones, pts, rs, k=.0065):  # a finger or toe: knob at every joint, waist between them
    out = []; a = np.array(pts, float)
    for i in range(len(a) - 1):
        m = (a[i] + a[i + 1]) / 2; w = min(rs[i], rs[i + 1]) * .9; out += [(bones[i], a[i], m, rs[i], w), (bones[i], m, a[i + 1], w, rs[i + 1])]
    return Bunch([Cn(b, x, y, r1, r2, k, 'skin') for b, x, y, r1, r2 in out], .0022)
def limbs(s, d):
    C('arm' + s, (0, .01, 0), (0, -ARM, 0), .052 * LI, .036 * LI, .035); C('arm' + s, (0, -.03, .004), (0, -ARM * .6, .006), .05 * LI, .04 * LI, .03)
    C('fore' + s, (0, 0, 0), (0, -ARM * .5, 0), .037 * LI, .046 * LI, .02); C('fore' + s, (0, -ARM * .5, 0), (0, -ARM * .86, 0), .046 * LI, .045 * LI, .02)
    # hand: wrist, back, pads of the palm, three fingers with knuckles, thumb. palm looks to -z, thumb towards the body
    h, c, t, th = 'hand' + s, 'curl' + s, 'tips' + s, 'thumb' + s; C(h, (0, .035, 0), (0, -.03, 0), .029, .033, .012, 'skin'); O(h, (.002 * d, -.057, .001), (.057, .052, .029), .02, tag='skin')
    O(h, (-.03 * d, -.05, -.018), (.024, .036, .019), .01, rot('z', .35 * d), 'skin'); O(h, (.031 * d, -.052, -.016), (.022, .037, .017), .01, rot('z', -.12 * d), 'skin'); O(h, (.004 * d, -.093, -.013), (.05, .0145, .016), .01, tag='skin')
    fing = []; off = .092
    for i, (x, ln, a) in enumerate(((-.0435, .95, -.2), (.002, 1.1, .01), (.048, .92, .23))):
        x *= d; a *= d; sa = math.sin(a); k0 = (x * .94, -.086, .006); e1 = (x + sa * .05, -off - .048 * ln, .013); e2 = (e1[0] + sa * .03, e1[1] - .03 * ln, .006); e3 = (e2[0] + sa * .022, e2[1] - .022 * ln, -.006); R = .0245 if i == 1 else .0234
        seg = []; Q = [np.array(q) for q in (k0, e1, e2, e3)]; w1, w2 = R * .86, R * .93; m = (Q[0] + Q[1]) / 2
        oc = np.array([0, off, 0]); ot = np.array([0, off + .05, 0])
        seg += [Cn(c, Q[0] + oc, m + oc, R * 1.0, w1, .006, 'skin'), Cn(c, m + oc, Q[1] + oc, w1, R * 1.06, .006, 'skin'), Cn(t, Q[1] + ot, Q[2] + ot, R * 1.04, w2, .006, 'skin'), Cn(t, Q[2] + ot, Q[3] + ot, w2, R * 1.05, .006, 'skin'), On(t, Q[1] + ot + [0, 0, .0075], (.0165, .0125, .0165), .008, tag='skin'), On(t, Q[3] + ot + [0, .002, -.006], (.0185, .02, .0185), .006, tag='skin')]
        fing.append(Bunch(seg, .0022)); O(h, (x * .95, -.083, .0165), (.0165, .0165, .0155), .012, tag='skin')
        ax = unit(Q[3] - Q[2]); NAILS.append((t, Q[2] * .25 + Q[3] * .75 + ot, ax, (0, -ax[2], -ax[1]) if False else unit(np.cross(ax, np.cross((0, 0, 1.0), ax))), R * .74, R * 1.02))
        for dy, wd, dk in ((.0045, 1.0, .26), (-.0045, 1.0, .26)): CREASE.append((t, [Q[1] + ot + [-.0125 * wd, dy + .0025, .017], Q[1] + ot + [0, dy, .026], Q[1] + ot + [.0125 * wd, dy + .0025, .017]], .003, 1.0, dk))
        for q, b, o in ((Q[1], t, ot), (Q[0] * .8 + Q[1] * .2, c, oc)): CREASE.append((b, [q + o + [-.017, 0, -.012], q + o + [0, -.001, -.024], q + o + [.017, 0, -.012]], .0036, .7, .36))
        for sx in (-1, 1): CREASE.append((h, [(x * .95 + sx * .004, -.066, .031), (x * .95 + sx * .0075, -.078, .034)], .002, .5, .3))
    P.append(Bunch(fing, .012))
    T1, T2, T3 = np.array([-.036 * d, -.034, -.006]), np.array([-.049 * d, -.06, -.008]), np.array([-.056 * d, -.084, -.014])
    P.append(Bunch([Cn(th, (.016 * d, .002, -.004), (-.018 * d, -.018, -.006), .026, .0235, .01, 'skin'), Cn(th, (-.018 * d, -.018, -.006), T1, .0225, .0245, .006, 'skin'), Cn(th, T1, T2, .024, .0222, .006, 'skin'), Cn(th, T2, T3, .0222, .0255, .006, 'skin'), On(th, T1 + [-.004 * d, 0, .008], (.0165, .014, .0165), .008, tag='skin')], .014))
    ax = unit(T3 - T2); up = np.array([-.45 * d, 0, 1.0]); NAILS.append((th, T2 * .2 + T3 * .8, ax, unit(up - ax * (up @ ax)), .0185, .025))
    for dy, dk in ((.0045, .26), (-.0045, .26)): CREASE.append((th, [T1 + [-.019 * d, dy, .008], T1 + [-.012 * d, dy - .003, .024], T1 + [.006 * d, dy + .002, .023]], .003, 1.0, dk))
    CREASE.extend([(h, [(-.03 * d, -.094, -.026), (-.008 * d, -.078, -.031), (-.004 * d, -.05, -.033), (-.01 * d, -.034, -.032)], .0045, .8, .36), (h, [(.047 * d, -.075, -.024), (.02 * d, -.078, -.031), (-.006 * d, -.084, -.031)], .0045, .7, .3), (h, [(.044 * d, -.1, -.02), (.01 * d, -.107, -.028)], .004, .5, .22)])
    # leg and foot: a heavy big toe and three smaller ones, knuckles up
    C('leg' + s, (0, 0, 0), (0, -L, .012), .08 * LI, .047 * LI, .05); C('shin' + s, (0, 0, .012), (0, -L * .82, 0), .048 * LI, .044 * LI, .03); O('leg' + s, (0, -L, .022), (.04 * LI, .042, .036), .03)
    f = 'foot' + s; C(f, (0, .035, -.004), (0, -.012, -.012), .036, .042, .016, 'skin'); C(f, (0, -.02, -.034), (.008 * d, -.018, .065), .037, .043, .03, 'skin'); O(f, (.012 * d, -.028, .083), (.066, .029, .042), .026, tag='skin'); O(f, (0, -.03, -.05), (.036, .027, .03), .02, tag='skin')
    toes = []
    for j, (x, z0, ln, r, a) in enumerate(((-.04, .106, .07, .0285, -.2), (.009, .118, .062, .0215, .03), (.0465, .11, .055, .0205, .2), (.0765, .094, .045, .0185, .42))):
        x *= d; a *= d; dr = np.array([math.sin(a), 0, math.cos(a)]); q0 = np.array([x * .92, -.026, z0 - .022]); q1 = q0 + dr * (ln * .55 + .01) + [0, .0075 + (.026 - r) * .3, 0]; q2 = np.array([q0[0], 0, q0[2]]) + dr * (ln + .022) + [0, -.055 + r * .98, 0]; m1 = (q0 + q1) / 2; m2 = (q1 + q2) / 2
        toes.append(Bunch([Cn(f, q0, m1, r * .95, r * .88, .006, 'skin'), Cn(f, m1, q1, r * .88, r * 1.0, .006, 'skin'), Cn(f, q1, m2, r * 1.0, r * .92, .005, 'skin'), Cn(f, m2, q2, r * .92, r * 1.04, .005, 'skin'), On(f, q1 + [0, .006, 0], (r * .8, r * .7, r * .66), .007, tag='skin')], .0022))
        O(f, q0 + [0, .012, -.006], (r * .75, r * .62, r * .9), .012, tag='skin'); ax = unit(q2 - m2 + [0, -.001, 0]); up = np.array([0, 1.0, .25]); NAILS.append((f, m2 * .1 + q2 * .9 + [0, 0, 0], ax, unit(up - ax * (up @ ax)), r * .76, r * 1.02))
        sd = np.array([dr[2], 0, -dr[0]])
        for dz, dk in ((-.0045, .28), (.0045, .28)): CREASE.append((f, [q1 + sd * r * .62 + dr * (dz - .002) + [0, r * .75, 0], q1 + dr * dz + [0, r * 1.2, 0], q1 - sd * r * .62 + dr * (dz - .002) + [0, r * .75, 0]], .003, 1.0, dk))
    P.append(Bunch(toes, .014))
    for z, w in ((.0, .03), (.008, .034)): CREASE.append((f, [(-w, .004, .03 + z), (0, .012, .036 + z), (w, .004, .03 + z)], .002, .5, .3))
    # locks: a cuff of a few heavy ones at the wrist and the ankle, a flag at the elbow, one at the shoulder
    if LI > 1.05:  # a thick arm: soft locks that lie on it all the way round, or only their tips would show, like thorns
        for q, (l, w) in enumerate(((.08, 1), (.066, .9), (.086, 1.05), (.07, .92), (.082, 1), (.064, .9), (.078, 1), (.068, .92), (.074, .95))):
            a = q / 9 * 2 * math.pi + .35; o = np.array([math.cos(a), 0, math.sin(a)]); side = np.array([-o[2], 0, o[0]]); tuft('fore' + s, o * (.046 * LI - .012) + [0, -ARM * .66, 0], o * .16 + side * .18 + [0, -1, 0], l * 1.18, .023 * w * LI ** .5, -o * (.3 * LI - .29) - side * .34, .009, 6)
    else:
      for q, (l, w) in enumerate(((.085, 1), (.058, .85), (.1, 1.05), (.062, .9), (.09, 1), (.056, .85), (.076, .95))):
        a = q / 7 * 2 * math.pi + .35; o = np.array([math.cos(a), 0, math.sin(a)]); side = np.array([-o[2], 0, o[0]]); tuft('fore' + s, o * .029 * LI + [0, -ARM * .78, 0], o * .3 + side * .12 + [0, -1, 0], l, .0215 * w * LI ** .5, o * .3 - side * .25, .014, 5)
    for q, (l, w) in enumerate(((.06, 1), (.042, .85), (.068, 1.05), (.045, .9), (.058, 1), (.04, .85))):
        a = q / 6 * 2 * math.pi + .1; o = np.array([math.cos(a), 0, math.sin(a)]); side = np.array([-o[2], 0, o[0]]); tuft('shin' + s, o * max(.028 * LI, .046 * LI - .018) + [0, -L * .7, 0], o * .38 + side * .1 + [0, -1, 0], l if WHO < FIVE else l * (L / .17) ** 1.5, .0205 * w * LI ** .5, o * .3 - side * .2, .014, 5)
    for y, l, b, r in ((.012, .074, .1, .024), (-.03, .058, .42, .02), (.05, .05, -.15, .02)) if LI < 1.4 else (): tuft('fore' + s, (0, y - .005, -.012), (0, .2 + b, -1), l, r * LI ** .5, (0, .5, 0), .02, 5)
    tuft('arm' + s, (.0, .03, -.015), (.7 * d, .7, -.3), .05, .02, (.3 * d, 0, 0), .02)
both(limbs)
C('tail', (0, 0, .03), (0, 0, -.05), .036, .024, .03)
NB = len(P)
# head
RI = ME['ridge']; CH = ME['cheek']; back = (0, 0, 0)
O('head', (0, .255, -.012), (.178 * ME['head'][0], .19 * ME['head'][1], .168), .03); O('head', (0, .16, -.02), (.15, .12, .14), .06)
both(lambda s, d: O('head', (ME['sock'][0] * d, .315, .088), (ME['sock'][1], ME['sock'][2], .083), .035))                                        # socket
both(lambda s, d: O('head', (.079 * d, .392, .108), (.062, .026 * RI ** .5, .044 + .012 * (RI - 1)), .03, rot('z', -.2 * d)))                         # the bone over each eye, a dip between them
mw, mh, mf = ME['muz']; O('head', (0, .1, .102), (.128 * mw, .076 * mh, .11 * mf), .045); both(lambda s, d: O('head', (.047 * mw * d, .1, .146 * mf), (.062 * mw, .052 * mh, .064), .035))   # muzzle with two full lips
both(lambda s, d: O('head', ((.09 + .03 * (CH - 1)) * d, .19, .118), (.074 * CH ** .7, .06 * CH ** .5, .07), .05))                  # cheeks, round as apples; they come right up under the eyes
both(lambda s, d: O('head', (ME['jowl'][0] * d, .098, .055), (ME['jowl'][1] * CH ** .5, .08, .08), .055))  # and down into the jaw, no hollow
GA = ME['gape']; JX = ME['jowl'][0] / .092; O('jaw', (0, -.122 * GA - .062 * (ME['chin'] - 1), .08), (.096 * JX, .056 * ME['chin'], .1), .03); C('jaw', (.09 * JX, -.03, .03), (.045 * JX, -.115 * GA, .075), .052, .05, .06); C('jaw', (-.09 * JX, -.03, .03), (-.045 * JX, -.115 * GA, .075), .052, .05, .06)
def ear(s, d):
    ew, eh, et = ME['earr']; M = rot('y', et * d); E = ME['ear'][0]; O('ear' + s, (.068 * d * E * ew, .012, 0), (.092 * E * ew, .098 * E * eh, .026), .02, M, 'ear')
both(ear)
if WHO == 6:  # a long nose: a narrow bridge from between the eyes, a round end that hangs over the lip
    C('head', (0, .275, .145), (0, .21, .2), .017, .023, .03, 'skin'); C('head', (0, .21, .2), (0, .155, .25), .023, .032, .02, 'skin'); O('head', (0, .14, .262), (.037, .033, .032), .02, tag='skin')
# hair, everybody their own
HAIR = len(P)
TOP = .415 + .19 * (ME['head'][1] - 1)
def whisk(rows):
    def side(s, d):
        for y, z, l, dy, r in rows: tuft('head', (.135 * ME['head'][0] * d, y, z), (.8 * d, dy, -.25), l, r, (.15 * d, -.25 if dy < 0 else .3, 0), .02, 5)
    both(side)
if WHO == 0:  # red: long locks swept over to one side
    for x, z, dx, dz, l, r in ((.0, .06, .7, .75, .19, .05), (.05, .01, .95, .2, .17, .046), (-.05, .035, .3, .7, .15, .046), (-.02, -.035, .6, -.4, .17, .05), (.045, -.07, .8, -.9, .13, .04), (-.065, -.055, .1, -.7, .11, .04), (0, -.12, .3, -1.6, .11, .038), (.03, .075, 1.1, .5, .12, .03), (-.03, .07, .5, 1.0, .1, .026)): tuft('head', (x, TOP, z - .02), (dx * .4, 1, dz * .45), l, r, (dx * .85, -.35, dz * .55), .022, 6)
    whisk(((.13, .0, .085, -.45, .03), (.085, -.01, .095, -.8, .03), (.04, -.01, .07, -1.2, .03)))
elif WHO == 1:  # blue: a rocker's quiff rolled up over the brow, combed back behind it, heavy sideburns
    q = [(0, TOP - .02, -.09), (0, TOP + .045, -.03), (0, TOP + .085, .045), (0, TOP + .075, .115), (0, TOP + .035, .13)]
    for x in (-.052, -.018, .018, .052):
        P.append(Bunch([Cn('head', (x * (1 - .08 * i), q[i][1] - abs(x) * .3, q[i][2]), (x * (1 - .08 * (i + 1)), q[i + 1][1] - abs(x) * .3, q[i + 1][2]), (.05, .062, .066, .056, .036)[i] * .7, (.05, .062, .066, .056, .036)[i + 1] * .7, .01) for i in range(4)], .009))
    for x in (-.05, 0, .05): tuft('head', (x, TOP - .05, -.13), (x * 2, -.35, -1), .1, .042, (0, -.5, 0), .024, 5)
    tuft('head', (.035, TOP + .035, .135), (.35, -.5, .6), .06, .02, (.2, 1.0, .2), .012, 5)
    whisk(((.15, .035, .055, -1.6, .034), (.1, .045, .06, -1.8, .032), (.05, .045, .06, -2.0, .028)))
elif WHO == 2:  # yellow: everything tied up on top, bursting out like a pineapple
    C('head', (0, TOP - .02, -.02), (0, TOP + .06, -.025), .048, .026, .03)
    for i in range(9): a = i / 9 * 2 * math.pi + .2; l = .16 + .03 * (i % 3); tuft('head', (0, TOP + .055, -.025), (math.cos(a) * .75, 1.0 + .25 * (i % 2), math.sin(a) * .75), l, .027, (math.cos(a) * .5, -.75, math.sin(a) * .5), .008, 7)
    tuft('head', (0, TOP + .055, -.025), (.05, 1, 0), .18, .028, (.1, 0, 0), .008, 5); whisk(((.1, .0, .065, -.6, .024), (.06, -.01, .055, -1.0, .022)))
elif WHO == 3:  # green: a cloud of curls
    rs = np.random.RandomState(4); g = (1 + 5 ** .5) / 2
    for i in range(46):
        y = 1 - (i + .5) / 46 * 1.25; a = 2 * math.pi * i / g; q = math.sqrt(max(0, 1 - y * y)); d = np.array([math.cos(a) * q, y, math.sin(a) * q])
        if d[2] > .42 and d[1] < .8 or d[2] > .1 and d[1] < .28: continue
        O('head', np.array([0, .275, -.03]) + d * [.185, .195, .17], [.05 + .012 * rs.rand()] * 3, .006, flow=np.cross(d, (.3, 1, .2)))
elif WHO == 5:  # swept up and set for the evening: every lock climbs straight from the hairline, swells and folds in under a big round bun
    O('head', (0, .45, -.045), (.19, .125, .165), .03)
    for i in range(15):
        a = (i + .5) / 15 * 2 * math.pi; f = max(0, math.cos(a)); w = (1.16, .8, 1.04, .9, 1.2, .78)[i % 6]; y0 = .15 + .315 * max(0, math.cos(a / 2 if a < math.pi else (2 * math.pi - a) / 2)) ** 1.6; top = .55 + .022 * f + .012 * math.sin(i * 1.7); pts = []
        for u, R_, v in ((0, .172, 0), (.22, .2, .26), (.48, .226, .58), (.74, .2, .9), (.9, .135, 1.06), (1, .05, 1.0)): b = a + (.4 + .5 * f) * u ** 1.3 + .05 * math.sin(4 * u + i); pts.append((R_ * 1.02 * math.sin(b), y0 + (top - y0) * v, -.035 - .02 * u + R_ * .87 * math.cos(b)))
        P.append(lock('head', pts, (.015, .034 * w, .05 * w, .052 * w, .044, .03), 14, .008))
    coil = []
    for q in range(12): b = .5 + q / 11 * 11.2; r = .086 - .074 * (q / 11) ** 1.5; coil.append((r * math.sin(b), .628 + .062 * (q / 11) ** 1.2, -.055 + r * math.cos(b)))
    P.append(lock('head', coil, (.034, .043, .043, .04, .034, .024), 34, .006, .002)); O('head', (0, .612, -.055), (.095, .06, .095), .006)
    both(lambda s, d: tuft('head', (.176 * d, .2, .02), (.25 * d, 1, -.1), .16, .026, (.1 * d, 0, -.35), .014, 6))  # combed up in front of the ears
elif WHO == 6:  # a parting drawn with a ruler: combed flat to one side, and one cowlick that will not lie down
    for i, z in enumerate((.102, .074, .046, .016, -.016, -.05, -.086, -.122)):
        w = (.86, .92, .86, .88, .86, .88, .88, .86)[i]; up = (.026, .03, .024, .018, .012, .005, -.002, -.012)[i]
        P.append(lock('head', [(.06, .452 + up * .4, z), (.0, .478 + up, z + .006), (-.075, .464 + up, z + .004), (-.134, .405 + up * .4, z - .006), (-.158, .325, z - .02), (-.15, .25, z - .035)], (.018, .034 * w, .037 * w, .034, .028, .011), 12))
    for z, l in ((.08, 0), (.052, .01), (.022, 0), (-.01, .015), (-.044, .01), (-.078, .025), (-.11, .03)): P.append(lock('head', [(.067, .448, z), (.108, .43, z), (.143, .375, z - .006), (.152, .30 - l, z - .02)], (.012, .022, .023, .008), 9))
    for i, x in enumerate((-.125, -.088, -.046, .0, .046, .088, .125)): e = 1 - (x / .16) ** 2; P.append(lock('head', [(x * .45 - .01, .456, -.1), (x * .95, .415, -.075 - .078 * e), (x * 1.08, .31, -.075 - .1 * e), (x * 1.0, .2 - .02 * (i % 2), -.07 - .092 * e), (x * .92, .135 - .03 * (i % 2), -.06 - .07 * e)], (.022, .032, .034, .027, .008), 9))
    tuft('head', (-.012, .46, -.115), (-.1, 1, -.35), .115, .02, (.75, -.35, .1), .012, 7); tuft('head', (.02, .455, -.125), (.35, 1, -.5), .075, .016, (.7, -.2, 0), .012, 6)
    whisk(((.12, .02, .04, -1.7, .02), (.08, .02, .036, -1.9, .017)))
elif WHO == 7:  # a smooth cap with a fringe cut dead straight, everything else drawn back to one side into a plait
    O('head', (0, .305, -.035), (.188, .205, .18), .02); K0 = np.array((-.085, .475, -.12))
    def snip(l, at, out): P.append(Cut(l, W('head', at), out))
    for i in range(11):
        x = (i - 5) * .0305; b = 1 - (x / .19) ** 2; snip(lock('head', [(x * .25 - .01, .526 - .3 * x * x, -.05), (x * .68, .524 - 1.1 * x * x, .035), (x * 1.0, .474 - 1.7 * x * x, .118 * b + .012), (x * 1.05, .37, .152 * b + .008)], (.02, .033, .033, .03), 11, .0035, .0006), (0, .42 + (.0, .006, -.004, .004, -.002)[i % 5], 0), ((.12, -.1, .05)[i % 3], -1, 0))
    def curtain(s, d):
        for q, (zz, yy) in enumerate(((.082, .2), (.05, .235), (.015, .27))): snip(lock('head', [(.05 * d, .512, zz * .4), (.136 * d, .452, zz * .96), (.186 * d, .35, zz + .002), (.196 * d, .25, zz), (.188 * d, .14, zz)], (.02, .03, .031, .028, .024), 11, .007), (.19 * d, yy, zz), (.0, -1, -.55))
    both(curtain)
    for i in range(12):  # combed from all round to where the plait begins
        a = math.pi * (.42 + 1.16 * i / 11); e = np.array((.19 * math.sin(a), .27 if .5 < i / 11 * 1.16 + .42 < 1.5 else .33, -.03 + .16 * math.cos(a))); e[1] -= .13 * max(0, -math.cos(a)); m_ = (e + K0) / 2; o_ = unit(m_ - np.array((0, .28, -.03))); m_ = np.array((0, .29, -.03)) + o_ * .213
        P.append(lock('head', [e, e * .55 + m_ * .45 + o_ * .012, m_, K0 * .97], (.024, .033, .035, .026), 9, .007))
    for q in (-1, 0, 1): P.append(lock('head', [K0 + (q * .014, 0, q * .014), (-.135 + q * .02, .57, -.165 + q * .024), (-.215 + q * .022, .575, -.195 + q * .026), (-.275 + q * .024, .5, -.195 + q * .014), (-.292 + q * .012, .385, -.17)], (.03, .038, .043, .042, .034), 14, .007))
    for i in range(13):  # three strands seen from outside: leaves that cross to and fro, smaller towards the end
        q = i / 12; y = .004 - .0385 * i; d = 1 if i % 2 else -1; b = min(3, int(max(0, -y) / .12)); w = 1.12 - .45 * q ** 1.6; P.append(On(('plait', 'plait2', 'plait3', 'plait4')[b], (.021 * d * w, y + .12 * b, 0), (.038 * w, .053 * w, .038 * w), .0035, rot('z', .66 * d), flow=(-.6 * d, -1, 0)))
    for i in range(6): a = i / 6 * 2 * math.pi + .4; tuft('plait4', (math.cos(a) * .008, -.15, math.sin(a) * .008), (math.cos(a) * .4, -1, math.sin(a) * .4), .12 + .02 * (i % 2), .022, (-math.cos(a) * .35, 0, -math.sin(a) * .35), .006, 5)
else:  # white: bald on top but for one wisp, wild wings at the sides, a long beard
    tuft('head', (.01, TOP - .01, .0), (.2, 1, .1), .14, .021, (.9, -.2, .3), .02, 6); tuft('head', (-.012, TOP - .01, -.02), (-.25, 1, -.2), .11, .019, (-.6, -.1, 0), .02, 5)
    def wing(s, d):
        for y, z, l, dy, r in ((.36, -.05, .16, .75, .042), (.3, -.07, .18, .3, .046), (.24, -.08, .16, -.1, .046), (.13, -.03, .14, -.45, .038), (.07, -.02, .13, -.9, .036)): tuft('head', (.13 * d, y, z), (.9 * d, dy, -.4), l, r, (.2 * d, .35 if dy > 0 else -.3, 0), .018, 6)
        for x, z, l in ((.075, .09, .1), (.045, .125, .13)): tuft('jaw', (x * d, -.15, z), (.25 * d, -1, .25), l, .034, (-.2 * d, 0, .25), .018, 6)
    both(wing); tuft('jaw', (0, -.158, .14), (0, -1, .3), .18, .038, (.1, 0, .3), .018, 6)
HAIR = P[HAIR:]; LV = [q for x in P for q in x.leaves()]; HL = [q for x in HAIR for q in x.leaves()]
TILT = ME['tilt']  # the eyes lean together at the top
EYE = {s: (np.array([(ME['eye'][0] + .0035) * d, .302, .118]), np.array([*ME['eye'], .07]), rot('z', TILT * d).T) for s, d in (('L', 1), ('R', -1))}
# mouth, in head space
MW, MY, MK, MO = ME['mouth'], .08, 4.2, .118 * GA
def lip_top(x): return MY - .012 + MK * x * x
def lip_bot(x): return lip_top(x) - MO * np.sqrt(np.maximum(0, 1 - np.minimum(1, np.abs(x) / MW) ** 2.3))
HI = np.linalg.inv(G['head']); HG = G['head']
def tohead(p): return (p @ HI[:3, :3].T + HI[:3, 3]).astype(F)
toW = lambda h: np.asarray(h) @ HG[:3, :3].T + HG[:3, 3]
def hole(h, grow=0.0):
    x, y, z = h.T; ax = np.minimum(np.abs(x), MW * 1.25); t = lip_top(ax); b = lip_bot(np.minimum(ax, MW * .999)); sl = 1 / np.sqrt(1 + (2 * MK * ax) ** 2)
    f = smax((y - t) * sl, (b - y) * .75, .012); f = smax(f, (np.abs(x) - MW + .014), .016); return smax(f - grow, -(z - .0), .03)
headonly = lambda p: blend(P[NB:], p)
def face_z(x, y):  # how far the closed face reaches at x, y
    z = np.linspace(.3, .0, 240); q = np.stack([np.full(240, x), np.full(240, y), z], -1); d = headonly(toW(q).astype(F)); i = np.argmax(d < 0); return float(z[i])
LIPS = []; XL = MW - .016; xs = np.linspace(-XL, XL, 15)
for top in (0, 1):
    pts = []
    for x in xs: y = lip_top(x) + .0085 if top else lip_bot(x) - .0105; z = face_z(x, y); pts.append(((x, y, z - (.006 if top else .0045)), (.0105 if top else .0142) * (1 - .72 * (abs(x) / XL) ** 3)))
    LIPS += [Prim('head' if top else 'jaw', 'c', (toW(a[0]), toW(b[0]), a[1], b[1]), .012 if top else .011, 'skin') for a, b in zip(pts, pts[1:])]
LIPB = Bunch(LIPS, .012); [setattr(q, 'k', .005) for q in LIPS]
LASH = {5: ((.45, .3, .055), (.72, .39, .065), (.98, .38, .07)), 7: ((.35, .26, .05), (.65, .38, .06), (.95, .5, .068), (1.22, .56, .075))}  # way round the eye, length, thickness, measured in the eye
FLAT = np.array([1, 1, 0], F)
SMILE = {s: [((MW - .03) * d, .162, .2), ((MW - .012) * d, .148, .19), ((MW + .006) * d, .124, .165), ((MW + .012) * d, .092, .135), ((MW + .006) * d, .06, .115)] for s, d in (('L', 1), ('R', -1))}
def polydist(p, pts):
    d = np.full(len(p), 9., F)
    for a, b in zip(pts, pts[1:]): d = np.minimum(d, cone(p, a, b, 0, 0))
    return d
def field(p, solid=False):
    p = p.astype(F); d = blend(P[:NB], p); hd = blend(P[NB:], p); d = smin(d, hd, .012); h = tohead(p)
    if solid: return d
    near = np.nonzero(hd < .12)[0]
    if len(near):
        e = d[near]; h = h[near]
        for s, sg in (('L', 1), ('R', -1)):
            e = e + .0042 * np.exp(-(polydist(h * FLAT, np.array(SMILE[s]) * FLAT) / .0085) ** 2) * smoothstep(.04, .07, h[:, 2]) * smoothstep(MW - .035, MW, np.abs(h[:, 0]))                                                                       # the fold from the nose round the mouth
            c, r, m = EYE[s]; e = smax(e, -egg(h, c, r * .92, m), .008); E = ME['ear'][0]
            ew, eh, et = ME['earr']; M = rot('y', et * sg); ec = np.array(J['ear' + s][1]) + np.array([.068 * sg * E * ew, .012, 0]) + M[2] * .022; e = smax(e, -egg(h, ec, (.064 * E * ew, .07 * E * eh, .034), M), .007)         # ear shell
            if WHO != 6: e = smax(e, -egg(h, (.021 * sg, .142, .213), (.0115, .009, .02), rot('z', .5 * sg)), .008)                                             # nostrils
        e = smax(e, -hole(h), .014); e = smin(e, LIPB.d(p[near]), .018); d[near] = e
    b = p - NAVEL; q = np.nonzero(np.abs(b).max(1) < .05)[0]
    if len(q): d[q] = smax(d[q], -egg(p[q], NAVEL + [0, 0, .004], (.0085, .0105, .016)), .012)
    return d
NAVEL = W('spine', (0, -.025, 0)); z = np.linspace(.3, .05, 200); NAVEL = np.array([0, NAVEL[1], z[np.argmax(blend(P[:NB], np.stack([0 * z, 0 * z + NAVEL[1], z], -1).astype(F)) < 0)]])
# ---------------------------------------------------------------- many at once
def _run(a): return a[0](*a[1])
FN = {}
def _call(a): return FN[a[0]](a[1])
def par(name, p, n=40000):
    FN['field'] = field; q = np.array_split(p.astype(F), max(1, len(p) // n))
    if len(q) < 3: r = [FN[name](x) for x in q]
    else:
        with mp.get_context('fork').Pool(4) as o: r = o.map(_call, [(name, x) for x in q], 1)
    return tuple(np.concatenate(x) for x in zip(*r)) if isinstance(r[0], tuple) else np.concatenate(r)
# ---------------------------------------------------------------- surface nets on a narrow band
def mesh(f, lo, hi, h):
    lo = np.array(lo); H = h * 4; n = np.ceil((np.array(hi) - lo) / H).astype(int); g = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3); v = f((lo + (g + .5) * H).astype(F))
    g = g[np.abs(v) < H * 1.6]; sub = np.stack(np.meshgrid(*[np.arange(5)] * 3, indexing='ij'), -1).reshape(-1, 3); keys = (g[:, None] * 4 + sub).reshape(-1, 3); N = (n * 4 + 2); K = keys[:, 0] * N[1] * N[2] + keys[:, 1] * N[2] + keys[:, 2]; K = np.unique(K)
    ijk = np.stack([K // (N[1] * N[2]), K // N[2] % N[1], K % N[2]], -1); val = f((lo + ijk * h).astype(F))
    full = np.full(int(np.prod(N)), 1e3, F); full[K] = val; full = full.reshape(N)
    c = [full[a:N[0] - 1 + a, b:N[1] - 1 + b, e:N[2] - 1 + e] for a in (0, 1) for b in (0, 1) for e in (0, 1)]; ok = np.ones(c[0].shape, bool); neg = np.zeros(c[0].shape, np.int8)
    for q in c: ok &= q < 900; neg += q < 0
    act = ok & (neg > 0) & (neg < 8); ci = np.argwhere(act); vid = np.full(act.shape, -1, int); vid[act] = np.arange(len(ci)); V = lo + (ci + .5) * h; quads = []
    for ax in range(3):
        a = full; sl0 = [slice(1, -2)] * 3; sl1 = list(sl0); sl1[ax] = slice(2, -1); u, w = a[tuple(sl0)], a[tuple(sl1)]; cr = np.argwhere(((u < 0) != (w < 0)) & (u < 900) & (w < 900)) + 1; s = a[cr[:, 0], cr[:, 1], cr[:, 2]] < 0; o1, o2 = [i for i in range(3) if i != ax]; e1 = np.eye(3, dtype=int)[o1]; e2 = np.eye(3, dtype=int)[o2]
        q = [vid[tuple((cr - e).T)] for e in (0 * e1, e1, e1 + e2, e2)]; q = np.stack(q, -1); flip = s if ax != 1 else ~s; q[~flip] = q[~flip][:, ::-1]; quads.append(q[(q >= 0).all(1)])
    return V, np.concatenate(quads)
def grad(f, p, e=.0012):
    o = np.eye(3) * e; q = np.concatenate([p + o[i] * s for i in range(3) for s in (1, -1)] + [p]); v = f(q).reshape(7, -1); g = np.stack([v[2 * i] - v[2 * i + 1] for i in range(3)], -1) / (2 * e); l = np.linalg.norm(g, axis=1, keepdims=True); return g / np.maximum(l, 1e-6), l[:, 0], v[6]
def snap(f, V, n=4, e=.0012):
    for _ in range(n): g, l, d = grad(f, V, e); V = V - g * np.clip(d / np.maximum(l, .3), -CELL, CELL)[:, None] * .9
    return V
def thin(V, Q, tris, care=None):  # care 0-1: how much a place matters
    import bpy
    me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], Q.tolist()); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob); n = len(Q) * 2; md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, tris / n); md.use_collapse_triangulate = True
    if care is not None:
        vg = ob.vertex_groups.new(name='w'); lv = np.round(np.clip(care, 0, 1) * 10) / 10
        for x in np.unique(lv): vg.add(np.nonzero(lv == x)[0].tolist(), float(x), 'REPLACE')
        md.vertex_group = 'w'; md.vertex_group_factor = 1.0; md.invert_vertex_group = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); v = np.empty(len(ev.vertices) * 3); ev.vertices.foreach_get('co', v); ev.calc_loop_triangles(); t = np.empty(len(ev.loop_triangles) * 3, np.int32); ev.loop_triangles.foreach_get('vertices', t); return v.reshape(-1, 3), t.reshape(-1, 3)
def outward(V, T, N): a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; w = (np.cross(b - a, c - a) * N[T].sum(1)).sum(1) < 0; T[w] = T[w][:, ::-1]; return T
# ---------------------------------------------------------------- paint: how far inside bare skin (metres, + = skin)
def mind(leaves, p):
    d = np.full(len(p), .3, F)
    for q in leaves: i = np.nonzero((np.linalg.norm(p - q.mid, axis=1) - q.R) * .85 < d)[0]; d[i] = np.minimum(d[i], q.d(p[i])) if len(i) else d[i]
    return d
def skin(p):
    p = p.astype(F); h = tohead(p); x, y, z = h.T; fur, bare, er = [mind([q for q in LV if q.tag == t], p) for t in ('fur', 'skin', 'ear')]
    s = np.clip((fur - bare) * .8, -.05, .05); s = np.maximum(s, np.clip((fur - er) * .8, -.05, .05))
    # face: two lobes over the eyes that meet in a point at the brow; at the sides the hair runs down in front of the ears and round the jaw
    xf = x / ME['face']; lobes = -smin(-(.118 - np.hypot((np.abs(xf) - .076) * .95, (y - .312) * .9)), -(.2 - np.hypot(xf * .9, (y - .1) * np.where(y < .1, .72, .95))), ME['peak'])
    if WHO == 7: lobes = np.maximum(lobes, .2 - np.hypot(x, (y - .26) * .95))  # bare right up under the fringe
    zb = .012 + .055 * smoothstep(.16, .4, y) + .03 * smoothstep(.12, .0, y) * smoothstep(-.12, -.02, y) + .006 * np.sin(y * 75)
    face = smin(lobes, (z - zb) * .9, .03); face = np.where((y > (-.112 if WHO == 4 else -.17 - .06 * (ME['chin'] - 1))) & (headonly(p) < .006) & (z > -.02) & (np.abs(x) < (.2 if WHO < FIVE else .27)), face, -.05)
    face = np.minimum(face, mind(HL, p) - (np.where((y < .408) & (z > .1), 0, .005) if WHO == 7 else .005))  # hair stays hair, also where it lies over the face; her cap runs close under the forehead
    b = p - np.asarray(W('spine', (0, .0, 0)), F); wv = .112 * GI - .055 * GI * smoothstep(-.02, .2, b[:, 1]); bel = smin(wv - np.sqrt(b[:, 0] ** 2 + np.maximum(0, -b[:, 1] - .0) ** 2 * .62), .235 - b[:, 1], .05); bel = np.minimum(bel, b[:, 2] - .02); bel = np.where((y < -.04) & (np.abs(p[:, 0]) < .14 * max(1, GI)), bel, -.05)  # belly: a pear from the breastbone down
    bel = np.minimum(bel, mind(HL, p) - .005)  # a beard hangs over it
    s = np.clip(np.maximum(np.maximum(s, face), bel), -.05, .05); s = np.maximum(s, np.clip(.012 - LIPB.d(p) * 1.5, -.05, .05)); m = hole(h); return np.where((m < .025) & (np.abs(x) < MW + .004) & (z < .09) & (z > .0), np.maximum(s, .02), s)
def flow(p, n):  # which way the fur lies
    f = np.zeros((len(p), 3)); w = np.zeros(len(p)); D = np.full(len(p), .3, F); fl = [q for q in LV if q.tag == 'fur']; m = mind(fl, p); ids = {id(q) for q in LV[sum(len(x.leaves()) for x in P[:NB]):]}; hair = {id(q) for q in HL}
    for q in fl:
        i = np.nonzero((np.linalg.norm(p - q.mid, axis=1) - q.R) * .85 < m + .05)[0]
        if len(i) == 0: continue
        e = np.exp(-(q.d(p[i]) - m[i]) / .012); v = q.flow
        if id(q) in ids and id(q) not in hair and q.bone in ('head', 'jaw'): v = unit(p[i] - toW([0, .3, .24]))
        f[i] += e[:, None] * v
    f -= n * (f * n).sum(1, keepdims=True); return unit(f)
def blush(p):  # where blood shows: knuckles, tips, ears, cheeks, round the nose, the foot of the tummy
    h = tohead(p); x, y, z = h.T; ax = np.abs(x); b = np.zeros(len(p)); g = lambda c, r: np.exp(-(((np.stack([ax, y, z], -1) - c) / r) ** 2).sum(1))
    b = np.maximum(b, 1.0 * g((.1, .185, .15), (.05, .042, .1))); b = np.maximum(b, .55 * g((0, .15, .2), (.05, .035, .05))); 
    er = mind([q for q in LV if q.tag == 'ear'], p); b = np.maximum(b, .3 * smoothstep(.02, .0, er))
    for s, sg in (('L', 1), ('R', -1)): E = ME['ear'][0]; ew, eh, et = ME['earr']; M = rot('y', et * sg); b = np.maximum(b, 1.0 * smoothstep(.004, -.002, egg(h, np.array(J['ear' + s][1]) + np.array([.068 * sg * E * ew, .012, 0]) + M[2] * .022, (.064 * E * ew, .07 * E * eh, .034), M))); b = np.maximum(b, smoothstep(.02, -.004, LIPB.d(p.astype(F))) * (z > .02) * np.where(y < lip_top(np.minimum(ax, .12)) - .02, 1.0, .5))
    for s in 'LR':
        for bn, c, r, k in [('tips', (0, 0, .012), (.08, .017, .03), .75), ('tips', (0, -.062, -.004), (.08, .02, .04), .7), ('hand', (0, -.082, .022), (.07, .016, .022), .6), ('thumb', (-.056 * (1 if s == 'L' else -1), -.088, -.012), (.03, .02, .03), .7), ('foot', (0, -.02, .19), (.12, .03, .024), .75), ('foot', (0, .0, .148), (.12, .022, .016), .5), ('foot', (0, -.03, -.078), (.04, .03, .02), .5)]:
            q = (p - W(bn + s, c)) @ G[bn + s][:3, :3] / np.array(r); b = np.maximum(b, k * np.exp(-(q * q).sum(1)))
    q = (p - W('hips', (0, -.03, .12 * GI))) / np.array([.12 * GI, .05, .1]); return np.clip(np.maximum(b, .5 * np.exp(-(q * q).sum(1))), 0, 1)
def creases(p):  # (depth in mm, darkness)
    de = np.zeros(len(p), F); dk = np.zeros(len(p), F); lines = [(WPT(b, q), w, d, k) for b, q, w, d, k in CREASE]
    face = [(SMILE['L'][:4], .008, .2, .22), (SMILE['R'][:4], .008, .2, .22)]
    lines += [(toW(q), w, d, k) for q, w, d, k in face][:0]
    h = tohead(p); front = (h[:, 2] > .02) & (h[:, 1] > -.22) & (np.abs(h[:, 0]) < .21)
    def draw(i, x, q, w, d, k):
        e = polydist(x, q); ends = np.minimum(np.linalg.norm(x - q[0], axis=1), np.linalg.norm(x - q[-1], axis=1)); g = np.exp(-(e / w) ** 2) * smoothstep(-.002, .007, ends)
        de[i] = np.maximum(de[i], d * g); dk[i] = np.maximum(dk[i], k * np.maximum(g, .4 * np.exp(-(e / (w * 3)) ** 2)))
    for q, w, d, k in lines:
        i = np.nonzero(((p > q.min(0) - .03) & (p < q.max(0) + .03)).all(1))[0]
        if len(i): draw(i, p[i], q, w, d, k)
    for q, w, d, k in face:
        q = np.array(q) * FLAT; i = np.nonzero(front & ((h[:, :2] > q.min(0)[:2] - .03) & (h[:, :2] < q.max(0)[:2] + .03)).all(1))[0]
        if len(i): draw(i, h[i] * FLAT, q, w, d, k)
    for b, c, ax, up, hw, ln in NAILS:  # the bed of the nail
        q = (p - W(b, c)) @ G[b][:3, :3]; i = np.nonzero((np.abs(q) < .05).all(1))[0]; q = q[i]; u, v, t = np.abs(q @ np.cross(up, ax)) / hw, (q @ ax) / ln * 2, q @ up; r = (u ** 2.6 + np.abs(v) ** 2.6) ** (1 / 2.6); g = np.exp(-((r - 1.04) / .13) ** 2) * (t > 0); dk[i] = np.maximum(dk[i], (.4 - .22 * smoothstep(.2, 1, v)) * g); de[i] = np.maximum(de[i], .8 * g)
    return de, dk
WPT = lambda b, q: np.array([W(b, x) for x in q])
# ---------------------------------------------------------------- weights
def weights(p):
    D = np.full((len(p), len(NAMES)), 1e3, F); p = p.astype(F)
    for q in LV: i = IDX[q.bone]; D[:, i] = np.minimum(D[:, i], q.d(p))
    h = tohead(p); hd, ja = IDX['head'], IDX['jaw']; top = lip_top(np.minimum(np.abs(h[:, 0]), MW))
    m = D.min(1, keepdims=True); w = np.exp(-(D - m) / .014); w[D - m > .06] = 0
    for s in 'LR':  # fore, roll, turn: along the forearm
        i, r, t = IDX['fore' + s], IDX['roll' + s], IDX['turn' + s]; y = -((p - W('fore' + s, (0, 0, 0))) @ G['fore' + s][:3, :3])[:, 1] / ARM; a, b = smoothstep(.1, .5, y), smoothstep(.5, .85, y); k = w[:, i].copy(); w[:, i] = k * (1 - a); w[:, r] = k * (a - b); w[:, t] = k * b
    # jaw: everything under the mouth, melting into the cheeks at the corners
    s = w[:, hd] + w[:, ja]; mid = top - .055; c = smoothstep(.07, .125, np.abs(h[:, 0])); k = smoothstep(.03 + .035 * c, -.045 - .06 * c, h[:, 1] - mid) * smoothstep(-.06, .03, h[:, 2]); w[:, ja] = s * k; w[:, hd] = s * (1 - k)
    o = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, o, 1); ww[ww < .02] = 0; return o, ww / ww.sum(1, keepdims=True)
# ---------------------------------------------------------------- the parts
parts = []
def put(V, N, T, bi, bw, kind, loc=None, skinny=1.0): parts.append(dict(V=np.asarray(V, float), N=N, T=T, bi=bi, bw=bw, kind=kind, loc=np.zeros((len(V), 3)) if loc is None else loc, skin=skinny))
def one(n, k): o = np.zeros((k, 4), int); o[:, 0] = IDX[n] if isinstance(n, str) else n; w = np.zeros((k, 4)); w[:, 0] = 1; return o, w
if __name__ == '__main__':
    pf = lambda q: par('field', q)
    V, Q = mesh(pf, *ME['box'], CELL); say('net', len(V)); V = snap(pf, V, 3); say('snapped')
    h = tohead(V); care = np.full(len(V), .4); care[mind([q for q in LV if q.tag == 'ear'], V.astype(F)) < .006] = .9; sk = np.minimum.reduce([np.linalg.norm(V - W('hand' + s, (0, -.09, 0)), axis=1) / .13 for s in 'LR'] + [np.linalg.norm(V - W('foot' + s, (0, -.02, .06)), axis=1) / .15 for s in 'LR']); care = np.maximum(care, .94 * smoothstep(1.0, .8, sk)); care = np.maximum(care, .6 * smoothstep(.0, .05, h[:, 2]) * (h[:, 1] > -.2) * (h[:, 1] < .43)); care = np.where((np.abs(h[:, 0]) < .1) & (h[:, 2] < .04) & (h[:, 1] < .1) & (h[:, 1] > -.12), .1, care)
    V, T = thin(V, Q, TRIS, care); V = snap(pf, V, 2); N, _, _ = grad(pf, V, .002); N2, _, _ = grad(pf, V, .007); q = smoothstep(1.0, .85, np.minimum.reduce([np.linalg.norm(V - W('hand' + s, (0, -.09, 0)), axis=1) / .13 for s in 'LR'] + [np.linalg.norm(V - W('foot' + s, (0, -.02, .06)), axis=1) / .15 for s in 'LR']))[:, None]; N = unit(N * q + N2 * (1 - q)); T = outward(V, T, N)
    bi, bw = weights(V); hh = tohead(V); ins = np.clip(np.minimum(-field(V, True) - (.005 + .006 * smoothstep(.03, .09, hh[:, 2])), .03 - np.abs(hole(hh))), -.05, .05); put(V, N, T, bi, bw, 0, np.stack([ins, hh[:, 1], hh[:, 2]], -1)); say('body', len(V), len(T))
    hs = np.linalg.norm(V - W('handL', (0, -.09, 0)), axis=1) < .13; print('hand tris', hs[T].all(1).sum(), 'face', (hh[T.ravel()].reshape(-1, 3, 3)[:, :, 1:].min(1) > [-.2, .03]).all(1).sum())
    def piece(f, lo, hi, cell, tris, bone, kind, extra=None, local=False):
        v, q = mesh(f, lo, hi, cell); v = snap(f, v, 3); v, t = thin(v, q, tris); v = snap(f, v, 2); n, _, _ = grad(f, v); t = outward(v, t, n); keep = (n[t].mean(1)[:, 2] > -.45) | (np.abs(v[t].mean(1)[:, 0]) > .04) if kind == 2 else n[t].mean(1)[:, 2] > -.3 if kind == 6 else np.ones(len(t), bool); t = t[keep]; use = np.unique(t); re = np.zeros(len(v), int); re[use] = np.arange(len(use)); v, n, t = v[use], n[use], re[t]; o, ww = one(bone, len(v)); put(toW(v), n, t, o, ww, kind, v if extra is None else extra(v)); print('piece', bone, kind, len(t))
    # teeth one by one: a bow, cut between them, rounded at the corners
    muz = lambda h: smin(egg(h, (0, .1, .102), (.128 * mw, .076 * mh, .11 * mf)), smin(egg(h, (.047 * mw, .1, .146 * mf), (.062 * mw, .052 * mh, .064)), egg(h, (-.047 * mw, .1, .146 * mf), (.062 * mw, .052 * mh, .064)), .035), .045)
    TW = .034
    def upper(h):
        x, y, z = h.T; t = lip_top(np.minimum(np.abs(x), .11)); g = np.abs((x / TW) % 1 - .5) * TW; q = TW / 2 - g; ed = t - .03 + .9 * x * x + .0012 * np.sin(x * 83 + 1) + .003 * smoothstep(.01, .0, q); s = np.abs(muz(h) + .0235) - .0075 + .0018 * smoothstep(.005, .0, q)
        return smax(smax(s, (ed - y) * .9, .007), smax(y - t - .02, smax(.0 - z + .03, np.abs(x) - MW + .02, .01), .006), .006)
    piece(upper, (-.14, .02, 0), (.14, .16, .25), .0028, 1500, 'head', 2)
    JG = np.array(J['jaw'][1]); LW = .026; BK, NW = (0, 1) if WHO < FIVE else (.115 * (1 - mf), min(1, mw))  # a flat muzzle: what is in the mouth moves back with it
    def lower(h):
        x, y, z = h.T; b = lip_bot(np.minimum(np.abs(x), .1)); q = np.abs((x / LW + .5) % 1 - .5) * LW; z = z + BK; return smax(smax(np.abs(np.hypot(x / (.1 * NW), (z - .08) / .1) - .69) * .09 - .0062 + .003 * smoothstep(.004, 0, q), y - b - .0045 + .003 * smoothstep(.006, 0, q), .006), smax(b - .02 - y, smax(.05 - z, np.abs(x) - .05, .01), .005), .005)
    piece(lower, (-.12, -.14, 0), (.12, .06, .25), .0028, 800, 'jaw', 2)
    def tongue(h):
        c = JG + [0, -.1 * GA, .078 - BK]; d = egg(h, c, (.062 * NW, .03, .075), rot('x', .22)); d = smin(d, egg(h, c + [0, .012, .04], (.05 * NW, .024, .042), rot('x', .3)), .03); return smax(d, -(np.hypot(h[:, 0] * 1.0, (h[:, 1] - c[1] - .045) * .8) - .012), .012)
    piece(tongue, (-.1, -.1, -.05), (.1, .08, .24), .005, 420, 'jaw', 3)
    # nose: a broad soft button with two holes, darker than the face
    nose0 = lambda h: smax(smax(smin(egg(h, (0, .154, .2), (.031, .02, .018)), smin(egg(h, (.0235, .146, .198), (.0195, .0165, .0165)), egg(h, (-.0235, .146, .198), (.0195, .0165, .0165)), .005), .012), -egg(h, (.0205, .1405, .214), (.0098, .0075, .0125), rot('z', .4)), .004), -egg(h, (-.0205, .1405, .214), (.0098, .0075, .0125), rot('z', -.4)), .004)
    NS = ME['nose']; NC = np.array([0, .148, .19]); NO = np.array([0, -.012, .094]) if WHO == 6 else np.array([0, .005 * NS, .008 * NS + .17 * (mf - 1)]); far = NO if WHO == 6 else 0 * NC; piece(lambda h: nose0((h - NC - NO) / NS + NC) * NS, far + (-.08, .09, .13), far + (.08, .21, .27), .003, 560, 'head', 4)
    # things they wear: pearls (5), a bow tie (6), a band round the plait (7). In the space of the head, as everything here; kind 2 is ivory, 8 dark leather
    if WHO == 5:
        for s, d in (('L', 1), ('R', -1)): c = np.array(J['ear' + s][1]) + (.052 * d, -.083, .012); piece(lambda h: egg(h, c, (.0245, .0245, .0245)), c - .04, c + .04, .0045, 260, 'ear' + s, 2)
    if WHO == 6:
        c = np.array([0, .05 - T3_ - T4_, .068 * ME['bust'][2] + .028 - .03])
        def bow(h):
            q = h - c; u = np.abs(q[:, 0]); fold = .0035 * np.sin(q[:, 1] * 150) * smoothstep(.09, .03, u); wing = smax(smax(np.abs(q[:, 1]) - .013 - .42 * np.maximum(0, u - .012) + 1.6 * np.maximum(0, u - .07) ** 1.5, np.abs(q[:, 2] + 1.1 * u * u - .006 * np.sin(u * 40)) - .0115 - fold, .012), u - .098, .012)
            return smin(wing, egg(h, c + [0, 0, .008], (.0185, .021, .0165)), .003)
        piece(bow, c - (.13, .08, .06), c + (.13, .08, .06), .0035, 900, 'chest', 8)
    if WHO == 7:
        c = np.array(J['plait'][1]) + (0, -.487, 0); piece(lambda h: egg(h, c, (.031, .0165, .031)), c - .05, c + .05, .004, 200, 'plait4', 8)
        up = unit(np.array((-.05, .095, -.045))); sx = unit(np.cross(up, (0, 0, 1.0))); mt = np.stack([sx, up, np.cross(sx, up)]); c1 = K0 + up * .046; piece(lambda h: egg(h, c1, (.062, .021, .064), mt), c1 - .09, c1 + .09, .005, 320, 'head', 8)
    # nails: a curved plate laid on the finger, its rim sunk into the skin
    for b, c, ax, up, hw, ln in NAILS:
        nr, na = 4, 14; sd = np.cross(up, ax); pp = []; c = np.asarray(c, float)
        for i in range(nr + 1):
            for k in range(na): r = i / nr; a = 2 * math.pi * k / na; ca, sa = math.cos(a), math.sin(a); e = (abs(ca) ** 2.6 + abs(sa) ** 2.6) ** (-1 / 2.6); pp.append((r, r * e * ca * hw, r * e * sa * ln * .5))
        pp = np.array(pp); q = c + sd * pp[:, 1:2] + ax * pp[:, 2:3] + up * .035; w = (q @ G[b][:3, :3].T + G[b][:3, 3]); u = WD(b, up)
        for _ in range(24): w = w - u * np.clip(field(w), -.004, .02)[:, None] * .85
        n, _, _ = grad(field, w, .003); rr = pp[:, :1]; hgt = np.where(rr < .7, .0026 - .0004 * rr, .0024 - .0042 * smoothstep(.7, 1.0, rr)); w = w + n * hgt; t = []
        for i in range(nr):
            for k in range(na): a0, a1 = i * na + k, i * na + (k + 1) % na; t += [[a0, a0 + na, a1], [a1, a0 + na, a1 + na]]
        t = np.array(t); a_, b_, c_ = w[t[:, 0]], w[t[:, 1]], w[t[:, 2]]; fn = np.cross(b_ - a_, c_ - a_); t = t[np.linalg.norm(fn, axis=1) > 1e-9]; t = outward(w, t, n); fn = np.cross(w[t[:, 1]] - w[t[:, 0]], w[t[:, 2]] - w[t[:, 0]]); nn = np.zeros_like(w); [np.add.at(nn, t[:, i], fn) for i in range(3)]; nn = unit(nn + n * 1e-9); o, ww = one(b, len(w)); put(w, unit(nn * .8 + n * .2), t, o, ww, 7, np.stack([pp[:, 0], pp[:, 1] / hw, pp[:, 2] / ln * 2], -1))
    def ball(nu, nv, f):
        u = np.linspace(0, 2 * np.pi, nu + 1); v = np.linspace(f[0], f[1], nv + 1); a, b = np.meshgrid(u, v); p = np.stack([np.sin(b) * np.cos(a), np.sin(b) * np.sin(a), np.cos(b)], -1).reshape(-1, 3); t = []
        for j in range(nv):
            for i in range(nu): q = j * (nu + 1) + i; t += [[q, q + nu + 1, q + 1], [q + 1, q + nu + 1, q + nu + 2]]
        return p, np.array(t)
    meta = {'joints': [[n, J[n][0], list(J[n][1]), J[n][2]] for n in NAMES], 'eye': {}, 'L': L, 'ARM': ARM, 'head': [round(float(v), 5) for v in HG[:3, 3]]}
    extra = []
    for s, d in (('L', 1), ('R', -1)):
        c, r, _ = EYE[s]; meta['eye'][s] = [c.tolist(), r.tolist(), TILT * d]; n0 = len(NAMES) + len(extra); extra += ['ball' + s, 'up' + s, 'low' + s]  # joints in the unit space of the eye
        p, t = ball(30, 8, (0, np.pi * .62)); o, w = one(n0, len(p)); put(p.copy(), p.copy(), t, o, w, 1, p)
        # the socket behind the eye: a dark bowl just under the skin, seen from inside only, so that nobody looks through a head from the side
        em = EYE[s][2]; cols, rows = 20, 5; th = np.radians(np.arange(20, 130, 1.0)); ph = np.linspace(0, 2 * np.pi, cols + 1); on = lambda R_, a, b: ((R_[..., None] * np.stack([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)], -1)).reshape(-1, 3) * r) @ em @ HG[:3, :3].T + c @ HG[:3, :3].T + HG[:3, 3]
        A_, B_ = np.meshgrid(th, ph); fv = field(on(A_ * 0 + 1.05, A_, B_).astype(F)).reshape(A_.shape); lip = []
        for f_ in fv: k = np.nonzero(f_ > 0)[0]; k = min(int(k.max()), len(th) - 2) if len(k) else 0; lip.append(th[k] + (th[k + 1] - th[k]) * min(1, max(0, f_[k]) / max(1e-6, f_[k] - f_[k + 1])))  # it begins right at the edge of the opening the picture cuts into the skin
        v_ = np.linspace(0, 1, rows + 1); A_ = np.array(lip)[:, None] + (math.radians(140) - np.array(lip)[:, None]) * v_ ** 1.6; V_ = on(1.047 + .06 * smoothstep(0, .3, v_)[None] * np.ones((cols + 1, 1)), A_, ph[:, None] * np.ones((1, rows + 1)))
        in_ = np.tile(np.arange(rows + 1) > 0, cols + 1); ce = c @ HG[:3, :3].T + HG[:3, 3]
        for _ in range(12): V_ += (ce - V_) * (.01 * (in_ & (field(V_.astype(F)) > -.004) & (np.linalg.norm(((V_ - HG[:3, 3]) @ HG[:3, :3] - c) @ em.T / r, axis=1) > np.where(A_.ravel() < 1.85, 1.04, .8))))[:, None]  # nowhere through a thin temple
        t = np.array([x for i in range(cols) for j in range(rows) for z in [i * (rows + 1) + j] for x in ([z, z + rows + 1, z + 1], [z + 1, z + rows + 1, z + rows + 2])]); t = t[~(in_ & (field(V_.astype(F)) > -.001))[t].any(1)]; nn = unit(ce - V_); fn = np.cross(V_[t[:, 1]] - V_[t[:, 0]], V_[t[:, 2]] - V_[t[:, 0]]); t = t if (fn * nn[t[:, 0]]).sum() > 0 else t[:, ::-1]; o, w = one('head', len(V_)); put(V_, nn, t, o, w, 9)
        for q, sg in ((1, 1), (2, -1)):  # lids: a cap over the pole ±y, a fat rounded rim, lower where it lies under the skin: there it would come through a thin temple or the bridge of the nose
            cols, rows = 18, 5; pp = []; lo = []; ang = np.concatenate([np.linspace(0, .97, rows), [1.0, 1.022, 1.03, 1.022, .995]]); rad = np.concatenate([np.full(rows, 1.075), [1.082, 1.078, 1.055, 1.025, 1.0]])
            for a, rr in zip(ang, rad):
                for i in range(cols + 1): e = (i / cols - .5) * math.pi * 1.12; th = a * math.pi / 2; rr_ = rr - (rr - 1.015) * smoothstep(1.2, 1.6, abs(e)) - .045 * smoothstep(.4, 0, a); pp.append((rr_ * math.sin(e) * math.sin(th), sg * rr_ * math.cos(th), rr_ * math.cos(e) * math.sin(th))); ln_ = 0 if WHO not in LASH or sg < 0 else smoothstep(-.5, .3, e * d) if a >= 1 else smoothstep(.45, 1.0, e * d) * (a > .9); lo.append((a + (1.2 - a) * ln_, sg, e))  # those with lashes: a line drawn along the edge, broader outwards
            pp = np.array(pp); t = []; w1 = cols + 1
            for j in range(len(ang) - 1):
                for i in range(cols): z = j * w1 + i; t += ([[z, z + w1, z + 1], [z + 1, z + w1, z + w1 + 1]] if sg > 0 else [[z, z + 1, z + w1], [z + 1, z + w1 + 1, z + w1]])
            t = np.array(t); nn = np.zeros_like(pp); fnn = np.cross(pp[t[:, 1]] - pp[t[:, 0]], pp[t[:, 2]] - pp[t[:, 0]]); [np.add.at(nn, t[:, i], fnn) for i in range(3)]; k = (rows - 2) * w1; nn[:k] = pp[:k]; nn = unit(nn); o, w = one(n0 + q, len(pp)); put(pp, nn, t, o, w, 5, np.array(lo))
        if WHO in LASH:  # lashes on the upper lid, longer towards the outside. They wear the rim's place in the picture of the lid (loc 1.2 = black)
            pp, t, lo = [], [], []
            for e0, ln, wd in LASH[WHO]:
                n1, b0 = 6, len(pp)
                for i in range(n1 + 1):
                    k = i / n1; e = (e0 + (.16 if WHO == 5 else .3) * k) * d; R_ = 1.03 + (ln + .02) * k; c_ = np.array((math.sin(e) * R_, -.03 + ln * (.2 * k + .68 * k * k), math.cos(e) * R_)); w_ = wd * (1 - k) ** .8 + .004; sd = np.array((math.cos(e), 0, -math.sin(e)))
                    for a in range(5): z = a / 5 * 2 * math.pi; pp.append(c_ + sd * w_ * math.cos(z) + np.array((0, 1, 0)) * w_ * .6 * math.sin(z)); lo.append((1.2, 1, e0))
                for i in range(n1):
                    for a in range(5): z, z1 = b0 + i * 5 + a, b0 + i * 5 + (a + 1) % 5; t += [[z, z + 5, z1], [z1, z + 5, z1 + 5]]
            pp = np.array(pp); t = np.array(t); fn = np.cross(pp[t[:, 1]] - pp[t[:, 0]], pp[t[:, 2]] - pp[t[:, 0]]); nn = np.zeros_like(pp); [np.add.at(nn, t[:, i], fn) for i in range(3)]; mid = np.repeat(pp.reshape(-1, 5, 3).mean(1), 5, 0); s_ = np.sign(((pp - mid) * nn).sum(1).mean()); nn = unit(nn * s_); t = t if s_ > 0 else t[:, ::-1]; o, w = one(n0 + 1, len(pp)); put(pp, nn, t, o, w, 5, np.array(lo))
        # brows: heavy locks combed outwards, lying on the ridge
        B = 'br' + s; bc = np.array(J[B][1]); TH, AR, UP, RT, LG, OF = ME['brow']; lk = [([(-.047, -.009, .006), (-.03, .004, .012), (-.01, .009, .013), (.008, .02, .012)], .0135), ([(-.02, -.003, .013), (.008, .004, .012), (.028, .005, .006), (.046, .014, -.004)], .0145), ([(.012, -.002, .01), (.034, -.004, .0), (.052, -.012, -.014), (.068, -.02, -.03)], .0125)]
        lk = [([(x * LG + OF, y * (.5 if WHO == 7 else 1) + UP + AR * (1 - ((x - .008) / .05) ** 2) + RT * max(0, x) / .068, z) for x, y, z in pr], r) for pr, r in lk] if WHO >= FIVE else lk
        cs = [cn for pr, r in lk for cn in [(np.array(pr[i]) * [d, 1, 1] + bc, np.array(pr[i + 1]) * [d, 1, 1] + bc, r * TH * (.75, 1, .72, .16)[i], r * TH * (.75, 1, .72, .16)[i + 1]) for i in range(3)]]
        def f(h, cs=cs):
            o = None
            for j in range(3): e = smin(smin(cone(h, *cs[3 * j]), cone(h, *cs[3 * j + 1]), .009), cone(h, *cs[3 * j + 2]), .009); o = e if o is None else smin(o, e, .0045)
            return o
        piece(f, bc - .1, bc + .1, .003, 620, B, 6)
    meta['extra'] = extra
    if WHO >= FIVE: a_ = lambda g: math.atan2(.017 + .118 * g, .21) - math.atan2(.017, .21); meta.update(shut=round(.56 * a_(GA) / a_(1), 4), belly=round((.148 * GI + .052) / .2, 3), skull={5: 1.2, 6: 1, 7: 1.14}[WHO], tall={5: .2, 6: .02, 7: .09}[WHO])  # for monkey.js: how far the jaw turns to close, how far hands keep from the tummy and the hair, how much higher than usual the hair goes (name tags)
    # tail: a tube with rings enough to bend well, thick like a brush at the end
    nr, nc = 34, 12; u = np.linspace(0, 1, nr + 1); TK, BR, TL, BU = ME['tail']; ra = .0245 * TK * (1 + .1 * u) + BR * np.exp(-((u - BU) / .09) ** 2); ra[-3:] *= (.86, .55, .02); a = np.linspace(0, 2 * np.pi, nc + 1); uu, aa = np.meshgrid(u, a, indexing='ij'); rr = np.repeat(ra[:, None], nc + 1, 1); zz = -TL * uu
    v = np.stack([rr * np.cos(aa), rr * np.sin(aa), zz], -1).reshape(-1, 3); sl = np.gradient(ra, TL / nr); n = unit(np.stack([np.cos(aa), np.sin(aa), np.repeat(sl[:, None], nc + 1, 1)], -1).reshape(-1, 3)); t = []
    for i in range(nr):
        for k in range(nc): q = i * (nc + 1) + k; t += [[q, q + 1, q + nc + 1], [q + 1, q + nc + 2, q + nc + 1]]
    t = outward(v, np.array(t), n); x = -v[:, 2] / .2; cu = [np.ones(len(v))] + [smoothstep(i - .55, i + .55, x) for i in (1, 2, 3)] + [np.zeros(len(v))]; o = np.tile([IDX[q] for q in ('tail', 'tail2', 'tail3', 'tail4')], (len(v), 1)); w = np.stack([cu[i] - cu[i + 1] for i in range(4)], -1); put(v + G['tail'][:3, 3], n, t, o, w, 0, np.tile([-.05, -1, -1], (len(v), 1)), -1.0); parts[-1]['tail'] = True
    say('parts')
    # ---------------------------------------------------------------- one sheet for all that is painted
    import xatlas; from scipy import ndimage; from PIL import Image
    drawn = [q for q in parts if q['kind'] not in (1, 5, 9)]; off = 0; vs, ts = [], []
    for q in drawn: vs.append(q['V']); ts.append(q['T'] + off); q['off'] = off; off += len(q['V'])
    AV, AT = np.concatenate(vs), np.concatenate(ts); AN = np.concatenate([q['N'] for q in drawn]); own = np.concatenate([np.full(len(q['V']), i) for i, q in enumerate(drawn)]); at = xatlas.Atlas(); at.add_mesh(AV.astype(F), AT.astype(np.uint32), AN.astype(F)); co = xatlas.ChartOptions(); co.max_iterations = 4; co.max_cost = 16.0; co.normal_deviation_weight = .6; co.roundness_weight = .002; co.straightness_weight = 1.0; co.normal_seam_weight = 0.0; po = xatlas.PackOptions(); po.resolution = PIX; po.padding = 4; po.bilinear = True; po.rotate_charts = True; po.bruteForce = False
    at.generate(co, po); vm, AT, uv = at[0]; vm = vm.astype(int); AT = AT.astype(int); say('sheet', at.width, at.height, 'pages', at.atlas_count, 'charts', at.chart_count, 'verts', len(AV), '->', len(vm)); AV, AN, own = AV[vm], AN[vm], own[vm]; SZ = np.array([at.width, at.height], float); S = max(at.width, at.height)
    # which point of the body lies under every dot
    PX = uv * SZ * (PIX / S); tex = np.full((PIX, PIX), -1, np.int32); BC = np.zeros((PIX, PIX, 3), F); TA = PX[AT]; x0 = np.floor(TA.min(1) - 1).astype(int); x1 = np.ceil(TA.max(1) + 1).astype(int); best = np.full((PIX, PIX), -9., F)
    for i in range(len(AT)):
        a, b, c = TA[i]; ax, ay = max(0, x0[i, 0]), max(0, x0[i, 1]); bx, by = min(PIX, x1[i, 0]), min(PIX, x1[i, 1]); de = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(de) < 1e-9 or bx <= ax or by <= ay: continue
        gx, gy = np.meshgrid(np.arange(ax, bx) + .5, np.arange(ay, by) + .5); l0 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / de; l1 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / de; l2 = 1 - l0 - l1; sz = math.sqrt(abs(de)); m = np.minimum(np.minimum(l0, l1), l2) * sz; s = (slice(ay, by), slice(ax, bx)); g = (m > -1.2) & (m > best[s]); best[s][g] = m[g]; tex[s][g] = i; BC[s][g] = np.stack([l0, l1, l2], -1)[g]
    yy, xx = np.nonzero(tex >= 0); ti = tex[yy, xx]; bc = BC[yy, xx].astype(float); p = (AV[AT[ti]] * bc[..., None]).sum(1); n = unit((AN[AT[ti]] * bc[..., None]).sum(1)); who = own[AT[ti, 0]]; kd = np.array([q['kind'] for q in drawn])[who]; tl = np.array([bool(q.get('tail')) for q in drawn])[who]; say('dots', len(p))
    bod = (kd == 0) & ~tl; ib = np.nonzero(bod)[0]
    for _ in range(2): d = pf(p[ib]); p[ib] -= n[ib] * np.clip(d, -.003, .003)[:, None]
    # how buried
    ao = np.zeros(len(p)); s = 0
    for i, r in enumerate((.005, .012, .028, .055, .095)): k = (.55, .9, 1, .8, .6)[i]; ao += k * np.clip(pf(p + n * r) / r, 0, 1); s += k
    ao /= s; t1 = unit(np.cross(n, np.where(np.abs(n[:, 1:2]) < .8, [[0, 1., 0]], [[1., 0, 0]]))); t2 = np.cross(n, t1); cu = np.zeros(len(p))
    for e, k in ((.008, .5), (.016, .5)): cu += k * sum(pf(p + v * e) for v in (t1, -t1, t2, -t2)) / 4 / e   # bump +, dip -
    ao[tl] = .88; cu[tl] = 0; hp = tohead(p); i = kd == 2; up_ = np.array([q['bi'][0, 0] == IDX['head'] for q in drawn])[who]; q = np.where(up_, TW / 2 - np.abs((hp[:, 0] / TW) % 1 - .5) * TW, np.abs((hp[:, 0] / LW + .5) % 1 - .5) * LW); ao[i] *= (1 - .42 * np.exp(-(q / .0013) ** 2) - .1 * np.exp(-(q / .005) ** 2))[i]
    say('buried')
    FN['skin'] = skin; FN['creases'] = creases; FN['flow6'] = lambda q: flow(q[:, :3], q[:, 3:]).astype(F)
    sk = np.full(len(p), .05); sk[tl | (kd == 6)] = -.05; sk[ib] = sum(par('skin', p[ib] + (t1[ib] * math.cos(a) + t2[ib] * math.sin(a)) * q) for a, q in [(0, 0)] + [(j * math.pi / 3, .007) for j in range(6)] + [(j * math.pi / 3 + .5, .013) for j in range(6)]) / 13; fur = sk < .03; fl = np.zeros((len(p), 3)); i = np.nonzero(fur & bod)[0]; fl[i] = par('flow6', np.concatenate([p[i], n[i]], 1)); fl[tl] = (0, 0, -1.); i = kd == 6; fl[i] = unit(np.sign(p[i, :1]) * [[1., 0, 0]] + [[0, -.12, 0]]); fl -= n * (fl * n).sum(1, keepdims=True); lies = smoothstep(.2, .5, np.linalg.norm(fl, axis=1)); fl = unit(fl)
    # strands: noise drawn out along the way the fur lies
    rs = np.random.RandomState(7); VN = ndimage.gaussian_filter(rs.rand(64, 64, 64), .8, mode='wrap'); VN = (VN - VN.mean()) / VN.std()
    noise = lambda q, size, seed: ndimage.map_coordinates(VN, (q / size + 17.3 + seed).T % 64, order=1, mode='grid-wrap')
    def combed(i, out, reach=.1, step=.009, fill=7):  # a strand is one tone from end to end: walk along the hair, round every bend, both ways, and take the mean of what lies there
        from scipy.spatial import cKDTree
        P0, f0, n0, l0 = p[i], fl[i], n[i], lies[i]; T_ = .02  # two sides of a thin lock lie close together: a walk stays on its own, so the way a place faces counts as distance
        tree = cKDTree(np.hstack([P0, n0 * T_])); sums = [noise(P0, *o) for o in out]
        for sg in (1, -1):
            q, v, m_, on = P0.copy(), f0 * sg, n0, np.ones(len(P0), bool)
            for s in range(1, int(reach / step) + 1):
                e = q; q = q + v * step; dq, j = tree.query(np.hstack([q, m_ * T_]), workers=4); w = f0[j]; k_ = (w * v).sum(1); on &= (l0[j] > .5) & (dq < .014) & (np.abs(k_) > .82)  # past a cut or a tip the strand goes straight on through the air
                q = np.where(on[:, None], q - n0[j] * ((q - P0[j]) * n0[j]).sum(1, keepdims=True), q); v = np.where(on[:, None], unit(w * np.sign(k_)[:, None] * .7 + v * .3), v); m_ = np.where(on[:, None], n0[j], m_)
                for u in range(1, fill + 1):  # close together, or the grain of the noise would lie across the strands
                    for k, o in enumerate(out): sums[k] += noise(e + (q - e) * (u / fill), *o) * (1 - (s - 1 + u / fill) * step / reach)
        sums = [x * l0 for x in sums]; return [np.clip(x / x.std(), -2.6, 2.6) for x in sums]
    clump = np.zeros(len(p)); fine = np.zeros(len(p)); i = np.nonzero(fur)[0]; clump[i], fine[i] = combed(i, ((.0066, 0.), (.0033, 9.1))); say('strands')
    jag = sk - np.where(p[:, 1] > HG[1, 3] - .14, .0007, .0013) * np.clip(clump, -1.8, 1.8) * bod  # locks of fur over the edge of the skin
    coat = np.clip(.5 + jag / .016, 0, 1); de, dk = par('creases', p); k = coat > .5; pores = noise(p, .0045, 3.3)
    hgt = np.where(k, .5 - .3 * de + .018 * pores * 0, .56 + .125 * np.clip(clump, -2, 2) + .085 * np.clip(fine, -2, 2)); hgt = np.where(kd == 6, .5 + .12 * clump + .09 * fine, hgt); hgt = np.where(np.isin(kd, (2, 3, 4, 7)), .5 + (kd == 3) * .06 * pores, hgt)
    sh = ao * (1 + .32 * np.clip(cu, -1, .6)); near = np.exp(-np.maximum(jag, 0) / .0055) * bod * (jag > 0); sh = np.where(k, sh * (1 - .95 * dk) * (1 - .34 * near), sh * (1 + .07 * np.clip(clump, -1.8, 1.8) + .05 * np.clip(fine, -1.6, 1.6)))
    img = {}; iy, ix = ndimage.distance_transform_edt(tex < 0, return_distances=False, return_indices=True)
    for nm, v in (('height', hgt), ('shade', np.clip(sh * .8, 0, 1)), ('coat', coat)): im = np.zeros((PIX, PIX), F); im[yy, xx] = v; img[nm] = im[iy, ix]
    pics = []
    for nm, q in (('height', 74), ('shade', 76), ('coat', 60)):
        b = io.BytesIO(); Image.fromarray(np.round(np.clip(img[nm], 0, 1) * 255).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6); pics.append((nm, b.getvalue())); print(nm, len(b.getvalue()))
        if len(sys.argv) > 6: Image.fromarray(np.round(np.clip(img[nm], 0, 1) * 255).astype(np.uint8)).save(f'{sys.argv[6]}-{nm}.png')
    # ---------------------------------------------------------------- write
    cat = lambda k: np.concatenate([q[k] for q in drawn])[vm]; pos, nor, bi, bw, Lc = cat('V'), cat('N'), cat('bi'), cat('bw'), cat('loc'); tri = AT; kind = np.concatenate([np.full(len(q['V']), q['kind']) for q in drawn])[vm]; UV = PX / PIX; warm = blush(pos) * np.isin(kind, (0,))
    for q in parts:
        if q['kind'] in (1, 5, 9): tri = np.concatenate([tri, q['T'] + len(pos)]); pos = np.concatenate([pos, q['V']]); nor = np.concatenate([nor, q['N']]); bi = np.concatenate([bi, q['bi']]); bw = np.concatenate([bw, q['bw']]); Lc = np.concatenate([Lc, q['loc']]); kind = np.concatenate([kind, np.full(len(q['V']), q['kind'])]); UV = np.concatenate([UV, np.zeros((len(q['V']), 2))]); warm = np.concatenate([warm, np.zeros(len(q['V']))])
    n = len(pos); t = len(tri); w8 = np.round(bw * 255).astype(int); w8[np.arange(n), w8.argmax(1)] += 255 - w8.sum(1)
    pack = [('position', np.round(pos * 20000).astype('<i2')), ('uv', np.round(np.clip(UV, 0, 1) * 65535).astype('<u2')), ('index', tri.astype('<u2')), ('normal', np.round(unit(nor) * 127).astype('i1')), ('a', np.stack([np.round(warm * 255), kind, np.round(np.clip(np.where(kind == 0, (Lc[:, 0] + .05) * 10, np.where(kind == 5, Lc[:, 0] / 1.2, Lc[:, 0])), 0, 1) * 255), np.round((np.clip(Lc[:, 2], -1, 1) * .5 + .5) * 255)], -1).astype('u1')), ('joint', bi.astype('u1')), ('weight', w8.astype('u1'))]
    meta.update(n=n, t=t, parts=[q[0] for q in pack], pics=[[nm, len(b)] for nm, b in pics]); h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
    with open(OUT, 'wb') as f:
        f.write(struct.pack('<I', len(h)) + h)
        for x in [q[1].tobytes() for q in pack] + [b for _, b in pics]: f.write(x + b'\0' * (-len(x) % 4))
        size = f.tell()
    say('verts', n, 'tris', t, 'bones', len(NAMES) + len(extra), 'bytes', size)
