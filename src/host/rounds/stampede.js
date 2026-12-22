// Answer right before your sofa catches you: right answers are paid by finishing order, everybody else gets sat on. Four questions, each herd faster than the last.
import { reveal } from './_quiz.js';
import { quiz } from './_floor.js';
import { Herd } from '../../scene/games/stampede.js';
import { ordinal, shuffle } from '../../shared/util.js';
const PAY = [1000, 800, 650, 500, 400], TIME = [7500, 6800, 6100, 5400];
export default {
  id: 'stampede', name: 'Stampede', kind: 'quiz', min: 1, secs: 60, how: ['Answer right before your sofa catches you.'],
  async play(ctx) {
    const level = ctx.game.settings.level, take = (type, n) => ctx.questions.take({ type, n, level, filter: (q) => q.q.length <= 72 }), qs = shuffle([...take('tf', 2), ...take('mc', 2)]), herd = new Herd(ctx);
    try {
      for (let i = 0; i < qs.length; i++) {
        const a = await quiz(ctx, { q: qs[i], n: i + 1, of: qs.length, ms: TIME[i], floor: herd, start: () => herd.start(i), open: (ms) => herd.creep(ms + 300), onAnswer: (p) => herd.leap(p) });
        const good = await reveal(ctx, a, { q: { ...qs[i], fact: '' }, streaks: false, hold: 800 }), lost = ctx.players.filter((p) => !good.includes(p)); herd.chase(); ctx.sfx('swoosh'); await ctx.wait(480);
        // presses closer than anyone could see share a place
        let place = 0, last = -999; for (let k = 0; k < good.length; k++) { const p = good[k], ms = a.got.get(p).ms; if (ms - last > 40) place = k; last = ms; if (p.gone) continue; herd.cross(p); const pts = ctx.award(p, PAY[place]); ctx.sfx('points', { pitch: 1 + (good.length - k) * 0.05 }); ctx.view('look', { good: true, pts, text: `${ordinal(place + 1)} home!` }, p); await ctx.wait(140); }
        const star = lost[Math.floor(Math.random() * lost.length)]; await ctx.wait(good.length ? 450 : 0); if (star) { herd.close(star, { d: 5.2, h: 1.6, y: 1.2, ms: 220 }); await ctx.wait(120); }
        lost.forEach((p, k) => { herd.caught(p, p === star ? 'eat' : 'ride', p === star ? 0 : 120 + k * 60); ctx.view('look', { good: false, text: 'Caught by your sofa!' }, p); });
        if (star) { ctx.sfx('boing', { delay: 0.2 }); ctx.sfx('splat', { delay: 0.55, vol: 0.5 }); ctx.world.cue('laugh'); await ctx.wait(1700); } else { herd.close(good[0], { d: 5, h: 1.6 }); ctx.world.cue('cheer'); await ctx.wait(1100); }
      }
    } finally { herd.end(); }
  },
};
