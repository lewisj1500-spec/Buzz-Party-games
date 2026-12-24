// Two clearings of the same size: the hollow tree where the hornets live (Hornets: a nest full of them, passed on by touch) and the monkeys' own store with five homes (Banana Bandits: carry, bank and steal).
import { T, K, V, Show, ease, glow } from './_craft.js';
import { Troop, Throws, mark, closer } from './_troop.js';
import { PLAYER_LOOKS, PLAYER_SIGNS } from '../../shared/brand.js';
import { arena, ARENA_SHOT } from '../sets/arena.js';
export const W = 10.5, D = 6.1, HOMES = [[-9, -4.6], [9, 4.4], [9, -4.6], [-9, 4.4], [0, -5.2]];
const NESTS = { 2: [0, 1], 3: [3, 1, 4], 4: [0, 1, 2, 3], 5: [0, 1, 2, 3, 4] };
const PI = Math.PI, EARTH = ['#a08a66', '#83704f'], ROCKS = [{ x: -4.6, z: -0.6, r: 1.1 }, { x: 4.6, z: -0.8, r: 1.1 }, { x: -1.9, z: 3.2, r: 0.8 }, { x: 2.2, z: 3.1, r: 0.8 }];
/** footprints from the arena's notes, whatever they were filed under */
export const foot = (j, kind, plan) => { const many = j[kind + 's'] || j[kind + 'es'], l = Array.isArray(many) ? many : Object.keys(j).filter((k) => k.indexOf(kind) === 0 && j[k] && typeof j[k] === 'object').map((k) => j[k]); const o = l.map((e) => ({ x: e.x, z: e.z, r: e.r || e.radius })).filter((e) => e.r && isFinite(e.x + e.z)); return o.length ? o : plan; };
/** a detailed prop from Blender, or a plain stand-in when it cannot be loaded. Gives back a maker of copies */
export async function props(names) {
  let M = null; try { M = await import('./_props.js'); } catch (e) { M = null; } const out = {};
  await Promise.all(names.map(async (n) => { let o = null; if (M) try { o = await M.prop(n); } catch (e) { o = null; } if (!o) { const c = { nest: 0xb89a6a, skin: 0xe0b52e, banana: 0xe0b52e, gold: 0xe8b84a, bunch: 0xd8ac2c, pebble: 0x8b8a84, fruitbowl: 0xa9552f }[n] || 0x999999, r = { nest: 0.36, skin: 0.2, banana: 0.16, pebble: 0.1, fruitbowl: 0.5 }[n] || 0.25; o = K.mesh([K.ball(r, { c, seg: 16 })]); } out[n] = () => o.clone(true); })); return out;
}
/** those who are out of Pass It On stand between the roots of the hollow tree, facing us and the field: seen all the time, and in nobody's way */
const perch = (k) => { const x = [-3.4, 3.1, -5.3, 5][(k - 1) % 4]; return { x, z: -D - 1.1, y: 0, ry: x < 0 ? 0.25 : -0.25 }; };
/** seats outside the clearing for those who are out */
const seat = (k) => ({ x: [-3.4, 3.4, -6.8, 6.8][(k - 1) % 4], z: D + 1.2, y: 0, ry: PI });
async function clearing(ctx, m, place, names, o = {}) {
  const w = ctx.world, [A, make] = await Promise.all([w.on ? arena(w, place) : null, props(names)]), s = new Show(ctx, m), root = w.add(new T.Group()), rocks = foot((A && A.json) || {}, 'rock', ROCKS);
  if (w.on && A && !A.floor && !A.parts.ground) { const f = K.mesh([K.box(24, 0.3, 14, { c: 0x6f5b40, c2: 0x84704f, at: [0, -0.16, 0] })], { matte: true }); root.add(f); for (const r of rocks) root.add(K.mesh([K.ball(r.r, { c: 0x6d6a5c, c2: 0x8a877a, seg: 20, at: [r.x, 0.2, r.z] })], { matte: true })); }
  const troop = new Troop(s, m, { seat, size: 1.72, step: 'earth', ground: EARTH, rocks, hidden: true, ...o }); const shot = (A && A.shot) || ARENA_SHOT; w.shot(shot, 0); return { w, A, make, s, root, rocks, troop, shot };
}

/** The fuse: a dark groove in the ground round whoever has the nest. From the side nearest to us on, clockwise, it fills with embers; when they meet there, where nobody stands in front of it, the nest bursts. It is the true time that is left, never a guess: whoever holds
 *  the nest can plan their last second, and nobody goes out without having seen it come. Ember, none of the five colours, so that nobody takes it for a player's ring */
const R0 = 1.2, R1 = 1.54, STEPS = 160; let GROOVE = null; const fuse = () => {
  if (!GROOVE) { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), k = R0 / R1; for (let j = 0, i = 0; j < n; j++) for (let q = 0; q < n; q++, i += 4) { const r = Math.hypot((q + 0.5) / n * 2 - 1, (j + 0.5) / n * 2 - 1); im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * Math.max(0, Math.min(1, (r - k) / 0.03, (0.99 - r) / 0.03)); } g.putImageData(im, 0, 0); GROOVE = new T.CanvasTexture(c); GROOVE.anisotropy = 4; GROOVE.userData.shared = true; }
  const o = new T.Group(), ring = (color, a, order) => { const x = new T.Mesh(new T.RingGeometry(R0, R1, STEPS, 1, -PI / 2, 2 * PI).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: GROOVE, color, transparent: true, opacity: a, depthWrite: false, toneMapped: false })); x.renderOrder = order; o.add(x); return x; }, bed = ring(0x140b06, 0.72, 2), fire = ring(0xe0611c, 1, 3), tip = glow('#ffb054', 1.1, 0.9), A = new T.Color(0xc9541a), B = new T.Color(0xffa23a); bed.position.y = 0.033; fire.position.y = 0.036; tip.position.y = 0.12; tip.renderOrder = 4; o.add(tip);
  /** u: how much of the time has gone, 0 to 1 */
  return { o, set(u) { const n = Math.round(STEPS * u), q = -PI / 2 - 2 * PI * u, r = (R0 + R1) / 2; fire.geometry.setDrawRange((STEPS - n) * 6, n * 6); fire.material.color.copy(A).lerp(B, u * u); tip.position.x = Math.cos(q) * r; tip.position.z = -Math.sin(q) * r; tip.scale.setScalar(0.7 + 0.7 * u * u); } };
};

export async function hornets(ctx, m) {
  const { w, A, make, s, root, rocks, troop, shot } = await clearing(ctx, m, 'hollow', ['nest', 'skin'], { seat: perch, hidden: false }), nest = make.nest(), throws = new Throws(root, () => make.skin()).from(troop); nest.scale.setScalar(1.25);
  // the swarm: little dots with a trail of their own round whoever carries it
  const N = w.low ? 18 : 34, pos = new Float32Array(N * 3), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); const bees = new T.Points(geo, new T.PointsMaterial({ color: 0x1c1206, size: 0.17, sizeAttenuation: true, transparent: true })); bees.frustumCulled = false; bees.renderOrder = 7; root.add(bees);
  const amber = new T.Points(geo, new T.PointsMaterial({ color: 0xf0a020, size: 0.09, sizeAttenuation: true, transparent: true })); amber.frustumCulled = false; amber.renderOrder = 8; root.add(amber); const ring = fuse(), hot = ring.o; hot.visible = false; root.add(hot); const skin = []; nest.traverse((x) => { if (!x.isMesh || !x.material || !x.material.color) return; const was = x.material, M = (x.material = was.clone()); M.onBeforeCompile = was.onBeforeCompile; M.customProgramCacheKey = was.customProgramCacheKey; skin.push([M, new T.Color(0xffdcaa)]); if (M.emissive) { M.emissive.set(0xff6410); M.emissiveIntensity = 0.16; } /* a light inside the paper, as in the nests of the old tree */ });
  const st = { p: null, at: null, dx: 0, dz: 0, k: 0, u: 0, seen: 0, wild: 0, x: 0, y: 2, z: 0 };
  s.every((dt, t) => {
    const a = st.p && s.actor(st.p); if (!a) st.at = null; else { const r = a.root.position; st.x += (r.x - st.x) * Math.min(1, dt * 12); st.y += (r.y + 2.5 - st.y) * Math.min(1, dt * 12); st.z += (r.z - st.z) * Math.min(1, dt * 12); if (st.at !== st.p) { st.dx = st.at ? hot.position.x - r.x : 0; st.dz = st.at ? hot.position.z - r.z : 0; st.at = st.p; } const f = Math.exp(-dt * 14); st.dx *= f; st.dz *= f; hot.position.x = r.x + st.dx; hot.position.z = r.z + st.dz; /* it glides over to the next one and then stays under their feet */ st.seen += (st.u - st.seen) * (hot.visible && Math.abs(st.u - st.seen) < 0.5 ? Math.min(1, dt * 12) : 1); ring.set(st.seen); /* the nest says the same: it swells, trembles and begins to glow */ nest.rotation.z = Math.sin(t * (20 + st.k * 40)) * (0.03 + 0.14 * st.k); nest.scale.setScalar(1.25 + st.k * 0.6); for (const [M, c] of skin) M.color.setRGB(c.r * (1 + st.k * 1.1), c.g * (1 + st.k * 0.25), c.b * (1 - st.k * 0.35)); }
    hot.visible = !!a && !troop.over; st.wild = Math.max(0, st.wild - dt * 0.7); const R = 0.5 + st.k * 0.45 + st.wild * 5;
    for (let i = 0; i < N; i++) { const q = i * 2.399, f = 2.2 + (i % 5) * 0.55 + st.k * 4, u = t * f + q, v = t * (f * 0.7) + q * 1.7; pos[i * 3] = st.x + Math.cos(u) * R * (0.7 + 0.3 * Math.sin(v * 1.3)); pos[i * 3 + 1] = st.y + Math.sin(v) * R * 0.55 + st.wild; pos[i * 3 + 2] = st.z + Math.sin(u) * R * (0.7 + 0.3 * Math.cos(v)); } geo.attributes.position.needsUpdate = true; bees.visible = amber.visible = !!st.p || st.wild > 0.05;
  });
  return {
    troop, throws, rocks, make, st, /** the camera while the demonstration runs beside the sign */ near: closer(shot, 0.3, -1.3, shot === ARENA_SHOT ? 0.66 : 0.74), watch(list) { troop.follow(shot, list, { keep: (x, z) => [Math.max(-W, Math.min(W, x)), Math.max(-D, Math.min(D, z))] }); },
    give(p) { const from = st.p; st.p = p; if (from && from !== p) troop.carry(from, null); if (p) { nest.visible = true; troop.carry(p, nest, 1.86); troop.squash(p, 0.18); } else nest.visible = false; }, /** u: how much of the time has gone, 0 to 1 */ heat(u) { st.u = u; st.k = u * u; },
    burst(p) { const a = s.actor(p), r = a ? a.root.position : V(0, 0, 0); s.sparks.burst({ at: V(r.x, r.y + 2.3, r.z), n: w.low ? 14 : 30, v: [0, 1.5, 0], s: 4, color: ['#b89a6a', '#8a7048', '#d2b67c'], size: 0.1, flat: true, life: 0.7 }); troop.carry(p, null); st.p = null; st.k = st.u = 0; st.wild = 1; w.bump(0.3); },
    lay(c) { c.g = make.skin(); c.g.position.set(c.x1, 0.02, c.z1); c.g.rotation.y = Math.random() * 6; root.add(c.g); }, lift(c) { if (c.g) root.remove(c.g); }, done() { troop.done(); },
  };
}

/** whose nest it is: a soft edge outside the stones, the floor in the player's colour and their sign on it */
const NESTPIC = {}; const nestTexture = (p) => {
  if (NESTPIC[p.color]) return NESTPIC[p.color]; const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), v = parseInt(p.color.slice(1), 16), rgb = [v >> 16, (v >> 8) & 255, v & 255];
  for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i += 4) { const r = Math.hypot((k + 0.5) / n * 2 - 1, (j + 0.5) / n * 2 - 1) * 2.2, rim = Math.exp(-Math.pow((r - 1.72) / (r < 1.72 ? 0.09 : 0.17), 2)), a = Math.max(rim * 0.95, 0.62 * (1 - Math.min(1, Math.max(0, (r - 1.1) / 0.3)))); for (let q = 0; q < 3; q++) im.data[i + q] = rgb[q] + (255 - rgb[q]) * 0.25 * rim; im.data[i + 3] = 255 * a; }
  g.putImageData(im, 0, 0); g.translate(n / 2, n / 2); g.scale(4.1, 4.1); g.translate(-12, -12); g.fillStyle = p.ink; g.globalAlpha = 0.72; g.fill(new Path2D(PLAYER_SIGNS[PLAYER_LOOKS[p.look % 5].sign])); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData.shared = true; return (NESTPIC[p.color] = t);
};

export async function bandits(ctx, m) {
  const { w, A, make, s, root, rocks, troop, shot } = await clearing(ctx, m, 'store', ['banana', 'gold'], { hero: { x: [0.05, 0.15], z: [-2.15, -2.05] } /* the winner's picture looks through between the two baskets in front */ }), piles = new Map();
  // which nests are in use, so that everybody has it equally far to the others; who gets which is drawn afresh every time
  const nests = foot((A && A.json) || {}, 'nest', null) || [], near = (c) => nests.slice().sort((a, b) => Math.hypot(a.x - c[0], a.z - c[1]) - Math.hypot(b.x - c[0], b.z - c[1]))[0] || { x: c[0], z: c[1], r: 1.3 }, draw = (NESTS[m.ps.length] || NESTS[5]).map((i) => [Math.random(), near(HOMES[i])]).sort((a, b) => a[0] - b[0]).map((e) => e[1]);
  const homes = m.ps.map((p, i) => { const q = draw[i]; let r = A && A.dress ? A.dress(q, p) : null; /* the cloth in the home and the one over it */ if (!r) { r = new T.Mesh(new T.PlaneGeometry(4.4, 4.4).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: nestTexture(p), transparent: true, depthWrite: false, toneMapped: false })); r.position.set(q.x, 0.026, q.z); r.renderOrder = 1; root.add(r); } const g = new T.Group(); g.position.set(q.x, 0, q.z); root.add(g); piles.set(p, { g, r, n: 0 }); return { x: q.x, z: q.z, r: 1.5 }; });
  const loads = new Map(m.ps.map((p) => [p, []]));
  return {
    troop, rocks, homes, /** the camera while the demonstration runs beside the sign */ near: (h) => closer(shot, h.x * 0.38, h.z > 0 ? 1.3 : Math.abs(h.x) < 3 ? -1.3 : 0, 0.85), /** the middle of the fruit */ mid: m.ps.length === 3 ? 2 : 0.2,
    item(q) { q.g = q.gold ? make.gold() : make.banana(); q.g.position.set(q.x, 0.12, q.z); q.g.rotation.y = Math.random() * 6; const r = mark('ring', q.gold ? 0xf2c14e : 0xfaf6ee, q.gold ? 0.95 : 0.35); r.scale.setScalar(q.gold ? 1.4 : 0.85); q.r = r; r.position.set(q.x, 0.03, q.z); root.add(q.g, r); s.tween(240, (k) => q.g.scale.setScalar(Math.max(0.01, k) * (q.gold ? 1.75 : 1.8)), { e: ease.back }); }, gone(q) { root.remove(q.g, q.r); },
    toss(q, x0, z0) { this.item(q); s.tween(380, (k, u) => { q.g.position.set(x0 + (q.x - x0) * k, 0.12 + Math.sin(u * PI) * 1.4, z0 + (q.z - z0) * k); }, { e: ease.lin }); },
    load(p, l) { const g = new T.Group(); l.forEach((gold, i) => { const b = gold ? make.gold() : make.banana(); b.position.set(0, i * 0.3, 0); b.rotation.set(0, i * 1.9, 0); b.scale.setScalar(1.6); g.add(b); }); loads.set(p, l); troop.carry(p, l.length ? g : null, 1.55); },
    pile(p, v) { const q = piles.get(p), up = v > q.n; q.n = v; while (q.g.children.length) q.g.remove(q.g.children[0]); for (let i = 0; i < Math.min(16, v); i++) { const lay = i < 7 ? 0 : i < 12 ? 1 : 2, k = i - [0, 7, 12][lay], R = [0.84, 0.52, 0.2][lay], b = make.banana(); b.position.set(Math.cos(k * 1.05 + lay) * R, 0.1 + lay * 0.26, Math.sin(k * 1.05 + lay) * R); b.rotation.y = k * 1.05 + lay; b.scale.setScalar(1.6); q.g.add(b); } s.tween(300, (k) => { const z = 1 + (up ? 0.2 : -0.1) * Math.sin(k * PI); q.r.scale.setScalar(z); }, {}); },
    bang(a, b, dx, dz) { troop.hit(b.p, a.p); s.sparks.burst({ at: V(b.x, 0.9, b.z), n: 8, v: [dx * 3, 2, dz * 3], s: 3, color: ['#e9d3a2', '#a98f63'], size: 0.05, life: 0.35, flat: true }); }, done() { troop.done(); },
  };
}
