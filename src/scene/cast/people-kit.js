// Sculpting kit for the studio cast. Forms are blended signed-distance shapes turned into smooth meshes, so heads, hair and clothes flow
// instead of looking like balls stuck together. A whole person is ONE skinned mesh (one draw call) on the shared rig, face included.
//   const k = new Kit(proportions); k.sculpt([k.ell('head', [0,.3,0], [.27,.26,.25]), …], {color, h: .035, to: 'head'}); k.face({…}); return k.finish();
// Points are in joint coordinates. Arms are sculpted 35 degrees out from the body and hang down when worn.
import * as T from '../vendor/three.js';
import { makeRig } from '../rig.js';
import { simplify, rough } from './people-lite.js';
import { LOW, LAYER, peopleMaterial } from './people-skin.js';
import { makeFace } from './people-face.js';
export { LOW, LAYER, peopleMaterial };

const V = (a) => new T.Vector3(a[0], a[1], a[2]), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
/** surface kinds: [roughness, metalness, glow]; glow 2 = sequins, -1 = skin */
export const SURF = { skin: [0.56, 0, -1], cloth: [0.94, 0, 0], satin: [0.42, 0, 0], gloss: [0.18, 0, 0], hair: [0.62, 0, 0], metal: [0.24, 0.6, 0.1], eye: [0.12, 0, 0.12], light: [0.5, 0, 0.9], sequin: [0.3, 0.35, 2], matte: [0.95, 0, 0], leather: [0.48, 0, 0], felt: [0.96, 0, 0] };
/** materials with a grain: what to add to a shape's options. ts = tiles per metre, tb = relief */
export const TEX = { cotton: { tex: LAYER.cotton, ts: 4, tb: 0.55 }, knit: { tex: LAYER.knit, ts: 4.4, tb: 1 }, leather: { tex: LAYER.leather, ts: 5, tb: 0.5 }, sequin: { tex: LAYER.sequin, ts: 5.5, tb: 0.8 }, felt: { tex: LAYER.felt, ts: 3.6, tb: 0.7 }, hair: { tex: LAYER.hair, ts: 3, tb: 0.8 }, curl: { tex: LAYER.curl, ts: 5, tb: 1 }, skin: { tex: LAYER.skin, ts: 5, tb: 0.3 }, coil: { tex: LAYER.coil, ts: 4.6, tb: 0.7, mode: 3 }, satin: { tex: LAYER.satin, ts: 3, tb: 0.6 }, cord: { tex: LAYER.cord, ts: 5, tb: 0.8 }, straw: { tex: LAYER.straw, ts: 5, tb: 0.9 } };
const few = (n, min, k = 0.6) => LOW ? Math.min(n, Math.max(min, Math.round(n * k))) : n; // segments for this TV, never under min

const smin = (a, b, k) => { if (k <= 0) return a < b ? a : b; const h = Math.max(k - Math.abs(a - b), 0) / k; return (a < b ? a : b) - h * h * k * 0.25; };
/** distance to a group of shapes */
const blend = (ps, x, y, z) => { let d = 1e3; for (let i = 0; i < ps.length; i++) { const p = ps[i], e = p.f(x, y, z); d = p.cut ? -smin(-d, e, p.k) : smin(d, e, p.k); } return d; }, field = (ps) => (x, y, z) => blend(ps, x, y, z), FAR = 1000;

const TWO = Math.PI * 2;

export class Kit {
  /** o: {leg, arm segment lengths, sh: shoulder x, shY, hipw, spine, chest, neck heights, headY, joints: more overrides} */
  constructor(o = {}) {
    const leg = o.leg || 0.25, arm = o.arm || 0.25, sh = o.sh || 0.22, hw = o.hipw || 0.105, sy = o.shY === undefined ? 0.13 : o.shY;
    this.rig = makeRig(Object.assign({ hips: [0, leg * 2 + 0.07, 0], chest: [0, o.spine || 0.2, 0], neck: [0, o.neck || 0.19, 0], head: [0, o.headY || 0.05, 0], armL: [sh, sy, 0], armR: [-sh, sy, 0], foreL: [0, -arm, 0], foreR: [0, -arm, 0], handL: [0, -arm, 0], handR: [0, -arm, 0],
      legL: [hw, -0.02, 0], legR: [-hw, -0.02, 0], shinL: [0, -leg, 0], shinR: [0, -leg, 0], footL: [0, -leg, 0], footR: [0, -leg, 0] }, o.joints));
    const J = (this.J = this.rig.joints); J.armL.rotation.z = 0.62; J.armR.rotation.z = -0.62; this.rig.root.updateMatrixWorld(true);
    this.b = {}; this.list = []; for (const n in J) this._reg(n, J[n]); this.pos = []; this.nor = []; this.col = []; this.col2 = []; this.surf = []; this.pat = []; this.si = []; this.sw = []; this.idx = []; this.groups = []; this.springs = []; this.free = []; this.stuff = []; this.uv = []; this.tag = []; this.tagN = 1; this.tagging = false; this.thrift = o.thrift || 1; this.big = o.big || 1.22;
  }
  _reg(n, g) { this.b[n] = this.list.length; this.list.push(g); }
  /** an extra moving part: hat, puffs, propeller. spring: {len, k, max} makes it wobble when the head moves */
  bone(name, parent, at, { spring, rot, scale } = {}) { const g = new T.Group(); g.position.set(at[0], at[1], at[2]); if (rot) g.rotation.set(rot[0], rot[1], rot[2]); if (scale) g.scale.set(scale[0], scale[1], scale[2]); this.list[this.b[parent]].add(g); g.updateMatrixWorld(true); this._reg(name, g); if (spring) this.springs.push(Object.assign({ g, r0: g.rotation.clone(), len: 0.3, k: 90, c: 7, max: 0.5, p: null, v: new T.Vector3() }, spring)); return g; }
  pt(j, p) { return V(p).applyMatrix4(this.list[this.b[j]].matrixWorld); }
  // ---- shapes. k = how softly it melts into the shapes before it; cut: true carves
  ell(j, c, r, o = {}) {
    const m = new T.Matrix4().multiplyMatrices(this.list[this.b[j]].matrixWorld, new T.Matrix4().compose(V(c), new T.Quaternion().setFromEuler(new T.Euler(...(o.rot || [0, 0, 0]))), new T.Vector3(1, 1, 1))), w = new T.Vector3().setFromMatrixPosition(m), i = m.clone().invert().elements, [a, b, d] = r, R = Math.max(a, b, d);
    return { k: o.k === undefined ? 0.05 : o.k, cut: o.cut, lo: [w.x - R, w.y - R, w.z - R], hi: [w.x + R, w.y + R, w.z + R], f: (x, y, z) => { const X = (i[0] * x + i[4] * y + i[8] * z + i[12]) / a, Y = (i[1] * x + i[5] * y + i[9] * z + i[13]) / b, Z = (i[2] * x + i[6] * y + i[10] * z + i[14]) / d, k0 = Math.sqrt(X * X + Y * Y + Z * Z), k1 = Math.sqrt(X * X / (a * a) + Y * Y / (b * b) + Z * Z / (d * d)); return k1 < 1e-6 ? -Math.min(a, b, d) : k0 * (k0 - 1) / k1; } };
  }
  /** tapered rod with round ends, between points of (possibly different) joints */
  rod(j, a, b, ra, rb, o = {}) {
    const A = this.pt(j, a), B = this.pt(o.to || j, b), R = Math.max(ra, rb), dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, L = dx * dx + dy * dy + dz * dz || 1e-9;
    return { k: o.k === undefined ? 0.05 : o.k, cut: o.cut, lo: [Math.min(A.x, B.x) - R, Math.min(A.y, B.y) - R, Math.min(A.z, B.z) - R], hi: [Math.max(A.x, B.x) + R, Math.max(A.y, B.y) + R, Math.max(A.z, B.z) + R], f: (x, y, z) => { const X = x - A.x, Y = y - A.y, Z = z - A.z, h = clamp((X * dx + Y * dy + Z * dz) / L, 0, 1), p = X - dx * h, q = Y - dy * h, s = Z - dz * h; return Math.sqrt(p * p + q * q + s * s) - (ra + (rb - ra) * h); } };
  }
  /** rods through a list of points: locks of hair, horns, straps. r = [radius per point] */
  lock(j, pts, r, o = {}) { const s = []; for (let i = 0; i + 1 < pts.length; i++) s.push(this.rod(j, pts[i], pts[i + 1], r[i], r[i + 1], Object.assign({}, o, i ? { k: Math.min(r[i], 0.03) } : {}))); return s; }
  /** slab with rounded edges; t = [top scale] tapers it */
  box(j, c, r, o = {}) {
    const m = new T.Matrix4().multiplyMatrices(this.list[this.b[j]].matrixWorld, new T.Matrix4().compose(V(c), new T.Quaternion().setFromEuler(new T.Euler(...(o.rot || [0, 0, 0]))), new T.Vector3(1, 1, 1))), w = new T.Vector3().setFromMatrixPosition(m), i = m.clone().invert().elements, e = o.r === undefined ? 0.03 : o.r, R = Math.hypot(r[0], r[1], r[2]);
    return { k: o.k === undefined ? 0.05 : o.k, cut: o.cut, lo: [w.x - R, w.y - R, w.z - R], hi: [w.x + R, w.y + R, w.z + R], f: (x, y, z) => { const X = Math.abs(i[0] * x + i[4] * y + i[8] * z + i[12]) - r[0] + e, Y = Math.abs(i[1] * x + i[5] * y + i[9] * z + i[13]) - r[1] + e, Z = Math.abs(i[2] * x + i[6] * y + i[10] * z + i[14]) - r[2] + e, a = Math.max(X, 0), b = Math.max(Y, 0), d = Math.max(Z, 0); return Math.sqrt(a * a + b * b + d * d) + Math.min(Math.max(X, Y, Z), 0) - e; } };
  }
  /** upright (elliptic) cylinder/cone with soft rims: r0 bottom, r1 top, hh half height, sz = depth/width */
  drum(j, c, r0, r1, hh, o = {}) {
    const m = new T.Matrix4().multiplyMatrices(this.list[this.b[j]].matrixWorld, new T.Matrix4().compose(V(c), new T.Quaternion().setFromEuler(new T.Euler(...(o.rot || [0, 0, 0]))), new T.Vector3(1, 1, 1))), w = new T.Vector3().setFromMatrixPosition(m), i = m.clone().invert().elements, e = o.r === undefined ? 0.02 : o.r, R = Math.hypot(Math.max(r0, r1), hh), sz = o.sz || 1, wall = o.wall || 0, cs = hh * 2 / Math.hypot(hh * 2, r0 - r1);
    return { k: o.k === undefined ? 0.05 : o.k, cut: o.cut, lo: [w.x - R, w.y - R, w.z - R], hi: [w.x + R, w.y + R, w.z + R], f: (x, y, z) => { const X = i[0] * x + i[4] * y + i[8] * z + i[12], Y = i[1] * x + i[5] * y + i[9] * z + i[13], Z = (i[2] * x + i[6] * y + i[10] * z + i[14]) / sz, q = Math.sqrt(X * X + Z * Z), rr = lerp(r0, r1, clamp(Y / hh * 0.5 + 0.5, 0, 1)); let a = (q - rr) * cs; if (wall) a = Math.abs(a) - wall; a += e; const b = Math.abs(Y) - hh + e, A = Math.max(a, 0), B = Math.max(b, 0); return Math.sqrt(A * A + B * B) + Math.min(Math.max(a, b), 0) - e; } };
  }
  /** ring lying flat (rot to stand it up); rx, rz radii */
  ring(j, c, rx, rz, t, o = {}) {
    const m = new T.Matrix4().multiplyMatrices(this.list[this.b[j]].matrixWorld, new T.Matrix4().compose(V(c), new T.Quaternion().setFromEuler(new T.Euler(...(o.rot || [0, 0, 0]))), new T.Vector3(1, 1, 1))), w = new T.Vector3().setFromMatrixPosition(m), i = m.clone().invert().elements, R = Math.max(rx, rz) + t;
    return { k: o.k === undefined ? 0.03 : o.k, cut: o.cut, lo: [w.x - R, w.y - R, w.z - R], hi: [w.x + R, w.y + R, w.z + R], f: (x, y, z) => { const X = i[0] * x + i[4] * y + i[8] * z + i[12], Y = i[1] * x + i[5] * y + i[9] * z + i[13], Z = i[2] * x + i[6] * y + i[10] * z + i[14], n = Math.hypot(X / rx, Z / rz) || 1e-6, q = Math.hypot(X, Z) * (1 - 1 / n); const b = t / (o.flat || 1), k0 = Math.hypot(q / t, Y / b), k1 = Math.hypot(q / (t * t), Y / (b * b)); return k1 < 1e-6 ? -t : k0 * (k0 - 1) / k1; } };
  }
  // ---- turning shapes into skin
  _w(to, p) {
    if (typeof to === 'function') return to(p);
    if (typeof to === 'string') return [[to, 1]];
    if (!this.segs) { const S = (n, a, b, r) => [n, a, b, r], w = (n) => new T.Vector3().setFromMatrixPosition(this.list[this.b[n]].matrixWorld), q = { hips: S('hips', w('hips').add(V([0, -0.06, 0])), w('spine'), 0.16), spine: S('spine', w('spine'), w('chest'), 0.17), chest: S('chest', w('chest'), w('neck'), 0.19), neck: S('neck', w('neck'), w('head'), 0.08), head: S('head', w('head').add(V([0, 0.1, 0])), w('head').add(V([0, 0.4, 0])), 0.2) }; for (const s of ['L', 'R']) { q['arm' + s] = S('arm' + s, w('arm' + s).lerp(w('fore' + s), 0.12), w('fore' + s), 0.075); q['fore' + s] = S('fore' + s, w('fore' + s), w('hand' + s), 0.075); q['hand' + s] = S('hand' + s, w('hand' + s), this.pt('hand' + s, [0, -0.1, 0]), 0.06); q['leg' + s] = S('leg' + s, w('leg' + s).add(V([0, -0.05, 0])), w('shin' + s), 0.09); q['shin' + s] = S('shin' + s, w('shin' + s), w('foot' + s), 0.08); q['foot' + s] = S('foot' + s, w('foot' + s), this.pt('foot' + s, [0, 0, 0.1]), 0.06); } this.segs = q; }
    const out = []; let sum = 0; const d = new T.Vector3(), e = new T.Vector3();
    for (const n of to) { const [, a, b, r] = this.segs[n]; d.subVectors(b, a); e.subVectors(p, a); const h = clamp(e.dot(d) / d.lengthSq(), 0, 1), D = Math.max(0.01, e.addScaledVector(d, -h).length()) / r, w = Math.pow(D, -5); out.push([n, w]); }
    out.sort((a, b) => b[1] - a[1]); out.length = Math.min(4, out.length); for (const o of out) sum += o[1]; for (const o of out) o[1] /= sum; return out;
  }
  _pat(o, p, w) { let arm = 0; if (typeof o.to !== 'string') for (const q of w) if (/^(arm|fore)/.test(q[0])) arm += q[1]; return o.pat(p.x, p.y, p.z, arm); }
  _vert(p, n, o, C, C2, w = this._w(o.to, p), pat = o.pat ? this._pat(o, p, w) : -1) {
    this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); const s = o.surf || SURF.satin, tx = o.uv; this.surf.push(s[0], s[1], s[2]);
    if (o.tint) o.tint(p, C, n); this.col.push(C.r, C.g, C.b); this.col2.push(C2.r, C2.g, C2.b); this.pat.push(pat, o.seam ? o.seam(p.x, p.y, p.z, w) : 9, o.mode || 0); this.free.push(o.ao === false ? 1 : 0); this.tag.push(this.tagging ? this.tagN++ : 0);
    this.stuff.push(o.tex || 0, o.ts || 4, o.tb === undefined ? 0.6 : o.tb, typeof o.fold === 'function' ? o.fold(p, w, this) : o.fold || 0); this.uv.push(tx ? tx[0] : 0, tx ? tx[1] : 0);
    for (let i = 0; i < 4; i++) { this.si.push(w[i] ? this.b[w[i][0]] : 0); this.sw.push(w[i] ? w[i][1] : 0); }
  }
  /** shapes → smooth mesh. o: {color, color2, pat(x,y,z) > 0 where color2 shows (body coordinates), surf, h: detail in metres, to: joint | [joints] | fn(point), ghost: only shapes light and faces, no mesh, fine: thin or striped, keep it finer on weak TVs} */
  sculpt(shapes, o) {
    if (!o.tex && !o.ghost) o = Object.assign({}, o.surf === SURF.hair ? TEX.hair : o.surf === SURF.cloth ? TEX.cotton : o.surf === SURF.skin ? TEX.skin : o.surf === SURF.satin ? TEX.satin : {}, o); // cloth looks like cloth unless told otherwise
    const ps = [].concat(...shapes.map((s) => Array.isArray(s) ? [].concat(...s) : [s])), f = field(ps), h = (o.h || 0.04) * (LOW ? (o.fine ? 1.3 : o.to === 'head' ? 1.5 : o.h > 0.035 ? 1.75 : 1.6) : 1), lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3]; for (const p of ps) if (!p.cut) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p.lo[i]); hi[i] = Math.max(hi[i], p.hi[i]); }
    const g = { f, ps, lo, hi, to: o.to, i0: this.idx.length, i1: 0, v0: this.pos.length / 3 }; if (!o.noshade) this.groups.push(g); if (o.ghost) return g;
    const n = lo.map((v, i) => Math.ceil((hi[i] - v) / h) + (o.pat && !LOW ? 3 : 4)), X = n[0], Y = n[1], Z = n[2], O = lo.map((v, i) => (v + hi[i]) / 2 - (n[i] - 1) * h / 2), D = new Float32Array(X * Y * Z).fill(FAR), id = new Int32Array(X * Y * Z).fill(-1), sy = X, sz = X * Y, M = ps.length, E = new Float64Array(M); let mk = 0; for (const p of ps) mk = Math.max(mk, p.k);
    // Only space near the skin is measured, and there only against the shapes that can reach it: blocks of 4 grid points, then 2, then points.
    // all(…) measures every shape, reach(d, r) lists those that matter within r of that spot
    const all = (x, y, z, L) => { let d = 1e3; for (let i = 0; i < L.length; i++) { const p = L[i], e = p.f(x, y, z); E[i] = e; d = p.cut ? -smin(-d, e, p.k) : smin(d, e, p.k); } return d; };
    const reach = (d, r, L) => { const out = []; for (let i = 0; i < L.length; i++) { const p = L[i]; if (p.cut ? E[i] < r - d + p.k : E[i] < d + r + mk) out.push(p); } return out; };
    const B = 4, R4 = h * 2.6, R2 = h * 0.87; let near = [];
    for (let bz = 0; bz < Z; bz += B) for (let by = 0; by < Y; by += B) for (let bx = 0; bx < X; bx += B) {
      const d4 = all(O[0] + (bx + 1.5) * h, O[1] + (by + 1.5) * h, O[2] + (bz + 1.5) * h, ps), zz = Math.min(Z, bz + B), yy = Math.min(Y, by + B), xx = Math.min(X, bx + B); if (Math.abs(d4) > R4 * 2 + h * 2) { if (d4 < 0) for (let z = bz; z < zz; z++) for (let y = by; y < yy; y++) for (let x = bx; x < xx; x++) D[x + y * sy + z * sz] = -FAR; continue; }
      near = reach(d4, R4 * 3, ps);
      for (let cz = bz; cz < zz; cz += 2) for (let cy = by; cy < yy; cy += 2) for (let cx = bx; cx < xx; cx += 2) {
        const d2 = all(O[0] + (cx + 0.5) * h, O[1] + (cy + 0.5) * h, O[2] + (cz + 0.5) * h, near), far = Math.abs(d2) > R2 * 5 + h * 2, F = far ? null : reach(d2, R2 * 4, near), ze = Math.min(zz, cz + 2), ye = Math.min(yy, cy + 2), xe = Math.min(xx, cx + 2);
        for (let z = cz; z < ze; z++) for (let y = cy; y < ye; y++) for (let x = cx; x < xe; x++) D[x + y * sy + z * sz] = far ? (d2 < 0 ? -FAR : FAR) : blend(F, O[0] + x * h, O[1] + y * h, O[2] + z * h);
      }
    }
    if (o.opens) { this.tagging = true; if (!this.opening) this.opening = [this.tagN]; }
    const C = new T.Color(o.color), C2 = new T.Color(o.color2 || o.color), p = new T.Vector3(), N = new T.Vector3(), e = h * 0.2, cs = [0, 1, sy, 1 + sy, sz, 1 + sz, sy + sz, 1 + sy + sz], ed = [0, 1, 0, 2, 0, 4, 1, 3, 1, 5, 2, 3, 2, 6, 3, 7, 4, 5, 4, 6, 5, 7, 6, 7];
    const P = [], I0 = [], who = [], W = [], pt = []; let F = ps;
    const grad = () => { const x = p.x, y = p.y, z = p.z; N.set(blend(F, x + e, y, z) - blend(F, x - e, y, z), blend(F, x, y + e, z) - blend(F, x, y - e, z), blend(F, x, y, z + e) - blend(F, x, y, z - e)); const l = N.length() || 1; N.multiplyScalar(1 / l); return l / (2 * e); };
    for (let z = 0; z < Z - 1; z++) for (let y = 0; y < Y - 1; y++) for (let x = 0; x < X - 1; x++) {
      const i = x + y * sy + z * sz; if (D[i] === FAR || D[i] === -FAR) continue; let neg = 0; for (let c = 0; c < 8; c++) if (D[i + cs[c]] < 0) neg++; if (!neg || neg === 8) continue;
      let a = 0, b = 0, c = 0, m = 0; for (let k = 0; k < 24; k += 2) { const u = ed[k], v = ed[k + 1], du = D[i + cs[u]], dv = D[i + cs[v]]; if ((du < 0) === (dv < 0)) continue; const t = du / (du - dv); a += (u & 1) + ((v & 1) - (u & 1)) * t; b += ((u >> 1) & 1) + (((v >> 1) & 1) - ((u >> 1) & 1)) * t; c += (u >> 2) + ((v >> 2) - (u >> 2)) * t; m++; }
      p.set(O[0] + (x + a / m) * h, O[1] + (y + b / m) * h, O[2] + (z + c / m) * h); F = ps; let d = all(p.x, p.y, p.z, ps); F = reach(d, h * 4, ps); N.set(blend(F, p.x + e, p.y, p.z) - d, blend(F, p.x, p.y + e, p.z) - d, blend(F, p.x, p.y, p.z + e) - d); { const l = N.length() || 1, gl = Math.max(l / e, 0.4); N.multiplyScalar(1 / l); for (let s = 0; s < 2; s++) { if (s) d = blend(F, p.x, p.y, p.z); p.addScaledVector(N, -clamp(d / gl, -h * 0.6, h * 0.6)); } }
      id[i] = who.length; who.push(F); P.push(p.x, p.y, p.z); if (o.pat) { const w = this._w(o.to, p); W.push(w); pt.push(this._pat(o, p, w)); }
    }
    const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) I0.push(a, c, b, a, d, c); else I0.push(a, b, c, a, c, d); };
    for (let z = 1; z < Z - 1; z++) for (let y = 1; y < Y - 1; y++) for (let x = 1; x < X - 1; x++) { const i = x + y * sy + z * sz, v = D[i], d = v < 0; if (v === FAR || v === -FAR) continue; if (d !== D[i + 1] < 0) quad(id[i - sy - sz], id[i - sz], id[i], id[i - sy], !d); if (d !== D[i + sy] < 0) quad(id[i - 1 - sz], id[i - 1], id[i], id[i - sz], !d); if (d !== D[i + sz] < 0) quad(id[i - 1 - sy], id[i - sy], id[i], id[i - 1], !d); }
    const edge = h * (LOW ? 0.6 : 0.9), body = o.to !== 'head' && typeof o.to !== 'function' && o.h > 0.035, eps = o.lite || (body ? (o.pat ? 0.0095 : 0.017) : o.h > 0.035 && o.to !== 'head' ? 0.0095 : o.h < 0.028 && !LOW ? 0.006 : 0.0085), I = o.lite === 0 ? I0 : simplify(I0, P, 0, who.length, { eps: LOW ? clamp(eps * 2.6 * this.thrift, 0.008, 0.045) : eps, long: Math.max(LOW ? 0.3 : body ? 0.16 : 0.12, h * 3.4), keep: o.hold ? (a, b) => o.hold(P[a * 3], P[a * 3 + 1], P[a * 3 + 2]) || o.hold(P[b * 3], P[b * 3 + 1], P[b * 3 + 2]) : o.pat ? (a, b) => (pt[a] > -edge && pt[a] < edge) || (pt[b] > -edge && pt[b] < edge) : null });
    // points that survived get their normal, weights and colours
    const m = new Int32Array(who.length).fill(-1); for (const v of I) { if (m[v] < 0) { m[v] = this.pos.length / 3; p.set(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); F = who[v]; grad(); this._vert(p, N, o, C, C2, W[v], pt[v]); } this.idx.push(m[v]); }
    if (o.opens) this.tagging = false; if (Kit.stats) Kit.stats.push([o.h, o.to, I.length / 3]); g.i1 = this.idx.length; return g;
  }
  /** springy hair: the sculpture g drawn n more times, each a little further out, with only the tops of the coils left. Weak TVs keep the plain shape */
  shells(g, n, thick) {
    if (LOW) return this; if (!this.twin) this.twin = new Map(); const J = this.idx.slice(g.i0, g.i1), I = [], sunk = (v) => this.groups.some((q) => q !== g && q.i1 && q.to === 'head' && q.f(this.pos[v * 3], this.pos[v * 3 + 1], this.pos[v * 3 + 2]) < -0.006); for (let i = 0; i < J.length; i += 3) if (!(sunk(J[i]) && sunk(J[i + 1]) && sunk(J[i + 2]))) I.push(J[i], J[i + 1], J[i + 2]); for (let q = 1; q <= n; q++) { const m = new Map(), v = q / n; for (const i of I) { let k = m.get(i); if (k === undefined) { k = this.pos.length / 3; m.set(i, k); this.twin.set(k, i); const d = thick * v; for (let c = 0; c < 3; c++) this.pos.push(this.pos[i * 3 + c] + this.nor[i * 3 + c] * d); for (const [A, w] of [[this.nor, 3], [this.col, 3], [this.col2, 3], [this.surf, 3], [this.pat, 3], [this.uv, 2], [this.si, 4], [this.sw, 4], [this.free, 1], [this.tag, 1]]) for (let c = 0; c < w; c++) A.push(A[i * w + c]); this.stuff.push(this.stuff[i * 4], this.stuff[i * 4 + 1], this.stuff[i * 4 + 2], 0.12 + 0.72 * v); } this.idx.push(k); } } return this;
  }
  /** options for a sculpture in which the mouth will open: at height y, half as wide as w */
  opens(y, w) { const c = this.pt('head', [0, y, 0]), R = w * 1.35; return { opens: true, mode: 0.25, color2: '#4e0c1a', pat: () => -1, hold: (X, Y, Z) => Z > c.z && Math.abs(X - c.x) < R && Y < c.y + w * 0.6 && Y > c.y - w * 1.25 }; }
  /** any three.js geometry, placed in joint coordinates */
  geo(G, o) {
    const m = new T.Matrix4().multiplyMatrices(this.list[this.b[o.on || o.to]].matrixWorld, new T.Matrix4().compose(V(o.at || [0, 0, 0]), new T.Quaternion().setFromEuler(new T.Euler(...(o.rot || [0, 0, 0]))), V(o.scale || [1, 1, 1]))), nm = new T.Matrix3().getNormalMatrix(m), P = G.attributes.position, Q = G.attributes.normal, U = G.attributes.uv, s = this.pos.length / 3, C = new T.Color(o.color), C2 = new T.Color(o.color2 || o.color), p = new T.Vector3(), n = new T.Vector3();
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(Q, i).applyMatrix3(nm).normalize(); if (o.strand) o.uv = [U.getY(i) * o.strand[0], U.getX(i) * o.strand[1]]; if (o.tint) C.set(o.color); this._vert(p, n, o, C, C2); }
    const I = G.index, c = I ? I.count : P.count; for (let i = 0; i < c; i++) this.idx.push(s + (I ? I.getX(i) : i)); G.dispose(); return this;
  }
  ball(j, at, r, color, surf = SURF.gloss, o = {}) { const R = typeof r === 'number' ? r : Math.max(r[0], r[1], r[2]), sm = R < 0.03 && !o.big; return this.geo(new T.SphereGeometry(1, few(sm ? Math.min(8, o.seg || 8) : o.seg || 12, sm ? 5 : 7), few(sm ? Math.min(5, o.seg2 || 5) : o.seg2 || 8, sm ? 3 : 5)), Object.assign({ to: j, at, scale: typeof r === 'number' ? [r, r, r] : r, color, surf }, o)); }
  /** smooth tube through points (joint coordinates of o.to or o.on). r = radius or [radii] */
  tube(pts, r, o) {
    const seg = o.round ? (LOW ? 4 : 5) : few(o.seg || 12, 2, 0.55), rad = few(o.rad || 6, 3), curve = new T.CatmullRomCurve3(pts.map(V), !!o.closed), G = (curve.arcLengthDivisions = 48, new T.TubeGeometry(curve, seg, 1, rad, !!o.closed)), P = G.attributes.position, N = G.attributes.normal, c = new T.Vector3();
    const e = o.round ? Math.min(0.45, r[r.length - 1] / curve.getLength()) : 0, us = o.round ? (LOW ? [0, 0.45, 1 - e, 1 - e * 0.35, 1] : [0, 0.45, 1 - e, 1 - e * 0.55, 1 - e * 0.18, 1]) : null;
    for (let i = 0; i <= seg; i++) { const U = us ? us[i] : i / seg; curve.getPointAt(U, c); const u = U * ((Array.isArray(r) ? r.length : 1) - 1), a = Math.floor(u), R = Array.isArray(r) ? lerp(r[a], r[Math.min(a + 1, r.length - 1)], u - a) : r, cap = us && i > 2 ? Math.sqrt(Math.max(0.0001, 1 - Math.pow(1 - (1 - U) / e, 2))) : 1; for (let j = 0; j <= rad; j++) { const q = i * (rad + 1) + j; P.setXYZ(q, c.x + N.getX(q) * R * cap, c.y + N.getY(q) * R * cap, c.z + N.getZ(q) * R * cap); if (us && i > 2) { const t = curve.getTangentAt(U), k = Math.sqrt(Math.max(0, 1 - cap * cap)); N.setXYZ(q, N.getX(q) * cap + t.x * k, N.getY(q) * cap + t.y * k, N.getZ(q) * cap + t.z * k); } } }
    return this.geo(G, o);
  }
  /** belt, cuff, headband: an elliptic ring with an oval section, open on the inside where nobody can look (thin hoops are whole). t = thickness, o.tall = height/thickness */
  band(j, c, rx, rz, t, o) {
    const seg = few(o.seg || (rx < 0.09 ? 14 : 20), 8), hoop = t < 0.016 || o.whole, half = hoop ? 0 : 1.95, rad = few(o.rad || (hoop ? 6 : 4), hoop ? 4 : 3), P = [], N = [], I = [], a = t, b = t * (o.tall || 1); for (let i = 0; i <= seg; i++) { const u = i / seg * TWO, cu = Math.cos(u), su = Math.sin(u), nl = Math.hypot(cu / rx, su / rz), nx = cu / rx / nl, nz = su / rz / nl, wv = o.wave ? o.wave(u) : 0; for (let k = 0; k <= rad; k++) { const v = half ? lerp(-half, half, k / rad) : k / rad * TWO, x = Math.cos(v) * a, y = Math.sin(v) * b, n = Math.hypot(Math.cos(v) / a, Math.sin(v) / b); P.push(cu * rx + nx * x, y + wv, su * rz + nz * x); N.push(nx * Math.cos(v) / a / n, Math.sin(v) / b / n, nz * Math.cos(v) / a / n); } }
    for (let i = 0; i < seg; i++) for (let k = 0; k < rad; k++) { const q = i * (rad + 1) + k, w = q + rad + 1; I.push(q, q + 1, w, q + 1, w + 1, w); } return this._raw(P, N, I, Object.assign({ to: j, on: j, at: c }, o));
  }
  _raw(P, N, I, o) { const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(I); if (N) G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); else G.computeVertexNormals(); return this.geo(G, o); }
  /** turned shape: profile [[radius, y]…] from bottom centre round to top centre. sz: depth/width, wave(angle, r, y) lifts it, rough edges stay crisp where points are doubled */
  lathe(j, prof, o) {
    const seg = few(o.seg || 24, 9), P = [], I = [], n = prof.length; for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) { const u = k / seg * TWO, [r, y] = prof[i]; P.push(Math.sin(u) * r, y + (o.wave ? o.wave(u, r, y) : 0), Math.cos(u) * r * (o.sz || 1)); }
    for (let i = 0; i + 1 < n; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; I.push(a, b, b + seg, a, b + seg, a + seg); } return this._raw(P, null, I, Object.assign({ to: j, on: j }, o));
  }
  /** cloth: fn(u, v) → [x, y, z] in joint coordinates, u and v 0-1; o.color outside, o.lining inside, o.t thickness */
  sheet(j, fn, nu, nv, o) {
    nu = few(nu, 4); nv = few(nv, 2);
    const P = [], I = [], J2 = []; for (let i = 0; i <= nv; i++) for (let k = 0; k <= nu; k++) P.push(...fn(k / nu, i / nv)); for (let i = 0; i < nv; i++) for (let k = 0; k < nu; k++) { const a = i * (nu + 1) + k, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); J2.push(a, a + 1, b, a + 1, b + 1, b); }
    const q = Object.assign({ to: j, on: j }, o); this._raw(P, null, I, q); return this._raw(P, null, J2, Object.assign({}, q, { color: o.lining || o.color }));
  }
  /** stiff cloth with thickness and soft edges: fn(u, v) as for sheet, t metres thick, bulging a little in the middle */
  slab(j, fn, nu, nv, t, o) {
    nu = few(nu, 3); nv = few(nv, 2); const P = [], I = [], W = nu + 1, Hh = nv + 1, A = [], g = (i, k) => A[Math.max(0, Math.min(nv, i)) * W + Math.max(0, Math.min(nu, k))]; for (let i = 0; i < Hh; i++) for (let k = 0; k < W; k++) A.push(V(fn(k / nu, i / nv)));
    const n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), sg = o.flip ? -1 : 1; for (const f of [1, -1]) for (let i = 0; i < Hh; i++) for (let k = 0; k < W; k++) { a.subVectors(g(i, k + 1), g(i, k - 1)); b.subVectors(g(i + 1, k), g(i - 1, k)); n.crossVectors(b, a).normalize(); const e = i === 0 || k === 0 || i === nv || k === nu ? 0.35 : 1, c = g(i, k), d = t * 0.5 * e * f * sg; P.push(c.x + n.x * d, c.y + n.y * d, c.z + n.z * d); }
    const M = W * Hh, q = (x, y, z, w, f) => { if (f) I.push(x, y, z, x, z, w); else I.push(x, z, y, x, w, z); }; for (let i = 0; i < nv; i++) for (let k = 0; k < nu; k++) { const x = i * W + k; q(x, x + W, x + W + 1, x + 1, sg > 0); q(M + x, M + x + W, M + x + W + 1, M + x + 1, sg < 0); }
    for (let k = 0; k < nu; k++) { q(k, k + 1, M + k + 1, M + k, sg > 0); const x = nv * W + k; q(x, x + 1, M + x + 1, M + x, sg < 0); } for (let i = 0; i < nv; i++) { const x = i * W; q(x, x + W, M + x + W, M + x, sg < 0); q(x + nu, x + nu + W, M + x + nu + W, M + x + nu, sg > 0); }
    return this._raw(P, null, I, Object.assign({ to: j, on: j }, o));
  }
  /** chunky star (or any outline) with bevelled edges */
  badge(j, at, pts, depth, o) { const sh = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); const G = new T.ExtrudeGeometry(sh, LOW ? { depth: depth * 2, bevelEnabled: false, curveSegments: 1 } : { depth, bevelEnabled: true, bevelSize: depth * 0.5, bevelThickness: depth * 0.5, bevelSegments: 2, curveSegments: 1 }); if (LOW) G.translate(0, 0, -depth * 0.5); return this.geo(G, Object.assign({ to: j, on: j, at }, o)); }
  /** the point of surface g seen from c in direction d, all in coordinates of joint j, lifted off by up */
  over(g, j, c, d, up = 0) { const a = this.pt(j, c), l = Math.hypot(d[0], d[1], d[2]), u = [d[0] / l, d[1] / l, d[2] / l]; let t = 0.9; for (let i = 0; i < 40; i++) { const q = g.f(a.x + u[0] * t, a.y + u[1] * t, a.z + u[2] * t); if (q < 0.0006) break; t -= q * 0.8; if (t < 0) { t = 0; break; } } t += up; return [c[0] + u[0] * t, c[1] + u[1] * t, c[2] + u[2] * t]; }
  /** a lock of hair: pts in joint coordinates, r = [radii]; strands run along it. o.flat squeezes nothing, o.pt = false leaves the end blunt */
  hair(j, pts, r, o) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); return this.tube(pts, o.pt === false ? r : r.concat(0.001), Object.assign({ to: j, on: j, surf: SURF.hair, seg: 7, rad: 6, mode: 1, tex: LAYER.hair, tb: 0.85, strand: [Math.max(1, Math.round(Math.max(...r) * 45)), L / 0.34] }, o)); }
  /** a lock that tapers to a clean point: hair spikes, plaits, moustache ends */
  spike(j, pts, r, o) { if (!LOW && (!o.surf || o.surf === SURF.hair)) return this.hair(j, pts, r, Object.assign({ on: j, seg: 6, rad: 6 }, o)); return this.tube(pts, r.concat(0.001), Object.assign({ to: j, on: j, surf: SURF.hair, seg: 5, rad: 5 }, o)); }
  /** joint-space z of a sculpted surface at x, y, seen from the front (back: true from behind) */
  front(g, j, x, y, back) { const p = this.pt(j, [x, y, 0]), s = back ? -1 : 1; let z = s > 0 ? g.hi[2] + 0.05 : g.lo[2] - 0.05; const z0 = z; for (let i = 0; i < 40; i++) { const d = g.f(p.x, p.y, z); if (d < 0.0006) break; z -= s * d * 0.8; if (Math.abs(z - z0) > 1.2) { z = p.z; break; } } return z - p.z; }
  /** flat shape laid on a surface like a print: pts = outline [[x, y]…] around c, both in joint coordinates */
  print(g, j, pts, c, o) {
    const rings = LOW ? Math.min(o.rings || 3, 2) : o.rings || 3, n = pts.length, lift = o.lift || 0.004, P = [], I = [], z = (x, y) => this.front(g, j, x, y, o.back) + (o.back ? -lift : lift); P.push(c[0], c[1], z(c[0], c[1]));
    for (let r = 1; r <= rings; r++) for (const q of pts) { const x = lerp(c[0], q[0], r / rings), y = lerp(c[1], q[1], r / rings); P.push(x, y, z(x, y)); }
    const v = (r, i) => (r ? 1 + (r - 1) * n + (i % n) : 0); for (let r = 0; r < rings; r++) for (let i = 0; i < n; i++) { if (r) I.push(v(r, i), v(r + 1, i), v(r + 1, i + 1), v(r, i), v(r + 1, i + 1), v(r, i + 1)); else I.push(0, v(1, i), v(1, i + 1)); }
    let ar = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; } if ((ar < 0) !== !!o.back) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); { const N = G.attributes.normal, q = this.pt(j, [0, 0, 0]), e = 0.006, v = new T.Vector3(); for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3] + q.x, y = P[i * 3 + 1] + q.y, z = P[i * 3 + 2] + q.z; v.set(g.f(x + e, y, z) - g.f(x - e, y, z), g.f(x, y + e, z) - g.f(x, y - e, z), g.f(x, y, z + e) - g.f(x, y, z - e)).normalize(); if (v.lengthSq() > 0.5) N.setXYZ(i, v.x, v.y, v.z); } } if (o.fade) { const C = new T.Color(o.color), E2 = new T.Color(o.fade), c0 = this.col.length; this._onto(G, j, o); for (let i = 0; i < P.length / 3; i++) { const r = i ? Math.ceil(i / n) / rings : 0, q = 1 - r * r * (3 - 2 * r); this.col[c0 + i * 3] = lerp(E2.r, C.r, q); this.col[c0 + i * 3 + 1] = lerp(E2.g, C.g, q); this.col[c0 + i * 3 + 2] = lerp(E2.b, C.b, q); } return this; }
    return this._onto(G, j, o);
  }
  _onto(G, j, o) { const to = o.to || j; if (typeof to !== 'string' || to === j) return this.geo(G, Object.assign({}, o, { to, on: j })); return this.geo(G, Object.assign({}, o, { to: () => [[to, 1]], on: j })); }
  /** line drawn on a surface */
  stroke(g, j, pts, r, o) { const l = o.lift || 0; return this._tubeOn(pts.map(([x, y]) => [x, y, this.front(g, j, x, y, o.back) + l]), r, j, o); }
  _tubeOn(p, r, j, o) { const to = o.to || j; return this.tube(p, r, Object.assign({}, o, { to: typeof to === 'string' ? () => [[to, 1]] : to, on: j })); }

  /** eyes, brows and mouth on the head g (from head(), or any sculpted group). All sizes in head coordinates. See people-face.js */
  face(g, o) { const p = this.pending; this.pending = null; this.f = makeFace(this, g, o, p); if (this.nostrils) for (const x of [1, -1]) { const [a, b, c, r] = this.nostrils; this.ball('head', [x * a, b, c], [r, r * 0.62, r], '#' + new T.Color(o.skin).multiplyScalar(0.3).getHexString(), SURF.matte, { big: true, seg: 7, seg2: 5, ao: false }); } return this; }

  /** forget points no triangle uses any more */
  _compact() {
    const n = this.pos.length / 3, m = new Int32Array(n).fill(-1), I = this.idx; let c = 0; for (let i = 0; i < I.length; i++) { const v = I[i]; if (m[v] < 0) m[v] = c++; I[i] = m[v]; }
    for (const [k, w] of [['pos', 3], ['nor', 3], ['col', 3], ['col2', 3], ['surf', 3], ['pat', 3], ['stuff', 4], ['uv', 2], ['tag', 1], ['free', 1], ['si', 4], ['sw', 4]]) { const a = this[k], b = new Float32Array(c * w); for (let v = 0; v < n; v++) if (m[v] >= 0) for (let q = 0; q < w; q++) b[m[v] * w + q] = a[v * w + q]; this[k] = b; }
    this.like = new Int32Array(c).fill(-1); if (this.twin) this.twin.forEach((b, a) => { if (m[a] >= 0 && m[b] >= 0 && m[b] < m[a]) this.like[m[a]] = m[b]; });
  }
  /** the finished body: {root, joints, rest, face(mood), talk(on), update, dispose} */
  finish(o = {}) {
    // soft contact shadows baked into the colours: brim over face, chin over collar, arm over chest
    // drop what can never be seen: skull inside a hat, hair inside a helmet
    const gs = this.groups, gone = new Set(), inside = (q, a) => { const x = this.pos[a * 3], y = this.pos[a * 3 + 1], z = this.pos[a * 3 + 2]; return x > q.lo[0] && x < q.hi[0] && y > q.lo[1] && y < q.hi[1] && z > q.lo[2] && z < q.hi[2] && q.f(x, y, z) < -0.014; };
    for (const g of gs) { if (g.to !== 'head' || !g.i1) continue; for (let i = g.i0; i < g.i1; i += 3) for (const q of gs) { if (q === g || !q.i1 || q.to !== 'head' && typeof q.to !== 'function') continue; if (inside(q, this.idx[i]) && inside(q, this.idx[i + 1]) && inside(q, this.idx[i + 2])) { gone.add(i); break; } } }
    // and hips deep inside a skirt or a jacket. Only where both sides hang on the trunk, so no pose can show the hole
    const trunk = ['hips', 'spine', 'chest'].map((n) => this.b[n]), stay = (v) => { let w = 0; for (let q = 0; q < 4; q++) if (trunk.indexOf(this.si[v * 4 + q]) >= 0) w += this.sw[v * 4 + q]; return w > 0.8; }, deep = (g, v) => g.f(this.pos[v * 3], this.pos[v * 3 + 1], this.pos[v * 3 + 2]) < -0.03;
    const cl = gs.filter((g) => g.i1 && (g.to === 'chest' || Array.isArray(g.to) && g.to.some((n) => n === 'hips' || n === 'chest'))); for (const g of cl) for (let i = g.i0; i < g.i1; i += 3) { const a = this.idx[i], b = this.idx[i + 1], c = this.idx[i + 2]; if (stay(a) && stay(b) && stay(c)) for (const q of cl) if (q !== g && deep(q, a) && deep(q, b) && deep(q, c)) { gone.add(i); break; } }
    if (gone.size) { const I = []; for (let i = 0; i < this.idx.length; i += 3) if (!gone.has(i)) I.push(this.idx[i], this.idx[i + 1], this.idx[i + 2]); this.idx = I; } this._compact();
    const N = this.pos.length / 3, act = [], shade = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      if (this.free[i]) continue; const a = i * 3, tw = this.like[i]; let k = 1; if (tw >= 0) k = shade[tw]; else { const x = this.pos[a], y = this.pos[a + 1], z = this.pos[a + 2], nx = this.nor[a], ny = this.nor[a + 1], nz = this.nor[a + 2]; let d1 = 0.035, d2 = 0.1;
      for (const g of gs) { const R = 0.2; if (x < g.lo[0] - R || x > g.hi[0] + R || y < g.lo[1] - R || y > g.hi[1] + R || z < g.lo[2] - R || z > g.hi[2] + R) continue; act.length = 0; for (const p of g.ps) { const r = R + p.k; if (x > p.lo[0] - r && x < p.hi[0] + r && y > p.lo[1] - r && y < p.hi[1] + r && z > p.lo[2] - r && z < p.hi[2] + r) act.push(p); } if (!act.length) continue; d1 = Math.min(d1, blend(act, x + nx * 0.035, y + ny * 0.035, z + nz * 0.035)); d2 = Math.min(d2, blend(act, x + nx * 0.1, y + ny * 0.1, z + nz * 0.1)); }
      k = shade[i] = lerp(0.3, 1, 0.45 * clamp(d1 / 0.035, 0, 1) + 0.55 * clamp(d2 / 0.1, 0, 1)); }
      const kr = lerp(k, 1, 0.12), kb = lerp(k, 1, 0.1), c = this.col, e = this.col2; c[a] *= kr; c[a + 1] *= k; c[a + 2] *= kb; e[a] *= kr; e[a + 1] *= k; e[a + 2] *= kb;
    }
    const G = new T.BufferGeometry(), A = (n, d, s) => G.setAttribute(n, new T.Float32BufferAttribute(d, s)); A('position', this.pos, 3); A('normal', this.nor, 3); A('color', this.col, 3); A('col2', this.col2, 3); A('surf', this.surf, 3); A('pat', this.pat, 3); A('stuff', this.stuff, 4); A('uv', this.uv, 2); G.setAttribute('skinIndex', new T.Uint8BufferAttribute(this.si, 4)); A('skinWeight', this.sw, 4); const full = this.idx.length, dim = rough(this.idx, this.pos, 0.1, (v) => this.si[v * 4]); G.setIndex(this.idx.concat(dim)); G.setDrawRange(0, full);
    const J = this.J, root = this.rig.root, sk = new T.Skeleton(this.list), mesh = new T.SkinnedMesh(G, peopleMaterial()); root.add(mesh); root.updateMatrixWorld(true); mesh.bind(sk, mesh.matrixWorld); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.onBeforeShadow = () => G.setDrawRange(full, dim.length); mesh.onAfterShadow = () => G.setDrawRange(0, full); J.armL.rotation.z = J.armR.rotation.z = 0; J.head.scale.setScalar(this.big); // caricature: a big head
    J.stance = new T.Group(); this.rig.rest.stance = new T.Vector3(); const Q1 = new T.Quaternion(), E1 = new T.Euler(), own = o.stance, sp0 = Math.random() * 9; let sw = 0; const add = (n, x = 0, y = 0, z = 0) => J[n].quaternion.multiply(Q1.setFromEuler(E1.set(x * sw, y * sw, z * sw))); add.move = (n, x, y, z) => { J[n].position.x += x * sw; J[n].position.y += y * sw; J[n].position.z += z * sw; };
    const F = this.f, S = this.springs; let talking = false, where = null;
    // the points of the living face, wherever they ended up; only their stretch of the buffers is sent again
    let from = 1e9, till = -1; if (F) { where = new Int32Array(this.tagN).fill(-1); for (let v = 0; v < N; v++) if (this.tag[v]) { where[this.tag[v]] = v; from = Math.min(from, v); till = Math.max(till, v); } for (const n of ['position', 'normal', 'stuff', 'pat']) G.attributes[n].setUsage(T.DynamicDrawUsage); }
    const send = () => { for (const n of ['position', 'normal', 'pat']) { const a = G.attributes[n]; a.clearUpdateRanges(); a.addUpdateRange(from * 3, (till - from + 1) * 3); a.needsUpdate = true; } };
    const tip = new T.Vector3(), q = new T.Quaternion(), v = new T.Vector3();
    const body = { root, joints: J, rest: this.rig.rest, mesh, tris: full / 3, shadowTris: dim.length / 3, free: false, gesture: o.gesture || null, // gesture: hands that stay expressive when the set wants them on a podium
      bones: this.b, list: this.list,
      face(m) { if (F) F.set(m); }, talk(on) { talking = body.talking = !!on; },
      update(dt, t) {
        dt = Math.min(dt, 0.1); sw = clamp(J.stance.position.x, 0, 1); if (own && sw > 0.01) own(t + sp0, add, talking);
        if (F && F.update(dt, t, talking, G, where)) send();
        for (const s of S) { const g = s.g; g.parent.matrixWorld.decompose(v, q, tip); tip.copy(g.position).add(v.set(0, s.len, 0)).applyMatrix4(g.parent.matrixWorld); if (!s.p || s.p.distanceTo(tip) > 0.7) { s.p = tip.clone(); s.v.set(0, 0, 0); } const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) { v.subVectors(tip, s.p); s.v.addScaledVector(v, s.k * h).multiplyScalar(Math.exp(-s.c * h)); s.p.addScaledVector(s.v, h); } v.subVectors(s.p, tip).applyQuaternion(q.invert()).multiplyScalar(1 / s.len); g.rotation.set(s.r0.x + clamp(v.z, -s.max, s.max), s.r0.y, s.r0.z - clamp(v.x, -s.max, s.max)); }
        if (o.update) o.update(dt, t, body);
      },
      dispose() { G.dispose(); sk.dispose(); body.free = true; }, // the graphics memory goes, the sculpture stays for next time
    };
    if (F) { F.update(0, 0, false, G, where, true); send(); body.update(0, 0); } return body;
  }
}

/** five-pointed star outline */
export const star = (x, y, r, inner = 0.5, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * inner : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return p; };
export const oval = (x, y, a, b = a, n = 14) => { const p = []; for (let i = 0; i < n; i++) p.push([x + Math.cos(i / n * TWO) * a, y + Math.sin(i / n * TWO) * b]); return p; };
