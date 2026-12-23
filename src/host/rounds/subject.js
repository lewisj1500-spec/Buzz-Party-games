// A round on one subject, from the wheel: four questions, everybody answers, and a clean sheet is worth a bonus.
import { ask, reveal } from './_quiz.js';
import { CATS } from '../../content/index.js';
const N = 4, CLEAN = 500;
export const subject = (cat) => ({
  id: 'subject', key: 'subject-' + cat, cat, name: CATS[cat], kind: 'quiz', min: 1, secs: 60, how: [`Four questions. Get all four for ${CLEAN} extra.`],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: N, cat, level: ctx.game.settings.level }), right = new Map();
    for (let i = 0; i < qs.length; i++) {
      const a = await ask(ctx, { q: qs[i], n: i + 1, of: qs.length }), last = i === qs.length - 1, all = (p) => (right.get(p) || 0) === N; let clean = [];
      await reveal(ctx, a, { q: qs[i], score: (p, x, ok) => { if (ok) right.set(p, (right.get(p) || 0) + 1); if (last && all(p)) clean.push(p); return (ok ? ctx.speedPoints(x.ms, 12000) : 0) + (last && all(p) ? CLEAN : 0); } });
      for (const p of clean) ctx.note(p, 'All four right');
    }
  },
});
export default null;
