// How a mini-game explains itself. The sign in front of it (host/ready.js) says what to do; the players' own characters do it behind the sign, over and over, and the phone drawn on the sign moves with them, until everybody has pressed Ready.
// Then everybody tries it, WARM ms at most and only the first time in an evening, and it starts. ready(p), once for each player: p has pressed Ready, whoever isn't demonstrating may salute. show(c) has to clear away what its last run left behind; c.wait(ms) (b.wait for the buzzer games) ends a run the moment everybody is ready.
import { el } from '../../tv/kit.js';
import { PLAYER_LOOKS, PLAYER_SIGNS } from '../../shared/brand.js';
import { caption } from '../../scene/games/_craft.js';
import { ask } from '../ready.js';
import { soft } from '../ready-rules.js';

const WARM = 4000, REST = 2600; // REST: between two runs, when the monkeys go back to annoying each other
/** has this game been warmed up tonight? Asking counts as doing it */
function warm(ctx) { const g = ctx.game, l = (g.warmed = g.warmed || new Set()), was = l.has(ctx.round.id); l.add(ctx.round.id); return was; }
/** the sign, with run(stage) again and again behind it. Its sounds are for the first time, later they are far away */
async function behind(ctx, o, run) {
  const sfx = ctx.sfx, fx = ctx.fx; let n = 0; ctx.fx = () => {}; ctx.sfx = (name, q) => sfx.call(ctx, name, { ...q, vol: ((q && q.vol) || 1) * (n ? 0.3 : 0.8) });
  try { await ask(ctx, { ready: o.ready ? (p) => o.ready(p) : null, behind: async (s) => { const w = ctx.world; if (w.missing().length) await Promise.race([w.full(), s.wait(20000)]); /* somebody's body is still being made: the sign is up, the demonstration begins when there is somebody to see */ for (;;) { await run(s); n++; if (o.between) o.between(); await s.wait(REST); } } }); } finally { ctx.sfx = sfx; ctx.fx = fx; }
}

/** the big drawn buzzer. down(ms) presses it (and holds it that long), word(text) says what it does */
export function buzzer(ctx, text) {
  const cap = el('i.cap'), w = el('b', text), node = el('div.coach', el('div.dome2', el('i.base'), cap), w); ctx.stage.append(node); let n = 0;
  return { node, word(t, good) { w.textContent = t; node.dataset.good = good ? '1' : ''; }, async down(ms = 170) { const k = ++n; node.classList.add('down'); ctx.sfx('pop', { vol: 0.5 }); await ctx.wait(ms); if (k === n) node.classList.remove('down'); }, off() { node.remove(); } };
}
/**
 * o: { word: 'Jump!' (what the buzzer does), show: async (buzzer) => the demonstration (up to 5 s), begin(): everybody can try, tried(p) → true once p has done it, tries: ms at most, end(): stop trying, go: 'Run!' }
 */
export async function lesson(ctx, m, o) {
  caption(m, ''); const sign = !!ctx.brief, known = warm(ctx) && sign; if (sign) await behind(ctx, o, (s) => { const d = { node: s.hands.node, word: s.hands.word, wait: s.wait, down: (ms = 170) => { ctx.sfx('pop', { vol: 0.5 }); return s.hands.press(ms); }, off() {} }; d.word(''); return o.show(d); });
  if (known) { o.begin(); o.end(); await countIn(ctx, m, o.go); return; }
  const b = Object.assign(buzzer(ctx, o.word), { wait: (ms) => ctx.wait(ms) });
  try {
    if (!sign) { ctx.look('Watch the TV'); await o.show(b); } ctx.check();
    b.word(`${o.turn || 'You try!'}`, true); o.begin(); const t0 = ctx.t(), all = m.ps.filter((p) => m.here(p)), ok = new Set();
    while (ctx.t() - t0 < (sign ? WARM : o.tries || 6000) && ok.size < all.length) { await ctx.wait(60); for (const p of all) if (!ok.has(p) && o.tried(p)) { ok.add(p); m.ui.text(p, 'Got it!'); m.ui.state(p, 'good'); ctx.sfx('right', { vol: 0.4 }); } }
    await ctx.wait(sign ? 300 : 500); o.end();
  } finally { b.off(); }
  await countIn(ctx, m, o.go);
}
/** 3, 2, 1, and off */
export async function countIn(ctx, m, word) {
  m.ui.clear(); const n = el('div.countin'); ctx.stage.append(n);
  try { for (const t of ['3', '2', '1']) { n.replaceChildren(el('b', t)); ctx.sfx('count', { vol: 0.8 }); await ctx.wait(480); } } finally { n.remove(); }
  const go = el('div.countin', el('b.go', word || 'Go!')); ctx.stage.append(go); ctx.sfx('go'); ctx.wait(650).then(() => go.remove(), () => go.remove());
}

/** a phone held sideways, drawn: move(x, y) pushes the thumb, press() the button, word(text) says what it does */
export function sidePhone(ctx, p, { verb, text = '' } = {}) {
  const knob = el('i.knob'), btn = el('i.btn', { html: `<svg viewBox="0 0 24 24"><path d="${PLAYER_SIGNS[PLAYER_LOOKS[p.look].sign]}" fill="currentColor"/></svg>` }), t1 = el('i.thumb.l'), t2 = el('i.thumb.r'), w = el('b', text); let n = 0;
  const node = el('div.coach2', { style: { '--c': p.color, '--k': p.ink } }, el('div.ph', el('i.base'), knob, verb ? btn : null, t1, verb ? t2 : null), w); ctx.stage.append(node);
  return { node, word(t) { w.textContent = t; }, move(x, y) { knob.style.transform = t1.style.transform = `translate(${x * 34}px,${y * 34}px)`; }, async press(ms = 200) { const k = ++n; node.classList.add('down'); await ctx.wait(ms); if (k === n) node.classList.remove('down'); }, off() { node.remove(); } };
}
/**
 * The lesson of a walking game (w = the Walk of _walk.js). One player's character is led about by the drawn phone, then everybody tries, then 3, 2, 1.
 * o: { show: async (c) => {…} the demonstration, at most 5 s: c.p, c.body, c.go(x, y, ms) walks, c.press() presses for real, c.wait(ms), c.phone.word(text); left out = a small round and one press
 *      turns: true = every run shows another player (c.p) · between(): a run is over, REST ms until the next
 *      begin(): after the demonstration, put everybody in place · tried(p) → true (default: walked a little, and pressed if there is a button) · tries: ms at most · word: 'Walk', turn: 'Your turn', go: 'Go!' }
 */
export async function stickLesson(ctx, m, w, o = {}) {
  const sign = !!ctx.brief, known = warm(ctx) && sign, verb = w.o.verb, people = m.ps.filter((x) => !x.bot), who = people.length ? people : m.ps; let p = who[0], ph = null, n = 0; caption(m, '');
  /** wait: ctx.wait, or one that throws the moment everybody is ready */
  const act = (phone, wait) => ({ p, body: w.body(p), phone, wait, go(x, y, ms = 700) { w.guide.x = x; w.guide.y = y; phone.move(x, y); return soft(wait(ms)); }, press() { if (w.o.press) w.o.press(p, w.body(p)); return soft(phone.press(200, wait)); } });
  const run = async (c) => { w.live = true; w.guide = { p, x: 0, y: 0 }; if (o.show) await o.show(c); else { for (const [x, y] of [[1, 0], [0.7, 0.7], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0.7, -0.7]]) await c.go(x, y, 340); await c.go(0, 0, 250); if (verb) { c.phone.word(verb); await c.press(); await c.wait(700); } } ctx.check(); c.phone.word(o.word || 'Walk'); };
  const start = () => { w.guide = null; if (o.begin) o.begin(); w.wake(); };
  try {
    if (sign) await behind(ctx, o, (s) => { if (o.turns) p = who[n++ % who.length]; s.hands.word(o.word || 'Walk'); return run(act(s.hands, s.wait)); });
    if (known) { start(); w.live = false; } else {
      ph = sidePhone(ctx, p, { verb, text: o.word || 'Walk' }); if (!sign) { ctx.look('Watch the TV'); await run(act(ph, (ms) => ctx.wait(ms))); }
      ph.move(0, 0); ph.word(o.turn || 'Your turn'); w.live = true; start(); const from = new Map(m.ps.map((q) => [q, { d: 0, x: w.body(q).x, z: w.body(q).z }])), t0 = ctx.t(), all = m.ps.filter((q) => m.here(q)), ok = new Set();
      const done = o.tried || ((q) => { const f = from.get(q), b = w.body(q); f.d += Math.hypot(b.x - f.x, b.z - f.z); f.x = b.x; f.z = b.z; return f.d > 1.5 && (!verb || w.pressed(q)); });
      while (ctx.t() - t0 < (sign ? WARM : o.tries || 7000) && ok.size < all.length) { await ctx.wait(60); for (const q of all) if (!ok.has(q) && done(q)) { ok.add(q); m.ui.text(q, 'Got it'); m.ui.state(q, 'good'); } }
      await ctx.wait(sign ? 250 : 400); w.live = false;
    }
  } finally { w.guide = null; if (ph) ph.off(); }
  await countIn(ctx, m, o.go);
}
