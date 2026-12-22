// Nine-Second Nap: leaf cradles under a moonlit branch, giant eyes in the dark, and an owl clock that cannot count.
import { T, v3, sculpt, group, droplets, spots, dim } from './_a.js';

function owl() {
  const B = '#8a5a9e', D = '#5d3a78', L = '#e9cdf2', b = sculpt();
  b.ball(1.02, B, [0, 1.05, 0], [1, 1.08, 0.82], [0, 0, 0], 18).ball(0.8, B, [0, 2.0, 0.02], [1.18, 0.82, 0.86], [0, 0, 0], 18);
  for (const s of [1, -1]) { b.cone(0.26, 0.75, D, [s * 0.68, 2.62, 0], [0, 0, -s * 0.5]); b.ball(0.5, L, [s * 0.4, 2.02, 0.48], [1, 1, 0.45]); b.ball(0.5, D, [s * 0.98, 1.05, 0.05], [0.42, 1.35, 0.9], [0, 0, s * 0.16]); for (let i = 0; i < 3; i++) b.pill(0.075, 0.16, '#ff9d2e', [s * 0.38 + (i - 1) * 0.15, 0.03, 0.62], [Math.PI / 2, 0, 0]); }
  for (let i = 0; i < 5; i++) b.ball(0.13, L, [(i - 2) * 0.3, 0.3, 0.64], [1, 0.6, 0.4]);
  b.cone(0.15, 0.36, '#ff9d2e', [0, 1.84, 0.78], [Math.PI * 0.86, 0, 0]);
  // nightcap
  b.half(0.52, '#3ab5e8', [0.1, 2.52, 0], [1, 0.75, 1]).cone(0.42, 0.7, '#3ab5e8', [0.36, 2.92, 0], [0, 0, -0.65]).ball(0.14, '#fffaf0', [0.66, 3.2, 0]).ring(0.5, 0.09, '#fffaf0', [0.1, 2.53, 0], [Math.PI / 2, 0, 0]);
  // the clock in the belly
  b.cyl(0.66, 0.66, 0.12, '#ffc931', [0, 1.02, 0.8], [Math.PI / 2, 0, 0], 22).cyl(0.56, 0.56, 0.14, '#fffaf0', [0, 1.02, 0.81], [Math.PI / 2, 0, 0], 22);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + (i * 7 % 5) * 0.05; b.ball(i % 3 ? 0.03 : 0.055, '#26314f', [Math.sin(a) * 0.46, 1.02 + Math.cos(a) * 0.46, 0.885], [1, 1, 0.4], [0, 0, 0], 8); }
  const hand = (l, w, c) => { const h = sculpt().pill(w, l, c, [0, l / 2, 0], [0, 0, 0], [1, 1, 0.5]).mesh({ rough: 0.4 }); h.position.set(0, 1.02, 0.92); return h; };
  const eye = (s) => { const e = group(sculpt().ball(0.36, '#fff9d8', [0, 0, 0], [1, 1, 0.5]).mesh({ rough: 0.2, glow: 0.35 })), pu = sculpt().ball(0.17, '#1b2036', [0, 0, 0], [1, 1, 0.45]).ball(0.05, '#ffffff', [0.05, 0.07, 0.07]).mesh({ rough: 0.2 }), lid = sculpt().half(0.385, B, [0, 0, 0], [1, 1, 0.58]).mesh(); pu.position.z = 0.14; e.add(pu); e.add(lid); e.pu = pu; e.lid = lid; e.position.set(s * 0.4, 2.04, 0.66); return e; };
  const big = hand(0.36, 0.035, '#26314f'), small = hand(0.24, 0.045, '#e8344e'), eyes = [eye(1), eye(-1)];
  return { root: group(b.mesh({ rough: 0.75 }), big, small, eyes[0], eyes[1]), big, small, eyes };
}
function cradle(col, i) {
  const s = sculpt(), g = i % 2 ? '#3f9a45' : '#58ad3e', l = '#a8dc6a';
  // a folded banana-leaf hammock: a deep pointed pouch, leaf tips curling over the rim, two vines meeting at a knot
  s.add(new T.LatheGeometry([[0.01, -0.36], [0.16, -0.32], [0.38, -0.16], [0.49, 0.12], [0.5, 0.42], [0.45, 0.72], [0.41, 0.8]].map((p) => new T.Vector2(p[0], p[1])), 18), g, [0, 0, 0.03], [1, 1, 1]);
  for (let k = 0; k < 9; k++) { const a = k * 0.698 + 0.35; s.cone(0.17, 0.42, k % 2 ? l : g, [Math.sin(a) * 0.5, 0.72, Math.cos(a) * 0.46], [Math.cos(a) * 2.5, 0, -Math.sin(a) * 2.5], [1, 1, 0.3], 5); }
  for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.42; s.tube([[Math.sin(a) * 0.48, 0.6, Math.cos(a) * 0.48 + 0.03], [Math.sin(a) * 0.51, 0.25, Math.cos(a) * 0.51 + 0.03], [Math.sin(a) * 0.4, -0.15, Math.cos(a) * 0.4 + 0.03]], 0.018, l, 4, 4); }
  s.box(0.26, 0.24, 0.05, col, [0.02, 0.24, 0.535], [0, 0, 0.1]).ball(0.07, '#e8c27a', [0, -0.36, 0]);
  const v = sculpt(); for (const d of [1, -1]) v.tube([[d * 0.42, 0.74, 0], [d * 0.36, 1.35, 0], [d * 0.12, 1.95, 0], [0, 2.4, 0]], 0.026, '#c79a5a', 8, 5); v.ball(0.09, '#c79a5a', [0, 2.38, 0]);
  return { cup: s.mesh({ rough: 0.55, double: true }), vines: v.mesh({ shadow: false }) };
}
export function scene(ctx, players) {
  const W = ctx.world, n = players.length; W.shot({ pos: [0, 2.6, 12.4], look: [0, 2.3, 0], fov: 30 }, 0);
  const set = W.set, env = W.scene.environment, own = !!(set && set.dress); if (own) { set.dress('night'); set.root.traverse((o) => { if (o.isLight) o.intensity *= 0.55; }); W.scene.environment = null; }
  const undo = own ? () => { W.scene.environment = env; } : dim(W, 0.34, '#5a7dff'), night = [], fx = droplets(W, 160), moonlight = new T.PointLight(0xbcd0ff, 26, 30, 1.2); moonlight.position.set(-3.5, 5.5, 6); W.add(moonlight); const lamp = new T.DirectionalLight(0xffe2a8, 0); lamp.position.set(2, 6, 8); W.add(lamp);
  // an enormous moon
  const mg = sculpt().ball(3.7, '#fff3c4', [0, 0, 0], [1, 1, 0.05], [0, 0, 0], 26); for (const [x, y, r] of [[-1.6, 1.2, 0.6], [1.5, -0.9, 0.8], [-0.7, -1.9, 0.45], [2.2, 1.4, 0.35], [0.4, 2.4, 0.4]]) mg.ball(r, '#f3dfa0', [x, y, 0.16], [1, 1, 0.1]); const moon = new T.Mesh(mg.geo(), new T.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false })); moon.position.set(2.6, 4.5, -9); moon.scale.setScalar(0.78); W.add(moon); night.push(moon, moonlight);
  // the branch
  const br = sculpt().tube([[-9.5, 3.3, -0.3], [-5, 2.95, -0.1], [0, 2.84, -0.1], [5, 2.98, -0.1], [9.5, 3.4, -0.3]], 0.24, '#7a5238', 40, 10); for (let i = 0; i < 26; i++) { const x = -8.5 + i * 0.68; if (Math.abs(x) > 1.5) br.ball(0.3, i % 2 ? '#3f8a3c' : '#5aa845', [x, 3.16 + Math.random() * 0.1, (Math.random() - 0.5) * 0.3], [1.5, 0.35, 0.8], [0, Math.random() * 3, 0.2], 8); } W.add(br.mesh({ rough: 0.9 }));
  const O = owl(); O.root.position.set(0, 2.97, 0.05); W.add(O.root);
  const at = spots(W, n, 858, 0.35), pitch = n > 1 ? Math.abs(at[1].x - at[0].x) : 1.6, k = Math.min(1.12, pitch * 1.03), beds = new Map(), st = { lights: 0, t: 0, spin: 0, hoot: 0, reveal: false };
  players.forEach((p, i) => { const c = cradle(p.color, i), g = group(c.cup, c.vines); g.position.set(at[i].x, 2.9, 0.35); c.cup.scale.setScalar(k); c.vines.scale.set(k, 1, k); W.add(g); beds.set(p, { g, c, x: at[i].x, asleep: false, peek: 0, nextPeek: 99, drop: 0, v: 0, tip: 0, up: 0, state: 'wait', ph: i * 1.7 }); const a = W.actor(p); if (a) { a.quiet = true; a.root.scale.setScalar(k * 0.92); a.play('idle').face('happy'); } });
  const pair = () => { const s = sculpt(); for (const x of [0.137, -0.137]) s.ball(0.135, '#fffbd0', [x, 0, 0], [1, 1.05, 0.35], [0, 0, 0], 12).ball(0.06, '#1b2036', [x, 0, 0.04], [1, 1.2, 0.3], [0, 0, 0], 8); const m = new T.Mesh(s.geo(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); m.visible = false; W.add(m); return m; };
  const eyes = players.map(pair);
  // unknown things blink in the undergrowth as well
  const others = Array.from({ length: 7 }, (_, i) => { const m = pair(); m.position.set(-6.2 + i * 2.05 + Math.random() * 0.6, 0.5 + Math.random() * 1.9, -3.6 - Math.random() * 2); m.scale.setScalar(0.55 + Math.random() * 0.6); return { m, t: Math.random() * 5 }; });
  const Q = v3(0, 0, 0), Z = v3(0, 0, 1), SC = v3(1, 1, 1);
  W.tick((dt, t) => {
    st.t += dt; st.hoot = Math.max(0, st.hoot - dt * 3); lamp.intensity += ((st.lights && !own ? 2.4 : 0) - lamp.intensity) * Math.min(1, dt * 5);
    st.spin += dt * (2.2 + 2 * Math.sin(st.t * 1.3)); O.big.rotation.z = -st.spin; O.small.rotation.z = Math.sin(st.t * 0.7) * 3; O.root.rotation.z = Math.sin(t * 1.1) * 0.04; O.root.scale.set(0.5, 0.5 + st.hoot * 0.07, 0.5);
    O.eyes.forEach((e, i) => { const wide = st.reveal ? 1 : 0.35 + 0.35 * Math.sin(st.t * 0.9 + i * 0.6) + st.hoot * 0.6; e.lid.rotation.x = -Math.min(1.5, Math.max(0, wide) * 1.3); e.pu.position.x = Math.sin(t * 0.8) * 0.1; e.scale.setScalar(1 + st.hoot * 0.1); });
    players.forEach((p, i) => {
      const b = beds.get(p), a = W.actor(p); if (!a) return; const dozing = b.asleep || b.state === 'pretend'; b.g.rotation.z = Math.sin(t * 1.25 + b.ph) * (dozing ? 0.075 : 0.03);
      if (b.state === 'fell') { b.v -= 11 * dt; b.drop = Math.max(-0.42, b.drop + b.v * dt); if (b.drop <= -0.42 && !b.hit) { b.hit = true; fx.burst(v3(b.x, 0, 0.8), ['#5aa845', '#8ed13c', '#d9c08a'], 16, { up: 3.4, floor: 0 }); W.bump(0.12); a.play('dizzy').face('dizzy'); } b.tip = Math.min(0.32, b.tip + dt * 1.3); b.c.vines.visible = false; }
      if (b.state === 'awake') b.up = Math.min(0.3, b.up + dt * 1.5);
      b.c.cup.position.y = -2.42 + b.drop; b.c.vines.position.y = -2.38; b.c.cup.rotation.z = b.tip;
      Q.set(0, -2.74 + 0.27 * k + b.drop + b.up, 0.03).applyAxisAngle(Z, b.g.rotation.z).add(b.g.position); a.root.position.copy(Q); a.root.rotation.z = b.g.rotation.z + b.tip + (dozing ? 0.1 * Math.sin(t * 0.8 + b.ph) : 0);
      // eyes in the dark: really waking up and randomly peeking look exactly the same
      if (dozing && (b.nextPeek -= dt) < 0) { b.peek = 0.55; b.nextPeek = 1.6 + Math.random() * 4.5; } if (b.peek > 0) b.peek -= dt;
      const e = eyes[i], open = dozing && b.peek > 0 && !st.reveal; e.visible = open; if (dozing && !st.reveal) a.face(open ? 'shock' : 'sleep');
      if (open) { const h = a.body.joints.head, hs = h.getWorldScale(SC).x; h.getWorldPosition(Q); h.getWorldQuaternion(e.quaternion); e.position.copy(Q).add(v3(0, 0.27 * hs, 0.32 * hs).applyQuaternion(e.quaternion)); e.scale.set(hs, hs * Math.max(0.05, Math.min(1, b.peek * 6, (0.55 - b.peek) * 10 + 0.05)), k); }
    });
    for (const o of others) { o.t += dt; const c = o.t % 5; o.m.visible = !st.reveal && c > 3.1; o.m.scale.y = o.m.scale.x * (c > 4 && c < 4.12 ? 0.1 : 1); }
  });
  return {
    sleep(p) { const b = beds.get(p), a = W.actor(p); b.asleep = true; b.state = 'sleep'; b.nextPeek = 1.4 + Math.random() * 3; if (a) a.play('sleep', { fade: 0.12 }).face('sleep'); },
    /** the release itself: one startled peek, then back to pretending */
    pretend(p) { const b = beds.get(p); b.asleep = false; b.state = 'pretend'; b.peek = 0.55; b.nextPeek = 2 + Math.random() * 4; },
    up(p) { const b = beds.get(p), a = W.actor(p); b.asleep = false; b.state = 'wait'; if (a) a.play('idle').face('idle'); },
    never(p) { const b = beds.get(p), a = W.actor(p); b.state = 'wait'; if (a) a.play('sad').face('sad'); },
    hoot() { st.hoot = 1; }, lights(v) { st.lights = v ? 1 : 0; st.reveal = !!v; if (v) { if (own) { set.dress('clearing'); W.scene.environment = env; } else undo(); night.forEach((o) => (o.visible = false)); } },
    /** kind: early | late | good */
    show(p, kind) { const b = beds.get(p), a = W.actor(p); b.asleep = false; b.state = kind === 'late' ? 'fell' : 'awake'; if (!a) return; if (kind === 'late') a.play('fall').face('shock'); else if (kind === 'early') a.play('panic').face('shock'); else { a.play('cheer').face('happy'); fx.burst(v3(b.x, 2.1, 0.8), ['#ffd23e', '#fff3c4', '#ff9fc4'], 18, { up: 3, floor: 0 }); } },
    done() { undo(); for (const p of players) { const a = W.actor(p); if (a) { a.quiet = false; a.root.rotation.z = 0; } } },
  };
}
