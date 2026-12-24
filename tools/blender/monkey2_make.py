"""The monkeys of the jungle games, second cast: one furry base, sculpted as a smooth body from distance fields, groomed and written as assets/models/monkey-N.bin.
   python monkey2_make.py out.bin [who] [cell in mm] [triangles of the body] [picture] [png prefix]      needs numpy, scipy, pillow, xatlas; Blender (bpy) only to thin the mesh out.
Made in the modelling stance (arms out, legs apart, mouth open) in the space of the joints that src/scene/cast/monkey.js moves.
Fur covers everything but a heart-shaped mask, the shells of the ears, hands and feet. The mouth is cut into a closed muzzle and opened by turning the jaw, so it shuts to a clean line again.
Three grey pictures go into the file as WebP: height (tufts and strands), shade (how buried a place is, roots darker than tips) and coat (0 fur, 0.5 the light fur of chest and tummy, 1 bare). Small tufts stand on the fur as cards; what they look like lies in a strip at the foot of the same pictures. Colours: monkey-fur.js."""
import sys, io, json, math, struct, time, multiprocessing as mp, numpy as np
OUT = sys.argv[1]; WHO = int(sys.argv[2]) if len(sys.argv) > 2 else 0; CELL = float(sys.argv[3]) / 1000 if len(sys.argv) > 3 else 0.0045; TRIS = int(sys.argv[4]) if len(sys.argv) > 4 else 11000; PIX = int(sys.argv[5]) if len(sys.argv) > 5 else 1024
F = np.float32; t0 = time.time()
def say(*a): print(*a, round(time.time() - t0, 1), 's', flush=True)
# ---------------------------------------------------------------- the family: what differs from number 0. Widths are factors, lengths metres
BASE = dict(size=1., L=.114, ARM=.212, torso=1., w=1., hip=1., chest=1., limb=1., sh=1., hand=.8, foot=.9,  # body
    head=1., ear=1., earat=(.235, .235, -.02), earr=(.09, .094, .024), earc=(.05, .005, -.004), yaw=.55, roll=0., muz=1., long=1., lobe=(.113, .086, .05), low=.166,  # head: width, ears (size, place, radii, middle, turned out, rolled), muzzle, mask (radius and distance of the lobes, how soft the notch, radius below)
    tone='cream', fur=(1., 1., 1., 1.), cards=4300, tail=(.56, .37, 1.55, 1.12, .0225), teeth='')  # colour of the face; length of the fur: body, head, crown, tail; small tufts; tail: straight, rolled, how late it rolls, turns, thickness
TONES = {'cream': ('#f3cfa2', '#a8623c'), 'honey': ('#f0b04c', '#97501a')}  # face, and its shade: never the colour of a person
REST = {  # the face when nothing happens: fields as in monkey-moods.js
    2: dict(up=-.6, low=.74, by=.02, br=.12, as_=.07, m=[.1, 0, .06, 0, .1, 1, .6, .02], ck=.7), 5: dict(up=-.36, low=.36, by=.012, br=.16, as_=.03, m=[.1, 0, .066, 0, .1, 1, .6, .012], ck=1.25),
    7: dict(up=-.44, low=.56, by=.006, br=-.12, as_=.12, m=[.124, .022, .074, 0, .1, 1, .4, .03], ck=.95), 8: dict(up=-.24, low=.56, by=.016, br=.05, as_=.1, m=[.104, 0, .06, 0, .1, 1, .6, .03], ck=.7), 10: dict(up=-.08, low=.5, by=.002, br=.14, as_=.03, m=[.1, 0, .056, 0, .1, 1, .6, .014], ck=.7),
}
KIN = {
    0: {},
    2: dict(size=.93, L=.1, ARM=.196, torso=.88, w=.86, hip=.95, chest=.86, limb=.86, foot=1.02, head=.97, ear=1.55, earat=(.232, .262, -.03), yaw=.42, muz=.86, long=.9, lobe=(.112, .092, .022), low=.146, fur=(.85, .9, 1.25, .7), tail=(.68, .47, 1.5, 1.5, .017), teeth='buck'),
    5: dict(size=.95, L=.092, ARM=.196, torso=.94, w=1.36, hip=1.2, chest=1.45, limb=1.16, sh=1.2, head=1.08, ear=.82, earat=(.262, .268, -.02), muz=.88, long=.92, lobe=(.106, .084, .05), low=.148, fur=(1.75, 1.6, 1.6, 2.1), cards=4600, tail=(.42, .1, 1., .12, .03)),
    7: dict(size=.98, L=.106, ARM=.21, w=1.08, chest=1.24, limb=1.24, sh=1.18, hand=.88, head=1.02, tone='honey', tail=(.62, .2, 1., .1, .024), teeth='gap'),
    8: dict(size=1., L=.12, w=.92, hip=.86, chest=1.16, ear=.8, earat=(.2, .25, -.1), muz=.88, long=.92, lobe=(.114, .09, .03), low=.15, fur=(.95, 1.05, 1.2, .8), tail=(.86, .3, 2., .8, .019)),
    10: dict(size=.97, L=.104, ARM=.22, w=1.1, hip=1.2, chest=.92, limb=1.06, sh=.92, head=1.05, ear=1., earat=(.235, .29, -.02), earr=(.078, .13, .024), earc=(.05, -.088, .0), yaw=.42, roll=-.3, muz=1.08, long=.96, low=.176, tone='honey', fur=(1.1, .85, .8, .9), tail=(.7, .18, 1., -.08, .024)),
}
# the six with head B. On top of the numbers above: neck (place of the head on it), brow (joint), eye, eyer (place and radii), tilt, line (mouth: height, rise at the corners, half width), nose (height, size), tall (height of the skull), brows (thickness, how much higher the left one is, how arched), top (of everything), tip (small tufts up to here), lit (how much the crown is lit from above), more (extra volumes of the body), snout (extra volumes of the muzzle), puffy (fur of the cheeks, how far it comes forward)
BASE_B = dict(face='B', neck=(0, .02, .025), brow=(.082, .388, .15), eye=(.085, .262, .148), eyer=(.074, .086, .066), tilt=.05, line=(.070, .040, .114), nose=(.171, 1.1), tall=1., brows=(1., .012, 1.), earat=(.226, .252, -.03), top=.76, tip=9, lit=1., more=[], snout=[], puffy=1., long=.92, teeth='four', tone='cream')
KIN_B = {
    1: dict(size=1.02, L=.088, ARM=.236, torso=.98, w=1.36, hip=1.06, chest=1.62, limb=1.34, sh=1.62, hand=.96, foot=1.04, head=1.12, ear=.68, earat=(.282, .262, -.04), muz=1.14, neck=(0, -.03, .04), brows=(1.5, .004, .35), nose=(.171, 1.25), fur=(1., 1., 1., .9), tail=(.2, .1, 1., .1, .027), tone='tan'),
    3: dict(size=1.02, L=.158, ARM=.25, torso=1.2, w=.84, hip=.84, chest=.86, limb=.88, sh=.92, head=.88, tall=1.12, ear=.92, earat=(.205, .215, -.035), muz=.94, long=.98, nose=(.171, 1.15), tail=(.72, .3, 1., .0, .019), tone='amber', back=.146, top=.92),
    4: dict(size=.96, L=.108, ARM=.208, torso=.9, w=1.06, hip=1.06, chest=1.12, limb=.92, sh=.94, head=1.03, ear=.95, muz=.96, long=.88, neck=(0, -.02, .07), brows=(1.9, .0, .2), nose=(.176, 1.3), tail=(.3, .14, 1., .1, .02), tone='pale'),
    6: dict(size=1., L=.118, ARM=.21, torso=1.08, w=.86, hip=.9, chest=.88, limb=.88, sh=.86, head=.96, ear=1.14, earat=(.228, .268, -.03), yaw=.4, muz=.86, brows=(1., .022, 1.3), tail=(.5, .42, 1.2, .5, .017), tone='peach'),
    9: dict(size=.98, L=.12, ARM=.214, torso=1.02, w=.88, hip=.9, chest=.92, limb=.92, sh=.94, head=.98, ear=1.08, muz=.94, tail=(.62, .44, 1.5, .62, .021), tone='mask'),
    11: dict(size=1.03, L=.108, ARM=.214, torso=1.04, w=1.12, hip=1.0, chest=1.42, limb=.98, sh=1.22, head=1.03, ear=.94, earat=(.246, .262, -.035), muz=1.12, long=.94, muzh=1.05, nose=(.174, 1.18), neck=(0, .012, .03), tail=(.5, .3, 1.3, .62, .025), tone='cocoa'),
}
BASE_B.update(muzy=0., muzh=1.)
TONES['honey'] = (*TONES['honey'], '#f3c474')  # face, its shade, muzzle: all of them warm
TONES.update(mask=('#f0d2a8', '#5c3423', '#f6dcb4'), cocoa=('#f1cfa0', '#6b3a20', '#a87048'), tan=('#edc794', '#a96b3c', '#cf9c68'), pale=('#f1d9b4', '#a0683e', '#f8e6c8'), peach=('#f5cfa2', '#a65c36', '#f0b98c'))
LEA = {t: dict(palm='#a87f66') for t in ('mask', 'pale', 'peach', 'honey')}; LEA.update(cocoa=dict(leather='#5c3b2b', leatherDeep='#24130d', palm='#8a6350'), tan=dict(leather='#6e4630', leatherDeep='#2a1710', palm='#a1745a'))  # hands and feet, where they are darker than usual
REST.update({9: dict(up=-.3, low=.5, by=.006, br=-.06, as_=.16, m=[.1, 0, .064, 0, .1, 1, .4, .045], ck=.8), 11: dict(up=-.42, low=.5, by=.026, br=.14, as_=.06, m=[.1, .028, .064, 0, .1, 1, .9, .012], ck=1.1),
    4: dict(up=-.34, low=.5, by=-.006, br=-.3, as_=.05, m=[.09, 0, .02, 0, .1, 1, 0, .012], ck=.4), 1: dict(up=-.36, low=.6, by=.004, br=.12, as_=.03, m=[.1, 0, .056, 0, .1, 1, .4, .006], ck=.7),
    3: dict(up=-.12, low=.5, by=.0, br=.06, as_=.2, m=[.092, 0, .05, 0, .1, 1, .4, .025], ck=.5), 6: dict(up=-.42, low=.6, by=.02, br=.06, as_=.18, m=[.08, 0, .05, 0, .1, 1, .2, .03], ck=.45)})

TONES['amber'] = ('#f0c08a', '#97562e', '#f9e2ba'); TONES['amber'] = (*TONES['amber'][:2], '#f6d6a4'); TONES['pale'] = (*TONES['pale'][:2], '#f5d5aa'); LEA['amber'] = dict(palm='#a87f66')
K = {**BASE, **KIN[WHO]} if WHO not in KIN_B else {**BASE, **BASE_B, **KIN_B[WHO]}; B = K.get('face') == 'B'
# ---------------------------------------------------------------- skeleton
L, ARM, FOOT = K['L'], K['ARM'], .06; TS = .17
HY = 2 * L + .02 + FOOT
J = {  # name: parent, place, stance turn (about z)
 'hips': (None, (0, HY, 0), 0), 'spine': ('hips', (0, .075 * K['torso'], 0), 0), 'chest': ('spine', (0, .115 * K['torso'], 0), 0), 'neck': ('chest', (0, .078 * K['torso'], 0), 0), 'head': ('neck', (0, .02, .025) if not B else K['neck'], 0),
 'armL': ('chest', (.094 * K['sh'], .05, -.005), 1.12), 'foreL': ('armL', (0, -ARM, 0), 0), 'handL': ('foreL', (0, -ARM, 0), 0), 'curlL': ('handL', (0, -.092, 0), 0), 'tipsL': ('curlL', (0, -.05, 0), 0), 'thumbL': ('handL', (-.048, -.03, .008), 0),
 'legL': ('hips', (.074, -.02, 0), .3), 'shinL': ('legL', (0, -L, 0), 0), 'footL': ('shinL', (0, -L, 0), -.3),
 'tail': ('hips', (0, .0, -.105), 0), 'tail2': ('tail', (0, 0, -TS), 0), 'tail3': ('tail2', (0, 0, -TS), 0), 'tail4': ('tail3', (0, 0, -TS), 0),
 'earL': ('head', K['earat'], 0), 'jaw': ('head', (0, .1, .0), 0), 'brL': ('head', (.08, .33, .19) if not B else K['brow'], 0),
 'rollL': ('foreL', (0, -ARM * .34, 0), 0), 'turnL': ('foreL', (0, -ARM * .68, 0), 0),
}
for n in [k for k in J if k.endswith('L')]:
    p, (x, y, z), a = J[n]; J[n[:-1] + 'R'] = (p[:-1] + 'R' if p.endswith('L') else p, (-x, y, z), -a)
NAMES = list(J); IDX = {n: i for i, n in enumerate(NAMES)}
def glob(n):
    p, t, a = J[n]; c, s = math.cos(a), math.sin(a); m = np.array([[c, -s, 0, t[0]], [s, c, 0, t[1]], [0, 0, 1, t[2]], [0, 0, 0, 1.0]]); return m if p is None else glob(p) @ m
G = {n: glob(n) for n in NAMES}; HG = G['head']; H0 = HG[:3, 3]
W = lambda n, v: (G[n] @ np.array([*v, 1.0]))[:3]
WD = lambda n, v: G[n][:3, :3] @ np.asarray(v, float)
BOX = ((-.76, -.03, -.4), (.76, 1.36, .4)) if not B else ((-.8, -.03, -.42), (.8, float(H0[1]) + K['top'], .4 + K['neck'][2]))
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
def ball_of(p): lo, hi = p.min(0), p.max(0); return ((lo + hi) / 2).astype(float), float(np.linalg.norm(hi - lo)) / 2  # a ball round all these points
def blend(prims, p, d=None):  # smooth union; a shape too far away to matter is not asked
    d = np.full(len(p), 9, F) if d is None else d
    if len(p) == 0: return d
    c, rad = ball_of(p)
    for q in prims:
        if (math.dist(q.mid, c) - rad - q.R) * .85 > d.max() + q.k: continue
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
def curve(pts, n):  # a smooth line through the points
    q = np.asarray(pts, float); q = np.concatenate([[2 * q[0] - q[1]], q, [2 * q[-1] - q[-2]]]); out = []
    for t in np.linspace(0, len(pts) - 1, n + 1): i = min(int(t), len(pts) - 2); u = t - i; a, b, c, d = q[i:i + 4]; out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)
def lock(bone, pts, rs, n=10, k=.012, own=.004):  # a lock of fur along a smooth line, as thick as rs says from end to end
    c = curve(pts, n); w = np.interp(np.linspace(0, 1, n + 1), np.linspace(0, 1, len(rs)), rs); return Bunch([Cn(bone, c[i], c[i + 1], w[i], w[i + 1], own) for i in range(n)], k)
# ---------------------------------------------------------------- body: a small pear with a tummy, long thin arms, short legs
w_, h_, c_, t_, m_ = K['w'], K['hip'], K['chest'], K['torso'], K['limb']
O('hips', (0, .03, .008), (.138 * w_ * h_, .125, .122 * h_), .06); O('spine', (0, .01, .036 * h_), (.136 * w_ * h_, .128 * t_, .12 * h_), .06); O('chest', (0, .0, -.002), (.106 * w_ * c_, .11 * t_, .088 * c_), .06); C('chest', (0, .05 * t_, -.005), (0, .1 * t_, .005), .07 * c_ ** .5, .066 * c_ ** .5, .05)
both(lambda s, d: O('hips', (.055 * d * w_, -.03, -.06), (.07 * h_, .07, .055 * h_), .05))
def digit(bone_pts, k=.012): return Bunch([Cn(b1, a, b, r1, r2, .006, 'skin') for (b1, a, r1), (_, b, r2) in zip(bone_pts, bone_pts[1:])], k)
def limbs(s, d):
    C('arm' + s, (0, .005, 0), (0, -ARM, 0), .046 * m_, .036 * m_, .035); C('fore' + s, (0, 0, 0), (0, -ARM * .55, 0), .035 * m_, .038 * m_, .02); C('fore' + s, (0, -ARM * .55, 0), (0, -ARM * .93, 0), .038 * m_, .041 * m_ ** .5, .02)  # the sleeve of fur gets a little wider towards the wrist
    h, c, t, th = 'hand' + s, 'curl' + s, 'tips' + s, 'thumb' + s; hand = [Cn(h, (0, .03, 0), (0, -.03, 0), .026, .03, .012, 'skin'), On(h, (.001 * d, -.06, .0), (.053, .05, .031), .02, tag='skin'), On(h, (.0, -.09, -.002), (.05, .03, .027), .02, tag='skin')]
    for i, (x, ln, a) in enumerate(((-.036, .96, -.16), (.0025, 1.08, .01), (.041, .9, .2))):  # three round fingers
        x *= d; a *= d; sa = math.sin(a); e0 = np.array((x * .95, .004, .002)); e1 = np.array((x + sa * .04, -.046 * ln, .006)); R = .0215 if i == 1 else .0205
        hand.append(digit([(c, e0, R), (c, e1, R * .98), (t, e1 + [0, .05, 0], R * .98)], .008) if False else Bunch([Cn(c, e0, e1, R, R * .97, .006, 'skin'), Cn(t, e1 + [0, .05, 0], e1 + [sa * .03, .05 - .034 * ln, -.006], R * .97, R * 1.02, .006, 'skin')], .008))
    hand.append(Bunch([Cn(th, (.022 * d, .004, -.006), (-.02 * d, -.022, -.008), .026, .0225, .01, 'skin'), Cn(th, (-.02 * d, -.022, -.008), (-.04 * d, -.062, -.014), .0225, .0225, .006, 'skin')], .016)); P.append(Bunch(hand, .008))
    C('leg' + s, (0, .0, .0), (0, -L, .012), .07 * m_, .046 * m_, .05); C('shin' + s, (0, 0, .012), (0, -L * .86, 0), .045 * m_, .043 * m_ ** .5, .03)
    f = 'foot' + s; foot = [Cn(f, (0, .03, -.004), (0, -.015, -.012), .033, .037, .016, 'skin'), Cn(f, (0, -.021, -.03), (.006 * d, -.02, .062), .036, .04, .03, 'skin'), On(f, (.012 * d, -.026, .078), (.056, .03, .04), .024, tag='skin')]
    for x, z0, ln, r, a in ((-.032, .06, .075, .0265, -.62), (.0, .1, .05, .0215, -.04), (.034, .096, .046, .0205, .16), (.063, .08, .04, .0195, .36)):  # the big toe stands apart like a thumb
        x *= d; a *= d; dr = np.array([math.sin(a), 0, math.cos(a)]); q0 = np.array([x, -.03, z0 - .01]); q1 = q0 + dr * ln * .55 + [0, .004, 0]; q2 = q0 + dr * ln + [0, -.06 + r + .03, 0]; foot.append(Bunch([Cn(f, q0, q1, r, r * .98, .006, 'skin'), Cn(f, q1, q2, r * .98, r * 1.02, .006, 'skin')], .008))
    P.append(Bunch(foot, .01))
    for z, l in ((-.012, .05), (-.03, .038)): P.append(lock('fore' + s, [(0, .012, z), (0, .0, z - .5 * l - .012), (0, -.012 - .3 * l, z - l - .008)], (.022, .017, .003), 6, .02))  # elbow
both(limbs)
C('tail', (0, 0, .03), (0, 0, -.05), .034, .022 if not B else max(.018, K['tail'][4] * 1.05), .03)
if B:
    for bone, c, rr, k in K['more']: O(bone, c, rr, k)
NB = len(P)
# ---------------------------------------------------------------- head: a wide low ball of fur, chubby below, the muzzle a ball of its own in front of it
if not B:
    O('head', (0, .285, -.03), (.272 * K['head'], .212, .23), .03); O('head', (0, .355, .045), (.185 * K['head'], .125, .15), .06); O('head', (0, .165, -.03), (.21 * K['head'], .15, .18), .08)
    both(lambda s, d: O('head', (.146 * d * K['head'], .152, .035), (.13, .112, .128), .06))                                       # cheeks of fur
    both(lambda s, d: O('head', (.086 * d, .238, .105), (.106, .104, .094), .035))                                      # a cushion round each eye
    both(lambda s, d: O('head', (.09 * d, .348, .148), (.082, .032, .052), .04, rot('z', -.12 * d)))                   # the brow, fur
else:  # head B: the eyes higher, small rolls of fur for brows, a long broad muzzle under them
    EYEB = K['eye']; e, ht, pf_ = K['head'], K['tall'], K['puffy']; O('head', (0, .287, -.03), (.264 * e, .206 * ht, .222), .03); O('head', (0, .355 * ht, .03), (.18 * e, .125, .155), .06); O('head', (0, .13, -.03), (.195 * e, .13, .165), .08)
    both(lambda s, d: O('head', (.152 * d * e, .142, .036), (.12 * pf_, .108 * pf_, .124), .055))                      # cheeks of fur: they come forward beside the muzzle, the corners of the mouth lie between them
    both(lambda s, d: O('head', (EYEB[0] * d, EYEB[1] + .010, .094), (.1, .1, .09), .035))                            # a cushion round each eye
    def brow(s, d):  # a soft roll over each eye, one a little higher than the other
        x, y, z = K['brow']; g, u, arch = K['brows']; u = u if d > 0 else 0; c = curve([(.03 * d, y + .012 - .018 * arch + u * .4, .162), (.084 * d, y + .012 + u, .142), (.146 * d, y + .012 - .034 * arch + u * .8, .1)], 5); rr = np.array((.012, .0165, .0195, .0185, .015, .010)) * g; [C('head', c[i], c[i + 1], rr[i], rr[i + 1], .03) for i in range(5)]
    both(brow)
MZ = len(P)
UPW = rot('x', .16)  # its axis points forward and a little up from the jaw, so that nothing hangs
mw, ml = K['muz'], K['long']
if not B: O('head', (0, .1, .148 * ml), (.15 * mw, .091, .144 * ml), .022, UPW, tag='skin'); both(lambda s, d: O('head', (.06 * d * mw, .118, .215 * ml), (.084 * mw, .064, .078 * ml), .035, tag='skin')); O('head', (0, .063, .14 * ml), (.104 * mw, .056, .11 * ml), .03, UPW, tag='skin')
else:
    y0, hh_ = K['muzy'], K['muzh']; UPB = rot('x', .12); O('head', (0, .118 + y0, .146 * ml), (.128 * mw, .084 * hh_, .134 * ml), .024, UPB, tag='skin'); both(lambda s, d: O('head', (.05 * d * mw, .118 + y0, .2 * ml), (.078 * mw, .066 * hh_, .082 * ml), .035, tag='skin')); O('head', (0, .058 + y0, .138 * ml), (.096 * mw, .058, .11 * ml), .03, UPB, tag='skin')
    for c, rr, k in K['snout']: O('head', c, rr, k, UPB, tag='skin')
MZ2 = len(P)
ES = K['ear']; ear_m = lambda sg: rot('z', K['roll'] * sg) @ rot('y', -K['yaw'] * sg); ear_c = lambda sg: np.array(K['earc']) * [sg, 1, 1] * ES; EARR = np.array(K['earr']) * [ES, ES, ES ** .3]
both(lambda s, d: O('ear' + s, ear_c(d), EARR, .018, ear_m(d), 'ear'))
HAIR = len(P)
# ---------------------------------------------------------------- hair on crown and cheeks, marks on the mask, the one thing each of them carries
def loc(pts, rs, n=12, k=.035, own=.012, bone='head'): P.append(lock(bone, pts, rs, n, k, own))
mark = lambda h, lobes: lobes
THINGS = []  # shape in the space of the head, middle, half size, cell, triangles, colour (kind 12 in monkey-fur.js), pattern, bone
def thing(f, c, r, cell, tris, col, pat=None, bone='head', kind=12): THINGS.append((f, np.array(c, float), np.ones(3) * r, cell, tris, col, pat, bone, kind))
def whisk(big=1.):  # soft whiskers on each side, so that the ball is not smooth
    e = K['head']
    for d in (1, -1): loc([(.225 * d * e, .16, .0), (.25 * d * e, .143, -.01), ((.25 + .024 * big) * d * e, .143 - .023 * big, -.022), ((.25 + .04 * big) * d * e, .143 - .039 * big, -.032)], (.05, .042, .027, .008), 8); loc([(.195 * d * e, .118, .0), (.219 * d * e, .098, -.01), ((.219 + .018 * big) * d * e, .098 - .022 * big, -.02), ((.219 + .027 * big) * d * e, .098 - .038 * big, -.028)], (.05, .042, .026, .008), 8)
def leaf(p, o, along, up, ln, wd, bend, t=.0022):  # a leaf from o: (distance, how far along 0-1, across in metres)
    a = unit(np.array(along, float)); u = np.array(up, float); u = unit(u - a * (u @ a)); s = np.cross(a, u); q = p - np.array(o); x, y, z = q @ a, q @ s, q @ u; v = np.clip(x / ln, 0, 1); half = wd * np.sin(math.pi * v ** .75) ** .8 * (1 - .15 * v); mid = bend * np.sin(math.pi * v) * ln * .5 - .35 * np.abs(y); return smax(smax(np.abs(y) - half, np.abs(z - mid) - t, .002), np.maximum(-x, x - ln), .002) * .75, v, y
def veins(v, y, ln, wd): return 1 - .45 * np.exp(-(y / .0016) ** 2) - .22 * np.clip(np.cos((v * ln - np.abs(y) * .8) * 2 * math.pi / (.16 * ln)) - .6, 0, 1) / .4 + .1 * (v - .5)
def flower(at, out, R, petals=5, seed=0):  # white petals round a yellow middle
    at = np.array(at, float); n_ = unit(np.array(out, float)); a = unit(np.cross((0, 1, .01), n_)); b = np.cross(n_, a); M = np.stack([a, b, n_]); z_ = np.linspace(.12, -.12, 241); at = at + n_ * (z_[np.argmax(blend(P[NB:], (at + H0 + z_[:, None] * n_).astype(F)) < 0)] + .015); th = lambda q: np.arctan2(q[:, 1], q[:, 0])
    def pet(p): q = (p - at) @ M.T; rho = np.hypot(q[:, 0], q[:, 1]); e = np.abs(np.cos((th(q) + seed) * petals / 2)); lim = R * (.42 + .58 * e ** .55); up = .55 * rho ** 2 / R + .003 * np.sin(th(q) * 2 + seed) - .12 * R * (1 - e) * rho / R; return smax(rho - lim, np.abs(q[:, 2] - up) - .0052, .005) * .7
    def pp(p): q = (p - at) @ M.T; rho = np.hypot(q[:, 0], q[:, 1]) / R; e = np.abs(np.cos((th(q) + seed) * petals / 2)); return .62 + .4 * smoothstep(.1, .7, rho) - .1 * (1 - e) - .06 * np.cos(th(q) * petals * 5)
    thing(pet, at, R * 1.15, R * .042, 700, 3, pp); thing(lambda p: egg(p, at + n_ * R * .1, (R * .24, R * .24, R * .17), M), at + n_ * R * .1, R * .34, R * .05, 90, 4, lambda p: .75 + .25 * np.cos(p[:, 0] * 700) * np.cos(p[:, 1] * 700))
def tube(pts, rad): c = curve(pts, 26); r_ = np.interp(np.linspace(0, 1, 27), np.linspace(0, 1, len(rad)), rad); return lambda p: np.min(np.stack([cone(p.astype(F), c[i], c[i + 1], r_[i], r_[i + 1]) for i in range(26)]), 0)
if WHO == 0:  # a cowlick: soft locks that lie over each other and all sweep to one side, but for one; a leaf got stuck in it
    loc([(-.012, .425, -.045), (-.008, .478, -.034), (.01, .52, -.004), (.048, .548, .028), (.09, .546, .052)], (.074, .062, .043, .025, .006)); loc([(-.04, .428, -.02), (-.052, .47, .002), (-.044, .503, .032), (-.012, .524, .06), (.022, .519, .08)], (.056, .045, .032, .019, .006), own=.008); loc([(-.03, .43, -.075), (-.054, .475, -.084), (-.092, .504, -.082), (-.13, .504, -.07)], (.054, .041, .025, .006), 11, own=.008); whisk()
    lf = lambda p: leaf(p, (-.048, .505, .045), (-.86, .42, .28), (.25, .75, .6), .105, .028, .22); thing(lambda p: lf(p)[0], (-.092, .528, .06), .07, .0026, 170, 0, lambda p: veins(*lf(p)[1:], .105, .028))
elif WHO == 2:  # a ball of thin fluff, an acorn cap on it that slips to one side
    O('head', (0, .502, -.02), (.07, .058, .066), .03); whisk(.7); A = rot('z', .34) @ rot('x', .1); ac = np.array((.022, .532, -.012))
    cap = lambda p: smin(smax(egg(p, ac, (.088, .064, .088), A), -((p - ac) @ A.T)[:, 1] - .004, .012), cone(p.astype(F), ac + A.T @ (0, .055, 0), ac + A.T @ (.014, .105, .004), .009, .0115), .014)
    def scales(p): q = (p - ac) @ A.T; a = np.arctan2(q[:, 2], q[:, 0]) * 9; h = q[:, 1] / .064; s = np.arcsin(np.clip(h, -1, 1)) * 9; e = np.minimum(np.abs(np.sin(a + s)), np.abs(np.sin(a - s))); return np.where(h > .93, .5, .52 + .5 * smoothstep(.0, .5, e))
    thing(cap, ac + A.T @ (0, .045, 0), .11, .0042, 330, 1, scales)
elif WHO == 5:  # one cloud from head to belly, only the face looks out
    O('chest', (0, .1, -.045), (.205, .15, .15), .08); O('head', (0, .39, -.05), (.215, .13, .18), .07); whisk(1.5); loc([(-.01, .43, 0), (.0, .498, .01), (.03, .535, .035), (.06, .53, .055)], (.08, .058, .03, .008), 9); flower((-.17, .425, .11), (-.5, .5, .8), .072, 5, .4)
elif WHO == 7:  # half a coconut for a helmet, a vine under the chin; the hair sticks out below it on all sides
    c0 = np.array((0, .285, -.03)); tip_ = unit(np.array((0, 1, -.2))); shell = lambda p: smax(np.abs(egg(p, c0, (.305, .268, .27))) - .007, .108 - (p - c0) @ tip_, .008)
    def fibre(p): q = p - c0; a = np.arctan2(q[:, 0], q[:, 2]); d = q @ tip_; f = .8 + .12 * np.sin(a * 60 + 5 * np.sin(d * 60)) + .1 * np.sin(a * 23 + d * 90) - .35 * np.exp(-((d - .108) / .006) ** 2); e = np.min(np.stack([np.hypot((p[:, 0] - x) * 1., (d - y) * 1.15) for x, y in ((-.034, .172), (.034, .172), (0, .216))]), 0); return np.where(p[:, 2] > 0, f * (1 - .85 * smoothstep(.02, .014, e)), f)
    thing(shell, (0, .455, -.02), (.33, .12, .3), .0065, 620, 2, fibre)
    for d in (1, -1):
        for x, y, z, v, l in ((.262, .378, .03, (.8, -.62, .15), .1), (.268, .352, -.07, (.86, -.55, -.25), .085), (.2, .33, -.17, (.6, -.6, -.6), .08), (.205, .402, .125, (.62, -.35, .7), .06)): o = np.array((x * d, y, z)); v = unit(np.array((v[0] * d, v[1], v[2]))); loc([o - v * .04, o + v * l * .35, o + v * l * .75 + (0, .008, 0), o + v * l * 1.1 + (.0, .028, 0)], (.05, .04, .024, .005), 8, .035)
    whisk(1.1); mark = lambda h, s: np.where(np.abs((h[:, 0] - .155) * .8 + (h[:, 1] - .315) * -.6) < .3, np.minimum(s, np.maximum(np.abs((h[:, 0] - .15) * .86 - (h[:, 1] - .318) * .5) - .0085, .3 * ((.31) - h[:, 1]) + .0)), s)
elif WHO == 8:  # a mane round the whole face, like a sunflower
    rs_ = np.random.RandomState(4); N_ = 19
    for i in range(N_):
        a = math.radians(-62 + 304 * i / (N_ - 1)); ca, sa = math.cos(a), math.sin(a); o = np.array((.205 * ca, .215 + .18 * sa, .015 - .02 * max(0, -sa))); v = np.array((ca, sa, -.42)); l = (.128 + .016 * rs_.rand()) * (1.05 if sa > -.2 else .8); side = np.array((-sa, ca, 0)) * (.02 if i % 2 else -.014); loc([o - v * .03, o + v * l * .4, o + v * l * .8 + side * .6, o + v * l * 1.12 + side * 1.6 + (0, .0, .012)], (.068, .064, .046, .012), 8, .02, .01)
    for i in range(15):  # and a second row behind it, swept back
        a = math.radians(-50 + 280 * i / 14); ca, sa = math.cos(a), math.sin(a)
        if -.12 < sa < .5: continue
        o = np.array((.205 * ca, .235 + .17 * sa, -.07)); v = unit(np.array((ca, sa, -1.15))); l = .13 + .02 * rs_.rand(); up_ = np.array((0, .02, 0)); loc([o - v * .03, o + v * l * .45, o + v * l * .85 + up_ * .4, o + v * l * 1.2 + up_], (.066, .058, .038, .009), 8, .022, .01)
    flower((-.2, .375, .12), (-.5, .35, .85), .078, 6, .2)
elif WHO == 10:  # flat on one side from lying on it, a wisp on the other; a big leaf folded into a nightcap
    whisk(.8); loc([(-.15, .37, .09), (-.205, .378, .09), (-.25, .36, .085), (-.28, .325, .08)], (.05, .036, .02, .005), 8)
    cp = [(.0, .35, -.055), (.012, .43, -.06), (.045, .515, -.065), (.115, .575, -.055), (.205, .56, -.03), (.265, .485, -.005)]; cr = (.235, .186, .118, .07, .04, .016); body_ = tube(cp, cr); rimc = np.array((0, .402, -.05)); rn = unit(np.array((.1, 1, .1)))
    def capf(p): b = body_(p); y = (p - rimc) @ rn; hd = blend(P[NB:HAIR], (p + H0).astype(F)); a = smax(smin(b, np.where(y > -.05, hd - .02, .3), .045), .02 - y, .008); ring = np.hypot(hd - .019, (y - .026) * .9) - .0175; return smin(a, ring, .01)  # it lies close on the skull, with a rolled rim
    def capp(p): q = p - rimc; y = q @ rn; a = np.arctan2(q[:, 0], q[:, 2]); v = np.abs(((a / (2 * math.pi) * 11 + .8 * y / .1) % 1) - .5); return .86 - .3 * smoothstep(.07, .0, v) * (y > .046) + .1 * (y < .046)
    thing(capf, (.03, .46, -.03), (.32, .22, .33), .0062, 760, 0, capp)
# ---------------------------------------------------------------- the six with head B: hair, mask, pale and dark markings, tail, the one thing each of them carries
def leaves_of(n0): return [q for x in P[n0:] for q in x.leaves()]
def mirror(fn): [fn(s, d) for s, d in (('L', 1), ('R', -1))]
def drape(pts, off, belt=False):  # lay a line on the body, off = how high above it
    q = toWh(pts).astype(float); tr = P[:NB] if not belt else [x for x in P[:NB] if isinstance(x, Prim) and x.bone in ('hips', 'spine', 'chest', 'neck')]
    for _ in range(12): g = np.stack([blend(tr, (q + e).astype(F)) - blend(tr, (q - e).astype(F)) for e in np.eye(3) * .003], -1); d = blend(tr, q.astype(F)); q = q - unit(g) * (d - off)[:, None] * .8
    return q - H0
toWh = lambda h: np.asarray(h, float) + H0
def hug(pts, off):  # the same on the head
    q = toWh(pts).astype(float); hp = lambda x: blend(P[NB:MZ], x.astype(F))
    for _ in range(12): g = np.stack([hp(q + e) - hp(q - e) for e in np.eye(3) * .003], -1); q = q - unit(g) * (hp(q) - np.asarray(off))[:, None] * .8
    return q - H0
def on_body(c, off): c = drape([c], off)[0]; q = toWh([c]); g = np.array([float((blend(P[:NB], (q + e).astype(F)) - blend(P[:NB], (q - e).astype(F)))[0]) for e in np.eye(3) * .004]); n_ = unit(g); a = unit(np.cross((0, 1, 0), n_)); return c, np.stack([a, np.cross(n_, a), n_])  # place; across, up, out
disc = lambda h, x0, y0, r_, kx=1., ky=1.: r_ - np.hypot((np.abs(h[:, 0]) - x0) * kx, (h[:, 1] - y0) * ky)
def drop(h, lr=.11, dx=.0, dy=.004, k=.045, low=.146, cy=.092, up=1.05, dn=1.1, wide=1.0):  # the usual mask: two lobes and a ball below
    ax, y = np.abs(h[:, 0]), h[:, 1]; a = disc(h, K['eye'][0] + dx, K['eye'][1] + dy, lr, 1., .95); b = low * (.4 + .6 * K['muz']) - np.hypot(ax * wide, (y - cy) * np.where(y > cy, up, dn)); return -smin(-a, -b, k)
def teethb(h):  # four small ones, the middle two a little longer
    x, y, z = h.T; ax = np.abs(x); l = line_y(x); s = np.abs(muz(h) + .0195) - .0068; g = np.abs((ax % .026) - .013); return smax(smax(smax(s, l - .021 - .004 * (ax < .026) + 26. * g ** 2 - y, .005), smax(y - l - .016, .1 - z, .01), .006), np.maximum(g - .0118, ax - .0515), .004)
over = []; BODY_ = leaves_of(0)[:len([q for x in P[:NB] for q in x.leaves()])]  # locks that hang over the mask: fur there, not skin
SNOUT = leaves_of(MZ)[:len([q for x in P[MZ:MZ2] for q in x.leaves()])]; SKULL_ = leaves_of(NB)[:len([q for x in P[NB:MZ] for q in x.leaves()])]
def maskb(h): q = toWh(h).astype(F); m_ = np.maximum(MASK(h), np.clip((mind(SKULL_, q) - mind(SNOUT, q)) * .8 - .012, -.05, .05)); m_ = np.minimum(m_, h[:, 1] * .9 + .008); return m_ if not over else np.minimum(m_, mind(over, q) * .7 - .011)
ringb = lambda u: np.full(np.shape(u), -.05); sideb = bendb = thickb = lambda u: 0 * u; paleb = lambda p, h: np.full(len(p), -.05); darkb = lambda p, h: np.zeros(len(p)); MASK = drop
ears_ = [q for q in leaves_of(NB) if q.bone.startswith('ear')]; onhead = lambda p: blend(P[NB:MZ2], toWh(shut(tohead(p))).astype(F)) < blend(P[:NB], p.astype(F)) - .004
if WHO == 9:  # a fringe over one eye, pointed ears, a dark band across the eyes and pale cheeks below, rings on the tail; a gold beetle that is not his
    n0 = len(P)
    for pt, g in (([(-.05, .462, .03), (-.01, .478, .1), (.024, .45, .17), (.044, .4, .21), (.05, .345, .23)], .9), ([(-.02, .476, .0), (.05, .488, .08), (.104, .448, .145), (.134, .378, .19), (.138, .285, .212)], 1.1), ([(.0, .478, -.03), (.09, .478, .05), (.164, .425, .1), (.2, .365, .118), (.21, .305, .125)], 1.)): loc(pt, np.array((.04, .037, .029, .017, .0035)) * g, 13, .012, .012)
    over += leaves_of(n0); loc([(.0, .47, -.06), (-.02, .505, -.1), (-.03, .505, -.15), (-.03, .475, -.2)], (.06, .046, .03, .006), 9)
    mirror(lambda s, d: [loc([(.062 * d, .07, -.012), (.078 * d, .112, -.02), (.086 * d, .146, -.03), (.088 * d, .172, -.044)], (.03, .025, .015, .003), 8, .03, .006, 'ear' + s), loc([(.095 * d, .04, -.012), (.12 * d, .066, -.024), (.138 * d, .084, -.04)], (.026, .018, .003), 6, .03, .006, 'ear' + s)])
    whisk(.9); MASK = lambda h: drop(h, .108, .002, .006, .035)
    def darkb(p, h): ax, y, z = np.abs(h[:, 0]), h[:, 1], h[:, 2]; hw = .118 - .1 * smoothstep(.14, .275, ax + .6 * np.maximum(0, .02 - z)); d = hw - np.abs(y - (.27 + .03 * smoothstep(.1, .27, ax))); m_ = np.hypot(h[:, 0] / .15, (y - .112) / .094) - 1; return smoothstep(-.012, .012, np.minimum(d, m_ * .1)) * smoothstep(-.1, -.04, z) * onhead(p) * (mind(ears_, p) > .004)
    def paleb(p, h): ax, y, z = np.abs(h[:, 0]), h[:, 1], h[:, 2]; return np.where(onhead(p) & (z > -.1), np.minimum(np.minimum(.198 - y + .1 * np.maximum(0, ax - .16), y + .03), (z + .06) * .7), -.05)
    ringb = lambda u: np.where(u > .2, .05 * np.cos((u - .2) * 2 * math.pi * 6.5 + math.pi), -.05)
    c9, M9 = on_body((0, -.17, .25), .013); B9 = lambda p: (p - c9) @ M9.T
    def beetle(p): q = B9(p); s = smin(egg(q, (0, -.006, 0), (.029, .036, .017)), egg(q, (0, .031, .001), (.0185, .013, .0125)), .005); legs = np.min(np.stack([cone(np.stack([np.abs(q[:, 0]), q[:, 1], q[:, 2]], -1).astype(F), (.02, y0_, -.004), (.043, y0_ + dy_, -.006), .0042, .003) for y0_, dy_ in ((.016, .014), (-.006, .0), (-.026, -.014))]), 0); return smin(s, legs, .003)
    def shine(p): q = B9(p); s = .6 - .4 * np.exp(-(q[:, 0] / .0016) ** 2) * (q[:, 1] < .02) - .5 * np.exp(-((q[:, 1] - .021) / .002) ** 2) + .25 * smoothstep(.4, .9, np.cos(q[:, 1] * 260 + np.abs(q[:, 0]) * 60)) * (np.abs(q[:, 0]) > .004); return np.where(np.abs(q[:, 0]) > .031, .4, s)
    thing(beetle, c9, .056, .0034, 230, 6, shine, 'chest'); cd = drape([(0, .0, .1)] and [(-.012, -.14, .2), (-.05, -.1, .16), (-.082, -.062, .06), (-.08, -.032, -.03), (-.035, -.02, -.12), (.035, -.02, -.12), (.08, -.032, -.03), (.082, -.062, .06), (.05, -.1, .16), (.012, -.14, .2)], .009); thing(tube(cd, (.0052, .0052)), (0, -.08, -.01), (.13, .1, .15), .0042, 240, 5, None, 'chest')
elif WHO == 11:  # two horns of hair and nothing between; a pale bag at the throat, a snail shell as a trumpet
    mirror(lambda s, d: [loc([(.055 * d, .43, .0), (.074 * d, .515, .014), (.118 * d, .574, .03), (.176 * d, .578, .046), (.214 * d, .54, .056), (.21 * d, .508, .06)], (.056, .052, .043, .032, .019, .004), 14, .03, .01), loc([(.1 * d, .43, -.055), (.14 * d, .498, -.056), (.198 * d, .526, -.05), (.246 * d, .496, -.034), (.256 * d, .464, -.024)], (.05, .043, .032, .018, .004), 12, .03, .01), loc([(.032 * d, .442, .04), (.046 * d, .5, .064), (.082 * d, .528, .086), (.118 * d, .512, .102)], (.036, .03, .02, .004), 9, .026, .01)])  # they rise and flop over to the sides
    whisk(1.1)
    n0 = len(P); O('head', (0, -.012, .092), (.112, .062, .092), .035, tag='fur'); bag = leaves_of(n0); over += bag; MASK = lambda h: drop(h, .102, .0, .004, .03)
    paleb = lambda p, h: np.where(p[:, 1] > H0[1] - .09, np.clip(.026 - mind(bag, toWh(h).astype(F)) - .4 * np.maximum(0, .03 - h[:, 2]), -.05, .05), np.where((h[:, 2] > .0) & (h[:, 1] > -.24), .098 - np.abs(h[:, 0]), -.05))
    c9, M9 = on_body((.02, -.2, .3), .036); B9 = lambda p: (p - c9) @ M9.T; sp_ = [np.array((-.056, .02, .0)), np.array((-.03, .0, .004)), np.array((.0, -.008, .006)), np.array((.03, .004, .008)), np.array((.055, .026, .012))]; sh_ = tube(sp_, (.006, .017, .025, .031, .042)); so_ = tube(sp_[2:] + [np.array((.075, .045, .015))], (.004, .02, .034, .05))
    thing(lambda p: smax(sh_(B9(p)), -so_(B9(p)), .003), c9, .1, .0042, 300, 7, lambda p: .55 + .22 * np.cos(B9(p)[:, 0] * 330 + 9 * B9(p)[:, 1] * 10) - .45 * (so_(B9(p)) < .004), 'chest')
    cd = drape([(-.05, -.18, .24), (-.085, -.12, .16), (-.11, -.062, .06), (-.1, -.032, -.03), (-.04, -.02, -.14), (.04, -.02, -.14), (.1, -.032, -.03), (.11, -.062, .06), (.09, -.12, .16), (.05, -.18, .24)], .0175); thing(tube(cd, (.006, .006)), (0, -.1, .0), (.17, .13, .19), .0048, 260, 5, None, 'chest')
elif WHO == 4:  # brows like two brushes, a long pale moustache, nearly bald on top; a twig behind the ear
    n0 = len(P); mirror(lambda s, d: [loc([(.026 * d, .372, .178), (.075 * d, .4, .196), (.13 * d, .396, .185), (.178 * d, .362, .165), (.198 * d, .322, .152)], (.02, .029, .029, .02, .004), 10, .02), loc([(.05 * d, .385, .18), (.1 * d, .415, .18), (.155 * d, .418, .16), (.205 * d, .392, .132)], (.018, .027, .022, .004), 8, .02), loc([(.04 * d, .388, .18), (.07 * d, .42, .19), (.112 * d, .45, .175)], (.018, .019, .003), 6, .016)]); bro = leaves_of(n0)
    n0 = len(P); mirror(lambda s, d: [loc([(.012 * d, .153, .254), (.066 * d, .155, .256), (.124 * d, .138, .222), (.164 * d, .07, .184), (.17 * d, -.03, .17), (.156 * d, -.115, .168)], (.022, .032, .039, .042, .032, .005), 16, .026), loc([(.05 * d, .158, .246), (.12 * d, .148, .212), (.18 * d, .085, .165), (.204 * d, .005, .143), (.21 * d, -.065, .135)], (.022, .034, .04, .032, .005), 12, .026)]); mou = leaves_of(n0); over += bro + mou
    mirror(lambda s, d: [loc([(.05 * d, .05, -.01), (.085 * d, .085, -.015), (.11 * d, .125, -.03)], (.028, .02, .004), 6, .03, .006, 'ear' + s), loc([(.085 * d, -.01, -.01), (.125 * d, .0, -.02), (.16 * d, -.006, -.035)], (.028, .02, .004), 6, .03, .006, 'ear' + s), loc([(.075 * d, .03, -.01), (.115 * d, .055, -.018), (.146 * d, .075, -.03)], (.026, .018, .004), 6, .03, .006, 'ear' + s)]); whisk(1.2)
    MASK = lambda h: drop(h, .104, .0, .0, .03); both_ = bro + mou; paleb = lambda p, h: np.where(p[:, 1] > H0[1] - .2, np.clip(.034 - mind(both_, toWh(h).astype(F)), -.05, .05), -.05)
    thickb = lambda u: .03 * np.exp(-((u - .84) / .16) ** 2); T4 = hug([(-.2, .31, -.16), (-.25, .33, -.08), (-.26, .35, .0), (-.25, .37, .07)], (.016, .024, .034, .044)); T5 = T4[3] + [(-.022, .02, .05), (-.05, .05, .1)]; tw = tube([*T4, *T5], (.0115, .0125, .012, .0105, .0085, .005)); tw2 = tube([T4[3], T4[3] + (-.03, .035, .012), T4[3] + (-.036, .078, .01)], (.009, .007, .0045)); TM = (T4[0] + T5[1]) / 2; thing(lambda p: smin(tw(p), tw2(p), .006), TM, np.abs(T4[0] - T5[1]) / 2 + (.05, .06, .03), .0044, 260, 1, lambda p: .85 + .15 * np.sin(p[:, 2] * 260 + p[:, 1] * 90)); lf4 = lambda p: leaf(p, T5[0], (-.55, .5, .75), (-.3, .7, -.4), .11, .03, .25, .0034); thing(lambda p: lf4(p)[0], T5[0] + (-.03, .03, .045), .075, .0038, 130, 0, lambda p: veins(*lf4(p)[1:], .11, .03))
elif WHO == 1:  # flat short hair with a point on the crown, heavy brow, a low bar for a mask; a belt of knotted vine
    loc([(0, .39, -.03), (.0, .446, -.036), (.004, .488, -.05), (.01, .518, -.072)], (.16, .1, .046, .008), 9, .06); whisk(1.0); loc([(-.17, .338, .13), (-.1, .362, .176), (0, .352, .186), (.1, .362, .176), (.17, .338, .13)], (.026, .038, .032, .038, .026), 12, .03)
    MASK = lambda h: -smin(-(.066 - np.hypot(np.maximum(0, np.abs(h[:, 0]) - .108), np.maximum(0, np.abs(h[:, 1] - .262) - .026))), -(.162 - np.hypot(h[:, 0], (h[:, 1] - .09) * np.where(h[:, 1] > .09, 1.2, 1.15))), .03)
    b0 = W('spine', (0, -.028, 0)) - H0; lp_ = lambda ph, dy: [b0 + np.array((.3 * math.sin(a), dy + .008 * math.sin(3 * a + ph), .3 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 15)]; t1, t2 = tube(drape(lp_(0, .006), .012, True), (.0135, .0135)), tube(drape(lp_(2.2, -.012), .012, True), (.0115, .0115)); kc, KM = on_body(b0 + [0, -.004, .4], .022); KQ = lambda p: (p - kc) @ KM.T
    e1 = tube([(0, 0, .004), (.028, -.03, .006), (.034, -.072, .0)], (.0125, .011, .008)); e2 = tube([(0, 0, .004), (-.03, -.024, .006), (-.046, -.058, .0)], (.0125, .011, .008)); lf1 = lambda p: leaf(KQ(p), (.034, -.068, .002), (.25, -1, .1), (0, .1, 1), .06, .021, .25)[0]
    thing(lambda p: np.minimum(smin(smin(t1(p), t2(p), .006), smin(egg(KQ(p), (0, 0, .004), (.028, .024, .018)), smin(e1(KQ(p)), e2(KQ(p)), .004), .006), .006), lf1(p)), b0 + [0, -.03, .02], (.31, .13, .28), .0062, 760, 5, lambda p: .82 + .22 * np.cos(np.arctan2(p[:, 0], p[:, 2]) * 34 + p[:, 1] * 200), 'spine')
elif WHO == 3:  # hair straight up like a brush, a mask like a long drop, a kink in the tail; a banana skin on the head
    g3 = np.random.RandomState(3)
    for i in range(9): a = i * 2.4; q = .052 * math.sqrt(i / 9); x, z = q * math.cos(a), q * math.sin(a) - .055; l = .17 + .04 * g3.rand(); loc([(x, .48, z), (x * 1.15, .48 + l * .45, z * 1.05), (x * 1.7, .48 + l * .82, z * 1.25 + .01), (x * 2.9, .48 + l * 1.08, z * 1.5 + .025)], (.036, .034, .026, .004), 9, .02, .006)
    whisk(.7); MASK = lambda h: drop(h, .104, -.004, .006, .05); bendb = lambda u: .9 * smoothstep(.52, .56, u) - 1.35 * smoothstep(.72, .76, u) + .7 * smoothstep(.9, .95, u)
    sk3 = P[NB:MZ]; ban0 = np.array((-.03, .5, .07)); bn_ = unit(np.array((-.1, .9, .42))); ba_ = unit(np.cross((0, 0, 1.), bn_)); bb_ = np.cross(bn_, ba_); BP = lambda p: (np.arctan2((p - ban0) @ bb_, (p - ban0) @ ba_), np.sqrt(np.maximum(0, ((p - ban0) ** 2).sum(1))))
    fold3 = lambda th_: np.abs((th_ - 1.05 + math.pi / 4) % (math.pi / 2) - math.pi / 4) / (math.pi / 4); petal3 = lambda th_: .045 + (.17 + .02 * np.cos(th_ - 1.05)) * (1 - fold3(th_)) ** 1.15  # four pointed flaps, the longest one hangs into the forehead
    def skin3(p): th_, rho = BP(p); hd_ = blend(sk3, toWh(p).astype(F)); lim = petal3(th_); up_ = .018 + .022 * smoothstep(.11, .22, rho); s = smax(np.abs(hd_ - up_) - .0075, (rho - lim) * .6, .008) * .8; return smin(s, cone(p.astype(F), ban0 + bn_ * .01, ban0 + bn_ * .06 + (.012, 0, 0), .017, .0085), .012)
    def peel3(p):  # ripe: brown along the edges and at the tips, a few spots
        th_, rho = BP(p); lim = petal3(th_); sp = np.sin(p[:, 0] * 88 + 1.3) * np.sin(p[:, 1] * 97 + p[:, 0] * 31) * np.sin(p[:, 2] * 83 + 2.1)
        return .97 - .12 * np.exp(-((fold3(th_) - .3) / .1) ** 2) - .5 * (((p - ban0) @ bn_) > .052) - .55 * np.maximum(smoothstep(-.019, -.007, (rho - lim) * .6), smoothstep(.9, .98, rho / lim) * (rho > .15)) - .42 * smoothstep(.42, .6, np.abs(sp))
    thing(skin3, ban0 + (0, -.06, .02), (.27, .2, .27), .0046, 1100, 8, peel3)
elif WHO == 6:  # hair parted in the middle, a tail like a question mark, pale rings round the eyes like spectacles; a feather behind the ear
    mirror(lambda s, d: [loc([(.012 * d, .452, .075), (.07 * d, .462, .085), (.135 * d, .436, .09), (.19 * d, .38, .078), (.218 * d, .322, .062)], (.016, .034, .036, .027, .005), 12, .02), loc([(.012 * d, .47, .0), (.07 * d, .478, .01), (.145 * d, .45, .015), (.21 * d, .392, .01), (.236 * d, .345, .0)], (.018, .036, .038, .028, .006), 12, .02), loc([(.012 * d, .466, -.08), (.075 * d, .468, -.08), (.15 * d, .436, -.08), (.215 * d, .37, -.085)], (.018, .036, .038, .008), 10, .02)]); whisk(.6)
    MASK = lambda h: np.maximum(disc(h, K['eye'][0] + .004, K['eye'][1] + .004, .1, 1., .96), .13 - np.hypot(h[:, 0], (h[:, 1] - .09) * 1.03))
    rim6 = lambda h: disc(h, K['eye'][0] + .004, K['eye'][1] + .004, .1, 1., .96); paleb = lambda p, h: np.where(h[:, 2] > .02, np.clip(rim6(h) + .034, -.05, .05), -.05); darkb = lambda p, h: smoothstep(.0135, .0075, np.abs(rim6(h) + .046)) * (h[:, 2] > .02) * smoothstep(.1, .13, h[:, 1]) * (MASK(h) < 0) * onhead(p) * (mind(ears_, p) > .004)
    F6 = np.array((.186, .3, .042)), np.array((.6, .8, -.1)); lf6 = lambda p: leaf(p, F6[0], F6[1], (-.35, .3, .9), .33, .054, .3, .0043)
    def quill(p):  # the leaf with three slits along its barbs and a bare stalk below
        d, v, y = lf6(p); x = v * .33; k = np.abs(y); g = x - k * .75; s = d
        for sd_, g0 in ((1, .115), (1, .2), (-1, .16)): s = smax(s, np.where(y * sd_ > .006, .0045 * smoothstep(.006, .04, k) + .0012 - np.abs(g - g0), -.02), .0015)
        return smin(s, cone(p.astype(F), F6[0] - .06 * F6[1], F6[0] + .07 * F6[1], .0052, .004), .003)
    def barbs(p): _, v, y = lf6(p); g = v * .33 - np.abs(y) * .75; return .98 - .34 * np.exp(-(y / .003) ** 2) - .62 * smoothstep(.232, .24, g) - .42 * smoothstep(.006, .002, np.abs(g - .185) - .008) - .42 * smoothstep(.006, .002, np.abs(g - .125) - .007) - .3 * smoothstep(.1, .0, v)
    thing(quill, F6[0] + F6[1] * .16 + (.005, 0, .01), (.17, .21, .11), .0036, 480, 9, barbs)
LV = [q for x in P for q in x.leaves()]; HL = [q for x in P[HAIR:] for q in x.leaves()]
TILT = .06 if not B else K['tilt']; EX, EY, EZ = (.088, .238, .145) if not B else K['eye']; ER = (.076, .084, .067) if not B else K['eyer']
EYE = {s: (np.array([EX * d, EY, EZ]), np.array(ER), rot('z', TILT * d).T) for s, d in (('L', 1), ('R', -1))}
# ---------------------------------------------------------------- the mouth: a line on the closed muzzle, opened by a turn of the jaw
TH = .42; MW = .122 * K['muz'] if not B else K['line'][2] * K['muz']; MX = .122 if not B else MW; JP = np.array(J['jaw'][1])  # how far it opens; half as wide as the line is; the hinge
line_y = (lambda x: .074 + 2.3 * np.minimum(np.abs(x), .13) ** 2) if not B else (lambda x: K['line'][0] + K['line'][1] * (np.minimum(np.abs(x), MW * 1.066) / MW) ** 2.3)
def turned(h):  # how far this place goes along with the jaw: 0 above the line, 1 below the open mouth, and the angle in full
    y, z = h[:, 1] - JP[1], h[:, 2] - JP[2]; r = np.maximum(np.hypot(y, z), 1e-4); a = np.arctan2(y, z); f = np.arcsin(np.clip((line_y(h[:, 0]) - JP[1]) / r, -1, 1)) - a
    front = smoothstep(.02, .12, z) * smoothstep(MX + .113, MX + .028, np.abs(h[:, 0])); f = np.where(np.abs(a) > 2.2, 0, f); return f / TH, front, r
def shut(h):  # where this place lies when the mouth is closed
    t, front, _ = turned(h); a = np.clip(t, 0, 1) * front * TH; y, z = h[:, 1] - JP[1], h[:, 2] - JP[2]; c, s = np.cos(a), np.sin(a); q = h.copy(); q[:, 1] = JP[1] + y * c + z * s; q[:, 2] = JP[2] + z * c - y * s; return q
def hole(h):
    t, _, r = turned(h); x = np.abs(h[:, 0]); l = np.sqrt(np.maximum(0, 1 - np.minimum(1, x / MW) ** 2.6)); return smax(smax((np.abs(t - .5) - .5 * l) * TH * r, x - MW, .006), (.105 if not B else K.get('back', .122)) - h[:, 2] + .6 * x * x / MW, .02)
def tohead(p): return (p - H0).astype(F)
toW = lambda h: np.asarray(h) + H0
headonly = lambda p: blend(P[NB:], p)
if WHO == 7:  # the vine lies on the fur, from the helmet to under the jaw
    for d in (1, -1):
        def out(a, z, o): c = np.array((0, .23, z)); v = np.array((math.sin(a) * d, math.cos(a), 0)); s = np.linspace(.05, .45, 300); return c + v * (s[np.argmax(headonly(toW(c + s[:, None] * v).astype(F)) > 0)] + o)
        pt = [out(a, z, o) for a, z, o in ((.9, .055, .01), (1.25, .085, .02), (1.7, .095, .022), (2.15, .085, .022), (2.65, .055, .02), (3.15, .036, .02))]; tb = tube(pt, (.009, .0085, .0085, .0085, .009, .011)); thing(tb, (.16 * d, .17, .03), (.2, .27, .1), .0042, 260, 5, lambda p: .8 + .25 * np.sin(p[:, 1] * 260 + p[:, 0] * 200))
_z = np.linspace(.36, .2, 160); NY, NS = (.152, 1.) if not B else K['nose']; NOSE = np.array((0, NY, _z[np.argmax(headonly(toW(np.stack([0 * _z, 0 * _z + NY, _z], -1)).astype(F)) < 0)]))  # set into the upper front of the muzzle
_g = np.array([float((headonly((toW(NOSE + e)[None]).astype(F)) - headonly((toW(NOSE - e)[None]).astype(F)))[0]) for e in np.eye(3) * .004]); NAX = unit(_g); NAX = np.stack([(1., 0, 0), np.cross(NAX, (1., 0, 0)), NAX])  # across, up, out
def nose(h):  # flat and broad, two small nostrils
    q = (h - NOSE) @ NAX.T / NS; s = smin(egg(q, (0, .004, -.001), (.0445, .0165, .0125)), egg(q, (0, -.0085, .0), (.027, .0135, .0125)), .012); return smax(smax(s, -egg(q, (.0185, -.0035, .0115), (.0082, .0055, .0075), rot('z', .5)), .004), -egg(q, (-.0185, -.0035, .0115), (.0082, .0055, .0075), rot('z', -.5)), .004) * NS
def field(p, solid=False):
    p = p.astype(F); h = tohead(p); q = toW(shut(h)).astype(F) if len(p) else p; d = blend(P[:NB], p); hd = blend(P[NB:], q); d = smin(d, hd, .035)
    if solid: return d
    near = np.nonzero(hd < .12)[0]
    if len(near):
        e = d[near]; h = h[near]
        for s, sg in (('L', 1), ('R', -1)):
            c, r, m = EYE[s]; e = smax(e, -egg(h, c, r * .92, m), .008); M = ear_m(sg); ec = np.array(J['ear' + s][1]) + ear_c(sg) + M[2] * .021 * ES ** .3; e = smax(e, -egg(h, ec, EARR * (.711, .723, 1.125), M), .009)
        e = smax(e, -hole(h), .014); d[near] = e
    return d
# ---------------------------------------------------------------- many at once
def _call(a): return FN[a[0]](a[1])
FN = {}
def par(name, p, n=8000):  # in small heaps of neighbours, so that most shapes are too far away to be asked at all
    o = np.zeros(len(p), np.int64); g = np.clip(((p[:, :3] + 1) / .02).astype(np.int64), 0, 1023)
    for b in range(10):
        for k in range(3): o |= ((g[:, k] >> b) & 1) << (3 * b + k)
    o = np.argsort(o, kind='stable'); back = np.empty_like(o); back[o] = np.arange(len(o)); q = np.array_split(p[o].astype(F), max(1, len(p) // n))
    if len(q) < 3: r = [FN[name](x) for x in q]
    else:
        with mp.get_context('fork').Pool(4) as pool: r = pool.map(_call, [(name, x) for x in q], 1)
    return tuple(np.concatenate(x)[back] for x in zip(*r)) if isinstance(r[0], tuple) else np.concatenate(r)[back]
# ---------------------------------------------------------------- paint: 0 fur, .5 light fur, 1 bare. In metres from the border first
def mind(leaves, p):
    d = np.full(len(p), .3, F)
    if len(p) == 0: return d
    c, rad = ball_of(p); far = sorted(((math.dist(q.mid, c) - rad - q.R) * .85, n) for n, q in enumerate(leaves))
    for b, n in far:
        if b > d.max(): break
        q = leaves[n]; i = np.nonzero((np.linalg.norm(p - q.mid, axis=1) - q.R) * .85 < d)[0]; d[i] = np.minimum(d[i], q.d(p[i])) if len(i) else d[i]
    return d
def bare(p):  # + = inside the bare parts: the mask, the shells of the ears, hands and feet
    p = p.astype(F); h = shut(tohead(p)); x, y, z = h.T; ax = np.abs(x)
    s = np.clip((mind([q for q in LV if q.tag == 'fur'], p) - mind([q for q in LV if q.tag == 'skin' and q.bone not in ('head', 'jaw')], p)) * .8, -.05, .05); s = np.where(p[:, 1] > H0[1] - .02, np.where(ax < (.28 if K['roll'] == 0 else .2), -.05, s), s)
    lobes = -smin(-(K['lobe'][0] - np.hypot(ax - K['lobe'][1], (y - .24) * .97)), -(K['low'] - np.hypot(ax * .98, (y - .09) * np.where(y > .09, 1.1, 1.18))), K['lobe'][2]); lobes = mark(h, lobes) if not B else maskb(h); low_ = np.nonzero((y < .09) & (np.abs(lobes) < .2))[0]; pl = toW(h[low_]).astype(F); lobes[low_] = np.minimum(lobes[low_], (mind([q for q in LV if q.tag == 'fur'], pl) - mind([q for q in LV if q.tag == 'skin' and q.bone in ('head', 'jaw')], pl)) * .8 + .001 + .4 * np.maximum(0, y[low_])); lobes = np.minimum(lobes, z - .06 - .35 * np.maximum(0, y - .2)); s = np.where((headonly(toW(h).astype(F)) < np.minimum(.02, (blend(P[:NB], p) + .012 if not B else mind(BODY_, p) - .004))) & (y > -.1) & (ax < (.24 if not B else .28)), np.maximum(s, lobes), s)
    hair_ = mind(HL, p) if WHO == 8 else 1  # the ruff of 8 lies over the ears
    for sd, sg in (('L', 1), ('R', -1)):
        M = ear_m(sg); q = (h - np.array(J['ear' + sd][1]) - ear_c(sg)) @ M.T; k = .767 * EARR[0]; s = np.maximum(s, np.where((q[:, 2] > -.0105 * ES ** .3) & (q[:, 2] < .1), np.minimum(k - np.hypot(q[:, 0], q[:, 1] * .99 * EARR[0] / EARR[1]), hair_ - .007), -.05))
    return np.clip(s, -.05, .05)
def light(p):  # + = the light fur: a long drop from the throat over the tummy
    b = p - np.asarray(W('spine', (0, .0, 0)), F); w = (.1 - .046 * smoothstep(-.02, .2, b[:, 1])) * K['w'] ** .6 * K['hip'] ** .6; s = np.minimum(w - np.sqrt(b[:, 0] ** 2 + np.maximum(0, -b[:, 1] - .0) ** 2 * .7), .24 - b[:, 1]); s = np.where((b[:, 2] > .02) & (p[:, 1] < H0[1] + .03), np.minimum(s, b[:, 2] - .02), -.05); return s if not B else np.clip(np.maximum(s, paleb(p, shut(tohead(p)))), -.05, .05)
FC = np.array((0, .2, .22))  # the fur of the head grows away from the face
def flow(p, n):  # which way the fur lies
    p = p.astype(F); f = np.zeros((len(p), 3)); fl = [q for q in LV if q.tag != 'skin' or q.bone in ('head', 'jaw')]; m = mind(fl, p); hd = {id(q) for x in P[NB:HAIR] for q in x.leaves()}
    for q in fl:
        i = np.nonzero((np.linalg.norm(p - q.mid, axis=1) - q.R) * .85 < m + .06)[0]
        if len(i) == 0: continue
        e = np.exp(-(q.d(p[i]) - m[i]) / .014); v = q.flow
        if id(q) in hd: r = p[i] - toW(FC); v = unit(unit(r) * [1, 1, .35] + np.array([0, .0, -.5]) + np.array([0, -.55, 0]) * smoothstep(.12, -.02, tohead(p[i])[:, 1:2]))
        f[i] += e[:, None] * v
    f -= n * (f * n).sum(1, keepdims=True); return unit(f)
# ---------------------------------------------------------------- weights
def weights(p):
    D = np.full((len(p), len(NAMES)), 1e3, F); p = p.astype(F); h = tohead(p); q_ = toW(shut(h)).astype(F)
    for x in P[:NB]:
        for q in x.leaves(): i = IDX[q.bone]; D[:, i] = np.minimum(D[:, i], q.d(p))
    for x in P[NB:]:
        for q in x.leaves(): i = IDX[q.bone]; D[:, i] = np.minimum(D[:, i], q.d(q_))
    hd, ja = IDX['head'], IDX['jaw']; m = D.min(1, keepdims=True); w = np.exp(-(D - m) / .016); w[D - m > .07] = 0
    for s in 'LR':  # fore, roll, turn: along the forearm
        i, r, t = IDX['fore' + s], IDX['roll' + s], IDX['turn' + s]; y = -((p - W('fore' + s, (0, 0, 0))) @ G['fore' + s][:3, :3])[:, 1] / ARM; a, b = smoothstep(.1, .5, y), smoothstep(.5, .85, y); k = w[:, i].copy(); w[:, i] = k * (1 - a); w[:, r] = k * (a - b); w[:, t] = k * b
    t, front, _ = turned(h); k = np.clip(t, 0, 1) * front; s = w[:, hd].copy(); w[:, ja] = s * k; w[:, hd] = s * (1 - k)
    for s, d in (('L', 1), ('R', -1)):  # the brow is fur that moves
        b = J['br' + s][1]; k = .95 * np.exp(-((h[:, 0] - b[0]) / .062) ** 2 - ((h[:, 1] - b[1]) / (.036 if not B else .04)) ** 2) * smoothstep(.08, .14, h[:, 2]); a = w[:, hd].copy(); w[:, IDX['br' + s]] = a * k; w[:, hd] = a * (1 - k)
    o = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, o, 1); ww /= ww.sum(1, keepdims=True); ww[ww < .02] = 0; return o, ww / ww.sum(1, keepdims=True)
def lips(p):  # how much a place goes with the corners of the mouth
    h = tohead(p); q = shut(h); return np.exp(-((q[:, 1] - line_y(q[:, 0])) / .05) ** 2) * smoothstep(.09, .16, q[:, 2]) * smoothstep(MX + .078, MX + .018, np.abs(q[:, 0]))
# ---------------------------------------------------------------- surface nets on a narrow band
def mesh(f, lo, hi, h):
    lo = np.array(lo); H = h * 4; n = np.ceil((np.array(hi) - lo) / H).astype(int); g = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3); v = f((lo + (g + .5) * H).astype(F))
    g = g[np.abs(v) < H * 1.8]; sub = np.stack(np.meshgrid(*[np.arange(5)] * 3, indexing='ij'), -1).reshape(-1, 3); keys = (g[:, None] * 4 + sub).reshape(-1, 3); N = (n * 4 + 2); K = keys[:, 0] * N[1] * N[2] + keys[:, 1] * N[2] + keys[:, 2]; K = np.unique(K)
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
# ---------------------------------------------------------------- fur
def groom(p, n, f, size, seed):  # tufts that lie over each other like shingles, each with a few strands: (height 0-1, light 0-1)
    from scipy.spatial import cKDTree
    rs = np.random.RandomState(seed); hh, ll = np.zeros(len(p)), np.zeros(len(p))
    for (LE, WI, dens, k, share) in ((.040, .0088, 9000, 24, .55), (.023, .0046, 32000, 24, .45)):
        m = min(len(p), int(dens * AREA)); c = rs.choice(len(p), m, replace=False); le = LE * size[c] * rs.uniform(.75, 1.25, m); wi = WI * size[c] ** .6 * rs.uniform(.75, 1.25, m); s = np.cross(n[c], f[c]); a = rs.normal(0, .2, m); fc = f[c] * np.cos(a)[:, None] + s * np.sin(a)[:, None]; sc = np.cross(n[c], fc); bend = rs.normal(0, .5, m); tone = rs.uniform(0, 1, m); ph = rs.uniform(0, 1, m)
        tree = cKDTree(np.hstack([p[c] + fc * le[:, None] * .45, n[c] * .02])); H, B = np.zeros(len(p)), np.full(len(p), .12)
        for part in np.array_split(np.arange(len(p)), max(1, len(p) // 60000)):
            _, j = tree.query(np.hstack([p[part], n[part] * .02]), k=k, workers=2); rel = p[part][:, None] - p[c][j]; u = (rel * fc[j]).sum(-1) / le[j]; v = (rel * sc[j]).sum(-1) - bend[j] * wi[j] * u * u; w = wi[j] * 1.15 * np.clip(1 - u, 0, 1) ** .6 * smoothstep(-.05, .2, u); ins = (u > 0) & (u < 1) & (np.abs(v) < w); key = np.where(ins, u * .75 + tone[j] * .45, -1); b = key.argmax(1); r = np.arange(len(part)); ok = key[r, b] > 0; u, v, w, jj = u[r, b], v[r, b], np.maximum(w[r, b], 1e-5), j[r, b]
            x = v / w; pr = np.sqrt(np.clip(1 - x * x, 0, 1)); st = .5 + .5 * np.cos(2 * math.pi * (x * 1.7 + ph[jj])); g = pr * (.8 + .2 * st); H[part] = np.where(ok, .25 * u + .55 * g + .2 * tone[jj], .05); B[part] = np.where(ok, (.3 + .7 * smoothstep(-.1, .75, u)) * (.55 + .45 * pr) * (.88 + .12 * st) * (.86 + .28 * tone[jj]), .22)
        hh += share * H; ll += share * B
    return hh, ll
def strip(px, py, k=8, seed=3):  # the tufts that stand on the fur, side by side: height, light, how much is there. Root at the top row
    rs = np.random.RandomState(seed); w = px // k; hgt, lig, al = [np.zeros((py, px), F) for _ in range(3)]; y = (np.arange(py) + .5) / py; X = (np.arange(w) + .5) / w * 2 - 1
    for c in range(k):
        s0 = slice(c * w, c * w + w); tips = np.linspace(-.6, .6, 5) + rs.uniform(-.1, .1, 5); lean = rs.uniform(-.16, .16)
        for i in rs.permutation(30):
            x0 = -.74 + 1.48 * i / 29 + rs.uniform(-.03, .03); g_ = np.argmin(np.abs(tips - x0)); tip = x0 * .45 + tips[g_] * .5 + lean + rs.uniform(-.07, .07); le = (.62 + .34 * rs.rand() ** .7) * (1 - .3 * x0 * x0) * (.86 + .14 * math.sin(g_ * 2.4 + c)); u = np.clip(y / le, 0, 1); xc = x0 + (tip - x0) * u ** 1.6; y0 = .22 * rs.rand() ** 1.3; wd = (.05 + .022 * rs.rand()) * (1 - u) ** .5 * (y < le) * smoothstep(y0, y0 + .12, y); d = np.abs(X[None] - xc[:, None]) / np.maximum(wd[:, None], 1e-4); a = np.clip((1.3 - d) / .6, 0, 1) * (y < le)[:, None]; g = np.sqrt(np.clip(1 - np.minimum(d, 1) ** 2, 0, 1)); q = rs.uniform(.78, 1.12)
            on = a > .5; hgt[:, s0] = np.where(on, .35 + .3 * g + .1 * u[:, None], hgt[:, s0]); lig[:, s0] = np.where(on, (.68 + .3 * u[:, None]) * (.84 + .16 * g) * (.35 + .65 * q), lig[:, s0]); al[:, s0] = np.maximum(al[:, s0], a)
    lig[lig == 0] = .85; hgt[hgt == 0] = .4; return hgt, np.clip(lig, 0, 1.2), al
def furlen(p):  # how long the fur is, 1 = 3 cm
    h = tohead(p); q = shut(h); b = np.clip(-bare(p), 0, .05) / .05; s = .75 + .25 * smoothstep(0, 1, b); hd = p[:, 1] > H0[1] + .02
    ch = np.exp(-((np.abs(q[:, 0]) - .24) / .06) ** 2 - ((q[:, 1] - .12) / .08) ** 2); s = np.where(hd, s * (1 + .45 * ch + .35 * smoothstep(.42, .5, q[:, 1])), s * .82) ; fb, fh, fc, ft = K['fur']; up = smoothstep(.4, .47, h[:, 1]); return s * np.where(hd, fh * (1 - up) + fc * up, fb)
# ---------------------------------------------------------------- the parts
parts = []; AREA = 1.0
def put(V, N, T, bi, bw, kind, a=None): parts.append(dict(V=np.asarray(V, float), N=N, T=T, bi=bi, bw=bw, kind=kind, a=np.zeros((len(V), 3)) if a is None else np.asarray(a, float)))  # a: three numbers 0-1 for the shader (x, z and w of aKind)
def one(n, k): o = np.zeros((k, 4), int); o[:, 0] = IDX[n] if isinstance(n, str) else n; w = np.zeros((k, 4)); w[:, 0] = 1; return o, w
if __name__ == '__main__':
    pf = lambda q: par('field', q); FN.update(field=field, solid=lambda q: field(q, True), bare=bare, light=light, flow6=lambda q: flow(q[:, :3], q[:, 3:]).astype(F), furlen=furlen)
    V, Q = mesh(pf, *BOX, CELL); say('net', len(V)); V = snap(pf, V, 3); h = tohead(V); near = lambda c, r: smoothstep(1.0, .75, np.linalg.norm(V - c, axis=1) / r)
    care = np.full(len(V), .38); care = np.maximum(care, .9 * np.maximum(near(W('handL', (0, -.09, 0)), .115), near(W('handR', (0, -.09, 0)), .115))); care = np.maximum(care, .78 * np.maximum(near(W('footL', (0, -.02, .05)), .13), near(W('footR', (0, -.02, .05)), .13)))
    lp = lips(V); care = np.maximum(care, .93 * smoothstep(.1, .5, lp)); care = np.maximum(care, .8 * ((h[:, 2] > .04) & (h[:, 1] > -.12) & (h[:, 1] < EY + .122))); care = np.where((np.abs(h[:, 0]) < .11) & (h[:, 2] < .17) & (h[:, 1] < .06) & (h[:, 1] > -.1) & (h[:, 2] > .08), .25, care)
    V, T = thin(V, Q, TRIS, care); V = snap(pf, V, 2); N1, _, _ = grad(pf, V, .003); N2, _, _ = grad(pf, V, .009); q = smoothstep(.2, .7, lips(V))[:, None]; N = unit(N1 * q + N2 * (1 - q)); T = outward(V, T, N); bi, bw = weights(V); hh = tohead(V); q = smoothstep(.45, .49, hh[:, 1])[:, None] * (.55 if WHO not in (8, 5) else 0) * (1 if not B else K['lit']); N = unit(N * (1 - q) + np.array((0, .75, .35)) * q)
    ins = np.clip(np.minimum(-field(V, True) - (.004 + .006 * smoothstep(.12, .2, hh[:, 2])), .03 - np.abs(hole(hh))), -.05, .05); lea = smoothstep(H0[1] - .02, H0[1] - .06, V[:, 1]) + (np.abs(hh[:, 0]) > .42); lea = np.clip(lea, 0, 1); pal = np.zeros(len(V))
    for s in 'LR':
        for bn, ax_ in (('hand', 2), ('foot', 1)): m = np.linalg.norm(V - W(bn + s, (0, -.07 if bn == 'hand' else -.03, 0 if bn == 'hand' else .04)), axis=1) < .15; nl = (N @ G[bn + s][:3, :3])[:, ax_] * -1; pal[m] = smoothstep(.1, .7, nl[m])
    lea = lea * (.5 + .5 * pal); lea = np.where((np.abs(hh[:, 0]) < .2) & (hh[:, 2] > .05) & (hh[:, 1] > -.2), 0, lea); put(V, N, T, bi, bw, 0, np.stack([np.clip(lea, 0, 1), (ins + .05) * 10, lips(V)], -1)); say('body', len(V), len(T))
    def piece(f, lo, hi, cell, tris, bone, kind, extra=None):
        v, q = mesh(f, lo, hi, cell); v = snap(f, v, 3); v, t = thin(v, q, tris); v = snap(f, v, 2); n, _, _ = grad(f, v); t = outward(v, t, n); o, ww = one(bone, len(v)); put(toW(v), n, t, o, ww, kind, None if extra is None else extra(v)); print('piece', bone, kind, len(t))
    muz = lambda h: blend(P[MZ:MZ2], toW(h).astype(F))
    # the upper teeth, one smooth band; the tongue, seen in a big laugh only
    def teeth(h): x, y, z = h.T; l = line_y(x); s = np.abs(muz(h) + .0215) - .0065; return smax(smax(s, l - .027 + .0275 * (np.abs(x) / (.1 * MX / .122 if B else .1)) ** 4 - y, .007), smax(y - l - .016, smax(np.abs(x) - MW + .016, .1 - z, .01), .006), .006) if K['teeth'] != 'gap' else smax(smax(smax(s, l - .027 + .0275 * (np.abs(x) / (.1 * MX / .122 if B else .1)) ** 4 - y, .007), smax(y - l - .016, smax(np.abs(x) - MW + .016, .1 - z, .01), .006), .006), .0062 - np.abs(x - .004), .004)
    if B: teeth = teethb
    piece(teeth, (-max(.14, MW), .0, .08), (max(.14, MW), .16 if not B else .18, .34 if not B else .38), .0034, 420, 'head', 2, lambda v: np.stack([v[:, 0] * 0, v[:, 0] * 0, .9 + 0 * v[:, 0]], -1))
    cs, sn = math.cos(-TH), math.sin(-TH); opened = lambda c: JP + np.array((c[0], (c[1] - JP[1]) * cs + (c[2] - JP[2]) * sn, (c[2] - JP[2]) * cs - (c[1] - JP[1]) * sn)); tc = opened(np.array((0, line_y(np.zeros(1))[0] - .013, .178 * K['long']))); tm = rot('x', TH)
    piece(lambda h: smax(smin(egg(h, tc, (.066 * K['muz'], .026, .08 * K['long']), tm), egg(h, tc + tm.T @ np.array((0, .006, .03)), (.054 * K['muz'], .024, .05), tm), .02), -(np.hypot(h[:, 0], ((h - tc) @ tm.T)[:, 1] - .046) - .017), .012) if not B else smax(smax(smin(egg(h, tc, (.066 * K['muz'], .026, .08 * K['long']), tm), egg(h, tc + tm.T @ np.array((0, .006, .03)), (.054 * K['muz'], .024, .05), tm), .02), -(np.hypot(h[:, 0], ((h - tc) @ tm.T)[:, 1] - .046) - .017), .012), field(toW(h).astype(F), True) + .006, .004), tc - .12, tc + .12, .0045, 300, 'jaw', 3)
    piece(nose, NOSE - .065, NOSE + .065, .0028, 460, 'head', 4)
    if K['teeth'] == 'buck':  # two front teeth that show whatever the mouth does
        zb = np.linspace(.36, .16, 220); zf = zb[np.argmax(muz(np.stack([0 * zb, 0 * zb + .062, zb], -1)) < 0)]
        for d in (1, -1): piece(lambda h, d=d: (lambda q: np.linalg.norm(np.maximum(np.abs(q) - (.0072, .0135, .001), 0), axis=1) - .0056)((h - (.0132 * d, .0625, zf + .002)) @ (rot('x', -.3) @ rot('z', .05 * d)).T), (.0125 * d - .02, .03, zf - .02), (.0125 * d + .02, .095, zf + .02), .0022, 90, 'head', 2, lambda v: np.zeros((len(v), 3)))
    for f, c_0, r_0, cell, tris, col, pat, bone, kd_ in THINGS:
        piece(f, c_0 - r_0, c_0 + r_0, cell, tris, bone, kd_, lambda v: np.stack([np.full(len(v), (col * 16 + 8) / 255), 0 * v[:, 0], 0 * v[:, 0]], -1)); parts[-1]['pat'] = pat
    def ball(nu, nv, f):
        u = np.linspace(0, 2 * np.pi, nu + 1); v = np.linspace(f[0], f[1], nv + 1); a, b = np.meshgrid(u, v); p = np.stack([np.sin(b) * np.cos(a), np.sin(b) * np.sin(a), np.cos(b)], -1).reshape(-1, 3); t = []
        for j in range(nv):
            for i in range(nu): q = j * (nu + 1) + i; t += [[q, q + nu + 1, q + 1], [q + 1, q + nu + 1, q + nu + 2]]
        return p, np.array(t)
    meta = {'kit': 2, 'type': WHO, 'size': K['size'], 'tone': dict(zip(('skin', 'skinDeep'), TONES[K['tone']][:2])), **({'rest': {k.strip('_'): v for k, v in REST[WHO].items()}} if WHO in REST else {}), 'joints': [[n, J[n][0], [round(float(v) * K['size'], 5) for v in J[n][1]], J[n][2]] for n in NAMES], 'eye': {}, 'L': L * K['size'], 'ARM': ARM * K['size'], 'head': [round(float(v) * K['size'], 5) for v in H0], 'shut': TH, 'hand': K['hand'], 'foot': K['foot'], 'belly': 1.0, 'skull': 1.04, 'tall': .02, 'mouth': [MW, float(line_y(np.zeros(1))[0])]}
    if B: meta['tone'].update(muzzle=TONES[K['tone']][2], muz=[round(.155 * K['muz'], 4), round(.12 + K['muzy'], 4), .075], **LEA.get(K['tone'], {}))
    extra = []
    for s, d in (('L', 1), ('R', -1)):
        c, r, em = EYE[s]; meta['eye'][s] = [(c * K['size']).tolist(), (r * K['size']).tolist(), TILT * d]; n0 = len(NAMES) + len(extra); extra += ['ball' + s, 'up' + s, 'low' + s]  # joints in the unit space of the eye
        p, t = ball(26, 7, (0, np.pi * .62)); o, w = one(n0, len(p)); put(p.copy(), p.copy(), t, o, w, 1)
        # the socket behind the eye: a dark bowl just under the skin, so that nobody looks through a head from the side
        cols, rows = 18, 4; th = np.radians(np.arange(20, 130, 1.0)); ph = np.linspace(0, 2 * np.pi, cols + 1); on = lambda R_, a, b: ((R_[..., None] * np.stack([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)], -1)).reshape(-1, 3) * r) @ em + c + H0
        A_, B_ = np.meshgrid(th, ph); fv = field(on(A_ * 0 + 1.05, A_, B_).astype(F)).reshape(A_.shape); lip = []
        for f_ in fv: k = np.nonzero(f_ > 0)[0]; k = min(int(k.max()), len(th) - 2) if len(k) else 0; lip.append(th[k] + (th[k + 1] - th[k]) * min(1, max(0, f_[k]) / max(1e-6, f_[k] - f_[k + 1])))
        v_ = np.linspace(0, 1, rows + 1); A_ = np.array(lip)[:, None] + (math.radians(140) - np.array(lip)[:, None]) * v_ ** 1.6; V_ = on(1.047 + .06 * smoothstep(0, .3, v_)[None] * np.ones((cols + 1, 1)), A_, ph[:, None] * np.ones((1, rows + 1))); ce = c + H0
        t = np.array([x for i in range(cols) for j in range(rows) for z in [i * (rows + 1) + j] for x in ([z, z + rows + 1, z + 1], [z + 1, z + rows + 1, z + rows + 2])]); in_ = np.tile(np.arange(rows + 1) > 0, cols + 1); t = t[~(in_ & (field(V_.astype(F)) > -.0045))[t].any(1)]; nn = unit(ce - V_); fn = np.cross(V_[t[:, 1]] - V_[t[:, 0]], V_[t[:, 2]] - V_[t[:, 0]]); t = t if (fn * nn[t[:, 0]]).sum() > 0 else t[:, ::-1]; o, w = one('head', len(V_)); put(V_, nn, t, o, w, 9)
        for q, sg in ((1, 1), (2, -1)):  # lids: a cap over the pole ±y with a fat rounded rim; a: how near the rim, upper or lower, side
            cols, rows = 16, 5; pp = []; lo = []; ang = np.concatenate([np.linspace(0, .97, rows), [1.0, 1.022, 1.03, 1.022, .995]]); rad = np.concatenate([np.full(rows, 1.075), [1.085, 1.08, 1.056, 1.025, 1.0]])
            for a, rr in zip(ang, rad):
                for i in range(cols + 1): e = (i / cols - .5) * math.pi * 1.12; th_ = a * math.pi / 2; rr_ = rr - (rr - 1.0) * smoothstep(.85, 1.35, abs(e)) - .045 * smoothstep(.4, 0, a); pp.append((rr_ * math.sin(e) * math.sin(th_), sg * rr_ * math.cos(th_), rr_ * math.cos(e) * math.sin(th_))); lo.append((a / 1.2, sg * .5 + .5, abs(e) / 1.8))
            pp = np.array(pp); t = []; w1 = cols + 1
            for j in range(len(ang) - 1):
                for i in range(cols): z = j * w1 + i; t += ([[z, z + w1, z + 1], [z + 1, z + w1, z + w1 + 1]] if sg > 0 else [[z, z + 1, z + w1], [z + 1, z + w1 + 1, z + w1]])
            t = np.array(t); nn = np.zeros_like(pp); fnn = np.cross(pp[t[:, 1]] - pp[t[:, 0]], pp[t[:, 2]] - pp[t[:, 0]]); [np.add.at(nn, t[:, i], fnn) for i in range(3)]; k = (rows - 2) * w1; nn[:k] = pp[:k]; nn = unit(nn); o, w = one(n0 + q, len(pp)); put(pp, nn, t, o, w, 5, lo)
    meta['extra'] = extra
    # tail: a long even tube that rolls up at its end
    nr, nc = 46, 10; S1, S2, PW, TURN, TR = K['tail']; s_ = np.concatenate([np.linspace(0, S1, 20), S1 + np.linspace(0, S2, nr - 18)[1:]]); th = np.where(s_ > S1, (np.maximum(0, s_ - S1) / S2) ** PW * 2 * math.pi * TURN, 0); th = th + (0 if not B else bendb(s_ / s_[-1])) + (0 if WHO != 7 else .66 * smoothstep(.15, .275, s_) - 1.25 * smoothstep(.29, .415, s_) + 1.05 * smoothstep(.45, .575, s_)); cy, cz = [0.], [0.]
    for i in range(1, nr + 1): m_ = (th[i] + th[i - 1]) / 2; e = s_[i] - s_[i - 1]; cy.append(cy[-1] + e * math.sin(m_)); cz.append(cz[-1] - e * math.cos(m_))
    cy, cz = np.array(cy), np.array(cz); u_ = s_ / s_[-1]; ra = TR * (1 - .12 * u_) + .004 * np.exp(-((s_ - s_[-1] + .05) / .05) ** 2); ra = ra + (.03 * np.sin(math.pi * np.clip(u_ * 1.05 - .05, 0, 1)) ** .8 if WHO == 5 else .03 * np.exp(-((s_ - s_[-1] + .06) / .045) ** 2) if WHO == 8 else 0 if not B else thickb(u_)); ra[-3:] *= (.9, .62, .02); a = np.linspace(0, 2 * np.pi, nc + 1); v = np.zeros((nr + 1, nc + 1, 3)); n = np.zeros_like(v); tf = np.zeros_like(v); up = np.stack([0 * th, np.cos(th), np.sin(th)], -1); cx = .034 * (np.maximum(0, s_ - S1) / S2) ** 2 * (TURN > .5) + (0 if not B else sideb(u_))
    for k in range(nc + 1): n[:, k] = up * math.sin(a[k]) + np.array((1., 0, 0)) * math.cos(a[k]); v[:, k] = np.stack([cx, cy, cz], -1) + n[:, k] * ra[:, None]; tf[:, k] = np.stack([0 * th, np.sin(th), -np.cos(th)], -1)
    sl = np.gradient(ra, s_)[:, None, None]; n = unit(n - tf * sl); v, n, tf = [x.reshape(-1, 3) for x in (v, n, tf)]; t = []
    for i in range(nr):
        for k in range(nc): q = i * (nc + 1) + k; t += [[q, q + 1, q + nc + 1], [q + 1, q + nc + 2, q + nc + 1]]
    t = outward(v, np.array(t), n); x = np.repeat(s_, nc + 1) / TS; cu = [np.ones(len(v))] + [smoothstep(i - .55, i + .55, x) for i in (1, 2, 3)] + [np.zeros(len(v))]; o = np.tile([IDX[q] for q in ('tail', 'tail2', 'tail3', 'tail4')], (len(v), 1)); w = np.stack([cu[i] - cu[i + 1] for i in range(4)], -1); put(v + G['tail'][:3, 3], n, t, o, w, 0, np.tile([0., 0, 0], (len(v), 1))); parts[-1]['tail'] = tf
    say('parts')
    # ---------------------------------------------------------------- one sheet for all that is painted; a strip at its foot keeps the tufts
    import xatlas; from scipy import ndimage; from scipy.spatial import cKDTree; from PIL import Image
    BAND = PIX // 9; drawn = [q for q in parts if q['kind'] not in (1, 5, 9)]; off = 0; vs, ts = [], []
    for q in drawn: vs.append(q['V']); ts.append(q['T'] + off); q['off'] = off; off += len(q['V'])
    AV, AT = np.concatenate(vs), np.concatenate(ts); AN = np.concatenate([q['N'] for q in drawn]); own = np.concatenate([np.full(len(q['V']), i) for i, q in enumerate(drawn)]); at = xatlas.Atlas(); at.add_mesh(AV.astype(F), AT.astype(np.uint32), AN.astype(F)); co = xatlas.ChartOptions(); co.max_iterations = 4; co.max_cost = 16.0; co.normal_deviation_weight = .6; co.roundness_weight = .002; co.straightness_weight = 1.0; co.normal_seam_weight = 0.0; po = xatlas.PackOptions(); po.resolution = PIX; po.padding = 3; po.bilinear = True; po.rotate_charts = True; po.bruteForce = False
    at.generate(co, po); vm, AT, uv = at[0]; vm = vm.astype(int); AT = AT.astype(int); say('sheet', at.width, at.height, 'pages', at.atlas_count, 'charts', at.chart_count, 'verts', len(AV), '->', len(vm)); AV, AN, own = AV[vm], AN[vm], own[vm]; SZ = np.array([at.width, at.height], float)
    PX = uv * SZ * min(PIX / SZ[0], (PIX - BAND - 4) / SZ[1]); tex = np.full((PIX, PIX), -1, np.int32); BC = np.zeros((PIX, PIX, 3), F); TA = PX[AT]; x0 = np.floor(TA.min(1) - 1).astype(int); x1 = np.ceil(TA.max(1) + 1).astype(int); best = np.full((PIX, PIX), -9., F)
    for i in range(len(AT)):
        a, b, c = TA[i]; ax, ay = max(0, x0[i, 0]), max(0, x0[i, 1]); bx, by = min(PIX, x1[i, 0]), min(PIX - BAND, x1[i, 1]); de = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(de) < 1e-9 or bx <= ax or by <= ay: continue
        gx, gy = np.meshgrid(np.arange(ax, bx) + .5, np.arange(ay, by) + .5); l0 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / de; l1 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / de; l2 = 1 - l0 - l1; sz = math.sqrt(abs(de)); m = np.minimum(np.minimum(l0, l1), l2) * sz; s = (slice(ay, by), slice(ax, bx)); g = (m > -1.2) & (m > best[s]); best[s][g] = m[g]; tex[s][g] = i; BC[s][g] = np.stack([l0, l1, l2], -1)[g]
    yy, xx = np.nonzero(tex >= 0); ti = tex[yy, xx]; bc = BC[yy, xx].astype(float); p = (AV[AT[ti]] * bc[..., None]).sum(1); n = unit((AN[AT[ti]] * bc[..., None]).sum(1)); who = own[AT[ti, 0]]; kd = np.array([q['kind'] for q in drawn])[who]; tl = np.array(['tail' in q for q in drawn])[who]; AREA = float(np.linalg.norm(np.cross(AV[AT[:, 1]] - AV[AT[:, 0]], AV[AT[:, 2]] - AV[AT[:, 0]]), axis=1)[own[AT[:, 0]] == 0].sum() / 2); say('dots', len(p), 'area', round(AREA, 3))
    bod = (kd == 0) & ~tl; ib = np.nonzero(bod)[0]
    # the slow questions are asked at every fourth dot, the dots between take what their neighbours heard
    bq = np.nonzero(bod & (yy % 2 == 0) & (xx % 2 == 0))[0]; pq, nq = p[bq].copy(), n[bq]; dq = np.zeros(len(bq))
    for _ in range(2): d = np.clip(pf(pq), -.003, .003); pq -= nq * d[:, None]; dq += d
    hop, hj = cKDTree(np.hstack([p[bq], nq * .02])).query(np.hstack([p[ib], n[ib] * .02]), k=4, workers=2); hop = 1 / (hop ** 2 + 1e-9); hop /= hop.sum(1, keepdims=True); near_ = lambda v: (v[hj] * (hop if v.ndim == 1 else hop[..., None])).sum(1); p[ib] -= n[ib] * near_(dq)[:, None]
    oth = np.nonzero(~bod)[0]; ao = np.zeros(len(p)); aq = np.zeros(len(bq)); s = 0  # how buried
    for i, r in enumerate((.006, .014, .03, .06, .11)): k = (.4, .8, 1, .9, .7)[i]; v = np.clip(pf(np.concatenate([pq + nq * r, p[oth] + n[oth] * r])) / r, 0, 1); aq += k * v[:len(bq)]; ao[oth] += k * v[len(bq):]; s += k
    ao[ib] = near_(aq); dk = np.zeros(len(p))
    if B: dk[ib] = near_(darkb(pq, shut(tohead(pq))))
    ao /= s; ao[tl] = .9; say('buried')
    for i, q in enumerate(drawn):
        if q.get('pat'): g = who == i; ao[g] = np.clip(ao[g] ** .6 * q['pat'](p[g] - H0), 0, 1.25)
    sk = np.full(len(p), .05); sk[tl] = -.05; skq = par('bare', pq); sk[ib] = near_(skq); li = np.full(len(p), -.05); li[ib] = near_(par('light', pq)); fl = np.zeros((len(p), 3)); fl[ib] = near_(par('flow6', np.concatenate([pq, nq], 1))); tq = [q for q in parts if 'tail' in q][0]; _, j = cKDTree(tq['V']).query(p[tl]); fl[tl] = tq['tail'][j]; fl -= n * (fl * n).sum(1, keepdims=True); fl = unit(fl)
    i = np.nonzero((bod | tl) & (sk < .016))[0]; size = np.ones(len(p)); size[ib] = near_(par('furlen', pq)); size[tl] = .7 * K['fur'][3]; hgt = np.full(len(p), .5); lg = np.ones(len(p)); hgt[i], lg[i] = groom(p[i], n[i], fl[i], np.minimum(size[i], 1.4), 7); dn = np.nonzero(bod & (sk >= .016) & (p[:, 1] > H0[1] - .02))[0]; hd_, ld_ = groom(p[dn], n[dn], fl[dn], np.full(len(dn), .45), 8); say('groomed')
    fur = np.zeros(len(p), bool); fur[i] = True; jag = sk + np.where(fur, .014 * (.55 - hgt), 0); isf = jag < 0; li[tl] = li[tl] if not B else ringb(np.array(s_)[np.clip(j // (nc + 1), 0, nr)] / s_[-1]); lj = li + .016 * (hgt - .45); ao = ao if not B else np.where(isf & bod & (lj > .012), np.maximum(ao, .6), ao)  # tufts of fur reach over the edge of the mask
    coat = np.where(isf, .5 * np.clip(.5 - lj / .03, 0, 1), 1)
    back = smoothstep(.1, -.8, n[:, 2]) * smoothstep(-.6, .4, n[:, 1] + .35); ao = np.where((kd == 0) & ~isf & (p[:, 1] > H0[1] - .02) & (sk < .05), np.maximum(ao, .62), ao); sh = np.where(isf, ao * (.5 + .56 * lg) * (1 - .16 * back), ao * (1 - .3 * np.exp(-np.maximum(jag, 0) / .005) * (kd == 0) * (jag < .03)))
    sh[dn] *= .97 + .24 * (ld_ - .6); sh = sh * (1 - .82 * smoothstep(.25, .75, dk + .25 * (hgt - .5) * isf)); ao = np.where(isf, ao * (1 - .8 * dk), ao); tilt = np.where(isf & fur, .5 + .34 * (hgt - .45), .5); img = {}; iy, ix = ndimage.distance_transform_edt(tex < 0, return_distances=False, return_indices=True); S3 = strip(PIX, BAND - 2)
    for nm, v, c in (('height', tilt, S3[0]), ('shade', np.clip(sh * .8, 0, 1), np.clip(S3[1] * .8, 0, 1)), ('coat', coat, S3[2])): im = np.zeros((PIX, PIX), F); im[yy, xx] = v; im = im[iy, ix]; im[PIX - BAND:] = np.concatenate([c[:1], c, c[-1:]]); img[nm] = im
    pics = []
    for nm, q in (('height', 74), ('shade', 78), ('coat', 72)):
        b = io.BytesIO(); Image.fromarray(np.round(np.clip(img[nm], 0, 1) * 255).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6); pics.append((nm, b.getvalue())); print(nm, len(b.getvalue()))
        if len(sys.argv) > 6: Image.fromarray(np.round(np.clip(img[nm], 0, 1) * 255).astype(np.uint8)).save(f'{sys.argv[6]}-{nm}.png')
    # ---------------------------------------------------------------- small tufts that stand on the fur: they break the outline and lie over each other
    CARDS = K['cards']; rs = np.random.RandomState(5); up_ = p[:, 1] > H0[1] + .02; cand = np.nonzero(isf & fur & (sk < -.003) & (ao > .3) & (tohead(p)[:, 1] < (.565 if WHO == 0 else 9 if not B else K['tip'])))[0]; cov = np.min(np.stack([f(tohead(p[cand] + n[cand] * .012 + fl[cand] * k_).astype(float)) for f, *_ in THINGS for k_ in ((0,) if _[4] < 3 else (0, .02, .04)) if _[4] < 4] or [np.ones(len(cand))]), 0); cand = cand[cov > .006]; dens = np.where(tl, .8, 1.0) * np.where(up_, 1.7, 1); cand = cand[rs.uniform(0, 1.7, len(cand)) < dens[cand]]; c = []; tree = cKDTree(p[cand]); left = np.ones(len(cand), bool); gap = math.sqrt(AREA / CARDS) * .72
    for j in rs.permutation(len(cand)):  # no two at the same place
        if not left[j]: continue
        c.append(cand[j]); left[tree.query_ball_point(p[cand[j]], gap / math.sqrt(dens[cand[j]]))] = False
        if len(c) >= CARDS: break
    rim = np.nonzero(isf & fur & (sk > -.012) & (sk < -.004) & (np.abs(p[:, 0]) < np.where(up_, .23, 9)))[0]; e_ = []; tree = cKDTree(p[rim]); left = np.ones(len(rim), bool)
    for j in rs.permutation(len(rim)):  # a fringe that falls over the edge of the mask, and over wrists and ankles
        if left[j]: e_.append(rim[j]); left[tree.query_ball_point(p[rim[j]], .0075)] = False
    c, e_ = np.array(c), np.array(e_); gr = unit(np.stack([bare(p[e_] + np.eye(3)[k] * .003) - bare(p[e_] - np.eye(3)[k] * .003) for k in range(3)], -1)); gr = unit(gr - n[e_] * (gr * n[e_]).sum(1, keepdims=True)); sd_ = np.cross(n[e_], gr); mk = ((p[e_, 1] > H0[1] - .1) & (np.abs(p[e_, 0]) < .25) & (p[e_, 2] > -.02))[:, None]; fl[e_] = unit(np.where(mk, gr + sd_ * np.sign((sd_ * fl[e_]).sum(1, keepdims=True)) * .8, fl[e_])); fringe = np.concatenate([np.zeros(len(c), bool), np.ones(len(e_), bool)]); c = np.concatenate([c, e_])
    tu = tohead(p[c]); tu = (tu[:, 1] > .45) & (np.abs(tu[:, 0]) < .2) & (WHO not in (8, 5)); m = len(c); ch_ = smoothstep(.2, .12, tohead(p[c])[:, 1]) * (np.abs(p[c][:, 0]) > .1) * (p[c][:, 1] > H0[1] - .02); ch_ = np.maximum(ch_, (tohead(p[c])[:, 1] < .06) & (np.abs(p[c][:, 0]) < .2) & (p[c][:, 1] > H0[1] - .1)); le = np.where(fringe, .024 + .013 * ch_, .037 * size[c]) * rs.uniform(.78, 1.25, m); le = np.where(tl[c] & (WHO == 8) & (np.linalg.norm(p[c] - v[-1], axis=1) < .1), .062, le) if WHO == 8 else le; wd = np.minimum(le * np.where(fringe, .75, rs.uniform(.5, .64, m)), .034); le[tu] *= 1.15; wd[tu] *= .8
    a = rs.normal(0, .2, m); s = np.cross(n[c], fl[c]); f_ = unit(fl[c] * np.cos(a)[:, None] + s * np.sin(a)[:, None]); li_ = np.radians(np.where(fringe, rs.uniform(4, 11, m), np.where(tu, rs.uniform(3, 9, m), rs.uniform(8, 21, m)))); ci, cw = weights(p[c]); wb = np.nonzero(tl[c])[0]; _, j = cKDTree(tq['V']).query(p[c][wb]); ci[wb], cw[wb] = tq['bi'][j], tq['bw'][j]; order = rs.permutation(m)  # any part of the list is spread evenly: a small device takes fewer
    nc_ = np.where(tu[:, None], unit(n[c] * .45 + np.array((0, .75, .35))), n[c]); b8 = lambda x: np.round(np.clip(x, 0, 1) * 255); cw = np.round(cw * 255).astype(int); cw[np.arange(m), cw.argmax(1)] += 255 - cw.sum(1)
    tufts = [np.round(p[c] * K['size'] * 20000).astype('<i2')[order], np.round(np.concatenate([nc_, f_], 1) * 127).astype('i1')[order], np.concatenate([np.stack([b8(le * K['size'] / .1), b8(wd * K['size'] / .06), b8(li_), rs.randint(0, 8, m), b8(ao[c]), b8(.5 + li[c] / .03), b8(rs.uniform(0, 1, m))], -1), ci, cw], 1).astype('u1')[order]]; say('tufts', m, 'of them fringe', len(e_))
    # ---------------------------------------------------------------- write
    cat = lambda k: np.concatenate([q[k] for q in drawn])[vm]; pos, nor, bi, bw, A3 = cat('V'), cat('N'), cat('bi'), cat('bw'), cat('a'); tri = AT; kind = np.concatenate([np.full(len(q['V']), q['kind']) for q in drawn])[vm]; UV = PX / PIX
    more = [(q['V'], q['N'], q['T'], q['bi'], q['bw'], q['a'], q['kind'], np.zeros((len(q['V']), 2))) for q in parts if q['kind'] in (1, 5, 9)]
    for v, n_, t, b1, b2, a3, k, u in more: tri = np.concatenate([tri, t + len(pos)]); pos = np.concatenate([pos, v]); nor = np.concatenate([nor, n_]); bi = np.concatenate([bi, b1]); bw = np.concatenate([bw, b2]); A3 = np.concatenate([A3, a3]); kind = np.concatenate([kind, np.full(len(v), k)]); UV = np.concatenate([UV, u])
    n_ = len(pos); t = len(tri); w8 = np.round(bw * 255).astype(int); w8[np.arange(n_), w8.argmax(1)] += 255 - w8.sum(1); A3 = np.round(np.clip(A3, 0, 1) * 255)
    pack = [('position', np.round(pos * np.where((kind == 1) | (kind == 5), 1, K['size'])[:, None] * 20000).astype('<i2')), ('uv', np.round(np.clip(UV, 0, 1) * 65535).astype('<u2')), ('index', tri.astype('<u2')), ('normal', np.round(unit(nor) * 127).astype('i1')), ('a', np.stack([A3[:, 0], kind, A3[:, 1], A3[:, 2]], -1).astype('u1')), ('joint', bi.astype('u1')), ('weight', w8.astype('u1'))]
    meta.update(n=n_, t=t, parts=[q[0] for q in pack], pics=[[nm, len(b)] for nm, b in pics], tufts=m, band=[(PIX - BAND + 1.5) / PIX, (PIX - 1.5) / PIX]); h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
    with open(OUT, 'wb') as f:
        f.write(struct.pack('<I', len(h)) + h)
        for x in [q[1].tobytes() for q in pack] + [b for _, b in pics] + [x.tobytes() for x in tufts]: f.write(x + b'\0' * (-len(x) % 4))
        size = f.tell()
    say('verts', n_, 'tris', t, 'bones', len(NAMES) + len(extra), 'bytes', size)
