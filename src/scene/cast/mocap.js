// How the people of the studio move, from recordings of real people: assets/motion/people.bin, made by tools/motion.py (where they come from: CREDITS.md).
// alive(kind, old) → clips under the names of moves.js. Until the file is there, and for the few moves that must be exact (press, run, dizzy), the hand-written ones of moves.js play.
// A recording is angles; bodies differ. So hands that touch something (each other, the face, the hips) are taken there again on this body, and arms are kept out of coats and podiums.
import * as T from '../vendor/three.js';
import { get } from '../../shared/fetch.js';
import { CLIPS } from '../clips.js';
import { acting, HAND } from './act.js';
import { STAGE } from './face.js';
import { OPENING } from './plays.js';
import { CREWED, TOCREW } from './plays-crew.js';
import { BITS, LOOPS, THEN, JOBS, ONGOING } from './plays-bits.js';
import { BIG } from './plays-big.js';
import { TOYS } from './plays-toys.js';

const N = 13, SIDES = [['L', 1], ['R', -1]], V = () => new T.Vector3(), Q = () => new T.Quaternion(), s = Math.sin, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (x) => { const u = clamp(x, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); };
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
let D = null, asked = null;
/** fetch the recordings; without them everything still moves, only worse */
export function motion() {
  return asked || (asked = get(new URL('../../../assets/motion/people.bin', import.meta.url).href).then((b) => {
    const n = new DataView(b).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))); if (new TextDecoder().decode(new Uint8Array(b, 0, 4)) !== 'KMO1') throw new Error('not a motion file'); D = { fps: h.fps, clips: h.clips, x: new Int16Array(b, 8 + n) };
  }).catch((e) => console.warn('motion', e.message)));
}
let reeled = null;
/** the recordings of somebody who has had too much, only for the evenings that need them */
export function reels() {
  return reeled || (reeled = Promise.all([motion(), get(new URL('../../../assets/motion/drunk.bin', import.meta.url).href)]).then(([, b]) => {
    const n = new DataView(b).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), x = new Int16Array(b, 8 + n); if (D) for (const k in h.clips) D.clips[k] = Object.assign(h.clips[k], { x });
  }).catch((e) => console.warn('motion', e.message)));
}

// ---- who does what. A part: [recording, {m: the other way round, a, b: from and to in seconds, v: speed, c: shapes of the hands [L, R] (HAND), w: how much of the wrist's own bending stays, tw: [from, to, from, to] seconds between which the hands go there and leave again, one: only the right hand, hold: [when, how long] almost still for a moment, low: shoulders hang, y: hands lower (metres, below 0) than recorded, so that the face shows}]
/** poses that were recorded standing almost still get the weight shifts of somebody else underneath: how much */
/** what the hands do in a recording where they touch something; see lay() */
const TOUCH = { folded: 'clasp', laughA: 'clasp', claps: 'rub', claps2: 'clap', chin: 'chin', chin2: 'chin', argh: 'head', palm: 'face', so: 'so', hipsA: 'hips', hipsB: 'hips', hero: 'hips', wideup: 'hips' };
const UNDER = { folded: 0.9, chin: 0.9, chin2: 0.9, loose: 0.8, hipsA: 0.35, hipsB: 0.35 };
const P = (n, o = {}) => ({ n, m: !!o.m, a: o.a || 0, b: o.b || 0, v: o.v || 1, c: (o.m && o.c ? [o.c[1], o.c[0]] : o.c || ['easy', 'easy']).map((k) => HAND[k]), low: o.low || 0, y: o.y || 0, g: TOUCH[n] || '', u: UNDER[n] || 0, w: o.w === undefined ? 0.75 : o.w, tw: o.tw || null, hold: o.hold || null, one: !!o.one });
const HIPS = { c: ['hip', 'hip'] }, CLASP = { c: ['clasp', 'clasp'] }, CHIN = { c: ['cup', 'chin'] }, SAY = {}, w = (o, q) => Object.assign({}, o, q);
/** in the order of PLAYER_LOOKS: the show-off, the jolly one, the nervous one, the smooth one, the know-all; then the presenter */
const IDLE = [
  [P('hipsA', HIPS), P('shift', { a: 2.5, b: 8 }), P('chin2', w(CHIN, { m: 1 })), P('hipsB', w(HIPS, { m: 1 }))],
  [P('folded', CLASP), P('look', { b: 6 }), P('chin2', w(CHIN, { m: 1 })), P('hipsA', w(HIPS, { m: 1 })), P('shift2')],
  [P('chin', CHIN), P('look', { m: 1, a: 3, b: 8 }), P('folded', w(CLASP, { m: 1 })), P('shift2', { m: 1 })],
  [P('hipsB', HIPS), P('shift', { a: 7.5, b: 14 }), P('chin', w(CHIN, { a: 1.5, m: 1 })), P('listen', { m: 1, b: 5 })],
  [P('chin2', CHIN), P('listen', { a: 2 }), P('folded', w(CLASP, { v: 0.9 })), P('hipsA', w(HIPS, { m: 1, a: 1 }))],
  [P('folded', CLASP), P('chin2', w(CHIN, { a: 1, v: 0.9 })), P('folded', w(CLASP, { m: 1 })), P('chin', w(CHIN, { a: 1.5, m: 1, v: 0.9 }))],
  /* the hearty one */ [P('folded', w(CLASP, { m: 1, v: 0.92 })), P('hipsB', w(HIPS, { m: 1 })), P('listen', { a: 1 }), P('hipsA', HIPS), P('look', { b: 6 })],
  /* the bookish one */ [P('chin', w(CHIN, { a: 1, v: 0.94 })), P('shift2'), P('folded', w(CLASP, { m: 1 })), P('listen', { b: 5.5 })],
  /* the quick one */ [P('shift2', { m: 1 }), P('hipsB', HIPS), P('listen', { m: 1, a: 1 }), P('chin2', CHIN), P('shift', { a: 5, b: 11 })],
  /* the big one */ [P('shift', { a: 1.5, b: 8, v: 0.9 }), P('hipsB', w(HIPS, { v: 0.9 })), P('folded', w(CLASP, { v: 0.85 })), P('look', { v: 0.9, b: 6 })],
  /* the cool one */ [P('folded', w(CLASP, { v: 0.9 })), P('hipsA', w(HIPS, { v: 0.9 })), P('chin2', w(CHIN, { m: 1, v: 0.9 })), P('listen', { b: 5, v: 0.9 })],
  /* the grand one */ [P('hipsA', w(HIPS, { m: 1 })), P('shift', { a: 7.5, b: 14 }), P('hipsB', HIPS), P('chin', w(CHIN, { a: 1 }))],
  /* the warm one */ [P('shift2'), P('folded', w(CLASP, { m: 1 })), P('hipsB', w(HIPS, { m: 1 })), P('look', { m: 1, b: 6 }), P('chin', CHIN)],
  /* the floor manager */ [P('folded', w(CLASP, { v: 0.9 })), P('listen', { b: 5, v: 0.9 }), P('folded', w(CLASP, { m: 1, v: 0.9 })), P('chin', w(CHIN, { a: 1, v: 0.9 }))],
  /* the stagehand */ [P('shift', { a: 1.5, b: 8, v: 0.9 }), P('hipsB', w(HIPS, { v: 0.9 })), P('shift2', { v: 0.9 }), P('look', { v: 0.9, b: 6 })],
];
const STAND = [P('shift'), P('look', { a: 1 }), P('shift2'), P('shift', { m: 1 }), P('listen'), P('look', { m: 1 }), P('shift2', { m: 1 })];
const TALK = [P('sayB', SAY), P('sayA', SAY), P('folded', w(CLASP, { b: 2.6 })), P('sayD', SAY), P('sayA', w(SAY, { m: 1 })), P('sayC', SAY), P('folded', w(CLASP, { m: 1, b: 2.4 })), P('sayB', w(SAY, { m: 1 }))].map((p) => Object.assign(p, { v: p.v * 0.88 }));
const FADE = { idle: 1.1, talk: 0.7, stand: 1.3, reel: 1.6 }, REEL = [P('reelA'), P('reelD', { m: 1 }), P('reelC'), P('reelB', { m: 1 }), P('reelD'), P('reelA', { m: 1 }), P('reelB')], TURNS = [0, 3, 4];

/** a part that stops for a moment on the way (P's hold): from the time that has passed to the time in the recording */
const eased = (x) => { const u = clamp(x, 0, 1); return u * u * u - u * u * u * u / 2 + Math.max(0, x - 1); }, warp = (p, u) => (p.hold ? u - 0.93 * 0.22 * (eased((u - p.hold[0]) / 0.22) - eased((u - p.hold[0] - p.hold[1]) / 0.22)) : u);
/** where in a list of parts t is: [part, seconds into it, share, the part before, seconds into that]. After the last one it goes on with part r */
function plan(l, r, F) {
  let at = 0; const S = [], L = l.map((p) => { const c = D.clips[p.n], end = Math.min(p.b || 99, (c.n - 1) / D.fps); return (end - p.a) / p.v + (p.hold ? 0.93 * p.hold[1] : 0); }); l.forEach((p, i) => { S.push(at); at += L[i] - F; });
  const f = (t) => { let again = false; if (t >= at) { t = S[r] + ((t - S[r]) % (at - S[r])); again = true; } let i = l.length - 1; while (i > 0 && t < S[i]) i--; const u = t - S[i], j = i > r || (i > 0 && !again) ? i - 1 : again ? l.length - 1 : -1; return [l[i], l[i].a + warp(l[i], u) * l[i].v, u < F && j >= 0 ? soft(u / F) : 1, j >= 0 ? l[j] : null, j >= 0 ? l[j].a + warp(l[j], L[j] - F + u) * l[j].v : 0]; };
  f.secs = (p) => L[l.indexOf(p)] || 0; return f;
}
const pose = () => ({ h: V(), q: Array.from({ length: N }, Q), at: '', g: '', m: false, tw: [0, 0], tv: [V(), V()], gap: 0, rub: 0, c: [HAND.easy.slice(), HAND.easy.slice()], low: 0, y: 0, u: 0, w: 1 }), A = pose(), B = pose(), U = pose(), B2 = pose(), K3 = pose(), K1 = Q(), K2 = Q();
const num = (x, i) => x[i] / 32767, PAIR = [0, 1, 2, 3, 4, 9, 10, 11, 12, 5, 6, 7, 8];
/** the pose of one recording at t seconds */
function read(part, t, o) {
  const c = D.clips[part.n], x = c.x || D.x, f = clamp(t * D.fps, 0, c.n - 1.001), i = Math.floor(f), k = f - i, a = c.o + i * c.w, b = a + c.w, g = part.m ? -1 : 1, m = (j) => (x[a + j] + (x[b + j] - x[a + j]) * k) / 8192;
  o.h.set(g * m(0), m(1), m(2)); for (let j = 0; j < N; j++) { const y = 3 + 3 * j, r = (p, q) => { const u = num(x, p + y), v = num(x, p + y + 1), z = num(x, p + y + 2); return q.set(u, g * v, g * z, Math.sqrt(Math.max(0, 1 - u * u - v * v - z * z))); }; o.q[part.m ? PAIR[j] : j].copy(r(a, K1)).slerp(r(b, K2), k); }
  o.at = c.at || ''; o.tw[0] = o.tw[1] = 0; const e = 3 + 3 * N, S = part.m ? 1 : 0;
  if (o.at === 'hands') { o.tw[0] = o.tw[1] = m(e); o.tv[0].set(g * m(e + 1), m(e + 2), m(e + 3)); o.tv[1].set(m(e + 4), g * m(e + 5), g * m(e + 6)); const u = usual(part.n); o.gap = Math.max(0, o.tv[1].length() - u.lo); o.rub = m(e + 6) - u.z + m(e + 5) - u.y; } else if (o.at === 'head') for (let d = 0; d < 2; d++) { o.tw[d ^ S] = m(e + 4 * d); o.tv[d ^ S].set(g * m(e + 4 * d + 1), m(e + 4 * d + 2), m(e + 4 * d + 3)); } else if (o.at === 'hips') for (let d = 0; d < 2; d++) o.tw[d ^ S] = m(e + d);
  o.feet = null; if (c.feet) { const l = 2 * S, r = 2 - l; o.feet = [g * m(e + l), m(e + l + 1), g * m(e + r), m(e + r + 1)]; } if (part.tw) { const q = part.tw; o.tw[0] = o.tw[1] = soft((t - q[0]) / (q[1] - q[0])) * (1 - soft((t - q[2]) / (q[3] - q[2]))); if (part.one) o.tw[part.m ? 1 : 0] = 0; }
  for (let j = 0; j < 6; j++) { o.c[0][j] = part.c[0][j]; o.c[1][j] = part.c[1][j]; } o.low = part.low; o.y = part.y; o.g = part.g; o.m = part.m; o.u = part.u; o.w = part.w; return o;
}
/** hands that meet in a recording: how near the wrists come to each other when they do, and how they lie on average */
const USUAL = {}, usual = (n) => { if (USUAL[n]) return USUAL[n]; const c = D.clips[n], x = D.x, l = [], e = 3 + 3 * N; let y = 0, z = 0; for (let i = 0; i < c.n; i++) { const a = c.o + i * c.w + e + 4; l.push(Math.hypot(x[a], x[a + 1], x[a + 2]) / 8192); y += x[a + 1] / 8192 / c.n; z += x[a + 2] / 8192 / c.n; } l.sort((p, q) => p - q); return (USUAL[n] = { lo: l[Math.floor(c.n * 0.4)], y, z }); };

// ---- the body it has to fit
const E1 = V(), E2 = V(), E3 = V(), E4 = V(), S0 = V(), EL = V(), WR = V(), TO = V(), DIR = V(), POLE = V(), qa = Q(), qf = Q(), qh = Q(), q1 = Q(), q2 = Q(), q3 = Q(), T1 = Q(), T2 = Q(), HQ = Q(), E5 = V(), E6 = V(), E7 = V(), PO = V(), FF = V(), NN = V(), BX = V(), BY = V(), BZ = V(), M4 = new T.Matrix4();
/** how wide and deep the trunk is, clothes and all, every 4 cm from the thighs to the collar */
function trunk(d) {
  const y0 = d.nodes.hips.p.y - 0.2, R = Array.from({ length: 22 }, () => [0, -9, 9]);
  for (const m of d.meshes) {
    const g = m.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; if (/alpha|head/i.test(m.name)) continue; const mine = m.skeleton.bones.map((b) => /^(hips|spine|chest)$/.test(b.name));
    for (let i = 0; i < p.count; i += 2) { let w = 0; for (let k = 0; k < 4; k++) if (mine[si.getComponent(i, k)]) w += sw.getComponent(i, k); if (w < 0.7) continue; const r = R[Math.floor((p.getY(i) - y0) / 0.04)]; if (!r) continue; r[0] = Math.max(r[0], Math.abs(p.getX(i))); r[1] = Math.max(r[1], p.getZ(i)); r[2] = Math.min(r[2], p.getZ(i)); }
  }
  const last = [0.15, 0.12, -0.12]; for (const r of R) { if (r[1] < r[2] || r[0] < 0.05) { r[0] = last[0]; r[1] = last[1]; r[2] = last[2]; } last[0] = r[0]; last[1] = r[1]; last[2] = r[2]; } return { y0, R };
}
/** of a hand: which way the palm looks, how far its skin is from the wrist's axis, the joints of the index finger and its tip; of the head: how wide it is at the temples, how far forward the lips are */
function hand(d, rest, t) {
  const H = V(), v = V(), p = d.extra.palm || [-0.94, 0, -0.34], n = Math.hypot(...p), I = d.nodes, th = [], far = []; t.normal = p.map((x) => x / n); H.copy(rest.hips).add(rest.spine).add(rest.chest).add(rest.neck).add(rest.head); const tem = [], lip = [], ey = rest.eye.y, ez = rest.eye.z, my = (t.chin[0] + ey) * 0.5 - 0.022;
  for (const m of d.meshes) {
    if (/alpha/i.test(m.name)) continue; const g = m.geometry.attributes, names = m.skeleton.bones.map((b) => b.name), inv = m.skeleton.boneInverses[names.indexOf('handL')];
    for (let i = 0; i < g.position.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (g.skinWeight.getComponent(i, j) > g.skinWeight.getComponent(i, k)) k = j; const at = names[g.skinIndex.getComponent(i, k)], x = g.position.getX(i), y = g.position.getY(i), z = g.position.getZ(i); if (inv && /^(hand|fing.|idx.)L$/.test(at)) v.set(x, y, z).applyMatrix4(inv); if (at === 'handL' || at === 'fingAL' || at === 'idxAL') { const a = v.x, b = v.y, c = v.z, u = a * t.normal[0] + c * t.normal[2], w = c * t.normal[0] - a * t.normal[2]; if (Math.abs(b + t.palm * 0.95) < 0.014 && Math.abs(w) < 0.016) th.push(u); } else if (at === 'idxBL') far.push(v.toArray()); else if (at === 'head') { const a = Math.abs(x - H.x), b = y - H.y, c = z - H.z; if (b > ey && b < ey + 0.055 && Math.abs(c - ez + 0.05) < 0.02) tem.push(a); if (a < 0.012 && Math.abs(b - my) < 0.02) lip.push(c); } }
  }
  far.sort((a, b) => a[1] - b[1]); const e = far.slice(0, Math.max(1, far.length >> 4)), mean = (j) => e.reduce((a, v) => a + v[j], 0) / e.length, A = I.idxAL.p, B = I.idxBL.p; t.thick = th.length ? Math.max(...th) : 0.02; t.idx = [A.toArray(), B.toArray(), far.length ? [mean(0) - A.x - B.x + 0.004 * t.normal[0], mean(1) - A.y - B.y + 0.004, mean(2) - A.z - B.z] : [0, -0.03, 0]]; tem.sort((a, b) => a - b); t.temple = tem.length ? tem[Math.floor(tem.length * 0.8)] : t.side; t.lip = lip.length ? Math.max(...lip) : t.chin[1]; return t;
}
/** the trunk, and of the head what hands touch: how wide it is above the ears, how far forward the brow is, the lowest point of the chin [height, how far forward] (all from the head's own joint) */
function measure(d, rest) {
  const t = trunk(d), O = E1.copy(rest.hips).add(rest.spine).add(rest.chest); t.wide = Math.max(...t.R.map((r) => r[0])); t.up = O.y; t.fwd = O.z; O.add(rest.neck).add(rest.head); t.palm = Math.abs(d.nodes.fingAL.p.y) * 0.86; t.arm = 0.07; /* the middle of a forearm stays this far from the trunk */ let side = [], brow = -9, low = 9; const hair = []; const F = [], ey = rest.eye.y, ez = rest.eye.z;
  for (const m of d.meshes) { if (/alpha/i.test(m.name)) continue; const p = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, at = m.skeleton.bones.findIndex((b) => b.name === 'head'); for (let i = 0; i < p.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === at) w += sw.getComponent(i, k); if (w < 0.6) continue; const x = Math.abs(p.getX(i) - O.x), y = p.getY(i) - O.y, z = p.getZ(i) - O.z; if (y > ey - 0.12) hair.push(x); if (y > ey + 0.04 && y < ey + 0.1 && Math.abs(z - ez + 0.085) < 0.04) side.push(x); if (x < 0.03 && y > ey + 0.02 && y < ey + 0.06) brow = Math.max(brow, z); if (x < 0.02 && z > ez - 0.03 && y < ey - 0.04) F.push([y, z]); } }
  side.sort((a, b) => a - b); hair.sort((a, b) => a - b); t.hair = hair.length ? hair[Math.floor(hair.length * 0.97)] : 0.14; t.side = side.length ? side[Math.floor(side.length * 0.9)] : 0.11; t.brow = brow > -9 ? brow : ez + 0.05; for (const f of F) low = Math.min(low, f[0]); let z = -9; for (const f of F) if (f[0] < low + 0.02) z = Math.max(z, f[1]); t.chin = low < 9 ? [low, z] : [ey - 0.13, ez + 0.04]; return hand(d, rest, t);
}
/** a hand that bends k times as much on its forearm; its turning stays */
const bent = (q, k) => { T1.set(0, q.y, 0, q.w).normalize(); if (T1.w < 0) T1.set(0, -T1.y, 0, -T1.w); T2.copy(T1).invert(); q.multiply(T2); T2.set(0, 0, 0, 1); q.slerp(T2, 1 - k); return q.multiply(T1); };
/** the same, up to a certain angle at the most, reached softly */
const limit = (q, m) => { T1.set(0, q.y, 0, q.w).normalize(); T2.copy(T1).invert(); q.multiply(T2); const a = 2 * Math.acos(clamp(Math.abs(q.w), 0, 1)); if (a > 0.01) { T2.set(0, 0, 0, 1); q.slerp(T2, 1 - m * Math.tanh(a / m) / a); } return q.multiply(T1); };
/** p (space of the chest or, further down, of the hips; o: height of that space's origin at rest, z: how far forward) is moved out of the trunk, sideways and forwards but never backwards. Returns whether it was inside */
function out(p, tr, y, z, pad, d) {
  const f = (y - tr.y0) / 0.04 - 0.5, i = clamp(Math.floor(f), 0, 20), k = clamp(f - i, 0, 1), a = tr.R[i], b = tr.R[i + 1], rx = a[0] + (b[0] - a[0]) * k + pad, z1 = a[1] + (b[1] - a[1]) * k + pad, z0 = a[2] + (b[2] - a[2]) * k - pad, cz = (z1 + z0) / 2, rz = (z1 - z0) / 2, x = p.x, w = p.z + z - cz, e = Math.sqrt(x * x / (rx * rx) + w * w / (rz * rz));
  if (e >= 1 || y > tr.y0 + 0.84) return false; if (e < 0.05) { p.x = d * rx; return true; } p.x = x / e; p.z = cz - z + w / e; return true;
}

/** who holds which pose, for whoever stands beside them: two people next to each other never both have a hand on the chin, or fold their arms */
const POSES = new Set();
/** the clips of one person. old: those of moves.js. body: {rest, bones, data(): the unpacked file, talks(): is speaking, top(): height of the desk in front, in the body's own space} */
export function alive(kind, old, body) {
  motion(); const k0 = kind % IDLE.length, desk = kind !== 5 && kind < 13, plans = {}, ph = { idle: Math.random() * 40, talk: Math.random() * 30 }, tempo = [1.02, 0.96, 1.07, 0.92, 0.98, 1, 0.93, 1, 1.04, 0.88, 0.9, 0.98, 1.08, 0.92, 0.86][k0] * (0.97 + 0.06 * Math.random()), beat = Math.random() * 9, stand = Math.random() * 50; let tr = null, spoke = false, since = 0, last = 0, lastT = 0, had = !!D; const held = { part: null, g: '', t: -9, x: 0, z: 0 };
  const R = { ready: () => !!D && !!body.data(), curl: [HAND.easy, HAND.easy], steady: 0, now: null, t: 0 };
  const line = (name, l, r = 0) => plans[name] || (plans[name] = plan(l, r, FADE[name] || 0.5));
  /** trunk, neck and head; the arms follow in arms(), when people.js has added what it adds */
  R.trunk = (clock) => {
    const b = body.bones, rest = body.rest; if (!had) { had = true; body.cut(0.9); } R.dt = clock - R.t; R.t = clock; let q = R.now; if (typeof q === 'function') q = q();
    const [p, t, k, p2, t2] = q; read(p, t, A); if (k < 1 && p2) { read(p2, t2, B); A.h.lerp(B.h, 1 - k); for (let i = 0; i < N; i++) A.q[i].slerp(B.q[i], 1 - k); for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) A.c[i][j] += (B.c[i][j] - A.c[i][j]) * (1 - k); A.w += (B.w - A.w) * (1 - k); A.low += (B.low - A.low) * (1 - k); A.u += (B.u - A.u) * (1 - k); } R.k = k < 1 && p2 ? k : 1;
    if (A.u > 0.01 && R.calm) { const g = line('stand', STAND)(clock * tempo * 0.95 + stand), v = A.u; read(g[0], g[1], U); if (g[2] < 1 && g[3]) { read(g[3], g[4], B2); U.h.lerp(B2.h, 1 - g[2]); for (let i = 0; i < 3; i++) U.q[i].slerp(B2.q[i], 1 - g[2]); } A.h.lerp(U.h, v); for (let i = 0; i < 3; i++) A.q[i].slerp(U.q[i], v); }
    const yaw = 2 * Math.atan2(A.q[0].y, A.q[0].w), br = s(clock * 1.55 + beat), lo = A.low; b.hips.position.set(rest.hips.x + A.h.x, rest.hips.y + A.h.y - 0.008 - 0.012 * lo, rest.hips.z + A.h.z); const L = A.q;
    b.hips.quaternion.copy(L[0]); b.spine.quaternion.copy(L[1]).multiply(q1.setFromAxisAngle(X, 0.008 * br + 0.05 * lo)); b.chest.quaternion.copy(L[2]).multiply(q1.setFromAxisAngle(X, -0.016 * br + 0.09 * lo)); b.neck.quaternion.copy(L[3]).multiply(q1.setFromAxisAngle(X, 0.006 * br + 0.05 * lo)); b.head.quaternion.copy(L[4]).multiply(q1.setFromAxisAngle(X, 0.012 * br + 0.09 * lo));
    for (const [S, d] of SIDES) { b['clav' + S].quaternion.copy(L[d > 0 ? 5 : 9]).multiply(q1.setFromAxisAngle(Z, d * (0.02 * br - 0.03 * lo + (A.g === 'so' ? 0.36 * A.tw[d > 0 ? 0 : 1] : 0) * R.k + (R.k < 1 && B.g === 'so' ? 0.36 * B.tw[d > 0 ? 0 : 1] : 0) * (1 - R.k)))); b['leg' + S].quaternion.setFromAxisAngle(Y, d * 0.18 - yaw); b['shin' + S].quaternion.set(0, 0, 0, 1); b['foot' + S].quaternion.set(0, d * 0.03, 0, 1).normalize(); }
    R.curl[0] = A.c[0]; R.curl[1] = A.c[1]; R.steady = Math.max(A.at === 'head' && A.g !== 'head' ? Math.max(A.tw[0], A.tw[1]) * R.k : 0, R.k < 1 && B.at === 'head' && B.g !== 'head' ? Math.max(B.tw[0], B.tw[1]) * (1 - R.k) : 0);
  };
  /** the bones of the hand lie along f (the fingers) with the palm towards n. d: 1 left, -1 right */
  const lay = (f, n, d) => { BY.copy(f).normalize().negate(); BX.copy(n).multiplyScalar(-d).addScaledVector(BY, d * BY.dot(n)).normalize(); BZ.crossVectors(BX, BY); return HQ.setFromRotationMatrix(M4.makeBasis(BX, BY, BZ)); };
  /** from the head's space to the chest's: a place, or a direction */
  const headed = (v, far) => { v.applyQuaternion(body.bones.head.quaternion); if (far) v.add(body.rest.head); v.applyQuaternion(body.bones.neck.quaternion); return far ? v.add(body.rest.neck) : v; }, turned = (q) => q.premultiply(body.bones.head.quaternion).premultiply(body.bones.neck.quaternion);
  /**
   * What a hand does where it touches something, on this very body: the wrist's place into TO, the hand's turn into HQ, the side on which the elbow is into PO (all in the chest's space). Returns how much of it.
   * Recorded are the rhythm and roughly the place; that palms meet, that a chin rests on knuckles, that a hand lies flat on the hips is worked out here, or it would only be nearly so, and that is what a close-up shows.
   */
  const touch = (o, i, d, len, mid) => {
    const rest = body.rest, k = o.tw[i], g = o.g, palm = tr.palm, up = (o.m ? -1 : 1) * d; if (k < 0.01 && !(g === 'chin' && o.tw[1 - i] > 0.01)) return 0;
    if (g === 'clap' || g === 'rub') { // the upper hand comes down on the other one, fingers across each other; opening, the finger tips lead
      const gap = g === 'rub' ? 0 : Math.min(0.12, o.gap * 1.25), sl = g === 'rub' ? clamp(o.rub * 1.6, -0.035, 0.035) : 0, a = 0.42; NN.set(-d * Math.cos(a), up * Math.sin(a), 0); FF.set(0, up > 0 ? 0.86 : 0.5, up > 0 ? 0.52 : 0.86); FF.addScaledVector(NN, -FF.dot(NN) - gap * 2.2).normalize(); lay(FF, NN, d);
      TO.copy(o.tv[0]).multiplyScalar(len).multiply(E3.set(0.5, 1, 1)).add(mid); TO.y += o.y; TO.z = Math.max(TO.z, 0.25 * len / 0.5); TO.addScaledVector(FF, sl * up - palm * 0.95).addScaledVector(NN, -gap - 0.02); PO.set(d * 0.62, -0.78, -0.1); return k;
    }
    if (g === 'clasp') { // one hand in the other, before the belly
      FF.set(-d * 0.93, -0.3, up > 0 ? 0.12 : 0.22); NN.set(0, 0.12, -1); lay(FF, NN, d); TO.copy(o.tv[0]).multiplyScalar(len).multiply(E3.set(0.5, 1, 1)).add(mid); TO.y = Math.min(TO.y + o.y, mid.y - len * 0.56); const z = tr.R[clamp(Math.round((TO.y + tr.up - tr.y0) / 0.04), 0, 21)][1] - tr.fwd; TO.z = Math.max(TO.z, z + 0.06) + (up > 0 ? 0 : 0.038); TO.addScaledVector(FF, -palm - (up > 0 ? 0.008 : 0.02)); PO.set(d * 0.7, -0.72, -0.35); return k;
    }
    if (g === 'chin') {
      if (k > 0.01) { FF.set(-d * 0.5, 0.82, 0.12); NN.set(-d * 0.25, 0.28, -0.93); turned(lay(FF, NN, d)); headed(TO.set(d * (0.062 + 0.25 * clamp(o.tv[i].x * d - 0.03, -0.03, 0.03)), tr.chin[0] - 0.012 - palm * 0.75, tr.chin[1] + 0.02), 1); PO.set(d * 0.1, -0.86, 0.5); return k; }
      if (!tr.elbow) return 0; // the other arm lies across the belly, below the elbow that it holds up
      FF.set(-d * 0.97, 0.1, -0.12); NN.set(0, 0.05, -1); lay(FF, NN, d); const y = Math.min(tr.elbow.y - 0.055, mid.y - len * 0.5), r = tr.R[clamp(Math.round((y + tr.up - tr.y0) / 0.04), 0, 21)]; TO.set(d * 0.03, y, r[1] - tr.fwd + 0.045); PO.set(d * 0.75, -0.65, -0.2); return o.tw[1 - i];
    }
    if (g === 'so') { FF.set(d * 0.72, 0.12, 0.62); NN.set(-d * 0.1, 0.96, 0.05); lay(FF, NN, d); TO.set(d * (tr.wide + 0.13), mid.y - len * 0.5, 0.2 * len / 0.5); PO.set(d * 0.42, -0.85, -0.3); return k; } // palms up, elbows in: who knows
    if (g === 'head') { FF.set(-d * 0.3, 0.9, -0.3); NN.set(-d, -0.1, -0.05); turned(lay(FF, NN, d)); headed(TO.set(d * (tr.side + 0.028), rest.eye.y + 0.075, rest.eye.z - 0.085).addScaledVector(FF.normalize(), -palm), 1); PO.set(d * 0.9, -0.3, 0.35); return k; }
    if (g === 'face') { FF.set(-d * 0.52, 0.85, 0.05); NN.set(0, -0.05, -1); turned(lay(FF, NN, d)); headed(TO.set(d * 0.016, rest.eye.y + 0.035, tr.brow + 0.022).addScaledVector(FF.normalize(), -palm * 0.9), 1); PO.set(d * 0.55, -0.8, 0.3); return k; }
    if (g === 'hips') { const y = rest.hips.y + 0.1, r = tr.R[clamp(Math.round((y - tr.y0) / 0.04), 0, 21)]; TO.set(d * (r[0] + 0.03), 0.1, (r[1] + r[2]) / 2 - 0.01); q1.copy(body.bones.spine.quaternion).invert(); q2.copy(body.bones.chest.quaternion).invert(); TO.sub(rest.spine).applyQuaternion(q1).sub(rest.chest).applyQuaternion(q2); FF.set(-d * 0.42, -0.42, 0.8); NN.set(-d * 0.9, 0, -0.42); lay(FF, NN, d); HQ.premultiply(q1).premultiply(q2); PO.set(0, 0, 0); return k; }
    return 0;
  };
  // from the chest's space to that of the hips, and back
  const down = (p) => p.applyQuaternion(body.bones.chest.quaternion).add(body.rest.chest).applyQuaternion(body.bones.spine.quaternion).add(body.rest.spine), upAgain = (p) => p.sub(body.rest.spine).applyQuaternion(q1.copy(body.bones.spine.quaternion).invert()).sub(body.rest.chest).applyQuaternion(q1.copy(body.bones.chest.quaternion).invert());
  /** being kept out of something comes and goes softly. was: the push so far, a: where it wanted to be, b: where it may be, k: how much of the way now */
  const pole = [V(), V()], aside = [0, 0], push = [[V(), V()], [V(), V()]], ease = (was, a, b, k) => { was.lerp(b.sub(a), k); b.copy(a).add(was); };
  /** how much further out a raised hand has to be so that it passes the head and the hair */
  const beside = (p, d) => { const n = body.rest.neck, h = body.rest.head, y = (p.y - n.y - h.y - body.rest.eye.y) / 0.3, z = (p.z - n.z - h.z) / 0.24, k = 1 - y * y - z * z; return k > 0 ? Math.max(0, (tr.hair + 0.055) * Math.min(1, 1.6 * Math.sqrt(k)) - p.x * d) * soft((p.x * d + 0.12) / 0.16) : 0; };
  /** a point of the chest's space out of the trunk, whichever part of it is at that height */
  const clear = (p, chestY, chestZ, d, pad) => { const rest = body.rest, low = 1 - soft((p.y + 0.12) / 0.12); E6.copy(p); if (low < 1) out(p, tr, p.y + chestY, chestZ, pad, d); if (low > 0) { E7.copy(E6); down(E7); out(E7, tr, E7.y + rest.hips.y, rest.hips.z, pad + 0.005, d); upAgain(E7); if (low < 1) p.lerp(E7, low); else p.copy(E7); } return p; };
  R.arms = () => {
    const b = body.bones, rest = body.rest, L = A.q, e = R.dt > 0.25 || R.dt < 0 ? 1 : 1 - Math.exp(-R.dt * 11); if (!tr) tr = measure(body.data(), rest); const c = b.chest, chestY = tr.up, chestZ = tr.fwd, mid = E4.copy(b.clavL.position).add(b.clavR.position).multiplyScalar(0.5); mid.y += b.armL.position.y;
    tr.elbow = null; const first = (A.g === 'chin' && A.tw[1] > 0.01) || (R.k < 1 && B.g === 'chin' && B.tw[1] > 0.01) ? 1 : 0; // whose elbow is held by the other hand comes first
    for (const n of [first, 1 - first]) {
      const [S, d] = SIDES[n], i = n, j = i ? 10 : 6, cl = b['clav' + S], l1 = Math.abs(rest['fore' + S].y), l2 = Math.abs(rest['hand' + S].y), len = l1 + l2; qa.copy(L[j]); qf.copy(qa).multiply(L[j + 1]); bent(q1.copy(L[j + 2]), A.w); qh.copy(qf).multiply(q1);
      S0.copy(rest['arm' + S]).applyQuaternion(cl.quaternion).add(cl.position); EL.set(0, -l1, 0).applyQuaternion(qa).add(S0); WR.set(0, -l2, 0).applyQuaternion(qf).add(EL); POLE.copy(EL); E1.copy(WR); let held = 0;
      for (let q = 0; q < 2; q++) { const o = q ? B : A, w = q ? 1 - R.k : R.k; if (w < 0.01) continue; const k = touch(o, i, d, len, mid) * w; if (k < 0.01) continue; E1.lerp(TO, k); qh.slerp(HQ, k); if (PO.lengthSq() > 0.1) { POLE.sub(S0); POLE.lerp(PO.multiplyScalar(l1), k).add(S0); } held += k; }
      held = Math.min(1, held); if (held < 0.99) { TO.set(0, -tr.palm * 1.3, 0).applyQuaternion(qh).add(E1); aside[i] += (Math.max(beside(TO, d), beside(E1, d)) * (1 - held) - aside[i]) * e; } else aside[i] -= aside[i] * e;
      E1.x += d * aside[i]; POLE.x += d * aside[i] * 0.6;
      // out of the coat, the elbow and the hand. The lower part of the trunk goes with the hips, so there it is asked in their space
      E2.copy(POLE); out(POLE, tr, POLE.y + chestY, chestZ, 0.05, d); ease(push[i][0], E2, POLE, e); E3.copy(E1); clear(E1, chestY, chestZ, d, 0.04);
      if (held < 0.99) { TO.set(0, -tr.palm * 1.25, 0).applyQuaternion(qh).add(E1); E2.copy(TO); clear(TO, chestY, chestZ, d, 0.026); E1.addScaledVector(TO.sub(E2), 1 - held); } // and the fingers of a hand that swings freely
      if (desk) { // a podium stands in front: hands stay above its top or on this side of it
        down(E1).applyQuaternion(b.hips.quaternion).add(b.hips.position); const top = body.top(), over = soft((E1.y - top + 0.14) / 0.16), y = top + 0.08 - E1.y, z = E1.z - 0.14; if (z > 0 && y > 0) { E1.y += y * over * soft(z / 0.1); E1.z += (0.05 * Math.tanh(z / 0.05) - z) * (1 - over); } E1.sub(b.hips.position).applyQuaternion(q1.copy(b.hips.quaternion).invert()); upAgain(E1);
      }
      ease(push[i][1], E3, E1, e);
      // shoulder, elbow, hand: the elbow stays on its side
      DIR.subVectors(E1, S0); let far = DIR.length() || 1e-4; DIR.divideScalar(far); far = clamp(far, Math.abs(l1 - l2) + 0.05, len * 0.995); const a = (l1 * l1 - l2 * l2 + far * far) / (2 * far), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); POLE.sub(S0); POLE.addScaledVector(DIR, -POLE.dot(DIR));
      { const k = 1 - soft(POLE.length() / (0.4 * l1)); if (k > 0) { E2.set(d * 0.45, -0.62, -0.6); POLE.addScaledVector(E2.addScaledVector(DIR, -E2.dot(DIR)), k * l1 * 0.35); } POLE.normalize(); const was = pole[i]; if (e < 1 && was.lengthSq() > 0.5) { was.lerp(POLE, e); POLE.copy(was).addScaledVector(DIR, -was.dot(DIR)).normalize(); } was.copy(POLE); } // an arm that is almost straight does not say where its elbow is: then down and back, and never from one side to the other at once
      E2.copy(DIR).multiplyScalar(a).addScaledVector(POLE, h); E3.copy(DIR).multiplyScalar(far).sub(E2); if (n === first) tr.elbow = E5.copy(E2).add(S0); // from the shoulder to the elbow, from there to the hand
      qa.premultiply(q1.setFromUnitVectors(EL.sub(S0).normalize(), E2.normalize())); WR.set(0, -1, 0).applyQuaternion(qf); qf.premultiply(q1.setFromUnitVectors(WR, E3.normalize()));
      if (held > 0.01) { // an elbow is a hinge: with the hand somewhere else than recorded both parts of the arm turn with it
        BX.crossVectors(E3, E2); const k = held * soft(BX.length() / 0.3); if (k > 0.001) { BX.normalize(); BY.copy(E2).negate(); BZ.crossVectors(BX, BY); qa.slerp(q1.setFromRotationMatrix(M4.makeBasis(BX, BY, BZ)), k); BY.copy(E3).negate(); BZ.crossVectors(BX, BY); qf.slerp(q1.setFromRotationMatrix(M4.makeBasis(BX, BY, BZ)), k); }
      }
      bent(q1.copy(L[j + 2]), A.w); q2.copy(qf).multiply(q1); q3.copy(qh).slerp(q2, 0.5 * (1 - held)); q3.premultiply(q1.copy(qf).invert()); // the hand on the forearm
      // no wrist bends further than a wrist does, and what it cannot turn the forearm turns
      const tw = 2 * Math.atan2(q3.y * Math.sign(q3.w || 1), Math.abs(q3.w)), more = tw - clamp(tw, -1.15, 1.15); if (Math.abs(more) > 0.001) { q1.setFromAxisAngle(Y, more); qf.multiply(q1); q3.premultiply(q1.invert()); } limit(q3, 0.95);
      b['arm' + S].quaternion.copy(cl.quaternion).invert().multiply(qa); b['fore' + S].quaternion.copy(qa).invert().multiply(qf); b['hand' + S].quaternion.copy(q3);
    }
  };
  // the big moments are acted on top of the recorded weight shifts: act.js, plays.js
  const under = (clock) => { const g = line('stand', STAND)(clock * tempo * 0.95 + stand); read(g[0], g[1], U); if (g[2] < 1 && g[3]) { read(g[3], g[4], B2); U.h.lerp(B2.h, 1 - g[2]); for (let i = 0; i < 3; i++) U.q[i].slerp(B2.q[i], 1 - g[2]); } U.feet = U.head = null; const k = ACT.mood.tipsy; if (k < 0.02 || !D.clips.reelA) return U;
    // he has had a few: on top of that comes the balance of somebody who had them too, with the small steps that go with it
    const l = line('reel', REEL)(clock * (0.86 + 0.1 * k) + stand); read(l[0], l[1], K3); if (l[2] < 1 && l[3]) { read(l[3], l[4], B2); K3.h.lerp(B2.h, 1 - l[2]); for (let i = 0; i < 5; i++) K3.q[i].slerp(B2.q[i], 1 - l[2]); for (let i = 0; i < 4; i++) K3.feet[i] += (B2.feet[i] - K3.feet[i]) * (1 - l[2]); }
    /* they walked about, he has a camera to look at: of their turning a good third is enough */ for (const i of TURNS) { const q = K3.q[i]; q.premultiply(q1.setFromAxisAngle(Y, -0.62 * clamp(2 * Math.atan2(q.y * Math.sign(q.w || 1), Math.abs(q.w)), -1.4, 1.4))); }
    U.h.lerp(K3.h, k); for (let i = 0; i < 3; i++) U.q[i].slerp(K3.q[i], k * 0.85); U.feet = K3.feet; U.head = [K3.q[3], K3.q[4]]; return U; };
  const ACT = acting(kind, body, { under, beside, tr: () => tr || (tr = measure(body.data(), body.rest)), clear: (p, d, pad) => clear(p, tr.up, tr.fwd, d, pad) });
  let word = 0, said = 0; // which sentence he is at, and since when
  const acted = (name, face, len) => { const was = old[name] || CLIPS[name] || CLIPS.idle; return { loop: !len, len, f: (t, P) => { if (!R.ready()) { was.f(t, P); return; } P.move('own', 1, 0, 0); ACT.play(name, t, P.o && P.o.skip); P.raw(ACT); const m = kind === 5 && ACT.tonight(name) ? 'idle' : typeof face === 'function' ? face(t) : face; if (m) P.face(m); } }; };
  /** a clip that plays a list, or the old one as long as there is nothing to play. at(t): the plan's moment */
  const clip = (name, o, at) => { const was = old[name] || CLIPS[name] || CLIPS.idle; return { loop: o.loop, len: o.len, f: (t, P) => { if (!R.ready()) { was.f(t, P); return; } P.move('own', 1, 0, 0); if (o.rest) P.move('stance', 1, 0, 0); R.now = () => at(t); R.calm = !!o.rest || name === 'think' || name === 'sad'; P.raw(R); if (o.face) P.face(o.face); } }; };
  const list = (name, l, r, o = {}) => clip(name, Object.assign({ loop: true }, o), (t) => line(name, l, r)(t * tempo)), once = (name, p, len, face) => clip(name, { len, face }, (t) => [p, p.a + t * p.v, 1, null, 0]);
  const act = Object.assign({}, old);
  const calm = clip('idle', { loop: true, rest: true }, (t) => {
    const say = body.talks(); last += clamp(t - lastT, 0, 0.1); lastT = t; if (say !== spoke) { spoke = say; if (say) { const L = Math.floor(Math.random() * TALK.length); ph.talk = -last; for (let i = 0; i < L; i++) ph.talk += (D.clips[TALK[i].n].n - 1) / D.fps - FADE.talk; } } // begins a gesture with the sentence, never the same one
    if (say) return line('talk', TALK)(last + ph.talk); const L = line('idle', IDLE[k0]); let q = L((last + ph.idle) * tempo); if (kind === 5) return q;
    if (q[0] !== held.part || R.t - held.t > 0.5) { const g = body.place(), x = g ? g.position.x : 0, z = g ? g.position.z : 0, taken = (p) => { if (!p.g) return false; for (const h of POSES) if (Math.abs(R.t - h.t) > 9) POSES.delete(h); else if (h !== held && h.g === p.g && Math.abs(R.t - h.t) < 0.5 && Math.hypot(h.x - x, h.z - z) < 1.5) return true; return false; }; for (let i = IDLE[k0].length; i-- && taken(q[0]);) { ph.idle += L.secs(q[0]) / tempo; q = L((last + ph.idle) * tempo); body.cut(1); } held.part = q[0]; held.g = q[0].g; held.x = x; held.z = z; POSES.add(held); } held.t = R.t; return q;
  });
  // the presenter's sentences are acted as well: to everybody, a joke, to one of them (sets/studio.js says which)
  /** he is looking at somebody who stands right beside him, one of the crew: no show for the house now */ let waits = 'wait'; const visited = () => { const a = body.aims(), g = body.place(); return !!a && !!g && Math.hypot(a.x - g.position.x, a.z - g.position.z) < 2.2 && !(STAGE.lens && a.distanceToSquared(STAGE.lens) < 0.5); };
  act.idle = kind !== 5 ? calm : { loop: true, f: (t, P) => { const tonight = ACT.tonight('wait'); if (!R.ready() || (!body.talks() && !tonight)) { calm.f(t, P); return; } if (!body.talks()) { P.move('own', 1, 0, 0); P.move('stance', 1, 0, 0); const n = visited() ? 'hears' : 'wait'; if (n !== waits) { waits = n; if (t > 0.1) body.cut(0.5); } ACT.play(n, t); P.raw(ACT); return; } const [say, n] = body.says(); if (n !== said) { said = n; word = t; } P.move('own', 1, 0, 0); P.move('stance', 1, 0, 0); const to = say === 'crew' && body.aims(); ACT.play(ACT.knows(say) ? say : 'tell', t - word, 0, to ? { at: [to.clone()] } : null); P.raw(ACT); } };
  if (kind === 5) act.ask = acted('ask'); if (kind === 5) for (const n of OPENING.concat(TOCREW, BITS)) act[n] = { keeps: 2, loop: LOOPS.includes(n), then: THEN[n], passes: true, len: (o) => ACT.lasts(n, o), f: (t, P) => { if (!R.ready()) { old.idle ? old.idle.f(t, P) : CLIPS.idle.f(t, P); return; } P.move('own', 1, 0, 0); ACT.play(n, t, 0, P.o); if (ACT.moving(t)) P.move('gait', 0, 1, 0); P.raw(ACT); P.face('idle'); } }; /* the face goes with what he does (hosts.js) */ const pressed = ['smug', 'happy', 'shock', 'smug', 'smug', 'idle', 'happy', 'idle', 'smug', 'idle', 'smug', 'smug', 'happy', 'idle', 'idle'][k0]; /* down it goes with the mouth shut; then it shows how sure they are */ act.press = Object.assign(acted('press', (t) => (t > 0.42 && t < 1.5 ? pressed : 'idle'), [1.9, 1.9, 1.9, 2, 2, 1.4, 1.9, 2.1, 1.7, 2.2, 1.8, 2.2, 1.9, 2, 2][k0]), { keeps: true });
  for (const [n, f] of [['think', 'think'], ['cheer', 'happy'], ['sad', 'sad'], ['clap', 'happy']]) act[n] = acted(n, f);
  act.glad = acted('glad', 'happy', 3);
  act.panic = list('panic', [P('scared', { c: ['cup', 'cup'], m: k0 % 2 })], 0, { face: 'shock' });
  act.stop = acted('stop', null, 1.4);
  if (kind !== 5 && kind < 13) for (const n in BIG) { const q = BIG[n], was = old[n] || CLIPS[n] || CLIPS.idle; let before = 9; act[n] = { keeps: q.keeps || 2, loop: !!q.loop, then: q.then, passes: q.passes, len: (o) => ACT.lasts(n, o), f: (t, P) => { if (!R.ready()) { was.f(t, P); return; } P.move('own', 1, 0, 0); if (q.hard && t < before && t < 0.1) body.cut(0); /* only on the cut itself: when something else was on top of it until now, we are looking */ before = t; ACT.play(n, t, 0, P.o); P.raw(ACT); P.face(q.face(t)); } }; } // the moments people remember
  if (kind > 12) { // the crew. Whatever they do while a card is up, they do with the card in their hands
    let sign = ''; const SIGN = { signup: 'up', signhold: 'up', signnext: 'up', signtap: 'up', signdrop: 'low', signlow: 'low', signdown: '' }, rest = act.idle; act.idle = { loop: true, f: (t, P) => { sign = ''; if ((!body.carries() && kind !== 13) || !R.ready()) { rest.f(t, P); return; } P.move('own', 1, 0, 0); P.move('stance', 1, 0, 0); ACT.play(body.carries() ? 'carry' : 'board', t); P.raw(ACT); } };
    for (const n of JOBS) act[n] = { loop: ONGOING.includes(n), keeps: 2, len: (o) => ACT.lasts(n, o), f: (t, P) => { if (!R.ready()) { CLIPS.idle.f(t, P); return; } P.move('own', 1, 0, 0); ACT.play(n, t, 0, Object.assign({ carries: body.carries() }, P.o)); P.raw(ACT); P.face('idle'); } };
    for (const n in CREWED) act[n] = { loop: n === 'signhold' || n === 'signlow', keeps: 2, then: CREWED[n], len: n === 'signhold' || n === 'signlow' ? 0 : () => ACT.lasts(n, null), f: (t, P) => { if (!R.ready()) { CLIPS.idle.f(t, P); return; } P.move('own', 1, 0, 0); if (n === 'signhold' || n === 'signlow') P.move('stance', 1, 0, 0); const was = sign; ACT.play(n, t, 0, { sign: was, carries: body.carries() }); if (n in SIGN) sign = SIGN[n]; P.raw(ACT); P.face('idle'); } };
  }
  act.laugh = Object.assign(acted('laugh', kind === 5 ? 'smug' : 'happy'), { len: 2.6 }); // on and on as the base movement, once as a shot
  act.point = kind !== 5 ? acted('point', null, 2.4) : once('point', P(k0 === 5 ? 'there' : 'there2', { a: k0 === 5 ? 0.45 : 0.15, v: k0 === 5 ? 1 : 1.15, c: ['easy', 'point'], w: 0.35 }), 1.3); act.tada = once('tada', P('both', { a: 0.15, c: ['open', 'open'] }), 1.5, 'happy'); act.wave = once('wave', P('hello', { a: 0.12, v: 1.1, c: ['easy', 'open'] }), 1.5, 'happy');
  if (kind < 13) for (const n in TOYS) if (ACT.knows(n) && (kind !== 5 || n === 'dance' || n === 'dizzy')) { const q = TOYS[n], was = old[n] || CLIPS[n]; act[n] = { loop: !!q.loop, len: q.len, f: (t, P) => { if (!R.ready()) { was.f(t, P); return; } P.move('own', 1, 0, 0); ACT.play(n, t, 0, P.o); P.raw(ACT); if (q.face) P.face(q.face); } }; } // what a button brings out in them between two questions, and what the lifts do to them
  if (kind === 5) for (const n of ['point', 'tada', 'wave', 'glad', 'laugh', 'panic', 'stop']) { const was = act[n], tonight = acted(n, 'idle'); act[n] = Object.assign({}, was, { len: was.len ? () => (R.ready() && ACT.tonight(n) ? ACT.lasts(n, null) : was.len) : was.len, f: (t, P) => (R.ready() && ACT.tonight(n) ? tonight : was).f(t, P) }); } // what depends on the evening he is having (plays-vic.js)
  return act;
}
