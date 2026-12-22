// The gorge for Wobbly Bridges: four painted rope bridges, four piles of fruit and Bertha, a hippo who has learned to wait underneath.
import { T, V, Clay, Show, clearing, colorOf, ease, eyes, foot, lumpy, seeded, sign } from './_craft.js';

const NEAR = -0.6, FAR = -9, HI = 1, WATER = -2.75, LEN = NEAR - FAR, PLANKS = 17;
const X = (i, u) => (i - 1.5) * (3.1 + 0.75 * u), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), UP = V(0, 1, 0);
const CHOOSE = { pos: [0, 5.2, 13], look: [0, 1.75, -3], fov: 32 }, WALK = { pos: [0, 9, 8.6], look: [0, 0.75, -5.5], fov: 35 };

export function bridges(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), undo = clearing(w, ['ground', 'foliage', 'litter', 'pool', 'life']), root = w.add(new T.Group()), n = m.ps.length, wood = w.set && w.set.parts && w.set.parts.trees;
  if (wood) { wood.position.set(0, 0.8, -7.5); wood.scale.set(1.3, 1.15, 1); } // the big trees step back to frame the far bank
  scenery(root);
  // moving parts
  const br = [0, 1, 2, 3].map(() => ({ sag: 0.35, wob: 0.03, cut: 0 })), planks = new T.InstancedMesh(new T.BoxGeometry(2.3, 0.09, 0.4), new T.MeshStandardMaterial({ roughness: 0.75 }), 4 * PLANKS), ropes = new T.InstancedMesh(new T.CylinderGeometry(0.045, 0.045, 1, 6), new T.MeshStandardMaterial({ color: 0xe8c98a, roughness: 0.9 }), 4 * PLANKS * 4);
  planks.castShadow = planks.receiveShadow = true; planks.frustumCulled = ropes.frustumCulled = false; const c = new T.Color(); for (let i = 0; i < 4; i++) for (let k = 0; k < PLANKS; k++) planks.setColorAt(i * PLANKS + k, c.set(colorOf(i)).multiplyScalar((k % 2 ? 0.8 : 1) * (i > 1 ? 0.72 : 0.95))); root.add(planks, ropes);
  let time = 0;
  /** a point on bridge i: u 0 near … 1 far, side -1..1, h above the planks */
  const at = (i, u, side = 0, h = 0, out = new T.Vector3()) => {
    const b = br[i]; let z = NEAR - LEN * u, y = HI * u - b.sag * 4 * u * (1 - u) + Math.sin(time * 5 + u * 9 + i) * b.wob * Math.sin(u * Math.PI), x = X(i, u) + side * 1.08 + Math.sin(time * 3.1 + i) * b.wob * Math.sin(u * Math.PI) * 1.5;
    if (b.cut > 0) { const far = u > 0.5, d = (far ? 1 - u : u) * LEN, th = b.cut * (1.5 + 0.12 * Math.sin(time * 6)); z = far ? FAR + d * Math.cos(th) - h * Math.sin(th) : NEAR - d * Math.cos(th) + h * Math.sin(th); y = (far ? HI : 0) - d * Math.sin(th) + h * Math.cos(th); return out.set(x, y, z); }
    return out.set(x, y + h, z);
  };
  const rope = (k, a, b) => { S.subVectors(b, a); const l = S.length(); Q.setFromUnitVectors(UP, S.divideScalar(l || 1)); M.compose(A.addVectors(a, b).multiplyScalar(0.5), Q, S.set(1, l, 1)); ropes.setMatrixAt(k, M); };
  const p1 = V(), p2 = V();
  const draw = () => {
    for (let i = 0; i < 4; i++) for (let k = 0; k < PLANKS; k++) {
      const u = (k + 0.5) / PLANKS, u1 = k / PLANKS, u2 = (k + 1) / PLANKS, gap = br[i].cut > 0 && k === (PLANKS >> 1); at(i, u1, 0, 0, p1); at(i, u2, 0, 0, p2); const pitch = Math.atan2(p2.y - p1.y, -(p2.z - p1.z)); M.compose(at(i, u, 0, 0, B), Q.setFromEuler(E.set(pitch, 0, 0)), S.setScalar(gap ? 0.001 : 1)); planks.setMatrixAt(i * PLANKS + k, M);
      const o = (i * PLANKS + k) * 4; [-1, 1].forEach((d, q) => { at(i, u1, d, 0.75, p1); at(i, u2, d, 0.75, p2); if (gap) p2.copy(p1); rope(o + q, p1, p2); at(i, u1, d, 0, p2); rope(o + 2 + q, p1, p2); });
    }
    planks.instanceMatrix.needsUpdate = ropes.instanceMatrix.needsUpdate = true; if (planks.instanceColor) planks.instanceColor.needsUpdate = true;
  };
  // fruit: one heap per bridge, made fresh when the prices change
  const heaps = [0, 1, 2, 3].map((i) => { const g = new T.Group(); g.position.set(X(i, 1.08), HI + 0.28, FAR - 0.75); root.add(g); const sg = sign(i, 0.62); sg.position.set(X(i, 1.1), HI + 3.1, FAR - 1.35); root.add(sg); return { g, sg, tag: s.word('', V(X(i, 1.08) + 1.4, HI + 0.75, FAR - 0.6), { size: 66, color: '#ffe27a' }) }; });
  // the high camera puts the title over the tall signs, so they swing down beside the fruit while everyone is on the bridges
  let low = 0; const signs = (to) => { const from = low; if (from === to) return; s.tween(700, (k) => { low = from + (to - from) * k; heaps.forEach((h, i) => { h.sg.position.set(X(i, 1.1) - 1.3 * low, HI + 3.1 - 1.75 * low, FAR - 1.35 + 1.7 * low); h.sg.scale.setScalar(1 - 0.3 * low); }); }); };
  const beast = bertha(); root.add(beast.g); beast.g.position.set(0, -6, -5.4);
  const crate = crateBox(); root.add(crate); crate.visible = false; let crateOn = -1; const spot = new Map();
  s.every((dt, t) => {
    time = t; draw(); beast.idle(t); if (crateOn >= 0 && !br[crateOn].cut && !crate.userData.fly) crate.position.copy(at(crateOn, 0.14, 0, 0.55));
    for (const [p, q] of spot) { const a = s.actor(p); if (a && q.on) { at(q.i, q.u, q.x, 0.05, A); a.root.position.copy(A); } }
  });
  const places = []; const stand = () => { w.shot(CHOOSE, 0); m.ps.forEach((p, i) => { places[i] = foot(w, w.slotX(i, n), 890); }); };
  const lineUp = () => { stand(); spot.clear(); m.ps.forEach((p, i) => { const a = s.actor(p); if (!a) return; s.still(p); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); a.root.visible = true; a.put(places[i], 0).play('idle').face('idle'); a.hold(null, 'R'); }); };
  lineUp();
  return {
    ready(worth, cr) {
      signs(0);
      br.forEach((b) => Object.assign(b, { sag: 0.35, wob: 0.03, cut: 0 })); lineUp(); beast.g.position.set(0, -6, -5.4);
      heaps.forEach((h, i) => { h.g.clear(); h.g.add(fruit(worth[i])); h.g.scale.setScalar(0.01); h.g.visible = true; s.tween(450, (k) => h.g.scale.setScalar(Math.max(0.01, k)), { delay: i * 90, e: ease.back }); h.tag.n.textContent = '×' + worth[i]; h.tag.n.style.opacity = 1; });
      crateOn = cr ? cr.on : -1; crate.visible = !!cr; crate.userData.fly = true; crate.rotation.set(0, 0.1, 0); if (cr) { const to = at(cr.on, 0.14, 0, 0.55).clone(); s.tween(600, (k) => crate.position.set(to.x, to.y + 6 * (1 - k), to.z), { e: ease.bounce, end: () => { crate.userData.fly = false; br[cr.on].sag = 0.7; } }); }
    },
    walk(on) {
      w.shot(WALK, 1100); signs(1);
      m.ps.forEach((p, i) => { const a = s.actor(p); if (a && !on.some((l) => l.includes(p))) { a.play(p.up || p.bot ? 'think' : 'sleep'); s.move(p, V(places[i].x * 0.8, 0, 0.5), 600); } });
      on.forEach((list, i) => list.forEach((p, k) => {
        const a = s.actor(p); if (!a) return; // zigzag: every second one steps half a row forward, so no face hides behind a neighbour
        const size = list.length, x = size < 3 ? 0 : k % 2 ? 0.52 : -0.52, gap = Math.min(size < 3 ? 0.2 : 0.11, 0.62 / Math.max(1, size - 1)), u = 0.52 + gap * ((size - 1) / 2 - k), q = { i, u: 0, x, on: false }; spot.set(p, q); a.play('run');
        s.move(p, at(i, 0, x), 450, { ry: Math.PI, end: () => { q.on = true; br[i].wob = 0.09; s.tween(1050 - k * 20, (e) => (q.u = u * e), { e: ease.lin, end: () => a.play('balance').face('idle') }); } });
      }));
    },
    creak(load) {
      load.forEach((l, i) => { if (!l) return; const b = br[i], s0 = b.sag; s.tween(1200, (k) => { b.sag = s0 + 0.09 * l * k; b.wob = 0.09 + 0.05 * k; }); });
      for (const [p] of spot) { const a = s.actor(p); if (a) { const r = a.root; s.tween(350, (k) => (r.rotation.y = Math.PI * (1 - k)), { delay: 150 + Math.random() * 350 }); a.play('balance').face('shock'); } }
    },
    snap(bad, on, worth) {
      const b = br[bad], x = X(bad, 0.5); b.cut = 0.001; b.wob = 0; w.bump(0.35); s.tween(900, (k) => (b.cut = Math.max(0.001, k)), { e: ease.bounce }); s.sparks.burst({ at: V(x, 0, -4.8), n: 26, color: [colorOf(bad), '#e8c98a', '#8a5a37'], v: [0, 3, 1], s: 2.6, size: 0.12 }); w.cue('gasp');
      if (crateOn === bad) { crate.userData.fly = true; const c0 = crate.position.clone(); s.tween(800, (k) => { crate.position.set(c0.x, c0.y - 6 * k, c0.z - 1.6 * k); crate.rotation.x = -2 * k; }, { delay: 150, e: ease.in, end: () => s.sparks.burst({ at: V(x, WATER, -3.2), n: 20, color: ['#d9f6fb', '#7fd3e6'], v: [0, 5, 0], s: 1.6, size: 0.14 }) }); }
      const out = on[bad]; beast.g.position.x = x; beast.rise(s, out.length > 0);
      out.forEach((p, k) => {
        const a = s.actor(p), q = spot.get(p); if (!a || !q) return; q.on = false; a.play('fall').face('shock'); const mx = x + ((k % 4) - 1.5) * 0.35, me = m.ps.indexOf(p);
        // hang in the air, look at the audience, drop into the hippo, come back out
        s.move(p, V(mx, WATER - 0.9, -5.2 - (k % 3) * 0.2), 520, { delay: 330 + k * 30, e: ease.in, end: () => { a.root.visible = false; s.sparks.burst({ at: V(mx, WATER + 0.6, -4.6), n: 8, color: ['#d9f6fb', '#7fd3e6'], v: [0, 4, 1], s: 1.8, size: 0.13 }); } });
        s.later(2000 + k * 45, () => { a.root.visible = true; a.root.position.set(x, WATER + 1.2, -4.6); a.play('swim').face('dizzy'); s.move(p, V(places[me].x * 0.62, 0, 0.9 - (me % 2) * 0.55), 850, { arc: 4.2, spin: -1, e: ease.lin, end: () => { a.root.rotation.x = 0; a.play('dizzy').face('dizzy'); s.sparks.burst({ at: a.root.position.clone(), n: 4, color: ['#d9f6fb'], v: [0, 2, 0], size: 0.09 }); } }); });
      });
      if (out.length) s.later(1980, () => { w.bump(0.2); s.sparks.burst({ at: V(x, WATER + 1.5, -4.4), n: 40, color: ['#d9f6fb', '#7fd3e6', '#ffffff'], v: [0, 8, 2], s: 2.4, size: 0.15 }); });
      on.forEach((list, i) => { if (i === bad) return; br[i].wob = 0.05; list.forEach((p, k) => { const a = s.actor(p), q = spot.get(p); if (!a) return; a.play('run').face('happy'); const u0 = q.u, r = a.root; s.tween(300, (e) => (r.rotation.y = Math.PI * e), { delay: 500 }); s.tween(750, (e) => (q.u = u0 + (1 - u0) * e), { delay: 550 + k * 40, e: ease.lin, end: () => { q.on = false; const cols = Math.min(4, list.length), row = Math.floor(k / cols); s.move(p, V(X(i, 1.05) + ((k % cols) - (cols - 1) / 2) * 0.72, HI, FAR - 0.25 - row * 0.5), 260, { arc: 0.5, ry: 0, turn: 1.2, end: () => { a.play('cheer').face('happy'); a.hold(oneFruit(worth[i]), 'R'); } }); } }); }); if (list.length) s.later(1450, () => { s.sparks.burst({ at: V(X(i, 1.08), HI + 0.8, FAR - 0.5), n: 14, color: ['#ffd23e', '#ff8a3c', '#fff6c8'], v: [0, 5, 1], s: 1.6, size: 0.11 }); heaps[i].g.visible = false; }); });
    },
    home() { lineUp(); crate.visible = false; crateOn = -1; br.forEach((b) => Object.assign(b, { sag: 0.35, wob: 0.03, cut: 0 })); heaps.forEach((h) => { h.g.visible = false; h.tag.n.style.opacity = 0; }); },
    done() { undo(); if (wood) { wood.position.set(0, 0, 0); wood.scale.setScalar(1); } for (const p of m.ps) { const a = s.actor(p); if (a) a.root.rotation.set(0, 0, 0); } },
  };
}

const FRUIT = { 1: ['#f7c531', '#fff08a'], 2: ['#ff7b2e', '#ffc04a'], 3: ['#e0315f', '#ff8a7a'], 4: ['#8d3fd1', '#e08bff'] };
function oneFruit(v) { const c = new Clay(); c.ball(FRUIT[v], [0, -0.12, 0], [0.2, 0.22, 0.2]); c.leaf('#3fa648', [0, 0.06, 0], [0.5, 0, 0.6], 0.24, 0.12); return c.mesh({ rough: 0.35 }); }
function fruit(v) {
  const c = new Clay(), at = [[[0, 0]], [[-0.36, 0], [0.36, 0]], [[-0.4, 0], [0.4, 0], [0, 0.62]], [[-0.44, 0], [0.44, 0], [0, 0.6], [0, 0, 0.42]]][v - 1];
  c.cyl(['#6b4423', '#b98650'], [0, -0.2, 0], 0.85, 0.95, 0.35); at.forEach(([x, y, z = 0], k) => { c.ball(FRUIT[v], [x, 0.38 + y, z], [0.42, 0.42, 0.4], [0, 0, k], 18); c.leaf('#3fa648', [x, 0.76 + y, z], [0.6, k, 0.5], 0.4, 0.2); c.leaf('#58c255', [x, 0.76 + y, z], [0.5, k + 2, -0.6], 0.34, 0.18); }); return c.mesh({ rough: 0.35, receive: true });
}
function crateBox() { const c = new Clay(), b = new T.BoxGeometry(1, 1, 1); c.add(b, '#b87a3c', [0, 0, 0], [0, 0, 0], [1.15, 1, 1.05]); for (const y of [-0.42, 0, 0.42]) c.add(b, '#d99a55', [0, y, 0], [0, 0, 0], [1.22, 0.14, 1.12]); for (const x of [-0.52, 0.52]) c.add(b, '#8c5526', [x, 0, 0.54], [0, 0, 0], [0.16, 1.02, 0.1]); c.add(b, '#8c5526', [0, 0, 0.55], [0, 0, 0.75], [1.3, 0.14, 0.08]); return c.mesh({ receive: true }); }

function bertha() {
  const g = new T.Group(), top = new T.Group(), skin = ['#8a5f9e', '#c79bd6'], c = new Clay(); // lower jaw and body
  c.add(lumpy(new T.SphereGeometry(1, 24, 16), 0.04), skin, [0, -0.9, -0.2], [0, 0, 0], [1.75, 1.0, 1.5]); c.add(new T.SphereGeometry(1, 22, 12, 0, 7, 0, Math.PI / 2), '#e8587e', [0, -0.12, 0.1], [0, 0, 0], [1.4, 0.12, 1.2]); c.ball('#ff8fa9', [0, 0, 0.35], [0.75, 0.16, 0.8]); for (const x of [-1, -0.5, 0.5, 1]) c.cyl('#fffbe8', [x, 0.12, 0.95 - Math.abs(x) * 0.3], 0.15, 0.1, 0.42); g.add(c.mesh({ rough: 0.4 }));
  const u = new Clay(); u.add(lumpy(new T.SphereGeometry(1, 26, 16), 0.04), skin, [0, 0.42, 1.05], [0, 0, 0], [1.7, 0.68, 1.35]); u.ball(skin, [0, 0.62, 0.1], [1.25, 0.8, 1.0]); u.ball('#e8587e', [0, 0.1, 1.1], [1.35, 0.3, 1.1]); for (const x of [-0.8, 0.8]) { u.cyl('#fffbe8', [x, -0.2, 1.85], 0.1, 0.15, 0.42); u.ball('#5d3b70', [x * 0.62, 0.95, 2.05], [0.17, 0.12, 0.14]); u.ball(skin, [x * 1.1, 1.45, -0.3], [0.26, 0.32, 0.14]); u.ball('#ff9fc0', [x * 1.1, 1.45, -0.18], [0.15, 0.2, 0.08]); } top.add(u.mesh({ rough: 0.4 }));
  const e = eyes([[-0.55, 1.35, 0.5, 0.33], [0.55, 1.35, 0.5, 0.33]], { lid: 0x9a6db0 }); top.add(e); top.position.set(0, 0.05, -0.95); g.add(top); let gape = 0;
  return { g, idle(t) { top.rotation.x = -gape * 1.15; e.userData.look(Math.sin(t * 1.3) * 0.5, gape ? 0.7 : 0); e.userData.shut(gape > 0.6 ? 0 : 0.35 + (Math.sin(t * 2.1) > 0.97 ? 0.6 : 0)); },
    rise(s, eat) { const G = g.position; G.y = -6; s.tween(380, (k) => { G.y = -6 + 3.1 * k; gape = eat ? k : 0.05; }, { delay: 60, e: ease.back, end: () => s.sparks.burst({ at: V(G.x, WATER + 0.2, -4.2), n: 18, color: ['#d9f6fb', '#7fd3e6'], v: [0, 4, 1], s: 2, size: 0.12 }) }); if (eat) { s.tween(160, (k) => (gape = 1 - k), { delay: 1230, end: () => s.w.bump(0.2) }); s.tween(560, (k, r) => { const q = 1 + 0.13 * Math.sin(r * 18) * (1 - r * 0.3); g.scale.set(q, 2 - q, q); }, { delay: 1400, end: () => g.scale.setScalar(1) }); s.tween(150, (k) => (gape = 0.8 * k), { delay: 1930 }); s.tween(500, (k) => (gape = 0.8 * (1 - k)), { delay: 2700 }); } } };
}

function scenery(root) {
  const r = seeded(77), c = new Clay(), box = new T.BoxGeometry(1, 1, 1, 26, 8, 4), rock = ['#6e4a35', '#c98f5a'];
  c.add(lumpy(box.clone(), 0.03, 14), rock, [0, -4.35, 5.3], [0, 0, 0], [40, 8, 11.4]); c.add(lumpy(box.clone(), 0.03, 14, 4), rock, [0, -3.4, FAR - 4.2], [0, 0, 0], [40, 8, 8]); // two cliffs
  c.add(lumpy(new T.BoxGeometry(1, 1, 1, 30, 1, 6), 0.02, 12), ['#3f8f3a', '#7ccc4b'], [0, -0.2, 5.25], [0, 0, 0], [40, 0.4, 11.8]); c.add(lumpy(new T.BoxGeometry(1, 1, 1, 30, 1, 6), 0.02, 12, 2), ['#3f8f3a', '#74c648'], [0, HI - 0.2, FAR - 4.1], [0, 0, 0], [40, 0.4, 8.4]);
  for (let i = 0; i < 4; i++) for (const [u, h] of [[0, 0], [1, HI]]) for (const d of [-1, 1]) { c.cyl(['#5b3a20', '#a87443'], [X(i, u) + d * 1.2, h + 0.45, NEAR + 0.12 - (LEN + 0.24) * u], 0.13, 0.11, 1.15); c.ball(colorOf(i), [X(i, u) + d * 1.2, h + 1.08, NEAR + 0.12 - (LEN + 0.24) * u], 0.16); }
  for (let i = 0; i < 4; i++) c.cyl('#8a5a30', [X(i, 1.1), HI + 1.5, FAR - 1.5], 0.1, 0.08, 3); // sign posts
  root.add(c.mesh({ receive: true, rough: 0.9 }));
  const l = new Clay(), g = ['#2f8f3f', '#4fb548', '#7fd14f', '#24744a']; for (let k = 0; k < 46; k++) { const far = k < 28, x = far ? -17 + (k / 27) * 34 : (k % 2 ? 1 : -1) * (7.6 + r() * 2.5), z = far ? FAR - 2.6 - r() * 3 : 2.5 - r() * 3.2, n = 6; for (let q = 0; q < n; q++) l.leaf([g[3], g[Math.floor(r() * 3)]], [x, far ? HI : 0, z], [0.35 + r() * 0.75, (q / n) * 6.28 + r(), 0], (far ? 2.3 : 1.1) * (0.7 + r() * 0.7), 0.55, 0.5); } root.add(l.mesh({ double: true, rough: 0.6 }));
  // moss fringe hanging over the edges, then the river
  const f = new Clay(); for (let k = 0; k < 70; k++) f.leaf(['#7ccc4b', '#2f7d3a'], [-15 + (k / 69) * 30, k % 2 ? 0.02 : HI + 0.02, k % 2 ? NEAR - 0.02 : FAR + 0.12], [Math.PI + (k % 2 ? -0.1 : 0.12), 0, (r() - 0.5) * 0.4], 0.5 + r() * 0.9, 0.36, 0.1); root.add(f.mesh({ double: true, cast: false }));
  const water = new T.Mesh(new T.PlaneGeometry(44, 11), new T.MeshStandardMaterial({ color: 0x1fa6bd, roughness: 0.12, metalness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.set(0, WATER, -4.8); water.receiveShadow = true; root.add(water);
  const w = new Clay(); for (let k = 0; k < 30; k++) w.ball('#c9f3f7', [-14 + r() * 28, WATER + 0.01, -1.5 - r() * 7], [0.5 + r() * 0.9, 0.02, 0.05], undefined, 8); root.add(w.mesh({ cast: false }));
}
