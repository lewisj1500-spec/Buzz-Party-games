"""The studio audience and the camera crew as cut-out pictures: modelled, posed and lit here, drawn as cards by src/scene/sets/studio-crowd.js.
Everything is modelled in this file, no outside assets.
python studio_people.py OUT_DIR [people|crew|test]  ->  OUT_DIR/p_<who>_<pose>.png, crew.png ; studio_pack.py makes the sheet"""
import bpy, sys, math, random, os
from mathutils import Vector as V, Matrix, noise
OUT = sys.argv[1]; WHAT = sys.argv[2] if len(sys.argv) > 2 else 'people'
os.makedirs(OUT, exist_ok=True)

def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 96; c.use_denoising = True; c.max_bounces = 4
    s.render.threads_mode = 'FIXED'; s.render.threads = 2; s.render.film_transparent = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast' if False else 'None'
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (0.02, 0.03, 0.05, 1); s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.35
    return s
def mat(name, col, rough=0.8, metal=0.0, sheen=0.0, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m
class Clay:
    """lumps that are melted into one smooth skin"""
    def __init__(self): self.v = []; self.f = []
    def _add(self, vs, fs): n = len(self.v); self.v += vs; self.f += [[i + n for i in q] for q in fs]
    def ball(self, c, r, rot=None, nu=20, nv=12):
        c = V(c); r = V(r) if hasattr(r, '__len__') else V((r, r, r)); vs, fs = [], []
        for j in range(nv + 1):
            t = math.pi * j / nv
            for i in range(nu):
                a = 2 * math.pi * i / nu; p = V((math.sin(t) * math.cos(a) * r.x, math.sin(t) * math.sin(a) * r.y, math.cos(t) * r.z))
                if rot: p = rot @ p
                vs.append(tuple(c + p))
        for j in range(nv):
            for i in range(nu): a, b = j * nu + i, j * nu + (i + 1) % nu; fs.append([a, a + nu, b + nu, b])
        self._add(vs, fs); return self
    def rod(self, a, b, r0, r1=None, n=7):
        a, b = V(a), V(b); r1 = r0 if r1 is None else r1
        for i in range(n + 1): k = i / n; self.ball(a.lerp(b, k), r0 + (r1 - r0) * k, nu=12, nv=8)
        # solid between the balls
        d = (b - a).normalized(); q = d.to_track_quat('Z', 'Y').to_matrix(); vs, fs = [], []
        for k, r in ((0, r0), (1, r1)):
            for i in range(16): t = 2 * math.pi * i / 16; vs.append(tuple(a.lerp(b, k) + q @ V((math.cos(t) * r, math.sin(t) * r, 0))))
        for i in range(16): j = (i + 1) % 16; fs.append([i, j, j + 16, i + 16])
        fs += [list(range(15, -1, -1)), list(range(16, 32))]; self._add(vs, fs); return self
    def bake(self, name, m, voxel=0.011, smooth=6, bumps=0, scale=9, seed=0, stretch=(1, 1, 1)):
        me = bpy.data.meshes.new(name); me.from_pydata(self.v, [], self.f); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
        s = o.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = 0.5
        if bumps:
            dg = bpy.context.evaluated_depsgraph_get(); e = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = e; no = [v.normal.copy() for v in e.vertices]
            for v, n in zip(e.vertices, no):
                p = V((v.co.x * stretch[0], v.co.y * stretch[1], v.co.z * stretch[2])) * scale + V((seed * 7.3, seed * 3.1, 0)); v.co += n * bumps * (noise.noise(p) + 0.5 * noise.noise(p * 2.3))
            for p in e.polygons: p.use_smooth = True
        o.data.materials.append(m); return o
def ik(a, b, l1, l2, pole):
    a, b, pole = V(a), V(b), V(pole); d = b - a; L = min(d.length, (l1 + l2) * 0.995); u = d.normalized(); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); y = math.sqrt(max(0, l1 * l1 - x * x)); p = (pole - u * pole.dot(u)).normalized(); return a + u * x + p * y, a + u * L

SKIN = {'a': (0.42, 0.24, 0.16), 'b': (0.27, 0.13, 0.075), 'c': (0.09, 0.042, 0.025), 'd': (0.5, 0.3, 0.21)}
# build: shoulder width, bulk, height; hair; top; colours are muted on purpose, it is dark over there
WHO = [
    dict(sh=1.05, bulk=1.05, h=1.02, hair='short', hc=(0.03, 0.018, 0.012), skin='a', top=(0.05, 0.07, 0.11), kind='jacket'),
    dict(sh=0.88, bulk=0.86, h=0.95, hair='long', hc=(0.12, 0.06, 0.03), skin='d', top=(0.16, 0.05, 0.05), kind='knit'),
    dict(sh=1.02, bulk=1.12, h=0.99, hair='bald', hc=(0.05, 0.04, 0.035), skin='c', top=(0.16, 0.16, 0.17), kind='shirt'),
    dict(sh=0.9, bulk=0.95, h=0.96, hair='afro', hc=(0.012, 0.009, 0.008), skin='c', top=(0.16, 0.1, 0.04), kind='knit'),
    dict(sh=0.9, bulk=0.9, h=0.94, hair='bob', hc=(0.25, 0.23, 0.21), skin='d', top=(0.05, 0.09, 0.09), kind='jacket'),
    dict(sh=1.08, bulk=1.0, h=1.05, hair='curl', hc=(0.05, 0.025, 0.012), skin='b', top=(0.09, 0.1, 0.07), kind='shirt'),
    dict(sh=0.87, bulk=0.84, h=0.97, hair='pony', hc=(0.015, 0.01, 0.01), skin='b', top=(0.2, 0.19, 0.17), kind='shirt'),
    dict(sh=1.0, bulk=1.2, h=0.98, hair='side', hc=(0.2, 0.19, 0.18), skin='a', top=(0.07, 0.06, 0.09), kind='knit'),
    dict(sh=0.88, bulk=0.9, h=0.95, hair='bun', hc=(0.06, 0.025, 0.012), skin='a', top=(0.04, 0.05, 0.07), kind='shirt'),
    dict(sh=1.03, bulk=0.95, h=1.03, hair='beard', hc=(0.03, 0.017, 0.01), skin='d', top=(0.12, 0.06, 0.03), kind='jacket'),
]
def person(w, pose, seed, stand=False):
    """faces -Y. Seated: seat at 0.45. Units are metres"""
    R = random.Random(seed); s, bk, H = w['sh'], w['bulk'], w['h']; fem = s < 0.95; z0 = 0.94 if stand else 0.5
    lean = {'idle': R.uniform(-0.02, 0.05), 'clapA': -0.04, 'clapB': -0.05, 'cheer': 0.03, 'work': -0.04}[pose]
    P = lambda x, y, z: V((x, y + lean * (z / 0.5) + 0.0, z0 + z * H))
    side = R.uniform(-0.012, 0.012); tilt = R.uniform(-0.1, 0.1); nod = R.uniform(-0.05, 0.12) if pose == 'idle' else (-0.12 if pose == 'cheer' else 0.02)
    skin = mat('skin', SKIN[w['skin']], 0.5); top = mat('top', w['top'], 0.85, sheen=0.35); hair = mat('hair', w['hc'], 0.42); leg = mat('leg', (0.025, 0.03, 0.045), 0.9)
    # trunk
    t = Clay(); t.ball(P(0, 0, 0.0), (0.175 * bk, 0.125 * bk, 0.13)); t.ball(P(side, 0, 0.17), (0.152 * bk, 0.112 * bk, 0.19)); t.rod(P(0, 0, 0.05), P(side, 0, 0.32), 0.118 * bk, 0.115 * bk); t.ball(P(side, 0, 0.33), (0.165 * bk * (s + 1) / 2, 0.118 * bk, 0.17)); t.ball(P(side, 0.015, 0.42), (0.15 * s, 0.09 * bk, 0.09))
    if fem: t.ball(P(0.062, -0.06, 0.325), (0.066, 0.062, 0.07)); t.ball(P(-0.062, -0.06, 0.325), (0.066, 0.062, 0.07)); t.ball(P(0, -0.055, 0.33), (0.08, 0.055, 0.07))
    if stand: t.ball(P(0, 0.005, -0.03), (0.182 * bk, 0.135 * bk, 0.16)); t.rod(P(0, 0.005, -0.1), P(0, 0, 0.3), 0.135, 0.13)
    if bk > 1.1: t.ball(P(0, -0.05, 0.12), (0.15, 0.13, 0.13))
    drop = 0.0 if pose != 'cheer' else 0.045; sh = {d: P(d * 0.172 * s, 0.015, 0.455 + drop) for d in (1, -1)}; neck = P(side, 0.012, 0.52)
    for d in (1, -1): t.rod(P(d * 0.035, 0.02, 0.525), sh[d], 0.043, 0.06 * (bk + 1) / 2)
    r1 = 0.052 * (0.86 if fem else 1) * (bk + 1) / 2; r2 = r1 * 0.74
    kind = w['kind']; hands = Clay()
    for d in (1, -1):
        if pose == 'idle':
            q = (seed + (d > 0)) % 3; h = P(d * 0.055, -0.27, 0.12) if q < 2 else P(-d * 0.03, -0.2, 0.2); pole = V((d * 0.8, 0.5, -0.5))
            if seed % 4 == 3: h = P(-d * 0.075, -0.165 - 0.03 * (d > 0), 0.24); pole = V((d * 1, -0.1, -0.7)) # folded
        elif pose == 'clapA': h = P(d * 0.105, -0.29, 0.40 + 0.02 * d); pole = V((d * 1, 0.1, -0.9))
        elif pose == 'clapB': h = P(d * 0.022, -0.3, 0.42 + 0.02 * d); pole = V((d * 1, 0.1, -0.9))
        elif pose == 'work': h = V((d * 0.17 + 0.0, -0.4, z0 + 0.33)); pole = V((d * 0.8, 0.3, -0.8))
        else: h = P(d * (0.25 + 0.05 * R.random()), -0.1, 0.86 + 0.07 * R.random()); pole = V((d * 1, 0.1, 0.0))
        el, wr = ik(sh[d], h, 0.275 * H, 0.245 * H, pole); t.rod(sh[d], el, r1 * 1.08, r1 * 0.88, 9); t.rod(el, wr, r1 * 0.88, r2, 9); t.ball(sh[d], r1 * 1.2)
        f = (wr - el).normalized() if pose != 'work' else V((0, -1, 0.1)); hands.rod(wr, wr + f * 0.05, 0.026, 0.032, 4); up = V((0, 0, 1)) if 'clap' in pose else f; k = wr + f * 0.07
        for j in range(4): hands.rod(k, k + (f * 0.6 + up * 0.75).normalized() * 0.085 + V((0, (j - 1.5) * 0.016, 0)) + (V(((j - 1.5) * 0.02, 0, 0)) if pose == 'cheer' else V()), 0.0115, 0.009, 4)
        hands.rod(k, k + (up * 0.5 + V((0, 0.8, 0.2))).normalized() * 0.055, 0.012, 0.01, 3)
    if kind == 'jacket': # collar and lapels stand proud of the chest
        for d in (1, -1): t.rod(P(d * 0.06, 0.045, 0.555), P(d * 0.075, -0.07, 0.5), 0.02, 0.018); t.rod(P(d * 0.075, -0.075, 0.5), P(d * 0.02, -0.135 * bk, 0.24), 0.018, 0.013)
    elif kind == 'shirt':
        for d in (1, -1): t.rod(P(0, 0.06, 0.56), P(d * 0.055, 0.0, 0.55), 0.015); t.rod(P(d * 0.055, 0.0, 0.55), P(d * 0.02, -0.075, 0.5), 0.015)
    else: # a rolled neck
        for i in range(12): a = i * math.pi / 6; b = a + math.pi / 6; t.rod(P(math.cos(a) * 0.062, 0.012 + math.sin(a) * 0.062, 0.535), P(math.cos(b) * 0.062, 0.012 + math.sin(b) * 0.062, 0.535), 0.017, n=2)
    parts = [t.bake('top', top, 0.0105, 5, bumps=0.007, scale=11, seed=seed, stretch=(1, 1, 0.6)), hands.bake('hands', skin, 0.0065, 3)]
    g = Clay()
    for d in (1, -1):
        hp = P(d * 0.085, 0, -0.02)
        if stand: kn = V((d * 0.1, -0.02, 0.5)); ft = V((d * 0.11, 0.03, 0.09)); g.rod(hp, kn, 0.083 * bk, 0.056, 9); g.rod(kn, ft, 0.056, 0.047, 9); g.ball((d * 0.115, -0.05, 0.05), (0.045, 0.125, 0.045))
        else: kn = V((d * 0.13, -0.43, 0.5)); g.rod(hp, kn, 0.085 * bk, 0.06, 9); g.rod(kn, V((d * 0.13, -0.42, 0.08)), 0.056, 0.045, 9); g.ball((d * 0.13, -0.47, 0.05), (0.045, 0.12, 0.045))
    parts.append(g.bake('legs', leg, 0.013, 4))
    # head: skull, jaw, features; its own frame so it can turn
    M = Matrix.Translation(P(side * 1.5, -0.012, 0.572)) @ Matrix.Rotation(nod, 4, 'X') @ Matrix.Rotation(tilt, 4, 'Y') @ Matrix.Rotation(R.uniform(-0.25, 0.25), 4, 'Z')
    k = 1.03 if fem else 1.08; h = Clay(); A = lambda x, y, z: (x * k, y * k, z * k)
    h.ball(A(0, 0.012, 0.125), A(0.077, 0.096, 0.095)).ball(A(0, -0.025, 0.075), A(0.064, 0.072, 0.075)).ball(A(0, -0.045, 0.028), A(0.043, 0.045, 0.034)); h.rod(A(0, 0.022, 0.06), A(0, 0.03, -0.09), 0.05 * (0.86 if fem else 1.03), 0.056)
    h.rod(A(0, -0.094, 0.103), A(0, -0.113, 0.07), 0.009, 0.0145, 4); h.ball(A(0, -0.092, 0.036), A(0.022, 0.009, 0.0065)).ball(A(0, -0.088, 0.027), A(0.02, 0.01, 0.0075)); h.ball(A(0, -0.081, 0.115), A(0.05, 0.012, 0.011))
    for d in (1, -1): h.ball(A(d * 0.077, 0.012, 0.085), A(0.009, 0.019, 0.031)); h.ball(A(d * 0.04, -0.068, 0.07), A(0.022, 0.016, 0.018))
    o = h.bake('head', skin, 0.0055, 5); o.matrix_world = M; parts.append(o)
    q = Clay(); kind = w['hair']; bump, hs = 0.007, 26; st = (1, 1, 0.35)
    cap = lambda a=0.0, r=(0.084, 0.104, 0.102): q.ball(A(0, 0.022, 0.134 + a), A(*r))
    if kind in ('short', 'beard', 'side'):
        cap(); q.ball(A(0, 0.05, 0.1), A(0.078, 0.075, 0.085)); q.ball(A(0.02 if kind == 'side' else 0, -0.045, 0.188), A(0.065, 0.05, 0.03))
        if kind == 'beard': q.ball(A(0, -0.055, 0.016), A(0.055, 0.046, 0.034)); [q.rod(A(d * 0.07, -0.005, 0.07), A(d * 0.045, -0.06, 0.02), 0.013) for d in (1, -1)]
    elif kind == 'bald': [q.ball(A(d * 0.07, 0.04, 0.09), A(0.012, 0.04, 0.025)) for d in (1, -1)]; bump = 0.002; q.ball(A(0, 0.09, 0.07), A(0.05, 0.02, 0.028))
    elif kind == 'long':
        cap(0.004, (0.09, 0.108, 0.104)); st = (1.6, 1.6, 0.16); bump = 0.009
        for i in range(9): a = math.pi * (i / 8) ; x, y = math.cos(a) * 0.078, 0.02 + math.sin(a) * 0.075; q.rod(A(x, y, 0.13), A(x * 1.12, y * 1.1 + 0.005, -0.1 - 0.05 * math.sin(a)), 0.027, 0.019, 9)
    elif kind == 'bob':
        cap(0.004, (0.091, 0.11, 0.104)); st = (1.6, 1.6, 0.16)
        for i in range(9): a = math.pi * (i / 8); x, y = math.cos(a) * 0.08, 0.01 + math.sin(a) * 0.08; q.rod(A(x, y, 0.13), A(x * 1.13, y * 1.1, 0.0), 0.027, 0.026, 6)
        q.ball(A(0.02, -0.068, 0.172), A(0.06, 0.03, 0.025))
    elif kind == 'afro': q.ball(A(0, 0.03, 0.155), A(0.135, 0.135, 0.125)); bump = 0.018; hs = 30; st = (1, 1, 1)
    elif kind == 'curl':
        cap(0.012, (0.093, 0.112, 0.105)); bump = 0.022; hs = 22; st = (1, 1, 1); q.ball(A(0, -0.05, 0.2), A(0.07, 0.05, 0.035))
    elif kind == 'pony': cap(); q.rod(A(0, 0.115, 0.17), A(0, 0.16, 0.12), 0.03, 0.03); q.rod(A(0, 0.16, 0.12), A(0.02, 0.15, -0.06), 0.03, 0.012, 9); st = (1.6, 1.6, 0.2)
    elif kind == 'bun': cap(); q.ball(A(0, 0.095, 0.222), A(0.046, 0.046, 0.042)); st = (1.6, 1.6, 0.3)
    # hair must not cover the face: push it back behind the hairline
    o = q.bake('hair', hair, 0.007, 3, bumps=bump, scale=hs, seed=seed, stretch=st)
    for v in o.data.vertices:
        x, y, z = v.co / k
        if kind != 'bald' and not (kind == 'beard' and z < 0.075) and y < -0.045 and z < 0.165: v.co.y += (-0.045 - y) * k * min(1, (0.165 - z) / 0.03)
    o.matrix_world = M; parts.append(o); return parts, M
def area(loc, at, size, watts, col, shape='RECTANGLE', size2=None):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = watts; l.color = col; l.shape = shape; l.size = size; l.size_y = size2 or size; o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def camera(loc, at, width, w, h):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); s.camera = o; s.render.resolution_x = w; s.render.resolution_y = h; c.ortho_scale = max(width, width * h / w)
WARM, COOL = (1.0, 0.58, 0.27), (0.5, 0.72, 1.0)
def lights(k=1.0):
    # the wall behind them glows, a cool lamp hangs over the back row, and a little of the stage comes back
    area((0.6, 2.4, 1.5), (0, 0, 1.0), 2.6, 420 * k, WARM, size2=1.6); area((1.5, 1.6, 3.2), (0, 0, 1.0), 0.9, 230 * k, COOL); area((-1.9, 0.9, 2.2), (0, 0, 1.05), 0.7, 130 * k, WARM); area((2.0, -3.0, 1.9), (0, 0, 1.0), 2.0, 26 * k, (1, 0.82, 0.62))
def turn(parts, a):
    M = Matrix.Rotation(a, 4, 'Z')
    for o in parts: o.matrix_world = M @ o.matrix_world
if __name__ == '__main__' and WHAT in ('people', 'test'):
    poses = ['idle', 'clapA', 'clapB', 'cheer']; todo = [(i, p) for i in range(10) for p in poses] if WHAT == 'people' else [(1, 'idle'), (0, 'clapA'), (5, 'cheer'), (3, 'idle')]
    for i, p in todo:
        f = f'{OUT}/p_{i}_{p}.png'
        if WHAT == 'people' and os.path.exists(f): continue
        s = clean(); parts, M = person(WHO[i], p, i + 1); turn(parts, math.radians(28 + (i * 37 % 5) * 6)); lights(); camera((0, -6, 1.45), (0, 0, 1.1), 1.2, 384, 512); s.render.filepath = f; bpy.ops.render.render(write_still=True)
def box(name, c, size, m, bev=0.012, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; o.data.materials.append(m); o.name = name
    if rot: o.rotation_euler = rot
    return o
def tube(a, b, r, m, r2=None):
    a, b = V(a), V(b); bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); w = o.modifiers.new('b', 'BEVEL'); w.width = min(0.006, r * 0.2); w.segments = 2; bpy.ops.object.shade_auto_smooth(angle=0.7); o.data.materials.append(m); return o
if __name__ == '__main__' and WHAT == 'crew':
    # a camera on its pedestal with somebody behind it, looking along -Y
    s = clean(); s.cycles.samples = 160; who = dict(sh=1.02, bulk=1.0, h=1.0, hair='short', hc=(0.02, 0.013, 0.01), skin='a', top=(0.018, 0.019, 0.022), kind='shirt')
    parts, M = person(who, 'work', 4, stand=True); black = mat('black', (0.018, 0.019, 0.021), 0.42); metal = mat('metal', (0.16, 0.165, 0.17), 0.32, 1.0); rub = mat('rub', (0.012, 0.012, 0.013), 0.8); glass = mat('glass', (0.02, 0.025, 0.04), 0.06); red = mat('red', (0.9, 0.05, 0.02), 0.4, emit=5.0); scr = mat('scr', (0.25, 0.4, 0.6), 0.4, emit=0.5)
    for d in (1, -1): h = Clay(); h.ball((d * 0.088, 0.0, 0.0), (0.022, 0.04, 0.045)); o = h.bake('phones', rub, 0.005, 2); o.matrix_world = M @ Matrix.Translation((0, 0.012, 0.09)); parts.append(o)
    h = Clay(); [h.ball((math.cos(a / 14 * math.pi) * 0.094, 0.012, 0.115 + math.sin(a / 14 * math.pi) * 0.118), 0.011) for a in range(15)]; h.rod((0.09, -0.01, 0.07), (0.05, -0.115, 0.03), 0.004, n=16); o = h.bake('band', rub, 0.004, 1); o.matrix_world = M; parts.append(o)
    y = -0.72; Z = 1.36
    tube((0, y, 0.24), (0, y, 0.86), 0.15, black); tube((0, y, 0.86), (0, y, 1.1), 0.075, metal); tube((0, y, 0.25), (0, y, 0.31), 0.24, black); [box('leg', (math.sin(a) * 0.22, y + math.cos(a) * 0.22, 0.17), (0.1, 0.46, 0.09), black, 0.02, (0, 0, -a)) for a in (0, 2.094, 4.189)]
    for a in (0, 2.094, 4.189):
        for q in (-0.05, 0.05): tube((math.sin(a) * 0.42 + math.cos(a) * q - 0.018, y + math.cos(a) * 0.42 - math.sin(a) * q, 0.07), (math.sin(a) * 0.42 + math.cos(a) * q + 0.018, y + math.cos(a) * 0.42 - math.sin(a) * q, 0.07), 0.068, rub)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.27, minor_radius=0.014, location=(0, y, 0.93), major_segments=60); bpy.context.object.data.materials.append(rub); bpy.ops.object.shade_smooth()
    box('head', (0, y, 1.15), (0.17, 0.2, 0.1), black, 0.02); box('plate', (0, y, 1.215), (0.13, 0.42, 0.03), metal, 0.006)
    box('body', (0, y + 0.02, Z + 0.02), (0.17, 0.46, 0.25), black, 0.02); box('grip', (0, y - 0.02, Z + 0.185), (0.035, 0.26, 0.03), black, 0.012); box('lens', (0, y - 0.44, Z + 0.01), (0.23, 0.5, 0.23), black, 0.03); tube((0, y - 0.68, Z + 0.01), (0, y - 0.74, Z + 0.01), 0.125, rub, 0.13); tube((0, y - 0.735, Z + 0.01), (0, y - 0.745, Z + 0.01), 0.105, glass); box('hood', (0, y - 0.78, Z + 0.01), (0.29, 0.13, 0.22), rub, 0.012)
    box('finder', (0, y + 0.16, Z + 0.27), (0.23, 0.05, 0.15), black, 0.012, (0.15, 0, 0)); box('picture', (0, y + 0.187, Z + 0.27), (0.195, 0.004, 0.115), scr, 0.001, (0.15, 0, 0)); box('tally', (0, y - 0.05, Z + 0.225), (0.05, 0.03, 0.022), red, 0.004)
    for d in (1, -1): tube((d * 0.06, y + 0.1, 1.17), (d * 0.18, -0.36, 1.27), 0.011, metal); tube((d * 0.18, -0.4, 1.28), (d * 0.18, -0.28, 1.25), 0.018, rub)
    everything = [o for o in s.objects if o.type == 'MESH']; bpy.context.view_layer.update(); R = Matrix.Rotation(math.radians(62), 4, 'Z'); S0 = Matrix.Translation((-0.62, 0, 0))
    for o in everything: o.matrix_world = R @ Matrix.Translation((0, 0.62, 0)) @ o.matrix_world
    area((-0.5, 3.0, 2.2), (0, 0, 1.0), 2.6, 260, WARM, size2=2.4); area((2.6, 1.3, 3.0), (0, 0, 1.1), 0.8, 190, COOL); area((-2.4, 0.5, 2.6), (0, 0, 1.2), 0.8, 60, WARM); area((1.0, -3.5, 2.2), (0, 0, 1.0), 2.0, 12, (1, 0.85, 0.7))
    camera((0.02, -6, 1.15), (0.02, 0, 0.98), 2.3, 1024, 1024); s.render.filepath = f'{OUT}/crew.png'; bpy.ops.render.render(write_still=True)
