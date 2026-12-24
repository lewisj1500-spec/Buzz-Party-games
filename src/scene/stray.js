// Somebody's monkey, loose in the studio for a moment: looks into the picture behind the presenter's back, waves, looks innocent, is gone. It is the one that player will be in the jungle, in that player's colour.
//   const m = await stray(world, player); m.put(x, z, turn) · m.stroll([[x, z], …], m/s) → Promise · m.act('wave') · m.hide() · m.gone()
import * as T from './vendor/three.js';
import { whoOf } from '../shared/brand.js';

export async function stray(world, p) {
  if (!world.on || !p) return null; const mod = await import('./cast/monkey.js'), who = whoOf(p); if (mod.prepare) await mod.prepare(who, () => world.breathe());
  const b = mod.body(p.look, p), a = world.guest(b); a.root.visible = false; await world.ahead.warm(b.root, 'studio'); const V = (x, z, y = 0) => new T.Vector3(x, y, z);
  const o = { actor: a, who, put(x, z, turn = 0, y = 0, on) { if (on) { a.root.position.set(x, y, z); a.root.rotation.y = turn; } else a.put(V(x, z, y), turn).play('idle'); a.root.visible = true; return o; }, /** metres from the ground to the top of the head */ tall() { a.root.updateMatrixWorld(true); const h = a.body.joints && a.body.joints.head; return h ? h.getWorldPosition(new T.Vector3()).y - a.root.position.y + 0.2 : 1; },
    async stroll(way, speed = 1.1, run) { a.root.visible = true; for (const [x, z] of way) { const q = a.root.position, dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz); if (d < 0.02) continue; a.play(run ? 'run' : 'walk'); await a.go(V(x, z, q.y), d / speed * 1000, { ry: Math.atan2(dx, dz), ease: 'linear' }); } a.play('idle'); },
    act(name, mood) { a.react(name); if (mood) a.face(mood); return o; }, look(v) { a.lookAt(v || null); return o; }, turn(ry) { a.root.rotation.y = ry; return o; }, hide() { a.root.visible = false; return o; }, gone() { a.root.visible = false; world.scene.remove(a.root); world.guests.delete(a); world._gone.add(a.root); } };
  return o;
}
