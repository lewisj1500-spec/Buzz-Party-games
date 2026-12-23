// Hot Pudding: one enormous steaming pudding with a temper. It swells, reddens, shakes and steams harder the closer it is to going splat.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, soft, lathe, tube } from './_prop.js';
import { el } from '../../shared/util.js';
import { topOf } from './finale.js';
/** the menu: sponge light and dark, sauce, cherry, and the same sauce for the inside of the television */
export const MENU = [{ name: 'Treacle', cake: ['#7e451c', '#be9440'], sauce: '#d79e2c', deep: '#9b7322', fruit: '#ba2f48', plate: '#d3454e' }, { name: 'Blackcurrant', cake: ['#243450', '#546d99'], sauce: '#4470bb', deep: '#284a84', fruit: '#6eb04d', plate: '#deaf51' }];
const R = (y) => (y < 0.06 ? 0.44 + y * 0.5 : 0.47 - Math.pow((y - 0.06) / 0.52, 2.2) * 0.2 - (y - 0.06) * 0.12);
/** steamed sponge with real crumb, a glazed collar that runs down the sides, currants, a cherry with a stalk */
function dough(low, m) {
  const c = new Prop(low), seg = low ? 20 : 56, prof = [[0, 0]]; for (let i = 0; i <= (low ? 8 : 16); i++) { const y = i / (low ? 8 : 16) * 0.55; prof.push([R(y), y]); } prof.push([0.12, 0.585], [0, 0.59]); const g = lathe(prof, seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.028 * Math.pow(Math.abs(Math.sin(a * 6)), 0.6) * (y < 0.5 ? 1 : 0.3); p.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); c.put('sponge', g, m.cake);
  // the sauce: a wavy skirt that hangs lower where it drips
  const cols = low ? 28 : 72, rows = low ? 7 : 12, s = new T.CylinderGeometry(1, 1, 1, cols, rows, true), q = s.attributes.position, drip = (a) => { const w = Math.pow(0.5 + 0.5 * Math.cos(a * 7 + 0.6), 5) * (0.6 + 0.4 * Math.sin(a * 2 + 1)) + 0.35 * Math.pow(0.5 + 0.5 * Math.cos(a * 5 - 1), 7); return 0.13 + 0.3 * Math.min(1, w); };
  for (let i = 0; i < q.count; i++) { const v = 0.5 - q.getY(i), a = Math.atan2(q.getZ(i), q.getX(i)), l = drip(a), y = 0.6 - v * l * 1.12, r = v < 0.12 ? 0.3 * Math.sqrt(v / 0.12) : R(Math.max(0, y)) * 1.03 + 0.03 * Math.sin(Math.min(1, v * 1.02) * Math.PI) * (0.5 + v); q.setXYZ(i, Math.cos(a) * r, v < 0.12 ? 0.61 - v * 0.2 : y, Math.sin(a) * r); } s.computeVertexNormals(); c.put('cream', s, [m.deep, m.sauce]).ball('cream', m.sauce, [0, 0.592, 0], [0.24, 0.035, 0.24]);
  for (let i = 0; i < (low ? 8 : 18); i++) { const a = i * 2.4 + 0.3, y = 0.06 + (i % 5) * 0.075; if (Math.sin(a) > 0.75) continue; c.ball('gloss', '#231013', [Math.cos(a) * R(y) * 1.01, y, Math.sin(a) * R(y) * 1.01], [0.034, 0.027, 0.034], 8); }
  c.ball('gloss', m.fruit, [0.02, 0.7, 0], 0.105, low ? 14 : 26).put('matte', tube([[0.02, 0.79, 0], [0.045, 0.88, 0.01], [0.13, 0.95, 0.02]], 0.013, 12, 6), '#3d5a32').ball('gloss', '#597e47', [0.18, 0.935, 0.02], [0.075, 0.012, 0.035], 10, [0, 0, -0.3]); return c;
}
function plate(low, m) { const c = new Prop(low), s = low ? 24 : 56; return c.put('gloss', lathe([[0, -0.05], [0.3, -0.05], [0.42, -0.02], [0.62, 0.03], [0.66, 0.045], [0.63, 0.055], [0.42, 0.005], [0, 0.0]], s), '#fcf9f3').put('brass', new T.TorusGeometry(0.645, 0.016, 8, s), '#deaf51', [0, 0.045, 0], [Math.PI / 2, 0, 0]).put('gloss', new T.TorusGeometry(0.53, 0.014, 6, s), m.plate, [0, 0.024, 0], [Math.PI / 2, 0, 0]).ball('cream', m.sauce, [0, 0.005, 0], [0.5, 0.018, 0.5]).ball('cream', m.sauce, [0.3, 0.012, 0.36], [0.16, 0.018, 0.1]); }
/** custard on the inside of the TV: ragged splats that slide down and leave a trail. m: {sauce, deep} */
export function glass(show, m, count = 8) {
    for (let i = 0; i < count; i++) {
      const s = 240 + Math.random() * 260, n = 9 + Math.floor(Math.random() * 4), pt = []; for (let k = 0; k < n * 2; k++) { const a = k / n * Math.PI, r = k % 2 ? 42 + Math.random() * 5 : 47 + Math.random() * 22; pt.push([100 + Math.cos(a) * r, 80 + Math.sin(a) * r]); }
      const mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`, d = `M${mid(pt[pt.length - 1], pt[0])}` + pt.map((q, k) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid(q, pt[(k + 1) % pt.length])}`).join('') + 'z', drip = [70, 96, 124].map((x) => `<rect x="${x}" y="90" width="${9 + Math.random() * 7}" height="${40 + Math.random() * 65}" rx="7"/>`).join('');
      const side = i % 4, b = el('div', { style: { position: 'absolute', left: [-90, 250, 1330, 1620][side] + Math.random() * 130 + 'px', top: -60 + (i > 3 ? 330 : 0) + Math.random() * 170 + 'px', width: s + 'px', height: s + 'px', opacity: 0 }, html: `<svg viewBox="0 0 200 200" width="100%" height="100%"><g fill="${m.deep}" transform="translate(0 6)"><path d="${d}"/>${drip}</g><g fill="${m.sauce}"><path d="${d}"/>${drip}</g><path d="M78 66q10 -16 30 -14" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round" fill="none"/></svg>` });
      show.layer.append(b); show.tween(2300, (k, r) => { const z = Math.min(1, r * 16); b.style.transform = `translateY(${(r * r * 300).toFixed(0)}px) scale(${z.toFixed(2)})`; b.style.opacity = r > 0.6 ? Math.max(0, (1 - r) / 0.4) : 1; }, { delay: Math.random() * 90, e: ease.lin, end: () => b.remove() });
    }
  }
export class Pudding extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world, low = this.low, g = (this.g = new T.Group()), wob = (this.wob = new T.Group()); this.flavours = MENU.map((m) => { const a = dough(low, m).group(), b = plate(low, m).group(); for (const x of a.children) { x.material = x.material.clone(); x.material.emissive = new T.Color('#ca3521'); x.material.emissiveIntensity = 0; } wob.add(a); g.add(b); return { a, b, m }; });
    const eyes = new Prop(low); this.pupils = new T.Group(); const pp = new Prop(low); this.lids = MENU.map((m) => { const l = new Prop(low); for (const s of [-1, 1]) l.put('sponge', new T.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI * 0.52), m.cake[1], [s * 0.145, 0.315, 0.4], [0.12, 0, s * -0.36], [0.128, 0.142, 0.1]); const o = l.group({ cast: false }); wob.add(o); return o; });
    for (const s of [-1, 1]) { eyes.ball('gloss', '#fdfcf8', [s * 0.145, 0.3, 0.4], [0.115, 0.13, 0.08]); pp.ball('gloss', '#d79f2f', [s * 0.13, 0.29, 0.463], [0.056, 0.066, 0.024], 14).ball('gloss', '#0f151f', [s * 0.128, 0.288, 0.476], [0.032, 0.042, 0.016], 12).ball('gloss', '#ffffff', [s * 0.128 + 0.022, 0.312, 0.489], 0.012, 8); } this.pupils.add(pp.group({ cast: false })); wob.add(eyes.group({ cast: false }), this.pupils);
    const mouth = new Prop(low).ball('matte', '#260d0e', [0, 0, 0], 1, 20).ball('gloss', '#d3454e', [0, -0.45, 0.45], [0.62, 0.42, 0.7], 14); for (const x of [-0.42, 0, 0.42]) mouth.put('gloss', soft(0.34, 0.34, 0.3, 0.08, 2), '#fbf8ee', [x, 0.72, 0.62]); this.mouth = mouth.group({ cast: false }); this.mouth.position.set(0, 0.12, 0.415); wob.add(this.mouth); this.wash(0);
    g.add(wob); g.visible = false; w.add(g); this.heat = 0; this.show = 0; this.who = null; this.air = false; this.next = 0; this.gone = 1; this.jab = 0; this.pools = new Map();
    this.every((dt, t) => {
      if (!g.visible) return; this.show += (this.heat - this.show) * Math.min(1, dt * 4); this.jab = Math.max(0, this.jab - dt * 1.8); const h = this.show, k = (0.82 + h * 0.3) * this.gone, amp = 0.03 + h * 0.09 + this.jab * 0.16, sp = 5 + h * 16, q = 1 + Math.sin(t * sp * 1.3) * amp * 0.6;
      for (const f of this.flavours) for (const x of f.a.children) x.material.emissiveIntensity = h * h * (0.24 + 0.16 * Math.sin(t * sp)); wob.rotation.set(Math.cos(t * sp * 0.83) * amp * 0.7, 0, Math.sin(t * sp) * amp); wob.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); this.lids.forEach((l) => { l.rotation.x = 0.1 - h * 0.12; l.position.y = -0.02 + h * 0.03; }); this.mouth.scale.set(0.115 + h * 0.02, 0.028 + h * 0.055 + this.jab * 0.05 + 0.008 * Math.sin(t * sp), 0.05); this.pupils.position.x = 0.022 * Math.sin(t * 1.7); g.scale.setScalar(Math.max(0.001, k));
      const a = this.who && this.actor(this.who); if (a && !this.air) { const p = a.root.position; g.position.set(p.x, p.y + 0.38 + Math.abs(Math.sin(t * 7)) * 0.03 * (1 + h * 2), p.z + 0.52); g.rotation.set(0, 0, Math.sin(t * 3) * 0.06); }
      if (t > this.next) { this.next = t + 0.24 - Math.min(1, h) * 0.17; this.sparks.burst({ at: V(g.position.x, g.position.y + 0.85 * k, g.position.z - 0.2), n: 1 + Math.round(h * 2), color: h > 0.6 ? ['#eda391', '#fcf9f3'] : '#f1f4fc', v: [0, 1 + h, 0], s: 0.22, g: -0.6, area: 0.2, size: 0.018 + h * 0.016, grow: 1.6, life: 0.8 }); }
    });
  }
  /** which pudding is on the menu */
  wash(i) { this.m = MENU[i]; this.flavours.forEach((f, k) => { f.a.visible = f.b.visible = k === i; this.lids[k].visible = k === i; }); }
  start(first) { this.w.cue('lights'); this.asking(first ? 0 : 600); this.each((a) => { a.pressClip = null; }); this.line(first ? 0 : 400, 'idle'); this.each((a, p) => { if (this.off.has(p)) { this.move(p, this.home(p, -0.35), 400, { ry: 0 }); a.lookAt(null).play('sad').face('sad'); } }); this.soon(first ? 1 : 470, () => this.mood()); }
  /** the picture to itself: watching it fly */
  stage() { this.w.cue('lights'); this.playing(350); this.each((a, p) => this.move(p, this.home(p, this.off.has(p) ? -0.35 : 0), 350, { ry: 0, e: ease.io })); this.mood(); }
  /** the holder juggles it, the rest watch it like a wasp */
  mood() { const h = this.who && this.actor(this.who); this.each((a, p) => { if (this.off.has(p)) return; if (p === this.who) a.play(this.heat > 0.7 ? 'panic' : 'carry').face(this.heat > 0.3 ? 'shock' : 'happy').lookAt(null); else a.play(this.heat > 0.6 ? 'shiver' : 'idle').face(this.heat > 0.6 ? 'shock' : 'idle').lookAt(h || null); }); }
  /** a fresh one drops out of the lights on to somebody */
  serve(p, ms = 900) { const g = this.g, h = this.home(p, 0.52); this.heat = this.show = 0; this.gone = 1; this.who = p; this.air = true; g.visible = true; this.tween(ms, (k) => { g.position.set(h.x, 7 - 6.5 * k, h.z); g.rotation.z = (1 - k) * 3; }, { e: ease.in, end: () => { this.air = false; this.w.bump(0.2); this.jab = 1; this.puff(V(h.x, 0.6, 0.6), 0xfff2e0, 0.6); const a = this.actor(p); if (a) a.react('catch'); this.mood(); } }); }
  toss(to, ms = 800) {
    const g = this.g, a = g.position.clone(), b = this.home(to, 0.52), arc = 1 + Math.abs(b.x - a.x) * 0.14, t = this.actor(this.who), c = this.actor(to); this.air = true; if (t) t.lookAt(null).face('happy').react('throw'); if (c) c.lookAt(null).face('shock').play('panic');
    this.tween(ms, (k, r) => { g.position.set(a.x + (b.x - a.x) * r, a.y + (0.38 - a.y) * r + Math.sin(r * Math.PI) * arc, a.z + (b.z - a.z) * r); g.rotation.z = (b.x > a.x ? -1 : 1) * r * Math.PI * 2; }, { delay: 180, e: ease.lin, end: () => { this.air = false; this.who = to; this.jab = 1; const d = this.actor(to); if (d) d.react('catch'); this.w.bump(0.1); this.mood(); if (t) t.play('cheer'); } });
  }
  /** a nasty wobble, and then nothing. This time */
  sulk(ms) { const h0 = this.heat; this.jab = 1; this.tween(ms, (k, r) => { this.heat = h0 + Math.sin(r * Math.PI) * 0.5; }, { e: ease.lin }); }
  /** out, dripping, and still full of pudding */
  heckle(p) { const a = this.actor(p), m = this.worn && this.worn.get(p); if (!a || !m) return; const at = a.root.position; this.sparks.burst({ at: V(at.x, at.y + 1.2, at.z + 0.2), n: 26, color: [m.sauce, m.sauce, m.cake[1]], s: 2.4, v: [0, 3, 0.6], size: 0.055, life: 0.9 }); a.face('smug'); this.soon(500, () => { const b = this.actor(p); if (b) b.face('sad'); }); }
  /** it swells and glares and nobody breathes, and off it goes */
  threaten(ms) { const h0 = this.heat; this.each((a, p) => { if (!this.off.has(p)) a.play(p === this.who ? 'panic' : 'shiver').face('shock'); }); if (this.who) this.close(this.who, { d: 4.9, h: 1.2, y: 0.95, ms }); this.tween(ms, (k) => { this.heat = h0 + (1.35 - h0) * k; }, { e: ease.in }); }
  splat(out) {
    const g = this.g, p = this.who, a = this.actor(p), m = this.m, at = g.position.clone(); g.visible = false; this.who = null; this.w.bump(0.5); this.sparks.burst({ at: V(at.x, at.y + 0.3, at.z), n: 130, color: [m.sauce, m.sauce, m.cake[0], m.cake[1]], s: 4.2, v: [0, 4, 1.5], size: 0.075, life: 1.3 }); this.puff(V(at.x, 0.8, 0.6), m.sauce, 1.2);
    if (a) { // it wears the rest: a dripping hat, a cherry, a blob on each hand
      const hat = new Prop(this.low), y0 = topOf(a) - 0.07, s = new T.SphereGeometry(1, this.low ? 18 : 40, this.low ? 8 : 16, 0, Math.PI * 2, 0, Math.PI * 0.56), q = s.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), an = Math.atan2(z, x), low = Math.max(0, 0.55 - y); q.setY(i, y - low * (z > 0 ? 0.45 : 0.9) * Math.pow(0.5 + 0.5 * Math.cos(an * 6), 2)); } s.computeVertexNormals(); hat.put('cream', s, [m.deep, m.sauce], [0, y0, 0], [0, 0, 0], [0.31, 0.17, 0.31]).ball('sponge', m.cake[1], [0.08, y0 + 0.16, 0.04], [0.14, 0.07, 0.12]).ball('gloss', m.fruit, [0.02, y0 + 0.27, 0.04], 0.07);
      a.hold(hat.group(), 'head'); for (const k of ['L', 'R']) a.hold(new Prop(this.low).ball('cream', m.sauce, [0, -0.05, 0.02], [0.055, 0.045, 0.05]).ball('cream', m.deep, [0.02, -0.11, 0.02], [0.016, 0.045, 0.016], 8).group(), k); a.lookAt(null).face('dizzy').play('dizzy'); if (out) this.off.add(p); (this.worn = this.worn || new Map()).set(p, m); this.move(p, this.home(p, -0.35), 420, { arc: 0.8 });
      const pool = new Prop(this.low).ball('cream', m.sauce, [0, 0, 0], [0.62, 0.03, 0.42]).ball('cream', m.sauce, [0.5, 0, 0.2], [0.24, 0.025, 0.18]).ball('cream', m.sauce, [-0.5, 0, 0.12], [0.2, 0.025, 0.15]).ball('sponge', m.cake[1], [0.3, 0.05, 0.1], [0.12, 0.08, 0.1]).ball('sponge', m.cake[0], [-0.28, 0.04, 0.22], [0.09, 0.06, 0.08]).group(); pool.position.set(this.home(p).x, 0.03, 0.3); this.w.add(pool); this.pools.set(p, pool); this.tween(260, (k) => pool.scale.set(k, 1, k), { e: ease.out }); }
    this.each((b, q) => { if (q !== p && !this.off.has(q)) b.lookAt(a || null).play('laugh').face('happy'); }); glass(this, m);
  }
  /** clean hands for whoever is still in, or for everybody */
  wipe(all) { for (const [p, o] of [...this.pools]) if (all || !this.off.has(p)) { this.w.remove(o); this.pools.delete(p); } this.each((a, p) => { if (all || !this.off.has(p)) for (const k of ['head', 'R', 'L']) a.hold(null, k); }); }
  /** spotless */
  crown(p) { const a = this.actor(p); if (!a) return; this.who = null; this.g.visible = false; a.lookAt(null).face('happy').play('dance'); this.move(p, this.home(p, 0.5), 300, { ry: 0 }); this.close(p, { d: 5.2, h: 1.6, ms: 380 }); this.confetti(V(this.home(p).x, 1.7, 0.8), 70, [p.color, '#daa53b', '#ffffff']); }
  end() { this.wipe(true); super.end(); }
}
