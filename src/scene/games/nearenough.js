// Near Enough: a vain golden pointer flies along a giant school ruler, counting. Contestants hop on where they stopped it.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, soft, lathe, tube } from './_prop.js';
import { el } from '../../shared/util.js';
const HALF = 3.1, TOP = 0.32, GAP = 0.86, FLY = 1.75, SIZE = 0.6;
function ruler(low) {
  const c = new Prop(low), b = '#deaf51', ink = '#35180d', W = HALF * 2 + 0.7; c.put('wood', soft(W, 0.26, 1.02, 0.045, low ? 2 : 4), ['#99511f', '#ba8e35'], [0, 0.18, 0]).put('matte', soft(W - 0.3, 0.02, 0.92, 0.008, 1), '#8e6d2a', [0, TOP - 0.012, -0.02]).put('brass', soft(W, 0.035, 0.05, 0.015, 2), b, [0, TOP - 0.012, 0.5]);
  for (const s of [-1, 1]) { c.put('brass', soft(0.2, 0.3, 1.07, 0.05, low ? 2 : 4), b, [s * (W / 2 - 0.02), 0.18, 0]); for (const z of [-0.36, 0.36]) c.ball('brass', '#edd3a0', [s * (W / 2 - 0.02), 0.335, z], [0.045, 0.018, 0.045], 10); for (const z of [-0.36, 0.36]) c.put('gloss', lathe([[0, 0], [0.09, 0], [0.11, 0.03], [0.07, 0.07], [0, 0.07]], low ? 10 : 18), '#a2363d', [s * (HALF - 0.3), 0, z]); }
  for (let i = 0; i <= 60; i++) { const big = i % 10 === 0, mid = i % 5 === 0, x = -HALF + i * HALF / 30, h = big ? 0.19 : mid ? 0.13 : 0.075; c.put('matte', new T.BoxGeometry(big ? 0.028 : 0.014, h, 0.006), ink, [x, 0.285 - h / 2, 0.511]); if (big) c.put('matte', new T.BoxGeometry(0.024, 0.006, 0.3), ink, [x, TOP - 0.008, 0.3]); }
  for (const s of [-1, 1]) c.put('matte', new T.TorusGeometry(0.075, 0.012, 6, 22), ink, [s * (HALF + 0.14), 0.2, 0.511]); return c;
}
/** the pointer: gold, winged, moustached, never wrong and never lets you forget it */
function pointer(low) {
  const c = new Prop(low), b = '#dcaa47', seg = low ? 14 : 30; c.put('brass', lathe([[0, 0], [0.05, 0.05], [0.33, 0.36], [0.345, 0.4], [0.31, 0.43], [0.19, 0.44], [0.185, 0.5], [0.21, 0.7], [0.2, 0.9], [0.13, 1.0], [0, 1.02]], seg), ['#d7a030', '#e7c682']).put('gloss', new T.TorusGeometry(0.195, 0.026, 8, seg), '#a2363d', [0, 0.47, 0], [Math.PI / 2, 0, 0]).ball('gloss', '#a2363d', [0, 1.07, 0], 0.075, low ? 8 : 16);
  for (const s of [-1, 1]) c.ball('gloss', '#fdfcf8', [s * 0.085, 0.78, 0.155], [0.078, 0.095, 0.055]).ball('gloss', '#357cc8', [s * 0.08, 0.768, 0.2], [0.04, 0.05, 0.02], 12).ball('gloss', '#0d121b', [s * 0.079, 0.766, 0.212], [0.022, 0.03, 0.013], 10).put('gloss', tube([[0, 0.655, 0.225], [s * 0.07, 0.625, 0.24], [s * 0.15, 0.65, 0.22], [s * 0.2, 0.71, 0.19]], 0.026, 14, 7), '#532710').put('gloss', soft(0.12, 0.03, 0.03, 0.013, 2), '#532710', [s * 0.09, 0.9, 0.18], [0, 0, s * -0.25]); return c;
}
function wing(low) { const c = new Prop(low); for (let i = 0; i < 4; i++) c.ball('gloss', i % 2 ? '#f0daaf' : '#ffffff', [0.16 + i * 0.05, 0.09 - i * 0.065, 0], [0.19 - i * 0.02, 0.05, 0.025], low ? 8 : 14, [0, 0, 0.5 - i * 0.25]); return c; }
export class Ruler extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world, low = this.low; this.rule = new T.Group(); this.rule.add(ruler(low).group()); w.add(this.rule); const g = (this.arrow = new T.Group()); g.add(pointer(low).group()); g.scale.setScalar(SIZE); this.wings = [-1, 1].map((s) => { const o = new T.Group(), m = wing(low).group({ cast: false }); m.scale.x = s; o.add(m); o.position.set(s * 0.16, 0.72, -0.08); g.add(o); return o; }); w.add(g);
    this.spot = new Map(); this.labels = new Map(); this.idle = 'idle'; this.every((dt, t) => { this.wings.forEach((o, i) => { o.rotation.y = (i ? -1 : 1) * Math.sin(t * 21) * 0.7; }); if (this.path) { const k = this.path(), x = -HALF + k * HALF * 2; g.rotation.z = Math.max(-0.3, Math.min(0.3, (g.position.x - x) * 3)); g.position.set(x, FLY + Math.sin(t * 9) * 0.03, 0.1); this.say(this.said(k)); } });
  }
  /** nobody has chosen yet: everyone waits behind the ruler, in their own column */
  home(p) { return super.home(p, -1); }
  say(t) { const n = this.big && this.big.n; if (!n) return; if (n.textContent !== t) n.textContent = t; }
  start(first) {
    this.path = null; [...this.pins].forEach((p) => p.off()); this.labels.clear(); this.spot.clear(); this.view({ size: 245, y: 840, h: 2, ms: first ? 0 : 500 }); this.rule.rotation.z = 0; this.arrow.visible = true; this.arrow.rotation.z = 0; this.arrow.position.set(-HALF, FLY, 0.1); this.each((a) => { a.pressClip = null; }); this.line(first ? 0 : 500, 'idle');
    this.big = this.pin(el('div.chip', { style: { '--c': '#dcab48', '--k': '#141f32', fontSize: '62px', margin: 0, padding: '0 26px' } }), () => V(this.arrow.position.x, Math.max(1.1, this.arrow.position.y) + 0.82, 0.1)); this.each((a) => a.lookAt(this.arrow.position));
  }
  /** path() → 0-1 along the ruler, read every frame. said(0-1) → the number there */
  sweep(path, said) { this.path = path; this.said = said; }
  /** who stands where: as near their number as elbows allow */
  places(at) { const l = [...at].sort((a, b) => a[1] - b[1]).map(([p, k]) => ({ p, x: -HALF + k * HALF * 2 })), n = l.length; for (let k = 0; k < 12; k++) { for (let i = 1; i < n; i++) { const d = GAP - (l[i].x - l[i - 1].x); if (d > 0) { l[i].x += d / 2; l[i - 1].x -= d / 2; } } for (const s of l) s.x = Math.max(-HALF + 0.05, Math.min(HALF - 0.05, s.x)); } this.spot = new Map(l.map((s) => [s.p, s.x])); }
  /** stopped it: hop on to the ruler there. at: Map(player → 0-1) */
  hop(p, at, text) {
    this.places(at); const n = el('div.chip', { style: { '--c': p.color, '--k': p.ink, fontSize: '44px', margin: 0, height: '62px', padding: '0 20px', color: p.ink, background: p.color } }, text); this.labels.set(p, n); n.style.opacity = 0;
    this.each((a, q) => { if (!this.spot.has(q)) return; const to = V(this.spot.get(q), TOP, 0), me = q === p; if (!me && Math.abs(to.x - a.root.position.x) < 0.02) return; this.move(q, to, me ? 420 : 260, { arc: me ? 0.75 : 0.12, ry: 0, end: () => { const b = this.actor(q); if (b && me) b.play('idle').face('smug'); } }); if (me) { a.play('jump'); this.w.bump(0.05); } });
    this.soon(330, () => { n.style.opacity = 1; }); this.pin(n, () => { const b = this.actor(p); return b ? V(b.root.position.x, 0.36, 0.52) : V(0, -9, 0); });
  }
  /** the pointer swings to the true answer, overshoots, and settles */
  hunt(to, ms, done) {
    const from = this.path ? this.path() : 0, x1 = -HALF + to * HALF * 2, x0 = -HALF + from * HALF * 2, d = x1 > x0 ? 1 : -1, over = d * Math.min(0.6, HALF - d * x1); let r = 0; this.path = () => { const x = r < 0.7 ? x0 + (x1 + over - x0) * ease.io(r / 0.7) : x1 + over * (1 - ease.io((r - 0.7) / 0.3)); return (x + HALF) / (HALF * 2); }; this.each((a) => { a.lookAt(this.arrow.position).face('shock'); });
    this.tween(ms, (k, q) => { r = q; }, { e: ease.lin, end: () => { this.path = null; this.say(done); this.arrow.rotation.z = 0; this.arrow.position.x = x1; const low = [...this.spot.values()].some((x) => Math.abs(x - x1) < 0.42) ? 1.76 : TOP + 0.04; this.tween(260, (k) => { this.arrow.position.y = FLY - (FLY - low) * k; }, { e: ease.bounce, end: () => { this.w.bump(0.16); this.stars(V(x1, low, 0.4), 0.7); } }); } });
  }
  result(p, place, exact) { const a = this.actor(p); if (!a) return; a.lookAt(null); if (!this.spot.has(p)) { a.play('sad'); return; } if (place === 0) { a.play(exact ? 'dance' : 'cheer').face('happy'); this.confetti(V(this.spot.get(p), 1.4, 0.4), 40, [p.color, '#daa53b', '#ffffff']); } else a.play('idle').face(place === 1 ? 'happy' : 'sad'); }
  clean() { [...this.pins].forEach((q) => q.off()); this.blank(); }
  /** closest: up close, with the pointer looking pleased with itself */
  hero(p) { this.clean(); this.close(p, { d: 5, h: 1.3, y: 1.15 }); }
  /** furthest: the ruler goes twang and flicks them out of the picture. They come back, face first */
  flick(p) {
    const a = this.actor(p); if (!a) return; const x = this.spot.get(p), s = x > 0 ? 1 : -1; this.clean(); this.close(V(x, TOP, 0), { d: 5.6, h: 1.5, y: 1, ms: 220 }); a.lookAt(null).play('shiver').face('shock');
    this.tween(380, (k, r) => { this.rule.rotation.z = -s * 0.05 * Math.sin(r * Math.PI / 2); a.root.position.y = TOP - 0.12 * r; }, { delay: 220, e: ease.lin, end: () => { this.w.bump(0.25); a.play('fall'); this.tween(500, (k, r) => { this.rule.rotation.z = -s * 0.05 * Math.cos(r * 34) * (1 - r); }, { e: ease.lin }); this.move(p, V(x, TOP, 0.12), 900, { arc: 2.6, spin: 2, end: () => { const b = this.actor(p); if (!b) return; b.root.rotation.x = 0; b.root.position.y = TOP; b.play('faint').face('dizzy'); this.w.bump(0.3); this.puff(V(b.root.position.x, 0.5, 0.5), 0xfff2e0, 0.55); this.stars(V(b.root.position.x, 1.1, 0.5), 0.6); } }); } });
  }
}
