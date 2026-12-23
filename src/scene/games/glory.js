// The end of the show: the podiums are gone, the winner stands in the middle on a lit round stage with the trophy, everybody else claps from the sides, gold paper comes down, the camera closes in.
import { T } from '../world.js';
import { part, melt } from '../sets/studio-geo.js';
import { bulbs } from '../sets/studio-wall.js';
import { confetti } from '../sets/studio-lights.js';
import { crownOn } from './finale.js';

const BRASS = '#c8924a', PALE = '#f0c67c', WOOD = '#4a2c18', NAVY = '#14264a', PI = Math.PI, Z = 0.4, TOP = 0.58;
const V2 = (a) => a.map(([x, y]) => new T.Vector2(x, y)), mesh = (l) => { const g = melt(l); g.userData.shared = false; return g; };
const metal = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.8, emissive: 0x6a4210, emissiveIntensity: 0.35, envMapIntensity: 1.4 }), lacquer = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.2 });
/** the Golden Buzzer: a brass bowl with two handles, and in it the red button everybody has been hitting all evening */
export function trophy() {
  const g = new T.Group(), cup = [part(new T.LatheGeometry(V2([[0.001, 0.1], [0.12, 0.1], [0.13, 0.13], [0.05, 0.18], [0.035, 0.25], [0.05, 0.29], [0.13, 0.35], [0.185, 0.45], [0.2, 0.56], [0.215, 0.57], [0.215, 0.59], [0.19, 0.59]]), 40), '#e8b04a')];
  for (const s of [-1, 1]) cup.push(part(new T.TorusGeometry(0.085, 0.017, 10, 24, PI * 1.25), '#e8b04a', { p: [s * 0.2, 0.47, 0], r: [0, s > 0 ? 0 : PI, -PI * 0.62] }));
  g.add(new T.Mesh(mesh(cup), metal()), new T.Mesh(mesh([part(new T.CylinderGeometry(0.14, 0.16, 0.1, 32), WOOD, { p: [0, 0.05, 0] }), part(new T.SphereGeometry(0.17, 32, 16, 0, PI * 2, 0, PI / 2), '#e2231c', { p: [0, 0.575, 0], s: [1, 0.72, 1] })]), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0.05, emissive: 0x500500, emissiveIntensity: 0.5 }))); return g;
}
/** ctx: RoundCtx, winners: players on the stage, rest: the others, best first. → { near, wide }: camera places */
export function glory(ctx, winners, rest) {
  const w = ctx.world, set = w.set, low = w.low, n = winners.length, R = 0.86 + (n - 1) * 0.46, hall = new T.Group(); w.busyLine = true; if (set.seat) set.seat([]); if (set.say) { set.say(n === 1 ? winners[0].name : ' '); hall.addEventListener('removed', () => set.say()); } w.add(hall); hall.position.z = Z;
  const drum = (r, y, h, c) => part(new T.CylinderGeometry(r, r, h, 72), c, { p: [0, y + h / 2, 0] }), hoop = (r, y) => part(new T.TorusGeometry(r, 0.022, 10, 96), BRASS, { p: [0, y, 0], r: [PI / 2, 0, 0] });
  const base = new T.Mesh(mesh([drum(R + 0.42, 0, 0.26, WOOD), drum(R, 0.26, TOP - 0.26, NAVY)]), lacquer()), rims = new T.Mesh(mesh([hoop(R + 0.42, 0.26), hoop(R + 0.42, 0.03), hoop(R, TOP), hoop(R, 0.29)]), metal()); base.receiveShadow = base.castShadow = true; hall.add(base, rims);
  const U = { uT: { value: 0 }, uUp: { value: 1 }, uCalm: { value: 0 }, uDim: { value: 1 }, uPx: { value: 540 } }, B = [], ring = (r, y, k) => { for (let i = 0; i < k; i++) { const a = (i / (k - 1) - 0.5) * PI * 1.1; B.push([Math.sin(a) * r, y, Math.cos(a) * r, 0.24, '#ffd9a0', i * 0.7, 4]); } }; ring(R + 0.44, 0.15, 25 + n * 6); ring(R + 0.02, 0.42, 19 + n * 5); hall.add(bulbs(B, U));
  winners.forEach((p, i) => { const a = w.actor(p); if (!a) return; a.put(new T.Vector3((i - (n - 1) / 2) * 0.98, TOP, Z), 0).play('cheer').face('happy').lookAt(null); a.root.scale.setScalar(1); crownOn(w, a, 0.6); let u = 0; w.tick((dt) => { const was = u; u += dt; if (was < 3 && u >= 3) a.play('dance'); }); });
  // the others and the presenter: alternately left and right, the runner-up nearest, turned towards the stage. The trophy has the left side of the stage, the presenter the right
  const at = (i) => { const sd = i % 2 ? 1 : -1, k = i >> 1; return { x: sd * (R + 1.02 + k * 0.84), z: Z - 0.05 + k * 0.4, ry: -sd * (0.5 + k * 0.12) }; }, crowd = rest.slice(); crowd.splice(Math.min(1, crowd.length), 0, null);
  const host = set.host, home = host && host.root.parent, stand = new T.Group(); crowd.forEach((p, i) => { const o = at(crowd.length === 1 ? 1 : i); if (!p) { stand.userData.at = o; return; } const a = w.actor(p); if (a) a.put(new T.Vector3(o.x, 0, o.z), o.ry).play('clap').face('happy').lookAt(w.actor(winners[0])); });
  if (host) { hall.add(stand); stand.add(host.root); hall.addEventListener('removed', () => { if (home) home.add(host.root); }); w.tick(() => { const o = stand.userData.at, r = host.root.position; stand.position.set(o.x - r.x, -r.y, o.z - Z - r.z); }); }
  const paper = confetti(low ? 160 : 620, [[-4.4, 0.3, 1.2, 0.2, -0.04], [4.4, 0.3, 1.2, -0.2, -0.04]]); hall.add(paper.root); let t = 0, shot = 0;
  w.tick((dt) => { const was = t; t += dt; U.uT.value = t; U.uPx.value = 540 * (w.scale || 1); for (const at of [0.7, 7.5]) if (was < at && t >= at) { paper.fire(); shot++; ctx.sfx('pop', { vol: 0.8, pitch: 0.6 }); } paper.update(dt); });
  // the trophy, on a slim pillar beside them
  const cup = trophy(); cup.scale.setScalar(1.25); cup.position.set(0.12 - R, TOP + 0.72, 0.18); cup.traverse((o) => { o.castShadow = true; }); const post = new T.Mesh(mesh([part(new T.CylinderGeometry(0.17, 0.21, 0.72, 40), NAVY, { p: [0.12 - R, TOP + 0.36, 0.18] })]), lacquer()), cap = new T.Mesh(mesh([part(new T.TorusGeometry(0.175, 0.016, 10, 48), PALE, { p: [0.12 - R, TOP + 0.715, 0.18], r: [PI / 2, 0, 0] }), part(new T.TorusGeometry(0.21, 0.016, 10, 48), PALE, { p: [0.12 - R, TOP + 0.02, 0.18], r: [PI / 2, 0, 0] })]), metal()); hall.add(cup, post, cap);
  w.tick((dt) => { cup.rotation.y += dt * 0.5; if (host && t > 5.8 && !host._claps) { host._claps = 1; host.play('clap').face('happy'); } }); if (host) host._claps = 0;
  const FROM = { pos: [1.8, 0.8, 5.9], look: [-0.1, 1.75, 0], fov: 38 }, TO = { pos: [0, 2.25, 8.8], look: [0.1, 1.9, 0], fov: 35 };
  return { hall, /** from low and close up at the winner back to the whole stage */ shoot() { w.shot(FROM, 0); const mix = (a, b, e) => a.map((v, i) => v + (b[i] - v) * e); w.fly((e) => ({ pos: mix(FROM.pos, TO.pos, e), look: mix(FROM.look, TO.look, e), fov: FROM.fov + (TO.fov - FROM.fov) * e }), 3800, (k) => k * k * (3 - 2 * k)); } };
}
