// Off You Go!: everybody on one small island, seen from above. An arrow spins round each player: hold the buzzer to stop it and wind up, let go to charge that way. Knock the others into the swamp. The island crumbles, two swims and you're out.
import { Knockout, rnd } from './_mini.js';
import { lesson } from './_lesson.js';
import { stageBanner } from '../../tv/kit.js';
import { caption } from '../../scene/games/_craft.js';
import { island } from '../../scene/games/shove.js';

const SPIN = 2.5, FULL = 850, BODY = 0.62, DRAG = 2.1, RINGS = [[5.2, 0], [4.3, 13], [3.4, 24], [2.5, 34]], LATE = 45; // turn per second, ms to full power, how fat, friction, island size from which second, sudden death
export default {
  id: 'shove', name: 'Off You Go', kind: 'mini', tag: 'shove', min: 2, secs: 50, shown: true, how: [],
  async play(ctx) {
    const m = new Knockout(ctx, 2), S = island(ctx, m), n = m.ps.length, T = () => ctx.t() - t0; let t0 = ctx.t(), size = RINGS[0][0], live = false, safe = true, began = 0; const tried = new Set();
    const B = new Map(m.ps.map((p, i) => { const q = i / n * Math.PI * 2 + 0.6; return [p, { p, x: Math.cos(q) * 2.7, z: Math.sin(q) * 2.7, vx: 0, vz: 0, a: q + Math.PI, face: q + Math.PI, dir: i % 2 ? -1 : 1, hold: -1, want: false, wet: 0, ghost: 0, by: null }]; })), bodies = [...B.values()];
    const speedOf = (b) => Math.hypot(b.vx, b.vz), power = (b, t) => Math.min(1, Math.max(0.12, (t - b.hold) / FULL));
    const hold = (b, at) => { if (b.wet || b.hold >= 0) return; if (speedOf(b) > 1.4) { b.want = true; return; } b.want = false; b.hold = at; b.a -= b.dir * SPIN * Math.max(0, T() - at) / 1000; b.face = b.a; S.wind(b.p); };
    const go = (b, at) => { b.want = false; if (b.hold < 0 || b.wet) return; const k = power(b, at), v = 3.2 + 9.8 * k; b.hold = -1; b.vx = Math.cos(b.a) * v; b.vz = Math.sin(b.a) * v; b.dir = -b.dir; tried.add(b.p); S.go(b.p, k); ctx.sfx('swoosh', { player: b.p.look, vol: 0.3 + 0.4 * k }); };
    const pad = (p) => (m.is(p) ? { multi: true, hold: true, dome: { label: 'Hold!' }, bars: [], note: 'Hold to wind up. Let go to charge!' } : Knockout.toy);
    const h = ctx.open({ w: 'pad', to: m.ps, p: pad, input: (p, k, d, at) => { const b = B.get(p); if (!m.is(p)) { if (k === 'press') S.heckle(p); return; } if (!live) return; if (k === 'press' && d === 'dome') hold(b, Math.max(at, T() - 160)); else if (k === 'release') go(b, Math.max(at, T() - 160)); },
      async bot(p, emit, wait) {
        const s = p.skill, b = B.get(p);
        for (;;) {
          await wait(25); if (!m.is(p)) { await wait(900 + Math.random() * 2500); emit('press', 'dome'); continue; } if (!live || b.wet || b.hold >= 0 || speedOf(b) > 1.2) continue;
          let goal = null; const edge = size - Math.hypot(b.x, b.z), foes = bodies.filter((o) => o !== b && !o.wet && !o.ghost && m.is(o.p));
          if (edge < 1 && Math.random() < 0.02 + 0.05 * s) goal = { a: Math.atan2(-b.z, -b.x), d: 2 + Math.random() }; else for (const o of foes) { const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz); if (d < 4.5 && Math.random() < 0.045) goal = { a: Math.atan2(dz, dx), d: d + 1.1 }; }
          if (!goal) continue; const off = (goal.a - b.a) * b.dir, turn = ((off % 6.283) + 6.283) % 6.283; if (turn > 0.5) continue; await wait(turn / SPIN * 1000); if (!live || b.wet) continue;
          const slip = (1 - s) * 90 + 12; await wait(Math.abs(rnd(-slip, slip))); emit('press', 'dome', T(), { held: true }); const v = goal.d * DRAG + 1.5, k = Math.max(0.1, Math.min(1, (v - 3.2) / 9.8 + rnd(-0.22, 0.22) * (1.15 - s))); await wait(k * FULL); emit('release', { b: 'dome' });
          await wait(250 + 600 * (1 - s));
        }
      } });
    t0 = ctx.t();
    const wet = (b) => {
      const p = b.p, by = b.by && b.by !== p && T() - b.when < 1800 ? b.by : null; b.wet = 1; b.hold = -1; b.want = false; S.sink(p, b); ctx.sfx('bubble', { vol: 0.8 }); let out = false;
      if (!safe) { out = m.lose(p); if (by) { ctx.fx(by, 'good'); m.ui.text(by, 'Got one!'); ctx.wait(900).then(() => m.is(by) && m.ui.text(by, ''), () => {}); } if (out) { S.out(p); h.set(p, pad(p)); return; } }
      ctx.wait(1000).then(() => { if (!m.is(p) || m.over() && !safe) return; const q = Math.random() * 6.28; b.x = Math.cos(q) * 0.7; b.z = Math.sin(q) * 0.7; b.vx = b.vz = 0; b.wet = 0; b.by = null; b.ghost = T() + 1300; S.back(p); }, () => {});
    };
    ctx.raf((all) => {
      const now = T(), steps = Math.min(6, Math.ceil(all / 0.012)), dt = Math.min(0.012, all / steps);
      for (let k = 0; k < steps; k++) {
        for (const b of bodies) { if (b.wet || !m.is(b.p)) continue; const f = Math.exp(-DRAG * dt);{ const over = safe ? 0 : (now - began) / 1000 - 54, r = Math.hypot(b.x, b.z) || 1; if (over > 0) { b.vx += (b.x / r + 0.01) * over * dt; b.vz += b.z / r * over * dt; } } b.vx *= f; b.vz *= f; b.x += b.vx * dt; b.z += b.vz * dt; if (b.hold < 0) b.a += b.dir * SPIN * dt; if (b.want && speedOf(b) <= 1.4) hold(b, now); if (b.hold >= 0 && now - b.hold > 2300) go(b, now); if (b.ghost && now > b.ghost) b.ghost = 0; if (live && Math.hypot(b.x, b.z) > size + 0.12) wet(b); }
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const p = bodies[i], q = bodies[j]; if (p.wet || q.wet || p.ghost || q.ghost || !m.is(p.p) || !m.is(q.p)) continue; let dx = q.x - p.x, dz = q.z - p.z; const d = Math.hypot(dx, dz) || 0.01; if (d >= BODY * 2) continue; dx /= d; dz /= d; const push = (BODY * 2 - d) / 2; p.x -= dx * push; p.z -= dz * push; q.x += dx * push; q.z += dz * push;
          const pn = p.vx * dx + p.vz * dz, qn = q.vx * dx + q.vz * dz, hit = pn - qn; if (hit <= 0) continue; const e = hit > 2 ? 1.12 : 0.8, pn2 = (pn + qn - e * hit) / 2, qn2 = (pn + qn + e * hit) / 2; p.vx += (pn2 - pn) * dx; p.vz += (pn2 - pn) * dz; q.vx += (qn2 - qn) * dx; q.vz += (qn2 - qn) * dz;
          if (hit > 2) { if (pn > -qn) { q.by = p.p; q.when = now; q.hold = -1; } else { p.by = q.p; p.when = now; p.hold = -1; } S.bonk((p.x + q.x) / 2, (p.z + q.z) / 2, hit, pn > -qn ? q.p : p.p); ctx.sfx('crash', { vol: Math.min(0.8, hit / 12), pitch: 1.3 }); }
        }
      }
      for (const b of bodies) S.put(b, b.hold >= 0 ? power(b, now) : 0, live && m.is(b.p) && !b.wet && speedOf(b) < 1.6);
    });
    try {
      await lesson(ctx, m, { word: 'Hold!', go: 'Shove!', turn: 'You try!', tries: 8000,
        show: async (b) => { // one winds up, lets go, and sends another swimming
          const [x, y] = bodies; for (const o of bodies.slice(2)) { const l = Math.hypot(o.x, o.z); o.x = 0.5 + o.x / l * 0.4; o.z = -2.6 + bodies.indexOf(o) * 0.1; } bodies.slice(2).forEach((o, i) => { o.x = -1.5 + i * 1.7; o.z = -3.4; }); x.x = -1.6; x.z = 1.3; y.x = 3.3; y.z = 1.3; x.a = -1.7; x.dir = 1; S.arrows(x.p); await ctx.wait(300); while (x.a < 0) { await ctx.wait(16); }
          x.a = 0; hold(x, T()); b.down(FULL); await ctx.wait(FULL); b.word('Let go!'); live = true; go(x, T()); await ctx.wait(1500); S.arrows(null); await ctx.wait(700); },
        begin: () => { live = true; tried.clear(); m.ps.forEach((p) => h.set(p, pad(p))); }, tried: (p) => tried.has(p), end: () => { live = false; } });
      safe = false; bodies.forEach((b, i) => { const q = i / n * Math.PI * 2 + 0.6; Object.assign(b, { x: Math.cos(q) * 2.7, z: Math.sin(q) * 2.7, vx: 0, vz: 0, a: q + Math.PI, hold: -1, want: false, wet: 0, ghost: 0, by: null }); S.back(b.p, true); }); live = true; began = T(); let ring = 0, warned = 0, two = false, last = false;
      while (!m.over()) {
        await ctx.wait(30); const age = (T() - began) / 1000, nx = RINGS[ring + 1]; if (nx && age > nx[1] - 2 && warned <= ring) { warned = ring + 1; S.shake(ring); ctx.sfx('drumroll', { dur: 1.6, vol: 0.45, pitch: 0.7 }); }
        if (nx && age > nx[1]) { S.crumble(ring); ring++; size = nx[0]; ctx.sfx('crash', { vol: 0.7, pitch: 0.7 }); }
        if (!two && m.alive.length === 2 && n > 2) { two = true; stageBanner(ctx, 3, '', { ms: 900, title: 'Last two!' }).catch(() => {}); }
        if (!last && age > LATE) { last = true; for (const p of m.alive) if (m.left.get(p) > 1) { m.left.set(p, 1); m.ui.lives(p, 1, 2); } size = 1.9; S.crumble(3); ctx.sfx('crash', { vol: 0.7, pitch: 0.6 }); }
      }
      const age = (T() - began) / 1000;  live = false; h.close(); await ctx.wait(700); S.win(m.alive, B); caption(m, ''); await m.finish('Still dry!');
    } finally { h.close(); S.done(); }
  },
};
