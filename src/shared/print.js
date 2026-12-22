// The print shop: signboard frames, answer shapes and small helpers shared by the TV and phone pages.
// Frames are 9-slice SVGs handed to CSS as variables (--f-*), so painted corners stay crisp at any size.
import { INK, ANSWER_LOOKS } from './brand.js';

export const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
const { ink, paper } = INK;

// ---------- answer shapes: seaside objects with four unmistakable outlines ----------
const SHAPES = {
  star: ['M50 5Q54 5 56 10L64 32Q65 35 69 35L92 36Q99 37 94 43L76 58Q73 61 74 65L81 88Q82 96 75 92L54 78Q50 76 46 78L25 92Q18 96 19 88L26 65Q27 61 24 58L6 43Q1 37 8 36L31 35Q35 35 36 32L44 10Q46 5 50 5z', ''],
  bolt: ['M58 4L16 56H44L34 96L84 40H54L70 4z', ''],
  moon: ['M62 6A45 45 0 1 0 92 66A36 36 0 0 1 62 6z', ''],
  heart: ['M50 92C20 68 5 52 5 32C5 8 38 2 50 26C62 2 95 8 95 32C95 52 80 68 50 92z', ''],
};
/** One answer shape as SVG markup. fill = body, mark = detail colour, line = outline */
export function shapeSvg(name, fill = paper, mark = ink, line = ink) {
  const [d, inner] = SHAPES[name];
  return `<svg viewBox="-6 -6 112 112" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" fill="none" stroke="${line}" stroke-width="12"/><path d="${d}" fill="${fill}"/><g fill="${mark}" stroke="${mark}" stroke-width="0">${inner}</g></svg>`;
}

// ---------- frames ----------
const svg = (w, h, body) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
/** square a..b with scooped corners */
const scoop = (a, b, r) => `M${a + r} ${a}H${b - r}A${r} ${r} 0 0 0 ${b} ${a + r}V${b - r}A${r} ${r} 0 0 0 ${b - r} ${b}H${a + r}A${r} ${r} 0 0 0 ${a} ${b - r}V${a + r}A${r} ${r} 0 0 0 ${a + r} ${a}z`;
/** Fairground signboard: painted moulding, pin-line, corner studs, paper face. Slice 60. */
export function plaque(mould, { pin = INK.custard, face = paper, stud = INK.custard } = {}) {
  const S = 164, B = 150, st = [[21, 21], [B - 15, 21], [21, B - 15], [B - 15, B - 15]];
  return uri(svg(S, S, `<path d="${scoop(6, B, 24)}" fill="${INK.deep}" transform="translate(9 9)"/><path d="${scoop(6, B, 24)}" fill="${mould}" stroke="${ink}" stroke-width="7"/><path d="${scoop(15, B - 9, 22)}" fill="none" stroke="${pin}" stroke-width="4"/>`
    + `<path d="${scoop(28, B - 22, 20)}" fill="${face}" stroke="${ink}" stroke-width="6"/>` + st.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${stud}" stroke="${ink}" stroke-width="6"/>`).join('')));
}
/** Plain card with small scooped corners. Slice 34. */
export function card(fill, { plate = INK.deep, line = ink, r = 14 } = {}) {
  return uri(svg(110, 110, `<path d="${scoop(5, 98, r)}" fill="${plate}" transform="translate(8 8)"/><path d="${scoop(5, 98, r)}" fill="${fill}" stroke="${line}" stroke-width="7"/>`));
}
/** Fingerpost arm pointing right. 150 x 132, slices 40 left, 62 right, 62 top, 66 bottom. */
export function arm(fill, { pin = 'rgba(255,255,255,.45)', plate = INK.deep } = {}) {
  const d = 'M12 6H92L138 62L92 118H12Q5 118 5 111V13Q5 6 12 6z', p = 'M17 17H87L123 62L87 107H17z';
  return uri(svg(150, 132, `<path d="${d}" fill="${plate}" transform="translate(7 9)"/><path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="7"/><path d="${p}" fill="none" stroke="${pin}" stroke-width="4"/>`));
}
/** Admission ticket with nibbled ends. 172 x 164, slice 40. */
export function ticket(fill, { plate = INK.deep } = {}) {
  let d = 'M8 6H156'; for (let i = 0; i < 8; i++) d += 'a9 9 0 0 0 0 18'; d += 'H8'; for (let i = 0; i < 8; i++) d += 'a9 9 0 0 0 0 -18'; d += 'z';
  return uri(svg(172, 164, `<path d="${d}" fill="${plate}" transform="translate(7 8)"/><path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="6"/>`));
}

let done = false;
/** Puts the frames and shapes into the page as CSS variables and .shape classes. Called once by tv.js and phone.js. */
export function installPrint() {
  if (done) return; done = true;
  const v = {
    board: plaque(INK.rock), 'board-sea': plaque(INK.sea), 'board-custard': plaque(INK.custard, { pin: ink, stud: INK.rock }), 'board-night': plaque(INK.custard, { pin: INK.rock, face: INK.deep, stud: INK.rock }),
    panel: card(paper), 'panel-ink': card(ink, { plate: INK.sea }), 'panel-custard': card(INK.custard), 'panel-rock': card(INK.rock), 'panel-sea': card(INK.sea), 'panel-candy': card(INK.candy), 'panel-sky': card(INK.sky),
    ticket: ticket(paper), 'ticket-candy': ticket(INK.candy), 'ticket-custard': ticket(INK.custard), 'ticket-sky': ticket(INK.sky),
  };
  ANSWER_LOOKS.forEach((a, i) => { v['arm' + i] = arm(a.color, { pin: a.ink === ink ? 'rgba(18,33,63,.35)' : 'rgba(255,250,240,.55)' }); });
  let css = ':root{' + Object.entries(v).map(([k, x]) => `--f-${k}:${x}`).join(';') + '}';
  for (const a of ANSWER_LOOKS) css += `.shape.${a.shape}{background-image:${uri(shapeSvg(a.shape, paper, a.color === INK.custard ? '#c98a00' : a.color === INK.candy ? INK.rock : a.color))}}`;
  styleOnce('print', css);
}

const seen = {};
/** Keep a round's or widget's CSS beside its code: styleOnce('stampede', `.stampede .goose{…}`) */
export function styleOnce(id, css) { if (seen[id]) return; seen[id] = true; const s = document.createElement('style'); s.id = 'css-' + id; s.textContent = css; document.head.append(s); }
