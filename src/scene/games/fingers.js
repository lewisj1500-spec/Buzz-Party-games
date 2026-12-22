// Sticky Fingers: everybody's takings stand beside them in a sack on a gilded pedestal. The thief tiptoes round the back, and now and then meets a mousetrap.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, Puppets, soft, lathe, tube } from './_prop.js';
const STAND = 0.5, GOLD = '#ffc64a';
/** a bulging money sack, 0.8 m tall: gathered neck, twisted rope, a stitched patch in its owner's colour and coins trying to get out */
function sack(low) {
  const c = new Prop(low), prof = [[0, 0], [0.2, 0.005], [0.31, 0.06], [0.345, 0.17], [0.325, 0.31], [0.25, 0.43], [0.14, 0.51], [0.095, 0.55], [0.12, 0.61], [0.185, 0.68], [0.2, 0.7], [0.17, 0.685], [0.08, 0.6]], g = lathe(prof, low ? 20 : 48), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 0.01) continue; const a = Math.atan2(z, x), f = y > 0.36 ? Math.min(1, (y - 0.36) / 0.16) : 0, k = 1 + f * 0.13 * Math.sin(a * 9) + 0.045 * Math.sin(a * 3 + y * 9) * (1 - f) + 0.02 * Math.sin(a * 7 - y * 14); p.setXYZ(i, x * k, y + (y > 0.65 ? 0.02 * Math.sin(a * 5) : 0), z * k); } g.computeVertexNormals();
  c.put('sack', g, ['#b88a4e', '#f0cf94']); for (const [y, t] of [[0.535, 0], [0.562, 0.1]]) c.put('gloss', new T.TorusGeometry(0.106, 0.018, 8, low ? 14 : 28), '#e8265c', [0, y, 0], [Math.PI / 2 + t, 0, 0]); c.put('gloss', tube([[0.09, 0.55, 0.06], [0.15, 0.5, 0.13], [0.16, 0.4, 0.2]], 0.014, 10, 6), '#e8265c').ball('gloss', '#e8265c', [0.16, 0.385, 0.205], 0.03, 8);
  c.put('paper', new T.CylinderGeometry(0.135, 0.135, 0.02, low ? 16 : 32), '#ffffff', [0, 0.23, 0.336], [Math.PI / 2 - 0.02, 0, 0]).put('brass', new T.TorusGeometry(0.135, 0.012, 6, low ? 16 : 32), GOLD, [0, 0.23, 0.345], [-0.02, 0, 0]).put('brass', new T.CylinderGeometry(0.085, 0.085, 0.03, low ? 14 : 28), '#ffe08a', [0, 0.23, 0.345], [Math.PI / 2 - 0.02, 0, 0]).put('brass', new T.CylinderGeometry(0.062, 0.062, 0.012, low ? 12 : 24), GOLD, [0, 0.23, 0.364], [Math.PI / 2 - 0.02, 0, 0]);
  const n = low ? 5 : 9; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.03 + (i % 3) * 0.045; c.put('brass', new T.CylinderGeometry(0.056, 0.056, 0.016, low ? 9 : 18), i % 2 ? '#ffe08a' : GOLD, [Math.cos(a) * r, 0.655 + (i % 4) * 0.018, Math.sin(a) * r], [0.4 * Math.sin(a) + 0.5, 0, 0.6 * Math.cos(a)]); } return c;
}
function stand(low) {
  const c = new Prop(low), s = low ? 14 : 36; c.put('gloss', lathe([[0, 0], [0.3, 0], [0.31, 0.04], [0.24, 0.07], [0.13, 0.14], [0.1, 0.24], [0.14, 0.34], [0.25, 0.39], [0.27, 0.42], [0, 0.42]], s), ['#5b22c8', '#a05cff']); for (const [r, y] of [[0.3, 0.035], [0.105, 0.24], [0.262, 0.405]]) c.put('brass', new T.TorusGeometry(r, 0.018, 7, s), GOLD, [0, y, 0], [Math.PI / 2, 0, 0]);
  c.put('velvet', lathe([[0, 0], [0.25, 0], [0.29, 0.035], [0.25, 0.075], [0, 0.085]], s), '#ffffff', [0, 0.42, 0]); if (!low) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; c.ball('brass', GOLD, [Math.cos(a) * 0.285, 0.45, Math.sin(a) * 0.285], 0.022, 8).put('brass', new T.ConeGeometry(0.02, 0.07, 8), GOLD, [Math.cos(a) * 0.285, 0.41, Math.sin(a) * 0.285]); } return c;
}
/** the studio safe: a stout little fellow with a wheel for a nose */
function safe(low) {
  const c = new Prop(low), g = low ? 2 : 4; c.put('hide', soft(1.5, 1.5, 1, 0.12, g), ['#2f7a8c', '#4ad0d8'], [0, 0.93, 0]).put('gloss', soft(1.22, 1.22, 0.12, 0.05, g), '#7be9e4', [0, 0.93, 0.5]).put('brass', new T.TorusGeometry(0.26, 0.035, 10, low ? 18 : 36), GOLD, [0, 0.82, 0.68]).ball('brass', '#ffe08a', [0, 0.82, 0.68], [0.1, 0.1, 0.07]);
  for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5, x = 0.27 * Math.cos(a), y = 0.27 * Math.sin(a); c.put('brass', tube([[-0, 0.82, 0.69], [x / 2, 0.82 + y / 2, 0.69], [x, 0.82 + y, 0.68]], 0.024, 4, 6), GOLD).ball('gloss', '#e8265c', [x * 1.15, 0.82 + y * 1.15, 0.68], 0.05, 10); }
  for (const s of [-1, 1]) { c.ball('gloss', '#fffdf6', [s * 0.27, 1.27, 0.55], [0.14, 0.15, 0.08]).ball('gloss', '#140a24', [s * 0.24, 1.25, 0.62], [0.055, 0.07, 0.025], 12).put('gloss', soft(0.28, 0.06, 0.08, 0.025, 2), '#1d5a6a', [s * 0.27, 1.43, 0.59], [0, 0, s * 0.22]).ball('brass', GOLD, [s * 0.55, 0.1, 0.25], 0.12, 12).ball('brass', GOLD, [s * 0.55, 0.1, -0.25], 0.12, 12); for (const y of [0.45, 1.4]) c.ball('brass', GOLD, [s * 0.53, y, 0.56], 0.045, 8); } return c;
}
function trap(low) {
  const c = new Prop(low), w = '#ffd08a'; c.put('wood', soft(0.4, 0.05, 0.62, 0.02, low ? 2 : 4), ['#d9822b', w]).put('gloss', soft(0.42, 0.03, 0.09, 0.012, 2), '#e8265c', [0, 0.035, 0.22]).put('brass', tube([[-0.16, 0.05, 0.02], [-0.17, 0.1, -0.24], [0, 0.11, -0.27], [0.17, 0.1, -0.24], [0.16, 0.05, 0.02]], 0.02, low ? 10 : 22, 8), GOLD);
  for (const s of [-1, 1]) c.put('brass', new T.TorusGeometry(0.045, 0.014, 6, 14), GOLD, [s * 0.16, 0.05, 0.02], [0, Math.PI / 2, 0]).put('brass', new T.TorusGeometry(0.045, 0.014, 6, 14), GOLD, [s * 0.12, 0.05, 0.02], [0, Math.PI / 2, 0]); c.put('sponge', new T.CylinderGeometry(0.1, 0.1, 0.09, 3), '#ffd12e', [0, 0.08, 0.13]); return c;
}

export class Heist extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world, low = this.low; this.sacks = new Puppets(w, 5, { bag: sack(low), base: stand(low) }); this.size = new Map(); this.jolt = new Map(); this.loot = sack(low).group(); this.loot.visible = false; this.safe = safe(low).group(); this.safe.position.set(0, 0, -3.4); this.safe.visible = false; this.trap = trap(low).group(); this.trap.visible = false; w.add(this.loot); w.add(this.safe); w.add(this.trap); this.carrier = null; this.bit = null;
    this.every((dt, t) => {
      const top = Math.max(1500, ...ctx.players.map((p) => p.score)); this.sacks.items.forEach((o, i) => {
        const p = ctx.players[i]; o.on = !!p; if (!p) return; const want = p.score > 0 ? 0.68 + 0.62 * Math.sqrt(p.score / top) : 0.001, was = this.size.has(p) ? this.size.get(p) : want, s = was + (want - was) * Math.min(1, dt * 5), c = this.base(p), j = this.jolt.get(p) || 0; this.size.set(p, s); if (j > 0) this.jolt.set(p, Math.max(0, j - dt * 2)); if (o.dye !== p.color) { o.dye = p.color; this.sacks.tint(i, 'paper', p.color); this.sacks.tint(i, 'velvet', p.color); }
        o.root.position.copy(c); o.part.bag.position.y = STAND; const q = Math.sin(t * 3 + i) * 0.02 + Math.sin(t * 40) * 0.12 * j; o.part.bag.scale.set(s * (1 - q), s * (1 + q), s * (1 - q)); o.part.bag.rotation.z = Math.sin(t * 2 + i) * 0.025 + Math.sin(t * 31) * 0.1 * j;
      }); this.sacks.sync();
      const a = this.carrier && this.actor(this.carrier), l = this.loot; l.visible = !!a; if (a) { const r = a.root.position, f = a.root.rotation.y; l.position.set(r.x - Math.cos(f) * 0.24 - Math.sin(f) * 0.32, r.y + 0.72 + Math.abs(Math.sin(t * 12)) * 0.06, r.z - 0.34 * Math.cos(f) + Math.sin(f) * 0.2); l.rotation.set(0, f, 0.35); l.scale.setScalar(this.fat || 0.75); }
      const b = this.bit && this.actor(this.bit); this.trap.visible = !!b; if (b) { const h = b.body && b.body.joints && b.body.joints.handR; if (h) { h.updateWorldMatrix(true, false); h.matrixWorld.decompose(this.trap.position, this.trap.quaternion, SC); this.trap.rotateX(1.2); } this.trap.scale.setScalar(1.15); }
    });
  }
  home(p, z = 0) { const v = super.home(p, z); v.x -= 0.32; return v; }
  base(p) { const v = super.home(p, 0.05); v.x += 0.38; return v; }
  start(first) { this.untag(); [...this.pins].forEach((p) => p.off()); this.carrier = this.bit = null; this.safe.visible = false; this.w.cue('lights'); this.asking(first ? 0 : 600); this.each((a) => { a.pressClip = null; a.quiet = false; }); this.line(first ? 0 : 500, 'idle'); }
  /** the thief rubs their hands, everyone they might visit gets the shivers */
  scheme(thief, victims) { this.untag(); this.asking(600); this.w.cue('spot', { at: this.actor(thief) }); const a = this.actor(thief); if (!a) return; this.each((b, p) => { this.move(p, this.home(p, p === thief ? 0.35 : 0), 300, {}); if (p !== thief) b.lookAt(a).play(victims.includes(p) ? 'shiver' : 'idle').face(victims.includes(p) ? 'shock' : 'happy'); }); a.lookAt(null).play('scrub').face('smug'); }
  /** the others pull faces at the thief: scared, rich, innocent, fierce */
  bluff(p, k) { const a = this.actor(p); if (a) a.play(['shiver', 'dance', 'idle', 'idle'][k]).face(['shock', 'smug', 'happy', 'angry'][k]).react(['wave', 'tada', 'wave', 'point'][k]); if (k === 1) this.jolt.set(p, 0.6); }
  /** out, round the back, and up behind the victim's sack (or to the studio safe). ms in total */
  sneak(thief, victim, ms) {
    const a = this.actor(thief); if (!a) return; this.blank(); this.playing(500); this.lens = { size: 268, z: 0, d: 540 / (268 * Math.tan(Math.PI / 12)) }; if (this.lensing) this.stop(this.lensing); this.each((b, p) => { if (p !== thief) this.move(p, this.home(p), 450, { e: ease.io }); });
    const from = this.home(thief), to = victim ? this.base(victim) : V(0, 0, -2.35), side = to.x > from.x ? 1 : -1, deep = victim ? -1.05 : -2.35; if (victim) to.z = -0.62;
    if (!victim) { this.safe.visible = true; this.tween(400, (k) => this.safe.scale.setScalar(Math.max(0.01, k)), { e: ease.back }); } else { const v = this.actor(victim); if (v) v.play('idle').face('idle').lookAt(V(-9, 2.4, 6)); }
    a.face('smug').play('walk', { speed: 1.6 }); this.move(thief, V(from.x, 0, -1.05), ms * 0.28, { ry: Math.PI, end: () => this.move(thief, V(to.x, 0, deep), ms * 0.5, { ry: side * Math.PI / 2, arc: 0.05, end: () => this.move(thief, to, ms * 0.2, { ry: victim ? 0 : Math.PI }) }) });
  }
  /** close on the hand in the sack */
  peek(thief, victim) { if (victim) this.close(V(this.base(victim).x - 0.3, 0, -0.2), { d: 4.7, h: 1.4, y: 0.95, ms: 420 }); else this.close(V(0, 0, -2.9), { d: 5.4, h: 1.3, y: 0.95, ms: 420 }); if (victim) this.jolt.set(victim, 1); }
  grab(thief, victim, big) {
    const a = this.actor(thief), v = victim && this.actor(victim), at = victim ? this.base(victim) : V(0, 0, -2.6); this.fat = big ? 1.15 : 0.75; this.carrier = thief; if (a) a.react('catch').face('happy'); this.w.bump(0.12); this.confetti(V(at.x, 1.3, at.z + 0.3), 30, ['#ffc931', '#fff0b0']); this.stars(V(at.x, 1.35, 0.4), 1);
    if (v) { this.jolt.set(victim, 1); v.lookAt(null).face('shock').play('panic'); this.move(victim, this.home(victim), 380, { arc: 0.5 }); } else this.tween(500, (k, r) => { this.safe.rotation.z = Math.sin(r * 30) * 0.05 * (1 - r); });
  }
  /** SNAP. A mousetrap on the sticky fingers, a big hop, and a dance nobody asked for */
  snap(thief, victim) {
    const a = this.actor(thief), v = this.actor(victim), b = this.base(victim); this.w.bump(0.35); this.bit = thief; this.stars(V(b.x, 1.35, 0.4), 1.4); this.puff(V(b.x, 1.2, 0.3), 0xffe9c0, 0.7); if (v) v.lookAt(a).play('laugh').face('happy');
    if (a) { a.face('shock').play('panic', { speed: 1.5 }); const p = V(b.x, 0, -0.62); this.move(thief, p, 520, { arc: 0.95, end: () => { this.tween(1500, (k, r) => { const c = this.actor(thief); if (c) { c.root.position.x = p.x + Math.sin(r * 26) * 0.14; c.root.position.y = Math.abs(Math.sin(r * 30)) * 0.16; c.root.rotation.y = Math.sin(r * 18) * 0.6; } }, { e: ease.lin }); } }); } this.each((c, p) => { if (p !== thief && p !== victim) c.lookAt(a).play('laugh').face('happy'); });
  }
  /** back home, loot over the shoulder or trap on the hand */
  escape(thief, victim, ms, caught) {
    this.playing(450); const a = this.actor(thief), h = this.home(thief, 0.35), v = victim && this.actor(victim); if (!a) return; a.play('run', { speed: 1.7 }); this.move(thief, h, ms, { arc: 0.15, ry: h.x > a.root.position.x ? Math.PI / 2 : -Math.PI / 2, end: () => { const b = this.actor(thief); if (b) { b.root.rotation.y = 0; b.play(caught ? 'sad' : 'cheer').face(caught ? 'sad' : 'happy'); } } });
    this.each((b, p) => { if (p !== thief && p !== victim) b.lookAt(a).play('laugh').face('happy'); }); if (v) v.lookAt(a).play(caught ? 'cheer' : 'sad').face(caught ? 'happy' : 'angry');
  }
}
const SC = V(1, 1, 1);
