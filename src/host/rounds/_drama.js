// Shared by the studio specials: a slab with one line, a quick answer, toys for those who are out.
import { el } from '../../tv/kit.js';
import { Knockout } from './_mini.js';

/** never broken inside a name */
export const names = (ps) => ps.map((p) => p.name.replace(/ /g, '\u00a0')).join(', ').replace(/, ([^,]*)$/, ' & $1');
/** one line, nothing else in the way of the stage */
export function sign(ctx, head, sub, ...more) { ctx.tv.say(''); const n = el('div.fill', el('div.mid.sign', el('h2', head), sub ? el('p', sub) : null), ...more); ctx.screen(n); return n; }
/** the answer, fast: board, sounds, statistics. No points and no host, for rounds where something bigger moves. Returns who was right, quickest first */
export async function answer(ctx, a, who, hold = 1200) {
  const good = [...a.got].filter(([, x]) => x.d === a.right).map(([p]) => p); a.board.reveal(a.right, { picks: a.got }); ctx.sfx('reveal'); ctx.sfx(good.length ? 'right' : 'wrong', { delay: 0.15 }); ctx.world.cue(good.length ? 'applause' : 'gasp');
  for (const p of who) { const x = a.got.get(p), ok = good.includes(p), s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); s.fastest = Math.min(s.fastest, x.ms); } else s.streak = 0; if (x) ctx.fx(p, ok ? 'good' : 'bad'); }
  ctx.view('look', (p) => ({ good: good.includes(p), text: good.includes(p) ? 'Correct!' : a.got.has(p) ? 'Not this time' : 'Too slow', right: a.right, mine: (a.got.get(p) || {}).d, bars: a.options }), who); if (hold) await ctx.wait(hold); return good;
}

/** for people who are out: their handset stays a toy, and press(p) makes their character heckle. add(p) when they go; call again() after anything that puts a new screen on every phone */
export function toys(ctx, press) {
  const all = new Map(), pad = Knockout.toy;
  return { add(p) { let last = -999; if (!all.has(p)) all.set(p, ctx.open({ w: 'pad', to: [p], p: pad, input(q, k, d, ms) { if (k !== 'press' || ms - last < 250) return; last = ms; press(q); ctx.sfx('bubble', { player: q.look, vol: 0.3 }); }, async bot(q, emit, wait) { for (;;) { await wait(900 + Math.random() * 3500); emit('press', 'dome'); } } })); }, again() { for (const [p, h] of all) if (!p.gone) h.set(p, pad); }, close() { for (const h of all.values()) h.close(); } };
}
