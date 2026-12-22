// Say Cheese: the tribe's annual portrait on a log stage, taken by a very slow tortoise, with real prints of whatever his camera caught.
import { T, v3, group, droplets } from './_a.js';
import * as K from '../props.js';
import { el } from '../../shared/util.js';

function camera() {
  const a = [K.box(1.0, 0.74, 0.46, { c: 0x6a3a1c, c2: 0xb06a34, round: 0.07 }), K.cyl(0.28, 0.33, 0.36, { c: 0x23263a, c2: 0x4a5070, rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.4], seg: 20 }), K.torus(0.31, 0.05, { c: 0xffc931, at: [0, 0, -0.57], seg: 22, seg2: 8 })];
  for (const y of [-0.35, 0.35]) a.push(K.box(1.06, 0.09, 0.52, { c: 0xe09a1e, c2: 0xffd75a, at: [0, y, 0], round: 0.03 })); for (const x of [-0.46, 0.46]) for (const y of [-0.28, 0.28]) a.push(K.ball(0.045, { c: 0xffe27a, at: [x, y, 0.24], seg: 8 }));
  for (let i = 0; i < 5; i++) a.push(K.box(0.84 - i * 0.05, 0.62 - i * 0.04, 0.06, { c: i % 2 ? 0xd43b4e : 0x8a1c30, at: [0, 0, 0.27 + i * 0.05], round: 0.02 })); a.push(K.box(0.5, 0.36, 0.05, { c: 0x23263a, at: [0, 0, 0.53] }));
  const body = K.mesh(a, { glossy: true }), legs = K.mesh([[-0.42, 0.25], [0.42, 0.25], [0, -0.45]].map(([x, z]) => K.tube([[x * 0.4, -0.35, z * 0.4], [x * 1.1, -1.8, z * 1.1]], [0.05, 0.035], { c: 0x8a5a2c, c2: 0xe8b25a, rows: 3, seg: 7 }))), bowl = K.mesh([K.cyl(0.04, 0.05, 0.62, { c: 0xc7cede, at: [0, -0.32, 0] }), K.lathe([[0.05, 0], [0.28, 0.08], [0.42, 0.26], [0.4, 0.27], [0.25, 0.12], [0, 0.06]], { c: 0xb8c0d4, c2: 0xffffff, seg: 24 }), K.star(0.1, 0.04, { c: 0xffc931, at: [0, -0.02, 0.2] })], { glossy: true, double: true });
  const bulb = new T.Mesh(new T.SphereGeometry(0.17, 16, 12), new T.MeshBasicMaterial({ color: 0xfff3c0 })); bulb.position.y = 0.24; bowl.position.set(-0.46, 0.92, 0); bowl.add(bulb); return { root: group(body, legs, bowl), bulb };
}
export function scene(ctx, players, host) {
  const W = ctx.world, n = players.length, low = W.low, Y = 0.5, SC = 1.2, HOME = { pos: [0, 1.95, 9.0], look: [0, 1.6, 0], fov: 30 }, set = W.set; W.shot(HOME, 0); if (W.on && set && set.dress) set.dress('clearing'); const fx = droplets(W, low ? 80 : 180), hour = (h, ms) => { if (set && set.hour) set.hour(h, ms); };
  const X = players.map((p, i) => W.point(W.slotX(i, n), 780, 0).x), at = X.map((x) => v3(x, Y, 0));
  // the stage: split logs, a ruffled curtain in a carved picture frame, lamps in jars, flowers along the front
  const a = []; for (let i = 0; i < 4; i++) a.push(K.cyl(0.27, 0.27, 7.9, { c: i % 2 ? 0x7a4a28 : 0x8f5a30, c2: i % 2 ? 0xc08448 : 0xd49a58, at: [0, 0, 0], seg: 16 })), K.geo(a[a.length - 1], { rot: [0, 0, Math.PI / 2], at: [0, Y - 0.27, 0.8 - i * 0.52] }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) a.push(K.cyl(0.2, 0.2, 0.03, { c: 0xf0cc90, rot: [0, 0, Math.PI / 2], at: [s * 3.965, Y - 0.27, 0.8 - i * 0.52], seg: 14 }), K.cyl(0.11, 0.11, 0.04, { c: 0xc98a48, rot: [0, 0, Math.PI / 2], at: [s * 3.97, Y - 0.27, 0.8 - i * 0.52], seg: 12 }));
  for (let i = 0; i < 9; i++) { const x = -3.7 + i * 0.925; a.push(K.parts.bush(0.42, { seed: i + 2, n: 9, rows: 3 }).map((g) => K.geo(g, { at: [x, 0.02, 1.25] })), K.parts.flower(0.13, { c: [0xff6fa5, 0xffd23e, 0xffffff][i % 3], at: [x + 0.15, 0.36, 1.4], rot: [0.9, 0, 0] })); }
  W.add(K.mesh(a, { matte: true, double: true }));
  const fr = [], RX = 3.75, TY = 3.35, post = (pts, r) => fr.push(K.tube(pts, r, { c: 0xb06a1e, c2: 0xffd56a, rows: 14, seg: 10 })); post([[-RX, Y, -0.95], [-RX, TY, -0.95]], 0.13); post([[RX, Y, -0.95], [RX, TY, -0.95]], 0.13); post([[-RX, TY, -0.95], [0, TY + 0.22, -0.95], [RX, TY, -0.95]], 0.13); for (const s of [-1, 1]) { fr.push(K.ball(0.28, { c: 0xe09a1e, c2: 0xffe27a, at: [s * RX, TY, -0.95], seg: 14 })); for (let i = 0; i < 5; i++) fr.push(K.leaf(0.5, 0.18, { c: 0x2f8a3c, c2: 0x9fd84a, rows: 4, at: [s * RX, TY + 0.1, -0.85], rot: [0, i * 1.25, 0], lift: 0.8, bend: 1 })); }
  W.add(K.mesh(fr, { glossy: true, double: true }));
  { const g = new T.PlaneGeometry(7.4, 2.9, low ? 40 : 90, 8), P = g.attributes.position, C = new Float32Array(P.count * 3), c1 = new T.Color(0x8a1f5c), c2 = new T.Color(0xf0709c), c = new T.Color(); for (let i = 0; i < P.count; i++) { const x = P.getX(i), f = Math.sin(x * 7.5 + Math.sin(x * 2.3)); P.setZ(i, f * 0.1); c.copy(c1).lerp(c2, 0.5 + f * 0.42).offsetHSL(0, 0, P.getY(i) * 0.03); C.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, K.mat(0xffffff, { vc: true, double: true, matte: true })); m.position.set(0, Y + 1.42, -1.1); m.receiveShadow = true; W.add(m); }
  const bulbs = []; for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15; bulbs.push({ at: [(u * 2 - 1) * 3.6, TY + 0.02 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.3, -0.7], c: [0xffd23e, 0xff8a7a, 0x8ef0c8, 0xffffff][i % 4] }); } const lamps = K.many([K.ball(0.085, { seg: 9 })], bulbs, { glow: 0.9 }); W.add(lamps); W.add(K.mesh([K.tube(bulbs.map((b) => [b.at[0], b.at[1] + 0.09, -0.72]), 0.015, { c: 0x3a2a1c, rows: 40, seg: 4 })], { shadow: false }));
  const warm = new T.PointLight(0xffb870, 0, 9, 1.3), pop = new T.PointLight(0xffffff, 0, 16, 1); warm.position.set(0, 3.0, 1.6); W.add(warm); W.add(pop);
  // the photographer, low in front between two of them, with his back to us
  const TS = 0.72, TY0 = 0.2, GX = W.point(n % 2 ? 1135 : 960, 700, 3.0).x, cam = camera(), T0 = W.guest(K.beast({ kind: 'tortoise' })); W.add(cam.root); cam.root.scale.setScalar(0.46); T0.root.scale.setScalar(TS); T0.put(v3(GX + 0.26, 0.05, 3.1), 0.45); T0.play('idle');
  { const h = K.mesh([K.cyl(0.42, 0.42, 0.04, { c: 0xe0b45a, c2: 0xffe6a0, seg: 24 }), K.cyl(0.25, 0.27, 0.2, { c: 0xe8c068, c2: 0xffe6a0, at: [0, 0.1, 0], seg: 20 }), K.cyl(0.275, 0.28, 0.07, { c: 0xe8344e, at: [0, 0.05, 0], seg: 20 })]); T0.hold(h, 'head'); h.position.set(0, 0.43, 0); }
  const st = { up: 0, want: 0, duck: 0, sneeze: 0, flash: 0 }, state = new Map(); players.forEach((p, i) => { const b = W.actor(p); state.set(p, { dance: false, i }); if (!b) return; b.quiet = true; b.root.scale.setScalar(SC); b.put(at[i], 0); b.play('idle').face('smug'); });
  let snap = null, beat = 1; const col = new T.Color();
  W.tick((dt, t) => {
    const e = (r) => Math.min(1, dt * r); st.up += (st.want - st.up) * e(9); st.sneeze = Math.max(0, st.sneeze - dt); st.flash *= Math.exp(-dt * 9); pop.intensity = st.flash * 90; pop.position.copy(cam.root.position).add(v3(-0.2, 0.7, -0.4));
    const ach = st.sneeze > 0 && st.sneeze < 0.35 ? st.sneeze / 0.35 : 0, inh = st.sneeze > 0.35 ? 1 : 0; cam.root.position.set(GX - 0.42, 0.92 + st.up * 0.16, 2.75); cam.root.rotation.set(0, 0.12, Math.sin(t * 40) * ach * 0.12); T0.root.rotation.y += ((st.want ? Math.PI - 0.3 : 0.45) - T0.root.rotation.y) * e(7); T0.root.position.y = TY0 - st.duck * 0.16 + inh * 0.06; T0.root.scale.set(TS, TS * (1 - st.duck * 0.16 + inh * 0.08 - ach * 0.12), TS);
    cam.bulb.material.color.lerp(col.set(st.duck > 0.5 ? 0xffffff : st.want ? 0xffe27a : 0x8a7a50), e(14)); cam.bulb.scale.setScalar(1 + (st.duck > 0.5 ? 0.25 + 0.15 * Math.sin(t * 26) : 0));
    for (const [p, s] of state) { const b = W.actor(p); if (!b) continue; if (s.flat) { s.wob *= Math.exp(-dt * 2.5); s.sq += (0.05 - s.sq) * e(9); b.root.scale.set(SC, SC, SC * s.sq); b.root.position.set(at[s.i].x, at[s.i].y, at[s.i].z); b.root.rotation.set(s.wob * Math.sin(t * 13) * 0.3, 0.1 * (s.i % 2 ? 1 : -1), s.wob * Math.sin(t * 9) * 0.16); s.card.position.copy(b.root.position); s.card.rotation.copy(b.root.rotation); s.card.visible = s.sq < 0.3; continue; } if (!b.mv) b.root.position.set(at[s.i].x, at[s.i].y + (s.dance ? Math.abs(Math.sin(t * 9 * beat + s.i)) * 0.12 : 0), at[s.i].z); b.root.rotation.y = s.dance ? Math.sin(t * 5 * beat + s.i) * 0.55 : 0; if (s.dance && Math.random() < dt * 6) fx.one(b.root.position.clone().add(v3((Math.random() - 0.5) * 0.9, 1.9, 0.3)), v3((Math.random() - 0.5) * 1.2, 1.5, 0.2), p.color, 0.045, { g: 1.5, life: 0.7 }); }
    if (snap) { const f = snap; snap = null; f(t); }
  });
  const shootFrame = (eye) => (W.__off ? W.__off(W.scene, eye) : W.r.render(W.scene, eye)); // __off: the picture tool in tools/ gates normal frames
  const PW = 1160, PH = 440;
  /** a real photograph: the stage from the tortoise's side, with everybody who moved exposed several times over */
  const expose = (blurred) => new Promise((done) => {
    const c = el('canvas', { width: PW, height: PH }); if (!W.on) { done(null); return; } let sent = false; const send = (x) => { if (!sent) { sent = true; done(x); } }; ctx.wait(1500).then(() => send(null), () => send(null));
    snap = () => {
      const g = c.getContext('2d'), eye = new T.PerspectiveCamera(30, 1920 / 1080, 0.1, 200), span = Math.max(4.2, (X[n - 1] - X[0]) + 1.7), cv = W.canvas, dist = span / 2 / (Math.tan(Math.PI / 12) * 16 / 9); eye.position.set(0, Y + 1.3, dist); eye.lookAt(0, Y + 1.12, 0); eye.updateMatrixWorld();
      cam.root.visible = T0.root.visible = false; pop.intensity = 5; const steps = blurred.length ? (low ? 3 : 5) : 1, was = blurred.map((p) => { const b = W.actor(p); return b && [b, b.root.position.clone(), b.root.rotation.clone()]; }).filter(Boolean); was.forEach(([b]) => b.body.face('laugh'));
      for (let i = 0; i < steps; i++) { const u = steps === 1 ? 0 : steps < 5 ? [-0.4, 0.4, 0][i] : [-0.5, 0.5, -0.24, 0.24, 0][i]; was.forEach(([b, v, r], j) => { b.root.position.set(v.x + u * 0.6, v.y + Math.abs(u) * 0.4, v.z + 0.15); b.root.rotation.set(0, r.y + u * 0.9, u * (j % 2 ? 0.7 : -0.7)); }); W.scene.updateMatrixWorld(); shootFrame(eye); g.globalAlpha = i && i === steps - 1 ? 0.42 : 1 / (i + 1); const h = cv.width * PH / PW; g.drawImage(cv, 0, (cv.height - h) / 2, cv.width, h, 0, 0, PW, PH); }
      was.forEach(([b, v, r]) => { b.root.position.copy(v); b.root.rotation.copy(r); b._m = ''; }); cam.root.visible = T0.root.visible = true; send(c);
    };
  });
  const flash = el('div', { style: { position: 'absolute', left: '0', top: '0', width: '1920px', height: '1080px', background: '#fffdf0', opacity: 0, transition: 'opacity .15s', zIndex: 6 } }); host.append(flash); let shown = 0;
  return {
    /** 1 afternoon, 2 evening, 3 night */
    stage(s) { hour([0, 1, 2][s - 1], s === 1 ? 0 : 1800); warm.intensity = [0, 12, 22][s - 1]; W.shot([{ pos: [-3.0, 1.2, 8.4], look: [0.2, 1.7, 0], fov: 32 }, { pos: [2.8, 3.2, 8.6], look: [0, 1.5, 0], fov: 32 }, { pos: [0, 0.7, 7.4], look: [0, 2.0, 0], fov: 34 }][s - 1], 0); }, home(ms = 800) { W.shot(HOME, ms); },
    dance(p, on) { const s = state.get(p), b = W.actor(p); s.dance = on; if (b) { b.play(on ? 'dance' : 'idle', { fade: on ? 0.08 : 0.04, speed: on ? beat : 1 }).face(on ? 'laugh' : 'smug'); } },
    ready() { st.want = st.duck = st.sneeze = 0; T0.play('idle').face('idle'); for (const [p, s] of state) { const b = W.actor(p); s.dance = false; if (b && !s.flat) b.play('idle').face('smug'); } },
    /** k = stage: the dance gets quicker */
    raise(k) { beat = Math.min(2.4, 1 + k * 0.25); st.want = 1; T0.react('jump').face('happy'); }, duck(v) { st.duck = v ? 1 : 0; }, sneeze() { st.sneeze = 1; T0.react('shiver'); },
    async shoot(blurred) {
      flash.style.opacity = 0.9; setTimeout(() => (flash.style.opacity = 0), 170); st.flash = 1; W.bump(0.08); const c = await expose(blurred), i = shown++;
      const card = el('div', { style: { position: 'absolute', left: '330px', top: '330px', width: `${PW + 60}px`, padding: '30px', background: '#fff', boxShadow: '0 14px 30px rgba(10,8,30,.35)', transform: 'scale(.2) rotate(9deg)', transition: 'transform .3s cubic-bezier(.2,1.5,.5,1)', zIndex: 2 } }, c); host.append(card); void card.offsetWidth; card.style.transform = `rotate(${i % 2 ? 2 : -2}deg)`;
      for (const p of blurred) { state.get(p).dance = false; const b = W.actor(p); if (b) b.play('dizzy').face('shock'); }
      return () => { card.style.transition = 'transform .45s ease-in'; card.style.transform = `translate(${i % 2 ? 1700 : -1700}px,-200px) rotate(${i % 2 ? 30 : -30}deg)`; setTimeout(() => card.remove(), 700); };
    },
    /** out: pressed into a life-size cardboard cut-out of themselves. gone(p) false = only a fright, they have a life left */
    flat(list, gone) {
      for (const p of list) { const s = state.get(p), b = W.actor(p); s.dance = false; if (!b) continue; const f = at[s.i].clone().add(v3(0, 1.2, 0.5)); K.puff(W, f, 0xffffff, { size: 1.2 }); if (!gone(p)) { b.play('dizzy').face('dizzy'); continue; }
        b.play('cheer', { speed: 0.001, fade: 0.05, from: 0.35 }).face('shock'); s.flat = true; s.sq = 1; s.wob = 1; const a = [K.box(1.25, 2.2, 0.05, { c: 0xe9dcc0, c2: 0xffffff, at: [0, 1.06, -0.12], round: 0.02 }), K.box(1.15, 0.12, 0.5, { c: 0xb98a4e, c2: 0xe0b878, at: [0, 0.05, -0.05], round: 0.03 }), K.cyl(0.035, 0.035, 0.02, { c: 0x8a5a2b, at: [0.5, 2.05, -0.08], rot: [Math.PI / 2, 0, 0], seg: 8 })]; s.card = K.mesh(a); s.card.visible = false; W.add(s.card); }
      if (list.length === 1) { const x = at[state.get(list[0]).i].x; W.shot({ pos: [x * 0.7, 1.9, 7.0], look: [x * 0.84, 1.75, 0], fov: 28 }, 200); }
    },
    wobble(p) { const s = state.get(p); if (s.flat) s.wob = 1; },
    done() { T0.hold(null, 'head'); for (const p of players) { const b = W.actor(p); if (b) { b.quiet = false; b.root.scale.setScalar(SC); b.root.rotation.set(0, 0, 0); } } }, still() { for (const s of state.values()) s.dance = false; },
  };
}
