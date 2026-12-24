# How the people of the studio move: takes stretches out of recordings of real people, turns them onto our joints and packs them into assets/motion/people.bin and drunk.bin (played by src/scene/cast/mocap.js).
#   python -I tools/motion.py <folder with the recordings> [folder for the files] [people] [drunk]
# Recordings: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), as the bare skeletons of huggingface.co/datasets/codepawl/cmu-mocap-glb, folder skeleton/, each saved as <subject>_<trial>.glb.
# Credit, always: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." See CREDITS.md. Only numpy is needed.
# The file: 'KMO1', length of the list, the list (JSON: fps, joints, one entry a stretch), then int16 numbers. A frame is hips x y z, then x y z of a quaternion (w >= 0) for each of JOINTS; stretches with `at` have more: see touch().
import json, os, struct, sys
import numpy as np
FPS, SRC = 20, 60
JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', 'clavL', 'armL', 'foreL', 'handL', 'clavR', 'armR', 'foreR', 'handR']
# name: (recording, from, to in seconds, what to do with it)
#   calm: a resting pose: the head's own wandering is made smaller (people look about by themselves, see people.js) and it faces forwards on average
#   at: 'hands' the hands find each other, 'head' a hand is at the face, 'hips' hands on hips; body shapes differ, so these places are kept and not only the angles
#   quick: hands that clap: only the finest shaking is taken out
#   head: so much of what the head does by itself stays
#   trunk: so much of the bending of the back stays
#   nod: how far the head is bent on average (rad, + is down), bow: the same for the chest. sway: weight from leg to leg made larger
CLIPS = {
    # waiting
    'folded': ('111_28', 9.3, 13.0, dict(calm=1, at='hands', nod=0.02, bow=0.02, sway=1.5)),
    'loose': ('111_28', 0.2, 3.1, dict(calm=1, nod=0.0, bow=0.0, sway=1.4)),
    'shift': ('77_02', 0.3, 15.3, dict(calm=1, nod=0.0, bow=0.0, sway=1.15)),
    'shift2': ('139_02', 0.3, 7.6, dict(calm=1, nod=0.0, bow=0.0, sway=1.2)),
    'look': ('113_21', 0.3, 11.1, dict(calm=1, nod=0.0, bow=0.02, sway=1.4)),
    'listen': ('18_08', 1.7, 9.6, dict(calm=1, nod=0.02, bow=0.0, sway=1.5)),
    'hipsA': ('40_10', 37.8, 44.0, dict(calm=1, at='hips', nod=-0.03, bow=-0.03, sway=1.3)),
    'hipsB': ('40_11', 29.4, 36.2, dict(calm=1, at='hips', nod=0.0, bow=0.0, sway=1.05)),
    # working it out
    'chin': ('80_45', 3.2, 9.6, dict(calm=1, at='head', nod=-0.02, bow=0.03, sway=1.5)),
    'chin2': ('80_45', 19.8, 24.6, dict(calm=1, at='head', nod=0.03, bow=0.05, sway=1.5)),
    # the presenter and his sentences: one storyteller, always from the same easy stance
    'sayA': ('138_34', 0.7, 5.5, dict(nod=0.0, bow=0.0, talk=1)),
    'sayB': ('138_33', 0.5, 6.3, dict(nod=0.0, bow=0.0, talk=1)),
    'sayC': ('138_47', 0.3, 5.1, dict(nod=0.0, bow=0.0, talk=1)),
    'sayD': ('138_51', 0.7, 5.4, dict(nod=0.0, bow=0.0, talk=1)),
    # it was right
    'fist': ('54_16', 1.0, 4.2, dict(nod=-0.1)),
    'hero': ('54_16', 5.8, 8.8, dict(at='hips', nod=-0.1)),
    'hail': ('55_22', 15.6, 17.75, dict(nod=-0.06)),
    'whoop': ('14_17', 0.35, 1.7, dict(nod=-0.1, head=0.35)),
    'leap': ('14_18', 14.75, 16.6, dict(nod=0.0, head=0.4)),
    'hurrah': ('79_69', 5.3, 8.3, dict(nod=-0.06)),
    'wideup': ('79_69', 1.85, 9.4, dict(at='hips', nod=-0.08)),
    'claps': ('80_43', 1.7, 9.4, dict(at='hands', nod=-0.03)),
    'claps2': ('80_43', 11.1, 14.7, dict(at='hands', nod=-0.03, quick=1)),
    'armsup': ('143_25', 2.6, 4.7, dict(nod=-0.08)),
    # it was wrong
    'argh': ('79_74', 3.3, 6.2, dict(at='head', nod=0.22)),
    'palm': ('79_71', 1.7, 5.2, dict(at='head', nod=0.3)),
    'so': ('141_21', 0.35, 2.2, dict(nod=0.08, bow=0.0)),
    'shrug3': ('111_25', 0.05, 2.35, dict(nod=0.05)),
    # the rest
    'laughA': ('80_44', 1.5, 8.6, dict(calm=1, at='hands', nod=0.0, bow=0.03)),
    'laughB': ('79_70', 3.6, 9.4, dict(nod=0.02, bow=0.08, trunk=0.45)),
    'scared': ('79_73', 1.3, 9.4, dict(calm=1, nod=0.0)),
    'there': ('138_43', 4.5, 6.2, dict(nod=0.0)),
    'there2': ('138_37', 0.75, 2.4, dict(nod=0.0)),
    'hello': ('141_16', 0.0, 2.2, dict(nod=0.0, sway=0.4)),
    'both': ('79_69', 1.85, 3.7, dict(nod=-0.05)),
}
# the presenter's bad evening, in a file of its own (drunk.bin) that only that version of the show fetches. drunk: he really steps about, so where his feet are is kept as well (x, z of the left one, x, z of the right one), and nothing is straightened but the average
DRUNK = {
    'reelA': ('137_15', 3.6, 11.4, dict(drunk=1, nod=0.10, bow=0.05)),
    'reelB': ('137_15', 15.2, 24.2, dict(drunk=1, nod=0.10, bow=0.05)),
    'reelC': ('137_15', 30.2, 44.4, dict(drunk=1, nod=0.10, bow=0.06)),
    'reelD': ('137_13', 13.2, 24.4, dict(drunk=1, nod=0.10, bow=0.06)),
    'yawn': ('143_30', 0.0, 3.1, dict(nod=0.0, bow=0.0)),
    'stretch': ('113_23', 0.2, 8.2, dict(nod=-0.05, bow=-0.06)),
}

def load(p):
    f = open(p, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); b = f[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        return np.frombuffer(b, np.float32, a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c).astype(float)
    N = j['nodes']; par = [-1] * len(N); rot = {}; tr = None
    for i, x in enumerate(N):
        for k in x.get('children') or []: par[k] = i
    an = j['animations'][0]
    for c in an['channels']:
        o = acc(an['samplers'][c['sampler']]['output'])
        if c['target']['path'] == 'rotation': rot[N[c['target']['node']]['name']] = o
        else: tr = o
    return [x['name'] for x in N], par, [np.array(x.get('translation', [0, 0, 0]), float) for x in N], rot, tr
def mat(q):
    x, y, z, w = np.moveaxis(q, -1, 0)
    return np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1).reshape(q.shape[:-1] + (3, 3))
def quat(m):
    # the largest of the four parts first, so that nothing is divided by almost nothing
    t = m[:, 0, 0] + m[:, 1, 1] + m[:, 2, 2]; q = np.zeros((len(m), 4))
    for i in range(len(m)):
        a = m[i]
        if t[i] > 0: s = np.sqrt(t[i] + 1) * 2; q[i] = [(a[2, 1] - a[1, 2]) / s, (a[0, 2] - a[2, 0]) / s, (a[1, 0] - a[0, 1]) / s, s / 4]
        else:
            k = int(np.argmax([a[0, 0], a[1, 1], a[2, 2]])); u, v = (k + 1) % 3, (k + 2) % 3; s = np.sqrt(max(1e-9, 1 + a[k, k] - a[u, u] - a[v, v])) * 2
            q[i, k] = s / 4; q[i, u] = (a[u, k] + a[k, u]) / s; q[i, v] = (a[v, k] + a[k, v]) / s; q[i, 3] = (a[v, u] - a[u, v]) / s
    for i in range(1, len(q)):
        if q[i] @ q[i - 1] < 0: q[i] = -q[i]
    return q
def turn(ax, a):
    c, s = np.cos(a), np.sin(a); return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax], float)
T_ = lambda m: np.swapaxes(m, -1, -2)
def soft(x, sec):
    """take the shaking out: a bell of the given width, the ends repeated"""
    s = sec * SRC; r = int(3 * s + 1); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); y = np.concatenate([np.repeat(x[:1], r, 0), x, np.repeat(x[-1:], r, 0)])
    return np.stack([np.convolve(y[:, i], k, 'valid') for i in range(x.shape[1])], 1)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def nearer(m, k):
    """k times as far from the average of the stretch"""
    q = quat(m); a = q.mean(0); a /= np.linalg.norm(a); d = np.sign(q @ a)[:, None]; c = a + (q * d - a) * k; return mat(c / np.linalg.norm(c, axis=1)[:, None])
def pitchyaw(m): f = m[:, :, 2]; return np.arcsin(np.clip(-f[:, 1], -1, 1)), np.unwrap(np.arctan2(f[:, 0], f[:, 2]))
def small(m, k):
    """k times the turn"""
    q = quat(m); q[q[:, 3] < 0] *= -1; n = np.linalg.norm(q[:, :3], axis=1); a = np.arctan2(n, q[:, 3]) * k; ax = q[:, :3] / np.maximum(n, 1e-9)[:, None]
    return mat(np.concatenate([ax * np.sin(a)[:, None], np.cos(a)[:, None]], 1))

def make(folder, rec, t0, t1, o):
    names, par, off, rot, tr = load(os.path.join(folder, rec + '.glb')); pad = 30; n = len(tr); a, b = int(t0 * SRC), min(n, int(t1 * SRC) + 1); lo, hi = max(0, a - pad), min(n, b + pad)
    G, P, O = {}, {}, dict(zip(names, off))
    for i, x in enumerate(names):
        if x not in rot and not x.endswith('_end'): continue
        if x in rot:
            q = rot[x] if len(rot[x]) == n else np.repeat(rot[x][:1], n, 0); q = q[lo:hi].copy()
            for k in range(1, len(q)):
                if q[k] @ q[k - 1] < 0: q[k] = -q[k]
            w = (0.022 if o.get('quick') else 0.05) if x[1:] in ('humerus', 'radius', 'wrist', 'hand', 'clavicle') else 0.09
            q = soft(q, w * (1.6 if x[1:] in ('wrist', 'hand') else 1)); L = mat(q / np.linalg.norm(q, axis=1)[:, None])
        else: L = np.eye(3)[None].repeat(hi - lo, 0)
        if par[i] < 0: G[x] = L; P[x] = soft(tr[lo:hi], 0.09)
        else: p = names[par[i]]; G[x] = G[p] @ L; P[x] = P[p] + G[p] @ off[i]
    # face the audience: on average over the stretch
    yaw = np.median(pitchyaw(G['root'][a - lo:b - lo])[1]); R = turn('y', -yaw)
    for x in G: G[x] = R @ G[x]; P[x] = P[x] @ R.T
    s = slice(a - lo, b - lo, SRC // FPS); G = {k: v[s] for k, v in G.items()}; P = {k: v[s] for k, v in P.items()}; N = len(P['root']); m = lambda k: G[k]
    hips, spine, chest, neck, head = m('root'), m('upperback'), m('thorax'), m('upperneck'), m('head')
    # posture on average: recordings disagree about what upright is
    if o.get('calm'): # nor does anybody lean to one side for good
        a = np.arcsin(np.clip(chest[:, 0, 1], -1, 1)).mean() * 0.6; hips, spine, chest = turn('z', a * 0.4) @ hips, turn('z', a * 0.7) @ spine, turn('z', a) @ chest
    if 'bow' in o:
        d = o['bow'] - pitchyaw(chest)[0].mean(); h = -pitchyaw(hips)[0].mean() * 0.8; A = lambda x, k: turn('x', k) @ x
        hips, spine, chest = A(hips, h), A(spine, (h + d) / 2), A(chest, d); arm_fix = turn('x', d)
    else: arm_fix = np.eye(3)
    hrel = T_(chest) @ (arm_fix @ head) if 'bow' in o else T_(chest) @ head; nrel = T_(chest) @ (arm_fix @ neck) if 'bow' in o else T_(chest) @ neck
    if o.get('calm') or 'head' in o: hrel, nrel = small(hrel, o.get('head', 0.55)), small(nrel, o.get('head', 0.55))
    head = chest @ hrel; p, y = pitchyaw(head); want = o.get('nod')
    fix = turn('y', -(y.mean() if o.get('calm') or o.get('talk') else y.mean() * 0.6)) @ turn('x', 0 if want is None else want - p.mean()); head = fix @ head
    if o.get('calm'): head = turn('z', np.arcsin(np.clip(head[:, 0, 1], -1, 1)).mean() * 0.85) @ head
    neck = chest @ small(T_(chest) @ head, 0.4)
    out = {'hips': hips, 'spine': T_(hips) @ spine, 'chest': T_(spine) @ chest, 'neck': T_(chest) @ neck, 'head': T_(neck) @ head}
    th = m('thorax'); wrist, shoulder = {}, {}
    for S, d in (('L', 1), ('R', -1)):
        c = S.lower(); Z = turn('z', d * np.pi / 2); up = T_(th) @ (m(c + 'clavicle') @ O[c + 'humerus'])[..., None]; e = np.arcsin(np.clip(up[:, 1, 0] / np.linalg.norm(O[c + 'humerus']), -1, 1)); e = np.clip(e - np.percentile(e, 8), 0, 0.6)
        ce = np.stack([turn('z', d * (x - 0.26)) for x in e]); arm = T_(th) @ m(c + 'humerus') @ Z; fore = T_(th) @ m(c + 'radius') @ Z; hand = T_(th) @ m(c + 'hand') @ Z
        out['clav' + S] = ce; out['arm' + S] = arm; out['fore' + S] = T_(arm) @ fore; out['hand' + S] = small(T_(fore) @ hand, 0.85) # the arm is said in the chest's space; the shoulder blade is taken off when it is played
        wrist[S] = (T_(th) @ (P[c + 'hand'] - P['thorax'])[..., None])[..., 0]; shoulder[S] = (T_(th) @ (P[c + 'humerus'] - P['thorax'])[..., None])[..., 0]
    if o.get('talk'): # a presenter, not a storyteller: the same gestures, smaller
        for k in ('armL', 'foreL', 'armR', 'foreR'): out[k] = nearer(out[k], 0.78)
    if 'trunk' in o:
        for k in ('hips', 'spine', 'chest'): out[k] = nearer(out[k], o['trunk'])
    # hips over the feet, which stay where they are when it is played
    feet = np.median((P['lfoot'] + P['rfoot']) / 2, 0); leg = np.linalg.norm(O['ltibia']) + np.linalg.norm(O['lfoot']); h = (P['root'] - feet) / leg * 0.72; h[:, 1] -= np.percentile(h[:, 1], 90)
    mx = np.clip(np.median(h[:, 0]), -0.045, 0.045); h[:, 0] = mx + (h[:, 0] - np.median(h[:, 0])) * o.get('sway', 1); h[:, 2] -= h[:, 2].mean(); lim = 0.08; h[:, 0] = lim * np.tanh(h[:, 0] / lim); h[:, 2] = 0.08 * np.tanh(h[:, 2] / 0.08); h[:, 1] = np.clip(h[:, 1], -0.2, 0.03)
    if o.get('drunk'):
        mid = (P['lfoot'] + P['rfoot']) / 2; g = np.concatenate([np.repeat(mid[:1], 60, 0), mid, np.repeat(mid[-1:], 60, 0)]); k = np.exp(-0.5 * (np.arange(-60, 61) / 22) ** 2); g = np.stack([np.convolve(g[:, i], k / k.sum(), 'valid') for i in range(3)], 1); g = g.mean(0) + (g - g.mean(0)) * 0.85; at = lambda v: (v - g) / leg * 0.72; h2 = at(P['root']) # where he wanders off to, he comes back from; h[:, 0], h[:, 2] = h2[:, 0], h2[:, 2]
    cols = [np.round(h * 8192)]
    for k in JOINTS:
        q = quat(out[k]); q[q[:, 3] < 0] *= -1; cols.append(np.round(q[:, :3] * 32767))
    e = {'n': N}; L = np.linalg.norm(O['lradius']) + np.linalg.norm(O['lwrist']) + np.linalg.norm(O['lhand']); kind = o.get('at')
    if o.get('drunk'): e['feet'] = 1; cols.append(np.round(np.concatenate([(at(P[k]) * 8192)[:, [0, 2]] for k in ('lfoot', 'rfoot')], 1)))
    if kind: e['at'] = kind; cols.append(np.round(touch(kind, wrist, shoulder, L, th, P, G, O) * 8192))
    return e, np.concatenate(cols, 1).astype('<i2')

def touch(kind, wrist, shoulder, L, th, P, G, O):
    """hands: how much (0-1), the middle between the wrists from the middle of the shoulders in arm's lengths, half the way from the right one to the left in metres.
    head: for each hand how much, and where the wrist is in the head's own space in metres. hips: for each hand how much."""
    if kind == 'hands':
        mid = (wrist['L'] + wrist['R']) / 2 - (shoulder['L'] + shoulder['R']) / 2; sep = (wrist['L'] - wrist['R']) / 2; w = 1 - smooth(0.24, 0.46, 2 * np.linalg.norm(sep, axis=1))
        return np.concatenate([w[:, None], mid / L, sep], 1)
    r = []
    for S in 'LR':
        c = S.lower()
        if kind == 'head':
            v = (T_(G['head']) @ (P[c + 'hand'] - P['head'])[..., None])[..., 0]; f = np.linalg.norm(P[c + 'fingers'] - (P['head'] + (G['head'] @ np.array([0, 0.03, 0.06]))), axis=1); r += [(1 - smooth(0.17, 0.3, f))[:, None], v]
        else: v = P[c + 'hand'] - P['root']; f = np.linalg.norm(v * [1, 1, 1], axis=1); r += [(1 - smooth(0.27, 0.40, f))[:, None]]
    return np.concatenate(r, 1)

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); folder = sys.argv[1]; to = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, '..', 'assets', 'motion')
    for name, L in (('people', CLIPS), ('drunk', DRUNK)):
        if len(sys.argv) > 3 and name not in sys.argv[3:]: continue
        head, data, at = {}, [], 0
        for k, (rec, a, b, o) in L.items():
            e, d = make(folder, rec, a, b, o); e['w'] = d.shape[1]; e['o'] = at; at += d.size; head[k] = e; data.append(d.tobytes()); print('%-8s %s %5.1f s' % (k, rec, e['n'] / FPS), end='  '); print('hips x %.0f..%.0f mm, y %.0f..%.0f' % (*(np.percentile(d[:, 0], [2, 98]) / 8.192), *(np.percentile(d[:, 1], [2, 98]) / 8.192)), 'touch %.2f' % (d[:, 42:].max(0)[0] / 8192) if 'at' in e else '')
        j = json.dumps({'fps': FPS, 'joints': JOINTS, 'clips': head}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); os.makedirs(to, exist_ok=True); f = os.path.join(to, name + '.bin')
        open(f, 'wb').write(b'KMO1' + struct.pack('<I', len(j)) + j + b''.join(data)); print(f, os.path.getsize(f) // 1000, 'kB,', round(sum(e['n'] for e in head.values()) / FPS), 's')
