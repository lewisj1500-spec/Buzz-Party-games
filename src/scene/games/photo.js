// Say Cheese: the tribe's annual portrait on a log stage, taken by a very slow tortoise, with real prints of whatever his camera caught.
import { T, v3, group, droplets } from './_a.js';
import * as K from '../props.js';
import { el } from '../../shared/util.js';

const INK = [0xe5322d, 0x12a5a0, 0xffc931, 0xff7fa8], POSE = ['tada', 'point', 'bow', 'hold'];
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
  const GX = W.point(n % 2 ? 1135 : 960, 700, 3.0).x, cam = camera(), T0 = W.guest(K.beast({ kind: 'tortoise' })); W.add(cam.root); cam.root.scale.setScalar(0.52); T0.root.scale.setScalar(0.8); T0.put(v3(GX + 0.28, 0.33, 3.1), Math.PI - 0.35); T0.play('idle');
  { const h = K.mesh([K.cyl(0.42, 0.42, 0.04, { c: 0xe0b45a, c2: 0xffe6a0, seg: 24 }), K.cyl(0.25, 0.27, 0.2, { c: 0xe8c068, c2: 0xffe6a0, at: [0, 0.1, 0], seg: 20 }), K.cyl(0.275, 0.28, 0.07, { c: 0xe8344e, at: [0, 0.05, 0], seg: 20 })]); T0.hold(h, 'head'); h.position.set(0, 0.43, 0); }
  const st = { up: 0, want: 0, duck: 0, sneeze: 0, flash: 0, col: -1 }, state = new Map(); players.forEach((p, i) => { const b = W.actor(p); state.set(p, { dance: false, i, wob: 0 }); if (!b) return; b.quiet = true; b.root.scale.setScalar(SC); b.put(at[i], 0); b.play('idle').face('smug'); });
  let snap = null; const col = new T.Color();
  W.tick((dt, t) => {
    const e = (r) => Math.min(1, dt * r); st.up += (st.want - st.up) * e(9); st.sneeze = Math.max(0, st.sneeze - dt); st.flash *= Math.exp(-dt * 9); pop.intensity = st.flash * 90; pop.position.copy(cam.root.position).add(v3(-0.2, 0.7, -0.4));
    const ach = st.sneeze > 0 && st.sneeze < 0.35 ? st.sneeze / 0.35 : 0, inh = st.sneeze > 0.35 ? 1 : 0; cam.root.position.set(GX - 0.42, 1.12 + st.up * 0.18, 2.75); cam.root.rotation.set(0, 0.12, Math.sin(t * 40) * ach * 0.12); T0.root.position.y = 0.33 - st.duck * 0.16 + inh * 0.06; T0.root.scale.set(0.8, 0.8 * (1 - st.duck * 0.16 + inh * 0.08 - ach * 0.12), 0.8);
    cam.bulb.material.color.lerp(st.col >= 0 ? col.set(INK[st.col]) : col.set(st.duck > 0.5 ? 0xffffff : st.want ? 0xffe27a : 0x8a7a50), e(14)); cam.bulb.scale.setScalar(1 + (st.duck > 0.5 || st.col >= 0 ? 0.25 + 0.15 * Math.sin(t * 26) : 0));
    for (const [p, s] of state) { const b = W.actor(p); if (!b) continue; s.wob = Math.max(0, s.wob - dt); const w = s.wob > 0; if (!b.mv) b.root.position.set(at[s.i].x + (w ? Math.sin(t * 38) * 0.07 : 0), at[s.i].y + (s.dance ? Math.abs(Math.sin(t * 9 + s.i)) * 0.12 : 0), at[s.i].z); b.root.rotation.y = s.dance ? Math.sin(t * 5 + s.i) * 0.55 : 0; b.root.rotation.z = w ? Math.sin(t * 27) * 0.13 : 0; if (s.dance && Math.random() < dt * 6) fx.one(b.root.position.clone().add(v3((Math.random() - 0.5) * 0.9, 1.9, 0.3)), v3((Math.random() - 0.5) * 1.2, 1.5, 0.2), p.color, 0.045, { g: 1.5, life: 0.7 }); }
    if (snap) { const f = snap; snap = null; f(t); }
  });
  const shootFrame = (eye) => (W.__off ? W.__off(W.scene, eye) : W.r.render(W.scene, eye)); // __off: the picture tool in tools/ gates normal frames
  const PW = 1160, PH = 440;
  /** a real photograph: the stage from the tortoise's side, with everybody who moved exposed several times over */
  const expose = (blurred) => new Promise((done) => {
    const c = el('canvas', { width: PW, height: PH }); if (!W.on) { done(null); return; } let sent = false; const send = (x) => { if (!sent) { sent = true; done(x); } }; ctx.wait(1500).then(() => send(null), () => send(null));
    snap = () => {
      const g = c.getContext('2d'), eye = new T.PerspectiveCamera(30, 1920 / 1080, 0.1, 200), span = Math.max(4.2, (X[n - 1] - X[0]) + 1.7), cv = W.canvas, dist = span / 2 / (Math.tan(Math.PI / 12) * 16 / 9); eye.position.set(0, Y + 1.3, dist); eye.lookAt(0, Y + 1.12, 0); eye.updateMatrixWorld();
      cam.root.visible = T0.root.visible = false; const steps = blurred.length ? (low ? 3 : 5) : 1, was = blurred.map((p) => { const b = W.actor(p); return b && [b, b.root.position.clone(), b.root.rotation.clone()]; }).filter(Boolean); was.forEach(([b]) => b.body.face('laugh'));
      for (let i = 0; i < steps; i++) { const u = steps === 1 ? 0 : steps < 5 ? [-0.4, 0.4, 0][i] : [-0.5, 0.5, -0.24, 0.24, 0][i]; was.forEach(([b, v, r], j) => { b.root.position.set(v.x + u * 0.6, v.y + Math.abs(u) * 0.4, v.z + 0.15); b.root.rotation.set(0, r.y + u * 0.9, u * (j % 2 ? 0.7 : -0.7)); }); W.scene.updateMatrixWorld(); shootFrame(eye); g.globalAlpha = i && i === steps - 1 ? 0.42 : 1 / (i + 1); const h = cv.width * PH / PW; g.drawImage(cv, 0, (cv.height - h) / 2, cv.width, h, 0, 0, PW, PH); }
      was.forEach(([b, v, r]) => { b.root.position.copy(v); b.root.rotation.copy(r); b._m = ''; }); cam.root.visible = T0.root.visible = true; send(c);
    };
  });
  const flash = el('div', { style: { position: 'absolute', left: '0', top: '0', width: '1920px', height: '1080px', background: '#fffdf0', opacity: 0, transition: 'opacity .15s', zIndex: 6 } }); host.append(flash); let shown = 0;
  return {
    /** 1 afternoon, 2 evening, 3 night */
    stage(s) { hour([0, 1, 2][s - 1], s === 1 ? 0 : 1800); warm.intensity = [0, 12, 22][s - 1]; W.shot([{ pos: [-3.0, 1.2, 8.4], look: [0.2, 1.7, 0], fov: 32 }, { pos: [2.8, 3.2, 8.6], look: [0, 1.5, 0], fov: 32 }, { pos: [0, 0.7, 7.4], look: [0, 2.0, 0], fov: 34 }][s - 1], 0); }, home(ms = 800) { W.shot(HOME, ms); },
    dance(p, on) { const s = state.get(p), b = W.actor(p); s.dance = on; if (b) { b.play(on ? 'dance' : 'idle', { fade: on ? 0.08 : 0.04 }).face(on ? 'laugh' : 'smug'); } },
    pose(p, i) { const b = W.actor(p); if (b) b.play(POSE[i], { fade: 0.08, restart: true }).face('happy'); },
    ready() { st.want = st.duck = st.sneeze = 0; st.col = -1; T0.play('idle').face('idle'); for (const [p, s] of state) { const b = W.actor(p); s.dance = false; s.wob = 0; if (b) b.play('idle').face('smug'); } },
    raise() { st.want = 1; T0.react('jump'); }, duck(v) { st.duck = v ? 1 : 0; }, call(i) { st.col = i; }, sneeze() { st.sneeze = 1; T0.react('shiver'); }, bulbAt() { return W.project(cam.root.position.clone().add(v3(-0.24, 0.62, 0))); },
    /** one tickles another: both wobble, the victim for longer */
    tickle(p, q) { const b = W.actor(p), c = W.actor(q); state.get(p).wob = 0.4; state.get(q).wob = 0.95; if (b) b.react('throw', { side: X[state.get(q).i] > X[state.get(p).i] ? 1 : -1 }).face('laugh'); if (c) c.react('laugh').face('shock'); if (!W.on) return; const f = at[state.get(p).i].clone().add(v3(0, 1.4, 0.4)), g = at[state.get(q).i].clone().add(v3(0, 1.2, 0.4)); for (let i = 0; i < 14; i++) fx.one(f, v3((g.x - f.x) / 0.35 + (Math.random() - 0.5), 1.4 + Math.random(), (Math.random() - 0.5) * 0.6), p.color, 0.05, { life: 0.42, g: 8 }); },
    async shoot(blurred, caption) {
      flash.style.opacity = 0.9; setTimeout(() => (flash.style.opacity = 0), 170); st.flash = 1; W.bump(0.08); const c = await expose(blurred), i = shown++;
      const card = el('div', { style: { position: 'absolute', left: '345px', top: '205px', width: '1230px', padding: '32px 35px 22px', background: '#fffaf0', color: '#23304f', textAlign: 'center', borderRadius: '10px', boxShadow: '0 18px 50px rgba(0,0,0,.45)', transform: 'scale(.2) rotate(9deg)', transition: 'transform .35s cubic-bezier(.2,1.5,.5,1)', font: '800 60px/78px Sansita,"Trebuchet MS",sans-serif', zIndex: 5 } }, c, el('div', caption)); host.append(card); void card.offsetWidth; card.style.transform = `rotate(${i % 2 ? 2 : -2}deg)`;
      for (const p of blurred) { state.get(p).dance = false; const b = W.actor(p); if (b) b.play('dizzy').face('shock'); }
      return () => { card.style.transition = 'transform .45s ease-in'; card.style.transform = `translate(${i % 2 ? 1700 : -1700}px,-200px) rotate(${i % 2 ? 30 : -30}deg)`; setTimeout(() => card.remove(), 700); };
    },
    done() { T0.hold(null, 'head'); for (const p of players) { const b = W.actor(p); if (b) { b.quiet = false; b.root.rotation.y = b.root.rotation.z = 0; } } }, still() { for (const s of state.values()) { s.dance = false; s.wob = 0; } },
  };
}
