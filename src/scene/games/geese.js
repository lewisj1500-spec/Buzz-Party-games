// A steep green hill at noon. Everybody comes down it on a tea tray, straight at us, and across the bottom lies the neck of one very, very long goose.
import { T, V, mix, cl, ease, spring, merge, solid, group, ball, cyl, caps, ring, eye, hose, Bits, sparks, Crew, word, K, paint } from './_b.js';

const PI = Math.PI, WHITE = '#fbf6ec', Z0 = -2.2, Z1 = 1.8, HIGH = 1.9, SZ = 1.1;
export function scene(ctx, ps) {
  const w = ctx.world, low = w.low, n = ps.length, crew = new Crew(ctx, ps, 0), puff = sparks(w, low ? 110 : 220); if (w.set && w.set.dress) w.set.dress('meadow');
  const PLAY = { pos: [0, 3.0, 10], look: [0, 1.53, -0.5], fov: 31.4 }, WIDE = { pos: [3.0, 2.2, 10.6], look: [-0.4, 1.4, -1.2], fov: 32 }; crew.play(PLAY); w.shot(WIDE, 0);
  /** height of the hill and a point on it; pct 0-110 */
  const zOf = (pct) => mix(Z0, Z1, pct / 100), hill = (z) => { const k = cl((Z1 + 0.5 - z) / (Z1 + 0.5 - Z0), 0, 1.25); return HIGH * (k < 1 ? Math.pow(k, 1.25) : 1 + 0.08 * Math.sin((k - 1) * 9)); }, on = (pct, x) => { const z = zOf(pct); return V(x, hill(z), z); }, tilt = (pct) => { const z = zOf(pct); return Math.atan2(hill(z - 0.1) - hill(z + 0.1), 0.2); };
  let stage = 1; /** everybody's own run; the runs squeeze together towards the goose */
  const laneX = (i, pct) => { const k = cl(pct / 50); return (i - (n - 1) / 2) * mix(1.62, 1.24, k * k * (3 - 2 * k)); };
  // ---- the hill: mown grass, with a pale run in each player's colour
  const R = K.rng(9); {
    const nx = low ? 24 : 54, nz = low ? 20 : 44, P = [], C = [], I = [], a = new T.Color('#9be04a'), b = new T.Color('#5fb336'), c = new T.Color();
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = mix(-6.6, 6.6, i / nx), z = mix(-6.6, 4.6, j / nz), side = Math.pow(cl((Math.abs(x) - 4.1) / 2.3), 1.6), y = hill(z) * (1 - 0.8 * side) - side * 0.25 - Math.max(0, -4.9 - z) * 1.25 + 0.022 * Math.sin(z * 9 + Math.sin(x * 1.1) * 1.4) + 0.01; P.push(x, y, z); c.copy(a).lerp(b, 0.42 + 0.42 * Math.sin(z * 9 + 0.9 + Math.sin(x * 1.1) * 1.4)); C.push(c.r, c.g, c.b); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; I.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, K.mat(0xffffff, { vc: true, matte: true, paint: 0.22 })); m.receiveShadow = true; w.add(m);
    ps.forEach((pl, l) => {
      const p = [], ix = []; for (let j = 0; j <= 30; j++) { const c2 = mix(-6, 104, j / 30), v = on(c2, laneX(l, c2)), hw = mix(0.7, 0.54, cl(c2 / 50)); for (const e of [-1, 1]) p.push(v.x + e * hw, v.y + 0.05, v.z); if (j < 30) { const q = j * 2; ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setIndex(ix); q.computeVertexNormals(); const r = new T.Mesh(q, new T.MeshLambertMaterial({ color: new T.Color(pl.color).lerp(new T.Color('#ffffff'), 0.18), transparent: true, opacity: 0.86, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); r.receiveShadow = true; w.add(r);
    });
    const sh = []; for (let i = 0; i < (low ? 24 : 70); i++) { const s = i % 2 ? 1 : -1, v = on(R() * 104, s * (3.95 + R() * 0.8)); sh.push({ at: [v.x, v.y + 0.08 - 0.12 * Math.max(0, Math.abs(v.x) - 4.1), v.z], rot: [-0.55 + R() * 0.3, R() * 0.8 - 0.4, 0], scale: 0.6 + R() * 0.9, c: [0xff6fae, 0xffd23c, 0xffffff, 0xb06bff][i % 4] }); }
    w.add(K.many(K.parts.flower(0.2, { c: 0xffffff }), sh));
    for (const [x, z, h, c] of [[-4.7, -1.7, 1.9, 0xff5f6d], [-5.2, -0.6, 1.1, 0xff8a3a], [4.8, -1.2, 1.7, 0x8f5bd8], [5.4, -2.2, 1.3, 0xff6fae]]) { const q = K.mushroom(h, { c }); q.position.set(x, hill(z) * 0.55, z); w.add(q); }
  }
  // ---- the goose: a great round body in the corner and a neck that never ends
  const goose = group(null), body = group(goose), feather = { matte: true, rim: 0.5, paint: 0.12 }; {
    const f = [[ball(1, 34, 24), WHITE, { p: [0, 0.75, 0], s: [1.35, 1.0, 1.1] }], [ball(1, 24, 16), WHITE, { p: [1.0, 1.05, -0.1], s: [0.75, 0.6, 0.75], r: [0, 0, 0.4] }]];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) f.push([ball(1, 14, 9), ['#e3e9f4', '#cfd9ea', '#b9c7de'][r], { p: [-0.55 + i * 0.32 + r * 0.24, 0.98 - r * 0.26 - i * 0.03, 0.86 + 0.1 * r - 0.03 * i], s: [0.36, 0.17, 0.12], r: [0.25, 0.1, -0.35] }]);
    for (let i = 0; i < 5; i++) f.push([ball(1, 12, 8), i % 2 ? '#dfe8f5' : '#ffffff', { p: [1.62, 1.3 + (i - 2) * 0.12, -0.1 + (i % 2) * 0.1], s: [0.5, 0.12, 0.2], r: [0, 0, 0.35 + i * 0.16] }]); solid(body, f, { mat: paint(0.7, feather) });
  }
  w.add(goose); const neck = hose(goose, low ? 36 : 70, low ? 10 : 18, () => WHITE, paint(0.7, feather));
  const hd = group(goose); solid(hd, [[ball(0.42, 32, 24), WHITE, { s: [0.95, 0.95, 1.06] }], ...[-1, 1].map((s) => [ball(0.13, 16, 12), '#ffa6b8', { p: [s * 0.31, -0.08, 0.24], s: [0.7, 1, 1] }])], { rough: 0.7 });
  const bill = [1, -1].map((s) => { const q = group(hd, 0, -0.06, 0.33); solid(q, [[ball(1, 26, 16), s > 0 ? '#ffa52e' : '#f07c12', { p: [0, s * 0.035, 0.26], s: [0.22, 0.08, 0.38] }], ...(s > 0 ? [-0.07, 0.07].map((x) => [ball(0.03, 8, 6), '#b85a10', { p: [x, 0.1, 0.2] }]) : [[ball(1, 14, 8), '#ff7f8e', { p: [0, 0.03, 0.22], s: [0.13, 0.04, 0.24] }]])], { rough: 0.3 }); return q; });
  const ey = [-1, 1].map((s) => eye(hd, 0.155, '#fff3dc', s * 0.175, 0.17, 0.3)), br = [-1, 1].map((s) => { const b = group(hd, s * 0.18, 0.38, 0.4); solid(b, [[caps(0.04, 0.19, 12), '#5b4a66', { r: [0, 0, 1.57] }]]); return b; });
  const hat = group(goose); solid(hat, [[cyl(0.62, 0.66, 0.05, 32), '#f2c869'], [ball(0.36, 26, 14), '#f7d684', { p: [0, 0.06, 0], s: [1, 0.85, 1] }], [ring(0.36, 0.05, 30, 6.283, 8), '#ff5f6d', { p: [0, 0.09, 0], r: [1.57, 0, 0], s: [1, 1, 1.4] }], [ring(0.62, 0.03, 34, 6.283, 6), '#d9a848', { r: [1.57, 0, 0] }]]);
  // ---- trays, feathers, the leader's star
  const dish = new T.LatheGeometry([[0, 0], [0.42, 0], [0.5, 0.09], [0.56, 0.12], [0.55, 0.15], [0.47, 0.11], [0.41, 0.045], [0, 0.045]].map((p) => new T.Vector2(p[0], p[1])), low ? 20 : 36);
  const bits = new Bits(w, { tray: [merge([[dish, '#ffffff'], [ring(0.55, 0.03, 36, 6.283, 6), '#ffd76a', { p: [0, 0.135, 0], r: [1.57, 0, 0] }]]), paint(0.25, { double: true }), true], feather: [merge([[ball(0.1, 10, 7), '#ffffff', { s: [0.45, 1.5, 0.18] }]])], star: [merge([[K.star(0.24, 0.1), '#ffd23c']]), paint(0.25, { glow: 0.35 }), false] }, 60);
  const st = new Map(ps.map((p, i) => [p, { p, i, x: 0, v: 0, px: 0, back: 0, tb: 0, held: 0, sq: 0, off: null, tray: bits.add('tray', 0, 0, 0, 1), star: bits.add('star', 0, 0, 0, 1), lx: null, pose: '' }])); for (const s of st.values()) { s.tray.col = new T.Color(s.p.color); s.star.hide = true; }
  const pose = (s, name, face) => { const a = crew.a(s.p); if (!a) return; if (s.pose !== name) { s.pose = name; a.play(name); } if (face) a.face(face); };
  crew.each((a, p) => { a.quiet = true; pose(st.get(p), 'sit', 'happy'); });
  let t = 0, line = 80, want = 80, wake = 0, wakeT = 0, prey = null, ruffle = 0; const HP = V(-3.1, 0.4, 0), HT = V(0, 0, 0), hatV = { y: 0, vy: 0 };
  w.tick((dt) => {
    t += dt; line = ease(line, want, 7, dt); wake = ease(wake, wakeT, 9, dt); ruffle = Math.max(0, ruffle - dt); const shiver = ruffle > 0 ? Math.sin(t * 46) : 0;
    // the body follows the line, the neck lies along it; awake, the neck arches and the head goes for its prey
    const z = zOf(line) + 0.3, breathe = Math.sin(t * 1.9), g0 = hill(z); body.position.set(4.05, g0 - 0.12, z + 0.35); body.scale.set(1 + 0.01 * breathe + 0.02 * shiver, 1 + 0.03 * breathe, 1 + 0.02 * shiver); body.rotation.set(0, 0, 0.03 * shiver);
    const root = V(3.15, g0 + 0.72, z + 0.42), a = prey && crew.a(prey.p); HT.set(-3.05, g0 + 0.4, z + 0.1); if (a && wakeT) HT.copy(a.root.position).add(V(-0.5, 0.95, 0.25)); else if (wakeT) HT.set(-1.2, g0 + 2, z + 0.4); HP.lerp(HT, 1 - Math.exp(-(wakeT ? 13 : 6) * dt));
    neck.bend((k) => {
      const j = 1 - k, flat = V(mix(3.15, HP.x, k), hill(z) + 0.24 + 0.5 * Math.exp(-k * 9) + 0.16 * Math.exp(-j * 14) + 0.025 * Math.sin(k * 12 + t * 1.9) + 0.03 * shiver * Math.sin(k * 40), z + 0.05 * Math.sin(k * 14 + (ruffle ? t * 9 : 0)) + 0.32 * Math.exp(-k * 8)); if (wake < 0.02) return flat;
      const c1 = V(2.6, g0 + 5.2, z + 0.3), c2 = V(HP.x - 0.5, HP.y + 2.6, HP.z + 0.3); return flat.lerp(V(0, 0, 0).addScaledVector(root, j * j * j).addScaledVector(c1, 3 * j * j * k).addScaledVector(c2, 3 * j * k * k).addScaledVector(HP, k * k * k), wake);
    }, (k) => mix(0.36, 0.235, cl(k * 5)) * (1 + 0.05 * Math.sin(k * 60 - t * 5) * (ruffle ? 1 : 0.2)));
    hd.position.copy(HP).add(V(0, 0.08 * breathe * (1 - wake), 0)); hd.scale.setScalar(1.35); hd.rotation.set(mix(0.12, 0.1, wake), mix(0.42, a ? 0.75 : 0, wake), mix(0.1 + 0.05 * breathe, 0.12 * Math.sin(t * 22), wake)); const yap = wake > 0.5 ? Math.abs(Math.sin(t * 12)) : 0.05 + 0.1 * Math.max(0, breathe); bill[0].rotation.x = -yap * 0.45; bill[1].rotation.x = yap * 0.6;
    const op = wake > 0.5 ? 1 : ruffle ? 0.12 : 0; ey.forEach((e) => e.open(op).size(0.65).look(0.3, 0)); br.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * mix(-0.15, 0.55, wake); });
    { const up = V(0, 0.36, -0.06).applyEuler(hd.rotation).multiplyScalar(1.35).add(hd.position); hatV.vy -= 14 * dt; hatV.y += hatV.vy * dt; if (hatV.y < 0) { hatV.y = 0; hatV.vy = 0; } hat.position.copy(up).add(V(0, hatV.y, 0)); hat.rotation.set(hd.rotation.x - 0.12, hatV.y * 6, hd.rotation.z + 0.12); hat.scale.setScalar(1.15); }
    if (!wakeT && Math.random() < dt * 1.6 && breathe > 0.7) puff(HP.x, HP.y + 0.2, HP.z + 0.9, { n: 1, col: '#ffffff', v: 0.2, up: 0.7, r: 0.1, g: -0.6, l: 1.2, puff: true });
    for (const s of st.values()) {
      const a2 = crew.a(s.p); s.tray.hide = !a2; if (!a2) { s.star.hide = true; continue; } if (s.off) { tumble(s, a2, dt); continue; }
      if (s.held) { s.ht = (s.ht || 0) + dt; s.tb = cl((s.ht - 0.1) / 2.05); } spring(s, 'back', s.held ? s.tb : 0, 170, 15, dt);
      s.px = ease(s.px, s.x, 26, dt); s.lx = laneX(s.i, s.px - s.back * 9); s.jolt = (s.jolt || 0) * Math.exp(-7 * dt); s.sq *= Math.exp(-6 * dt);
      const pct = s.px - s.back * 9, v = on(pct, s.lx + s.jolt * 0.22 * Math.sin(t * 30)), th = tilt(pct), wob = s.v > 4 ? Math.sin(t * 17 + s.i) * 0.07 * cl(s.v / 60) : 0; v.y += 0.05 + (s.held ? 0.015 * Math.sin(t * 55) * s.tb : 0); Object.assign(s.tray, { x: v.x, y: v.y, z: v.z + 0.05, rx: th * 0.85, ry: 0, rz: wob + s.jolt * 0.2 * Math.sin(t * 26), s: SZ });
      a2.root.position.set(v.x, v.y + 0.06, v.z - 0.02); a2.root.scale.set(SZ * (1 + s.sq * 0.25), SZ * (1 - s.sq * 0.3), SZ * (1 + s.sq * 0.2)); const l = crew.lean.get(s.p); if (l.back < 0.05 || s.v > 6 || s.held) { l.tx = s.v > 6 ? -0.22 : -s.back * 0.5; l.tz = wob * 2; l.back = 0.04; } a2.root.rotation.y = 0;
      if (s.v > 14 && Math.random() < dt * 34) puff(v.x + (Math.random() < 0.5 ? -0.45 : 0.45), v.y + 0.03, v.z - 0.1, { n: 2, col: ['#b4ec5e', '#ffffff', '#ff9ad0'], v: 1.3, up: 1.5, r: 0.07, puff: true, g: 3, l: 0.6 });
      if (s.v > 5) pose(s, 'slide', s.px > line - 26 ? 'shock' : 'happy'); else if (s.pose === 'slide') pose(s, 'sit', 'smug');
      if (!s.star.hide) { const h = crew.head(s.p, 0.95); s.star.x = h.x; s.star.y = h.y + 0.08 * Math.sin(t * 5); s.star.z = h.z; s.star.ry = t * 3.4; }
    }
  });
  /** honked: thrown high by the beak, then head first into the turf with both legs kicking */
  function tumble(s, a, dt) {
    const f = s.off; f.t += dt; const k = f.t; s.star.hide = true; if (k < 0.16) return;
    if (!f.go) { f.go = true; f.a = a.root.position.clone(); a.root.scale.setScalar(SZ); pose(s, 'fall', 'shock'); f.b = on(Math.max(8, Math.min(46, s.px - 34)), cl(f.a.x + (f.a.x > 0 ? -0.35 : 0.35), -3, 3)); w.bump(0.25); if (f.close) { f.b = V(cl(f.a.x * 0.7, -1.9, 1.9), hill(3.0), 3.0); crew.close(f.b.clone(), 1300, { d: 4.6, y: 1.05, in: 520 }); } }
    if (k < 1.0) { const e = (k - 0.16) / 0.84; a.root.position.lerpVectors(f.a, f.b, e); a.root.position.y += Math.sin(e * PI) * 2.0 + 1.35 * e; a.root.rotation.set(0, e * 9, 0); const l = crew.lean.get(s.p); l.tx = l.tz = 0; a.body.root.rotation.z = e * 3 * PI; Object.assign(s.tray, { x: mix(f.a.x, f.b.x - 0.8, e), y: mix(f.a.y, f.b.y + 0.12, e) + Math.sin(e * PI) * 1.3, z: mix(f.a.z, f.b.z + 0.2, e), rx: e * 13, rz: 0 }); return; }
    if (!f.down) { f.down = true; w.bump(0.2); ctx.sfx('splat', { vol: 0.5, pitch: 0.6 }); puff(f.b.x, f.b.y + 0.1, f.b.z + 0.1, { n: 26, col: ['#8a5a34', '#6cc23a', '#b98a4a', '#ff9ad0'], v: 2.6, up: 3.4, r: 0.12, puff: true, g: 7 }); pose(s, 'panic', 'dizzy'); }
    a.body.root.rotation.z = PI; a.root.rotation.set(0, 0.12 * Math.sin(k * 9), 0); a.root.position.set(f.b.x, f.b.y + 0.95 + 0.05 * Math.sin(k * 20), f.b.z);
  }
  const land = (s) => { const a = crew.a(s.p); s.off = null; if (a) { a.body.root.rotation.z = 0; a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(SZ); } s.lx = null; }, sleepy = () => { wakeT = 0; prey = null; }, dust = (s, o) => { const v = on(s.px, s.lx || 0); puff(v.x, v.y + 0.08, v.z, Object.assign({ n: 6, col: ['#b4ec5e', '#ffffff', '#ff9ad0'], v: 1.3, up: 1.5, r: 0.08, puff: true }, o)); };
  const moult = (k) => { for (let i = 0; i < k; i++) bits.toss(bits.add('feather', 4 - Math.random() * 7, hill(zOf(line)) + 0.6, zOf(line) + 0.2), (Math.random() - 0.5) * 2, 2 + Math.random(), 1, { floor: 0.1, life: 1.2 }); };
  return {
    intro() { crew.wide(900); },
    heat(k, l) { if (k === 3 && stage < 3 && w.set && w.set.hour) w.set.hour(1, 2500); stage = k; want = l; sleepy(); moult(4); for (const s of st.values()) { if (s.off) land(s); Object.assign(s, { x: 0, v: 0, px: 0, held: 0, tb: 0, ht: 0 }); s.star.hide = true; pose(s, 'sit', 'idle'); } crew.wide(450); },
    move(p, x, v) { const s = st.get(p); s.x = x; s.v = v; },
    pull(p, k) { const s = st.get(p); s.held = k ? 1 : 0; s.ht = 0; s.tb = 0; pose(s, k ? 'strain' : 'sit', k ? 'think' : 'idle'); },
    go(p) { const s = st.get(p); s.held = 0; s.sq = 0.5; pose(s, 'slide', 'happy'); dust(s, { n: 12, v: 1.8, r: 0.1 }); },
    bump(a, b) { const s = st.get(b), q = st.get(a), v = on(s.px, (s.lx + q.lx) / 2 || 0); s.sq = q.sq = 0.8; s.jolt = 1; q.jolt = 0.6; K.stars(w, V(v.x, v.y + 0.5, v.z + 0.2), { n: 7, size: 0.8 }); const x = crew.a(b), y = crew.a(a); if (x) x.face('shock'); if (y) y.face('smug'); w.bump(0.1); },
    honk(p, by, close) { const s = st.get(p), h = crew.head(p, 0.3); s.off = { t: 0, close }; prey = s; wakeT = 1; hatV.vy = 5; hatV.y = 0.05; const id = (s.id = (s.id || 0) + 1); ctx.wait(700).then(() => { if (prey === s && s.id === id) sleepy(); }, () => {}); if (close) word(ctx, h, 'HONK!', { size: 110, ms: 800 }); for (let j = 0; j < 8; j++) bits.toss(bits.add('feather', h.x, h.y, h.z + 0.3), (Math.random() - 0.5) * 5, 3 + Math.random() * 2, 1.5, { floor: 0.2 }); const b = by && crew.a(by); if (b) b.react('laugh'); },
    score(p, best) { const s = st.get(p); if (!crew.a(p) || s.off) return; pose(s, best ? 'tada' : 'sit', best ? 'happy' : 'smug'); if (best) { s.star.hide = false; s.star.pop = 1; K.stars(w, crew.head(p, 0.3), { n: 8 }); } },
    result(star) { if (star && !st.get(star).off) crew.close(star, 1000, { d: 5.8, y: 1.15, in: 300 }); },
    /** she turns over in her sleep and lies somewhere else */
    shuffle(l) { ruffle = 0.6; want = l; moult(6); for (const s of st.values()) if (!s.off && s.v < 1 && !s.held) { const a = crew.a(s.p); if (a) a.face('shock'); } },
    end(win) { sleepy(); want = 100; for (const s of st.values()) { if (s.off) land(s); s.star.hide = true; s.v = 0; pose(s, win.includes(s.p) ? 'cheer' : 'sad', win.includes(s.p) ? 'happy' : 'sad'); } if (win[0]) crew.close(win[0], 2100, { d: 5, y: 0.9, in: 600 }); },
    done() { for (const a of w.actors.values()) { a.body.root.rotation.z = 0; a.root.scale.setScalar(1); } crew.done(); },
  };
}
