// A yak the size of a hill, asleep in the hot spring with cucumber on its eyes. Half the players stand in the water, half on its back, all scrubbing.
import { T, V, mix, cl, ease, spring, merge, solid, group, ball, cone, cyl, caps, ring, eye, Bits, sparks, Crew, word, K, paint } from './_b.js';

const FUR = '#8a4f2a', DARK = '#5f3119', LITE = '#c17a3f', FACE = '#e8b98a';
export function scene(ctx, ps) {
  const w = ctx.world; w.shot({ pos: [0, 2.9, 12.6], look: [0, 2.0, 0], fov: 30 }, 0);
  const crew = new Crew(ctx, ps), puff = sparks(w, 300), n = ps.length, S = crew.fit, up = (i) => n > 5 && i % 2 === 1;
  // nobody can see past the hill, so do not draw what is there
  const parts = w.set && w.set.parts; if (parts) for (const k of ['ground', 'litter', 'hills', 'life']) if (parts[k]) parts[k].visible = false;
  // the spring
  const pool = K.water({ w: 20, d: 11, c: 0x36cfd0, deep: 0x0d8f9f, wave: 0.05, flow: [0.1, 0.1], edge: 0.5 }); pool.position.set(0, 0.22, -1); w.add(pool);
  const R = K.rng(5), steam = K.bubbles(w, [0, 0.3, 1], { rate: 5, w: 11, d: 3, h: 2.5 });
  // body: a shaggy hill
  const yak = group(null, 0, 0, -2.6), hill = group(yak); solid(hill, [[ball(1, 32, 14), FUR, { p: [0, 0.9, -0.2], s: [6.5, 2.35, 1.9] }], [ball(1, 28, 10), DARK, { p: [0, 0.35, 0.1], s: [6.9, 1.35, 2] }], [ball(1, 24, 14), LITE, { p: [0, 2.35, -0.3], s: [3.4, 0.95, 1.3] }], [ball(1, 22, 14), FUR, { p: [-5.1, 1.7, -0.2], s: [2, 1.3, 1.45] }], [ball(1, 22, 14), FUR, { p: [5.1, 1.7, -0.2], s: [2, 1.3, 1.45] }]], { mat: paint(0.8, { matte: true, paint: 0.5 }) });
  // locks of hair in rows, instanced, all swaying
  const lock = merge([[ball(1, w.low ? 5 : 6, w.low ? 4 : 5), '#ffffff', { p: [0, -0.35, 0], s: [0.2, 0.48, 0.13] }], [cone(0.13, 0.4, w.low ? 3 : 4), '#ffffff', { p: [0, -0.86, 0], r: [Math.PI, 0, 0] }]]), locks = [], cs = [FUR, '#74401f', '#a4633a', '#935530'], place = (x, y, z, s, c) => { if (!w.low || tuft++ % 3) locks.push({ x, y, z, s: w.low ? s * 1.15 : s, c, a: R() * 6, r: (R() - 0.5) * 0.3 }); }; let tuft = 0;
  for (let row = 0; row < 5; row++) for (let i = 0; i < 30; i++) { const a = mix(-1, 1, (i + (row % 2) * 0.5) / 29.5), x = a * (6.6 - row * 0.12), y = 0.95 + row * 0.42 - Math.abs(a) * 0.15, z = Math.sqrt(Math.max(0, 1 - a * a * 0.85)) * (1.95 - row * 0.2) - 0.05; if (Math.abs(x) < 1.1 && row < 4) continue; place(x, y, z, 1 + R() * 0.35, cs[(i * 7 + row * 3) % 4]); }
  for (const hx of [-5.1, 5.1, 0]) for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = mix(-1.25, 1.25, (i + (r % 2) * 0.5) / 8.5), b = 0.35 + r * 0.42, wd = hx ? 1.9 : 3.1; place(hx + Math.sin(a) * wd * Math.cos(b * 0.6), (hx ? 1.75 : 2.4) + Math.sin(b) * (hx ? 1.2 : 0.9) * Math.cos(a * 0.7) + 0.2, (hx ? -0.2 : -0.3) + Math.cos(b) * Math.cos(a) * 1.4, 0.85 + R() * 0.3, cs[(i * 5 + r) % 4]); }
  const hair = new T.InstancedMesh(lock, paint(0.7, { matte: true }), locks.length), d = new T.Object3D(), col = new T.Color(); hair.receiveShadow = true; hair.frustumCulled = false; locks.forEach((l, i) => hair.setColorAt(i, col.set(l.c))); hill.add(hair);
  // head
  const head = group(yak, 0, 2.15, 2.15), skull = group(head); solid(skull, [[ball(1, 28, 20), FUR, { s: [1.02, 0.92, 0.75] }], [ball(1, 26, 18), FACE, { p: [0, -0.42, 0.5], s: [0.78, 0.5, 0.52] }], [ball(0.13, 12, 8), '#8a4a3a', { p: [-0.27, -0.28, 0.98], s: [1, 1.15, 0.5] }], [ball(0.13, 12, 8), '#8a4a3a', { p: [0.27, -0.28, 0.98], s: [1, 1.15, 0.5] }],
    ...[-1, 1].flatMap((s) => [[ball(0.1, 10, 8), '#ff8f9e', { p: [s * 0.62, -0.2, 0.62], s: [1.6, 1, 0.6] }]])]);
  head.add(K.mesh([-1, 1].map((s) => K.tube([[s * 0.8, 0.42, -0.05], [s * 1.25, 0.46, -0.02], [s * 1.6, 0.78, 0.05], [s * 1.62, 1.22, 0.12], [s * 1.42, 1.5, 0.16]], [0.27, 0.24, 0.18, 0.11, 0.03], { c: 0xfff0cf, c2: 0xe9c98f })), { glossy: true }));
  const ears = [-1, 1].map((s) => { const e = group(head, s * 0.92, 0.12, 0.1); solid(e, [[ball(1, 14, 8), DARK, { p: [s * 0.36, -0.1, 0], s: [0.42, 0.17, 0.12], r: [0, 0, -s * 0.35] }], [ball(1, 12, 8), '#ff9fae', { p: [s * 0.36, -0.1, 0.08], s: [0.3, 0.1, 0.06], r: [0, 0, -s * 0.35] }]]); return e; });
  const jaw = group(head, 0, -0.62, 0.45); solid(jaw, [[ball(1, 20, 12), '#d9a274', { p: [0, -0.02, 0.22], s: [0.52, 0.2, 0.38] }], [caps(0.09, 0.1), '#ffffff', { p: [-0.1, 0.15, 0.54], s: [1, 1, 0.5] }], [caps(0.09, 0.1), '#ffffff', { p: [0.1, 0.15, 0.54], s: [1, 1, 0.5] }], ...[0, 1, 2, 3, 4].map((i) => [cone(0.1, 0.5, 7), DARK, { p: [(i - 2) * 0.13, -0.34, 0.2], r: [Math.PI, 0, 0] }])]);
  const eyes = [-1, 1].map((s) => eye(head, 0.33, '#a5602f', s * 0.4, 0.22, 0.56)), cukes = [-1, 1].map((s) => { const q = group(head, s * 0.4, 0.24, 0.93); solid(q, [[cyl(0.3, 0.3, 0.08, 24), '#2f8f2e', { r: [1.57, 0, 0] }], [cyl(0.26, 0.26, 0.09, 24), '#c9f28a', { r: [1.57, 0, 0] }], ...[0, 1, 2, 3, 4, 5].map((i) => [ball(0.035, 6, 5), '#f6ffd9', { p: [Math.cos(i * 1.05) * 0.14, Math.sin(i * 1.05) * 0.14, 0.05], s: [1, 1.5, 0.6], r: [0, 0, i * 1.05 - 1.57] }])], { rough: 0.35 }); return { g: q, home: q.position.clone(), off: 0, s }; });
  const brows = [-1, 1].map((s) => { const b = group(head, s * 0.42, 0.66, 0.72); solid(b, [[caps(0.095, 0.46), DARK, { r: [0, 0, 1.57] }]]); return b; });
  // folded towel turban between the horns
  solid(head, [[ball(1, 22, 12), '#ffffff', { p: [0, 0.82, 0.05], s: [0.74, 0.36, 0.55] }], [ring(0.56, 0.16, 26), '#ff6fae', { p: [0, 0.68, 0.06], r: [1.57, 0, 0], s: [1.2, 0.95, 1] }], [ball(0.26, 14, 10), '#ff9fcb', { p: [0.1, 1.1, 0.12], s: [1.2, 0.8, 1] }]]);
  w.add(yak);
  // brushes and foam
  const bits = new Bits(w, { foam: { drops: [[0, 0, 0, 0.2], [0.17, -0.03, 0.03, 0.13], [-0.15, -0.04, 0.05, 0.12], [0.03, 0.05, 0.14, 0.1]], look: { matte: true, glow: 0.22 } } }, 420);
  const brush = () => K.mesh([K.box(0.34, 0.1, 0.18, { c: 0xffc53d, round: 0.04, at: [0, -0.1, 0.05] }), K.box(0.3, 0.1, 0.14, { c: 0xffffff, at: [0, -0.18, 0.05], round: 0.02 })]);
  const st = new Map(ps.map((p, i) => [p, { p, i, up: up(i), foam: 0, hat: [], spot: [], pose: '', fly: null }]));
  const ground = (s) => { const z = s.up ? -2.75 : 0.45, x = crew.x(s.p, z), q = s.up ? hillTop(x) : -0.12; return V(x, q, z); }, hillTop = (x) => Math.max(1.6, 0.9 + 2.35 * Math.sqrt(Math.max(0, 1 - (x / 6.5) * (x / 6.5))) - 0.05, 2.35 + 0.95 * Math.sqrt(Math.max(0, 1 - (x / 3.4) * (x / 3.4))) - 0.05, 1.7 + 1.28 * Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(x) - 5.1) / 2, 2))) - 0.05);
  crew.each((a, p) => { const s = st.get(p); a.pressClip = 'scrub'; a.quiet = true; a.hold(brush(), 'R'); a.put(ground(s), s.up ? 0 : 0.5 * (crew.x(p) < 0 ? 1 : -1)); a.play('idle'); });
  let t = 0, wake = 0, mode = 'ready', mt = 0, open = 0, breath = 0, snort = 0, look = [0, 0], shudder = 0; const J = { y: 0, vy: 0, r: 0, vr: 0, hy: 0, vhy: 0 };
  w.tick((dt) => {
    t += dt; mt += dt; const awake = mode === 'stir' || mode === 'glare'; breath += dt * (awake ? 0 : 1.7 + wake * 3.2); open = ease(open, mode === 'glare' ? 1 : mode === 'stir' ? (mt > 0.25 ? 0.32 : 0.05) : 0, 14, dt); snort *= Math.exp(-3 * dt); shudder *= Math.exp(-4 * dt);
    const b = Math.sin(breath); hill.scale.set(1 + b * 0.008, 1 + b * 0.022, 1 + b * 0.02); spring(J, 'hy', mode === 'glare' ? 0.34 : mode === 'stir' ? 0.1 : 0, 180, 13, dt); spring(J, 'r', mode === 'glare' ? 0 : mode === 'stir' ? 0.1 : 0.05 * Math.sin(breath * 0.5), 120, 10, dt);
    head.position.y = 2.15 + J.hy + b * 0.05; head.position.z = 2.15 + J.hy * 0.8; head.rotation.set(mode === 'glare' ? -0.02 : 0.12 + b * 0.02, mode === 'glare' ? 0.28 * Math.sin(mt * 2.6) : 0, J.r + 0.05 * shudder * Math.sin(t * 60)); head.scale.setScalar(1.06 + J.hy * 0.5);
    jaw.rotation.x = mode === 'glare' ? 0.05 : mode === 'stir' ? 0 : 0.12 + 0.16 * Math.max(0, b); eyes.forEach((e) => e.open(open).size(mode === 'glare' ? 0.55 : 1).look(look[0] + (mode === 'glare' ? Math.sin(mt * 3.4) * 0.8 : 0), look[1])); brows.forEach((q, i) => { q.rotation.z = ease(q.rotation.z, mode === 'glare' ? (i ? 0.5 : -0.5) : (i ? -0.12 : 0.12), 14, dt); q.position.y = mode === 'glare' ? 0.58 : 0.72; });
    ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * (awake ? 0.55 + (mode === 'stir' ? 0.3 * Math.abs(Math.sin(mt * 16)) : 0) : -0.12 + (wake > 0.55 ? 0.35 * wake * Math.max(0, Math.sin(t * (5 + wake * 9) + i)) : 0)); });
    cukes.forEach((c, i) => { const gone = mode === 'glare' || (mode === 'stir' && i === 1 && mt > 0.2); if (gone) { c.off += dt; c.g.position.set(c.home.x + c.s * c.off * 1.6, c.home.y + 2.2 * c.off - 7 * c.off * c.off, c.home.z + c.off * 1.4); c.g.rotation.z += dt * 7; c.g.visible = c.off < 0.9; } else { if (c.off > 0) { c.off = 0; c.g.visible = true; c.g.position.copy(c.home).add(V(0, 0.9, 0.2)); c.g.rotation.z = 0; } c.g.position.lerp(c.home, 1 - Math.exp(-10 * dt)); if (wake > 0.7) c.g.position.x = c.home.x + 0.012 * Math.sin(t * 40); } });
    locks.forEach((l, i) => { d.position.set(l.x, l.y, l.z); d.rotation.set(-0.25 + 0.05 * Math.sin(t * 1.6 + l.a), 0, l.r + 0.07 * Math.sin(t * 1.3 + l.a) + shudder * 0.5 * Math.sin(t * 45 + l.a)); d.scale.set(l.s * 0.85, l.s * 1.28, l.s); d.updateMatrix(); hair.setMatrixAt(i, d.matrix); }); hair.instanceMatrix.needsUpdate = true;
    if (mode === 'doze' && Math.sin(breath) > 0.95 && Math.random() < dt * 20) { const v = head.getWorldPosition(V(0, 0, 0)); puff(v.x + (Math.random() < 0.5 ? -0.28 : 0.28), v.y - 0.3, v.z + 1.1, { n: 1, col: '#ffffff', v: 0.4, up: 0.8, r: 0.09, g: -1, l: 1, puff: true }); }
    for (const s of st.values()) {
      const a = crew.a(s.p); if (!a) { s.hat.concat(s.spot).forEach((q) => (q.hide = true)); continue; }
      const g = ground(s); if (s.up) g.y += b * 0.05; if (s.fly) { const f = s.fly; f.t += dt; const k = f.t; g.x += f.dx * Math.min(1, k * 1.6); const end = s.up ? 0 : g.y, z = Math.max(0, 1 - k * 1.6); if (s.up) { g.y = Math.max(-0.45, g.y + 4.2 * k - 8.5 * k * k); g.z = mix(g.z, 1.1, cl(k * 1.8)); } else { g.y = Math.max(-0.75, end + 5 * k - 8 * k * k); } a.root.rotation.y = z ? k * 13 : 0; if (g.y <= (s.up ? -0.44 : -0.74) && !f.wet) { f.wet = true; K.splash(w, V(g.x, 0.25, g.z), { size: 1.3 }); a.play('swim').face('dizzy'); } a.root.position.copy(g); } else a.root.position.lerp(g, 1 - Math.exp(-10 * dt));
      const h = crew.head(s.p, 0.64); s.hat.forEach((q, i) => { if (q.f) return; const ringN = [5, 4, 3, 2], lv = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : 3, first = [0, 5, 9, 12][lv], an = (i - first) / (ringN[lv] || 2) * 6.28 + lv, rad = [0.2, 0.15, 0.1, 0.04][lv] * S; q.x = h.x + Math.cos(an) * rad; q.z = h.z + Math.sin(an) * rad; q.y = h.y + (lv * 0.17 + (i > 13 ? (i - 13) * 0.13 : 0)) * S; });
      if (mode === 'glare' && !s.fly) a.root.position.x += 0.008 * Math.sin(t * 55 + s.i);
    }
  });
  const pose = (s, name, face) => { const a = crew.a(s.p); if (!a) return; if (s.pose !== name) { s.pose = name; a.play(name); } if (face) a.face(face); };
  return {
    go() { mode = 'doze'; mt = 0; for (const s of st.values()) pose(s, 'idle', 'happy'); },
    wake(v) { wake = v; }, snore() { snort = 1; },
    scrub(p) {
      const s = st.get(p), a = crew.a(p); if (!a) return; if (s.pose !== 'scrub') pose(s, 'scrub', 'happy'); clearIdle(s); s.k = (s.k || 0) + 1; crew.tip(p, 0.14, s.k % 2 ? 0.12 : -0.12, 0.09); const g = a.root.position, y = s.up ? g.y + 0.15 : 0.75; puff(g.x + (Math.random() - 0.5) * 0.7, y, g.z + 0.45, { n: 3, col: ['#ffffff', '#e8fbff', '#ffe3f3'], v: 1.5, up: 1.9, r: 0.07, g: 6 });
      if (s.k % 7 === 0 && s.spot.length < 12) { const z = s.up ? g.z + 0.55 + Math.random() * 0.3 : g.z - 0.2 + Math.random() * 0.9, q = bits.add('foam', g.x + (Math.random() - 0.5) * 0.95, s.up ? g.y + 0.02 - Math.random() * 0.15 : s.spot.length % 2 ? 0.7 + Math.random() * 1.1 : 0.3, !s.up && s.spot.length % 2 ? -0.75 : z, S * (0.7 + Math.random() * 0.7)); q.pop = 1; q.ry = Math.random() * 6; s.spot.push(q); }
    },
    foam(p, f) { const s = st.get(p), want = Math.min(20, Math.floor(f / 7)); s.foam = f; while (s.hat.length < want) { const h = crew.head(p, 0.64), q = bits.add('foam', h.x, h.y + 0.3, h.z, S * 0.95); q.pop = 1; q.ry = s.hat.length; s.hat.push(q); } while (s.hat.length > want) { const q = s.hat.pop(); bits.toss(q, (Math.random() - 0.5) * 6, 3 + Math.random() * 3, 2, { life: 0.8, floor: 0.2 }); } },
    stir(by) { mode = 'stir'; mt = 0; const g = by && crew.a(by); look = [g ? cl(g.root.position.x / 5, -1, 1) : 0, -0.2]; crew.each((a) => { a.face('shock'); }); shudder = 0.4; },
    glare() { mode = 'glare'; mt = 0; w.bump(0.3); shudder = 1; const v = head.getWorldPosition(V(0, 0, 0)); for (const s of [-1, 1]) puff(v.x + s * 0.3, v.y - 0.2, v.z + 1.2, { n: 9, col: '#ffffff', v: 1.6, up: 0.6, r: 0.12, g: 0, l: 0.7, puff: true }); for (const s of st.values()) if (!s.fly) { pose(s, 'balance', 'shock'); const a = crew.a(s.p); if (a) a.lookAt(null); } },
    caught(p, lost) { const s = st.get(p), h = crew.head(p, 0.5); s.fly = { t: 0, dx: s.up && Math.abs(h.x) < 1.7 ? (h.x < 0 ? -1.9 : 1.9) - h.x : (h.x < 0 ? 1 : -1) * 0.25, wet: false }; pose(s, 'panic', 'shock'); w.bump(0.25); shudder = 1; look = [cl(h.x / 4, -1, 1), s.up ? 0.6 : -0.6]; word(ctx, h, lost > 4 ? 'Busted! −' + Math.round(lost / 5) : 'Busted!', { col: '#ff8d7a', size: 72, ms: 1300 }); puff(h.x, h.y, h.z, { n: 16, col: '#ffffff', v: 3.4, up: 3, r: 0.1 }); },
    back(p) { const s = st.get(p), a = crew.a(p); s.fly = null; if (a) { a.root.rotation.y = 0; pose(s, 'idle', 'sad'); } },
    doze() { mode = 'doze'; mt = 0; wake = 0; for (const s of st.values()) if (!s.fly) pose(s, 'idle', 'happy'); },
    end(win) { mode = 'doze'; wake = 0; steam.rate = 0; crew.each((a, p) => { a.hold(null, 'R'); a.play(win.includes(p) ? 'dance' : 'idle').face('happy'); }); if (win[0]) K.hearts(w, crew.head(win[0], 0.8), { n: 8 }); },
    done() { steam.stop(); crew.done(); },
  };
  function clearIdle(s) { const id = (s.id = (s.id || 0) + 1); ctx.wait(420).then(() => { if (s.id === id && !s.fly && s.pose === 'scrub') pose(s, mode === 'glare' ? 'balance' : 'idle'); }, () => {}); }
}
