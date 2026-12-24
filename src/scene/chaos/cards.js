// The cue cards as things: 70 by 50 centimetres of white board, bowed a little from being held, one corner bent over, lettered by hand (tv/marker.js). The words are on the +z side.
import * as T from '../vendor/three.js';

export const WIDE = 0.7, HIGH = 0.5;
const NX = 14, NY = 10, BLANK = [0.15, 0.7, 0.028, 0.03]; // where on the front there is never anything written: the back and the edges are painted with that
let geos = null;
/** two ways of being worn: [bow across, lean at the top, which corner is bent, how far] */
const WORN = [[0.017, -0.02, 1, 0.04], [0.012, 0.014, -1, 0.028]];
function board([bow, lean, side, ear]) {
  const p = [], uv = [], c = [], ix = [], n = NX + 1, at = (i, j) => { let u = i / NX, v = j / NY; let x = (u - 0.5) * WIDE, y = (v - 0.5) * HIGH; const cx = i === 0 ? 1 : i === NX ? -1 : 0, cy = j === 0 ? 1 : j === NY ? -1 : 0; if (cx && cy) { x += cx * 0.007; y += cy * 0.006; } const s = Math.max(0, (side * x / (WIDE / 2) + y / (HIGH / 2) - 1.5) / 0.5); return [x, y, bow * (1 - Math.pow(2 * u - 1, 2)) + lean * v * v + ear * s * s, u, v]; };
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const q = at(i, j); p.push(q[0], q[1], q[2]); uv.push(q[3], q[4]); c.push(1, 1, 1); }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * n + i, b = a + 1, d = a + n, e = d + 1; ix.push(a, b, e, a, e, d); }
  const half = p.length / 3, dull = (u, v) => [BLANK[0] + BLANK[1] * u, 1 - BLANK[2] - BLANK[3] * v];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const q = at(i, j); p.push(q[0], q[1], q[2] - 0.0045); uv.push(...dull(q[3], q[4])); c.push(0.72, 0.69, 0.64); }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = half + j * n + i, b = a + 1, d = a + n, e = d + 1; ix.push(a, e, b, a, d, e); }
  const rim = []; for (let i = 0; i < NX; i++) rim.push([i, 0]); for (let j = 0; j < NY; j++) rim.push([NX, j]); for (let i = NX; i > 0; i--) rim.push([i, NY]); for (let j = NY; j > 0; j--) rim.push([0, j]);
  for (let k = 0; k < rim.length; k++) { const a = rim[k], b = rim[(k + 1) % rim.length], q = at(a[0], a[1]), r = at(b[0], b[1]), m = p.length / 3; for (const [w, z] of [[q, 0], [r, 0], [r, -0.0045], [q, -0.0045]]) { p.push(w[0], w[1], w[2] + z); uv.push(...dull(w[3], w[4])); c.push(0.82, 0.79, 0.73); } ix.push(m, m + 2, m + 1, m, m + 3, m + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere(); g.userData.shared = true; return g;
}
/** the board itself: fibres, a little dirt where hands have been, and what the last word left behind when it was rubbed off */
function paper(g, w, h, seed) {
  let n = seed || 7; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; const sheen = g.createLinearGradient(0, 0, w * 0.35, h); sheen.addColorStop(0, '#fbf8f1'); sheen.addColorStop(0.6, '#f3efe4'); sheen.addColorStop(1, '#e8e2d3'); g.fillStyle = sheen; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  g.strokeStyle = 'rgba(106,90,64,.05)'; g.lineWidth = w / 900; for (let i = 0; i < 90; i++) { const a = r() * w, b = r() * h, d = w * (0.008 + 0.026 * r()); g.beginPath(); g.moveTo(a, b); g.lineTo(a + d, b + (r() - 0.5) * 3); g.stroke(); }
  for (const [x, y, k] of [[0, 0, 0.1], [1, 0, 0.12], [1, 1, 0.16], [0, 1, 0.17], [0, 0.66, 0.1], [1, 0.62, 0.1]]) { const R = w * (0.07 + 0.05 * r()), q = g.createRadialGradient(x * w, y * h, 2, x * w, y * h, R); q.addColorStop(0, `rgba(84,66,44,${k * 1.6})`); q.addColorStop(1, 'rgba(84,66,44,0)'); g.fillStyle = q; g.fillRect(x * w - R, y * h - R, R * 2, R * 2); }
}
const seedOf = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 2147483647; return h || 7; };
/** words on a card → Mesh. M: tv/marker.js; crisp: pixels across. The margins are wide enough for the hands that hold it. Throw it away with bin(card) */
export function card(M, text, by, crisp = 1024) {
  geos = geos || WORN.map(board); const w = crisp, h = Math.round(crisp * HIGH / WIDE), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); paper(g, w, h, seedOf(text)); M.lettering(g, text, { x: w * 0.105, y: h * 0.1, w: w * 0.79, h: h * 0.8, by });
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(geos[by === 'sandra' ? 0 : 1], new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.94, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.1 })); m.castShadow = true; m.receiveShadow = true; m.name = 'card ' + text; return m;
}
export function bin(m) { if (!m) return; if (m.parent) m.parent.remove(m); m.material.map.dispose(); m.material.dispose(); }

/** a newspaper, open, as others see it who sit opposite: the front page on the right, the back page on the left. 0.76 × 0.50 m, its middle at 0, 0, 0, the front towards +z. print(photo): puts a picture on the front page */
export function newspaper() {
  const W = 1024, H = 674, c = document.createElement('canvas'); c.width = W * 1.5; c.height = H * 1.5; const g = c.getContext('2d'), INK = '#1c1a1a', GREY = '#8d877c', P = 512, line = (x, y, w, h = 3) => { g.fillStyle = INK; g.fillRect(x, y, w, h); }, fit = (t, x, y, w, size, font) => { g.font = font.replace('$', size); const m = g.measureText(t).width; g.font = font.replace('$', Math.floor(size * Math.min(1.35, w / m))); g.fillText(t, x, y, w); };
  const grey = (x, y, w, n, step = 11) => { g.fillStyle = GREY; for (let i = 0; i < n; i++) g.fillRect(x, y + i * step, w * (i === n - 1 ? 0.55 : 0.94 + 0.06 * Math.sin(i * 7.3)), 4); }, SLAB = '900 $px Archivo, Gabarito, sans-serif', SERIF = '700 $px Georgia, serif';
  g.scale(1.5, 1.5); g.fillStyle = '#e9e2d0'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK;
  // the front page
  fit('The Evening Biscuit', P + 256, 40, 440, 46, SERIF); line(P + 30, 68, 452); line(P + 30, 74, 452, 1); g.fillStyle = INK; fit('WHATEVER', P + 256, 116, 452, 84, SLAB); fit('HAPPENED TO', P + 256, 190, 452, 70, SLAB); fit('VIC FANFARE?', P + 256, 262, 452, 74, SLAB); line(P + 30, 306, 452, 2); g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = '#b9b1a0'; g.fillRect(P + 30, 320, 262, 262); g.strokeRect(P + 30, 320, 262, 262); g.fillStyle = INK; g.font = 'italic 700 21px Georgia, serif'; g.fillText('Mr Fanfare, in 1994', P + 161, 604); grey(P + 310, 324, 172, 26); grey(P + 30, 628, 452, 3);
  // the back page: who needs an agent
  g.fillStyle = '#c33a24'; g.fillRect(30, 28, 452, 306); g.fillStyle = '#f6efdc'; fit('HOT TUBS!', 256, 92, 400, 88, SLAB); fit('HALF PRICE', 256, 172, 400, 62, SLAB); g.font = '800 34px Archivo, Gabarito, sans-serif'; g.fillText('Ask for Barry', 256, 236); g.font = '700 24px Archivo, Gabarito, sans-serif'; g.fillText('(used to be in television)', 256, 288);
  line(30, 350, 452); g.fillStyle = INK; g.font = '800 27px Archivo, Gabarito, sans-serif'; g.fillText('CROSSWORD', 136, 378); for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { g.fillStyle = (x * 5 + y * 3 + x * y) % 4 === 1 ? INK : '#f7f3e8'; g.fillRect(32 + x * 23.4, 400 + y * 27, 22, 25.6); } grey(262, 372, 220, 26);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const q = new T.PlaneGeometry(0.76, 0.50, 28, 6), a = q.attributes.position; /* a fold in the middle, the outer edges come towards whoever holds them */ for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), u = Math.abs(x) / 0.38; a.setZ(i, 0.030 * Math.exp(-u * 9) - 0.075 * u * u + 0.006 * Math.sin(x * 21 + y * 9)); } q.computeVertexNormals();
  const o = new T.Group(), x = new T.Mesh(q, new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.94, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.1 })) /* the same as a card, so that nothing has to be prepared for it */; q.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(a.count * 3).fill(1), 3)); x.castShadow = true; o.add(x);
  o.print = (photo) => { if (photo) { g.drawImage(photo, P + 32, 322, 258, 258); g.globalAlpha = 0.18; g.fillStyle = INK; for (let y = 322; y < 580; y += 4) g.fillRect(P + 32, y, 258, 1); g.globalAlpha = 1; t.needsUpdate = true; } }; o.visible = false; return o;
}
