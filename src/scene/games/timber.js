// Five towers of painted rounds of wood in the valley of flowers, one animal wobbling on top of each. A spring mallet beside every tower knocks out the bottom round.
import { T, V, COL, CREAM, mix, cl, ease, spring, merge, solid, group, ball, cyl, ring, Bits, sparks, Crew, word, shapeGeo, K, paint } from './_b.js';

const PI = Math.PI, H0 = 0.26, SHRINK = 0.94, MORE = 1.5, SZ = 0.75, BASE = 0.2;
/** height of the round at place k (0 = bottom, may be a fraction): the next one to go is much the biggest */
const tall = (k) => H0 * Math.pow(SHRINK, Math.max(0, k)) * (k < 1 ? mix(MORE, 1, cl(k)) : 1), wide = (k) => 0.62 * Math.pow(0.965, Math.max(0, k)) * (k < 1 ? mix(1.12, 1, cl(k)) : 1);
export function scene(ctx, ps) {
  const w = ctx.world, low = w.low, crew = new Crew(ctx, ps, 0), puff = sparks(w, low ? 110 : 240), R = K.rng(4); if (w.set && w.set.dress) w.set.dress('meadow');
  const PLAY = { pos: [0, 2.3, 10], look: [0, 1.93, 0], fov: 30 }; crew.play(PLAY); w.shot({ pos: [-2.4, 1.2, 9.4], look: [0, 2.3, 0], fov: 33 }, 0);
  // ---- lawn under everything, down to the bottom of the picture
  const lawn = new T.Mesh(new T.CircleGeometry(11, 40).rotateX(-PI / 2), K.mat(0x86cf45, { matte: true, paint: 0.25 })); lawn.position.set(0, 0.012, 1.5); lawn.receiveShadow = true; w.add(lawn);
  w.add(K.many(K.parts.flower(0.2, { c: 0xffffff }), Array.from({ length: low ? 16 : 44 }, (_, i) => ({ at: [(R() - 0.5) * 9, 0.05, i % 3 ? 1.5 + R() * 1.6 : -1.2 - R() * 1.5], rot: [-0.5 + R() * 0.3, R() - 0.5, 0], scale: 0.6 + R() * 0.7, c: [0xff6fae, 0xffd23c, 0xffffff, 0xb06bff][i % 4] }))));
  // ---- a round of wood, one unit wide and one high: pale rims with year rings, painted belly, the sign let into the front
  const seg = low ? 14 : 22, belly = new T.LatheGeometry([[0.9, -0.36], [0.985, -0.3], [1.0, 0], [0.985, 0.3], [0.9, 0.36]].map((p) => new T.Vector2(p[0], p[1])), seg), kinds = {};
  const rim = (y) => [cyl(0.93, 0.93, 0.14, seg), '#f3d6a0', { p: [0, y, 0] }], year = (r) => [ring(r, 0.012, seg, 6.283, 4), '#c98f4e', { p: [0, 0.502, 0], r: [1.57, 0, 0] }];
  COL.forEach((c, i) => { kinds['b' + i] = [merge([[belly, c], rim(0.43), rim(-0.43), year(0.75), year(0.5), year(0.25)]), paint(0.35, { glow: 0.1 }), true]; kinds['s' + i] = [merge([[shapeGeo(i, 0.12, 0.05), i < 2 ? CREAM : '#210b3b']]), paint(0.35, { glow: 0.3 }), false]; });
  const bits = new Bits(w, kinds, 90);
  const stump = merge([[cyl(0.72, 0.86, BASE, low ? 18 : 32), '#8a5a34', { p: [0, BASE / 2, 0] }], [cyl(0.7, 0.72, 0.03, low ? 18 : 32), '#f0cf98', { p: [0, BASE, 0] }], [ring(0.45, 0.012, 26, 6.283, 4), '#c98f4e', { p: [0, BASE + 0.016, 0], r: [1.57, 0, 0] }], ...[0, 1, 2, 3, 4].map((i) => [ball(1, 10, 6), '#7a4c2a', { p: [Math.cos(i * 1.26 + 0.3) * 0.78, 0.04, Math.sin(i * 1.26 + 0.3) * 0.78], s: [0.24, 0.09, 0.2] }])]), wood = paint(0.7);
  const st = new Map(ps.map((p, i) => {
    const g = group(null), m = new T.Mesh(stump, wood); m.castShadow = m.receiveShadow = true; g.add(m); w.add(g);
    // the mallet: stands to the right, hits from the side
    const arm = group(g, 0.86, 0.02, 0.42); solid(arm, [[cyl(0.045, 0.055, 0.62, 10), '#e9b872', { p: [0, 0.31, 0] }], [cyl(0.16, 0.16, 0.34, 18), p.color, { p: [0, 0.6, 0], r: [0, 0, 1.57] }], [cyl(0.165, 0.165, 0.05, 18), CREAM, { p: [-0.16, 0.6, 0], r: [0, 0, 1.57] }], [cyl(0.165, 0.165, 0.05, 18), CREAM, { p: [0.16, 0.6, 0], r: [0, 0, 1.57] }]], { rough: 0.35 });
    return [p, { p, i, g, arm, hit: 9, blocks: [], off: 0, v: 0, sq: 0, sway: 0, vsway: 0, stuck: 0, grow: 0, fall: null, pose: '', y: 0 }];
  }));
  const pose = (s, n, f) => { const a = crew.a(s.p); if (!a) return; if (s.pose !== n) { s.pose = n; a.play(n); } if (f) a.face(f); };
  crew.each((a, p) => { a.quiet = true; pose(st.get(p), 'balance', 'happy'); }); let t = 0, mode = 'ready';
  const put = (it, x, y, z, r, h, rz) => { Object.assign(it.b, { x, y, z, rz, rx: 0, sx: r, sy: h, sz: r * 0.92 }); const k = h * 0.74, pz = r * 0.92 * 1.0; Object.assign(it.s, { x, y, z: z + pz, rz, rx: 0, sx: k, sy: k, sz: k * 0.7 }); };
  w.tick((dt) => {
    t += dt;
    for (const s of st.values()) {
      const a = crew.a(s.p), x = crew.x(s.p, 0); s.g.visible = !!a; s.g.position.x = x; s.blocks.forEach((b) => { b.b.hide = b.s.hide = !a; }); if (!a) continue;
      s.hit += dt; s.arm.rotation.z = s.hit < 0.07 ? mix(-0.35, 0.95, s.hit / 0.07) : mix(-0.35, 0.95, Math.exp(-(s.hit - 0.07) * 14)); s.stuck = Math.max(0, s.stuck - dt); s.sq *= Math.exp(-9 * dt);
      if (s.off > 0) { s.v += 34 * dt; s.off -= s.v * dt; if (s.off <= 0) { s.off = 0; s.sq = Math.min(1, s.v * 0.16); s.v = 0; puff(x, BASE + 0.05, 0.5, { n: 4, col: ['#f3d6a0', '#ffffff'], v: 1.6, up: 0.6, r: 0.06, wide: 1, puff: true, g: 2 }); } }
      s.grow = Math.min(1, s.grow + dt * 1.6); spring(s, 'sway', 0, 95, 5.5, dt); const n = s.blocks.length, sw = s.sway + 0.012 * Math.sin(t * 1.9 + s.i) + (s.stuck > 0 ? 0.035 * Math.sin(t * 34) : 0); let y = BASE + s.off;
      if (s.fall) { topple(s, a, x, dt); continue; } if (s.out) { flat(s, a, x, dt); continue; }
      s.blocks.forEach((b, i) => { b.k = ease(b.k, i, 17, dt); const g = cl(s.grow * 1.7 - i / Math.max(1, n) * 0.7), h = tall(b.k) * (1 - s.sq * 0.22), r = wide(b.k) * (1 + s.sq * 0.08) * (i === 0 && mode === 'go' && !s.stuck ? 1 + 0.02 * Math.sin(t * 9) : 1), lift = (1 - g) * (1 - g) * 5, c = y + h / 2 - BASE; b.b.hide = b.s.hide = g <= 0; put(b, x - sw * c * (0.35 + c * 0.35), y + h / 2 + lift, 0, r, h, sw * (0.4 + c * 0.35)); y += h; });
      const c = y - BASE, tx = x - sw * c * (0.35 + c * 0.35); s.y = y; if (!s.down) { a.root.position.set(tx, y + (1 - s.grow) * (1 - s.grow) * 4, 0); a.root.scale.set(SZ * (1 + s.sq * 0.12), SZ * (1 - s.sq * 0.16), SZ); const l = crew.lean.get(s.p); l.tz = sw * 1.3; l.back = 0.05; }
    }
  });
  /** the losers' towers go over like felled trees, animals and all */
  function topple(s, a, x, dt) {
    const f = s.fall; f.t += dt; if (f.t < 0) { s.blocks.forEach((b) => { b.b.x += 0.012 * Math.sin(t * 40 + b.k); }); return; }
    if (!f.go) { f.go = true; f.a = a.root.position.clone(); f.b = V(x + f.d * (0.2 + 0.25 * Math.random()), 0, 1.35); pose(s, 'fall', 'shock'); }
    if (f.t < 0.62) { const e = f.t / 0.62, an = f.d * -1.35 * e * e; s.blocks.forEach((b) => { if (b.y0 === undefined) { b.y0 = b.b.y; b.x0 = b.b.x; } const L = b.y0 - BASE; b.b.x = b.s.x = b.x0 - Math.sin(an) * L * 0.55; b.b.y = b.s.y = BASE + L * Math.cos(an) + 0.05; b.b.rz = b.s.rz = an; b.b.z = 0.5 * e; b.s.z = b.b.z + b.b.sz; }); a.root.position.lerpVectors(f.a, f.b, e); a.root.position.y = mix(f.a.y, 0, e * e) + Math.sin(e * PI) * 0.5; a.root.rotation.y = f.d * e * 6.283; return; }
    if (!f.down) { f.down = true; w.bump(0.16); a.root.position.copy(f.b); a.root.rotation.y = 0; pose(s, 'dizzy', 'dizzy'); puff(f.b.x, 0.1, f.b.z, { n: 14, col: ['#8fd04a', '#ffffff', '#f3d6a0'], v: 2.4, up: 1.8, r: 0.1, puff: true, g: 4 }); s.blocks.splice(0).forEach((b, i) => { bits.drop(b.s); bits.toss(b.b, f.d * (0.6 + Math.random() * 1.6), 1.4 + Math.random() * 2, 1 + Math.random() * 1.6, { floor: 0.2, life: 1 + i * 0.03 }); }); }
  }
  /** out: squashed as flat as a pancake on their own stump, under a round of wood */
  function flat(s, a, x, dt) {
    const f = s.out; f.t += dt; f.pop = Math.max(0, f.pop - dt); const up = f.pop > 0 ? Math.sin(f.pop / 0.4 * PI) : 0, e = cl(f.t / 0.2), h = f.h, sq = mix(1, 0.5, e) + 0.3 * up + (e >= 1 ? 0.05 * Math.exp(-(f.t - 0.2) * 5) * Math.sin(f.t * 30) : 0);
    a.root.visible = true; a.root.position.set(x, BASE, 0); a.root.rotation.set(0, Math.sin(t * 0.8 + s.i) * 0.2, 0); a.root.scale.set(1 + (1 - sq) * 0.75, sq, 1 + (1 - sq) * 0.6);
    if (!f.b) { const c = s.i % 4; f.b = { b: bits.add('b' + c, 0, -9, 0), s: bits.add('s' + c, 0, -9, 0) }; } const drop = f.t < 0.2 ? (0.2 - f.t) * 14 : 0, H = 0.3; put(f.b, x, BASE + h * sq + H * 0.42 + drop + up * 0.25, 0, 0.5, H, 0.05 * Math.sin(t * 1.5 + s.i) + 0.2 * up);
    if (e >= 1 && !f.hit) { f.hit = true; w.bump(0.2); ctx.sfx('splat', { player: s.p.look }); pose(s, 'idle', 'dizzy'); puff(x, BASE + 0.4, 0.5, { n: 16, col: ['#f3d6a0', '#ffffff'], v: 3, up: 1, r: 0.09, puff: true, g: 3 }); }
  }
  const clear = (s) => { s.blocks.splice(0).forEach((b) => { bits.drop(b.b); bits.drop(b.s); }); };
  return {
    intro() { crew.wide(1100); },
    /** new towers rain down, bottom first, with the animal last */
    build(race, lists) {
      mode = 'ready'; if (w.set && w.set.hour && race > 1) w.set.hour(race === 2 ? 0.5 : 1, 2500); crew.wide(350);
      for (const s of st.values()) { if (s.out) continue; clear(s); const a = crew.a(s.p); Object.assign(s, { off: 0, v: 0, sq: 0, sway: 0, vsway: 0, stuck: 0, grow: 0, fall: null, down: false }); if (a) { a.root.rotation.set(0, 0, 0); a.lookAt(null); } pose(s, 'balance', 'happy'); (lists.get(s.p) || []).forEach((c, i) => { const b = { c, k: i, b: bits.add('b' + c, 0, -9, 0), s: bits.add('s' + c, 0, -9, 0) }; s.blocks.push(b); }); }
    },
    go() { mode = 'go'; for (const s of st.values()) { if (s.out) continue; s.grow = 1; s.sq = 0.5; } },
    knock(p) {
      const s = st.get(p), b = s.blocks.shift(), a = crew.a(p); if (!b) return; s.hit = 0; const side = -1; bits.drop(b.s); bits.toss(b.b, side * (1.6 + Math.random()), 5 + Math.random(), -4 - Math.random() * 1.5, { floor: 0.2, life: 1 }); s.off += tall(b.k); s.vsway += (s.blocks.length % 2 ? 1 : -1) * 0.9;
      puff(b.b.x + 0.55, b.b.y, 0.5, { n: 7, col: [COL[b.c], '#f3d6a0', CREAM], v: 2.6, up: 1.4, r: 0.06 }); if (a) a.face(s.blocks.length < 4 ? 'smug' : 'happy'); if (!s.blocks.length) { K.stars(w, V(b.b.x, 0.9, 0.4), { n: 10 }); w.bump(0.12); }
    },
    stuck(p, ms) { const s = st.get(p), a = crew.a(p); s.hit = 0; s.stuck = ms / 1000; s.vsway += 3.4 * (Math.random() < 0.5 ? -1 : 1); if (a) a.face('shock'); const b = s.blocks[0]; if (b) K.stars(w, V(b.b.x + 0.5, b.b.y, 0.7), { n: 5, size: 0.7 }); pose(s, 'panic', 'shock'); ctx.wait(ms).then(() => { if (!s.fall && s.pose === 'panic') pose(s, 'balance', 'think'); }, () => {}); },
    /** a wrong colour: one more goes in at the bottom and the tower jumps up */
    grow(p, c) { const s = st.get(p), b = { c, k: -1, b: bits.add('b' + c, 0, -9, 0), s: bits.add('s' + c, 0, -9, 0) }; s.blocks.unshift(b); b.k = 0; s.off = 0; s.v = 0; s.sq = -0.5; },
    /** this tower is down: safe, and showing it */
    down(p) { const s = st.get(p); ctx.wait(220).then(() => { if (!s.out && !s.fall && !s.blocks.length) pose(s, 'cheer', 'happy'); }, () => {}); },
    /** lost: over it goes. out: those of them who are not coming back */
    topple(lost, out) {
      mode = 'rest'; lost.forEach((p, i) => { const s = st.get(p); s.fall = { t: -0.12 - i * 0.1, d: s.i % 2 ? 1 : -1 }; if (!s.blocks.length) pose(s, 'panic', 'shock'); });
      if (out.length) ctx.wait(880).then(() => { for (const p of out) { const s = st.get(p); clear(s); s.fall = null; const a = crew.a(p); s.out = { t: 0, pop: 0, h: 1.2 }; if (a) { a.root.scale.setScalar(1); a.root.rotation.set(0, 0, 0); a.root.position.set(crew.x(p, 0), BASE, 0); a.root.updateMatrixWorld(true); s.out.h = Math.max(0.9, crew.head(p, 0.62).y - BASE); } } if (out.length === 1) crew.close(V(crew.x(out[0], 0), BASE, 0), 750, { d: 4.2, y: 0.7, in: 160 }); }, () => {});
    },
    /** a player who is out springs up under the log for a moment */
    heckle(p) { const s = st.get(p); if (s && s.out) { s.out.pop = 0.4; puff(crew.x(p, 0), BASE + 0.7, 0.5, { n: 5, col: ['#ffffff', '#8fd04a'], v: 1.8, up: 2, r: 0.06 }); } },
    end(win) { mode = 'end'; for (const s of st.values()) { if (s.out) continue; clear(s); s.fall = null; s.down = true; const a = crew.a(s.p); if (a) { a.root.position.set(crew.x(s.p, 0), BASE, 0); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); } pose(s, win.includes(s.p) ? 'dance' : 'sad', win.includes(s.p) ? 'happy' : 'sad'); } if (win[0]) crew.close(win[0], 2100, { d: 5, y: 1.1, in: 500 }); },
    done() { for (const a of w.actors.values()) a.root.scale.setScalar(1); crew.done(); },
  };
}
