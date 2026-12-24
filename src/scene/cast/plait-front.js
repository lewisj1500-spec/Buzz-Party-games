// A plait that lies over the shoulder, down the front of the clothes, and swings by itself: four joints (plait, plait2 …) that follow a string of points with weight. (plait.js: one that hangs free from the head.)
// const swing = plaitFront(joints, way) · every frame, when the body has its pose: swing(dt). way: the five points it was modelled through, seen from the chest (the file of the person knows them).
import * as T from '../vendor/three.js';
const NAMES = ['plait', 'plait2', 'plait3', 'plait4'], DOWN = new T.Vector3(0, -1, 0), A = new T.Vector3(), D = new T.Vector3(), M = new T.Matrix4(), I = new T.Matrix4();

export function plaitFront(J, way) {
  const n = NAMES.length, G = way.map((p) => new T.Vector3(...p)), P = G.map(() => new T.Vector3()), O = G.map(() => new T.Vector3()), at = new T.Vector3(), LEN = G.slice(1).map((p, i) => p.distanceTo(G[i])); let begun = false;
  /** how far out the clothes lie at the height y, seen from the chest; outside beside the arm they fall away */
  const front = (x, y) => { let i = 1; while (i < n && y < G[i].y) i++; const a = G[i - 1], b = G[i], k = Math.min(1, Math.max(0, (a.y - y) / Math.max(1e-4, a.y - b.y))), side = a.x + (b.x - a.x) * k; return a.z + (b.z - a.z) * k - Math.max(0, x - side - 0.03) * 0.8; };
  return (dt) => {
    J.chest.updateWorldMatrix(true, false); const W = J.chest.matrixWorld, e = W.elements, k = Math.hypot(e[4], e[5], e[6]); I.copy(W).invert(); A.copy(G[0]).applyMatrix4(W); // k: how big they are drawn
    const jump = !begun || A.distanceTo(at) > 0.8 * k; if (jump) { G.forEach((g, i) => { P[i].copy(g).applyMatrix4(W); O[i].copy(P[i]); }); begun = true; at.copy(A); }
    const steps = Math.max(1, Math.min(6, Math.ceil(dt / 0.017))), h = dt / steps, keep = Math.exp(-3.4 * h);
    for (let q = 1; q <= steps && h > 0; q++) {
      O[0].copy(P[0]); P[0].lerpVectors(at, A, q / steps);
      for (let i = 1; i <= n; i++) { const p = P[i], o = O[i]; D.subVectors(p, o).multiplyScalar(keep); const l = D.length(), top = 0.2 * k; if (l > top) D.multiplyScalar(top / l); o.copy(p); p.add(D); p.y -= 9.8 * k * h * h; p.lerp(D.copy(G[i]).applyMatrix4(W), 1.8 * h); } // and it remembers how it was combed
      for (let r = 0; r < 4; r++) for (let i = 1; i <= n; i++) {
        const a = P[i - 1], p = P[i], L = LEN[i - 1] * k; D.subVectors(p, a); const l = D.length() || 1, m = (L - l) / l; if (i === 1) p.addScaledVector(D, m); else { p.addScaledVector(D, m * 0.6); a.addScaledVector(D, -m * 0.4); }
        D.copy(p).applyMatrix4(I); const x = Math.min(G[0].x + 0.05, Math.max(G[n].x - 0.05, D.x)), y = Math.min(G[0].y - 0.02 * i, D.y), z = Math.max(D.z, front(x, y)); if (x !== D.x || y !== D.y || z !== D.z) { p.lerp(D.set(x, y, z).applyMatrix4(W), 0.8); O[i].lerp(p, 0.12); } // on the cloth, not in it; it rubs a little
      }
    }
    at.copy(A);
    for (let i = 0; i < n; i++) { const j = J[NAMES[i]], up = j.parent; if (i) up.updateWorldMatrix(false, false); D.copy(P[i + 1]).applyMatrix4(M.copy(up.matrixWorld).invert()).sub(j.position); if (D.lengthSq() > 1e-8) j.quaternion.setFromUnitVectors(DOWN, D.normalize()); }
  };
}
