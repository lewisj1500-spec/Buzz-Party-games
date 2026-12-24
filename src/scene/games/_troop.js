// The monkeys of a walking game seen from above: everybody stands in a soft ring of their own colour (a light line inside and a shade round it make it show on any floor), its nose points where they face;
// a small plate over the head (_tags.js), a body that runs, stumbles and squashes, and what happens to those who are out. All five are drawn exactly alike, so nobody has it easier to find theirs.
//   const T5 = new Troop(show, m, { seat: (nth out) => ({x, z, y, ry}), arrow: true })     then every frame: T5.put(body, on)
//   Weight comes by itself from how the body moves: it leans into every start, stop, turn and shove, kicks up dust when it sets off, skids or slides, trembles while a blow lands (body.held) and gives way when it comes down.
//   o.ground: colours of the dust, or (p) => colours · o.step: what their feet sound like, 'stone' | 'earth' | 'wood' | 'wet' · body.teeter = true: arms out at the edge
//   T5.play() the game is on: the names fold down to signs · T5.note(p, 'Pushed by Sam') says what happened to them, right there · T5.phew(p) that was close
//   T5.fling(p, body) flies to its seat · T5.hide(p) · T5.hop(p) · T5.hit(p, by, {x, z, dx, dz, k}) · T5.land(x, z, k) · T5.guard(p, ms) nobody can touch them yet · T5.win(p | [p, q], body) the winner in close-up · T5.only(p | [p, q] | null) · T5.carry(p, object | null) · T5.done()
import { T, V, tidy } from './_craft.js';
import { Tags, crown } from './_tags.js';
const PI = Math.PI, lim = (v, m) => Math.max(-m, Math.min(m, v)), flat = (c, a = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, toneMapped: false });
const BOX = new T.Box3(); let GEO = null; const shapes = () => { if (GEO) return GEO; GEO = { ring: new T.RingGeometry(0.6, 0.7, 48), disc: new T.CircleGeometry(0.6, 40), mark: new T.RingGeometry(1.14, 1.28, 48), foot: new T.PlaneGeometry(2 * FOOT, 2 * FOOT) }; for (const k in GEO) { GEO[k].rotateX(-PI / 2); GEO[k].userData.shared = true; } return GEO; };
/** the ring they stand in, as a picture: made once for every colour. Everything about it is soft, its size is FOOT metres to the edge */
const FOOT = 1.06, RINGS = {}, soft = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const ringTexture = (color) => {
  if (RINGS[color]) return RINGS[color]; const n = 192, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), D = im.data, v = parseInt(color.slice(1), 16), rgb = [v >> 16, (v >> 8) & 255, v & 255], R = 0.61;
  for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i += 4) {
    const x = (k + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, r = Math.hypot(x, y), off = Math.abs(r - R), ax = Math.abs(x), nose = Math.max((ax * 0.8 + (y - 0.93) * 0.6), 0.66 - y), d = Math.min(off - 0.045, nose); // down in the picture is where they face
    const col = Math.max(1 - soft(-0.012, 0.035, d), 0.2 * (1 - soft(R - 0.1, R, r)), 0.4 * Math.exp(-Math.max(0, d) * Math.max(0, d) / 0.006)), core = 0.62 * (1 - soft(0.004, 0.026, off)), dark = 0.4 * Math.exp(-Math.pow(Math.max(0, Math.min(off, nose) - 0.03) / 0.13, 2)) * (1 - soft(0.86, 1, r)), a = col + dark * (1 - col);
    for (let q = 0; q < 3; q++) D[i + q] = a ? (rgb[q] + (255 - rgb[q]) * core) * col / a + 12 * dark * (1 - col) / a : 0; D[i + 3] = a * 255;
  }
  g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData.shared = true; return (RINGS[color] = t);
};
/** a flat mark on the floor: 'ring' | 'mark' (bigger) | 'disc' */
export const mark = (kind, color, a = 0.9) => { const x = new T.Mesh(shapes()[kind], flat(color, a)); x.renderOrder = 3; x.position.y = 0.03; return x; };

export class Troop {
  constructor(s, m, o = {}) {
    this.s = s; this.m = m; this.w = s.w; this.o = o; this.big = o.size || 1.55; this.root = this.w.add(new T.Group()); this.solo = null; this.over = false; const G = shapes();
    this.P = new Map(m.ps.map((p, i) => { const g = new T.Group(), b = new T.Mesh(G.foot, flat(0xffffff, 1)); b.material.map = ringTexture(p.color); b.renderOrder = 3; b.position.y = 0.025; g.add(b); g.scale.setScalar(Math.max(1, this.big / 1.55)); this.root.add(g); return [p, { i, g, ring: b, mode: 'on', sq: 0, sv: 0, hop: 9, t: 0, clip: '', y: 0, st: 0, lf: 0, lv: 0, ls: 0, lw: 0, px: 0, pz: 0, run: 0, dust: 0, slide: 0, held: 0, guard: 0, still: 0, way: 0 }]; })); this.dt = 0.016;
    for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = true; a.lookAt(null).play('idle').face('idle'); a.root.scale.setScalar(this.big); a.root.rotation.order = 'YXZ'; } }
    this.tags = new Tags(s, m.ps, (p, v, noted, dt) => { const a = s.actor(p), q = this.P.get(p); if (!a || (q.mode === 'leap' && !noted) || q.mode === 'gone' || !a.root.visible || (q.mode === 'win' && this.alone)) return false; let deep = crown(s.w, a, this.big, v, q, dt); if (q.load && q.load.parent) { /* with something on the head: right over that */ const c = s.w.camera.matrixWorld.elements, M = q.load.matrixWorld.elements, B = q.box, X = this.big, r = 0.5 * X * (B.w * Math.abs(c[4]) + B.h * Math.abs(c[5]) + B.d * Math.abs(c[6])) + 0.1, x = M[12] + c[4] * r, y = M[13] + (B.y + B.h / 2) * X + c[5] * r, z = M[14] + c[6] * r, up = (x - v.x) * c[4] + (y - v.y) * c[5] + (z - v.z) * c[6]; if (up > 0) { v.set(x, y, z); deep += up; } } /* whoever is out and sits outside the picture has no name floating at its edge */ if (q.mode === 'sit') { if (this.o.hidden) return false; /* their seats are behind leaves */ const at = s.w.project(v); if (at.y > 985 || at.y < 235) return false; } return deep; });
    s.every((dt, t) => this.frame(dt, t));
  }
  /** everybody bigger or smaller, their rings with them. For arenas that have to be seen whole */
  grow(size) { this.big = size; for (const q of this.P.values()) q.g.scale.setScalar(Math.max(1, size / 1.55)); return this; }
  act(p, q, name, o) { if (q.clip === name && !(o && o.speed)) return; q.clip = name; const a = this.s.actor(p); if (a) a.play(name, o); }
  /** The camera comes gently closer while those still in are close together. Everybody's feet, head and plate stay between the panels at the top and the bottom edge.
   *  shot: the whole arena; list(): bodies (they have a p) and {x, z} of whatever else has to be seen ({x, y, z}: a place where a head could be; {x, z, who}: a player whose head needs no looking after, because the places do); near: how close at most (1 = never closer); lean: how far it goes along with the players themselves, 0 … 1 */
  follow(shot, list, near = 0.62, lean = 0) {
    const L = shot.look, dy = shot.pos[1] - L[1], dz = shot.pos[2] - L[2], far = Math.hypot(dy, dz), ny = dy / far, nz = dz / far, tan = Math.tan(shot.fov * PI / 360), W = far * tan * 16 / 9, H = far * tan / ny, c = { k: 1, x: 0, z: 0 }, v = { k: 0, x: 0, z: 0 }, at = { x: 0, z: 0 }; let calm = 1; /* how close it may be by now */ this.eye = c;
    let up = 0, under = 0; const tall = (p, dt) => { const q = this.P.get(p), y = (q.load ? 4.5 : 3.1) * Math.max(1, this.big / 1.55); return (q.tall = q.tall ? q.tall + (y - q.tall) * (1 - Math.exp(-dt * 2.5)) : y); }, /* somebody gets a thing on the head: no jump */ sees = (k, x, y, z, low, high) => { const lx = x - L[0] - at.x, ly = y - L[1], lz = z - L[2] - at.z, D = (far * k - ly * ny - lz * nz) * tan, v = (ly * nz - lz * ny) / D; up = Math.min(up, high - v); under = Math.min(under, v - low); return Math.abs(lx / D) < 1.6 && v < high && v > low; };
    this.s.every((dt) => {
      if (this.over || !this.eye) return; const l = this.solo ? [] : list().map((b) => (b.p ? { p: b.p, x: b.x + (b.vx || 0) * 0.45, z: b.z + (b.vz || 0) * 0.45, y: tall(b.p, dt) } : b)), /* where they will be when the camera gets there */ down = (this.w._fr ? this.w._fr[1] : 0) / 540, low = -0.94 + down, high = 0.44 + down; let k = 1; at.x = at.z = 0;
      const slow = () => { calm = Math.max(k, calm - dt * 0.07); }; if (!l.length) slow(); else { let x0 = 99, x1 = -99; for (const b of l) { x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x); }
        const who = l.filter((b) => b.p || b.who), mid = who.reduce((v, b) => v + b.x / who.length, 0) * lean + (x0 + x1) / 2 * (1 - (who.length ? lean : 0)), all = (q) => { let ok = true; up = under = 9; for (const b of l) if (!(b.p ? sees(q, b.x, 0, b.z + 0.8, low, high) & sees(q, b.x, b.y, b.z, low, high) : b.y ? sees(q, b.x, b.y, b.z, low, high + 0.12) : sees(q, b.x, 0, b.z, low - 0.03, high + 0.14))) ok = false; return ok; };
        // as far to the back or the front as it takes to have the same room at the top and at the bottom
        const fits = (q) => { const mx = W * (1 - q), mz = H * (1 - q); at.x = lim(mid - L[0], mx); let a = -mz, b = mz; for (let i = 0; i < 7; i++) { at.z = (a + b) / 2; all(q); if (up > under) a = at.z; else b = at.z; } return all(q); };
        if (fits(near)) k = near; else { let a = near, b = 1; for (let i = 0; i < 6; i++) { const q = (a + b) / 2; if (fits(q)) b = q; else a = q; } k = b; } slow(); fits(calm); }
      // back in good time, closer only at a walking pace: the picture never lurches. Soft springs, so that no move starts with a jerk
      for (let h = Math.min(dt, 0.25); h > 0; h -= 0.02) { const d = Math.min(h, 0.02); for (const [n, to, w] of [['k', calm, 4], ['x', at.x, 2.6], ['z', at.z, 2.6]]) { v[n] += ((to - c[n]) * w * w - v[n] * 2 * w) * d; c[n] += v[n] * d; } }
      const lx = L[0] + c.x, lz = L[2] + c.z; this.w.shot({ pos: [lx, L[1] + dy * c.k, lz + dz * c.k], look: [lx, L[1], lz], fov: shot.fov }, 0);
    }); return this;
  }
  shout(p) { this.tags.shout(p); }
  play(ms) { this.tags.rest(ms); for (const [p, q] of this.P) { this.tags.of(p).dim = false; q.still = 0; } return this; }
  /** everybody's name again for a moment */
  names(ms) { this.tags.all(ms); }
  /** just scored: that name again */
  call(p, ms) { this.tags.call(p, ms); }
  note(p, text, ms, at) { this.tags.note(p, text, ms, at); }
  phew(p) { this.face(p, 'shock', 800); this.say(p, 'phew', 0.45); this.tags.shout(p); }
  only(p) { this.solo = p; }
  spot(p) { const q = this.P.get(p); return { x: q.sx || 0, z: q.sz || 0 }; }
  /** where the hand that throws is right now, or null */
  hand(p, v) { const a = this.s.actor(p), h = a && a.root.visible && a.body && a.body.joints && a.body.joints.handR; return h && h.getWorldPosition ? h.getWorldPosition(v) : null; }
  hop(p) { this.P.get(p).hop = 0; }
  squash(p, k = 0.26) { this.P.get(p).sq = k; }
  say(p, name, vol = 0.45) { const a = this.s.actor(p); this.s.ctx.sfx(name, { player: p.look, vol, pan: a ? a.root.position.x / 10 : 0 }); }
  react(p, clip) { if (clip === 'push') this.say(p, 'effort', 0.35); const a = this.s.actor(p); if (a) a.react(clip); }
  face(p, mood, ms = 900) { const a = this.s.actor(p), q = this.P.get(p); if (!a) return; a.face(mood); const n = (q.mood = (q.mood || 0) + 1); if (ms) this.s.later(ms, () => { if (q.mood === n) a.face('idle'); }); }
  /** a blow. o: where it lands (x, z), which way it sends them (dx, dz), k: how hard (1 = a shove) */
  hit(p, by, o) {
    this.say(p, 'ouch'); this.squash(p, 0.27); this.face(p, 'shock'); if (by && by !== p) this.face(by, 'smug'); if (!o) return; const k = o.k || 1, A = this.s.air, l = Math.hypot(o.dx || 0, o.dz || 0) || 1, dx = (o.dx || 0) / l, dz = (o.dz || 0) / l;
    A.flash(V(o.x, 1.05, o.z), 1.9 + 0.7 * k, '#ffc46a', 0.17); A.puff({ at: V(o.x + dx * 0.5, 0, o.z + dz * 0.5), n: Math.round(3 + 2 * k), v: [dx * 2.6, 0.5, dz * 2.6], s: 1.1, size: 0.62, color: this.ground(p) });
  }
  ground(p) { const g = this.o.ground; return typeof g === 'function' ? g(p) : g; }
  /** something heavy comes down here: dust runs out over the ground */
  land(x, z, k = 1, p = null) { const c = this.ground(p); this.s.air.ring({ x, y: 0.02, z }, 1.9 + 1.3 * k, [].concat(c || '#d9ccb0')[0], 0.3); for (let i = 0; i < 6; i++) { const q = i * 1.047 + 0.4; this.s.air.puff({ at: { x: x + Math.cos(q) * 0.4, y: 0, z: z + Math.sin(q) * 0.4 }, n: 1, v: [Math.cos(q) * 3 * k, 0.4, Math.sin(q) * 3 * k], s: 0.4, size: 0.42 + 0.16 * k, color: c }); } }
  /** just back in: a second ring closes round them while nobody can touch them */
  guard(p, ms) { const q = this.P.get(p); q.guard = q.guard0 = ms / 1000; if (!q.halo) { q.halo = mark('mark', 0xfaf6ee, 0.9); this.root.add(q.halo); } if (!ms) q.halo.visible = false; }
  /** hang a thing over somebody's head (null = nothing) */
  carry(p, obj, y = 1.55) { const q = this.P.get(p), a = this.s.actor(p); if (q.load && q.load.parent) q.load.parent.remove(q.load); q.load = obj || null; if (obj && a) { obj.position.set(0, 0, 0); obj.updateMatrixWorld(true); BOX.setFromObject(obj); q.box = { y: BOX.min.y, w: BOX.max.x - BOX.min.x, h: BOX.max.y - BOX.min.y, d: BOX.max.z - BOX.min.z }; obj.position.set(0, y + ((a.body && a.body.tall) || 0), 0); a.root.add(obj); } /* above tall hair, not in it */ }
  frame(dt, t) {
    this.dt = dt; this.now = t;
    for (const [p, q] of this.P) {
      const a = this.s.actor(p); q.t += dt; q.hop += dt; q.dust -= dt; if (q.guard > 0) { q.guard -= dt; const u = Math.max(0, q.guard / q.guard0); q.halo.visible = q.guard > 0 && q.mode === 'on' && !this.over; q.halo.position.set(q.g.position.x, 0.031, q.g.position.z); q.halo.scale.setScalar((0.66 + 0.7 * u) * Math.max(1, this.big / 1.55)); q.halo.material.opacity = 0.35 + 0.6 * Math.min(1, u * 3); }
      if (!q.held) for (let h = dt; h > 0; h -= 0.01) { const k = Math.min(h, 0.01); q.sv += (-q.sq * 300 - q.sv * 17) * k; q.sq += q.sv * k; q.lv += (-q.lf * 230 - q.lv * 15) * k; q.lf += q.lv * k; q.lw += (-q.ls * 230 - q.lw * 15) * k; q.ls += q.lw * k; } if (!a) continue; const y = lim(q.sq, 0.3), B = this.big, z = q.mode === 'on' ? q.st : 0; a.root.scale.set(B * (1 + y * 0.5 - z * 0.35), B * (1 - y - z * 0.25), B * (1 + y * 0.5 + z));
      if (q.mode === 'leap') { const L = q.L, k = Math.min(1, q.t / L.s); a.root.position.set(L.x0 + (L.x1 - L.x0) * k, L.y0 + (L.y1 - L.y0) * (L.fall ? k * k : k) + Math.sin(k * PI) * L.up, L.z0 + (L.z1 - L.z0) * k); { const q0 = k * PI * 2 * L.spin, c = 0.62 * this.big; a.root.rotation.set(-q0, L.ry, 0); if (L.spin) { a.root.position.y += c * (1 - Math.cos(q0)); a.root.position.z += c * Math.sin(q0); } } /* head over heels round the middle, not round the feet */ if (k >= 1) { a.root.rotation.set(0, 0, 0); q.clip = ''; q.mode = L.then; q.sq = L.then === 'gone' ? 0 : 0.3; q.sv = 0; if (L.then !== 'gone' && Math.abs(L.y1) < 0.2) this.land(L.x1, L.z1, L.hard || 0.7, p); if (L.then === 'gone') a.root.visible = false; else if (L.then === 'sit') { this.act(p, q, 'idle'); a.face('angry'); this.tags.of(p).dim = true; } else { a.face('idle'); this.tags.call(p, 1500); } if (L.end) L.end(); } }
      else if (q.mode === 'sit') { a.root.position.y = q.sy + (this.o.bob ? Math.sin(t * 1.7 + q.i * 2) * this.o.bob : 0) + (q.hop < 0.36 ? Math.sin(q.hop / 0.36 * PI) * 0.4 : 0); a.root.rotation.y = q.sr + Math.sin(t * 0.9 + q.i) * 0.25; }
    }
  }
  /** draw somebody where the body is. y: height, tilt: lean */
  put(b, on = true, y = 0) {
    const p = b.p, q = this.P.get(p), a = this.s.actor(p), show = q.mode === 'on' && (!this.solo || this.solo === p || (!!this.solo.includes && this.solo.includes(p))); q.g.visible = show && on && !this.over; if (a && q.mode === 'on') a.root.visible = show; if (!show || !on || this.over) return; q.still = b.run < 0.08 && !b.stunned ? q.still + this.dt : 0; this.tags.need(p, q.still > 1.8);
    q.g.position.set(b.sx, 0, b.sz); q.g.rotation.y = b.sa; if (!a) return; const r = a.root, hop = q.hop < 0.36 ? Math.sin(q.hop / 0.36 * PI) * 0.35 : 0, w = this.weight(b, q, p); r.position.set(b.sx + w.x, y + hop, b.sz + w.z); const own = a.body && a.body.moves ? 0.45 : 1; /* a body that leans by itself needs less of ours */ r.rotation.set(lim(q.lf, 0.5) * own, b.sa + (b.stunned && !w.held && own === 1 ? Math.sin(b.stun * 26) * 0.5 : 0), lim(q.ls, 0.42) * own + (b.teeter ? Math.sin(q.t * 11) * 0.13 : 0));
    if (b.teeter && !b.stunned && b.run <= 0.1) this.act(p, q, 'balance', { fade: 0.08 }); else if (b.stunned) this.act(p, q, 'fall', { fade: 0.06 }); else if (b.run > 0.1) this.act(p, q, b.run * b.pace * b.speed < 2.2 ? 'walk' : 'run', { speed: Math.max(0.6, b.run * b.pace * b.speed / (b.run * b.pace * b.speed < 2.2 ? 1.7 : 4.2)), fade: 0.09 }); else this.act(p, q, 'idle', { fade: 0.14 });
  }
  /** what the last moment did to this body: lean and stretch come from the change of speed, dust from feet that lose their grip */
  weight(b, q, p) {
    const dt = Math.max(0.004, this.dt), held = b.held > 0, kv = Math.hypot(b.kx, b.kz); q.held = held; if (held) { const n = Math.sin(this.now * 95) * 0.055, l = kv || 1; return { held, x: b.kx / l * n, z: b.kz / l * n }; }
    const vx = b.vx + b.kx, vz = b.vz + b.kz, ax = vx - q.px, az = vz - q.pz, s = Math.sin(b.sa), c = Math.cos(b.sa); q.px = vx; q.pz = vz; if (Math.abs(ax) + Math.abs(az) < 30) { q.lv += lim(ax * s + az * c, 14) * 0.9; q.lw -= lim(ax * c - az * s, 14) * 0.7; }
    const along = kv > 0.1 ? (b.kx * s + b.kz * c) / kv : 0; q.st += ((along > 0.75 && !b.stunned ? Math.min(0.2, Math.max(0, kv - 2) * 0.03) : 0) - q.st) * Math.min(1, dt * 26);
    const run = b.run, wish = Math.hypot(b.wx, b.wy), A = this.s.air, foot = { x: b.sx, y: 0, z: b.sz }, color = this.ground(p);
    if (kv > 3.2) { if ((q.slide -= dt) <= 0) { q.slide = 0.045; A.puff({ at: foot, n: 1, v: [b.kx * 0.12, 0.35, b.kz * 0.12], s: 0.35, size: 0.52, color }); } }
    else if (q.dust <= 0 && b.steer !== false) {
      if (wish > 0.3 && run > 0.45 && b.vx * b.wx + b.vz * b.wy < 0) { q.dust = 0.3; A.puff({ at: { x: b.sx + b.vx * 0.05, y: 0, z: b.sz + b.vz * 0.05 }, n: 4, v: [b.vx * 0.45, 0.4, b.vz * 0.45], s: 0.5, size: 0.5, color }); }
      else if (wish > 0.4 && q.run < 0.3 && run >= 0.3) { q.dust = 0.35; A.puff({ at: foot, n: 3, v: [-b.wx * 1.5, 0.4, -b.wy * 1.5], s: 0.5, size: 0.42, color }); }
      else if (wish < 0.1 && q.run > 0.7 && run <= 0.7) { q.dust = 0.35; A.puff({ at: { x: b.sx + b.vx * 0.06, y: 0, z: b.sz + b.vz * 0.06 }, n: 2, v: [b.vx * 0.35, 0.3, b.vz * 0.35], s: 0.35, size: 0.4, color }); }
    }
    q.way += run * b.pace * b.speed * dt; if (q.way > 1.05) { q.way = 0; if (this.now - (this.trod || 0) > 0.085) { this.trod = this.now; this.s.ctx.sfx('foot' + (this.o.step || 'stone'), { player: p, vol: 0.26, pan: b.sx / 10 }); } }
    q.run = run; return { held, x: 0, z: 0 };
  }
  /** through the air. o: {x0 y0 z0 x1 y1 z1, s: seconds, up: height of the bow, spin: turns, fall: gathers speed, then: 'on' | 'sit' | 'gone', end} */
  leap(p, o) { const q = this.P.get(p), a = this.s.actor(p); this.carry(p, null); q.mode = 'leap'; q.t = 0; q.g.visible = false; q.L = { y0: 0, y1: 0, up: 0, spin: 0, ry: 0, s: 0.8, then: 'on', ...o }; q.clip = ''; if (a) { a.root.visible = true; a.root.position.set(q.L.x0, q.L.y0, q.L.z0); } this.act(p, q, 'fall', { fade: 0.05 }); if (a) a.face('shock'); }
  /** out: a high bow to a seat outside */
  fling(p, b) { const q = this.P.get(p), k = this.m.ps.length - this.m.alive.length, s = this.o.seat ? this.o.seat(k, q.i) : { x: 0, z: 0 }; Object.assign(q, { sx: s.x, sz: s.z, sy: s.y || 0, sr: s.ry || 0 }); this.leap(p, { x0: b.sx, z0: b.sz, x1: s.x, z1: s.z, y1: s.y || 0, s: 0.9, up: 3.6, spin: 1, then: 'sit' }); this.say(p, 'ouch', 0.6); this.land(b.sx, b.sz, 1, p); this.w.bump(0.16); }
  /** gone from sight until back() */
  hide(p) { const q = this.P.get(p), a = this.s.actor(p); q.mode = 'gone'; q.g.visible = false; if (a) a.root.visible = false; }
  back(p) { const q = this.P.get(p), a = this.s.actor(p); q.mode = 'on'; q.clip = ''; if (a) { a.root.visible = true; a.root.rotation.set(0, 0, 0); a.face('idle'); } this.tags.of(p).dim = false; this.tags.call(p, 1700); }
  sit(p, k) { const q = this.P.get(p), a = this.s.actor(p), s = this.o.seat(k, q.i); Object.assign(q, { mode: 'sit', sx: s.x, sz: s.z, sy: s.y || 0, sr: s.ry || 0, clip: '' }); this.tags.of(p).dim = true; if (a) { a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.position.set(s.x, s.y || 0, s.z); a.face('angry'); } this.act(p, q, 'idle'); }
  /** the end: everybody else sinks back, the camera goes to the winner. Several winners stand side by side */
  win(who, b) {
    tidy(this.m); const l = [].concat(who).filter(Boolean); this.over = true; this.alone = l.length === 1; /* the big sign says who it is */ this.tags.names(); for (const [p, q] of this.P) { q.g.visible = false; if (q.halo) q.halo.visible = false; if (!l.includes(p) && (q.mode === 'on' || q.mode === 'sit')) { const a = this.s.actor(p); if (a) a.face('sad'); this.act(p, q, 'sad'); } } if (!l.length) return;
    // a spot with nothing in the way: the leaves at the front edge would fill the picture, and nobody cheers inside a stone. One leap takes them there
    const rocks = this.o.rocks || [], half = 0.7 + (l.length - 1) * 0.85, at = { x: lim(b.sx, this.o.side || 99), z: Math.min(b.sz, this.o.front === undefined ? 1.2 : this.o.front) }; for (let i = 0; i < 12 && rocks.some((r) => Math.hypot(Math.max(0, Math.abs(r.x - at.x) - half + 0.7), r.z - at.z) < r.r + 0.8); i++) at.z -= 0.4;
    l.forEach((p, i) => { const a = this.s.actor(p), q = this.P.get(p); this.carry(p, null); if (!a) return; q.clip = ''; q.mode = 'win'; q.sq = -0.16; q.sv = 0; a.root.visible = true; a.root.rotation.set(0, 0, 0); const x = at.x + (i - (l.length - 1) / 2) * 1.7, r = a.root.position, x0 = b.sx + x - at.x, d = Math.hypot(x - x0, at.z - b.sz); if (d < 0.3) r.set(x, 0, at.z); else this.s.tween(300 + d * 60, (e, k) => r.set(x0 + (x - x0) * e, Math.sin(k * PI) * (0.5 + 0.12 * d), b.sz + (at.z - b.sz) * e), { end: () => this.land(x, at.z, 0.7, p) }); a.play('cheer').face('happy'); }); this.say(l[0], 'victory', 0.7);
    const wide = (1 + (l.length - 1) * 0.3) * (0.4 + 0.6 * this.big / 1.55), far = 8.2 * wide;
    // from the front, or from as little to the side as it takes to have no rock in front of them. Whoever stands in the way makes room
    const front = rocks;
    let side = 0, best = 1e9; for (const x of [0, 1.6, -1.6, 3.2, -3.2, 4.8, -4.8]) { const c = at.x * 0.86 + x; let k = Math.abs(x) * 0.02; for (const r of front) { const q = (r.z - at.z) / far; if (q > 0.02 && q < 1.05) k += Math.max(0, r.r * 1.25 + half * (1 - q) - Math.abs(r.x - (at.x + (c - at.x) * q))); } if (k < best - 1e-6) { best = k; side = x; } }
    this.room(l, at, half, at.x * 0.86 + side, at.z + far); const eye = 1.8 * this.big / 1.55; this.w.shot({ pos: [at.x * 0.86 + side, Math.max(0.9 + 5.2 * wide, this.big > 1.55 ? eye + 0.555 * far : 0), at.z + far], look: [at.x * 0.97, eye, at.z], fov: 29 }, 1200); // from further away it looks down a little more: the painted ground ends somewhere
  }
  /** those who stand between the camera and the winner run to a free place beside them, over a stone if there is one: no head without a body at the bottom of the picture. (cx, cz): the camera */
  room(l, at, half, cx, cz) {
    const far = Math.hypot(cx - at.x, cz - at.z), ux = (cx - at.x) / far, uz = (cz - at.z) / far, rocks = this.o.rocks || [], k = this.big / 1.55, on = [], edge = this.o.side ? this.o.side + 1.5 : 99; // u: towards the camera
    for (const [p, q] of this.P) { const a = this.s.actor(p); if (!a || !a.root.visible || q.mode !== 'on' || l.includes(p)) continue; const x = a.root.position.x, z = a.root.position.z, dx = x - at.x, dz = z - at.z; on.push({ p, q, a, x, z, near: dx * ux + dz * uz, off: dx * uz - dz * ux }); }
    const by = (o, dx, dz, t, r) => { const u = Math.max(0, Math.min(1, ((t.x - o.x) * dx + (t.z - o.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(t.x - o.x - dx * u, t.z - o.z - dz * u) < r; }; // is t on the way
    const stay = (o) => o.near < -1.4 * k || (o.near < 0.3 && Math.abs(o.off) > half + 0.6 * k) || (o.near > 0 && Math.abs(o.off) > 0.5 * (far - o.near) + 0.8), taken = on.filter(stay);
    for (const o of on.filter((x) => !stay(x)).sort((a, b) => Math.abs(b.off) - Math.abs(a.off))) {
      const s = o.off < 0 ? -1 : 1; let to = null; for (let i = 0; i < 12 && !to; i++) { const n = i % 6, g = (i < 6 ? s : -s) * (half + (0.95 + 0.6 * n) * k), b = 0.3 + 0.3 * n, c = { x: at.x + uz * g - ux * b, z: at.z - ux * g - uz * b }; if (Math.abs(c.x) < edge && !rocks.some((r) => Math.hypot(r.x - c.x, r.z - c.z) < r.r + 0.5 * k) && !taken.some((t) => Math.hypot(t.x - c.x, t.z - c.z) < 1.05 * k) && (n > 3 || !by(o, c.x - o.x, c.z - o.z, at, half))) to = c; }
      if (!to) continue; taken.push(to); const { p, q, a, x, z } = o, dx = to.x - x, dz = to.z - z, d = Math.hypot(dx, dz), ms = Math.min(1000, 180 + d * 165), over = rocks.some((r) => by(o, dx, dz, r, r.r + 0.3));
      a.root.rotation.set(0, Math.atan2(dx, dz), 0); this.act(p, q, 'run', { speed: lim(d / ms * 238, 1.9), fade: 0.09 }); this.s.tween(ms, (e, u) => a.root.position.set(x + dx * u, over ? Math.sin(u * PI) * 1.2 : 0, z + dz * u), { end: () => { if (q.mode !== 'on') return; a.root.rotation.y = Math.atan2(ux, uz) - 0.45 * Math.sign((to.x - at.x) * uz - (to.z - at.z) * ux); a.face('sad'); this.act(p, q, 'sad'); if (over) this.land(to.x, to.z, 0.6, p); } });
    }
  }
  done() { for (const p of this.m.ps) { this.carry(p, null); const a = this.s.actor(p); if (a) { a.quiet = false; a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.rotation.order = 'XYZ'; a.root.scale.setScalar(1); } } }
}
/** something thrown in a bow, with a mark where it comes down. c: {x0 z0 x1 z1 t up k}, t: 0 … 1 on its way, k: seconds that takes. from(troop): it stays in the hand until the arm is at the front and is quicker after that, so it comes down when it always did */
const HOLD = 0.12, HAND = new T.Vector3();
export class Throws {
  constructor(root, make) { this.root = root; this.make = make; }
  from(troop) { this.troop = troop; return this; }
  start(p, c) { c.p = p; c.mesh = this.make(p); c.mark = mark('mark', p.color); c.mark.position.set(c.x1, 0.03, c.z1); this.root.add(c.mesh, c.mark); this.fly(c); }
  fly(c) {
    const k = Math.min(1, c.t), h = this.troop && c.k ? Math.min(0.35, HOLD / c.k) : 0; if (h && !c.off) { const v = this.troop.hand(c.p, HAND); if (v) c.hand = [v.x, v.y, v.z]; if (k >= h) c.off = true; } const f = c.hand || [c.x0, 1.1, c.z0], q = k < h ? 0 : (k - h) / (1 - h);
    c.mesh.position.set(f[0] + (c.x1 - f[0]) * q, f[1] * (1 - q) + 0.1 * q + Math.sin(q * PI) * c.up, f[2] + (c.z1 - f[2]) * q); c.mesh.rotation.x += 0.12; const m = c.mark; m.scale.setScalar(1.45 - 0.45 * k); m.material.opacity = 0.35 + 0.6 * k; } // the ring closes as it comes down: a last chance to step aside
  end(c) { this.root.remove(c.mesh, c.mark); c.mark.material.dispose(); }
}
