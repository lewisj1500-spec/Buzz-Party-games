// The gorge for Wobbly Bridges: four painted rope bridges, four piles of fruit and Bertha, a hippo who has learned to wait underneath. Morning, red evening, lantern night.
import { T, V, K, Clay, Show, colorOf, ease, eyes, foot, glow, lumpy, seeded, sign } from './_craft.js';

const NEAR = -0.6, FAR = -9, HI = 1, WATER = -2.75, LEN = NEAR - FAR, PLANKS = 17, BIG = 1.25, SIDE = 1.2;
const X = (i, u) => (i - 1.5) * (3.1 + 0.75 * u), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), UP = V(0, 1, 0);
const CHOOSE = { pos: [0, 4.6, 8.4], look: [0, 1.75, 0.4], fov: 34 }, WALK = { pos: [0, 7.3, 6.3], look: [0, 0.75, -5], fov: 36 };

export function bridges(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), root = w.add(new T.Group()), n = m.ps.length; let stage = 1; if (w.set && w.set.dress) w.set.dress('gorge');
  scenery(root);
  // moving parts
  const br = [0, 1, 2, 3].map(() => ({ sag: 0.35, wob: 0.03, cut: 0 })), planks = new T.InstancedMesh(new T.BoxGeometry(2.55, 0.1, 0.4), K.mat(0xffffff, { rim: 0.2, glow: 0.16 }), 4 * PLANKS), ropes = new T.InstancedMesh(new T.CylinderGeometry(0.05, 0.05, 1, 6), K.mat(0xe8c98a, { matte: true }), 4 * PLANKS * 4);
  planks.castShadow = planks.receiveShadow = true; planks.frustumCulled = ropes.frustumCulled = false; const c = new T.Color(); for (let i = 0; i < 4; i++) for (let k = 0; k < PLANKS; k++) planks.setColorAt(i * PLANKS + k, c.set(colorOf(i)).multiplyScalar((k % 2 ? 0.8 : 1) * (i > 1 ? 0.72 : 0.95))); root.add(planks, ropes);
  let time = 0;
  /** a point on bridge i: u 0 near … 1 far, side -1..1, h above the planks */
  const at = (i, u, side = 0, h = 0, out = new T.Vector3()) => {
    const b = br[i], z = NEAR - LEN * u, y = HI * u - b.sag * 4 * u * (1 - u) + Math.sin(time * 5 + u * 9 + i) * b.wob * Math.sin(u * Math.PI), x = X(i, u) + side * SIDE + Math.sin(time * 3.1 + i) * b.wob * Math.sin(u * Math.PI) * 1.5;
    if (b.cut > 0) { const far = u > 0.5, d = (far ? 1 - u : u) * LEN, th = b.cut * (1.5 + 0.12 * Math.sin(time * 6)); return out.set(x, (far ? HI : 0) - d * Math.sin(th) + h * Math.cos(th), far ? FAR + d * Math.cos(th) - h * Math.sin(th) : NEAR - d * Math.cos(th) + h * Math.sin(th)); }
    return out.set(x, y + h, z);
  };
  const rope = (k, a, b) => { S.subVectors(b, a); const l = S.length(); Q.setFromUnitVectors(UP, S.divideScalar(l || 1)); M.compose(A.addVectors(a, b).multiplyScalar(0.5), Q, S.set(1, l, 1)); ropes.setMatrixAt(k, M); };
  const p1 = V(), p2 = V();
  const draw = () => {
    for (let i = 0; i < 4; i++) for (let k = 0; k < PLANKS; k++) {
      const u = (k + 0.5) / PLANKS, u1 = k / PLANKS, u2 = (k + 1) / PLANKS, gap = br[i].cut > 0 && k === (PLANKS >> 1); at(i, u1, 0, 0, p1); at(i, u2, 0, 0, p2); const pitch = Math.atan2(p2.y - p1.y, -(p2.z - p1.z)); M.compose(at(i, u, 0, 0, B), Q.setFromEuler(E.set(pitch, 0, 0)), S.setScalar(gap ? 0.001 : 1)); planks.setMatrixAt(i * PLANKS + k, M);
      const o = (i * PLANKS + k) * 4; [-1, 1].forEach((d, q) => { at(i, u1, d, 0.8, p1); at(i, u2, d, 0.8, p2); if (gap) p2.copy(p1); rope(o + q, p1, p2); at(i, u1, d, 0, p2); rope(o + 2 + q, p1, p2); });
    }
    planks.instanceMatrix.needsUpdate = ropes.instanceMatrix.needsUpdate = true;
  };
  // fruit and its sign on the far side, the bridge's weight on the planks
  const heaps = [0, 1, 2, 3].map((i) => { const g = new T.Group(); g.position.set(X(i, 1.08), HI + 0.28, FAR - 0.75); root.add(g); const sg = sign(i, 0.5); sg.position.set(X(i, 0.86) - 1.5, HI + 0.35, FAR + 1.3); root.add(sg); return { g, sg, tag: s.word('', V(X(i, 1.08) + 1.42, HI + 0.8, FAR - 0.6), { size: 72, color: '#ffe27a' }) }; });
  const kilos = [0, 1, 2, 3].map((i) => { const t = s.word('', () => at(i, 0.27, 0, 0.1), { size: 104, color: '#fffaf0' }); t.k = 0; return t; });
  const showLoads = (load) => { const top = Math.max(...load); kilos.forEach((t, i) => { const was = t.n.textContent, now = `${load[i]}${load[i] === top && top ? '!' : ''}`; t.n.textContent = now; t.n.style.color = load[i] === top && top ? '#ffd23e' : '#fffaf0'; const big = load[i] === top && top ? 1.25 : 0.9; if (was !== now) s.tween(260, (k) => (t.k = big * (1.5 - 0.5 * k))); }); }, hideLoads = () => kilos.forEach((t) => (t.k = 0));
  const beast = bertha(); root.add(beast.g); beast.g.position.set(0, -6, -5.4); const spot = new Map();
  // lanterns: five hang over the bridges at night, and everybody carries one
  const lamps = [0, 1, 2, 3, 4].map(() => { const l = lantern(0.3); l.visible = false; root.add(l); return { l, at: null }; });
  s.every((dt, t) => {
    time = t; draw(); beast.idle(t); lamps.forEach((q, k) => { if (q.at) { q.l.position.copy(q.at); q.l.position.y += 0.05 * Math.sin(t * 2 + k); q.l.rotation.z = 0.12 * Math.sin(t * 1.7 + k * 2); } });
    for (const [p, q] of spot) { const a = s.actor(p); if (a && q.on) { at(q.i, q.u, q.x, q.h || 0.05, A); a.root.position.copy(A); } }
  });
  const places = [], who = (p) => m.ps.indexOf(p), each = (f) => m.ps.forEach((p, i) => { const a = s.actor(p); if (a) f(a, p, i); }), clearLamps = () => lamps.forEach((q) => { q.at = null; q.l.visible = false; });
  const lineUp = () => { w.shot(CHOOSE, 0); spot.clear(); clearLamps(); hideLoads(); each((a, p, i) => { places[i] = foot(w, w.slotX(i, n), 893); s.still(p); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(BIG); a.root.visible = true; a.put(places[i], 0).play('idle').face('idle').lookAt(null); a.hold(null, 'R'); if (stage === 3) a.hold(lantern(0.13), 'L'); }); };
  const close = (x, ms) => w.shot({ pos: [x, 3.1, 2.4], look: [x, -0.75, -5], fov: 36 }, ms);
  return {
    /** a new hour: 1 morning, 2 windy evening, 3 lantern night */
    stage(k) { stage = k; if (w.set && w.set.hour) w.set.hour(k - 1, k > 1 ? 1400 : 0); beast.cap.visible = k === 3; lineUp(); w.shot({ pos: [k === 2 ? 4 : -4, 6.2, 9], look: [0, 0.6, -5], fov: 38 }, 0); w.shot(CHOOSE, 1700); },
    ready(worth, x) {
      br.forEach((b) => Object.assign(b, { sag: 0.35, wob: stage === 2 ? 0.07 : 0.03, cut: 0 })); lineUp(); beast.g.position.set(0, -6, -5.4);
      heaps.forEach((h, i) => { h.g.clear(); h.g.add(fruit(worth[i])); h.g.scale.setScalar(0.01); h.g.visible = h.sg.visible = true; s.tween(450, (k) => h.g.scale.setScalar(Math.max(0.01, k)), { delay: i * 90, e: ease.back }); h.tag.n.textContent = '×' + worth[i] * x; h.tag.n.style.opacity = 1; });
    },
    /** how many have hung a lantern on each bridge */
    lanterns(crowd) { let k = 0; clearLamps(); crowd.forEach((c0, i) => { for (let q = 0; q < c0; q++) { const o = lamps[k++]; if (!o) return; o.at = at(i, 0.8 - 0.14 * (q >> 1), c0 === 1 ? 0 : q % 2 ? 0.55 : -0.55, 0.95).clone(); o.l.visible = true; } }); },
    walk(on) {
      w.shot(WALK, 900); each((a, p, i) => { if (!on.some((l) => l.includes(p))) { a.play(p.up || p.bot ? 'think' : 'sleep'); s.move(p, V(places[i].x * 0.8, 0, 0.5), 600); } });
      on.forEach((list, i) => list.forEach((p, k) => {
        const a = s.actor(p); if (!a) return; // zigzag, so no face hides behind a neighbour
        const size = list.length, x = size < 2 ? 0 : k % 2 ? 0.55 : -0.55, u = 0.47 + (size < 3 ? 0.05 : 0.105) * ((size - 1) / 2 - k), q = { i, u: 0, x, on: false }; spot.set(p, q); a.play('run');
        s.move(p, at(i, 0, x), 400, { ry: Math.PI, end: () => { q.on = true; br[i].wob = 0.09; s.tween(850 - k * 20, (e) => (q.u = u * e), { e: ease.lin, end: () => { const r = a.root; a.play('balance').face('idle'); s.tween(260, (e) => (r.rotation.y = Math.PI * (1 - e))); } }); } });
      }));
    },
    mischief(load) { showLoads(load); },
    shake(p, i, load) {
      const a = s.actor(p), b = br[i], q = spot.get(p); showLoads(load); s.tween(1100, (k, r) => { b.wob = 0.09 + 0.3 * Math.sin(Math.PI * Math.min(1, r * 1.1)) ; b.sag = Math.min(0.9, b.sag + 0.006); }, { end: () => (b.wob = 0.1) });
      if (a) { a.face('smug').lookAt(at(i, 0.5, 0, 1).clone()); a.react('strain', { len: 1 }); const side = q ? Math.sign(X(i, 0.5) - X(q.i, 0.5)) : 0; if (side) s.tween(700, (k, r) => (a.root.rotation.y = side * 0.9 * Math.sin(r * Math.PI))); }
      for (const [o, z] of spot) if (z.i === i && o !== p) { const v = s.actor(o); if (v) { v.play('balance').face('shock'); v.react('jump'); } }
      s.sparks.burst({ at: at(i, 0.5, 0, 0.2).clone(), n: 16, color: ['#e8c98a', colorOf(i), '#8a5a37'], v: [0, 2.5, 1], s: 2.4, size: 0.1 }); w.bump(0.1);
    },
    brace(p, i, load) { const a = s.actor(p); showLoads(load); br[i].wob *= 0.4; if (a) { a.play('strain').face('angry'); s.later(900, () => { if (spot.has(p) && !br[i].cut) a.play('balance').face('smug'); }); } const o = at(i, 0.5, 0, 0.5).clone(); s.sparks.burst({ at: o, n: 10, color: ['#fff6c8', '#ffe27a'], v: [0, 3, 1], s: 1.6, size: 0.1 }); },
    creak(load) {
      each((a) => a.lookAt(null)); w.shot({ pos: [0, 6.9, 5.8], look: [0, 0.75, -5], fov: 35.5 }, 1800); load.forEach((l, i) => { if (!l) return; const b = br[i], s0 = b.sag; s.tween(1200, (k) => { b.sag = s0 + 0.08 * l * k; b.wob = 0.09 + 0.05 * k; }); }); for (const [p] of spot) { const a = s.actor(p); if (a) a.play('balance').face('shock'); }
    },
    /** it goes. They hang in the air for a moment, looking at us */
    snap(bad, on) {
      const b = br[bad], x = X(bad, 0.5), out = on[bad]; hideLoads(); b.cut = 0.001; b.wob = 0; w.bump(0.35); s.tween(700, (k) => (b.cut = Math.max(0.001, k)), { e: ease.bounce }); s.sparks.burst({ at: V(x, 0.2, -4.8), n: 30, color: [colorOf(bad), '#e8c98a', '#8a5a37'], v: [0, 3, 1], s: 2.8, size: 0.13 }); w.cue('gasp');
      if (!out.length) return; close(x, 260); beast.g.position.x = x; beast.rise(s);
      out.forEach((p, k) => { const a = s.actor(p), q = spot.get(p); if (!a || !q) return; q.on = false; a.root.rotation.set(0, 0, 0); a.play('fall').face('shock'); const to = V(x + (out.length < 2 ? 0 : (k / (out.length - 1) - 0.5) * 2.7), -0.75 - (k % 2) * 0.35, -3.7 - (k % 2) * 0.5); s.move(p, to, 950, { e: (z) => 1 - Math.pow(1 - z, 3) }); });
    },
    /** got the rope in time: swing to the end of the hanging half */
    grab(p) { const a = s.actor(p), q = spot.get(p); if (!a || !q) return; const k = [...spot.values()].filter((z) => z.hang).length; q.hang = true; Object.assign(q, { u: 0.7 + 0.045 * k, x: [0, -0.8, 0.8, -0.4, 0.4][k % 5], h: -0.45 }); a.play('hang').face('happy'); s.move(p, V(X(q.i, 0.75) + q.x * SIDE, -1.35 + k * 0.35, FAR + 0.8), 260, { arc: 0.3, e: ease.out, end: () => { q.on = true; } }); s.sparks.burst({ at: a.root.position.clone(), n: 8, color: ['#fff6c8', '#ffe27a'], v: [0, 2, 1], s: 1.5, size: 0.1 }); },
    /** the rest go into the hippo, and come out again */
    drop(wet, held, bad) {
      const x = bad < 0 ? 0 : X(bad, 0.5); if (!wet.length) { w.shot({ pos: [x, 2.4, -0.6], look: [x, 0.2, -9], fov: 36 }, 350); s.later(500, () => beast.sink(s)); } else {
        w.shot({ pos: [x, 2.0, 1.3], look: [x, -1.5, -5], fov: 36 }, 420); beast.eat(s, 1350); s.later(1340, () => { w.bump(0.25); s.sparks.burst({ at: V(x, WATER + 1.4, -4.3), n: 46, color: ['#d9f6fb', '#7fd3e6', '#ffffff'], v: [0, 7, 3], s: 2.6, size: 0.15 }); });
        wet.forEach((p, k) => { const a = s.actor(p); if (!a) return; const off = (k - (wet.length - 1) / 2) * 0.5; a.play('swim').face('shock'); s.move(p, V(x + off * 0.7, WATER - 0.9, -5.1), 430, { e: ease.in, delay: 40 + k * 25, end: () => { a.root.visible = false; } });
          s.later(1360 + k * 60, () => { a.root.visible = true; a.root.position.set(x, WATER + 1.3, -4.4); a.play('fall').face('dizzy'); s.move(p, V(x + off * 1.6, 1.0 + (k % 2) * 0.4, -0.9), 900, { arc: 1.3, spin: -1, e: ease.lin, end: () => { a.root.visible = false; a.root.rotation.x = 0; } }); }); });
      }
      held.forEach((p, k) => s.later((wet.length ? 1500 : 500) + k * 120, () => { const a = s.actor(p), q = spot.get(p); if (!a || !q) return; const u0 = q.u; a.play('climb').face('smug'); a.root.rotation.y = Math.PI; s.tween(700, (e) => { q.u = u0 + (1.04 - u0) * e; }, { e: ease.lin, end: () => { q.on = false; a.root.rotation.y = 0; a.put(V(X(q.i, 1.02) + (k - (held.length - 1) / 2) * 0.9, HI, FAR - 0.1)).play('cheer'); } }); }));
    },
    feast(on, bad, worth) {
      const xs = []; on.forEach((l, i) => { if (i !== bad && l.length) xs.push(X(i, 1.05)); }); const cx = (Math.min(...xs) + Math.max(...xs)) / 2, d = Math.max(7.4, (Math.max(...xs) - cx + 1.5) * 1.75); w.shot({ pos: [cx, HI + 1.7, FAR + d], look: [cx, HI + 1.1, FAR - 0.4], fov: 34 }, 650); heaps.forEach((h) => (h.sg.visible = false));
      on.forEach((list, i) => { if (i === bad || !list.length) return; br[i].wob = 0.04; const o = heaps[i], cols = list.length;
        list.forEach((p, k) => { const a = s.actor(p), q = spot.get(p); if (!a || !q) return; const u0 = q.u, r = a.root; a.play('run').face('happy'); r.rotation.y = Math.PI; s.tween(520, (e) => (q.u = u0 + (1 - u0) * e), { delay: k * 50, e: ease.lin, end: () => { q.on = false; s.move(p, V(X(i, 1.05) + (k - (cols - 1) / 2) * Math.min(1.15, 3.6 / cols), HI, FAR - 0.1 - (k % 2) * 0.15), 220, { arc: 0.5, ry: 0, turn: 1.2, end: () => { a.play('cheer').face('happy'); a.hold(oneFruit(worth[i]), 'R'); } }); } }); });
        s.later(780, () => { s.sparks.burst({ at: V(X(i, 1.08), HI + 0.8, FAR - 0.5), n: 16, color: ['#ffd23e', '#ff8a3c', '#fff6c8'], v: [0, 5, 1], s: 1.6, size: 0.11 }); o.g.visible = false; o.tag.n.style.opacity = 0; }); });
      s.later(700, () => heaps.forEach((h) => (h.tag.n.style.opacity = 0)));
    },
    home() { lineUp(); br.forEach((b) => Object.assign(b, { sag: 0.35, wob: 0.03, cut: 0 })); heaps.forEach((h) => { h.g.visible = false; h.tag.n.style.opacity = 0; }); },
    done() { each((a) => a.root.rotation.set(0, 0, 0)); },
  };
}

/** a glowing glass lantern, r = its radius, hanging from its ring */
function lantern(r) { const g = new T.Group(), c = new Clay(), b = new T.Mesh(new T.SphereGeometry(r, 14, 10), new T.MeshBasicMaterial({ color: 0xffa62e, toneMapped: false })); c.cyl('#5b3a20', [0, r * 0.95, 0], r * 0.7, r * 0.4, r * 0.4, undefined, 10); c.cyl('#5b3a20', [0, -r * 0.95, 0], r * 0.4, r * 0.7, r * 0.3, undefined, 10); for (let k = 0; k < 4; k++) { const a = k * 1.571; c.rod('#5b3a20', [[0, r, 0], [Math.cos(a) * r * 1.08, 0, Math.sin(a) * r * 1.08], [0, -r, 0]], r * 0.07, 8, 4); } c.add(new T.TorusGeometry(r * 0.25, r * 0.07, 6, 10), '#e0a020', [0, r * 1.35, 0]); const f = c.mesh({ cast: false }); g.add(b, f, glow('#ff9a2a', r * 9, 0.6)); return g; }

const FRUIT = { 1: ['#f7c531', '#fff08a'], 2: ['#ff7b2e', '#ffc04a'], 3: ['#e0315f', '#ff8a7a'], 4: ['#8d3fd1', '#e08bff'] };
function oneFruit(v) { const c = new Clay(); c.ball(FRUIT[v], [0, -0.12, 0], [0.2, 0.22, 0.2]); c.leaf('#3fa648', [0, 0.06, 0], [0.5, 0, 0.6], 0.24, 0.12); return c.mesh({ rough: 0.35 }); }
function fruit(v) {
  const c = new Clay(), at = [[[0, 0]], [[-0.36, 0], [0.36, 0]], [[-0.4, 0], [0.4, 0], [0, 0.62]], [[-0.44, 0], [0.44, 0], [0, 0.6], [0, 0, 0.42]]][v - 1];
  c.cyl(['#6b4423', '#b98650'], [0, -0.2, 0], 0.85, 0.95, 0.35); at.forEach(([x, y, z = 0], k) => { c.ball(FRUIT[v], [x, 0.38 + y, z], [0.42, 0.42, 0.4], [0, 0, k], 18); c.leaf('#3fa648', [x, 0.76 + y, z], [0.6, k, 0.5], 0.4, 0.2); c.leaf('#58c255', [x, 0.76 + y, z], [0.5, k + 2, -0.6], 0.34, 0.18); }); return c.mesh({ rough: 0.35, receive: true });
}
function bertha() {
  const g = new T.Group(), top = new T.Group(), skin = ['#8a5f9e', '#c79bd6'], c = new Clay(); // lower jaw and body
  c.add(lumpy(new T.SphereGeometry(1, 24, 16), 0.04), skin, [0, -0.9, -0.2], [0, 0, 0], [1.75, 1.0, 1.5]); c.add(new T.SphereGeometry(1, 22, 12, 0, 7, 0, Math.PI / 2), '#e8587e', [0, -0.12, 0.1], [0, 0, 0], [1.4, 0.12, 1.2]); c.ball('#ff8fa9', [0, 0, 0.35], [0.75, 0.16, 0.8]); for (const x of [-1, -0.5, 0.5, 1]) c.cyl('#fffbe8', [x, 0.12, 0.95 - Math.abs(x) * 0.3], 0.15, 0.1, 0.42); g.add(c.mesh({ rough: 0.4 }));
  const u = new Clay(); u.add(lumpy(new T.SphereGeometry(1, 26, 16), 0.04), skin, [0, 0.42, 1.05], [0, 0, 0], [1.7, 0.68, 1.35]); u.ball(skin, [0, 0.62, 0.1], [1.25, 0.8, 1.0]); u.ball('#e8587e', [0, 0.1, 1.1], [1.35, 0.3, 1.1]); for (const x of [-0.8, 0.8]) { u.cyl('#fffbe8', [x, -0.2, 1.85], 0.1, 0.15, 0.42); u.ball('#5d3b70', [x * 0.62, 0.95, 2.05], [0.17, 0.12, 0.14]); u.ball(skin, [x * 1.1, 1.45, -0.3], [0.26, 0.32, 0.14]); u.ball('#ff9fc0', [x * 1.1, 1.45, -0.18], [0.15, 0.2, 0.08]); } top.add(u.mesh({ rough: 0.4 }));
  const e = eyes([[-0.55, 1.35, 0.5, 0.33], [0.55, 1.35, 0.5, 0.33]], { lid: 0x9a6db0 }); top.add(e); top.position.set(0, 0.05, -0.95); g.add(top); let gape = 0;
  const n = new Clay(); n.rod(['#5b6fe0', '#8fa2ff'], [[0, 0, 0], [0, 0.35, -0.05], [0.25, 0.7, -0.12], [0.62, 0.66, -0.1]], 0.2, 14, 12); n.add(new T.ConeGeometry(0.62, 0.7, 20), '#5b6fe0', [0, 0.28, 0]); n.add(new T.TorusGeometry(0.58, 0.13, 10, 24), '#fffaf0', [0, -0.03, 0], [Math.PI / 2, 0, 0]); n.ball('#fffaf0', [0.72, 0.6, -0.1], 0.2); const cap = n.mesh({ rough: 0.9 }); cap.position.set(0.1, 1.52, -0.15); cap.rotation.z = -0.15; cap.visible = false; top.add(cap);
  return { g, cap, idle(t) { top.rotation.x = -gape * 1.15; e.userData.look(Math.sin(t * 1.3) * 0.5, gape ? 0.7 : 0); e.userData.shut(gape > 0.6 ? 0 : 0.35 + (Math.sin(t * 2.1) > 0.97 ? 0.6 : 0)); },
    rise(s) { const G = g.position; G.y = -6; s.tween(420, (k) => { G.y = -6 + 3.1 * k; gape = k; }, { delay: 120, e: ease.back, end: () => s.sparks.burst({ at: V(G.x, WATER + 0.2, -4.2), n: 18, color: ['#d9f6fb', '#7fd3e6'], v: [0, 4, 1], s: 2, size: 0.12 }) }); },
    eat(s, spit) { s.tween(150, (k) => (gape = 1 - k), { delay: 520, end: () => s.w.bump(0.2) }); s.tween(560, (k, r) => { const q = 1 + 0.13 * Math.sin(r * 18) * (1 - r * 0.3); g.scale.set(q, 2 - q, q); }, { delay: 700, end: () => g.scale.setScalar(1) }); s.tween(140, (k) => (gape = 0.9 * k), { delay: spit - 60 }); s.tween(500, (k) => (gape = 0.9 * (1 - k)), { delay: spit + 600 }); },
    sink(s) { const y0 = g.position.y; s.tween(500, (k) => { g.position.y = y0 - 3 * k; gape = 1 - k; }); } };
}

function scenery(root) {
  const r = seeded(77), c = new Clay(), box = new T.BoxGeometry(1, 1, 1, 26, 8, 4), rock = ['#6e4a35', '#c98f5a'];
  c.add(lumpy(box.clone(), 0.03, 14), rock, [0, -4.35, 5.3], [0, 0, 0], [40, 8, 11.4]); c.add(lumpy(box.clone(), 0.03, 14, 4), rock, [0, -3.4, FAR - 4.2], [0, 0, 0], [40, 8, 8]); // two cliffs
  c.add(lumpy(new T.BoxGeometry(1, 1, 1, 30, 1, 6), 0.02, 12), ['#3f8f3a', '#7ccc4b'], [0, -0.2, 5.25], [0, 0, 0], [40, 0.4, 11.8]); c.add(lumpy(new T.BoxGeometry(1, 1, 1, 30, 1, 6), 0.02, 12, 2), ['#3f8f3a', '#74c648'], [0, HI - 0.2, FAR - 4.1], [0, 0, 0], [40, 0.4, 8.4]);
  for (let i = 0; i < 4; i++) for (const [u, h] of [[0, 0], [1, HI]]) for (const d of [-1, 1]) { c.cyl(['#5b3a20', '#a87443'], [X(i, u) + d * 1.32, h + 0.45, NEAR + 0.12 - (LEN + 0.24) * u], 0.13, 0.11, 1.15); c.ball(colorOf(i), [X(i, u) + d * 1.32, h + 1.08, NEAR + 0.12 - (LEN + 0.24) * u], 0.16); }
  root.add(c.mesh({ receive: true, rough: 0.9 }));
  const l = new Clay(), g = ['#2f8f3f', '#4fb548', '#7fd14f', '#24744a']; for (let k = 0; k < 46; k++) { const far = k < 28, x = far ? -17 + (k / 27) * 34 : (k % 2 ? 1 : -1) * (7.6 + r() * 2.5), z = far ? FAR - 2.6 - r() * 3 : 2.5 - r() * 3.2, n = 6; for (let q = 0; q < n; q++) l.leaf([g[3], g[Math.floor(r() * 3)]], [x, far ? HI : 0, z], [0.35 + r() * 0.75, (q / n) * 6.28 + r(), 0], (far ? 2.3 : 1.1) * (0.7 + r() * 0.7), 0.55, 0.5); } root.add(l.mesh({ double: true, rough: 0.6 }));
  // moss fringe hanging over the edges, then the river
  const f = new Clay(); for (let k = 0; k < 70; k++) f.leaf(['#7ccc4b', '#2f7d3a'], [-15 + (k / 69) * 30, k % 2 ? 0.02 : HI + 0.02, k % 2 ? NEAR - 0.02 : FAR + 0.12], [Math.PI + (k % 2 ? -0.1 : 0.12), 0, (r() - 0.5) * 0.4], 0.5 + r() * 0.9, 0.36, 0.1); root.add(f.mesh({ double: true, cast: false }));
  const river = K.water({ w: 46, d: 11, c: 0x27b3c4, deep: 0x0f6f8f, wave: 0.05, flow: [0.5, 0] }); river.position.set(0, WATER, -4.8); root.add(river);
  const w = new Clay(); for (let k = 0; k < 30; k++) w.ball('#c9f3f7', [-14 + r() * 28, WATER + 0.01, -1.5 - r() * 7], [0.5 + r() * 0.9, 0.02, 0.05], undefined, 8); root.add(w.mesh({ cast: false }));
}
