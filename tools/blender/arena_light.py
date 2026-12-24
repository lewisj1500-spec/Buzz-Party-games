# The light of the arenas, set after the rays are traced, the way a film crew sets lamps and then grades: every kind of light was rendered by itself (arena_kit.rig_passes),
# here they get their colour and strength, distance gets its haze, water its depth. One idea for all: a pool of light on the play area, cool shade, quiet edges, no scenery as strong as a player's colour.
#   RIG=store python arena_store.py final      the scene, its .glb and the single lights (minutes)
#   python arena_light.py look store out.jpg   how the lamps of store() look, small and quick
#   python arena_light.py pack store           the same, put into assets/models/store.glb
import os, sys, json, struct, io, math
import numpy as np
never = lambda x, y: False
def box(hx, hy): return lambda x, y: abs(x) < hx and abs(y) < hy
RIGS = dict(
    hollow=dict(sun=(-.38, .50, .78), soft=5., clear=box(9.5, 5.2)),
    store=dict(sun=(-.78, -.24, .60), soft=2.2, clear=box(9.6, 5.3)),
    lagoon=dict(sun=(.66, .42, .50), soft=1.8, clear=lambda x, y: x * x + y * y < 49, flags=('treeR', 'treeL')),
    courtyard=dict(sun=(-.70, .32, .52), soft=1.4, clear=box(8.4, 4.6)),
    ravine=dict(sun=(-.34, .26, .90), soft=1.6, clear=box(10.5, 4.2)),
    crossing=dict(sun=(.26, .84, .47), soft=2., clear=box(7.5, 1.2)),
)
W3 = np.array([.25, .65, .10], np.float32)
def lum(a): return a @ W3
def col(h, k=1.): c = np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255]) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); return (c * k).astype(np.float32)
def mixc(a, b, k): return a * (1 - k[..., None]) + b * k[..., None]
def leafy(a):
    """how green or yellow-green a dot is, 0..1: the hues of the green and the yellow player"""
    hi = a.max(-1); r, g, b = a[..., 0], a[..., 1], a[..., 2]; return np.clip((g - np.maximum(r * .93, b * 1.02)) / np.maximum(hi, 1e-4) * 5, 0, 1) * np.clip((np.minimum(r, g) - b) / np.maximum(hi, 1e-4) * 2.2 + .25, 0, 1)
def leaves(a, much, tint):
    """foliage steps back: less of its own green, more of one quiet tone"""
    t = np.array(tint, np.float32); return mixc(a, lum(a)[..., None] * t / (t @ W3), leafy(a) * much)

def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def punch(a, pivot, g):
    """contrast: what is darker than pivot goes darker, what is lighter goes lighter"""
    return a * ((np.maximum(lum(a), 1e-5) / pivot) ** (g - 1))[..., None].clip(0, 2.2)
def flat(a, k, r):
    """big light and dark patches of the ground itself drawn together, its grain stays; holes and hard shadows are left alone. r: share of the picture's width"""
    from PIL import Image; l = lum(a); mid = np.median(l); small = (400, max(8, round(400 * a.shape[0] / a.shape[1]))); fit = lambda x, to: np.asarray(Image.fromarray(x.astype(np.float32)).resize(to, Image.BILINEAR)); m = (l > .38 * mid).astype(np.float32); q, w = fit(np.log(np.maximum(l, 1e-4)) * m, small), fit(m, small); n = max(1, round(400 * r)); g = np.exp(-(np.arange(-3 * n, 3 * n + 1) / n) ** 2 / 2); g /= g.sum()
    for ax in (0, 1): q, w = [np.apply_along_axis(lambda x: np.convolve(np.pad(x, 3 * n, 'edge'), g, 'valid'), ax, x) for x in (q, w)]
    d = (np.log(mid) - q / np.maximum(w, .05)) * k * np.clip(w * 1.6 - .3, 0, 1); return a * np.exp(fit(np.clip(d, -.6, .6), (a.shape[1], a.shape[0])))[..., None].astype(np.float32)
def pool(v, rx, ry, cx=0., cy=0., hard=1.3): return np.exp(-(((v.x - cx) / rx) ** 2 + ((v.y - cy) / ry) ** 2) ** hard)[..., None]
def glow(v, at, r, c):
    """the halo round a lamp in moist air. at: where it hangs; r: share of the picture's height"""
    import arena_kit as K; q = K.uv_of(np.array(at, float)); d = ((v.u - q[0]) * 16 / 9) ** 2 + (v.v - q[1]) ** 2; return (np.exp(-d / r ** 2) + .35 * np.exp(-d / (3.2 * r) ** 2))[..., None] * c
def shafts(v, seed, lean=1.15, f=8.5):
    """slanting light through gaps in the leaves, 0..1"""
    import arena_kit as K; a = (v.u - .1) + (v.v - 1) * lean; n = lambda f, k: np.maximum(0, K.noise(np.stack([a * f, 0 * a, 0 * a + k], -1))); return (n(f, seed) ** 1.2 + .45 * n(f * 2.4, seed + 5)).astype(np.float32)

TX, TY = -1.1, 11.9 # where the hollow tree stands
STUMPS = [(-2.1, -2.7, .70, .62), (2.9, -3.1, .74, .74)] # x, y, half width, height of the two old stumps' tops
NESTS = [ # x, y, z of the top, half width, height, light inside, how much is torn off, picture layer, its depth
    (TX + .34, TY - 1.95, 4.75, .80, 2.05, 1., 0, 'nestA', TY - 2.6), (TX - .46, TY - 1.55, 2.45, .36, .90, .7, 0, 'nestA', TY - 2.6),
    (TX + 5.0, TY - 2.95, 4.75, .66, 1.62, 1., 0, 'nestB', TY - 3.4), (TX + 6.7, TY - 2.95, 4.55, .45, 1.10, .85, 0, 'nestB', TY - 3.4), (TX + 3.35, TY - 2.55, 4.65, .52, 1.30, .8, .62, 'nestB', TY - 3.4),
    (-9.6, 11.6, 4.6, .42, 1.05, .5, 0, 'nestC', 11.2), (10.6, 11.2, 4.5, .44, 1.1, .5, 0, 'nestD', 10.8)]
def even(v):
    """the ground one runs on without big patches of light and dark, fading out toward its edge, where the next picture begins"""
    if v.kind != 'floor': return v.sky, v.sun
    k = ss(.1, 1.6, np.minimum(11 - np.abs(v.x), 6.5 - np.abs(v.y))); return mixc(v.sky, flat(v.sky, .72, .04), k), mixc(v.sun, flat(v.sun, .72, .04), k)
def hollow(v):
    """blue dusk: the last light comes down cool between the crowns; warm is only what shines through the paper of the nests and falls on the old wood and the roots before it"""
    import arena_kit as K; warm = col(0xff9c42); v.sky, v.sun = even(v); e = lum(v.lamps); tall = v.kind == 'tall'; p = pool(v, 11.4, 7.2, 0., -1.6, 2.4); a = v.sky * col(0x5f94cc) * ((.80 if tall else .56) + (.55 if tall else .26) * p) + v.sun * col(0xa8ccff) * (.42 + .28 * p) + v.lamps * warm * 2.0
    a = punch(a, .09, 1.2 if tall else 1.22 if v.kind == 'floor' else 1.35); a = leaves(a, .62, (.46, .90, .84)); a = mixc(a, a * np.array([.62, .60, .56], np.float32), leafy(v.lamps) * ss(.01, .06, e))
    if tall: # the paper: grey outside, the light inside shows its layers
        on = 0 * v.x
        for x, y, z, R, H, g, *_ in NESTS: on = np.maximum(on, ss(1.35, 1.2, np.hypot(v.x - x, v.y - y) / R) * ss(z - H - .10, z - H - .04, v.z) * ss(z + .08, z + .02, v.z))
        g = np.clip(e, 0, 2.6); c = mixc(col(0xff6a10) + 0 * a, col(0xffb450) + 0 * a, ss(.25, 1.5, g)); q = ss(.02, .10, e); a = mixc(a, lum(a)[..., None] * np.array([.80, .98, 1.12], np.float32), .55 * (1 - q) * (1 - .6 * leafy(v.sky))) # stone and bark: hardly a colour of their own at this hour
        a = mixc(a, v.sky * col(0x8fb0d8) * .5 + c * (.02 + .62 * g ** 1.15)[..., None], on.astype(np.float32))
        for x, y, r, h in STUMPS: cut = ss(r * .97, r * .90, np.hypot(v.x - x, v.y - y)) * ss(h - .07, h - .03, v.z); a = mixc(a, lum(a)[..., None] * np.array([1.36, .95, .60], np.float32), (.8 * cut).astype(np.float32)) # cut wood is never grey
    else: # the earth one runs on: violet like the end of dusk, quieter than any of the five; near the tree it takes on the warm light
        on = 0; m = ss(1.4, -1.6, np.maximum(np.abs(v.x) - 10.6, np.abs(v.y) - 6.1) + .5 * K.fbm(np.stack([v.x * .5, v.y * .5, 0 * v.x + 5], -1), 3)).astype(np.float32); t = np.array([.93, .94, 1.30], np.float32); w = ss(.004, .05, e)[..., None]; a = mixc(a, (a * (.34 + .5 * w) + lum(a)[..., None] * t / (t @ W3) * (.66 - .5 * w)) * (.90 + .28 * ss(1., -6., v.y))[..., None], m * (1 - .8 * leafy(v.sky)))
    k = np.clip(.62 * ss(11.5, 19, v.y) + .20 * ss(8.5, 13, v.y), 0, .8) * (1 - on); a = mixc(a, 0 * a + np.array([.014, .036, .060], np.float32), k.astype(np.float32))
    for x, y, z, R, H, g, *_ in NESTS: a = a + glow(v, (x, y, z - H * .6), .026 + .04 * R, np.array([.042, .015, .003], np.float32) * g)
    return a * v.frame(.80, 1.12, .55)
def store(v):
    """late afternoon: the sun comes in low from the left and a little from the front, gold on straw and leaves, long blue shade to the right"""
    import arena_kit as K; tall = v.kind == 'tall'; v.sky, v.sun = even(v); wood = ss(.2, 2.4, np.maximum(np.abs(v.x) - 11.2, np.abs(v.y) - 6.6))[..., None]; a = v.sky * col(0x92b2dc) * (.66 + .50 * wood) + v.sun * col(0xffc27c) * (1.98 + 2.0 * wood); a = leaves(a, .46, (.70, 1., .52)); a = punch(a, .16, 1.15 if tall else 1.30)
    if not tall: # the clay is pale, but greyer and darker than the yellow player
        m = ss(1.4, -1.4, np.maximum(np.abs(v.x) - 10.7, np.abs(v.y) - 6.2) + .5 * K.fbm(np.stack([v.x * .5, v.y * .5, 0 * v.x + 5], -1), 3)).astype(np.float32); t = np.array([1.40, .945, .46], np.float32); a = mixc(a, (a * .40 + lum(a)[..., None] * t / (t @ W3) * .60) * 1.04, m * (1 - .8 * leafy(v.sky)))
    sh = shafts(v, 7.); k = np.clip(.26 * ss(9.5, 17, v.y) + .20 * sh * ss(7.5, 12, v.y), 0, .5); a = mixc(a, 0 * a + np.array([.36, .30, .17], np.float32), k.astype(np.float32)); a = mixc(np.array([.150, .125, .066], np.float32) + 0 * a, a, np.clip(v.al, 0, 1).astype(np.float32)) if v.kind == 'ground' else a; return a * v.frame(.82, 1.14, .68) # beyond the last leaves: haze, never black
def lagoon(v):
    """teal dusk: a last low sun from the right on the stones, the lake keeps the light of the sky"""
    import arena_kit as K; r_ = np.hypot(v.x, v.y); on = ss(7.3, 6.9, r_) if v.kind != 'tall' else 0 * v.x; side = np.clip(1 + .085 * v.x + .05 * v.y, .4, 1.7)[..., None]; wood = ss(9.5, 11.5, np.hypot(v.x / 1.15, v.y))[..., None]
    last = ss(-7.5, 6., v.x * .84 + v.y * .54 + .9 * K.fbm(np.stack([v.x * .22, v.y * .22, 0 * v.x + 21], -1), 3))[..., None].astype(np.float32); o = on[..., None]; a = v.sky * col(0x62b4d0) * (.72 + .55 * wood + .16 * o * (1 - last)) + v.sun * col(0xffb468) * ((1.0 + .55 * wood) * side * (1 - o) + (.62 + 2.15 * last) * o); a = leaves(a, .5, (.44, 1., .74)); a = punch(a, .13, 1.3 if v.kind != 'tall' else 1.15)
    if v.kind == 'ground': # the lake: teal where it is deep, green over the shelf, the evening sky lying on it in long quiet streaks, warm toward the sun
        dz = np.abs(v.z + .45); lake = ss(.02, .10, v.bed); wet = lake * ss(.005, .002, dz); r = (.5 + .5 * K.fbm(np.stack([v.x * .16, v.y * .62, 0 * v.x + 4], -1), 4)).astype(np.float32); f = (.5 + .5 * K.fbm(np.stack([v.x * .8, v.y * 3.2, 0 * v.x + 14], -1), 3)).astype(np.float32)
        deep = np.exp(-v.bed / .5)[..., None]; w = np.array([.0045, .0215, .0290], np.float32) * (1 - deep) + np.array([.018, .040, .030], np.float32) * deep; far = ss(-10, 13, v.y + .35 * v.x); sheen = (ss(.40, .80, r) * (.25 + .75 * far))[..., None]; glint = (ss(.55, .82, f) * ss(.45, .75, r) * ss(-1, 13, v.x + .5 * v.y))[..., None]
        w = w * (.70 + .6 * r[..., None]) + (sheen * np.array([.026, .050, .058], np.float32) + glint * np.array([.17, .080, .028], np.float32)) * ss(.05, .75, v.bed)[..., None]; w = w * (1 - .62 * np.exp(-np.maximum(0, r_ - 7.) / .55) * ss(.9, -.6, (v.x * .84 + v.y * .53) / np.maximum(r_, 1)))[..., None]; a = mixc(a, w + a * .30, wet); a = np.maximum(a, w * (lake * ss(.05, .02, dz) * .85)[..., None]) # no dark rims round the lily pads
    k = .26 * ss(8.5, 17, v.y); a = mixc(a, 0 * a + np.array([.040, .115, .135], np.float32), k); return a * v.frame(.78, 1.12, .55)
def courtyard(v):
    """early morning: sun from the left between the trees, the wood still cool and blue"""
    import arena_kit as K; p = pool(v, 10.6, 7.0, -.4, -.7, 2.2); wood = ss(.4, 2.2, np.maximum(np.abs(v.x) - 11.6, np.abs(v.y + .1) - 7.2))[..., None]; a = v.sky * col(0x7db4e0) * (.85 + 1.0 * wood) + v.sun * col(0xffd698) * (1.0 + 1.15 * p + 2.0 * wood); a = leaves(a, .42, (.52, 1., .66))
    if v.kind != 'tall': a = a * ((1 + .16 * K.fbm(np.stack([v.x * .22, v.y * .3, 0 * v.x + 9], -1), 3)) * (1 + .20 * ss(1.5, -5., v.y))).astype(np.float32)[..., None]
    a = punch(a, .16, 1.35 if v.kind != 'tall' else 1.15); sh = shafts(v, 3.); k = np.clip(.26 * ss(9, 17, v.y) + .30 * sh * ss(8., 12, v.y) * ss(.95, .3, v.u), 0, .5)
    a = mixc(a, 0 * a + np.array([.34, .36, .27], np.float32), k); return a * v.frame(.80, 1.12, .62)
def ravine(v):
    """noon falls into a cool gorge: the path in the sun, the walls in blue shade"""
    import arena_kit as K; band = ss(-3.9, -2.7, v.y) * ss(6.0, 4.0, v.y); wall = ss(3.5, 4.6, v.y)[..., None]; sky, sun = (flat(v.sky, .40, .03), flat(v.sun, .40, .03)) if v.kind == 'floor' else (v.sky, v.sun)
    front = ss(-3.0, -3.8, v.y) * ss(-7.2, -5.0, v.y) * (.55 + .75 * K.fbm(np.stack([v.x * .33, v.y * .6, 0 * v.x + 31], -1), 3).clip(-.4, 1)).astype(np.float32) # the turf in front catches some of the noon
    dapple = 1 + (.34 * K.fbm(np.stack([v.x * .20, v.y * .30, 0 * v.x + 2], -1), 3)).astype(np.float32) * band
    rock = np.exp(-(((v.x - 8.2) / 2.3) ** 2 + ((v.y - 3.8) / 1.5) ** 2) ** 2)[..., None]; across = .62 + .38 * np.exp(-((v.x - 1.) / 8.6) ** 4); a = sky * col(0x79aede) * (1. + 2.9 * wall + 1.6 * front[..., None]) + sun * col(0xffdfac) * ((.60 + 1.18 * band * dapple * across + 2.7 * front)[..., None] + 1.5 * wall); a = leaves(a, .5, (.46, 1., .74)); a = a * np.array([.95, 1., 1.06], np.float32) + (v.sky * .9 + v.sun * .7) * col(0xffca80) * rock; a = punch(a, .15, 1.15 if v.kind == 'tall' else 1.3); sh = shafts(v, 3., .9)
    k = np.clip((1 - np.exp(-np.maximum(0, v.far - 27) / 26)) * .80 + .16 * sh * ss(6, 13, v.y) * ss(.25, .8, v.v), 0, .92); up = ss(.35, .95, v.v)[..., None]
    m = np.array([.13, .20, .24], np.float32) * (1 - up) + np.array([.46, .52, .47], np.float32) * up; a = mixc(a, m.astype(np.float32), k); a = a * v.frame(.78, 1.12, .55)
    if v.kind == 'floor' and v.other: a = turf(v, a, v.other())
    return a
def turf(v, a, near):
    """the turf in front hangs over the path in tongues: the strip beyond the straight edge of the path's picture, folded back over it. near: (that strip's lit picture, its q)"""
    import arena_kit as K; n = lambda f, z: K.noise(np.stack([v.x * f, 0 * v.x, 0 * v.x + z], -1)); up = v.y + 3.5; t = .04 + .62 * np.clip(n(.62, 3.) + .22, 0, .8) + .20 * np.clip(n(1.9, 8.) + .1, 0, 1) + .10 * np.abs(n(13., 5.)) + .06 * np.abs(n(31., 6.)); U = K.uv_of(np.stack([v.x + .12 * n(3., 1.), -3.50 - up, 0 * v.x], -1)); H, W = near.shape[:2]
    j, i = np.clip((1 - U[..., 1]) * H, 0, H - 1).astype(int), np.clip(U[..., 0] * W, 0, W - 1).astype(int); g = near[j, i]; a = a * (1 - .55 * ss(t + .26, t, up))[..., None]; return mixc(a, g, ss(t + .02, t - .03, up).astype(np.float32))
def woods(u, h, seed, n, wide, lean=.02):
    """a row of far trunks as a shape 0..1. u: 0..1 across, h: 0 at their feet .. 1 at the top of the picture"""
    g = np.random.default_rng(seed); out = 0 * u
    for i in range(n): x = (i + g.uniform(.1, .9)) / n; w = wide * g.uniform(.55, 1.4); c = x + g.normal() * lean * h + .3 * lean * np.sin(h * g.uniform(3, 7) + g.uniform(0, 6)); r = w * (1 + 1.1 * np.exp(-np.maximum(h, 0) / .05) - .25 * h); out = np.maximum(out, ss(r + .0016, r - .0016, np.abs(u - c)))
    return out
def dawn(u, w):
    """the colour of the lit mist, w: height in the picture"""
    d = ((u - .52) * 1.55) ** 2 + (w - .44) ** 2; return np.array([.110, .118, .168], np.float32) * (1.1 - .5 * ss(.45, 1., w))[..., None] + np.array([.42, .215, .100], np.float32) * np.exp(-d / .020)[..., None] + np.array([.115, .060, .050], np.float32) * np.exp(-d / .085)[..., None]
def crossing(v):
    """misty dawn: the sun is about to rise behind the river, every row of trunks is paler than the one before"""
    import arena_kit as K; near = ss(30, 17, v.far)[..., None]; a = v.sky * (col(0x92a6dc) * (1.15 + .5 * near) + col(0xd8b496) * 1.25 * near) + v.sun * col(0xffb880) * 1.8; a = mixc(leaves(a, .5, (.55, 1., .84)), leaves(a, .78, (.72, 1., .62)) * .8, near[..., 0]); hi = a.max(-1, keepdims=True); a = a / np.maximum(1, hi / .16) ** .72 # wet leaves against the light glow, they do not sparkle
    a = punch(a, .10, 1.12); m = dawn(v.u, v.v); k = np.clip(1 - np.exp(-np.maximum(0, v.far - 24) / 15), 0, .97)
    if v.kind == 'ground':
        back = ss(52, 62, v.far) * ss(.40, .44, v.v); h = np.maximum(v.v - .435, 0)
        for sd, n, w, dark in ((5, 26, .0055, .90), (8, 17, .009, .78), (12, 10, .014, .62)): m = mixc(m, m * np.array([dark, dark * 1.01, dark * 1.05], np.float32), woods(v.u, h, sd, n, w) * back * ss(.02, .10 + .02 * n / 10, h + .06))
        wet = ss(.02, .15, v.bed) * ss(.02, .006, np.abs(v.z + 1.5)); rip = lambda fx, fy, z: K.noise(np.stack([v.x * fx, v.y * fy, 0 * v.x + z], -1)).astype(np.float32); q = rip(.5, 1.1, 3.) * .6 + rip(1.3, 3.1, 9.) * .4 * ss(48, 26, v.far)
        mir = dawn(v.u + .035 * q, .88 - v.v + .02 * q); path = np.exp(-((v.u - .522 + .030 * q) / (.016 + .10 * (.44 - v.v))) ** 2) * ss(.12, .40, v.v) * (.72 + .5 * ss(-.2, .5, q)); w = mir * ((.50 + .10 * q) * np.clip(lum(v.sky) * 4.5, .22, 1.))[..., None] + path[..., None] * np.array([.42, .24, .12], np.float32) + np.array([.004, .008, .014], np.float32)
        a = mixc(a, w, wet); k = k * (1 - .80 * wet * ss(58, 34, v.far))
    a = mixc(a, m.astype(np.float32), k.astype(np.float32)); g = np.random.default_rng(1).normal(0, .014, v.x.shape).astype(np.float32); return a * (1 + g)[..., None] * v.frame(.80, 1.14, .55) # a breath of grain: smooth mist shows steps otherwise
ARENA = dict(store=dict(light=store, exp=1.2, rich=1.04, top=(22, 13), floor='floor', view=((0, -17.5, 19), (0, .6, 0), 37., 1.3)), hollow=dict(light=hollow, exp=1.25, rich=1.04, top=(22, 13), floor='floor', q=dict(floor=93, ground=93, plants=88), view=((0, -20, 16), (0, 1, 1.3), 35., 1.3)), lagoon=dict(light=lagoon, exp=1.25, rich=1.04, top=(14.1, 14.1), floor='platform', side=(.50, .56, .64)), courtyard=dict(light=courtyard, exp=1.16, rich=1.04, top=(22, 13), floor='floor'), ravine=dict(light=ravine, exp=1.34, rich=1.04, top=(22, 7), floor='floor', view=((0, -17, 8.5), (0, 1.5, 1.2), 34., 1.24)), crossing=dict(light=crossing, exp=1.25, rich=1.14, q=dict(ground=94), view=((0, -20, 5.0), (0, 0, 3.35), 30., 1.26)))

def strip(n, a, h, x):
    """Run For It, late golden afternoon. n: which depth, a: its linear picture, h: 0 at its foot .. 1 at its top, x: 0..1 along it (it repeats, so nothing here may tell its two ends apart)"""
    import arena_kit as K; L = lum(a); wave = lambda k, p: .5 + .5 * np.cos(2 * np.pi * (x * k + p)); s = K.sstep
    def tone(a, pivot, cool, warm, much=.7, gain=1.):
        w = 1 / (1 + (np.maximum(lum(a), 1e-6) / pivot) ** 1.7); c = np.array(cool, np.float32); g = mixc(a, lum(a)[..., None] * c / (c @ W3), w * much); return g * (1 + (np.array(warm, np.float32) - 1) * (1 - w)[..., None]) * gain
    beam = sum(wave(k, p + .16 * k * h) * g for k, p, g in ((3, .1, .5), (7, .4, .35), (13, .7, .25), (22, .2, .2))) ** 2.4 # low sun through the trees, slanting
    if n == 'path': a = tone(a, .15, (.55, .66, 1.25), (1.34, 1., .60), .66, .86); a = a * (.86 + .30 * s(.0, .5, h) * s(1., .55, h))[..., None]
    elif n == 'verge': a = tone(leaves(a, .5, (.55, 1., .62)), .07, (.45, .85, 1.0), (1.3, 1.05, .6), .6, .86)
    elif n == 'wall': a = tone(leaves(a, .5, (.55, 1., .66)), .07, (.42, .74, 1.10), (1.32, 1., .66), .72, .72); a = a * (.62 + .42 * h)[..., None] + col(0xffa860, .05) * (h ** 1.5 * (.4 + beam))[..., None]
    elif n == 'mid': a = tone(leaves(a, .6, (.7, 1., .5)), .06, (.7, .8, .9), (1.4, 1., .6), .5, .8); k = np.clip(.30 + .16 * h + .22 * beam, 0, .75); a = mixc(a, col(0xf0b878, .75) + 0 * a, k)
    elif n == 'far': # behind the last real trees two more rows, each paler, and the sun low between them
        lit_ = np.exp(-((h - .36) / .20) ** 2) * (.55 + .45 * wave(5, .2)); m = (col(0xecc494, .74) * (1.1 - .35 * h)[..., None] + col(0xffd094, .90) * lit_[..., None] + 0 * a).astype(np.float32)
        for sd, c, w, dark in ((3, 58, .0030, .80), (6, 34, .0052, .60)): m = mixc(m, m * np.array([dark, dark * .98, dark * 1.02], np.float32), woods(x, np.maximum(h - .30, 0), sd, c, w, .003) * s(.30, .44, h))
        sky = s(.40, .62, L); near_ = a * np.array([.60, .52, .56], np.float32) + 0; haze = (col(0xcca47c, .44) + col(0xffc088, .42) * lit_[..., None]).astype(np.float32); near_ = mixc(near_, haze, np.clip(.50 + .22 * beam + .25 * s(.40, .10, h), 0, .85)); a = mixc(near_, m, sky)
    elif n == 'canopy': a = tone(leaves(a, .6, (.6, 1., .6)), .05, (.45, .75, .95), (1.5, 1.05, .5), .6, .75)
    elif n == 'bank': a = tone(leaves(a, .6, (.5, 1., .66)), .07, (.42, .82, 1.05), (1.05, 1., .8), .7, .60)
    return a
def boulder(im):
    """the moss on the great stone keeps away from the green player's colour"""
    from PIL import Image; a = np.asarray(im.convert('RGB'), np.float32) / 255; return Image.fromarray((np.clip(leaves(a, .35, (.96, 1., .62)) * np.array([.97, .93, .86], np.float32), 0, 1) * 255).astype(np.uint8))
def bark(a, kind):
    """fallen trunks: full shade underneath, the low sun along the top"""
    a = punch(a.astype(np.float32), .16, 1.22); return leaves(a, .45, (.95, 1., .58)) * (1., .80, .90)[kind]
# ---------------------------------------------------------------- the workshop
class View:
    """one picture taken apart: sky, sun, lamps, spot (white light, colours of things), x y z in metres, n = which way it faces (toward the camera side), far = metres from the camera, u v = place in the big picture, bed = metres of water"""
    def dot(s, d, floor=0.): d = np.array(d, float); d /= np.linalg.norm(d); return np.clip((s.n @ d.astype(np.float32) + floor) / (1 + floor), 0, 1)
    def near(s, x, y, z, r): return 1 / (1 + ((s.x - x) ** 2 + (s.y - y) ** 2 + (s.z - z) ** 2) / r ** 2)
    def frame(s, x0=.74, x1=1.1, low=.6, y=1.):
        """the edge of the screen falls away"""
        import arena_kit as K; u, v = (s.u - .5) * 2 * K.OVER, (s.v - .5) * 2 * K.OVER; r = (np.abs(u) ** 3 + np.abs(v * y) ** 3) ** (1 / 3); return (1 - (1 - low) * K.sstep(x0, x1, r))[..., None].astype(np.float32)
def larger(a, w, h):
    from PIL import Image; return np.dstack([np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.BICUBIC)) for i in range(a.shape[2])])
def smaller(a, w, h):
    from PIL import Image; return np.dstack([np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.BOX)) for i in range(a.shape[2])])
def views(name, q=1, only=None):
    """all pictures of an arena at 1/q of their size (1 or 2). The lights were taken at half the size; what is finer than that comes from the full picture of the first render"""
    import arena_kit as K; A = ARENA[name]; d = os.path.join(K.TMP, name); out = {}
    if 'view' in A: K.view_from(*A['view'])
    for kind in ([A['floor']] if 'floor' in A else []) + ['ground', 'tall']:
        if only and only != ('floor' if kind in ('floor', 'platform') else kind): continue
        f = 'top' if kind == 'platform' else kind; keep = os.path.join(d, f'_{f}_{q}.npz'); v = View(); v.kind = 'floor' if kind in ('floor', 'platform') else kind; p = lambda l: os.path.join(d, f + (l and '_' + l) + '.exr')
        if not os.path.exists(keep) or os.path.getmtime(keep) < os.path.getmtime(p('pos' if v.kind != 'floor' else 'sky')):
            z = {}; o = K.load(p('')); H, W = o.shape[:2]; al = o[..., 3:]; o = o[..., :3] / np.maximum(al, .02 if f == 'tall' else .2)
            for l in ('sky', 'sun', 'lamps', 'spot', 'pos', 'bed'):
                if not os.path.exists(p(l)): continue
                a = K.load(p(l)); m = a[..., 3]; a = a[..., :3] / np.maximum(m[..., None], .05); a = (a - .5) * 100 if l in ('pos', 'bed') else a; a = K.bleed(a, np.where(m > .3, m, 0), 5) if f == 'tall' else a; h, w = a.shape[:2]
                if q == 1: a = larger(a.astype(np.float32), W, H)
                z[l] = a.astype(np.float32 if l in ('pos', 'bed') else np.float16)
            if q == 1: L = (K.bleed(o, al[..., 0], 3) @ W3)[..., None] if f == 'tall' else (o @ W3)[..., None]; z['fine'] = np.clip((L + .004) / (larger(smaller(L, w, h), W, H).reshape(H, W, 1) + .004), .4, 2.2)[..., 0].astype(np.float16); z['al'] = al[..., 0].astype(np.float16)
            else: z['al'] = smaller(al, w, h).reshape(h, w).astype(np.float16)
            np.savez(keep, **z)
        z = np.load(keep)
        for l in z.files: setattr(v, l, z[l].astype(np.float32))
        h, w = v.al.shape
        if v.kind == 'floor': fw, fh = A['top']; X, Y = np.meshgrid((np.arange(w) + .5) / w * fw - fw / 2, fh / 2 - (np.arange(h) + .5) / h * fh); v.pos = np.dstack([X, Y, 0 * X]).astype(np.float32); v.n = np.zeros_like(v.pos); v.n[..., 2] = 1
        else: gx, gy = np.gradient(v.pos, axis=1), np.gradient(v.pos, axis=0); n = np.cross(gy, gx); v.n = (n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)).astype(np.float32)
        v.x, v.y, v.z = v.pos[..., 0], v.pos[..., 1], v.pos[..., 2]
        for l in ('sun', 'sky', 'lamps', 'spot'): setattr(v, l, getattr(v, l) * (v.fine[..., None] if q == 1 else 1) if hasattr(v, l) else np.float32(0) * v.sky[:1, :1])
        v.far = np.linalg.norm(v.pos - K.CAM.astype(np.float32), axis=-1); h, w = v.al.shape
        if v.kind == 'floor': U = K.uv_of(v.pos); v.u, v.v = U[..., 0].astype(np.float32), U[..., 1].astype(np.float32)
        else: v.u, v.v = np.meshgrid(((np.arange(w) + .5) / w).astype(np.float32), (1 - (np.arange(h) + .5) / h).astype(np.float32))
        v.bed = np.maximum(v.z - v.bed[..., 2], 0) if hasattr(v, 'bed') else np.zeros_like(v.x); v.other = (lambda: lit(name, views(name, q, 'ground')['ground'])) if name == 'ravine' and v.kind == 'floor' else None; out[v.kind] = v
    return out
def lit(name, v):
    A = ARENA[name]; return np.maximum(A['light'](v), 0).astype(np.float32)
def look(name, out, q=2):
    """everything together, as the game's camera sees it"""
    q = int(q)
    import arena_kit as K; from PIL import Image; K.begin(); A = ARENA[name]; V = views(name, q); K.RICH = A['rich']; g, t = V['ground'], V['tall']; a = lit(name, g)
    if 'floor' in V:
        f = V['floor']; b = lit(name, f); fw, fh = A['top']; r = K.ray(np.stack([g.u, g.v], -1)); k = -K.CAM[2] / np.minimum(r[..., 2], -1e-4); P = K.CAM + r * k[..., None]; H, W = f.al.shape; i = (P[..., 0] / fw + .5) * W; j = (.5 - P[..., 1] / fh) * H; ok = (i > 0) & (i < W - 1) & (j > 0) & (j < H - 1); i, j = np.clip(i, 0, W - 1).astype(int), np.clip(j, 0, H - 1).astype(int); ok &= f.al[j, i] > .5; a[ok] = b[j, i][ok]
    al = np.clip(t.al, 0, 1)[..., None]; a = a * (1 - al) + lit(name, t) * al; im = Image.fromarray(K.grade(a, A['exp'])); w, h = im.size; m = (1 - 1 / K.OVER) / 2; im = im.crop((int(w * m), int(h * m), int(w * (1 - m)), int(h * (1 - m)))); im.save(out, quality=92); print(out, im.size)
def pack(name, base=None):
    """new pictures into a finished .glb; shapes stay as they are"""
    import arena_kit as K; from PIL import Image; K.begin(); A = ARENA[name]; K.RICH = A['rich']; d = os.path.join(K.TMP, name); new = {}
    for kind in ('floor', 'ground'): # one at a time: they are large
        v = views(name, 1, kind).get(kind)
        if v is None: continue
        a = K.grade(lit(name, v), A['exp']); del v; key = A['floor'] if kind == 'floor' else 'ground'
        if key == 'platform': old = np.asarray(Image.open(os.path.join(d, 'plat.png')).convert('RGB')); n = len(a); side = np.asarray(Image.fromarray(old[n:]), np.float32) * np.array(A.get('side', (1, 1, 1))); a = np.vstack([a, np.clip(side, 0, 255).astype(np.uint8)])
        new[key] = a
    L = np.load(os.path.join(d, 'layout.npz')); I = L['ids'].astype(int); ys = L['y']; t = views(name, 1, 'tall')['tall']; a = lit(name, t); al0 = np.clip(t.al, 0, 1); del t; near = ys[None] < ys[:, None]; H, W = I.shape; parts = json.loads(str(L['parts'])); aw, ah = [int(x) for x in L['atlas']]; im = np.zeros((ah, aw, 4), np.uint8); mean = []
    for p in parts:
        x0, x1 = round(p['box'][0] * W), round(p['box'][2] * W); y0, y1 = round((1 - p['box'][3]) * H), round((1 - p['box'][1]) * H); s = (slice(y0, y1), slice(x0, x1)); al = np.where(I[s] == p['i'], al0[s], 0); grow = al > .5
        for _ in range(4): grow = grow | np.roll(grow, 1, 0) | np.roll(grow, -1, 0) | np.roll(grow, 1, 1) | np.roll(grow, -1, 1)
        under = np.where(grow & near[p['i']][I[s]], al0[s], 0); rgb = K.grade(K.bleed(a[s], al, 8), A['exp']); A8 = (np.clip(np.maximum(al, under), 0, 1) * 255).astype(np.uint8); x, y, w, h = p['at']; full = Image.fromarray(np.dstack([rgb, A8])); pic = Image.merge('RGBA', [c.resize((w, h), Image.LANCZOS) for c in full.split()]) if (w, h) != full.size else full; im[y:y + h, x:x + w] = np.asarray(pic); mean.append(rgb.mean((0, 1)))
    empty = im[..., 3:] == 0; blank = (im[..., :3].max(-1, keepdims=True) == 0) & empty; im[..., :3] = np.where(blank, np.mean(mean, 0).astype(np.uint8), im[..., :3]); new['plants'] = im; swap(name, new, A, base or os.path.join(os.environ.get('ARENA_RAW', K.OUT), name + '.glb'), cloths() if name == 'store' and os.path.exists(os.path.join(d, 'cloths.npz')) else None)
def cloths():
    """the ten cloths of the store (arena_props.py cloths): only the light that lies on them, on white; the game multiplies it with a player's colour"""
    import arena_kit as K; z = np.load(os.path.join(K.TMP, 'store', 'cloths.npz'), allow_pickle=True); a = z['a'].astype(np.float32); c = a[..., :3] * col(0xdcd3cb) * .68 + a[..., 3:] * col(0xffe2b8) * 1.0; c = np.maximum(c, .15 * col(0xe8d8c8)); h, w = c.shape[:2]; out = np.zeros((h, w, 4), np.uint8); t = h // 2; q = (np.arange(t) + .5) / t; U, V = np.meshgrid(q, q)
    for r in (0, 1):
        for n in range(5): # every one as bright as the others: nobody's home is the dark one. And its edge frays
            s = (slice(r * t, r * t + t), slice(n * t, n * t + t)); b = c[s]; b = b / np.percentile(lum(b), 90) * .86; b = np.where(b > .7, .7 + .3 * (1 - np.exp(-(b - .7) / .3)), b); e = np.minimum(np.minimum(U, 1 - U), np.minimum(V, 1 - V)) - .026 - .010 * K.noise(np.stack([U * 7, V * 7, 0 * U + n * 3 + r * 40], -1)) - .010 * np.abs(K.noise(np.stack([U * 95, V * 95, 0 * U + n * 5 + r], -1))); out[s] = (np.dstack([np.where(b <= .0031308, b * 12.92, 1.055 * np.maximum(b, 1e-6) ** (1 / 2.4) - .055), ss(-.003, .006, e)]).clip(0, 1) * 255).astype(np.uint8)
    return dict(im=out, V=[np.array(v, float) for v in z['V']], U=[np.array(u, float) for u in z['U']], names=['cloth%d' % i for i in range(5)] + ['banner%d' % i for i in range(5)])
def swap(name, new, A, base, cloth=None):
    import arena_kit as K; from PIL import Image; b = open(base, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[28 + n:]; pics = {}
    for m in j['materials']:
        t = m.get('pbrMetallicRoughness', {}).get('baseColorTexture')
        if t and m['name'] in new: x = j['textures'][t['index']]; pics[j['images'][x.get('source', x.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))]['bufferView']] = m['name']
    out = bytearray()
    for i, w in enumerate(j['bufferViews']):
        d = bin_[w.get('byteOffset', 0):w.get('byteOffset', 0) + w['byteLength']]
        if i in pics: f = io.BytesIO(); Image.fromarray(new[pics[i]]).save(f, 'WEBP', quality=A.get('q', {}).get(pics[i], 84), method=6); print('  ', pics[i], new[pics[i]].shape, len(d) // 1024, '->', len(f.getvalue()) // 1024, 'KB'); d = f.getvalue()
        while len(out) % 4: out += b'\0'
        w['byteOffset'], w['byteLength'] = len(out), len(d); out += d
    if cloth: # meshes and a picture of their own
        def view(d, target=None):
            while len(out) % 4: out.extend(b'\0')
            j['bufferViews'].append(dict(buffer=0, byteOffset=len(out), byteLength=len(d), **(dict(target=target) if target else {}))); out.extend(d); return len(j['bufferViews']) - 1
        def acc(a, t, kind, target): a = np.ascontiguousarray(a); j['accessors'].append(dict(bufferView=view(a.tobytes(), target), componentType=kind, count=len(a), type=t, **(dict(min=a.min(0).tolist(), max=a.max(0).tolist()) if t == 'VEC3' else {}))); return len(j['accessors']) - 1
        f = io.BytesIO(); Image.fromarray(cloth['im']).save(f, 'WEBP', quality=88, method=6); print('   cloths', cloth['im'].shape, len(f.getvalue()) // 1024, 'KB'); j['images'].append(dict(bufferView=view(f.getvalue()), mimeType='image/webp')); j['textures'].append(dict(sampler=0, extensions=dict(EXT_texture_webp=dict(source=len(j['images']) - 1)))); j['materials'].append(dict(name='cloth', pbrMetallicRoughness=dict(baseColorTexture=dict(index=len(j['textures']) - 1), metallicFactor=0, roughnessFactor=1), extensions=dict(KHR_materials_unlit={}), doubleSided=True, alphaMode='BLEND'))
        for name_, P, U in zip(cloth['names'], cloth['V'], cloth['U']):
            h, w = P.shape[:2]; at = np.array([P[..., 0].mean(), P[..., 1].mean(), 0]); g = (P - at)[..., [0, 2, 1]].reshape(-1, 3).astype(np.float32) * np.float32([1, 1, -1]); uv = np.stack([U[..., 0], 1 - U[..., 1]], -1).reshape(-1, 2).astype(np.float32); F = K.grid(w, h); F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); n_ = np.zeros_like(g); n_[:, 1] = 1
            j['meshes'].append(dict(name=name_, primitives=[dict(attributes=dict(POSITION=acc(g, 'VEC3', 5126, 34962), NORMAL=acc(n_, 'VEC3', 5126, 34962), TEXCOORD_0=acc(uv, 'VEC2', 5126, 34962)), indices=acc(F.astype(np.uint16).ravel(), 'SCALAR', 5123, 34963), material=len(j['materials']) - 1)])); j['nodes'].append(dict(name=name_, mesh=len(j['meshes']) - 1, translation=[float(at[0]), 0., float(-at[1])])); j['scenes'][0]['nodes'].append(len(j['nodes']) - 1)
    while len(out) % 4: out += b'\0'
    j['buffers'] = [dict(byteLength=len(out))]; t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); f = os.path.join(K.OUT, name + '.glb'); open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(out)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(out), b'BIN\0') + out); print('wrote', f, os.path.getsize(f) // 1024, 'KB')
if __name__ == '__main__': sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); globals()[sys.argv[1]](*sys.argv[2:])
