// Look Out Below: one runs up and down a trunk over the river and collects seconds, everybody else swings above with a fruit between the feet. Whoever hits the runner takes the place on the trunk.
// Runner's buzzer: turn round. Everybody else's: let go. A miss that lands on the trunk leaves mush, and mush is slow. Nobody runs for ever: legs get heavy with every second up there. Sixty seconds, the last ten count double, most seconds wins.
import { Mini, rnd } from './_mini.js';
import { lesson } from './_lesson.js';
import { pause, caption } from '../../scene/games/_craft.js';
import { canopy } from '../../scene/games/vines.js';

const LONG = 60, LAST = 10, EDGE = 5, LOG = 6.2, WATER = -1.5, FALL = 13, THROW = 5, WIDE = 0.72, HEAD = 1.75, PACE = 5, SLOW = 0.5, MUSH = 4500, SAFE = 800, TIRED = 0.5, EARLY = 240, CLOSE = 0.42, GROW = [0, 0, 550, 750, 900, 1000]; // EARLY: a press this many ms too soon waits and counts, CLOSE: metres past the runner that count as close. seconds, metres, metres a second, downwards: gravity and the first push, share of the pace left after ten seconds; ms until the next fruit by number of players
export default {
  id: 'vines', name: 'Look Out Below', kind: 'mini', tag: 'dodge', min: 2, secs: 60, shown: true, how: [],
  async play(ctx) {
    const m = new Mini(ctx, 'mini'), S = await canopy(ctx, m), T = () => ctx.t(), armed = new Map(), time = new Map(m.ps.map((p) => [p, 0])), tried = new Set(); let runner = null, x = 0, dir = 1, live = false, hot = false, safe = 0, land = 0, double = false, fruit = [], mush = [], ease = 0, flip = 0, breath = 0; const soon = new Map(), boo = new Map(); // ease: the picture catches up with a turn that was pressed a moment ago
    const until = (y, v) => (-v + Math.sqrt(v * v + 2 * FALL * Math.max(0.01, y - 1.2))) / FALL, bounce = (q) => (Math.abs(q) > EDGE ? Math.sign(q) * (2 * EDGE - Math.abs(q)) : q); // when it is at head height; where the runner is after the turn at the end
    const pace = () => PACE * (1 - (1 - TIRED) * Math.min(1, Math.max(0, T() - land) / 10000)) * (mush.some((q) => Math.abs(q.x - x) < 0.6) ? SLOW : 1);
    const pad = (p) => ({ multi: true, bars: [], dome: { label: p === runner ? 'Turn!' : 'Drop!' }, note: T() < (boo.get(p) || {}).till ? boo.get(p).why : p === runner ? 'Stay on the log!' : 'Hit the runner!' }), say = (p) => m.ui.pips(p, Math.floor(time.get(p)));
    const why = (p, text) => { boo.set(p, { why: text, till: T() + 1700 }); ctx.wait(1750).then(() => h.open && T() >= boo.get(p).till && h.set(p, pad(p)), () => {}); }; // on their own phone, long enough to be read
    const drop = (p, ago = 0) => { if (!S.hangs(p) || T() < (armed.get(p) || 0)) { S.rustle(p); if (!p.bot && (armed.get(p) || 0) - T() < EARLY) soon.set(p, T() + EARLY); return; } soon.delete(p); const ms = GROW[m.ps.length] || 1250; armed.set(p, T() + ms); const a = S.hand(p, ago), f = { p, x: a.x, y: a.y, vx: a.vx * 0.55, vy: THROW }; for (let t = ago; t > 0; t -= 0.01) { f.vy += FALL * 0.01; f.y -= f.vy * 0.01; f.x += f.vx * 0.01; } /* from where they saw it, when they pressed */ fruit.push(f); S.let(p, f, ms); ctx.sfx('toss', { player: p, vol: 0.4 }); };
    const turn = (ago = 0) => { if (T() < land) { flip = land - T() < EARLY ? 1 : 0; return; } const d = Math.max(-EDGE, Math.min(EDGE, x - 2 * dir * pace() * ago)) - x; x += d; ease -= d; dir = -dir; S.turn(dir); ctx.sfx('skid', { player: runner, vol: 0.45 }); };
    const press = (p, ago) => { if (!live) return; tried.add(p); if (p === runner) turn(ago); else drop(p, ago); };
    const h = ctx.open({ w: 'pad', to: m.ps, p: pad, input: (p, k, d, at) => k === 'press' && d === 'dome' && press(p, p.bot ? 0 : Math.max(0, Math.min(0.3, (T() - h.t0 * ctx.k - at) / 1000))),
      async bot(p, emit, wait) {
        const s = p.skill; let calm = 0;
        for (;;) {
          await wait(40); if (!live || !runner) continue;
          if (p === runner) { // where will the falling fruit land, and who is about to let go?
            if (T() < calm || T() < land) continue; const risk = (d) => fruit.reduce((r, f) => { const tt = until(f.y, f.vy); return r + Math.max(0, 1.1 - Math.abs(bounce(x + d * pace() * tt) - f.x - f.vx * tt)); }, 0);
            if ((risk(dir) > risk(-dir) + 0.12 && Math.random() < 0.2 + 0.6 * s) || Math.random() < 0.012) { calm = T() + 240 + 260 * (1 - s); await wait(rnd(60, 130) + 130 * (1 - s)); emit('press', 'dome'); }
          } else if (S.hangs(p) && T() >= (armed.get(p) || 0)) { const a = S.hand(p), tt = until(a.y, THROW), miss = Math.abs(a.x + a.vx * 0.55 * tt - bounce(x + dir * pace() * tt)); if (miss < 0.3 + (1 - s) * 1.2) { await wait(rnd(20, 150 - 60 * s)); emit('press', 'dome'); } else if (Math.random() < 0.01) emit('press', 'dome'); }
        }
      } });
    /** p leaves the vine and takes the trunk; from: where the last runner went down */
    const crown = (p, from) => { const old = runner; if (old) m.ui.state(old, ''); runner = p; m.ui.state(p, 'on'); if (from !== undefined) x = Math.max(-EDGE + 0.6, Math.min(EDGE - 0.6, S.hand(p).x)); dir = x > 0 ? -1 : 1; land = T() + S.take(p, old, x, dir); safe = land + SAFE; h.set(p, pad(p)); if (old) h.set(old, pad(old)); };
    const mess = (f) => { const q = { x: f.x, till: T() + MUSH, g: S.mush(f) }; mush.push(q); if (mush.length > 4) S.wipe(mush.shift().g); };
    const clear = () => { fruit.splice(0).forEach((f) => S.gone(f)); mush.splice(0).forEach((q) => S.wipe(q.g)); };
    ctx.raf((dt) => {
      const now = T(); for (const [p, till] of soon) if (now > till || p === runner || !live) soon.delete(p); else if (S.hangs(p) && now >= (armed.get(p) || 0)) drop(p); if (flip && live && now >= land) { flip = 0; turn(); } for (const q of [...mush]) if (now > q.till) { mush.splice(mush.indexOf(q), 1); S.wipe(q.g); }
      if (runner && live && now >= land) {
        const slow = mush.some((q) => Math.abs(q.x - x) < 0.6); x += dir * pace() * dt; if (Math.abs(x) > EDGE) { x = Math.sign(x) * EDGE; dir = -Math.sign(x); S.turn(dir); } ease *= Math.exp(-dt * 12); S.stand(x + ease, slow, pace() / PACE);
        if (hot) { time.set(runner, time.get(runner) + dt * (double ? 2 : 1)); say(runner); S.count(runner, time.get(runner)); }
      }
      for (const f of [...fruit]) {
        f.vy += FALL * dt; f.y -= f.vy * dt; f.x += f.vx * dt; S.fly(f); const near = runner && f.p !== runner && live && now > safe && f.y < HEAD && f.y > 0.1 && Math.abs(f.x - x) < WIDE, on = Math.abs(f.x) < LOG; if (!f.near && runner && f.p !== runner && live && now > safe && now - breath > 1600 && f.y < HEAD * 0.7 && f.y > 0.1) { const d = Math.abs(f.x - x); if (d >= WIDE && d < WIDE + CLOSE) { f.near = true; breath = now; S.phew(f.x); ctx.sfx('phew', { player: runner, vol: 0.45 }); ctx.fx(runner, 'tick'); } }
        if (!near && f.y > (on ? 0.15 : WATER)) continue; fruit.splice(fruit.indexOf(f), 1);
        if (near) { const old = runner; S.hit(f, x); S.note(old, `Hit by ${f.p.name}`); why(old, `Hit by ${f.p.name}`); ctx.sfx('fruithit', { player: old, vol: 0.9 }); if (hot) { ctx.fx(runner, 'boom'); ctx.fx(f.p, 'good'); ctx.sfx('triumph', { player: f.p.look, vol: 0.45 }); } crown(f.p, x); } else if (on) { ctx.sfx('fruitland', { vol: 0.4 }); mess(f); } else { S.plop(f); ctx.sfx('splish', { vol: 0.5 }); }
      }
    });
    try {
      const him = m.ps.find((p) => !p.bot) || m.ps[0], foe = m.ps.find((p) => p !== him); crown(foe); land = safe = 0;
      await lesson(ctx, m, { word: 'Drop!', go: 'Go!', turn: 'You try!', tries: 6000, ready: S.ready,
        show: async (b) => { // the first one misses, the second one hits, and is the runner now
          const wait = pause(ctx, b); S.tease(true, [him]); if (runner !== foe) { live = false; clear(); armed.clear(); crown(foe, x); await wait(land - T() + 500); } b.word('Drop!'); land = safe = 0; await wait(400); live = true; b.down(); drop(him); await wait(900); const t0 = T(); while (runner !== him && T() - t0 < 3600) { await wait(20); if (T() < (armed.get(him) || 0)) continue; const a = S.hand(him), tt = until(a.y, THROW), q = bounce(x + dir * pace() * tt); if (Math.abs(a.x + a.vx * 0.55 * tt - q) < 0.3 || T() - t0 > 2800) { b.down(); drop(him); await wait(700); } }
          if (runner !== him) crown(him, x); b.word('Turn!'); await wait(900); for (let i = 0; i < 2; i++) { b.down(); turn(); await wait(520); } await wait(200); live = false; },
        begin: () => { S.tease(false); live = true; tried.clear(); m.ps.forEach((p) => h.set(p, pad(p))); }, tried: (p) => tried.has(p), end: () => { live = false; } });
      clear(); armed.clear(); for (const p of m.ps) { time.set(p, 0); say(p); } const first = m.ps[Math.floor(Math.random() * m.ps.length)]; if (first !== runner) { crown(first, 0); await ctx.wait(700); } m.ps.forEach((p) => h.set(p, pad(p))); land = 0; safe = T() + SAFE; hot = live = true; S.play(); const began = T(); let tick = 0;
      for (;;) {
        await ctx.wait(60); const left = Math.ceil(LONG - (T() - began) / 1000); if (left <= 0) break; const l = m.ps.filter((p) => !p.gone); if (l.length < 2) break; if (runner.gone) crown(l[Math.floor(Math.random() * l.length)], x);
        if (left <= LAST && left !== tick) { if (!double) { double = true; S.double(); ctx.music('mini', { level: 3 }); ctx.sfx('gong', { vol: 0.4, pitch: 1.5 }); } tick = left; caption(m, `Double!  ${left}`); ctx.sfx(left % 2 ? 'tick' : 'tock', { vol: 0.8 }); }
      }
      hot = live = false; caption(m, ''); h.close(); clear(); for (const p of m.ps) { const v = Math.round(time.get(p) * 10); m.pips.set(p, v); m.ui.state(p, ''); m.ui.pips(p, (v / 10).toFixed(1)); }
      const top = Math.max(...m.ps.map((p) => m.get(p))), best = m.ps.filter((p) => m.get(p) === top); best.forEach((p) => m.ui.state(p, 'good')); S.win(best); await m.finish(best.length === 1 ? `${best[0].name}: ${(top / 10).toFixed(1)} seconds` : `${(top / 10).toFixed(1)} seconds each`);
    } finally { h.close(); S.done(); }
  },
};
