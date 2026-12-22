// Say Cheese: hold the dome to dance for points, let go before the tortoise takes the picture. Afternoon, evening, midnight: faster feet, less warning.
import { Mini, rnd, err } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { scene } from '../../scene/games/photo.js';

const SHOTS = 2, GRACE = 60, STEP = [420, 300, 210], TELL = [720, 600, 500], FAKE = [0, 0.4, 0.55], TIME = ['Afternoon', 'Evening', 'Midnight'];
export default {
  id: 'photo', name: 'Say Cheese', kind: 'mini', min: 1, secs: 50, tag: 'nerve',
  how: ['Hold to dance for points, but let go before the flash!'], practice: { dome: { label: 'Hold to dance' }, hold: true },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps, m.ui.node), t0 = ctx.t(), now = () => ctx.t() - t0, holds = new Map(m.ps.map((p) => [p, []])); let stage = 0, up = 0, flash = Infinity, live = false, tell = 0;
    const last = (p) => { const l = holds.get(p); return l[l.length - 1]; }, holding = (p) => { const x = last(p); return !!x && x[1] === null; }, stop = (p, ms) => { if (!holding(p)) return; last(p)[1] = ms; S.dance(p, false); m.ui.state(p, ''); };
    const danced = (p, to) => holds.get(p).reduce((s, [a, b]) => s + Math.max(0, Math.min(to, b === null ? to : b) - Math.max(up, a)), 0);
    const h = ctx.open({
      w: 'pad', p: { dome: { label: 'Hold to dance' }, multi: true, hold: true, note: 'Let go before the flash!' },
      input: (p, k, d, ms) => { if (k === 'press' && d === 'dome' && !holding(p)) { holds.get(p).push([ms, null]); S.dance(p, true); m.ui.state(p, 'on'); } else if (k === 'release' && d && d.b === 'dome') stop(p, ms); },
      bot: async (p, emit, wait) => { for (;;) { while (!live) await wait(50); await wait(rnd(60, 350)); const from = now(), react = Math.max(170, 590 - 270 * p.skill + err(120)), nerve = Math.max(900, 2500 + 500 * p.skill + err(700)); emit('press', 'dome'); while (live && !(tell && now() - tell > react) && now() - from < nerve) await wait(30); emit('release', { b: 'dome', held: now() - from }); while (live) await wait(50); } },
    });
    try {
      for (stage = 0; stage < 3 && m.live.length; stage++) {
        S.stage(stage + 1); m.ui.head(stage ? '' : 'Freeze before the flash!', ''); stageBanner(ctx, stage + 1, '', { ms: 1200, title: TIME[stage] }).catch(() => {}); ctx.wait(600).then(() => S.home(700), () => {});
        for (let i = 0; i < SHOTS && m.live.length; i++) {
          flash = Infinity; tell = 0; S.ready(); m.ui.clear(); await ctx.wait(i ? 350 : 700); up = now(); live = true; S.raise(stage); ctx.sfx('squeak'); for (const p of m.ps) if (holding(p)) S.dance(p, true);
          const left = rnd(1500, 3600), fake = Math.random() < FAKE[stage], most = Math.floor((left + 1600) / STEP[stage]), base = new Map(m.ps.map((p) => [p, m.get(p)])), got = (p, to) => Math.min(most, Math.floor(danced(p, to) / STEP[stage])); // a stalled TV must not count as dancing
          const run = async (ms) => { const end = now() + ms; while (now() < end) { await ctx.wait(Math.min(80, Math.max(1, end - now()))); for (const p of m.ps) { if (holding(p) && !m.here(p)) stop(p, now()); m.ui.pips(p, base.get(p) + got(p, now())); } } };
          await run(left); if (fake) { S.duck(1); await run(300); S.duck(0); S.sneeze(); ctx.sfx('honk', { pitch: 0.8 }); await run(rnd(700, 1200)); }
          tell = now(); S.duck(1); ctx.sfx('tock', { pitch: 1.5 }); await run(TELL[stage]); flash = now(); ctx.sfx('clang'); await ctx.wait(280); live = false; // releases already on their way
          const moving = m.live.filter((p) => holds.get(p).some(([a, b]) => a <= flash && (b === null || b > flash + GRACE))); for (const p of moving) if (holding(p)) last(p)[1] = now(); // caught: a fresh press is needed for the next photo
          const peg = await S.shoot(moving); S.duck(0); for (const p of m.ps) { if (p.gone) continue; if (moving.includes(p)) { m.ui.pips(p, base.get(p)); m.ui.text(p, 'Blurred!'); m.ui.state(p, 'out'); ctx.fx(p, 'bad'); } else { const n = got(p, flash); m.add(p, n); m.ui.pips(p, m.get(p)); if (n) { m.ui.text(p, '+' + n); ctx.fx(p, 'good'); } } }
          ctx.sfx(moving.length ? 'laugh' : 'aww', { vol: 0.8 }); await ctx.wait(1700); peg(); if (!stage && !i) m.ui.head('', '');
        }
      }
      h.close(); S.still(); m.ui.clear(); await m.finish('That’s a wrap!');
    } finally { h.close(); S.done(); }
  },
};
