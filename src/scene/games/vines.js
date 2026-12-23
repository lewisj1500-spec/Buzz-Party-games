// The crossing: a trunk over the river and lianas from the canopy, seen from the side. The place, the lianas and the fruit are made in Blender (tools/blender/arena_crossing.py). Everybody's fruit has their own colour.
import { T, K, V, Show, ease } from './_craft.js';
import { arena, CROSSING_SHOT as CAM } from '../sets/arena.js';
import { Tags } from './_tags.js';
import { glb } from '../glb.js';

const TOP = 10.9, ROPE = 4.97, LONG = 5.75, REACH = 1.56, SIZE = 1.22, ARM = 0.235, WATER = -1.5, Z = 0.1, PI = Math.PI, KINDS = ['pome', 'plum', 'mango', 'melon', 'coco'], SPRAY = ['#e6f0e6', '#a9c4b8', '#7f9f94'];
const PULP = [['#a81824', '#d0404e', '#6e1018'], ['#2a50b4', '#4a6fd0', '#1c2f78'], ['#e0a422', '#f0c848', '#b87818'], ['#2aa58c', '#58c8b0', '#176a5a'], ['#ece6d8', '#fbf7ee', '#cfc4ac']], ROWS = 24;
/** stands in while there is no picture (?gfx=off): the rules go by where the bodies are */
const ghost = () => { const g = { root: new T.Group(), play: () => g, face: () => g }; return g; };
const S1 = new T.Vector3(), S2 = new T.Vector3(), E1 = new T.Vector3(), G = new T.Vector3(), D1 = new T.Vector3(), D2 = new T.Vector3(), D3 = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Zz = new T.Vector3(), P0 = new T.Vector3(), S0 = new T.Vector3(), Q0 = new T.Quaternion(), Q1 = new T.Quaternion(), M1 = new T.Matrix4(), FRONT = new T.Vector3(0, 0, 1);
/** puts bone j at `at` (in the world), pointing along dir with its front to the audience, `size` big. Each bone is stretched along itself only, so elbow and wrist stay whole. k: 0 as it was, 1 all the way */
const lay = (j, at, dir, size, k) => {
  Y.copy(dir).negate().normalize(); Zz.copy(FRONT).addScaledVector(Y, -FRONT.dot(Y)).normalize(); X.crossVectors(Y, Zz); Q1.setFromRotationMatrix(M1.makeBasis(X, Y, Zz)); j.matrixWorld.decompose(P0, Q0, S0);
  M1.compose(P0.lerp(at, k), Q0.slerp(Q1, k), S0.lerp(size, k)); j.matrixAutoUpdate = false; j.matrix.copy(j.parent.matrixWorld).invert().multiply(M1); j.matrixWorld.copy(M1);
};
const loose = (body) => { for (const n of ['armL', 'armR', 'foreL', 'foreR', 'handL', 'handR']) body.joints[n].matrixAutoUpdate = true; };
/** closes both hands round the liana: at(i) gives the place of the upper (0) and the lower hand (1), k how firmly (0 to 1) */
function clasp(body, at, k) {
  const J = body.joints, one = SIZE * ARM; loose(body); body.root.updateWorldMatrix(true, true);
  for (const [i, s, d] of [[0, 'R', -1], [1, 'L', 1]]) {
    const arm = J['arm' + s], fore = J['fore' + s], hand = J['hand' + s]; if (body.plain) body.plain(s, k); /* the monkey's own long arm steps aside */ arm.getWorldPosition(S1); at(i, G); D3.set(-d * 0.62, 0.78, 0); G.addScaledVector(D3, -0.075 * SIZE);
    const far = S1.distanceTo(G), l = Math.max(one, far * 0.585), c = Math.min(1, far / 2 / l), q = Math.sqrt(1 - c * c); D1.subVectors(G, S1).normalize(); D2.set(d, 0, 0.15); D2.addScaledVector(D1, -D2.dot(D1)).normalize().multiplyScalar(q).addScaledVector(D1, c); E1.copy(S1).addScaledVector(D2, l); S2.set(SIZE * 1.15, SIZE * l / one, SIZE * 1.15);
    lay(arm, S1, D2, S2, k); D1.subVectors(G, E1); lay(fore, E1, D1, S2, k); lay(hand, G, D3, S0.setScalar(SIZE * 1.22).clone(), k);
    const curl = hand.children.find((o) => o.children.length); if (curl) { curl.rotation.x = 1.25 * k; curl.children[0].rotation.x = 1.3 * k; } for (const o of hand.children) o.updateWorldMatrix(false, true);
  }
}
/** a fruit without its file */
const plain = (i) => K.mesh([K.ball(0.27, { c: [0xb81c28, 0x2f5fd0, 0xf3b52a, 0x35c0a4, 0xf4efe2][i], seg: 24 })]);

export async function canopy(ctx, m) {
  const w = ctx.world, [A, file] = await Promise.all([w.on ? arena(w, 'crossing') : null, w.on ? glb('crossing-props').catch((e) => { console.warn('crossing-props', e.message); return null; }) : null]), s = new Show(ctx, m), ghosts = new Map(m.ps.map((p) => [p, ghost()])), actor = (p) => s.actor(p) || ghosts.get(p), root = w.add(new T.Group()), set = w.set, pressed = set && set.pressed; if (pressed) set.pressed = () => {};
  const part = (n) => (file ? file.scene.getObjectByName(n) : null), make = (i) => { const o = part('fruit-' + KINDS[i]), g = o ? o.clone() : plain(i); if (o) { g.material.side = T.DoubleSide; g.castShadow = true; } g.position.set(0, 0, 0); return g; }, mode0 = m.ps.length;
  let time = 0, x = 0, face = 1, runner = null, over = false, twice = false, quick = 1, mood = ''; const A0 = [0, 0, 0.74, 0.5, 0.4, 0.29][mode0] || 0.29, OM = [0, 0, 1.75, 1.95, 2.05, 2.1][mode0] || 2.1;
  // a liana is a ribbon that bows while it swings, with a loose end that comes after
  const liana = () => { const from = part('liana'); let mesh; if (from) { mesh = new T.Mesh(from.geometry.clone(), new T.MeshBasicMaterial({ map: from.material.map, transparent: true, alphaTest: 0.02, side: T.DoubleSide, toneMapped: false, fog: false, depthWrite: false })); mesh.material.map.colorSpace = T.SRGBColorSpace; mesh.material.vertexColors = true; mesh.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array((ROWS + 1) * 8).fill(1), 4)); } else { mesh = new T.Mesh(new T.PlaneGeometry(0.1, 1, 1, ROWS), new T.MeshBasicMaterial({ color: 0x4a4a26, side: T.DoubleSide, toneMapped: false })); }
    mesh.frustumCulled = false; mesh.renderOrder = 7; /* the painted plants (6) would cover it */ mesh.userData.w = from ? 0.32 : 0.05; root.add(mesh); return mesh; };
  /** rows from the loose end up, two points each (the order of the file); a plane from three.js runs the other way */
  const bend = (g, q, th, v) => { const p = g.geometry.attributes.position, C = g.geometry.attributes.color, W = g.userData.w, down = g.userData.w < 0.1; for (let k = 0; k <= ROWS; k++) { const l = LONG * (1 - k / ROWS), a = Math.min(l, ROPE), b = Math.max(0, l - ROPE), bow = -v * 0.045 * Math.sin(Math.min(1, l / ROPE) * PI), t2 = th - v * 0.22, cx = q + Math.sin(th) * a + Math.cos(th) * bow + Math.sin(t2) * b, cy = TOP - Math.cos(th) * a + Math.sin(th) * bow - Math.cos(t2) * b, r = down ? (ROWS - k) * 2 : k * 2; p.setXYZ(r, cx - Math.cos(th) * W, cy - Math.sin(th) * W, 0); p.setXYZ(r + 1, cx + Math.cos(th) * W, cy + Math.sin(th) * W, 0); if (C) { const u = Math.max(0, Math.min(1, (9.8 - cy) / 0.8)); C.setW(r, u); C.setW(r + 1, u); } } p.needsUpdate = true; if (C) C.needsUpdate = true; };
  const P = new Map(m.ps.map((p) => [p, { look: p.look % 5, slot: 0, x: 0, mode: 'swing', t: 0, ready: 0, held: make(p.look % 5), from: V(0, 0, 0), shake: 0, spin: 0 }])), slots = Array.from({ length: Math.max(1, mode0 - 1) }, (_, i, a) => ({ i, x: (i - (mode0 - 2) / 2) * Math.min(3.5, 7.5 / Math.max(1, mode0 - 2)), rope: liana(), sway: 0, who: null })); if (mode0 === 3) slots.forEach((q, i) => { q.x = i ? 2.7 : -2.7; });
  for (const q of P.values()) { q.held.visible = false; root.add(q.held); } let n0 = 0; for (const p of m.ps) { const a = actor(p); if (a) { a.quiet = true; a.lookAt(null).face('happy'); a.root.scale.setScalar(SIZE); a.root.visible = true; } }
  const swing = (o, ago = 0) => { const ph = (time - ago) * OM + o.i * 0.5; return { th: A0 * Math.sin(ph), v: A0 * OM * Math.cos(ph) }; }, grip = (o, sw) => V(o.x + Math.sin(sw.th) * ROPE, TOP - Math.cos(sw.th) * ROPE, 0), body = (o, sw) => { const g = grip(o, sw), l = REACH * SIZE; g.x += Math.sin(sw.th) * l; g.y -= Math.cos(sw.th) * l; return g; };
  const splash = (px, k = 1) => { s.sparks.burst({ at: V(px, WATER + 0.1, 1.2), n: Math.round(12 + 16 * k), v: [0, 2.2 + 2.6 * k, 0.5], s: 0.9 + k, color: SPRAY, size: 0.035 + 0.035 * k, life: 0.75 }); for (let i = 0; i < 2 + k; i++) s.later(i * 150, () => K.ripple(w, [px, WATER, 1.2], { size: (0.42 + 0.3 * k) * (1 + i * 0.35), c: 0x6f8f82, life: 1.1 })); };
  // the seconds of the runner, right above the head
  const tag = s.word('', () => { const a = runner && actor(runner), r = a ? a.root.position : V(x, 0, 0); return V(r.x, r.y + 2.72, 0); }, { size: 46 }); tag.n.style.visibility = 'hidden'; tag.n.style.fontVariantNumeric = 'tabular-nums';
  new Tags(s, m.ps, (p, v) => { const a = actor(p), q = P.get(p); if (!a || p.gone || over || !a.root.visible || q.mode === 'dunk' || q.mode === 'under' || q.mode === 'climb') return false; const r = a.root.position; if (q.mode === 'swing' && p !== runner) { const o = slots[q.slot], g = grip(o, swing(o)); v.set(g.x, g.y + 0.35, Z); } else v.set(r.x, r.y + 1.62 * SIZE, r.z); return true; });
  // the hands follow the liana after the body has moved
  const holds = []; for (const [p, q] of P) { const a = s.actor(p), body = a && a.body; if (!body || !body.joints || !body.update) continue; const was = body.update; holds.push(() => { body.update = was; loose(body); }); q.grip = 1; body.update = (dt, t) => { was(dt, t); const on = p !== runner && (q.mode === 'swing' || (q.mode === 'climb' && q.t > 0.3)); q.grip = on ? Math.min(1, q.grip + dt * 9) : 0; if (!q.grip) { loose(body); return; } const o = slots[q.slot], sw = swing(o); clasp(body, (i, v) => { const l = ROPE + 0.02 + i * 0.17; v.set(o.x + Math.sin(sw.th) * l, TOP - Math.cos(sw.th) * l, 0.045); }, q.grip); }; }
  w.shot(CAM, 0);
  s.every((dt, t) => {
    time = t; for (const o of slots) { const sw = swing(o); bend(o.rope, o.x, sw.th, sw.v); }
    for (const [p, q] of P) {
      const a = actor(p); q.t += dt; q.shake = Math.max(0, q.shake - dt * 3); const o = slots[q.slot], sw = swing(o); q.held.visible = q.mode === 'swing' && t >= q.ready && !p.gone && !over && p !== runner; if (q.mode === 'swing' && p !== runner) { const b = body(o, sw), up = 1 - Math.min(1, Math.max(0, (t - q.ready) / 0.16)); q.held.position.set(b.x + Math.sin(sw.th) * 0.12, b.y - Math.cos(sw.th) * 0.12, Z + 0.22); q.held.rotation.set(0.2, 0.4, sw.th); q.held.scale.setScalar(1.15 * (1 - up * 0.7)); }
      if (!a) continue; const r = a.root; if (p.gone) { r.visible = false; continue; }
      if (q.mode === 'swing') { const b = body(o, sw); r.position.set(b.x, b.y, Z); r.rotation.set(0, sw.v * 0.28, sw.th + Math.sin(q.shake * 18) * 0.12 * q.shake); }
      else if (q.mode === 'drop') { const k = Math.min(1, q.t / q.long); r.position.set(q.from.x + (x - q.from.x) * k, q.from.y * (1 - k * k), Z * (1 - k)); r.rotation.set(0, face * 0.9 * k, q.from.z * (1 - k)); if (k >= 1) { q.mode = 'run'; a.play('run', { speed: 1.3, fade: 0.05 }).face('happy'); quick = 1; mood = 'happy'; s.sparks.burst({ at: V(x, 0.05, 0.3), n: 9, v: [0, 1.6, 0.4], s: 1.2, color: ['#6b7c30', '#4a5a22', '#8a775b'], size: 0.045, life: 0.45, flat: true }); w.bump(0.05); } }
      else if (q.mode === 'run') { r.position.set(x, 0, 0); const d = face * 1.2; r.rotation.set(0, r.rotation.y + (d - r.rotation.y) * Math.min(1, dt * 18), 0); }
      else if (q.mode === 'dunk') { const k = q.t / 0.62; r.position.set(q.from.x + q.spin * 0.7 * k, Math.sin(Math.min(1, k) * PI * 0.8) * 1.3 - k * k * 2.6, 1.2 * Math.min(1, k * 2)); r.rotation.set(-k * 1.4, k * 3, -q.spin * k * 2.4); if (k >= 1) { q.mode = 'under'; q.t = 0; r.visible = false; splash(r.position.x, 1); ctx.sfx('splash', { vol: 0.7, player: p.look }); } }
      else if (q.mode === 'under') { if (q.t > 0.45) { q.mode = 'climb'; q.t = 0; r.visible = true; a.play('vine', { fade: 0 }).face('angry'); splash(o.x, 0.3); } }
      else if (q.mode === 'climb') { const k = Math.min(1, q.t / 0.5), e = 1 - (1 - k) * (1 - k), b = body(o, sw); r.position.set(o.x + (b.x - o.x) * e, WATER - 1 + (b.y - WATER + 1) * e, 0.9 * (1 - e) + Z * e); r.rotation.set(0, 0, sw.th * e); if (k >= 1) { q.mode = 'swing'; q.ready = t + 0.15; a.face('smug'); } }
    }
    if (tag.n.textContent) tag.n.style.visibility = runner && !over && P.get(runner).mode === 'run' ? 'visible' : 'hidden';
  });
  return {
    hangs(p) { return P.get(p).mode === 'swing' && p !== runner; }, hand(p, ago) { const o = slots[P.get(p).slot], sw = swing(o, ago), b = body(o, sw); return { x: b.x + Math.sin(sw.th) * 0.12, y: b.y - 0.12, vx: Math.cos(sw.th) * sw.v * (ROPE + REACH * SIZE) }; },
    let(p, f, ms) { const q = P.get(p), a = actor(p); q.ready = time + ms / 1000 - 0.16; f.look = q.look; f.mesh = make(q.look); f.mesh.scale.setScalar(1.15); root.add(f.mesh); q.shake = 0.5; if (a) a.face('happy'); }, rustle(p) { const q = P.get(p); if (q.shake < 0.3) q.shake = 0.6; if (q.mode === 'under') splash(slots[q.slot].x, 0.1); },
    fly(f) { if (f.mesh) { f.mesh.position.set(f.x, f.y, Z + 0.22); f.mesh.rotation.z -= 0.07 * Math.sign(f.vx || 1); f.mesh.rotation.x += 0.05; } }, gone(f) { if (f.mesh) root.remove(f.mesh); f.mesh = null; },
    hit(f, px) { this.gone(f); s.sparks.burst({ at: V(px, 1.6, 0.4), n: w.low ? 14 : 30, v: [0, 2.6, 1], s: 2.6, color: PULP[f.look], size: 0.085, life: 0.8 }); }, plop(f) { this.gone(f); splash(f.x, 0.35); },
    /** squashed fruit that stays on the trunk for a while */
    mush(f) { this.gone(f); const c = PULP[f.look], l = []; for (let i = 0; i < 13; i++) { const near = i < 8, q = near ? i * 0.9 + 0.3 : i * 2.4 + f.x, d = i ? (near ? 0.13 + (i % 3) * 0.02 : 0.4 + (i % 3) * 0.05) : 0, k = i ? (near ? 0.13 - (i % 3) * 0.015 : 0.032 + (i % 2) * 0.014) : 0.19; l.push(K.ball(k, { c: c[i % 5 === 4 ? 1 : 0], seg: 16, scale: [1.4, 0.42, 0.9], at: [Math.cos(q) * d * 1.4, 0.012, 0.18 + Math.sin(q) * d * 0.55] })); } const g = K.mesh(l, { glossy: true }); g.position.set(f.x, 0, 0); root.add(g); s.tween(160, (k) => g.scale.set(0.5 + 0.5 * k, 1.8 - 0.8 * k, 0.5 + 0.5 * k)); s.sparks.burst({ at: V(f.x, 0.15, 0.3), n: 10, v: [0, 2, 0.6], s: 1.4, color: c, size: 0.055, life: 0.5 }); return g; },
    wipe(g) { s.tween(260, (k) => g.scale.setScalar(Math.max(0.01, 1 - k)), { end: () => { root.remove(g); if (g.geometry) g.geometry.dispose(); } }); },
    /** k: how fast compared with fresh legs. The steps get slower with it */
    stand(v, slow, k = 1) { x = v; if (!runner || P.get(runner).mode !== 'run') return; const a = actor(runner), g = Math.round(k * 8) / 8; if (g !== quick) { quick = g; a.play('run', { speed: 0.35 + 0.95 * g }); } const f = slow ? 'shock' : k < 0.72 ? 'dizzy' : 'happy'; if (f !== mood) { mood = f; a.face(f); } },
    turn(d) { face = d; if (runner && P.get(runner).mode === 'run') s.sparks.burst({ at: V(x, 0.06, 0.25), n: 4, v: [d * -1.6, 1.1, 0], s: 0.6, color: ['#6b7c30', '#4a5a22'], size: 0.035, life: 0.35, flat: true }); },
    count(p, v) { const t = v.toFixed(1); if (tag.n.textContent !== t) tag.n.textContent = t; }, double() { twice = true; tag.n.style.color = '#ffd257'; tag.n.style.fontSize = '58px'; },
    /** p lets go of the liana and drops to px on the trunk, the last runner goes for a swim and comes up on that liana. Returns the ms until p is running */
    take(p, old, px, d) {
      const q = P.get(p), a = actor(p), free = q.slot; runner = p; x = px; face = d; tag.n.textContent = ''; if (!old) { m.ps.filter((o) => o !== p).forEach((o, i) => { P.get(o).slot = i; const b = actor(o); if (b) b.play('vine', { from: i * 0.4 }).face('smug'); }); q.mode = 'run'; if (a) a.play('run', { speed: 1.3 }); return 0; }
      if (old === p) return 0; const o = P.get(old), b = actor(old); o.slot = free; o.mode = 'dunk'; o.t = 0; o.spin = x > (b ? b.root.position.x : 0) ? -1 : 1; if (b) { o.from.copy(b.root.position); b.play('fall', { fade: 0.05 }).face('dizzy'); } q.mode = 'drop'; q.t = 0; q.long = 0.42; if (a) { q.from.set(a.root.position.x, a.root.position.y, a.root.rotation.z); a.play('jump', { fade: 0.06 }).face('happy'); } return 420;
    },
    win(p) { over = true; tag.off(); const a = actor(p); for (const [o, q] of P) { q.held.visible = false; if (o === p) continue; const b = actor(o); if (o === runner) { q.slot = P.get(p).slot; q.mode = b ? 'dunk' : 'swing'; q.t = 0; q.spin = -1; if (b) { q.from.copy(b.root.position); b.play('fall'); } } else if (b) b.face('sad'); } runner = p; x = 0; const q = P.get(p); q.mode = 'win'; if (!a) return; const f = a.root.position.clone(), z = a.root.rotation.z; a.root.visible = true; s.tween(420, (k, r) => { a.root.position.set(f.x * (1 - r), f.y * (1 - r * r), 0); a.root.rotation.set(0, 0, z * (1 - r)); a.root.scale.setScalar(SIZE + (1 - SIZE) * r); }, { e: ease.lin, end: () => a.play('cheer').face('happy') }); w.shot({ pos: CAM.pos, look: [0, 3.05, 0], fov: 25.5 }, 900); },
    done() { holds.forEach((f) => f()); if (pressed) set.pressed = pressed; for (const p of m.ps) { const a = actor(p); if (a) { a.quiet = false; a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); a.root.visible = true; } } if (A) A.off(); },
  };
}
