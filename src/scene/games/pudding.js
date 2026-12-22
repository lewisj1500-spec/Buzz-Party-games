// Hot Pudding: one enormous wobbling pudding with a temper. It swells, reddens, shakes and steams harder the closer it is to going splat.
import { T, Floor, Clay, ease, V } from './stampede.js';
import { el } from '../../shared/util.js';
function dough() {
  const c = new Clay(), prof = [[0, 0], [0.42, 0], [0.45, 0.06], [0.42, 0.2], [0.36, 0.38], [0.26, 0.5], [0.12, 0.555], [0, 0.565]].map((q) => new T.Vector2(q[0], q[1]));
  c.add(new T.LatheGeometry(prof, 28), ['#7a3b12', '#b9662a']); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.35, l = 0.2 + 0.13 * ((i * 7) % 5) / 4; for (let k = 0; k < 4; k++) { const y = 0.5 - l * k / 3 * 1.15, r = 0.27 + (0.5 - y) * 0.47; c.ball('#ffd24a', [Math.cos(a) * r, y, Math.sin(a) * r], k === 3 ? 0.062 : 0.052, undefined, 8); } }
  c.ball('#ffd24a', [0, 0.47, 0], [0.31, 0.13, 0.31], undefined, 20).ball('#e01f3d', [0.02, 0.66, 0], 0.095, undefined, 14).rod('#3f7d28', [[0.02, 0.73, 0], [0.05, 0.82, 0], [0.13, 0.87, 0]], 0.014, 4, 5);
  for (let i = 0; i < 12; i++) { const r = 0.43 - (i % 4) * 0.02; c.ball('#3d1a08', [Math.cos(i * 2.4) * r, 0.09 + (i % 4) * 0.07, Math.sin(i * 2.4) * r], 0.03, undefined, 6); } return c;
}
export class Pudding extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world, g = (this.g = new T.Group()), wob = (this.wob = new T.Group()), eyes = new Clay(), lids = new Clay(); this.body = dough().mesh({ rough: 0.28, glow: 0xff2200, glowK: 0 });
    for (const s of [-1, 1]) { eyes.ball('#fffdf4', [s * 0.13, 0.27, 0.4], [0.1, 0.115, 0.06], undefined, 16).ball('#1a1030', [s * 0.115, 0.265, 0.452], [0.045, 0.055, 0.02], undefined, 10); lids.ball('#8a4519', [s * 0.13, 0.34, 0.405], [0.115, 0.06, 0.075], [0, 0, s * 0.25], 12); }
    this.lids = lids.mesh({ rough: 0.4, cast: false }); this.mouth = new T.Mesh(new T.SphereGeometry(1, 14, 10), new T.MeshStandardMaterial({ color: 0x2a0a10 })); this.mouth.position.set(0, 0.13, 0.425); wob.add(this.body, eyes.mesh({ rough: 0.15, cast: false }), this.lids, this.mouth);
    g.add(wob, new Clay().cyl('#fffaf0', [0, -0.02, 0], 0.36, 0.56, 0.05, [0, 0, 0], 28).cyl('#ff5fa2', [0, 0.008, 0], 0.55, 0.57, 0.015, [0, 0, 0], 28).mesh({ rough: 0.2 })); g.visible = false; w.add(g);
    this.heat = 0; this.show = 0; this.who = null; this.air = false; this.next = 0; this.gone = 1;
    this.every((dt, t) => {
      if (!g.visible) return; this.show += (this.heat - this.show) * Math.min(1, dt * 4); const h = this.show, k = (0.78 + h * 0.36) * Math.min(1, 0.55 + this.gap() * 0.45) * this.gone, amp = 0.03 + h * 0.1, sp = 5 + h * 16, q = 1 + Math.sin(t * sp * 1.3) * amp * 0.6;
      this.body.material.emissiveIntensity = h * h * (0.3 + 0.2 * Math.sin(t * sp)); wob.rotation.set(Math.cos(t * sp * 0.83) * amp * 0.7, 0, Math.sin(t * sp) * amp); wob.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); this.lids.position.y = -0.04 + h * 0.08; this.mouth.scale.set(0.09, 0.02 + h * 0.055 + 0.01 * Math.sin(t * sp), 0.03); g.scale.setScalar(Math.max(0.001, k));
      const a = this.who && this.actor(this.who); if (a && !this.air) { const p = a.root.position; g.position.set(p.x, p.y + 0.62 + Math.abs(Math.sin(t * 7)) * 0.03 * (1 + h * 2), p.z + 0.5); g.rotation.set(0, 0, Math.sin(t * 3) * 0.06); }
      if (t > this.next) { this.next = t + 0.24 - Math.min(1, h) * 0.17; this.sparks.burst({ at: V(g.position.x, g.position.y + 0.6 * k, g.position.z - 0.3), n: 1 + Math.round(h * 2), color: h > 0.6 ? ['#ffb3a0', '#fffaf0'] : '#eef2ff', v: [0, 1 + h, 0], s: 0.22, g: -0.6, area: 0.2, size: 0.035 + h * 0.035, grow: 1.4, life: 0.8 }); }
    });
  }
  start(first) { this.untag(); this.cam(3, 15, { ms: first ? 0 : 600 }); this.each((a) => { a.pressClip = null; }); this.line(first ? 0 : 400, 'idle'); this.soon(first ? 1 : 420, () => this.mood()); }
  /** the holder juggles it, the rest watch it like a wasp */
  mood() { const h = this.who && this.actor(this.who); this.each((a, p) => { if (p === this.who) a.play(this.heat > 0.7 ? 'panic' : 'carry').face(this.heat > 0.3 ? 'shock' : 'happy').lookAt(null); else a.play(this.heat > 0.6 ? 'shiver' : 'idle').lookAt(h || null); }); }
  /** a fresh one drops out of the lights on to somebody */
  serve(p, ms = 900) { const g = this.g, h = this.home(p, 0.5); this.heat = this.show = 0; this.gone = 1; this.who = p; this.air = true; g.visible = true; this.tween(ms, (k) => { g.position.set(h.x, 7 - 6.35 * k, h.z); g.rotation.z = (1 - k) * 3; }, { e: ease.in, end: () => { this.air = false; this.w.bump(0.15); const a = this.actor(p); if (a) a.react('catch'); this.mood(); } }); }
  toss(to, ms = 800) {
    const g = this.g, a = g.position.clone(), b = this.home(to, 0.5), arc = 1.1 + Math.abs(b.x - a.x) * 0.16, t = this.actor(this.who), c = this.actor(to); this.air = true; if (t) t.lookAt(null).face('happy').react('throw'); if (c) c.lookAt(null).face('shock').play('panic');
    this.tween(ms, (k, r) => { g.position.set(a.x + (b.x - a.x) * r, a.y + (0.65 - a.y) * r + Math.sin(r * Math.PI) * arc, a.z + (b.z - a.z) * r); g.rotation.z = (b.x > a.x ? -1 : 1) * r * Math.PI * 2; }, { delay: 180, e: ease.lin, end: () => { this.air = false; this.who = to; const d = this.actor(to); if (d) d.react('catch'); this.w.bump(0.08); this.mood(); if (t) t.play('cheer'); } });
  }
  /** a failure: it swells and glares and nobody breathes, then it settles… or does not */
  threaten(ms) { const h0 = this.heat; this.each((a, p) => { a.play(p === this.who ? 'panic' : 'shiver').face('shock'); }); this.tween(ms, (k) => { this.heat = h0 + (1.35 - h0) * k; }, { e: ease.in }); }
  splat() {
    const g = this.g, p = this.who, a = this.actor(p), at = g.position.clone(); g.visible = false; this.who = null; this.w.bump(0.5); this.sparks.burst({ at: V(at.x, at.y + 0.3, at.z), n: 70, color: ['#ffd24a', '#ffe9a0', '#8a4519', '#b9662a'], s: 4.2, v: [0, 4, 1.5], size: 0.15, life: 1.3 });
    if (a) { const hat = new Clay().ball('#ffd24a', [0, 0.46, 0], [0.3, 0.1, 0.3], undefined, 16).ball('#e01f3d', [0.03, 0.6, 0.02], 0.08); for (let i = 0; i < 7; i++) hat.ball('#ffd24a', [Math.cos(i * 0.9) * 0.27, 0.36 - (i % 3) * 0.05, Math.sin(i * 0.9) * 0.27], 0.06, undefined, 8); const m = hat.mesh({ rough: 0.25 }); m.scale.setScalar(1.25); a.hold(m, 'head'); a.lookAt(null).face('dizzy').play('dizzy'); this.move(p, this.home(p, -0.5), 420, { arc: 0.9 }); }
    this.each((b, q) => { if (q !== p) b.lookAt(a || null).play('laugh').face('happy'); }); this.custard();
  }
  /** gone cold: a shrug, and off it shrinks */
  cool() { this.heat = 0; this.tween(900, (k) => { this.gone = 1 - k; }, { delay: 500, end: () => { this.g.visible = false; this.who = null; } }); this.each((a) => { a.lookAt(null).play('cheer').face('happy'); }); }
  /** custard on the inside of the TV: ragged splats that slide down and leave a trail */
  custard() {
    for (let i = 0; i < 8; i++) {
      const s = 240 + Math.random() * 260, n = 9 + Math.floor(Math.random() * 4), pt = []; for (let k = 0; k < n * 2; k++) { const a = k / n * Math.PI, r = k % 2 ? 26 + Math.random() * 7 : 36 + Math.random() * 30; pt.push([100 + Math.cos(a) * r, 80 + Math.sin(a) * r]); }
      const mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`, d = `M${mid(pt[pt.length - 1], pt[0])}` + pt.map((q, k) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid(q, pt[(k + 1) % pt.length])}`).join('') + 'z', drip = [70, 96, 124].map((x) => `<rect x="${x}" y="90" width="${9 + Math.random() * 7}" height="${40 + Math.random() * 65}" rx="7"/>`).join('');
      const m = el('div', { style: { position: 'absolute', left: -60 + (i % 4) * 480 + Math.random() * 160 + 'px', top: -60 + (i > 3 ? 330 : 0) + Math.random() * 170 + 'px', width: s + 'px', height: s + 'px', opacity: 0 }, html: `<svg viewBox="0 0 200 200" width="100%" height="100%"><g fill="#d98f12" transform="translate(0 6)"><path d="${d}"/>${drip}</g><g fill="#ffcf3f"><path d="${d}"/>${drip}</g><path d="M78 66q10 -16 30 -14" stroke="#fff6c9" stroke-width="7" stroke-linecap="round" fill="none"/></svg>` });
      this.layer.append(m); this.tween(2100, (k, r) => { const z = Math.min(1, r * 16); m.style.transform = `translateY(${(r * r * 300).toFixed(0)}px) scale(${z.toFixed(2)})`; m.style.opacity = r > 0.6 ? Math.max(0, (1 - r) / 0.4) : 1; }, { delay: Math.random() * 90, e: ease.lin, end: () => m.remove() });
    }
  }
}
