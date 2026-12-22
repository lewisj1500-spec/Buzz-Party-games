// Look Out Below: one runs up and down a log over the river, everybody else swings on vines above and drops fruit. The buzzer turns the runner round, and lets go of the fruit for the rest. One go each; whoever stays on the log longest wins.
import { Mini, rnd, gloat } from './_mini.js';
import { lesson } from './_lesson.js';
import { shuffle } from '../../shared/util.js';
import { caption } from '../../scene/games/_craft.js';
import { canopy } from '../../scene/games/vines.js';

const EDGE = 5.3, FALL = 13, WIDE = 0.7, MOST = 15, TIP = 100; // half the log, gravity, how near is a hit, seconds at most, points for a hit
export default {
  id: 'vines', name: 'Look Out Below', kind: 'mini', tag: 'dodge', min: 2, secs: 55, shown: true, how: [],
  async play(ctx) {
    const m = new Mini(ctx), S = canopy(ctx, m), T = () => ctx.t() - t0, armed = new Map(); let t0 = ctx.t(), runner = null, x = 0, dir = 1, pace = 4.4, live = false, hot = false, fruit = [], began = 0, hit = null; const tried = new Set();
    for (const p of m.ps) m.ui.pips(p, '–');
    const pad = (p) => ({ multi: true, bars: [], dome: { label: p === runner ? 'Turn!' : 'Drop!' }, note: p === runner ? 'Run for your life!' : '' });
    const drop = (p) => { if (T() < (armed.get(p) || 0)) return; armed.set(p, T() + (hot ? [0, 0, 600, 850, 1200, 1500][m.ps.length] : 600)); const a = S.hand(p), f = { p, x: a.x, y: a.y, vx: a.vx * 0.55, vy: 0 }; fruit.push(f); S.let(p, f, armed.get(p) - T()); ctx.sfx('whistle', { player: p.look, vol: 0.25, down: true }); };
    const turn = () => { dir = -dir; S.turn(dir); ctx.sfx('squeak', { player: runner.look, vol: 0.4 }); };
    const press = (p) => { if (!live) return; tried.add(p); if (p === runner) turn(); else drop(p); };
    const h = ctx.open({ w: 'pad', to: m.ps, p: pad, input: (p, k, d) => k === 'press' && d === 'dome' && press(p),
      async bot(p, emit, wait) {
        const s = p.skill; let calm = 0;
        for (;;) {
          await wait(40); if (!live) continue;
          if (p === runner) { // look where the falling fruit will land and get away from it
            if (T() < calm) continue; const risk = (d) => fruit.reduce((r, f) => { const tt = (-f.vy + Math.sqrt(f.vy * f.vy + 2 * FALL * Math.max(0, f.y - 1.4))) / FALL, fx = f.x + f.vx * tt; let q = x + d * pace * tt; if (Math.abs(q) > EDGE) q = Math.sign(q) * (2 * EDGE - Math.abs(q)); return r + Math.max(0, 1.15 - Math.abs(q - fx)); }, 0);
            if (risk(dir) > risk(-dir) + 0.15 && Math.random() < 0.25 + 0.6 * s) { calm = T() + 260 + 260 * (1 - s); await wait(120 * (1 - s)); emit('press', 'dome'); }
          } else if (T() >= (armed.get(p) || 0)) { const a = S.hand(p), tt = Math.sqrt(2 * Math.max(0.1, a.y - 1.4) / FALL), miss = Math.abs(a.x + a.vx * 0.55 * tt - (x + dir * pace * tt)); if (miss < 0.35 + (1 - s) * 1.6) { await wait(rnd(20, 180)); emit('press', 'dome'); } else if (Math.random() < 0.012) emit('press', 'dome'); }
        }
      } });
    t0 = ctx.t();
    ctx.raf((dt) => {
      if (runner && live) { x += dir * pace * dt; if (Math.abs(x) > EDGE) { x = Math.sign(x) * EDGE; dir = -Math.sign(x); S.turn(dir); } S.stand(x); }
      for (const f of [...fruit]) {
        f.vy += FALL * dt; f.y -= f.vy * dt; f.x += f.vx * dt; S.fly(f); const near = runner && live && !hit && f.y < 2.15 && f.y > 0.25 && Math.abs(f.x - x) < WIDE;
        if (near || f.y < (Math.abs(f.x) < 6.6 ? 0.2 : -0.7)) { fruit.splice(fruit.indexOf(f), 1); S.splat(f, near); ctx.sfx('splat', { vol: near ? 1 : 0.45, pitch: near ? 0.8 : 1.2 }); if (near && hot) hit = f; else if (near) S.wobble(); }
      }
      if (hot && live && !hit) m.ui.pips(runner, ((T() - began) / 1000).toFixed(1));
    });
    const stage = async (p, quick) => { runner = p; x = 0; dir = Math.random() < 0.5 ? 1 : -1; await S.stage(p, quick); S.turn(dir); };
    try {
      await stage(m.ps[0], true); const demo = m.ps.length > 1 ? m.ps[1] : null;
      await lesson(ctx, m, { word: 'Drop!', go: 'Dodge!', turn: 'You try!', tries: 6500,
        show: async (b) => { pace = 3.4; await ctx.wait(500); live = true; for (const p of m.ps.slice(1, 4)) { if (p === demo) b.down(); drop(p); await ctx.wait(620); } b.word('Turn!'); for (let i = 0; i < 2; i++) { await ctx.wait(420); b.down(); turn(); drop(demo); } await ctx.wait(900); live = false; },
        begin: () => { live = true; tried.clear(); m.ps.forEach((p) => h.set(p, pad(p))); }, tried: (p) => tried.has(p), end: () => { live = false; } });
      const order = shuffle(m.ps), time = new Map(); let best = 0;
      for (const [i, p] of order.entries()) {
        if (p.gone) continue; live = false; if (runner !== p) await stage(p); else S.stand((x = 0)); for (const q of m.ps) h.set(q, pad(q)); m.ui.state(p, 'on'); caption(m, `${p.name}, run!`); ctx.fx(p, 'turn'); ctx.sfx('drumroll', { dur: 0.7, vol: 0.5 }); await ctx.wait(850); caption(m, '');
        hit = null; fruit = fruit.filter((f) => { S.splat(f, false); return false; }); armed.clear(); m.ps.forEach((q, k) => armed.set(q, T() + 250 + k * 90)); began = T(); hot = live = true; ctx.sfx('gong', { vol: 0.4, pitch: 1.6 });
        while (!hit && T() - began < MOST * 1000 && !p.gone) { pace = 4.4 + Math.min(2.4, (T() - began) / 4500); await ctx.wait(25); }
        const s = Math.min(MOST, (T() - began) / 1000); hot = live = false; time.set(p, s); m.pips.set(p, Math.round(s * 10)); m.ui.pips(p, s.toFixed(1)); m.ui.state(p, '');
         if (hit) { const by = hit.p; S.knock(p, by); ctx.fx(p, 'boom'); ctx.fx(by, 'good'); ctx.award(by, TIP); m.ui.text(by, 'Got one!'); ctx.world.bump(0.2); ctx.sfx('gong', { vol: 0.4, pitch: 0.7 }); if (i < order.length - 1) gloat(ctx, [p], 3, 5); await ctx.wait(1500); m.ui.text(by, ''); } else { S.safe(p); caption(m, 'Untouched!'); ctx.sfx('cheer'); await ctx.wait(1300); }
        if (s > best) { best = s; for (const q of m.ps) m.ui.state(q, q === p ? 'good' : ''); }
      }
      h.close(); const top = m.ps.filter((p) => time.get(p) === best); S.win(top); caption(m, ''); const pips = m.ui.pips; m.ui.pips = () => {}; await m.finish(`${best.toFixed(1)} seconds!`); m.ui.pips = pips;
    } finally { h.close(); S.done(); }
  },
};
