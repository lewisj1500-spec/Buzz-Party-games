// Shared steps for quiz rounds: put a question up, collect answers, reveal and score. Rounds add their own twist around these.
import { questionBoard, el, token } from '../../tv/kit.js';
import { clamp } from '../../shared/util.js';
import { deal } from '../questions.js';

/** chance that a bot knows it: skill nudged by difficulty */
export const knows = (p, d = 2) => Math.random() < clamp(p.skill + (2 - d) * 0.12, 0.12, 0.95);
/**
 * o: { tall: answers in one column on the left, for sets that need the full height; extra: a node that goes up with the board;
 *   q (question object with q, a, w, d, cat, fact), options?, right?, ms = 12000, n, of, art, to?: who may answer, read?: ms before answers open, timer?, until?, music? (bed instead of 'think'), musicOpts?, dome?(player) → {label} when the buzzer is an answer too (d = 'dome'), bot?(player) → {after, d} | undefined }
 * → { board, options, right, got: Map(player → {d, ms}) }. Nothing on phones or the TV gives the answer away before reveal().
 */
export async function ask(ctx, o) {
  const dealt = o.options ? o : deal(o.q), options = dealt.options, right = dealt.right, ms = o.ms || 12000;
  await ctx.landed(); ctx.tv.clearMarks(); const board = questionBoard({ q: o.text || o.q.q, options, cat: o.q.cat, n: o.n, of: o.of, art: o.art, hold: true }); if (o.tall) board.node.classList.add('tall'); if (o.extra) board.node.append(o.extra); ctx.screen(board.node); ctx.world.shot('question');
  ctx.look('Read the question'); await ctx.wait(o.read === undefined ? 350 + (o.text || o.q.q).length * 40 : o.read); board.open(); ctx.music(o.music || 'think', o.musicOpts);
  const got = await ctx.ask({ w: 'pad', to: o.to, p: (pl) => ({ dome: (o.dome && o.dome(pl)) || undefined, bars: [0, 1, 2, 3].map((i) => (options[i] === undefined ? null : { text: options[i] })), note: typeof o.note === 'function' ? o.note(pl) : o.note }), ms, until: o.until, timer: o.timer, ok: (p, d) => (d === 'dome' ? !!(o.dome && o.dome(p)) : d >= 0 && d < options.length),
    onAnswer: (p, a, map) => { ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); if (o.onAnswer) o.onAnswer(p, a, map); },
    bot: (p) => (o.bot && o.bot(p)) || ({ after: 1200 + Math.random() * ms * (0.75 - p.skill * 0.4), d: knows(p, o.q.d) ? right : (right + 1 + Math.floor(Math.random() * (options.length - 1))) % options.length }) });
  if (!o.until) await second(ctx, { board, options, right, got, d: o.q.d });
  return { board, options, right, got, ms };
}
/** 'Second chance', won in the jungle: whoever holds it and got it wrong may choose again from what is left, without the bonus for speed */
async function second(ctx, { board, options, right, got, d }) {
  const who = ctx.players.filter((p) => ctx.prize(p) === 'second' && got.has(p) && got.get(p).d !== right); if (!who.length) return; const LIMIT = 5000;
  ctx.sfx('steal'); const card = el('div.qfact', el('div.chip', { style: { background: 'none', boxShadow: 'none', margin: 0 } }, token(who[0]), who.map((p) => p.name).join(' & ')), 'Not that one. Second chance.'); board.node.append(card); for (const p of who) { ctx.spend(p, 'Second chance'); ctx.fx(p, 'turn'); }
  const was = new Map(who.map((p) => [p, got.get(p).d])), again = await ctx.ask({ w: 'pad', to: who, ms: LIMIT, p: (p) => ({ bars: options.map((text, i) => ({ text, off: i === was.get(p) })), note: 'Not that one. Choose again' }), ok: (p, x) => x >= 0 && x < options.length && x !== was.get(p), onAnswer: (p) => { ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); },
    bot: (p) => ({ after: 900 + Math.random() * 2000, d: knows(p, d) ? right : options.map((_, i) => i).filter((i) => i !== was.get(p))[Math.floor(Math.random() * (options.length - 1))] }) });
  for (const [p, a] of again) got.set(p, { d: a.d, ms: 60000 }); card.remove();
}
/** Show the answer. score(player, answer|undefined, good) → points to award. Returns the players who got it right, fastest first. */
export async function reveal(ctx, a, { q, score, to, hold = 2200, streaks = true, keepMusic } = {}) {
  const who = to || ctx.players, good = [...a.got].filter(([, x]) => x.d === a.right).map(([p]) => p);
  if (!keepMusic) ctx.music(null); ctx.world.cue('reveal', { ms: 350 }); await ctx.wait(350); const joke = hold >= 1500 && !(ctx.joked && Math.random() < 0.6) && await remark(ctx, a, who, good); ctx.joked = joke; a.board.reveal(a.right, { fact: joke ? '' : q.fact, picks: a.got }); /* a fact or a joke: one thing at a time */ ctx.sfx('reveal'); ctx.sfx(good.length ? 'right' : 'wrong', { delay: 0.25 }); ctx.world.cue(good.length ? 'right' : 'wrong'); if (ctx.world.name !== 'studio') ctx.world.cue(good.length ? 'applause' : 'gasp');
  for (const p of who) {
    const x = a.got.get(p), ok = good.includes(p), s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); s.fastest = Math.min(s.fastest, x.ms); } else s.streak = 0;
    let pts = score ? score(p, x, ok) || 0 : 0; if (ok && streaks && s.streak >= 3) pts += 100; pts = pts ? ctx.award(p, pts) : 0;
    ctx.tv.mark(p, ok ? 'good' : 'bad'); ctx.fx(p, ok ? 'good' : 'bad'); ctx.view('look', { good: ok, pts: pts || undefined, text: ok ? (s.streak >= 3 && streaks ? `${s.streak} in a row!` : 'Correct!') : x ? 'Not this time' : 'Too slow', right: a.right, bars: a.options }, p);
  }
  await ctx.wait(hold); if (joke) await ctx.landed(); return good;
}
/** What the host makes of the answers, if anything: whoever stands out comes first. → is he going to say something? */
function remark(ctx, a, who, good) {
  const n = who.length, any = (l) => l[Math.floor(Math.random() * l.length)], got = (p) => a.got.get(p), bad = who.filter((p) => a.got.has(p) && !good.includes(p)), none = who.filter((p) => !a.got.has(p)), o = { wait: false }, first = [...a.got.keys()][0], limit = a.ms || 12000;
  const hot = good.find((p) => p.stats.streak === 3), rash = bad.find((p) => p === first && got(p).ms < 3200), slow = bad.find((p) => got(p).ms > limit * 0.8 && got(p).ms <= limit + 100); // streak counts from before this question
  if (hot) return ctx.line('streak', { p: hot }, o); if (!a.got.size) return ctx.line('noanswer', {}, o); if (!good.length && bad.length === n && n > 1) return ctx.line(n > 2 && new Set(bad.map((p) => got(p).d)).size === 1 ? 'herd' : 'allwrong', {}, o);
  if (good.length === n && n > 2) return ctx.line('allright', {}, o); if (good.length === 1 && n > 2) return ctx.line('lone', { p: good[0] }, o); if (rash) return ctx.line('early', { p: rash }, o); if (slow) return ctx.line('late', { p: slow }, o); if (none.length === 1 && n > 1) return ctx.line('noanswer', { p: none[0] }, o);
  if (Math.random() < 0.45) return false; return bad.length && Math.random() < 0.65 ? ctx.line('wrong', { p: any(bad) }, o) : good.length ? ctx.line('right', { p: any(good) }, o) : false;
}
/** Final round: the finishing order decides the show. groups best first, ties share. */
export function crown(ctx, groups) { const all = ctx.players, top = Math.max(0, ...all.map((p) => p.score)), n = all.length; let k = 0; for (const g of groups) { for (const p of g) ctx.award(p, top + 200 * (n - k) - p.score); k += g.length; } }
