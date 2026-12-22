// Hold the Baby: a cliff-top nest at daybreak, one enormous mother in curlers, and freshly hatched whatnots that go off.
import { T, v3, group, droplets } from './_a.js';
import * as K from '../props.js';

const SKIN = [[0xff9f3c, 0xffe3a8], [0x4fc3ea, 0xdaf6ff], [0xff7fb0, 0xffe0ee]], GOO = ['#8fd12e', '#c0f050', '#6fae1c'];
function makeBaby(k, low) {
  const [C, B] = SKIN[k % 3], a = [K.ball(0.42, { c: K.mix(C, 0x6a1a5a, 0.18), c2: K.mix(C, 0xffffff, 0.12), scale: [1.06, 1, 0.98], seg: 22 })], R = K.rng(k + 4);
  // down: short soft blades all over, a paler bib, a silly crest
  for (let i = 0; i < (low ? 50 : 150); i++) { const y = 0.95 - (i / 150) * (low ? 5.4 : 1.8), q = i * 2.4, r = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.cos(q) * r; if (z > 0.62 && y < 0.55 && y > -0.35) continue; a.push(K.leaf(0.17 + R() * 0.07, 0.05, { c: C, c2: K.mix(C, 0xffffff, 0.4), rows: 2, lift: 0.5, bend: 0.5, at: [Math.sin(q) * r * 0.42, y * 0.4, z * 0.4], rot: [0.9 - y * 0.9, q, 0] })); }
  a.push(K.ball(0.27, { c: C, c2: B, at: [0, -0.36, 0.02], scale: [1.05, 0.8, 0.95], seg: 16 })); for (let i = 0; i < 5; i++) a.push(K.leaf(0.42 - Math.abs(i - 2) * 0.06, 0.09, { c: B, c2: 0xffffff, rows: 4, lift: 1.6, bend: 1.5, at: [0, 0.38, 0], rot: [0, (i - 2) * 0.8, 0] }));
  for (const s of [1, -1]) a.push(K.ball(0.13, { c: C, c2: B, at: [s * 0.42, -0.12, 0.06], scale: [0.5, 1.2, 0.8], rot: [0, 0, s * 0.7], seg: 9 }), K.ball(0.1, { c: 0xff8a2c, c2: 0xffb45c, at: [s * 0.17, -0.7, 0.16], scale: [0.9, 0.5, 1.4], seg: 9 }), K.ball(0.07, { c: K.mix(C, 0xff3a6a, 0.5), at: [s * 0.27, -0.08, 0.31], scale: [1.1, 0.7, 0.4], rot: [0, s * 0.7, 0], seg: 8 }));
  // a proper cloth nappy with a pin
  a.push(K.ball(0.31, { c: 0xe6eef8, c2: 0xffffff, at: [0, -0.5, 0], scale: [1.08, 0.66, 1], seg: 18 }), K.torus(0.3, 0.04, { c: 0xffffff, rot: [Math.PI / 2, 0, 0], at: [0, -0.37, 0], scale: [1.05, 1, 1], seg: 18 }), K.torus(0.05, 0.014, { c: 0xff5a7d, at: [0.02, -0.44, 0.33], seg: 10, seg2: 5 }));
  const m = K.mesh(a, { double: true }), eyes = K.eyes({ r: 0.125, gap: 0.27, lid: C, iris: 0x4a3060, brow: K.mix(C, 0x5a1a4a, 0.55) }), beak = (up) => K.mesh([K.ball(0.1, { c: up ? 0xff8a1e : 0xe06a10, c2: up ? 0xffbc50 : 0xff8a1e, scale: [1.15, 0.5, 1.2], at: [0, up ? 0.02 : -0.03, 0.05], seg: 12 }), up ? null : K.ball(0.07, { c: 0xe8405e, at: [0, 0.0, 0.05], scale: [1, 0.35, 1], seg: 8 })], { glossy: true }), top = beak(true), jaw = beak(false);
  eyes.group.position.set(0, 0.1, 0.36); top.position.set(0, -0.07, 0.4); jaw.position.set(0, -0.09, 0.39);
  const sh = [K.geo(new T.SphereGeometry(0.4, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.4), { c: 0xffe9c8, c2: 0xffffff, at: [0, 0.14, -0.03] })]; for (let i = 0; i < 10; i++) { const q = i * 0.628; sh.push(K.cone(0.1, 0.14, { c: 0xfff3dc, at: [Math.cos(q) * 0.36, 0.23, Math.sin(q) * 0.36 - 0.03], rot: [Math.PI, 0, 0], seg: 4 })); } for (const [x, y, z] of [[0.17, 0.46, 0.17], [-0.2, 0.4, 0.22], [0, 0.53, -0.1]]) sh.push(K.ball(0.05, { c: C, at: [x, y, z], scale: [1, 0.5, 1], seg: 8 })); const shell = K.mesh(sh, { double: true }); shell.rotation.set(-0.2, 0, 0.24);
  const g = group(m, eyes.group, top, jaw, shell); return { root: group(g), g, m, eyes, jaw, stageFace: ['happy', 'sad', 'shock', 'dizzy'] };
}
/** the big one, on her nest */
function mother(W) {
  const o = K.beast({ kind: 'parrot', color: 0x8f6ff0, belly: 0xe6d8ff, accent: 0xffa726, wingC: 0x6a48d0, patch: 0xb9a0ff, iris: 0x2fae7a, brow: 0x4a2a90 }), A = W.guest(o); A.root.scale.setScalar(2.1); A.root.position.set(0, -0.12, -2.5); A.play('idle');
  const c = []; for (const [x, y, z] of [[-0.24, 0.42, 0.08], [0, 0.5, 0.06], [0.24, 0.42, 0.08], [-0.34, 0.2, 0], [0.34, 0.2, 0]]) { c.push(K.cyl(0.075, 0.075, 0.2, { c: 0xff6fa5, c2: 0xffb0d0, rot: [0, 0, Math.PI / 2], at: [x, y, z], seg: 12 })); for (const s of [-0.08, 0, 0.08]) c.push(K.torus(0.077, 0.013, { c: 0xffe3ef, rot: [0, Math.PI / 2, 0], at: [x + s, y, z], seg: 12, seg2: 5 })); } A.hold(K.mesh(c, { glossy: true }), 'head'); return A;
}
export function scene(ctx, players) {
  const W = ctx.world, n = players.length, low = W.low, SC = 1.22, HOME = { pos: [0, 1.95, 8.9], look: [0, 1.46, 0], fov: 30 }, set = W.set; W.shot(HOME, 0); if (W.on && set && set.dress) set.dress('nest'); const fx = droplets(W, low ? 140 : 300), hour = (h, ms) => { if (set && set.hour) set.hour(h, ms); };
  const X = players.map((p, i) => W.point(W.slotX(i, n), 860, 0).x), at = X.map((x) => v3(x, 0, 0)), idx = new Map(players.map((p, i) => [p, i]));
  // the nest: woven sticks, ribbon, borrowed laundry, eggs still to come
  const R = K.rng(12), s = []; for (let i = 0; i < (low ? 60 : 130); i++) { const q = R() * 6.283, r = 2.75 + R() * 0.5, y = R() * 1.0, L = 1.3 + R() * 0.8, g = K.cyl(0.045, 0.08, L, { c: [0x6a4020, 0x8a5a2b, 0xb98242][i % 3], c2: [0xa8703c, 0xc99350, 0xe8bc74][i % 3], seg: 6 }); K.geo(g, { rot: [(R() - 0.5) * 0.6, 0, Math.PI / 2 + (R() - 0.5) * 0.6] }); s.push(K.geo(g, { at: [Math.cos(q) * r, y, Math.sin(q) * r * 0.62], rot: [0, -q + Math.PI / 2 + (R() - 0.5) * 0.6, 0] })); }
  for (let i = 0; i < 16; i++) { const q = 0.2 + i * 0.185; s.push(K.leaf(0.55, 0.12, { c: i % 3 ? 0xfff3e0 : 0xb99cff, c2: 0xffffff, rows: 4, lift: 0.8, bend: 1.2, at: [Math.cos(q) * 3.0, 0.95, Math.sin(q) * 1.9], rot: [0, i * 1.7, 0] })); } for (const [x, c] of [[-2.0, 0xffd9a0], [2.05, 0xc8f0ff], [2.6, 0xffd0e2]]) { s.push(K.ball(0.4, { c, c2: 0xffffff, at: [x, 1.05, 1.35], scale: [0.85, 1.12, 0.85], rot: [0, 0, x * 0.08], seg: 16 })); for (let i = 0; i < 6; i++) s.push(K.ball(0.05, { c: K.mix(c, 0x9a4a8a, 0.35), at: [x + Math.sin(i * 2) * 0.24, 0.95 + i * 0.07, 1.66], scale: [1, 1, 0.4], seg: 6 })); }
  s.push(K.tube([[-1.4, 1.0, 1.75], [-1.2, 0.6, 1.95], [-1.5, 0.3, 2.0]], [0.05, 0.09], { c: 0xe8344e, c2: 0xff8a9a, rows: 8 }), K.tube([[1.0, 1.0, 1.8], [1.2, 0.65, 1.95], [0.9, 0.35, 2.0]], [0.05, 0.09], { c: 0x17a7a0, c2: 0x8ef0e0, rows: 8 }));
  const nest = K.mesh(s, { double: true, matte: true }); nest.position.set(0, -0.05, -2.6); W.add(nest); const mum = mother(W), babies = [], goo = new Map(), Q = v3(0, 0, 0), mood = { t: 0, face: '' };
  players.forEach((p, i) => { const a = W.actor(p); if (!a) return; a.root.scale.setScalar(SC); a.put(at[i], 0); a.play('idle').face('happy'); });
  const chest = (p) => v3(X[idx.get(p)], 0.98, 0.72), nestAt = () => v3(0, 2.3, -1.3), BS = 1.02;
  const sights = [0, 1].map(() => { const ring = K.mesh([K.torus(0.62, 0.05, { c: 0xffffff, rot: [Math.PI / 2, 0, 0], seg: 28, seg2: 6 })], { glow: 0.9, shadow: false }), dots = K.many([K.ball(0.075, { c: 0xffffff, seg: 8 })], Array.from({ length: 9 }, () => ({ at: [0, -9, 0] })), { glow: 0.9, cull: false }); ring.visible = dots.visible = false; W.add(ring); W.add(dots); return { ring, dots }; });
  W.tick((dt, t) => {
    const e = (r) => Math.min(1, dt * r); mood.t = Math.max(0, mood.t - dt); const live = babies.filter((b) => b.on), b0 = live.find((b) => b.stage > 1) || live[0], worry = b0 ? b0.stage : 0, face = mood.t > 0 || worry > 1 ? 'shock' : worry ? 'sad' : 'happy';
    if (face !== mood.face) { mood.face = face; mum.play(mood.t > 0 ? 'panic' : worry > 1 ? 'shiver' : 'idle').face(face); } mum.lookAt(b0 ? b0.root.position : null); mum.root.rotation.y += ((b0 ? b0.root.position.x * 0.09 : Math.sin(t * 0.5) * 0.12) - mum.root.rotation.y) * e(3);
    for (const b of babies) {
      if (!b.on) continue; b.t += dt; b.tk = Math.max(0, b.tk - dt * 3.2); const q = b.stage, f = b.fly; b.show += (b.u - b.show) * e(7); b.eyes.update(dt, t); b.g.rotation.y += ((b.at && b.aim ? Math.max(-0.8, Math.min(0.8, (X[idx.get(b.aim)] - b.root.position.x) * 0.4)) : 0) - b.g.rotation.y) * e(12);
      if (f) { f.t += dt * 1000; const u = Math.min(1, f.t / f.ms); b.root.position.lerpVectors(f.a, f.b, u); b.root.position.y += Math.sin(u * Math.PI) * f.arc; b.g.rotation.z = -Math.sign(f.b.x - f.a.x || 1) * u * Math.PI * 2 * f.spin; if (Math.random() < dt * 40) fx.one(b.root.position.clone(), v3(0, 0.2, 0), q > 1 ? '#b6ea4c' : '#ffffff', 0.05, { g: 0.5, life: 0.5 }); if (u >= 1) { b.fly = null; b.g.rotation.z = 0; if (f.away) { b.on = false; b.root.visible = false; } } }
      else if (b.at) { Q.copy(chest(b.at)); if (q > 1) { Q.y += 1.32; Q.z -= 0.45; } b.root.position.lerp(Q, e(14)); b.root.position.x = Q.x + Math.sin(t * 3 + b.id) * 0.03; }
      const fat = 1 + b.show * 0.42, sq = (q > 1 ? Math.sin(b.t * 34) * 0.045 : Math.sin(b.t * 4) * 0.025) + Math.sin(b.tk * 12) * b.tk * 0.16; b.g.scale.set(fat + sq, fat - sq, fat + sq); if (!f) b.g.rotation.z = q > 1 ? Math.sin(b.t * 40) * 0.07 : Math.sin(b.t * 2.4) * 0.12 + Math.sin(b.tk * 18) * b.tk * 0.3; b.jaw.rotation.x = q > 1 ? 0.7 + Math.sin(t * 30) * 0.15 : b.tk > 0 ? 0.6 : 0.15 + 0.1 * Math.sin(t * 5); b.mat.color.setRGB(1 - 0.45 * b.show, 1, 1 - 0.55 * b.show);
      if (b.show > 0.35 && !b.fly && Math.random() < dt * (q > 1 ? 18 : 5)) fx.one(b.root.position.clone().add(v3((Math.random() - 0.5) * 0.7, -0.35, 0.35)), v3((Math.random() - 0.5) * 0.7, q > 1 ? 1.4 : 0.2, 0.3), GOO[0], 0.04 + q * 0.012, { g: q > 1 ? 3 : 1, life: 0.8, floor: 0 });
    }
    sights.forEach((q, i) => { const b = live.filter((x) => x.at && x.aim)[i]; q.ring.visible = q.dots.visible = !!b; if (!b) return; const to = v3(X[idx.get(b.aim)], 0.07, 0.35), a = b.root.position; q.ring.position.copy(to); q.ring.scale.setScalar(1 + 0.12 * Math.sin(t * 12)); for (let k = 0; k < 9; k++) { const u = (k + 1 + (t * 3) % 1) / 10.5; K.place(q.dots, k, { at: [a.x + (to.x - a.x) * u, a.y + (1.5 - a.y) * u + Math.sin(u * Math.PI) * 0.9, 0.9], scale: 0.7 + u * 0.7 }); } });
    for (const [p, g] of goo) { g.t += dt; const a = W.actor(p); g.m.scale.setScalar(Math.min(1, g.t * 9) * (g.t > 3.2 ? Math.max(0, 1 - (g.t - 3.2) * 3) : 1)); if (g.t > 3.6) { if (a) a.hold(null, 'head'); goo.delete(p); } }
  });
  const splat = () => { const a = [K.dome(0.45, { c: 0x6fae1c, c2: 0xc0f050, at: [0, 0.16, 0], scale: [1.1, 0.85, 1.1] })]; for (let i = 0; i < 11; i++) { const q = i * 0.571, L = 0.18 + (i % 3) * 0.13; a.push(K.tube([[Math.cos(q) * 0.42, 0.22, Math.sin(q) * 0.42], [Math.cos(q) * 0.49, 0.1 - L * 0.4, Math.sin(q) * 0.49], [Math.cos(q) * 0.47, 0.05 - L, Math.sin(q) * 0.47]], [0.09, 0.05, 0.085], { c: 0x8fd12e, c2: 0xb6ea4c, rows: 7, seg: 7 })); } const g = K.mesh(a, { glossy: true }); g.position.y = 0.3; return group(g); };
  const pose = (p, q) => { const a = W.actor(p); if (a) a.play(q > 1 ? 'carry' : 'hold', { speed: q > 1 ? 1.9 : 1 }).face(['happy', 'think', 'shock'][q]); };
  return {
    /** 1 before dawn, 2 sunrise, 3 bright morning */
    stage(q) { hour([1.7, 0.9, 0][q - 1], q === 1 ? 0 : 2200); W.shot([{ pos: [-3.4, 0.9, 9.4], look: [0, 1.9, -0.6], fov: 32 }, { pos: [0, 3.9, 9.6], look: [0, 1.9, -1], fov: 32 }, { pos: [3.4, 0.8, 9.4], look: [0, 1.9, -0.6], fov: 32 }][q - 1], 0); }, home(ms = 800) { W.shot(HOME, ms); },
    /** a new baby is lobbed out of the nest to p */
    hatch(p, id) { const b = makeBaby(id, low), mt = b.m.material.clone(); mt.onBeforeCompile = b.m.material.onBeforeCompile; mt.customProgramCacheKey = b.m.material.customProgramCacheKey; b.m.material = mt; Object.assign(b, { mat: mt, id, on: true, stage: 0, u: 0, show: 0, tk: 0, t: 0, at: null, fly: { a: nestAt(), b: chest(p), t: 0, ms: 700, arc: 1.2, spin: 1 } }); b.eyes.face('happy'); b.root.position.copy(nestAt()); b.root.scale.setScalar(BS); babies.push(b); W.add(b.root); return b; },
    land(b, p) { b.at = p; pose(p, b.stage); const a = W.actor(p); if (a) { a.root.rotation.y = 0; a.react('catch').lookAt(null); } },
    swell(b, u, stage) { b.u = Math.min(1, u); if (stage !== b.stage) { b.stage = stage; b.eyes.face(b.stageFace[stage]); if (b.at && !b.fly) pose(b.at, stage); } },
    tickle(b) { b.tk = 1; fx.burst(b.root.position.clone().add(v3(0, 0.5, 0.3)), ['#ffd23e', '#ffffff', '#ff9fc4'], 6, { up: 2.4, wide: 1.4, size: 0.045 }); },
    funny(p, b) { const a = W.actor(p); if (a) a.react('laugh'); if (b) b.tk = 0.7; },
    toss(b, from, to, ms, arc) { b.at = null; b.fly = { a: b.root.position.clone(), b: chest(to), t: 0, ms, arc: arc || 1.3, spin: 1 }; const a = W.actor(from); if (a) { a.play('idle').face('smug'); a.react('throw', { side: idx.get(to) > idx.get(from) ? 1 : -1 }); } const c = W.actor(to); if (c) c.face('shock').lookAt(b.root.position); },
    free(p) { const a = W.actor(p); if (a) a.play('idle').face('happy').lookAt(null); },
    /** the baby stares at whoever is next; dots and a ring on the ground show where it would go */
    aim(b, p) { b.aim = p || null; if (p) b.eyes.face(b.stageFace[b.stage]); },
    /** the inevitable, in close-up */
    blow(b, p) {
      const c = b.root.position.clone(), x = X[idx.get(p)]; fx.burst(c, GOO, low ? 60 : 130, { up: 6.5, wide: 4.4, size: 0.09, floor: 0.04, life: 2, stick: true }); W.bump(0.5); mood.t = 1.8; b.stage = 0; b.u = 0; b.eyes.face('happy'); b.at = null; b.fly = { a: c, b: nestAt(), t: 0, ms: 1100, arc: 1.4, spin: 2, away: true }; W.shot({ pos: [x * 0.8, 1.6, 6.6], look: [x * 0.96, 1.5, 0], fov: 27 }, 260);
      const a = W.actor(p); if (a) { const m = splat(); if (goo.get(p)) a.hold(null, 'head'); a.hold(m, 'head'); goo.set(p, { m, t: 0 }); a.play('shiver').face('shock'); } for (const q of players) { const o = W.actor(q); if (q !== p && o && !babies.some((y) => y.at === q)) o.react('laugh'); }
    },
    drip(p) { const a = W.actor(p); if (a) a.play('faint').face('dizzy'); },
    home1(b) { b.at = null; b.u = 0; b.stage = 0; b.eyes.face('sleep'); b.fly = { a: b.root.position.clone(), b: nestAt(), t: 0, ms: 700, arc: 1.3, spin: 1, away: true }; },
    done() { mum.hold(null, 'head'); for (const p of players) { const a = W.actor(p); if (a) { a.root.rotation.y = 0; a.lookAt(null); a.hold(null, 'head'); } } },
  };
}
