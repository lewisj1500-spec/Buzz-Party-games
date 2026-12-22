// Five quick questions. Right answers are paid by finishing order; everyone else is carried off by a sofa.
import { ask, reveal } from './_quiz.js';
import { Herd } from '../../scene/games/stampede.js';
import { ordinal, shuffle } from '../../shared/util.js';
const PAY = [1000, 800, 650, 500, 400], short = (q) => q.q.length <= 84;
export default {
  id: 'stampede', name: 'Stampede', kind: 'quiz', min: 1, secs: 100, how: ['Right answers are paid in finishing order.', 'Do not get caught by the sofas.'],
  async play(ctx) {
    const level = ctx.game.settings.level, take = (type, n) => ctx.questions.take({ type, n, level, filter: short }), qs = shuffle([...take('tf', 2), ...take('mc', 2), ...take('odd', 1)]), herd = new Herd(ctx);
    try {
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i], tf = q.type === 'tf', going = ask(ctx, { q, ...(tf ? { text: 'True or false? ' + q.q, options: ['True', 'False'], right: q.a ? 0 : 1 } : {}), n: i + 1, of: qs.length, ms: 8000, read: 500 + q.q.length / 18 * 1000, onAnswer: (p) => herd.leap(p) });
        herd.start(!i); const a = await going, good = await reveal(ctx, a, { q, streaks: false, hold: 1900 });
        herd.gather(); ctx.sfx('swoosh'); await ctx.wait(550); const lost = ctx.players.filter((p) => !good.includes(p)); lost.forEach((p, k) => herd.scoop(p, k)); if (lost.length) ctx.sfx('boing', { delay: 0.3 });
        // presses closer than anyone could see share a place
        let place = 0, last = -999; const gap = Math.min(300, 2200 / Math.max(1, good.length));
        for (let k = 0; k < good.length; k++) {
          const p = good[k], ms = a.got.get(p).ms; if (ms - last > 40) place = k; last = ms; if (p.gone) continue;
          herd.cross(p, ordinal(place + 1), (ms / 1000).toFixed(2) + ' s'); await ctx.wait(gap); const bonus = p.stats.streak >= 3 ? 100 : 0, pts = ctx.award(p, (PAY[place] || 300) + bonus); ctx.sfx('points', { pitch: 1 + (good.length - k) * 0.05 }); ctx.fx(p, 'good'); ctx.view('look', { good: true, pts, text: `${ordinal(place + 1)} home!${bonus ? ` ${p.stats.streak} in a row!` : ''}` }, p);
        }
        lost.forEach((p) => ctx.view('look', { good: false, text: a.got.has(p) ? 'Caught by a sofa!' : 'Too slow for the sofa!' }, p)); ctx.world.cue(good.length ? 'cheer' : 'laugh'); await ctx.wait(good.length ? 1300 : 2000);
      }
    } finally { herd.end(); }
  },
};
