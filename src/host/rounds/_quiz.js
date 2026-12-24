// Shared steps for quiz rounds: put a question up, collect answers, reveal and score. Rounds add their own twist around these.
import { gags } from '../gags.js';
import { evening } from '../evening.js';
import { questionBoard, el } from '../../tv/kit.js';
import { clamp } from '../../shared/util.js';
import { deal } from '../questions.js';
import { subject, posed } from '../../tv/show.js';
import { directed, thinking, reading, closeOn } from '../../scene/travel.js';

/** what he says before a question, in dirty Vic's evenings: one line, and only then the question, so that nobody has to read and listen. The sober one belongs to the very first question, the later ones to any other */
const asks = async (ctx, o) => { const lv = evening.level; if (evening.night && o.n && (lv === 1 ? o.n === 1 : o.n > 1)) await ctx.line('question', {}, {}); };
/** chance that a bot knows it: skill nudged by difficulty */
export const knows = (p, d = 2) => Math.random() < clamp(p.skill + (2 - d) * 0.12, 0.12, 0.95);
/**
 * o: { tall: answers in one column on the left, for sets that need the full height; extra: a node that goes up with the board;
 *   q (question object with q, a, w, d, cat, fact), options?, right?, ms = 12000 (as at the normal setting: ctx.time() is applied here), open?(ms): called as the answers open, n, of, art, to?: who may answer, read?: ms before answers open, timer?, until?, music? (bed instead of 'think'), musicOpts?, dome?(player) → {label} when the buzzer is an answer too (d = 'dome'), bot?(player) → {after, d} | undefined }
 * → { board, options, right, got: Map(player → {d, ms}), ms: how long they had }. Nothing on phones or the TV gives the answer away before reveal().
 */
export async function ask(ctx, o) {
  const dealt = o.options ? o : deal(o.q), options = dealt.options, right = dealt.right, ms = ctx.time(o.ms || 12000);
  await ctx.landed(); await asks(ctx, o); ctx.tv.clearMarks(); const board = questionBoard({ q: o.text || o.q.q, options, cat: o.q.cat, n: o.n, of: o.of, art: o.art, hold: true }); if (o.tall) board.node.classList.add('tall'); if (o.extra) board.node.append(o.extra); ctx.screen(board.node);
  const w = ctx.world, read = o.read === undefined ? 350 + (o.text || o.q.q).length * 40 : o.read, live = !o.tall && !o.extra && !o.art && directed(w), i = (o.n || 1) - 1; board.live = live; // live: this question is cut like television, see travel.js
  if (!live) w.shot('question'); else if (read < 1200 || !reading(w, i, read + 400)) thinking(w, ctx.players.length, i, ms + read); else { board.node.classList.add('read'); posed(w, o.q.cat, o.text || o.q.q, o.of > 1 ? `Question ${o.n} of ${o.of}` : ''); }
  ctx.look('Read the question'); await ctx.wait(read); if (live && read >= 1200) { subject(w); board.node.classList.remove('read'); thinking(w, ctx.players.length, i, ms + 1500); } board.open(); ctx.music(o.music || 'think', o.musicOpts); if (o.open) o.open(ms);
  const busy = new Set(); for (const p of o.to || ctx.players) ctx.wait(250 + Math.random() * 1700).then(() => { const a = w.actor(p); if (!busy.has(p) && !busy.over && a && !w.busyLine && a.base.name === 'idle') a.play('think').face('think'); }, () => {}); // one after the other gets down to it, until they have answered
  const got = await ctx.ask({ w: 'pad', to: o.to, p: (pl) => ({ dome: (o.dome && o.dome(pl)) || undefined, bars: [0, 1, 2, 3].map((i) => (options[i] === undefined ? null : { text: options[i] })), note: typeof o.note === 'function' ? o.note(pl) : o.note }), ms, until: o.until, timer: o.timer, ok: (p, d) => (d === 'dome' ? !!(o.dome && o.dome(p)) : d >= 0 && d < options.length),
    onAnswer: (p, a, map) => { busy.add(p); ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); if (o.onAnswer) o.onAnswer(p, a, map); },
    bot: (p) => (o.bot && o.bot(p)) || ({ after: 1200 + Math.random() * ms * (0.75 - p.skill * 0.4), grows: true, d: knows(p, o.q.d) ? right : (right + 1 + Math.floor(Math.random() * (options.length - 1))) % options.length }) });
  busy.over = true; if (!o.until) await second(ctx, { board, options, right, got, d: o.q.d });
  return { board, options, right, got, ms };
}
/** 'Second chance', won in the jungle: whoever holds it and got it wrong may choose again from what is left, without the bonus for speed */
async function second(ctx, { board, options, right, got, d }) {
  const who = ctx.players.filter((p) => ctx.prize(p) === 'second' && got.has(p) && got.get(p).d !== right); if (!who.length) return; const LIMIT = ctx.time(5000);
  // the same picture, but the lights go down on everybody else, and the podium says what is happening
  ctx.sfx('steal'); const card = el('div.qfact', `Not that one. ${names(who)} may choose again.`), w = ctx.world; board.node.append(card); ctx.tv.clearMarks(); w.cue('spot', { player: who[0], ms: LIMIT + 1500 }); for (const p of ctx.players) if (!who.includes(p) && w.set && w.set.mark && w.actor(p)) w.set.mark(w.actor(p), 'dim'); for (const p of who) { ctx.spend(p, 'Second chance'); ctx.fx(p, 'turn'); ctx.tv.tell(p, 'Try again'); ctx.tv.mark(p, 'hot'); const a = w.actor(p); if (a) a.play('think').face('shock'); }
  const was = new Map(who.map((p) => [p, got.get(p).d])), again = await ctx.ask({ w: 'pad', to: who, ms: LIMIT, p: (p) => ({ bars: options.map((text, i) => ({ text, off: i === was.get(p) })), note: 'Not that one. Choose again' }), ok: (p, x) => x >= 0 && x < options.length && x !== was.get(p), onAnswer: (p) => { ctx.tv.tell(p); ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); },
    bot: (p) => ({ after: 900 + Math.random() * 2000, d: knows(p, d) ? right : options.map((_, i) => i).filter((i) => i !== was.get(p))[Math.floor(Math.random() * (options.length - 1))] }) });
  for (const [p, a] of again) got.set(p, { d: a.d, ms: 60000 }); card.remove(); ctx.tv.tell(); w.cue('lights'); for (const p of ctx.players) ctx.tv.mark(p, got.has(p) ? 'in' : '');
}
/** Show the answer. score(player, answer|undefined, good) → points to award. star: whose face we want to see afterwards, if not the quickest. Returns the players who got it right, fastest first. */
export async function reveal(ctx, a, { q, score, to, hold = 2200, streaks = true, keepMusic, star } = {}) {
  const who = to || ctx.players, good = [...a.got].filter(([, x]) => x.d === a.right).map(([p]) => p);
  const live = a.board.live && hold >= 1500 && directed(ctx.world), chat = () => hold >= 1500 && !(ctx.joked && Math.random() < 0.6) && remark(ctx, a, who, good);
  if (!keepMusic) ctx.music(null); ctx.world.cue('reveal', { ms: 350 }); await ctx.wait(350); let joke = !live && await chat(); a.board.reveal(a.right, { fact: joke || live ? '' : q.fact, picks: a.got }); /* a fact or a joke: one thing at a time */ ctx.sfx('reveal'); ctx.sfx(good.length ? 'right' : 'wrong', { delay: 0.25 }); ctx.world.cue(good.length ? 'right' : 'wrong'); if (ctx.world.name !== 'studio') ctx.world.cue(good.length ? 'applause' : 'gasp');
  for (const p of who) {
    const x = a.got.get(p), ok = good.includes(p), s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); s.fastest = Math.min(s.fastest, x.ms); } else s.streak = 0;
    let pts = score ? score(p, x, ok) || 0 : 0; if (ok && streaks && s.streak >= 3) pts += 100; pts = pts ? ctx.award(p, pts) : 0;
    ctx.tv.mark(p, ok ? 'good' : 'bad'); ctx.fx(p, ok ? 'good' : 'bad'); ctx.view('look', { good: ok, pts: pts || undefined, text: ok ? (s.streak >= 3 && streaks ? `${s.streak} in a row!` : 'Correct!') : x ? 'Not this time' : 'Too slow', right: a.right, mine: x ? x.d : undefined, bars: a.options }, p);
  }
  gags.aside(ctx); if (live) { await ctx.wait(1500); joke = await chat(); await faces(ctx, a, who, good, q, joke, star); } else { await ctx.wait(hold); if (joke) await ctx.landed(); } ctx.joked = joke; return good;
}
/** After the answer: the board goes, and we see what it did to people. The one the host talks about, or else whoever was quickest and then somebody who was wrong; one line at the top keeps the answer and the fact. When he speaks to everybody the picture is his (address() in tv/show.js) */
async function faces(ctx, a, who, good, q, joke, star) {
  const here = (l) => l.filter((p) => !p.gone), any = (l) => l[Math.floor(Math.random() * l.length)], bad = here(who.filter((p) => !good.includes(p) && a.got.has(p))), right = here(good), one = joke ? a.about : star && !star.gone ? star : right[0] || any(bad), two = joke ? null : one === star ? any((right.includes(star) ? bad : right)) : right[0] && any(bad), text = q.fact || (right.length ? `${names(right)} got it` : 'Nobody got it'), long = Math.max(two ? 2900 : 2100, Math.min(4000, 900 + text.length * 42));
  const cut = one && !one.gone; a.board.aside(joke ? null : [a.options[a.right], text], cut); ctx.tv.close3(true, joke && !one && (() => subject(ctx.world, q.cat, 'The answer', a.options[a.right])));
  if (cut) /* the board goes with the cut: never five people and no words */ closeOn(ctx.world, one, joke ? 4200 : two ? long * 0.55 + 300 : long + 300); if (joke) { await ctx.wait(1200); await ctx.landed(); return; }
  if (two) { await ctx.wait(long * 0.55); if (!two.gone) closeOn(ctx.world, two, long * 0.45 + 400); await ctx.wait(long * 0.45); } else await ctx.wait(long);
}
const names = (l) => (l.length < 2 ? l.map((p) => p.name).join('') : l.slice(0, -1).map((p) => p.name).join(', ') + ' and ' + l[l.length - 1].name);
/** What the host makes of the answers, if anything: whoever stands out comes first. → is he going to say something? */
function remark(ctx, a, who, good) {
  const n = who.length, any = (l) => l[Math.floor(Math.random() * l.length)], got = (p) => a.got.get(p), bad = who.filter((p) => a.got.has(p) && !good.includes(p)), none = who.filter((p) => !a.got.has(p)), o = { wait: false, signs: a.board.live }, say = (key, p) => { a.about = p || null; return ctx.line(key, p ? { p } : {}, o); }, first = [...a.got.keys()][0], limit = a.ms || 12000;
  const hot = good.find((p) => p.stats.streak === (a.board.live ? 4 : 3)), rash = bad.find((p) => p === first && got(p).ms < 3200), slow = bad.find((p) => got(p).ms > limit * 0.8 && got(p).ms <= limit + 100); // a directed question is talked about after the points are in
  { const own = ctx.game.host.director.tonight('copied').length && n > 2 && bad.find((p) => bad.some((q) => q !== p && got(q).d === got(p).d && got(q).ms < got(p).ms)); if (own) return say('copied', own); }
  if (hot) return say('streak', hot); if (!a.got.size) return say('noanswer'); if (!good.length && bad.length === n && n > 1) return say(n > 2 && new Set(bad.map((p) => got(p).d)).size === 1 ? 'herd' : 'allwrong');
  if (good.length === n && n > 2) return say('allright');
  { const own = [good.length && 'right', bad.length && 'wrong'].filter((k) => k && ctx.game.host.director.tonight(k).length); if (own.length && Math.random() < 0.8) { const k = any(own); return say(k, any(k === 'right' ? good : bad)); } } // what he has to say tonight and at no other time (content/evenings.js)
  if (good.length === 1 && n > 2) return say('lone', good[0]); if (rash) return say('early', rash); if (slow) return say('late', slow); if (none.length === 1 && n > 1) return say('noanswer', none[0]);
  if (Math.random() < 0.45) return false; return bad.length && Math.random() < 0.65 ? say('wrong', any(bad)) : good.length ? say('right', any(good)) : false;
}
