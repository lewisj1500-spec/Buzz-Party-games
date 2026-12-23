// A little round island in the swamp, seen from high above. Rings of it drop off as the game goes on.
import { T, K, V, Show, ease } from './_craft.js';
import { Tags } from './_tags.js';
import { el } from '../../tv/kit.js';

const CAM = { pos: [0, 12.6, 11.6], look: [0, 0.2, 0.3], fov: 34 }, R = [5.75, 4.85, 3.95, 3.05, 0], PI = Math.PI, BIG = 1.5;
const flat = (color, o = {}) => new T.MeshBasicMaterial({ color, transparent: true, opacity: o.a === undefined ? 1 : o.a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false, side: T.DoubleSide });
function arrow() { const s = new T.Shape(); s.moveTo(0, -0.17); s.lineTo(0.75, -0.17); s.lineTo(0.75, -0.48); s.lineTo(1.45, 0); s.lineTo(0.75, 0.48); s.lineTo(0.75, 0.17); s.lineTo(0, 0.17); s.closePath(); const g = new T.ShapeGeometry(s); g.rotateX(PI / 2); return g; }
export function island(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), root = w.add(new T.Group()), rnd = K.rng(5); if (w.set && w.set.dress) w.set.dress('river');
const hid = []; if (w.set && w.set.root) w.set.root.traverse((o) => { if ((o.isMesh || o.isPoints || o.isSprite) && o.visible) { o.visible = false; hid.push(o); } }); // nothing of the forest is in the picture from up here, only its light
  // swamp
  const pond = K.mesh([K.cyl(24, 24, 0.1, { c: 0x064a56, c2: 0x0b6f74, at: [0, -1.25, 0], seg: 40 })], { glossy: true, shadow: false }); root.add(pond); const bits = [];
  for (let i = 0; i < 46; i++) { const q = i * 2.4, r = 6.7 + rnd() * 9, x = Math.cos(q) * r * 1.35, z = Math.sin(q) * r * 0.9 - 0.5; const k = 0.45 + rnd() * 0.8; bits.push(K.cyl(k, k, 0.07, { c: i % 3 ? 0x3f9a3c : 0x5cb84a, c2: i % 3 ? 0x7fd050 : 0xa8e45c, at: [x, -1.14, z], seg: 16 })); if (i % 5 === 0) for (let j = 0; j < 7; j++) bits.push(K.leaf(0.34, 0.15, { c: 0xff6fae, c2: 0xffe0f0, bend: 0.5, lift: 0.7, rot: [0, j * 0.9, 0], at: [x, -1.08, z], rows: 4 })); }
  for (let i = 0; i < 18; i++) { const q = i / 18 * PI * 2, r = 12.2 + rnd() * 2; bits.push(K.geo(K.merge(K.parts.bush(1.6 + rnd() * 1.2, { seed: i + 2, c: [0x2f9a44, 0x1f8a5a, 0x57ac34][i % 3], n: 12 })), { at: [Math.cos(q) * r * 1.25, -1.3, Math.sin(q) * r * 0.78 - 0.6] })); } root.add(K.mesh(bits, { double: true, shadow: false }));
  const ripple = new T.Mesh(new T.RingGeometry(5.95, 6.15, 60), flat(0xbff4ee, { a: 0.5 })); ripple.rotation.x = -PI / 2; ripple.position.y = -1.17; root.add(ripple);
  // the island: a middle and four rings of flagstones, every ring its own thing that can fall
  const rings = []; for (let k = 0; k < R.length - 1; k++) {
    const a = [], hi = R[k], lo = R[k + 1], mid = (hi + lo) / 2, n = lo ? Math.round(mid * 3.1) : 1, g = new T.Group();
    if (!lo) { a.push(K.cyl(hi, hi * 0.9, 1.1, { c: 0x8a5636, c2: 0xe6b478, at: [0, -0.55, 0], seg: 30, rows: 3 })); a.push(K.torus(1.15, 0.07, { c: 0xff7a4a, c2: 0xffb060, rot: [PI / 2, 0, 0], at: [0, 0, 0], seg: 34, seg2: 6 }), K.torus(0.55, 0.06, { c: 0xffc02e, rot: [PI / 2, 0, 0], at: [0, 0, 0], seg: 26, seg2: 6 })); }
    else for (let i = 0; i < n; i++) { const q = (i + (k % 2) / 2) / n * PI * 2, wide = 2 * PI * mid / n * 0.985, c = (i + k) % 2; a.push(K.geo(K.box(wide, 1, hi - lo - 0.03, { c: c ? 0x8a5636 : 0x744328, c2: c ? 0xdc9f66 : 0xc98450, round: 0.16 }), { at: [Math.cos(q) * mid, -0.52, Math.sin(q) * mid], rot: [0, PI / 2 - q, 0] })); if (k === 0 || i % 4 === 0) for (let j = 0; j < 3; j++) a.push(K.leaf(0.3 + rnd() * 0.2, 0.13, { c: 0x2f8f3a, c2: 0xb8e650, bend: 1.1, lift: 0.4, rot: [0, -q + PI / 2 + (j - 1) * 0.6, 0], at: [Math.cos(q + (j - 1) * 0.08) * (hi - 0.1), -0.02, Math.sin(q + (j - 1) * 0.08) * (hi - 0.1)], rows: 4 })); }
    g.add(K.mesh(a, { matte: true, double: true })); g.userData = { shake: 0, fall: 0 }; rings.push(g); root.add(g);
  }
  // ---- players: a disc in their colour, a fat arrow, a name, and a body on springs ----
  const nut = K.mesh([K.ball(0.34, { c: 0x5c3820, c2: 0x9a6a44, seg: 14 })]), ringG = new T.RingGeometry(0.75, 1.0, 30); ringG.rotateX(-PI / 2);
  const star = document.createElement('canvas'); star.width = star.height = 128; { const g = star.getContext('2d'); for (const [c, k] of [['#210b3b', 1], ['#ffd23e', 0.86], ['#ffffff', 0.55]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 20; i++) { const q = i * PI / 10, l = (i % 2 ? 32 : 62) * k; g.lineTo(64 + Math.cos(q) * l, 64 + Math.sin(q) * l); } g.fill(); } } const flash = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(star), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); flash.renderOrder = 9;
  const A = arrow(), plate = new T.CircleGeometry(0.92, 36), rimG = new T.CircleGeometry(1.04, 36), base = w.speed; plate.rotateX(-PI / 2); rimG.rotateX(-PI / 2); let only, pace = 1, ended = false, k0 = 0;
  const P = new Map(m.ps.map((p) => { const g = new T.Group(), ar = new T.Group(), rim = new T.Mesh(A, flat(0x210b3b)), fill = new T.Mesh(A, flat(p.color)), edge = new T.Mesh(rimG, flat(0x210b3b)), disc = new T.Mesh(plate, flat(p.color)); rim.scale.set(1.17, 1, 1.42); rim.position.x = -0.09; edge.renderOrder = 2; disc.renderOrder = 3; rim.renderOrder = 4; fill.renderOrder = 5; edge.position.y = 0.03; disc.position.y = 0.045; ar.position.y = 0.07; ar.add(rim, fill); g.add(edge, disc, ar); root.add(g); return [p, { g, ar, mode: 'on', x: 0, z: 0, ry: 0, sq: 0, sv: 0, lx: 0, lz: 0, tum: 0, tv: 0, arrow: 0, clip: '', hop: 9, t: 0, i: k0++ }]; }));
  const act = (p, q, name, o) => { if (q.clip === name) return; q.clip = name; const a = s.actor(p); if (a) a.play(name, o); }, dirt = (x, z, vx, vz, n = 8) => s.sparks.burst({ at: V(x, 0.15, z), n, v: [vx, 2, vz], s: 1.5, color: ['#e9bf86', '#fff2d8'], size: 0.11, life: 0.4 });
  for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = true; a.lookAt(null).play('idle').face('happy'); } }
  const tags = new Tags(s, m.ps, (p, v) => { const q = P.get(p), a = s.actor(p); if (!a || q.mode === 'sink') return false; const r = a.root.position; v.set(r.x, r.y + (q.mode === 'swim' ? 3.2 : 2.75), r.z); return true; });
  w.shot(CAM, 0);
  s.every((dt0, t) => {
    const dt = dt0 * pace; ripple.scale.setScalar(1 + Math.sin(t * 1.4) * 0.02); for (const g of rings) { const u = g.userData; if (u.fall) { u.fall += dt; g.position.y = -4.5 * u.fall * u.fall; g.rotation.y += dt * 0.15; if (u.fall > 1.1) g.visible = false; } else if (u.shake) g.position.set(Math.sin(t * 61) * 0.045, Math.sin(t * 47) * 0.04 - 0.04, Math.cos(t * 53) * 0.045); }
    for (const [p, q] of P) {
      const a = s.actor(p); if (!a) continue; const r = a.root; q.t += dt; q.hop += dt;
      for (let h = dt; h > 0; h -= 0.01) { const e = Math.min(h, 0.01); q.sv += (-q.sq * 320 - q.sv * 15) * e; q.sq += q.sv * e; q.tv += (-q.tum * 60 - q.tv * 9) * e; q.tum += q.tv * e; } // squash and lean are springs, so everything overshoots and settles
      const sq = Math.max(-0.42, Math.min(0.42, q.sq)); r.scale.set(BIG * (1 + sq * 0.55), BIG * (1 - sq), BIG * (1 + sq * 0.55)); q.ar.scale.setScalar(Math.max(0.001, q.arrow));
      if (q.mode === 'sink') { const y = q.t < 0.62 ? Math.sin(q.t / 0.62 * PI * 0.84) * 2.1 - q.t * q.t * 4.2 : -6; q.x += q.vx * dt; q.z += q.vz * dt; r.position.set(q.x, y, q.z); r.rotation.set(q.t * 9, q.ry, q.t * 3); if (q.t > 0.62 && !q.wet) { q.wet = true; K.splash(w, [q.x, -1.1, q.z], { size: 2.6, n: 46 }); w.bump(0.16); } }
      else if (q.mode === 'drop') { const k = Math.min(1, q.t / 0.52); r.position.set(q.x, 11 * (1 - k * k), q.z); r.rotation.set(0, q.ry, 0); }
      else if (q.mode === 'swim') { const h = q.hop < 0.5 ? Math.sin(q.hop / 0.5 * PI) * 0.9 : 0; r.position.set(q.sx, -2.7 + h + Math.sin(t * 3 + q.i) * 0.12, q.sz); r.rotation.set(0, q.sr + Math.sin(t * 2 + q.i) * 0.2, 0); }
    }
  });
  const turn = (q, to, k) => { const d = Math.atan2(Math.sin(to - q.ry), Math.cos(to - q.ry)); q.ry += d * k; }; let last = 0;
  return {
    pace(k) { pace = k; w.speed = base * k; }, only(p) { only = p === null ? undefined : p; }, spot(p) { const q = P.get(p); return { x: q.sx, z: q.sz }; },
    shout(p) { tags.shout(p); }, hop(p) { const q = P.get(p); q.hop = 0; q.sv = -5; },
    put(b, ready, size) {
      const q = P.get(b.p), a = s.actor(b.p); q.g.visible = q.mode === 'on' && !ended; if (q.mode !== 'on') return; const now = performance.now(), dt = Math.min(0.05, (now - (q.at || now)) / 1000); q.at = now; q.x = b.x; q.z = b.z; q.g.position.set(b.x, 0, b.z);
      const show = only ? b.p === only : ready; q.arrow += ((show ? 1.12 : 0) - q.arrow) * Math.min(1, dt * (show ? 16 : 40)); q.ar.rotation.y = -b.a; q.ar.position.set(Math.cos(b.a) * 1.0, 0.07, Math.sin(b.a) * 1.0); if (!a) return;
      const v = Math.hypot(b.vx, b.vz), r = a.root, hurt = q.hurt && now < q.hurt, hop = q.hop < 0.42 ? Math.sin(q.hop / 0.42 * PI) * 0.7 : 0, idle = v < 0.8 && !hurt ? Math.abs(Math.sin(now / 210 + q.i * 1.3)) * 0.09 : 0;
      turn(q, PI / 2 - (hurt ? Math.atan2(-b.vz, -b.vx) : v > 2 ? Math.atan2(b.vz, b.vx) : b.a), 1 - Math.exp(-dt * (v > 2 ? 40 : 15))); r.position.set(b.x, hop + idle, b.z); r.rotation.set(0, 0, 0); r.rotation.order = 'YXZ'; r.rotation.y = q.ry; r.rotation.x = hurt ? -0.75 * Math.min(1, v / 5) : Math.min(0.5, v * 0.05) + q.tum; r.rotation.z = q.tip ? Math.sin(now / 60) * 0.12 : 0;
      if (hurt) act(b.p, q, 'fall', { fade: 0.04 }); else if (v > 1.8) act(b.p, q, 'run', { speed: 2.1, fade: 0.04 }); else if (q.tip) act(b.p, q, 'balance', { fade: 0.08 }); else act(b.p, q, 'idle', { fade: 0.14 }); if (v > 3 && Math.random() < dt * 16) dirt(b.x, b.z, -b.vx * 0.1, -b.vz * 0.1, 1);
    },
    charge(p, a) { const q = P.get(p), c = s.actor(p); q.sq = -0.22; q.sv = -3; q.tv = 5; q.hop = 9; if (c) c.face('angry'); dirt(q.x, q.z, -Math.cos(a) * 3, -Math.sin(a) * 3, 6); },
    bang(p, o, x, z, dx, dz, both) {
      const a = P.get(p), b = P.get(o), at = V(x, 1.5, z), c = s.actor(o), d = s.actor(p); a.sq = 0.3; b.sq = 0.42; a.tv = -6; b.hurt = performance.now() + 620; if (both) a.hurt = b.hurt; if (c) { c.face('shock'); s.later(900, () => c.face('happy')); } if (d) d.face(both ? 'shock' : 'smug');
      s.sparks.burst({ at, n: 9, v: [dx * 3, 2.5, dz * 3], s: 4.5, color: ['#ffffff', '#ffd23e'], size: 0.13, life: 0.32, flat: true }); w.bump(both ? 0.3 : 0.22);
      const f = flash.clone(); f.material = flash.material.clone(); f.position.copy(at).add(V(0, 0.6, 0.8)); f.material.rotation = Math.random() * 3; root.add(f); s.tween(150, (k) => { f.scale.setScalar(1.1 + k * (both ? 2.9 : 2.1)); f.material.opacity = 1 - k * k * 0.9; }, { e: ease.out, end: () => root.remove(f) }); // one star, gone in a blink: the hit reads without hiding anybody
    },
    ouch(p) { const q = P.get(p); q.sq = 0.35; q.hurt = performance.now() + 420; }, teeter(p) { const q = P.get(p), a = s.actor(p); q.tip = (q.tip || 0) + 1; const k = q.tip; if (a) a.face('shock'); s.later(520, () => { if (q.tip === k) { q.tip = 0; if (a) a.face('happy'); } }); },
    sink(p, b, by) { if (by) { const n = el('div.bang', { style: { color: by.color } }, ['SPLASH!', 'OFF YOU GO!', 'BYE BYE!', 'SPLOSH!'][last++ % 4]), l = Math.hypot(b.x, b.z) || 1, pin = s.pin(n, V(b.x / l * 7, 1.4, b.z / l * 6)); pin.k = 0.01; s.tween(150, (k) => { pin.k = Math.max(0.01, k); }, { delay: 480, e: ease.back }); s.tween(180, (k) => { pin.k = 1 - k; }, { delay: 1350, end: () => pin.off() }); } const q = P.get(p), a = s.actor(p), o = Math.atan2(b.z, b.x), l = Math.max(3.4, Math.min(6.5, Math.hypot(b.vx, b.vz))); Object.assign(q, { mode: 'sink', t: 0, wet: false, x: b.x, z: b.z, vx: Math.cos(o) * l * 0.75, vz: Math.sin(o) * l * 0.75, clip: 'fall', tip: 0, hurt: 0 }); if (a) a.play('fall', { fade: 0.04 }).face('shock'); },
    drop(p) { const q = P.get(p), a = s.actor(p); Object.assign(q, { mode: 'drop', t: 0, clip: 'jump', ry: 0 }); const b = q.to; if (a) { a.root.visible = true; a.play('fall', { fade: 0 }).face('happy'); } if (b) { q.x = b.x; q.z = b.z; } },
    land(p) { const q = P.get(p); q.mode = 'on'; q.clip = ''; q.sq = 0.42; q.g.visible = true; w.bump(0.14); for (let i = 0; i < 10; i++) { const o = i * 0.628; dirt(q.x + Math.cos(o) * 0.9, q.z + Math.sin(o) * 0.9, Math.cos(o) * 4, Math.sin(o) * 4, 2); } },
    aimDrop(p, x, z) { P.get(p).to = { x, z }; }, reset(p) { const q = P.get(p), a = s.actor(p); Object.assign(q, { mode: 'on', clip: '', hurt: 0, tip: 0 }); if (a) { a.root.visible = true; a.face('happy'); } },
    out(p) { const q = P.get(p), a = s.actor(p), n = m.ps.length, o = -PI / 2 + (q.i - (n - 1) / 2) * (n > 3 ? 1.05 : 1.3); q.sx = Math.cos(o) * 7.3; q.sz = Math.sin(o) * 6.1; q.sr = PI / 2 - o + PI; s.later(1050, () => { q.mode = 'swim'; q.clip = 'swim'; q.hop = 0; if (a) a.play('idle').face('angry'); }); },
    lob(p, c) { const q = P.get(p), a = s.actor(p); q.hop = 0; if (a) a.react('throw'); c.mesh = nut.clone(); root.add(c.mesh); c.mark = new T.Mesh(ringG, flat(p.color, { a: 0.9 })); c.mark.position.set(c.x1, 0.09, c.z1); root.add(c.mark); K.splash(w, [q.sx, -1.1, q.sz], { size: 0.7, n: 10 }); },
    nut(c) { const k = Math.min(1, c.t); c.mesh.position.set(c.x0 + (c.x1 - c.x0) * k, 0.4 + Math.sin(k * PI) * 3.4, c.z0 + (c.z1 - c.z0) * k); c.mesh.rotation.x += 0.2; c.mark.scale.setScalar(1.6 - 0.8 * k); },
    crack(c) { root.remove(c.mesh, c.mark); s.sparks.burst({ at: V(c.x1, 0.3, c.z1), n: 18, v: [0, 3.4, 0], s: 3, color: ['#ffffff', '#8a5636', '#dff8ff'], size: 0.2, life: 0.6 }); w.bump(0.08); },
    shake(k) { rings[k].userData.shake = 1; }, crumble(k) { for (let i = 0; i <= k; i++) if (!rings[i].userData.fall) { rings[i].userData.fall = 0.01; w.bump(0.25); for (let j = 0; j < 7; j++) K.splash(w, [Math.cos(j * 0.9) * R[i], -1.1, Math.sin(j * 0.9) * R[i]], { size: 0.8, n: 10 }); } },
    final(p, b) { if (!b) return; w.shot({ pos: [b.x * 0.75, 6.2, b.z * 0.6 + 7.4], look: [b.x * 0.95, 0.5, b.z], fov: 32 }, 260); },
    win(l, B) { ended = true; const p = l[0], a = p && s.actor(p), b = p && B.get(p); if (!a) return; const q = P.get(p); if (q.mode !== 'on') { q.mode = 'on'; a.root.position.set(b.x, 0, b.z); } b.vx = b.vz = 0; b.a = PI / 2; q.hurt = 0; q.tip = 0; q.clip = 'idle'; a.play('cheer').face('happy'); K.confetti(w, [b.x, 3, b.z]); w.shot({ pos: [b.x * 0.6, 4.6, b.z + 8.4], look: [b.x, 1.3, b.z], fov: 33 }, 900); },
    done() { w.speed = base; for (const o of hid) o.visible = true; for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = false; a.root.visible = true; a.root.rotation.order = 'XYZ'; a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); } } },
  };
}
