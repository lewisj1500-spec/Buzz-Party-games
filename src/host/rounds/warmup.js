// Everyone answers; right answers score, faster ones score a little more.
import { deal } from '../questions.js';
import { questionBoard } from '../../tv/kit.js';
export default {
  id: 'warmup', name: 'Warm-up', kind: 'quiz', min: 1, how: ['Press the right colour. Faster is worth more.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: 4, level: ctx.game.settings.level });
    for (const [i, q] of qs.entries()) {
      const { options, right } = deal(q); ctx.tv.clearMarks();
      const b = questionBoard({ q: q.q, options, cat: q.cat, n: i + 1, of: qs.length, hold: true });
      ctx.screen(b.node); ctx.look('Read the question'); await ctx.wait(q.q.length / 13 * 1000 + 500); b.open();
      const got = await ctx.ask({ w: 'pad', p: { bars: options.map((text) => ({ text })) }, ms: 12000, onAnswer: (p) => ctx.tv.mark(p, 'in'), bot: (p) => ({ after: 1500 + Math.random() * 6000, d: Math.random() < p.skill ? right : (right + 1) % 4 }) });
      b.reveal(right, { picks: got }); ctx.sfx('reveal');
      for (const p of ctx.players) {
        const a = got.get(p), good = !!a && a.d === right; const pts = good ? ctx.award(p, ctx.speedPoints(a.ms, 12000)) : 0;
        ctx.tv.mark(p, good ? 'good' : 'bad'); ctx.view('look', { good, pts, right, bars: options, text: good ? 'Correct' : a ? 'Not this time' : 'Too slow' }, p); ctx.fx(p, good ? 'good' : 'bad');
      }
      await ctx.wait(2200); b.fact(q.fact); await ctx.wait(q.fact ? 3200 : 1000);
    }
  },
};
