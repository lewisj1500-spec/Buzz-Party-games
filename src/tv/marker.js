// Cue cards, lettered by hand with a fat black marker: our own strokes, no font. Used flat at the edge of the screen (host/crew.js) and as a picture for a card somebody holds up in the studio.
//   cueCard('STOP DRINKING', { by: 'sandra' | 'gary' | 'camera' | 'booth', w: 840, h: 600, back: '#…' }) → canvas, paper and all, always the same for the same words
//   lettering(g, text, { x, y, w, h, by, seed })  only the words, into a box of any canvas context
// A glyph: strokes on a grid 10 high (0 = top, 10 = baseline). 'l' straight from point to point, 'c' round. The first number is its width.
const F = {
  A: [6.2, 'l0,10 3,0 6.1,10', 'l1.2,6.5 5,6.3'], B: [5.4, 'l.3,0 .3,10', 'c.3,.1 3.4,-.2 5,2.2 3,4.7 .4,4.7', 'c.4,4.7 4.4,4.3 5.7,7.3 3.4,10.1 .3,9.9'], C: [5.6, 'c5.3,1.7 3.6,-.7 .4,1.6 -.4,7 2.2,10.8 5.5,8.3'], D: [5.8, 'l.3,0 .3,10', 'c.3,.1 4.6,.2 6.2,4.2 5,9.4 .3,9.9'],
  E: [4.9, 'l4.7,.1 .3,.1 .3,9.9 4.9,9.8', 'l.3,4.9 4,4.7'], F: [4.7, 'l4.8,.1 .3,.1 .3,10', 'l.3,4.9 4,4.7'], G: [6, 'c5.4,1.7 3.6,-.7 .4,1.6 -.4,7 2.2,10.8 5.7,8.7 5.7,6', 'l5.7,5.6 3.4,5.6'], H: [5.7, 'l.3,0 .3,10', 'l5.4,0 5.4,10', 'l.3,4.9 5.4,4.7'], I: [1.2, 'l.6,0 .6,10'],
  J: [4.4, 'l4,0 4,6.6', 'c4,6.4 4,10.4 1.2,10.3 0,8'], K: [5.4, 'l.3,0 .3,10', 'l5,0 .5,5.6', 'l1.9,4.3 5.4,10'], L: [4.7, 'l.3,0 .3,9.9 4.7,9.8'], M: [7, 'l.2,10 .8,0 3.5,6.6 6.2,0 6.8,10'], N: [5.9, 'l.3,10 .3,0 5.5,10 5.5,0'],
  O: [6.4, 'c3.3,0 .4,.2 -.3,5.4 1.4,10.4 5.2,10.2 6.9,5 5.4,.1 2.9,0'], P: [5.2, 'l.3,0 .3,10', 'c.3,.1 4,-.4 5.6,2.7 3.6,5.7 .4,5.4'], Q: [6.5, 'c3.3,0 .4,.2 -.3,5.4 1.4,10.4 5.2,10.2 6.9,5 5.4,.1 2.9,0', 'l3.8,7.2 6.5,10.7'], R: [5.5, 'l.3,0 .3,10', 'c.3,.1 4,-.4 5.4,2.5 3.6,5.2 .4,5', 'l2.3,5.1 5.4,10'],
  S: [5, 'c4.8,1.6 3.4,-.6 .3,.6 .4,4.2 3.2,5 5.5,6.4 4.6,9.8 1.6,10.7 .1,8.3'], T: [5.6, 'l0,.1 5.7,0', 'l2.8,.1 2.8,10'], U: [5.7, 'c.3,0 .1,6 .5,10.2 5.1,10.4 5.6,6 5.4,0'], V: [5.8, 'l0,0 2.9,10 5.8,0'], W: [7.8, 'l0,0 1.9,10 3.9,2.6 5.9,10 7.8,0'], X: [5.6, 'l.1,0 5.5,10', 'l5.4,0 0,10'], Y: [5.5, 'l0,0 2.8,5 5.6,0', 'l2.8,4.9 2.7,10'], Z: [5.4, 'l.2,.1 5.2,.1 .1,9.9 5.4,9.8'],
  0: [5.8, 'c3,0 .3,.4 -.2,5.4 1.2,10.4 4.6,10.2 6.2,5 5,.1 2.7,0'], 1: [2.6, 'l.1,2 2,0 2,10'], 2: [5.2, 'c.3,2.2 1.4,-.5 5,-.2 5.6,3 3.4,5.8 .3,9.9', 'l.2,9.8 5.3,9.7'], 3: [5, 'c.3,1.2 2,-.6 5,.4 4.6,4 2,4.8', 'c2,4.7 5.2,4.6 5.8,8.2 3,10.8 .1,8.8'], 4: [5.6, 'l3.9,10 3.9,0 .1,6.9 5.6,6.8'], 5: [5.2, 'l4.8,.1 1,.1 .6,4.4', 'c.6,4.3 3.6,3 5.7,5.4 4.8,10.4 1.4,10.4 .1,8.6'],
  6: [5.4, 'c4.6,.6 2.4,-.4 .2,3 -.4,8.6 2,10.7 5,9.8 5.6,6.6 3.6,4.6 1,5.4 .3,7'], 7: [5, 'l.1,.1 5,.1 1.8,10'], 8: [5.4, 'c2.8,4.7 .2,3.6 .6,.2 4.8,-.2 5,3.4 2.6,4.9 -.3,6.4 .5,10.4 4.8,10.4 5.8,6.6 2.7,4.7'], 9: [5.3, 'c5,3 3,5.8 .2,4.6 .2,.8 3,-.6 5.3,.9 5.2,5 4.4,8.4 3,10'],
  '!': [1.4, 'l.7,0 .6,6.6', 'l.6,9.7 .65,9.8'], '?': [4.6, 'c.2,2 1.4,-.5 4.6,-.1 5,3.2 2.4,4.6 2.3,6.8', 'l2.3,9.7 2.35,9.8'], '.': [1.2, 'l.6,9.7 .65,9.8'], ',': [1.3, 'l.8,9.5 .3,11.4'], ':': [1.2, 'l.6,3.6 .65,3.7', 'l.6,8.6 .65,8.7'], "'": [1, 'l.6,0 .4,2.2'], '(': [2.2, 'c2.1,-.6 .2,2 .2,8 2.1,10.8'], ')': [2.2, 'c.1,-.6 2,2 2,8 .1,10.8'], '-': [3.4, 'l.2,5.4 3.2,5.3'], '%': [6.6, 'l5.8,0 .8,10', 'c1.5,.2 .1,1.4 .6,3.6 2.6,3.4 2.8,.6 1.4,.2', 'c5.3,6.6 3.9,7.8 4.4,10 6.4,9.8 6.6,7 5.2,6.6'], '/': [4, 'l3.9,-.4 .1,10.6'], '&': [6.2, 'c6,10 1,4 1,.6 3.6,-.4 4,2 1.4,4.6 -.2,8 1.8,10.6 4.6,9 5.8,6'],
};
/** whose hand: slant · how unsteady · thickness of the pen (of a height of 10) · room between letters · and whether the paper runs out */
const HAND = { sandra: { slant: 0.15, shake: 0.55, pen: 1.55, gap: 1.75 }, gary: { slant: -0.02, shake: 1.9, pen: 1.95, gap: 1.5, runs: true }, camera: { slant: 0.05, shake: 1.2, pen: 1.7, gap: 1.6 }, booth: { slant: 0, shake: 0.3, pen: 1.3, gap: 2 } };
const GLYPHS = {}, SPACE = 3.3;
const glyph = (ch) => { if (GLYPHS[ch]) return GLYPHS[ch]; const d = F[ch] || F['?']; return (GLYPHS[ch] = { w: d[0], strokes: d.slice(1).map((s) => ({ round: s[0] === 'c', pts: s.slice(1).split(' ').map((p) => p.split(',').map(Number)) })) }); };
const dice = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const seedOf = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
const wide = (t, H) => { let w = 0; for (const ch of t) w += ch === ' ' ? SPACE : glyph(ch).w + H.gap; return w - H.gap + H.pen; };

/** the words in one to four rows, as large as the box allows → { rows, k: units to pixels, step: rows' distance in units } */
function rowsFor(words, H, w, h) {
  let best = null; const step = 14.6, cut = (from, n) => { if (n === 1) return [[words.slice(from).join(' ')]]; const out = []; for (let k = from + 1; k <= words.length - n + 1; k++) for (const r of cut(k, n - 1)) out.push([words.slice(from, k).join(' '), ...r]); return out; };
  for (let n = 1; n <= Math.min(4, words.length); n++) for (const rows of cut(0, n)) { const k = Math.min(w / (Math.max(...rows.map((r) => wide(r, H))) + 10 * Math.abs(H.slant)), h / (step * (n - 1) + 10 + H.pen), h / 21); if (!best || k > best.k * 1.02) best = { rows, k, step }; } return best;
}
export function lettering(g, text, { x = 0, y = 0, w, h, by = 'sandra', seed } = {}) {
  const H = HAND[by] || HAND.sandra, words = String(text).toUpperCase().split(' ').filter(Boolean), r = dice(seed === undefined ? seedOf(text + by) : seed), L = rowsFor(words, H, w, h), over = H.runs && L.k * wide(L.rows[L.rows.length - 1], H) > w * 0.62 ? 1.16 : 1, k = L.k, jit = (a) => (r() - 0.5) * 2 * a * H.shake;
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#17171b'; const tall = (L.step * (L.rows.length - 1) + 10) * k, y0 = y + (h - tall) / 2;
  L.rows.forEach((row, ri) => {
    const last = ri === L.rows.length - 1, W = wide(row, H) * k, up = over > 1 && last ? over : 1; let cx = x + (w - W) / 2 + H.pen * k / 2 - H.slant * 5 * k; /* a slanted hand leans to the right */ const drift = jit(0.012), base = y0 + ri * L.step * k; if (up > 1) cx = x + H.pen * k / 2;
    const n = row.length; [...row].forEach((ch, i) => {
      if (ch === ' ') { cx += SPACE * k * (up > 1 ? 1.05 : 1); return; } const q = glyph(ch); let sx = k * up * (1 + jit(0.03)), dy = jit(0.28) * k + (cx - x) * drift, turn = jit(0.026); const sy = k * (up > 1 ? 1.06 : 1) * (1 + jit(0.035));
      if (up > 1) { const need = wide(row.slice(i), H) * k * up, room = x + w - cx; if (need > room) { sx *= Math.max(0.42, room / need * (i > n - 3 ? 0.92 : 1)); turn += 0.03 * Math.max(0, i - n + 4); dy += k * 0.4 * Math.max(0, i - n + 3); } } // no room left: he squeezes them in
      const at = (p) => { const u = p[0] + jit(0.07), v = p[1] + jit(0.07), px = (u + (10 - v) * H.slant) * sx, py = v * sy, c = Math.cos(turn), s = Math.sin(turn); return [cx + px * c - (py - 5 * k) * s, base + dy + 5 * k + px * s + (py - 5 * k) * c]; };
      for (const st of q.strokes) { const P = st.pts.map(at), pen = H.pen * k * (1 + jit(0.05)); for (const [dx, dyy, lw] of [[0, 0, pen], [pen * 0.12, -pen * 0.14, pen * 0.86]]) { // the nib is a slanted block, not a ball
        g.lineWidth = lw; g.beginPath(); g.moveTo(P[0][0] + dx, P[0][1] + dyy); const e = P.length - 1; if (!st.round || e < 2) for (let j = 1; j <= e; j++) g.lineTo(P[j][0] + dx, P[j][1] + dyy); else { for (let j = 1; j < e - 1; j++) g.quadraticCurveTo(P[j][0] + dx, P[j][1] + dyy, (P[j][0] + P[j + 1][0]) / 2 + dx, (P[j][1] + P[j + 1][1]) / 2 + dyy); g.quadraticCurveTo(P[e - 1][0] + dx, P[e - 1][1] + dyy, P[e][0] + dx, P[e][1] + dyy); } g.stroke(); } }
      cx += (q.w + H.gap) * sx;
    });
  }); g.restore(); return k * 10;
}

export function cueCard(text, { by = 'sandra', w = 840, h = 600, back } = {}) {
  const cv = document.createElement('canvas'), r = dice(seedOf(text) ^ 0x55); cv.width = w; cv.height = h; const g = cv.getContext('2d'), c = [0, 1, 2, 3].map(() => 6 + r() * 16); // four worn corners
  if (back) { g.fillStyle = back; g.fillRect(0, 0, w, h); }
  const edge = () => { g.beginPath(); g.moveTo(c[0], 1); g.lineTo(w - c[1], 2); g.quadraticCurveTo(w - 2, 2, w - 2, c[1]); g.lineTo(w - 1, h - c[2]); g.quadraticCurveTo(w - 3, h - 3, w - c[2] * 1.4, h - 2); g.lineTo(c[3], h - 1); g.quadraticCurveTo(2, h - 2, 1, h - c[3]); g.lineTo(2, c[0]); g.quadraticCurveTo(1, 2, c[0], 1); g.closePath(); };
  edge(); const sheen = g.createLinearGradient(0, 0, w * 0.3, h); sheen.addColorStop(0, '#fbf9f3'); sheen.addColorStop(0.55, '#f3efe5'); sheen.addColorStop(1, '#e6e0d2'); g.fillStyle = sheen; g.fill(); g.save(); g.clip();
  g.globalAlpha = 0.05; g.strokeStyle = '#6a5a40'; g.lineWidth = 1; for (let i = 0; i < 90; i++) { const a = r() * w, b = r() * h; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 8 + r() * 26, b + (r() - 0.5) * 3); g.stroke(); } // fibres
  g.globalAlpha = 0.16; for (const [px, py] of [[0, 0], [w, 0], [w, h], [0, h]]) { const q = g.createRadialGradient(px, py, 2, px, py, 60 + r() * 50); q.addColorStop(0, '#5a4630'); q.addColorStop(1, 'rgba(90,70,48,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); } // handled by many
  g.globalAlpha = 1; lettering(g, text, { x: w * 0.075, y: h * 0.1, w: w * 0.85, h: h * 0.8, by }); g.restore(); edge(); g.lineWidth = 2; g.strokeStyle = 'rgba(70,58,40,.35)'; g.stroke(); return cv;
}
