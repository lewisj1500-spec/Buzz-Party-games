import { ordinal } from '../../shared/util.js';
import { handset } from '../handset.js';
// Final placing. The lead player's dome starts another show.
export function mount(box, p, api) {
  const draw = handset(box);
  const paint = (p) => {
    const vip = api.view.vip, press = (id) => { if (!vip || id !== 'dome') return false; api.buzz('tap'); api.blip('tap'); api.cmd('again'); return true; };
    draw({ look: api.me.look, press, sign: { big: ordinal(p.rank), good: p.rank === 1 ? true : undefined, text: p.rank === 1 ? 'Champion of the pier!' : vip ? 'Fancy another go?' : 'Well played!' }, dome: vip ? { s: 'lit', label: 'Play again' } : { s: 'dark' } });
  };
  paint(p); return { update: paint };
}
