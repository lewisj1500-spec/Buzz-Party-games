// The studio floor, cleared for a round that moves the contestants about: cameras, places, labels and close-ups. Up to five players.
import { T, Show, ease } from './_craft.js';
import { V } from './_prop.js';
import { confetti, puff, stars } from '../props.js';
import { el } from '../../shared/util.js';
export { T, V, ease };
const TILT = Math.tan(Math.PI / 12), EDGE = '0 0 8px #0e0a24,0 5px 0 #0e0a24,3px 0 0 #0e0a24,-3px 0 0 #0e0a24,0 -3px 0 #0e0a24';
export class Floor extends Show {
  constructor(ctx) {
    super(ctx, { ui: { node: el('div') }, get ps() { return ctx.players; } }); this.seen = new Set(ctx.players); this.idle = 'idle'; this.lens = null; this.low = this.w.low; ctx.world.busyLine = true; ctx.world.cue('floor', { on: true });
    this.every(() => { for (const p of ctx.players) if (!this.seen.has(p)) { const a = this.actor(p); if (!a) continue; this.seen.add(p); a.root.visible = true; a.put(this.home(p), 0).play(this.idle); } });
  }
  /** size: board pixels per metre at depth z; the floor there passes under board line y; the camera is h metres up */
  view({ size = 270, y = 905, h = 2, z = 0, ms = 600 } = {}) { const d = 540 / (size * TILT), to = { size, z, d }, was = this.lens || to, pitch = Math.atan(h / d) - Math.atan((y - 540) / 540 * TILT); this.w.shot({ pos: [0, h, z + d], look: [0, h - 10 * Math.tan(pitch), z + d - 10], fov: 30 }, ms); this.lens = { ...was }; if (this.lensing) this.stop(this.lensing); if (ms && was !== to) this.lensing = this.tween(ms, (k) => { for (const n in to) this.lens[n] = was[n] + (to[n] - was[n]) * k; }); else this.lens = to; return this; }
  /** behind a question: faces below the answers, close enough to act */
  asking(ms) { return this.view({ size: 215, y: 1046, h: 2.1, ms }); }
  playing(ms) { return this.view({ size: 268, y: 905, h: 2.2, ms }); }
  /** fill the picture with somebody or something. off = metres it stands right of the middle */
  close(at, { y = 1.15, d = 4.6, h = 1.5, off = 0, ms = 260 } = {}) { this.untag(); const v = at.isVector3 ? at : (this.actor(at) || { root: { position: V(0, 0, 0) } }).root.position; this.w.shot({ pos: [v.x - off, v.y + h, v.z + d], look: [v.x - off, v.y + y, v.z], fov: 32 }, ms); return this; }
  soon(ms, fn) { return this.tween(ms, () => {}, { end: fn }); }
  screen(node) { this.ctx.screen(node); node.append(this.layer); return node; }
  blank(...kids) { const n = el('div.fill', kids); return this.screen(n); }
  px(p) { const l = this.ctx.players; return this.w.slotX(Math.max(0, l.indexOf(p)), l.length); }
  /** the player's own column at depth z, above their name plate */
  home(p, z = 0) { const l = this.lens || { size: 268, z: 0, d: 7.5 }; return V((this.px(p) - 960) / l.size * (l.z + l.d - z) / l.d, 0, z); }
  each(fn) { this.ctx.players.forEach((p, i) => { const a = this.actor(p); if (a) fn(a, p, i); }); }
  /** everyone back to their place, facing out */
  line(ms = 500, clip) { if (clip) this.idle = clip; this.each((a, p) => { a.lookAt(null).face('idle'); a.root.rotation.x = 0; a.root.visible = true; if (ms) { this.move(p, this.home(p), ms, { ry: 0, e: ease.io, end: () => { const b = this.actor(p); if (b) b.play(this.idle); } }); a.play('run'); } else { this.still(p); a.put(this.home(p), 0).play(this.idle); } }); }
  /** big letters in the player's column, until untag() */
  tag(p, text, small, { y = 430, size = 72, bg } = {}) { const w = 330, n = el('div.floortag', { style: { position: 'absolute', left: this.px(p) - w / 2 + 'px', top: y + 'px', width: w + 'px', textAlign: 'center', font: `800 ${size}px/1.05 Sansita,sans-serif`, color: '#fffaf0', textShadow: EDGE, whiteSpace: 'nowrap' } }, bg ? el('span', { style: { background: bg, borderRadius: '24px', padding: '2px 22px 6px', textShadow: 'none' } }, text) : text, small ? el('div', { style: { fontSize: '38px' } }, small) : null); this.layer.append(n); return n; }
  untag() { [...this.layer.querySelectorAll('.floortag')].forEach((n) => n.remove()); }
  /** a word stuck to somebody's side, wherever the camera goes */
  badge(p, text, { bg = '#d3162f', color = '#fffaf0', y = 2.05, size = 38 } = {}) { return this.pin(el('div', { style: { background: bg, color, font: `800 ${size}px/1 Sansita,sans-serif`, padding: '8px 20px 11px', borderRadius: '30px', border: '4px solid #fffaf0', whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(14,10,36,.6)' } }, text), () => { const a = this.actor(p); return a ? V(a.root.position.x, Math.abs(a.root.rotation.x) > 1 ? a.root.position.y : a.root.position.y + y, a.root.position.z) : V(0, -9, 0); }); }
  confetti(at, n = 40, colors) { if (this.w.on) confetti(this.w, at, { n: this.low ? n / 3 | 0 : n, colors, power: 0.75 }); }
  puff(at, color, size = 1.6) { if (this.w.on) puff(this.w, at, color, { size, n: this.low ? 5 : 12 }); }
  stars(at, size = 1.2) { if (this.w.on) stars(this.w, at, { size }); }
  /** put everything borrowed from the studio back; call in finally */
  end() { this.each((a) => { a.pressClip = null; a.quiet = false; a.root.rotation.x = 0; a.root.scale.setScalar(1); a.root.visible = true; }); this.w.cue('floor', { on: false }); }
}
