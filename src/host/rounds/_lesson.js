// How a mini-game explains itself: nobody reads. The players' own characters do the move next to a big buzzer that goes down at the same moment, then everybody tries it, then it starts.
import { el } from '../../tv/kit.js';
import { caption } from '../../scene/games/_craft.js';

/** the big drawn buzzer. down(ms) presses it (and holds it that long), word(text) says what it does */
export function buzzer(ctx, text) {
  const cap = el('i.cap'), w = el('b', text), node = el('div.coach', el('div.dome2', el('i.base'), cap), w); ctx.stage.append(node); let n = 0;
  return { node, word(t, good) { w.textContent = t; node.dataset.good = good ? '1' : ''; }, async down(ms = 170) { const k = ++n; node.classList.add('down'); ctx.sfx('pop', { vol: 0.5 }); await ctx.wait(ms); if (k === n) node.classList.remove('down'); }, off() { node.remove(); } };
}
/**
 * o: { word: 'Jump!' (what the buzzer does), show: async (buzzer) => the demonstration (up to 5 s), begin(): everybody can try, tried(p) → true once p has done it, tries: ms at most, end(): stop trying, go: 'Run!' }
 */
export async function lesson(ctx, m, o) {
  const b = buzzer(ctx, o.word); caption(m, '');
  try {
    ctx.look('Watch the TV'); await o.show(b); ctx.check();
    b.word(`${o.turn || 'You try!'}`, true); o.begin(); const t0 = ctx.t(), all = m.ps.filter((p) => m.here(p)), ok = new Set();
    while (ctx.t() - t0 < (o.tries || 6000) && ok.size < all.length) { await ctx.wait(60); for (const p of all) if (!ok.has(p) && o.tried(p)) { ok.add(p); m.ui.text(p, 'Got it!'); m.ui.state(p, 'good'); ctx.sfx('right', { vol: 0.4 }); } }
    await ctx.wait(500); o.end();
  } finally { b.off(); }
  m.ui.clear(); const n = el('div.countin'); ctx.stage.append(n);
  try { for (const t of ['3', '2', '1']) { n.replaceChildren(el('b', t)); ctx.sfx('tick'); await ctx.wait(480); } } finally { n.remove(); }
  const go = el('div.countin', el('b.go', o.go || 'Go!')); ctx.stage.append(go); ctx.sfx('gong', { vol: 0.6, pitch: 1.6 }); ctx.wait(650).then(() => go.remove(), () => go.remove());
}
