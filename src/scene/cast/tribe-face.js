// Faces of the Ruckus: the list of moods, and the inside of the mouth (teeth, tongue, lips) that follows the hole the shader opens.
import * as T from '../vendor/three.js';
const col = (h) => new T.Color(h);
/** up/low: lid angles (-1 wide open … 0.45 shut), tilt: slope of the upper lid (+ sad, - cross), by/br: brow height and slant (+ worried, - cross), as: left brow and lid up, right ones down,
 * pu: pupil, ear: lift, fwd, tip droop, m: mouth [half width, opening, corners up, wobble, height, teeth (2 = clenched), tongue, skew], ck: cheeks, tl: tail lift and wag */
export const MOODS = {
  idle: { up: -0.8, low: 0.95, tilt: 0, by: 0, br: 0, as: 0.02, pu: 1, ear: [0, 0, 0], m: [0.085, 0, 0.024, 0, 0.1, 1, 0.6, 0.004], ck: 0.25, tl: [1, 0.5] },
  happy: { up: -0.8, low: 0.6, tilt: 0.05, by: 0.035, br: 0.16, as: 0.03, pu: 1.15, ear: [-0.12, 0.12, 0], m: [0.122, 0.112, 0.041, 0, 0.108, 1, 1, 0.006], ck: 1, tl: [1.25, 1.6] },
  sad: { up: -0.6, low: 0.82, tilt: 0.36, by: 0.012, br: 0.62, as: 0.01, pu: 1.3, ear: [1.05, -0.35, 0.9], m: [0.068, 0.022, -0.046, 0.004, 0.088, 0.3, 0.5, 0], ck: -0.1, tl: [0.15, 0.15] },
  shock: { up: -1.25, low: 1.25, tilt: 0, by: 0.085, br: 0.2, as: 0.03, pu: 0.5, ear: [-0.28, 0.25, -0.25], m: [0.066, 0.15, 0.004, 0, 0.112, 0.7, 0.8, 0], ck: -0.35, tl: [1.5, 0.3] },
  think: { up: -0.5, low: 0.72, tilt: 0, by: 0.02, br: -0.05, as: 0.2, pu: 0.92, ear: [0.12, 0, 0.15], m: [0.05, 0, -0.008, 0, 0.1, 1, 0, 0.022], ck: 0.1, tl: [0.9, 0.3] },
  sleep: { up: 0.42, low: 0.46, tilt: 0, by: -0.01, br: 0.12, as: 0, pu: 1, ear: [0.75, -0.1, 0.75], m: [0.04, 0.045, 0, 0, 0.095, 0.4, 0.8, 0.012], ck: 0.2, tl: [0.1, 0.05] },
  angry: { up: -0.42, low: 0.6, tilt: -0.42, by: -0.04, br: -0.75, as: 0.02, pu: 0.68, ear: [0.55, -0.7, -0.1], m: [0.108, 0.07, -0.024, 0, 0.108, 2, 0, 0], ck: 0.45, tl: [1.4, 0.8] },
  dizzy: { up: -0.55, low: 0.85, tilt: 0.1, by: 0.03, br: 0.3, as: 0.22, pu: 0.6, ear: [0.5, 0, 0.5], m: [0.085, 0.055, 0, 0.01, 0.1, 0.8, 1.6, 0.014], ck: 0, tl: [0.6, 0.6] },
  smug: { up: -0.2, low: 0.55, tilt: -0.08, by: 0.02, br: -0.15, as: 0.24, pu: 1, ear: [0.2, 0, 0.1], m: [0.085, 0.012, 0.026, 0, 0.1, 1, 0, 0.03], ck: 0.7, tl: [1.1, 0.7] },
};
/** one flat list, so that moods can melt into each other. ear 7-9, mouth 10-17, tail 18-19 */
export const nums = (d) => [d.up, d.low, d.tilt, d.by, d.br, d.as || 0, d.pu, ...d.ear, ...d.m, ...(d.m.length < 8 ? [0.6, 0] : []), ...d.tl, d.ck === undefined ? 0.2 : d.ck];

export function mouth(low, lip, tongueCol) {
  const BC = 11, BR = 7, TN = 6, TC = 25, TR = 5, KC = 9, KR = 6, LC = low ? 20 : 32, LR = low ? 4 : 6, idx = [], C = [], push = (c) => C.push(c.r, c.g, c.b), mix = (a, b, k) => a.clone().lerp(b, k);
  const grid = (rows, cols, ring) => { const o = C.length / 3; for (let i = 0; i < rows - 1; i++) for (let j = 0; j < (ring ? cols : cols - 1); j++) { const a = o + i * cols + j, b = o + i * cols + ((j + 1) % cols); idx.push(a, a + cols, b, b, a + cols, b + cols); } return o; };
  const deep = col('#22040e'), gum = col('#a3263f'), bag = grid(BR, BC); for (let i = 0; i < BR; i++) for (let j = 0; j < BC; j++) push(mix(gum, deep, Math.min(1, Math.sin((i / (BR - 1)) * Math.PI) * Math.sin((j / (BC - 1)) * Math.PI) * 1.7)));
  const teeth = []; for (let q = 0; q < 2; q++) { teeth.push(grid(TR, TC)); for (let i = 0; i < TR; i++) for (let j = 0; j < TC; j++) push(mix(col('#fffaf0'), col('#d8b894'), i === 0 ? 0.5 : j % 4 === 0 ? 0.13 : 0)); }
  const tongue = grid(KR, KC); for (let i = 0; i < KR; i++) for (let j = 0; j < KC; j++) push(mix(tongueCol, deep, j === (KC - 1) / 2 ? 0.28 : i === 0 ? 0.5 : 0));
  const lips = grid(LC + 1, LR, true); for (let i = 0; i <= LC; i++) for (let j = 0; j < LR; j++) push(lip);
  const n = C.length / 3, g = new T.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(idx);
  const set = (o, x, y, z) => { p[o * 3] = x; p[o * 3 + 1] = y; p[o * 3 + 2] = z; };
  /** m as in MOODS.m; surf(x, y) → depth of the closed face */
  const draw = (m, surf) => {
    const [w, o, k, wob, y0, bite, tg, sk] = m, J = Math.max(0, o), line = (u) => y0 + k * u * u + sk * u + wob * Math.sin(u * 9), arch = (u) => Math.max(0, 1 - u * u), top = (u) => line(u) + J * 0.1 * Math.sqrt(arch(u)), bot = (u) => line(u) - J * Math.pow(arch(u), 0.6), z = (x, y, u) => { const a = surf(x, line(u) + 0.004), t = J > 0.001 ? Math.max(0, Math.min(1, (line(u) - y) / J)) : 0; return a + (surf(x, line(u) - 0.02) - J * 0.2 - a) * t; };
    const open = J > 0.006;
    for (let i = 0; i < BR; i++) for (let j = 0; j < BC; j++) { const u = -Math.cos((j / (BC - 1)) * Math.PI) * 1.0, v = i / (BR - 1), a = top(u) + 0.007, b = bot(u) - 0.007, y = a + (b - a) * v; set(bag + i * BC + j, u * w, y, z(u * w, y, u) - 0.004 - (open ? 0.1 : 0.001) * Math.sin(v * Math.PI) * Math.sqrt(arch(u))); }
    // one smooth row of teeth above, its edge gently scalloped; the row below only shows when they are clenched
    const clench = Math.max(0, Math.min(1, bite - 1)), W = w * 0.9; for (let row = 0; row < 2; row++) for (let j = 0; j < TC; j++) {
      const a = (j / (TC - 1)) * 2 - 1, u = a * 0.9, s = Math.sqrt(Math.abs(Math.sin(a * Math.PI * TN / 2))), gap = J * (0.1 * Math.sqrt(arch(u)) + Math.pow(arch(u), 0.6)), slim = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 5)), 0.5), h = !open ? 0 : row ? clench * gap * 0.6 : (Math.min(0.044, gap * 0.4) * Math.min(1, bite) * (1 - clench) + clench * gap * 0.53) * (0.55 + 0.45 * slim) * (0.88 + 0.12 * s), y0b = row ? bot(u) - 0.004 : top(u) + 0.004;
      for (let i = 0; i < TR; i++) { const v = i / (TR - 1), y = y0b + (row ? 1 : -1) * h * v; set(teeth[row] + i * TC + j, a * W, y, z(a * W, y, u) - 0.012 - (1 - s) * 0.0022 - Math.pow(v, 5) * 0.006 - a * a * 0.006 - (row ? 0.006 : 0) - (open ? 0 : 0.02)); } }
    const tw = w * 0.66 * Math.min(1, tg), out = Math.max(0, tg - 1); for (let i = 0; i < KR; i++) for (let j = 0; j < KC; j++) { const v = i / (KR - 1), a = (j / (KC - 1)) * 2 - 1, bend = Math.sqrt(Math.max(0, 1 - a * a)), y = bot(a * 0.55) + J * (0.05 + 0.46 * bend * Math.sin((0.22 + v * 0.78) * Math.PI * 0.62)) - J * 0.3 * v - out * J * 0.5 * v; set(tongue + i * KC + j, a * tw * (1 - 0.25 * v * v), open && tg > 0.05 ? y : bot(0), z(a * tw, bot(a * 0.55), a * 0.6) - (open ? 0.062 - 0.05 * Math.sin(v * Math.PI * 0.5) - out * 0.05 * v : 0.03) - (Math.abs(a) < 0.1 ? 0.004 : 0)); }
    for (let i = 0; i <= LC; i++) { const a = (i / LC) * Math.PI * 2, u = Math.cos(a), up = Math.sin(a) >= 0, x = u * w, th = (up ? 0.0065 : 0.0085) * (0.55 + 0.45 * Math.sqrt(arch(u))), y = up ? top(u) + th * 0.35 : bot(u) - th * 0.35, zz = z(x, y, u) + 0.001, l = 1 / Math.hypot(u / w, Math.sin(a) / (J * 0.6 + 0.02)), ex = (u / w) * l, ey = (Math.sin(a) / (J * 0.6 + 0.02)) * l; for (let j = 0; j < LR; j++) { const b = (j / LR) * Math.PI * 2, cr = Math.cos(b), sr = Math.sin(b); set(lips + i * LR + j, x + ex * cr * th, y + ey * cr * th, zz + sr * th); } }
    g.computeVertexNormals(); const N = g.attributes.normal.array; for (let j = 0; j < LR; j++) { const q = (lips + j) * 3, e = (lips + LC * LR + j) * 3; for (let r = 0; r < 3; r++) N[q + r] = N[e + r] = N[q + r] + N[e + r]; } g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  };
  return { g, draw, tris: idx.length / 3 };
}
