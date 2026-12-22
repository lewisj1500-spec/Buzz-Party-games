// Shared by the studio specials: a slab with one line, a close-up on one contestant, labels over heads, and "hit the buzzer when you know it".
import { el, fmt, pop, questionBoard } from '../../tv/kit.js';
import { deal } from '../questions.js';
import { reveal, knows } from './_quiz.js';
import { Knockout } from './_mini.js';

export const names = (ps) => ps.map((p) => p.name).join(', ').replace(/, ([^,]*)$/, ' & $1');
/** one line, nothing else in the way of the stage */
export function sign(ctx, head, sub, ...more) { ctx.tv.say(''); const n = el('div.fill', el('div.mid.sign', el('h2', head), sub ? el('p', sub) : null), ...more); ctx.screen(n); return n; }
/** camera in front of one contestant, who ends up at board x. Works at the podiums (their place in the wide shots) and for anybody a round has moved itself */
export function near(ctx, p, x = 960, ms = 260, d = 4.05) {
  const w = ctx.world, a = w.actor(p), f = w.set && w.set.shots && w.set.shots.front; if (!a) return; const px = f ? 540 / (Math.tan(f.fov * Math.PI / 360) * f.pos[2]) : 320, X = w.busyLine ? a.root.position.x : (w.slotX(ctx.players.indexOf(p), ctx.players.length) - 960) / px, off = (x - 960) / 440 * d / 4.05;
  w.shot({ pos: [X - off, 1.62 * d / 4.05, d], look: [X - off, 1.27 + (d - 4.05) * 0.16, 0], fov: 33.6 }, ms);
}
/** one contestant fills the picture. how: 'right' | 'wrong' | 'buzz' */
export async function closeUp(ctx, p, how, head, ms = 1300) { if (!ctx.players.includes(p)) return; sign(ctx, head); ctx.world.cue(how, { player: p, ms: ms + 200 }); near(ctx, p, 960, 260, how === 'right' ? 5.1 : 4.05); await ctx.wait(ms); }
/** a number on the front of every podium, following it. text(p) → string | '' ; returns the node */
export function over(ctx, text) {
  const root = el('div.fill'), tags = new Map(); for (const p of ctx.players) { const t = text(p); if (!t) continue; const n = el('div', { style: { position: 'absolute', left: '-130px', top: '0', width: '260px', textAlign: 'center', transform: 'translateX(-999px)' } }, el('div.plate', { style: { display: 'inline-block', padding: '0 34px 4px', fontSize: '60px', fontWeight: 900, lineHeight: '76px', color: '#ffd23e' } }, t)); root.append(n); tags.set(p, n); }
  const off = ctx.raf(() => { if (root._seen && !root.isConnected) { off(); return; } root._seen = root._seen || root.isConnected; for (const [p, n] of tags) { const a = ctx.world.actor(p), q = a && ctx.world.project(a.root.position.clone().add({ x: 0, y: 0.5, z: 0.95 })); if (q) n.style.transform = `translate(${Math.round(q.x)}px,${Math.round(Math.min(920, q.y - 40))}px)`; } }); return root;
}

/** the answer, fast: board, sounds, statistics. No points and no host, for rounds where something bigger moves. Returns who was right, quickest first */
export async function answer(ctx, a, who, hold = 1200) {
  const good = [...a.got].filter(([, x]) => x.d === a.right).map(([p]) => p); a.board.reveal(a.right, { picks: a.got }); ctx.sfx('reveal'); ctx.sfx(good.length ? 'right' : 'wrong', { delay: 0.15 }); ctx.world.cue(good.length ? 'applause' : 'gasp');
  for (const p of who) { const x = a.got.get(p), ok = good.includes(p), s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); s.fastest = Math.min(s.fastest, x.ms); } else s.streak = 0; if (x) ctx.fx(p, ok ? 'good' : 'bad'); }
  ctx.view('look', (p) => ({ good: good.includes(p), text: good.includes(p) ? 'Correct!' : a.got.has(p) ? 'Not this time' : 'Too slow', right: a.right, bars: a.options }), who); if (hold) await ctx.wait(hold); return good;
}

/** for people who are out: their handset stays a toy, and press(p) makes their character heckle. add(p) when they go; call again() after anything that puts a new screen on every phone */
export function toys(ctx, press) {
  const all = new Map(), pad = Knockout.toy;
  return { add(p) { let last = -999; if (!all.has(p)) all.set(p, ctx.open({ w: 'pad', to: [p], p: pad, input(q, k, d, ms) { if (k !== 'press' || ms - last < 250) return; last = ms; press(q); ctx.sfx('bubble', { player: q.look, vol: 0.3 }); }, async bot(q, emit, wait) { for (;;) { await wait(900 + Math.random() * 3500); emit('press', 'dome'); } } })); }, again() { for (const [p, h] of all) if (!p.gone) h.set(p, pad); }, close() { for (const h of all.values()) h.close(); } };
}

const WORTH = [1000, 800, 600, 400, 200], LATE = 300; // LATE: noticing a step is not the same moment as it being drawn
/**
 * Something unfolds in five steps, worth less with each. Hit the dome when you know it: everything stops, four answers come up and only you may pick. Wrong costs 200 and you are out; the rest play on.
 * o: { q, n, of, every: ms per step, text(k) → words on the slab, node?: extra DOM while it runs, run(on): the thing starts or stops, tick(ms), onStep(k), buzz(p), miss(p), win(p), none() } → who got it, or null
 */
export async function buzzIn(ctx, o) {
  const { q, every } = o, steps = WORTH.length, total = every * steps + 600, { options, right } = deal(q), out = new Set(), w = ctx.world, know = new Map(); let spent = 0, at = -1, won = null;
  const when = (p) => { if (!know.has(p)) know.set(p, Math.min(4.5, 0.9 + Math.random() * 3.2 + (1 - p.skill) * 1.7) * every); return know.get(p); };
  const worth = el('div.plate', { style: { position: 'absolute', left: '0', top: '234px', width: '330px', padding: '0 0 4px 80px', fontSize: '76px', fontWeight: 900, lineHeight: '92px', color: '#ffd23e' } }), face = () => questionBoard({ q: o.text(Math.max(0, at)), options: [], cat: q.cat, n: o.n, of: o.of }); let slab = null;
  const stepTo = (k) => { while (at < k) { at++; if (o.onStep) o.onStep(at, out); } worth.textContent = fmt(WORTH[at]); if (slab) { const b = slab.node.querySelector('.qboard'); if (b.textContent !== o.text(at)) { b.textContent = o.text(at); pop(b); } } pop(worth); };
  ctx.tv.clearMarks(); ctx.tv.say('');
  while (!won && spent < total && ctx.players.some((p) => !out.has(p))) {
    slab = face(); slab.node.append(worth); if (o.node) slab.node.append(o.node); ctx.screen(slab.node); w.shot('question', 300); for (const p of out) ctx.tv.mark(p, 'out'); const t0 = spent, can = ctx.players.filter((p) => !out.has(p)); if (at < 0) stepTo(0); if (o.run) o.run(true);
    const off = ctx.raf((_, t) => { const s = t0 + t; if (o.tick) o.tick(t); const k = Math.min(steps - 1, Math.floor(s / every)); if (k > at) stepTo(k); }), left = total - spent; let got;
    ctx.look('Out for this one', ctx.players.filter((p) => out.has(p)));
    try { got = await ctx.ask({ w: 'pad', to: can, p: { dome: { label: 'I know!' }, bars: [null, null, null, null] }, ms: left, until: 'first', grace: 150, timer: false, ok: (_, d) => d === 'dome', bot: (p) => ({ after: Math.max(500 + Math.random() * 900, when(p) - t0), d: 'dome' }) }); } finally { off(); if (o.run) o.run(false); }
    const first = [...got][0]; if (!first) break; const [p, x] = first; spent = Math.min(total, t0 + x.ms); if (!ctx.players.includes(p)) { out.add(p); continue; } const pts = WORTH[Math.max(0, Math.min(at, Math.floor((spent - LATE) / every)))];
    // the stage is theirs
    ctx.sfx('buzz', { player: p.look }); ctx.fx(p, 'turn'); ctx.tv.mark(p, 'in'); w.cue('buzz', { player: p, ms: 6000 }); near(ctx, p, 1400, 200); if (o.buzz) o.buzz(p); const board = questionBoard({ q: o.text(at), options, cat: q.cat, n: o.n, of: o.of }); ctx.screen(board.node); ctx.look(`${p.name} buzzed`, ctx.players.filter((y) => y !== p));
    const a = await ctx.ask({ w: 'pad', to: [p], p: { bars: options.map((t) => ({ text: t })) }, ms: 5000, ok: (_, d) => d >= 0 && d < options.length, bot: () => ({ after: 900 + Math.random() * 1200, d: knows(p, 1.4) ? right : (right + 1 + Math.floor(Math.random() * 3)) % 4 }) });
    const ok = a.has(p) && a.get(p).d === right; if (ok) { won = p; near(ctx, p, 1400, 200, 5.1); if (o.win) o.win(p); await reveal(ctx, { board, options, right, got: a }, { q: { ...q, fact: '' }, to: [p], hold: 2000, score: () => pts }); break; }
    out.add(p); p.stats.asked++; p.stats.streak = 0; if (a.has(p)) board.set(a.get(p).d, 'wrong'); if (ctx.players.includes(p)) { ctx.tv.mark(p, 'bad'); ctx.award(p, -200); ctx.fx(p, 'bad'); if (o.miss) o.miss(p); } ctx.sfx('wrong'); w.cue('wrong', { player: p, ms: 900 }); await ctx.wait(1000);
  }
  if (!won) { const board = questionBoard({ q: o.text(steps - 1), options, cat: q.cat, n: o.n, of: o.of }); ctx.screen(board.node); w.shot('question', 250); if (o.none) o.none(); board.reveal(right, { fact: q.fact }); ctx.sfx('reveal'); w.cue('gasp'); await ctx.wait(2200); }
  return won;
}
