// The gorge for Wobbly Bridges: four painted rope bridges and Bertha, a hippo who has learned to wait underneath. Morning, red evening, lantern night.
import { T, V, K, Clay, Show, colorOf, ease, eyes, glow, lumpy, seeded, sign } from './_craft.js';

const NEAR = -0.6, FAR = -9, HI = 1, WATER = -2.75, LEN = NEAR - FAR, PLANKS = 17, BIG = 1.4, SIDE = 1.2, REST = -0.25;
const X = (i, u) => (i - 1.5) * (3.1 + 0.75 * u), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), UP = V(0, 1, 0);
const CAM = { pos: [0, 7.2, 8.2], look: [0, 0.6, -3.9], fov: 35 }, SPOTS = [[[0, 0]], [[0, -0.58], [0, 0.58]], [[0.07, -0.58], [0.07, 0.58], [-0.08, 0]], [[0.08, -0.58], [0.08, 0.58], [-0.07, -0.58], [-0.07, 0.58]], [[0.12, -0.58], [0.12, 0.58], [0, 0], [-0.12, -0.58], [-0.12, 0.58]]]; // who stands where on a bridge: [along, across]

export function bridges(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), root = w.add(new T.Group()), n = m.ps.length; let stage = 1; if (w.set && w.set.dress) w.set.dress('gorge');
  scenery(root);
  // moving parts
  const br = [0, 1, 2, 3].map(() => ({ sag: 0.35, wob: 0.03, cut: 0 })), planks = new T.InstancedMesh(new T.BoxGeometry(2.55, 0.1, 0.4), K.mat(0xffffff, { rim: 0.2, glow: 0.16 }), 4 * PLANKS), ropes = new T.InstancedMesh(new T.CylinderGeometry(0.05, 0.05, 1, 6), K.mat(0xe8c98a, { matte: true }), 4 * PLANKS * 4);
  planks.castShadow = planks.receiveShadow = true; planks.frustumCulled = ropes.frustumCulled = false; const c = new T.Color(); for (let i = 0; i < 4; i++) for (let k = 0; k < PLANKS; k++) planks.setColorAt(i * PLANKS + k, c.set(colorOf(i)).multiplyScalar((k % 2 ? 0.8 : 1) * (i > 1 ? 0.72 : 0.95))); root.add(planks, ropes);
  let time = 0, weak = -1;
  /** a point on bridge i: u 0 near … 1 far, side -1..1, h above the planks */
  const at = (i, u, side = 0, h = 0, out = new T.Vector3()) => {
    const b = br[i], z = NEAR - LEN * u, y = HI * u - (b.sag + 0.28 * (b.kick || 0)) * 4 * u * (1 - u) + Math.sin(time * 5 + u * 9 + i) * b.wob * Math.sin(u * Math.PI), x = X(i, u) + side * SIDE + Math.sin(time * 3.1 + i) * b.wob * Math.sin(u * Math.PI) * 1.5;
    if (b.cut > 0) { const far = u > 0.5, d = (far ? 1 - u : u) * LEN, th = b.cut * (1.5 + 0.12 * Math.sin(time * 6)); return out.set(x, (far ? HI : 0) - d * Math.sin(th) + h * Math.cos(th), far ? FAR + d * Math.cos(th) - h * Math.sin(th) : NEAR - d * Math.cos(th) + h * Math.sin(th)); }
    return out.set(x, y + h, z);
  };
  const rope = (k, a, b) => { S.subVectors(b, a); const l = S.length(); Q.setFromUnitVectors(UP, S.divideScalar(l || 1)); M.compose(A.addVectors(a, b).multiplyScalar(0.5), Q, S.set(1, l, 1)); ropes.setMatrixAt(k, M); };
  const p1 = V(), p2 = V();
  const draw = () => {
    for (let i = 0; i < 4; i++) for (let k = 0; k < PLANKS; k++) {
      const u = (k + 0.5) / PLANKS, u1 = k / PLANKS, u2 = (k + 1) / PLANKS, gap = (br[i].cut > 0 && k === (PLANKS >> 1)) || (i === weak && k % 4 === 1); at(i, u1, 0, 0, p1); at(i, u2, 0, 0, p2); const pitch = Math.atan2(p2.y - p1.y, -(p2.z - p1.z)); M.compose(at(i, u, 0, 0, B), Q.setFromEuler(E.set(pitch, 0, 0)), S.setScalar(gap ? 0.001 : 1)); planks.setMatrixAt(i * PLANKS + k, M);
      const o = (i * PLANKS + k) * 4; [-1, 1].forEach((d, q) => { at(i, u1, d, 0.8, p1); at(i, u2, d, 0.8, p2); if (gap && i !== weak) p2.copy(p1); rope(o + q, p1, p2); at(i, u1, d, 0, p2); rope(o + 2 + q, p1, p2); });
    }
    planks.instanceMatrix.needsUpdate = ropes.instanceMatrix.needsUpdate = true;
  };
  // a sign on the far side of every bridge, and the red glow of the one that is giving way
  const signs = [0, 1, 2, 3].map((i) => { const g = sign(i, 0.66); g.position.set(X(i, 1), HI + 1.15, FAR - 0.5); root.add(g); return g; }), alarm = glow('#ff2a10', 6.5, 0); root.add(alarm);
  const beast = bertha(); root.add(beast.g); beast.g.position.set(0, -6, -5.4); const spot = new Map(), afloat = new Map(), dead = new Set();
  s.every((dt, t) => {
    time = t; for (const b of br) b.kick = (b.kick || 0) * Math.exp(-5 * dt); draw(); beast.idle(t); signs.forEach((g, i) => { g.rotation.z = i === weak ? 0.35 * Math.sin(t * 38) : 0; }); if (weak >= 0) { alarm.position.copy(at(weak, 0.5, 0, 0.5, A)); alarm.position.z += 1.2; alarm.material.opacity = 0.75 + 0.25 * Math.sin(t * 24); if (Math.random() < dt * 26) s.sparks.burst({ at: at(weak, 0.3 + Math.random() * 0.4, Math.random() * 2 - 1, 0, V()), n: 2, color: ['#8a5a37', '#e8c98a', '#ffffff'], v: [0, 1.6, 0.5], s: 1.3, size: 0.09, life: 0.6 }); } else alarm.material.opacity = 0;
    for (const [p, f] of afloat) { const a = s.actor(p); if (a && f.on) { a.root.position.set(f.x + 0.12 * Math.sin(t * 0.9 + f.x * 3), WATER - 0.4 + 0.09 * Math.sin(t * 2.2 + f.x), f.z); a.root.rotation.set(0, 0.25 * Math.sin(t * 0.7 + f.z), 0.09 * Math.sin(t * 1.7 + f.x)); } }
    for (const [p, q] of spot) { const a = s.actor(p); if (a && q.on) { at(q.i, q.u, q.x, q.h || 0.05, A); a.root.position.copy(A); } }
  });
  const each = (f) => m.ps.forEach((p, i) => { const a = s.actor(p); if (a) f(a, p, i); }), places = m.ps.map((p, i) => V((w.slotX(i, n) - 960) / 158, 0, REST));
  /** everybody on bridge i shuffles up or closes the gap */
  const settle = (i) => { const l = [...spot].filter(([, q]) => q.i === i), at0 = SPOTS[Math.min(5, l.length) - 1]; l.forEach(([, q], k) => { const [u, x] = at0[k % at0.length], u0 = q.u, x0 = q.x; q.tu = 0.5 + u; q.tx = x; if (q.on) s.tween(220, (e) => { q.u = u0 + (0.5 + u - u0) * e; q.x = x0 + (x - x0) * e; }); }); };
  const bank = () => { each((a, p, i) => { s.still(p); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(BIG); a.root.visible = true; a.put(places[i], 0).play('idle').face('idle').lookAt(null); a.hold(null, 'R'); }); spot.clear(); };
  w.shot(CAM, 0); bank();
  /** the wet ones paddle to where they can be seen: the gaps of missing bridges, or between two bridges */
  const drift = () => { const f = [...afloat.values()], gaps = [...dead].sort().map((i) => X(i, 0.75)), spare = gaps.length ? gaps : [-1, 0, 1].map((k) => k * 3.62), cnt = {}; f.forEach((q, k) => { const g = k % spare.length, nth = (cnt[g] = (cnt[g] || 0) + 1) - 1, all0 = Math.ceil((f.length - g) / spare.length), x0 = q.x, x1 = spare[g] + (nth - (all0 - 1) / 2) * 1.25; s.tween(700, (e) => (q.x = x0 + (x1 - x0) * e)); }); };
  const hour = () => { const f = afloat.size / Math.max(1, n - 1); if (w.set && w.set.hour) w.set.hour(Math.min(2, f * 2.4), 900); };
  return {
    start() { if (w.set && w.set.hour) w.set.hour(0); beast.cap.visible = false; w.shot({ pos: [-2.2, 6.2, 8.2], look: [0, 1.3, -3], fov: 37 }, 0); w.shot(CAM, 1300); },
    ready(k) { stage = Math.min(4, k); weak = -1; drift(); [0, 1, 2, 3].forEach((i) => { const b = br[i]; if (!dead.has(i)) Object.assign(b, { sag: 0.35, wob: 0.03 + stage * 0.02, cut: 0 }); }); each((a, p) => { if (!afloat.has(p)) a.play(spot.has(p) ? 'balance' : 'idle').face('idle').lookAt(null); }); },
    /** nobody on it: it gives up by itself */
    drop(i) { const b = br[i]; if (dead.has(i)) return; dead.add(i); s.tween(600, (k) => (b.cut = Math.max(0.001, k)), { e: ease.bounce }); s.tween(400, (k) => signs[i].scale.setScalar(Math.max(0.01, 1 - k))); },
    /** two left: night falls, the nightcap goes on, everybody gets a lantern */
    duel() { beast.cap.visible = true; if (w.set && w.set.hour) w.set.hour(2, 900); each((a, p) => { if (!afloat.has(p)) a.hold(lantern(0.13), 'L'); }); },
    /** this one is cracking */
    weak(i, ms) { weak = i; const b = br[i], s0 = b.sag; b.kick = 0.8; w.bump(0.08); s.tween(ms, (k) => { if (weak !== i) return; b.sag = s0 + 0.5 * k; b.wob = 0.12 + 0.14 * k; }); each((a, p) => { const q = spot.get(p); if (q && q.i === i) a.face('shock'); }); },
    again() { weak = -1; each((a, p) => { if (!afloat.has(p)) a.play('jump', { restart: true }).face('happy'); }); },
    heckle(p) { const f = afloat.get(p), a = s.actor(p); if (!f || !f.on || !a) return; a.react('throw'); s.sparks.burst({ at: V(f.x, WATER + 0.9, f.z + 0.3), n: 12, color: ['#d9f6fb', '#7fd3e6', '#ffffff'], v: [(Math.random() - 0.5) * 3, 7, 0.5], s: 1, size: 0.11 }); },
    /** one leap and you are there */
    run(p, i) {
      const a = s.actor(p), old = spot.get(p); if (!a) return; const q = { i, u: 0.5, x: 0, on: false }; spot.delete(p); spot.set(p, q); if (old) settle(old.i); settle(i); q.u = q.tu; q.x = q.tx;
      a.play('jump', { restart: true, fade: 0.05 }).face('happy'); const from = a.root.position.clone(), to = V(); s.still(p);
      const j = s.tween(360, (k, r) => { if (spot.get(p) !== q) return; at(i, q.tu, q.tx, 0.05, to); a.root.position.lerpVectors(from, to, r); a.root.position.y += Math.sin(r * Math.PI) * 1.7; a.root.rotation.y = Math.sin(r * Math.PI) * 0.7 * Math.sign(to.x - from.x); }, { e: ease.lin, end: () => { if (spot.get(p) !== q) return; q.u = q.tu; q.x = q.tx; q.on = true; a.root.rotation.y = 0; a.play('balance').face('idle'); const b = br[i]; b.kick = 1; s.sparks.burst({ at: a.root.position.clone(), n: 6, color: ['#e8c98a', '#b98650'], v: [0, 1.6, 0.6], s: 1.4, size: 0.07 }); } }); s.moves.set(p, j);
    },
    snap(bad, lost, wet, mend) {
      weak = -1; const b = br[bad], x = X(bad, 0.5), out = [...lost, ...wet]; if (!mend) dead.add(bad); else s.later(1300, () => { b.sag = 0.35; s.tween(380, (k) => (b.cut = Math.max(0.001, 1 - k)), { end: () => (b.cut = 0) }); }); b.cut = 0.001; b.wob = 0; w.bump(0.35); s.tween(600, (k) => (b.cut = Math.max(0.001, k)), { e: ease.bounce }); if (!mend) s.tween(400, (k) => signs[bad].scale.setScalar(Math.max(0.01, 1 - k))); s.sparks.burst({ at: V(x, 0.2, -4.8), n: 30, color: [colorOf(bad), '#e8c98a', '#8a5a37'], v: [0, 3, 1], s: 2.8, size: 0.13 }); w.cue('gasp'); w.shot({ pos: [x * 0.8, 5.3, 4.6], look: [x * 0.86, 0.15, -4.9], fov: 34 }, 260); beast.g.position.x = x; beast.rise(s);
      out.forEach((p, k) => {
        const a = s.actor(p), q = spot.get(p), off = k - (out.length - 1) / 2; if (!a) return; spot.delete(p); if (q) q.on = false; s.still(p); a.root.rotation.set(0, 0, 0); a.play('fall', { fade: 0.05 }).face('shock'); const y0 = a.root.position.y, f = { x: x + off * Math.min(1.05, 2.4 / out.length), z: -6.3 - (k % 2) * 0.5, on: false }, back = wet.includes(p), home = places[m.ps.indexOf(p)]; if (!back) afloat.set(p, f);
        s.move(p, V(x + off * 0.62, y0 - 0.25, -4.7), 380, { e: ease.out, end: () => s.move(p, V(x + off * 0.32, WATER - 1.1, -5.1), 330, { e: ease.in, end: () => { a.root.visible = false; } }) });
        // Bertha does not like the taste: back into the river, with a lily pad
        s.later(1320 + k * 50, () => { a.root.visible = true; a.hold(null, 'L'); a.hold(lily(k), 'head'); a.root.position.set(x, WATER + 1.4, -4.4); a.play('fall').face('dizzy'); if (back) { s.move(p, home, 520, { arc: 3.6, spin: -1, e: ease.lin, end: () => { if (spot.has(p)) return; a.root.rotation.set(0, 0, 0); a.play('dizzy').face('dizzy'); s.sparks.burst({ at: home.clone(), n: 10, color: ['#d9f6fb', '#7fd3e6'], v: [0, 2.4, 0.5], s: 1.4, size: 0.09 }); } }); return; } s.move(p, V(f.x, WATER - 0.4, f.z), 520, { arc: 2.2, spin: 1, e: ease.lin, end: () => { a.root.rotation.set(0, 0, 0); f.on = true; a.play('swim').face('sad'); s.sparks.burst({ at: V(f.x, WATER + 0.3, f.z), n: 14, color: ['#d9f6fb', '#7fd3e6'], v: [0, 4, 0.5], s: 1.6, size: 0.11 }); } }); });
      });
      if (out.length) { s.later(560, () => beast.eat(s, 760)); s.later(1290, () => { w.bump(0.2); s.sparks.burst({ at: V(x, WATER + 1.4, -4.3), n: 40, color: ['#d9f6fb', '#7fd3e6', '#ffffff'], v: [0, 8, 2], s: 2.6, size: 0.15 }); }); } s.later(1450, () => { w.shot(CAM, 420); beast.sink(s); hour(); });
      each((a, p) => { if (!afloat.has(p) && !wet.includes(p)) s.later(500, () => a.play('laugh').face('happy')); });
    },
    home(win) { weak = -1; beast.cap.visible = true; win.forEach((p) => { const a = s.actor(p), q = spot.get(p); if (!a) return; a.play('cheer').face('happy'); if (!q) return; s.later(700, () => w.shot({ pos: [X(q.i, 0.5) * 0.75, 5.2, 4.8], look: [X(q.i, 0.5) * 0.8, 1.15, -4.9], fov: 36 }, 900)); }); w.cue('cheer'); },
    done() { each((a) => { a.hold(null, 'L'); a.hold(null, 'head'); a.root.visible = true; a.root.rotation.set(0, 0, 0); }); },
  };
}

/** a glowing glass lantern, r = its radius, hanging from its ring */
function lantern(r) { const g = new T.Group(), c = new Clay(), b = new T.Mesh(new T.SphereGeometry(r, 14, 10), new T.MeshBasicMaterial({ color: 0xffa62e, toneMapped: false })); c.cyl('#5b3a20', [0, r * 0.95, 0], r * 0.7, r * 0.4, r * 0.4, undefined, 10); c.cyl('#5b3a20', [0, -r * 0.95, 0], r * 0.4, r * 0.7, r * 0.3, undefined, 10); for (let k = 0; k < 4; k++) { const a = k * 1.571; c.rod('#5b3a20', [[0, r, 0], [Math.cos(a) * r * 1.08, 0, Math.sin(a) * r * 1.08], [0, -r, 0]], r * 0.07, 8, 4); } c.add(new T.TorusGeometry(r * 0.25, r * 0.07, 6, 10), '#e0a020', [0, r * 1.35, 0]); const f = c.mesh({ cast: false }); g.add(b, f, glow('#ff9a2a', r * 9, 0.6)); return g; }

/** a lily pad for a hat, sometimes with its flower */
function lily(k) { const c = new Clay(); c.add(lumpy(new T.CylinderGeometry(0.44, 0.38, 0.05, 24, 1, false, 0.3, 5.7), 0.03, 4), ['#2f8f3f', '#7fd14f'], [0.05, 0, 0]); if (k % 2 === 0) for (let q = 0; q < 7; q++) c.leaf(['#ff7ab0', '#ffe0ee'], [0.2, 0.03, 0.12], [0.75, q * 0.9, 0], 0.28, 0.16, 0.3); const h = c.mesh({ double: true, rough: 0.5 }); h.position.set(0.08, 0.95, -0.08); h.rotation.set(-0.12, 0, -0.16); return h; }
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
