// Abandon Raft: a game of chicken on a sinking swan. First to jump is out, and so is everybody still aboard when she sinks. One jump tips her over: move!
import { Mini, Knockout, rnd, err } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { scene } from '../../scene/games/swan.js';

const PLACE = ['The lagoon', 'The rapids', 'The waterfall'], RED = 0.6, STOP = 75000;
/** k = voyage, with no ceiling: ticks shorten, water climbs quicker and in bigger gulps, and she tips sooner after the first jump */
const tick = (k) => 190 + 430 * Math.pow(0.86, k), rise = (k) => 0.055 + 0.007 * k, gulp = (k) => Math.min(0.4, 0.12 + 0.05 * k), tip = (k) => 330 + 620 * Math.pow(0.8, k);
// A duel is two lives each, or it would be over in one jump, and sinking together costs both of them one.
export default {
  id: 'swan', name: 'Abandon Raft', kind: 'mini', min: 1, secs: 48, tag: 'nerve',
  how: ['First to jump is out. So is anyone who sinks!', 'Last one standing wins!'], practice: { dome: { label: 'Jump!' } },
  async play(ctx) {
    const m = new Knockout(ctx, ctx.players.length === 2 ? 2 : 1), S = scene(ctx, m.ps), t0 = ctx.t(), now = () => ctx.t() - t0, jumps = new Map(), fate = new Map(), boo = new Map(); let k = 0, sailing = false, sunkAt = Infinity, water = 0, first = Infinity, aboard = [], again = 0, drowned = false, hush = false;
    const pad = (p, note) => h.set(p, !m.is(p) ? Knockout.toy : { dome: sailing && aboard.includes(p) ? { label: 'Jump!' } : false, bars: [], multi: true, note: note || '', big: !!note });
    const jump = (p, ms) => { jumps.set(p, ms); aboard = aboard.filter((x) => x !== p); S.jump(p); ctx.sfx('splat', { player: p.look }); ctx.fx(p, 'tick'); pad(p, 'Overboard!'); if (first === Infinity) { first = now(); m.ui.head('Jump!', ''); S.level(0.97); S.mood(aboard, 1); S.bite(); ctx.sfx('honk', { pitch: 0.7 }); } };
    // out already: soak whoever is still dry. It changes nothing
    const heckle = (p) => { if (hush || now() < (boo.get(p) || 0)) return; boo.set(p, now() + 700); const q = aboard[Math.floor(Math.random() * aboard.length)]; S.splash(p, q, false); ctx.sfx('splat', { pitch: 1.5, vol: 0.4 }); };
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true }, input: (p, x, d, ms) => { if (x !== 'press' || d !== 'dome') return; if (!m.is(p)) heckle(p); else if (sailing && ms < sunkAt && aboard.includes(p)) jump(p, ms); },
      bot: async (p, emit, wait) => { for (let was = -1, nerve = 0; ;) { await wait(30); if (!m.is(p)) { await wait(rnd(900, 3200)); emit('press', 'dome'); continue; } if (!sailing || !aboard.includes(p)) continue; if (was !== k) { was = k; nerve = m.solo ? 0.8 + err(0.08) : 0.8 + 0.24 * p.skill + err(0.13); } if (first < Infinity) { await wait(Math.max(190, 520 - 230 * p.skill + err(95))); emit('press', 'dome'); await wait(300); } else if (water >= nerve) { await wait(rnd(60, 260)); if (first === Infinity) emit('press', 'dome'); } } },
    });
    try {
      for (k = 0; !m.over() && m.alive.some((p) => m.here(p)) && now() < STOP; k++) {
        const crew = m.alive, place = k === 0 ? 1 : k === 1 && crew.length > 2 ? 2 : 3; aboard = crew.slice(); jumps.clear(); water = 0; first = sunkAt = Infinity; hush = false; S.board(crew, place, fate); for (const p of crew) { m.ui.state(p, ''); m.ui.text(p, ''); } m.ui.head(k ? '' : 'First to jump is out!', ''); ctx.sfx('honk', { pitch: 1.3 - place * 0.12 });
        sailing = true; m.ps.forEach((p) => pad(p)); if (S.fresh() || (crew.length === 2 && m.ps.length > 2)) { stageBanner(ctx, place, '', { ms: 1200, title: crew.length === 2 ? 'Last two!' : PLACE[place - 1] }).catch(() => {}); ctx.wait(500).then(() => S.home(700), () => {}); await ctx.wait(700); } else await ctx.wait(250);
        for (let next = now() + tick(k); aboard.length;) {
          await ctx.wait(35); const t = now(); if (first < Infinity) { if (crew.length === 2 || t >= first + tip(k)) { sunkAt = t; break; } continue; } if (!m.solo && m.alive.length < 2) break; if (t < next) continue; next = t + tick(k) * rnd(0.55, 1.45); // the wait before each gurgle is never the same twice
          const g = Math.random() < gulp(k); water += g ? rnd(0.14, 0.26) : rise(k) * rnd(0.4, 1.6); if (water >= 1) { sunkAt = t; break; } S.level(water); S.mood(aboard, water); if (g) S.bite(); if (aboard.length) S.stare(aboard[Math.floor(Math.random() * aboard.length)]); ctx.sfx(g ? 'splat' : 'bubble', { pitch: g ? 0.6 : 0.7 + water * 0.8 });
        }
        if (sunkAt < Infinity) await ctx.wait(170 + ctx.lag); // a jump pressed just in time may still be on its way
        sailing = false; m.ui.head('', ''); const early = Math.min(...jumps.values()), chicken = m.solo ? [...jumps.keys()].filter(() => water < RED) : [...jumps].filter(([, ms]) => ms === early).map(([p]) => p), sunk = crew.length === 2 && jumps.size ? [] : aboard.slice(); let outs = [...chicken, ...sunk].filter((p) => m.is(p)); hush = true;
        if (sunk.length) { ctx.sfx('crash'); S.level(1); if (place === 3) S.over(sunk); else S.sink(sunk); }
        if (again > 1 && chicken.length && chicken.length < crew.length) outs = chicken; // twice nobody was left: from now on she lets the swimmers back on
        const both = m.most > 1 && crew.length === 2 && outs.length === 2; if (both && crew.every((p) => m.left.get(p) < 2)) drowned = true; // a duel: going down together costs both a life, and the last one takes them both. Without that nobody would ever have a reason to jump
        if (outs.length && !both && !m.spare(outs)) { // that would be everybody. Once: again, and faster. After that she keeps them
          if (jumps.size || again < 2) { again++; if (place === 3) { await ctx.wait(400); S.plunge(sunk); await ctx.wait(800); } else await ctx.wait(1000); m.ps.forEach((p) => pad(p, 'Again!')); await stageBanner(ctx, 3, '', { ms: 900, title: jumps.size || again < 2 ? 'Again!' : 'Again! Last mercy!' }); continue; }
          drowned = true;
        }
        for (const p of sunk) if (outs.includes(p)) fate.set(p, 'weed'); for (const p of chicken) fate.set(p, 'chook'); if (outs.length) { again = 0; if (m.most > 1) outs.forEach((p) => m.lose(p)); else m.out(outs); for (const p of outs) { m.ui.text(p, fate.get(p) === 'chook' ? 'Chicken!' : 'Sunk!'); if (m.is(p)) fate.delete(p); } m.ps.forEach((p) => pad(p, 'Phew!')); }
        if (sunk.length) { ctx.sfx('laugh', { delay: 0.3 }); if (place === 3) { await ctx.wait(450); S.plunge(sunk); ctx.sfx('whoosh'); await ctx.wait(1250); } else await ctx.wait(1500); } else ctx.sfx('laugh');
        if (chicken.length) { S.chook(chicken[0]); ctx.sfx('quack', { pitch: 0.8 }); await ctx.wait(1500); } else if (!sunk.length) await ctx.wait(500);
      }
      h.close(); S.end(fate); if (drowned) { m.ps.forEach((p) => m.pips.set(p, 0)); await Mini.prototype.finish.call(m, 'She took everybody!'); } else await m.finish(m.solo ? `${k} voyages!` : '', '', k / 7);
    } finally { h.close(); S.done(); }
  },
};
