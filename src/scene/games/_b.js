// Workshop for four of the jungle games (sandwich, butler, geese, yak): merged geometry, colour-and-shape signs, eyes, instanced bits, sparks and floating words.
import { T } from '../world.js';
import * as K from '../props.js';
import { ANSWER_LOOKS } from '../../shared/brand.js';
import { el } from '../../shared/util.js';
export { T, K };
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const CREAM = '#fff6e0', COL = ANSWER_LOOKS.map((a) => a.color);
export const mix = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** frame-rate independent ease towards a value */
export const ease = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

/** springy follow that stays calm at any frame rate: o[k] chases `to`, speed kept in o['v' + k] */
export function spring(o, k, to, stiff, damp, dt) { const v = 'v' + k, n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { o[v] = (o[v] || 0) + ((to - o[k]) * stiff - (o[v] || 0) * damp) * h; o[k] += o[v] * h; } return o[k]; }

/** the jungle's own vertex-coloured material, so our pieces sit in the same light and paintwork. rough < 0.4 = shiny */
export const paint = (rough = 0.6, o = {}) => K.mat(0xffffff, { vc: true, ...(rough < 0.4 ? { glossy: true } : {}), ...o });
/** one geometry out of many: [[geometry, colour, {p:[x,y,z], r:[x,y,z], s:number|[x,y,z]}], …] */
export function merge(parts) {
  const P = [], N = [], C = [], I = [], m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); let base = 0;
  for (const [g, col, o = {}] of parts) {
    const s = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s;
    m.compose(V(...(o.p || [0, 0, 0])), q.setFromEuler(new T.Euler(...(o.r || [0, 0, 0]))), V(...s)); const h = g.clone(); h.applyMatrix4(m);
    const p = h.attributes.position, n = h.attributes.normal; c.set(col);
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); }
    if (h.index) for (let i = 0; i < h.index.count; i++) I.push(h.index.getX(i) + base); else for (let i = 0; i < p.count; i++) I.push(base + i);
    base += p.count; h.dispose();
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
export const ball = (r = 1, a = 20, b = 14) => new T.SphereGeometry(r, a, b);
export const cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n);
export const cyl = (a, b, h, n = 18) => new T.CylinderGeometry(a, b, h, n);
export const box = (x, y, z) => new T.BoxGeometry(x, y, z);
export const caps = (r, l, n = 12) => new T.CapsuleGeometry(r, l, 5, n);
export const ring = (r, t, n = 28, arc, around = 8) => new T.TorusGeometry(r, t, around, n, arc);
export function group(parent, x = 0, y = 0, z = 0) { const g = new T.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }
/** mesh of merged parts */
export function solid(parent, parts, o = {}) { const m = new T.Mesh(merge(parts), o.mat || paint(o.rough)); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; if (parent) parent.add(m); return m; }

// ---- the four answer shapes, one unit across, facing +z ----
const outline = [
  () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.27 : 0.52; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; },
  () => { const s = new T.Shape(); [[0.1, 0.5], [-0.36, -0.08], [-0.06, -0.08], [-0.18, -0.52], [0.38, 0.12], [0.06, 0.12], [0.28, 0.5]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1])); s.closePath(); return s; },
  () => { const p = [], a0 = Math.atan2(0.44, 0.12), a1 = Math.atan2(-0.16, 0.42) + Math.PI * 2; for (let i = 0; i <= 26; i++) { const a = a0 + (a1 - a0) * i / 26; p.push(new T.Vector2(Math.cos(a) * 0.47, Math.sin(a) * 0.47)); } const c = [0.387, 0.198], b0 = Math.atan2(-0.16 - c[1], 0.42 - c[0]) + Math.PI * 2, b1 = Math.atan2(0.44 - c[1], 0.12 - c[0]); for (let i = 1; i < 16; i++) { const a = b0 + (b1 - b0) * i / 16; p.push(new T.Vector2(c[0] + Math.cos(a) * 0.36, c[1] + Math.sin(a) * 0.36)); } return new T.Shape(p); },
  () => { const s = new T.Shape(); s.moveTo(0, -0.46); s.bezierCurveTo(-0.3, -0.2, -0.48, -0.02, -0.48, 0.18); s.bezierCurveTo(-0.48, 0.46, -0.12, 0.5, 0, 0.24); s.bezierCurveTo(0.12, 0.5, 0.48, 0.46, 0.48, 0.18); s.bezierCurveTo(0.48, -0.02, 0.3, -0.2, 0, -0.46); return s; },
];
const shapes = {};
export function shapeGeo(i, depth = 0.16, bevel = 0.04) { const k = i + '/' + depth + '/' + bevel; if (!shapes[k]) { const g = new T.ExtrudeGeometry(outline[i](), { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -depth / 2); g.userData.shared = true; shapes[k] = g; } return shapes[k]; }
/** parts for merge(): the coloured shape with a pale edge, `size` across */
export function signParts(i, size, o = {}) { const p = o.p || [0, 0, 0], r = o.r, e = 0.1; return [[shapeGeo(i, 0.1, e), CREAM, { p: [p[0], p[1], p[2]], r, s: size * 0.9 }], [shapeGeo(i, 0.16, 0.03), COL[i], { p: r ? p : [p[0], p[1], p[2] + size * 0.12], r, s: size * 0.9 }]]; }
/** a colour as a plaque: coloured disc, pale shape. For small sizes this reads better than the shape alone */
export function plaqueParts(i, size, o = {}) { const p = o.p || [0, 0, 0]; return [[cyl(size / 2, size / 2, size * 0.14, 24), COL[i], { p, r: [Math.PI / 2, 0, 0] }], [shapeGeo(i, 0.1, 0), CREAM, { p: [p[0], p[1], p[2] + size * 0.09], s: size * 0.72 }]]; }

/** cartoon eye facing +z. .open(0-1), .look(x, y) both -1…1, .size(pupil) */
export function eye(parent, r, lid, x = 0, y = 0, z = 0) {
  const g = group(parent, x, y, z); solid(g, [[ball(r), '#ffffff']], { rough: 0.25, cast: false });
  const pv = group(g), pu = solid(pv, [[ball(r * 0.56, 16, 12), '#15161f', { p: [0, 0, r * 0.62], s: [1, 1, 0.75] }], [ball(r * 0.17, 8, 6), '#ffffff', { p: [r * 0.2, r * 0.24, r * 1.02] }]], { rough: 0.2, cast: false });
  const half = new T.SphereGeometry(r * 1.08, 20, 8, 0, 6.2832, 0, 1.62), up = solid(g, [[half, lid]], { cast: false }), lo = solid(g, [[half.clone(), lid]], { cast: false });
  const api = { g, tilt: 0, open(k) { up.rotation.x = mix(0.3, -1.05, k); lo.rotation.x = mix(3.45, 4.2, k); return api; }, look(a, b) { pv.rotation.set(-b * 0.6, a * 0.7, 0); return api; }, size(k) { pu.scale.set(k, k, 1); return api; } };
  return api.open(1);
}

const P1 = new T.Vector3(), V1 = new T.Vector3();
/** Many small things in few draw calls. kinds: {name: [geometry, material?] or {drops: [[x, y, z, radius], …], look} = a clump of round drops}. add() gives an item you can move freely; fly() throws it */
export class Bits {
  constructor(world, kinds, cap = 200) {
    this.items = new Set(); this.pools = {}; this.world = world; const d = (this.d = new T.Object3D()); d.rotation.order = 'YXZ';
    for (const k in kinds) { if (kinds[k].drops) { const m = K.droplets(cap * kinds[k].drops.length, kinds[k].look); m.count = 0; m.userData.drops = kinds[k].drops; this.pools[k] = m; world.add(m); continue; } const m = new T.InstancedMesh(kinds[k][0], kinds[k][1] || paint(), cap); m.count = 0; m.frustumCulled = false; m.castShadow = kinds[k][2] !== false; m.receiveShadow = true; this.pools[k] = m; world.add(m); }
    this.cap = cap; world.tick((dt) => this._up(dt));
  }
  add(kind, x, y, z, s = 1) { const it = { kind, x, y, z, rx: 0, ry: 0, rz: 0, s, sx: 1, sy: 1, sz: 1, pop: 0, col: null }; this.items.add(it); return it; }
  drop(it) { this.items.delete(it); }
  /** to a point in ms with a hop; o: {arc, spin, spinX, then(), gone, late: ms} */
  fly(it, x, y, z, ms, o = {}) { it.f = { ax: null, x, y, z, t: -(o.late || 0) / 1000, d: ms / 1000, o }; return it; }
  /** tumble under gravity to `floor`, then vanish */
  toss(it, vx, vy, vz, o = {}) { it.f = null; it.v = [vx, vy, vz]; it.w = [Math.random() * 14 - 7, 0, Math.random() * 14 - 7]; it.floor = o.floor === undefined ? 0 : o.floor; it.then = o.then; it.life = o.life || 1.4; return it; }
  _up(dt) {
    const n = {}, d = this.d; for (const k in this.pools) n[k] = 0;
    for (const it of [...this.items]) {
      if (it.f) { const f = it.f; f.t += dt; if (f.t >= 0) { if (f.ax === null) { f.ax = it.x; f.ay = it.y; f.az = it.z; f.rx = it.rx; f.rz = it.rz; } const k = Math.min(1, f.t / f.d), e = f.o.ease === 'in' ? k * k : k; it.x = mix(f.ax, f.x, e); it.z = mix(f.az, f.z, e); it.y = mix(f.ay, f.y, e) + Math.sin(k * Math.PI) * (f.o.arc || 0); it.rz = f.rz + (f.o.spin || 0) * k * 6.2832; it.rx = f.rx + (f.o.spinX || 0) * k * 6.2832; if (k >= 1) { it.f = null; if (f.o.gone) this.drop(it); if (f.o.then) f.o.then(it); } } }
      else if (it.v) { it.v[1] -= 11 * dt; it.x += it.v[0] * dt; it.y += it.v[1] * dt; it.z += it.v[2] * dt; it.rx += it.w[0] * dt; it.rz += it.w[2] * dt; it.life -= dt; if (it.y < it.floor && it.v[1] < 0) { it.y = it.floor; it.v[1] *= -0.35; it.v[0] *= 0.6; it.v[2] *= 0.6; if (it.then) { it.then(it); it.then = null; } } if (it.life < 0.25) it.s *= Math.max(0, 1 - 9 * dt); if (it.life <= 0) this.drop(it); }
      if (it.pop > 0) it.pop = Math.max(0, it.pop - dt * 4);
      const m = this.pools[it.kind], i = n[it.kind]; if (!m || i >= this.cap || it.hide) continue; n[it.kind]++; const b = 1 + Math.sin(it.pop * Math.PI) * 0.35;
      d.position.set(it.x, it.y, it.z); d.rotation.set(it.rx, it.ry, it.rz); d.scale.set(it.s * it.sx * b, it.s * it.sy * (2 - b), it.s * it.sz * b); d.updateMatrix(); const D = m.userData.drops; if (D) { D.forEach((q, j) => { P1.set(q[0], q[1], q[2]).applyMatrix4(d.matrix); K.placeDrop(m, i * D.length + j, P1, q[3] * it.s); }); continue; } m.setMatrixAt(i, d.matrix); if (it.col) m.setColorAt(i, it.col);
    }
    for (const k in this.pools) { const m = this.pools[k]; m.count = n[k] * (m.userData.drops ? m.userData.drops.length : 1); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
}
/** soft round sparks, drops and puffs */
export function sparks(world, cap = 220) {
  const m = K.droplets(cap, { glossy: true, glow: 0.12 }), list = Array.from({ length: cap }, () => ({ t: 1, l: 1 })), c = new T.Color(); let at = 0; world.add(m); for (let i = 0; i < cap; i++) m.setColorAt(i, c.set('#fff'));
  world.tick((dt) => list.forEach((s, i) => { if (s.t >= s.l) return; s.t += dt; s.v[1] -= s.g * dt; for (let k = 0; k < 3; k++) s.p[k] += s.v[k] * dt; const k = s.t / s.l; K.placeDrop(m, i, P1.set(...s.p), k >= 1 ? 0 : s.r * (s.puff ? 0.5 + k : 1) * Math.min(1, (1 - k) * 3), V1.set(...s.v), s.puff ? 0 : 0.4); }));
  /** o: {n, col: colour or list, v: speed, up, r: size, l: life s, g: gravity, puff, wide} */
  return (x, y, z, o = {}) => { const cs = [].concat(o.col || CREAM); for (let i = 0; i < (o.n || 10); i++) { const j = (at = (at + 1) % cap), a = Math.random() * 6.28, v = (o.v === undefined ? 2 : o.v) * (0.4 + Math.random() * 0.8); list[j] = { p: [x + (Math.random() - 0.5) * (o.wide || 0.1), y, z + (Math.random() - 0.5) * 0.1], v: [Math.cos(a) * v, (o.up === undefined ? 2.5 : o.up) * (0.5 + Math.random() * 0.8), Math.sin(a) * v * 0.7], t: 0, l: (o.l || 0.8) * (0.7 + Math.random() * 0.5), r: (o.r || 0.07) * (0.6 + Math.random() * 0.8), g: o.g === undefined ? 9 : o.g, puff: o.puff }; m.setColorAt(j, c.set(cs[i % cs.length])); } m.instanceColor.needsUpdate = true; };
}

/** The players in this game, lined up under their panels. Handles leavers and people who join halfway. */
export class Crew {
  constructor(ctx, ps, z = 0) {
    this.ctx = ctx; this.w = ctx.world; this.ps = ps; this.z = z; this.n = ps.length; this.fit = 1; this.lean = new Map(ps.map((p) => [p, { x: 0, z: 0, tx: 0, tz: 0, vx: 0, vz: 0, back: 0 }]));
    for (const p of ps) { const a = this.a(p); if (a) { a.quiet = false; a.pressClip = 'press'; } }
    this.w.tick((dt) => { for (const [p, a] of this.w.actors) if (this.ps.indexOf(p) < 0) a.root.visible = false; for (const [p, l] of this.lean) { const a = this.a(p); if (!a) continue; l.back -= dt; if (l.back < 0) l.tx = l.tz = 0; spring(l, 'x', l.tx, 190, 13, dt); spring(l, 'z', l.tz, 190, 13, dt); a.root.rotation.x = cl(l.x, -1, 1); a.root.rotation.z = cl(l.z, -1, 1); } });
  }
  a(p) { return this.w.actor(p); }
  /** plate centre in board pixels, following the plates as people leave */
  px(p) { const live = this.ctx.players, i = live.indexOf(p); return i < 0 ? this.w.slotX(this.ps.indexOf(p), this.n) : this.w.slotX(i, live.length); }
  /** the playing shot: everybody's place is measured with this camera, wherever the real one goes for a close-up */
  play(shot, ms = 0) { this.base = shot; const c = (this.cam = new T.PerspectiveCamera(shot.fov || 30, 1920 / 1080, 0.1, 200)); c.position.set(...shot.pos); c.lookAt(...shot.look); c.updateMatrixWorld(); this.w.shot(shot, ms); return this; }
  /** world point under board pixel x,y at depth z, always with the playing camera */
  spot(x, y, z = 0) { if (!this.cam) return this.w.point(x, y, z); const o = this.cam.position, v = V(x / 960 - 1, 1 - y / 540, 0.5).unproject(this.cam).sub(o); return o.clone().addScaledVector(v, (z - o.z) / v.z); }
  /** close-up on a player (or a point) for ms, then back to the playing shot. o: {d: distance, y: height above the feet, in, side} */
  close(p, ms = 1100, o = {}) { const a = p.isVector3 ? null : this.a(p), g = p.isVector3 ? p : a && a.root.position; if (!g) return; const y = g.y + (o.y === undefined ? 1.05 : o.y), d = o.d || 3.6, id = (this.shotNo = (this.shotNo || 0) + 1); this.w.shot({ pos: [g.x * 0.85 + (o.side || 0), y + 0.25, g.z + d], look: [g.x, y, g.z], fov: 30 }, o.in === undefined ? 260 : o.in); if (ms) this.ctx.wait(ms).then(() => { if (this.shotNo === id) this.wide(); }, () => {}); }
  /** back to the playing shot */
  wide(ms = 420) { this.shotNo = (this.shotNo || 0) + 1; if (this.base) this.w.shot(this.base, ms); }
  /** world x above the plate at depth z */
  x(p, z = this.z) { return this.spot(this.px(p), 900, z).x; }
  each(f) { this.ps.forEach((p, i) => { const a = this.a(p); if (a) f(a, p, i); }); }
  /** tip the whole body for a moment: x forward/back, z sideways, radians */
  tip(p, x, z, s = 0.28) { const l = this.lean.get(p); if (l) { l.tx = x; l.tz = z; l.back = s; } }
  /** world point of someone's head top */
  head(p, dy = 0.5) { const a = this.a(p), v = V(0, 0, 0); if (!a) return v; a.body.joints.head.getWorldPosition(v); v.y += dy * a.root.scale.y; return v; }
  /** put everyone's body back as we found it */
  done() { for (const a of this.w.actors.values()) { a.root.rotation.set(0, a.root.rotation.y, 0); a.quiet = false; a.pressClip = 'press'; a.root.visible = true; } }
}
/** a shouted word on a flat slanted slab that pops up at a world point. Only for the joke itself. o: {col: slab colour, size, ms} */
export function word(ctx, at, text, o = {}) {
  const q = ctx.world.project(at), size = o.size || 64, sh = el('span', { style: { display: 'inline-block', padding: `${Math.round(size * 0.1)}px ${Math.round(size * 0.4)}px`, background: o.col || '#ffd23e', borderRadius: '10px', transform: 'skewX(-9deg)' } }, el('span', { style: { display: 'inline-block', transform: 'skewX(9deg)' } }, text));
  const n = el('div', { style: { position: 'absolute', left: cl(q.x, 200, 1720) - 500 + 'px', top: cl(q.y, 290, 980) - Math.round(size * 0.6) + 'px', width: '1000px', textAlign: 'center', fontSize: size + 'px', fontWeight: 900, lineHeight: 1, color: '#210b3b', whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: 5 } }, sh);
  ctx.stage.append(n); const ms = o.ms || 1000; if (n.animate) n.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.14 }, { opacity: 1, transform: 'scale(1)', offset: 0.85 }, { opacity: 0, transform: 'scale(.9)' }], { duration: ms / ctx.k, fill: 'both' });
  ctx.wait(ms).then(() => n.remove(), () => n.remove()); return n;
}
/** the show must go on: a slip in the scenery is reported once and never reaches the rules */
export function safe(make) {
  const said = new Set(), tell = (n, e) => { if (!said.has(n)) { said.add(n); console.error('scenery', n, e); } }; let o = null; try { o = make(); } catch (e) { tell('build', e); }
  return new Proxy({}, { get: (_, n) => (...a) => { if (o && o[n]) try { return o[n](...a); } catch (e) { tell(String(n), e); } return undefined; } });
}
/** ground patch under a scene, for when a game wants its own floor */
export function blobGeo(w, h, d, seg = 24) { return new T.SphereGeometry(1, seg, 14).scale(w, h, d); }
/** a soft tube that can change shape every frame: necks, tongues, stalks. col(k) → colour. .bend(at(k) → Vector3, r(k) → radius) reshapes it */
export function hose(parent, rows, sides, col, mat) {
  const N = (rows + 1) * sides, g = new T.BufferGeometry(), P = new Float32Array(N * 3), Q = new Float32Array(N * 3), C = [], I = [], c = new T.Color(), pts = [], tan = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), ref = V(0, 0, 0);
  for (let i = 0; i <= rows; i++) { pts.push(V(0, 0, 0)); c.set(col(i / rows)); for (let s = 0; s < sides; s++) C.push(c.r, c.g, c.b); if (i < rows) for (let s = 0; s < sides; s++) { const x = i * sides + s, y = i * sides + ((s + 1) % sides); I.push(x, y, x + sides, y, y + sides, x + sides); } }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); const m = new T.Mesh(g, mat || paint(0.6)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (parent) parent.add(m);
  m.bend = (at, r) => {
    for (let i = 0; i <= rows; i++) pts[i].copy(at(i / rows)); ref.set(0.13, 0.31, 0.94);
    for (let i = 0; i <= rows; i++) {
      tan.copy(pts[Math.min(rows, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); ref.addScaledVector(tan, -ref.dot(tan)); if (ref.lengthSq() < 1e-4) ref.set(0.3, 0.9, 0.2).addScaledVector(tan, -tan.dot(V(0.3, 0.9, 0.2))); ref.normalize(); a.copy(ref); b.crossVectors(tan, a); const q = r(i / rows);
      for (let s = 0; s < sides; s++) { const u = (s / sides) * 6.28319, x = Math.cos(u), y = Math.sin(u), j = (i * sides + s) * 3; for (let k = 0; k < 3; k++) { const e = a.getComponent(k) * x + b.getComponent(k) * y; Q[j + k] = e; P[j + k] = pts[i].getComponent(k) + e * q; } }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  return m;
}
