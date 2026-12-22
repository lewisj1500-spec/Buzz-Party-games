// Everyone answers; right answers score, faster ones score a little more.
import { ask, reveal } from './_quiz.js';
export default {
  id: 'warmup', name: 'Warm-Up', kind: 'quiz', min: 1, how: ['Press the colour of the right answer.', 'Faster is worth more.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: 4, level: ctx.game.settings.level });
    for (let i = 0; i < qs.length; i++) { const a = await ask(ctx, { q: qs[i], n: i + 1, of: qs.length }); await reveal(ctx, a, { q: qs[i], score: (p, x, ok) => (ok ? ctx.speedPoints(x.ms, 12000) : 0) }); }
  },
};
