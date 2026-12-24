// High Five. A prompt with five hidden answers: the five things nearly everybody would say. One player at a time types one. Up there: it turns over, they bank its value times their multiplier, the multiplier grows, next player.
// Not there: a miss, and one more go. Two misses in a turn and they are out until the next board, and their multiplier starts again. While one types, the others secretly call whether that player will make it.
// The picture: the host reads the prompt with it on the big screen; then the board on the left and the contestants on the right, whoever is on at the front, the others behind them in the order they come (queue() in scene/travel.js). A cut for every turn, none within one.
import { el, fmt, token, words } from '../../tv/kit.js';
import { queue } from '../../scene/travel.js';
import { shuffle, clamp } from '../../shared/util.js';
import { matcher, norm, tidy } from '../match.js';
import { BOARDS } from '../../content/topfive.js';
import { here, rnd, ruling, fresh, stageMode, act, calm, floor, cap, aloud, sayLine, together } from './_type.js';

export const RULES = { boards: 2, value: [300, 250, 200, 150, 100], most: 4, first: 12000, second: 8000, call: 50, late: 70000 }; // late: no new board after this much play
export default {
  id: 'topfive', name: 'High Five', kind: 'quiz', min: 1, secs: 100, how: ['Five obvious answers are hidden. Find them.', 'Miss twice and you are out for that board.'],
  async play(ctx) {
    const off = stageMode(ctx, 'board'), bank = fresh('topfive', BOARDS, RULES.boards), times = new Map(), t0 = ctx.t(), first = Math.floor(Math.random() * ctx.players.length);
    try { for (let i = 0; i < bank.length; i++) { if (i && ctx.t() - t0 > ctx.time(RULES.late, 'patience')) break; await board(ctx, bank[i], i, bank.length, times, first + i); } off(); ctx.tv.clearMarks(); calm(ctx); together(ctx); ctx.world.cue('applause'); floor(ctx); await ctx.wait(1500); } finally { off(); calm(ctx); }
  },
};

const LOT = ['', '', 'double', 'triple', 'four times'];
async function board(ctx, b, nth, of, times, start) {
  const { tv, world } = ctx, m = matcher(b.a, { real: b.no }), found = [null, null, null, null, null], tried = new Set(), out = new Set(), x = (p) => times.get(p) || 1;
  // ---- the board: the prompt and five panels that turn over. What a panel says it is worth is what it is worth to whoever is on. Under the contestants one line: what is being said, and the two tries
  const rows = b.a.map((a, i) => { const by = el('span.by'), pays = el('b'), n = el('div.h5-row', el('u'), el('u'), el('div.h5-side.front', el('i', String(i + 1)), pays), el('div.h5-side.back', el('i', String(i + 1)), words(el('span'), a.name, 500, { max: 44, lines: 2, h: 76 }), by)); n._by = by; n._pays = pays; return n; });
  const line = ctx.players.slice(), turn = line.slice(start % line.length).concat(line.slice(0, start % line.length)), pays = (k) => rows.forEach((n, i) => (n._pays.textContent = fmt(RULES.value[i] * k))); pays(1);
  const said = sayLine(), says = said.set, root = el('div.fill.m-stage.h5', el('div.h5-board', el('h2', { className: b.q.length > 44 ? 'long' : '' }, b.q), rows), said.node);
  await aloud(ctx, 'topfive', b.q, of > 1 ? `Board ${nth + 1} of ${of}` : '', nth, root); ctx.screen(root);

  const open = () => found.some((f) => !f), inn = () => turn.filter((p) => !out.has(p) && !p.gone); let at = 0;
  let front = null; /** p to the front, and behind them whoever comes next; those who are out stand last */ const stage = (p) => { const k = turn.indexOf(p), order = turn.slice(k).concat(turn.slice(0, k)).filter((q) => !q.gone); if (front === p) return; front = p; if (!queue(world, order.filter((q) => !out.has(q)).concat(order.filter((q) => out.has(q))))) world.shot('low', 0); };
  try { while (open() && inn().length) {
    const p = turn[at++ % turn.length]; if (out.has(p) || p.gone) continue; await go(p);
  }
  // ---- what nobody found: from the bottom up, unlit; the best of them keeps everybody waiting
  ctx.music(null); const left = found.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0); said.hide();
  ctx.look(left.length ? 'What was still up there?' : 'Board cleared!'); if (left.length) {
    await ctx.wait(500); for (const i of left.slice(1).reverse()) { rows[i].classList.add('told', 'open'); ctx.sfx('clang', { vol: 0.35, pitch: 1.3 }); await ctx.wait(450); }
    const n = rows[left[0]]; n.classList.add('next'); ctx.sfx('drumroll', { dur: 1 }); await ctx.wait(1050); n.classList.remove('next'); n.classList.add('told', 'last', 'open'); ctx.sfx('reveal'); ctx.sfx('clang', { vol: 0.5, delay: 0.3 }); world.cue('aww'); await ctx.wait(700);
  } else { for (const q of ctx.players) act(ctx, q, q === front ? 'cheer' : 'idle', 'happy'); ctx.sfx('cheer'); world.cue('applause'); }
  ctx.line(left.length ? 'boardmissed' : 'boardclear', {}, { wait: false, polite: true }); await ctx.wait(1900); await ctx.landed(); tv.clearMarks(); } finally { said.hide(); }

  async function go(p) {
    const k = ctx.k, calls = new Map(); let n = 0, misses = 0, again = 0, hit = -1, note = null, sealed = false, heard = [], deadline = 0, limit = 0;
    for (const q of ctx.players) tv.mark(q, out.has(q) ? 'out' : ''); stage(p); pays(x(p)); says(p, LOT[x(p)] ? `${p.name} plays for ${LOT[x(p)]}` : `${p.name} to answer`, '', 0); act(ctx, p, 'think', 'think'); ctx.fx(p, 'turn'); ctx.music('think');
    const view = () => ({ q: b.q, n, s: 'type', tag: misses ? 'Second and last try' : `Your turn. Worth ×${x(p)}`, ...note, of: limit / k, left: Math.max(0, deadline - ctx.t()) / k });
    const letters = (c) => { if (!heard.length) said.dots(c); };
    const type = ctx.open({ w: 'type', to: [p], p: view, input: (q, kind, d) => { if (kind === 'a' && !heard.length) { const t = tidy(d); if (t) { heard.push(t); sealed = true; } } }, fast: (q, d) => letters(clamp(+(d && d.n) || 0, 0, 40)) });
    const rest = ctx.players.filter((q) => q !== p), side = rest.length ? ctx.open({ w: 'pad', to: rest, p: (q) => callPad(q), input: (q, kind, d) => { if (kind !== 'a' || sealed || calls.has(q) || (d !== 0 && d !== 1)) return; calls.set(q, d); if (!out.has(q)) tv.mark(q, 'in'); side.set(q, callPad(q)); ctx.sfx('lock', { player: q.look, vol: 0.4 }); },
      async bot(q, emit, wait) { await wait(rnd(800, 3200)); const free = found.filter((f) => !f).length; emit('a', Math.random() < 0.3 + q.skill * 0.35 ? (chance(p, free) > 0.5 ? 0 : 1) : Math.floor(Math.random() * 2)); } }) : null;
    function callPad(q) { return { dome: false, bars: [{ text: `${p.name} gets it` }, { text: `${p.name} misses` }, null, null], note: calls.has(q) ? 'Called it. Watch the TV' : `Will ${p.name} make it?`, picked: calls.has(q) ? [calls.get(q)] : undefined }; }
    try {
      for (;;) {
        n++; heard = []; limit = ctx.time(misses ? RULES.second : RULES.first, 'type'); if (!here(p)) limit = 3000; deadline = ctx.t() + limit; if (n > 1) type.set(p, view()); else if (!p.bot) type.set(p, view());
        const clock = tv.timer(limit / k, ctx.clock), typing = p.bot ? robot(p, misses) : null;
        if (typing) { const wait = typing.after; (async () => { try { await ctx.wait(wait * 0.35); for (let c = 1; c <= typing.text.length && !heard.length; c++) { letters(c); await ctx.wait(wait * 0.6 / typing.text.length); } if (!heard.length) { heard.push(typing.text); sealed = true; } } catch (e) { /* the round was skipped */ } })(); }
        while (!heard.length && ctx.t() < deadline && (here(p) || limit === 3000) && !p.gone) await ctx.wait(50);
        clock.stop(); const text = cap(heard[0] || ''); if (p.gone) break; if (!text) heard.push(''); sealed = true;
        let gone = false; if (text) {
          says(p, 'Is it up there?', text, misses); ctx.sfx('lock', { player: p.look }); const spot = m.find(text); hit = spot ? spot.i : -1;
          if (hit < 0 && tried.has(norm(text))) hit = -2;
          const t = ctx.t(), judged = hit === -1 && !p.bot ? ruling('match', b.q, [text], { known: b.a.map((a) => a.name), ms: 1500 }) : null; ctx.music('buzzwait'); await ctx.wait(620); ctx.sfx('tock'); if (judged) { const r = await judged; if (r && r[0] && r[0].slot >= 0 && r[0].slot < 5) hit = r[0].slot; } if (ctx.t() - t < 850) await ctx.wait(850 - (ctx.t() - t)); ctx.check();
          if (((hit >= 0 && found[hit]) || hit === -2) && ++again < 3) { // said before: no harm done, same try again; but only twice in a turn, or somebody could hold everybody up for ever
            says(p, 'Already gone. Say something else', text, misses); ctx.sfx('step'); hit = -1; note = { how: 'again', was: text }; await ctx.wait(500); ctx.music('think'); continue; }
          if (hit >= 0 && !found[hit]) break; gone = hit >= 0 || hit === -2; hit = -1; if (!gone) tried.add(norm(text));
        }
        misses++; note = text ? { how: 'wrong', was: text } : {}; says(p, gone ? 'Already gone. That counts as a miss' : text ? 'Not up there' : 'Out of time', text, misses, 'bad'); ctx.sfx('wrong'); ctx.fx(p, 'bad'); act(ctx, p, 'idle', 'sad');
        if (!here(p) || limit === 3000) misses = 2; if (misses >= 2) break; if (text && Math.random() < 0.4) await ctx.line('h5_miss', { p }, { wait: false }); await ctx.wait(650); await ctx.landed(); says(p, 'One more try', '', misses); act(ctx, p, 'think', 'think'); ctx.music('think');
      }
    } finally { type.close(); if (side) side.close(); }
    ctx.music(null); if (p.gone) return; const s = p.stats; s.asked++;
    if (hit >= 0) {
      const pts = RULES.value[hit] * x(p); found[hit] = p; rows[hit]._by.replaceChildren(token(p, 52)); rows[hit].classList.add('open'); tv.mark(p, 'good'); rows[hit].style.setProperty('--c', p.color); rows[hit].style.setProperty('--k', p.ink); says(p, /* the lectern says how many points */ x(p) > 1 ? `${fmt(RULES.value[hit])} × ${x(p)}` : '', b.a[hit].name, misses, 'good');
      ctx.sfx('swoosh', { vol: 0.5 }); ctx.sfx('clang', { vol: 0.5, pitch: 1.1, delay: 0.36 }); ctx.sfx('right', { delay: 0.4 }); ctx.award(p, pts); ctx.fx(p, 'good'); act(ctx, p, 'cheer', 'happy'); world.cue('right', { player: p }); s.right++; s.streak++; s.best = Math.max(s.best, s.streak); times.set(p, Math.min(RULES.most, x(p) + 1)); if (hit === 0) ctx.line('h5_top', { p }, { wait: false }); ctx.view('look', { good: true, pts, text: `Next one counts ×${x(p)}` }, p);
    } else { out.add(p); s.streak = 0; times.delete(p); tv.mark(p, 'out'); says(p, 'Out for this board', cap(heard[0] || ''), 2, 'bad'); act(ctx, p, 'idle', 'sad'); ctx.view('look', { good: false, text: 'Two misses. Out for this board' }, p); world.cue('aww'); if (inn().length) ctx.line(heard[0] && Math.random() < 0.4 ? 'silly' : 'h5_out', { p }, { wait: false }); }
    // whoever called it has something coming too. The line says why, at the moment the points turn up on their podiums
    const won = hit >= 0 ? 0 : 1, right = rest.filter((q) => !q.gone && calls.get(q) === won); if (right.length) { await ctx.wait(500); says(p, `${right.length > 2 ? right.length : right.map((q) => q.name).join(' & ')} called it: +${RULES.call}`, hit >= 0 ? b.a[hit].name : cap(heard[0] || ''), misses, hit >= 0 ? 'good' : 'bad'); }
    for (const q of rest) { const c = calls.get(q); if (q.gone) continue; const ok = c === won, pts = ok ? ctx.award(q, RULES.call) : 0; ctx.view('look', c === undefined ? { text: hit >= 0 ? `${p.name} found one` : `${p.name} is out` } : { good: ok, pts: pts || undefined, text: ok ? 'You called it' : 'You called it wrong' }, q); }
    await ctx.wait(hit >= 0 ? 1500 : right.length ? 1300 : 900); await ctx.landed(); act(ctx, p, 'idle', 'idle');
  }
  /** how a robot of this skill does with so many answers still hidden */
  function chance(p, free) { return clamp(0.12 + p.skill * 0.5 + free * 0.07, 0.1, 0.92); }
  function robot(p, misses) {
    const free = found.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0), wrong = shuffle(b.no.filter((t) => !tried.has(norm(t)))), after = rnd(2600, 6200) - p.skill * 1200; let text = wrong[0] || 'No idea';
    if (free.length && Math.random() < chance(p, free.length) * (misses ? 0.8 : 1)) { const w = free.map((i) => 1.2 / (i + 1)), sum = w.reduce((a, c) => a + c, 0); let r = Math.random() * sum, k = 0; while ((r -= w[k]) > 0 && k < free.length - 1) k++; text = b.a[free[k]].name; }
    return { after, text };
  }
}
