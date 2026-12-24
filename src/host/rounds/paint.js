// Paint Job: walk anywhere, everything you walk on turns your colour. You are quick on your own paint and slow on anybody else's. The button throws a paint bomb ahead of you:
// it takes ground and stuns whoever stands there. Every so often whoever owns the least floor is thrown out, and spends the rest of the game bombing the others from the edge.
import { Knockout } from './_mini.js';
import { Walk } from './_walk.js';
import { stickLesson } from './_lesson.js';
import { stageBanner } from '../../tv/kit.js';
import { pause, caption } from '../../scene/games/_craft.js';
import { yard, W, D } from '../../scene/games/paint.js';

const ROLL = 0.56, C = 0.16, NX = Math.round(2 * W / C), NZ = Math.round(2 * D / C), THROW = 4.1, SPLAT = 1.42, REST = 1500, FLY = 0.42, UP = 750; // ms on your feet again before the next bomb counts
const CUTS = { 2: [40], 3: [24, 46], 4: [20, 36, 52], 5: [18, 31, 44, 57] };
export default {
  id: 'paint', name: 'Paint Job', kind: 'mini', tag: 'paint', min: 2, secs: 60, shown: true, side: true, how: [],
  async play(ctx) {
    const m = new Knockout(ctx, 1, 'painter'), S = await yard(ctx, m), n = m.ps.length, T = () => ctx.t(); m.joke = 'pt_win'; S.troop.grow(1.85); S.bombs.from(S.troop); /* the whole floor has to be seen, so they are bigger instead of closer */ let safe = true, pots = [], potAt = 0, only = null; const bombs = [];
    // ---- who owns what: a grid of small squares, the picture on the floor is only for the eyes
    const grid = new Int8Array(NX * NZ).fill(-1), sum = m.ps.map(() => 0);
    const paint = (i, x, z, r) => { const x0 = Math.max(0, Math.floor((x - r + W) / C)), x1 = Math.min(NX - 1, Math.floor((x + r + W) / C)), z0 = Math.max(0, Math.floor((z - r + D) / C)), z1 = Math.min(NZ - 1, Math.floor((z + r + D) / C)); for (let b = z0; b <= z1; b++) for (let a = x0; a <= x1; a++) { const dx = (a + 0.5) * C - W - x, dz = (b + 0.5) * C - D - z, k = b * NX + a, was = grid[k]; if (was === i || dx * dx + dz * dz > r * r) continue; if (was >= 0) sum[was]--; grid[k] = i; sum[i]++; } };
    const at = (x, z) => (Math.abs(x) >= W || Math.abs(z) >= D ? -2 : grid[Math.min(NZ - 1, Math.floor((z + D) / C)) * NX + Math.min(NX - 1, Math.floor((x + W) / C))]), pct = (i) => sum[i] / grid.length * 100, wipe = () => { grid.fill(-1); sum.fill(0); S.wipe(); S.share(sum); };
    const clampX = (x) => Math.max(-W + 0.5, Math.min(W - 0.5, x)), clampZ = (z) => Math.max(-D + 0.5, Math.min(D - 0.5, z)), on = (b) => (safe || m.is(b.p)) && (!only || only === b.p);
    const splat = (b, x, z, r) => { paint(b.i, x, z, r * 0.93); S.splat(b.p, x, z, r); };
    const lob = (b, x0, z0, x1, z1, k, up) => { const c = { b, x0, z0, x1: clampX(x1), z1: clampZ(z1), t: 0, k, up }; bombs.push(c); if (!safe && !m.is(b.p)) S.troop.hop(b.p); S.troop.react(b.p, 'throw'); S.bombs.start(b.p, c); ctx.sfx('toss', { vol: 0.4, player: b.p, pan: b.x / 10 }); };
    const w = new Walk(ctx, { players: m.ps, verb: 'Throw', cool: REST, speed: 6, radius: 0.52, bounds: { w: 2 * W, d: 2 * D },
      press(p, b) {
        S.troop.shout(p); if (m.is(p) || safe) { b.thrown = (b.thrown || 0) + 1; lob(b, b.x, b.z, b.x + Math.sin(b.a) * THROW, b.z + Math.cos(b.a) * THROW, FLY, 1.5); return true; }
        const l = B.filter((o) => m.is(o.p)); if (!l.length) return false; const o = l[Math.floor(Math.random() * l.length)], h = S.troop.spot(p); lob(b, h.x, h.z, o.x + o.vx * 0.6 + (Math.random() - 0.5) * 2, o.z + o.vz * 0.6 + (Math.random() - 0.5) * 2, 0.85, 3); w.cool(p, 2600); b.late = true; return true;
      } });
    const B = m.ps.map((p, i) => Object.assign(w.body(p), { i, shown: -1, free: 0, phew: 0, lx: 1e9, lz: 1e9, walked: 0 })), place = (b) => { const q = b.slot / n * Math.PI * 2 + (n === 2 ? 0 : Math.PI / 2); b.put(Math.cos(q) * W * 0.62, Math.sin(q) * D * 0.6, Math.atan2(-Math.cos(q), -Math.sin(q))); b.lx = 1e9; }; w.deal(B).forEach(place); w.live = false;
    // a robot walks to where the most ground that is not its own lies, takes the bucket when it is near, and bombs whoever is in front of it
    for (const b of B) { const k = b.p.skill === undefined ? 0.5 : b.p.skill; let goal = null, till = 0; w.bot(b.p, () => {
      if (!m.is(b.p) && !safe) return { x: 0, y: 0, press: Math.random() < 0.12 };
      if (!goal || T() > till || Math.hypot(goal.x - b.x, goal.z - b.z) < 0.8) { let best = -1e9; for (let i = 0; i < 9; i++) { const q = Math.random() * 6.283, l = 1.6 + Math.random() * 4.4, x = b.x + Math.cos(q) * l, z = b.z + Math.sin(q) * l; if (Math.abs(x) > W - 0.5 || Math.abs(z) > D - 0.5) continue; let v = (Math.random() - 0.5) * 6 * (1.15 - k); for (let t = 1; t <= 8; t++) { const g = at(b.x + (x - b.x) * t / 8, b.z + (z - b.z) * t / 8); v += g === b.i ? 0 : g === -1 ? 1 : 1.1; } v += (Math.sin(q) * Math.cos(b.a) + Math.cos(q) * Math.sin(b.a)) * 0.8; if (v > best) { best = v; goal = { x, z }; } } till = T() + 900 + Math.random() * 500; for (const q of pots) if (Math.hypot(q.x - b.x, q.z - b.z) < 3 + 5 * k) goal = q; }
      const fx = Math.sin(b.a), fz = Math.cos(b.a), tx = clampX(b.x + fx * THROW), tz = clampZ(b.z + fz * THROW), foe = B.some((o) => o !== b && on(o) && Math.hypot(o.x + o.vx * FLY - tx, o.z + o.vz * FLY - tz) < 1.3), free = at(tx, tz) !== b.i; return { x: goal ? goal.x - b.x : 0, y: goal ? goal.z - b.z : 0, press: w.ready(b.p) && ((foe && Math.random() < 0.3 + 0.6 * k) || (free && Math.random() < 0.05 + 0.16 * k)) };
    }); }
    const spotFor = () => { let q = null; for (let i = 0; i < 14; i++) { const x = (Math.random() - 0.5) * 2 * (W - 1.6), z = (Math.random() - 0.5) * 2 * (D - 1.4), d = Math.min(...B.filter(on).map((b) => Math.hypot(b.x - x, b.z - z)), ...pots.map((o) => Math.hypot(o.x - x, o.z - z)), 9); if (!q || d > q.d) q = { x, z, d }; } return q; };
    w.each = () => { if (!w.live) return; for (const b of w.fair(B)) {
      if (!on(b)) continue; const g = at(b.x, b.z); b.pace += ((g === b.i ? 1.14 : g >= 0 ? 0.7 : 1) - b.pace) * 0.09;
      const go = Math.hypot(b.x - b.lx, b.z - b.lz); if (go > 0.12) { if (go < 5) b.walked += go; b.lx = b.x; b.lz = b.z; paint(b.i, b.x, b.z, ROLL); S.roll(b.p, b.x, b.z, ROLL); }
      for (const q of [...pots]) if (Math.hypot(q.x - b.x, q.z - b.z) < 0.85) { pots.splice(pots.indexOf(q), 1); S.pop(q); splat(b, q.x, q.z, 2.5); ctx.sfx('paintslap', { vol: 0.9 }); ctx.fx(b.p, 'good'); }
    } };
    ctx.raf((dt) => {
      w.step(Math.min(dt, 0.25));
      for (const c of [...bombs]) { c.t += dt / c.k; S.bombs.fly(c); if (c.t < 1) continue; bombs.splice(bombs.indexOf(c), 1); S.bombs.end(c); const big = m.is(c.b.p) || safe; splat(c.b, c.x1, c.z1, big ? SPLAT : 1.05); ctx.sfx('paintslap', { vol: big ? 0.6 : 0.4 });
        for (const o of B) if (o !== c.b && on(o) && !o.stunned && T() > o.free) { const d = Math.hypot(o.x - c.x1, o.z - c.z1), r = big ? 1.3 : 0.95; if (d >= r) { if (d < r + 0.55 && T() - o.phew > 2500) { o.phew = T(); S.troop.phew(o.p); ctx.fx(o.p, 'tick'); } continue; } const dx = o.x - c.x1 || 0.1, dz = o.z - c.z1; o.knock(dx, dz, 4, 750, null, 60); o.free = T() + 810 + UP; if (!big) o.haunted = T(); S.troop.hit(o.p, c.b.p, { x: o.x, z: o.z, dx, dz, k: 0.5 }); S.troop.note(o.p, `Hit by ${c.b.p.name}`, 900); w.say(o.p, `Hit by ${c.b.p.name}`); ctx.sfx('painthit', { vol: 0.7, player: o.p, pan: o.x / 10 }); ctx.fx(o.p, 'hit'); ctx.fx(c.b.p, 'good'); } }
      for (const b of B) S.troop.put(b, m.is(b.p) || safe);
    });
    const say = () => { for (const b of B) if (m.is(b.p)) { const v = Math.round(pct(b.i)); if (v !== b.shown) { b.shown = v; m.ui.text(b.p, v + '%'); } } S.share(B.map((b) => pct(b.i))); }, rank = () => B.filter((b) => m.is(b.p)).sort((a, b) => sum[b.i] - sum[a.i]);
    try {
      const him = m.ps.find((x) => !x.bot) || m.ps[0], stage = () => { only = him; S.troop.only(him, S.near); return S.troop.marks([[w.body(him), -6, 1.4, 1.4]]); }; stage(); S.troop.aim(-6.4, 6.3, 1.4, 1.4);
      await stickLesson(ctx, m, w, { word: 'Walk to paint', go: 'Paint', ready: (p) => S.troop.ready(p), between: () => S.troop.between(), show: async (c) => {
        const x = c.body, wait = pause(ctx, c); bombs.splice(0).forEach((q) => S.bombs.end(q)); wipe(); c.phone.word('Walk to paint'); x.lx = 1e9; await wait(stage()); await c.go(1, 0, 600); await c.go(0.7, -0.7, 400); c.phone.word('Throw'); await c.go(1, 0, 120); await c.press(); await c.go(1, 0.1, 450); await c.go(0, 0, 350);
      }, begin: () => { S.troop.only(null); only = null; bombs.splice(0).forEach((q) => S.bombs.end(q)); wipe(); B.forEach(place); }, tries: 8000 });
      safe = false; wipe(); for (const b of B) { place(b); w.phone(b.p, {}); w.cool(b.p, 0); } bombs.splice(0).forEach((c) => S.bombs.end(c));
      w.live = true; S.troop.play(); const began = T(), cuts = CUTS[n] || CUTS[5]; potAt = began + 4000; let c = 0, tick = 0;
      while (!m.over()) {
        await ctx.wait(80); say(); const left = cuts[Math.min(c, cuts.length - 1)] - (T() - began) / 1000 + (B.pause || 0); if (T() > potAt && pots.length < 2 && left > 2) { potAt = T() + 5200; const q = spotFor(); pots.push(q); S.pot(q); ctx.sfx('pop', { vol: 0.35, pitch: 0.7 }); }
        const sec = Math.ceil(left); if (left <= 5 && sec !== tick && sec > 0) { tick = sec; caption(m, m.alive.length === 2 ? `Winner in ${sec}` : `Least paint goes in ${sec}`); ctx.sfx(sec % 2 ? 'tick' : 'tock', { vol: 0.8 }); const l = rank().pop(); for (const p of m.alive) m.ui.state(p, p === l.p ? 'hot' : ''); if (sec === 5) ctx.music('painter', { level: 3 }); }
        if (left > 0) continue;
        const t0 = T(); w.live = false; caption(m, ''); say(); const all = rank(), l = all.pop(), up = all[all.length - 1], gap = pct(up.i) - pct(l.i), last = m.alive.length === 2, mine = `${pct(l.i).toFixed(gap < 1.5 ? 1 : 0)} %`; ctx.sfx('drumroll', { dur: 0.8, vol: 0.5 }); m.alive.forEach((p) => S.troop.face(p, 'shock', 1000)); await ctx.wait(900); for (const p of m.alive) m.ui.state(p, '');
        caption(m, gap < 1.5 ? `${l.p.name} is out by ${Math.max(0.1, gap).toFixed(1)} %` : `${l.p.name} is out with ${mine}`); if (gap < 1.5) { S.troop.phew(up.p); ctx.fx(up.p, 'tick'); } ctx.sfx('fallin', { vol: 0.4, player: l.p, pan: l.x / 10 }); m.out([l.p], T() - l.haunted < 7000 ? 'pt_bombed' : 'pt_out'); S.troop.fling(l.p, l); l.on = false; w.lost(l.p, `Least paint: ${mine}`, { verb: 'Splat', hint: 'You are out. Ruin their paint' }); c++; if (last) { await ctx.wait(1100); break; }
        await ctx.wait(1300); caption(m, ''); S.troop.names(2600); if (m.alive.length === 2) { ctx.sfx('lasttwo', { vol: 0.7 }); stageBanner(ctx, 3, '', { ms: 900, title: 'Last two' }).catch(() => {}); } ctx.music('painter', { level: Math.min(2, c) }); B.pause = (B.pause || 0) + (T() - t0) / 1000; w.live = true;
      }
      w.live = false; const win = m.alive[0]; if (win) S.troop.win(win, w.body(win)); await m.finish(win ? `${win.name} owns the floor` : 'Time');
    } finally { w.close(); S.done(); }
  },
};
