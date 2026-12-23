// Graphics shared by the TV and the phones: answer symbols, the show logo, the page icon.
import { ANSWER_LOOKS } from './brand.js';

export const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
const DARK = '#1c0838', WHITE = '#fffdf8';

// ---------- answer shapes ----------
const SHAPES = {
  star: 'M50 5Q54 5 56 10L64 32Q65 35 69 35L92 36Q99 37 94 43L76 58Q73 61 74 65L81 88Q82 96 75 92L54 78Q50 76 46 78L25 92Q18 96 19 88L26 65Q27 61 24 58L6 43Q1 37 8 36L31 35Q35 35 36 32L44 10Q46 5 50 5z',
  bolt: 'M58 4L16 56H44L34 96L84 40H54L70 4z',
  moon: 'M62 6A45 45 0 1 0 92 66A36 36 0 0 1 62 6z',
  heart: 'M50 92C20 68 5 52 5 32C5 8 38 2 50 26C62 2 95 8 95 32C95 52 80 68 50 92z',
};
/** One answer shape as SVG markup: a moulded white piece with a dark edge */
export function shapeSvg(name, fill = WHITE, mark = '#cfc4e6', line = DARK) {
  const d = SHAPES[name];
  return `<svg viewBox="-8 -8 116 120" stroke-linejoin="round"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="${fill}"/><stop offset="1" stop-color="${mark}"/></linearGradient></defs><path d="${d}" fill="${line}" stroke="${line}" stroke-width="13" transform="translate(0 5)"/><path d="${d}" fill="url(#g)" stroke="${line}" stroke-width="13" paint-order="stroke"/></svg>`;
}

// ---------- the logo ----------
// Our own lettering: every letter is one fat rounded tube, jostling its neighbours.
const TUBE = {
  K: [52, 'M0 0V100M50 0L4 54L52 100'], E: [44, 'M44 0H0V100H44M0 50H36'], R: [50, 'M0 100V0H22A27 27 0 0 1 22 54H0M24 54L50 100'], F: [44, 'M0 100V0H44M0 50H36'],
  U: [50, 'M0 0V70A25 30 0 0 0 50 70V0'], L: [40, 'M0 0V100H40'], '!': [2, 'M0 -8L1 58M1 100L1.1 100'],
};
let logos = 0;
/** The show's name. Colours of the face run top to bottom with a hard gloss line in the middle */
export function logoSvg({ face = ['#fff6b0', '#ffd21f', '#ff9d0a', '#ffc21a'], rim = '#fff', side = '#e0137f', deep = '#3a0a62', bang = ['#ffd0f0', '#ff5cb8', '#e0137f', '#ff4fae'], glow = '' } = {}) {
  const A = 'lgA' + ++logos, B = 'lgB' + logos, word = 'KERFUFFLE!', tilt = [-9, 5, -5, 6, -4, 7, -6, 5, -7, 11], lift = [6, -6, 5, -9, 2, -10, 4, -6, 5, -8], size = [1.22, 0.94, 1, 1, 1.06, 1, 1, 0.98, 0.96, 1.2];
  let x = 46; const put = [];
  Array.from(word).forEach((c, i) => { const [w, d] = TUBE[c], s = size[i]; put.push({ d, i, c, t: `translate(${x.toFixed(1)} ${64 + lift[i] - (s - 1) * 50}) rotate(${tilt[i]} ${w / 2} 50) scale(${s})` }); x += w * s + (i === 8 ? 44 : 41); });
  const each = (w, col, dy = 0) => put.map((p) => `<path d="${p.d}" transform="translate(0 ${dy}) ${p.t}" stroke="${typeof col === 'function' ? col(p) : col}" stroke-width="${w}"/>`).join('');
  const grad = (id, c) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-16" x2="0" y2="116"><stop offset="0" stop-color="${c[0]}"/><stop offset=".47" stop-color="${c[1]}"/><stop offset=".5" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient>`;
  const W = Math.round(x + 6);
  return `<svg class="logo-svg" viewBox="0 0 ${W} 232" role="img" aria-label="Kerfuffle!" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${grad(A, face)}${grad(B, bang)}</defs>`
    + (glow ? `<g opacity=".35">${each(74, glow, 8)}</g>` : '') + each(58, deep, 20) + each(58, deep, 10) + each(58, deep) + each(46, side, 15) + each(46, side, 10) + each(46, side, 5) + each(46, rim) + each(34, deep) + each(29, (p) => `url(#${p.c === '!' ? B : A})`)
    + `<g opacity=".85" transform="translate(-5 -6)">${put.map((p) => `<path d="${p.d}" transform="${p.t}" stroke="#fff" stroke-width="4.5" stroke-dasharray="26 400" stroke-dashoffset="-8"/>`).join('')}</g></svg>`;
}

/** Page icon, drawn here so nothing is fetched */
export function favicon() { const l = document.createElement('link'); l.rel = 'icon'; l.href = uri('<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#210b3b"/><circle cx="50" cy="58" r="36" fill="#a8155a"/><circle cx="50" cy="44" r="36" fill="#ff3d8b"/></svg>').slice(5, -2); document.head.append(l); }

let done = false;
/** The four answer symbols as flat .shape classes in the colour of the text beside them (white on red and teal, ink on yellow and pink). Called once by tv.js and phone.js */
export function installPrint() {
  if (done) return; done = true;
  styleOnce('answers', `:root{${ANSWER_LOOKS.map((a, i) => `--answer-${i}:${a.color};--answer-ink-${i}:${a.ink}`).join(';')}}`); // the four answer colours, for every stylesheet of the TV and the phones
  styleOnce('print', ANSWER_LOOKS.map((a) => { const m = `${uri(`<svg viewBox="-3 -3 106 106"><path d="${SHAPES[a.shape]}" stroke="#000" stroke-width="5" stroke-linejoin="round"/></svg>`)} center/contain no-repeat`; return `.shape.${a.shape}{background:currentColor;-webkit-mask:${m};mask:${m}}`; }).join(''));
}

const seen = {};
/** Keep a round's or widget's CSS beside its code: styleOnce('stampede', `.stampede .goose{…}`) */
export function styleOnce(id, css) { if (seen[id]) return; seen[id] = true; const s = document.createElement('style'); s.id = 'css-' + id; s.textContent = css; document.head.append(s); }
