// old helpers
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

