// A log across the river and long vines from the canopy: a tall, flat picture with everybody in the air but one.
import { T, K, V, Show, ease } from './_craft.js';

const CAM = { pos: [0, 4.2, 17.5], look: [0, 3.05, 0], fov: 32 }, TOP = 9.4, ROPE = 4.1, BIG = 1.22, PI = Math.PI, KINDS = ['melon', 'mango', 'fig', 'berry', 'pineapple'];
export function canopy(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), root = w.add(new T.Group()); if (w.set && w.set.dress) w.set.dress('river'); let time = 0, runner = null, x = 0, face = 1, mode = 'run', job = null;
  // the log, on two mossy rocks
  const a = [K.cyl(0.62, 0.68, 13.2, { c: 0x6f3f24, c2: 0xb9763f, rot: [0, 0, PI / 2], at: [0, -0.62, 0], seg: 20, rows: 6 })]; for (const q of [-6.6, 6.6]) a.push(K.cyl(0.6, 0.6, 0.06, { c: 0xe8bb7c, c2: 0xffe0a8, rot: [0, 0, PI / 2], at: [q, -0.62, 0], seg: 20 })); for (let i = 0; i < 15; i++) a.push(K.blob(0.5, { c: 0x4f9a34, c2: 0xb4e650, scale: [1.3, 0.24, 0.8], at: [-6 + i * 0.86, -0.02, Math.sin(i * 2) * 0.2], seed: i + 1, seg: 10, rows: 6 })); for (let i = 0; i < 9; i++) a.push(K.box(1.7, 0.05, 0.08, { c: 0x553018, at: [-5.4 + i * 1.35, -0.5 + Math.sin(i * 3) * 0.24, 0.62] })); for (let i = 0; i < 6; i++) a.push(K.merge(K.parts.mushroom(0.4 + (i % 3) * 0.1, { c: i % 2 ? 0xff6b57 : 0xffb82e }))), K.geo(a[a.length - 1], { at: [-5.8 + i * 2.35, -0.72, 0.62] });
  for (const q of [-6.4, 6.4]) a.push(K.blob(1.7, { c: 0x55607a, c2: 0xa9b4b0, bump: 0.3, at: [q, -1.7, -0.2], scale: [1.2, 0.8, 1], seed: q > 0 ? 3 : 8, seg: 14, rows: 10 })); root.add(K.mesh(a, { matte: true }));
  // leaves of the canopy where the vines come from
  const c = []; for (let i = 0; i < 13; i++) c.push(K.blob(1.5 + (i % 3) * 0.3, { c: 0x166a34, c2: 0x6cc044, bump: 0.35, at: [-9.6 + i * 1.6, TOP + 0.5 + Math.sin(i * 1.9) * 0.35, -0.4 + (i % 2) * 0.8], scale: [1.2, 0.7, 1], seed: i + 2, seg: 12, rows: 8 })); for (let i = 0; i < 46; i++) c.push(K.leaf(1.1, 0.42, { c: 0x2c8c36, c2: 0xb4e24e, bend: 0.9, lift: -0.5, rot: [0.3, i * 2.4, 0], at: [-9.6 + i * 0.43, TOP - 0.5 + Math.sin(i * 2.3) * 0.25, 0.5 + (i % 3) * 0.3], rows: 4 })); root.add(K.mesh(c, { double: true, wind: 0.02, shadow: false }));
  const vineGeo = () => { const L = ROPE + 1.6, p = [K.tube([[0, 0, 0], [0.05, -L * 0.33, 0], [-0.05, -L * 0.66, 0], [0, -L, 0]], 0.065, { c: 0x2f6b2c, c2: 0x7fb83e, rows: 20, seg: 7 })]; for (let i = 0; i < 9; i++) p.push(K.leaf(0.42, 0.18, { c: 0x2f8f3a, c2: 0xb8e650, bend: 0.7, lift: 0.3, rot: [0, i * 2.4, 0], at: [0, -0.5 - i * 0.6, 0], rows: 4 })); p.push(K.ball(0.13, { c: 0x4f8f2f, at: [0, -L, 0], seg: 9 })); return p; };
  const V0 = K.mesh(vineGeo(), { double: true }), fruits = KINDS.map((k) => K.fruit(k, 0.62)), live = [], Z = V(0, 0, 0);
  const P = new Map(m.ps.map((p, i) => [p, { i, rope: i ? V0.clone() : V0, bx: 0, to: 0, kind: i % KINDS.length, ready: 0, held: fruits[i % KINDS.length].clone(), mode: 'swing', off: 0 }])); for (const q of P.values()) { root.add(q.rope, q.held); }
  const swing = (q) => { const A = 0.42, om = 1.8, ph = time * om + q.i * 0.45; return { th: A * Math.sin(ph), v: A * om * Math.cos(ph) * ROPE }; };
  const seat = () => { const l = m.ps.filter((p) => p !== runner && !p.gone), n = l.length; l.forEach((p, i) => { P.get(p).to = n === 1 ? 0 : (i - (n - 1) / 2) * Math.min(3.4, 9.2 / (n - 1)); }); };
  for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = true; a.lookAt(null).face('happy'); a.root.scale.setScalar(BIG); } } seat(); for (const q of P.values()) q.bx = q.to; w.shot(CAM, 0);
  s.every((dt, t) => {
    time = t;
    for (const [p, q] of P) {
      const a = s.actor(p), sw = swing(q); q.bx += (q.to - q.bx) * Math.min(1, dt * 4); const gone = p === runner; q.rope.visible = !gone && !p.gone; q.rope.position.set(q.bx, TOP, 0); q.rope.rotation.z = sw.th; q.held.visible = !gone && !p.gone && t >= q.ready; if (!a) continue; const r = a.root;
      if (!gone) { if (q.mode === 'swing') { const hx = q.bx + Math.sin(sw.th) * ROPE, hy = TOP - Math.cos(sw.th) * ROPE; r.position.set(hx - 0.1, hy - 2.35, 0.12); r.rotation.set(0, sw.v > 0 ? 0.35 : -0.35, sw.th * 0.8); q.held.position.set(hx + 0.62, hy - 1.75, 0.55); q.held.rotation.z = Math.sin(t * 3 + q.i) * 0.2; } }
      else if (mode === 'run') { r.position.set(x, 0, 0); const d = face * 1.15; r.rotation.set(0, r.rotation.y + (d - r.rotation.y) * Math.min(1, dt * 16), 0); }
    }
  });
  return {
    hand(p) { const q = P.get(p), sw = swing(q); return { x: q.bx + Math.sin(sw.th) * ROPE + 0.62, y: TOP - Math.cos(sw.th) * ROPE - 1.75, vx: sw.v }; },
    let(p, f, ms) { const q = P.get(p), a = s.actor(p); q.ready = time + ms / 1000 - 0.15; f.mesh = fruits[q.kind].clone(); root.add(f.mesh); live.push(f); if (a) a.react('throw', { side: 1 }); q.kind = (q.kind + 1) % KINDS.length; const v = q.held.visible; root.remove(q.held); q.held = fruits[q.kind].clone(); q.held.visible = v; root.add(q.held); },
    fly(f) { if (f.mesh) { f.mesh.position.set(f.x, f.y, 0.45); f.mesh.rotation.z -= 0.09; f.mesh.rotation.x += 0.05; } },
    splat(f, on) { if (f.mesh) { root.remove(f.mesh); f.mesh = null; } const wet = f.y < 0; s.sparks.burst({ at: V(f.x, on ? 1.9 : Math.max(-0.3, f.y), 0.5), n: on ? 26 : 9, v: [0, on ? 4 : 2.6, 1], s: on ? 3 : 1.6, color: wet ? ['#dff8ff', '#8fdcf0'] : ['#ff4d5e', '#ffd12e', '#8fe04a', '#fff0c0'], size: on ? 0.2 : 0.12, life: 0.8 }); if (wet) K.splash(w, [f.x, -0.4, 0.4], { size: 0.7 }); },
    wobble() { const a = s.actor(runner); if (a) a.react('laugh').face('shock'); },
    stand(v) { x = v; }, turn(d) { face = d; const a = s.actor(runner); if (a) a.play('run', { speed: 1.25 }); if (runner) s.sparks.burst({ at: V(x, 0.1, 0.2), n: 5, v: [-d * -1.5, 1.4, 0], s: 0.7, color: '#b4e650', size: 0.1, life: 0.4 }); },
    /** the next one lets go of the vine and lands on the log; the last one grabs a vine */
    async stage(p, quick) {
      const old = runner, a = s.actor(p), b = old && s.actor(old); runner = p; x = 0; mode = 'land'; P.get(p).mode = 'swing'; seat(); if (b) { P.get(old).mode = 'swing'; b.root.scale.setScalar(BIG); b.play('hang').face('smug'); }
      for (const q of m.ps) { const c2 = s.actor(q); if (c2 && q !== p) c2.play('hang').face(q === old ? 'angry' : 'smug'); } if (a) { const from = quick ? V(0, 6, 0) : a.root.position.clone(); a.play('fall').face('shock'); s.tween(quick ? 350 : 520, (k) => { a.root.position.set(from.x * (1 - k), from.y * (1 - k * k), from.z * (1 - k)); a.root.rotation.set(0, 0, 0); }, { e: ease.lin, end: () => { a.play('idle'); s.sparks.burst({ at: V(0, 0.1, 0.3), n: 10, v: [0, 2, 0], s: 1.6, color: '#b4e650', size: 0.12, life: 0.5 }); w.bump(0.06); } }); }
      await ctx.wait(quick ? 400 : 620); mode = 'run';
    },
    knock(p, by) { const a = s.actor(p), g = s.actor(by), side = x > 0 ? 1 : -1; mode = 'off'; if (g) g.react('laugh').face('happy'); if (!a) return; a.play('fall').face('dizzy'); const x0 = a.root.position.x; w.shot({ pos: [x0 * 0.55, 2.6, 10.5], look: [x0 * 0.75, 1.5, 0], fov: 36 }, 200); s.tween(820, (k, r) => { a.root.position.set(x0 + side * 0.4 * r, Math.sin(Math.min(1, r * 1.15) * PI) * 1.7 - r * r * 1.9, 0.9 * Math.min(1, r * 3) + 0.4 * r); a.root.rotation.set(0, r * 9, side * -r * 2.6); }, { e: ease.lin, end: () => { K.splash(w, [a.root.position.x, -0.35, 1.2], { size: 1.6, n: 40 }); ctx.sfx('bubble'); } }); s.later(1250, () => w.shot(CAM, 420)); },
    safe(p) { const a = s.actor(p); if (a) a.play('cheer').face('happy'); }, win(l) { mode = 'off'; const p = l[0], a = p && s.actor(p); if (!a) return; if (p !== runner) { const r = runner && s.actor(runner); if (r) r.root.visible = false; runner = p; P.get(p).mode = 'off'; } a.root.visible = true; a.root.position.set(0, 0, 0); a.root.rotation.set(0, 0, 0); a.play('cheer').face('happy'); K.confetti(w, [0, 3, 0.5]); w.shot({ pos: [0, 2.6, 9], look: [0, 1.7, 0], fov: 32 }, 700); },
    done() { for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = false; a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); a.root.visible = true; } } },
  };
}
