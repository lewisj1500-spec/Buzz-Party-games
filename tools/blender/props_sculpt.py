"""Sculpting kit for props_make.py and cat_make.py.
A thing is a distance function f(points) -> metres to its skin. Everything follows from that one function: the mesh (surface nets, then
Blender's decimate and UV unwrap), exact smooth normals, a normal map of the fine relief, and soft ambient shade. Colours are functions of the
place on the skin. Coordinates are three.js ones: x right, y up, z towards the camera. No light is baked, only colour and soft shade."""
import bpy, numpy as np, json, struct, io, math
from PIL import Image
F = np.float32

# ---------- small maths
def V(*a): return np.array(a, F)
def unit(v): v = np.asarray(v, F); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def ln(v): return np.sqrt(np.einsum('ij,ij->i', v, v))
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t):
    t = np.asarray(t, F)
    if np.ndim(a) == 1 and np.shape(a) == (3,): a = np.asarray(a, F)[None]
    if np.ndim(b) == 1 and np.shape(b) == (3,): b = np.asarray(b, F)[None]
    if (np.ndim(a) == 2 or np.ndim(b) == 2) and np.ndim(t) == 1: t = t[:, None]
    return a * (1 - t) + b * t
def smin(a, b, k):
    k = np.maximum(k, 1e-5); h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * 0.25
def smax(a, b, k): return -smin(-a, -b, k)
def hexc(h): c = np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], F) / 255; return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(F)  # to linear
def srgb(c): c = np.clip(c, 0, 1); return np.where(c < .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def rot(axis, a):
    x, y, z = unit(axis); c, s = math.cos(a), math.sin(a); C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]], F)
def frame(fwd, up=(0, 1, 0), roll=0):
    """columns: right, up, forward"""
    f = unit(fwd); r = unit(np.cross(up, f)); u = np.cross(f, r); M = np.stack([r, u, f], 1).astype(F); return M @ rot((0, 0, 1), roll) if roll else M
def local(p, c, M): return (p - np.asarray(c, F)) @ M  # M columns are the axes

def _hash(i, j, k, s):
    h = (i.astype(np.uint32) * np.uint32(374761393)) ^ (j.astype(np.uint32) * np.uint32(668265263)) ^ (k.astype(np.uint32) * np.uint32(2147483647)) ^ np.uint32((s * 1274126177) & 0xffffffff)
    h = (h ^ (h >> np.uint32(13))) * np.uint32(1274126177); h = (h ^ (h >> np.uint32(16))) * np.uint32(2246822519); return ((h ^ (h >> np.uint32(13))) & np.uint32(0xffffff)).astype(F) / 0xffffff
def noise(p, freq=1.0, seed=0):
    """value noise 0..1"""
    q = p * np.asarray(freq, F) + 100.5; i = np.floor(q); f = (q - i).astype(F); f = f * f * (3 - 2 * f); i = i.astype(np.int64); x, y, z = i[:, 0], i[:, 1], i[:, 2]; o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                o = o + _hash(x + a, y + b, z + c, seed) * (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
    return o.astype(F)
def fbm(p, freq=1.0, seed=0, n=3): 
    f = np.asarray(freq, F); return sum(noise(p, f * 2.03 ** i, seed + i) * .5 ** i for i in range(n)) / sum(.5 ** i for i in range(n))

# ---------- shapes
def ball(p, c, r): return ln(p - np.asarray(c, F)) - r
def ell(p, c, r, M=None):
    q = local(p, c, M) if M is not None else p - np.asarray(c, F); r = np.asarray(r, F); a = ln(q / r); b = ln(q / (r * r)); return np.where(a < 1e-4, -r.min(), a * (a - 1) / np.maximum(b, 1e-6)).astype(F)
def cone(p, a, b, ra, rb):
    """a limb from a to b, thick ra and rb"""
    a, b = np.asarray(a, F), np.asarray(b, F); d = b - a; t = np.clip((p - a) @ d / (d @ d), 0, 1); return ln(p - a - t[:, None] * d) - (ra + (rb - ra) * t * t * (3 - 2 * t))
def curve(pts, n=24):
    """smooth line through points (any number of columns)"""
    P = np.asarray(pts, F); P = np.concatenate([2 * P[:1] - P[1:2], P, 2 * P[-1:] - P[-2:-1]]); o = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]; t = np.linspace(0, 1, n, endpoint=False)[:, None]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.concatenate(o + [P[-2:-1]]).astype(F)
def tube(p, line):
    """distance to a fat line: rows x y z radius"""
    best = np.full(len(p), 9., F)
    for i in range(len(line) - 1): best = np.minimum(best, cone(p, line[i, :3], line[i + 1, :3], line[i, 3], line[i + 1, 3]))
    return best

def chunks(f, p, n=400000): return np.concatenate([np.asarray(f(p[i:i + n]), F) for i in range(0, len(p), n)]) if len(p) > n else np.asarray(f(p), F)
def grad(f, p, e=.002):
    k = np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], F); return unit(sum(k[i][None] * chunks(f, p + k[i] * F(e))[:, None] for i in range(4)))

# ---------- skin
def nets(f, lo, hi, h):
    """naive surface nets → vertices, quads"""
    lo, hi = np.asarray(lo, F), np.asarray(hi, F); n = np.ceil((hi - lo) / h).astype(int) + 1
    ax = [lo[i] + h * np.arange(n[i], dtype=F) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); D = chunks(f, G).reshape(n); S = D < 0; m = n - 1
    corners = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]; cut = lambda A, c: A[c[0]:c[0] + m[0], c[1]:c[1] + m[1], c[2]:c[2] + m[2]]
    cnt = sum(cut(S, c).astype(np.int8) for c in corners); act = (cnt > 0) & (cnt < 8); idx = np.full(m, -1, np.int64); I = np.argwhere(act); idx[act] = np.arange(len(I)); acc = np.zeros((len(I), 3), F); num = np.zeros(len(I), F)
    for a in corners:
        for x in range(3):
            if a[x]: continue
            b = list(a); b[x] = 1; da = D[I[:, 0] + a[0], I[:, 1] + a[1], I[:, 2] + a[2]]; db = D[I[:, 0] + b[0], I[:, 1] + b[1], I[:, 2] + b[2]]; hit = (da < 0) != (db < 0); t = np.where(hit, da / np.where(hit, da - db, 1), 0)
            q = np.tile(np.array(a, F), (len(I), 1)); q[:, x] += t; acc += q * hit[:, None]; num += hit
    verts = lo + h * (I + acc / num[:, None]); quads = []
    for x in range(3):
        u, v = (x + 1) % 3, (x + 2) % 3; e = [slice(None)] * 3; g = [slice(None)] * 3; e[x] = slice(0, -1); g[x] = slice(1, None); A, B = S[tuple(e)], S[tuple(g)]; E = np.argwhere(A != B); E = E[(E[:, u] > 0) & (E[:, v] > 0) & (E[:, u] < m[u]) & (E[:, v] < m[v])]; flip = B[E[:, 0], E[:, 1], E[:, 2]]
        def at(du, dv): q = E.copy(); q[:, u] -= du; q[:, v] -= dv; return idx[q[:, 0], q[:, 1], q[:, 2]]
        Q = np.stack([at(1, 1), at(0, 1), at(0, 0), at(1, 0)], 1); Q[flip] = Q[flip][:, ::-1]; quads.append(Q)
    return verts.astype(F), np.concatenate(quads)
def settle(f, v, times=3, e=.002, most=.02):
    for _ in range(times): d = chunks(f, v); g = grad(f, v, e); v = v - g * np.clip(d, -most, most)[:, None]
    return v.astype(F)
def bmesh_of(name, v, faces, uv=None):
    m = bpy.data.meshes.new(name); m.from_pydata(v.tolist(), [], faces.tolist()); m.update(); o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o); return o
def tris_of(o):
    d = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = d.to_mesh(); m.calc_loop_triangles(); v = np.empty(len(m.vertices) * 3, F); m.vertices.foreach_get('co', v); t = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('vertices', t); d.to_mesh_clear(); return v.reshape(-1, 3), t.reshape(-1, 3)
def skin(f, lo, hi, h, tris, smooth=None, fine=.002, near=None):
    """mesh of f with about `tris` triangles, lying exactly on it. smooth: a calmer version of f to mesh (the relief then goes to the normal map). near=(place, radius, k): more triangles around that place"""
    s = smooth or f; v, q = nets(s, lo, hi, h); v = settle(s, v, 2, h * .5, h)
    if near: # blow that part up before thinning out, and shrink it back afterwards
        c, R, k = near; r = np.linspace(0, 12, 6000); r2 = r * (1 + k * (1 - step(R, R * 3.4, r))); to = lambda v, x, y: c + (v - c) * (np.interp(ln(v - c), x, y) / np.maximum(ln(v - c), 1e-6))[:, None]; v = to(v, r, r2).astype(F)
    o = bmesh_of('tmp', v, q); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris / (2 * len(q))); v, t = tris_of(o); bpy.data.objects.remove(o)
    if near: v = to(v, r2, r).astype(F)
    v = settle(s, v, 2, h * .4, h); return v, t

# ---------- a picture for several things
class Part:
    """one mesh. f: exact shape (relief, shade), nf: shape for the smooth normals, col(p, n) → linear rgb, rough"""
    def __init__(s, name, v, t, f=None, col=None, nf=None, ao=1.0, floor=None, eps=.003, n=None, dens=1.0, fine=.0015, shade=None, cull=None):
        s.name, s.v, s.t, s.f, s.col, s.nf, s.ao, s.floor, s.eps, s.dens, s.fine, s.shade = name, v, t, f, col, nf or f, ao, floor, eps, dens, fine, shade
        s.n = n if n is not None else grad(s.nf, v, eps); s.uv = None
def unwrap(parts, margin=.0015, angle=76):
    """all parts into one square; dens makes a part sharper"""
    obs = []
    for k, p in enumerate(parts): o = bmesh_of(p.name, p.v * p.dens + np.array([k * 9, 0, 0]), p.t); obs.append(o)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]; n = [len(p.t) for p in parts]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(angle), island_margin=0, area_weight=.3, correct_aspect=False, scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=margin, shape_method='CONCAVE' if len(o.data.polygons) < 80000 else 'AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    m = o.data; uv = np.empty(len(m.loops) * 2, F); m.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2); i = 0
    for p, k in zip(parts, n): p.uv = np.clip(uv[i:i + k], 0, 1); i += k
    bpy.data.objects.remove(o)
def raster(uv, N):
    """which triangle covers which texel (v down), and where in it"""
    own = np.full((N, N), -1, np.int32); bar = np.zeros((N, N, 2), F); P = uv.copy(); P[..., 1] = 1 - P[..., 1]; P = P * N - .5
    lo = np.maximum(np.floor(P.min(1)).astype(int), 0); hi = np.minimum(np.ceil(P.max(1)).astype(int), N - 1)
    for i in range(len(P)):
        a, b, c = P[i]; x0, y0 = lo[i]; x1, y1 = hi[i]; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9 or x1 < x0 or y1 < y0: continue
        X = np.arange(x0, x1 + 1, dtype=F)[None]; Y = np.arange(y0, y1 + 1, dtype=F)[:, None]; w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d
        e = -.02; ok = (w1 >= e) & (w2 >= e) & (w1 + w2 <= 1 - e); s = own[y0:y1 + 1, x0:x1 + 1]; s[ok] = i; bs = bar[y0:y1 + 1, x0:x1 + 1]; bs[..., 0][ok] = np.broadcast_to(w1, ok.shape)[ok]; bs[..., 1][ok] = np.broadcast_to(w2, ok.shape)[ok]
    return own, bar
def shade(f, p, n, floor=None, reach=.35, k=1.0):
    """soft ambient shade: how open the place is. 1 = open sky"""
    o = np.zeros(len(p), F); ws = 0; side = unit(np.cross(n, np.array([.3, .9, .2], F))); s2 = np.cross(n, side)
    for d, w in ((.12, 1.), (.35, .8), (1., .6)):
        for t in (0, 1, 2, 3):
            dr = unit(n + .75 * (side * math.cos(t * 1.571 + d) + s2 * math.sin(t * 1.571 + d))); q = p + dr * F(d * reach); h = chunks(f, q)
            if floor is not None: h = np.minimum(h, q[:, 1] - floor + .3 * d * reach)
            o += w * np.clip(1 - h / (d * reach * .8), 0, 1.0); ws += w
    a = 1 - o / ws * 1.05 * k; return np.clip(a, 0, 1) ** 1.2
def pad(img, own, times):
    img = img.copy(); have = own >= 0
    for _ in range(times):
        acc = np.zeros_like(img); c = np.zeros(have.shape, F)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            h = np.roll(have, (dy, dx), (0, 1)); acc += np.roll(img, (dy, dx), (0, 1)) * h[..., None]; c += h
        new = ~have & (c > 0); img[new] = acc[new] / c[new][:, None]; have = have | new
    img[~have] = img[have].mean(0); return img
def paint(parts, N, normals=True, floor_ao=.25, reach=.35, log=print):
    """→ colour (sRGB 0..1), normal map, roughness"""
    uv = np.concatenate([p.uv for p in parts]); own, bar = raster(uv, N); C = np.zeros((N, N, 3), F); Nm = np.zeros((N, N, 3), F); Nm[...] = (.5, .5, 1); R = np.full((N, N, 1), .8, F); i0 = 0; log('texels used %.2f' % (own >= 0).mean())
    for p in parts:
        ys, xs = np.nonzero((own >= i0) & (own < i0 + len(p.t))); t = own[ys, xs] - i0; b = bar[ys, xs]; w = np.stack([1 - b[:, 0] - b[:, 1], b[:, 0], b[:, 1]], 1)[..., None]; i0 += len(p.t); tv = p.v[p.t[t]]; P = (tv * w).sum(1).astype(F); Ns = unit((p.n[p.t[t]] * w).sum(1))
        if p.f is None: a = np.ones(len(P), F) if p.shade is None else p.shade(P, Ns); Nf = Ns
        else:
            Q = settle(p.f, P, 1 if p.nf is p.f else 2, p.fine, .01); Nf = grad(p.f, Q, p.fine) if normals else Ns; back = (Nf * Ns).sum(1) < .15; Nf[back] = Ns[back]; av = shade(p.f, p.v, p.n, p.floor, reach * p.ao); a = (av[p.t[t]] * w[..., 0]).sum(1)  # soft shade needs no more places than the corners
            if p.shade is not None: a = a * p.shade(P, Ns)
            P = Q
        c, r = p.col(P, Nf); a = floor_ao + (1 - floor_ao) * a; warm = np.stack([a ** .92, a, a ** 1.06], 1); C[ys, xs] = srgb(c * warm); R[ys, xs, 0] = r
        if normals and p.f is not None:
            e1, e2 = tv[:, 1] - tv[:, 0], tv[:, 2] - tv[:, 0]; q = p.uv[t]; d1, d2 = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]; det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]; sg = np.sign(det)[:, None]
            T = unit((e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) * sg); B = unit((e2 * d1[:, 0:1] - e1 * d2[:, 0:1]) * sg); T = unit(T - Ns * (T * Ns).sum(1, keepdims=True)); B = unit(B - Ns * (B * Ns).sum(1, keepdims=True) - T * (B * T).sum(1, keepdims=True) * .5)
            Nm[ys, xs] = np.stack([(Nf * T).sum(1), (Nf * B).sum(1), np.maximum((Nf * Ns).sum(1), .05)], 1) * .5 + .5
        log('painted', p.name, len(P))
    k = max(4, N // 200); return pad(C, own, k), pad(Nm, own, k), pad(R, own, k)
def vertex_shade(p, lo=.3, reach=.35): return lo + (1 - lo) * shade(p.f, p.v, p.n, p.floor, reach)

# ---------- the file, written by hand: exact normals, compact numbers
def picture(a, size=None, q=88, fmt='WEBP', grey=False):
    a = np.clip(a, 0, 1); im = Image.fromarray((a * 255 + .5).astype(np.uint8) if a.shape[2] == 3 else np.repeat((a * 255 + .5).astype(np.uint8), 3, 2))
    if size and size != im.width: im = im.resize((size, size), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, fmt, quality=q, **({'method': 6} if fmt == 'WEBP' else {'optimize': True})); return b.getvalue(), 'image/' + fmt.lower()
class Glb:
    def __init__(s): s.j = {'asset': {'version': '2.0', 'generator': 'tools/blender'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'materials': [], 'accessors': [], 'bufferViews': [], 'buffers': [{}]}; s.b = bytearray(); s.tris = 0
    def view(s, data, target=None):
        while len(s.b) % 4: s.b.append(0)
        v = {'buffer': 0, 'byteOffset': len(s.b), 'byteLength': len(data)}
        if target: v['target'] = target
        s.b += data; s.j['bufferViews'].append(v); return len(s.j['bufferViews']) - 1
    def acc(s, a, ct, ty, norm=False, box=False, target=34962, stride=None):
        v = s.view(a.tobytes(), target); 
        if stride: s.j['bufferViews'][v]['byteStride'] = stride
        d = {'bufferView': v, 'componentType': ct, 'count': len(a), 'type': ty}
        if norm: d['normalized'] = True
        if box: d['min'] = [float(x) for x in a.min(0)]; d['max'] = [float(x) for x in a.max(0)]
        s.j['accessors'].append(d); return len(s.j['accessors']) - 1
    def image(s, data, mime):
        s.j.setdefault('images', []).append({'bufferView': s.view(data), 'mimeType': mime}); s.j.setdefault('samplers', [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}]); t = {'sampler': 0, 'source': len(s.j['images']) - 1}
        if 'webp' in mime: t['extensions'] = {'EXT_texture_webp': {'source': t.pop('source')}}; [s.j.setdefault(k, []).append('EXT_texture_webp') for k in ('extensionsUsed', 'extensionsRequired') if 'EXT_texture_webp' not in s.j.get(k, [])]
        s.j.setdefault('textures', []).append(t); return {'index': len(s.j['textures']) - 1}
    def material(s, name, color=(1, 1, 1, 1), rough=.8, metal=0, tex=None, rtex=None, ntex=None, emit=None, etex=None, nscale=1, **kw):
        p = {'baseColorFactor': [float(x) for x in color] + ([1.0] if len(color) == 3 else []), 'roughnessFactor': rough, 'metallicFactor': metal}; m = {'name': name, 'pbrMetallicRoughness': p, **kw}
        if tex: p['baseColorTexture'] = tex
        if rtex: p['metallicRoughnessTexture'] = rtex
        if ntex: m['normalTexture'] = {**ntex, 'scale': nscale}
        if emit: m['emissiveFactor'] = emit
        if etex: m['emissiveTexture'] = etex
        s.j['materials'].append(m); return len(s.j['materials']) - 1
    def prim(s, v, n, t, mat, uv=None, color=None, morphs=None):
        """uv per corner (tris,3,2) or per vertex; color: grey per vertex"""
        t = np.asarray(t); 
        if uv is not None and uv.ndim == 3:
            key = np.concatenate([t.reshape(-1, 1), np.round(uv.reshape(-1, 2) * 65535).astype(np.int64)], 1); u, inv = np.unique(key, axis=0, return_inverse=True); src = u[:, 0]; UV = u[:, 1:].astype(np.float64); UV[:, 1] = 65535 - UV[:, 1]; t = inv.reshape(-1, 3)
        else: src = np.arange(len(v)); UV = None if uv is None else np.round(np.stack([uv[:, 0], 1 - uv[:, 1]], 1) * 65535)
        def n8(x): o = np.zeros((len(x), 4), np.int8); o[:, :3] = np.round(unit(x) * 127); return o
        a = {'POSITION': s.acc(v[src].astype(F), 5126, 'VEC3', box=True), 'NORMAL': s.acc(n8(n[src]), 5120, 'VEC3', norm=True, stride=4)}; s.j.setdefault('extensionsUsed', []); [s.j.setdefault(k, []).append('KHR_mesh_quantization') for k in ('extensionsUsed', 'extensionsRequired') if 'KHR_mesh_quantization' not in s.j.get(k, [])]
        if UV is not None: a['TEXCOORD_0'] = s.acc(UV.astype(np.uint16), 5123, 'VEC2', norm=True)
        if color is not None: c = np.asarray(color)[src]; c = np.repeat(c[:, None], 3, 1) if c.ndim == 1 else c; o = np.full((len(c), 4), 255, np.uint8); o[:, :3] = np.round(np.clip(c, 0, 1) * 255); a['COLOR_0'] = s.acc(o, 5121, 'VEC4', norm=True)
        big = len(src) > 65535; p = {'attributes': a, 'indices': s.acc(t.reshape(-1).astype(np.uint32 if big else np.uint16), 5125 if big else 5123, 'SCALAR', target=34963), 'material': mat}; s.tris += len(t)
        if morphs: p['targets'] = [{'POSITION': s.acc((mv - v)[src].astype(F), 5126, 'VEC3', box=True)} for mv in morphs]
        return p
    def node(s, name, prims, parent=None, at=None, extras=None, morphnames=None):
        n = {'name': name}
        if prims: m = {'name': name, 'primitives': prims}; s.j['meshes'].append(m); n['mesh'] = len(s.j['meshes']) - 1
        if morphnames: m['extras'] = {'targetNames': morphnames}; m['weights'] = [0.0] * len(morphnames)
        if at is not None: n['translation'] = [float(x) for x in at]
        if extras: n['extras'] = extras
        s.j['nodes'].append(n); i = len(s.j['nodes']) - 1
        if parent is None: s.j['scenes'][0]['nodes'].append(i)
        else: s.j['nodes'][parent].setdefault('children', []).append(i)
        return i
    def save(s, path):
        while len(s.b) % 4: s.b.append(0)
        s.j['buffers'][0]['byteLength'] = len(s.b); j = json.dumps(s.j, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
        open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(s.b)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(s.b), 0x004E4942) + bytes(s.b)); print(path, s.tris, 'triangles', (28 + len(j) + len(s.b)) // 1024, 'kB')
def grid(P, close_u=False, close_v=False, flip=False):
    """a surface given as rows of points (n, m, 3) → v, tris, normals"""
    n, m = P.shape[:2]; a = np.arange(n * m).reshape(n, m); A = np.concatenate([a, a[:1]]) if close_u else a; A = np.concatenate([A, A[:, :1]], 1) if close_v else A; q = np.stack([A[:-1, :-1], A[1:, :-1], A[1:, 1:], A[:-1, 1:]], -1).reshape(-1, 4)
    if flip: q = q[:, ::-1]
    t = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); v = P.reshape(-1, 3).astype(F); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); nn = np.zeros_like(v); [np.add.at(nn, t[:, i], fn) for i in range(3)]; t = t[ln(fn) > 1e-10]; return v, t, unit(nn)
def sweep(line, sides=8):
    """pipe along rows x y z radius"""
    p = line[:, :3]; T = unit(np.gradient(p, axis=0)); u = unit(np.cross(T[0], (.31, .9, .27))); rows = []
    for i in range(len(p)): u = unit(u - T[i] * (u @ T[i])); w = np.cross(T[i], u); a = np.linspace(0, 2 * np.pi, sides, endpoint=False); rows.append(p[i] + line[i, 3] * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * w))
    return grid(np.array(rows), close_v=True)
def lathe(prof, n=48): 
    pr = np.asarray(prof, F); a = np.linspace(0, 2 * np.pi, n, endpoint=False); return grid(np.stack([pr[:, None, 0] * np.sin(a)[None], np.repeat(pr[:, 1:2], n, 1), pr[:, None, 0] * np.cos(a)[None]], -1), close_v=True)
def join(*m): 
    v, t, n, k = [], [], [], 0
    for a in m: v.append(a[0]); t.append(a[1] + k); n.append(a[2]); k += len(a[0])
    return np.concatenate(v), np.concatenate(t), np.concatenate(n)
