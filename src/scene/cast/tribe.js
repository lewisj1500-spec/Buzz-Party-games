// The Ruckus: twelve springy, enormous-eyed, enormous-eared jungle creatures, one per player look. body(look, player) → a body for Actor.
// One animal = three meshes on one skeleton: soft fur, shiny bits (eyes, headgear) and a mouth that is redrawn when the mood changes.
import * as T from '../vendor/three.js';
import { makeRig } from '../rig.js';
import { PLAYER_LOOKS } from '../../shared/brand.js';
import { Part, blob, limb, both, field, sculpt, thin, place, curve } from './tribe-sculpt.js';
import { BUILD, EARS, HOP, STANCE, STYLE, gear, hair } from './tribe-gear.js';

/** joint places for one build. The clips assume legs of 2 × 0.28; update() stretches crouches and hops to fit */
function proportions(b) {
  const L = b.leg, t = b.tor, x = 0.128 * Math.pow(b.che, 0.85), y = 0.098 * Math.pow(b.bel[0], 0.6), foot = 0.058 * b.foot;
  return { hips: [0, 2 * L + 0.02 + foot, 0], spine: [0, 0.07 * t, 0], chest: [0, 0.165 * t, 0], neck: [0, 0.12 * t, 0], head: [0, 0.03, 0.02], armL: [x, 0.06 * t, 0], foreL: [0, -b.arm, 0], handL: [0, -b.arm, 0], armR: [-x, 0.06 * t, 0], foreR: [0, -b.arm, 0], handR: [0, -b.arm, 0],
    legL: [y, -0.02, 0], shinL: [0, -L, 0], footL: [0, -L, 0], legR: [-y, -0.02, 0], shinR: [0, -L, 0], footR: [0, -L, 0], tail: [0, 0.03, -0.12 * b.bel[2]], tail2: [0, 0, -0.26], tail3: [0, 0, -0.26], earL: [0.2, 0.4, -0.02], earR: [-0.2, 0.4, -0.02] };
}
const q0 = typeof location === 'undefined' ? '' : location.search, gfx = (/[?&]gfx=(\w+)/.exec(q0) || [])[1], tv = typeof navigator !== 'undefined' && /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast/i.test(navigator.userAgent);
/** weak TV, same test as World: bigger facets, no combed fur */
const LOW = gfx === 'low' || (gfx !== 'high' && tv);
const EYE = 0.142, EX = 0.137, EY = 0.27, EZ = 0.165;
// joints of our own, inside the shared ones: [parent, x, y, z]
const EXTRA = { tail4: ['tail3', 0, 0, -0.24], tipL: ['earL', 0, 0.24, 0], tipR: ['earR', 0, 0.24, 0], browL: ['head', EX, 0.44, 0.27], browR: ['head', -EX, 0.44, 0.27], spin: ['head', 0, 0.62, 0], flop: ['head', 0, 0.6, 0] };
for (const [k, d] of [['L', 1], ['R', -1]]) { EXTRA['eye' + k] = ['head', EX * d, EY, EZ]; EXTRA['iris' + k] = ['eye' + k, 0, 0, 0]; EXTRA['up' + k] = ['head', EX * d, EY, EZ]; EXTRA['low' + k] = ['head', EX * d, EY, EZ]; }

const col = (h) => new T.Color(h), mix = (a, b, k) => a.clone().lerp(b, k), WHITE = col('#ffffff'), INK = col('#130d1c');
function skeleton(look) {
  const b = BUILD[look], rig = makeRig(proportions(b)), J = Object.assign({}, rig.joints); for (const n in EXTRA) { const [p, x, y, z] = EXTRA[n], g = new T.Group(); g.position.set(x, y, z); J[p].add(g); J[n] = g; }
  J.head.scale.setScalar(b.head); return { rig, J, names: Object.keys(J) };
}
/** modelling stance: arms and legs apart so nothing melts together */
function stance(J, on) { const k = on ? 1 : 0; J.armL.rotation.z = 1.25 * k; J.armR.rotation.z = -1.25 * k; J.legL.rotation.z = 0.22 * k; J.legR.rotation.z = -0.22 * k; }

function palette(look) {
  const st = STYLE[look], m = col(PLAYER_LOOKS[look].color); m.multiplyScalar(st.lift || 1); const light = col(st.light || '#ffe6c4'), skin = col(st.skin || '#f7c79c');
  return { main: m, light, skin, dark: st.dark ? col(st.dark) : mix(m, col('#2b0f38'), 0.5), hair: col(st.hair || '#ffffff'), extra: col(st.extra || '#ffffff'), iris: col(st.iris), stripe: st.stripe ? col(st.stripe) : light, inner: col(st.inner || '#ff9d8f') };
}

const mirror = (l) => l.map((p) => { const m = Object.assign({}, p, { bone: p.bone.replace(/L$/, 'R') }); if (p.t) { m.a = [-p.a[0], p.a[1], p.a[2]]; m.b = [-p.b[0], p.b[1], p.b[2]]; } else m.c = [-p.c[0], p.c[1], p.c[2]]; return m; });
let paws = null;
/** hands and feet, made once for everybody */
function pawShapes() {
  if (paws) return paws;
  const hand = [blob('handL', [0, -0.055, 0], [0.068, 0.07, 0.045], { k: 0.02, col: 2 }), limb('handL', [0, 0.02, 0], [0, -0.03, 0], 0.036, 0.042, { k: 0.02, col: 2 })]; [[-0.052, -0.185], [0.01, -0.205], [0.07, -0.18]].forEach(([x, y]) => hand.push(limb('handL', [x * 0.75, -0.085, 0], [x * 1.3, y, 0.022], 0.027, 0.034, { k: 0.01, col: 2 }))); hand.push(limb('handL', [-0.045, -0.035, 0.012], [-0.118, -0.085, 0.04], 0.026, 0.032, { k: 0.016, col: 2 }));
  const foot = [limb('footL', [0, 0.0, -0.045], [0.008, -0.01, 0.17], 0.048, 0.058, { k: 0.03, col: 2 }), limb('footL', [0, 0.05, 0], [0, 0, 0], 0.04, 0.05, { k: 0.02, col: 2 })]; [[-0.062, 0.21], [0.006, 0.245], [0.074, 0.215]].forEach(([x, z]) => foot.push(blob('footL', [x, -0.012, z], [0.042, 0.046, 0.058], { k: 0.012, col: 2 })));
  const h = LOW ? 0.04 : 0.032, f = LOW ? 0.05 : 0.039; const S = (l, c) => thin(sculpt(l, c), LOW ? 0.55 : 0.62); return (paws = { hands: [S(hand, h), S(mirror(hand), h)], feet: [S(foot, f), S(mirror(foot), f)] });
}
function trunk(bind, b) {
  const at = (j, x, y, z) => { const v = new T.Vector3(x, y, z).applyMatrix4(bind[j]); return [v.x, v.y, v.z]; }, O = (j) => at(j, 0, 0, 0), A = (j, x, y, z, r, o) => blob(j, at(j, x, y, z), r, o), [bx, by, bz] = b.bel, c = b.che, t = b.tor, w = b.thick, L = b.leg, F = b.arm;
  const torso = [A('hips', 0, 0.045 * by, 0.02 * (bz - 1), [0.168 * bx, 0.15 * by * Math.sqrt(t), 0.148 * bz], { k: 0.1 }), A('spine', 0, 0.08 * t, 0, [0.145 * (bx + c) / 2, 0.14 * t, 0.125 * (bz + c) / 2], { k: 0.1 }), A('chest', 0, 0.03 * t, 0, [0.138 * c, 0.115 * t, 0.112 * Math.pow(c, 0.8)], { k: 0.09 }), limb('neck', at('chest', 0, 0.06 * t, 0), at('neck', 0, 0.12, 0.02), 0.085 * Math.sqrt(c), 0.092, { k: 0.06 }),
    A('hips', 0, 0.05 * by, 0.053 * bz, [0.125 * bx, 0.128 * by, 0.112 * bz], { col: 1, k: 0.03 }), A('chest', 0, -0.02 * t, 0.045 * c, [0.092 * c, 0.135 * t, 0.082 * Math.pow(c, 0.7)], { col: 1, k: 0.04 }), limb('chest', at('chest', 0, 0.05, 0.07 * c), at('chest', 0, -0.06, 0.125 * c), 0.06, 0.012, { col: 1, k: 0.04 })];
  const limbs = both([limb('armL', O('armL'), O('foreL'), 0.058 * w, 0.037 * w, { k: 0.05 }), limb('foreL', O('foreL'), at('foreL', 0, -F * 0.75, 0), 0.037 * w, 0.041 * w, { k: 0.02 }), limb('foreL', at('foreL', 0, -F * 0.58, 0), at('foreL', 0, -F + 0.03, 0), 0.04 * w, 0.04 * w + 0.028, { k: 0.03, col: 3 }),
    limb('legL', at('legL', 0.01, 0, -0.005), at('legL', 0, -L * 0.5, 0), 0.105 * Math.sqrt(w * bx), 0.064 * w, { k: 0.05 }), limb('legL', at('legL', 0, -L * 0.5, 0), O('shinL'), 0.064 * w, 0.044 * w, { k: 0.02 }), limb('shinL', O('shinL'), at('shinL', 0, -L * 0.78, 0), 0.044 * w, 0.04 * w, { k: 0.02 }), limb('shinL', at('shinL', 0, -L * 0.6, 0), at('shinL', 0, -L + 0.05, 0), 0.04 * w, 0.04 * w + 0.03, { k: 0.03, col: 3 })]);
  return thin(sculpt(torso.concat(limbs), LOW ? 0.055 : 0.043, 0.03, 0.01), 0.38);
}
const skull = () => [
  blob('head', [0, 0.27, -0.02], [0.29, 0.235, 0.235], { k: 0.08 }), blob('head', [0, 0.4, -0.02], [0.2, 0.14, 0.18], { k: 0.12 }),
  ...both([blob('head', [0.15, 0.135, 0.05], [0.15, 0.115, 0.14], { k: 0.09, col: 1 }), blob('head', [EX, EY, EZ - 0.045], [0.163, 0.163, 0.13], { k: 0.035, col: 1 }), limb('head', [0.22, 0.14, 0.03], [0.345, 0.085, 0.0], 0.07, 0.008, { k: 0.05, col: 1 }), limb('head', [0.22, 0.09, 0.03], [0.29, 0.005, 0.02], 0.06, 0.008, { k: 0.04, col: 1 }), limb('head', [0.25, 0.2, -0.01], [0.375, 0.185, -0.04], 0.06, 0.008, { k: 0.05 })]),
  blob('head', [0, 0.11, 0.185], [0.155, 0.092, 0.115], { k: 0.06, col: 1 }), blob('head', [0, 0.045, 0.13], [0.1, 0.055, 0.1], { k: 0.06, col: 1 }),
];

const QA = new T.Quaternion(), EA = new T.Euler(), IM = new T.Matrix4(), ZZ = new T.Vector3(0, 0, 1);
const cache = [];
/** geometry of one look, kept for the whole evening */
function build(look) {
  if (cache[look]) return cache[look];
  const { rig, J, names } = skeleton(look), index = {}; names.forEach((n, i) => (index[n] = i)); stance(J, true); rig.root.updateMatrixWorld(true); const bind = {}; for (const n of names) bind[n] = J[n].matrixWorld.clone(); const inv = names.map((n) => bind[n].clone().invert());
  const bd = BUILD[look], paw = pawShapes();
  const C = palette(look), pal = [C.main, C.light, C.skin, C.dark, C.hair, C.extra], fur = new Part(index, bind), shine = new Part(index, bind), kit = { fur, shine, C, look, T };
  const shade = (y0, y1) => (x, y, z, c) => { const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))); c.multiplyScalar(0.72 + 0.28 * k); };
  fur.sculpt(trunk(bind, bd), pal, null, shade(0.05, 0.6)); fur.sculpt(paw.hands[0], pal, 'handL', null, bd.hand).sculpt(paw.hands[1], pal, 'handR', null, bd.hand).sculpt(paw.feet[0], pal, 'footL', null, bd.foot).sculpt(paw.feet[1], pal, 'footR', null, bd.foot);
  const headShapes = skull().concat(hair(look)); fur.sculpt(thin(sculpt(headShapes, LOW ? 0.05 : 0.037, 0.03, 0.006), 0.38), pal, 'head', shade(-0.05, 0.25));
  // ears: two joints each, fur outside, warm skin inside
  const E = EARS[look];
  for (const [k, d] of [['L', 1], ['R', -1]]) fur.petal(E.len, E.w, (u, x, front) => { if (E.tip && u > E.tip) return C[E.tipCol || 'dark']; return front && Math.abs(x) < 0.8 && u > 0.05 && u < 0.93 ? mix(C.inner, C.dark, Math.max(0, 0.45 - u * 1.1)) : C.main; }, 'ear' + k, null, { thick: 0.03, cup: E.cup || 0.55, rows: LOW ? 9 : 14, seg: LOW ? 8 : 12, fine: true, sway: E.sway ? (u) => d * E.sway(u) : null, bend: E.bend, weights: (u) => { const t = Math.max(0, Math.min(1, (u - 0.3) / 0.4)); return [['ear' + k, 1 - t], ['tip' + k, t]]; } });
  // tail: hoops of two colours, fat at the end
  const TL = 0.98, fat = 0.8 + 0.25 * bd.bel[0], tw = curve([0, 0.035], [0.35, 0.05], [0.8, 0.095], [0.93, 0.075], [1, 0.0001]), TR = LOW ? 13 : 21, tz = (i) => i / (TR - 1);
  fur.sheet(TR, 9, (i, j) => { const a = (j / 9) * Math.PI * 2, r = tw(tz(i)) * fat; return [Math.cos(a) * r, Math.sin(a) * r, -tz(i) * TL + 0.05]; }, (i) => (i % (LOW ? 3 : 4) < (LOW ? 1 : 2) ? C.main : C.stripe), (i) => { const z = tz(i) * TL - 0.05, S = [['tail', 0], ['tail2', 0.26], ['tail3', 0.52], ['tail4', 0.76]]; return S.map(([n, s], q) => { const e = q < 3 ? S[q + 1][1] : 2, a = q ? Math.max(0, Math.min(1, (z - s) / 0.12 + 0.5)) : 1, b = q < 3 ? Math.max(0, Math.min(1, (z - e) / 0.12 + 0.5)) : 0; return [n, a * (1 - b) + 1e-5]; }); }, null, { home: 'tail', flip: true });
  // eyes: ball, iris that slides and grows on its own joint, glints that stay put, two lids with a lash line
  const cap = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [Math.sin(a) * r, Math.cos(a) * r]; }).reverse(), face = place(0, 0, 0, Math.PI / 2), lid = mix(C.main, C.dark, 0.35), lidLow = mix(C.light, C.main, 0.25);
  for (const k of ['L', 'R']) {
    const d = k === 'L' ? 1 : -1; shine.lathe(cap(EYE, 0, 1.8, 5), LOW ? 12 : 14, (i) => (i < 1 ? col('#cfd6ea') : WHITE), 'eye' + k, face);
    const IR = [[0.82, INK], [0.76, INK], [0.755, mix(C.iris, INK, 0.45)], [0.62, C.iris], [0.5, mix(C.iris, WHITE, 0.25)], [0.495, INK], [0.25, INK], [0, INK]]; shine.lathe(IR.map(([a]) => [Math.sin(a) * (EYE + 0.004), Math.cos(a) * (EYE + 0.004)]), LOW ? 12 : 18, (i) => IR[i][1], 'iris' + k, face);
    const glint = col('#ffffff').multiplyScalar(2.4); shine.lathe(cap(EYE + 0.0065, 0, 0.21, 1), 10, glint, 'head', place(EX * d, EY, EZ).multiply(place(0, 0, 0, Math.PI / 2 - 0.42, 0.0, -0.36))); shine.lathe(cap(EYE + 0.0065, 0, 0.1, 1), 6, glint, 'head', place(EX * d, EY, EZ).multiply(place(0, 0, 0, Math.PI / 2 + 0.36, 0, 0.36)));
    // lids are half shells turning about the eye's own x axis
    const shell = (name, up, c) => { const R = EYE + 0.012, rows = 5, cols = 11; fur.sheet(rows, cols, (i, j) => { const e = (i / (rows - 1)) * (Math.PI / 2), a = (j / (cols - 1)) * Math.PI, x = -Math.cos(a); const s = Math.sqrt(Math.max(0, 1 - x * x)); return [x * R, (up ? 1 : -1) * s * Math.sin(e) * R, s * Math.cos(e) * R]; }, (i) => (i === 0 ? mix(c, INK, 0.75) : c), name, null, { ring: false, flip: !up }); };
    shell('up' + k, true, lid); shell('low' + k, false, lidLow);
    const lash = []; for (let q = 0; q <= 8; q++) { const a = (q / 8) * Math.PI; lash.push([-Math.cos(a) * (EYE + 0.0125), 0, Math.sin(a) * (EYE + 0.0125)]); } shine.tube(lash, 0.0085, LOW ? 3 : 4, mix(C.dark, INK, 0.6), 'up' + k, null, { n: LOW ? 6 : 9 });
    const bw = STYLE[look].brow || 0.024; shine.tube([[-0.085, -0.012 * 1, 0], [0, 0.018, 0.012], [0.085, -0.012, -0.012]], (u) => bw * (0.45 + Math.sin(Math.PI * Math.min(1, Math.max(0, u))) * 0.75), LOW ? 5 : 6, C.hairBrow || mix(C.dark, INK, 0.35), 'brow' + k, null, { n: LOW ? 4 : 6 });
  }
  shine.ball([0.052, 0.036, 0.034], (i) => (i > 3 ? col('#6b3a4d') : col('#2c1322')), 'head', place(0, 0.185, 0.295), 9);
  gear(look, kit); stance(J, false);
  // where the face is, so that the mouth can lie on it
  const f = field(headShapes.filter((p) => p.col !== 4 && p.col !== 5)), GX = 17, GY = 15, x0 = -0.2, y0 = -0.02, gx = 0.4 / (GX - 1), gy = 0.2 / (GY - 1), H = new Float32Array(GX * GY); for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { let z = 0.42; for (let q = 0; q < 24; q++) { const d = f(x0 + i * gx, y0 + j * gy, z); if (d < 0.001 || z < 0) break; z -= d * 0.8; } H[j * GX + i] = Math.max(0, z); }
  const surf = (x, y) => { const a = Math.max(0, Math.min(GX - 1.001, (x - x0) / gx)), b = Math.max(0, Math.min(GY - 1.001, (y - y0) / gy)), i = a | 0, j = b | 0, u = a - i, v = b - j, q = j * GX + i; return (H[q] * (1 - u) + H[q + 1] * u) * (1 - v) + (H[q + GX] * (1 - u) + H[q + GX + 1] * u) * v; };
  const out = { fur: fur.geometry(0.25), shine: shine.geometry(), inv, surf, bindHead: bind.head, tris: [fur.tris, shine.tris, 0] }; out.tris[2] = out.fur.userData.shadow / 3; return (cache[look] = out);
}

// ---- mouth: a small patch of 13 × 9 points on the muzzle plus a rolled lip, rebuilt from six numbers
const MC = 13, MR = 9, LC = 26, LR = 5, MN = MC * MR + LC * LR, vRow = [0, 0.1, 0.3, 0.31, 0.5, 0.62, 0.63, 0.85, 1];
function mouthGeo(lip) {
  const g = new T.BufferGeometry(), c = new Float32Array(MN * 3), idx = [], C = [col('#fffdf2'), col('#fffdf2'), col('#fff3dc'), col('#4a0d22'), col('#3a0a1c'), col('#5c1226'), col('#ff6f7d'), col('#ff8d92'), col('#f2606f')];
  for (let i = 0; i < MR; i++) for (let j = 0; j < MC; j++) C[i].toArray(c, (i * MC + j) * 3); for (let i = 0; i < LC * LR; i++) lip.toArray(c, (MC * MR + i) * 3);
  for (let i = 0; i < MR - 1; i++) for (let j = 0; j < MC - 1; j++) { const a = i * MC + j; idx.push(a, a + MC, a + 1, a + 1, a + MC, a + MC + 1); } const o = MC * MR; for (let i = 0; i < LC; i++) for (let j = 0; j < LR; j++) { const a = o + i * LR + j, b = o + i * LR + ((j + 1) % LR), e = o + ((i + 1) % LC) * LR + j, d = o + ((i + 1) % LC) * LR + ((j + 1) % LR); idx.push(a, e, b, b, e, d); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(MN * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(MN * 3), 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setIndex(idx); return g;
}
/** m = [half width, opening, corners up, wobble, height on the face, teeth] */
function drawMouth(g, m, surf) {
  const p = g.attributes.position.array, nn = g.attributes.normal.array, [w, o, k, wob, y0, teeth] = m, open = Math.max(0, o), line = (u) => y0 + k * u * u + wob * Math.sin(u * 9), top = (u) => line(u) + open * 0.22 * Math.sqrt(Math.max(0, 1 - u * u)), bot = (u) => line(u) - open * 0.78 * Math.pow(Math.max(0, 1 - u * u), 0.62);
  for (let j = 0; j < MC; j++) { const u = -Math.cos((j / (MC - 1)) * Math.PI), a = top(u), b = bot(u); for (let i = 0; i < MR; i++) { let v = vRow[i]; if (i < 4) v *= teeth; const x = u * w, y = a + (b - a) * v, q = (i * MC + j) * 3; p[q] = x; p[q + 1] = y; p[q + 2] = surf(x, y) + 0.004 + (i > 5 ? 0.006 * Math.sin(v * 3) : 0) + (i < 3 ? 0.003 : 0); nn[q] = u * 0.4; nn[q + 1] = i > 5 ? 0.6 : 0.1; nn[q + 2] = 0.85; } }
  const r = 0.0085, O = MC * MR; for (let i = 0; i < LC; i++) { const a = (i / LC) * Math.PI * 2, u = Math.cos(a), up = Math.sin(a) >= 0, x = u * (w + 0.004), y = up ? top(u) + 0.003 : bot(u) - 0.003, z = surf(x, y) + 0.004, l = 1 / Math.hypot(u / Math.max(0.02, w), Math.sin(a) / Math.max(0.02, open + 0.03)), ex = (u / Math.max(0.02, w)) * l, ey = (Math.sin(a) / Math.max(0.02, open + 0.03)) * l; for (let j = 0; j < LR; j++) { const b = (j / LR) * Math.PI * 2, cr = Math.cos(b), sr = Math.sin(b), q = (O + i * LR + j) * 3; p[q] = x + ex * cr * r; p[q + 1] = y + ey * cr * r; p[q + 2] = z + sr * r; nn[q] = ex * cr; nn[q + 1] = ey * cr; nn[q + 2] = sr; } }
  g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
}

// ---- moods. up/low: lid angles (-1 wide open … 0.45 shut), tilt: outer corner of the upper lid, by/br: brow height and slant, pu: pupil, ear: lift, fwd, tip droop, m: mouth, tl: tail lift and wag
const M = {
  idle: { up: -0.78, low: 0.98, tilt: 0, by: 0, br: 0, pu: 1, ear: [0, 0, 0], m: [0.085, 0.0, 0.022, 0, 0.098, 1], tl: [1, 0.5] },
  happy: { up: -0.85, low: 0.72, tilt: 0, by: 0.035, br: 0.12, pu: 1.12, ear: [-0.12, 0.12, 0], m: [0.115, 0.095, 0.045, 0, 0.098, 1], tl: [1.25, 1.6] },
  sad: { up: -0.62, low: 0.85, tilt: 0.38, by: 0.01, br: 0.5, pu: 1.28, ear: [1.05, -0.35, 0.9], m: [0.07, 0.012, -0.045, 0.004, 0.09, 0.2], tl: [0.15, 0.15] },
  shock: { up: -1.2, low: 1.2, tilt: 0, by: 0.075, br: 0.15, pu: 0.55, ear: [-0.28, 0.25, -0.25], m: [0.058, 0.125, 0, 0, 0.105, 0.35], tl: [1.5, 0.3] },
  think: { up: -0.45, low: 0.75, tilt: 0, by: 0.02, br: -0.05, pu: 0.92, ear: [0.12, 0, 0.15], m: [0.045, 0.0, -0.01, 0, 0.1, 1], tl: [0.9, 0.3] },
  sleep: { up: 0.42, low: 0.46, tilt: 0, by: -0.02, br: 0.1, pu: 1, ear: [0.75, -0.1, 0.75], m: [0.035, 0.035, 0, 0, 0.095, 0.1], tl: [0.1, 0.05] },
  angry: { up: -0.38, low: 0.62, tilt: -0.42, by: -0.045, br: -0.5, pu: 0.72, ear: [0.55, -0.7, -0.1], m: [0.1, 0.05, -0.02, 0, 0.09, 2.2], tl: [1.4, 0.8] },
  dizzy: { up: -0.62, low: 0.9, tilt: 0.1, by: 0.03, br: 0.3, pu: 0.6, ear: [0.5, 0, 0.5], m: [0.085, 0.03, 0.0, 0.012, 0.095, 0.4], tl: [0.6, 0.6] },
  smug: { up: -0.12, low: 0.62, tilt: -0.08, by: 0.02, br: -0.1, pu: 1, ear: [0.2, 0, 0.1], m: [0.08, 0.0, 0.03, 0, 0.1, 1], tl: [1.1, 0.7] },
};
const nums = (d) => [d.up, d.low, d.tilt, d.by, d.br, d.pu, ...d.ear, ...d.m, ...d.tl];

let mats = null;
/** velvet: light catches the edges, and a hint of combed strands */
function materials() {
  if (mats) return mats;
  const fur = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
  if (!LOW) fur.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;\nfloat h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat strand = n3(vRest*vec3(95.,26.,95.)+vec3(0.,n3(vRest*14.)*4.,0.)); diffuseColor.rgb *= .87 + .26*strand;')
      .replace('#include <opaque_fragment>', 'float rimK = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.2); outgoingLight *= 1. + rimK * 1.15;\n#include <opaque_fragment>');
  };
  const shine = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0, side: T.DoubleSide }), mouth = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
  return (mats = { fur, shine, mouth });
}

export function body(look, player) {
  look = ((look % 12) + 12) % 12; const G = build(look), { rig, J, names } = skeleton(look), mt = materials(), sk = new T.Skeleton(names.map((n) => J[n]), G.inv), st = STYLE[look], E = EARS[look], bd = BUILD[look];
  rig.joints.stance = new T.Group(); rig.rest.stance = new T.Vector3(); J.stance = rig.joints.stance;
  const add = (g, m, cast) => { const x = new T.SkinnedMesh(g, m); x.frustumCulled = false; x.castShadow = cast; x.receiveShadow = true; rig.root.add(x); x.bind(sk, new T.Matrix4()); return x; };
  const fm = add(G.fur, mt.fur, true); fm.onBeforeShadow = (r, o, c, sc, g) => g.setDrawRange(g.userData.full, g.userData.shadow); fm.onAfterShadow = (r, o, c, sc, g) => g.setDrawRange(0, g.userData.full); add(G.shine, mt.shine, false).receiveShadow = false;
  const mg = mouthGeo(mix(palette(look).dark, INK, 0.55)), mm = new T.Mesh(mg, mt.mouth); mm.frustumCulled = false; J.head.add(mm);
  let seed = look * 1.7 + 0.3, own = Object.assign({}, M.idle, st.idle), want = nums(own), mood = 'idle', blink = 1 + seed % 3, gaze = [0, 0], look2 = [0, 0], nextGaze = 1, reach = { L: 0, R: 0 }, sq = 0, sqv = 0, spin = 0, spinV = 3, first = true; const rnd = () => { seed = (seed * 16.807 + 0.137) % 1; return seed; };
  const cur = want.slice(), drawn = new Float32Array(6).fill(9), P = new T.Vector3(), L = new T.Vector3(), V = new T.Vector3(), LV = new T.Vector3(), acc = new T.Vector3(), ear = [0, 1].map(() => ({ a: [0, 0, 0], v: [0, 0, 0] })), tail = [0, 1, 2, 3].map(() => ({ x: 0.6, y: 0, vx: 0, vy: 0 }));
  const spr = (x, v, to, k, d, h) => { const nv = (v + (to - x) * k * h) * Math.exp(-d * h); return [x + nv * h, nv]; };
  const api = { palm: [0, 0, 1], root: rig.root, joints: rig.joints, rest: rig.rest, tris: G.tris,
    face(m) { mood = M[m] ? m : 'idle'; want = nums(mood === 'idle' ? own : M[mood]); if (m === 'shock' || m === 'happy') sqv += 1.6; },
    update(dt, t) {
      dt = Math.min(dt, 0.1); const k = 1 - Math.exp(-dt * 16), lt = t + look * 0.61; for (let i = 0; i < cur.length; i++) cur[i] += (want[i] - cur[i]) * (first ? 1 : k);
      const hy = J.hips.position.y - rig.rest.hips.y; if (hy < 0) J.hips.position.y = rig.rest.hips.y + hy * (bd.leg / 0.28);
      const w = Math.min(1, Math.max(0, J.stance.position.x)); if (w > 0.01) { STANCE[look](lt, (n, x = 0, y = 0, z = 0) => J[n].quaternion.multiply(QA.setFromEuler(EA.set(x * w, y * w, z * w)))); if (HOP[look]) J.hips.position.y += Math.abs(Math.sin(lt * HOP[look][1])) * HOP[look][0] * w; }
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
      const [up, low, tilt, by, br, pu, el, ef, et] = cur, wag = cur[16], lift = cur[15];
      for (let q = 0; q < steps; q++) {
        sqv += ay * 0.35; [sq, sqv] = spr(sq, sqv, 0, 260, 9, h);
        ear.forEach((e, i) => { const d = i ? -1 : 1, tw = Math.max(0, Math.sin(lt * 1.3 + i * 2.2) - 0.965) * 9; e.v[0] += ay * 1.5 * d - ax * 1.4; e.v[1] += -ay * 1.2; e.v[2] += ay * 2; const to = [(E.lean + el + tw * 0.25) * d, E.fwd + ef, E.droop + et]; for (let a = 0; a < 3; a++) [e.a[a], e.v[a]] = spr(e.a[a], e.v[a], a ? to[a] : to[0], a === 2 ? 130 : 190, 8, h); });
        tail.forEach((s, i) => { s.vy += -ax * (1 + i * 0.5); s.vx += -ay * (0.4 + i * 0.3); const wy = Math.sin(lt * (2 + wag * 5) - i * 0.9) * (0.1 + 0.16 * wag) + (i ? 0.16 : 0.78) * (look % 2 ? -1 : 1), wx = [0.58, 0.5, 0.25, -0.75][i] * Math.min(lift, 1.35) - (i ? 0 : 0.3 * (1 - lift)); [s.x, s.vx] = spr(s.x, s.vx, wx, 90 - i * 12, 7, h); [s.y, s.vy] = spr(s.y, s.vy, wy, 90 - i * 12, 7, h); });
      }
      sq = Math.max(-0.22, Math.min(0.22, sq)); rig.root.scale.set(1 - sq * 0.55, 1 + sq, 1 - sq * 0.55).multiplyScalar(bd.size || 1);
      ear.forEach((e, i) => { const k2 = i ? 'R' : 'L', c = Math.max(-1.2, Math.min(1.2, e.a[1])), b = Math.max(-1.6, Math.min(1.8, e.a[2])); J['ear' + k2].rotation.set(c - reach[k2] * 1.2, (i ? 1 : -1) * -0.18, -Math.max(-2, Math.min(2, e.a[0]))); J['tip' + k2].rotation.set(b * 0.55, 0, (i ? 1 : -1) * b * 0.75 * (E.dir || 1)); });
      ['tail', 'tail2', 'tail3', 'tail4'].forEach((n, i) => J[n].rotation.set(Math.max(-1.6, Math.min(1.6, tail[i].x)), Math.max(-1.2, Math.min(1.2, tail[i].y)), 0));
      // eyes
      blink -= dt; if (blink < -0.16) blink = 1.6 + rnd() * 3.2; const bl = blink < 0 ? Math.sin(Math.min(1, -blink / 0.16) * Math.PI) : 0, U = up + (0.46 - up) * bl, W = low + (0.46 - low) * bl;
      nextGaze -= dt; if (nextGaze < 0) { nextGaze = 0.7 + rnd() * 2; gaze = rnd() < 0.45 ? [0, 0] : [(rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.35]; }
      const g = mood === 'think' ? [0.38, -0.36] : mood === 'sad' ? [gaze[0] * 0.4, -0.16] : mood === 'smug' ? [0.36, 0.02] : mood === 'shock' || mood === 'angry' ? [0, 0] : gaze; for (let i = 0; i < 2; i++) look2[i] += (g[i] - look2[i]) * (1 - Math.exp(-dt * 22));
      for (const s of ['L', 'R']) {
        const d = s === 'L' ? 1 : -1, z = mood === 'dizzy'; J['eye' + s].rotation.set(z ? Math.sin(t * 9 * d) * 0.34 : look2[1], z ? Math.cos(t * 9) * 0.34 : look2[0] - 0.07 * d, 0); const p = pu * (1 + 0.02 * Math.sin(lt * 5)), r = 0.73 * EYE; const z0 = Math.sqrt(EYE * EYE - r * r), z1 = Math.sqrt(Math.max(0, EYE * EYE - r * r * p * p)), a = (EYE - z1) / (EYE - z0); J['iris' + s].scale.set(p, p, a); J['iris' + s].position.z = EYE * (1 - a);
        J['up' + s].rotation.set(U, 0, -tilt * d * (1 - bl)); J['low' + s].rotation.set(W, 0, 0); J['brow' + s].position.set(EX * d, 0.465 + by - bl * 0.012, 0.268); J['brow' + s].rotation.set(0, d * 0.25, -d * (br + 0.1));
      }
      // mouth: chatter while happy, slow breath while asleep
      const m = cur.slice(9, 15); if (mood === 'happy') m[1] *= 0.8 + 0.25 * Math.sin(lt * 11); if (mood === 'sleep') m[1] *= 0.7 + 0.5 * Math.sin(t * 1.5); if (mood === 'sad') m[3] = 0.005 * Math.sin(t * 14); let ch = 0; for (let i = 0; i < 6; i++) ch = Math.max(ch, Math.abs(m[i] - drawn[i])); if (ch > 0.0012) { drawMouth(mg, m, G.surf); drawn.set(m); }
      spinV += Math.abs(ay) * 14 * steps * (acc.y > 0 ? 1 : 0.4); spinV += (2.5 - spinV) * Math.min(1, dt * 1.2); spinV = Math.min(spinV, 40); spin += spinV * dt; J.spin.rotation.set(0, spin, 0); J.flop.rotation.set(Math.max(-0.7, Math.min(0.7, sqv * -0.12)), 0, Math.max(-0.7, Math.min(0.7, (ear[0].a[0] + ear[1].a[0]) * 0.9)));
    },
    dispose() { mg.dispose(); sk.dispose(); } };
  void player; return api;
}
