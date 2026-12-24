// Tune In: a melody plays. Hit the buzzer when you know it. The notes are drawn as they sound, so it still works with the TV muted.
// The picture: the gramophone starts beside the host; then everybody at their podiums, dancing, and the question board is a sheet of music; whoever was first, large, with the answers; the same again for what it was called.
import { el, fmt, pop, questionBoard } from '../../tv/kit.js';
import { subject } from '../../tv/show.js';
import { directed, reading } from '../../scene/travel.js';
import { styleOnce } from '../../shared/print.js';
import { TUNES } from '../../audio/tunes.js';
import { shuffle, store } from '../../shared/util.js';
import { deal } from '../questions.js';
import { reveal, knows } from './_quiz.js';
import { act, calm, wide, still, pick, alone } from './_type.js';
import { floor } from '../../scene/games/tune.js';

const WORTH = [1000, 800, 600, 400, 200], FINE = 200, LATE = 300, PICK = 5000, INTRO = 2100; // LATE: noticing a step is not the same moment as it being drawn
styleOnce('tune', `.tn .qboard{justify-content:flex-start}.tn-q{flex:none;width:316px;font-size:48px;line-height:1.04;text-align:left}.tn canvas{display:block;flex:none;margin-left:16px}
`);

/** tunes not heard lately, across evenings */
export function choose(n) { const heard = store.get('tunes', []), fresh = shuffle(TUNES.filter((t) => !heard.includes(t.id))), old = heard.map((id) => TUNES.find((t) => t.id === id)).filter(Boolean), out = fresh.concat(old).slice(0, n), ids = out.map((t) => t.id); store.set('tunes', heard.filter((id) => !ids.includes(id)).concat(ids).slice(-(TUNES.length - n))); return out; }
export default {
  id: 'tune', name: 'Tune In', kind: 'quiz', min: 1, secs: 75, how: ['Hit your buzzer when you know the tune!'], practice: { dome: { label: 'Buzz!' } },
  async play(ctx) {
    const list = choose(4), stage = floor(ctx); ctx.music(null);
    try { for (let i = 0; i < list.length; i++) await tune(ctx, stage, list[i], i, list.length); } finally { stage.show(false); subject(ctx.world); ctx.tv.tell(); ctx.tv.clearMarks(); calm(ctx); }
  },
};

/** the tune as a line of music that runs past a brass bar. → { node, draw(ms since it began) } */
function sheet(t, ev) {
  const W = 940, H = 146, X = 120, PX = 0.2, node = el('canvas', { width: W, height: H }), g = node.getContext('2d'), y = (v) => H - 26 - v * (H - 52);
  return { node, draw(x) {
    g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(217,169,92,.42)'; for (let k = 0; k < 5; k++) g.fillRect(0, 26 + k * (H - 52) / 4 - 1, W, 2);
    for (const e of ev) {
      const px = X + (e.at - x) * PX, len = e.len * PX - 34; if (px > W + 30 || px + len < -40) continue; const on = x >= e.at && x < e.at + e.len, past = !on && x >= e.at, h = y(e.v), up = e.v < 0.5 ? -1 : 1; g.globalAlpha = Math.min(1, Math.max(0, (W - 6 - px) / 60)); g.fillStyle = on ? '#ffd98a' : past ? '#5b74a8' : '#f6f0e2';
      if (len > 14) { g.globalAlpha *= 0.4; g.fillRect(px + 14, h - 4, Math.min(len, W - px), 8); g.globalAlpha /= 0.4; }
      const s = on ? 1.28 : 1; g.beginPath(); g.ellipse(px, h, 15 * s, 11 * s, -0.36, 0, Math.PI * 2); g.fill(); g.fillRect(up < 0 ? px + 10 * s : px - 13 * s, up < 0 ? h - 48 : h, 4, 48);
    }
    g.globalAlpha = 1; g.fillStyle = '#f0c67c'; g.fillRect(X - 3, 4, 6, H - 8);
  } };
}

async function tune(ctx, stage, t, i, of) {
  const { world: w, audio, tv } = ctx, q = { q: 'Name that tune', a: t.title, w: t.w, cat: 'music', d: 2 }, { options, right } = deal(q), by = /trad/i.test(t.composer) ? t.composer : 'By ' + t.composer, every = 2700 - i * 300, choose = ctx.time(PICK), total = every * WORTH.length + 600;
  const beat = 60000 / t.bpm, pitch = t.notes.filter((x) => x[0]).map((x) => x[0]), lo = Math.min(...pitch), hi = Math.max(...pitch), ev = []; let sum = 0; for (const [m, b] of t.notes) { if (m) ev.push({ at: sum * beat, len: b * beat, v: (m - lo) / Math.max(1, hi - lo) }); sum += b; } const whole = sum * beat + 900, paper = sheet(t, ev);
  let play = null, n = 0, loop = 0, spent = 0, at = 0, won = null; const out = new Set(), know = new Map(), when = (p) => { if (!know.has(p)) know.set(p, Math.min(4.5, 0.9 + Math.random() * 3.2 + (1 - p.skill) * 1.7) * every); return know.get(p); };
  const start = () => { if (ctx.game.speed) return; try { play = audio.tune(t.notes, { bpm: t.bpm, voice: t.voice }); } catch (e) { console.warn('tune', e); } }, stop = () => { if (play) play.stop(); play = null; };
  const tick = (ms) => { if (ms > (loop + 1) * whole) { loop++; n = 0; start(); } const x = ms - loop * whole; while (n < ev.length && ev[n].at <= x) { if (x - ev[n].at < 400) stage.note(ev[n].len > beat); n++; } paper.draw(x); };
  const face = (opts) => { const b = questionBoard({ q: 'Name that tune', options: opts, cat: `Tune ${i + 1} of ${of}` }); b.node.classList.add('tn'); b.node.querySelector('.qboard').replaceChildren(el('div.tn-q', 'Name that tune'), paper.node); b.node.append(worth); return b; }, worth = el('div.worth', '+' + fmt(WORTH[0]));
  const dance = () => { for (const p of ctx.players) act(ctx, p, out.has(p) ? 'idle' : 'dance', out.has(p) ? 'sad' : 'happy'); }, live = directed(w); for (const p of ctx.players) { const a = w.actor(p); if (a) a.lookAt(null); }
  tv.clearMarks(); tv.tell(); tv.say('');
  try {
    while (!won && spent < total && ctx.players.some((p) => !out.has(p))) {
      // ---- it plays, and every buzzer is live from the first note
      const root = face([]).node, first = live && !spent; ctx.screen(root); let cut = !first; if (first) { root.classList.add('cut'); tv.where('free', true); if (w.set.arrange) w.set.arrange(null); reading(w, i, INTRO + 400); subject(w, 'tune', '', 'Name that tune', true); stage.show(true); } else still(ctx, 0); if (!live) w.shot('question', 0);
      const board = () => { cut = true; stage.show(false); subject(w); root.classList.remove('cut'); tv.where('quiz', true); wide(ctx, i, total); };
      for (const p of out) tv.mark(p, 'out'); const t0 = spent, can = ctx.players.filter((p) => !out.has(p)); n = loop = 0; dance(); stage.spin(true); start(); ctx.look('Out for this one', ctx.players.filter((p) => out.has(p)));
      const off = ctx.raf((_, ms) => { tick(ms); if (!cut && ms > INTRO) board(); const k = Math.min(WORTH.length - 1, Math.floor((t0 + ms) / every)); if (k > at) { at = k; worth.textContent = '+' + fmt(WORTH[at]); pop(worth); ctx.sfx('step', { vol: 0.4, pitch: 0.8 }); } }); let got;
      try { got = await ctx.ask({ w: 'pad', to: can, p: { dome: { label: 'I know!' }, bars: [null, null, null, null] }, ms: total - spent, until: 'first', grace: 150, timer: false, ok: (_, d) => d === 'dome', bot: (p) => ({ after: Math.max(500 + Math.random() * 900, when(p) - t0), d: 'dome' }) }); } finally { off(); stage.spin(false); stop(); }
      const hit = [...got][0]; if (!hit) break; const [p, x] = hit; spent = Math.min(total, t0 + x.ms); if (!ctx.players.includes(p)) { out.add(p); continue; } const pts = WORTH[Math.max(0, Math.min(at, Math.floor((spent - LATE) / every)))]; worth.textContent = '+' + fmt(pts);
      // ---- the picture is theirs
      stage.show(false); subject(w); ctx.sfx('buzz', { player: p.look }); ctx.fx(p, 'turn'); const b = face(options), page = b.node; ctx.screen(page); tv.tell(p, 'First!'); w.cue('buzz', { player: p, ms: choose + 1500 }); pick(ctx, p, choose + 1500); for (const y of ctx.players) act(ctx, y, y === p ? 'think' : 'idle', y === p ? 'think' : 'idle'); ctx.look(`${p.name} buzzed`, ctx.players.filter((y) => y !== p));
      const a = await ctx.ask({ w: 'pad', to: [p], p: { bars: options.map((o) => ({ text: o })) }, ms: choose, ok: (_, d) => d >= 0 && d < options.length, bot: () => ({ after: 900 + Math.random() * 1200, d: knows(p, 1.4) ? right : (right + 1 + Math.floor(Math.random() * 3)) % 4 }) }), ok = a.has(p) && a.get(p).d === right; tv.tell();
      if (ok) { won = p; start(); act(ctx, p, 'cheer', 'happy'); await reveal(ctx, { board: b, options, right, got: a }, { q: { ...q, fact: '' }, to: [p], hold: 1400, score: () => pts }); await alone(ctx, page, p, [t.title, t.aka ? `${t.aka}. ${by}` : by], 2500); break; }
      out.add(p); p.stats.asked++; p.stats.streak = 0; if (a.has(p)) b.set(a.get(p).d, 'wrong'); ctx.sfx('wrong'); w.cue('wrong', { player: p, ms: 1300 }); if (ctx.players.includes(p)) { const lost = ctx.award(p, -FINE); if (!lost) tv.tell(p, a.has(p) ? 'Wrong' : 'Too slow'); ctx.fx(p, 'bad'); act(ctx, p, 'idle', 'shock'); } await ctx.wait(1300); tv.tell();
    }
    if (!won) { const b = face(options); stage.show(false); subject(w); worth.remove(); ctx.screen(b.node); if (live) still(ctx, 0); else w.shot('question', 0); for (const p of ctx.players) act(ctx, p, 'idle', 'sad'); b.reveal(right, { fact: `${t.aka ? t.aka + '. ' : ''}${by}` }); ctx.sfx('reveal'); w.cue('gasp'); await ctx.wait(2600); }
  } finally { stop(); stage.spin(false); }
}
