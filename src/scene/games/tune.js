// Tune In: columns of light that jump with every note, a big brass-horned music box, and headphones for whoever has locked in.
import { T } from '../world.js';
import { Stations, tint, gap, qpoint } from './brass.js';

function headphones(col) { // sized for the shared head: 0.28 radius around y 0.2
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: col, roughness: 0.35, emissive: col, emissiveIntensity: 0.15 }), d = new T.MeshStandardMaterial({ color: 0x20163f, roughness: 0.5 });
  const band = new T.Mesh(new T.TorusGeometry(0.34, 0.03, 8, 20, Math.PI), d); band.position.y = 0.22; g.add(band);
  for (const x of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.09, 18), m); c.rotation.z = Math.PI / 2; c.position.set(x * 0.34, 0.2, 0); g.add(c); }
  return g;
}
function gramophone() {
  const g = new T.Group(), horn = new T.Group(), brass = new T.MeshStandardMaterial({ color: 0xffb930, emissive: 0x8a4a00, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.3, side: T.DoubleSide });
  const box = new T.Mesh(new T.BoxGeometry(1.1, 0.42, 0.8), new T.MeshStandardMaterial({ color: 0x7a2bd6, roughness: 0.4 })), disc = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.04, 28), new T.MeshStandardMaterial({ color: 0x1c1030, roughness: 0.3 })), label = new T.Mesh(new T.BoxGeometry(0.3, 0.05, 0.16), new T.MeshStandardMaterial({ color: 0xff4fa0 }));
  box.position.y = 0.21; disc.position.y = 0.45; label.position.y = 0.46; disc.add(label); label.position.set(0.1, 0.01, 0); const post = new T.Mesh(new T.CylinderGeometry(0.3, 0.42, 2.2, 20), new T.MeshStandardMaterial({ color: 0xff3fa0, roughness: 0.35 })); post.position.y = -1.1; g.add(box, disc, horn, post);
  const pts = [[0.05, 0], [0.06, 0.3], [0.11, 0.55], [0.22, 0.78], [0.42, 0.95], [0.62, 1.02]].map(([x, y]) => new T.Vector2(x, y)), h = new T.Mesh(new T.LatheGeometry(pts, 12), brass); h.rotation.set(0.95, 0, 0.25); horn.position.set(-0.05, 0.5, -0.3); horn.add(h); g.add(horn);
  return { g, disc, horn };
}
/** woolly earmuffs as big as cushions */
function earmuffs() {
  const g = new T.Group(), wool = new T.MeshStandardMaterial({ color: 0xff5fb0, roughness: 1, flatShading: true }), band = new T.Mesh(new T.TorusGeometry(0.42, 0.045, 8, 22, Math.PI), new T.MeshStandardMaterial({ color: 0xffc930, roughness: 0.3, metalness: 0.4 })); band.position.y = 0.24; g.add(band);
  for (const x of [-1, 1]) { const m = new T.Mesh(new T.IcosahedronGeometry(0.23, 2), wool), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * Math.sin(p.getX(i) * 60) * Math.cos(p.getY(i) * 55 + p.getZ(i) * 50); p.setXYZ(i, p.getX(i) * k * 0.72, p.getY(i) * k, p.getZ(i) * k); } m.geometry.computeVertexNormals(); m.position.set(x * 0.44, 0.2, 0.02); m.castShadow = true; g.add(m); }
  return g;
}
export function floor(ctx) {
  const w = ctx.world, s = new Stations(ctx, () => ({ hop: 0 })), col = s.bunch(new T.BoxGeometry(0.1, 1, 0.1), new T.MeshBasicMaterial({ toneMapped: false }), 20), dark = new T.Color(0x3a1d8a);
  // a crotchet as one flat shape
  const sh = new T.Shape(); sh.absellipse(0, 0, 0.13, 0.095, 0, Math.PI * 2, false, 0.35); const head = new T.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false, curveSegments: 8 }), stem = new T.BoxGeometry(0.035, 0.42, 0.05), flag = new T.BoxGeometry(0.17, 0.06, 0.05);
  const nm = new T.MeshStandardMaterial({ roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.25 }), parts = [s.bunch(head, nm, 60), s.bunch(stem, nm, 60), s.bunch(flag, nm, 60)], COL = [0xff4f6d, 0x35d0c8, 0xffd23a, 0xff9de0].map((c) => new T.Color(c));
  const box = gramophone(); s.root.add(box.g); let kick = 0, spin = false, pitch = 0.5; const notes = [];
  w.tick((dt) => { kick *= Math.exp(-9 * dt); if (spin) box.disc.rotation.y -= dt * 4; box.horn.scale.setScalar(1 + kick * 0.18); box.g.rotation.z = kick * 0.05 * Math.sin(pitch * 20); });
  s.each((p, a, st, i, dt, t) => {
    if (!st.col) { st.col = tint(p, 0.05); st.c = [0, 1, 2, 3].map(() => new T.Color()); st.h = [0, 0, 0, 0]; } const b = a.root.position, m = gap(ctx), n = ctx.players.length;
    for (let j = 0; j < 4; j++) { const at = (i * 4 + j + 0.5) / (n * 4), near = Math.max(0, 1 - Math.abs(at - pitch) * 2.2), want = 0.75 + 0.12 * Math.sin(t * 5 + i * 4 + j) + Math.min(1, kick) * (0.25 + near * 0.95); st.h[j] += (want - st.h[j]) * Math.min(1, dt * (want > st.h[j] ? 22 : 7)); col.put(b.x + (j - 1.5) * m * 0.25, 0.2 + st.h[j] / 2, -0.75, { sy: st.h[j], sx: Math.min(1.4, m), c: st.c[j].copy(dark).lerp(st.col, Math.min(1, 0.1 + (st.h[j] - 0.5) * 0.8)) }); }
    if (i) return; for (let k = notes.length - 1; k >= 0; k--) { const n = notes[k]; n.t += dt; if (n.t > 2.4) { notes.splice(k, 1); continue; } const x = n.x + n.vx * n.t, y = n.y + n.t * 0.9 + Math.sin(n.t * 5) * 0.06, z = n.z + n.t * 0.5, sc = Math.min(1, n.t * 6) * Math.min(1, (2.4 - n.t) * 2) * 0.95; const o = { c: COL[n.c], s: sc }; parts[0].put(x, y, z, o); parts[1].put(x + 0.11 * sc, y + 0.2 * sc, z + 0.02, o); if (n.c % 2) parts[2].put(x + 0.18 * sc, y + 0.38 * sc, z + 0.02, o); }
  });
  return {
    /** stand the music box in the free corner beside the answers */
    place() { const v = qpoint(w, 1330, 612, -1.6); box.g.position.copy(v); box.g.rotation.y = 0.2; box.g.scale.setScalar(0.76); },
    spin(on) { spin = on; },
    /** v: 0 low - 1 high */
    note(v, long) { kick = long ? 1 : 0.7; pitch = v; const h = box.g.position; notes.push({ t: 0, x: h.x - 0.1, y: h.y + 1 + v * 0.5, z: h.z + 0.6, vx: (v - 0.5) * 1.6, c: Math.min(3, Math.floor(v * 4)) }); if (notes.length > 55) notes.shift(); },
    muff(p, on) { const a = w.actor(p); if (a) a.hold(on ? earmuffs() : null, 'head'); },
    listen(p, on) { const a = w.actor(p); if (a) a.hold(on ? headphones(p.color) : null, 'head'); },
  };
}
