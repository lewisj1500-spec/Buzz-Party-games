// Camera moves between the areas of the studio, the way a broadcast would do them. The set says where things are (set.areas, sets/studio-areas.js); with an older set the camera falls back to its named shots.
//   await travel(world, 'wheel', { ms, style })   style: 'dolly' (slides, a little higher in the middle) | 'crane' (up and over) | left out: the best that does not run into anybody. Where there is no way, and where it would have to rush, it cuts (arrive)
//   arrive(world, to, ms)                          cuts there while the camera is still just coming to rest: for everything that is on the other side of the room. There is no whip any more: without blur a fast turn is a handful of single pictures
//   stand(world, 'wheel', players)                 puts the contestants at that area's places (do it while the camera looks elsewhere). Afterwards world.clear() and line() bring them back
import * as T from './vendor/three.js';
import { run } from './world.js';

export const HOME = {}; // where a studio round is played, by its id, when that is not at the podiums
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
/** b in the last metre of a crane: a cut, and what is left of the way. side: which way it comes from. The people have to stand there before it: the first picture is already the new place */
export function arrive(world, to, ms = 1500, { back = 0.7, up = 0.4, side = 0.5 } = {}) {
  const b = typeof to === 'string' ? shotOf(world, to) : to, x = b.look[0] - b.pos[0], z = b.look[2] - b.pos[2], n = Math.hypot(x, z) || 1, a = { pos: [b.pos[0] - x / n * back - z / n * side, b.pos[1] + up, b.pos[2] - z / n * back + x / n * side], look: b.look.slice(), fov: b.fov };
  if (world.set && world.set.focus && typeof to === 'string') world.set.focus(to); drift(world, a, b, ms, 1); return b;
}

/** to: an area, a shot's name, or { pos, look, fov }. Resolves when the camera has arrived. The promise follows world time, so a pause holds it */
export function travel(world, to, { ms, style, wait } = {}) {
  const b = typeof to === 'string' ? shotOf(world, to) : to, c = world.cam, a = { pos: c.pos.toArray(), look: c.look.toArray(), fov: c.fov }, far = new T.Vector3(...a.pos).distanceTo(new T.Vector3(...b.pos)), tries = style === 'crane' ? [1.6 + far * 0.1, 3] : [Math.min(0.5, far * 0.06), 1.4 + far * 0.08], path = tries.map((l) => arc(a, b, l)).find(clear);
  ms = ms || Math.max(900, Math.min(2000, 700 + far * 130)); if (world.set && world.set.focus && typeof to === 'string') world.set.focus(to); if (path) world.fly(path, ms, smooth); else arrive(world, b, ms); return wait ? wait(ms) : new Promise((r) => { const mine = world.pan; const look = () => (world.pan !== mine || !mine ? r() : setTimeout(look, 30)); look(); });
}
/** first: who stands nearest to the thing. Returns the order they stand in */
export function stand(world, name, players, first) {
  const pl = placesAt(name); if (!pl || !world.set || !world.set.areas || world.name !== 'studio') return null; const list = players.slice(); if (first) list.sort((x, y) => (y === first) - (x === first)); world.busyLine = true; const n = list.length, spots = pl.players, off = /podiums|board|gate/.test(name) ? Math.floor((spots.length - n) / 2) : 0;
  list.forEach((p, i) => { const a = world.actor(p), s = spots[Math.min(spots.length - 1, i + off)]; if (a && s) a.put(new T.Vector3(...s.pos), s.ry).play('idle').face('idle').lookAt(null); }); return list;
}

// ---------- directing a question ----------
// One question is cut like this (host/rounds/_quiz.js): the host at the lens while it is read; one unbroken, slow move towards all the contestants while they think, the same for everybody; the answer in that same picture; then one or two of them close.
/** how the picture lies behind a question: screen pixel = k * pixel + (x, y) (world.frame, used in tv/tv.js). Everything below is worked out in real screen pixels: its horizon is at y MID */
export const QUIZ = [0, 40, 1]; const K = QUIZ[2], MID = 540 * K + QUIZ[1];
const GAP = 1.15, REST = [0, 1.5, 9.5], tall = (s, d) => 2 * Math.atan(540 * K / (s * d)) * 180 / Math.PI; // s: screen pixels per metre at distance d. REST: where the set takes the camera to be on a question, and calms the room (studio.js)
/** can this moment be directed? Only at the podiums, with nothing of the round's own standing in the picture */
export const directed = (world) => !!(world.on && world.name === 'studio' && world.set && world.set.deskTop && !world.busyLine);
/** everybody, whole podiums, heads just under the answers. With fewer than five the host stands beside them and is in the picture too */
function row(n, top = 470) { const host = n < 5, half = Math.max(2.05, (n - 1) / 2 * GAP + (host ? 0.95 : 0.45)), s = Math.min(352, 948 / half), x = host ? 0.45 : 0; return { pos: [x, REST[1], REST[2]], look: [x + (host ? 0.1 : 0), 2.12 - (MID - top) / s, 0], fov: tall(s, REST[2]) }; }
let turnId = 0;
/** a cut to somebody who is glad or sorry shows it from the beginning: the jump and the sinking are over long before the picture gets there. Call it with the cut, never before */
export const fresh = (a) => { if (a && a.base && /^(cheer|sad)$/.test(a.base.name)) a.play(a.base.name, { restart: true, fade: 0, skip: a.base.name === 'cheer' ? 0.5 : 0.14 }); }; // glad: cut on the way up. In the wide picture the arms were in the air a moment ago, from the very beginning they would be folded again
/** where everybody stands across the board in that picture, left to right */
export function across(n) { const r = row(n), turn = Math.atan((r.look[0] - r.pos[0]) / r.pos[2]), k = 540 * K / Math.tan(r.fov * Math.PI / 360); return Array.from({ length: n }, (_, i) => Math.round(960 + k * Math.tan(Math.atan(((i - (n - 1) / 2) * GAP - r.pos[0]) / r.pos[2]) - turn))); }
/** that picture standing still: from wherever the slow move has got to it runs out there, without a rush */
export function hold(world, n, ms = 500, top) { turnId++; world.shot(row(n, top), ms && Math.max(ms, 1400)); }
/** f puts something into the picture that was just cut to (arrive, drift) before anybody has seen it: somebody at the back who has been there all along. It runs as if the camera were still on its way to where that picture ends */
export function unseen(world, f) { const g = world.cam.goes; if (!world.on || world.pan || !g) return f(); world.pan = { b: { pos: new T.Vector3(...g.pos), look: new T.Vector3(...g.look), fov: g.fov } }; try { return f(); } finally { world.pan = null; } }
/** cut to a, then drift to b, for as long as the picture stands: it sets off gently and comes to rest gently if nothing cuts it off (settle: it is already on its way at the cut and only comes to rest; or an ease of its own). The cut has to be drawn before the drift starts: the set moves its people about on a cut only */
export function drift(world, a, b, ms, settle) { const mine = ++turnId; world.shot(a, 0); if (!world.on) return; world.cam.goes = b; /* what the set hangs up for this shot has to suit both ends of it */ let k = 0; const at = world.cam.pos.clone(), off = world.tick(() => { if (++k < 3) return; off(); if (mine !== turnId || world.pan || world.cam.pos.distanceTo(at) > 0.001) return; world.fly((e) => ({ pos: mix(a.pos, b.pos, e), look: mix(a.look, b.look, e), fov: a.fov + (b.fov - a.fov) * e }), ms, typeof settle === 'function' ? settle : settle ? run(ms, 350, ms / 2) : run(ms)); }); }
/** the long look at everybody while they think. i: which question, so that it comes from another side each time. top: the line their hair touches */
export function thinking(world, n, i, ms, top) { const h = world.set && world.set.host; if (h && h.base.name === 'ask') h.play('idle'); const b = row(n, top), from = [[-1.15, 1.12, 10.3], [0.9, 1.8, 10.4], [0, 0.95, 10.6], [-1, 1.85, 10.3]][i % 4]; drift(world, { pos: from, look: [b.look[0] - (n < 5 ? 0 : 0.06), b.look[1] + 0.02, 0], fov: b.fov }, b, ms); }
/** the host at the lens on the left, the big screen with the subject on it beside him */
export function reading(world, i, ms) {
  const s = world.set.shots.host, h = world.set.host; if (!s) return false; const c = world.shown || world.cam /* what everybody has just seen: when his line ends, tv/show.js already goes back to the picture before it */, here = !world.pan && c.pos.distanceTo(new T.Vector3(...s.pos)) < 0.05 && c.look.distanceTo(new T.Vector3(...s.look)) < 0.35 && c.fov < 36; /* he has just been talking to us: the same picture, no cut, only slowly nearer */
  if (h) h.play('ask', here ? { restart: true, fade: 0.3 } : { restart: true, fade: 0 }).face('idle'); /* done with clapping: he has something to ask */ const a = { pos: s.pos.slice(), look: [s.look[0], s.look[1] + 0.02, s.look[2]], fov: 28.4 }, b = { ...a, look: [a.look[0] + (i % 2 ? 0.012 : -0.012), a.look[1], a.look[2]], fov: here ? 28 : 27 };
  if (here) { turnId++; world.cam = { pos: c.pos.clone(), look: c.look.clone(), fov: c.fov }; world.shot(b, ms); } else drift(world, a, b, ms); return true;
}
/**
 * One contestant in front, from the hair down to the name front, below the line that stays at the top (y 180). Seen along the row, so that behind them stand some of the others, whole, and whoever is next to them on the other side is out of the picture altogether.
 * To which side: always one where another contestant stands, never only the host and the dark; where there is somebody on both, the other way than the last picture of somebody else. So no seat has the worst place, and the two at the ends are mirror images.
 * The width is worked out from who is there: never half a person. ms 0: the picture stands still. top: y of the hair, big: pixels per metre at most
 */
let flank = 1, lastOne = null;
export function closeOn(world, p, ms = 2600, top = 186, big = 620) {
  const a = world.actor(p); if (!a) return; fresh(a); const lift = world.set && world.set.lifted ? world.set.lifted(a) : 0, x = a.root.position.x, xs = [...world.actors.values()].filter((q) => q.root.visible).map((q) => q.root.position.x), end = Math.max(...xs), host = end + 1.12, others = xs.filter((q) => q > x + 0.1), right = others.concat(host), left = xs.filter((q) => q < x - 0.1), side = !left.length ? 1 : !others.length ? -1 : p === lastOne ? flank : -flank, d = 4.2, A = 0.62, c = Math.cos(A), n = Math.sin(A), next = (side > 0 ? left : right).some((q) => Math.abs(q - x) < 1.3), from = next ? -0.54 : -0.66;
  flank = side; lastOne = p;
  // half the width of the picture, in metres where the one in front stands, so that everybody behind them fits: r = how much smaller something is there, w = how far to the side it reaches (a body with its elbows; a podium, a little nearer to the lens)
  const half = Math.max(960 / big, ...(side > 0 ? right : left).map((q) => { const u = Math.abs(q - x), need = (w, back) => { const r = d / (d + back); return (w - from) * r / (1 + r) + 0.04; }; return Math.max(need(u * c + (q === host ? 0.66 : 0.42), u * n), need(u * c + 0.46 * n + 0.3, u * n - 0.46 * c)); })), s = 960 / half, y = 2.15 + lift - (MID - top) / s;
  const at = (up, more) => { const off = side * (from + half + more); return { pos: [x + off * c - side * n * d, up + lift, off * side * n + c * d], look: [x + off * c, y, off * side * n], fov: tall(s, d) }; }; { const b = at(1.28, 0), g = world.pan ? world.pan.b : world.cam.goes || world.cam, q = [].concat(g.pos.toArray ? g.pos.toArray() : g.pos); if (Math.hypot(q[0] - b.pos[0], q[1] - b.pos[1], q[2] - b.pos[2]) < 0.12 && Math.abs(g.fov / b.fov - 1) < 0.04) return; /* they are the picture already: no cut to the same one */ } if (ms) drift(world, at(1.02, 0.03), at(1.28, 0), ms); else { turnId++; world.shot(at(1.28, 0), 0); }
}
/** The same with the question and its answers still up: whoever hit the buzzer, large, the hair just under the answers and the name front in the picture */
export const choosing = (world, p, ms = 5200) => closeOn(world, p, ms, 402, 468);
/**
 * A round in which one after the other has a go, with a board over the left of the picture (up to x 870). list: the order of play; list[0] is on and stands right of the board, from the hair down to the foot of the lectern; behind them the others as they come, whole. The host is beside the camera (sets/studio.js).
 * The same picture for everybody. Who stands where changes on the cut, and so that this is a step and not a jolt the camera begins further back every time and comes up to whoever is on. ms: then a slow push while they think. false when it cannot be done here
 */
export function queue(world, list, ms = 14000) {
  const as = list.map((p) => world.actor(p)).filter(Boolean), set = world.set; if (!directed(world) || !as.length || !set.arrange) return false;
  set.arrange(as); const f = world._fr || [0, 0, 1], level = 540 * f[2] + f[1], X = 1082, d = 3.2, A = 0.73, c = Math.cos(A), n = Math.sin(A), x = as[0].root.position.x, end = as[as.length - 1].root.position.x; let s = 440;
  const fit = (w, back) => { const r = d / (d + back); s = Math.min(s, (1880 - 960 + r * (960 - X)) / (r * w)); }; for (const a of as.slice(1)) { const u = a.root.position.x - x; fit(u * c + 0.42, u * n); fit(u * c + 0.62, u * n - 0.32); }
  const off = (960 - X) / s, y = 2.15 - (level - 190) / s, at = (back, up) => ({ pos: [x + off * c - n * (d + back), y + up, off * n + c * (d + back)], look: [x + off * c, y + up * 0.4, off * n], fov: 2 * Math.atan(540 * f[2] / (s * d)) * 180 / Math.PI }), near = run(Math.min(ms, 2200), 350, 1300), slow = run(ms); drift(world, at(1.5, 0.3), at(0, 0.02), ms, (k) => 0.86 * near(Math.min(1, k * ms / Math.min(ms, 2200))) + 0.14 * slow(k)); return true;
}
// ---------- the opening ----------
/** the show's poster: everybody in a row, whole, and over their heads the big screen with its name. up: 1 = high under the lamps, where the camera comes from */
export const poster = (up = 0) => ({ pos: [-3.4 * up, 2.6 + 4.6 * up, 10.6 + 3 * up], look: [0, 2.22 + 1.2 * up, 0], fov: 24 + 9 * up });
/** One of them introduced: alone at the middle place, from the hair to the desk, right of the middle; the left half is free for the name. The same picture for everybody, only who is in it changes. alone(world) brings the others back */
export function meet(world, p, ms) {
  const a = world.actor(p), set = world.set; if (!a || !directed(world)) return false; for (const q of world.actors.values()) q.root.visible = q === a; if (set.host) set.host.root.visible = false; set.seat([a]); a.root.rotation.y = 0.22; /* half turned to the lens */
  if (a._life) Object.assign(a._life, { to: new T.Vector3(0.75, 1.95, 3.6), t: ms / 1000 + 0.5, glad: null }); /* into the lens */ const x = a.root.position.x, X = 1290, s = 940, d = 3.6, A = -0.3, c = Math.cos(A), n = Math.sin(A), off = (960 - X) / s, y = 2.15 - (540 - 140) / s, at = (back, k) => ({ pos: [x + (off + k) * c - n * (d + back), y - 0.06, (off + k) * n + c * (d + back)], look: [x + (off + k) * c, y, (off + k) * n], fov: tall(s, d) }); drift(world, at(0.16, 0.05), at(0, 0), ms); return true;
}
export function alone(world) { for (const q of world.actors.values()) q.root.visible = true; if (world.set && world.set.host) world.set.host.root.visible = true; world.line(); }
// ---------- the scores ----------
/** Where the places stand when the scores are told (set.raise): from 0 for the last to TALLEST for the first, half of it by place, so that everybody can see who is ahead of whom, and half by points. all: everybody's points → metres for one of them */
export const TALLEST = 0.98;
export function stair(v, all) { const l = [...new Set(all)].sort((a, b) => a - b), hi = l[l.length - 1], lo = l[0]; return l.length < 2 ? 0.2 : 0.06 + (TALLEST - 0.06) * (0.55 * l.indexOf(v) / (l.length - 1) + 0.45 * (v - lo) / (hi - lo)); }
/** everybody on their places, the last one's name front at the foot of the picture, the first one's hair under the line at the top. back: metres further away, the start of the slow move */
export function stairs(n, back = 0) { const half = Math.max(2.35, (n - 1) / 2 * GAP + (n < 5 ? 0.95 : 0.53)), s = Math.min(348, 948 / half), x = n < 5 ? 0.45 : 0, y = 0.79 + 506 / s; return { pos: [x - back * 0.35, 1.15, 9.5 + back], look: [x, y, 0], fov: 2 * Math.atan(540 / (s * 9.5)) * 180 / Math.PI }; }
