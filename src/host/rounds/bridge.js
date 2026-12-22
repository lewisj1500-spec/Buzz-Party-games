// Four rope bridges to four piles of fruit. Pick in secret; the most crowded bridge snaps.
import { Mini, rnd } from './_mini.js';
import { shuffle } from '../../shared/util.js';
import { bridges } from '../../scene/games/bridge.js';

const CHOOSE = 5000;
export default {
  id: 'bridge', name: 'Wobbly Bridges', kind: 'mini', tag: 'mind', min: 2, secs: 55, how: ['Pick a bridge. More fruit, more points.', 'The most crowded one snaps!'],
  practice: { bars: [{ text: 'Bridge' }, { text: 'Bridge' }, { text: 'Bridge' }, { text: 'Bridge' }] },
  async play(ctx) {
    const m = new Mini(ctx), set = bridges(ctx, m);
    try {
      let worth = []; const ROUNDS = m.ps.length >= 8 ? 4 : 5;
      for (let r = 0; r < ROUNDS; r++) {
        let next; do next = shuffle([1, 2, 3, 4]); while (next.join() === worth.join()); worth = next;
        const N = m.live.length, crate = r === ROUNDS - 2 ? { on: Math.floor(Math.random() * 4), n: Math.ceil(N / 4) } : null, pick = new Map(); let settled = 0, open = true;
        m.ui.clear(); m.ui.head(crate ? 'Mind the crate!' : r === ROUNDS - 1 ? 'Last crossing!' : 'Pick a bridge', crate ? `It counts as ${crate.n} ${crate.n > 1 ? 'explorers' : 'explorer'}` : 'The fullest one snaps');
        set.ready(worth, crate); ctx.sfx('swoosh'); await ctx.wait(500);
        const pad = (p) => ({ multi: true, bars: worth.map((v) => ({ text: v > 1 ? `${v} fruits` : '1 fruit' })), note: pick.has(p) ? 'You can still switch' : 'Pick a bridge', picked: pick.has(p) ? [pick.get(p)] : [] });
        const h = ctx.open({ w: 'pad', p: pad,
          input: (p, k, d, ms) => { if (!open || k !== 'press' || !(d >= 0 && d < 4) || ms > CHOOSE) return; pick.set(p, d); settled = ctx.t(); h.set(p, pad(p)); m.ui.state(p, 'on'); m.ui.text(p, 'Ready'); ctx.sfx('lock', { player: p.look }); },
          bot: async (p, emit, wait) => { const w = worth.map((v) => 1.5 + v * 0.5); if (crate) w[crate.on] *= 0.4; await wait(rnd(700, 3400)); let x = Math.random() * w.reduce((a, b) => a + b); let i = 0; while (i < 3 && (x -= w[i]) > 0) i++; emit('press', i); if (Math.random() < 0.15) { await wait(600); emit('press', Math.floor(Math.random() * 4)); } } });
        const bar = ctx.tv.timer(CHOOSE / ctx.k, ctx.clock), t0 = ctx.t();
        try { while (ctx.t() - t0 < CHOOSE + 300 && !(m.live.length && m.live.every((p) => pick.has(p)) && ctx.t() - settled > 1000)) await ctx.wait(100); } finally { bar.stop(); }
        open = false; h.close(); ctx.look('Hold on tight!');
        // who is where, and which one goes
        const on = [0, 1, 2, 3].map((i) => m.ps.filter((p) => !p.gone && pick.get(p) === i)), load = on.map((a, i) => a.length + (crate && crate.on === i ? crate.n : 0)), most = Math.max(...load);
        let bad = -1; if (on.some((a) => a.length)) load.forEach((n, i) => { if (n === most && (bad < 0 || worth[i] > worth[bad])) bad = i; });
        m.ui.clear(); m.ui.head(bad < 0 ? 'Nobody dares!' : 'Off they go!', ''); ctx.sfx('whistle'); set.walk(on); for (let i = 0; i < 6; i++) ctx.sfx('step', { delay: i * 0.24, pitch: 1 + (i % 2) * 0.15 });
        await ctx.wait(1500); if (bad >= 0) { m.ui.head('Which one…?', ''); set.creak(load); ctx.sfx('drumroll'); await ctx.wait(1250); }
        if (bad >= 0) {
          const out = on[bad], safe = on.flatMap((a, i) => (i === bad ? [] : a)); set.snap(bad, on, worth); ctx.sfx('crash'); ctx.sfx(out.length ? 'slide' : 'aww', { delay: 0.15 });
          m.ui.head('SNAP!', out.length === 0 ? 'Only the crate fell. Phew!' : out.length === 1 ? `${out[0].name} takes a dip` : out.length === m.ps.length ? 'Everybody had the same clever idea' : `${out.length} explorers take a dip`);
          for (const p of out) { m.ui.state(p, 'out'); m.ui.text(p, 'Splash!'); ctx.fx(p, 'bad'); } ctx.look('Splash!', out);
          await ctx.wait(900); if (out.length) ctx.sfx('splat');
          on.forEach((a, i) => { if (i !== bad) for (const p of a) { m.add(p, worth[i]); m.ui.state(p, 'good'); m.ui.text(p, `+${worth[i]}`); ctx.fx(p, 'good'); ctx.view('look', { good: true, text: worth[i] > 1 ? `${worth[i]} fruits!` : '1 fruit!' }, p); } }); if (safe.length) ctx.sfx('right');
          await ctx.wait(900); if (out.length) ctx.sfx('honk', { pitch: 0.6 }); await ctx.wait(1150);
        }
        if (!m.live.length) break;
      }
      set.home(); m.ui.clear(); await m.finish('Bridge closed!', '');
    } finally { set.done(); }
  },
};
