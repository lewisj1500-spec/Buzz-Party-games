// Someone on the big screen. Builders in ./cast give them a body on the shared rig; clips.js gives them movement.
import * as T from './vendor/three.js';
import { makeRig } from './rig.js';
import { CLIPS } from './clips.js';

/** how far a leap has come at k (0 to 1) of its s seconds: the first instant is a push with the legs, nobody is in full flight at once. It lands when it would have */ export const pushOff = (k, s) => { const r = Math.min(0.3, 0.09 / s); return (k < r ? k * k / (2 * r) : k - r / 2) / (1 - r / 2); };
/** the same, and just as gently at the beginning */ const stroll = (k, r) => (k < r ? k * k / (2 * r) : k > 1 - r ? 1 - r - (1 - k) * (1 - k) / (2 * r) : k - r / 2) / (1 - r);
/** at a steady pace, and slower and slower over the last part r of the time */ const arrive = (k, r) => (k < 1 - r ? k : k - (k - 1 + r) * (k - 1 + r) / (2 * r)) / (1 - r / 2);

const E3 = new T.Euler(), Q = new T.Quaternion(), A1 = new T.Quaternion(), A2 = new T.Quaternion(), W = new T.Vector3();
/** the turn from quaternion b to a, the short way round, as an axis times an angle */
const turnOf = (a, b, out) => { A1.copy(b).invert().premultiply(a); if (A1.w < 0) A1.set(-A1.x, -A1.y, -A1.z, -A1.w); const n = Math.hypot(A1.x, A1.y, A1.z); return n < 1e-6 ? out.set(0, 0, 0) : out.set(A1.x, A1.y, A1.z).multiplyScalar(2 * Math.atan2(n, A1.w) / n); };
/** how each part comes along when a movement changes: [how long it takes, how early it sets off (1: hesitates, 2: at once), how far it swings past and comes back]. Hips lead, then the chest; head and hands arrive last. Arms do not swing past: a hand may be on its way to a chin */
const LAG = { hips: [0.85, 1.9, 0.05], spine: [0.95, 1.7, 0.07], chest: [1.05, 1.5, 0.08], neck: [1.2, 1.25, 0.09], head: [1.35, 1.1, 0.11], clav: [1.05, 1.4, 0.1], arm: [1.1, 1.35, 0], fore: [1.25, 1.2, 0], hand: [1.45, 1.05, 0] }, LEG = [0.9, 1.5, 0];
/**
 * Joins one movement to the next. Whatever the joints were doing when the change came (halfway through another change too) is where the new movement starts from, with the speed they had;
 * the difference then fades away: quick to leave, slow to settle. joints: {name: Object3D}; only: names whose position counts as well.
 */
export class Joiner {
  constructor(joints, moved) { this.J = Object.entries(joints).map(([n, j]) => ({ j, l: LAG[n.replace(/[LR]$/, '')] || LEG, quick: /^(arm|fore|hand)R$/.test(n), p: !moved || moved.includes(n), q1: new T.Quaternion(), q2: new T.Quaternion(), p1: new T.Vector3(), p2: new T.Vector3(), r: new T.Vector3(), rv: new T.Vector3(), o: new T.Vector3(), ov: new T.Vector3() })); this.seen = 0; this.T = 0; this.t = 0; this.want = 0; this.rest = 0; this.T2 = 0; this.dt = 0.016; }
  /** the movement changes with the next picture; take T seconds over it. rest: longer for everything but the right arm (a slap on the button is quick, the body follows) */
  cut(T, rest = T) { if (T < 0.002) { this.snap = true; this.hard = 3; } /* no transition at all, whatever else was asked for; hard: for so many pictures the eyes do not travel either (people.js) */ this.want = Math.max(this.want, T); this.rest = Math.max(this.rest, rest); }
  /** call when the joints have their new pose */
  apply(dt) {
    if (dt <= 0) dt = 1e-4; const fresh = this.want > 0 && this.seen > 1; if (this.snap) this.want = this.rest = 1e-4; this.snap = false; if (fresh) { this.T = this.want; this.T2 = this.rest; this.t = 0; } this.want = this.rest = 0; this.t += dt;
    for (const x of this.J) {
      const D = (x.quick ? this.T : this.T2) * x.l[0], e = x.l[1], swing = this.t < D * 1.75 ? x.l[2] : 0;
      if (fresh) { const g = 1 / this.dt; turnOf(x.q1, x.j.quaternion, x.r); turnOf(x.q1, x.q2, x.rv).multiplyScalar(g * D / e).clampLength(0, 2.6); if (x.p) { x.o.subVectors(x.p1, x.j.position); x.ov.subVectors(x.p1, x.p2).multiplyScalar(g * D / e).clampLength(0, 0.3); } }
      if (this.t < D || swing) { const u = 1 - Math.pow(Math.max(0, 1 - this.t / D), e), u3 = u * u * u, past = this.t / D - 0.7, a = 1 - 10 * u3 + 15 * u3 * u - 6 * u3 * u * u - (swing && past > 0 ? swing * Math.pow(Math.sin(past / 1.05 * Math.PI), 2) : 0), b = u - 6 * u3 + 8 * u3 * u - 3 * u3 * u * u; W.copy(x.r).multiplyScalar(a).addScaledVector(x.rv, b); const n = W.length(); if (n > 1e-6) x.j.quaternion.premultiply(A2.setFromAxisAngle(W.divideScalar(n), n)); if (x.p) x.j.position.addScaledVector(x.o, a).addScaledVector(x.ov, b); }
      x.q2.copy(x.q1); x.p2.copy(x.p1); x.q1.copy(x.j.quaternion); x.p1.copy(x.j.position);
    }
    this.seen++; this.dt = dt;
  }
}
/** nobody yet: the joints that every movement needs and nothing to see. The place stays empty until the real body is there; no doll ever stands in for a person */
export function nobody() { return { ...makeRig(), ghost: true, face() {} }; }
export class Actor {
  /** body: {root, joints, rest, face(mood), update?(dt, t), dispose?()} */
  constructor(world, body, p) {
    this.wait = 0; this.world = world; this.p = p || null; this.root = new T.Group(); this.body = null; this.setBody(body);
    this.base = this._st('idle', {}); this.prev = null; this.shot = null; this.mood = 'idle'; this._m = ''; this.look = null; this.mv = null; this.awake = true;
  }
  setBody(body) { if (this.body) { this.up = null; this.body.root.position.y = 0; this.root.remove(this.body.root); if (this.body.dispose) this.body.dispose(); } this.body = body; this.joiner = body.joiner || new Joiner(body.joints); this._m = ''; this.root.add(body.root); const b = this.base; if (b) { /* the same movement as this body knows it */ this.base = this._st(b.name, b.o); this.base.t = b.t; this.base.speed = b.speed; this._over(); this.prev = null; this.wait = 0; } return this; }
  /** come up from behind the lectern, which hides everything below its top. ms of show time */
  rise(ms = 850) { this.up = { t: 0, ms }; return this; }
  _st(name, o) { const c = (this.body.clips && this.body.clips[name]) || (this.body.moves && this.body.moves[name]) || CLIPS[name] || (console.warn('no clip ' + name), CLIPS.idle); return { name, c, t: 0, speed: o.speed || 1, o, len: typeof c.len === 'function' ? c.len(o) : c.len }; }
  /** base movement, loops (or holds its last frame) until the next play(). o: {speed, fade seconds (0: a hard cut, for the moment when the camera cuts as well), from seconds, skip: seconds of an acted scene left out at the beginning} */
  play(name, o = {}) { if (this.base.name === name && !o.restart && this.base.c.loop) { this.base.speed = o.speed || 1; return this; } if (this.wait <= 0) this.prev = this.base; this.wait = this.body.late && o.fade === undefined ? this.body.late(name) : 0; this.fadeT = o.fade === undefined ? (this.body.clips ? 0.28 : 0.22) : o.fade ? Math.max(0.04, o.fade * 1.4) : 0.001; this.base = this._st(name, o); this.base.t = o.from || 0; if (this.wait <= 0) this._cut(this.fadeT); const x = this.shot; if (x && this.body.clips && x.c.keeps !== 2 /* the opening is played to its end, whatever the others start meanwhile */ && !(x.c.keeps && name === 'idle')) x.len = Math.min(x.len, Math.max(x.t, 0.3) + this.wait); if (name === 'idle' && o.fade === undefined && this.prev && this.prev.name === 'run' && !this.shot && this.body.clips && this.body.clips.stop) this.react('stop', { fade: 0.12 }); /* nobody stops dead */ return this; }
  _cut(T) { this.joiner.cut(T * (this.body.ease || 1)); }
  /** a move that somebody waits for is over, or something else took its place */
  _over() { const x = this.shot; this.shot = null; if (x && x.done) x.done(); }
  /** one-shot on top of the base movement, e.g. react('press'). Then falls back by itself. o: {len seconds, fade seconds, speed}. The presenter's own moves (plays.js) return a promise: over, or taken over by another one */
  react(name, o = {}) { if (name === 'tada' && this.body.clips && this.base.name === 'cheer') return this; /* their own cheer says it better */ if (name === 'press' && this.body.clips) this.joiner.cut(0.2, 0.34); else this._cut(o.fade || (name === 'press' ? 0.1 : this.body.clips ? 0.22 : 0.14)); this._over(); const x = this.shot = this._st(name, o); if (x.c.then) { this.base = this._st(x.c.then, x.c.passes ? o : {}); this.wait = 0; } /* what they go on with afterwards */ x.len = o.len || x.len || 1; return x.c.keeps !== 2 ? this : new Promise((done) => { x.done = done; if (!this.world.on) done(); }); }
  face(mood) { this.mood = mood; return this; }
  /** turn the head to a point (Vector3), an actor, or null */
  lookAt(v) { if ((v || null) !== this.look) this._cut(0.4); this.look = v || null; return this; }
  /** put at a world point; ry = facing (0 = audience) */
  put(v, ry) { this.root.position.copy(v); if (ry !== undefined) this.root.rotation.y = ry; this.mv = null; return this; }
  /** travel to a point in ms of show time. o: {arc: height of a hop, ry, ease: 'linear'|'in'|'out'|'inout'|'arrive' (walks steadily and slows down over the last steps)|'walk' (sets off gently as well), spin: turns} → promise */
  go(v, ms = 600, o = {}) { if (this.mv) this.mv.done(); return new Promise((done) => { this.mv = { a: this.root.position.clone(), b: v.clone(), r0: this.root.rotation.y, r1: o.ry === undefined ? this.root.rotation.y : o.ry, t: 0, ms, o, done }; if (!this.world.on) { this.put(v, o.ry); done(); } }); }
  /** hold a prop: hold(object3D, 'R'|'L'|'head'), hold(null, 'R') lets go. Returns the old one */
  hold(obj, k = 'R') { const j = this.body.joints[k === 'head' ? 'head' : 'hand' + k]; const old = j.userData.held; if (old) { j.remove(old); if (this.world && this.world._gone) this.world._gone.add(old); } j.userData.held = obj || null; if (obj) j.add(obj); return old; }
  /** on their own feet again, whatever the game did to them: upright, full size, in sight, hands empty */
  settle() { if (this.mv) { const m = this.mv; this.mv = null; m.done(); } const r = this.root; r.rotation.set(0, 0, 0); r.scale.setScalar(1); r.visible = true; this.quiet = false; this.pressClip = null; this._over(); for (const k of ['R', 'L', 'head']) this.hold(null, k); return this.play('idle').face('idle').lookAt(null); }
  /** screen position above the head on the 1920x1080 board */
  top(dy = 0.35) { const v = new T.Vector3(); this.body.joints.head.getWorldPosition(v); v.y += (this.body.crown ? this.body.crown * this.root.scale.y + 0.08 : dy + (this.body.tall || 0) * this.root.scale.y); return this.world.project(v); } // tall: hair that stands higher than usual; crown: how high the hair of a monkey is
  /** the same, above whatever is highest: the head or a raised hand */
  peak(dy = 0.35) { const v = new T.Vector3(), h = new T.Vector3(), J = this.body.joints; J.head.getWorldPosition(v); let y = v.y + (this.body.crown ? this.body.crown * this.root.scale.y + 0.08 : dy + (this.body.tall || 0) * this.root.scale.y); for (const k of ['handL', 'handR']) if (J[k]) y = Math.max(y, J[k].getWorldPosition(h).y + 0.2); v.y = y; return this.world.project(v); }
  update(dt, t) {
    if (!(dt > 0)) dt = 1e-4; /* springs divide by it: a single picture without time in it, and somebody's upper body was gone for good */
    const m = this.mv; if (m) { m.t += dt * 1000; const k = Math.min(1, m.t / m.ms), e = m.o.ease === 'linear' ? k : m.o.ease === 'arrive' ? arrive(k, Math.min(0.5, 380 / m.ms)) : m.o.ease === 'walk' ? stroll(k, Math.min(0.5, 380 / m.ms)) : m.o.ease === 'in' ? k * k : m.o.ease === 'out' ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k); this.root.position.lerpVectors(m.a, m.b, e); if (m.o.arc) this.root.position.y += Math.sin((m.o.spin ? k : pushOff(k, m.ms / 1000)) * Math.PI) * m.o.arc; this.root.rotation.y = m.r0 + (m.r1 - m.r0) * e + (m.o.spin || 0) * e * Math.PI * 2; if (k >= 1) { this.root.rotation.y = m.r1; this.mv = null; if (this.body.clips) this._cut(0.3); m.done(); } }
    { const r = this.root.position, w = this._was || (this._was = r.clone()), v = Math.min(12, Math.hypot(r.x - w.x, r.z - w.z) / dt); this.pace = m ? (this.pace || 0) + (v - (this.pace || 0)) * Math.min(1, dt * 14) : 0; w.copy(r); } /* metres a second */
    if (this.up) { const u = this.up, k = Math.min(1, (u.t += dt * 1000) / u.ms), e = 1 - k; this.body.root.position.y = -1.9 * e * e * e + 0.07 * Math.sin(k * Math.PI) * k; if (k >= 1) { this.up = null; this.body.root.position.y = 0; } }
    const pose = {}; let mood = null, at = null, raw = null;
    const put = (st, w) => { if (w <= 0) return; const P = (j, x = 0, y = 0, z = 0) => { const q = pose[j] || (pose[j] = [0, 0, 0, 0, 0, 0]); q[0] += x * w; q[1] += y * w; q[2] += z * w; }; P.move = (j, x, y, z) => { const q = pose[j] || (pose[j] = [0, 0, 0, 0, 0, 0]); q[3] += x * w; q[4] += y * w; q[5] += z * w; }; P.face = (f) => { if (w >= 0.5) mood = f; }; P.o = st.o; P.st = st; P.going = !!this.mv; P.pace = this.pace; P.raw = (r) => { raw = r; }; P.grip = (S, x) => { (at || (at = {}))[S] = x; }; const len = st.c.len && st.len; st.c.f(st.c.loop || !len ? st.t : Math.min(st.t, len), P); };
    if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this._cut(this.fadeT); } const now = this.wait > 0 && this.prev ? this.prev : this.base; now.t += dt * now.speed; // some people are slower on the uptake
    if (this.shot) { const x = this.shot; x.t += dt * x.speed; if (x.t >= x.len - (this.body.clips ? 0 : 0.1)) { this._over(); this._cut(x.name === 'press' || !this.body.clips ? 0.26 : 0.36); } } put(this.shot || now, 1); this.body.at = at; this.body.raw = raw;
    if (this.look) { const v = this.look.root ? this.look.root.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 1.2, 0)) : this.look.clone(); const h = this.body.joints.neck.getWorldPosition(new T.Vector3()); v.sub(h); const yaw = Math.atan2(v.x, v.z) - this.root.rotation.y, q = pose.neck || (pose.neck = [0, 0, 0, 0, 0, 0]); q[1] += Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(yaw), Math.cos(yaw)))) * 0.8; q[0] += Math.max(-0.6, Math.min(0.6, -Math.atan2(v.y, Math.hypot(v.x, v.z)))) * 0.7; }
    for (const n in this.body.joints) { const j = this.body.joints[n], r = this.body.rest[n], q = pose[n]; if (q) { j.quaternion.setFromEuler(E3.set(q[0], q[1], q[2])); j.position.set(r.x + q[3], r.y + q[4], r.z + q[5]); } else { j.quaternion.copy(Q); j.position.copy(r); } }
    if (!this.body.joiner) this.joiner.apply(dt); const f = mood || this.mood; if (f !== this._m) { this._m = f; this.body.face(f); } if (this.body.update) this.body.update(dt, t);
  }
}
