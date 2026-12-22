import { handset, lampTest } from '../handset.js';
// Eyes on the TV, and results: the same handset with its lamps off, and one line on the sign.
// p: {text, big?, good?: true|false, pts?, right?: index of the bar to light, bars?: [text x4]}
let tested = false;
export function mount(box, p, api) {
  const draw = handset(box);
  const paint = (p) => draw({
    look: api.me.look, sign: { text: p.text === undefined ? 'Eyes on the TV' : p.text, big: p.big, good: p.good, pts: p.pts },
    bars: [0, 1, 2, 3].map((i) => (i === p.right ? { s: 'right', text: p.bars ? p.bars[i] : '' } : { s: 'dark' })),
  });
  paint(p); if (!tested) { tested = true; lampTest(); }
  return { update: paint };
}
