// The clearing with the stone nests: scenes for Hornets (a nest full of them, passed on by touch) and Banana Bandits (carry, bank and steal).
import { T, K, V, Show, ease } from './_craft.js';
import { Troop, Throws, mark } from './_troop.js';
import { arena, ARENA_SHOT } from '../sets/arena.js';
export const W = 10.5, D = 6.1, HOMES = [[-9, -4.6], [9, 4.4], [9, -4.6], [-9, 4.4], [0, -5.2]];
const PI = Math.PI, ROCKS = [{ x: -4.6, z: -0.6, r: 1.1 }, { x: 4.6, z: -0.8, r: 1.1 }, { x: -1.9, z: 3.2, r: 0.8 }, { x: 2.2, z: 3.1, r: 0.8 }];
/** footprints from the arena's notes, whatever they were filed under */
export const foot = (j, kind, plan) => { const l = Array.isArray(j[kind + 's']) ? j[kind + 's'] : Object.keys(j).filter((k) => k.indexOf(kind) === 0 && j[k] && typeof j[k] === 'object').map((k) => j[k]); const o = l.map((e) => ({ x: e.x, z: e.z, r: e.r || e.radius })).filter((e) => e.r && isFinite(e.x + e.z)); return o.length ? o : plan; };
/** a detailed prop from Blender, or a plain stand-in when it cannot be loaded. Gives back a maker of copies */
export async function props(names) {
  let M = null; try { M = await import('./_props.js'); } catch (e) { M = null; } const out = {};
  await Promise.all(names.map(async (n) => { let o = null; if (M) try { o = await M.prop(n); } catch (e) { o = null; } if (!o) { const c = { nest: 0xb89a6a, skin: 0xe0b52e, banana: 0xe0b52e, gold: 0xe8b84a, bunch: 0xd8ac2c, pebble: 0x8b8a84, fruitbowl: 0xa9552f }[n] || 0x999999, r = { nest: 0.36, skin: 0.2, banana: 0.16, pebble: 0.1, fruitbowl: 0.5 }[n] || 0.25; o = K.mesh([K.ball(r, { c, seg: 16 })]); } out[n] = () => o.clone(true); })); return out;
}
/** seats outside the clearing for those who are out */
const seat = (k) => ({ x: [-3.4, 3.4, -6.8, 6.8][(k - 1) % 4], z: D + 1.2, y: 0, ry: PI });
async function clearing(ctx, m, names, o = {}) {
  const w = ctx.world, [A, make] = await Promise.all([w.on ? arena(w, 'camp') : null, props(names)]), s = new Show(ctx, m), root = w.add(new T.Group()), rocks = foot((A && A.json) || {}, 'rock', ROCKS);
  if (w.on && A && !A.floor && !A.parts.ground) { const f = K.mesh([K.box(24, 0.3, 14, { c: 0x6f5b40, c2: 0x84704f, at: [0, -0.16, 0] })], { matte: true }); root.add(f); for (const r of rocks) root.add(K.mesh([K.ball(r.r, { c: 0x6d6a5c, c2: 0x8a877a, seg: 20, at: [r.x, 0.2, r.z] })], { matte: true })); }
  const troop = new Troop(s, m, { seat, ...o }); w.shot(ARENA_SHOT, 0); return { w, A, make, s, root, rocks, troop };
}

export async function hornets(ctx, m) {
  const { w, A, make, s, root, rocks, troop } = await clearing(ctx, m, ['nest', 'skin']), nest = make.nest(), throws = new Throws(root, () => make.skin()); nest.scale.setScalar(1.25);
  // the swarm: little dots with a trail of their own round whoever carries it
  const N = w.low ? 18 : 34, pos = new Float32Array(N * 3), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); const bees = new T.Points(geo, new T.PointsMaterial({ color: 0x1c1206, size: 0.17, sizeAttenuation: true, transparent: true })); bees.frustumCulled = false; bees.renderOrder = 7; root.add(bees);
  const amber = new T.Points(geo, new T.PointsMaterial({ color: 0xf0a020, size: 0.09, sizeAttenuation: true, transparent: true })); amber.frustumCulled = false; amber.renderOrder = 8; root.add(amber); const hot = mark('mark', 0xe8a11c, 0.9); hot.visible = false; root.add(hot);
  const st = { p: null, k: 0, wild: 0, x: 0, y: 2, z: 0 };
  s.every((dt, t) => {
    const a = st.p && s.actor(st.p); if (a) { const r = a.root.position; st.x += (r.x - st.x) * Math.min(1, dt * 12); st.y += (r.y + 2.5 - st.y) * Math.min(1, dt * 12); st.z += (r.z - st.z) * Math.min(1, dt * 12); hot.position.set(r.x, 0.032, r.z); const b = 1 + st.k * 0.2 * (0.5 + 0.5 * Math.sin(t * (6 + st.k * 16))); hot.scale.set(b, 1, b); nest.rotation.z = Math.sin(t * (20 + st.k * 40)) * (0.03 + 0.14 * st.k); nest.scale.setScalar(1.25 + st.k * 0.45); }
    hot.visible = !!a && !troop.over; st.wild = Math.max(0, st.wild - dt * 0.7); const R = 0.5 + st.k * 0.45 + st.wild * 5;
    for (let i = 0; i < N; i++) { const q = i * 2.399, f = 2.2 + (i % 5) * 0.55 + st.k * 4, u = t * f + q, v = t * (f * 0.7) + q * 1.7; pos[i * 3] = st.x + Math.cos(u) * R * (0.7 + 0.3 * Math.sin(v * 1.3)); pos[i * 3 + 1] = st.y + Math.sin(v) * R * 0.55 + st.wild; pos[i * 3 + 2] = st.z + Math.sin(u) * R * (0.7 + 0.3 * Math.cos(v)); } geo.attributes.position.needsUpdate = true; bees.visible = amber.visible = !!st.p || st.wild > 0.05;
  });
  return {
    troop, throws, rocks, make, st, watch(list) { troop.follow(ARENA_SHOT, list); },
    give(p) { const from = st.p; st.p = p; if (from && from !== p) troop.carry(from, null); if (p) { nest.visible = true; troop.carry(p, nest, 1.86); troop.squash(p, 0.18); } else nest.visible = false; }, heat(k) { st.k = k; },
    burst(p) { const a = s.actor(p), r = a ? a.root.position : V(0, 0, 0); s.sparks.burst({ at: V(r.x, r.y + 2.3, r.z), n: w.low ? 14 : 30, v: [0, 1.5, 0], s: 4, color: ['#b89a6a', '#8a7048', '#e0c78e'], size: 0.16, life: 0.7 }); troop.carry(p, null); st.p = null; st.k = 0; st.wild = 1; w.bump(0.3); },
    lay(c) { c.g = make.skin(); c.g.position.set(c.x1, 0.02, c.z1); c.g.rotation.y = Math.random() * 6; root.add(c.g); }, lift(c) { if (c.g) root.remove(c.g); }, done() { troop.done(); if (A) A.off(); },
  };
}

export async function bandits(ctx, m) {
  const { w, A, make, s, root, rocks, troop } = await clearing(ctx, m, ['banana', 'gold']), piles = new Map();
  const homes = m.ps.map((p, i) => { const at = HOMES[i], h = foot((A && A.json) || {}, 'nest', null), q = h && h[i] ? h[i] : { x: at[0], z: at[1], r: 1.3 }; const r = new T.Mesh(new T.RingGeometry(1.36, 1.6, 56), new T.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false })), d = new T.Mesh(new T.CircleGeometry(1.36, 48), new T.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false })); r.rotation.x = d.rotation.x = -PI / 2; r.position.set(q.x, 0.03, q.z); d.position.set(q.x, 0.022, q.z); r.renderOrder = d.renderOrder = 1; root.add(r, d); const g = new T.Group(); g.position.set(q.x, 0, q.z); root.add(g); piles.set(p, { g, r, n: 0 }); return { x: q.x, z: q.z, r: 1.5 }; });
  const loads = new Map(m.ps.map((p) => [p, []]));
  return {
    troop, rocks, homes,
    item(q) { q.g = q.gold ? make.gold() : make.banana(); q.g.position.set(q.x, 0.12, q.z); q.g.rotation.y = Math.random() * 6; const r = mark('ring', q.gold ? 0xf2c14e : 0xfaf6ee, q.gold ? 0.95 : 0.35); r.scale.setScalar(q.gold ? 1.3 : 0.7); q.r = r; r.position.set(q.x, 0.03, q.z); root.add(q.g, r); s.tween(240, (k) => q.g.scale.setScalar(Math.max(0.01, k) * (q.gold ? 1.3 : 1.15)), { e: ease.back }); }, gone(q) { root.remove(q.g, q.r); },
    toss(q, x0, z0) { this.item(q); s.tween(380, (k, u) => { q.g.position.set(x0 + (q.x - x0) * k, 0.12 + Math.sin(u * PI) * 1.4, z0 + (q.z - z0) * k); }, { e: ease.lin }); },
    load(p, l) { const g = new T.Group(); l.forEach((gold, i) => { const b = gold ? make.gold() : make.banana(); b.position.set(0, i * 0.24, 0); b.rotation.set(0, i * 1.9, 0); b.scale.setScalar(1.15); g.add(b); }); loads.set(p, l); troop.carry(p, l.length ? g : null, 1.55); },
    pile(p, v) { const q = piles.get(p), up = v > q.n; q.n = v; while (q.g.children.length) q.g.remove(q.g.children[0]); for (let i = 0; i < Math.min(16, v); i++) { const lay = i < 7 ? 0 : i < 12 ? 1 : 2, k = i - [0, 7, 12][lay], R = [0.66, 0.4, 0.16][lay], b = make.banana(); b.position.set(Math.cos(k * 1.05 + lay) * R, 0.08 + lay * 0.2, Math.sin(k * 1.05 + lay) * R); b.rotation.y = k * 1.05 + lay; q.g.add(b); } s.tween(300, (k) => { const z = 1 + (up ? 0.2 : -0.1) * Math.sin(k * PI); q.r.scale.setScalar(z); }, {}); },
    bang(a, b, dx, dz) { troop.hit(b.p, a.p); s.sparks.burst({ at: V(b.x, 0.9, b.z), n: 8, v: [dx * 3, 2, dz * 3], s: 3, color: ['#ffffff', '#efe6d2'], size: 0.1, life: 0.3, flat: true }); }, done() { troop.done(); if (A) A.off(); },
  };
}
