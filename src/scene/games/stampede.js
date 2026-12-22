// Stampede's scenery (a track and a herd of runaway sofas) plus Floor, the helper the studio floor rounds share.
import { T, V, Clay, Show, ease, mat } from './_craft.js';
import { el } from '../../shared/util.js';
export { T, V, Clay, ease, mat };

/** box with soft edges: r = corner radius in the same units */
export function soft(w, h, d, r = 0.08, seg = 3) {
  const g = new T.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position, n = g.attributes.normal, v = V(0, 0, 0), q = V(0, 0, 0), a = w / 2 - r, b = h / 2 - r, c = d / 2 - r, cl = T.MathUtils.clamp;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.set(cl(v.x, -a, a), cl(v.y, -b, b), cl(v.z, -c, c)); v.sub(q); if (v.lengthSq() < 1e-9) continue; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r); }
  return g;
}
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = V(1, 1, 1), C = new T.Color();
/** many copies of one mesh; items[i] = {x,y,z,rx,ry,rz,s} are plain numbers to be tweened, drawn by sync() */
export class Copies {
  constructor(world, geo, n, material) { this.m = new T.InstancedMesh(geo, material || mat({ rough: 0.4 }), n); this.m.frustumCulled = false; this.m.castShadow = true; this.m.receiveShadow = true; this.items = Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0 })); world.add(this.m); }
  color(i, c) { this.m.setColorAt(i, C.set(c)); this.m.instanceColor.needsUpdate = true; }
  sync() { this.items.forEach((o, i) => { this.m.setMatrixAt(i, M.compose(P1.set(o.x, o.y, o.z), Q.setFromEuler(E.set(o.rx, o.ry, o.rz)), S.setScalar(Math.max(0.0001, o.s)))); }); this.m.instanceMatrix.needsUpdate = true; }
}
const P1 = V(0, 0, 0);

/** The studio floor, cleared for a round that moves the contestants about. Everyone keeps to the column above their name plate. */
export class Floor extends Show {
  constructor(ctx) {
    super(ctx, { ui: { node: el('div') }, get ps() { return ctx.players; } }); this.seen = new Set(ctx.players); this.idle = 'idle'; ctx.world.busyLine = true; ctx.world.cue('floor', { on: true });
    this.every(() => { for (const p of ctx.players) if (!this.seen.has(p)) { const a = this.actor(p); if (!a) continue; this.seen.add(p); a.root.visible = true; a.put(this.home(p), 0).play(this.idle); } });
  }
  /** camera h up and d back, with the floor at depth z passing under board line y, so feet meet the name plates */
  cam(h, d, { z = 0, y = 900, fov = 30, ms = 700 } = {}) { const off = Math.atan((y - 540) / 540 * Math.tan(fov * Math.PI / 360)), pitch = Math.atan(h / (d - z)) - off; this.w.shot({ pos: [0, h, d], look: [0, h - 10 * Math.tan(pitch), d - 10], fov }, ms); return this; }
  soon(ms, fn) { return this.tween(ms, () => {}, { end: fn }); }
  screen(node) { this.ctx.screen(node); node.append(this.layer); return node; }
  blank() { return this.screen(el('div.fill')); }
  px(p) { const l = this.ctx.players; return this.w.slotX(l.indexOf(p), l.length); }
  /** the player's own column at depth z */
  home(p, z = 0) { const v = this.w.point(this.px(p), 900, z); v.y = 0; return v; }
  gap() { const l = this.ctx.players.length; return Math.abs(this.w.point(this.w.slotX(1, l), 900, 0).x - this.w.point(this.w.slotX(0, l), 900, 0).x); }
  each(fn) { this.ctx.players.forEach((p, i) => { const a = this.actor(p); if (a) fn(a, p, i); }); }
  /** everyone back to their place, facing out */
  line(ms = 500, clip) { if (clip) this.idle = clip; this.each((a, p) => { a.lookAt(null).face('idle'); a.root.rotation.x = 0; a.root.visible = true; if (ms) { this.move(p, this.home(p), ms, { ry: 0, e: ease.io, end: () => { const b = this.actor(p); if (b) b.play(this.idle); } }); a.play('run'); } else { this.still(p); a.put(this.home(p), 0).play(this.idle); } }); }
  /** big letters in the player's column: [text, small text]; stays until off() */
  tag(p, text, small, { y = 560, bg, size = 50 } = {}) {
    const w = Math.min(230, Math.floor(1860 / this.ctx.players.length)), n = el('div', { style: { position: 'absolute', left: this.px(p) - w / 2 + 'px', top: y + 'px', width: w + 'px', textAlign: 'center', font: `800 ${size}px/1.05 Sansita,sans-serif`, color: '#fffaf0', textShadow: '0 0 8px #0e0a24,0 5px 0 #0e0a24,3px 0 0 #0e0a24,-3px 0 0 #0e0a24,0 -3px 0 #0e0a24', whiteSpace: 'nowrap' } }, el('div', { style: bg ? { background: bg, borderRadius: '14px' } : {} }, text), small ? el('div', { style: { fontSize: '32px' } }, small) : null); this.layer.append(n); return n;
  }
  untag() { [...this.layer.children].forEach((n) => { if (![...this.pins].some((p) => p.n === n)) n.remove(); }); }
  /** put everything borrowed from the studio back; call in finally */
  end() { this.each((a) => { a.pressClip = null; a.quiet = false; a.root.rotation.x = 0; a.root.visible = true; }); this.w.cue('floor', { on: false }); }
}

function sofa() {
  const c = new Clay(), red = '#00a58c', dark = '#04614f', gold = '#ffc94d';
  c.add(soft(1, 0.3, 0.72, 0.09, 2), red, [0, 0.36, 0]).add(soft(0.94, 0.66, 0.2, 0.09, 2), [dark, '#19cfae'], [0, 0.72, -0.28], [-0.12, 0, 0]).add(soft(0.62, 0.13, 0.56, 0.06, 2), '#8ff5d2', [0, 0.54, 0.06]);
  for (const s of [-1, 1]) { c.add(soft(0.2, 0.46, 0.72, 0.09, 2), '#19cfae', [s * 0.46, 0.52, 0.02]).cyl(gold, [s * 0.46, 0.62, 0.385], 0.09, 0.09, 0.02, [Math.PI / 2, 0, 0], 12); for (const z of [-0.24, 0.26]) c.cyl(gold, [s * 0.36, 0.12, z], 0.035, 0.065, 0.24, [0, 0, 0], 8); c.ball('#fffdf4', [s * 0.15, 0.42, 0.36], [0.115, 0.13, 0.07], undefined, 14).ball('#1a1030', [s * 0.13, 0.41, 0.42], [0.05, 0.06, 0.03], undefined, 8).add(soft(0.2, 0.045, 0.04, 0.02, 1), dark, [s * 0.16, 0.54, 0.4], [0, 0, s * 0.4]); }
  return c.geometry();
}
export class Herd extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world; this.speed = 5; this.sofas = new Copies(w, sofa(), 12); this.st = this.sofas.items.map((_, i) => ({ i, z: -9, ph: i * 1.7 }));
    const track = new T.Mesh(new T.BoxGeometry(13.6, 0.02, 12), new T.MeshStandardMaterial({ color: 0x2b1f63, roughness: 0.35 })); track.position.set(0, 0.012, -3.4); track.receiveShadow = true; w.add(track);
    const c = new Clay(); for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) c.add(new T.BoxGeometry(0.66, 0.012, 0.13), '#ffd75e', [i * 1.24 + s * 0.27, 0, 0], [0, s * 0.5, 0]); this.chev = Array.from({ length: 6 }, (_, i) => { const m = new T.Mesh(i ? this.chev0.geometry : c.geometry(), i ? this.chev0.material : mat({ rough: 0.5, glow: 0x4a3000 })); if (!i) this.chev0 = m; m.userData.k = i; w.add(m); return m; });
    const f = new Clay(); for (let i = 0; i < 44; i++) for (let j = 0; j < 2; j++) f.add(new T.BoxGeometry(0.31, 0.014, 0.2), (i + j) % 2 ? '#fffaf0' : '#15102e', [(i - 21.5) * 0.31, 0, j * 0.2]); this.finish = f.mesh({ cast: false, receive: true }); this.finish.position.set(0, 0.03, 1.5); this.finish.visible = false; w.add(this.finish);
    let off = 0; this.every((dt, t) => { off = (off + dt * this.speed) % 2; for (const m of this.chev) m.position.set(0, 0.03, -9 + m.userData.k * 2 + off); const n = ctx.players.length, k = Math.min(1.5, this.gap() * 1.12);
      this.st.forEach((s, i) => { const o = this.sofas.items[i], p = ctx.players[i]; if (!p) { o.s = 0; return; } const run = s.ride ? 0.5 : 1; Object.assign(o, { x: this.home(p, s.z).x, z: s.z, y: Math.abs(Math.sin(t * 9 + s.ph)) * 0.24 * run, rx: Math.sin(t * 9 + s.ph + 0.8) * 0.13 * run, rz: Math.sin(t * 4.5 + s.ph) * 0.05, s: k }); if (s.ride) { const a = this.actor(p); if (a) a.put(V(o.x, o.y + 0.6 * k - 0.36, s.z + 0.06), 0); } }); this.sofas.sync(); });
  }
  /** everyone running on the spot, the herd at their heels */
  start(first) { this.speed = 5; this.finish.visible = false; this.untag(); this.cam(3.9, 15, { ms: first ? 0 : 600 }); this.st.forEach((s) => { s.ride = false; const z0 = s.z; this.tween(900, (k) => { s.z = z0 + (-2.3 - (s.i % 2) * 1.2 - z0) * k; }); }); this.each((a) => { a.pressClip = 'jump'; }); this.line(600, 'run'); }
  /** a press is a hurdle: a real leap, ahead of the pack */
  leap(p) { this.move(p, this.home(p, 0.35), 420, { arc: 0.55, e: ease.out }); }
  gather() { this.blank(); this.speed = 9; this.finish.visible = true; this.cam(3.7, 13.4, { z: 1.5, ms: 550 }); this.each((a, p) => { this.move(p, this.home(p, -0.3), 450, {}); a.play('run', { speed: 1.4 }); }); this.st.forEach((s) => { const z0 = s.z; this.tween(500, (k) => { s.z = z0 + (-1.9 - z0) * k; }); }); }
  cross(p, place, secs) { const a = this.actor(p); if (!a) return; this.move(p, this.home(p, 1.15), 380, { e: ease.in, end: () => { const b = this.actor(p); if (b) b.play('cheer').face('happy'); } }); this.soon(330, () => { this.sparks.burst({ at: V(this.home(p, 1.3).x, 0.7, 1.4), n: 12, color: [p.color, '#ffd75e', '#fffaf0'], v: [0, 3.4, 1], s: 1.6, size: 0.07, flat: true }); this.tag(p, place, secs, { y: 420 }); }); }
  /** the sofa catches them up, scoops them and trundles off the wrong way */
  scoop(p, i) { const s = this.st[this.ctx.players.indexOf(p)], a = this.actor(p); if (!s || !a) return; const z0 = s.z, d = i * 60; this.still(p); a.face('shock'); this.tween(300, (k) => { s.z = z0 + (-0.55 - z0) * k; }, { delay: d, e: ease.in, end: () => { const b = this.actor(p); if (!b) return; s.ride = true; b.play('sit').face('dizzy'); this.sparks.burst({ at: V(b.root.position.x, 0.5, 0), n: 8, color: ['#fffaf0', '#ff9dbb'], s: 1.8, v: [0, 2.4, 0], size: 0.08 }); this.w.bump(0.1); this.tween(1500, (k) => { s.z = -0.55 - 3.1 * k; }, { e: ease.io, delay: 160 }); } }); }
}
