// The monkeys of the jungle games: one per player look, the same monkey in five clear colours. body(look, player) → a body for Actor.
// One animal on one skeleton: skin, coat (tribe-fur.js), nose, wet eyes, and a mouth with teeth and tongue (tribe-face.js). Weak TVs get no coat and coarser shapes.
import * as T from '../vendor/three.js';
import { makeRig } from '../rig.js';
import { PLAYER_LOOKS } from '../../shared/brand.js';
import { Part, blob, limb, both, field, sculpt, thin, shells, place, curve } from './tribe-sculpt.js';
import { BUILD, EAR, GAIT, STYLE, crest } from './tribe-gear.js';
import { MOODS as M, nums, mouth } from './tribe-face.js';
import { faceUniforms, skinMat, coatMat, shineMat, eyeMat, mouthMat } from './tribe-fur.js';

/** joint places for one build. The clips assume legs of 2 × 0.28; update() stretches crouches and hops to fit */
function proportions(b) {
  const L = b.leg, t = b.tor, x = 0.128 * Math.pow(b.che, 0.85), y = 0.098 * Math.pow(b.bel[0], 0.6), foot = 0.058 * b.foot;
  return { hips: [0, 2 * L + 0.02 + foot, 0], spine: [0, 0.07 * t, 0], chest: [0, 0.165 * t, 0], neck: [0, 0.12 * t, 0], head: [0, 0.03, 0.02], armL: [x, 0.06 * t, 0], foreL: [0, -b.arm, 0], handL: [0, -b.arm, 0], armR: [-x, 0.06 * t, 0], foreR: [0, -b.arm, 0], handR: [0, -b.arm, 0],
    legL: [y, -0.02, 0], shinL: [0, -L, 0], footL: [0, -L, 0], legR: [-y, -0.02, 0], shinR: [0, -L, 0], footR: [0, -L, 0], tail: [0, 0.03, -0.12 * b.bel[2]], tail2: [0, 0, -0.26], tail3: [0, 0, -0.26], earL: [0.215, 0.27, -0.02], earR: [-0.215, 0.27, -0.02] };
}
const q0 = typeof location === 'undefined' ? '' : location.search, gfx = (/[?&]gfx=(\w+)/.exec(q0) || [])[1], tv = typeof navigator !== 'undefined' && /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast|Android|iPhone|iPad/i.test(navigator.userAgent);
/** weak TV, same test as World: bigger facets, no coat */
const LOW = gfx === 'low' || (gfx !== 'high' && tv);
const EYE = 0.142, ES = 0.46, EX = 0.079, EY = 0.292, EZ = 0.168, BI = [0.032, 0.385, 0.24], BO = [0.125, 0.378, 0.205]; // eyes are modelled large and shown at ES; brows inner and outer end
// joints of our own, inside the shared ones: [parent, x, y, z]
const EXTRA = { tail4: ['tail3', 0, 0, -0.24], tipL: ['earL', 0, 0.24, 0], tipR: ['earR', 0, 0.24, 0], spin: ['head', 0, 0.62, 0], flop: ['head', 0, 0.6, 0] };
for (const [k, d] of [['L', 1], ['R', -1]]) { EXTRA['eye' + k] = ['head', EX * d, EY, EZ]; EXTRA['bin' + k] = ['head', BI[0] * d, BI[1], BI[2]]; EXTRA['bout' + k] = ['head', BO[0] * d, BO[1], BO[2]]; EXTRA['curl' + k] = ['hand' + k, 0, -0.08, 0]; EXTRA['thumb' + k] = ['hand' + k, -0.04 * d, -0.035, 0]; EXTRA['up' + k] = ['head', EX * d, EY, EZ]; EXTRA['low' + k] = ['head', EX * d, EY, EZ]; }

const col = (h) => new T.Color(h), mix = (a, b, k) => a.clone().lerp(b, k), WHITE = col('#ffffff'), INK = col('#130d1c');
function skeleton(look) {
  const b = BUILD, rig = makeRig(proportions(b)), J = Object.assign({}, rig.joints); for (const n in EXTRA) { const [p, x, y, z] = EXTRA[n], g = new T.Group(); g.position.set(x, y, z); J[p].add(g); J[n] = g; }
  J.head.scale.setScalar(b.head); for (const k of ['L', 'R']) for (const n of ['eye', 'up', 'low']) J[n + k].scale.setScalar(ES); return { rig, J, names: Object.keys(J) };
}
/** modelling stance: arms and legs apart so nothing melts together */
function stance(J, on) { const k = on ? 1 : 0; J.armL.rotation.z = 1.25 * k; J.armR.rotation.z = -1.25 * k; J.legL.rotation.z = 0.22 * k; J.legR.rotation.z = -0.22 * k; }

function palette(look) {
  const st = STYLE, m = col(PLAYER_LOOKS[look].color), skin = col(st.skin); return { main: m, light: mix(m, WHITE, 0.16), skin, dark: mix(m, col('#1a1014'), 0.42), hair: m.clone(), extra: WHITE, paw: col(st.paw), iris: col(st.iris), stripe: m, inner: mix(skin, col('#7a4a3c'), 0.35), pad: col(st.pad) };
}

const mirror = (l) => l.map((p) => { const m = Object.assign({}, p, { bone: p.bone.replace(/L$/, 'R') }); if (p.t) { m.a = [-p.a[0], p.a[1], p.a[2]]; m.b = [-p.b[0], p.b[1], p.b[2]]; } else m.c = [-p.c[0], p.c[1], p.c[2]]; return m; });
let paws = null;
/** hands and feet, made once for everybody */
function pawShapes() {
  if (paws) return paws;
  // palm to the back while the arm hangs, thumb on the inside; fingers and thumb bend on joints of their own
  const hand = [blob('handL', [0, -0.052, 0], [0.064, 0.066, 0.042], { k: 0.02, col: 2 }), limb('handL', [0, 0.03, 0], [0, -0.03, 0], 0.036, 0.044, { k: 0.02, col: 2 }), blob('handL', [0.004, -0.058, -0.03], [0.041, 0.036, 0.022], { k: 0.006, col: 5 })];
  [[-0.046, -0.178, 0.029], [0.012, -0.196, 0.031], [0.066, -0.17, 0.028]].forEach(([x, y, q]) => { hand.push(limb('curlL', [x * 0.78, -0.085, 0], [x * 1.12, (y - 0.085) / 2, 0.004], 0.029, 0.027, { k: 0.008, col: 2 }), limb('curlL', [x * 1.12, (y - 0.085) / 2, 0.004], [x * 1.25, y, -0.006], 0.027, q, { k: 0.008, col: 2 }), blob('curlL', [x * 1.25, y - 0.004, -0.022], [0.021, 0.024, 0.017], { k: 0.005, col: 5 })); });
  hand.push(limb('thumbL', [-0.042, -0.03, -0.006], [-0.085, -0.066, -0.014], 0.03, 0.028, { k: 0.014, col: 2 }), limb('thumbL', [-0.085, -0.066, -0.014], [-0.103, -0.105, -0.018], 0.028, 0.031, { k: 0.01, col: 2 }), blob('thumbL', [-0.102, -0.11, -0.035], [0.02, 0.023, 0.015], { k: 0.005, col: 5 }));
  const foot = [limb('footL', [0, 0.0, -0.045], [0.008, -0.01, 0.17], 0.048, 0.058, { k: 0.03, col: 2 }), limb('footL', [0, 0.05, 0], [0, 0, 0], 0.04, 0.05, { k: 0.02, col: 2 }), blob('footL', [0.006, -0.05, 0.13], [0.045, 0.014, 0.045], { k: 0.006, col: 5 })]; [[-0.062, 0.205, 0.042], [0.006, 0.24, 0.045], [0.072, 0.21, 0.04]].forEach(([x, z, q]) => foot.push(blob('footL', [x, -0.012, z], [q, q * 1.08, 0.058], { k: 0.01, col: 2 }), blob('footL', [x, -0.035, z + 0.024], [0.026, 0.02, 0.03], { k: 0.005, col: 5 })));
  const h = LOW ? 0.027 : 0.017, f = LOW ? 0.04 : 0.025, S = (l, c) => thin(sculpt(l, c, 0.012, 0.006), LOW ? 0.32 : 0.62); return (paws = { hands: [S(hand, h), S(mirror(hand), h)], feet: [S(foot, f), S(mirror(foot), f)] });
}
function trunk(bind, b) {
  const at = (j, x, y, z) => { const v = new T.Vector3(x, y, z).applyMatrix4(bind[j]); return [v.x, v.y, v.z]; }, O = (j) => at(j, 0, 0, 0), A = (j, x, y, z, r, o) => blob(j, at(j, x, y, z), r, o), [bx, by, bz] = b.bel, c = b.che, t = b.tor, w = b.thick, L = b.leg, F = b.arm;
  const torso = [A('hips', 0, 0.045 * by, 0.02 * (bz - 1), [0.168 * bx, 0.15 * by * Math.sqrt(t), 0.148 * bz], { k: 0.1 }), A('spine', 0, 0.08 * t, 0, [0.145 * (bx + c) / 2, 0.14 * t, 0.125 * (bz + c) / 2], { k: 0.1 }), A('chest', 0, 0.03 * t, 0, [0.138 * c, 0.115 * t, 0.112 * Math.pow(c, 0.8)], { k: 0.09 }), limb('neck', at('chest', 0, 0.06 * t, 0), at('neck', 0, 0.12, 0.02), 0.085 * Math.sqrt(c), 0.092, { k: 0.06 }),
    A('hips', 0, 0.05 * by, 0.053 * bz, [0.125 * bx, 0.128 * by, 0.112 * bz], { col: 1, k: 0.03 }), A('chest', 0, -0.02 * t, 0.045 * c, [0.092 * c, 0.135 * t, 0.082 * Math.pow(c, 0.7)], { col: 1, k: 0.04 }), limb('chest', at('chest', 0, 0.05, 0.07 * c), at('chest', 0, -0.06, 0.125 * c), 0.06, 0.012, { col: 1, k: 0.04 })];
  const limbs = both([limb('armL', O('armL'), O('foreL'), 0.058 * w, 0.037 * w, { k: 0.05 }), limb('foreL', O('foreL'), at('foreL', 0, -F * 0.75, 0), 0.037 * w, 0.041 * w, { k: 0.02 }), limb('foreL', at('foreL', 0, -F * 0.58, 0), at('foreL', 0, -F + 0.03, 0), 0.04 * w, 0.04 * w + 0.028, { k: 0.03, col: 3 }),
    limb('legL', at('legL', 0.01, 0, -0.005), at('legL', 0, -L * 0.5, 0), 0.105 * Math.sqrt(w * bx), 0.064 * w, { k: 0.05 }), limb('legL', at('legL', 0, -L * 0.5, 0), O('shinL'), 0.064 * w, 0.044 * w, { k: 0.02 }), limb('shinL', O('shinL'), at('shinL', 0, -L * 0.78, 0), 0.044 * w, 0.04 * w, { k: 0.02 }), limb('shinL', at('shinL', 0, -L * 0.6, 0), at('shinL', 0, -L + 0.05, 0), 0.04 * w, 0.04 * w + 0.03, { k: 0.03, col: 3 })]);
  return thin(sculpt(torso.concat(limbs), LOW ? 0.055 : 0.038, 0.03, 0.01), LOW ? 0.38 : 0.46);
}
const skull = () => [ // a round braincase, a brow, a bare heart-shaped face and a muzzle that comes well forward
  blob('head', [0, 0.315, -0.045], [0.218, 0.2, 0.22], { k: 0.08 }), blob('head', [0, 0.2, -0.03], [0.185, 0.15, 0.18], { k: 0.09 }), limb('head', [-0.1, 0.365, 0.125], [0.1, 0.365, 0.125], 0.058, 0.058, { k: 0.05 }),
  ...both([blob('head', [0.135, 0.175, 0.045], [0.095, 0.115, 0.115], { k: 0.07 }), blob('head', [EX, EY + 0.004, 0.13], [0.088, 0.082, 0.082], { k: 0.022, col: 2 }), blob('head', [0.066, 0.2, 0.13], [0.078, 0.07, 0.085], { k: 0.03, col: 2 }), limb('head', [0.19, 0.16, 0.0], [0.235, 0.07, 0.01], 0.06, 0.02, { k: 0.05 })]),
  blob('head', [0, 0.142, 0.178], [0.112, 0.078, 0.112], { k: 0.045, col: 2 }), blob('head', [0, 0.082, 0.14], [0.078, 0.05, 0.088], { k: 0.04, col: 2 }), limb('head', [0, 0.29, 0.17], [0, 0.205, 0.235], 0.03, 0.036, { k: 0.04, col: 2 }), ...crest(),
];

const QA = new T.Quaternion(), EA = new T.Euler(), IM = new T.Matrix4(), ZZ = new T.Vector3(0, 0, 1), YY = new T.Vector3(0, 1, 0), QB = new T.Quaternion();
const BUDGET = 23000, cache = [];
/** geometry of one look, kept for the whole evening */
const going = {}, start = (look) => going[look] || (going[look] = making(look)); // half-finished sculptures: whoever needs one first carries on where the other stopped
function build(look) { if (!cache[look]) { const g = start(look); while (!g.next().done); } return cache[look]; }
/** sculpt a look ahead of time, a little per frame (breathe = world.breathe); body() is quick afterwards */
export async function prepare(look, breathe) { look = ((look % 5) + 5) % 5; while (!cache[look] && !start(look).next().done) await breathe(); }
function* making(look) {
  const { rig, J, names } = skeleton(look), index = {}; names.forEach((n, i) => (index[n] = i)); stance(J, true); rig.root.updateMatrixWorld(true); const bind = {}; for (const n of names) bind[n] = J[n].matrixWorld.clone(); const inv = names.map((n) => bind[n].clone().invert());
  const bd = BUILD, paw = pawShapes(), st = STYLE;
  const C = palette(look), pal = [C.main, C.light, C.skin, C.dark, C.hair, C.pad], pawPal = [C.main, C.light, C.paw, C.dark, C.hair, mix(C.paw, C.pad, 0.6)], fur = new Part(index, bind), shine = new Part(index, bind), kit = { fur, shine, C, look, T };
  const shade = (y0, y1) => (x, y, z, c) => { const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))); c.multiplyScalar(0.72 + 0.28 * k); };
  // the coat: how long it is and which way it lies, place by place
  const side = (x) => (x > 0 ? 'L' : 'R'), way = {}; for (const [a, b] of [['arm', 'hand'], ['leg', 'foot']]) for (const k of ['L', 'R']) { const v = new T.Vector3().setFromMatrixPosition(bind[b + k]).sub(new T.Vector3().setFromMatrixPosition(bind[a + k])).normalize(); way[a + k] = [v.x, v.y, v.z]; }
  const len = st.coat || 1, bodyCoat = (x, y, z, n, m, w) => { const top = w.reduce((a, b) => (b[1] > a[1] ? b : a))[0], limbs = /^(arm|fore)/.test(top) ? 'arm' : /^(leg|shin)/.test(top) ? 'leg' : null, d = limbs ? way[limbs + side(x)] : [x * 0.6, -1, 0.1]; let e = 0, a = 0, f = 0; for (const [n, v] of w) { e += v; if (n.startsWith('arm')) a = v; if (n.startsWith('fore')) f = v; } const elbow = (4 * a * f) / (e * e); return [len * (0.019 + 0.006 * m[1] + 0.008 * m[3] + (top === 'chest' ? 0.007 : 0) - (limbs === 'leg' ? 0.003 : 0) + 0.02 * elbow * Math.max(0, 0.6 - n[1])), d[0], d[1], d[2]]; };
  // tufts of uneven length: also keeps the layers of the coat from lining up
  const scruff = (g) => (x, y, z, n, m, w) => { const c = g(x, y, z, n, m, w), k = Math.sin(x * 91 + y * 57 + z * 73) * Math.sin(x * 37 - y * 83 + z * 29); if (c) c[0] *= c[0] > 0.02 ? 1 + 0.42 * k : 1; return c; };
  const paw2 = (back) => (x, y, z, n, m) => (m[5] > 0.35 || (back ? y < -0.075 : z > 0.13) ? null : [Math.max(0, 0.013 * (back ? Math.max(0, 0.45 + n[2]) : Math.max(0, 0.4 + n[1]))), 0, back ? -1 : -0.2, back ? 0 : 1]);
  fur.keep = []; const tk = trunk(bind, bd); tk.w.forEach((w, i) => { const top = w.reduce((a, b) => (b[1] > a[1] ? b : a))[0]; fur.keep[i] = /^(arm|fore)/.test(top) ? 5 : /^(leg|shin)/.test(top) ? 1.8 : 1; });
  yield; fur.sculpt(tk, pal, null, shade(0.05, 0.6), 1, scruff(bodyCoat)); for (const [q, k] of [[0, 'L'], [1, 'R']]) { yield; fur.sculpt(paw.hands[q], pawPal, 'hand' + k, null, bd.hand, paw2(true)); fur.sculpt(paw.feet[q], pawPal, 'foot' + k, null, bd.foot, paw2(false)); }
  const capped = st.hat || 9, headCoat = (x, y, z, n, m) => {
    const ax = Math.abs(x), eye = Math.hypot(ax - EX, y - EY, z - EZ) - EYE * ES, nose = Math.hypot(x, y - 0.185, z - 0.3), snout = Math.max(0, Math.min(1, (nose - 0.07) / 0.17)); if (m[2] > 0.5) return null; let l = 0.013 + 0.008 * snout; if (y < 0.24 && ax > 0.13) l += 0.022 * Math.min(1, (ax - 0.13) / 0.08); if (y > 0.4) l += 0.01; l *= 1 - 0.8 * m[2]; l *= Math.max(0.16, Math.min(1, (eye - 0.004) / 0.05)); if (y > capped - 0.12 * Math.max(0, -z)) l = 0.004; if (m[4] > 0.4) l = st.locks === undefined ? 0.034 : st.locks;
    return m[4] > 0.4 ? [l, x * 0.5, 1, z * 0.3] : [Math.min(0.038, l) * len, x * 1.3, (y - 0.19) * 0.9 - 0.12, z - 0.42]; };
  const band = (x, y, z, c, w, m) => { shade(-0.05, 0.25)(x, y, z, c); if (m[2] > 0.3) { const e = Math.hypot(Math.abs(x) - EX, y - EY); c.multiplyScalar(1 - 0.3 * Math.exp(-e * e / 0.0035)); } }; // the skin is a little darker round the eyes
  const headShapes = skull(), face = (x, y, z) => (z > 0.12 && y < 0.2 && Math.abs(x) < 0.17 ? 5 : 1), headRaw = (yield, sculpt(headShapes, LOW ? 0.05 : 0.0315, 0.03, 0.006)); yield; fur.sculpt(thin(headRaw, LOW ? 0.42 : 0.34, face), pal, 'head', band, 1, scruff(headCoat));
  const keep = (from, v) => { for (let i = from; i < fur.f.length; i++) fur.keep[i] = v; }, e0 = fur.f.length;
  yield; // ears: two joints each, fur outside, warm skin inside
  const E = EAR;
  fur.surf = [0.7, 0];
  for (const [k, d] of [['L', 1], ['R', -1]]) fur.petal(E.len, E.w, (u, x, front) => { if (E.tip && u > E.tip) return C[E.tipCol || 'dark']; return front && Math.abs(x) < 0.8 && u > 0.05 && u < 0.93 ? mix(C.inner, C.dark, Math.max(0, 0.45 - u * 1.1)) : C.main; }, 'ear' + k, null, { thick: 0.03, cup: E.cup || 0.55, rows: LOW ? 9 : 11, seg: LOW ? 8 : 14, fine: true, coat: (i, j) => { const u = 1 - Math.pow(1 - i / (LOW ? 8 : 10), 1.7), a = (j / (LOW ? 8 : 14)) * Math.PI * 2, x = Math.abs(Math.cos(a)), front = Math.sin(a) > 0.01; if (front && x < 0.72) return u < 0.34 ? [0.02 * (0.34 - u) * 3, 0, 1, 0.5] : null; return [0.008 + 0.005 * (x > 0.72 ? 1 : 0), Math.cos(a) * 0.7, 1, 0]; }, sway: E.sway ? (u) => d * E.sway(u) : null, bend: E.bend, weights: (u) => { const t = Math.max(0, Math.min(1, (u - 0.3) / 0.4)); return [['ear' + k, 1 - t], ['tip' + k, t]]; } });
  keep(e0, 99); { const s = LOW ? 8 : 14; for (let i = e0; i < fur.f.length; i++) if ((i - e0) % s > s / 2 + 1) fur.keep[i] = 6; }
  // tail: hoops of two colours, fat at the end
  const TL = 1.02, fat = 1, tw = curve([0, 0.03], [0.3, 0.021], [0.8, 0.018], [0.95, 0.017], [1, 0.0001]), TR = LOW ? 13 : 21, t0 = fur.f.length, tz = (i) => i / (TR - 1);
  fur.sheet(TR, 9, (i, j) => { const a = (j / 9) * Math.PI * 2, r = tw(tz(i)) * fat; return [Math.cos(a) * r, Math.sin(a) * r, -tz(i) * TL + 0.05]; }, C.main, (i) => { const z = tz(i) * TL - 0.05, S = [['tail', 0], ['tail2', 0.26], ['tail3', 0.52], ['tail4', 0.76]]; return S.map(([n, s], q) => { const e = q < 3 ? S[q + 1][1] : 2, a = q ? Math.max(0, Math.min(1, (z - s) / 0.12 + 0.5)) : 1, b = q < 3 ? Math.max(0, Math.min(1, (z - e) / 0.12 + 0.5)) : 0; return [n, a * (1 - b) + 1e-5]; }); }, null, { home: 'tail', flip: true, coat: () => [0.0085, 0, 0, -1] }); for (let i = t0 + (TR - 4) * 9; i < fur.f.length; i++) fur.keep[i] = 99;
  // eyes: ball, iris that slides and grows on its own joint, glints that stay put, two lids with a lash line
  yield; const lid = mix(C.skin, col('#3a2018'), 0.22), lidLow = mix(C.skin, col('#3a2018'), 0.1), eyes = new Part(index, bind), eg = [], SEG = LOW ? 16 : 24, RING = LOW ? 7 : 10;
  for (const k of ['L', 'R']) {
    yield;
    const d = k === 'L' ? 1 : -1; eyes.sheet(RING, SEG, (i, j) => { const a = 1.9 * (1 - i / (RING - 1)), b = (j / SEG) * Math.PI * 2, x = Math.sin(a) * Math.sin(b), y = -Math.sin(a) * Math.cos(b), z = Math.cos(a), bulge = 1 + 0.035 * Math.max(0, 1 - Math.pow(a / 0.85, 2)); eg.push(x, y, z, d); return [x * EYE * bulge, y * EYE * bulge, z * EYE * bulge]; }, WHITE, 'eye' + k);
    // lids: thick, rounded at the edge, turning about the eye's own x axis
    const shell = (name, up, c) => { const rows = LOW ? 5 : 8, cols = LOW ? 11 : 17, out = up ? 0.021 : 0.014; fur.sheet(rows, cols, (i, j) => { const e = i === 0 ? 0.05 : i === 1 ? -0.035 : i === 2 ? 0.045 : 0.045 + ((i - 2) / (rows - 3)) * 1.55, R = EYE + (i === 0 ? 0.004 : i === 1 ? 0.0125 : out), a = (j / (cols - 1)) * Math.PI, x = -Math.cos(a), s = Math.sqrt(Math.max(0, 1 - x * x)); return [x * (R - 0.002), (up ? 1 : -1) * s * Math.sin(e) * R, s * Math.cos(e) * R]; }, (i) => (i < 2 ? mix(c, C.pad, up ? 0.45 : 0.25) : i === 2 ? mix(c, INK, up ? 0.18 : 0.04) : c), name, null, { ring: false, flip: !up, coat: up || LOW ? null : (i) => null }); };
    shell('up' + k, true, lid); shell('low' + k, false, lidLow);
    const R = EYE + 0.0165, lash = []; for (let q = 0; q <= 10; q++) { const a = (0.03 + (q / 10) * 0.94) * Math.PI; lash.push([-Math.cos(a) * R * d, -0.004, Math.sin(a) * R]); } lash.push([R * 1.09 * d, 0.022, 0.0]); shine.surf = [0.5, 0]; shine.tube(lash, (u) => 0.0045 + 0.0065 * Math.min(1, u * 1.3) * (u > 0.93 ? 0.5 : 1), LOW ? 3 : 5, mix(C.dark, INK, 0.7), 'up' + k, null, { n: LOW ? 7 : 18 });
    if (st.lash) for (let q = 0; q < 3; q++) { const a = (0.7 + q * 0.1) * Math.PI, p = [-Math.cos(a) * R * d, 0, Math.sin(a) * R]; shine.tube([p, [p[0] * 1.13, 0.022 + q * 0.005, p[2] * 1.16], [p[0] * 1.24 + 0.012 * d, 0.056 + q * 0.004, p[2] * 1.2]], (u) => 0.0085 * (1 - u * 0.85), 4, mix(C.dark, INK, 0.7), 'up' + k, null, { n: 4 }); }
    // brows: a furry caterpillar on two joints
    const bw = 0.0125, B = mix(C.dark, INK, 0.35), bn = LOW ? 5 : 6, bs = LOW ? 5 : 6, b0 = fur.f.length; fur.sheet(bn + 2, bs, (i, j) => { const u = Math.max(0, Math.min(1, (i - 1) / (bn - 1))), a = (j / bs) * Math.PI * 2, r = i === 0 || i === bn + 1 ? 1e-6 : bw * (0.62 + 0.55 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.18))) * (1 - 0.45 * u * u); return [(0.028 + 0.1 * u) * d, BI[1] + 0.012 * Math.sin(u * 2.7) + Math.cos(a) * r, 0.236 - 0.04 * u * u + Math.sin(a) * r * 0.75]; }, B, (i) => { const u = Math.max(0, Math.min(1, (i - 1) / (bn - 1))); return [['bin' + k, 1 - u], ['bout' + k, u]]; }, null, { home: 'head', flip: d < 0, coat: () => ([0.009, d, 0.35, 0]) }); keep(b0, 99);
  }
  // a wet nose with nostrils, and the crease under it
  shine.surf = [0.42, 5]; const nz = LOW ? 0.02 : 0.0085, nose = [blob('head', [0, 0.207, 0.268], [0.03, 0.017, 0.02], { k: 0.012 }), ...both([blob('head', [0.024, 0.199, 0.262], [0.02, 0.015, 0.02], { k: 0.012 })])]; if (!LOW) nose.push(...both([blob('head', [0.015, 0.193, 0.284], [0.0075, 0.0055, 0.012], { k: 0.004, cut: true, rot: [0, 0, 0.5] })]));
  yield; const nc = mix(C.skin, col('#2a1512'), 0.55); shine.sculpt(thin(sculpt(nose, nz), LOW ? 0.5 : 0.36), [nc], 'head', (x, y, z, c) => { void x; void y; void z; void c; }); shine.surf = [0.4, 0];
  yield; stance(J, false); yield;
  // where the face is, so that the mouth can lie on it
  const f = field(headShapes.filter((p) => p.col !== 4 && p.col !== 5)), GX = 17, GY = 15, x0 = -0.2, y0 = -0.02, gx = 0.4 / (GX - 1), gy = 0.2 / (GY - 1), H = new Float32Array(GX * GY); for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { let z = 0.42; for (let q = 0; q < 24; q++) { const d = f(x0 + i * gx, y0 + j * gy, z); if (d < 0.001 || z < 0) break; z -= d * 0.8; } H[j * GX + i] = Math.max(0, z); }
  const surf = (x, y) => { const a = Math.max(0, Math.min(GX - 1.001, (x - x0) / gx)), b = Math.max(0, Math.min(GY - 1.001, (y - y0) / gy)), i = a | 0, j = b | 0, u = a - i, v = b - j, q = j * GX + i; return (H[q] * (1 - u) + H[q + 1] * u) * (1 - v) + (H[q + GX] * (1 - u) + H[q + GX + 1] * u) * v; };
  shine.surf = [0.6, 0]; const cr = []; for (let q = 0; q <= 4; q++) { const y = 0.178 - q * 0.013; cr.push([0, y, surf(0, y) + 0.0015]); } shine.tube(cr, 0.0022, 4, mix(C.skin, INK, 0.45), 'head', null, { n: 5 });
  yield; const fg = fur.geometry(LOW ? 0.25 : 0.2), sg = (yield, shine.geometry()), ey = eyes.geometry(); ey.setAttribute('aEye', new T.Float32BufferAttribute(eg, 4)); const hd = new T.Vector3().setFromMatrixPosition(bind.head);
  yield; const coat = LOW ? null : shells(fur, fg, BUDGET - shine.tris - eyes.tris, 0.31, (x, y, z, i) => (y > hd.y + 0.5 * bd.head ? 2.4 : y > hd.y ? 1.3 : 1) * (fur.keep[i] || 1));
  const out = { fur: fg, shine: sg, eyes: ey, coat, inv, surf, head: new T.Vector4(hd.x, hd.y, hd.z, bd.head), tris: { skin: fg.userData.full / 3, shine: shine.tris, eyes: eyes.tris, coat: coat ? coat.userData.tris : 0, shadow: fg.userData.shadow / 3 } }; return (cache[look] = out);
}

let tired = 0;
/** strain: 0-3, how far a slow TV has already had to step down (see thin). Left out: as it was for the last body told */
export function body(look, player, strain) {
  look = ((look % 5) + 5) % 5; const G = build(look), { rig, J, names } = skeleton(look), sk = new T.Skeleton(names.map((n) => J[n]), G.inv), F = faceUniforms(), pal = palette(look), st = STYLE, E = EAR, bd = BUILD;
  rig.joints.stance = new T.Group(); rig.rest.stance = new T.Vector3(); J.stance = rig.joints.stance; rig.joints.slam = new T.Group(); rig.rest.slam = new T.Vector3(); J.slam = rig.joints.slam; for (const n of ['gait', 'beat']) { J[n] = rig.joints[n] = new T.Group(); rig.rest[n] = new T.Vector3(); } F.uHead.value.copy(G.head); F.uIris.value.copy(pal.iris); F.uCoat.value.fromArray(st.fur || [3.7, 0, 0.3, 0.12]);
  const add = (g, m, cast) => { const x = new T.SkinnedMesh(g, m); x.frustumCulled = false; x.castShadow = cast; x.receiveShadow = true; rig.root.add(x); x.bind(sk, new T.Matrix4()); return x; };
  const fm = add(G.fur, skinMat(F, LOW), true); fm.onBeforeShadow = (r, o, c, sc, g) => g.setDrawRange(g.userData.full, g.userData.shadow); fm.onAfterShadow = (r, o, c, sc, g) => g.setDrawRange(0, g.userData.full); add(G.shine, shineMat(F, LOW), !LOW && G.tris.shine < 4000).receiveShadow = true; add(G.eyes, eyeMat(F), false).receiveShadow = false; const hairs = G.coat ? add(G.coat, coatMat(F), false) : null, full = G.coat ? G.coat.instanceCount : 0; let layers = full; if (hairs) hairs.onBeforeRender = (r, sc, c, g) => { g.instanceCount = layers; };
  const mo = mouth(LOW, mix(pal.skin, INK, 0.45), col('#f4687c')), mg = mo.g, mm = new T.Mesh(mg, mouthMat()); mm.frustumCulled = false; J.head.add(mm); const mats = rig.root.children.filter((x) => x.isSkinnedMesh).map((x) => x.material).concat(mm.material);
  let seed = look * 1.7 + 0.3, own = Object.assign({}, M.idle, st.idle), want = nums(own), mood = 'idle', blink = 1 + seed % 3, gaze = [0, 0], look2 = [0, 0], nextGaze = 1, reach = { L: 0, R: 0 }, sq = 0, sqv = 0, spin = 0, spinV = 3, first = true; const rnd = () => { seed = (seed * 16.807 + 0.137) % 1; return seed; };
  const cur = want.slice(), sway = new T.Vector3(), swayV = new T.Vector3(), IQ = new T.Quaternion(), curl = [0.4, 0.4], drawn = new Float32Array(8).fill(9), P = new T.Vector3(), L = new T.Vector3(), V = new T.Vector3(), LV = new T.Vector3(), acc = new T.Vector3(), ear = [0, 1].map(() => ({ a: [0, 0, 0], v: [0, 0, 0] })), tail = [0, 1, 2, 3].map(() => ({ x: 0.6, y: 0, vx: 0, vy: 0 }));
  const spr = (x, v, to, k, d, h) => { const nv = (v + (to - x) * k * h) * Math.exp(-d * h); return [x + nv * h, nv]; };
  const api = { palm: [0, 0, 1], root: rig.root, joints: rig.joints, rest: rig.rest, tris: Object.assign({ mouth: mo.tris }, G.tris),
    face(m) { mood = M[m] ? m : 'idle'; want = nums(mood === 'idle' ? own : M[mood]); if (m === 'shock' || m === 'happy') sqv += 1.6; },
    update(dt, t) {
      dt = Math.min(dt, 0.1); const k = 1 - Math.exp(-dt * 16), lt = t + look * 0.61; for (let i = 0; i < cur.length; i++) cur[i] += (want[i] - cur[i]) * (first ? 1 : k);
      const hy = J.hips.position.y - rig.rest.hips.y; if (hy < 0) J.hips.position.y = rig.rest.hips.y + hy * (bd.leg / 0.28);
      // a monkey never stands to attention: knees bent, back rounded, head up, arms hanging in front
      { const e = 1 - 0.7 * Math.min(1, Math.max(0, J.gait.position.z)), R = (n, x, z = 0) => J[n].quaternion.multiply(QA.setFromEuler(EA.set(x * e, 0, z * e))), a = 0.42, b = 0.78; for (const [k, d] of [['L', 1], ['R', -1]]) { R('leg' + k, -a - 0.13, d * 0.1); R('shin' + k, b); R('foot' + k, a - b + 0.02, -d * 0.1); R('arm' + k, -0.12, -d * 0.06); R('fore' + k, -0.38); } R('hips', 0.13); R('spine', 0.1); R('chest', 0.13); R('head', -0.32); J.hips.position.y -= bd.leg * (2 - Math.cos(a) - Math.cos(b - a)) * e; }
      // the same walk, run and cheer on a wardrobe, a beanpole and a flea
      const GT = J.gait.position, go = Math.min(1, GT.x + GT.y), joy = Math.min(1, Math.max(0, GT.z)); if (go > 0.01 || joy > 0.01) {
        const [big, thin2, fizz] = GAIT, a = J.beat.position.x, c = J.beat.position.y, u = J.beat.position.z, R = (n, x, y = 0, z = 0) => J[n].quaternion.multiply(QA.setFromEuler(EA.set(x, y, z))), air = Math.max(0, J.hips.position.y - rig.rest.hips.y);
        if (go > 0.01) {
          R('hips', -0.05 * big * go, 0, (0.17 * big * c) * go); R('chest', (-0.12 * big + 0.16 * thin2 - 0.06 * fizz) * go, 0, -0.1 * big * c * go); R('head', (0.08 * big - 0.14 * thin2 + 0.14 * thin2 * u - 0.1 * fizz) * go, 0, (-0.08 * big * c + 0.14 * fizz * a) * go); J.hips.position.y += (0.035 * thin2 * u + 0.07 * fizz * u - 0.035 * big * (1 - u)) * go;
          for (const [k, d] of [['L', 1], ['R', -1]]) { const sw = a * d; R('arm' + k, 0.3 * thin2 * sw * go, 0, d * (0.42 * big + 0.95 * fizz) * go); R('fore' + k, (0.45 * thin2 - 0.35 * big) * go, 0, d * (0.3 * fizz + 0.45 * fizz * u) * go); R('hand' + k, (0.5 * thin2 * c * d) * go, 0, d * (0.5 * fizz * (1 - 2 * u)) * go); R('leg' + k, (-0.24 * thin2 * sw - 0.25 * fizz * Math.max(0, -sw)) * go, 0, d * 0.13 * big * go); R('shin' + k, 0.35 * thin2 * Math.max(0, c * d) * go); R('foot' + k, 0, d * 0.22 * big * go); }
        }
        // the standing foot stays on the floor, not in it
        if (go > 0.01) { let low = 0; for (const k of ['L', 'R']) { J['foot' + k].updateWorldMatrix(true, false); for (const [y, z] of [[-0.055, -0.06], [-0.055, 0.12], [-0.045, 0.24]]) low = Math.min(low, rig.root.worldToLocal(P.set(0, y * bd.foot, z * bd.foot).applyMatrix4(J['foot' + k].matrixWorld)).y); } J.hips.position.y -= low * go; }
        if (joy > 0.01) {
          J.hips.position.y += air * (0.12 * thin2 + 0.45 * fizz - 0.62 * big) * joy; R('hips', 0, 0.2 * big * a * joy, 0.16 * big * a * joy); R('head', 0, 0, 0.14 * fizz * a * joy);
          for (const [k, d] of [['L', 1], ['R', -1]]) { const own2 = d * a > 0 ? Math.abs(a) : 0; R('arm' + k, -0.35 * big * joy, 0, d * (-0.75 * big * (1 - own2) + 0.12 * fizz * a * d) * joy); R('fore' + k, -0.9 * big * (1 - own2 * 0.8) * joy); R('leg' + k, (0.7 * big * u * (d * a > 0 ? 1 : 0) - 0.5 * fizz * u) * joy, 0, d * (0.12 * big + 0.55 * thin2 * u) * joy); R('shin' + k, (0.6 * fizz * u - 0.7 * thin2 * u) * joy); }
        }
      }
      // rubber arms: reaching up makes them longer, enough to clear a head this size; then they part to go round it
      for (const s of ['L', 'R']) {
        const d = s === 'L' ? 1 : -1; J['hand' + s].updateWorldMatrix(true, false); J.neck.updateWorldMatrix(true, false); P.setFromMatrixPosition(J['hand' + s].matrixWorld); IM.copy(J.chest.matrixWorld).invert(); P.applyMatrix4(IM); const up = Math.max(0, Math.min(1, (P.y - 0.08) / (bd.arm * 1.5))), far = 1 + up * Math.max(0, 0.4 / bd.arm - 1.05); reach[s] = up; if (up <= 0) continue; J['fore' + s].position.multiplyScalar(far); J['hand' + s].position.multiplyScalar(far);
        for (let n = 0; n < 6; n++) { J['hand' + s].updateWorldMatrix(true, false); J.head.updateWorldMatrix(true, false); IM.copy(J.head.matrixWorld).invert(); let inside = 0; for (const [o, y] of [['hand', -0.08 * bd.hand], ['hand', 0], ['fore', -bd.arm * 0.5]]) { P.set(0, y, 0).applyMatrix4(J[o + s].matrixWorld).applyMatrix4(IM); P.x /= 0.36; P.y = (P.y - 0.32) / 0.42; P.z /= 0.33; inside = Math.max(inside, 1 - P.length()); } if (inside <= 0) break; J['arm' + s].quaternion.premultiply(QA.setFromAxisAngle(ZZ, -d * (0.05 + inside * 0.3))); }
      }
      // hands and elbows stay outside the tummy
      for (const s of ['L', 'R']) for (let n = 0; n < 5; n++) { J['hand' + s].updateWorldMatrix(true, false); IM.copy(J.hips.matrixWorld).invert(); let inside = 0; for (const [o, y] of [['hand', -0.09 * bd.hand], ['fore', -bd.arm * 0.5]]) { P.set(0, y, 0).applyMatrix4(J[o + s].matrixWorld).applyMatrix4(IM); P.x /= 0.168 * bd.bel[0] + 0.05; P.y = (P.y - 0.1 * bd.bel[1]) / (0.2 * bd.bel[1] + 0.05); P.z /= 0.15 * bd.bel[2] + 0.05; inside = Math.max(inside, 1 - P.length()); } if (inside <= 0) break; J['arm' + s].quaternion.premultiply(QA.setFromAxisAngle(ZZ, (s === 'L' ? 1 : -1) * (0.06 + inside * 0.45))); }
      // how the head is being thrown about drives ears, tail, squash
      J.head.getWorldPosition(P); if (first) { L.copy(P); first = false; } V.subVectors(P, L).divideScalar(Math.max(dt, 0.008)); if (V.lengthSq() > 900) V.set(0, 0, 0); acc.subVectors(V, LV); L.copy(P); LV.copy(V);
      const steps = Math.max(1, Math.ceil(dt / 0.016)), h = dt / steps, ax = Math.max(-4, Math.min(4, acc.x)) / steps, ay = Math.max(-5, Math.min(5, acc.y)) / steps;
      const [up, low, tilt, by, br, asym, pu, el, ef, et] = cur, wag = cur[19], lift = cur[18], ck = cur[20];
      for (let q = 0; q < steps; q++) {
        sqv += ay * 0.35; [sq, sqv] = spr(sq, sqv, 0, 260, 9, h);
        ear.forEach((e, i) => { const d = i ? -1 : 1, tw = Math.max(0, Math.sin(lt * 1.3 + i * 2.2) - 0.965) * 9; e.v[0] += ay * 1.5 * d - ax * 1.4; e.v[1] += -ay * 1.2; e.v[2] += ay * 2; const to = [(E.lean + el + tw * 0.25) * d, E.fwd + ef, E.droop + et]; for (let a = 0; a < 3; a++) [e.a[a], e.v[a]] = spr(e.a[a], e.v[a], a ? to[a] : to[0], a === 2 ? 130 : 190, 8, h); });
        tail.forEach((s, i) => { s.vy += -ax * (1 + i * 0.5); s.vx += -ay * (0.4 + i * 0.3); const wy = Math.sin(lt * (2 + wag * 5) - i * 0.9) * (0.1 + 0.16 * wag) + (i ? 0.1 : 0.35) * (look % 2 ? -1 : 1), wx = [0.58, 0.5, 0.25, -0.75][i] * Math.min(lift, 1.35) - (i ? 0 : 0.3 * (1 - lift)); [s.x, s.vx] = spr(s.x, s.vx, wx, 90 - i * 12, 7, h); [s.y, s.vy] = spr(s.y, s.vy, wy, 90 - i * 12, 7, h); });
      }
      sq = Math.max(-0.22, Math.min(0.22, sq)); rig.root.scale.set(1 - sq * 0.55, 1 + sq, 1 - sq * 0.55).multiplyScalar(bd.size || 1);
      ear.forEach((e, i) => { const k2 = i ? 'R' : 'L', c = Math.max(-1.2, Math.min(1.2, e.a[1])), b = Math.max(-1.6, Math.min(1.8, e.a[2])); J['ear' + k2].rotation.set(c - reach[k2] * 1.2, (i ? 1 : -1) * -0.18, -Math.max(-2, Math.min(2, e.a[0]))); J['tip' + k2].rotation.set(b * 0.55, 0, (i ? 1 : -1) * b * 0.75 * (E.dir || 1)); });
      ['tail', 'tail2', 'tail3', 'tail4'].forEach((n, i) => J[n].rotation.set(Math.max(-1.6, Math.min(1.6, tail[i].x)), Math.max(-1.2, Math.min(1.2, tail[i].y)), 0));
      // eyes
      blink -= dt; if (blink < -0.16) blink = 1.6 + rnd() * 3.2; const bl = blink < 0 ? Math.sin(Math.min(1, -blink / 0.16) * Math.PI) : 0, U = up + (0.46 - up) * bl, W = low + (0.46 - low) * bl;
      nextGaze -= dt; if (nextGaze < 0) { nextGaze = 0.7 + rnd() * 2; gaze = rnd() < 0.45 ? [0, 0] : [(rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.35]; }
      const g = mood === 'think' ? [0.38, -0.36] : mood === 'sad' ? [gaze[0] * 0.4, -0.16] : mood === 'smug' ? [0.36, 0.02] : mood === 'shock' || mood === 'angry' ? [0, 0] : gaze; for (let i = 0; i < 2; i++) look2[i] += (g[i] - look2[i]) * (1 - Math.exp(-dt * 22));
      for (const s of ['L', 'R']) {
        const d = s === 'L' ? 1 : -1, z = mood === 'dizzy', ad = asym * d * 0.8; J['eye' + s].rotation.set(z ? Math.sin(t * 9 * d) * 0.34 : look2[1], z ? Math.cos(t * 9) * 0.34 : look2[0] - 0.05 * d, 0);
        const U2 = U - (1 - bl) * (ad + by * 1.2), tl = tilt * (1 - bl); J['up' + s].rotation.set(U2, 0, -tl * d); J['low' + s].rotation.set(W + (1 - bl) * ad * 0.25, 0, 0); F.uLid.value[s === 'L' ? 'x' : 'y'] = U2; F.uLid.value[s === 'L' ? 'z' : 'w'] = W;
        const h = by + asym * d * 0.16 - bl * 0.012; J['bin' + s].position.set(BI[0] * d, BI[1] + (h + br * 0.05) * 0.5, BI[2] - Math.max(0, h) * 0.2); J['bout' + s].position.set(BO[0] * d, BO[1] + (h * 0.8 - br * 0.035) * 0.5, BO[2]); F.uM2.value[s === 'L' ? 'z' : 'w'] = h + br * 0.02;
      }
      F.uGaze.value.set(look2[0], -look2[1]); F.uPupil.value = pu * (1 + 0.025 * Math.sin(lt * 5));
      // mouth: chatter while happy, slow breath while asleep
      const m = cur.slice(10, 18); if (mood === 'happy') m[1] *= 0.86 + 0.16 * Math.sin(lt * 11); if (mood === 'sleep') m[1] *= 0.7 + 0.5 * Math.sin(t * 1.5); if (mood === 'sad') m[3] = 0.005 * Math.sin(t * 14); if (mood === 'angry') m[7] = 0.006 * Math.sin(t * 23); if (!Math.round(m[1] * 200)) m[1] = 0;
      let ch = 0; for (let i = 0; i < 8; i++) ch = Math.max(ch, Math.abs(m[i] - drawn[i])); if (ch > 0.0008) { mo.draw(m, G.surf); drawn.set(m); F.uM.value.set(m[0], m[1], m[2], m[4]); F.uM2.value.x = m[7]; } F.uM2.value.y = ck;
      // the coat trails behind quick moves and settles
      swayV.addScaledVector(sway, -170 * dt).addScaledVector(acc, -0.42).multiplyScalar(Math.exp(-dt * 9)); sway.addScaledVector(swayV, dt); if (sway.length() > 0.9) sway.setLength(0.9); J.hips.parent.getWorldQuaternion(IQ).invert(); F.uSway.value.copy(sway).applyQuaternion(IQ); F.uSway.value.y -= 0.22;
      // hands: palms turn to the front when they go up; fingers hang loose, spread when raised, lie flat on a button
      for (const [i, s] of [[0, 'L'], [1, 'R']]) { const d = i ? -1 : 1, th = (1.2 + 1.94 * reach[s]) * d, fl = s === 'R' ? Math.min(1, Math.max(0, J.slam.position.x)) : 0; QA.setFromAxisAngle(YY, th * 0.5); J['fore' + s].quaternion.multiply(QA); QB.copy(QA).invert(); J['hand' + s].quaternion.premultiply(QB).multiply(QA).multiply(QA); curl[i] += ((mood === 'angry' ? 1.25 : 0.42 + 0.1 * Math.sin(lt * 1.7 + i)) * (1 - reach[s]) * (1 - fl) - 0.12 * reach[s] - curl[i]) * k; J['curl' + s].rotation.set(curl[i], 0, 0); J['thumb' + s].rotation.set(curl[i] * 0.3, 0, -d * (0.35 * reach[s] + 0.3 * fl - curl[i] * 0.3)); }
      spinV += Math.abs(ay) * 14 * steps * (acc.y > 0 ? 1 : 0.4); spinV += (2.5 - spinV) * Math.min(1, dt * 1.2); spinV = Math.min(spinV, 40); spin += spinV * dt; J.spin.rotation.set(0, spin, 0); J.flop.rotation.set(Math.max(-0.7, Math.min(0.7, sqv * -0.12)), 0, Math.max(-0.7, Math.min(0.7, (ear[0].a[0] + ear[1].a[0]) * 0.9)));
    },
    /** lighter fur on a slow TV, at once and without a rebuild. 1: two thirds of the layers, 2: five shorter ones, 3: none */
    thin(n) {
      tired = n = Math.max(0, Math.min(3, n | 0)); if (!hairs) return; layers = n === 0 ? full : n === 1 ? Math.round(full * 2 / 3) : 5; hairs.visible = n < 3; F.uThin.value.set(full / layers, n === 2 ? 0.8 : 1, n < 3 ? 1 : 0); api.tris.coat = n < 3 ? (G.tris.coat / full) * layers : 0;
    },
    dispose() { mg.dispose(); sk.dispose(); mats.forEach((m) => m.dispose()); } };
  if (strain || tired) api.thin(Math.max(strain || 0, tired)); void player; return api;
}
