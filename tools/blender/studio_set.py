"""The quiz studio: architecture, seating, rig and desks. Modelled here, lit in Cycles, written to assets/models/studio.glb. No outside assets.
The room is baked twice into its vertices, once by the warm concealed light and once by the cool house light, as linear light under a square root (16 bit);
src/scene/sets/studio.js mixes the two and develops the picture. Desks go along unbaked: they are lit live, with the people.
python studio_set.py [samples] [OUT.glb] [still:<area>]     axes in this file are three.js axes: x right, y up, z to the camera; B() turns them for Blender"""
import bpy, bmesh, sys, math, os, json, struct, random
import numpy as np
from mathutils import Vector as V, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 64
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.abspath(os.path.join(HERE, '..', '..', 'assets', 'models', 'studio.glb')); STILL = sys.argv[3][6:] if len(sys.argv) > 3 else ''
D = math.radians; PI = math.pi; CZ = 1.0; RANGE = 4.0; rnd = random.Random(4)
B = lambda p: V((p[0], -p[2], p[1]))
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = SPP; C.max_bounces = 5; C.diffuse_bounces = 4; C.glossy_bounces = 2; C.sample_clamp_indirect = 4; C.use_adaptive_sampling = False; S.render.threads_mode = 'FIXED'; S.render.threads = 2
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; BG = S.world.node_tree.nodes['Background']; BG.inputs[0].default_value = (0.45, 0.62, 1, 1)

def mat(name, col, rough=0.6, metal=0.0, spec=0.5, vary=False, emit=0.0, thin=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = spec
    if vary: # every board is one of its own
        g = nt.nodes.new('ShaderNodeNewGeometry'); r = nt.nodes.new('ShaderNodeMapRange'); h = nt.nodes.new('ShaderNodeHueSaturation'); r.inputs[3].default_value = 0.62; r.inputs[4].default_value = 1.35; nt.links.new(g.outputs['Random Per Island'], r.inputs[0]); nt.links.new(r.outputs[0], h.inputs['Value']); h.inputs['Color'].default_value = (*col, 1); nt.links.new(h.outputs[0], b.inputs['Base Color'])
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    if thin: t = nt.nodes.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = (col[0] * 2.2, col[1] * 2.0, col[2], 1); x = nt.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = thin; nt.links.new(b.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], nt.nodes['Material Output'].inputs[0])
    return m
WALNUT = mat('walnut', (0.17, 0.082, 0.040), 0.5, vary=True); PLASTER = mat('plaster', (0.30, 0.235, 0.18), 0.9, spec=0.1); BRONZE = mat('bronze', (0.20, 0.13, 0.065), 0.4, 0.85); BRASS = mat('brass', (0.62, 0.36, 0.13), 0.33, 1.0); NIGHT = mat('night', (0.020, 0.036, 0.085), 0.5); COAL = mat('coal', (0.032, 0.034, 0.040), 0.6); STONE = mat('stone', (0.055, 0.056, 0.062), 0.45); FLOOR = mat('floor', (0.062, 0.080, 0.125), 0.9, spec=0.0); CARPET = mat('carpet', (0.022, 0.024, 0.030), 0.95, spec=0.05); STEEL = mat('steel', (0.30, 0.31, 0.33), 0.42, 0.9); BLACK = mat('black', (0.022, 0.022, 0.025), 0.45); DRAPE = mat('drape', (0.035, 0.060, 0.130), 0.95, spec=0.05); SEAT = mat('seat', (0.05, 0.030, 0.026), 0.85); LEAF = mat('leaf', (0.035, 0.085, 0.022), 0.4, vary=False, thin=0.45)
GLOW = mat('glow', (1.0, 0.56, 0.24), emit=2.6); EDGE = mat('edge', (1.0, 0.56, 0.24), emit=0.5); LENS = mat('lens', (1.0, 0.84, 0.62), emit=3.0); EMITS = [(GLOW, 2.6, 0), (EDGE, 0.5, 0), (LENS, 0, 3.0)]

objs = []
def add(node, name, L, m, split=True, toward=None):
    """L: list of (vertices, faces). node: which mesh of the file it ends up in. Closed shapes are turned to face outwards; open ones face the point `toward`, or stay as they are when it is False"""
    vs, fs = [], []
    for v, f in L: n = len(vs); vs += v; fs += [[i + n for i in q] for q in f]
    me = bpy.data.meshes.new(name); me.from_pydata([B(v) for v in vs], [], fs); me.update(); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); me.materials.append(m); o['node'] = node
    b = bmesh.new(); b.from_mesh(me)
    if toward is None: bmesh.ops.recalc_face_normals(b, faces=b.faces[:])
    elif toward:
        q = B(toward); b.normal_update(); bmesh.ops.reverse_faces(b, faces=[f for f in b.faces if f.normal.dot(q - f.calc_center_median()) < 0])
    b.to_mesh(me); b.free()
    for p in me.polygons: p.use_smooth = True
    if split: e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = D(38)
    objs.append(o); return o
def grid(nu, nv, f, closed=False, flip=False):
    vs = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + (0 if closed else 1))]; w = nu if closed else nu + 1; fs = []
    for j in range(nv):
        for i in range(nu): a, b = j * w + i, j * w + (i + 1) % w; q = [a, b, b + w, a + w]; fs.append(q[::-1] if flip else q)
    return vs, fs
def rounded(w, d, r, k=2):
    P = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)):
        for i in range(k + 1): a = D(a0 + 90 * i / k); P.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return P
def pillar(P, y0, y1, n, at):
    """outline P raised from y0 to y1; at(x, d) -> (x, z). Rings crowd towards the ends, where the light changes fastest"""
    ks = [0.5 - 0.5 * math.cos(PI * i / n) for i in range(n + 1)]; vs = []; m = len(P); fs = []
    for k in ks:
        for x, d in P: q = at(x, d); vs.append((q[0], y0 + (y1 - y0) * k, q[1]))
    for j in range(n):
        for i in range(m): a, b = j * m + i, j * m + (i + 1) % m; fs.append([a, a + m, b + m, b])
    return vs, fs + [list(range(m)), [n * m + i for i in range(m)][::-1]]
def plate(P, y, at, rings=5):
    """a flat top over outline P, with rings of vertices so that light can fall on it"""
    vs = []; m = len(P); fs = []
    for j in range(rings): k = 1 - j / rings; vs += [(at(x * k, d * k)[0], y, at(x * k, d * k)[1]) for x, d in P]
    vs.append((at(0, 0)[0], y, at(0, 0)[1])); c = len(vs) - 1
    for j in range(rings - 1): fs += [[j * m + i, (j + 1) * m + i, (j + 1) * m + (i + 1) % m, j * m + (i + 1) % m] for i in range(m)]
    return vs, fs + [[(rings - 1) * m + i, c, (rings - 1) * m + (i + 1) % m] for i in range(m)]
def polar(a, r, cz=CZ): return (math.sin(a) * r, cz - math.cos(a) * r)
def frame(a, r, cz=CZ): ca, sa = math.cos(a), math.sin(a); return lambda x, d: (sa * (r + d) + ca * x, cz - ca * (r + d) + sa * x)
def arcbox(a0, a1, r0, r1, y0, y1, n, cz=CZ, bev=0.012, ny=1):
    """a curved beam: section r0..r1 by y0..y1 with bevelled edges, swept a0..a1"""
    sec = [((r0 + r1) / 2 + x, (y0 + y1) / 2 + y) for x, y in rounded(r1 - r0, y1 - y0, bev, 1)]
    if ny > 1: # more rows up the front
        i = [q for q in range(len(sec)) if sec[q][0] < r0 + 1e-4]; a, b = sec[i[0]], sec[i[-1]]; sec = sec[:i[0] + 1] + [(a[0] + (b[0] - a[0]) * k / ny, a[1] + (b[1] - a[1]) * k / ny) for k in range(1, ny)] + sec[i[-1]:]
    m = len(sec); vs = []; fs = []
    for j in range(n + 1): a = a0 + (a1 - a0) * j / n; vs += [(math.sin(a) * r, y, cz - math.cos(a) * r) for r, y in sec]
    for j in range(n):
        for i in range(m): p, q = j * m + i, j * m + (i + 1) % m; fs.append([p, q, q + m, p + m])
    return vs, fs + [list(range(m))[::-1], [n * m + i for i in range(m)]]
def rod(a, b, r, m=6):
    a, b = V(a), V(b); q = (b - a).to_track_quat('Z', 'Y'); vs = [tuple(p + q @ V((math.cos(2 * PI * i / m) * r, math.sin(2 * PI * i / m) * r, 0))) for p in (a, b) for i in range(m)]; return vs, [[i, (i + 1) % m, (i + 1) % m + m, i + m] for i in range(m)]
def lathe(P, n=20, M=None):
    vs = [(math.cos(2 * PI * i / n) * r, math.sin(2 * PI * i / n) * r, z) for r, z in P for i in range(n)]; fs = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(len(P) - 1) for i in range(n)]
    return ([tuple(M @ V(v)) for v in vs] if M else vs), fs
warm, cool = [], []
def light(group, kind, loc, at, power, col, size=0.3, size2=None, angle=40, blend=0.8):
    l = bpy.data.lights.new('l', kind); l.energy = power; l.color = col; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = B(loc); o.rotation_euler = (B(at) - B(loc)).to_track_quat('-Z', 'Y').to_euler()
    if kind == 'AREA': l.shape = 'RECTANGLE'; l.size = size; l.size_y = size2 or size
    if kind == 'SPOT': l.spot_size = D(angle); l.spot_blend = blend; l.shadow_soft_size = size
    if kind == 'POINT': l.shadow_soft_size = 0.05
    group.append(o); return o
AMBER, STEELC, PEARL = (1.0, 0.50, 0.19), (0.42, 0.66, 1.0), (1.0, 0.83, 0.66)
xyz = lambda p, y: (p[0], y, p[1])

# ---------------------------------------------------------------- walls: leaves of walnut slats standing one behind the other, light hidden in between
def leaf(sl, bk, s, a0, a1, R, y0, top, n=11, pitch=0.205):
    k = max(2, round((a1 - a0) * R / pitch))
    for i in range(k + 1): a = s * (a0 + (a1 - a0) * i / k); sl.append(pillar(rounded(0.062, 0.20, 0.012, 1), y0, top(a), n, frame(a, R)))
    m = max(4, round((a1 - a0) * R / 0.32)); r = R + 0.34; lo, hi = sorted((s * a0, s * a1))
    def f(u, v): a = lo + (hi - lo) * u; return xyz(polar(a, r), y0 + (top(a) - y0) * (0.5 - 0.5 * math.cos(PI * v)))
    bk.append(grid(m, 26, f))
def wall(node, sides, panels, top, power, n=11):
    sl, bk, tr = [], [], []
    for s in sides:
        for a0, a1, R in panels:
            a0, a1 = D(a0), D(a1); leaf(sl, bk, s, a0, a1, R, 0.12, top, n); lo, hi = sorted((s * a0, s * a1)); tr.append(arcbox(lo - 0.006, hi + 0.006, R - 0.14, R + 0.40, 0.0, 0.12, 14)) # plinth
            for a in (a0 - D(0.35), a1 + D(0.35)): tr.append(pillar(rounded(0.05, 0.56, 0.012, 1), 0, top(a) + 0.06, 18, frame(s * a, R + 0.12))) # bronze stiles close every leaf
            k = max(3, round((a1 - a0) * R / 0.7))
            for i in range(k): # hidden strips: up from the plinth, down from the head
                a = s * (a0 + (a1 - a0) * (i + 0.5) / k); p, q = polar(a, R + 0.23), polar(a, R + 0.30); light(warm, 'AREA', xyz(p, 0.16), xyz(q, 2.4), 15 * power, AMBER, 0.55, 0.05); light(warm, 'AREA', xyz(p, top(a) - 0.05), xyz(q, top(a) - 2.4), 9 * power, AMBER, 0.55, 0.05)
    add(node, node + '-slats', sl, WALNUT); add(node, node + '-backs', bk, PLASTER, toward=(0, 3, CZ)); add(node, node + '-trims', tr, BRONZE)
wall('front', (-1, 1), [(21.4, 31.4, 10.55)], lambda a: 6.6, 1)
for node, s in (('left', -1), ('right', 1)): wall(node, (s,), [(108, 119.6, 12.3), (120.4, 132, 12.3)], lambda a: 6.4, 0.8, 9)
# the big screen: the wall splits there. Only its frame is built here, the two halves are live
X, Y0, Y1, ZS = 3.6, 1.5, 5.55, -9.6; box = lambda x0, x1, y0, y1, z0, z1, n=12: pillar(rounded(x1 - x0, z1 - z0, 0.02, 1), y0, y1, n, lambda x, d: ((x0 + x1) / 2 + x, (z0 + z1) / 2 + d))
def beam(x0, x1, y0, y1, z0, z1, n=30): # lies along x
    v, f = pillar(rounded(y1 - y0, z1 - z0, 0.02, 1), 0, 1, n, lambda u, d: (u, d)); return [(x0 + (x1 - x0) * y, (y0 + y1) / 2 + x, (z0 + z1) / 2 + z) for x, y, z in v], [q[::-1] for q in f]
over = []; ovb = []; leaf(over, ovb, 1, D(-20.4), D(20.4), 10.78, 5.95, lambda a: 6.95, 6)
add('front', 'over', over, WALNUT); add('front', 'overback', ovb, PLASTER, toward=(0, 3, CZ)); add('front', 'frame', [beam(-X - 0.16, X + 0.16, Y1, Y1 + 0.16, -9.86, -9.34), beam(-X - 0.16, X + 0.16, Y0 - 0.16, Y0, -9.86, -9.34), box(-X - 0.16, -X, Y0 - 0.16, Y1 + 0.16, -9.86, -9.34), box(X, X + 0.16, Y0 - 0.16, Y1 + 0.16, -9.86, -9.34), beam(-X - 0.2, X + 0.2, Y1 + 0.16, 5.97, -10.1, -9.5)], BRONZE)
def face(u, v): x = -X - 0.2 + (2 * X + 0.4) * u; w = 0.5 + 0.5 * math.cos(x * 2 * PI / 0.24); return (x, 1.34 * v, -9.42 + 0.03 * w ** 3) # ribbed stone under it
add('front', 'under', [grid(248, 5, face)], STONE, toward=(0, 1, 90))
for i in range(9): a = D(-18 + 4.5 * i); light(warm, 'AREA', xyz(polar(a, 11.0), 6.02), xyz(polar(a, 11.08), 7.5), 5, AMBER, 0.8, 0.05)
st, gl = [], [] # three broad steps, a thin line of light under every nosing
for r0, h, a in ((8.75, 0.15, 21), (9.35, 0.30, 19.5), (9.95, 0.45, 18)): a = D(a); st.append(arcbox(-a, a, r0, 10.62, h - 0.15, h, 44)); gl.append(arcbox(-a + 0.01, a - 0.01, r0 - 0.008, r0 + 0.004, h - 0.036, h - 0.024, 44, bev=0.002))
add('front', 'steps', st, STONE); add('front', 'nosing', gl, GLOW)

# ---------------------------------------------------------------- the two shapes you remember: a great brass hoop round the screen, and the show's own exclamation mark, slightly knocked
BULBS = [] # [x, y, z, radius, place along the chase]: drawn live, so that they can run
HC, HR, HZ = 3.45, 4.62, -8.12; hoop = []
def ringat(r, z): return lambda q: (math.sin(q) * r, HC + math.cos(q) * r, z)
HA = PI - math.acos(HC / HR) - 0.012
def swept(sec, n): # a section (r, z) carried round the hoop, floor to floor
    vs = [ringat(HR + r, HZ + z)(-HA + 2 * HA * j / n) for j in range(n + 1) for r, z in sec]; m = len(sec); return vs, [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(n) for i in range(m)]
add('front', 'hoop', [swept([(r + 0.13, z) for r, z in rounded(0.10, 0.34, 0.03, 2)], 96), swept([(r - 0.13, z) for r, z in rounded(0.10, 0.34, 0.03, 2)], 96)], BRASS); add('front', 'hoopbed', [swept(rounded(0.18, 0.2, 0.02, 1), 96)], NIGHT)
nb = 58
for i in range(nb): q = -HA + 0.05 + (2 * HA - 0.1) * i / (nb - 1); BULBS.append((*ringat(HR, HZ + 0.125)(q), 0.042, i / nb * 4))
def sign(O, d, M, rim=0.085, deep=0.13):
    O = np.array(O); t = np.roll(O, -1, 0) - np.roll(O, 1, 0); n = np.stack([t[:, 1], -t[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None]; m = len(O); c = O.mean(0)
    R = [(0.03, -d / 2), (0, -d / 2 + 0.03), (0, d / 2 - 0.03), (0.01, d / 2 - 0.01), (0.03, d / 2), (rim - 0.02, d / 2), (rim, d / 2 - 0.015), (rim, d / 2 - deep)]; f = lambda P, z: [tuple(M @ V((p[0], p[1], z))) for p in P]; ring = lambda a, b: [[i, (i + 1) % m, (i + 1) % m + m, i + m] for i in range(m)]
    shell = (sum([f(O - n * i, z) for i, z in R], []), [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(len(R) - 1) for i in range(m)]); P = O - n * rim; bed = (sum([f(c + (P - c) * k, d / 2 - deep) for k in (1, .75, .5, .25, .001)], []), [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(4) for i in range(m)]); return shell, bed
def capsule(y0, w0, y1, w1, n=16): # a tapering bar with round ends
    return [(math.cos(a) * w1, y1 + math.sin(a) * w1) for a in np.linspace(0, PI, n)] + [(x, y0 + (y1 - y0) * k) for k in (0.75, 0.5, 0.25) for x in [-(w0 + (w1 - w0) * k)]] + [(math.cos(a) * w0, y0 + math.sin(a) * w0) for a in np.linspace(PI, 2 * PI, n)] + [(w0 + (w1 - w0) * k, y0 + (y1 - y0) * k) for k in (0.25, 0.5, 0.75)]
BM = Matrix.Translation((-5.0, 0, -7.55)) @ Matrix.Rotation(0.34, 4, 'Y'); BARM = BM @ Matrix.Translation((0.05, 0.0, 0)) @ Matrix.Rotation(-0.17, 4, 'Z'); DOTM = BM @ Matrix.Translation((0.02, 0.46, 0.04))
bar = sign(capsule(1.60, 0.27, 4.25, 0.56), 0.42, BARM); dot = sign([(math.cos(a) * 0.46, math.sin(a) * 0.46) for a in np.linspace(0, 2 * PI, 41)[:-1]], 0.42, DOTM); face_ = tuple(BM @ V((0, 2, 60)))
add('front', 'bang', [bar[0], dot[0]], BRASS, toward=False); add('front', 'bangbed', [bar[1], dot[1]], NIGHT, toward=face_)
for i in range(9): BULBS.append((*(BARM @ V((0, 1.6 + 2.85 * i / 8, 0.12))), 0.045, 3 - i / 8 * 2))
for s_ in (-1, 1):
    for i in range(6): BULBS.append((*(BARM @ V((s_ * (0.15 + 0.16 * i / 5), 2.85 + 1.5 * i / 5, 0.12))), 0.045, 2 - i / 5))
for i in range(7): a = 2 * PI * i / 6; BULBS.append((*(DOTM @ V((math.cos(a) * 0.23 * (i < 6), math.sin(a) * 0.23 * (i < 6), 0.12))), 0.045, 3.2))
for i in range(14): q = -HA + 0.15 + (2 * HA - 0.3) * i / 13; light(warm, 'POINT', ringat(HR, HZ + 0.32)(q), (0, 0, 0), 5, (1.0, 0.66, 0.34))
for y in (2.0, 3.0, 4.2): light(warm, 'POINT', tuple(BARM @ V((0, y, 0.4))), (0, 0, 0), 7, (1.0, 0.66, 0.34))
light(warm, 'POINT', tuple(DOTM @ V((0, 0, 0.45))), (0, 0, 0), 4, (1.0, 0.66, 0.34)); light(cool, 'SPOT', (-3.4, 6.8, 2), (-5.0, 2.6, -7.5), 700, PEARL, 0.3, angle=26, blend=0.7)
# ---------------------------------------------------------------- audience: five rows either side, round the middle of the stage
TC = -1.2; rows, edge, seats, SEATS = [], [], [], []; rad = lambda i: 6.35 + 0.86 * i; a0r = lambda i: D(43 + 2.3 * i); A1 = D(92)
for s in (-1, 1):
    for i in range(5):
        lo, hi = sorted((s * (a0r(i) - D(1.2)), s * A1)); y = 0.16 + 0.34 * i; rows.append(arcbox(lo, hi, rad(i) - 0.42, rad(i) + 0.47, 0.0, y, 26, cz=TC, ny=2)); edge.append(arcbox(lo + 0.01, hi - 0.01, rad(i) - 0.428, rad(i) - 0.416, y - 0.03, y - 0.02, 26, cz=TC, bev=0.002))
        for j in range(int((A1 - a0r(i)) * rad(i) / 0.60)):
            a = s * (a0r(i) + D(3) + (j + 0.25 * (i % 2)) * 0.60 / rad(i))
            if abs(a) > A1 - D(2): continue
            at = frame(a, rad(i), TC); SEATS.append(xyz(at(0, 0), y)); seats.append(pillar(rounded(0.46, 0.07, 0.03, 1), y + 0.38, y + 0.86, 2, lambda x, d, at=at: at(x, d + 0.25))); seats.append(pillar(rounded(0.46, 0.44, 0.04, 1), y + 0.36, y + 0.45, 1, at))
    lo, hi = sorted((s * D(40.5), s * A1)); rows.append(arcbox(lo, hi, 5.62, 5.72, 0, 0.62, 30, cz=TC, ny=6)); rows.append(arcbox(lo, hi, 5.58, 5.78, 0.62, 0.67, 30, cz=TC)); edge.append(arcbox(lo + 0.004, hi - 0.004, 5.600, 5.612, 0.604, 0.616, 30, cz=TC, bev=0.002))
    for i in range(5): a = s * D(46 + 10 * i); light(warm, 'AREA', xyz(polar(a, 5.57, TC), 0.59), xyz(polar(a, 4.9, TC), 0), 3.0, AMBER, 0.95, 0.03)
add('seating', 'rows', rows, CARPET); add('seating', 'seats', seats, SEAT); add('seating', 'edge', edge, EDGE)
for i in range(5): a = D(-16 + 8 * i); light(warm, 'AREA', xyz(polar(a, 8.72), 0.12), xyz(polar(a, 8.1), 0), 2.5, AMBER, 1.0, 0.03)

# ---------------------------------------------------------------- the wheel's plinth (right) and the chase (left)
W = (6.13, 6.14); F = (-0.942, -0.336); spot = lambda s: (lambda x, d: (s * (W[0] + F[1] * s * x * 1 + F[0] * d), W[1] - F[0] * s * x + F[1] * d)) # x: viewer's right, d: towards the camera
at = spot(1); P = [(x, d) for x, d in rounded(3.0, 1.2, 0.4, 7)]; add('right', 'plinth', [pillar(P, 0.0, 0.17, 4, at)], STONE); add('right', 'plinthtop', [plate([(x * 0.994, d * 0.985) for x, d in P], 0.18, at, 7)], STONE, toward=(W[0], 500, W[1]))
ring = lambda P, k, y0, y1, at: ([xyz(at(x * k, d * k), y) for y in (y0, y1) for x, d in P], [[i, i + len(P), (i + 1) % len(P) + len(P), (i + 1) % len(P)] for i in range(len(P))]); add('right', 'plinthline', [ring(P, 1.004, 0.10, 0.112, at)], GLOW)
at2 = spot(-1); CI = [(math.cos(2 * PI * i / 40) * 0.62, math.sin(2 * PI * i / 40) * 0.62) for i in range(40)]
for e in (-2.6, 2.6): f = (lambda x, d, e=e: at2(x + e, d)); add('left', f'disc{e}', [pillar(CI, 0, 0.05, 1, f)], STONE); add('left', f'disctop{e}', [plate(CI, 0.06, f, 4)], STONE, toward=(-W[0], 500, W[1])); add('left', f'discline{e}', [ring(CI, 1.012, 0.018, 0.034, f)], GLOW)
add('left', 'strip', [([xyz(at2(-1.85 + 3.7 * i / 30, q), 0.012) for i in range(31) for q in (0.035, -0.035)], [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(30)])], GLOW, toward=(-W[0], 500, W[1]))
for i in range(6): p = at2(-1.6 + 0.64 * i, 0); light(warm, 'AREA', xyz(p, 0.05), xyz(p, 1), 1.2, AMBER, 0.5, 0.05)
for i in range(5): q = at(-1.2 + 0.6 * i, 0.63); r = at(-1.2 + 0.6 * i, 1.3); light(warm, 'AREA', xyz(q, 0.1), xyz(r, 0), 1.6, AMBER, 0.6, 0.03)
for s, k in ((1, 1.0), (-1, 1.0)):
    w = (s * W[0], W[1]); light(cool, 'SPOT', (w[0] * 0.55, 7, w[1] - 3), xyz(w, 0.4), 700 * k, PEARL, 0.4, angle=42, blend=0.9); light(cool, 'SPOT', (w[0] * 1.35, 7, w[1] + 2.0), xyz(w, 0), 380 * k, STEELC, 0.3, angle=46, blend=0.9)

# ---------------------------------------------------------------- behind the screen: a dark passage that somebody has let the jungle into
PW, PT, ZE = 3.5, 6.0, -18.0
def tunnel(u, v): # floor to floor over the top
    q = u * (2 * PT + 2 * PW); z = ZS - 0.4 + (ZE - ZS + 0.4) * v
    return (-PW, q, z) if q < PT else (-PW + q - PT, PT, z) if q < PT + 2 * PW else (PW, 2 * PT + 2 * PW - q, z)
add('passage', 'tunnel', [grid(38, 14, tunnel), grid(14, 14, lambda u, v: (-PW + 2 * PW * u, 0.45, ZS - 0.4 + (ZE - ZS + 0.4) * v), flip=True)], COAL, toward=(0, 3, -14))
def blade(root, yaw, pitch, L, w, droop, fold=0.35, n=11): # a long leaf: a midrib that arches over, two halves folded a little along it
    vs = []; p = V(root); a = pitch; side = V((math.cos(yaw), 0, -math.sin(yaw))); fw = V((math.sin(yaw), 0, math.cos(yaw)))
    for i in range(n + 1):
        t = i / n; d = fw * math.cos(a) + V((0, 1, 0)) * math.sin(a); up = V((0, 1, 0)) * math.cos(a) - fw * math.sin(a); h = w * (math.sin(PI * min(1, t * 1.02 + 0.03) ** 0.72) ** 0.8 if t < 1 else 0) + 0.006
        for k in (-1, -0.5, 0, 0.5, 1): vs.append(tuple(p + side * (k * h) + up * (abs(k) * h * fold + 0.02 * math.sin(t * 40) * abs(k) * w)))
        p = p + d * (L / n); a -= droop / n
    return vs, [[j * 5 + i, j * 5 + i + 1, (j + 1) * 5 + i + 1, (j + 1) * 5 + i] for j in range(n) for i in range(4)]
LV = []
for i in range(118):
    z = -10.6 - 7.0 * (i / 118) ** 0.9; s = 1 if i % 2 else -1; k = rnd.random(); q = rnd.random()
    if q < 0.62: root = (s * (3.35 - 0.3 * k), 0.3 + 4.6 * k * k, z); yaw = -s * rnd.uniform(0.5, 1.7); LV.append(blade(root, yaw, rnd.uniform(0.2, 1.1), rnd.uniform(1.3, 2.5), rnd.uniform(0.13, 0.27), rnd.uniform(1.0, 2.2)))
    elif q < 0.84: root = (rnd.uniform(-3.3, 3.3), 5.9, z); LV.append(blade(root, rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.1), rnd.uniform(1.0, 1.9), rnd.uniform(0.12, 0.22), rnd.uniform(0.7, 1.4)))
    else: root = (s * rnd.uniform(2.0, 3.3), 0.42, z); LV.append(blade(root, rnd.uniform(0, 6.3), rnd.uniform(0.9, 1.4), rnd.uniform(0.7, 1.3), rnd.uniform(0.07, 0.14), rnd.uniform(1.0, 1.9)))
add('passage', 'leaves', LV, LEAF, split=False, toward=(0, 3.2, -4))
SKY = mat('sky', (0.55, 0.72, 0.30), emit=0.55); EMITS.append((SKY, 0.55, 0.0)); add('passage', 'end', [grid(12, 10, lambda u, v: (-PW + 2 * PW * u, PT * v, ZE + 0.02))], SKY, toward=(0, 3, 0))
light(warm, 'AREA', (0, 4.6, -17.6), (0, 2.6, -10), 420, (0.74, 0.95, 0.42), 4.5, 3); light(warm, 'SPOT', (1.6, 5.9, -13.4), (-0.8, 0.4, -12.6), 320, (1.0, 0.78, 0.42), 0.3, angle=56); light(warm, 'SPOT', (-2.2, 5.9, -15.6), (0.6, 0.4, -14.8), 280, (0.9, 0.9, 0.45), 0.3, angle=60)
shut = bpy.data.objects.new('shut', bpy.data.meshes.new('shut')); shut.data.from_pydata([B(p) for p in ((-3.7, 0, -9.95), (3.7, 0, -9.95), (3.7, 5.7, -9.95), (-3.7, 5.7, -9.95))], [], [[0, 1, 2, 3]]); shut.data.materials.append(COAL); S.collection.objects.link(shut)

# ---------------------------------------------------------------- drapes in the dark behind it all
def drapes(s, a0, a1): 
    def fold(u, v): a = s * (a0 + u * (a1 - a0)); w = 0.10 * math.sin(a * 176) + 0.05 * math.sin(a * 74 + 1); return xyz(polar(a, 13.6 + w * (1 - 0.5 * v)), 9.5 * v)
    return grid(int((a1 - a0) * 175), 7, fold, flip=s > 0)
for node, s in (('left', -1), ('right', 1)):
    add(node, node + '-drapes', [drapes(s, D(33), D(108)), drapes(s, D(132), D(180))], DRAPE, toward=(0, 4, CZ))
    for i in (0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12): a = s * D(37 + 11 * i); light(cool, 'AREA', xyz(polar(a, 12.9), 0.2), xyz(polar(a, 13.6), 3), 110, (0.20, 0.36, 1.0), 0.55, 0.1)

# ---------------------------------------------------------------- lighting rig
def truss(P, w=0.29, r=0.024):
    L = []; n = len(P); fr = []
    for i in range(n): t = (V(P[min(n - 1, i + 1)]) - V(P[max(0, i - 1)])).normalized(); sd = t.cross(V((0, 1, 0))).normalized(); fr.append([V(P[i]) + sd * (x * w / 2) + V((0, y * w / 2, 0)) for x, y in ((1, 1), (-1, 1), (-1, -1), (1, -1))])
    for i in range(n - 1):
        for k in range(4): L.append(rod(fr[i][k], fr[i + 1][k], r, 5)); a, b = (fr[i][k], fr[i + 1][(k + 1) % 4]) if i % 2 else (fr[i][(k + 1) % 4], fr[i + 1][k]); L.append(rod(a, b, r * 0.5, 4))
    return L
R1, Y1T = 8.35, 5.85; line = lambda x0, x1, y, z, n=32: [(x0 + (x1 - x0) * i / n, y, z) for i in range(n + 1)]
T_ = truss([xyz(polar(D(-60 + 120 * i / 38), R1), Y1T) for i in range(39)]) + truss(line(-9, 9, 7.6, -4.4)) + truss(line(-8, 8, 8.0, -8.6, 28)) + truss(line(-9, 9, 6.9, 4.2))
for x in (-7.0, -2.4, 2.4, 7.0): T_ += [rod((x, 8.1, -8.6), (x, 11, -8.6), 0.012, 4), rod((x, 7.7, -4.4), (x, 11, -4.4), 0.012, 4), rod((x, 7.0, 4.2), (x, 11, 4.2), 0.012, 4)]
for a in (-50, -25, 25, 50): p = polar(D(a), R1); T_.append(rod(xyz(p, Y1T), xyz(p, 11), 0.012, 4))
ARCH = []
for s_ in (-1, 1): # two great arches of truss behind the audience, one inside the other
    for a, r, y0 in ((50, 4.3, 1.6), (78, 3.6, 1.9)):
        c = polar(D(a) * s_, 12.4); u = (math.cos(D(a)), s_ * math.sin(D(a))); P = [(c[0] + math.cos(q) * r * u[0], y0 + math.sin(q) * r, c[1] + math.cos(q) * r * u[1]) for q in np.linspace(-0.42, PI + 0.42, 27)]; T_ += truss(P, w=0.32); ARCH += [P[i] for i in range(4, 24, 3)]
add('rig', 'truss', T_, STEEL)
lamps, lenses, HEADS, GLINT = [], [], [], []
place = lambda p, at: Matrix.Translation(V(p)) @ (V(at) - V(p)).to_track_quat('Z', 'Y').to_matrix().to_4x4()
def moving(p, at): # a moving head: base on the pipe, yoke, round-nosed body
    x, y, z = p; c = (x, y - 0.47, z); M = place(c, at); GLINT.append((*(M @ V((0, 0, 0.21))), 1.0)); lamps.append(lathe([(0.0, -0.2), (0.08, -0.195), (0.125, -0.15), (0.14, -0.06), (0.14, 0.1), (0.15, 0.115), (0.15, 0.2), (0.135, 0.205), (0.125, 0.19)], 18, M)); lenses.append(lathe([(0.002, 0.192), (0.06, 0.192), (0.123, 0.19)], 18, M)); lamps.append(pillar(rounded(0.3, 0.24, 0.03, 1), y - 0.22, y - 0.12, 1, lambda u, d: (x + u, z + d)))
    for s in (-1, 1): lamps.append(pillar(rounded(0.045, 0.14, 0.015, 1), y - 0.55, y - 0.2, 2, lambda u, d: (x + s * 0.175 + u, z + d)))
    lamps.append(rod((x, y - 0.13, z), (x, y + 0.02, z), 0.03, 6)); d = (V(at) - V(c)).normalized(); HEADS.append((V(c) + d * 0.2, V(at)))
def fresnel(p, at): # a theatre lantern with four barn doors
    x, y, z = p; c = (x, y - 0.42, z); M = place(c, at); GLINT.append((*(M @ V((0, 0, 0.18))), 0.8)); lamps.append(lathe([(0.0, -0.24), (0.11, -0.235), (0.14, -0.2), (0.14, 0.1), (0.165, 0.11), (0.165, 0.16), (0.145, 0.165)], 18, M)); lenses.append(lathe([(0.002, 0.13), (0.07, 0.13), (0.145, 0.13)], 18, M))
    for k in range(4):
        a = k * PI / 2; ca, sa = math.cos(a), math.sin(a); q = [(0.17, -0.13, 0.17), (0.17, 0.13, 0.17), (0.27, 0.19, 0.36), (0.27, -0.19, 0.36)]; lamps.append(([tuple(M @ V((ca * (u + o) - sa * v, sa * (u + o) + ca * v, w))) for o in (0, 0.008) for u, v, w in q], [[0, 1, 2, 3], [7, 6, 5, 4]]))
    for s in (-1, 1): lamps.append(rod((x + s * 0.18, y - 0.42, z), (x + s * 0.18, y - 0.12, z), 0.014, 5))
    lamps.append(rod((x - 0.18, y - 0.12, z), (x + 0.18, y - 0.12, z), 0.014, 5)); lamps.append(rod((x, y - 0.12, z), (x, y + 0.05, z), 0.02, 6))
for a in (-47, -36, -25, -13, 0, 13, 25, 36, 47): p = polar(D(a), R1); moving(xyz(p, Y1T - 0.15), (p[0] * 0.55, 0, -1.4 + 0.3 * abs(a) / 47))
for x in (-6.2, -4.4, -3.0, 3.0, 4.4, 6.2): fresnel((x, 7.45, -4.4), (x * 0.45, 1.2, 0.2))
for x in (-5.2, -1.7, 1.7, 5.2): fresnel((x, 7.85, -8.6), (x * 0.8, 1, -3))
for x in (-7.6, -5.6, 5.6, 7.6): fresnel((x, 6.75, 4.2), (x * 1.05, 0.8, 6.4))
for p in ARCH: # small round lamps on the arches, looking at the stage
    M = place(p, (0, 1.2, 0)) @ Matrix.Translation((0, 0, 0.2)); lamps.append(lathe([(0.002, -0.1), (0.09, -0.09), (0.11, 0.0), (0.12, 0.05), (0.105, 0.055)], 14, M)); lenses.append(lathe([(0.002, 0.045), (0.06, 0.045), (0.105, 0.045)], 14, M)); GLINT.append((*(M @ V((0, 0, 0.07))), 0.75))
add('rig', 'lamps', lamps, BLACK); add('rig', 'lenses', lenses, LENS, split=False)
# what the rig does to the room: pools on the deck behind the desks, key light on the stage, a breath of blue from above
for p, q in HEADS: light(cool, 'SPOT', p, q, 900, STEELC if abs(p.x) > 5 else PEARL, 0.12, angle=26, blend=0.9)
light(cool, 'AREA', (-4.5, 6.5, 7), (0, 0.5, -1), 520, PEARL, 2.0); light(cool, 'AREA', (4.5, 6.5, 7), (0, 0.5, -1), 420, PEARL, 2.0); light(cool, 'SPOT', (0, 7.2, 4.2), (0, 0, 0.2), 1500, (1.0, 0.72, 0.46), 0.5, angle=74, blend=1.0)
for s in (-1, 1): light(cool, 'SPOT', (s * 5, 7.4, -4.4), (s * 7.2, 0.8, -4.6), 230, STEELC, 0.3, angle=62, blend=1.0); light(cool, 'SPOT', (s * 9.5, 7.8, -8.6), (s * 6.8, 1.4, -5), 260, STEELC, 0.3, angle=60, blend=1.0)
light(cool, 'AREA', (0, 3.5, -9.3), (0, 0.5, 0), 34, STEELC, 7.0, 3.6) # the screen
# ---------------------------------------------------------------- the deck: a net that is finer near things
rr_ = [0, .5, 1] + [1 + .35 * i for i in range(1, 22)] + [8.35 + .28 * i for i in range(1, 17)] + [13.4, 14.4, 16]; na = 132
add('floor', 'floor', [([(math.sin(2 * PI * i / na) * r, 0.0, CZ - math.cos(2 * PI * i / na) * r) for r in rr_ for i in range(na)], [[j * na + i, (j + 1) * na + i, (j + 1) * na + (i + 1) % na, j * na + (i + 1) % na][::-1] for j in range(len(rr_) - 1) for i in range(na)])], FLOOR, split=False, toward=(0, 900, 0))

# ---------------------------------------------------------------- bake
CAMS = dict(podiums=((0, 2.2, 9), (0, 1.45, 0), 48), wheel=((-1, 2, 3.6), (6.13, 1.75, 6.14), 60), board=((0, 2.2, -.4), (0, 2.75, -9.6), 68), chase=((1, 1.9, 3.6), (-6.13, 1.45, 6.14), 60), gate=((0, 2.5, -1.5), (0, 3.35, -9.6), 66), passage=((0, 3.2, -8.5), (0, 3.1, -18), 75))
def aim(k): p, a, f = CAMS[k]; cam.location = B(p); cam.rotation_euler = (B(a) - B(p)).to_track_quat('-Z', 'Y').to_euler(); cam.data.angle = D(f)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam; S.render.resolution_x = 960; S.render.resolution_y = 540; dg = bpy.context.evaluated_depsgraph_get()
for o in objs:
    o.data = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear()
    for n in ('warm', 'cool'): o.data.color_attributes.new(n, 'FLOAT_COLOR', 'POINT')
def expose(w, c, bg):
    for o in warm: o.hide_render = not w
    for o in cool: o.hide_render = not c
    BG.inputs[1].default_value = bg
    for m, a, b in EMITS: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = a * w + b * c
if STILL: # a look at it through one of the cameras, no baking
    expose(1, 1, 0.02); C.use_denoising = True; S.view_settings.view_transform = 'AgX'
    for k in STILL.split(','): aim(k); shut.hide_render = k in ('gate', 'passage'); S.render.filepath = OUT.replace('.glb', f'-{k}.png'); bpy.ops.render.render(write_still=True); print('still', k, flush=True)
    sys.exit()
S.render.bake.view_from = 'ACTIVE_CAMERA'; S.render.bake.target = 'VERTEX_COLORS'; VIEW = dict(left='chase', right='wheel', passage='passage')
for name, w, c, bg in (('warm', 1, 0, 0), ('cool', 0, 1, 0.02)):
    expose(w, c, bg)
    for o in objs: o.data.color_attributes.active_color_index = o.data.color_attributes.find(name)
    for o in objs:
        aim(VIEW.get(o['node'], 'podiums')); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='COMBINED'); print('baked', name, o.name, flush=True)

# ---------------------------------------------------------------- write the file
def pull(o):
    me = o.data; me.calc_loop_triangles(); n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); pos = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1); idx = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', idx); col = {}
    for k in ('warm', 'cool'): c = np.empty(n * 4, np.float32); me.color_attributes[k].data.foreach_get('color', c); col[k] = np.nan_to_num(c.reshape(-1, 4)[:, :3])
    no = np.empty(n * 3, np.float32); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3); return pos, idx, col, np.stack([no[:, 0], no[:, 2], -no[:, 1]], 1)
def even(idx, c, times): # take the speckle out along the surface
    t = idx.reshape(-1, 3); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); a, b = np.concatenate([e[:, 0], e[:, 1]]), np.concatenate([e[:, 1], e[:, 0]]); n = np.bincount(a, minlength=len(c)).astype(np.float32)[:, None] + 1e-6
    for _ in range(times): s = np.stack([np.bincount(a, c[b, k], minlength=len(c)) for k in range(3)], 1); c = c * 0.5 + s / n * 0.5
    return c
def code(c): q = np.sqrt(np.clip(c, 0, RANGE) / RANGE); return np.concatenate([np.round(q * 65535), np.full((len(c), 1), 65535.)], 1).astype(np.uint16)
SMOOTH = dict(floor=3, truss=0, nosing=0, edge=0, lenses=0, strip=0, plinthline=0)
def pack(node):
    P, I, W_, K, n = [], [], [], [], 0
    for o in objs:
        if o['node'] != node: continue
        p, i, c, _ = pull(o); k = SMOOTH.get(o.name, 1); P.append(p); I.append(i + n); W_.append(code(even(i, c['warm'], k))); K.append(code(even(i, c['cool'], k))); n += len(p); print(node, o.name, len(p), 'vertices', len(i) // 3, 'triangles, light', c['warm'].mean().round(3), c['cool'].mean().round(3), 'max', c['warm'].max().round(2), c['cool'].max().round(2))
    return dict(POSITION=np.concatenate(P), COLOR_0=np.concatenate(W_), _COOL=np.concatenate(K), idx=np.concatenate(I))
r3 = lambda v: [round(float(x), 3) for x in v]
np.save(OUT.replace('.glb', '.npy'), np.array(dict(nodes=[(n, pack(n)) for n in ('floor', 'front', 'seating', 'rig', 'left', 'right', 'passage')], extras=dict(range=RANGE, seats=[r3(s) for s in SEATS], bulbs=[r3(b) for b in BULBS], glints=[r3(g) for g in GLINT], heads=[[r3(p), r3(a)] for p, a in HEADS])), dtype=object), allow_pickle=True); print('done')
