// The Last Lift: a neon lift shaft for every finalist, eight floors, and a gold landing at the top.
// Two views of the same lifts. 'close' = everybody side by side while a question is up; 'tower' = the whole climb.
import { T } from '../world.js';
import { Stations, tint } from './brass.js';

export const FLOORS = 8;
// board pixels: where feet stand in each view, and how far apart floors are in the tower view
const VIEW = { close: { y: 985, step: 0, wide: 1.1 }, tower: { y: 860, step: 71, wide: 1.5 } }, Z = 3;
const SHOT = { close: { pos: [0, 1.9, 16], look: [0, 2.29, 0], fov: 23.5 }, tower: { pos: [0, 5.2, 19.5], look: [0, 5.0, 0], fov: 42 } };
export function crownMesh() {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xffc81f, emissive: 0xa86400, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.3 }), r = new T.MeshStandardMaterial({ color: 0xff3f7a, emissive: 0x80103a, roughness: 0.2 });
  const b = new T.Mesh(new T.CylinderGeometry(0.25, 0.23, 0.12, 20, 1, true), m); m.side = T.DoubleSide; g.add(b);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = new T.Mesh(new T.ConeGeometry(0.075, 0.2, 6), m), j = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), r); c.position.set(Math.cos(a) * 0.23, 0.14, Math.sin(a) * 0.23); j.position.set(Math.cos(a) * 0.23, 0.26, Math.sin(a) * 0.23); g.add(c, j); }
  return g;
}
export function lifts(ctx) {
  const w = ctx.world; w.busyLine = true; if (w.set && w.set.seat) w.set.seat([]); const s = new Stations(ctx, () => ({ step: 0, y: 0, v: 0, glow: 0, shake: 0, double: false, win: false }));
  const glowMat = (o) => new T.MeshBasicMaterial({ toneMapped: false, ...o });
  const plate = s.bunch(new T.CylinderGeometry(0.62, 0.5, 0.2, 28), new T.MeshStandardMaterial({ roughness: 0.3 }), 12), ring = s.bunch(new T.TorusGeometry(0.62, 0.05, 8, 36), glowMat({ color: 0xffffff }), 48);
  const glass = s.bunch(new T.CylinderGeometry(0.6, 0.6, 1, 24, 1, true), new T.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false }), 12);
  const rail = s.bunch(new T.BoxGeometry(0.05, 1, 0.05), new T.MeshStandardMaterial({ roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.08 }), 24), beam = s.bunch(new T.CylinderGeometry(0.34, 0.5, 1, 20, 1, true), new T.MeshBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), 12);
  const bar = s.bunch(new T.BoxGeometry(1, 0.045, 0.05), glowMat({ color: 0xffffff }), 12), landing = s.bunch(new T.BoxGeometry(1, 0.16, 1.1), new T.MeshStandardMaterial({ color: 0xffc81f, emissive: 0xa86400, emissiveIntensity: 0.7, roughness: 0.3 }), 1), wall = s.bunch(new T.BoxGeometry(1, 1, 0.1), new T.MeshStandardMaterial({ color: 0x1b0d47, emissive: 0x160a3c, emissiveIntensity: 0.8, roughness: 0.9 }), 1);
  const spark = s.bunch(new T.OctahedronGeometry(0.07), glowMat({ color: 0xffffff }), 160), bits = [], gold = new T.Color(0xffd23a), hot = new T.Color(0xff3fa4), cool = new T.Color(0x5a3fd0), white = new T.Color(0xffffff);
  let mode = 'close';
  const spot = (i, n, floor) => { const v = VIEW[mode]; return w.point(w.slotX(i, n), v.y - v.step * floor, Z); };
  const lane = (n) => Math.abs(w.point(960 + Math.min(240, Math.floor(1860 / n)), 800, Z).x - w.point(960, 800, Z).x);
  // the set and shaft, once a frame
  w.tick((dt, t) => {
    if (mode === 'tower') {
      const l = w.point(30, 500, Z - 1.1), r = w.point(1890, 500, Z - 1.1), W = r.x - l.x, b = w.point(960, VIEW.tower.y + 10, Z - 1.1), top = w.point(960, 40, Z - 1.1); wall.put(0, (b.y + top.y) / 2, Z - 1.35, { sx: W, sy: top.y - b.y });
      for (let f = 1; f < FLOORS; f++) { const y = w.point(960, VIEW.tower.y - f * VIEW.tower.step, Z - 1.1).y, on = Math.floor(t * 5) % FLOORS === f; bar.put(0, y - 0.1, Z - 1.1, { sx: W, c: on ? hot : cool }); }
      const y = w.point(960, VIEW.tower.y - FLOORS * VIEW.tower.step, Z - 0.9).y; landing.put(0, y - 0.18, Z - 0.75, { sx: W });
    }
    for (let i = bits.length - 1; i >= 0; i--) { const o = bits[i]; o.t += dt; if (o.t > o.len) { bits.splice(i, 1); continue; } spark.put(o.x + o.vx * o.t, o.y + o.vy * o.t - 4 * o.t * o.t, o.z + 0.5, { s: (1 - o.t / o.len) * 1.6, rx: o.t * 9, ry: o.t * 7, c: o.c }); }
  });
  const pop = (st, col, n = 12) => { for (let i = 0; i < n && bits.length < 150; i++) { const a = Math.random() * 6.3; bits.push({ t: 0, len: 0.6 + Math.random() * 0.5, x: st.x, y: st.at + 0.1, z: Z, vx: Math.cos(a) * (1 + Math.random() * 1.6), vy: 1.2 + Math.random() * 2.6, c: col }); } };
  s.each((p, a, st, i, dt, t) => {
    const n = ctx.players.length; if (!st.col) st.col = tint(p, 0.12); if (!st.lit) st.lit = tint(p, 0.45);
    st.y += Math.sign(st.step - st.y) * Math.min(Math.abs(st.step - st.y), dt * (st.step > st.y ? 1.35 : 4)); st.shake *= Math.exp(-4 * dt); st.glow *= Math.exp(-2.5 * dt);
    const v = spot(i, n, st.y), size = Math.min(1, lane(n) / (VIEW[mode].wide * 1.12)), jx = Math.sin(t * 60) * st.shake * 0.09; st.x = v.x; st.at = v.y; const rising = st.step - st.y > 0.02;
    a.root.position.set(v.x + jx, v.y, v.z); a.root.rotation.y = 0;
    plate.put(v.x + jx, v.y - 0.1, v.z, { c: st.col, sx: size, sz: size }); const rc = st.double ? gold : rising || st.glow > 0.15 ? white : st.lit; ring.put(v.x + jx, v.y - 0.03, v.z, { rx: Math.PI / 2, sx: size, sy: size, c: rc }); if (st.double) ring.put(v.x + jx, v.y - 0.17 + Math.sin(t * 10) * 0.03, v.z, { rx: Math.PI / 2, sx: size * 1.08, sy: size * 1.08, c: hot });
    if (mode === 'close') { ring.put(v.x + jx, v.y + 0.57, v.z, { rx: Math.PI / 2, sx: size, sy: size, c: rc }); if (st.double) ring.put(v.x + jx, v.y + 0.72 + Math.sin(t * 10) * 0.05, v.z, { rx: Math.PI / 2, sx: size, sy: size, c: gold }); }
    glass.put(v.x + jx, v.y + 1.02, v.z, { sx: size, sz: size, sy: 2.05 });
    if (mode === 'tower') { const lo = w.point(960, VIEW.tower.y + 20, Z).y, hi = w.point(960, VIEW.tower.y - FLOORS * VIEW.tower.step, Z).y; for (const k of [-1, 1]) rail.put(v.x + k * 0.66 * size, (lo + hi) / 2, Z - 0.55, { sy: hi - lo, c: st.col }); if (v.y - lo > 0.15) beam.put(v.x, (lo + v.y - 0.2) / 2, Z, { c: st.lit, sx: size * (rising ? 1.15 : 0.8), sz: size * 0.8, sy: Math.max(0.05, v.y - 0.2 - lo) }); } else beam.put(v.x, v.y - 0.75, Z, { c: st.lit, sx: size, sz: size, sy: 1.1 });
    if (rising && Math.random() < dt * 14) pop(st, st.double ? gold : st.lit, 1);
  });
  return {
    /** instant cut between the two views */
    view(m, ms = 0) { mode = m; w.shot(SHOT[m], ms); },
    set(p, n) { const st = s.of(p); st.step = st.y = n; }, go(p, n) { const st = s.of(p); if (n > st.step) { st.glow = 1; pop(st, st.col, 8); } st.step = n; },
    press(p) { const st = s.of(p); st.glow = 1; pop(st, st.lit || white, 6); }, double(p, on) { const st = s.of(p); st.double = on; if (on) pop(st, gold, 14); }, jam(p) { const st = s.of(p); st.shake = 1; pop(st, hot, 5); },
    crown(p) { const a = w.actor(p), st = s.of(p), c = crownMesh(); c.position.y = 0.5; if (a) a.hold(c, 'head'); let k = 0; w.tick((dt) => { k = Math.min(1, k + dt * 1.6); c.position.y = 0.5 + (1 - k) * (1 - k) * 2.5; c.rotation.y = (1 - k) * 8; }); for (let i = 0; i < 5; i++) pop(st, [gold, hot, white, st.col, gold][i], 14); },
  };
}
