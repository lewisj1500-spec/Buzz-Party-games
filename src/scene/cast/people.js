// The people of the studio, made with tools/blender/base_*.py on three film rigs by Blender Studio (CC-BY, credits in CREDITS.md and on the TV), one file each in assets/models/people-*.glb.
// person(name) → a body for Actor on the joints of rig.js. The file already holds shape, clothes, skin and light; here is how they move:
// clips.js was written for figures with short legs and big heads, so every pose is first translated to an adult's proportions (settle), then shoulders, forearms and fingers follow by themselves (follow).
import * as T from '../vendor/three.js';
import { REST } from '../rig.js';
import { glb } from '../glb.js';
import { reach } from '../clips.js';
import { Joiner } from '../actor.js';
import { moves } from './moves.js';
import { dye, undye } from './dye.js';

const tv = /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast|Android|iPhone|iPad/i.test(navigator.userAgent), LOW = /[?&]gfx=low/.test(location.search) || (tv && !/[?&]gfx=high/.test(location.search));
const s = Math.sin, abs = Math.abs, V = (x, y, z) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const MAIN = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const PARENT = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck' }, SIDES = [['L', 1], ['R', -1]];
for (const [S] of SIDES) Object.assign(PARENT, { ['clav' + S]: 'chest', ['arm' + S]: 'clav' + S, ['delt' + S]: 'clav' + S, ['fore' + S]: 'arm' + S, ['twist' + S]: 'fore' + S, ['hand' + S]: 'fore' + S, ['thumb' + S]: 'hand' + S, ['fingA' + S]: 'hand' + S, ['fingB' + S]: 'fingA' + S, ['idxA' + S]: 'hand' + S, ['idxB' + S]: 'idxA' + S, ['leg' + S]: 'hips', ['shin' + S]: 'leg' + S, ['foot' + S]: 'shin' + S, ['eye' + S]: 'head' });
/** hints of clips.js that a body may listen to */
const HINTS = ['stance', 'slam', 'gait', 'aim', 'own'];
/** what a mood does to the face: how much of each expression in the file */
const MOOD = {
  idle: { smile: 0.16 }, happy: { laugh: 0.95 }, sad: { sad: 0.95 }, shock: { shock: 0.95 }, think: { think: 0.9 }, sleep: { blink: 1 }, angry: { angry: 0.9 }, dizzy: { oh: 0.45, blink: 0.38, sad: 0.3 }, smug: { smug: 0.95 },
};
const DESK = { L: { desk: true }, R: { desk: true } }, fd = new T.Vector3();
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
const E = new T.Euler(), q0 = Q(), q1 = Q(), q2 = Q(), q3 = Q(), v0 = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0), ID = Q(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), v3 = V(0, 0, 0), bx = V(0, 0, 0), by = V(0, 0, 0), bz = V(0, 0, 0), M = new T.Matrix4();
/** a bone that points down along dir and looks towards front */
const face2 = (dir, front, q) => { by.copy(dir).negate(); bx.crossVectors(by, front).normalize(); bz.crossVectors(bx, by); return q.setFromRotationMatrix(M.makeBasis(bx, by, bz)); };
/** how far below the hips a foot ends up, for legs of the given length */
const reachDown = (h, a, b, x, l1, l2) => { v0.set(0, -l1, 0).applyQuaternion(a); v1.set(0, -l2, 0).applyQuaternion(q0.copy(a).multiply(b)); return v0.add(v1).add(v2.set(x, -0.02, 0)).applyQuaternion(h).y; };

/** o: {idle(t, P, talking): the resting pose, mood: what 'idle' looks like on this face, hands(t, joints' rest places, talking) → {L|R: {at: [x, y, z] in body space, to: [direction of the fingers], w}}: hands put somewhere while waiting, gesture: {L|R: true} for hands that ignore the podium, tone: {joint: how much of a clip's movement stays}, kind: whose moves (moves.js), dye: [who, look]: the garment in another player's colour (dye.js), roams: walks about by itself} */
export function person(name, o = {}) {
  const root = new T.Group(), joints = {}, rest = {}, bones = {}, idle = {}; root.name = 'person ' + name;
  for (const n in PARENT) { const g = new T.Group(); g.name = n; const r = REST[n]; if (r) g.position.set(r[1], r[2], r[3]); bones[n] = g; (PARENT[n] ? bones[PARENT[n]] : root).add(g); if (MAIN.includes(n)) { joints[n] = g; rest[n] = g.position.clone(); } }
  for (const n of HINTS) { joints[n] = new T.Object3D(); rest[n] = V(0, 0, 0); }
  const body = { root, joints, rest, palm: [-0.94, 0, -0.34], gesture: o.gesture || null, clips: moves(o.kind || 0), at: null, ease: 1.5, stretch: 1.06 }, own = o.mood || MOOD.idle, tone = Object.assign({ spine: 0.75, chest: 0.72, head: 0.72, neck: 0.95 }, o.tone);
  let D = null, bonework = null, dyed = 0, faces = [], k1 = 0.4, k2 = 0.4, hipH = 0.9, stand = 0.08, cur = {}, want = own, wink = 1.5 + Math.random() * 3, shut = 0, talking = false, mouth = 0, gone = false, look = [0, 0, 0, 0], glance = 1, turn = 0, turnTo = 0, sway = Math.random() * 9; const curl = { L: 0.3, R: 0.3 }, aim = { L: 0, R: 0 }, grips = {}, aims = {}, pt = V(0, 0, 0);
  const FEET = { L: { x: 0, z: 0, y: 0, yaw: 0, s: 1 }, R: { x: 0, z: 0, y: 0, yaw: 0, s: 1 } }, want2 = { L: {}, R: {} }; let speech = 0, stood = false, free = 1, flat = 0, small = 0, calm = 0;
  body.joiner = new Joiner(Object.assign({ clavL: bones.clavL, clavR: bones.clavR }, Object.fromEntries(MAIN.map((n) => [n, joints[n]]))), ['hips']);
  const eye = { on: false, at: V(0, 0, 0), y: 0, p: 0, vy: 0, vp: 0, to: 0, far: 0, wait: 0 }; let moved = 0, movedTo = 0, resting = false, rested = 0, slump = 0;
  /** look at a point in the room, or null: wherever they like */ body.gaze = (v) => { eye.on = !!v; if (v) eye.at.copy(v); };
  /** stand a little more on one leg: 1 left, -1 right */ body.shift = (k) => { movedTo = k; };
  /** both hands on the desk for a while */ body.lean = (on) => { if (!!on !== resting) { resting = !!on; if (joints.stance.position.x > 0.5) body.joiner.cut(0.85); } }; body.leans = () => resting;
  /** nobody reacts at exactly the same moment */ const slow = 0.02 + Math.random() * 0.1; body.late = (name) => (name === 'idle' ? slow * 2.2 : name === 'run' || name === 'walk' ? 0 : slow + Math.random() * 0.1);
  const fill = (d) => {
    if (gone || D) return; D = d; for (const n in PARENT) { const r = d.nodes[n]; bones[n].position.copy(r.p); bones[n].quaternion.copy(r.q); if (rest[n]) rest[n].copy(r.p); }
    k1 = abs(rest.shinL.y); k2 = abs(rest.footL.y); hipH = rest.hips.y; stand = hipH + rest.legL.y - k1 - k2; if (d.extra.palm) body.palm = d.extra.palm;
    let sk = null; for (const m of d.meshes) { if (!sk) sk = new T.Skeleton(m.skeleton.bones.map((b) => bones[b.name]), m.skeleton.boneInverses); const x = new T.SkinnedMesh(m.geometry, o.dye ? (dyed++, dye(m.material, o.dye[0], o.dye[1])) : m.material); x.name = m.name; x.bind(sk, new T.Matrix4()); x.boundingSphere = new T.Sphere(V(0, 0.9, 0), 2); x.castShadow = !/alpha/.test(m.name); x.receiveShadow = true; if (m.morphTargetDictionary) { x.morphTargetDictionary = m.morphTargetDictionary; x.morphTargetInfluences = m.morphTargetInfluences.map(() => 0); faces.push(x); } root.add(x); }
    bonework = sk; follow();
  };
  /** clips speak of a body 1.6 high with legs of 0.56: keep the angles, soften the big swings, and put the feet back on the floor */
  function settle(t) {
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
    if (!D) return; const J = joints, H = J.hips, hq = H.quaternion, mine = J.own.position.x > 0.5, up = v0.copy(Y).applyQuaternion(hq).y, G = o.roams && root.parent, sc = G ? G.scale.x : 1, ry = G ? G.rotation.y : 0, c = Math.cos(ry), n = Math.sin(ry), ox = G ? G.position.x : 0, oz = G ? G.position.z : 0, air = Math.max(0, H.position.y - rest.hips.y);
    for (const [S, d] of SIDES) {
      const w = want2[S], l = J['leg' + S], k = J['shin' + S], q = (w.q || (w.q = Q())).copy(hq).multiply(l.quaternion); v1.copy(rest['leg' + S]).applyQuaternion(hq).add(H.position); w.pole = (w.pole || V(0, 0, 0)).set(0, 0, 1).applyQuaternion(q); v1.add(v2.set(0, -k1, 0).applyQuaternion(q)); q.multiply(k.quaternion); v1.add(v2.set(0, -k2, 0).applyQuaternion(q)); q.multiply(J['foot' + S].quaternion);
      v2.set(0, 0, 1).applyQuaternion(q); w.yaw = Math.atan2(v2.x, v2.z); w.y = v1.y; if (flat > 0) { v1.x -= (H.position.x - rest.hips.x) * flat; v1.x += (d * 0.135 - v1.x) * 0.8 * flat; v1.z += (0.02 - v1.z) * 0.8 * flat; }
      w.lx = v1.x; w.lz = v1.z; w.x = ox + (v1.x * c + v1.z * n) * sc; w.z = oz + (-v1.x * n + v1.z * c) * sc; w.wy = w.yaw + ry;
    }
    const go = J.gait.position.x + J.gait.position.y > 0.3 || up < 0.75 || H.position.y < hipH * 0.72 || (!mine && J.stance.position.x < 0.5 && J.slam.position.x < 0.05 && Math.min(want2.L.y, want2.R.y) > stand + 0.05); free += ((go ? 1 : 0) - free) * (1 - Math.exp(-dt * 12)); if (!go && free < 0.02) free = 0; flat += ((mine ? 1 : 0) - flat) * (1 - Math.exp(-dt * 10));
    let far = '', most = 0; for (const [S] of SIDES) { const f = FEET[S], w = want2[S], e = Math.hypot(w.x - f.x, w.z - f.z) / sc, y = abs(Math.atan2(s(w.wy - f.yaw), Math.cos(w.wy - f.yaw))); if (go || e > 0.75 || !stood) { f.x = w.x; f.z = w.z; f.yaw = w.wy; f.s = 1; } else if (f.s >= 1) { const b = Math.max(e / 0.07, y / 0.45); if (b > 1 && b > most) { most = b; far = S; } } }
    if (far && FEET[far === 'L' ? 'R' : 'L'].s > 0.8 && air < 0.01) { const f = FEET[far]; f.s = 0; f.ax = f.x; f.az = f.z; f.ay = f.yaw; f.T = most > 3 ? 0.2 : 0.3; f.up = 0.03 + 0.012 * Math.min(4, most); f.px = want2[far].x; f.pz = want2[far].z; }
    stood = true; const tg = {}; for (const [S] of SIDES) {
      const f = FEET[S], w = want2[S]; let lift = 0; if (f.s < 1) { f.s = Math.min(1, f.s + dt / f.T); const u = f.s * f.s * (3 - 2 * f.s), vx = (w.x - f.px) / dt, vz = (w.z - f.pz) / dt, a = (1 - f.s) * f.T * 0.9; f.px = w.x; f.pz = w.z; const m = Math.min(1, 1.6 / (Math.hypot(vx, vz) + 1e-6)); f.x = f.ax + (w.x + vx * a * m - f.ax) * u; f.z = f.az + (w.z + vz * a * m - f.az) * u; f.yaw = f.ay + Math.atan2(s(w.wy - f.ay), Math.cos(w.wy - f.ay)) * u; lift = f.up * s(u * Math.PI); }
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
    glance -= dt; if (glance < 0) { const far = Math.random() < 0.3; glance = (far ? 1 : 0.8) + Math.random() * 2.2; look[2] = far ? (Math.random() < 0.5 ? -0.42 : 0.42) : (Math.random() - 0.5) * 0.2; turnTo = far ? look[2] * 0.75 : 0; look[3] = (Math.random() - 0.5) * 0.12; } if (eye.far > 0.5 && want !== MOOD.think && want !== MOOD.dizzy) { look[2] = eye.ly; look[3] = eye.lp; } const g = 1 - Math.exp(-dt * 22), th = want === MOOD.think, dz = want === MOOD.dizzy; look[0] += ((dz ? 0.35 * s(t * 5) : th ? 0.28 : look[2]) - look[0]) * g; look[1] += ((dz ? 0.2 * s(t * 5 + 1.6) : th ? -0.2 : look[3]) - look[1]) * g; for (const [S] of SIDES) bones['eye' + S].rotation.set(look[1], look[0], 0);
    const fist = want === MOOD.angry ? 0.95 : joints.slam.position.x > 0.3 ? 0.08 : want === MOOD.happy ? 0.45 : 0.3; for (const [S, d] of SIDES) { aim[S] += (Math.max(aims[S] || 0, clamp(d * joints.aim.position.x, 0, 1)) - aim[S]) * (1 - Math.exp(-dt * 14)); }
    for (const [S] of SIDES) curl[S] += ((aim[S] > 0.3 ? 0.9 : grips[S] !== undefined ? grips[S] : fist * (joints['arm' + S].quaternion.w < 0.6 ? 0.3 : 1)) - curl[S]) * (1 - Math.exp(-dt * 9));
  }
  body.update = (dt, t) => {
    if (talking !== speech > 0.5) { speech = talking ? 1 : 0; if (joints.stance.position.x > 0.5) body.joiner.cut(0.6); }
    const st = joints.stance.position.x > 0.5 ? 1 : 0; calm += (st - calm) * (1 - Math.exp(-dt * 5)); settle(t); waiting(dt); hold(t, dt); body.joiner.apply(dt); watch(dt); stand2(dt); features(dt, t);
  };
  /** weight from leg to leg, and how the last answer went: it shows in the back, not only in the face */
  function waiting(dt) {
    const J = joints, st = J.stance.position.x > 0.5, lean = resting && st ? 1 : 0; moved += (movedTo - moved) * (1 - Math.exp(-dt * 2.4)); rested += (lean - rested) * (1 - Math.exp(-dt * 4)); slump += ((!st ? 0 : want === MOOD.sad ? 1 : want === MOOD.happy ? -0.45 : 0) - slump) * (1 - Math.exp(-dt * 3.5)); const k = calm;
    J.hips.position.x += 0.028 * moved * k; J.hips.quaternion.multiply(q1.setFromAxisAngle(Z, -0.03 * moved * k)); J.spine.quaternion.multiply(q1.setFromAxisAngle(Z, 0.05 * moved * k)).multiply(q1.setFromAxisAngle(X, (0.12 * rested + 0.12 * slump) * k)); J.chest.quaternion.multiply(q1.setFromAxisAngle(X, (0.08 * rested + 0.14 * slump) * k)); J.head.quaternion.multiply(q1.setFromAxisAngle(X, (0.16 * slump - 0.14 * rested) * k));
  }
  /** eyes first, the head after them, the shoulders a little */
  function watch(dt) {
    const J = joints, st = calm, k = eye.on ? Math.max(0.3, st) : 0; let y = turnTo * st, p = 0;
    if (eye.on) { root.updateWorldMatrix(true, false); J.head.updateWorldMatrix(true, false); J.head.getWorldPosition(v0); v1.copy(eye.at); root.worldToLocal(v0); root.worldToLocal(v1); v1.sub(v0); v1.y -= 0.1; y = clamp(Math.atan2(v1.x, v1.z), -1.6, 1.6); p = clamp(-Math.atan2(v1.y, Math.hypot(v1.x, v1.z)), -0.5, 0.55); }
    if (abs(y - eye.to) > 0.35) { if (abs(y - eye.to) > 0.5 && Math.random() < 0.6) shut = Math.max(shut, 1); eye.wait = 0.09; eye.to = y; } else eye.to += (y - eye.to) * (1 - Math.exp(-dt * 8)); eye.wait -= dt;
    const small = abs(y) < 0.25 ? 0.6 : 0.78, gy = eye.wait > 0 ? eye.y : clamp(y * small, -1.15, 1.15) * (eye.on ? k : 1), gp = eye.wait > 0 ? eye.p : p * 0.6 * k, W = 6.5, h = Math.min(dt, 0.05); eye.vy += (W * W * (gy - eye.y) - 2 * W * eye.vy) * h; eye.y += eye.vy * h; eye.vp += (W * W * (gp - eye.p) - 2 * W * eye.vp) * h; eye.p += eye.vp * h; eye.far = eye.on ? k : 0; eye.ly = clamp(y - eye.y, -0.42, 0.42); eye.lp = clamp(p - eye.p, -0.22, 0.25);
    J.chest.quaternion.premultiply(q1.setFromAxisAngle(Y, eye.y * 0.16)); J.neck.quaternion.premultiply(q1.setFromAxisAngle(Y, eye.y * 0.34)); J.head.quaternion.premultiply(q1.setFromAxisAngle(Y, eye.y * 0.5)).multiply(q1.setFromAxisAngle(X, eye.p));
  }
  /** hands on hips, arms folded: real points on this body, so they fit whoever it is */
  function hold(t, dt) {
    let hide = 0; const w = clamp(joints.stance.position.x, 0, 1), h = body.at || (w > 0.5 && resting ? DESK : o.hands && w > 0.5 ? o.hands(t + sway, joints, speech > 0.5) : null); grips.L = grips.R = undefined; aims.L = aims.R = 0;
    if (D && h) {
      root.updateWorldMatrix(true, false); for (const S in h) {
        const q = h[S], d = S === 'L' ? 1 : -1, b = joints[q.arm ? 'chest' : q.on || 'hips']; b.updateWorldMatrix(true, false);
        if (q.desk) { pt.set(d * 0.235, 0.955, 0.36); root.localToWorld(pt); reach(body, S, pt, 1, fd.set(-d * 0.15, -0.1, 1).transformDirection(root.matrixWorld)); grips[S] = 0.12; continue; }
        if (q.arm) { const c = D.nodes['clav' + S].p, a = rest['arm' + S], l = abs(rest['fore' + S].y) + abs(rest['hand' + S].y); const x = q.arm[0] - (c.x + a.x) * d / l, r = Math.hypot(x, q.arm[1], q.arm[2]), k = Math.max(0, 0.56 - r); pt.set(d * (q.arm[0] + 0.7 * k) * l, c.y + a.y + q.arm[1] * l, c.z + a.z + (q.arm[2] + k) * l); } else pt.set(q.at[0], q.at[1], q.at[2]);
        if (q.arm) joints['arm' + S].quaternion.setFromUnitVectors(v0.set(0, -1, 0), v1.set(d * 0.5, -0.2, 0.84)).premultiply(q1.copy(bones['clav' + S].quaternion).invert()); // by way of the front: from hanging to raised the straight way would let the arm spin
        reach(body, S, pt.applyMatrix4(b.matrixWorld), 1, null); if (q.hand) joints['hand' + S].quaternion.slerp(q1.setFromEuler(E.set(q.hand[0], q.hand[1], q.hand[2])), 1); grips[S] = q.curl; aims[S] = q.point || 0; if (q.pocket && !joints['hand' + S].userData.held) hide = 1;
      }
    }
    small += (hide - small) * (1 - Math.exp(-dt * (hide ? 7 : 16))); joints.handL.scale.setScalar(1); joints.handR.scale.setScalar(1 - 0.75 * small); // a hand in a pocket is made small, so that it cannot come out through the cloth
  }
  body.face = (m) => { want = m === 'idle' || !MOOD[m] ? own : MOOD[m]; };
  body.talk = (on = true) => { talking = !!on; };
  body.dispose = () => { gone = true; for (; dyed > 0; dyed--) undye(o.dye[0], o.dye[1]); if (bonework) bonework.dispose(); };
  body.ready = fetchPerson(name).then(fill, (e) => console.warn('person', name, e.message)); if (ready[name]) fill(ready[name]);
  { const f = root.updateMatrixWorld.bind(root); root.updateMatrixWorld = (force) => { follow(); f(force); }; }
  return body;
}
