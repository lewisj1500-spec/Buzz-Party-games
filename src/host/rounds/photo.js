// Say Cheese: hold the dome to dance, let go before the tortoise takes the picture.
import { Mini, rnd, err } from './_mini.js';
import { scene } from '../../scene/games/photo.js';
import { labels } from '../../scene/games/_a.js';

const SHOTS = 5, GRACE = 60;
export default {
  id: 'photo', name: 'Say Cheese', kind: 'mini', min: 2, secs: 34, tag: 'nerve',
  how: ['Hold to dance and score.', 'Let go before the flash!'], practice: { dome: { label: 'Hold to dance' }, hold: true },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps, m.ui.node), L = labels(ctx, m.ui.node, m.ps), t0 = ctx.t(), now = () => ctx.t() - t0;
    const holds = new Map(m.ps.map((p) => [p, []])); // [from, to|null] in show time
    let up = 0, flash = Infinity, live = false;
    const last = (p) => { const l = holds.get(p); return l[l.length - 1]; }, holding = (p) => { const x = last(p); return !!x && x[1] === null; };
    const stop = (p, ms) => { if (!holding(p)) return; last(p)[1] = ms; S.dance(p, false); m.ui.state(p, ''); };
    const danced = (p, to) => holds.get(p).reduce((s, [a, b]) => s + Math.max(0, Math.min(to, b === null ? to : b) - Math.max(up, a)), 0);
    const h = ctx.open({
      w: 'pad', p: { dome: { label: 'Hold to dance' }, multi: true, hold: true, note: 'Let go before the flash!' },
      input: (p, k, d, ms) => { if (k === 'press' && d === 'dome' && !holding(p)) { holds.get(p).push([ms, null]); S.dance(p, true); m.ui.state(p, 'on'); } else if (k === 'release' && d && d.b === 'dome') stop(p, ms); },
      bot: async (p, emit, wait) => { for (;;) { while (!live) await wait(60); await wait(rnd(80, 350)); const from = now(); emit('press', 'dome'); await wait(Math.max(200, 1200 + 1100 * p.skill + err(400) - 250)); emit('release', { b: 'dome', held: now() - from }); while (live) await wait(80); } },
    });
    try {
      for (let i = 0; i < SHOTS && m.live.length; i++) {
        flash = Infinity; S.ready(); L.clear(); m.ui.head(i ? 'Places, please!' : 'Smile, everybody!', `Photo ${i + 1} of ${SHOTS}`); await ctx.wait(1000);
        up = now(); live = true; S.raise(); ctx.sfx('squeak'); m.ui.head('Dance!', 'Let go before the flash'); const left = rnd(1400, 4000), sneeze = Math.random() < 0.3, most = Math.floor((left + (sneeze ? 1000 : 0)) / 500); // a stalled TV must not count as dancing
        let score = new Map(); const meters = async (ms) => { const end = now() + ms; while (now() < end) { await ctx.wait(Math.min(100, Math.max(1, end - now()))); for (const p of m.ps) { if (holding(p) && !m.here(p)) stop(p, now()); const n = Math.min(most, Math.floor(danced(p, now()) / 500)); if (n !== score.get(p) && n) { score.set(p, n); L.set(p, n); if (holding(p)) ctx.sfx('pop', { player: p.look, vol: 0.25 }); } } } };
        if (sneeze) { await meters(left); S.sneeze(); m.ui.head('Aah… aah…', ''); await meters(650); ctx.sfx('honk', { pitch: 0.8 }); m.ui.head('CHOO!', 'Sorry. Hold still…'); await meters(350); } else await meters(left);
        flash = now(); live = false; ctx.sfx('clang'); await ctx.wait(300); // releases already on their way
        const moving = m.live.filter((p) => holds.get(p).some(([a, b]) => a <= flash && (b === null || b > flash + GRACE)));
        const sharp = m.ps.filter((p) => !p.gone && !moving.includes(p)), ends = sharp.map((p) => [p, Math.max(0, ...holds.get(p).filter(([a, b]) => a < flash && b !== null && b > up).map((x) => x[1]))]).filter((x) => x[1]), best = Math.max(0, ...ends.map((x) => x[1]));
        for (const p of moving) if (holding(p)) last(p)[1] = now(); // caught: a fresh press is needed for the next photo
        const names = moving.map((p) => p.name), cap = !names.length ? 'Everybody sharp. How dignified.' : names.length > 3 ? `${names.length} smears!` : `Blurry: ${names.join(', ')}`;
        const peg = await S.shoot(moving, cap); m.ui.head(names.length ? 'Who moved?' : 'Perfect!', '');
        for (const p of m.ps) { if (p.gone) continue; if (moving.includes(p)) { L.set(p, 'Blurred!', 'bad'); m.ui.state(p, 'out'); ctx.fx(p, 'bad'); continue; } const n = Math.min(most, Math.floor(danced(p, flash) / 500)), nerve = best && ends.some((x) => x[0] === p && x[1] === best) ? 2 : 0; if (n + nerve) { m.add(p, n + nerve); L.set(p, '+' + (n + nerve), nerve ? 'good' : ''); ctx.fx(p, 'good'); } else L.set(p, ''); }
        ctx.sfx(names.length ? 'laugh' : 'aww', { vol: 0.8 }); await ctx.wait(2100); peg(); m.ui.clear(); await ctx.wait(350);
      }
      h.close(); S.still(); L.clear(); await m.finish('That’s a wrap!', 'One for the album');
    } finally { h.close(); S.done(); }
  },
};
