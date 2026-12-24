// The two who keep the show going: staff('sandra'), the floor manager, and staff('gary'), the stagehand. → a body for Actor, like the presenter's. They never say a word: what they do is in plays-crew.js, by name:
//   signup signnext signtap signdrop signdown headshake nod facepalm wrapup cutthroat watch sigh shrug, with actor.react(name) → promise. After signup, signnext and signtap they go on holding the card up (signhold), after signdrop low (signlow), until signdown.
// body.sign: the cue cards, 0.70 x 0.50 m. sign.front and sign.back are groups: put a card in there (its middle at 0, 0, 0, the words towards +z). Before signnext the next one goes into sign.back; when it is over that one is sign.front. sign.out: whether there are any to be seen (signup brings them along; set it to false on a cut and they are gone, then she has her clipboard again).
import * as T from '../vendor/three.js';
import { person, fetchPerson } from './people.js';
import { crewFace } from './crew-faces.js';
import { holder } from './glass.js';

const WHO = { sandra: { kind: 13, file: 'sandra' }, gary: { kind: 14, file: 'gary' } }, s = Math.sin;
export const prepareStaff = (name) => fetchPerson(WHO[name].file);
export function staff(name) {
  const me = WHO[name], body = person(me.file, { kind: me.kind, roams: true, idle: (t, P) => { P('chest', 0.012 * s(t * 1.3)); P('head', 0, 0.1 * s(t * 0.4)); }, act: crewFace(name) }), update = body.update, dispose = body.dispose; body.top = -1; // nothing stands in front of them
  const V = () => new T.Vector3(), Q = () => new T.Quaternion(), pack = [new T.Group(), new T.Group()], P = V(), O = V(), W = V(), H = V(), wasQ = Q(), q = Q(), q1 = Q(), q2 = Q(), off = Q(), Z = new T.Vector3(0, 0, 1), ID = Q(), SIDE = Q().setFromEuler(new T.Euler(0.06, -1.45, 0.04, 'YXZ')), offP = V(), wasP = V(), pull = [0, 0, 0, 0], offU = [0, 0, 0, 0], X = new T.Vector3(1, 0, 0); let waft = 0, high = 0, now = 0, flips = 0, carry = 1, on = '', seen = false, board = null, there = 1;
  for (const g of pack) { g.visible = false; body.root.add(g); }
  const glass = holder(body); /** a glass, a bottle, a mug in their hands: glass.js */ body.glass = glass.set;
  body.sign = { get front() { return pack[now]; }, get back() { return pack[1 - now]; }, out: false };
  /** a hand as it really is, once everything has been added up: its palm, seen from the feet */
  const palm = (i, out) => { const S = i ? 'R' : 'L', d = i ? -1 : 1, h = body.joints['hand' + S], n = body.palm; h.updateWorldMatrix(true, false); out.set(n[0] * d * 0.018, -0.075, n[2] * 0.018).applyMatrix4(h.matrixWorld); return body.root.worldToLocal(out); };
  body.update = (dt, t) => {
    update(dt, t); glass.update(dt); const C = body.raw && body.raw.acted && body.raw.on ? body.raw : null, c = C && C.card; if (c && c.flips !== flips) { flips = c.flips; now = 1 - now; for (let i = 0; i < 4; i++) pull[i] = 0; } if (c && c.carry < 0.5) body.sign.out = true;
    if (!board) board = body.root.getObjectByName('board') || null; if (board) { there += ((body.sign.out || (body.raw && body.raw.acted && body.raw.busy) ? 0 : 1) - there) * (1 - Math.exp(-dt * 22)); board.scale.setScalar(there < 0.02 ? 1e-4 : there); } const show = body.sign.out; for (const g of pack) g.visible = show; if (!show) return; carry += ((c ? c.carry : 1) - carry) * (1 - Math.exp(-dt * 16));
    // hanging: the hand has it by the long edge, the words towards the leg
    body.root.updateWorldMatrix(true, false); palm(0, H); O.set(0.035, -0.225, 0.03).add(H); q1.copy(SIDE);
    if (c) { let w = 0; const apart = C.W.R.pull > 0.02 && c.pull[1] < -0.01; W.set(0, 0, 0); for (let i = 0; i < 2; i++) if (c.grip[i] > 0.05 && !(i && apart)) { palm(i, P); W.addScaledVector(P.sub(c.plan[i]), c.grip[i]); w += c.grip[i]; } if (w > 0) W.multiplyScalar(Math.min(1, w) / w); P.copy(c.p).add(W); if (C.on.name + C.on.at !== on) { on = C.on.name + C.on.at; off.copy(c.q).invert().premultiply(wasQ); offP.copy(wasP).sub(P); for (let i = 0; i < 4; i++) offU[i] = pull[i] - c.pull[i]; if (!seen) { off.identity(); offP.set(0, 0, 0); offU.fill(0); } } { const e = Math.exp(-dt * 11); off.slerp(ID, 1 - e); offP.multiplyScalar(e); P.add(offP); for (let i = 0; i < 4; i++) { offU[i] *= e; pull[i] = c.pull[i] + offU[i]; } wasP.copy(P); } /* a scene that is broken off goes over into the next one, the card as well as the hands */ q.copy(off).multiply(c.q); wasQ.copy(q); P.lerp(O, carry); P.z += 0.44 * carry * (1 - carry); /* on the way up its edge passes the belly */ q.slerp(q1, carry * carry); } else { P.copy(O); q.copy(q1); wasQ.copy(q); wasP.copy(P); on = ''; pull.fill(0); }
    { const v = c && dt > 0 ? (pull[1] - high) / dt : 0, to = Math.max(-0.3, Math.min(0.13, 0.2 * v)); high = pull[1]; waft += ((Math.abs(v) < 9 ? to : 0) - waft) * (1 - Math.exp(-dt * 14)); } // it is only cardboard: the lower edge stays behind in the air
    seen = true; for (let i = 0; i < 2; i++) { const g = pack[i], f = i === now, u = f && c ? pull : null; g.quaternion.copy(q); if (u) g.quaternion.multiply(q2.setFromAxisAngle(Z, u[3])).multiply(q2.setFromAxisAngle(X, waft)); g.position.set(u ? u[0] : 0, u ? u[1] : 0, (f ? 0.006 : -0.006) + (u ? u[2] : 0) - (u ? 0.25 * Math.sin(waft) : 0)).applyQuaternion(q).add(P); }
  };
  body.dispose = () => { glass.dispose(); for (const g of pack) body.root.remove(g); dispose(); }; return body;
}
