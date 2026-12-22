// Four rope bridges, four piles of fruit. Run to one, change your mind, run again. When the clock stops, the fullest one snaps.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { bridges } from '../../scene/games/bridge.js';
import { caption } from '../../scene/games/_craft.js';

const TIMES = [4200, 3700, 3300, 3000, 2600, 2300, 2000, 1800], STAGE = { 0: [1, 'Run to a bridge!'], 3: [2, 'Faster!'], 6: [3, 'Double fruit!'] }, NAMES = ['Star', 'Bolt', 'Moon', 'Heart'];
export default {
  id: 'bridge', name: 'Wobbly Bridges', kind: 'mini', tag: 'mind', min: 2, secs: 50, how: ['Run to a bridge. The fullest one snaps!'],
  practice: { bars: NAMES.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), set = bridges(ctx, m), on = new Map(); let worth = [], x = 1, beat = -1, until = 0, open = false, h = null, t0 = 0;
    const load = (skip) => [0, 1, 2, 3].map((i) => m.ps.filter((p) => p !== skip && !p.gone && on.get(p) === i).length), goes = (l) => { const most = Math.max(...l); let bad = -1; if (most) l.forEach((n, i) => { if (n === most && (bad < 0 || worth[i] > worth[bad])) bad = i; }); return bad; };
    const pad = (p) => ({ multi: true, bars: worth.map((v) => ({ text: v * x > 1 ? `${v * x} fruits` : '1 fruit' })), picked: on.has(p) ? [on.get(p)] : [], note: on.has(p) ? 'Stay, or run?' : 'Pick a bridge!' });
    try {
      for (let r = 0; r < TIMES.length && m.live.length; r++) {
        let next; do next = shuffle([1, 2, 3, 4]); while (next.join() === worth.join()); worth = next; const st = STAGE[r];
        if (st) { x = st[0] === 3 ? 2 : 1; set.stage(st[0]); stageBanner(ctx, st[0], st[1], { ms: 1200 }).catch(() => {}); if (!r) await ctx.wait(900); }
        m.ui.clear(); caption(m, r < 2 ? 'The fullest one snaps!' : ''); set.ready(worth, x);
        if (!h) { t0 = ctx.t(); h = ctx.open({ w: 'pad', to: m.ps, p: pad,
          input: (p, k, d, at) => { if (k !== 'press' || !open || !(d >= 0 && d < 4) || at > until || on.get(p) === d) return; on.set(p, d); set.run(p, d); h.set(p, pad(p)); ctx.sfx('step', { player: p.look }); },
          bot: async (p, emit, wait) => { const s = p.skill; let done = -1; for (;;) { while (beat === done || !open) await wait(40); done = beat; const T = until + t0 - ctx.t(); await wait(rnd(0.12, 0.4) * T);
            const best = (sharp) => { const l = load(p); let v = -9, b = 0; for (let i = 0; i < 4; i++) { const q = l.slice(); q[i]++; const sc = worth[i] * (goes(q) === i ? 0.1 : 1) + rnd(0, sharp ? 0.6 : 3.5); if (sc > v) { v = sc; b = i; } } return b; };
            emit('press', best(Math.random() < s)); await wait(Math.max(0, until + t0 - ctx.t() - rnd(180, 700))); if (Math.random() < 0.15 + 0.7 * s) emit('press', best(Math.random() < s)); } } }); }
        else for (const p of m.ps) h.set(p, pad(p));
        const ms = TIMES[r]; until = ctx.t() - t0 + ms; beat = r; open = true; const bar = ctx.tv.timer(ms / ctx.k, ctx.clock), creak = Math.min(1100, ms * 0.35);
        try { await ctx.wait(ms - creak); set.creak(load()); ctx.sfx('drumroll', { vol: 0.6 }); await ctx.wait(creak + 160); } finally { bar.stop(); } open = false;
        // the fullest one goes
        const l = load(), bad = goes(l), out = bad < 0 ? [] : m.ps.filter((p) => on.get(p) === bad && !p.gone), safe = m.ps.filter((p) => on.has(p) && !p.gone && !out.includes(p));
        if (bad < 0) { caption(m, 'Pick a bridge!'); await ctx.wait(900); continue; }
        set.snap(bad, out, safe, on, worth); ctx.sfx('crash'); ctx.sfx('slide', { delay: 0.2 }); caption(m, '');
        for (const p of out) { on.delete(p); m.ui.state(p, 'out'); m.ui.text(p, 'Splash!'); ctx.fx(p, 'bad'); }
        await ctx.wait(700); ctx.sfx('splat'); for (const p of safe) { const v = worth[on.get(p)] * x; m.add(p, v); m.ui.state(p, 'good'); m.ui.text(p, `+${v}`); ctx.fx(p, 'good'); } if (safe.length) ctx.sfx('right');
        await ctx.wait(750); ctx.sfx('honk', { pitch: 0.6 }); await ctx.wait(950);
      }
      h && h.close(); set.home(); m.ui.clear(); caption(m, 'Bridge closed!'); await m.finish('Bridge closed!', '');
    } finally { if (h) h.close(); set.done(); }
  },
};
