// Mind the Goose: hold to pull your tea tray back, let go to slide. Stop as near the very long goose as you dare.
import { Mini, rnd, err } from './_mini.js';
import { now as wall, clamp } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/geese.js';

const pad = (note, on) => ({ multi: true, hold: true, note, dome: on ? { label: 'Hold' } : false });
/** ms held → how far down the hill, in % */
const reach = (held) => clamp((held - 300) / 17, 0, 110);
const MAX = 2170, AIM = 4500;

export default {
  id: 'geese', name: 'Mind the Goose', kind: 'mini', min: 2, secs: 36, tag: 'aim',
  how: ['Hold to pull back. Longer hold, longer slide.', 'Stop close to the goose. Don’t touch it!'],
  practice: { dome: { label: 'Hold' }, hold: true },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps));
    let phase = 'look', aim = new Map(), t1 = 0;
    const lock = (p, held) => {
      const a = aim.get(p); if (!a || a.done) return; held = Math.min(MAX, held);
      if (held < 300) { a.from = 0; S.pull(p, false); ui.text(p, 'Hold longer!'); return; } // a tap: try again
      a.done = true; a.pct = reach(held); S.lock(p, clamp((held - 300) / (MAX - 300), 0, 1)); ui.text(p, 'Ready!'); ui.state(p, 'on'); ctx.sfx('tock', { player: p.look, pitch: 0.8 }); h.set(p, pad('Tray set. Watch!', false));
    };
    const h = ctx.open({
      w: 'pad', p: pad('Look for the goose', false),
      input(p, k, d, ms) {
        const a = aim.get(p); if (!a || a.done) return;
        if (k === 'press' && d === 'dome' && phase === 'aim' && ms <= t1 + AIM + 60) { a.from = Math.max(ms, 1); S.pull(p, true); ui.text(p, 'Pulling…'); ctx.sfx('squeak', { player: p.look, pitch: 0.6, vol: 0.3 }); }
        else if (k === 'release' && a.from) lock(p, d && d.held > 0 ? Math.min(d.held, ms - a.from + 400) : ms - a.from);
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0;
    try {
      for (let r = 0; r < 3; r++) {
        let beak = rnd(60, 95); phase = 'look'; aim = new Map(m.ps.map((p) => [p, { from: 0, done: false, pct: 0 }])); ui.clear();
        S.set(beak); ui.head(`Slide ${r + 1} of 3`, ['Here is the goose. It is very long', 'A restless goose this time', 'Remember where it is!'][r]); ctx.sfx('snore'); for (const p of m.ps) h.set(p, pad('Look at the goose', false)); await ctx.wait(r ? 1900 : 2300);
        if (r === 1) { beak = clamp(beak + (Math.random() < 0.5 ? -1 : 1) * rnd(4, 8), 56, 97); S.shuffle(beak); ctx.sfx('quack', { pitch: 0.7 }); ui.head('It shuffled!', ''); await ctx.wait(700); }
        if (r === 2) { S.mist(true); ctx.sfx('swoosh'); ui.head('Mist!', 'Where was it?'); await ctx.wait(700); }
        ui.head('Hold… and let go!', 'Longer hold, longer slide'); phase = 'aim'; t1 = now(); for (const p of m.ps) h.set(p, pad('Hold, then let go', true));
        for (const p of m.live) if (p.bot) { const held = clamp(300 + 17 * (beak - 4 + err(12 * (1 - p.skill) + 2)), 320, MAX), at = rnd(300, 1500); ctx.wait(at).then(() => { h.input(p, 'press', 'dome', 0, wall()); return ctx.wait(held); }).then(() => h.input(p, 'release', { b: 'dome', held: held / ctx.k }, 0, wall()), () => {}); }
        const bar = ctx.tv.timer(AIM / ctx.k, ctx.clock);
        try {
          while (now() < t1 + AIM && m.live.some((p) => !aim.get(p).done)) { await ctx.wait(30); for (const p of m.ps) { const a = aim.get(p); if (a.from && !a.done && (now() - a.from > MAX + (p.bot ? 60 : 260) || (!p.up && !p.bot))) lock(p, now() - a.from); } }
          await ctx.wait(300);
        } finally { bar.stop(); }
        for (const p of m.ps) { const a = aim.get(p); if (a.from && !a.done) lock(p, Math.max(300, t1 + AIM - a.from)); } phase = 'slide';
        for (const p of m.ps) { h.set(p, pad('Watch!', false)); if (aim.get(p).pct <= 0) ui.text(p, m.here(p) ? 'Fell asleep' : ''); }
        const runs = m.ps.map((p) => { const a = aim.get(p), touch = a.pct >= beak; return { p, pct: a.pct, go: a.done && a.pct > 0, touch: a.done && touch, gap: beak - a.pct }; });
        ui.head('Off they go!', ''); if (r === 2) ctx.wait(1300).then(() => S.mist(false), () => {}); ctx.sfx('slide', { down: true }); S.slide(runs); await ctx.wait(1900);
        const good = runs.filter((q) => q.go && !q.touch), near = good.length ? Math.min(...good.map((q) => q.gap)) : Infinity;
        for (const q of runs) {
          if (!q.go) continue; if (q.touch) { ui.text(q.p, 'HONK!'); ui.state(q.p, 'hot'); ctx.fx(q.p, 'bad'); continue; }
          const best = q.gap <= near + 1, pts = Math.max(1, 6 - Math.floor(q.gap / 4)) + (best ? 2 : 0); m.add(q.p, pts); ui.text(q.p, best ? 'Closest! +' + pts : '+' + pts); ui.state(q.p, best ? 'good' : ''); ctx.fx(q.p, best ? 'good' : 'tick'); S.score(q.p, pts, best);
        }
        const honk = runs.some((q) => q.touch); ui.head(honk ? 'HONK!' : good.length ? 'Phew!' : 'Nobody moved', honk ? 'Somebody woke the goose' : ''); ctx.sfx(honk ? 'honk' : 'aww'); if (honk) { S.wake(runs.filter((q) => q.touch).map((q) => q.p)); ctx.wait(500).then(() => ctx.sfx('honk', { pitch: 1.2 }), () => {}); } else S.stretch(); await ctx.wait(2300);
      }
      h.close(); ui.clear(); await m.finish('Goodnight, goose!', '');
    } finally { h.close(); S.done(); }
  },
};
