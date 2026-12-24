// Walking games: a sideways phone with a thumb stick and one button (src/phone/widgets/stick.js), and people who walk, bump and get knocked about. Example: stroll.js.
//   round: { side: true, … }   phones stay sideways from the title to the result; ctx.look() then keeps to the sideways layout too
//   const w = new Walk(ctx, { players, verb: 'Shove', hint, cool: 900, speed: 5.5, radius: 0.45, bounds: {r: 10} or {w: 20, d: 12}, solids: [{x, z, r}, {x, z, w, d}], press(p, body) {…} })
//   ctx.raf((dt) => { w.step(dt); for (const p of w.ps) { const b = w.body(p); actor.root.position.set(b.sx, 0, b.sz); actor.root.rotation.y = b.sa; } })
//   w.live = false      nobody moves or presses (lesson, count-in, finish) · w.get(p) → {x, y, mag} the stick, right = +x, down the screen = +y = +z in the scene
//   press(p, body)      only comes when the button is ready. A press up to 170 ms too early waits and still counts, and body.a already points where the thumb does. Return false = could not do it now, no rest for the button
//   w.out(p, 'text')    they are out: the phone rests, the body is no longer in the way · w.back(p, x, z) · w.phone(p, {verb, hint, text}) changes the phone
//   w.lost(p, 'why', {verb, …})  out, but with something left to do: two seconds of 'Out' and the reason, then the controls for what comes next
//   w.say(p, 'Pushed by Sam')   a line on the phone while the thumbs go on
//   w.bot(p, think)     robots: think(p, body) a few times a second → {x, y, press?} or null = stand still. Late and a little off, by p.skill. Does nothing for people
//   body: x z (now) · sx sz sa (draw these) · vx vz (own steps) · kx kz (knocked) · speed · run 0..1 (how fast compared with full speed) · pace (1 = normal, 0.5 = in mud) · stunned · on (false = not in the way) · steer (false = the game moves it)
//   body.knock(dx, dz, force, stun ms, by, hold ms)   slides about force/5 metres; hold: stands still that long first, so that the blow lands before the flight · body.freeze(ms) the same for whoever hit
//   body.put(x, z, angle) puts it down. Only the two who meet stand still: everybody else plays on
//   w.fair(list) · w.near(body, list) · w.deal(list)   nobody has it easier for having joined first: use them wherever the order of players decides who is hit or served
//   w.wake()            after a ctx.look(): the phones get stick and button back
//   w.close() in finally.  Floor(…) is the same physics without players or phones.
import { clamp } from '../../shared/util.js';

const H = 1 / 120, START = 0.075, HALT = 0.05, SLIP = 0.2, EARLY = 170, STALE = 600, OUT = 1900, turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export class Body {
  constructor(o = {}) { Object.assign(this, { x: 0, z: 0, vx: 0, vz: 0, kx: 0, kz: 0, a: 0, r: 0.45, speed: 5.5, pace: 1, mass: 1, on: true, steer: true, stun: 0, held: 0, wx: 0, wy: 0, by: null }, o); this.put(this.x, this.z, this.a); }
  put(x, z, a = this.a) { this.x = this.px = this.sx = x; this.z = this.pz = this.sz = z; this.a = this.pa = this.sa = a; this.vx = this.vz = this.kx = this.kz = 0; this.stun = this.held = 0; return this; }
  get stunned() { return this.stun > 0; }
  get run() { return Math.min(1, Math.hypot(this.vx, this.vz) / this.speed); }
  /** dx, dz = direction (any length), force in metres a second */
  knock(dx, dz, force, stun = 260, by = null, hold = 0) { const d = Math.hypot(dx, dz) || 1; this.kx = dx / d * force; this.kz = dz / d * force; this.vx *= 0.2; this.vz *= 0.2; this.stun = Math.max(this.stun, stun / 1000); this.by = by; return this.freeze(hold); }
  /** the short stop when a blow lands. Speeds are kept and carry on afterwards */
  freeze(ms) { this.held = Math.max(this.held, ms / 1000); return this; }
  /** one fixed step: quick off the mark, quicker to stop, quickest to turn round */
  move() {
    this.px = this.x; this.pz = this.z; this.pa = this.a; if (this.held > 0) { this.held -= H; return; } if (this.stun > 0) this.stun -= H; const go = this.steer && !(this.stun > 0), max = this.speed * this.pace, tx = go ? this.wx * max : 0, tz = go ? this.wy * max : 0;
    let dx = tx - this.vx, dz = tz - this.vz; const d = Math.hypot(dx, dz), still = !tx && !tz, back = tx * this.vx + tz * this.vz < 0, step = this.speed / (still ? HALT : back ? START * 0.62 : START) * H; if (d > step) { dx *= step / d; dz *= step / d; } this.vx += dx; this.vz += dz;
    const f = Math.exp(-H / SLIP); this.kx *= f; this.kz *= f; if (Math.abs(this.kx) + Math.abs(this.kz) < 0.05) this.kx = this.kz = 0;
    this.x += (this.vx + this.kx) * H; this.z += (this.vz + this.kz) * H;
    if (go && Math.hypot(this.wx, this.wy) > 0.05) { const t = turnTo(this.a, Math.atan2(this.wx, this.wy)); this.a += t * (1 - Math.exp(-H * 18)); } // face where the thumb points, 0 = towards the audience
  }
  /** out of something solid whose surface faces nx, nz; keeps the sliding part of the movement */
  off(nx, nz, deep) { this.x += nx * deep; this.z += nz * deep; const v = this.vx * nx + this.vz * nz, k = this.kx * nx + this.kz * nz; if (v < 0) { this.vx -= nx * v; this.vz -= nz * v; } if (k < 0) { this.kx -= nx * k * 1.35; this.kz -= nz * k * 1.35; } }
}

/** bodies, solids and bounds. step(dt) runs whole steps of 1/120 s, whatever the picture rate; sx, sz, sa lie in between so that movement looks even */
export class Floor {
  constructor({ bounds = null, solids = [], onTouch = null } = {}) { this.bodies = []; this.solids = solids; this.bounds = bounds; this.onTouch = onTouch; this.left = 0; }
  add(b) { this.bodies.push(b); return b; }
  step(dt) {
    this.left = Math.min(1.2, this.left + dt); while (this.left >= H) { this.left -= H; this.tick(); if (this.each) this.each(H); }
    const k = this.left / H; for (const b of this.bodies) { b.sx = b.px + (b.x - b.px) * k; b.sz = b.pz + (b.z - b.pz) * k; b.sa = b.pa + (b.a - b.pa) * k; }
  }
  tick() {
    const B = this.bodies.filter((b) => b.on); if ((this.odd = !this.odd)) B.reverse(); /* in a crush it matters who is looked at first */ for (const b of B) b.move();
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j], dx = b.x - a.x, dz = b.z - a.z, min = a.r + b.r, d2 = dx * dx + dz * dz; if (d2 >= min * min) continue; const d = Math.sqrt(d2), nx = d ? dx / d : 1, nz = d ? dz / d : 0, k = b.mass / (a.mass + b.mass), deep = min - d;
      a.x -= nx * deep * k; a.z -= nz * deep * k; b.x += nx * deep * (1 - k); b.z += nz * deep * (1 - k);
      const hit = (a.kx - b.kx) * nx + (a.kz - b.kz) * nz; if (hit > 1) { const h = hit * 0.55; a.kx -= nx * h; a.kz -= nz * h; b.kx += nx * h; b.kz += nz * h; } // whoever is knocked into somebody passes it on
      if (this.onTouch) this.onTouch(a, b, Math.max(0, hit));
    }
    for (const b of B) this.keepIn(b);
  }
  keepIn(b) {
    for (const s of this.solids) {
      if (s.on === false) continue; const dx = b.x - s.x, dz = b.z - s.z;
      if (s.r) { const d = Math.hypot(dx, dz), m = b.r + s.r; if (d < m) b.off(d ? dx / d : 0, d ? dz / d : 1, m - d); continue; }
      const hw = s.w / 2, hd = s.d / 2, cx = clamp(dx, -hw, hw), cz = clamp(dz, -hd, hd), ex = dx - cx, ez = dz - cz, d = Math.hypot(ex, ez);
      if (d > 0) { if (d < b.r) b.off(ex / d, ez / d, b.r - d); } else if (hw - Math.abs(dx) < hd - Math.abs(dz)) b.off(dx < 0 ? -1 : 1, 0, hw - Math.abs(dx) + b.r); else b.off(0, dz < 0 ? -1 : 1, hd - Math.abs(dz) + b.r);
    }
    const o = this.bounds; if (!o) return;
    if (o.r) { const x = b.x - (o.x || 0), z = b.z - (o.z || 0), d = Math.hypot(x, z), m = o.r - b.r; if (d > m) b.off(-x / d, -z / d, d - m); return; }
    const mx = o.w / 2 - b.r, mz = o.d / 2 - b.r, x = b.x - (o.x || 0), z = b.z - (o.z || 0); if (x > mx) b.off(-1, 0, x - mx); if (x < -mx) b.off(1, 0, -mx - x); if (z > mz) b.off(0, -1, z - mz); if (z < -mz) b.off(0, 1, -mz - z);
  }
}

export class Walk extends Floor {
  constructor(ctx, o = {}) {
    super(o); this.ctx = ctx; this.o = o; this.ps = o.players || ctx.players.slice(); this.live = true; this.guide = null; this.now = 0; this.S = new Map(); ctx.side = true;
    for (const p of this.ps) this.S.set(p, { x: 0, y: 0, tx: 0, ty: 0, seen: -1e9, n: 0, done: 0, want: -1e9, ready: 0, out: false, props: { verb: o.verb === undefined ? 'Go' : o.verb, hint: o.hint, name: o.name, wait: o.cool || 0 }, body: this.add(new Body({ r: o.radius || 0.45, speed: o.speed || 5.5, p })) });
    this.h = ctx.open({ w: 'stick', to: this.ps, p: (p) => this.S.get(p).props, fast: (p, d) => this._stick(p, d), input: (p, k, d) => { const s = this.S.get(p); if (k === 'press') { s.want = this.now; s.used = true; s.fair = this.now >= s.ready - EARLY; } else if (k === 'release' && d && d.b === 'stick' && d.n >= s.n) { s.n = s.done = d.n; s.tx = s.ty = 0; } } });
  }
  _stick(p, d) {
    const s = this.S.get(p); if (!s || !d || typeof d.x !== 'number' || typeof d.y !== 'number' || !isFinite(d.x + d.y)) return; const n = +d.n || 0; if (n < s.n || (n === s.done && n && (d.x || d.y))) return; // a straggler from a touch that is already over
    const m = Math.max(1, Math.hypot(d.x, d.y)); s.n = n; s.tx = d.x / m; s.ty = d.y / m; s.seen = this.ctx.clock.t();
  }
  body(p) { return this.S.get(p).body; }
  get(p) { const s = this.S.get(p); return { x: s.x, y: s.y, mag: Math.min(1, Math.hypot(s.x, s.y)) }; }
  /** is the button ready? */
  ready(p) { const s = this.S.get(p); return this.live && !s.out && this.now >= s.ready && !s.body.stunned && !(s.body.held > 0); }
  /** make the button rest for ms from now (0 = ready at once) */
  cool(p, ms) { const s = this.S.get(p); s.ready = this.now + ms; this.h.patch(p, { cool: ms }); }
  phone(p, props) { const s = this.S.get(p); Object.assign(s.props, props); this.h.set(p, { ...s.props }); }
  out(p, text = 'You are out. Watch the TV') { const s = this.S.get(p); s.out = true; s.tx = s.ty = s.x = s.y = 0; s.body.wx = s.body.wy = 0; s.body.on = false; this.phone(p, { off: true, good: false, text }); }
  /** why, for as long as it takes to read, then what they can do from now on (nothing given: the phone rests) */
  lost(p, why, next) { const s = this.S.get(p), n = (s.lost = (s.lost || 0) + 1); s.tx = s.ty = s.x = s.y = 0; s.body.wx = s.body.wy = 0; this.phone(p, { off: true, good: false, big: 'Out', text: why }); if (next) this.ctx.wait(OUT).then(() => { if (this.h.open && s.lost === n && !p.gone) this.phone(p, { off: false, good: undefined, big: '', text: undefined, ...next }); }, () => {}); }
  say(p, text, ms = 1700) { if (p.bot) return; const s = this.S.get(p), n = (s.told = (s.told || 0) + 1); this.h.patch(p, { note: text }); this.ctx.wait(ms).then(() => { if (this.h.open && s.told === n) this.h.patch(p, { note: '' }); }, () => {}); }
  back(p, x, z) { const s = this.S.get(p); s.out = false; s.body.on = true; if (x !== undefined) s.body.put(x, z); this.phone(p, { off: false, good: undefined }); this.cool(p, 0); }
  bot(p, think) { if (p.bot) this.S.get(p).bot = { think, next: Math.random() * 300, todo: [], x: 0, y: 0 }; }
  /** a robot looks a few times a second and its hands follow later, a little crooked */
  _bot(p, s) {
    const b = s.bot, k = p.skill === undefined ? 0.5 : p.skill; if (this.live && this.now >= b.next) { b.next = this.now + 130 + Math.random() * 90 + (1 - k) * 140; const w = b.think(p, s.body) || {}, m = Math.max(1, Math.hypot(w.x || 0, w.y || 0)), c = (Math.random() - 0.5) * (0.12 + (1 - k) * 0.5), x = (w.x || 0) / m, y = (w.y || 0) / m; b.todo.push({ at: this.now + 130 + (1 - k) * 190 + Math.random() * 60, x: x * Math.cos(c) - y * Math.sin(c), y: x * Math.sin(c) + y * Math.cos(c), press: w.press }); }
    while (b.todo.length && b.todo[0].at <= this.now) { const w = b.todo.shift(); b.x = w.x; b.y = w.y; if (w.press) { s.want = this.now; s.used = true; } } const f = 1 - Math.exp(-H / 0.06); s.tx += (b.x - s.tx) * f; s.ty += (b.y - s.ty) * f; if (!b.x && !b.y && Math.hypot(s.tx, s.ty) < 0.05) s.tx = s.ty = 0;
  }
  tick() {
    this.now += H * 1000; const real = this.ctx.clock.t(), f = 1 - Math.exp(-H / 0.014);
    for (const [p, s] of this.S) {
      if (p.gone) s.body.on = false; if (s.out) continue; const g = this.guide; if (g) { s.body.wx = g.p === p ? g.x : 0; s.body.wy = g.p === p ? g.y : 0; continue; } // the lesson moves one of them, the rest watch
      if (s.bot) this._bot(p, s); else if (real - s.seen > STALE) s.tx = s.ty = 0; // the phone went quiet: stand still
      if (!s.tx && !s.ty) s.x = s.y = 0; else { s.x += (s.tx - s.x) * f; s.y += (s.ty - s.y) * f; } s.body.wx = this.live ? s.x : 0; s.body.wy = this.live ? s.y : 0;
      if (this.now - s.want <= EARLY) { if (this.ready(p) && this.o.press) { if (Math.hypot(s.tx, s.ty) > 0.35) s.body.a = Math.atan2(s.tx, s.ty); /* it goes where the thumb points, not where the body has got to */ if (this.o.press(p, s.body) !== false) { s.want = -1e9; if (this.o.cool) this.cool(p, this.o.cool); } } }
      else if (s.want > -1e9) { s.want = -1e9; if (s.fair && !p.bot && this.live && !s.out) this.h.patch(p, { cool: Math.max(0, s.ready - this.now), dud: 1 }); } // nothing came of it: the phone started its ring for nothing
    }
    super.tick();
  }
  /** the list, and the other way round every second time: whoever joined first must not always be looked at first */
  fair(l) { this.flip = !this.flip; return this.flip ? l : l.slice().reverse(); }
  /** everybody else, nearest first: the nearest one is hit, not the first in the list */
  near(b, l) { return l.filter((o) => o !== b).sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z)); }
  /** who starts where is drawn: every body gets its own slot, 0 to n - 1 */
  deal(l) { l.map((b) => [Math.random(), b]).sort((a, b) => a[0] - b[0]).forEach((e, i) => { e[1].slot = i; }); return l; }
  /** has this player used the button since wake()? */
  pressed(p) { return !!this.S.get(p).used; }
  /** hand the phones their controller back after ctx.look() */
  wake() { for (const [p, s] of this.S) { s.used = false; this.h.set(p, { ...s.props }); } }
  close() { this.h.close(); }
}
