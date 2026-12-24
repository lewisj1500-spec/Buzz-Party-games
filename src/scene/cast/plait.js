// A plait that hangs and swings by itself: four joints below the head (plait, plait2 …) that follow a string of points with weight. It keeps out of the head and the back.
// const swing = plait(joints) · every frame, when the body has its pose: swing(dt). Any body with those joints may use it.
import * as T from '../vendor/three.js';
const SEG = [0.12, 0.12, 0.12, 0.17], NAMES = ['plait', 'plait2', 'plait3', 'plait4'], DOWN = new T.Vector3(0, -1, 0), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), D = new T.Vector3(), M = new T.Matrix4();

export function plait(J) {
  const n = NAMES.length, P = [], O = [], at = new T.Vector3(); for (let i = 0; i <= n; i++) { P.push(new T.Vector3()); O.push(new T.Vector3()); } let begun = false;
  /** push a point out of a ball */
  const out = (p, c, r) => { D.subVectors(p, c); const l = D.length(); if (l < r && l > 1e-5) p.addScaledVector(D, (r - l) / l); };
  return (dt) => {
    J.head.updateWorldMatrix(true, false); J.plait.updateWorldMatrix(false, false); A.setFromMatrixPosition(J.plait.matrixWorld); const e = J.head.matrixWorld.elements, k = Math.hypot(e[4], e[5], e[6]); // k: how big they are drawn
    const jump = begun ? A.distanceTo(at) > 0.8 * k : true; if (!begun) { P.forEach((p, i) => { p.copy(A); p.y -= 0.13 * i * k; O[i].copy(p); }); begun = true; } else if (jump) for (let i = 0; i <= n; i++) { D.subVectors(A, at); P[i].add(D); O[i].add(D); }
    B.set(0, 0.27, -0.03).applyMatrix4(J.head.matrixWorld); J.chest.updateWorldMatrix(true, false); C.set(0, 0, -0.02).applyMatrix4(J.chest.matrixWorld);
    const from = jump ? A : at, steps = Math.max(1, Math.min(6, Math.ceil(dt / 0.017))), h = dt / steps, keep = Math.exp(-2.6 * h);
    for (let q = 1; q <= steps && h > 0; q++) {
      O[0].copy(P[0]); P[0].lerpVectors(from, A, q / steps);
      for (let i = 1; i <= n; i++) { const p = P[i], o = O[i]; D.subVectors(p, o).multiplyScalar(keep); const l = D.length(), top = 0.35 * k; if (l > top) D.multiplyScalar(top / l); o.copy(p); p.add(D); p.y -= 13 * k * h * h; }
      for (let r = 0; r < 5; r++) for (let i = 1; i <= n; i++) { const a = P[i - 1], p = P[i], L = SEG[i - 1] * k; D.subVectors(p, a); const l = D.length() || 1, m = (L - l) / l; if (i === 1) p.addScaledVector(D, m); else { p.addScaledVector(D, m * 0.6); a.addScaledVector(D, -m * 0.4); } out(p, B, 0.285 * k); out(p, C, 0.2 * k); }
    }
    at.copy(A);
    for (let i = 0; i < n; i++) { const j = J[NAMES[i]], up = j.parent; if (i) up.updateWorldMatrix(false, false); D.copy(P[i + 1]).applyMatrix4(M.copy(up.matrixWorld).invert()).sub(j.position); if (D.lengthSq() > 1e-8) j.quaternion.setFromUnitVectors(DOWN, D.normalize()); }
  };
}
