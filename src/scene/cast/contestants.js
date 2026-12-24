// The contestants, one for each character (CAST in brand.js), from assets/models/people-<name>.glb. Everyone wears one garment in the player's colour and quiet things otherwise.
// Which of them someone is (player.who) is theirs to choose, and so is the colour of that garment (look). Who has not chosen is the one born with the colour.
// body(look, player) → {root, joints, rest, face(mood), talk(on), update, dispose}. How they are made and moved: people.js.
import { person, fetchPerson, forgetPerson } from './people.js';
import { whoOf } from '../../shared/brand.js';

const s = Math.sin, NAMES = ['red', 'blue', 'yellow', 'green', 'white', 'silver', 'tall', 'plait', 'big', 'bob', 'velvet', 'waves'];
// Everyone waits in their own way: P(joint, x, y, z) turns, P.move('hips', x) shifts the weight. Left arm: z > 0 lifts it outwards, elbow (fore) x < 0 bends it forwards; mirrored on the right.
/** weight on one leg: k = 1 left, -1 right. The other knee gives a little */
const lean = (P, k, a = 1) => { P.move('hips', 0.035 * k * a); P('hips', 0, 0.05 * k, -0.045 * k * a); P('spine', 0, 0, 0.03 * k * a); P('chest', 0, -0.05 * k, 0.03 * k * a); P(k > 0 ? 'legR' : 'legL', -0.16 * a, k * -0.12, 0.05 * -k); P(k > 0 ? 'shinR' : 'shinL', 0.2 * a); P(k > 0 ? 'footR' : 'footL', -0.04 * a, -0.25 * k); P(k > 0 ? 'legL' : 'legR', 0, 0.1 * k, (0.045 + 0.05 * a) * k); };
const breathe = (t, P, r = 1.5) => { const b = s(t * r); P('chest', 0.012 * b); P('armL', 0, 0, 0.012 * b); P('armR', 0, 0, -0.012 * b); P('head', -0.01 * b + 0.02 * s(t * 0.43), 0.07 * s(t * 0.31) + 0.05 * s(t * 0.83 + 1), 0.02 * s(t * 0.37 + 2)); };
/** changes from -1 to 1 now and then, slowly */
const shift = (t, r) => Math.tanh(s(t * r) * 4);
const onHip = (d, x = 0.2) => ({ at: [d * x, 0.12, 0.02], hand: [0.5, 0, d * 0.55], curl: 0.35 });
const TYPES = [
  // red, the show-off: hip out, hand on it, the other arm swinging loose, chin up
  { gesture: { L: true, R: true }, hands: () => ({ L: onHip(1) }), idle: (t, P) => { breathe(t, P); lean(P, 1, 1.9); P('chest', -0.10, 0.12, 0.02); P('head', -0.05, -0.12, -0.08); P('armR', 0.05, 0, -0.10); P('foreR', -0.3 - 0.06 * s(t * 1.1)); } },
  // blue, the jolly bluffer: both fists on the hips, belly first, rocking on his heels
  { gesture: { L: true, R: true }, hands: () => ({ L: onHip(1, 0.27), R: onHip(-1, 0.27) }), idle: (t, P) => { const r = s(t * 1.15); breathe(t, P, 1.3); P('hips', -0.05 + 0.02 * r); P('spine', -0.09); P('chest', -0.05); P('head', 0.05 + 0.02 * r, 0.1 * s(t * 0.5)); P('legL', 0.05, 0.25, 0.14); P('legR', 0.05, -0.25, -0.14); P('footL', 0, 0, -0.12); P('footR', 0, 0, 0.12); } },
  // yellow, the nervous one: hands wrung in front of the chest, shoulders up, bouncing on her toes
  { gesture: { L: true, R: true }, hands: (t) => { const w = 0.012 * s(t * 5); return { L: { on: 'chest', at: [0.035 + w, -0.03, 0.21], curl: 0.75 }, R: { on: 'chest', at: [-0.035 + w, -0.045, 0.24], curl: 0.75 } }; }, idle: (t, P) => { const b = Math.max(0, s(t * 6.5)) * (s(t * 0.8) > 0 ? 1 : 0.25), k = shift(t, 0.45); P('legL', -0.04 - 0.16 * b, -0.16, 0.03); P('legR', -0.04 - 0.16 * b, 0.16, -0.03); P('shinL', 0.08 + 0.32 * b); P('shinR', 0.08 + 0.32 * b); P('footL', -0.04 - 0.02 * b); P('footR', -0.04 - 0.02 * b); P('chest', 0.10, 0.05 * k); P('head', 0.02, 0.3 * k, 0.05 * k); } },
  // green, the smoothie: all the weight on one leg, a hand on the hip behind, head on one side
  { gesture: { L: true, R: true }, hands: () => ({ R: onHip(-1, 0.17), L: { at: [0.19, -0.05, 0.07], hand: [0.1, 0, -0.15], curl: 0.7 } }), idle: (t, P) => { breathe(t, P, 1.1); lean(P, -1, 2.3); P('spine', -0.04, 0, 0.03); P('chest', 0.05, 0.1, 0.05); P('head', -0.08, 0.1 + 0.05 * s(t * 0.4), 0.13); P('armL', 0.03, 0, 0.05); P('foreL', -0.25 - 0.05 * s(t * 0.9)); } },
  // white, the know-all: hands folded in front, chin up, one foot tapping now and then
  { gesture: { L: true, R: true }, hands: () => ({ L: { on: 'chest', at: [0.055, -0.22, 0.20], curl: 0.7 }, R: { on: 'chest', at: [-0.055, -0.235, 0.225], curl: 0.7 } }), idle: (t, P) => { const tap = s(t * 0.6) > 0.2 ? Math.max(0, s(t * 7)) : 0; breathe(t, P, 1.4); lean(P, -1, 0.9); P('chest', -0.06); P('head', -0.10, 0.14 * s(t * 0.4), 0.03); P('footL', -0.22 * tap); } },
  // silver, the hearty one: hands folded over the belt, weight on one leg, head on one side as if somebody just told her something nice
  { gesture: { L: true, R: true }, hands: () => ({ L: { on: 'chest', at: [0.05, -0.17, 0.25], curl: 0.6 }, R: { on: 'chest', at: [-0.05, -0.185, 0.275], curl: 0.6 } }), idle: (t, P) => { breathe(t, P, 1.2); lean(P, 1, 1.1); P('chest', -0.04, 0.05); P('head', 0.02, 0.10 * s(t * 0.45), 0.09); } },
  // tall, the bookish one: a little stooped, one hand at the other elbow, looks things over
  { gesture: { L: true, R: true }, hands: () => ({ L: { on: 'chest', at: [-0.06, -0.10, 0.20], curl: 0.6 } }), idle: (t, P) => { breathe(t, P, 1.3); lean(P, -1, 0.8); P('spine', 0.05); P('chest', 0.10); P('neck', 0.06); P('head', -0.10, 0.16 * s(t * 0.37), -0.05); P('armR', 0.04, 0, -0.06); P('foreR', -0.22); } },
  // plait, the quick one: thumb in the pocket, the other hand on the hip, ready to go
  { gesture: { L: true, R: true }, hands: () => ({ R: onHip(-1, 0.18) }), idle: (t, P) => { breathe(t, P, 1.5); lean(P, 1, 1.5); P('chest', -0.05, -0.08); P('head', -0.03, 0.12 + 0.08 * s(t * 0.5), -0.06); P('armL', 0.04, 0, 0.08); P('foreL', -0.3 - 0.05 * s(t)); } },
  // big, the easygoing one: feet wide, hands hanging, the weight goes over slowly like a boat at its rope
  { gesture: { L: true, R: true }, hands: () => ({}), idle: (t, P) => { const r = s(t * 0.55); breathe(t, P, 1.05); P.move('hips', 0.03 * r); P('hips', 0, 0, -0.03 * r); P('spine', 0.02, 0, 0.03 * r); P('chest', 0.02, 0.04 * r); P('head', 0.04, 0.1 * s(t * 0.33), 0.04 * r); P('legL', 0, 0.22, 0.13); P('legR', 0, -0.22, -0.13); P('footL', 0, 0, -0.12); P('footR', 0, 0, 0.12); P('armL', 0.05, 0, 0.1); P('armR', 0.05, 0, -0.1); P('foreL', -0.22); P('foreR', -0.22); } },
  // bob, the cool one: straight as a candle, one hand at the other wrist, only the head moves
  { gesture: { L: true, R: true }, hands: () => ({ L: { on: 'chest', at: [0.035, -0.25, 0.19], curl: 0.6 }, R: { on: 'chest', at: [-0.045, -0.24, 0.215], curl: 0.6 } }), idle: (t, P) => { breathe(t, P, 1); lean(P, -1, 0.7); P('chest', -0.06, 0.08); P('neck', -0.03); P('head', -0.05, 0.16 * shift(t, 0.21), 0.05); } },
  // velvet, the grand one: chest out, one hand on the lapel, the other behind his back, up on his toes now and then
  { gesture: { L: true, R: true }, hands: () => ({ R: { on: 'chest', at: [-0.085, -0.03, 0.2], curl: 0.75 }, L: { at: [0.06, 0.1, -0.17], hand: [0.4, 0, -0.8], curl: 0.5 } }), idle: (t, P) => { const u = Math.max(0, s(t * 1.6)) * (s(t * 0.37) > 0.3 ? 1 : 0); breathe(t, P, 1.2); P.move('hips', 0, 0.02 * u, 0); P('hips', -0.04); P('spine', -0.07); P('chest', -0.12); P('head', -0.08, 0.18 * s(t * 0.42), 0.02); P('footL', 0.22 * u, 0.12); P('footR', 0.22 * u, -0.12); } },
  // waves, the warm one: a hand on the hip, the weight from one leg to the other as if there were music
  { gesture: { L: true, R: true }, hands: () => ({ L: onHip(1, 0.19) }), idle: (t, P) => { const k = shift(t, 0.7); breathe(t, P, 1.5); lean(P, k > 0 ? 1 : -1, 0.5 + 1.1 * Math.abs(k)); P('chest', -0.03, 0.06 * k); P('head', -0.02, 0.12 * s(t * 0.6), 0.08 * k); P('armR', 0.05, 0, -0.08); P('foreR', -0.45 - 0.1 * s(t * 1.4)); } },
];
/** fetch a contestant's file before anybody needs it */
export async function prepare(who) { await fetchPerson(NAMES[who]); }
/** everybody who is not one of these (numbers of characters) leaves the memory */
export function spare(whos, each) { NAMES.forEach((n, i) => { if (!whos.includes(i)) forgetPerson(n, each); }); }
export function body(look, player) { look %= 5; const who = whoOf(player, look); return person(NAMES[who], Object.assign({ kind: who < 5 ? who : who + 1 /* 5 is the presenter */, dye: who === look ? null : [who, look] }, TYPES[who])); }
