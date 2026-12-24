// The big moments are acted, not only recorded: clapping, being right, being wrong, thinking. Short arms, big heads and a sofa three metres away need more than a real person does.
// A scene (plays.js) is a row of poses in time. Between them everything runs on smooth curves, hips first, then chest, head, arms, hands and fingers last; wrists trail behind and flick; underneath goes the weight shift of a recording (mocap.js).
// Where a hand touches something (the other palm, chin, temple, face, podium, hip) the place is worked out on this very body, so that it really does.
import * as T from '../vendor/three.js';
import { PLAYS } from './plays.js';

const V = () => new T.Vector3(), Q = () => new T.Quaternion(), s = Math.sin, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (x) => { const u = clamp(x, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); }, SIDES = [['L', 1], ['R', -1]], X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), ID = Q();
// Shapes of a hand: how far the fingers are bent at the knuckles and further out, the same for the index finger, then the thumb: towards the fingers, and across the palm (below 0: away). In radians
export const HAND = {
  easy: [0.36, 0.55, 0.20, 0.42, 0.22, 0.62], open: [0.04, 0.12, 0.00, 0.08, 0.00, -0.12], fist: [1.52, 1.92, 1.48, 1.92, 0.55, 1.05], point: [1.25, 1.60, 0.02, 0.06, 0.45, 0.90],
  chin: [1.15, 1.35, 0.92, 1.15, 0.05, 0.25], clap: [0.05, 0.16, 0.01, 0.12, 0.05, 0.05], pat: [0.17, 0.26, 0.10, 0.20, 0.08, 0.12], clasp: [0.55, 0.62, 0.45, 0.55, 0.15, 0.20], hip: [0.48, 0.72, 0.38, 0.58, 0.10, -0.10], cup: [0.34, 0.40, 0.26, 0.34, 0.20, 0.35], head: [0.24, 0.34, 0.16, 0.26, 0.00, -0.15],
  flat: [0.00, 0.03, -0.03, 0.00, -0.08, -0.35], splay: [-0.10, 0.02, -0.14, -0.02, -0.15, -0.55], limp: [0.62, 0.70, 0.42, 0.60, 0.30, 0.55], pinch: [0.75, 0.70, 0.52, 0.66, 0.35, 0.95], tap: [1.05, 1.25, 0.34, 0.34, 0.30, 0.60],
};
// parts of a pose: how many numbers, and how much later than the hips they follow (seconds)
const PART = { hips: [3, 0], turn: [3, 0.01], str: [1, 0.02], bob: [1, 0], back: [3, 0.035], head: [3, 0.075], s: [2, 0.045], '': [3, 0.065], e: [3, 0.05], n: [4, 0.1], g: [6, 0.1], o: [3, 0.03] }, NEUTRAL = { hips: [0, 0, 0], turn: [0, 0, 0], str: [0], bob: [0], back: [0, 0, 0], head: [0, 0, 0], s: [0, 0], '': [0.14, -0.93, 0.15], e: [0.4, -0.1, -1], n: [-1, 0, -0.35, 0.1], g: HAND.easy, o: [0, 0, 0] };
const partOf = (n) => (/^[a-z]?[LR]$/.test(n) ? n.slice(0, -1) : n), FLIP = { hips: [0], turn: [1, 2], back: [1, 2], head: [1, 2] };

/** a smooth curve through points in time that never swings past them (what swings past is written down as a pose of its own) */
function curve(keys) {
  const n = keys.length, k = keys[0][1].length, d = keys.map(() => new Array(k).fill(0));
  for (let j = 0; j < k; j++) for (let i = 1; i < n - 1; i++) { const h0 = keys[i][0] - keys[i - 1][0], h1 = keys[i + 1][0] - keys[i][0], a = (keys[i][1][j] - keys[i - 1][1][j]) / h0, b = (keys[i + 1][1][j] - keys[i][1][j]) / h1; d[i][j] = a * b <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b); }
  return (t, out) => {
    let i = n - 1; while (i > 0 && t < keys[i][0]) i--; if (i === n - 1 || t <= keys[0][0]) { const v = keys[i][1]; for (let j = 0; j < k; j++) out[j] = v[j]; return out; }
    const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u, a = keys[i][1], b = keys[i + 1][1]; for (let j = 0; j < k; j++) out[j] = (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * d[i][j] + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * d[i + 1][j]; return out;
  };
}
/** a hand swings round its shoulder, it does not cut across in front of the face */
const A4 = [0, 0, 0, 0], arc = (f) => (t, out) => { f(t, A4); const k = A4[3] / (Math.hypot(A4[0], A4[1], A4[2]) || 1); for (let i = 0; i < 3; i++) out[i] = A4[i] * k; return out; };
/** poses in time → a curve for every part. m: the other way round (left hand for right hand) */
function rehearse(scene, m) {
  const by = {}, touch = { L: [], R: [] }, cues = [], looks = [], put = (n, t, v) => { const l = by[n] || (by[n] = []); if (l.length && t - l[l.length - 1][0] < 1e-3) l.pop(); l.push([t, v]); };
  for (const [t, p] of scene.keys) for (const n0 in p) {
    const S = /[LR]$/.test(n0) ? n0.slice(-1) : '', S2 = m ? (S === 'L' ? 'R' : S === 'R' ? 'L' : '') : S, part = partOf(n0), n = (S ? n0.slice(0, -1) : n0) + S2; let v = p[n0];
    if (n0 === 'cue') cues.push([t, v]); else if (n0 === 'look') looks.push([t, v]); else if (S && part === 'c') touch[S2].push([t, v]); else { if (part === 'g') v = HAND[v]; else if (typeof v === 'number') v = [v]; if (m && FLIP[part]) { v = v.slice(); for (const i of FLIP[part]) v[i] = -v[i]; } put(n, t, v); }
  }
  const short = (l, T) => { for (let i = l.length - 1; i > 0; i--) if (l[i][0] - l[i - 1][0] > T * 1.2) l.splice(i, 0, [l[i][0] - T, l[i - 1][1]]); }; for (const n in by) if (/^g/.test(n)) short(by[n], 0.24); // fingers change their shape quickly, whenever the next pose begins
  const run = {}; for (const n in by) { const p = partOf(n); if (by[n][0][0] > 0) by[n].unshift([0, NEUTRAL[p]]); run[n] = p ? curve(by[n]) : arc(curve(by[n].map(([t, v]) => { const r = Math.hypot(v[0], v[1], v[2]); return [t, [v[0] / r, v[1] / r, v[2] / r, r]]; }))); }
  const hold = { L: {}, R: {} }; for (const S of ['L', 'R']) { const l = touch[S]; if (!l.length) continue; if (l[0][0] > 0) l.unshift([0, '']); short(l, 0.4); for (const name of new Set(l.map((x) => x[1]).filter(Boolean))) hold[S][name] = curve(l.map(([t, x]) => [t, [x === name ? 1 : 0]])); }
  return { run, hold, cues, looks, m, len: scene.len, claps: scene.claps || null, next: scene.next };
}

/**
 * body: {rest, bones, cut(T), top(), place(): the actor's own group}; kit: what mocap.js knows about this body: {tr(): its measures, under(clock): the recorded weight shift, out(p, chestY, chestZ, d, pad), beside(p, d)}
 * raw: what people.js asks every frame, like the recorded R in mocap.js. play(name): sets the time of a performance, by the clip's own clock
 */
export function acting(kind, body, kit) {
  const mine = PLAYS[kind] || PLAYS[5], now = {}, W = { L: {}, R: {} }, on = { name: '', scene: null, t: 0, at: 0, last: 0, n: 0 }, had = {}, raw = { acted: true, miss: [0, 0], curl: [HAND.easy.slice(), HAND.easy.slice()], steady: 0, cue: '', cueT: 0, look: '', side: 1, nodY: 0, nodP: 0, yaw: 0, dt: 0.016, t: 0 };
  for (const p in PART) { if (p === 's' || p === '' || p === 'e' || p === 'n' || p === 'g' || p === 'o') for (const S of ['L', 'R']) now[p + S] = NEUTRAL[p].slice(); else now[p] = NEUTRAL[p].slice(); }
  const E1 = V(), E2 = V(), E3 = V(), E6 = V(), S0 = V(), TO = V(), DIR = V(), POLE = V(), PO = V(), FF = V(), NN = V(), BX = V(), BY = V(), BZ = V(), AX = V(), mid = V(), HAND_AT = [V(), V()], was = [V(), V()], drag = [V(), V()], dragV = [V(), V()], elbow = V(), M4 = new T.Matrix4(), HQ = Q(), qa = Q(), qf = Q(), qh = Q(), q1 = Q(), q2 = Q(), q3 = Q(), q4 = Q(), EU = new T.Euler(), aside = [0, 0], push = [V(), V()]; let nod = 0, nodV = 0, lastY = 0, fresh = 0;
  const turn = (q, a, k) => q.setFromEuler(EU.set(a[0] * k, a[1] * k, -a[2] * k, 'YXZ')), b = body.bones, rest = body.rest;

  // ---- time
  /** where the others stand: 1 to the left (seen from this person), -1 to the right */
  const rivals = () => { const g = body.place(), x = g ? g.position.x : 0; return Math.abs(x) > 0.2 ? -Math.sign(x) : Math.random() < 0.5 ? 1 : -1; };
  const open = (n) => { const list = mine[on.name], i = n < list.length && !list.any ? n : (list.again || 0) + Math.floor(Math.random() * (list.length - (list.again || 0))), j = i === had[on.name] && (list.any || n >= list.length) ? (list.again || 0) + ((i - (list.again || 0) + 1) % (list.length - (list.again || 0))) : i, sc = list[j](Math.random, kind); had[on.name] = j; raw.side = sc.fix ? 1 : rivals(); on.scene = rehearse(sc, (raw.side < 0) !== !!sc.other); };
  raw.knows = (name) => !!mine[name];
  /** t: seconds since it began; skip: how much of the beginning is left out */
  raw.play = (name, t, skip = 0) => {
    if (on.name !== name || t < on.last || t - on.last > 0.6) { on.name = name; on.n = 0; on.at = t - skip; open(0); fresh = 2; } on.last = t; let u = t - on.at;
    if (u >= on.scene.len) { on.at += on.scene.len; u = t - on.at; open(++on.n); body.cut(0.62); } const C = on.scene.claps, g = C && body.place(), f = g && g.userData.clap; if (f) for (const c of C.at) if (c.t > on.t && c.t <= u) f(c.a); /* palms that meet can be heard */ on.t = u;
  };

  // ---- pictures
  raw.trunk = (clock) => {
    raw.dt = clamp(clock - raw.t, 0.001, 0.1); raw.t = clock; const t = on.t, P = on.scene, dt = raw.dt; for (const n in now) { const p = partOf(n), f = P.run[n]; if (f) f(t - PART[p][1], now[n]); else { const v = NEUTRAL[p]; for (let i = 0; i < v.length; i++) now[n][i] = v[i]; } }
    for (const S of ['L', 'R']) { for (const k in W[S]) W[S][k] = 0; for (const k in P.hold[S]) { P.hold[S][k](t - PART[''][1], AX1); W[S][k] = AX1[0]; } }
    raw.cue = ''; for (const c of P.cues) if (t >= c[0]) { raw.cue = c[1]; raw.cueT = t - c[0]; } raw.look = ''; for (const c of P.looks) if (t >= c[0]) { raw.look = c[1]; if (c[1] === 'side' && kind !== 5 && t - c[0] > GLANCE) raw.look = P.claps ? 'lens' : ''; } // a glance at the others is short; the picture is in front
    raw.yaw = now.turn[1] + now.back[1] + now.head[1]; const U = kit.under(clock), H = now.hips, bo = now.bob[0], w = 2 * Math.PI * (P.beat || 2.7) * t, br = s(clock * 1.7 + kind), len = Math.abs(rest.foreL.y) + Math.abs(rest.handL.y), sc = len / 0.47;
    b.hips.position.set(rest.hips.x + U.h.x * 0.8 + H[0] * sc, rest.hips.y + U.h.y - 0.006 + H[1] * sc - bo * 0.022 * (1 + Math.cos(w)), rest.hips.z + U.h.z * 0.8 + H[2] * sc);
    b.hips.quaternion.slerpQuaternions(ID, U.q[0], 0.8).multiply(turn(q1, now.turn, 1)); const yaw = 2 * Math.atan2(b.hips.quaternion.y, b.hips.quaternion.w);
    b.spine.quaternion.slerpQuaternions(ID, U.q[1], 0.8).multiply(turn(q1, now.back, 0.5)).multiply(q2.setFromAxisAngle(X, 0.01 * br)); b.chest.quaternion.slerpQuaternions(ID, U.q[2], 0.8).multiply(turn(q1, now.back, 0.5)).multiply(q2.setFromAxisAngle(X, -0.022 * br + bo * 0.03 * Math.cos(w - 0.7)));
    // squash and stretch: the back really gets a little shorter and longer
    const st = now.str[0] - 0.12 * bo * Math.cos(w); b.spine.position.y = rest.spine.y * (1 + 0.16 * st); b.chest.position.y = rest.chest.y * (1 + 0.2 * st); b.neck.position.y = rest.neck.y * (1 + 0.1 * st);
    { const vy = (b.hips.position.y + 0.3 * st * 0.1 - lastY) / dt; lastY = b.hips.position.y + 0.3 * st * 0.1; const to = fresh > 0 ? 0 : clamp(vy * 0.32, -0.3, 0.3), h = Math.min(dt, 0.04); nodV += (190 * (to - nod) - 13 * nodV) * h; nod += nodV * h; } // the head is heavy: it comes up after the body and nods when that stops
    b.neck.quaternion.copy(turn(q1, now.head, 0.4)).multiply(q2.setFromAxisAngle(X, 0.4 * nod + 0.008 * br)); b.head.quaternion.copy(turn(q1, now.head, 0.6)).multiply(q2.setFromAxisAngle(X, 0.6 * nod + bo * 0.035 * Math.cos(w - 1.3) + 0.01 * br));
    for (const [S, d] of SIDES) {
      const a = now[S], r = Math.hypot(a[0], a[1], a[2]) || 1, e = Math.acos(clamp(-a[1] / r, -1, 1)), q = now['s' + S], up = -0.17 + 0.5 * soft((e - 0.5) / 2.3) + q[0] + 0.02 * br; b['clav' + S].quaternion.setFromAxisAngle(Z, d * up).multiply(q1.setFromAxisAngle(Y, -d * q[1]));
      b['leg' + S].quaternion.setFromAxisAngle(Y, d * 0.18 - yaw); b['shin' + S].quaternion.identity(); b['foot' + S].quaternion.set(0, d * 0.03, 0, 1).normalize();
    }
  };
  const AX1 = [0], GLANCE = 1.4;
  /** Applause is patting, not hitting. Half the room between the palms at time t: they rest on each other for a moment, part softly, and come back slowing down all the way, so that nothing ever stops short. After the last one they stay together */
  function gapAt(t) { const C = on.scene.claps, l = C.at; let i = l.length - 1; while (i >= 0 && t < l[i].t) i--; if (i === l.length - 1 || (i >= 0 && t <= l[i].t + C.hold)) return 0; const a = i >= 0 ? l[i].t + C.hold : l[0].t - 0.42, u = clamp((t - a) / (l[i + 1].t - a), 0, 1), w = s(Math.PI * Math.pow(u, 0.86)); return l[i + 1].g * w * w; }
  /** the resting hand gives a little when the other one arrives, and comes back */
  function giveAt(t) { let g = 0; for (const c of on.scene.claps.at) { const a = (t - c.t + 0.03) / 0.3; if (a > 0 && a < 1) { const w = s(Math.PI * Math.pow(a, 0.7)); g += c.a * w * w; } } return g; }

  /** the bones of the hand lie along f (the fingers), the real palm (measured, not quite sideways) towards n */
  const lay = (f, n, d) => { BY.copy(f).normalize().negate(); BX.copy(n).multiplyScalar(-d).addScaledVector(BY, d * BY.dot(n)).normalize(); BZ.crossVectors(BX, BY); HQ.setFromRotationMatrix(M4.makeBasis(BX, BY, BZ)); const p = kit.tr().normal; return HQ.multiply(q4.setFromAxisAngle(Y, d * Math.atan(p[2] / p[0]))); };
  // the head as it will be once it has followed the eyes (people.js turns it after the arms are done)
  const headed = (v, far) => { v.applyQuaternion(q4.setFromAxisAngle(X, raw.nodP)).applyQuaternion(b.head.quaternion).applyQuaternion(q4.setFromAxisAngle(Y, raw.nodY * 0.5)); if (far) v.add(b.head.position); v.applyQuaternion(b.neck.quaternion).applyQuaternion(q4.setFromAxisAngle(Y, raw.nodY * 0.34)); return far ? v.add(b.neck.position) : v; };
  const down = (p) => p.applyQuaternion(b.chest.quaternion).add(b.chest.position).applyQuaternion(b.spine.quaternion).add(b.spine.position).applyQuaternion(b.hips.quaternion).add(b.hips.position), upAgain = (p) => p.sub(b.hips.position).applyQuaternion(q4.copy(b.hips.quaternion).invert()).sub(b.spine.position).applyQuaternion(q4.copy(b.spine.quaternion).invert()).sub(b.chest.position).applyQuaternion(q4.copy(b.chest.quaternion).invert());
  /** where the tip of the index finger is, seen from the wrist, with the fingers bent as g says */
  const tip = (g, d, out) => { const t = kit.tr(), p = t.normal; AX.set(0, -1, 0).cross(E6.set(p[0] * d, p[1], p[2])).normalize(); out.set(t.idx[2][0] * d, t.idx[2][1], t.idx[2][2]).applyQuaternion(q4.setFromAxisAngle(AX, g[3])).add(E6.set(t.idx[1][0] * d, t.idx[1][1], t.idx[1][2])).applyQuaternion(q4.setFromAxisAngle(AX, g[2])); return out.add(E6.set(t.idx[0][0] * d, t.idx[0][1], t.idx[0][2])); };
  /** the middle of the palm's skin, seen from the wrist. k: further along towards the fingers (metres) */
  const palm = (d, out, k = 0) => { const t = kit.tr(), p = t.normal; return out.set(0, -t.palm * 0.95 - k, 0).add(E6.set(p[0] * d, p[1], p[2]).multiplyScalar(t.thick)); };
  /** something of the hand (tip or palm, in WHAT) goes to the point in TO; PO: which way the elbow points; HQ: how the hand lies. Everything in the chest's space */
  const WHAT = V(), O = V();
  const place = (name, i, S, d, len) => {
    const t = kit.tr(), o = now['o' + S], g = now['g' + S], eye = rest.eye; O.set(o[0] * d, o[1], o[2]);
    if (name === 'clap') { // one hand rests in the air, the other one pats onto it, across it and a little cupped; the elbows stay where they are
      const C = on.scene.claps, over = on.scene.m ? d < 0 : d > 0, f = over ? 1 : -1, gap = 2 * gapAt(on.t) * (over ? 1 - C.share : C.share), give = giveAt(on.t), ca = Math.cos(C.turn), sa = s(C.turn) * raw.side, tu = (v) => { const x = v.x; v.x = x * ca + v.z * sa; v.z = v.z * ca - x * sa; return v; };
      NN.set(-d * Math.cos(C.tilt), -f * s(C.tilt), 0); FF.set(-d * C.point, C.up + f * C.cross, Math.sqrt(Math.max(0.05, 1 - C.up * C.up))); FF.addScaledVector(NN, -FF.dot(NN)).normalize();
      O.copy(NN).multiplyScalar(-gap + f * 0.011 * give).add(E6.set(0, (over ? 0.12 : 0) * gap - 0.006 * give, -0.12 * gap)); if (over && C.slip) O.addScaledVector(FF, C.slip * s(on.t * 5.3 + 1.7 * s(on.t * 2.1)));
      TO.set(C.c[0] * raw.side * len + 0.01 * s(on.t * 1.9 + kind), C.c[1] * len + 0.008 * s(on.t * 1.3), C.c[2] * len).add(O); FF.addScaledVector(NN, -C.flick * speedAt(on.t - 0.035) * (over ? 1 : 0.2) + 0.05 * give).normalize(); NN.addScaledVector(FF, -FF.dot(NN)).normalize(); // the fingers arrive a little after the palm and leave a little after it
      tu(TO).add(mid); lay(tu(FF), tu(NN), d); palm(d, WHAT, over ? C.finger || 0 : 0); PO.set(d * C.elbow, -0.92, -0.2); return;
    }
    if (name === 'desk' && !body.desk()) name = 'hip'; // nothing there to lean on: some games have no podiums
    if (name === 'desk') { TO.set(d * 0.2, body.top() + 0.004, 0.41).add(O); FF.set(-d * 0.22, 0, 1); NN.set(0, -1, 0); for (const q of [FF, NN]) { q.applyQuaternion(q4.copy(b.hips.quaternion).multiply(b.spine.quaternion).multiply(b.chest.quaternion).invert()); } upAgain(TO); lay(FF, NN, d); palm(d, WHAT); PO.set(d * 0.9, -0.2, -0.5); return; }
    if (name === 'hip') { const y = rest.hips.y + 0.1, r = t.R[clamp(Math.round((y - t.y0) / 0.04), 0, 21)]; TO.set(d * (r[0] + (kind === 5 ? 0.012 : 0.003)), 0.1, (r[1] + r[2]) / 2 + 0.01).add(O); FF.set(-d * 0.42, -0.42, 0.8); NN.set(-d * 0.9, 0, -0.42); q1.copy(b.spine.quaternion).multiply(b.chest.quaternion).invert(); FF.applyQuaternion(q1); NN.applyQuaternion(q1); TO.applyQuaternion(b.hips.quaternion).add(b.hips.position); upAgain(TO); lay(FF, NN, d); palm(d, WHAT, -0.02); PO.set(d, 0.1, -0.55); return; }
    if (name === 'belly' || name === 'heart' || name === 'across') { // flat on the front of the body; across: below the other elbow
      const y = name === 'belly' ? mid.y - len * 0.62 : name === 'heart' ? mid.y - len * 0.16 : Math.min(elbow.y - 0.05, mid.y - len * 0.48), r = t.R[clamp(Math.round((y + t.up - t.y0) / 0.04), 0, 21)], x = name === 'heart' ? -d * 0.05 : name === 'across' ? -d * 0.05 : d * 0.03;
      TO.set(x, y, r[1] - t.fwd + 0.004).add(O); FF.set(-d * 0.95, name === 'heart' ? 0.3 : 0.08, name === 'across' ? -0.1 : 0.05); NN.set(0, 0.04, -1); lay(FF, NN, d); palm(d, WHAT); PO.set(d * 0.8, -0.55, 0); return;
    }
    if (name === 'clasp') { // one hand in the other, in front of the body; o says how high
      const y = mid.y - len * 0.6 + o[1], r = t.R[clamp(Math.round((y + t.up - t.y0) / 0.04), 0, 21)], over = d > 0 === !on.scene.m; TO.set(-d * 0.012, y, Math.max(r[1] - t.fwd + 0.05, 0.36 * len) + (over ? 0.022 : -0.008) + o[2]); FF.set(-d * 0.86, over ? -0.38 : -0.1, 0.28); NN.set(-d * 0.1, 0.25, -0.95); lay(FF, NN, d); palm(d, WHAT, 0.012); PO.set(d * 0.75, -0.7, -0.25); return;
    }
    // on the head
    if (name === 'chin') { FF.set(-d * 0.5, 0.82, 0.12); NN.set(-d * 0.25, 0.28, -0.93); TO.set(d * 0.012, t.chin[0] - 0.006, t.chin[1] - 0.02).add(O); WHAT.set(0, -t.palm * 1.02, 0).add(E6.set(t.normal[0] * d, 0, t.normal[2]).multiplyScalar(t.thick * 1.3)); PO.set(d * 0.12, -0.9, 0.42); }
    else if (name === 'stroke') { FF.set(-d * 0.62, 0.74, 0.1); NN.set(-d * 0.3, -0.1, -0.95); TO.set(-d * 0.018, t.chin[0] + 0.02, t.chin[1] + 0.012).add(O); tip(g, d, WHAT); PO.set(d * 0.25, -0.92, 0.3); }
    else if (name === 'mouth') { FF.set(-d * 0.5, 0.86, 0.0); NN.set(-d * 0.2, 0, -0.98); TO.set(-d * 0.004, (t.chin[0] + eye.y) * 0.5 - 0.022, t.lip + 0.006).add(O); tip(g, d, WHAT); PO.set(d * 0.3, -0.92, 0.25); }
    else if (name === 'bridge') { FF.set(-d * 0.9, 0.42, 0.02); NN.set(-d * 0.12, -0.3, -0.94); TO.set(d * 0.012, eye.y + 0.002, t.brow + 0.016).add(O); tip(g, d, WHAT); PO.set(d * 0.75, -0.62, 0.2); }
    else if (name === 'brow') { FF.set(-d * 0.5, 0.85, -0.05); NN.set(-d * 0.25, -0.1, -0.96); TO.set(d * 0.006, eye.y + 0.03, t.brow + 0.008).add(O); tip(g, d, WHAT); PO.set(d * 0.4, -0.88, 0.3); }
    else if (name === 'temple') { FF.set(-d * 0.55, 0.8, -0.22); NN.set(-d * 0.72, -0.5, -0.5); TO.set(d * (t.temple + 0.003), eye.y + 0.035, eye.z - 0.05).add(O); tip(g, d, WHAT); PO.set(d * 0.75, -0.6, 0.3); }
    else if (name === 'crown') { FF.set(-d * 0.62, 0.52, -0.58); NN.set(-d * 0.5, -0.8, -0.25); TO.set(d * (t.hair * 0.72), eye.y + 0.135, eye.z - 0.12).add(O); tip(g, d, WHAT); PO.set(d * 0.95, -0.1, 0.3); }
    else if (name === 'neck') { FF.set(-d * 0.55, 0.12, -0.82); NN.set(-d * 0.8, -0.1, 0.5); TO.set(d * 0.075, eye.y - 0.17, eye.z - 0.16).add(O); palm(d, WHAT, 0.02); PO.set(d, 0.12, 0.08); }
    else if (name === 'cheek') { FF.set(-d * 0.1, 0.97, -0.2); NN.set(-d * 0.82, 0.05, -0.55); TO.set(d * (t.temple * 0.86), eye.y - 0.055, eye.z - 0.012).add(O); palm(d, WHAT, 0.01); PO.set(d * 0.45, -0.85, 0.3); }
    else { FF.set(-d * 0.26, 0.96, 0.02); NN.set(-d * 0.1, 0.02, -1); TO.set(d * 0.045, eye.y - 0.002, t.brow + 0.004).add(O); palm(d, WHAT, 0.012); PO.set(d * 0.55, -0.8, 0.35); } // face: both hands over the eyes
    lay(headed(FF), headed(NN), d); headed(TO, 1);
  };
  const speedAt = (t) => Math.tanh((gapAt(t - 0.015) - gapAt(t + 0.015)) / 0.03 / 0.45);
  /** a hand bends on its forearm up to a certain angle: free at first, then ever more slowly */
  const limit = (q, m) => { q3.set(0, q.y, 0, q.w).normalize(); q4.copy(q3).invert(); q.multiply(q4); const a = 2 * Math.acos(clamp(Math.abs(q.w), 0, 1)), m0 = m * 0.72; if (a > m0) { q4.identity(); q.slerp(q4, 1 - (m0 + (m - m0) * Math.tanh((a - m0) / (m - m0))) / a); } return q.multiply(q3); };
  /** no upper arm turns about itself further than its sleeve can bear. Hanging or forwards it comes from below, raised it comes by way of the side */
  const untwist = (cq, d) => {
    q4.copy(cq).invert(); q3.copy(q4).multiply(qa); E6.set(0, -1, 0).applyQuaternion(q3); const w = soft((Math.acos(clamp(-E6.y, -1, 1)) - 1.2) / 1.2); q1.setFromUnitVectors(BX.set(0, -1, 0), E6); if (w > 0) { q2.setFromUnitVectors(BX.set(d, 0, 0), E6).multiply(q4.setFromAxisAngle(Z, d * Math.PI / 2)); if (w < 1) q1.slerp(q2, w); else q1.copy(q2); }
    q1.invert().multiply(q3); if (q1.w < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w); const a = 2 * Math.atan2(q1.y, q1.w), m = 0.7, k = Math.abs(a) > m ? Math.sign(a) * (m + 0.35 * Math.tanh((Math.abs(a) - m) / 0.35)) : a; if (k !== a) qa.multiply(q4.setFromAxisAngle(Y, k - a));
  };
  raw.arms = () => {
    const t = kit.tr(), dt = raw.dt, e = fresh > 0 ? 1 : 1 - Math.exp(-dt * 18), first = (W.L.across || 0) > 0.01 ? 1 : 0; mid.copy(b.clavL.position).add(b.clavR.position).multiplyScalar(0.5); mid.y += rest.armL.y; // whose elbow the other hand holds comes first
    for (const n of [first, 1 - first]) {
      const [S, d] = SIDES[n], l1 = Math.abs(rest['fore' + S].y), l2 = Math.abs(rest['hand' + S].y), len = l1 + l2, cl = b['clav' + S], a = now[S], el = now['e' + S], pn = now['n' + S], w = W[S], bo = now.bob[0]; S0.copy(rest['arm' + S]).applyQuaternion(cl.quaternion).add(cl.position);
      let held = 0; for (const k in w) held += w[k]; held = Math.min(1, held); const lift = clamp((a[1] + 0.3) * 1.2, 0, 1); E1.set(d * a[0], a[1] + bo * lift * 0.055 * Math.cos(2 * Math.PI * (on.scene.beat || 2.7) * on.t - 0.9 - 0.5 * n), a[2]); { const r = E1.length(); if (r > 0.985) E1.multiplyScalar(0.985 / r); } E1.multiplyScalar(len).add(S0); POLE.set(d * el[0], el[1], el[2]).normalize();
      E1.x += 0.006 * s(raw.t * 2.3 + n * 2 + kind); E1.y += 0.006 * s(raw.t * 1.7 + n + kind); E1.z += 0.006 * s(raw.t * 2.9 + n * 3); // nobody is ever quite still
      if (held < 0.99) { // free hands stay out of the hair, the trunk and the podium
        FF.subVectors(E1, S0).normalize().multiplyScalar(t.palm * 1.4).add(E1); aside[n] += (Math.max(kit.beside(FF, d), kit.beside(E1, d)) * (1 - held) - aside[n]) * e; E1.x += d * aside[n]; E2.copy(E1); kit.clear(E1, d, 0.045); E1.sub(E2); push[n].lerp(E1, e); E1.copy(E2).add(push[n]);
        down(E1); const top = body.top(), z = E1.z - 0.15, y = top + 0.09 - E1.y; if (z > 0 && y > 0) { const over = soft((E1.y - top + 0.12) / 0.16); E1.y += y * over * soft(z / 0.1); E1.z += (0.05 * Math.tanh(z / 0.05) - z) * (1 - over); }
        const room = body.room(), in1 = room * 0.75, out = Math.abs(E1.x) - in1; if (out > 0 && room < 2) { const lost = out - (room - in1) * Math.tanh(out / (room - in1)); E1.x -= Math.sign(E1.x) * lost; E1.y += lost * (room < 0.45 ? 0.8 : 0.3 * lift); E1.z += lost * 0.35; } // somebody stands beside them, or a wall of glass: what does not fit to the side goes up and forward, with the elbow bent
        upAgain(E1);
      } else { aside[n] -= aside[n] * e; push[n].multiplyScalar(1 - e); }
      // the hand trails behind the way it goes, and swings on when it stops
      { const D = drag[n], v = dragV[n]; E2.copy(E1); down(E2); E3.subVectors(E2, was[n]).divideScalar(dt).multiplyScalar(-0.16 + 0.11 * clamp(now['g' + S][0] / 1.4, 0, 1)).clampLength(0, 0.75); was[n].copy(E2); if (fresh > 0) { E3.set(0, 0, 0); v.set(0, 0, 0); D.set(0, 0, 0); } const h = Math.min(dt, 0.04); v.addScaledVector(E3.sub(D), 420 * h).multiplyScalar(Math.max(0, 1 - 17 * h)); D.addScaledVector(v, h); }
      const free = E2.copy(E1), pole = E3.copy(POLE), FREE = FR.copy(free), PF = PR.copy(pole); let turns = held > 0.01 ? 3 : 1; ERR.set(0, 0, 0);
      while (turns-- > 0) {
        E1.copy(FREE); POLE.copy(PF); HB.identity(); WB.set(0, 0, 0); let sum = 0; for (const k in w) { if (w[k] < 0.01) continue; place(k, n, S, d, len); sum += w[k]; const q = w[k]; WB.addScaledVector(WHAT, q); WR.copy(WHAT).applyQuaternion(HQ); TO.sub(WR); E1.lerp(TO, q); POLE.lerp(PO.normalize(), q); if (sum - q < 0.01) HB.copy(HQ); else HB.slerp(HQ, q / sum); } WANT.copy(E1); if (sum > 0) WB.divideScalar(sum); E1.addScaledVector(ERR, held);
        if (held > 0.01) { E2.copy(E1); kit.clear(E1, d, 0.03); if (w.clap > 0) E1.lerp(E2, soft((w.clap - 0.1) / 0.7)); }
        // shoulder, elbow, wrist
        DIR.subVectors(E1, S0); let far = DIR.length() || 1e-4; DIR.divideScalar(far); far = clamp(far, Math.abs(l1 - l2) + 0.05, len * 0.995); const A = (l1 * l1 - l2 * l2 + far * far) / (2 * far), h = Math.sqrt(Math.max(0, l1 * l1 - A * A)); POLE.addScaledVector(DIR, -POLE.dot(DIR)); if (POLE.lengthSq() < 0.02) { BX.set(d * 0.5, -0.5, -0.7); POLE.addScaledVector(BX.addScaledVector(DIR, -BX.dot(DIR)), 0.4); } POLE.normalize();
        E2.copy(DIR).multiplyScalar(A).addScaledVector(POLE, h); E6.copy(E2).add(S0); BZ.copy(E6); kit.clear(E6, d, 0.05); { const wide = Math.abs(E6.x) - Math.max(0.38, 0.9 * body.room()); if (wide > 0) E6.x -= Math.sign(E6.x) * wide; } E6.sub(BZ); if (E6.lengthSq() > 1e-6) { POLE.addScaledVector(E6, 6).addScaledVector(DIR, -POLE.dot(DIR)).normalize(); POLE.addScaledVector(DIR, -POLE.dot(DIR)).normalize(); E2.copy(DIR).multiplyScalar(A).addScaledVector(POLE, h); }
        E3.copy(DIR).multiplyScalar(far).sub(E2).normalize(); if (n === first) elbow.copy(E2).add(S0); E2.normalize(); AX.crossVectors(DIR, POLE).normalize(); BY.copy(E2).negate(); BZ.crossVectors(AX, BY); qa.setFromRotationMatrix(M4.makeBasis(AX, BY, BZ)); untwist(cl.quaternion, d); BY.copy(E3).negate(); BZ.crossVectors(AX, BY); qf.setFromRotationMatrix(M4.makeBasis(AX, BY, BZ));
        // the hand: along the forearm, bent, the palm where the pose says, trailing; or as it lies where it touches
        NN.set(d * pn[0], pn[1], pn[2]).addScaledVector(E3, -(d * pn[0] * E3.x + pn[1] * E3.y + pn[2] * E3.z)); if (NN.lengthSq() < 1e-3) NN.set(-d, 0, 0).addScaledVector(E3, d * E3.x); NN.normalize(); FF.copy(E3).multiplyScalar(Math.cos(pn[3])).addScaledVector(NN, s(pn[3])); q1.copy(b.hips.quaternion).multiply(b.spine.quaternion).multiply(b.chest.quaternion).invert(); BX.copy(drag[n]).applyQuaternion(q1); FF.add(BX).normalize(); NN.addScaledVector(FF, -NN.dot(FF)).normalize(); lay(FF, NN, d); if (held > 0.01) HQ.slerp(HB, held);
        q1.copy(qf).invert().multiply(HQ); if (q1.w < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w); const tw = 2 * Math.atan2(q1.y, q1.w), more = tw - clamp(tw, -1.1, 1.1); if (Math.abs(more) > 1e-3) { q2.setFromAxisAngle(Y, more); qf.multiply(q2); q1.premultiply(q2.invert()); } limit(q1, 1.12);
        if (turns > 0) { // the wrist would not bend that far, the arm not reach: how far is what should touch from where it was meant to be? Then a little further that way. From the first moment on and by degrees: switched on half-way it made every hand jump
          qh.copy(qf).multiply(q1); FF.copy(DIR).multiplyScalar(-far).sub(S0).add(WANT).add(BX.copy(WB).applyQuaternion(HB)).sub(BX.copy(WB).applyQuaternion(qh)); ERR.add(FF); raw.miss[n] = held > 0.5 ? FF.length() : 0;
        }
      }
      b['arm' + S].quaternion.copy(cl.quaternion).invert().multiply(qa); b['fore' + S].quaternion.copy(qa).invert().multiply(qf); b['hand' + S].quaternion.copy(q1); const g = now['g' + S], c = raw.curl[n]; for (let i = 0; i < 6; i++) c[i] = g[i];
    }
    if (fresh > 0) fresh--;
  };
  const FR = V(), PR = V(), ERR = V(), WR = V(), WB = V(), WANT = V(), HB = Q(); raw.on = on; raw.W = W; return raw;
}
