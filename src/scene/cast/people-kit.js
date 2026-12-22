// Sculpting kit for the studio cast. Forms are blended signed-distance shapes turned into smooth meshes, so heads, hair and clothes flow
// instead of looking like balls stuck together. A whole person is ONE skinned mesh (one draw call) on the shared rig, face included.
//   const k = new Kit(proportions); k.sculpt([k.ell('head', [0,.3,0], [.27,.26,.25]), …], {color, h: .035, to: 'head'}); k.face({…}); return k.finish();
// Points are in joint coordinates. Arms are sculpted 35 degrees out from the body and hang down when worn.
import * as T from '../vendor/three.js';
import { makeRig } from '../rig.js';
import { simplify, rough } from './people-lite.js';

const V = (a) => new T.Vector3(a[0], a[1], a[2]), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
/** surface kinds: [roughness, metalness, glow]; glow 2 = sequins */
export const SURF = { skin: [0.6, 0, 0.1], cloth: [0.94, 0, 0], satin: [0.5, 0, 0], gloss: [0.2, 0, 0], hair: [0.7, 0, 0], metal: [0.25, 0.6, 0.12], eye: [0.12, 0, 0.12], light: [0.5, 0, 0.9], sequin: [0.35, 0.25, 2], matte: [0.95, 0, 0] };

// weak TVs (?gfx=low, or a smart TV's own browser) get the same people from about a third of the triangles; same test as tribe.js
const q0 = typeof location === 'undefined' ? '' : location.search, gfx = (/[?&]gfx=(\w+)/.exec(q0) || [])[1], tv = typeof navigator !== 'undefined' && /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast/i.test(navigator.userAgent);
export const LOW = gfx === 'low' || (gfx !== 'high' && tv);
/** detail for this TV: n segments, never under min */
const few = (n, min, k = 0.6) => LOW ? Math.min(n, Math.max(min, Math.round(n * k))) : n;

let MAT = null;
/** one material for everybody. Extra vertex data: surf = roughness, metalness, glow; col2 + pat = second colour with a sharp edge */
export function peopleMaterial() {
  if (MAT) return MAT; const m = (MAT = new T.MeshStandardMaterial({ vertexColors: true })); m.userData.shared = true;
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec3 surf; attribute vec3 col2; attribute float pat; varying vec3 vSurf; varying vec3 vCol2; varying float vPat; varying vec3 vBind;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = surf; vCol2 = col2; vPat = pat; vBind = position;');
    s.fragmentShader = `varying vec3 vSurf; varying vec3 vCol2; varying float vPat; varying vec3 vBind;
vec3 pHash(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float w = max(fwidth(vPat), .0005); diffuseColor.rgb = mix(diffuseColor.rgb, vCol2, smoothstep(-w, w, vPat)); }')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurf.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.y;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 vd = normalize(vViewPosition); float g = vSurf.z;
  if (g > 1.5) { vec3 c = pHash(floor(vBind * 84.) + 7.) - .5; vec3 q = normalize(normal + c * 1.1); float a = pow(max(dot(q, normalize(vec3(.35,.75,.75))), 0.), 14.); totalEmissiveRadiance += diffuseColor.rgb * a * 1.5 + vec3(1.,.95,.8) * pow(a, 5.) * .8; normal = normalize(normal + c * .35); g = 0.; }
  float soft = smoothstep(.85, .93, vSurf.x); if (soft > 0.) { vec3 p = vBind * 85.; vec3 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u); float n = mix(mix(pHash(i).x, pHash(i + vec3(1,0,0)).x, u.x), mix(pHash(i + vec3(0,1,0)).x, pHash(i + vec3(1,1,0)).x, u.x), u.y); diffuseColor.rgb *= 1. + soft * (n - .5) * .13; }
  float rim = (1. - .55 * soft) * pow(1. - clamp(dot(normal, vd), 0., 1.), 3.) * (.35 + .65 * clamp(normal.y * .7 + .5, 0., 1.));
  totalEmissiveRadiance += diffuseColor.rgb * g + (diffuseColor.rgb * .55 + .05) * rim; }`);
  };
  return m;
}

const smin = (a, b, k) => { if (k <= 0) return a < b ? a : b; const h = Math.max(k - Math.abs(a - b), 0) / k; return (a < b ? a : b) - h * h * k * 0.25; };
/** distance to a group of shapes */
const blend = (ps, x, y, z) => { let d = 1e3; for (let i = 0; i < ps.length; i++) { const p = ps[i], e = p.f(x, y, z); d = p.cut ? -smin(-d, e, p.k) : smin(d, e, p.k); } return d; }, field = (ps) => (x, y, z) => blend(ps, x, y, z), FAR = 1000;

const MOODS = { // lid = closed 0-1, low = lower lid, bl/br = brow [height, tilt] (tilt + = angry), eye = [x, y], pupil size, mouth
  idle: { t: 0.1, lid: 0.04, low: 0, bl: [0.01, -0.08], br: [0.016, -0.08], eye: [0, 0], p: 0.92, m: 'smile' }, happy: { t: 0.12, lid: 0, low: 0.16, bl: [0.032, -0.05], br: [0.032, -0.05], eye: [0, 0.05], p: 1, m: 'grin' },
  sad: { t: 0.34, lid: 0.24, low: 0, bl: [0.014, -0.42], br: [0.014, -0.42], eye: [0, -0.28], p: 1, m: 'frown' }, shock: { t: 0, lid: -0.12, low: -0.2, bl: [0.055, -0.12], br: [0.055, -0.12], eye: [0, 0], p: 0.62, m: 'oh' },
  think: { t: 0.05, lid: 0.06, low: 0.12, bl: [0.045, -0.1], br: [-0.018, 0.16], eye: [0.42, 0.36], p: 0.95, m: 'skew' }, sleep: { t: 0.05, lid: 1, low: 0, bl: [-0.008, -0.12], br: [-0.008, -0.12], eye: [0, 0], p: 1, m: 'ooh' },
  angry: { t: -0.4, lid: 0.2, low: 0.25, bl: [-0.026, 0.45], br: [-0.026, 0.45], eye: [0, -0.05], p: 0.8, m: 'grit' }, dizzy: { t: 0.1, lid: 0.1, low: 0, bl: [0.03, -0.25], br: [-0.005, 0.1], eye: [0, 0], p: 0.6, m: 'wobble', spin: 1 },
  smug: { t: 0.02, lid: 0.34, low: 0.28, bl: [0.05, -0.06], br: [-0.014, 0.12], eye: [0.25, 0], p: 1, m: 'smirk' },
};
MOODS.out = MOODS.dizzy;
const TWO = Math.PI * 2;

export class Kit {
  /** o: {leg, arm segment lengths, sh: shoulder x, shY, hipw, spine, chest, neck heights, headY, joints: more overrides} */
  constructor(o = {}) {
    const leg = o.leg || 0.25, arm = o.arm || 0.25, sh = o.sh || 0.22, hw = o.hipw || 0.105, sy = o.shY === undefined ? 0.13 : o.shY;
    this.rig = makeRig(Object.assign({ hips: [0, leg * 2 + 0.07, 0], chest: [0, o.spine || 0.2, 0], neck: [0, o.neck || 0.19, 0], head: [0, o.headY || 0.05, 0], armL: [sh, sy, 0], armR: [-sh, sy, 0], foreL: [0, -arm, 0], foreR: [0, -arm, 0], handL: [0, -arm, 0], handR: [0, -arm, 0],
      legL: [hw, -0.02, 0], legR: [-hw, -0.02, 0], shinL: [0, -leg, 0], shinR: [0, -leg, 0], footL: [0, -leg, 0], footR: [0, -leg, 0] }, o.joints));
    const J = (this.J = this.rig.joints); J.armL.rotation.z = 0.62; J.armR.rotation.z = -0.62; this.rig.root.updateMatrixWorld(true);
    this.b = {}; this.list = []; for (const n in J) this._reg(n, J[n]); this.pos = []; this.nor = []; this.col = []; this.col2 = []; this.surf = []; this.pat = []; this.si = []; this.sw = []; this.idx = []; this.groups = []; this.springs = []; this.free = []; this.thrift = o.thrift || 1; this.big = o.big || 1.22;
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
    this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); const s = o.surf || SURF.satin; this.surf.push(s[0], s[1], s[2]);
    this.col.push(C.r, C.g, C.b); this.col2.push(C2.r, C2.g, C2.b); this.pat.push(pat); this.free.push(o.ao === false ? 1 : 0);
    for (let i = 0; i < 4; i++) { this.si.push(w[i] ? this.b[w[i][0]] : 0); this.sw.push(w[i] ? w[i][1] : 0); }
  }
  /** shapes → smooth mesh. o: {color, color2, pat(x,y,z) > 0 where color2 shows (body coordinates), surf, h: detail in metres, to: joint | [joints] | fn(point), ghost: only shapes light and faces, no mesh, fine: thin or striped, keep it finer on weak TVs} */
  sculpt(shapes, o) {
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
    const edge = h * (LOW ? 0.6 : 0.9), body = o.to !== 'head' && typeof o.to !== 'function' && o.h > 0.035, eps = o.lite || (body ? (o.pat ? 0.0095 : 0.017) : o.h > 0.035 && o.to !== 'head' ? 0.0095 : o.h < 0.028 && !LOW ? 0.006 : 0.0085), I = o.lite === 0 ? I0 : simplify(I0, P, 0, who.length, { eps: LOW ? clamp(eps * 2.6 * this.thrift, 0.008, 0.045) : eps, long: Math.max(LOW ? 0.3 : body ? 0.16 : 0.12, h * 3.4), keep: o.pat ? (a, b) => (pt[a] > -edge && pt[a] < edge) || (pt[b] > -edge && pt[b] < edge) : null });
    // points that survived get their normal, weights and colours
    const m = new Int32Array(who.length).fill(-1); for (const v of I) { if (m[v] < 0) { m[v] = this.pos.length / 3; p.set(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); F = who[v]; grad(); this._vert(p, N, o, C, C2, W[v], pt[v]); } this.idx.push(m[v]); }
    if (Kit.stats) Kit.stats.push([o.h, o.to, I.length / 3]); g.i1 = this.idx.length; return g;
  }
  /** any three.js geometry, placed in joint coordinates */
  geo(G, o) {
    const m = new T.Matrix4().multiplyMatrices(this.list[this.b[o.on || o.to]].matrixWorld, new T.Matrix4().compose(V(o.at || [0, 0, 0]), new T.Quaternion().setFromEuler(new T.Euler(...(o.rot || [0, 0, 0]))), V(o.scale || [1, 1, 1]))), nm = new T.Matrix3().getNormalMatrix(m), P = G.attributes.position, Q = G.attributes.normal, s = this.pos.length / 3, C = new T.Color(o.color), C2 = new T.Color(o.color2 || o.color), p = new T.Vector3(), n = new T.Vector3();
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(Q, i).applyMatrix3(nm).normalize(); this._vert(p, n, o, C, C2); }
    const I = G.index, c = I ? I.count : P.count; for (let i = 0; i < c; i++) this.idx.push(s + (I ? I.getX(i) : i)); G.dispose(); return this;
  }
  ball(j, at, r, color, surf = SURF.gloss, o = {}) { const R = typeof r === 'number' ? r : Math.max(r[0], r[1], r[2]), sm = R < 0.03; return this.geo(new T.SphereGeometry(1, few(sm ? Math.min(8, o.seg || 8) : o.seg || 12, sm ? 5 : 7), few(sm ? Math.min(5, o.seg2 || 5) : o.seg2 || 8, sm ? 3 : 5)), Object.assign({ to: j, at, scale: typeof r === 'number' ? [r, r, r] : r, color, surf }, o)); }
  /** smooth tube through points (joint coordinates of o.to or o.on). r = radius or [radii] */
  tube(pts, r, o) {
    const seg = o.round ? (LOW ? 4 : 5) : few(o.seg || 12, 2, 0.55), rad = few(o.rad || 6, 3), curve = new T.CatmullRomCurve3(pts.map(V), !!o.closed), G = (curve.arcLengthDivisions = 48, new T.TubeGeometry(curve, seg, 1, rad, !!o.closed)), P = G.attributes.position, N = G.attributes.normal, c = new T.Vector3();
    const e = o.round ? Math.min(0.45, r[r.length - 1] / curve.getLength()) : 0, us = o.round ? (LOW ? [0, 0.45, 1 - e, 1 - e * 0.35, 1] : [0, 0.45, 1 - e, 1 - e * 0.55, 1 - e * 0.18, 1]) : null;
    for (let i = 0; i <= seg; i++) { const U = us ? us[i] : i / seg; curve.getPointAt(U, c); const u = U * ((Array.isArray(r) ? r.length : 1) - 1), a = Math.floor(u), R = Array.isArray(r) ? lerp(r[a], r[Math.min(a + 1, r.length - 1)], u - a) : r, cap = us && i > 2 ? Math.sqrt(Math.max(0.0001, 1 - Math.pow(1 - (1 - U) / e, 2))) : 1; for (let j = 0; j <= rad; j++) { const q = i * (rad + 1) + j; P.setXYZ(q, c.x + N.getX(q) * R * cap, c.y + N.getY(q) * R * cap, c.z + N.getZ(q) * R * cap); if (us && i > 2) { const t = curve.getTangentAt(U), k = Math.sqrt(Math.max(0, 1 - cap * cap)); N.setXYZ(q, N.getX(q) * cap + t.x * k, N.getY(q) * cap + t.y * k, N.getZ(q) * cap + t.z * k); } } }
    return this.geo(G, o);
  }
  /** belt, cuff, headband: an elliptic ring with an oval section, open on the inside where nobody can look (thin hoops are whole). t = thickness, o.tall = height/thickness */
  band(j, c, rx, rz, t, o) {
    const seg = few(o.seg || (rx < 0.09 ? 14 : 20), 8), hoop = t < 0.016, half = hoop ? 0 : 1.95, rad = few(o.rad || (hoop ? 6 : 4), hoop ? 4 : 3), P = [], N = [], I = [], a = t, b = t * (o.tall || 1); for (let i = 0; i <= seg; i++) { const u = i / seg * TWO, cu = Math.cos(u), su = Math.sin(u), nl = Math.hypot(cu / rx, su / rz), nx = cu / rx / nl, nz = su / rz / nl, wv = o.wave ? o.wave(u) : 0; for (let k = 0; k <= rad; k++) { const v = half ? lerp(-half, half, k / rad) : k / rad * TWO, x = Math.cos(v) * a, y = Math.sin(v) * b, n = Math.hypot(Math.cos(v) / a, Math.sin(v) / b); P.push(cu * rx + nx * x, y + wv, su * rz + nz * x); N.push(nx * Math.cos(v) / a / n, Math.sin(v) / b / n, nz * Math.cos(v) / a / n); } }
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
  /** chunky star (or any outline) with bevelled edges */
  badge(j, at, pts, depth, o) { const sh = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); const G = new T.ExtrudeGeometry(sh, LOW ? { depth: depth * 2, bevelEnabled: false, curveSegments: 1 } : { depth, bevelEnabled: true, bevelSize: depth * 0.5, bevelThickness: depth * 0.5, bevelSegments: 2, curveSegments: 1 }); if (LOW) G.translate(0, 0, -depth * 0.5); return this.geo(G, Object.assign({ to: j, on: j, at }, o)); }
  /** a lock that tapers to a clean point: hair spikes, plaits, moustache ends */
  spike(j, pts, r, o) { return this.tube(pts, r.concat(0.001), Object.assign({ to: j, on: j, surf: SURF.hair, seg: 5, rad: 5 }, o)); }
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

  /** eyes, brows and mouths on a sculpted head g. All sizes in head coordinates */
  face(g, o) {
    const e = Object.assign({ x: 0.104, y: 0.3, r: [0.096, 0.116, 0.066], sink: 0.038, iris: '#5a3517', isz: 0.66 }, o.eye), skin = new T.Color(o.skin), lidC = e.lid || '#' + skin.clone().multiplyScalar(0.8).getHexString(), F = (this.f = { glints: [], look: [], lids: [], lows: [], brows: [], mouths: {}, o: e });
    const cap = (th, R) => { const c = new T.SphereGeometry(R, few(th < 0.3 ? 8 : 14, 6, 0.72), th > 1 ? few(4, 3) : 1, 0, TWO, 0, th); c.rotateX(Math.PI / 2); return c; }, half = (R, low) => { const s = new T.SphereGeometry(R, few(12, 10), 3, 0, TWO, low ? Math.PI / 2 : 0, Math.PI / 2); return s; };
    [1, -1].forEach((s, i) => {
      const z = this.front(g, 'head', s * e.x, e.y) - e.sink, n = 'eye' + i; this.bone(n, 'head', [s * e.x, e.y, z], { rot: [-0.02, s * 0.2, 0], scale: e.r });
      this.geo(cap(1.75, 1), { to: n, color: '#fbfbff', surf: SURF.eye, ao: false }); F.look.push(this.bone('pupil' + i, n, [0, 0, 0]));
      const k = e.isz; this.geo(cap(k, 1.012), { to: 'pupil' + i, color: '#' + new T.Color(e.iris).multiplyScalar(0.35).getHexString(), surf: SURF.eye, ao: false }); this.geo(cap(k * 0.86, 1.022), { to: 'pupil' + i, color: e.iris, surf: [0.12, 0, 0.35], ao: false }); this.geo(cap(k * 0.52, 1.034), { to: 'pupil' + i, color: '#0b0714', surf: SURF.eye, ao: false });
      F.glints.push(this.bone('glint' + i, n, [0, 0, 0])); this.geo(cap(0.21, 1.15), { to: 'glint' + i, rot: [-0.36, 0.3, 0], color: '#ffffff', surf: SURF.light, ao: false }); this.geo(cap(0.1, 1.14), { to: 'glint' + i, rot: [0.34, -0.28, 0], color: '#ffffff', surf: SURF.light, ao: false });
      F.lids.push(this.bone('lid' + i, n, [0, 0, 0])); F.lows.push(this.bone('low' + i, n, [0, 0, 0])); this.geo(half(LOW ? 1.17 : 1.12), { to: 'lid' + i, color: lidC, surf: SURF.skin, ao: false }); this.geo(half(1.1, true), { to: 'low' + i, color: o.skin, surf: SURF.skin, ao: false });
      const L = [], rl = LOW ? 1.17 : 1.135; for (let a = -4; a <= 4; a++) { const t = a / 4 * 1.45; L.push([Math.sin(t) * rl, 0, Math.cos(t) * rl]); } this.tube(L, e.lash ? [0.05, 0.1, 0.12, 0.1, 0.05] : [0.03, 0.05, 0.06, 0.05, 0.03], { to: 'lid' + i, color: e.line || '#2a1720', surf: SURF.satin, rad: 4, seg: 8, ao: false });
      if (e.lash) for (const t of [0.75, 1.08, 1.4]) this.tube([[s * Math.sin(t) * 1.06, 0, Math.cos(t) * 1.06], [s * Math.sin(t) * 1.32, 0.06, Math.cos(t) * 1.3], [s * Math.sin(t) * 1.5, 0.26, Math.cos(t) * 1.4]], [0.09, 0.07, 0.01], { to: 'lid' + i, color: e.line || '#2a1720', surf: SURF.satin, rad: 3, seg: 3, ao: false });
      const b = Object.assign({ y: 0.15, w: 0.075, t: 0.02, arch: 0.022, color: '#3a2114', lift: 0.012 }, o.brow), by = e.y + b.y, N = 'brow' + i, bz = this.front(g, 'head', s * e.x, by); this.bone(N, 'head', [s * e.x, by, bz]); F.brows.push(this.list[this.b[N]]); F.browY = by; F.browMax = b.max === undefined ? 1 : b.max;
      const bp = []; for (let a = 0; a <= 6; a++) { const u = a / 3 - 1, x = u * b.w; bp.push([s * x, b.arch * (1 - u * u) - (u > 0 ? u * u * b.arch * 0.5 : 0), this.front(g, 'head', s * (e.x + x), by) - bz + b.lift]); } this.tube(bp, b.r || [b.t * 0.75, b.t * 1.15, b.t * 1.1, b.t * 0.85, b.t * 0.25], { to: N, color: b.color, surf: SURF.hair, rad: 6, seg: 7, ao: false });
    });
    // mouths: one ready-made shape per expression, shown one at a time
    const M = Object.assign({ y: 0.085, w: 0.1, r: 0.0125, lip: '#' + skin.clone().multiplyScalar(0.36).getHexString(), lift: 0 }, o.mouth), w = M.w, my = M.y, on = M.on || g, add = (n, fn) => { this.bone('m_' + n, 'head', [0, my, 0]); F.mouths[n] = this.list[this.b['m_' + n]]; fn('m_' + n); };
    const line = (n, pts, r = 1) => add(n, (b) => this.stroke(on, 'head', pts.map(([x, y]) => [x * w, my + y * w]), [0.4 * r, 1.05 * r, 1.1 * r, 1.05 * r, 0.4 * r].map((k) => k * M.r), { to: b, color: M.lip, surf: SURF.satin, seg: 8, rad: 4, lift: M.lift + 0.002, ao: false }));
    line('smile', [[-0.86, 0.18], [-0.45, -0.1], [0, -0.2], [0.45, -0.1], [0.9, 0.22]]); line('smirk', [[-0.6, -0.08], [-0.1, -0.13], [0.4, -0.02], [0.85, 0.32]], 1.1); line('frown', [[-0.7, -0.28], [-0.35, 0.02], [0, 0.1], [0.35, 0.02], [0.7, -0.28]], 1.1); line('skew', [[-0.1, -0.1], [0.2, 0.04], [0.5, 0.02], [0.75, 0.14]], 1.2); line('wobble', [[-0.8, 0], [-0.55, 0.16], [-0.27, -0.12], [0, 0.14], [0.27, -0.12], [0.55, 0.14], [0.8, -0.04]], 1.1);
    const inside = (b, out, c, teeth, tongue) => { const m = (p) => p.map(([x, y]) => [x * w, my + y * w]), q = { to: b, surf: SURF.satin, ao: false }; this.print(on, 'head', m(LOW ? out.filter((_, i) => i % 2 === 0) : out), [c[0] * w, my + c[1] * w], Object.assign({ color: '#4d0c1e', lift: M.lift + 0.004, rings: 2 }, q)); if (tongue) this.print(on, 'head', m(LOW ? tongue.filter((_, i) => i % 2 === 0) : tongue), [0, my - 0.62 * w * (tongue.k || 1)], Object.assign({ color: '#e8506a', lift: M.lift + 0.007, rings: 2 }, q)); for (const t of teeth) { let cx = 0, cy = 0; for (const v of t) { cx += v[0] / t.length; cy += v[1] / t.length; } this.print(on, 'head', m(t), [cx * w, my + cy * w], Object.assign({ color: '#fffdf4', lift: M.lift + 0.008 + w * 0.05, rings: 2 }, q, { surf: SURF.gloss })); }
      const lp = m(out).filter((_, i) => i % 2 === 0); this.stroke(on, 'head', lp, M.r * (M.full || 0.8), { to: b, color: M.lip, surf: SURF.satin, seg: 14, rad: 3, closed: true, lift: M.lift + 0.004, ao: false }); };
    const D = [], n = 10; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; D.push([u * 1.05, 0.2 * u * u - 0.02 + 0.1]); } for (let i = 1; i < n; i++) { const a = i / n * Math.PI; D.push([Math.cos(a) * 0.98, 0.18 - Math.sin(a) * 1.08 + 0.1 * Math.cos(a) * Math.cos(a)]); }
    const tt = []; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; tt.push([u * 0.9, 0.17 * u * u + 0.055]); } for (let i = 8; i >= 0; i--) { const u = i / 4 - 1; tt.push([u * 0.84, 0.12 * u * u - 0.2]); }
    const tg = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TWO; tg.push([Math.cos(a) * 0.52, -0.64 + Math.sin(a) * 0.2]); }
    const gap = o.gap ? [tt.filter(([x]) => x < -0.1), tt.filter(([x]) => x > 0.1)] : [tt];
    add('grin', (b) => inside(b, D, [0, -0.35], gap, tg));
    const O = [], Q = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TWO; O.push([Math.cos(a) * 0.42, -0.2 + Math.sin(a) * 0.62]); Q.push([Math.cos(a) * 0.2, -0.05 + Math.sin(a) * 0.2]); } add('oh', (b) => inside(b, O, [0, -0.2], [], null)); add('ooh', (b) => inside(b, Q, [0, -0.05], [], null));
    const G = [], cell = (a, b, y0, y1) => [[a, y0], [b, y0], [b, y1], [a, y1]]; for (let i = 0; i < 20; i++) { const a = i / 20 * TWO, c = Math.cos(a), s = Math.sin(a); G.push([Math.sign(c) * Math.pow(Math.abs(c), 0.5) * 0.85, -0.05 + Math.sign(s) * Math.pow(Math.abs(s), 0.6) * 0.33 - 0.1 * c * c]); }
    const gt = []; for (let i = -2; i < 2; i++) { const q = Math.abs(i + 0.5) > 1 ? 0.07 : 0; gt.push(cell(i * 0.37 + 0.02, i * 0.37 + 0.35, -0.03 - q, 0.2 - q * 1.6), cell(i * 0.37 + 0.02, i * 0.37 + 0.35, -0.3 - q * 0.4, -0.07 - q)); } add('grit', (b) => inside(b, G, [0, -0.05], LOW ? [cell(-0.68, 0.68, 0, 0.14), cell(-0.68, 0.68, -0.27, -0.08)] : gt, null));
    return this;
  }

  /** forget points no triangle uses any more */
  _compact() {
    const n = this.pos.length / 3, m = new Int32Array(n).fill(-1), I = this.idx; let c = 0; for (let i = 0; i < I.length; i++) { const v = I[i]; if (m[v] < 0) m[v] = c++; I[i] = m[v]; }
    for (const [k, w] of [['pos', 3], ['nor', 3], ['col', 3], ['col2', 3], ['surf', 3], ['pat', 1], ['free', 1], ['si', 4], ['sw', 4]]) { const a = this[k], b = new Float32Array(c * w); for (let v = 0; v < n; v++) if (m[v] >= 0) for (let q = 0; q < w; q++) b[m[v] * w + q] = a[v * w + q]; this[k] = b; }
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
    const N = this.pos.length / 3, act = [];
    for (let i = 0; i < N; i++) {
      if (this.free[i]) continue; const a = i * 3, x = this.pos[a], y = this.pos[a + 1], z = this.pos[a + 2], nx = this.nor[a], ny = this.nor[a + 1], nz = this.nor[a + 2]; let d1 = 0.035, d2 = 0.1;
      for (const g of gs) { const R = 0.2; if (x < g.lo[0] - R || x > g.hi[0] + R || y < g.lo[1] - R || y > g.hi[1] + R || z < g.lo[2] - R || z > g.hi[2] + R) continue; act.length = 0; for (const p of g.ps) { const r = R + p.k; if (x > p.lo[0] - r && x < p.hi[0] + r && y > p.lo[1] - r && y < p.hi[1] + r && z > p.lo[2] - r && z < p.hi[2] + r) act.push(p); } if (!act.length) continue; d1 = Math.min(d1, blend(act, x + nx * 0.035, y + ny * 0.035, z + nz * 0.035)); d2 = Math.min(d2, blend(act, x + nx * 0.1, y + ny * 0.1, z + nz * 0.1)); }
      const k = lerp(0.3, 1, 0.45 * clamp(d1 / 0.035, 0, 1) + 0.55 * clamp(d2 / 0.1, 0, 1)), kr = lerp(k, 1, 0.12), kb = lerp(k, 1, 0.1), c = this.col, e = this.col2; c[a] *= kr; c[a + 1] *= k; c[a + 2] *= kb; e[a] *= kr; e[a + 1] *= k; e[a + 2] *= kb;
    }
    const G = new T.BufferGeometry(), A = (n, d, s) => G.setAttribute(n, new T.Float32BufferAttribute(d, s)); A('position', this.pos, 3); A('normal', this.nor, 3); A('color', this.col, 3); A('col2', this.col2, 3); A('surf', this.surf, 3); A('pat', this.pat, 1); G.setAttribute('skinIndex', new T.Uint8BufferAttribute(this.si, 4)); A('skinWeight', this.sw, 4); const full = this.idx.length, dim = rough(this.idx, this.pos, 0.1, (v) => this.si[v * 4]); G.setIndex(this.idx.concat(dim)); G.setDrawRange(0, full);
    const J = this.J, root = this.rig.root, sk = new T.Skeleton(this.list), mesh = new T.SkinnedMesh(G, peopleMaterial()); root.add(mesh); root.updateMatrixWorld(true); mesh.bind(sk, mesh.matrixWorld); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.onBeforeShadow = () => G.setDrawRange(full, dim.length); mesh.onAfterShadow = () => G.setDrawRange(0, full); J.armL.rotation.z = J.armR.rotation.z = 0; J.head.scale.setScalar(this.big); // caricature: a big head
    J.stance = new T.Group(); this.rig.rest.stance = new T.Vector3(); const Q1 = new T.Quaternion(), E1 = new T.Euler(), own = o.stance, sp0 = Math.random() * 9; let sw = 0; const add = (n, x = 0, y = 0, z = 0) => J[n].quaternion.multiply(Q1.setFromEuler(E1.set(x * sw, y * sw, z * sw))); add.move = (n, x, y, z) => { J[n].position.x += x * sw; J[n].position.y += y * sw; J[n].position.z += z * sw; };
    const F = this.f, S = this.springs, cur = { t: 0.1, lid: 0.1, low: 0, a: 0, at: 0, b: 0, bt: 0, x: 0, y: 0, p: 0.92 }; let mood = MOODS.idle, blink = 1 + Math.random() * 3, bt = 9, sac = 1, sx = 0, sy = 0, talking = false, tk = 0, pop = 1, shown = ''; const ph = Math.random() * 9;
    const mouth = (n) => { if (n === shown) return; shown = n; pop = 0; for (const m in F.mouths) F.mouths[m].scale.setScalar(m === n ? 1 : 0); }; if (F) mouth('smile');
    const tip = new T.Vector3(), q = new T.Quaternion(), v = new T.Vector3();
    const body = { root, joints: J, rest: this.rig.rest, mesh, tris: full / 3, shadowTris: dim.length / 3, free: false, gesture: o.gesture || null, // gesture: hands that stay expressive when the set wants them on a podium
      bones: this.b, list: this.list,
      face(m) { mood = MOODS[m] || MOODS.idle; }, talk(on) { talking = body.talking = !!on; },
      update(dt, t) {
        dt = Math.min(dt, 0.1); sw = clamp(J.stance.position.x, 0, 1); if (own && sw > 0.01) own(t + sp0, add, talking); const m = mood, k = 1 - Math.exp(-dt * 18);
        if (F) {
          blink -= dt; if (blink < 0) { blink = 1.6 + Math.random() * 3.6; bt = 0; } bt += dt; const bl = bt < 0.16 ? Math.sin(bt / 0.16 * Math.PI) : 0; sac -= dt; if (sac < 0) { sac = 0.6 + Math.random() * 2.2; sx = (Math.random() - 0.5) * 0.4; sy = (Math.random() - 0.5) * 0.16; }
          const to = { t: m.t, lid: m.lid, low: m.low, a: m.bl[0], at: m.bl[1], b: m.br[0], bt: m.br[1], x: m.eye[0] + (m === MOODS.idle || m === MOODS.happy ? sx : 0), y: m.eye[1] + (m === MOODS.idle ? sy : 0), p: m.p }; for (const n in to) cur[n] += (to[n] - cur[n]) * k;
          for (let i = 0; i < 2; i++) { const lid = Math.max(cur.lid + (F.o.droop || 0) * (1 - clamp(cur.lid * 4, 0, 1)), bl); F.lids[i].rotation.set(lerp(-0.78, 1.5, lid), 0, (i ? 1 : -1) * cur.t * (1 - lid * 0.8)); F.lows[i].rotation.x = -lerp(-0.95, 0.6, cur.low + bl * 0.2); const e = F.look[i], sp = m.spin ? t * 9 * (i ? -1 : 1) : 0; e.rotation.set(m.spin ? Math.sin(sp) * 0.36 : -cur.y, m.spin ? Math.cos(sp) * 0.36 : cur.x, 0); { const c = clamp(cur.p, 0.5, 1); e.scale.set(c, c, Math.sqrt(1 - 0.376 * c * c) / 0.79); } F.glints[i].scale.setScalar(1 - smooth(0.2, 0.36, lid)); const b = F.brows[i], s = i ? -1 : 1; b.position.y = F.browY + Math.min(F.browMax, i ? cur.b : cur.a) + (talking ? Math.sin(t * 5.3 + ph) * 0.008 + 0.008 : 0); b.rotation.z = (i ? cur.bt : cur.at) * s; }
          mouth(talking ? 'grin' : m.m); pop = Math.min(1, pop + dt * 9); const B = F.mouths[shown], wob = 1 + Math.sin(pop * Math.PI) * 0.22; if (talking) { tk += dt; const y = 0.5 + 0.5 * Math.sin(tk * 21 + Math.sin(tk * 7.3) * 2.4), z = 0.5 + 0.5 * Math.sin(tk * 9.1); B.scale.set(0.8 + 0.25 * z, 0.16 + 0.8 * y * (0.55 + 0.45 * z), 1); } else B.scale.set(wob, wob, 1);
        }
        for (const s of S) { const g = s.g; g.parent.matrixWorld.decompose(v, q, tip); tip.copy(g.position).add(v.set(0, s.len, 0)).applyMatrix4(g.parent.matrixWorld); if (!s.p || s.p.distanceTo(tip) > 0.7) { s.p = tip.clone(); s.v.set(0, 0, 0); } const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) { v.subVectors(tip, s.p); s.v.addScaledVector(v, s.k * h).multiplyScalar(Math.exp(-s.c * h)); s.p.addScaledVector(s.v, h); } v.subVectors(s.p, tip).applyQuaternion(q.invert()).multiplyScalar(1 / s.len); g.rotation.set(s.r0.x + clamp(v.z, -s.max, s.max), s.r0.y, s.r0.z - clamp(v.x, -s.max, s.max)); }
        if (o.update) o.update(dt, t, body);
      },
      dispose() { G.dispose(); sk.dispose(); body.free = true; }, // the graphics memory goes, the sculpture stays for next time
    };
    if (F) body.update(0, 0); return body;
  }
}

/** five-pointed star outline */
export const star = (x, y, r, inner = 0.5, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * inner : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return p; };
export const oval = (x, y, a, b = a, n = 14) => { const p = []; for (let i = 0; i < n; i++) p.push([x + Math.cos(i / n * TWO) * a, y + Math.sin(i / n * TWO) * b]); return p; };
