// How the monkeys move: poses, curves and gaits as plain numbers. monkey-puppet.js turns them into joints (legs and arms reach for their targets there, feet stay where they were put) and adds weight, lag and balance.
// A move is { feet, into, f(p, t, e) }: f fills in the pose p for moment t. feet: STAND = planted, steps by itself when it has to · FREE = where the pose says · GAIT = walk() and run() set them down.
// into: seconds the body takes to come in from whatever it was doing. e: what is going on around it (see puppet): e.v speed over the ground, e.vx e.vz, e.vy in metres of a monkey a second, e.ph phase of the step 0-1, e.D share of it a limb is down, e.carry, e.T temperament …
// Angles: arm swing < 0 forward, elbow < 0 bends, head and body pitch > 0 bow forward, foot pitch > 0 heel up. x > 0 is the monkey's left. Every joint of a pair is given as for the left one, the right one is its mirror image.
export const HX = 0, HY = 1, HZ = 2, HP = 3, HW = 4, HR = 5, SP = 6, SW = 7, SR = 8, CP = 9, CW = 10, CR = 11, KP = 12, KW = 13, KR = 14, // hips: place and turn · spine · chest · head (as seen by the world, not by the neck)
  FT = 15, FX = 0, FY = 1, FZ = 2, FP = 3, FW = 4, FK = 5, FN = 6, // foot: ankle (0 = sole on the ground), pitch, toes out, knee out
  AR = 27, AS = 0, AT = 1, AO = 2, AE = 3, AW = 4, AI = 5, AB = 6, AC = 7, AN = 8, // arm: swing, twist, out, elbow, wrist, wrist sideways, elbow sideways, fingers curled
  TL = 43, TW = 44, SQ = 45, // tail up, tail wag, stretch (+) and squash (-)
  EX = 46, EY = 47, LD = 48, WK = 49, BH = 50, BS = 51, JW = 52, SM = 53, GZ = 54, TN = 55, LC = 56, LM = 57, N = 58; // face, on top of the mood: eyes to the left, eyes up, lids shut (1) or wide (-), wink (1 left, -1 right), brows up, brows worried (+) or cross (-), jaw open, corners of the mouth up, how far to look at whoever is cheering (below 0: the other way); whole body turned round, head to the camera, head to the other one of a pair (below 0: away)
export const STAND = 1, FREE = 0, GAIT = 2, ROOT = 0, CHEST = 1, HEAD = 2, HIPS = 3;
const PI = Math.PI, TAU = PI * 2, s = Math.sin, c = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, exp = Math.exp;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), smooth = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, frac = (x) => x - Math.floor(x);
/** eased keyframes: key(t, t0, v0, t1, v1, …), up to six of them (no lists: this runs all the time) */
export function key(t, t0, v0, t1, v1, t2, v2, t3, v3, t4, v4, t5, v5) {
  if (t <= t0) return v0; if (t < t1) return v0 + (v1 - v0) * smooth((t - t0) / (t1 - t0)); if (t2 === undefined) return v1; if (t < t2) return v1 + (v2 - v1) * smooth((t - t1) / (t2 - t1)); if (t3 === undefined) return v2; if (t < t3) return v2 + (v3 - v2) * smooth((t - t2) / (t3 - t2));
  if (t4 === undefined) return v3; if (t < t4) return v3 + (v4 - v3) * smooth((t - t3) / (t4 - t3)); if (t5 === undefined) return v4; return t < t5 ? v4 + (v5 - v4) * smooth((t - t4) / (t5 - t4)) : v5;
}
/** a bell: 0 at a and b, 1 in the middle */
const bell = (t, a, b) => (t <= a || t >= b ? 0 : s((t - a) / (b - a) * PI)), wave = (t, t0, f, d) => (t < t0 ? 0 : s((t - t0) * f * TAU) * exp(-(t - t0) * d));

/** a pose: numbers in q, and for each arm (h) a place its hand goes to: [how much, in whose space, x y z, fingers x y z, palm x y z, how much of that turn, elbow x y z, how much longer the arm gets for it (1 = as it is)] */
export class Pose { constructor() { this.q = new Float32Array(N); this.h = [new Float32Array(16), new Float32Array(16)]; /** the same again on top of it: a hand that is wanted somewhere else for a while */ this.g = [new Float32Array(16), new Float32Array(16)]; this.spin = 0; this.mood = ''; this.pole = new Float32Array(6); this.poled = false; } clear() { this.q.fill(0); this.h[0].fill(0); this.h[1].fill(0); this.g[0].fill(0); this.g[1].fill(0); this.spin = 0; this.mood = ''; this.poled = false; return this; } }
const foot = (p, i, x, y, z, pitch = 0, out = 0.12, knee = 0.2) => { const q = p.q, o = FT + i * FN; q[o] = x; q[o + 1] = y; q[o + 2] = z; q[o + 3] = pitch; q[o + 4] = out; q[o + 5] = knee; };
export const feet = (p, x, z = 0, out = 0.14, knee = 0.2) => { foot(p, 0, x, 0, z, 0, out, knee); foot(p, 1, x, 0, z, 0, out, knee); };
const arm = (p, i, swing, out, elbow, twist = 0, wrist = 0, curl = 0.42) => { const q = p.q, o = AR + i * AN; q[o] = swing; q[o + 1] = twist; q[o + 2] = out; q[o + 3] = elbow; q[o + 4] = wrist; q[o + 7] = curl; };
const arms = (p, swing, out, elbow, twist, wrist, curl) => { arm(p, 0, swing, out, elbow, twist, wrist, curl); arm(p, 1, swing, out, elbow, twist, wrist, curl); };
/** an arm on its way from where it hangs to these angles: k 0-1 */
const lean = (p, i, k, swing, out, elbow, curl) => { const q = p.q, o = AR + i * AN; q[o] += (swing - q[o]) * k; q[o + 2] += (out - q[o + 2]) * k; q[o + 3] += (elbow - q[o + 3]) * k; q[o + 7] += (curl - q[o + 7]) * k; };
/** the hand goes to a place: w 0-1. Fingers point along f, the palm faces n */
export const hand = (p, i, w, space, x, y, z, fx = 0, fy = 0, fz = 0, nx = 0, ny = 0, nz = 0) => { const h = p.h[i]; h[0] = w; h[1] = space; h[2] = x; h[3] = y; h[4] = z; h[5] = fx; h[6] = fy; h[7] = fz; h[8] = nx; h[9] = ny; h[10] = nz; h[11] = fx || fy || fz ? 1 : 0; h[12] = 0.75; h[13] = -0.7; h[14] = -0.45; };
const elbow = (p, i, x, y, z) => { const h = p.h[i]; h[12] = x; h[13] = y; h[14] = z; };
const body = (p, hy, hp, sp, cp) => { const q = p.q; q[HY] = hy; q[HP] = hp; q[SP] = sp; q[CP] = cp; };

// ---- who they are. Speed, reach and size are the same for all; this only colours how they stand about, walk and celebrate.
// shift: seconds on one leg, sway: how far the weight goes over, breath: beats a second, gap: seconds between two things to do, does: what (DO here, or a trick of monkey-tricks.js), hangs: what on a liana, loads: what with a load over the head (see DO)
// walk: stoop, sway, bounce, arms: how far they swing, out: how far they hang from the body, lift: of the feet, turn: shoulders against hips, nod
export const TEMPER = [
  { shift: 3.1, sway: 0.055, breath: 0.34, gap: 4.2, does: ['scheme', 'mate', 'sly', 'scratch', 'look', 'calf'], hangs: ['kick', 'mate', 'cross', 'look'], loads: ['calf', 'mate', 'look', 'heft'], walk: { stoop: 0.2, sway: 0.05, bounce: 0.016, arms: 0.75, out: 0.3, lift: 0.07, turn: 0.32, nod: 0.05 } }, // the rascal: everything from the hips
  { shift: 5.2, sway: 0.035, breath: 0.24, gap: 4.6, does: ['sniff', 'mate', 'sly', 'look', 'knuckles', 'chin'], hangs: ['pull', 'look', 'mate', 'cross'], loads: ['heft', 'look', 'mate'], walk: { stoop: 0.06, sway: 0.035, bounce: 0.012, arms: 0.5, out: 0.48, lift: 0.055, turn: 0.2, nod: 0.02 } }, // chest out, nothing to prove
  { shift: 1.15, sway: 0.03, breath: 0.6, gap: 3.7, does: ['nyah', 'scheme', 'mate', 'head', 'calf', 'pit'], hangs: ['kick', 'pull', 'mate', 'rub'], loads: ['bounce', 'mate', 'calf', 'heft'], walk: { stoop: 0.26, sway: 0.03, bounce: 0.034, arms: 0.95, out: 0.22, lift: 0.1, turn: 0.26, nod: 0.09 } }, // cannot keep still
  { shift: 4.4, sway: 0.06, breath: 0.27, gap: 4.6, does: ['belly', 'scratch', 'mate', 'yawn', 'sniff', 'stretch'], hangs: ['cross', 'mate', 'rub', 'look'], loads: ['heft', 'mate', 'calf'], walk: { stoop: 0.02, sway: 0.075, bounce: 0.014, arms: 0.55, out: 0.42, lift: 0.055, turn: 0.18, nod: 0.03 } }, // belly first
  { shift: 6, sway: 0.03, breath: 0.22, gap: 4.6, does: ['whistle', 'chin', 'mate', 'sly', 'back', 'ear'], hangs: ['look', 'rub', 'cross', 'mate'], loads: ['look', 'heft', 'mate'], walk: { stoop: 0.42, sway: 0.03, bounce: 0.012, arms: 0.45, out: 0.16, lift: 0.045, turn: 0.14, nod: 0.06 } }, // old and wise
  { shift: 2.6, sway: 0.05, breath: 0.4, gap: 4.0, does: ['snigger', 'mate', 'scheme', 'belly', 'nyah', 'calf'], hangs: ['kick', 'mate', 'pull', 'look'], loads: ['bounce', 'heft', 'mate', 'calf'], walk: { stoop: 0.1, sway: 0.055, bounce: 0.026, arms: 0.7, out: 0.36, lift: 0.075, turn: 0.24, nod: 0.06 } }, // always near a laugh
  { shift: 5.6, sway: 0.028, breath: 0.25, gap: 4.5, does: ['scheme', 'chin', 'mate', 'sly', 'look', 'whistle'], hangs: ['cross', 'look', 'mate'], loads: ['look', 'mate', 'heft'], walk: { stoop: 0.24, sway: 0.028, bounce: 0.012, arms: 0.4, out: 0.18, lift: 0.055, turn: 0.14, nod: 0.03 } }, // one brow up over a book
  { shift: 3.9, sway: 0.055, breath: 0.26, gap: 4.6, does: ['huffhair', 'mate', 'sly', 'head', 'yawn', 'whistle'], hangs: ['cross', 'kick', 'look', 'mate'], loads: ['calf', 'heft', 'look', 'mate'], walk: { stoop: 0.1, sway: 0.05, bounce: 0.014, arms: 0.6, out: 0.34, lift: 0.055, turn: 0.28, nod: 0.05 } }, // cool under the fringe
  { shift: 6.4, sway: 0.05, breath: 0.2, gap: 4.4, does: ['yawn', 'mate', 'scratch', 'stretch', 'sly', 'chin'], hangs: ['mate', 'cross', 'rub', 'look'], loads: ['heft', 'mate', 'calf'], walk: { stoop: 0.3, sway: 0.06, bounce: 0.01, arms: 0.4, out: 0.24, lift: 0.045, turn: 0.2, nod: 0.08 } }, // half asleep and pleased with it
  { shift: 4.8, sway: 0.04, breath: 0.26, gap: 4.5, does: ['huffhair', 'mate', 'whistle', 'head', 'scheme', 'look'], hangs: ['cross', 'look', 'mate', 'kick'], loads: ['look', 'calf', 'mate'], walk: { stoop: 0.02, sway: 0.06, bounce: 0.014, arms: 0.5, out: 0.36, lift: 0.06, turn: 0.3, nod: 0.02 } }, // is the hair all right?
  { shift: 3.4, sway: 0.045, breath: 0.3, gap: 4.2, does: ['sniff', 'nyah', 'mate', 'knuckles', 'scheme', 'belly'], hangs: ['pull', 'mate', 'kick', 'look'], loads: ['heft', 'bounce', 'mate'], walk: { stoop: 0, sway: 0.06, bounce: 0.022, arms: 0.85, out: 0.46, lift: 0.075, turn: 0.3, nod: 0.03 } }, // look at me
  { shift: 3.7, sway: 0.065, breath: 0.28, gap: 4.4, does: ['look', 'whistle', 'mate', 'snigger', 'ear', 'stretch'], hangs: ['kick', 'cross', 'look', 'mate'], loads: ['mate', 'look', 'bounce'], walk: { stoop: 0.04, sway: 0.055, bounce: 0.03, arms: 0.6, out: 0.4, lift: 0.08, turn: 0.22, nod: 0.06 } }, // somewhere among the clouds
];

// ---- little things to do while nothing happens: [seconds, f(p, t, e, d, i)], d = 1 left hand, -1 right hand, i its number. k fades them in and out
const fade = (t, len, a = 0.28, b = 0.4) => smooth(t / a) * smooth((len - t) / b);
export const DO = {
  /** scratches the back of the head and tilts into it */
  head: [1.9, (p, t, e, i) => { const k = fade(t, 1.9, 0.42, 0.45), d = i ? -1 : 1, r = s(t * 26) * smooth((t - 0.3) * 6) * smooth((1.4 - t) * 6), q = p.q; hand(p, i, k, HEAD, 0.235 * e.skull, 0.3 + 0.035 * r, -0.05, -0.75, 0.55, -0.2, -0.9, -0.1, 0.1); elbow(p, i, 1, 0.15, -0.1); q[KR] += d * 0.24 * k + 0.02 * r; q[KP] += 0.12 * k; q[CR] -= d * 0.1 * k; q[AR + i * AN + AC] = 0.9 * k;  q[EX] = -d * 0.25 * k; q[EY] = 0.22 * k; q[LD] = 0.3 * k; q[BH] = 0.5 * k;}],
  /** the classic: one arm up, the other hand at the ribs */
  pit: [1.6, (p, t, e, i) => { const k = fade(t, 1.6), d = i ? -1 : 1, j = 1 - i, r = s(t * 30) * smooth((t - 0.25) * 6) * smooth((1.35 - t) * 6), q = p.q; lean(p, j, k, -0.25, 2, -1.65, 0.8); hand(p, i, k, CHEST, -0.125 * e.belly, -0.06 + 0.028 * r, 0.09 * e.belly, -0.8, 0.1, -0.3, -0.3, 0, -0.9); elbow(p, i, 0.5, -0.8, 0.5); q[CR] += d * 0.2 * k; q[KR] -= d * 0.1 * k; q[KW] -= d * 0.35 * k; q[HX] += d * 0.03 * k; q[AR + i * AN + AC] = 1;  q[LD] = 0.45 * k; q[EX] = -d * 0.25 * k; q[SM] = 0.4 * k;}],
  /** strokes chin or beard, eyes somewhere else */
  chin: [2.6, (p, t, e, i) => { const k = fade(t, 2.6, 0.4, 0.45), d = i ? -1 : 1, r = s(t * 5.2), q = p.q; hand(p, i, k, HEAD, 0.02, -0.035 - 0.03 * r, 0.19, -0.35, 0.8, -0.15, 0.1, 0.1, -1); elbow(p, i, 0.35, -1, 0.35); q[KP] += (-0.09 + 0.02 * r) * k; q[KR] += d * 0.1 * k; q[KW] += d * 0.2 * k; q[AR + i * AN + AC] = 0.75 + 0.25 * r;  q[EX] = d * 0.32 * smooth(t / 0.3) * smooth((2.6 - t) / 0.3); q[EY] = 0.3 * k; q[BH] = 0.6 * k; q[BS] = -0.3 * k;}],
  /** a slow round on a tummy that has done well */
  belly: [2.2, (p, t, e, i) => { const k = fade(t, 2.2, 0.35, 0.4), r = t * 5.6, q = p.q; for (let j = 0; j < 2; j++) { hand(p, j, j === i ? k : k * 0.9, HIPS, 0.06 + (j === i ? 0.05 * c(r) : 0.045), 0.07 + (j === i ? 0.045 * s(r) : 0.02), 0.195 * e.belly, -0.85, -0.1, 0.1, -0.1, 0, -1); elbow(p, j, 1, -0.35, -0.2); q[AR + j * AN + AC] = 0.15; } q[HP] -= 0.08 * k; q[CP] -= 0.06 * k; q[KP] += 0.1 * k;  q[EY] = -0.32 * smooth(t / 0.2) * smooth((1.5 - t) / 0.3); q[LD] = 0.25 * k; q[SM] = 0.6 * k;}],
  /** up on the toes, arms over the head, and down with a sigh */
  stretch: [2.5, (p, t, e, i) => { const k = key(t, 0, 0, 0.7, 1, 1.4, 1.04, 2.15, 0), d = i ? -1 : 1, q = p.q, sg = bell(t, 1.8, 2.5); for (let j = 0; j < 2; j++) lean(p, j, k, -0.35, 2.65, -0.85 + 0.3 * smooth(t - 0.5), 0.5); q[HY] += 0.035 * k - 0.03 * sg; q[CP] -= 0.22 * k - 0.16 * sg; q[SP] -= 0.12 * k; q[KP] -= 0.28 * k - 0.16 * sg; q[CR] += d * 0.12 * k; q[KR] -= d * 0.1 * k; q[FT + FP] = q[FT + FN + FP] = 0.5 * smooth(k * 1.4 - 0.4); q[SQ] += 0.035 * k;  q[LD] = 0.95 * smooth(k * 1.3); q[JW] = 1.1 * k; q[SM] = 0.4 * sg;}],
  /** looks right, looks left, shoulders come along */
  look: [2.1, (p, t, e, i) => { const d = i ? -1 : 1, a = key(t, 0, 0, 0.22, 1, 0.8, 1, 1.05, -0.9, 1.7, -0.9, 2.1, 0) * d, m = bell(t, 0, 0.24) + bell(t, 0.8, 1.06), q = p.q; q[KW] += 0.85 * a; q[CW] += 0.24 * a; q[SW] += 0.1 * a; q[KP] += 0.1 * m; q[KR] += 0.07 * a; q[HY] -= 0.012 * m;  { const f = t + 0.13, z = key(f, 0, 0, 0.2, 1, 0.8, 1, 1.02, -1, 1.75, -1, 2.0, 0) * d; q[EX] = 0.4 * z - 0.2 * a; q[BH] = 0.5 * abs(a); }}],
  /** hands together, a push to the front, crack */
  knuckles: [1.8, (p, t, e) => { const k = fade(t, 1.8, 0.35, 0.4), o = key(t, 0.4, 0, 0.75, 1, 1.15, 1, 1.4, 0.2), q = p.q; for (let j = 0; j < 2; j++) { hand(p, j, k, CHEST, 0.03, -0.08 + 0.05 * o, 0.2 * e.belly + 0.16 * o, -0.7, 0.2, 0.6, -0.4, 0, 0.9 - 1.8 * (1 - o)); elbow(p, j, 1, -0.1, -0.2); q[AR + j * AN + AC] = 0.7 - 0.6 * o; } q[CP] += 0.05 * o; q[KR] += 0.16 * wave(t, 0.78, 2.4, 3.5); q[KP] += 0.05 * k;  q[EY] = -0.3 * smooth(t / 0.2) * smooth((0.75 - t) / 0.2); q[BH] = 0.7 * smooth((t - 0.7) * 6) * k; q[SM] = 0.5 * k; q[LD] = 0.2 * k;}],
  /** a speck of dust on a perfect shoulder */
  shoulder: [1.6, (p, t, e, i) => { const k = fade(t, 1.6, 0.38, 0.42), d = i ? -1 : 1, r = s(t * 17) * smooth((t - 0.25) * 6) * smooth((1.15 - t) * 6), q = p.q; hand(p, i, k, CHEST, -0.1 - 0.05 * max(0, r), 0.075 + 0.02 * r, 0.1, -0.85, 0.35, -0.2, -0.1, -0.7, -0.6); elbow(p, i, 0.6, -0.5, 0.6); q[KW] -= d * 0.5 * k; q[KP] += 0.14 * k; q[CR] += d * 0.08 * k; q[AR + i * AN + AC] = 0.15;  q[EX] = -d * 0.35 * smooth(t / 0.16) * smooth((1.2 - t) / 0.2); q[EY] = -0.25 * k; q[LD] = 0.35 * k; q[BH] = 0.4 * k; q[SM] = 0.4 * k;}],
  /** on the balls of the feet, three times */
  bounce: [1.25, (p, t) => { const k = fade(t, 1.25, 0.12, 0.2), r = abs(s(t * 9.6)), q = p.q; q[HY] += (0.05 * r - 0.03) * k; q[FT + FP] = q[FT + FN + FP] = 0.55 * r * k; q[KP] += (0.08 - 0.12 * r) * k; q[SQ] += 0.03 * (r - 0.4) * k; for (let j = 0; j < 2; j++) { q[AR + j * AN + AO] += 0.12 * r * k; q[AR + j * AN + AE] -= 0.2 * r * k; }  q[BH] = 0.9 * k; q[SM] = 0.6 * k;}],
  /** a hand in the small of an old back */
  back: [2.2, (p, t, e, i) => { const k = fade(t, 2.2, 0.4, 0.5), d = i ? -1 : 1, o = bell(t, 0.5, 1.7), q = p.q; hand(p, i, k, HIPS, 0.07, 0.1, -0.16, -0.7, -0.3, 0, 0, 0, 1); elbow(p, i, 1, 0, -0.7); q[SP] -= 0.16 * o; q[CP] -= 0.2 * o; q[KP] -= 0.22 * o; q[HZ] += 0.03 * o; q[KR] += d * 0.08 * o;  q[LD] = 0.85 * o; q[BS] = 0.7 * o; q[SM] = 0.5 * smooth((t - 1.4) * 4) * smooth((2.2 - t) * 4); q[BH] = 0.3 * k;}],
  /** something was funny. It still is */
  giggle: [1.8, (p, t, e, i) => { const k = fade(t, 1.8, 0.4, 0.45), r = abs(s(t * 15)) * k, q = p.q; hand(p, i, k, HEAD, 0.02, 0.03, 0.235, -0.5, 0.75, 0, 0, 0, -1); elbow(p, i, 0.6, -0.8, 0.3); q[CP] += (0.16 + 0.07 * r) * k; q[KP] += (0.12 - 0.1 * r) * k; q[HY] -= 0.02 * k - 0.012 * r; q[KR] += 0.12 * s(t * 5) * k; if (k > 0.5) p.mood = 'happy';  q[LD] = 0.85 * k; q[SM] = 0.7 * k; q[BH] = 0.4 * k;}],
  /** to whoever stands next to them: brows up, chin up, and a nod. Where they are: see attend() in monkey-puppet.js */
  mate: [1.8, (p, t, e, i) => { const k = fade(t, 1.8, 0.2, 0.4), q = p.q, n = bell(t, 0.42, 0.72) + 0.7 * bell(t, 0.78, 1.04); q[KP] += (-0.1 + 0.2 * n) * k; q[KR] += (i ? -0.08 : 0.08) * k; q[HY] -= 0.012 * n; q[BH] = 0.8 * k; q[SM] = 0.6 * k; q[CP] -= 0.03 * k;}],
  /** pulls at an ear: was that something */
  ear: [1.7, (p, t, e, i) => { const k = fade(t, 1.7, 0.4, 0.42), d = i ? -1 : 1, r = s(t * 13) * smooth((t - 0.3) * 6) * smooth((1.2 - t) * 6), q = p.q; hand(p, i, k, HEAD, 0.29 * e.skull, 0.16 - 0.03 * r, 0.02, -0.35, 0.85, -0.3, -0.9, 0, 0.3); elbow(p, i, 1, -0.4, 0.1); q[AR + i * AN + AC] = 0.9 * k; q[KR] += d * (0.16 + 0.04 * r) * k; q[KW] -= d * 0.25 * k; q[EX] = d * 0.3 * k; q[EY] = 0.12 * k; q[BH] = 0.6 * k; q[BS] = -0.2 * k;}],
  /** both shoulders round and down, a breath out */
  roll: [1.7, (p, t) => { const k = fade(t, 1.7, 0.25, 0.4), a = t * 4.4, q = p.q; for (let j = 0; j < 2; j++) { const o = AR + j * AN; q[o] += (0.28 * s(a) - 0.1) * k; q[o + AO] += (0.18 + 0.16 * c(a)) * k; q[o + AE] -= 0.35 * k; q[o + AC] += 0.4 * k; } q[CP] -= (0.05 + 0.08 * s(a)) * k; q[HY] += 0.012 * c(a) * k; q[KR] += 0.18 * s(a * 0.9 + 0.4) * k; q[KP] -= 0.05 * k; q[LD] = 0.45 * k; q[SM] = 0.2 * k;}],
  /** it has been a long day: a hand in front of the mouth, nearly in time */
  yawn: [2.3, (p, t, e, i) => { const k = key(t, 0, 0, 0.55, 1, 1.5, 1, 2.1, 0), d = i ? -1 : 1, h = smooth((t - 0.25) / 0.4) * smooth((2.1 - t) / 0.4), q = p.q; hand(p, i, h, HEAD, 0.03, 0.035, 0.27, -0.55, 0.75, 0, 0, 0, -1); elbow(p, i, 0.6, -0.8, 0.3); q[AR + i * AN + AC] = 0.15; q[CP] -= 0.14 * k; q[KP] -= 0.2 * k; q[KR] += d * 0.08 * k; q[HY] += 0.015 * k; q[JW] = 1.5 * k; q[LD] = 0.95 * smooth(k * 1.4 - 0.2); q[BH] = 0.6 * k;}],
  /** one foot rubs the other calf */
  calf: [1.7, (p, t, e, i) => { const k = smooth(t / 0.24) * smooth((1.62 - t) / 0.22), d = i ? -1 : 1, r = s(t * 22) * smooth((t - 0.35) * 6) * smooth((1.3 - t) * 6), f = FT + i * FN, q = p.q; q[f] += (0.0 - q[f]) * k; q[f + 2] += (-0.05 - q[f + 2]) * k; q[f + 1] += (0.12 + 0.035 * r) * k; q[f + 3] += 0.75 * k; q[f + 5] += 0.5 * k; q[HX] -= d * 0.06 * k; q[HR] -= d * 0.07 * k; q[CR] += d * 0.12 * k; q[KR] -= d * 0.08 * k; for (let j = 0; j < 2; j++) q[AR + j * AN + AO] += 0.3 * k; q[KP] += 0.08 * k; q[EY] = -0.25 * k; q[LD] = 0.2 * k;}],
  /** a load over the head gets heavy: down in the knees, up it goes, a look to see that it is still there */
  heft: [1.7, (p, t, e, i) => { const k = fade(t, 1.7, 0.25, 0.4), d = i ? -1 : 1, b = bell(t, 0.1, 0.55), u = bell(t, 0.42, 0.95), q = p.q; q[HY] += -0.05 * b + 0.03 * u; q[HP] += 0.1 * b - 0.05 * u; q[CP] += 0.08 * b - 0.1 * u; q[FT + FP] += 0.45 * u; q[FT + FN + FP] += 0.45 * u; q[HX] += d * 0.03 * k; q[CR] -= d * 0.07 * k; q[KR] += d * 0.1 * k; q[KP] -= (0.12 + 0.12 * u) * k; q[SQ] += 0.03 * u - 0.03 * b; q[EY] = 0.35 * k; q[BH] = 0.5 * k; q[LD] = 0.5 * b; q[JW] = -0.3 * b;}],
  // on a liana the hands are busy: legs, hips and head
  /** paddles with both legs */
  kick: [2.0, (p, t) => { const k = fade(t, 2, 0.25, 0.5), q = p.q; for (let j = 0; j < 2; j++) { const f = FT + j * FN, a = t * 9.5 + (j ? PI : 0); q[f + 2] += 0.15 * s(a) * k; q[f + 1] += (0.03 + 0.05 * c(a)) * k; q[f + 3] += 0.35 * c(a) * k; q[f + 5] -= 0.4 * k; } q[HP] += 0.05 * s(t * 19) * k; q[HW] += 0.1 * s(t * 9.5) * k; q[CW] -= 0.08 * s(t * 9.5) * k; q[SM] = 0.5 * k; q[BH] = 0.3 * k;}],
  /** ankles crossed, legs swinging: could stay here all day */
  cross: [3.0, (p, t, e, i) => { const k = fade(t, 3, 0.4, 0.5), d = i ? -1 : 1, w = s(t * 3.4) * k, q = p.q; for (let j = 0; j < 2; j++) { const f = FT + j * FN; q[f] += ((j === i ? -0.045 : -0.02) - q[f]) * k; q[f + 2] += ((j === i ? 0.1 : 0.02) - q[f + 2]) * k + 0.09 * w; q[f + 1] += 0.02 * k; q[f + 5] -= 0.35 * k; } q[HP] -= 0.1 * w; q[HR] += d * 0.07 * k; q[KR] -= d * 0.12 * k; q[KP] -= 0.05 * k; q[LD] = 0.25 * k; q[SM] = 0.4 * k;}],
  /** knees up to the tummy, hold it, and down again */
  pull: [1.9, (p, t) => { const k = key(t, 0, 0, 0.35, 1, 1.05, 1, 1.45, -0.12, 1.9, 0), q = p.q; for (let j = 0; j < 2; j++) { const f = FT + j * FN; q[f] += 0.03 * k; q[f + 1] += 0.2 * k; q[f + 2] += 0.13 * k; q[f + 3] -= 0.35 * k; q[f + 5] += 0.1 * k; } q[HP] -= 0.22 * k; q[SP] += 0.12 * k; q[KP] -= 0.06 * k; q[BS] = -0.4 * smooth(k); q[JW] = -0.4 * smooth(k); q[LD] = 0.25 * smooth(k);}],
  /** one foot rubs the other shin */
  rub: [1.8, (p, t, e, i) => { const k = fade(t, 1.8, 0.3, 0.35), d = i ? -1 : 1, r = s(t * 21) * smooth((t - 0.35) * 6) * smooth((1.35 - t) * 6), f = FT + i * FN, q = p.q; q[f] += (-0.05 - q[f]) * k; q[f + 1] += (0.13 + 0.04 * r) * k; q[f + 2] += 0.07 * k; q[f + 3] += 0.2 * k; q[f + 5] += 0.5 * k; q[HR] -= d * 0.1 * k; q[KR] += d * 0.1 * k; q[KP] += 0.2 * k; q[EY] = -0.25 * k; q[LD] = 0.15 * k;}],
};

// ---- the moves. Feelings (cheer, clap, laugh, wave, sulk, dance) are in monkey-acts.js
/** a real monkey's run: off both hind legs, long, down on the long arms, legs swing through outside them. e.ph: 0 hind feet touch down, about 0.5 the hands do */
function bound(p, e) {
  const ph = e.ph, q = p.q, g = 0.5 + 0.5 * c(TAU * (ph - 0.93)), r = c(TAU * (ph - 0.62)), f = c(2 * TAU * (ph - 0.42)), fast = clamp((e.v - 1.6) / 4, 0, 1), k = 0.8 + 0.25 * fast;
  q[HY] = -0.07 + 0.042 * f * k + 0.045 * r * k; q[HZ] = -0.15 + 0.045 * c(TAU * (ph - 0.52)); q[HP] = 1.14 - 0.56 * g * k + 0.14 * r; q[SP] = -0.02 + 0.42 * g * k; q[CP] = -0.1 + 0.44 * g * k; q[KP] = 0.02 + 0.15 * c(TAU * (ph - 0.74)); q[HR] = 0.05 * s(TAU * ph); q[CR] = -0.05 * s(TAU * (ph - 0.1)); q[KR] = 0.03 * s(TAU * (ph - 0.2));
  q[SQ] = 0.07 * (g - 0.45) * k; q[TL] = 0.75 + 0.25 * r; q[TW] = 0.4;
}
/** upright with bent knees and a load in the arms, or a proper walk */
function tread(p, e, run) {
  const ph = e.ph, W = e.T.walk, q = p.q, C = c(TAU * ph), m = c(TAU * (ph - 0.31)), h2 = c(2 * TAU * (ph - (run ? 0.42 : 0.33))), k = run ? 1 : clamp(e.v / 1.1, 0.45, 1.25), st = run ? 0.24 : W.stoop; // C: left foot in front, m: weight over the left
  q[HY] = -0.05 + (run ? 0.04 : W.bounce) * h2 - (run ? 0.01 : st * 0.045); q[HX] = (run ? 0.018 : W.sway) * m; q[HP] = (run ? 0.18 : 0.06) + st * 0.35; q[SP] = st * 0.35; q[CP] = st * 0.55 + 0.03 * c(2 * TAU * (ph - 0.2)); q[HW] = -0.2 * C * k; q[HR] = (run ? -0.03 : -W.sway * 1.1) * m; q[SR] = 0.02 * m; q[CR] = (run ? 0.03 : W.sway * 2) * m; q[CW] = (run ? 0.2 : W.turn) * C * k + 0.2 * C * k * 0.6; q[KP] = (run ? 0.02 : -0.04 + st * 0.18) + W.nod * c(2 * TAU * (ph - 0.12)); q[KR] = -W.sway * 0.7 * c(TAU * (ph - 0.4)); q[TL] = 0.5; q[TW] = 0.5;
  for (let i = 0; i < 2; i++) { const d = i ? -1 : 1, sw = c(TAU * (ph - 0.06)) * d, late = c(TAU * (ph - 0.17)) * d; arm(p, i, (W.arms * sw - 0.08) * k, W.out + 0.05 * abs(m), -0.34 + 0.32 * late * W.arms * k, 0, 0.25 * c(TAU * (ph - 0.27)) * d * W.arms, 0.55); }
}
/** in the air: thrown up, over the top, reaching for the ground */
function aloft(p, e, vy) {
  const x = clamp(vy / 6.5, -1, 1), a = max(0, x), b = max(0, -x), o = 1 - a - b, q = p.q, w = s(e.clk * 21) * 0.12 * o;
  body(p, 0, 0.42 * a + 0.3 * o + 0.02 * b, 0.14 * o - 0.08 * a, -0.18 * a + 0.2 * o + 0.1 * b); q[HR] = 0.05 * a; q[KP] = -0.3 * a - 0.05 * o + 0.22 * b; q[SQ] = 0.08 * a - 0.03 * o + 0.05 * b; q[TL] = 0.4 * a + 0.9 * o + 1.2 * b;
  foot(p, 0, 0.1, 0.1 * a + 0.2 * o + 0.03 * b, 0.12 * a + 0.2 * o + 0.17 * b, 0.35 * a + 0.2 * o - 0.3 * b, 0.12, 0.3); foot(p, 1, 0.1, 0.03 * a + 0.17 * o + 0.05 * b, -0.27 * a - 0.02 * o + 0.1 * b, 1.15 * a + 0.55 * o - 0.25 * b, 0.12, 0.3);
  for (let i = 0; i < 2; i++) { const m = i ? -1 : 1; arm(p, i, -2.35 * a - 0.55 * o + 0.25 * b + (i ? 0.25 : -0.1) * a, 0.35 * a + (1.55 + w * m) * o + (2.15 - w * m) * b, -0.15 * a - 0.45 * o - 0.35 * b, 0, 0.2 * o, 0.12); }
}
/** both feet under the body, the way this one stands. e.H, e.A: tables of monkey.js */
function stand(p, t, e) {
  const q = p.q, T = e.T, H = e.H, A = e.A, b = s(t * T.breath * TAU), n = t / T.shift + 0.35, side = Math.floor(n) % 2 ? -1 : 1, u = n - Math.floor(n), w = side * (1 - 2 * smooth((u - 0.78) / 0.22)), wl = side * (1 - 2 * smooth((u - 0.83) / 0.2)), a = abs(w), sy = T.sway, slow = s(t * 0.63 + 1);
  q[HX] = sy * w + H[1] * 0.12; q[HY] = -0.032 + 0.004 * b + 0.008 * (1 - a) - 0.05 * max(0, H[0]); q[HP] = 0.12 + H[0]; q[SP] = 0.09; q[CP] = 0.12 + H[2] - 0.035 * b; q[HR] = sy * 1.8 * w; q[SR] = -sy * 0.9 * wl; q[CR] = -sy * 1.8 * wl; q[HW] = 0.06 * w; q[CW] = -0.05 * wl; q[KP] = -0.02 + 0.03 * b + 0.02 * slow; q[KW] = 0.07 * slow; q[KR] = sy * 0.8 * wl + 0.03 * s(t * 0.9);
  const x = 0.115 + sy * 0.35; foot(p, 0, x, 0, 0.015 + 0.03 * max(0, -w), 0.32 * smooth((-w - 0.35) * 1.8), 0.16 + 0.1 * max(0, -w), 0.25); foot(p, 1, x, 0, 0.015 + 0.03 * max(0, w), 0.32 * smooth((w - 0.35) * 1.8), 0.16 + 0.1 * max(0, w), 0.25);
  for (let i = 0; i < 2; i++) { const o = i * 3, d = i ? -1 : 1; arm(p, i, A[o] - 0.16 + 0.03 * b, 0.1 + A[o + 1] * 0.8 + 0.025 * b + 0.05 * w * d, A[o + 2] * 0.9 - 0.22 + 0.04 * s(t * T.breath * TAU - 0.9), 0, 0.06 * slow, 0.45); } q[TL] = 1; q[TW] = 0.4;
}
function hop(t, a, len) { const u = (t - a) / len; return u > 0 && u < 1 ? 4 * u * (1 - u) : 0; }

export const MOVES = {
  idle: { feet: STAND, into: 0.36, f(p, t, e) { stand(p, t, e); if (e.does) e.does[1](p, e.doT, e, e.doI); } },
  walk: { feet: GAIT, into: 0.2, f(p, t, e) { tread(p, e, false); } },
  run: { feet: GAIT, into: 0.17, f(p, t, e) { if (e.four) bound(p, e); else tread(p, e, true); } },
  /** set by the puppet whenever the ground is gone below somebody who stands or runs */
  air: { feet: FREE, into: 0.12, f(p, t, e) { aloft(p, e, e.vy); } },
  /** off the ground at once when the game lifts the body; a hop of its own when it does not */
  jump: { feet: FREE, into: 0.16, f(p, t, e) {
    if (e.up) { aloft(p, e, e.vy); p.mood = 'happy'; return; } const h = hop(t, 0.12, 0.42), k = key(t, 0, 0.3, 0.07, 1, 0.14, 0, 0.52, 0, 0.6, 1, 0.8, 0), u = (t - 0.12) / 0.42, q = p.q; if (h > 0) { aloft(p, e, 8 * (1 - 2 * u)); q[HY] = 0.42 * h; q[FT + FY] += 0.42 * h; q[FT + FN + FY] += 0.42 * h; } else { body(p, -0.03 - 0.13 * k, 0.2 * k + 0.05, 0.12 * k, 0.25 * k + 0.1); q[KP] = -0.12 * k; feet(p, 0.12, 0.02, 0.16, 0.3); arms(p, 0.75 * k - 0.1, 0.3 + 0.2 * k, -0.5); q[SQ] = -0.07 * k; } p.mood = 'happy';
  } },
  /** no ground: rowing with everything. Ground: sat down hard, legs in the air, or flat on the hands when it came from behind */
  fall: { feet: FREE, into: 0.09, f(p, t, e) {
    const q = p.q, h = t * 15; p.mood = 'shock';
    if (e.up) { body(p, 0.03, 0.2 + 0.15 * s(t * 5), 0.06, -0.22); q[HR] = 0.16 * s(t * 6); q[KP] = -0.25; q[KW] = 0.25 * s(t * 8); q[KR] = 0.12 * s(t * 11); for (let i = 0; i < 2; i++) { const a = h + (i ? PI * 0.8 : 0); arm(p, i, 0.9 * c(a), 1.75 + 0.75 * s(a), -0.5 - 0.35 * c(a + 1), 0, 0.3 * c(a - 1), 0.05); foot(p, i, 0.13, 0.12 + 0.08 * s(a + 1), 0.24 * c(a + 1), 0.5 - 0.4 * c(a + 2), 0.1, 0.35); } q[TL] = 1.2; q[TW] = 1; return; }
    const on = smooth(t / 0.13), kick = exp(-max(0, t - 0.1) * 5), w = s(t * 17) * exp(-t * 3.2), sx = e.kx, wob = s(t * 6.5);
    if (e.kz > 0.45) { // from behind: down on the hands
      body(p, -0.03 - 0.12 * on, 0.75 + 0.35 * on, 0.2, 0.15); q[HZ] = -0.16; q[KP] = 0.25 - 0.35 * on + 0.1 * w; q[KR] = 0.14 * wob; for (let i = 0; i < 2; i++) { foot(p, i, 0.14, 0.02 + 0.16 * kick, -0.22 - 0.12 * kick, 1.1, 0.1, 0.5); hand(p, i, on, ROOT, 0.2, 0.05, 0.42, 0.15, 0, 1, 0, -1, 0); elbow(p, i, 1, 0.3, -0.4); arm(p, i, -1.9, 0.4, -0.4, 0, 0, 0.05); } return;
    }
    body(p, -0.05 - 0.25 * on, -0.32 * on + 0.1 * w, 0.12 * on, 0.3 * on); q[HX] = -0.05 * sx; q[HZ] = -0.1 * on; q[HR] = -0.3 * sx * on * (0.4 + 0.6 * kick); q[CR] = 0.2 * sx; q[KP] = 0.18 * on - 0.3 * kick * on + 0.14 * w; q[KR] = 0.2 * wob * on; q[KW] = 0.12 * s(t * 5); q[SQ] = 0.05 * kick - 0.05 * on; q[TL] = 0.2;
    for (let i = 0; i < 2; i++) { const d = i ? -1 : 1; foot(p, i, 0.15 + 0.03 * wob, 0.02 + (0.3 + 0.06 * d * w) * kick * on, 0.3 * on + 0.04, -0.75 * on, 0.35, 0.6); arm(p, i, 0.55 * on - 1.3 * kick, 0.5 + 0.95 * kick, -0.25 - 0.3 * kick, 0, -0.3 * on, 0.05); hand(p, i, on * (1 - kick), ROOT, 0.27, 0.05, -0.27, 0.7, 0, -0.5, 0, -1, 0); elbow(p, i, 0.6, 0.3, -1); }
  } },
  /** the lunge has already begun when this starts: long and low behind two stiff arms */
  push: { feet: FREE, into: 0.07, len: 0.46, f(p, t, e) {
    const q = p.q, k = key(t, 0, 0.55, 0.06, 1, 0.2, 1, 0.46, 0), hit = bell(t, 0.03, 0.2); body(p, -0.09 * k - 0.03, 0.2 + 0.5 * k, 0.12 * k, 0.12 + 0.1 * k); q[HZ] = 0.05 * k; q[KP] = 0.12 * k; q[SQ] = 0.05 * hit; foot(p, 0, 0.12, 0.05 * hit, 0.02 + 0.2 * k, -0.1 * k, 0.14, 0.4); foot(p, 1, 0.12, 0.02 * k, -0.36 * k, 0.85 * k, 0.2, 0.2);
    for (let i = 0; i < 2; i++) { arm(p, i, -0.35, 0.25, -0.6); hand(p, i, smooth(k * 1.25), ROOT, 0.12, 0.5 + 0.03 * hit, 0.6 + 0.08 * hit, 0.05, 0.95, 0.25, 0, -0.1, 1); elbow(p, i, 1, -0.3, -0.2); q[AR + i * AN + AC] = 0; } q[TL] = 0.9;
  } },
  /** the thing is in the air at once, so the arm comes over at once; the body follows it round */
  throw: { feet: STAND, into: 0.09, len: 0.62, f(p, t, e) {
    const q = p.q, i = e.o && e.o.side > 0 ? 0 : 1, d = i ? -1 : 1, w = key(t, 0.05, 1, 0.15, 0), k = key(t, 0.05, 0, 0.17, 1.12, 0.26, 1, 0.38, 0.75, 0.62, 0); body(p, -0.04 - 0.05 * k, 0.08 + 0.16 * k, -0.06 * w + 0.12 * k, -0.18 * w + 0.36 * k); q[HZ] = -0.03 * w + 0.05 * k; q[HW] = d * (-0.25 * w + 0.22 * k); q[CW] = d * (-0.45 * w + 0.45 * k); q[CR] = d * (0.12 * w - 0.12 * k); q[KP] = 0.12 * k - 0.08 * w; q[KW] = d * 0.1 * k; foot(p, i, 0.12, 0, -0.1, 0.4 * k, 0.25); foot(p, 1 - i, 0.12, 0, 0.13, 0, 0.1);
    arm(p, i, -3.25 * w - 0.5 * k - 0.15 - 2.2 * w * (1 - w), 0.6 * w + 0.1, -1.2 * w * w - 0.08, 0, 0.7 * w - 0.7 * k, 0.6 * w); arm(p, 1 - i, -1.5 * w + 0.7 * k, 0.65, -0.55); q[SQ] = 0.05 * w - 0.03 * k; q[TL] = 1;
  } },
  /** hands meet at 0.12 s */
  catch: { feet: STAND, into: 0.08, len: 0.7, f(p, t, e) { const q = p.q, r = key(t, 0, 0.6, 0.06, 1, 0.13, 0), k = key(t, 0.05, 0, 0.13, 1, 0.46, 1, 0.7, 0), b = wave(t, 0.12, 5, 7); body(p, -0.03 - 0.07 * k, 0.1, 0.1 * k, 0.26 * k - 0.12 * r + 0.1 * b); q[KP] = -0.2 * r + 0.22 * k; feet(p, 0.14, 0.02, 0.2, 0.3); for (let i = 0; i < 2; i++) { arm(p, i, -1.9 * r - 0.3, 0.6 * r + 0.2, -0.4); hand(p, i, k, CHEST, 0.03, -0.09 + 0.03 * b, 0.24 * e.belly, -0.6, 0.2, 0.6, -0.4, 0, -0.8); elbow(p, i, 1, -0.4, -0.2); q[AR + i * AN + AC] = 0.9; } } },
  carry: { feet: STAND, into: 0.22, f(p, t, e) { stand(p, t, e); for (let i = 0; i < 2; i++) arm(p, i, -0.25, 2.5, -0.35, 0, 0, 0.3); } },
  /** as if holding a tray or a rope end in front */
  hold: { feet: STAND, into: 0.25, f(p, t, e) { stand(p, t, e); for (let i = 0; i < 2; i++) { hand(p, i, 1, CHEST, 0.1, -0.1, 0.27 * e.belly, -0.15, 0, 1, -0.6, 0.6, 0); elbow(p, i, 0.7, -0.8, -0.2); } } },
  /** bent double: something goes over the head */
  duck: { feet: STAND, into: 0.08, f(p, t) { const q = p.q, w = s(t * 17) * 0.012; body(p, -0.2 + w, 0.5, 0.35, 0.35); q[HZ] = -0.09; q[KP] = 0.5; feet(p, 0.15, 0, 0.3, 0.6); for (let i = 0; i < 2; i++) { hand(p, i, 1, HEAD, 0.1, 0.5, -0.06, -0.7, 0, -0.3, 0, -1, 0); elbow(p, i, 1, 0.3, 0.2); } q[TL] = 0.2; p.mood = 'shock'; } },
  dizzy: { feet: STAND, into: 0.3, f(p, t) { const h = t * 3.7, a = s(h), b = c(h), a2 = s(h - 0.7), b2 = c(h - 0.7), q = p.q; body(p, -0.075 + 0.012 * s(h * 2), 0.08 + 0.12 * b, 0.1 * b, 0.12 + 0.1 * b); q[HX] = 0.075 * a; q[HZ] = 0.05 * b; q[HR] = -0.1 * a; q[SR] = 0.08 * a; q[CR] = -0.12 * a2; q[KP] = 0.14 + 0.26 * b2; q[KR] = -0.34 * a2; feet(p, 0.16, 0.01, 0.3, 0.4); arm(p, 0, 0.25 * b2 - 0.15, 0.55 + 0.35 * a2, -0.55, 0, 0.3 * a, 0.3); arm(p, 1, -0.25 * b2 - 0.15, 0.55 - 0.35 * a2, -0.55, 0, 0.3 * a, 0.3); q[TL] = 0.3; q[TW] = 0.8; p.mood = 'dizzy'; } },
  /** hands to the head, on the spot, going nowhere fast */
  panic: { feet: FREE, into: 0.14, f(p, t, e) { const h = t * 15, a = s(h), w = s(t * 6.2), q = p.q; body(p, -0.05 + 0.035 * abs(c(h)), 0.14, 0.06, 0.12); q[HX] = 0.04 * w; q[HW] = 0.15 * a; q[CW] = 0.35 * w; q[KW] = 0.6 * s(t * 6.2 + 0.7); q[KP] = 0.02 * s(t * 31); for (let i = 0; i < 2; i++) { const u = max(0, i ? -a : a); foot(p, i, 0.12, 0.16 * u, 0.05 * u, 0.55 * u, 0.15, 0.3); hand(p, i, 1, HEAD, 0.235 * e.skull, 0.3, 0.02, -0.4, 0.75, 0, -1, 0, 0); elbow(p, i, 1, 0.05, 0.1); q[AR + i * AN + AC] = 0.4; } q[TL] = 1.4; q[TW] = 1.4; p.mood = 'shock'; } },
  shiver: { feet: STAND, into: 0.2, f(p, t, e) { const w = s(t * 51), v = s(t * 47 + 1), q = p.q; body(p, -0.085 + 0.004 * v, 0.16, 0.16, 0.24); q[HX] = 0.006 * w; q[CW] = 0.03 * v; q[KP] = 0.16; q[KW] = 0.05 * w; q[KR] = 0.04 * v; feet(p, 0.085, 0.02, -0.05, -0.1); for (let i = 0; i < 2; i++) { hand(p, i, 1, CHEST, 0.005, (i ? -0.055 : -0.015) + 0.008 * w, (i ? 0.13 : 0.16) * e.belly, -0.88, 0.34, -0.42, -0.35, 0, -1); elbow(p, i, 0.6, -1, 0.05); q[AR + i * AN + AC] = 0.8; } q[TL] = 0; p.mood = 'shock'; } },
  /** a swing on a liana: the arms are laid out by the game (vines.js), so this is about what hangs below them */
  vine: { feet: FREE, into: 0.3, hang: true, f(p, t, e) { const q = p.q, l = clamp(e.vx * 0.11, -0.4, 0.4), w = s(t * 1.9), v = s(t * 1.9 - 0.9); body(p, 0.02 + 0.012 * w, 0.14 + 0.05 * v, 0.06, 0.1); q[HZ] = 0.07; q[HX] = -0.05 * l; q[HR] = 0.42 * l + 0.03 * w; q[SR] = -0.1 * l; q[CR] = -0.2 * l; q[KP] = 0.1 - 0.12 * abs(l); q[KR] = -0.35 * l + 0.03 * v; q[KW] = 0.12 * v + 0.5 * l; foot(p, 0, 0.07 - 0.16 * l, 0.09 + 0.02 * w, 0.08, 0.55, -0.25, 0.75); foot(p, 1, 0.07 + 0.16 * l, 0.09 - 0.02 * w, 0.08, 0.55, -0.25, 0.75); for (let i = 0; i < 2; i++) arm(p, i, -0.1, 3.1, i ? -0.35 : -0.12, 0, 0, 1.2); q[TL] = 0.3; q[TW] = 0.9; if (e.does) e.does[1](p, e.doT, e, e.doI); } },
  hang: { feet: FREE, into: 0.25, hang: true, f(p, t) { const w = s(t * 3.1), v = s(t * 3.1 - 0.9), g = t * 6.2, q = p.q; body(p, 0, 0.1 + 0.1 * v, 0, -0.06); q[HR] = 0.16 * w; q[SR] = 0.05 * w; q[CR] = -0.12 * w; q[KP] = -0.14; q[KR] = -0.14 * w; q[KW] = 0.2 * v; for (let i = 0; i < 2; i++) { const a = g + (i ? PI : 0); arm(p, i, -0.12, 2.98, -0.1, 0, 0, 1.2); foot(p, i, 0.11 + 0.05 * v * (i ? -1 : 1), 0.08 + 0.09 * max(0, c(a)), 0.05 + 0.2 * s(a), 0.75 - 0.3 * c(a), 0.05, 0.3); } q[TL] = 0.4; q[TW] = 1; p.mood = 'shock'; } },
};
/** steps of a gait: how many strides a second at this speed, and how long a limb is down (share of the stride). Limbs: left foot, right foot, left hand, right hand */
export const GAITS = {
  bound: { limbs: 4, at: [0, 0.075, 0.5, 0.59], rate: (v) => clamp(1.95 + 0.2 * v, 2, 3.5), down: (v, f) => min(0.36, 0.52 * f / max(0.1, v)), x: [0.155, 0.155, 0.095, 0.095], z: [-0.13, -0.13, 0.19, 0.19], lift: [0.17, 0.17, 0.2, 0.2], first: 0.13 },
  tread: { limbs: 2, at: [0, 0.5], rate: (v) => clamp(0.95 + 0.62 * v, 1.05, 1.95), down: (v, f) => min(0.64, 0.5 * f / max(0.1, v)), x: [0.095, 0.095], z: [0.02, 0.02], lift: [0.07, 0.07], first: 0.42 },
  jog: { limbs: 2, at: [0, 0.5], rate: (v) => clamp(1.75 + 0.3 * v, 1.9, 3.4), down: (v, f) => min(0.44, 0.44 * f / max(0.1, v)), x: [0.085, 0.085], z: [0.02, 0.02], lift: [0.17, 0.17], first: 0.4 },
};
