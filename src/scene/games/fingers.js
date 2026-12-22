// Sticky Fingers: everybody's points sit beside them in a sack. The thief tiptoes round the back and helps themselves.
import { T, Floor, Copies, Clay, soft, ease, V, mat } from './stampede.js';
function sack() {
  const c = new Clay(), pts = [[0, 0], [0.24, 0.01], [0.31, 0.1], [0.32, 0.24], [0.25, 0.4], [0.12, 0.5], [0.085, 0.54], [0.12, 0.62], [0.17, 0.68]].map((q) => new T.Vector2(q[0], q[1]));
  c.add(new T.LatheGeometry(pts, 18), ['#d9d2ff', '#ffffff']).add(new T.TorusGeometry(0.095, 0.028, 8, 16), '#ffc931', [0, 0.54, 0], [Math.PI / 2, 0, 0]);
  return c.cyl('#ffc931', [0, 0.24, 0.3], 0.13, 0.13, 0.04, [Math.PI / 2 - 0.05, 0, 0], 20).cyl('#fff0b0', [0, 0.24, 0.315], 0.09, 0.09, 0.03, [Math.PI / 2 - 0.05, 0, 0], 20).geometry();
}
function safe() {
  const c = new Clay(); c.add(soft(1.5, 1.6, 1, 0.12), ['#3a2f86', '#6d5be0'], [0, 0.85, 0]).add(soft(1.2, 1.28, 0.12, 0.05), '#8f7dff', [0, 0.85, 0.5]).cyl('#ffc931', [0.05, 0.86, 0.6], 0.3, 0.3, 0.09, [Math.PI / 2, 0, 0], 24).ball('#fff0b0', [0.05, 0.86, 0.66], [0.12, 0.12, 0.06]);
  for (let i = 0; i < 3; i++) { const x = 0.4 * Math.cos(i * 2.09 + 0.5), y = 0.4 * Math.sin(i * 2.09 + 0.5); c.rod('#ffc931', [[0.05 - x, 0.86 - y, 0.66], [0.05, 0.86, 0.66]], 0.035, 2); } for (const s of [-1, 1]) c.ball('#ffc931', [s * 0.55, 0.08, 0.2], 0.11); return c;
}
export class Heist extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world; this.sacks = new Copies(w, sack(), 12, mat({ rough: 0.55 })); this.size = new Map(); this.dye = [];
    this.loot = new Copies(w, sack(), 1, mat({ rough: 0.55 })); this.loot.color(0, '#ffffff'); this.safe = safe().mesh({ rough: 0.25, receive: true }); this.safe.position.set(0, 0, -3.4); this.safe.visible = false; w.add(this.safe); this.carrier = null;
    this.every((dt, t) => {
      const top = Math.max(1500, ...ctx.players.map((p) => p.score)), k = Math.min(1, this.gap() * 0.85);
      this.sacks.items.forEach((o, i) => {
        const p = ctx.players[i]; if (!p) { o.s = 0; return; } const want = p.score > 0 ? (0.6 + 0.75 * Math.sqrt(p.score / top)) * k : 0, was = this.size.has(p) ? this.size.get(p) : want, s = was + (want - was) * Math.min(1, dt * 5), h = this.home(p, -0.12); this.size.set(p, s);
        Object.assign(o, { x: h.x + this.gap() * 0.4, y: 0, z: h.z, s: s * (1 + 0.03 * Math.sin(t * 3 + i)), rz: Math.sin(t * 2 + i) * 0.03 }); if (this.dye[i] !== p.color) { this.dye[i] = p.color; this.sacks.color(i, p.color); }
      }); this.sacks.sync();
      const o = this.loot.items[0], a = this.carrier && this.actor(this.carrier); if (a) { const r = a.root.position, f = a.root.rotation.y; Object.assign(o, { x: r.x - Math.cos(f) * 0.22 - Math.sin(f) * 0.3, y: r.y + 0.8 + Math.abs(Math.sin(t * 12)) * 0.05, z: r.z - 0.32 * Math.cos(f) + Math.sin(f) * 0.2, s: 0.7, rz: 0.35 }); } else o.s = 0; this.loot.sync();
    });
  }
  start(first) { this.untag(); this.carrier = null; this.safe.visible = false; this.w.cue('lights'); this.cam(3, 15, { ms: first ? 0 : 600 }); this.each((a) => { a.pressClip = null; }); this.line(first ? 0 : 450, 'idle'); }
  /** the thief rubs their hands, everyone they might visit gets the shivers */
  scheme(thief, victims) { this.blank(); this.cam(3.3, 12.2, { ms: 600 }); this.w.cue('spot', { at: this.actor(thief) }); const a = this.actor(thief); if (!a) return; this.each((b, p) => { if (p !== thief) b.lookAt(a).play(victims.includes(p) ? 'shiver' : 'idle').face(victims.includes(p) ? 'shock' : 'happy'); }); a.lookAt(null).play('scrub').face('smug'); this.move(thief, this.home(thief, 0.5), 350, { arc: 0.3 }); }
  /** out, round the back, and up behind the victim (or the studio safe). ms in total */
  sneak(thief, victim, ms) {
    const a = this.actor(thief); if (!a) return; const from = this.home(thief), to = victim ? this.home(victim, -0.75) : V(0, 0, -2.35), side = to.x > from.x ? 1 : -1, deep = victim ? -1.05 : -2.35;
    if (!victim) { this.safe.visible = true; this.tween(400, (k) => this.safe.scale.setScalar(Math.max(0.01, k)), { e: ease.back }); } else { const v = this.actor(victim); if (v) v.play('idle').face('idle').lookAt(V(-side * 9, 2.4, 6)); }
    a.face('smug').play('walk', { speed: 1.6 }); this.move(thief, V(from.x, 0, -1.05), ms * 0.28, { ry: Math.PI, end: () => this.move(thief, V(to.x, 0, deep), ms * 0.52, { ry: side * Math.PI / 2, end: () => this.move(thief, to, ms * 0.18, { ry: victim ? 0 : Math.PI }) }) });
  }
  grab(thief, victim) {
    const a = this.actor(thief), v = victim && this.actor(victim), at = victim ? this.home(victim, 0.2) : V(0, 0, -2.6); this.carrier = thief; if (a) a.react('catch').face('happy'); this.w.bump(0.12); this.sparks.burst({ at: V(at.x, 0.9, at.z), n: 22, color: ['#ffc931', '#fff0b0'], s: 1.8, v: [0, 3.4, 0.6], size: 0.07 });
    if (v) { v.lookAt(null).face('shock').play('panic'); this.move(victim, this.home(victim), 380, { arc: 0.7 }); } else this.tween(500, (k, r) => { this.safe.rotation.z = Math.sin(r * 30) * 0.05 * (1 - r); });
  }
  /** leg it home, loot over the shoulder */
  escape(thief, victim, ms) {
    const a = this.actor(thief), h = this.home(thief, 0.35), v = victim && this.actor(victim); if (!a) return; a.play('run', { speed: 1.7 }); this.move(thief, h, ms, { arc: 0.15, ry: h.x > a.root.position.x ? Math.PI / 2 : -Math.PI / 2, end: () => { const b = this.actor(thief); if (b) { b.root.rotation.y = 0; b.play('cheer').face('happy'); } } });
    this.each((b, p) => { if (p !== thief && p !== victim) b.lookAt(a).play('laugh').face('happy'); }); if (v) v.lookAt(a).play('sad').face('angry');
  }
}
