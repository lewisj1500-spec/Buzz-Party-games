// Living faces. The head has a real mouth hole and eye sockets; over them lie soft patches (lips, teeth, tongue, eyelids, lashes, brows) whose shape is
// worked out again whenever the expression moves, so any mood blends into any other, left and right differ, cheeks bunch up and the jaw drops.
import * as T from '../vendor/three.js';
import { LOW, LAYER } from './people-skin.js';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }, V3 = T.Vector3, TWO = Math.PI * 2;

// One line per mood, their left first where two sides differ. lid 0 wide open … 1 shut, low = lower lid pushed up, slant + = angry, brow = height, arch, eye = looks at,
// p pupil; mouth: w width, o open, up = how much of that lifts the upper lip, c corners, pk pout, sx sideways, jaw, te upper teeth, tl lower teeth, tn tongue; ch cheeks
const M = (o) => Object.assign({ lid: [0.4, 0.46], low: [0.16, 0.14], slant: [0, 0], brow: [0.004, 0.012], bt: [-0.06, -0.08], arch: [0, 0], eye: [0, 0], p: 0.5, w: 1, o: 0, up: 0.3, c: [0.62, 0.4], pk: 0, sx: 0, jaw: 0, te: 0.3, tl: 0, tn: 0.4, ch: [0.4, 0.25] }, o);
export const MOODS = {
  idle: M({}),
  happy: M({ lid: [0.18, 0.26], low: [0.38, 0.46], brow: [0.034, 0.024], bt: [-0.06, -0.1], arch: [0.012, 0.006], eye: [0, 0.03], p: 0.56, w: 1.2, o: 0.98, up: 0.22, c: [0.86, 0.72], jaw: 0.62, te: 0.34, ch: [1, 0.9] }),
  sad: M({ lid: [0.42, 0.47], low: [0.16, 0.1], slant: [-0.3, -0.34], brow: [0.018, 0.008], bt: [-0.48, -0.42], eye: [0.05, -0.3], p: 0.6, w: 0.8, o: 0.06, up: 0.4, c: [-0.42, -0.6], pk: 0.35, ch: [0, 0], tn: 0 }),
  shock: M({ lid: [-0.2, -0.14], low: [-0.2, -0.2], brow: [0.062, 0.052], bt: [-0.16, -0.12], arch: [0.012, 0.012], p: 0.3, w: 0.72, o: 1.3, up: 0.34, c: [-0.12, -0.04], pk: 0.3, jaw: 1, te: 0.2, tn: 0.5, ch: [0, 0] }),
  think: M({ lid: [0.2, 0.46], low: [0.08, 0.34], slant: [0, 0.12], brow: [0.05, -0.016], bt: [-0.14, 0.2], arch: [0.012, 0], eye: [0.5, 0.42], p: 0.48, w: 0.72, c: [0.34, -0.12], sx: 0.3, pk: 0.4, ch: [0.5, 0] }),
  sleep: M({ lid: [1, 1], low: [0.05, 0.05], brow: [-0.004, 0.002], bt: [-0.14, -0.14], w: 0.62, o: 0.32, up: 0.35, c: [0, 0.05], pk: 0.45, jaw: 0.2, te: 0, ch: [0.1, 0.1] }),
  angry: M({ lid: [0.36, 0.3], low: [0.34, 0.3], slant: [0.5, 0.46], brow: [-0.024, -0.02], bt: [0.5, 0.44], eye: [0, -0.04], p: 0.36, w: 1.08, o: 0.62, up: 0.46, c: [-0.34, -0.2], jaw: 0.1, te: 0.34, tl: 0.34, tn: 0, ch: [0.45, 0.6] }),
  dizzy: M({ lid: [0.05, 0.42], low: [0, 0.3], brow: [0.034, -0.004], bt: [-0.26, 0.12], p: 0.3, w: 0.95, o: 0.5, up: 0.2, c: [0.3, -0.36], sx: -0.12, jaw: 0.35, te: 0.2, tn: 1.6, ch: [0.3, 0], spin: 1 }),
  smug: M({ lid: [0.5, 0.6], low: [0.3, 0.38], brow: [0.044, -0.006], bt: [-0.08, 0.1], arch: [0.014, 0], eye: [0.34, 0.02], p: 0.52, w: 0.92, o: 0.05, up: 0.5, c: [1, 0.05], sx: 0.14, te: 0.25, ch: [0.95, 0.05] }),
};
MOODS.out = MOODS.dizzy;
// little changes of heart while nothing happens
const WHIMS = [{}, {}, { c: [0.95, 0.4], ch: [0.75, 0.25], low: [0.26, 0.14] }, { brow: [0.034, 0.006], bt: [-0.1, 0.02] }, { eye: [0.4, 0.05], brow: [0.01, 0.02] }, { eye: [-0.42, 0.02], c: [0.3, 0.7], ch: [0.1, 0.45] }, { lid: [0.46, 0.5], c: [0.7, 0.6], ch: [0.45, 0.4] }, { eye: [0.15, 0.3], pk: 0.3, w: 0.8, sx: 0.12 }];

/** put a living face on a kit's head. g = the head field without nose, o = {skin, eye, brow, mouth, gap}; pending = the head sculpture still waiting for its holes */
export function makeFace(k, g, o, pending) {
  const E = Object.assign({ x: 0.104, y: 0.3, r: [0.096, 0.116, 0.066], sink: 0.038, iris: '#5a3517', isz: 0.66 }, o.eye), B = Object.assign({ y: 0.15, w: 0.075, t: 0.02, arch: 0.022, color: '#3a2114', lift: 0.012 }, o.brow), m0 = Object.assign({ y: 0.085, w: 0.1, r: 0.0125, lift: 0 }, o.mouth), my = m0.y, w = m0.w;
  const skin = new T.Color(o.skin), H0 = k.pt('head', [0, 0, 0]), hx = H0.x, hy = H0.y, hz = H0.z, on = m0.on || g, lipC = new T.Color(m0.lip || '#' + skin.clone().lerp(new T.Color('#8a1f2c'), 0.42).getHexString()), lidC = new T.Color(E.lid || '#' + skin.clone().multiplyScalar(0.84).getHexString()), line = new T.Color(E.line || '#1d1018'), tone = k.tone || ((x, y, z, C) => C.copy(skin));
  // ---- the lie of the land: depth of the face at x, y, smoothed
  const map = (fld) => { const st = 0.017, x0 = -0.221, y0 = my - 0.19, nx = 27, ny = Math.ceil((0.62 - y0) / st) + 2, D = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const z = k.front(fld, 'head', x0 + i * st, y0 + j * st); D[j * nx + i] = z === 0 ? -0.02 : z; } const wt = (f) => [(1 - f) * (1 - f) * (1 - f) / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (-3 * f * f * f + 3 * f * f + 3 * f + 1) / 6, f * f * f / 6]; return (x, y) => { const X = cl((x - x0) / st, 1, nx - 2.01), Y = cl((y - y0) / st, 1, ny - 2.01), i = Math.floor(X), j = Math.floor(Y), a = wt(X - i), b = wt(Y - j); let z = 0; for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) z += D[(j - 1 + q) * nx + cl(i - 1 + p, 0, nx - 1)] * a[p] * b[q]; return z; }; };
  const zm = map(on), zf = on === g ? zm : map(g);
  // ---- skin that moves: jaw, cheeks
  const R = 0.058, ck = [1, -1].map((s) => { const x = s * (w * 1.05 + 0.028), y = my + 0.088; return [x, y, zf(x, y)]; }), S = { jaw: 0, ch: [0, 0] };
  const jw = (x, y, z) => sm(my + 0.012, my - 0.085, y) * sm(-0.02, 0.09, z) * (1 - 0.5 * sm(0.09, 0.2, Math.abs(x)));
  const cw = (i, x, y, z) => { const c = ck[i], d = ((x - c[0]) * (x - c[0]) + (y - c[1]) * (y - c[1]) * 1.3 + (z - c[2]) * (z - c[2])) / (R * R); return d > 6 ? 0 : Math.exp(-d); };
  const JD = 0.4 * w, CH = 0.03;
  const move = (p, a, b, c) => { const A = S.ch[0] * CH * b, C = S.ch[1] * CH * c, J = S.jaw * JD * a; p[0] += (A - C) * 0.35; p[1] += (A + C) * 0.62 - J; p[2] += (A + C) * 0.72 - J * 0.22; };
  // everything the mouth opens in is tagged: usually the head, for some a beard or a tin box (sculpted with k.opens)
  const t0 = k.opening ? k.opening[0] : k.tagN, headTag = t0;
  if (pending) k.sculpt(pending.s, Object.assign({}, pending.o, { tint: (p, C) => tone(p.x - hx, p.y - hy, p.z - hz, C) }, on === g ? k.opens(my, w) : { opens: true }));
  k.tagging = true; const headEnd = k.tagN, P = [], c0 = new T.Color(), p3 = new V3(), n3 = new V3(0, 0, 1);
  /** a grid of points that follows the expression: fn(i, j, out) in head coordinates, look(i, j) → colour, opt per row */
  const patch = (nu, nv, closed, fn, look, opt, flip) => { const q = { nu, nv, closed, fn, flip, t0: k.tagN, X: new Float32Array(nu * nv * 3) }, v0 = k.pos.length / 3; P.push(q); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { p3.set(hx, hy, hz); const c = look(i, j); k._vert(p3, n3, typeof opt === 'function' ? opt(i, j) : opt, c, c); } for (let j = 0; j + 1 < nv; j++) for (let i = 0; i < (closed ? nu : nu - 1); i++) { const a = v0 + j * nu + i, b = v0 + j * nu + (i + 1) % nu, c = a + nu, d = b + nu; if (flip) k.idx.push(a, b, d, a, d, c); else k.idx.push(a, d, b, a, c, d); } return q; };
  // ---- mouth
  const st = { w: 1, o: 0, up: 0.3, c: [0.3, 0.16], pk: 0, sx: 0, jaw: 0, te: 0.3, tl: 0, tn: 0.4 }, NU = LOW ? 20 : 36, lu = m0.r * (m0.full || 0.85) * 1.12, ll = m0.r * (m0.full || 0.85) * 1.45;
  const mid = (s) => lerp(st.c[1], st.c[0], (s + 1) / 2) * w * Math.pow(Math.abs(s), 1.7) * 0.62, wd = () => st.w * w * (1 - 0.32 * st.pk), upper = (s) => my + mid(s) + st.o * st.up * w * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.6)), 0.7), lower = (s) => my + mid(s) - st.o * (1 - st.up) * w * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.4)), 0.62) - 0.0006;
  const zAt = (x, y) => zm(x, y + S.jaw * JD * 0.8 * sm(my + 0.01, my - 0.09, y)) + 0.72 * CH * (S.ch[0] * cw(0, x, y - 0.012, ck[0][2]) + S.ch[1] * cw(1, x, y - 0.012, ck[1][2])) + st.pk * 0.022 * Math.exp(-(x * x + (y - my) * (y - my)) / (w * w * 0.5)) + m0.lift, q3 = [0, 0, 0], nu3 = new Float32Array(3);
  const edge = (i) => { const a = i / NU * TWO, c = Math.cos(a), s = Math.sin(a); return [a, c, s]; };
  // rings from the skin inwards: [how far out from the lip line in lip thicknesses, height]
  const RING = LOW ? [[1.12, -0.5], [0.85, 0.6], [0.42, 1], [0, 0.55], [-0.12, -1.6], [0.1, -4]] : [[1.16, -0.7], [1.02, 0.12], [0.84, 0.72], [0.48, 1.05], [0.14, 0.8], [-0.05, 0.1], [-0.1, -1.5], [0.2, -4]], NR = RING.length;
  const lips = (i, j, out) => {
    const [, c, s] = edge(i), r = RING[j], up = s >= 0, x = c, W = wd(), y = up ? upper(x) : lower(x), th = (up ? lu * (1 - 0.25 * Math.exp(-x * x / 0.02) + 0.1 * Math.exp(-Math.pow(Math.abs(x) - 0.28, 2) / 0.02)) : ll) * (1 - 0.62 * x * x) * (1 - 0.22 * Math.min(1, st.o)) * (1 + 0.55 * st.pk), as = Math.pow(Math.abs(s), 0.6);
    const X = st.sx * w * 0.5 + x * W + c * Math.abs(c) * r[0] * lu * 0.9, Yy = y + (up ? 1 : -1) * as * th * r[0], lift = r[1] * (r[1] > 0 ? th * 0.62 * (0.35 + 0.65 * as) : 0.011);
    out[0] = X; out[1] = Yy; out[2] = zAt(X, Yy) + lift + 0.002;
  };
  const SKN = { to: 'head', surf: [0.56, 0, -1], tex: LAYER.skin, ts: 5, tb: 0.3 }, LIP = { to: 'head', surf: [0.3, 0, -1] }, IN = { to: 'head', surf: [0.95, 0, 0], ao: false, mode: 0.25, pat: () => 1 }, ringIn = LOW ? 4 : 6, deep = new T.Color('#4a0c18');
  const lipLook = (i, j) => { const [, c, s] = edge(i); if (j >= ringIn) return c0.copy(deep); return c0.copy(lipC).multiplyScalar(s > 0 ? 0.86 : 1.04); };
  patch(NU, NR, true, lips, lipLook, (i, j) => (j >= ringIn ? IN : LIP), true);
  const TEE = { to: 'head', surf: [0.16, 0, 0.12], ao: false }, white = new T.Color('#fffaf0'), n7 = 7, NT = LOW ? 9 : n7 * 3 + 1, gapAt = (i) => o.gap && Math.abs(i - (NT - 1) * 0.5) < (LOW ? 0.6 : 1.6);
  const teeth = (low) => (i, j, out) => {
    const s = (i / (NT - 1) * 2 - 1) * 0.9, W = wd(), u = upper(s), l = lower(s), op = Math.max(0, u - l), ht = low ? Math.min(st.tl * w, op * 0.52) : Math.min(st.te * w * 1.05, op * (st.tl > 0.05 ? 0.52 : 0.72)) * (gapAt(i) ? 0.12 : 1), edgeT = !LOW && i % 3 === 0 ? 1 : 0, h = Math.max(0, ht * (1 - 0.3 * s * s) - edgeT * 0.001), x = st.sx * w * 0.5 + s * W * 0.95, z = zAt(x, (u + l) / 2) - 0.012 - 0.02 * s * s - edgeT * 0.0018 - (ht < 0.004 ? 0.07 : 0);
    out[0] = x; if (low) { const b = l - (ht < 0.004 ? 0.03 : 0.004); out[1] = j === 0 ? b : j === 1 ? b + (h + 0.004) * 0.8 : b + h + 0.004; } else { const b = u + 0.006; out[1] = j === 0 ? b : j === 1 ? b - (h + 0.006) * 0.82 : b - h - 0.006; } out[2] = j === 2 ? z - 0.011 : z + (j === 1 ? 0.002 : 0);
  };
  const teethLook = (k2) => (i, j) => c0.copy(white).multiplyScalar(k2 * (!LOW && i % 3 === 0 ? 0.84 : 1) * (j === 2 ? 0.75 : j === 0 ? 0.88 : 1));
  patch(NT, 3, false, teeth(false), teethLook(1), TEE, false); patch(NT, 3, false, teeth(true), teethLook(0.9), TEE, true);
  const NQ = LOW ? 5 : 9, NV = LOW ? 4 : 6, pink = new T.Color('#e8566c'), TNG = { to: 'head', surf: [0.24, 0, -1], ao: false };
  patch(NQ, NV, false, (i, j, out) => { const u = i / (NQ - 1) * 2 - 1, v = j / (NV - 1), lo = lower(0), op = Math.max(0, upper(0) - lo), out2 = Math.max(0, st.tn - 1), W = wd() * (0.62 - 0.1 * v * v), h = Math.min(op * 0.46, 0.05 + 0.02 * st.tn) * Math.min(1, st.tn * 2), arc = Math.sqrt(Math.max(0, 1 - u * u * 0.96)); const zz = zAt(0, lo) - 0.075 + v * (0.062 + out2 * 0.09); out[0] = st.sx * w * 0.5 + u * W * Math.sqrt(1 - 0.86 * Math.pow(v, 4)); out[1] = lo - 0.012 + h * arc * (1.1 - 0.75 * v * v * v) - 0.005 * (1 - v) * Math.exp(-u * u * 14) * (h > 0.01 ? 1 : 0) - out2 * 0.05 * v * v - (op < 0.02 ? 0.03 : 0); out[2] = zz - (op < 0.02 ? 0.03 : 0); }, (i, j) => c0.copy(pink).multiplyScalar(0.45 + 0.6 * j / (NV - 1)), TNG, false);
  // ---- eyes
  const F = { o: E, look: [], glints: [] }, eyes = [], NL = LOW ? 9 : 17, QE = new T.Quaternion();
  [1, -1].forEach((s, e) => {
    const z = k.front(g, 'head', s * E.x, E.y) - E.sink, n = 'eye' + e, rot = [-0.03, s * 0.2, 0]; k.bone(n, 'head', [s * E.x, E.y, z], { rot, scale: E.r }); F.look.push(k.bone('pupil' + e, n, [0, 0, 0]));
    const m = new T.Matrix4().compose(new V3(s * E.x, E.y, z), QE.setFromEuler(new T.Euler(...rot)), new V3(E.r[0], E.r[1], E.r[2])), el = m.elements, put = (x, y, q, out) => { out[0] = el[0] * x + el[4] * y + el[8] * q + el[12]; out[1] = el[1] * x + el[5] * y + el[9] * q + el[13]; out[2] = el[2] * x + el[6] * y + el[10] * q + el[14]; };
    // the ball: iris and pupil are painted by the material
    const N = LOW ? 14 : 24, rg = LOW ? [0, 0.35, 0.8, 1.35, 1.8] : [0, 0.2, 0.42, 0.66, 0.95, 1.3, 1.65, 1.95], v0 = k.pos.length / 3, irC = new T.Color(E.iris), wh = new T.Color('#fdfaff'), tag = k.tagN; rg.forEach((th, j) => { for (let i = 0; i < (j ? N : 1); i++) { const a = i / N * TWO, x = Math.sin(th) * Math.cos(a), y = Math.sin(th) * Math.sin(a), q = Math.cos(th); p3.set(x, y, q).applyMatrix4(k.list[k.b['pupil' + e]].matrixWorld); n3.set(x / E.r[0], y / E.r[1], q / E.r[2]).applyQuaternion(QE).normalize(); k._vert(p3, n3, { to: 'pupil' + e, surf: [0.13, 0, 0], ao: false, mode: 2, uv: [Math.cos(a) * th / E.isz, Math.sin(a) * th / E.isz], tb: 0, fold: 0.5 }, irC, wh); } });
    for (let i = 0; i < N; i++) { k.idx.push(v0, v0 + 1 + i, v0 + 1 + (i + 1) % N); for (let j = 0; j + 2 < rg.length; j++) { const a = v0 + 1 + j * N + i, b = v0 + 1 + j * N + (i + 1) % N; k.idx.push(a, a + N, b + N, a, b + N, b); } }
    const y = { lid: 0.1, low: 0.1, slant: 0, tag, n: 1 + (rg.length - 1) * N }; eyes.push(y); F.lidTop = 0.86;
    const shape = (t) => Math.pow(Math.max(0, Math.cos(t * 1.13)), 0.5), th = (i) => (i / (NL - 1) * 2 - 1) * 1.38;
    const top = (t) => { const o2 = shape(t), U = lerp(1.02, -0.42, y.lid) - 0.36 * sm(0.62, 1, y.lid) - y.slant * 0.55 * -Math.sin(t) * s * (1 - 0.6 * Math.max(0, y.lid)); return lerp(-0.12, U, o2); }, bot = (t) => lerp(-0.14, lerp(-0.76, -0.34, y.low), shape(t));
    // rows across a lid: [angle past the edge, height over the ball]
    const RU = LOW ? [[0.03, 1.0], [0, 1.09], [0.1, 1.13], [0.45, 1.14], [0.85, 1.12], [1.3, 1.07]] : [[0.05, 0.99], [0, 1.045], [0.02, 1.1], [0.075, 1.125], [0.16, 1.13], [0.36, 1.13], [0.66, 1.11], [1.05, 1.1], [1.5, 1.03]], RL = LOW ? [[0.03, 1.0], [0.0, 1.07], [0.14, 1.09], [0.7, 1.0]] : [[0.04, 0.99], [0, 1.03], [0.04, 1.062], [0.13, 1.066], [0.36, 1.04], [0.8, 0.95]], liner = LOW ? 2 : 4;
    const lid = (Rr, f, d) => (i, j, out) => { const t = th(i), r = Rr[j], e0 = f(t), last = Rr[Rr.length - 1][0], a = e0 + d * r[0] * (d > 0 && r[0] > 0.2 ? Math.max(1, (1.75 - e0) / last) : 1); put(Math.sin(t) * r[1], Math.cos(t) * Math.sin(a) * r[1], Math.cos(t) * Math.cos(a) * r[1], out); }, LS = { to: 'head', surf: E.lid ? [0.4, 0.05, 0] : [0.5, 0, -1], ao: false }, LN = { to: 'head', surf: [0.35, 0, 0], ao: false };
    patch(NL, RU.length, false, lid(RU, top, 1), (i, j) => (j < liner ? c0.copy(line) : c0.copy(lidC).multiplyScalar(lerp(1.06, 0.72, sm(liner, RU.length - 1, j)))), (i, j) => (j < liner ? LN : LS), true);
    patch(NL, RL.length, false, lid(RL, bot, -1), (i, j) => (j < 2 ? c0.copy(skin).lerp(new T.Color('#c0405a'), 0.35) : tone(s * E.x, E.y - 0.1, 0.2, c0).multiplyScalar(j < 4 ? 1 : 0.86)), SKN, false);
    if (E.lash) (LOW ? [0.6, 0.92, 1.2] : [0.35, 0.62, 0.86, 1.06, 1.22]).forEach((t0, q) => { const t = s * t0, n2 = LOW ? 3 : 4; patch(3, n2, true, (i, j, out) => { const v = j / (n2 - 1), a = top(t) + 0.03, wv = (1 - v) * 0.075, len = (0.34 + 0.07 * q) * v, dt = i === 0 ? -wv : i === 1 ? wv : 0, up = i === 2 ? wv * 1.4 : 0, r = 1.09 + len, tt = t + dt + s * v * 0.14; put(Math.sin(tt) * r, Math.cos(tt) * Math.sin(a + up + v * v * 0.5) * r, Math.cos(tt) * Math.cos(a + up + v * v * 0.5) * r * (1 - 0.1 * v), out); }, () => c0.copy(line), LN, true); });
    // brow: a soft slug of hair that can bend
    const NB = LOW ? 7 : 13, NC = LOW ? 5 : 8, br = { y: 0, t: 0, a: 0 }, rr = B.r || [B.t * 0.7, B.t * 1.15, B.t * 1.1, B.t * 0.8, B.t * 0.16]; y.brow = br; const hr = { to: 'head', surf: [0.7, 0, 0], ao: false, mode: 1, tex: LAYER.hair, ts: 1, tb: 0.8 }, bc = new T.Color(B.color);
    patch(NC, NB, true, (i, j, out) => { const u = j / (NB - 1) * 2 - 1, x = s * (E.x + u * B.w * 1.06), f = (u + 1) * 2, q = Math.min(3, Math.floor(f)), r = lerp(rr[q], rr[q + 1], f - q) * (j === 0 ? 0.3 : 1), yy = E.y + B.y + Math.min(B.max === undefined ? 1 : B.max, br.y + br.t * -0.5 * 0) + br.t * u * B.w + (B.arch + br.a) * (1 - u * u) - (u > 0 ? u * u * B.arch * 0.5 : 0), a = i / NC * TWO; out[0] = x; out[1] = yy + Math.sin(a) * r * 1.25; out[2] = zf(x, yy + Math.sin(a) * r * 1.25) + 0.005 + B.lift * (B.lift > 0.03 ? 0.9 : 0.45) + (Math.cos(a) + 0.1) * r * 0.75; }, () => c0.copy(bc), (i, j) => Object.assign({ uv: [i / NC * 0.6, j / NB * 0.35] }, hr), s < 0);
  });
  k.tagging = false; const t1 = k.tagN;
  // ---- moving it all
  const cur = JSON.parse(JSON.stringify(MOODS.idle)); let mood = MOODS.idle, whim = {}, wt = 2 + Math.random() * 4, blink = 1 + Math.random() * 3, bt = 9, sac = 1, sx = 0, sy = 0, tk = Math.random() * 9, last = '', heads = null, sig = 0, pupil = 0;
  // how far inside the opening a spot of the face is, in metres
  const inside = (x, y) => { const W = wd(), u = (x - st.sx * w * 0.5) / W, a = Math.min(1, Math.abs(u)) * (u < 0 ? -1 : 1); return Math.min(upper(a) - y, y - lower(a), (1 - Math.abs(u)) * W * 0.6); };
  const mould = (attrP, attrN, attrS, idx, attrPat) => {
    const a = attrP.array, n = attrN.array;
    if (!heads) { heads = []; for (let t = headTag; t < headEnd; t++) { const v = idx[t]; if (v < 0) continue; const x = a[v * 3] - hx, y = a[v * 3 + 1] - hy, z = a[v * 3 + 2] - hz, j = jw(x, y, z), b = cw(0, x, y, z), c = cw(1, x, y, z); const m = Math.abs(x) < w * 1.7 && y < my + w && y > my - w * 1.5 && z > zm(x, y) - 0.03; if (m || j + b + c > 0.004) heads.push({ v, x, y, z, j, b, c, m, nx: n[v * 3], ny: n[v * 3 + 1], nz: n[v * 3 + 2], db: [0, 1].map((q) => { const e = ck[q], f = -2 / (R * R); return [f * (x - e[0]), f * 1.3 * (y - e[1]), f * (z - e[2])]; }) }); } }
    for (const h of heads) { q3[0] = h.x; q3[1] = h.y; q3[2] = h.z; move(q3, h.j, h.b, h.c); const i = h.v * 3; if (h.m) { const e = inside(q3[0], q3[1]) + lu * 0.62, gape = Math.min(1, st.o * 9); if (attrPat) attrPat.array[i] = gape < 0.05 ? -1 : e - 0.004; q3[2] -= 0.085 * gape * sm(-0.004, 0.016, e); } a[i] = q3[0] + hx; a[i + 1] = q3[1] + hy; a[i + 2] = q3[2] + hz; let nx = h.nx, ny = h.ny, nz = h.nz; const o1 = S.ch[0] * CH * h.b, o2 = S.ch[1] * CH * h.c, d = 0.62 * h.ny + 0.72 * h.nz; nx -= d * (o1 * h.db[0][0] + o2 * h.db[1][0]); ny -= d * (o1 * h.db[0][1] + o2 * h.db[1][1]); nz -= d * (o1 * h.db[0][2] + o2 * h.db[1][2]); const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; n[i] = nx / l; n[i + 1] = ny / l; n[i + 2] = nz / l; }
    for (const q of P) {
      const { nu, nv, X } = q; let o2 = 0; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { q.fn(i, j, nu3); X[o2++] = nu3[0]; X[o2++] = nu3[1]; X[o2++] = nu3[2]; }
      const sg = q.flip ? 1 : -1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const v = idx[q.t0 + j * nu + i]; if (v < 0) continue; const at = (a2, b2) => (b2 * nu + a2) * 3, i0 = q.closed ? (i + nu - 1) % nu : Math.max(0, i - 1), i1 = q.closed ? (i + 1) % nu : Math.min(nu - 1, i + 1), l = at(i0, j), r = at(i1, j), d = at(i, Math.max(0, j - 1)), u = at(i, Math.min(nv - 1, j + 1)), ax = X[r] - X[l], ay = X[r + 1] - X[l + 1], az = X[r + 2] - X[l + 2], bx = X[u] - X[d], by = X[u + 1] - X[d + 1], bz = X[u + 2] - X[d + 2]; let x = (ay * bz - az * by) * sg, y = (az * bx - ax * bz) * sg, z = (ax * by - ay * bx) * sg; const L = Math.sqrt(x * x + y * y + z * z), c = at(i, j), e = v * 3; a[e] = X[c] + hx; a[e + 1] = X[c + 1] + hy; a[e + 2] = X[c + 2] + hz; if (L > 1e-12) { n[e] = x / L; n[e + 1] = y / L; n[e + 2] = z / L; } }
    }
    if (Math.abs(pupil - cur.p) > 0.004) { pupil = cur.p; const b = attrS.array; for (const y of eyes) for (let t = y.tag; t < y.tag + y.n; t++) b[idx[t] * 4 + 3] = pupil; attrS.needsUpdate = true; }
  };
  F.set = (m) => { mood = MOODS[m] || MOODS.idle; whim = {}; wt = 2 + Math.random() * 3; };
  F.t0 = t0; F.t1 = t1; F.P = P;
  /** settle(dt, t, talking, geometry): one step; returns whether anything moved */
  F.update = (dt, t, talking, G, idx, jump) => {
    blink -= dt; if (blink < 0) { blink = 1.4 + Math.random() * 3.6; bt = 0; } bt += dt; const bl = bt < 0.17 ? Math.sin(bt / 0.17 * Math.PI) : 0; sac -= dt; if (sac < 0) { sac = 0.6 + Math.random() * 2.2; sx = (Math.random() - 0.5) * 0.36; sy = (Math.random() - 0.5) * 0.16; }
    wt -= dt; if (wt < 0) { wt = 1.6 + Math.random() * 3.4; whim = mood === MOODS.idle ? WHIMS[Math.floor(Math.random() * WHIMS.length)] : {}; }
    const kE = jump ? 1 : 1 - Math.exp(-dt * 17), kM = jump ? 1 : 1 - Math.exp(-dt * (talking ? 30 : 13)), get = (n) => (whim[n] !== undefined ? whim[n] : mood[n]); let d = 0; const go = (n, k2) => { const v = get(n); if (Array.isArray(v)) for (let i = 0; i < 2; i++) { const e = (v[i] - cur[n][i]) * k2; cur[n][i] += e; d += Math.abs(e); } else { const e = (v - cur[n]) * k2; cur[n] += e; d += Math.abs(e); } };
    for (const n of ['lid', 'low', 'slant', 'brow', 'bt', 'arch', 'eye', 'p', 'ch']) go(n, kE); for (const n of ['w', 'up', 'c', 'pk', 'sx', 'te', 'tl', 'tn']) go(n, kM);
    let o2 = get('o'), j2 = get('jaw'), w2 = 0, p2 = 0; if (talking) { tk += dt; const a = 0.5 + 0.5 * Math.sin(tk * 19 + Math.sin(tk * 7.3) * 2.4), b = 0.5 + 0.5 * Math.sin(tk * 8.7); o2 = 0.1 + 0.75 * a * (0.5 + 0.5 * b); j2 = o2 * 0.7; w2 = -0.2 + 0.3 * b; p2 = 0.5 * (1 - b) * (1 - a); } cur.o += (o2 - cur.o) * kM; cur.jaw += (j2 - cur.jaw) * kM; d += Math.abs(o2 - cur.o) + Math.abs(bl - sig) + (talking ? 1 : 0); sig = bl;
    const spin = mood.spin ? t * 9 : 0, dz = E.droop || 0; for (let i = 0; i < 2; i++) { const y = eyes[i], lx = mood.spin ? Math.cos(spin * (i ? -1 : 1)) * 0.34 : cl(cur.eye[0] + (mood === MOODS.idle || mood === MOODS.happy ? sx : 0), -0.6, 0.6), ly = mood.spin ? Math.sin(spin) * 0.34 : cur.eye[1] + (mood === MOODS.idle ? sy : 0); y.lid = Math.max(lerp(cur.lid[i], 1, bl) + dz * (1 - cl(Math.abs(cur.lid[i]) * 1.4)), -0.3) - Math.min(0, -ly * 0.12 * (1 - bl)); y.lid = Math.min(1, cl(y.lid + -ly * 0.16 * (cur.lid[i] < 0.9 ? 1 : 0), -0.3, 1)); y.low = Math.max(cur.low[i], bl * 0.3) + cur.ch[i] * 0.06; y.slant = cur.slant[i] - 0.2; y.brow.y = cur.brow[i] - bl * 0.004 + (talking ? Math.sin(t * 5.3 + i) * 0.006 + 0.006 : 0); y.brow.t = cur.bt[i]; y.brow.a = cur.arch[i]; F.look[i].rotation.set(-ly * 0.75, lx * 0.8, 0); d += Math.abs(ly) * 1e-4; }
    if (!jump && d < 0.004 && last === '') return false; last = d < 0.004 ? '' : 'x';
    st.w = cur.w + w2; st.o = cur.o; st.up = cur.up; st.c = cur.c; st.pk = cl(cur.pk + p2); st.sx = cur.sx; st.te = cur.te; st.tl = cur.tl; st.tn = cur.tn; S.jaw = cur.jaw; S.ch = cur.ch; mould(G.attributes.position, G.attributes.normal, G.attributes.stuff, idx, G.attributes.pat); return true;
  };
  // lay the patches out once now, so the baked shading knows where they are
  { const idx = new Int32Array(k.tagN).fill(-1); k.tag.forEach((q, v) => { if (q) idx[q] = v; }); heads = []; pupil = cur.p; mould({ array: k.pos }, { array: k.nor }, null, idx); heads = null; pupil = 0; }
  return F;
}
