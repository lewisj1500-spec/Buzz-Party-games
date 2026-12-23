// Off You Go: a sumo scrap on a small island. Everybody faces the way their arrow points and it keeps turning: one press and they charge.
// You can't fall off by yourself, you only go in when somebody knocks you in. Out? You bob in the swamp and lob coconuts, and a hit that sinks somebody swaps you back in.
import { Knockout } from './_mini.js';
import { lesson } from './_lesson.js';
import { stageBanner } from '../../tv/kit.js';
import { caption } from '../../scene/games/_craft.js';
import { island } from '../../scene/games/shove.js';

const SPIN = 2.35, BODY = 0.8, DASH = 10.5, DRAG = 2.7, SLIDE = 1.45, REST = 260, RINGS = [[4.7, 0], [3.9, 15], [3.1, 27], [2.3, 38]], LATE = 50, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export default {
  id: 'shove', name: 'Off You Go', kind: 'mini', tag: 'shove', min: 2, secs: 50, shown: true, how: [],
  async play(ctx) {
    const m = new Knockout(ctx, 3), S = island(ctx, m), n = m.ps.length, T = () => ctx.t() - t0; let t0 = ctx.t(), size = RINGS[0][0], live = false, safe = true, began = 0, stop = 0, slow = 0; const tried = new Set(), nuts = [];
    const place = (b, i) => { const q = i / n * Math.PI * 2 + Math.PI / 2 + (n === 2 ? Math.PI / 2 : 0); Object.assign(b, { x: Math.cos(q) * 2.6, z: Math.sin(q) * 2.6, vx: 0, vz: 0, a: q + Math.PI, wet: 0, air: 0, by: null, when: -9e9, ready: 0, dash: -9e9, want: -9e9 }); };
    const bodies = m.ps.map((p, i) => { const b = { p, i, dir: i % 2 ? -1 : 1, nut: 0 }; place(b, i); return b; }), B = new Map(bodies.map((b) => [b.p, b])), v = (b) => Math.hypot(b.vx, b.vz), up = (b) => !b.wet && !b.air && (safe || m.is(b.p));
    /** the press says when, the game is kind about where: a rival within about 28 degrees of the arrow is what you meant */
    const aim = (b) => { let best = null, w = 0.5; for (const o of bodies) { if (o === b || !up(o)) continue; const dx = o.x + o.vx * 0.12 - b.x, dz = o.z + o.vz * 0.12 - b.z, d = Math.hypot(dx, dz), off = Math.abs(wrap(Math.atan2(dz, dx) - b.a)) + d * 0.02; if (d < 6 && off < w) { w = off; best = Math.atan2(dz, dx); } } return best === null ? b.a : best; };
    const charge = (b, at) => {
      if (!up(b)) return; const now = T(); if (now < b.ready) { b.want = now; return; } // a touch early: remembered, and done the moment you are ready
      b.a = wrap(b.a - b.dir * SPIN * Math.min(0.16, Math.max(0, now - at) / 1000)); b.a = aim(b); b.want = -9e9; b.vx = b.vx * 0.2 + Math.cos(b.a) * DASH; b.vz = b.vz * 0.2 + Math.sin(b.a) * DASH; b.dash = now; b.ready = now + 620; b.dir = -b.dir; b.hits = 0; tried.add(b.p); S.charge(b.p, b.a); ctx.sfx('swoosh', { player: b.p.look, vol: 0.7, pitch: 1.25 }); ctx.sfx('step', { player: b.p.look, vol: 0.7 });
    };
    const lob = (b) => { const now = T(); if (now < b.nut || !live || safe) return; const l = bodies.filter(up); if (!l.length) return; const h = S.spot(b.p), near = l.slice().sort((x, y) => Math.hypot(x.x - h.x, x.z - h.z) - Math.hypot(y.x - h.x, y.z - h.z))[Math.random() < 0.7 ? 0 : Math.floor(Math.random() * l.length)]; b.nut = now + 2300; const k = 0.62; nuts.push({ from: b, x0: h.x, z0: h.z, x1: near.x + near.vx * 0.3, z1: near.z + near.vz * 0.3, t: 0, k }); S.lob(b.p, nuts[nuts.length - 1]); ctx.sfx('whistle', { vol: 0.3, down: true, player: b.p.look }); };
    const pad = (p) => ({ multi: true, dome: { label: m.is(p) ? 'Charge!' : 'Throw!' }, bars: [], note: m.is(p) ? '' : 'Sink someone and you’re back in!' });
    const h = ctx.open({ w: 'pad', to: m.ps, p: pad, input: (p, k, d, at) => { if (k !== 'press' || d !== 'dome') return; S.shout(p); const b = B.get(p); if (!live) { S.hop(p); return; } if (m.is(p)) charge(b, at); else lob(b); },
      async bot(p, emit, wait) {
        const s = p.skill, b = B.get(p); let mind = 0;
        for (;;) {
          await wait(30); if (!live || b.wet || b.air) continue; if (!m.is(p)) { if (T() > b.nut + 400) { await wait(300 + Math.random() * 1500); emit('press', 'dome'); } continue; } if (T() < b.ready || T() < mind) continue;
          const mine = size - Math.hypot(b.x, b.z); let good = 0; for (const o of bodies) { if (o === b || !up(o)) continue; const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz), off = Math.abs(wrap(Math.atan2(dz, dx) - b.a)); if (off < 0.16 + (1 - s) * 0.3 && d < 5.5) { const out = (dx * o.x + dz * o.z) / (d * (Math.hypot(o.x, o.z) || 1)); good = Math.max(good, 0.35 + 0.65 * Math.max(0, out)); } }
          if (mine < 1 && Math.abs(wrap(Math.atan2(-b.z, -b.x) - b.a)) < 0.5) good = Math.max(good, 0.8); if (!good) continue; mind = T() + 130; if (Math.random() < good * (0.25 + 0.6 * s)) { await wait(Math.random() * 120 * (1.2 - s)); emit('press', 'dome'); await wait(250 + Math.random() * 900 * (1.1 - s)); }
        }
      } });
    t0 = ctx.t();
    const sink = (b) => {
      const p = b.p, by = b.by && b.by !== p && T() - b.when < 2600 ? b.by : null; b.wet = 1; S.sink(p, b); ctx.sfx('whistle', { vol: 0.5, down: true, player: p.look }); ctx.clock.after(620, () => { if (!ctx.signal.aborted) { ctx.sfx('splat', { vol: 0.9, pitch: 0.7 }); ctx.sfx('bubble', { vol: 0.9 }); } });
      if (!safe) {
        const out = m.lose(p); if (by) { ctx.fx(by, 'good'); m.ui.text(by, m.is(by) ? 'Got one!' : 'Back in!'); ctx.wait(1100).then(() => m.ui.text(by, m.is(by) ? '' : 'Out!'), () => {}); }
        if (by && !m.is(by) && out && !m.over()) { revive(by); } if (out) { S.out(p); h.set(p, pad(p)); return; }
      }
      ctx.wait(1150).then(() => { if (!safe && (!m.is(p) || m.over())) return; drop(b); }, () => {});
    };
    /** from the sky with a stamp: whoever stands too close gets a shove */
    const drop = (b) => { let q = null; for (let i = 0; i < 8; i++) { const a = Math.random() * 6.28, r = Math.random() * size * 0.45, x = Math.cos(a) * r, z = Math.sin(a) * r, d = Math.min(...bodies.filter((o) => o !== b && up(o)).map((o) => Math.hypot(o.x - x, o.z - z)), 9); if (!q || d > q.d) q = { x, z, d }; } Object.assign(b, { x: q.x, z: q.z, vx: 0, vz: 0, by: null, air: 1, wet: 0 }); S.aimDrop(b.p, q.x, q.z); S.drop(b.p); ctx.wait(520).then(() => { b.air = 0; b.ready = T() + 150; S.land(b.p); ctx.sfx('crash', { vol: 0.5, pitch: 0.8 }); for (const o of bodies) { if (o === b || !up(o)) continue; const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz) || 0.1; if (d < 2) push(o, b.p, dx / d, dz / d, 4.6); } }, () => {}); };
    const revive = (p) => { const i = m.gone.findIndex((l) => l.includes(p)); if (i < 0) return; m.gone[i] = m.gone[i].filter((x) => x !== p); if (!m.gone[i].length) m.gone.splice(i, 1); m.left.set(p, 1); m.ui.lives(p, 1, 3); m.ui.state(p, 'good'); ctx.fx(p, 'win'); h.set(p, pad(p)); ctx.wait(700).then(() => { drop(B.get(p)); ctx.wait(900).then(() => m.is(p) && m.ui.state(p, ''), () => {}); }, () => {}); };
    const push = (o, by, x, z, k) => { o.vx = x * k; o.vz = z * k; o.by = by; o.when = T(); o.ready = T() + 420; o.want = -9e9; };
    const bang = (a, b, x, z, k) => { // a runs into b, x z = from a to b
      const both = T() - b.dash < 380 && b.vx * x + b.vz * z < -3, f = Math.min(1, k / DASH), low = safe ? 0 : 3 - m.left.get(b.p); push(b, a.p, x, z, (both ? 8 : 9.2) + low * 0.8 + (safe ? 0 : Math.min(2.5, (T() - began) / 16000))); if (both) push(a, b.p, -x, -z, 7.2); else { a.vx = -x * 1.6; a.vz = -z * 1.6; a.ready = Math.min(a.ready, T() + REST); }
      stop = 70 + 60 * f; S.bang(a.p, b.p, (a.x + b.x) / 2, (a.z + b.z) / 2, x, z, both); ctx.sfx('crash', { vol: 0.75, pitch: 1.5 }); ctx.sfx('boing', { vol: 0.6, player: b.p.look, pitch: 0.8 }); ctx.fx(b.p, 'hit'); ctx.fx(a.p, 'tap');
    };
    ctx.raf((real) => {
      if (stop > 0) { stop -= real * 1000; S.pace(0.02); for (const b of bodies) S.put(b, live, size); return; } const rate = T() < slow ? 0.28 : 1; S.pace(rate); let all = real * rate; const now = T();
      for (; all > 0; all -= 0.008) {
        const dt = Math.min(0.008, all);
        for (const b of bodies) {
          if (!up(b)) continue; const s = v(b), hurt = b.by && now - b.when < 1300, r = Math.hypot(b.x, b.z), f = Math.exp(-(hurt ? SLIDE : now - b.dash < 210 ? 0.4 : DRAG * 1.9) * dt); b.vx *= f; b.vz *= f; b.x += b.vx * dt; b.z += b.vz * dt; if (now > b.ready || s < 1) b.a = wrap(b.a + b.dir * SPIN * dt); if (now - b.want < 260 && now >= b.ready && live) charge(b, now);
          if (!hurt && r > size - 0.3 && r < size + 0.05) { const nx = b.x / r, nz = b.z / r, o = b.vx * nx + b.vz * nz; if (o > 0) { b.vx -= nx * o; b.vz -= nz * o; if (o > 2.5) { S.teeter(b.p); ctx.sfx('squeak', { player: b.p.look, vol: 0.5 }); } } b.vx -= nx * dt * 5; b.vz -= nz * dt * 5; }
          if (live && r > size + 0.1) sink(b);
        }
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const p = bodies[i], q = bodies[j]; if (!up(p) || !up(q)) continue; let x = q.x - p.x, z = q.z - p.z; const d = Math.hypot(x, z) || 0.01; if (d >= BODY * 2) continue; x /= d; z /= d; const over = (BODY * 2 - d) / 2; p.x -= x * over; p.z -= z * over; q.x += x * over; q.z += z * over;
          const pn = p.vx * x + p.vz * z, qn = q.vx * x + q.vz * z, hit = pn - qn; if (hit <= 0) continue; if (hit > 3.2 && live) { if (pn > -qn) bang(p, q, x, z, hit); else bang(q, p, -x, -z, hit); if (stop) return; } else { p.vx -= hit * 0.5 * x; p.vz -= hit * 0.5 * z; q.vx += hit * 0.5 * x; q.vz += hit * 0.5 * z; }
        }
      }
      for (const c of [...nuts]) { c.t += real / c.k; S.nut(c); if (c.t < 1) continue; nuts.splice(nuts.indexOf(c), 1); S.crack(c); ctx.sfx('splat', { vol: 0.6, pitch: 1.3 }); for (const o of bodies) { if (!up(o)) continue; const dx = o.x - c.x1, dz = o.z - c.z1, d = Math.hypot(dx, dz) || 0.1; if (d < 1.35) { const r = Math.hypot(c.x1 - c.x0, c.z1 - c.z0) || 1; push(o, c.from.p, (c.x1 - c.x0) / r, (c.z1 - c.z0) / r, 5.2); ctx.fx(o.p, 'hit'); S.ouch(o.p); } } }
      if (!safe) { const old = (now - began) / 1000 - 58; if (old > 0) for (const b of bodies) { const r = Math.hypot(b.x, b.z) || 1; b.vx += (b.x / r + 0.01) * old * real; b.vz += b.z / r * old * real; if (!b.by) { b.by = b.p; b.when = now; } } }
      for (const b of bodies) S.put(b, live && now > b.ready, size);
    });
    try {
      await lesson(ctx, m, { word: 'Press!', go: 'Shove!', turn: 'You try!', tries: 9000,
        show: async (b) => { // wait for the arrow, press, bang, splash
          const [x, y] = bodies; for (const o of bodies) { o.x = o.x * 1.25; o.z = o.z * 1.25; o.dir = 1; } x.x = -1.9; x.z = 1.7; y.x = 2.6; y.z = 1.7; bodies.slice(2).forEach((o, i) => { o.x = -2.4 + i * 2.4; o.z = -2.6; }); x.a = -1.9; S.only(x.p); while (x.a < -0.06) await ctx.wait(16); b.down(260); live = true; charge(x, T()); await ctx.wait(1700); live = false; S.only(null); await ctx.wait(900); bodies.forEach((o, i) => { if (!o.wet) { place(o, i); } o.dir = i % 2 ? -1 : 1; }); },
        begin: () => { live = true; tried.clear(); m.ps.forEach((p) => h.set(p, pad(p))); }, tried: (p) => tried.has(p), end: () => { live = false; } });
      safe = false; bodies.forEach((b, i) => { place(b, i); S.reset(b.p); }); live = true; began = T(); let ring = 0, warned = 0, two = false, last = false;
      while (!m.over()) {
        await ctx.wait(30); const age = (T() - began) / 1000, nx = RINGS[ring + 1]; if (nx && age > nx[1] - 2.4 && warned <= ring) { warned = ring + 1; S.shake(ring); ctx.sfx('drumroll', { dur: 2, vol: 0.5, pitch: 0.7 }); }
        if (nx && age > nx[1]) { S.crumble(ring); ring++; size = nx[0]; ctx.sfx('crash', { vol: 0.8, pitch: 0.7 }); for (const b of bodies) if (up(b) && Math.hypot(b.x, b.z) > size) { b.by = b.by || b.p; b.when = T(); } }
        if (!two && m.alive.length === 2 && n > 2) { two = true; stageBanner(ctx, 3, '', { ms: 900, title: 'Last two!' }).catch(() => {}); }
        if (!last && age > LATE) { last = true; for (const p of m.alive) if (m.left.get(p) > 1) { m.left.set(p, 1); m.ui.lives(p, 1, 3); } }
      }
      slow = T() + 1100; S.final(m.alive[0], bodies.filter((b) => b.wet).pop()); await ctx.wait(1500); live = false; h.close(); S.pace(1); S.win(m.alive, B); caption(m, ''); await m.finish('Still dry!');
    } finally { h.close(); S.pace(1); S.done(); }
  },
};
