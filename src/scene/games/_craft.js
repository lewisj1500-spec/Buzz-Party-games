// Workshop for bridge, soup, windows and summit: merged clay models, answer signs, sparks, tweens on show time and labels pinned to the 3D.
import { T } from '../world.js';
import * as K from '../props.js';
import { shapeSvg } from '../../shared/print.js';
import { ANSWERS, ANSWER_LOOKS } from '../../shared/brand.js';
import { el } from '../../shared/util.js';
import { pushOff } from '../actor.js';

export { T, K };
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const ease = { io: (k) => k * k * (3 - 2 * k), in: (k) => k * k, out: (k) => 1 - (1 - k) * (1 - k), back: (k) => { const c = 1.9, q = k - 1; return 1 + (c + 1) * q * q * q + c * q * q; }, lin: (k) => k, bounce: (k) => { const n = 7.56, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984; } };
/** repeatable random numbers, so scenery looks the same every time */
export const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s & 0xffffff) / 0x1000000; };

const M4 = new T.Matrix4(), QQ = new T.Quaternion(), EU = new T.Euler(), P0 = new T.Vector3(), S0 = new T.Vector3(), C0 = new T.Color(), N3 = new T.Matrix3();
/** Many coloured shapes, one mesh. add(geometry, colour, position, rotation, scale); colour may be [bottom, top] for a gradient */
export class Clay {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.v = 0; this.base = new T.Matrix4(); }
  add(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) {
    M4.compose(P0.set(pos[0], pos[1], pos[2]), QQ.setFromEuler(EU.set(rot[0], rot[1], rot[2])), typeof scale === 'number' ? S0.setScalar(scale) : S0.set(scale[0], scale[1], scale[2])).premultiply(this.base); N3.getNormalMatrix(M4);
    const p = geo.attributes.position, n = geo.attributes.normal, two = Array.isArray(color), a = new T.Color(two ? color[0] : color), b = two ? new T.Color(color[1]) : a; let lo = 0, hi = 1;
    if (two) { geo.computeBoundingBox(); lo = geo.boundingBox.min.y; hi = geo.boundingBox.max.y; }
    for (let k = 0; k < p.count; k++) {
      if (two) C0.copy(a).lerp(b, (p.getY(k) - lo) / (hi - lo || 1)); else C0.copy(a); this.c.push(C0.r, C0.g, C0.b);
      P0.fromBufferAttribute(p, k).applyMatrix4(M4); this.p.push(P0.x, P0.y, P0.z); P0.fromBufferAttribute(n, k).applyMatrix3(N3).normalize(); this.n.push(P0.x, P0.y, P0.z);
    }
    if (geo.index) for (let k = 0; k < geo.index.count; k++) this.i.push(geo.index.getX(k) + this.v); else for (let k = 0; k < p.count; k++) this.i.push(k + this.v);
    this.v += p.count; return this;
  }
  ball(color, pos, r = 1, rot, seg = 14) { return this.add(new T.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.7))), color, pos, rot, r); }
  cyl(color, pos, r0, r1, h, rot, seg = 12) { return this.add(new T.CylinderGeometry(r1, r0, h, seg), color, pos, rot); }
  /** rounded rod between or through points */
  rod(color, pts, r = 0.05, seg = 0, sides = 7) { const c = new T.CatmullRomCurve3(pts.map((q) => V(q[0], q[1], q[2]))); return this.add(new T.TubeGeometry(c, seg || Math.max(2, (pts.length - 1) * 5), r, sides), color); }
  /** a flat pointed leaf, length l along +Y from the origin, bent forward */
  leaf(color, pos, rot, l = 1, w = 0.35, bend = 0.3) { return this.add(leafGeo(w / l, bend), color, pos, rot, l); }
  geometry() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
  mesh(o = {}) { const m = new T.Mesh(this.geometry(), mat(o)); m.castShadow = o.cast !== false; m.receiveShadow = !!o.receive; return m; }
}
/** the jungle's own painted look (props.js). key: a private copy for parts whose glow changes */
export function mat(o = {}) { const r = o.rough === undefined ? 0.6 : o.rough, m = K.mat(0xffffff, { vc: true, glossy: r < 0.45, matte: r > 0.75, double: !!o.double, flat: !!o.flat, glow: o.shine || 0, wind: o.wind || 0, key: o.key }); if (o.glow) { m.emissive.set(o.glow); m.emissiveIntensity = o.glowK === undefined ? 1 : o.glowK; } return m; }
function leafGeo(w, bend) {
  const p = [], i = [], n = 6; for (let k = 0; k <= n; k++) { const u = k / n, h = w * Math.sin(Math.PI * Math.pow(u, 0.75)) * 0.5, z = bend * u * u; p.push(-h, u, z + h * 0.35, 0, u, z, h, u, z + h * 0.35); }
  for (let k = 0; k < n; k++) for (const s of [0, 1]) { const a = k * 3 + s, b = a + 1, c = a + 3, d = a + 4; i.push(a, b, c, b, d, c, c, b, a, c, d, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(i); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, k) => (k % 3 === 2 ? 1 : 0)), 3)); return g;
}
/** push the surface about so nothing looks machine-made */
export function lumpy(geo, amt = 0.08, f = 2.3, seed = 1) {
  const p = geo.attributes.position, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * f + seed, y = p.getY(i) * f, z = p.getZ(i) * f, d = amt * (Math.sin(x * 1.7 + y) + Math.sin(y * 2.1 + z * 1.3) + Math.sin(z * 1.9 - x)) / 2; p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d); }
  geo.computeVertexNormals(); return geo;
}

const TEX = {};
const pathOf = (name) => new Path2D(shapeSvg(name).match(/ d="([^"]+)"/)[1]);
/** round sign with an answer's shape in its colour, as a texture */
export function signTexture(i) {
  if (TEX[i]) return TEX[i]; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), L = ANSWER_LOOKS[i];
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = L.color; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill();
  g.translate(128 - 72, 128 - 72); g.scale(1.44, 1.44); const p = pathOf(ANSWERS[i]); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = L.ink; g.fillStyle = L.ink; g.fill(p);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (TEX[i] = t);
}
/** thick round sign facing the audience */
export function sign(i, r = 0.5) { const g = new T.Group(), rim = new T.Mesh(new T.CylinderGeometry(r * 1.02, r * 1.02, 0.1, 28), new T.MeshStandardMaterial({ color: 0x7a4a22, roughness: 0.7 })); rim.rotation.x = Math.PI / 2; rim.position.z = -0.06; const f = new T.Mesh(new T.CircleGeometry(r, 32), new T.MeshBasicMaterial({ map: signTexture(i), toneMapped: false, transparent: true })); g.add(rim, f); return g; }
export const colorOf = (i) => ANSWER_LOOKS[i].color;
/** the same colour, darker, for painted things in bright sun */
export const deep = (c, k = 0.7) => new T.Color(c).multiplyScalar(k);

/** a round's animator: tweens, sparks, dust (show.air, see Dust) and pinned labels, all on show time so slow machines skip frames instead of falling behind */
export class Show {
  constructor(ctx, mini) {
    this.ctx = ctx; this.w = ctx.world; this.m = mini; this.jobs = new Set(); this.pins = new Set(); this.fns = []; this.last = ctx.t(); this.moves = new Map();
    this.layer = el('div.tagged', { style: { position: 'absolute', left: '0', top: '0', width: '1920px', height: '1080px', pointerEvents: 'none' } }); mini.ui.node.append(this.layer);
    this.sparks = new Sparks(this.w); this.air = new Dust(this.w); this.w.tick(() => this.frame());
  }
  frame() {
    const t = this.ctx.t(), dt = Math.min(0.25, (t - this.last) / 1000); this.last = t;
    for (const j of [...this.jobs]) { const k = (t - j.t0) / j.ms; if (k < 0) continue; if (k >= 1) this.jobs.delete(j); j.fn(j.e(Math.min(1, k)), Math.min(1, k)); if (k >= 1 && j.end) j.end(); }
    for (const f of this.fns) f(dt, t / 1000); this.sparks.step(dt); this.air.step(dt);
    for (const p of this.pins) { const q = this.w.project(p.where()); p.n.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-50%)${p.k === undefined ? '' : ` scale(${p.k})`}`; }
  }
  /** something falls into the water at x, y, z: a breath of spray, fine drops, rings. k: how heavy, 0.3 … 1.5. A: the arena; where its water makes rings by itself (own: it already does for this one) none are added */
  splash(x, y, z, k = 1, A = null, own = false) {
    this.air.puff({ at: { x, y, z }, n: Math.round(2 + 3 * k), v: [0, 3.4 * k, 0], s: 0.8 * k, size: 0.5 + 0.3 * k, area: 0.25 * k, life: 0.5, color: ['#b9cdca', '#93aeac'] });
    this.sparks.burst({ at: V(x, y + 0.05, z), n: Math.round((this.w.low ? 7 : 14) * k), v: [0, 2.4 + 1.6 * k, 0.2], s: 0.8 + 0.5 * k, color: ['#8fb3b1', '#cfe0dc', '#6f9896'], size: 0.022 + 0.014 * k, life: 0.6 });
    if (A && A.splash && !this.w.low) { if (!own) A.splash(x, z, k); } else K.ripple(this.w, [x, y, z], { size: 0.5 + 0.45 * k, c: 0x7f9c98, life: 1 });
  }
  every(fn) { this.fns.push(fn); return this; }
  /** the same, but at the last moment, when this picture is drawn: every joint and the camera are where they will be seen. For things on the page that must sit on something in the picture */
  late(fn) { const g = new T.Points(new T.BufferGeometry(), airMat()); let last = -1; g.frustumCulled = false; g.onBeforeRender = () => { const t = this.ctx.t() / 1000, dt = last < 0 ? 0 : Math.min(0.25, t - last); last = t; try { fn(dt, t); } catch (e) { console.error(e); this.w.remove(g); } }; this.w.add(g); return this; }
  /** fn(eased 0-1, raw 0-1) over ms of show time */
  tween(ms, fn, { delay = 0, e = ease.io, end } = {}) { const j = { t0: this.ctx.t() + delay, ms, fn, e, end }; this.jobs.add(j); return j; }
  later(delay, fn) { return this.tween(1, () => {}, { delay, end: fn }); }
  stop(j) { this.jobs.delete(j); }
  /** What a game puts back when it is over (sizes, colours, the place itself). The winner stands there until the leaves have closed, so fn only runs when the picture is taken down behind them */
  leave(fn) { const o = new T.Group(); let done = false; o.addEventListener('removed', () => { if (!done) { done = true; fn(); } }); this.w.add(o); }
  actor(p) { return this.w.actor(p); }
  /** walk, hop or tumble somewhere. o: {arc, ry, delay, e, spin, end}. A newer move of the same player replaces the old one */
  move(p, to, ms, o = {}) {
    const a = this.actor(p); if (!a) return; const old = this.moves.get(p); if (old) this.jobs.delete(old); let from = null, r0 = 0;
    const j = this.tween(ms, (k, raw) => { const b = this.actor(p); if (!b) return; if (!from) { from = b.root.position.clone(); r0 = b.root.rotation.y; } const u = o.arc > 0.3 && !o.spin ? pushOff(raw, ms / 1000) : raw; b.root.position.lerpVectors(from, to, o.e ? k : u); if (o.arc) b.root.position.y += Math.sin(u * Math.PI) * o.arc; if (o.ry !== undefined) b.root.rotation.y = r0 + (o.ry - r0) * Math.min(1, raw * (o.turn || 4)); if (o.spin) b.root.rotation.x = o.spin * raw * Math.PI * 2; }, { delay: o.delay, e: o.e || ease.lin, end: o.end });
    this.moves.set(p, j); return j;
  }
  still(p) { const j = this.moves.get(p); if (j) { this.jobs.delete(j); this.moves.delete(p); } }
  /** a DOM label that follows a 3D point. at: Vector3 or function */
  pin(node, at) { const p = { n: node, where: typeof at === "function" ? at : () => at }; node.style.position = 'absolute'; node.style.left = '0'; node.style.top = '0'; { const q = this.w.project(p.where()); node.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-50%)`; } this.layer.append(node); this.pins.add(p); p.off = () => { this.pins.delete(p); node.remove(); }; return p; }
  /** big number or word in the house lettering */
  word(text, at, { size = 64, color = '#fffaf0', bg } = {}) { return this.pin(el('div', { style: { font: `800 ${size}px/1 Archivo,sans-serif`, letterSpacing: '-.02em', color, whiteSpace: 'nowrap', textShadow: bg ? 'none' : '0 0 3px #1a0f05,0 2px 4px #1a0f05,0 3px 14px rgba(20,10,2,.8)', background: bg || 'none', padding: bg ? '8px 22px' : '0', borderRadius: '40px' } }, text), at); }
}
/** one pool for splashes, steam, leaves and stars: `d` draws the round drops, `m` the leaf-shaped ones */
class Sparks {
  constructor(world) { const n = (this.n = world.low ? 90 : 180); this.m = new T.InstancedMesh(new T.SphereGeometry(1, 8, 5), K.mat(0xffffff, { rim: 0.5, glow: 0.25 }), n); this.m.frustumCulled = false; this.d = K.droplets(n, { glossy: true, glow: 0.25 }); this.list = []; this.k = 0; const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { this.m.setMatrixAt(i, z); this.m.setColorAt(i, C0.set(0xffffff)); this.d.setColorAt(i, C0); this.list.push(null); } world.add(this.m); world.add(this.d); }
  /** o: {at, n, v: [x,y,z] mean, s: spread, color: one or list, size, life, g: gravity, flat: leaf-shaped, grow} */
  burst(o) { const cs = [].concat(o.color || '#ffffff'); for (let q = 0; q < (o.n || 10); q++) { const i = this.k++ % this.n, r = () => (Math.random() - 0.5) * 2, s = o.s === undefined ? 1 : o.s, v = o.v || [0, 3, 0], a = o.area || 0; this.hide(i); this.list[i] = { p: V(o.at.x + r() * a, o.at.y + r() * a * 0.3, o.at.z + r() * a * 0.5), v: V(v[0] + r() * s, v[1] + r() * s, v[2] + r() * s), t: 0, life: (o.life || 0.9) * (0.7 + Math.random() * 0.6), g: o.g === undefined ? 9 : o.g, z: (o.size || 0.08) * (0.6 + Math.random() * 0.8), flat: o.flat, c: cs[q % cs.length], grow: o.grow || 0, r: Math.random() * 6 }; this.d.setColorAt(i, C0.set(cs[q % cs.length])); } this.d.instanceColor.needsUpdate = true; }
  hide(i) { K.placeDrop(this.d, i, S0.setScalar(0), 0); this.list[i] = null; }
  step(dt) {
    let flat = 0, round = false; // only live leaves are drawn: hidden ones would still cost their triangles
    for (let i = 0; i < this.n; i++) {
      const p = this.list[i]; if (!p) continue; p.t += dt; const k = p.t / p.life; if (k >= 1) { this.hide(i); continue; }
      p.v.y -= p.g * dt; p.p.addScaledVector(p.v, dt); const z = p.z * (1 + p.grow * k) * Math.min(1, (1 - k) * 3);
      if (!p.flat) { round = true; K.placeDrop(this.d, i, p.p, z, p.v, 0.5); continue; }
      EU.set(p.r + p.t * 5, p.r, p.t * 3); this.m.setMatrixAt(flat, M4.compose(p.p, QQ.setFromEuler(EU), S0.set(z * 1.6, z * 0.25, z))); this.m.setColorAt(flat++, C0.set(p.c));
    }
    this.m.count = flat; this.m.visible = flat > 0; if (flat) this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true; this.d.visible = round;
  }
}
/**
 * What a blow, a landing or a start does to the air: soft puffs, one short flash where two meet, a ring that runs out over the ground. One draw call without triangles for all of it.
 *   show.air.puff({ at: {x, y, z}, n, v: [x, y, z], s: spread, size: metres, life, color: one or list, area, go: metres a second to the right that never slow down (moving ground) })    show.air.flash(at, size, color, seconds)    show.air.ring(at, size, color, seconds)
 * A tired TV (world.strain) gets fewer puffs, then none; flash and ring stay, because they say what happened.
 */
const AIR = 72, GROUND = ['#cbbd9f', '#a8987a']; let AIRMAT = null;
const airMat = () => { if (!AIRMAT) { AIRMAT = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPx: { value: 540 }, uLie: { value: 0.8 } },
  vertexShader: `attribute vec3 tint; attribute vec4 info; uniform float uPx; varying vec3 vC; varying vec3 vI;
void main(){ vC = tint; vI = info.yzw; if (info.x <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; } vec4 m = modelViewMatrix * vec4(position, 1.0); gl_PointSize = info.x * uPx / -m.z; if (info.z < 1.5) m.xyz *= 1.0 - (info.z > 0.5 ? 1.4 : 0.2 + info.x * 1.1) / length(m.xyz); gl_Position = projectionMatrix * m; }`,
  fragmentShader: `uniform float uLie; varying vec3 vC; varying vec3 vI;
void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; q.y = -q.y; float k = vI.x, r, a; vec3 c = vC;
 if (vI.y < 0.5) { vec2 g = q + 0.22 * vec2(sin(q.y * 5.0 + vI.z), sin(q.x * 4.3 + vI.z * 2.3)); float n = sin(g.x * 4.6 + vI.z * 1.9) * sin(g.y * 7.3 - vI.z) + 0.6 * sin(g.x * 9.7 + g.y * 5.1 + vI.z * 3.1), f = 1.0 - k; vec2 e = vec2(q.x, (q.y + 0.1) * (1.9 - 0.4 * k)); r = length(e); a = exp(-r * r * (3.2 - 1.0 * k)) * (1.0 - smoothstep(0.6, 0.97, r)) * f * f * smoothstep(0.0, 0.08, k) * mix(0.62, 0.62 * smoothstep(-1.1, 0.9, n), 0.35 + 0.6 * k); c = mix(c, vec3(1.0, 0.86, 0.66), 0.08 + 0.1 * smoothstep(-0.4, 0.5, q.y)); } // a breath of dust that lies low: no edge, no shadow, torn into wisps while it spreads
 else if (vI.y < 1.5) { r = length(q); float t = atan(q.y, q.x) * 2.0690 + vI.z, cell = floor(t), h = fract(sin(mod(cell, 13.0) * 12.9898 + vI.z) * 43758.5453), len = 0.45 + 0.53 * h, off = abs(fract(t) - 0.3 - 0.4 * h) * r, go = 1.0 - (1.0 - k) * (1.0 - k); // a short bright knock and thin splinters of light that fly out of it, no two alike
  float ray = (1.0 - smoothstep(0.02, 0.075, off * (1.0 + 1.4 * r))) * (1.0 - smoothstep(len * 0.55, len, r)) * smoothstep(go * len * 0.8 - 0.12, go * len * 0.8 + 0.1, r), core = exp(-r * r * 11.0) * (1.0 - k * k), glow = exp(-r * r * 4.0) * 0.3 * (1.0 - k); a = min(1.0, max(ray * (1.0 - 0.6 * k), core) + glow) * (1.0 - smoothstep(0.9, 1.0, r)); c = mix(c, vec3(1.0, 0.97, 0.9), min(1.0, core * 1.3 + ray * 0.6)); }
 else { q.y /= uLie; r = length(q); float R = 0.95 * (1.0 - (1.0 - k) * (1.0 - k)), w = 0.02 + 0.17 * (1.0 - k); a = smoothstep(R - w, R - w * 0.5, r) * (1.0 - smoothstep(R - w * 0.25, R, r)) * (1.0 - k) * 0.75; }
 if (a < 0.01) discard; gl_FragColor = vec4(c, a);
#include <colorspace_fragment>
}` }); AIRMAT.userData.shared = true; } return AIRMAT; };
class Dust {
  constructor(world) {
    this.w = world; const n = (this.n = world.low ? 40 : AIR), g = new T.BufferGeometry(); this.pos = new Float32Array(n * 3); this.tint = new Float32Array(n * 3); this.info = new Float32Array(n * 4); for (const [k, a, d] of [['position', this.pos, 3], ['tint', this.tint, 3], ['info', this.info, 4]]) g.setAttribute(k, new T.BufferAttribute(a, d));
    this.list = Array.from({ length: n }, () => null); this.k = 0; const m = (this.m = new T.Points(g, airMat())); m.frustumCulled = false; m.renderOrder = 4; m.position.set(0, 0, 0); const size = new T.Vector2(), d = new T.Vector3();
    m.onBeforeRender = (r, s, c) => { const u = m.material.uniforms; r.getDrawingBufferSize(size); u.uPx.value = size.y * c.projectionMatrix.elements[5] * 0.5; u.uLie.value = Math.max(0.16, Math.abs(c.getWorldDirection(d).y)); }; world.add(m); this.seen = 0; // drawn once while empty, so that the first blow does not wait for its shader
  }
  _one(o) { const i = this.k++ % this.n; this.list[i] = o; C0.set(o.color); this.tint.set([C0.r, C0.g, C0.b], i * 3); this.info[i * 4 + 2] = o.kind; this.info[i * 4 + 3] = Math.random() * 6.28; this.m.geometry.attributes.tint.needsUpdate = true; }
  puff(o) {
    const tired = this.w.strain || 0; if (tired > 2) return this; const n = Math.ceil((o.n || 4) * (tired || this.w.low ? 0.5 : 1)), cs = [].concat(o.color || GROUND), v = o.v || [0, 0.5, 0], s = o.s === undefined ? 0.5 : o.s, a = o.area === undefined ? 0.12 : o.area, r = () => (Math.random() - 0.5) * 2;
    for (let q = 0; q < n; q++) this._one({ kind: 0, x: o.at.x + r() * a, y: (o.at.y || 0) + 0.12 + Math.random() * 0.06, z: o.at.z + r() * a, vx: v[0] + r() * s, vy: v[1] * 0.45 + Math.random() * s * 0.25, vz: v[2] + r() * s, t: 0, life: (o.life || 0.42) * (0.8 + Math.random() * 0.5), size: (o.size || 0.5) * (0.75 + Math.random() * 0.5), color: cs[q % cs.length], go: o.go || 0 }); return this;
  }
  flash(at, size = 1.6, color = '#ffd98a', life = 0.13) { this._one({ kind: 1, x: at.x, y: at.y, z: at.z, vx: 0, vy: 0, vz: 0, t: 0, life, size, color }); return this; }
  ring(at, size = 2.4, color = '#e9dfc8', life = 0.34) { this._one({ kind: 2, x: at.x, y: (at.y || 0) + 0.06, z: at.z, vx: 0, vy: 0, vz: 0, t: 0, life, size, color }); return this; }
  step(dt) {
    let on = false; const P = this.pos, I = this.info; for (let i = 0; i < this.n; i++) {
      const o = this.list[i]; if (!o) continue; const k = (o.t += dt) / o.life; if (k >= 1) { this.list[i] = null; I[i * 4] = 0; continue; } on = true; const d = Math.exp(-4.5 * dt); o.x += (o.vx + (o.go || 0)) * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.vx *= d; o.vy *= d; o.vz *= d;
      P[i * 3] = o.x; P[i * 3 + 1] = o.y; P[i * 3 + 2] = o.z; I[i * 4] = o.kind ? o.size : o.size * (0.95 + 1.75 * Math.sqrt(k)); I[i * 4 + 1] = k;
    }
    if (on || this.was) { this.m.geometry.attributes.position.needsUpdate = this.m.geometry.attributes.info.needsUpdate = true; } this.was = on; this.m.visible = on || this.seen++ < 3;
  }
}
/** hide the shared set's floor or trees while a game brings its own; world.clear() at the end of the round is not enough, so call the returned function */
export function clearing(world, names) { const hid = [], hide = (o) => { if (o && o.visible) { o.visible = false; hid.push(o); } }, set = world.set || {}; if (set.parts) names.forEach((n) => hide(set.parts[n] || set.root.getObjectByName(n))); else if (set.root) set.root.children.forEach((o) => { if (!o.isLight && !o.target) hide(o); }); return () => hid.forEach((o) => (o.visible = true)); }
/** names for the overlay: "Ada, Bo and Cy", or a count when it gets long */
export const names = (ps, many = 'players') => (ps.length === 1 ? ps[0].name : ps.length <= 3 ? ps.slice(0, -1).map((p) => p.name).join(', ') + ' and ' + ps[ps.length - 1].name : `${ps.length} ${many}`);
/** big cartoon eyes: whites in one mesh, pupils that can look about. spots: [[x,y,z,r],…] */
export function eyes(spots, { iris = 0x2a1405, lid } = {}) {
  const g = new T.Group(), w = new Clay(), pupils = [], lids = []; for (const [x, y, z, r] of spots) w.ball('#fffdf4', [x, y, z], [r, r, r * 0.6], undefined, 20); g.add(w.mesh({ rough: 0.25, cast: false }));
  const pm = new T.MeshStandardMaterial({ color: iris, roughness: 0.15 }), glint = new T.MeshBasicMaterial({ color: 0xffffff }), lm = lid ? new T.MeshStandardMaterial({ color: lid, roughness: 0.8 }) : null;
  for (const [x, y, z, r] of spots) { const p = new T.Mesh(new T.SphereGeometry(r * 0.5, 14, 10), pm), d = new T.Mesh(new T.SphereGeometry(r * 0.15, 8, 6), glint); p.scale.z = 0.45; d.position.set(r * 0.16, r * 0.2, r * 0.45); p.add(d); p.position.set(x, y, z + r * 0.5); p.userData.home = [x, y, z, r]; pupils.push(p); g.add(p); if (lm) { const l = new T.Mesh(new T.SphereGeometry(r * 1.12, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), lm); l.position.set(x, y, z); l.scale.z = 0.68; lids.push(l); g.add(l); } }
  g.userData = { look(dx, dy) { for (const p of pupils) { const [x, y, z, r] = p.userData.home; p.position.set(x + dx * r * 0.42, y + dy * r * 0.42, z + r * (0.5 - 0.12 * (Math.abs(dx) + Math.abs(dy)))); } }, /** 0 wide open … 1 shut */ shut(v) { for (const l of lids) l.rotation.x = -1.25 + 1.75 * v; }, pupils };
  if (lm) g.userData.shut(0.1); return g;
}
/** the spot on a level floor (height h) that shows at board pixel x, y with the camera where it is heading */
export function foot(world, x, y, h = 0) { const a = world.point(x, y, 0), b = world.point(x, y, 4), k = (h - a.y) / (b.y - a.y); return V(a.x + (b.x - a.x) * k, h, 4 * k); }

let HALO = null;
/** a soft halo that adds light, size in metres. Cheap: one card, no real light */
export function glow(color, size = 1, k = 0.8) {
  if (!HALO) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.18, 'rgba(255,255,255,.55)'); q.addColorStop(0.5, 'rgba(255,255,255,.14)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); HALO = new T.CanvasTexture(c); }
  const s = new T.Sprite(new T.SpriteMaterial({ map: HALO, color, transparent: true, opacity: k, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); return s;
}
/** Waiting inside a demonstration: it may be cut short as soon as everybody is ready. Whoever plays it in a loop hands in c.wait, which throws at that moment; every start of a demonstration and begin() after it clear up whatever they find */
export const pause = (ctx, c) => (ms) => (c.wait ? c.wait(ms) : ctx.wait(ms));
/** the one caption under the players; nothing to say, no slab. Show one before m.finish() */
export const caption = (m, t) => { m.ui.said = t; m.ui.head(t, ''); const q = m.ui.node.querySelector('.sign'); if (q) q.style.visibility = t ? '' : 'hidden'; };
/** the little notes under the cards go (Out!, a reason) before the points come up in the same place */
export const tidy = (m) => { for (const p of m.ps) m.ui.text(p, ''); };
/** the same for ms only, unless something newer has been said by then: who did what to whom, long enough to be read once */
export const tell = (ctx, m, t, ms = 1600) => { caption(m, t); ctx.wait(ms).then(() => { if (m.ui.said === t) caption(m, ''); }, () => {}); };
