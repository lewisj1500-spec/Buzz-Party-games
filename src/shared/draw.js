// Two-plate drawing: a paper base, a colour plate slipped down-right, an ink line plate on top. All functions return SVG strings.
// Use these for any new prop or sprite and it will sit in the same world as the cast. Work in a 200 x 200 box, line width 7.
import { INK } from './brand.js';
export const { ink, paper, rock, candy, custard, sea, deep, sky, tango, leaf, wood, plank } = INK;
/** puffin and night-sky blue-black: ink line work still shows on it */
export const INK_BLUE = '#26396b';
export const SLIP = 'translate(6 5)';
/** one printed part */
export const part = (d, f, w = 7) => `<path d="${d}" fill="${paper}"/><path d="${d}" fill="${f}" transform="${SLIP}"/><path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}"/>`;
/** flat shape without an outline: shading, stripes, spots */
export const flat = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
export const line = (d, w = 7, c = ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
/** arms, legs, handles: an ink line with a coloured core */
export const limb = (d, c, w = 15) => line(d, w) + line(d, w - 9, c);
export const dot = (x, y, r, f = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
export const ell = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
export const box = (x, y, w, h, r = 0) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
export const g = (t, s) => `<g transform="${t}">${s}</g>`;
/** multiply a hex colour: shade('#ff0000', .7) */
export const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
/** wrap parts as an <svg>; box defaults to 200 x 200 with room for the slip */
export const art = (body, vb = '-4 -4 212 212', cls = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="${cls}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;

const cache = {};
/** SVG string -> cached Image for canvas drawing: g.drawImage(sprite(svg, 240), x, y) */
export function sprite(svg, w = 300, h = w) {
  const k = w + 'x' + h + svg; if (cache[k]) return cache[k];
  const i = new Image(w, h); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${w}" height="${h}" `)); return (cache[k] = i);
}
