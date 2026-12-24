// Just Desserts: a golden cake stand full of custard pies, a sight that hops from face to face, and cream that stays where it lands.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, Puppets, lathe } from './_prop.js';
import { glass } from './pudding.js';
const CREAM = '#f1ddb5', CUSTARD = '#daa63e', GOLD = '#deaf51', FACE = 1.24;
/** a pie, 0.5 m across, flat on the table: fluted silver tin, crimped crust, custard, a whirl of cream and a cherry */
export function pie(low) {
  const c = new Prop(low), n = low ? 16 : 40, tin = lathe([[0, 0], [0.17, 0], [0.235, 0.075], [0.255, 0.08], [0.25, 0.088], [0.2, 0.085], [0, 0.08]], n); if (!low) { const p = tin.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > 0.16) { const k = 1 + 0.02 * Math.sin(Math.atan2(z, x) * 20); p.setX(i, x * k); p.setZ(i, z * k); } } tin.computeVertexNormals(); }
  c.put('brass', tin, '#ebeffa').ball('cream', CUSTARD, [0, 0.085, 0], [0.205, 0.04, 0.205], low ? 12 : 24); const m = low ? 10 : 18; for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2; c.ball('sponge', i % 2 ? '#b48e41' : '#cba352', [Math.cos(a) * 0.222, 0.098, Math.sin(a) * 0.222], [0.043, 0.03, 0.034], low ? 6 : 8, [0, -a, 0]); }
  const k = low ? 9 : 17; for (let i = 0; i < k; i++) { const u = i / k, a = i * 2.4, r = 0.15 * Math.sqrt(1 - u); c.ball('cream', '#fcf9f3', [Math.cos(a) * r, 0.12 + u * 0.1, Math.sin(a) * r], 0.075 - u * 0.02, low ? 6 : 9); } return c.ball('cream', '#fcf9f3', [0, 0.23, 0], [0.05, 0.06, 0.05], 10).ball('gloss', '#ba2f48', [0.01, 0.3, 0], 0.045, low ? 8 : 16);
}
const TIERS = [[0.98, 0.62, 3], [1.62, 0.47, 3], [2.2, 0.34, 1]], BIG = 1.4;
/** three gilded tiers behind the line. The big one sits on top */
function stand(low) {
  const c = new Prop(low), s = low ? 18 : 48; c.put('gloss', lathe([[0, 0], [0.55, 0], [0.57, 0.05], [0.42, 0.1], [0.14, 0.2], [0.09, 0.42], [0.13, 0.6], [0.06, 0.72], [0.06, 2.2], [0, 2.2]], s), ['#4267a8', '#d13a44']);
  for (const [y, r] of TIERS) { c.put('gloss', lathe([[0, 0], [r * 0.8, 0], [r, 0.03], [r + 0.03, 0.06], [r, 0.07], [0, 0.05]], s), '#fcf9f3', [0, y - 0.05, 0]).put('brass', new T.TorusGeometry(r + 0.02, 0.018, 7, s), GOLD, [0, y + 0.01, 0], [Math.PI / 2, 0, 0]); if (!low) for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; c.ball('gloss', '#d13a44', [Math.cos(a) * r, y - 0.06, Math.sin(a) * r], 0.035, 8); } } return c;
}
const step = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, wave = (x, y, z) => Math.sin(x * 11 + y * 7) * 0.5 + Math.sin(y * 13 - z * 9 + 1.3) * 0.32 + Math.sin(z * 17 + x * 19 + 2.1) * 0.18;
/** one coat over the head: thick where it stuck, inside the skull (so out of sight) where it did not. thick(direction, waviness) → 0-1 */
function coat(low, thick, lift) {
  const g = new T.SphereGeometry(1, low ? 26 : 60, low ? 18 : 42), p = g.attributes.position, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const w = wave(v.x, v.y, v.z), k = thick(v, w), out = 0.7 + k * (0.42 + lift + 0.075 * w + 0.03 * Math.sin(v.x * 23 + Math.sin(v.y * 17) * 2)), drip = v.y < -0.35 ? 1 + 0.16 * k * Math.pow(0.5 + 0.5 * Math.sin(Math.atan2(v.x, v.z) * 9 + 1), 3) : 1; p.setXYZ(i, v.x * 0.285 * out, 0.245 + v.y * 0.3 * out * drip, v.z * (v.z > 0 ? 0.315 : 0.265) * out); } g.computeVertexNormals(); return g;
}
/** what a pie leaves on a head (origin: the neck). A thick white faceful with holes for the eyes; full: right round and over the top, tin for a hat */
function mask(full, low) {
  const c = new Prop(low), eyes = (v) => { const q = (s) => Math.hypot((v.x - s * 0.36) / 0.3, (v.y - 0.15) / 0.27); return step(0.8, 1.15, Math.min(q(1), q(-1))); }, front = (v, w) => step(full ? -0.75 : 0.18, full ? -0.4 : 0.42, v.z + 0.2 * w + (v.y < 0 ? 0.12 : 0));
  c.put('cream', coat(low, (v, w) => eyes(v) * front(v, w), 0), [CREAM, '#fdfcf8']).put('cream', coat(low, (v, w) => eyes(v) * front(v, w) * step(0.12, 0.3, wave(v.z * 1.3 + 2, v.x * 1.2, v.y * 1.1 + 1)), 0.035), CUSTARD);
  for (const [x, y, z, r] of [[0.02, 0.17, 0.335, 0.062], [-0.16, 0.1, 0.27, 0.05], [0.18, 0.13, 0.26, 0.045], [0.03, 0.42, 0.27, 0.055]]) c.ball('cream', '#fdfcf8', [x, y, z], [r, r * 0.85, r * 0.8], low ? 8 : 14).ball('cream', '#fdfcf8', [x + 0.012, y + r * 0.55, z + r * 0.45], [r * 0.5, r * 0.5, r * 0.45], low ? 6 : 10); c.ball('gloss', '#ba2f48', [full ? -0.17 : 0.155, full ? 0.13 : 0.145, 0.325], 0.042, 12);
  if (full) { const n = low ? 14 : 30; c.put('brass', lathe([[0, 0.1], [0.2, 0.1], [0.28, 0.01], [0.31, 0], [0.31, 0.012], [0.21, 0.115], [0, 0.115]], n), '#ebeffa', [0.05, 0.7, 0.03], [0.22, 0, -0.3]); for (let i = 0; i < 9; i++) { const a = i * 0.7; c.ball('cream', '#fdfcf8', [0.05 + Math.cos(a) * 0.22, 0.665 - Math.cos(a) * 0.07, 0.05 + Math.sin(a) * 0.22], [0.09, 0.05 + (i * 7 % 5) * 0.014, 0.09], low ? 6 : 12); } } return c;
}
export class Pies extends Floor {
  constructor(ctx, count) {
    super(ctx); const w = ctx.world, low = this.low; this.stand = stand(low).group(); this.stand.position.set(0, 0, -2.3); this.stand.scale.setScalar(BIG); w.add(this.stand); this.pies = new Puppets(w, count, { all: pie(low) }); this.left = count; this.out = new Set(); this.aimer = null; this.fly = null; this.big = false; this.where = 0;
    this.home0 = []; TIERS.forEach(([y, r, n]) => { for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : i / n * Math.PI * 2 + 0.6 + y; this.home0.push([n === 1 ? 0 : Math.cos(a) * r * 0.56 * BIG, (y + 0.02) * BIG, n === 1 ? 0 : Math.sin(a) * r * 0.56 * BIG, n === 1 ? 1.6 : 1.15]); } });
    const g = (this.sight = new T.Group()), ring = (r, t, c, o) => { const m = new T.Mesh(new T.TorusGeometry(r, t, 10, 44), new T.MeshBasicMaterial({ color: c, toneMapped: false, depthTest: false, transparent: true })); m.renderOrder = o; g.add(m); }; ring(0.44, 0.05, '#141f32', 20); ring(0.44, 0.03, '#cd303a', 21); ring(0.1, 0.03, '#141f32', 20); ring(0.1, 0.016, '#dcab48', 21);
    for (let i = 0; i < 4; i++) for (const [t, l, c, o] of [[0.075, 0.27, '#141f32', 20], [0.042, 0.23, '#dcab48', 21]]) { const m = new T.Mesh(new T.PlaneGeometry(t, l), new T.MeshBasicMaterial({ color: c, toneMapped: false, depthTest: false, transparent: true })), a = i * Math.PI / 2; m.position.set(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0); m.rotation.z = a + Math.PI / 2; m.renderOrder = o; g.add(m); } g.visible = false; w.add(g);
    this.every((dt, t) => {
      this.stand.rotation.y = t * 0.35; const sp = this.stand, c = Math.cos(sp.rotation.y), s = Math.sin(sp.rotation.y); this.pies.items.forEach((o, i) => { if (o === this.live) return; o.on = i < this.left; const h = this.home0[Math.min(i, this.home0.length - 1)]; o.root.position.set(h[0] * c + h[2] * s, h[1], sp.position.z - h[0] * s + h[2] * c); o.root.rotation.set(0, t * 0.35, 0); o.root.scale.setScalar(h[3]); });
      const o = this.live; if (o) { o.on = true; const a = this.aimer && this.actor(this.aimer); if (!this.fly && a) { const r = a.root.position, d = this.where >= r.x ? 1 : -1; o.root.position.lerp(V(r.x + d * 0.42, r.y + 1.12 + 0.03 * Math.sin(t * 6), r.z + 0.38), Math.min(1, dt * 9)); o.root.rotation.set(0.85, 0, -d * 0.25); } o.root.scale.setScalar(this.big ? 1.7 : 1.05); } this.pies.sync(); this.sight.scale.setScalar(1 + 0.05 * Math.sin(t * 12));
    });
  }
  start(first) { this.sight.visible = false; this.live = null; this.fly = null; this.aimer = null; this.w.cue('lights'); this.asking(first ? 0 : 600); this.each((a, p) => { a.pressClip = null; a.lookAt(null).face(this.out.has(p) ? 'sad' : 'idle'); const h = this.home(p), k = this.out.has(p) ? 'sad' : 'idle'; if (first) { this.still(p); a.put(h, 0).play(k); } else { a.play(k); this.move(p, h, 500, { ry: 0 }); } }); }
  /** the winner takes a pie off the stand and everybody else regrets everything */
  arm(p, big) { this.blank(); this.w.cue('lights'); this.playing(400); this.aimer = p; this.big = big; this.left--; this.live = this.pies.items[this.left]; this.each((a, q) => { this.move(q, this.home(q, q === p ? 0.3 : 0), 380, {}); if (q === p) a.lookAt(null).play('tada').face('smug'); else a.lookAt(this.actor(p)).play(this.out.has(q) ? 'sad' : 'shiver').face('shock'); }); this.soon(420, () => { const a = this.actor(p); if (a && this.aimer === p && !this.fly) a.play('hold').face('smug'); }); }
  /** how high somebody's face is */
  face(p) { const a = p && this.actor(p), j = a && a.body && a.body.joints && a.body.joints.head; if (!j) return FACE; j.updateWorldMatrix(true, false); return AT.setFromMatrixPosition(j.matrixWorld).y + 0.24; }
  /** where a spot is: a rival's face, or a point beside or between them */
  x(s) { return s.p ? this.home(s.p).x : s.x; }
  aim(s, was) { const x = this.x(s), y = (s.p ? this.face(s.p) : FACE) + 0.05, g = this.sight, from = g.visible ? g.position.x : x, y0 = g.visible ? g.position.y : y; this.where = x; g.visible = true; this.stop(this.hop); this.hop = this.tween(110, (k) => g.position.set(from + (x - from) * k, y0 + (y - y0) * k, 0.62), { e: ease.out }); const a = s.p && this.actor(s.p), b = was && was.p && this.actor(was.p); if (b && was.p !== s.p) b.play('idle').face('happy'); if (a) a.play('shiver').face('shock'); }
  /** off it goes. Resolves nothing: it lands after ms */
  toss(s, ms) { this.stop(this.hop); const o = this.live, a = this.actor(this.aimer); if (!o) return; this.sight.position.x = this.x(s); if (a) a.play('idle').react('throw').face('happy'); this.fly = true; const f = o.root.position.clone(), solo = s.glass, to = solo ? V(s.x * 0.3, 1.5, 6) : V(this.x(s), s.p ? this.face(s.p) - 0.04 : 1.15, s.p ? 0.4 : -3.4); this.tween(ms, (k, r) => { o.root.position.set(f.x + (to.x - f.x) * r, f.y + (to.y - f.y) * r + Math.sin(r * Math.PI) * 0.75, f.z + (to.z - f.z) * r); o.root.rotation.set(solo ? Math.PI / 2 : -Math.PI / 2 * r, r * 9, 0); }, { e: ease.lin, end: () => { o.on = false; this.live = null; this.fly = null; o.root.position.y = -9; this.sight.visible = false; } }); }
  cream(at, n = 60) { this.sparks.burst({ at, n: this.low ? n / 2 | 0 : n, color: ['#fcf9f3', CREAM, CUSTARD, '#fcf9f3'], s: 3.4, v: [0, 3, 2], size: 0.075, life: 1.1 }); this.puff(at, 0xfffaf0, 0.8); }
  /** full in the face. hits: 1 cream with a pair of eyes, 2 or more nothing but cream */
  splat(p, hits) {
    const a = this.actor(p); if (!a) return; const r = a.root.position, full = hits >= 2; this.w.bump(full ? 0.5 : 0.3); this.cream(V(r.x, this.face(p), 0.45), full ? 90 : 60); a.hold(mask(full, this.low).group(), 'head'); if (full) this.out.add(p); a.lookAt(null).face('dizzy').play('dizzy'); this.close(p, { d: 4.5, h: 1.35, y: 1.08, ms: 150 }); this.each((b, q) => { if (q !== p) b.lookAt(a).play('laugh').face('happy'); });
    this.soon(900, () => { const b = this.actor(p); if (b) b.play(full ? 'sad' : 'idle').face(full ? 'sad' : 'angry'); }); const pool = new Prop(this.low).ball('cream', '#fcf9f3', [0, 0, 0], [0.34, 0.03, 0.22]).ball('cream', CUSTARD, [0.28, 0, 0.1], [0.15, 0.028, 0.1]).ball('cream', CREAM, [-0.26, 0, 0.06], [0.13, 0.03, 0.09]).group(); pool.position.set(r.x + (hits - 1) * 0.12, 0.03, 0.42); this.w.add(pool); this.tween(240, (k) => pool.scale.set(k, 1, k), { delay: 180, e: ease.out });
  }
  /** missed everybody: the wall gets it */
  miss(s) { this.w.bump(0.12); this.cream(V(this.x(s), 1.2, -2.6), 40); this.each((a, p) => { if (p !== this.aimer) a.lookAt(this.actor(this.aimer)).play('laugh').face('happy'); else a.play('sad').face('shock'); }); }
  /** nobody to throw at but us */
  tv(count) { this.w.bump(0.3); glass(this, { sauce: '#f7f0de', deep: '#c9a151' }, count); }
  crown(list) { this.blank(); this.sight.visible = false; this.w.cue('spot', { at: this.actor(list[0]) }); this.each((a, p) => { if (list.includes(p)) { a.lookAt(null).play('dance').face('happy'); this.confetti(V(a.root.position.x, 1.6, 0.4), 50, [p.color, '#daa53b', '#ffffff']); } else a.play('sad').face('sad'); }); if (list.length === 1) this.close(list[0], { d: 5, h: 1.4, y: 1.1 }); else this.playing(400); }
  end() { this.each((a) => a.hold(null, 'head')); super.end(); }
}
const AT = V(0, 0, 0);
