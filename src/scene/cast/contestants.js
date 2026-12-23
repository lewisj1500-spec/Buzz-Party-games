// The five contestants, one for each place in PLAYER_LOOKS. Everyone wears one garment in the player's colour and quiet things otherwise.
// Which of the five someone is (player.who) is theirs to choose, and so is the colour of that garment (look). Who has not chosen is the one born with the colour.
// body(look, player) → {root, joints, rest, face(mood), talk(on), update, dispose}. How they are made and moved: people.js.
import { person, fetchPerson } from './people.js';
import { whoOf } from '../../shared/brand.js';

const s = Math.sin, NAMES = ['red', 'blue', 'yellow', 'green', 'white'];
// Everyone waits in their own way: P(joint, x, y, z) turns, P.move('hips', x) shifts the weight. Left arm: z > 0 lifts it outwards, elbow (fore) x < 0 bends it forwards; mirrored on the right.
/** weight on one leg: k = 1 left, -1 right. The other knee gives a little */
const lean = (P, k, a = 1) => { P.move('hips', 0.035 * k * a); P('hips', 0, 0.05 * k, -0.045 * k * a); P('spine', 0, 0, 0.03 * k * a); P('chest', 0, -0.05 * k, 0.03 * k * a); P(k > 0 ? 'legR' : 'legL', -0.16 * a, k * -0.12, 0.05 * -k); P(k > 0 ? 'shinR' : 'shinL', 0.2 * a); P(k > 0 ? 'footR' : 'footL', -0.04 * a, -0.25 * k); P(k > 0 ? 'legL' : 'legR', 0, 0.1 * k, (0.045 + 0.05 * a) * k); };
const breathe = (t, P, r = 1.5) => { const b = s(t * r); P('chest', 0.012 * b); P('armL', 0, 0, 0.012 * b); P('armR', 0, 0, -0.012 * b); P('head', -0.01 * b + 0.02 * s(t * 0.43), 0.07 * s(t * 0.31) + 0.05 * s(t * 0.83 + 1), 0.02 * s(t * 0.37 + 2)); };
/** changes from -1 to 1 now and then, slowly */
const shift = (t, r) => Math.tanh(s(t * r) * 4);
const onHip = (d, x = 0.2) => ({ at: [d * x, 0.12, 0.02], hand: [0.5, 0, d * 0.55], curl: 0.35 });
const TYPES = [
  // red, the show-off: hip out, hand on it, the other arm swinging loose, chin up
  { mood: { smug: 0.25 }, gesture: { L: true, R: true }, hands: () => ({ L: onHip(1) }), idle: (t, P) => { breathe(t, P); lean(P, 1, 1.9); P('chest', -0.10, 0.12, 0.02); P('head', -0.05, -0.12, -0.08); P('armR', 0.05, 0, -0.10); P('foreR', -0.3 - 0.06 * s(t * 1.1)); } },
  // blue, the jolly bluffer: both fists on the hips, belly first, rocking on his heels
  { mood: { smile: 0.12 }, gesture: { L: true, R: true }, hands: () => ({ L: onHip(1, 0.27), R: onHip(-1, 0.27) }), idle: (t, P) => { const r = s(t * 1.15); breathe(t, P, 1.3); P('hips', -0.05 + 0.02 * r); P('spine', -0.09); P('chest', -0.05); P('head', 0.05 + 0.02 * r, 0.1 * s(t * 0.5)); P('legL', 0.05, 0.25, 0.14); P('legR', 0.05, -0.25, -0.14); P('footL', 0, 0, -0.12); P('footR', 0, 0, 0.12); } },
  // yellow, the nervous one: hands wrung in front of the chest, shoulders up, bouncing on her toes
  { mood: { smug: 0.15 }, gesture: { L: true, R: true }, hands: (t) => { const w = 0.012 * s(t * 5); return { L: { on: 'chest', at: [0.035 + w, -0.03, 0.21], curl: 0.75 }, R: { on: 'chest', at: [-0.035 + w, -0.045, 0.24], curl: 0.75 } }; }, idle: (t, P) => { const b = Math.max(0, s(t * 6.5)) * (s(t * 0.8) > 0 ? 1 : 0.25), k = shift(t, 0.45); P('legL', -0.04 - 0.16 * b, -0.16, 0.03); P('legR', -0.04 - 0.16 * b, 0.16, -0.03); P('shinL', 0.08 + 0.32 * b); P('shinR', 0.08 + 0.32 * b); P('footL', -0.04 - 0.02 * b); P('footR', -0.04 - 0.02 * b); P('chest', 0.10, 0.05 * k); P('head', 0.02, 0.3 * k, 0.05 * k); } },
  // green, the smoothie: all the weight on one leg, a hand on the hip behind, head on one side
  { mood: { smug: 0.2 }, gesture: { L: true, R: true }, hands: () => ({ R: onHip(-1, 0.17), L: { at: [0.19, -0.05, 0.07], hand: [0.1, 0, -0.15], curl: 0.7 } }), idle: (t, P) => { breathe(t, P, 1.1); lean(P, -1, 2.3); P('spine', -0.04, 0, 0.03); P('chest', 0.05, 0.1, 0.05); P('head', -0.08, 0.1 + 0.05 * s(t * 0.4), 0.13); P('armL', 0.03, 0, 0.05); P('foreL', -0.25 - 0.05 * s(t * 0.9)); } },
  // white, the know-all: hands folded in front, chin up, one foot tapping now and then
  { mood: { smug: 0.15 }, gesture: { L: true, R: true }, hands: () => ({ L: { on: 'chest', at: [0.055, -0.22, 0.20], curl: 0.7 }, R: { on: 'chest', at: [-0.055, -0.235, 0.225], curl: 0.7 } }), idle: (t, P) => { const tap = s(t * 0.6) > 0.2 ? Math.max(0, s(t * 7)) : 0; breathe(t, P, 1.4); lean(P, -1, 0.9); P('chest', -0.06); P('head', -0.10, 0.14 * s(t * 0.4), 0.03); P('footL', -0.22 * tap); } },
];
/** fetch a contestant's file before anybody needs it */
export async function prepare(who) { await fetchPerson(NAMES[who % NAMES.length]); }
export function body(look, player) { look %= 5; const who = whoOf(player, look); return person(NAMES[who], Object.assign({ kind: who, dye: who === look ? null : [who, look] }, TYPES[who])); }
