// Shared by the studio floor rounds: a question with an optional daring dome, and picking a rival by name.
import { questionBoard, el, token, ANSWERS, shape } from '../../tv/kit.js';
import { deal } from '../questions.js';
import { knows } from './_quiz.js';

export const here = (p) => !p.gone && (p.up || p.bot);
/**
 * Many presses per player until each is finished. o: { ms, p(player) → pad props, press(player, id, at, handle) → true when finished, bot, to, quick (no lingering) }
 * Resolves to the Set of finished players when everyone here is finished or time is up (late packets still count for a moment).
 */
export async function gather(ctx, { ms, p, press, bot, to, timer = true, enough }) {
  const done = new Set(), t0 = ctx.t(), h = ctx.open({ w: 'pad', p, bot, to, input: (pl, k, id, at) => { if (k === 'press' && !done.has(pl) && at <= ms + 60 && press(pl, id, at, h)) done.add(pl); } }), bar = timer ? ctx.tv.timer(ms / ctx.k, ctx.clock) : null;
  try { while (ctx.t() - t0 < ms + 350) { await ctx.wait(100); if (enough ? enough(done) : done.size && [...h.who].every((x) => done.has(x) || !here(x))) break; } await ctx.wait(200); } finally { if (bar) bar.stop(); h.close(); } return done;
}
/**
 * o: { q, n, of, ms = 8000, floor (gets the board), start() (staging, called once the board is up), note(p), dome: {label, armed} (press before answering to dare), onArm(p), onAnswer(p) }
 * → { board, options, right, got: Map(player → {d, ms}) in press order, armed: Set }
 */
export async function quiz(ctx, o) {
  const q = o.q, tf = q.type === 'tf', dealt = tf ? { options: ['True', 'False'], right: q.a ? 0 : 1 } : deal(q), { options, right } = dealt, text = tf ? 'True or false? ' + q.q : q.q, ms = o.ms || 8000, got = new Map(), armed = new Set();
  ctx.tv.clearMarks(); const board = questionBoard({ q: text, options, cat: q.cat, n: o.n, of: o.of, hold: true }); o.floor.screen(board.node); if (o.start) o.start(board); ctx.look('Read the question'); await ctx.wait(500 + q.q.length / 18 * 1000); board.open(); ctx.music('think');
  const props = (p) => { const a = got.get(p); return { multi: true, dome: o.dome && !a && !armed.has(p) ? { label: o.dome.label } : false, bars: [0, 1, 2, 3].map((i) => (options[i] === undefined ? null : { text: options[i], tag: a && a.d === i ? '✓' : undefined })), picked: a ? [a.d] : [], locked: !!a, note: armed.has(p) ? o.dome.armed : o.note ? o.note(p) : undefined }; };
  await gather(ctx, { ms, p: props,
    press(p, id, at, h) {
      if (id === 'dome') { if (o.dome && !armed.has(p)) { armed.add(p); ctx.sfx('buzz', { player: p.look }); if (o.onArm) o.onArm(p); h.set(p, props(p)); } return false; }
      if (!(id >= 0 && id < options.length)) return false; got.set(p, { d: id, ms: at }); ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); if (o.onAnswer) o.onAnswer(p); h.set(p, props(p)); return true;
    },
    async bot(p, emit, wait) { const know = knows(p, q.d), after = 1100 + Math.random() * ms * (0.7 - p.skill * 0.4); await wait(after * 0.7); if (o.dome && Math.random() < (know ? 0.45 + p.skill * 0.4 : 0.35 - p.skill * 0.25)) emit('press', 'dome'); await wait(after * 0.3); emit('press', know ? right : (right + 1 + Math.floor(Math.random() * (options.length - 1))) % options.length); },
  });
  return { board, options, right, got: new Map([...got].sort((a, b) => a[1].ms - b[1].ms)), armed };
}
export const headline = (text) => el('div.qboard', { style: { height: '130px' } }, text);
/** a player on an answer bar, for choosing somebody */
const card = (p, i, extra) => el('div', { className: `opt c${i}`, style: { width: '700px' } }, shape(i), token(p, 72), el('span', { style: { marginLeft: '20px' } }, p.name), extra !== undefined ? el('em', { style: { marginLeft: 'auto', fontStyle: 'normal', fontSize: '40px' } }, extra) : null);
/** who chooses one rival from list. o: { title, note, wait (what the others read), extra(p), ms, best(list) for robots, dome: {label, bot: chance} for a way out } → player, 'dome' or null */
export async function choose(ctx, floor, who, list, o) {
  list = list.filter((p) => !p.gone).slice(0, 4); if (!list.length || !here(who)) return null; const cards = list.map((p, i) => card(p, i, o.extra ? o.extra(p) : undefined)), box = el('div', { style: { position: 'absolute', left: '80px', top: '210px' } }, cards), head = headline(o.title);
  floor.blank(head, box); if (o.others) o.others(); else ctx.look(o.wait || `${who.name} is choosing…`, ctx.players.filter((p) => p !== who)); ctx.fx(who, 'turn'); ctx.music('wager');
  const got = await ctx.ask({ w: 'pad', to: who, ms: o.ms || 5000, p: { note: o.note, dome: o.dome ? { label: o.dome.label } : false, bars: ANSWERS.map((_, i) => (list[i] ? { text: list[i].name } : null)) }, ok: (p, d) => (d === 'dome' ? !!o.dome : !!list[d] && !list[d].gone), bot: () => ({ after: 800 + Math.random() * 1300, d: o.dome && Math.random() < o.dome.bot ? 'dome' : o.best && Math.random() < 0.3 + who.skill * 0.5 ? list.indexOf(o.best(list)) : Math.floor(Math.random() * list.length) }) });
  const x = got.get(who); if (x && x.d === 'dome') { ctx.music(null); cards.forEach((c) => { c.style.opacity = 0.2; }); ctx.sfx('lock', { player: who.look }); await ctx.wait(350); return 'dome'; } const left = list.filter((p) => !p.gone), hit = x ? list[x.d] : left[Math.floor(Math.random() * left.length)]; ctx.music(null); if (!hit || hit.gone) return null; cards.forEach((c, i) => { c.style.opacity = list[i] === hit ? 1 : 0.2; }); ctx.sfx('lock', { player: who.look }); await ctx.wait(350); return hit;
}
/** the statistics every quiz question keeps */
export function tally(p, ok, ms) { const s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); if (ms) s.fastest = Math.min(s.fastest, ms); } else s.streak = 0; }
export const richest = (list) => list.reduce((a, b) => (b.score > a.score ? b : a));
