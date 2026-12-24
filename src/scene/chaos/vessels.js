// Everything one can drink out of, and a few things one shouldn't. Each builder stands its thing on the floor of the bench (y 0) in the middle; metres, about a third larger than life like the people's hands. No makers' names anywhere: labels are bands of colour.
import { lathe, smooth, tube, pipe, box, ball } from './kit.js';

const PI = Math.PI, TAU = PI * 2, wall = (o, t) => [...o, ...o.slice(1).reverse().map(([r, y], i) => [Math.max(0.0005, r - t), i === o.length - 2 ? y + t * 2 : y])];
export const INK = { whisky: ['#8a3c08', '#c8741a'], red: ['#2a0208', '#5c0818'], beer: ['#c06a0c', '#e09a24'], rose: ['#d86a6a', '#ee9c8c'], blue: ['#0a5a8a', '#1aa0c0'], green: ['#4a7a10', '#8ab52a'], fizz: ['#c89a3c', '#e8c878'], water: ['#9fb8c4', '#c4d8e0'], coffee: ['#1c0d06', '#3a1c0c'], milk: ['#8a5a34', '#b98a5c'] };
/** what is in a glass: a solid of revolution with a flat top. profile: inner outline from the bottom up, cut off at height h */
const inside = (profile, h) => { const o = [[0.0005, profile[0][1]]]; for (let i = 0; i < profile.length; i++) { const p = profile[i]; if (p[1] <= h) { o.push(p); continue; } const q = profile[i - 1] || p, k = (h - q[1]) / (p[1] - q[1] || 1); o.push([q[0] + (p[0] - q[0]) * k, h]); break; } const e = o[o.length - 1]; return [...o, e.slice(), [0.0005, e[1]]]; };
const fill = (b, profile, h, ink, seg = 22) => b.solid(lathe(inside(profile, h), seg), ink, 'drink');

/** a paper straw with stripes, bent near the top */
export function straw(b, x, z, h, lean = 0.3, turn = 0, c = '#c03a2e', r = 0.0062) { const s = Math.sin(lean), k = Math.cos(lean); return b.push([x, 0, z], turn).solid(pipe([[0, 0, 0], [s * h, k * h, 0], [s * h + 0.055, k * h + 0.03, 0]], r, 0.02, 7), '#efe6d6', 'paper').paint((u) => (Math.floor(u * 16) % 2 ? c : null)).pop(); }
/** the little paper umbrella */
export function umbrella(b, pos, tilt = [0.5, 0, 0.35], c = '#d9506a') {
  b.push(pos, tilt); b.solid(tube([[0, -0.07, 0], [0, 0, 0], [0, 0.052, 0]], 0.0018, 4, 5), '#c9a36a', 'paper');
  b.solid(lathe([[0.001, 0.05], [0.03, 0.036], [0.058, 0.016]], 16), c, 'paper').paint((u, v, p) => { const a = Math.atan2(p.x, p.z) / TAU * 8; return Math.hypot(p.x, p.z) > 0.05 ? '#f4e6c8' : Math.floor(a + 8) % 2 ? c : '#e88a8a'; }); return b.pop();
}
export function tumbler(b, ink = INK.whisky, full = 0.42, ice = true) {
  const o = smooth([[0.0005, 0], [0.040, 0], [0.047, 0.006], [0.052, 0.104]], 0.005); b.glass(lathe(wall(o, 0.0045), 26), '#dfe9f2', 1.1); b.glass(lathe([[0.0005, 0.016], [0.0425, 0.016]], 22), '#ffffff', 0.7); if (full) fill(b, [[0.041, 0.017], [0.0468, 0.104]], 0.017 + 0.087 * full, ink);
  if (ice && full) { b.glass(box(0.032, 0.032, 0.032, 0.006), '#ffffff', 1.7, 0.05, [0.012, 0.02 + 0.087 * full, 0.006], [0.4, 0.7, 0.2]); b.glass(box(0.028, 0.028, 0.028, 0.006), '#ffffff', 1.7, 0.05, [-0.015, 0.014 + 0.087 * full, -0.01], [0.2, 0.2, 0.5]); } return b;
}
export function wine(b, ink = INK.red, full = 0.5) {
  const bowl = [[0.006, 0.088], [0.030, 0.098], [0.046, 0.122], [0.050, 0.150], [0.045, 0.190], [0.039, 0.218]]; b.glass(lathe([[0.0005, 0.004], [0.036, 0.0025], [0.037, 0.0005], [0.012, 0.008], [0.0045, 0.02], [0.0042, 0.05], [0.006, 0.088], ...smooth(bowl, 0.01).slice(1)], 26), '#eaf0f6', 1.05);
  if (full) fill(b, bowl.map(([r, y]) => [Math.max(0.002, r - 0.002), y + 0.002]), 0.09 + 0.1 * full, ink, 24); return b;
}
export function pint(b, ink = INK.beer, full = 0.86, foam = true) {
  const o = [[0.0005, 0], [0.040, 0], [0.043, 0.012], [0.046, 0.075], [0.056, 0.118], [0.060, 0.140], [0.0575, 0.160], [0.056, 0.205]]; b.glass(lathe(wall(smooth(o, 0.008), 0.0035), 26), '#eef2f4', 0.95);
  const h = 0.012 + 0.185 * full, inn = [[0.039, 0.012], [0.042, 0.075], [0.052, 0.118], [0.056, 0.140], [0.0535, 0.160], [0.052, 0.205]]; if (full) fill(b, inn, h, ink); if (foam && full) b.solid(lathe(smooth([[0.0005, 0.032], [0.042, 0.030], [0.057, 0.020], [0.056, 0], [0.050, -0.004]], 0.012), 22), '#f3e6c6', 'foam', [0, h, 0]); return b;
}
export function martini(b, ink = INK.green, dress = true) {
  b.glass(lathe([[0.0005, 0.004], [0.036, 0.0025], [0.037, 0.0005], [0.012, 0.008], [0.0045, 0.02], [0.0042, 0.10], [0.007, 0.112], [0.071, 0.182]], 28), '#eaf0f6', 1.1); fill(b, [[0.003, 0.112], [0.066, 0.180]], 0.168, ink, 26);
  if (dress) { umbrella(b, [0.040, 0.205, -0.010], [0.25, 0, -0.55]); b.solid(ball(0.0125, 12), '#8a0f1c', 'lacquer', [-0.022, 0.178, 0.02]); } return b;
}
export function shot(b, ink = INK.green) { b.glass(lathe(wall(smooth([[0.0005, 0], [0.018, 0], [0.026, 0.066]], 0.003), 0.003), 16), '#eef3f8', 1); return fill(b, [[0.017, 0.016], [0.0225, 0.066]], 0.054, ink, 14); }
export function coupe(b, ink = INK.fizz) {
  const bowl = [[0.006, 0.086], [0.034, 0.094], [0.054, 0.112], [0.058, 0.134]]; b.glass(lathe([[0.0005, 0.004], [0.033, 0.0025], [0.034, 0.0005], [0.011, 0.008], [0.0042, 0.02], [0.004, 0.06], [0.006, 0.086], ...smooth(bowl, 0.01).slice(1)], 24), '#f4f0e6', 1.05);
  if (ink) fill(b, bowl.map(([r, y]) => [Math.max(0.002, r - 0.002), y + 0.002]), 0.124, ink, 20); return b;
}
/** glass: its colour, dye: how dark; ink and full: what is left in it; label and band: colours; shape: 'round' | 'square' | 'fat' */
export function bottle(b, { h = 0.34, r = 0.046, glass = '#2c4a1c', dye = 0.72, ink = null, full = 0.7, label = '#e6d8b4', band = '#7a1f22', cap = '#b98a3c', shape = 'round' } = {}) {
  const sh = shape === 'fat' ? 0.50 : shape === 'square' ? 0.60 : 0.62, nr = r * 0.30, sides = shape === 'square' ? 4 : 24, k = shape === 'square' ? 1.12 : 1, o = [[0.0005, 0.006], [r * 0.8, 0.0], [r, 0.010], [r, h * sh], [r * 0.82, h * (sh + 0.075)], [nr, h * (sh + 0.17)], [nr, h * 0.93], [nr * 1.3, h * 0.935], [nr * 1.3, h * 0.965], [nr, h * 0.97], [nr, h]].map(([x, y]) => [y < h * (sh + 0.1) ? x * k : x, y]);
  b.push([0, 0, 0], sides === 4 ? PI / 4 : 0); b.glass(lathe(smooth(o, 0.012, 3), sides), glass, 1.0, dye); if (ink) fill(b, [[r * k - 0.006, 0.008], [r * k - 0.005, h * sh], [r * 0.76, h * (sh + 0.07)]], 0.01 + h * (sh + 0.03) * full, ink, sides === 4 ? 4 : 20);
  if (label) { const a = h * 0.15, z = h * (sh - 0.10), ring = (y0, y1, out, c) => b.solid(lathe([[r * k + out, y0], [r * k + out, y1]], sides), c, 'paper'); ring(a, z, 0.0012, label); ring(a + (z - a) * 0.36, a + (z - a) * 0.62, 0.0020, band); ring(a + (z - a) * 0.06, a + (z - a) * 0.10, 0.0021, '#a97a30'); ring(a + (z - a) * 0.90, a + (z - a) * 0.94, 0.0021, '#a97a30'); }
  if (cap) b.solid(lathe(smooth([[nr + 0.0018, h * 0.90], [nr + 0.0018, h * 0.905], [nr * 1.3 + 0.002, h * 0.94], [nr * 1.3 + 0.002, h * 1.012], [0.0005, h * 1.014]], 0.003), 16), cap, 'tin'); return b.pop();
}
/** for the jacket pocket: flat, a little bent round the hip */
export function flask(b, open = true) {
  b.push([0, 0, 0], 0, [1, 1, 0.42]).solid(lathe(smooth([[0.0005, 0], [0.050, 0.0], [0.056, 0.012], [0.056, 0.118], [0.036, 0.140], [0.015, 0.146], [0.015, 0.160]], 0.010), 26), '#c4c6ca', 'steel').solid(lathe([[0.0572, 0.030], [0.0572, 0.100]], 26), '#4a1f14', 'cloth').pop();
  b.solid(lathe([[0.0125, 0.145], [0.0125, 0.162]], 14), '#a8abb0', 'steel'); const cap = lathe(smooth([[0.0135, 0], [0.0135, 0.020], [0.0005, 0.021]], 0.003), 14); if (open) b.solid(cap, '#c4c6ca', 'steel', [0.031, 0.146, 0.004], [0, 0, -2.1]); else b.solid(cap, '#c4c6ca', 'steel', [0, 0.15, 0]); return b;
}
export function teapot(b) {
  const c = '#e9dfca', l = '#1c3b6e'; b.solid(lathe(smooth([[0.0005, 0.004], [0.040, 0], [0.044, 0.008], [0.074, 0.040], [0.082, 0.074], [0.066, 0.112], [0.040, 0.128], [0.040, 0.134]], 0.018, 4), 28), c, 'china', null, 0, 1, 0.03).paint((u, v, p) => (Math.abs(p.y - 0.092) < 0.010 || p.y < 0.006 ? l : null));
  b.solid(lathe(smooth([[0.044, 0.132], [0.040, 0.140], [0.020, 0.152], [0.007, 0.156], [0.006, 0.160], [0.011, 0.166], [0.010, 0.174], [0.0005, 0.178]], 0.004), 22), c, 'china').paint((u, v, p) => (p.y > 0.157 ? '#b98a3c' : null));
  b.solid(tube([[0.066, 0.052, 0], [0.100, 0.066, 0], [0.116, 0.100, 0], [0.140, 0.126, 0]], 0.0125, 16, 12), c, 'china'); return b.solid(tube([[-0.060, 0.106, 0], [-0.104, 0.112, 0], [-0.118, 0.078, 0], [-0.096, 0.046, 0], [-0.070, 0.044, 0]], 0.0078, 20, 9), c, 'china');
}
export function teacup(b, ink = INK.whisky) {
  const c = '#e9dfca'; b.solid(lathe(smooth([[0.0005, 0.004], [0.030, 0.002], [0.058, 0.010], [0.060, 0.013], [0.030, 0.008], [0.0005, 0.007]], 0.004), 24), c, 'china'); b.solid(lathe(smooth([[0.018, 0.008], [0.020, 0.012], [0.036, 0.034], [0.040, 0.060], [0.038, 0.060], [0.033, 0.035], [0.0005, 0.014]], 0.006), 22), c, 'china').paint((u, v, p) => (p.y > 0.052 ? '#1c3b6e' : null));
  fill(b, [[0.024, 0.024], [0.036, 0.056]], 0.050, ink, 18); return b.solid(tube([[0.037, 0.048, 0], [0.056, 0.050, 0], [0.056, 0.030, 0], [0.034, 0.024, 0]], 0.0036, 12, 7), c, 'china');
}
/** a cooler with a bottle leaning in it */
export function cooler(b) {
  b.solid(lathe(smooth([[0.0005, 0.002], [0.062, 0], [0.066, 0.006], [0.084, 0.150], [0.090, 0.154], [0.088, 0.160], [0.080, 0.152], [0.074, 0.110], [0.0005, 0.108]], 0.006), 30), '#cfd2d6', 'steel', null, 0, 1, 0.03); for (const s of [-1, 1]) b.solid(lathe(smooth([[0.012, 0], [0.020, 0.004], [0.020, 0.012], [0.008, 0.016]], 0.003), 14), '#c08e3e', 'brass', [s * 0.086, 0.122, 0], [0, 0, -s * PI / 2]);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.028 + 0.034 * ((i * 7) % 5) / 5; b.glass(box(0.034, 0.030, 0.032, 0.007), '#eef6ff', 1.6, 0.08, [Math.sin(a) * r, 0.128 + (i % 3) * 0.012, Math.cos(a) * r], [i, i * 2, i * 0.7]); }
  b.push([0.012, 0.045, 0], [0.10, 0, -0.30]); bottle(b, { h: 0.36, r: 0.047, glass: '#1c3a1a', dye: 0.9, label: '#e8dcb8', band: '#1c1c22', cap: '#c79a44', shape: 'fat' }); return b.pop();
}
export function coconut(b) {
  b.solid(lathe(smooth([[0.0005, 0.002], [0.030, 0.0], [0.064, 0.030], [0.076, 0.066], [0.070, 0.098], [0.062, 0.108], [0.056, 0.106], [0.050, 0.090], [0.0005, 0.088]], 0.014, 4), 26), '#4a2d18', 'cork', null, 0, 1, 0.03).paint((u, v, p) => (p.y > 0.086 && Math.hypot(p.x, p.z) < 0.064 ? '#efe6d2' : Math.sin(Math.atan2(p.x, p.z) * 23 + p.y * 90) > 0.3 ? '#5c3a20' : null));
  b.solid(lathe([[0.0005, 0.094], [0.053, 0.094]], 20), '#e9e2cc', 'drink'); b.push([0, 0.09, 0]); straw(b, -0.01, 0.01, 0.13, 0.32, 0.4); b.pop(); return umbrella(b, [-0.030, 0.150, 0.012], [0.3, 0, 0.5], '#e8a13a');
}
/** five small ones on a board; the fourth has gone over */
export function plank(b, w = 0.36) {
  b.solid(box(w, 0.018, 0.075, 0.006), '#6a4426', 'walnut', [0, 0.009, 0]); const l = [INK.green, INK.blue, INK.whisky, INK.rose, INK.green];
  for (let i = 0; i < 5; i++) { b.push([(i - 2) * w * 0.19, 0.018, (i % 2 ? 1 : -1) * 0.004]); if (i === 3) b.glass(lathe(wall(smooth([[0.0005, 0], [0.018, 0], [0.026, 0.066]], 0.003), 0.003), 16), '#eef3f8', 1, 0, [0, 0.026, 0], [0, 0.3, PI / 2]); else shot(b, l[i]); b.pop(); } return b;
}
export function stein(b) {
  const c = '#7c8794', d = '#24407a'; b.solid(lathe(smooth([[0.0005, 0.003], [0.056, 0], [0.060, 0.010], [0.052, 0.024], [0.050, 0.150], [0.054, 0.158], [0.052, 0.166], [0.044, 0.160], [0.0005, 0.150]], 0.006), 28), '#a9a394', 'china', null, 0, 1, 0.03).paint((u, v, p) => (p.y > 0.018 && p.y < 0.026 || p.y > 0.148 && p.y < 0.156 ? d : null)); b.solid(lathe([[0.0525, 0.066], [0.0520, 0.112]], 28), d, 'china');
  b.solid(tube([[-0.048, 0.138, 0], [-0.096, 0.136, 0], [-0.102, 0.080, 0], [-0.084, 0.038, 0], [-0.050, 0.040, 0]], 0.0092, 20, 9), '#a9a394', 'china'); b.push([-0.05, 0.166, 0], [0, 0, 0.95]).solid(lathe(smooth([[0.056, 0], [0.056, 0.006], [0.034, 0.020], [0.008, 0.026], [0.007, 0.036], [0.0005, 0.040]], 0.004), 24), c, 'tin', [0.05, 0, 0]).pop();
  return b.solid(lathe(smooth([[0.0005, 0.186], [0.03, 0.182], [0.046, 0.170], [0.048, 0.158]], 0.012), 20), '#f3e6c6', 'foam');
}
/** the flowers had to go */
export function vase(b) {
  b.solid(lathe(smooth([[0.0005, 0.003], [0.030, 0], [0.034, 0.006], [0.060, 0.070], [0.056, 0.120], [0.026, 0.176], [0.024, 0.200], [0.036, 0.222], [0.033, 0.222], [0.020, 0.200], [0.0005, 0.19]], 0.016, 4), 28), ['#2c5a8a', '#c7d4cf'], 'china', null, 0, 1, 0.04).paint((u, v, p) => (p.y > 0.150 && p.y < 0.160 || p.y > 0.216 ? '#b98a3c' : null));
  b.push([0, 0.15, 0]); straw(b, 0, 0, 0.13, 0.22, 0.9, '#2c6a4a'); return b.pop();
}
export function gravy(b) {
  const c = '#efe9da', g = lathe(smooth([[0.0005, 0.006], [0.030, 0], [0.032, 0.008], [0.026, 0.016], [0.050, 0.040], [0.058, 0.078], [0.055, 0.078], [0.046, 0.044], [0.0005, 0.024]], 0.008, 4), 30), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = Math.max(0, (y - 0.03) / 0.05), e = Math.max(0, x) / 0.058; p.setX(i, x * 1.35 + 0.034 * k * e * e); p.setY(i, y + 0.030 * k * e * e * e); p.setZ(i, p.getZ(i) * (1 - 0.28 * k * e)); } g.computeVertexNormals();
  b.solid(g, c, 'china', null, 0, 1, 0.03).paint((u, v, q) => (q.y > 0.074 ? '#b98a3c' : null)); b.solid(tube([[-0.070, 0.074, 0], [-0.116, 0.084, 0], [-0.112, 0.046, 0], [-0.062, 0.038, 0]], 0.0062, 16, 8), c, 'china'); return b.solid(lathe([[0.0005, 0.066], [0.051, 0.066]], 22), INK.red[1], 'drink', [0, 0, 0], 0, [1.3, 1, 0.9]);
}
/** a round lacquered tray */
export const tray = (b, r = 0.2, c = '#7a2a26') => b.solid(lathe(smooth([[0.0005, 0.004], [r - 0.012, 0.004], [r - 0.004, 0.016], [r, 0.018], [r - 0.002, 0.012], [r - 0.014, 0], [0.0005, 0]], 0.004), 44), c, 'plastic');
/** nobody lives in it any more */
export function goldfish(b) {
  const o = [[0.0005, 0.004], [0.050, 0.002], [0.092, 0.036], [0.108, 0.088], [0.096, 0.140], [0.072, 0.166], [0.080, 0.178]]; b.glass(lathe(smooth(o, 0.03, 5), 34), '#e4f2f4', 1.25); fill(b, [[0.048, 0.010], [0.088, 0.038], [0.104, 0.088], [0.094, 0.138]], 0.122, ['#c4541c', '#f0a030'], 30);
  b.push([0, 0.06, 0]); straw(b, 0.01, 0.0, 0.21, 0.30, 0.5, '#c03a2e', 0.0082); straw(b, -0.02, 0.02, 0.19, 0.34, 2.8, '#2c6a4a', 0.0082); b.pop(); return umbrella(b, [0.052, 0.200, 0.030], [0.4, 0.3, -0.5], '#2c8a8a');
}
export function wateringcan(b) {
  const c = '#3f6b52'; b.solid(lathe(smooth([[0.0005, 0.002], [0.082, 0], [0.086, 0.010], [0.078, 0.150], [0.082, 0.156], [0.060, 0.166], [0.040, 0.168]], 0.006), 28), c, 'plastic', null, 0, 1, 0.04).paint((u, v, p) => (p.y > 0.148 && p.y < 0.160 ? '#b98a3c' : null)); b.solid(tube([[0.074, 0.036, 0], [0.120, 0.070, 0], [0.168, 0.160, 0], [0.196, 0.196, 0]], 0.0135, 16, 10), c, 'plastic'); b.solid(lathe([[0.012, 0], [0.034, 0.030], [0.034, 0.034], [0.0005, 0.040]], 18), '#b98a3c', 'brass', [0.188, 0.188, 0], [0, 0, -0.72]);
  b.solid(tube([[-0.070, 0.130, 0], [-0.146, 0.160, 0], [-0.150, 0.080, 0], [-0.078, 0.036, 0]], 0.0085, 18, 9), c, 'plastic'); b.solid(tube([[-0.050, 0.166, 0], [-0.030, 0.226, 0], [0.030, 0.226, 0], [0.050, 0.166, 0]], 0.0075, 18, 9), c, 'plastic'); b.push([0, 0.12, 0]); straw(b, 0, 0, 0.17, 0.35, 0.8); return b.pop();
}

// ---------- the clean evening: he only drinks coffee, but he drinks it a lot ----------
/** size 0-2, with a card sleeve; b.h afterwards: how high it is */
export function papercup(b, size = 1, sleeve = '#7a4a2a', lid = true) {
  const h = [0.084, 0.108, 0.136][size], r0 = [0.027, 0.030, 0.033][size], r1 = [0.038, 0.042, 0.047][size], at = (y) => r0 + (r1 - r0) * y / h + 0.0022; b.solid(lathe([[r0, 0], [r1, h]], 24), '#ece4d4', 'paper', null, 0, 1, 0.02); b.solid(lathe(smooth([[at(h * 0.24) - 0.002, h * 0.24], [at(h * 0.24), h * 0.245], [at(h * 0.70), h * 0.695], [at(h * 0.70) - 0.002, h * 0.70]], 0.001), 24), sleeve, 'card');
  if (lid) b.solid(lathe(smooth([[r1 + 0.002, h - 0.007], [r1 + 0.0045, h - 0.004], [r1 + 0.0045, h + 0.002], [r1 - 0.002, h + 0.004], [r1 - 0.005, h + 0.014], [r1 - 0.012, h + 0.014], [r1 - 0.014, h + 0.009], [0.0005, h + 0.009]], 0.002), 24), '#2a221e', 'plastic'); else b.solid(lathe([[0.0005, h * 0.86], [at(h * 0.86) - 0.003, h * 0.86]], 20), INK.milk[1], 'drink'); b.h = h + (lid ? 0.012 : 0); return b;
}
export function mug(b, c = '#24407a', ink = INK.coffee, size = 1, stripe = null) {
  b.push([0, 0, 0], 0, size); b.solid(lathe(smooth([[0.0005, 0.003], [0.038, 0], [0.044, 0.006], [0.045, 0.100], [0.043, 0.104], [0.040, 0.100], [0.039, 0.060]], 0.006), 26), c, 'china', null, 0, 1, 0.025); if (stripe) b.solid(lathe([[0.0458, 0.066], [0.0459, 0.082]], 26), stripe, 'china'); b.solid(tube([[0.042, 0.086, 0], [0.076, 0.086, 0], [0.080, 0.050, 0], [0.066, 0.024, 0], [0.041, 0.024, 0]], 0.0068, 18, 9), c, 'china'); if (ink) b.solid(lathe([[0.0005, 0.086], [0.0405, 0.086]], 20), ink[1], 'drink'); b.h = 0.104 * size; return b.pop();
}
/** coffee pressed by hand */
export function press(b) {
  b.solid(lathe(smooth([[0.0005, 0], [0.052, 0], [0.054, 0.006], [0.054, 0.022]], 0.004), 26), '#b98a3c', 'brass'); b.glass(lathe([[0.050, 0.010], [0.050, 0.190], [0.053, 0.196]], 26), '#eaf2f6', 1); b.solid(lathe([[0.0005, 0.014], [0.0475, 0.014], [0.0475, 0.130], [0.0475, 0.130], [0.0005, 0.130]], 24), INK.coffee, 'drink'); b.solid(lathe([[0.0525, 0.150], [0.0525, 0.158]], 26), '#b98a3c', 'brass'); for (const a of [0.8, 2.36, 3.93, 5.5]) b.solid(box(0.007, 0.15, 0.004, 0.0018), '#b98a3c', 'brass', [Math.sin(a) * 0.0525, 0.085, Math.cos(a) * 0.0525], a);
  b.solid(lathe(smooth([[0.056, 0.194], [0.056, 0.202], [0.030, 0.214], [0.004, 0.216], [0.004, 0.262], [0.013, 0.268], [0.013, 0.282], [0.0005, 0.288]], 0.004), 24), '#b98a3c', 'brass'); return b.solid(pipe([[-0.052, 0.156, 0], [-0.096, 0.156, 0], [-0.096, 0.040, 0], [-0.080, 0.030, 0]], 0.0075, 0.02, 9), '#1c1a1c', 'plastic');
}
/** the little eight-sided stove pot */
export function moka(b) {
  const c = '#b9bcc0'; b.solid(lathe([[0.0005, 0], [0.050, 0], [0.050, 0], [0.050, 0.006], [0.036, 0.074], [0.036, 0.074], [0.041, 0.078], [0.041, 0.092], [0.041, 0.092], [0.036, 0.096], [0.052, 0.180], [0.052, 0.180], [0.030, 0.196], [0.0005, 0.200]], 8), c, 'tin', [0, 0, 0], PI / 8, 1, 0.03); b.solid(ball(0.010, 12), '#1c1a1c', 'plastic', [0, 0.208, 0]);
  b.solid(tube([[-0.046, 0.166, 0], [-0.096, 0.168, 0], [-0.098, 0.100, 0]], 0.0085, 14, 9), '#1c1a1c', 'plastic'); return b.solid(lathe([[0.004, 0], [0.020, 0.026]], 8), c, 'tin', [0.046, 0.160, 0], [0, 0, -0.9]);
}
/** the round glass jug of a filter machine */
export function jug(b, full = 0.6) {
  b.glass(lathe(smooth([[0.0005, 0.002], [0.066, 0], [0.080, 0.030], [0.080, 0.080], [0.058, 0.124], [0.054, 0.140]], 0.02, 4), 30), '#eaf2f6', 1.1); fill(b, [[0.062, 0.006], [0.077, 0.030], [0.077, 0.080], [0.056, 0.122]], 0.012 + 0.11 * full, INK.coffee, 26); b.solid(lathe(smooth([[0.056, 0.134], [0.060, 0.138], [0.060, 0.152], [0.030, 0.162], [0.0005, 0.164]], 0.004), 26), '#1c1a1c', 'plastic');
  return b.solid(pipe([[-0.056, 0.146, 0], [-0.118, 0.146, 0], [-0.112, 0.040, 0]], 0.010, 0.025, 9), '#1c1a1c', 'plastic');
}
export function thermos(b, c = '#7a2420') { b.solid(lathe(smooth([[0.0005, 0.002], [0.046, 0], [0.049, 0.008], [0.049, 0.210], [0.038, 0.240]], 0.008), 26), c, 'plastic', null, 0, 1, 0.03); b.solid(lathe([[0.0498, 0.166], [0.0498, 0.176]], 26), '#e9dfca', 'plastic'); return b.solid(lathe(smooth([[0.040, 0.238], [0.041, 0.244], [0.038, 0.296], [0.0005, 0.300]], 0.006), 24), '#c9ccd0', 'steel'); }
/** a sack of beans, tied */
export function sack(b) {
  const g = lathe(smooth([[0.0005, 0.002], [0.070, 0], [0.092, 0.030], [0.094, 0.120], [0.070, 0.190], [0.052, 0.214], [0.074, 0.244], [0.064, 0.246], [0.040, 0.216]], 0.03, 4), 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), y = p.getY(i), k = 1 + 0.045 * Math.sin(a * 7 + y * 20) + 0.03 * Math.sin(a * 3 + 1); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.86); } g.computeVertexNormals();
  b.solid(g, '#a98a5c', 'cork', null, 0, 1, 0.05); return b.solid(tube(Array.from({ length: 9 }, (_, i) => [Math.sin(i / 9 * TAU) * 0.055, 0.212, Math.cos(i / 9 * TAU) * 0.048]), 0.0045, 30, 6, true), '#c9b48a', 'cork');
}
