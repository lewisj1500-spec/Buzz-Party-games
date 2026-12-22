// Flag Rush: everybody has a pole. Lock in and you wave a little flag; get it right and your colours go up a notch.
import { T } from '../world.js';
import { Stations, tint, lane } from './brass.js';

export function poles(ctx, notches = 5) {
  const LOW = 0.72, HIGH = 1.52, s = new Stations(ctx, () => ({ n: 0, y: LOW, pop: 0 })), at = (n) => LOW + (HIGH - LOW) * n / notches;
  const pole = s.bunch(new T.CylinderGeometry(0.025, 0.03, 1.9, 8), new T.MeshStandardMaterial({ color: 0xf4f0ff, roughness: 0.3 }), 12), ball = s.bunch(new T.SphereGeometry(0.075, 14, 10), new T.MeshStandardMaterial({ color: 0xffc930, emissive: 0x9a5a00, emissiveIntensity: 0.6, roughness: 0.3 }), 12);
  const ring = s.bunch(new T.TorusGeometry(0.045, 0.014, 6, 12), new T.MeshStandardMaterial({ color: 0xffd23a, emissive: 0x9a6a00, emissiveIntensity: 0.6 }), 60);
  // pennant: cloth in three hinged strips, so it ripples without moving vertices
  const strip = s.bunch(new T.BoxGeometry(0.125, 1, 0.02), new T.MeshStandardMaterial({ roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.06 }), 36);
  s.each((p, a, st, i, dt, t) => {
    const { m, k } = lane(ctx), b = a.root.position, x = b.x - 0.47 * m, z = b.z + 0.3; if (!st.col) st.col = tint(p, 0.08); st.y += (at(st.n) - st.y) * Math.min(1, dt * 4.5); st.pop *= Math.exp(-3 * dt);
    pole.put(x, 0.9, z); ball.put(x, 1.88, z, { s: 1 + st.pop }); for (let j = 1; j <= notches; j++) ring.put(x, at(j), z, { rx: Math.PI / 2 });
    let px = x + 0.02, pz = z; for (let j = 0; j < 3; j++) { const w = Math.sin(t * 7 - j * 1.1 + i) * (0.35 + st.pop * 0.5); const dx = Math.cos(w) * 0.115 * k, dz = Math.sin(w) * 0.115 * k; strip.put(px + dx / 2, st.y, pz + dz / 2, { c: st.col, ry: -w, sy: 0.26 - j * 0.06, sx: k }); px += dx; pz += dz; }
  });
  const little = (p) => { const g = new T.Group(), stick = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.5, 6), new T.MeshStandardMaterial({ color: 0xffffff })), cloth = new T.Mesh(new T.BoxGeometry(0.3, 0.2, 0.015), new T.MeshStandardMaterial({ color: tint(p, 0.12), roughness: 0.6 })); stick.position.y = 0.16; cloth.position.set(0.15, 0.31, 0); g.add(stick, cloth); g.rotation.x = 0.5; return g; };
  return { hold(p, on) { const a = ctx.world.actor(p); if (a) a.hold(on ? little(p) : null, 'R'); }, up(p) { const st = s.of(p); st.n = Math.min(notches, st.n + 1); st.pop = 1; }, count: (p) => s.of(p).n };
}
