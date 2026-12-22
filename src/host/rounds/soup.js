// One pot. Every press is a chilli and a point. Whoever throws the one too many loses the lot.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { stew } from '../../scene/games/soup.js';
import { caption } from '../../scene/games/_craft.js';

const POTS = [{ s: 1, ms: 8000, say: 'Chillies in!' }, { s: 2, ms: 7200, say: 'Hotter!' }, { s: 2, ms: 6700 }, { s: 3, ms: 6300, say: 'Golden chillies!' }, { s: 3, ms: 6000 }], PANIC = { 1: 0.72, 2: 0.8, 3: 0.88 }, COOL = 550, FLIGHT = 420, DARK = [null, null, null, null];
export default {
  id: 'soup', name: 'Expedition Stew', kind: 'mini', tag: 'nerve', min: 2, secs: 48, how: ['Each press adds a chilli. Don’t blow it up!'],
  practice: { dome: { label: 'Chilli!' }, bars: DARK },
  async play(ctx) {
    const m = new Mini(ctx), set = stew(ctx, m);
    try {
      for (let r = 0; r < POTS.length && m.live.length; r++) {
        const { s, ms, say } = POTS[r], x = s === 3 ? 2 : 1, N = m.live.length, limit = Math.round(N * rnd(3.5, 7)), mine = new Map(m.ps.map((p) => [p, 0])), last = new Map(); let count = 0, over = null, open = true, finish; const blown = new Promise((q) => (finish = q));
        set.fresh(r, x); m.ui.clear(); caption(m, r ? '' : 'Watch the pot’s face!'); if (say) stageBanner(ctx, s, say, { ms: 1200 }).catch(() => {}); ctx.sfx('bubble'); await ctx.wait(r ? 500 : 1000);
        const full = () => count / limit, t0 = ctx.t(), h = ctx.open({ w: 'pad', to: m.ps, p: { multi: true, dome: { label: 'Chilli!' }, bars: DARK, note: 'Watch the pot’s face' },
          input: (p, k, d, at) => {
            if (!open || k !== 'press' || d !== 'dome' || at > ms || at - (last.has(p) ? last.get(p) : -9e9) < COOL) return; last.set(p, at); count++; const n = count, boom = count > limit; if (boom) { open = false; over = p; }
            set.toss(p, FLIGHT); ctx.sfx('swoosh', { pitch: rnd(0.9, 1.2), vol: 0.4 }); ctx.clock.after(FLIGHT / ctx.k, () => { if (ctx.signal.aborted) return; if (boom) { finish(); return; } mine.set(p, mine.get(p) + x); m.add(p, x); set.heat(n / limit, full() >= PANIC[s] ? 2 : n / limit > 0.45 ? 1 : 0); ctx.sfx('pop', { player: p.look, pitch: 0.8 + 0.8 * (n / limit) }); });
          },
          bot: async (p, emit, wait) => { const k = p.skill; await wait(rnd(150, 600)); for (;;) { const f = full(), scared = f >= PANIC[s], lead = Math.max(...m.ps.map((q) => m.get(q))) - m.get(p); let go = true; if (scared) go = Math.random() < (0.52 - 0.45 * k) + (lead > 8 ? 0.1 : 0); else if (f > 0.5) go = Math.random() < 0.9; if (go) emit('press', 'dome'); await wait(COOL + rnd(20, 520 - 440 * k)); } } });
        const bar = ctx.tv.timer(ms / ctx.k, ctx.clock); try { await Promise.race([blown, ctx.wait(ms + 250)]); ctx.check(); if (over) await blown; else { open = false; await ctx.wait(FLIGHT); } } finally { open = false; bar.stop(); h.close(); }
        m.ui.clear();
        if (over) {
          const lost = mine.get(over); m.add(over, -lost); set.boom(over); ctx.sfx('crash'); ctx.sfx('sizzle', { delay: 0.6 }); caption(m, ''); m.ui.state(over, 'hot'); m.ui.text(over, lost ? `-${lost}` : 'Ouch!'); ctx.fx(over, 'bad'); ctx.view('look', { good: false, text: 'Hot bottom!' }, over);
          for (const p of m.ps) if (p !== over && !p.gone) { m.ui.state(p, 'good'); ctx.fx(p, 'good'); } await ctx.wait(2800);
        } else { set.yum(); ctx.sfx('gong'); ctx.sfx('cheer', { delay: 0.3 }); caption(m, ''); for (const p of m.ps) if (mine.get(p)) { m.ui.state(p, 'good'); m.ui.text(p, `+${mine.get(p)}`); } await ctx.wait(1900); }
      }
      set.rest(); m.ui.clear(); caption(m, 'Pots down!'); await m.finish('Pots down!', '');
    } finally { set.done(); }
  },
};
