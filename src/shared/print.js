// Graphics shared by the TV and the phones: answer shapes, the show logo, and the twelve-lobed rosette that is our motif
// (collar of the phone's buzzer, studio clock, petals of the jungle clock).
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

// ---------- rosette ----------
/** n round lobes around a disc, shaded like moulded plastic. top/low are the light and dark colours */
export function rosette(top = '#7a4bd0', low = '#2a0f5c', edge = '#12042c', n = 12) {
  const at = (r, i) => [100 + r * Math.sin(i * 2 * Math.PI / n), 100 - r * Math.cos(i * 2 * Math.PI / n)].map((v) => v.toFixed(2));
  const lobes = (r, w) => Array.from({ length: n }, (_, i) => { const [x, y] = at(84, i); return `<circle cx="${x}" cy="${y}" r="${w}"/>`; }).join('') + `<circle cx="100" cy="100" r="${r}"/>`;
  return `<svg viewBox="-13 -13 226 226"><defs><linearGradient id="r" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="200"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient><linearGradient id="e" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="200"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".4" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#ff7be0" stop-opacity=".5"/></linearGradient></defs>`
    + `<g fill="${edge}" transform="translate(0 7)">${lobes(92, 21)}</g><g fill="${edge}">${lobes(92, 21)}</g><g fill="url(#e)">${lobes(90, 19)}</g><g fill="url(#r)">${lobes(88, 16.5)}</g></svg>`;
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

// ---------- jungle set dressing ----------
const leafD = 'M0 0C16 -34 74 -42 124 -4C78 34 20 34 0 0z';
/** a spray of thick waxy leaves growing from x, y. list: [angle, size, light, dark] */
const spray = (list) => list.map(([a, k, c, d], i) => `<g transform="rotate(${a}) scale(${k})"><path d="${leafD}" fill="#06230f" transform="translate(2 8)"/><path d="${leafD}" fill="${d}" stroke="#07301a" stroke-width="5"/><path d="M4 -2C22 -31 74 -37 118 -4C80 -12 30 -10 4 -2z" fill="${c}"/><path d="M6 0Q60 -8 112 -3" fill="none" stroke="#0c4a24" stroke-width="4" opacity=".6"/><path d="M28 -19Q52 -30 80 -24" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/></g>`).join('');
const G1 = ['#8be04a', '#2f9a35'], G2 = ['#4cc766', '#14703c'], G3 = ['#c4ec4e', '#5fae1e'];
const bunch = () => `<svg viewBox="0 0 240 200" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(92 92)">${spray([[-150, 0.7, ...G2], [70, 0.86, ...G2], [-62, 0.78, ...G2], [118, 0.7, ...G1], [-18, 1.02, ...G1], [34, 0.92, ...G3], [-104, 0.62, ...G3]])}</g></svg>`;
/** wavy grain, tinted by whatever is underneath */
const grain = () => { let d = ''; for (let i = 0; i < 13; i++) { const y = 8 + i * 15 + (i * 7) % 9, a = 3 + (i * 5) % 7; d += `<path d="M0 ${y}C70 ${y - a} 110 ${y + a} 200 ${y}S330 ${y - a} 400 ${y}" stroke-width="${2 + (i * 3) % 4}"/>`; } return `<svg width="400" height="200" viewBox="0 0 400 200" fill="none" stroke="#2a1004" stroke-opacity=".26">${d}<ellipse cx="250" cy="104" rx="34" ry="11" stroke-width="4"/><ellipse cx="250" cy="104" rx="18" ry="5" stroke-width="4"/></svg>`; };
/** one petal of the jungle clock, pointing up */
const petal = () => '<svg viewBox="0 0 60 80"><defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3f2"/><stop offset=".45" stop-color="#ff6fb5"/><stop offset="1" stop-color="#b8126b"/></linearGradient></defs><path d="M30 77C2 54 0 4 30 4S58 54 30 77z" fill="url(#p)" stroke="#4d0a33" stroke-width="5"/><path d="M19 38Q16 18 27 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>';

/** Page icon, drawn here so nothing is fetched */
export function favicon() { const l = document.createElement('link'); l.rel = 'icon'; l.href = uri(rosette('#ff7ad0', '#c0127a').replace('</svg>', '<circle cx="100" cy="98" r="58" fill="#ffc81f"/><path d="M100 62V104M100 130v.1" stroke="#3a0a62" stroke-width="22" stroke-linecap="round"/></svg>')).slice(5, -2); document.head.append(l); }

let done = false;
/** Puts the shapes and the rosette into the page as .shape classes and CSS variables. Called once by tv.js and phone.js. */
export function installPrint(kind) {
  if (done) return; done = true;
  let css = `:root{--rosette:${uri(rosette())};--rosette-gold:${uri(rosette('#ffe27a', '#d9820a', '#3a0a62'))}${kind === 'tv' ? `;--leaves:${uri(bunch())};--grain:${uri(grain())};--petal:${uri(petal())}` : ''}}`;
  for (const a of ANSWER_LOOKS) css += `.shape.${a.shape}{background-image:${uri(shapeSvg(a.shape))}}`;
  styleOnce('print', css);
}

const seen = {};
/** Keep a round's or widget's CSS beside its code: styleOnce('stampede', `.stampede .goose{…}`) */
export function styleOnce(id, css) { if (seen[id]) return; seen[id] = true; const s = document.createElement('style'); s.id = 'css-' + id; s.textContent = css; document.head.append(s); }
