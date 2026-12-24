// The monkeys of the jungle games: eight characters on joints of the same names (assets/models/monkey-0…7.bin, made by tools/blender/monkey_make.py), one for each person in the studio (player.who); coat and skin go by the player's colour (look).
// Who somebody is only shows: reach, speed and room are the rules' business and the same for all, so nobody has a better or worse one.
// Every table here has one entry per character. The file of 5, 6 and 7 also says how far the jaw shuts and how far hands keep from tummy and hair and how much higher than usual the hair stands (shut, belly, skull, tall). body(look, player) → a body for Actor. How it moves: monkey-moves.js (poses) and monkey-puppet.js (joints); the face happens here, in update().
import * as T from '../vendor/three.js';
import { makeRig } from '../rig.js';
import { CAST_SIZE, PLAYER_LOOKS, whoOf } from '../../shared/brand.js';
import { MOODS, nums } from './tribe-face.js';
import { fetchMonkey, monkeyData, monkeyMat } from './monkey-skin.js';
import { plait } from './plait.js';
import { puppet } from './monkey-puppet.js';
import { LIKE } from './monkey-tricks.js';

// standing about: hips forward and sideways, chest, -, -, -, tempo. Arms, left then right: forward (-), out, bend of the elbow (-)
const HABIT = [[0.02, 0.09, -0.02, 0, 0, 0, 1.7], [-0.04, 0, -0.16, 0, 0, 0, 1.2], [0.04, 0, 0.05, 0, 0, 0, 5.2], [-0.16, 0.03, 0.02, 0, 0, 0, 1.4], [0.1, -0.03, 0.12, 0, 0, 0, 0.9],
  [-0.1, 0.02, -0.16, 0, 0, 0, 1.3], [0.03, 0, 0.05, 0, 0, 0, 1.1], [0, 0.09, -0.05, 0, 0, 0, 2.1]], ARMS = [[0.1, 0.18, -0.1, 0.35, 0.62, -0.95], [0.1, 0.5, -0.35, 0.1, 0.5, -0.35], [-0.35, 0.12, -1.3, -0.35, 0.12, -1.3], [-0.1, 0.42, -0.5, -0.1, 0.42, -0.5], [0.5, 0.05, -0.2, -0.45, 0.1, -0.9],
  [0.12, 0.42, -0.6, 0.12, 0.42, -0.6], [-0.3, 0.04, -1.15, 0.12, 0.1, -0.3], [0.2, 0.5, -1.0, -0.1, 0.3, -0.5]];
const SHUT = 0.56, IRIS = ['#b5651d', '#2a7bd0', '#7a4a1c', '#8a5a1e', '#3f8fb5', '#4f8f3f', '#7f8a94', '#6a3fa0'], QA = new T.Quaternion(), SIDES = ['L', 'R'], THINK = [0.38, -0.36], SMUG = [0.36, 0.02], AHEAD = [0, 0], DOWN = [0, 0];
// the resting face is a character too: a sly smirk, a cool half lid, a wide eager grin, a contented one, one brow up. Mouth: half width, opening, corners, -, height, teeth, tongue, skew
const REST = [{ up: -0.5, low: 0.62, by: 0.016, br: 0.04, as: 0.1, m: [0.1, 0.02, 0.06, 0, 0.1, 1, 0.6, 0.03], ck: 0.8 }, { up: -0.32, low: 0.6, by: -0.002, br: -0.06, as: 0.09, m: [0.09, 0.014, 0.052, 0, 0.1, 1, 0.6, -0.03], ck: 0.6 }, { up: -0.55, low: 0.66, by: 0.016, br: 0.2, as: 0.02, m: [0.1, 0.034, 0.058, 0, 0.1, 1, 0.8, 0.006], ck: 0.95 }, { up: -0.44, low: 0.56, by: 0.014, br: 0.18, as: 0.02, m: [0.11, 0.024, 0.066, 0, 0.1, 1, 0.8, 0], ck: 1 }, { up: -0.42, low: 0.6, by: 0.004, br: -0.02, as: -0.14, m: [0.092, 0.02, 0.054, 0, 0.1, 1, 0.6, -0.034], ck: 0.7 },
  // a laugh that is never far, one brow up over a book, cool under the fringe
  { up: -0.46, low: 0.52, by: 0.02, br: 0.14, as: 0.02, m: [0.1, 0.05, 0.068, 0, 0.1, 1, 0.9, 0.004], ck: 1.15 }, { up: -0.4, low: 0.64, by: 0.01, br: 0.1, as: 0.15, m: [0.09, 0.016, 0.044, 0, 0.1, 1, 0.4, 0.014], ck: 0.35 }, { up: -0.3, low: 0.58, by: 0.008, br: 0.12, as: 0.07, m: [0.094, 0.016, 0.06, 0, 0.1, 1, 0.5, 0.024], ck: 0.75 }];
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
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const crownOf = (D) => { if (!D.crown) { const p = D.g.attributes.position; let y = 0; for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); D.crown = y - D.h.head[1]; } return D.crown; };
export async function prepare(who) { if (who === undefined) await Promise.all(Array.from({ length: CAST_SIZE }, (_, i) => fetchMonkey(i))); else await fetchMonkey(((who % CAST_SIZE) + CAST_SIZE) % CAST_SIZE); }

export function body(look, player) {
  look = ((look % 5) + 5) % 5; const who = whoOf(player, look), D = monkeyData(who); if (!D) throw new Error('monkey not loaded yet'); const { rig, J, names } = skeleton(D.h), sk = new T.Skeleton(names.map((n) => J[n]), inverses(D.h, who).map((m) => m.clone())), bd = { leg: D.h.L, arm: D.h.ARM, hand: 1, foot: 1, size: 1, shut: D.h.shut || SHUT, belly: D.h.belly || 1, skull: D.h.skull || 1 };
  const col = (v) => ({ value: new T.Color(v) }), F = { uFur: col(PLAYER_LOOKS[look].color), uFurDeep: col(FURS[look][0]), uFurHigh: col(FURS[look][1]), uSkin: col(SKIN[look]), uSkinDeep: col(SKIND[look]), uIris: col(IRIS[who]), uPupil: { value: 1 }, uLift: { value: 0.42 }, uMouth: { value: new T.Vector4(0, 0, 0, 0) }, uCheek: { value: new T.Vector2() }, uBrow: { value: new T.Vector4(0, 0, 0, 0) }, uEyeC: { value: new T.Vector3(...D.h.eye.L[0]) }, uEyeR: { value: new T.Vector3(...D.h.eye.L[1]) }, uTilt: { value: D.h.eye.L[2] }, uHead: { value: new T.Vector3(...D.h.head) }, ...D.pic }, mat = monkeyMat(F);
  for (const n of ['stance', 'slam', 'gait', 'beat']) { J[n] = rig.joints[n] = new T.Group(); rig.rest[n] = new T.Vector3(); }
  const mesh = new T.SkinnedMesh(D.g, mat); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; rig.root.add(mesh); mesh.bind(sk, new T.Matrix4());
  for (const k of ['L', 'R']) { J['hand' + k].scale.setScalar(1.16); J['foot' + k].scale.setScalar(1.12); }
  /** a longer arm. Only the skin grows, each bone along itself, and the next joint moves out by as much: elbow and wrist stay whole whatever way they bend */
  const base = inverses(D.h, who), long = { L: 1, R: 1 }, S = new T.Matrix4(), stretch = (s, k) => { if (long[s] === k) return; long[s] = k; S.makeScale(1, k, 1); for (const n of ['arm', 'fore', 'roll', 'turn']) { const i = names.indexOf(n + s); sk.boneInverses[i].multiplyMatrices(S, base[i]); } for (const [n, , p] of D.h.joints) if (n === 'roll' + s || n === 'turn' + s) J[n].position.y = p[1] * k; };
  let seed = who * 1.7 + 0.3, want = nums({ ...M.idle, ...REST[who] }), mood = 'idle', talk = false, blink = 1 + seed % 3, gaze = [0, 0], look2 = [0, 0], nextGaze = 1, glee = 0, first = true; const own = { ...M.idle, ...REST[who] }, rnd = () => { seed = (seed * 16.807 + 0.137) % 1; return seed; };
  const hang = J.plait ? plait(J) : null, cur = want.slice(), FEEL = { ear: 0, fwd: 0, tip: 0, lift: 1, wag: 0.5, fist: false };
  const pup = puppet({ J, rest: rig.rest, root: rig.root, belly: bd.belly, skull: bd.skull, who, habit: HABIT[who], arms: ARMS[who], stretch: (s, k) => stretch(s, k) });
  const api = { palm: [0, 0, 1], /** a game that lays the arm out itself (vines.js) takes the length and the twist away, as far as k (0-1) */ plain(s, k) { stretch(s, 1 + (long[s] - 1) * (1 - k)); for (const n of ['roll', 'turn']) J[n + s].quaternion.slerp(QA.identity(), k); }, root: rig.root, joints: rig.joints, rest: rig.rest, moves: pup.moves, /** where a paw of somebody else finds what (monkey-tricks.js) */ marks: pup.marks, pup, joiner: pup.joiner, /** metres a second at which the ground runs away to the left under somebody who runs on the spot (Run For It); 0 = none */ ground: 0, /** a game in which nobody may move: true = like a statue */ hush: false, tris: { all: D.h.t }, tall: D.h.tall || 0, hangs: !!hang, /** height of the top of the hair above the head joint, in body units (times root.scale = metres): for name tags. On all fours it goes down with the head */ crown: crownOf(D), talk(on) { talk = !!on; }, /** no blink for the next s seconds (portraits) */ awake(s) { blink = s; },
    face(m) { mood = M[m] ? m : M[LIKE[m]] ? LIKE[m] : 'idle'; want = nums(mood === 'idle' ? own : M[mood]); },
    update(dt, t) {
      dt = Math.min(dt, 0.1); const k = 1 - Math.exp(-dt * 16), lt = t + who * 0.61; for (let i = 0; i < cur.length; i++) cur[i] += (want[i] - cur[i]) * (first ? 1 : k);
      // the whole body: see monkey-puppet.js. Moods have a say in ears, tail and fists
      const [up, low, tilt, by0, br0, asym, pu] = cur; FEEL.ear = cur[7]; FEEL.fwd = cur[8]; FEEL.tip = cur[9]; FEEL.lift = cur[18]; FEEL.wag = cur[19]; FEEL.fist = mood === 'angry'; FEEL.mood = mood; pup.step(dt, FEEL, api.ground, api.hush); const by = Math.min(by0 + pup.brow * 0.032, Math.max(by0, 0.043)), /* higher than that they leave the head */ br = br0 + pup.slant * 0.5, shut = clamp01(pup.lid), wide = Math.max(0, -pup.lid); const joy = (glee += (pup.joy - glee) * k); first = false;
      // eyes
      blink -= dt; if (blink < -0.16) blink = 1.6 + rnd() * 3.2; const bk = blink < 0 ? Math.sin(Math.min(1, -blink / 0.16) * Math.PI) : 0;
      nextGaze -= dt; if (nextGaze < 0) { nextGaze = 0.7 + rnd() * 2; gaze = rnd() < 0.45 ? [0, 0] : [(rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.35]; }
      const g = mood === 'think' ? THINK : mood === 'sad' ? DOWN : mood === 'smug' ? SMUG : mood === 'shock' || mood === 'angry' ? AHEAD : gaze; DOWN[0] = gaze[0] * 0.4; DOWN[1] = -0.16; for (let i = 0; i < 2; i++) look2[i] += (g[i] - look2[i]) * (1 - Math.exp(-dt * 22));
      for (const s of SIDES) {
        const d = s === 'L' ? 1 : -1, bl = Math.max(bk, shut * 0.96, clamp01(pup.wink * d)), U = up - 0.22 - 0.3 * wide + (0.68 - up + 0.3 * wide) * bl, W = low + (0.46 - low) * bl, z = mood === 'dizzy', ad = asym * d * 0.8; J['ball' + s].rotation.set(z ? Math.sin(t * 9 * d) * 0.34 : look2[1] + pup.eyeY, z ? Math.cos(t * 9) * 0.34 : look2[0] + pup.eyeX - 0.085 * d, 0);
        const U2 = U - (1 - bl) * (ad + by * 1.2), tl = tilt * (1 - bl); J['up' + s].rotation.set(U2, 0, -tl * d); J['low' + s].rotation.set(W + 0.2 * (1 - bl) + (1 - bl) * ad * 0.25, 0, -d * 0.22 * Math.max(0, Math.min(1, 0.5 - U2))); /* its outer end tucked in, or only a corner of it would show */
const h = by + asym * d * 0.16 - bl * 0.012; J['br' + s].position.set(0.09 * d, 0.4 + h * 0.55, 0.155 - Math.max(0, h) * 0.12); J['br' + s].rotation.set(0, 0, d * (-br * 0.42 + 0.06)); F.uBrow.value[d > 0 ? 'x' : 'y'] = h * 0.5; F.uCheek.value[d > 0 ? 'x' : 'y'] = cur[20] * (1 + Math.max(-0.6, Math.min(0.6, cur[17] * d * 14)));
      }
      F.uBrow.value.z = -0.05 * br; F.uBrow.value.w = Math.max(0, -br) * 0.014; F.uPupil.value = pu * (1 + 0.025 * Math.sin(lt * 5));
      // mouth: the jaw hinges, the corners rise and fall, the lips draw together. Chatter while happy, slow breath while asleep
      let open = cur[11] / 0.13, cor = Math.min(1, Math.min(0.8, (cur[12] - 0.034) / 0.034) + pup.smile * 0.35), nar = Math.max(0, (0.1 - cur[10]) / 0.1); if (mood === 'happy') open *= (0.9 + 0.12 * Math.sin(lt * 11)) * (1 + 0.75 * joy); /* the huge grin belongs to the cheer */ open = Math.max(0, open + pup.jaw * 0.45); if (mood === 'sleep') open *= 0.7 + 0.5 * Math.sin(t * 1.5); if (mood === 'angry') open *= 1 + 0.1 * Math.sin(t * 23);
      if (talk) open = 0.25 + 0.55 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + who)); open = Math.max(0, Math.min(1.15, open)); J.jaw.rotation.set(-bd.shut * (1 - open) * 1.02, 0, mood === 'dizzy' ? 0.06 * Math.sin(t * 5) : 0); F.uMouth.value.set(cor * 0.6, nar * 0.55, cur[17] * 1.6 + (mood === 'sad' ? 0.02 * Math.sin(t * 14) : 0), 0);
      if (hang) hang(dt); // a plait comes last: it follows the head
    },
    dispose() { pup.off(); sk.dispose(); mat.dispose(); } };
  void player; return api;
}
