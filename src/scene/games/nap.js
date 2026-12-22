// Nine-Second Nap: leaf cradles swinging under a moonlit branch, watched by a gigantic owl who cannot count.
import { T, v3, mix, sculpt, group, droplets } from './_a.js';
import * as K from '../props.js';

const CO = ['#e5322d', '#12a5a0', '#ffc931', '#ff7fa8'], FE = 0x8f63a8, FD = 0x4c2f70, FL = 0xf0d8f4;
/** only his head and wings show: he is holding the branch and staring */
function owl() {
  const a = [K.ball(1, { c: FD, c2: FE, scale: [1.2, 1.0, 0.8], seg: 26 }), K.ball(1.1, { c: FD, c2: FE, at: [0, -1.3, -0.1], scale: [1.1, 1.1, 0.7], seg: 22 })], blade = (x, y, z, L, w, c, rot) => K.leaf(L, w, { c, c2: K.mix(c, 0xffffff, 0.3), lift: 0.12, bend: 0.4, rows: 3, at: [x, y, z], rot });
  // rows of feathers over the crown, long fluffy face discs round the eyes
  for (let r = 0; r < 5; r++) for (let i = 0; i < 11; i++) { const u = (i / 10 - 0.5) * 2.5, y = 0.92 - r * 0.2, w = Math.sqrt(Math.max(0, 1 - y * y)); a.push(blade(Math.sin(u) * 1.2 * w, y, Math.cos(u) * 0.8 * w, 0.34, 0.13, (r + i) % 3 ? FE : 0xb088c8, [1.35 - r * 0.1, u, 0])); }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 16; i++) { const q = (i / 16) * Math.PI * 2; a.push(K.geo(K.leaf(0.36, 0.11, { c: i % 2 ? FL : 0xd9b4e4, c2: 0xffffff, lift: 0.1, bend: 0.25, rows: 3, rot: [0, 0, 0] }), { rot: [Math.PI / 2, 0, 0] })); K.geo(a[a.length - 1], { rot: [-0.25, 0, q] }); K.geo(a[a.length - 1], { at: [s * 0.46 + Math.sin(-q) * -0.28, 0.02 + Math.cos(q) * -0.28, 0.7], rot: [0, s * 0.18, 0] }); }
    a.push(K.ball(0.4, { c: 0xd9b4e4, c2: FL, at: [s * 0.46, 0.02, 0.6], scale: [1, 1, 0.4], seg: 18 })); for (let i = 0; i < 4; i++) a.push(blade(s * (0.72 + i * 0.05), 0.72 - i * 0.05, 0.1 - i * 0.08, 0.75 - i * 0.12, 0.16, i % 2 ? FE : FD, [-1.1, s * 0.5, -s * 0.5]));
  }
  a.push(K.cone(0.15, 0.42, { c: 0xe07a12, c2: 0xffb648, at: [0, -0.22, 0.86], rot: [Math.PI * 0.88, 0, 0], seg: 12 }));
  // a striped nightcap that flops
  a.push(K.torus(0.62, 0.12, { c: 0xfffaf0, c2: 0xe8f2ff, rot: [Math.PI / 2, 0, 0], at: [0, 0.86, 0], seg: 22 })); for (let i = 0; i < 5; i++) a.push(K.cyl(0.6 - (i + 1) * 0.11, 0.6 - i * 0.11, 0.2, { c: i % 2 ? 0xfffaf0 : 0x2f9fe0, at: [i * i * 0.045, 1.0 + i * 0.17 - i * i * 0.012, 0], rot: [0, 0, -i * 0.16], seg: 18 })); a.push(K.ball(0.17, { c: 0xffc931, c2: 0xffe9a0, at: [1.0, 1.52, 0], seg: 12 }));
  const face = K.eyes({ r: 0.3, gap: 0.9, lid: 0x9a70b4, iris: 0xffa51e, brow: FD }); face.group.position.set(0, 0.04, 0.72);
  const wing = (s) => { const w = []; for (let i = 0; i < 6; i++) w.push(K.ball(0.5, { c: i % 2 ? FD : FE, c2: 0xb088c8, at: [s * (0.12 + i * 0.17), 0.05 - i * 0.05, 0.05 - i * 0.02], scale: [0.26, 0.95 - i * 0.07, 0.3], rot: [0, 0, s * (0.15 + i * 0.13)], seg: 10 })); for (let i = 0; i < 3; i++) w.push(K.ball(0.12, { c: 0xffa52e, at: [s * (i - 1) * 0.17, -0.42, 0.22], scale: [0.75, 1.3, 0.8], seg: 9 })); return K.mesh(w, { matte: true }); };
  // the watch he dangles: numbers in no particular order
  const w = [K.cyl(0.4, 0.4, 0.13, { c: 0xd9941e, c2: 0xffd75a, rot: [Math.PI / 2, 0, 0], seg: 26 }), K.cyl(0.34, 0.34, 0.15, { c: 0xfffaf0, rot: [Math.PI / 2, 0, 0], seg: 26 }), K.torus(0.1, 0.035, { c: 0xffc931, at: [0, 0.47, 0], seg: 12 }), K.tube([[0, 0.52, 0], [0.08, 0.8, -0.1], [-0.05, 1.05, -0.2]], 0.025, { c: 0xffc931, rows: 8, seg: 5 })]; for (let i = 0; i < 12; i++) { const q = i * 0.5236 + ((i * 7) % 5) * 0.06; w.push(K.ball(i % 3 ? 0.02 : 0.036, { c: 0x26314f, at: [Math.sin(q) * 0.27, Math.cos(q) * 0.27, 0.08], scale: [1, 1, 0.4], seg: 6 })); }
  const hand = (l, r, c) => { const h = K.mesh([K.tube([[0, 0, 0], [0, l, 0]], [r, r * 0.6], { c, rows: 2, seg: 6 })], { shadow: false }); h.position.z = 0.1; return h; }, big = hand(0.24, 0.022, 0x26314f), small = hand(0.16, 0.03, 0xe8344e), watch = group(K.mesh(w, { glossy: true }), big, small);
  const wings = [wing(-1), wing(1)], head = group(K.mesh(a, { matte: true, double: true }), face.group); wings[0].position.set(-1.25, -0.72, 0.75); wings[1].position.set(1.25, -0.72, 0.75);
  return { root: group(head, ...wings), head, face, wings, watch, big, small };
}
/** a folded banana-leaf hammock: deep pouch, curling rim, two vines and a knot; the player's own quilt patch in front */
function cradle(col, i) {
  const g = i % 2 ? 0x2f8a44 : 0x4aa33a, l = 0xb4e06a, a = [K.lathe([[0.01, -0.36], [0.16, -0.33], [0.38, -0.18], [0.49, 0.1], [0.51, 0.4], [0.46, 0.68], [0.43, 0.76]], { c: K.mix(g, 0x0a3a2a, 0.45), c2: g, seg: 22 })];
  for (let k = 0; k < 11; k++) { const q = k * 0.571 + 0.3; a.push(K.leaf(0.36, 0.17, { c: k % 2 ? 0x7cc248 : g, c2: l, lift: 0.7, bend: 1.7, rows: 5, rot: [0, q, 0], at: [Math.sin(q) * 0.41, 0.7, Math.cos(q) * 0.41] })); }
  for (let k = 0; k < 7; k++) { const q = (k - 3) * 0.38; a.push(K.tube([[Math.sin(q) * 0.465, 0.66, Math.cos(q) * 0.465], [Math.sin(q) * 0.515, 0.3, Math.cos(q) * 0.515], [Math.sin(q) * 0.4, -0.16, Math.cos(q) * 0.4]], 0.014, { c: l, rows: 5, seg: 4 })); }
  a.push(K.box(0.34, 0.3, 0.05, { c: col, c2: K.mix(new T.Color(col).getHex(), 0xffffff, 0.25), at: [0.03, 0.22, 0.53], rot: [-0.02, 0, 0.1], round: 0.04 })); for (let k = 0; k < 4; k++) a.push(K.ball(0.018, { c: 0xfffaf0, at: [0.03 + (k % 2 ? 0.12 : -0.12), 0.22 + (k > 1 ? 0.1 : -0.1), 0.56], seg: 6 })); a.push(K.ball(0.08, { c: 0xe8c27a, at: [0, -0.37, 0], seg: 9 }));
  const v = []; for (const d of [1, -1]) v.push(K.tube([[d * 0.43, 0.74, 0], [d * 0.4, 1.4, -0.05], [d * 0.2, 1.9, -0.1], [0, 2.3, -0.1]], 0.026, { c: 0x8a6a3a, c2: 0xd9b46a, rows: 8, seg: 5 }));
  return { cup: K.mesh(a, { double: true }), vines: K.mesh(v, { shadow: false }) };
}
/** a woolly dream with wings, in answer colour i */
function sheep(i) {
  const c = new T.Color(CO[i]).getHex(), lt = K.mix(c, 0xffffff, 0.45), a = [K.ball(0.3, { c, c2: lt, scale: [1.2, 0.95, 0.9], seg: 12 })]; for (let k = 0; k < 14; k++) { const q = k * 2.4, y = 0.9 - (k / 13) * 1.7, r = Math.sqrt(Math.max(0, 1 - y * y)); a.push(K.ball(0.13, { c: k % 2 ? c : lt, c2: lt, at: [Math.sin(q) * r * 0.33, y * 0.24, Math.cos(q) * r * 0.27], seg: 8 })); }
  a.push(K.ball(0.16, { c: 0x4a3355, c2: 0x7a5a88, at: [0.4, 0.1, 0.08], scale: [0.9, 1.1, 0.85], seg: 12 }), K.ball(0.11, { c: lt, at: [0.37, 0.27, 0.06], seg: 8 })); for (const s of [-1, 1]) a.push(K.ball(0.07, { c: 0x4a3355, at: [0.34 + s * 0.02, 0.15, 0.08 + s * 0.17], scale: [0.6, 0.6, 1.4], seg: 7 }), K.tube([[0.46, 0.13, 0.08 + s * 0.065], [0.5, 0.1, 0.09 + s * 0.065], [0.49, 0.13, 0.12 + s * 0.09]], 0.014, { c: 0xfffaf0, rows: 4, seg: 4 }));
  for (const [x, z] of [[-0.2, 0.12], [-0.12, -0.12], [0.2, 0.12], [0.14, -0.12]]) a.push(K.tube([[x, -0.2, z], [x - 0.08, -0.42, z]], 0.04, { c: 0x4a3355, rows: 2, seg: 6 }));
  const wing = (s) => { const m = K.mesh([0, 1, 2].map((k) => K.ball(0.16, { c: 0xe6e9ff, c2: 0xffffff, at: [-k * 0.09, 0.16 + k * 0.02, 0], scale: [0.45, 1.3 - k * 0.25, 0.25], rot: [0, 0, 0.3 + k * 0.4], seg: 8 })), { glow: 0.3, shadow: false }); m.position.set(-0.02, 0.18, s * 0.16); return m; }, wings = [wing(1), wing(-1)];
  const g = group(K.mesh(a, { glow: 0.35, shadow: false }), ...wings); g.wings = wings; g.visible = false; return g;
}
const pillow = () => K.mesh([K.box(0.62, 0.42, 0.24, { c: 0xdfe6ff, c2: 0xffffff, round: 0.12 }), [-1, 1].map((x) => [-1, 1].map((y) => K.ball(0.05, { c: 0xff8fb8, at: [x * 0.3, y * 0.2, 0], seg: 7 }))), K.star(0.1, 0.03, { c: 0xffc931, at: [0, 0, 0.12] })], { shadow: false });

export function scene(ctx, players) {
  const W = ctx.world, n = players.length, HOME = { pos: [0, 2.15, 9.0], look: [0, 1.78, 0], fov: 30 }, set = W.set; W.shot(HOME, 0); if (W.on && set && set.dress) set.dress('night');
  const fx = droplets(W, W.low ? 100 : 220), glow = new T.PointLight(0xc4d2ff, 22, 26, 1.1), lamp = new T.PointLight(0xffd08a, 0, 9, 1.2), flash = new T.DirectionalLight(0xdfe8ff, 0); glow.position.set(-3, 5, 6); flash.position.set(3, 8, 4); W.add(glow); W.add(lamp); W.add(flash);
  // moon with craters behind his head
  const mg = sculpt().ball(2.9, '#fff1bd', [0, 0, 0], [1, 1, 0.04], [0, 0, 0], 32); for (const [x, y, r] of [[-1.7, 1.0, 0.4], [1.7, -0.9, 0.5], [-1.9, -0.9, 0.3], [1.9, 1.2, 0.3]]) mg.ball(r, '#f0d995', [x, y, 0.1], [1, 1, 0.1]); const moon = new T.Mesh(mg.geo(), new T.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false })), halo = new T.Mesh(new T.CircleGeometry(4.6, 40), new T.MeshBasicMaterial({ color: 0x8fb0ff, transparent: true, opacity: 0.16, fog: false, depthWrite: false })); moon.position.set(0, 3.5, -8); halo.position.set(0, 3.5, -8.4); W.add(moon); W.add(halo);
  const BY = 2.62, br = [K.tube([[-7, 3.0, -0.4], [-3.4, BY + 0.05, -0.2], [0, BY - 0.02, -0.15], [3.4, BY + 0.1, -0.2], [7, 3.1, -0.4]], [0.3, 0.2, 0.17, 0.2, 0.3], { c: 0x4a2f28, c2: 0x9a6a44, rows: 36, seg: 11 })]; for (let i = 0; i < 24; i++) { const x = -5.6 + i * 0.49; if (Math.abs(Math.abs(x) - 1.25) > 0.3) br.push(K.leaf(0.45, 0.16, { c: i % 2 ? 0x2f8a3c : 0x4aa845, at: [x, BY + 0.12 + Math.abs(x) * 0.02, -0.15], rot: [0, i * 2.3, 0], lift: 0.7, bend: 0.8, rows: 4 })); } W.add(K.mesh(br, { double: true, matte: true }));
  const O = owl(); O.root.position.set(0, 2.93, -1.05); O.root.scale.setScalar(0.82); W.add(O.root); W.add(O.watch); O.watch.position.set(n % 2 ? 1.8 : 1.6, 2.3, 0.1);
  const X = players.map((p, i) => W.point(W.slotX(i, n), 700, 0.35).x), k = 1.3, beds = new Map(), st = { reveal: false, hoot: 0, spin: 0, stage: 1, bolt: 0, rain: 0, t: 0, mood: 'smug' };
  players.forEach((p, i) => { const c = cradle(p.color, i), g = group(c.cup, c.vines); g.position.set(X[i], BY, 0.35); c.cup.scale.set(k, k * 0.84, k); c.vines.scale.set(k, 0.86, k); W.add(g); beds.set(p, { g, c, x: X[i], state: 'wait', asleep: false, peek: 0, nextPeek: 99, drop: 0, v: 0, tip: 0, up: 0, sway: 0, ph: i * 1.7 }); const a = W.actor(p); if (a) { a.quiet = true; a.root.scale.setScalar(k * 0.95); a.play('idle').face('happy'); } });
  const pair = () => { const s = sculpt(); for (const x of [0.137, -0.137]) s.ball(0.135, '#fffbd0', [x, 0, 0], [1, 1.05, 0.35], [0, 0, 0], 12).ball(0.06, '#1b2036', [x, 0, 0.04], [1, 1.2, 0.3], [0, 0, 0], 8); const m = new T.Mesh(s.geo(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); m.visible = false; W.add(m); return m; };
  const eyes = players.map(pair), others = Array.from({ length: 6 }, (_, i) => { const m = pair(); m.position.set((i % 2 ? 1 : -1) * (2.6 + (i >> 1) * 0.9), 0.7 + ((i * 7) % 5) * 0.35, -3.4 - (i % 3)); m.scale.setScalar(0.7 + (i % 3) * 0.25); return { m, t: i * 1.3 }; });
  const flock = [0, 1, 2, 3].map((i) => { const m = sheep(i); W.add(m); return { m, on: false, t: 0, y: 0, to: null }; }), feathers = [], Q = v3(0, 0, 0), Z = v3(0, 0, 1), S1 = v3(1, 1, 1);
  const headOf = (p) => v3(beds.get(p).x, 1.75, 0.7);
  W.tick((dt, t) => {
    const e = (r) => Math.min(1, dt * r); st.t += dt; st.hoot = Math.max(0, st.hoot - dt * 3); st.spin += dt * (2.2 + 2 * Math.sin(st.t * 1.3));
    O.head.rotation.set(0.2 + st.hoot * -0.15, Math.sin(st.t * 0.6) * 0.35 * (st.reveal ? 0 : 1), Math.sin(st.t * 0.43) * 0.22 + st.hoot * 0.08); O.head.scale.set(1, 1 + st.hoot * 0.07, 1); const m = st.reveal ? 'happy' : st.hoot > 0.4 ? 'shock' : Math.sin(st.t * 0.5) > 0.6 ? 'sleep' : 'smug'; if (m !== st.mood) O.face.face(st.mood = m); O.face.update(dt, t); O.wings.forEach((w, i) => { w.rotation.z = Math.sin(st.t * 1.7 + i) * 0.03; });
    O.watch.rotation.z = Math.sin(t * 2.0) * 0.22; O.big.rotation.z = -st.spin; O.small.rotation.z = Math.sin(st.t * 0.7) * 3;
    const storm = st.stage === 3 && !st.reveal; if (storm) { st.bolt -= dt; if (st.bolt < 0) { st.bolt = 2.5 + Math.random() * 3; flash.intensity = 7; } for (let i = 0; i < 3; i++) if (Math.random() < dt * 60) fx.one(v3((Math.random() - 0.5) * 9, 4.4, Math.random() * 3 - 1), v3(-1.6, -7, 0), '#a8c8ff', 0.022, { g: 2, life: 0.8, floor: -0.2 }); } flash.intensity *= Math.exp(-dt * 5);
    players.forEach((p, i) => {
      const b = beds.get(p), a = W.actor(p); if (!a) return; const dozing = b.asleep || b.state === 'pretend'; b.sway *= Math.exp(-dt * 1.1); b.g.rotation.z = Math.sin(t * (storm ? 1.9 : 1.25) + b.ph) * (storm ? 0.1 : dozing ? 0.055 : 0.025) + Math.sin(t * 5 + b.ph) * b.sway;
      if (b.state === 'fell') { b.v -= 12 * dt; b.drop = Math.max(-0.12, b.drop + b.v * dt); if (b.drop <= -0.12 && !b.hit) { b.hit = true; b.v = 0; fx.burst(v3(b.x, 0.1, 0.9), ['#5aa845', '#8ed13c', '#d9c08a'], 26, { up: 4.2, floor: 0, size: 0.08 }); W.bump(0.2); a.play('dizzy').face('dizzy'); } b.tip += ((b.hit ? 0.42 : 0.1) - b.tip) * e(6); b.c.vines.visible = false; } if (b.state === 'awake') b.up = Math.min(0.34, b.up + dt * 2);
      const cy = 0.3 * k - BY + b.drop; b.c.cup.position.y = cy; b.c.vines.position.y = -2.3 * 0.86 - 0.02; b.c.cup.rotation.z = b.tip;
      Q.set(0, cy + 0.06 * k + b.up, 0.03).applyAxisAngle(Z, b.g.rotation.z).add(b.g.position); a.root.position.copy(Q); a.root.rotation.z = b.g.rotation.z + b.tip + (dozing ? 0.09 * Math.sin(t * 0.8 + b.ph) : 0);
      // eyes in the dark: really waking up and randomly peeking look exactly the same
      if (dozing && (b.nextPeek -= dt) < 0) { b.peek = 0.55; b.nextPeek = 1.5 + Math.random() * 4; } if (b.peek > 0) b.peek -= dt;
      const y = eyes[i], open = dozing && b.peek > 0 && !st.reveal; y.visible = open; if (dozing && !st.reveal) a.face(open ? 'shock' : 'sleep');
      if (open) { const h = a.body.joints.head, hs = h.getWorldScale(S1).x; h.getWorldPosition(Q); h.getWorldQuaternion(y.quaternion); y.position.copy(Q).add(v3(0, 0.41 * hs, 0.38 * hs).applyQuaternion(y.quaternion)); y.scale.set(hs, hs * Math.max(0.05, Math.min(1, b.peek * 6, (0.55 - b.peek) * 10 + 0.05)), hs); }
    });
    for (const o of others) { o.t += dt; const c = o.t % 5; o.m.visible = !st.reveal && c > 3.1; o.m.scale.y = o.m.scale.x * (c > 4 && c < 4.12 ? 0.1 : 1); }
    flock.forEach((s, i) => { if (!s.on) return; s.t += dt; const g = s.m; g.wings.forEach((w, j) => { w.rotation.x = (j ? -1 : 1) * (0.5 + Math.sin(t * 14) * 0.6); }); if (s.to) { s.k = Math.min(1, s.k + dt * 2.2); g.position.lerpVectors(s.a, headOf(s.to), s.k); g.scale.setScalar(mix(1.15, 0.25, s.k)); g.rotation.z += dt * 9; if (s.k >= 1) { s.on = false; g.visible = false; g.rotation.z = 0; fx.burst(headOf(s.to), [CO[i], '#ffffff'], 14, { up: 2.4, size: 0.05 }); } } else { const u = s.t / s.life; g.position.set(mix(-3.9, 3.9, u) * s.dir, s.y + Math.sin(s.t * 3.4) * 0.16, 1.3); g.rotation.y = s.dir > 0 ? 0 : Math.PI; g.scale.setScalar(1.15); if (u >= 1) { s.on = false; g.visible = false; } } });
    for (const f of feathers.slice()) { f.t += dt * 1000; const u = Math.min(1, f.t / 480); f.m.position.lerpVectors(f.a, f.b, u); f.m.position.y += Math.sin(u * Math.PI) * 0.9; f.m.rotation.z += dt * 11; if (u >= 1) { W.remove(f.m); feathers.splice(feathers.indexOf(f), 1); beds.get(f.p).sway = 0.16; fx.burst(headOf(f.p), ['#ffffff', '#e6ecff', '#ffd9e8'], 30, { up: 2.4, wide: 1.8, size: 0.06, g: 2.2, life: 1.5 }); } }
  });
  return {
    /** 1 clear night, 2 dream sheep, 3 storm: everybody back into a mended cradle */
    stage(s) { st.stage = s; st.reveal = false; st.bolt = 0.6; lamp.intensity = 0; moon.visible = halo.visible = s < 3; glow.intensity = s === 3 ? 13 : 22; for (const [p, b] of beds) { Object.assign(b, { state: 'wait', asleep: false, peek: 0, drop: 0, v: 0, tip: 0, up: 0, hit: false, sway: 0 }); b.c.vines.visible = true; const a = W.actor(p); if (a) a.play('idle').face('happy'); } W.shot([{ pos: [-2.6, 1.2, 10.5], look: [0, 2.0, 0], fov: 30 }, { pos: [0, 3.6, 6.6], look: [0, 3.1, -1], fov: 30 }, { pos: [3, 0.9, 10.5], look: [0, 1.9, 0], fov: 30 }][s - 1], 0); W.shot(HOME, 2200); },
    sleep(p) { const b = beds.get(p), a = W.actor(p); b.asleep = true; b.state = 'sleep'; b.nextPeek = 1.2 + Math.random() * 3; if (a) a.play('sleep', { fade: 0.12 }).face('sleep'); },
    /** the release itself: one startled peek, then back to pretending */
    pretend(p) { const b = beds.get(p); b.asleep = false; b.state = 'pretend'; b.peek = 0.55; b.nextPeek = 2 + Math.random() * 4; },
    up(p) { const b = beds.get(p), a = W.actor(p); b.asleep = false; b.state = 'wait'; if (a) a.play('idle').face('idle'); },
    never(p) { const b = beds.get(p), a = W.actor(p); b.state = 'wait'; if (a) a.play('sad').face('sad'); },
    hoot() { st.hoot = 1; },
    dream(i, life, dir) { const s = flock[i]; Object.assign(s, { on: true, t: 0, life, dir, to: null, y: 0.92 + (i % 2) * 0.16 }); s.m.visible = true; s.m.rotation.z = 0; s.m.position.set(-3.9 * dir, s.y, 1.3); },
    dreamAt(i) { return flock[i].on && !flock[i].to ? W.project(flock[i].m.position) : null; },
    caught(i, p) { const s = flock[i]; s.to = p; s.k = 0; s.a = s.m.position.clone(); },
    throwPillow(from, to) { if (!W.on) return; const m = pillow(); m.position.copy(headOf(from)); W.add(m); feathers.push({ m, a: headOf(from), b: headOf(to), t: 0, p: to }); },
    lights(v) { st.reveal = !!v; if (v && st.stage === 3) { if (set && set.hour) set.hour(0, 1600); glow.intensity = 6; } else glow.intensity = v ? 12 : 22; }, home(ms = 500) { W.shot(HOME, ms); },
    /** kind: early | late | good. near = push the camera in */
    show(p, kind, near) {
      const b = beds.get(p), a = W.actor(p); b.asleep = false; b.state = kind === 'late' ? 'fell' : 'awake'; lamp.position.set(b.x, 2.5, 2.8); lamp.intensity = 26; if (near) W.shot({ pos: [b.x * 0.8, 1.9, 7.0], look: [b.x * 0.95, 1.62, 0], fov: 27 }, 380);
      if (!a) return; if (kind === 'late') a.play('fall').face('shock'); else if (kind === 'early') a.play('panic').face('shock'); else { a.play('cheer').face('happy'); fx.burst(v3(b.x, 2.1, 0.9), ['#ffd23e', '#fff3c4', '#ff9fc4'], 26, { up: 3.4, floor: 0, size: 0.07 }); }
    },
    done() { for (const p of players) { const a = W.actor(p); if (a) { a.quiet = false; a.root.rotation.z = 0; } } },
  };
}
