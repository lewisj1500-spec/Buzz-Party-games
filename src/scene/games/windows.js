// Something Moved: a giant tree with four carved hollows that blink like eyes, and the odd creatures who live in them.
import { T, V, K, Clay, Show, clearing, colorOf, deep, ease, glow, lumpy, seeded, sign, mat } from './_craft.js';

/** how many values each detail has */
export const OPTIONS = { hat: 5, prop: 5, pose: 3, count: 3, plant: 4, facing: 3, mood: 3, size: 2 };
const HX = [-4.62, -1.54, 1.54, 4.62], HY = 4.7, R = 1.38, BIG = 1.12, FRONT = 3, CAM = { pos: [0, 3.3, 13], look: [0, 2.75, 0], fov: 30 }, CLOSE = { pos: [0, 4.75, 12.7], look: [0, 4.15, 0], fov: 30 }, UP = V(0, HY - R + 0.2, -0.35);

/** stage 3: the players' own animals sit in the hollows. One thing about them changes */
const POSES = ['idle', 'sit', 'sleep', 'dance', 'balance', 'lean'], CASTS = { pose: 6, prop: 4, hat: 3, facing: 3, small: 2, flip: 2 }, die = (n) => Math.floor(Math.random() * n);
export const CAST = {
  fresh: () => ({ pose: die(6), prop: die(4), hat: die(3), facing: Math.random() < 0.6 ? 0 : 1 + die(2), small: 0, flip: 0 }),
  /** changes one thing in c, returns which */
  change(c) { const k = ['pose', 'prop', 'hat', 'facing', 'small', 'flip'][die(6)], was = c[k]; do c[k] = die(CASTS[k]); while (c[k] === was); if (k === 'pose' && c.flip) c.flip = 0; return k; },
};
const toy = (k) => { const c = new Clay(); if (k === 1) c.rod('#ffdf3a', [[-0.14, -0.2, 0], [0.12, 0.05, 0.05], [0.1, 0.42, 0]], 0.1); if (k === 2) { c.rod('#7a4a26', [[0, -0.3, 0], [0, 1.0, 0]], 0.035); c.add(new T.ConeGeometry(0.62, 0.34, 10), ['#19b5a5', '#fff3b0'], [0, 1.0, 0]); } if (k === 3) { c.rod('#ffffff', [[0, 0, 0], [0.05, 0.5, 0], [0, 0.9, 0]], 0.014); c.ball(['#d81f3f', '#ff6a7a'], [0, 1.2, 0], [0.3, 0.37, 0.3], undefined, 18); } return k ? c.mesh({ rough: 0.4, shine: 0.2 }) : null; };
const topper = (k) => { const c = new Clay(); if (k === 1) { c.add(new T.ConeGeometry(0.3, 0.72, 18), ['#ff4f8b', '#ffd23e'], [0, 1.0, 0]); c.ball('#fffaf0', [0, 1.38, 0], 0.11); } if (k === 2) { c.cyl('#ffcf2e', [0, 0.86, 0], 0.34, 0.38, 0.24, undefined, 18); for (let a = 0; a < 7; a++) { const t = (a / 7) * 6.283; c.add(new T.ConeGeometry(0.1, 0.3, 7), '#ffcf2e', [Math.cos(t) * 0.34, 1.1, Math.sin(t) * 0.34]); } } return k ? c.mesh({ rough: 0.35, shine: 0.2 }) : null; };

export function hollows(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), root = w.add(new T.Group()), n = m.ps.length; if (w.set && w.set.dress) w.set.dress('hollow'); const undo = clearing(w, ['near', 'far', 'life', 'ground']); { const q = w.set, c = new T.Color(0xfff0e0); if (q && q.fill) { q.fill.color.lerp(c, 0.55); q.sun.color.lerp(c, 0.5); } } w.shot(CAM, 0); tree(root, w.point(960, 893, FRONT).y);
  const holes = HX.map((x, i) => { const g = new T.Group(); g.position.set(x, HY, 0); root.add(g); const lid = lidMesh(); lid.visible = false; lid.position.set(0, R * 1.02, 0.3); g.add(lid); const sg = sign(i, 0.36); sg.position.set(-R * 0.76, R * 0.76, 0.42); g.add(sg); const h = glow('#ffb04a', R * 4.6, 0.32); h.position.set(x, HY, 0.5); root.add(h); return { g, lid, sg, h, mesh: null, st: null }; });
  const put = (h, st) => { if (h.mesh) { h.g.remove(h.mesh); h.mesh.geometry.dispose(); h.mesh = null; } h.st = st; if (st && !st.p) { h.mesh = scene(st); h.mesh.scale.setScalar(R / 1.24); h.g.add(h.mesh); } };
  const lids = (v, only) => holes.forEach((h, i) => { if (only !== undefined && !only(i)) return; h.lid.scale.y = Math.max(0.001, v); h.lid.visible = v > 0.02; h.h.material.opacity = 0.32 * (1 - v); if (h.mesh) h.mesh.visible = v < 0.97; if (h.st && h.st.p) { const a = s.actor(h.st.p); if (a) a.root.visible = v < 0.97; } });
  s.every((dt, t) => holes.forEach((h, i) => { if (h.mesh) { const st = h.st, b = st.mood === 1 ? 0.012 * Math.sin(t * 2 + i) : 0.02 * Math.abs(Math.sin(t * 4 + i)); h.mesh.position.y = b; h.mesh.rotation.z = 0.02 * Math.sin(t * 1.8 + i * 2); } }));
  const places = m.ps.map((p, i) => w.point(w.slotX(i, n), 893, FRONT)), who = (p) => m.ps.indexOf(p), gazeAt = (i) => V(places[i].x * 0.6, 5.2, 5); let up = false;
  const stand = (p) => { const a = s.actor(p), i = who(p); if (!a) return; s.still(p); a.hold(null, 'R'); a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(BIG); a.put(places[i], 0).play('idle').face('idle'); a.lookAt(gazeAt(i)); };
  /** an animal takes its place in hollow i */
  const seat = (i, st) => { const a = s.actor(st.p); if (!a) return; const k = st.small ? 0.62 : 1.02; s.still(st.p); a.lookAt(null); a.root.scale.setScalar(k); a.root.rotation.set(0, [0, 1.15, Math.PI][st.facing], st.flip ? Math.PI : 0); a.put(V(HX[i], st.flip ? HY + R - 0.12 : UP.y, UP.z)); a.root.rotation.z = st.flip ? Math.PI : 0; a.play(st.flip ? 'balance' : POSES[st.pose], { fade: 0 }).face(st.flip ? 'dizzy' : 'happy'); a.hold(toy(st.prop), 'R'); a.hold(topper(st.hat), 'head'); };
  const cast = (st) => { up = true; m.ps.forEach((p) => { if (!st.some((x) => x.p === p)) stand(p); }); st.forEach((x, i) => { if (holes[i].st !== x) put(holes[i], x); if (x.p) seat(i, x); }); };
  const whole = K.mesh([K.blob(0.42, { c: 0x5a3216, c2: 0x9a6330, bump: 0.05, seg: 20, rows: 14 }), [[-0.13, 0.1], [0.13, 0.1], [0, -0.08]].map(([x, y]) => K.ball(0.06, { c: 0x1f0f06, at: [x, y, 0.38] })), K.tube([[0, 0.4, 0], [0.05, 0.55, 0], [0.18, 0.6, 0]], 0.04, { c: 0xc79a5a })], { matte: true }).geometry; whole.userData.shared = true;
  const st0 = (p) => up && holes.some((h) => h.st && h.st.p === p);
  return {
    show(st) { up = false; w.shot(CAM, 700); m.ps.forEach(stand); st.forEach((x, i) => { if (holes[i].st !== x) put(holes[i], x); }); },
    cast(st) { w.shot(CLOSE, 900); cast(st); },
    /** eyelids down, swap in the dark, eyelids up */
    blink(ms, swap) { s.tween(130, (k) => lids(k)); s.later(150, () => lids(1)); s.later(ms / 2 + 60, () => { swap(); lids(1); }); s.later(ms - 40, () => s.tween(130, (k) => lids(1 - k))); if (!w.on) swap(); },
    /** the changed hollow flips old, new, old, new, while its ring and sign jump */
    reveal(i, old, neu, right) {
      const h = holes[i], set1 = (st) => { put(h, st); if (st.p) { const a = s.actor(st.p); if (a) a.root.visible = true; seat(i, st); } }; [80, 300, 520, 740].forEach((t, q) => s.later(t, () => set1(q % 2 ? neu : old)));
      s.sparks.burst({ at: V(HX[i], HY, 1), n: 20, color: [colorOf(i), '#fff3b0', '#ffffff'], v: [0, 2.5, 2], s: 2.8, size: 0.1 }); s.tween(1200, (k, r) => { h.sg.scale.setScalar(1 + 0.8 * Math.sin(r * Math.PI)); h.h.material.opacity = 0.32 + 0.5 * Math.sin(r * Math.PI); h.h.scale.setScalar(R * (4.6 + 1.6 * Math.sin(r * Math.PI))); }, { e: ease.lin });
      right.forEach((p, k) => { const a = s.actor(p); if (a && !st0(p)) s.later(k * 90, () => a.play('jump', { restart: true }).face('happy')); });
    },
    /** first right has a good arm: one coconut each for everybody who was slow or wrong */
    nuts(to, by) {
      const from = by ? s.actor(by) : null; if (from) { if (!st0(by)) from.play('throw', { restart: true }).face('smug'); }
      to.forEach((p, k) => {
        const a = s.actor(p); if (!a) return; const high = !!st0(p), A = from && from !== a ? from.root.position.clone().add(V(0, 1.6, 0.5)) : V(HX[k % 4] * 0.5, 9, 1.5), size = high ? 0.8 : 1.15, end = () => a.root.position.clone().add(V(0, high ? 1.0 : 1.95, 0.35)), c = new T.Mesh(whole, K.mat(0xffffff, { vc: true, matte: true })), B = end(); c.castShadow = true; c.scale.setScalar(size); root.add(c); a.face('shock');
        s.tween(480, (q) => { c.position.lerpVectors(A, B, q); c.position.y += Math.sin(q * Math.PI) * 1.7; c.rotation.set(q * 9, q * 3, 0); }, { e: ease.lin, end: () => {
          const d = B.x < 0 ? 1 : -1; s.tween(750, (q) => { c.position.set(B.x + d * q * 1.8, B.y + Math.sin(q * 3) * 1.1 - q * 2.4, B.z + 0.4 + q * 1.4); c.rotation.z = -d * q * 9; }, { e: ease.lin, end: () => root.remove(c) }); w.bump(0.1);
          s.sparks.burst({ at: B, n: 9, color: ['#ffe066', '#ffffff'], v: [0, 2, 1], s: 2.2, size: 0.09 }); a.play('dizzy', { restart: true }).face('dizzy'); const k0 = a.root.scale.x, sc = high ? k0 : BIG; s.tween(320, (z) => a.root.scale.set(sc * (1 + 0.35 * (1 - z)), sc * (0.5 + 0.5 * z), sc), { e: ease.back });
        } });
      });
      if (!up) s.later(1500, () => to.forEach((p) => { const a = s.actor(p); if (a && !st0(p)) a.play('idle').face('idle'); }));
    },
    rest() { up = false; w.shot(CAM, 600); holes.forEach((h) => { if (h.st && h.st.p) put(h, null); }); m.ps.forEach((p) => { stand(p); const a = s.actor(p); if (a) a.lookAt(null); }); }, done() { undo(); m.ps.forEach((p) => { const a = s.actor(p); if (a) { a.hold(null, 'head'); a.hold(null, 'R'); a.root.rotation.set(0, 0, 0); a.root.visible = true; } }); whole.dispose(); },
  };
}

function lidMesh() { const c = new Clay(), g = new T.CircleGeometry(R * 1.04, 30); c.add(g, ['#6d4227', '#a9713f'], [0, -R * 1.02, 0]); for (let k = 0; k < 5; k++) c.rod('#5a351f', [[-R * 0.85, -R * (0.5 + k * 0.26), 0.02], [0, -R * (0.62 + k * 0.27), 0.05], [R * 0.85, -R * (0.5 + k * 0.26), 0.02]], 0.035); return c.mesh({ cast: false, rough: 0.8 }); }

function tree(root, floor) {
  const c = new Clay(), r = seeded(21), sh = new T.Shape(); sh.moveTo(-8.4, -1.6); for (let k = 0; k <= 24; k++) sh.lineTo(-8.4 + (k / 24) * 16.8, 8.2); sh.lineTo(8.4, -1.6);
  for (const x of HX) { const h = new T.Path(); for (let k = 0; k < 34; k++) { const a = (-k / 34) * Math.PI * 2, q = R * (1 + 0.02 * Math.sin(a * 5 + x)); h[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, HY + Math.sin(a) * q); } h.closePath(); sh.holes.push(h); }
  c.add(new T.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false }), '#7d4d2a', [0, 0, -0.6]);
  // bark: long ribs that flow round the hollows
  const ribs = 58; for (let k = 0; k < ribs; k++) { const x0 = -8 + (k / (ribs - 1)) * 16, pts = []; let near = HX.reduce((b, x) => (Math.abs(x - x0) < Math.abs(b - x0) ? x : b)), d = x0 - near; if (Math.abs(d) < 0.001) d = 0.01; for (let q = 0; q <= 14; q++) { const y = -1.4 + q * 0.7, dy = (y - HY) / (R + 0.5), room = Math.sqrt(Math.max(0, 1 - dy * dy)) * (R + 0.22), lim = 1.54; const ad = Math.max(Math.abs(d), room + (Math.abs(d) / lim) * (lim - room) * 0.95); pts.push([near + Math.sign(d) * Math.min(ad, Math.max(lim, Math.abs(d))) + 0.04 * Math.sin(y * 3 + k), y, 0.02]); } c.rod(['#6b4226', '#8a5631', '#b67d49'][Math.floor(r() * 3)], pts, 0.05 + r() * 0.06, 28, 5); }
  const ringy = new Clay(); HX.forEach((x, i) => { ringy.add(new T.TorusGeometry(R + 0.1, 0.17, 12, 44), deep(colorOf(i), i > 1 ? 0.75 : 0.95), [x, HY, 0.1]); c.add(new T.TorusGeometry(R + 0.27, 0.09, 8, 44), '#8a5a2c', [x, HY, 0.05]); for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; c.ball('#e8c98a', [x + Math.cos(a) * (R + 0.1), HY + Math.sin(a) * (R + 0.1), 0.26], [0.05, 0.05, 0.04], undefined, 7); } });
  root.add(ringy.mesh({ rough: 0.4, shine: 0.3, cast: false })); const top = floor; c.add(lumpy(new T.BoxGeometry(1, 1, 1, 40, 4, 4), 0.02, 9), ['#4f2f1b', '#8f5c33'], [0, top - 0.75, FRONT - 1.1], [0, 0, 0], [18, 1.3, 3.8]); c.add(lumpy(new T.BoxGeometry(1, 1, 1, 40, 2, 6), 0.03, 11), ['#2f7a34', '#62ad3c'], [0, top - 0.09, FRONT - 1.08], [0, 0, 0], [18, 0.2, 3.95]);
  root.add(c.mesh({ receive: true, rough: 0.85, cast: false }));
  // inside: warm little caves
  const f = new Clay(); for (const x of HX) { f.add(new T.SphereGeometry(R * 1.04, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), ['#d98a34', '#7a3414'], [x, HY, 0], [-Math.PI / 2, 0, 0], [1, 0.8, 1]); } root.add(new T.Mesh(f.geometry(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))); const fl = new Clay(); for (const x of HX) fl.ball(['#3f7a26', '#6fb03a'], [x, HY - R * 0.86, -0.35], [1.06, 0.24, 0.6]); root.add(fl.mesh({ cast: false }));
  const l = new Clay(), g = ['#2f8f3f', '#4fb548', '#7fd14f', '#24744a']; for (let k = 0; k < 60; k++) { const x = -8 + r() * 16; l.leaf([g[3], g[Math.floor(r() * 3)]], [x, 6.75 + r() * 0.5, 0.1 + r() * 0.3], [Math.PI - 0.5 - r() * 0.4, 0, (r() - 0.5) * 0.9], 0.7 + r() * 0.6, 0.42, 0.25); } for (const [x, y] of [[-8, 2], [8, 2.2], [-7.9, 4.4], [7.9, 4.8], [0, 1.6], [-3.1, 1.7], [3.1, 1.6]]) for (let q = 0; q < 5; q++) l.leaf([g[0], g[2]], [x, y, 0.2], [0.8, 0, -1.2 + q * 0.6], 0.55, 0.26, 0.2); root.add(l.mesh({ double: true, cast: false }));
}

// ---------- the residents ----------
const BODY = [['#2f9a45', '#8fdc55'], ['#2f7fd6', '#63c6f2'], ['#7a4fc0', '#b48bea'], ['#8a5733', '#c88f58']], TUM = ['#e9f7b0', '#fff3d6', '#f2d9ff', '#ffe8c4'], TOP = [0.78, 0.98, 0.94, 0.9];
function critter(c, st, tiny) {
  const k = st.kind, skin = BODY[k], mood = st.mood, B = (...a) => c.ball(...a);
  if (k === 0) { B(skin, [0, 0.36, 0], [0.5, 0.38, 0.4]); B(TUM[0], [0, 0.27, 0.12], [0.36, 0.27, 0.31]); for (const d of [-1, 1]) { B(skin, [d * 0.23, 0.72, 0.06], [0.2, 0.2, 0.18]); B(skin, [d * 0.42, 0.1, 0.12], [0.2, 0.1, 0.26]); } }
  if (k === 1) { B(skin, [0, 0.48, 0], [0.38, 0.48, 0.36]); B(TUM[1], [0, 0.36, 0.1], [0.28, 0.32, 0.29]); c.add(new T.ConeGeometry(0.17, 0.5, 12), ['#ff8a1f', '#ffd23e'], [0, 0.55, 0.52], [1.65, 0, 0], [1.2, 1, 0.85]); for (const d of [-1, 0, 1]) c.leaf('#ffd23e', [0, 0.92, -0.02], [-0.2, 0, d * 0.5], 0.34, 0.14); for (const d of [-1, 1]) B('#ff8a1f', [d * 0.17, 0.03, 0.12], [0.13, 0.05, 0.2]); }
  if (k === 2) { B(skin, [0, 0.46, 0], [0.43, 0.48, 0.38]); B(TUM[2], [0, 0.3, 0.12], [0.3, 0.28, 0.29]); B('#ff7fa8', [0, 0.55, 0.42], [0.15, 0.12, 0.13]); for (const d of [-1, 1]) { B(skin, [d * 0.34, 0.86, -0.04], [0.17, 0.17, 0.08]); B('#ff9fc0', [d * 0.34, 0.86, 0.02], [0.1, 0.1, 0.05]); B('#ff9fc0', [d * 0.24, 0.05, 0.14], [0.14, 0.07, 0.2]); } }
  if (k === 3) { for (let a = 0; a < 26; a++) { const u = 1 - ((a + 0.5) / 26) * 1.35, t = a * 2.4, r = Math.sqrt(Math.max(0, 1 - u * u)), x = Math.cos(t) * r, z = Math.sin(t) * r - 0.35; c.add(new T.ConeGeometry(0.09, 0.34, 5), ['#fff0d0', '#6b3f20'], [x * 0.5, 0.45 + u * 0.46, z * 0.42 - 0.02], new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(x, u, z).normalize())).toArray().slice(0, 3)); } B(skin, [0, 0.43, -0.06], [0.46, 0.43, 0.36]); B('#ffe8c4', [0, 0.45, 0.14], [0.34, 0.34, 0.26]); B('#3a2318', [0, 0.45, 0.42], [0.08, 0.07, 0.07]); for (const d of [-1, 1]) B('#ffe8c4', [d * 0.2, 0.04, 0.16], [0.13, 0.06, 0.18]); }
  const ey = [0.74, 0.74, 0.7, 0.6][k], ex = [0.23, 0.16, 0.18, 0.15][k], ez = [0.17, 0.27, 0.3, 0.34][k], er = [0.17, 0.15, 0.14, 0.13][k];
  for (const d of [-1, 1]) if (mood === 1) c.rod('#23130a', [[d * ex - er * 0.8, ey, ez + 0.09], [d * ex, ey - er * 0.5, ez + 0.13], [d * ex + er * 0.8, ey, ez + 0.09]], 0.032); else { const big = mood === 2 ? 1.4 : 1; B('#fffdf4', [d * ex * (mood === 2 ? 1.12 : 1), ey, ez], [er * big, er * big, er * 0.7]); B('#1c0f08', [d * ex * (mood === 2 ? 1.12 : 1), ey, ez + er * 0.52], [er * (mood === 2 ? 0.3 : 0.58), er * (mood === 2 ? 0.3 : 0.58), er * 0.34]); if (mood !== 2) B('#ffffff', [d * ex + er * 0.2, ey + er * 0.24, ez + er * 0.84], er * 0.17, undefined, 6); }
  if (k !== 1) { const my = [0.42, 0, 0.36, 0.3][k], mz = [0.41, 0, 0.41, 0.4][k], mw = [0.26, 0, 0.13, 0.12][k]; if (mood === 2) B('#5a1420', [0, my - 0.03, mz], [0.1, 0.13, 0.05]); else c.rod('#4a1a14', [[-mw, my + 0.05, mz - 0.04], [0, my - 0.03, mz + 0.02], [mw, my + 0.05, mz - 0.04]], 0.028); }
  const arm = (d, up) => { const col = skin[1]; up ? c.rod(col, [[d * 0.36, 0.46, 0.05], [d * 0.56, 0.62, 0.12], [d * 0.6, 0.92, 0.12]], 0.075) : c.rod(col, [[d * 0.36, 0.46, 0.05], [d * 0.54, 0.34, 0.2], [d * 0.56, 0.24, 0.34]], 0.075); }; const up = st.pose === 1; arm(-1, up); arm(1, up);
  if (tiny) return; const ty = TOP[k];
  if (st.hat === 1) { c.add(new T.ConeGeometry(0.24, 0.52, 14), ['#ff4f8b', '#ffd23e'], [0, ty + 0.22, 0]); B('#fffaf0', [0, ty + 0.5, 0], 0.09); } if (st.hat === 2) { c.cyl('#2a1c3f', [0, ty, 0], 0.4, 0.4, 0.06, undefined, 20); c.cyl('#2a1c3f', [0, ty + 0.24, 0], 0.24, 0.28, 0.46, undefined, 18); c.cyl('#ff4f3f', [0, ty + 0.08, 0], 0.255, 0.255, 0.1, undefined, 18); } if (st.hat === 3) { c.cyl('#ffcf2e', [0, ty + 0.06, 0], 0.27, 0.3, 0.2, undefined, 16); for (let a = 0; a < 7; a++) { const t = (a / 7) * 6.283; c.add(new T.ConeGeometry(0.075, 0.22, 6), '#ffcf2e', [Math.cos(t) * 0.27, ty + 0.25, Math.sin(t) * 0.27]); B('#ff4f8b', [Math.cos(t) * 0.3, ty + 0.07, Math.sin(t) * 0.3], 0.045, undefined, 6); } } if (st.hat === 4) { c.add(new T.SphereGeometry(0.42, 18, 9, 0, 7, 0, Math.PI / 2), ['#e8482f', '#ff6a4a'], [0, ty - 0.04, 0], [0, 0, 0], [1, 0.8, 1]); for (let a = 0; a < 6; a++) B('#fff6e0', [Math.cos(a * 1.05) * 0.3, ty + 0.17, Math.sin(a * 1.05) * 0.3], 0.07, undefined, 7); }
  const px = 0.58, py = up ? 0.98 : 0.26, pz = up ? 0.14 : 0.38;
  if (st.prop === 1) { c.rod('#7a4a26', [[px, py - 0.1, pz], [px, py + 0.75, pz]], 0.03); c.add(new T.ConeGeometry(0.46, 0.26, 10), ['#19b5a5', '#fff3b0'], [px, py + 0.72, pz]); } if (st.prop === 2) c.rod('#ffdf3a', [[px - 0.12, py - 0.12, pz], [px + 0.1, py + 0.08, pz + 0.05], [px + 0.08, py + 0.4, pz]], 0.095); if (st.prop === 3) { c.rod('#ffffff', [[px, py, pz], [px + 0.05, py + 0.3, pz], [px, py + 0.55, pz]], 0.012); B(['#d81f3f', '#ff6a7a'], [px, py + 0.75, pz], [0.22, 0.27, 0.22]); } if (st.prop === 4) { c.rod('#c98a4b', [[px, py - 0.12, pz], [px, py + 0.24, pz]], 0.05); for (const [x, y] of [[0, 0.34], [-0.13, 0.42], [0.13, 0.42]]) B(['#ff9fd0', '#fff0fa'], [px + x, py + y + 0.02, pz], 0.15); }
}
function scene(st) {
  const c = new Clay(), big = st.size ? 0.62 : 1.06, yaw = [0, -0.95, 0.95][st.facing], flip = st.pose === 2, B = (y, x, s, ry, rz) => c.base.compose(V(x, y, -0.5), new T.Quaternion().setFromEuler(new T.Euler(0, ry, rz)), V(s, s, s)), fl = -0.84;
  B(flip ? 1.02 : fl, 0, big, yaw, flip ? Math.PI : 0); critter(c, st); for (let i = 0; i < st.count; i++) { B(fl - 0.02, i ? 0.7 : -0.62, 0.4, i ? -0.4 : 0.4, 0); c.base.elements[14] = -0.12; critter(c, { kind: st.kind, mood: 0, pose: 1 }, true); } c.base.identity();
  const x = -0.66, y = fl + 0.05, z = -0.5; if (st.plant === 1) { c.cyl('#fff0d8', [x, y + 0.24, z], 0.09, 0.07, 0.5); c.add(new T.SphereGeometry(0.3, 14, 8, 0, 7, 0, Math.PI / 2), '#b445d6', [x, y + 0.44, z], [0, 0, 0], [1, 0.85, 1]); } if (st.plant === 2) { c.ball(['#1f7a4a', '#49b86a'], [x, y + 0.4, z], [0.17, 0.46, 0.17]); c.rod('#49b86a', [[x, y + 0.35, z], [x - 0.24, y + 0.38, z], [x - 0.26, y + 0.62, z]], 0.08); c.ball('#ff5f8f', [x, y + 0.88, z], 0.09); } if (st.plant === 3) { c.rod('#2f9a45', [[x, y, z], [x + 0.03, y + 0.6, z]], 0.035); for (let a = 0; a < 7; a++) c.ball('#ffb01f', [x + Math.cos(a * 0.9) * 0.19, y + 0.72 + Math.sin(a * 0.9) * 0.19, z], [0.11, 0.11, 0.05], undefined, 7); c.ball('#6b3a1c', [x, y + 0.72, z + 0.04], 0.12); }
  const me = new T.Mesh(c.geometry(), mat({ rough: 0.5, shine: 0.12 })); return me;
}
