// The studio floor, cleared for a round that moves the contestants about: cameras, places and close-ups. Up to five players.
import { T, Show, ease } from './_craft.js';
import { V } from './_prop.js';
import { confetti, puff, stars } from '../props.js';
import { el } from '../../shared/util.js';
export { T, V, ease };
const TILT = Math.tan(Math.PI / 12);
export class Floor extends Show {
  constructor(ctx) {
    super(ctx, { ui: { node: el('div') }, get ps() { return ctx.players; } }); this.seen = new Set(ctx.players); this.off = new Set(); this.idle = 'idle'; this.lens = null; this.low = this.w.low; ctx.world.busyLine = true; ctx.world.cue('floor', { on: true });
    this.every(() => { for (const p of ctx.players) if (!this.seen.has(p)) { const a = this.actor(p); if (!a) continue; this.seen.add(p); a.root.visible = true; a.put(this.home(p), 0).play(this.idle); } });
  }
  /** size: board pixels per metre at depth z; the floor there passes under board line y (it shows 100 px lower); the camera is h metres up */
  view({ size = 284, y = 890, h = 2, z = 0, ms = 600 } = {}) { const d = 540 / (size * TILT), to = { size, z, d }, was = this.lens || to, pitch = Math.atan(h / d) - Math.atan((y - 540) / 540 * TILT); this.w.shot({ pos: [0, h, z + d], look: [0, h - 10 * Math.tan(pitch), z + d - 10], fov: 30 }, ms); ms = this.w.on ? (this.w.pan ? this.w.pan.ms : 0) : ms; /* it may have become a cut */ this.lens = { ...was }; if (this.lensing) this.stop(this.lensing); if (ms && was !== to) this.lensing = this.tween(ms, (k) => { for (const n in to) this.lens[n] = was[n] + (to[n] - was[n]) * k; }); else this.lens = to; return this; }
  /** behind a question: faces below the answers, close enough to act */
  asking(ms) { return this.view({ size: 250, y: 915, h: 2.1, ms }); }
  playing(ms) { return this.view({ size: 284, y: 890, h: 2.1, ms }); }
  /** fill the picture with somebody or something. off = metres it stands right of the middle */
  close(at, { y = 1.15, d = 4.6, h = 1.5, off = 0, ms = 260 } = {}) { const v = at.isVector3 ? at : (this.actor(at) || { root: { position: V(0, 0, 0) } }).root.position; this.w.shot({ pos: [v.x - off, v.y + h, v.z + d], look: [v.x - off, v.y + y, v.z], fov: 32 }, ms); return this; }
  /** a slow look at one place on the floor: head to toe between the strap and the names. A cut */
  pan(x, d = 5.4, ms = 2800, y = 0.8) { const c = this.w.cam.pos, same = Math.hypot(c.x - x + 0.1, c.y - 1.45, c.z - d) < 0.45; /* it stands there already: no cut to the same picture, only nearer */ if (!same) this.w.shot({ pos: [x - 0.35, 1.5, d + 0.4], look: [x - 0.05, y, 0], fov: 31 }, 0); this.w.shot({ pos: [x - 0.1, 1.45, same ? d - 0.4 : d], look: [x, y, 0], fov: 31 }, ms); this.posed = true; }
  /** one of them in the middle and in front, the others on both sides and further back; all of them whole. wide: they keep their distance; gap: room for something beside the one. A cut; settle() has them all back in line with the next one. → the others */
  around(p, { x = 0, wide = 0, gap = 0, d = 5.4, ms } = {}) {
    const a = this.actor(p), rest = this.ctx.players.filter((q) => q !== p && this.actor(q)), half = Math.ceil(rest.length / 2); if (!a) return []; this.still(p); a.lookAt(null).put(V(x, 0, 0.3), 0);
    rest.forEach((q, i) => { const side = i < half ? -1 : 1, far = i < half ? i < half - 1 : i > half; this.still(q); this.actor(q).lookAt(null).put(V(x + side * ((far ? 1.5 : 0.8) + wide) + (side > 0 ? gap : 0), 0, (far ? -0.5 : -0.1) - wide * 0.9), -side * (far ? 0.42 : 0.3)); }); this.pan(x + (rest.length === 1 ? -0.4 : gap / 2), d, ms); return rest;
  }
  /** after such a picture: everybody in their own place at once, ready for the next cut. → was there one? */
  settle(z = () => 0) { if (!this.posed) return false; this.posed = false; this.each((a, p) => { this.still(p); a.root.visible = true; a.lookAt(null).put(this.home(p, z(p)), 0); }); return true; }
  /** like every(), but returns the way to stop it */
  while(fn) { this.fns.push(fn); return () => { this.fns = this.fns.filter((f) => f !== fn); }; }
  soon(ms, fn) { return this.tween(ms, () => {}, { end: fn }); }
  /** the host's words at the top instead of over the people; until the next screen */
  high(on) { this.ctx.tv.root.dataset.line = on ? 'high' : ''; }
  screen(node) { this.high(false); this.ctx.screen(node); node.append(this.layer); return node; }
  blank(...kids) { const n = el('div.fill', kids); return this.screen(n); }
  px(p) { const l = this.ctx.players; return this.w.slotX(Math.max(0, l.indexOf(p)), l.length); }
  /** the player's own column at depth z, above their name plate */
  home(p, z = 0) { const l = this.lens || { size: 268, z: 0, d: 7.5 }; return V((this.px(p) - 960) / l.size * (l.z + l.d - z) / l.d, 0, z); }
  each(fn) { this.ctx.players.forEach((p, i) => { const a = this.actor(p); if (a) fn(a, p, i); }); }
  /** everyone back to their place, facing out; except those in this.off */
  line(ms = 500, clip) { if (clip) this.idle = clip; this.each((a, p) => { if (this.off.has(p)) return; a.lookAt(null).face('idle'); const x0 = a.root.rotation.x; if (ms && Math.abs(x0) > 0.3) this.tween(ms * 0.8, (k) => { const b = this.actor(p); if (b) b.root.rotation.x = x0 * (1 - k); }); /* somebody upside down turns over on the way */ else a.root.rotation.x = 0; a.root.rotation.z = 0; a.root.visible = true; if (ms) { this.move(p, this.home(p), ms, { ry: 0, e: ease.io, end: () => { const b = this.actor(p); if (b) b.play(this.idle); } }); a.play('run'); } else { this.still(p); a.put(this.home(p), 0).play(this.idle); } }); }
  confetti(at, n = 40, colors) { if (this.w.on) confetti(this.w, at, { n: this.low ? n / 3 | 0 : n, colors, power: 0.75 }); }
  puff(at, color, size = 1.6) { if (this.w.on) puff(this.w, at, color, { size, n: this.low ? 5 : 12 }); }
  stars(at, size = 1.2) { if (this.w.on) stars(this.w, at, { size }); }
  /** put everything borrowed from the studio back; call in finally */
  end() { this.high(false); this.each((a) => { a.pressClip = null; a.quiet = false; a.root.rotation.x = 0; a.root.scale.setScalar(1); a.root.visible = true; }); this.w.cue('floor', { on: false }); this.w.shot('front', 0); /* step, desk and podiums are back under everybody from one picture to the next: behind a cut */ }
}
