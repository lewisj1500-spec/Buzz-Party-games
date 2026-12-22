// Slow Reveal: clues come one at a time. Hit the buzzer when you know who or what it is.
import { buzzIn } from './_drama.js';
import { hoists } from '../../scene/games/reveal.js';

export default {
  id: 'reveal', name: 'Slow Reveal', kind: 'quiz', min: 1, secs: 65, how: ['Hit your buzzer when you know it!'], practice: { dome: { label: 'Buzz!' } },
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'clues', n: 4, level: ctx.game.settings.level }), hoist = hoists(ctx); ctx.music('think');
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i], clues = q.clues; hoist.reset();
      // the floor sinks with every clue, for everybody still guessing
      await buzzIn(ctx, { q, n: i + 1, of: qs.length, every: 3000 - i * 300, text: (k) => clues[Math.min(k, clues.length - 1)], onStep: (k) => { if (k) hoist.drop(); ctx.sfx(k ? 'step' : 'reveal', { pitch: 1 + k * 0.12 }); }, run: (on) => ctx.music(on ? 'think' : null), buzz: (p) => hoist.lock(p), miss: (p) => hoist.crash(p), win: (p) => hoist.win(p), none: () => ctx.players.forEach((p) => hoist.crash(p)) });
    }
    ctx.tv.clearMarks();
  },
};
