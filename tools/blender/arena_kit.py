# Shared workshop for the jungle arenas: noise, rocks, bark, plants, materials, light, the camera, and the way a Cycles
# picture is turned into a light .glb. Everything here is modelled by code; no downloaded material.
# The light the game shows is set afterwards by arena_light.py (read its first lines): arena_*.py alone gives shapes and a plain first light.
# Blender axes: x right, y away from the camera, z up. three.js: x, z = -y, y = z.
import warnings; warnings.filterwarnings('ignore')
import bpy, bmesh, math, os, sys, json, struct, io, time
import numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.environ.get("ARENA_OUT") or os.path.join(ROOT, "assets", "models")
TMP = os.environ.get('ARENA_TMP', '/tmp/arena')
os.makedirs(TMP, exist_ok=True); os.makedirs(OUT, exist_ok=True)
PI = math.pi
rng = np.random.default_rng(7)
def seed(n):
    global rng; rng = np.random.default_rng(n)
def rr(a, b, n=None): return rng.uniform(a, b, n)

# ---------------------------------------------------------------- noise
def _h(ix, iy, iz):
    n = (ix.astype(np.uint32) * np.uint32(374761393) + iy.astype(np.uint32) * np.uint32(668265263) + iz.astype(np.uint32) * np.uint32(2147483647 ^ 0x5bd1e995))
    n = (n ^ (n >> np.uint32(13))) * np.uint32(1274126177); n = n ^ (n >> np.uint32(16)); return (n & np.uint32(0xffffff)).astype(np.float32) / 0xffffff
def noise(p):
    """smooth value noise, -1..1, p (n,3)"""
    p = np.asarray(p, dtype=np.float64); i = np.floor(p).astype(np.int64); f = (p - i).astype(np.float32); f = f * f * f * (f * (f * 6 - 15) + 10)
    x, y, z = i[..., 0], i[..., 1], i[..., 2]; r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2]); r = r + w * _h(x + a, y + b, z + c)
    return r * 2 - 1
def fbm(p, oct=4, gain=.5, lac=2.03):
    p = np.asarray(p, dtype=np.float64); a, s, t = 1., 0., 0.
    for k in range(oct): s = s + a * noise(p + 17.3 * k); t += a; a *= gain; p = p * lac
    return s / t
def ridged(p, oct=4): 
    p = np.asarray(p, dtype=np.float64); a, s, t = 1., 0., 0.
    for k in range(oct): s = s + a * (1 - 2 * np.abs(noise(p + 9.1 * k))); t += a; a *= .5; p = p * 2.1
    return s / t
def P3(x, y, z=0.): x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); return np.stack([x, y, np.broadcast_to(np.asarray(z, float), x.shape)], -1)
def sstep(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def unit(v): v = np.asarray(v, float); return v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))

# ---------------------------------------------------------------- meshes
def mesh(name, V, F, mat=None, uv=None, attr=None, smooth=True):
    """F: (n,3) or (n,4) or a list of both. uv, attr per vertex"""
    Fs = F if isinstance(F, list) else [F]; Fs = [np.asarray(f, np.int32) for f in Fs if len(f)]
    me = bpy.data.meshes.new(name); V = np.asarray(V, np.float32); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
    idx = np.concatenate([f.ravel() for f in Fs]); tot = np.concatenate([np.full(len(f), f.shape[1], np.int32) for f in Fs]); st = np.concatenate([[0], np.cumsum(tot)[:-1]]).astype(np.int32)
    me.loops.add(len(idx)); me.loops.foreach_set('vertex_index', idx); me.polygons.add(len(tot)); me.polygons.foreach_set('loop_start', st)
    try: me.polygons.foreach_set('loop_total', tot)
    except Exception: pass
    if uv is not None: l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.asarray(uv, np.float32)[idx].ravel())
    for k, a in (attr or {}).items(): x = me.attributes.new(k, 'FLOAT', 'POINT'); x.data.foreach_set('value', np.asarray(a, np.float32).ravel())
    me.update(calc_edges=True); me.validate()
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    if mat: 
        for m in (mat if isinstance(mat, (list, tuple)) else [mat]): me.materials.append(m)
    return me
def put(me, at=(0, 0, 0), rot=(0, 0, 0), s=1., layer=None, name=None):
    """layer None: decided later by place(); 'low': drawn into the ground picture; 'gobo': only casts shade; any other: its own picture"""
    o = bpy.data.objects.new(name or me.name, me); o.location = at; o.rotation_euler = rot; o.scale = (s, s, s) if np.isscalar(s) else s; bpy.context.scene.collection.objects.link(o)
    if layer: o['L'] = layer
    return o
def grid(nu, nv, wrap=False):
    """quads of a (nv, nu) grid of points, row by row"""
    u = np.arange(nu if wrap else nu - 1); v = np.arange(nv - 1); U, W = np.meshgrid(u, v); a = W * nu + U; b = W * nu + (U + 1) % nu; return np.stack([a, b, b + nu, a + nu], -1).reshape(-1, 4)
def join(parts):
    """[(V, F, uv, lv)] -> one"""
    V, F, U, A, n = [], [], [], [], 0
    for q in parts: V.append(q[0]); F.append(np.asarray(q[1]) + n); U.append(q[2]); A.append(np.broadcast_to(q[3], len(q[0]))); n += len(q[0])
    return np.concatenate(V), np.concatenate(F), np.concatenate(U), np.concatenate(A)
def ico(sub):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); V = np.array([v.co[:] for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); return V, F
_ico = {}
def boulder(name, mat, sd, size=(1, 1, .7), chops=11, rough=.075, sub=6):
    """river-worn rock: a ball, cut by soft planes, then weathered"""
    if sub not in _ico: _ico[sub] = ico(sub)
    V, F = _ico[sub]; V = V.copy(); g = np.random.default_rng(sd); V *= 1 + .22 * fbm(V * .9 + sd, 2)[:, None]
    for k in range(chops):
        n = unit(g.normal(size=3) * [1, 1, .8]); d = g.uniform(.62, .9); q = V @ n - d; V -= n * (np.logaddexp(0, q * 38) / 38 * .92)[:, None]
    n = unit(V); V += n * (rough * fbm(V * 3.1 + sd, 5) + rough * .45 * ridged(V * 2.3 + sd * 2, 3))[:, None]; V *= np.asarray(size); return mesh(name, V, F, mat)
def block(name, mat, size, sd, r=.05, wear=.02, chips=5, n=26):
    """a dressed stone, bevelled, chipped and worn"""
    g = np.random.default_rng(sd); h = np.asarray(size) / 2; Vs, Fs, c = [], [], 0; t = np.tanh(np.linspace(-1.5, 1.5, n)) / np.tanh(1.5)
    for ax in range(3):
        for s in (-1, 1):
            A, B = np.meshgrid(t, t); q = np.zeros((n * n, 3)); q[:, ax] = s; q[:, (ax + 1) % 3] = A.ravel() * s; q[:, (ax + 2) % 3] = B.ravel(); Vs.append(q); Fs.append(grid(n, n) + c); c += n * n
    V = np.concatenate(Vs) * h; F = np.concatenate(Fs); r = min(r, h.min() * .9); c = np.clip(V, -h + r, h - r); V = c + unit(V - c) * r
    for k in range(chips):
        s = g.choice([-1, 1], 3); m = unit(s * g.uniform(.25, 1, 3)); top = (m * s * h).sum(); q = V @ m - top * g.uniform(.86, .985); V -= m * (np.logaddexp(0, q * 60) / 60 * .92)[:, None]
    w = V + sd * 3.7; V = V + unit(V / h) * (wear * fbm(w * 2.2, 3) + wear * .6 * fbm(w * 9, 3))[:, None]; V += .02 * h.min() * np.stack([noise(w * .7), noise(w * .7 + 50), noise(w * .7 + 90)], -1)
    bm = bmesh.new(); me = mesh(name, V, F, mat); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); return me
def spline(pts, n):
    """Catmull-Rom through points (any width), n samples"""
    p = np.asarray(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); m = len(p) - 3; t = np.linspace(0, m - 1e-6, n); i = t.astype(int); f = (t - i)[:, None]; a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    return .5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f ** 3)
def tube(pts, rad, n=80, m=20, ridge=.12, sd=0, flat=1., lumps=.1):
    """bark or root: spline with a radius per point, ridged along its length. -> V, F, uv, lv"""
    q = spline(np.column_stack([pts, rad]), n); c, R = q[:, :3], np.maximum(.004, q[:, 3]); T = unit(np.gradient(c, axis=0)); up = np.array([0, 0, 1.]); A = np.zeros_like(T); a = unit(np.cross(T[0], up if abs(T[0, 2]) < .9 else [1, 0, 0]))
    for i in range(n): a = unit(a - T[i] * (a @ T[i])); A[i] = a
    B = np.cross(T, A); th = np.arange(m) / m * 2 * PI; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); TT, LL = np.meshgrid(th, L); ci = np.stack([np.cos(TT) * 2.2, np.sin(TT) * 2.2, LL * .55 + sd * 7], -1)
    k = 1 + ridge * ridged(ci * 1.1, 4) + lumps * fbm(np.stack([np.cos(TT), np.sin(TT), LL * 1.3 + sd], -1), 3); RR = R[:, None] * k
    V = c[:, None] + A[:, None] * (np.cos(TT) * RR)[..., None] + B[:, None] * (np.sin(TT) * RR * flat)[..., None]; uv = np.stack([TT / (2 * PI) * m / 8, LL], -1); return V.reshape(-1, 3), grid(m, n, True), uv.reshape(-1, 2), rng.random()

# ---------------------------------------------------------------- leaves and plants. uv: across -1..1, along 0..1; lv: tint of this leaf
def leaf(at, yaw, pitch, L, W, prof, droop=.6, fold=.25, wave=.0, lobe=0., n=12, m=3, roll=0., tint=None):
    """one blade that starts at `at`, heads up by pitch and bends down along its length"""
    v = np.linspace(0, 1, n); u = np.linspace(-1, 1, 2 * m + 1); a = pitch - droop * v ** 1.3 * 1.6; dx = np.concatenate([[0], np.cumsum(np.cos((a[1:] + a[:-1]) / 2))]) / (n - 1); dz = np.concatenate([[0], np.cumsum(np.sin((a[1:] + a[:-1]) / 2))]) / (n - 1)
    w = prof(v) * W / 2; U, VV = np.meshgrid(u, v); X = dx[:, None] * L - lobe * L * np.abs(U) ** 1.6 * (1 - VV) ** 2 * np.cos(a)[:, None]; Y = U * w[:, None]; up = np.abs(Y) * fold + wave * L * np.sin(VV * 19 + U * 2.5) * np.abs(U) ** 2
    Z = dz[:, None] * L + up * np.cos(a)[:, None] - lobe * L * np.abs(U) ** 1.6 * (1 - VV) ** 2 * np.sin(a)[:, None]; X = X - up * np.sin(a)[:, None]
    if roll: Y, Z2 = Y * math.cos(roll), Z + Y * math.sin(roll); Z = Z2
    c, s = math.cos(yaw), math.sin(yaw); V = np.stack([at[0] + X * c - Y * s, at[1] + X * s + Y * c, at[2] + Z], -1).reshape(-1, 3); return V, grid(2 * m + 1, n), np.stack([U, VV], -1).reshape(-1, 2), rng.random() if tint is None else tint
lance = lambda v: np.sin(PI * np.clip(v, 0, 1) ** .75) ** .85 * 1. + .02
oval = lambda v: np.sqrt(np.maximum(0, 1 - (2 * v ** .9 - 1) ** 2)) * (1 - .35 * v) * 1.15 + .02
heart = lambda v: (1 - v ** 1.7) * (.72 + .5 * np.sin(PI * v ** .6)) * .95 + .01
strap = lambda v: np.minimum(1, v * 5 + .25) * (1 - v ** 3) + .01
def split(v): 
    s = np.abs(((v * 5.5) % 1) - .5) * 2; return heart(v) * (1 - .62 * sstep(.62, .95, s) * sstep(.05, .2, v)) 
def stalk(a, b, r=.012, sag=.1):
    a, b = np.asarray(a, float), np.asarray(b, float); mid = (a + b) / 2 + [0, 0, sag]; V, F, uv, t = tube([a, mid, b], [r * 1.5, r * 1.1, r * .8], 6, 5, 0, 0, 1, 0); uv = np.tile([0., .3], (len(V), 1)); return V, F, uv, .35
def frond(at, yaw, L, rise, droop, npin, pin, pw, taper=.75, back=.25):
    """fern or small palm: a bent rib with leaflets on both sides"""
    t = np.linspace(0, 1, npin * 2); a = rise - droop * t ** 1.2; dx = np.cumsum(np.cos(a)) / len(t) * L; dz = np.cumsum(np.sin(a)) / len(t) * L; c, s = math.cos(yaw), math.sin(yaw); parts = []; tint = rng.random(); tw = rr(-.12, .12)
    rib = np.stack([at[0] + dx * c, at[1] + dx * s, at[2] + dz], -1); parts.append((*tube(rib[::6] if len(rib) > 18 else rib[::3], np.linspace(.012, .003, len(rib[::6] if len(rib) > 18 else rib[::3])), 14, 4, 0, 0, 1, 0)[:2], np.tile([0., .3], (14 * 4, 1)), .3))
    for i in range(npin):
        k = i / (npin - 1); j = 2 * i + 1; ln = pin * (np.sin(PI * (.12 + .88 * k) ** taper) ** .9 + .06)
        for sd in (-1, 1): parts.append(leaf(rib[j], yaw + sd * (PI / 2 - back - .5 * k + rr(-.06, .06)), a[j] * .25 + .1 + tw * sd, ln, ln * pw, lance, .35, .2, 0, 0, 5, 1, 0, np.clip(tint + rr(-.1, .1), 0, 1)))
    return parts
def fern(name, mat, n=16, L=.95):
    p = []
    for i in range(n): k = i / n; p += frond((0, 0, .04), i * 2.4 + rr(-.2, .2), L * rr(.75, 1.1), 1.25 - .75 * k * rr(.7, 1.1), rr(1.3, 1.9), 22, .2 * L, .3)
    return mesh(name, *_mk(p, mat))
def palm(name, mat, n=11, L=1.5):
    p = []
    for i in range(n): k = i / n; p += frond((0, 0, .1), i * 2.4 + rr(-.2, .2), L * rr(.8, 1.1), 1.3 - .7 * k, rr(1.0, 1.6), 20, .34 * L, .11, .6, .55)
    return mesh(name, *_mk(p, mat))
def _mk(p, mat): V, F, U, A = join(p); return V, F, mat, U, {'lv': A}
def broad(name, mat, n=11, L=.8, W=.34, prof=lance, lobe=0., stem=.45, droop=.55, fold=.22, wave=.012, seg=16, m=4):
    p = []
    for i in range(n):
        k = (i + .5) / n; yaw = i * 2.4 + rr(-.25, .25); h = stem * (1.25 - .75 * k) * rr(.85, 1.15); out = stem * (.25 + .75 * k) * rr(.8, 1.1); tip = np.array([math.cos(yaw) * out, math.sin(yaw) * out, h]); p.append(stalk((0, 0, 0), tip, .011, .12 * h)); ll = L * rr(.75, 1.1)
        p.append(leaf(tip, yaw + rr(-.2, .2), .85 - .8 * k + rr(-.1, .1), ll, ll * W / L * rr(.9, 1.1), prof, droop * rr(.8, 1.3), fold, wave, lobe, seg, m, rr(-.25, .25)))
    return mesh(name, *_mk(p, mat))
def grass(name, mat, n=46, L=.55, W=.022, spread=.16):
    return mesh(name, *_mk([leaf((rr(-spread, spread), rr(-spread, spread), 0), rr(0, 6.28), rr(.8, 1.45), L * rr(.5, 1.15), W, strap, rr(.5, 1.1), .3, 0, 0, 7, 1) for i in range(n)], mat))
def cover(name, mat, n=130, R=.6, s=.1, prof=heart, hi=.1):
    """creeping plant, seen as a mat of small leaves"""
    p = []
    for i in range(n): a, r = rr(0, 6.28), R * math.sqrt(rr(0, 1)) * (1 + .25 * math.sin(i)); p.append(leaf((math.cos(a) * r, math.sin(a) * r, rr(.02, hi) * (1.2 - r / R * .7)), rr(0, 6.28), rr(-.1, .55), s * rr(.6, 1.3), s * rr(.6, .95), prof, .4, .25, 0, .15, 5, 2))
    return mesh(name, *_mk(p, mat))
def bush(name, mat, n=420, R=.8, s=.2, prof=oval, H=.8):
    p = []
    for i in range(n):
        d = unit(rng.normal(size=3)); d[2] = abs(d[2]) * .95 + .02; r = R * rr(.55, 1.) * (1 + .22 * noise(d * 2.2 + len(name))); c = d * r * [1, 1, H / R]; yaw = math.atan2(d[1], d[0]) + rr(-.8, .8); p.append(leaf(c, yaw, rr(-.3, .9) * (.4 + d[2]), s * rr(.7, 1.3), s * rr(.38, .5), prof, .5, .25, 0, 0, 6, 2))
    return mesh(name, *_mk(p, mat))
def litter(name, mat, n=60, R=.7, s=.11):
    return mesh(name, *_mk([leaf((*(R * math.sqrt(rr(0, 1)) * np.array([math.cos(a), math.sin(a)])), .012 + rr(0, .02)), rr(0, 6.28), rr(-.05, .3), s * rr(.6, 1.3), s * rr(.3, .55), lance, rr(.1, .7), rr(-.3, .5), .02, 0, 6, 2) for a in rr(0, 6.28, n)], mat))
def climber(pts, mat, name, s=.13, step=.06, r=.012, spread=.09, out=None, prof=heart):
    """a vine along points with leaves all the way"""
    c = spline(np.asarray(pts, float), max(8, int(len(pts) * 14))); p = [(*tube(pts, [r] * len(pts), 60, 6, .05, 0, 1, .1)[:2], np.tile([0., .3], (360, 1)), .2)]; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
    for d in np.arange(0, L[-1], step):
        i = min(len(c) - 1, np.searchsorted(L, d)); o = np.array(out if out is not None else (0, -1, .4), float); o = unit(o + rng.normal(size=3) * .5); q = c[i] + o * rr(.02, spread); p.append(leaf(q, math.atan2(o[1], o[0]) + rr(-.7, .7), rr(-.7, .3), s * rr(.6, 1.2), s * rr(.6, .95), prof, .5, .25, 0, .18, 6, 2))
    return mesh(name, *_mk(p, mat))
def lily(name, mat, R=.3):
    a = np.linspace(.16, 2 * PI - .16, 40); r = np.linspace(0, 1, 7); A, RR = np.meshgrid(a, r); z = .012 + .05 * RR ** 8 + .008 * np.sin(A * 7) * RR ** 3; V = np.stack([np.cos(A) * RR * R, np.sin(A) * RR * R * .94, z * R / .3], -1).reshape(-1, 3); return mesh(name, V, grid(40, 7), mat, np.stack([np.zeros_like(A), .3 + .4 * RR], -1).reshape(-1, 2), {'lv': np.full(280, rng.random())})

# ---------------------------------------------------------------- materials
def srgb(h, a=1): c = np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255]) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); return (*c, a)
def cloud():
    if 'cloud' in bpy.data.images: return bpy.data.images['cloud']
    N = 1024; Y, X = np.meshgrid(np.arange(N) / N, np.arange(N) / N, indexing='ij'); r = 0; a = 1.; per = 8
    for k in range(6):
        x, y = X * per, Y * per; i, j = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64); f, g = x - i, y - j; f = f ** 3 * (f * (f * 6 - 15) + 10); g = g ** 3 * (g * (g * 6 - 15) + 10); z = np.full_like(i, k * 31 + 5); h = lambda u, v: _h(u % per, v % per, z); r = r + a * ((h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g); a *= .58; per *= 2
    r = (r - r.mean()) / r.std() * .125 + .5; b = np.ones((N, N, 4), np.float32); b[..., :3] = np.clip(r, 0, 1)[..., None]; i = bpy.data.images.new('cloud', N, N, float_buffer=True); i.colorspace_settings.name = 'Non-Color'; i.pixels.foreach_set(b.ravel()); return i
class Mat:
    """a few words for shader nodes"""
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.out = s.n('ShaderNodeOutputMaterial'); s.m.displacement_method = 'BUMP'
    def n(s, k, props=None, **inp):
        x = s.t.nodes.new(k)
        for a, b in (props or {}).items(): setattr(x, a, b)
        for a, b in inp.items(): s.set(x, a.replace('_', ' '), b)
        return x
    def set(s, x, a, b):
        i = x.inputs[int(a[1:])] if a[0] == 'i' and a[1:].isdigit() else x.inputs[a]
        if isinstance(b, bpy.types.NodeSocket): s.t.links.new(b, i)
        elif isinstance(b, bpy.types.Node): s.t.links.new(b.outputs[0], i)
        else: i.default_value = b
    def noise(s, co, scale, det=5, rough=.55, dist=0.):
        """cloud noise from one repeating picture (many times faster than the noise node); height is sheared in, so walls get some too"""
        s.k = getattr(s, 'k', 0) + 1; q = s.n('ShaderNodeMapping', {'vector_type': 'POINT'}, Vector=s.n('ShaderNodeVectorTransform' if False else 'ShaderNodeCombineXYZ', X=s.n('ShaderNodeVectorMath', {'operation': 'DOT_PRODUCT'}, i0=co, i1=(1, 0, .61)).outputs[1], Y=s.n('ShaderNodeVectorMath', {'operation': 'DOT_PRODUCT'}, i0=co, i1=(0, 1, .73)).outputs[1]).outputs[0], Scale=(scale / 8,) * 3, Location=(s.k * .37, s.k * .71, 0), Rotation=(0, 0, s.k * .9)).outputs[0]
        return s.n('ShaderNodeTexImage', {'image': cloud(), 'interpolation': 'Linear'}, Vector=q).outputs[0]
    def vor(s, co, scale, feat='F1'): return s.n('ShaderNodeTexVoronoi', {'feature': feat}, Vector=co, Scale=scale).outputs[0]
    def map(s, x, a, b, c=0., d=1.): return s.n('ShaderNodeMapRange', {'interpolation_type': 'SMOOTHSTEP'}, Value=x, From_Min=a, From_Max=b, To_Min=c, To_Max=d).outputs[0]
    def math(s, op, a, b=0.): return s.n('ShaderNodeMath', {'operation': op}, i0=a, i1=b).outputs[0]
    def mix(s, f, a, b, mode='MIX'): return s.n('ShaderNodeMix', {'data_type': 'RGBA', 'blend_type': mode}, i0=f, i6=a, i7=b).outputs[2]
    def attr(s, k): return s.n('ShaderNodeAttribute', {'attribute_name': k})
    def bump(s, h, dist, strength=1., normal=None):
        b = s.n('ShaderNodeBump', Height=h, Distance=dist, Strength=strength)
        if normal is not None: s.set(b, 'Normal', normal)
        return b.outputs[0]
    def pbr(s, col, rough, normal=None, spec=.4, **k):
        b = s.n('ShaderNodeBsdfPrincipled', Base_Color=col, Roughness=rough, **k); b.inputs['Specular IOR Level'].default_value = spec
        if normal is not None: s.set(b, 'Normal', normal)
        return b.outputs[0]
    def done(s, sh): s.set(s.out, 'Surface', sh); return s.m
def m_stone(name, dark=0x5a5348, light=0x9a9080, moss=.5, mossc=(0x2f3d14, 0x5a672a), scale=1., wet=0., floorz=None):
    """weathered stone: mottled, dark in the hollows, pale lichen, moss where rain would sit"""
    s = Mat(name); g = s.n('ShaderNodeNewGeometry'); ob = s.n('ShaderNodeObjectInfo'); co = s.n('ShaderNodeVectorMath', {'operation': 'ADD'}, i0=g.outputs['Position'], i1=s.n('ShaderNodeCombineXYZ', X=s.math('MULTIPLY', ob.outputs['Random'], 0.)).outputs[0]).outputs[0]
    a = s.noise(co, 1.1 * scale, 6, .6); b = s.noise(co, 9 * scale, 6, .65); c = s.noise(co, 45 * scale, 4, .6); col = s.mix(s.map(a, .3, .7), srgb(dark), srgb(light)); col = s.mix(s.map(b, .35, .75, 0, .55), col, srgb(light)); col = s.mix(s.math('MULTIPLY', s.map(s.noise(co, .5, 3), .45, .7), .4), col, srgb(0x7a6246)); col = s.mix(s.math('MULTIPLY', ob.outputs['Random'], .35), col, srgb(0x4e4a44))
    pt = g.outputs['Pointiness']; col = s.mix(s.map(pt, .42, .5, .75, 0), col, srgb(0x1c1812)); col = s.mix(s.map(pt, .52, .62, 0, .35), col, srgb(0xb9b09c)); col = s.mix(s.map(c, .3, .7, .22, 0), col, srgb(0x2c261e))
    li = s.map(s.noise(co, 5.5 * scale, 5, .7), .62, .66); col = s.mix(s.math('MULTIPLY', li, .4), col, srgb(0xa3a78c))
    ds = s.n('ShaderNodeTexCoord'); z = s.n('ShaderNodeSeparateXYZ', Vector=g.outputs['Normal']).outputs[2]; mk = s.math('ADD', s.math('MULTIPLY', z, .55), s.math('MULTIPLY', s.noise(co, 1.5 * scale, 6, .65), 1.)); lo = s.map(pt, .4, .5, .12, 0); mk = s.map(s.math('ADD', mk, lo), 1.17 - moss * .5, 1.42 - moss * .5)
    mc = s.mix(s.noise(co, 14, 4), srgb(mossc[0]), srgb(mossc[1])); col = s.mix(mk, col, mc); wetf = 0.
    if wet: h = s.n('ShaderNodeSeparateXYZ', Vector=g.outputs['Position']).outputs[2]; wetf = s.map(h, wet + .02, wet + .28, 1, 0); col = s.mix(s.math('MULTIPLY', wetf, .65), col, srgb(0x17150e))
    r = s.mix(mk, (.78,) * 3 + (1,), (.95,) * 3 + (1,)); 
    if wet: r = s.mix(wetf, r, (.25,) * 3 + (1,))
    n = s.bump(s.noise(co, 60, 3, .7), .012, .5, s.bump(b, .03, .6)); n2 = s.bump(s.noise(co, 95, 3, .8), .05, .9); nm = s.n('ShaderNodeMix', {'data_type': 'VECTOR'}, i0=mk, i4=n, i5=n2).outputs[1]; return s.done(s.pbr(col, r, nm, .3))
def m_leaf(name, a, b, c, rough=.42, trans=.35, vein=.35, dead=0., side=11):
    """a..b by leaf, c new growth. Light shines through"""
    s = Mat(name); uv = s.n('ShaderNodeUVMap').outputs[0]; x = s.n('ShaderNodeSeparateXYZ', Vector=uv); u, v = s.math('ABSOLUTE', x.outputs[0]), x.outputs[1]; lv = s.attr('lv').outputs['Fac']; ob = s.n('ShaderNodeObjectInfo').outputs['Random']; g = s.n('ShaderNodeNewGeometry'); pos = g.outputs['Position']
    col = s.mix(lv, srgb(a), srgb(b)); col = s.mix(s.map(s.math('ADD', s.math('MULTIPLY', lv, .6), s.math('MULTIPLY', ob, .4)), .68, .92, 0, .8), col, srgb(c)); col = s.mix(s.map(s.noise(pos, .35, 2), .35, .7, 0, .45), col, srgb(a)); col = s.mix(s.map(s.noise(pos, 11, 4), .5, .75, 0, .3), col, srgb(a))
    w = s.math('SINE', s.math('MULTIPLY', s.math('SUBTRACT', v, s.math('MULTIPLY', u, .22)), side * 2 * PI)); mid = s.map(u, .015, .07, 1, 0); ve = s.math('MAXIMUM', mid, s.math('MULTIPLY', s.map(w, .82, 1.), .45)); col = s.mix(s.math('MULTIPLY', ve, vein), col, srgb(0x9aa860 if not dead else 0x3a2616)); col = s.mix(s.map(v, .0, .3, .45, 0), col, srgb(0x141a08))
    n = s.bump(s.math('SUBTRACT', w, s.math('MULTIPLY', mid, 2)), .004, .5); d = s.pbr(col, rough, n, .45); tr = s.n('ShaderNodeBsdfTranslucent', Color=s.mix(.5, col, srgb(0x8c9a28 if not dead else 0x8a5a20)), Normal=n).outputs[0]; return s.done(s.n('ShaderNodeMixShader', i0=trans, i1=d, i2=tr).outputs[0])
def m_bark(name, dark=0x2b2118, light=0x7a6a52, moss=.45):
    s = Mat(name); g = s.n('ShaderNodeNewGeometry'); co = g.outputs['Position']; uv = s.n('ShaderNodeUVMap').outputs[0]; st = s.n('ShaderNodeMapping', Vector=uv, Scale=(7, 1.1, 1)).outputs[0]; f = s.noise(st, 1.6, 6, .65, .4); a = s.noise(co, 1.3, 5); col = s.mix(s.map(f, .32, .68), srgb(dark), srgb(light)); col = s.mix(s.map(a, .4, .7, 0, .5), col, srgb(0x5c5240)); col = s.mix(s.map(g.outputs['Pointiness'], .42, .5, .7, 0), col, srgb(0x120d08))
    z = s.n('ShaderNodeSeparateXYZ', Vector=g.outputs['Normal']).outputs[2]; mk = s.map(s.math('ADD', s.math('MULTIPLY', z, .5), s.noise(co, 1.9, 6, .65)), 1.2 - moss * .5, 1.34 - moss * .5); col = s.mix(mk, col, s.mix(s.noise(co, 15, 4), srgb(0x2c3a12), srgb(0x64722a))); n = s.bump(s.noise(co, 70, 3, .7), .015, .5, s.bump(f, .05, .8)); return s.done(s.pbr(col, .85, n, .25))
def m_earth(name, dry=0x6b5134, dark=0x2c2015, moss=.5, mossc=(0x2a3611, 0x5c6a28)):
    s = Mat(name); g = s.n('ShaderNodeNewGeometry'); co = g.outputs['Position']; a = s.noise(co, .45, 6, .6); b = s.noise(co, 7, 6, .7); c = s.noise(co, 38, 4, .7); col = s.mix(s.map(a, .32, .68), srgb(dark), srgb(dry)); col = s.mix(s.map(b, .4, .75, 0, .5), col, srgb(dry)); col = s.mix(s.map(c, .35, .65, .45, 0), col, srgb(0x120c07)); mk = s.map(s.math('ADD', s.noise(co, .8, 7, .68), s.math('MULTIPLY', s.attr('moss').outputs['Fac'], .5)), .78 - moss * .4, .92 - moss * .4)
    mc = s.mix(s.noise(co, 11, 5, .7), srgb(mossc[0]), srgb(mossc[1])); mc = s.mix(s.map(s.noise(co, 1.7, 3), .4, .7, 0, .5), mc, srgb(0x3b3d18)); col = s.mix(mk, col, mc); n = s.bump(c, .025, .7, s.bump(b, .09, .8)); n2 = s.bump(s.noise(co, 80, 3, .8), .05, .8, s.bump(b, .08, .6)); nm = s.n('ShaderNodeMix', {'data_type': 'VECTOR'}, i0=mk, i4=n, i5=n2).outputs[1]; return s.done(s.pbr(col, .92, nm, .2))
def m_water(name, deep=0x0d1a10, shal=0x3a4a24, wave=.012, rough=.04):
    s = Mat(name); co = s.n('ShaderNodeNewGeometry').outputs['Position']; n = s.bump(s.noise(co, 1.6, 3, .5, .3), wave * 3, .6, s.bump(s.noise(co, 5.5, 2), wave, .4)); a = s.attr('shal').outputs['Fac']; col = s.mix(s.math('MULTIPLY', a, .8), srgb(deep), srgb(shal)); col = s.mix(s.map(s.noise(co, .6, 5), .5, .75, 0, .3), col, srgb(0x26341a)); return s.done(s.pbr(col, rough, n, .5))

def greens(k='', rich=False) :
    if rich: return dict(fern=m_leaf('fern' + k, 0x2d5014, 0x4f8024, 0x9aac3c, .5, .42, .2), broad=m_leaf('broad' + k, 0x1b4420, 0x33702f, 0x7fa03c, .34, .32, .45), taro=m_leaf('taro' + k, 0x215024, 0x3f8038, 0x94ac48, .38, .36, .5, side=5), grass=m_leaf('grass' + k, 0x46601c, 0x7a8e32, 0xa8a24c, .55, .4, .1), cover=m_leaf('cover' + k, 0x28501c, 0x4d782a, 0x86953c, .45, .32, .3, side=4), bush=m_leaf('bush' + k, 0x1c4216, 0x386426, 0x74883a, .42, .34, .3, side=5), dead=m_leaf('dead' + k, 0x5a3418, 0x94602c, 0xb88a40, .7, .2, .35, 1.))
    return dict(fern=m_leaf('fern' + k, 0x2c3f14, 0x47601f, 0x7a8a34, .5, .4, .25), broad=m_leaf('broad' + k, 0x1c3216, 0x38552a, 0x6c8038, .32, .3, .5), taro=m_leaf('taro' + k, 0x223c1c, 0x40602c, 0x7b8c42, .38, .35, .55, side=6), grass=m_leaf('grass' + k, 0x3c4a1c, 0x66702e, 0x8e8c46, .55, .4, .1), cover=m_leaf('cover' + k, 0x26381a, 0x465c24, 0x74803a, .45, .3, .35, side=4), bush=m_leaf('bush' + k, 0x1b2c12, 0x33491e, 0x5c6c2c, .4, .32, .35, side=6), dead=m_leaf('dead' + k, 0x4a2f18, 0x7d5a30, 0xa07c40, .7, .2, .4, 1.))
def garden(M):
    """a set of plants to scatter: name -> [meshes], with the height each one reaches"""
    G = dict(fern=[fern(f'fern{i}', M['fern'], 15 + i, .9 + .08 * i) for i in range(4)], palm=[palm(f'palm{i}', M['fern'], 10 + i) for i in range(2)], broad=[broad(f'broad{i}', M['broad'], 10 + i, .8, .3) for i in range(3)], banana=[broad(f'banana{i}', M['broad'], 8, 1.35, .46, lance, 0, .7, .6, .2, .018, 24, 5) for i in range(2)],
        taro=[broad(f'taro{i}', M['taro'], 8 + i, .72, .62, heart, .3, .62, .55, .15, .012, 16, 5) for i in range(3)], split=[broad(f'split{i}', M['taro'], 9, .85, .8, split, .22, .6, .5, .12, 0, 66, 5) for i in range(2)], grass=[grass(f'grass{i}', M['grass']) for i in range(4)], tall=[grass(f'tall{i}', M['grass'], 60, 1.1, .03, .2) for i in range(2)],
        cover=[cover(f'cover{i}', M['cover'], 130, .6, .1) for i in range(4)], clover=[cover(f'clover{i}', M['grass'], 160, .5, .055, oval, .06) for i in range(3)], bush=[bush(f'bush{i}', M['bush'], 460, .85, .21, oval if i % 2 else lance, .75) for i in range(3)], dead=[litter(f'dead{i}', M['dead'], 46, .8) for i in range(4)], few=[litter(f'few{i}', M['dead'], 9, .8, .13) for i in range(5)])
    return G
TALL = dict(fern=.75, palm=1.4, broad=.9, banana=1.7, taro=1., split=1., grass=.4, tall=.9, cover=.12, clover=.08, bush=.8, dead=.03, few=.03)

# ---------------------------------------------------------------- light, camera, pictures
RICH, GLOW = 1., False
CAM, LOOK, FOV, OVER, W0, H0 = np.array([0, -15, 20.5]), np.array([0, -.4, 0.]), 36., 1.3, 2688, 1512
def begin(threads=3):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; s.render.threads_mode = 'FIXED'; s.render.threads = threads; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; s.render.use_persistent_data = False
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.film_transparent = True; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '16'; return s
def sun(dir, col=0xffd9a0, power=5., soft=1.6, sky=(0x9db4c4, .75), ground=0x4a5030):
    """dir: from the ground towards the sun"""
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = power; l.color = srgb(col)[:3]; l.angle = math.radians(soft); o = bpy.data.objects.new('sun', l); bpy.context.scene.collection.objects.link(o); import mathutils; o.rotation_euler = mathutils.Vector(dir).to_track_quat('Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; bg = t.nodes['Background'] if 'Background' in t.nodes else t.nodes.new('ShaderNodeBackground')
    if not any(n.type == 'OUTPUT_WORLD' for n in t.nodes): t.nodes.new('ShaderNodeOutputWorld')
    out = [n for n in t.nodes if n.type == 'OUTPUT_WORLD'][0]; t.links.new(bg.outputs[0], out.inputs[0]); tc = t.nodes.new('ShaderNodeTexCoord'); sp = t.nodes.new('ShaderNodeSeparateXYZ'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.1; mr.inputs[2].default_value = .9; mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = srgb(ground); mx.inputs[7].default_value = srgb(sky[0]); t.links.new(tc.outputs['Generated'], sp.inputs[0]); t.links.new(sp.outputs[2], mr.inputs[0]); t.links.new(mr.outputs[0], mx.inputs[0]); t.links.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = sky[1]
def camera(ortho=None):
    import mathutils; c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); bpy.context.scene.collection.objects.link(o); c.clip_end = 300
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho[0]; o.location = (ortho[1], ortho[2], 40); return o
    o.location = CAM; o.rotation_euler = mathutils.Vector(CAM - LOOK).to_track_quat('Z', 'Y').to_euler(); c.sensor_fit = 'VERTICAL'; c.angle = 2 * math.atan(math.tan(math.radians(FOV / 2)) * OVER); return o
_f = unit(LOOK - CAM); _r = np.array([1., 0, 0]); _u = np.cross(_r, _f)
def view_from(cam, look, fov, over=1.3):
    global CAM, LOOK, FOV, OVER, _f, _u
    CAM, LOOK, FOV, OVER = np.array(cam, float), np.array(look, float), fov, over; _f = unit(LOOK - CAM); _u = np.cross(_r, _f)
def uv_of(P):
    """where a point lands in the big picture, 0..1, v up"""
    d = np.asarray(P, float) - CAM; z = d @ _f; k = math.tan(math.radians(FOV / 2)) * OVER; return np.stack([(d @ _r) / z / k / (16 / 9) * .5 + .5, (d @ _u) / z / k * .5 + .5], -1)
def ray(uv): k = math.tan(math.radians(FOV / 2)) * OVER; uv = np.asarray(uv, float); return _f + _r * ((uv[..., :1] - .5) * 2 * k * 16 / 9) + _u * ((uv[..., 1:] - .5) * 2 * k)
def render(path, cam, w, h, spp, box=None):
    """linear picture as an array, top row first; box = crop in 0..1 (x0, y0, x1, y1), v up"""
    if os.environ.get('RIG') and os.path.basename(path) in ('floor', 'top', 'ground', 'tall'): rig_passes(path, cam, w, h, box)
    if os.environ.get('REUSE') and os.path.basename(path) in os.environ['REUSE'].split(','): return load(path + '.exr')
    s = bpy.context.scene; r = s.render; s.camera = cam; r.resolution_x, r.resolution_y, r.resolution_percentage = int(w), int(h), 100; s.cycles.samples = spp; r.use_border = r.use_crop_to_border = box is not None
    if box: r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = box
    r.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True); a = load(path + ('' if path.endswith('.exr') else '.exr')); print('  rendered', os.path.basename(path), a.shape, round(time.time() - t), 's', flush=True); return a
def rig_passes(path, cam, w, h, box=None):
    """the same view once for every kind of light by itself, all of it white and at half the size (the fine detail comes from the full picture), and a map of where each dot is. arena_light.py mixes them like lamps on a set.
    RIG: a function's name in arena_light.RIGS. sun: direction to the sun; clear(x, y): no leaf shade there; flags: layers that throw no shadow"""
    import arena_light, mathutils; r = arena_light.RIGS[os.environ['RIG']]; sc = bpy.context.scene; c = sc.cycles; keep = c.samples, c.diffuse_bounces, c.use_denoising, c.pixel_filter_type, c.use_adaptive_sampling, c.sample_clamp_indirect, sc.world, sc.render.image_settings.color_depth; name = os.path.basename(path); c.adaptive_threshold = .06
    lights = [o for o in sc.objects if o.type == 'LIGHT']; was = {o.name: o.hide_render for o in lights}; glow = [n for m in bpy.data.materials if m.use_nodes for n in m.node_tree.nodes if n.type == 'EMISSION' and m.name in ('paper', 'glow')]; shine = [(n, n.inputs['Strength'].default_value) for n in glow]
    def go(label, spp): # no second time for what is there
        f = f'{path}_{label}'
        if os.path.exists(f + '.exr') and not os.environ.get('AGAIN'): return
        s = sc.render; sc.camera = cam; s.resolution_x, s.resolution_y, s.resolution_percentage = int(w) // 2, int(h) // 2, 100; c.samples = spp; s.use_border = box is not None; (setattr(s, 'border_min_x', box[0]), setattr(s, 'border_min_y', box[1]), setattr(s, 'border_max_x', box[2]), setattr(s, 'border_max_y', box[3])) if box else 0; s.use_crop_to_border = False; s.filepath = f; t = time.time(); bpy.ops.render.render(write_still=True); print('  light', name, label, round(time.time() - t), 's', time.strftime('%X'), flush=True)
    def lit(test):
        for o in lights: o.hide_render = not test(o)
        for n, k in shine: n.inputs['Strength'].default_value = k if test is point else 0.
    white = bpy.data.worlds.get('rig') or bpy.data.worlds.new('rig'); black = bpy.data.worlds.get('rig0') or bpy.data.worlds.new('rig0')
    for wd, k in ((white, 1.), (black, 0.)):
        wd.use_nodes = True; t = wd.node_tree
        if len(t.nodes) < 3:
            t.nodes.clear(); bg = t.nodes.new('ShaderNodeBackground'); ou = t.nodes.new('ShaderNodeOutputWorld'); t.links.new(bg.outputs[0], ou.inputs[0]); tc = t.nodes.new('ShaderNodeTexCoord'); sp = t.nodes.new('ShaderNodeSeparateXYZ'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.2; mr.inputs[2].default_value = .9; mr.inputs[3].default_value = .22; t.links.new(tc.outputs['Generated'], sp.inputs[0]); t.links.new(sp.outputs[2], mr.inputs[0]); t.links.new(mr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = k
    key = bpy.data.objects.get('rigsun')
    if not key:
        old = [o for o in lights if o.data.type == 'SUN' and o.name.startswith('sun')][0]; a = old.rotation_euler.to_matrix() @ mathutils.Vector((0, 0, 1)); d = unit(r['sun'])
        for o in sc.objects:
            if o.get('L') == 'gobo': # leaf shade falls where it fell, from the new direction
                k = o.location.z / a.z; g = o.location - a * k; o.location = g + mathutils.Vector(d) * k; o.hide_render = bool(r['clear'](g.x, g.y))
            elif o.get('L') in r.get('flags', ()): o.visible_shadow = False
        l = bpy.data.lights.new('rigsun', 'SUN'); l.energy = PI; l.angle = math.radians(r.get('soft', 1.6)); key = bpy.data.objects.new('rigsun', l); sc.collection.objects.link(key); key.rotation_euler = mathutils.Vector(d).to_track_quat('Z', 'Y').to_euler()
        for o in lights: o.data.color = (1, 1, 1)
    c.diffuse_bounces = 1; point = lambda o: o.data.type == 'POINT'; spot = lambda o: o.data.type == 'SPOT'; n = r.get('spp', 6); key.hide_render = True; sc.world = black
    if any(map(point, lights)): lit(point); go('lamps', n)
    if any(map(spot, lights)) and r.get('spot'): lit(spot); go('spot', n)
    lit(lambda o: False); key.hide_render = False; go('sun', n); key.hide_render = True; sc.world = white; go('sky', n); sc.world = black
    if name in ('ground', 'tall'): # which way a dot faces follows from where its neighbours are
        m = Mat('where'); g = m.n('ShaderNodeNewGeometry'); a = m.n('ShaderNodeVectorMath', {'operation': 'MULTIPLY_ADD'}, i0=g.outputs['Position'], i1=(.01, .01, .01), i2=(.5, .5, .5)).outputs[0]; m.done(m.n('ShaderNodeEmission', Color=a).outputs[0])
        c.use_denoising = c.use_adaptive_sampling = False; c.pixel_filter_type = 'BOX'; c.sample_clamp_indirect = 0; vl = bpy.context.view_layer; sc.render.image_settings.color_depth = '32'; vl.material_override = m.m; go('pos', 1); wet = [o for o in sc.objects if o.name.startswith('water')] if name == 'ground' else []
        for o in wet: o.hide_render = True
        if wet: go('bed', 1)
        for o in wet: o.hide_render = False
        vl.material_override = None
    c.samples, c.diffuse_bounces, c.use_denoising, c.pixel_filter_type, c.use_adaptive_sampling, c.sample_clamp_indirect, sc.world, sc.render.image_settings.color_depth = keep; key.hide_render = True
    for o in lights: o.hide_render = was[o.name]
    for n_, k in shine: n_.inputs['Strength'].default_value = k
def load(path): i = bpy.data.images.load(path, check_existing=False); a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(i.size[1], i.size[0], 4)[::-1].copy(); bpy.data.images.remove(i); return a
def store(path, a): i = bpy.data.images.new('st', a.shape[1], a.shape[0], float_buffer=True, alpha=True); i.pixels.foreach_set(np.ascontiguousarray(a[::-1], np.float32).ravel()); i.file_format = 'OPEN_EXR'; i.use_half_precision = False; i.alpha_mode = 'PREMUL'; i.filepath_raw = path; i.save(); bpy.data.images.remove(i)
def put_in(new_dir, old_dir, top):
    """newly rendered lower parts (from height top, 0..1, down) and floors take the place of the old ones in the finished pictures"""
    for f in sorted(os.listdir(new_dir)):
        if not (f.endswith('.exr') and f.startswith(('floor', 'ground'))): continue
        new = load(os.path.join(new_dir, f))
        if f.startswith('ground') and not top: continue
        if f.startswith('ground'): old = load(os.path.join(old_dir, f)); k = round(len(old) * (1 - top)) + 4; old[k:] = new[k - len(old):]; new = old
        store(os.path.join(old_dir, f), new); print('put in', f, new.shape, flush=True)
def grade(a, exposure=1., path=None):
    """linear rgb -> what the film looks like, 8 bit"""
    h, w = a.shape[:2]; i = bpy.data.images.new('g', w, h, float_buffer=True, alpha=False); b = np.ones((h, w, 4), np.float32); b[..., :3] = np.maximum(0, a[..., :3]) * exposure; i.pixels.foreach_set(b[::-1].ravel()); s = bpy.context.scene; q = s.render.image_settings; old = q.file_format, q.color_depth; q.file_format = 'PNG'; q.color_mode = 'RGB'; q.color_depth = '8'; p = path or os.path.join(TMP, f'_g{os.getpid()}.png'); i.save_render(p, scene=s); q.file_format, q.color_depth = old[0], old[1]; q.color_mode = 'RGBA'; bpy.data.images.remove(i); v = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); g = (v @ np.array([.3, .59, .11], np.float32))[..., None]; return np.clip(g + (v - g) * RICH, 0, 255).astype(np.uint8)
def only(test):
    """who is seen by the camera; everybody still casts light and shade"""
    for o in bpy.context.scene.objects:
        if o.type == 'MESH': o.visible_camera = bool(test(o))
def bleed(rgb, a, n=6):
    """push colour out past the edge of the cut-out, so that no dark rim shows; rgb is not premultiplied"""
    m = (a > .02).astype(np.float32); c = rgb * m[..., None]; k = m.copy()
    for i in range(n):
        s, t = c.copy(), k.copy()
        for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)): s += np.roll(c, d, ax); t += np.roll(k, d, ax)
        f = (k == 0) & (t > 0); c[f] = s[f] / t[f][:, None]; k[f] = 1
    rest = k == 0; c[rest] = (rgb * m[..., None]).sum((0, 1)) / max(1, m.sum()); return c

# ---------------------------------------------------------------- the file
class GLB:
    def __init__(s): s.b = bytearray(); s.j = dict(asset=dict(version='2.0', generator='arena_kit'), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], accessors=[], bufferViews=[], materials=[], textures=[], images=[], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], extensionsUsed=['KHR_materials_unlit'], buffers=[]); s.tris = 0
    def view(s, d, target=None):
        while len(s.b) % 4: s.b.append(0)
        v = dict(buffer=0, byteOffset=len(s.b), byteLength=len(d)); s.b += d
        if target: v['target'] = target
        s.j['bufferViews'].append(v); return len(s.j['bufferViews']) - 1
    def tex(s, img, fmt='WEBP', q=84):
        o = io.BytesIO(); img.save(o, fmt, quality=q, **({'method': 6} if fmt == 'WEBP' else {'optimize': True, 'subsampling': 0})); print('  picture', img.size, fmt, len(o.getvalue()) // 1024, 'KB'); s.j['images'].append(dict(bufferView=s.view(o.getvalue()), mimeType='image/' + fmt.lower())); i = len(s.j['images']) - 1
        if fmt == 'WEBP': s.j['textures'].append(dict(sampler=0, extensions=dict(EXT_texture_webp=dict(source=i)))); u = s.j['extensionsUsed']; u.append('EXT_texture_webp') if 'EXT_texture_webp' not in u else 0; s.j['extensionsRequired'] = ['EXT_texture_webp']
        else: s.j['textures'].append(dict(sampler=0, source=i))
        return len(s.j['textures']) - 1
    def mat(s, tex, name, blend=False, double=False): m = dict(name=name, pbrMetallicRoughness=dict(baseColorTexture=dict(index=tex), metallicFactor=0, roughnessFactor=1), extensions=dict(KHR_materials_unlit={}), doubleSided=double); m.update(dict(alphaMode='BLEND') if blend else {}); s.j['materials'].append(m); return len(s.j['materials']) - 1
    def acc(s, a, t, kind, target): a = np.ascontiguousarray(a); d = dict(bufferView=s.view(a.tobytes(), target), componentType=kind, count=len(a), type=t); d.update(dict(min=a.min(0).tolist(), max=a.max(0).tolist()) if t == 'VEC3' else {}); s.j['accessors'].append(d); return len(s.j['accessors']) - 1
    def add(s, name, V, F, uv, mat, at=(0, 0, 0), N=None, extras=None):
        """V in Blender axes, uv with v up (0 = bottom of the picture)"""
        V = np.asarray(V, float) - at; F = np.asarray(F); F = F[:, [0, 1, 2, 0, 2, 3]].reshape(-1, 3) if F.shape[1] == 4 else F; g = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], -1).astype(np.float32); uv = np.asarray(uv, np.float32).copy(); uv[:, 1] = 1 - uv[:, 1]
        if N is None:
            n = np.zeros_like(V); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
            for i in range(3): np.add.at(n, F[:, i], fn)
            N = unit(n)
        a = dict(POSITION=s.acc(g(V), 'VEC3', 5126, 34962), NORMAL=s.acc(g(np.asarray(N)), 'VEC3', 5126, 34962), TEXCOORD_0=s.acc(uv, 'VEC2', 5126, 34962)); big = len(V) > 65535; f = F.astype(np.uint32 if big else np.uint16).ravel(); s.j['meshes'].append(dict(name=name, primitives=[dict(attributes=a, indices=s.acc(f, 'SCALAR', 5125 if big else 5123, 34963), material=mat)])); s.tris += len(F)
        nd = dict(name=name, mesh=len(s.j['meshes']) - 1, translation=[float(at[0]), float(at[2]), float(-at[1])]); nd.update(dict(extras=extras) if extras else {}); s.j['nodes'].append(nd); s.j['scenes'][0]['nodes'].append(len(s.j['nodes']) - 1)
    def save(s, path):
        while len(s.b) % 4: s.b.append(0)
        s.j['buffers'] = [dict(byteLength=len(s.b))]; j = json.dumps(s.j, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); d = struct.pack('<III', 0x46546c67, 2, 28 + len(j) + len(s.b)) + struct.pack('<II', len(j), 0x4e4f534a) + j + struct.pack('<II', len(s.b), 0x4e4942) + bytes(s.b); open(path + '.part', 'wb').write(d); os.replace(path + '.part', path); print('wrote', path, len(d) // 1024, 'KB', s.tris, 'triangles', len(s.j['nodes']), 'objects', flush=True)

# ---------------------------------------------------------------- from a scene to the file: flat floor from above, everything else from the camera
class Stage:
    """terr(x, y) -> height of what the ground picture is painted on. haze(uv) -> (amount, colour) in the big picture"""
    def __init__(s, name, terr, haze=None, exposure=1., spp=(64, 48), scale=1.): s.name, s.terr, s.haze, s.exp, s.spp, s.k = name, terr, haze, exposure, spp, scale; s.deep = False; s.cam = camera(); s.g = GLB(); s.dir = os.path.join(TMP, name); os.makedirs(s.dir, exist_ok=True)
    def fog(s, a, uv, prem=None, y=None):
        if not s.haze: return a
        if s.deep: # distance along the line of sight: to the land, or to the plane a cut-out stands on
            q = uv[::8, ::8] if uv.shape[0] > 40 and y is None else uv; d = ray(q)
            if y is None:
                far = np.full(q.shape[:2], 120.); t = 2.
                while t < 120: h = CAM + d * t; hit = (far == 120.) & (h[..., 2] < s.terr(h[..., 0], h[..., 1])); far[hit] = t; t *= 1.035
                if q is not uv: far = np.log(far); [far := sum(np.roll(np.pad(far, 1, mode='edge'), d_, (0, 1))[1:-1, 1:-1] for d_ in ((0, 0), (0, 1), (1, 0), (0, -1), (-1, 0))) / 5 for _ in range(5)]; far = np.exp(np.asarray(Image.fromarray(far.astype(np.float32)).resize((uv.shape[1], uv.shape[0]), Image.BICUBIC)))
            else: far = np.clip((y - CAM[1]) / np.maximum(d[..., 1], .05), 0, 120)
            k, c = s.haze(uv, far)
        else: k, c = s.haze(uv)
        k = k[..., None]; c = np.asarray(c); b = a.copy(); al = 1. if prem is None else prem[..., None]; b[..., :3] = a[..., :3] * (1 - k) + c * k * al; return b
    def pixels(s, w, h, box=(0, 0, 1, 1)): x = box[0] + (np.arange(w) + .5) / w * (box[2] - box[0]); y = box[3] - (np.arange(h) + .5) / h * (box[3] - box[1]); X, Y = np.meshgrid(x, y); return np.stack([X, Y], -1)
    def top(s, w, h, cx, cy, px, test, label, z=0.):
        """straight from above: w x h metres round (cx, cy) as a picture px wide"""
        only(test); cam = camera((max(w, h), cx, cy)); a = render(os.path.join(s.dir, label), cam, px * s.k, round(px * h / w * s.k), s.spp[0]); H, W = a.shape[:2]; x = cx - w / 2 + (np.arange(W) + .5) / W * w; y = cy + h / 2 - (np.arange(H) + .5) / H * h; X, Y = np.meshgrid(x, y); a[..., :3] /= np.maximum(a[..., 3:], 1e-3); return s.fog(a, uv_of(P3(X, Y, z)))
    def view(s, test, label='ground', box=None, spp=None):
        only(test); W, H = int(W0 * s.k), int(H0 * s.k); a = render(os.path.join(s.dir, label), s.cam, W, H, spp or s.spp[0], box); return a
    def ground(s, step=.3, x=(-26, 26), y=(-13, 26), hole=None, q=82, water=None, far=None):
        if hole: # the flat floor has its own, better picture: do not waste rays on it here
            b = np.array(hole) + [.12, -.12, .12, -.12]; mt = Mat('mask'); mt.done(mt.n('ShaderNodeEmission', Color=(.05, .05, .04, 1)).outputs[0]); o = put(mesh('mask', [(b[0], b[2], .03), (b[1], b[2], .03), (b[1], b[3], .03), (b[0], b[3], .03)], np.array([[0, 1, 2, 3]]), mt.m), layer='low'); o.visible_shadow = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
        a = s.view(lambda o: o.get('L') in ('low', 'floor'), 'ground'); a[..., :3] /= np.maximum(a[..., 3:], .2); a = s.fog(a, s.pixels(a.shape[1], a.shape[0])); im = Image.fromarray(grade(a, s.exp)); s.gimg = im; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.get('L') == 'low' and o.name.startswith('mask')]; t = s.g.mat(s.g.tex(im, 'WEBP', q), 'ground')
        nx, ny = round((x[1] - x[0]) / step) + 1, round((y[1] - y[0]) / step) + 1; X, Y = np.meshgrid(np.linspace(*x, nx), np.linspace(*y, ny)); Z = s.terr(X, Y); V = P3(X, Y, Z).reshape(-1, 3); F = grid(nx, ny); uv = uv_of(V)
        c = uv[F].mean(1); keep = (np.abs(c - .5) < .53).all(1)
        if hole: m = V[F].mean(1); keep &= ~((m[:, 0] > hole[0]) & (m[:, 0] < hole[1]) & (m[:, 1] > hole[2]) & (m[:, 1] < hole[3]))
        def part(name, F, V): used = np.unique(F); re = np.zeros(len(V), int); re[used] = np.arange(len(used)); s.g.add(name, V[used], re[F], np.clip(uv_of(V[used]), .002, .998), t)
        if water is not None: wet = (Z.reshape(-1)[F] <= water + 1e-6); part('water', F[keep & wet.any(1)], P3(X, Y, water).reshape(-1, 3)); keep &= ~wet.all(1)
        part('ground', F[keep], V)
        if far: u_, v_ = np.meshgrid(np.linspace(0, 1, 9), np.linspace(.4, 1, 7)); d = ray(np.stack([u_, v_], -1).reshape(-1, 2)); s.g.add('far', CAM + d * ((far - CAM[1]) / d[:, 1])[:, None], grid(9, 7), np.stack([u_, v_], -1).reshape(-1, 2), t)
        return im
    def cards(s, cells, atlas=(3072, 2048), q=82, own=(), solids=()):
        """cells: {name: y of its standing plane}: one mesh, sorted from the back to the front. own: names among them that become objects of their own.
        solids: [(name, objects, V, F, see-through)] painted onto a real shape. All share one picture"""
        import mathutils; W, H = int(W0 * s.k), int(H0 * s.k); objs, jobs = {}, []; bpy.context.view_layer.update()
        for o in bpy.context.scene.objects:
            if o.type == 'MESH' and o.get('L') in cells: objs.setdefault(o['L'], []).append(o)
        for name in sorted(objs, key=lambda n: -cells[n]): jobs.append(dict(name=name, objs=objs[name], y=cells[name], own=name in own))
        for name, ob, V, F, blend in solids: jobs.append(dict(name=name, objs=ob, y=float(np.asarray(V)[:, 1].mean()), V=np.asarray(V, float), F=np.asarray(F), blend=blend))
        # everything that stands up in one picture, then shared out: each dot belongs to whoever is in front there. Seen from this camera the result is exactly the render
        sc = bpy.context.scene; ids = {o.name: n + 1 for n, p in enumerate(jobs) for o in p['objs']}; q3 = lambda o: o.get('L') in ('low', 'floor')
        only(lambda o: o.name in ids or q3(o))
        for o in sc.objects:
            if o.type == 'MESH': o.is_holdout = q3(o); o.pass_index = ids.get(o.name, 0)
        a = render(os.path.join(s.dir, 'tall'), s.cam, W, H, s.spp[1]); m = Mat('ids'); m.done(m.n('ShaderNodeEmission', Color=m.n('ShaderNodeObjectInfo').outputs['Object Index'])); c = sc.cycles; keep = c.use_denoising, c.pixel_filter_type, c.use_adaptive_sampling, c.sample_clamp_indirect; c.use_denoising = False; c.use_adaptive_sampling = False; c.pixel_filter_type = 'BOX'; bpy.context.view_layer.material_override = m.m; sc.render.image_settings.color_depth = '32'
        for o in sc.objects: # the ground has already been taken out of the alpha above; without it this one needs far less memory
            if q3(o): o.hide_render = True
        I = render(os.path.join(s.dir, 'ids'), s.cam, W, H, 1); I = np.where(I[..., 3] > .5, np.round(I[..., 0]), 0).astype(int); bpy.context.view_layer.material_override = None; c.use_denoising, c.pixel_filter_type, c.use_adaptive_sampling, _ = keep; sc.render.image_settings.color_depth = '16'
        for o in sc.objects:
            if o.type == 'MESH': o.is_holdout = False
        for k in range(4):
            for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)): z = np.roll(I, d, ax); I = np.where(I == 0, z, I)
        ys_ = np.array([1e9] + [p['y'] for p in jobs]); nearer = ys_[None] < ys_[:, None] # [me][other]
        for n, p in enumerate(jobs):
            al = np.where(I == n + 1, a[..., 3], 0); ys, xs = np.where(al > .02); p['a'] = None
            if len(ys) < 12: continue
            x0, x1, y0, y1 = max(0, xs.min() - 5), min(W, xs.max() + 6), max(0, ys.min() - 5), min(H, ys.max() + 6); al = al[y0:y1, x0:x1]
            grow = al > .5 # goes on a little behind what stands in front of it, or the distance shines through the seam once the pictures are scaled
            for _ in range(4): grow = grow | np.roll(grow, 1, 0) | np.roll(grow, -1, 0) | np.roll(grow, 1, 1) | np.roll(grow, -1, 1)
            under = np.where(grow & nearer[n + 1][I[y0:y1, x0:x1]], a[y0:y1, x0:x1, 3], 0); b = p['box'] = (x0 / W, 1 - y1 / H, x1 / W, 1 - y0 / H); f = s.fog(a[y0:y1, x0:x1], s.pixels(x1 - x0, y1 - y0, b), al, p['y']); p['rgb'] = grade(bleed(f[..., :3] / np.maximum(al, .02)[..., None], al, 8), s.exp); p['a'] = (np.clip(np.maximum(al, under), 0, 1) * 255).astype(np.uint8)
        s.pack([p for p in jobs if p['a'] is not None], atlas, q); np.savez_compressed(os.path.join(s.dir, 'layout.npz'), ids=I.astype(np.int16), y=ys_, atlas=np.array(atlas), q=q, parts=json.dumps([dict(i=n + 1, name=p['name'], box=[float(v) for v in p['box']], at=s.pos[p['name']]) for n, p in enumerate(jobs) if p['a'] is not None])) # what arena_light.py needs to change the light later
    def pack(s, parts, atlas, q):
        aw, ah = atlas
        k = 1.
        while True: # shelves, smaller until everything fits
            pos, x, y, row = {}, 4, 4, 0; ok = True
            for p in sorted(parts, key=lambda p: -p['a'].shape[0]):
                w, h = math.ceil(p['a'].shape[1] * k), math.ceil(p['a'].shape[0] * k)
                if x + w + 4 > aw: x = 4; y += row + 6; row = 0
                if y + h + 4 > ah or w + 8 > aw: ok = False; break
                pos[p['name']] = (x, y, w, h); x += w + 6; row = max(row, h)
            if ok: break
            k *= .97
        s.pos = pos; print('  cards', len(parts), 'at', round(k, 2)); im = np.zeros((ah, aw, 4), np.uint8); im[..., :3] = np.mean([p['rgb'].mean((0, 1)) for p in parts], 0); Vs, Fs, Us, n = [], [], [], 0; late = []
        for p in parts:
            x, y, w, h = pos[p['name']]; full = Image.fromarray(np.dstack([p['rgb'], p['a']])); pic = Image.merge('RGBA', [c.resize((w, h), Image.LANCZOS) for c in full.split()]) if k < 1 else full; im[y:y + h, x:x + w] = np.asarray(pic); b = p['box']; at = lambda uv: np.stack([(x + np.clip((uv[:, 0] - b[0]) / (b[2] - b[0]), 0, 1) * w) / aw, 1 - (y + (1 - np.clip((uv[:, 1] - b[1]) / (b[3] - b[1]), 0, 1)) * h) / ah], -1)
            if 'V' in p: late.append((p['name'], p['V'], p['F'], at(uv_of(p['V'])), p['blend'])); continue
            nu, nv = max(3, int((b[2] - b[0]) * 50)), max(3, int((b[3] - b[1]) * 50)); U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv)); uv = np.stack([b[0] + U * (b[2] - b[0]), b[1] + V * (b[3] - b[1])], -1).reshape(-1, 2); d = ray(uv); t = (p['y'] - CAM[1]) / np.where(d[:, 1] > .02, d[:, 1], 1e-6)
            lo = np.zeros(len(d)); hi = np.full(len(d), 90.) # where the line of sight meets the ground
            for i in range(26): m = (lo + hi) / 2; q3 = CAM + d * m[:, None]; under = q3[:, 2] < s.terr(q3[:, 0], q3[:, 1]) + .06; hi = np.where(under, m, hi); lo = np.where(under, lo, m)
            pt = CAM + d * np.minimum(t, lo)[:, None]; al = np.asarray(pic)[..., 3]; F = grid(nu, nv); gy = np.linspace(0, h, nv).astype(int); gx = np.linspace(0, w, nu).astype(int); keep = np.array([al[max(0, h - gy[j + 1] - 1):h - gy[j] + 1, max(0, gx[i] - 1):gx[i + 1] + 1].max() > 4 for j in range(nv - 1) for i in range(nu - 1)])
            if p['own']: late.append((p['name'], pt, F[keep], at(uv), True)); continue
            Vs.append(pt); Fs.append(F[keep] + n); Us.append(at(uv)); n += len(pt)
        pic = Image.fromarray(im); tx = s.g.tex(pic, 'WEBP', q); t = s.g.mat(tx, 'plants', True, True); solid = s.g.mat(tx, 'solid'); s.atlas = pic
        for name, V, F, uv, blend in late: used = np.unique(F); re = np.zeros(len(V), int); re[used] = np.arange(len(used)); c = V[used]; s.g.add(name, c, re[F], uv[used], t if blend else solid, ((c[:, 0].min() + c[:, 0].max()) / 2, (c[:, 1].min() + c[:, 1].max()) / 2, 0))
        s.g.add('plants', np.concatenate(Vs), np.concatenate(Fs), np.concatenate(Us), t)
    def beauty(s, path, spp=48, k=.7): only(lambda o: o.get('L') != 'gobo'); W, H = int(W0 * k), int(H0 * k); a = render(os.path.join(s.dir, 'beauty'), s.cam, W, H, spp); a[..., :3] /= np.maximum(a[..., 3:], .2); a = s.fog(a, s.pixels(W, H)); im = Image.fromarray(grade(a, s.exp)); m = [(W - W / OVER) / 2, (H - H / OVER) / 2]; im.save(os.path.join(s.dir, 'full.jpg')); im = im.crop((int(m[0]), int(m[1]), int(W - m[0]), int(H - m[1]))); im.save(path, quality=92); return im
    def save(s): s.g.save(os.path.join(OUT, s.name + '.glb'))

# ---------------------------------------------------------------- planting an arena
def img(name, a, colour=False):
    h, w = a.shape[:2]; b = np.ones((h, w, 4), np.float32); b[..., :3] = a if a.ndim == 3 else a[..., None]; i = bpy.data.images.new(name, w, h, float_buffer=True); i.colorspace_settings.name = 'Linear Rec.709' if colour else 'Non-Color'; i.pixels.foreach_set(b[::-1].ravel()); return i
def m_painted(name, col, ht, moss, micro=.01, rough=.82):
    """ground whose colour, height (metres) and moss are drawn as pictures; uv 0..1"""
    s = Mat(name); uv = s.n('ShaderNodeUVMap').outputs[0]; ti = lambda i: s.n('ShaderNodeTexImage', {'image': i, 'interpolation': 'Cubic'}, Vector=uv).outputs[0]; co = s.n('ShaderNodeNewGeometry').outputs['Position']; mk = ti(img(name + 'm', moss)); n1 = s.bump(s.noise(co, 55, 4, .7), micro, .35, s.bump(ti(img(name + 'h', ht)), 1., .8)); n2 = s.bump(s.noise(co, 85, 3, .8), .04, .8, n1); nm = s.n('ShaderNodeMix', {'data_type': 'VECTOR'}, i0=mk, i4=n1, i5=n2).outputs[1]; return s.done(s.pbr(ti(img(name + 'c', col, True)), rough, nm, .3))
class Wild:
    """scatters plants over the land. out(x, y): distance from the play area, which stays open; taken: circles nobody grows in"""
    def __init__(s, G, terr, out, taken=(), wet=None): s.G, s.terr, s.out, s.taken, s.wet, s.cells = G, terr, out, list(taken), wet, {}; s.k = 1.
    def cell(s, x, y, hang=.6): L = f'p{int((x + 30) // 5)}_{int((y + 30) // 2.4)}'; s.cells[L] = min(s.cells.get(L, 99), y - .15); return L
    def plant(s, kind, x, y, k=1., z=None, tilt=.12, low=None):
        me = s.G[kind][rng.integers(len(s.G[kind]))]; t = float(s.terr(x, y)) if z is None else z; low = TALL[kind] * k < .62 if low is None else low; return put(me, (x, y, t - .02), (rr(-tilt, tilt), rr(-tilt, tilt), rr(0, 6.28)), k, 'low' if low else s.cell(x, y))
    def free(s, x, y, r=.2): return s.out(x, y) > r and (s.wet is None or not s.wet(x, y)) and all((x - a) ** 2 + (y - b) ** 2 > (c + r) ** 2 for a, b, c in s.taken)
    def sow(s, kind, n, box, sc=(.8, 1.2), r=.3, near=None, keep=False):
        k = 0
        for _ in range(n * 30):
            if k >= n: break
            x, y = rr(box[0], box[2]), rr(box[1], box[3])
            if near is not None and rng.random() > near(x, y): continue
            if not s.free(x, y, r): continue
            s.plant(kind, x, y, rr(*sc) * (s.k if kind not in ('few', 'dead', 'grass', 'clover') else 1)); k += 1
            if keep: s.taken.append((x, y, r))
def bark_root(mat, terr, pts, r0, r1, sd, L='low', n=130, m=26, ridge=.16, name=None):
    p = [(x, y, (float(terr(x, y)) if z is None else z) + r0 * .3) for x, y, z in pts]; q = tube(p, np.linspace(1, 0, len(p)) ** .75 * (r0 - r1) + r1, n, m, ridge, sd, .85); return put(mesh(name or f'root{sd}', q[0], q[1], mat, q[2]), layer=L)
def trunk(mat, terr, x, y, R, sd, L, H=15, arms=9, lean=(-.5, .6)):
    P = [(x, y, float(terr(x, y)) - .8), (x + .1, y, 1.2), (x + lean[0] * .4, y + lean[1] * .4, 4), (x + lean[0], y + lean[1], 8), (x + lean[0], y + lean[1], max(9, H))]; m, n = 220, 240; q = tube(P, [R * 1.2, R * 1.0, R * .8, R * .74, R * .7], n, m, .1, sd, 1, .06); V = q[0].reshape(n, m, 3).copy(); th = np.arange(m) / m * 2 * PI; z = V[..., 2]; c0 = V.mean(1, keepdims=True); but = (np.abs(np.cos(th * arms / 2 + 1.2 * noise(P3(np.cos(th), np.sin(th), sd)))) ** 3)[None] * np.exp(-np.maximum(z - terr(x, y), 0) / 1.1) * 1.5; col_ = .16 * ridged(np.stack([np.cos(th)[None] * 2.4 + 0 * z, np.sin(th)[None] * 2.4 + 0 * z, z * .22], -1), 3); V = c0 + (V - c0) * (1 + but + col_)[..., None]; V[..., 2] = z; return put(mesh(f'tree{sd}', V.reshape(-1, 3), q[1], mat, q[2]), layer=L)
def land(terr, mat, moss, x=(-27, 27), y=(-14, 27), n=(700, 560), rough=.035, layer='low', name='land'): X, Y = np.meshgrid(np.linspace(*x, n[0]), np.linspace(*y, n[1])); Z = terr(X, Y) + rough * fbm(P3(X, Y) * 2.6, 4); return put(mesh(name, P3(X, Y, Z).reshape(-1, 3), grid(*n), mat, attr={'moss': np.broadcast_to(moss(X, Y), X.shape)}), layer=layer)
class Shade:
    """a canopy nobody sees, only its dappled shade"""
    def __init__(s, sun): s.sun = sun; m = m_leaf('shade', 0x26381a, 0x3c5422, 0x3c5422); s.g = [bush('gob', m, 260, 1.3, .55, oval, .5), bush('gob2', m, 200, 1.3, .5, oval, .5)]
    def at(s, x, y, k, d=12): put(s.g[rng.integers(2)], np.array([x, y, 0]) + s.sun * d, (rr(-.3, .3), rr(-.3, .3), rr(0, 6)), k, 'gobo')
def dusk(u, v): return np.clip(.34 * sstep(.6, 1.05, v) + .1 * sstep(.4, .0, v) * 0, 0, .5), np.array([.035, .085, .075])
def morning(u, v, k=1., side=1.):
    """thin haze, thicker at the back, with a few slanting shafts from the left"""
    a = (u - .1) * 1.0 + (v - 1) * 1.25; sh = np.maximum(0, noise(np.stack([a * 9, 0 * a, 0 * a + 3], -1))) ** 1.3 + .5 * np.maximum(0, noise(np.stack([a * 23, 0 * a, 0 * a + 8], -1))); return np.clip(k * (.26 * sstep(.62, 1.05, v) + .1 * sstep(.35, .75, v) * sstep(.75, 0, u) + .13 * sh * sstep(.95, .35, u + (1 - v) * .5) * sstep(.45, .95, v)), 0, .6), np.array([.56, .63, .47]) if not GLOW else np.array([.80, .74, .44])
def dressed(q, d, I, n, lx, ly, ed, sd=3, tones=(0x837d73, 0x9a9489, 0x8b8070), level=.74, relief=0.):
    """colour, height and moss of a stone floor. q: metres (h, w, 3); d: metres inside the stone; I: which stone; ed: 0..1 how overgrown"""
    g = np.random.default_rng(sd); big, mid, fine = fbm(q * .35 + 8, 3), fbm(q * 2.4 + 21, 5), fbm(q * 13 + 2, 4); stone = sstep(-.004, .012, d); ht = stone * (.026 * (1 - np.exp(-np.maximum(d, 0) / .02)) + g.normal(0, .0045, n)[I] + lx * g.normal(0, .006, n)[I] + ly * g.normal(0, .006, n)[I] + .006 * mid + .0025 * fine + relief) + (1 - stone) * (.004 * mid - .002)
    pit = sstep(.35, .6, fbm(q * 5 + 90, 4)); ht -= stone * pit * .005; joint = 1 - sstep(.0, .05, d); moss = sstep(.42, .62, joint * .42 + ed * .5 + .32 * fbm(q * 1.4 + 33, 5) + .1 * fine); grow = sstep(.3, .6, fbm(q * .5 + 12, 3) + .45 * ed); moss *= np.clip(ed * 1.2 + joint * (.35 + .65 * grow), 0, 1); ht += moss * .012 * (1 + fine)
    c = lambda k: np.array(srgb(k)[:3]); tone = g.uniform(0, 1, n)[I][..., None]; hue = g.uniform(0, .3, n)[I][..., None]; col = c(tones[0]) * (1 - tone) + c(tones[1]) * tone; col = col * (1 - hue) + c(tones[2]) * hue; col = col * (1 + .13 * mid + .1 * fine + .1 * big)[..., None] * (1 - .28 * pit[..., None]) * (1 - .16 * sstep(.1, .5, fbm(q * .8 + 77, 5))[..., None])
    dirt = c(0x4a3f31) * (1 + .35 * fine[..., None]); col = dirt * (1 - stone[..., None]) + col * stone[..., None]; col *= (1 - .22 * np.exp(-np.maximum(d, 0) / .02) * stone)[..., None]; k = sstep(-.3, .5, mid + fine)[..., None]; col = col * (1 - moss[..., None]) + (c(0x39461a) * (1 - k) + c(0x5e692c) * k) * moss[..., None]
    col *= (level + .16 * fbm(q * .22 + 51, 3))[..., None]; col = col * (1 - .3 * sstep(.05, .5, fbm(q * .3 + 5, 4))[..., None] * np.array([.0, .12, .3])); return ht, np.clip(col, 0, 1), moss
def lotus(name, mat, R=.16):
    p = []
    for k, (n, a, l) in enumerate([(9, .35, 1.), (8, .8, .85), (6, 1.2, .65)]): p += [leaf((0, 0, .04), i / n * 6.283 + k * .3, a, R * l, R * .42, oval, -.35, .5, 0, 0, 7, 2, 0, .5) for i in range(n)]
    return mesh(name, *_mk(p, mat))
def soil(q, o, tread, nd=None, dark=0x574430, pale=0x84694b, mossy=0.):
    """bare earth with pebbles, moss where nobody walks. o: metres outside the play area; tread: 0..1 how worn; nd: distance to the middle of a hollow"""
    c = lambda k: np.array(srgb(k)[:3]); X, Y = q[..., 0], q[..., 1]; big, mid, fine = fbm(q * .28 + 4, 4), fbm(q * 1.6 + 21, 5), fbm(q * 9 + 2, 5); _h_ = _h
    wild = sstep(-1.7, .9, o + 1.3 * big + .8 * mid - 1.1 * tread); ht = .05 * big + .022 * mid + .006 * fine - .02 * tread; col = c(dark) * (1 - tread[..., None]) + c(pale) * tread[..., None]; col = col * (1 + .16 * mid + .14 * fine + .1 * big)[..., None]
    damp = sstep(.12, .5, fbm(q * .5 + 70, 4)) * (1 - tread); col *= (1 - .32 * damp)[..., None]; ruts = ridged(q * np.array([.8, 2.2, 1]) + .4 * noise(q)[..., None] + 11, 4); ht += .008 * ruts
    # pebbles, half trodden in
    for cell, rmin, rmax, dens, lift in [(.55, .05, .13, .34, .6), (.24, .02, .05, .4, .7), (.13, .012, .024, .5, .7)]:
        i, j = np.floor(X / cell).astype(int), np.floor(Y / cell).astype(int); z = np.full_like(i, int(cell * 1000)); u = lambda k: _h_(i, j, z + k); have = u(1) < dens * (.45 + .55 * sstep(-.2, .5, fbm(q * .6 + 33, 3))) * (1 - .55 * tread); r = rmin + (rmax - rmin) * u(2) ** 2; cx, cy = (i + .5 + (u(3) - .5) * .5) * cell, (j + .5 + (u(4) - .5) * .5) * cell; th = u(5) * PI; dx, dy = X - cx, Y - cy; ex, ey = dx * np.cos(th) + dy * np.sin(th), (dy * np.cos(th) - dx * np.sin(th)) * (1.2 + .5 * u(6)); d = 1 - np.hypot(ex, ey) / r * (1 + .12 * noise(q * 14)); k = have * sstep(0, .12, d); ht += have * np.sqrt(np.clip(d, 0, 1)) * r * lift; tone = u(7); pc = (c(0x6f675a) * (1 - tone[..., None]) + c(0x9d9280) * tone[..., None]) * (1 + .15 * fine)[..., None]; col = col * (1 - k[..., None]) + pc * k[..., None]; rim_ = have * np.exp(-(d / .16) ** 2) * (d < 0); col *= (1 - .3 * rim_)[..., None]
    bowl = 0 * X if nd is None else sstep(1.18, .35, nd); ht -= .16 * bowl; col = col * (1 - .32 * bowl[..., None]); moss = sstep(.45, .8, wild * .85 + .5 * fbm(q * 1.1 + 90, 5) + .15 * fine - .7 * tread + mossy); k = sstep(-.4, .5, mid + fine)[..., None]; col = col * (1 - moss[..., None]) + (c(0x323c16) * (1 - k) + c(0x5b6229) * k) * moss[..., None]; ht += moss * .02 * (1 + fine)
    return ht, col, moss
def lamp(at, power, col, size=.3, aim=None, cone=90, blend=1.):
    import mathutils; l = bpy.data.lights.new('lamp', 'SPOT' if aim is not None else 'POINT'); l.energy = power; l.color = srgb(col)[:3]; l.shadow_soft_size = size; o = bpy.data.objects.new('lamp', l); bpy.context.scene.collection.objects.link(o); o.location = at
    if aim is not None: l.spot_size = math.radians(cone); l.spot_blend = blend; o.rotation_euler = (mathutils.Vector(at) - mathutils.Vector(aim)).to_track_quat('Z', 'Y').to_euler()
    return o
def m_glow(name, col, power): s = Mat(name); return s.done(s.n('ShaderNodeEmission', Color=srgb(col), Strength=power).outputs[0])
def lantern(wild, x, y, h, post, cloth, glow, sd, arm=.8, side=1., watts=150, col=0xffbd78):
    """a paper lantern in a cane cage on a bent pole, with its light"""
    z0 = float(wild.terr(x, y)); L = f'lan{sd}'; wild.cells[L] = y - .4; q = tube([(x, y, z0 - .3), (x + .03, y, z0 + h * .6), (x + .1 * side, y - .02, z0 + h), (x + arm * .6 * side, y - .06, z0 + h + .22), (x + arm * side, y - .1, z0 + h + .1)], [.055, .05, .042, .034, .024], 90, 14, .04, sd, 1, .04); put(mesh('lpost', q[0], q[1], post, np.stack([np.full(1260, .5), np.repeat(np.arange(90) / 90, 14)], -1), {'lv': np.full(1260, .4)}), layer=L)
    c = np.array([x + arm * side, y - .1, z0 + h - .42]); t = np.linspace(0, 1, 40); prof_ = .2 * np.sin(PI * (.12 + .76 * t)) ** .7; th = np.arange(48) / 48 * 2 * PI; T_, Z_ = np.meshgrid(th, t); R_ = prof_[:, None] * (1 + .012 * np.cos(Z_ * 2 * PI * 9)); b = put(mesh('paper', np.stack([np.cos(T_) * R_, np.sin(T_) * R_, (Z_ - .5) * .52], -1).reshape(-1, 3), grid(48, 40, True), glow), c, layer=L); b.visible_shadow = False
    for i in range(8): a = i / 8 * 2 * PI; p_ = np.stack([np.cos(a) * (prof_ + .012), np.sin(a) * (prof_ + .012), (t - .5) * .54], -1)[::5] + c; q = tube(p_, [.009] * len(p_), 30, 6, 0, 0, 1, 0); o = put(mesh('rib', q[0], q[1], cloth), layer=L); o.visible_shadow = False
    for z, r in ((-.27, .1), (.27, .1)): a = np.linspace(0, 2 * PI, 17); q = tube(np.stack([np.cos(a) * r, np.sin(a) * r, 0 * a + z], -1) + c, [.02] * 17, 50, 8, 0, 0, 1, 0); o = put(mesh('hoop', q[0], q[1], cloth), layer=L); o.visible_shadow = False
    q = tube([c + [0, 0, .26], c + [0, 0, .42], c + [0, 0, .54]], [.007] * 3, 8, 6, 0, 0, 1, 0); put(mesh('cord', q[0], q[1], cloth), layer=L); lamp(c, watts, col, .2)
