import { handset, lampTest } from '../handset.js';
// Eyes on the TV, and results: the same handset with its lamps off, and one line on the sign.
// p: {text, big?, good?: true|false, pts?, right?: index of the bar to light, mine?: the one they chose (lit with a cross if it was wrong), bars?: [text x4], skip?: the lead phone may skip this, 'all': every phone may}
let tested = false;
export function mount(box, p, api) {
  const draw = handset(box);
  // nothing to answer: every control is a toy that makes your own character on the TV do something
  let skip = false; const press = (id) => { if (skip) { skip = false; api.buzz('tap'); api.cmd('skip', 'soft'); return true; } api.buzz('tick'); api.cmd('react', id); return true; };
  const paint = (p) => { skip = !!p.skip && (api.view.vip || p.skip === 'all'); return draw({ press, dome: skip ? { s: 'lit', label: 'Skip' } : { s: 'toy' },
    look: api.me.look, q: api.view.q, sign: { text: skip ? 'Tap to skip' : p.text === undefined ? 'Eyes on the TV' : p.text, big: p.big, good: p.good, pts: p.pts },
    bars: [0, 1, 2, 3].map((i) => (i === p.right || (i === p.mine && p.right !== undefined) ? { s: i === p.right ? 'right' : 'wrong', text: p.bars ? p.bars[i] : '' } : p.bars && p.bars[i] !== undefined ? { s: 'told', text: p.bars[i] } : { s: 'toy' })),
  }); };
  paint(p); if (!tested) { tested = true; lampTest(); }
  return { update: paint };
}
