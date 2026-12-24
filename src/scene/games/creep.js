// The ravine with the sleeping cat for Let It Lie, seen from low at the side: the start on the left, the fruit bowl on the right under the cat's nose.
import { T, K, V, Show } from './_craft.js';
import { Troop, Throws, closer } from './_troop.js';
import { arena } from '../sets/arena.js';
import { props, foot } from './camp.js';
export const START = -8.8, BOWL = 8.3, LANE = 2.9, CREEP_SHOT = { pos: [-0.5, 11.6, 16.2], look: [-0.5, 0.7, -0.9], fov: 35 };
const PI = Math.PI, AT = [8.2, 0.55, -3.7], /** what the ravine has standing in the way, bushes and boulders (assets/models/ravine.json) */ BUSH = [[-6.6, -2.7, 0.7], [-5.2, -0.1, 0.62], [-6.4, 2.5, 0.66], [-2.4, -1.5, 0.7], [-1.6, 1.7, 0.62], [1.3, -2.8, 0.64], [1.9, 0.1, 0.7], [1.6, 2.8, 0.66], [4.9, -1.6, 0.62], [5, 1.7, 0.66]].map(([x, z, r]) => ({ x, z, r }));
/** a plain cat until the real one is there: a body, a head and two lamps for eyes */
function plain() {
  const root = new T.Group(), fur = { c: 0xb57a32, c2: 0xe2b063, seg: 24 }, body = K.mesh([K.geo(K.ball(1, fur), { scale: [1.5, 0.62, 0.8], at: [0.5, 0.5, 0] })]), head = K.mesh([K.ball(0.62, fur)]), eye = new T.MeshBasicMaterial({ color: 0xffb52e, toneMapped: false }); head.position.set(-1.1, 0.5, 0.3); for (const z of [-0.2, 0.25]) { const e = new T.Mesh(new T.SphereGeometry(0.11, 14, 10), eye); e.position.set(-0.52, 0.16, z + 0.05); head.add(e); e.visible = false; } root.add(body, head);
  return { root, pose(n) { head.position.y = n === 'sleep' ? 0.5 : n === 'stir' ? 0.85 : 1.4; head.children.forEach((e, i) => { e.visible = n === 'awake' || (n === 'stir' && i === 0); }); }, tail() {}, dispose() {} };
}
export async function creep(ctx, m) {
  const w = ctx.world; let cat = null; const [A, make] = await Promise.all([w.on ? arena(w, 'ravine') : null, props(['banana', 'fruitbowl', 'pebble'])]); try { cat = w.on ? await (await import('./_props.js')).bigCat() : null; } catch (e) { cat = null; } if (!cat) cat = plain();
  const s = new Show(ctx, m), root = w.add(new T.Group()), j = (A && A.json) || {}, bushes = foot(j, 'bush', BUSH); cat.root.position.set(AT[0], AT[1], AT[2]); cat.root.rotation.y = 0.45; root.add(cat.root);
  if (w.on && A && !A.parts.ground && !A.floor) { root.add(K.mesh([K.box(24, 0.3, 9, { c: 0x5e5340, c2: 0x7a6b50, at: [0, -0.16, 0] }), K.box(5, 0.6, 2.4, { c: 0x5a564c, c2: 0x7d786b, round: 0.2, at: [8.4, 0.26, -3.8] })], { matte: true })); for (const b of bushes) root.add(K.mesh([K.geo(K.merge(K.parts.bush(b.r * 1.2, { seed: 3, c: 0x3a6b34, n: 14 })), { at: [b.x, 0, b.z] })], { double: true })); }
  const bowl = make.fruitbowl(); bowl.position.set(BOWL + 0.9, 0, 0); root.add(bowl); if (A) A.ground(bowl, 0.7); const fruit = new T.Group(); fruit.position.set(BOWL + 0.9, 0.62, 0); root.add(fruit);
  const line = new T.Mesh(new T.PlaneGeometry(0.1, 2 * LANE), new T.MeshBasicMaterial({ color: 0xfaf6ee, transparent: true, opacity: 0.55, depthWrite: false })); line.rotation.x = -PI / 2; line.position.set(START + 0.9, 0.02, 0); line.renderOrder = 1; root.add(line);
  // the cat's gaze lies over the path while it is awake
  const gaze = new T.Mesh(new T.PlaneGeometry(2 * -START, 2 * LANE + 0.6), new T.MeshBasicMaterial({ color: 0xffb648, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); gaze.rotation.x = -PI / 2; gaze.position.set(0.3, 0.018, 0); gaze.renderOrder = 1; root.add(gaze); let glow = 0;
  const troop = new Troop(s, m, { size: 1.15, rocks: bushes, hero: { x: [-9.4, -8.2], z: [0.2, 1.4] }, edge: 11.5, bench: { x: 5.72 - (m.ps.length - 2) * 0.775, z: -2.5, gap: 1.55 }, /* the last of them right beside the cat */ step: 'earth', ground: ['#a89a78', '#8b7d5e'], seat: (k) => ({ x: -8.6 + k * 1.7, z: LANE + 1.35, y: 0, ry: 2.6 }) }), stones = new Throws(root, () => make.pebble()).from(troop), hush = (p, on) => { const a = s.actor(p); if (a && a.body && 'hush' in a.body) a.body.hush = on; }; s.every((dt, t) => { cat.tail(t); gaze.material.opacity += (glow * 0.17 - gaze.material.opacity) * Math.min(1, dt * 12); }); w.shot(CREEP_SHOT, 0);
  return {
    troop, stones, bushes, /** the camera while the demonstration runs beside the sign */ near: closer(CREEP_SHOT, 1.5, -0.9, 0.88), cat(pose, still) { if (troop.gang) troop.gang.hush(pose !== 'sleep'); /* whoever waits is up to no good, and stops dead with everybody else */ for (const p of m.ps) hush(p, pose !== 'sleep' && (!still || still(p))); /* like statues: nothing of theirs moves that the thumb didn't move. Whoever is safe or out may shift about */ cat.pose(pose, pose === 'awake' ? 110 : 260); glow = pose === 'awake' ? 1 : 0; if (pose === 'awake') w.bump(0.18); }, nose: { x: AT[0] - 1.2, z: AT[2] + 0.6 },
    fruits(n) { while (fruit.children.length) fruit.remove(fruit.children[0]); for (let i = 0; i < n; i++) { const b = make.banana(); b.position.set(Math.cos(i * 2.1) * 0.28, 0.1 + i * 0.1, Math.sin(i * 2.1) * 0.28); b.rotation.y = i * 2.1; b.scale.setScalar(1.5); fruit.add(b); } },
    take(p) { const b = make.banana(); b.scale.setScalar(1.5); troop.carry(p, b, 1.6); }, drop(p) { troop.carry(p, null); },
    caught(b, x, z, end) { s.air.puff({ at: { x: b.sx, y: 0, z: b.sz }, n: 6, v: [-2.2, 0.8, 0], s: 1.1, size: 0.8, area: 0.3, life: 0.55, color: ['#b39a72', '#9c8459'] }); s.sparks.burst({ at: V(b.x, 0.5, b.z), n: 8, v: [-3, 2, 0], s: 2, color: ['#5d6b2c', '#7a6a42'], size: 0.045, flat: true, life: 0.5 }); troop.leap(b.p, { x0: b.sx, z0: b.sz, x1: x, z1: z, s: 0.55 + 0.03 * Math.abs(b.x - x), up: 1.6 + 0.1 * Math.abs(b.x - x), spin: 1, then: 'on', end }); },
    hush, done() { for (const p of m.ps) hush(p, false); troop.done(); s.leave(() => { if (cat.dispose) cat.dispose(); }); },
  };
}
