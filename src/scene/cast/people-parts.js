// Body parts every person shares: heads, hands, shoes, trousers, tops. Each takes the Kit and some options.
import { Kit, SURF } from './people-kit.js';
export const LR = (f) => { f('L', 1); f('R', -1); };
const ARMS = ['armL', 'foreL', 'armR', 'foreR'];
export const TOP = ['hips', 'spine', 'chest'].concat(ARMS), LEGS = ['hips', 'legL', 'shinL', 'legR', 'shinR'];

/** skull + jaw + cheeks + nose + ears melted together. Returns the sculpted group, to lay a face on */
export function head(k, o) {
  const q = Object.assign({ skull: [0.262, 0.25, 0.24], sy: 0.32, jaw: [0.2, 0.15, 0.185], jy: 0.14, jz: 0.03, cheek: 0.085, cx: 0.125, cy: 0.17, cz: 0.13, nose: [0.045, 0.04, 0.05], ny: 0.205, nz: 0.255, ear: 0.062, ey: 0.26, ex: 0.262, neck: 0.075, h: 0.037 }, o), s = [k.ell('head', [0, q.sy, 0], q.skull), k.ell('head', [0, q.jy, q.jz], q.jaw, { k: 0.13 })];
  LR((S, x) => { if (q.cheek) s.push(k.ell('head', [x * q.cx, q.cy, q.cz], [q.cheek, q.cheek * 0.85, q.cheek * 0.9], { k: 0.07 })); if (q.ear) s.push(k.ell('head', [x * q.ex, q.ey, -0.01], [q.ear * 0.55, q.ear * 1.1, q.ear * 0.85], { k: 0.03, rot: [0, x * -0.45, x * -0.12] }), k.ell('head', [x * (q.ex + q.ear * 0.42), q.ey + 0.005, 0.026], [q.ear * 0.3, q.ear * 0.55, q.ear * 0.4], { cut: true, k: 0.02 })); });
  if (q.chin) s.push(k.ell('head', q.chin[0], q.chin[1], { k: 0.06 }));
  if (q.more) s.push(...q.more);
  const face = { f: null }, base = k.sculpt(s, { ghost: true }); // the face sits on the head without its nose
  if (q.nose) { s.push(k.rod('head', [0, q.ny + (q.bridge || 0.05), q.nz - 0.045], [0, q.ny, q.nz - 0.02], 0.018, q.nose[0] * 0.8, { k: 0.04 }), k.ell('head', [0, q.ny, q.nz], q.nose, { k: 0.025 })); if (q.nostril !== 0) LR((S, x) => s.push(k.ell('head', [x * q.nose[0] * 0.8, q.ny - 0.006, q.nz - 0.02], [q.nose[0] * 0.55, q.nose[1] * 0.6, q.nose[2] * 0.6], { k: 0.02 }))); }
  if (q.neck) s.push(k.rod('head', [0, 0.1, -0.01], [0, -0.07, -0.01], q.neck, q.neck * 1.05, { k: 0.05 }));
  k.skin = q.skin; k.sculpt(s, { color: q.skin, color2: q.skin2, pat: q.pat, surf: SURF.skin, h: q.h, to: 'head' }); return base;
}
/** soft round blush laid on the cheeks */
export function cheeks(k, g, color, x = 0.17, y = 0.17, r = 0.036, skin = k.skin) { LR((S, s) => k.print(g, 'head', Array.from({ length: 12 }, (_, i) => [s * x + Math.cos(i / 12 * 6.2832) * r * 1.35, y + Math.sin(i / 12 * 6.2832) * r * 1.05]), [s * x, y], { color, fade: skin || color, surf: SURF.skin, lift: 0.0025, rings: 3 })); }
/** chunky four-fingered hands */
export function hands(k, color, o = {}) {
  const z = (o.size || 1.12) * 1.14, S = o.surf || SURF.skin;
  LR((s, x) => { const j = 'hand' + s, ca = Math.cos(0.95), sa = Math.sin(0.95), p = (a, b, c) => [x * (a * ca + c * sa) * z, b * z, (c * ca - a * sa) * z], q = [k.ell(j, p(0, -0.045, 0), [0.042 * z, 0.06 * z, 0.06 * z], { rot: [0, x * 0.95, 0] }), k.rod(j, p(0, 0.035, 0), p(0, -0.02, 0), 0.04 * z, 0.045 * z, { k: 0.03 })];
    // fingers are separate rounded rods, so they read as fingers from across the room
    const fing = (a, b, c, ra, rb) => k.tube([a, b, c], [ra, rb, rb * 0.98], { to: j, on: j, color, surf: S, round: true, rad: 6 });
    if (o.grip === s) { for (const c of [-0.043, 0, 0.043]) { k.tube([p(0.012, -0.055, c), p(-0.012, -0.1, c * 1.05), p(-0.062, -0.1, c * 1.05), p(-0.072, -0.06, c)], [0.026 * z, 0.0245 * z, 0.0235 * z], { to: j, on: j, color, surf: S, round: true, rad: 6 }); } k.tube([p(-0.02, -0.01, -0.04), p(-0.06, -0.04, -0.045), p(-0.088, -0.066, -0.015)], [0.028 * z, 0.0255 * z], { to: j, on: j, color, surf: S, round: true, rad: 6 }); k.sculpt(q, { color, surf: S, h: 0.03, to: j }); return; }
    [[-0.043, -0.108, -0.2], [0.0, -0.12, 0], [0.043, -0.107, 0.22]].forEach(([c, y, f]) => fing(p(0.004, -0.06, c * 0.88), p(0.004, -0.09, c * 1.1), p(-0.02, y - 0.036, c * 1.36), 0.0255 * z, 0.0235 * z)); fing(p(-0.004, -0.02, -0.035), p(-0.014, -0.052, -0.078), p(-0.034, -0.108, -0.094), 0.027 * z, 0.0245 * z);
    k.sculpt(q, { color, surf: S, h: o.h || 0.03, to: j }); if (o.cuff) k.band(j, [0, 0.035, 0], 0.052 * z, 0.052 * z, 0.017, { tall: 1.5, color: o.cuff, surf: SURF.satin, seg: 14 }); });
}
/** big rounded shoes with a sole. len, tall: boot height */
export function shoes(k, color, sole, o = {}) {
  const w = o.w || 0.07, l = o.len || 0.12;
  LR((s, x) => { const j = 'foot' + s, q = [k.ell(j, [x * 0.008, 0.012, 0.03], [w, 0.062, l * 0.85]), k.ell(j, [x * 0.014, 0.004, 0.03 + l * 0.6], [w * 1.12, 0.054, l * 0.6], { k: 0.04 }), k.rod(j, [0, 0.0, -0.02], [0, o.tall || 0.05, -0.012], w * 0.85, o.top || w * 0.85, { k: 0.04 })];
    k.sculpt(q, { color, color2: o.color2, pat: o.pat ? (X, Y, Z) => o.pat(X, Y, Z, s) : null, surf: o.surf || SURF.gloss, h: o.h || 0.031, lite: 0.0125, to: o.tall > 0.12 ? ['foot' + s, 'shin' + s] : j }); if (sole) { const R = w * 1.17; k.lathe(j, [[R * 0.6, -0.066], [R * 0.94, -0.066], [R, -0.058], [R, -0.034], [R * 0.9, -0.024]], { at: [x * 0.012, 0, 0.045 + (l - 0.12) * 0.5], sz: l * 1.2 / R, seg: 16, color: sole, surf: SURF.satin }); } });
}
/** trousers or leggings: hip shapes + two legs. r = [thigh, knee, ankle] */
export function legs(k, color, o = {}) {
  const r = o.r || [0.088, 0.075, 0.072], hw = o.hip || [0.165, 0.11, 0.13], e = o.end === undefined ? 0.03 : o.end, s = o.nohip ? [] : [k.ell('hips', [0, 0.02, 0], hw)];
  const q = Object.assign({ color, surf: SURF.cloth, h: 0.042, to: LEGS }, o); if (o.more) s.push(...o.more); if (s.length) k.sculpt(s, q);
  LR((S) => { const g = [k.rod('leg' + S, [0, 0.0, 0], [0, 0, 0], r[0], r[1], { to: 'shin' + S })]; if (!o.short) g.push(k.rod('shin' + S, [0, 0, 0], [0, e, 0], r[1], r[2], { to: 'foot' + S, k: 0.04 })); k.sculpt(g, Object.assign({ fine: !!o.pat || r[2] > 0 && r[2] < 0.07 }, q, { to: ['hips', 'leg' + S, 'shin' + S] })); });
}
/** jacket, shirt or jumper: chest, tummy and sleeves in one skin. chest/belly/hem = [rx, ry, rz], sleeve = [shoulder, elbow, wrist] radii; sleeve[2] = 0 for short */
export function top(k, color, o = {}) {
  const c = o.chest || [0.195, 0.16, 0.145], b = o.belly || [0.175, 0.17, 0.148], r = (o.sleeve || [0.076, 0.066, 0.064]).map((v) => v * 1.1), s = [k.ell('chest', [0, 0.05, 0], c), k.ell('spine', [0, 0.08, o.bz || 0.01], b, { k: 0.1 })]; if (o.hem) s.push(k.ell('hips', [0, 0.03, 0], o.hem, { k: 0.08 }));
  if (o.neck !== 0) s.push(k.rod('chest', [0, 0.12, -0.005], [0, 0.195, -0.008], 0.1, o.neck || 0.078, { k: 0.07 }));
  if (r[0]) LR((S) => { s.push(k.rod('arm' + S, [0, 0, 0], [0, 0, 0], r[0], r[1], { to: 'fore' + S, k: 0.055 })); if (r[2]) s.push(k.rod('fore' + S, [0, 0, 0], [0, 0.035, 0], r[1], r[2], { to: 'hand' + S, k: 0.03 })); });
  if (o.more) s.push(...o.more); return k.sculpt(s, Object.assign({ color, surf: SURF.cloth, h: 0.042, to: TOP }, o));
}
/** bare arms or legs under short sleeves and shorts */
export function skinLimb(k, color, a, b, r0, r1, o = {}) { LR((S) => k.sculpt([k.rod(a + S, o.from || [0, 0, 0], [0, 0, 0], r0, (r0 + r1) / 2, { to: b + S }), k.rod(b + S, [0, 0, 0], o.end || [0, 0.02, 0], (r0 + r1) / 2, r1, { to: (b === 'fore' ? 'hand' : 'foot') + S, k: 0.03 })], Object.assign({ color, surf: SURF.skin, h: 0.036, fine: true, to: [a + S, b + S] }, o))); }
export { Kit, SURF };
