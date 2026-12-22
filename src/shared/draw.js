// Small SVG pictures in the show's finish: thick dark edge, saturated body, soft shade below, a shine on top.
// All functions return SVG strings. Work in a 200 x 200 box, line width 9.
import { INK } from './brand.js';
export const { ink, paper, rock, candy, custard, sea, deep, sky, tango, leaf, wood, plank } = INK;
export const EDGE = '#1c0838';
/** multiply a hex colour: shade('#ff0000', .7) */
export const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
let N = 0;
/** one moulded part: lit from above */
export const part = (d, f, w = 9) => { const id = 'm' + N++; return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${EDGE}" stop-opacity=".38"/></linearGradient></defs><path d="${d}" fill="${f}"/><path d="${d}" fill="url(#${id})" stroke="${EDGE}" stroke-width="${w}"/>`; };
/** flat shape without an outline: stripes, spots */
export const flat = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
export const line = (d, w = 9, c = EDGE) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
/** arms, legs, handles: a dark line with a coloured core */
export const limb = (d, c, w = 20) => line(d, w) + line(d, w - 11, c);
export const dot = (x, y, r, f = EDGE) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
export const ell = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
export const box = (x, y, w, h, r = 0) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
export const g = (t, s) => `<g transform="${t}">${s}</g>`;
/** wrap parts as an <svg> */
export const art = (body, vb = '-4 -4 208 208', cls = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="${cls}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;

const cache = {};
/** SVG string -> cached Image for canvas drawing: g.drawImage(sprite(svg, 240), x, y) */
export function sprite(svg, w = 300, h = w) {
  const k = w + 'x' + h + svg; if (cache[k]) return cache[k];
  const i = new Image(w, h); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${w}" height="${h}" `)); return (cache[k] = i);
}
