// Nobody sees an armpit while the arms hang, so the models (tools/blender/base_*.py) have none: under the sleeve there is a hole, and it shows as soon as somebody cheers.
// gusset(mesh) sews it up once, when the file is unpacked: a strip of the sleeve's own cloth between the edge of the coat and the edge of the sleeve, about 50 triangles a side.
// And whoever looks into a short sleeve looks straight through it (only the outside of cloth is drawn), past an arm that ends in there. So the sleeve gets a bottom, dark, a little way in, where the arm comes out of it.
import * as T from '../vendor/three.js';

export function gusset(m) {
  const g = m.geometry, A = g.attributes, p = A.position, I = g.index.array, names = m.skeleton.bones.map((b) => b.name), by = new Map(), W = new Int32Array(p.count), n = p.count;
  for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4); if (!by.has(k)) by.set(k, i); W[i] = by.get(k); } // points on a seam count as one
  const on = new Set(), next = new Map(), key = (a, b) => a * n + b; for (let i = 0; i < I.length; i += 3) for (let j = 0; j < 3; j++) on.add(key(W[I[i + j]], W[I[i + (j + 1) % 3]]));
  for (const k of on) { const a = Math.floor(k / n), b = k - a * n; if (a !== b && !on.has(key(b, a))) { if (next.has(a)) next.get(a).push(b); else next.set(a, [b]); } }
  const bone = (i) => { let k = 0; for (let j = 1; j < 4; j++) if (A.skinWeight.getComponent(i, j) > A.skinWeight.getComponent(i, k)) k = j; return names[A.skinIndex.getComponent(i, k)]; }, seen = new Set(), more = [], from = [], cloth = [];
  const far = (a, b) => Math.hypot(p.getX(a) - p.getX(b), p.getY(a) - p.getY(b), p.getZ(a) - p.getZ(b));
  for (const first of next.keys()) {
    const l = []; let c = first; while (c !== undefined && !seen.has(c)) { seen.add(c); l.push(c); const q = next.get(c); c = q && q.find((x) => !seen.has(x)); }
    const arm = l.filter((i) => /^(delt|arm)/.test(bone(i))), body = l.filter((i) => bone(i) === 'chest'); if (l.length < 9 || arm.length < 3 || body.length < 3 || Math.abs(p.getX(l[0])) < 0.03) continue;
    const at = n + from.length, ref = arm[arm.length >> 1], q = l.map((i, j) => { from.push(i); cloth.push(ref); return [i, at + j]; });
    while (q.length > 2) { let best = 0, d = 1e9; for (let i = 0; i < q.length; i++) { const x = far(q[i][0], q[(i + 2) % q.length][0]); if (x < d) { d = x; best = i; } } const b = (best + 1) % q.length, e = (best + 2) % q.length; more.push(q[e][1], q[b][1], q[best][1]); q.splice(b, 1); } // the nearest two first: coat and sleeve lie side by side
  }
  const dark = sleeves(m, p, W, I, next, bone, names, from, cloth, more, n);
  if (!more.length) return 0;
  for (const name in A) { const a = A[name], k = a.itemSize, src = a.isInterleavedBufferAttribute ? a.data.array : a.array, B = new src.constructor((n + from.length) * k), step = a.isInterleavedBufferAttribute ? a.data.stride : k, o = a.isInterleavedBufferAttribute ? a.offset : 0, take = (to, i) => { for (let j = 0; j < k; j++) B[to * k + j] = src[i * step + o + j]; }; for (let i = 0; i < n; i++) take(i, i); from.forEach((i, j) => take(n + j, /^uv/.test(name) ? cloth[j] : i)); if (name === 'position' || name === 'normal' || name === 'color') for (const [to, at, out, shade] of dark) { if (!out && name !== 'position') continue; const v = name === 'position' ? at : out, unit = a.normalized ? { 1: 127, 2: 32767, 4: 1 }[B.BYTES_PER_ELEMENT] : 1; for (let j = 0; j < 3; j++) B[(n + to) * k + j] = name === 'color' ? B[(n + to) * k + j] * shade : v[j] * unit; } g.setAttribute(name, new T.BufferAttribute(B, k, a.normalized)); }
  const J = new I.constructor(I.length + more.length); J.set(I); J.set(more, I.length); g.setIndex(new T.BufferAttribute(J, 1)); return more.length / 3;
}
/** the bottom of a short sleeve: the hem, a ring further in, the middle. → [which new point (below 0: an old one that moves), where, which way it looks, how dark] */
function sleeves(m, p, W, I, next, bone, names, from, cloth, more, n) {
  const out = [], up = new Int32Array(n).map((_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = (i) => new T.Vector3(p.getX(i), p.getY(i), p.getZ(i)); for (let i = 0; i < I.length; i += 3) { up[top(W[I[i]])] = top(W[I[i + 1]]); up[top(W[I[i + 1]])] = top(W[I[i + 2]]); }
  const has = {}; for (let i = 0; i < n; i++) { const c = top(W[i]); (has[c] = has[c] || {})[bone(i)] = 1; }
  for (const S of ['L', 'R']) {
    const arm = 'arm' + S, joint = (b) => new T.Vector3().setFromMatrixPosition(new T.Matrix4().copy(m.bindMatrixInverse).multiply(m.skeleton.boneInverses[names.indexOf(b)].clone().invert())); if (names.indexOf(arm) < 0) continue;
    const J = joint(arm), u = joint('fore' + S).sub(J).normalize(), seen = new Set(), rings = []; // every open edge that goes round the upper arm
    for (const first of next.keys()) { const l = []; let c = first; if (bone(first) !== arm) continue; while (c !== undefined && !seen.has(c)) { seen.add(c); l.push(c); const q = next.get(c); c = q && q.find((x) => !seen.has(x)); } if (l.length < 9 || l.some((i) => bone(i) !== arm) || !next.get(l[l.length - 1]).includes(first)) continue; const mid = new T.Vector3(); for (const i of l) mid.addScaledVector(at(i), 1 / l.length); rings.push({ l, mid, r: l.reduce((r, i) => r + at(i).distanceTo(mid), 0) / l.length, of: has[top(first)] }); }
    const hem = rings.find((r) => r.of.chest); if (!hem || rings.some((r) => r !== hem && r.r < 0.65 * hem.r && !r.of['hand' + S])) continue; // some have a bottom already
    const deep = hem.mid.clone().sub(J).dot(u), axis = new T.Vector3(), skin = []; for (let i = 0; i < n; i++) if (bone(i) === arm && has[top(W[i])]['hand' + S]) skin.push([i, at(i).sub(J).dot(u)]); if (!skin.length) continue;
    let end = 9, low = 9, num = 0; for (const [, d] of skin) end = Math.min(end, d); for (const [i, d] of skin) if (d < end + 0.03) { axis.add(at(i)); num++; } axis.multiplyScalar(1 / num); for (const i of hem.l) low = Math.min(low, at(i).sub(J).dot(u)); // where the arm begins in there
    const short = end - (low - 0.035); if (short > 0) { for (const [i, d] of skin) if (d < end + 0.02) out.push([i - n, at(i).addScaledVector(u, -short * (1 - (d - end) / 0.02)).toArray(), null, 1]); end -= short; axis.addScaledVector(u, -short); } // an arm that begins at the hem, or before it: longer, until it reaches in
    const inner = Math.max(end + 0.008, Math.min(deep - 0.006, low - 0.012)), foot = axis.addScaledVector(u, inner - axis.clone().sub(J).dot(u)), l = hem.l, k = l.length, base = from.length, put = (i, v, shade, o) => { out.push([from.length, v.toArray(), o.toArray(), shade]); from.push(i); cloth.push(i); };
    for (const i of l) { const v = at(i); put(i, v.addScaledVector(foot.clone().sub(v).normalize(), 0.002), 0.5, u); } for (const i of l) { const v = at(i), d = v.clone().sub(foot); d.addScaledVector(u, -d.dot(u)); put(i, foot.clone().addScaledVector(d, 0.6), 0.22, d.normalize().multiplyScalar(-0.6).addScaledVector(u, 0.8).normalize()); } put(l[0], foot, 0.12, u);
    const way = (() => { let q = 0; for (let i = 0; i < k; i++) { const v = at(l[i]).sub(foot), w = at(l[(i + 1) % k]).sub(foot); q += v.cross(w).dot(u); } return q > 0; })(), add = (a, b, c) => more.push(n + base + a, n + base + (way ? b : c), n + base + (way ? c : b));
    for (let i = 0; i < k; i++) { const j = (i + 1) % k; add(i, j, k + i); add(j, k + j, k + i); add(k + i, k + j, 2 * k); }
  }
  return out;
}
