// A yak as long as the hot spring, asleep with cucumber on its eyes. It rolls over, then it nods off sitting up. Every player owns the strip of hair behind them.
import { T, V, mix, cl, ease, spring, solid, group, ball, cone, cyl, caps, ring, eye, Bits, sparks, Crew, K, paint } from './_b.js';

const FACE = '#f0c190', DARK = '#6b3718', FUR = '#a9602a', PI = Math.PI, C = (h) => new T.Color(h);
const LEN = 5.4, girth = (x) => 1.72 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x) / LEN, 3)));
/** one sculpted lock of hair: a flat, curling, pointed ribbon with volume. Root at 0, tip at -y, facing +z */
function lockGeo(sides, rows) {
  const P = [], N = [], K2 = [], I = []; for (let r = 0; r <= rows; r++) { const t = r / rows, w = 0.125 * Math.pow(Math.sin(PI * (0.3 + 0.7 * t)), 0.6) + (r === rows ? 0 : 0.012), th = w * 0.7, y = -1.12 * t, z = 0.09 * Math.sin(t * PI) + 0.13 * t * t * t, x = 0.075 * Math.sin(t * 4.6); for (let s = 0; s < sides; s++) { const a = (s / sides) * 2 * PI; P.push(x + Math.cos(a) * w, y, z + Math.sin(a) * th); N.push(Math.cos(a) * 0.45, 0.1, 0.35 + Math.sin(a) * 0.65); const k = (0.5 + 0.62 * t) * (0.86 + 0.18 * Math.sin(a)); K2.push(k, k * (0.97 + 0.05 * t), k * (0.94 + 0.08 * t)); } }
  for (let r = 0; r < rows; r++) for (let s = 0; s < sides; s++) { const a = r * sides + s, b = r * sides + ((s + 1) % sides), c = a + sides, d = b + sides; I.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K2, 3)); g.setIndex(I); return g;
}
const ease01 = (e) => e * e * (3 - 2 * e);
export function scene(ctx, ps) {
  const w = ctx.world, n = ps.length, low = w.low, crew = new Crew(ctx, ps, 0.5), puff = sparks(w, low ? 120 : 260), parts = (w.set && w.set.parts) || {}; if (w.set && w.set.dress) w.set.dress('spring');
  const PLAY = { pos: [0, 2.05, 9.3], look: [0, 1.72, 0], fov: 29 }, WIDE = { pos: [-1.6, 2.9, 12.2], look: [0, 1.7, -0.6], fov: 31 }; crew.play(PLAY); w.shot(WIDE, 0);
  for (const k of ['litter', 'life']) if (parts[k]) parts[k].visible = false;
  const pool = K.water({ w: 22, d: 12, c: 0x5fe3dc, deep: 0x17a0ad, wave: 0.05, flow: [0.1, 0.1], foam: 0.45 }); pool.position.set(0, 0.2, 0.2); w.add(pool);
  const R = K.rng(5), steam = K.bubbles(w, [0, 0.3, 1.3], { rate: 6, w: 9, d: 2, h: 2.2 });

  // ---- the yak: a long barrel that can roll. Angle th runs round the barrel: 0 faces the audience, 90° is up. The spine is on top, the tummy underneath.
  const yak = group(null, 0, 0, 0), body = group(yak, 0, 0.82, -1.75);
  { const g = new T.CylinderGeometry(1, 1, 1, low ? 20 : 34, low ? 14 : 26, false), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getY(i) * 2 * LEN * 0.995, a = Math.atan2(p.getX(i), p.getZ(i)), r = girth(x) * (Math.hypot(p.getX(i), p.getZ(i)) > 0.5 ? 1 : 0); p.setXYZ(i, x, Math.sin(a) * r, Math.cos(a) * r); const bel = Math.cos(a + 1.4) > 0.72; const q = C(bel ? '#b98a5c' : '#5a2f16'); c.push(q.r, q.g, q.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); const m = new T.Mesh(g, paint(0.8, { matte: true, paint: 0.5, double: true })); m.castShadow = m.receiveShadow = true; body.add(m); }
  const locks = [], own = ps.map((p) => crew.x(p, -0.2)), wide = Math.min(0.95, n > 1 ? Math.abs(own[1] - own[0]) * 0.52 : 0.95), D2 = PI / 180, qa = new T.Quaternion(), qb = new T.Quaternion(), M = new T.Matrix4(), E = new T.Euler();
  const MUD = ['#5b4630', '#4c3a28', '#6a5137', '#584a31'], GOLD = ['#f0a040', '#d97f28', '#ffb95a', '#e68e34'], TUM = ['#ffe6c4', '#ffd6b8', '#fff2dc', '#ffdcc4'], PLAIN = ['#8f5427', '#7b451f', '#a2632f', '#8a4d22'];
  const row = (deg, tum, i0) => { const cnt = low ? 20 : 44; for (let i = 0; i < cnt; i++) { const x = mix(-LEN * 0.96, LEN * 0.96, (i + (i0 % 2) * 0.5) / (cnt - 0.5)) + (R() - 0.5) * 0.1, th = (deg + (R() - 0.5) * 7) * D2, r = girth(x) * 0.985; if (r < 0.5) continue; const nrm = V(0, Math.sin(th), Math.cos(th)), dir = V((R() - 0.5) * 0.6, -Math.cos(th), Math.sin(th)); const y = dir.clone().negate().addScaledVector(nrm, -0.24).normalize(), xx = V(0, 0, 0).crossVectors(y, nrm).normalize(), zz = V(0, 0, 0).crossVectors(xx, y).normalize(); let o = -1; own.forEach((q, k) => { if (Math.abs(x - q) < wide && (o < 0 || Math.abs(x - q) < Math.abs(x - own[o]))) o = k; }); const high = tum ? Math.abs(deg + 80) / 45 : Math.abs(deg - 32) / 85; locks.push({ p: V(x, Math.sin(th) * r, Math.cos(th) * r), q: new T.Quaternion().setFromRotationMatrix(M.makeBasis(xx, y, zz)), s: (tum ? 0.72 : 0.98) * (0.9 + R() * 0.3) * (low ? 1.6 : 1), a: R() * 6, o, tum, rank: cl(0.06 + 0.5 * high + 0.42 * Math.abs(x - (o < 0 ? x : own[o])) / wide + (R() - 0.5) * 0.16, 0.02, 0.95), k: o < 0 ? 1 : 0, dirt: C(MUD[i % 4]), fine: C(o < 0 ? (tum ? '#d8ab7c' : PLAIN[(i * 7 + i0) % 4]) : (tum ? TUM : GOLD)[(i * 5 + i0) % 4]) }); } };
  { let i = 0; for (let d = -36; d <= 104; d += low ? 28 : 17) row(d, false, i++); for (let d = -116; d < -40; d += low ? 25 : 16) row(d, true, i++); }
  const hair = new T.InstancedMesh(lockGeo(low ? 3 : 6, low ? 3 : 5), paint(0.55, { rim: 0.55, paint: 0.15 }), locks.length); hair.receiveShadow = true; hair.frustumCulled = false; const col = C('#fff'); locks.forEach((l, i) => hair.setColorAt(i, col.copy(l.o < 0 ? l.fine : l.dirt))); body.add(hair);
  solid(body, [[ball(0.16, 14, 10), '#e79a84', { p: [0, Math.sin(-1.36) * 1.72, Math.cos(-1.36) * 1.72], s: [1.3, 1, 1] }]]);
  // hooves, folded away until it rolls over
  const legs = [-2.18, -0.73, 0.73, 2.18].map((x, i) => { const g = group(yak, x, 0.9, -1.2); solid(g, [[caps(0.3, 0.75, 16), '#b06a30', { p: [0, 0.55, 0], s: [1, 1, 0.95] }], [ball(0.38, 16, 10), '#c98242', { p: [0, 0.98, 0], s: [1.05, 0.55, 1.05] }], [cyl(0.31, 0.37, 0.3, 18), '#3a2a2c', { p: [0, 1.25, 0] }], [ball(0.31, 16, 8), '#54403f', { p: [0, 1.4, 0], s: [1, 0.3, 1] }], [K.box(0.05, 0.34, 0.4, { c: 0x1c1416 }), '#1c1416', { p: [0, 1.27, 0.2] }], ...[0, 1, 2, 3, 4, 5].map((k) => [cone(0.12, 0.42, 6), k % 2 ? '#d98f4a' : '#a9602a', { p: [Math.cos(k * 1.05) * 0.33, 0.86, Math.sin(k * 1.05) * 0.33], r: [PI, 0, 0] }])]); g.visible = false; return { g, x, i, up: 0 }; });

  // ---- head
  const head = group(yak, 0, 2.5, 0), tuft = lockGeo(low ? 5 : 7, 6).scale(1.5, 0.9, 1.4);
  const locky = (list) => { const m = new T.InstancedMesh(tuft, paint(0.5, { rim: 0.55, paint: 0.1 }), list.length), d = new T.Object3D(); list.forEach((l, i) => { d.position.set(...l.p); d.rotation.set(...l.r); d.scale.set(...(typeof l.s === 'number' ? [l.s, l.s, l.s] : l.s)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, col.set(l.c)); }); m.castShadow = !low; head.add(m); return m; };
  solid(head, [[ball(1, 34, 24), FUR, { s: [0.98, 0.9, 0.76] }], [ball(1, 34, 22), FACE, { p: [0, -0.4, 0.5], s: [0.8, 0.5, 0.5] }], [ball(1, 24, 16), '#f6cda0', { p: [0, -0.12, 0.72], s: [0.46, 0.22, 0.3] }],
    ...[-1, 1].flatMap((s) => [[ball(0.15, 16, 12), '#5e2824', { p: [s * 0.3, -0.22, 0.94], s: [0.95, 0.72, 0.5], r: [0, s * 0.35, s * 0.5] }], [ball(0.17, 16, 12), '#dba271', { p: [s * 0.3, -0.13, 0.9], s: [1.15, 0.55, 0.7], r: [0, s * 0.3, s * 0.4] }], [ball(0.15, 14, 10), '#ff9c94', { p: [s * 0.62, -0.24, 0.62], s: [1.2, 0.85, 0.5], r: [0, s * 0.6, 0] }], [ball(0.42, 20, 14), '#7d431d', { p: [s * 0.4, 0.21, 0.42], s: [1, 1, 0.6] }]])]);
  head.add(K.mesh([-1, 1].flatMap((s) => [K.tube([[s * 0.72, 0.42, -0.05], [s * 1.2, 0.44, -0.02], [s * 1.6, 0.74, 0.08], [s * 1.66, 1.16, 0.18], [s * 1.46, 1.44, 0.24]], [0.27, 0.25, 0.19, 0.12, 0.03], { c: 0xfff3d6, c2: 0xd9b27c, rows: low ? 10 : 22, seg: 14 }), ...[0, 1, 2].map((k) => K.torus(0.262 - k * 0.012, 0.03, { c: 0xd8b07a, at: [s * (0.86 + k * 0.14), 0.425 + k * 0.012, -0.045 + k * 0.01], rot: [0, PI / 2, 0], seg: 18, seg2: 6 }))]), { glossy: true }));
  locky([[-0.62, 0.62, 0.28, 0.5], [-0.42, 0.72, 0.44, 0.24], [-0.18, 0.76, 0.52, 0.1], [0.08, 0.77, 0.52, -0.08], [0.32, 0.74, 0.47, -0.2], [0.56, 0.65, 0.32, -0.5]].map(([x, y, z, r], i) => ({ p: [x, y, z], r: [-0.55, 0, -r * 1.4], s: 0.62 + 0.12 * (i % 2), c: GOLD[i % 4] })).concat([-1, 1].flatMap((s) => [0, 1, 2, 3].map((k) => ({ p: [s * (0.84 - k * 0.05), 0.05 - k * 0.17, 0.22 - k * 0.06], r: [-0.2, s * 0.5, s * (0.34 - k * 0.08)], s: 0.85, c: PLAIN[k] })))));
  const ears = [-1, 1].map((s) => { const e = group(head, s * 0.92, 0.14, 0.12); solid(e, [[ball(1, 18, 12), '#8a4a20', { p: [s * 0.36, -0.1, 0], s: [0.43, 0.18, 0.12], r: [0, 0, -s * 0.35] }], [ball(1, 16, 10), '#ff9fae', { p: [s * 0.37, -0.1, 0.075], s: [0.32, 0.11, 0.07], r: [0, 0, -s * 0.35] }]]); return e; });
  const jaw = group(head, 0, -0.62, 0.42); solid(jaw, [[ball(1, 26, 16), '#e2ac7a', { p: [0, -0.02, 0.22], s: [0.52, 0.19, 0.38] }], [ball(1, 18, 10), '#8c2f3a', { p: [0, 0.07, 0.24], s: [0.42, 0.09, 0.3] }], [ball(1, 16, 10), '#ff7f8e', { p: [0.05, 0.1, 0.34], s: [0.24, 0.07, 0.24] }], ...[-0.13, 0.13].map((x) => [K.box(0.21, 0.2, 0.08, { c: 0xffffff, round: 0.03 }), '#fffdf2', { p: [x, 0.17, 0.52], r: [0.1, 0, x * 0.4] }])], { rough: 0.35 });
  const beard = new T.InstancedMesh(tuft, paint(0.5, { rim: 0.5 }), 5); { const d = new T.Object3D(); for (let i = 0; i < 5; i++) { d.position.set((i - 2) * 0.13, -0.1, 0.24 - Math.abs(i - 2) * 0.05); d.rotation.set(0.1, 0, (i - 2) * -0.12); d.scale.setScalar(0.62 - Math.abs(i - 2) * 0.09); d.updateMatrix(); beard.setMatrixAt(i, d.matrix); beard.setColorAt(i, col.set(PLAIN[i % 4])); } jaw.add(beard); }
  const eyes = [-1, 1].map((s) => eye(head, 0.33, '#b06a30', s * 0.4, 0.22, 0.58)), cukes = [-1, 1].map((s) => { const q = group(head, s * 0.4, 0.24, 0.95); solid(q, [[cyl(0.31, 0.31, 0.09, 28), '#2f8f2e', { r: [1.57, 0, 0] }], [cyl(0.27, 0.27, 0.1, 28), '#c9f28a', { r: [1.57, 0, 0] }], [cyl(0.15, 0.15, 0.105, 20), '#e4fbb4', { r: [1.57, 0, 0] }], ...[0, 1, 2, 3, 4, 5].map((i) => [ball(0.035, 8, 6), '#fbffe6', { p: [Math.cos(i * 1.05) * 0.15, Math.sin(i * 1.05) * 0.15, 0.05], s: [1, 1.5, 0.6], r: [0, 0, i * 1.05 - 1.57] }])], { rough: 0.3 }); return { g: q, home: q.position.clone(), off: 0, s }; });
  const brows = [-1, 1].map((s) => { const b = group(head, s * 0.42, 0.66, 0.78); solid(b, [[caps(0.1, 0.46, 14), DARK, { r: [0, 0, 1.57] }], [ball(0.1, 10, 8), DARK, { p: [s * -0.2, 0.05, 0.02] }]]); return b; });
  const turban = group(head, 0, 0.8, -0.02); solid(turban, [[ball(1, 28, 16), '#ffffff', { p: [0, 0.1, 0], s: [0.7, 0.4, 0.52] }], [ring(0.52, 0.17, 34, 6.283, 12), '#ff6fae', { p: [0, 0, 0], r: [1.57, 0, 0], s: [1.2, 0.95, 1] }], [ring(0.36, 0.13, 30, 6.283, 10), '#ff9fcb', { p: [0.03, 0.26, 0.02], r: [1.45, 0.12, 0], s: [1.2, 0.95, 1] }], [ball(0.24, 18, 12), '#ffd0e6', { p: [0.1, 0.46, 0.06], s: [1.2, 0.85, 1] }]], { mat: paint(0.8, { matte: true, paint: 0.3, rim: 0.5 }) });
  // neck, only seen when it sits up
  const neck = solid(yak, [[cyl(0.62, 1.05, 1.7, 22), FUR, { p: [0, 0, 0] }]]); neck.visible = false;
  // the tail comes over the top to slap people
  const tail = group(yak, 0, 1.6, -1.3); solid(tail, [[caps(0.13, 1.5, 12), DARK, { p: [0, 0.9, 0] }]]); { const m = new T.InstancedMesh(tuft, paint(0.5, { rim: 0.5 }), 9), d = new T.Object3D(); for (let i = 0; i < 9; i++) { d.position.set(Math.cos(i * 0.7) * 0.09, 1.65, Math.sin(i * 0.7) * 0.09); d.rotation.set(PI + Math.sin(i * 0.7) * 0.3, 0, Math.cos(i * 0.7) * 0.3); d.scale.setScalar(1.05); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, col.set(GOLD[i % 4])); } tail.add(m); } tail.visible = false; let slap = 9, slapX = 0;
  w.add(yak);

  // ---- people, brushes, foam and mud
  const foamD = [[0, 0, 0, 0.2], [0.17, -0.03, 0.03, 0.13], [-0.15, -0.04, 0.05, 0.12], [0.03, 0.05, 0.14, 0.1]], bits = new Bits(w, { foam: { drops: foamD, look: { matte: true, glow: 0.22 } } }, 150);
  const brush = () => K.mesh([K.box(0.36, 0.11, 0.2, { c: 0xffc53d, round: 0.045, at: [0, -0.1, 0.05] }), K.box(0.32, 0.1, 0.16, { c: 0xffffff, at: [0, -0.19, 0.05], round: 0.02 })], { glossy: true });
  const st = new Map(ps.map((p, i) => [p, { p, i, hat: [], spot: [], pose: '', fly: null, clean: 0, want: 0, duck: 0 }])), home = (s) => V(crew.x(s.p, 0.5), -0.06, 0.5);
  crew.each((a, p) => { const s = st.get(p); a.pressClip = 'scrub'; a.quiet = true; a.hold(brush(), 'R'); a.put(home(s), 0); a.play('idle').face('happy'); });
  let t = 0, wake = 0, mode = 'intro', mt = 0, open = 0, breath = 0, look = [0, 0], shudder = 0, stage = 0, roll = 0, wave = 9; const J = { y: 2.5, z: 0, rz: 0, ry: 0, rx: 0, r: 0, hy: 0 };
  const paintLock = (l, i) => { hair.setColorAt(i, col.copy(l.dirt).lerp(l.fine, l.k)); };
  w.tick((dt) => {
    t += dt; mt += dt; wave += dt; const lit = mode === 'glare', awake = mode === 'stir' || lit, sit = stage === 3, over = stage === 2; breath += dt * (awake ? 0.8 : 1.7 + wake * 3.2); shudder *= Math.exp(-4 * dt); const b = Math.sin(breath);
    open = ease(open, lit || mode === 'end' ? 1 : mode === 'stir' ? (mt > 0.25 ? 0.32 : 0.05) : 0, 14, dt);
    // barrel
    roll = ease(roll, sit ? -1.62 : over ? -1.85 : 0, 3.6, dt); body.rotation.x = roll + shudder * 0.05 * Math.sin(t * 42); body.scale.set(1 + b * 0.006, 1 + b * 0.02, 1 + b * 0.022); body.position.y = 0.82 + b * 0.02 + (wave < 1.4 ? 0.35 * Math.sin(Math.min(1, wave / 1.4) * PI) : 0);
    legs.forEach((l) => { l.up = ease(l.up, stage >= 2 ? 1 : 0, 4, dt); l.g.visible = l.up > 0.05; const back = l.i % 3 !== 0; l.g.position.set(l.x, sit ? 0.12 * l.up : mix(-0.6, back ? 2.15 : 1.95, l.up), sit ? -0.12 : -0.8); l.g.rotation.set(sit ? 0.12 : 0.1, 0, -l.x * 0.05 + (over ? 0.16 * Math.sin(t * (awake ? 14 : 1.7) + l.i * 1.7) : 0.06 * Math.sin(t * 2 + l.i))); l.g.scale.setScalar(sit ? 0.72 : 0.86); });
    // head
    spring(J, 'hy', lit ? 0.16 : mode === 'stir' ? 0.08 : 0, 180, 13, dt); spring(J, 'y', sit ? 2.42 : over ? 2.46 : 2.3, 60, 9, dt); spring(J, 'z', sit ? 0.0 : over ? -0.35 : 0, 60, 11, dt); J.rz = ease(J.rz, over ? PI : 0, 4, dt);
    spring(J, 'ry', lit ? 0.32 * Math.sin(mt * 2.6) : sit && !awake ? 0.12 * Math.sin(breath * 0.33) : 0, 60, 10, dt); spring(J, 'rx', mode === 'end' ? -0.1 : sit && !awake ? 0.34 : lit ? -0.02 : over ? -0.1 : 0.14, 90, 12, dt); spring(J, 'r', awake ? (mode === 'stir' ? 0.1 : 0) : 0.05 * Math.sin(breath * 0.5), 120, 10, dt);
    head.position.set(0, J.y + J.hy + b * 0.045, J.z + J.hy * 0.8 + 0.1); head.rotation.set(J.rx + (sit ? 0 : b * 0.02), J.ry, J.rz + J.r + 0.05 * shudder * Math.sin(t * 60)); head.scale.setScalar(0.79 + J.hy * 0.4); neck.visible = sit; neck.position.set(0, J.y - 0.95, J.z - 0.75); neck.rotation.set(0.3, 0, 0);
    jaw.rotation.x = lit ? 0.04 : mode === 'stir' ? 0 : mode === 'end' ? 0.35 : 0.1 + 0.18 * Math.max(0, b); const sharp = lit; eyes.forEach((e) => e.open(open).size(sharp ? 0.55 : 1).look(look[0] + (lit ? Math.sin(mt * 3.4) * 0.8 : 0), look[1])); brows.forEach((q, i) => { q.rotation.z = ease(q.rotation.z, sharp ? (i ? 0.5 : -0.5) : (i ? -0.14 : 0.14), 14, dt); q.position.y = ease(q.position.y, sharp ? 0.58 : 0.74, 12, dt); });
    ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * (awake ? 0.5 + (mode === 'stir' ? 0.3 * Math.abs(Math.sin(mt * 16)) : 0) : -0.12 + (wake > 0.55 ? 0.35 * wake * Math.max(0, Math.sin(t * (5 + wake * 9) + i)) : 0)); });
    cukes.forEach((c, i) => { const gone = lit || mode === 'end' || (mode === 'stir' && i === 1 && mt > 0.2); if (gone) { c.off += dt; c.g.position.set(c.home.x + c.s * c.off * 1.6, c.home.y + (over ? -1 : 1) * (2.2 * c.off - 7 * c.off * c.off), c.home.z + c.off * 1.4); c.g.rotation.z += dt * 7; c.g.visible = c.off < 0.9; } else { if (c.off > 0) { c.off = 0; c.g.visible = true; c.g.position.copy(c.home).add(V(0, 0.9, 0.2)); c.g.rotation.z = 0; } c.g.position.lerp(c.home, 1 - Math.exp(-10 * dt)); if (wake > 0.7) c.g.position.x = c.home.x + 0.012 * Math.sin(t * 40); } });
    // hair
    const pulse = 0.045 + shudder * 0.5; let dirty = false; locks.forEach((l, i) => { if (l.o >= 0) { const s = st.get(ps[l.o]), to = s.clean >= l.rank ? 1 : 0; if (l.k !== to) { l.k = Math.abs(to - l.k) < 0.02 ? to : ease(l.k, to, 7, dt); paintLock(l, i); dirty = true; if (to && l.k > 0.3 && !l.pop) l.pop = 1; if (!to) l.pop = 0; } } if (l.pop > 0.001) l.pop = Math.max(0.0001, l.pop - dt * 2.2); const puffy = 1 + 0.16 * l.k + (l.pop > 0.001 ? 0.35 * Math.sin(l.pop * PI) : 0); qa.copy(l.q).multiply(qb.setFromEuler(E.set(-0.05 - 0.05 * Math.sin(t * 1.6 + l.a) - 0.12 * l.k, 0, pulse * Math.sin(t * (1.4 + shudder * 30) + l.a)))); M.compose(l.p, qa, V(l.s * puffy, l.s * (1 + 0.05 * l.k), l.s * puffy)); hair.setMatrixAt(i, M); }); hair.instanceMatrix.needsUpdate = true; if (dirty) hair.instanceColor.needsUpdate = true;
    if (mode === 'doze' && b > 0.95 && Math.random() < dt * 20) { const v = head.localToWorld(V(Math.random() < 0.5 ? -0.28 : 0.28, -0.25, 1.1)); puff(v.x, v.y, v.z, { n: 1, col: '#ffffff', v: 0.4, up: 0.8, r: 0.09, g: -1, l: 1, puff: true }); }
    // tail slap
    slap += dt; tail.visible = slap < 0.75; if (tail.visible) { const k = slap; tail.position.set(slapX, 1.7, -1.15); tail.rotation.set(k < 0.16 ? mix(-1.5, -0.35, k / 0.16) : k < 0.27 ? mix(-0.35, 1.45, (k - 0.16) / 0.11) : mix(1.45, -1.6, cl((k - 0.36) / 0.36)), 0, 0); }
    for (const s of st.values()) {
      const a = crew.a(s.p); if (!a) { s.hat.concat(s.spot).forEach((q) => (q.hide = true)); continue; }
      const q = home(s); if (s.fly && s.fly.big) lens(s, a, q, dt); else if (s.fly) dunk(s, a, q, dt); else if (s.out) dive(s, a, q, dt); else { q.y += wave < 1.6 ? 0.5 * Math.abs(Math.sin(wave * 6 + s.i)) * (1.6 - wave) : 0; a.root.position.lerp(q, 1 - Math.exp(-10 * dt)); if (lit) a.root.position.x = q.x + 0.01 * Math.sin(t * 55 + s.i); }
      const h = crew.head(s.p, 0.62), seen = !s.fly; s.hat.forEach((f, i) => { if (f.f) return; f.hide = !seen && s.fly.hide; const lv = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : 3, first = [0, 5, 9, 12][lv], an = (i - first) / ([5, 4, 3, 2][lv] || 2) * 6.28 + lv, rad = [0.21, 0.16, 0.1, 0.04][lv]; f.x = h.x + Math.cos(an) * rad; f.z = h.z + Math.sin(an) * rad; f.y = h.y + lv * 0.17 + (i > 13 ? (i - 13) * 0.13 : 0); });
    }
  });
  const pose = (s, name, face, o) => { const a = crew.a(s.p); if (!a) return; if (s.pose !== name) { s.pose = name; a.play(name, o); } if (face) a.face(face); };
  /** slapped straight at the camera: flat against the glass, a slow slide, then out of the bottom and up again out of the water */
  function lens(s, a, q, dt) {
    const f = s.fly, c = w.camera.position; f.t += dt * 1.35; const k = f.t, glass = () => { const px = cl(crew.px(s.p), 420, 1500), v = w.point(px, f.big ? 560 : 640, c.z - (f.big ? 2.7 : 4.2)); v.y -= (f.hh || 1.25) * 1.02 + 0.12; return v; };
    if (k < 0.24) { a.root.position.copy(q); f.hh = Math.max(1, crew.head(s.p, 0).y - q.y); return; } if (!f.go) { f.go = true; pose(s, 'fall', 'shock'); f.a = q.clone(); f.b = glass(); }
    if (k < 0.6) { const e = (k - 0.24) / 0.36; a.root.position.lerpVectors(f.a, f.b, e); a.root.position.y += Math.sin(e * PI) * 0.7; a.root.rotation.y = e * 4 * PI; return; }
    if (k < 1.35) { if (!f.hit) { f.hit = true; w.bump(0.14); ctx.sfx('boing', { pitch: 0.7 }); pose(s, 'cheer', 'dizzy', { speed: 0.0001, from: 0.27 }); a.face('dizzy'); puff(f.b.x, f.b.y + 1, f.b.z, { n: 10, col: '#ffffff', v: 2, up: 1.5, r: 0.05 }); } const e = (k - 0.6) / 0.75; a.root.rotation.y = 0; a.root.position.copy(f.b); a.root.position.y -= 0.42 * e * e; const sq = Math.exp(-e * 5) * Math.cos(e * 20) * 0.18; a.root.scale.set(1.12 + sq, 0.96 - sq, 0.34); a.root.rotation.z = 0.12 * Math.sin(e * 3); return; }
    if (k < 1.65) { const e = (k - 1.35) / 0.3; a.root.position.set(f.b.x, f.b.y - 0.42 - 3 * e * e, f.b.z); f.hide = e > 0.7; return; }
    a.root.scale.setScalar(1); a.root.rotation.z = 0; f.hide = false; if (!f.up) { f.up = true; K.splash(w, V(q.x, 0.25, q.z), { size: 1.4 }); ctx.sfx('splat', { vol: 0.3, pitch: 1.3 }); pose(s, 'dizzy', 'dizzy'); } const e = cl((k - 1.65) / 0.35); a.root.position.set(q.x, q.y - 1.3 * (1 - e) + Math.sin(e * PI) * 0.35, q.z); if (k > 2.2) { if (s.out) s.fly = null; else back(s.p); }
  }
  /** too lazy: the tail pushes you under, and up you come, coughing */
  function dunk(s, a, q, dt) {
    const f = s.fly; f.t += dt; const k = f.t; a.root.position.copy(q); if (k < 0.24) return; if (!f.in) { f.in = true; K.splash(w, V(q.x, 0.25, q.z), { size: 1.5 }); pose(s, 'dizzy', 'dizzy'); }
    a.root.position.y = q.y - 1.35 * Math.sin(Math.min(1, (k - 0.24) / 0.75) * PI); if (k > 1) { if (s.out) s.fly = null; else back(s.p); }
  }
  /** out: head first in the spring for the rest of the game, legs in the air */
  function dive(s, a, q, dt) {
    const f = s.out; f.t += dt; f.kick = Math.max(0, f.kick - dt); if (!f.in) { f.in = true; s.pose = ''; pose(s, 'run', 'dizzy', { speed: 0.35 }); a.hold(null, 'R'); while (s.hat.length) bits.toss(s.hat.pop(), (Math.random() - 0.5) * 5, 3 + Math.random() * 2, 2, { life: 0.8, floor: 0.2 }); while (s.spot.length) bits.drop(s.spot.pop()); }
    const e = cl(f.t / 0.55), h = f.h || (f.h = Math.max(1.1, crew.head(s.p, 0).y - a.root.position.y)); if (e >= 1 && !f.plop) { f.plop = true; w.bump(0.12); K.splash(w, V(q.x, 0.25, q.z), { size: 2 }); ctx.sfx('splat', { pitch: 1.4 }); }
    const lift = f.kick > 0 ? 0.16 * Math.sin(f.kick / 0.45 * PI) : 0; a.root.scale.setScalar(1 + 0.3 * e); a.root.rotation.set(0, Math.sin(t * 0.9 + s.i) * 0.5, PI * ease01(e) + (e >= 1 ? 0.1 * Math.sin(t * 2.3 + s.i * 2) + lift : 0)); a.root.position.set(q.x, mix(q.y, 0.2 + h * 1.3 * 0.6, e) + Math.sin(e * PI) * 1.1 + (e >= 1 ? 0.04 * Math.sin(t * 1.9 + s.i) + lift : 0), q.z - 0.1);
    if (f.kick > 0 !== f.fast) { f.fast = f.kick > 0; a.play('run', { speed: f.fast ? 1.7 : 0.35 }); }
  }
  function back(p) { const s = st.get(p), a = crew.a(p); s.fly = null; if (a) { a.root.scale.setScalar(1); a.root.rotation.set(0, 0, 0); pose(s, 'idle', 'sad'); } }
  return {
    intro() { mode = 'doze'; w.shot(WIDE, 0); crew.wide(2100); crew.each((a) => a.play('idle').face('smug')); },
    /** roll over (2) or sit up (3) while everybody scrubs on: new hair, still muddy */
    stage(k) {
      stage = k; if (k === 3 && w.set && w.set.hour) w.set.hour(1, 2500); wave = 0; shudder = 1; w.bump(0.35); crew.wide(300);
      for (const s of st.values()) { s.clean = 0; while (s.spot.length) bits.drop(s.spot.pop()); K.splash(w, V(home(s).x, 0.3, -0.1), { size: 1.7 }); if (!s.fly && !s.out) { const a = crew.a(s.p); if (a) a.face('shock'); } }
    },
    go() { stage = 1; mode = 'doze'; mt = 0; for (const s of st.values()) if (!s.fly && !s.out) pose(s, 'idle', 'happy'); },
    wake(v) { wake = v; },
    clean(p, k) { st.get(p).clean = Math.min(1, k); },
    scrub(p, bonus) {
      const s = st.get(p), a = crew.a(p); if (!a || s.fly || s.out) return; if (s.pose !== 'scrub') pose(s, 'scrub', bonus ? 'smug' : 'happy'); idleSoon(s); s.k = (s.k || 0) + 1; crew.tip(p, 0.12, s.k % 2 ? 0.12 : -0.12, 0.09); const g = a.root.position; puff(g.x + (Math.random() - 0.5) * 0.7, 0.85, g.z + 0.35, { n: bonus ? 5 : 3, col: bonus ? ['#fff3a8', '#ffffff', '#ffd23c'] : ['#ffffff', '#e8fbff', '#ffe3f3'], v: 1.5, up: 2.1, r: 0.075, g: 6 });
      s.f = (s.f || 0) + (bonus ? 2 : 1); if (s.k % 9 === 0 && s.spot.length < 8) { const q = bits.add('foam', g.x + (Math.random() - 0.5) * 1.1, 0.3, g.z + 0.1 + Math.random() * 0.5, 0.8 + Math.random() * 0.7); q.pop = 1; q.ry = Math.random() * 6; s.spot.push(q); }
      const want = Math.min(17, Math.floor(s.f / 16)); while (s.hat.length < want) { const h = crew.head(p, 0.64), q = bits.add('foam', h.x, h.y + 0.3, h.z, 1.05); q.pop = 1; q.ry = s.hat.length; s.hat.push(q); }
    },
    stir(by) { mode = 'stir'; mt = 0; const a = by && crew.a(by); look = [a ? cl(a.root.position.x / 3, -1, 1) : 0, -0.3]; crew.each((q, p) => { const s = st.get(p); if (!s.fly && !s.out) q.face('shock'); }); shudder = 0.4; },
    glare() { mode = 'glare'; mt = 0; w.bump(0.3); shudder = 1; for (const s of [-1, 1]) { const v = head.localToWorld(V(s * 0.3, -0.25, 1.15)); puff(v.x, v.y, v.z, { n: 9, col: '#ffffff', v: 1.6, up: 0.6, r: 0.12, g: 0, l: 0.7, puff: true }); } for (const s of st.values()) if (!s.fly && !s.out) { pose(s, 'balance', 'shock', { speed: 0.35 }); const a = crew.a(s.p); if (a) a.lookAt(null); } },
    caught(p) { const s = st.get(p); if (s.out) return; s.fly = { t: 0, big: true }; slap = 0; slapX = home(s).x; shudder = 1; look = [cl(slapX / 3, -1, 1), -0.6]; const h = crew.head(p, 0.7); ctx.wait(240).then(() => { w.bump(0.25); puff(h.x, 0.9, 0.8, { n: 18, col: '#ffffff', v: 3.4, up: 3, r: 0.1 }); }, () => {}); s.f = Math.max(0, (s.f || 0) - 35); while (s.hat.length > Math.floor(s.f / 16)) bits.toss(s.hat.pop(), (Math.random() - 0.5) * 6, 3 + Math.random() * 3, 2, { life: 0.8, floor: 0.2 }); },
    /** scrubbed least: a quick shove under water */
    lazy(p) { const s = st.get(p); if (s.out || s.fly) return; s.fly = { t: 0 }; slap = 0; slapX = home(s).x; shudder = 0.6; look = [cl(slapX / 3, -1, 1), -0.6]; },
    /** out for good. The camera goes to see */
    out(list) { for (const p of list) { const s = st.get(p), a = crew.a(p); s.fly = null; s.out = { t: 0, kick: 0, fast: false }; if (a) { a.root.scale.setScalar(1); a.root.rotation.set(0, 0, 0); } } if (list.length === 1 && crew.a(list[0])) crew.close(V(crew.x(list[0], 0.5), 0, 0.5), 1350, { d: 4.6, y: 1.0, in: 200 }); },
    /** a player who is out kicks and splashes */
    heckle(p) { const s = st.get(p); if (!s || !s.out) return; s.out.kick = 0.45; const x = crew.x(p, 0.5); puff(x, 0.5, 0.6, { n: 6, col: ['#ffffff', '#a8f4ff'], v: 1.6, up: 3.4, r: 0.07, g: 7 }); },
    back,
    doze() { mode = 'doze'; mt = 0; wake = 0; for (const s of st.values()) if (!s.fly && !s.out) pose(s, 'idle', 'happy'); },
    end(win) { mode = 'end'; stage = 3; steam.rate = 0; look = [0, 0]; for (const s of st.values()) { if (s.fly) back(s.p); } crew.each((a, p) => { a.hold(null, 'R'); if (st.get(p).out) return; a.play(win.includes(p) ? 'dance' : 'sad').face(win.includes(p) ? 'happy' : 'sad'); }); if (win[0]) { crew.close(win[0], 2100, { d: 4.4, y: 1.2, in: 700 }); K.hearts(w, crew.head(win[0], 0.8), { n: 8 }); } },
    done() { steam.stop(); for (const a of w.actors.values()) a.root.scale.setScalar(1); crew.done(); },
  };
  function idleSoon(s) { const id = (s.id = (s.id || 0) + 1); ctx.wait(420).then(() => { if (s.id === id && !s.fly && !s.out && s.pose === 'scrub') pose(s, mode === 'glare' ? 'balance' : 'idle'); }, () => {}); }
}
