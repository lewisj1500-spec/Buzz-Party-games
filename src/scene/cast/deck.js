// The presenter's cue cards, six of them, in his left hand. They lie on his palm; when they slip, the one on top slips furthest. One mesh, and nothing at all to draw while they are in his pocket.
import * as T from '../vendor/three.js';

const N = 6, W = 0.15, H = 0.1, THICK = 0.0016, V = () => new T.Vector3();
/** one card: four grey lines of writing and a gold corner on the side he reads, gold with a pale edge on the other */
function card() {
  const P = [], C = [], face = new T.Color('#f7f1e3'), back = new T.Color('#f3ead6'), mid = new T.Color('#d99a2b'), ink = new T.Color('#5a6072'), gold = new T.Color('#c9964e');
  const quad = (x0, x1, y0, y1, z, c, flip) => { const q = [[x0, y0], [x1, y0], [x1, y1], [x0, y0], [x1, y1], [x0, y1]]; if (flip) q.reverse(); for (const [x, y] of q) { P.push(x, y, z); C.push(c.r, c.g, c.b); } };
  quad(-W / 2, W / 2, -H / 2, H / 2, THICK / 2, face); quad(-W / 2, W / 2, -H / 2, H / 2, -THICK / 2, back, true); quad(-W / 2 + 0.013, W / 2 - 0.013, -H / 2 + 0.013, H / 2 - 0.013, -THICK / 2 - 0.0004, mid, true); quad(-W / 2 + 0.012, -W / 2 + 0.034, H / 2 - 0.02, H / 2 - 0.01, THICK / 2 + 0.0004, gold);
  for (let i = 0; i < 4; i++) quad(-W / 2 + 0.012, W / 2 - (i === 3 ? 0.06 : 0.012 + 0.01 * (i % 2)), H / 2 - 0.036 - i * 0.015, H / 2 - 0.031 - i * 0.015, THICK / 2 + 0.0004, ink); return { P, C };
}
/** → { root: for the left hand, set(there, slip (below 0: pulled right into the palm), palm: which way the palm looks, from the hand's own joint) } */
export function deck() {
  const one = card(), n = one.P.length / 3, g = new T.BufferGeometry(), pos = new Float32Array(n * 3 * N), nor = new Float32Array(n * 3 * N), col = new Float32Array(n * 3 * N), mesh = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })), q = new T.Quaternion(), base = new T.Quaternion(), e = new T.Euler(), v = V(), c = V(), X = V(), Y = V(), Z = V(), M = new T.Matrix4();
  for (let i = 0; i < N; i++) col.set(one.C, i * n * 3); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); mesh.frustumCulled = false; mesh.castShadow = true; mesh.name = 'cards'; mesh.visible = false; let was = '';
  return {
    root: mesh,
    set(there, slip, palm, reach) {
      mesh.visible = there > 0.02; if (!mesh.visible) return; const key = there.toFixed(3) + slip.toFixed(3); if (key === was) return; was = key;
      Z.copy(palm).normalize(); Y.set(0, 1, 0).addScaledVector(Z, -Z.y).normalize(); X.crossVectors(Y, Z); base.setFromRotationMatrix(M.makeBasis(X, Y, Z)); const k = Math.min(1, there);
      for (let i = 0; i < N; i++) {
        const a = Math.max(0, slip * 1.5 - (N - 1 - i) * 0.17), d = i % 2 ? 1 : -1, off = 0.115 * a * (0.8 + 0.08 * i) + 0.07 * Math.min(0, slip); q.copy(base).multiply(new T.Quaternion().setFromEuler(e.set(-0.55 * a, 0.12 * d * a, (0.5 + 0.13 * i) * d * a + 0.012 * d)));
        c.copy(Z).multiplyScalar(0.024 + i * (THICK + 0.0006) + 0.02 * a).addScaledVector(Y, -reach - off).addScaledVector(X, 0.05 * d * a);
        for (let j = 0; j < n; j++) { const o = (i * n + j) * 3; v.set(one.P[j * 3] * k, one.P[j * 3 + 1] * k, one.P[j * 3 + 2]).applyQuaternion(q).add(c); pos[o] = v.x; pos[o + 1] = v.y; pos[o + 2] = v.z; const side = j >= 6 && j < 18 ? -1 : 1; v.set(0, 0, side).applyQuaternion(q); nor[o] = v.x; nor[o + 1] = v.y; nor[o + 2] = v.z; }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    },
    dispose() { g.dispose(); mesh.material.dispose(); },
  };
}
