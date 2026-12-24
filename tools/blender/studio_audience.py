"""The people in the dark: sixteen guests in the audience and a camera operator. They are the contestants' own models (assets/models/people-*.glb, after rigs by Blender Studio, CC-BY, see CREDITS.md)
with other heads of hair, other faces (narrower, longer, another nose, another skin), quiet clothes and at most one cap, seated in four poses and photographed in Cycles: light behind them, a little of the stage on their faces.
-> assets/models/studio-audience.webp (8 x 8 pictures, laid out the way src/scene/sets/studio-crowd.js reads them), studio-audience-mask.webp (red: cloth, green: hair, so that the browser can dye both), studio-crew.webp
python studio_audience.py OUT_DIR test | all | crew      then      python studio_audience.py OUT_DIR sheet"""
import sys, os, io, json, struct, math
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); MODELS = os.environ.get('PEOPLE', os.path.join(HERE, '..', '..', 'assets', 'models')); SAVE = os.environ.get('SAVE', os.path.join(HERE, '..', '..', 'assets', 'models')); OUT = sys.argv[1]; WHAT = sys.argv[2] if len(sys.argv) > 2 else 'all'; os.makedirs(OUT, exist_ok=True)
POSES = ['idle', 'clapA', 'clapB', 'cheer']
FAIR, ROSY, TAN, OLIVE, BROWN, DEEP = (.74, .47, .34), (.72, .40, .31), (.56, .32, .20), (.62, .40, .25), (.30, .155, .09), (.16, .078, .048)
BLACK, DARK, BRUN, CHEST, GINGER, SAND, GREY, SILVER = (.018, .014, .013), (.05, .03, .022), (.12, .062, .035), (.17, .07, .035), (.36, .12, .04), (.42, .27, .13), (.30, .29, .29), (.58, .57, .56)
# body and head of; hair of (None: none); its size; skin; hair colour; jacket; shirt; face: width, length, nose, jaw, ears; extras; width of the body; turn of the head; lean
WHO = [
    ('red', 'red', 1.0, TAN, DARK, (.075, .10, .17), (.30, .30, .31), (1.0, 1.0, 1.0, 1.0, 1.0), '', 1.0, .10, .02),
    ('yellow', 'yellow', .88, FAIR, CHEST, (.24, .07, .085), (.40, .36, .32), (1.0, 1.0, 1.0, 1.0, 1.0), '', 1.0, -.2, .05),
    ('blue', 'fringe', 1.0, ROSY, GREY, (.15, .165, .12), (.34, .31, .25), (1.04, .97, 1.15, 1.06, 1.1), 'moustache', 1.0, .2, -.03),
    ('green', 'green', 1.0, DEEP, BLACK, (.32, .20, .07), (.30, .27, .22), (1.0, 1.0, 1.0, 1.0, 1.0), 'glasses', 1.0, 0, .04),
    ('white', 'white', 1.0, BROWN, SILVER, (.10, .145, .135), (.38, .38, .37), (1.0, 1.0, 1.0, 1.0, 1.0), '', 1.0, .25, 0),
    ('yellow', 'green', .84, ROSY, GINGER, (.09, .17, .13), (.40, .37, .31), (1.05, .95, .9, 1.05, 1.0), 'glasses', 1.03, .15, -.02),
    ('red', 'white', 1.0, FAIR, SAND, (.27, .24, .19), (.12, .16, .24), (.92, 1.07, 1.12, .92, 1.12), '', .95, -.15, .06),
    ('host', 'host', .95, OLIVE, BRUN, (.17, .19, .22), (.42, .40, .37), (1.06, .95, .85, 1.1, .95), '', 1.03, .05, .03),
    ('green', 'yellow', .84, BROWN, BLACK, (.17, .10, .20), (.36, .33, .33), (.95, 1.05, .9, .95, 1.0), '', .97, .22, 0),
    ('red', None, 1.0, DEEP, BLACK, (.25, .235, .21), (.055, .06, .07), (1.05, 1.0, 1.2, 1.08, .95), 'glasses', 1.06, -.1, .05),
    ('blue', 'blue', 1.0, FAIR, SILVER, (.24, .135, .07), (.33, .32, .29), (.97, 1.03, .95, .97, 1.0), 'moustache cap', .97, .12, .02),
    ('yellow', 'host', 1.04, OLIVE, SILVER, (.08, .14, .19), (.42, .41, .40), (1.0, 1.04, 1.1, 1.0, 1.0), 'glasses', 1.05, -.12, .03),
    ('white', 'red', 1.0, FAIR, GREY, (.12, .12, .13), (.34, .17, .12), (1.06, .96, .92, 1.1, 1.0), '', 1.06, .18, -.02),
    ('host', 'fringe', 1.0, TAN, DARK, (.22, .085, .06), (.36, .34, .30), (.96, 1.05, 1.15, .95, 1.1), 'glasses', 1.0, -.22, .05),
    ('green', 'white', .97, TAN, DARK, (.30, .28, .24), (.10, .11, .13), (1.03, .97, .95, 1.0, 1.0), '', 1.02, .08, .02),
    ('blue', 'red', .93, BROWN, BLACK, (.10, .115, .18), (.38, .37, .35), (.92, 1.06, .85, .92, 1.0), '', .94, -.05, .04)]
W, H, COLS = 176, 235, 8
if WHAT == 'sheet':
    def laid(kind, w, h):
        A = Image.new('RGBA', (w * COLS, h * 8))
        for i in range(len(WHO)):
            for j, p in enumerate(POSES):
                q = np.asarray(Image.open(f'{OUT}/{kind}_{i}_{p}.png').convert('RGBA')).astype(np.float32) / 255; q[..., :3] *= q[..., 3:]; s = Image.fromarray((q * 255 + .5).astype(np.uint8)).resize((w, h), Image.BOX); q = np.asarray(s).astype(np.float32) / 255; q[..., :3] /= np.maximum(q[..., 3:], 1 / 255); A.paste(Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype(np.uint8)), (w * (i % COLS), h * (j * 2 + i // COLS)))
        return np.asarray(A).copy()
    a = laid('p', W, H); a[a[..., 3] == 0, :3] = (10, 9, 9); Image.fromarray(a).save(f'{SAVE}/studio-audience.webp', quality=68, alpha_quality=70, method=6, exact=True)
    a = laid('m', W // 2, H // 2); Image.fromarray(a[..., :3]).filter(ImageFilter.GaussianBlur(.6)).save(f'{SAVE}/studio-audience-mask.webp', quality=45, method=6)
    c = Image.open(f'{OUT}/crew.png').convert('RGBA').resize((560, 560), Image.LANCZOS); a = np.asarray(c).copy(); a[a[..., 3] == 0, :3] = (8, 9, 12); Image.fromarray(a).save(f'{SAVE}/studio-crew.webp', quality=82, method=6, exact=True)
    for f in ('studio-audience', 'studio-audience-mask', 'studio-crew'): print(f, os.path.getsize(f'{SAVE}/{f}.webp'))
    sys.exit()
import bpy
from mathutils import Vector as V, Matrix, Quaternion
KIND = {5126: np.float32, 5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5120: np.int8, 5122: np.int16}; WIDE = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)
class Person:
    shelf = {}
    def __new__(c, name):
        if name not in c.shelf: c.shelf[name] = object.__new__(c); c.shelf[name].load(name)
        return c.shelf[name]
    def load(s, name):
        b = open(f'{MODELS}/people-{name}.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; s.j = J = json.loads(b[20:20 + n]); s.b = b[28 + n:]; s.name = name; N = J['nodes']; s.up = {c: i for i, x in enumerate(N) for c in x.get('children', [])}; s.id = {x['name']: i for i, x in enumerate(N) if 'name' in x}
        s.extra = next(x['extras'] for x in N if 'palm' in x.get('extras', {})); s.rest = [np.array(x.get('translation', (0, 0, 0)), float) for x in N]; sk = J['skins'][0]; s.joints = sk['joints']; s.ibm = s.read(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); s.mesh = {}
        for m in J['meshes']:
            p = m['primitives'][0]; a = p['attributes']; T = {}
            for k, (at, move, _, n_) in m.get('extras', {}).get('shapes', {}).items(): d = np.zeros((J['accessors'][a['POSITION']]['count'], 3)); d[np.frombuffer(s.view(at), np.uint16, n_)] = np.frombuffer(s.view(move), np.int16, n_ * 3).reshape(-1, 3) / 32767; T[k] = d
            s.mesh[m['name']] = dict(p=s.read(a['POSITION']).astype(float), uv=s.read(a['TEXCOORD_0']), c=s.read(a['COLOR_0']), jo=s.read(a['JOINTS_0'], False).astype(int), w=s.read(a['WEIGHTS_0']), f=s.read(p['indices']).reshape(-1, 3).astype(int), t=T)
        s.tex = np.asarray(Image.open(io.BytesIO(s.view(J['images'][0]['bufferView']))).convert('RGB')); s.sort()
    def sort(s): # every loose piece of the model gets a name: skin, hair, cap, face hair, glasses, gold, jacket, shirt, legs, shoes, eyes, mouth
        hx, hy = s.tex.shape[1], s.tex.shape[0]
        for nm, m in s.mesh.items():
            _, w = np.unique(np.round(m['p'] * 4000).astype(np.int64), axis=0, return_inverse=True); w = w.reshape(-1); par = np.arange(w.max() + 1); f = m['f']
            def root(a):
                while par[a] != a: par[a] = par[par[a]]; a = par[a]
                return a
            for t in w[f]: a, b, c = (root(q) for q in t); par[b] = a; par[root(c)] = a
            r = np.array([root(q) for q in w[f[:, 0]]]); m['kind'] = np.empty(len(f), object); top = s.mesh['head']['p'][:, 1].max()
            for i in np.unique(r):
                F = r == i; v = np.unique(f[F]); u = m['uv'][v]; p = m['p'][v]; c = s.tex[np.clip((u[:, 1] * hy).astype(int), 0, hy - 1), np.clip((u[:, 0] * hx).astype(int), 0, hx - 1)].mean(0) / 255; lo, hi = p.min(0), p.max(0); V_ = s.name in ('blue', 'host'); n = F.sum(); red = c[0] > 1.2 * c[2]
                if nm == 'head': k = 'skin' if n > 3000 else 'tache' if n in (360, 720) else 'face' if n in (188, 236, 132, 131, 128, 64) else 'mouth' if n > 150 else 'teeth'
                elif n in (396, 640) and hi[1] - lo[1] < .08: k = 'eye'
                elif lo[1] > top - .42 and hi[1] > top - .2 and s.name == 'blue' and c[2] > 1.8 * c[0]: k = 'cap'
                elif s.name == 'green' and np.abs(u.mean(0) - (.917, .709)).max() < .012 and lo[1] > top - .22: k = 'glasses'
                elif lo[1] > top - .36 and hi[1] - lo[1] < .1 and c[0] > .8 and c[2] < .4: k = 'gold'
                elif lo[1] > top - .42 and (hi[1] > top - .16) or (lo[1] > top - .42 and not V_ and u[:, 0].max() < .45 and u[:, 1].min() > .53): k = 'hair'
                elif n in (1017, 1000, 1179, 1161, 2038, 1256, 1254, 985): k = 'skin'
                elif hi[1] < .16: k = 'shoes'
                elif hi[1] < 1.06 and n > 1200: k = 'legs'
                elif c[0] > .75 and c[2] < .35 and n < 210: k = 'gold'
                elif s.name == 'blue': k = 'shirt' if c.min() > .7 else 'jacket'
                elif n in (544, 912, 352, 1207) and not (s.name == 'white' and red) or n == 480 and c.min() > .5: k = 'shirt'
                else: k = 'jacket'
                m['kind'][F] = k
    def view(s, i): v = s.j['bufferViews'][i]; return s.b[v.get('byteOffset', 0):][:v['byteLength']]
    def read(s, i, norm=True):
        a = s.j['accessors'][i]; v = s.j['bufferViews'][a['bufferView']]; t = KIND[a['componentType']]; k = WIDE[a['type']]; z = np.dtype(t).itemsize * k; st = v.get('byteStride', z); o = v.get('byteOffset', 0) + a.get('byteOffset', 0); r = np.lib.stride_tricks.as_strided(np.frombuffer(s.b, np.uint8, st * (a['count'] - 1) + z, o), (a['count'], z), (st, 1)).copy().view(t).reshape(a['count'], k)
        r = r if a['count'] > 1 or k > 1 else r.reshape(-1); return r.astype(np.float32) / np.iinfo(t).max if a.get('normalized') and norm else r
    def pose(s, turns, hips, scale=(1, 1, 1)): # turns: joint -> how it stands in the room (3x3); joints left out follow their parent
        G = {}
        def of(i):
            if i in G: return G[i]
            u = s.up.get(i); nm = s.j['nodes'][i].get('name'); P = of(u) if u in s.up or (u is not None and s.j['nodes'][u].get('name') in s.id and u in s.joints) else (np.eye(3), np.zeros(3)); R = turns.get(nm, P[0]); G[i] = (R, np.array(hips, float) if nm == 'hips' else P[1] + P[0] @ s.rest[i]); return G[i]
        M = np.zeros((len(s.joints), 3, 4))
        for k, i in enumerate(s.joints): R, t = of(i); A = np.eye(4); A[:3, :3] = R; A[:3, 3] = t; M[k] = (A @ s.ibm[k])[:3]
        s.G = {s.j['nodes'][i]['name']: G[i] for i in s.joints}; return M
def arc(d, twist=0.0): # turns something that hangs down (-Y) into direction d
    a = np.array((0, -1.0, 0)); d = np.array(d, float); d /= np.linalg.norm(d); v = np.cross(a, d); c = a @ d; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); R = np.eye(3) + K + K @ K / (1 + c) if c > -.999 else np.diag((1, -1, -1.)); t = np.array([[math.cos(twist), 0, math.sin(twist)], [0, 1, 0], [-math.sin(twist), 0, math.cos(twist)]]); return R @ t
def rx(a): c, q = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -q], [0, q, c]])
def ry(a): c, q = math.cos(a), math.sin(a); return np.array([[c, 0, q], [0, 1, 0], [-q, 0, c]])
def rz(a): c, q = math.cos(a), math.sin(a); return np.array([[c, -q, 0], [q, c, 0], [0, 0, 1]])
mix = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def skull(s): # what hair and glasses are fitted to: eye height, top, half width, middle and depth above the eyes
    if hasattr(s, 'sk'): return s.sk
    h = s.mesh['head']; p = h['p'][np.unique(h['f'][h['kind'] == 'skin'])]; b = s.mesh['body']; e = b['p'][np.unique(b['f'][b['kind'] == 'eye'])][:, 1].mean(); q = p[p[:, 1] > e + .02]; s.sk = dict(eye=e, top=q[:, 1].max(), wide=np.abs(q[np.abs(q[:, 1] - e - .06) < .03][:, 0]).max(), mid=(q[:, 2].min() + q[:, 2].max()) / 2, deep=(q[:, 2].max() - q[:, 2].min()) / 2); return s.sk
def pieces(who, face): # one person put together from several: [points, joints, weights, triangles, places in the picture, kind, whose picture]
    base, hair, size, skin, hc, coat, shirt, shape, extra = who[:9]; s = Person(base); K = skull(s); out = []; tall, wide = s.mesh['head']['p'][:, 1].max(), shape[0]
    def take(o, nm, want, move=None):
        m = o.mesh[nm]; f = m['f'][want(m['kind'])]
        if not len(f): return
        v, g = np.unique(f, return_inverse=True); p = m['p'] + (m['t'][face[0]] * face[1] if face[0] in m['t'] else 0) if o is s else m['p']; p = p[v].copy(); jo, w = m['jo'][v], m['w'][v]
        if move: p = move(p); jo = np.zeros_like(jo); jo[:, 0] = s.joints.index(s.id['head']); w = np.zeros_like(w); w[:, 0] = 1
        k = m['kind'][want(m['kind'])]; out.append([p, jo, w, g.reshape(-1, 3), m['uv'][v], k, o.name, nm])
    drop = {'hair', 'cap', 'glasses'} | ({'gold'} if base != hair or base in ('host', 'blue') else set()) | (set() if 'moustache' in extra or base == 'host' and hair == 'host' else {'tache'})
    for nm in ('body', 'head'): take(s, nm, lambda k: ~np.isin(k, list(drop)))
    def fitted(o, z=1.0): D_ = skull(o); r = [K['wide'] / D_['wide'], (K['top'] - K['eye']) / (D_['top'] - D_['eye']), K['deep'] / D_['deep']]; return lambda p: np.stack([p[:, 0] * r[0] * z, K['eye'] + (p[:, 1] - D_['eye']) * r[1] * z - (z - 1) * .02, K['mid'] + (p[:, 2] - D_['mid']) * r[2] * z], 1)
    if hair: o = Person('blue' if hair == 'fringe' else hair); take(o, 'body', lambda k: k == 'hair', fitted(o, size)); 'cap' in extra and take(o, 'body', lambda k: k == 'cap', fitted(o, size))
    if 'glasses' in extra: o = Person('green'); take(o, 'body', lambda k: k == 'glasses', fitted(o))
    # another face: everything that belongs to the head is stretched together, the nose and the ears once more by themselves
    head = s.mesh['head']; hp = head['p'][np.unique(head['f'][head['kind'] == 'skin'])]; lo = K['eye'] - .15; n = hp[(np.abs(hp[:, 0]) < .02) & (hp[:, 1] < K['eye'] - .005) & (hp[:, 1] > K['eye'] - .08)]; tip = n[n[:, 2].argmax()]
    own = [s.joints.index(s.id[j]) for j in ('head', 'eyeL', 'eyeR')]
    for q in out:
        p = q[0]; b = mix(lo - .05, lo + .05, p[:, 1]); b = np.where((q[2] * np.isin(q[1], own)).sum(1) > .3, b, 0); y = p[:, 1] - K['eye']
        if q[7] == 'head' and (q[5] == 'skin').any(): g = np.exp(-(((p - tip - np.array((0, .012, 0))) / np.array((.026, .028, .034))) ** 2).sum(1)); a = np.array((tip[0], tip[1] + .02, tip[2] - .035)); p += (p - a) * ((shape[2] - 1) * g)[:, None]; e = mix(K['wide'] * .98, K['wide'] * 1.12, np.abs(p[:, 0])) * (np.abs(y + .02) < .07); p[:, 0] *= 1 + (shape[4] - 1) * e; p[:, 1] += (shape[4] - 1) * e * (y + .02)
        jaw = 1 + (shape[3] - 1) * mix(0, -.10, y); p[:, 0] *= 1 + (wide * jaw - 1) * b; p[:, 1] += y * (shape[1] - 1) * b
    return s, out
def reach(s, T, S_, d, W, el, l1, l2, sh):
    W = np.array(W, float) - sh; L = np.linalg.norm(W); m = min(L, (l1 + l2) * .985); u = W / L; e = np.array(el, float); e -= u * (e @ u); e /= np.linalg.norm(e); c = (l1 * l1 + m * m - l2 * l2) / (2 * l1 * m); E_ = u * l1 * c + e * l1 * math.sqrt(max(0, 1 - c * c)); T['arm' + S_] = arc(E_); T['fore' + S_] = arc(u * m - E_); T['twist' + S_] = T['fore' + S_]
def seated(who, pose, k):
    base = who[0]; wide, look, lean = who[9:12]; face = dict(idle=[('smile', .4), ('smile', .1), ('think', .3), ('smug', .4)][k % 4], clapA=('smile', .9), clapB=('smile', .9), cheer=('laugh', .9), work=('think', .2))[pose]; s, out = pieces(who, face)
    T = {'hips': rx(-.10), 'spine': rx(.04 + lean) @ rz(.03 * math.sin(k * 2.1)), 'chest': rx(.10 + lean) @ ry(look * .3)}; hips = (0, .53, 0)
    if pose == 'cheer': T['chest'] = rx(-.06)
    if pose == 'work': T = {'hips': np.eye(3), 'spine': rx(.06), 'chest': rx(.12)}; hips = tuple(s.rest[s.id['hips']])
    T['neck'] = rx(.12) @ ry(look * .6); T['head'] = rx(.04 if pose == 'cheer' else .10) @ ry(look) @ rz(.07 * math.sin(k * 1.7)); s.pose(T, hips)
    for S_, d in (('L', 1), ('R', -1)):
        if pose != 'work': T['leg' + S_] = arc((d * (.16 + .05 * math.sin(k * 3 + d)), -.12, 1)); T['shin' + S_] = arc((0, -1, -.08 + .1 * math.sin(k + d))); T['foot' + S_] = np.eye(3)
        else: T['leg' + S_] = arc((d * .10, -1, .06 * d)); T['shin' + S_] = arc((d * .02, -1, -.06)); T['foot' + S_] = np.eye(3)
        s.pose(T, hips); sh = s.G['arm' + S_][1]; l1 = np.linalg.norm(s.rest[s.id['fore' + S_]]); l2 = np.linalg.norm(s.rest[s.id['hand' + S_]])
        # where the wrist goes
        if pose == 'work': W = (d * .19, 1.27, .33); el = (d * .8, -1, -.2)
        elif pose == 'idle': W = [(d * .05, .60 + .02 * d, .30), (d * .15, .60, .33), (d * .02, .78 + .035 * d, .20)][k % 3]; el = (d * .9, -.6, -.5)
        elif pose == 'cheer': W = (d * (.33 + .03 * (k % 3)), sh[1] + .33 - .05 * (k % 2), .17); el = (d, -.1, .1)
        else: gap = .035 if pose == 'clapA' else .13; W = (d * gap, .98 + .02 * d, .29); el = (d * .8, -1, -.1)
        W = np.array(W) + ((0, .06, .13) if base == 'blue' else 0); reach(s, T, S_, d, W, el, l1, l2, sh)
        # collar bone and shoulder go along with the arm, as in the game (src/scene/cast/people.js): otherwise the sleeve tears out of the jacket
        R0 = s.G['chest'][0]; e = math.acos(np.clip((R0.T @ T['arm' + S_])[1, 1], -1, 1)); T['clav' + S_] = R0 @ rz(d * (-.26 + .6 * float(mix(.35, 2.6, e)))); s.pose(T, hips); reach(s, T, S_, d, W, el, l1, l2, s.G['arm' + S_][1])
        x = s.extra['delt' + S_]; T['delt' + S_] = np.array((Matrix(T['clav' + S_].tolist()).to_quaternion()).slerp((Matrix(T['arm' + S_].tolist()) @ Quaternion((x[3], x[0], x[1], x[2])).to_matrix()).to_quaternion(), .55).to_matrix())
        if pose == 'work': T['hand' + S_] = arc((-d * .1, -.35, 1), -d * 1.3)
        elif pose[:4] == 'clap': T['hand' + S_] = arc((-d * .10, .85, .55), -d * .5)
        elif pose == 'cheer': T['hand' + S_] = arc((d * .15, 1, .1), d * 1.2)
        elif k % 3 == 1: T['hand' + S_] = arc((-d * .2, -.25, 1), -d * 1.3)
        else: T['hand' + S_] = arc((-d * 1, -.12, .35), -d * 1.2)
    M = s.pose(T, hips)
    for q in out:
        p = q[0]; h = np.concatenate([p, np.ones((len(p), 1))], 1); w = q[2] / q[2].sum(1, keepdims=True); q[0] = sum(w[:, i:i + 1] * np.einsum('nij,nj->ni', M[q[1][:, i]], h) for i in range(4)) * (wide, 1, wide)
    return s, out
lin = lambda a: (np.asarray(a) / 255.0) ** 2.2
def picture(name, im): # numbers into something Blender can look at
    h, w = im.shape[:2]; I = bpy.data.images.new(name, w, h, float_buffer=True); I.colorspace_settings.name = 'Linear Rec.709'; I.pixels.foreach_set(np.concatenate([im[::-1], np.ones((h, w, 1), np.float32)], 2).astype(np.float32).ravel()); I.pack(); return I
def paint(kind, own, s_name, uv, who): # the material of one kind of thing: the model's own picture, dyed
    base, hair, size, skin, hc, coat, shirt = who[:7]; m = bpy.data.materials.new(kind); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = dict(skin=.55, eye=.25, glasses=.3, hair=.5, face=.6, shoes=.4).get(kind, .85)
    plain = dict(shirt=shirt, legs=tuple(.35 * c + .012 for c in coat), shoes=(.03, .022, .018), glasses=(.015, .013, .013), gold=(.45, .28, .09), cap=tuple(c * .8 + .03 for c in coat), face=hc, tache=tuple(min(.6, c * 1.25) for c in hc))
    if kind in plain: b.inputs['Base Color'].default_value = (*plain[kind], 1); return m
    im = lin(Person.shelf[s_name].tex).astype(np.float32)
    if kind in ('skin', 'hair', 'jacket'):
        h, w = im.shape[:2]; at = im[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)]
        if kind == 'skin': r = np.median(at, 0); im = np.minimum(im / np.maximum(r, .01) * np.array(skin), .85) # freckles, blush and stubble stay
        else: l = im.mean(-1, keepdims=True); im = np.minimum(np.array(hc if kind == 'hair' else coat) * (l / max(1e-3, at.mean())) ** (.6 if kind != 'hair' else .22 if hair == 'red' and min(hc) > .1 else .7), .8)
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = picture(kind, im); nt.links.new(t.outputs[0], b.inputs['Base Color']); return m
def area(loc, at, size, watts, col, size2=None):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = watts; l.color = col; l.shape = 'RECTANGLE'; l.size = size; l.size_y = size2 or size; o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler()
def scene(samples):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = samples; C.use_denoising = True; C.max_bounces = 3; S.render.threads_mode = 'FIXED'; S.render.threads = 2; S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; w = S.world.node_tree.nodes['Background']; w.inputs[0].default_value = (.05, .08, .2, 1); w.inputs[1].default_value = .35; return S
def stand(S, parts, who, a, off=(0, 0, 0)): # the pieces as objects, one per kind, turned by a
    c, z = math.cos(a), math.sin(a); R = np.array([[c, z, 0], [-z, c, 0], [0, 0, 1]]); L = []
    for p, _, _, f, uv, kinds, name, _ in parts:
        P = (np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1) + off) @ R
        for k in np.unique(kinds):
            g = f[kinds == k]; v, ix = np.unique(g, return_inverse=True); me = bpy.data.meshes.new(k); me.from_pydata(P[v].tolist(), [], ix.reshape(-1, 3).tolist()); ul = me.uv_layers.new(); l = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', l); u = uv[v][l].astype(np.float32).copy(); u[:, 1] = 1 - u[:, 1]; ul.data.foreach_set('uv', u.ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update(); me.materials.append(paint(k, None, name, uv[v], who)); o = bpy.data.objects.new(k, me); S.collection.objects.link(o); L.append(o)
    return L
def lens(S, loc, at, width, w, h):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; o = bpy.data.objects.new('c', c); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o; S.render.resolution_x = w; S.render.resolution_y = h; c.ortho_scale = width
def shoot(i, pose):
    who = WHO[i]; S = scene(28); s, parts = seated(who, pose, i); L = stand(S, parts, who, math.radians(26 + (i * 37 % 5) * 7))
    # the wall behind them glows warm, a steel lamp hangs over the back row, and the stage gives their faces a little light
    area((1.2, 2.2, 2.3), (0, 0, 1.2), 1.4, 150, (1, .56, .26)); area((-1.7, 1.7, 2.9), (0, 0, 1.2), .9, 190, (.42, .62, 1)); area((2.6, -2.2, 1.7), (0, 0, 1.2), 1.6, 34, (1, .74, .5))
    lens(S, (0, -6, 1.45), (0, 0, 1.1), 1.6, 300, 400); S.render.filepath = f'{OUT}/p_{i}_{pose}.png'; bpy.ops.render.render(write_still=True)
    # the same again as plain colours: what is cloth, what is hair
    C = S.cycles; C.samples = 8; C.use_denoising = False; C.max_bounces = 0; S.view_settings.view_transform = 'Raw'; S.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    for o in L:
        m = bpy.data.materials.new('flat'); m.use_nodes = True; nt = m.node_tree; e = nt.nodes.new('ShaderNodeEmission'); k = o.name.split('.')[0]; e.inputs[0].default_value = (float(k in ('jacket', 'cap')), float(k in ('hair', 'face', 'tache')), 0, 1); nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs[0]); o.data.materials.clear(); o.data.materials.append(m)
    S.render.filepath = f'{OUT}/m_{i}_{pose}.png'; bpy.ops.render.render(write_still=True)
def crew(): # somebody with headphones behind a studio camera on its pedestal, turned towards the stage: cut out of the dark by a steel lamp behind them, a little warm light of the stage on face and hands
    S = scene(96); who = ('red', None, 1.0, TAN, CHEST, (.055, .062, .08), (.10, .11, .13), (1.04, .97, .9, 1.04, 1), '', 1.0, .0, 0); s, parts = seated(who, 'work', 0); turn = math.radians(62); off = (0, .62, 0); L = stand(S, parts, who, turn, off); Q = Matrix(((math.cos(turn), -math.sin(turn), 0, 0), (math.sin(turn), math.cos(turn), 0, 0), (0, 0, 1, 0), (0, 0, 0, 1))); Q = Q @ Matrix.Translation(off)
    def mat(n, col, rough, metal=0.0, emit=0.0):
        m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
        if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
        return m
    black = mat('black', (.035, .037, .042), .38); metal = mat('metal', (.35, .36, .38), .3, 1.0); rub = mat('rub', (.02, .02, .022), .7); glass = mat('glass', (.03, .05, .10), .05); red = mat('tally', (.9, .05, .02), .4, 0, 6.0); scr = mat('scr', (.35, .55, .85), .4, 0, 1.6)
    def put(o, m, smooth=False): o.data.materials.append(m); o.matrix_world = Q @ o.matrix_world; [setattr(f, 'use_smooth', smooth) for f in o.data.polygons]; return o
    def box(c, size, m, bev=.012, rot=None):
        bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot or (0, 0, 0)); o = bpy.context.object; o.scale = size; bpy.context.view_layer.update(); q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); bpy.context.view_layer.update(); return put(o, m)
    def tube(a, b, r, m, r2=None):
        a, b = V(a), V(b); bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length, location=(a + b) / 2, rotation=(b - a).to_track_quat('Z', 'Y').to_euler()); bpy.context.view_layer.update(); return put(bpy.context.object, m, True)
    e = s.G['head'][1]; K = skull(s); up = K['eye'] - s.mesh['head']['p'][:, 1].min(); ear = V((0, -e[2] + .0, e[1] + .085))
    for d in (1, -1): tube((d * .125, ear.y, ear.z), (d * .165, ear.y, ear.z), .05, rub); tube((d * .165, ear.y, ear.z), (d * .172, ear.y, ear.z), .032, metal)
    for i in range(14): a, b = math.pi * i / 14, math.pi * (i + 1) / 14; tube((math.cos(a) * .165, ear.y, ear.z + math.sin(a) * .168), (math.cos(b) * .165, ear.y, ear.z + math.sin(b) * .168), .013, rub)
    tube((.15, ear.y - .02, ear.z - .02), (.06, ear.y - .16, ear.z - .10), .006, rub); tube((.066, ear.y - .15, ear.z - .095), (.045, ear.y - .175, ear.z - .11), .013, rub)
    y = -.72; Z = 1.36
    tube((0, y, .24), (0, y, .86), .15, black); tube((0, y, .86), (0, y, 1.1), .075, metal); tube((0, y, .25), (0, y, .31), .24, black)
    for a in (0, 2.094, 4.189):
        box((math.sin(a) * .22, y + math.cos(a) * .22, .17), (.1, .46, .09), black, .02, (0, 0, -a))
        for q in (-.05, .05): tube((math.sin(a) * .42 + math.cos(a) * q - .018, y + math.cos(a) * .42 - math.sin(a) * q, .07), (math.sin(a) * .42 + math.cos(a) * q + .018, y + math.cos(a) * .42 - math.sin(a) * q, .07), .068, rub)
    bpy.ops.mesh.primitive_torus_add(major_radius=.27, minor_radius=.014, location=(0, y, .93), major_segments=60); bpy.context.view_layer.update(); put(bpy.context.object, metal, True)
    box((0, y, 1.15), (.17, .2, .1), black, .02); box((0, y, 1.215), (.13, .42, .03), metal, .006); box((0, y + .02, Z + .02), (.17, .46, .25), black, .02); box((0, y - .02, Z + .185), (.035, .26, .03), black, .012); box((0, y - .44, Z + .01), (.23, .5, .23), black, .03)
    tube((0, y - .68, Z + .01), (0, y - .74, Z + .01), .125, rub, .13); tube((0, y - .735, Z + .01), (0, y - .745, Z + .01), .105, glass); box((0, y - .78, Z + .01), (.29, .13, .22), rub, .012); box((0, y + .12, Z + .27), (.23, .05, .15), black, .012, (.15, 0, 0)); box((0, y + .147, Z + .27), (.195, .004, .115), scr, .001, (.15, 0, 0)); box((0, y - .05, Z + .225), (.06, .04, .03), red, .004)
    for d in (1, -1): tube((d * .06, y + .1, 1.17), (d * .18, -.36, 1.27), .011, metal); tube((d * .18, -.42, 1.285), (d * .18, -.28, 1.25), .018, rub)
    area((-1.6, 2.4, 2.9), (0, 0, 1.3), 1.0, 330, (.45, .65, 1)); area((2.2, 2.2, 2.4), (0, 0, 1.2), 1.2, 210, (1, .60, .30)); area((2.8, -2.6, 2.2), (0, 0, 1.2), 2.0, 75, (1, .80, .60)); area((-2.4, -2.2, 1.2), (0, 0, 1.2), 2.0, 16, (.5, .68, 1))
    lens(S, (.02, -6, 1.15), (.02, 0, .98), 2.3, 1024, 1024); S.render.filepath = f'{OUT}/crew.png'; bpy.ops.render.render(write_still=True)
if WHAT == 'crew': crew(); sys.exit()
P_ = sys.argv[3].split(',') if len(sys.argv) > 3 else None
for i, p in ([(i, POSES[i % 4] if i % 5 == 3 else 'idle') for i in range(16)] if WHAT == 'test' else [(i, p) for p in POSES for i in range(16)]):
    if P_ and str(i) not in P_ or WHAT == 'all' and os.path.exists(f'{OUT}/m_{i}_{p}.png'): continue
    shoot(i, p); print('done', i, p, flush=True)
