// Body parts every person shares: heads, hands, shoes, trousers, tops. Each takes the Kit and some options.
import * as THREE from '../vendor/three.js';
import { Kit, SURF, TEX, LOW, smooth as SM } from './people-kit.js';
export const LR = (f) => { f('L', 1); f('R', -1); };
const ARMS = ['armL', 'foreL', 'armR', 'foreR'];
export const TOP = ['hips', 'spine', 'chest'].concat(ARMS), LEGS = ['hips', 'legL', 'shinL', 'legR', 'shinR'];

/** skull + jaw + cheeks + nose + ears melted together. Returns the sculpted group, to lay a face on */
export function head(k, o) {
  const q = Object.assign({ skull: [0.262, 0.25, 0.24], sy: 0.32, jaw: [0.2, 0.15, 0.185], jy: 0.14, jz: 0.03, cheek: 0.085, cx: 0.125, cy: 0.17, cz: 0.13, nose: [0.045, 0.04, 0.05], ny: 0.205, nz: 0.255, ear: 0.062, ey: 0.26, ex: 0.262, neck: 0.075, h: 0.024 }, o), s = [k.ell('head', [0, q.sy, 0], q.skull), k.ell('head', [0, q.jy, q.jz], q.jaw, { k: 0.13 })];
  LR((S, x) => { if (q.cheek) s.push(k.ell('head', [x * q.cx, q.cy, q.cz], [q.cheek, q.cheek * 0.85, q.cheek * 0.9], { k: 0.07 })); if (q.ear) s.push(k.ell('head', [x * q.ex, q.ey, -0.01], [q.ear * 0.55, q.ear * 1.1, q.ear * 0.85], { k: 0.03, rot: [0, x * -0.45, x * -0.12] }), k.ell('head', [x * (q.ex + q.ear * 0.42), q.ey + 0.005, 0.026], [q.ear * 0.3, q.ear * 0.55, q.ear * 0.4], { cut: true, k: 0.02 })); });
  if (q.chin) s.push(k.ell('head', q.chin[0], q.chin[1], { k: 0.06 }));
  if (q.more) s.push(...q.more);
  const face = { f: null }, base = k.sculpt(s, { ghost: true }); // the face sits on the head without its nose
  if (q.nose) { s.push(k.rod('head', [0, q.ny + (q.bridge || 0.05), q.nz - 0.045], [0, q.ny, q.nz - 0.02], 0.018, q.nose[0] * 0.8, { k: 0.04 }), k.ell('head', [0, q.ny, q.nz], q.nose, { k: 0.025 })); if (q.nostril !== 0) LR((S, x) => s.push(k.ell('head', [x * q.nose[0] * 0.8, q.ny - 0.006, q.nz - 0.02], [q.nose[0] * 0.55, q.nose[1] * 0.6, q.nose[2] * 0.6], { k: 0.02 }))); }
  if (q.nose && q.nostril !== 0) k.nostrils = [q.nose[0] * 0.52, q.ny - q.nose[1] * 0.72, q.nz + q.nose[2] * 0.3, q.nose[0] * 0.24];
  if (q.neck) s.push(k.rod('head', [0, 0.1, -0.01], [0, -0.07, -0.01], q.neck, q.neck * 1.05, { k: 0.05 }));
  // the skin waits for face() to say where the holes go. Colour lives: warm cheeks, nose, ears and chin, cooler round the eyes
  const A = new THREE.Color(q.skin), W = new THREE.Color(q.blush || '#' + new THREE.Color(q.skin).lerp(new THREE.Color('#d8203a'), 0.42).getHexString()), D = new THREE.Color(q.skin).multiplyScalar(0.72), bl = q.rosy === undefined ? 0.42 : q.rosy, sp = (x, y, z, a, b, c, r) => Math.exp(-((x - a) * (x - a) + (y - b) * (y - b) + (z - c) * (z - c)) / (r * r));
  k.skin = q.skin; k.tone = (x, y, z, C) => { const X = Math.abs(x); C.copy(A).lerp(D, 0.4 * sp(X, y, z, 0.1, 0.3, 0.2, 0.09) + 0.25 * sp(X, y, z, 0, 0.0, 0.1, 0.09)); return C.lerp(W, Math.min(0.9, bl * (sp(X, y, z, q.cx + 0.035, q.cy + 0.005, q.cz + 0.05, 0.075) * 0.85 + sp(X, y, z, 0, q.ny, q.nz, 0.05) * 0.7 + sp(X, y, z, q.ex, q.ey, 0, 0.07) * 0.6) + 0.12 * sp(X, y, z, 0, 0.01, 0.17, 0.06))); };
  k.pending = { s, o: { color: q.skin, surf: SURF.skin, ...TEX.skin, h: q.h, lite: 0.0035, to: 'head' } }; return base;
}
/** anything fluffy: curls, fur trims, bobbles. n layers standing thick metres off the shape */
export const fluff = (k, shapes, o, n = 4, thick = 0.035) => k.shells(k.sculpt(shapes, Object.assign({ surf: SURF.hair, h: 0.042, lite: LOW ? 0.0045 : 0.012, fine: true }, TEX.coil, o)), n, thick);
/** hands in one piece: palm, thumb and four fingers that curl on a bone of their own (curlL, curlR), with nails. o: size, grip: the hand that holds something, glove: no nails */
export function hands(k, color, o = {}) {
  const z = (o.size || 1.12) * 1.1, S = o.surf || SURF.skin, skin = S === SURF.skin, A = new THREE.Color(color), W = skin ? new THREE.Color(color).lerp(new THREE.Color('#d8203a'), 0.22) : new THREE.Color(color).multiplyScalar(0.92);
  LR((s, x) => {
    const j = 'hand' + s, ca = Math.cos(0.95), sa = Math.sin(0.95), p = (a, b, c) => [x * (a * ca + c * sa) * z, b * z, (c * ca - a * sa) * z], hold = o.grip === s, q = [k.rod(j, p(0, 0.04, 0), p(0, -0.03, 0), 0.034 * z, 0.036 * z, {}), k.ell(j, p(0.002, -0.05, 0), [0.03 * z, 0.05 * z, 0.056 * z], { rot: [0, x * 0.95, 0], k: 0.03 }), k.ell(j, p(-0.012, -0.045, -0.034), [0.026 * z, 0.036 * z, 0.026 * z], { rot: [0, x * 0.95, 0], k: 0.02 })], F = [[-0.043, 0.03, 0.026, 0.0182], [-0.0145, 0.034, 0.03, 0.019], [0.0145, 0.032, 0.028, 0.0182], [0.042, 0.025, 0.022, 0.0165]], tips = [];
    // [across, first joint, second joint, thickness]
    F.forEach(([c, l1, l2, r], i) => { const y0 = -0.086 + Math.abs(c) * 0.16, fan = c * 0.22, B = hold ? [p(0.006, y0, c), p(-0.012, y0 - 0.034, c), p(-0.056, y0 - 0.03, c * 0.96), p(-0.066, y0 + 0.008, c * 0.94)] : [p(0.004, y0, c), p(0.002, y0 - l1, c + fan * 0.6), p(-0.012, y0 - l1 - l2, c + fan)]; for (let n = 0; n + 1 < B.length; n++) q.push(k.rod(j, B[n], B[n + 1], r * z * (1.06 - n * 0.06), r * z * (1 - n * 0.06), { k: n ? 0.008 : 0.011 })); tips.push([B[B.length - 1], r, i]); });
    const th = hold ? [p(-0.012, -0.03, -0.04), p(-0.05, -0.055, -0.05), p(-0.082, -0.07, -0.022)] : [p(-0.01, -0.028, -0.04), p(-0.022, -0.056, -0.074), p(-0.034, -0.094, -0.084)]; q.push(k.rod(j, th[0], th[1], 0.024 * z, 0.0205 * z, { k: 0.02 }), k.rod(j, th[1], th[2], 0.0205 * z, 0.018 * z, { k: 0.01 }));
    const y1 = k.pt(j, p(0, -0.078, 0)).y, bone = 'curl' + s; if (!hold) k.bone(bone, j, p(0, -0.08, 0));
    const to = hold ? j : (P) => { const l = P.y - y1; void l; const d = k.pt(j, [0, 0, 0]).distanceTo(P) / z, side = P.clone().sub(k.pt(j, p(0, 0, 0))), c = side.dot(k.pt(j, p(0, 0, 1)).sub(k.pt(j, [0, 0, 0])).normalize()) / z, w = SM(0.078, 0.098, d) * SM(-0.064, -0.054, c); return w > 0.01 ? [[bone, w], [j, 1 - w]] : [[j, 1]]; };
    k.sculpt(q, Object.assign({ color, surf: S, h: o.h || 0.015, lite: 0.0042, to, tint: (P, C) => { const d = k.pt(j, [0, 0, 0]).distanceTo(P) / z; C.copy(A).lerp(W, 0.3 + 0.5 * SM(0.09, 0.15, d)); } }, skin ? TEX.skin : o.tex || TEX.leather));
    if (!o.glove && skin && !hold && !LOW) { const nail = o.nail || '#' + new THREE.Color(color).lerp(new THREE.Color('#ffc8bc'), 0.3).getHexString(); tips.concat([[th[2], 0.018, 4]]).forEach(([t, r, i]) => { const out = p(1, 0, 0), l = Math.hypot(...out), f = i === 4 ? 0.7 : 0.86; k.ball(j, [t[0] + out[0] / l * r * z * f, t[1] - r * z * 0.35, t[2] + out[2] / l * r * z * f], [r * 0.36 * z, r * 0.68 * z, r * 0.66 * z], nail, [0.2, 0, 0.05], { rot: [0, x * 0.95, 0], seg: 7, seg2: 4, big: true, to: i === 4 ? j : bone, on: j }); }); }
    if (o.cuff) k.band(j, [0, 0.03, 0], 0.05 * z, 0.05 * z, 0.018, Object.assign({ tall: 1.6, color: o.cuff, surf: SURF.cloth, seg: 18 }, TEX.knit, { ts: 7 }));
  });
}
/** big rounded shoes with a sole. len, tall: boot height */
export function shoes(k, color, sole, o = {}) {
  const w = o.w || 0.07, l = o.len || 0.12;
  LR((s, x) => { const j = 'foot' + s, q = [k.ell(j, [x * 0.008, 0.012, 0.03], [w, 0.062, l * 0.85]), k.ell(j, [x * 0.014, 0.004, 0.03 + l * 0.6], [w * 1.12, 0.054, l * 0.6], { k: 0.04 }), k.rod(j, [0, 0.0, -0.02], [0, o.tall || 0.05, -0.012], w * 0.85, o.top || w * 0.85, { k: 0.04 })];
    k.sculpt(q, { color, color2: o.color2, pat: o.pat ? (X, Y, Z) => o.pat(X, Y, Z, s) : null, surf: o.surf || SURF.gloss, h: o.h || 0.026, lite: 0.007, ...(o.tex || {}), seam: o.seam, to: o.tall > 0.12 ? ['foot' + s, 'shin' + s] : j }); if (sole) { const R = w * 1.17; k.lathe(j, [[R * 0.6, -0.066], [R * 0.94, -0.066], [R, -0.058], [R, -0.034], [R * 0.9, -0.024]], { at: [x * 0.012, 0, 0.045 + (l - 0.12) * 0.5], sz: l * 1.2 / R, seg: 16, color: sole, surf: SURF.satin }); } });
}
/** roller boots: laced leather, a plate, four wheels and a toe stop */
export function skates(k, color, trim, metal) {
  LR((s, x) => {
    const j = 'foot' + s, g = k.sculpt([k.ell(j, [x * 0.006, 0.05, 0.02], [0.068, 0.058, 0.1]), k.ell(j, [x * 0.01, 0.042, 0.105], [0.073, 0.05, 0.068], { k: 0.04 }), k.rod(j, [0, 0.04, -0.03], [0, 0.17, -0.012], 0.06, 0.066, { k: 0.05 })], { color, color2: trim, pat: (X, Y, Z) => Math.max(0.028 - Math.abs(Z - k.pt(j, [0, 0, -0.075]).z - (Y - 0.07) * 0.2), Z - k.pt(j, [0, 0, 0.136]).z), surf: SURF.leather, h: 0.022, lite: 0.004, to: [j, 'shin' + s], ...TEX.leather, tb: 0.35 }), z = (y) => k.front(g, j, 0, y);
    for (let i = 0; i < 4; i += LOW ? 3 : 1) { const y = 0.098 + i * 0.022, w = 0.026; for (const q of [-1, 1]) k.tube([[-w * q, y - 0.007, z(y - 0.007) - 0.002], [0, y, z(y) + 0.005], [w * q, y + 0.007, z(y + 0.007) - 0.002]], 0.0058, { to: j, on: j, color: trim, surf: SURF.satin, seg: 4, rad: 5 }); }
    if (!LOW) LR((q, e) => k.tube([[0, 0.094, z(0.094) + 0.006], [e * 0.028, 0.104, z(0.096) + 0.012], [e * 0.038, 0.084, z(0.084) + 0.006], [0, 0.092, z(0.092) + 0.007]], 0.005, { to: j, on: j, color: trim, surf: SURF.satin, seg: 8, rad: 5 }));
    k.lathe(j, [[0.001, -0.008], [0.064, -0.008], [0.072, -0.003], [0.072, 0.014], [0.062, 0.022]], { at: [x * 0.008, 0, 0.045], sz: 1.75, seg: 22, color: trim, surf: SURF.gloss }); k.lathe(j, [[0.001, -0.03], [0.034, -0.03], [0.036, -0.012], [0.03, -0.006]], { at: [0, 0, 0.045], sz: 2.6, seg: 16, color: metal, surf: SURF.metal });
    for (const [X, Z] of [[-0.05, -0.035], [0.05, -0.035], [-0.05, 0.105], [0.05, 0.105]]) if (LOW) k.ball(j, [X, -0.034, Z], [0.018, 0.036, 0.036], trim, SURF.gloss); else k.lathe(j, X > 0 ? [[0.036, -0.012], [0.036, 0.012], [0.029, 0.02], [0.013, 0.016], [0.001, 0.02]].map(([a, b]) => [a, -b]).reverse() : [[0.036, -0.012], [0.036, 0.012], [0.029, 0.02], [0.013, 0.016], [0.001, 0.02]], { at: [X, -0.034, Z], rot: [0, 0, 1.571], seg: 11, color: trim, surf: SURF.gloss, tint: (P, C) => { const c = k.pt(j, [X, -0.034, Z]); if (Math.hypot(P.y - c.y, P.z - c.z) < 0.0145) C.set(metal); } });
    k.ball(j, [0, -0.012, 0.172], [0.021, 0.021, 0.019], trim, SURF.gloss, { big: true, seg: 10, seg2: 7 });
  });
}
/** trousers or leggings: hip shapes + two legs. r = [thigh, knee, ankle] */
export function legs(k, color, o = {}) {
  const r = o.r || [0.088, 0.075, 0.072], hw = o.hip || [0.165, 0.11, 0.13], e = o.end === undefined ? 0.03 : o.end, s = o.nohip ? [] : [k.ell('hips', [0, 0.02, 0], hw)], wide = r[2] > 0.1; // seat and both legs in one skin; flares meet in a middle seam
  const q = Object.assign({ color, surf: SURF.cloth, h: 0.03, to: LEGS, fold: creases(), ...TEX.cotton }, o); if (o.more) s.push(...o.more);
  LR((S) => { const g = [k.rod('leg' + S, [0, 0.0, 0], [0, 0, 0], r[0], r[1], { to: 'shin' + S, k: 0.045 })]; if (!o.short) g.push(k.rod('shin' + S, [0, 0, 0], [0, e, 0], r[1], r[2], { to: 'foot' + S, k: 0.04 })); if (wide) k.sculpt([...s, k.box('hips', [(S === 'L' ? -1 : 1) * 0.256, 0, 0], [0.25, 0.4, 0.4], { cut: true, k: 0, r: 0.001 }), ...g], Object.assign({}, q, { to: ['hips', 'leg' + S, 'shin' + S] })); else s.push(...g); }); if (!wide) k.sculpt(s, Object.assign({ fine: !!o.pat || r[2] > 0 && r[2] < 0.07 }, q));
}
/** where cloth creases: elbows, knees, armpits, waist and crotch */
export const creases = (base = 0.1, amt = 0.9) => (p, w, k) => { if (!k.bends) k.bends = [['foreL', 0.1], ['foreR', 0.1], ['shinL', 0.12], ['shinR', 0.12], ['armL', 0.13], ['armR', 0.13], ['spine', 0.13], ['legL', 0.13], ['legR', 0.13]].map(([n, r]) => [k.pt(n, [0, 0, 0]), r]); let q = 0; for (const [c, r] of k.bends) { const d = c.distanceTo(p) / r; q = Math.max(q, Math.exp(-d * d)); } return base + amt * q; };
/** jacket, shirt or jumper: chest, tummy, shoulders and sleeves in one skin. chest/belly/hem = [rx, ry, rz], sleeve = [shoulder, elbow, wrist] radii; sleeve[2] = 0 for short */
export function top(k, color, o = {}) {
  const c = o.chest || [0.195, 0.16, 0.145], b = o.belly || [0.175, 0.17, 0.148], r = (o.sleeve || [0.076, 0.066, 0.064]).map((v) => v * 1.1), s = [k.ell('chest', [0, 0.05, 0], c), k.ell('spine', [0, 0.08, o.bz || 0.01], b, { k: 0.1 })]; if (o.hem) s.push(k.ell('hips', [0, 0.03, 0], o.hem, { k: 0.08 }));
  if (o.neck !== 0) s.push(k.rod('chest', [0, 0.12, -0.005], [0, 0.195, -0.008], 0.1, o.neck || 0.078, { k: 0.07 }));
  if (r[0]) LR((S, x) => { s.push(k.rod('chest', [x * 0.05, 0.15, -0.012], [x * 0.0, -0.005, -0.004], 0.052, r[0] * 0.86, { to: 'arm' + S, k: 0.06 }), k.rod('arm' + S, [0, 0, 0], [0, 0, 0], r[0], r[1], { to: 'fore' + S, k: 0.055 })); if (r[2]) s.push(k.rod('fore' + S, [0, 0, 0], [0, 0.035, 0], r[1], r[2], { to: 'hand' + S, k: 0.03 })); });
  if (o.more) s.push(...o.more); return k.sculpt(s, Object.assign({ color, surf: SURF.cloth, h: 0.03, to: TOP, fold: creases(), ...TEX.cotton, seam: r[0] && !LOW ? (x, y, z, w) => { let a = 0; for (const q of w) if (/^(arm|fore)/.test(q[0])) a += q[1]; return (a - 0.42) * 0.11; } : null }, o));
}
/** bare arms or legs under short sleeves and shorts */
export function skinLimb(k, color, a, b, r0, r1, o = {}) { LR((S) => k.sculpt([k.rod(a + S, o.from || [0, 0, 0], [0, 0, 0], r0, (r0 + r1) / 2, { to: b + S }), k.rod(b + S, [0, 0, 0], o.end || [0, 0.02, 0], (r0 + r1) / 2, r1, { to: (b === 'fore' ? 'hand' : 'foot') + S, k: 0.03 })], Object.assign({ color, surf: SURF.skin, h: 0.028, ...TEX.skin, fine: true, to: [a + S, b + S] }, o))); }
export { Kit, SURF, TEX };
