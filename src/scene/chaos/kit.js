// Workshop for the things behind the host. Everything opaque of one object is one mesh with one material (colour, metal and roughness sit in the vertices); everything of glass is a second one. That keeps a whole trolley full of drinks at two draw calls.
// The parts are kept in the order in which they arrive, so that `upto(k)` simply draws less of the same mesh.
import * as T from '../vendor/three.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = V(), S = V(), N3 = new T.Matrix3(), C = new T.Color();

/** metal, roughness; metal below zero = gives light of its own */
export const FINISH = { brass: [1, 0.26], steel: [1, 0.2], tin: [1, 0.42], walnut: [0.05, 0.36], lacquer: [0, 0.14], china: [0, 0.2], paper: [0, 0.82], card: [0, 0.9], cloth: [0, 0.95], rubber: [0, 0.6], drink: [0, 0.08], foam: [0, 0.7], leaf: [0, 0.5], plastic: [0, 0.32], cork: [0, 0.85], glow: [-1, 1] };

const mesh = (p, n, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(i); return g; };
/** how finely things are turned: 1 = as written. Weak televisions get less (index.js) */
let fine = 0.8; export const detail = (k) => { fine = k; };
/** outline [radius, height] turned round; a hard edge where a point is given twice */
export function lathe(points, seg = 28) {
  if (seg > 9) seg = Math.max(9, Math.round(seg * fine));
  const pos = [], nor = [], idx = [], runs = []; let run = [points[0]];
  for (let i = 1; i < points.length; i++) { const a = points[i - 1], b = points[i]; if (a[0] === b[0] && a[1] === b[1]) { runs.push(run); run = []; } run.push(b); } runs.push(run);
  for (const r of runs) {
    const at = pos.length / 3, m = r.length; if (m < 2) continue;
    for (let i = 0; i < m; i++) { const a = r[Math.max(0, i - 1)], b = r[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nr = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; for (let j = 0; j <= seg; j++) { const q = Math.PI * 2 * j / seg, s = Math.sin(q), c = Math.cos(q); pos.push(r[i][0] * s, r[i][1], r[i][0] * c); nor.push(nr * s, ny, nr * c); } }
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < seg; j++) { const a = at + i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  return mesh(pos, nor, idx);
}
/** the same outline with every inner corner rounded to a small arc of r */
export function smooth(points, r = 0.006, k = 3) {
  if (fine < 0.7) k = Math.min(k, 2);
  const o = [points[0]];
  for (let i = 1; i < points.length - 1; i++) { const [a, b, c] = [points[i - 1], points[i], points[i + 1]], u = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1e-6, v = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1e-6, q = Math.min(r, u * 0.45, v * 0.45), s = [b[0] + (a[0] - b[0]) / u * q, b[1] + (a[1] - b[1]) / u * q], e = [b[0] + (c[0] - b[0]) / v * q, b[1] + (c[1] - b[1]) / v * q]; for (let j = 0; j <= k; j++) { const t = j / k, w = 1 - t; o.push([w * w * s[0] + 2 * w * t * b[0] + t * t * e[0], w * w * s[1] + 2 * w * t * b[1] + t * t * e[1]]); } }
  o.push(points[points.length - 1]); return o;
}
export const tube = (pts, r, seg = 20, sides = 8, closed = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], p[2])), closed, 'catmullrom', 0.5), seg, r, sides, closed);
/** straight bars with rounded elbows, the way brass tube is bent */
export function pipe(pts, r, bend = 0.03, sides = 8, closed = false) {
  const path = new T.CurvePath(), v = pts.map((p) => V(p[0], p[1], p[2])), n = v.length, cut = [];
  for (let i = 0; i < n; i++) { if (!closed && (i === 0 || i === n - 1)) { cut.push([v[i], v[i]]); continue; } const a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n], q = Math.min(bend, a.distanceTo(b) * 0.45, c.distanceTo(b) * 0.45); cut.push([b.clone().lerp(a, q / a.distanceTo(b)), b.clone().lerp(c, q / c.distanceTo(b))]); }
  for (let i = 0; i < n - (closed ? 0 : 1); i++) { const j = (i + 1) % n; path.add(new T.LineCurve3(cut[i][1], cut[j][0])); if (closed || j < n - 1) path.add(new T.QuadraticBezierCurve3(cut[j][0], v[j], cut[j][1])); }
  return new T.TubeGeometry(path, Math.max(12, path.curves.length * 5), r, sides, closed);
}
/** a box with round edges */
export function box(w, h, d, r = 0.008, k = 2) {
  r = Math.min(r, w * 0.49, h * 0.49, d * 0.49); const x = w / 2 - r, z = d / 2 - r, A = Math.PI / 2, O = [], rows = [], pos = [], nor = [], idx = [];
  for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= k + 1; i++) { const a = (a0 + i / (k + 1)) * A; O.push([sx * x, sz * z, Math.cos(a), Math.sin(a)]); } // corner, direction outwards
  for (let i = 0; i <= k; i++) { const q = A * i / k; rows.push([Math.sin(q), -h / 2 + r * (1 - Math.cos(q)), -Math.cos(q)]); } for (let i = 0; i <= k; i++) { const q = A * i / k; rows.push([Math.cos(q), h / 2 - r * (1 - Math.sin(q)), Math.sin(q)]); } // how far out, height, normal upwards
  const n = O.length; for (const [out, y, ny] of rows) for (const [cx, cz, dx, dz] of O) { pos.push(cx + dx * r * out, y, cz + dz * r * out); nor.push(dx * out, ny, dz * out); }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const q = i * n + j, e = i * n + (j + 1) % n; idx.push(q, q + n, e, e, q + n, e + n); }
  for (const [row, up] of [[0, -1], [rows.length - 1, 1]]) { const at = pos.length / 3; for (let j = 0; j < n; j++) { const q = (row * n + j) * 3; pos.push(pos[q], pos[q + 1], pos[q + 2]); nor.push(0, up, 0); } for (let j = 1; j < n - 1; j++) if (up > 0) idx.push(at, at + j + 1, at + j); else idx.push(at, at + j, at + j + 1); }
  return mesh(pos, nor, idx);
}
export const ball = (r, seg = 18) => new T.SphereGeometry(r, seg, Math.ceil(seg * 0.7));

/** how strong the warm and the cold light of the hall are; index.js lends the set's own numbers. uSway: the wobble of the pile, metres of lean per metre of height, x and z */
export const LIGHT = { uWarm: { value: 0.62 }, uCool: { value: 0.8 }, uSway: { value: new T.Vector4(0, 0, 0, 0) } };
const SWAY = 'uniform vec4 uSway; attribute float aSway; vec3 swayed(vec3 p){ return p + vec3(uSway.x * aSway, 0.0, uSway.y * aSway); }';

let solid = null, clear = null;
export function solidMaterial() {
  if (solid) return solid; const m = (solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1, side: T.DoubleSide }));
  m.onBeforeCompile = (s) => {
    s.uniforms.uSway = LIGHT.uSway;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 aS; varying vec2 vS; ${SWAY}`).replace('#include <begin_vertex>', 'vS = aS; vec3 transformed = swayed(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vS.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = max(vS.x, 0.0);').replace('#include <emissivemap_fragment>', 'if (vS.x < 0.0) { totalEmissiveRadiance += diffuseColor.rgb; diffuseColor.rgb = vec3(0.0); }');
  }; m.customProgramCacheKey = () => 'chaos-solid'; m.userData.shared = true; return m;
}
/** Glass without a second picture of the room: the wall of a glass is nearly nothing seen straight on and bright towards its edge, and the lamps of the studio stand in it as long soft windows. aS.x: how thick, aS.y: how much of what is behind it takes its colour */
export function glassMaterial() {
  if (clear) return clear;
  clear = new T.ShaderMaterial({ uniforms: LIGHT, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec2 aS; attribute vec3 color; varying vec2 vS; varying vec3 vC, vN, vP; ${SWAY} void main(){ vS = aS; vC = color; vec4 w = modelMatrix * vec4(swayed(position), 1.0); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uWarm, uCool; varying vec2 vS; varying vec3 vC, vN, vP;
      float pane(vec3 r, vec3 d, vec2 size, float soft){ float k = dot(r, d); if (k < 0.05) return 0.0; vec3 s = normalize(cross(vec3(0.0, 1.0, 0.0), d)), t = cross(d, s); vec2 q = abs(vec2(dot(r, s), dot(r, t)) / k), e = smoothstep(size + soft, size - soft, q); return e.x * e.y; }
      void main(){ vec3 v = normalize(cameraPosition - vP), n = normalize(vN); if (dot(n, v) < 0.0) n = -n; float f = 1.0 - clamp(dot(n, v), 0.0, 1.0), edge = f * f * f; vec3 r = reflect(-v, n), warm = vec3(1.0, 0.78, 0.52) * uWarm, cool = vec3(0.60, 0.78, 1.0) * uCool;
        vec3 lamp = warm * 2.0 * pane(r, normalize(vec3(0.56, 0.62, 0.55)), vec2(0.13, 0.42), 0.03) + cool * pane(r, normalize(vec3(-0.74, 0.40, 0.42)), vec2(0.09, 0.55), 0.03) + warm * pane(r, normalize(vec3(0.75, 0.35, -0.5)), vec2(0.22, 0.40), 0.08);
        float fr = 0.055 + 0.75 * edge * f; vec3 room = mix(vec3(0.030, 0.045, 0.085) * uCool, vec3(0.30, 0.20, 0.12) * uWarm, smoothstep(-0.1, 0.8, r.y)), tint = mix(vec3(1.0), vC, min(1.0, vS.y * 1.5));
        vec3 col = lamp * (0.18 + fr) * 1.3 + room * fr * 1.4 + (cool * 0.62 + warm * 0.42) * tint * pow(f, 2.4) * 0.6 * vS.x;
        float a = clamp(vS.y * (0.42 + 0.5 * edge) + 0.12 * edge * vS.x, 0.0, 0.96); col += vC * vS.y * (0.20 + 0.45 * f) * (0.55 * uWarm + 0.25 * uCool);
        gl_FragColor = vec4(col, a); }` });
  clear.userData.shared = true; return clear;
}

/** Collects parts. solid() and glass() take a geometry, a colour, and where it goes; step(k): the parts that follow belong to arrival k; sway: how much of the wobble they take, from the height `foot` upwards */
export class Bench {
  constructor() { this.a = this._new(); this.b = this._new(); this.ends = []; this.k = 0; this.frame = new T.Matrix4(); this.stack = []; this.sway = 0; this.foot = 0; }
  _new() { return { p: [], n: [], c: [], s: [], w: [], i: [] }; }
  /** everything until pop() is meant from here: position, turn about y (or [x, y, z] turns), size */
  push(pos, rot = 0, size = 1) { this.stack.push(this.frame.clone()); this.frame.multiply(M.compose(P.set(pos[0], pos[1], pos[2]), Q.setFromEuler(typeof rot === 'number' ? E.set(0, rot, 0) : E.set(rot[0], rot[1], rot[2])), typeof size === 'number' ? S.setScalar(size) : S.set(size[0], size[1], size[2]))); return this; }
  pop() { this.frame.copy(this.stack.pop()); return this; }
  _put(b, g, color, x, y, pos, rot, size, dark) {
    if (!g.attributes.normal) g.computeVertexNormals(); if (pos) this.push(pos, rot, size); const m = this.frame, at = b.p.length / 3, p = g.attributes.position, n = g.attributes.normal, two = Array.isArray(color); N3.getNormalMatrix(m); g.computeBoundingBox(); const lo = g.boundingBox.min.y, hi = g.boundingBox.max.y, A = new T.Color(two ? color[0] : color), B = new T.Color(two ? color[1] : color);
    for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); C.copy(A); if (two) C.lerp(B, (P.y - lo) / (hi - lo || 1)); if (dark) { const s = Math.min(1, (P.y - lo) / dark); C.multiplyScalar(0.42 + 0.58 * s * (2 - s)); } b.c.push(C.r, C.g, C.b); P.applyMatrix4(m); b.p.push(P.x, P.y, P.z); b.w.push(this.sway * Math.max(0, P.y - this.foot)); S.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); b.n.push(S.x, S.y, S.z); b.s.push(x, y); }
    if (g.index) for (const i of g.index.array) b.i.push(i + at); else for (let i = 0; i < p.count; i++) b.i.push(i + at); if (pos) this.pop(); this.was = [b, at, g]; return this;
  }
  /** paints the part that was put down last: f(u, v, its own point) → a colour, or nothing */
  paint(f) { const [b, at, g] = this.was, p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const c = f(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0, P.fromBufferAttribute(p, i)); if (c) { C.set(c); const k = (at + i) * 3; b.c[k] = C.r; b.c[k + 1] = C.g; b.c[k + 2] = C.b; } } return this; }
  /** dark: metres above its lowest point over which it comes out of its own shadow */
  solid(g, color, finish, pos, rot, size, dark) { const f = FINISH[finish]; return this._put(this.a, g, color, f[0], f[1], pos, rot, size, dark); }
  /** thick 0-2: how bright its edges are; dye 0-1: how much colour it has */
  glass(g, color = '#ffffff', thick = 1, dye = 0, pos, rot, size) { return this._put(this.b, g, color, thick, dye, pos, rot, size); }
  /** what follows arrives with number k */
  step(k) { while (this.k < k) this.ends[this.k++] = [this.a.i.length, this.b.i.length]; return this; }
  _geo(b) { const g = mesh(b.p, b.n, b.i); g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(b.s, 2)); g.setAttribute('aSway', new T.Float32BufferAttribute(b.w, 1)); g.computeBoundingSphere(); g.userData.shared = true; return g; }
  /** → Group with upto(k): draws everything that has arrived up to and including number k */
  build({ cast = true } = {}) {
    this.step(this.k + 1); const o = new T.Group(), ends = this.ends, L = [];
    if (this.a.i.length) { const m = new T.Mesh(this._geo(this.a), solidMaterial()); m.castShadow = cast; m.receiveShadow = true; o.add(m); L.push([m, 0]); }
    if (this.b.i.length) { const m = new T.Mesh(this._geo(this.b), glassMaterial()); m.renderOrder = 3; o.add(m); L.push([m, 1]); }
    o.last = ends.length - 1; o.tris = (this.a.i.length + this.b.i.length) / 3; o.now = o.last;
    o.upto = (k) => { o.now = Math.max(0, Math.min(ends.length - 1, k)); const e = ends[o.now]; for (const [m, j] of L) { m.geometry.setDrawRange(0, e[j]); m.visible = e[j] > 0; } }; return o;
  }
}
