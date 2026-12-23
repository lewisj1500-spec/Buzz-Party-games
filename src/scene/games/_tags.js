// "Which one am I?" A name in the player's own colour over everybody's head, from the first moment to the last, and never two on top of each other.
import { el } from '../../tv/kit.js';
import { V } from './_craft.js';
export class Tags {
  /** where(p, out Vector3) puts out just over the head and returns false to hide the tag */
  constructor(show, ps, where) {
    this.s = show; this.where = where; this.list = ps.map((p) => { const n = el('div.tag', { style: { '--c': p.color, '--k': p.ink } }, p.name), t = { p, n, v: V(0, 0, 0), x: 0, y: 0, dy: 0, w: 30 + p.name.length * 19, on: true }; n.style.position = 'absolute'; n.style.left = n.style.top = '0'; show.layer.append(n); return t; });
    show.every((dt) => this.frame(dt));
  }
  frame(dt) {
    const l = []; for (const t of this.list) { const on = this.where(t.p, t.v) !== false; if (on !== t.on) { t.on = on; t.n.style.visibility = on ? '' : 'hidden'; } if (!on) continue; const q = this.s.w.project(t.v); t.x = Math.max(t.w / 2 + 12, Math.min(1908 - t.w / 2, q.x)); t.y = Math.max(178, q.y); t.want = 0; l.push(t); }
    l.sort((a, b) => b.y - a.y); for (let i = 0; i < l.length; i++) for (let k = 0; k < i; k++) { const a = l[i], b = l[k]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 6 && Math.abs(a.y + a.want - b.y - b.want) < 50) a.want = b.y + b.want - 50 - a.y; }
    for (const t of l) { t.dy += (t.want - t.dy) * Math.min(1, dt * 14); t.n.style.transform = `translate(${t.x.toFixed(1)}px,${(t.y + t.dy).toFixed(1)}px) translate(-50%,-100%)`; }
  }
  of(p) { return this.list.find((t) => t.p === p); }
  /** a press: the name jumps out for a moment */
  shout(p, ms = 420) { const t = this.of(p); if (!t) return; t.n.classList.add('big'); const k = (t.k = (t.k || 0) + 1); this.s.later(ms, () => { if (t.k === k) t.n.classList.remove('big'); }); }
}
