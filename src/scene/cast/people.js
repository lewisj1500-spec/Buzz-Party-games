// The people of the studio, made with tools/blender/base_*.py on three film rigs by Blender Studio (CC-BY, credits in CREDITS.md and on the TV), one file each in assets/models/people-*.glb.
// person(name) → a body for Actor on the joints of rig.js. The file already holds shape, clothes, skin and light; here is how they move:
// clips.js was written for figures with short legs and big heads, so every pose is first translated to an adult's proportions (settle), then shoulders, forearms and fingers follow by themselves (follow).
import { mouth } from './mouth.js';
import * as T from '../vendor/three.js';
import { REST } from '../rig.js';
import { glb, forget } from '../glb.js';
import { reach } from '../clips.js';
import { Joiner } from '../actor.js';
import { moves } from './moves.js';
import { dye, undye } from './dye.js';
import { alive, reels } from './mocap.js';
import { soul, STAGE } from './face.js';
import { dress } from './skin.js';
import { gusset } from './gusset.js';
import { plaitFront } from './plait-front.js';
import { unpack, wear } from './apart.js';

/** a small reaction in the neck and the shoulders (face.js ASIDE). Radians: head bowed, on one side, neck forward, chest bowed, shoulders up, shaken by a laugh that isn't let out */
const BEARING = { brow: [-0.05, 0.10, 0.02, -0.02, 0, 0], amused: [-0.05, 0.05, 0, -0.02, 0.02, 0.012], holding: [0.17, -0.05, 0.05, 0.07, 0.09, 0.042], cringe: [0.09, 0.12, -0.10, -0.05, 0.20, 0], appalled: [-0.04, 0, -0.12, -0.09, 0.05, 0], bite: [0.10, 0.07, 0.03, 0.03, 0.06, 0], delight: [-0.13, 0.05, -0.02, -0.07, 0.06, 0.05], polite: [0.05, 0.06, 0.03, 0.02, 0, 0], mine: [-0.05, -0.06, -0.05, -0.04, 0.04, 0] };
const NOGO = [0, 0], tv = /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast|Android|iPhone|iPad/i.test(navigator.userAgent), LOW = /[?&]gfx=low/.test(location.search) || (tv && !/[?&]gfx=high/.test(location.search));
const s = Math.sin, abs = Math.abs, V = (x, y, z) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const MAIN = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const PARENT = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck' }, SIDES = [['L', 1], ['R', -1]];
for (const [S] of SIDES) Object.assign(PARENT, { ['clav' + S]: 'chest', ['arm' + S]: 'clav' + S, ['delt' + S]: 'clav' + S, ['fore' + S]: 'arm' + S, ['twist' + S]: 'fore' + S, ['hand' + S]: 'fore' + S, ['thumb' + S]: 'hand' + S, ['fingA' + S]: 'hand' + S, ['fingB' + S]: 'fingA' + S, ['idxA' + S]: 'hand' + S, ['idxB' + S]: 'idxA' + S, ['leg' + S]: 'hips', ['shin' + S]: 'leg' + S, ['foot' + S]: 'shin' + S, ['eye' + S]: 'head' });
/** hints of clips.js that a body may listen to */
const HINTS = ['stance', 'slam', 'gait', 'aim', 'own'];
/** the feelings a face knows, see face.js */
const MOOD = ['idle', 'happy', 'sad', 'shock', 'think', 'sleep', 'angry', 'dizzy', 'smug'];
/** a hand between open (0) and a fist (1), the index finger stretched out as far as `aim` says: bend at the knuckles and beyond, the index finger, then the thumb (along with the fingers, across the palm) */
const shape = (g, a) => { const i = g * (1 - a); return [0.02 + 1.34 * g, 0.12 + 1.45 * g, 0.02 + 1.2 * i * g + 0.12 * i, 0.08 + 1.45 * i, 0.05 + 0.45 * g, -0.1 + g]; }, HELD = shape(0.86, 0);
/** where eyes go that look at nothing in particular: [to the side of the others, down] */
const LOOK = { up: [0.3, -0.34], over: [-0.42, -0.26], down: [0.12, 0.46], away: [-0.5, -0.1], hands: [0.05, 0.4], desk: [0.1, 0.62], screen: [0.72, -0.08], camera: [1.12, -0.04], round: [-0.62, -0.05], them: [0.7, 0.02], wrist: [0.02, 0.5] };
const DESK = { L: { desk: true }, R: { desk: true } }, fd = new T.Vector3();
const DROP = 0.26, OUT = 0.07; // shoulders hang lower and arms a little further out than they were modelled

export const file = (name) => glb('people-' + name);
const ready = {}; // name → parsed file, once it is there
/** fetch and unpack someone's file. body() can be called without it, but is empty until it has arrived */
export const fetchPerson = (name) => (ready[name] ? Promise.resolve(ready[name]) : file(name).then(async (g) => { await shapes(g); const apart = await unpack(g); return (ready[name] = Object.assign(tidy(g), { apart })); }));
/** nobody plays this one any more: out of the memory. each(picture) is told what goes */
export function forgetPerson(name, each) { if (!ready[name]) return; delete ready[name]; forget('people-' + name, each); }
/** the expressions in the file name only the points that move (write() in tools/blender/base_kit.py): spread them out for three.js */
async function shapes(g) {
  const list = []; g.scene.traverse((x) => { if (x.isSkinnedMesh && x.userData.shapes) list.push(x); });
  for (const x of list) {
    const G = x.geometry, n = G.attributes.position.count, sh = x.userData.shapes, P = [], N = []; x.morphTargetDictionary = {}; x.morphTargetInfluences = [];
    for (const name in sh) { const [at, move, turn, k] = await Promise.all(sh[name].map((v, i) => (i < 3 ? g.parser.getDependency('bufferView', v) : v))), I = new Uint16Array(at, 0, k), m = new Int16Array(move, 0, k * 3), t = new Int8Array(turn, 0, k * 3), p = new Int16Array(n * 3), q = new Int8Array(n * 3); for (let i = 0; i < k; i++) for (let j = 0; j < 3; j++) { p[I[i] * 3 + j] = m[i * 3 + j]; q[I[i] * 3 + j] = t[i * 3 + j]; } x.morphTargetDictionary[name] = P.length; x.morphTargetInfluences.push(0); P.push(new T.BufferAttribute(p, 3, true)); N.push(new T.BufferAttribute(q, 3, true)); }
    G.morphAttributes.position = P; G.morphAttributes.normal = N; G.morphTargetsRelative = true;
  }
}
function tidy(g) {
  const o = { nodes: {}, meshes: [], extra: {} };
  g.scene.traverse((x) => {
    if (x.name in PARENT) o.nodes[x.name] = { p: x.position.clone(), q: x.quaternion.clone() }; if (x.userData && x.userData.palm) o.extra = x.userData; if (!x.isSkinnedMesh) return;
    const m = x.material; if (m.alphaTest > 0) { m.side = T.DoubleSide; m.shadowSide = T.DoubleSide; if (!LOW) m.alphaToCoverage = true; } for (const k of ['map']) if (m[k]) m[k].anisotropy = 4; m.envMapIntensity = 1.25; if (/body/.test(x.name)) gusset(x); if (!m.userData.dressed) { m.userData.dressed = true; dress(m, LOW); } o.meshes.push(x);
  });
  return o;
}
const E = new T.Euler(), q0 = Q(), q1 = Q(), q2 = Q(), q3 = Q(), v0 = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0), ID = Q(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), v3 = V(0, 0, 0), bx = V(0, 0, 0), by = V(0, 0, 0), bz = V(0, 0, 0), M = new T.Matrix4();
/** a bone that points down along dir and looks towards front */
const face2 = (dir, front, q) => { by.copy(dir).negate(); bx.crossVectors(by, front).normalize(); bz.crossVectors(bx, by); return q.setFromRotationMatrix(M.makeBasis(bx, by, bz)); };
/** how far below the hips a foot ends up, for legs of the given length */
const reachDown = (h, a, b, x, l1, l2) => { v0.set(0, -l1, 0).applyQuaternion(a); v1.set(0, -l2, 0).applyQuaternion(q0.copy(a).multiply(b)); return v0.add(v1).add(v2.set(x, -0.02, 0)).applyQuaternion(h).y; };

/** o: {idle(t, P, talking): the resting pose, act(t, talking): shapes of the face he asks for himself, hands(t, joints' rest places, talking) → {L|R: {at: [x, y, z] in body space, to: [direction of the fingers], w}}: hands put somewhere while waiting, gesture: {L|R: true} for hands that ignore the podium, tone: {joint: how much of a clip's movement stays}, kind: whose moves (moves.js), dye: [who, look]: the garment in another player's colour (dye.js)} */
export function person(name, o = {}) {
  const root = new T.Group(), joints = {}, rest = {}, bones = {}, idle = {}; root.name = 'person ' + name;
  for (const n in PARENT) { const g = new T.Group(); g.name = n; const r = REST[n]; if (r) g.position.set(r[1], r[2], r[3]); bones[n] = g; (PARENT[n] ? bones[PARENT[n]] : root).add(g); if (MAIN.includes(n)) { joints[n] = g; rest[n] = g.position.clone(); } }
  for (const n of HINTS) { joints[n] = new T.Object3D(); rest[n] = V(0, 0, 0); }
  const body = { root, joints, rest, palm: [-0.94, 0, -0.34], gesture: o.gesture || null, clips: moves(o.kind || 0), at: null, ease: 1.5, stretch: 1.06, top: 0.92 }, F = soul(o.kind || 0), eye = F.eye, tone = Object.assign({ spine: 0.75, chest: 0.72, head: 0.72, neck: 0.95 }, o.tone);
  let swing = null, telling = ['tell', 0], D = null, bonework = null, dyed = 0, faces = [], k1 = 0.4, k2 = 0.4, hipH = 0.9, stand = 0.08, want = 'idle', talking = false, gone = false, glance = 1, far = 0, sway = Math.random() * 9; const curl = { L: 0.3, R: 0.3 }, fing = { L: shape(0.3, 0), R: shape(0.3, 0) }, aim = { L: 0, R: 0 }, grips = {}, aims = {}, pt = V(0, 0, 0);
  const FEET = { L: { x: 0, z: 0, y: 0, yaw: 0, s: 1, vx: 0, vz: 0 }, R: { x: 0, z: 0, y: 0, yaw: 0, s: 1, vx: 0, vz: 0 } }, went = [0, 0], want2 = { L: {}, R: {} }, put = { x: 0, z: 0, ry: 0 }; let speech = 0, stood = false, free = 1, flat = 0, small = 0, pocket = [0, 0], calm = 0;
  if (o.kind === 5) { /** the evening he is having (host/evening.js): dirty or not, how far it is (0 to 3), how merry he has become since (0 to 1). Everything he does goes by it from then on: act.js, plays-vic.js */ body.how = { dirty: false, stage: -1, merry: 0 }; body.state = ({ dirty, stage, merry }) => { const h = body.how, was = h.stage + (h.dirty ? 10 : 0); h.dirty = !!dirty; h.stage = stage === undefined ? -1 : stage; h.merry = merry || 0; if (h.dirty) reels(); if (was !== h.stage + (h.dirty ? 10 : 0)) body.joiner.cut(1.1); }; }
  body.clips = alive(o.kind || 0, body.clips, { rest, bones, data: () => D, talks: () => talking, says: () => telling, cut: (T) => body.joiner.cut(T), top: () => body.top, desk: () => body.desk > 0, how: body.how, room: () => (body.tight > 0 ? 0.36 : body.desk > 0 ? 0.5 : 9), place: () => root.parent, aims: () => (goal.on ? goal.at : null), carries: () => !!(body.sign && body.sign.out) }); // recorded movement, with moves.js to fall back on
  body.joiner = new Joiner(Object.assign({ clavL: bones.clavL, clavR: bones.clavR }, Object.fromEntries(MAIN.map((n) => [n, joints[n]]))), ['hips', 'spine', 'chest', 'neck']);
  const goal = { on: false, at: V(0, 0, 0), kind: '' }, doing = { name: 'idle', t: 0 }; let moved = 0, movedTo = 0, resting = false, rested = 0, slump = 0, follows = 0, turnW = 0, bowW = 0;
  /** look at a point in the room, or null: wherever they like */ body.gaze = (v) => { goal.on = !!v; if (v) goal.at.copy(v); };
  { const all = {}; for (const n in body.clips) { const c = body.clips[n]; all[n] = Object.assign({}, c, { f: (t, P) => { doing.name = n; doing.t = t; c.f(t, P); } }); } body.clips = all; } // the face wants to know what the body is at
  /** stand a little more on one leg: 1 left, -1 right */ body.shift = (k) => { movedTo = k; };
  /** how much of him has come apart, 0 … 12 (apart.js). Changes at once: only while nobody sees him */ const made = []; let worn = 0, lids = 0; body.wear = (n) => { worn = n; if (D && D.apart) lids = wear(D.apart, made, D.meshes, n); };
  /** both hands on the desk for a while */ body.lean = (on) => { if (!!on !== resting) { resting = !!on; if (joints.stance.position.x > 0.5) body.joiner.cut(0.85); } }; body.leans = () => resting;
  /** nobody reacts at exactly the same moment */ const slow = 0.02 + Math.random() * 0.1; body.late = (name) => (name === 'idle' ? slow * 2.2 : /^(run|walk|throw|spinthrow|nudge)$/.test(name) ? 0 : /^(cheer|sad)$/.test(name) ? slow * 2 + Math.random() * 0.14 /* the same news for everybody at the same moment, and nobody jumps together */ : slow + Math.random() * 0.1);
  const fill = (d) => {
    if (gone || D) return; D = d; for (const n in PARENT) { const r = d.nodes[n]; bones[n].position.copy(r.p); bones[n].quaternion.copy(r.q); if (rest[n]) rest[n].copy(r.p); } rest.eye = bones.eyeL.position;
    k1 = abs(rest.shinL.y); k2 = abs(rest.footL.y); hipH = rest.hips.y; stand = hipH + rest.legL.y - k1 - k2; if (d.extra.palm) body.palm = d.extra.palm;
    for (const b of d.meshes[0].skeleton.bones) if (!bones[b.name]) { const g = bones[b.name] = new T.Group(); g.name = b.name; g.position.copy(b.position); bones[b.parent.name].add(g); } if (d.extra.plait && bones.plait) swing = plaitFront(bones, d.extra.plait); // joints only this one has
    let sk = null; for (const m of d.meshes) { if (!sk) sk = new T.Skeleton(m.skeleton.bones.map((b) => bones[b.name]), m.skeleton.boneInverses); const x = new T.SkinnedMesh(m.geometry, o.dye ? (dyed++, dye(m.material, o.dye[0], o.dye[1], (x) => dress(x, LOW))) : m.material); x.name = m.name; x.bind(sk, new T.Matrix4()); x.boundingSphere = new T.Sphere(V(0, 0.9, 0), 2); x.castShadow = !/alpha/.test(m.name); x.receiveShadow = true; x.onBeforeRender = seen; if (m.morphTargetDictionary) { x.morphTargetDictionary = m.morphTargetDictionary; x.morphTargetInfluences = m.morphTargetInfluences.map(() => 0); faces.push(x); } root.add(x); made.push(x); }
    bonework = sk; follow(); if (worn) body.wear(worn);
  };
  /** somebody takes a picture. A cut is a new look at them: nobody is caught in the middle of a blink */
  let awake = 0; const was = V(0, 0, 0); function seen(r, sc, cam) { v0.setFromMatrixPosition(cam.matrixWorld); STAGE.lens = (STAGE.lens || V(0, 0, 0)).copy(v0); if (was.distanceToSquared(v0) > 0.2 && want !== 'sleep' && !(body.raw && body.raw.cue === 'asleep')) { awake = 1; for (const f of faces) f.morphTargetInfluences[f.morphTargetDictionary.blink] *= 0.1; } was.copy(v0); }
  /** clips speak of a body 1.6 high with legs of 0.56: keep the angles, soften the big swings, and put the feet back on the floor */
  function settle(t) {
    if (body.raw) return body.raw.trunk(t); // mocap.js knows this very body
    if (joints.own.position.x > 0.5) return level(); // moves.js speaks of this very body
    const J = joints, H = J.hips, w = clamp(J.stance.position.x, 0, 1), hy = H.position.y - rest.hips.y, hq = H.quaternion, up = v0.copy(Y).applyQuaternion(hq).y;
    const low = Math.min(reachDown(hq, J.legL.quaternion, J.shinL.quaternion, 0.12, 0.28, 0.28), reachDown(hq, J.legR.quaternion, J.shinR.quaternion, -0.12, 0.28, 0.28)), air = Math.max(0, 0.58 + hy + low), feet = up > 0.75 && low < -0.15;
    H.position.x = rest.hips.x + (H.position.x - rest.hips.x) * 1.1; H.position.z = rest.hips.z + (H.position.z - rest.hips.z) * 1.3;
    { const k = J.aim.position.x, S = k > 0 ? 'L' : 'R'; if (abs(k) > 0.01) { J['fore' + S].quaternion.slerp(ID, Math.min(1, abs(k)) * 0.9); J['hand' + S].quaternion.slerp(ID, Math.min(1, abs(k))); J['arm' + S].quaternion.premultiply(q1.setFromAxisAngle(Y, 0.65 * k)); } } // whoever points does it with a straight arm, out to the side
    for (const n in tone) J[n].quaternion.slerp(ID, 1 - tone[n]);
    { const y = 2 * Math.atan2(hq.y, hq.w); if (abs(Math.sin(y / 2)) > 0.3) { q1.setFromAxisAngle(Y, -y); q2.setFromAxisAngle(Y, s(y) * 0.5); hq.premultiply(q1).premultiply(q2); } } // nobody pirouettes in mid-air
    if (w > 0.001 && o.idle) { for (const n of MAIN) idle[n] = null; let mx = 0; const P = (n, x = 0, y = 0, z = 0) => { const q = idle[n] || (idle[n] = [0, 0, 0]); q[0] += x; q[1] += y; q[2] += z; }; P.move = (n, x) => { mx += x; }; o.idle(t + sway, P, speech > 0.5); for (const n of MAIN) { const q = idle[n] || [0, 0, 0]; J[n].quaternion.slerp(q1.setFromEuler(E.set(q[0], q[1], q[2])), w); } H.position.x += (rest.hips.x + mx - H.position.x) * w; H.position.z += (rest.hips.z - H.position.z) * w; }
    if (feet || w > 0.5) { const lx = rest.legL.x, a = Math.min(reachDown(hq, J.legL.quaternion, J.shinL.quaternion, lx, k1, k2), reachDown(hq, J.legR.quaternion, J.shinR.quaternion, -lx, k1, k2)); H.position.y = stand - rest.legL.y - 0.02 - a + rest.legL.y + air * (1 - w) * 0.85; } else H.position.y = Math.max(0.16, (0.62 + hy) * hipH / 0.62);
    // shoulder blades: down at rest, up when the arm goes up. The arm itself keeps pointing where the clip wants it
    for (const [S, d] of SIDES) { const a = J['arm' + S], e = Math.acos(clamp(v0.copy(Y).applyQuaternion(a.quaternion).y, -1, 1)), c = d * (-DROP + 0.6 * smooth(0.35, 2.6, e)), out = OUT * d * (1 - smooth(0.05, 0.6, e)); q1.setFromAxisAngle(Z, c); bones['clav' + S].quaternion.copy(q1); a.quaternion.premultiply(q2.setFromAxisAngle(Z, out)).premultiply(q1.invert()); }
  }
  /** for moves.js: shoulders go up with the hands */
  function level() { for (const [S, d] of SIDES) { const q = body.at && body.at[S], c = d * (-DROP + 0.62 * smooth(-0.15, 0.95, q ? q.arm[1] : -1)); bones['clav' + S].quaternion.setFromAxisAngle(Z, c); joints['arm' + S].quaternion.premultiply(q1.setFromAxisAngle(Z, OUT * d - c)); } }
  /**
   * Feet that stand, stand. The pose says where a foot would like to be; it stays where it is until that is a good way off, then takes one step there, one foot at a time.
   * Knees and hips give way so that both soles keep their place. Running, sitting and falling are left alone.
   */
  function stand2(dt) {
    if (!D) return; const J = joints, H = J.hips, hq = H.quaternion, mine = J.own.position.x > 0.5, up = v0.copy(Y).applyQuaternion(hq).y, G = root.parent /* everybody's feet stay where they are in the room, however they are turned round */, sc = G ? G.scale.x : 1, ry = G ? G.rotation.y : 0, c = Math.cos(ry), n = Math.sin(ry), ox = G ? G.position.x : 0, oz = G ? G.position.z : 0, air = Math.max(0, H.position.y - rest.hips.y); { const g = body.raw && body.raw.acted && body.raw.go || NOGO, e = body.joiner.hard > 0 ? 1 : 1 - Math.exp(-dt * 14); went[0] += (g[0] - went[0]) * e; went[1] += (g[1] - went[1]) * e; } // where a scene has walked them to: another scene doesn't pull the carpet away
    for (const [S, d] of SIDES) {
      const w = want2[S], l = J['leg' + S], k = J['shin' + S], q = (w.q || (w.q = Q())).copy(hq).multiply(l.quaternion); v1.copy(rest['leg' + S]).applyQuaternion(hq).add(H.position); w.pole = (w.pole || V(0, 0, 0)).set(0, 0, 1).applyQuaternion(q); v1.add(v2.set(0, -k1, 0).applyQuaternion(q)); q.multiply(k.quaternion); v1.add(v2.set(0, -k2, 0).applyQuaternion(q)); q.multiply(J['foot' + S].quaternion);
      v2.set(0, 0, 1).applyQuaternion(q); w.yaw = Math.atan2(v2.x, v2.z); w.y = v1.y; if (flat > 0) { v1.x -= (H.position.x - rest.hips.x) * flat; const F = body.raw && body.raw.feet, i = d > 0 ? 0 : 2, m = F ? body.raw.mood.tipsy * 0.8 : 0, a = body.raw && body.raw.spin || 0, G0 = went, fx = d * 0.135 + (F ? (d * Math.max(0.085, d * F[i]) - d * 0.135) * m : 0), fz = 0.02 + (F ? F[i + 1] * m : 0) + (body.raw && body.raw.back || 0), ca = Math.cos(a), sa = Math.sin(a); v1.x += (G0[0] + fx * ca + fz * sa - v1.x) * 0.8 * flat; v1.z += (G0[1] + fz * ca - fx * sa - v1.z) * 0.8 * flat; }
      w.lx = v1.x; w.lz = v1.z; w.x = ox + (v1.x * c + v1.z * n) * sc; w.z = oz + (-v1.x * n + v1.z * c) * sc; w.wy = w.yaw + ry;
    }
    const go = J.gait.position.x + J.gait.position.y > 0.3 || up < 0.75 || H.position.y < hipH * 0.72 || (!mine && J.stance.position.x < 0.5 && J.slam.position.x < 0.05 && Math.min(want2.L.y, want2.R.y) > stand + 0.05); free += ((go ? 1 : 0) - free) * (1 - Math.exp(-dt * 12)); if (!go && free < 0.02) free = 0; flat += ((mine && !go ? 1 : 0) - flat) * (1 - Math.exp(-dt * 10));
    if (body.joiner.hard > 0 || Math.hypot(ox - put.x, oz - put.z) > 0.08 + 6 * dt || abs(Math.atan2(s(ry - put.ry), Math.cos(ry - put.ry))) > 0.35 + 12 * dt) stood = false; /* somebody has put them there, or round: their feet as well */ put.x = ox; put.z = oz; put.ry = ry; let far = '', most = 0; for (const [S] of SIDES) { const f = FEET[S], w = want2[S], e = Math.hypot(w.x - f.x, w.z - f.z) / sc, y = abs(Math.atan2(s(w.wy - f.yaw), Math.cos(w.wy - f.yaw))); if (go || e > 0.75 || !stood) { f.x = w.x; f.z = w.z; f.yaw = w.wy; f.s = 1; } else if (f.s >= 1) { if (y > 0.95) { const l = Math.atan2(s(w.wy - f.yaw), Math.cos(w.wy - f.yaw)); f.yaw += l - Math.sign(l) * 0.95; } /* legs are no corkscrew: turned quickly, a foot goes round on its ball until it is its turn for a step */ const b = Math.max(e / 0.07, y / 0.45); if (b > 1 && b > most) { most = b; far = S; } } }
    if (far && FEET[far === 'L' ? 'R' : 'L'].s > 0.8 && air < 0.01) { const f = FEET[far]; f.s = 0; f.ax = f.x; f.az = f.z; f.ay = f.yaw; f.T = most > 3 ? 0.2 : 0.3 + (body.raw && body.raw.feet ? 0.12 : 0); f.up = 0.03 + 0.012 * Math.min(4, most); f.px = want2[far].x; f.pz = want2[far].z; f.vx = f.vz = 0; }
    stood = true; const tg = {}; for (const [S] of SIDES) {
      const f = FEET[S], w = want2[S]; let lift = 0; if (f.s < 1) { f.s = Math.min(1, f.s + dt / f.T); const u = f.s * f.s * (3 - 2 * f.s), vx = (w.x - f.px) / dt, vz = (w.z - f.pz) / dt, a = (1 - f.s) * f.T * 0.9; f.px = w.x; f.pz = w.z; const v = Math.hypot(vx, vz), m = v > 3 ? 0 : Math.min(1, 1.6 / (v + 1e-6)); /* faster than that nobody walks: the pose has changed */ f.vx += (vx * m - f.vx) * (1 - Math.exp(-dt * 14)); f.vz += (vz * m - f.vz) * (1 - Math.exp(-dt * 14)); const nx = f.ax + (w.x + f.vx * a - f.ax) * u - f.x, nz = f.az + (w.z + f.vz * a - f.az) * u - f.z, n2 = Math.hypot(nx, nz), top = dt * Math.max(2.2 * sc, 2 * Math.hypot(w.x - f.ax, w.z - f.az) / f.T), k = n2 > top ? top / n2 : 1; f.x += nx * k; f.z += nz * k; f.yaw = f.ay + Math.atan2(s(w.wy - f.ay), Math.cos(w.wy - f.ay)) * u; lift = f.up * s(u * Math.PI); }
      const dx = (f.x - ox) / sc, dz = (f.z - oz) / sc, x = dx * c - dz * n, z = dx * n + dz * c, base = w.y + (stand + air - w.y) * flat; tg[S] = { x: x + (w.lx - x) * free, z: z + (w.lz - z) * free, y: base + lift + (w.y - base) * free, yaw: Math.atan2(s(f.yaw - ry - w.yaw), Math.cos(f.yaw - ry - w.yaw)) * (1 - free), lift: lift * (1 - free) };
    }
    const L = (k1 + k2) * 0.997; if (free < 1) { let low = 0; for (const [S] of SIDES) { v0.copy(rest['leg' + S]).applyQuaternion(hq).add(H.position); const r = Math.hypot(tg[S].x - v0.x, tg[S].z - v0.z); low = Math.max(low, v0.y - (tg[S].y - tg[S].lift + Math.sqrt(Math.max(0.01, L * L - r * r)))); } H.position.y -= low * (1 - free); }
    for (const [S] of SIDES) {
      const g = tg[S], w = want2[S], l = J['leg' + S], k = J['shin' + S], ft = J['foot' + S]; v0.copy(rest['leg' + S]).applyQuaternion(hq).add(H.position); v1.set(g.x, g.y, g.z).sub(v0); let D2 = v1.length(); v1.divideScalar(D2); D2 = Math.min(D2, L); const a = (k1 * k1 - k2 * k2 + D2 * D2) / (2 * D2), b = Math.sqrt(Math.max(0, k1 * k1 - a * a));
      w.pole.applyQuaternion(q1.setFromAxisAngle(Y, g.yaw * 0.7)); const pole = w.pole.addScaledVector(v1, -w.pole.dot(v1)).normalize(), knee = v2.copy(v1).multiplyScalar(a).addScaledVector(pole, b), foot = v3.copy(v1).multiplyScalar(D2).sub(knee).normalize(); knee.normalize();
      w.a = face2(knee, pole, w.a || Q()); w.b = face2(foot, pole, w.b || Q()); if (flat > 0.001) w.q.slerp(q2.setFromAxisAngle(Y, w.yaw), flat * (1 - free)); w.q.premultiply(q1.setFromAxisAngle(Y, g.yaw)); if (g.lift > 0) w.q.multiply(q2.setFromAxisAngle(X, g.lift * 5));
      q1.copy(hq).invert(); l.quaternion.copy(q1).multiply(w.a); q1.copy(w.a).invert(); k.quaternion.copy(q1).multiply(w.b); q1.copy(w.b).invert(); ft.quaternion.copy(q1).multiply(w.q);
    }
  }
  /** the shoulder's muscle goes half as far up as the arm does. For an arm near the vertical it goes by way of the side: that is where the sleeve is wide enough */
  const halfway = (a, d, q) => { v0.set(0, -1, 0).applyQuaternion(a); const e = Math.acos(clamp(-v0.y, -1, 1)), k = smooth(1.4, 2.6, e); v1.set(v0.x + d * 0.9 * k, 0, v0.z * (1 - 0.6 * k)); if (v1.lengthSq() < 1e-8) return q.identity(); v1.normalize(); return q.setFromAxisAngle(v2.set(-v1.z, 0, v1.x), 0.55 * e); };
  /** what hangs on the arms. Runs just before the picture is taken, because sets may still move the hands after update() */
  function follow() {
    if (!D) return; for (const [S, d] of SIDES) {
      const c = bones['clav' + S].quaternion, a = bones['arm' + S].quaternion, b = D.extra['delt' + S]; if (b) { q1.copy(c).multiply(a).multiply(q2.set(b[0], b[1], b[2], b[3])); halfway(a, d, q3).premultiply(c).slerp(q1, 0.12); bones['delt' + S].quaternion.copy(q2.copy(c).invert().multiply(q3)); }
      const h = bones['hand' + S].quaternion; bones['twist' + S].quaternion.setFromAxisAngle(Y, clamp(2 * Math.atan2(h.y, h.w), -1.2, 1.2) * 0.6);
      const p = body.palm, g = joints['hand' + S].userData.held ? HELD : fing[S]; v0.set(0, -1, 0).cross(v1.set(p[0] * d, p[1], p[2])).normalize(); bones['fingA' + S].quaternion.setFromAxisAngle(v0, g[0]); bones['fingB' + S].quaternion.setFromAxisAngle(v0, g[1]); bones['idxA' + S].quaternion.setFromAxisAngle(v0, g[2]); bones['idxB' + S].quaternion.setFromAxisAngle(v0, g[3]); bones['thumb' + S].quaternion.setFromAxisAngle(Y, -d * g[5]).multiply(q2.setFromAxisAngle(v0, g[4]));
    }
  }
  function features(dt, t) {
    // the eyes stay on their point while the head moves underneath them
    q1.copy(joints.hips.quaternion); for (const n of ['spine', 'chest', 'neck', 'head']) q1.multiply(joints[n].quaternion); const c = Math.cos(eye.p); v0.set(s(eye.y) * c, -s(eye.p), Math.cos(eye.y) * c).applyQuaternion(q1.invert()); const ey = clamp(Math.atan2(v0.x, v0.z), -0.5, 0.5), ep = clamp(-Math.atan2(v0.y, Math.hypot(v0.x, v0.z)), -0.3, 0.42);
    const dizzy = want === 'dizzy'; for (const [S] of SIDES) bones['eye' + S].rotation.set(dizzy ? 0.2 * s(t * 5 + 1.6) : ep, dizzy ? 0.35 * s(t * 5) : ey, 0);
    const v = F.update(dt, t, want, o.act && want === 'idle' ? o.act(t + sway, talking, body.raw && body.raw.acted ? body.raw.cue : '') : null, { kind: goal.kind, listens: goal.kind === 'face' && t < STAGE.talks && !talking, doing: body.raw && body.raw.cue === 'beam' ? 'beam' : doing.name === 'glad' ? 'clap' : doing.name, doT: doing.t, pitch: ep, cue: body.raw ? body.raw.cue || '' : '', cueT: body.raw ? body.raw.cueT || 0 : 0 });
    if (body.raw && body.raw.on && (body.raw.cue === 'beam' || body.raw.on.name === 'laugh') && v.laugh > 0.05) { v.oh = Math.max(v.oh || 0, 0.32 * v.laugh); v.laugh *= 0.78; } // a round, tall laugh; the plain one stretches the lips tight over the teeth
    if (lids) v.blink = lids + (1 - lids) * (v.blink || 0);
    if (awake > 0) { v.blink = (v.blink || 0) * (1 - Math.min(1, awake * 1.6)); awake -= dt / 0.45; }
    if (words && words.busy) words.apply(v, dt);
    for (const f of faces) for (const n in f.morphTargetDictionary) f.morphTargetInfluences[f.morphTargetDictionary[n]] = v[n] || 0;
    const fist = want === 'angry' ? 0.95 : joints.slam.position.x > 0.3 ? 0.08 : want === 'happy' ? 0.45 : 0.3; for (const [S, d] of SIDES) { aim[S] += (Math.max(aims[S] || 0, clamp(d * joints.aim.position.x, 0, 1)) - aim[S]) * (1 - Math.exp(-dt * 14)); }
    for (const [S] of SIDES) { const G = grips[S], k = 1 - Math.exp(-dt * (body.raw && body.raw.acted ? 26 : 9)); let to = G; if (aim[S] > 0.3 || !Array.isArray(G)) { curl[S] += ((aim[S] > 0.3 ? 0.9 : G !== undefined ? G : fist * (joints['arm' + S].quaternion.w < 0.6 ? 0.3 : 1)) - curl[S]) * k; to = shape(curl[S], aim[S]); } for (let i = 0; i < 6; i++) fing[S][i] += (to[i] - fing[S][i]) * k * (i < 4 ? 1.25 : 1); }
  }
  /** a game says with every picture that somebody stands in a tube (tight = 2): arms up then, never out */ body.tight = 0; body.desk = 0; body.update = (dt, t) => {
    if (body.tight > 0) body.tight--; if (body.desk > 0) body.desk--; // clips.js says every frame whether there is a podium in front
    if (talking) STAGE.talks = t + 0.6; if (talking !== speech > 0.5) { speech = talking ? 1 : 0; if (joints.stance.position.x > 0.5) body.joiner.cut(0.6); }
    const st = joints.stance.position.x > 0.5 ? 1 : 0; calm += (st - calm) * (1 - Math.exp(-dt * 5)); settle(t); coming(dt); waiting(dt); hold(t, dt); body.joiner.apply(dt); watch(dt, t); stand2(dt); features(dt, t); if (swing) swing(dt);
  };
  /** somebody comes on (act.js, jog.js): how far they still are from their place. Whoever is interrupted on the way gets there softly */
  function coming(dt) { const w = body.raw && body.raw.way, p = root.position, k = w && w.v ? 0 : Math.exp(-dt * 7); if (k) { p.x *= k; p.z *= k; root.rotation.y *= k; if (abs(p.x) + abs(p.z) < 1e-3) p.x = p.z = root.rotation.y = 0; } else { p.x = w.x; p.z = w.z; root.rotation.y = w.yaw; } }
  /** weight from leg to leg, and how the last answer went: it shows in the back, not only in the face */ let t0 = 0;
  function waiting(dt) {
    const J = joints, st = J.stance.position.x > 0.5, lean = resting && st ? 1 : 0; moved += (movedTo - moved) * (1 - Math.exp(-dt * 2.4)); rested += (lean - rested) * (1 - Math.exp(-dt * 4)); slump += ((!st ? 0 : want === 'sad' ? 1 : want === 'happy' ? -0.45 : 0) - slump) * (1 - Math.exp(-dt * 3.5)); const k = calm;
    J.hips.position.x += 0.028 * moved * k; J.hips.quaternion.multiply(q1.setFromAxisAngle(Z, -0.03 * moved * k)); J.spine.quaternion.multiply(q1.setFromAxisAngle(Z, 0.05 * moved * k)).multiply(q1.setFromAxisAngle(X, (0.12 * rested + 0.12 * slump) * k)); J.chest.quaternion.multiply(q1.setFromAxisAngle(X, (0.08 * rested + 0.14 * slump) * k)); J.head.quaternion.multiply(q1.setFromAxisAngle(X, (0.16 * slump - 0.14 * rested) * k));
    // what they make of somebody else is in the neck and the shoulders, too
    const A = F.aside, B = A.n && BEARING[A.n]; if (B) { const u = A.t / A.len, w = A.k * smooth(0, 0.16, u) * (1 - smooth(0.66, 1, u)), g = F.me.side; J.head.quaternion.multiply(q1.setFromAxisAngle(X, B[0] * w)).multiply(q1.setFromAxisAngle(Z, B[1] * w * g)); J.neck.quaternion.multiply(q1.setFromAxisAngle(X, B[2] * w)); J.chest.quaternion.multiply(q1.setFromAxisAngle(X, B[3] * w)); const up = B[4] * w, shake = B[5] * w * s(t0 * 27) * (0.55 + 0.45 * s(t0 * 5.1)); t0 += dt; if (B[5]) J.chest.quaternion.multiply(q1.setFromAxisAngle(X, 0.35 * shake)); for (const [S, d] of SIDES) bones['clav' + S].quaternion.premultiply(q1.setFromAxisAngle(Z, d * (up + shake))); } else t0 = 0;
  }
  /** eyes first, the head after them, the shoulders a little */
  function watch(dt, t) {
    const A = body.raw && body.raw.acted ? body.raw : null; follows += ((A ? 0.85 : 0) - follows) * (1 - Math.exp(-dt * 6)); // acted scenes say where the eyes go
    const J = joints, st = Math.max(calm, follows), k = goal.on ? Math.max(0.3, st) : 0, P = doing.name, L = A ? A.look : ''; let y = 0, p = 0, kind = '', x = null; glance -= dt; if (glance < 0) { far = Math.random() < 0.3 ? (Math.random() < 0.5 ? -0.5 : 0.5) : 0; glance = (far ? 0.8 : 1.4) + Math.random() * 2.4; }
    if (P === 'press' && doing.t < 0.42) { p = 0.78; y = 0.05; kind = 'button'; } // the hand goes where the eyes are
    else if (L === 'lens' && STAGE.lens) { x = STAGE.lens; kind = 'lens'; } else if (L === 'spot' && A.spot) { x = A.spot; kind = 'face'; } else if (L === 'them' && goal.on) { x = goal.at; kind = 'face'; } else if (L === 'side') { if (goal.on && goal.at.z < 3) { x = goal.at; kind = 'face'; } else { y = 1.05 * A.side; p = 0.04; kind = 'face'; } } else if (L) { [y, p] = typeof L === 'string' ? LOOK[L] || LOOK.up : L; y *= A.side; kind = typeof L === 'string' ? 'thought' : 'face'; }
    else if (want === 'sad' && F.since > 0.4 && F.since < 2.6) { p = 0.42; y = 0.25 * F.me.side; kind = 'thought'; } // cannot look at anybody
    else if (want === 'happy' && P !== 'clap' && P !== 'idle' && F.since < 2.6 && STAGE.lens) { x = STAGE.lens; kind = 'lens'; } // into the camera
    else if (want === 'think' && s(t * 0.8 * F.me.tempo + sway) > 0.1) { p = -0.24; y = 0.34 * F.me.side; kind = 'thought'; } // up there somewhere is the answer
    else if (goal.on && want !== 'dizzy') { x = goal.at; kind = STAGE.lens && x.distanceToSquared(STAGE.lens) < 0.25 ? 'lens' : x.y > 2.5 && x.z > 3 ? 'screen' : x.z > 8 ? '' : 'face'; }
    else { y = far * st; p = 0; }
    if (x) { root.updateWorldMatrix(true, false); J.head.updateWorldMatrix(true, false); J.head.getWorldPosition(v0); v1.copy(x); root.worldToLocal(v0); root.worldToLocal(v1); v1.sub(v0); v1.y -= 0.1; y = Math.atan2(v1.x, v1.z) - (A && A.spin || 0); y = clamp(Math.atan2(s(y), Math.cos(y)), -1.6, 1.6); p = clamp(-Math.atan2(v1.y, Math.hypot(v1.x, v1.z)), -0.5, 0.55); }
    goal.kind = kind; const hard = body.joiner.hard > 0; if (hard) { body.joiner.hard--; Object.assign(eye, { y, p, by: y, bp: p, ty: y, tp: p, t: 1, T: 0.05, late: 0, hy: clamp(y * (abs(y) < 0.22 ? 0.45 : 0.74), -1.1, 1.1), hp: p * 0.55, vy: 0, vp: 0 }); } /* after a cut they look there already */ F.look(dt, y, p, kind, body.raw ? body.raw.steady : 0); let w = (x === goal.at ? k : st) * (L === 'side' ? 0.55 : 1);
    if (A && want === 'happy' && STAGE.lens && abs(eye.hy) > 0.02) { root.updateWorldMatrix(true, false); v1.copy(STAGE.lens); root.worldToLocal(v1); const m = Math.atan2(v1.x, v1.z); if (abs(m) < 1.2) w = clamp(clamp(eye.hy * w, m - 0.56 - A.yaw, m + 0.56 - A.yaw) / eye.hy, -1.2, 1.2); } // whoever is glad shows it to us: the eyes go to the others, the head not further than half a turn from the lens
    const wp = A && want === 'sad' ? st * 0.4 : w; { const e = hard ? 1 : 1 - Math.exp(-dt * 11); turnW += (w - turnW) * e; bowW += (wp - bowW) * e; w = turnW; } /* this comes after the joiner, so it has to change softly by itself */ if (A) { A.nodY = eye.hy * w; A.nodP = eye.hp * bowW; } // a bowed back is enough: the face has to be seen
    J.chest.quaternion.premultiply(q1.setFromAxisAngle(Y, eye.hy * 0.16 * w)); J.neck.quaternion.premultiply(q1.setFromAxisAngle(Y, eye.hy * 0.34 * w)); J.head.quaternion.premultiply(q1.setFromAxisAngle(Y, eye.hy * 0.5 * w)).multiply(q1.setFromAxisAngle(X, eye.hp * bowW));
  }
  /** hands on hips, arms folded: real points on this body, so they fit whoever it is */
  function hold(t, dt) {
    let hide = 0; const w = clamp(joints.stance.position.x, 0, 1), h = body.at || (w > 0.5 && resting ? DESK : o.hands && !body.raw && w > 0.5 ? o.hands(t + sway, joints, speech > 0.5) : null); grips.L = grips.R = undefined; aims.L = aims.R = 0; if (body.raw) { body.raw.arms(); grips.L = body.raw.curl[0]; grips.R = body.raw.curl[1]; }
    if (D && h) {
      root.updateWorldMatrix(true, false); for (const S in h) {
        const q = h[S], d = S === 'L' ? 1 : -1, b = joints[q.arm ? 'chest' : q.on || 'hips']; b.updateWorldMatrix(true, false);
        if (q.desk) { pt.set(d * 0.235, body.top + 0.035, 0.36); root.localToWorld(pt); reach(body, S, pt, 1, fd.set(-d * 0.15, -0.1, 1).transformDirection(root.matrixWorld)); grips[S] = 0.12; continue; }
        if (q.arm) { const c = D.nodes['clav' + S].p, a = rest['arm' + S], l = abs(rest['fore' + S].y) + abs(rest['hand' + S].y); const x = q.arm[0] - (c.x + a.x) * d / l, r = Math.hypot(x, q.arm[1], q.arm[2]), k = Math.max(0, 0.56 - r); pt.set(d * (q.arm[0] + 0.7 * k) * l, c.y + a.y + q.arm[1] * l, c.z + a.z + (q.arm[2] + k) * l); } else pt.set(q.at[0], q.at[1], q.at[2]);
        if (q.arm) joints['arm' + S].quaternion.setFromUnitVectors(v0.set(0, -1, 0), v1.set(d * 0.5, -0.2, 0.84)).premultiply(q1.copy(bones['clav' + S].quaternion).invert()); // by way of the front: from hanging to raised the straight way would let the arm spin
        reach(body, S, pt.applyMatrix4(b.matrixWorld), 1, null); if (q.hand) joints['hand' + S].quaternion.slerp(q1.setFromEuler(E.set(q.hand[0], q.hand[1], q.hand[2])), 1); grips[S] = q.curl; aims[S] = q.point || 0; if (q.pocket && !joints['hand' + S].userData.held) hide = 1;
      }
    }
    small += (hide - small) * (1 - Math.exp(-dt * (hide ? 7 : 16))); { const p = body.raw && body.raw.pocket; for (let i = 0; i < 2; i++) pocket[i] += ((p ? smooth(0.55, 0.95, p[i]) : 0) - pocket[i]) * (1 - Math.exp(-dt * 20)); joints.handL.scale.setScalar(1 - 0.72 * pocket[0]); joints.handR.scale.setScalar(1 - 0.75 * Math.max(small, pocket[1])); } // a hand in a pocket is made small, so that it cannot come out through the cloth
  }
  /** a small reaction to somebody else, over by itself (face.js ASIDE): 'see' 'brow' 'amused' 'holding' 'cringe' 'appalled' 'bite' 'delight' 'polite' 'mine'. → seconds */ body.kind = o.kind || 0; body.feel = (n, k) => F.feel(n, k);
  body.face = (m) => { want = MOOD.includes(m) ? m : 'idle'; };
  /** he has the word: brows, eyes and hands do it, and the mouth if there is something to be heard. how: which of his ways to say it (plays.js); voice: what is being heard (audio.speak()), or null = shut; o: { stage, dirty } */ let words = null;
  body.talk = (on = true, how = 'tell', voice = null, o = {}) => { if (on ? voice : words) { if (!words) words = mouth(); words.start(on ? voice : null, o); } talking = !!on; if (on) { telling = [how, telling[1] + 1]; body.joiner.cut(0.4); } };
  /** for recordings, later: the mouth follows [[seconds, sound, how much], …], see face.js. Nobody calls this yet */ body.say = (track) => F.say(track);
  body.dispose = () => { gone = true; made.forEach((x, i) => { if (x.geometry !== D.meshes[i].geometry) x.geometry.dispose(); }); for (; dyed > 0; dyed--) undye(o.dye[0], o.dye[1]); if (bonework) bonework.dispose(); };
  body.ready = fetchPerson(name).then(fill, (e) => console.warn('person', name, e.message)); if (ready[name]) fill(ready[name]);
  { const f = root.updateMatrixWorld.bind(root); root.updateMatrixWorld = (force) => { follow(); f(force); }; }
  return body;
}
