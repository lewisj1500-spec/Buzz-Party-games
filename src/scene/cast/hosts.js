// The one who runs the show. gloria(): Vic Fanfare, the presenter (the function keeps the name of the first one): in his fifties, twice divorced, chat show cancelled, the good suit, a salesman's grin that drops without warning.
// A body for Actor with talk(on) for speech. How it is made and moved: people.js. The film rig it was made on needs a credit: see CREDITS.md.
import { person, fetchPerson } from './people.js';

const s = Math.sin, clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => { const k = clamp(x), q = Math.pow(k, 1.5); return k >= 1 ? 1 : 1 - Math.pow(1 - q, 2.6) + 0.35 * q * q * (1 - q); }; // sets off gently, arrives a little too far and comes back

// What a presenter does with a sentence. L, R: where the wrists go, measured from the middle of the chest (x out to that side, y up, z towards the audience); hand: turn of the wrist; curl: fist 1, open 0; body: [hips, spine, chest, head pitch, head roll, sideways]; face: how it looks when nobody ordered a mood
const TURNS = {
  open: { L: [0.36, -0.06, 0.34], R: [0.36, -0.06, 0.34], hand: [0.3, 0.9, 0.3], curl: 0.08, body: [0, -0.04, -0.06, -0.04, 0.04, 0], face: { smile: 0.9, shock: 0.12 } },
  you: { L: [0.30, -0.36, 0.05], R: [0.06, 0.06, 0.54], hand: [0, 0, 0], curl: 0.8, point: [0, 1], body: [0.03, 0.10, 0.10, -0.16, -0.08, 0.02], face: { smug: 0.8, smile: 0.4 } },
  shrug: { L: [0.46, 0.05, 0.20], R: [0.46, 0.05, 0.20], hand: [0.2, 1.3, 0.5], curl: 0.05, body: [0, -0.06, -0.08, 0.05, 0.22, 0], face: { sad: 0.35, smug: 0.5 } },
  outrage: { L: [0.52, 0.18, 0.16], R: [-0.03, 0.0, 0.20], hand: [0, 0.3, 0.2], curl: 0.1, body: [-0.04, -0.14, -0.16, -0.10, -0.12, -0.03], face: { shock: 0.85 } },
  secret: { L: [0.30, -0.36, 0.05], R: [0.10, 0.19, 0.27], hand: [-0.3, 0.6, 0], curl: 0.12, body: [0.10, 0.16, 0.16, -0.24, 0.14, 0.05], face: { think: 0.55, smile: 0.5 } },
  huge: { L: [0.52, 0.34, 0.16], R: [0.52, 0.34, 0.16], hand: [-0.2, 0.3, 0.1], curl: 0.02, body: [0, -0.08, -0.12, -0.12, 0, 0], face: { laugh: 0.75 } },
};
const ORDER = ['open', 'you', 'huge', 'shrug', 'open', 'secret', 'outrage', 'you', 'shrug', 'huge', 'secret', 'open', 'outrage'], BEAT = 2.3;
/** the turn of this moment, the one before, and how far from one to the other */
function moment(t) { const n = Math.floor(t / BEAT), u = t / BEAT - n; return [TURNS[ORDER[(n + 12) % 13]], TURNS[ORDER[n % 13]], ease(u * BEAT / 0.6)]; }
const mix = (a, b, k) => a + (b - a) * k;
function present(t, P, talking) {
  const w = s(t * 0.9), b = s(t * 7.4) * 0.5 + s(t * 4.1) * 0.5;
  if (!talking) { // all the weight on one leg, chest out, chin up, one hand in the pocket, the other on the lapel
    P.move('hips', 0.062 + 0.006 * w); P('hips', 0.02, 0.12, -0.10); P('spine', -0.05, 0, 0.07); P('chest', -0.09 + 0.012 * s(t * 1.5), -0.16, 0.05); P('head', 0.0, 0.10 + 0.12 * s(t * 0.5), -0.07 + 0.03 * w); P('legR', -0.26, -0.30, -0.09); P('shinR', 0.34 + 0.05 * Math.max(0, s(t * 3.1)) * (s(t * 0.4) > 0.3 ? 1 : 0)); P('footR', -0.06, -0.25); P('legL', 0, 0.08, 0.16); return;
  }
  P.move('hips', -0.05); P('hips', 0, 0.08, 0.09); P('spine', -0.03, 0, -0.05); P('legL', -0.22, 0.16, 0.10); P('shinL', 0.24); P('footL', -0.02, 0.3); P('legR', 0, -0.08, -0.15); P('armR', 0.04, 0, -0.12); P('foreR', -0.35); P('armL', 0.04, 0, 0.1); P('foreL', -0.3);
  const [x, y, k] = moment(t), g = (i) => mix(x.body[i], y.body[i], k); P('hips', g(0)); P('spine', g(1)); P('chest', g(2) + 0.02 * b, 0.10 * w); P('head', g(3) + 0.05 * b, 0.10 * w, g(4)); P.move('hips', g(5));
}
const wrist = (d, x, y, k, b) => { const A = d > 0 ? x.L : x.R, B = d > 0 ? y.L : y.R; return { on: 'chest', at: [d * mix(A[0], B[0], k), mix(A[1], B[1], k) + 0.022 * b, mix(A[2], B[2], k)], hand: [mix(x.hand[0], y.hand[0], k), -d * mix(x.hand[1], y.hand[1], k), d * mix(x.hand[2], y.hand[2], k)], curl: mix(x.curl, y.curl, clamp(k)), point: y.point ? y.point[d > 0 ? 0 : 1] : 0 }; };
const hands = (t, J, talking) => { if (!talking) return { L: { on: 'chest', at: [0.185, 0.0, 0.155], hand: [0, 0, -0.35], curl: 0.85 }, R: { at: [-0.122, 0.055, 0.055], hand: [0, 0, 0.3], curl: 0.6, pocket: true } }; const [x, y, k] = moment(t), b = s(t * 7.4); return { L: wrist(1, x, y, k, b), R: wrist(-1, x, y, k, s(t * 6.6 + 1)) }; };
// between sentences: the grin for the cameras, and what is left of it when he thinks nobody looks. One eyebrow lives its own life
const GRIN = { smile: 1, laugh: 0.3 }, DEAD = { smug: 0.7, smile: 0.12 }, brow = (t) => 0.5 * Math.max(0, s(t * 1.3)) * Math.max(0, s(t * 0.37 + 1));
const act = (t, talking) => { const f = talking ? moment(t)[1].face : t % 7.4 < 4.6 ? GRIN : DEAD, o = Object.assign({}, f); o.think = (o.think || 0) + brow(t); return o; };
/** fetch the file before the lights go up */
export async function prepare() { await fetchPerson('host'); }
export function gloria() { return person('host', { kind: 5, roams: true, idle: present, hands, act, mood: { smile: 0.75, smug: 0.35 }, tone: { spine: 1, chest: 1, head: 0.9 } }); }
