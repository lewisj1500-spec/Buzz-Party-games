// Shared by the studio floor rounds: a question on a moving stage, and the presses that go with it.
import { questionBoard } from '../../tv/kit.js';
import { deal } from '../questions.js';
import { knows } from './_quiz.js';

export const here = (p) => !p.gone && (p.up || p.bot);
/** time to read something aloud in your head before the answers open */
export const reading = (text) => 350 + text.length * 45;
/**
 * Many presses per player until each is finished. o: { ms, p(player) → pad props, press(player, id, at, handle) → true when finished, bot, to }
 * Resolves to the Set of finished players when everyone here is finished or time is up (late packets still count for a moment).
 */
export async function gather(ctx, { ms, p, press, bot, to, timer = true }) {
  const done = new Set(), t0 = ctx.t(), h = ctx.open({ w: 'pad', p, bot, to, input: (pl, k, id, at) => { if (k === 'press' && !done.has(pl) && at <= ms + 60 && press(pl, id, at, h)) done.add(pl); } }), bar = timer ? ctx.tv.timer(ms / ctx.k, ctx.clock) : null;
  try { while (ctx.t() - t0 < ms + 250) { await ctx.wait(50); if (done.size && [...h.who].every((x) => done.has(x) || !here(x))) break; } await ctx.wait(100); } finally { if (bar) bar.stop(); h.close(); } return done;
}
/**
 * o: { q, n, of, ms = 7000, floor (gets the board), start() (staging, called once the board is up), open() (called as the answers open), onAnswer(p) }
 * → { board, options, right, got: Map(player → {d, ms}) in press order }, ready for reveal() of _quiz.js
 */
export async function quiz(ctx, o) {
  const q = o.q, tf = q.type === 'tf', dealt = tf ? { options: ['True', 'False'], right: q.a ? 0 : 1 } : deal(q), { options, right } = dealt, text = tf ? 'True or false? ' + q.q : q.q, ms = o.ms || 7000, got = new Map();
  ctx.tv.clearMarks(); const board = questionBoard({ q: text, options, cat: q.cat, n: o.n, of: o.of, hold: true }); o.floor.screen(board.node); if (o.start) o.start(); ctx.look('Read the question'); await ctx.wait(reading(text)); board.open(); ctx.music('think'); if (o.open) o.open(ms);
  const props = (p) => { const a = got.get(p); return { multi: true, dome: false, bars: [0, 1, 2, 3].map((i) => (options[i] === undefined ? null : { text: options[i], tag: a && a.d === i ? '✓' : undefined })), picked: a ? [a.d] : [], locked: !!a }; };
  await gather(ctx, { ms, p: props,
    press(p, id, at, h) { if (!(id >= 0 && id < options.length)) return false; got.set(p, { d: id, ms: at }); ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); if (o.onAnswer) o.onAnswer(p); h.set(p, props(p)); return true; },
    async bot(p, emit, wait) { const know = knows(p, q.d); await wait(900 + Math.random() * ms * (0.6 - p.skill * 0.35)); emit('press', know ? right : (right + 1 + Math.floor(Math.random() * (options.length - 1))) % options.length); },
  });
  return { board, options, right, got: new Map([...got].sort((a, b) => a[1].ms - b[1].ms)) };
}
