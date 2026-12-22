// Nine-Second Nap: hold the dome for exactly nine seconds, in the dark, while an owl with a clock in its belly counts it wrong.
import { Mini, rnd, err } from './_mini.js';
import { scene } from '../../scene/games/nap.js';
import { labels } from '../../scene/games/_a.js';
import { pick } from '../../shared/util.js';

const NINE = 9000, CLOSE = 14500, LATEST = 5000;
const COUNTS = [
  ['One…', 'Two…', 'Four…', 'Four again…', 'Eleven…', 'Lunch…', 'Six-ish…', 'Nine! No…', 'Seven…', 'Still seven…', 'Tuesday…', 'Twelve?'],
  ['Ten…', 'Nine…', 'Eight…', 'Oops, up…', 'Three…', 'Five…', 'Fivety…', 'Six…', 'What comes next?', 'Nine! Joking…', 'Two…', 'Good night…'],
  ['One…', 'One and a bit…', 'Three…', 'Moon…', 'Five…', 'Nine!', 'Not really…', 'Six…', 'Eight…', 'Lost count…', 'Start again…', 'One…'],
];
export default {
  id: 'nap', name: 'Nine-Second Nap', kind: 'mini', min: 2, secs: 28, tag: 'mind',
  how: ['Hold the dome for exactly nine seconds.', 'Never trust the owl.'], practice: { dome: { label: 'Hold' }, hold: true },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps), L = labels(ctx, m.ui.node, m.ps), say = L.say(1290, 250);
    ctx.music(null); const down = new Map(), held = new Map(), lost = new Set(); let h = null, on = true;
    const pad = { dome: { label: 'Hold to sleep' }, multi: true, hold: true, note: 'Nine seconds. No peeking!' };
    try {
      m.ui.head('Lights out!', 'Sleep for exactly nine seconds'); ctx.look('Lights out…'); ctx.sfx('snore'); await ctx.wait(1700);
      h = ctx.open({
        w: 'pad', p: pad,
        input: (p, k, d, ms) => {
          if (!on || held.has(p) || lost.has(p)) return;
          if (k === 'press' && d === 'dome' && !down.has(p) && ms <= LATEST) { down.set(p, ms); S.sleep(p); L.set(p, 'Zzz', 'quiet'); ctx.sfx('snore', { vol: 0.35, pitch: 0.8 + p.look * 0.05 }); }
          else if (k === 'release' && d && d.b === 'dome' && down.has(p)) {
            const n = Number.isFinite(d.held) ? d.held : ms - down.get(p); down.delete(p); if (n < 1000) { S.up(p); L.set(p, ''); return; } // a slip of the thumb: try again
            held.set(p, n); S.pretend(p); h.set(p, { dome: false, multi: true, hold: true, note: 'Shh. Pretend to be asleep', big: true });
          }
        },
        bot: async (p, emit, wait) => { await wait(rnd(300, 2400)); const n = Math.min(12000, Math.max(1500, NINE + err(1800 * (1 - p.skill) + 200))); emit('press', 'dome'); await wait(n); emit('release', { b: 'dome', held: n }); },
      });
      m.ui.head('Hold… now!', 'Let go after nine seconds'); ctx.sfx('gong', { vol: 0.5 });
      const lie = pick(COUNTS), t0 = ctx.t(); let i = 0, next = 1500, all = 0;
      for (;;) {
        await ctx.wait(100); const t = ctx.t() - t0; if (t > CLOSE) break;
        for (const p of [...down.keys()]) if (!m.here(p)) { down.delete(p); lost.add(p); S.up(p); }
        if (t > next) { say(lie[i++ % lie.length]); S.hoot(); if (Math.random() < 0.2) ctx.sfx('gong', { vol: 0.35, pitch: rnd(0.9, 1.4) }); else ctx.sfx('tock', { pitch: rnd(0.8, 1.2) }); if (i === 2) m.ui.head('Zzz…', 'Don’t listen to the owl'); next = t + rnd(520, 1500); }
        if (m.live.every((p) => held.has(p) || lost.has(p) || (t > LATEST + 400 && !down.has(p)))) { if (!all) all = t; if (t - all > 700) break; } else all = 0;
      }
      on = false; for (const [p, at] of down) held.set(p, ctx.t() - t0 - at); h.close(); say(''); L.clear(); ctx.look('Who slept nine seconds?');
      // worst first
      m.ui.head('Rise and shine!', 'Nine seconds was the target'); S.lights(true); ctx.sfx('honk'); await ctx.wait(900);
      const off = (p) => Math.abs(held.get(p) - NINE), order = m.ps.filter((p) => held.has(p) && !p.gone).sort((a, b) => off(b) - off(a)), none = m.ps.filter((p) => !held.has(p) && !p.gone);
      for (const p of none) { S.never(p); L.set(p, lost.has(p) ? 'Lost' : 'Wide awake', 'bad'); } if (none.length) { ctx.sfx('aww', { vol: 0.5 }); await ctx.wait(500); }
      const gap = Math.max(260, Math.min(750, 4200 / Math.max(1, order.length)));
      for (let j = 0; j < order.length; j++) {
        const p = order[j], last = j === order.length - 1, close = off(p) <= 250, secs = (held.get(p) / 1000).toFixed(2), late = held.get(p) > NINE; if (last && order.length > 1) { ctx.sfx('drumroll', { dur: 0.8 }); await ctx.wait(800); }
        S.show(p, last || close ? 'good' : late ? 'late' : 'early'); L.set(p, secs, last || close ? 'good' : 'quiet');
        const beat = none.length + order.filter((q) => off(q) > off(p) + 50).length; m.add(p, beat + (close ? 1 : 0)); ctx.fx(p, last ? 'good' : 'tick'); ctx.sfx(last ? 'right' : late ? 'splat' : 'boing', { player: p.look }); if (last) m.ui.head(`${p.name}: ${secs} seconds!`, close ? 'That is uncanny' : 'Closest to nine'); await ctx.wait(gap);
      }
      await ctx.wait(1500); await m.finish(order.length ? 'Good morning!' : 'Nobody slept a wink!');
    } finally { if (h) h.close(); S.done(); }
  },
};
