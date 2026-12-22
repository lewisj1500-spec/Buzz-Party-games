// Near Enough: contestants stretch and squash as their guess goes up and down, then stand along a giant school ruler while a vain golden pointer looks for the answer.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, soft, lathe, tube } from './_prop.js';
import { el } from '../../shared/util.js';
const HALF = 2.95, TOP = 0.32, GAP = 0.94;
function ruler(low) {
  const c = new Prop(low), b = '#ffc64a', ink = '#3a1608', W = HALF * 2 + 0.7; c.put('wood', soft(W, 0.26, 1.02, 0.045, low ? 2 : 4), ['#e08a2c', '#ffc469'], [0, 0.18, 0]).put('brass', soft(W, 0.035, 0.05, 0.015, 2), b, [0, TOP - 0.012, 0.5]);
  for (const s of [-1, 1]) { c.put('brass', soft(0.2, 0.3, 1.07, 0.05, low ? 2 : 4), b, [s * (W / 2 - 0.02), 0.18, 0]); for (const z of [-0.36, 0.36]) c.ball('brass', '#fff0b0', [s * (W / 2 - 0.02), 0.335, z], [0.045, 0.018, 0.045], 10); for (const z of [-0.36, 0.36]) c.put('gloss', lathe([[0, 0], [0.09, 0], [0.11, 0.03], [0.07, 0.07], [0, 0.07]], low ? 10 : 18), '#e8265c', [s * (HALF - 0.3), 0, z]); }
  for (let i = 0; i <= 60; i++) { const big = i % 10 === 0, mid = i % 5 === 0, x = -HALF + i * HALF / 30, h = big ? 0.19 : mid ? 0.13 : 0.075; c.put('matte', new T.BoxGeometry(big ? 0.028 : 0.014, h, 0.006), ink, [x, 0.285 - h / 2, 0.511]); if (big) c.put('matte', new T.BoxGeometry(0.024, 0.006, 0.3), ink, [x, TOP - 0.008, 0.3]); }
  for (const s of [-1, 1]) c.put('matte', new T.TorusGeometry(0.075, 0.012, 6, 22), ink, [s * (HALF + 0.14), 0.2, 0.511]); return c;
}
/** the pointer: gold, winged, moustached, never wrong and never lets you forget it */
function pointer(low) {
  const c = new Prop(low), b = '#ffc33d', seg = low ? 14 : 30; c.put('brass', lathe([[0, 0], [0.05, 0.05], [0.33, 0.36], [0.345, 0.4], [0.31, 0.43], [0.19, 0.44], [0.185, 0.5], [0.21, 0.7], [0.2, 0.9], [0.13, 1.0], [0, 1.02]], seg), ['#ffab1f', '#ffe08a']).put('gloss', new T.TorusGeometry(0.195, 0.026, 8, seg), '#e8265c', [0, 0.47, 0], [Math.PI / 2, 0, 0]).ball('gloss', '#e8265c', [0, 1.07, 0], 0.075, low ? 8 : 16);
  for (const s of [-1, 1]) c.ball('gloss', '#fffdf6', [s * 0.085, 0.78, 0.155], [0.078, 0.095, 0.055]).ball('gloss', '#1c7be0', [s * 0.08, 0.768, 0.2], [0.04, 0.05, 0.02], 12).ball('gloss', '#0c0820', [s * 0.079, 0.766, 0.212], [0.022, 0.03, 0.013], 10).put('gloss', tube([[0, 0.655, 0.225], [s * 0.07, 0.625, 0.24], [s * 0.15, 0.65, 0.22], [s * 0.2, 0.71, 0.19]], 0.026, 14, 7), '#5b2408').put('gloss', soft(0.12, 0.03, 0.03, 0.013, 2), '#5b2408', [s * 0.09, 0.9, 0.18], [0, 0, s * -0.25]); return c;
}
function wing(low) { const c = new Prop(low); for (let i = 0; i < 4; i++) c.ball('gloss', i % 2 ? '#fff3c4' : '#ffffff', [0.16 + i * 0.05, 0.09 - i * 0.065, 0], [0.19 - i * 0.02, 0.05, 0.025], low ? 8 : 14, [0, 0, 0.5 - i * 0.25]); return c; }
export class Ruler extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world, low = this.low; this.rule = new T.Group(); this.rule.add(ruler(low).group()); this.rule.visible = false; w.add(this.rule); const g = (this.arrow = new T.Group()); g.add(pointer(low).group()); this.wings = [-1, 1].map((s) => { const o = new T.Group(), m = wing(low).group({ cast: false }); m.scale.x = s; o.add(m); o.position.set(s * 0.16, 0.72, -0.08); g.add(o); return o; }); g.visible = false; w.add(g);
    this.spot = new Map(); this.labels = new Map(); this.big = null; this.every((dt, t) => { this.wings.forEach((o, i) => { o.rotation.y = (i ? -1 : 1) * Math.sin(t * 21) * 0.7; }); });
  }
  start(first) { this.untag(); [...this.pins].forEach((p) => p.off()); this.labels.clear(); this.rule.visible = this.arrow.visible = false; this.asking(first ? 0 : 600); this.each((a) => { a.pressClip = null; }); this.line(first ? 0 : 500, 'idle'); }
  /** v: -2 -1 1 2, how far the press moved the guess */
  nudge(p, v) {
    const a = this.actor(p); if (!a) return; const amt = v > 0 ? 0.08 + 0.11 * v : 0.13 * v - 0.05; this.move(p, this.home(p), 260, v > 0 ? { arc: 0.12 * v } : {});
    this.tween(300, (k, r) => { const b = this.actor(p); if (!b) return; const s = r >= 1 ? 0 : Math.sin(r * Math.PI) * amt; b.root.scale.set(1 - s * 0.55, 1 + s, 1 - s * 0.55); }, { e: ease.lin });
  }
  lock(p) { const a = this.actor(p); if (a) a.play('think'); }
  /** who stands where: as near their number as elbows allow */
  places(vals, at) { const l = [...vals].sort((a, b) => a[1] - b[1]).map(([p, v]) => ({ p, x: -HALF + at(v) * HALF * 2 })), n = l.length; for (let k = 0; k < 12; k++) { for (let i = 1; i < n; i++) { const d = GAP - (l[i].x - l[i - 1].x); if (d > 0) { l[i].x += d / 2; l[i - 1].x -= d / 2; } } for (const s of l) s.x = Math.max(-HALF - 0.1, Math.min(HALF + 0.1, s.x)); } this.spot = new Map(l.map((s) => [s.p, s.x])); }
  /** everyone hops on to the ruler. vals: Map(player → number); at(v) → 0-1 along it; label(v) → text */
  mount(vals, at, label) {
    this.view({ size: 262, y: 893, h: 2, ms: 700 }); this.rule.visible = true; this.tween(450, (k) => { this.rule.position.y = -0.8 * (1 - k); }, { e: ease.back }); this.places(vals, at); let i = 0;
    this.each((a, p) => { a.play('idle'); if (!vals.has(p)) { this.move(p, V(HALF + 0.1, 0, 1.15), 600, { ry: -0.4, end: () => { const b = this.actor(p); if (b) b.play('sleep'); } }); return; } this.move(p, V(this.spot.get(p), TOP, 0), 620, { arc: 0.9, delay: 120 + 60 * i++, ry: 0, end: () => this.plate(p, label(vals.get(p))) }); });
  }
  plate(p, text) { let n = this.labels.get(p); if (!n) { n = el('div', { style: { background: p.color, color: p.ink, font: '800 44px/1 Sansita,sans-serif', padding: '7px 16px 9px', borderRadius: '18px', border: '4px solid #fffaf0', whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(14,10,36,.6)' } }); this.labels.set(p, n); this.pin(n, () => { const b = this.actor(p); return b ? V(b.root.position.x, Math.max(0.2, b.root.position.y + 0.1), b.root.position.z + 0.55) : V(0, -9, 0); }); } n.textContent = text; }
  /** numbers or scale changed: everybody shuffles to their new spot. mover: hops over the others */
  shuffle(vals, at, label, mover, ms = 480) { this.places(vals, at); this.each((a, p) => { if (!vals.has(p)) return; const to = V(this.spot.get(p), TOP, 0), far = Math.abs(to.x - a.root.position.x); this.plate(p, label(vals.get(p))); if (far < 0.02) return; a.play(far > 0.3 && p !== mover ? 'walk' : a.clip === 'think' ? 'think' : 'idle'); this.move(p, to, ms, { arc: p === mover ? 0.35 + Math.min(1, far * 0.3) : 0, e: ease.io, end: () => { const b = this.actor(p); if (b) b.play('idle'); } }); }); }
  /** two people change places: one over the top, one ducking underneath */
  swap(p, q, vals, at, label) { this.shuffle(vals, at, label, p, 620); const a = this.actor(p), b = this.actor(q); if (a) { a.face('smug'); a.react('jump'); } if (b) { b.play('run', { speed: 1.4 }).face('shock'); } this.badge(q, `Swapped by ${p.name}!`, { y: 1.02, size: 32 }); }
  chosen(p) { const a = this.actor(p); if (a) a.react('press').face('smug'); }
  /** the pointer flutters in from the low end, overshoots, and settles. said(0-1 along, or null at the end) → text in its sign */
  hunt(to, ms, said) {
    const x1 = -HALF + to * HALF * 2, y = 2.3, over = Math.min(0.8, HALF - x1 + 0.4), x0 = -HALF - 1.1; this.arrow.visible = true; this.arrow.position.set(x0, y, 0.15); this.big = this.word('', () => V(this.arrow.position.x, this.arrow.position.y + 1.42, 0.2), { size: 92, color: '#2a0f52', bg: '#ffc931' });
    const eye = V(0, y, 0); this.each((a) => a.lookAt(eye).play('idle').face('shock')); this.tween(ms, (k, r) => { const x = r < 0.7 ? x0 + (x1 + over - x0) * ease.io(r / 0.7) : x1 + over * (1 - ease.io((r - 0.7) / 0.3)); this.arrow.rotation.z = Math.max(-0.3, Math.min(0.3, (this.arrow.position.x - x) * 4)); this.arrow.position.set(x, y + Math.sin(r * 26) * 0.06, 0.15); this.big.n.textContent = said((x + HALF) / (HALF * 2)); eye.copy(this.arrow.position); }, { e: ease.lin, end: () => {
      this.big.n.textContent = said(null); this.arrow.rotation.z = 0; const low = [...this.spot.values()].some((x) => Math.abs(x - x1) < 0.42) ? 1.98 : 0.5; this.tween(300, (k) => { this.arrow.position.y = y - (y - low) * k; }, { e: ease.bounce, end: () => { this.w.bump(0.16); this.stars(V(x1, low, 0.4), 1.2); } }); } });
  }
  result(p, place, exact) { const a = this.actor(p); if (!a) return; a.lookAt(null); if (!this.spot.has(p)) { a.play('sad'); return; } if (place === 0) { a.play(exact ? 'dance' : 'cheer').face('happy'); this.confetti(V(this.spot.get(p), 1.4, 0.4), 40, [p.color, '#ffd12e', '#ffffff']); } else a.play('idle').face(place === 1 ? 'happy' : 'sad'); }
  /** closest: up close, with the pointer looking pleased with itself */
  hero(p) { this.labels.forEach((n) => { n.style.opacity = 0; }); if (this.big) this.big.off(); this.close(p, { d: 4.7, h: 1.3, y: 0.95 }); }
  /** furthest: the ruler goes twang and flicks them out of the picture. They come back, face first */
  flick(p) {
    const a = this.actor(p); if (!a) return; const x = this.spot.get(p), s = x > 0 ? 1 : -1; this.close(V(x, TOP, 0), { d: 5.4, h: 1.5, y: 0.85, ms: 240 }); a.play('shiver').face('shock');
    this.tween(420, (k, r) => { this.rule.rotation.z = -s * 0.05 * Math.sin(r * Math.PI / 2); a.root.position.y = TOP - 0.12 * r; }, { delay: 260, e: ease.lin, end: () => { this.w.bump(0.25); a.play('fall'); this.tween(500, (k, r) => { this.rule.rotation.z = -s * 0.05 * Math.cos(r * 34) * (1 - r); }, { e: ease.lin }); this.move(p, V(x + s * 0.25, TOP, 0.75), 1150, { arc: 3.4, spin: 2, end: () => { const b = this.actor(p); if (!b) return; b.root.rotation.x = 0; b.root.position.y = 0; b.play('faint').face('dizzy'); this.w.bump(0.3); this.puff(V(b.root.position.x, 0.3, 0.9), 0xfff2e0, 1); this.stars(V(b.root.position.x, 0.9, 0.9), 0.9); } }); } });
  }
}
