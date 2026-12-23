// Off You Go: walk about on a round platform and shove the others into the water. The outer rings drop one after another. Three lives, last one dry wins.
// You never walk off by yourself: only a shove, a coconut or a ring that drops gets you wet. Whoever is out floats beside the platform and throws coconuts: point the stick at somebody.
import { Knockout } from './_mini.js';
import { Walk } from './_walk.js';
import { stickLesson } from './_lesson.js';
import { stageBanner } from '../../tv/kit.js';
import { caption } from '../../scene/games/_craft.js';
import { lagoon, SIZE } from '../../scene/games/shove.js';

const DROPS = [17, 31, 45], LUNGE = 9, REACH = 1.5, REST = 800, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export default {
  id: 'shove', name: 'Off You Go', kind: 'mini', tag: 'shove', min: 2, secs: 55, shown: true, side: true, how: [],
  async play(ctx) {
    const m = new Knockout(ctx, 3, 'brawl'), S = await lagoon(ctx, m), n = m.ps.length, T = () => ctx.t(), nuts = []; m.joke = 'sh_win'; let safe = true, size = SIZE[0], began = 0, loose = 0; const up = (b) => b.on && (safe || m.is(b.p));
    const w = new Walk(ctx, { players: m.ps, verb: 'Shove', cool: REST, speed: 5.2, radius: 0.5,
      press(p, b) {
        S.troop.shout(p); if (m.is(p) || safe) { if (!b.on) return false; let best = 0.55, a = b.a; for (const o of B) if (o !== b && up(o)) { const d = Math.hypot(o.x - b.x, o.z - b.z), t = Math.abs(wrap(Math.atan2(o.x - b.x, o.z - b.z) - b.a)); if (d < 2.7 && t < best) { best = t; a = Math.atan2(o.x - b.x, o.z - b.z); } } // whoever is roughly ahead is who you meant
          b.a = a; b.kx = Math.sin(a) * LUNGE; b.kz = Math.cos(a) * LUNGE; b.dash = w.now + 240; b.hits = null; S.troop.react(p, 'push'); S.puff(b.x, b.z, -Math.sin(a) * 2, -Math.cos(a) * 2); ctx.sfx('swoosh', { player: p.look, vol: 0.55, pitch: 1.2 }); return true; }
        const l = B.filter(up); if (!l.length || !w.live) return false; const g = w.get(p), h = S.troop.spot(p), o = g.mag > 0.3 ? l.sort((x, y) => (y.x * g.x + y.z * g.y) / (Math.hypot(y.x, y.z) || 1) - (x.x * g.x + x.z * g.y) / (Math.hypot(x.x, x.z) || 1))[0] : l[Math.floor(Math.random() * l.length)];
        const c = { b, x0: h.x, z0: h.z, x1: o.x + o.vx * 0.5, z1: o.z + o.vz * 0.5, t: 0, k: 0.8, up: 3.2 }; nuts.push(c); S.troop.react(p, 'throw'); S.troop.hop(p); S.nuts.start(p, c); ctx.sfx('whistle', { vol: 0.2, down: true, player: p.look }); w.cool(p, 2400); return true;
      } });
    const B = m.ps.map((p, i) => Object.assign(w.body(p), { i, by: null, when: -1e9, dash: 0 })), place = (b) => { const q = b.i / n * Math.PI * 2 + (n === 2 ? 0 : Math.PI / 2); b.put(Math.cos(q) * 4, Math.sin(q) * 4, Math.atan2(-Math.cos(q), -Math.sin(q))); b.on = true; b.by = null; b.dash = 0; }; B.forEach(place); w.live = false;
    let slick = false; const force = (b) => (safe ? 10 : (slick ? 16.5 : 12) + (3 - m.left.get(b.p)) * 1.2 + Math.min(5, (T() - began) / 11000)), knock = (b, dx, dz, f, stun, by) => { b.knock(dx, dz, f, stun); b.by = by; b.when = T(); b.dash = 0; };
    const back = (b) => { let q = null; for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283, r = Math.random() * Math.max(1, size - 1.8), x = Math.cos(a) * r, z = Math.sin(a) * r, d = Math.min(...B.filter((o) => o !== b && up(o)).map((o) => Math.hypot(o.x - x, o.z - z)), 9); if (!q || d > q.d) q = { x, z, d }; } S.drop(b.p, q.x, q.z, () => { b.put(q.x, q.z, 0); b.on = true; b.by = null; b.dash = 0; ctx.sfx('step', { player: b.p.look, vol: 0.9, pitch: 0.7 }); w.cool(b.p, 0); }); };
    const sink = (b) => {
      const p = b.p, by = b.by && b.by !== p && T() - b.when < 2500 ? b.by : null; b.on = false; ctx.sfx('whistle', { vol: 0.35, down: true, player: p.look }); ctx.wait(560).then(() => { ctx.sfx('splat', { vol: 0.8, pitch: 0.7 }); ctx.sfx('bubble', { vol: 0.7 }); }, () => {}); if (by) { ctx.fx(by, 'good'); S.troop.face(by, 'smug', 1300); }
      if (!safe) { if (by) ctx.blame(by, p); else if (Math.random() < 0.5) ctx.blame(null, p); } const out = !safe && m.lose(p, 1, size < SIZE[0] && Math.random() < 0.5 ? 'sh_crumble' : 'sh_sink'), k = n - m.alive.length; S.sink(p, b, out ? k : 0); if (out) { caption(m, `${p.name} is out`); ctx.wait(1300).then(() => caption(m, ''), () => {}); w.phone(p, { verb: 'Throw', hint: 'Point at somebody and throw' }); w.cool(p, 1500); return; }
      ctx.wait(1250).then(() => { if (!safe && (!m.is(p) || m.over())) return; if (!b.on) back(b); }, () => {});
    };
    for (const b of B) { const k = b.p.skill === undefined ? 0.5 : b.p.skill, side = b.i % 2 ? 1 : -1; w.bot(b.p, () => {
      if (!m.is(b.p) && !safe) { const l = B.filter(up), o = l[Math.floor(Math.random() * l.length)]; return { x: o ? o.x : 0, y: o ? o.z : 0, press: Math.random() < 0.12 }; }
      const r = Math.hypot(b.x, b.z), edge = (loose ? SIZE[loose] : size) - 1; if (r > edge) return { x: -b.x, y: -b.z, press: false }; let o = null, d = 1e9; for (const q of B) if (q !== b && up(q)) { const e = Math.hypot(q.x - b.x, q.z - b.z) - Math.hypot(q.x, q.z) * 0.35; if (e < d) { d = e; o = q; } } if (!o) return { x: -b.x, y: -b.z };
      const l = Math.hypot(o.x, o.z) || 1, dx = o.x - b.x, dz = o.z - b.z, dist = Math.hypot(dx, dz), good = (dx * o.x + dz * o.z) / ((dist || 1) * l), face = Math.abs(wrap(Math.atan2(dx, dz) - b.a)); // best from the middle, so that they go outwards
      const press = w.ready(b.p) && dist < 1.9 && face < 0.6 && Math.random() < 0.18 + 0.5 * k * Math.max(0.2, good); if (good > 0.2 || dist > 3) return { x: dx, y: dz, press }; return { x: dx * 0.4 - o.x / l * 1.6 + dz * side * 0.5, y: dz * 0.4 - o.z / l * 1.6 - dx * side * 0.5, press };
    }); }
    w.each = () => { if (!w.live) return; for (const b of B) {
      if (!up(b)) continue; const r = Math.hypot(b.x, b.z), hurt = b.by && T() - b.when < 900 && Math.hypot(b.kx, b.kz) > 0.6;
      if (w.now < b.dash) for (const o of B) { if (o === b || !up(o)) continue; const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz) || 0.01, s = Math.sin(b.a), c = Math.cos(b.a); if (d > REACH || (dx * s + dz * c) / d < 0.3) continue; const both = w.now < o.dash && Math.sin(o.a) * -dx + Math.cos(o.a) * -dz > 0, x = dx / d * 0.6 + s * 0.4, z = dz / d * 0.6 + c * 0.4; b.dash = 0; b.kx *= 0.1; b.kz *= 0.1; S.bang(b, o, (b.x + o.x) / 2, (b.z + o.z) / 2, x, z); knock(o, x, z, force(o) * (both ? 0.75 : 1), 380, b.p); if (both) { knock(b, -x, -z, 7, 300, o.p); S.troop.hit(b.p, o.p); } ctx.sfx('hit', { vol: 0.8, player: o.p.look }); ctx.fx(o.p, 'hit'); ctx.fx(b.p, 'tap'); break; }
      if (!hurt && !slick && r > size - 0.3 && r < size + 0.35) { const k = (size - 0.3) / r; b.x *= k; b.z *= k; } else if (r > size + 0.12) sink(b);
    } };
    ctx.raf((dt) => {
      w.step(Math.min(dt, 0.25)); for (const c of [...nuts]) { c.t += dt / c.k; S.nuts.fly(c); if (c.t < 1) continue; nuts.splice(nuts.indexOf(c), 1); S.nuts.end(c); ctx.sfx('pop', { vol: 0.5, pitch: 0.6 }); S.puff(c.x1, c.z1, 0, 0, 8); for (const o of B) if (up(o) && Math.hypot(o.x - c.x1, o.z - c.z1) < 0.95) { const h = S.troop.spot(c.b.p), dx = o.x - h.x, dz = o.z - h.z; S.troop.hit(o.p, c.b.p); knock(o, dx, dz, 6.5, 420, c.b.p); ctx.sfx('hit', { vol: 0.6 }); ctx.fx(o.p, 'hit'); ctx.fx(c.b.p, 'good'); } }
      for (const b of B) S.troop.put(b, b.on);
    });
    try {
      const him = m.ps.find((x) => !x.bot) || m.ps[0], foe = B.find((b) => b.p !== him); S.troop.only([him, foe.p]);
      await stickLesson(ctx, m, w, { word: 'Walk', go: 'Shove', show: async (c) => { for (const b of B) if (b !== c.body && b !== foe) b.on = false; c.body.put(-3.6, 1.2, Math.PI / 2); foe.put(3.4, -0.2, -Math.PI / 2); await c.go(0.96, -0.2, 950); await c.go(0, 0, 200); c.phone.word('Shove'); foe.put(c.body.x + 1.5, c.body.z - 0.2, -Math.PI / 2); c.body.a = Math.PI / 2; await ctx.wait(150); size = Math.hypot(foe.x, foe.z) + 1; await c.press(); await ctx.wait(1500); size = SIZE[0]; }, begin: () => { S.troop.only(null); for (const b of B) { const q = S.troop.P.get(b.p); if (q.mode !== 'on') S.troop.back(b.p); place(b); } }, tries: 8000 });
      await ctx.wait(60); for (const b of B) { if (S.troop.P.get(b.p).mode !== 'on') S.troop.back(b.p); place(b); w.phone(b.p, {}); w.cool(b.p, 0); } nuts.splice(0).forEach((c) => S.nuts.end(c)); safe = false; S.watch(() => [...B.filter((b) => m.is(b.p) && b.on), { x: size, z: 0 }, { x: -size, z: 0 }, { x: 0, z: size }, { x: 0, z: -size }]); w.live = true; began = T(); let k = 0, two = false;
      while (!m.over()) {
        await ctx.wait(70); const t = (T() - began) / 1000; if (k < 3 && t > DROPS[k] - 2.6 && loose !== k + 1) { loose = k + 1; S.shake(k); ctx.sfx('drumroll', { dur: 2.4, vol: 0.4 }); caption(m, 'Move in'); }
        if (k < 3 && t > DROPS[k]) { S.crumble(k); k++; size = SIZE[k]; loose = 0; caption(m, ''); ctx.sfx('crash', { vol: 0.8, pitch: 0.6 }); ctx.music('brawl', { level: Math.min(3, k) }); }
        if (!slick && t > 56) { slick = true; caption(m, 'Now it is slippery'); ctx.sfx('drumroll', { dur: 1.6, vol: 0.4 }); ctx.wait(1500).then(() => caption(m, ''), () => {}); } // no more help at the edge, and every shove flies
        if (t > 76) { const l = B.filter((b) => m.is(b.p)).sort((x, y) => (m.left.get(x.p) - m.left.get(y.p)) || Math.hypot(y.x, y.z) - Math.hypot(x.x, x.z)); for (const b of l.slice(0, -1)) { while (m.is(b.p) && !m.over()) m.lose(b.p); b.on = false; S.sink(b.p, b, 0); } break; }
        if (!two && m.alive.length === 2 && n > 2) { two = true; stageBanner(ctx, 3, '', { ms: 900, title: 'Last two' }).catch(() => {}); }
      }
      caption(m, ''); w.live = false; await ctx.wait(900); const win = m.alive[0]; if (win) { const b = w.body(win); if (!b.on) { b.put(0, 0, 0); b.on = true; S.troop.back(win); } S.troop.win(win, b); } await m.finish(win ? `${win.name} stays dry` : 'Everybody is wet');
    } finally { w.close(); S.done(); }
  },
};
