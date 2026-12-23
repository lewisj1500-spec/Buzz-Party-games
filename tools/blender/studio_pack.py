"""Puts the studio together: the baked room (studio_set.py), the desks (modelled here) -> assets/models/studio.glb; the audience and crew pictures (studio_people.py) -> studio-audience.webp, studio-crew.webp.
python studio_pack.py ROOM.npy PEOPLE_DIR"""
import sys, os, json, struct, math
import numpy as np
from PIL import Image, ImageFilter
MODELS = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'models')); os.makedirs(MODELS, exist_ok=True); PI = math.pi

# ---------------------------------------------------------------- desks
def outline(w, h, r, n=5, e=6):
    """rounded rectangle, anticlockwise, with a few points along its sides so that it can be bent"""
    P = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)): P += [(cx + math.cos(math.radians(a0 + 90 * i / n)) * r, cy + math.sin(math.radians(a0 + 90 * i / n)) * r) for i in range(n + 1)]
    Q = []
    for i, p in enumerate(P):
        q = P[(i + 1) % len(P)]; k = e if math.dist(p, q) > 0.12 else 1; Q += [(p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k) for j in range(k)]
    return np.array(Q)
def slab(O, t, bev, caps=4):
    """outline O (a, b) given thickness t along c with round edges, tops filled in rings. -> (vertices as a, b, c), faces"""
    m = len(O); d = np.roll(O, -1, 0) - np.roll(O, 1, 0); n = np.stack([d[:, 1], -d[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; R = []
    k = [(bev * (1 - math.sin(a)), t / 2 - bev + bev * math.cos(a)) for a in np.linspace(0, PI / 2, 4)]; sec = k + [(i, -c) for i, c in k[::-1]]; mid = O.mean(0)
    top = [np.column_stack([mid + (O - n * bev - mid) * q, np.full(m, t / 2)]) for q in np.linspace(0.0005, 0.96, caps)]; bot = [r * [1, 1, -1] for r in top[::-1]]
    R = top + [np.column_stack([O - n * i, np.full(m, c)]) for i, c in sec] + bot; F = []
    for j in range(len(R) - 1):
        for i in range(m): a, b = j * m + i, j * m + (i + 1) % m; F += [(a, a + m, b + m), (a, b + m, b)]
    return np.concatenate(R), np.array(F)
def lathe(P, n=40): v = np.array([(math.sin(2 * PI * i / n) * r, y, math.cos(2 * PI * i / n) * r) for r, y in P for i in range(n)]); return v, np.array([t for j in range(len(P) - 1) for i in range(n) for a, b in [(j * n + i, j * n + (i + 1) % n)] for t in ((a, b, b + n), (a, b + n, a + n))])
def tube(L, r, m=7, closed=True):
    L = np.array(L); n = len(L); t = np.roll(L, -1, 0) - np.roll(L, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9; ref = np.array([0.13, 0.21, 0.97]); u = np.cross(t, ref); u /= np.linalg.norm(u, axis=1)[:, None]; w = np.cross(t, u); v = np.concatenate([L + r * (math.cos(2 * PI * k / m) * u + math.sin(2 * PI * k / m) * w) for k in range(m)]); return v, np.array([q for k in range(m) for i in range(n if closed else n - 1) for a, b, c, d in [(k * n + i, k * n + (i + 1) % n, (k + 1) % m * n + (i + 1) % n, (k + 1) % m * n + i)] for q in ((a, b, c), (a, c, d))])
def join(L):
    V, F, n = [], [], 0
    for v, f in L: V.append(v); F.append(f + n); n += len(v)
    return np.concatenate(V), np.concatenate(F)
def node(L, flip=()):
    v, f = join(L); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); no = np.zeros_like(v)
    for k in range(3): np.add.at(no, f[:, k], fn)
    no /= np.linalg.norm(no, axis=1)[:, None] + 1e-12; return dict(POSITION=v, NORMAL=no, idx=f.reshape(-1).astype(np.uint32))
def out(v, f): # make a closed shape face outwards
    vol = np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum(); return (v, f if vol > 0 else f[:, ::-1])
TOP = 0.92 # a slim post, a panel with name and score, a red buzzer on top. The front of the panel leans back a little
LEAN = 0.16; PY = 0.68; tip = lambda v: np.stack([v[:, 0], PY + v[:, 1] * math.cos(LEAN) + v[:, 2] * math.sin(LEAN), v[:, 2] * math.cos(LEAN) - v[:, 1] * math.sin(LEAN)], 1)
def out(v, f):
    vol = np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum(); return (v, f if vol > 0 else f[:, ::-1])
def lying(O, t, y, bev, z0=0.0): v, f = slab(O, t, bev); return out(np.stack([v[:, 0], y + v[:, 2], z0 + v[:, 1]], 1), f)
def panel(w, h, t, r, bev, dz=0.0): v, f = slab(outline(w, h, r), t, bev); v = v + [0, 0, dz]; return out(tip(v), f)
rim = [(a, b, 0.048) for a, b in outline(0.655, 0.455, 0.055)]
post = out(*lathe([(0.0005, 0.0), (0.205, 0.0), (0.215, 0.012), (0.205, 0.026), (0.07, 0.036), (0.042, 0.06), (0.036, 0.12), (0.036, 0.62), (0.0005, 0.62)], 32))
collar = out(*lathe([(0.0005, TOP - 0.02), (0.118, TOP - 0.02), (0.122, TOP + 0.004), (0.118, TOP + 0.016), (0.096, TOP + 0.022), (0.090, TOP + 0.018), (0.0005, TOP + 0.018)], 40))
dome = lathe([(0.088, TOP + 0.012)] + [(0.088 * math.cos(a), TOP + 0.018 + 0.074 * math.sin(a)) for a in np.linspace(0, PI / 2, 11)], 36)
desk = [('desk_body', node([panel(0.67, 0.47, 0.085, 0.06, 0.018), lying(outline(0.60, 0.17, 0.06), 0.034, TOP - 0.02, 0.012, -0.03)])), ('desk_metal', node([post, collar])), ('desk_line', node([tube(tip(np.array(rim)), 0.0085)])), ('desk_dome', node([dome]))]
# the contestants' step: a long round-ended stage, a brass lip, a row of globes let into its edge
SW, SD, SH = 9.0, 2.3, 0.30; so = outline(SW, SD, 1.0, 14, 24); sm = outline(SW - 0.03, SD - 0.03, 0.985, 14, 24)
def upright(O, P): # profile [(inset, y)] round outline O
    d = np.roll(O, -1, 0) - np.roll(O, 1, 0); n = np.stack([d[:, 1], -d[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None]; m = len(O); v = np.concatenate([np.stack([(O - n * i)[:, 0], np.full(m, y), (O - n * i)[:, 1]], 1) for i, y in P]); f = [t for j in range(len(P) - 1) for i in range(m) for a, b in [(j * m + i, j * m + (i + 1) % m)] for t in ((a, a + m, b + m), (a, b + m, b))]; return v, np.array(f)
def flat(O, y): m = len(O); return np.concatenate([[[0, y, 0]], np.stack([O[:, 0], np.full(m, y), O[:, 1]], 1)]), np.array([(0, 1 + (i + 1) % m, 1 + i) for i in range(m)])
def facing(q, up=False): # outlines run anticlockwise seen from above with z towards us: make sure sides look out and tops look up
    v, f = q; fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); c = v[f].mean(1); s = fn[:, 1].sum() if up else (fn[:, 0] * c[:, 0] + fn[:, 2] * c[:, 2]).sum(); return (v, f if s > 0 else f[:, ::-1])
path = np.concatenate([so, so[:1]]); run = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); nb = round(run[-1] / 0.175); at = np.stack([np.interp(np.arange(nb) * run[-1] / nb, run, path[:, k]) for k in (0, 1)], 1)
extra = [('step_top', node([facing(flat(sm, SH), True)])), ('step_side', node([facing(upright(so, [(0.05, 0.0), (0.05, 0.035), (0.075, 0.05), (0.075, 0.235), (0.05, 0.25)]))])), ('step_lip', node([facing(upright(so, [(0.05, 0.25), (0.004, 0.25), (0.0, 0.256), (0.0, SH - 0.008), (0.006, SH - 0.002), (0.03, SH), (0.06, SH)])), facing(upright(so, [(0.075, 0.05), (0.02, 0.045), (0.015, 0.04), (0.015, 0.0)]))])), ('riser', node([out(*lathe([(0.0005, 0), (0.86, 0.0), (0.86, 0.225), (0.853, 0.24), (0.84, 0.246), (0.6, 0.246), (0.3, 0.246), (0.0005, 0.246)], 64))])), ('riser_line', node([tube([(math.sin(2 * PI * i / 64) * 0.861, 0.20, math.cos(2 * PI * i / 64) * 0.861) for i in range(64)], 0.007)]))]

def write(path, nodes, extras):
    J = dict(asset=dict(version='2.0', generator='studio_pack.py'), scene=0, scenes=[dict(nodes=list(range(len(nodes))), extras=extras)], nodes=[], meshes=[], accessors=[], bufferViews=[], buffers=[]); buf = bytearray()
    def acc(a, kind, target, norm=False):
        while len(buf) % 4: buf.append(0)
        J['bufferViews'].append(dict(buffer=0, byteOffset=len(buf), byteLength=a.nbytes, target=target)); buf.extend(a.tobytes()); d = dict(bufferView=len(J['bufferViews']) - 1, componentType={'float32': 5126, 'uint16': 5123, 'uint32': 5125, 'uint8': 5121}[a.dtype.name], count=len(a) if a.ndim > 1 else a.size, type=kind)
        if norm: d['normalized'] = True
        if kind == 'VEC3': d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
        J['accessors'].append(d); return len(J['accessors']) - 1
    for name, g in nodes:
        if 'COLOR_0' in g: # the room: places as 16 bit fractions of a 40 m cube (studio-room.js unfolds them), light in 8 bits, 16 for the deck
            at = dict(_AT=acc(np.concatenate([np.round((g['POSITION'] / 40 + 0.5) * 65535), np.zeros((len(g['POSITION']), 1))], 1).astype(np.uint16), 'VEC4', 34962, True), POSITION=acc(np.zeros((1, 3), np.float32), 'VEC3', 34962))
            for k in ('COLOR_0', '_COOL'): at[k] = acc(g[k] if name == 'floor' else np.round(g[k] / 257.0).astype(np.uint8), 'VEC4', 34962, True)
        else: at = dict(POSITION=acc(g['POSITION'].astype(np.float32), 'VEC3', 34962))
        if 'NORMAL' in g: at['NORMAL'] = acc(g['NORMAL'].astype(np.float32), 'VEC3', 34962)
        ix = g['idx'].astype(np.uint16 if len(g['POSITION']) < 65535 else np.uint32).reshape(-1); J['meshes'].append(dict(name=name, primitives=[dict(attributes=at, indices=acc(ix, 'SCALAR', 34963))])); J['nodes'].append(dict(name=name, mesh=len(J['meshes']) - 1)); print(name, len(g['POSITION']), 'vertices', len(ix) // 3, 'triangles')
    while len(buf) % 4: buf.append(0)
    J['buffers'].append(dict(byteLength=len(buf))); j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    with open(path, 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf))
    print(path, os.path.getsize(path) // 1024, 'KB')
def bulbs(L, n=14, m=8): # little globes; how far along the chase each is goes into its normals
    P, N, F = [], [], []
    for x, y, z, r, k in L:
        o = len(P)
        for j in range(m + 1):
            for i in range(n): a, b = PI * j / m, 2 * PI * i / n; P.append((x + math.sin(a) * math.cos(b) * r, y + math.cos(a) * r, z + math.sin(a) * math.sin(b) * r)); N.append((k, r, math.cos(a)))
        F += [q for j in range(m) for i in range(n) for a, b in [(o + j * n + i, o + j * n + (i + 1) % n)] for q in ((a, b, b + n), (a, b + n, a + n))]
    return dict(POSITION=np.array(P), NORMAL=np.array(N), idx=np.array(F).reshape(-1))
room = np.load(sys.argv[1], allow_pickle=True).item(); ex = room['extras']; B_ = ex.pop('bulbs', []); write(os.path.join(MODELS, 'studio.glb'), room['nodes'] + desk + extra + [('step_bulbs', bulbs([(x * 0.989, 0.142, z * 0.955, 0.036, i / nb * 8) for i, (x, z) in enumerate(at)], 12, 5))] + ([('bulbs', bulbs(B_, 10, 5))] if B_ else []), ex)

# ---------------------------------------------------------------- pictures
def bleed(im, soft): # let colour run out under the transparent rim, so that no dark or light seam shows
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(soft)) if soft else im).astype(np.float32); c, al = a[..., :3], a[..., 3:] / 255; pre = np.asarray(im).astype(np.float32); p = pre[..., :3] * (pre[..., 3:] / 255); f = lambda x, r: np.asarray(Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
    A3 = np.repeat(pre[..., 3:], 3, 2); num, den = f(p, max(soft, 0.6)), f(A3, max(soft, 0.6)) / 255; wide, wd = f(p, 6), f(A3, 6) / 255; col = np.where(den > 0.05, num / np.maximum(den, 0.05), wide / np.maximum(wd, 0.02)); return Image.fromarray(np.concatenate([np.clip(col, 0, 255), al * 255], 2).astype(np.uint8), 'RGBA')
D = sys.argv[2] if len(sys.argv) > 2 else None
if D:
    CW, CH = 192, 256; sheet = Image.new('RGBA', (CW * 10, CH * 4))
    for i in range(10):
        for j, p in enumerate(('idle', 'clapA', 'clapB', 'cheer')): sheet.paste(bleed(Image.open(f'{D}/p_{i}_{p}.png').resize((CW, CH), Image.LANCZOS), 0.7), (CW * i, CH * j))
    sheet.save(os.path.join(MODELS, 'studio-audience.webp'), quality=82, method=6); bleed(Image.open(f'{D}/crew.png').resize((640, 640), Image.LANCZOS), 0.8).save(os.path.join(MODELS, 'studio-crew.webp'), quality=84, method=6)
    for f in ('studio-audience', 'studio-crew'): print(f, os.path.getsize(f'{MODELS}/{f}.webp') // 1024, 'KB')
