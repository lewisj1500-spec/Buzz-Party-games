// Vic comes apart, a little every round (rude version only): bow tie crooked, a lock loose, … twelve steps, the last one with the tie round his head. tools/blender/base_host_apart.py made them and put them
// behind his body in people-host.glb: points that go somewhere else, triangles that go away, new pieces. Here they are put together into one body, only when the step changes: nothing for every frame to do, and no more
// draw calls than before. Step 0 is the file's own body, untouched. people.js: body.wear(0 … 12)
import * as T from '../vendor/three.js';

/** the twelve steps from someone's file, or null: most people keep themselves together */
export async function unpack(g) { let a = null; g.scene.traverse((x) => { if (x.userData.apart) a = x.userData.apart; }); return a && { a, b: await g.parser.getDependency('bufferView', a.data), pink: 0 }; }
const on = (a, n) => Object.keys(a.steps).filter((k) => n >= a.steps[k][0] && n <= a.steps[k][1]);
const raw = (A) => (A.isInterleavedBufferAttribute ? [A.data.array, A.data.stride, A.offset] : [A.array, A.itemSize, 0]);

/** the body as it is after n steps. base: the geometry from the file */
function body({ a, b }, base, n) {
  const st = on(a, n), A = base.attributes, N = A.position.count, W = a.new, P = a.pieces.filter((p) => st.includes(p[0]) && !st.includes(p[5])), more = P.reduce((s, p) => s + p[2], 0), g = new T.BufferGeometry(), out = {}, scale = 2 / 32767;
  const kind = { position: Int16Array, normal: Int8Array, uv: Uint16Array, uv1: Uint16Array, color: Uint8Array, skinIndex: Uint8Array, skinWeight: Uint8Array };
  for (const name in A) {
    const k = A[name].itemSize, [src, step, o] = raw(A[name]), D = out[name] = new src.constructor((N + more) * k); if (step === k) D.set(src.subarray(o, o + N * k)); else for (let i = 0; i < N; i++) for (let j = 0; j < k; j++) D[i * k + j] = src[i * step + o + j];
    if (kind[name]) { const S = new kind[name](b, W[name], W.count * k); let at = N * k; for (const p of P) { const from = p[1] * k, len = p[2] * k; if (name === 'position') for (let i = 0; i < len; i++) D[at + i] = S[from + i] * scale; else D.set(S.subarray(from, from + len), at); at += len; } }
    g.setAttribute(name, new T.BufferAttribute(D, k, A[name].normalized));
  }
  const pos = raw(A.position); // where the points were
  for (const k of st) for (const [m, at, by, turn, joint, weight] of a.moves[k] || []) {
    const I = new Uint16Array(b, at, m), M = new Int16Array(b, by, m * 3), R = new Int8Array(b, turn, m * 3), J = joint === undefined ? null : new Uint8Array(b, joint, m * 4), Q = J && new Uint8Array(b, weight, m * 4);
    for (let i = 0; i < m; i++) { const v = I[i]; for (let j = 0; j < 3; j++) { out.position[v * 3 + j] = pos[0][v * pos[1] + pos[2] + j] + M[i * 3 + j] / 32767; out.normal[v * 3 + j] = R[i * 3 + j]; } if (J) for (let j = 0; j < 4; j++) { out.skinIndex[v * 4 + j] = J[i * 4 + j]; out.skinWeight[v * 4 + j] = Q[i * 4 + j]; } }
  }
  const I = base.index.array, tris = I.length / 3, gone = new Uint8Array(tris); for (const k of st) if (a.hides[k]) for (const i of new Uint16Array(b, a.hides[k][1], a.hides[k][0])) gone[i] = 1; if (st.includes('open')) gone.fill(1, a.tris); // the strips gusset.js has sewn are for a buttoned coat
  const X = new (N + more > 65535 ? Uint32Array : Uint16Array)(I.length + P.reduce((s, p) => s + p[4] * 3, 0)), T_ = new Uint16Array(b, W.index, a.pieces.reduce((s, p) => s + p[4] * 3, 0)); let e = 0, v0 = N; for (let i = 0; i < tris; i++) if (!gone[i]) { X[e++] = I[i * 3]; X[e++] = I[i * 3 + 1]; X[e++] = I[i * 3 + 2]; }
  for (const p of P) { for (let i = p[3] * 3, z = i + p[4] * 3; i < z; i++) X[e++] = T_[i] - p[1] + v0; v0 += p[2]; }
  g.setIndex(new T.BufferAttribute(X.subarray(0, e), 1)); return g;
}
/** cheeks and nose. k: 0 to 1 */
function blush(o, geometry, k) {
  if (o.pink === k) return; o.pink = k; const [m, at, how] = o.a.pink, I = new Uint16Array(o.b, at, m), H = new Uint8Array(o.b, how, m), c = geometry.attributes.color, d = c.array; if (!o.pale) o.pale = d.slice();
  for (let i = 0; i < m; i++) { const v = I[i] * 4, q = 1 - 0.34 * k * H[i] / 255; d[v + 1] = Math.round(o.pale[v + 1] * q); d[v + 2] = Math.round(o.pale[v + 2] * (0.1 + 0.9 * q)); } c.needsUpdate = true;
}
/** put the meshes made from the file's meshes into step n. → how heavy his lids are */
export function wear(o, made, files, n) {
  const st = on(o.a, n), k = st.includes('pink') ? 0.55 + 0.45 * Math.min(1, (n - o.a.steps.pink[0]) / 6) : 0;
  made.forEach((x, i) => { const base = files[i].geometry; if (/head/.test(x.name)) blush(o, base, k); if (!/body/.test(x.name) || (!n && x.geometry === base)) return; const was = x.geometry; x.geometry = n ? body(o, base, n) : base; if (was !== base) was.dispose(); });
  return k * 0.3;
}
