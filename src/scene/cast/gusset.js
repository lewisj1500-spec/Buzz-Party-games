// Nobody sees an armpit while the arms hang, so the models (tools/blender/base_*.py) have none: under the sleeve there is a hole, and it shows as soon as somebody cheers.
// gusset(mesh) sews it up once, when the file is unpacked: a strip of the sleeve's own cloth between the edge of the coat and the edge of the sleeve, about 50 triangles a side.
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
  if (!more.length) return 0;
  for (const name in A) { const a = A[name], k = a.itemSize, src = a.isInterleavedBufferAttribute ? a.data.array : a.array, B = new src.constructor((n + from.length) * k), step = a.isInterleavedBufferAttribute ? a.data.stride : k, o = a.isInterleavedBufferAttribute ? a.offset : 0, take = (to, i) => { for (let j = 0; j < k; j++) B[to * k + j] = src[i * step + o + j]; }; for (let i = 0; i < n; i++) take(i, i); from.forEach((i, j) => take(n + j, /^uv/.test(name) ? cloth[j] : i)); g.setAttribute(name, new T.BufferAttribute(B, k, a.normalized)); }
  const J = new I.constructor(I.length + more.length); J.set(I); J.set(more, I.length); g.setIndex(new T.BufferAttribute(J, 1)); return more.length / 3;
}
