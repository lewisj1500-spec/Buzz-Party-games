// Someone on the big screen. Builders in ./cast give them a body on the shared rig; clips.js gives them movement.
import * as T from './vendor/three.js';
import { makeRig } from './rig.js';
import { CLIPS } from './clips.js';

const E3 = new T.Euler(), Q = new T.Quaternion();
/** plain body used until a real builder is there */
export function placeholderBody(look, col) {
  const rig = makeRig(), m = new T.MeshStandardMaterial({ color: col, roughness: 0.45 }), d = new T.MeshStandardMaterial({ color: 0x222233 }), J = rig.joints;
  const cap = (j, r, l, y, mat = m) => { const x = new T.Mesh(new T.CapsuleGeometry(r, l, 4, 10), mat); x.position.y = y; x.castShadow = true; J[j].add(x); return x; };
  cap('spine', 0.2, 0.25, 0.14); for (const k of ['L', 'R']) { cap('arm' + k, 0.06, 0.2, -0.13); cap('fore' + k, 0.055, 0.2, -0.13); cap('leg' + k, 0.08, 0.2, -0.14); cap('shin' + k, 0.07, 0.2, -0.14); const e = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), d); e.position.set(k === 'L' ? 0.11 : -0.11, 0.24, 0.24); J.head.add(e); }
  const h = new T.Mesh(new T.SphereGeometry(0.28, 20, 16), m); h.position.y = 0.2; h.castShadow = true; J.head.add(h);
  return { ...rig, face() {} };
}
export class Actor {
  /** body: {root, joints, rest, face(mood), update?(dt, t), dispose?()} */
  constructor(world, body, p) {
    this.world = world; this.p = p || null; this.root = new T.Group(); this.body = null; this.setBody(body);
    this.base = this._st('idle', {}); this.prev = null; this.fade = 1; this.shot = null; this.mood = 'idle'; this._m = ''; this.look = null; this.mv = null; this.awake = true;
  }
  setBody(body) { if (this.body) { this.root.remove(this.body.root); if (this.body.dispose) this.body.dispose(); } this.body = body; this._m = ''; this.root.add(body.root); return this; }
  _st(name, o) { const c = CLIPS[name] || (console.warn('no clip ' + name), CLIPS.idle); return { name, c, t: 0, speed: o.speed || 1, o }; }
  /** base movement, loops (or holds its last frame) until the next play(). o: {speed, fade seconds, from seconds} */
  play(name, o = {}) { if (this.base.name === name && !o.restart && this.base.c.loop) { this.base.speed = o.speed || 1; return this; } this.prev = this.base; this.fade = 0; this.fadeT = o.fade === undefined ? 0.18 : o.fade; this.base = this._st(name, o); this.base.t = o.from || 0; return this; }
  /** one-shot on top of the base movement, e.g. react('press'). Then falls back by itself. */
  react(name, o = {}) { this.shot = this._st(name, o); this.shot.len = o.len || this.shot.c.len || 1; return this; }
  face(mood) { this.mood = mood; return this; }
  /** turn the head to a point (Vector3), an actor, or null */
  lookAt(v) { this.look = v || null; return this; }
  /** put at a world point; ry = facing (0 = audience) */
  put(v, ry) { this.root.position.copy(v); if (ry !== undefined) this.root.rotation.y = ry; this.mv = null; return this; }
  /** travel to a point in ms of show time. o: {arc: height of a hop, ry, ease: 'linear'|'in'|'out'|'inout', spin: turns} → promise */
  go(v, ms = 600, o = {}) { if (this.mv) this.mv.done(); return new Promise((done) => { this.mv = { a: this.root.position.clone(), b: v.clone(), r0: this.root.rotation.y, r1: o.ry === undefined ? this.root.rotation.y : o.ry, t: 0, ms, o, done }; if (!this.world.on) { this.put(v, o.ry); done(); } }); }
  /** hold a prop: hold(object3D, 'R'|'L'|'head'), hold(null, 'R') lets go. Returns the old one */
  hold(obj, k = 'R') { const j = this.body.joints[k === 'head' ? 'head' : 'hand' + k]; const old = j.userData.held; if (old) { j.remove(old); if (this.world && this.world._gone) this.world._gone.add(old); } j.userData.held = obj || null; if (obj) j.add(obj); return old; }
  /** screen position above the head on the 1920x1080 board */
  top(dy = 0.35) { const v = new T.Vector3(); this.body.joints.head.getWorldPosition(v); v.y += dy; return this.world.project(v); }
  update(dt, t) {
    const m = this.mv; if (m) { m.t += dt * 1000; const k = Math.min(1, m.t / m.ms), e = m.o.ease === 'linear' ? k : m.o.ease === 'in' ? k * k : m.o.ease === 'out' ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k); this.root.position.lerpVectors(m.a, m.b, e); if (m.o.arc) this.root.position.y += Math.sin(k * Math.PI) * m.o.arc; this.root.rotation.y = m.r0 + (m.r1 - m.r0) * e + (m.o.spin || 0) * e * Math.PI * 2; if (k >= 1) { this.root.rotation.y = m.r1; this.mv = null; m.done(); } }
    const pose = {}; let mood = null;
    const put = (st, w) => { if (w <= 0) return; const P = (j, x = 0, y = 0, z = 0) => { const q = pose[j] || (pose[j] = [0, 0, 0, 0, 0, 0]); q[0] += x * w; q[1] += y * w; q[2] += z * w; }; P.move = (j, x, y, z) => { const q = pose[j] || (pose[j] = [0, 0, 0, 0, 0, 0]); q[3] += x * w; q[4] += y * w; q[5] += z * w; }; P.face = (f) => { if (w >= 0.5) mood = f; }; P.o = st.o; const len = st.c.len; st.c.f(st.c.loop || !len ? st.t : Math.min(st.t, len), P); };
    this.base.t += dt * this.base.speed; if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt / Math.max(0.01, this.fadeT)); if (this.prev) this.prev.t += dt * this.prev.speed; }
    let sw = 0; if (this.shot) { const x = this.shot; x.t += dt * x.speed; sw = Math.min(1, x.t / 0.07, Math.max(0, (x.len - x.t) / 0.12)); if (x.t >= x.len) { this.shot = null; sw = 0; } }
    if (this.prev && this.fade < 1) put(this.prev, (1 - this.fade) * (1 - sw)); put(this.base, (this.fade < 1 && this.prev ? this.fade : 1) * (1 - sw)); if (this.shot) put(this.shot, sw);
    if (this.look) { const v = this.look.root ? this.look.root.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 1.2, 0)) : this.look.clone(); const h = this.body.joints.neck.getWorldPosition(new T.Vector3()); v.sub(h); const yaw = Math.atan2(v.x, v.z) - this.root.rotation.y, q = pose.neck || (pose.neck = [0, 0, 0, 0, 0, 0]); q[1] += Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(yaw), Math.cos(yaw)))) * 0.8; q[0] += Math.max(-0.6, Math.min(0.6, -Math.atan2(v.y, Math.hypot(v.x, v.z)))) * 0.7; }
    for (const n in this.body.joints) { const j = this.body.joints[n], r = this.body.rest[n], q = pose[n]; if (q) { j.quaternion.setFromEuler(E3.set(q[0], q[1], q[2])); j.position.set(r.x + q[3], r.y + q[4], r.z + q[5]); } else { j.quaternion.copy(Q); j.position.copy(r); } }
    const f = mood || this.mood; if (f !== this._m) { this._m = f; this.body.face(f); } if (this.body.update) this.body.update(dt, t);
  }
}
