// Stampede: five buttoned velvet sofas with teeth, one behind each contestant, galloping down a rolling track.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, Puppets, soft, tufted, tube, lathe } from './_prop.js';
const K = 1.5, SEAT = 0.53, TEAL = '#398a7e', RED = '#cf2f42';
/** one sofa, a metre wide, facing us. The seat cushion is the upper jaw */
export function sofa(low) {
  const body = new Prop(low), jaw = new Prop(low), eyes = new Prop(low), lids = new Prop(low), v = '#c9c9c9', deep = '#7d7d7d', hi = '#ffffff', gold = '#deaf51', camel = (x) => 0.13 * Math.cos(x * 1.5) + 0.03, sg = low ? 2 : 4;
  body.put('velvet', soft(0.98, 0.2, 0.72, 0.07, sg), [deep, v], [0, 0.25, 0]).put('matte', new T.BoxGeometry(0.64, 0.02, 0.6), '#280c0e', [0, 0.352, 0.02]);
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
  body.put('gloss', new T.SphereGeometry(1, 20, 12), ['#863137', '#d64f58'], [0, 0.365, 0.12], [0.1, 0, 0], [0.17, 0.05, 0.24]); for (let i = 0; i < 6; i++) body.put('gloss', soft(0.075, 0.09, 0.05, 0.02, 2), '#fbf8ee', [(i - 2.5) * 0.098, 0.385, 0.31], [-0.08, 0, 0]);
  const c = tufted(0.68, 0.6, 3, 2, 0.05, undefined, low ? 2 : 4); jaw.put('velvet', soft(0.7, 0.15, 0.62, 0.06, sg), [v, '#ffffff'], [0, 0.03, 0.33]).put('velvet', c.geo, '#ffffff', [0, 0.075, 0.33], [-Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) jaw.put('gloss', soft(0.08, 0.1, 0.05, 0.02, 2), '#fbf8ee', [(i - 2) * 0.105, -0.055, 0.59], [0.08, 0, 0]); jaw.put('brass', tube([[-0.34, -0.03, 0.63], [0, -0.03, 0.645], [0.34, -0.03, 0.63]], 0.012, 12, 6), gold);
  for (const s of [-1, 1]) { body.ball('gloss', '#fdfcf8', [s * 0.2, 0.93, -0.16], [0.13, 0.15, 0.09]); eyes.ball('gloss', '#d8a031', [s * 0.19, 0.92, -0.093], [0.062, 0.072, 0.03]).ball('gloss', '#0f151f', [s * 0.188, 0.92, -0.075], [0.034, 0.044, 0.02]).ball('gloss', '#ffffff', [s * 0.188 + 0.022, 0.95, -0.058], 0.013, 8); lids.put('velvet', new T.SphereGeometry(1, low ? 10 : 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), [v, hi], [s * 0.2, 0.935, -0.16], [0.35, 0, s * 0.33], [0.145, 0.165, 0.112]); }
  return { body, jaw, eyes, lids };
}
/** a rolling carpet lane in somebody's colour */
function lane(color, w) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'), col = new T.Color(color), dark = '#' + col.clone().lerp(new T.Color('#0e1726'), 0.55).getHexString(); g.fillStyle = dark; g.fillRect(0, 0, 128, 128); g.fillStyle = color; g.beginPath(); g.moveTo(8, 12); g.lineTo(64, 62); g.lineTo(120, 12); g.lineTo(120, 48); g.lineTo(64, 98); g.lineTo(8, 48); g.fill(); g.fillStyle = '#deaf51'; g.fillRect(0, 0, 5, 128); g.fillRect(123, 0, 5, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping; t.repeat.set(1, 10); t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, 13), new T.MeshStandardMaterial({ map: t, roughness: 0.4 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.02, -3); m.receiveShadow = true; return m;
}
export class Herd extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world; this.speed = 5; this.herd = new Puppets(w, 5, sofa(this.low)); for (let i = 0; i < 5; i++) this.herd.tint(i, 'velvet', TEAL); this.st = this.herd.items.map((_, i) => ({ i, z: -9, ph: i * 1.7, x: 0, bite: 0, mad: 0, eat: null, y: 0, boo: 0, puff: 0, whirl: 0, calm: 1, on: null })); this.lanes = new Map();
    const f = new Prop(this.low); for (let i = 0; i < 40; i++) for (let j = 0; j < 2; j++) f.put('paper', new T.BoxGeometry(0.2, 0.014, 0.2), (i + j) % 2 ? '#fcf9f3' : '#161d28', [(i - 19.5) * 0.2, 0, j * 0.2]); this.finish = f.group({ cast: false }); this.finish.position.set(0, 0.035, 1.35); w.add(this.finish);
    let off = 0; this.every((dt, t) => {
      off = (off + dt * this.speed * 10 / 13) % 1; for (const [p, m] of this.lanes) if (!ctx.players.includes(p)) { w.remove(m); this.lanes.delete(p); }
      this.st.forEach((s, i) => {
        const o = this.herd.items[i], p = ctx.players[i]; o.on = !!p; if (!p) return; const x = this.home(p, s.z).x; if (!this.lanes.has(p)) { const m = lane(p.color, 1.24); this.lanes.set(p, m); w.add(m); } const m = this.lanes.get(p); m.position.x = this.home(p, 0).x; m.material.map.offset.y = off;
        const run = s.eat === null ? 1 : 0.35, a = t * 10 + s.ph, k = K; o.root.position.set(x, Math.abs(Math.sin(a)) * 0.2 * run + s.y, s.z); s.boo = Math.max(0, s.boo - dt * 1.7); s.puff += (s.boo - s.puff) * Math.min(1, dt * 22); s.whirl *= Math.exp(-dt * 4.2); s.calm = Math.min(1, s.calm + dt * 2); o.root.rotation.set(Math.sin(a + 0.9) * 0.12 * run, 0, Math.sin(a / 2) * 0.05); o.root.scale.set(k, k * (1 + 0.05 * Math.sin(a * 2) * run), k);
        const bite = Math.max(s.bite, s.boo * (0.35 + 0.3 * Math.sin(t * 34)), 0.08 + 0.06 * Math.sin(a)); o.part.jaw.position.set(0, 0.455, -0.28); o.part.jaw.rotation.x = -bite; const l = this.actor(p); o.part.eyes.position.set(l ? Math.max(-0.03, Math.min(0.03, (l.root.position.x - x) * 0.1)) + Math.sin(t * 1.3 + i) * 0.012 : 0, s.eat !== null ? 0.03 : -0.02, 0); o.part.lids.position.y = 0.035 - 0.05 * s.mad;
        if (l && s.eat !== null) { const kick = Math.sin(t * 17) * 0.05; if (s.eat === 'under') { /* the tween has them */ } else if (s.eat === 'flat') { l.root.position.set(x, o.root.position.y + SEAT * k - 0.1, s.z + 0.26 + s.puff * 0.25); l.root.scale.set(1.3 - s.puff * 0.2, 0.92 + s.puff * 0.25 * Math.sin(t * 30), 0.09); l.root.rotation.set(-0.08 * s.calm, 0.75 * Math.sin(t * 2.3 + i) * s.calm + s.whirl, 0.1 * Math.sin(t * 5 + i) * s.calm); } else if (s.eat === 'ride') { const at = V(x, o.root.position.y + SEAT * k - 0.5, s.z + 0.12); if (!s.on || s.on.l !== l) s.on = { l, from: l.root.position.clone(), ry: l.root.rotation.y, u: 0 }; const u = s.on.u = Math.min(1, s.on.u + dt / 0.26), e = ease.io(u); l.put(at.lerp(s.on.from, 1 - e), s.on.ry * (1 - e)); l.root.position.y += Math.sin(u * Math.PI) * 0.4; /* up onto the seat with a hop */ } else { l.root.position.set(x + kick * 0.6, o.root.position.y + SEAT * k + 0.5 + Math.abs(kick), s.z + 0.16); l.root.rotation.set(Math.PI, 0, kick * 1.6); s.bite = 0.42 + 0.16 * Math.sin(t * 13); } }
      }); this.herd.sync();
    });
  }
  idx(p) { return this.st[this.ctx.players.indexOf(p)]; }
  back(s, z, ms, e) { const z0 = s.z; return this.tween(ms, (k) => { s.z = z0 + (z - z0) * k; }, { e }); }
  /** everyone still in is running, the herd at their heels. level 0, 1, 2…: later herds are faster, closer and crosser, and turn red. creep(ms): they gain on you while you think */
  start(level) { const red = level > 2; this.speed = 5 + Math.min(5, level); this.finish.visible = false; this.asking(level ? 450 : 0); this.st.forEach((s, i) => { this.stop(s.job); const p = this.ctx.players[i], flat = p && this.off.has(p); s.eat = flat ? 'flat' : null; s.on = null; s.bite = 0; s.y = 0; s.mad = Math.min(1, level / 3); this.herd.tint(i, 'velvet', red ? RED : TEAL); s.job = this.back(s, flat ? -1.7 : -2.3 + Math.min(0.5, level * 0.12), 450); }); this.each((a) => { a.pressClip = 'jump'; }); this.line(level ? 400 : 0, 'run'); }
  creep(ms) { this.st.forEach((s, i) => { if (this.off.has(this.ctx.players[i])) return; this.stop(s.job); s.job = this.back(s, -1.1, ms, ease.lin); }); this.speed += 2; }
  leap(p) { this.move(p, this.home(p, 0.3), 420, { arc: 0.45, e: ease.out }); }
  /** clear picture, low camera, everything faster */
  chase(...kids) { this.w.cue('lights'); this.blank(...kids); this.speed = 11; this.finish.visible = true; this.view({ size: 278, y: 890, h: 1.45, z: 1.3, ms: 320 }); this.each((a, p) => { if (this.off.has(p)) return; this.move(p, this.home(p, -0.1), 300, {}); a.play('run', { speed: 1.6 }).face('shock'); }); this.st.forEach((s, i) => { if (this.off.has(this.ctx.players[i])) return; this.stop(s.job); s.job = this.back(s, -1.3, 300); s.mad = 1; }); }
  /** run over: the sofa lands on them, bounces, and what is left is as thin as a postcard. They ride along on the seat like that */
  flatten(p, delay = 0) {
    const s = this.idx(p), a = this.actor(p); if (!s || !a) return; this.off.add(p); this.still(p); a.face('shock'); this.stop(s.job); const z0 = s.z, at = a.root.position.z, x = a.root.position.x;
    const thud = (n) => { this.w.bump(n); this.puff(V(x, 0.15, at + 0.4), 0xfff2e0, 0.45); };
    s.job = this.tween(340, (k, raw) => { s.z = z0 + (at - 0.05 - z0) * raw; s.y = Math.sin(raw * Math.PI * 0.86) * 1.75; const b = this.actor(p); if (b && raw > 0.72) { const q = (raw - 0.72) / 0.28; b.root.scale.set(1 + q * 0.5, Math.max(0.05, 1 - q * 0.95), 1 + q * 0.4); } }, { delay, e: ease.lin, end: () => {
      s.eat = 'under'; thud(0.3); const b = this.actor(p); if (b) b.play('sit').face('dizzy'); this.ctx.sfx('splat'); this.ctx.sfx('boing', { delay: 0.12 });
      s.job = this.tween(380, (k, raw) => { s.y = Math.abs(Math.sin(raw * Math.PI * 2)) * 0.5 * (1 - raw * 0.5); }, { e: ease.lin, end: () => {
        this.w.bump(0.16); s.y = 0; s.job = this.tween(820, (k, raw) => { s.z = at - 0.05 - 1.2 * Math.min(1, raw * 2.6); const c = this.actor(p); if (!c) return; const u = Math.max(0, (raw - 0.42) / 0.58), w = Math.sin(u * 15) * (1 - u), m = ease.io(Math.min(1, raw * 3)); c.root.scale.set(1.5 + 0.25 * m - 0.45 * u + w * 0.15, 0.05 + 0.87 * Math.min(1, u * 2), 1.4 + 0.1 * m - 1.41 * Math.min(1, u * 2)); c.root.position.set(x, Math.sin(u * Math.PI) * 0.9, at + 0.25 * m); c.root.rotation.set(0, u * Math.PI * 2, 0); if (u > 0.55) c.root.position.lerp(V(this.home(p, s.z).x, 0.72, s.z + 0.26), (u - 0.55) / 0.45); /* the lanes run apart further back */ }, { e: ease.lin, end: () => { s.eat = 'flat'; s.calm = s.whirl = 0; s.mad = 0.1; this.stars(V(x, 1.7, s.z + 0.4), 0.8); } }); } }); } });
  }
  /** they are flat, but not quiet */
  heckle(p) { const s = this.idx(p); if (s && s.eat === 'flat') { s.boo = 1; if (s.whirl < 7) s.whirl += Math.PI * 2; /* a whole turn more: nobody sees it being added */ } }
  /** the last one standing, carried round by their own tamed sofa */
  glory(p) { const s = this.idx(p), a = this.actor(p); if (!s || !a) return; this.still(p); this.stop(s.job); s.mad = 0; a.face('happy'); s.job = this.back(s, 0.1, 380); this.later(260, () => { const b = this.actor(p); if (!b) return; s.eat = 'ride'; b.play('sit').face('happy'); this.confetti(V(b.root.position.x, 1.8, 0.8), 70, [p.color, '#daa53b', '#ffffff']); }); this.close(p, { d: 5, h: 1.6, y: 1.25, ms: 380 }); }
  cross(p, z = 1.1) { const a = this.actor(p); if (!a) return; this.move(p, this.home(p, z), 360, { e: ease.in, end: () => { const b = this.actor(p); if (b) b.play('cheer').face('happy'); this.confetti(V(this.home(p, z).x, 1, z), 26, [p.color, '#daa53b', '#ffffff']); } }); }
  /** caught. ride: carried off sitting down. Otherwise swallowed head first */
  caught(p, how, delay = 0) {
    const s = this.idx(p), a = this.actor(p); if (!s || !a) return; this.still(p); a.face('shock'); const z0 = s.z;
    this.tween(240, (k) => { s.z = z0 + (-0.75 - z0) * k; s.bite = how === 'ride' ? 0.15 : 0.95 * k; }, { delay, e: ease.in, end: () => { const b = this.actor(p); if (!b) return; s.mad = 0.2; this.w.bump(0.18); this.puff(V(b.root.position.x, 0.7, 0), 0xfff2e0, 0.55); if (how === 'ride') { s.eat = 'ride'; b.play('sit').face('dizzy'); } else { const from = b.root.position.clone(); this.tween(330, (k) => { const c = this.actor(p); if (!c) return; c.root.position.set(from.x + (this.home(p, s.z).x - from.x) * k, from.y + (1.35 - from.y) * k + Math.sin(k * Math.PI) * 0.7, from.z + (s.z + 0.16 - from.z) * k); c.root.rotation.x = Math.PI * k; }, { e: ease.lin, end: () => { const c = this.actor(p); if (c) c.play('run', { speed: 1.7 }); s.eat = 'eat'; s.bite = 0.3; this.w.bump(0.12); } }); } this.back(s, how === 'ride' ? -3 : -0.9, how === 'ride' ? 1600 : 500, ease.io); } });
  }
}
