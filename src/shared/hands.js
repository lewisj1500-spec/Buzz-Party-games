// A small drawn phone that shows what the hands do in a game, on the sign on the TV and on everybody's own phone. The pictures are the ones the real phone is made of (assets/phone); css/ready.css sizes it in em.
// kinds: 'buzz' the big button · 'bars' the four colours · 'order' the four colours one after the other · 'buzzbars' the button, then a colour · 'barsbuzz' a colour, then the button · 'type' · 'stick' sideways, the stick (and the button, with a verb)
// Nobody's button on the TV (brass): it must not look as if the show were for one player. look = 0 to 4: that player's, on their own phone.
import { el } from './util.js';
import { ANSWERS } from './brand.js';

const WORD = 'a trumpet'; // what is typed: nobody's answer to anything
export const sideways = (h) => h.k === 'stick';

/** h: { k, label (on the button), hold } → { node, word(text) under the phone, or on the button if that is all there is, move(x, y), press(ms), down(ms), loop(wait) until wait throws } */
export function hands(h, { look = -1 } = {}) {
  const art = (kind, s) => el('i.' + s, { style: { backgroundImage: `url(${look < 0 ? `assets/tv/any-${kind}-${s}.webp` : `assets/phone/a-${kind}${look}-${s}.webp`})` } });
  const wide = sideways(h), label = el('b', { className: (h.label || '').length > 11 ? 'long two' : (h.label || '').length > 7 ? 'long' : '' }, h.label || ''), cap = el('div.h-cap', art(wide ? 'rock' : 'cap', 'up'), art(wide ? 'rock' : 'cap', 'down'), label), finger = el('i.h-finger'), sub = el('div.h-word');
  const bars = ANSWERS.map((s, i) => el('div', { className: 'h-bar h' + i }, el('i.shape.' + s))), knob = el('i.h-knob'), field = el('b'), send = el('div.h-send', 'Send'), keys = el('div.h-keys', [10, 9, 7].map((n) => el('p', Array.from({ length: n }, () => el('i')))));
  const parts = wide ? [el('i.h-bowl'), knob, h.label ? cap : null] : h.k === 'type' ? [el('div.h-field', field), send, keys] : [h.k === 'bars' || h.k === 'order' ? null : cap, h.k === 'buzz' ? null : bars];
  const ph = el('div.h-ph', parts), node = el('div', { className: `hands k-${h.k}${wide ? ' wide' : ''}${look < 0 ? '' : ' mine'}`, style: look < 0 ? {} : { '--c': 'var(--me)', '--k': 'var(--me-ink)' } }, ph, wide ? [el('i.h-thumb.l'), h.label ? el('i.h-thumb.r') : null] : finger, sub); let n = 0;
  const at = (where) => { node.dataset.at = where; }, on = (x, v) => x.classList.toggle('on', v), free = () => { bars.forEach((b) => on(b, false)); node.classList.remove('down', 'lit'); };
  const T = {
    node, word(t) { if (h.k === 'buzz') label.textContent = t || h.label || ''; /* what the real button says at that moment, and never two different words */ else sub.textContent = t || ''; }, down(ms = 170) { return T.press(ms); },
    move(x, y) { node.style.setProperty('--x', x); node.style.setProperty('--y', y); },
    async press(ms = 200, wait = later) { const k = ++n; node.classList.add('down'); try { await wait(ms); } finally { if (k === n) node.classList.remove('down'); } },
    /** by itself, over and over, until wait throws */
    async loop(wait) {
      const tap = async (i, keep) => { at('b' + i); await wait(420); on(bars[i], true); node.classList.add('tap'); await wait(170); node.classList.remove('tap'); if (!keep) { await wait(760); on(bars[i], false); } }, hit = async () => { at('cap'); await wait(460); await T.press(h.hold ? 1300 : 190, wait); };
      for (let i = 0; ; i++) {
        free();
        if (wide) { for (const [x, y] of [[1, 0], [0.6, 0.8], [-0.8, 0.6], [-1, 0], [-0.4, -0.9]]) { T.move(x, y); await wait(360); } T.move(0, 0); await wait(200); if (h.label) { await T.press(220, wait); await wait(500); } }
        else if (h.k === 'type') { field.textContent = ''; at('field'); await wait(500); node.classList.add('tap'); await wait(150); node.classList.remove('tap'); at('keys'); for (let k = 1; k <= WORD.length; k++) { field.textContent = WORD.slice(0, k); keys.dataset.n = k % 5; await wait(110); } at('send'); await wait(420); node.classList.add('tap', 'lit'); await wait(180); node.classList.remove('tap'); await wait(1100); node.classList.remove('lit'); }
        else if (h.k === 'order') { for (const b of [2, 0, 3, 1]) await tap(b, true); at('off'); await wait(1100); }
        else if (h.k === 'bars') { await tap([1, 2, 0, 3][i % 4]); await wait(260); }
        else if (h.k === 'buzzbars') { await hit(); node.classList.add('lit'); await wait(260); await tap([2, 0, 3, 1][i % 4]); at('off'); await wait(500); }
        else if (h.k === 'barsbuzz') { await tap([2, 0, 3, 1][i % 4], true); await wait(300); await hit(); await wait(700); }
        else { await hit(); at('cap'); await wait(h.hold ? 700 : 900); }
      }
    },
  };
  at(wide ? 'thumbs' : 'off'); if (h.k === 'buzzbars') node.classList.add('later'); return T;
}
const later = (ms) => new Promise((r) => setTimeout(r, ms));
/** the largest size (px, whole) at which what is in the box stays in the box */
export function shrink(box, max, min, set = (px) => { box.style.fontSize = px + 'px'; }) { let s = max; const over = () => box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1; for (set(s); s > min && over();) set(--s); return s; }
