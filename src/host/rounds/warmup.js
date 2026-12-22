// Everyone answers; right answers score, faster ones score a little more.
import { el } from '../../shared/util.js';
import { deal } from '../questions.js';
import { ANSWERS } from '../../shared/brand.js';
export default {
  id: 'warmup', name: 'Warm-up', kind: 'quiz', min: 1, how: ['Tap the right answer. Faster is worth more.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: 4, level: ctx.game.settings.level });
    for (const q of qs) {
      const { options, right } = deal(q); ctx.tv.clearMarks();
      const opts = options.map((t, i) => el('div.opt.a' + i, el('i.shape.' + ANSWERS[i]), el('span', t)));
      ctx.screen(el('div.question', el('h2', q.q), el('div.opts', opts)));
      ctx.look('Read the question'); await ctx.wait(q.q.length / 13 * 1000 + 500);
      const got = await ctx.ask({ w: 'choice', p: { options }, ms: 12000, onAnswer: (p) => ctx.tv.mark(p, 'in'), bot: (p) => ({ after: 1500 + Math.random() * 6000, d: Math.random() < p.skill ? right : (right + 1) % 4 }) });
      opts.forEach((o, i) => (o.dataset.s = i === right ? 'right' : 'wrong'));
      for (const p of ctx.players) {
        const a = got.get(p), good = !!a && a.d === right; const pts = good ? ctx.award(p, ctx.speedPoints(a.ms, 12000)) : 0;
        ctx.tv.mark(p, good ? 'good' : 'bad'); ctx.view('look', { good, pts, text: good ? 'Correct' : `It was ${q.a}` }, p); ctx.fx(p, good ? 'good' : 'bad');
      }
      ctx.sfx('reveal'); await ctx.wait(3200);
    }
  },
};
