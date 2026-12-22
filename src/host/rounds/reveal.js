// Slow Reveal: four answers from the start, five clues one at a time. One go each, worth less with every clue. From question 3 whoever has locked in may shove a rival down a clue.
import { reveal } from './_quiz.js';
import { deal } from '../questions.js';
import { el, fmt, questionBoard, stageBanner } from '../../tv/kit.js';
import { sign, closeUp } from './_drama.js';
import { hoists } from '../../scene/games/reveal.js';

const EVERY = 3600, WORTH = [1000, 800, 600, 400, 200], QS = 4, LATE = 350, MISS = 500; // LATE: seeing a clue is not the same moment as it being sent to the TV
export const step = (ms, n = 5) => Math.max(0, Math.min(n - 1, Math.floor((ms - LATE) / EVERY)));
export default {
  id: 'reveal', name: 'Slow Reveal', kind: 'quiz', min: 1, secs: 130, how: ['One answer each. Clues keep coming.', 'Answer sooner and it’s worth more.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'clues', n: QS, level: ctx.game.settings.level }), hoist = hoists(ctx);
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i], { options, right } = deal(q), n = q.clues.length, ms = EVERY * n + 800, last = i === qs.length - 1 && i > 0, shoving = i >= 2 && ctx.players.length > 1, k2 = last ? 2 : 1, down = new Map(), low = (p) => down.get(p) || 0;
      ctx.tv.clearMarks(); hoist.reset(); if (last || i === 2) { hoist.front(); sign(ctx, last ? 'The last mystery' : 'Watch your back'); ctx.world.cue('gasp'); await stageBanner(ctx, last ? 3 : 2, last ? 'Double points. Misses cost 500' : 'Lock in, then shove somebody'); hoist.reset(); }
      const value = (p, t) => WORTH[Math.min(n - 1, step(t, n) + low(p))] * k2;
      const worth = el('div', { style: { fontSize: '64px', lineHeight: '70px', color: '#ffd84a' } }), past = el('div', { style: { fontSize: '30px', lineHeight: '32px', marginTop: '6px' } });
      const side = el('div.plate', { style: { position: 'absolute', left: '1236px', top: '272px', width: '434px', maxHeight: '392px', overflow: 'hidden', padding: '10px 22px 14px' } }, worth, past);
      const board = questionBoard({ q: 'Who or what am I?', options, cat: q.cat, n: i + 1, of: qs.length }), box = board.node.querySelector('.qboard'); board.node.append(side); ctx.screen(board.node);
      let at = -1; const locked = new Set(), hands = [];
      const clue = (k) => { // may be called late or twice; always catches up
        while (at < k) { at++; if (at) { past.prepend(el('div', { style: { padding: '5px 0', borderTop: '2px solid rgba(255,255,255,.18)' } }, `${at}. ${q.clues[at - 1]}`)); const who = hoist.drop(); if (who.length) ctx.sfx('boing', { pitch: 1.3 - at * 0.12 }); } }
        box.textContent = q.clues[at]; box.classList.toggle('long', q.clues[at].length > 60); worth.textContent = `${fmt(WORTH[at] * k2)} points`; ctx.sfx(at ? 'step' : 'reveal', { pitch: 1 + at * 0.12 }); };
      /** locked in with time to spare: one shove, at anybody still thinking */
      const shove = (p) => {
        const rivals = ctx.players.filter((x) => x !== p); let used = false; const bars = () => [0, 1, 2, 3].map((k) => (rivals[k] ? { text: rivals[k].name, off: used || locked.has(rivals[k]) } : null));
        const h = ctx.open({ w: 'pad', to: [p], p: { dome: false, bars: bars(), note: 'Locked in! Shove a rival', multi: true }, input: (_, kind, d) => {
          const r = rivals[d]; if (used || kind === 'release' || !r || locked.has(r) || !ctx.players.includes(r)) return; used = true; down.set(r, low(r) + 1); hoist.shove(p, r); ctx.sfx('steal', { player: p.look }); ctx.sfx('boing', { delay: 0.15, pitch: 0.7 }); ctx.fx(r, 'bad'); ctx.world.cue('laugh'); ctx.tv.say(`${p.name} shoves ${r.name} down a clue!`); h.set(p, { dome: false, bars: bars(), note: `You shoved ${r.name}!`, multi: true }); },
          bot: async (_, emit, wait) => { await wait(700 + Math.random() * 2000); const open = rivals.map((r, k) => k).filter((k) => !locked.has(rivals[k])); if (open.length && Math.random() < 0.8) emit('press', open[Math.floor(Math.random() * open.length)]); } });
        h.redraw = () => h.set(p, { dome: false, bars: bars(), note: used ? 'Nicely shoved!' : 'Locked in! Shove a rival', multi: true }); hands.push(h);
      };
      worth.textContent = `${fmt(WORTH[0] * k2)} points`; ctx.look('Watch for clues'); await ctx.wait(1500); ctx.music('think'); clue(0);
      const off = ctx.raf((_, t) => { const k = Math.min(n - 1, Math.floor(t / EVERY)); if (k > at) clue(k); });
      let got; try {
        got = await ctx.ask({ w: 'pad', p: { bars: options.map((t) => ({ text: t })), note: last ? `One go! A miss costs ${MISS}` : 'One go!' }, ms, ok: (p, d) => d >= 0 && d < options.length,
          onAnswer: (p, a) => { ctx.tv.mark(p, 'in'); locked.add(p); hoist.lock(p); ctx.sfx('lock', { player: p.look }); for (const h of hands) h.redraw(); if (shoving && locked.size < ctx.players.length) shove(p); else ctx.view('look', { text: `Locked in for ${fmt(value(p, a.ms))}` }, p); },
          bot: (p) => { const k = Math.min(n - 1, Math.floor(Math.random() * 2.2 + (1 - p.skill) * 3)), ok = Math.random() < 0.35 + k * 0.14 + p.skill * 0.25; return { after: k * EVERY + 900 + Math.random() * 2400, d: ok ? right : (right + 1 + Math.floor(Math.random() * 3)) % 4 }; } });
      } finally { off(); for (const h of hands) h.close(); }
      const show = board.reveal; board.reveal = (r, o) => { side.remove(); box.textContent = q.clues[n - 1]; for (const p of ctx.players) { const x = got.get(p); if (x && x.d === r) hoist.win(p); else hoist.crash(p); } return show(r, o); }; ctx.tv.say('');
      const good = await reveal(ctx, { board, options, right, got }, { q, hold: 2700, score: (p, x, ok) => (ok ? value(p, x.ms) : last && x ? -MISS : 0) });
      // the sharpest of all, or the soggiest, up close
      const p = good.filter((x) => ctx.players.includes(x))[0]; if (p) { const k = step(got.get(p).ms, n) + 1; hoist.close(p); await closeUp(ctx, p, 'right', `${p.name} knew at clue ${k}!`, `${fmt(value(p, got.get(p).ms))} points${low(p) ? ', even after a shove' : ''}`, 1600); }
      else if (ctx.players.length) { const x = ctx.players[Math.floor(Math.random() * ctx.players.length)]; hoist.close(x); await closeUp(ctx, x, 'wrong', 'Nobody knew!', `It was ${q.a}`, 1600); }
    }
    ctx.tv.clearMarks();
  },
};
