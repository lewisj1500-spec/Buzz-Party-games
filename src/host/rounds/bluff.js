// Tall Tales. A true, unlikely sentence with a gap. Everybody types something false to fill it; then all the endings go up together and everybody looks for the true one.
// Finding the truth pays, and so does every rival who falls for yours. The show slips in fakes of its own when there are few players, and nobody can be paid for those.
import { el } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { matcher, same, tidy } from '../match.js';
import { BLUFFS } from '../../content/bluff.js';
import { here, rnd, fresh, stageMode, face, prompt, size, act, calm, floor, cap } from './_type.js';

export const RULES = { rounds: 3, write: 32000, pick: 16000, truth: 500, fooled: 300, least: 4, late: 110000 };
export default {
  id: 'bluff', name: 'Tall Tales', kind: 'quiz', min: 2, secs: 150, how: ['Make up an ending. Then find the true one.', 'You are paid for everybody who believes yours.'],
  async play(ctx) { const off = stageMode(ctx, 'bluff'), bank = fresh('bluff', BLUFFS, RULES.rounds), t0 = ctx.t(); try { for (let i = 0; i < bank.length; i++) { if (i && ctx.t() - t0 > RULES.late) break; await tale(ctx, bank[i], i); } floor(ctx); await ctx.wait(400); } finally { off(); calm(ctx); } },
};

async function tale(ctx, b, nth) {
  const { tv, world } = ctx, ps = ctx.players.slice(), truth = matcher([{ name: b.a, also: b.also }]), k = ctx.k, line = b.q.replace('___', '_____'), wrote = new Map();
  const dots = new Map(ps.map((p) => [p, face(p, 110, ' wait')])), note = el('p', 'Write an ending that is not true but could be.'), root = el('div.fill.m-stage.tt', prompt(line, `Tale ${nth + 1}`), el('div.tt-wait.m-panel', note, el('div', [...dots.values()])));
  tv.clearMarks(); tv.say(''); calm(ctx); ctx.screen(root); world.shot('question', nth ? 0 : 500); ctx.sfx('swoosh'); ctx.look('Read it on the TV'); await ctx.wait(900 + b.q.length * 38);

  // ---- writing. Somebody who stumbles on the truth is told so, and writes something else
  ctx.music('think'); const t0 = ctx.t(), left = () => Math.max(0, RULES.write - (ctx.t() - t0)), tries = new Map(), view = (p) => { const x = tries.get(p) || { n: 1 }; return { q: line, n: x.n, s: wrote.has(p) ? 'sent' : 'type', said: wrote.get(p), tag: x.hint || 'Fill the gap with a lie', of: RULES.write / k, left: left() / k }; }; for (const p of ps) act(ctx, p, 'think', 'think');
  const h = ctx.open({ w: 'type', to: ps, p: view, input(p, kind, d) { if (kind !== 'a' || wrote.has(p)) return; const t = tidy(d); if (!t) return; if (truth.find(t)) { const x = tries.get(p) || { n: 1 }; tries.set(p, { n: x.n + 1, hint: 'That is the truth! Now write a lie' }); h.set(p, view(p)); return; } wrote.set(p, t); h.set(p, view(p)); dots.get(p).classList.remove('wait'); ctx.sfx('lock', { player: p.look }); act(ctx, p, 'idle', 'smug'); },
    async bot(p, emit, wait) { await wait(rnd(5000, 14000)); const free = b.no.filter((t) => ![...wrote.values()].some((w) => same(w, t))); emit('a', free[Math.floor(Math.random() * free.length)] || b.no[0]); } });
  const clock = tv.timer(RULES.write / k, ctx.clock); try { while (left() > 0 && !ps.every((p) => wrote.has(p) || !here(p))) await ctx.wait(80); await ctx.wait(250); } finally { clock.stop(); h.close(); }

  // ---- all the endings, the true one among them
  const cards = [{ text: b.a, by: [], real: true }]; for (const [p, t] of wrote) { const c = cards.find((x) => !x.real && same(x.text, t)); if (c) c.by.push(p); else cards.push({ text: t, by: [p] }); }
  for (const t of shuffle(b.no)) { if (cards.length >= Math.max(RULES.least, Math.min(6, ps.length + 1))) break; if (!cards.some((c) => same(c.text, t))) cards.push({ text: t, by: [], house: true }); }
  const deck = shuffle(cards); deck.forEach((c, i) => { const text = cap(c.text); c.pick = []; c.who = el('div.who2'); c.by2 = el('small'); c.node = el('div.tt-card', el('i', 'ABCDEF'[i]), el('span', { style: { fontSize: size(text, 720, 58, 32) } }, text), c.by2, c.who); });
  const head = prompt(line, 'Which one is true?'); root.replaceChildren(head, el('div.tt-grid', deck.map((c) => c.node))); ctx.sfx('swoosh'); ctx.look('Read them all'); await ctx.wait(700 + deck.length * 420);
  ctx.music('wager'); const got = await ctx.ask({ w: 'pick', ms: RULES.pick, p: (p) => ({ q: line, note: 'Which one is true?', opts: deck.map((c) => ({ text: cap(c.text), off: c.by.includes(p) })) }), ok: (p, d) => !!deck[d] && !deck[d].by.includes(p), onAnswer: (p) => { tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); },
    bot: (p) => { const ok = deck.map((c, i) => i).filter((i) => !deck[i].by.includes(p)), t = deck.findIndex((c) => c.real); return { after: rnd(2500, 9000), d: Math.random() < 0.12 + p.skill * 0.42 ? t : ok[Math.floor(Math.random() * ok.length)] }; } });
  tv.clearMarks(); ctx.music('buzzwait'); ctx.look('Who believed whom?'); for (const [p, x] of got) deck[x.d].pick.push(p); await ctx.wait(500);

  // ---- the lies fall first, the ones that fooled most people last; then the truth
  const lies = deck.filter((c) => !c.real).sort((a, z) => a.pick.length - z.pick.length), sum = new Map(), add = (p, n) => sum.set(p, (sum.get(p) || 0) + n);
  for (const c of lies) {
    if (!c.pick.length) { c.node.dataset.s = 'dull'; c.by2.textContent = c.by.length ? c.by.map((p) => p.name).join(' and ') : 'The show'; continue; }
    c.node.dataset.s = 'look'; for (const p of c.pick) { c.who.append(face(p, 62)); ctx.sfx('step'); await ctx.wait(240); } await ctx.wait(650); c.node.dataset.s = 'lie'; c.by2.textContent = c.by.length ? 'Made up by ' + c.by.map((p) => p.name).join(' and ') : 'Made up by the show'; ctx.sfx('wrong');
    for (const p of c.by) if (!p.gone) { const pts = RULES.fooled * c.pick.length; add(p, ctx.award(p, pts)); ctx.fx(p, 'win'); act(ctx, p, 'laugh', 'smug'); } for (const p of c.pick) { ctx.fx(p, 'bad'); act(ctx, p, null, 'shock'); } await ctx.wait(1250);
  }
  const real = deck.find((c) => c.real); real.node.dataset.s = 'look'; for (const p of real.pick) { real.who.append(face(p, 62)); ctx.sfx('step'); await ctx.wait(240); } ctx.sfx('drumroll', { dur: 0.7 }); await ctx.wait(800); real.node.dataset.s = 'true'; real.by2.textContent = 'True'; ctx.music(null); ctx.sfx('reveal'); ctx.sfx(real.pick.length ? 'right' : 'wrong', { delay: 0.2 }); world.cue(real.pick.length ? 'applause' : 'gasp');
  for (const p of ps) { if (p.gone) continue; const ok = real.pick.includes(p), s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; add(p, ctx.award(p, RULES.truth)); act(ctx, p, 'cheer', 'happy'); ctx.fx(p, 'good'); } else s.streak = 0; const pts = sum.get(p) || 0; ctx.view('look', { good: pts > 0, pts: pts || undefined, text: ok ? 'You found the truth' : pts ? 'They believed you' : 'Fooled' }, p); }
  const liar = lies.filter((c) => c.pick.length && c.by.length === 1 && !c.by[0].gone).pop(), fool = lies.map((c) => c.pick).filter((l) => l.length === 1 && !l[0].gone).map((l) => l[0]).pop(), all = got.size === ps.length && ps.length > 2 && real.pick.length === ps.length;
  if (got.size) { const key = all ? 'bl_all' : !real.pick.length && Math.random() < 0.6 ? 'bl_nobody' : liar && Math.random() < 0.65 ? 'bl_liar' : fool ? 'bl_fooled' : ''; if (key && await ctx.line(key, { p: key === 'bl_liar' ? liar.by[0] : fool }, { wait: false })) { await ctx.wait(900); await ctx.landed(); } } // the joke has the place of the prompt, so the footnote comes after it
  if (b.more) head.firstChild.textContent = b.more; await ctx.wait(b.more ? 3000 : 1500);
}
