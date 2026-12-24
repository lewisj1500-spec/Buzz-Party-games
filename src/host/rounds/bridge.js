// Rope bridges over a hippo. Run to one, change your mind, run again. The fullest one snaps. Even numbers? The cracked one goes. One ducking is a warning (a lily pad on your head), two and you are out.
import { Knockout, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { bridges } from '../../scene/games/bridge.js';
import { caption } from '../../scene/games/_craft.js';

const NAMES = ['Star', 'Bolt', 'Moon', 'Heart'], LIMIT = 66000;
export default {
  id: 'bridge', name: 'Wobbly Bridges', kind: 'mini', tag: 'mind', min: 2, secs: 45, how: ['The fullest bridge snaps! Two falls and you are out!'],
  practice: { bars: NAMES.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Knockout(ctx, 2), set = bridges(ctx, m), on = new Map(), T = () => ctx.t() - t0; let up = [0, 1, 2, 3], weak = -1, turn = 0, until = 0, open = false, h = null, t0 = 0, duel = 0;
    const load = (skip) => [0, 1, 2, 3].map((i) => m.alive.filter((p) => p !== skip && on.get(p) === i).length), goes = (l) => { const most = Math.max(...l), top = up.filter((i) => l[i] === most); return top.includes(weak) || !top.length ? weak : top[0]; };
    const pad = (p) => (m.is(p) ? { multi: true, bars: NAMES.map((text, i) => (up.includes(i) ? { text, tag: '' } : null)), picked: on.has(p) ? [on.get(p)] : [], note: on.has(p) ? 'Stay, or run?' : 'Pick a bridge!' } : Knockout.toy);
    const go = (p, i) => { on.set(p, i); set.run(p, i); h.set(p, pad(p)); };
    const input = (p, k, d, at) => { if (k !== 'press') return; if (!m.is(p)) { set.heckle(p); ctx.sfx('splat', { player: p.look, vol: 0.3 }); return; } if (!open || !up.includes(d) || at > until || on.get(p) === d) return; go(p, d); ctx.sfx('step', { player: p.look }); };
    const bot = async (p, emit, wait) => {
      const s = p.skill; let done = 0, ran = 0;
      const best = () => { const l = load(p); let v = -9, b = up[0]; for (const i of up) { const q = l.slice(); q[i]++; const sc = (goes(q) === i ? 0 : 1) + (on.get(p) === i ? 0.05 : 0) + rnd(0, Math.random() < 0.1 + 0.85 * s ? 0.3 : 2.2); if (sc > v) { v = sc; b = i; } } return b; };
      for (;;) {
        await wait(25); if (!open || !m.is(p)) { if (!m.is(p) && Math.random() < 0.012) emit('press', 'dome'); continue; }
        if (done !== turn) { done = turn; ran = 0; if (!on.has(p) || Math.random() < 0.4) { await wait(rnd(150, 700)); if (open) emit('press', best()); } }
        if (weak >= 0 && ran < (s < 0.45 ? 1 : s < 0.75 ? 2 : 4)) { await wait(ran ? rnd(230, 430) : 240 + 420 * (1 - s) + rnd(0, 220)); ran++; if (open) { const b = best(); if (b !== on.get(p)) emit('press', b); } }
      }
    };
    try {
      set.start(); stageBanner(ctx, 1, 'Fullest one snaps!', { ms: 1200 }).catch(() => {}); await ctx.wait(900); t0 = ctx.t(); h = ctx.open({ w: 'pad', to: m.ps, p: pad, input, bot });
      while (!m.over() && T() < LIMIT) {
        // three left: three bridges, two left: two
        const alive = m.alive.length; while (up.length > Math.max(2, Math.min(4, alive))) { const l = load(), i = up.filter((j) => !l[j])[0]; if (i === undefined) break; up = up.filter((j) => j !== i); set.drop(i); ctx.sfx('crash', { vol: 0.4 }); }
        for (const p of m.alive) if (on.has(p) && !up.includes(on.get(p))) on.delete(p);
        if (alive === 2 && !duel) { duel = 1; if (m.ps.length > 2) { caption(m, 'Only two left!'); set.duel(); ctx.sfx('drumroll', { vol: 0.5 }); } } else caption(m, turn < 2 ? 'Fullest one snaps!' : ''); if (duel) duel++;
        turn++; weak = -1; m.ui.clear(); for (const p of m.ps) if (!m.is(p)) m.ui.state(p, 'out'); set.ready(turn);
        const k = duel ? Math.pow(0.9, duel - 2) : Math.pow(0.93, turn - 1), ms = duel ? 1100 * Math.max(0.6, k) + 1000 * k + 200 + (m.ps.length < 3 ? 1900 * k : 0) : Math.max(2300, 4600 * k), lead = duel ? Math.max(330, 1050 * k) : Math.max(700, 1700 * k);
        until = T() + ms; open = true; for (const p of m.ps) h.set(p, pad(p)); const bar = ctx.tv.timer(ms / ctx.k, ctx.clock);
        try {
          await ctx.wait(ms - lead); const l = load(), busy = up.filter((i) => l[i]), from = busy.length ? busy : up; weak = from[Math.floor(Math.random() * from.length)]; set.weak(weak, lead); ctx.sfx('squeak', { pitch: 0.5 }); ctx.sfx('drumroll', { vol: 0.6 }); for (const p of m.alive) if (on.get(p) === weak) ctx.fx(p, 'fuse', { ms: lead, from: 160, to: 60 });
          await ctx.wait(Math.max(0, lead - 300)); for (const p of m.alive) if (!on.has(p)) go(p, weak); await ctx.wait(300 + 160); // dawdlers are blown onto the cracked one
        } finally { bar.stop(); } open = false;
        const bad = goes(load()), out = m.alive.filter((p) => on.get(p) === bad); if (!m.spare(out)) { set.again(); caption(m, 'Again! Faster!'); ctx.sfx('boing'); await ctx.wait(650); continue; }
        const lost = out.filter((p) => m.left.get(p) < 2), wet = out.filter((p) => !lost.includes(p)), keep = Math.max(2, Math.min(4, m.alive.length - lost.length)); set.snap(bad, lost, wet, up.length <= keep); if (up.length > keep) up = up.filter((i) => i !== bad); ctx.sfx('crash'); ctx.sfx('slide', { delay: 0.2 }); caption(m, lost.length > 1 ? `${lost.length} are out!` : lost.length ? `${lost[0].name} is out!` : ''); for (const p of out) on.delete(p); for (const p of wet) { m.lose(p); m.ui.state(p, 'hot'); m.ui.text(p, 'Splash!'); } m.out(lost); for (const p of out) h.set(p, pad(p));
        await ctx.wait(700); ctx.sfx('splat'); ctx.sfx('honk', { pitch: 0.6, delay: 0.5 }); await ctx.wait(950);
      }
      h.close(); m.ui.clear(); for (const p of m.ps) if (!m.is(p)) m.ui.state(p, 'out'); set.home(m.alive); caption(m, 'Last one dry!'); await m.finish(m.alive.length === 1 ? 'Last one dry!' : '');
    } finally { if (h) h.close(); set.done(); }
  },
};
