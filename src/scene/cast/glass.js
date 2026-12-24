// A glass, a cup, a bottle in his hands. holder(body).set(thing, 'R', { r: how thick where he holds it, h: how high, at: where the hand is, above the bottom }): the thing stands with its bottom at 0, 0, 0 and upright (+y). While he does something else the hand stays before his body and the glass stays level (act.js); what a scene writes under tL, tR tips it (towards him; below 0: over to his other hand, as if pouring), and contact 'lips' takes its rim to his mouth.
// One for each hand. set(null, 'R') empties the hand; what was in it comes back.
import * as T from '../vendor/three.js';

export function holder(body) {
  const V = () => new T.Vector3(), Q = () => new T.Quaternion(), p = V(), up = V(), q = Q(), q1 = Q(), ID = Q(), X = new T.Vector3(1, 0, 0), Z = new T.Vector3(0, 0, 1), M = new T.Matrix4(), has = ['L', 'R'].map((S) => { const at = new T.Group(); at.name = 'glass' + S; at.visible = false; body.root.add(at); return { S, d: S === 'L' ? 1 : -1, at, thing: null, k: 0, r: 0.037, h: 0.095, hold: 0.045 }; }), side = (S) => has[S === 'L' ? 0 : 1];
  const set = (x, hand, how = {}) => { const H = side(hand || (!x && has[0].thing ? 'L' : 'R')), was = H.thing; if (was) H.at.remove(was); H.thing = x || null; if (x) { H.r = how.r || 0.037; H.h = how.h || 0.095; H.hold = how.at || 0.045; x.position.set(0, 0, 0); x.quaternion.identity(); H.at.add(x); } return was; };
  const update = (dt) => {
    const R = body.raw && body.raw.glass ? body.raw : null; for (let i = 0; i < 2; i++) {
      const H = has[i], G = R ? R.glass[i] : null; H.k += ((H.thing ? 1 : 0) - H.k) * (1 - Math.exp(-dt * 7)); if (H.k < 0.01) H.k = 0; if (G) { G.k = H.k; if (H.thing) { G.r = H.r; G.h = H.h; G.at = H.hold; } } H.at.visible = !!H.thing; if (!H.thing) continue;
      const hand = body.joints['hand' + H.S], sip = G ? G.lips : 0; body.root.updateWorldMatrix(true, false); hand.updateWorldMatrix(true, false); if (R) R.held(H.d, H.r, p); else p.set(H.d * body.palm[0] * (H.r + 0.02), -0.075, body.palm[2] * (H.r + 0.02));
      p.applyMatrix4(hand.matrixWorld); body.root.worldToLocal(p); q.copy(ID); if (G && G.tilt < -0.01) q.setFromAxisAngle(Z, -H.d * G.tilt); else if (sip > 0.01 || (G && Math.abs(G.tilt) > 0.01)) { M.copy(body.root.matrixWorld).invert().multiply(body.joints.head.matrixWorld); q1.setFromRotationMatrix(M).slerp(ID, 1 - sip).multiply(q.setFromAxisAngle(X, -G.tilt)); q.copy(q1); }
      H.at.quaternion.copy(q); H.at.position.copy(p).sub(up.set(0, H.hold, 0).applyQuaternion(q));
    }
  };
  return { set, update, get thing() { return (has[1].thing || has[0].thing); }, dispose() { for (const H of has) body.root.remove(H.at); } };
}
