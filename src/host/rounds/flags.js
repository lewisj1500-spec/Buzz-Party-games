// Flag Rush: name the flag, quick. Every right answer raises your own flag a notch.
import { ask, reveal } from './_quiz.js';
import { closeUp, names, sign } from './_drama.js';
import { poles } from '../../scene/games/flags.js';

const QS = 5;
/** the artwork must never name its own country, whatever a content file says */
export const clean = (svg) => String(svg).replace(/<(title|desc|text|metadata)[\s\S]*?<\/\1>/gi, '').replace(/\s(aria-label|id|class|data-name)="[^"]*"/gi, (m, k) => (/^id$/i.test(k) ? m : ''));
export default {
  id: 'flags', name: 'Flag Rush', kind: 'quiz', min: 1, secs: 55, how: ['Name the flag, quick!'],
  async play(ctx) {
    const { world } = ctx, qs = ctx.questions.take({ type: 'flag', n: QS, cat: 'world', level: ctx.game.settings.level }), pole = poles(ctx, QS), act = (p, c, m) => { const a = world.actor(p); if (a) a.play(c).face(m); };
    for (let i = 0; i < qs.length; i++) {
      const q = { ...qs[i], q: 'Whose flag is this?', fact: '' }, ms = 7000 - i * 600; for (const p of ctx.players) pole.hold(p, false); ctx.sfx('swoosh', { pitch: 1 + i * 0.08 }); // the same thing, with less time every flag
      const a = await ask(ctx, { q, n: i + 1, of: qs.length, art: clean(q.svg), ms, read: 350, onAnswer: (p) => { pole.hold(p, true); act(p, 'wave', 'happy'); } });
      await reveal(ctx, a, { q, hold: 1900, score: (p, x, ok) => { if (ok) pole.up(p); else act(p, 'sad', 'sad'); return ok ? ctx.speedPoints(x.ms, ms, 800) : 0; } });
    }
    const top = Math.max(0, ...ctx.players.map((p) => pole.count(p))), best = ctx.players.filter((p) => pole.count(p) === top); ctx.tv.clearMarks(); if (!top) return;
    ctx.sfx('cheer'); for (const p of best) { pole.hold(p, true); act(p, 'cheer', 'happy'); ctx.fx(p, 'good'); } const head = `${top} out of ${qs.length}!`;
    if (best.length === 1) await closeUp(ctx, best[0], 'right', `${best[0].name}: ${head}`, 1900); else { world.shot('front', 400); world.cue('cheer'); sign(ctx, best.length > 3 ? head : `${names(best)}: ${head}`); await ctx.wait(1900); }
  },
};
