"""assets/models/cat.glb: the big sleepy cat, the comic centrepiece of the ravine.   /tmp/bl/bin/python tools/blender/cat_make.py [size of the picture] [out.glb] [poses,with,commas]
Three sculptures of one animal (sleep, stir, awake) from one set of bones: its back half is the same in all three. One picture for all. The tail is its own object, root at its origin, morphs `curl` and `lift`.
It lies along z, head end towards +z, face towards -x and a little towards +z, origin on the floor under its middle."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props_sculpt import *
N = int(sys.argv[1]) if len(sys.argv) > 1 else 2048; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[2] if len(sys.argv) > 2 else HERE + '/../../assets/models/cat.glb'; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else ['sleep', 'stir', 'awake']
T0 = time.time(); log = lambda *a: print('%5.1f' % (time.time() - T0), *a, flush=True); bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------- bones. spine rows: x y z radius
REAR = [(.10, .43, -1.50, .30), (.14, .52, -1.18, .47), (.20, .52, -.70, .49), (.22, .52, -.15, .52)]
PAWS_DOWN = [ # right (inner, away from the camera), left (near the camera): shoulder, elbow, wrist, paw, way it points
    dict(s=(-.28, .55, .62, .30), e=(-.40, .26, .62, .20), w=(-1.00, .15, .74, .135), p=(-1.22, .125, .78), d=(-1, 0, .05)),
    dict(s=(.12, .52, 1.12, .30), e=(.00, .24, 1.46, .20), w=(-.86, .15, 1.52, .135), p=(-1.10, .125, 1.50), d=(-1, 0, -.12))]
POSES = {
    'sleep': dict(spine=REAR + [(.10, .50, .42, .52), (-.12, .50, .84, .46), (-.42, .54, 1.03, .39)], head=(-.74, .60, 1.13), look=(-1, -.10, .36), roll=.10, arms=PAWS_DOWN,
        jaw=0, heavy=.8, brow=[(.015, -.045), (.015, -.045)], eye=[None, None], ear=[(.55, -.25), (.55, -.25)], fang=1),
    'stir': dict(spine=REAR + [(.10, .53, .42, .52), (-.09, .64, .82, .46), (-.32, .86, 1.00, .38)], head=(-.60, 1.09, 1.12), look=(-1, -.06, .52), roll=-.20, arms=PAWS_DOWN,
        jaw=0, brow=[(-.055, -.05), (.035, .075)], eye=[None, (.12, .42, .22)], ear=[(.8, -.6), (.12, .3)], fang=1),
    'awake': dict(spine=REAR + [(.12, .70, .36, .53), (.02, 1.02, .66, .48), (-.10, 1.40, .80, .38)], head=(-.36, 1.80, .92), look=(-1, -.02, .50), roll=-.05, arms=[
        dict(s=(-.26, .95, .60, .31), e=(-.42, .52, .52, .20), w=(-.62, .24, .72, .145), p=(-.76, .125, .80), d=(-1, 0, .2)), dict(s=(.20, .92, .88, .31), e=(.16, .50, 1.08, .20), w=(-.08, .24, 1.30, .145), p=(-.22, .125, 1.40), d=(-1, 0, .55))],
        jaw=.50, brow=[(-.075, .085), (-.075, .085)], eye=[(.38, .62, .50), (.38, .62, .50)], ear=[(.72, -.55), (.72, -.55)], fang=1, claws=1)}
HIND = [dict(s=(-.24, .60, -1.02, .40), e=(-.56, .50, -.44, .27), w=(-.74, .20, -.98, .14), p=(-1.06, .125, -.52), d=(-.75, 0, .7)), dict(s=(-.10, .40, -1.30, .30), e=(-.40, .24, -1.38, .20), w=(-.86, .15, -1.36, .135), p=(-1.10, .125, -1.32), d=(-1, 0, .1))]

def paw_d(p, c, d, claws):
    M = frame(d); q = local(p, c, M); o = smin(ell(q, (0, .01, -.02), (.165, .125, .20)), ell(q, (0, -.03, .03), (.175, .085, .16)), .04)
    for x, z in ((-.122, .10), (-.044, .15), (.044, .15), (.122, .10)): o = smin(o, ell(q, (x, -.035, z), (.052, .078, .092)), .014)
    return smax(o, -.112 - q[:, 1], .02)
def claws_d(p, c, d): q = local(p, c, frame(d)); return np.min([cone(q, V(x, -.03, z + .06), V(x * 1.1, -.095, z + .165), .021, .004) for x, z in ((-.122, .10), (-.044, .15), (.044, .15), (.122, .10))], 0)
def limb_d(p, L, claws=0):
    s, e, w = (np.array(L[k], F) for k in 'sew'); c = V(*L['p']); far = ball(p, (s[:3] + e[:3] + w[:3] + c) / 4, .95); k = far < .25; o = far.copy()
    if k.any(): q = p[k]; d = smin(cone(q, s[:3], e[:3], s[3], e[3]), cone(q, e[:3], w[:3], e[3] * .97, w[3]), .10); d = smin(d, cone(q, w[:3], c + V(0, .01, 0), w[3], .125), .06); o[k] = smin(d, paw_d(q, c, L['d'], claws), .045)
    return o

# ---------- the head, in its own space: x its left (towards the camera: +), y up, z out of the nose
EYE = V(.178, .150, .300); ER = .118
def jawed(q, a): # places on the lower jaw, turned back shut
    if not a: return q
    return (q - V(0, -.10, -.08)) @ rot((1, 0, 0), a) + V(0, -.10, -.08)
def head_parts(q, P):
    ax = np.abs(q[:, 0]); m = np.stack([ax, q[:, 1], q[:, 2]], 1); side = q[:, 0] > 0; a = P['jaw']; up = ell(q, (0, .13, -.10), (.40, .34, .40))
    up = smin(up, ell(m, (.26, -.06, .02), (.21, .25, .25)), .10); up = smin(up, cone(q, V(0, .15, .16), V(0, .075, .47), .185, .135), .10); up = smin(up, ell(m, (.21, .03, .27), (.12, .08, .10)), .08)
    for i, x in enumerate((-1, 1)):
        bi, bo = P['brow'][i]; pi, po = V(x * .055, .275 + bi, .375), V(x * .335, .315 + bo, .185); mid = (pi + po) / 2 + V(x * .01, .012, .055); b = P.get('heavy', 1); L = curve([(*pi, .072 * b), (*mid, .088 * b), (*po, .052 * b)], 4); up = smin(up, tube(q, L), .045)
    for i, (y, z, l, s) in enumerate(((-.02, -.12, .20, .075), (-.15, -.06, .21, .08), (-.27, .03, .17, .075))): up = smin(up, cone(m, V(.36, y, z), V(.36 + l * .8, y - .10 - .03 * i, z - l * .55), s, .010), .06)
    pads = smin(ell(m, (.112, -.045, .470), (.150, .125, .145)), ell(q, (0, .03, .47), (.11, .08, .10)), .025); up = smin(up, pads, .035)
    j = jawed(q, a); jm = np.stack([np.abs(j[:, 0]), j[:, 1], j[:, 2]], 1); jaw = smin(ell(j, (0, -.225, .12), (.345, .175, .34)), ell(j, (0, -.225, .425), (.215, .110, .160)), .08); jaw = smin(jaw, ell(jm, (.22, -.20, .02), (.17, .20, .22)), .1)
    nose = smin(ell(m, (.045, .118, .592), (.062, .044, .050)), ell(q, (0, .075, .598), (.045, .055, .040)), .03); return up, jaw, nose, j, m
def cavity(q, a): return ell(q, (0, -.185 - .08 * a, .36), (.205, .06 + .20 * a, .34), rot((1, 0, 0), a * .5)) if a else None
def teeth(q, j, P):
    m = np.abs(q[:, 0]); a = P['jaw']; Q = np.stack([m, q[:, 1], q[:, 2]], 1); J = np.stack([np.abs(j[:, 0]), j[:, 1], j[:, 2]], 1); o = np.full(len(q), 9., F)
    if a:
        o = cone(Q, V(.128, -.10, .520), V(.120, -.290, .535), .040, .006); o = np.minimum(o, cone(J, V(.110, -.200, .500), V(.118, -.035, .520), .036, .006))
        for x in (.022, .066): o = np.minimum(o, np.minimum(ell(Q, (x, -.150, .555), (.021, .036, .018)), ell(J, (x * .9, -.130, .535), (.019, .032, .018))))
    elif P['fang']: o = cone(q, V(.105, -.20, .555), V(.128, -.035, .628), .032, .006)
    return o
def tongue(j): return ell(j, (0, -.165, .33), (.115, .040, .22))
def ear_frame(x, e): # e: how far back and out it is turned
    n = unit(V(x * (.35 + e[0] * .75), .10 - e[0] * .25, .95 - e[0] * .75)); u = unit(V(x * (.45 + e[0] * .55), .9 + e[1] * .9, -.10 - e[0] * .55)); u = unit(u - n * (u @ n)); return np.stack([np.cross(u, n), u, n], 1).astype(F)
def ears(q, P):
    o = np.full(len(q), 9., F); inn = o.copy()
    for i, x in enumerate((-1, 1)):
        M = ear_frame(x, P['ear'][i]); b = V(x * .315, .325, -.10); l = local(q, b, M); d = ell(l, (0, .075, 0), (.178, .195, .085)); hol = ell(l, (0, .095, .080), (.128, .148, .092)); o = np.minimum(o, smax(d, -hol, .025)); inn = np.minimum(inn, hol)
    return o, inn
def lids(q, P, d):
    for i, x in enumerate((-1, 1)):
        e = P['eye'][i]; c = EYE * V(x, 1, 1); s = (q - c); r = ln(s)
        if e is None: d = smin(d, r - ER * 1.02, .03); y = s[:, 1] / ER + .30 - .32 * (s[:, 0] / ER) ** 2; d = d + .010 * np.exp(-(y / .085) ** 2) * (1 - step(ER * 1.05, ER * 1.35, r)); continue
        up, lo, tilt = e; d = smax(d, ER * 1.0 - r, .012); t = s[:, 0] * x / ER; u = s[:, 1] / ER - (up + t * tilt - .22 * t * t); w = -s[:, 1] / ER - (lo - .20 * t * t); lid = r - ER * 1.155; d = smin(d, smax(lid, np.minimum(-u, -w) * ER, .010), .012)
    return d
def head_full(q, P):
    up, jaw, nose, j, m = head_parts(q, P); a = P['jaw']; er, inn = ears(q, P); up = smin(up, er, .045); up = lids(q, P, up); d = smin(up, jaw, .028 if not a else .05)
    if a: d = smax(d, -cavity(q, a), .02); d = np.minimum(d, tongue(j))
    return np.minimum(smin(d, nose, .012), teeth(q, j, P)), up, jaw, nose, j, m, inn
def head_d(q, P): return head_full(q, P)[0]

# ---------- the whole animal
class Cat:
    def __init__(s, name):
        P = s.P = POSES[name]; s.name = name; s.line = curve(P['spine'], 3); s.H = V(*P['head']); s.M = frame(P['look'], (0, 1, 0), P['roll']); s.limbs = P['arms'] + HIND
    def torso(s, p):
        d = tube(p, s.line); sh = s.P['spine']; a, b = np.array(sh[4], F), np.array(sh[5], F); d = smin(d, ell(p, (.26, .40, -.30), (.36, .36, .62)), .15); d = smin(d, ell(p, (.34, .44, -1.02), (.32, .38, .44)), .12)
        for x in (-1, 1): d = smin(d, ell(p, b[:3] + V(.24 * x + .05, .25, -.26), (.13, .20, .22)), .14)
        return d
    def f(s, p, parts=False):
        d = s.torso(p); far = ball(p, s.H, 1.0); k = far < .22; hd = far.copy()
        if k.any(): hd[k] = head_d(local(p[k], s.H, s.M), s.P)
        back = local(p, s.H, s.M)[:, 2]; d = smin(d, hd, .015 + .13 * (1 - step(-.20, .12, back))); L = [limb_d(p, l) for l in s.limbs]
        for l, o in zip(s.limbs, L): a = np.array(l['s'], F); d = smin(d, o, .012 + .13 * (1 - step(a[3] * .9, a[3] * 2.0, ln(p - a[:3]))))
        if s.P.get('claws'):
            for l in s.limbs[:2]: d = np.minimum(d, claws_d(p, V(*l['p']), l['d']))
        d = smax(d, .004 - p[:, 1], .02); return (d, hd, L) if parts else d
    # --- colours
    def seeds(s, V0, keep):
        """places of the rosettes, spread evenly over the skin. keep: those of an earlier pose that still lie on it"""
        got = [k for k in keep if k[2] < .15 and abs(s.f(k[None, :3].astype(F))[0]) < .012]; idx = np.random.default_rng(3).permutation(len(V0))[:9000]; C = V0[idx]; R, kind = s.size(C); G = np.array([(*g[:3], g[3], g[4]) for g in got], F).reshape(-1, 5); G = [tuple(g) for g in G]
        A = np.zeros((2000, 5), F); n = len(G); A[:n] = np.array(G, F).reshape(-1, 5)
        for c, r, k in zip(C, R, kind):
            if r <= 0: continue
            if n and (np.linalg.norm(A[:n, :3] - c, axis=1) < (A[:n, 3] + r) * .5 * 1.92).any(): continue
            A[n] = (*c, r, k); n += 1
        return A[:n]
    def size(s, p):
        """how big a rosette is here (0: none), and which kind: 0 ring, 1 plain spot"""
        q = local(p, s.H, s.M); hd = np.zeros(len(p), F) + 9; k = ln(q) < 1.0; hd[k] = head_d(q[k], s.P); L = np.stack([limb_d(p, l) for l in s.limbs], 1); on = L.min(1) < s.torso(p) - .02; near = np.min([ln(p - V(*l['p'])) for l in s.limbs], 0); r = np.full(len(p), .165, F); kind = np.zeros(len(p), F); r[on] = .118
        low = on & (near < .75); r[low] = .080; kind[low] = 1; low = near < .30; r[low] = .055; kind[low] = 1; h = (hd < .02) & (q[:, 2] > -.28); r[h] = .062; kind[h] = 1; face = h & (q[:, 2] > .10) & (q[:, 1] < .30); r[face] = 0; r[h & (np.abs(q[:, 0]) > .30)] = .055; r[h & (q[:, 1] < -.10)] = 0; r[p[:, 1] < .10] = 0
        neck = ~h & (ln(q) < .85); r[neck] = np.minimum(r[neck], .105); return r, kind
    def fur_dir(s, p):
        best = np.full(len(p), 9., F); D = np.zeros_like(p); L = s.line
        for a, b in [(L[i + 1], L[i]) for i in range(0, len(L) - 1, 2)] + [(np.array(u, F), np.array(v, F)) for l in s.limbs for u, v in ((l['s'], l['e']), (l['e'], l['w']), (l['w'], (*l['p'], .12)))]: d = cone(p, a[:3], b[:3], a[3], b[3]); k = d < best; best = np.where(k, d, best); D = np.where(k[:, None], unit(b[:3] - a[:3]), D)
        q = local(p, s.H, s.M); w = 1 - step(.55, .8, ln(q)); hd = unit(q * V(1, 1, .4) + V(0, .05, -.45)) @ s.M.T; return unit(D * (1 - w[:, None]) + hd * w[:, None])
    def col(s, p, n): return tuple(np.concatenate(x) for x in zip(*[s._col(p[i:i + 60000], n[i:i + 60000]) for i in range(0, len(p), 60000)]))
    def _col(s, p, n):
        P = s.P; q = local(p, s.H, s.M); gold, deep, cream, dark = hexc(0xc49144), hexc(0x96622b), hexc(0xecd9b0), hexc(0x24140c)
        # the coat, darker along the back, pale underneath
        c = mix(gold, deep, .55 * step(.35, 1, n[:, 1]) * step(.5, 1.0, p[:, 1]) + .25 * fbm(p, 2.2, 5)); under = step(.15, .75, -n[:, 1] + .25 * (fbm(p, 5, 6) - .5)); c = mix(c, cream, under * .8)
        pawn = np.min([ln(p - V(*l['p'])) for l in s.limbs], 0); c = mix(c, cream, .45 * (1 - step(.15, .34, pawn)))
        ho = 1 - step(.72, .84, ln(q * V(1, 1, .9))); H, up, jaw, nose, j, m, inn = head_full(q, P); hon = np.where((H < .03), ho, 0); mx, y, z = m[:, 0], q[:, 1], q[:, 2]; nz = (fbm(q, 9, 7) - .5) * .06
        hc = mix(gold, deep, .5 * step(.22, .50, y + nz)); pale = np.maximum.reduce([1 - step(-.05, .035, ell(m, (.125, -.05, .47), (.170, .125, .20)) + nz), step(.10, .24, -y + nz * 1.2) * step(-.22, .02, z), 1 - step(-.02, .05, ln((m - V(.215, .045, .36)) / V(1.25, .75, 1)) - .085 + nz * .5)]); hc = mix(hc, cream, pale); hc = mix(hc, hexc(0xa9662a), .6 * (1 - step(.02, .09, mx)) * step(.0, .15, y) * step(.2, .4, z) * (1 - step(.45, .55, z)))
        c = mix(c, hc, hon)
        # rosettes
        w = p + .075 * np.stack([noise(p, 6, 90 + i) - .5 for i in range(3)], 1) + .030 * np.stack([noise(p, 19, 95 + i) - .5 for i in range(3)], 1); S = s.S; D = np.sqrt(np.maximum((w * w).sum(1)[:, None] + (S[:, :3] ** 2).sum(1)[None] - 2 * w @ S[:, :3].T, 0)) / S[None, :, 3]; i = D.argmin(1); t = D[np.arange(len(p)), i]; D[np.arange(len(p)), i] = 9; gap = D.min(1) - t; kind = S[i, 4]; id = i * 1.0
        aa = .07; ring = step(.46 - aa, .46 + aa, t + .30 * (noise(p, 15, 98) - .5)) * (1 - step(.90 - aa, .90 + aa, t)) * step(.10, .22, gap); brk = noise(p + (i[:, None] * 1.7), 13, 97); ring = ring * step(.40, .48, brk); fill = (1 - step(.55, .85, t)) * .85; dot = (1 - step(.13, .22, t)) * (np.sin(id * 12.9) > .72); spot = (1 - step(.52, .66, t)); fade = (1 - under * .55) * (1 - .45 * (1 - step(.12, .30, pawn)))
        ros = np.where(kind > .5, spot, np.maximum(ring, dot)) * fade; c = mix(c, deep, np.where(kind > .5, 0, fill) * (1 - hon) * (1 - under)); c = mix(c, dark, ros * .94 * (1 - pale * hon * .6))
        # the face
        for k, x in enumerate((-1, 1)): bi, bo = P['brow'][k]; b1, b2 = V(x * .075, .285 + bi, .44), V(x * .315, .335 + bo, .25); bm = (b1 + b2) / 2 + V(x * .01, .035, .055); c = mix(c, hexc(0x3a2110), (1 - step(-.012, .012, tube(q, curve([(*b1, .040), (*bm, .052), (*b2, .012)], 4)) + nz * .5)) * hon * .9 * (np.min([ln(q - EYE * V(1, 1, 1)), ln(q - EYE * V(-1, 1, 1))], 0) > ER * 1.24))
        ex = np.full(len(p), 9., F)
        for k, x in enumerate((-1, 1)):
            e = P['eye'][k]; v = (q - EYE * V(x, 1, 1)) / ER; r = ln(v)
            if e is None: yy = v[:, 1] + .30 - .32 * v[:, 0] ** 2; line = (1 - step(.09, .17, np.abs(yy))) * (1 - step(1.05, 1.32, np.abs(v[:, 0]))) * (r < 1.6) * (v[:, 2] > 0); shadow = (1 - step(.95, 1.25, r)) * .35
            else: tt = v[:, 0] * x; u = np.abs(v[:, 1] - (e[0] + tt * e[2] - .22 * tt * tt)); l = np.abs(-v[:, 1] - (e[1] - .20 * tt * tt)); near = 1 - step(1.18, 1.30, r); line = near * np.maximum(1 - step(.10, .22, u), 1 - step(.07, .16, l)) ; line = np.maximum(line, (r < 1.035) * 1.0 * (H < .02)); line = np.maximum(line, (1 - step(1.22, 1.36, r)) * .45); shadow = 0
            tear = (1 - step(.022, .040, cone(q, V(x * .085, .100, .40), V(x * .150, -.015, .50), 0, 0))) * .8; c = mix(c, deep * .75, shadow * hon); c = mix(c, dark, np.maximum(line, tear * (nose > .01)) * .96)
        mouth = (np.abs(up - jaw) < .020) & (z > .20) & (mx < .27); 
        if not P['jaw']: c = mix(c, dark, (1 - step(.006, .022, np.abs(up - jaw))) * (z > .15) * (1 - step(.24, .30, mx)) * (H < .02) * hon)
        c = mix(c, dark, (1 - step(.006, .013, mx)) * (z > .52) * (y < .06) * (y > -.16) * .85)
        for a, b in ((.10, -.02), (.15, -.045), (.20, -.03), (.12, -.085), (.17, -.10)): c = mix(c, dark, (1 - step(.008, .014, np.hypot(mx - a, y - b))) * (z > .42) * .8 * (up < jaw))
        ed, _ = ears(q, P); isear = (ed < .012) & (y > .30); back = isear & (inn > .02); c = mix(c, dark, back * .8 * step(.36, .42, y)); c = mix(c, hexc(0xb98a63), isear * (1 - step(.0, .02, inn)) * .9)
        c = mix(c, mix(hexc(0x7c4b43), hexc(0x4a221f), step(.55, .8, -n @ s.M[:, 1]) ), (nose < .005) * 1.0 * (H < .02)); c = mix(c, hexc(0x1b0d0b), (1 - step(.013, .020, ln((m - V(.050, .100, .632)) * V(1, 1.5, .6)))) * (nose < .01)); r = np.full(len(p), .86, F); r = np.where((nose < .005) & (H < .02), .35, r)
        if P['jaw']: cv = cavity(q, P['jaw']); k = (cv < .012) & (H < .02) & (z > .0); c = mix(c, hexc(0x4a1512), k); g = (tongue(j) < .006) & k; c = mix(c, hexc(0xb0564f), g); r = np.where(g, .4, r); c = mix(c, dark, ((cv >= .004) & (cv < .030) & (z > .15) & (H < .02) & (mx < .24)) * .9)
        th = teeth(q, j, P) < .004; c = np.where(th[:, None], mix(hexc(0xf1e6c8), hexc(0xcbb27c), step(.02, .09, np.abs(y + .16)) * .4), c); r = np.where(th, .3, r)
        if P.get('claws'):
            k = np.min([claws_d(p, V(*l['p']), l['d']) for l in s.limbs[:2]], 0) < .003; c = np.where(k[:, None], hexc(0xe8dcc0), c); r = np.where(k, .35, r)
        # brushed fur: noise smeared the way the hair lies
        g = s.fur_dir(p); st = sum(noise(p + g * F(.012 * i), (62, 62, 62), 77) for i in range(-3, 4)) / 7; s2 = sum(noise(p + g * F(.025 * i), (24, 24, 24), 78) for i in range(-3, 4)) / 7; hair = 1 + .55 * (st - .5) + .35 * (s2 - .5); c = np.where((th | (nose < .004))[:, None], c, c * hair[:, None]); return c.astype(F), r.astype(F)

def eyeball(cat, i, x):
    e = cat.P['eye'][i]; look = unit(V(-.05 if x > 0 else -.12, -.02, 1)); M = frame(look); a = np.linspace(0, 1.45, 9); b = np.linspace(0, 2 * np.pi, 24, endpoint=False); L = np.stack([np.sin(a)[:, None] * np.cos(b)[None], np.sin(a)[:, None] * np.sin(b)[None], np.repeat(np.cos(a)[:, None], 24, 1)], -1); v, t, n = grid((L * ER * .985).astype(F), close_v=True); n = unit(v)
    t = t if (np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]) * n[t[:, 0]]).sum() > 0 else t[:, ::-1]; uv = np.stack([v[:, 0], v[:, 1]], 1) / ER * .5 + .5; W = lambda u: u @ M.T @ cat.M.T; return W(v) + (EYE * V(x, 1, 1)) @ cat.M.T + cat.H, t, W(n), uv
def iris(n=256):
    y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1; r = np.hypot(x, y); a = np.arctan2(y, x); p = np.stack([np.cos(a) * 3, np.sin(a) * 3, r * .8], -1).reshape(-1, 3).astype(F); f = noise(p, 5, 3).reshape(n, n); am, ol, w = hexc(0xf5a31c), hexc(0xb4500c), hexc(0xffe39a); c = np.where((r < .62)[..., None], am * (1 - step(.38, .62, r)[..., None]) + ol * step(.38, .62, r)[..., None], w * (1 - .45 * step(.62, 1, r)[..., None])); c = c * (1 + .5 * (f - .5) * (r < .6))[..., None]
    c = c * step(.575, .60, np.abs(r - .0) * 0 + 1)[..., None]; rim = np.exp(-((r - .62) / .035) ** 2) * .8; c = c * (1 - rim)[..., None]; pu = 1 - step(.17, .215, np.hypot(x * 1.35, y * .95)); c = c * (1 - pu)[..., None]; hl = 1 - step(.07, .11, np.hypot(x + .20, y + .24)); return np.clip(srgb(np.clip(c, 0, 1)) + hl[..., None], 0, 1)
def whiskers(cat):
    out = []
    for x in (-1, 1):
        for k in range(5): a = .5 - k * .22; st = V(x * (.17 + .01 * k), -.02 - .022 * k, .50); d = unit(V(x * 1.0, a * .55 - .05, -.12)); s = np.linspace(0, 1, 6)[:, None]; L = st + d * .50 * s + V(0, -.10, -.10) * s * s; out.append(sweep(np.concatenate([L, .0065 * (1 - s) + .0012], 1).astype(F), 3))
    v, t, n = join(*out); return v @ cat.M.T + cat.H, t, n @ cat.M.T

# ---------- tail
ROOT = V(.10, .34, -1.66); TL = curve([(0, .02, .10, .135), (-.02, -.10, -.20, .115), (-.22, -.215, -.46, .105), (-.62, -.235, -.60, .098), (-1.02, -.235, -.52, .096), (-1.34, -.20, -.28, .098), (-1.46, -.06, -.02, .092), (-1.44, .06, .10, .045)], 6)
TS = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(TL[:, :3], axis=0), axis=1))]); TS = TS / TS[-1]
def tail_s(p): d = ((p[:, None] - TL[None, :, :3]) ** 2).sum(2); return TS[d.argmin(1)]
def tail_col(p, n):
    d2 = ((p[:, None] - TL[None, :, :3]) ** 2).sum(2); w = np.exp(-d2 / .0022); s = (w * TS).sum(1) / np.maximum(w.sum(1), 1e-9); q = p + 3; c = mix(hexc(0xc49144), hexc(0x96622b), .5 * step(.2, 1, n[:, 1])); c = mix(c, hexc(0xecd9b0), .7 * step(.3, .9, -n[:, 1])); band = np.sin(s * 2 * np.pi * 9.5 + 2.2 * (fbm(q, 6, 4) - .5)); c = mix(c, hexc(0x24140c), step(.15, .5, band) * step(.30, .55, s + .3 * (n[:, 1] * .5)) * (.94)); c = mix(c, hexc(0x24140c), step(.25, .55, noise(q, 13, 8) * step(.45, .62, noise(q, 13, 8))) * (1 - step(.3, .5, s)) * .9)
    return mix(c, hexc(0x24140c), step(.87, .90, s)) * (.85 + .3 * noise(q, 60, 9))[:, None], np.full(len(p), .86, F)
def bent(v, s, curl, lift):
    """the tail bent sideways or its end raised, more towards the tip; built up along the line so that it keeps its length"""
    P = TL[:, :3]; Q = [P[0]]; Rm = [np.eye(3)]
    for i in range(1, len(P)): k = step(.12, .9, TS[i]); d = P[i] - P[i - 1]; ax = unit(np.cross(d, (0, 1, 0))); R = rot((0, 1, 0), curl * k) @ rot(ax, lift * k * k); Rm.append(R); Q.append(Q[-1] + R @ d)
    i = np.searchsorted(TS, s).clip(0, len(P) - 1); return np.stack([Q[k] + Rm[k] @ (x - P[k]) for x, k in zip(v, i)]).astype(F)

def main():
    parts, cats, seeds = [], {}, []
    for name in ONLY:
        c = cats[name] = Cat(name); H = c.H; top = H[1] + .75; box = (V(min(-1.55, H[0] - .95), -.03, -1.85), V(.85, top, 1.85))
        v, t = skin(c.f, *box, .019, 16500, near=(c.H + c.M[:, 2] * .2, .55, .75), fine=.003); c.S = c.seeds(v, seeds); seeds = c.S if not len(seeds) else seeds; log(name, len(t), 'triangles', len(c.S), 'marks'); parts.append(Part(name, v, t, c.f, c.col, floor=0, eps=.005, fine=.0025))
    v, t = skin(lambda p: tube(p, TL), V(-1.75, -.4, -.85), V(.25, .3, .35), .02, 2600); tail = Part('tail', v, t, lambda p: tube(p, TL), tail_col, floor=-.34, eps=.012); parts.append(tail)
    unwrap(parts, .0012); log('unwrapped'); C, Nm, R = paint(parts, N, floor_ao=.32, reach=.55, log=log); g = Glb(); tex = g.image(*picture(C, q=87)); nt = g.image(*picture(Nm, min(N, 1024), q=82)); rt = g.image(*picture(R, 512, q=80)); et = g.image(*picture(iris(), q=92))
    m = g.material('fur', rough=1, tex=tex, rtex=rt, ntex=nt); eye = g.material('eye', (.55, .55, .55), .12, tex=et, etex=et, emit=[.95, .80, .62]); wh = g.material('whisker', (.86, .80, .68), .6)
    for p in parts[:-1]:
        c = cats[p.name]; pr = [g.prim(p.v, p.n, p.t, m, p.uv)]
        for i, x in enumerate((-1, 1)):
            if c.P['eye'][i] is not None: v, t, n, uv = eyeball(c, i, x); pr.append(g.prim(v, n, t, eye, uv))
        v, t, n = whiskers(c); pr.append(g.prim(v, n, t, wh)); g.node(p.name, pr)
    s = tail_s(tail.v); mo = [bent(tail.v, s, .75, 0), bent(tail.v, s, 0, -.8)]; g.node('tail', [g.prim(tail.v, tail.n, tail.t, m, tail.uv, morphs=mo)], at=ROOT, morphnames=['curl', 'lift']); g.save(OUT); log('done')
if __name__ == '__main__': main()
