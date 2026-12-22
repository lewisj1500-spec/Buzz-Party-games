// In Order: every press drops a parcel on the pile in front of you. At the reveal the parcels show their colours.
import { Floor, Copies, Clay, soft, ease, V, mat } from './stampede.js';
import { ANSWER_LOOKS } from '../../shared/brand.js';
const H = 0.21;
export class Parcels extends Floor {
  constructor(ctx) {
    super(ctx); const c = new Clay(); c.add(soft(0.6, 0.2, 0.42, 0.045, 2), '#ffffff').add(soft(0.1, 0.212, 0.432, 0.02, 1), '#ffe9a8').add(soft(0.612, 0.212, 0.08, 0.02, 1), '#ffe9a8');
    this.box = new Copies(ctx.world, c.geometry(), 60, mat({ rough: 0.35 })); this.box.items.forEach((_, i) => this.box.color(i, '#ffffff')); this.free = this.box.items.map((_, i) => i); this.piles = new Map(); this.every(() => this.box.sync());
  }
  start(first) { this.untag(); this.cam(3, 15, { ms: first ? 0 : 600 }); for (const [, l] of this.piles) l.forEach((i) => this.toss(i)); this.piles = new Map(); this.each((a) => { a.pressClip = 'throw'; }); this.line(first ? 0 : 450, 'idle'); }
  pile(p) { let l = this.piles.get(p); if (!l) this.piles.set(p, (l = [])); return l; }
  toss(i) { if (i === undefined) return; const o = this.box.items[i], a = { ...o }, dx = (Math.random() - 0.5) * 2.4, dz = 0.6 + Math.random(); this.tween(520, (k) => { o.x = a.x + dx * k; o.z = a.z + dz * k; o.y = a.y + 1.5 * k - 2.2 * k * k; o.rx = 7 * k; o.rz = 5 * dx * k; o.s = a.s * (1 - k * k); }, { e: ease.lin, end: () => { o.s = 0; this.free.push(i); } }); }
  drop(p) {
    const i = this.free.shift(); if (i === undefined) return; const l = this.pile(p), n = l.length, o = this.box.items[i], h = this.home(p, 0.62), s = Math.min(1.1, this.gap() * 1.15); l.push(i); this.box.color(i, p.color);
    Object.assign(o, { x: h.x + (Math.random() - 0.5) * 0.05, z: h.z, y: 2, rx: 0, rz: 0, ry: (Math.random() - 0.5) * 0.3, s }); this.tween(300, (k) => { o.y = 1.7 + (H * s * (n + 0.5) - 1.7) * k; }, { e: ease.bounce });
    if (n === 3) this.soon(300, () => { const a = this.actor(p); if (a) a.react('tada'); this.sparks.burst({ at: V(h.x, 0.9, 0.7), n: 8, color: ['#ffd75e', p.color], s: 1.3, v: [0, 2.6, 0], size: 0.06 }); });
  }
  /** changed your mind: the whole pile flies */
  kick(p) { const l = this.pile(p); l.forEach((i) => this.toss(i)); this.piles.set(p, []); const a = this.actor(p); if (a) a.react('jump'); }
  /** layer k of every pile turns out right or wrong. order: Map(player → [bar indexes]) */
  uncover(k, right, order) {
    this.each((a, p) => {
      const l = this.piles.get(p) || [], i = l[k], pick = (order.get(p) || [])[k]; if (i === undefined || pick === undefined) return; const o = this.box.items[i], s = o.s; this.box.color(i, ANSWER_LOOKS[pick].color);
      if (pick === right) { this.tween(320, (q, r) => { o.s = s * (1 + 0.22 * Math.sin(r * Math.PI)); }); this.sparks.burst({ at: V(o.x, o.y, o.z + 0.3), n: 5, color: '#ffd75e', s: 1.2, v: [0, 1.6, 0.6], size: 0.05 }); a.react('press'); }
      else { l[k] = undefined; this.toss(i); a.react('splash').face('shock'); l.forEach((j, n) => { if (j === undefined || n < k) return; const b = this.box.items[j], y = b.y; this.tween(260, (q) => { b.y = y - H * s * q; }, { delay: 120, e: ease.in }); }); }
    });
  }
  /** all four: stand on top of your own pile */
  climb(p) { const l = this.piles.get(p), a = this.actor(p); if (!l || !a) return; const o = this.box.items[l[3]]; if (!o) return; this.move(p, V(o.x, o.y + H * 0.5 * o.s, o.z - 0.02), 450, { arc: 0.5, end: () => { const b = this.actor(p); if (b) b.play('cheer').face('happy'); } }); }
}
