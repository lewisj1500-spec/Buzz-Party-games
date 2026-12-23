// How a mini-game explains itself: nobody reads. The players' own characters do the move next to a big buzzer that goes down at the same moment, then everybody tries it, then it starts.
import { el } from '../../tv/kit.js';
import { PLAYER_LOOKS, PLAYER_SIGNS } from '../../shared/brand.js';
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
  await countIn(ctx, m, o.go);
}
/** 3, 2, 1, and off */
export async function countIn(ctx, m, word) {
  m.ui.clear(); const n = el('div.countin'); ctx.stage.append(n);
  try { for (const t of ['3', '2', '1']) { n.replaceChildren(el('b', t)); ctx.sfx('tick'); await ctx.wait(480); } } finally { n.remove(); }
  const go = el('div.countin', el('b.go', word || 'Go!')); ctx.stage.append(go); ctx.sfx('gong', { vol: 0.6, pitch: 1.6 }); ctx.wait(650).then(() => go.remove(), () => go.remove());
}

/** a phone held sideways, drawn: move(x, y) pushes the thumb, press() the button, word(text) says what it does */
export function sidePhone(ctx, p, { verb, text = '' } = {}) {
  const knob = el('i.knob'), btn = el('i.btn', { html: `<svg viewBox="0 0 24 24"><path d="${PLAYER_SIGNS[PLAYER_LOOKS[p.look].sign]}" fill="currentColor"/></svg>` }), t1 = el('i.thumb.l'), t2 = el('i.thumb.r'), w = el('b', text); let n = 0;
  const node = el('div.coach2', { style: { '--c': p.color, '--k': p.ink } }, el('div.ph', el('i.base'), knob, verb ? btn : null, t1, verb ? t2 : null), w); ctx.stage.append(node);
  return { node, word(t) { w.textContent = t; }, move(x, y) { knob.style.transform = t1.style.transform = `translate(${x * 34}px,${y * 34}px)`; }, async press(ms = 200) { const k = ++n; node.classList.add('down'); await ctx.wait(ms); if (k === n) node.classList.remove('down'); }, off() { node.remove(); } };
}
/**
 * The lesson of a walking game (w = the Walk of _walk.js). One player's character is led about by the drawn phone, then everybody tries, then 3, 2, 1.
 * o: { show: async (c) => {…} the demonstration, at most 5 s: c.p, c.body, c.go(x, y, ms) walks, c.press() presses for real, c.phone.word(text); left out = a small round and one press
 *      begin(): after the demonstration, put everybody in place · tried(p) → true (default: walked a little, and pressed if there is a button) · tries: ms at most · word: 'Walk', turn: 'Your turn', go: 'Go!' }
 */
export async function stickLesson(ctx, m, w, o = {}) {
  const p = m.ps.find((x) => !x.bot) || m.ps[0], verb = w.o.verb, ph = sidePhone(ctx, p, { verb, text: o.word || 'Walk' }), body = w.body(p); caption(m, ''); w.live = true; w.guide = { p, x: 0, y: 0 };
  const c = { p, body, phone: ph, async go(x, y, ms = 700) { w.guide.x = x; w.guide.y = y; ph.move(x, y); await ctx.wait(ms); }, async press() { if (w.o.press) w.o.press(p, body); await ph.press(); } };
  try {
    ctx.look('Watch the TV'); if (o.show) await o.show(c); else { for (const [x, y] of [[1, 0], [0.7, 0.7], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0.7, -0.7]]) await c.go(x, y, 340); await c.go(0, 0, 250); if (verb) { ph.word(verb); await c.press(); await ctx.wait(700); } } ctx.check();
    c.go(0, 0, 0); w.guide = null; ph.word(o.turn || 'Your turn'); if (o.begin) o.begin(); w.wake(); const from = new Map(m.ps.map((q) => [q, { d: 0, x: w.body(q).x, z: w.body(q).z }])), t0 = ctx.t(), all = m.ps.filter((q) => m.here(q)), ok = new Set();
    const done = o.tried || ((q) => { const f = from.get(q), b = w.body(q); f.d += Math.hypot(b.x - f.x, b.z - f.z); f.x = b.x; f.z = b.z; return f.d > 1.5 && (!verb || w.pressed(q)); });
    while (ctx.t() - t0 < (o.tries || 7000) && ok.size < all.length) { await ctx.wait(60); for (const q of all) if (!ok.has(q) && done(q)) { ok.add(q); m.ui.text(q, 'Ready'); m.ui.state(q, 'good'); } }
    await ctx.wait(400); w.live = false;
  } finally { w.guide = null; ph.off(); }
  await countIn(ctx, m, o.go);
}
