// Hand-painted feel without image files: every jungle texture is brushed onto a canvas here, once.
import * as T from '../vendor/three.js';
import { rng } from '../props.js';
const PI = Math.PI, cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
/** draw things that wrap round the edges, so the picture tiles */
const wrap = (g, w, h, x, y, m, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (x + dx > -m && x + dx < w + m && y + dy > -m && y + dy < h + m) { g.save(); g.translate(x + dx, y + dy); f(); g.restore(); } };
function finish(c, o = {}) {
  let t; if (o.cut) { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, q = new Uint8Array(d.length), [r, g, b] = o.cut; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, j = ((h - 1 - y) * w + x) * 4, a = d[i + 3], k = a / 255; q[j] = d[i] * k + r * (1 - k); q[j + 1] = d[i + 1] * k + g * (1 - k); q[j + 2] = d[i + 2] * k + b * (1 - k); q[j + 3] = a; } t = new T.DataTexture(q, w, h); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.needsUpdate = true; }
  else t = new T.CanvasTexture(c); if (o.data !== true) t.colorSpace = T.SRGBColorSpace; if (o.tile) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.tile[0], o.tile[1]); } t.anisotropy = 4; return t;
}
/** one painted leaf pointing down from 0,0 */
function blade(g, len, w, hue, sat, lig) {
  const p = (k) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(k * w, len * 0.22, k * w * 0.9, len * 0.7, 0, len); g.closePath(); };
  g.fillStyle = hsl(hue, sat, lig * 0.72); p(1.25); g.fill(); g.fillStyle = hsl(hue - 8, sat, lig * 1.08); p(-1.25); g.fill();
  g.strokeStyle = hsl(hue - 14, sat, lig * 1.5, 0.9); g.lineWidth = Math.max(1, w * 0.13); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len * 0.93); g.stroke();
  g.lineWidth = Math.max(0.7, w * 0.05); g.strokeStyle = hsl(hue - 10, sat, lig * 1.35, 0.6); for (let i = 1; i < 5; i++) { const y = len * i * 0.17; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * w * 0.4, y + len * 0.05, s * w * 0.72, y + len * 0.13); g.stroke(); } }
}
export function leafCluster(size = 512, seed = 1) {
  const [c, g] = cv(size, size), R = rng(seed), k = size / 512; const n = 230;
  for (let i = 0; i < n; i++) { const t = i / n, rad = Math.sqrt(R()) * (0.86 - 0.32 * t) * 205 * k, a = R() * PI * 2, x = size / 2 + Math.cos(a) * rad, y = size / 2 + Math.sin(a) * rad * 0.95 - t * 14 * k; g.save(); g.translate(x, y); g.rotate(Math.atan2(y - size * 0.3, x - size / 2) - PI / 2 + (R() - 0.5) * 1.3); const L = (38 + R() * 26) * k; blade(g, L, L * 0.3, 118 - t * 34 + R() * 14, 58 + R() * 14, 13 + t * 27 + R() * 7); g.restore(); }
  return finish(c, { cut: [40, 92, 30] });
}
/** a cloud of blossom, used like leafCluster */
export function blossom(size = 512, seed = 7) { const [c, g] = cv(size, size), R = rng(seed), k = size / 512, n = 330; for (let i = 0; i < n; i++) { const t = i / n, rad = Math.sqrt(R()) * (0.86 - 0.3 * t) * 215 * k, a = R() * PI * 2, x = size / 2 + Math.cos(a) * rad, y = size / 2 + Math.sin(a) * rad - t * 12 * k, r = (11 + R() * 7) * k; g.save(); g.translate(x, y); g.rotate(R() * 6); for (let j = 0; j < 5; j++) { g.rotate(1.2566); g.fillStyle = hsl(338 + R() * 10, 62 + R() * 20, 58 + t * 30 + R() * 5); g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.46, r * 0.66, 0, 0, 7); g.fill(); } g.fillStyle = hsl(44, 90, 66); g.beginPath(); g.arc(0, 0, r * 0.24, 0, 7); g.fill(); g.restore(); } return finish(c, { cut: [232, 160, 186] }); }
/** hanging curtain of creepers; top edge solid */
export function drape(size = 512, seed = 3) {
  const [c, g] = cv(size, size), R = rng(seed), k = size / 512;
  for (let q = 0; q < 2; q++) for (let i = 0; i < 20; i++) { const x0 = (i + R()) * size / 20, len = (0.3 + R() * 0.66) * size * (q ? 0.8 : 1), sw = (R() - 0.5) * 40 * k; g.strokeStyle = hsl(95, 45, q ? 24 : 14); g.lineWidth = 2.5 * k; g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(x0 + sw, len / 2, x0 + sw * 0.4, len); g.stroke(); const n = Math.round(len / (13 * k)); for (let j = 0; j < n; j++) { const t = j / n, x = x0 + sw * 1.2 * t * (1 - t) * 2 + sw * 0.4 * t * t; g.save(); g.translate(x, t * len); g.rotate((j % 2 ? 1 : -1) * (0.5 + R() * 0.7)); const L = (22 + R() * 14) * k * (1 - t * 0.35); blade(g, L, L * 0.33, 112 - q * 22 + R() * 12, 56, (q ? 25 : 14) + t * 14 + R() * 6); g.restore(); } }
  return finish(c, { cut: [40, 90, 30] });
}
/** single blade for modelled leaves: v = along the leaf */
export function leafSkin(size = 256) {
  const [c, g] = cv(size, size * 2), w = size, h = size * 2, R = rng(9); let q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#c9d9b4'); q.addColorStop(0.46, '#f4f7dc'); q.addColorStop(0.5, '#ffffff'); q.addColorStop(0.54, '#cfdcb8'); q.addColorStop(1, '#a9bf97'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = R() > 0.5 ? 'rgba(255,255,220,.07)' : 'rgba(30,70,40,.07)'; const x = R() * w; g.fillRect(x, R() * h, 2 + R() * 26, 3); }
  for (let i = -3; i < 24; i++) for (const s of [-1, 1]) { const y = i * h / 21; g.strokeStyle = 'rgba(40,86,50,.42)'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, y + 3); g.quadraticCurveTo(w / 2 + s * w * 0.25, y - 20, w / 2 + s * w * 0.55, y - 78); g.stroke(); g.strokeStyle = 'rgba(255,255,225,.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + s * w * 0.25, y - 24, w / 2 + s * w * 0.55, y - 82); g.stroke(); }
  q = g.createLinearGradient(w * 0.44, 0, w * 0.56, 0); q.addColorStop(0, 'rgba(50,90,50,.6)'); q.addColorStop(0.3, '#ffffe8'); q.addColorStop(0.7, '#ffffe0'); q.addColorStop(1, 'rgba(50,90,50,.6)'); g.fillStyle = q; g.fillRect(w * 0.45, 0, w * 0.1, h); return finish(c);
}
/** bark that tiles both ways. Neutral-warm, tinted by vertex colours */
export function bark(w = 512, h = 512, seed = 5) {
  const [c, g] = cv(w, h), R = rng(seed); g.fillStyle = '#8d7358'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h; g.globalAlpha = 0.16; g.fillStyle = R() > 0.5 ? '#5d4433' : '#c9a981'; wrap(g, w, h, x, y, 90, () => { g.beginPath(); g.ellipse(0, 0, 10 + (i % 26), 34 + (i % 50), 0, 0, PI * 2); g.fill(); }); }
  g.globalAlpha = 1; g.lineCap = 'round';
  for (let i = 0; i < 150; i++) { const x = R() * w, y = R() * h, l = 40 + R() * 130, b = (R() - 0.5) * 26, t = 2 + R() * 6, b2 = (R() - 0.5) * 18; wrap(g, w, h, x, y, 180, () => { const s = (col, lw, dx) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(dx, 0); g.bezierCurveTo(dx + b, l * 0.3, dx + b2, l * 0.7, dx + b * 0.5, l); g.stroke(); }; s('rgba(47,28,24,.75)', t, 0); s('rgba(232,200,150,.5)', t * 0.5, t * 0.8); s('rgba(255,226,180,.25)', 1.5, t * 1.3); }); }
  for (let i = 0; i < 3; i++) { const x = R() * w, y = R() * h; wrap(g, w, h, x, y, 60, () => { for (let r = 30; r > 4; r -= 6) { g.strokeStyle = r % 12 ? 'rgba(50,30,24,.8)' : 'rgba(225,190,140,.7)'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, r * 0.62, r, 0.1, 0, PI * 2); g.stroke(); } }); }
  return finish(c, { tile: [1, 1] });
}
export function earth(w = 512, seed = 6) {
  const [c, g] = cv(w, w), R = rng(seed); g.fillStyle = '#c08a52'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 320; i++) { const x = R() * w, y = R() * w, r = 14 + R() * 46, l = R() > 0.5, an = R() * 3; g.globalAlpha = 0.11; g.fillStyle = l ? '#e9bd7c' : '#8a5836'; wrap(g, w, w, x, y, 80, () => { g.rotate(an); g.beginPath(); g.ellipse(0, 0, r, r * 0.45, 0, 0, PI * 2); g.fill(); }); }
  g.globalAlpha = 1; for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * w, r = 2 + R() * R() * 11, h = 24 + R() * 14, an = R() * 3; wrap(g, w, w, x, y, 30, () => { g.rotate(an); g.fillStyle = 'rgba(80,45,28,.55)'; g.beginPath(); g.ellipse(r * 0.18, r * 0.28, r * 1.12, r * 0.86, 0, 0, PI * 2); g.fill(); g.fillStyle = hsl(h, 34, 58); g.beginPath(); g.ellipse(0, 0, r, r * 0.74, 0, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(255,240,205,.5)'; g.beginPath(); g.ellipse(-r * 0.25, -r * 0.25, r * 0.5, r * 0.3, 0, 0, PI * 2); g.fill(); }); }
  for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * w, an = R() * 7, L = 14 + R() * 18, h = 24 + R() * 60; wrap(g, w, w, x, y, 40, () => { g.rotate(an); blade(g, L, L * 0.3, h, 48, 38); }); }
  return finish(c, { tile: [1, 1] });
}
export function grass(w = 512, seed = 8) {
  const [c, g] = cv(w, w), R = rng(seed); g.fillStyle = '#4c8a2c'; g.fillRect(0, 0, w, w); g.lineCap = 'round';
  for (let i = 0; i < 2600; i++) { const t = i / 2600, x = R() * w, y = R() * w, L = 12 + R() * 20, a = (R() - 0.5) * 1.3, h = 104 - t * 26 + R() * 10, l = 20 + t * 26 + R() * 6; wrap(g, w, w, x, y, 36, () => { g.rotate(a); g.fillStyle = hsl(h, 58, l); g.beginPath(); g.moveTo(-2.6, 0); g.quadraticCurveTo(-1.5, -L * 0.6, 1.5, -L); g.quadraticCurveTo(2.6, -L * 0.5, 2.6, 0); g.fill(); }); }
  for (let i = 0; i < 24; i++) { const x = R() * w, y = R() * w; wrap(g, w, w, x, y, 10, () => { for (let k = 0; k < 5; k++) { g.fillStyle = i % 3 ? '#fff6d8' : '#ffd84a'; g.beginPath(); g.arc(Math.cos(k * 1.257) * 3.4, Math.sin(k * 1.257) * 3.4, 2.6, 0, 7); g.fill(); } g.fillStyle = '#f0a020'; g.beginPath(); g.arc(0, 0, 2, 0, 7); g.fill(); }); }
  return finish(c, { tile: [1, 1] });
}
export function stone(w = 512, seed = 12) {
  const [c, g] = cv(w, w), R = rng(seed), k = w / 512; g.fillStyle = '#aba098'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * w, r = (14 + R() * 60) * k, l = R() > 0.5; wrap(g, w, w, x, y, 100 * k, () => { g.globalAlpha = 0.1; g.fillStyle = l ? '#f4e4c8' : '#5b4c60'; g.rotate(R() * 6); g.beginPath(); g.ellipse(0, 0, r, r * (0.45 + R() * 0.4), 0, 0, PI * 2); g.fill(); }); }
  // chipped faces: a lit edge above, a dark one below
  for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * w, r = (26 + R() * 46) * k, n = 5 + Math.floor(R() * 3), a0 = R() * 6, q = Array.from({ length: n }, (_, j) => { const a = a0 + (j + R() * 0.5) / n * PI * 2, d = r * (0.6 + R() * 0.4); return [Math.cos(a) * d * 1.25, Math.sin(a) * d * 0.8]; }), path = (dy) => { g.beginPath(); q.forEach((p, j) => (j ? g.lineTo(p[0], p[1] + dy) : g.moveTo(p[0], p[1] + dy))); g.closePath(); }; wrap(g, w, w, x, y, 100 * k, () => { g.lineJoin = 'round'; g.globalAlpha = 0.2; g.fillStyle = '#4c3c50'; path(5 * k); g.fill(); g.globalAlpha = 0.24; g.fillStyle = '#fff0d6'; path(-3 * k); g.fill(); g.globalAlpha = 0.5; g.fillStyle = i % 2 ? '#a99d95' : '#b8ab9e'; path(0); g.fill(); }); }
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.25; g.fillStyle = R() > 0.5 ? '#fff4de' : '#51424e'; const r = (0.8 + R() * 1.8) * k; g.beginPath(); g.arc(R() * w, R() * w, r, 0, 7); g.fill(); } g.globalAlpha = 1;
  return finish(c, { tile: [1, 1] });
}
/** leaves right in front of the lens: painted tiny and stretched, so they are out of focus */
export function nearLeaves(seed = 1) {
  const [c, g] = cv(112, 112), R = rng(seed); for (let i = 0; i < 11; i++) { const t = i / 11, a = -0.12 + (i * 0.37) % 1.75, L = 62 + R() * 44; g.save(); g.translate(-4 + R() * 12, -4 + R() * 12); g.rotate(-a); blade(g, L, 9 + R() * 6, 138 - t * 40, 66, 11 + t * 22); g.restore(); }
  const [d, h] = cv(56, 56); h.imageSmoothingEnabled = true; h.drawImage(c, 0, 0, 56, 56); const [e, k] = cv(128, 128); k.imageSmoothingEnabled = true; k.globalAlpha = 0.34; for (const [x, y] of [[0, 0], [2, 0], [0, 2], [2, 2], [1, 1], [-1, 1], [1, -1]]) k.drawImage(d, x, y, 128, 128); return finish(e, { cut: [14, 44, 24] });
}
export function sand(w = 512, seed = 21) { const [c, g] = cv(w, w), R = rng(seed); g.fillStyle = '#efe6d4'; g.fillRect(0, 0, w, w); for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * w, l = 60 + R() * 120; wrap(g, w, w, x, y, 190, () => { for (const [col, d] of [['rgba(170,130,90,.16)', 0], ['rgba(255,255,245,.5)', 4]]) { g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(0, d); g.quadraticCurveTo(l / 2, d + 9, l, d); g.stroke(); } }); } for (let i = 0; i < 2600; i++) { g.fillStyle = R() > 0.5 ? 'rgba(150,110,70,.2)' : 'rgba(255,255,250,.5)'; g.fillRect(R() * w, R() * w, 1.6, 1.6); } return finish(c, { tile: [1, 1] }); }
/** soft round spot, for mist, glows and dust */
export function soft(size = 128) { const [c, g] = cv(size, size), q = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.55)'); q.addColorStop(0.7, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, size, size); return finish(c); }
/** light shaft: bright at the top, soft sides */
export function shaft() { const [c, g] = cv(64, 128), d = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const s = Math.sin((x / 63) * PI), i = (y * 64 + x) * 4, st = 0.75 + 0.25 * Math.sin(x * 0.7) * Math.sin(x * 0.23 + 1); d.data[i] = 255; d.data[i + 1] = 246; d.data[i + 2] = 205; d.data[i + 3] = 255 * s * s * st * Math.pow(1 - y / 127, 1.2) * Math.min(1, y / 14); } g.putImageData(d, 0, 0); return finish(c); }
/** night: true, or a place's own { stops, cloud: three rgba colours, n clouds, night: stars } */
export function sky(night) {
  const own = night && night.stops ? night : null; if (own) night = !!own.night;
  const [c, g] = cv(2048, 1024), R = rng(4); g.scale(2, 2); const q = g.createLinearGradient(0, 0, 0, 512); (own ? own.stops : night ? [[0, '#0b1240'], [0.35, '#1c2f78'], [0.5, '#3a5fa8'], [1, '#2a4a78']] : [[0, '#1f8fe0'], [0.3, '#57c1f2'], [0.44, '#b5ecf2'], [0.5, '#fdf5cf'], [1, '#cdeeb8']]).forEach((s) => q.addColorStop(s[0], s[1])); g.fillStyle = q; g.fillRect(0, 0, 1024, 512);
  if (night) { for (let i = 0; i < 320; i++) { g.fillStyle = `rgba(255,250,220,${0.3 + R() * 0.7})`; g.beginPath(); g.arc(R() * 1024, R() * 250, 0.22 + R() * 0.42, 0, 7); g.fill(); } }
  for (let i = 0; i < (own && own.n !== undefined ? own.n : 26); i++) { const x = R() * 1024, y = 120 + R() * 110, s = 14 + R() * 26, n = 14; for (let k = 0; k < 3; k++) for (let j = 0; j < n; j++) { const a = (j / n) * PI, r = s * (0.45 + 0.5 * Math.sin(a)) * (1 - k * 0.12), X = x + (j / n - 0.5) * s * 4.4, Y = y - Math.sin(a) * s * 0.5 - k * s * 0.16; g.fillStyle = own && own.cloud ? own.cloud[k] : night ? `rgba(120,150,210,${0.05 + k * 0.03})` : ['rgba(150,196,226,.2)', 'rgba(235,246,250,.3)', 'rgba(255,255,255,.42)'][k]; for (const w of [-1024, 0, 1024]) { g.beginPath(); g.arc(X + w, Y, r, 0, 7); g.fill(); } } }
  const t = finish(c); t.wrapS = T.RepeatWrapping; return t;
}
/** a dim copy of the sky for reflections only: highlights on glossy things without washing out everybody's colours */
export function gleam(day) { const [c, g] = cv(256, 128); g.drawImage(day.image, 0, 0, 256, 128); g.fillStyle = 'rgba(8,26,40,.66)'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1c3a18'; g.fillRect(0, 66, 256, 62); for (const [x, y] of [[90, 26], [176, 34]]) { const q = g.createRadialGradient(x, y, 0, x, y, 15); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.5, 'rgba(255,248,220,.8)'); q.addColorStop(1, 'rgba(255,248,220,0)'); g.fillStyle = q; g.fillRect(x - 15, y - 15, 30, 30); } const t = finish(c); t.mapping = T.EquirectangularReflectionMapping; return t; }
