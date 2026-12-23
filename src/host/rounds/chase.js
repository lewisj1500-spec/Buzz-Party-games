// Run For It: everybody sprints along a cliff path from left to right with a boulder right behind. Buzzer = jump. Trip three times and the boulder rolls you up. Later there are hives to leave alone: whoever jumps then, meets the bees.
import { Knockout, err } from './_mini.js';
import { lesson } from './_lesson.js';
import { stageBanner } from '../../tv/kit.js';
import { caption } from '../../scene/games/_craft.js';
import { trail } from '../../scene/games/chase.js';

const AIR = 640, HIGH = 1.8, CLEAR = 0.55, GRACE = 130, BORN = 12; // ms in the air, metres up, metres needed, ms a press may arrive late, where obstacles appear
export default {
  id: 'chase', name: 'Run For It', kind: 'mini', tag: 'run', min: 1, secs: 50, shown: true, how: [],
  async play(ctx) {
    const m = new Knockout(ctx, 3, 'stampeder'), T = () => ctx.t() - t0, S = trail(ctx, m), jumps = new Map(m.ps.map((p) => [p, []])), late = new Set(); let t0 = ctx.t(), speed = 0, want = 7.5, live = false, safe = true, obs = [], began = 0, ids = 0;
    const last = (p) => { const l = jumps.get(p); return l[l.length - 1]; }, up = (p, t) => { let h = 0; for (const j of jumps.get(p)) { const u = (t - j) / AIR; if (u > 0 && u < 1) h = Math.max(h, 4 * HIGH * u * (1 - u)); } return h; };
    const jump = (p, at) => { const j = last(p); if (j !== undefined && at < j + AIR + 20) return; const l = jumps.get(p); l.push(at); if (l.length > 6) l.shift(); S.jump(p); ctx.sfx('boing', { player: p.look, vol: 0.35, pitch: 1.2 }); };
    const add = (hive) => { const o = { x: BORN, hive, seen: new Map(), id: ++ids }; obs.push(o); return o; };
    const pad = (p) => (m.is(p) ? { multi: true, dome: { label: 'Jump!' }, bars: [] } : Knockout.toy);
    const h = ctx.open({ w: 'pad', to: m.ps, p: pad, input: (p, k, d, at) => { if (k !== 'press' || d !== 'dome') return; if (!m.is(p)) { S.heckle(p); ctx.sfx('squeak', { player: p.look, vol: 0.4 }); return; } if (live) jump(p, Math.max(at, T() - 160 - ctx.lag)); },
      async bot(p, emit, wait) {
        const s = p.skill, plan = new Map();
        for (;;) { await wait(22); if (!m.is(p)) { await wait(600 + Math.random() * 2500); emit('press', 'dome'); continue; } if (!live) continue;
          for (const o of obs) { const eta = (o.x - S.x(p)) / Math.max(1, speed) * 1000; if (eta < 0 || eta > 900) continue; let q = plan.get(o.id); if (!q) plan.set(o.id, (q = { go: o.hive ? Math.random() < 0.3 - 0.27 * s : Math.random() > 0.09 - 0.08 * s, at: AIR * 0.5 + err(30 + 125 * (1 - s)) })); if (q.go && eta < q.at) { q.go = false; emit('press', 'dome'); break; } } }
      } });
    t0 = ctx.t(); m.joke = 'ch_win';
    const trip = (p, o) => { S.trip(p, o); ctx.sfx(o.hive ? 'buzz' : 'crash', { player: p.look, vol: 0.6 }); if (safe) return;  const out = m.lose(p, 1, o.hive ? 'ch_bees' : Math.random() < 0.6 ? 'ch_trip' : 'ch_out'); S.lead(p, m.left.get(p)); if (out) { S.caught(p); h.set(p, pad(p)); } else { m.ui.state(p, 'hot'); m.ui.text(p, m.left.get(p) === 1 ? 'Last chance!' : 'Ouch!'); ctx.wait(900).then(() => m.is(p) && (m.ui.state(p, ''), m.ui.text(p, '')), () => {}); } };
    const seen = new Map(); // a jump that arrives late starts in the middle: the picture catches up instead of jumping there
    ctx.raf((dt) => {
      speed += (want - speed) * Math.min(1, dt * 1.6); const now = T(); S.run(speed, dt);
      for (const o of [...obs]) {
        const was = o.x; o.x -= speed * dt; S.put(o);
        for (const p of m.ps) { const x = S.x(p); if (was > x && o.x <= x && !o.seen.has(p)) o.seen.set(p, now); const at = o.seen.get(p); if (at !== undefined && at !== -1 && now >= at + GRACE + ctx.lag) { o.seen.set(p, -1); if (!m.is(p) || (safe && !live && !late.has(p))) continue; const high = up(p, at) > CLEAR; if (o.hive ? high : !high) trip(p, o); else if (!o.hive) late.add(p); } }
        if (o.x < -13) { obs.splice(obs.indexOf(o), 1); S.drop(o); }
      }
      for (const p of m.ps) if (m.is(p)) { const a = seen.get(p) || 0, h = a + (up(p, now) - a) * Math.min(1, dt * 28); seen.set(p, h); S.height(p, h); }
    });
    try {
      S.start(); speed = want; // the demonstration: one jumps, one doesn't
      await lesson(ctx, m, { word: 'Jump!', go: 'Run!', turn: 'You try!', tries: 7000,
        show: async (b) => { const [a, z] = [m.ps[0], m.ps[m.ps.length - 1]]; await ctx.wait(500); for (let i = 0; i < 2; i++) { const o = add(false); while (o.x - S.x(z) > speed * AIR * 0.0005) await ctx.wait(20); b.down(); jump(z, T()); for (const p of m.ps) if (p !== z && (p !== a || i)) { const gap = (o.x - S.x(p)) / speed * 1000 - AIR * 0.5; ctx.wait(Math.max(0, gap)).then(() => jump(p, T()), () => {}); } if (!i && a !== z) { late.add(a); } await ctx.wait(1500); } late.clear(); },
        begin: () => { live = true; late.clear(); m.ps.forEach((p) => h.set(p, pad(p))); let n = 0; const drip = () => { if (!live || !safe) return; if (n++ < 5) add(false); ctx.wait(1350).then(drip, () => {}); }; drip(); },
        tried: (p) => late.has(p), end: () => { live = false; for (const o of obs) S.drop(o); obs = []; } });
      safe = false; live = true; began = T(); let next = began + 150, two = false, n = 0; S.chase();
      while (!m.over()) {
        await ctx.wait(20); const age = (T() - began) / 1000; want = Math.min(20, 8.6 + age * 0.2); S.creep(age);
        if (!two && m.alive.length === 2 && m.ps.length > 2) { two = true; stageBanner(ctx, 3, '', { ms: 900, title: 'Last two!' }).catch(() => {}); }
        if (T() < next) continue; n++; const hive = age > 9 && n > 5 && Math.random() < 0.3; add(hive); const pace = Math.max(0.5, 1 - age / 55), beat = AIR + 90;
        next = T() + (age > 6 && Math.random() < 0.38 ? beat : beat + 60 + pace * (250 + Math.random() * 850)) * (two ? 0.95 : 1); if (age > 62 && !m.solo) for (const p of m.alive) if (m.left.get(p) > 1) { m.left.set(p, 1); m.ui.lives(p, 1, 3); S.lead(p, 1); }
      }
      live = false; const age = (T() - began) / 1000;  h.close(); await ctx.wait(500); want = 4; S.win(m.alive); caption(m, ''); await m.finish(m.solo ? `${Math.round(age)} seconds!` : 'Got away!', '', age / 40);
    } finally { h.close(); S.done(); }
  },
};
