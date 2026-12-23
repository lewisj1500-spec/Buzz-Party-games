// Say Cheese: hold the dome to dance, let go before the flash. Blurred is out; if everybody is sharp, whoever danced least is out. The warning shrinks to a blink.
import { Mini, Knockout, rnd, err } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { scene } from '../../scene/games/photo.js';

/** k = photo, no ceiling */
const GRACE = 60, STOP = 68000, warn = (k) => 330 + 340 * Math.pow(0.8, k), fakes = (k) => (k < 1 ? 0 : Math.floor(rnd(0, Math.min(4, 1.7 + k * 0.4)))), TIME = ['Afternoon', 'Evening', 'Midnight'], LAZY = 0.55;
export default {
  id: 'photo', name: 'Say Cheese', kind: 'mini', min: 1, secs: 50, tag: 'nerve',
  how: ['Hold to dance. Blurred by the flash, or danced least: out!', 'Last one standing wins!'], practice: { dome: { label: 'Hold to dance' }, hold: true },
  async play(ctx) {
    const m = new Knockout(ctx, ctx.players.length === 2 ? 2 : 1), S = scene(ctx, m.ps, m.ui.node), t0 = ctx.t(), now = () => ctx.t() - t0, holds = new Map(m.ps.map((p) => [p, []])), boo = new Map(); let k = 0, up = 0, flash = Infinity, live = false, duck = 0, again = 0, drowned = false;
    const last = (p) => { const l = holds.get(p); return l[l.length - 1]; }, holding = (p) => { const x = last(p); return !!x && x[1] === null; }, stop = (p, ms) => { if (!holding(p)) return; last(p)[1] = ms; if (m.is(p)) S.dance(p, false); };
    const danced = (p, to) => holds.get(p).reduce((s, [a, b]) => s + Math.max(0, Math.min(to, b === null ? to : b) - Math.max(up, a)), 0), least = (to, slack) => { const a = m.alive.map((p) => [p, danced(p, to)]), lo = Math.min(...a.map((x) => x[1])); return a.filter((x) => x[1] <= lo + slack).map((x) => x[0]); };
    const pad = (p, note) => h.set(p, !m.is(p) ? Knockout.toy : { dome: { label: 'Hold to dance' }, bars: [], multi: true, hold: true, note: note || '', big: !!note });
    const heckle = (p) => { if (now() < (boo.get(p) || 0)) return; boo.set(p, now() + 700); S.wobble(p); ctx.sfx('boing', { vol: 0.35, pitch: 1.3 }); };
    const h = ctx.open({
      w: 'pad', p: { dome: { label: 'Hold to dance' }, multi: true, hold: true, note: 'Let go before the flash!' },
      input: (p, x, d, ms) => { if (!m.is(p)) { if (x === 'press' && d === 'dome') heckle(p); return; } if (x === 'press' && d === 'dome' && !holding(p)) { holds.get(p).push([ms, null]); if (live) S.dance(p, true); } else if (x === 'release' && d && d.b === 'dome') stop(p, ms); },
      bot: async (p, emit, wait) => { for (;;) { await wait(25); if (!m.is(p)) { await wait(rnd(900, 3200)); emit('press', 'dome'); emit('release', { b: 'dome', held: 80 }); continue; } if (!live || duck) continue; await wait(Math.max(40, 330 - 200 * p.skill + err(80))); if (!live || duck) continue; const from = now(); emit('press', 'dome'); while (live && !duck) await wait(20); if (duck) await wait(Math.max(150, 470 - 200 * p.skill + err(75))); emit('release', { b: 'dome', held: now() - from }); } },
    });
    try {
      for (k = 0; !m.over() && m.alive.some((p) => m.here(p)) && now() < STOP; k++) {
        const crew = m.alive, q = Math.min(k, 2), last2 = crew.length === 2 && m.ps.length > 2; flash = Infinity; duck = 0; S.ready(); for (const p of crew) { m.ui.state(p, ''); m.ui.text(p, ''); } m.ps.forEach((p) => pad(p)); m.ui.head(k ? '' : 'Dance! Freeze for the flash!', '');
        if (k < 3 || last2) { S.stage(q + 1); stageBanner(ctx, q + 1, '', { ms: 1200, title: last2 ? 'Last two!' : TIME[q] }).catch(() => {}); ctx.wait(300).then(() => S.home(600), () => {}); await ctx.wait(500); } else await ctx.wait(200);
        up = now(); live = true; S.raise(k); ctx.sfx('squeak'); for (const p of crew) if (holding(p)) S.dance(p, true);
        const run = async (ms) => { const end = now() + ms; while (now() < end) { await ctx.wait(Math.min(70, Math.max(1, end - now()))); for (const p of crew) if (holding(p) && !m.here(p)) stop(p, now()); if (now() - up > 700 && !m.solo) { const lo = least(now(), 60); for (const p of m.alive) m.ui.state(p, lo.length < m.alive.length && lo.includes(p) ? 'hot' : ''); } } }; // red panel: dancing least right now
        await run(rnd(1700, 4500)); for (let i = fakes(k); i > 0; i--) { duck = 1; S.duck(1); ctx.sfx('tock', { pitch: 1.5 }); await run(Math.min(300, warn(k) * 0.6)); duck = 0; S.duck(0); S.sneeze(); ctx.sfx('honk', { pitch: 0.8 }); await run(rnd(500, 1500)); }
        duck = 1; S.duck(1); ctx.sfx('tock', { pitch: 1.5 }); await run(warn(k)); flash = now(); m.ui.head('', ''); ctx.sfx('clang'); await ctx.wait(170 + ctx.lag); live = false; // releases already on their way
        const moving = crew.filter((p) => m.is(p) && holds.get(p).some(([a, b]) => a <= flash && (b === null || b > flash + GRACE))); for (const p of moving) if (holding(p)) last(p)[1] = now(); // caught: a fresh press is needed for the next photo
        const share = (p) => danced(p, flash) / (flash - up), lazy = moving.length ? [] : m.solo ? crew.filter((p) => share(p) < LAZY) : least(flash, 30), outs = moving.length ? moving : lazy;
        const peg = await S.shoot(moving); S.duck(0); for (const p of crew) m.ui.state(p, ''); for (const p of moving) m.ui.text(p, 'Blurred!'); ctx.sfx(moving.length ? 'laugh' : 'aww', { vol: 0.8 }); await ctx.wait(1000); peg();
        if (outs.length && !m.spare(outs)) { const still = crew.every((p) => !danced(p, flash)); if (!still || !again) { if (still) again++; else again = 0; await stageBanner(ctx, 3, '', { ms: 900, title: still ? 'Nobody danced! Again!' : 'Again!' }); continue; } drowned = true; }
        if (!outs.length) continue; again = 0; if (m.most > 1) outs.forEach((p) => m.lose(p)); else m.out(outs); for (const p of outs) m.ui.text(p, moving.length ? 'Blurred!' : 'Danced least!'); m.ps.forEach((p) => pad(p, outs.includes(p) ? (moving.length ? 'Blurred!' : 'You danced least!') : 'Phew!'));
        S.flat(outs, (p) => !m.is(p)); ctx.sfx('splat', { delay: 0.1 }); ctx.sfx('laugh', { delay: 0.4 }); await ctx.wait(1300); S.home(250);
      }
      h.close(); S.still(); if (drowned) { m.ps.forEach((p) => m.pips.set(p, 0)); await Mini.prototype.finish.call(m, 'That’s a wrap!'); } else await m.finish(m.solo ? `${Math.max(0, k - 1)} photos!` : '', '', k / 9);
    } finally { h.close(); S.done(); }
  },
};
