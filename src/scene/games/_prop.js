// Prop workshop for the studio floor rounds: parts with real surfaces (velvet, leather, sacking, sponge, glaze, brass) and puppets, props with moving parts drawn once per part.
import { T } from '../world.js';
export const V = (x, y, z) => new T.Vector3(x, y, z);
const M4 = new T.Matrix4(), QQ = new T.Quaternion(), EU = new T.Euler(), P0 = new T.Vector3(), S0 = new T.Vector3(), C0 = new T.Color(), C1 = new T.Color(), N3 = new T.Matrix3();
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return (s & 0xffffff) / 0x1000000; };

// ---------- surfaces: height maps painted on small canvases, repeated over every part at true scale ----------
const TEX = {};
function height(kind) {
  if (TEX[kind]) return TEX[kind]; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), R = rnd(kind.length * 977 + 5), W = (f, x, y, a, b) => Math.sin((x * a + y * b) / N * 6.28318 * f), dots = [];
  if (kind === 'sponge') for (let i = 0; i < 260; i++) dots.push([R() * N, R() * N, 2 + R() * R() * 11]); if (kind === 'hide') for (let i = 0; i < 420; i++) dots.push([R() * N, R() * N]);
  const wrap = (d) => Math.min(d, N - d);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let v = 0.5; const n = R() - 0.5;
    if (kind === 'nap') v = 0.5 + n * 0.55 + 0.12 * W(3, x, y, 1, 2) + 0.1 * W(5, x, y, 2, -1);
    else if (kind === 'sack') { const a = Math.sin(x / N * 6.28318 * 22), b = Math.sin(y / N * 6.28318 * 22); v = 0.5 + 0.34 * (((Math.floor(x / N * 44) + Math.floor(y / N * 44)) & 1) ? Math.abs(a) : Math.abs(b)) + n * 0.25; }
    else if (kind === 'sponge') { v = 0.8 + n * 0.25; for (const d of dots) { const dx = wrap(Math.abs(x - d[0])), dy = wrap(Math.abs(y - d[1])), q = (dx * dx + dy * dy) / (d[2] * d[2]); if (q < 1) v -= (1 - q) * 0.75; } }
    else if (kind === 'hide') { let a = 1e9, b = 1e9; for (const d of dots) { const dx = wrap(Math.abs(x - d[0])), dy = wrap(Math.abs(y - d[1])), q = dx * dx + dy * dy; if (q < a) { b = a; a = q; } else if (q < b) b = q; } v = Math.min(1, (Math.sqrt(b) - Math.sqrt(a)) / 5) * 0.7 + 0.2 + n * 0.08; }
    else if (kind === 'brush') v = 0.5 + 0.3 * Math.sin(y * 0.9 + 3 * W(1, x, y, 1, 0)) * R();
    const i = (y * N + x) * 4, q = Math.max(0, Math.min(255, v * 255)); im.data[i] = im.data[i + 1] = im.data[i + 2] = q; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return (TEX[kind] = t);
}
let MATS = {}, wasLow = null;
/** named surfaces: velvet hide sack sponge cream brass gloss paper wood matte */
export function surface(name, low) {
  if (low !== wasLow) { MATS = {}; wasLow = low; } if (MATS[name]) return MATS[name];
  const P = { velvet: [0.86, 0, 'nap', 0.9], hide: [0.42, 0, 'hide', 1.6], sack: [0.92, 0, 'sack', 2.2], sponge: [0.88, 0, 'sponge', 3], cream: [0.16, 0], brass: [0.22, 0.85, 'brush', 0.15], gloss: [0.12, 0], paper: [0.45, 0, 'nap', 0.12], wood: [0.38, 0, 'brush', 0.5], matte: [0.9, 0] }[name], o = { vertexColors: true, roughness: P[0], metalness: low ? Math.min(0.3, P[1]) : P[1] };
  if (!low && P[2]) { o.bumpMap = height(P[2]); o.bumpScale = P[3]; } const rich = !low && ['velvet', 'cream', 'gloss', 'hide'].includes(name), m = rich ? new T.MeshPhysicalMaterial(o) : new T.MeshStandardMaterial(o);
  if (rich && name === 'velvet') { m.sheen = 1; m.sheenRoughness = 0.42; m.sheenColor = new T.Color('#bff7ea'); } else if (rich) { m.clearcoat = name === 'hide' ? 0.35 : 1; m.clearcoatRoughness = name === 'hide' ? 0.4 : 0.06; }
  return (MATS[name] = m);
}

/** soft-edged box; r corner radius */
export function soft(w, h, d, r = 0.08, seg = 6) {
  const g = new T.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal, v = V(0, 0, 0), q = V(0, 0, 0), a = w / 2 - r, b = h / 2 - r, c = d / 2 - r, cl = T.MathUtils.clamp;
  // spend the segments on the corners: only the middle one spans the flat
  const warp = (x, half, inner) => { const k = Math.round((x / half + 1) / 2 * seg), e = Math.floor(seg / 2); return k <= e ? (k === e && seg % 2 === 0 ? 0 : -half + r * (k / Math.max(1, e - (seg % 2 ? 0 : 1)))) : half - r * ((seg - k) / Math.max(1, e - (seg % 2 ? 0 : 1))); };
  for (let i = 0; i < p.count; i++) { v.set(warp(p.getX(i), w / 2, a), warp(p.getY(i), h / 2, b), warp(p.getZ(i), d / 2, c)); q.set(cl(v.x, -a, a), cl(v.y, -b, b), cl(v.z, -c, c)); v.sub(q); if (v.lengthSq() < 1e-9) { p.setXYZ(i, q.x, q.y, q.z); continue; } v.normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r); }
  return g;
}
/** buttoned upholstery: a padded sheet w x h with diamond tufts, rolled at the edge. top(x -1..1) → extra height. Returns {geo, buttons: [[x,y,z]…]} */
export function tufted(w, h, cols, rows, depth, top = () => 0, fine = 7) {
  const g = new T.PlaneGeometry(w, h, cols * fine, rows * fine), p = g.attributes.position, lift = (x, y) => y + top(2 * x / w) * (y / h + 0.5);
  const f = (x, y) => { const u = x / w * cols + y / h * rows, v = x / w * cols - y / h * rows, e = Math.min(1, (1 - Math.abs(2 * x / w)) * 7, (1 - Math.abs(2 * y / h)) * 6); return depth * (0.35 + 0.65 * Math.pow(Math.abs(Math.cos(Math.PI * u) * Math.cos(Math.PI * v)), 0.5)) * Math.sqrt(Math.max(0, e * (2 - e))); };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x, lift(x, y), f(x, y)); } g.computeVertexNormals();
  const buttons = []; for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) { const u = a + 0.5, v = b + 0.5, x = (u + v) / 2 * w / cols, y = (u - v) / 2 * h / rows; if (Math.abs(x) < w * 0.44 && Math.abs(y) < h * 0.4) buttons.push([x, lift(x, y), f(x, y) + depth * 0.05]); } return { geo: g, buttons };
}
export const tube = (pts, r, seg = 24, sides = 8, closed) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => V(q[0], q[1], q[2])), !!closed), seg, r, sides, !!closed);
export const lathe = (pts, seg = 24) => new T.LatheGeometry(pts.map((q) => new T.Vector2(q[0], q[1])), seg);

const REP = { velvet: 2.2, hide: 1.6, sack: 2.6, sponge: 1.5, brass: 1.2, paper: 2, wood: 0.9 };
/** Collects parts by surface. put(surface, geometry, colour or [low, high], position, rotation, scale). Surface texture runs at true size over everything */
export class Prop {
  constructor(low) { this.low = low; this.by = new Map(); }
  put(kind, geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) {
    let b = this.by.get(kind); if (!b) this.by.set(kind, (b = { p: [], n: [], c: [], u: [] })); const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, two = Array.isArray(color), rep = REP[kind] || 1, w = [], m = [];
    M4.compose(P0.set(pos[0], pos[1], pos[2]), QQ.setFromEuler(EU.set(rot[0], rot[1], rot[2])), typeof scale === 'number' ? S0.setScalar(scale) : S0.set(scale[0], scale[1], scale[2])); N3.getNormalMatrix(M4); C0.set(two ? color[0] : color); C1.set(two ? color[1] : color); g.computeBoundingBox(); const lo = g.boundingBox.min.y, hi = g.boundingBox.max.y;
    for (let i = 0; i < p.count; i++) { const a = P0.fromBufferAttribute(p, i), k = two ? (a.y - lo) / (hi - lo || 1) : 0; b.c.push(C0.r + (C1.r - C0.r) * k, C0.g + (C1.g - C0.g) * k, C0.b + (C1.b - C0.b) * k); a.applyMatrix4(M4); w.push(a.x, a.y, a.z); const q = S0.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); m.push(q.x, q.y, q.z); }
    for (let i = 0; i < p.count; i += 3) { const j = i * 3, ax = Math.abs(m[j] + m[j + 3] + m[j + 6]), ay = Math.abs(m[j + 1] + m[j + 4] + m[j + 7]), az = Math.abs(m[j + 2] + m[j + 5] + m[j + 8]), s = ax > ay && ax > az ? [2, 1] : ay > az ? [0, 2] : [0, 1]; for (let k = 0; k < 3; k++) b.u.push(w[j + k * 3 + s[0]] * rep, w[j + k * 3 + s[1]] * rep); }
    for (const x of w) b.p.push(x); for (const x of m) b.n.push(x); return this;
  }
  ball(kind, color, pos, r, seg = this.low ? 10 : 20, rot) { return this.put(kind, new T.SphereGeometry(1, seg, Math.ceil(seg * 0.7)), color, pos, rot, r); }
  geos() { return [...this.by].map(([kind, b]) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); return [kind, g]; }); }
  /** one object, to use once */
  group({ cast = true } = {}) { const o = new T.Group(); for (const [kind, g] of this.geos()) { const m = new T.Mesh(g, surface(kind, this.low)); m.castShadow = cast; m.receiveShadow = true; o.add(m); } return o; }
}
/** n copies of a prop made of named moving parts. parts = {name: Prop}. items[i] = {root: Object3D, on, part: {name: Object3D}}; call sync() every frame */
export class Puppets {
  constructor(world, n, parts) {
    this.items = Array.from({ length: n }, () => { const root = new T.Object3D(), part = {}; for (const k in parts) root.add((part[k] = new T.Object3D())); return { root, part, on: true }; }); this.m = []; this.zero = new T.Matrix4().makeScale(0, 0, 0);
    for (const k in parts) for (const [kind, g] of parts[k].geos()) { const m = new T.InstancedMesh(g, surface(kind, parts[k].low), n); m.frustumCulled = false; m.castShadow = kind !== 'gloss'; m.receiveShadow = true; m.userData.part = k; m.userData.kind = kind; for (let j = 0; j < n; j++) m.setColorAt(j, C0.set('#ffffff')); world.add(m); this.m.push(m); }
  }
  /** colour washes over one surface of copy i */
  tint(i, kind, c) { for (const m of this.m) if (m.userData.kind === kind) { m.setColorAt(i, C0.set(c)); m.instanceColor.needsUpdate = true; } }
  sync() { this.items.forEach((o) => o.root.updateMatrixWorld(true)); for (const m of this.m) { this.items.forEach((o, i) => m.setMatrixAt(i, o.on ? o.part[m.userData.part].matrixWorld : this.zero)); m.instanceMatrix.needsUpdate = true; } }
}
