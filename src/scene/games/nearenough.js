// Near Enough: contestants stretch and squash as their guess goes up and down, then stand on a giant ruler while a golden arrow hunts for the answer.
import { T, Floor, Clay, soft, ease, V } from './stampede.js';
import { el } from '../../shared/util.js';
const HALF = 4.7, MAXROW = 3;
export class Ruler extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world, c = new Clay();
    c.add(soft(10.6, 0.34, 0.9, 0.08), '#ffc931', [0, 0.17, 0]); for (let r = 1; r < MAXROW; r++) c.add(soft(10.6, 0.34 + r * 0.72, 0.95, 0.08), r % 2 ? '#6a3fd0' : '#ff5fa2', [0, (0.34 + r * 0.72) / 2, -r * 0.92]);
    for (let i = 0; i <= 40; i++) { const big = i % 10 === 0, mid = i % 5 === 0, h = big ? 0.22 : mid ? 0.16 : 0.09; c.add(new T.BoxGeometry(big ? 0.05 : 0.03, h, 0.02), '#1a1030', [-HALF + i * HALF / 20, 0.3 - h / 2, 0.455]); }
    this.ruler = c.mesh({ rough: 0.35, receive: true }); this.ruler.visible = false; w.add(this.ruler);
    const a = new Clay().add(new T.ConeGeometry(0.42, 0.6, 28), ['#ffe9a0', '#ffb400'], [0, 0.3, 0], [Math.PI, 0, 0]).add(soft(0.34, 0.75, 0.34, 0.1), '#ffc931', [0, 0.9, 0]).ball('#ff3f7f', [0, 1.36, 0], 0.17); for (const s of [-1, 1]) a.ball('#fffdf4', [s * 0.1, 0.92, 0.16], [0.08, 0.1, 0.05]).ball('#1a1030', [s * 0.1, 0.89, 0.205], [0.035, 0.045, 0.02], undefined, 8);
    this.arrow = a.mesh({ rough: 0.2, metal: 0.25 }); this.arrow.visible = false; w.add(this.arrow); this.spot = new Map(); this.big = null;
  }
  start(first) { this.untag(); [...this.pins].forEach((p) => p.off()); this.ruler.visible = this.arrow.visible = false; this.cam(3, 15, { ms: first ? 0 : 600 }); this.each((a) => { a.pressClip = null; }); this.line(first ? 0 : 450, 'idle'); }
  /** v: -2 -1 1 2, how far the press moved the guess */
  nudge(p, v) {
    const a = this.actor(p); if (!a) return; const amt = v > 0 ? 0.1 + 0.13 * v : 0.12 * v - 0.06; this.move(p, this.home(p), 260, v > 0 ? { arc: 0.12 * v } : {});
    this.tween(300, (k, r) => { const b = this.actor(p); if (!b) return; const s = r >= 1 ? 0 : Math.sin(r * Math.PI) * amt; b.root.scale.set(1 - s * 0.55, 1 + s, 1 - s * 0.55); }, { e: ease.lin });
  }
  lock(p) { const a = this.actor(p); if (a) a.play('think'); }
  /** everyone hops on to the ruler. vals: Map(player → number); at(v) → 0-1 along it; label(v) → text */
  mount(vals, at, label) {
    this.cam(3.4, 15.5, { y: 815, z: 0.45, ms: 700 }); this.ruler.visible = true; this.ruler.position.y = -0.8; this.tween(450, (k) => { this.ruler.position.y = -0.8 * (1 - k); }, { e: ease.back }); this.spot.clear();
    // people near the same number stand on different steps; when all three are taken they shuffle along
    const list = [...vals].sort((a, b) => a[1] - b[1]), rows = Array(MAXROW).fill(-99), min = 0.8;
    for (const [p, v] of list) { const x = -HALF + at(v) * HALF * 2; let r = rows.findIndex((e) => x - e >= min); if (r < 0) r = rows.indexOf(Math.min(...rows)); const X = Math.max(x, rows[r] + min); rows[r] = X; this.spot.set(p, { x: X, r, v }); }
    for (const r of [0, 1, 2]) { let lim = HALF + 0.45; for (const s of [...this.spot.values()].filter((q) => q.r === r).sort((a, b) => b.x - a.x)) { s.x = Math.min(s.x, lim); lim = s.x - min; } }
    let i = 0; this.each((a, p) => {
      const s = this.spot.get(p); a.play('idle'); if (!s) { a.play('sleep'); return; }
      this.move(p, V(s.x, 0.34 + s.r * 0.72, -s.r * 0.92), 620, { arc: 1.1, delay: 120 + 40 * i++, ry: 0, end: () => { const n = el('div', { style: { background: p.color, color: p.ink, font: '800 32px/1 Sansita,sans-serif', padding: '7px 13px', borderRadius: '14px', border: '3px solid #fffaf0', whiteSpace: 'nowrap' } }, label(s.v)); this.pin(n, () => { const b = this.actor(p); return b ? V(b.root.position.x, b.root.position.y + 0.42, b.root.position.z + 0.35) : V(0, -9, 0); }); } });
    });
  }
  /** the golden arrow sweeps in from the low end, overshoots, and settles. said(0-1 along, or null at the end) → text in its sign */
  hunt(to, ms, said) {
    const x1 = -HALF + to * HALF * 2, y = 3.3, over = Math.min(0.9, HALF - x1 + 0.4); this.arrow.visible = true; this.arrow.position.set(-HALF - 0.6, y + 0.5, 0.1); this.big = this.word('', () => V(this.arrow.position.x, this.arrow.position.y + 0.82, 0.4), { size: 84, color: '#12213f', bg: '#ffc931' });
    const eye = V(0, y, 0); this.each((a) => a.lookAt(eye));
    this.tween(ms, (k, r) => { const x = r < 0.7 ? -HALF - 0.6 + (x1 + over + HALF + 0.6) * ease.io(r / 0.7) : x1 + over * (1 - ease.io((r - 0.7) / 0.3)); this.arrow.position.set(x, y + 0.5 + Math.sin(r * 26) * 0.06, 0.1); this.arrow.rotation.z = Math.sin(r * 18) * 0.12 * (1 - r); this.big.n.textContent = said((x + HALF) / (HALF * 2)); eye.copy(this.arrow.position); }, { e: ease.lin, end: () => {
      this.big.n.textContent = said(null); this.tween(260, (k) => { this.arrow.position.y = y + 0.5 - 0.5 * k; }, { e: ease.bounce, end: () => { this.w.bump(0.14); this.sparks.burst({ at: V(x1, y - 0.1, 0.4), n: 24, color: ['#ffd75e', '#ff5fa2', '#fffaf0'], s: 3, v: [0, 2.5, 1], size: 0.07 }); } }); } });
  }
  result(p, place, n, exact) { const a = this.actor(p), s = this.spot.get(p); if (!a) return; a.lookAt(null); if (!s) { a.play('sad'); return; } if (place === 0) { a.play(exact ? 'dance' : 'cheer').face('happy'); this.sparks.burst({ at: V(s.x, 1.2 + s.r * 0.72, 0.4), n: 16, color: [p.color, '#ffd75e'], s: 2, v: [0, 3.5, 0.5], size: 0.07 }); } else if (place < n / 2) a.play('idle').face('happy').react('wave'); else a.play('sad'); }
}
