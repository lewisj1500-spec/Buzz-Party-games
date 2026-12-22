// Flag Rush: five flags, quick as you like.
import { ask, reveal } from './_quiz.js';
import { banner } from '../../tv/kit.js';
import { poles } from '../../scene/games/flags.js';

const QS = 5, MS = 8000;
/** the artwork must never name its own country, whatever a content file says */
export const clean = (svg) => String(svg).replace(/<(title|desc|text|metadata)[\s\S]*?<\/\1>/gi, '').replace(/\s(aria-label|id|class|data-name)="[^"]*"/gi, (m, k) => (/^id$/i.test(k) ? m : ''));
export default {
  id: 'flags', name: 'Flag Rush', kind: 'quiz', min: 1, secs: 75, how: ['Five flags. Name each one, quick!', 'Right answers raise your flag.'],
  async play(ctx) {
    const { world } = ctx, qs = ctx.questions.take({ type: 'flag', n: QS, cat: 'world', level: ctx.game.settings.level }), pole = poles(ctx, QS);
    for (let i = 0; i < qs.length; i++) {
      const q = { ...qs[i], q: 'Whose flag is this?' }; for (const p of ctx.players) pole.hold(p, false); ctx.sfx('swoosh', { pitch: 1 + i * 0.08 });
      const a = await ask(ctx, { q, n: i + 1, of: qs.length, art: clean(q.svg), ms: MS, read: 700, onAnswer: (p) => { pole.hold(p, true); const x = world.actor(p); if (x) { x.play('idle').face('happy'); x.react('wave'); } } });
      await reveal(ctx, a, { q, hold: 2300, score: (p, x, ok) => { if (ok) pole.up(p); return ok ? ctx.speedPoints(x.ms, MS, 800) : 0; } });
    }
    const top = Math.max(0, ...ctx.players.map((p) => pole.count(p))), best = ctx.players.filter((p) => pole.count(p) === top);
    if (top) { ctx.sfx('cheer'); for (const p of best) { const a = world.actor(p); if (a) { pole.hold(p, true); a.play('cheer'); } } await banner(ctx, best.length > 3 ? `${best.length} players raised ${top}!` : `${best.map((p) => p.name).join(' & ')}: ${top} out of ${qs.length}!`, 1900); }
  },
};
