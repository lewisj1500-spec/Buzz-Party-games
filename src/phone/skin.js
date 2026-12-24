// The look of the phone (wood, brass and bulbs; carved stone in the jungle), laid over the same controls. ?skin=none shows the bare controls.
// Pictures: tools/blender/phone_skins.py and tools/portraits.mjs → assets/phone. Styles: css/phone-skin.css, phone-skin-more.css, phone-ask.css and phone-wide.css, linked in play.html so that nothing is ever seen without them. Only opacity and transform ever change while playing.
import { el } from '../shared/util.js';
import { faceFile } from '../shared/brand.js';
import { sign } from './widgets/stick.js';
const root = document.getElementById('phone'), want = new URLSearchParams(location.search).get('skin'); export const skin = want === 'none' ? '' : 'a';
const MOODS = ['idle', 'press', 'right', 'wrong', 'robbed', 'out'], FX = { good: 'right', win: 'right', bad: 'wrong', robbed: 'robbed', hit: 'robbed', boom: 'out' };
// The place of the character. true = assets/phone/<people|tribe>-<number><look>-<mood>.webp (faceFile in brand.js), one picture per mood, made by `node tools/portraits.mjs --kind people`.
// false = nobody yet: on the set the player's own sign hangs there in lights with the name under it, close-up it is the name alone.
const CAST = { people: true, tribe: true };
let N = null, me = null, held = '', till = 0, timer = 0;

function build() {
  const who = el('div.sk-who'), nook = el('div.sk-nook', who), name = el('div.sk-name'), bulbs = [], bits = [];
  for (let i = 0; i < 26; i++) { const a = 2 * Math.PI * (i + 0.5) / 26; bulbs.push(el('i', { style: `left:${50 + 41.54 * Math.cos(a)}%;top:${57.3 - 33.75 * Math.sin(a)}%;animation-delay:${(i % 4) * 90 - 360}ms` })); }
  for (let i = 0; i < 26; i++) { const r = (k) => { const x = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return x - Math.floor(x); }; bits.push(el('i', { style: `left:${r(1) * 100}%;animation-delay:${Math.round(r(2) * -2600)}ms;animation-duration:${2200 + Math.round(r(3) * 1500)}ms`, className: 'c' + (i % 4) })); }
  const node = el('div.sk', { ariaHidden: 'true' }, el('div.sk-wall', ...bulbs), el('div.sk-beam'), name, nook, el('div.sk-pod'), el('div.sk-desk')); N = { node, who, name, bits: el('div.sk-bits', ...bits), sets: {}, faces: {}, key: '' };
  new MutationObserver(look).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-s', 'data-good', 'data-fx', 'data-solo', 'data-stick', 'data-wild', 'hidden'] }); addEventListener('resize', look);
}
/** which face goes with what is on the phone right now. jungle: the sideways controller */
function mood(jungle) {
  if (Date.now() < till) return held; const q = (s) => root.querySelector(s);
  if (jungle) { const st = q('.st'), won = st && st.dataset.good; return !st || !st.classList.contains('off') ? (q('.st-btn.down') ? 'press' : 'idle') : won === 'true' ? 'right' : won === 'false' ? 'out' : 'idle'; } // a big word or some points are no win: "Out" is big as well
  const s = q('.sign'), g = s && s.dataset.good; return g === 'true' ? 'right' : g === 'false' ? 'wrong' : q('.dome.is-down,.bar.is-down,.dome[data-s=picked],.bar[data-s=picked]') ? 'press' : 'idle';
}
/** the pictures of a character, one for each mood, kept once they are there: on the way to the jungle and back nobody disappears for a moment */
function faces(kind) {
  const key = kind + me.who + me.look; if (!N.sets[key]) { N.sets[key] = {}; for (const m of CAST[kind] ? MOODS : ['idle']) N.sets[key][m] = el('img', { src: CAST[kind] ? faceFile(kind, me.who, me.look, m) : `assets/phone/badge${me.look}.webp`, alt: '', decoding: 'sync' }); }
  for (const m of Object.keys(N.sets[key])) N.sets[key][m].className = m === 'idle' ? 'on' : ''; return N.sets[key];
}
let fxWas = '';
function look() {
  if (!N.node.isConnected) { root.prepend(N.node); root.append(N.bits); } // the page was laid out anew
  const w = root.querySelector('.widget'), scene = root.querySelector('.join') ? 'join' : root.dataset.stick === '1' ? 'stick' : w ? w.className.replace(/^.*w-(\w+).*$/, '$1') : 'none'; if (root.dataset.scene !== scene) root.dataset.scene = scene;
  const open = root.querySelector('.ty.open') ? '1' : ''; if ((root.dataset.open || '') !== open) root.dataset.open = open; // the keyboard is up
  if (!me || scene === 'join') return; const jungle = root.dataset.stick === '1', kind = jungle || root.dataset.wild === '1' ? 'tribe' : 'people', key = kind + me.who + me.look;
  if (N.key !== key) { N.key = key; N.faces = faces(kind); N.who.replaceChildren(...Object.values(N.faces)); const other = kind === 'people' ? 'tribe' : 'people'; clearTimeout(N.soon); N.soon = setTimeout(() => faces(other), 1200); N.mood = ''; root.dataset.slot = CAST[kind] ? 'cast' : 'sign'; } // all six are there from the start, so a change of face is only opacity
  const fx = root.dataset.fx || ''; if (fx !== fxWas) { fxWas = fx; if (FX[fx]) { held = FX[fx]; till = Date.now() + 1500; clearTimeout(timer); timer = setTimeout(look, 1520); } }
  const m = mood(jungle); if (N.mood !== m) { N.mood = m; root.dataset.mood = m; if (CAST[kind]) for (const k of MOODS) N.faces[k].className = k === m ? 'on' : ''; if (N.who.animate && m !== 'idle') N.who.animate([{ transform: 'translateY(9px) scale(.985)' }, { transform: 'translateY(-5px) scale(1.012)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
  const bars = root.querySelector('.set:not(.solo) .bars'), H = root.clientHeight; if (bars && !jungle) { let d = H; for (let n = bars; n && n !== root; n = n.offsetParent) d -= n.offsetTop; if (d !== N.desk) { N.desk = d; root.style.setProperty('--desk', d + 'px'); } }
  const g = root.querySelector('.sign strong'), big = scene === 'end' && g && !jungle ? g.textContent : me.name; if (N.big !== big + root.clientWidth) { N.big = big + root.clientWidth; N.name.textContent = big; N.name.style.fontSize = '100px'; const fit = () => { N.name.style.fontSize = '100px'; const w = N.name.scrollWidth; N.name.style.fontSize = Math.min(skin === 'a' ? 62 : root.dataset.slot === 'sign' ? 172 : 118, 100 * root.clientWidth * (skin === 'a' ? 0.56 : 0.9) / Math.max(1, w)) + 'px'; }; fit(); if (document.fonts && document.fonts.load) document.fonts.load('900 100px Gabarito').then(fit, () => 0); }
}
/** once at the start, and with every new view of somebody who has joined */
export function dress(who) {
  if (!skin) return; if (!N) { root.dataset.skin = skin; if (document.fonts) document.fonts.load('900 40px Gabarito'); build(); look(); }
  if (!who) return; me = who; root.dataset.look = me.look;
  const b = root.querySelector('.top b'); if (b && !b.querySelector('.chip')) b.prepend(CAST.people ? el('i.chip', el('img', { src: faceFile(root.dataset.stick === '1' || root.dataset.wild === '1' ? 'tribe' : 'people', me.who, me.look), alt: '' })) : el('i.chip', { html: sign(me.look) })); look();
}
