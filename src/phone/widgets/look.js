import { el } from '../../shared/util.js';
// Heads up: look at the TV. {text, big?, good?: true|false, pts?}
export function mount(box, p, api) {
  const draw = (p) => box.replaceChildren(el('div.look', { 'data-good': p.good === undefined ? '' : String(p.good) }, p.big && el('strong', p.big), el('p', p.text || 'Eyes on the TV'), p.pts ? el('span.pts', (p.pts > 0 ? '+' : '') + p.pts) : null));
  draw(p); return { update: draw };
}
