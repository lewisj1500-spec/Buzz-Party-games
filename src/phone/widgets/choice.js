import { el } from '../../shared/util.js';
import { ANSWERS } from '../../shared/brand.js';
// 2-4 answers. {options:[text], shapes?:false, off?:[indexes greyed out], note?, result?: {right:i}}; sends 'a' index
export function mount(box, p, api) {
  let mine = null, bs = [];
  const draw = (p) => {
    bs = p.options.map((t, i) => el('button.ans.a' + i, { onpointerdown: (e) => { e.preventDefault(); if (mine !== null || (p.off || []).includes(i) || p.locked) return; mine = i; api.buzz('tap'); api.blip('tap'); api.send('a', i); paint(p); } }, el('i.shape.' + ANSWERS[i]), el('span', t)));
    box.replaceChildren(p.note ? el('p.note', p.note) : '', el('div.answers', { 'data-n': p.options.length }, bs)); paint(p);
  };
  const paint = (p) => bs.forEach((b, i) => { b.dataset.s = mine === null ? ((p.off || []).includes(i) ? 'off' : '') : i === mine ? 'mine' : 'dim'; });
  draw(p); return { update: (q) => draw(q) };
}
