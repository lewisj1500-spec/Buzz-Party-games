// Hold the Baby: freshly hatched whatnots, one enormous mother on the nest, and a great deal of green.
import { T, v3, sculpt, group, droplets, spots } from './_a.js';

const SKIN = [['#ffb74a', '#fff0c9'], ['#7fd4ef', '#e8fbff'], ['#ff9fc4', '#ffe9f2']], GOO = ['#8fd12e', '#b6ea4c', '#6fae1c'];
function pouf(s, x, y, z, r, c) { for (let i = 0; i < 3; i++) s.pill(r * 0.28, r, c, [x + (i - 1) * r * 0.5, y + r * 0.7 - Math.abs(i - 1) * r * 0.2, z], [0, 0, -(i - 1) * 0.5]); }
function makeBaby(k) {
  const [C, B] = SKIN[k % 3], b = sculpt().ball(0.4, C, [0, 0, 0], [1.08, 1, 0.98], [0, 0, 0], 22).ball(0.3, C, [0, -0.4, 0], [1, 0.95, 0.9]).ball(0.2, B, [0, -0.33, 0.14], [1, 0.9, 0.8]);
  b.ball(0.315, '#fffaf0', [0, -0.52, 0], [1.03, 0.68, 0.95]).ball(0.055, '#ff5a7d', [0.12, -0.42, 0.26]); for (const s of [1, -1]) b.pill(0.075, 0.12, C, [s * 0.33, -0.3, 0.08], [0, 0, s * 1.1]).pill(0.09, 0.05, '#ff8a3c', [s * 0.15, -0.72, 0.1], [Math.PI / 2, 0, 0]);
  pouf(b, 0, 0.34, 0, 0.17, B); const body = b.mesh({ rough: 0.55, own: true });
  // half an eggshell for a hat
  const sh = sculpt().add(new T.SphereGeometry(0.36, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), '#fff6e2', [0, 0.12, -0.02]); for (let i = 0; i < 9; i++) { const a = i * 0.698; sh.cone(0.09, 0.13, '#fff6e2', [Math.cos(a) * 0.33, 0.17, Math.sin(a) * 0.33 - 0.02], [Math.PI, 0, 0], 1, 4); } for (const [x, y, z] of [[0.15, 0.4, 0.15], [-0.18, 0.34, 0.2], [0, 0.45, -0.1]]) sh.ball(0.05, C, [x, y, z]); const shell = sh.mesh({ rough: 0.5, double: true }); shell.rotation.z = 0.16;
  const eye = (s, r, p, dx = 0, dy = 0) => s.ball(r, '#ffffff', [p * 0.17, 0.02, 0.33], [1, 1.12, 0.45]).ball(r * 0.62, '#1b2036', [p * 0.17 + dx, 0.02 + dy, 0.38], [1, 1.1, 0.4]).ball(r * 0.22, '#ffffff', [p * 0.17 + dx + 0.035, 0.07 + dy, 0.43], 1, [0, 0, 0], 8), beak = (s, w, h) => s.cone(0.085 * w, 0.14 * h, '#ff8a3c', [0, -0.12, 0.42], [Math.PI / 2, 0, 0], [1, 1, 0.7]);
  const f0 = sculpt(); eye(f0, 0.135, 1); eye(f0, 0.135, -1); beak(f0, 1, 1); f0.ball(0.07, '#ff8f8f', [0.3, -0.12, 0.28], [1, 0.7, 0.4]).ball(0.07, '#ff8f8f', [-0.3, -0.12, 0.28], [1, 0.7, 0.4]);
  const f1 = sculpt(); eye(f1, 0.12, 1, 0.05, 0.05); eye(f1, 0.12, -1, 0.05, 0.05); beak(f1, 1.2, 0.8); f1.pill(0.022, 0.16, '#1b2036', [0.17, 0.2, 0.36], [0, 0, Math.PI / 2 - 0.25]).pill(0.022, 0.16, '#1b2036', [-0.17, 0.17, 0.37], [0, 0, Math.PI / 2 - 0.25]).ball(0.05, '#9fe4ff', [0.33, 0.13, 0.25], [0.8, 1.3, 0.6]);
  const f2 = sculpt(); for (const p of [1, -1]) f2.ball(0.17, '#ffffff', [p * 0.18, 0.05, 0.32], [1, 1.1, 0.45]).ball(0.045, '#1b2036', [p * 0.18, 0.05, 0.4], [1, 1, 0.5]).pill(0.03, 0.18, '#1b2036', [p * 0.18, 0.27, 0.31], [0, 0, Math.PI / 2 - p * 0.45]).ball(0.13, '#ff7a5c', [p * 0.29, -0.14, 0.24], [1, 0.9, 0.55]); f2.ball(0.1, '#7c1f33', [0, -0.16, 0.39], [1.2, 0.75, 0.4]).ring(0.095, 0.025, '#ff8a3c', [0, -0.16, 0.41], [0, 0, 0], [1.25, 0.8, 1]);
  const f3 = sculpt(); for (const p of [1, -1]) f3.ring(0.09, 0.028, '#1b2036', [p * 0.17, 0, 0.37], [0, 0, 0], 1, Math.PI).ball(0.08, '#ff8f8f', [p * 0.3, -0.12, 0.28], [1, 0.7, 0.4]); f3.half(0.13, '#7c1f33', [0, -0.1, 0.36], [1.1, 1, 0.5], [Math.PI, 0, 0]);
  const faces = [f0, f1, f2, f3].map((f) => f.mesh({ rough: 0.25, shadow: false })); faces.forEach((f, i) => (f.visible = !i));
  const g = group(body, shell, ...faces); return { root: group(g), g, body, faces, face(n) { faces.forEach((f, i) => (f.visible = i === n)); } };
}
/** Mother: a shaggy lilac mountain with a tiny brain and very worried eyes */
function mother() {
  const A = '#8b6be0', B = '#6d4cc4', L = '#c9b5ff', b = sculpt(); b.ball(2.0, A, [0, 0.6, 0], [1.35, 1, 0.8], [0, 0, 0], 26);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 11 - r; i++) { const a = (i - (10 - r) / 2) * 0.26; b.ball(0.34, (i + r) % 2 ? B : A, [Math.sin(a) * (2.5 - r * 0.25), 0.55 + r * 0.55, Math.cos(a) * (1.55 - r * 0.12)], [1, 1.2, 0.5], [0, a, 0], 8); }
  const neck = sculpt().tube([[0, 0, 0], [0, 0.7, 0.15], [0, 1.3, 0.1]], 0.5, A, 14, 14); for (let i = 0; i < 9; i++) neck.ball(0.2, L, [Math.sin(i * 0.7) * 0.5, 0.12, 0.15 + Math.cos(i * 0.7) * 0.45], [1, 1.3, 1], [0, 0, 0], 8);
  const h = sculpt().ball(0.78, A, [0, 0, 0], [1.2, 0.95, 1], [0, 0, 0], 26).cone(0.32, 0.8, '#ffb02e', [0, -0.18, 0.95], [Math.PI / 2 + 0.12, 0, 0], [1.25, 1, 0.75], 20).ball(0.05, '#7a4b10', [0.12, -0.02, 1.0]).ball(0.05, '#7a4b10', [-0.12, -0.02, 1.0]); pouf(h, 0, 0.62, 0, 0.42, L);
  // curlers: she was getting ready to go out
  for (const [x, y, z] of [[-0.55, 0.52, 0.25], [0.55, 0.52, 0.25], [-0.75, 0.2, 0], [0.75, 0.2, 0]]) h.cyl(0.13, 0.13, 0.34, '#ff8fb8', [x, y, z], [0, 0, Math.PI / 2], 14).ring(0.13, 0.03, '#ffd1e3', [x + 0.1, y, z], [0, Math.PI / 2, 0]).ring(0.13, 0.03, '#ffd1e3', [x - 0.1, y, z], [0, Math.PI / 2, 0]);
  const head = group(h.mesh({ rough: 0.7 })), eyes = [1, -1].map((s) => { const p = sculpt().ball(0.13, '#1b2036', [0, 0, 0], [1, 1.1, 0.5]).ball(0.04, '#fff', [0.04, 0.06, 0.06]).mesh({ rough: 0.2 }), e = group(sculpt().ball(0.29, '#fffdf2', [0, 0, 0], [1, 1.1, 0.6]).mesh({ rough: 0.2 }), p), lid = sculpt().half(0.31, B, [0, 0, 0], [1, 1.1, 0.66]).mesh(); p.position.z = 0.15; e.add(lid); e.position.set(s * 0.36, 0.2, 0.62); e.pu = p; e.lid = lid; head.add(e); return e; });
  const nk = group(neck.mesh({ rough: 0.7 }), head); head.position.set(0, 1.6, 0.15); nk.position.set(0, 2.1, 0.35);
  const wing = (s) => { const w = sculpt(); for (let i = 0; i < 5; i++) w.pill(0.2, 0.9 - i * 0.1, i % 2 ? L : B, [s * (0.3 + i * 0.05), -0.15 - i * 0.17, 0.05 * i], [0, 0, s * (1.2 - i * 0.16)]); const m = group(w.mesh({ rough: 0.7 })); m.position.set(s * 2.1, 1.5, 0.7); return m; }, wings = [wing(1), wing(-1)];
  return { root: group(b.mesh({ rough: 0.75 }), nk, ...wings), neck: nk, head, eyes, wings };
}
export function scene(ctx, players) {
  const W = ctx.world, n = players.length; W.shot({ pos: [0, 3.0, 13], look: [0, 2.05, 0], fov: 30 }, 0); const fx = droplets(W, 260, 16);
  const at = spots(W, n, 872, 0.6), k = Math.min(1.14, n > 1 ? Math.abs(at[1].x - at[0].x) * 1.04 : 1.14), idx = new Map(players.map((p, i) => [p, i])); at.forEach((v) => (v.y = 0));
  // nest: a ring of thick twigs, eggs and flowers
  const s = sculpt(); for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, r = 2.75 + Math.random() * 0.4, y = Math.random() * 0.95; s.cyl(0.06, 0.09, 1.2 + Math.random() * 0.6, ['#a8703c', '#8a5a2b', '#c99350'][i % 3], [Math.cos(a) * r, y, Math.sin(a) * r * 0.62], [(Math.random() - 0.5) * 0.5, -a + (Math.random() - 0.5) * 0.7, Math.PI / 2 + (Math.random() - 0.5) * 0.6]); }
  for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.41; s.ball(0.13, ['#ff9fc4', '#ffd23e', '#ffffff'][i % 3], [Math.cos(a) * 3.1, 0.85, Math.sin(a) * 1.95], [1, 0.7, 1]); } for (const [x, c] of [[-1.7, '#fff6e2'], [1.75, '#e8fbff'], [2.35, '#ffe9f2']]) s.ball(0.42, c, [x, 1.1, 1.2], [0.85, 1.1, 0.85], [0, 0, x * 0.1]);
  const nest = s.mesh({ rough: 0.85 }), mum = mother(); nest.position.set(0, 0, -2.6); mum.root.position.set(0, 0.35, -3.0); W.add(nest); W.add(mum.root); const babies = [], goo = new Map(), Q = v3(0, 0, 0), mood = { v: 'calm', t: 0 };
  players.forEach((p, i) => { const a = W.actor(p); if (!a) return; a.root.scale.setScalar(k); a.put(at[i], 0); a.play('idle').face('happy'); });
  const chest = (p) => { const i = idx.get(p); return v3(at[i].x, 0.7 * k, 0.6 + 0.42 * k); }, scaleB = Math.max(0.74, k * 0.8);
  W.tick((dt, t) => {
    mood.t = Math.max(0, mood.t - dt); const b0 = babies.find((b) => b.on), look = b0 ? b0.root.position : null, sh = mood.t > 0; const yaw = look ? Math.atan2(look.x, 4.2) : Math.sin(t * 0.7) * 0.4;
    mum.head.rotation.y += (yaw - mum.head.rotation.y) * Math.min(1, dt * 5); mum.head.rotation.x = look ? 0.2 : 0.05; mum.neck.rotation.z = -mum.head.rotation.y * 0.22 + Math.sin(t * 1.3) * 0.03; mum.neck.position.y = 2.1 + Math.sin(t * 1.9) * 0.04 + (sh ? 0.35 : 0); const worry = b0 ? b0.stage : 0;
    mum.eyes.forEach((e) => { e.pu.position.x = Math.max(-0.1, Math.min(0.1, yaw * 0.12)); e.pu.position.y = look ? -0.07 : 0; e.pu.scale.setScalar(sh ? 0.45 : 1); e.lid.rotation.x = -(sh || worry > 1 ? 1.5 : 0.55 + worry * 0.4); e.scale.setScalar(sh ? 1.3 : 1); }); mum.wings.forEach((w, i) => { const d = i ? -1 : 1; w.rotation.z = d * (sh ? 1.5 + Math.sin(t * 30) * 0.2 : Math.sin(t * 1.9) * 0.05 + (worry > 1 ? 0.35 + Math.sin(t * 16) * 0.08 : 0)); });
    for (const b of babies) {
      if (!b.on) continue; b.t += dt; const q = b.stage, f = b.fly;
      if (f) { f.t += dt * 1000; const u = Math.min(1, f.t / f.ms); b.root.position.lerpVectors(f.a, f.b, u); b.root.position.y += Math.sin(u * Math.PI) * f.arc; b.g.rotation.z = -Math.sign(f.b.x - f.a.x || 1) * u * Math.PI * 2 * f.spin; if (Math.random() < dt * 30) fx.one(b.root.position.clone(), v3(0, 0.2, 0), q > 1 ? '#b6ea4c' : '#fff6e2', 0.07, { g: 0.5, life: 0.6 }); if (u >= 1) { b.fly = null; b.g.rotation.z = 0; if (f.away) { b.on = false; b.root.visible = false; } } }
      else if (b.at) { Q.copy(chest(b.at)); const a = W.actor(b.at); if (q > 1) { Q.y += 1.28 * k; Q.z -= 0.3; } b.root.position.lerp(Q, Math.min(1, dt * 14)); if (a) b.root.position.x = Q.x + Math.sin(t * 3 + b.id) * 0.03; }
      const sq = q > 1 ? Math.sin(b.t * 34) * 0.05 : q ? Math.sin(b.t * 9) * 0.035 : Math.sin(b.t * 4) * 0.025, fat = 1 + (q > 1 ? 0.24 : q ? 0.08 : 0); b.g.scale.set(fat + sq, fat - sq, fat + sq); if (!f) b.g.rotation.z = q > 1 ? Math.sin(b.t * 40) * 0.09 : Math.sin(b.t * 2.4) * 0.12; b.tint += ((q > 1 ? 1 : q ? 0.35 : 0) - b.tint) * Math.min(1, dt * 4); b.body.material.color.setRGB(1 - 0.38 * b.tint, 1, 1 - 0.5 * b.tint);
      if (q && Math.random() < dt * (q > 1 ? 16 : 4)) fx.one(b.root.position.clone().add(v3((Math.random() - 0.5) * 0.5, 0.35, 0.1)), v3((Math.random() - 0.5) * 0.4, 0.9, 0), GOO[0], 0.045 + q * 0.015, { g: -0.6, life: 0.8 });
    }
    for (const [p, g] of goo) { g.t += dt; const a = W.actor(p); g.m.scale.setScalar(Math.min(1, g.t * 9) * (g.t > 3 ? Math.max(0, 1 - (g.t - 3) * 3) : 1)); if (g.t > 3.4) { if (a) a.hold(null, 'head'); goo.delete(p); } }
  });
  const splat = () => { const q = sculpt().half(0.42, GOO[0], [0, 0.18, 0], [1.05, 0.85, 1.05]); for (let i = 0; i < 9; i++) { const a = i * 0.698; q.pill(0.075, 0.12 + (i % 3) * 0.1, GOO[i % 3], [Math.cos(a) * 0.4, 0.12 - (i % 3) * 0.05, Math.sin(a) * 0.4]); } const g = q.mesh({ rough: 0.15 }); g.position.y = 0.34; return group(g); };
  const pose = (p, stage) => { const a = W.actor(p); if (a) a.play(stage > 1 ? 'carry' : 'hold', { speed: stage > 1 ? 1.9 : 1 }).face(['happy', 'think', 'shock'][stage]); };
  const nestAt = () => v3(0, 2.0, -1.2);
  return {
    /** a new baby is lobbed out of the nest to p */
    hatch(p, id) { const b = makeBaby(id); Object.assign(b, { id, on: true, stage: 0, tint: 0, t: 0, at: null, fly: { a: nestAt(), b: chest(p), t: 0, ms: 700, arc: 1.4, spin: 1 } }); b.root.position.copy(nestAt()); b.root.scale.setScalar(scaleB); babies.push(b); W.add(b.root); return b; },
    land(b, p) { b.at = p; pose(p, b.stage); const a = W.actor(p); if (a) { a.root.rotation.y = 0; a.react('catch'); } },
    stage(b, n) { b.stage = n; b.face(n); if (b.at && !b.fly) pose(b.at, n); },
    toss(b, from, to, ms, arc) { b.at = null; b.fly = { a: b.root.position.clone(), b: chest(to), t: 0, ms, arc: arc || 1.7, spin: 1 }; const a = W.actor(from); if (a) { a.play('idle').face('smug'); a.react('throw', { side: idx.get(to) > idx.get(from) ? 1 : -1 }); } const c = W.actor(to); if (c) c.face('shock').lookAt(b.root.position); },
    free(p) { const a = W.actor(p); if (a) a.play('idle').face('happy').lookAt(null); },
    /** "nothing to do with me": turn round and whistle */
    dodge(p, on) { const a = W.actor(p); if (!a) return; const i = idx.get(p); if (on) { a.quiet = true; a.go(at[i], 130, { ry: Math.PI }); a.play('dance', { speed: 0.6 }); } else { a.quiet = false; a.go(at[i], 160, { ry: 0 }); a.play('idle').face('happy'); } },
    bounce(p) { const i = idx.get(p); fx.burst(v3(at[i].x, 1.2, 1), ['#ffffff', '#ffd23e'], 10, { up: 2.5, floor: 0 }); },
    blow(b, p) {
      const c = b.root.position.clone(); fx.burst(c, GOO, 70, { up: 6.5, wide: 4.2, size: 0.17, floor: 0.04, life: 2, stick: true }); W.bump(0.4); mood.t = 1.6; b.stage = 0; b.face(3); b.at = null; b.fly = { a: c, b: nestAt(), t: 0, ms: 1000, arc: 1.8, spin: 2, away: true };
      const a = W.actor(p); if (a) { const m = splat(); if (goo.get(p)) a.hold(null, 'head'); a.hold(m, 'head'); goo.set(p, { m, t: 0 }); a.play('shiver').face('shock'); } for (const q of players) { const o = W.actor(q); if (q !== p && o && !babies.some((x) => x.at === q)) o.react('laugh'); }
    },
    home(b) { b.at = null; b.stage = 0; b.face(3); b.fly = { a: b.root.position.clone(), b: nestAt(), t: 0, ms: 700, arc: 1.5, spin: 1, away: true }; },
    done() { for (const p of players) { const a = W.actor(p); if (a) { a.quiet = false; a.root.rotation.y = 0; a.lookAt(null); a.hold(null, 'head'); } } },
  };
}
