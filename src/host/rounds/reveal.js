// Slow Reveal: four answers from the start, five clues one at a time. One go each, and it is worth less with every clue.
import { reveal } from './_quiz.js';
import { deal } from '../questions.js';
import { el, fmt, questionBoard } from '../../tv/kit.js';
import { towers } from '../../scene/games/reveal.js';

const EVERY = 4200, WORTH = [1000, 800, 600, 400, 200], QS = 3, LATE = 350; // LATE: seeing a clue is not the same moment as it being sent to the TV
export const step = (ms, n = 5) => Math.max(0, Math.min(n - 1, Math.floor((ms - LATE) / EVERY)));
export default {
  id: 'reveal', name: 'Slow Reveal', kind: 'quiz', min: 1, secs: 100, how: ['One answer each. Clues keep coming.', 'Answer sooner and it’s worth more.'],
  async play(ctx) {
    const { world } = ctx, qs = ctx.questions.take({ type: 'clues', n: QS, level: ctx.game.settings.level }), blocks = towers(ctx);
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i], { options, right } = deal(q), n = q.clues.length, ms = EVERY * n + 800;
      ctx.tv.clearMarks(); blocks.reset(); world.shot('question');
      const worth = el('div', { style: { fontSize: '64px', lineHeight: '70px', color: '#ffd84a' } }), past = el('div', { style: { fontSize: '30px', lineHeight: '34px', marginTop: '8px' } });
      const side = el('div', { style: { position: 'absolute', left: '1240px', top: '300px', width: '600px', padding: '18px 28px', borderRadius: '18px', background: 'rgba(24,14,60,.86)' } }, worth, past);
      const board = questionBoard({ q: 'Who or what am I?', options, cat: q.cat, n: i + 1, of: qs.length }), box = board.node.querySelector('.qboard'); board.node.append(side); ctx.screen(board.node);
      let at = -1; const seen = [];
      const clue = (k) => { // may be called late or twice; always catches up
        while (at < k) { at++; if (at) { past.prepend(el('div', { style: { padding: '5px 0', borderTop: '2px solid rgba(255,255,255,.18)' } }, `${at}. ${q.clues[at - 1]}`)); const who = blocks.drop(); if (who.length) ctx.sfx('boing', { pitch: 1.3 - at * 0.12 }); } seen.push(at); }
        box.textContent = q.clues[at]; box.classList.toggle('long', q.clues[at].length > 60); worth.textContent = `${fmt(WORTH[at])} points`; ctx.sfx(at ? 'step' : 'reveal', { pitch: 1 + at * 0.12 }); };
      worth.textContent = `${fmt(WORTH[0])} points`; ctx.look('Watch for clues'); await ctx.wait(1500); ctx.music('think'); clue(0);
      const off = ctx.raf((_, t) => { const k = Math.min(n - 1, Math.floor(t / EVERY)); if (k > at) clue(k); });
      let got; try {
        got = await ctx.ask({ w: 'pad', p: { bars: options.map((t) => ({ text: t })), note: 'One go!' }, ms, ok: (p, d) => d >= 0 && d < options.length,
          onAnswer: (p, a) => { ctx.tv.mark(p, 'in'); blocks.lock(p); const act = world.actor(p); if (act) act.play('balance').face('smug'); ctx.sfx('lock', { player: p.look }); ctx.view('look', { text: `Locked in for ${fmt(WORTH[step(a.ms)])}` }, p); },
          bot: (p) => { const k = Math.min(n - 1, Math.floor(Math.random() * 2.2 + (1 - p.skill) * 3)), ok = Math.random() < 0.35 + k * 0.14 + p.skill * 0.25; return { after: k * EVERY + 900 + Math.random() * 2600, d: ok ? right : (right + 1 + Math.floor(Math.random() * 3)) % 4 }; } });
      } finally { off(); }
      const show = board.reveal; board.reveal = (r, o) => { side.remove(); box.textContent = q.clues[n - 1]; for (const p of ctx.players) { const x = got.get(p); if (x && x.d === r) blocks.win(p); else blocks.crash(p); } return show(r, o); };
      await reveal(ctx, { board, options, right, got }, { q, hold: 3800, score: (p, x, ok) => (ok ? WORTH[step(x.ms)] : 0) });
    }
  },
};
