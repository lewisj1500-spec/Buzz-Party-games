// Tall Tales. A true, unlikely sentence with a gap. Everybody types something false to fill it; then all the endings go up together and everybody looks for the true one.
// Finding the truth pays, and so does every rival who falls for yours. The show slips in fakes of its own when there are few players, and nobody can be paid for those.
// The picture: the host reads the sentence; everybody at their podiums, writing, then choosing, the endings under the sentence; whoever fooled somebody gets a picture of their own; then the truth, and who found it.
import { el, questionBoard, token, words } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { matcher, same, tidy } from '../match.js';
import { BLUFFS } from '../../content/bluff.js';
import { here, rnd, fresh, act, calm, floor, cap, aloud, wide, still, alone, fact, list } from './_type.js';

export const RULES = { rounds: 3, write: 32000, pick: 16000, truth: 500, fooled: 300, least: 4, late: 110000 };
export default {
  id: 'bluff', name: 'Tall Tales', kind: 'quiz', min: 2, secs: 150, how: ['Make up an ending. Then find the true one.', 'You are paid for everybody who believes yours.'],
  async play(ctx) { const bank = fresh('bluff', BLUFFS, RULES.rounds), t0 = ctx.t(); try { for (let i = 0; i < bank.length; i++) { if (i && ctx.t() - t0 > ctx.time(RULES.late, 'patience')) break; await tale(ctx, bank[i], i, bank.length); } floor(ctx); await ctx.wait(400); } finally { calm(ctx); } },
};

const LOW = 520; // where the hair of the contestants begins: three rows of endings hang above them
async function tale(ctx, b, nth, of) {
  const { tv, world } = ctx, ps = ctx.players.slice(), truth = matcher([{ name: b.a, also: b.also }]), k = ctx.k, line = b.q.replace('___', '_____'), wrote = new Map(), write = ctx.time(RULES.write, 'type'), board = questionBoard({ q: line, n: nth + 1, of }), root = board.node, post = root.querySelector('.opts');
  await aloud(ctx, 'bluff', line, 'Fill the gap with a lie', nth, root); ctx.screen(root); fact(root, 'Write an ending that is not true but could be'); wide(ctx, nth, write * 0.7, LOW);

  // ---- writing. Somebody who stumbles on the truth is told so, and writes something else
  ctx.music('think'); const t0 = ctx.t(), left = () => Math.max(0, write - (ctx.t() - t0)), tries = new Map(), view = (p) => { const x = tries.get(p) || { n: 1 }; return { q: line, n: x.n, s: wrote.has(p) ? 'sent' : 'type', said: wrote.get(p), tag: x.hint || 'Fill the gap with a lie', of: write / k, left: left() / k }; }; for (const p of ps) act(ctx, p, 'think', 'think');
  const h = ctx.open({ w: 'type', to: ps, p: view, input(p, kind, d) { if (kind !== 'a' || wrote.has(p)) return; const t = tidy(d); if (!t) return; if (truth.find(t)) { const x = tries.get(p) || { n: 1 }; tries.set(p, { n: x.n + 1, hint: 'That is the truth! Now write a lie' }); h.set(p, view(p)); return; } wrote.set(p, t); h.set(p, view(p)); tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); act(ctx, p, 'idle', 'smug'); },
    async bot(p, emit, wait) { await wait(rnd(5000, 14000)); const free = b.no.filter((t) => ![...wrote.values()].some((w) => same(w, t))); emit('a', free[Math.floor(Math.random() * free.length)] || b.no[0]); } });
  const clock = tv.timer(write / k, ctx.clock); try { while (left() > 0 && !ps.every((p) => wrote.has(p) || !here(p))) await ctx.wait(80); await ctx.wait(250); } finally { clock.stop(); h.close(); }

  // ---- all the endings, the true one among them
  const cards = [{ text: b.a, by: [], real: true }]; for (const [p, t] of wrote) { const c = cards.find((x) => !x.real && same(x.text, t)); if (c) c.by.push(p); else cards.push({ text: t, by: [p] }); }
  for (const t of shuffle(b.no)) { if (cards.length >= Math.max(RULES.least, Math.min(6, ps.length + 1))) break; if (!cards.some((c) => same(c.text, t))) cards.push({ text: t, by: [], house: true }); }
  const deck = shuffle(cards); deck.forEach((c, i) => { const text = cap(c.text); c.pick = []; c.who = el('span.heads'); c.by2 = el('small'); c.words = el('span'); c.node = el('div.opt.tt', el('i', 'ABCDEF'[i]), c.words, c.by2, c.who); c.fit = () => { const k = c.who.children.length, tight = k > 2, heads = k ? (tight ? k * 30 + 18 : k * 56 - 8) + 14 : 0; [...c.who.children].forEach((t, j) => { t.style.marginLeft = j ? (tight ? '-18px' : '8px') : ''; }); c.node.style.paddingRight = 16 + heads + 'px'; words(c.words, text, 695 - 82 - 20 - heads - (c.by2.textContent ? c.by2.offsetWidth : 0), { max: 36, lines: 2, h: 72 }); }; c.fit(); });
  tv.clearMarks(); still(ctx, 500, LOW); fact(root); root.querySelector('.qtab').replaceChildren(el('span', 'Which one is true?')); post.classList.add('held'); post.replaceChildren(...deck.map((c) => c.node)); void post.offsetWidth; post.classList.remove('held'); ctx.sfx('swoosh'); for (const p of ps) act(ctx, p, 'idle', 'idle'); ctx.look('Read them all'); await ctx.wait(700 + deck.length * 420);
  ctx.music('wager'); const got = await ctx.ask({ w: 'pick', ms: ctx.time(RULES.pick, 'think'), p: (p) => ({ q: line, note: 'Which one is true?', opts: deck.map((c) => ({ text: cap(c.text), off: c.by.includes(p) })) }), ok: (p, d) => !!deck[d] && !deck[d].by.includes(p), onAnswer: (p) => { tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); },
    bot: (p) => { const ok = deck.map((c, i) => i).filter((i) => !deck[i].by.includes(p)), t = deck.findIndex((c) => c.real); return { after: rnd(2500, 9000), d: Math.random() < 0.12 + p.skill * 0.42 ? t : ok[Math.floor(Math.random() * ok.length)] }; } });
  tv.clearMarks(); ctx.music('buzzwait'); ctx.look('Who believed whom?'); for (const [p, x] of got) deck[x.d].pick.push(p); await ctx.wait(500);

  // ---- the lies fall first, the ones that fooled most people last, with a look at whoever wrote them; then the truth
  const lies = deck.filter((c) => !c.real).sort((a, z) => a.pick.length - z.pick.length), sum = new Map(), add = (p, n) => sum.set(p, (sum.get(p) || 0) + n), on = async (c) => { c.node.dataset.s = 'look'; for (const p of c.pick) { c.who.append(token(p)); c.fit(); ctx.sfx('step'); await ctx.wait(240); } };
  for (const c of lies) {
    const by = c.by.filter((p) => !p.gone); if (!c.pick.length) { c.node.dataset.s = 'wrong'; c.by2.textContent = by.length ? list(by) : 'The show'; c.fit(); ctx.sfx('step', { vol: 0.5 }); await ctx.wait(160); continue; }
    await on(c); await ctx.wait(650); c.node.dataset.s = 'wrong'; c.by2.textContent = by.length ? list(by) : 'The show'; c.fit(); ctx.sfx('wrong');
    for (const p of by) { const pts = RULES.fooled * c.pick.length; add(p, ctx.award(p, pts)); ctx.fx(p, 'win'); act(ctx, p, 'idle', 'smug'); } for (const p of c.pick) { ctx.fx(p, 'bad'); act(ctx, p, 'idle', 'shock'); }
    if (!by.length) { await ctx.wait(1000); continue; } await ctx.wait(250); (await alone(ctx, root, by[0], [cap(c.text), `${list(by)} made that up, and ${list(c.pick)} believed it`], 1900))(); act(ctx, by[0], 'idle', 'happy'); still(ctx, 0, LOW);
  }
  const real = deck.find((c) => c.real); await on(real); ctx.sfx('drumroll', { dur: 0.7 }); await ctx.wait(800); root.classList.add('told'); real.node.dataset.s = 'right'; ctx.music(null); ctx.sfx('reveal'); ctx.sfx(real.pick.length ? 'right' : 'wrong', { delay: 0.2 }); world.cue(real.pick.length ? 'applause' : 'gasp');
  for (const p of ps) { if (p.gone) continue; const ok = real.pick.includes(p), s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; add(p, ctx.award(p, RULES.truth)); act(ctx, p, 'cheer', 'happy'); ctx.fx(p, 'good'); } else s.streak = 0; const pts = sum.get(p) || 0; ctx.view('look', { good: pts > 0, pts: pts || undefined, text: ok ? 'You found the truth' : pts ? 'They believed you' : 'Fooled' }, p); }
  await ctx.wait(1500); const liar = lies.filter((c) => c.pick.length && c.by.length === 1 && !c.by[0].gone).pop(), fool = lies.map((c) => c.pick).filter((l) => l.length === 1 && !l[0].gone).map((l) => l[0]).pop(), found = real.pick.filter((p) => !p.gone), all = got.size === ps.length && ps.length > 2 && found.length === ps.length, first = found[0];
  if (b.more || first) { const back = await alone(ctx, root, first, [cap(b.a), b.more || `${list(found)} found the truth`], b.more ? 3200 : 2200); back(); if (first) still(ctx, 0, LOW); }
  if (got.size) { const key = all ? 'bl_all' : !found.length && Math.random() < 0.6 ? 'bl_nobody' : liar && Math.random() < 0.65 ? 'bl_liar' : fool ? 'bl_fooled' : ''; if (key) { const p = key === 'bl_liar' ? liar.by[0] : key === 'bl_fooled' ? fool : null, back = await alone(ctx, root, p, null, 0); if (await ctx.line(key, { p }, { wait: false })) { await ctx.wait(900); await ctx.landed(); } back(); } }
}
