// Tune In: a brass-horned gramophone beside the host.
import { T } from '../world.js';

function gramophone() {
  const g = new T.Group(), horn = new T.Group(), brass = new T.MeshStandardMaterial({ color: '#d0a052', roughness: 0.27, metalness: 0.95, envMapIntensity: 1.2, side: T.DoubleSide });
  const box = new T.Mesh(new T.BoxGeometry(1.1, 0.42, 0.8), new T.MeshStandardMaterial({ color: 0x3c2417, roughness: 0.36 })), disc = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.04, 28), new T.MeshStandardMaterial({ color: 0x14161c, roughness: 0.3 })), label = new T.Mesh(new T.BoxGeometry(0.3, 0.05, 0.16), new T.MeshStandardMaterial({ color: 0xb98442 }));
  box.position.y = 0.21; disc.position.y = 0.45; label.position.y = 0.46; disc.add(label); label.position.set(0.1, 0.01, 0); const post = new T.Mesh(new T.CylinderGeometry(0.3, 0.42, 2.2, 20), new T.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.35 })); post.position.y = -1.1; g.add(box, disc, horn, post);
  const rim = new T.Mesh(new T.BoxGeometry(1.16, 0.05, 0.86), brass); rim.position.y = 0.02; const lip = rim.clone(); lip.position.y = 0.4; lip.scale.set(1, 0.7, 1); g.add(rim, lip);
  // the horn opens like a flower: a smooth curve with nine soft petals
  const pts = []; for (let i = 0; i <= 26; i++) { const k = i / 26; pts.push(new T.Vector2(0.05 + 0.1 * k + 0.5 * Math.pow(k, 4.5), 1.02 * Math.sin(k * 1.45) / Math.sin(1.45))); }
  const geo = new T.LatheGeometry(pts, 72), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z), f = 1 + 0.09 * Math.max(0, (r - 0.12) / 0.5) * (Math.abs(Math.cos(Math.atan2(z, x) * 4.5)) - 0.5); q.setX(i, x * f); q.setZ(i, z * f); } geo.computeVertexNormals();
  const h = new T.Mesh(geo, brass); h.rotation.set(0.95, 0, 0.25); horn.position.set(-0.05, 0.5, -0.3); horn.add(h); g.add(horn);
  return { g, disc, horn };
}
export function floor(ctx) {
  const w = ctx.world, box = gramophone(); box.g.visible = false; w.add(box.g); let kick = 0, spin = false;
  w.tick((dt) => { if (!box.g.visible) return; kick *= Math.exp(-7 * dt); if (spin) box.disc.rotation.y -= dt * 4; box.horn.scale.setScalar(1 + kick * 0.09); });
  return {
    /** it only stands there while it has the picture: beside the host, in front of the big screen and below its words */
    show(on) {
      box.g.visible = on; const h = w.set && w.set.shots && w.set.shots.host; if (!on || !h) return; const f = new T.Vector3(h.look[0] - h.pos[0], 0, h.look[2] - h.pos[2]).normalize(), deep = 2.9, side = 0.66;
      box.g.position.set(h.pos[0] + f.x * deep - f.z * side, h.pos[1] - 0.42, h.pos[2] + f.z * deep + f.x * side); box.g.rotation.y = Math.atan2(-f.x, -f.z) - 0.35; box.g.scale.setScalar(0.37);
    },
    spin(on) { spin = on; },
    /** a note sounds, and the horn gives a little */
    note(long) { kick = long ? 1 : 0.7; },
  };
}
