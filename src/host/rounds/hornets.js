// Hot Potato with hornets: one monkey carries a nest. Touch somebody and it is theirs. It swells, and when it bursts whoever holds it is out.
// The button is a leap, to catch or to get away. Whoever is out throws banana skins from the edge.
import { Knockout } from './_mini.js';
import { Walk } from './_walk.js';
import { stickLesson } from './_lesson.js';
import { stageBanner } from '../../tv/kit.js';
import { caption } from '../../scene/games/_craft.js';
import { hornets, W, D } from '../../scene/games/camp.js';

const FUSE = { 2: [20], 3: [20, 17], 4: [17, 15, 14], 5: [15, 13, 12, 12] }, LEAP = 8.5, SAFE = 850;
export default {
  id: 'hornets', name: 'Pass It On', kind: 'mini', tag: 'hornets', min: 2, secs: 60, shown: true, side: true, how: [],
  async play(ctx) {
    const m = new Knockout(ctx, 1, 'hornets'), S = await hornets(ctx, m), n = m.ps.length, T = () => ctx.t(), skins = [], air = []; m.joke = 'hn_win'; let safe = true, has = null, left = 0, still = true; const up = (b) => b.on && (safe || m.is(b.p));
    const w = new Walk(ctx, { players: m.ps, verb: 'Leap', cool: 1700, speed: 5.3, radius: 0.48, bounds: { w: 2 * W, d: 2 * D }, solids: S.rocks, onTouch: (a, b) => touch(a, b),
      press(p, b) {
        S.troop.shout(p); if (m.is(p) || safe) { if (!b.on) return false; b.kx = Math.sin(b.a) * LEAP; b.kz = Math.cos(b.a) * LEAP; S.troop.hop(p); ctx.sfx('swoosh', { player: p.look, vol: 0.4, pitch: 1.3 }); return true; }
        const l = B.filter(up); if (!l.length || !w.live) return false; const g = w.get(p), h = S.troop.spot(p), o = g.mag > 0.3 ? l.sort((x, y) => ((y.x - h.x) * g.x + (y.z - h.z) * g.y) / (Math.hypot(y.x - h.x, y.z - h.z) || 1) - ((x.x - h.x) * g.x + (x.z - h.z) * g.y) / (Math.hypot(x.x - h.x, x.z - h.z) || 1))[0] : l[Math.floor(Math.random() * l.length)];
        const c = { b, x0: h.x, z0: h.z, x1: Math.max(-W + 0.5, Math.min(W - 0.5, o.x + o.vx * 0.9)), z1: Math.max(-D + 0.5, Math.min(D - 0.5, o.z + o.vz * 0.9)), t: 0, k: 0.75, up: 3 }; air.push(c); S.troop.react(p, 'throw'); S.throws.start(p, c); w.cool(p, 3200); return true;
      } });
    const B = m.ps.map((p, i) => Object.assign(w.body(p), { i, free: 0 })), place = (b) => { const l = B.filter((o) => safe || m.is(o.p)), i = l.indexOf(b), q = i / l.length * Math.PI * 2 + (l.length === 2 ? 0 : Math.PI / 2); b.put(Math.cos(q) * 7, Math.sin(q) * 4.6, Math.atan2(-Math.cos(q), -Math.sin(q))); b.on = true; b.free = 0; b.pace = 1; }; B.forEach(place); w.live = false;
    const give = (b) => { has = b; S.give(b ? b.p : null); for (const o of B) o.pace = o === b ? 1.12 : 1; for (const p of m.alive) m.ui.state(p, b && b.p === p ? 'hot' : ''); };
    function touch(a, b) { if (still || !has || (a !== has && b !== has)) return; const to = a === has ? b : a, from = has; if (T() < to.free || !up(to)) return; from.free = T() + SAFE; const dx = to.x - from.x, dz = to.z - from.z; to.knock(dx, dz, 3.5, 330); give(to); to.gift = { by: from.p, at: T() }; S.troop.hit(to.p, from.p); ctx.sfx('hit', { vol: 0.8, player: to.p.look }); ctx.fx(to.p, 'hit'); ctx.fx(from.p, 'good'); }
    /** where to go: of a dozen directions the best one, with walls, rocks and the one with the nest in mind */
    const way = (b, score) => { let best = -1e9, r = { x: 0, y: 0 }; for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2 + b.i, dx = Math.cos(q), dz = Math.sin(q), x = b.x + dx * 1.7, z = b.z + dz * 1.7; let v = score(x, z); const wall = Math.min(W - Math.abs(x), D - Math.abs(z)); if (wall < 1) v -= (1 - wall) * 3; for (const o of S.rocks) { const d = Math.hypot(o.x - x, o.z - z) - o.r; if (d < 0.7) v -= (0.7 - d) * 5; } for (const o of skins) if (Math.hypot(o.x1 - x, o.z1 - z) < 0.9) v -= 1.5; v += (dx * Math.sin(b.a) + dz * Math.cos(b.a)) * 0.35; if (v > best) { best = v; r = { x: dx, y: dz }; } } return r; };
    for (const b of B) { const k = b.p.skill === undefined ? 0.5 : b.p.skill; w.bot(b.p, () => {
      if (!m.is(b.p) && !safe) return { x: Math.random() - 0.5, y: -1, press: Math.random() < 0.08 }; if (!has) return way(b, () => Math.random());
      if (has === b) { let o = null, d = 1e9; for (const q of B) if (q !== b && up(q) && T() > q.free) { const e = Math.hypot(q.x - b.x, q.z - b.z); if (e < d) { d = e; o = q; } } if (!o) return way(b, () => Math.random()); const g = way(b, (x, z) => -Math.hypot(o.x + o.vx * 0.3 - x, o.z + o.vz * 0.3 - z)), f = ((o.x - b.x) * Math.sin(b.a) + (o.z - b.z) * Math.cos(b.a)) / (d || 1); return { ...g, press: w.ready(b.p) && d < 2.6 && f > 0.85 && Math.random() < 0.3 + 0.5 * k }; }
      const d = Math.hypot(has.x - b.x, has.z - b.z); if (d > 6.5) return Math.random() < 0.5 ? { x: 0, y: 0 } : way(b, (x, z) => -Math.hypot(x, z) * 0.1 + Math.random()); const g = way(b, (x, z) => Math.hypot(has.x + has.vx * 0.3 - x, has.z + has.vz * 0.3 - z) * 1.1 - Math.hypot(x, z) * 0.09); return { ...g, press: w.ready(b.p) && d < 2.2 && Math.random() < 0.2 + 0.4 * k };
    }); }
    w.each = () => { if (!w.live) return; for (const b of B) if (up(b) && !b.stunned) for (const c of skins) if (!c.gone && Math.hypot(b.x - c.x1, b.z - c.z1) < 0.55) { c.gone = true; const f = b.run > 0.2 ? [b.vx, b.vz] : [Math.sin(b.a), Math.cos(b.a)]; b.knock(f[0], f[1], 6, 650); S.troop.hit(b.p, c.b.p); ctx.sfx('slip', { player: b.p.look, vol: 0.8 }); ctx.fx(b.p, 'hit'); ctx.fx(c.b.p, 'good'); } };
    ctx.raf((dt) => { w.step(Math.min(dt, 0.25)); for (const c of [...air]) { c.t += dt / c.k; S.throws.fly(c); if (c.t < 1) continue; air.splice(air.indexOf(c), 1); S.throws.end(c); c.till = T() + 7000; skins.push(c); S.lay(c); } for (const c of [...skins]) if (c.gone || T() > c.till) { S.lift(c); skins.splice(skins.indexOf(c), 1); } for (const b of B) S.troop.put(b, b.on); });
    const swarm = ctx.audio.loop('buzz', { vol: 0, pitch: 0 }), heat = (k, on = true) => { S.heat(k); swarm.set({ vol: on ? 0.22 + 0.6 * k : 0, pitch: k }); };
    try {
      const him = m.ps.find((x) => !x.bot) || m.ps[0], foe = B.find((b) => b.p !== him);
      await stickLesson(ctx, m, w, { word: 'Pass it on', go: 'Run', show: async (c) => { S.troop.only([him, foe.p]); for (const b of B) if (b !== c.body && b !== foe) b.on = false; c.body.put(-3, 1.4, Math.PI / 2); foe.put(2, 1.4, 0); give(c.body); heat(0.2); still = false; await c.go(1, 0, 450); c.phone.word('Leap'); await c.press(); await c.go(1, 0, 420); await c.go(-1, 0.1, 550); await c.go(0, 0, 100); heat(1); await ctx.wait(700); still = true; swarm.set({ vol: 0, pitch: 0 }); S.burst(foe.p); ctx.sfx('burst', { vol: 0.9 }); S.troop.face(foe.p, 'shock', 1500); has = null; await ctx.wait(1000); }, begin: () => { S.troop.only(null); give(null); heat(0, false); B.forEach(place); give(B[0]); still = false; }, tries: 8000 });
      safe = false; S.watch(() => B.filter((b) => m.is(b.p) && b.on)); const F = FUSE[n] || FUSE[5]; let c = 0; for (const b of B) w.phone(b.p, {});
      while (!m.over()) {
        still = true; w.live = false; heat(0); const l = B.filter((b) => m.is(b.p)); l.forEach(place); for (const b of l) w.cool(b.p, 0); const b = l[Math.floor(Math.random() * l.length)]; give(b); caption(m, `${b.p.name} has the nest`); if (!c) ctx.line('hn_start', { p: b.p }, { wait: false, beat: 0 }); ctx.sfx('buzz', { player: b.p.look, vol: 0.4 }); await ctx.wait(c ? 1300 : 700); caption(m, ''); w.live = true; still = false; b.free = 0; const all = F[Math.min(c, F.length - 1)] + Math.random() * 2.5; left = all; let last = T(), tick = 0;
        while (left > 0 && !m.over()) { await ctx.wait(60); left -= (T() - last) / 1000; last = T(); if (!m.is(has.p)) { const r = B.filter((x) => m.is(x.p)); if (r.length) give(r[0]); } const u = Math.max(0, 1 - left / all); heat(u * u); if (left < 5 && Math.ceil(left * 2) !== tick) { tick = Math.ceil(left * 2); ctx.sfx(tick % 2 ? 'tick' : 'tock', { vol: 0.35 + 0.5 * u }); } }
        if (m.over()) break; still = true; w.live = false; const x = has; has = null; heat(0, false); S.burst(x.p); ctx.sfx('burst', { vol: 1 }); ctx.sfx('crash', { vol: 0.5, pitch: 1.4 }); await ctx.wait(260); x.on = false; caption(m, `${x.p.name} is out`); if (x.gift && T() - x.gift.at < 3000) ctx.blame(x.gift.by, x.p); m.out([x.p], 'hn_burst'); S.troop.fling(x.p, x); w.phone(x.p, { verb: 'Throw', hint: 'Point and throw a banana skin' }); w.cool(x.p, 2500); c++; ctx.music('hornets', { level: Math.min(3, c) }); await ctx.wait(1500); caption(m, '');
        if (m.alive.length === 2) stageBanner(ctx, 3, '', { ms: 900, title: 'Last two' }).catch(() => {});
      }
      give(null); w.live = false; const win = m.alive[0]; if (win) S.troop.win(win, w.body(win)); await m.finish(win ? `${win.name} got away` : 'Time');
    } finally { swarm.stop(); w.close(); S.done(); }
  },
};
