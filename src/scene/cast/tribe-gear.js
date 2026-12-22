// What tells the twelve Ruckus animals apart: ears, hairdo, headgear, palette. Head space: eyes at y 0.27, crown at y 0.54, brows at y 0.45 z 0.27, ears leave at x ±0.2 y 0.4.
import * as T from '../vendor/three.js';
import { blob, limb, both, place, curve } from './tribe-sculpt.js';

// lean: how far the ears lie outwards, fwd: turned to the front, droop: tip. wide: half width, peak: where along the ear it is widest (0-1), point: 0 round … 1 sharp
const ear = (len, wide, peak, point, lean, o = {}) => { const a = 0.9, b = (0.52 + point * 0.75), g = (u) => Math.pow(u + 0.07, a * peak * 2) * Math.pow(Math.max(0, 1 - u), b); let top = 0; for (let i = 0; i <= 40; i++) top = Math.max(top, g(i / 40)); return Object.assign({ len, w: (u) => (g(u) / top) * wide + 0.02 * (1 - u), lean, fwd: 0, droop: 0 }, o); };
export const EARS = [
  ear(0.44, 0.205, 0.6, 0, 1.1), // Wallop: big round plates
  ear(0.4, 0.19, 0.75, 0.05, 1.25, { cup: 0.7 }), // Crumbs: dishes
  ear(0.6, 0.15, 0.95, 0.1, 1.5, { droop: 1.25 }), // Truffle: long lops
  ear(0.5, 0.135, 0.5, 0.75, 1.5, { droop: 0.15 }), // Boogie: sideways leaves
  ear(0.74, 0.14, 0.45, 0.85, 1.0, { sway: (u) => u * u * u * 0.16, tip: 0.8 }), // Hocus: long hooks
  ear(0.52, 0.16, 0.6, 0.3, 1.75, { droop: 0.6 }), // Sprout: hanging leaves below the hat
  ear(0.27, 0.15, 0.6, 0, 1.2, { cup: 0.8 }), // Bramble: little buttons
  ear(0.46, 0.175, 0.9, 0, 1.55, { cup: 0.35, tip: 0.8, tipCol: 'hair' }), // Splosh: paddles with pink tips
  ear(0.78, 0.115, 0.6, 0.35, 0.72, { tip: 0.86, tipCol: 'light' }), // Widget: aerials
  ear(0.56, 0.175, 0.42, 0.7, 1.0, { tip: 0.8 }), // Tango: fox
  ear(0.66, 0.2, 0.35, 0.95, 1.15, { sway: (u) => -u * u * 0.08, cup: 0.4, tip: 0.86 }), // Riff: bat wings
  ear(0.5, 0.21, 0.8, 0, 0.85, { cup: 0.65 }), // Whizz: huge, up and out
];
/** build: leg length of one segment, tor torso length, bel/che belly and chest size, arm segment, thick limbs, head, hand and foot size, size overall */
const build = (leg, tor, bel, che, arm, thick, head, hand, foot, size = 1) => ({ leg, tor, bel, che, arm, thick, head, hand, foot, size });
export const BUILD = [
  build(0.215, 1.12, [1.18, 1.1, 1.1], 1.42, 0.275, 1.35, 1, 1.25, 1.15), // Wallop: barrel chest, short legs
  build(0.2, 1.2, [1.62, 1.45, 1.6], 1.12, 0.25, 1.15, 0.98, 1, 1.1), // Crumbs: dumpling
  build(0.27, 1.05, [1.35, 1.05, 1.2], 0.92, 0.255, 1, 1, 0.92, 0.9), // Truffle: pear
  build(0.3, 1.1, [1.12, 1, 1.05], 1.12, 0.265, 1.15, 0.98, 1.05, 1.25), // Boogie: big-footed groover
  build(0.4, 1.4, [0.86, 1.1, 0.88], 0.88, 0.33, 0.85, 0.94, 1.02, 1.08, 1.02), // Hocus: beanpole
  build(0.175, 0.92, [1.38, 1.1, 1.3], 0.98, 0.215, 1.05, 1.02, 0.88, 1), // Sprout: short and round
  build(0.22, 1.42, [1.7, 1.4, 1.5], 1.72, 0.33, 1.75, 1, 1.5, 1.4, 1.13), // Bramble: a wardrobe
  build(0.245, 1.12, [1.45, 1.25, 1.4], 1.15, 0.26, 1.1, 0.98, 1.1, 1.3), // Splosh: tubby, flipper feet
  build(0.26, 0.82, [0.95, 0.9, 0.95], 0.86, 0.26, 0.82, 1.12, 1.2, 0.95), // Widget: all head
  build(0.34, 1.16, [1.12, 0.95, 1.02], 1.0, 0.285, 1, 0.95, 0.95, 0.95), // Tango: dancer's legs
  build(0.33, 1.3, [0.9, 1, 0.9], 1.22, 0.315, 0.95, 0.96, 1.15, 1.3), // Riff: rangy, big shoulders
  build(0.165, 0.76, [1.1, 0.95, 1.08], 0.86, 0.19, 0.95, 1.06, 0.92, 1.05, 0.97), // Whizz: pocket size
];
/** fur: [strands per metre, curl, tufts, gloss], coat: length of it, hat: height from which a hat presses it flat, locks: length on the hairdo */
export const STYLE = [
  { idle: { m: [0.1, 0, 0.034, 0, 0.098, 1], by: -0.012, br: -0.22, up: -0.72 }, fur: [3.7, 0, 0.35, 0.12], hat: 0.41, iris: '#2fb8c9', skin: '#ffdcae', light: '#ffd09a', hair: '#7a3f1d' },
  { idle: { m: [0.08, 0.03, 0.03, 0, 0.09, 1], br: 0.25, by: 0.02, low: 0.72 }, fur: [2.9, 0.012, 0.2, 0.05], coat: 1.25, hat: 0.5, iris: '#3f8fe0', light: '#ffd9b8', skin: '#f3b58c', dark: '#b98f78', stripe: '#d98f5c', hair: '#ffd9a0', inner: '#ffab9c' },
  { idle: { up: -0.5, m: [0.055, 0, 0.026, 0, 0.1, 1], by: 0.03, br: 0.1 }, fur: [3.4, 0, 0.1, 0.3], coat: 1.2, iris: '#7a4fd0', skin: '#ffc4d4', light: '#ffe2dc', hair: '#ffe08a', dark: '#a8366f' },
  { idle: { m: [0.12, 0.05, 0.045, 0, 0.1, 2], up: -0.72, by: 0.02 }, fur: [2.5, 0, 0.75, 0.1], coat: 1.55, iris: '#7b4a1e', light: '#ffe6b0', hair: '#5a2a16', dark: '#a8480c' },
  { idle: { m: [0.1, 0, 0.03, 0, 0.09, 1], up: -0.56, tilt: -0.14, br: -0.28, by: 0.01 }, fur: [4.6, 0, 0, 0.45], coat: 0.72, hat: 0.5, iris: '#ffc21f', skin: '#4a3399', pad: '#ff9fc0', light: '#e6d6ff', hair: '#2d1b52', dark: '#3b2390' },
  { idle: { m: [0.045, 0, 0.018, 0, 0.1, 1], tilt: 0.16, br: 0.38, by: 0.01, pu: 1.2 }, fur: [4.8, 0.004, 0.55, 0.05], coat: 0.85, hat: 0.5, iris: '#ff9a1f', skin: '#d6ec9a', pad: '#f08a6a', light: '#e9f3bb', hair: '#7bd13a', dark: '#0d4a3a' },
  { idle: { up: -0.55, m: [0.085, 0, 0.014, 0, 0.1, 1], by: -0.02, br: 0.05 }, fur: [2.2, 0, 0.6, 0.1], coat: 1.8, hat: 0.42, locks: 0.05, iris: '#59b23c', light: '#e2b27c', skin: '#d99a68', hair: '#d9772b', dark: '#2c1206', lift: 1.5, brow: 0.034 },
  { idle: { m: [0.1, 0.07, 0.03, 0, 0.1, 0.9], up: -0.95, by: 0.03, br: 0.15 }, fur: [4.4, 0, 0.15, 0.7], coat: 0.7, hat: 0.4, iris: '#ff6f4a', skin: '#ff9d7a', pad: '#d8506a', light: '#ffeec2', hair: '#ff7f9f', dark: '#1a7f97' },
  { idle: { up: -1.05, low: 1.1, pu: 0.78, m: [0.05, 0, -0.006, 0.004, 0.1, 1], by: 0.04, br: 0.2 }, fur: [3, 0, 1, 0.1], coat: 1.3, locks: 0.045, iris: '#ffb01f', skin: '#aebcff', pad: '#ff8fb0', light: '#cfe0ff', hair: '#f4f0ff', dark: '#141a66', lift: 1.25 },
  { idle: { up: -0.68, tilt: -0.08, m: [0.085, 0.035, 0.034, 0, 0.1, 2.2], br: 0.0, by: 0.03 }, fur: [3.9, 0, 0.15, 0.35], coat: 1.05, iris: '#3ba55c', skin: '#5c1c18', pad: '#ff9d8f', light: '#ffdca6', hair: '#3a1430', dark: '#8f1f10' },
  { idle: { up: -0.16, low: 0.7, m: [0.075, 0, -0.012, 0, 0.095, 1], by: -0.02, br: -0.15 }, fur: [4.8, 0, 0.2, 0.55], coat: 0.6, locks: 0.04, iris: '#e8423f', light: '#d5dcef', skin: '#2c3350', pad: '#e58a94', hair: '#f3f6ff', dark: '#1c2136', lift: 1.2 },
  { idle: { up: -1.0, m: [0.13, 0.085, 0.05, 0, 0.1, 1], by: 0.045, br: 0.12, pu: 1.15 }, fur: [3.1, 0.014, 0.4, 0.05], coat: 1.3, hat: 0.42, iris: '#d8469b', light: '#fff0b8', hair: '#ff5ea0', dark: '#3f8a35' },
];

/** soft hair, sculpted into the head. col 4 = hair colour, 0 = fur, 1 = light */
export function hair(look) {
  const H = 'head', tuft = [limb(H, [0, 0.5, 0.05], [0.05, 0.63, 0.1], 0.05, 0.008, { k: 0.04 }), limb(H, [0.05, 0.5, 0.02], [0.13, 0.6, 0.05], 0.045, 0.008, { k: 0.04 }), limb(H, [-0.05, 0.5, 0.02], [-0.07, 0.6, 0.06], 0.045, 0.008, { k: 0.04 })];
  switch (look) {
    case 1: return both([limb(H, [0.03, 0.155, 0.3], [0.13, 0.13, 0.27], 0.036, 0.042, { k: 0.02, col: 4 }), limb(H, [0.13, 0.13, 0.27], [0.245, 0.185, 0.2], 0.04, 0.006, { k: 0.02, col: 4 })]);
    case 2: return [[0, 0.52, 0.0, 0.2], [0.02, 0.63, -0.01, 0.165], [-0.02, 0.73, 0, 0.125], [0.02, 0.81, 0.01, 0.085]].map(([x, y, z, r]) => blob(H, [x, y, z], [r, r * 0.62, r * 0.95], { k: 0.025, col: 4 })).concat([limb(H, [0.02, 0.84, 0.01], [0.07, 0.92, 0.03], 0.045, 0.01, { k: 0.03, col: 4 })]);
    case 3: { const l = []; for (const d of [1, -1]) for (const [x, y, z, r] of [[0.2, 0.62, -0.03, 0.17], [0.29, 0.69, 0, 0.1], [0.12, 0.72, 0.01, 0.1], [0.23, 0.76, -0.04, 0.09], [0.31, 0.58, 0.02, 0.08], [0.16, 0.6, 0.09, 0.08], [0.25, 0.65, 0.1, 0.08]]) l.push(blob(H, [x * d, y, z], [r, r, r], { k: 0.02, col: 4 })); return l; }
    case 6: { const l = [blob(H, [0, -0.04, 0.09], [0.21, 0.13, 0.13], { k: 0.05, col: 4 })]; [[0, -0.27, 0.13, 0.085], [0.1, -0.24, 0.12, 0.075], [-0.1, -0.24, 0.12, 0.075], [0.2, -0.16, 0.08, 0.07], [-0.2, -0.16, 0.08, 0.07]].forEach(([x, y, z, r]) => l.push(limb(H, [x * 0.7, -0.05, 0.1], [x, y, z], r, 0.012, { k: 0.03, col: 4 }))); return l.concat(both([limb(H, [0.2, 0.0, 0.08], [0.3, 0.12, 0.05], 0.07, 0.05, { k: 0.05, col: 4 })])); }
    case 8: { const l = []; [[0, 0.98], [0.075, 0.9], [-0.075, 0.92], [0.13, 0.78], [-0.13, 0.76]].forEach(([x, y], i) => l.push(limb(H, [x * 0.6, 0.48, -0.02], [x * 1.25, y, 0.02 + (i % 2) * 0.03], 0.085, 0.014, { k: 0.03, col: 4 }))); return l; }
    case 9: return [limb(H, [-0.12, 0.5, 0.03], [0.02, 0.62, 0.08], 0.11, 0.115, { k: 0.05, col: 4 }), limb(H, [0.02, 0.62, 0.08], [0.17, 0.64, 0.1], 0.115, 0.09, { k: 0.03, col: 4 }), limb(H, [0.17, 0.64, 0.1], [0.265, 0.55, 0.11], 0.09, 0.055, { k: 0.03, col: 4 }), limb(H, [0.265, 0.55, 0.11], [0.225, 0.49, 0.13], 0.055, 0.015, { k: 0.03, col: 4 }), limb(H, [-0.1, 0.48, -0.08], [0.05, 0.6, -0.1], 0.12, 0.1, { k: 0.05, col: 4 })];
    case 10: return [[0.15, 0.5, 0.2, 0.62], [0.09, 0.53, 0.14, 0.75], [0, 0.53, 0.02, 0.83], [-0.1, 0.5, -0.12, 0.79], [-0.18, 0.42, -0.26, 0.66]].map(([z0, y0, z1, y1]) => limb(H, [0, y0, z0], [0, y1, z1], 0.06, 0.018, { k: 0.02, col: 4 }));
    case 0: case 4: case 5: case 7: case 11: return [];
    default: return tuft;
  }
}

const c = (h) => new T.Color(h);
/** rounds off a list of [radius, height] points: n steps between each pair */
const soft = (p, n = 3) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], d = p[i + 1], e = p[i + 2] || d; for (let k = 0; k < n; k++) { const t = k / n, q = t * t, r = q * t; o.push([0, 1].map((x) => 0.5 * (2 * b[x] + (d[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * d[x] - e[x]) * q + (3 * b[x] - a[x] - 3 * d[x] + e[x]) * r))); } } o.push(p[p.length - 1]); return o.map(([x, y]) => [Math.max(0, x), y]); };
/** hard and shiny things */
export function gear(look, { shine, fur, C }) {
  const H = 'head', dome = (r, h, y, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * (Math.PI / 2); return [Math.cos(a) * r, y + Math.sin(a) * h]; }), ring = (r, n = 10) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 0]; });
  const leafW = curve([0, 0.012], [0.45, 0.5], [0.75, 0.36], [1, 0]), leaf = (part, len, wide, col1, M, o = {}) => part.petal(len, (u) => leafW(u) * wide * 2, (u, x, f) => (Math.abs(x) < 0.16 ? col1.clone().lerp(c('#ffffff'), 0.35) : col1), o.bone || H, M, Object.assign({ thick: 0.008, cup: 0.25, rows: 7, seg: 8 }, o));
  const flower = (x, y, z, rx, ry, rz, s, petals, col1, mid) => { for (let i = 0; i < petals; i++) shine.petal(0.12, curve([0, 0.012], [0.6, 0.055], [0.85, 0.045], [1, 0]), (u) => (u < 0.3 ? mid : col1), H, place(x, y, z, rx, ry, rz, s).multiply(place(0, 0, 0, 0, 0, (i / petals) * Math.PI * 2)).multiply(place(0, 0, 0, 0.45)), { thick: 0.012, cup: 0.4, rows: s > 0.76 ? 6 : 4, seg: s > 1 || s === 0.8 ? 10 : s > 0.9 ? 6 : 5 }); shine.ball(0.032, mid, H, place(x, y, z, rx, ry, rz, s).multiply(place(0, 0, 0.02)), 6); };
  if (look === 0) { // half a coconut with a leaf fin, goggles pushed up
    shine.surf = [0.55, 1]; const nut = c('#8a4d24'), nut2 = c('#5f3014'), M = place(0, 0.41, -0.03, -0.16); shine.lathe([[0.245, 0.03], [0.268, 0], [0.283, 0.02], [0.272, 0.075], [0.235, 0.15], [0.16, 0.215], [0.08, 0.243], [0, 0.25]].reduce((a, p, i, l) => a.concat(i ? [[(p[0] + l[i - 1][0]) / 2 * 1.012, (p[1] + l[i - 1][1]) / 2 + 0.002], p] : [p]), []), 30, (i, j) => (i < 3 ? c('#ffefd2') : j % 5 ? nut : nut2), H, M);
    shine.surf = [0.4, 4]; shine.petal(0.32, curve([0, 0.1], [0.4, 0.13], [0.8, 0.07], [1, 0]), c('#ffc931'), H, place(0, 0.6, 0.02, -0.25, Math.PI / 2 - 0.75, 0, 1.15), { thick: 0.028, cup: 0, rows: 14, seg: 14, sway: (u) => u * u * 0.13 });
    shine.surf = [0.22, 0]; for (const d of [1, -1]) { const G = place(0.088 * d, 0.552, 0.19, -0.55, 0.22 * d); shine.tube(ring(0.07), 0.021, 9, c('#ffc931'), H, G, { closed: true, n: 24 }); shine.ball([0.064, 0.064, 0.022], c('#5fe3ff'), H, G, 16); shine.ball([0.016, 0.02, 0.008], c('#ffffff').multiplyScalar(2), H, G.clone().multiply(place(-0.022, 0.024, 0.02)), 6); }
    shine.surf = [0.7, 3]; shine.tube([[0.15, 0.54, 0.17], [0.268, 0.5, 0.0], [0.16, 0.45, -0.22], [0, 0.44, -0.27], [-0.16, 0.45, -0.22], [-0.268, 0.5, 0], [-0.15, 0.54, 0.17]], 0.02, 5, c('#3b2230'), H, null, { n: 24, flat: 0.5 });
  } else if (look === 1) { // a great puffy toadstool worn like a chef's hat
    const pale = c('#fff4dd'), band = c('#e8493a'), M = place(0.01, 0.46, -0.02, -0.08, 0, -0.1); shine.surf = [0.75, 4]; shine.lathe([[0.17, 0], [0.185, 0.02], [0.178, 0.14], [0.2, 0.15]], 24, (i) => (i < 2 ? c('#e9cda4') : pale), H, M);
    shine.surf = [0.28, 5]; shine.lathe(soft([[0.15, 0.15], [0.25, 0.14], [0.315, 0.18], [0.325, 0.25], [0.28, 0.34], [0.18, 0.41], [0.08, 0.435], [0, 0.44]], 2), 34, (i) => (i < 2 ? pale : band), H, M); shine.surf = [0.7, 5];
    [[0.0, 0.36, 0.24, 0.062], [0.19, 0.3, 0.2, 0.05], [-0.18, 0.28, 0.23, 0.052], [0.1, 0.415, 0.12, 0.045], [-0.1, 0.41, 0.09, 0.05], [0.08, 0.22, 0.3, 0.038], [-0.29, 0.25, 0.06, 0.045], [0.29, 0.28, 0.02, 0.045]].forEach(([x, y, z, r]) => shine.ball([r, r * 0.75, r * 0.75], pale, H, M.clone().multiply(place(x, y, z)), 12));
  } else if (look === 2) { shine.surf = [0.14, 0]; // berries: beads and a cherry on the whipped hair
    for (let i = 0; i < 9; i++) { const a = -1.15 + i * 0.2875; shine.ball(0.034, i % 2 ? c('#fff6f0') : c('#e6336f'), 'chest', place(Math.sin(a) * 0.125, 0.085 - Math.cos(a) * 0.035, Math.cos(a) * 0.12 + 0.05), 12); }
    shine.ball(0.06, c('#e0263f'), H, place(0.06, 0.93, 0.03), 12); shine.tube([[0.06, 0.97, 0.03], [0.08, 1.03, 0.03], [0.14, 1.07, 0.02]], 0.009, 5, c('#4b8a2c'), H); leaf(shine, 0.13, 0.055, c('#5fc23c'), place(0.1, 1.04, 0.03, 0, 0, -1.7));
    [[-0.12, 0.62, 0.12], [0.13, 0.56, 0.14], [0.05, 0.72, 0.12]].forEach(([x, y, z]) => shine.ball(0.022, c('#8f3fd0'), H, place(x, y, z), 10));
  } else if (look === 3) { shine.surf = [0.9, 2]; // woven headband with a sun
    shine.tube([[0, 0.485, 0.215], [0.15, 0.47, 0.16], [0.235, 0.44, 0], [0.15, 0.42, -0.19], [0, 0.42, -0.24], [-0.15, 0.42, -0.19], [-0.235, 0.44, 0], [-0.15, 0.47, 0.16]], 0.034, 6, (u) => (Math.round(u * 32) % 4 < 2 ? c('#e5322d') : c('#29b5a8')), H, null, { closed: true, n: 32, flat: 0.6 }); shine.surf = [0.5, 4]; flower(0, 0.505, 0.245, -0.25, 0, 0, 0.8, 7, c('#fff3c4'), c('#ff7a1f'));
  } else if (look === 4) { shine.surf = [0.6, 1]; // crooked hat of rolled bark, curly whiskers
    const bark = c('#33205e'), M = place(0.02, 0.5, -0.02, -0.12, 0, -0.13), bend = (y) => y * y * 0.55; const P = [[0.13, 0.02], [0.3, -0.005], [0.315, 0.012], [0.29, 0.028], [0.165, 0.03], [0.155, 0.06], [0.152, 0.1], [0.15, 0.13], [0.17, 0.27], [0.195, 0.4], [0.2, 0.42], [0.185, 0.425], [0.13, 0.39], [0, 0.38]];
    shine.sheet(P.length, 32, (i, j) => { const a = (j / 32) * Math.PI * 2, r = Math.max(1e-6, P[i][0]), y = P[i][1]; return [Math.sin(a) * r + bend(Math.max(0, y)), y - Math.sin(a) * r * Math.max(0, y) * 0.8 + (i < 4 && i ? Math.cos(a * 2) * -0.02 : 0), Math.cos(a) * r]; }, (i) => (i >= 4 && i <= 7 ? c('#ffc931') : i > 10 ? c('#1c1038') : bark), H, M);
    shine.surf = [0.5, 4]; leaf(shine, 0.24, 0.07, c('#ff5c7a'), M.clone().multiply(place(-0.13, 0.07, 0.1, 0.25, 0.4, 0.55)), { bend: (u) => u * u * 0.06 }); leaf(shine, 0.19, 0.05, c('#4fd6c0'), M.clone().multiply(place(-0.12, 0.07, 0.12, 0.35, 0.4, 0.95)));
    shine.surf = [0.3, 0]; for (const d of [1, -1]) shine.tube([[0.03 * d, 0.15, 0.3], [0.12 * d, 0.115, 0.29], [0.2 * d, 0.13, 0.25], [0.265 * d, 0.19, 0.22], [0.25 * d, 0.24, 0.22], [0.215 * d, 0.22, 0.24], [0.225 * d, 0.19, 0.245]], (u) => 0.022 * (1 - u * 0.75), 6, c('#33205e'), H, null, { n: 20 });
  } else if (look === 5) { shine.surf = [0.42, 4]; // big floppy leaf hat, a seedling growing out of it
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; leaf(shine, 0.4, 0.145, i % 2 ? c('#9ad53a') : c('#7cbf2c'), place(0, 0.555, -0.02, 0, 0, 0).multiply(place(0, 0, 0, 0, a, 0)).multiply(place(0, 0.02, 0.0, 1.45 - 0.1 * Math.cos(a))), { bend: (u) => -u * u * 0.13, cup: 0.18, seg: 12, rows: 9 }); }
    shine.lathe(dome(0.18, 0.13, 0.55), 24, (i, j) => (i < 1 ? c('#c9542b') : c('#8bcb33')), H); shine.lathe([[0.183, 0.55], [0.195, 0.56], [0.19, 0.6], [0.172, 0.605]], 28, c('#e8632c'), H);
    shine.tube([[0, 0.05, 0], [0.02, 0.15, 0.01], [0, 0.24, 0.02]], 0.013, 6, c('#c9f07a'), 'flop'); leaf(shine, 0.17, 0.065, c('#b6ee4c'), place(0, 0.23, 0.02, 0.2, 0, -1.05), { bone: 'flop' }); leaf(shine, 0.17, 0.065, c('#b6ee4c'), place(0, 0.23, 0.02, 0.2, 0, 1.05), { bone: 'flop' });
  } else if (look === 6) { shine.surf = [0.92, 2]; // mossy bobble hat
    const w1 = c('#f0492f'), w2 = c('#ffd27a'), M = place(0, 0.44, -0.03, -0.14); shine.lathe(soft([[0.24, 0], [0.272, 0.015], [0.28, 0.05], [0.272, 0.085], [0.24, 0.095], [0.23, 0.13], [0.2, 0.19], [0.145, 0.245], [0.075, 0.275], [0, 0.28]], 2), 32, (i, j) => (i < 9 ? (j % 4 < 2 ? w2 : c('#ffe5b0')) : (Math.floor(i / 2) + (j % 8 < 4 ? 1 : 0)) % 2 ? w1 : w1.clone().multiplyScalar(0.72)), H, M);
    shine.surf = [0.95, 3]; [[0, 0, 0, 0.09], [0.06, 0.03, 0.02, 0.055], [-0.055, 0.03, 0.03, 0.055], [0, 0.07, 0, 0.055], [0.02, 0.01, 0.075, 0.05], [0, 0, -0.07, 0.05]].forEach(([x, y, z, r]) => shine.ball(r, c('#8fd13f'), 'flop', place(x, 0.16 + y, z - 0.07), 12));
  } else if (look === 7) { shine.surf = [0.5, 4]; // cap of petals and a reed snorkel
    const p1 = c('#ff8fb0'), p2 = c('#ffd24a'); shine.lathe(dome(0.262, 0.2, 0.415, 8), 28, (i) => (i < 1 ? c('#ffffff') : p1), H, place(0, 0, -0.03)); for (let r = 0; r < 1; r++) for (let i = 0; i < 6 - r * 3; i++) { const n = 6 - r * 3, a = (i / n) * Math.PI * 2 + r * 0.3, e = r ? 1.0 : 0.42; flower(Math.sin(a) * 0.262 * Math.cos(e), 0.415 + Math.sin(e) * 0.2, Math.cos(a) * 0.262 * Math.cos(e) - 0.03, -e * 0.9, a, 0, 0.92, 5, (i + r) % 2 ? c('#ffffff') : c('#ff5f8f'), p2); } flower(0, 0.62, -0.03, -Math.PI / 2, 0, 0, 0.75, 6, c('#ffffff'), p2);
    shine.surf = [0.3, 0]; shine.tube([[-0.1, 0.075, 0.29], [-0.24, 0.05, 0.24], [-0.36, 0.12, 0.1], [-0.38, 0.35, 0.05], [-0.37, 0.62, 0.05], [-0.36, 0.76, 0.05]], 0.024, 8, (u) => (u > 0.86 ? c('#ff5a2a') : u * 14 % 2 < 1 ? c('#ffe07a') : c('#ffd24a')), H, null, { n: 28 });
  } else if (look === 8) { shine.surf = [0.28, 0]; // bamboo-ring spectacles
    for (const d of [1, -1]) shine.tube(ring(0.158, 14), 0.02, 9, (u) => (Math.floor(u * 28) % 7 === 0 ? c('#8a5a1c') : c('#ffc84a')), H, place(0.145 * d, 0.27, 0.262, 0, 0.14 * d), { closed: true, n: 28 }); shine.ball([0.03, 0.02, 0.02], c('#ffc84a'), H, place(0, 0.3, 0.285), 8);
    for (const d of [1, -1]) shine.tube([[0.3 * d, 0.28, 0.24], [0.33 * d, 0.29, 0.1], [0.3 * d, 0.3, -0.05]], 0.016, 5, c('#ffc84a'), H); shine.tube([[-0.1, 0.5, 0.17], [-0.17, 0.6, 0.18], [-0.12, 0.72, 0.2]], 0.014, 5, c('#8a5a1c'), H); shine.ball(0.04, c('#7dff8a').multiplyScalar(1.4), H, place(-0.12, 0.75, 0.2), 10);
  } else if (look === 9) { shine.surf = [0.45, 4]; // hibiscus behind the ear, seed necklace
    flower(-0.25, 0.51, 0.15, -0.15, -0.35, 0.2, 1.35, 5, c('#ff2f6b'), c('#ffd84a')); leaf(shine, 0.18, 0.06, c('#2fae57'), place(-0.24, 0.47, 0.13, 0.1, 0, 1.9)); leaf(shine, 0.15, 0.05, c('#2fae57'), place(-0.24, 0.47, 0.13, 0.1, 0, 2.6));
    for (let i = 0; i < 11; i++) { const a = -1.3 + i * 0.26; shine.ball([0.024, 0.032, 0.022], [c('#ffd84a'), c('#ff2f6b'), c('#2fae9a')][i % 3], 'chest', place(Math.sin(a) * 0.135, 0.075 - Math.cos(a) * 0.045, Math.cos(a) * 0.125 + 0.05), 10); }
  } else if (look === 10) { shine.surf = [0.4, 3]; // studded wristbands and collar
    for (const [b, r, y, z] of [['foreL', 0.075, -0.2, 0], ['foreR', 0.075, -0.2, 0], ['neck', 0.125, -0.005, 0.02]]) { shine.lathe([[r - 0.02, y - 0.03], [r, y - 0.026], [r, y + 0.026], [r - 0.02, y + 0.03]], 24, c('#24140f'), b, place(0, 0, z)); const n = b === 'neck' ? 10 : 6; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; shine.surf = [0.25, 0]; shine.lathe([[0.018, 0], [0.01, 0.022], [0, 0.045]], 8, c('#ffe9a8'), b, place(Math.sin(a) * r, y, Math.cos(a) * r + z, 0, a, 0).multiply(place(0, 0, 0, Math.PI / 2))); } }
    shine.tube(ring(0.035, 8), 0.009, 5, c('#ffc931'), 'tipL', place(0.12, -0.04, 0.03, 0, 1.2), { closed: true, n: 12 });
  } else if (look === 11) { shine.surf = [0.7, 3]; // seed-pod beanie with a leaf propeller
    const seg = [c('#ff5ea0'), c('#ffd24a'), c('#35b7f0')]; shine.lathe(dome(0.24, 0.175, 0.43, 9), 30, (i, j) => seg[Math.floor(j / 5) % 3], H, place(0, 0, -0.02)); shine.lathe([[0.2, 0.42], [0.25, 0.42], [0.252, 0.445], [0.23, 0.455]], 30, c('#7a3fd0'), H, place(0, 0, -0.02)); shine.petal(0.16, curve([0, 0.17], [0.5, 0.16], [0.85, 0.1], [1, 0]), c('#7a3fd0'), H, place(0, 0.43, 0.17, 1.35), { thick: 0.012, cup: 0.1, bend: (u) => u * 0.02 });
    shine.surf = [0.4, 4]; shine.tube([[0, -0.04, -0.02], [0, 0.07, -0.02]], 0.014, 6, c('#ffe9a8'), 'spin'); shine.ball(0.03, c('#ffd24a'), 'spin', place(0, 0.08, -0.02), 8); for (let i = 0; i < 3; i++) leaf(shine, 0.27, 0.065, i ? (i > 1 ? c('#ff5ea0') : c('#35b7f0')) : c('#ffd24a'), place(0, 0.07, -0.02, 0, (i / 3) * Math.PI * 2, 0).multiply(place(0, 0, 0.02, Math.PI / 2 - 0.12, 0.35, 0)), { bone: 'spin' });
  }
  void fur; void C; void both;
}

// How each one stands about. (t, w, R): R(joint, rx, ry, rz) adds to the shared idle pose, w = how much of it shows
const q = Math.sin;
export const STANCE = [
  (t, R) => { R('chest', -0.16); R('head', -0.02, 0.12 * q(t * 0.9)); for (const [k, d] of [['L', 1], ['R', -1]]) { R('arm' + k, 0.35, 0, 0.55 * d); R('fore' + k, 0.1, 0, -1.75 * d); R('leg' + k, 0, 0.3 * d, 0.08 * d); } }, // fists on hips
  (t, R) => { const a = q(t * 3.1); R('spine', -0.1); R('hips', 0, 0, 0.05 * a); R('head', 0.04, 0, 0.1 * a); for (const [k, d] of [['L', 1], ['R', -1]]) { R('arm' + k, -0.42 + 0.1 * a * d, 0, 0.12 * d); R('fore' + k, -0.75, 0, -0.85 * d); } }, // pats the tummy
  (t, R) => { const a = q(t * 1.4); R('hips', 0, 0, 0.13); R('spine', 0, 0, -0.16); R('head', -0.06, 0.2 + 0.1 * a, 0.18); R('armR', 0.1, 0, -0.25); R('foreR', -0.15, 0, 1.75); R('armL', -0.15, 0, 0.35); R('foreL', -0.1, 0, 1.5 + 0.1 * a); R('handL', 0, 0, 0.9 + 0.15 * a); R('legL', 0, 0, 0.12); }, // the grand lady
  (t, R) => { const a = q(t * 5), b = Math.abs(a); R('hips', 0, 0.12 * a, 0.12 * a); R('chest', 0.04, 0, -0.14 * a); R('head', 0.1 * b, 0, 0.16 * a); R('armL', -0.5 - 0.2 * a, 0, 0.2); R('foreL', -1.2 + 0.25 * a); R('handL', 1.1); R('handR', 1.1); R('armR', -0.5 + 0.2 * a, 0, -0.2); R('foreR', -1.2 - 0.25 * a); }, // cannot stand still
  (t, R) => { const a = q(t * 6); R('chest', 0.12); R('head', 0.06, 0.25 * q(t * 0.8), 0.05); for (const [k, d] of [['L', 1], ['R', -1]]) { R('arm' + k, -0.55, 0, -0.02 * d); R('fore' + k, -0.95 + 0.05 * a, 0, -0.75 * d); R('hand' + k, 0.12 * a * d); } }, // drums the fingertips together
  (t, R) => { const a = q(t * 1.9); R('hips', 0, 0.22 * a, 0); R('head', 0.12, -0.1 * a, 0.16); for (const [k, d] of [['L', 1], ['R', -1]]) { R('arm' + k, -0.2, 0, -0.08 * d); R('fore' + k, -0.45, 0, -0.75 * d); R('leg' + k, 0, -0.35 * d, -0.06 * d); } }, // shy, pigeon-toed
  (t, R) => { const a = q(t * 1.1), s = Math.max(0, q(t * 0.55)) * q(t * 13); R('chest', 0.06, 0, 0.05 * a); R('head', 0.02, 0.1 * a, 0.05 * a); R('armL', 0.12, 0, 0.35); R('foreL', -0.25); R('armR', -0.45, 0, -0.12); R('foreR', -0.75 + 0.18 * s, 0, 0.8); R('handR', 0.7); }, // scratches a belly
  (t, R) => { const a = q(t * 2.3); R('hips', 0.06 * a); R('spine', -0.08); R('chest', -0.08, 0.12 * a); R('head', -0.05, 0, 0.08 * a); for (const [k, d] of [['L', 1], ['R', -1]]) { R('arm' + k, 0.62, 0, 0.15 * d); R('fore' + k, 0.15, 0, -0.5 * d); R('leg' + k, 0, 0.35 * d); } }, // hands behind, rocking
  (t, R) => { const j = Math.sign(q(t * 1.7)) * 0.16, a = q(t * 11) * (q(t * 0.9) > 0.2 ? 1 : 0); R('chest', 0.16); R('head', -0.12, j, j * 0.6); R('armL', -0.75, 0, -0.1); R('foreL', -0.75, 0, -0.45); R('armR', -0.62 + 0.05 * a, 0, 0.05); R('foreR', -1.2 + 0.12 * a, 0, 0.55); R('handR', 0.3 * a); }, // tinkers with thin air
  (t, R) => { const a = q(t * 1.6); R('hips', 0, 0, -0.16); R('spine', -0.05, 0, 0.2); R('chest', 0, 0.2); R('head', -0.12, -0.15, -0.14); R('armL', 0.1, 0, 0.45); R('foreL', 0.1, 0, -1.85); R('armR', -0.2, 0, -1.9 - 0.1 * a); R('foreR', 0, 0, -0.9); R('handR', 0, 0, -0.5 + 0.2 * a); R('legR', 0, 0, -0.14); }, // holds the last pose of a dance
  (t, R) => { const a = Math.max(0, q(t * 4.6)); R('hips', 0.05, 0, 0.1); R('spine', 0.18); R('chest', 0.14, 0, -0.1); R('head', -0.16 + 0.12 * a, 0.12, -0.12); R('armL', 0.12, 0, 0.12); R('foreL', 0.25); R('armR', 0.25, 0, -0.42); R('foreR', 0.05, 0, 1.55); R('footR', -0.4 * a); }, // slouch, nod, tap
  (t, R) => { const a = q(t * 11), b = Math.abs(a); R('chest', -0.1); R('head', -0.12, 0.3 * q(t * 2.1), 0.12 * a); for (const [k, d] of [['L', 1], ['R', -1]]) { R('arm' + k, 0, 0, (0.55 + 0.25 * b) * d); R('fore' + k, -0.3, 0, 0.5 * d); R('hand' + k, 0, 0, 0.5 * a * d); } }, // fizzing
];
/** how a body this size carries itself on the move: [heavy, lanky, fizzy] 0-1 */
export const GAIT = [[0.55, 0, 0], [0.9, 0, 0], [0.15, 0.35, 0], [0.2, 0.2, 0.4], [0, 1, 0], [0, 0, 0.7], [1, 0, 0], [0.6, 0, 0.25], [0, 0.3, 0.6], [0, 0.6, 0.15], [0, 0.85, 0], [0, 0, 1]];
/** little hops while waiting: height, speed */
export const HOP = { 3: [0.02, 5], 11: [0.07, 11] };
