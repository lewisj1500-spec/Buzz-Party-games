// The monkeys of the jungle games: five characters on the same joints (assets/models/monkey-0…4.bin, made by tools/blender/monkey_make.py), one for each of the five people in the studio (player.who); coat and skin go by the player's colour (look).
// Reach, step and size are the same for all, so nobody has a better or worse one. body(look, player) → a body for Actor. Clips move the shared joints; everything that makes it a monkey happens in update().
import * as T from '../vendor/three.js';
import { makeRig } from '../rig.js';
import { PLAYER_LOOKS, whoOf } from '../../shared/brand.js';
import { GAIT } from './tribe-gear.js';
import { MOODS, nums } from './tribe-face.js';
import { fetchMonkey, monkeyData, monkeyMat } from './monkey-skin.js';

// standing about: hips forward and sideways, chest, -, -, -, tempo. Arms, left then right: forward (-), out, bend of the elbow (-)
const HABIT = [[0.02, 0.09, -0.02, 0, 0, 0, 1.7], [-0.04, 0, -0.16, 0, 0, 0, 1.2], [0.04, 0, 0.05, 0, 0, 0, 5.2], [-0.16, 0.03, 0.02, 0, 0, 0, 1.4], [0.1, -0.03, 0.12, 0, 0, 0, 0.9]], ARMS = [[0.1, 0.18, -0.1, 0.35, 0.62, -0.95], [0.1, 0.5, -0.35, 0.1, 0.5, -0.35], [-0.35, 0.12, -1.3, -0.35, 0.12, -1.3], [-0.1, 0.42, -0.5, -0.1, 0.42, -0.5], [0.5, 0.05, -0.2, -0.45, 0.1, -0.9]];
const SHUT = 0.56, IRIS = ['#b5651d', '#2a7bd0', '#7a4a1c', '#8a5a1e', '#3f8fb5'], EA = new T.Euler(), QA = new T.Quaternion(), YY = new T.Vector3(0, 1, 0), ZZ = new T.Vector3(0, 0, 1), IM = new T.Matrix4();
// the resting face is a character too: a sly smirk, a cool half lid, a wide eager grin, a contented one, one brow up. Mouth: half width, opening, corners, -, height, teeth, tongue, skew
const REST = [{ up: -0.5, low: 0.62, by: 0.016, br: 0.04, as: 0.1, m: [0.1, 0.02, 0.06, 0, 0.1, 1, 0.6, 0.03], ck: 0.8 }, { up: -0.32, low: 0.6, by: -0.002, br: -0.06, as: 0.09, m: [0.09, 0.014, 0.052, 0, 0.1, 1, 0.6, -0.03], ck: 0.6 }, { up: -0.55, low: 0.66, by: 0.016, br: 0.2, as: 0.02, m: [0.1, 0.034, 0.058, 0, 0.1, 1, 0.8, 0.006], ck: 0.95 }, { up: -0.44, low: 0.56, by: 0.014, br: 0.18, as: 0.02, m: [0.11, 0.024, 0.066, 0, 0.1, 1, 0.8, 0], ck: 1 }, { up: -0.42, low: 0.6, by: 0.004, br: -0.02, as: -0.14, m: [0.092, 0.02, 0.054, 0, 0.1, 1, 0.6, -0.034], ck: 0.7 }];
const M = Object.assign({}, MOODS, { happy: { ...MOODS.happy, up: -0.5, low: 0.5, by: 0.038, br: 0.2, m: [0.122, 0.078, 0.07, 0, 0.108, 1, 1, 0.01], ck: 1.2 }, smug: { ...MOODS.smug, up: -0.2, low: 0.42, m: [0.085, 0.016, 0.062, 0, 0.1, 1, 0, 0.045], ck: 0.95 }, angry: { ...MOODS.angry, ck: 0.6 }, sad: { ...MOODS.sad, up: -0.22, low: 0.7, ck: -0.2 } });
const INV = {}, SKIN = ['#f8bb90', '#cf9064', '#f5bd9e', '#bd7c50', '#eab3a0'], SKIND = ['#b0552c', '#7d3f22', '#c0674a', '#6b3318', '#ab5a50'], // light and deep tone of the skin
  FURS = [['#7d0420', '#ff6a3c'], ['#0c0f7a', '#4f9bff'], ['#c25a00', '#fff07a'], ['#075a6c', '#8ff5b4'], ['#8c93b8', '#ffffff']]; // deep and bright tone of the coat: never just darker, always another hue
/** the joints of the file: those of the shared rig in their places, the others hung below them. stance: as sculpted, arms and legs apart */
function skeleton(h, stance) {
  const over = {}, turn = {}; for (const [n, , p, a] of h.joints) { over[n] = p; turn[n] = a; } const rig = makeRig(over), J = Object.assign({}, rig.joints);
  for (const [n, parent, p] of h.joints) if (!J[n]) { const g = new T.Group(); g.position.set(p[0], p[1], p[2]); J[parent].add(g); J[n] = g; }
  for (const k of ['L', 'R']) { const [c, r, a] = h.eye[k], s = new T.Group(); s.position.set(c[0], c[1], c[2]); s.scale.set(r[0], r[1], r[2]); s.rotation.z = a; J.head.add(s); for (const n of ['ball', 'up', 'low']) { const g = new T.Group(); s.add(g); J[n + k] = g; } }
  if (stance) for (const n in turn) J[n].rotation.z = turn[n]; const names = h.joints.map((x) => x[0]).concat(h.extra); return { rig, J, names };
}
function inverses(h, k) {
  if (INV[k]) return INV[k]; const { rig, J, names } = skeleton(h, true); rig.root.updateMatrixWorld(true); return (INV[k] = names.map((n) => (h.extra.includes(n) ? new T.Matrix4() : J[n].matrixWorld.clone().invert())));
}
export async function prepare(who) { if (who === undefined) await Promise.all([0, 1, 2, 3, 4].map(fetchMonkey)); else await fetchMonkey(((who % 5) + 5) % 5); }

export function body(look, player) {
  look = ((look % 5) + 5) % 5; const who = whoOf(player, look), D = monkeyData(who); if (!D) throw new Error('monkey not loaded yet'); const { rig, J, names } = skeleton(D.h), sk = new T.Skeleton(names.map((n) => J[n]), inverses(D.h, who).map((m) => m.clone())), bd = { leg: D.h.L, arm: D.h.ARM, hand: 1, foot: 1, size: 1 };
  const col = (v) => ({ value: new T.Color(v) }), F = { uFur: col(PLAYER_LOOKS[look].color), uFurDeep: col(FURS[look][0]), uFurHigh: col(FURS[look][1]), uSkin: col(SKIN[look]), uSkinDeep: col(SKIND[look]), uIris: col(IRIS[who]), uPupil: { value: 1 }, uLift: { value: 0.42 }, uMouth: { value: new T.Vector4(0, 0, 0, 0) }, uCheek: { value: new T.Vector2() }, uBrow: { value: new T.Vector4(0, 0, 0, 0) }, uEyeC: { value: new T.Vector3(...D.h.eye.L[0]) }, uEyeR: { value: new T.Vector3(...D.h.eye.L[1]) }, uTilt: { value: D.h.eye.L[2] }, uHead: { value: new T.Vector3(...D.h.head) }, ...D.pic }, mat = monkeyMat(F);
  for (const n of ['stance', 'slam', 'gait', 'beat']) { J[n] = rig.joints[n] = new T.Group(); rig.rest[n] = new T.Vector3(); }
  const mesh = new T.SkinnedMesh(D.g, mat); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; rig.root.add(mesh); mesh.bind(sk, new T.Matrix4());
  for (const k of ['L', 'R']) { J['hand' + k].scale.setScalar(1.16); J['foot' + k].scale.setScalar(1.12); }
  /** a longer arm. Only the skin grows, each bone along itself, and the next joint moves out by as much: elbow and wrist stay whole whatever way they bend */
  const base = inverses(D.h, who), long = { L: 1, R: 1 }, S = new T.Matrix4(), stretch = (s, k) => { if (long[s] === k) return; long[s] = k; S.makeScale(1, k, 1); for (const n of ['arm', 'fore', 'roll', 'turn']) { const i = names.indexOf(n + s); sk.boneInverses[i].multiplyMatrices(S, base[i]); } for (const [n, , p] of D.h.joints) if (n === 'roll' + s || n === 'turn' + s) J[n].position.y = p[1] * k; };
  let seed = who * 1.7 + 0.3, want = nums({ ...M.idle, ...REST[who] }), mood = 'idle', talk = false, blink = 1 + seed % 3, gaze = [0, 0], look2 = [0, 0], nextGaze = 1, reach = { L: 0, R: 0 }, sq = 0, sqv = 0, first = true; const own = { ...M.idle, ...REST[who] }, rnd = () => { seed = (seed * 16.807 + 0.137) % 1; return seed; };
  const cur = want.slice(), curl = [0.4, 0.4], P = new T.Vector3(), L = new T.Vector3(), V = new T.Vector3(), LV = new T.Vector3(), acc = new T.Vector3(), ear = [0, 1].map(() => ({ a: [0, 0, 0], v: [0, 0, 0] })), tail = [0, 1, 2, 3].map(() => ({ x: 0.6, y: 0, vx: 0, vy: 0 }));
  const spr = (x, v, to, k, d, h) => { const nv = (v + (to - x) * k * h) * Math.exp(-d * h); return [x + nv * h, nv]; };
  const api = { palm: [0, 0, 1], /** a game that lays the arm out itself (vines.js) takes the length and the twist away, as far as k (0-1) */ plain(s, k) { stretch(s, 1 + (long[s] - 1) * (1 - k)); for (const n of ['roll', 'turn']) J[n + s].quaternion.slerp(QA.identity(), k); }, root: rig.root, joints: rig.joints, rest: rig.rest, tris: { all: D.h.t }, talk(on) { talk = !!on; }, /** no blink for the next s seconds (portraits) */ awake(s) { blink = s; },
    face(m) { mood = M[m] ? m : 'idle'; want = nums(mood === 'idle' ? own : M[mood]); if (m === 'shock' || m === 'happy') sqv += 1.6; },
    update(dt, t) {
      dt = Math.min(dt, 0.1); const k = 1 - Math.exp(-dt * 16), lt = t + who * 0.61; for (let i = 0; i < cur.length; i++) cur[i] += (want[i] - cur[i]) * (first ? 1 : k);
      const hy = J.hips.position.y - rig.rest.hips.y; if (hy < 0) J.hips.position.y = rig.rest.hips.y + hy * (bd.leg / 0.28);
      // a monkey never stands to attention: knees bent, back rounded, head up, arms hanging in front
      { const e = 1 - 0.7 * Math.min(1, Math.max(0, J.gait.position.z)), R = (n, x, z = 0) => J[n].quaternion.multiply(QA.setFromEuler(EA.set(x * e, 0, z * e))), a = 0.42, b = 0.78; for (const [k, d] of [['L', 1], ['R', -1]]) { R('leg' + k, -a - 0.13, d * 0.1); R('shin' + k, b); R('foot' + k, a - b + 0.02, -d * 0.1); R('arm' + k, -0.12, -d * 0.06); R('fore' + k, -0.38); } R('hips', 0.13); R('spine', 0.1); R('chest', 0.13); R('head', -0.32); J.hips.position.y -= bd.leg * (2 - Math.cos(a) - Math.cos(b - a)) * e; 
        // and each stands about in a way of their own: swagger, chest out, fidget, belly first, stooped
        const w = Math.min(1, Math.max(0, J.stance.position.x)) * (1 - Math.min(1, J.gait.position.x + J.gait.position.y)), H = HABIT[who], q = Math.sin(lt * H[6]), Q = (n, x, y, z) => J[n].quaternion.multiply(QA.setFromEuler(EA.set(x * w, y * w, z * w)));
        if (w > 0.01) { Q('hips', H[0], 0, H[1] + 0.03 * q); Q('chest', H[2] + 0.03 * q, 0, -H[1] * 1.2); Q('head', -H[0] - H[2] * 0.8, 0.05 * q, H[1] * 0.4); for (const [k, d, i] of [['L', 1, 3], ['R', -1, 5]]) { const A = ARMS[who]; Q('arm' + k, A[i - 3 ? 3 : 0], 0, d * A[i - 3 ? 4 : 1]); Q('fore' + k, A[i - 3 ? 5 : 2] + 0.06 * q, 0, 0); } } }
      // the same walk, run and cheer on a wardrobe, a beanpole and a flea
      const GT = J.gait.position, go = Math.min(1, GT.x + GT.y), joy = Math.min(1, Math.max(0, GT.z)); if (go > 0.01 || joy > 0.01) {
        const [big, thin2, fizz] = GAIT, a = J.beat.position.x, c = J.beat.position.y, u = J.beat.position.z, R = (n, x, y = 0, z = 0) => J[n].quaternion.multiply(QA.setFromEuler(EA.set(x, y, z))), air = Math.max(0, J.hips.position.y - rig.rest.hips.y);
        if (go > 0.01) {
          R('hips', -0.05 * big * go, 0, (0.17 * big * c) * go); R('chest', (-0.12 * big + 0.16 * thin2 - 0.06 * fizz) * go, 0, -0.1 * big * c * go); R('head', (0.08 * big - 0.14 * thin2 + 0.14 * thin2 * u - 0.1 * fizz) * go, 0, (-0.08 * big * c + 0.14 * fizz * a) * go); J.hips.position.y += (0.035 * thin2 * u + 0.07 * fizz * u - 0.035 * big * (1 - u)) * go;
          for (const [k, d] of [['L', 1], ['R', -1]]) { const sw = a * d; R('arm' + k, 0.3 * thin2 * sw * go, 0, d * (0.42 * big + 0.95 * fizz) * go); R('fore' + k, (0.45 * thin2 - 0.35 * big) * go, 0, d * (0.3 * fizz + 0.45 * fizz * u) * go); R('hand' + k, (0.5 * thin2 * c * d) * go, 0, d * (0.5 * fizz * (1 - 2 * u)) * go); R('leg' + k, (-0.24 * thin2 * sw - 0.25 * fizz * Math.max(0, -sw)) * go, 0, d * 0.13 * big * go); R('shin' + k, 0.35 * thin2 * Math.max(0, c * d) * go); R('foot' + k, 0, d * 0.22 * big * go); }
        }
        // the standing foot stays on the floor, not in it
        if (go > 0.01) { let low = 0; for (const k of ['L', 'R']) { J['foot' + k].updateWorldMatrix(true, false); for (const [y, z] of [[-0.055, -0.06], [-0.055, 0.12], [-0.045, 0.24]]) low = Math.min(low, rig.root.worldToLocal(P.set(0, y * bd.foot, z * bd.foot).applyMatrix4(J['foot' + k].matrixWorld)).y); } J.hips.position.y -= low * go; }
        if (joy > 0.01) {
          J.hips.position.y += air * (0.12 * thin2 + 0.45 * fizz - 0.62 * big) * joy; R('hips', 0, 0.2 * big * a * joy, 0.16 * big * a * joy); R('head', 0, 0, 0.14 * fizz * a * joy);
          for (const [k, d] of [['L', 1], ['R', -1]]) { const own2 = d * a > 0 ? Math.abs(a) : 0; R('arm' + k, -0.35 * big * joy, 0, d * (-0.75 * big * (1 - own2) + 0.12 * fizz * a * d) * joy); R('fore' + k, -0.9 * big * (1 - own2 * 0.8) * joy); R('leg' + k, (0.7 * big * u * (d * a > 0 ? 1 : 0) - 0.5 * fizz * u) * joy, 0, d * (0.12 * big + 0.55 * thin2 * u) * joy); R('shin' + k, (0.6 * fizz * u - 0.7 * thin2 * u) * joy); }
        }
      }
      // rubber arms: reaching up makes them longer, enough to clear a head this size; then they part to go round it
      for (const s of ['L', 'R']) {
        const d = s === 'L' ? 1 : -1; J['hand' + s].updateWorldMatrix(true, false); J.neck.updateWorldMatrix(true, false); P.setFromMatrixPosition(J['hand' + s].matrixWorld); IM.copy(J.chest.matrixWorld).invert(); P.applyMatrix4(IM); const up = Math.max(0, Math.min(1, (P.y - 0.08) / (bd.arm * 1.5))), far = 1 + up * Math.max(0, 0.4 / bd.arm - 1.05); reach[s] = up; stretch(s, up > 0 ? far : 1); if (up <= 0) continue; J['fore' + s].position.multiplyScalar(far); J['hand' + s].position.multiplyScalar(far);
        for (let n = 0; n < 6; n++) { J['hand' + s].updateWorldMatrix(true, false); J.head.updateWorldMatrix(true, false); IM.copy(J.head.matrixWorld).invert(); let inside = 0; for (const [o, y] of [['hand', -0.08 * bd.hand], ['hand', 0], ['fore', -bd.arm * 0.5]]) { P.set(0, y, 0).applyMatrix4(J[o + s].matrixWorld).applyMatrix4(IM); P.x /= 0.3; P.y = (P.y - 0.25) / 0.36; P.z /= 0.28; inside = Math.max(inside, 1 - P.length()); } if (inside <= 0) break; J['arm' + s].quaternion.premultiply(QA.setFromAxisAngle(ZZ, -d * (0.05 + inside * 0.3))); }
      }
      // hands and elbows stay outside the tummy
      for (const s of ['L', 'R']) for (let n = 0; n < 5; n++) { J['hand' + s].updateWorldMatrix(true, false); IM.copy(J.hips.matrixWorld).invert(); let inside = 0; for (const [o, y] of [['hand', -0.09 * bd.hand], ['fore', -bd.arm * 0.5]]) { P.set(0, y, 0).applyMatrix4(J[o + s].matrixWorld).applyMatrix4(IM); P.x /= 0.2; P.y = (P.y - 0.06) / 0.24; P.z /= 0.2; inside = Math.max(inside, 1 - P.length()); } if (inside <= 0) break; J['arm' + s].quaternion.premultiply(QA.setFromAxisAngle(ZZ, (s === 'L' ? 1 : -1) * (0.06 + inside * 0.45))); }
      // how the head is being thrown about drives ears, tail, squash
      J.head.getWorldPosition(P); if (first) { L.copy(P); first = false; } V.subVectors(P, L).divideScalar(Math.max(dt, 0.008)); if (V.lengthSq() > 900) V.set(0, 0, 0); acc.subVectors(V, LV); L.copy(P); LV.copy(V);
      const steps = Math.max(1, Math.ceil(dt / 0.016)), h = dt / steps, ax = Math.max(-4, Math.min(4, acc.x)) / steps, ay = Math.max(-5, Math.min(5, acc.y)) / steps;
      const [up, low, tilt, by, br, asym, pu, el, ef, et] = cur, wag = cur[19], lift = cur[18];
      for (let q = 0; q < steps; q++) {
        sqv += ay * 0.35; [sq, sqv] = spr(sq, sqv, 0, 260, 9, h);
        ear.forEach((e, i) => { const d = i ? -1 : 1, tw = Math.max(0, Math.sin(lt * 1.3 + i * 2.2) - 0.965) * 9; e.v[0] += ay * 1.5 * d - ax * 1.4; e.v[1] += -ay * 1.2; e.v[2] += ay * 2; const to = [(el * 0.6 + tw * 0.25) * d, ef, et]; for (let a = 0; a < 3; a++) [e.a[a], e.v[a]] = spr(e.a[a], e.v[a], a ? to[a] : to[0], a === 2 ? 130 : 190, 8, h); });
        tail.forEach((s, i) => { s.vy += -ax * (1 + i * 0.5); s.vx += -ay * (0.4 + i * 0.3); const wy = Math.sin(lt * (2 + wag * 5) - i * 0.9) * (0.1 + 0.16 * wag) + (i ? 0.1 : 0.35) * (who % 2 ? -1 : 1), wx = [0.5, 0.5, 0.42, -0.35][i] * Math.min(lift, 1.35) - (i ? 0 : 0.3 * (1 - lift)); [s.x, s.vx] = spr(s.x, s.vx, wx, 90 - i * 12, 7, h); [s.y, s.vy] = spr(s.y, s.vy, wy, 90 - i * 12, 7, h); });
      }
      sq = Math.max(-0.22, Math.min(0.22, sq)); rig.root.scale.set(1 - sq * 0.55, 1 + sq, 1 - sq * 0.55).multiplyScalar(bd.size || 1);
      ear.forEach((e, i) => { const k2 = i ? 'R' : 'L', c = Math.max(-1.2, Math.min(1.2, e.a[1])), b = Math.max(-1.6, Math.min(1.8, e.a[2])); J['ear' + k2].rotation.set(0, (i ? 1 : -1) * c * 0.8, -Math.max(-1, Math.min(1, e.a[0])) + (i ? 1 : -1) * b * 0.4); });
      ['tail', 'tail2', 'tail3', 'tail4'].forEach((n, i) => J[n].rotation.set(Math.max(-1.6, Math.min(1.6, tail[i].x)), Math.max(-1.2, Math.min(1.2, tail[i].y)), 0));
      // eyes
      blink -= dt; if (blink < -0.16) blink = 1.6 + rnd() * 3.2; const bl = blink < 0 ? Math.sin(Math.min(1, -blink / 0.16) * Math.PI) : 0, U = up - 0.22 + (0.68 - up) * bl, W = low + (0.46 - low) * bl;
      nextGaze -= dt; if (nextGaze < 0) { nextGaze = 0.7 + rnd() * 2; gaze = rnd() < 0.45 ? [0, 0] : [(rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.35]; }
      const g = mood === 'think' ? [0.38, -0.36] : mood === 'sad' ? [gaze[0] * 0.4, -0.16] : mood === 'smug' ? [0.36, 0.02] : mood === 'shock' || mood === 'angry' ? [0, 0] : gaze; for (let i = 0; i < 2; i++) look2[i] += (g[i] - look2[i]) * (1 - Math.exp(-dt * 22));
      for (const s of ['L', 'R']) {
        const d = s === 'L' ? 1 : -1, z = mood === 'dizzy', ad = asym * d * 0.8; J['ball' + s].rotation.set(z ? Math.sin(t * 9 * d) * 0.34 : look2[1], z ? Math.cos(t * 9) * 0.34 : look2[0] - 0.085 * d, 0);
        const U2 = U - (1 - bl) * (ad + by * 1.2), tl = tilt * (1 - bl); J['up' + s].rotation.set(U2, 0, -tl * d); J['low' + s].rotation.set(W + 0.2 * (1 - bl) + (1 - bl) * ad * 0.25, 0, 0);
const h = by + asym * d * 0.16 - bl * 0.012; J['br' + s].position.set(0.09 * d, 0.4 + h * 0.55, 0.155 - Math.max(0, h) * 0.12); J['br' + s].rotation.set(0, 0, d * (-br * 0.42 + 0.06)); F.uBrow.value[d > 0 ? 'x' : 'y'] = h * 0.5; F.uCheek.value[d > 0 ? 'x' : 'y'] = cur[20] * (1 + Math.max(-0.6, Math.min(0.6, cur[17] * d * 14)));
      }
      F.uBrow.value.z = -0.05 * br; F.uBrow.value.w = Math.max(0, -br) * 0.014; F.uPupil.value = pu * (1 + 0.025 * Math.sin(lt * 5));
      // mouth: the jaw hinges, the corners rise and fall, the lips draw together. Chatter while happy, slow breath while asleep
      let open = cur[11] / 0.13, cor = Math.min(0.8, (cur[12] - 0.034) / 0.034), nar = Math.max(0, (0.1 - cur[10]) / 0.1); if (mood === 'happy') open *= (0.9 + 0.12 * Math.sin(lt * 11)) * (1 + 0.75 * joy); /* the huge grin belongs to the cheer */ if (mood === 'sleep') open *= 0.7 + 0.5 * Math.sin(t * 1.5); if (mood === 'angry') open *= 1 + 0.1 * Math.sin(t * 23);
      if (talk) open = 0.25 + 0.55 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + who)); open = Math.max(0, Math.min(1.15, open)); J.jaw.rotation.set(-SHUT * (1 - open) * 1.02, 0, mood === 'dizzy' ? 0.06 * Math.sin(t * 5) : 0); F.uMouth.value.set(cor * 0.6, nar * 0.55, cur[17] * 1.6 + (mood === 'sad' ? 0.02 * Math.sin(t * 14) : 0), 0);
      // hands: palms turn to the front when they go up; fingers hang loose, spread when raised, lie flat on a button
      for (const [i, s] of [[0, 'L'], [1, 'R']]) { const d = i ? -1 : 1, th = (1.2 + 1.94 * reach[s]) * d, fl = s === 'R' ? Math.min(1, Math.max(0, J.slam.position.x)) : 0; J['hand' + s].quaternion.multiply(QA.setFromAxisAngle(YY, th)); J['roll' + s].quaternion.setFromAxisAngle(YY, th * 0.36); J['turn' + s].quaternion.setFromAxisAngle(YY, th * 0.72); curl[i] += ((mood === 'angry' ? 1.25 : 0.42 + 0.1 * Math.sin(lt * 1.7 + i)) * (1 - reach[s]) * (1 - fl) - 0.12 * reach[s] - curl[i]) * k; J['curl' + s].rotation.set(curl[i], 0, 0); J['tips' + s].rotation.set(curl[i] * 0.9 + 0.1, 0, 0); J['thumb' + s].rotation.set(curl[i] * 0.3, 0, -d * (0.35 * reach[s] + 0.3 * fl - curl[i] * 0.3)); }
    },
    dispose() { sk.dispose(); mat.dispose(); } };
  void player; return api;
}
