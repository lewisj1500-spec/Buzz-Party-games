// Nine-Second Nap: hold the dome, let go after exactly so many seconds. Three naps (five, seven, nine) while a gigantic owl counts them wrong.
import { Mini, rnd, err } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { scene } from '../../scene/games/nap.js';
import { speech } from '../../scene/games/_a.js';

const NAPS = [5000, 7000, 9000], WORD = ['five', 'seven', 'nine'], LATEST = 2500, BULL = 300;
const COUNTS = [
  ['One…', 'Two…', 'Four…', 'Four again…', 'Eleven…', 'Lunch…', 'Five! No…', 'Seven…'],
  ['Ten…', 'Nine…', 'Oops, up…', 'Three…', 'Fivety…', 'Six…', 'What’s next?', 'Seven! Joking…', 'Two…'],
  ['One…', 'One and a bit…', 'Three…', 'Moon…', 'Five…', 'Nine!', 'Not really…', 'Thunder…', 'Eight…', 'Lost count…', 'One…'],
];
export default {
  id: 'nap', name: 'Nine-Second Nap', kind: 'mini', min: 1, secs: 52, tag: 'mind',
  how: ['Hold to nap, and let go after exactly the right time!'], practice: { dome: { label: 'Hold' }, hold: true },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps), say = speech(ctx, m.ui.node, S.mouth), t0 = ctx.t(), now = () => ctx.t() - t0; let stage = 0, on = false, open = 0, down = new Map(), held = new Map(), lost = new Set();
    const pad = (p, note) => h.set(p, { dome: note ? false : { label: 'Hold to nap' }, multi: true, hold: true, note: note || `Nap for ${WORD[stage]} seconds`, big: !!note });
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true, hold: true },
      input: (p, k, d, ms) => {
        if (!on) return; if (k === 'press' && d === 'dome' && !down.has(p) && !held.has(p) && !lost.has(p) && ms >= open && ms <= open + LATEST) { down.set(p, ms); S.sleep(p); ctx.sfx('snore', { vol: 0.35, pitch: 0.8 + p.look * 0.05 }); }
        else if (k === 'release' && d && d.b === 'dome' && down.has(p)) { const x = Number.isFinite(d.held) ? d.held : ms - down.get(p); down.delete(p); if (x < 1000) { S.up(p); return; } held.set(p, x); S.pretend(p); pad(p, 'Shh. Play asleep'); } // under a second: a slip of the thumb, try again
      },
      bot: async (p, emit, wait) => { for (let was = -1; ;) { await wait(100); if (!on || was === stage) continue; was = stage; await wait(rnd(200, 1000)); if (!on) continue; const n = Math.max(1200, NAPS[stage] + err(NAPS[stage] * (0.24 - 0.17 * p.skill) + 150)); emit('press', 'dome'); await wait(n); emit('release', { b: 'dome', held: n }); } },
    });
    try {
      for (stage = 0; stage < 3 && m.live.length; stage++) {
        down = new Map(); held = new Map(); lost = new Set(); const goal = NAPS[stage], lie = COUNTS[stage]; S.stage(stage + 1); m.ui.clear(); ctx.music(null); m.ui.head(`Nap for ${WORD[stage]} seconds`, ''); ctx.sfx(stage === 2 ? 'crash' : 'gong', { vol: 0.6 }); open = now(); on = true; m.ps.forEach((p) => pad(p));
        stageBanner(ctx, stage + 1, '', { ms: 1200, title: `${WORD[stage][0].toUpperCase() + WORD[stage].slice(1)} seconds!` }).catch(() => {}); ctx.wait(700).then(() => S.home(800), () => {});
        for (let i = 0, next = 1500, all = 0; ;) {
          await ctx.wait(100); const t = now() - open; if (t > goal + 3000) break; for (const p of [...down.keys()]) if (!m.here(p)) { down.delete(p); lost.add(p); S.up(p); }
          if (t > next) { say(lie[i++ % lie.length]); S.hoot(); ctx.sfx('tock', { pitch: rnd(0.8, 1.2) }); if (stage && i % 2) S.sheep(); next = t + rnd(560, 1300) - stage * 100; }
          if (m.live.every((p) => held.has(p) || lost.has(p) || (t > LATEST + 400 && !down.has(p)))) { if (!all) all = t; if (t - all > 400) break; } else all = 0;
        }
        await ctx.wait(300); on = false; for (const [p, at] of down) held.set(p, now() - at); say(''); m.ui.head('', ''); m.ps.forEach((p) => pad(p, 'Rise and shine!')); S.lights(true); ctx.sfx('honk'); await ctx.wait(400);
        // worst first, best last
        const off = (p) => Math.abs(held.get(p) - goal), rank = m.ps.filter((p) => held.has(p) && !p.gone).sort((a, b) => off(b) - off(a)), none = m.ps.filter((p) => !held.has(p) && !p.gone); for (const p of none) { S.never(p); m.ui.text(p, 'No nap'); }
        for (let j = 0; j < rank.length; j++) {
          const p = rank[j], last = j === rank.length - 1, close = off(p) <= BULL, late = held.get(p) > goal, secs = (held.get(p) / 1000).toFixed(2); if (last && rank.length > 1) { ctx.sfx('drumroll', { dur: 0.5 }); await ctx.wait(450); }
          S.show(p, last || close ? 'good' : late ? 'late' : 'early', last); m.ui.text(p, secs + ' s'); if (last) m.ui.state(p, 'good'); m.add(p, (none.length + rank.filter((q) => off(q) > off(p) + 30).length + (close ? 2 : 0)) * (stage + 1)); ctx.fx(p, last ? 'good' : 'tick'); ctx.sfx(last ? 'right' : late ? 'splat' : 'boing', { player: p.look }); await ctx.wait(last ? 1500 : 420);
        }
        S.home(400); await ctx.wait(350);
      }
      h.close(); m.ui.clear(); await m.finish('Good morning!');
    } finally { h.close(); S.done(); }
  },
};
