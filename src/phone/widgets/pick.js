import { el } from '../../shared/util.js';
import { questionCard } from '../handset.js';
// A choice of up to six, lettered like the panels on the TV. p: { q: the line above, note?, opts: [{ text, off? }], picked?: index }. Sends 'a' with the index, once.
export function mount(box, p, api) {
  let props = p, mine = null; const card = questionCard(), note = el('div.ty-row'), list = el('div.pk-list'), root = el('div.ty.pk', card.node, note, list); box.append(root);
  const press = (i) => { if (mine !== null || props.picked !== undefined || props.opts[i].off || api.view.paused) return; mine = i; api.buzz('tap'); api.blip('tap'); api.send('a', i); paint(); };
  const paint = () => { const got = props.picked !== undefined ? props.picked : mine; card.set({ text: props.q, t: api.view.t || null, paused: api.view.paused }); note.textContent = got !== null ? 'Locked in' : props.note || '';
    list.replaceChildren(...props.opts.map((o, i) => { const b = el('button.pk', { type: 'button', disabled: !!o.off }, el('i', 'ABCDEF'[i]), el('span', { className: o.text.length > 24 ? 'long' : '' }, o.text), o.off ? el('em', 'Yours') : null); b.dataset.s = o.off ? 'off' : got === i ? 'on' : got !== null ? 'dim' : ''; b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(i); }); b.addEventListener('click', (e) => { if (!e.detail) press(i); }); return b; })); };
  paint(); return { update: (q) => { props = q; paint(); } };
}
