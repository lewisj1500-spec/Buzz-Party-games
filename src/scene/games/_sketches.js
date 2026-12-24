// The short comic scene that opens every jungle game, played by the players' own monkeys in the arena of that game while nobody has a button to press: the place, the trouble, and a look at the audience when the sign comes in.
//   const S = await sketch(tv.world, c, 'creep', players, { short })   behind the closed leaves; null when there is nothing to play it with. short: only the end of it, about 2.5 s to the payoff
//   S.set()          the leaves open: from here on time runs        await S.play()   until the payoff: now the sign may come. The scene goes on under it by itself, and then they bicker until somebody stops them
//   S.stop()         at once and at any time (skipped, the game begins): props gone, everybody upright with empty hands. carry() and world.clear() do it too
// Who plays which part is drawn afresh every time, so nobody is always the fool. Time is the clock of the game: pause stops it.
// Add a scene: an entry in SCENES below. Its play() is a plain list of moments (await k.till(2.4)), 0 = the leaves are nearly open; k.sign() is the payoff. The short version is the same scene, run ahead to S.short while nobody sees it.
import { T, K, V, Show, ease } from './_craft.js';
import { pushOff } from '../actor.js';
import { prop, bigCat } from './_props.js';
import { glide, sweep, trail } from '../world.js';
import { glb } from '../glb.js';
import { within } from '../../shared/fetch.js';
import { PRANKS, gap, mischief } from '../cast/monkey-mischief.js';
import './_closing.js'; // what the others get up to in the closing picture

const PI = Math.PI, LEAD = 0.7, DOWN = 100, clamp = (x, a, b) => (x < a ? a : x > b ? b : x), near = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const shuffle = (l) => { const o = l.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** a start and a stop, and an even pace between them */
const pace = (k) => { const a = 0.18; return k < a ? k * k / (2 * a * (1 - a)) : k > 1 - a ? 1 - (1 - k) * (1 - k) / (2 * a * (1 - a)) : (k - a / 2) / (1 - a); };

/** what comes out of a mouth with it: whose voice it is goes by the player, like in the games. [voice, how loud, how many seconds later] */
const VOICE = { snigger: ['titter', 0.8, 0.1], freeze: ['gasped', 0.8], poke: ['boop', 0.8, 0.22], jeer: ['quarrel', 0.8], tell: ['quarrel', 0.8, 0.1], scoldA: ['quarrel', 0.85], scoldB: ['grumble', 0.7, 1.2], jostle: ['effort', 0.36, 0.15], bumpA: ['effort', 0.4, 0.6], bumpB: ['ouch', 0.4, 0.8], tug: ['effort', 0.4, 0.1], slaps: ['quarrel', 0.7], noseA: ['quarrel', 0.7], noseB: ['quarrel', 0.7, 0.6], ball: ['effort', 0.36], stealB: ['quarrel', 0.7, 1.6], flickB: ['quarrel', 0.7, 0.9], tapB: ['quarrel', 0.6, 1.2], tailB: ['squeal', 0.6, 0.9], nyah: ['raspberry', 0.7, 0.2], plot: ['snigger', 0.6, 0.7], sly: ['snigger', 0.5, 0.6], whistle: ['whistling', 0.6, 0.15], sniff: ['snigger', 0.5, 1.7], huff: ['huff', 0.8, 0.1], huffhair: ['huff', 0.7, 0.3], sulk: ['grumble', 0.7], corner: ['grumble', 0.7], stamp: ['effort', 0.4], throw: ['effort', 0.36], windmill: ['squeal', 0.7], fall: ['squeal', 0.8], panic: ['squeal', 0.9], sitdown: ['ouch', 0.36], strut: ['ha', 0.7], boxer: ['effort', 0.25, 0.3], salute: ['ha', 0.6] };
/** sounds that may not be there, and what is heard then ('': nothing) */
const ELSE = { quarrel: 'chatter', huff: 'sulk', titter: 'snigger', snigger: 'chatter', gasped: 'gulp', gulp: '', shh: '', boop: '', squeal: 'ouch', grumble: 'sulk', ha: 'triumph', raspberry: '', whistling: '', snooze: '', shoving: 'lunge', bananagrab: 'grab', palms: '', pawtap: '' };
/** seconds from one foot to the next */
const FEET = { walk: 0.3, run: 0.19, sneak: 0.33, flee: 0.16, chase: 0.19 };

class Skit {
  constructor(world, c, ps, o) {
    this.w = world; this.c = c; this.ps = ps; this.cast = shuffle(ps); this.short = !!o.short; this.on = true; this.runs = false; this.ahead = false; this.root = world.add(new T.Group()); this.jobs = []; this.mv = new Map(); this.yaw = new Map(); this.view = null; this.loops = []; this.bye = []; this.big = o.size || 1.4; this.arena = world.hall && world.hall.arena; this.gang = null; this.down = 0; this.said = new Map(); this.feet = new Map(ps.map((p, i) => [p, i * 0.067])); this.spoke = -9; this.low = o.low || 1; this.foot = o.foot || 'footearth';
    const extras = new Set(world.extras), parts = (this.arena && this.arena.parts) || {}; this.t = -LEAD; this.tags = false; const A = this.arena; if (A && A.front) { A.front(false); this.bye.push(() => A.front(true)); } for (const n of [...(A && A.front ? [] : ['plants']), ...(o.hide || [])]) { const x = parts[n]; if (x && x.visible) { x.visible = false; this.bye.push(() => { x.visible = true; }); } } for (const n of o.trim || []) { const x = parts[n]; if (!x) continue; const q = x.scale.clone(); x.scale.multiply(new T.Vector3(0.95, 0.48, 0.95)); this.bye.push(() => x.scale.copy(q)); } /* the leaves in front are painted for the high camera of the game; bushes stay, but low, because their shade is painted on the ground */ this.k = (c && c.k) || 1; this.last = world.clock.t(); this.fx = new Show({ t: () => (this.t + LEAD) * 1000, world, sfx: (n, q) => this.sfx(n, q) }, { ui: { node: document.createElement('div') } }); this.mine = [...world.extras].filter((x) => !extras.has(x));
    this.head = new Map(); for (const p of ps) { const a = this.a(p); a.quiet = true; a.root.visible = true; const u = a.root.userData, was = [u.touch, u.clap]; u.touch = (n, k) => this.sfx(n === 'tap' ? 'pawtap' : n, { player: p.look, vol: 0.8 * k * this.low * this.soft(), at: a.root.position }); u.clap = (k) => u.touch('palms', 0.6 * k); this.bye.push(() => { [u.touch, u.clap] = was; }); a.root.scale.setScalar(this.big); a.root.rotation.set(0, 0, 0); a.root.updateWorldMatrix(true, true); this.head.set(p, Math.max(0.56, (this.spot(p, 'head').y - a.root.position.y) / this.big) + (a.body.crown || 0.6)); } this.off = world.tick(() => { const t = world.clock.t(), dt = clamp((t - this.last) * this.k / 1000, 0, 0.25); this.last = t; if (this.on && this.runs) this.step(dt); });
  }
  // ---- time: whoever waits here simply never goes on once the scene has been stopped
  till(t) { return new Promise((ok) => { if (this.on) this.jobs.push([t, ok]); }); }
  wait(s) { return this.till(this.t + s); }
  tween(s, f, e = ease.io) { return new Promise((ok) => { if (this.on) this.fx.tween(s * 1000, f, { e, end: ok }); }); }
  every(f) { this.fx.every((dt, t) => { if (this.on) f(dt, t); }); }
  /** nobody is looking yet: on to that moment, without a sound */
  async skip(to) { this.ahead = true; const dt = 1 / 30; for (let n = 0; this.on && this.t < to && n < 900; n++) { this.step(dt); this.fx.frame(); for (const p of this.ps) { const a = this.a(p); if (a) a.update(dt, this.t + 10); } for (let i = 0; i < 6; i++) await null; } this.ahead = false; }
  // ---- people
  a(p) { return this.w.actor(p); }
  pos(p) { return this.a(p).root.position; }
  play(p, n, mood, o = {}) { const a = this.a(p); if (!a) return this; a.play(n, { restart: true, ...o }); this.said.delete(p); if (mood) a.face(mood); return this; }
  react(p, n, mood, o) { const a = this.a(p); if (!a) return this; a.react(n, o); if (mood) a.face(mood); return this; }
  face(p, m) { const a = this.a(p); if (a) a.face(m); return this; }
  /** at an actor (by player), a point, or 'lens': the audience */
  look(p, at) { const a = this.a(p); if (a) a.lookAt(at === 'lens' ? this.w.camera.position : at && at.isVector3 ? at : at ? this.a(at) : null); return this; }
  put(p, x, z, ry = 0, y = 0) { const a = this.a(p); if (!a) return this; this.mv.delete(p); a.put(V(x, y, z), ry); this.yaw.set(p, ry); return this; }
  /** out of the picture, below the water */
  under(p) { this.mv.delete(p); this.a(p).root.visible = false; this.pos(p).y = -40; return this; }
  turn(p, ry) { this.yaw.set(p, ry); return this; }
  /** the way from p to q or to a point {x, z} */
  way(p, q) { const a = this.pos(p), b = q.x === undefined ? this.pos(q) : q; return Math.atan2(b.x - a.x, b.z - a.z); }
  /** on foot to (x, z) in s seconds. o: clip 'walk', then 'idle' (null: goes on), ry afterwards, dir: which way it faces on the way, arc: a leap, e: ease, y: how high it ends */
  go(p, x, z, s, o = {}) {
    const a = this.a(p); if (!a) return Promise.resolve(); const old = this.mv.get(p); if (old) old.ok(); const r = a.root.position, dx = x - r.x, dz = z - r.z; if (Math.hypot(dx, dz) > 0.05 || o.dir !== undefined) this.yaw.set(p, o.dir === undefined ? Math.atan2(dx, dz) : o.dir); this.play(p, o.clip || 'walk', o.mood, { speed: o.speed });
    return new Promise((ok) => { if (this.on) this.mv.set(p, { x0: r.x, y0: r.y, z0: r.z, x, y: o.y || 0, z, t: 0, s, o, ok }); });
  }
  /** both halves of a prank (monkey-mischief.js), side by side with everything else that goes on. Comes back when it is over; they stay as they are */
  duo(n, a, b, o = {}) {
    const P = PRANKS[n], A = this.a(a), B = this.a(b), pa = A.root.position, pb = B.root.position, d = Math.hypot(pb.x - pa.x, pb.z - pa.z) || 1, s = this.t, len = o.secs || P.len; this.mv.delete(a); this.mv.delete(b);
    A.play(P.a, { restart: true, mate: B, apart: d / this.big, ...(o.a || {}) }); B.play(P.b, { restart: true, mate: A, apart: d / this.big, late: true, ...(o.b || {}) });
    if (P.slide) { const X = (pb.x - pa.x) / d * this.big, Z = (pb.z - pa.z) / d * this.big, x0 = pa.x, z0 = pa.z, x1 = pb.x, z1 = pb.z, on = { a: A.base, b: B.base }; this.every(() => { const t = this.t - s; if (t > len) return; const m = P.slide(t); if (A.base === on.a && !this.mv.has(a)) { pa.x = x0 + X * m[0]; pa.z = z0 + Z * m[0]; } if (B.base === on.b && !this.mv.has(b)) { pb.x = x1 + X * m[1]; pb.z = z1 + Z * m[1]; } }); }
    return this.wait(len);
  }
  /** how far apart two stand for it */
  gap(n, a, b) { return gap(n, this.a(a), this.a(b)); }
  /** the hand of p on the side of x (a player or a point): L is on the right of the picture when they face us */
  hand(p, q) { const r = this.a(p).root, b = q.x === undefined ? this.pos(q) : q, y = r.rotation.y; return (b.x - r.position.x) * Math.cos(y) - (b.z - r.position.z) * Math.sin(y) > 0 ? 'L' : 'R'; }
  hold(p, o, h = 'R') { const a = this.a(p); if (!a) return this; if (o) { this.drop(o); o.position.set(0, -0.1, 0.05); o.rotation.set(0, 0, 0); } a.hold(o, h); return this; }
  /** where a joint is in the world */
  spot(p, j, v = V(0, 0, 0)) { const J = this.a(p).body.joints[j]; return J ? J.localToWorld(v) : this.pos(p).clone().setY(1); }
  // ---- things
  add(x, at) { this.root.add(x); if (at) x.position.set(at[0], at[1], at[2]); return x; }
  drop(x) { if (!x || !x.parent) return; const j = x.parent; if (j.userData && j.userData.held === x) j.userData.held = null; j.remove(x); }
  /** through the air from where it is to a point (or to() that says where it is by then), in s seconds, up metres high */
  fly(x, to, s, up = 1, o = {}) {
    const from = x.getWorldPosition(V(0, 0, 0)), k0 = x.parent && x.parent !== this.root ? x.getWorldScale(V(0, 0, 0)).x : x.scale.x, spin = o.spin === undefined ? 5 : o.spin; this.drop(x); this.root.add(x); x.scale.setScalar(k0); x.position.copy(from);
    return this.tween(s, (k) => { const q = typeof to === 'function' ? to() : to; x.position.lerpVectors(from, q, k); x.position.y += Math.sin(k * PI) * up; x.rotation.set(k * spin, k * spin * 0.4, 0); }, ease.lin);
  }
  /** wet paint on somebody: joint, place, colour, how large. hand: the print of a paw */
  blob(p, joint, at, color, r = 0.14, hand = false) {
    const J = this.a(p).body.joints[joint]; if (!J) return; const g = new T.Group(), m = K.mat(new T.Color(color).getHex(), { glossy: true }), bit = (x, y, q) => { const o = new T.Mesh(new T.SphereGeometry(1, 14, 10), m); o.position.set(x, y, 0); o.scale.set(q, q * 1.08, 0.028); g.add(o); };
    bit(0, 0, r); if (hand) for (const a of [-0.55, -0.18, 0.18, 0.55]) bit(Math.sin(a) * r * 1.5, Math.cos(a) * r * 1.5, r * 0.34); else { bit(r * 1.05, r * 0.5, r * 0.3); bit(-r * 0.9, -r * 0.8, r * 0.36); bit(0.02, -r * 1.35, r * 0.3); } g.position.set(at[0], at[1], at[2]); if (at[2] < 0) g.rotation.y = PI; J.add(g); this.bye.push(() => J.remove(g));
  }
  puff(x, z, n = 5, size = 0.5, color = ['#a8906a', '#9a8160']) { this.fx.air.puff({ at: { x, y: 0.05, z }, n, v: [0, 0.6, 0.2], s: 1, size, area: 0.25, life: 0.5, color }); }
  sfx(n, q) {
    const A = this.c && this.c.audio, has = (x) => (A && A.knows ? A.knows(x) : ELSE[x] === undefined); if (!has(n)) { while (n && !has(n)) n = ELSE[n] || ''; q = { ...q, vol: 0.36 * this.low }; } if (!n || !this.on || this.ahead || !this.c || (this.c.signal && this.c.signal.aborted)) return;
    const p = q && q.at; this.c.sfx(n, p && p.x !== undefined ? { ...q, at: undefined, pan: clamp((p.x - this.w.cam.pos.x) / 9, -0.8, 0.8) } : q);
  }
  /** the music of the scene, if there is any, falls silent for the joke */
  joke() { if (this.cue && !this.ahead) this.cue.hit('joke'); return this; }
  /** while there is something to read they keep it down */
  soft() { return this.gang ? 0.25 : this.come && this.t > this.come + 0.6 ? 0.5 : 1; }
  /** voices go with whatever somebody begins to do, one at a time; feet with every step */
  voices(dt) {
    for (const p of this.ps) {
      const a = this.a(p), n = a && a.base && a.base.name, V0 = n && VOICE[n]; if (!a) continue; if (this.said.get(p) !== n) { this.said.set(p, n); if (V0 && !this.ahead) this.wait(V0[2] || 0.02).then(() => { const b = this.a(p); if (!b || !b.base || b.base.name !== n || (n !== 'freeze' && this.t - this.spoke < 0.24)) return; this.spoke = this.t; this.sfx(V0[0], { player: p.look, vol: V0[1] * this.low * this.soft(), at: b.root.position }); }); }
      const f = FEET[n]; const s = this.mv.get(p), g = (this.feet.get(p) || 0) + dt; if (!f || (s && s.o.arc > 0.3)) continue; this.feet.set(p, g > f ? 0 : g); if (g > f) this.sfx(this.foot, { player: p.look, vol: (n === 'sneak' ? 0.16 : 0.26) * this.soft(), at: a.root.position });
    }
  }
  /** a sound that goes on. It begins when the leaves open */
  loop(n, o) { const A = this.c && this.c.audio, l = { o: { ...o }, real: null, set: (q) => { Object.assign(l.o, q); if (l.real) l.real.set(q); }, go: () => { if (!l.real && A && A.loop) l.real = A.loop(n, l.o); }, stop: () => { if (l.real) l.real.stop(); l.real = null; } }; this.loops.push(l); if (this.runs) l.go(); return l; }
  // ---- the camera. A picture is made for somebody: close enough for faces, and whoever is in it is in it whole, whatever their size
  /** l: players (where they are, or are going to) and points {x, z}. o: high: metres from the lower to the upper edge at least · up: how high the camera is · feet: how far down in the picture the foremost stands (0.9) · top: how far up a head may reach (0.05; 0.5 leaves the upper half to the sign) · side: how far round to the right · x: moved over · crop: feet may be cut off · sign: the picture sits lower while the plates and the sign are up (tv.js, FRAME) */
  shot(l, o = {}) {
    const fov = o.fov || 34, T0 = Math.tan(fov * PI / 360), up = o.up === undefined ? 2 : o.up, feet = o.feet || 0.9, top = o.top === undefined ? 0.05 : o.top, low = o.sign ? DOWN / 1080 : 0, q = l.map((p) => { if (p.x !== undefined) return { x: p.x, z: p.z, h: p.h || 0, r: p.r === undefined ? 0.3 : p.r }; const m = this.mv.get(p), a = this.pos(p); return { x: m ? m.x : a.x, z: m ? m.z : a.z, h: this.tall(p), r: 0.45 * this.big }; });
    const x0 = Math.min(...q.map((a) => a.x - a.r)), x1 = Math.max(...q.map((a) => a.x + a.r)), cx = (x0 + x1) / 2 + (o.x || 0), cz = q.reduce((a, b) => a + b.z, 0) / q.length, g = o.side || 0, edge = Math.max(...q.map((a) => (a.x - cx) * Math.sin(g) + (a.z - cz) * Math.cos(g))); let v = null;
    for (let i = 0, H = o.high || 3; i < 60; i++, H *= 1.03) {
      const D = H / 2 / T0, pitch = Math.atan2(up, D - edge) - Math.atan(((feet - low) * 2 - 1) * T0), sp = Math.sin(pitch), cp = Math.cos(pitch), px = cx + Math.sin(g) * D, pz = cz + Math.cos(g) * D; v = { pos: [px, up, pz], look: [cx, up - Math.tan(pitch) * D, cz], fov, down: o.sign ? DOWN : 0 };
      if (q.every((a) => [[a.x - a.r, 0], [a.x + a.r, 0], [a.x, a.h]].every(([x, y]) => { const dx = x - px, dy = y - up, dz = a.z - pz, along = -(dx * Math.sin(g) + dz * Math.cos(g)), dep = along * cp - dy * sp, sx = (dx * Math.cos(g) - dz * Math.sin(g)) / dep / T0 / 1.778, sy = (dy * cp + along * sp) / dep / T0; return dep > 0.3 && Math.abs(sx) < 0.985 && 0.5 - sy / 2 + low > (y ? top : 0) && (o.crop || 0.5 - sy / 2 + low < 0.99); }))) break;
    } return v;
  }
  /** how high somebody stands, with the name over the head */
  tall(p) { return (this.head.get(p) || 1.2) * this.big + (this.tags ? 0.42 : 0.12); }
  /** everybody in the lower half: the sign comes */
  all(o) { return this.shot(this.ps, { high: 4, up: 3, feet: 0.95, top: 0.45, sign: true, ...o }); }
  cut(a, b, s = 3) { this.view = { a, b: b || a, t: 0, s }; this.down = a.down || 0; this.see(0); return this; }
  move(b, s = 1) { const c = this.w.cam, v = { pos: V(...b.pos), look: V(...b.look), fov: b.fov }; s = Math.min(s + 0.6, Math.max(s, 1.5 * sweep(c, v))); /* never in a rush: world.js */ this.view = { a: { pos: c.pos.toArray(), look: c.look.toArray(), fov: c.fov, down: this.down }, b, t: 0, s }; return this; }
  /** goes along with something: f() says what the picture should be by now */
  along(f, quick = 4) { const c = this.w.cam; this.view = { f, quick, x: [...c.pos.toArray(), ...c.look.toArray(), c.fov], v: [] }; return this; }
  see(dt) {
    const v = this.view; if (!v) return; if (v.f) { const b = v.f(), x = v.x; trail(x, v.v, [...b.pos, ...b.look, b.fov], dt, v.quick * 1.6); this.w.shot({ pos: x.slice(0, 3), look: x.slice(3, 6), fov: x[6] }, 0); return; }
    v.t += dt; const k = v.t >= v.s ? 1 : v.t / v.s, e = glide(k), y0 = v.a.down || 0, y1 = Math.max(this.down, v.b.down || 0), y = y0 + (y1 - y0) * e; if (y !== this.down) { this.down = y; this.w.frame(0, Math.round(y), 1); } this.w.shot({ pos: mix(v.a.pos, v.b.pos, e), look: mix(v.a.look, v.b.look, e), fov: v.a.fov + (v.b.fov - v.a.fov) * e }, 0);
  }

  step(dt) {
    this.t += dt; for (const j of this.jobs.slice()) if (j[0] <= this.t) { this.jobs.splice(this.jobs.indexOf(j), 1); j[1](); }
    for (const [p, m] of [...this.mv]) { const a = this.a(p); if (!a) { this.mv.delete(p); continue; } m.t += dt; const k = Math.min(1, m.t / m.s), own = m.o.arc > 0.3 && m.o.clip !== 'fall', u = own ? pushOff(k, m.s) : k, e = (m.o.e || pace)(m.o.e === ease.lin ? u : k); a.root.position.set(m.x0 + (m.x - m.x0) * e, m.y0 + (m.y - m.y0) * e + (m.o.arc ? Math.sin(u * PI) * m.o.arc : 0), m.z0 + (m.z - m.z0) * e); if (m.o.ry !== undefined && k > 0.72) this.yaw.set(p, m.o.ry); if (k >= 1) { this.mv.delete(p); if (m.o.then !== null) this.play(p, m.o.then || 'idle'); m.ok(); } }
    for (const [p, y] of this.yaw) { const a = this.a(p); if (!a) continue; const d = near(y - a.root.rotation.y); a.root.rotation.y += clamp(d * (1 - Math.exp(-dt * 11)), -11 * dt, 11 * dt); }
    this.voices(dt); this.see(dt);
  }
  /** everybody but these */
  but(...l) { return this.ps.filter((p) => !l.includes(p)); }
  /** nobody crosses anybody: back into one row, as they stand from left to right */
  row(x, z, g, s = 0.9) { const l = this.ps.slice().sort((a, b) => this.pos(a).x - this.pos(b).x), n = l.length; return Promise.all([this.wait(0.6)].concat(l.map((p, i) => { const X = x + (i - (n - 1) / 2) * g, r = this.pos(p); this.look(p, null); return Math.hypot(r.x - X, r.z - z) > 0.12 ? this.go(p, X, z, Math.max(0.35, Math.min(s, 0.3 + Math.hypot(r.x - X, r.z - z) / 2.4)), { ry: 0 }) : this.play(p, 'idle').turn(p, 0); }))); }
  /** the scene is over and nobody has begun the game: they go on bickering */
  linger() { if (!this.on || this.gang) return; for (const p of this.ps) this.face(p, 'idle').look(p, null); this.yaw.clear(); this.gang = mischief(this.w, () => this.ps.map((p) => this.a(p)).filter(Boolean), { quiet: true, first: 0.6 }); }
  stop() {
    if (!this.on) return; this.on = false; if (this.gang) this.gang.stop(); if (this.cue && !this.come) this.cue.stop(); /* otherwise it waits for the music of the game */ this.jobs.length = 0; this.mv.clear(); this.off(); for (const f of this.bye) try { f(); } catch (e) { console.warn(e); } for (const l of this.loops) l.stop();
    for (const p of this.ps) { const a = this.a(p); if (!a) continue; const r = a.root; for (const k of ['R', 'L', 'head']) a.hold(null, k); r.rotation.set(0, 0, 0); r.position.y = 0; r.visible = true; r.scale.setScalar(this.big); a.quiet = false; a.shot = null; if (a.body && 'ground' in a.body) a.body.ground = 0; a.play('idle').face('idle').lookAt(null); }
    this.w.remove(this.root); for (const x of this.mine) this.w.remove(x);
  }
}

/** gentle things that lie or hang about, with a plain stand-in when the file can't be had */
const thing = async (n, c = 0xf2c14e, r = 0.2) => (await prop(n)) || ball(r, c);
const ball = (r, c) => { const m = K.mesh([K.ball(r, { c, seg: 14 })], { glossy: true }); m.castShadow = true; return m; };
const fruits = async () => { const f = await within(6000, glb('crossing-props')); return (i) => { const o = f && f.scene.getObjectByName('fruit-' + ['pome', 'plum', 'mango', 'melon', 'coco'][i % 5]); if (!o) return K.mesh([K.ball(0.27, { c: 0xb81c28, seg: 20 })]); const g = o.clone(); g.material.side = T.DoubleSide; g.castShadow = true; g.position.set(0, 0, 0); return g; }; };

const SCENES = {
  /** Let It Lie: on tiptoe past the sleeping cat. The first one turns round to hush the others, and behind that back somebody just has to touch the nose. One eye opens. Nobody breathes */
  creep: {
    size: 1.3, short: 3.75, low: 0.55, trim: ['bush4', 'bush6', 'bush7', 'bush9'], props: async () => ({ cat: await bigCat() }),
    async play(k, { cat }) {
      const [boss, fool, ...rest] = k.cast, line = [boss, fool, ...rest], G = 1.42, X = 5.2, at = (i) => [X - i * G, -0.45 + (i % 2) * 0.55], NOSE = V(7.75, 0.85, -2.0), LEDGE = 0.5;
      if (cat) { cat.root.position.set(8.2, 0.55, -3.7); cat.root.rotation.y = 0.45; k.add(cat.root); k.bye.push(() => cat.dispose()); k.every((dt, t) => { cat.tail(t); if (cat.now === 'sleep') cat.root.scale.setScalar(1 + 0.014 * Math.sin(t * 1.9)); }); }
      const snore = k.loop('sleep', { vol: 0.75, near: 1 }), pose = (n) => { if (cat) cat.pose(n, k.ahead ? 0 : 260); snore.set({ vol: n === 'sleep' ? 0.7 : 0 }); };
      line.forEach((p, i) => k.put(p, at(i)[0] - 5.4, at(i)[1], PI / 2)); k.cut({ pos: [5.3, 3.2, 5.6], look: [7.3, 1.25, -3], fov: 28 }, { pos: [3.7, 3.4, 8.3], look: [4.3, 1.0, -1], fov: 34 }, 3);
      await k.till(0.1); k.wait(1).then(() => { k.tags = true; }); line.forEach((p, i) => k.go(p, at(i)[0], at(i)[1], 2.3, { clip: 'sneak', mood: i ? 'idle' : 'think' }));
      await k.till(2.4); k.turn(boss, -0.75).play(boss, 'shush', 'cross', { side: -1 }); k.sfx('rustle', { vol: 0.25, at: k.pos(boss) }); rest.forEach((p) => k.look(p, boss));
      await k.till(2.55); k.go(fool, 4.65, -1.6, 0.48, { clip: 'sneak', mood: 'grin', then: null, e: ease.lin }).then(() => k.go(fool, 6.0, -1.65, 0.38, { clip: 'sneak', mood: 'grin', then: null, e: ease.lin })).then(() => k.go(fool, NOSE.x - 0.8, NOSE.z - 0.22, 0.4, { clip: 'sneak', y: LEDGE, arc: 0.12, ry: PI / 2 - 0.3 }));
      await k.till(2.7); k.move({ pos: [9.7, 2.1, 2.5], look: [6.9, 1.15, -1.95], fov: 36 }, 1.3); await k.till(3.35); rest.forEach((p) => k.look(p, fool).face(p, 'gasp'));
      await k.till(3.85); k.play(fool, 'poke', 'grin', { y: 0.36, z: 0.6 });
      await k.till(4.4); k.play(boss, 'huff', 'smug').look(boss, 'lens');
      await k.till(4.75); pose('stir'); k.joke().sfx('catstir'); k.w.bump(0.12); await k.wait(0.1); for (const p of line) k.look(p, null).play(p, 'freeze', 'gasp', { side: p === boss ? 1 : -1 }); k.move({ pos: [9.5, 2.0, 2.1], look: [6.9, 1.25, -1.95], fov: 36 }, 1);
      await k.till(5.75); k.move(k.shot([...line, { x: 8.7, z: -2.4, h: 2 }], { high: 4.2, up: 3.2, feet: 0.95, top: 0.45, sign: true }), 0.8); await k.till(6.0); pose('sleep'); k.sfx('catsettle', { vol: 0.8 }); await k.wait(0.25); k.sign();
      k.play(fool, 'oops', 'innocent'); await k.wait(0.3); k.go(fool, 6.3, 0.45, 0.45, { clip: 'sneak', then: null }).then(() => k.go(fool, at(1)[0] + 0.1, 0.8, 0.5, { clip: 'sneak', ry: 0.3 })); k.play(boss, 'huff', 'cross'); rest.forEach((p, i) => k.play(p, ['snigger', 'huffhair', 'sulk'][i % 3], ['laugh', 'cross', 'sulk'][i % 3]));
      await k.wait(1); k.turn(boss, 0).look(boss, null); k.duo('scold', boss, fool); await k.wait(2.4); await k.row(1.6, 0.1, 1.6);
    },
  },

  /** Off You Go: somebody shadow boxes at the edge and takes a bow, somebody else wants to shove and flies over that bent back. One finger does the rest. Then a hip from behind: nobody stays cocky for long */
  shove: {
    size: 1.4, short: 3.95, foot: 'footstone',
    async play(k) {
      const [star, rival, ...rest] = k.cast, spots = [[0.1, -0.9], [-0.9, 0.1], [-2.1, -0.8]], last = rest[0] || rival, Z = 1.1, SEA = -2.4, plunge = (x, z, s = 1.2) => { k.fx.splash(x, -0.95, z, s, k.arena); k.sfx('plunge', { at: { x } }); };
      k.put(star, 4.05, Z, 0.25).play(star, 'boxer', 'smug', { side: 1 }); k.put(rival, 0.75, Z - 0.1, PI / 2); rest.forEach((p, i) => k.put(p, spots[i][0], spots[i][1], 0.5).look(p, star)); k.cut({ pos: [6.3, 1.7, 6.2], look: [4.35, 0.95, 0.9], fov: 32 }, k.shot([star, { x: 2.75, z: Z, h: 1.6 }, { x: 5.6, z: Z }], { high: 3.3, up: 2.5 }), 2.4); if (k.arena && k.arena.splash) k.arena.splash(6.7, 1.9, 0.3);
      rest.forEach((p, i) => k.play(p, ['whistle', 'scratch', 'huff'][i], 'idle'));
      await k.till(0.5); k.tags = true; k.play(rival, 'plot', 'grin').look(rival, 'lens'); await k.till(1.15); k.look(rival, star).go(rival, 2.75, Z, 0.95, { clip: 'sneak', mood: 'grin', dir: PI / 2 });
      await k.till(1.5); k.play(star, 'strut', 'smug');
      await k.till(2.05); k.play(star, 'bow', 'smug'); rest.forEach((p) => k.play(p, 'idle', 'gasp').look(p, rival));
      await k.till(2.3); k.sfx('lunge', { at: k.pos(rival) }); k.look(rival, null).go(rival, 5.28, Z + 0.12, 0.5, { clip: 'jump', arc: 1.15, dir: PI / 2, ry: 0.8, then: 'windmill', mood: 'gasp', e: ease.lin });
      await k.till(2.82); k.puff(5.3, Z); k.sfx('land', { at: k.pos(rival) }); k.move(k.shot([star, { x: 5.6, z: Z, h: 1.7 }], { high: 3, up: 2.2, x: -0.25 }), 1);
      await k.till(3.05); k.play(star, 'sly', 'grin').look(star, rival); await k.till(3.4); k.look(star, 'lens'); if (rest[0]) k.look(rest[0], null).go(rest[0], 2.2, Z - 0.15, 1.1, { clip: 'sneak', mood: 'grin', dir: PI / 2 });
      await k.till(4.0); k.look(star, null).turn(star, PI / 2).play(star, 'poke', 'grin', { y: 0.75, z: 0.62 });
      await k.till(4.3); k.joke().sfx('jab', { at: k.pos(rival) }); k.go(rival, 7.35, Z + 0.5, 0.6, { clip: 'fall', y: SEA, arc: 0.9, dir: PI / 2, then: null, e: ease.lin, mood: 'gasp' }).then(() => { k.under(rival); });
      k.move(k.shot([star, { x: 3.1, z: Z, h: 1.7 }, { x: 5.9, z: Z }], { high: 3.1, up: 2.3 }), 0.8); await k.till(4.78); plunge(7.2, Z + 0.45); await k.till(4.85); k.turn(star, 0.1).play(star, 'strut', 'smug');
      let hit = 5.5; if (last === rival) { await k.till(5.0); k.a(rival).root.visible = true; k.put(rival, 6.6, Z + 1.9, -PI / 2, SEA); k.sfx('comeback', { at: { x: 6 } }); k.fx.splash(6.6, -0.95, Z + 1.9, 0.8, k.arena); k.go(rival, 3.0, Z - 0.1, 0.62, { clip: 'jump', arc: 2.4, dir: PI / 2, mood: 'cross', e: ease.lin }); hit = 6.1; } else { await k.till(4.9); const g = k.gap('bump', last, star); k.go(last, k.pos(star).x - g, Z - 0.05, 0.45, { clip: 'sneak', ry: 0.1 }); }
      await k.till(hit - 0.1); k.duo('bump', last, star); await k.till(hit + 0.72); k.sfx('lunge', { at: k.pos(star) }); k.go(star, 7.2, Z - 0.6, 0.62, { clip: 'fall', y: SEA, arc: 1.1, dir: PI / 2, then: null, e: ease.lin, mood: 'gasp' }).then(() => { k.under(star); }); k.move(k.shot([...k.but(star, rival), last, { x: 6.6, z: 1, h: 1.4 }], { high: 4.2, up: 3, feet: 0.95, top: 0.45, sign: true }), 0.7); await k.wait(0.3); k.sign();
      await k.till(hit + 1.25); plunge(7.05, Z - 0.55, 1.4); k.go(last, 2.2, Z, 0.7, { clip: 'walk', dir: 0.3, ry: 0.1, then: 'strut', mood: 'grin' }); rest.slice(1).forEach((p) => k.look(p, null).play(p, 'snigger', 'laugh'));
      const back = async (p, t, x, z, arc) => { await k.till(t); k.a(p).root.visible = true; k.put(p, 6.9, z + 0.6, -PI / 2, SEA); k.fx.splash(6.9, -0.95, z + 0.6, 0.8, k.arena); k.sfx('comeback', { at: { x: 6 } }); await k.go(p, x, z, 0.7, { clip: 'jump', arc, dir: -PI / 2, mood: 'cross', e: ease.lin, ry: 0 }); k.sfx('squash', { vol: 0.3, at: k.pos(p) }); k.play(p, 'huffhair', 'cross'); }; if (last !== rival) back(rival, hit + 1.1, 5.55, -0.05, 2.2);
      await back(star, hit + 2, 3.7, 1.25, 1.75); await k.wait(1.6); k.wait(0.3).then(() => k.move(k.all(), 1.4)); await k.row(0.4, 0.5, 1.65);
    },
  },

  /** Run For It: somebody leans on the boulder, two quarrel about the front place. It creaks. Nobody moves. Hush, says the one who leaned on it. It doesn't */
  chase: {
    size: 1.2, short: 2.4,
    async play(k) {
      const [lazy, ...rest] = k.cast, n = k.ps.length, A = k.arena, R = 2.55, B0 = -4.6, rock = new T.Group(), body = new T.Group(), model = A && A.parts && A.parts.rock; let bx = B0, spin = 0, jig = 0, v = 0, t0 = 1e9; const RUN = 2.9, TOP = 9, way = (t) => { const a = 0.5, b = 0.6, u = clamp(t, 0, RUN); return TOP * (u < a ? u * u / 2 / a : u < RUN - b ? u - a / 2 : RUN - a / 2 - b / 2 - (RUN - u) * (RUN - u) / 2 / b); }, ALL = way(RUN);
      if (model) { const o = model.clone(); o.visible = o.castShadow = true; body.add(o); } else body.add(K.mesh([K.ball(R, { c: 0x6e6a5e, c2: 0x8b8574, seg: 28 })], { matte: true })); rock.add(body); k.add(rock); if (A && A.ground) A.ground(rock, 2.3); const roll = (d) => { if (A && A.roll) A.roll(64 - ALL + d); }; roll(0); // the path has gone round exactly once when they stop: the game takes over without a jump
      k.every((dt, t) => {
        const u = k.t - t0, d0 = v; if (u > 0) { const x = way(u); v = u < RUN ? (way(u + 0.02) - x) / 0.02 : 0; roll(x); spin -= v / R * dt; for (const p of k.ps) { const a = k.a(p); if (a && a.body && 'ground' in a.body) a.body.ground = v; } if (v > 2 && Math.random() < dt * 22) k.puff(bx + 1 + Math.random(), (Math.random() - 0.5) * 4, 1, 1, ['#80694a', '#6f5b3f']); if (d0 > 0 && v === 0) for (const p of k.ps) k.a(p).body.ground = 0; }
        jig *= Math.exp(-dt * 5); body.rotation.z = spin + jig * Math.sin(t * 30) * 0.02; rock.position.set(bx, R - 0.05 + (v > 1 ? Math.abs(Math.sin(t * 7)) * 0.07 : 0), 0);
      });
      const grumble = k.loop('boulder', { vol: 0.1, near: 0.6 }), crack = (n, s) => { jig = s; k.sfx(n, { at: { x: bx } }); k.fx.sparks.burst({ at: V(bx + 1.7, 1.2, 1.2), n: 9, v: [1, 1.4, 0.5], s: 1.2, color: ['#8a7a5c', '#6a5c44'], size: 0.06, flat: true, life: 0.7 }); }, EYE = V(B0 + 1.2, 2.6, 1);
      k.put(lazy, 0.6, 0.75, -PI / 2).look(lazy, null); const [x, y, ...more] = rest, side = y ? k.gap('shove', x, y) : 0; if (y) { k.put(x, 1.5, 0.9, 0.3); k.put(y, 1.5 + side, 0.9, 0.3); } else k.put(x, 1.7, 0.8, 0.3); more.forEach((p, i) => k.put(p, i ? 4.5 : 0.1, -1.1 + i * 0.5, i ? -0.5 : 0.7));
      k.cut({ pos: [-7.2, 2.6, 7.6], look: [-4.7, 2.0, 0], fov: 40 }, k.shot([{ x: B0 + 2.7, z: 0.75, h: 1.8, r: 1.15 }, { x: y ? 1.5 + side : 1.7, z: 0.9, h: 1.8, r: 0.95 }], { high: 2.9, up: 2.1 }), 2.8); k.till(1.2).then(() => { k.tags = true; });
      if (y) k.duo('shove', x, y, { secs: 9 }); else k.play(x, 'boxer', 'smug', { side: 1 }); more.forEach((p, i) => k.play(p, i ? 'strut' : 'huffhair', 'smug'));
      await k.till(0.1); crack('creak', 0.6); k.go(lazy, B0 + 2.12 + 0.46 * k.big, 0.75, 1.15, { ry: 0.1 }).then(() => k.play(lazy, 'lean', 'smug', { side: -1, x: 0.44, y: 0.8 }));
      await k.till(2.5); crack('creak', 1.6); bx += 0.1; k.w.bump(0.1); grumble.set({ vol: 0 }); await k.wait(0.08); for (const p of k.ps) k.play(p, 'freeze', 'gasp', { side: p === lazy ? 1 : -1 });
      await k.till(3.3); for (const p of k.ps) k.look(p, EYE);
      await k.till(3.55); k.move(k.shot([{ x: B0 + 2.7, z: 0.75, h: 1.75, r: 1 }], { high: 2.2, up: 1.5, x: 0.2 }), 0.5); await k.till(3.75); k.look(lazy, null).turn(lazy, -0.6).play(lazy, 'shush', 'cross', { side: -1 });
      await k.till(4.45); k.joke(); crack('crumble', 2.5); k.w.bump(0.25); bx += 0.12; k.play(lazy, 'windmill', 'gasp'); await k.wait(0.32); t0 = k.t; grumble.set({ vol: 0.8, near: 1 }); k.sfx('rumble', { at: { x: bx } });
      const order = [...k.ps].sort((a, b) => k.pos(b).x - k.pos(a).x), FRONT = 1.2 + (n - 1) * 0.55, GAP = 1, BX = FRONT - (n - 1) * GAP - 1.45 - R; order.forEach((p, i) => { const z = -0.7 + ((i * 2 + 1) % n) * 1.6 / (n - 1); k.look(p, null).go(p, FRONT - i * GAP, z, 0.75 + i * 0.1, { clip: i === n - 1 ? 'flee' : 'run', dir: 1.12, then: i === n - 1 ? 'flee' : 'run', mood: 'gasp', speed: 1.1 }); });
      k.move(k.shot([...order, { x: BX + R - 0.75, z: 0.5, h: 1, r: 0 }], { high: 3.7, up: 2.8, feet: 0.95, top: 0.45, sign: true }), 0.7); await k.wait(0.45); k.sign(); const b0 = bx; k.tween(0.8, (e) => { bx = b0 + (BX - b0) * e; });
      await k.wait(0.9); order.forEach((p, i) => { if (i < n - 1) k.look(p, EYE); }); await k.till(t0 + RUN - 0.55); k.order = order; order.forEach((p) => k.look(p, null)); await k.till(t0 + RUN - 0.05); crack('thwack', 2); k.w.bump(0.2); grumble.set({ vol: 0 }); k.tween(0.8, (e) => { bx = BX - 0.9 * e; }, ease.out); order.forEach((p, i) => { k.turn(p, 0.2).play(p, i % 2 ? 'dizzy' : 'idle', 'dizzy'); });
      await k.wait(0.9); const by = order[n - 2]; k.look(by, null).turn(by, -0.3).turn(lazy, 0.3).duo('scold', by, lazy, { secs: 2.2 }); order.slice(0, n - 2).forEach((p, i) => k.play(p, i % 2 ? 'huff' : 'jeer', 'cross')); await k.wait(2.2); await k.row(1.0, 0.3, 1.5);
    },
  },

  /** Look Out Below: high over the river, somebody looks down, and somebody else has fruit to let go of. One goes past. The other one doesn't. Everybody knows who it was: somebody else */
  vines: {
    size: 1.2, short: 3.2, foot: 'footwood', props: fruits,
    async play(k, make) {
      const [dupe, rogue, ...rest] = k.cast, n = k.ps.length, G = n > 3 ? 1.75 : 2, line = [...rest.slice(0, n > 3 ? 1 : 0), dupe, rogue, ...rest.slice(n > 3 ? 1 : 0)], X = (p) => (line.indexOf(p) - (n - 1) / 2) * G, Z = 0.1, dx = X(dupe), kind = Math.floor(Math.random() * 5), ripe = [make(kind), make(kind + 1)], WET = -1.5, plop = (x, z, s = 0.6) => { k.fx.splash(x, WET, z, s, k.arena); k.sfx('plunge', { vol: 0.6, at: { x } }); };
      line.forEach((p) => k.put(p, X(p), Z, 0)); ripe.forEach((g) => g.scale.setScalar(0.72)); const down = () => k.look(dupe, V(dx + 0.25, -5, 2.2)).play(dupe, 'guard', 'gasp'); down(); k.turn(rogue, -0.25).play(rogue, 'plot', 'grin'); rest.forEach((p, i) => k.play(p, ['whistle', 'scratch', 'corner'][i % 3], 'idle'));
      k.cut({ pos: [dx + 0.9, 5.4, 4.3], look: [dx + 0.45, -1.5, 0.75], fov: 46 }, k.shot(n > 2 ? line.slice(0, 4) : line, { high: 3, up: 2.6, feet: 0.86 }), 2.8); const bit = k.add(ball(0.05, 0x6e5232), [dx + 0.35, 0, 0.55]); k.tween(0.75, (e) => { bit.position.y = 1.5 * -e; }, ease.in).then(() => { k.drop(bit); if (k.arena && k.arena.splash) k.arena.splash(dx + 0.35, 0.6, 0.35); });
      await k.till(0.9); k.hold(rogue, ripe[0], 'R').play(rogue, 'sly', 'grin', { side: 1 }); k.wait(0.5).then(() => { k.tags = true; });
      await k.till(1.75); k.play(rogue, 'toss', 'innocent', { side: -1 }); await k.wait(0.14); k.sfx('toss', { at: k.pos(rogue) }); k.fly(ripe[0], V(dx + 0.12, WET, 1.0), 0.95, 1.7).then(() => { k.drop(ripe[0]); plop(dx + 0.12, 1); }); await k.wait(0.3); k.play(rogue, 'whistle', 'innocent');
      await k.till(3.0); k.play(dupe, 'idle', 'gasp').look(dupe, V(dx + 1, 5, 1)); await k.till(3.45); k.look(dupe, rogue).face(dupe, 'think'); await k.till(3.9); down(); k.face(dupe, 'think');
      await k.till(3.75); k.hold(rogue, ripe[1], 'R'); await k.till(4.05); k.look(rogue, null).play(rogue, 'toss', 'grin', { side: -1 }); await k.wait(0.14); k.sfx('toss', { at: k.pos(rogue) }); const head = () => k.spot(dupe, 'head', V(0, (k.a(dupe).body.crown || 0.6) * 0.85, 0)); await k.fly(ripe[1], head, 0.62, 1.2);
      k.joke().sfx('bonk', { at: k.pos(dupe) }); k.play(dupe, 'windmill', 'gasp'); k.fx.sparks.burst({ at: head(), n: 12, v: [0.4, 2, 1], s: 1.8, color: ['#7c8c42', '#c9b27a'], size: 0.07, flat: true, life: 0.6 }); k.fly(ripe[1], V(dx + 0.5, WET, 1.4), 0.75, 0.8).then(() => { k.drop(ripe[1]); plop(dx + 0.5, 1.4); }); k.play(rogue, 'whistle', 'innocent'); rest.forEach((p) => k.look(p, dupe).play(p, 'idle', 'gasp'));
      await k.wait(0.45); k.move(k.all(), 0.7); await k.wait(0.6); k.play(dupe, 'tell', 'cross', { at: k.a(rogue) }); k.sign(); const blame = [rogue, ...rest]; blame.forEach((p, i) => { const to = blame[i + 1] || (i ? rogue : dupe); k.wait(0.28 + i * 0.2).then(() => { k.look(p, null); if (i && i === blame.length - 1) k.play(p, 'oops', 'innocent'); else k.play(p, 'tell', 'cross', { at: k.a(to) }); }); });
      await k.wait(1.9); if (rest.length) rest.forEach((p, i) => k.play(p, i ? 'huff' : 'snigger', i ? 'cross' : 'laugh')); k.look(rogue, null); await k.duo('scold', dupe, rogue, { secs: 1.8 }); await k.row(0, Z, G);
    },
  },

  /** Paint Job: a lovely clean patch, and somebody strolls right across it. The answer flies past the culprit into somebody who has nothing to do with it (or the culprit says sorry with a hand on that nice clean back) */
  paint: {
    size: 1.4, short: 3.2, foot: 'footstone', props: async (w) => ({ art: w.r && w.hall && w.hall.arena ? (await import('./paint.js')).floorPaint(w, w.hall.arena) : null, pot: await prop('bucket') }),
    async play(k, { art, pot }) {
      const [neat, stray, ...rest] = k.cast, victim = rest[0], pat = !victim || Math.random() < 0.4, C = { x: -0.3, z: 1.55 }, Z = 1.62, dab = (p, x, z, r) => { if (art) art.stamp(0, x, z, r, p.color); };
      if (pat) k.from = 4.1; if (art) { k.add(art.mesh); k.bye.push(() => art.free()); k.w.tick(() => { if (k.on) art.flush(); }); } dab(neat, C.x, C.z, 1.0); for (let i = 0; i < 9; i++) dab(neat, C.x + Math.cos(i * 0.7) * 0.75, C.z + Math.sin(i * 0.7) * 0.5, 0.62);
      if (pot) { pot.traverse((o) => { if (o.name === 'bucketPaint') o.material.color.set(neat.color); }); pot.scale.setScalar(1.25); k.add(pot, [-2.0, 0, 0.35]); if (k.arena && k.arena.ground) k.arena.ground(pot, 0.5); }
      k.put(neat, C.x - 0.1, 0.1, 0).play(neat, 'wipe', 'smug'); k.put(stray, -6.1, Z, PI / 2); rest.forEach((p, i) => k.put(p, [3.9, -3.1, 1.75][i], [0.2, -0.4, -1.4][i], [-0.5, 0.5, -0.2][i])); rest.forEach((p, i) => k.play(p, ['huffhair', 'whistle', 'scratch'][i], 'idle'));
      k.cut({ pos: [-2.7, 2.2, 5.6], look: [-0.6, 0.6, 0.8], fov: 34 }, k.shot([neat, { x: -1.9, z: Z + 0.6 }, { x: 1.4, z: Z + 0.6 }], { high: 3.5, up: 3.4, feet: 0.82 }), 2.2); k.till(1).then(() => { k.tags = true; });
      const steps = { n: 0, x: -6 }; k.every(() => { const r = k.pos(stray); if (!steps.on || Math.abs(r.x - steps.x) < 0.5) return; steps.x = r.x; const s = steps.n++ % 2 ? 0.23 : -0.23, x = r.x + (steps.back ? 0.1 : -0.1), z = r.z + s; dab(stray, x, z, 0.2); for (const [a, b] of [[0.2, -0.17], [0.28, -0.06], [0.28, 0.06], [0.2, 0.17]]) dab(stray, x + (steps.back ? -a : a), z + b, 0.09); if (steps.n % 2) k.sfx('squash', { vol: 0.2, at: r }); });
      await k.till(0.75); k.play(neat, 'strut', 'smug'); steps.on = true; k.go(stray, 2.45, Z, 2.5, { mood: 'innocent', e: ease.lin, ry: 0.5, then: 'whistle' });
      await k.till(2.2); k.play(neat, 'freeze', 'gasp', { side: 1 }).look(neat, stray); k.move(k.shot([neat, stray, { x: -1.2, z: Z + 0.6 }], { high: 3.4, up: 3, feet: 0.86 }), 1.1); await k.till(3.0); k.look(neat, V(C.x, 0, 2)); rest.forEach((p) => k.look(p, V(C.x, 0, 1.5)).face(p, 'gasp'));
      await k.till(3.45); steps.on = false; k.look(neat, 'lens').play(neat, 'stamp', 'cross'); k.sfx('thwack', { vol: 0.25, at: k.pos(neat) });
      if (!pat) {
        await k.till(3.95); k.look(stray, V(2.6, 0, 3)); k.turn(neat, k.way(neat, stray)).look(neat, null).play(neat, 'throw', 'cross'); await k.wait(0.22); const drop = ball(0.2, new T.Color(neat.color).getHex()); k.add(drop, k.spot(neat, 'handR').toArray()); k.play(stray, 'bow', 'innocent').look(stray, null); k.sfx('fling', { at: k.pos(neat) }); k.look(victim, null).turn(victim, -0.6); k.move(k.shot([stray, victim], { high: 2.9, up: 2 }), 0.6);
        const belly = () => k.spot(victim, 'chest', V(0, -0.05, 0.18)); await k.fly(drop, belly, 0.62, 1.1); k.drop(drop); k.joke().sfx('painthit', { at: k.pos(victim) }); k.blob(victim, 'chest', [0.02, -0.04, 0.19], neat.color, 0.15); k.fx.sparks.burst({ at: belly(), n: 14, v: [0.6, 2, 1.4], s: 2, color: neat.color, size: 0.08, life: 0.5 }); dab(neat, k.pos(victim).x + 0.1, k.pos(victim).z + 0.6, 0.3); k.play(victim, 'freeze', 'gasp', { side: 1 });
        await k.wait(0.7); k.move(k.all(), 0.6); await k.wait(0.45); k.sign(); k.turn(victim, k.way(victim, neat) * 0.6).play(victim, 'stamp', 'cross'); await k.wait(0.35); k.turn(neat, 0.2).play(neat, 'tell', 'innocent', { at: k.a(stray) }); await k.wait(0.4); k.play(stray, 'oops', 'innocent'); rest.slice(1).forEach((p) => k.look(p, null).play(p, 'snigger', 'laugh'));
        await k.wait(1); const d = k.gap('scold', victim, stray); await k.go(victim, k.pos(stray).x + d, k.pos(stray).z - 0.1, 0.6, { ry: -0.2 }); await k.duo('scold', victim, stray, { secs: 1.8 });
      } else {
        await k.till(3.9); const g = k.gap('pat', stray, neat); steps.back = steps.on = true; k.move(k.shot([neat, { x: k.pos(neat).x + g, z: 0.1, h: 1.9 }], { high: 2.9, up: 2 }), 0.8); k.look(neat, null).go(stray, k.pos(neat).x + g, k.pos(neat).z - 0.05, 0.75, { mood: 'innocent', ry: 0 }); await k.till(4.05); k.play(neat, 'tell', 'cross', { side: 1 }); await k.till(4.7); steps.on = false; k.duo('pat', stray, neat); await k.wait(0.56); k.joke().sfx('paintslap', { at: k.pos(neat) }); k.blob(neat, 'chest', [0.03, -0.03, -0.17], stray.color, 0.12, true);
        await k.wait(0.6); k.turn(neat, PI - 0.15).play(neat, 'huff', 'cross'); await k.wait(0.6); k.move(k.all(), 0.6); await k.wait(0.45); k.sign(); k.turn(stray, 0).play(stray, 'snigger', 'laugh').look(stray, 'lens'); rest.forEach((p) => k.look(p, null).play(p, 'snigger', 'laugh'));
        await k.wait(1.7); k.turn(neat, 0.4).look(stray, null).play(neat, 'stamp', 'cross'); await k.wait(0.8); await k.duo('scold', neat, stray, { secs: 1.8 });
      }
      await k.row(0, 0.6, 1.8);
    },
  },

  /** Pass It On: one finger too many, and the humming nest comes down. Away with it, from paw to paw, to the one who is looking the other way and thinks it is a present */
  hornets: {
    size: 1.4, short: 3.3, hide: ['rock2', 'rock3'], props: async () => ({ nest: await thing('nest', 0xc8a266, 0.4), bees: (await Promise.all([1, 2, 3, 4].map(() => prop('hornet')))).filter(Boolean) }),
    async play(k, { nest, bees }) {
      const l = k.cast, n = l.length, poker = l[0], last = l[n - 1], G = n > 4 ? 1.62 : 1.8, X = (i) => (i - (n - 1) / 2) * G + 0.45, Z = 0.55, NX = X(0) - 1, NZ = Z + 0.4, TOP = 1.85, S1 = n > 4 ? 0.46 : 0.52;
      l.forEach((p, i) => k.put(p, X(i), Z, 0)); nest.scale.setScalar(0.95); k.add(nest, [NX, TOP, NZ]); const string = k.add(new T.Mesh(new T.CylinderGeometry(0.022, 0.03, 9, 6).translate(0, 4.5, 0), new T.MeshLambertMaterial({ color: 0x4d5a2c })), [NX, TOP + 0.3, NZ]); string.castShadow = true;
      // there is light inside the paper, and more of it the angrier they are
      const paper = []; nest.traverse((o) => { if (!o.isMesh || !o.material.emissive) return; const c = o.material.clone(); c.color.set(0xe0b98a); c.emissive.set(0xff6410); o.material = c; paper.push(c); });
      let mode = 'hang', who = null, rage = 0.15; const at = V(0, 0, 0), hum = k.loop('buzz', { vol: 0.3, near: 0.8, pitch: 0.05 }), anger = (r, vol) => { rage = r; hum.set({ vol, pitch: r, near: 1 }); };
      k.every((dt, t) => {
        const s = Math.sin(t * 34) * 0.06 * rage; for (const c of paper) c.emissiveIntensity = 0.03 + 0.2 * rage + (0.02 + 0.08 * rage) * Math.sin(t * 5); if (mode === 'hang') { const z = Math.sin(t * 1.4) * 0.03; nest.rotation.z = z * 1.5 + s; string.rotation.z = z; nest.position.set(NX, TOP, NZ); }
        else if (mode === 'hand' && who) { at.copy(k.spot(who, 'handL')).add(k.spot(who, 'handR')).multiplyScalar(0.5); const y = k.a(who).root.rotation.y; at.x += Math.sin(y) * 0.1; at.z += Math.cos(y) * 0.1; at.y = Math.min(at.y, k.pos(who).y + 0.31 * k.big); nest.position.lerp(at, 1 - Math.exp(-dt * 24)); nest.rotation.set(s, 0, s * 2); }
        bees.forEach((b, i) => { b.visible = rage > 0.9 && nest.visible; const g = t * (4.4 + i * 0.7) + i * 1.6, q = 0.75 + 0.2 * Math.sin(t * 3 + i * 2); b.position.set(nest.position.x + Math.cos(g) * q, nest.position.y + 0.45 + 0.3 * Math.sin(t * 5 + i * 1.9), nest.position.z + Math.sin(g) * q); b.rotation.y = -g; const w = b.getObjectByName('hornetWings'); if (w) w.scale.y = 0.3 + Math.abs(Math.sin(t * 70 + i)); });
      }); bees.forEach((b) => { b.visible = false; b.scale.setScalar(1.3); k.add(b); });
      k.turn(poker, -0.9).play(poker, 'sniff', 'think', { side: -1 }); l.slice(1).forEach((p, i) => (p === last ? k.turn(p, 0.7).play(p, 'whistle', 'innocent') : k.play(p, ['scratch', 'huffhair', 'idea'][i % 3], 'idle')));
      k.cut({ pos: [NX - 0.7, 1.7, 5.0], look: [NX + 0.45, 1.5, 0.2], fov: 32 }, k.shot([poker, l[1], { x: NX, z: NZ, h: 2.3 }], { high: 2.9, up: 1.8, side: -0.26 }), 2.4); k.till(1).then(() => { k.tags = true; });
      await k.till(0.65); k.turn(poker, k.way(poker, { x: NX, z: NZ })).play(poker, 'poke', 'grin', { y: 0.95, z: 0.48 }); await k.till(1.15); anger(0.4, 0.28); await k.till(1.7); k.sfx('creak', { vol: 0.5, at: { x: NX } }); k.look(l[1], poker);
      await k.till(1.88); mode = 'fall'; k.tween(0.2, (e) => { nest.position.set(NX + 0.35 * e, TOP - 0.6 * e, NZ); }, ease.in).then(() => { who = poker; mode = 'hand'; }); k.tween(0.3, (e) => { string.position.y = TOP + 0.3 + 7 * e; }, ease.in); k.sfx('swing', { vol: 0.4 }); k.play(poker, 'hold', 'gasp'); await k.wait(0.22); k.sfx('grab', { at: k.pos(poker) }); anger(0.6, 0.42); k.w.bump(0.08);
      await k.wait(0.2); k.turn(poker, 0).look(poker, 'lens'); await k.till(2.6); k.look(poker, null); k.along(() => k.shot([{ x: clamp(nest.position.x, X(0) + 0.2, X(n - 1) - 0.2), z: Z, h: 1.95, r: 0.9 }], { high: 2.1, up: 1.5, feet: 1.06, crop: true }), 6); const path = n === 2 ? [0, 1, 0, 1] : l.map((_, i) => i);
      for (let i = 0; i + 1 < path.length; i++) {
        const a = l[path[i]], b = l[path[i + 1]], d = path[i + 1] > path[i] ? 1 : -1, end = i === path.length - 2; k.turn(a, d * 0.9).play(a, 'throw', 'gasp'); if (!end) k.turn(b, -d * 0.5).look(b, null).play(b, 'hold', 'gasp'); await k.wait(0.12); mode = 'fly'; k.sfx('toss', { vol: 0.6, at: k.pos(a) });
        const to = k.pos(b).clone().add(V(-d * 0.12, 0.62 * k.big, 0.4)), from = nest.position.clone(); await k.tween(S1 - 0.12, (e) => { nest.position.lerpVectors(from, to, e); nest.position.y += Math.sin(e * PI) * 0.75; nest.rotation.z = -d * e * 5; }, ease.lin); who = b; mode = 'hand'; k.sfx('grab', { vol: 0.7, at: k.pos(b) }); k.turn(a, d * 0.35).play(a, end ? 'freeze' : 'idle', end ? 'gasp' : 'grin'); if (end) k.turn(b, 0.1).play(b, 'hold', 'happy');
      }
      const rest = k.but(last); rest.forEach((p) => k.look(p, last)); anger(0.75, 0.34); await k.wait(0.3); k.look(last, 'lens').play(last, 'guard', 'smug'); await k.wait(0.7); k.play(last, 'hold', 'gasp').look(last, nest.position); await k.wait(0.4); anger(1, 1); k.joke().sfx('nestburst', { at: k.pos(last) }); k.w.bump(0.15); k.move(k.all(), 0.6); await k.wait(0.35); k.sign(); rest.forEach((p, i) => { k.look(p, null); k.wait(0.1 * i).then(() => k.play(p, 'tell', 'cross', { at: k.a(last) })); }); const x0 = k.pos(last).x; k.look(last, null).play(last, 'panic', 'gasp'); await k.wait(0.55);
      rest.forEach((p, i) => k.go(p, k.pos(p).x - 0.65 + 0.15 * (rest.length - 1 - i), Z - 0.4 - (i % 2) * 0.6, 0.5, { clip: 'flee', ry: 0.9, mood: 'gasp' })); k.wait(0.05).then(() => k.move(k.all(), 0.5)); await k.go(last, x0 + 0.25, Z + 0.4, 0.4, { clip: 'flee', then: null }); await k.go(last, x0 - 0.5, Z + 0.6, 0.5, { clip: 'flee', then: 'throw', ry: 0 }); await k.wait(0.12); mode = ''; who = null; k.sfx('toss'); const y0 = nest.position.y, x1 = nest.position.x; k.tween(0.8, (e) => { nest.position.y = y0 + 9 * e; nest.position.x = x1 + 2.4 * e; nest.rotation.z = e * 6; }, ease.out); k.tween(1.2, (e) => { hum.set({ vol: 0.9 * (1 - e) }); });
      await k.wait(0.85); nest.visible = false; rage = 0; rest.forEach((p, i) => k.play(p, ['oops', 'whistle', 'snigger'][i % 3], ['innocent', 'innocent', 'laugh'][i % 3])); k.play(last, 'stamp', 'cross'); await k.wait(1.2); await k.row(0, Z, 1.7);
    },
  },

  /** Banana Bandits: my bananas, all of them. While two pull at one, the rest goes for a walk */
  heist: {
    size: 1.4, short: 3.3, hide: ['rock2', 'rock3'], props: async () => ({ heap: [await thing('bunch'), await thing('bunch'), await thing('bunch')], one: await thing('banana') }),
    async play(k, { heap, one }) {
      const [miser, thief, ...rest] = k.cast, n = k.ps.length, taker = rest[0] || thief, Z = 0.85, pile = k.add(new T.Group(), [0, 0, Z]), H = 0.53 * k.big;
      [[-0.32, 0, 0.05, 0.4], [0.3, 0, 0.1, -0.7], [0, 0.2, 0, 1.9]].forEach((q, i) => { const g = heap[i]; g.position.set(q[0], q[1], q[2]); g.rotation.y = q[3]; g.scale.setScalar(1.25); pile.add(g); }); if (k.arena && k.arena.ground) k.arena.ground(pile, 0.7); one.scale.setScalar(1.95);
      let bearer = null; k.every((dt) => { if (!bearer) return; const r = k.a(bearer).root, a = r.rotation.y, want = V(r.position.x + Math.sin(a) * 0.42 * k.big, r.position.y + 0.2 * k.big, r.position.z + Math.cos(a) * 0.42 * k.big); pile.position.lerp(want, 1 - Math.exp(-dt * 16)); });
      k.put(miser, 0, -0.15, 0).play(miser, 'guard', 'smug'); k.put(thief, 4.0, 0.5, -0.5).play(thief, 'plot', 'grin'); rest.forEach((p, i) => k.put(p, [-3.0, -2.45, -1.05][i], [0.75, -1.3, -1.75][i], [0.7, 0.4, 0.25][i]).play(p, ['whistle', 'huff', 'scratch'][i], 'idle').look(p, miser));
      k.cut({ pos: [1.3, 1.9, 4.6], look: [0.05, 0.75, 0.4], fov: 32 }, k.shot([miser, { x: 1.7, z: 0.3, h: 1.8 }, { x: -0.7, z: 0.9 }], { high: 2.7, up: 2.1 }), 2.6); k.till(0.9).then(() => { k.tags = true; });
      await k.till(0.95); k.go(thief, 1.12, 0.6, 1.05, { clip: 'sneak', mood: 'grin', ry: -1.15 }); await k.till(1.3); k.look(thief, 'lens'); await k.till(1.75); k.look(thief, null);
      await k.till(2.0); k.play(thief, 'poke', 'grin', { y: 0.35, z: 0.55 }); await k.till(2.35); k.sfx('bananagrab', { at: k.pos(thief), vol: 0.8 }); k.hold(thief, one, 'R'); const T0 = 2.75, gapT = k.gap('tug', miser, thief); k.go(thief, 0.35 + gapT, -0.1, 0.4, { ry: -PI / 2, mood: 'happy' }); k.go(miser, 0.35, -0.1, 0.35, { ry: PI / 2, mood: 'gasp', clip: 'walk' });
      await k.till(T0); k.move(k.shot([{ x: 0.35, z: 0, h: 2 }, { x: 0.35 + gapT, z: 0, h: 2 }, rest[0] ? { x: -1.1, z: 0.8, h: 2 } : { x: -0.5, z: 0.8 }], { high: 3, up: 2.2 }), 0.9); one.updateWorldMatrix(true, false); const from = one.getWorldPosition(V(0, 0, 0)), q0 = one.getWorldQuaternion(new T.Quaternion()), flat = new T.Quaternion(); let u = 0; k.drop(one); k.add(one); one.position.copy(from); one.quaternion.copy(q0); const mid = V(0, 0, 0), grip = (s) => (i, v) => v.copy(mid).add(V(s * (0.1 + (i ? 0.1 : 0)) * k.big, 0, 0)); let on = true; k.every((dt) => { if (!on) return; mid.copy(k.pos(miser)).add(k.pos(thief)).multiplyScalar(0.5); mid.y = H; u = Math.min(1, u + dt * 5); one.position.lerpVectors(from, mid, u); one.quaternion.copy(q0).slerp(flat, u); }); k.duo('tug', miser, thief, { secs: 2, a: { grip: grip(-1) }, b: { grip: grip(1) } }); k.face(miser, 'cross').face(thief, 'cross'); k.sfx('snatch', { at: k.pos(miser) });
      if (rest[0]) { k.look(rest[0], null).go(rest[0], -0.95, Z - 0.05, 0.75, { clip: 'sneak', mood: 'grin', ry: PI / 2 }); rest.slice(1).forEach((p) => k.look(p, 'lens').play(p, 'shush', 'grin', { side: 1 })); await k.till(3.75); bearer = rest[0]; k.sfx('grab', { at: k.pos(rest[0]), vol: 0.6 }); k.go(rest[0], -2.75, 0.75, 1.0, { clip: 'sneak', dir: -0.65, ry: 0.2, mood: 'grin' }); }
      await k.till(4.7); on = false; k.hold(miser, one, 'R').play(miser, 'sitdown', 'gasp', { mate: k.a(thief) }); k.go(miser, k.pos(miser).x - 0.35, -0.1, 0.25, { clip: 'sitdown', dir: PI / 4, then: null }); k.sfx('trip', { at: k.pos(miser) }); k.puff(k.pos(miser).x - 0.3, 0); k.play(thief, 'snigger', 'laugh', { at: k.a(miser) }); if (!rest[0]) { await k.wait(0.25); k.go(thief, 0.95, Z, 0.35, { clip: 'walk', ry: -PI / 2 }); await k.wait(0.4); bearer = thief; k.sfx('grab', { at: k.pos(thief), vol: 0.6 }); k.go(thief, 3.1, 0.7, 0.95, { clip: 'sneak', dir: 0.65, ry: -0.2, mood: 'grin' }); }
      await k.till(5.35); k.look(miser, V(0, 0, 1.4)); if (rest[0]) k.look(thief, V(0, 0, 1.2)).face(thief, 'gasp'); k.move(k.shot([...k.ps, { x: rest[0] ? -3.5 : 3.85, z: 1.1, r: 0.1 }], { high: 4, up: 3, feet: 0.95, top: 0.45, sign: true }), 0.8); await k.till(5.85); k.joke().look(miser, 'lens').face(miser, 'gasp'); if (rest[0]) k.look(thief, 'lens'); await k.wait(0.3); k.sign();
      await k.wait(0.7); k.look(taker, 'lens').play(taker, 'idle', 'smug'); await k.wait(0.8); k.look(miser, null).turn(miser, 0).play(miser, 'stamp', 'cross'); k.hold(miser, null); if (rest[0]) k.look(thief, null).play(thief, 'tell', 'cross', { at: k.a(taker) }); await k.wait(0.9);
      const s = k.pos(taker).x < k.pos(miser).x ? -1 : 1, d = k.gap('scold', miser, taker); bearer = null; k.tween(0.3, (e) => { pile.position.y *= 1 - e; }); k.go(miser, k.pos(taker).x - s * d, k.pos(taker).z - 0.05, 0.8, { ry: 0 }); await k.wait(0.85); k.look(taker, null).duo('scold', miser, taker, { secs: 1.8 }); await k.wait(1.9); void n; await k.row(0, 0.1, 1.7);
    },
  },
};

/** the scene of this game, ready behind the leaves, or null */
export async function sketch(world, c, id, players, o = {}) {
  const S = SCENES[id], ps = players.filter((p) => world.actor(p)); if (!S || !world.on || !world.hall || ps.length < 2) return null; const h = world.hall, dead = () => world.hall !== h || (c && c.signal && c.signal.aborted);
  let things = {}; try { things = S.props ? await S.props(world) : {}; } catch (e) { console.warn('sketch', id, e.message); } if (dead()) return null; if (h.sketch) h.sketch.stop();
  let sign = null; const said = new Promise((ok) => { sign = ok; }), k = new Skit(world, c, ps, { ...S, ...o }); k.sign = () => { if (k.cue && !k.ahead) k.cue.hit('sign'); k.come = k.t; sign(); }; world.busyLine = true;
  const api = { skit: k, set() { if (k.runs || !k.on) return; k.runs = true; k.last = world.clock.t(); if (c && c.audio && c.audio.cue) k.cue = c.audio.cue(id, { short: !!o.short }); for (const l of k.loops) l.go(); }, play() { api.set(); return said; }, stop() { k.stop(); sign(); if (h.sketch === api) h.sketch = null; }, /** is the name to be seen over the head? Not in the very first, close picture */ named() { return k.tags; } }; h.sketch = api;
  S.play(k, things).then(() => { sign(); k.linger(); }, (e) => { console.error('sketch', id, e); sign(); }); if (o.short) await k.skip((k.from || S.short) - LEAD); return dead() ? (api.stop(), null) : api;
}
/** has this show had this game already? Then the short version will do */
const SEEN = new WeakMap(); export function again(c, id) { const g = c && c.game && c.game.log; if (!g) return false; const l = SEEN.get(g) || new Set(), was = l.has(id); l.add(id); SEEN.set(g, l); return was; }
