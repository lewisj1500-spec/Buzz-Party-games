// A vast sulky flytrap over the kitchen clearing. Its tongue is the counter; the players balance their orders on their heads.
import { T, V, COL, CREAM, mix, cl, ease, paint, merge, solid, group, ball, cone, cyl, box, caps, ring, eye, Bits, sparks, spring, Crew, word, signParts, plaqueParts, K } from './_b.js';

const LEAF = '#4fae32', DARK = '#2c7d2b', LIP = '#a8e04a', PINK = '#ff4d79', DEEP = '#a81c4f', BONE = '#fff3cf';
function plant(world) {
  const root = group(null, 0, 0, -2.95), body = group(root), head = group(root, 0, 2.62, 0), roll = group(head);
  // tub, stem and leaves
  solid(body, [[cyl(1.25, 0.95, 1.05, 40), '#c8622e', { p: [0, 0.52, 0] }], [ring(1.27, 0.13, 44), '#e58241', { p: [0, 1.02, 0], r: [1.57, 0, 0] }], [ring(1.1, 0.09, 28), CREAM, { p: [0, 0.6, 0], r: [1.57, 0, 0] }], [cyl(1.18, 1.18, 0.1, 22), '#3b2417', { p: [0, 1.02, 0] }], [cyl(0.3, 0.42, 1.1, 22), DARK, { p: [0, 1.35, -0.25] }], [ball(1, 26, 16), '#fffaf0', { p: [0, 1.62, 0.42], s: [0.62, 0.5, 0.1], r: [-0.2, 0, 0] }], [ring(0.42, 0.09, 30, 6.283, 10), '#ff6f91', { p: [0, 1.95, -0.05], r: [1.5, 0, 0] }], ...[-0.3, 0, 0.3].map((x) => [ball(0.07, 12, 8), '#ff6f91', { p: [x, 1.5 - Math.abs(x) * 0.3, 0.52], s: [1, 1, 0.3] }]),
    ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => [ball(1, 14, 8), i % 2 ? LEAF : DARK, { p: [s * (1.35 + i * 0.35), 1.15 + i * 0.32, 0.25 - i * 0.35], r: [0.3, 0, s * (0.35 - i * 0.28)], s: [1.15, 0.09, 0.42] }]))]);
  // two leaf hands with cutlery
  const arms = [-1, 1].map((s) => { const a = group(root, s * 0.55, 2, 0.1); solid(a, [[caps(0.1, 1.2), DARK, { p: [s * 0.55, 0.12, 0], r: [0, 0, -s * 1.25] }], [ball(0.3, 12, 8), LEAF, { p: [s * 1.2, 0.35, 0.05], s: [1, 0.75, 0.6] }], ...[-0.18, 0, 0.18].map((o) => [caps(0.085, 0.16), LEAF, { p: [s * 1.24 + o, 0.55, 0.14], r: [0.2, 0, -o] }]), [cyl(0.055, 0.075, 1.15, 8), '#e9b34f', { p: [s * 1.24, 0.75, 0.12] }], ...(s < 0 ? [-0.17, 0, 0.17].map((o) => [caps(0.045, 0.42), '#dfe9f2', { p: [-1.24 + o, 1.62, 0.12] }]).concat([[caps(0.055, 0.34), '#dfe9f2', { p: [-1.24, 1.37, 0.12], r: [0, 0, 1.57] }]]) : [[ball(0.26, 14, 10), '#dfe9f2', { p: [1.24, 1.5, 0.12], s: [1, 1.35, 0.3] }]])]); return a; });
  // jaws: two cushions, hinged at the back
  const jaw = (up) => {
    const pv = group(roll, 0, 0, -0.75), k = up ? 1 : -1, half = new T.SphereGeometry(1, 48, 20, 0, 6.2832, 0, Math.PI / 2), parts = [[half, up ? LEAF : DARK, { p: [0, 0, 0.95], s: [1.75, up ? 1.05 : 0.72, 1.3], r: up ? [0, 0, 0] : [Math.PI, 0, 0] }], [cyl(1.72, 1.72, 0.05, 30), PINK, { p: [0, 0.02 * k, 0.95], s: [1, 1, 1.28 / 1.72] }], [cyl(1.15, 1.15, 0.05, 24), DEEP, { p: [0, -0.012 * k, 0.9], s: [1, 1, 0.68] }], [ring(1, 0.085, 60, 6.283, 12), LIP, { p: [0, 0, 0.95], r: [1.57, 0, 0], s: [1.75, 1.3, 1.3] }]];
    for (let i = 0; i < 13; i++) { const a = mix(0.06, 0.94, i / 12) * Math.PI + (up ? 0 : 0.16); parts.push([cone(0.1, i % 2 ? 0.42 : 0.58, 12), BONE, { p: [Math.cos(a) * 1.68, -0.2 * k, 0.95 + Math.sin(a) * 1.25], r: [up ? Math.PI - 0.12 : 0.12, 0, 0] }]); }
    for (let i = 0; i < 9; i++) { const a = mix(0.1, 0.9, i / 8) * Math.PI; parts.push([caps(0.028, 1.0, 8), up ? '#7fd13b' : '#3f9a35', { p: [Math.cos(a) * 1.05, k * (up ? 0.62 : 0.42), 0.95 + Math.sin(a) * 0.8], r: [(up ? -1 : 1) * 0.95 * Math.sin(a), 0, (up ? 1 : -1) * Math.cos(a) * 0.95] }]); } if (up) for (let i = 0; i < 7; i++) parts.push([ball(0.15, 18, 12), i % 2 ? '#7fd13b' : '#ffcf3a', { p: [Math.cos(i * 2.4) * 1.05, 0.72 + 0.2 * Math.sin(i * 3.1 + 1), 0.95 + Math.sin(i * 2.4) * 0.72], s: [1, 0.5, 1] }]);
    solid(pv, parts, { rough: 0.42 }); return pv;
  };
  const top = jaw(true), low = jaw(false);
  const eyes = [-1, 1].map((s) => { solid(top, [[caps(0.14, 0.3), DARK, { p: [s * 0.62, 0.88, 1.2], r: [0.2, 0, -s * 0.25] }]]); return eye(top, 0.42, LEAF, s * 0.68, 1.2, 1.36); });
  const brows = [-1, 1].map((s) => { const b = group(top, s * 0.68, 1.68, 1.6); solid(b, [[caps(0.085, 0.5), DARK, { r: [0, 0, 1.57] }]]); return b; });
  // tongue
  const tongue = group(low, 0, 0.05, 1); solid(tongue, [[ball(1, 20, 12), PINK, { p: [0, 0, 0.72], s: [0.72, 0.12, 1.1] }], [box(0.05, 0.02, 1.5), DEEP, { p: [0, 0.115, 0.7] }]], { rough: 0.3 });
  head.scale.setScalar(1.12); world.add(root); return { root, body, head, roll, arms, top, low, eyes, brows, tongue };
}

export function scene(ctx, ps) {
  const w = ctx.world, crew = new Crew(ctx, ps); if (w.set && w.set.dress) w.set.dress('glasshouse');
  const PLAY = { pos: [0, 2.2, 9.6], look: [0, 1.98, 0], fov: 30.5 }; crew.play(PLAY); w.shot({ pos: [1.9, 1.5, 4.6], look: [0, 2.9, -2.6], fov: 34 }, 0); const P = plant(w), puff = sparks(w, w.low ? 110 : 240), S = 1, HY = 2.2; const lamp = new T.HemisphereLight(0xf4ffd8, 0x6a8a5a, 0); let dark = 0; w.add(lamp);
  const kinds = { board: [merge([[cyl(0.42, 0.42, 0.07, 20), '#e0a457'], [cyl(0.36, 0.36, 0.03, 20), '#f7cf8d', { p: [0, 0.04, 0] }]])], bun: [merge([[new T.SphereGeometry(1, 18, 8, 0, 6.2832, 0, Math.PI / 2), '#d98a3d', { s: [0.38, 0.2, 0.34] }], ...[0, 1, 2, 3, 4].map((i) => [ball(0.025, 6, 5), CREAM, { p: [Math.cos(i * 1.9) * 0.2, 0.16, Math.sin(i * 1.9) * 0.16] }])])] };
  COL.forEach((c, i) => { kinds['f' + i] = [merge([[cyl(0.37, 0.37, 0.18, 22), c], [ring(0.355, 0.05, 18, undefined, 5), c, { r: [1.57, 0, 0] }], ...plaqueParts(i, 0.27, { p: [0, 0.01, 0.35] })]), paint(0.35), false]; kinds['big' + i] = [merge(signParts(i, 1.75)), K.mat(0xffffff, { vc: true, glossy: true, glow: 0.4 })]; });
  const bits = new Bits(w, kinds, 90), st = new Map(), lunch = new Map(), on = (f) => crew.each((a, p) => { if (!lunch.has(p)) f(a, p); });
  let jawT = 0.12, jaw = 0.12, tT = 0, tk = 0, rollT = 0, chew = 0, sulk = 0, lick = 0, t = 0, look = [0, -0.2], hit = 0, squash = 0, goalMood = 'sulk';
  crew.each((a, p) => { a.put(V(crew.x(p), 0, 0), 0).play('balance'); a.lookAt(V(0, 3, -2)); });
  const reset = () => { for (const s of st.values()) { s.items.forEach((i) => bits.drop(i)); bits.drop(s.board); } st.clear(); ps.forEach((p) => { if (crew.a(p) && !lunch.has(p)) st.set(p, { p, items: [], board: bits.add('board', 0, 0, 0, S), sway: 0, vsway: 0, bun: null, free: false }); }); };
  reset();
  w.tick((dt) => {
    t += dt; lamp.intensity = ease(lamp.intensity, dark, 1.6, dt); tk = ease(tk, tT, 11, dt); squash *= Math.exp(-7 * dt); hit *= Math.exp(-5 * dt); let j = jawT; if (chew > 0) { chew -= dt; j = 0.05 + 0.24 * Math.abs(Math.sin(t * 13)); } jaw = ease(jaw, j, 16, dt);
    P.top.rotation.x = -jaw * 0.85; P.low.rotation.x = jaw * 0.62; P.tongue.scale.set(mix(0.55, 1, tk), 1, mix(0.35, 1, tk)); P.tongue.rotation.x = mix(0.1, -0.02, tk) - lick * 0.9 - squash * 0.1; lick = ease(lick, 0, 6, dt);
    P.roll.rotation.z = ease(P.roll.rotation.z, rollT, 7, dt); P.roll.position.y = Math.sin(P.roll.rotation.z / 2) * 0.95; P.head.rotation.set(0.1 + 0.05 * Math.sin(t * 1.3) + hit * 0.3, 0.1 * Math.sin(t * 0.8), 0.04 * Math.sin(t * 1.1)); P.head.position.y = HY + 0.07 * Math.sin(t * 1.9) - squash * 0.18; P.head.scale.set(1.04 + squash * 0.06, 1.04 - squash * 0.08, 1.04);
    P.arms.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (0.1 * Math.sin(t * 2.1 + i) + (tk > 0.5 || chew > 0 ? 0.12 * Math.abs(Math.sin(t * 7)) : 0)); });
    const blink = (t % 3.7) < 0.12 ? 0 : 1; P.eyes.forEach((e) => e.open(blink * (goalMood === 'sulk' ? 0.62 : 1)).look(look[0] + 0.25 * Math.sin(t * 0.9), look[1])); P.brows.forEach((b, i) => { b.rotation.z = ease(b.rotation.z, (i ? 1 : -1) * (goalMood === 'sulk' ? 0.42 : goalMood === 'glad' ? -0.3 : 0.1), 8, dt); b.position.y = 1.68 + (goalMood === 'glad' ? 0.16 : 0); });
    // the ones who are out: a sandwich with a head in it
    for (const [p, l] of lunch) {
      const a = crew.a(p); l.list.forEach((it) => (it.hide = !a)); if (!a) continue; a.root.position.x = ease(a.root.position.x, crew.x(p), 6, dt); l.boo = Math.max(0, l.boo - dt * 2.2); l.in = Math.min(1, l.in + dt * 3.2); const h = crew.head(p, 0), x = h.x, z = a.root.position.z, q = 1 + 0.35 * l.boo * Math.sin(t * 30);
      l.list.forEach((it, i) => { const up = i === l.list.length - 1, y = up ? h.y + 0.6 : 0.1 + i * 0.235 * q, k = cl(l.in * 2.2 - i * 0.22, 0, 1); it.x = x + (up ? 0 : 0.04 * Math.sin(t * 2.1 + i * 1.7)); it.y = y + (1 - k) * (1 - k) * 5; it.z = z + (up ? 0 : 0.05); it.rz = (i ? 0 : Math.PI) + 0.05 * Math.sin(t * 2.6 + i) + l.boo * 0.2 * Math.sin(t * 24 + i); });
    }
    // stacks ride on heads and wobble
    for (const s of st.values()) {
      if (s.free) continue; const a = crew.a(s.p); if (!a) { s.items.forEach((i) => (i.hide = true)); s.board.hide = true; continue; } a.root.position.x = ease(a.root.position.x, crew.x(s.p), 6, dt);
      const h = crew.head(s.p, 0.62), n = s.items.length; spring(s, 'sway', 0, 90, 5, dt); const sw = s.sway + 0.025 * n * Math.sin(t * 2.3 + s.p.look) * 0.5; s.x = h.x; s.y = h.y; s.z = h.z;
      s.board.x = h.x; s.board.y = h.y; s.board.z = h.z; s.board.rz = sw * 0.3; s.items.forEach((it, i) => { if (it.f) return; const k = (i + 1) * 0.205 * S; it.x = h.x - sw * k * 1.4; it.y = h.y + k - 0.04 * S; it.z = h.z; it.rz = sw * (0.4 + i * 0.12); });
    }
  });
  const slot = (s, i) => [s.x || 0, (s.y || 1.9) + (i + 1) * 0.205 * S - 0.04 * S, s.z || 0], mouth = () => V(0, HY, -2.2);
  return {
    intro() { goalMood = 'sulk'; crew.wide(500); jawT = 0.8; ctx.wait(500).then(() => { jawT = 0.1; }, () => {}); },
    stage(k) { dark = k === 3 ? 1.7 : 0; if (w.set && w.set.hour && k > 1) w.set.hour(k - 1, 2500); goalMood = 'odd'; hit = 0.8; },
    fresh() { reset(); goalMood = 'sulk'; look = [0, -0.2]; on((a) => { a.play('balance').face('idle').lookAt(V(0, 3, -2)); }); },
    tongue(on) { tT = on ? 1 : 0; jawT = on ? 0.62 : 0.1; if (on) look = [0, -0.8]; },
    show(c, i, ms = 640) {
      const it = bits.add('big' + c, 0, 6.4, -1.15, 1); it.rz = (i % 2 ? -1 : 1) * 0.25; puff(0, 5.6, -1.2, { n: 5, col: ['#7ac74a', '#3f8f2e'], v: 1.5, up: 0.5, r: 0.09 });
      bits.fly(it, 0, 3.25, -1.15, Math.min(150, ms * 0.25), { ease: 'in', then: () => { it.pop = 1; it.rz = (i % 2 ? -1 : 1) * 0.06; squash = 1; puff(0, 2.9, -1, { n: 9, col: [COL[c], CREAM], v: 2.4, up: 2.4, r: 0.08 }); bits.fly(it, 0, 3.25, -1.15, ms * 0.48, { then: () => { lick = 1; bits.fly(it, 0, 3.1, -2.6, 170, { arc: 0.5, gone: true, spinX: -0.3 }); } }); } });
    },
    stack(p, n, c) { const s = st.get(p); if (!s) return; const q = slot(s, n - 1), it = bits.add('f' + c, q[0], q[1] + 0.75, q[2], S); s.items.push(it); bits.fly(it, q[0], q[1], q[2], 90, { ease: 'in', then: () => { it.pop = 1; } }); s.vsway += (n % 2 ? 1 : -1) * 2.6; crew.tip(p, 0.1, (n % 2 ? 1 : -1) * 0.07, 0.12); },
    ready(p) { const s = st.get(p), a = crew.a(p); if (!s || !a) return; const q = slot(s, s.items.length), it = bits.add('bun', q[0], q[1] + 1, q[2], S); s.items.push(it); bits.fly(it, q[0], q[1], q[2], 140, { ease: 'in', then: () => { it.pop = 1; puff(q[0], q[1], q[2] + 0.2, { n: 6, col: '#ffe9b0', v: 1.4, r: 0.05 }); } }); a.face('smug'); a.react('tada'); },
    /** what is right stays up; from the first wrong slice on, everything slides off */
    check(res) {
      goalMood = 'odd'; look = [0, -1]; jawT = 0.25; res.forEach(({ p, list, n, full }) => { const s = st.get(p), a = crew.a(p); if (!s) return; if (list.length > n) ctx.wait(160).then(() => { s.vsway += 5; s.items.splice(n).forEach((it, i) => { it.f = null; bits.toss(it, (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random()), 2 + i * 0.4, 1.2 + Math.random(), { floor: 0.12, life: 1.6 }); }); }, () => {}); if (a) ctx.wait(300).then(() => { a.lookAt(null); if (full) a.play('cheer').face('happy'); else a.play('sad'); }, () => {}); });
    },
    eat() { jawT = 1; tT = 0.6; look = [0, -0.9]; goalMood = 'glad'; let k = 0; const m = mouth(); for (const s of st.values()) { if (!s.items.length) continue; s.free = true; const a = crew.a(s.p); if (a) a.react('throw'); [...s.items].forEach((it, i) => bits.fly(it, m.x + (Math.random() - 0.5) * 1.4, m.y + Math.random() * 0.3, m.z, 560 + i * 25, { late: k * 18, arc: 1.5, spin: 1, gone: true })); s.items = []; k++; bits.drop(s.board); } ctx.wait(880).then(() => { jawT = 0.05; chew = 0.85; w.bump(0.12); puff(0, 3, -1.3, { n: 30, col: COL.concat(CREAM), v: 3.4, up: 3, r: 0.07, wide: 2 }); }, () => {}); },
    spit(p) {
      const h = crew.head(p, 0.15), a = crew.a(p); goalMood = 'sulk'; jawT = 0.9; hit = -1; crew.close(p, 1250, { d: 4.6, y: 1.15, in: 340 }); look = [cl(h.x / 4, -1, 1), -0.9]; const m = mouth(); for (let i = 0; i < 7; i++) { const it = bits.add('f' + (i % 4), m.x, m.y, m.z, S * 0.8); bits.fly(it, h.x + (Math.random() - 0.5) * 0.5, h.y + Math.random() * 0.4, h.z + 0.3, 360 + i * 25, { arc: 0.4, spin: 2, spinX: 1, then: (q) => bits.toss(q, (Math.random() - 0.5) * 4, 3 + Math.random() * 2, 1.5, { life: 1.3 }) }); }
      ctx.wait(390).then(() => { w.bump(0.2); jawT = 0.1; puff(h.x, h.y, h.z + 0.4, { n: 34, col: ['#c4e83e', '#7fc12b', '#f1ff9a'], v: 3.2, up: 3, r: 0.12, l: 1 }); if (a) { a.play('dizzy').face('dizzy'); crew.tip(p, -0.5, 0.2, 0.3); } word(ctx, V(h.x, h.y + 0.75, h.z), 'PTOO!', { col: '#d6ff4a', size: 92, ms: 800 }); on((b, q) => { if (q !== p) { b.play('laugh').face('happy'); if (Math.abs(b.root.position.x - h.x) < 2.2) crew.tip(q, 0, b.root.position.x > h.x ? -0.35 : 0.35, 0.25); } b.lookAt(q === p ? null : h); }); }, () => {});
    },
    /** out: the flytrap makes lunch of them. Buns, fruit, head in the middle */
    serve(p, star) {
      const a = crew.a(p), s = st.get(p); if (!a) return; if (s) { s.items.forEach((i) => bits.drop(i)); bits.drop(s.board); st.delete(p); } a.lookAt(null).play('panic').face('shock'); const x = crew.x(p), list = ['bun', 'f' + (p.look % 4), 'f' + ((p.look + 1) % 4), 'f' + ((p.look + 2) % 4), 'bun'].map((k) => bits.add(k, x, 7, 0, 1.75)); lunch.set(p, { list, boo: 0, in: 0 }); goalMood = 'glad'; jawT = 0.4; lick = 1;
      if (star) crew.close(p, 1350, { d: 4.6, y: 1.1, in: 260 }); ctx.wait(420).then(() => { w.bump(0.25); puff(x, 1.2, 0.5, { n: 26, col: ['#ffe9b0', '#d98a3d', CREAM], v: 2.6, up: 2.6, r: 0.08 }); a.play('dizzy').face('dizzy'); if (star) on((b, q) => { if (q !== p) b.play('laugh').face('happy').lookAt(crew.head(p, 0)); }); }, () => {}); ctx.wait(1500).then(() => { a.play('shiver').face('sad'); jawT = 0.12; }, () => {});
    },
    heckle(p) { const l = lunch.get(p), a = crew.a(p); if (!l || !a) return; l.boo = 1; a.face('smug'); puff(a.root.position.x, 1.5, 0.5, { n: 9, col: ['#ffe9b0', '#d98a3d'], v: 1.8, up: 2.2, r: 0.05 }); },
    win(p) { const a = crew.a(p); if (!a) return; lunch.forEach((l) => (l.boo = 0.5)); a.lookAt(null).play('dance').face('happy'); crew.close(p, 0, { d: 6.4, y: 1.55, in: 400 }); puff(a.root.position.x, 2.4, 0.3, { n: 40, col: COL.concat(CREAM), v: 3, up: 3.4, r: 0.08, l: 1.3, g: 4 }); },
    love() { goalMood = 'glad'; hit = -0.6; puff(0, 4.6, -1.6, { n: 26, col: [PINK, '#ffd1dd'], v: 3, up: 3.4, r: 0.12, l: 1.2, g: 3 }); on((a) => a.play('dance').face('happy')); },
    end() { reset(); for (const s of st.values()) bits.drop(s.board); st.clear(); tT = 0; jawT = 0.3; goalMood = 'glad'; crew.wide(500); on((a) => a.lookAt(null)); },
    done() { for (const a of w.actors.values()) a.hold(null, 'head'); crew.done(); },
  };
}
