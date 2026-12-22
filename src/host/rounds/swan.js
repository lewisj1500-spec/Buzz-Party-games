// Abandon Raft: one big button. Ride a sinking swan for fruit and jump before she goes down: a lagoon, rapids, a waterfall, each faster than the last.
import { Mini, rnd, err } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { scene } from '../../scene/games/swan.js';

const TICK = [700, 620, 540], RISE = [0.054, 0.062, 0.069], GULP = [0.08, 0.16, 0.2], SPLASH = 1800, PLACE = ['The lagoon', 'The rapids', 'The waterfall'];
export default {
  id: 'swan', name: 'Abandon Raft', kind: 'mini', min: 1, secs: 48, tag: 'nerve',
  how: ['Stay aboard for fruit, but jump before the swan sinks!'], practice: { dome: { label: 'Jump!' } },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps), t0 = ctx.t(), now = () => ctx.t() - t0; let stage = 0, sailing = false, sunkAt = Infinity, water = 0, aboard = [], bags = new Map(); const ready = new Map(m.ps.map((p) => [p, 0]));
    const sum = (p, ms = Infinity) => Math.max(0, (bags.get(p) || []).reduce((s, x) => s + (x[0] <= ms ? x[1] : 0), 0)), pile = (p) => { S.loot(p, sum(p)); m.ui.pips(p, m.get(p) + sum(p)); };
    // aboard: jump. Overboard: soak whoever has the tallest pile, and catch the fruit they drop
    const pad = (p, note) => h.set(p, { dome: !sailing ? false : aboard.includes(p) ? { label: 'Jump!' } : aboard.length && now() >= ready.get(p) ? { label: 'Splash!' } : false, multi: true, note: note || '', big: !!note });
    const bank = (p, ms) => { if (!aboard.includes(p)) return; aboard = aboard.filter((x) => x !== p); const n = sum(p, ms); m.add(p, n); S.loot(p, 0); S.jump(p); ready.set(p, now() + 1200); m.ui.text(p, '+' + n); m.ui.state(p, 'good'); ctx.sfx('splat', { player: p.look }); ctx.fx(p, 'good'); pad(p, `Safe! ${n} fruit`); };
    const splash = (p) => { if (now() < ready.get(p) || !aboard.length) return; const q = aboard.slice().sort((a, b) => sum(b) - sum(a))[0], hit = sum(q) > 0; ready.set(p, now() + SPLASH); S.splash(p, q, hit); ctx.sfx('splat', { pitch: 1.4 }); if (hit) { bags.get(q).push([now(), -1]); pile(q); m.add(p, 1); ctx.fx(q, 'bad'); } pad(p); };
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true }, input: (p, k, d, ms) => { if (k !== 'press' || d !== 'dome' || !sailing || ms >= sunkAt) return; if (aboard.includes(p)) bank(p, ms); else splash(p); },
      bot: async (p, emit, wait) => { for (let was = -1, nerve = 0; ;) { await wait(rnd(120, 300)); if (!sailing) { was = -1; continue; } if (was !== stage) { was = stage; nerve = 0.78 + err(0.21 - 0.18 * p.skill); } if (aboard.includes(p) ? water >= nerve : now() > ready.get(p) && Math.random() < 0.15 + 0.25 * p.skill) emit('press', 'dome'); } },
    });
    try {
      for (stage = 0; stage < 3 && m.live.length; stage++) {
        aboard = m.live; water = 0; sunkAt = Infinity; bags = new Map(aboard.map((p) => [p, []])); S.board(aboard, stage + 1); m.ui.clear(); m.ps.forEach((p) => m.ui.pips(p, m.get(p))); ctx.sfx('honk', { pitch: 1.3 - stage * 0.15 }); m.ui.head(stage ? '' : 'Jump before she sinks!', ''); sailing = true; m.ps.forEach((p) => pad(p));
        stageBanner(ctx, stage + 1, '', { ms: 1200, title: PLACE[stage] }).catch(() => {}); ctx.wait(700).then(() => S.home(900), () => {}); await ctx.wait(900); let warned = false; const worth = stage + 1;
        while (aboard.length) {
          await ctx.wait(TICK[stage]); for (const p of aboard.slice()) if (!m.here(p)) bank(p, now()); if (!aboard.length) break;
          const gulp = Math.random() < GULP[stage]; water += gulp ? 0.16 : RISE[stage] * rnd(0.5, 1.5); if (water >= 1) { sunkAt = now(); break; }
          for (const p of aboard) { bags.get(p).push([now(), worth]); pile(p); } S.stare(aboard.slice().sort((a, b) => sum(b) - sum(a))[0]); S.level(water); S.mood(aboard, water); if (gulp) S.bite(); ctx.sfx(gulp ? 'splat' : 'bubble', { pitch: gulp ? 0.6 : 0.7 + water * 0.8 });
          if (water > 0.75 && !warned) { warned = true; m.ui.head('She’s going down!', ''); ctx.sfx('honk', { pitch: 0.7 }); } for (const p of m.ps) if (!aboard.includes(p)) { m.ui.text(p, ''); pad(p); }
        }
        if (sunkAt < Infinity) {
          ctx.sfx('crash'); S.level(1); if (stage === 2) S.over(aboard); await ctx.wait(300); // a jump pressed just in time may still be on its way
          sailing = false; const lost = aboard; aboard = []; if (stage < 2) S.sink(lost); m.ui.head('', ''); for (const p of lost) { const n = sum(p); m.ui.pips(p, m.get(p)); m.ui.text(p, n ? `−${n}` : 'Oops'); m.ui.state(p, 'out'); ctx.fx(p, 'bad'); } m.ps.forEach((p) => pad(p, lost.includes(p) ? 'Too late!' : 'Safe and dry')); ctx.sfx(lost.length ? 'laugh' : 'cheer');
          if (stage === 2 && lost.length) { await ctx.wait(600); S.plunge(lost); ctx.sfx('whoosh'); await ctx.wait(1700); } else await ctx.wait(2000);
        } else { sailing = false; m.ps.forEach((p) => pad(p, 'Phew!')); m.ui.head('Everybody’s off!', ''); await ctx.wait(1300); }
      }
      h.close(); S.end(); m.ui.clear(); await m.finish('Dry land!');
    } finally { h.close(); S.done(); }
  },
};
