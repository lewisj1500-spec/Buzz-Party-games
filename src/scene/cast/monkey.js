// The monkeys of the jungle games: twelve characters on joints of the same names (assets/models/monkey-0…11.bin, made by tools/blender/monkey2_make.py). Whose monkey is whose: CAST in brand.js; coat and skin go by the player's colour (look).
// Who somebody is only shows: reach, speed and room are the rules' business and the same for all, so nobody has a better or worse one.
// Every table here has one entry per monkey, in the order of the files. The file says how far the jaw shuts, how far hands keep from tummy and hair and how much higher than usual the hair stands (shut, belly, skull, tall), its face at rest and the tones of its skin (rest, tone). body(look, player) → a body for Actor. How it moves: monkey-moves.js (poses) and monkey-puppet.js (joints); the face happens here, in update().
import * as T from '../vendor/three.js';
import { makeRig } from '../rig.js';
import { OFFER, PLAYER_LOOKS, monkeyOf, whoOf } from '../../shared/brand.js';
import { fetchMonkey, forgetMonkey, monkeyData, LOW } from './monkey-skin.js';
import { furMat, furTones } from './monkey-fur.js';
import { FURRY, REST, furryNums } from './monkey-moods.js';
import { puppet } from './monkey-puppet.js';
import { LIKE } from './monkey-tricks.js';

// standing about: hips forward and sideways, chest, -, -, -, tempo. Arms, left then right: forward (-), out, bend of the elbow (-)
const HABIT = [[0.02, 0.09, -0.02, 0, 0, 0, 1.7], [-0.04, 0, -0.16, 0, 0, 0, 1.2], [0.04, 0, 0.05, 0, 0, 0, 5.2], [-0.16, 0.03, 0.02, 0, 0, 0, 1.4], [0.1, -0.03, 0.12, 0, 0, 0, 0.9],
  [-0.1, 0.02, -0.16, 0, 0, 0, 1.3], [0.03, 0, 0.05, 0, 0, 0, 1.1], [0, 0.09, -0.05, 0, 0, 0, 2.1],
  [0.05, 0.05, 0.1, 0, 0, 0, 0.8], [-0.03, 0.08, -0.08, 0, 0, 0, 1.2], [-0.14, 0, -0.2, 0, 0, 0, 1.5], [0.02, 0.05, -0.02, 0, 0, 0, 1.0]], ARMS = [[0.1, 0.18, -0.1, 0.35, 0.62, -0.95], [0.1, 0.5, -0.35, 0.1, 0.5, -0.35], [-0.35, 0.12, -1.3, -0.35, 0.12, -1.3], [-0.1, 0.42, -0.5, -0.1, 0.42, -0.5], [0.5, 0.05, -0.2, -0.45, 0.1, -0.9],
  [0.12, 0.42, -0.6, 0.12, 0.42, -0.6], [-0.3, 0.04, -1.15, 0.12, 0.1, -0.3], [0.2, 0.5, -1.0, -0.1, 0.3, -0.5],
  [-0.12, 0.34, -0.25, -0.05, 0.3, -0.2], [0.18, 0.46, -1.05, 0.05, 0.14, -0.35], [0.22, 0.55, -0.55, 0.22, 0.55, -0.55], [-0.15, 0.2, -0.6, 0.05, 0.24, -0.35]];
const IRIS = '#7a3f17', QA = new T.Quaternion(), SIDES = ['L', 'R'], THINK = [0.38, -0.36], SMUG = [0.36, 0.02], AHEAD = [0, 0], DOWN = [0, 0];
const AS = { 8: 10, 10: 8 }; // the show-off stands with its chest out, the sleepyhead yawns: they move like the ones of the other number
const INV = {}, FURS = [['#5c0a14', '#f2573a'], ['#0b1b66', '#4f92ff'], ['#a65206', '#ffdf6a'], ['#06504c', '#66e0b0'], ['#8d8a94', '#ffffff']]; // deep and bright tone of the coat: never just darker, always another hue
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
/** fetch the monkey of character `who`, or everybody's */
/** every monkey that belongs to none of these characters leaves the memory */
export function spare(whos, each) { const used = whos.map(monkeyOf); for (const k of new Set(OFFER.map(monkeyOf))) if (!used.includes(k)) forgetMonkey(k, each); }
export async function prepare(who) { await Promise.all((who === undefined ? OFFER : [who]).map((k) => fetchMonkey(monkeyOf(k)))); }

export function body(look, player) {
  look = ((look % 5) + 5) % 5; const who = monkeyOf(whoOf(player, look)) /* from here on: which monkey */, D = monkeyData(who); if (!D) throw new Error('monkey not loaded yet'); const { rig, J, names } = skeleton(D.h), sk = new T.Skeleton(names.map((n) => J[n]), inverses(D.h, who).map((m) => m.clone())), bd = { shut: D.h.shut, belly: D.h.belly || 1, skull: D.h.skull || 1 };
  const as = AS[who] !== undefined ? AS[who] : who, roll = 0.6 /* large eyes turn less */, brow = D.h.joints.find((x) => x[0] === 'brL')[2], own = { ...FURRY.idle, ...REST, ...D.h.rest };
  const F = { uPupil: { value: 1 }, uLift: { value: 0.42 }, uMouth: { value: new T.Vector4(0, 0, 0, 0) }, uCheek: { value: new T.Vector2() }, uBrow: { value: new T.Vector4(0, 0, 0, 0) }, uEyeC: { value: new T.Vector3(...D.h.eye.L[0]).divideScalar(D.h.size || 1) }, uEyeR: { value: new T.Vector3(...D.h.eye.L[1]).divideScalar(D.h.size || 1) }, uTilt: { value: D.h.eye.L[2] }, uHead: { value: new T.Vector3(...D.h.head) }, uLip: { value: D.h.mouth ? D.h.mouth[0] : 0.1 }, uPuff: { value: 0 }, uTongue: { value: 0 }, uSize: { value: 1 / (D.h.size || 1) }, ...D.pic }, tones = furTones(PLAYER_LOOKS[look].color, FURS[look][0], FURS[look][1], IRIS, look === 4, D.h.tone); for (const n in tones) F[n] = { value: tones[n] }; const mat = furMat(F, LOW);
  for (const n of ['stance', 'slam', 'gait', 'beat']) { J[n] = rig.joints[n] = new T.Group(); rig.rest[n] = new T.Vector3(); }
  const mesh = new T.SkinnedMesh(D.g, mat); mesh.frustumCulled = false; mesh.customDepthMaterial = mat.userData.depth; mesh.castShadow = mesh.receiveShadow = true; rig.root.add(mesh); mesh.bind(sk, new T.Matrix4());
  for (const k of ['L', 'R']) { J['hand' + k].scale.setScalar(D.h.hand || 1.16); J['foot' + k].scale.setScalar(D.h.foot || 1.12); }
  /** a longer arm. Only the skin grows, each bone along itself, and the next joint moves out by as much: elbow and wrist stay whole whatever way they bend */
  const base = inverses(D.h, who), long = { L: 1, R: 1 }, S = new T.Matrix4(), stretch = (s, k) => { if (long[s] === k) return; long[s] = k; S.makeScale(1, k, 1); for (const n of ['arm', 'fore', 'roll', 'turn']) { const i = names.indexOf(n + s); sk.boneInverses[i].multiplyMatrices(S, base[i]); } for (const [n, , p] of D.h.joints) if (n === 'roll' + s || n === 'turn' + s) J[n].position.y = p[1] * k; };
  let seed = who * 1.7 + 0.3, want = furryNums(own), mood = 'idle', talk = false, blink = 1 + seed % 3, gaze = [0, 0], look2 = [0, 0], nextGaze = 1, glee = 0, first = true; let feel = own; const rnd = () => { seed = (seed * 16.807 + 0.137) % 1; return seed; };
  const cur = want.slice(), FEEL = { ear: 0, fwd: 0, tip: 0, lift: 1, wag: 0.5, fist: false };
  const pup = puppet({ J, rest: rig.rest, root: rig.root, belly: bd.belly, skull: bd.skull, who: as, habit: HABIT[as], arms: ARMS[as], stretch: (s, k) => stretch(s, k) });
  const api = { palm: [0, 0, 1], /** a game that lays the arm out itself (vines.js) takes the length and the twist away, as far as k (0-1) */ plain(s, k) { stretch(s, 1 + (long[s] - 1) * (1 - k)); for (const n of ['roll', 'turn']) J[n + s].quaternion.slerp(QA.identity(), k); }, root: rig.root, joints: rig.joints, rest: rig.rest, moves: pup.moves, joiner: pup.joiner, marks: pup.marks, pup, /** metres a second at which the ground runs away to the left under somebody who runs on the spot (Run For It); 0 = none */ ground: 0, /** a game in which nobody may move: true = like a statue */ hush: false, tris: { all: D.h.t }, tall: D.h.tall || 0, /** a tired device: fewer of the small tufts that stand on the fur (they lie at the end of the list, well mixed) */ thin(k) { if (D.h.tufts && k > 1) D.g.setDrawRange(0, D.h.solid + Math.floor((D.h.t - D.h.solid / 3) * (k > 2 ? 0.35 : 0.65)) * 3); }, /** height of the top of the hair above the head joint, in body units (times root.scale = metres): for name tags. On all fours it goes down with the head */ crown: crownOf(D), talk(on) { talk = !!on; }, /** no blink for the next s seconds (portraits) */ awake(s) { blink = s; },
    face(m) { mood = FURRY[m] ? m : FURRY[LIKE[m]] ? LIKE[m] : 'idle'; feel = mood === 'idle' ? own : FURRY[mood]; want = furryNums(feel); },
    update(dt, t) {
      dt = Math.min(dt, 0.1); const k = 1 - Math.exp(-dt * 16), lt = t + who * 0.61; for (let i = 0; i < cur.length; i++) cur[i] += (want[i] - cur[i]) * (first ? 1 : k);
      // the whole body: see monkey-puppet.js. Moods have a say in ears, tail and fists
      const [up, low, tilt, by0, br0, asym, pu] = cur; FEEL.ear = cur[7]; FEEL.fwd = cur[8]; FEEL.tip = cur[9]; FEEL.lift = cur[18]; FEEL.wag = cur[19]; FEEL.fist = mood === 'angry' || mood === 'cross'; FEEL.mood = mood; pup.step(dt, FEEL, api.ground, api.hush); const by = Math.min(by0 + pup.brow * 0.032, Math.max(by0, 0.043)), /* higher than that they leave the head */ br = br0 + pup.slant * 0.5, shut = clamp01(pup.lid), wide = Math.max(0, -pup.lid); const joy = (glee += (pup.joy - glee) * k); first = false;
      // eyes
      blink -= dt; if (blink < -0.16) blink = 1.6 + rnd() * 3.2; const bk = blink < 0 ? Math.sin(Math.min(1, -blink / 0.16) * Math.PI) : 0;
      nextGaze -= dt; if (nextGaze < 0) { nextGaze = 0.7 + rnd() * 2; gaze = rnd() < 0.45 ? [0, 0] : [(rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.35]; if (mood === 'idle' && rnd() < 0.3) { gaze = [rnd() < 0.5 ? 0.62 : -0.62, -0.03]; nextGaze = 0.5 + rnd() * 0.7; } /* out of the corner of the eye */ }
      const g = feel.eye ? feel.eye : mood === 'think' ? THINK : mood === 'sad' ? DOWN : mood === 'smug' ? SMUG : mood === 'shock' || mood === 'angry' ? AHEAD : gaze; DOWN[0] = gaze[0] * 0.4; DOWN[1] = -0.16; for (let i = 0; i < 2; i++) look2[i] += (g[i] - look2[i]) * (1 - Math.exp(-dt * 22));
      for (const s of SIDES) {
        const d = s === 'L' ? 1 : -1, merry = !!feel.merry, bl = Math.max(bk, merry ? clamp01(shut * 2.4 - 0.6) : shut * 0.96, clamp01(pup.wink * d)), meet = merry ? -0.16 : 0.46, /* laughing eyes close in a bow */ U = up - 0.22 - 0.3 * wide + (meet + 0.22 - up + 0.3 * wide) * bl, W = low + (meet - low) * bl, z = mood === 'dizzy', ad = asym * d * 0.8; J['ball' + s].rotation.set(z ? Math.sin(t * 9 * d) * 0.34 : (look2[1] + pup.eyeY) * roll, z ? Math.cos(t * 9) * 0.34 : (look2[0] + pup.eyeX) * roll - 0.085 * d, 0);
        const U2 = U - (1 - bl) * (ad + by * 1.2), tl = tilt * (1 - bl); J['up' + s].rotation.set(U2, 0, -tl * d); J['low' + s].rotation.set(W + 0.2 * (1 - bl) + (1 - bl) * ad * 0.25, 0, -d * 0.22 * Math.max(0, Math.min(1, 0.5 - U2))); /* its outer end tucked in, or only a corner of it would show */
const h = by + asym * d * 0.16 - bl * 0.012; J['br' + s].position.set(brow[0] * d, brow[1] + h * 0.5, brow[2] - Math.max(0, h) * 0.12); J['br' + s].rotation.set(0, 0, -d * br * 0.42); F.uBrow.value[d > 0 ? 'x' : 'y'] = h * 0.5; F.uCheek.value[d > 0 ? 'x' : 'y'] = cur[20] * (1 + Math.max(-0.6, Math.min(0.6, cur[17] * d * 14)));
      }
      F.uBrow.value.z = -0.05 * br; F.uBrow.value.w = Math.max(0, -br) * 0.014; F.uPupil.value = pu * (1 + 0.025 * Math.sin(lt * 5));
      // mouth: the jaw hinges, the corners rise and fall, the lips draw together. Chatter while happy, slow breath while asleep
      let open = cur[11] / 0.13, cor = Math.min(1, Math.min(0.8, (cur[12] - 0.034) / 0.034) + pup.smile * 0.35), nar = Math.max(0, (0.1 - cur[10]) / 0.1); if (mood === 'happy' || mood === 'laugh') open *= (0.9 + 0.12 * Math.sin(lt * 11)) * (1 + 0.75 * joy); /* the huge grin belongs to the cheer */ open = Math.max(0, open + pup.jaw * 0.45); if (mood === 'sleep') open *= 0.7 + 0.5 * Math.sin(t * 1.5); if (mood === 'angry') open *= 1 + 0.1 * Math.sin(t * 23);
      if (talk) open = 0.25 + 0.55 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + who)); open = Math.max(0, Math.min(1.15, open)); J.jaw.rotation.set(-bd.shut * (1 - open), 0, mood === 'dizzy' ? 0.06 * Math.sin(t * 5) : 0); F.uPuff.value = cur[22] * (1 + 0.04 * Math.sin(t * 7)); F.uTongue.value = cur[21]; F.uMouth.value.set(cor > 0 ? cor * 0.03 : Math.max(-1.7, cor) * 0.034, nar, cur[17] * 0.4 + (mood === 'sad' ? 0.003 * Math.sin(t * 14) : 0), clamp01((cur[10] - 0.1) * 30));
    },
    dispose() { pup.off(); sk.dispose(); mat.dispose(); mat.userData.depth.dispose(); } };
  void player; return api;
}
