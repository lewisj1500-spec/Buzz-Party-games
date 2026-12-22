// The cliff path: seen from the side, always on the move. Three copies of one stretch of scenery take turns.
import { T, K, V, Show, clearing, lumpy } from './_craft.js';

const LONG = 36, CAM = { pos: [-0.2, 4.7, 14], look: [-0.5, 1.75, 0], fov: 30 }, SIDE = 1.12, PI = Math.PI;
function stretch(low) {
  const g = new T.Group(), R = K.rng(11), rr = (a, b) => a + R() * (b - a), path = [], green = [], back = [], leaf = [];
  // the path: worn slabs with a grassy lip, and rock falling away below
  for (let i = 0; i < 18; i++) { const x = i * 2 + 1 - LONG / 2; path.push(K.box(1.98, 0.5, 5.9, { c: i % 2 ? 0xb97f4e : 0xc99060, c2: i % 2 ? 0xe9bf86 : 0xf2cc95, at: [x, -0.25, 0], round: 0.14 })); for (let k = 0; k < 2; k++) path.push(K.blob(rr(0.12, 0.3), { c: 0x9a6a44, c2: 0xd8a878, at: [x + rr(-0.8, 0.8), 0.01, rr(-2.4, 2.4)], scale: [1.4, 0.22, 1], seed: i * 3 + k, seg: 8, rows: 6 })); }
  for (let i = 0; i < 14; i++) { const x = (i + 0.5) * LONG / 14 - LONG / 2; path.push(K.blob(rr(1.5, 2.1), { c: 0x7a4f4a, c2: 0xd79a72, bump: 0.3, seed: i + 1, at: [x, -2.1, 2.1], scale: [1, 1.15, 0.62], seg: 12, rows: 9 }), K.blob(rr(1.6, 2.3), { c: 0x5a3f50, c2: 0xb87a62, bump: 0.3, seed: i + 30, at: [x + 1, -4.3, 2.5], scale: [1.1, 1.1, 0.6], seg: 10, rows: 8 })); }
  for (let i = 0; i < (low ? 40 : 84); i++) { const x = rr(-LONG / 2, LONG / 2), f = i % 3; leaf.push(K.leaf(rr(0.45, 0.85), 0.16, { c: 0x2f8f3a, c2: 0xb8e650, bend: 1.0, lift: f ? 0.5 : 0.9, rot: [0, f ? rr(-0.7, 0.7) : PI + rr(-0.6, 0.6), 0], at: [x, 0.02, f ? 2.86 : -2.86], rows: 4 })); }
  // behind the path: a wall of jungle near enough to rush past
  for (let i = 0; i < 9; i++) { const x = i * 4 - LONG / 2 + rr(0.6, 3.2); green.push(K.geo(K.merge(K.parts.bush(rr(1.8, 2.7), { seed: i + 3, c: [0x2f9a44, 0x1f8a5a, 0x57ac34][i % 3], n: low ? 9 : 16 })), { at: [x, -0.3, rr(-4.6, -3.9)] })); }
  for (let i = 0; i < 5; i++) green.push(K.geo(K.merge(K.parts.palm(rr(5, 7.2), { seed: i + 2, lean: rr(-1.3, 1.3) })), { at: [i * 7.2 - LONG / 2 + 2.5, -0.4, rr(-6.6, -5.2)] }));
  for (let i = 0; i < 6; i++) { const x = i * 6 - LONG / 2 + rr(1, 4); back.push(K.tube([[x, -4, -8.5], [x + rr(-0.4, 0.4), 3, -8.8], [x + rr(-1, 1), 12, -9]], [rr(0.6, 0.9), 0.5, 0.42], { c: 0x4f3a4a, c2: 0x9a7258, seg: 9 }), K.blob(rr(2.2, 3.2), { c: 0x14704a, c2: 0x63b84a, bump: 0.35, at: [x + 1, 9.2, -8.6], scale: [1.5, 0.8, 1], seed: i + 5 })); }
  for (let i = 0; i < 7; i++) green.push(K.geo(K.merge(K.parts.flower(0.3, { c: [0xff5f9e, 0xffc02e, 0xff7a4a][i % 3] })), { at: [i * 5 - LONG / 2 + rr(0, 3), rr(0.9, 1.7), -3.1], rot: [1.1, 0, 0] }));
  g.add(K.mesh(path, { matte: true }), K.mesh(leaf, { double: true, wind: 0.04, shadow: false }), K.mesh(green.flat(4), { double: true, wind: 0.03, shadow: false }), K.mesh(back, { matte: true, shadow: false })); return g;
}
const logGeo = () => { const a = [K.cyl(0.4, 0.4, 5.7, { c: 0x7a4326, c2: 0xb06c3a, rot: [PI / 2, 0, 0], at: [0, 0.38, 0], seg: 16 })]; for (const z of [-2.86, 2.86]) a.push(K.cyl(0.41, 0.41, 0.05, { c: 0xe8bb7c, c2: 0xffe0a8, rot: [PI / 2, 0, 0], at: [0, 0.38, z], seg: 16 }), K.torus(0.22, 0.03, { c: 0xb06c3a, at: [0, 0.38, z + 0.03 * Math.sign(z)], seg: 14, seg2: 5 })); for (let i = 0; i < 12; i++) { const q = i * 2.1; a.push(K.box(0.07, 0.07, 1.3, { c: 0x5f3018, at: [Math.sin(q) * 0.4, 0.38 + Math.cos(q) * 0.4, -2.2 + i * 0.4] })); } for (let i = 0; i < 6; i++) a.push(K.blob(0.26, { c: 0x4f9a34, c2: 0xa8dc4c, scale: [1.1, 0.4, 1.5], at: [0, 0.76, -2.3 + i * 0.92], seed: i + 1, seg: 9, rows: 6 })); a.push(K.cone(0.1, 0.5, { c: 0x7a4326, c2: 0xb06c3a, at: [-0.3, 0.75, 1.2], rot: [0, 0, 0.7], seg: 7 }), K.cone(0.1, 0.45, { c: 0x7a4326, c2: 0xb06c3a, at: [-0.3, 0.75, -1.4], rot: [0, 0, 0.8], seg: 7 })); return a; };
const hiveGeo = () => { const a = [K.tube([[0, 4.05, -3.3], [0, 3.9, 0], [0, 4.1, 3.2]], 0.12, { c: 0x6a4028, c2: 0xb07a48, rows: 14, seg: 8 })]; for (let i = 0; i < 5; i++) { const z = -2.3 + i * 1.12; a.push(K.tube([[0, 3.95, z], [0, 3.5, z]], 0.03, { c: 0xe3bf7c, seg: 5, rows: 3 })); for (let k = 0; k < 5; k++) a.push(K.torus([0.2, 0.32, 0.38, 0.33, 0.2][k], 0.13, { c: k % 2 ? 0xe08a14 : 0xffb82e, c2: 0xffdf7a, rot: [PI / 2, 0, 0], at: [0, 3.5 - k * 0.2, z], seg: 18, seg2: 8 })); a.push(K.ball(0.13, { c: 0x2a1405, at: [0.02, 3.02, z + 0.36], scale: [1, 1, 0.4], seg: 10 }), K.ball(0.13, { c: 0x2a1405, at: [0.4, 3.02, z], scale: [0.4, 1, 1], seg: 10 })); } return a; };

export function trail(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), n = m.ps.length, root = w.add(new T.Group()); if (w.set && w.set.dress) w.set.dress('gorge');
  const one = stretch(w.low), sets = [one, one.clone(), one.clone()]; root.add(...sets); let dist = 0, at = 0, spin = 0, chasing = false, bx = -13.5, bto = -13.5, over = false;
  const logs = [0, 1, 2, 3, 4, 5, 6].map((i) => (i ? null : K.mesh(logGeo()))); for (let i = 1; i < 7; i++) logs[i] = logs[0].clone(); const hives = [K.mesh(hiveGeo(), { glossy: true })]; for (let i = 1; i < 4; i++) hives.push(hives[0].clone()); for (const o of [...logs, ...hives]) { o.visible = false; root.add(o); }
  const bees = K.many(K.ball(0.07, { c: 0xffc02e, c2: 0x2a1405, seg: 7 }), Array.from({ length: 24 }, () => ({ at: [0, -20, 0] })), {}); bees.frustumCulled = false; root.add(bees);
  const rock = new T.Group(), R = 2.55, body = K.mesh([lumpy(K.blob(R, { c: 0x6f6a86, c2: 0xbdb2bd, bump: 0.13, seg: 34, rows: 24, seed: 4 }), 0.1, 1.1), Array.from({ length: 16 }, (_, i) => { const q = i * 2.4, y = 1 - 2 * (i + 0.5) / 16, r = Math.sqrt(1 - y * y), v = [Math.cos(q) * r * R * 0.95, y * R * 0.95, Math.sin(q) * r * R * 0.95]; return K.blob(0.5 + (i % 3) * 0.16, { c: i % 4 ? 0x4b8f38 : 0x524c6c, c2: i % 4 ? 0x9fd050 : 0x8a82a0, at: v, scale: 0.75, seed: i, seg: 9, rows: 7 }); })], { matte: true }); rock.add(body); root.add(rock);
  const lane = m.ps.map((_, i) => i).sort(() => Math.random() - 0.5), P = new Map(m.ps.map((p, k) => { const i = lane[k]; return [p, { z: n > 1 ? -2.1 + i * 4.2 / (n - 1) : 0, home: 3.3 - i * (n > 1 ? 4.4 / (n - 1) : 0) + (n > 1 ? 0 : -1), back: 0, to: 0, h: 0, down: 0, a: 0, stuck: 0 }]; }));
  for (const p of m.ps) { const a = s.actor(p), q = P.get(p); if (a) { a.quiet = true; a.lookAt(null).put(V(q.home, 0, q.z), SIDE).play('run', { from: Math.random() }).face('happy'); } }
  w.shot(CAM, 0);
  s.every((dt, t) => {
    if (bx !== bto) bx += (bto - bx) * Math.min(1, dt * 2); spin -= at / R * dt; body.rotation.z = spin; rock.position.set(bx, R - 0.05 + Math.abs(Math.sin(t * 7)) * 0.07 * (chasing ? 1 : 0), 0); if (chasing && Math.random() < dt * 14) s.sparks.burst({ at: V(bx + 1.6, 0.2, (Math.random() - 0.5) * 4), n: 2, v: [3, 2.4, 0], s: 1.4, color: ['#d8b088', '#a88a78'], size: 0.13, life: 0.6 });
    for (const [p, q] of P) {
      const a = s.actor(p); if (!a) continue; const r = a.root;
      if (q.stuck) { // rolled up: flat on the boulder, going round and round
        q.stuck = Math.min(1, q.stuck + dt * 4); const g = q.a + spin; r.position.set(rock.position.x + Math.cos(g) * (R + 0.02), rock.position.y + Math.sin(g) * (R + 0.02), q.z * 0.42); r.rotation.set(0, 0, g - PI / 2); r.scale.set(1.15, 0.7, 0.42); continue;
      }
      q.back += (q.to - q.back) * Math.min(1, dt * 3.2); q.down = Math.max(0, q.down - dt); const lie = q.down > 0 ? Math.sin(Math.min(1, q.down / 0.55) * PI) : 0;
      r.position.set(q.home - q.back - lie * 0.5, q.h + lie * 0.25, q.z); r.rotation.set(0, SIDE, 0); if (lie) r.rotation.z = -lie * 1.25;
    }
    let k = 0; const M = new T.Matrix4(); for (const v of hives) for (let i = 0; i < 6; i++, k++) { const q = t * 6 + i * 1.7 + k; M.makeTranslation(v.position.x + Math.sin(q) * 0.7, v.visible ? 3 + Math.sin(q * 1.6) * 0.5 : -20, Math.cos(q * 0.8) * 2.4); bees.setMatrixAt(k, M); } bees.instanceMatrix.needsUpdate = true;
  });
  return {
    x: (p) => { const q = P.get(p); return q.home - q.to; }, start() { for (const p of m.ps) { const a = s.actor(p); if (a) a.play('run', { speed: 1.1 }); } },
    run(v, dt) { at = v; dist = (dist + v * dt) % LONG; sets.forEach((g, i) => { g.position.x = (i - 1) * LONG - dist + LONG / 2; }); },
    put(o) { if (!o.mesh) { o.mesh = (o.hive ? hives : logs).find((x) => !x.visible); if (!o.mesh) return; o.mesh.visible = true; } o.mesh.position.x = o.x; if (!o.hive) o.mesh.rotation.y = 0; }, drop(o) { if (o.mesh) { o.mesh.visible = false; o.mesh = null; } },
    height(p, h) { const q = P.get(p); if (q.h > 0.05 && h <= 0.05) { const a = s.actor(p); if (a) { a.play('run', { speed: 1.2, fade: 0.05 }); s.sparks.burst({ at: V(q.home - q.back, 0.1, q.z), n: 5, v: [-1, 1.4, 0], s: 0.8, color: '#e8c79a', size: 0.09, life: 0.4 }); } } q.h = h; },
    jump(p) { const a = s.actor(p); if (a) a.play('jump', { restart: true, fade: 0.05 }).face('happy'); },
    trip(p, o) { const q = P.get(p), a = s.actor(p); q.down = 0.55; if (a) { a.play('run', { speed: 1.5, fade: 0.05 }).face(o.hive ? 'shock' : 'dizzy'); s.later(900, () => { if (!q.stuck) a.face('shock'); }); } s.sparks.burst({ at: V(q.home - q.back + 0.4, o.hive ? 2.8 : 0.5, q.z), n: 14, v: [-2, 3, 0], s: 2.2, color: o.hive ? ['#ffb82e', '#ffe08a'] : ['#b06c3a', '#ffe0a8', '#8ccc44'], size: 0.13, flat: !o.hive }); if (o.hive) q.h = 0; w.bump(0.1); },
    /** lives left → how far ahead of the boulder */
    lead(p, left) { const q = P.get(p); q.to = (3 - left) * 1.75; },
    chase() { chasing = true; bto = -7.4; ctx.sfx('crash', { vol: 0.7 }); w.bump(0.3); for (const p of m.ps) { const a = s.actor(p); if (a) a.face('shock'); } }, creep(age) { if (!over) bto = -7.4 + Math.min(1.1, age * 0.022); },
    caught(p) { const q = P.get(p), a = s.actor(p); q.to = q.home - (bto + 1.6); s.later(330, () => { q.stuck = 0.01; q.a = -0.35 - spin; if (a) a.play('fall').face('dizzy'); ctx.sfx('splat'); w.bump(0.35); s.sparks.burst({ at: V(bx + R, 1, q.z), n: 20, v: [2, 4, 1], s: 2.5, color: [p.color, '#ffffff', '#d8b088'], size: 0.14 }); w.shot({ pos: [bx + 3.4, 3.4, 9], look: [bx + 1.7, 2.1, 0], fov: 35 }, 260); s.later(1150, () => !over && w.shot(CAM, 380)); }); },
    heckle(p) { const a = s.actor(p); if (a) a.react(Math.random() < 0.5 ? 'wave' : 'laugh').face('angry'); },
    win(l) { over = true; bto = -17; s.later(900, () => { chasing = false; }); for (const p of l) { const q = P.get(p); q.to = q.home - 0.6; const a = s.actor(p); s.later(700, () => { if (a) a.play('cheer').face('happy'); }); } const f = l[0] && P.get(l[0]); w.shot({ pos: [1.4, 2.7, 8.6], look: [0.6, 1.5, f ? f.z : 0], fov: 32 }, 900); s.later(700, () => { at = 0; }); },
    done() { for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = false; a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); } } },
  };
}
