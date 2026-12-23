// Tune In: notes that fly out of a brass-horned music box, between the contestants.
import { T } from '../world.js';
import { Stations, qpoint } from './brass.js';

function gramophone() {
  const g = new T.Group(), horn = new T.Group(), brass = new T.MeshStandardMaterial({ color: 0xffb930, emissive: 0x8a4a00, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.3, side: T.DoubleSide });
  const box = new T.Mesh(new T.BoxGeometry(1.1, 0.42, 0.8), new T.MeshStandardMaterial({ color: 0x5a3820, roughness: 0.4 })), disc = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.04, 28), new T.MeshStandardMaterial({ color: 0x14161c, roughness: 0.3 })), label = new T.Mesh(new T.BoxGeometry(0.3, 0.05, 0.16), new T.MeshStandardMaterial({ color: 0xb98442 }));
  box.position.y = 0.21; disc.position.y = 0.45; label.position.y = 0.46; disc.add(label); label.position.set(0.1, 0.01, 0); const post = new T.Mesh(new T.CylinderGeometry(0.3, 0.42, 2.2, 20), new T.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.35 })); post.position.y = -1.1; g.add(box, disc, horn, post);
  const rim = new T.Mesh(new T.BoxGeometry(1.16, 0.05, 0.86), brass); rim.position.y = 0.02; const lip = rim.clone(); lip.position.y = 0.4; lip.scale.set(0.98, 0.7, 0.98); g.add(rim, lip);
  // the horn opens like a flower: a smooth curve with nine soft petals
  const pts = []; for (let i = 0; i <= 26; i++) { const k = i / 26; pts.push(new T.Vector2(0.05 + 0.1 * k + 0.5 * Math.pow(k, 4.5), 1.02 * Math.sin(k * 1.45) / Math.sin(1.45))); }
  const geo = new T.LatheGeometry(pts, 72), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z), f = 1 + 0.09 * Math.max(0, (r - 0.12) / 0.5) * (Math.abs(Math.cos(Math.atan2(z, x) * 4.5)) - 0.5); q.setX(i, x * f); q.setZ(i, z * f); } geo.computeVertexNormals();
  const h = new T.Mesh(geo, brass); h.rotation.set(0.95, 0, 0.25); horn.position.set(-0.05, 0.5, -0.3); horn.add(h); g.add(horn);
  return { g, disc, horn };
}
export function floor(ctx) {
  const w = ctx.world, s = new Stations(ctx, () => ({}));
  // a crotchet as one flat shape
  const sh = new T.Shape(); sh.absellipse(0, 0, 0.13, 0.095, 0, Math.PI * 2, false, 0.35); const head = new T.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false, curveSegments: 8 }), stem = new T.BoxGeometry(0.035, 0.42, 0.05), flag = new T.BoxGeometry(0.17, 0.06, 0.05);
  const nm = new T.MeshStandardMaterial({ roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.25 }), parts = [s.bunch(head, nm, 60), s.bunch(stem, nm, 60), s.bunch(flag, nm, 60)], COL = [0xffe2a4, 0xf4f0e8, 0xf0c67c, 0xd3a55f].map((c) => new T.Color(c));
  const box = gramophone(); s.root.add(box.g); let kick = 0, spin = false, pitch = 0.5; const notes = [];
  w.tick((dt) => { kick *= Math.exp(-9 * dt); if (spin) box.disc.rotation.y -= dt * 4; box.horn.scale.setScalar(1 + kick * 0.18); box.g.rotation.z = kick * 0.05 * Math.sin(pitch * 20); });
  s.each((p, a, st, i, dt, t) => {
    if (i) return; for (let k = notes.length - 1; k >= 0; k--) { const n = notes[k]; n.t += dt; if (n.t > 2.4) { notes.splice(k, 1); continue; } const x = n.x + n.vx * n.t, y = n.y + n.t * 0.9 + Math.sin(n.t * 5) * 0.06, z = n.z + n.t * 0.5, sc = Math.min(1, n.t * 6) * Math.min(1, (2.4 - n.t) * 2) * 0.95; const o = { c: COL[n.c], s: sc }; parts[0].put(x, y, z, o); parts[1].put(x + 0.11 * sc, y + 0.2 * sc, z + 0.02, o); if (n.c % 2) parts[2].put(x + 0.18 * sc, y + 0.38 * sc, z + 0.02, o); }
  });
  return {
    /** the music box stands between the last two contestants, under the answers */
    place() {
      const l = ctx.players.map((p) => w.actor(p)).filter(Boolean).map((a) => a.root.position.x).sort((a, b) => a - b), n = l.length, x = n > 1 ? (l[n - 1] + l[n - 2]) / 2 : (l[0] || 0) + 1.3, z = -0.9, d = (w.set && w.set.shots && w.set.shots.question) || { pos: [0, 1.9, 13] };
      box.g.position.set(d.pos[0] + (x - d.pos[0]) * (d.pos[2] - z) / d.pos[2], qpoint(w, 960, 800, z).y, z); box.g.rotation.y = 0.2; box.g.scale.setScalar(0.5);
    },
    spin(on) { spin = on; },
    /** v: 0 low - 1 high */
    note(v, long) { kick = long ? 1 : 0.7; pitch = v; const h = box.g.position; notes.push({ t: 0, x: h.x - 0.1, y: h.y + 0.6 + v * 0.4, z: h.z + 0.6, vx: (v - 0.5) * 1.6, c: Math.min(3, Math.floor(v * 4)) }); if (notes.length > 55) notes.shift(); },
  };
}
