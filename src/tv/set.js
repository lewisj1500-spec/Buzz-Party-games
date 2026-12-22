// The set: Kerfuffle pier (lobby, show, tense, mini, finale) and the wild end (jungle, jungle-dusk).
// Each mood is one flat SVG painting plus a few small moving layers (waves, lamps). Two painting layers cross-fade; only opacity and transform move.
import { el } from '../shared/util.js';
import { styleOnce } from '../shared/print.js';
import { INK } from '../shared/brand.js';
import { flat, line, dot, ell, ink, paper, rock, candy, custard, sea, deep, wood, plank } from '../shared/draw.js';

const M = {
  lobby: { sky: ['#6fc6e4', '#8ad4ec', '#a9e1f1', '#cdeff4'], sun: [1500, 210, 92, custard], sea: ['#1f9fae', '#168a99', '#0f7585'], land: '#7fbf8e', land2: '#5fa97c', deck: '#d79a5b', deck2: '#c08447', rail: paper, cloud: paper, lamps: 0 },
  show: { sky: ['#0e3a55', '#17566f', '#2b7c86', '#f0a35e'], sun: [1500, 560, 120, '#ff7a4d'], sea: ['#0f5a6e', '#0c4a60', '#0a3b50'], land: '#123f55', land2: '#0e3349', deck: '#a5653a', deck2: '#8a5230', rail: '#d7ecec', cloud: '#2b7c86', lamps: 1 },
  tense: { sky: ['#0a2235', '#0d2e43', '#123b50', '#1b5060'], sun: null, sea: ['#0b3a4a', '#09303f', '#072634'], land: '#0a2537', land2: '#081d2c', deck: '#5b4034', deck2: '#4a332a', rail: '#7fa3ad', cloud: '#123b50', lamps: 1, beam: 1 },
  mini: { sky: ['#ffb648', '#ffc45f', '#ffd27a', '#ffe19b'], sun: [960, 480, 150, '#ff8d5c'], sea: ['#1fa7a6', '#179393', '#0f7f80'], land: '#f39a4f', land2: '#e5823c', deck: '#c98446', deck2: '#b06f37', rail: paper, cloud: '#ffe9bd', lamps: 1 },
  finale: { sky: ['#0a1a33', '#0e2444', '#133258', '#1b456c'], sun: [1480, 200, 74, '#fff3c4'], sea: ['#0d2f4d', '#0a2741', '#081f35'], land: '#0c223d', land2: '#0a1b32', deck: '#7a4a35', deck2: '#663c2b', rail: '#cfe3ea', cloud: '#16395f', lamps: 1, stars: 1 },
  jungle: { sky: ['#8fdcc0', '#a9e6c8', '#c8efd2', '#e6f7dc'], jungle: 1, lamps: 1 },
  'jungle-dusk': { sky: ['#123c3c', '#1b5850', '#2f7a5f', '#e59a52'], jungle: 1, dusk: 1, lamps: 1 },
};
const wave = (y, c, a, n = 16) => { let d = `M-160 ${y}`; for (let i = 0; i < n; i++) d += `q40 ${-a} 80 0t80 0`; return `<path d="${d}V1080H-160z" fill="${c}"/>`; };
const cloud = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0 60C0 38 22 28 40 34C44 8 84 -2 104 18C122 0 160 6 166 32C190 24 214 38 212 60z"/>`;

function paint(name) {
  const m = M[name] || M.show; let s = '';
  [0, 170, 330, 470].forEach((y, i) => { s += i ? `<path d="M0 ${y}C320 ${y - 34} 560 ${y + 30} 960 ${y}S1600 ${y - 34} 1920 ${y + 8}V1080H0z" fill="${m.sky[i]}"/>` : `<path d="M0 0H1920V1080H0z" fill="${m.sky[0]}"/>`; });
  if (m.stars) for (let i = 0; i < 70; i++) { const x = (i * 397) % 1920, y = (i * 211) % 470; s += dot(x, y, i % 7 === 0 ? 4.5 : 2.4, i % 5 ? '#cfe3ea' : custard); }
  if (m.sun) s += `<circle cx="${m.sun[0] + 9}" cy="${m.sun[1] + 8}" r="${m.sun[2]}" fill="${paper}" opacity=".55"/><circle cx="${m.sun[0]}" cy="${m.sun[1]}" r="${m.sun[2]}" fill="${m.sun[3]}"/>`;
  if (m.jungle) return s + jungle(m);
  s += cloud(200, 130, 1.5, m.cloud) + cloud(980, 90, 1.1, m.cloud) + cloud(1580, 300, 1.2, m.cloud);
  // headland with the town of Kerfuffle-on-Sea
  s += `<path d="M0 560C160 470 300 520 430 560C560 590 660 610 760 640H0z" fill="${m.land}"/><path d="M1920 540C1760 500 1620 590 1480 640H1920z" fill="${m.land2}"/>`;
  s += wave(640, m.sea[0], 9) + wave(700, m.sea[1], 11) + wave(770, m.sea[2], 13);
  return s;
}
function jungle(m) {
  const a = m.dusk ? ['#1f6350', '#174d42', '#0f3a35', '#0a2a29'] : ['#6cc49a', '#3fa67a', '#25835f', '#17624a']; let s = '';
  a.forEach((c, i) => { let d = `M0 ${430 + i * 110}`; for (let x = 0; x < 1920; x += 120) d += `q60 ${-90 + i * 12} 120 0`; s += `<path d="${d}V1080H0z" fill="${c}"/>`; });
  return s + `<path d="M0 850C400 820 1500 820 1920 850V1080H0z" fill="${m.dusk ? '#3a5a35' : '#8fc35b'}"/>`;
}
const deck = (m) => { let s = `<path d="M0 846H1920V1080H0z" fill="${m.deck}"/>`; for (let i = -14; i <= 14; i++) s += `<path d="M${960 + i * 92} 846L${960 + i * 178} 1080" stroke="${m.deck2}" stroke-width="7"/>`; return s + `<path d="M0 846H1920" stroke="${ink}" stroke-width="8"/>`; };
const rail = (m) => { let s = ''; for (let x = -20; x < 1940; x += 120) s += `<path d="M${x} 716V846M${x + 6} 846C${x + 6} 780 ${x + 114} 780 ${x + 114} 846M${x + 60} 730V796" fill="none" stroke="${ink}" stroke-width="15"/><path d="M${x} 716V846M${x + 6} 846C${x + 6} 780 ${x + 114} 780 ${x + 114} 846M${x + 60} 730V796" fill="none" stroke="${m.rail}" stroke-width="7"/>`; return s + `<path d="M0 716H1920" stroke="${ink}" stroke-width="22"/><path d="M0 714H1920" stroke="${m.rail}" stroke-width="12"/>`; };

const svg = (b) => `<svg viewBox="0 0 1920 1080" width="1920" height="1080" stroke-linecap="round" stroke-linejoin="round" preserveAspectRatio="none">${b}</svg>`;
const CSS = `
.set,.set>div{position:absolute;left:0;top:0;width:1920px;height:1080px}.set{z-index:0;overflow:hidden}
.set .plate{transition:opacity .7s linear;opacity:0}.set .plate.on{opacity:1}
.awning{position:absolute;left:0;top:0;width:1920px;height:66px;z-index:3}
`;
export class PierSet {
  constructor() { styleOnce('set', CSS); this.a = el('div.plate'); this.b = el('div.plate'); this.el = el('div.set', this.a, this.b); this.name = ''; }
  mood(name) {
    if (!M[name]) name = 'show'; if (this.name === name) return; this.name = name; const m = M[name];
    const next = this.top === this.a ? this.b : this.a, old = this.top; next.innerHTML = svg(paint(name) + (m.jungle ? '' : rail(m) + deck(m)));
    this.el.append(next); requestAnimationFrame(() => next.classList.add('on')); this.top = next; clearTimeout(this._t); this._t = setTimeout(() => { if (old) { old.classList.remove('on'); old.innerHTML = ''; } }, 900);
    this.el.dataset.mood = name;
  }
}
export const MOODS = Object.keys(M);
