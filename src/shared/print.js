// The print shop: signboard frames, answer shapes and small helpers shared by the TV and phone pages.
// Frames are 9-slice SVGs handed to CSS as variables (--f-*), so painted corners stay crisp at any size.
import { INK, ANSWER_LOOKS } from './brand.js';

export const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
const { ink, paper } = INK;

// ---------- answer shapes: seaside objects with four unmistakable outlines ----------
const SHAPES = {
  star: ['M50 5Q54 5 56 10L64 32Q65 35 69 35L92 36Q99 37 94 43L76 58Q73 61 74 65L81 88Q82 96 75 92L54 78Q50 76 46 78L25 92Q18 96 19 88L26 65Q27 61 24 58L6 43Q1 37 8 36L31 35Q35 35 36 32L44 10Q46 5 50 5z', '<circle cx="50" cy="40" r="4.5"/><circle cx="41" cy="53" r="4.5"/><circle cx="59" cy="53" r="4.5"/>'],
  fish: ['M4 50C16 20 48 12 70 37L90 21Q97 16 96 25L89 50L96 75Q97 84 90 79L70 63C48 88 16 80 4 50z', '<circle cx="24" cy="44" r="6"/><path d="M42 33Q53 50 42 67M57 37Q66 50 57 63" fill="none" stroke-width="6"/>'],
  anchor: ['M43 34A16 16 0 1 1 57 34V42H73V55H57V79Q73 76 78 63L69 62L84 43L98 64L90 64C87 85 68 96 50 98C32 96 13 85 10 64L2 64L16 43L31 62L22 63Q27 76 43 79V55H27V42H43z', '<circle cx="50" cy="19" r="6.5"/>'],
  shell: ['M39 95L36 81C12 75 0 57 6 41Q10 32 18 34Q17 20 29 17Q36 16 39 21Q42 8 50 8Q58 8 61 21Q64 16 71 17Q83 20 82 34Q90 32 94 41C100 57 88 75 64 81L61 95z', '<path d="M50 79V28M41 77L29 37M59 77L71 37M35 74L16 50M65 74L84 50" fill="none" stroke-width="6"/>'],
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
/** Publishes the theme: colours and frames as CSS variables, answer shapes as .shape classes. Called once by tv.js and phone.js. */
export function installPrint() {
  if (done) return; done = true;
  const v = {
    board: plaque(INK.main, { pin: INK.pop, stud: INK.pop }), 'board-cool': plaque(INK.cool, { pin: INK.pop, stud: INK.pop }), 'board-pop': plaque(INK.pop, { pin: ink, stud: INK.main }), 'board-dark': plaque(INK.pop, { pin: INK.main, face: INK.dark, stud: INK.main }),
    panel: card(paper), 'panel-dark': card(ink, { plate: INK.cool }), 'panel-pop': card(INK.pop), 'panel-main': card(INK.main), 'panel-cool': card(INK.cool), 'panel-soft': card(INK.soft), 'panel-tint': card(INK.tint),
    ticket: ticket(paper), 'ticket-soft': ticket(INK.soft), 'ticket-pop': ticket(INK.pop), 'ticket-tint': ticket(INK.tint),
  };
  ANSWER_LOOKS.forEach((a, i) => { v['arm' + i] = arm(a.color, { pin: a.ink === ink ? 'rgba(18,33,63,.35)' : 'rgba(255,250,240,.55)' }); });
  const vars = [...Object.entries(INK).map(([k, x]) => `--${k}:${x}`), ...ANSWER_LOOKS.flatMap((a, i) => [`--a${i}:${a.color}`, `--k${i}:${a.ink}`, `--lip${i}:${a.lip}`]), ...Object.entries(v).map(([k, x]) => `--f-${k}:${x}`)];
  let css = ':root{' + vars.join(';') + '}';
  for (const a of ANSWER_LOOKS) css += `.shape.${a.shape}{background-image:${uri(shapeSvg(a.shape, paper, a.color === INK.custard ? '#c98a00' : a.color === INK.candy ? INK.rock : a.color))}}`;
  styleOnce('print', css);
}

const seen = {};
/** Keep a round's or widget's CSS beside its code: styleOnce('stampede', `.stampede .goose{…}`) */
export function styleOnce(id, css) { if (seen[id]) return; seen[id] = true; const s = document.createElement('style'); s.id = 'css-' + id; s.textContent = css; document.head.append(s); }
