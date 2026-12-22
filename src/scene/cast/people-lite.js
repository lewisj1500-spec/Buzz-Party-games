// Fewer triangles, same look: edge-collapse simplifier for the sculpted people. Vertices keep their own normals, colours and weights,
// so flat stretches lose triangles while curves, colour edges and joints keep theirs.

/** I: triangle list, P: positions, n0/n1: vertex range. o: {eps: allowed drift in metres, long: longest edge, keep(a, b) → true to leave an edge alone} → new triangle list */
export function simplify(I, P, n0, n1, o) {
  const N = n1 - n0, L = I.length, T = L / 3, tri = new Int32Array(L), dead = new Uint8Array(T), Q = new Float64Array(N * 10), nx = new Float64Array(L), X = new Float64Array(N * 3), of = [], r1 = new Float64Array(N), r2 = new Float64Array(N), m = [0, 0, 0];
  for (let i = 0; i < L; i++) tri[i] = I[i] - n0; for (let i = 0; i < N * 3; i++) X[i] = P[n0 * 3 + i]; for (let i = 0; i < N; i++) of.push([]);
  const plane = (a, b, c) => {
    a *= 3; b *= 3; c *= 3; const x0 = X[a], y0 = X[a + 1], z0 = X[a + 2], ux = X[b] - x0, uy = X[b + 1] - y0, uz = X[b + 2] - z0, vx = X[c] - x0, vy = X[c + 1] - y0, vz = X[c + 2] - z0, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
    if (l < 1e-12) return false; m[0] = x / l; m[1] = y / l; m[2] = z / l; return true;
  };
  for (let t = 0; t < T; t++) {
    const i = t * 3, a = tri[i], b = tri[i + 1], c = tri[i + 2]; if (!plane(a, b, c)) m[0] = m[1] = m[2] = 0; const x = m[0], y = m[1], z = m[2], d = -(x * X[a * 3] + y * X[a * 3 + 1] + z * X[a * 3 + 2]); nx[i] = x; nx[i + 1] = y; nx[i + 2] = z;
    for (let k = 0; k < 3; k++) { const v = tri[i + k], q = v * 10, p = tri[i + (k + 1) % 3], s = tri[i + (k + 2) % 3]; of[v].push(t); Q[q] += x * x; Q[q + 1] += x * y; Q[q + 2] += x * z; Q[q + 3] += x * d; Q[q + 4] += y * y; Q[q + 5] += y * z; Q[q + 6] += y * d; Q[q + 7] += z * z; Q[q + 8] += z * d; Q[q + 9] += d * d; r1[v] += p - s; r2[v] += p * p - s * s; }
  }
  const rim = (v) => r1[v] !== 0 || r2[v] !== 0; // a closed fan of triangles cancels out; an open edge does not
  // how far the surfaces round a and b would be from v
  const err = (a, b, v) => { const x = X[v * 3], y = X[v * 3 + 1], z = X[v * 3 + 2], A = a * 10, B = b * 10; return (Q[A] + Q[B]) * x * x + (Q[A + 4] + Q[B + 4]) * y * y + (Q[A + 7] + Q[B + 7]) * z * z + Q[A + 9] + Q[B + 9] + 2 * ((Q[A + 1] + Q[B + 1]) * x * y + (Q[A + 2] + Q[B + 2]) * x * z + (Q[A + 3] + Q[B + 3]) * x + (Q[A + 5] + Q[B + 5]) * y * z + (Q[A + 6] + Q[B + 6]) * y + (Q[A + 8] + Q[B + 8]) * z); };
  const L2 = o.long * o.long, mark = new Int32Array(N); let stamp = 0;
  // may vertex b move onto a? No flipped faces, no slivers, no over-long edges
  const fits = (a, b) => {
    const A = of[a], B = of[b], ax = X[a * 3], ay = X[a * 3 + 1], az = X[a * 3 + 2]; let shared = 0, common = 0;
    for (let q = 0; q < B.length; q++) {
      if (dead[B[q]]) continue; const i = B[q] * 3; let u = tri[i], v = tri[i + 1], w = tri[i + 2]; if (u === a || v === a || w === a) { shared++; continue; }
      for (let k = 0; k < 3; k++) { const c = tri[i + k]; if (c === b) continue; const dx = X[c * 3] - ax, dy = X[c * 3 + 1] - ay, dz = X[c * 3 + 2] - az; if (dx * dx + dy * dy + dz * dz > L2) return false; }
      if (u === b) u = a; if (v === b) v = a; if (w === b) w = a; if (!plane(u, v, w) || m[0] * nx[i] + m[1] * nx[i + 1] + m[2] * nx[i + 2] < 0.55) return false;
    }
    if (shared !== 2) return false; stamp += 2; for (let q = 0; q < A.length; q++) if (!dead[A[q]]) for (let k = 0; k < 3; k++) mark[tri[A[q] * 3 + k]] = stamp;
    for (let q = 0; q < B.length; q++) if (!dead[B[q]]) for (let k = 0; k < 3; k++) { const v = tri[B[q] * 3 + k]; if (v !== a && v !== b && mark[v] === stamp) { mark[v] = stamp + 1; common++; } } return common === 2;
  };
  const eA = new Int32Array(L), eB = new Int32Array(L), eE = new Float64Array(L), hot = new Uint8Array(N);
  for (const f of [0.04, 0.2, 0.6, 1, 1, 1, 1, 1]) {
    const lim = o.eps * o.eps * f, list = []; let n = 0; hot.fill(0);
    for (let t = 0; t < T; t++) if (!dead[t]) for (let k = 0; k < 3; k++) { const a = tri[t * 3 + k], b = tri[t * 3 + (k + 1) % 3]; if (a > b || rim(a) || rim(b) || o.keep && o.keep(a + n0, b + n0)) continue; const e = Math.min(err(a, b, a), err(a, b, b)); if (e < lim) { eA[n] = a; eB[n] = b; eE[n] = e; list.push(n++); } }
    list.sort((x, y) => eE[x] - eE[y]);
    for (let j = 0; j < n; j++) {
      const u = eA[list[j]], v = eB[list[j]]; if (hot[u] || hot[v]) continue; let a = u, b = v; if (err(u, v, v) < err(u, v, u)) { a = v; b = u; } if (!fits(a, b)) { const c = a; a = b; b = c; if (err(a, b, a) > lim || !fits(a, b)) continue; }
      const B = of[b]; for (let q = 0; q < B.length; q++) { const t = B[q], i = t * 3; if (dead[t]) continue; if (tri[i] === a || tri[i + 1] === a || tri[i + 2] === a) { dead[t] = 1; continue; } for (let k = 0; k < 3; k++) if (tri[i + k] === b) tri[i + k] = a; of[a].push(t); plane(tri[i], tri[i + 1], tri[i + 2]); nx[i] = m[0]; nx[i + 1] = m[1]; nx[i + 2] = m[2]; }
      B.length = 0; for (let k = 0; k < 10; k++) Q[a * 10 + k] += Q[b * 10 + k]; hot[a] = hot[b] = 1;
    }
  }
  const out = []; for (let t = 0; t < T; t++) if (!dead[t]) out.push(tri[t * 3] + n0, tri[t * 3 + 1] + n0, tri[t * 3 + 2] + n0); return out;
}
/** very rough version for casting shadows: vertices snap to one per cell. same(v) names the moving part a vertex belongs to */
export function rough(I, P, cell, same) {
  const n = P.length / 3, R = new Int32Array(n), m = new Map(), seen = new Set(), out = [], q = (x) => Math.round(x / cell) + 64;
  for (let v = 0; v < n; v++) { const k = ((q(P[v * 3]) * 128 + q(P[v * 3 + 1])) * 128 + q(P[v * 3 + 2])) * 128 + same(v), h = m.get(k); if (h === undefined) { m.set(k, v); R[v] = v; } else R[v] = h; }
  for (let i = 0; i < I.length; i += 3) { const a = R[I[i]], b = R[I[i + 1]], c = R[I[i + 2]]; if (a === b || b === c || a === c) continue; const lo = Math.min(a, b, c), hi = Math.max(a, b, c), k = (lo * 32768 + a + b + c - lo - hi) * 32768 + hi; if (seen.has(k)) continue; seen.add(k); out.push(a, b, c); }
  return out;
}
