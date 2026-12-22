// Abandon Raft: push your luck on a leaking inflatable swan. Fruit piles up on your head until you jump, or until she sinks.
import { Mini, rnd, err } from './_mini.js';
import { scene, heap } from '../../scene/games/swan.js';
import { labels } from '../../scene/games/_a.js';

const VOYAGES = 3, TICK = 700;
export default {
  id: 'swan', name: 'Abandon Raft', kind: 'mini', min: 2, secs: 38, tag: 'nerve',
  how: ['Stay aboard to collect fruit.', 'Jump before the swan sinks!'], practice: { dome: { label: 'Jump!' } },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps), L = labels(ctx, m.ui.node, m.ps);
    let sailing = false, sunkAt = Infinity, water = 0, aboard = [], bags = new Map(), t0 = ctx.t();
    const now = () => ctx.t() - t0, sum = (p, ms) => (bags.get(p) || []).reduce((s, x) => s + (x[0] <= ms ? x[1] : 0), 0);
    const bank = (p, ms) => {
      if (!aboard.includes(p)) return; aboard = aboard.filter((x) => x !== p); const n = sum(p, ms); m.add(p, n); S.loot(p, n); S.jump(p); L.set(p, n ? '+' + n : '0', 'good');
      ctx.sfx('splat', { player: p.look }); m.ui.state(p, 'good'); ctx.fx(p, 'good'); h.set(p, { dome: false, multi: true, note: n ? `Safe! ${n} fruit banked` : 'Safe, but empty-handed', big: true });
    };
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true, note: 'All aboard!' },
      input: (p, k, d, ms) => { if (k === 'press' && d === 'dome' && sailing && ms < sunkAt) bank(p, ms); },
      bot: async (p, emit, wait) => { for (;;) { while (!sailing || !aboard.includes(p)) await wait(200); const nerve = 0.62 + 0.25 * p.skill + err(0.12); while (sailing && aboard.includes(p)) { if (water >= nerve) { await wait(rnd(150, 500)); emit('press', 'dome'); break; } await wait(120); } await wait(300); } },
    });
    try {
      for (let v = 0; v < VOYAGES && m.live.length; v++) {
        aboard = m.live; water = 0; sunkAt = Infinity; bags = new Map(aboard.map((p) => [p, []])); S.board(aboard); m.ps.forEach((p) => L.lift(p, 0)); L.clear(); m.ui.clear();
        m.ui.head(['All aboard!', 'She’s patched up!', 'Last voyage!'][v], `Voyage ${v + 1} of ${VOYAGES}`); ctx.sfx('honk', { pitch: 1.2 });
        for (const p of m.ps) h.set(p, { dome: aboard.includes(p) ? { label: 'Jump!' } : false, multi: true, note: 'Fruit piles up. Jump before she sinks!' });
        await ctx.wait(1500); sailing = true; let warned = false; m.ui.head('Stay… or jump?', 'Fewer riders, more fruit each');
        while (aboard.length) {
          await ctx.wait(TICK); for (const p of aboard.slice()) if (!m.here(p)) bank(p, now()); if (!aboard.length) break;
          const gulp = Math.random() < 0.15; water += gulp ? 0.2 : rnd(0.03, 0.1);
          if (water >= 1) { sunkAt = now(); break; }
          const riders = bags.size, loot = aboard.length === 1 ? 3 : aboard.length * 2 <= riders ? 2 : 1;
          for (const p of aboard) { bags.get(p).push([now(), loot]); const n = sum(p, Infinity); S.loot(p, n); L.lift(p, 0.05 + heap(n) * 0.13); L.set(p, n, loot > 1 ? 'big' : ''); }
          S.level(water); S.mood(aboard, water); ctx.sfx(gulp ? 'splat' : 'bubble', { pitch: gulp ? 0.6 : 0.8 + water * 0.8 }); if (gulp) S.gulp();
          if (water > 0.8 && !warned) { warned = true; m.ui.head('Oh dear…', 'She’s going down!'); ctx.sfx('honk', { pitch: 0.7 }); } else if (!warned && loot > 1) m.ui.sub(loot === 3 ? 'All alone: 3 fruit a go!' : '2 fruit a go!');
        }
        if (sunkAt < Infinity) {
          ctx.sfx('crash'); S.level(1); await ctx.wait(300); // a jump pressed just in time may still be on its way
          sailing = false; const lost = aboard; aboard = []; S.sink(lost); lost.forEach((p) => L.lift(p, 0));
          for (const p of lost) { const n = sum(p, Infinity); L.set(p, n ? `−${n}` : 'Glug', 'bad'); m.ui.state(p, 'out'); ctx.fx(p, 'bad'); h.set(p, { dome: false, multi: true, note: 'Sunk! That fruit is gone', big: true }); }
          m.ui.head(lost.length > 1 ? 'Glug, glug, glug!' : lost.length ? `Glug! ${lost[0].name} went down with her` : 'Everyone off in time!', ''); ctx.sfx(lost.length ? 'laugh' : 'cheer'); await ctx.wait(2300);
        } else { sailing = false; m.ui.head('Everyone’s off!', 'She sails on, much relieved'); await ctx.wait(1500); }
      }
      h.close(); S.end(); L.clear(); m.ui.clear(); await m.finish('Dry land!');
    } finally { h.close(); S.done(); }
  },
};
