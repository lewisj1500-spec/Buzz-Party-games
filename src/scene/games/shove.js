// The round stone platform in the lagoon for Off You Go, seen from high above. Its outer rings loosen, tremble and drop into the water.
import { T, K, V, Show } from './_craft.js';
import { Troop, Throws } from './_troop.js';
import { arena } from '../sets/arena.js';
/** a little wider and lower than the other arenas, so that somebody falling off the near edge is still in the picture */
const SHOT = { pos: [0, 20.5, 15.6], look: [0, 0, 1], fov: 38 };
export const SIZE = [7, 5.8, 4.6, 3.4];
const PI = Math.PI, WET = -0.95;
const seat = (k, i) => { const q = [PI * 0.5, PI * 0.18, PI * 0.82, PI * 1.12][(k - 1) % 4]; void i; return { x: Math.cos(q) * 9.4, z: Math.sin(q) * 7.7, y: WET, ry: Math.atan2(-Math.cos(q), -Math.sin(q)) }; };

export async function lagoon(ctx, m) {
  const w = ctx.world, A = w.on ? await arena(w, 'lagoon') : null, s = new Show(ctx, m), root = w.add(new T.Group()), rings = [];
  for (let i = 0; i < 3; i++) { let g = A && A.parts['ring' + i]; if (!g) { g = K.mesh([K.cyl(SIZE[i], SIZE[i], 0.8, { c: 0x77736a, c2: 0x9a958a, at: [0, -0.4 - i * 0.002, 0], seg: 60 })]); root.add(g); } rings.push({ g, y: g.position.y, shake: 0, fall: 0, v: 0 }); }
  if (A && !A.parts.core) root.add(K.mesh([K.cyl(SIZE[3], SIZE[3], 0.8, { c: 0x8a857a, c2: 0xaaa498, at: [0, -0.39, 0], seg: 60 })]));
  const troop = new Troop(s, m, { seat, bob: 0.05 }), nut = K.ball(0.2, { c: 0x4a2f1c, c2: 0x7a5636, seg: 16 }), nuts = new Throws(root, () => { const x = new T.Mesh(nut, K.mat(0xffffff, { vc: true })); x.castShadow = true; return x; });
  const warn = new T.Mesh(new T.RingGeometry(0.01, 1, 4), new T.MeshBasicMaterial({ color: 0xb3261e, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); warn.rotation.x = -PI / 2; warn.position.y = 0.012; warn.renderOrder = 1; root.add(warn);
  const puff = (x, z, dx, dz, n = 5) => s.sparks.burst({ at: V(x, 0.12, z), n, v: [dx, 1.2, dz], s: 1, color: ['#cfc7b4', '#a79f8c'], size: 0.1, life: 0.4 }), splash = (x, z, k = 1) => K.splash(w, [x, WET, z], { size: k, n: w.low ? 8 : 16 });
  s.every((dt, t) => { for (const r of rings) { if (r.fall) { r.v += 9 * dt; r.g.position.y -= r.v * dt; r.g.rotation.x = Math.min(0.09, r.fall += dt * 0.05); if (r.g.position.y < r.y - 5) r.g.visible = false; } else if (r.shake) { r.g.position.x = Math.sin(t * 47) * 0.03; r.g.position.z = Math.cos(t * 39) * 0.03; } } if (warn.userData.on) warn.material.opacity = 0.22 + 0.2 * Math.sin(t * 9); });
  w.shot(SHOT, 0);
  return {
    troop, nuts, puff, WET, watch(list) { troop.follow(SHOT, list, 0.72); },
    shake(k) { rings[k].shake = 1; warn.geometry.dispose(); warn.geometry = new T.RingGeometry(SIZE[k + 1], SIZE[k], 72); warn.userData.on = true; },
    crumble(k) { const r = rings[k]; r.fall = 0.001; warn.userData.on = false; warn.material.opacity = 0; if (A && A.shade) A.shade.scale.setScalar(SIZE[k + 1] / SIZE[0]); w.bump(0.3); for (let j = 0; j < 9; j++) { const q = j * 0.7; s.later(260 + j * 25, () => splash(Math.cos(q) * SIZE[k], Math.sin(q) * SIZE[k], 1)); } },
    bang(a, b, x, z, dx, dz) { troop.squash(a.p, -0.2); troop.hit(b.p, a.p); s.sparks.burst({ at: V(x, 0.9, z), n: 8, v: [dx * 3, 2, dz * 3], s: 3.4, color: ['#ffffff', '#efe6d2'], size: 0.1, life: 0.3, flat: true }); w.bump(0.18); },
    sink(p, b, then, end) { const l = Math.hypot(b.sx, b.sz) || 1, r = l + 1.7, x1 = b.sx / l * r, z1 = b.sz / l * r; troop.leap(p, { x0: b.sx, z0: b.sz, x1, z1, y1: WET - 1.6, s: 0.62, up: 1, spin: 0.5, fall: true, then: 'gone', end: () => { splash(x1, z1, 1.3); if (then) troop.sit(p, then); if (end) end(); } }); },
    drop(p, x, z, end) { troop.leap(p, { x0: x, z0: z, y0: 9, x1: x, z1: z, s: 0.62, fall: true, then: 'on', end: () => { w.bump(0.12); for (let i = 0; i < 8; i++) puff(x + Math.cos(i * 0.785) * 0.6, z + Math.sin(i * 0.785) * 0.6, Math.cos(i * 0.785) * 3, Math.sin(i * 0.785) * 3, 2); if (end) end(); } }); },
    mend() { for (const r of rings) { r.g.position.set(0, r.y, 0); r.g.rotation.x = 0; r.g.visible = true; r.shake = r.fall = r.v = 0; } if (A && A.shade) A.shade.scale.setScalar(1); }, done() { this.mend(); troop.done(); if (A) A.off(); },
  };
}
