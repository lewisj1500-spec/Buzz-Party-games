// Shared steps for quiz rounds: put a question up, collect answers, reveal and score. Rounds add their own twist around these.
import { questionBoard } from '../../tv/kit.js';
import { clamp } from '../../shared/util.js';
import { deal } from '../questions.js';

/** chance that a bot knows it: skill nudged by difficulty */
export const knows = (p, d = 2) => Math.random() < clamp(p.skill + (2 - d) * 0.12, 0.12, 0.95);
/**
 * o: { q (question object with q, a, w, d, cat, fact), options?, right?, ms = 12000, n, of, art, to?: who may answer, read?: ms before answers open, timer?, until?, music? (bed instead of 'think'), musicOpts?, dome?(player) → {label} when the buzzer is an answer too (d = 'dome'), bot?(player) → {after, d} | undefined }
 * → { board, options, right, got: Map(player → {d, ms}) }. Nothing on phones or the TV gives the answer away before reveal().
 */
export async function ask(ctx, o) {
  const dealt = o.options ? o : deal(o.q), options = dealt.options, right = dealt.right, ms = o.ms || 12000;
  ctx.tv.clearMarks(); const board = questionBoard({ q: o.text || o.q.q, options, cat: o.q.cat, n: o.n, of: o.of, art: o.art, hold: true }); ctx.screen(board.node); ctx.world.shot('question');
  ctx.look('Read the question'); await ctx.wait(o.read === undefined ? 350 + (o.text || o.q.q).length * 40 : o.read); board.open(); ctx.music(o.music || 'think', o.musicOpts);
  const got = await ctx.ask({ w: 'pad', to: o.to, p: (pl) => ({ dome: (o.dome && o.dome(pl)) || undefined, bars: [0, 1, 2, 3].map((i) => (options[i] === undefined ? null : { text: options[i] })), note: typeof o.note === 'function' ? o.note(pl) : o.note }), ms, until: o.until, timer: o.timer, ok: (p, d) => (d === 'dome' ? !!(o.dome && o.dome(p)) : d >= 0 && d < options.length),
    onAnswer: (p, a, map) => { ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); if (o.onAnswer) o.onAnswer(p, a, map); },
    bot: (p) => (o.bot && o.bot(p)) || ({ after: 1200 + Math.random() * ms * (0.75 - p.skill * 0.4), d: knows(p, o.q.d) ? right : (right + 1 + Math.floor(Math.random() * (options.length - 1))) % options.length }) });
  return { board, options, right, got };
}
/** Show the answer. score(player, answer|undefined, good) → points to award. Returns the players who got it right, fastest first. */
export async function reveal(ctx, a, { q, score, to, hold = 2200, streaks = true, keepMusic } = {}) {
  const who = to || ctx.players, good = [...a.got].filter(([, x]) => x.d === a.right).map(([p]) => p);
  if (!keepMusic) ctx.music(null); ctx.world.cue('reveal', { ms: 350 }); await ctx.wait(350); a.board.reveal(a.right, { fact: q.fact, picks: a.got }); ctx.sfx('reveal'); ctx.sfx(good.length ? 'right' : 'wrong', { delay: 0.25 }); ctx.world.cue(good.length ? 'right' : 'wrong'); if (ctx.world.name !== 'studio') ctx.world.cue(good.length ? 'applause' : 'gasp');
  for (const p of who) {
    const x = a.got.get(p), ok = good.includes(p), s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); s.fastest = Math.min(s.fastest, x.ms); } else s.streak = 0;
    let pts = score ? score(p, x, ok) || 0 : 0; if (ok && streaks && s.streak >= 3) pts += 100; pts = pts ? ctx.award(p, pts) : 0;
    ctx.tv.mark(p, ok ? 'good' : 'bad'); ctx.fx(p, ok ? 'good' : 'bad'); ctx.view('look', { good: ok, pts: pts || undefined, text: ok ? (s.streak >= 3 && streaks ? `${s.streak} in a row!` : 'Correct!') : x ? 'Not this time' : 'Too slow', right: a.right, bars: a.options }, p);
  }
  const hot = good.find((p) => p.stats.streak === 4), bank = hot ? 'streak' : !good.length && a.got.size ? 'allwrong' : good.length === who.length && who.length > 2 ? 'allright' : good.length ? 'right' : 'wrong';
  if (hot || bank.startsWith('all') || Math.random() < 0.55) ctx.line(bank, { p: hot }, { wait: false });
  await ctx.wait(hold); return good;
}
/** Final round: the finishing order decides the show. groups best first, ties share. */
export function crown(ctx, groups) { const all = ctx.players, top = Math.max(0, ...all.map((p) => p.score)), n = all.length; let k = 0; for (const g of groups) { for (const p of g) ctx.award(p, top + 200 * (n - k) - p.score); k += g.length; } }
