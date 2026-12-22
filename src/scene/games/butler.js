// Tea in the treetops. One enormous tray hangs from vines; whatever lands on a corner tips it. Every player balances a tower of cups.
import { T, V, COL, CREAM, mix, cl, ease, paint, merge, solid, group, ball, cone, cyl, box, caps, ring, eye, Bits, sparks, spring, Crew, word, signParts } from './_b.js';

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
function butterfly(parent) {
  const g = group(parent); solid(g, [[caps(0.07, 0.45), '#5a3580', { r: [1.2, 0, 0] }], [ball(0.13, 12, 8), '#5a3580', { p: [0, 0.14, 0.26] }], ...[-1, 1].flatMap((s) => [[caps(0.015, 0.2), '#5a3580', { p: [s * 0.07, 0.3, 0.3], r: [0, 0, -s * 0.4] }], [ball(0.035, 8, 6), GOLD, { p: [s * 0.11, 0.41, 0.3] }]])]);
  const w = [-1, 1].map((s) => { const q = group(g); solid(q, [[ball(1, 16, 8), '#b76bff', { p: [s * 0.42, 0.2, 0], s: [0.42, 0.34, 0.04] }], [ball(1, 14, 8), '#ff8fe0', { p: [s * 0.32, -0.2, 0], s: [0.29, 0.25, 0.04] }], [ball(1, 12, 8), '#fff0a8', { p: [s * 0.5, 0.24, 0.03], s: [0.2, 0.17, 0.03] }], [ball(1, 10, 6), CREAM, { p: [s * 0.34, -0.2, 0.03], s: [0.12, 0.1, 0.03] }]], { rough: 0.35 }); return q; });
  return { g, w };
}
export function scene(ctx, ps, start) {
  const w = ctx.world; w.shot({ pos: [0, 2.8, 12.4], look: [0, 1.94, 0], fov: 30 }, 0);
  if (w.set && w.set.dress) w.set.dress('treetop');
  const crew = new Crew(ctx, ps), puff = sparks(w), S = crew.fit, root = group(null, 0, 3.05, -2.9), sway = group(root), tray = group(sway);
  // deck under everyone's feet
  const deck = group(null); const planks = []; for (let i = 0; i < 9; i++) planks.push([box(15, 0.16, 0.56), i % 2 ? '#c78a4a' : '#b67739', { p: [0, -0.09, 1.7 - i * 0.6], r: [0, (i % 3 - 1) * 0.006, 0] }]); for (let i = -3; i <= 3; i++) planks.push([ball(0.05, 6, 5), '#6a3f1c', { p: [i * 2.2, 0, 1.7] }]); solid(deck, planks, { cast: false }); w.add(deck);
  // the great tray
  const rim = []; for (const s of [-1, 1]) { rim.push([caps(0.13, W * 2 - 0.5), GOLD, { p: [0, 0.1, s * D], r: [0, 0, 1.57] }], [caps(0.13, D * 2 - 0.5), GOLD, { p: [s * W, 0.1, 0], r: [1.57, 0, 0] }], [ring(0.42, 0.09, 20), GOLD, { p: [s * (W + 0.3), 0.2, 0], r: [0, 1.57, 0], s: [1, 0.8, 1] }]); }
  at.forEach(([x, z], i) => { rim.push([ball(0.24, 14, 10), GOLD, { p: [Math.sign(x) * (W - 0.03), 0.12, Math.sign(z) * (D - 0.03)] }], [cyl(0.66, 0.72, 0.1, 28), CREAM, { p: [x, 0.1, z] }], [cyl(0.58, 0.58, 0.05, 28), COL[i], { p: [x, 0.17, z] }]); });
  solid(tray, [[box(W * 2, 0.12, D * 2), '#6d2f7d'], [box(W * 2 - 0.5, 0.02, D * 2 - 0.5), '#86409a', { p: [0, 0.065, 0] }], ...rim], { rough: 0.35 });
  const signs = at.map(([x, z], i) => { const g = group(tray, x - Math.sign(x) * 0.28, 0.22, z + (z < 0 ? 0.1 : 0.15)); const q = group(g, 0, 0.47, 0); solid(q, signParts(i, 1.2), { mat: paint(0.35, { glow: 0.1 }) }); return g; });
  // the tea things in the middle slide about
  const pot = group(tray, 0, 0.08, -0.1); solid(pot, [[ball(0.6, 24, 16), '#ffffff', { p: [0, 0.55, 0], s: [1, 0.86, 1] }], [ball(0.5, 20, 6), '#ff6f91', { p: [0, 0.55, 0], s: [1.215, 0.25, 1.215] }], [cyl(0.3, 0.36, 0.08), '#ff6f91', { p: [0, 1.03, 0] }], [ball(0.1, 10, 8), GOLD, { p: [0, 1.15, 0] }], [ring(0.3, 0.075, 18), '#ffffff', { p: [-0.68, 0.58, 0] }], [caps(0.1, 0.5), '#ffffff', { p: [0.72, 0.72, 0], r: [0, 0, -0.75] }], ...[-1, 1].map((s) => [ball(0.07, 8, 8), '#2b2140', { p: [s * 0.17, 0.62, 0.57] }]), [caps(0.03, 0.12), '#2b2140', { p: [0, 0.47, 0.6], r: [0, 0, 1.57] }]], { rough: 0.25 });
  // vines up to the canopy
  [-1, 1].forEach((s) => { const v = group(sway, s * (W - 0.1), 0.6, -1.7); const parts = [[caps(0.055, 5), '#3f8f2e', { p: [-s * 0.55, 2.45, -0.4], r: [0, 0, s * 0.22] }]]; for (let i = 0; i < 9; i++) parts.push([ball(0.17, 8, 6), i % 2 ? '#57b53a' : '#2f7d2b', { p: [-s * (0.05 + i * 0.12) + (i % 2 ? 0.16 : -0.16), 0.4 + i * 0.52, -0.35], s: [1, 0.35, 0.6], r: [0, 0, i % 2 ? 0.6 : -0.6] }]); solid(v, parts, { cast: false }); });
  w.add(root); const bird = toucan(tray), fly = butterfly(tray); bird.g.visible = fly.g.visible = false; bird.g.scale.setScalar(0.92);
  // cups
  const cup = merge([[cyl(0.2, 0.13, 0.17, 18), '#ffffff'], [cyl(0.175, 0.175, 0.01, 16), '#a0562a', { p: [0, 0.082, 0] }], [cyl(0.206, 0.2, 0.035, 18), '#ff6f91', { p: [0, 0.05, 0] }], [ring(0.07, 0.022, 12), '#ffffff', { p: [0.22, 0, 0] }], [cyl(0.29, 0.2, 0.035, 20), '#ffffff', { p: [0, -0.095, 0] }]]), cup2 = merge([[cyl(0.2, 0.13, 0.17, 18), '#fff4c2'], [cyl(0.175, 0.175, 0.01, 16), '#a0562a', { p: [0, 0.082, 0] }], [cyl(0.206, 0.2, 0.035, 18), '#2fb7c9', { p: [0, 0.05, 0] }], [ring(0.07, 0.022, 12), '#fff4c2', { p: [-0.22, 0, 0] }], [cyl(0.29, 0.2, 0.035, 20), '#fff4c2', { p: [0, -0.095, 0] }]]);
  const bits = new Bits(w, { a: [cup, paint(0.25)], b: [cup2, paint(0.25)], plate: [merge([[cyl(0.4, 0.34, 0.05, 22), GOLD]]), paint(0.3)], shard: [merge([[box(0.12, 0.1, 0.03), '#ffffff']]), paint(0.3)] }, 460), st = new Map(ps.map((p) => [p, { p, cups: [], plate: bits.add('plate', 0, -5, 0, S), sway: 0, vsway: 0 }]));
  crew.each((a, p) => { a.put(V(crew.x(p), 0, 0), 0).play('balance'); a.lookAt(V(0, 3, -2)); });
  const R = { x: 0, z: 0, vx: 0, vz: 0 }; let t = 0, tx = 0, tz = 0, rx = 0, rz = 0, who = -1, lit = -1, mode = '', bt = 0, px = 0, pz = 0, k = 0, from = V(0, 0, 0), dance = 0;
  // one spacing for everybody, set by the tallest stack, so that height always means score
  const step = () => { let n = 1; for (const s of st.values()) n = Math.max(n, s.cups.length); return Math.min(0.19, (ps.length > 6 ? 1.25 : 1.6) / n) * S; };
  w.tick((dt) => {
    t += dt; bt += dt; rx = spring(R, 'x', tx, 150, 9, dt); rz = spring(R, 'z', tz, 150, 9, dt); tray.rotation.set(0.62 + rx, 0, rz); sway.rotation.z = 0.02 * Math.sin(t * 0.9); sway.position.y = 0.04 * Math.sin(t * 1.3) - Math.abs(tx) * 0.2 - 0.1;
    px = ease(px, cl(-rz * 3.2, -1, 1), 5, dt); pz = ease(pz, cl(rx * 2.4, -0.6, 0.6), 5, dt); pot.position.set(px, 0.08, -0.1 + pz); pot.rotation.z = -rz * 0.8 + 0.03 * Math.sin(t * 3); pot.rotation.y = px * 0.5;
    signs.forEach((g, i) => { const on = i === lit; g.rotation.x = -0.6 - rx * 0.8; k = on ? 1.32 + 0.07 * Math.sin(t * 16) : lit < 0 ? 1 : 0.74; const s = ease(g.scale.x, k, 14, dt); g.scale.setScalar(s); });
    if (mode) {
      const o = mode === 'bird' ? bird.g : fly.g, c = at[who], kk = cl(bt / 0.3); if (bt < 0.3) { o.position.set(mix(from.x, c[0] + Math.sign(c[0]) * 0.3, kk), mix(from.y, 0.2, kk * kk) + Math.sin(kk * 3.14) * 0.5, mix(from.z, c[1] - 0.12, kk)); } else if (o.position.y > 0.2 && mode === 'bird') o.position.y = 0.2;
      if (mode === 'bird') { const f = bt < 0.34 ? 1 : Math.max(0, 1 - (bt - 0.34) * 2); bird.wings.forEach((q, i) => (q.rotation.z = (i ? 1 : -1) * (f > 0.05 ? Math.sin(t * 38) * 0.9 * f : 1.25))); bird.g.rotation.x = -0.6; const sq = bt > 0.3 ? Math.exp(-(bt - 0.3) * 7) * Math.sin((bt - 0.3) * 24) * 0.3 : -0.1; bird.body.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6); bird.head.rotation.set(0.1, 0.5 * Math.sin(t * 5), 0.15 * Math.sin(t * 7)); }
      else { fly.w.forEach((q, i) => (q.rotation.y = (i ? -1 : 1) * (0.25 + 0.75 * Math.abs(Math.sin(t * 9))))); fly.g.position.y = bt > 0.3 ? 0.95 + 0.1 * Math.sin(t * 4) : fly.g.position.y + 0.75 * kk; fly.g.rotation.x = -0.3; fly.g.scale.setScalar(1.35); if (Math.random() < dt * 14) { const q = fly.g.getWorldPosition(V(0, 0, 0)); puff(q.x, q.y, q.z + 0.3, { n: 1, col: ['#ffe8ff', '#ffe04a'], v: 1, up: 0.6, r: 0.045, g: 1, wide: 1 }); } }
    } else for (const o of [bird.g, fly.g]) if (o.visible) { o.position.y += dt * 7; o.position.x += dt * from.x * 0.7; bird.wings.forEach((q, i) => (q.rotation.z = (i ? 1 : -1) * Math.sin(t * 38) * 0.9)); if (bt > 0.7) o.visible = false; }
    for (const s of st.values()) { const a = crew.a(s.p); if (!a) { s.plate.hide = true; s.cups.forEach((c) => (c.hide = true)); continue; } a.root.position.x = ease(a.root.position.x, crew.x(s.p), 6, dt); const h = crew.head(s.p, 0.6), n = s.cups.length, d = step(); spring(s, 'sway', 0, 70, 4, dt); const sw = s.sway + 0.004 * n * Math.sin(t * 2.6 + s.p.look) + dance * 0.03 * Math.sin(t * 8 + s.p.look); Object.assign(s.plate, { x: h.x, y: h.y, z: h.z, rz: sw }); s.h = h; s.cups.forEach((c, i) => { if (c.f) return; const y = (i + 0.7) * d; c.x = h.x - sw * y * (1.2 + y * 0.6); c.y = h.y + y; c.z = h.z; c.rz = sw * (1 + i * 0.09); }); }
  });
  const dir = [[-0.22, 0.2], [-0.22, -0.2], [0.24, 0.2], [0.24, -0.2]];
  const cups = (p, n) => {
    const s = st.get(p); if (!s) return; const h = s.h || crew.head(p, 0.6), d = step();
    while (s.cups.length < n) { const i = s.cups.length, c = bits.add(i % 2 ? 'b' : 'a', h.x + (Math.random() - 0.5), h.y + (i + 5) * d + 1, h.z, S); c.ry = i * 2.4; s.cups.push(c); bits.fly(c, h.x, h.y + (i + 0.7) * d, h.z, 170, { ease: 'in', spin: 1, then: (q) => { q.pop = 1; q.rz = 0; } }); }
    while (s.cups.length > n) { const c = s.cups.pop(); c.f = null; bits.toss(c, (Math.random() - 0.5) * 5, 2 + Math.random() * 2, 1.5 + Math.random() * 1.5, { floor: 0.1, then: (q) => { puff(q.x, 0.2, q.z, { n: 7, col: ['#ffffff', '#ff6f91', '#a0562a'], v: 2.4, up: 2.2, r: 0.05 }); bits.drop(q); for (let j = 0; j < 3; j++) { const e = bits.add('shard', q.x, 0.2, q.z, S); bits.toss(e, (Math.random() - 0.5) * 5, 2 + Math.random() * 2, Math.random() * 2, { life: 0.8 }); } } }); }
  };
  ps.forEach((p) => cups(p, start));
  return {
    cups,
    lean(p, d) { crew.tip(p, dir[d][0], dir[d][1], 0.16); },
    come(c, fake) { who = c; mode = fake ? 'fly' : 'bird'; bt = 0; from = V(Math.sign(at[c][0]) * 5.5, 3.2, at[c][1]); const o = fake ? fly.g : bird.g; bird.g.visible = fly.g.visible = false; o.visible = true; o.position.copy(from); },
    land(c, fake) { if (fake) { tx = tz = 0; return; } lit = c; tx = at[c][1] > 0 ? 0.2 : -0.13; tz = -Math.sign(at[c][0]) * 0.2; R.vx += tx * 9; R.vz += tz * 9; w.bump(0.1); ctx.wait(30).then(() => { const q = signs[c].getWorldPosition(V(0, 0, 0)); puff(q.x, q.y, q.z, { n: 14, col: [CREAM, COL[c]], v: 3, up: 2, r: 0.08 }); }, () => {}); crew.each((a) => a.face('shock')); },
    press(p, d, ok, n, quick) { const a = crew.a(p), s = st.get(p); if (d >= 0) crew.tip(p, dir[d][0] * 1.5, dir[d][1] * 1.5, 0.2); else crew.tip(p, -0.3, 0.25, 0.25); if (s) s.vsway += (Math.random() < 0.5 ? -1 : 1) * (ok ? 0.9 : 3.6); if (!a) return; if (ok) { a.face(quick ? 'smug' : 'happy'); a.react('catch'); } else { a.face('shock'); a.play('panic'); ctx.wait(800).then(() => { a.play('balance').face('sad'); }, () => {}); } const h = crew.head(p, 1); if (n) word(ctx, V(h.x + 0.1, h.y + 0.35, 0), (n > 0 ? '+' : '−') + Math.abs(n), { col: ok ? '#ffe04a' : '#ff8d7a', size: 58, ms: 900 }); },
    calm(p) { const a = crew.a(p); if (a) a.face('smug'); },
    leave() { mode = ''; bt = 0; who = lit = -1; tx = tz = 0; from = V(from.x > 0 ? 1.5 : -1.5, 0, 0); ctx.wait(350).then(() => crew.each((a) => a.face('idle')), () => {}); },
    end(win) { dance = 1; crew.each((a, p) => { a.lookAt(null); a.play(win.includes(p) ? 'dance' : 'balance').face(win.includes(p) ? 'happy' : 'think'); }); },
    done() { crew.done(); },
  };
}
