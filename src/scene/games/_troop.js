// The monkeys of a walking game seen from above: a dark disc with a light rim under everybody (it shows on any floor), a pointer to the way they face, a name in their colour,
// a body that runs, stumbles and squashes, and what happens to those who are out. All five are drawn exactly alike, so nobody has it easier to find theirs.
//   const T5 = new Troop(show, m, { seat: (nth out) => ({x, z, y, ry}), arrow: true })     then every frame: T5.put(body, on)
//   T5.fling(p, body) flies to its seat · T5.hide(p) · T5.hop(p) · T5.hit(p, by) · T5.win(p, body) · T5.only(p | [p, q] | null) · T5.carry(p, object | null) · T5.done()
import { T } from './_craft.js';
import { Tags } from './_tags.js';
const PI = Math.PI, flat = (c, a = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, toneMapped: false });
let GEO = null; const shapes = () => { if (GEO) return GEO; const aim = new T.Shape(); aim.moveTo(0, 0.24); aim.lineTo(0.32, 0); aim.lineTo(0, -0.24); aim.closePath(); GEO = { ring: new T.RingGeometry(0.6, 0.7, 48), disc: new T.CircleGeometry(0.6, 40), mark: new T.RingGeometry(1.14, 1.28, 48), aim: new T.ShapeGeometry(aim) }; for (const k in GEO) { GEO[k].rotateX(-PI / 2); GEO[k].userData.shared = true; } GEO.aim.rotateY(-PI / 2); return GEO; };
/** a flat mark on the floor: 'ring' | 'mark' (bigger) | 'disc' */
export const mark = (kind, color, a = 0.9) => { const x = new T.Mesh(shapes()[kind], flat(color, a)); x.renderOrder = 3; x.position.y = 0.03; return x; };

export class Troop {
  constructor(s, m, o = {}) {
    this.s = s; this.m = m; this.w = s.w; this.o = o; this.big = o.size || 1.55; this.root = this.w.add(new T.Group()); this.solo = null; this.over = false; const G = shapes();
    this.P = new Map(m.ps.map((p, i) => { const g = new T.Group(), a = new T.Mesh(G.disc, flat(0x14110d, 0.42)), b = new T.Mesh(G.ring, flat(0xfaf6ee, 0.95)), c = new T.Mesh(G.aim, flat(0xfaf6ee, 0.95)); a.renderOrder = 2; b.renderOrder = c.renderOrder = 3; a.position.y = 0.02; b.position.y = c.position.y = 0.025; c.position.z = 0.82; c.visible = o.arrow !== false; g.add(a, b, c); this.root.add(g); return [p, { i, g, ring: b, mode: 'on', sq: 0, sv: 0, hop: 9, t: 0, clip: '', y: 0 }]; }));
    for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = true; a.lookAt(null).play('idle').face('idle'); a.root.scale.setScalar(this.big); } }
    this.tags = new Tags(s, m.ps, (p, v) => { const a = s.actor(p), q = this.P.get(p); if (!a || q.mode === 'leap' || q.mode === 'gone' || !a.root.visible) return false; const r = a.root.position; v.set(r.x, r.y + 1.56 * this.big + (q.load ? 1.05 : 0), r.z); /* whoever is out and sits outside the picture has no name floating at its edge */ if (q.mode === 'sit') { const at = s.w.project(v); if (at.y > 985 || at.y < 235) return false; } return true; });
    s.every((dt, t) => this.frame(dt, t));
  }
  act(p, q, name, o) { if (q.clip === name && !(o && o.speed)) return; q.clip = name; const a = this.s.actor(p); if (a) a.play(name, o); }
  /** The camera comes gently closer when those still in are close together, and always keeps every one of them in the picture with room to spare.
   *  shot: the whole arena; list(): [{x, z}] everything that has to be seen; near: how close at most (1 = never closer) */
  follow(shot, list, near = 0.68) { const L = shot.look, d = [shot.pos[0] - L[0], shot.pos[1] - L[1], shot.pos[2] - L[2]], far = Math.hypot(...d), up = d[1] / far, H = far * Math.tan(shot.fov * PI / 360), W = H * 16 / 9, c = { k: 1, x: 0, z: 0 }; this.eye = c;
    this.s.every((dt) => {
      if (this.over || !this.eye) return; const l = this.solo ? [] : list(); let k = 1, x = 0, z = 0; if (l.length) { let x0 = 99, x1 = -99, z0 = 99, z1 = -99; for (const b of l) { x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x); z0 = Math.min(z0, b.z); z1 = Math.max(z1, b.z); } k = Math.min(1, Math.max(near, ((x1 - x0) / 2 + 2.4) / W, ((z1 - z0) / 2 * up + 2.9) / H)); x = (x0 + x1) / 2; z = (z0 + z1) / 2; }
      const f = 1 - Math.exp(-dt / (k > c.k ? 0.3 : 1.3)), g = 1 - Math.exp(-dt / 0.7), mx = W * (1 - k), mz = H * (1 - k) / up; c.k += (k - c.k) * f; c.x += (Math.max(-mx, Math.min(mx, x - L[0])) - c.x) * g; c.z += (Math.max(-mz, Math.min(mz, z - L[2])) - c.z) * g;
      const lx = L[0] + c.x, lz = L[2] + c.z; this.w.shot({ pos: [lx + d[0] * c.k, L[1] + d[1] * c.k, lz + d[2] * c.k], look: [lx, L[1], lz], fov: shot.fov }, 0);
    }); return this; }
  shout(p) { this.tags.shout(p); }
  only(p) { this.solo = p; }
  spot(p) { const q = this.P.get(p); return { x: q.sx || 0, z: q.sz || 0 }; }
  hop(p) { this.P.get(p).hop = 0; }
  squash(p, k = 0.26) { this.P.get(p).sq = k; }
  say(p, name, vol = 0.45) { this.s.ctx.sfx(name, { player: p.look, vol }); }
  react(p, clip) { if (clip === 'push') this.say(p, 'effort', 0.35); const a = this.s.actor(p); if (a) a.react(clip); }
  face(p, mood, ms = 900) { const a = this.s.actor(p), q = this.P.get(p); if (!a) return; a.face(mood); const n = (q.mood = (q.mood || 0) + 1); if (ms) this.s.later(ms, () => { if (q.mood === n) a.face('idle'); }); }
  hit(p, by) { this.say(p, 'ouch'); this.squash(p); this.face(p, 'shock'); if (by && by !== p) this.face(by, 'smug'); this.w.bump(0.1); }
  /** hang a thing over somebody's head (null = nothing) */
  carry(p, obj, y = 1.55) { const q = this.P.get(p), a = this.s.actor(p); if (q.load && q.load.parent) q.load.parent.remove(q.load); q.load = obj || null; if (obj && a) { obj.position.set(0, y, 0); a.root.add(obj); } }
  frame(dt, t) {
    for (const [p, q] of this.P) {
      const a = this.s.actor(p); q.t += dt; q.hop += dt; for (let h = dt; h > 0; h -= 0.01) { const k = Math.min(h, 0.01); q.sv += (-q.sq * 300 - q.sv * 17) * k; q.sq += q.sv * k; } if (!a) continue; const y = Math.max(-0.3, Math.min(0.3, q.sq)), B = this.big; a.root.scale.set(B * (1 + y * 0.5), B * (1 - y), B * (1 + y * 0.5));
      if (q.mode === 'leap') { const L = q.L, k = Math.min(1, q.t / L.s); a.root.position.set(L.x0 + (L.x1 - L.x0) * k, L.y0 + (L.y1 - L.y0) * (L.fall ? k * k : k) + Math.sin(k * PI) * L.up, L.z0 + (L.z1 - L.z0) * k); a.root.rotation.set(-k * PI * 2 * L.spin, L.ry, 0); if (k >= 1) { a.root.rotation.set(0, 0, 0); q.clip = ''; q.mode = L.then; q.sq = L.then === 'gone' ? 0 : 0.28; if (L.then === 'gone') a.root.visible = false; else if (L.then === 'sit') { this.act(p, q, 'idle'); a.face('angry'); } else a.face('idle'); if (L.end) L.end(); } }
      else if (q.mode === 'sit') { a.root.position.y = q.sy + (this.o.bob ? Math.sin(t * 1.7 + q.i * 2) * this.o.bob : 0) + (q.hop < 0.36 ? Math.sin(q.hop / 0.36 * PI) * 0.4 : 0); a.root.rotation.y = q.sr + Math.sin(t * 0.9 + q.i) * 0.25; }
    }
  }
  /** draw somebody where the body is. y: height, tilt: lean */
  put(b, on = true, y = 0) {
    const p = b.p, q = this.P.get(p), a = this.s.actor(p), show = q.mode === 'on' && (!this.solo || this.solo === p || (!!this.solo.includes && this.solo.includes(p))); q.g.visible = show && on && !this.over; if (a && q.mode === 'on') a.root.visible = show; if (!show || !on || this.over) return;
    q.g.position.set(b.sx, 0, b.sz); q.g.rotation.y = b.sa; if (!a) return; const r = a.root, hop = q.hop < 0.36 ? Math.sin(q.hop / 0.36 * PI) * 0.35 : 0; r.position.set(b.sx, y + hop, b.sz); r.rotation.y = b.sa + (b.stunned ? Math.sin(b.stun * 26) * 0.5 : 0);
    if (b.stunned) this.act(p, q, 'fall', { fade: 0.06 }); else if (b.run > 0.1) this.act(p, q, b.run * b.pace * b.speed < 2.2 ? 'walk' : 'run', { speed: Math.max(0.6, b.run * b.pace * b.speed / (b.run * b.pace * b.speed < 2.2 ? 1.7 : 4.2)), fade: 0.09 }); else this.act(p, q, 'idle', { fade: 0.14 });
  }
  /** through the air. o: {x0 y0 z0 x1 y1 z1, s: seconds, up: height of the bow, spin: turns, fall: gathers speed, then: 'on' | 'sit' | 'gone', end} */
  leap(p, o) { const q = this.P.get(p), a = this.s.actor(p); this.carry(p, null); q.mode = 'leap'; q.t = 0; q.g.visible = false; q.L = { y0: 0, y1: 0, up: 0, spin: 0, ry: 0, s: 0.8, then: 'on', ...o }; q.clip = ''; if (a) { a.root.visible = true; a.root.position.set(q.L.x0, q.L.y0, q.L.z0); } this.act(p, q, 'fall', { fade: 0.05 }); if (a) a.face('shock'); }
  /** out: a high bow to a seat outside */
  fling(p, b) { const q = this.P.get(p), k = this.m.ps.length - this.m.alive.length, s = this.o.seat ? this.o.seat(k, q.i) : { x: 0, z: 0 }; Object.assign(q, { sx: s.x, sz: s.z, sy: s.y || 0, sr: s.ry || 0 }); this.leap(p, { x0: b.sx, z0: b.sz, x1: s.x, z1: s.z, y1: s.y || 0, s: 0.9, up: 3.6, spin: 1, then: 'sit' }); this.say(p, 'ouch', 0.6); this.w.bump(0.16); }
  /** gone from sight until back() */
  hide(p) { const q = this.P.get(p), a = this.s.actor(p); q.mode = 'gone'; q.g.visible = false; if (a) a.root.visible = false; }
  back(p) { const q = this.P.get(p), a = this.s.actor(p); q.mode = 'on'; q.clip = ''; if (a) { a.root.visible = true; a.root.rotation.set(0, 0, 0); a.face('idle'); } }
  sit(p, k) { const q = this.P.get(p), a = this.s.actor(p), s = this.o.seat(k, q.i); Object.assign(q, { mode: 'sit', sx: s.x, sz: s.z, sy: s.y || 0, sr: s.ry || 0, clip: '' }); if (a) { a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.position.set(s.x, s.y || 0, s.z); a.face('angry'); } this.act(p, q, 'idle'); }
  win(p, b) { this.over = true; const a = this.s.actor(p), q = this.P.get(p); this.carry(p, null); if (!a) return; q.clip = ''; q.mode = 'win'; a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.position.set(b.sx, 0, b.sz); a.play('cheer').face('happy'); this.say(p, 'triumph', 0.6); this.w.shot({ pos: [b.sx * 0.7, 7.2, b.sz + 7.4], look: [b.sx * 0.92, 0.7, b.sz], fov: 34 }, 1100); }
  done() { for (const p of this.m.ps) { this.carry(p, null); const a = this.s.actor(p); if (a) { a.quiet = false; a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); } } }
}
/** something thrown in a bow, with a mark where it comes down. c: {x0 z0 x1 z1 t up} */
export class Throws {
  constructor(root, make) { this.root = root; this.make = make; }
  start(p, c) { c.mesh = this.make(p); c.mark = mark('mark', p.color); c.mark.position.set(c.x1, 0.03, c.z1); this.root.add(c.mesh, c.mark); this.fly(c); }
  fly(c) { const k = Math.min(1, c.t); c.mesh.position.set(c.x0 + (c.x1 - c.x0) * k, 1.0 * (1 - k) + Math.sin(k * PI) * c.up + 0.1, c.z0 + (c.z1 - c.z0) * k); c.mesh.rotation.x += 0.12; }
  end(c) { this.root.remove(c.mesh, c.mark); c.mark.material.dispose(); }
}
