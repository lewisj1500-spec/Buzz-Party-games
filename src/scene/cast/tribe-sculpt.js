// Soft modelling for the Ruckus tribe: blobs melted together (signed distance shapes) turned into smooth meshes, plus a few swept shapes.
// Everything ends up in Part buffers with joint weights, so one animal is a handful of draw calls and its limbs bend like rubber.
import * as T from '../vendor/three.js';

const Q0 = new T.Quaternion(), V = new T.Vector3();
/** ellipsoid. o: {k melt radius, col channel, cut: carve instead of add, rot:[x,y,z]} */
export const blob = (bone, c, r, o = {}) => ({ t: 0, bone, c, r, k: o.k === undefined ? 0.06 : o.k, col: o.col || 0, cut: !!o.cut, q: o.rot ? new T.Quaternion().setFromEuler(new T.Euler(o.rot[0], o.rot[1], o.rot[2])).invert() : null });
/** tapered limb from a to b */
export const limb = (bone, a, b, r1, r2, o = {}) => ({ t: 1, bone, a, b, r1, r2, k: o.k === undefined ? 0.06 : o.k, col: o.col || 0, cut: !!o.cut });
const flip = (v) => [-v[0], v[1], v[2]];
/** the same shapes on the other side as well (built on the L side) */
export const both = (list) => list.concat(list.map((p) => { const m = Object.assign({}, p, { bone: p.bone.replace(/L$/, 'R') }); if (p.t) { m.a = flip(p.a); m.b = flip(p.b); } else { m.c = flip(p.c); if (p.q) m.q = new T.Quaternion(p.q.x, -p.q.y, -p.q.z, p.q.w); } return m; }));

function dist(p, x, y, z) {
  if (p.t) { const a = p.a, b = p.b, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], ax = x - a[0], ay = y - a[1], az = z - a[2]; let h = (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz || 1e-9); h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = ax - bx * h, dy = ay - by * h, dz = az - bz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.r1 + (p.r2 - p.r1) * h); }
  let dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2]; if (p.q) { V.set(dx, dy, dz).applyQuaternion(p.q); dx = V.x; dy = V.y; dz = V.z; }
  const r = p.r, a = dx / r[0], b = dy / r[1], c = dz / r[2], k0 = Math.sqrt(a * a + b * b + c * c), a2 = a / r[0], b2 = b / r[1], c2 = c / r[2], k1 = Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2); return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
}
export function field(prims) {
  return (x, y, z) => { let d = 1e3; for (let i = 0; i < prims.length; i++) { const p = prims[i], e = dist(p, x, y, z); if (p.cut) { const h = Math.max(p.k - Math.abs(d + e), 0) / (p.k || 1); d = Math.max(d, -e) + h * h * p.k * 0.25; } else { const h = Math.max(p.k - Math.abs(d - e), 0) / (p.k || 1); d = Math.min(d, e) - h * h * p.k * 0.25; } } return d; };
}
/** blobs → smooth mesh {pos, nrm, idx, w: [[bone, weight]…], mix: 6 colour channels per vertex} */
export function sculpt(prims, cell, soft = 0.03, edge = 0.01) {
  const f = field(prims), lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3], add = prims.filter((p) => !p.cut);
  for (const p of add) for (let i = 0; i < 3; i++) { const m = p.t ? Math.min(p.a[i] - p.r1, p.b[i] - p.r2) : p.c[i] - (p.q ? Math.max(...p.r) : p.r[i]), M = p.t ? Math.max(p.a[i] + p.r1, p.b[i] + p.r2) : p.c[i] + (p.q ? Math.max(...p.r) : p.r[i]); lo[i] = Math.min(lo[i], m); hi[i] = Math.max(hi[i], M); }
  const B = 4, n = lo.map((v, i) => { lo[i] = v - cell * 2.5; return Math.ceil((hi[i] - lo[i]) / cell / B + 1) * B; }), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), reach = B * cell * 0.87 * 1.3 + cell * 2;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const m = B / 2 - 0.5, d = f(lo[0] + (i + m) * cell, lo[1] + (j + m) * cell, lo[2] + (k + m) * cell), far = Math.abs(d) > reach;
    for (let c = k; c < k + B; c++) for (let b = j; b < j + B; b++) for (let a = i; a < i + B; a++) F[at(a, b, c)] = far ? d : f(lo[0] + a * cell, lo[1] + b * cell, lo[2] + c * cell);
  }
  const id = new Int32Array(F.length).fill(-1), pos = [], nrm = [], idx = [], mix = [], w = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8), g = [0, 0, 0], eps = cell * 0.15; let mid = 0;
  const grad = (x, y, z) => { const a = f(x + eps, y - eps, z - eps), b = f(x - eps, y - eps, z + eps), c = f(x - eps, y + eps, z - eps), d = f(x + eps, y + eps, z + eps); mid = (a + b + c + d) / 4; g[0] = a - b - c + d; g[1] = c + d - a - b; g[2] = b + d - a - c; const l = Math.sqrt(g[0] * g[0] + g[1] * g[1] + g[2] * g[2]) || 1; g[0] /= l; g[1] /= l; g[2] /= l; return l / (4 * eps); };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0; for (let q = 0; q < 8; q++) { v[q] = F[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (v[q] < 0) mask |= 1 << q; } if (mask === 0 || mask === 255) continue;
    let x = 0, y = 0, z = 0, c = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
    x = lo[0] + (i + x / c) * cell; y = lo[1] + (j + y / c) * cell; z = lo[2] + (k + z / c) * cell;
    const s = grad(x, y, z), d = Math.max(-cell * 0.5, Math.min(cell * 0.5, mid / Math.max(0.4, s))); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; grad(x, y, z);
    id[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nrm.push(g[0], g[1], g[2]);
    const ds = add.map((p) => dist(p, x, y, z)), min = Math.min(...ds), bw = {}, m = [0, 0, 0, 0, 0, 0]; let ms = 0; add.forEach((p, q) => { bw[p.bone] = (bw[p.bone] || 0) + Math.exp(-(ds[q] - min) / soft); const e = Math.exp(-(ds[q] - min) / edge); m[p.col] += e; ms += e; });
    mix.push(...m.map((e) => e / ms)); w.push(Object.entries(bw));
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = F[at(i, j, k)] < 0; for (let x = 0; x < 3; x++) { if (a === F[at(i + (x === 0), j + (x === 1), k + (x === 2))] < 0) continue; const o = x === 0 ? [[0, 0, 0], [0, -1, 0], [0, -1, -1], [0, 0, -1]] : x === 1 ? [[0, 0, 0], [0, 0, -1], [-1, 0, -1], [-1, 0, 0]] : [[0, 0, 0], [-1, 0, 0], [-1, -1, 0], [0, -1, 0]], q = o.map((e) => id[at(i + e[0], j + e[1], k + e[2])]); if (q.some((e) => e < 0)) continue; if (a) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
  return { pos, nrm, idx, w, mix };
}

/** drop points where the surface is calm. keep: share of triangles to end with. care(x, y, z, i): above 1 = keep this place finer. Normals are exact, so big facets still shade round */
export function thin(m, keep, care = null) {
  const n = m.w.length, P = m.pos, N = m.nrm, tri = m.idx.slice(), T3 = tri.length / 3, dead = new Uint8Array(T3), at = Array.from({ length: n }, () => []), goal = Math.round(T3 * keep); let left = T3; for (let t = 0; t < T3; t++) for (let k = 0; k < 3; k++) at[tri[t * 3 + k]].push(t);
  const cost = (a, b) => { const x = P[b * 3] - P[a * 3], y = P[b * 3 + 1] - P[a * 3 + 1], z = P[b * 3 + 2] - P[a * 3 + 2], l = Math.sqrt(x * x + y * y + z * z), nn = N[a * 3] * N[b * 3] + N[a * 3 + 1] * N[b * 3 + 1] + N[a * 3 + 2] * N[b * 3 + 2]; let c = 0; for (let k = 0; k < 6; k++) c += Math.abs(m.mix[a * 6 + k] - m.mix[b * 6 + k]); return (l * (0.05 + (1 - nn) * 2 + c * 0.6) + l * l * 1.2) * (care ? care(P[a * 3], P[a * 3 + 1], P[a * 3 + 2], a) : 1); };
  const face = (i, j, k) => { const ax = P[j * 3] - P[i * 3], ay = P[j * 3 + 1] - P[i * 3 + 1], az = P[j * 3 + 2] - P[i * 3 + 2], bx = P[k * 3] - P[i * 3], by = P[k * 3 + 1] - P[i * 3 + 1], bz = P[k * 3 + 2] - P[i * 3 + 2]; return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]; };
  for (let pass = 0; pass < 12 && left > goal; pass++) {
    const E = [], lock = m.pin ? m.pin.slice() : new Uint8Array(n); for (let t = 0; t < T3; t++) if (!dead[t]) for (let k = 0; k < 3; k++) { const a = tri[t * 3 + k], b = tri[t * 3 + ((k + 1) % 3)]; E.push([cost(a, b), a, b]); } E.sort((a, b) => a[0] - b[0]);
    const stop = Math.ceil(E.length * 0.35); let did = 0;
    for (let e = 0; e < stop && left > goal; e++) {
      const a = E[e][1], b = E[e][2]; if (lock[a] || lock[b]) continue; const ring = new Set(), rb = new Set(); let share = 0, ok = true;
      for (const t of at[a]) if (!dead[t]) for (let k = 0; k < 3; k++) ring.add(tri[t * 3 + k]); for (const t of at[b]) if (!dead[t]) for (let k = 0; k < 3; k++) rb.add(tri[t * 3 + k]); for (const v of ring) if (v !== a && v !== b && rb.has(v)) share++; if (share !== 2) continue;
      for (const t of at[a]) { if (dead[t]) continue; const q = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]]; if (q.includes(b)) continue; const f = face(...q.map((v) => (v === a ? b : v))), l = Math.hypot(f[0], f[1], f[2]); for (const v of q) { const w = v === a ? b : v; if (f[0] * N[w * 3] + f[1] * N[w * 3 + 1] + f[2] * N[w * 3 + 2] < l * 0.45) ok = false; } if (l < 1e-9) ok = false; if (!ok) break; } if (!ok) continue;
      for (const t of at[a]) { if (dead[t]) continue; const o = t * 3; if (tri[o] === b || tri[o + 1] === b || tri[o + 2] === b) { dead[t] = 1; left--; } else { for (let k = 0; k < 3; k++) if (tri[o + k] === a) tri[o + k] = b; at[b].push(t); } } for (const v of ring) lock[v] = 1; at[a].length = 0; did++;
    }
    if (!did) break;
  }
  if (m.raw) return tri.filter((v, i) => !dead[(i / 3) | 0]);
  const map = new Int32Array(n).fill(-1), out = { pos: [], nrm: [], idx: [], w: [], mix: [] }; for (let t = 0; t < T3; t++) if (!dead[t]) for (let k = 0; k < 3; k++) { const v = tri[t * 3 + k]; if (map[v] < 0) { map[v] = out.w.length; out.w.push(m.w[v]); for (let q = 0; q < 3; q++) { out.pos.push(P[v * 3 + q]); out.nrm.push(N[v * 3 + q]); } for (let q = 0; q < 6; q++) out.mix.push(m.mix[v * 6 + q]); } out.idx.push(map[v]); }
  return out;
}

/** collects shapes of one material. bones: {name: index}, bind: {name: Matrix4} (a shape given in a joint's own space is moved to where that joint stands while modelling) */
export class Part {
  constructor(bones, bind) { this.bones = bones; this.bind = bind; this.p = []; this.n = []; this.c = []; this.i = []; this.si = []; this.sw = []; this.f = []; this.fl = []; this.s = []; this.surf = [0.4, 0]; }
  get tris() { return this.i.length / 3; }
  _skin(list) { const l = list.slice().sort((a, b) => b[1] - a[1]).slice(0, 4); let s = 0; for (const e of l) s += e[1]; for (let i = 0; i < 4; i++) { this.si.push(l[i] ? this.bones[l[i][0]] : 0); this.sw.push(l[i] ? l[i][1] / s : 0); } }
  /** what grows on a vertex: coat = null (bare) or [length, x, y, z] with the way the hair lies. */
  _coat(q, N) { const v = new T.Vector3(); if (q) { v.set(q[1] || 0, q[2] || 0, q[3] || 0); if (N) v.applyMatrix3(N); if (v.lengthSq() > 1e-9) v.normalize(); } this.f.push(q ? q[0] : 0); this.fl.push(v.x, v.y, v.z); this.s.push(this.surf[0], this.surf[1]); }
  /** sculpted shape. coat(x, y, z, normal[], mix[]) → see _coat. pal: up to 6 T.Color. bone: shape is in that joint's space; tint(x,y,z,color) may repaint a vertex */
  sculpt(m, pal, bone, tint, size = 1, coat = null) {
    const o = this.p.length / 3, M = bone ? this.bind[bone].clone().multiply(new T.Matrix4().makeScale(size, size, size)) : null, N = M ? new T.Matrix3().getNormalMatrix(M) : null, a = new T.Vector3(), c = new T.Color();
    for (let i = 0; i < m.w.length; i++) {
      a.fromArray(m.pos, i * 3); c.setRGB(0, 0, 0); for (let q = 0; q < 6; q++) { const k = m.mix[i * 6 + q]; if (k > 0.001 && pal[q]) { c.r += pal[q].r * k; c.g += pal[q].g * k; c.b += pal[q].b * k; } } const near = m.mix.slice(i * 6, i * 6 + 6), nn = [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]]; if (tint) tint(a.x, a.y, a.z, c, m.w[i], near); this._coat(coat ? coat(a.x, a.y, a.z, nn, near, m.w[i]) : null, N);
      if (M) a.applyMatrix4(M); this.p.push(a.x, a.y, a.z); a.fromArray(m.nrm, i * 3); if (N) a.applyMatrix3(N).normalize(); this.n.push(a.x, a.y, a.z); this.c.push(c.r, c.g, c.b); this._skin(m.w[i]);
    }
    for (const q of m.idx) this.i.push(q + o); return this;
  }
  /** rows × cols surface. at(i, j) → [x,y,z]; col: T.Color or (i, j) → T.Color; bone: name or (i, j) → [[name, weight]…]; ring: columns close into a loop */
  sheet(rows, cols, at, col, bone, M, o = {}) {
    const ring = o.ring !== false, base = this.p.length / 3, P = [], home = typeof bone === 'string' ? bone : o.home, B = this.bind[home], v = new T.Vector3(), W = ring ? cols : cols - 1, idx = [];
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { v.fromArray(at(i, j)); if (M) v.applyMatrix4(M); if (B) v.applyMatrix4(B); P.push(v.clone()); }
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < W; j++) { const a = i * cols + j, b = i * cols + (j + 1) % cols, c = a + cols, d = b + cols; if (o.flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    const N = P.map(() => new T.Vector3()), e1 = new T.Vector3(), e2 = new T.Vector3(); for (let q = 0; q < idx.length; q += 3) { const [a, b, c] = [idx[q], idx[q + 1], idx[q + 2]]; e1.subVectors(P[b], P[a]); e2.subVectors(P[c], P[a]); e1.cross(e2); N[a].add(e1); N[b].add(e1); N[c].add(e1); }
    // points that share a place (poles) share a normal
    for (const r of [0, rows - 1]) if (ring && P[r * cols].distanceTo(P[r * cols + 1]) < 1e-5) { e1.set(0, 0, 0); for (let j = 0; j < cols; j++) e1.add(N[r * cols + j]); for (let j = 0; j < cols; j++) N[r * cols + j].copy(e1); }
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const q = i * cols + j, c = typeof col === 'function' ? col(i, j) : col; N[q].normalize(); this.p.push(P[q].x, P[q].y, P[q].z); this.n.push(N[q].x, N[q].y, N[q].z); this.c.push(c.r, c.g, c.b); this._skin(typeof bone === 'string' ? [[bone, 1]] : bone(i, j)); this._coat(o.coat ? o.coat(i, j) : null, B ? new T.Matrix3().getNormalMatrix(M ? B.clone().multiply(M) : B) : null); }
    for (const q of idx) this.i.push(q + base); return this;
  }
  /** turned shape: pts [[radius, y]…] from bottom to top */
  lathe(pts, seg, col, bone, M, o) { return this.sheet(pts.length, seg, (i, j) => { const a = (j / seg) * Math.PI * 2, r = Math.max(pts[i][0], 1e-6); return [Math.sin(a) * r, pts[i][1], Math.cos(a) * r]; }, col, bone, M, o); }
  ball(r, col, bone, M, seg = 10) { const n = Math.max(4, Math.round(seg * 0.6)), R = Array.isArray(r) ? r : [r, r, r]; return this.lathe(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [Math.sin(a), -Math.cos(a)]; }), seg, col, bone, new T.Matrix4().multiplyMatrices(M || new T.Matrix4(), new T.Matrix4().makeScale(R[0], R[1], R[2]))); }
  /** swept rope through points; rad: number or u → radius */
  tube(pts, rad, seg, col, bone, M, o = {}) {
    const cv = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), !!o.closed), n = o.n || pts.length * 3, fr = cv.computeFrenetFrames(n, !!o.closed), R = typeof rad === 'function' ? rad : () => rad, rows = o.closed ? n + 1 : n + 3, c = new T.Vector3();
    return this.sheet(rows, seg, (i, j) => { const q = o.closed ? i : Math.max(0, Math.min(n, i - 1)), u = q / n, cap = !o.closed && (i === 0 || i === rows - 1) ? 1e-6 : 1, r = R(u) * cap, a = (j / seg) * Math.PI * 2; cv.getPoint(u, c); const N = fr.normals[q], B = fr.binormals[q], x = Math.cos(a) * r, y = Math.sin(a) * r * (o.flat || 1); return [c.x + N.x * x + B.x * y, c.y + N.y * x + B.y * y, c.z + N.z * x + B.z * y]; }, typeof col === 'function' ? (i, j) => col(Math.max(0, Math.min(1, (i - (o.closed ? 0 : 1)) / n)), j / seg) : col, bone, M, o);
  }
  /** flat rounded leaf/ear/petal growing up +Y, cupped towards +Z. w(u) half width; o: {thick, cup, bend(u) → z, sway(u) → x, rows, seg, bone(u) weights} */
  petal(len, w, col, bone, M, o = {}) {
    const rows = o.rows || 9, seg = o.seg || 12, along = (i) => { const k = i / (rows - 1); return o.fine ? 1 - Math.pow(1 - k, 1.7) : k; }, th = o.thick === undefined ? 0.02 : o.thick, cup = o.cup === undefined ? 0.5 : o.cup;
    return this.sheet(rows, seg, (i, j) => { const u = along(i), a = (j / seg) * Math.PI * 2, x = Math.cos(a), W = i === rows - 1 ? 1e-6 : Math.max(1e-6, w(u)), t = Math.min(th, W * 0.8); return [x * W + (o.sway ? o.sway(u) : 0), u * len, Math.sin(a) * t + cup * x * x * W + (o.bend ? o.bend(u) : 0)]; },
      (i, j) => { const a = (j / seg) * Math.PI * 2; return typeof col === 'function' ? col(along(i), Math.cos(a), Math.sin(a) > 0.01) : col; }, o.weights ? (i) => o.weights(along(i)) : bone, M, Object.assign({ home: bone, flip: true, coat: o.coat }));
  }
  /** cast: also store a much coarser list of triangles behind the real one, for the shadow pass (see tribe.js) */
  geometry(cast) { let all = this.i; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.sw, 4)); g.setAttribute('aFur', new T.Float32BufferAttribute(this.f, 1)); g.setAttribute('aSurf', new T.Float32BufferAttribute(this.s, 2)); if (cast) { all = this.i.concat(thin({ pos: this.p, nrm: this.n, idx: this.i, w: { length: this.p.length / 3 }, mix: new Float32Array(this.p.length * 2), raw: true }, cast)); } g.setIndex(all); g.setDrawRange(0, this.i.length); g.userData.full = this.i.length; g.userData.shadow = all.length - this.i.length; g.userData.shared = true; return g; }
}
/** the coat: the hairy part of the skin, coarser, drawn again and again a little further out, as many layers (9-14) as the budget of triangles for skin and coat allows. The skin itself switches to the same coarse triangles under the hair, so it never pokes through */
export function shells(part, base, budget, keep, care) {
  const f = part.f, I = part.i, bare = [], hairy = [], N = part.p.length / 3, pin = new Uint8Array(N), src = { pos: part.p, nrm: part.n, idx: hairy, pin, w: { length: N }, mix: new Float32Array(N * 6), raw: true }; for (let i = 0; i < N; i++) for (let q = 0; q < 3; q++) src.mix[i * 6 + q] = part.c[i * 3 + q] * 0.6;
  for (let t = 0; t < I.length; t += 3) (f[I[t]] + f[I[t + 1]] + f[I[t + 2]] > 0.012 ? hairy : bare).push(I[t], I[t + 1], I[t + 2]); for (const v of bare) pin[v] = 1; for (const v of hairy) if (care(0, 9, 0, v) > 40) pin[v] = 1;
  const idx = thin(src, Math.min(keep, 3350 / hairy.length), care), old = Array.from(base.index.array).slice(I.length), all = bare.concat(idx); base.setIndex(all.concat(old)); base.setDrawRange(0, all.length); base.userData.full = all.length;
  const n = Math.max(9, Math.min(14, Math.floor((budget * 3 - all.length) / idx.length))), g = new T.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'color', 'skinIndex', 'skinWeight', 'aFur']) g.setAttribute(k, base.attributes[k]); g.setAttribute('aFlow', new T.Float32BufferAttribute(part.fl, 3)); g.setAttribute('aShell', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => (i + 1) / n)), 1));
  g.setIndex(idx); g.instanceCount = n; g.userData.shared = true; g.userData.tris = (idx.length / 3) * n; return g;
}
/** place(x, y, z, rx, ry, rz, scale) → Matrix4 */
export const place = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), rx || ry || rz ? new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)) : Q0, Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
/** smooth curve through [u, value] stops, never below zero */
export const curve = (...k) => (u) => { let i = 1; while (i < k.length - 1 && u > k[i][0]) i++; const a = k[i - 1], b = k[i], p = k[i - 2] || a, n = k[i + 1] || b, w = b[0] - a[0], t = Math.max(0, Math.min(1, (u - a[0]) / w)), m0 = ((b[1] - p[1]) / (b[0] - p[0])) * w, m1 = ((n[1] - a[1]) / (n[0] - a[0])) * w, q = t * t, c = q * t; return Math.max(0, (2 * c - 3 * q + 1) * a[1] + (c - 2 * q + t) * m0 + (3 * q - 2 * c) * b[1] + (c - q) * m1); };
