"""Backgrounds, buzzers and plaques for the phones, in two directions: a = on the set, b = close-up.
/tmp/bl/bin/python tools/blender/phone_skins.py [job,job | all] [samples] [scale]   → assets/phone/<job>.webp. One unit = 100 CSS pixels; scale 1 = 3 pixels per CSS pixel"""
import bpy, sys, os, math, random, tempfile
from mathutils import Vector as V, noise
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'assets', 'phone'); os.makedirs(OUT, exist_ok=True); JOB = sys.argv[1] if len(sys.argv) > 1 else 'all'; SPP = int(sys.argv[2]) if len(sys.argv) > 2 else 40; K = float(sys.argv[3]) if len(sys.argv) > 3 else 1
PI = math.pi; rnd = random.Random(7); lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
ME = ['#c4281f', '#2456d6', '#f5b81c', '#1fb39a', '#f6f2ea']; 

def start(w, h, film=True, sky=.12, tone='Khronos PBR Neutral'):
    global S; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_denoising = True; c.max_bounces = 6; c.sample_clamp_indirect = 3; c.adaptive_threshold = .04
    S.render.threads_mode = 'FIXED'; S.render.threads = 4; S.render.film_transparent = film; S.render.resolution_x = int(w * 300 * K); S.render.resolution_y = int(h * 300 * K); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
    S.view_settings.view_transform = tone; S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; b = S.world.node_tree.nodes['Background']; b.inputs[0].default_value = (.35, .45, .8, 1); b.inputs[1].default_value = sky
def cam(w, h, tilt=0, at=(0, 0, 0), persp=0):
    """tilt = degrees from straight above (0) towards the player's side"""
    d = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', d); S.collection.objects.link(o); t = math.radians(tilt); r = 20 if not persp else persp; o.location = V(at) + V((0, -math.sin(t), math.cos(t))) * r; o.rotation_euler = (t, 0, 0); S.camera = o
    if persp: d.sensor_fit = 'HORIZONTAL'; d.angle = 2 * math.atan(w / 2 / persp)
    else: d.type = 'ORTHO'; d.ortho_scale = max(w, h)
    return o
def light(at, size, power, col=(1, 1, 1), to=(0, 0, 0), sy=None):
    d = bpy.data.lights.new('l', 'AREA'); d.size = size; d.energy = power; d.color = col
    d.shape = 'ELLIPSE' if sy else 'DISK'
    if sy: d.size_y = sy
    o = bpy.data.objects.new('l', d); S.collection.objects.link(o); o.location = at; o.rotation_euler = (V(to) - V(at)).to_track_quat('-Z', 'Y').to_euler(); return o
WARM, COOL, AMBER = (1, .74, .46), (.45, .6, 1), (1, .55, .22)
def mat(col, rough=.5, metal=0, coat=0, emit=0, grain=0, bump=0, scale=1, trans=0, ec=None, stretch=(1, 1, 1), spots=None, worn=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs; col = lin(col) if isinstance(col, str) else col; I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .04
    if emit: I['Emission Color'].default_value = (*(ec or col), 1); I['Emission Strength'].default_value = emit
    if trans: I['Subsurface Weight'].default_value = trans; I['Subsurface Radius'].default_value = (.5, .5, .5); I['Subsurface Scale'].default_value = .5
    if grain or bump or worn:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs[3].default_value = stretch; nt.links.new(tc.outputs['Object'], mp.inputs[0]); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .62; nt.links.new(mp.outputs[0], n.inputs['Vector'])
        if grain:
            r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = (*[c * (1 - grain) for c in col], 1); r.color_ramp.elements[1].color = (*[min(1, c * (1 + grain)) for c in col], 1); nt.links.new(n.outputs[0], r.inputs[0]); last = r.outputs[0]
            if spots: # moss, or paint worn off: a second colour where a slow noise is high
                n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = spots[1]; n2.inputs['Detail'].default_value = 8; nt.links.new(tc.outputs['Object'], n2.inputs['Vector']); r2 = nt.nodes.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = spots[2]; r2.color_ramp.elements[1].position = spots[2] + .07; r2.color_ramp.elements[0].color = (0, 0, 0, 1); nt.links.new(n2.outputs[0], r2.inputs[0]); x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; nt.links.new(r2.outputs[0], x.inputs[0]); nt.links.new(last, x.inputs[6]); x.inputs[7].default_value = (*lin(spots[0]), 1); last = x.outputs[2]
            nt.links.new(last, I['Base Color'])
        if bump: q = nt.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = min(1, bump); q.inputs['Distance'].default_value = .05 * max(1, bump); nt.links.new(n.outputs[0], q.inputs['Height']); nt.links.new(q.outputs[0], I['Normal'])
    return m
def brass(r=.24): return mat((.62, .37, .13), r, 1, bump=.1, scale=9, stretch=(1, 1, 1))
def put(o, m, smooth=True, bevel=0, seg=4):
    o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = False
    return o
def mesh(vs, fs): me = bpy.data.meshes.new('x'); me.from_pydata([tuple(v) for v in vs], [], fs); me.update(); o = bpy.data.objects.new('x', me); S.collection.objects.link(o); return o
def rr(w, h, r, k=14):
    P = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(k + 1): a = math.radians(a0 + 90 * i / k); P.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return P
def slab(w, h, r, z0, z1, m, at=(0, 0), bevel=.05):
    P = rr(w, h, r); n = len(P); vs = [(x + at[0], y + at[1], z0) for x, y in P] + [(x + at[0], y + at[1], z1) for x, y in P]; return put(mesh(vs, [list(range(n))[::-1], [i + n for i in range(n)]] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)]), m, bevel=bevel)
def tube(P, r, m, closed=True, res=8):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; s = c.splines.new('POLY'); s.points.add(len(P) - 1); s.use_cyclic_u = closed; s.use_smooth = True
    for q, p in zip(s.points, P): q.co = (*p, 1)
    o = bpy.data.objects.new('t', c); S.collection.objects.link(o); c.materials.append(m); return o
def lathe(prof, m, n=128, at=(0, 0, 0)):
    """prof: (radius, height) from the outside bottom to the middle"""
    vs = [(at[0] + r * math.cos(2 * PI * i / n), at[1] + r * math.sin(2 * PI * i / n), at[2] + z) for r, z in prof for i in range(n)]; return put(mesh(vs, [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(len(prof) - 1) for i in range(n)]), m)
def rope(path, R, m, turns, closed=True, strands=3):
    """path(u) → point; strands wound round it"""
    n = int(turns * 14)
    for k in range(strands):
        P = []
        for i in range(n + (0 if closed else 1)):
            u = i / n; p = V(path(u)); t = (V(path((u + .002) % 1)) - V(path((u - .002) % 1))).normalized(); s = t.cross(V((0, 0, 1))).normalized(); q = s.cross(t); a = 2 * PI * (u * turns + k / strands); P.append(p + (s * math.cos(a) + q * math.sin(a)) * R * .56)
        tube(P, R * .56, m, closed, 5)
def along(P):
    L = [0]
    for a, b in zip(P, P[1:] + P[:1]): L.append(L[-1] + (V(b) - V(a)).length)
    def f(u):
        d = (u % 1) * L[-1]; i = next(j for j in range(len(P)) if L[j + 1] >= d - 1e-9); a, b = V(P[i]), V(P[(i + 1) % len(P)]); return a.lerp(b, (d - L[i]) / max(1e-9, L[i + 1] - L[i]))
    return f
def bulb(at, r, on=2.2): lathe([(r * 1.35, 0), (r * 1.35, r * .4), (r * 1.05, r * .5), (r * 1.02, .0)], brass(.3), 40, at); o = lathe([(r * math.cos(a * PI / 24), r * math.sin(a * PI / 24)) for a in range(13)], mat((1, .8, .52), .3, emit=on, ec=(1, .66, .32)), 40, at); return o
def feather(i):
    """a shadow must run out before the edge of its picture"""
    import numpy as np; a = np.asarray(i).astype(float); h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; d = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / (min(w, h) * .11); al = a[..., 3]; a[..., 3] = np.where((al < 235) & (a[..., :3].max(-1) < 60), al * np.clip(d, 0, 1) ** 1.3, al); from PIL import Image; return Image.fromarray(a.astype('uint8'))
def backlit(i, down):
    """lamps behind frosted glass: white-hot in the middle, amber towards the frame"""
    import numpy as np; from PIL import Image; a = np.asarray(i).astype(float); ys, xs = np.nonzero(a[..., 3] > 200); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; w, h = np.ptp(xs) / 2, np.ptp(ys) / 2
    d = np.clip((np.abs((x - cx) / w) ** 2.6 + np.abs((y - cy) / h) ** 2.6) ** (1 / 2.6), 0, 1.1)[..., None]; hot = np.array([1.13, 1.12, 1.10] if down else [1.2, 1.16, 1.08]); rim = np.array([.98, .74, .42] if down else [1.0, .74, .45]); a[..., :3] = np.clip(a[..., :3] * (hot * (1 - d ** 2.2) + rim * d ** 2.2), 0, 255); return Image.fromarray(a.astype('uint8'))
def shoot(name, q=82, crop=None):
    from PIL import Image
    f = os.path.join(tempfile.gettempdir(), 'ps-%s.png' % name); S.render.filepath = f; bpy.ops.render.render(write_still=True); i = Image.open(f); i = i if S.render.film_transparent else i.convert('RGB'); h = f.replace('-up.', '-house.').replace('-down.', '-house.')
    if name in ('b-big-up', 'b-big-down', 'b-key-up', 'b-key-down'): i = backlit(i, 'down' in name)
    if name.startswith('b-key') and h != f: i = Image.alpha_composite(Image.open(h).convert('RGBA'), i) # an answer key stretches as one picture, so frame and lens go together
    if name in ('inlay', 'a-frame'): # the hole for the enamel, or for a lit face
        from PIL import ImageDraw, ImageChops; m = Image.new('L', [v * 4 for v in i.size], 255); k, w = (.075, .6) if name == 'inlay' else (.108, 3.6); u = m.size[0] / w; ImageDraw.Draw(m).rounded_rectangle([u * k, u * k, m.size[0] - u * k, m.size[1] - u * k], u * (.065 if w < 1 else .112), fill=0); i.putalpha(ImageChops.multiply(i.getchannel('A'), m.resize(i.size, Image.LANCZOS)))
    if i.mode == 'RGBA' and name != 'a-top': i = feather(i)
    i.save(os.path.join(OUT, name + '.webp'), quality=q, method=6, alpha_quality=76)
    if name.startswith('badge'): i.resize((216, 216), Image.LANCZOS).save(os.path.join(OUT, name + '-s.webp'), quality=86, method=6)
    print(name, i.size, os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB', flush=True)
def hold(o): o.is_holdout = True; return o

# ================= A: on the set =================
def slats(w, h, step, m, z=0, deep=.16, x0=0, y0=0, fl=.05):
    n = int(w / step) + 2
    for i in range(n): x = (i - (n - 1) / 2) * step + x0; o = slab(step * .66, h, .03, z, z + deep * (1 + .15 * rnd.random()), m, (x, y0), .03); o.location.y = 0
def a_set():
    """behind the contestant: the slatted wall and the ring of bulbs, lit from the floor and by one lamp from above"""
    start(3.9, 4.8, False, .02); w = 3.9; wood = mat((.16, .072, .034), .38, coat=.25, grain=.55, bump=.25, scale=2.2, stretch=(6, .5, 1)); slats(4.6, 6, .2, wood); put(mesh([(-4, -4, -.02), (4, -4, -.02), (4, 4, -.02), (-4, 4, -.02)], [[0, 1, 2, 3]]), mat((.01, .008, .008), .8))
    c = (0, -.35); R = 1.62; ring = lambda r, z: [(c[0] + r * math.cos(a * PI / 90), c[1] + r * math.sin(a * PI / 90), z) for a in range(180)]
    o = lathe([(R + .2, .3), (R + .2, .5), (R - .2, .5), (R - .2, .3)], mat((.035, .03, .032), .35, .6), 180, (c[0], c[1], 0)); br = brass(.2); tube(ring(R + .2, .52), .045, br); tube(ring(R - .2, .52), .045, br)
    for i in range(26): a = 2 * PI * (i + .5) / 26; bulb((c[0] + R * math.cos(a), c[1] + R * math.sin(a), .5), .062, 5)
    light((0, -3.4, 1.0), 5, 75, AMBER, (0, .5, 0), .5); light((0, 3.6, 3.2), 1.2, 230, (1, .82, .6), (0, -.2, 0)); light((-3, 1, 3), 1, 26, COOL); cam(3.9, 4.8); shoot('a-set', 80)
def a_top():
    """the top of the podium, seen from where you stand: lacquer, brass edge, bulbs along the front"""
    start(3.9, 4.6, True, .10); lac = mat((.060, .026, .017), .30, coat=.35, grain=.6, scale=2, stretch=(1.0, 7, 1)); br = brass(.2); t = 44; cy = -.1; W, H, r = 3.62, 4.7, 1.0
    slab(W, H, r, -.6, 0, lac, (0, cy), .06); P = [(x, y + cy, .0) for x, y in rr(W - .02, H - .02, r, 30)]; tube(P, .05, br); P = [(x, y + cy, .012) for x, y in rr(W - .34, H - .34, r - .17, 30)]; tube(P, .014, br)
    edge = [(x, y + cy, -.30) for x, y in rr(W + .1, H + .1, r + .05, 30)]; f = along(edge); slab(W + .06, H + .06, r + .03, -.52, -.10, mat((.03, .026, .03), .4, .5), (0, cy), .03); tube([(x, y, -.54) for x, y, z in edge], .05, br)
    for i in range(44):
        p = f(i / 44)
        if p.y < -1.0: # bulbs face outwards
            q = f(i / 44 + .001) - f(i / 44 - .001); nrm = V((q.y, -q.x, 0)).normalized(); s = .085; o = bulb((0, 0, 0), s, 4); k = nrm.to_track_quat('Z', 'Y').to_euler()
            for z in S.collection.objects[-2:]: z.location = p; z.rotation_euler = k
    light((0, -2.4, 6), 2.4, 260, (1, .88, .74), (0, .2, 0)); light((0, 6, 2.0), 5, 90, AMBER, (0, 0, 0), .5); light((-3.5, -1, 2.2), 1.4, 30, COOL); light((2.8, 3.4, 1.2), 1.4, 60, AMBER, sy=.4); cam(3.9, 4.6, t, (0, .28, 0)); shoot('a-top', 82)
def a_desk():
    """the front of the podium, for the four answers"""
    start(3.9, 5.2, False, .04); br = brass(.2); wood = mat((.085, .036, .02), .3, coat=.5, grain=.55, bump=.2, scale=2.2, stretch=(6, .4, 1)); slats(4.6, 5.6, .26, wood, deep=.12); put(mesh([(-4, -4, -.02), (4, -4, -.02), (4, 4, -.02), (-4, 4, -.02)], [[0, 1, 2, 3]]), mat((.008, .006, .008), .7))
    y = 2.36; slab(4.4, .36, .02, 0, .3, mat((.03, .025, .028), .35, .5), (0, y), .03)
    for d in (-.2, .2): tube([(-2.3, y + d, .32), (2.3, y + d, .32)], .042, br, False)
    for i in range(12): bulb(((i - 5.5) * .34, y, .3), .078, 4.5)
    light((0, 3.2, 3.6), 3, 210, (1, .82, .6), (0, 0, 0), .8); light((-3, -2, 3), 1.6, 22, COOL); light((0, -3.6, 1), 4, 14, AMBER, (0, -1, 0), .4); cam(3.9, 5.2); shoot('a-desk', 80)
CAPR = 1.16
def dome(m, z, n=40): return lathe([(CAPR, -.35), (CAPR, 0), (CAPR * .995, .05)] + [(CAPR * .985 * math.cos(a * PI / 2 / n) ** .92, .06 + .56 * math.sin(a * PI / 2 / n)) for a in range(n + 1)], m, 160, (0, 0, z))
def well(m1=None):
    br = brass(.17); L = [lathe([(1.66, -.02), (1.66, .1), (1.60, .19), (1.5, .235), (1.42, .22), (1.385, .16), (1.38, .0)], br, 180), lathe([(1.38, .17), (1.34, .15), (1.30, .02), (1.28, -.5), (0, -.5)], mat((.02, .016, .018), .45, .3), 160), lathe([(1.30, .06), (1.285, .1), (1.26, .06)], br, 160)]; return L
def rig_a():
    S.world.node_tree.nodes['Background'].inputs[1].default_value = .3; S.world.node_tree.nodes['Background'].inputs[0].default_value = (1, .86, .74, 1)
    light((-2.6, 5.4, 4.2), 1.7, 230, (1, .93, .84)); light((3.2, 1.2, 2.6), 1.0, 46, AMBER, sy=2.4); light((-3.6, -1.4, 2.2), 1.2, 16, (.8, .86, 1), sy=2.2); light((0, 5, 1.4), 3, 60, (1, .8, .6), sy=.5)
def a_well(): start(3.7, 3.1, True, .16); well(); o = lathe([(2.6, -.03), (1.55, -.03)], mat((0, 0, 0), 1), 60); o.is_shadow_catcher = True; rig_a(); cam(3.7, 3.1, 44, (0, .1, .1)); shoot('a-well', 74)
def cap(i, down):
    start(3.7, 3.1, True, .16); c = lin(ME[i]); [hold(o) for o in well()]; m = mat(c, .2, coat=1, trans=.35, emit=.16 if not down else .5, ec=c); dome(m, .14 if not down else -.17); rig_a(); cam(3.7, 3.1, 44, (0, .1, .1)); shoot('a-cap%d-%s' % (i, 'down' if down else 'up'), 74)
def plaque(name, glass, rim, lit=False):
    start(3.6, .78, True, .55); S.world.node_tree.nodes['Background'].inputs[0].default_value = (.8, .76, .8, 1); slab(3.5, .68, .16, 0, .1, rim(), bevel=.045)
    slab(3.39, .57, .115, .06, .125, glass(), bevel=.02); light((0, 1.6, 2.4), 3.4, 34, (1, .92, .82), sy=.5); light((-2, -1.2, 1.6), 1, 5, COOL); cam(3.6, .78); shoot(name, 74)
def a_bar(): plaque('a-bar', lambda: mat((.010, .020, .062), .55, coat=.22), brass)
def a_frame(): plaque('a-frame', lambda: mat((.010, .020, .062), .55, coat=.22), brass)
def a_slats():
    """the panel below the desk, endless: cut from a-desk, then the same upside down"""
    from PIL import Image; i = Image.open(os.path.join(OUT, 'a-desk.webp')).convert('RGB'); w, h = i.size; i = i.crop((0, int(h * .42), w, int(h * .72))); o = Image.new('RGB', (w, i.height * 2)); o.paste(i, (0, 0)); o.paste(i.transpose(Image.FLIP_TOP_BOTTOM), (0, i.height)); o.save(os.path.join(OUT, 'a-slats.webp'), quality=76, method=6); print('a-slats', o.size)
def a_barlit(): plaque('a-barlit', lambda: mat((.86, .86, .86), .2, coat=1, emit=.12, ec=(1, 1, 1)), brass)
def inlay(): # the brass tray of an answer sign; the enamel in it is CSS, var(--answer-0…3) from ANSWER_LOOKS in src/shared/brand.js
    start(.6, .6, True, .6); slab(.54, .54, .1, 0, .07, brass(.2), bevel=.03); light((-.4, 1.2, 1.6), .7, 8, (1, .95, .9)); cam(.6, .6); shoot('inlay', 88)

def stonemat(c=(.27, .262, .235), moss=.60): return mat(c, .85, grain=.45, bump=1.1, scale=2.6, spots=('#4a5a26', 1.4, moss))
def lump(o, amt, f, seed=0, up=True):
    for v in o.data.vertices: v.co.z += amt * noise.fractal(v.co * f + V((seed, 0, 0)), 1, 2.1, 6, noise_basis='PERLIN_ORIGINAL')
def leafmesh(l, w, bend, m, at, rz, tilt=.3, cut=0):
    n = 18; k = 8; vs = []; fs = []
    for j in range(n + 1):
        u = j / n; hw = w * math.sin(PI * min(1, u ** .8 * .97 + .02)) * (1 - (cut * .5 if cut and (j % 4 == 0) else 0))
        for i in range(k + 1): s = i / k * 2 - 1; vs.append((s * hw, u * l, -bend * u * u * l + abs(s) * hw * .28 + .012 * math.cos(u * 40) * abs(s)))
    for j in range(n):
        for i in range(k): a = j * (k + 1) + i; fs.append([a, a + 1, a + k + 2, a + k + 1])
    o = put(mesh(vs, fs), m); o.location = at; o.rotation_euler = (tilt, 0, rz); return o
def a_stone():
    """the carved handset of the jungle: a slab with an arch cut into it, a rope round the edge, dusk behind and lantern light on it"""
    W, H = 8.44, 3.9; start(W, H, False, .10); n, k = 360, 170; vs = []; X = W + .4; Y = H + .4
    def carve(x, y):
        z = 0; d = max(abs(x) - 1.02, 0) ** 2 + max(abs(y + .35) - .95, 0) ** 2; q = math.hypot(x, max(0, y - .32)) if y > .32 else abs(x); f = 1.12 - q # the niche: an arch
        if y > -1.62 and f > 0: z -= 1.3 * min(1, f / .07)
        elif y > -1.75 and f > -.13 and f < -.06: z -= .07
        e = min(W / 2 - abs(x), H / 2 - abs(y)); z -= .07 * (1 if .33 < e < .39 else 0); z -= .3 * max(0, 1 - e / .1) ** 2; return z
    for j in range(k + 1):
        for i in range(n + 1):
            x = (i / n - .5) * X; y = (j / k - .5) * Y; p = V((x, y, 0)); z = carve(x + .02 * noise.noise(p * 6), y + .02 * noise.noise(p * 6 + V((9, 0, 0))))
            z += .10 * noise.fractal(p * .9, 1, 2, 5) + .035 * noise.fractal(p * 5, .9, 2, 5); vs.append((x, y, z))
    o = mesh(vs, [[j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i] for j in range(k) for i in range(n)]); put(o, stonemat())
    rope(along([(x, y, .10) for x, y in rr(W - .36, H - .36, .34, 10)]), .085, mat((.36, .22, .10), .85, grain=.4, bump=.6, scale=14, stretch=(1, 1, 1)), 92)
    g = put(mesh([(-1.3, -1.8, -1.22), (1.3, -1.8, -1.22), (1.3, 1.7, -1.22), (-1.3, 1.7, -1.22)], [[0, 1, 2, 3]]), mat((.012, .035, .03), .9, emit=.10, ec=(.03, .14, .10)))
    for i in range(11): leafmesh(1.0 + rnd.random() * .5, .22, .3, mat((.012, .05, .025), .5), (rnd.random() * 2.2 - 1.1, -1.75, -1.15 + i * .02), (rnd.random() - .5) * 1.2, .12)
    lf = [mat((.035, .13, .035), .42, coat=.2), mat((.055, .17, .04), .42, coat=.2), mat((.025, .09, .045), .4, coat=.25)]
    for cx, cy, a0 in ((-W / 2, H / 2, -2.3), (W / 2, H / 2, 2.3), (-W / 2, -H / 2, -.75), (W / 2, -H / 2, .75)):
        for i in range(6): a = a0 + (i - 2.5) * .33; leafmesh(.62 + rnd.random() * .42, .15 + .05 * rnd.random(), .35, lf[i % 3], (cx - .05 * math.sin(a), cy, .12 + .06 * i), a, .22)
    light((-4.4, 3.0, 4.6), .8, 170, AMBER, (-1.8, 0, 0)); light((3.4, 3.4, 3.2), .8, 100, (1, .66, .34), (2, 0, 0)); light((0, 4, 6), 5, 150, (.62, .72, 1)); light((0, .9, .6), .5, 9, (1, .75, .4), (0, -.4, -1.2)); cam(W, H); shoot('a-stone', 74)
def a_bowl():
    start(2.3, 2.3, True, .2); o = lathe([(1.0, -.1), (1.02, .05), (.97, .13), (.88, .12), (.82, .0), (.6, -.13), (0, -.17)], stonemat((.13, .12, .10), .72), 180); lump(o, .03, 3)
    rope(lambda u: (1.0 * math.cos(2 * PI * u), 1.0 * math.sin(2 * PI * u), .12), .075, mat((.38, .23, .10), .85, grain=.4, bump=.6, scale=14), 40); s = lathe([(1.5, -.10), (.99, -.10)], mat((0, 0, 0), 1), 60); s.is_shadow_catcher = True
    light((-1.6, 2.2, 3.2), .8, 60, (1, .8, .56)); light((2, -1, 2), 1, 8, COOL); cam(2.3, 2.3); shoot('a-bowl', 84)
def a_knob():
    start(1.3, 1.3, True, .2); w = mat((.30, .13, .045), .3, coat=.6, grain=.5, bump=.12, scale=3, stretch=(1.2, 7, 1)); lathe([(.50, 0), (.56, .12), (.55, .24), (.47, .31), (.44, .295), (.41, .32), (.28, .36), (0, .38)], w, 128); tube([(.45 * math.cos(a * PI / 40), .45 * math.sin(a * PI / 40), .30) for a in range(80)], .012, brass(.3)); s = lathe([(.9, 0), (0, 0)], mat((0, 0, 0), 1), 40); s.is_shadow_catcher = True
    light((-1.2, 1.8, 2.6), .7, 38, (1, .84, .62)); light((1.6, -.6, 1.6), .8, 6, COOL); cam(1.3, 1.3); shoot('a-knob', 74)
def stone_btn(i, down):
    start(2.7, 2.5, True, .2); ringm = stonemat((.12, .11, .095), .66); o = lathe([(1.2, -.2), (1.22, .04), (1.15, .15), (1.04, .14), (.98, .02), (.96, -.5), (0, -.5)], ringm, 180); lump(o, .05, 2.4, 3)
    c = lin(ME[i]); m = mat(c, .55, coat=.3, grain=.22, bump=.55, scale=3.4, spots=('#8a8170', 3.1, .665), emit=.05, ec=c); z = .1 if not down else -.12; b = lathe([(.90, -.4), (.93, 0)] + [(.93 * math.cos(a * PI / 60) ** .7, .40 * math.sin(a * PI / 60)) for a in range(31)], m, 160, (0, 0, z)); lump(b, .045, 1.5, 5)
    s = lathe([(1.6, -.19), (1.1, -.19)], mat((0, 0, 0), 1), 60); s.is_shadow_catcher = True; light((-1.5, 2.4, 3.4), .9, 95, (1, .84, .62)); light((2.6, .2, 1.8), .8, 22, AMBER); light((-2, -2, 2), 1, 9, COOL); cam(2.7, 2.5, 26, (0, 0, .05)); shoot('a-rock%d-%s' % (i, 'down' if down else 'up'), 84)

# ================= B: close-up. A plain curtain that takes the player's colour, and heavy lit keys in dark metal =================
def b_drape():
    start(3.9, 8.44, False, .02, 'Standard'); n, k = 420, 90; vs = []; fs = []
    for j in range(k + 1):
        y = (j / k - .5) * 9.4
        for i in range(n + 1):
            x = (i / n - .5) * 5; g = .5 + .5 * j / k; f = x * 7.5 + .5 * math.sin(x * 2.1 + 1) + .12 * math.sin(y * .7 + x * 2); z = .15 * math.sin(f) + .06 * math.sin(f * 2.1 + y * .25) + .05 * noise.noise(V((x * 3, y * .5, 2))); vs.append((x, y, z))
    for j in range(k):
        for i in range(n): a = j * (n + 1) + i; fs.append([a, a + 1, a + n + 2, a + n + 1])
    o = put(mesh(vs, fs), mat((.80, .80, .80), .75)); o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = .5
    light((0, 5.6, 2.6), .8, 120, (1, .96, .9), (0, 1.4, 0)); light((-3.4, 1.2, 2), .6, 50, (1, 1, 1), (0, 1.2, 0), 3); light((3.2, -1.2, 1.4), .6, 24, (1, 1, 1), (0, -1.5, 0), 3); cam(3.9, 8.44); shoot('b-drape', 74)
GUN = lambda: mat((.17, .175, .19), .3, .9, bump=.12, scale=26, stretch=(1, 1, 1))
CREAM = (.86, .68, .42)
def key_b(name, w, h, r, what, tilt=30, tint=CREAM):
    """housing: metal frame with a dark slot. up / down: the lens on its own, white, takes any colour by multiplication"""
    start(w + .1, h + .1, True, .45); fr = []; g = GUN(); H = .34; t = .15
    P1, P2 = rr(w - .04, h - .04, r + t), rr(w - .04 - 2 * t, h - .04 - 2 * t, r); n = len(P1); vs = [(x, y, 0) for x, y in P1] + [(x, y, H) for x, y in P1] + [(x, y, H) for x, y in P2] + [(x, y, -.4) for x, y in P2]; F = mesh(vs, [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(3) for i in range(n)]); put(F, g, bevel=.045)
    base = slab(w - .1, h - .1, r, -.42, -.38, mat((.004, .004, .005), .5)); W, HH = w - .04 - 2 * t - .06, h - .04 - 2 * t - .06
    if what == 'house':
        tube([(x, y, H + .004) for x, y in rr(w - .04 - 2 * t + .02, h - .04 - 2 * t + .02, r + .01)], .012, mat((.5, .5, .52), .2, 1)); A = rr(w + 2, h + 2, 1); B = rr(w - .2, h - .2, r + .05); k = len(A); s = put(mesh([(x, y, -.02) for x, y in A + B], [[i, (i + 1) % k, (i + 1) % k + k, i + k] for i in range(k)]), mat((0, 0, 0), 1)); s.is_shadow_catcher = True
    else:
        hold(F); hold(base); z = .5 if what == 'up' else .22; m = mat([c * .7 for c in tint], .22, coat=1, emit=.32 if what == 'up' else .7, ec=tint); o = slab(W, HH, r - .03, -.3, z, m, bevel=.10); o.modifiers['b'].segments = 8
        q = slab(W - .34, HH - .34, max(.02, r - .16), z - .02, z + .012, mat([c * .8 for c in tint], .30, coat=1, emit=.42 if what == 'up' else .95, ec=tint), bevel=.012)
    light((-.8 * w / 3, 2.4, 3.6), 1.6, 95 * (w / 3.4), (1, .97, .92), sy=.8); light((w * .8, .5, 1.6), .6, 16, AMBER, sy=2); light((-w * .8, -1, 1.6), .6, 13, COOL, sy=2); cam(w + .1, h + .1, tilt, (0, 0, .2)); shoot(name, 74)
def b_leaves():
    W, H = 8.44, 3.9; start(W, H, False, .10); put(mesh([(-9, -6, -5), (9, -6, -5), (9, 6, -5), (-9, 6, -5)], [[0, 1, 2, 3]]), mat((.01, .05, .035), .9, emit=.5, ec=(.02, .085, .06)))
    lf = [mat((.02, .10, .035), .36, coat=.3), mat((.035, .14, .03), .36, coat=.3), mat((.015, .07, .045), .34, coat=.3), mat((.05, .16, .05), .4, coat=.2)]
    for ring, (z, l, n, inn) in enumerate(((-4, 2.4, 34, 1.0), (-2.6, 2.3, 30, 1.28), (-1.0, 2.0, 26, 1.62))):
        for i in range(n):
            a = 2 * PI * (i + rnd.random() * .6) / n; x = math.cos(a) * W * .5 * inn * .82; y = math.sin(a) * H * .5 * inn * 1.02; leafmesh(l * (.8 + .5 * rnd.random()), .34 + .22 * rnd.random(), .22 + .3 * rnd.random(), rnd.choice(lf), (x * 1.18, y * 1.25, z + rnd.random()), a + PI / 2 + (rnd.random() - .5) * 1.1, .1 + .3 * rnd.random(), cut=rnd.random() < .4)
    for _ in range(9): o = lathe([(.05 * math.cos(a * PI / 12), .05 * math.sin(a * PI / 12)) for a in range(-6, 7)], mat((1, .6, .2), .5, emit=26, ec=(1, .5, .16)), 24, ((rnd.random() - .5) * 7, .3 + rnd.random() * 1.5, -4.4 + rnd.random()))
    light((0, 1.2, -3.6), 2.6, 170, (.55, .9, .62), (0, 0, -8)); light((-3.6, 3.6, 3), 1, 190, AMBER, (-2, 0, -2)); light((3.8, 3.2, 3), 1, 150, (.42, .6, 1), (2, 0, -2)); c = cam(W, H, 0, (0, 0, 0), 11); c.data.dof.use_dof = True; c.data.dof.focus_distance = 11.6; c.data.dof.aperture_fstop = .055; shoot('b-leaves', 72)
def b_ring():
    start(2.3, 2.3, True, .2); lathe([(1.04, -.1), (1.06, .06), (1.0, .14), (.92, .13), (.88, .02), (.5, -.12), (0, -.14)], GUN(), 180); tube([(.955 * math.cos(a * PI / 90), .955 * math.sin(a * PI / 90), .145) for a in range(180)], .012, mat((.6, .6, .62), .2, 1)); s = lathe([(1.5, -.10), (.99, -.10)], mat((0, 0, 0), 1), 60); s.is_shadow_catcher = True
    light((-1.6, 2.2, 3.2), .8, 60, (1, .9, .78)); light((2, -1, 2), 1, 12, COOL); cam(2.3, 2.3); shoot('b-ring', 84)
def b_knob():
    start(1.3, 1.3, True, .2); lathe([(.50, 0), (.57, .1), (.57, .24), (.52, .32), (.44, .33), (.36, .28), (0, .24)], mat((.07, .072, .08), .5, coat=.15), 128)
    for r in (.24, .33): tube([(r * math.cos(a * PI / 40), r * math.sin(a * PI / 40), .27) for a in range(80)], .012, mat((.12, .12, .13), .4))
    s = lathe([(.9, 0), (0, 0)], mat((0, 0, 0), 1), 40); s.is_shadow_catcher = True; light((-1.2, 1.8, 2.6), .7, 44, (1, .92, .8)); light((1.6, -.6, 1.6), .8, 10, COOL); cam(1.3, 1.3); shoot('b-knob', 74)

# ================= your sign, in the place that belongs to your character until the cast has portraits (tools/portraits.mjs) =================
SIGN = ['ring', 'square', 'triangle', 'cross', 'diamond']
def outline(kind, d, R=1.12):
    """corner points of a sign, d further in than its edge"""
    if kind == 'square': q = R * .92 - d; return [(q, q), (-q, q), (-q, -q), (q, -q)]
    if kind == 'diamond': q = R * 1.18 - d * math.sqrt(2); return [(q * .94, 0), (0, q), (-q * .94, 0), (0, -q)]
    if kind == 'triangle': q = R * 1.26 - 2 * d; return [(q * math.sin(a), q * math.cos(a) - .22) for a in (0, -2 * PI / 3, 2 * PI / 3)]
    a, b = R * 1.02 - d, R * .36 - d; return [(a, b), (b, b), (b, a), (-b, a), (-b, b), (-a, b), (-a, -b), (-b, -b), (-b, -a), (b, -a), (b, -b), (a, -b)]
def rounded(P, r, k=8):
    out = []; n = len(P)
    for i in range(n):
        p, a, b = V((*P[i], 0)), V((*P[i - 1], 0)), V((*P[(i + 1) % n], 0)); u, v = (a - p).normalized(), (b - p).normalized(); p0, p1 = p + u * r, p + v * r
        for j in range(k + 1): t = j / k; q = p0 * (1 - t) ** 2 + p * 2 * t * (1 - t) + p1 * t * t; out.append((q.x, q.y))
    return out
def plate(P, z0, z1, m, bevel): n = len(P); return put(mesh([(x, y, z0) for x, y in P] + [(x, y, z1) for x, y in P], [list(range(n))[::-1], [i + n for i in range(n)]] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)]), m, bevel=bevel)
def badge(i, stone=False):
    start(2.9, 2.9, True, .5); S.world.node_tree.nodes['Background'].inputs[0].default_value = (1, .84, .68, 1); kind = SIGN[i]; c = lin(ME[i]); br = stonemat((.15, .14, .12), .62) if stone else brass(.2); en = mat(c, .5, coat=.3, grain=.22, bump=.5, scale=3.4, spots=('#8a8170', 3.1, .655), emit=.04, ec=c) if stone else mat(c, .2, coat=1, emit=.10, ec=c)
    if kind == 'ring':
        O, I = 1.2, .60; W = .24; lathe([(O, 0), (O, .20), (O - .04, .25), (O - W + .04, .25), (O - W, .18), (O - W, 0)], br, 160); lathe([(O - W - .005, .05), (O - W - .01, .21), (O - W - .04, .24), (I + .11, .24), (I + .08, .21), (I + .07, .05)], en, 160); lathe([(I + .08, .0), (I + .08, .22), (I + .04, .25), (I, .22), (I, .0)], br, 120); path = [((O - W / 2) * math.cos(t * PI / 60), (O - W / 2) * math.sin(t * PI / 60), .24) for t in range(120)]; n = 20 # thin, a wide hole, lamps on the rim: it must read as the ring sign, not as a doughnut
    else:
        k = .10 if kind != 'cross' else .07; o = plate(rounded(outline(kind, 0), k * 1.6), 0, .25, br, .045); plate(rounded(outline(kind, .115), k), .1, .30, en, .03); q = [(x, y, .30) for x, y in outline(kind, .345 if kind != 'cross' else .37)]; path = q; n = {'square': 16, 'diamond': 16, 'triangle': 15, 'cross': 0}[kind]
        if kind == 'cross': path = None
    if not stone:
        if path: f = along(path); pts = [f(j / n) for j in range(n)]
        else: pts = [V((x * .39, y * .39, .30)) for x, y in [(j, 0) for j in range(-2, 3)] + [(0, j) for j in (-2, -1, 1, 2)]]
        for p_ in pts: bulb(tuple(p_), .062, 5)
    else:
        for o in list(S.collection.objects):
            if o.type == 'MESH' and not o.modifiers: lump(o, .03, 2.2, i)
    sh = lathe([(3, -.01), (0, -.01)], mat((0, 0, 0), 1), 60); sh.is_shadow_catcher = True
    light((-1.8, 3.0, 3.4), 1.2, 110, (1, .90, .76)); light((2.8, .4, 1.8), .7, 24, AMBER, sy=1.8); light((-2.8, -1.4, 1.8), .8, 8, COOL); cam(2.9, 2.9, 8, (0, 0, .1)); shoot('badge%d%s' % (i, '-stone' if stone else ''), 74)

JOBS = {'a-set': a_set, 'a-top': a_top, 'a-desk': a_desk, 'a-well': a_well, 'a-bar': a_bar, 'a-barlit': a_barlit, 'a-frame': a_frame, 'a-slats': a_slats, 'a-stone': a_stone, 'a-bowl': a_bowl, 'a-knob': a_knob, 'b-drape': b_drape, 'b-leaves': b_leaves, 'b-ring': b_ring, 'b-knob': b_knob}
JOBS['inlay'] = inlay
for i in range(5): JOBS['badge%d' % i] = lambda i=i: badge(i); JOBS['badge%d-stone' % i] = lambda i=i: badge(i, True)
for i in range(5):
    for d in (0, 1): JOBS['a-cap%d-%s' % (i, 'down' if d else 'up')] = lambda i=i, d=d: cap(i, d); JOBS['a-rock%d-%s' % (i, 'down' if d else 'up')] = lambda i=i, d=d: stone_btn(i, d)
for w in ('house', 'up', 'down'): JOBS['b-big-' + w] = lambda w=w: key_b('b-big-' + w, 3.4, 2.5, .42, w); JOBS['b-key-' + w] = lambda w=w: key_b('b-key-' + w, 3.6, .82, .16, w, tilt=16); JOBS['b-sq-house'] = lambda: key_b('b-sq-house', 2.2, 2.2, .5, 'house', tilt=24)
for i in range(5):
    for w in ('up', 'down'): JOBS['b-sq%d-%s' % (i, w)] = lambda i=i, w=w: key_b('b-sq%d-%s' % (i, w), 2.2, 2.2, .5, w, tilt=24, tint=lin(ME[i]))
for j in (JOBS if JOB == 'all' else JOB.split(',')): JOBS[j]() # noqa
