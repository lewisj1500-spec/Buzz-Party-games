// One pot, everybody secretly adds chillies. Your own are your points, unless together you go over the limit.
import { Mini, rnd } from './_mini.js';
import { stew } from '../../scene/games/soup.js';
import { names } from '../../scene/games/_craft.js';

const ROUNDS = 3, CHOOSE = 6000;
export default {
  id: 'soup', name: 'Expedition Stew', kind: 'mini', tag: 'nerve', min: 2, secs: 50, how: ['Add chillies in secret. Each one is a point.', 'Too many between you ruins the stew!'],
  practice: { bars: [{ text: 'No chillies' }, { text: '1 chilli' }, { text: '2 chillies' }, { text: '3 chillies' }] },
  async play(ctx) {
    const m = new Mini(ctx), set = stew(ctx, m); let ruined = false;
    try {
      for (let r = 0; r < ROUNDS && m.live.length; r++) {
        const N = m.live.length, limit = Math.max(1, Math.round(1.5 * N) - (r === 2 ? 1 : 0)), put = new Map();
        set.fresh(limit); m.ui.clear(); m.ui.head(r === 2 ? 'Last pot. Limit down by one!' : r ? 'Another pot!' : `The pot can take ${limit}`, 'Argue it out: how many each?'); ctx.look('Agree a plan. Can you trust them?'); ctx.sfx('bubble'); await ctx.wait(r ? 2600 : 3600);
        m.ui.head('How many chillies?', `Limit ${limit}. Nobody sees what you add`);
        const w = ruined ? [2, 4, 1, 0] : [1, 3, 3, 1];
        const got = await ctx.ask({ w: 'pad', to: m.live, ms: CHOOSE, p: { note: 'Keep it secret', bars: ['No chillies', '1 chilli', '2 chillies', '3 chillies'].map((text) => ({ text })) }, ok: (p, d) => d >= 0 && d < 4,
          onAnswer: (p) => { m.ui.state(p, 'on'); m.ui.text(p, 'In!'); ctx.sfx('swoosh', { pitch: rnd(0.9, 1.2) }); set.toss(p); },
          bot: () => { let x = Math.random() * w.reduce((a, b) => a + b), d = 0; while (d < 3 && (x -= w[d]) > 0) d++; return { after: rnd(700, 4200), d }; } });
        const cooks = m.ps.filter((p) => !p.gone && (got.has(p) || m.here(p))); for (const p of cooks) { if (got.has(p)) put.set(p, got.get(p).d); else { put.set(p, 1); set.toss(p); } }
        ctx.look('Let’s have a taste…'); m.ui.clear(); m.ui.head('Tasting time…', ''); set.taste(); await ctx.wait(1100);
        const total = [...put.values()].reduce((a, b) => a + b, 0), gap = Math.min(420, 4200 / Math.max(1, total)), slow = Math.min(3, total);
        for (let i = 1; i <= total; i++) { set.chilli(i, limit); ctx.sfx('pop', { pitch: 0.8 + Math.min(1, i / limit) * 0.7 }); if (i > limit) ctx.sfx('sizzle', { vol: 0.5 }); await ctx.wait(i > total - slow || i >= limit ? Math.max(gap, 300) : gap); }
        await ctx.wait(700); const over = total > limit, tell = (p) => { const d = put.get(p); m.ui.text(p, d ? `Added ${d}` : 'None'); }; ruined = over;
        if (!over) { set.yum(); ctx.sfx('gong'); ctx.sfx('cheer', { delay: 0.3 }); m.ui.head('Delicious!', total === limit ? 'Exactly on the limit!' : `${limit - total} to spare`); for (const p of cooks) { const d = put.get(p); m.add(p, d); m.ui.text(p, d ? `+${d}` : 'None'); m.ui.state(p, d ? 'good' : ''); ctx.fx(p, d ? 'good' : 'tick'); ctx.view('look', { good: d > 0 || undefined, text: d ? `+${d}` : 'You played it safe' }, p); } await ctx.wait(2600); }
        else {
          const top = Math.max(...put.values()), hot = cooks.filter((p) => put.get(p) === top); set.boom(cooks); ctx.sfx('crash'); m.ui.head('RUINED!', `${total - limit} too many. Who was it?`); await ctx.wait(1700);
          cooks.forEach(tell); set.blame(hot, cooks); ctx.sfx('gong'); ctx.sfx('sizzle', { delay: 0.5 }); m.ui.head(hot.length === cooks.length ? 'You’re all to blame!' : `It was ${names(hot, 'hot heads')}!`, `Hottest ${hot.length > 1 ? 'cooks' : 'cook'}, minus 3`);
          for (const p of cooks) { const bad = hot.includes(p); if (bad) m.add(p, -3); else m.add(p, put.get(p) === 0 ? 3 : 1); m.ui.state(p, bad ? 'hot' : put.get(p) === 0 ? 'good' : ''); ctx.fx(p, bad ? 'bad' : 'good'); ctx.view('look', { good: !bad, text: bad ? 'Too hot! Minus 3' : put.get(p) === 0 ? 'Innocent! +3' : '+1 for the shock' }, p); } await ctx.wait(3200);
        }
      }
      set.rest(); m.ui.clear(); await m.finish('Pots down!', '');
    } finally { set.done(); }
  },
};
