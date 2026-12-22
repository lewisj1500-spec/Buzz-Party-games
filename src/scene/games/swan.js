// "Lady Leaky": a proud inflatable swan raft with far too many holes, on a jungle river.
import { T, v3, mix, sculpt, paint, group, droplets, spots, lowerSet, headTop } from './_a.js';

const FRUIT = ['#ff8a1f', '#ffd23e', '#e8344e', '#8ed13c', '#b45ce0', '#ff6fa5'];
/** fruits drawn for a bag of n: honest up to eight, then the pile grows more slowly */
export const heap = (n) => Math.min(14, n <= 8 ? n : 8 + Math.ceil((n - 8) / 2.5));
/** a wobbly tower of 14 fruits in one mesh; .userData.show(n) */
function tower(big) {
  const s = sculpt(); let per = 0; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.03 + 0.035 * Math.sin(i), c = FRUIT[(i * 5 + (i >> 2)) % 6]; s.ball(0.115, c, [Math.cos(a) * r, 0.1 + i * 0.125, Math.sin(a) * r], [1.15, 0.85, 1.15], [0, 0, 0], 10); s.cone(0.05, 0.05, '#2c7a33', [Math.cos(a) * r + 0.03, 0.2 + i * 0.125, Math.sin(a) * r], [0, 0, 0.3], 1, 5); }
  const m = s.mesh({ rough: 0.35 }); per = m.geometry.index.count / 14; m.geometry.setDrawRange(0, 0); m.scale.setScalar(big); m.userData.show = (n) => m.geometry.setDrawRange(0, heap(n) * per); return m;
}
function ring(col) { const s = sculpt(); for (let i = 0; i < 8; i++) s.ring(0.4, 0.15, i % 2 ? '#fffaf0' : col, [0, 0, 0], [Math.PI / 2, 0, i * Math.PI / 4], 1, Math.PI / 4); return s.mesh({ rough: 0.25 }); }
function weed() { const s = sculpt(); s.half(0.3, '#2f8a4a', [0, 0.26, 0], [1.1, 0.7, 1.1]); for (let i = 0; i < 9; i++) { const a = i * 0.7; s.pill(0.045, 0.3, i % 2 ? '#2f8a4a' : '#4fae3f', [Math.cos(a) * 0.3, 0.14, Math.sin(a) * 0.3], [0, 0, Math.cos(a) * 0.3]); } s.ball(0.09, '#ff9fc4', [0.1, 0.5, 0.12], [1, 0.5, 1]); const m = s.mesh({ rough: 0.5 }); m.position.y = 0.3; return m; }
function croc() {
  const s = sculpt(), g = '#4f9a3a', d = '#357a2c'; s.pill(0.42, 0.9, g, [0, -0.12, 0], [0, 0, Math.PI / 2], [1, 1, 1.1]).pill(0.26, 0.9, g, [1.15, -0.1, 0], [0, 0, Math.PI / 2], [0.8, 1, 1.4]).ball(0.13, d, [1.62, 0.17, 0.2]).ball(0.13, d, [1.62, 0.17, -0.2]);
  for (const z of [0.24, -0.24]) s.ball(0.24, g, [0.3, 0.36, z]).ball(0.19, '#fffbe6', [0.38, 0.4, z * 1.25]).ball(0.09, '#16202c', [0.52, 0.42, z * 1.3]);
  for (let i = 0; i < 7; i++) s.cone(0.05, 0.13, '#fffbe6', [0.75 + i * 0.13, -0.12, 0.36], [Math.PI, 0, 0], 1, 6); for (let i = 0; i < 4; i++) s.cone(0.13, 0.2, d, [-0.2 - i * 0.28, 0.34 - i * 0.05, 0], [0, 0, 0], 1, 6);
  return s.mesh({ rough: 0.5 });
}
/** the swan. Head on the left (-x), deck of half-length L */
function swan(L) {
  const W = '#ffe6c8', P = '#ff6fa5', body = sculpt(), n = Math.round(L * 1.6) * 2 + 1;
  // two fat tubes with welded seams, a deck between them, and a scalloped pink stripe
  for (const [z, y, r] of [[0.95, 0.1, 0.5], [-0.75, 0.22, 0.52]]) { body.pill(r, L * 2, W, [0, y, z], [0, 0, Math.PI / 2]); if (z > 0) for (let i = 0; i <= n; i++) body.ring(r + 0.004, 0.018, '#e0a98c', [mix(-L, L, i / n), y, z], [0, Math.PI / 2, 0], 1); }
  for (let i = 0; i < n; i++) body.ball(0.19, P, [mix(-L, L, (i + 0.5) / n), -0.03, 1.35], [1, 0.8, 0.45]);
  for (let i = 1; i < n; i += 2) body.cyl(0.512, 0.512, L * 2 / n - 0.03, '#ff86b3', [mix(-L, L, (i + 0.5) / n), 0.1, 0.95], [0, 0, Math.PI / 2], 18);
  body.box(L * 2, 0.16, 1.6, '#ffcf4a', [0, 0.36, 0.1]);
  // bow and stern
  body.ball(0.98, W, [-L - 0.1, 0.18, 0.1], [0.95, 0.72, 1.15]).ball(0.98, W, [L + 0.05, 0.25, 0.1], [0.95, 0.8, 1.1]);
  for (let i = -2; i <= 2; i++) body.pill(0.17, 0.62, i % 2 ? P : W, [L + 0.62, 0.95 + 0.12 * (2 - Math.abs(i)), 0.1 + i * 0.24], [i * 0.2, 0, -0.55]);
  // a big folded wing on the near side of the bow
  for (let i = 0; i < 4; i++) body.pill(0.2, 0.75 - i * 0.12, i % 2 ? '#ffb3cf' : W, [-L + 0.32 + i * 0.12, 0.42 + i * 0.2, 1.18 - i * 0.03], [0, 0, Math.PI / 2 - 0.35 - i * 0.1]);
  // plasters and patches where somebody has already tried
  for (const [x, c, r] of [[-0.62, '#e8a06a', 0.4], [0.12, '#7ad0c8', -0.3], [0.7, '#e8a06a', 0.9]]) { body.box(0.4, 0.15, 0.04, c, [x * L, 0.3, 1.41], [-0.38, 0, r]); body.box(0.15, 0.16, 0.05, '#fbe2c2', [x * L, 0.3, 1.415], [-0.38, 0, r]); }
  body.cyl(0.07, 0.09, 0.2, '#ff5a7d', [L + 0.55, 0.35, 0.85], [1.1, 0, -0.4]);
  const hull = body.mesh({ rough: 0.22 });
  const nk = sculpt().tube([[0.1, -0.3, 0], [-0.25, 0.5, 0], [0.1, 1.25, 0], [0.12, 1.95, 0], [-0.25, 2.35, 0]], 0.33, W, 16, 12); for (let i = 0; i < 6; i++) nk.ball(0.08, P, [0.4 - 0.02 * i, 0.5 + i * 0.25, 0.1], [0.6, 0.6, 1]);
  const neck = group(nk.mesh({ rough: 0.22 })); neck.position.set(-L - 0.35, 0.55, 0.1);
  const h = sculpt().ball(0.56, W, [0, 0, 0], [1.12, 0.95, 0.95], [0, 0, 0], 20).cone(0.3, 0.72, '#ff8a1f', [-0.78, -0.12, 0], [0, 0, Math.PI / 2 + 0.16], [1, 1, 1.15], 18).ball(0.17, '#2a2436', [-0.5, 0.1, 0], [0.9, 0.8, 1.2]).ball(0.1, P, [-0.2, -0.22, 0.44], [1.4, 0.8, 0.4]);
  h.ring(0.3, 0.05, '#ffc931', [0.12, 0.5, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 7; i++) { const a = i * 0.898; h.cone(0.07, 0.26, '#ffc931', [0.12 + Math.cos(a) * 0.3, 0.64, Math.sin(a) * 0.3], [0, 0, 0], 1, 6).ball(0.05, i % 2 ? '#e8344e' : '#3ab5e8', [0.12 + Math.cos(a) * 0.3, 0.79, Math.sin(a) * 0.3]); }
  const head = group(h.mesh({ rough: 0.22 })); head.position.set(-0.32, 2.5, 0); neck.add(head);
  const eye = (z) => { const e = group(sculpt().ball(0.21, '#fffefa', [0, 0, 0], [1, 1.15, 0.5]).ball(0.115, '#1b2440', [-0.05, -0.02, 0.07], [1, 1.2, 0.5]).ball(0.04, '#ffffff', [-0.09, 0.06, 0.13]).mesh({ rough: 0.15 })), lid = sculpt().half(0.235, '#b79cf0', [0, 0, 0], [1, 1.15, 0.56]).pill(0.03, 0.16, '#1b2440', [-0.22, 0.03, 0.05], [0, 0, 1.2]).pill(0.03, 0.14, '#1b2440', [-0.2, 0.12, 0.05], [0, 0, 0.8]).mesh({ rough: 0.3 }); lid.position.y = 0.05; e.add(lid); e.lid = lid; e.position.set(-0.24, 0.13, z); if (z < 0) e.rotation.y = Math.PI; return e; };
  const eyes = [eye(0.47), eye(-0.47)]; eyes.forEach((e) => head.add(e));
  return { root: group(hull, neck), neck, head, eyes };
}

export function scene(ctx, players) {
  const undo = lowerSet(ctx.world, 0.62);
  const W = ctx.world, n = players.length, pitch = n > 1 ? Math.min(1.25, 9.1 / (n - 1)) : 1, L = Math.max(1.7, pitch * (n - 1) / 2 + 0.35), far = 9.6 + Math.max(0, L - 1.7) * 1.62, scale = Math.min(1.12, Math.max(0.94, pitch * 0.95));
  W.shot({ pos: [-0.35, 2.7 + far * 0.045, far], look: [-0.35, 1.62 + far * 0.016, 0], fov: 30 }, 0);
  // river, with foam streaks and lily pads drifting past so the raft seems to sail
  const wg = new T.PlaneGeometry(46, 15, 44, 12); wg.rotateX(-Math.PI / 2); const wm = new T.MeshStandardMaterial({ color: 0x0a7f8c, roughness: 0.18, transparent: true, opacity: 0.84 }), water = new T.Mesh(wg, wm); water.position.set(0, 0, 0.5); water.receiveShadow = true; water.renderOrder = 2; W.add(water);
  const bed = new T.Mesh(new T.PlaneGeometry(60, 26), new T.MeshStandardMaterial({ color: 0x07424d, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.y = -0.56; W.add(bed);
  const drift = []; const put = (o, x, z, y, v) => { o.position.set(x, y, z); W.add(o); drift.push({ o, v, y, z, x }); return o; };
  const foam = sculpt(); for (let i = 0; i < 34; i++) foam.ball(0.22, '#d8fff6', [-18 + Math.random() * 36, 0.05, -5.5 + Math.random() * 12], [1.5 + Math.random() * 2, 0.06, 0.16], [0, 0, 0], 6); const fm = foam.mesh({ rough: 0.4, shadow: false }), fm2 = fm.clone(); W.add(fm); W.add(fm2);
  for (let i = 0; i < 9; i++) { const s = sculpt().add(new T.CylinderGeometry(0.5, 0.46, 0.06, 18, 1, false, 0.3, 5.7), i % 2 ? '#5fb53a' : '#3f9a3c', [0, 0, 0]); if (i % 3 === 0) { for (let k = 0; k < 7; k++) s.ball(0.17, k % 2 ? '#ff9fc4' : '#ffd1e3', [Math.cos(k * 0.9) * 0.16, 0.16, Math.sin(k * 0.9) * 0.16], [0.6, 1.1, 0.6], [Math.sin(k * 0.9) * 0.5, 0, -Math.cos(k * 0.9) * 0.5], 8); s.ball(0.09, '#ffd23e', [0, 0.24, 0]); } const m = s.mesh({ shadow: false }); m.scale.setScalar(0.9 + Math.random() * 0.8); put(m, -13 + i * 3, i % 2 ? -3.2 - Math.random() * 2 : 3.6 + Math.random(), 0.06, 0.55); }
  const crocs = [croc(), croc()]; crocs.forEach((c, i) => { W.add(c); c.position.set(i ? L + 2.2 : -L - 2.6, -1.5, i ? 2.2 : -1.8); c.rotation.y = i ? Math.PI - 0.35 : 0.3; });
  const S = swan(L); W.add(S.root); const fx = droplets(W, 240);
  // leaks: little fountains along the near tube
  const holes = [-0.35, 0.55, -0.8, 0.1, 0.86, -0.1, 0.35].map((x) => v3(x * L, 0.55, 1.2));
  const st = { water: 0, show: 0, up: 1, sunk: false, sink: 0, t: 0, boom: 0 }, seat = new Map(), where = new Map(), shore = spots(W, n, 868, 1.9), stacks = new Map(), rings = new Map();
  players.forEach((p, i) => { seat.set(p, v3((i - (n - 1) / 2) * pitch, 0.46, 0.12)); const s = tower(0.95), r = ring(p.color); stacks.set(p, s); rings.set(p, r); r.visible = false; W.add(r); shore[i].y = 0; });
  const q = new T.Quaternion(), at = v3(0, 0, 0);
  W.tick((dt, t) => {
    st.t += dt; st.show += (st.water - st.show) * Math.min(1, dt * 5); st.sink += ((st.sunk ? 1 : 0) - st.sink) * Math.min(1, dt * (st.sunk ? 1.6 : 6));
    const k = st.show, wob = 0.015 + k * 0.05; S.root.position.set(0, -0.02 - k * 0.72 - st.sink * 2.3 + Math.sin(t * 1.9) * 0.05, 0); S.root.rotation.set(Math.sin(t * 1.3) * wob, 0, Math.sin(t * 1.1) * wob * 0.7 + k * k * 0.05 + st.sink * 0.2);
    S.neck.rotation.z = Math.sin(t * 1.4) * 0.05 + k * 0.1 - st.sink * 0.32; S.neck.scale.set(1, 1 - k * 0.12, 1); S.head.rotation.z = -S.neck.rotation.z - S.root.rotation.z + Math.sin(t * 2.1) * 0.05 + (k > 0.8 ? Math.sin(t * 26) * 0.05 : 0); S.head.rotation.y = Math.sin(t * 0.6) * 0.35 + (k > 0.55 ? 0.35 : 0);
    const lid = st.sunk ? -0.2 : k > 0.8 ? -0.55 : 0.1 + Math.max(0, Math.sin(t * 0.9) - 0.94) * 14; for (const e of S.eyes) { e.lid.rotation.z = 0; e.lid.scale.y = Math.max(0.15, k > 0.8 && !st.sunk ? 0.18 : 0.85); e.lid.position.y = 0.05 - Math.min(0.1, Math.max(0, lid) * 0.05); e.scale.setScalar(k > 0.8 ? 1.22 : 1); }
    S.root.updateMatrixWorld();
    const pa = wg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); pa.setY(i, Math.sin(x * 0.9 + t * 1.7) * 0.05 + Math.sin(z * 1.7 - t * 1.3 + x * 0.3) * 0.045); } pa.needsUpdate = true; wg.computeVertexNormals();
    fm.position.x = (t * 0.8) % 36; fm2.position.x = fm.position.x - 36; for (const d of drift) { d.x += d.v * dt; if (d.x > 13) d.x = -13; d.o.position.set(d.x, d.y + Math.sin(t * 1.6 + d.x) * 0.04, d.z); d.o.rotation.set(Math.sin(t + d.x) * 0.05, d.x * 0.3, 0); }
    const hungry = k > 0.6 || st.sunk; crocs.forEach((c, i) => { c.position.y += ((hungry ? 0.02 : -0.62) - c.position.y) * Math.min(1, dt * 2); c.position.x += (((i ? 1 : -1) * (L + (st.sunk ? 0.6 : 2.0))) - c.position.x) * Math.min(1, dt * 0.8); c.rotation.x = Math.sin(t * 1.5 + i) * 0.05; });
    // fountains
    if (!st.sunk && k > 0.04) { const on = Math.min(7, 1 + Math.floor(k * 8)); for (let i = 0; i < on; i++) if (Math.random() < dt * 16) { const h = S.root.localToWorld(holes[i].clone()); fx.one(h, v3((Math.random() - 0.5) * 0.7, 2.4 + k * 2 + Math.random(), 0.7 + Math.random() * 0.4), '#c4f3fa', 0.035 + Math.random() * 0.035, { life: 0.9, floor: 0 }); } }
    if (st.sink > 0.2 && st.sunk && Math.random() < dt * 22) fx.one(v3((Math.random() - 0.5) * L * 2, 0.02, Math.random() * 1.5), v3(0, 0.9, 0), '#bdeff2', 0.04 + Math.random() * 0.06, { g: 0, life: 0.5 });
    for (const [p, w] of where) { const a = W.actor(p); if (!a) continue; if (w === 'raft') { at.copy(seat.get(p)); S.root.localToWorld(at); a.root.position.copy(at); a.root.rotation.z = S.root.rotation.z; } else { a.root.rotation.z = 0; if (w === 'ring' && !a.mv) { const s = shore[players.indexOf(p)], b = Math.sin(t * 2 + s.x) * 0.05; a.root.position.set(s.x, s.y - 0.52 * scale + b, s.z); rings.get(p).position.set(s.x, s.y + 0.06 + b, s.z); rings.get(p).rotation.set(Math.sin(t * 1.7 + s.x) * 0.08, t * 0.3, 0); } else if (w === 'sea' && !a.mv) a.root.position.y = -0.42 * scale + Math.sin(t * 2.3 + a.root.position.x * 2) * 0.07; } }
    for (const s of stacks.values()) { const b = s.userData.pop || 0; if (b > 0) s.userData.pop = Math.max(0, b - dt * 5); s.scale.set(0.95 + b * 0.25, 0.95 - b * 0.25, 0.95 + b * 0.25); s.rotation.z = Math.sin(t * 3 + s.id) * 0.05; }
  });
  return {
    board(list) { // everyone hops on
      st.water = 0; st.sunk = false; for (const p of players) { const a = W.actor(p); if (!a) continue; rings.get(p).visible = false; stacks.get(p).userData.show(0); a.hold(stacks.get(p), 'head'); { const h = headTop(a); stacks.get(p).position.y = (h.hat - 0.04) / h.k; } a.root.scale.setScalar(scale); a.quiet = false; if (list.includes(p)) { where.set(p, 'raft'); a.root.rotation.y = 0; a.play('balance').face('happy').lookAt(null); } else where.set(p, 'away'), (a.root.visible = false); }
    },
    level(v) { st.water = v; },
    loot(p, n) { const s = stacks.get(p); s.userData.show(n); s.userData.pop = 1; },
    gulp() { fx.burst(v3((Math.random() - 0.5) * L, 0.2, 1.4), '#c4f3fa', 26, { up: 5, floor: 0 }); W.bump(0.12); },
    mood(aboard, k) { for (const p of aboard) { const a = W.actor(p); if (!a) continue; if (k > 0.8) a.play('panic').face('shock'); else if (k > 0.5) a.play('balance').face('shock'); } },
    jump(p) {
      const a = W.actor(p); if (!a) return; const i = players.indexOf(p), s = shore[i]; where.set(p, 'leap'); a.react('jump').face('happy');
      a.go(v3(s.x, s.y - 0.52 * scale, s.z), 620, { arc: 1.5, ease: 'linear' }).then(() => { if (where.get(p) !== 'leap') return; where.set(p, 'ring'); rings.get(p).visible = true; a.play('cheer').face('happy'); fx.burst(v3(s.x, 0, s.z), ['#c4f3fa', '#ffffff'], 16, { up: 3.6, floor: 0 }); });
    },
    sink(losers) {
      st.sunk = true; st.water = 1; W.bump(0.35); for (let i = 0; i < 5; i++) fx.burst(v3(mix(-L, L, i / 4), 0, 0.8), ['#c4f3fa', '#8fe0ea'], 22, { up: 6, floor: 0, size: 0.075 });
      losers.forEach((p) => { const a = W.actor(p); if (!a) return; const s = a.root.position.clone(), old = a.hold(null, 'head'); if (old) old.userData.show(0); fx.burst(a.root.position.clone().add(v3(0, 1.6, 0)), FRUIT, 9, { up: 4, floor: 0, size: 0.13 }); where.set(p, 'fall'); a.play('fall').face('shock'); a.go(v3(s.x, -2.1, s.z + 0.5), 620, { ease: 'in' }).then(() => a.go(v3(s.x, -0.42 * scale, 1.75), 520, { ease: 'out' })).then(() => { if (where.get(p) !== 'fall') return; where.set(p, 'sea'); a.play('swim').face('dizzy'); a.hold(weed(), 'head'); }); });
    },
    /** always call this when the round is over */
    done() { undo(); for (const p of players) { const a = W.actor(p); if (a) a.root.rotation.z = 0; } },
    end() { for (const p of players) { const a = W.actor(p); if (a) { a.root.rotation.z = 0; if (where.get(p) !== 'ring') { where.set(p, 'ring'); a.root.visible = true; rings.get(p).visible = true; a.mv = null; } } } },
  };
}
