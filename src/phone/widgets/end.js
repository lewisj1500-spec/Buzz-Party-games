import { el, ordinal } from '../../shared/util.js';
export function mount(box, p, api) {
  box.append(el('div.waiting', el('h2', `You came ${ordinal(p.rank)}`), api.view.vip ? el('button.big', { type: 'button', onclick: () => api.cmd('again') }, 'Play again') : el('p', 'Fancy another go?')));
}
