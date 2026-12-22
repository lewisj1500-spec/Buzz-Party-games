// Dibs!: the big foam mallet that comes down on whoever was first and wrong.
import { T } from '../world.js';

const lit = (color, o) => new T.MeshStandardMaterial({ color, roughness: 0.6, ...o });
/** returns {end()}. Wind-up, bonk after 0.24 s, a flattened contestant springs back with stars round their head */
export function bonk(ctx, p) {
  const w = ctx.world, a = w.actor(p); if (!a) return { end() {} };
  const n = w.low ? 14 : 28, pivot = new T.Group(), foam = lit('#ff3d8b'), band = lit('#ffd23e'), wood = lit('#fff2dc', { roughness: 0.45 });
  const part = (g, m, x, y = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, 0); q.castShadow = true; pivot.add(q); return q; };
  part(new T.CylinderGeometry(0.06, 0.075, 1.5, n), wood, -0.75).rotation.z = Math.PI / 2; part(new T.CylinderGeometry(0.33, 0.33, 0.72, n), foam, -1.6);
  for (const y of [-0.36, 0.36]) part(new T.CylinderGeometry(0.38, 0.38, 0.14, n), band, -1.6, y);
  const head = a.body.joints.head.getWorldPosition(new T.Vector3()), stars = new T.Group(), gold = lit('#ffd23e', { emissive: '#a86a00' }), five = new T.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.05 : 0.11, t = i * Math.PI / 5; five[i ? 'lineTo' : 'moveTo'](Math.sin(t) * r, Math.cos(t) * r); }
  const sg = new T.ExtrudeGeometry(five, { depth: 0.03, bevelEnabled: false }); for (let i = 0; i < 5; i++) { const s = new T.Mesh(sg, gold), t = i * Math.PI * 0.4; s.position.set(Math.cos(t) * 0.62, 0, Math.sin(t) * 0.5); stars.add(s); }
  pivot.position.set(head.x + 1.62, head.y + 0.95, head.z + 0.1); pivot.rotation.z = -1.25; stars.position.set(head.x, head.y + 0.95, head.z); stars.visible = false; w.add(pivot); w.add(stars);
  let t = 0, hit = false; const HIT = 0.24, squash = (s) => a.root.scale.set(1 + (1 - s) * 0.5, s, 1 + (1 - s) * 0.5);
  const off = w.tick((dt) => {
    t += dt; const u = t - HIT;
    if (u < 0) { const k = Math.max(0, (t - 0.09) / 0.15); pivot.rotation.z = -1.25 - 0.25 * Math.sin(Math.min(1, t / 0.09) * Math.PI / 2) * (1 - k) + 1.25 * k * k * k; return; }
    if (!hit) { hit = true; a.play('dizzy').face('dizzy'); w.bump(0.22); stars.visible = true; }
    pivot.rotation.z = u < 0.3 ? -0.3 * Math.sin(u / 0.3 * Math.PI) : -1.5 * Math.min(1, (u - 0.3) / 0.35); pivot.position.y = head.y + 0.95 - 0.42 * Math.exp(-u * 9) * Math.cos(u * 24) + (u > 0.5 ? (u - 0.5) * 3 : 0); pivot.visible = u < 1.2;
    squash(1 - 0.45 * Math.exp(-u * 6) * Math.cos(u * 21)); stars.rotation.y = u * 5; stars.children.forEach((s, i) => { s.rotation.y = -u * 5; s.position.y = Math.sin(u * 7 + i * 1.3) * 0.05; }); stars.position.y = head.y + 0.95 - 0.2 * Math.exp(-u * 5);
  });
  return { end() { off(); w.remove(pivot); w.remove(stars); a.root.scale.setScalar(1); if (!p.gone) a.play('idle').face('idle'); } };
}
