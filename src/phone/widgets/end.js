import { ordinal } from '../../shared/util.js';
import { handset } from '../handset.js';
// Final placing. The lead player's dome starts another show.
export function mount(box, p, api) {
  const draw = handset(box), root = document.getElementById('phone');
  const paint = (p) => {
    const vip = api.view.vip; root.dataset.podium = vip ? 1 : ''; /* whoever may start another show has the podium with the buzzer, the others stand where they always stand */ const press = (id) => { if (!vip || id !== 'dome') return false; api.buzz('tap'); api.blip('tap'); api.cmd('again'); return true; };
    draw({ look: api.me.look, press, sign: { big: ordinal(p.rank), good: p.rank === 1 ? true : undefined, text: p.rank === 1 ? 'You won the show' : 'Well played' }, dome: vip ? { s: 'lit', label: 'Play again' } : { s: 'dark' } });
  };
  paint(p); return { update: paint, destroy() { root.dataset.podium = ''; } };
}
