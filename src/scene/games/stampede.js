// Stampede: five buttoned velvet sofas with teeth, one behind each contestant, galloping down a rolling track.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, Puppets, soft, tufted, tube, lathe } from './_prop.js';
const K = 1.5, SEAT = 0.53, TEAL = '#1cc9b0', RED = '#f0243c', GOLD = '#ffa81c';
/** one sofa, a metre wide, facing us. The seat cushion is the upper jaw */
export function sofa(low) {
  const body = new Prop(low), jaw = new Prop(low), eyes = new Prop(low), lids = new Prop(low), v = '#c9c9c9', deep = '#7d7d7d', hi = '#ffffff', gold = '#ffc64a', camel = (x) => 0.13 * Math.cos(x * 1.5) + 0.03, sg = low ? 2 : 4;
  body.put('velvet', soft(0.98, 0.2, 0.72, 0.07, sg), [deep, v], [0, 0.25, 0]).put('matte', new T.BoxGeometry(0.64, 0.02, 0.6), '#3d0416', [0, 0.352, 0.02]);
  // the back: padding in front, a plain panel behind, brass piping along the top
  const t = tufted(0.96, 0.62, 4, 2, 0.12, camel, low ? 3 : 6); body.put('velvet', t.geo, [v, hi], [0, 0.78, -0.26], [-0.13, 0, 0]).put('velvet', soft(0.95, 0.66, 0.12, 0.05, sg), deep, [0, 0.77, -0.335], [-0.13, 0, 0]);
  for (const b of t.buttons) body.ball('brass', gold, [b[0], 0.78 + b[1], -0.26 + b[2] - b[1] * 0.13], [0.021, 0.021, 0.014], low ? 6 : 10);
  body.put('brass', tube(Array.from({ length: 11 }, (_, i) => { const x = (i / 5 - 1) * 0.47; return [x, 1.085 + camel(x / 0.48), -0.335]; }), 0.021, low ? 12 : 22, 6), gold);
  for (const s of [-1, 1]) {
    // rolled arms with a scroll on the front, turned feet
    body.put('velvet', soft(0.18, 0.4, 0.68, 0.06, sg), [deep, v], [s * 0.42, 0.42, 0.02]).put('velvet', new T.CylinderGeometry(0.135, 0.135, 0.7, low ? 12 : 24, 1), [v, hi], [s * 0.45, 0.66, 0.02], [Math.PI / 2, 0, 0]).put('velvet', new T.SphereGeometry(0.135, low ? 12 : 22, 10), hi, [s * 0.45, 0.66, 0.36], [0, 0, 0], [1, 1, 0.28]);
    body.put('brass', new T.TorusGeometry(0.112, 0.014, 6, low ? 12 : 20), gold, [s * 0.45, 0.66, 0.385]).put('brass', tube(Array.from({ length: 14 }, (_, i) => { const a = i * 0.72, r = 0.085 * (1 - i / 15); return [s * (0.45 + Math.cos(a) * r), 0.66 + Math.sin(a) * r, 0.405]; }), 0.011, low ? 14 : 26, 5), gold);
    for (const z of [-0.26, 0.27]) body.put('brass', lathe([[0, 0], [0.045, 0], [0.055, 0.03], [0.03, 0.06], [0.035, 0.1], [0.06, 0.15], [0.05, 0.18], [0, 0.18]], low ? 8 : 16), gold, [s * 0.38, 0, z]);
  }
  // fringe, tongue, and rather a lot of teeth
  if (!low) for (let i = 0; i < 27; i++) body.put('brass', new T.ConeGeometry(0.014, 0.075, 6), gold, [(i - 13) * 0.0355, 0.115, 0.362], [Math.PI, 0, 0]); body.put('brass', soft(0.96, 0.02, 0.02, 0.009, 2), gold, [0, 0.158, 0.362]);
  body.put('gloss', new T.SphereGeometry(1, 20, 12), ['#c81d4e', '#ff6f91'], [0, 0.365, 0.12], [0.1, 0, 0], [0.17, 0.05, 0.24]); for (let i = 0; i < 6; i++) body.put('gloss', soft(0.075, 0.09, 0.05, 0.02, 2), '#fffbea', [(i - 2.5) * 0.098, 0.385, 0.31], [-0.08, 0, 0]);
  const c = tufted(0.68, 0.6, 3, 2, 0.05, undefined, low ? 2 : 4); jaw.put('velvet', soft(0.7, 0.15, 0.62, 0.06, sg), [v, '#ffffff'], [0, 0.03, 0.33]).put('velvet', c.geo, '#ffffff', [0, 0.075, 0.33], [-Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) jaw.put('gloss', soft(0.08, 0.1, 0.05, 0.02, 2), '#fffbea', [(i - 2) * 0.105, -0.055, 0.59], [0.08, 0, 0]); jaw.put('brass', tube([[-0.34, -0.03, 0.63], [0, -0.03, 0.645], [0.34, -0.03, 0.63]], 0.012, 12, 6), gold);
  for (const s of [-1, 1]) { body.ball('gloss', '#fffdf6', [s * 0.2, 0.93, -0.16], [0.13, 0.15, 0.09]); eyes.ball('gloss', '#ffb021', [s * 0.19, 0.92, -0.093], [0.062, 0.072, 0.03]).ball('gloss', '#140a24', [s * 0.188, 0.92, -0.075], [0.034, 0.044, 0.02]).ball('gloss', '#ffffff', [s * 0.188 + 0.022, 0.95, -0.058], 0.013, 8); lids.put('velvet', new T.SphereGeometry(1, low ? 10 : 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), [v, hi], [s * 0.2, 0.935, -0.16], [0.35, 0, s * 0.33], [0.145, 0.165, 0.112]); }
  return { body, jaw, eyes, lids };
}
/** a rolling carpet lane in somebody's colour */
function lane(color, w) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'), col = new T.Color(color), dark = '#' + col.clone().lerp(new T.Color('#12062e'), 0.55).getHexString(); g.fillStyle = dark; g.fillRect(0, 0, 128, 128); g.fillStyle = color; g.beginPath(); g.moveTo(8, 12); g.lineTo(64, 62); g.lineTo(120, 12); g.lineTo(120, 48); g.lineTo(64, 98); g.lineTo(8, 48); g.fill(); g.fillStyle = '#ffc64a'; g.fillRect(0, 0, 5, 128); g.fillRect(123, 0, 5, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping; t.repeat.set(1, 10); t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, 13), new T.MeshStandardMaterial({ map: t, roughness: 0.4 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.02, -3); m.receiveShadow = true; return m;
}
export class Herd extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world; this.speed = 5; this.herd = new Puppets(w, 5, sofa(this.low)); for (let i = 0; i < 5; i++) this.herd.tint(i, 'velvet', TEAL); this.st = this.herd.items.map((_, i) => ({ i, z: -9, ph: i * 1.7, x: 0, bite: 0, mad: 0, eat: null })); this.lanes = new Map();
    const f = new Prop(this.low); for (let i = 0; i < 40; i++) for (let j = 0; j < 2; j++) f.put('paper', new T.BoxGeometry(0.2, 0.014, 0.2), (i + j) % 2 ? '#fffaf0' : '#15102e', [(i - 19.5) * 0.2, 0, j * 0.2]); this.finish = f.group({ cast: false }); this.finish.position.set(0, 0.035, 1.35); w.add(this.finish);
    let off = 0; this.every((dt, t) => {
      off = (off + dt * this.speed * 10 / 13) % 1; for (const [p, m] of this.lanes) if (!ctx.players.includes(p)) { w.remove(m); this.lanes.delete(p); }
      this.st.forEach((s, i) => {
        const o = this.herd.items[i], p = ctx.players[i]; o.on = !!p; if (!p) return; const x = this.home(p, s.z).x; if (!this.lanes.has(p)) { const m = lane(p.color, 1.24); this.lanes.set(p, m); w.add(m); } const m = this.lanes.get(p); m.position.x = this.home(p, 0).x; m.material.map.offset.y = off;
        const run = s.eat === null ? 1 : 0.35, a = t * 10 + s.ph, k = K; o.root.position.set(x, Math.abs(Math.sin(a)) * 0.2 * run, s.z); o.root.rotation.set(Math.sin(a + 0.9) * 0.12 * run, 0, Math.sin(a / 2) * 0.05); o.root.scale.set(k, k * (1 + 0.05 * Math.sin(a * 2) * run), k);
        const bite = Math.max(s.bite, 0.08 + 0.06 * Math.sin(a)); o.part.jaw.position.set(0, 0.455, -0.28); o.part.jaw.rotation.x = -bite; const l = this.actor(p); o.part.eyes.position.set(l ? Math.max(-0.03, Math.min(0.03, (l.root.position.x - x) * 0.1)) + Math.sin(t * 1.3 + i) * 0.012 : 0, s.eat !== null ? 0.03 : -0.02, 0); o.part.lids.position.y = 0.035 - 0.05 * s.mad;
        if (l && s.eat !== null) { const kick = Math.sin(t * 17) * 0.05; if (s.eat === 'ride') l.put(V(x, o.root.position.y + SEAT * k - 0.5, s.z + 0.12), 0); else { l.root.position.set(x + kick * 0.6, o.root.position.y + SEAT * k + 0.5 + Math.abs(kick), s.z + 0.16); l.root.rotation.set(Math.PI, 0, kick * 1.6); s.bite = 0.42 + 0.16 * Math.sin(t * 13); } }
      }); this.herd.sync();
    });
  }
  idx(p) { return this.st[this.ctx.players.indexOf(p)]; }
  back(s, z, ms, e) { const z0 = s.z; return this.tween(ms, (k) => { s.z = z0 + (z - z0) * k; }, { e }); }
  /** everyone running, the herd at their heels. hunted: the player whose sofa was set on them; gold: the last stage */
  start({ first, hunted, gold }) {
    this.speed = 5; this.untag(); [...this.pins].forEach((p) => p.off()); this.finish.visible = false; this.asking(first ? 0 : 600); this.st.forEach((s, i) => { const p = this.ctx.players[i], h = p && p === hunted; s.eat = null; s.bite = 0; s.mad = h || gold ? 1 : 0.35; for (const kind of ['velvet']) this.herd.tint(i, kind, h ? RED : gold ? GOLD : TEAL); this.back(s, h ? -1.25 : -1.75, 900); }); this.each((a) => { a.pressClip = 'jump'; }); this.line(first ? 0 : 600, 'run'); if (hunted) this.badge(hunted, 'Hunted!', { y: 0.98 });
  }
  leap(p) { this.move(p, this.home(p, 0.3), 420, { arc: 0.45, e: ease.out }); }
  /** the dare: a crouch, a glow, and a badge everyone can see */
  dare(p) { const a = this.actor(p); if (!a) return; this.badge(p, 'Double or bust!', { bg: '#ffc21f', color: '#2a0f52', y: 0.98, size: 32 }); this.stars(V(a.root.position.x, 1.2, a.root.position.z + 0.3)); a.play('run', { speed: 1.8 }).face('smug'); this.w.bump(0.05); }
  /** clear picture, low camera, everything faster */
  chase() { this.blank(); this.speed = 11; this.finish.visible = true; this.view({ size: 262, y: 900, h: 1.45, z: 1.3, ms: 500 }); this.each((a, p) => { this.move(p, this.home(p, -0.1), 450, {}); a.play('run', { speed: 1.6 }).face('shock'); }); this.st.forEach((s) => { this.back(s, -1.3, 500); s.mad = 1; }); }
  cross(p, place, secs) { const a = this.actor(p); if (!a) return; this.move(p, this.home(p, 1.1), 360, { e: ease.in, end: () => { const b = this.actor(p); if (b) b.play('cheer').face('happy'); this.confetti(V(this.home(p, 1.1).x, 1, 1.2), 26, [p.color, '#ffd12e', '#ffffff']); } }); this.soon(220, () => this.tag(p, place, secs, { y: 738, size: 88 })); }
  /** caught. ride: carried off sitting down. Otherwise swallowed head first */
  caught(p, how, delay = 0) {
    const s = this.idx(p), a = this.actor(p); if (!s || !a) return; this.still(p); a.face('shock'); const z0 = s.z;
    this.tween(240, (k) => { s.z = z0 + (-0.75 - z0) * k; s.bite = how === 'ride' ? 0.15 : 0.95 * k; }, { delay, e: ease.in, end: () => { const b = this.actor(p); if (!b) return; s.mad = 0.2; this.w.bump(0.18); this.puff(V(b.root.position.x, 0.7, 0), 0xfff2e0, 0.9); if (how === 'ride') { s.eat = 'ride'; b.play('sit').face('dizzy'); } else { const from = b.root.position.clone(); this.tween(330, (k) => { const c = this.actor(p); if (!c) return; c.root.position.set(from.x, from.y + (1.35 - from.y) * k + Math.sin(k * Math.PI) * 0.7, from.z + (s.z + 0.16 - from.z) * k); c.root.rotation.x = Math.PI * k; }, { e: ease.lin, end: () => { const c = this.actor(p); if (c) c.play('run', { speed: 1.7 }); s.eat = 'eat'; s.bite = 0.3; this.w.bump(0.12); } }); } this.back(s, how === 'ride' ? -3 : -0.9, how === 'ride' ? 1600 : 500, ease.io); } });
  }
  /** the fastest whistles, the sofas look up */
  whistle(p) { this.speed = 3; this.untag(); this.asking(500); this.st.forEach((s, i) => { s.eat = null; s.bite = 0; s.mad = 0; this.back(s, -2, 500); }); this.line(450, 'idle'); this.soon(480, () => { const a = this.actor(p); if (a) a.react('point').face('smug'); }); }
  /** pointed at: that sofa turns red and licks its lips */
  sic(p) { const s = this.idx(p), i = this.ctx.players.indexOf(p); if (!s) return; this.herd.tint(i, 'velvet', RED); s.mad = 1; this.back(s, -1.05, 380, ease.in); this.tween(700, (k, r) => { s.bite = Math.sin(r * Math.PI * 3) * 0.5; }, { e: ease.lin }); const a = this.actor(p); if (a) a.play('panic').face('shock'); this.w.bump(0.1); this.close(p, { d: 5.2, h: 1.6, y: 1.05 }); }
}
