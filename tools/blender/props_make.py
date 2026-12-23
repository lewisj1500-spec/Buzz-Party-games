"""assets/models/props.glb: the loose things of the jungle games.   /tmp/bl/bin/python tools/blender/props_make.py [size of the picture]
Standing things (nest excepted) have their origin on the floor under them; things that fly, hang or roll (nest hornet banana coconut pebble) have it in the middle."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props_sculpt import *
N = int(sys.argv[1]) if len(sys.argv) > 1 else 2048; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/models/props.glb'); T0 = time.time(); log = lambda *a: print('%5.1f' % (time.time() - T0), *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); rng = np.random.default_rng(5)

# ---------- banana: lies along x, tips up
def bprof(s, r): return r * np.interp(s, [0, .035, .07, .13, .19, .27, .45, .65, .82, .91, .955, .985, 1], [.36, .31, .27, .29, .46, .80, 1, .99, .78, .50, .29, .25, .22]).astype(F)
def banana_uv(p, L, Rb):
    x, y, z = p[:, 0], p[:, 1] - Rb, p[:, 2]; ph = np.arctan2(x, -y); s = ph * Rb / L + .5; rho = np.hypot(x, y) - Rb; return s, rho, z, np.arctan2(z, -rho)
def banana_d(p, L=.45, Rb=.36, r=.05):
    s, rho, z, th = banana_uv(p, L, Rb); body = step(.12, .3, s) * (1 - step(.85, .97, s)); R = bprof(np.clip(s, 0, 1), r) * (1 + .055 * body * np.cos(5 * th) + .012 * body * np.cos(10 * th)); d = np.hypot(rho, z) - R; return smax(d * .85, (np.abs(s - .5) - .5) * L, .006)
YEL, RIPE, GRN, BRN = hexc(0xdca52c), hexc(0xc98a1e), hexc(0x9a9a38), hexc(0x3a2716)
def banana_c(p, L, Rb, seed=0):
    s, rho, z, th = banana_uv(p, L, Rb); q = p * 1 + seed * 3.7; c = mix(YEL, RIPE, .55 * step(.4, .75, fbm(q, (9, 26, 26), 3))); c = mix(c, GRN, .55 * (1 - step(.1, .34, s)) + .25 * step(.86, .95, s)); rid = np.maximum(np.cos(5 * th), 0) ** 6
    c = mix(c, hexc(0xa87420), .5 * rid * step(.35, .6, noise(q, 30, 4))); c = mix(c, hexc(0x6b4218), .75 * step(.70, .78, noise(q, (70, 170, 170), 5)) * step(.45, .6, noise(q, 14, 6))); c = mix(c, BRN, step(.955, .975, s)); return mix(c, BRN, (1 - step(.012, .03, s)) * .85), np.full(len(p), .5, F)

# ---------- a hand of bananas, stems together at the back, tips up in front
HAND = []
for row, (n, spread, tilt, lift, L) in enumerate([(4, .80, -.06, 0, .56), (3, .52, .30, .045, .50)]):
    for i in range(n):
        a = (i / (n - 1) - .5) * 2 * spread + (.05 if row else 0); Rb = .37 + .03 * math.sin(i * 2.1 + row); fw = V(math.sin(a) * math.cos(tilt), math.sin(tilt), math.cos(a) * math.cos(tilt)); M = frame(np.cross(fw, frame(fw)[:, 1]), frame(fw)[:, 1]); M = np.stack([fw, frame(fw)[:, 1], np.cross(fw, frame(fw)[:, 1])], 1).astype(F); M = M @ rot((1, 0, 0), a * .35)
        l = L * (1 + .05 * math.sin(i * 3.3 + row * 2)); ph = l / Rb / 2; st = V(-math.sin(ph) * Rb, Rb - math.cos(ph) * Rb, 0); crown = V(math.sin(a) * .035, .235 + lift, -.27 + .02 * row); HAND.append((M, crown - M @ st, l, Rb, .056 if row == 0 else .053, i + row * 5))
def hand_all(p): return np.stack([banana_d(local(p, c, M), L, Rb, r) for M, c, L, Rb, r, _ in HAND], 1)
CROWN = (V(-.045, .262, -.275), V(.045, .262, -.275))
def hand_d(p):
    D = hand_all(p); d = D[:, 0]
    for i in range(1, D.shape[1]): d = smin(d, D[:, i], .006)
    return smin(d, cone(p, V(0, .25, -.255), V(0, .315, -.315), .043, .030), .035)
def hand_c(p, n):
    D = hand_all(p); w = D.argmin(1); c = np.zeros_like(p)
    for i, (M, o, L, Rb, r, sd) in enumerate(HAND):
        k = w == i
        if k.any(): c[k] = banana_c(local(p[k], o, M), L, Rb, sd)[0]
    k = 1 - step(.05, .10, ln(p - V(0, .285, -.285))); c = mix(c, mix(hexc(0x77692f), BRN, step(.302, .325, p[:, 1])), k); return c, np.full(len(p), .5, F)

# ---------- paper nest
ROWS = [(-.285 + .066 * k, 1.7 * k + .4 * math.sin(k * 5), 3 + (k % 2)) for k in range(10)]
def nest_core(p):
    d = smin(ell(p, (0, .03, 0), (.265, .30, .255)), ell(p, (.01, -.13, .01), (.205, .215, .20)), .12); return smin(d, cone(p, V(0, .28, 0), V(0, .37, 0), .09, .035), .10)
def nest_layers(p):
    th = np.arctan2(p[:, 0], p[:, 2]); wob = (fbm(p, 7, 11) - .5) * .045; best = np.zeros(len(p), F); dist = np.full(len(p), .2, F); who = np.zeros(len(p), np.int32)
    for k, (y, ph, m) in enumerate(ROWS):
        e = y - .05 * np.abs(np.sin(m * .5 * th * 1.0 + ph)) ** .8 * 1.0 + wob if False else y - .042 * np.abs(np.cos(m * th * .5 + ph) if m % 2 == 0 else np.cos(m * th + ph)) + wob
        h = p[:, 1] - e; b = np.where(h > 0, .021 * np.maximum(1 - h / .13, 0) * step(-.001, .006, h), 0); k2 = b > best; best = np.where(k2, b, best); dist = np.where(k2, h, dist); who = np.where(k2, k, who)
    return best, dist, who
HOLE = V(.03, -.235, .20)
def nest_twig(p): return np.minimum(smin(cone(p, V(-.26, .345, -.03), V(.27, .395, .02), .026, .019), cone(p, V(.12, .38, .0), V(.20, .47, -.06), .013, .009), .02), 9) + (noise(p, (18, 60, 60), 3) - .5) * .006
def nest_d(p, fine=True):
    b, _, _ = nest_layers(p); d = nest_core(p) - b * .9
    if fine: d = d + (noise(p, (26, 90, 26), 21) - .5) * .0035
    d = smax(d, -(ell(p, HOLE, (.062, .056, .10), frame((.1, -.55, 1)))), .012); return np.minimum(d * .8, nest_twig(p))
def nest_c(p, n):
    b, h, w = nest_layers(p); j = (w * 7919 % 13) / 13.; t = h / .016 + 1.6 * fbm(p, 14, 31) + j * 3; band = np.sin(t * 3.1) * .5 + .5; c = mix(hexc(0xb9a98c), hexc(0x8a775c), step(.35, .8, band)); c = mix(c, hexc(0xd8ccb2), .75 * step(.72, .95, np.sin(t * 1.27 + j * 9) * .5 + .5)); c = mix(c, hexc(0x5e4a35), .6 * step(.75, .95, np.sin(t * .83 + j * 5) * .5 + .5)); c = mix(c, hexc(0xe0d6bf), .5 * (1 - step(.0, .010, h)))
    c = c * (.82 + .36 * noise(p, (60, 130, 60), 8))[:, None]; hole = ell(p, HOLE, (.068, .062, .10), frame((.1, -.55, 1))); c = mix(hexc(0x120b07), c, step(-.018, .006, hole)); tw = nest_twig(p) < nest_core(p) - .02
    c = np.where(tw[:, None], mix(hexc(0x4b3a2a), hexc(0x75634a), noise(p, (20, 120, 120), 9)), c); return c, np.full(len(p), .92, F)

# ---------- hornet, looks along +z
LEGS = [[(x * .012, -.012, z), (x * .038, .002, z + dz * .5), (x * .050, -.030, z + dz)] for x in (-1, 1) for z, dz in ((.024, .022), (.012, -.002), (.002, -.030))]
def hornet_d(p):
    d = smin(ell(p, (0, .001, -.022), (.0225, .0215, .026)), cone(p, V(0, -.002, -.032), V(0, -.013, -.077), .0215, .0035), .012); d = smin(d, ell(p, (0, .003, .017), (.0195, .0195, .023)), .004); d = smin(d, ell(p, (0, 0, .048), (.0175, .0155, .0125)), .004)
    for x in (-1, 1): d = np.minimum(d, ell(p, (x * .0135, .003, .050), (.0065, .0105, .0085))); d = smin(d, tube(p, np.array([[x * .006, .008, .057, .0022], [x * .013, .021, .064, .0019], [x * .022, .017, .080, .0017]], F)), .002)
    d = smin(d, ell(p, (0, -.010, .057), (.008, .006, .006)), .004)
    for a, b, c in LEGS: d = smin(d, np.minimum(cone(p, V(*a), V(*b), .0032, .0026), cone(p, V(*b), V(*c), .0026, .0014)), .003)
    return d
def hornet_c(p, n):
    z = p[:, 2] + p[:, 1] * .25; amb, dk = hexc(0xc9831f), hexc(0x20130b); body = np.hypot(p[:, 0], p[:, 1]) < .0255; c = mix(amb, dk, step(-.15, .35, np.sin(z * 480 + .6) + .1)); c = np.where((z > -.002)[:, None], mix(dk, hexc(0x6b3a14), step(.012, .02, p[:, 1])), c); c = np.where((z > .035)[:, None], hexc(0xc27a22), c)
    eye = np.min([ell(p, (x * .0135, .003, .050), (.0065, .0105, .0085)) for x in (-1, 1)], 0) < .0006; c = np.where(eye[:, None], hexc(0x1a0f0a), c); c = np.where((~body & ~eye)[:, None], hexc(0x5b3413), c); return c, np.where(eye, .2, .45).astype(F)
def wings():
    out = []
    for x in (-1, 1):
        for (L, W, a, y) in ((.088, .024, .62, 0), (.058, .017, 1.0, -.002)):
            s = np.linspace(0, 1, 15); w = W * np.sin(np.clip(s, 0, 1) ** .75 * np.pi * .93 + .12) ** .7; q = np.linspace(-1, 1, 7); f = V(math.sin(a) * x, .42, -math.cos(a)); f = unit(f); sd = unit(np.cross(f, V(0, 1, 0))) * x; up = np.cross(sd, f); up = up * np.sign(up[1]); P = f * (s * L)[:, None, None] + sd * (w[:, None] * q[None])[..., None] + up * (.006 * np.sin(s * np.pi)[:, None] * np.cos(q * 1.4)[None])[..., None] + V(x * .007, y, 0); out.append(grid(P))
    return join(*out)

# ---------- banana skin: stem up in the middle, four flaps, the ends of two turned over to their pale side
FL = [(0.25, .30, 1.0), (1.75, .285, -.4), (3.45, .305, .75), (4.85, .27, -.9)]
def flap(p, a, L, tw):
    x, z = p[:, 0] * math.cos(a) + p[:, 2] * math.sin(a), -p[:, 0] * math.sin(a) + p[:, 2] * math.cos(a); z = z - .35 * tw * np.maximum(x, 0) ** 2; s = x / L; hgt = np.interp(s, [0, .1, .22, .4, .6, .8, .93, 1.1], [.105, .098, .068, .030, .016, .024, .050, .095]).astype(F); hgt = hgt + .014 * np.sin(s * 9 + a * 3) * step(.3, .6, s); w = np.interp(s, [-.2, 0, .12, .35, .62, .85, 1, 1.1], [.020, .027, .050, .074, .072, .050, .018, .005]).astype(F)
    tiltz = tw * .55 * step(.45, 1, s); y0 = hgt + z * tiltz - 4.0 * z * z * (1 - 1.7 * step(.5, .9, s) * abs(tw)); slope = np.interp(s, [0, .1, .22, .4, .6, .8, 1], [.2, .8, 1.1, .5, .2, .8, 1.3]); d = (p[:, 1] - y0) / np.sqrt(1 + (slope * .11 / L * 3) ** 2 + (tiltz - 11 * z) ** 2 * .5); lat = np.abs(z) - w; return d, lat, s, z
def skin_all(p):
    o = []
    for a, L, tw in FL: d, lat, s, z = flap(p, a, L, tw); o.append(smax(smax(np.abs(d) - .0058, lat, .008), np.maximum((s - 1.0) * L, (-.02 - s) * L), .008))
    return np.stack(o, 1)
def skin_d(p):
    D = skin_all(p); d = D[:, 0]
    for i in range(1, 4): d = smin(d, D[:, i], .012)
    return smin(d * .8, np.minimum(cone(p, V(0, .10, 0), V(.012, .150, .006), .026, .0125), cone(p, V(.012, .150, .006), V(.034, .196, .012), .0125, .0145)), .03)
def skin_c(p, n):
    D = skin_all(p); w = D.argmin(1); side = np.zeros(len(p), F); s = np.zeros(len(p), F); lat = np.zeros(len(p), F); zz = np.zeros(len(p), F)
    for i, (a, L, tw) in enumerate(FL): k = w == i; dd, l, ss, z = flap(p, a, L, tw); side = np.where(k, dd, side); s = np.where(k, ss, s); lat = np.where(k, l, lat); zz = np.where(k, z, zz)
    side = np.where(np.hypot(p[:, 0], p[:, 2]) < .045, np.where(n[:, 1] > -.2, .01, -.01), side); flip = np.array([0, 1, 0, 1])[w]; under = np.where(flip == 1, step(.0, .004, side) * step(.50, .54, s + .1 * (noise(p, 20, 3) - .5)), 0); under = np.maximum(under, 1 - step(-.003, .001, side))
    q = p + w[:, None] * 1.3; c = mix(YEL, RIPE, .8 * step(.45, .8, fbm(q, 16, 2))); c = mix(c, hexc(0x6b4218), .8 * step(.62, .72, noise(q, 38, 4)) * step(.4, .6, noise(q, 12, 5))); c = mix(c, hexc(0xa87420), .5 * (1 - step(.0, .006, np.abs(zz)))); inn = mix(hexc(0xe6d6a6), hexc(0xc9ad72), step(.4, .8, np.sin(zz * 420) * .5 + .5) * .6); inn = mix(inn, hexc(0xa8844c), .6 * step(.6, .8, noise(q, 22, 7)))
    c = mix(c, inn, under); c = mix(c, BRN, step(.9, .985, s) * .85); r = np.hypot(p[:, 0], p[:, 2]); st = step(.125, .165, p[:, 1]); c = mix(c, hexc(0x8b8434), st * .8); return mix(c, BRN, step(.198, .206, p[:, 1])), np.full(len(p), .55, F)

# ---------- coconut, eyes towards +z a little up
E3 = [unit(V(.30, .34, 1)), unit(V(-.30, .34, 1)), unit(V(0, -.06, 1))]
def coco_s(p): return smin(ell(p, (0, 0, 0), (.152, .152, .165)), ball(p, (0, .02, .12), .055), .09) + (noise(p, 11, 2) - .5) * .008
def coco_eyes(p): u = unit(p); return np.min([ln(u - e) for e in E3], 0)
def fibre(p): r = np.hypot(p[:, 0], p[:, 1]) + 1e-4; q = np.stack([p[:, 0] / r * 3.2, p[:, 1] / r * 3.2, p[:, 2] * 3.0 + r * 2], 1); return .6 * noise(q, (7, 7, 1.6), 5) + .4 * noise(q, (17, 17, 3), 6)
def coco_d(p): return coco_s(p) + (fibre(p) - .5) * .013 + .012 * (1 - step(.10, .17, coco_eyes(p)))
def coco_c(p, n): f = fibre(p); c = mix(hexc(0x3d2616), hexc(0x9c7146), step(.28, .75, f)); c = mix(c, hexc(0x6d4a2b), .5 * noise(p, 9, 9)); return mix(hexc(0x1c110a), c, step(.10, .155, coco_eyes(p))), np.full(len(p), .9, F)

# ---------- pebble
def peb_d(p): return ell(p, (0, 0, 0), (.104, .070, .086)) + (noise(p, 9, 40) - .5) * .03 + (fbm(p, 60, 41) - .5) * .003
def peb_c(p, n): c = mix(hexc(0x77736a), hexc(0x9b9484), fbm(p, 22, 42)); c = mix(c, hexc(0xc2bba9), .8 * (1 - step(.0, .007, np.abs(p[:, 1] - p[:, 0] * .35 - .012 + .02 * noise(p, 14, 43))))); return c * (.86 + .28 * noise(p, 190, 44))[:, None], np.full(len(p), .8, F)

# ---------- stone bowl of fruit
def bowl_d(p):
    r = np.hypot(p[:, 0], p[:, 2]); a = np.arctan2(p[:, 0], p[:, 2]); y = p[:, 1]; q = np.stack([r, y, np.zeros_like(r)], 1); d = ell(p, (0, .47, 0), (.53, .40, .53)); band = step(.385, .395, y) * (1 - step(.445, .455, y)); fl = np.cos(a * 22); d = d + .010 * (1 - step(.33, .36, y)) * step(.13, .2, y) * (1 - np.maximum(np.abs(fl), .0) ** .5) + .009 * band * (step(-.2, .2, np.sin(a * 16) * np.where(np.sin((y - .42) * 0 + a * 16) > 0, 1, 1)))
    d = smax(d, y - .47, .02); d = smin(d, np.maximum(np.abs(r - .515) - .028, np.abs(y - .465) - .026) - .008, .012); d = smax(d, -ell(p, (0, .50, 0), (.455, .33, .455)), .02); foot = np.maximum(r - (.25 + .5 * np.maximum(.09 - y, 0)), np.abs(y - .05) - .05); return smin(d, foot, .05) + (fbm(p, 34, 50) - .5) * .006
def pine(p): 
    M = frame((-.62, .50, -.42)); c = V(-.05, .67, -.08); q = local(p, c, M); a = np.arctan2(q[:, 0], q[:, 1]); u = a / (2 * np.pi) * 9; v = q[:, 2] / .046; g1, g2 = u + v * .5, u - v * .5; b = np.minimum(np.abs(g1 - np.round(g1)), np.abs(g2 - np.round(g2))); return ell(q, (0, 0, 0), (.135, .135, .195)) - .010 * step(0, .32, b), b, q
LEAF = []
for i in range(20):
    a = i * 2.4; k = i / 19; M = frame((-.62, .50, -.42)); base = V(-.05, .67, -.08) + M @ V(math.sin(a) * .035 * (1 - k), math.cos(a) * .035 * (1 - k), .17 + .05 * k); o = unit(M @ V(math.sin(a), math.cos(a), 0)); ax = M[:, 2]; L = .17 + .05 * math.sin(k * 3); sp = 1.05 - .85 * k; LEAF.append(np.array([[*(base + ax * L * t * (1 - .35 * sp * t) + o * L * sp * t * t * .9), .017 * (1 - t) ** .7 * (1 if t else .8) + .0018] for t in np.linspace(0, 1, 5)], F))
fruits = [ # centre, radii, axis, colours, kind
    ((.20, .60, -.20), (.125, .115, .165), (.8, .15, .5), (0xb5562c, 0xc99a35, 0x6f7a34), 0), ((.02, .60, .27), (.12, .115, .16), (1, .05, -.15), (0xa9402a, 0xd09a3a, 0x7a7d36), 0), ((-.27, .56, .20), (.103,) * 3, (0, 1, .2), (0xc9762a, 0xd08a34, 0xb8681f), 1), ((.30, .57, .13), (.103,) * 3, (.3, 1, .1), (0xc9762a, 0xd08a34, 0xb8681f), 1), ((-.36, .53, -.03), (.09, .09, .10), (.2, 1, .5), (0x5f7a33, 0x84913f, 0x4f6a2c), 1), ((-.25, .55, -.28), (.10,) * 3, (.2, 1, -.4), (0xc9762a, 0xd08a34, 0xb8681f), 1), ((.03, .56, -.36), (.10,) * 3, (.2, 1, -.4), (0x9b3a2a, 0xa85a35, 0x7a2f22), 1), ((.385, .52, -.05), (.08, .08, .09), (.5, 1, 0), (0x5f7a33, 0x84913f, 0x4f6a2c), 1), ((.17, .71, .02), (.095,) * 3, (.2, 1, .2), (0x9b3a2a, 0xa85a35, 0x7a2f22), 1), ((-.10, .60, .33), (.095,) * 3, (-.3, 1, .2), (0x9b3a2a, 0xa85a35, 0x7a2f22), 1), ((.25, .60, .33), (.095,) * 3, (.2, 1, .3), (0x5f7a33, 0x84913f, 0x4f6a2c), 1), ((-.40, .55, .13), (.095,) * 3, (-.2, 1, .1), (0x9b3a2a, 0xa85a35, 0x7a2f22), 1), ((-.13, .64, .13), (.105,) * 3, (.1, 1, .2), (0xc9762a, 0xd08a34, 0xb8681f), 1), ((.28, .66, -.02), (.09, .09, .10), (.2, 1, .1), (0x5f7a33, 0x84913f, 0x4f6a2c), 1), ((.12, .60, .17), (.10,) * 3, (.2, 1, .3), (0x9b3a2a, 0xa85a35, 0x7a2f22), 1), ((-.30, .60, .02), (.10,) * 3, (.2, 1, .3), (0xc9762a, 0xd08a34, 0xb8681f), 1), ((0, .525, 0), (.46, .085, .46), (0, 0, 1), (0x3a4d26, 0x4d6330, 0x33451f), 1)]
BB = [(frame((1, 0, 0)), V(0, 0, 0))]
def bowlb(p, k): # two bananas over the front rim
    a = (.25, -.12)[k]; X = unit(V(math.cos(a), .10, -math.sin(a))); Z = unit(np.cross(X, V(0, .75, .65))); Y = np.cross(Z, X); M = np.stack([X, Y, Z], 1).astype(F); return local(p, V(-.02 + .035 * k, .665 + .035 * k, .37 - .085 * k), M @ rot((0, 0, 1), math.pi if False else 0))
LC = V(-.05, .67, -.08) + frame((-.62, .50, -.42)) @ V(0, 0, .27)
def leaves(p):
    d = ball(p, LC, .20); k = d < .10
    if k.any(): d[k] = np.min([tube(p[k], l) for l in LEAF], 0)
    return d
def fruit_all(p):
    o = [bowl_d(p), pine(p)[0] * .85, leaves(p)]
    for c, r, ax, _, kind in fruits:
        M = frame(ax, (0, 1, .01)); q = local(p, c, M); d = ell(q, (0, 0, 0), r)
        if kind == 1 and r[0] < .2: d = d + .030 * np.exp(-(q[:, 0] ** 2 + q[:, 1] ** 2) / .0011) * (q[:, 2] > 0) + (noise(p, 170, 3) - .5) * .0012
        o.append(d)
    o += [banana_d(bowlb(p, 0), .44, .34, .047), banana_d(bowlb(p, 1), .42, .34, .045)]; return np.stack(o, 1)
def fruit_d(p): return fruit_all(p).min(1)
def stone_c(p, n): c = mix(hexc(0x6f6a5c), hexc(0x9a917c), fbm(p, 8, 60)); c = c * (.80 + .4 * noise(p, 120, 61))[:, None]; return mix(c, hexc(0x4f5a30), .6 * step(.5, .72, fbm(p, 6, 62)) * step(.42, .1, p[:, 1]) if False else .55 * step(.52, .74, fbm(p, 6, 62)))
def fruit_c(p, n):
    D = fruit_all(p); w = D.argmin(1); c = stone_c(p, n); r = np.full(len(p), .9, F); d, b, q = pine(p); pc = mix(hexc(0x4a3512), mix(hexc(0xb07a24), hexc(0x7d7a2e), noise(p, 9, 70)), step(.02, .2, b)); k = w == 1; c[k] = pc[k]; r[k] = .7; k = w == 2; c[k] = mix(hexc(0x3f5a2e), hexc(0x7d8f58), noise(p, 40, 71))[k]; r[k] = .6
    for i, (o, rr, ax, cs, kind) in enumerate(fruits):
        k = w == i + 3
        if not k.any(): continue
        q = local(p[k], o, frame(ax, (0, 1, .01))); t = noise(q + i, 9, 72); a, m, z = [hexc(x) for x in cs]; cc = mix(mix(a, m, step(.25, .75, t + q[:, 1] * 2.0)), z, step(.6, .95, q[:, 2] / rr[2] + .3 * (t - .5)) * .8); cc = cc * (.93 + .14 * noise(q, 130, 73))[:, None]
        if kind == 1: cc = mix(cc, hexc(0x35301a), np.exp(-(q[:, 0] ** 2 + q[:, 1] ** 2) / .00016) * (q[:, 2] > 0))
        c[k] = cc; r[k] = .42 if i < 16 else .8
    for j in (0, 1):
        k = w == 20 + j
        if k.any(): c[k], r[k] = banana_c(bowlb(p[k], j), .44, .34, j)
    return c, r

def main():
    parts = {}
    def add(name, *a, tris, box, h, smooth=None, dens=1, **k):
        v, t = skin(a[0], -V(*box[0]) if len(box) == 1 else V(*box[0]), V(*box[-1]), h, tris, smooth); parts[name] = Part(name, v, t, a[0], a[1], nf=smooth, dens=dens, **k); log(name, len(t))
    B = lambda x, y, z: ((x, y, z),)
    add('nest', nest_d, nest_c, tris=5200, box=((-.31, -.42, -.32), (.31, .50, .32)), h=.0075, smooth=lambda p: nest_d(p, False), eps=.004, fine=.0016)
    add('hornet', hornet_d, hornet_c, tris=2800, box=((-.056, -.035, -.085), (.056, .03, .086)), h=.0014, dens=1.7, eps=.0008, fine=.0006, ao=.12)
    add('banana', lambda p: banana_d(p + V(0, .045, 0)), lambda p, n: banana_c(p + V(0, .045, 0), .45, .36), tris=1300, box=((-.24, -.11, -.06), (.24, .11, .06)), h=.005, dens=1.25, ao=.4)
    add('bunch', hand_d, hand_c, tris=6400, box=((-.42, -.03, -.38), (.42, .42, .36)), h=.0075, ao=.5)
    lo = parts['bunch'].v.min(0); log('bunch box', lo, parts['bunch'].v.max(0))
    add('skin', skin_d, skin_c, tris=3300, box=((-.36, -.03, -.36), (.36, .23, .36)), h=.0052, eps=.002, ao=.4, floor=0)
    add('coconut', coco_d, coco_c, tris=1000, box=B(.19, .19, .19) and ((-.19,) * 3, (.19,) * 3), h=.009, smooth=coco_s, ao=.4)
    add('pebble', peb_d, peb_c, tris=500, box=((-.14,) * 3, (.14,) * 3), h=.007, ao=.4)
    add('fruitbowl', fruit_d, fruit_c, tris=9200, box=((-.58, -.02, -.58), (.58, 1.02, .58)), h=.0105, dens=.92, floor=0, eps=.004)
    P = list(parts.values()); unwrap(P, .003); log('unwrapped'); C, Nm, R = paint(P, N, log=log); g = Glb(); tex = g.image(*picture(C, q=86)); nt = g.image(*picture(Nm, N // 2 if N > 1024 else N, q=80)); rt = g.image(*picture(R, 512, q=80))
    Image.fromarray((np.clip(C, 0, 1) * 255).astype(np.uint8)).save('/tmp/props_atlas.jpg')
    m = g.material('natural', rough=1, tex=tex, rtex=rt, ntex=nt); wing = g.material('wing', (.80, .74, .62, .42), .25, alphaMode='BLEND', doubleSided=True); gold = g.material('gold', tuple(hexc(0xf0b545)), .27, .8); steel = g.material('steel', tuple(hexc(0xc9cccb)), .42, .62, doubleSided=True); paint_m = g.material('paint', (.78, .76, .72), .28)
    off = {'bunch': V(0, -lo[1], 0)}
    for k in ('nest', 'hornet', 'banana', 'bunch'):
        p = parts[k]; i = g.node(k, [g.prim(p.v + off.get(k, 0), p.n, p.t, m, p.uv)])
        if k == 'hornet': v, t, n = wings(); g.node('hornetWings', [g.prim(v, n, t, wing)], parent=i, at=(0, .017, .014))
    p = parts['bunch']; hp = lambda q: hand_d(q); v, t = skin(hp, V(-.42, -.03, -.38), V(.42, .42, .36), .0075, 5800); gp = Part('gold', v, t, hp, eps=.003); g.node('gold', [g.prim(v + off['bunch'], gp.n, t, gold, color=mix(np.ones((len(v), 3), F), np.stack([shade(hp, v, gp.n, None, .16)] * 3, 1), .8))])
    for k in ('skin', 'coconut', 'pebble', 'fruitbowl'): p = parts[k]; g.node(k, [g.prim(p.v, p.n, p.t, m, p.uv)])
    prof = curve([(.001, .018), (.12, .018), (.185, .016), (.200, .004), (.207, .012), (.206, .035), (.212, .10), (.219, .106), (.2205, .118), (.2150, .126), (.222, .20), (.237, .40), (.2435, .408), (.2455, .420), (.2410, .430), (.252, .565), (.260, .575), (.267, .588), (.262, .601), (.251, .602), (.244, .592), (.240, .55), (.225, .35), (.208, .12), (.198, .035), (.12, .028), (.001, .028)], 1)
    b = lathe(prof[::-1], 40); inside = step(.0, .004, .001 + (np.interp(b[0][:, 1], [0, .6], [.200, .250]) - np.hypot(b[0][:, 0], b[0][:, 2]))) * (b[0][:, 1] > .02); ao = 1 - inside * (1 - step(.0, .60, b[0][:, 1])) * .8; ao = ao * (.88 + .12 * noise(b[0], 9, 3)) * (.55 + .45 * step(0, .1, b[0][:, 1]))
    a = np.linspace(0, np.pi, 25); wire = np.stack([np.cos(a) * .272, .53 + np.sin(a) * .285, np.sin(a) * .10, np.full(25, .0085)], 1).astype(F); h = sweep(wire, 8); grip = sweep(np.stack([np.linspace(-.075, .075, 9), np.interp(np.abs(np.linspace(-.075, .075, 9)), [0, .075], [.815, .803]), np.interp(np.abs(np.linspace(-.075, .075, 9)), [0, .075], [.10, .096]), .021 * np.array([.5, .85, 1, .95, .93, .95, 1, .85, .5])], 1).astype(F), 12)
    lugs = [lathe([(.001, .020), (.018, .019), (.026, .012), (.028, 0)], 16) for _ in (0, 1)]; lug = []
    for (v, t, n), x in zip(lugs, (1, -1)): Q = np.stack([V(0, 0, 1), V(x, 0, 0), V(0, x, 0)], 1); lug.append(((v @ Q.T) + V(x * .252, .53, 0), t, n @ Q.T))
    ones = lambda m, k=1: np.full(len(m[0]), k, F); j = join(b, h, *lug); wood = g.material('wood', tuple(hexc(0x6b4a2e)), .6)
    i = g.node('bucket', [g.prim(j[0], j[2], j[1], steel, color=np.concatenate([ao, ones(h), ones(lug[0]), ones(lug[1])])), g.prim(grip[0], grip[2], grip[1], wood)])
    d = lathe([(.001, .008), (.10, .0075), (.19, .005), (.228, .003), (.2425, .010)], 40); g.node('bucketPaint', [g.prim(*[d[k] for k in (0, 2, 1)], paint_m, color=mix(1., .62, step(.19, .24, np.hypot(d[0][:, 0], d[0][:, 2]))))], parent=i, at=(0, .525, 0))
    g.save(OUT); log('done')
if __name__ == '__main__': main()
