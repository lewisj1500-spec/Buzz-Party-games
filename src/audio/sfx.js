// Sound effects. Each: [trim dB, options, (g, t, o) => play]. o.p = pitch ratio, o.k = the bed's key as a ratio (for musical stings), o.i = player 0-11.
// `duck` = seconds the music dips for. Trims come from tools/audio-check.mjs.
import { hz, midi } from './score.js';
import { INST, DRUM } from './synth.js';
const N = (s) => hz(midi(s)), rnd = (a, b) => a + Math.random() * (b - a);
const brass = (g, t, notes, d, v, k) => notes.forEach((s, i) => INST.brass(g, t, midi(s) + 12 * Math.log2(k), d, i ? v : v * 1.15));
const bell = (g, t, f, d, v, pri = 1) => g.fm(t, f, d, { v, a: 0.002, ratio: 3.5, ix: [1.5, 0.08, 0.22], pri });
const honk = (g, t, f, d, v) => { g.osc(t, [f * 0.92, f * 1.04, 0.04, f * 0.93, d], d, { w: 'sawtooth', v, a: 0.01, s: 0.9, r: 0.05, bp: 900, q: 1.5, pri: 2 }); g.osc(t, [f * 0.92, f * 1.04, 0.04, f * 0.93, d], d, { w: 'square', v: v * 0.35, a: 0.01, s: 0.9, r: 0.05, bp: 2300, q: 3, pri: 0 }); };
const quack = (g, t, f, v) => { g.osc(t, [f * 1.25, f, 0.05, f * 0.72, 0.12], 0.15, { w: 'sawtooth', v, a: 0.008, s: 0.8, r: 0.04, bp: [900, 1500, 0.05, 1000, 0.1], q: 4, pri: 2 }); g.osc(t, [f * 1.25, f, 0.05, f * 0.72, 0.12], 0.15, { w: 'sawtooth', v: v * 0.7, a: 0.008, s: 0.8, r: 0.04, bp: 2700, q: 5, pri: 0 }); };

/** Twelve buzzers, told apart by timbre, rhythm and contour rather than register. [trim dB, play(g, t, p)] */
export const BUZZERS = [
  [-1.9, (g, t, p) => { for (const [s, v] of [['F3', 0.4], ['C4', 0.32]]) g.osc(t, N(s) * p, 0.4, { w: 'sawtooth', v, a: 0.012, s: 0.85, r: 0.05, lp: 1600, pri: 2 }); }], // horn
  [0.4, (g, t, p) => { bell(g, t, N('F6') * p, 0.4, 0.4, 2); bell(g, t + 0.14, N('C6') * p, 0.45, 0.4, 2); }], // doorbell
  [-0.7, (g, t, p) => { [0, 0.08, 0.16].forEach((d) => g.osc(t + d, N('C5') * p, 0.045, { w: 'square', v: 0.25, a: 0.002, s: 0.9, r: 0.012, lp: 3800, pri: 2 })); g.osc(t + 0.25, N('G5') * p, 0.14, { w: 'square', v: 0.25, a: 0.002, s: 0.8, r: 0.03, lp: 3800, pri: 2 }); }], // telegraph
  [-3.9, (g, t, p) => g.osc(t, [200 * p, 1400 * p, 0.36], 0.38, { w: 'triangle', v: 0.45, a: 0.01, s: 0.95, r: 0.04, pri: 2 })], // slide up
  [-0.9, (g, t, p) => { g.osc(t, [1700 * p, 160 * p, 0.2], 0.2, { w: 'square', v: 0.25, a: 0.002, s: 0.8, r: 0.02, lp: 4000, pri: 2 }); g.osc(t + 0.22, [1700 * p, 160 * p, 0.18], 0.18, { w: 'square', v: 0.25, a: 0.002, s: 0.8, r: 0.03, lp: 4000, pri: 2 }); }], // laser
  [-1.8, (g, t, p) => { g.fm(t, N('A4') * p, 0.12, { v: 0.3, a: 0.01, s: 0.9, r: 0.02, ratio: 1, ix: [1, 4, 0.08], pri: 2 }); g.fm(t + 0.15, N('D5') * p, 0.26, { v: 0.3, a: 0.01, s: 0.8, r: 0.05, ratio: 1, ix: [1, 3.4, 0.1], pri: 2 }); }], // trumpet
  [1.8, (g, t, p) => [520, 390, 520, 290].forEach((f, i) => g.osc(t + i * 0.09, [f * p * 1.25, f * p, 0.03], 0.15, { v: 0.5, a: 0.002, pri: 2 }))], // bongos
  [-2.5, (g, t, p) => [0, 1, 2, 3].forEach((i) => g.osc(t + i * 0.1, (i % 2 ? 740 : 988) * p, 0.09, { w: 'triangle', v: 0.4, a: 0.004, s: 0.95, r: 0.012, pri: 2 }))], // two-tone alarm
  [7.1, (g, t, p) => { quack(g, t, 330 * p, 0.6); quack(g, t + 0.2, 390 * p, 0.6); }], // duck
  [3.6, (g, t, p) => ['F5', 'A5', 'C6', 'F6', 'C6'].forEach((s, i) => g.osc(t + i * 0.075, N(s) * p, 0.16, { w: 'pluck', v: 0.35, a: 0.002, pri: 2 }))], // arpeggio
  [10.2, (g, t, p) => g.osc(t, N('D3') * p, 0.4, { w: 'sawtooth', v: 0.6, a: 0.01, s: 0.95, r: 0.05, bp: [380, 2300, 0.2, 380, 0.2], q: 5, pri: 2 })], // wah
  [6.2, (g, t, p) => g.fm(t, N('D5') * p, 0.5, { v: 0.35, a: 0.002, ratio: 1.41, ix: [4, 0.4, 0.4], pri: 2 })], // bin lid
];

export const SFX = {
  join: [0.2, {}, (g, t, o) => { g.osc(t, [420, 950, 0.05], 0.08, { v: 0.35, pri: 2 }); if (o.i === undefined) bell(g, t + 0.08, N('C6') * o.p, 0.5, 0.3); else o.buzzer(t + 0.12, 0.8); }],
  lock: [4.6, {}, (g, t, o) => { const f = N(['F5', 'G5', 'A5', 'C6', 'D6', 'F6'][(o.i || 0) % 6]) * o.p * o.k; g.osc(t, [130, 62, 0.08], 0.16, { v: 0.5, pri: 2 }); g.noise(t, 0.04, { v: 0.25, bp: 2500, pri: 0 }); g.osc(t + 0.02, f, 0.22, { w: 'pluck', v: 0.22, pri: 1 }); g.osc(t + 0.09, f * 1.5, 0.26, { w: 'pluck', v: 0.2, pri: 0 }); }],
  buzz: [0, { duck: 0.5 }, (g, t, o) => { o.buzzer(t, 1); g.osc(t, [120, 55, 0.07], 0.14, { v: 0.35, dry: 1, pri: 0 }); }],
  reveal: [0.4, { duck: 0.7 }, (g, t, o) => { DRUM.kick(g, t, 0.55); brass(g, t, ['F3', 'C4', 'A4', 'F5'], 0.4, 0.17, o.p * o.k); g.noise(t, 1, { v: 0.12, hp: 5000, pri: 0 }); bell(g, t, N('F6') * o.p * o.k, 0.9, 0.12, 0); }],
  right: [-0.8, { duck: 0.6 }, (g, t, o) => ['F5', 'A5', 'C6', 'F6'].forEach((s, i) => bell(g, t + i * 0.07, N(s) * o.p * o.k, i === 3 ? 0.9 : 0.45, 0.28, 2))],
  wrong: [-0.4, { duck: 0.6 }, (g, t, o) => { for (const [s, at, d] of [['Eb3', 0, 0.15], ['D3', 0.18, 0.4]]) { g.osc(t + at, [N(s) * o.p * o.k, N(s) * o.p * o.k * 0.965, d], d, { w: 'sawtooth', v: 0.42, a: 0.012, s: 0.8, r: 0.07, lp: [1200, 600, d], det: -12, pri: 2 }); g.osc(t + at, N(s) * o.p * o.k, d, { w: 'sawtooth', v: 0.36, a: 0.012, s: 0.8, r: 0.07, lp: [1200, 600, d], det: 12, pri: 1 }); } }],
  tick: [18.1, {}, (g, t, o) => { g.osc(t, [1900 * o.p, 1500 * o.p, 0.03], 0.045, { w: 'triangle', v: 0.35, a: 0.001, pri: 2 }); }],
  tock: [17.3, {}, (g, t, o) => { g.osc(t, [1350 * o.p, 1050 * o.p, 0.03], 0.055, { w: 'triangle', v: 0.38, a: 0.001, pri: 2 }); }],
  timeup: [-3.6, { duck: 0.9 }, (g, t, o) => { ['F3', 'F#3', 'B3'].forEach((s) => g.osc(t, N(s) * o.p, 0.6, { w: 'square', v: 0.2, a: 0.012, s: 0.95, r: 0.08, lp: [1900, 900], pri: 2 })); g.osc(t, [90, 60, 0.3], 0.5, { v: 0.3, dry: 1, pri: 0 }); }],
  swoosh: [3.1, {}, (g, t, o) => g.noise(t, 0.34, { v: 0.5, a: 0.15, bp: [450 * o.p, 3200 * o.p, 0.17, 800 * o.p, 0.17], q: 1.4, pri: 2 })],
  pop: [12.9, {}, (g, t, o) => { g.osc(t, [360 * o.p, 980 * o.p, 0.05], 0.075, { v: 0.6, a: 0.002, pri: 2 }); g.noise(t, 0.02, { v: 0.15, bp: 2600, pri: 0 }); }],
  points: [1.5, {}, (g, t, o) => { const s = ['F5', 'G5', 'A5', 'C6', 'D6', 'F6', 'G6', 'A6'], n = Math.max(1, Math.min(8, o.n || 6)); for (let i = 0; i < n; i++) g.osc(t + i * 0.05, N(s[i]) * o.p * o.k, i === n - 1 ? 0.18 : 0.06, { w: 'triangle', v: 0.32, a: 0.002, pri: i === n - 1 ? 2 : 1 }); }],
  steal: [0.5, {}, (g, t, o) => { g.osc(t, [1200 * o.p, 180 * o.p, 0.28], 0.3, { w: 'sawtooth', v: 0.3, a: 0.004, s: 0.8, r: 0.04, lp: 3200, pri: 2 }); g.noise(t, 0.3, { v: 0.3, a: 0.02, bp: [4000, 500], q: 2, pri: 0 }); [0.34, 0.42].forEach((d, i) => g.osc(t + d, N(i ? 'F5' : 'C5') * o.p, 0.12, { w: 'pluck', v: 0.3, pri: 1 })); }],
  splat: [8.9, {}, (g, t, o) => { g.osc(t, [210 * o.p, 48, 0.1], 0.18, { v: 0.6, pri: 2 }); g.noise(t, 0.2, { v: 0.7, a: 0.002, bp: [2400 * o.p, 350, 0.16], q: 1.6, pri: 2 }); [0.09, 0.15, 0.24].forEach((d) => g.osc(t + d, [rnd(500, 900), rnd(180, 300), 0.05], 0.07, { v: 0.2, pri: 0 })); }],
  boing: [2.2, {}, (g, t, o) => { g.osc(t, [130 * o.p, 260 * o.p, 0.07, 190 * o.p, 0.6], 0.7, { w: 'reed', v: 0.5, a: 0.004, lp: [2600, 700], q: 4, vib: [17, 500, 0.02, 1], pri: 2 }); }],
  burp: [4.7, { duck: 0.7 }, (g, t, o) => { // a rattle of short, uneven puffs through a mouth that opens and closes
    const n = 30; let at = 0; for (let i = 0; i < n; i++) { const u = i / n, f = (560 + 420 * Math.sin(Math.PI * Math.min(1, u * 1.3)) - 160 * u) * o.p; g.osc(t + at, [150 * o.p, 78 * o.p, 0.02], 0.03, { w: 'sawtooth', v: 0.75 * (u < 0.1 ? 0.5 + 5 * u : 1 - u * 0.5), a: 0.002, s: 0.6, r: 0.012, bp: f, q: 2.2, pri: 2 }); at += (0.0145 + 0.011 * u) * rnd(0.82, 1.2); }
    g.noise(t, 0.5, { v: 0.12, a: 0.03, bp: [900 * o.p, 420 * o.p, 0.4], q: 2, pri: 0 }); }],
  honk: [1.6, {}, (g, t, o) => honk(g, t, 233 * o.p, 0.26, 0.6)],
  whistle: [-6.9, {}, (g, t, o) => { g.osc(t, [2150 * o.p, 2350 * o.p, 0.05], 0.5, { w: 'flute', v: 0.3, a: 0.015, s: 0.95, r: 0.05, vib: [32, 130], pri: 2 }); g.noise(t, 0.5, { v: 0.2, a: 0.02, s: 0.9, r: 0.05, bp: 2700, q: 3, am: [32, 'square'], pri: 1 }); }],
  drumroll: [-2.2, { duck: 1.6, long: 1 }, (g, t, o) => { const d = o.dur || 1.8; g.noise(t, d, { v: 0.5, a: d * 0.92, hp: 900, am: [[17, 25, d], 'triangle'], s: 0.98, r: 0.04, pri: 2 }); g.osc(t, 175, d, { w: 'triangle', v: 0.12, a: d * 0.9, s: 0.98, r: 0.04, pri: 0 }); g.noise(t + d, 0.9, { v: 0.35, hp: 4500, pri: 1 }); DRUM.kick(g, t + d, 0.6); }],
  cymbal: [0.6, {}, (g, t, o) => { g.noise(t, 1.4, { v: 0.35, a: 0.002, hp: 4800 * o.p, pri: 2 }); g.fm(t, 1870 * o.p, 0.9, { v: 0.05, a: 0.002, ratio: 1.47, ix: [3, 0.6, 0.6], hp: 2500, pri: 0 }); }],
  crash: [3.1, {}, (g, t, o) => { g.noise(t, 0.9, { v: 0.4, a: 0.002, bp: [2600, 900], q: 0.6, pri: 2 }); g.osc(t, [180, 55, 0.1], 0.25, { v: 0.5, pri: 1 }); let at = 0; for (let i = 0; i < 6; i++) { at += rnd(0.05, 0.13); g.fm(t + at, rnd(500, 1900) * o.p, 0.3, { v: 0.16 - i * 0.015, a: 0.002, ratio: 1.41 + i * 0.13, ix: [2.5, 0.2, 0.2], pri: i < 3 ? 1 : 0 }); } }],
  clang: [0.9, {}, (g, t, o) => { g.fm(t, 620 * o.p, 0.9, { v: 0.35, a: 0.002, ratio: 1.47, ix: [3, 0.25, 0.4], pri: 2 }); g.osc(t, 1712 * o.p, 0.45, { v: 0.12, a: 0.002, pri: 0 }); }],
  sizzle: [1.0, {}, (g, t, o) => { g.noise(t, 1.1, { v: 0.3, a: 0.05, s: 0.7, r: 0.3, hp: 4200, am: [[31, 13], 'sawtooth'], pri: 2 }); for (let i = 0; i < 7; i++) g.noise(t + rnd(0.05, 1.1), 0.03, { v: rnd(0.15, 0.4), bp: rnd(2500, 6000), q: 4, pri: 0 }); }],
  bubble: [-2.0, {}, (g, t, o) => { let at = 0; for (let i = 0; i < 5; i++) { const f = rnd(280, 620) * o.p; g.osc(t + at, [f, f * 2.1, 0.08], 0.1, { v: rnd(0.35, 0.55), a: 0.008, pri: i < 3 ? 2 : 1 }); at += rnd(0.06, 0.14); } }],
  snore: [0.6, {}, (g, t, o) => { g.noise(t, 0.75, { v: 0.9, a: 0.35, s: 0.9, r: 0.12, bp: [420 * o.p, 800 * o.p, 0.7], q: 2.2, am: [[24, 31, 0.7], 'sawtooth'], pri: 2 }); g.osc(t, [68 * o.p, 88 * o.p, 0.7], 0.75, { w: 'sawtooth', v: 0.3, a: 0.4, s: 0.9, r: 0.12, bp: 520, q: 1.5, pri: 1 }); g.osc(t + 1, [1050 * o.p, 620 * o.p, 0.6], 0.6, { w: 'flute', v: 0.13, a: 0.12, s: 0.9, r: 0.2, pri: 1 }); }],
  cheer: [-1.0, { buf: 1 }, (g, t, o) => g.buf(t, g.S.crowd('cheer'), { v: 0.6, rate: o.p * rnd(0.96, 1.05) })],
  aww: [-0.5, { buf: 1 }, (g, t, o) => g.buf(t, g.S.crowd('aww'), { v: 0.6, rate: o.p * rnd(0.96, 1.04) })],
  laugh: [-0.8, { buf: 1 }, (g, t, o) => g.buf(t, g.S.crowd('laugh'), { v: 0.6, rate: o.p * rnd(0.95, 1.06) })],
  /** one person goes on clapping when everybody else has stopped */
  clapper: [2.5, { buf: 1 }, (g, t, o) => g.buf(t, g.S.crowd('clapper'), { v: 0.6, rate: o.p })],
  applause: [4.1, { buf: 1 }, (g, t, o) => g.buf(t, g.S.crowd('applause'), { v: 0.6, rate: o.p * rnd(0.97, 1.04) })],
  gong: [-1.1, { duck: 1 }, (g, t, o) => { g.fm(t, 98 * o.p, 2.6, { v: 0.45, a: 0.006, ratio: 1.41, ix: [1.2, 2.6, 0.5], pri: 2 }); g.fm(t, 262 * o.p, 1.7, { v: 0.16, a: 0.03, ratio: 1.73, ix: [1, 2, 0.4], pri: 1 }); }],
  quack: [6.2, {}, (g, t, o) => quack(g, t, 340 * o.p, 0.7)],
  squeak: [-6.9, {}, (g, t, o) => { g.osc(t, [1250 * o.p, 2500 * o.p, 0.07, 1900 * o.p, 0.07], 0.15, { w: 'flute', v: 0.35, a: 0.01, s: 0.8, r: 0.03, pri: 2 }); }],
  slide: [-6.0, {}, (g, t, o) => { const a = 480 * o.p, b = 1450 * o.p; g.osc(t, o.down ? [b, a, 0.55] : [a, b, 0.55], 0.55, { w: 'flute', v: 0.35, a: 0.03, s: 0.95, r: 0.07, vib: [6.5, 35, 0.2], pri: 2 }); }],
  step: [18.2, {}, (g, t, o) => { g.osc(t, [170 * o.p, 80 * o.p, 0.04], 0.07, { v: 0.5, a: 0.002, pri: 1 }); g.noise(t, 0.05, { v: 0.3, a: 0.002, bp: 900 * o.p, q: 1.2, pri: 1 }); }],
  /** glasses that were standing quite well until now */
  rattle: [0, {}, (g, t, o) => { let at = 0; for (let i = 0; i < 13; i++) { const u = i / 13; g.fm(t + at, rnd(1700, 3900) * o.p, rnd(0.10, 0.28), { v: 0.17 * (1 - u * 0.75), a: 0.002, ratio: 1.53, ix: [1.1, 0.1, 0.06], pri: i < 4 ? 2 : 0 }); at += rnd(0.03, 0.09) * (1 + u); } }],
  /** one glass against another */
  clink: [0, {}, (g, t, o) => { g.fm(t, 2350 * o.p, 0.55, { v: 0.26, a: 0.002, ratio: 1.51, ix: [0.9, 0.05, 0.08], pri: 2 }); g.osc(t, 3920 * o.p, 0.35, { v: 0.08, a: 0.002, pri: 1 }); }],
  /** something round that has fallen over and takes its time about it */
  hubcap: [0, {}, (g, t, o) => { let at = 0, d = 0.19; for (let i = 0; i < 26 && at < 1.9; i++) { const u = at / 1.9; g.fm(t + at, (i % 2 ? 655 : 590) * o.p * (1 + 0.3 * u), 0.10 + 0.16 * (1 - u), { v: 0.30 * (1 - 0.8 * u), a: 0.002, ratio: 1.47, ix: [2.4, 0.2, 0.10], pri: i < 5 ? 2 : 1 }); at += d; d *= 0.895; } g.fm(t + at, 590 * o.p, 0.5, { v: 0.12, a: 0.002, ratio: 1.47, ix: [1.6, 0.2, 0.2], pri: 1 }); }],
  /** somewhere in the audience. Twice */
  cough: [0, {}, (g, t, o) => { for (const [at, k] of [[0, 1], [0.34, 0.75]]) { g.noise(t + at, 0.05, { v: 0.5 * k, a: 0.004, bp: 1500 * o.p, q: 1.1, pri: 2 }); g.noise(t + at + 0.03, 0.17, { v: 0.4 * k, a: 0.01, bp: [820 * o.p, 420 * o.p, 0.15], q: 1.6, am: [[70, 38, 0.17], 'sawtooth'], pri: 2 }); } }],
  /** the tone that goes with a picture that says: stand by */
  testtone: [-6, { duck: 1.3, long: 1 }, (g, t, o) => { const d = o.dur || 1.3; g.osc(t, 1000 * o.p, d, { v: 0.20, a: 0.004, s: 1, r: 0.012, pri: 2 }); g.osc(t, 100, d, { v: 0.05, a: 0.02, s: 1, r: 0.02, pri: 0 }); }],
  winner: [-2.4, { duck: 2.4, long: 1 }, (g, t, o) => { const k = o.p * o.k; [['C5', 0], ['C5', 0.12], ['C5', 0.24], ['F5', 0.36], ['Db5', 0.72], ['Eb5', 0.96]].forEach(([s, at], i) => { const m = midi(s) + 12 * Math.log2(k), d = i < 3 ? 0.1 : i === 3 ? 0.3 : 0.2; INST.brass(g, t + at, m, d, 0.26); if (i > 2) { INST.brass(g, t + at, m - (i === 3 ? 8 : 5), d, 0.18); INST.brass(g, t + at, m - 12, d, 0.18); } }); brass(g, t + 1.2, ['F3', 'C4', 'A4', 'F5'], 1, 0.2, k); DRUM.kick(g, t + 1.2, 0.6); g.noise(t + 1.2, 1.4, { v: 0.2, hp: 4800, pri: 1 }); ['F6', 'A6', 'C7', 'A6', 'C7', 'F7'].forEach((s, i) => bell(g, t + 1.3 + i * 0.09, N(s) * k, 0.4, 0.07, 0)); }],
  /** Bongo's chatter, for when there is no voice: o.n syllables (default 4), o.pitch for mood. */
  chat: [3.6, { keep: 1 }, (g, t, o) => { const n = Math.max(1, Math.min(16, o.n || 4)); let at = 0; for (let i = 0; i < n; i++) { const f = 300 * o.p * (i === n - 1 ? 0.85 : rnd(0.88, 1.3)), d = rnd(0.055, 0.09); g.osc(t + at, [f, f * rnd(1.05, 1.3), d * 0.5, f * 0.9, d * 0.5], d, { w: 'sawtooth', v: 0.55, a: 0.008, s: 0.8, r: 0.02, bp: [rnd(800, 1100), rnd(1300, 2100), d], q: 3, pri: 2 }); at += d + rnd(0.03, 0.06) + (i % 5 === 4 ? 0.1 : 0); } }],
};
export const SFX_NAMES = Object.keys(SFX);
