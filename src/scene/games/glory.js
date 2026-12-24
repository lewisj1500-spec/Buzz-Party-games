// The end of the show. First the winner alone, close, on a lit round stage with the trophy, their name in lights beside them; then everybody in one picture, whole, in the order they came in: the winner in the middle with the presenter, second and third next to them. Gold paper at the start of each.
// Their names and final scores: tv/scores.js finish(), on plates at their feet (foot() says where).
import { T } from '../world.js';
import { part, melt } from '../sets/studio-geo.js';
import { bulbs } from '../sets/studio-wall.js';
import { confetti } from '../sets/studio-lights.js';
import { crownOn } from './finale.js';

const BRASS = '#c8924a', PALE = '#f0c67c', WOOD = '#4a2c18', NAVY = '#14264a', PI = Math.PI, Z = 0.4, TOP = 0.42;
const P = new T.Vector3(), V2 = (a) => a.map(([x, y]) => new T.Vector2(x, y)), mesh = (l) => { const g = melt(l); g.userData.shared = false; return g; };
const metal = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.8, emissive: 0x6a4210, emissiveIntensity: 0.35, envMapIntensity: 1.4 }), lacquer = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.2 });
/** the Golden Buzzer: a brass bowl with two handles, and in it the red button everybody has been hitting all evening */
export function trophy() {
  const g = new T.Group(), cup = [part(new T.LatheGeometry(V2([[0.001, 0.1], [0.12, 0.1], [0.13, 0.13], [0.05, 0.18], [0.035, 0.25], [0.05, 0.29], [0.13, 0.35], [0.185, 0.45], [0.2, 0.56], [0.215, 0.57], [0.215, 0.59], [0.19, 0.59]]), 40), '#e8b04a')];
  for (const s of [-1, 1]) cup.push(part(new T.TorusGeometry(0.085, 0.017, 10, 24, PI * 1.25), '#e8b04a', { p: [s * 0.2, 0.47, 0], r: [0, s > 0 ? 0 : PI, -PI * 0.62] }));
  g.add(new T.Mesh(mesh(cup), metal()), new T.Mesh(mesh([part(new T.CylinderGeometry(0.14, 0.16, 0.1, 32), WOOD, { p: [0, 0.05, 0] }), part(new T.SphereGeometry(0.17, 32, 16, 0, PI * 2, 0, PI / 2), '#e2231c', { p: [0, 0.575, 0], s: [1, 0.72, 1] })]), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0.05, emissive: 0x500500, emissiveIntensity: 0.5 }))); return g;
}
/** ctx: RoundCtx, winners: players on the stage, rest: the others, best first. → { hero(): the winner alone, all(): everybody, spot(p): the light on one of them, or nobody, foot(p): where they stand, on the screen } */
export function glory(ctx, winners, rest) {
  const w = ctx.world, set = w.set, low = w.low, n = winners.length, R = 0.86 + (n - 1) * 0.46 /* the trophy stands that far to the left, the presenter to the right */, RS = R + 0.3, hall = new T.Group(); w.busyLine = true; if (set.seat) set.seat([]); const says = (t) => { if (set.say) set.say(t); }; hall.addEventListener('removed', () => says()); w.add(hall); hall.position.z = Z;
  const drum = (r, y, h, c) => part(new T.CylinderGeometry(r, r, h, 72), c, { p: [0, y + h / 2, 0] }), hoop = (r, y) => part(new T.TorusGeometry(r, 0.022, 10, 96), BRASS, { p: [0, y, 0], r: [PI / 2, 0, 0] });
  const base = new T.Mesh(mesh([drum(RS + 0.34, 0, 0.26, WOOD), drum(RS, 0.26, TOP - 0.26, NAVY)]), lacquer()), rims = new T.Mesh(mesh([hoop(RS + 0.34, 0.26), hoop(RS + 0.34, 0.03), hoop(RS, TOP), hoop(RS, 0.275)]), metal()); base.receiveShadow = base.castShadow = true; hall.add(base, rims);
  const U = { uT: { value: 0 }, uUp: { value: 1 }, uCalm: { value: 0 }, uDim: { value: 1 }, uPx: { value: 540 } }, B = [], ring = (r, y, k) => { for (let i = 0; i < k; i++) { const a = (i / (k - 1) - 0.5) * PI * 1.1; B.push([Math.sin(a) * r, y, Math.cos(a) * r, 0.24, '#ffd9a0', i * 0.7, 4]); } }; ring(RS + 0.36, 0.15, 27 + n * 6); ring(RS + 0.02, 0.345, 23 + n * 5); hall.add(bulbs(B, U));
  winners.forEach((p, i) => { const a = w.actor(p); if (!a) return; a.put(new T.Vector3((i - (n - 1) / 2) * 0.98, TOP, Z), 0).face('happy').lookAt(null); a.root.scale.setScalar(1); crownOn(w, a, 0.6); a.react('win', n === 1 ? { touch: { R: () => hall.localToWorld(P.set(0.06 - R, TOP + 1.46, -0.03)) } } : {}); }); // the crown, and one last time on the button; then waving, for as long as it takes
  // the others: alternately left and right, the runner-up nearest, turned towards the stage. The presenter stands on it, a step behind the winner; with only one other he is that one's counterpart on the floor, or the right side would be empty
  const SIDE = RS + 0.6, NEXT = 0.84; let wide = 0; rest.forEach((p, i) => { const sd = i % 2 ? 1 : -1, k = i >> 1, x = sd * (SIDE + k * NEXT), a = w.actor(p); wide = Math.max(wide, Math.abs(x)); if (a) a.put(new T.Vector3(x, 0, Z - 0.05 + k * 0.3), -sd * (0.34 + k * 0.08)).play('clap').face('happy').lookAt(w.actor(winners[0])); });
  const host = set.host, home = host && host.root.parent, stand = new T.Group(); let hx = 0, hy = 0, hz = 0, cs = 1, sn = 0; const place = (x, y, z, turn = 0) => { hx = x; hy = y; hz = z; cs = Math.cos(turn); sn = Math.sin(turn); stand.rotation.y = turn; }; if (rest.length === 1) place(SIDE, 0, Z - 0.05, -0.34); else place(R, TOP, -0.16);
  const away = (v) => { for (const p of rest) { const a = w.actor(p); if (a) a.root.visible = !v; } stand.visible = !v; }; hall.addEventListener('removed', () => away(false));
  if (host) { hall.add(stand); stand.add(host.root); hall.addEventListener('removed', () => { if (home) home.add(host.root); }); w.tick(() => { const r = host.root.position; stand.position.set(hx - r.x * cs - r.z * sn, hy - r.y, hz + r.x * sn - r.z * cs); }); }
  const paper = confetti(low ? 140 : 480, [[-3.6, 0.3, -0.9, 0.3, 0, 0.34], [3.6, 0.3, -0.9, -0.3, 0, 0.34], [-3.4, 0.3, -1.8, 0.22, 0, 0.5], [3.4, 0.3, -1.8, -0.22, 0, 0.5]]); hall.add(paper.root); let t = 0;
  w.tick((dt) => { const was = t; t += dt; U.uT.value = t; U.uPx.value = 540 * (w.scale || 1); if (was < 0.7 && t >= 0.7) { paper.fire(0.45); /* the name behind them stays readable */ ctx.sfx('pop', { vol: 0.8, pitch: 0.6 }); } paper.update(dt); });
  // the trophy, on a slim pillar beside them
  const cup = trophy(); cup.scale.setScalar(1.25); cup.position.set(-R, TOP + 0.6, -0.06); cup.traverse((o) => { o.castShadow = true; }); const post = new T.Mesh(mesh([part(new T.CylinderGeometry(0.17, 0.21, 0.76, 40), NAVY, { p: [-R, TOP + 0.22, -0.06] })]), lacquer()), cap = new T.Mesh(mesh([part(new T.TorusGeometry(0.175, 0.016, 10, 48), PALE, { p: [-R, TOP + 0.595, -0.06], r: [PI / 2, 0, 0] }), part(new T.TorusGeometry(0.21, 0.016, 10, 48), PALE, { p: [-R, TOP + 0.02, -0.06], r: [PI / 2, 0, 0] })]), metal()); hall.add(cup, post, cap); if (set.chaos && set.chaos.toast) set.chaos.toast(cup); /* somebody has been drinking out of it */
  w.tick((dt) => { cup.rotation.y += dt * 0.5; if (host && t > 5.8 && !host._claps) { host._claps = 1; host.play('clap').face('happy'); } }); if (host) host._claps = 0;
  const line = (a, b, ms, ease) => { const mix = (p, q, e) => p.map((v, i) => v + (q[i] - v) * e); w.shot(a, 0); w.fly((e) => ({ pos: mix(a.pos, b.pos, e), look: mix(a.look, b.look, e), fov: a.fov + (b.fov - a.fov) * e }), ms, ease || ((k) => k * (1.3 - 0.3 * k))); };
  const lens = (s, d) => 2 * Math.atan(540 / (s * d)) * 180 / PI, V = new T.Vector3();
  return {
    hall,
    /** one long move from low down up to them: the winner on the left, the screen with the name on the right. s: pixels to a metre at the winner */
    hero(name, sum) {
      away(true); says(n < 3 ? name + '\n' + sum : ' '); const k = 1 + (n - 1) * 0.24, X = 1.8, SX = n < 3 ? 700 : 960;
      const shot = (s, up, mid, d) => { const f = s * Math.hypot(X, d), t = Math.atan2(X, d) - Math.atan((960 - SX) / f); return { pos: [X, up, Z + d], look: [X - Math.sin(t) * d, mid, Z + d - Math.cos(t) * d], fov: lens(f, 1) }; };
      line(shot(400 / k, 0.62, 1.42, 6), shot(575 / k, 1.2, 1.42 + 0.4 / k, 5.4), 4300, (q) => q * q * (3 - 2 * q));
    },
    /** everybody, feet to crown */
    all() { away(false); says(); paper.fire(); ctx.sfx('pop', { vol: 0.8, pitch: 0.6 }); const half = Math.max(2.4, wide + 0.64), s = Math.min(328, 960 / half), y = 540 / s - 0.34, d = 8.6; line({ pos: [0.5, 0.95, d + Z + 0.8], look: [0, y + 0.05, Z], fov: lens(s, d) }, { pos: [0, 1.45, d + Z], look: [0, y, Z], fov: lens(s, d) }, 5000); },
    /** for the goodbye (tv/farewell.js). place(x, y, z): the presenter somewhere else, in the hall's own metres · alone(true): the others have gone home · how far the stage goes to the left and right, and everybody */ place, alone(v) { for (const p of rest) { const a = w.actor(p); if (a) { a.root.visible = !v; if (v) a.play('idle'); /* or their clapping is still heard */ } } }, R, RS: RS + 0.34, Z, TOP, wide: Math.max(RS + 0.4, wide + 0.55, rest.length === 1 ? SIDE + 0.55 : 0),
    spot(p) { const a = p && w.actor(p); if (a && set.cue) set.cue('spot', { x: a.root.position.x, z: a.root.position.z, ms: 60000 }); else if (set.cue) set.cue('lights'); },
    foot(p) { const a = w.actor(p); return a ? w.project(V.copy(a.root.position).setY(0)) : { x: -999, y: 0 }; },
  };
}
