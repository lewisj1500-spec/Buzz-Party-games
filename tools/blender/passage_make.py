# The plants of the way between the studio and the jungle (src/scene/passage.js): modelled with the same workshop as the arenas, each one pictured by itself, twice:
# in soft light from above and in front, and with nothing but the sun behind it. The game mixes the two, so one set of pictures serves every light at the end of the way.
#   python passage_make.py [samples] [names...]     -> assets/tv/passage.webp (front light and shape), assets/tv/passage-sun.webp (sun behind, half the size), and the table of cells for passage.js on the screen
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arena_kit import *
import arena_kit as K
DIR = os.path.join(TMP, 'passage'); os.makedirs(DIR, exist_ok=True); PX = 330 # dots per metre
# name: (where it grows: up from the ground, side = out of the left edge, down = hangs), left, right, foot, top in metres, share of the size it is kept at
CELLS = dict(fern=('up', -1.15, 1.15, -.06, 1.24, 1.), split=('up', -1.05, 1.05, -.04, 1.42, 1.), banana=('up', -1.25, 1.25, -.04, 2.02, .86), grass=('up', -.7, .7, -.04, 1.16, .9), bush=('up', -1.2, 1.2, -.06, 1.3, .9),
             bough=('side', -.05, 2.35, -1.05, .75, 1.1), fan=('side', -.05, 2.05, -1.0, .85, 1.), vine=('down', -.42, .42, -2.35, .05, .8), curtain=('down', -.75, .75, -2.05, .05, .9), trunk=('up', -.95, .95, -.05, 3.2, .56))

def twig(a, b, sag, r, mat_leaf, mat_wood, name, s=.24, step=.075, prof=oval, droop=.55):
    """a side shoot with leaves on both sides, seen from the front"""
    a, b = np.array(a, float), np.array(b, float); m = (a + b) / 2 + [0, 0, sag]; c = spline(np.stack([a, m, b]), 40); put(mesh(name + 'w', *(lambda t: (t[0], t[1], mat_wood, t[2]))(tube(np.stack([a, m, b]), [r, r * .75, r * .3], 24, 7, .06, 1, 1, .1)))); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); p = []
    for n, d in enumerate(np.arange(.06, L[-1], step)):
        i = min(len(c) - 2, np.searchsorted(L, d)); t = unit(c[i + 1] - c[i]); k = d / L[-1]; sd = 1 if n % 2 else -1; yaw = -PI / 2 + sd * rr(.25, 1.) + .35 * t[0]; ll = s * (.65 + .7 * math.sin(PI * min(1, .2 + .75 * k))) * rr(.8, 1.15)
        p.append(leaf(c[i], yaw, rr(-1.15, -.25) if t[2] < .3 else rr(-.7, .5), ll, ll * rr(.4, .52), prof, droop * rr(.5, 1.1), .28, .006, 0, 9, 3, rr(-.5, .5)))
    p.append(leaf(c[-1], math.atan2(b[1] - a[1], b[0] - a[0]), -.4, s, s * .42, prof, droop, .28, .006, 0, 9, 3)); put(mesh(name, *_mk(p, mat_leaf)))
_mk = K._mk

def build(name, M):
    seed(40 + list(CELLS).index(name))
    if name == 'fern':
        for i, (x, y, k) in enumerate([(0, 0, 1.12), (-.42, .3, .85), (.45, .25, .9)]): put(fern(f'f{i}', M['fern'], 17, 1.), (x, y, 0), (rr(-.1, .1), rr(-.1, .1), rr(0, 6)), k)
    elif name == 'split':
        put(broad('s0', M['taro'], 9, .8, .74, split, .22, .72, .5, .12, 0, 66, 5), (0, 0, 0), (0, 0, .4), 1.); put(broad('s1', M['taro'], 6, .62, .56, split, .22, .45, .5, .12, 0, 66, 5), (-.3, -.3, 0), (.12, 0, 2), .95); put(broad('s2', M['taro'], 6, .62, .56, split, .22, .45, .5, .12, 0, 66, 5), (.36, -.24, 0), (.1, .1, 4), .95)
    elif name == 'banana': put(broad('b0', M['broad'], 9, 1.3, .44, lance, 0, .8, .62, .2, .018, 28, 5), (0, 0, 0), (0, 0, 1.1), 1.); put(broad('b1', M['broad'], 6, .85, .3, lance, 0, .4, .62, .2, .014, 24, 5), (.2, -.3, 0), (0, 0, 3.), .95)
    elif name == 'grass': [put(grass(f'g{i}', M['grass'], 60, 1.12, .032, .17), (x, y, 0), (0, 0, i * 2.1), k) for i, (x, y, k) in enumerate([(0, 0, 1.), (-.2, .1, .85), (.22, -.05, .8)])]
    elif name == 'bush': [put(bush(f'u{i}', M['bush'], n, r, .24, oval if i else lance, h), (x, y, 0), (0, 0, i), 1.) for i, (x, y, r, h, n) in enumerate([(0, .1, .82, 1.05, 420), (-.55, -.1, .52, .68, 200), (.58, -.05, .55, .7, 220)])]
    elif name == 'bough':
        main = np.array([(-.3, .1, .28), (.45, 0, .3), (1.2, -.05, .12), (1.95, 0, -.3)]); put(mesh('main', *(lambda t: (t[0], t[1], M['bark'], t[2]))(tube(main, [.05, .04, .028, .012], 60, 10, .1, 2, 1, .12)))); c = spline(main, 60)
        for n, i in enumerate((2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54)): a = c[i]; sd = 1 if n % 2 else -1; ln = rr(.55, .85) * (1 - .45 * i / 60); twig(a, a + [ln * rr(.45, .75), rr(-.35, .2), ln * (.42 if sd > 0 else -.75) + rr(-.08, .08)], .05, .013, M['broad'], M['bark'], f't{n}', .27)
        twig(c[52], c[59] + [.22, 0, -.22], .02, .012, M['broad'], M['bark'], 'end', .24)
    elif name == 'fan':
        p = []
        for i, (rise, L) in enumerate([(1.05, 1.5), (.72, 1.75), (.4, 1.9), (.08, 1.8), (-.28, 1.55), (.9, 1.2), (.2, 1.4)]): p += frond((-.12, rr(-.1, .15), -.05), rr(-.32, .32), L * rr(.95, 1.05), rise, rr(1.0, 1.5), 26, .33 * L, .12, .6, .5)
        put(mesh('fan', *_mk(p, M['fern'])))
    elif name == 'vine':
        for i, (x, w, r) in enumerate([(0, .09, .032), (.1, .13, .018), (-.12, .1, .014)]): z = np.linspace(.12, -2.2 + .25 * i, 9); pts = np.stack([x + w * np.sin(z * 2.4 + i * 2), .05 * np.cos(z * 3 + i), z], -1); hang(pts, [r] * 8 + [r * .3], M, f'v{i}', .15 + .02 * i, .13 - .02 * i)
    elif name == 'curtain':
        for i in range(9): x = -.52 + i / 8 * 1.04 + rr(-.04, .04); n = rr(.85, 1.9); z = np.linspace(.12, -n, 7); pts = np.stack([x + .05 * np.sin(z * 2 + i), rr(-.18, .18) + 0 * z, z], -1); hang(pts, [.008] * 7, M, f'c{i}', .19, .075, heart if i % 2 else oval)
    elif name == 'trunk':
        z = np.linspace(-.3, 3.5, 7); pts = np.stack([.1 * np.sin(z * .9), 0 * z + .3, z], -1); t = tube(pts, [.62, .5, .42, .39, .37, .36, .36], 260, 150, .13, 5, 1, .1); put(mesh('trunk', t[0], t[1], M['bark'], t[2]))
        for i, (a, b) in enumerate([(-.75, -.42), (.8, .3), (.25, .1)]): q = np.array([(a * 1.25, -.1 - .1 * i, -.12), (a * .8, .0 - .1 * i, .16), (b, .02 - .06 * i, .7), (b * .6, .05, 1.5)]); t = tube(q, [.07, .1, .1, .04], 90, 30, .14, i, 1, .1); put(mesh(f'root{i}', t[0], t[1], M['bark'], t[2]))
        for i, (x0, w) in enumerate([(-.2, .2), (.22, -.16)]): z = np.linspace(3.4, .3 + .6 * i, 9); pts = np.stack([x0 + w * np.sin(z * 1.4 + i), -.16 - .06 * np.cos(z * 2 + i) + 0 * z, z], -1); hang(pts, [.022] * 9, M, f'l{i}', .19, .085, heart)
        put(fern('tf', M['fern'], 12, .5), (-.5, -.35, 0), (0, 0, 1), 1.); put(fern('te', M['fern'], 10, .42), (.36, -.1, 1.62), (.5, .3, 1), 1.)

def hang(pts, r, M, name, s, step, prof=heart):
    """a stem that hangs, its leaves to both sides, faces to the viewer"""
    t = tube(pts, r, 110, 9, .12, len(name), 1, .12); put(mesh(name + 'w', t[0], t[1], M['bark'], t[2])); c = spline(np.asarray(pts, float), 160); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); p = []
    for n, d in enumerate(np.arange(rr(0, step), L[-1], step)): i = min(159, np.searchsorted(L, d)); sd = 1 if n % 2 else -1; ll = s * rr(.65, 1.2); p.append(leaf(c[i] + [sd * .012, -r[0], 0], -PI / 2 + sd * rr(.3, 1.15), rr(-1.1, -.25), ll, ll * rr(.72, .92) if prof is heart else ll * .5, prof, rr(.2, .6), .22, .008, .16, 9, 3, sd * rr(0, .5)))
    put(mesh(name, *_mk(p, M['cover'])))

def materials():
    M = greens(rich=True); M['bark'] = m_bark('bark', 0x2b2118, 0x6d5d48, .8); return M
def shoot(name, spp):
    import mathutils; kind, x0, x1, z0, z1, keep = CELLS[name]; begin(3); M = materials(); build(name, M); sc = bpy.context.scene; w, h = round((x1 - x0) * PX), round((z1 - z0) * PX); c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); sc.collection.objects.link(o); c.type = 'ORTHO'; c.clip_end = 100; c.ortho_scale = max(x1 - x0, z1 - z0)
    tilt = .16 if kind == 'up' else -.1 if kind == 'down' else 0; o.location = ((x0 + x1) / 2, -20 * math.cos(tilt), (z0 + z1) / 2 + 20 * math.sin(tilt)); o.rotation_euler = (PI / 2 - tilt, 0, 0)
    sun((-.35, -.75, 1.), 0xfff0d8, 2.1, 12, (0xb8ccd4, 1.0), 0x1c2414); f = render(os.path.join(DIR, name + '_front'), o, w, h, spp)
    for l in [x for x in sc.objects if x.type == 'LIGHT']: bpy.data.objects.remove(l)
    for m in bpy.data.materials: # what shines through, not what glances off
        for n in (m.node_tree.nodes if m.use_nodes else ()):
            if n.type == 'MIX_SHADER' and not n.inputs[0].is_linked: n.inputs[0].default_value = .8
            if n.type == 'BSDF_PRINCIPLED' and 'Specular IOR Level' in n.inputs: n.inputs['Specular IOR Level'].default_value = 0.
    sun((.22, 1., .55), 0xffffff, 5.5, 5, (0xffffff, 0.), 0); b = render(os.path.join(DIR, name + '_back'), o, w, h, spp); np.savez_compressed(os.path.join(DIR, name + '.npz'), f=f.astype(np.float16), b=b.astype(np.float16))
def pack():
    AW, AH = 2048, 1024; begin(3); ims = {}
    for n in CELLS:
        d = np.load(os.path.join(DIR, n + '.npz')); f, b = d['f'].astype(np.float32), d['b'].astype(np.float32); a = np.clip(f[..., 3], 0, 1); un = lambda q: bleed(q[..., :3] / np.maximum(q[..., 3:], .02), a, 10); F, B = grade(un(f), 2.3), grade(un(b), 1.5); k = CELLS[n][5]; size = (round(F.shape[1] * k), round(F.shape[0] * k)); r = lambda q: np.asarray(Image.fromarray(q).resize(size, Image.LANCZOS)); ims[n] = np.dstack([r(F), r((a * 255).astype(np.uint8))]), r(B)
    k = 1.
    while True:
        x = y = 6; row = 0; pos = {}; ok = True
        for n in sorted(ims, key=lambda n: -ims[n][0].shape[0]):
            h, w = [math.ceil(v * k) for v in ims[n][0].shape[:2]]
            if x + w + 6 > AW: x = 6; y += row + 10; row = 0
            if y + h + 6 > AH: ok = False; break
            pos[n] = (x, y, w, h); x += w + 10; row = max(row, h)
        if ok: break
        k *= .98
    A = np.zeros((AH, AW, 4), np.uint8); A[..., :3] = (30, 44, 24); S = np.zeros((AH, AW, 3), np.uint8); S[:] = (40, 50, 12)
    for n, (x, y, w, h) in pos.items(): A[y:y + h, x:x + w] = np.dstack([np.asarray(Image.fromarray(ims[n][0][..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]); S[y:y + h, x:x + w] = np.asarray(Image.fromarray(ims[n][1]).resize((w, h), Image.LANCZOS))
    out = os.path.join(ROOT, 'assets', 'tv'); Image.fromarray(A).save(os.path.join(out, 'passage.webp'), quality=84, method=6, exact=True); Image.fromarray(S).resize((AW // 2, AH // 2), Image.LANCZOS).save(os.path.join(out, 'passage-sun.webp'), quality=80, method=6)
    Image.fromarray(A).save(os.path.join(DIR, 'front.png')); Image.fromarray(S).save(os.path.join(DIR, 'sun.png')); print('scale', round(k, 2), [os.path.getsize(os.path.join(out, f)) // 1024 for f in ('passage.webp', 'passage-sun.webp')], 'kB')
    for n, (x, y, w, h) in pos.items(): kind, x0, x1, z0, z1, _ = CELLS[n]; print(f"  {n}: ['{kind}', {x0}, {x1}, {z0}, {z1}, {round(x / AW, 5)}, {round(1 - (y + h) / AH, 5)}, {round((x + w) / AW, 5)}, {round(1 - y / AH, 5)}],")
if __name__ == '__main__':
    if sys.argv[1:] == ['pack']: pack()
    else: [shoot(n, int(sys.argv[1]) if len(sys.argv) > 1 else 64) for n in (sys.argv[2:] or CELLS)]
