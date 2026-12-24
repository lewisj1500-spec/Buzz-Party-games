// The monkeys of a walking game seen from above: everybody stands in a soft ring of their own colour (a light line inside and a shade round it make it show on any floor), its nose points where they face;
// a small plate over the head (_tags.js), a body that runs, stumbles and squashes, and what happens to those who are out. All five are drawn exactly alike, so nobody has it easier to find theirs.
//   const T5 = new Troop(show, m, { seat: (nth out) => ({x, z, y, ry}), arrow: true })     then every frame: T5.put(body, on)
//   Weight comes by itself from how the body moves: it leans into every start, stop, turn and shove, kicks up dust when it sets off, skids or slides, trembles while a blow lands (body.held) and gives way when it comes down.
//   o.ground: colours of the dust, or (p) => colours · o.step: what their feet sound like, 'stone' | 'earth' | 'wood' | 'wet' · body.teeter = true: arms out at the edge
//   T5.play() the game is on: the names fold down to signs · T5.note(p, 'Pushed by Sam') says what happened to them, right there · T5.phew(p) that was close
//   T5.fling(p, body) flies to its seat · T5.hide(p) · T5.hop(p) · T5.hit(p, by, {x, z, dx, dz, k}) · T5.land(x, z, k) · T5.guard(p, ms) nobody can touch them yet · T5.win(p | [p, q], body) the winner in close-up · T5.only([p, q], shot) the demonstration, the others wait and squabble · T5.only(null) it is over · T5.ready(p) · T5.between() · T5.carry(p, object | null) · T5.done()
import { T, V, tidy } from './_craft.js';
import { run } from '../world.js';
import { pushOff } from '../actor.js';
import { Tags, crown } from './_tags.js';
import { mischief, prank, ready as attention } from '../cast/monkey-mischief.js';
const PI = Math.PI, gently = (k) => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lim = (v, m) => Math.max(-m, Math.min(m, v)), flat = (c, a = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, toneMapped: false });
/** the winner's picture: a camera below their eyes, their feet this far down on the board */
const FOV = 36, EYE = 1.05, FEET = 940, /** metres a second */ FAST = 2;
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

/** the camera for whoever has won, where a game has no Troop: at = where they stand, k: their size (1.55 = 1), n: how many, rise: how much higher the camera is than for the others */
export function heroShot(w, at, k, n = 1, rise = 1) { const far = 6.75 * k * (1 + (n - 1) * 0.3), h = EYE * k * rise, F = 540 / Math.tan(FOV * PI / 360), off = w._fr ? w._fr[1] : 0; return { pos: [at.x, at.y + h, at.z + far], look: [at.x, at.y + h - Math.tan(Math.atan2(h, far) - Math.atan((FEET - 540 - off) / F)) * far, at.z], fov: FOV }; }

/**
 * What the others get up to behind the winner in the closing picture. Whoever stages it sets antics.fn = (o) => stop; without it they are sad where they stand.
 * It is called once a round, as soon as everybody has reached their place, about 2 s after the end and 4 s before the leaves close, in the games where the others are in that picture (not in Run For It and Look Out Below).
 *   o.losers   from left to right in the picture: { p the player, a their actor, x, y, z their place, yaw (looking at the camera past the winner), side -1 left | 1 right of the winner, at metres from the winner, afloat: only head and arms are over the water }
 *   o.winners  { p, a } · o.K the size of the picture, 1 = a monkey of 1.55 · o.ms until the leaves close, in the game's own time · o.show tween, later, air, sparks of the Show · o.world (low, strain: keep it simple)
 *   o.act(p, clip, how) plays a clip so that the Troop knows of it; faces, looks and reactions go to the actor itself
 * The picture is framed for their places: stay within half a metre times K of them, never nearer to the camera, feet on the ground when it ends. stop() is called behind the closed leaves. Everybody gets their turn alike, whoever it is
 */
export const antics = { fn: null };
/** the same camera, nearer to (x, z). k: 1 = as far away as before */
export const closer = (s, x, z, k) => ({ pos: [x + (s.pos[0] - s.look[0]) * k, s.look[1] + (s.pos[1] - s.look[1]) * k, z + (s.pos[2] - s.look[2]) * k], look: [x, s.look[1], z], fov: s.fov });
/** The sign with Ready lays the picture so that everybody who is on the stage at that moment stands beside it (tv/ready.js). What matters may be somewhere else: so two of them stand at both ends of what has to be seen while it
 *  goes up, for less than one picture. box: [x0, x1, z0, z1]. Gives back the way home */
export const aim = (s, ps, box) => { const l = [ps[0], ps[1]].map((p) => p && s.actor(p)).filter((a) => a && a.root), was = l.map((a) => a.root.position.clone()); if (l.length > 1) l.forEach((a, i) => a.root.position.set(box[i], 0, box[2 + i])); return () => l.forEach((a, i) => a.root.position.copy(was[i])); };
/** what two monkeys do to each other while the next run of the demonstration is due: whoever got the worst of it, and the other one */
const CROSS = ['stamp', 'huff', 'tell'], GLAD = ['nyah', 'snigger', 'boxer'], ALONE = ['strut', 'sly', 'whistle'], ROWS = ['bump', 'ear', 'shake', 'slaps', 'shove', 'holdoff', 'scold', 'noses', 'tail'], any = (l) => l[Math.floor(Math.random() * l.length)];
/** a light ring runs out from under somebody once: that was theirs */
export const answer = (s, root, at, big = 1) => { const r = mark('mark', 0xfaf6ee, 0.9), f = at(); if (f) r.position.set(f.x, 0.032, f.z); r.scale.setScalar(0.55 * big); root.add(r); s.tween(650, (e, k) => { const v = at(); if (v) r.position.set(v.x, 0.032, v.z); r.scale.setScalar((0.55 + 0.6 * e) * big); r.material.opacity = 0.9 * (1 - k * k); }, { end: () => { root.remove(r); r.material.dispose(); } }); };
export class Troop {
  constructor(s, m, o = {}) {
    this.s = s; this.m = m; this.w = s.w; this.o = o; this.big = o.size || 1.55; this.root = this.w.add(new T.Group()); this.solo = null; this.over = false; const G = shapes();
    this.P = new Map(m.ps.map((p, i) => { const g = new T.Group(), b = new T.Mesh(G.foot, flat(0xffffff, 1)); b.material.map = ringTexture(p.color); b.renderOrder = 3; b.position.y = 0.025; g.add(b); g.scale.setScalar(Math.max(1, this.big / 1.55)); this.root.add(g); return [p, { i, g, ring: b, mode: 'on', sq: 0, sv: 0, hop: 9, t: 0, clip: '', y: 0, st: 0, lf: 0, lv: 0, ls: 0, lw: 0, px: 0, pz: 0, run: 0, dust: 0, slide: 0, held: 0, guard: 0, still: 0, way: 0 }]; })); this.dt = 0.016;
    for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = true; a.lookAt(null).play('idle').face('idle'); a.root.scale.setScalar(this.big); a.root.rotation.order = 'YXZ'; } }
    this.tags = new Tags(s, m.ps, (p, v, noted, dt) => { const a = s.actor(p), q = this.P.get(p); if (!a || this.bare(a) || (q.mode === 'leap' && !noted) || q.mode === 'gone' || !a.root.visible || (q.mode === 'win' && this.alone)) return false; let deep = crown(s.w, a, this.big, v, q, dt); if (q.load && q.load.parent) { /* with something on the head: right over that */ const c = s.w.camera.matrixWorld.elements, M = q.load.matrixWorld.elements, B = q.box, X = this.big, r = 0.5 * X * (B.w * Math.abs(c[4]) + B.h * Math.abs(c[5]) + B.d * Math.abs(c[6])) + 0.1, x = M[12] + c[4] * r, y = M[13] + (B.y + B.h / 2) * X + c[5] * r, z = M[14] + c[6] * r, up = (x - v.x) * c[4] + (y - v.y) * c[5] + (z - v.z) * c[6]; if (up > 0) { v.set(x, y, z); deep += up; } } /* whoever is out and sits outside the picture has no name floating at its edge */ if (q.mode === 'sit') { if (this.o.hidden) return false; /* their seats are behind leaves */ const at = s.w.project(v); if (at.y > 985 || at.y < 235) return false; } return deep; });
    s.every((dt, t) => this.frame(dt, t));
  }
  /** everybody bigger or smaller, their rings with them. For arenas that have to be seen whole */
  grow(size) { this.big = size; for (const q of this.P.values()) q.g.scale.setScalar(Math.max(1, size / 1.55)); return this; }
  act(p, q, name, o) { if (q.clip === name && !(o && o.speed)) return; q.clip = name; const a = this.s.actor(p); if (a) a.play(name, o); }
  /** One calm operator. As long as everybody is in the picture it stays where it is; if somebody is about to leave it, it makes the smallest move that keeps them. It stands as far back as the last few seconds of the game
   *  needed, so it does not swing to and fro with everybody's running about, and comes closer at a stroll when they stay together. Soft starts and stops, never faster than FAST metres a second.
   *  Everybody's feet, head and plate stay between the panels at the top and the bottom edge.
   *  shot: the whole arena; list(): bodies (they have a p) and {x, z} of whatever else has to be seen ({x, y, z}: a place where a head could be); near: how close at most (1 = never closer); pad: metres the picture may go past the edge of the arena;
   *  keep(x, z) → [x, z]: a place nobody runs beyond */
  follow(shot, list, { near = 0.67, pad = 0, keep } = {}) {
    const L = shot.look, dy = shot.pos[1] - L[1], dz = shot.pos[2] - L[2], far = Math.hypot(dy, dz), ny = dy / far, nz = dz / far, tan = Math.tan(shot.fov * PI / 360), W = far * tan * 16 / 9, H = far * tan / ny, c = { k: 1, x: 0, z: 0 }, v = { k: 0, x: 0, z: 0 }, g = { k: 1, x: 0, z: 0 }, past = []; let l = [], now = 0; this.eye = c;
    const over = (p, dt) => { const q = this.P.get(p), y = this.tall(p) + (q.load ? 2.1 : 0.75) * Math.max(1, this.big / 1.55); return (q.over = q.over ? q.over + (y - q.over) * (1 - Math.exp(-dt * 2.5)) : y); }, /* the plate over the head; somebody gets a thing on it: no jump */ SIDE = 1.62, UP = 0.53, LOW = -0.93, m = { l: 0, r: 0, t: 0, b: 0 };
    const see = (x, y, z) => { const down = (this.w._fr ? this.w._fr[1] : 0) / 540, lx = x - L[0] - g.x, ly = y - L[1], lz = z - L[2] - g.z, D = (far * g.k - ly * ny - lz * nz) * tan, u = lx / D, w = (ly * nz - lz * ny) / D - down; m.r = Math.max(m.r, u - SIDE); m.l = Math.max(m.l, -SIDE - u); m.t = Math.max(m.t, w - UP); m.b = Math.max(m.b, LOW - w); };
    /** how far the outermost of them are past the edges of the picture the camera is heading for, in half heights; less than nothing: room to spare */
    const look = () => { m.l = m.r = m.t = m.b = -9; for (const b of l) { if (b.p) { see(b.x, 0, b.z + 0.5); see(b.x, b.y, b.z); } else see(b.x, b.y || 0, b.z); } return Math.max(m.l, m.r, m.t, m.b); };
    const hold = () => { g.k = Math.max(near, Math.min(1, g.k)); g.x = lim(g.x, W * (1 - g.k) + pad); g.z = lim(g.z, H * (1 - g.k) + pad); };
    this.s.every((dt) => {
      if (this.over || !this.eye) return; l = []; now += dt; if (!this.solo) for (const b of list()) { if (!b.p) { l.push(b); continue; } const y = over(b.p, dt); l.push({ p: b.p, x: b.x, y, z: b.z }); let x = b.x + (b.vx || 0) * 0.6, z = b.z + (b.vz || 0) * 0.6; if (keep) [x, z] = keep(x, z); l.push({ p: b.p, x, y, z }); } // now, and where they will be when the camera gets there
      if (l.length) {
        look(); const D = far * tan, frac = Math.max(1 + (m.l + m.r) / (2 * SIDE), 1 + (m.t + m.b) / (UP - LOW)); past.push([now, Math.min(1, g.k * frac * 1.02)]); while (past[0][0] < now - 5) past.shift(); const need = Math.max(near, past.reduce((a, q) => Math.max(a, q[1]), 0)), closer = need < g.k - 0.02; g.k = need > g.k ? need : Math.max(need, g.k - dt * 0.05);
        if (closer) { const f = Math.min(1, dt * 0.6); g.x += lim((m.r - m.l) / 2 * D * g.k * f, dt * 0.7); g.z += lim((m.b - m.t) / 2 * D * g.k / ny * f, dt * 0.7); }
        for (let i = 0; i < 4 && look() > 0.002; i++) { g.x += (Math.max(0, m.r) - Math.max(0, m.l)) * D * g.k; g.z += (Math.max(0, m.b) - Math.max(0, m.t)) * D * g.k / ny; const { x, z } = g; hold(); if (x !== g.x || z !== g.z) { g.k += 0.012; g.x = x; g.z = z; } hold(); }
      }
      for (let h = Math.min(dt, 0.25); h > 0; h -= 0.02) { const d = Math.min(h, 0.02); for (const n of ['k', 'x', 'z']) v[n] += ((g[n] - c[n]) * 6.5 - v[n] * 5.1) * d; const q = Math.hypot(v.x, dy * v.k, v.z + dz * v.k) / FAST; if (q > 1) for (const n of ['k', 'x', 'z']) v[n] /= q; for (const n of ['k', 'x', 'z']) c[n] += v[n] * d; }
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
  /**
   * The demonstration, over and over behind the sign with Ready. who: one or two who play it; null: it is over, and everybody bounds to wherever the game puts their body in the same breath.
   * The others stay in the picture: they stand in a row at its far edge (o.bench {x, z, gap}, from left to right as they sit) and squabble. shot: the camera for it, until it is over.
   * Call it at the start of every run, and once before the sign goes up, with box: see aim()
   */
  only(who, shot) {
    const l = who ? [].concat(who) : null, w = this.w; this.solo = who; this.rest = false; if (this.home) this.home(); this.home = null;
    if (!l) { this.calm(); const c = this.eyed; this.eyed = null; if (c) w.shot(c, 900); for (const q of this.P.values()) { if (q.mode === 'wait' || q.mode === 'pose') q.mode = 'on'; q.clip = ''; q.fetch = true; } return; }
    if (shot && !this.eyed) { const c = w.cam; this.eyed = c && c.pos ? { pos: c.pos.toArray(), look: c.look.toArray(), fov: c.fov } : null; w.shot(shot, 0); }
    for (const p of l) { const q = this.P.get(p); if (q.mode === 'pose') { q.mode = 'on'; q.clip = ''; } } if (this.crew) return; this.crew = this.m.ps.filter((p) => !l.includes(p)); const at = this.bench(this.crew.length);
    this.crew.forEach((p, i) => { const q = this.P.get(p), a = this.s.actor(p); Object.assign(q, { mode: 'wait', clip: '', seat: at[i], idle: 0, nag: 0, going: null }); q.g.visible = false; if (!a) return; const { x, z, ry } = at[i]; a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); a.play('idle').face('idle').lookAt(null); }); this.stir(0.4);
  }
  /** behind the sign, and their body is still being made: no ring and no name around nothing. In the game itself both are there all the same, so that they can play */
  bare(a) { return !!(this.crew && this.w.on && a && a.body.ghost); }
  /** just before the sign goes up */
  aim(...box) { this.home = aim(this.s, this.m.ps, box); }
  /** n places in a row, from left to right, none of them in a stone */
  bench(n) {
    const B = { x: 0, z: -4.2, gap: 1.2 * this.big, ...this.o.bench }, eye = this.w.cam && this.w.cam.pos, l = Array.from({ length: n }, (_, i) => ({ x: B.x + (i - (n - 1) / 2) * B.gap, z: B.z + (i % 2 ? 0 : B.step || 0) })), r0 = 0.45 * this.big; for (let k = 0; k < 4; k++) for (const t of l) for (const r of this.o.rocks || []) { const dx = t.x - r.x, dz = t.z - r.z, d = Math.hypot(dx, dz) || 0.01; if (d < r.r + r0) { t.x += dx / d * (r.r + r0 - d); t.z += dz / d * (r.r + r0 - d); } }
    for (const t of l) t.ry = eye ? 0.75 * Math.atan2(eye.x - t.x, eye.z - t.z) : 0; return l;
  }
  /** they get up to something, the first time after `first` seconds. Whoever is ready is left alone */
  stir(first) { if (this.gang) this.gang.stop(); const had = this.busy || [], l = this.crew.filter((p) => !this.P.get(p).set), rest = l.some((p) => !had.includes(p)) ? had : []; /* whoever has just been at it lets the others have a go */ this.busy = []; this.gang = this.w.on && l.length ? mischief(this.w, () => (this.crew || []).map((p) => this.s.actor(p)).filter(Boolean), { quiet: true, first, not: (a) => this.P.get(a.p).set || rest.includes(a.p) }) : null; this.lull = 0.6 + 0.8 * Math.random(); }
  /** nobody waits any more */
  calm() { if (this.gang) this.gang.stop(); if (this.row) this.row.cut(); this.gang = this.crew = this.row = null; for (const [p, q] of this.P) { const a = this.s.actor(p); if (a && (q.mode === 'wait' || q.mode === 'pose')) a.play('idle').face('idle').lookAt(null); q.set = q.due = false; q.going = null; } }
  /** Ready has been pressed on this player's phone. Theirs stands to attention, everybody in their own way, and from then on it behaves: pleased with itself, and now and then a foot taps at whoever is still dawdling.
   *  Whoever is in the middle of the demonstration answers at once with their ring and salutes when the run is over */
  ready(p) {
    const q = this.P.get(p), a = this.s.actor(p); if (!q || q.set || !this.crew) return; q.set = true; this.tags.note(p, 'Ready', 1500); if (!a || !this.w.on) return; answer(this.s, this.root, () => a.root.position, Math.max(1, this.big / 1.55));
    if (q.mode === 'wait') { q.going = null; attention(a); a.face('smug'); q.nag = 1.7; q.idle = 0; } else if (q.mode === 'pose') { attention(a); a.face('smug'); q.t = 0; } else q.due = true;
    if (this.eyed && this.m.ps.every((o) => o.gone || this.P.get(o).set)) { this.w.shot(this.eyed, 620); this.eyed = null; } /* that was the last one: the sign goes, and the picture is the game's again */
  }
  /** a run is over: two and a half seconds in which they have time for each other. Two neighbours among those who wait have a row, there and then; the rest get up to something as ever */
  between() {
    const l = this.solo ? [].concat(this.solo) : []; if (!this.crew || !this.w.on) return; const c = this.crew; if (this.gang && c.filter((p) => { const a = this.s.actor(p); return a && a.body.job; }).length === 1) this.gang.stop(); /* one of them on its own can do that later */ const able = (p) => { const a = this.s.actor(p); return a && a.root.visible && !a.body.job && !this.P.get(p).set; }, two = c.map((p, i) => [p, c[i + 1]]).filter(([p, o]) => o && able(p) && able(o)); this.rest = true;
    if (two.length) { const t = any(two), k = Math.random() < 0.5 ? 0 : 1; this.row = prank(this.w, any(ROWS), this.s.actor(t[k]), this.s.actor(t[1 - k])); this.busy = (this.busy || []).concat(t); this.lull = 0.3; }
    l.forEach((p, i) => { const q = this.P.get(p), a = this.s.actor(p), b = l.length > 1 ? this.s.actor(l[1 - i]) : null; if (!a || q.mode !== 'on') return; const r = a.root, was = r.rotation.y; r.rotation.y = q.turn = b ? lim(Math.atan2(b.root.position.x - r.position.x, b.root.position.z - r.position.z), 0.75) : 0; /* so that everybody sees their faces */ if (q.due) { attention(a); a.face('smug'); } else a.play(any(b ? (i ? CROSS : GLAD) : ALONE), b ? { restart: true, at: b } : { restart: true }); r.rotation.y = was; q.due = false; q.mode = 'pose'; q.t = 0; q.clip = ''; });
  }
  /** whoever waits: back to their own place after every prank, by themselves, and whoever is ready has an eye on the others */
  linger(p, q, a, dt) {
    const r = a.root, h = q.seat, dx = h.x - r.position.x, dz = h.z - r.position.z, d = Math.hypot(dx, dz), turn = (to, k) => { const v = Math.atan2(Math.sin(to - r.rotation.y), Math.cos(to - r.rotation.y)); r.rotation.y += v * (1 - Math.exp(-dt * k)); }; if (a.body.job) { q.idle = 0; q.going = null; if (this.busy && !this.busy.includes(p)) this.busy.push(p); return; }
    if (q.going) { if (a.base !== q.going) { q.going = null; return; } const v = 1.35 * this.big * dt; if (d <= v) { r.position.set(h.x, 0, h.z); q.going = null; a.play('idle'); } else { r.position.x += dx / d * v; r.position.z += dz / d * v; turn(Math.atan2(dx, dz), 9); } return; }
    if (a.base.name !== 'idle') { q.idle = 0; if ((q.nag -= dt) < 0) { a.play('idle'); q.nag = 3 + 3 * Math.random(); } return; } q.idle += dt; r.rotation.x = r.rotation.z = 0; r.position.y = 0;
    if (q.idle > 0.4 && d > 0.25) { a.play('walk', { speed: 0.8 }); q.going = a.base; return; } if (q.idle > 0.25) turn(h.ry, 6);
    if (!q.set) return; if (q.idle > 0.6 && (q.nag -= dt) < 0) { const slow = this.m.ps.filter((o) => !this.P.get(o).set), o = slow.length ? this.s.actor(any(slow)) : null; if (o) { a.play('sore', { restart: true, at: o }); q.nag = 4.6; } else q.nag = 3; }
  }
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
    this.dt = dt; this.now = t; { const c = this.w.cam && this.w.cam.pos; if (c) { if (!this.lens) { this.lens = c.clone(); this.eyeNow = c.clone(); } this.lens.copy(this.eyeNow); this.eyeNow.copy(c); } } if (this.home) { this.home(); this.home = null; } if (this.gang && !this.gang.still && this.crew.length > 1) { if (this.gang.job) this.lull = 0.6 + 0.8 * Math.random(); else if ((this.lull -= dt * (this.rest ? 4 : 1)) < 0) this.stir(0); } /* it never stays quiet among them for long */
    for (const [p, q] of this.P) {
      const a = this.s.actor(p); q.t += dt; q.hop += dt; q.dust -= dt; if (q.guard > 0) { q.guard -= dt; const u = Math.max(0, q.guard / q.guard0); q.halo.visible = q.guard > 0 && q.mode === 'on' && !this.over; q.halo.position.set(q.g.position.x, 0.031, q.g.position.z); q.halo.scale.setScalar((0.66 + 0.7 * u) * Math.max(1, this.big / 1.55)); q.halo.material.opacity = 0.35 + 0.6 * Math.min(1, u * 3); }
      if (a && q.mode === 'on' && a.body && a.body.joints && a.body.joints.head) { const M = a.body.joints.head.matrixWorld.elements, h = (M[13] - a.root.matrixWorld.elements[13]) / this.big + (a.body.crown || 0.5); if (h < 2) q.high = Math.max(q.high || 0.9, h); }
      if (!q.held) for (let h = dt; h > 0; h -= 0.01) { const k = Math.min(h, 0.01); q.sv += (-q.sq * 300 - q.sv * 17) * k; q.sq += q.sv * k; q.lv += (-q.lf * 230 - q.lv * 15) * k; q.lf += q.lv * k; q.lw += (-q.ls * 230 - q.lw * 15) * k; q.ls += q.lw * k; } if (!a) continue; q.press = (q.press || 0) + (lim(q.sq, 0.3) - (q.press || 0)) * (1 - Math.exp(-dt * 32)); /* a landing presses them down over a few pictures: a third of their height gone from one to the next looks like a fault */ const y = q.press, B = this.big, z = q.mode === 'on' ? q.st : 0; a.root.scale.set(B * (1 + y * 0.5 - z * 0.35), B * (1 - y - z * 0.25), B * (1 + y * 0.5 + z));
      if (q.mode === 'wait') { if (this.w.on) this.linger(p, q, a, dt); } else if (q.mode === 'pose') { const r = a.root; r.rotation.x = r.rotation.z = 0; r.rotation.y += Math.atan2(Math.sin(q.turn - r.rotation.y), Math.cos(q.turn - r.rotation.y)) * (1 - Math.exp(-dt * 9)); } else
      if (q.mode === 'leap') { const L = q.L, k0 = Math.min(1, q.t / L.s), k = L.fall || L.spin ? k0 : pushOff(k0, L.s); if (L.b) { L.x1 = L.b.sx; L.z1 = L.b.sz; } a.root.position.set(L.x0 + (L.x1 - L.x0) * k, L.y0 + (L.y1 - L.y0) * (L.fall ? k * k : k) + Math.sin(k * PI) * L.up, L.z0 + (L.z1 - L.z0) * k); { const q0 = k * PI * 2 * L.spin, c = 0.62 * this.big; a.root.rotation.set(-q0, L.r0 + wrap(L.ry - L.r0) * gently(k / 0.45), 0); if (L.spin) { a.root.position.y += c * (1 - Math.cos(q0)); a.root.position.z += c * Math.sin(q0); } } /* head over heels round the middle, not round the feet */ if (k >= 1) { a.root.rotation.set(0, L.ry, 0); q.sway = 0; q.down = true; q.clip = ''; q.mode = L.then; q.sq = L.then === 'gone' ? 0 : 0.3; q.sv = 0; if (L.then !== 'gone' && Math.abs(L.y1) < 0.2) this.land(L.x1, L.z1, L.hard || 0.7, p); if (L.then === 'gone') a.root.visible = false; else if (L.then === 'sit') { this.act(p, q, 'idle'); a.face('angry'); this.tags.of(p).dim = true; } else { a.face('idle'); this.tags.call(p, 1500); } if (L.end) L.end(); } }
      else if (q.mode === 'sit') { a.root.position.y = q.sy + (this.o.bob ? Math.sin(t * 1.7 + q.i * 2) * this.o.bob : 0) + (q.hop < 0.36 ? Math.sin(q.hop / 0.36 * PI) * 0.4 : 0); q.sway = Math.min(1, (q.sway || 0) + dt); a.root.rotation.y = q.sr + Math.sin(t * 0.9 + q.i) * 0.25 * q.sway;
        const R = q.rise; if (R) { const u = ((R.t += dt) - R.wait) / R.s; a.root.visible = u > 0; if (u > 0 && R.out) { R.out(); R.out = null; } if (u >= 1) q.rise = null; else a.root.position.y -= R.deep * (1 - (u < 0.7 ? 1.07 * Math.sin(Math.max(0, u) / 0.7 * PI / 2) : 1.07 - 0.07 * gently((u - 0.7) / 0.3))); } }
    }
  }
  /** draw somebody where the body is. y: height, tilt: lean */
  put(b, on = true, y = 0) {
    const p = b.p, q = this.P.get(p), a = this.s.actor(p); if (q.fetch) this.fetch(b, q, a); if (q.mode === 'pose') { q.g.visible = !this.over; q.g.position.set(b.sx, 0, b.sz); q.g.rotation.y = b.sa; return; } const show = q.mode === 'on' && (!this.solo || this.solo === p || (!!this.solo.includes && this.solo.includes(p))); q.g.visible = show && on && !this.over && !this.bare(a); if (a && q.mode === 'on') a.root.visible = show; if (!show || !on || this.over) { q.drawn = -1; return; } q.still = b.run < 0.08 && !b.stunned ? q.still + this.dt : 0; this.tags.need(p, q.still > 1.8);
    q.g.position.set(b.sx, 0, b.sz); q.g.rotation.y = b.sa; if (!a) return; const r = a.root, hop = q.hop < 0.36 ? Math.sin(q.hop / 0.36 * PI) * 0.35 : 0, w = this.weight(b, q, p), o = this.bound(b, q, r); let ox = 0, oy = 0, oz = 0, turn = 0; if (o) { const k = Math.min(1, (o.t += this.dt) / o.s), e = 1 - gently(k); ox = o.x * e; oz = o.z * e; oy = o.up * Math.sin(pushOff(k, o.s) * PI); turn = o.ry * (1 - gently(k * 1.5)); if (k >= 1) q.leapt = null; } r.position.set(b.sx + w.x + ox, y + hop + oy, b.sz + w.z + oz); const own = a.body && a.body.moves ? 0.45 : 1; /* a body that leans by itself needs less of ours */ const wob = b.stunned && !w.held && own === 1 ? Math.sin(b.stun * 26) * 0.5 : 0, was = r.rotation.y - (q.wob || 0); let to = b.sa + turn; if (q.seen) to = was + lim(wrap(to - was), 18 * this.dt); /* steered the other way: the game counts it at once, they need a moment to turn round */ q.wob = wob; r.rotation.set(lim(q.lf, 0.5) * own, to + wob, lim(q.ls, 0.42) * own + (b.teeter ? Math.sin(q.t * 11) * 0.13 : 0));
    if (o && o.up) this.act(p, q, 'jump', { fade: 0.06 }); else if (b.teeter && !b.stunned && b.run <= 0.1) this.act(p, q, 'balance', { fade: 0.08 }); else if (b.stunned) this.act(p, q, 'fall', { fade: 0.06 }); else if (b.run > 0.1) this.act(p, q, b.run * b.pace * b.speed < 2.2 ? 'walk' : 'run', { speed: Math.max(0.6, b.run * b.pace * b.speed / (b.run * b.pace * b.speed < 2.2 ? 1.7 : 4.2)), fade: 0.09 }); else this.act(p, q, 'idle', { fade: 0.14 });
  }
  /** The game has put a body somewhere else in full view (everybody to their places, as it begins): it counts there at once, and is drawn getting there with one quick bound. After a leap they only turn to where the body looks. Behind a cut nobody sees it */
  bound(b, q, r) {
    const c = this.w.cam && this.w.cam.pos, cut = !this.lens || !c || this.lens.distanceTo(c) > 1.2; const d = Math.hypot(b.sx - q.bx, b.sz - q.bz), v = Math.hypot(b.vx + b.kx, b.vz + b.kz), seen = (this.now - q.drawn < 0.2 || q.drawn > 0 && Math.hypot(r.position.x - q.bx, r.position.z - q.bz) < 0.6 /* the arena stood still for a while, and they in it */) && !cut && this.w.on;
    if (seen && d > 0.45 + 2.5 * v * this.dt) q.leapt = { x: r.position.x - b.sx, z: r.position.z - b.sz, ry: wrap(r.rotation.y - b.sa), t: 0, s: Math.min(0.75, 0.3 + 0.04 * d), up: Math.min(0.35, 0.4 * d) + 0.1 * d }; else if (q.down) q.leapt = { x: 0, z: 0, ry: wrap(r.rotation.y - b.sa), t: 0, s: 0.3, up: 0 };
    q.seen = seen; q.down = false; q.bx = b.sx; q.bz = b.sz; q.drawn = this.now; return q.leapt;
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
  leap(p, o) { const q = this.P.get(p), a = this.s.actor(p); this.carry(p, null); q.mode = 'leap'; q.t = q.wob = 0; q.g.visible = false; q.L = { y0: 0, y1: 0, up: 0, spin: 0, s: 0.8, then: 'on', ...o }; q.leapt = q.rise = null; { /* they turn on the way, not all of a sudden: from where they look now to ry; nothing said: they go on looking there, or at a seat the way they are going to sit */ const L = q.L, r = a ? a.root.rotation.y : 0; if (L.ry === undefined) L.ry = L.then === 'sit' ? q.sr || 0 : r; L.r0 = a && a.root.visible ? r : L.ry; } q.clip = ''; if (a) { a.root.visible = true; a.root.position.set(q.L.x0, q.L.y0, q.L.z0); } if (!q.L.spin && !q.L.fall) q.sq = 0.16; this.act(p, q, 'fall', { fade: 0.05 }); if (a) a.face('shock'); }
  /** The demonstration plays in a loop. Whoever is in it goes back to where it begins with one bound, instead of being there all of a sudden; the first time they simply stand there. list: [body, x, z, angle] each → how many ms that takes */
  marks(list) {
    const again = this.marked; let long = 0.42; this.marked = true; for (const [b, x, z, a] of list) {
      const q = this.P.get(b.p), n = this.s.actor(b.p), r = n && n.root.position; b.on = true; if (q.mode === 'pose') { q.mode = 'on'; q.clip = ''; } if (!again || !r || !n.root.visible) { b.put(x, z, a); if (q.mode !== 'on') this.back(b.p); if (r) { r.set(x, 0, z); n.root.rotation.y = a; } continue; }
      const x0 = r.x, z0 = r.z, d = Math.hypot(x - x0, z - z0); b.put(x, z, a); if (q.mode === 'on' && d < 0.15) continue; const s = Math.max(0.42, Math.min(0.68, 0.32 + 0.032 * d)); long = Math.max(long, s); this.leap(b.p, { x0, y0: r.y, z0, x1: x, z1: z, s, up: 0.7 + 0.12 * d, ry: Math.atan2(x - x0, z - z0) }); this.act(b.p, q, 'jump', { fade: 0.06 }); n.face('happy');
    } return again ? long * 1000 + 140 : 0;
  }
  /** the demonstration is over: one bound from wherever they are to where the game wants them, and wherever that is by the time they land */
  fetch(b, q, a) {
    q.fetch = false; if (!a || !b.on || (q.mode !== 'on' && !(q.mode === 'leap' && q.L.then === 'on'))) return; const r = a.root.position, x0 = r.x, y0 = r.y, z0 = r.z, d = Math.hypot(b.sx - x0, b.sz - z0); a.face('idle'); if (d < 0.2 && Math.abs(y0) < 0.1) return;
    this.leap(b.p, { x0, y0, z0, x1: b.sx, z1: b.sz, b, s: Math.min(0.75, 0.38 + 0.035 * d), up: 0.6 + 0.12 * d, hard: 0.35, ry: d < 0.2 ? b.sa : Math.atan2(b.sx - x0, b.sz - z0) }); this.act(b.p, q, 'jump', { fade: 0.06 }); a.face('happy');
  }
  /** out: a high bow to a seat outside */
  fling(p, b) { const q = this.P.get(p), k = this.m.ps.length - this.m.alive.length, s = this.o.seat ? this.o.seat(k, q.i) : { x: 0, z: 0 }; Object.assign(q, { sx: s.x, sz: s.z, sy: s.y || 0, sr: s.ry || 0 }); this.leap(p, { x0: b.sx, z0: b.sz, x1: s.x, z1: s.z, y1: s.y || 0, s: 0.9, up: 3.6, spin: 1, then: 'sit' }); this.say(p, 'ouch', 0.6); this.land(b.sx, b.sz, 1, p); this.w.bump(0.16); }
  /** gone from sight until back() */
  hide(p) { const q = this.P.get(p), a = this.s.actor(p); q.mode = 'gone'; q.g.visible = false; if (a) a.root.visible = false; }
  back(p) { const q = this.P.get(p), a = this.s.actor(p); q.mode = 'on'; q.clip = ''; q.leapt = q.rise = null; q.down = false; q.drawn = -1; if (a) { a.root.visible = true; a.root.rotation.set(0, 0, 0); a.face('idle'); } this.tags.of(p).dim = false; this.tags.call(p, 1700); }
  /** rise: { deep, wait, s, out }: they have been under water and come up there like a cork, after wait seconds; out() as they do */
  sit(p, k, rise) { const q = this.P.get(p), a = this.s.actor(p), s = this.o.seat(k, q.i); Object.assign(q, { mode: 'sit', sx: s.x, sz: s.z, sy: s.y || 0, sr: s.ry || 0, clip: '', sway: 0, rise: rise && this.w.on ? { t: 0, ...rise } : null }); this.tags.of(p).dim = true; if (a) { a.root.visible = !q.rise; a.root.rotation.set(0, q.sr, 0); a.root.position.set(s.x, s.y || 0, s.z); a.face('angry'); } this.act(p, q, 'idle'); }
  /** how high somebody stands to the top of their hair, in metres: what the body says of itself, or what has been seen of it */
  tall(p) { const a = this.s.actor(p), b = (a && a.body) || {}; return (b.height || this.P.get(p).high || 1.3) * this.big; }
  /** The end, one picture: whoever has won stands in front, large, whole, both feet and both hands in it, seen from below their own eyes, so nobody is higher. The others run up and look on from a few steps behind, small, at
   *  both sides, each of them whole. Several winners stand side by side. Nobody is under the board at the top, no stone in front of anybody. o.afloat: Map(player → {x, y, z}) for those who stay where they are */
  win(who, b, o = {}) {
    tidy(this.m); const l = [].concat(who).filter((p) => p && this.P.has(p)), K = this.big / 1.55, rest = [], float = o.afloat || new Map(); this.over = true; this.ended = this.s.ctx.t(); this.alone = l.length === 1; /* the big sign says who it is */ this.tags.names();
    for (const [p, q] of this.P) { q.g.visible = false; if (q.halo) q.halo.visible = false; const a = this.s.actor(p); if (q.rise) { q.rise = null; if (a) a.root.visible = true; } if (!a || l.includes(p) || (q.mode === 'gone' && !float.has(p))) continue; const r = a.root.position, L = q.mode === 'leap' ? q.L : null; if (float.has(p) || (L && L.then === 'gone')) { if (!L) { a.face('sad'); this.act(p, q, 'sad'); } continue; } a.face('sad'); rest.push({ p, q, a, L, x: L ? L.x1 : r.x, z: L ? L.z1 : r.z, y: L ? L.y1 : r.y, sat: q.mode === 'sit' || (L && L.then === 'sit') }); if (!L) this.act(p, q, 'sad'); }
    if (!l.length) return; const S = this.stage(l.length, rest.length, b, K), { at, ux, uz, half } = S, yaw = Math.atan2(ux, uz), spot = (g, d) => ({ x: at.x + uz * g - ux * d, z: at.z - ux * g - uz * d });
    l.forEach((p, i) => {
      const a = this.s.actor(p), q = this.P.get(p); this.lay(p, i % 2 ? 1 : -1); if (!a) return; const r = a.root.position, x0 = r.x, y0 = r.y, z0 = r.z, { x, z } = spot((i - (l.length - 1) / 2) * 1.7 * K, 0), d = Math.hypot(x - x0, z - z0), cheer = () => { a.play('cheer').face('happy'); q.clip = 'cheer'; }; q.clip = ''; q.mode = 'win'; q.sq = -0.16; q.sv = 0; a.root.visible = true; a.root.rotation.set(0, a.root.rotation.y, 0);
      if (d < 0.3) { r.set(x, 0, z); a.root.rotation.y = yaw; cheer(); } else if (d < 2.4) { a.root.rotation.y = yaw; cheer(); this.s.tween(300 + d * 60, (e, k) => r.set(x0 + (x - x0) * e, y0 * (1 - e) + Math.sin(k * PI) * (0.5 + 0.12 * d), z0 + (z - z0) * e), { end: () => this.land(x, z, 0.7, p) }); } else this.trot(p, a, { x: x0, y: y0, z: z0 }, null, { x, z }, yaw, 0, 1500, cheer);
    }); this.say(l[0], 'victory', 0.7);
    // who takes which place: the least running for everybody together, no more than half of them on one side, nobody across the winner
    const most = Math.ceil(rest.length / 2), pick = []; let best = 1e9, take = [];
    const cost = (e, t) => { const d = Math.hypot(e.x - t.x, e.z - t.z); return t.k + (((e.x - at.x) * uz - (e.z - at.z) * ux) * t.g < 0 ? 2.5 + d * 1.5 : d); };
    const go = (i, sum, left) => { if (sum >= best) return; if (i === rest.length) { best = sum; take = pick.slice(); return; } for (const t of S.slots) { if (pick.includes(t) || (t.g < 0 && left >= most) || (t.g > 0 && i - left >= most)) continue; pick[i] = t; go(i + 1, sum + cost(rest[i], t), left + (t.g < 0 ? 1 : 0)); pick.length = i; } }; go(0, 0, 0);
    // the camera goes back as far as it takes to have every head under the board and nobody cut by an edge. The winner's feet stand at the same height in every game
    const must = [], F = 540 / Math.tan(FOV * PI / 360), off = this.w._fr ? this.w._fr[1] : 0; let mid = 0; rest.forEach((e, i) => { const t = take[i]; if (!t) return; mid += t.g; const y = this.tall(e.p); must.push([t.x, y, t.z, 0.6 * K, 356], [t.x, 0, t.z, 0.5 * K, 0]); }); for (const [p, e] of float) must.push([e.x, e.y + this.tall(p), e.z, 0.6 * K, 356]);
    const up = Math.max(...l.map((p) => this.tall(p))) + 0.48 * this.big; for (const g of [-half, half]) { const e = spot(g, 0); must.push([e.x, up, e.z, 0.5 * K, 312]); } mid *= 0.25 / (l.length + rest.length); const wide = this.alone ? 400 : 620; let shot = null;
    for (let i = 0, far = S.far; i < 30; i++, far *= 1.025) {
      const cx = at.x + ux * far + uz * mid, cz = at.z + uz * far - ux * mid, h = EYE * K, pitch = Math.atan2(h, far) - Math.atan((FEET - 540 - off) / F), sp = Math.sin(pitch), cp = Math.cos(pitch), c = spot(mid, 0); shot = { pos: [cx, h, cz], look: [c.x, h - Math.tan(pitch) * far, c.z], fov: FOV };
      if (must.every(([x, y, z, r, top]) => { const vx = x - cx, vy = y - h, vz = z - cz, along = -(vx * ux + vz * uz), dep = along * cp - vy * sp, px = 960 + F * (vx * uz - vz * ux) / dep, py = 540 + off - F * (along * sp + vy * cp) / dep, w = F * r / dep; return px - w > 36 && px + w < 1884 && py < 985 && (!top || py > (Math.abs(px - 960) < wide + w ? top : 206)); })) break;
    }
    { /* from high above down to them would be a fall: a cut, and the camera comes to rest in front of them */ const p = shot.pos, l = shot.look; this.w.shot({ pos: [p[0] + (p[0] - l[0]) * 0.13, p[1] + 0.35 * K, p[2] + (p[2] - l[2]) * 0.13], look: l, fov: shot.fov }, 0); this.w.fly((e) => ({ pos: p.map((q, i) => q + (i === 1 ? 0.35 * K : (q - l[i]) * 0.13) * (1 - e)), look: l, fov: shot.fov }), 1700, run(1700, 0, 1300)); } const there = rest.map((e, i) => ({ e, t: take[i] })).filter((o) => o.t).map(({ e, t }) => ({ p: e.p, a: e.a, x: t.x, y: 0, z: t.z, yaw: this.gaze(S, t), side: t.g < 0 ? -1 : 1, at: t.g })); let left = there.length; rest.forEach((e, i) => { const t = take[i]; if (t) this.join(e, t, S, i, () => { if (!--left) this.play_up(l, there); }); });
    if (!left && float.size) this.s.later(1100, () => this.play_up(l, [...float].map(([p, e]) => ({ p, a: this.s.actor(p), x: e.x, y: e.y, z: e.z, yaw: this.P.get(p).sr, side: e.x < at.x ? -1 : 1, at: e.x - at.x, afloat: true }))));
  }
  /** everybody stands where they belong: now the others may get up to something, see antics */
  play_up(l, list) {
    if (!antics.fn || !list.length) return; this.m.antics = true; const o = { show: this.s, world: this.w, K: this.big / 1.55, winners: l.map((p) => ({ p, a: this.s.actor(p) })), losers: list.filter((e) => e.a).sort((a, b) => a.at - b.at), ms: Math.max(0, 5900 - (this.s.ctx.t() - this.ended)), act: (p, name, x) => this.act(p, this.P.get(p), name, x) };
    try { this.halt = antics.fn(o); } catch (e) { console.error(e); }
  }
  /** Where the winner stands, and from where one looks: not too far from where they are, with nothing in front of them and room for the others behind. n: winners, m: others */
  stage(n, m, b, K) {
    const half = (0.7 + (n - 1) * 0.85) * K, far = 6.75 * K, rocks = this.o.rocks || [], H = this.o.hero || {}, [x0, x1] = H.x || [-4.6, 4.6], [z0, z1] = H.z || [-1.6, 0.4], edge = this.o.edge || 9.4, disc = this.o.disc || 0; let best = null, low = 1e9;
    /** how much of somebody at (x, z), w wide, is behind a stone, seen from the camera */
    const hid = (cx, cz, x, z, w) => { let v = 0; const dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz; for (const r of rocks) { if (r.low) continue; const u = ((r.x - cx) * dx + (r.z - cz) * dz) / d2; if (u > 0 && u < 1) v += Math.max(0, r.r * 1.3 + w * u - Math.hypot(r.x - cx - dx * u, r.z - cz - dz * u)); } return v; };
    const nx = Math.max(1, Math.round((x1 - x0) / 0.65)), nz = Math.max(1, Math.round((z1 - z0) / 0.5));
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      const at = { x: x0 + (x1 - x0) * i / nx, z: z0 + (z1 - z0) * j / nz }, own = 0.35 * Math.hypot(at.x - b.sx, at.z - b.sz); if (own >= low || rocks.some((r) => Math.hypot(Math.max(0, Math.abs(r.x - at.x) - half + 0.7 * K), r.z - at.z) < r.r + 0.7 * K)) continue;
      for (const c of [0, 0.18, -0.18, 0.36, -0.36]) {
        const ux = Math.sin(c), uz = Math.cos(c), cx = at.x + ux * far, cz = at.z + uz * far; let k = own + Math.abs(c) * 1.5; for (const r of rocks) k += 6 * Math.max(0, r.r + 0.9 - Math.hypot(r.x - cx, r.z - cz)); k += 12 * hid(cx, cz, at.x, at.z, half + 0.2 * K); if (k >= low) continue; const slots = [];
        for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { const g = s * (half + (1.5 + 1.45 * q) * K), d = (3.7 + 0.4 * (q % 2)) * K, x = at.x + uz * g - ux * d, z = at.z - ux * g - uz * d; if (Math.abs(x) > edge || (disc && Math.hypot(x, z) > disc) || rocks.some((r) => Math.hypot(r.x - x, r.z - z) < r.r + 0.4 * K)) continue; slots.push({ x, z, g, k: q * 0.3 + (q > 1 ? 2 : 0) + 4 * hid(cx, cz, x, z, 0.35 * K) }); }
        const by = (p, q) => p.k - q.k, h = Math.ceil(m / 2), use = slots.filter((t) => t.g < 0).sort(by).slice(0, h).concat(slots.filter((t) => t.g > 0).sort(by).slice(0, h)).sort(by).slice(0, m); k += use.reduce((v, t) => v + t.k, 0) + 6 * (m - use.length); if (k < low) { low = k; best = { at, ux, uz, far, half, slots }; }
      }
    }
    return best || { at: { x: lim(b.sx, 4), z: Math.min(0, b.sz) }, ux: 0, uz: 1, far, half, slots: [] };
  }
  /** which way somebody at the place t looks: past the winner, towards the camera */
  gaze({ at, ux, uz }, t) { const k = 4 * this.big / 1.55; return Math.atan2(at.x - t.x + ux * k, at.z - t.z + uz * k); }
  /** one of the others on the way to the place t behind the winner */
  join(e, t, S, i, then) {
    const { p, q, a, L } = e, { at, ux, uz, half } = S, K = this.big / 1.55, s = t.g < 0 ? -1 : 1, yaw = this.gaze(S, t), end = () => { a.face('sad'); this.act(p, q, 'sad'); then(); };
    const start = (wait) => {
      q.mode = 'end'; this.tags.of(p).dim = false; let { x, y, z } = e; const out = this.o.hidden && e.sat; if (out) { /* their seat is out of sight, and it is on the camera's side: they come in from the wings, from where the camera cannot see them yet */ for (let g = Math.abs(t.g) + (3.4 + 0.5 * i) * K, n = 0; n < 9; n++, g += 0.7 * K) { x = at.x + uz * g * s - ux * 3 * K; z = at.z - ux * g * s - uz * 3 * K; if (Math.abs(this.w.project(V(x, 0.8, z)).x - 960) > 1060) break; } y = 0; a.root.visible = false; }
      const near = (x - at.x) * ux + (z - at.z) * uz, off = (x - at.x) * uz - (z - at.z) * ux, w = half + 0.9 * K; let c = null; const put = (g, d) => ({ x: at.x + uz * g - ux * d, z: at.z - ux * g - uz * d });
      if (near > -w && off * s < w) c = off * s < 0 && near < w ? put(t.g * 0.2, (3 + Math.max(0, near)) * 1.6 * K) : put(s * (Math.abs(t.g) + 2 * K), Math.min(0, -near) * 0.4); // behind the winner's back, or round the outside: never between them and the camera
      const past = near > 1.5 * K; /* they have to get past the camera: at once, and quick about it */ if (past) wait = Math.min(wait, 40); this.trot(p, a, { x, y, z, hop: e.sat && !out, past }, c, t, yaw, wait, 2050 - wait, end, out);
    };
    if (!L) start(e.sat && this.o.hidden ? 560 + i * 90 : 90 + i * 110); else { const was = L.end; L.end = () => { if (was) was(); start(100); }; }
  }
  /** a run from f to t in a soft bow (c pulls it aside), over whatever lies in the way, and a turn to yaw at the end of it */
  trot(p, a, f, c, t, yaw, wait, most, end, late) {
    const q = this.P.get(p), r = a.root, rocks = this.o.rocks || [], m = c || { x: (f.x + t.x) / 2, z: (f.z + t.z) / 2 }, len = (Math.hypot(m.x - f.x, m.z - f.z) + Math.hypot(t.x - m.x, t.z - m.z) + Math.hypot(t.x - f.x, t.z - f.z)) / 2, ms = Math.max(280, Math.min(most, 220 + len * (f.past ? 88 : 118))), from = r.rotation.y, turn = (u, v, k) => u + (((v - u + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI) * k;
    const lift = (x, z) => rocks.reduce((v, o) => Math.max(v, (o.low ? 0.4 : 0.35 + 0.6 * o.r) * soft(0, 0.9, o.r + 0.75 - Math.hypot(o.x - x, o.z - z))), 0), y0 = f.y || 0, hop = f.hop || Math.abs(y0) > 0.05; let on = false; if (len < 0.25) { r.position.set(t.x, 0, t.z); r.rotation.set(0, yaw, 0); end(); return; }
    this.s.tween(ms, (_, k) => {
      if (!on) { on = true; r.visible = true; this.act(p, q, 'run', { speed: lim(len / ms * 238, 1.9), fade: 0.09 }); if (!late) this.s.air.puff({ at: { x: f.x, y: 0, z: f.z }, n: 3, v: [0, 0.4, 0], s: 0.6, size: 0.45, color: this.ground(p) }); } const e = 0.55 * k + 0.45 * k * k * (3 - 2 * k), n = 1 - e, x = n * n * f.x + 2 * n * e * m.x + e * e * t.x, z = n * n * f.z + 2 * n * e * m.z + e * e * t.z, way = Math.atan2(n * (m.x - f.x) + e * (t.x - m.x), n * (m.z - f.z) + e * (t.z - m.z)), u = Math.min(1, len * e / 1.2);
      r.position.set(x, Math.max(lift(x, z), y0 * (1 - u) + (hop ? Math.sin(u * PI) * 0.8 : 0)), z); r.rotation.set(0, turn(turn(late ? way : from, way, soft(0, 0.18, k)), yaw, soft(0.8, 1, k)), 0);
    }, { delay: wait, end });
  }
  /** what somebody carries comes down beside their feet while they cheer */
  lay(p, s = 1) {
    const q = this.P.get(p), g = q.load, a = this.s.actor(p); if (!g || !a) return; q.load = null; this.root.attach(g); const x0 = g.position.x, y0 = g.position.y, z0 = g.position.z, K = this.big / 1.55, r = g.rotation.y;
    this.s.tween(1500, (_, k) => { const w = a.root.position, u = Math.min(1, k * 2.6); g.position.set(x0 + (w.x + s * 1.05 * K - x0) * u, y0 * (1 - u * u) + 0.12 * u + Math.sin(u * PI) * 0.25, z0 + (w.z + 0.3 * K - z0) * u); g.rotation.y = r + u * 2; });
  }
  /** everybody as they were, once nobody sees them any more */
  done() { this.calm(); this.s.leave(() => { if (typeof this.halt === 'function') this.halt(); for (const p of this.m.ps) { this.carry(p, null); const a = this.s.actor(p); if (a) { a.quiet = false; a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.rotation.order = 'XYZ'; a.root.scale.setScalar(1); } } }); }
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
