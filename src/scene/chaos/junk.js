// What the crew leaves standing about while they try to hold it all together: cones, a sign, mop and bucket, a ladder, cables; and what comes down by itself: a curtain, a lamp. Every builder stands its thing on y 0; metres.
import * as T from '../vendor/three.js';
import { lathe, smooth, tube, pipe, box, ball, V } from './kit.js';

const PI = Math.PI, ALU = '#aeb4bd', COAL = '#23252c';
const dice = (q) => () => (q = (q * 16807) % 2147483647) / 2147483647;
/** a flat shape with some thickness, outline [[x, y], …] */
const slab = (pts, d) => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 12 }); g.translate(0, 0, -d / 2); return g; };

export function cone(b, k = 1) {
  b.push([0, 0, 0], 0, k); b.solid(box(0.40, 0.035, 0.40, 0.012, 2), '#1b1c20', 'rubber', [0, 0.0175, 0]);
  b.solid(lathe(smooth([[0.165, 0.035], [0.150, 0.050], [0.036, 0.660], [0.030, 0.672], [0.022, 0.672], [0.018, 0.640]], 0.008), 30), ['#d83c08', '#ff5a14'], 'plastic', null, 0, 1, 0.12);
  for (const [y0, y1] of [[0.235, 0.345], [0.445, 0.525]]) { const r = (y) => 0.1535 - (y - 0.050) * 0.1869; b.solid(lathe([[r(y0), y0], [r(y1), y1]], 30), '#f4f1e8', 'plastic'); } return b.pop();
}
/** the yellow one with somebody slipping on it */
export function wetfloor(b) {
  const Y = ['#d99a08', '#ffc81e'], K = '#17171a', H = 0.72, lean = 0.20;
  for (const s of [1, -1]) {
    b.push([0, 0, s * 0.145], [-s * lean, s > 0 ? 0 : PI, 0]); b.solid(slab([[-0.185, 0], [-0.125, 0], [-0.115, 0.05], [0.115, 0.05], [0.125, 0], [0.185, 0], [0.150, H - 0.03], [0.120, H], [-0.120, H], [-0.150, H - 0.03]], 0.016), Y, 'plastic', null, 0, 1, 0.1);
    b.push([0, 0.36, 0.0095]); const P = (pts) => b.solid(slab(pts, 0.004), K, 'plastic');
    P([[-0.128, -0.10], [0.128, -0.10], [0.0, 0.135]]); b.solid(slab([[-0.098, -0.084], [0.098, -0.084], [0.0, 0.098]], 0.005), Y[1], 'plastic', [0, 0, 0.0008]);
    const limb = (pts, r) => b.solid(tube(pts.map(([x, y]) => [x, y, 0.004]), r, 8, 6).scale(1, 1, 0.35), K, 'plastic'); b.solid(new T.CylinderGeometry(0.0125, 0.0125, 0.005, 14).rotateX(PI / 2), K, 'plastic', [0.030, 0.042, 0.002]); limb([[0.020, 0.026], [0.004, 0.000], [-0.006, -0.026]], 0.009); limb([[-0.006, -0.026], [-0.040, -0.022], [-0.060, 0.004]], 0.0075); limb([[-0.006, -0.026], [-0.026, -0.050], [-0.056, -0.058]], 0.0075); limb([[0.016, 0.020], [-0.014, 0.030], [-0.030, 0.046]], 0.0055); limb([[0.018, 0.018], [0.040, 0.002], [0.056, 0.012]], 0.0055); limb([[-0.03, -0.072], [0.055, -0.072]], 0.0045);
    b.pop(); b.solid(box(0.21, 0.07, 0.004, 0.001), K, 'plastic', [0, 0.585, 0.0095]); for (let i = 0; i < 4; i++) b.solid(slab([[-0.018, -0.024], [0.004, -0.024], [0.022, 0.024], [0, 0.024]], 0.005), Y[1], 'plastic', [-0.075 + i * 0.048, 0.585, 0.0100]);
    b.pop();
  }
  return b.solid(box(0.24, 0.022, 0.03, 0.008), '#b87c04', 'plastic', [0, H - 0.022, 0]);
}
/** a mop: its end at 0, 0, 0, hair at the top. From a distance somebody with a very good hairdresser */
export function mop(b, L = 1.42) {
  b.solid(tube([[0, 0, 0], [0, L * 0.5, 0], [0, L, 0]], 0.0135, 6, 10), ['#8a5a30', '#c08a52'], 'walnut'); b.solid(lathe(smooth([[0.0005, 0], [0.026, 0], [0.034, 0.03], [0.062, 0.05], [0.066, 0.075], [0.03, 0.10], [0.0005, 0.105]], 0.008), 20), '#3a5fae', 'plastic', [0, L - 0.05, 0]);
  const rnd = dice(41); for (let i = 0; i < 62; i++) { const a = i * 2.39996, k = Math.sqrt((i + 0.5) / 62), r = 0.10 + 0.075 * k + rnd() * 0.02, len = 0.30 + 0.10 * rnd(), s = Math.sin(a), c = Math.cos(a), up = 0.075 * (1 - k * k) + 0.02, w = 0.03 * (rnd() - 0.5); b.solid(tube([[0.02 * s, L + 0.02, 0.02 * c], [r * 0.55 * s, L + 0.055 + up, r * 0.55 * c], [r * s, L + 0.02 + up * 0.4, r * c], [(r + 0.018) * s + w * c, L - len * 0.5, (r + 0.018) * c - w * s], [(r + 0.004 + 0.02 * rnd()) * s + w * 2 * c, L - len, (r + 0.004) * c - w * 2 * s]], 0.0115 + 0.003 * rnd(), 9, 5), [i % 3 ? '#a89a7c' : '#8f8268', i % 3 ? '#efe6cf' : '#dccfae'], 'cloth'); } return b;
}
export function bucket(b, c = '#c9281e') {
  b.solid(lathe(smooth([[0.0005, 0.012], [0.125, 0.012], [0.130, 0], [0.138, 0.004], [0.178, 0.285], [0.190, 0.290], [0.190, 0.305], [0.172, 0.302], [0.130, 0.03], [0.0005, 0.026]], 0.006), 34), [c, c], 'plastic', null, 0, 1, 0.08); b.solid(lathe([[0.0005, 0.215], [0.160, 0.215]], 26), '#7c8890', 'drink');
  return b.solid(tube([[-0.186, 0.285, 0], [-0.17, 0.22, 0.13], [0, 0.17, 0.215], [0.17, 0.22, 0.13], [0.186, 0.285, 0]], 0.0055, 22, 7), ALU, 'steel');
}
/** stands open, steps towards +z */
export function ladder(b, H = 1.95) {
  const n = 6, W0 = 0.27, W1 = 0.19, run = 0.36, at = (k) => [W0 + (W1 - W0) * k, H * k, run * (1 - k)];
  for (const s of [-1, 1]) {
    for (const [a, e, w] of [[V(s * W0, 0, run), V(s * W1, H, 0.03), 0.05], [V(s * W0, 0, -run * 0.9), V(s * W1, H - 0.03, -0.03), 0.038]]) { const d = e.clone().sub(a), l = d.length(), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())), m = a.clone().add(e).multiplyScalar(0.5); b.push([m.x, m.y, m.z], [q.x, q.y, q.z]); b.solid(box(0.024, l, w, 0.005), ALU, 'tin'); b.solid(box(0.030, 0.05, w + 0.008, 0.006), COAL, 'rubber', [0, -l / 2 + 0.02, 0]); b.pop(); }
    b.solid(tube([[s * 0.235, 0.62, run * 0.70], [s * 0.238, 0.60, -run * 0.62]], 0.006, 3, 6), COAL, 'steel');
  }
  for (let i = 1; i <= n; i++) { const [w, y, z] = at(i / (n + 0.8)); b.solid(box(w * 2 - 0.012, 0.024, 0.085, 0.005), ALU, 'tin', [0, y, z]); } b.solid(box(0.42, 0.03, 0.18, 0.010), '#d8401a', 'plastic', [0, H + 0.005, 0]);
  return b;
}
export function reel(b) { for (const s of [-1, 1]) { b.solid(lathe(smooth([[0.03, -0.007], [0.19, -0.007], [0.19, 0.007], [0.03, 0.007]], 0.005), 34).rotateZ(PI / 2), '#e8641a', 'plastic', [s * 0.095, 0.215, 0]); b.solid(pipe([[s * 0.13, 0, -0.17], [s * 0.13, 0.42, 0], [s * 0.13, 0, 0.17]], 0.011, 0.06, 8), COAL, 'steel'); } for (let i = 0; i < 9; i++) b.solid(new T.TorusGeometry(0.115 + (i % 2) * 0.014, 0.0105, 7, 30).rotateY(PI / 2), '#f07818', 'rubber', [-0.080 + i * 0.020, 0.215, 0]); return b.solid(pipe([[-0.13, 0.41, 0], [0.13, 0.41, 0]], 0.014, 0.01, 8), COAL, 'rubber'); }
export const cable = (b, pts, c = '#f07818', r = 0.013) => b.solid(tube(pts, r, Math.max(24, pts.length * 9), 6), c, 'rubber');
/** a strip of silver tape across something flat */
export const tape = (b, pos, turn, l = 0.34) => b.solid(box(l, 0.006, 0.075, 0.002), '#9ba1ab', 'tin', pos, turn);

/** A heavy curtain that should hang along a rail. from, to: the ends of the rail now; its hooks have slid towards the lower end. down: length of the cloth, floor: where it lies */
export function curtain(b, from, to, down, floor, { folds = 13, c = ['#2a0409', '#8a1420'], n = 150, m = 16, slide = 1.5, seed = 5 } = {}) {
  const A = V(...from), B = V(...to), rnd = dice(seed), pos = [], col = [], idx = [], P = V(), K = new T.Color(), lo = new T.Color(c[0]), hi = new T.Color(c[1]), gold = new T.Color('#d9a441'), wob = Array.from({ length: folds + 2 }, () => rnd());
  const at = (u, v) => { // hooks: closer together at the lower end
    const e = 1 - Math.pow(1 - u, slide), x = P.copy(A).lerp(B, e), f = u * folds, i = Math.floor(f), w = Math.sin(f * 2 * PI), deep = 0.085 + 0.05 * wob[i] + 0.05 * v, sag = (1 - Math.cos(f * 2 * PI)) * 0.012 * (1 - v), len = down * (1 + 0.03 * Math.sin(u * 9)); let y = x.y - sag - len * v, z = x.z + w * deep; const q = x.x + Math.cos(f * 2 * PI) * 0.03 * v + 0.05 * v * v * Math.sin(u * 7);
    if (y < floor + 0.02) { const over = floor + 0.02 - y; z += Math.min(0.7, over) * 0.85; y = floor + 0.03 + 0.055 * (0.5 + 0.5 * Math.sin(f * 2 * PI + over * 9)); } return [q, y, z, w];
  };
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const [x, y, z, w] = at(i / n, j / m); pos.push(x, y, z); K.copy(lo).lerp(hi, Math.pow(0.5 + 0.5 * w, 1.5)); if (j >= m - 1) K.lerp(gold, 0.85 * (0.45 + 0.55 * (0.5 + 0.5 * w))); col.push(K.clone()); if (i < n && j < m) { const a = j * (n + 1) + i, d = a + n + 1; idx.push(a, d, a + 1, a + 1, d, d + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); b.solid(g, '#ffffff', 'cloth'); let k = 0; b.paint(() => col[k++]);
  const d = B.clone().sub(A), l = d.length(); b.push([(A.x + B.x) / 2, (A.y + B.y) / 2 + 0.035, (A.z + B.z) / 2], [0, 0, Math.atan2(d.y, d.x)]); b.solid(new T.CylinderGeometry(0.030, 0.030, l + 0.3, 16).rotateZ(PI / 2), '#c9964e', 'brass'); for (const s of [-1, 1]) b.solid(ball(0.062, 18), '#c9964e', 'brass', [s * (l / 2 + 0.17), 0, 0]); b.pop();
  for (let i = 0; i <= folds; i++) { const e = 1 - Math.pow(1 - i / folds, slide); P.copy(A).lerp(B, e); b.solid(new T.TorusGeometry(0.046, 0.007, 6, 18), '#c9964e', 'brass', [P.x, P.y + 0.022, P.z], [0, PI / 2 - 0.3, 0]); } return b;
}
/** a studio lamp on what is left of its cable: hangs from 0, 0, 0 downwards, looks towards +z and down */
export function lamp(b, drop = 1.2) {
  b.solid(tube([[0, 0.02, 0], [0.012, -drop * 0.5, 0], [0, -drop, 0]], 0.012, 10, 6), '#101114', 'rubber'); b.push([0, -drop, 0], [0.72, 0, 0.30]); b.solid(pipe([[-0.17, -0.20, 0], [-0.17, 0, 0], [0.17, 0, 0], [0.17, -0.20, 0]], 0.012, 0.03, 8), COAL, 'steel');
  b.solid(lathe(smooth([[0.0005, -0.24], [0.09, -0.24], [0.13, -0.17], [0.135, 0.12], [0.150, 0.13], [0.150, 0.17], [0.128, 0.165], [0.12, 0.10]], 0.012), 30).rotateX(PI / 2), [COAL, '#3a3e48'], 'plastic', [0, -0.21, 0]); b.solid(lathe([[0.0005, 0.12], [0.09, 0.112], [0.126, 0.10]], 26).rotateX(PI / 2), '#fff2d8', 'glow', [0, -0.21, 0]); for (const [x, y, w, h, t] of [[0, 0.165, 0.24, 0.16, [-0.9, 0, 0]], [0, -0.165, 0.24, 0.16, [0.9, 0, 0]]]) b.solid(box(w, h, 0.006, 0.002), COAL, 'plastic', [x, y - 0.21, 0.20], t); return b.pop();
}
/** an office chair that has seen a lot of offices: seat at 0.48, whoever sits looks towards +z. The back is held together with tape */
export function chair(b, c = ['#3d1622', '#7a2c3c']) {
  for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5 + 0.3, s = Math.sin(a), k = Math.cos(a); b.solid(tube([[0, 0.125, 0], [0.16 * s, 0.112, 0.16 * k], [0.30 * s, 0.078, 0.30 * k]], 0.019, 8, 8), COAL, 'plastic'); for (const e of [-0.019, 0.019]) b.solid(lathe(smooth([[0.0005, -0.009], [0.030, -0.009], [0.030, 0.009], [0.0005, 0.009]], 0.005), 18).rotateZ(PI / 2), '#101115', 'rubber', [0.30 * s + e * k, 0.030, 0.30 * k - e * s], a); }
  b.solid(lathe(smooth([[0.0005, 0.085], [0.052, 0.085], [0.046, 0.15], [0.034, 0.16], [0.034, 0.27], [0.022, 0.275], [0.022, 0.41], [0.0005, 0.41]], 0.005), 22), [COAL, '#8d929b'], 'steel'); b.solid(box(0.17, 0.045, 0.24, 0.012), COAL, 'plastic', [0, 0.405, -0.02]); b.solid(tube([[0.08, 0.40, 0.02], [0.20, 0.395, 0.03], [0.27, 0.385, 0.03]], 0.007, 8, 8), ALU, 'steel');
  b.solid(box(0.49, 0.085, 0.47, 0.038, 4), c, 'cloth', [0, 0.443, 0.01]); b.solid(tube([[0, 0.40, -0.10], [0, 0.415, -0.26], [0, 0.50, -0.325], [0, 0.72, -0.325], [0, 0.86, -0.305]], 0.017, 22, 10), COAL, 'plastic');
  b.solid(box(0.45, 0.42, 0.075, 0.036, 4), c, 'cloth', [0, 0.865, -0.262], [-0.09, 0, 0]); for (const [x, y, r] of [[-0.10, 0.90, 0.5], [-0.09, 0.90, -0.6]]) b.solid(box(0.24, 0.052, 0.004, 0.0015), '#9ba1ab', 'tin', [x, y, -0.3035], [-0.09, 0, r]); return b;
}
/** one of his cue cards: its middle at 0, 0, 0, the words towards +z */
export function slip(b) { b.solid(box(0.20, 0.135, 0.0035, 0.0015), '#e8b84a', 'card'); b.solid(box(0.185, 0.12, 0.001, 0.0004), '#f6efdc', 'paper', [0, 0, 0.0022]); for (let i = 0; i < 4; i++) b.solid(box([0.15, 0.13, 0.155, 0.07][i], 0.008, 0.0006, 0.0002), '#2a3350', 'paper', [[0, -0.01, 0.0025, -0.04][i], 0.036 - i * 0.024, 0.003]); return b; }
/** a wristwatch, a large one: the arm goes through it along y, the dial looks towards +z */
export function watch(b) { b.solid(lathe(smooth([[0.030, -0.011], [0.035, -0.011], [0.035, 0.011], [0.030, 0.011]], 0.003), 26), '#17181d', 'rubber'); b.solid(lathe(smooth([[0.0005, 0], [0.027, 0], [0.027, 0.008], [0.024, 0.011], [0.0005, 0.011]], 0.002), 28).rotateX(PI / 2), '#d9b45a', 'brass', [0, 0, 0.032]); b.solid(lathe([[0.0005, 0], [0.0225, 0]], 28).rotateX(PI / 2), '#f7f4ea', 'paper', [0, 0, 0.0436]); b.solid(box(0.0032, 0.014, 0.0008, 0.0003), '#16171c', 'paper', [0, 0.006, 0.0442]); return b.solid(box(0.0026, 0.018, 0.0008, 0.0003), '#16171c', 'paper', [0.007, 0.003, 0.0442], [0, 0, -1.1]); }
