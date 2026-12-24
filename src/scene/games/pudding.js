// Hot Pudding: one enormous steaming pudding with a temper. It swells, reddens, shakes and steams harder the closer it is to going splat.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, soft, lathe, tube } from './_prop.js';
import { el } from '../../shared/util.js';
import { topOf } from './finale.js';
/** the menu: sponge light and dark, sauce, cherry, and the same sauce for the inside of the television */
export const MENU = [{ name: 'Treacle', cake: ['#7e451c', '#be9440'], sauce: '#d79e2c', deep: '#9b7322', fruit: '#ba2f48', plate: '#d3454e' }, { name: 'Blackcurrant', cake: ['#243450', '#546d99'], sauce: '#4470bb', deep: '#284a84', fruit: '#6eb04d', plate: '#deaf51' }];
const R = (y) => (y < 0.06 ? 0.44 + y * 0.5 : 0.47 - Math.pow((y - 0.06) / 0.52, 2.2) * 0.2 - (y - 0.06) * 0.12);
/** steamed sponge with real crumb, a glazed collar that runs down the sides, currants, a cherry with a stalk */
export function dough(low, m) {
  const c = new Prop(low), seg = low ? 20 : 56, prof = [[0, 0]]; for (let i = 0; i <= (low ? 8 : 16); i++) { const y = i / (low ? 8 : 16) * 0.55; prof.push([R(y), y]); } prof.push([0.12, 0.585], [0, 0.59]); const g = lathe(prof, seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.028 * Math.pow(Math.abs(Math.sin(a * 6)), 0.6) * (y < 0.5 ? 1 : 0.3); p.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); c.put('sponge', g, m.cake);
  // the sauce: a wavy skirt that hangs lower where it drips
  const cols = low ? 28 : 72, rows = low ? 7 : 12, s = new T.CylinderGeometry(1, 1, 1, cols, rows, true), q = s.attributes.position, drip = (a) => { const w = Math.pow(0.5 + 0.5 * Math.cos(a * 7 + 0.6), 5) * (0.6 + 0.4 * Math.sin(a * 2 + 1)) + 0.35 * Math.pow(0.5 + 0.5 * Math.cos(a * 5 - 1), 7); return 0.13 + 0.3 * Math.min(1, w); };
  for (let i = 0; i < q.count; i++) { const v = 0.5 - q.getY(i), a = Math.atan2(q.getZ(i), q.getX(i)), l = drip(a), y = 0.6 - v * l * 1.12, r = v < 0.12 ? 0.3 * Math.sqrt(v / 0.12) : R(Math.max(0, y)) * 1.03 + 0.03 * Math.sin(Math.min(1, v * 1.02) * Math.PI) * (0.5 + v); q.setXYZ(i, Math.cos(a) * r, v < 0.12 ? 0.61 - v * 0.2 : y, Math.sin(a) * r); } s.computeVertexNormals(); c.put('cream', s, [m.deep, m.sauce]).ball('cream', m.sauce, [0, 0.592, 0], [0.24, 0.035, 0.24]);
  for (let i = 0; i < (low ? 8 : 18); i++) { const a = i * 2.4 + 0.3, y = 0.06 + (i % 5) * 0.075; if (Math.sin(a) > 0.75) continue; c.ball('gloss', '#231013', [Math.cos(a) * R(y) * 1.01, y, Math.sin(a) * R(y) * 1.01], [0.034, 0.027, 0.034], 8); }
  c.ball('gloss', m.fruit, [0.02, 0.7, 0], 0.105, low ? 14 : 26).put('matte', tube([[0.02, 0.79, 0], [0.045, 0.88, 0.01], [0.13, 0.95, 0.02]], 0.013, 12, 6), '#3d5a32').ball('gloss', '#597e47', [0.18, 0.935, 0.02], [0.075, 0.012, 0.035], 10, [0, 0, -0.3]); return c;
}
export function plate(low, m) { const c = new Prop(low), s = low ? 24 : 56; return c.put('gloss', lathe([[0, -0.05], [0.3, -0.05], [0.42, -0.02], [0.62, 0.03], [0.66, 0.045], [0.63, 0.055], [0.42, 0.005], [0, 0.0]], s), '#fcf9f3').put('brass', new T.TorusGeometry(0.645, 0.016, 8, s), '#deaf51', [0, 0.045, 0], [Math.PI / 2, 0, 0]).put('gloss', new T.TorusGeometry(0.53, 0.014, 6, s), m.plate, [0, 0.024, 0], [Math.PI / 2, 0, 0]).ball('cream', m.sauce, [0, 0.005, 0], [0.5, 0.018, 0.5]).ball('cream', m.sauce, [0.3, 0.012, 0.36], [0.16, 0.018, 0.1]); }
/** the foot of the brass cake stand it is served on: it goes wherever the pudding goes */
const TOP = 0.3; export const footed = (low) => new Prop(low).put('brass', lathe([[0, 0], [0.19, 0], [0.2, 0.025], [0.12, 0.05], [0.05, 0.09], [0.04, 0.19], [0.08, 0.245], [0.26, 0.27], [0.275, 0.285], [0.26, TOP], [0, TOP]], low ? 16 : 40), '#c9964e');
/** steam: soft, faint, one draw call. U.h = how hot */
export function steam(low) {
  const n = low ? 8 : 16, g = new T.BufferGeometry(), U = { t: { value: 0 }, h: { value: 0 }, px: { value: 400 } }; g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new T.Float32BufferAttribute(Array.from({ length: n }, (_, i) => i / n), 1));
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float a; uniform float t, h, px; varying float k; void main(){ float f = fract(t * (0.26 + h * 0.22) + a), s = a * 43.0; vec3 p = vec3(sin(s) * 0.13 + sin(t * 0.8 + s) * 0.1 * f, f * (0.5 + 0.35 * h), cos(s * 1.7) * 0.1); k = smoothstep(0.0, 0.25, f) * (1.0 - f) * (0.45 + 0.55 * h); vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = px * projectionMatrix[1][1] * (0.15 + 0.3 * f) / -v.z; }', fragmentShader: 'uniform float h; varying float k; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = max(0.0, 1.0 - dot(q, q)); gl_FragColor = vec4(mix(vec3(0.72, 0.8, 1.0), vec3(1.0, 0.6, 0.45), h * 0.6) * r * r * k * 0.2, 1.0); }' }));
  m.frustumCulled = false; m.onBeforeRender = (r) => { U.px.value = r.domElement.height / 2; }; m.U = U; return m;
}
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
    const foot = footed(low).group(); foot.position.y = -TOP - 0.045; g.add(wob, foot); g.visible = false; w.add(g); this.heat = 0; this.show = 0; this.who = null; this.aloft = false; this.gone = 1; this.put = null; this.mist = steam(low); w.add(this.mist); this.jab = 0; this.pools = new Map();
    this.every((dt, t) => {
      for (const [p, o] of this.pools) { const a = this.actor(p); if (a) { o.position.x = a.root.position.x; o.position.z = a.root.position.z + 0.12; } } this.mist.visible = g.visible; if (!g.visible) return; this.show += (this.heat - this.show) * Math.min(1, dt * 4); this.jab = Math.max(0, this.jab - dt * 1.8); const h = this.show, k = (0.82 + h * 0.3) * this.gone, amp = 0.03 + h * 0.09 + this.jab * 0.16, sp = 5 + h * 16, q = 1 + Math.sin(t * sp * 1.3) * amp * 0.6;
      for (const f of this.flavours) for (const x of f.a.children) x.material.emissiveIntensity = h * h * (0.24 + 0.16 * Math.sin(t * sp)); wob.rotation.set(Math.cos(t * sp * 0.83) * amp * 0.7, 0, Math.sin(t * sp) * amp); wob.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); this.lids.forEach((l) => { l.rotation.x = 0.1 - h * 0.12; l.position.y = -0.02 + h * 0.03; }); this.mouth.scale.set(0.115 + h * 0.02, 0.028 + h * 0.055 + this.jab * 0.05 + 0.008 * Math.sin(t * sp), 0.05); this.pupils.position.x = 0.022 * Math.sin(t * 1.7); g.scale.setScalar(Math.max(0.001, k));
      const a = this.who && this.actor(this.who); if (a && !this.aloft) { g.position.copy(this.seat(this.who)); g.position.y += Math.abs(Math.sin(t * 7)) * 0.05 * Math.max(0, h - 0.4) + this.jab * 0.04; g.rotation.set(0, 0, Math.sin(t * 14) * 0.03 * h); }
      this.mist.position.set(g.position.x, g.position.y + 0.6 * k, g.position.z - 0.08); this.mist.U.t.value = t; this.mist.U.h.value = Math.min(1, h);
    });
  }
  /** where the pudding stands when somebody has it */
  seat(p) { const v = this.put && p === this.who ? this.put.clone() : this.home(p, 0.5); v.y = (TOP + 0.045) * this.g.scale.y; return v; }
  settle(z) { this.put = null; return super.settle(z); }
  /** which pudding is on the menu */
  wash(i) { this.m = MENU[i]; this.flavours.forEach((f, k) => { f.a.visible = f.b.visible = k === i; this.lids[k].visible = k === i; }); }
  start(first) { const back = (p) => (this.off.has(p) ? -0.35 : 0); this.w.cue('lights'); if (this.posed) { this.asking(0); this.settle(back); first = true; } else this.asking(first ? 0 : 600); this.each((a) => { a.pressClip = null; }); this.line(first ? 0 : 400, 'idle'); this.each((a, p) => { if (this.off.has(p)) { this.move(p, this.home(p, -0.35), 400, { ry: 0 }); a.lookAt(null).play('sad').face('sad'); } }); this.soon(first ? 1 : 470, () => this.mood()); }
  /** the picture to itself: watching it fly */
  stage() { const back = (p) => (this.off.has(p) ? -0.35 : 0); this.w.cue('lights'); if (this.posed) { this.playing(0); this.settle(back); } else { this.playing(350); this.each((a, p) => this.move(p, this.home(p, back(p)), 350, { ry: 0, e: ease.io })); } this.mood(); }
  /** the holder juggles it, the rest watch it like a wasp */
  mood() { const h = this.who && this.actor(this.who); this.each((a, p) => { if (this.off.has(p)) return; if (p === this.who) a.play(this.heat > 0.6 ? 'panic' : 'idle').face(this.heat > 0.3 ? 'shock' : 'sad').lookAt(null); else a.play('idle').face(this.heat > 0.6 ? 'shock' : 'idle').lookAt(h || null); }); }
  /** a fresh one drops out of the lights on to somebody */
  serve(p, ms = 900) { const g = this.g, h = this.seat(p); this.heat = this.show = 0; this.gone = 1; this.who = p; this.aloft = true; g.visible = true; this.tween(ms, (k) => { g.position.set(h.x, 7 - (7 - h.y) * k, h.z); g.rotation.z = (1 - k) * 3; }, { e: ease.in, end: () => { this.aloft = false; this.w.bump(0.2); this.jab = 1; const a = this.actor(p); if (a) a.react('catch'); this.mood(); } }); }
  toss(to, ms = 800) {
    const g = this.g, a = g.position.clone(), b = this.seat(to), arc = 1 + Math.abs(b.x - a.x) * 0.14, t = this.actor(this.who), c = this.actor(to); this.aloft = true; if (t) t.lookAt(null).face('happy').react('throw'); if (c) c.lookAt(null).face('shock').play('panic');
    this.tween(ms, (k, r) => { g.position.set(a.x + (b.x - a.x) * r, a.y + (b.y - a.y) * r + Math.sin(r * Math.PI) * arc, a.z + (b.z - a.z) * r); g.rotation.z = (b.x > a.x ? -1 : 1) * r * Math.PI * 2; }, { delay: 180, e: ease.lin, end: () => { this.aloft = false; this.who = to; this.jab = 1; const d = this.actor(to); if (d) d.react('catch'); this.w.bump(0.1); this.mood(); if (t) t.play('cheer'); } });
  }
  /** a nasty wobble, and then nothing. This time */
  sulk(ms) { const h0 = this.heat; this.jab = 1; this.tween(ms, (k, r) => { this.heat = h0 + Math.sin(r * Math.PI) * 0.5; }, { e: ease.lin }); }
  /** out, dripping, and still full of pudding */
  heckle(p) { const a = this.actor(p), m = this.worn && this.worn.get(p); if (!a || !m) return; const at = a.root.position; this.sparks.burst({ at: V(at.x, at.y + 1.2, at.z + 0.2), n: 14, color: [m.sauce, m.sauce, m.cake[1]], s: 1.5, v: [0, 2.4, 0.3], size: 0.024, life: 0.7 }); a.face('smug'); this.soon(500, () => { const b = this.actor(p); if (b) b.face('sad'); }); }
  /** it swells and glares, and everybody but one has taken a step back */
  threaten(ms) { const h0 = this.heat, p = this.who, far = p ? this.around(p, { x: -0.44, gap: 0.8, wide: 0.3, ms: 1600 }) : []; if (p) { this.put = V(0.38, 0, 0.35); this.actor(p).play('shiver').face('shock').lookAt(V(0.38, 0.9, 0.5)); for (const q of far) this.actor(q).play('idle').face(this.off.has(q) ? 'smug' : 'shock').lookAt(this.actor(p)); } this.tween(ms, (k) => { this.heat = h0 + (1.35 - h0) * k; }, { e: ease.in }); }
  splat(out) {
    const g = this.g, p = this.who, a = this.actor(p), m = this.m, at = g.position.clone(); g.visible = false; this.who = null; this.w.bump(0.5); this.sparks.burst({ at: V(at.x, at.y + 0.3, at.z), n: 170, color: [m.sauce, m.sauce, m.cake[0], m.cake[1]], s: 3.4, v: [0, 3.4, 0.4], size: 0.034, life: 1 });
    if (a) { // it wears the rest: a dripping hat, a cherry, a blob on each hand
      const hat = new Prop(this.low), y0 = topOf(a) - 0.045, s = new T.SphereGeometry(1, this.low ? 18 : 40, this.low ? 8 : 16, 0, Math.PI * 2, 0, Math.PI * 0.56), q = s.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), an = Math.atan2(z, x), low = Math.max(0, 0.55 - y); q.setY(i, y - low * (z > 0 ? 0.25 : 0.9) * Math.pow(0.5 + 0.5 * Math.cos(an * 6), 2)); } s.computeVertexNormals(); hat.put('cream', s, [m.deep, m.sauce], [0, y0, 0], [0, 0, 0], [0.31, 0.17, 0.31]).ball('cream', m.deep, [0, y0 - 0.015, 0], [0.285, 0.035, 0.285]).ball('sponge', m.cake[1], [0.08, y0 + 0.16, 0.04], [0.14, 0.07, 0.12]).ball('gloss', m.fruit, [0.02, y0 + 0.27, 0.04], 0.07);
      a.hold(hat.group(), 'head'); for (const k of ['L', 'R']) a.hold(new Prop(this.low).ball('cream', m.sauce, [0, -0.05, 0.02], [0.055, 0.045, 0.05]).ball('cream', m.deep, [0.02, -0.11, 0.02], [0.016, 0.045, 0.016], 8).group(), k); a.lookAt(null).face('dizzy').play('dizzy'); if (out) this.off.add(p); (this.worn = this.worn || new Map()).set(p, m);
      const pool = new Prop(this.low).ball('cream', m.sauce, [0, 0, 0], [0.62, 0.03, 0.42]).ball('cream', m.sauce, [0.5, 0, 0.2], [0.24, 0.025, 0.18]).ball('cream', m.sauce, [-0.5, 0, 0.12], [0.2, 0.025, 0.15]).ball('sponge', m.cake[1], [0.3, 0.05, 0.1], [0.12, 0.08, 0.1]).ball('sponge', m.cake[0], [-0.28, 0.04, 0.22], [0.09, 0.06, 0.08]).group(); pool.position.set(a.root.position.x, 0.03, 0.4); this.w.add(pool); this.pools.set(p, pool); this.tween(260, (k) => pool.scale.set(k, 1, k), { e: ease.out }); }
    this.each((b, q) => { if (q !== p) b.lookAt(a || null).play(q === this.ctx.players[0] ? 'clap' : 'laugh').face('happy'); });
  }
  /** clean hands for whoever is still in, or for everybody */
  wipe(all) { for (const [p, o] of [...this.pools]) if (all || !this.off.has(p)) { this.w.remove(o); this.pools.delete(p); } this.each((a, p) => { if (all || !this.off.has(p)) for (const k of ['head', 'R', 'L']) a.hold(null, k); }); }
  /** spotless */
  crown(p) { const a = this.actor(p); if (!a) return; this.who = null; this.g.visible = false; const rest = this.around(p, { ms: 2600 }); a.face('happy').play('cheer'); for (const q of rest) this.actor(q).play('clap').face('happy'); this.confetti(V(0, 1.9, 0.6), 60, [p.color, '#daa53b', '#edd3a0']); }
  end() { this.wipe(true); super.end(); }
}
