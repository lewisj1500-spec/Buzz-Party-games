// node tools/cream.mjs: makes assets/tv/cream-sheet.webp, cream-burst.webp and cream-runs.webp, the custard pie on the inside of the television (src/tv/moods-cream.js). Whipped cream is worked out as heights and then lit.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

/** runs in a page */
function paint() {

const { sin, cos, min, max, sqrt, abs, floor, PI } = Math, clamp = (x) => max(0, min(1, x)), soft = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k;
const TABLE = (() => { let a = 7; return Array.from({ length: 4096 }, () => { a = (a * 16807) % 2147483647; return (a & 0xffffff) / 0x1000000; }); })(); let at = 0; const rnd = (x = 1, y = 0) => y + (x - y) * TABLE[at++ & 4095];
const node = (x, y) => TABLE[(x * 57 + y * 131) & 4095]; function noise(x, y) { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(node(i, j), node(i + 1, j), a), mix(node(i, j + 1), node(i + 1, j + 1), a), b); }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

/** cream, lit from above on the left. f(x, y) → [height, how much of it is there 0 to 1, how much of it is custard] */
function whip(W, H, f) {
  const [c, g] = canvas(W, H), I = g.createImageData(W, H), d = I.data, h = new Float32Array(W * H), a = new Float32Array(W * H), y0 = new Float32Array(W * H); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const q = f(x, y); h[i] = q[0]; a[i] = q[1]; y0[i] = q[2]; }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    if (a[i] <= 0) continue; const nx = h[y * W + max(0, x - 1)] - h[y * W + min(W - 1, x + 1)], ny = h[max(0, y - 1) * W + x] - h[min(H - 1, y + 1) * W + x], l = 1 / sqrt(nx * nx + ny * ny + 1.5), X = nx * l, Y = ny * l, Z = sqrt(max(0, 1 - X * X - Y * Y)), lit = clamp(0.62 * Z - 0.4 * X - 0.62 * Y + 0.1), far = h[max(0, y - 5) * W + max(0, x - 4)] - h[i], sh = 1 - 0.3 * clamp(far / 9), gl = Math.pow(clamp(0.9 * Z - 0.26 * X - 0.36 * Y), 26) * 0.5, k = lit * sh, q = y0[i], j = i * 4;
    d[j] = min(255, mix(mix(196, 255, k), mix(170, 255, k), q) + 90 * gl); d[j + 1] = min(255, mix(mix(158, 250, k), mix(96, 214, k), q) + 90 * gl); d[j + 2] = min(255, mix(mix(112, 236, k), mix(22, 96, k), q) + 80 * gl); d[j + 3] = 255 * a[i];
  }
  g.putImageData(I, 0, 0); return [c, g];
}
/** crumbs of the crust */
function crumb(g, x, y, r) { const l = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r); l.addColorStop(0, '#edc283'); l.addColorStop(0.6, '#b57b39'); l.addColorStop(1, '#70431a'); g.save(); g.shadowColor = 'rgba(80,48,14,.55)'; g.shadowBlur = r * 0.6; g.shadowOffsetY = r * 0.35; g.fillStyle = l; g.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI, q = r * rnd(1.1, 0.72); g.lineTo(x + cos(a) * q, y + sin(a) * q * 0.85); } g.closePath(); g.fill(); g.restore(); }

/** what lies under everything: thrown outwards from where it hit (px, py), in ridges, with lumps */
function thrown(x, y, px, py) { const X = x - px, Y = (y - py) * 1.12, r = sqrt(X * X + Y * Y), a = Math.atan2(Y, X), n = noise(x * 0.022 + 9, y * 0.022), rid = (k, s) => 1 - abs(2 * noise(cos(a) * k * 0.9 + 60 + n * 0.8, sin(a) * k * 0.9 + 60 + r * s) - 1); const out = soft(40, 150, r); return { r, h: 13 * noise(x * 0.018, y * 0.018) + out * (9 * rid(5, 0.009) + 4.5 * rid(13, 0.02)) + 2.2 * noise(x * 0.09, y * 0.09) + (1 - out) * (14 + 3.4 * sin(r * 0.21 + a * 5 + n * 5) * soft(4, 30, r)), cu: soft(0.62, 0.72, noise(x * 0.012 + 30, y * 0.017 + 3) + 0.12 * out * (rid(7, 0.01) - 0.5)) }; }
/** the sheet that covers the picture. Its upper edge hangs in fat lobes: that is what one sees when it goes */
function sheet() {
  const W = 620, H = 452, edge = (x) => 44 + 22 * sin(x * 0.017 + 1) + 13 * sin(x * 0.041 + 2.2) + 7 * sin(x * 0.11 + n1(x)), n1 = (x) => 3 * noise(x * 0.03, 4);
  const [c, g] = whip(W, H, (x, y) => { const q = thrown(x, y, W / 2, 206), e = (y - edge(x)) / 17, r = clamp(e), roll = sqrt(1 - (1 - r) * (1 - r)); return [q.h * mix(0.35, 1, soft(0, 2.4, e)) + 17 * roll, soft(0, 0.12, e), q.cu * soft(1, 2.4, e)]; });
  for (let i = 0; i < 46; i++) { const x = rnd(W), y = rnd(H, 90); crumb(g, x, y, rnd() < 0.2 ? rnd(8, 5) : rnd(4, 1.6)); } return c;
}
/** as it lands: a star with arms and drops around it, open everywhere else */
function burst() {
  const W = 420, m = W / 2, drops = Array.from({ length: 34 }, () => { const a = rnd(2 * PI), r = rnd(204, 150); return [m + cos(a) * r, m + sin(a) * r, rnd(9, 2.5)]; });
  const [c] = whip(W, W, (x, y) => { const q = thrown(x, y, m, m), a = Math.atan2(y - m, x - m), R = 118 + 58 * Math.pow(noise(cos(a) * 2.9 + 20, sin(a) * 2.9 + 20), 1.6) + 26 * noise(cos(a) * 8 + 30, sin(a) * 8 + 30), e = (R - q.r) / 13, r = clamp(e), roll = sqrt(1 - (1 - r) * (1 - r)); let h = q.h * r + 14 * roll, o = soft(0, 0.14, e); if (o < 1) for (const [u, v, s] of drops) { const z = 1 - ((x - u) * (x - u) + (y - v) * (y - v)) / (s * s); if (z > 0) { h = max(h, 9 * sqrt(z)); o = max(o, soft(0, 0.2, z)); } } return [h, o, q.cu * soft(1, 2, e)]; }); return c;
}
/** what is left on the glass above it: a film, and runs with a fat drop at the end */
function smears() {
  const W = 600, H = 438, runs = Array.from({ length: 17 }, () => { const x = rnd(W), a = rnd(170, 10), w = rnd(10, 4); return [x, a, a + rnd(190, 70), w]; }), [c, g] = canvas(W, H); for (let i = 0; i < 90; i++) { const x = rnd(W), w = rnd(26, 5), a = rnd(H * 0.5), b = a + rnd(230, 60), l = g.createLinearGradient(0, a, 0, b); l.addColorStop(0, 'rgba(252,244,226,0)'); l.addColorStop(0.75, `rgba(252,244,226,${rnd(0.16, 0.05).toFixed(3)})`); l.addColorStop(1, 'rgba(252,244,226,0)'); g.fillStyle = l; g.beginPath(); g.ellipse(x + w / 2, (a + b) / 2, w / 2, (b - a) / 2, 0, 0, 7); g.fill(); }
  const [k] = whip(W, H, (x, y) => { let h = 0, o = 0; for (const [u, a, b, w] of runs) { const X = x - u - 1.6 * sin(y * 0.05 + u); if (abs(X) > w * 1.3 || y < a || y > b + w) continue; const t = (y - a) / (b - a), r = y > b - w * 1.4 ? w * 1.15 * sqrt(max(0, 1 - Math.pow((y - (b - w * 0.3)) / (w * 1.25), 2))) : w * mix(0.3, 0.8, t * t), z = r > 0 ? 1 - X * X / (r * r) : 0; if (z > 0) { h = max(h, (y > b - w * 1.4 ? 9 : 4) * sqrt(z)); o = max(o, soft(0, 0.4, z) * soft(0, 0.5, t)); } } return [h, o, 0]; }); g.drawImage(k, 0, 0); return c;
}
return [['sheet', sheet()], ['burst', burst()], ['runs', smears()]].map(([n, c]) => [n, c.toDataURL('image/webp', 0.86).split(',')[1]]);
}
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'tv'), b = await pw.chromium.launch();
try { const p = await b.newPage(); for (const [n, d] of await p.evaluate(paint)) { const buf = Buffer.from(d, 'base64'); fs.writeFileSync(path.join(out, `cream-${n}.webp`), buf); console.log(n, Math.round(buf.length / 1024) + ' KB'); } } finally { await b.close(); }
