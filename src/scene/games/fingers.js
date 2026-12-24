// Sticky Fingers: everybody's takings stand beside them in a sack on a gilded pedestal. The thief tiptoes round the back.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, Puppets, soft, lathe, tube } from './_prop.js';
const STAND = 0.5, GOLD = '#deaf51';
/** a bulging money sack, 0.8 m tall: gathered neck, twisted rope, a stitched patch in its owner's colour and coins trying to get out */
function sack(low) {
  const c = new Prop(low), prof = [[0, 0], [0.2, 0.005], [0.31, 0.06], [0.345, 0.17], [0.325, 0.31], [0.25, 0.43], [0.14, 0.51], [0.095, 0.55], [0.12, 0.61], [0.185, 0.68], [0.2, 0.7], [0.17, 0.685], [0.08, 0.6]], g = lathe(prof, low ? 20 : 48), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 0.01) continue; const a = Math.atan2(z, x), f = y > 0.36 ? Math.min(1, (y - 0.36) / 0.16) : 0, k = 1 + f * 0.13 * Math.sin(a * 9) + 0.045 * Math.sin(a * 3 + y * 9) * (1 - f) + 0.02 * Math.sin(a * 7 - y * 14); p.setXYZ(i, x * k, y + (y > 0.65 ? 0.02 * Math.sin(a * 5) : 0), z * k); } g.computeVertexNormals();
  c.put('sack', g, ['#ab885b', '#dac08b']); for (const [y, t] of [[0.535, 0], [0.562, 0.1]]) c.put('gloss', new T.TorusGeometry(0.106, 0.018, 8, low ? 14 : 28), '#a2363d', [0, y, 0], [Math.PI / 2 + t, 0, 0]); c.put('gloss', tube([[0.09, 0.55, 0.06], [0.15, 0.5, 0.13], [0.16, 0.4, 0.2]], 0.014, 10, 6), '#a2363d').ball('gloss', '#a2363d', [0.16, 0.385, 0.205], 0.03, 8);
  c.put('paper', new T.CylinderGeometry(0.135, 0.135, 0.02, low ? 16 : 32), '#ffffff', [0, 0.23, 0.336], [Math.PI / 2 - 0.02, 0, 0]).put('brass', new T.TorusGeometry(0.135, 0.012, 6, low ? 16 : 32), GOLD, [0, 0.23, 0.345], [-0.02, 0, 0]).put('gloss', new T.CylinderGeometry(0.085, 0.085, 0.03, low ? 14 : 28), '#c59026', [0, 0.23, 0.345], [Math.PI / 2 - 0.02, 0, 0]).put('gloss', new T.CylinderGeometry(0.062, 0.062, 0.012, low ? 12 : 24), '#e0b55d', [0, 0.23, 0.364], [Math.PI / 2 - 0.02, 0, 0]);
  const n = low ? 5 : 9; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.03 + (i % 3) * 0.045; c.put('brass', new T.CylinderGeometry(0.056, 0.056, 0.016, low ? 9 : 18), i % 2 ? '#e7c682' : GOLD, [Math.cos(a) * r, 0.655 + (i % 4) * 0.018, Math.sin(a) * r], [0.4 * Math.sin(a) + 0.5, 0, 0.6 * Math.cos(a)]); } return c;
}
function stand(low) {
  const c = new Prop(low), s = low ? 14 : 36; c.put('gloss', lathe([[0, 0], [0.3, 0], [0.31, 0.04], [0.24, 0.07], [0.13, 0.14], [0.1, 0.24], [0.14, 0.34], [0.25, 0.39], [0.27, 0.42], [0, 0.42]], s), ['#3a2114', '#74492a']); for (const [r, y] of [[0.3, 0.035], [0.105, 0.24], [0.262, 0.405]]) c.put('brass', new T.TorusGeometry(r, 0.018, 7, s), GOLD, [0, y, 0], [Math.PI / 2, 0, 0]);
  c.put('velvet', lathe([[0, 0], [0.25, 0], [0.29, 0.035], [0.25, 0.075], [0, 0.085]], s), '#ffffff', [0, 0.42, 0]); if (!low) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; c.ball('brass', GOLD, [Math.cos(a) * 0.285, 0.45, Math.sin(a) * 0.285], 0.022, 8).put('brass', new T.ConeGeometry(0.02, 0.07, 8), GOLD, [Math.cos(a) * 0.285, 0.41, Math.sin(a) * 0.285]); } return c;
}
export class Heist extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world, low = this.low; this.sacks = new Puppets(w, 5, { bag: sack(low), base: stand(low) }); this.size = new Map(); this.jolt = new Map(); this.put = new Map(); this.only = null; this.loot = sack(low).group(); this.loot.visible = false; w.add(this.loot); this.carrier = null;
    this.every((dt, t) => {
      const top = Math.max(1500, ...ctx.players.map((p) => p.score)); this.sacks.items.forEach((o, i) => {
        const p = ctx.players[i]; o.on = !!p && (!this.only || this.only === p); if (!p) return; const want = p.score > 0 ? 0.62 + 0.46 * Math.sqrt(p.score / top) : 0.001, was = this.size.has(p) ? this.size.get(p) : want, s = was + (want - was) * Math.min(1, dt * 5), c = this.base(p), j = this.jolt.get(p) || 0; this.size.set(p, s); if (j > 0) this.jolt.set(p, Math.max(0, j - dt * 2)); if (o.dye !== p.color) { o.dye = p.color; this.sacks.tint(i, 'paper', p.color); this.sacks.tint(i, 'velvet', p.color); }
        o.root.position.copy(c); o.part.bag.position.y = STAND; const q = Math.sin(t * 3 + i) * 0.02 + Math.sin(t * 40) * 0.12 * j; o.part.bag.scale.set(s * (1 - q), s * (1 + q), s * (1 - q)); o.part.bag.rotation.z = Math.sin(t * 2 + i) * 0.025 + Math.sin(t * 31) * 0.1 * j;
      }); this.sacks.sync();
      const a = this.carrier && this.actor(this.carrier), l = this.loot; l.visible = !!a; if (a) { const r = a.root.position, f = a.root.rotation.y; l.position.set(r.x - Math.cos(f) * 0.24 - Math.sin(f) * 0.32, r.y + 0.72 + Math.abs(Math.sin(t * 12)) * 0.06, r.z - 0.34 * Math.cos(f) + Math.sin(f) * 0.2); l.rotation.set(0, f, 0.35); l.scale.setScalar(0.75); }
    });
  }
  home(p, z = 0) { const v = super.home(p, z); v.x -= 0.32; return v; }
  base(p) { if (this.put.has(p)) return this.put.get(p); const v = super.home(p, 0.05); v.x += 0.38; return v; }
  /** a picture for one sack: whose, and where it stands; nobody else's is in the way. settle() brings them all back */
  show(p, at) { this.only = p; this.put.set(p, at); this.jolt.set(p, 1); }
  settle() { this.only = null; this.put.clear(); return super.settle(); }
  start(first) { this.carrier = null; this.w.cue('lights'); if (this.posed) { this.asking(0); this.settle(); first = true; } else this.asking(first ? 0 : 600); this.each((a) => { a.pressClip = null; }); this.line(first ? 0 : 500, 'idle'); }
  /** buzzed on the wrong one: jumps out of their skin, then sulks */
  oops(p) { const a = this.actor(p); if (!a) return; this.jolt.set(p, 0.8); a.react('splash').face('shock'); this.soon(650, () => { const b = this.actor(p); if (b) b.play('sad').face('sad'); }); }
  win(p) { const a = this.actor(p); if (a) a.play('cheer').face('smug'); this.each((b, q) => { if (q !== p) b.lookAt(a || null).face('shock'); }); }
  shrug() { this.each((a) => a.play('sad').face('sad')); }
  /** a few of them jump out of the sack */
  coins(x) { this.sparks.burst({ at: V(x, 1.35, 0.35), n: this.low ? 8 : 20, color: ['#daa63e', '#edd3a0', '#c59026'], s: 0.9, v: [0, 2.6, 0.5], size: 0.03, life: 0.9 }); }
  /** nobody to rob: the house fills the sack */
  bank(p) { const rest = this.around(p, { x: -0.36, gap: 0.72, ms: 1600 }), a = this.actor(p); if (!a) return; this.show(p, V(0.34, 0, 0.35)); a.play('cheer', { restart: true, fade: 0.04 }).face('happy'); for (const q of rest) this.actor(q).play('clap').face('happy').lookAt(a); this.coins(0.34); }
  /** the thief rubs their hands, everyone they might visit gets the shivers */
  scheme(thief, victims) { this.asking(600); this.w.cue('spot', { at: this.actor(thief) }); const a = this.actor(thief); if (!a) return; this.each((b, p) => { this.move(p, this.home(p, p === thief ? 0.35 : 0), 300, {}); if (p !== thief) b.lookAt(a).play(victims.includes(p) ? 'shiver' : 'idle').face(victims.includes(p) ? 'shock' : 'happy'); }); a.lookAt(null).play('scrub').face('smug'); }
  /** out, round the back, and up behind the victim's sack. ms in total */
  sneak(thief, victim, ms) {
    const a = this.actor(thief); if (!a) return; this.blank(); this.playing(500); this.lens = { size: 284, z: 0, d: 540 / (284 * Math.tan(Math.PI / 12)) }; if (this.lensing) this.stop(this.lensing); this.each((b, p) => { if (p === thief) return; const h = this.home(p); if (this.ctx.players.indexOf(p) === this.ctx.players.indexOf(victim) + 1) h.x += 0.3; if (p === victim) h.x -= 0.26; this.move(p, h, 450, { e: ease.io }); });
    const from = this.home(thief), to = this.base(victim), side = to.x > from.x ? 1 : -1, deep = -1.05, v = this.actor(victim); to.x -= 0.06; to.z = -0.5; if (v) v.play('idle').face('idle').lookAt(V(-9, 2.4, 6));
    a.face('smug').play('walk', { speed: 1.6 }); this.move(thief, V(from.x, 0, -1.05), ms * 0.28, { ry: Math.PI, end: () => this.move(thief, V(to.x, 0, deep), ms * 0.5, { ry: side * Math.PI / 2, arc: 0.05, end: () => this.move(thief, to, ms * 0.2, { ry: 0 }) }) });
  }
  /** a cut to the three it is about: who is robbed, the sack, the thief. The others are out of the picture */
  peek(thief, victim) {
    const a = this.actor(thief), v = this.actor(victim); this.each((b, p) => { this.still(p); b.root.visible = p === thief || p === victim; }); if (v) v.play('idle').face('idle').lookAt(V(-9, 1.9, 5)).put(V(-0.86, 0, 0.1), -0.35);
    if (a) a.lookAt(V(0, 1, 0)).play('idle').face('smug').put(V(0.84, 0, 0), -0.75); this.show(victim, V(0, 0, 0.05)); this.pan(0, 5, 1500);
  }
  grab(thief, victim) {
    const a = this.actor(thief), v = this.actor(victim); this.w.cue('lights'); this.carrier = thief; if (a) a.lookAt(null).play('idle').react('catch').face('happy'); this.w.bump(0.12); this.coins(0);
    if (v) { this.jolt.set(victim, 1); v.lookAt(V(0.4, 1.1, 0.4)).face('shock').play('panic'); this.move(victim, V(-0.9, 0, 0.1), 380, { arc: 0.3 }); }
  }
  /** back home, loot over the shoulder */
  escape(thief, victim, ms) {
    this.playing(0); const x = this.put.has(victim) ? 1 : 0; this.settle(); const a = this.actor(thief), h = this.home(thief, 0.35), v = this.actor(victim), from = this.base(victim); if (!a) return; if (x) a.put(V(from.x, 0, -0.55), 0); a.play('run', { speed: 1.7 }); this.move(thief, h, ms, { arc: 0.15, ry: h.x > a.root.position.x ? Math.PI / 2 : -Math.PI / 2, end: () => { const b = this.actor(thief); if (b) { b.root.rotation.y = 0; b.play('cheer').face('happy'); } } });
    this.each((b, p) => { if (p !== thief) this.move(p, this.home(p), 300, {}); if (p !== thief && p !== victim) b.lookAt(a).play('laugh').face('happy'); }); if (v) v.lookAt(a).play('sad').face('angry');
  }
}
