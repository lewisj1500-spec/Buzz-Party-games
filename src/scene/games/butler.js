// Tea in the treetops. One enormous tray hangs from vines; whatever lands on a corner tips it. Every player balances a tower of cups.
import { T, V, COL, CREAM, mix, cl, ease, paint, merge, solid, group, ball, cone, cyl, box, caps, ring, eye, Bits, sparks, spring, Crew, signParts, K } from './_b.js';

const W = 3, D = 1.8, GOLD = '#ffc53d', at = [[-W + 0.75, -D + 0.62], [W - 0.75, -D + 0.62], [-W + 0.75, D - 0.62], [W - 0.75, D - 0.62]];
function toucan(parent) {
  const g = group(parent), body = group(g), BK = '#23233a';
  solid(body, [[ball(0.62, 22, 16), BK, { p: [0, 0.66, 0], s: [1, 1.05, 0.95] }], [ball(0.46, 18, 12), '#fff3d6', { p: [0, 0.72, 0.27], s: [0.92, 0.95, 0.8] }], [ball(0.26, 14, 8), '#ff4b3e', { p: [0, 0.24, 0.3], s: [1.2, 0.7, 0.8] }], [caps(0.16, 0.4), BK, { p: [0, 0.3, -0.62], r: [1.1, 0, 0], s: [1.5, 1, 0.5] }], ...[-1, 1].flatMap((s) => [[caps(0.045, 0.14), '#ff9a2e', { p: [s * 0.2, 0.08, 0.05] }], ...[-0.09, 0, 0.09].map((o) => [caps(0.045, 0.13), '#ff9a2e', { p: [s * 0.2 + o, 0.02, 0.17], r: [1.57, 0, 0] }])])]);
  const head = group(body, 0, 1.32, 0.12); solid(head, [[ball(0.43, 20, 14), BK], [ball(0.35, 16, 12), '#fff3d6', { p: [0, -0.04, 0.13], s: [1, 0.95, 0.9] }], ...[-0.1, 0, 0.1].map((o) => [caps(0.045, 0.2), BK, { p: [o, 0.46, -0.05], r: [-0.3, 0, -o * 5] }])]);
  const beak = group(head, 0, -0.06, 0.38); solid(beak, [[ball(1, 18, 12), '#ff9417', { p: [0, 0.02, 0.36], s: [0.21, 0.24, 0.56], r: [0.18, 0, 0] }], [ball(1, 14, 10), '#ffd93b', { p: [0, 0.16, 0.28], s: [0.13, 0.13, 0.46], r: [0.18, 0, 0] }], [ball(1, 12, 8), '#2a1a22', { p: [0, -0.07, 0.78], s: [0.14, 0.15, 0.16] }]], { rough: 0.3 });
  const eyes = [-1, 1].map((s) => { solid(head, [[ball(0.2, 12, 10), '#33b8ff', { p: [s * 0.22, 0.12, 0.24], s: [1, 1, 0.7] }]]); return eye(head, 0.155, '#33b8ff', s * 0.23, 0.13, 0.33); });
  const wings = [-1, 1].map((s) => { const w = group(body, s * 0.55, 0.9, 0); solid(w, [[ball(1, 14, 8), BK, { p: [s * 0.42, -0.05, -0.05], s: [0.52, 0.09, 0.3] }], [ball(1, 12, 6), '#33b8ff', { p: [s * 0.72, -0.07, -0.05], s: [0.25, 0.07, 0.22] }]]); return w; });
  return { g, body, head, wings, eyes };
}
export function scene(ctx, ps, start) {
  const w = ctx.world, low = w.low, crew = new Crew(ctx, ps); if (w.set && w.set.dress) w.set.dress('village');
  const PLAY = { pos: [0, 2.35, 9.6], look: [0, 1.9, 0], fov: 30 }; crew.play(PLAY); w.shot({ pos: [-3.2, 1.0, 8.4], look: [0.3, 2.9, -2.6], fov: 34 }, 0);
  const puff = sparks(w, low ? 110 : 240), S = 1, root = group(null, 0, 2.82, -2.9), sway = group(root), tray = group(sway);
  // the great tray
  const rim = []; for (const s of [-1, 1]) { rim.push([caps(0.13, W * 2 - 0.5), GOLD, { p: [0, 0.1, s * D], r: [0, 0, 1.57] }], [caps(0.13, D * 2 - 0.5), GOLD, { p: [s * W, 0.1, 0], r: [1.57, 0, 0] }], [ring(0.42, 0.09, 20), GOLD, { p: [s * (W + 0.3), 0.2, 0], r: [0, 1.57, 0], s: [1, 0.8, 1] }]); }
  at.forEach(([x, z], i) => { rim.push([ball(0.24, 14, 10), GOLD, { p: [Math.sign(x) * (W - 0.03), 0.12, Math.sign(z) * (D - 0.03)] }], [cyl(0.66, 0.72, 0.1, 28), CREAM, { p: [x, 0.1, z] }], [cyl(0.58, 0.58, 0.05, 28), COL[i], { p: [x, 0.17, z] }]); });
  solid(tray, [[box(W * 2, 0.12, D * 2), '#6d2f7d'], [box(W * 2 - 0.5, 0.02, D * 2 - 0.5), '#86409a', { p: [0, 0.065, 0] }], ...rim], { rough: 0.35 });
  const glowing = K.mat(0xffffff, { vc: true, glossy: true, glow: 0.42 }), lamp = new T.HemisphereLight(0xffe2b8, 0xa06a80, 0); let dark = 0; w.add(lamp);
  const signs = at.map(([x, z], i) => { const g = group(tray, x - Math.sign(x) * 0.28, 0.22, z + (z < 0 ? 0.1 : 0.15)); const q = group(g, 0, 0.47, 0); solid(q, signParts(i, 1.2), { mat: glowing }); return g; });
  // the tea things in the middle slide about
  const pot = group(tray, 0, 0.08, -0.1); solid(pot, [[ball(0.6, 24, 16), '#ffffff', { p: [0, 0.55, 0], s: [1, 0.86, 1] }], [ball(0.5, 20, 6), '#ff6f91', { p: [0, 0.55, 0], s: [1.215, 0.25, 1.215] }], [cyl(0.3, 0.36, 0.08), '#ff6f91', { p: [0, 1.03, 0] }], [ball(0.1, 10, 8), GOLD, { p: [0, 1.15, 0] }], [ring(0.3, 0.075, 18), '#ffffff', { p: [-0.68, 0.58, 0] }], [caps(0.1, 0.5), '#ffffff', { p: [0.72, 0.72, 0], r: [0, 0, -0.75] }], ...[-1, 1].map((s) => [ball(0.07, 8, 8), '#2b2140', { p: [s * 0.17, 0.62, 0.57] }]), [caps(0.03, 0.12), '#2b2140', { p: [0, 0.47, 0.6], r: [0, 0, 1.57] }]], { rough: 0.25 });
  // vines up to the canopy
  [-1, 1].forEach((s) => { const v = group(sway, s * (W - 0.1), 0.6, -1.7); const parts = [[caps(0.055, 5), '#3f8f2e', { p: [-s * 0.55, 2.45, -0.4], r: [0, 0, s * 0.22] }]]; for (let i = 0; i < 9; i++) parts.push([ball(0.17, 8, 6), i % 2 ? '#57b53a' : '#2f7d2b', { p: [-s * (0.05 + i * 0.12) + (i % 2 ? 0.16 : -0.16), 0.4 + i * 0.52, -0.35], s: [1, 0.35, 0.6], r: [0, 0, i % 2 ? 0.6 : -0.6] }]); solid(v, parts, { cast: false }); });
  root.scale.setScalar(0.9); w.add(root); const bird = toucan(tray); bird.g.visible = false; let creak = 0.3; bird.g.scale.setScalar(0.92);
  // cups
  const q = low ? 10 : 18, face = (c, r, h) => [[cyl(0.2, 0.13, 0.17, q), c], [cyl(0.206, 0.2, 0.035, q), r, { p: [0, 0.05, 0] }], [cyl(0.29, 0.2, 0.035, q), c, { p: [0, -0.095, 0] }], [cyl(0.292, 0.27, 0.012, q), r, { p: [0, -0.08, 0] }], [ring(0.07, 0.022, low ? 8 : 12, 6.283, low ? 4 : 6), c, { p: [h * 0.22, 0, 0] }], [cyl(0.175, 0.175, 0.01, q), '#a0562a', { p: [0, 0.082, 0] }], ...(low ? [] : [0, 1, 2, 3, 4]).map((i) => [ball(0.025, 5, 4), r, { p: [Math.cos(i * 1.257) * 0.165, -0.015, Math.sin(i * 1.257) * 0.165] }])], cup = merge(face('#ffffff', '#ff6f91', 1)), cup2 = merge(face('#fff4c2', '#2fb7c9', -1));
  const bits = new Bits(w, { a: [cup, paint(0.25)], b: [cup2, paint(0.25)], plate: [merge([[cyl(0.4, 0.34, 0.05, 22), GOLD]]), paint(0.3)], shard: [merge([[box(0.12, 0.1, 0.03), '#ffffff']]), paint(0.3)] }, 460), st = new Map(ps.map((p) => [p, { p, cups: [], plate: bits.add('plate', 0, -5, 0, S), sway: 0, vsway: 0 }]));
  crew.each((a, p) => { a.put(V(crew.x(p), 0, 0), 0).play('balance'); a.lookAt(V(0, 3, -2)); });
  const R = { x: 0, z: 0, vx: 0, vz: 0 }; let t = 0, tx = 0, tz = 0, rx = 0, rz = 0, who = -1, lit = -1, mode = '', bt = 0, px = 0, pz = 0, k = 0, from = V(0, 0, 0), dance = 0;
  // one spacing for everybody, set by the tallest stack, so that height always means score
  const step = () => { let n = 1; for (const s of st.values()) n = Math.max(n, s.cups.length); return Math.min(0.19, 1.15 / n); };
  w.tick((dt) => {
    t += dt; bt += dt; lamp.intensity = ease(lamp.intensity, dark, 1.6, dt); rx = spring(R, 'x', tx, 150, 9, dt); rz = spring(R, 'z', tz, 150, 9, dt); tray.rotation.set(0.62 + rx, 0, rz); sway.rotation.z = 0.02 * Math.sin(t * 0.9); sway.position.y = 0.04 * Math.sin(t * 1.3) - Math.abs(tx) * 0.2 - 0.1;
    px = ease(px, cl(-rz * 3.2, -1, 1), 5, dt); pz = ease(pz, cl(rx * 2.4, -0.6, 0.6), 5, dt); pot.position.set(px, 0.08, -0.1 + pz); pot.rotation.z = -rz * 0.8 + 0.03 * Math.sin(t * 3); pot.rotation.y = px * 0.5;
    signs.forEach((g, i) => { const on = i === lit; g.rotation.x = -0.6 - rx * 0.8; k = on ? 1.32 + 0.07 * Math.sin(t * 16) : lit < 0 ? 1 : 0.74; const s = ease(g.scale.x, k, 14, dt); g.scale.setScalar(s); });
    if (mode) {
      const o = bird.g, c = at[who], kk = cl(bt / creak); if (bt < creak) o.position.set(mix(from.x, c[0] + Math.sign(c[0]) * 0.3, kk), mix(from.y, 0.2, kk * kk) + Math.sin(kk * 3.14) * 0.5, mix(from.z, c[1] - 0.12, kk)); else if (o.position.y > 0.2) o.position.set(c[0] + Math.sign(c[0]) * 0.3, 0.2, c[1] - 0.12);
      const q2 = bt - creak, f = q2 < 0.04 ? 1 : Math.max(0, 1 - (q2 - 0.04) * 2); bird.wings.forEach((q, i) => (q.rotation.z = (i ? 1 : -1) * (f > 0.05 ? Math.sin(t * 38) * 0.9 * f : 1.25))); bird.g.rotation.x = -0.6; const sq = q2 > 0 ? Math.exp(-q2 * 7) * Math.sin(q2 * 24) * 0.3 : -0.1; bird.body.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6); bird.head.rotation.set(0.1, 0.5 * Math.sin(t * 5), 0.15 * Math.sin(t * 7));
    } else if (bird.g.visible) { bird.g.position.y += dt * 7; bird.g.position.x += dt * from.x * 0.7; bird.wings.forEach((q, i) => (q.rotation.z = (i ? 1 : -1) * Math.sin(t * 38) * 0.9)); if (bt > 0.7) bird.g.visible = false; }
    for (const s of st.values()) { const a = crew.a(s.p); if (!a) { s.plate.hide = true; s.cups.forEach((c) => (c.hide = true)); continue; } a.root.position.x = ease(a.root.position.x, crew.x(s.p), 6, dt); if (s.out) { s.out.hop = Math.max(0, s.out.hop - dt); a.root.position.y = 0.35 * Math.sin(s.out.hop / 0.4 * Math.PI); } const h = crew.head(s.p, 0.6), n = s.cups.length, d = step(); spring(s, 'sway', 0, 70, 4, dt); const sw = s.sway + 0.004 * n * Math.sin(t * 2.6 + s.p.look) + dance * 0.03 * Math.sin(t * 8 + s.p.look); Object.assign(s.plate, { x: h.x, y: h.y, z: h.z, rz: sw }); s.h = h; s.cups.forEach((c, i) => { const mid = c.f; if (mid) return; c.kind = i % 2 ? 'b' : 'a'; const y = (i + 0.7) * d; c.x = h.x - sw * y * (1.2 + y * 0.6); c.y = h.y + y; c.z = h.z; c.rz = sw * (1 + i * 0.09); }); }
  });
  // a cup upside down over somebody's ears
  const dunk = () => K.mesh([K.lathe([[0.17, 0], [0.3, 0.1], [0.36, 0.36], [0.33, 0.36], [0.27, 0.12], [0, 0.05]], { c: 0xffffff, seg: 28 }), K.torus(0.35, 0.025, { c: 0xff6f91, at: [0, 0.35, 0], rot: [PI2, 0, 0] }), K.torus(0.11, 0.035, { c: 0xffffff, at: [0.36, 0.2, 0] })], { glossy: true, double: true }), PI2 = Math.PI / 2;
  const dir = [[-0.22, 0.2], [-0.22, -0.2], [0.24, 0.2], [0.24, -0.2]];
  const cups = (p, n) => {
    const s = st.get(p); if (!s) return; const h = s.h || crew.head(p, 0.6), d = step();
    while (s.cups.length < n) { const i = s.cups.length, c = bits.add(i % 2 ? 'b' : 'a', h.x + (Math.random() - 0.5), h.y + (i + 5) * d + 1, h.z, S); c.ry = i * 2.4; s.cups.push(c); bits.fly(c, h.x, h.y + (i + 0.7) * d, h.z, 170, { ease: 'in', spin: 1, then: (q) => { q.pop = 1; q.rz = 0; } }); }
    while (s.cups.length > n) { const c = s.cups.pop(); c.f = null; bits.toss(c, (Math.random() - 0.5) * 5, 2 + Math.random() * 2, 1.5 + Math.random() * 1.5, { floor: 0.1, then: (q) => { puff(q.x, 0.2, q.z, { n: 9, col: ['#ffffff', '#ff6f91', '#a0562a'], v: 2.4, up: 2.2, r: 0.05 }); bits.drop(q); for (let j = 0; j < 3; j++) { const e = bits.add('shard', q.x, 0.2, q.z, S); bits.toss(e, (Math.random() - 0.5) * 5, 2 + Math.random() * 2, Math.random() * 2, { life: 0.8 }); } } }); }
  };
  const tea = (p, n) => { const h = crew.head(p, 0.45); puff(h.x, h.y, h.z + 0.1, { n, col: ['#a0562a', '#c98042', '#8a4520'], v: 1.6, up: 1.6, r: 0.07 }); };
  ps.forEach((p) => cups(p, start));
  return {
    cups,
    intro() { crew.wide(900); }, stage(k) { dark = k === 3 ? 1.7 : 0; if (w.set && w.set.hour) w.set.hour(k - 1, 2500); crew.each((a, p) => { if (!st.get(p).out) a.react('jump'); }); },
    /** the quickest helps themselves to a cup from the slowest */
    pass(from2, to) { const s = st.get(from2), o = st.get(to), a = crew.a(to), b = crew.a(from2), c = s && s.cups.pop(); if (!c || !o) return; const h = o.h || crew.head(to, 0.6), i = o.cups.length; o.cups.push(c); bits.fly(c, h.x, h.y + (i + 0.7) * step(), h.z, 420, { arc: 0.7, spin: 1, then: (q) => { q.pop = 1; q.rz = 0; } }); s.vsway += 1.2; if (a) a.face('smug'); if (b) b.face('angry'); },
    /** out: every cup comes down, and the last one, a big one, lands over their ears and stays there */
    out(list) {
      for (const p of list) {
        const s = st.get(p), a = crew.a(p); if (!s || !a) continue; cups(p, 0); s.plate.hide = true; s.out = { t: 0, hop: 0 }; a.play('dizzy').face('dizzy'); const cp = dunk(), hh = crew.head(p, 0).y - a.body.joints.head.getWorldPosition(V(0, 0, 0)).y; cp.rotation.set(Math.PI - 0.12, 0, 0.16); cp.position.set(0, 0.72 + hh, 0.04); cp.scale.setScalar(1.35); a.hold(cp, 'head');
        for (let i = 0; i < 5; i++) ctx.wait(i * 90).then(() => tea(p, 10), () => {}); ctx.wait(1300).then(() => { a.play('sit').face('dizzy'); }, () => {});
      }
      if (list.length === 1) crew.close(list[0], 1300, { d: 4.3, y: 1.2, in: 200 });
    },
    /** a player who is out hops and spits tea */
    heckle(p) { const s = st.get(p); if (!s || !s.out) return; s.out.hop = 0.4; tea(p, 7); },
    lean(p, d) { if (st.get(p).out) return; crew.tip(p, dir[d][0], dir[d][1], 0.16); },
    come(c, ms) { who = c; mode = 'bird'; bt = 0; creak = ms / 1000; from = V(Math.sign(at[c][0]) * 5.5, 3.2, at[c][1]); bird.g.visible = true; bird.g.position.copy(from); },
    land(c) { lit = c; tx = at[c][1] > 0 ? 0.2 : -0.13; tz = -Math.sign(at[c][0]) * 0.2; R.vx += tx * 9; R.vz += tz * 9; w.bump(0.1); ctx.wait(30).then(() => { const q = signs[c].getWorldPosition(V(0, 0, 0)); puff(q.x, q.y, q.z, { n: 14, col: [CREAM, COL[c]], v: 3, up: 2, r: 0.08 }); }, () => {}); crew.each((a, p) => { if (!st.get(p).out) a.face('shock'); }); },
    press(p, d, ok) { const a = crew.a(p), s = st.get(p); if (d >= 0) crew.tip(p, dir[d][0] * 1.5, dir[d][1] * 1.5, 0.2); else crew.tip(p, -0.3, 0.25, 0.25); if (s) s.vsway += (Math.random() < 0.5 ? -1 : 1) * (ok ? 0.9 : 3.6); if (!a || s.out) return; if (ok) { a.face('happy'); a.react('catch'); } else { a.face('shock'); a.play('panic'); ctx.wait(750).then(() => { if (!s.out && a.base.name === 'panic') a.play('balance').face('sad'); }, () => {}); } },
    leave() { mode = ''; bt = 0; who = lit = -1; tx = tz = 0; from = V(from.x > 0 ? 1.5 : -1.5, 0, 0); ctx.wait(350).then(() => crew.each((a, p) => { if (!st.get(p).out) a.face('idle'); }), () => {}); },
    end(win) { dance = 1; if (win[0]) crew.close(win[0], 2100, { d: 5.6, y: 1.7, in: 700 }); crew.each((a, p) => { a.lookAt(null); if (st.get(p).out) return; a.play(win.includes(p) ? 'dance' : 'balance').face(win.includes(p) ? 'happy' : 'think'); }); },
    done() { for (const a of w.actors.values()) a.hold(null, 'head'); crew.done(); },
  };
}
