// The people of the studio, made with tools/blender/base_*.py on three film rigs by Blender Studio (CC-BY, credits in CREDITS.md and on the TV), one file each in assets/models/people-*.glb.
// person(name) → a body for Actor on the joints of rig.js. The file already holds shape, clothes, skin and light; here is how they move:
// clips.js was written for figures with short legs and big heads, so every pose is first translated to an adult's proportions (settle), then shoulders, forearms and fingers follow by themselves (follow).
import * as T from '../vendor/three.js';
import { REST } from '../rig.js';
import { glb } from '../glb.js';
import { reach } from '../clips.js';

const tv = /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast|Android|iPhone|iPad/i.test(navigator.userAgent), LOW = /[?&]gfx=low/.test(location.search) || (tv && !/[?&]gfx=high/.test(location.search));
const s = Math.sin, abs = Math.abs, V = (x, y, z) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const MAIN = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const PARENT = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck' }, SIDES = [['L', 1], ['R', -1]];
for (const [S] of SIDES) Object.assign(PARENT, { ['clav' + S]: 'chest', ['arm' + S]: 'clav' + S, ['delt' + S]: 'clav' + S, ['fore' + S]: 'arm' + S, ['twist' + S]: 'fore' + S, ['hand' + S]: 'fore' + S, ['thumb' + S]: 'hand' + S, ['fingA' + S]: 'hand' + S, ['fingB' + S]: 'fingA' + S, ['idxA' + S]: 'hand' + S, ['idxB' + S]: 'idxA' + S, ['leg' + S]: 'hips', ['shin' + S]: 'leg' + S, ['foot' + S]: 'shin' + S, ['eye' + S]: 'head' });
/** hints of clips.js that a body may listen to */
const HINTS = ['stance', 'slam', 'gait', 'aim'];
/** what a mood does to the face: how much of each expression in the file */
const MOOD = {
  idle: { smile: 0.16 }, happy: { laugh: 0.95 }, sad: { sad: 0.95 }, shock: { shock: 0.95 }, think: { think: 0.9 }, sleep: { blink: 1 }, angry: { angry: 0.9 }, dizzy: { oh: 0.45, blink: 0.38, sad: 0.3 }, smug: { smug: 0.95 },
};
const DROP = 0.26, OUT = 0.07; // shoulders hang lower and arms a little further out than they were modelled

export const file = (name) => glb('people-' + name);
const ready = {}; // name → parsed file, once it is there
/** fetch and unpack someone's file. body() can be called without it, but is empty until it has arrived */
export const fetchPerson = (name) => (ready[name] ? Promise.resolve(ready[name]) : file(name).then((g) => (ready[name] = tidy(g))));
function tidy(g) {
  const o = { nodes: {}, meshes: [], extra: {} };
  g.scene.traverse((x) => {
    if (x.name in PARENT) o.nodes[x.name] = { p: x.position.clone(), q: x.quaternion.clone() }; if (x.userData && x.userData.palm) o.extra = x.userData; if (!x.isSkinnedMesh) return;
    const m = x.material; if (m.alphaTest > 0) { m.side = T.DoubleSide; m.shadowSide = T.DoubleSide; if (!LOW) m.alphaToCoverage = true; } for (const k of ['map', 'normalMap']) if (m[k]) m[k].anisotropy = 4; m.envMapIntensity = 1.25; o.meshes.push(x);
  });
  return o;
}
const E = new T.Euler(), q0 = Q(), q1 = Q(), q2 = Q(), q3 = Q(), v0 = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0), ID = Q(), Y = V(0, 1, 0), Z = V(0, 0, 1);
/** how far below the hips a foot ends up, for legs of the given length */
const reachDown = (h, a, b, x, l1, l2) => { v0.set(0, -l1, 0).applyQuaternion(a); v1.set(0, -l2, 0).applyQuaternion(q0.copy(a).multiply(b)); return v0.add(v1).add(v2.set(x, -0.02, 0)).applyQuaternion(h).y; };

/** o: {idle(t, P, talking): the resting pose, mood: what 'idle' looks like on this face, hands(t, joints' rest places, talking) → {L|R: {at: [x, y, z] in body space, to: [direction of the fingers], w}}: hands put somewhere while waiting, gesture: {L|R: true} for hands that ignore the podium, tone: {joint: how much of a clip's movement stays}} */
export function person(name, o = {}) {
  const root = new T.Group(), joints = {}, rest = {}, bones = {}, idle = {}; root.name = 'person ' + name;
  for (const n in PARENT) { const g = new T.Group(); g.name = n; const r = REST[n]; if (r) g.position.set(r[1], r[2], r[3]); bones[n] = g; (PARENT[n] ? bones[PARENT[n]] : root).add(g); if (MAIN.includes(n)) { joints[n] = g; rest[n] = g.position.clone(); } }
  for (const n of HINTS) { joints[n] = new T.Object3D(); rest[n] = V(0, 0, 0); }
  const body = { root, joints, rest, palm: [-0.94, 0, -0.34], gesture: o.gesture || null }, own = o.mood || MOOD.idle, tone = Object.assign({ spine: 0.75, chest: 0.72, head: 0.72, neck: 0.95 }, o.tone);
  let D = null, faces = [], k1 = 0.4, k2 = 0.4, hipH = 0.9, stand = 0.08, cur = {}, want = own, wink = 1.5 + Math.random() * 3, shut = 0, talking = false, mouth = 0, gone = false, look = [0, 0, 0, 0], glance = 1, turn = 0, turnTo = 0, sway = Math.random() * 9; const curl = { L: 0.3, R: 0.3 }, aim = { L: 0, R: 0 }, grips = {}, aims = {}, pt = V(0, 0, 0), fd = V(0, 0, 0);
  const fill = (d) => {
    if (gone || D) return; D = d; for (const n in PARENT) { const r = d.nodes[n]; bones[n].position.copy(r.p); bones[n].quaternion.copy(r.q); if (rest[n]) rest[n].copy(r.p); }
    k1 = abs(rest.shinL.y); k2 = abs(rest.footL.y); hipH = rest.hips.y; stand = hipH + rest.legL.y - k1 - k2; if (d.extra.palm) body.palm = d.extra.palm;
    let sk = null; for (const m of d.meshes) { if (!sk) sk = new T.Skeleton(m.skeleton.bones.map((b) => bones[b.name]), m.skeleton.boneInverses); const x = new T.SkinnedMesh(m.geometry, m.material); x.name = m.name; x.bind(sk, new T.Matrix4()); x.boundingSphere = new T.Sphere(V(0, 0.9, 0), 2); x.castShadow = !/alpha/.test(m.name); x.receiveShadow = true; if (m.morphTargetDictionary) { x.morphTargetDictionary = m.morphTargetDictionary; x.morphTargetInfluences = m.morphTargetInfluences.map(() => 0); faces.push(x); } root.add(x); }
    follow();
  };
  /** clips speak of a body 1.6 high with legs of 0.56: keep the angles, soften the big swings, and put the feet back on the floor */
  function settle(t) {
    const J = joints, H = J.hips, w = clamp(J.stance.position.x, 0, 1), hy = H.position.y - rest.hips.y, hq = H.quaternion, up = v0.copy(Y).applyQuaternion(hq).y;
    const low = Math.min(reachDown(hq, J.legL.quaternion, J.shinL.quaternion, 0.12, 0.28, 0.28), reachDown(hq, J.legR.quaternion, J.shinR.quaternion, -0.12, 0.28, 0.28)), air = Math.max(0, 0.58 + hy + low), feet = up > 0.75 && low < -0.15;
    H.position.x = rest.hips.x + (H.position.x - rest.hips.x) * 1.1; H.position.z = rest.hips.z + (H.position.z - rest.hips.z) * 1.3;
    { const k = J.aim.position.x, S = k > 0 ? 'L' : 'R'; if (abs(k) > 0.01) { J['fore' + S].quaternion.slerp(ID, Math.min(1, abs(k)) * 0.9); J['hand' + S].quaternion.slerp(ID, Math.min(1, abs(k))); J['arm' + S].quaternion.premultiply(q1.setFromAxisAngle(Y, 0.65 * k)); } } // whoever points does it with a straight arm, out to the side
    for (const n in tone) J[n].quaternion.slerp(ID, 1 - tone[n]);
    { const y = 2 * Math.atan2(hq.y, hq.w); if (abs(Math.sin(y / 2)) > 0.3) { q1.setFromAxisAngle(Y, -y); q2.setFromAxisAngle(Y, s(y) * 0.5); hq.premultiply(q1).premultiply(q2); } } // nobody pirouettes in mid-air
    if (w > 0.001 && o.idle) { for (const n of MAIN) idle[n] = null; let mx = 0; const P = (n, x = 0, y = 0, z = 0) => { const q = idle[n] || (idle[n] = [0, 0, 0]); q[0] += x; q[1] += y; q[2] += z; }; P.move = (n, x) => { mx += x; }; o.idle(t + sway, P, talking); for (const n of MAIN) { const q = idle[n] || [0, 0, 0]; J[n].quaternion.slerp(q1.setFromEuler(E.set(q[0], q[1], q[2])), w); } H.position.x += (rest.hips.x + mx - H.position.x) * w; H.position.z += (rest.hips.z - H.position.z) * w; }
    if (feet || w > 0.5) { const lx = rest.legL.x, a = Math.min(reachDown(hq, J.legL.quaternion, J.shinL.quaternion, lx, k1, k2), reachDown(hq, J.legR.quaternion, J.shinR.quaternion, -lx, k1, k2)); H.position.y = stand - rest.legL.y - 0.02 - a + rest.legL.y + air * (1 - w) * 0.85; } else H.position.y = Math.max(0.16, (0.62 + hy) * hipH / 0.62);
    // shoulder blades: down at rest, up when the arm goes up. The arm itself keeps pointing where the clip wants it
    for (const [S, d] of SIDES) { const a = J['arm' + S], e = Math.acos(clamp(v0.copy(Y).applyQuaternion(a.quaternion).y, -1, 1)), c = d * (-DROP + 0.6 * smooth(0.35, 2.6, e)), out = OUT * d * (1 - smooth(0.05, 0.6, e)); q1.setFromAxisAngle(Z, c); bones['clav' + S].quaternion.copy(q1); a.quaternion.premultiply(q2.setFromAxisAngle(Z, out)).premultiply(q1.invert()); }
  }
  /** what hangs on the arms. Runs just before the picture is taken, because sets may still move the hands after update() */
  function follow() {
    if (!D) return; for (const [S, d] of SIDES) {
      const c = bones['clav' + S].quaternion, a = bones['arm' + S].quaternion, b = D.extra['delt' + S]; if (b) { q1.copy(c).multiply(a).multiply(q2.set(b[0], b[1], b[2], b[3])); q3.copy(c).slerp(q1, 0.55); bones['delt' + S].quaternion.copy(q2.copy(c).invert().multiply(q3)); }
      const h = bones['hand' + S].quaternion; bones['twist' + S].quaternion.setFromAxisAngle(Y, clamp(2 * Math.atan2(h.y, h.w), -1.2, 1.2) * 0.6);
      const p = body.palm, g = joints['hand' + S].userData.held ? 1 : curl[S]; v0.set(0, -1, 0).cross(v1.set(p[0] * d, p[1], p[2])).normalize(); bones['fingA' + S].quaternion.setFromAxisAngle(v0, 0.10 + 0.9 * g); bones['fingB' + S].quaternion.setFromAxisAngle(v0, 0.12 + 1.35 * g); const i = g * (1 - aim[S]); bones['idxA' + S].quaternion.setFromAxisAngle(v0, 0.10 * (1 - aim[S]) + 0.9 * i); bones['idxB' + S].quaternion.setFromAxisAngle(v0, 0.12 * (1 - aim[S]) + 1.35 * i); bones['thumb' + S].quaternion.setFromAxisAngle(v0, 0.05 + 0.35 * g);
    }
  }
  function features(dt, t) {
    wink -= dt * (cur.laugh > 0.4 ? 0.35 : 1); if (wink < 0) { wink = 2 + Math.random() * 3.5; shut = 1; } shut = Math.max(0, shut - dt * 6.5); const lid = shut > 0 ? s(Math.min(1, shut) * Math.PI) : 0, e = 1 - Math.exp(-dt * 11), v = {};
    { const now = (want === own && o.act && o.act(t + sway, talking)) || want; for (const m in now) v[m] = now[m]; } if (talking) { const b = Math.max(0, s(t * 17) * 0.6 + s(t * 11.3 + 1) * 0.5), r = Math.max(0, s(t * 7.1 + 2)); mouth += ((0.25 + b) * (s(t * 2.3) > -0.85 ? 1 : 0.1) - mouth) * (1 - Math.exp(-dt * 24)); v.talk = mouth * (1 - 0.5 * r); v.oh = (v.oh || 0) + mouth * 0.7 * r; v.smile = (v.smile || 0) + 0.15; if (v.laugh) v.laugh *= 0.35; }
    for (const f of faces) for (const n in f.morphTargetDictionary) { const i = f.morphTargetDictionary[n], to = v[n] || 0, was = cur[n] === undefined ? to : cur[n]; if (f === faces[0]) cur[n] = n === 'talk' || n === 'oh' ? to : was + (to - was) * e; f.morphTargetInfluences[i] = n === 'blink' ? Math.max(cur[n], lid * (1 - 0.6 * (cur.laugh || 0))) : cur[n]; }
    glance -= dt; if (glance < 0) { const far = Math.random() < 0.3; glance = (far ? 1 : 0.8) + Math.random() * 2.2; look[2] = far ? (Math.random() < 0.5 ? -0.42 : 0.42) : (Math.random() - 0.5) * 0.2; turnTo = far ? look[2] * 0.75 : 0; look[3] = (Math.random() - 0.5) * 0.12; } const g = 1 - Math.exp(-dt * 22), th = want === MOOD.think, dz = want === MOOD.dizzy; look[0] += ((dz ? 0.35 * s(t * 5) : th ? 0.28 : look[2]) - look[0]) * g; look[1] += ((dz ? 0.2 * s(t * 5 + 1.6) : th ? -0.2 : look[3]) - look[1]) * g; for (const [S] of SIDES) bones['eye' + S].rotation.set(look[1], look[0], 0);
    const fist = want === MOOD.angry ? 0.95 : joints.slam.position.x > 0.3 ? 0.08 : want === MOOD.happy ? 0.45 : 0.3; for (const [S, d] of SIDES) { const st = joints.stance.position.x > 0.5; aim[S] += (Math.max(st ? aims[S] || 0 : 0, clamp(d * joints.aim.position.x, 0, 1)) - aim[S]) * (1 - Math.exp(-dt * 14)); }
    for (const [S] of SIDES) curl[S] += ((aim[S] > 0.3 ? 0.9 : grips[S] !== undefined && joints.stance.position.x > 0.5 ? grips[S] : fist * (joints['arm' + S].quaternion.w < 0.6 ? 0.3 : 1)) - curl[S]) * (1 - Math.exp(-dt * 9));
  }
  body.update = (dt, t) => { settle(t); turn += (turnTo - turn) * (1 - Math.exp(-dt * 5)); joints.head.quaternion.multiply(q1.setFromAxisAngle(Y, turn * clamp(joints.stance.position.x, 0, 1))); hold(t); features(dt, t); };
  /** hands on hips, arms folded: real points on this body, so they fit whoever it is */
  function hold(t) {
    joints.handL.scale.setScalar(1); joints.handR.scale.setScalar(1); // a hand in a pocket is made small, so that it cannot come out through the cloth
    const w = clamp(joints.stance.position.x, 0, 1); if (!D || !o.hands || w < 0.02) return; const h = o.hands(t + sway, joints, talking); root.updateWorldMatrix(true, false);
    for (const S in h) { const q = h[S], b = joints[q.on || 'hips']; b.updateWorldMatrix(true, false); pt.set(q.at[0], q.at[1], q.at[2]).applyMatrix4(b.matrixWorld); if (q.to) fd.set(q.to[0], q.to[1], q.to[2]).transformDirection(b.matrixWorld); reach(body, S, pt, w * (q.w === undefined ? 1 : q.w), null); if (q.hand) joints['hand' + S].quaternion.slerp(q1.setFromEuler(E.set(q.hand[0], q.hand[1], q.hand[2])), w); grips[S] = q.curl; aims[S] = q.point || 0; if (q.pocket && !joints['hand' + S].userData.held) joints['hand' + S].scale.setScalar(1 - 0.75 * w); }
  }
  body.face = (m) => { want = m === 'idle' || !MOOD[m] ? own : MOOD[m]; };
  body.talk = (on = true) => { talking = !!on; };
  body.dispose = () => { gone = true; };
  body.ready = fetchPerson(name).then(fill, (e) => console.warn('person', name, e.message)); if (ready[name]) fill(ready[name]);
  { const f = root.updateMatrixWorld.bind(root); root.updateMatrixWorld = (force) => { follow(); f(force); }; }
  return body;
}
