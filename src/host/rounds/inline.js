// Four things, one right order: press the colours first to last. The dome clears until the fourth press locks it.
import { questionBoard, el } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { knows } from './_quiz.js';
import { Parcels } from '../../scene/games/inline.js';

/**
 * Many presses per player until each is finished. o: { ms, p(player) → pad props, press(player, id, at, handle) → true when finished, bot }
 * Resolves when everyone here is finished or time is up (late packets still count for a moment). Resolves to the Set of finished players.
 */
export async function gather(ctx, { ms, p, press, bot }) {
  const done = new Set(), t0 = ctx.t(), h = ctx.open({ w: 'pad', p, bot, input: (pl, k, id, at) => { if (k === 'press' && !done.has(pl) && at <= ms + 60 && press(pl, id, at, h)) done.add(pl); } }), bar = ctx.tv.timer(ms / ctx.k, ctx.clock);
  try { while (ctx.t() - t0 < ms + 350) { await ctx.wait(100); if (done.size && [...h.who].every((x) => done.has(x) || x.gone || (!x.up && !x.bot))) break; } await ctx.wait(350); } finally { bar.stop(); h.close(); }
  return done;
}

const EACH = 200, ALL = 200;
export default {
  id: 'inline', name: 'In Order', kind: 'quiz', min: 1, secs: 110, how: ['Press the colours from first to last.', 'The buzzer clears your pile until number four.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'order', n: 3, level: ctx.game.settings.level }), pit = new Parcels(ctx);
    try {
      for (let n = 0; n < qs.length; n++) {
        const q = qs[n]; let idx; do idx = shuffle([0, 1, 2, 3]); while (idx.every((v, i) => v === i)); // never show it already solved
        const options = idx.map((i) => q.items[i]), right = [0, 1, 2, 3].map((k) => idx.indexOf(k)), rule = q.q.split(':')[1] || '', note = rule ? rule.trim().replace(/^./, (c) => c.toUpperCase()) : 'First to last', order = new Map();
        ctx.tv.clearMarks(); const board = questionBoard({ q: q.q, options, cat: q.cat, n: n + 1, of: qs.length, hold: true }); pit.screen(board.node); pit.start(!n); ctx.look('Read the question'); await ctx.wait(900 + q.q.length / 18 * 1000); board.open(); ctx.music('think');
        const props = (p) => { const l = order.get(p) || []; return { multi: true, dome: l.length && l.length < 4 ? { label: 'Clear' } : false, bars: options.map((text) => ({ text })), picked: l, locked: l.length === 4, note: l.length === 4 ? 'Locked in' : note }; };
        await gather(ctx, { ms: 18000, p: props,
          press(p, id, at, h) {
            let l = order.get(p) || []; if (id === 'dome') { if (!l.length) return false; order.set(p, []); pit.kick(p); ctx.sfx('swoosh', { player: p.look }); h.set(p, props(p)); return false; }
            if (!(id >= 0 && id < 4) || l.includes(id)) return false; l = [...l, id]; order.set(p, l); pit.drop(p); ctx.sfx(l.length === 4 ? 'lock' : 'pop', { player: p.look, pitch: 0.9 + l.length * 0.12 }); if (l.length === 4) ctx.tv.mark(p, 'in'); h.set(p, props(p)); return l.length === 4;
          },
          async bot(p, emit, wait) { const l = right.slice(); if (!knows(p, q.d)) { const a = Math.floor(Math.random() * 3); [l[a], l[a + 1]] = [l[a + 1], l[a]]; if (Math.random() < 0.4) l.reverse(); } await wait(2200 + Math.random() * 5000); for (const b of l) { await wait(450 + Math.random() * 1100); emit('press', b); } },
        });
        // reveal: the list sorts itself, one place at a time, and each layer of the piles shows its colour
        ctx.music(null); ctx.look('Here is the right order'); await ctx.wait(400); const top = board.opts.map((o) => o.offsetTop), at = [0, 1, 2, 3]; board.tags(options.map((_, i) => q.vals[idx[i]])); const vals = board.opts.map((o) => o.querySelector('em')); vals.forEach((v) => { if (v) v.style.opacity = 0; });
        for (let k = 0; k < 4; k++) {
          const i = right[k], from = at.indexOf(i); at.splice(from, 1); at.splice(k, 0, i); at.forEach((o, slot) => { board.opts[o].style.transform = `translateY(${top[slot] - top[o]}px)`; }); await ctx.wait(330);
          if (vals[i]) vals[i].style.opacity = 1; ctx.sfx('step', { pitch: 1 + k * 0.15 }); pit.uncover(k, i, order); await ctx.wait(620);
        }
        if (q.fact) board.node.append(el('div.qfact', q.fact)); await ctx.wait(2300);
        // then the floor to themselves: whole piles get climbed
        pit.blank(); pit.cam(3.4, 14); let any = false; for (const p of ctx.players) {
          const l = order.get(p) || [], hits = l.filter((b, k) => b === right[k]).length, all = hits === 4, s = p.stats; s.asked++; if (all) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0; any = any || hits > 0;
          const pts = hits ? ctx.award(p, hits * EACH + (all ? ALL : 0)) : 0; ctx.tv.mark(p, all ? 'good' : hits ? '' : 'bad'); ctx.fx(p, all ? 'good' : hits ? 'tick' : 'bad'); ctx.view('look', { good: all || (hits ? undefined : false), pts: pts || undefined, text: all ? 'All four!' : hits ? `${hits} in the right place` : l.length ? 'All in a muddle' : 'No parcels!' }, p);
          const a = ctx.world.actor(p); pit.tag(p, `${hits}/4`, null, { y: all ? 330 : 470, size: all ? 80 : 60 }); if (all) pit.climb(p); else if (a) a.play(hits ? 'idle' : 'sad').face(hits ? 'happy' : 'sad');
        }
        ctx.sfx(any ? 'right' : 'wrong'); ctx.world.cue(any ? 'applause' : 'gasp'); await ctx.wait(2600);
      }
    } finally { pit.end(); }
  },
};
