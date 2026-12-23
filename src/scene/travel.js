// Camera moves between the areas of the studio, the way a broadcast would do them. The set says where things are (set.areas, sets/studio-areas.js); with an older set the camera falls back to its named shots.
//   await travel(world, 'wheel', { ms, style })   style: 'dolly' (slides, a little higher in the middle) | 'crane' (up and over) | 'whip' (a fast turn that hides a cut) | left out: the best that does not run into anybody
//   stand(world, 'wheel', players)                 puts the contestants at that area's places (do it while the camera looks elsewhere). Afterwards world.clear() and line() bring them back
import * as T from './vendor/three.js';

export const HOME = { topfive: 'board', obscure: 'board', hunted: 'chase' }; // where a studio round is played; everything else happens at the podiums
const NAMED = { podiums: 'wide', wheel: 'title', board: 'wide', chase: 'wide', gate: 'wide' };
let map = null; import('./sets/studio-areas.js').then((m) => { map = m; }, () => {});
export const wheelSpot = () => (map && map.WHEEL) || { center: [0, 0, 2.2], ry: 0, width: 3 };
export const placesAt = (name) => (map && map.PLACES && map.PLACES[name]) || null;
export const shotOf = (world, name) => { const s = world.set, a = s && s.areas && s.areas[name]; if (a) return { pos: a.pos.slice(), look: a.look.slice(), fov: a.fov, through: a.through }; const n = s && s.shots && (s.shots[NAMED[name] || name] || s.shots.wide); return n ? { pos: n.pos.slice(), look: n.look.slice(), fov: n.fov } : { pos: [0, 2.4, 11], look: [0, 1.7, 0], fov: 30 }; };
const smooth = (k) => k * k * k * (k * (k * 6 - 15) + 10), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** people and podiums: nobody's lens goes through here */
const blocked = (p) => p[2] > -1 && p[2] < 1.3 && Math.abs(p[0]) < 3.6 && p[1] < 2.7;
function arc(a, b, lift) { return (e) => { const pos = mix(a.pos, b.pos, e); pos[1] += Math.sin(Math.PI * e) * lift; return { pos, look: mix(a.look, b.look, e), fov: a.fov + (b.fov - a.fov) * e }; }; }
const clear = (f) => { for (let i = 1; i < 20; i++) if (blocked(f(i / 20).pos)) return false; return true; };
/** turn the camera about its own upright by q */
const turned = (d, q) => { const x = d.look[0] - d.pos[0], z = d.look[2] - d.pos[2], c = Math.cos(q), s = Math.sin(q); return { pos: d.pos, look: [d.pos[0] + x * c - z * s, d.look[1], d.pos[2] + x * s + z * c], fov: d.fov }; };

/** to: an area, a shot's name, or { pos, look, fov }. Resolves when the camera has arrived. The promise follows world time, so a pause holds it */
export function travel(world, to, { ms, style, wait } = {}) {
  const b = typeof to === 'string' ? shotOf(world, to) : to, c = world.pan ? world.pan.b : world.cam, a = { pos: c.pos.toArray(), look: c.look.toArray(), fov: c.fov }, far = new T.Vector3(...a.pos).distanceTo(new T.Vector3(...b.pos)); let path, f = smooth;
  if (style !== 'whip') { const tries = style === 'crane' ? [1.6 + far * 0.1, 3] : [Math.min(0.5, far * 0.06), 1.4 + far * 0.08]; path = tries.map((l) => arc(a, b, l)).find(clear); }
  if (!path) { const side = (b.look[0] - b.pos[0]) * (a.look[2] - a.pos[2]) - (b.look[2] - b.pos[2]) * (a.look[0] - a.pos[0]) > 0 ? -1 : 1, W = 1.15; f = (k) => k; ms = ms || 950; path = (k) => (k < 0.46 ? turned(a, side * W * Math.pow(k / 0.46, 3)) : turned(b, -side * W * Math.pow(1 - (k - 0.46) / 0.54, 3.4))); }
  ms = ms || Math.max(900, Math.min(2000, 700 + far * 130)); if (world.set && world.set.focus && typeof to === 'string') world.set.focus(to); world.fly(path, ms, f); return wait ? wait(ms) : new Promise((r) => { const mine = world.pan; const look = () => (world.pan !== mine || !mine ? r() : setTimeout(look, 30)); look(); });
}
/** first: who stands nearest to the thing. Returns the order they stand in */
export function stand(world, name, players, first) {
  const pl = placesAt(name); if (!pl || !world.set || !world.set.areas || world.name !== 'studio') return null; const list = players.slice(); if (first) list.sort((x, y) => (y === first) - (x === first)); world.busyLine = true; const n = list.length, spots = pl.players, off = /podiums|board|gate/.test(name) ? Math.floor((spots.length - n) / 2) : 0;
  list.forEach((p, i) => { const a = world.actor(p), s = spots[Math.min(spots.length - 1, i + off)]; if (a && s) a.put(new T.Vector3(...s.pos), s.ry).play('idle').face('idle').lookAt(null); }); return list;
}
