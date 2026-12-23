// The show's music. Everything here is original. Home key F major; tension lives in D minor.
// At 120 BPM two beats are one second, so the think and finale beds tick in time with the clock.
import { parse, prog } from './score.js';
import { INST, DRUM } from './synth.js';

class Bed {
  constructor(o) { Object.assign(this, { bpm: 120, bars: 8, meter: 4, swing: 0.5, loop: true, db: 0, ev: [] }, o); }
  /** f(group, time, state) at a beat. when(state) decides at play time: s = {loop, key, tense, level} */
  on(beat, f, when) { this.ev.push({ b: beat, f, when }); return this; }
  mel(bar, str, inst, v, o = {}) {
    const { notes, bars } = parse(str, o.tr || 0), len = 60 / this.bpm; let b = bar * this.meter;
    if (bars.some((x) => Math.abs(x - this.meter) > 1e-6)) throw new Error('bar length ' + bars.join(' ') + ' in ' + str);
    for (const [m, d] of notes) { if (m !== null) this.on(b, (g, t, s) => INST[inst](g, t, m + s.key, Math.max(0.05, d * len * (o.gate || 0.92)), v), o.when); b += d; }
    return this;
  }
  /** Chord stabs on the given beats of every bar. */
  comp(bar, chords, beats, inst, v, o = {}) {
    const cs = prog(chords, this.meter), n = chords.split('|').length, len = 60 / this.bpm;
    for (let i = 0; i < n; i++) for (const x of beats) { const at = i * this.meter + x, c = cs.filter((y) => y.at <= at + 1e-6).pop(); this.on(bar * this.meter + at, (g, t, s) => c.tones.forEach((m) => INST[inst](g, t, m + s.key + (o.tr || 0), (o.d || 0.3) * len, v)), o.when); }
    return this;
  }
  /** Bass: hits = [[beat, 'r'|'5'|'8', length], …] per bar */
  low(bar, chords, hits, inst, v, o = {}) {
    const cs = prog(chords, this.meter), n = chords.split('|').length, len = 60 / this.bpm, base = o.base || 36;
    for (let i = 0; i < n; i++) for (const [x, deg, d] of hits) {
      const at = i * this.meter + x, c = cs.filter((y) => y.at <= at + 1e-6).pop(), put = (p) => base + (((p - base) % 12) + 12) % 12, r = put(c.bass);
      const m = deg === '8' ? r + 12 : deg === '5' && x - (c.at - i * this.meter) > 0.01 ? put(c.fifth) : r;
      this.on(bar * this.meter + at, (g, t, s) => INST[inst](g, t, m + s.key, d * len, v), o.when);
    }
    return this;
  }
  /** Drum pattern strings, repeated each bar: 'x' hit, 'X' accent, '.' nothing. Any even division of the bar. */
  beat(bar, n, parts, o = {}) {
    for (const k of Object.keys(parts)) { const [pat, v] = parts[k]; for (let i = 0; i < n; i++) for (let j = 0; j < pat.length; j++) if (pat[j] !== '.') this.on((bar + i) * this.meter + j * this.meter / pat.length, (g, t) => DRUM[k](g, t, pat[j] === 'X' ? v * 1.5 : v), o.when); }
    return this;
  }
  done() {
    const w = this.swing, q = 60 / this.bpm;
    this.ev.forEach((e) => { const i = Math.floor(e.b + 1e-9), f = e.b - i; e.t = (i + (f < 0.5 ? f * 2 * w : w + (f - 0.5) * 2 * (1 - w))) * q; });
    this.ev.sort((a, b) => a.t - b.t); this.len = this.bars * this.meter * q; return this;
  }
}

// ---- The show tune, "Kerfuffle!" ----
const A_CH = 'F | F Abo | Gm7 | C7 | F | D7 | G7 C7 | F', A2_CH = 'F | F Abo | Gm7 | C7 | F7 | Bb Bbm | F C7 | F', B_CH = 'Bb | Bbmaj7 | F | Dm | G7 | G7 | C7 | C7', C_CH = 'Dm | Dm | Gm | A7 | Bb | Bbm | F D7 | G7 C7';
const HOOK = 'C5:.5 F5 A5 F5 C6:1 A5 | Ab5:.5 F5 D5 F5 Ab5:1 -:1 | G5:.5 Bb5 D6 Bb5 G5:1 D5 | E5:.5 F5 F#5 G5 -:2';
const A_MEL = HOOK + ' | C5:.5 F5 A5 F5 C6:1 A5 | D6:.5 C6 A5 F#5 D5:1 F#5 | G5:.5 B5 D6 B5 C6 Bb5 G5 E5 | F5:1 A5:.5 C6 F6:1 -:1';
const A2_MEL = HOOK + ' | Eb6:1 C6:.5 A5 F5:1 A5 | D6:.5 C6 Bb5 F5 Db6 C6 Bb5 F5 | C6:1.5 A5:.5 G5 A5 G5 E5 | F5:1 -:.5 C5 F5:1 -:1';
const B_MEL = 'D5:1.5 Eb5:.5 F5:1 Bb5 | A5:1.5 G5:.5 F5:2 | C5:1.5 D5:.5 F5:1 A5 | G5:1.5 F5:.5 D5:2 | B4:.5 D5 G5 B5 A5:1 G5 | F5:.5 D5 B4 D5 F5:2 | E5:.5 G5 C6 E6 D6:1 C6 | Bb5:.5 A5 G5 F5 E5 D5 C5:1';
const C_MEL = 'D4:.5 F4 A4 F4 D4:1 A3 | D4:.5 E4 F4 G4 A4:1 -:1 | G4:.5 Bb4 D5 Bb4 G4:1 D4 | G4:.5 F4 E4 D4 C#4:1 -:1 | Bb4:.5 D5 F5 D5 Bb5:1 F5 | Bb4:.5 Db5 F5 Db5 Bb5:1 Ab5 | A5:.5 C6 A5 F5 F#5 A5 C6 A5 | B5:.5 A5 G5 F5 E5 G5 C6:1';
const OOM = [[0, 'r', 0.8], [2, '5', 0.8]];
const honks = (B, bar, v = 0.3, when) => [2.5, 3].forEach((x) => B.on(bar * 4 + x, (g, t) => INST.honk(g, t, x === 3 ? 57 : 60, 0.16, v), when));

const DEFS = {
  // 40 bars: tune, tune again with a new ending, a legato middle, the tune with bells, then a low comic break with answers. 86 s a lap; the second lap swaps the lead.
  lobby() {
    const B = new Bed({ bpm: 112, bars: 40, swing: 0.61 }), odd = (s) => s.loop % 2 === 1, even = (s) => s.loop % 2 === 0;
    B.mel(0, A_MEL, 'organ', 0.27, { gate: 0.8, when: even }).mel(0, A_MEL, 'flute', 0.32, { gate: 0.85, when: odd });
    B.mel(8, A2_MEL, 'organ', 0.27, { gate: 0.8 });
    B.mel(16, B_MEL, 'reed', 0.27, { gate: 0.97, when: even }).mel(16, B_MEL, 'strings', 0.2, { gate: 0.97, when: odd });
    B.mel(24, A2_MEL, 'organ', 0.25, { gate: 0.8 }).mel(24, A2_MEL, 'glock', 0.09, { tr: 12 });
    B.mel(32, C_MEL, 'reed', 0.32, { gate: 0.7 });
    [3, 11, 27].forEach((b) => honks(B, b));
    [33, 35].forEach((b) => B.mel(b, '-:3 A5:.5 E6:.5', 'flute', 0.2));
    const all = [A_CH, A2_CH, B_CH, A2_CH]; all.forEach((c, i) => {
      const at = i * 8, mid = i === 2; B.low(at, c, OOM, 'bass', 0.42);
      B.comp(at, c, mid ? [1, 1.5, 3, 3.5] : [1, 3], mid ? 'pluck' : 'organ', mid ? 0.1 : 0.085);
      B.beat(at, 8, { kick: ['x.x.', 0.42], brush: ['.x.x', 0.2], hat: ['x.xxx.xx', 0.05] });
    });
    B.low(32, C_CH, [[0, 'r', 0.5], [1, '8', 0.3], [2, '5', 0.5], [3, '8', 0.3]], 'bass', 0.36).beat(32, 8, { wood: ['..x...xx', 0.14], hat: ['x.x.x.x.', 0.045] });
    B.beat(36, 4, { kick: ['x.x.', 0.4], brush: ['.x.x', 0.2] });
    [7, 15, 23, 31, 39].forEach((b) => B.beat(b, 1, { snare: ['......xxxxxx....', 0.13] })); [8, 16, 24].forEach((b) => B.on(b * 4, (g, t) => DRUM.cym(g, t, 0.13)));
    return B;
  },
  // One-shot, about four seconds.
  sting() {
    const B = new Bed({ bpm: 132, bars: 2.5, loop: false });
    B.mel(0, 'C5:.5 F5 A5 F5 C6:1.5 -:.5 | Db6:.5 -:.25 Db6:.25 Eb6:.5 -:.25 Eb6:.25 F6:1.5 -:.5', 'brass', 0.24);
    B.comp(0, 'F | Db Eb', [2], 'brass', 0.09, { d: 1.4 }).on(4, (g, t, s) => [61, 65].forEach((m) => INST.brass(g, t, m + s.key, 0.3, 0.12))).on(5, (g, t, s) => [63, 67].forEach((m) => INST.brass(g, t, m + s.key, 0.3, 0.12))).on(6, (g, t, s) => [57, 60, 65].forEach((m) => INST.brass(g, t, m + s.key, 0.7, 0.12)));
    [[0, 41], [2, 41], [4, 37], [5, 39], [6, 41]].forEach(([b, m]) => B.on(b, (g, t, s) => { INST.bass(g, t, m + s.key, 0.35, 0.4); DRUM.kick(g, t, 0.5); }));
    B.beat(0, 1, { snare: ['x.xxx...........', 0.2] }).beat(1, 1, { snare: ['x..xx..x........', 0.2] }).on(6, (g, t) => DRUM.cym(g, t, 0.2));
    [8, 8.5].forEach((x, i) => B.on(x, (g, t) => INST.honk(g, t, i ? 57 : 60, 0.17, 0.45))); return B;
  },
  think() {
    const B = new Bed({ bpm: 120, bars: 8 }), ch = 'Dm9 | Bbmaj7 | Gm6 | A7 | Dm9 | F | Bbmaj7 | A7', tense = (s) => s.tense, calm = (s) => !s.tense;
    B.mel(0, 'D5:.5 A4 E5 A4 F5 A4 E5 A4 | D5:.5 Bb4 F5 Bb4 A5 Bb4 F5 Bb4 | D5:.5 Bb4 E5 Bb4 G5 Bb4 E5 Bb4 | C#5:.5 A4 E5 A4 G5 A4 E5 C#5 | D5:.5 A4 F5 A4 A5 A4 F5 A4 | C5:.5 A4 F5 A4 A5 A4 F5 C5 | D5:.5 Bb4 F5 Bb4 A5 F5 D5 Bb4 | C#5:.5 A4 E5 A4 C#5 E5 G5 E5', 'pluck', 0.26);
    B.mel(4, 'A5:1.5 G5:.5 F5:1 E5 | F5:2 C5:2 | D5:1.5 F5:.5 A5:1 F5 | E5:3 -:1', 'flute', 0.13, { when: calm });
    B.low(0, ch, [[0, 'r', 3.6]], 'sub', 0.24).low(0, ch, [[0, 'r', 0.5], [2.5, '8', 0.3], [3, '5', 0.4]], 'bass', 0.26);
    B.beat(0, 8, { kick: ['x...', 0.4], tick: ['x.x.', 0.13], snap: ['..x.', 0.16] }).beat(0, 8, { hat: ['.x.x.x.x', 0.05] }, { when: (s) => s.loop > 0 || s.tense });
    // last few seconds: same pulse, twice as busy
    for (let b = 0; b < 32; b += 0.25) B.on(b, (g, t, s) => g.osc(t, 73.42 * Math.pow(2, s.key / 12), 0.09, { w: 'sawtooth', v: b % 1 ? 0.2 : 0.3, a: 0.004, lp: 900, q: 2, dry: 1, pri: 1 }), tense);
    for (let b = 0; b < 32; b += 2) { const m = 69 + (b / 2) % 8; B.on(b, (g, t, s) => INST.strings(g, t, m + s.key, 0.98, 0.16), tense); }
    B.beat(0, 8, { tick: ['.x.x', 0.3], kick: ['.x....xx....', 0.45] }, { when: tense }); return B;
  },
  // Tiptoeing about while someone decides whether to buzz.
  buzzwait() {
    const B = new Bed({ bpm: 116, bars: 8, swing: 0.58 }), ch = 'Dm | Dm | Gm | A7 | Dm | Bb | E7 A7 | Dm';
    B.mel(0, 'D3:.5 -:.5 F3:.5 -:.5 A3:.5 -:.5 G#3:.5 -:.5 | A3:.5 -:.5 F3:.5 -:.5 D3:.5 -:1.5 | G3:.5 -:.5 Bb3:.5 -:.5 D4:.5 -:.5 C#4:.5 -:.5 | C#4:.5 -:.5 A3:.5 -:.5 E3:.5 -:1.5 | D3:.5 -:.5 F3:.5 -:.5 A3:.5 -:.5 C4:.5 -:.5 | Bb3:.5 -:.5 F3:.5 -:.5 D3:.5 -:1.5 | E3:.5 -:.5 G#3:.5 -:.5 A3:.5 -:.5 C#4:.5 -:.5 | D4:.5 -:.5 A3:.5 -:.5 D3:.5 -:1.5', 'reed', 0.34, { gate: 0.6 });
    B.mel(0, '-:4 | -:2 D5:.5 Eb5 E5 F5 | -:4 | -:2 A5:.5 Ab5 G5 E5 | -:4 | -:2 F5:.5 G5 Ab5 A5 | -:4 | -:2 F5:.5 E5 D5:1', 'xylo', 0.24);
    B.comp(0, ch, [1.5, 3.5], 'pluck', 0.075).beat(0, 8, { hat: ['x.xxx.xx', 0.06], snap: ['.x.x', 0.17], wood: ['.......x', 0.08] }); return B;
  },
  // Minis: a galop in G minor and an offbeat romp in F.
  mini1() {
    const B = new Bed({ bpm: 160, bars: 16 }), ch = 'Gm | Gm | Ab7 | D7 | Gm | Gm | Cm Ab7 | D7 | Eb | Bb | Cm | Gm | Eb | Cm | A7 | D7';
    B.mel(0, 'D5:.5 D5 C#5 D5 G5:1 -:.5 D5 | Bb5:.5 A5 G5 F#5 G5:1 -:1 | C5:.5 Eb5 Gb5 Ab5 Gb5:1 Eb5 | D5:.5 F#5 A5 C6 A5:1 F#5 | D5:.5 D5 C#5 D5 G5:1 -:.5 D5 | Bb5:.5 C6 D6 C6 Bb5:1 G5 | Eb6:.5 D6 C6 Bb5 Ab5 G5 Gb5 Ab5 | F#5:.5 A5 D5 F#5 D5:1 -:1', 'xylo', 0.36);
    B.mel(0, 'D4:.5 D4 C#4 D4 G4:1 -:.5 D4 | Bb4:.5 A4 G4 F#4 G4:1 -:1 | C4:.5 Eb4 Gb4 Ab4 Gb4:1 Eb4 | D4:.5 F#4 A4 C5 A4:1 F#4 | D4:.5 D4 C#4 D4 G4:1 -:.5 D4 | Bb4:.5 C5 D5 C5 Bb4:1 G4 | Eb5:.5 D5 C5 Bb4 Ab4 G4 Gb4 Ab4 | F#4:.5 A4 D4 F#4 D4:1 -:1', 'reed', 0.18, { gate: 0.7 });
    B.mel(8, 'G5:1.5 Ab5:.5 Bb5:1 G5 | F5:1.5 G5:.5 F5:1 D5 | Eb5:1.5 F5:.5 G5:1 Eb5 | D5:.5 Eb5 D5 C5 Bb4:1 D5 | G5:.5 G5 Bb5 G5 Eb6:1 Bb5 | C6:.5 Bb5 G5 Eb5 C5:1 Eb5 | E5:.5 G5 A5 C#6 E6:1 C#6 | D6:.5 C6 A5 F#5 D5 E5 F#5 A5', 'organ', 0.25, { gate: 0.85 });
    B.low(0, ch, [[0, 'r', 0.4], [0.5, '8', 0.3], [1, 'r', 0.4], [1.5, '8', 0.3], [2, 'r', 0.4], [2.5, '8', 0.3], [3, '5', 0.4], [3.5, '8', 0.3]], 'bass', 0.32);
    B.comp(0, ch, [0.5, 1.5, 2.5, 3.5], 'pluck', 0.08).beat(0, 16, { kick: ['xxxx', 0.42], snare: ['.x.x', 0.2], hat: ['.x.x.x.x', 0.08] }).beat(7, 1, { snare: ['........xxxxxxxx', 0.16] }).beat(15, 1, { snare: ['........xxxxxxxx', 0.16] }); return B;
  },
  mini2() {
    const B = new Bed({ bpm: 144, bars: 16 }), ch = 'F | F | Bb | C7 | F | D7 | Gm C7 | F | Dm | A7 | Dm | F7 | Bb | Bo | F D7 | G7 C7';
    B.mel(0, 'A4:.5 C5 F5:1 E5:.5 F5 C5:1 | A4:.5 C5 F5 G5 A5:1 -:1 | Bb5:.5 A5 G5 F5 D5:1 F5 | E5:.5 F5 G5 A5 Bb5:1 -:1 | A5:.5 F5 C5 F5 A5:1 C6 | C6:.5 A5 F#5 D5 F#5:1 A5 | Bb5:.5 G5 D5 G5 E5 G5 C6 Bb5 | A5:1 F5 F5 -:1', 'reed', 0.3, { gate: 0.75 });
    B.mel(8, 'F5:1 D5:.5 F5 A5:1 F5 | E5:1 C#5:.5 E5 G5:1 E5 | F5:.5 E5 D5 E5 F5 G5 A5 F5 | Eb5:.5 F5 A5 C6 Eb6:1 C6 | D6:1 Bb5:.5 D6 F5:1 Bb5 | D6:1 B5:.5 D6 F5:1 Ab5 | A5:.5 C6 A5 F5 F#5 A5 C6 A5 | G5:.5 B5 D6 B5 C6 Bb5 G5 E5', 'organ', 0.25, { gate: 0.8 });
    B.low(0, ch, [[0, 'r', 0.7], [1, '8', 0.4], [2, '5', 0.7], [3, 'r', 0.4]], 'bass', 0.38).comp(0, ch, [0.5, 1.5, 2.5, 3.5], 'organ', 0.075, { d: 0.22 });
    B.beat(0, 16, { kick: ['x.x.', 0.45], snare: ['.x.x', 0.2], hat: ['x.xxx.xx', 0.06], wood: ['x..x..x.', 0.08] }); [7, 15].forEach((b) => honks(B, b, 0.32)); return B;
  },
  // Music for one game each. It starts bare and gains a layer whenever the level goes up (0 to 3): players going out, time running short.
  brawl() { // a stomping, swaggering scrap in D minor
    const B = new Bed({ bpm: 126, bars: 16, swing: 0.58 }), up = (n) => (s) => (s.level === undefined ? 3 : s.level) >= n, ch = 'Dm | Dm | Gm | A7 | Dm | F | Bb | A7 | Dm | Dm | Bb | F | Gm | Dm | E7 | A7';
    B.low(0, ch, [[0, 'r', 0.6], [0.75, 'r', 0.2], [1.5, '8', 0.4], [2, 'r', 0.6], [3, '5', 0.4], [3.5, '8', 0.3]], 'bass', 0.42).beat(0, 16, { kick: ['X...x.x.', 0.42], clap: ['..X...X.', 0.2] });
    B.mel(0, 'D4:.5 D4 F4 D4 G#4:1 A4 | D4:.5 D4 F4 D4 A3:1 -:1 | G4:.5 G4 Bb4 G4 C#5:1 D5 | C#5:.5 A4 G4 E4 C#4:1 -:1 | D4:.5 D4 F4 D4 G#4:1 A4 | C5:.5 A4 F4 A4 C5:1 -:1 | D5:.5 C5 Bb4 A4 G4 F4 E4 D4 | E4:.5 A4 C#5 E5 A4:1 -:1', 'reed', 0.3, { gate: 0.72 });
    B.mel(8, 'A5:1.5 G#5:.5 A5:1 F5 | D5:1.5 E5:.5 F5:2 | F5:1.5 G5:.5 F5:1 D5 | C5:1.5 D5:.5 C5:1 A4 | Bb4:.5 D5 G5 D5 Bb5:1 G5 | A5:.5 F5 D5 F5 A5:1 -:1 | G#5:.5 E5 B4 E5 G#5 B5 D6 B5 | C#6:.5 A5 G5 E5 C#5 E5 G5 A5', 'brass', 0.22, { gate: 0.8 });
    B.comp(0, ch, [0.5, 1.5, 2.5, 3.5], 'organ', 0.07, { d: 0.2, when: up(1) }).beat(0, 16, { hat: ['x.xxx.xx', 0.07], wood: ['..x..x.x', 0.1] }, { when: up(1) });
    B.beat(0, 16, { tom: ['x..x..xx', 0.24], snare: ['..x...x.', 0.16] }, { when: up(2) }).mel(0, 'D5:4 | F5:4 | G5:4 | A5:4 | D5:4 | F5:4 | Bb5:4 | A5:4', 'strings', 0.12, { when: up(2) });
    B.beat(0, 16, { snare: ['x.xxx.xxx.xxxxxx', 0.1], cym: ['x.......', 0.12] }, { when: up(3) }).mel(0, 'D6:.5 - D6 - F6 - D6 - | D6:.5 - D6 - A5 - D6 - | G5:.5 - D6 - G6 - D6 - | E6:.5 - C#6 - A5 - E6 - | D6:.5 - D6 - F6 - D6 - | F6:.5 - C6 - A5 - C6 - | F6:.5 - D6 - Bb5 - D6 - | E6:.5 - C#6 - A5 - G5 -', 'xylo', 0.2, { when: up(3) }); return B;
  },
  painter() { // skipping and cheerful, off-beat all the way, in G
    const B = new Bed({ bpm: 138, bars: 16 }), up = (n) => (s) => (s.level === undefined ? 3 : s.level) >= n, ch = 'G | Em | Am7 | D7 | G | G7 | C | D7 | C | Cm | G | E7 | A7 | A7 | D7 | D7';
    B.low(0, ch, [[0, 'r', 0.6], [1, '5', 0.4], [2, '8', 0.6], [3, '5', 0.4]], 'bass', 0.4).comp(0, ch, [0.5, 1.5, 2.5, 3.5], 'pluck', 0.13, { d: 0.2 }).beat(0, 16, { kick: ['x.x.', 0.36], snap: ['.x.x', 0.2] });
    B.mel(0, 'B4:.5 D5 G5 D5 B5:1 G5 | G5:.5 F#5 E5 D5 B4:1 -:1 | C5:.5 E5 A5 E5 C6:1 A5 | A5:.5 G5 F#5 E5 D5:1 -:1 | B4:.5 D5 G5 D5 B5:1 D6 | F6:.5 D6 B5 G5 F5:1 -:1 | E5:.5 G5 C6 G5 E6:1 C6 | A5:.5 F#5 D5 E5 F#5 G5 A5 C6', 'flute', 0.34, { gate: 0.75 });
    B.mel(8, 'E5:1.5 G5:.5 C6:1 G5 | Eb5:1.5 G5:.5 C6:2 | D5:1.5 G5:.5 B5:1 D6 | G#5:.5 B5 E6 B5 D6:1 -:1 | C#5:.5 E5 A5 E5 G5:1 E5 | A5:.5 C#6 E6 C#6 G6:1 -:1 | F#5:.5 A5 C6 A5 F#6:1 D6 | C6:.5 B5 A5 G5 F#5 E5 D5 C5', 'organ', 0.24, { gate: 0.82 });
    B.beat(0, 16, { hat: ['x.xxx.xx', 0.06], wood: ['x..x..x.', 0.1] }, { when: up(1) }).beat(0, 16, { snare: ['.x.x.xxx', 0.13], tom: ['......xx', 0.2] }, { when: up(2) });
    B.mel(0, 'G5:.5 B5 D6 B5 G6 D6 B5 D6 | E5:.5 G5 B5 G5 E6 B5 G5 B5 | A5:.5 C6 E6 C6 A6 E6 C6 E6 | F#5:.5 A5 C6 A5 D6 C6 A5 F#5 | G5:.5 B5 D6 B5 G6 D6 B5 D6 | G5:.5 B5 D6 F6 G6 F6 D6 B5 | C6:.5 E6 G6 E6 C6 G5 E5 G5 | D6:.5 C6 A5 F#5 A5 C6 D6 F#6', 'glock', 0.13, { when: up(2) });
    B.beat(0, 16, { snare: ['xxxxxxxxxxxxxxxx', 0.07], cym: ['x...x...', 0.1], clap: ['.X.X', 0.18] }, { when: up(3) }); return B;
  },
  stampeder() { // a breathless gallop in E minor
    const B = new Bed({ bpm: 168, bars: 16 }), up = (n) => (s) => (s.level === undefined ? 3 : s.level) >= n, ch = 'Em | Em | Am | B7 | Em | G | C | B7 | C | G | Am | Em | C | Am | F#7 | B7';
    B.low(0, ch, [[0, 'r', 0.4], [0.75, 'r', 0.2], [1, '8', 0.4], [1.75, '8', 0.2], [2, 'r', 0.4], [2.75, 'r', 0.2], [3, '5', 0.4], [3.5, '8', 0.3]], 'bass', 0.36).beat(0, 16, { kick: ['xxxx', 0.36], wood: ['x.xxx.xxx.xxx.xx', 0.13] });
    B.mel(0, 'E5:.5 E5 D#5 E5 G5:1 B5 | A5:.5 G5 F#5 G5 E5:1 -:1 | C5:.5 E5 A5 C6 B5:1 A5 | B5:.5 A5 F#5 D#5 B4:1 -:1 | E5:.5 E5 D#5 E5 G5:1 B5 | D6:.5 C6 B5 A5 G5:1 -:1 | E5:.5 G5 C6 E6 D6:1 C6 | B5:.5 D#6 F#6 D#6 B5:1 -:1', 'xylo', 0.34);
    B.mel(8, 'E5:1.5 F#5:.5 G5:1 C6 | B5:1.5 A5:.5 G5:1 D5 | C5:1.5 E5:.5 A5:1 C6 | B5:1.5 G5:.5 E5:2 | E6:1 C6 G5 E5 | A5:1 C6 E6 C6 | F#5:.5 A#5 C#6 E6 C#6:1 A#5 | B5:.5 F#5 D#5 F#5 A5 B5 C#6 D#6', 'brass', 0.22, { gate: 0.8 });
    B.comp(0, ch, [0.5, 1.5, 2.5, 3.5], 'pluck', 0.09, { when: up(1) }).beat(0, 16, { snare: ['.x.x', 0.18], hat: ['.x.x.x.x', 0.08] }, { when: up(1) }).beat(0, 16, { tom: ['x.xxx.xx', 0.18] }, { when: up(2) });
    B.mel(0, 'E4:1 E4 E4 E4 | E4:1 E4 E4 E4 | A4:1 A4 A4 A4 | B4:1 A4 F#4 D#4 | E4:1 E4 E4 E4 | G4:1 G4 G4 G4 | C5:1 C5 C5 C5 | B4:1 B4 A4 F#4', 'brass', 0.17, { gate: 0.5, when: up(2) }).beat(0, 16, { snare: ['x.xxx.xxx.xxx.xx', 0.12], cym: ['x...', 0.12] }, { when: up(3) }); return B;
  },
  // A slinky tango for risking your points.
  wager() {
    const B = new Bed({ bpm: 104, bars: 8 }), ch = 'Dm | Dm | A7 | Dm | Gm | Dm | E7 | A7';
    B.mel(0, 'A4:1.5 G#4:.5 A4:1 D5 | F5:1.5 E5:.5 D5:2 | C#5:.5 D5 E5 C#5 A4:2 | D5:1 -:.5 A4 D5:1 -:1 | Bb4:1.5 A4:.5 Bb4:1 G5 | F5:1.5 E5:.5 D5:1 A4 | G#4:.5 B4 D5 F5 E5:2 | C#5:.5 E5 G5 Bb5 A5:1 -:1', 'reed', 0.3, { gate: 0.94 });
    B.low(0, ch, [[0, 'r', 1.2], [1.5, '5', 0.4], [2, '8', 0.7], [3, '5', 0.7]], 'bass', 0.42).comp(0, ch, [1, 2.5, 3], 'pluck', 0.12);
    B.beat(0, 8, { kick: ['x..x..x.', 0.32], snap: ['..x...x.', 0.18], hat: ['x.xxx.xx', 0.045] }).beat(7, 1, { snare: ['........x.xxxxxx', 0.1] }); return B;
  },
  // Four layers. Without a level it adds one every 8 bars (16 s).
  finale() {
    const B = new Bed({ bpm: 120, bars: 8 }), ch = 'Dm | Dm | Gm | A7 | Dm | Bb | Gm A7 | Dm', up = (n) => (s) => (s.level === undefined ? s.loop : s.level) >= n;
    B.mel(0, 'D5:.5 A4 F5 A4 D5 A4 F5 A4 | D5:.5 A4 F5 A4 E5 A4 F5 A4 | D5:.5 Bb4 G5 Bb4 D5 Bb4 G5 Bb4 | C#5:.5 A4 G5 A4 E5 A4 G5 A4 | D5:.5 A4 F5 A4 D5 A4 F5 A4 | D5:.5 Bb4 F5 Bb4 D5 Bb4 F5 Bb4 | D5:.5 Bb4 G5 Bb4 C#5 A4 G5 A4 | D5:.5 A4 F5 A4 D5 C5 Bb4 A4', 'pluck', 0.27);
    B.low(0, ch, [[0, 'r', 3.6]], 'sub', 0.26).beat(0, 8, { tick: ['x.x.', 0.15], kick: ['x...', 0.42] });
    B.low(0, ch, [[0, 'r', 0.4], [0.5, 'r', 0.4], [1.5, '8', 0.3], [2, 'r', 0.4], [2.5, 'r', 0.4], [3.5, '5', 0.3]], 'bass', 0.34, { when: up(1) }).beat(0, 8, { kick: ['..x.', 0.42], snap: ['.x.x', 0.2] }, { when: up(1) });
    B.beat(0, 8, { snare: ['.x.x', 0.2], hat: ['xxxxxxxx', 0.06] }, { when: up(2) }).comp(0, ch, [0, 1.5, 3], 'organ', 0.07, { when: up(2), d: 0.3 });
    B.mel(0, 'A4:.5 D5 F5 D5 A5:1 F5 | F5:.5 E5 D5 E5 F5:1 -:1 | G4:.5 Bb4 D5 Bb4 G5:1 D5 | C#5:.5 D5 D#5 E5 -:.5 A4 A4:1 | A4:.5 D5 F5 D5 A5:1 F5 | D5:.5 F5 Bb5 F5 D6:1 Bb5 | G5:.5 Bb5 D6 Bb5 A5 G5 E5 C#5 | D5:1 -:.5 A4 D5:1 -:1', 'brass', 0.22, { when: up(3) });
    B.beat(7, 1, { snare: ['........xxxxxxxx', 0.17] }, { when: up(1) }).on(0, (g, t) => DRUM.cym(g, t, 0.18), (s) => s.loop > 0); return B;
  },
  scores() {
    const B = new Bed({ bpm: 116, bars: 8 }), ch = 'Bb | F | C7 | F | Bb | F D7 | G7 C7 | F';
    const m = 'D5:.5 F5 Bb5:1 A5:.5 Bb5 F5:1 | C5:.5 F5 A5:1 G5:.5 A5 F5:1 | E5:.5 G5 Bb5:1 A5:.5 G5 E5:1 | F5:.5 G5 A5 Bb5 C6:1 -:1 | D6:1 Bb5:.5 F5 Bb5:1 D6 | C6:1 A5:.5 F5 F#5:1 A5 | B5:.5 D6 B5 G5 E5 G5 Bb5 E5 | F5:1 C5:.5 C5 F5:1 -:1';
    B.mel(0, m, 'brass', 0.19, { gate: 0.75 }).mel(0, m, 'glock', 0.09, { tr: 12, when: (s) => s.loop % 2 === 1 }).low(0, ch, OOM, 'bass', 0.42).comp(0, ch, [1, 3], 'pluck', 0.12);
    B.beat(0, 8, { kick: ['x.x.', 0.42], snare: ['..x.x.xx..x.xxxx', 0.1] }).on(0, (g, t) => DRUM.cym(g, t, 0.13)); return B;
  },
  // Six bars of fanfare, a two-bar wind-up, then the show tune with everything on.
  winner() {
    const B = new Bed({ bpm: 128, bars: 24 }), f = 'Bb C | F A7 | Dm Bb | C7 | Db Eb | F | F | C7';
    B.mel(0, 'D5:.5 D5 F5:1 E5:.5 E5 G5:1 | A5:1.5 F5:.5 G5:1 C#5 | D5:.5 F5 A5:1 Bb5:.5 A5 F5:1 | G5:1 C5:.5 F5 E5:2 | F5:.5 Ab5 Db6:1 G5:.5 Bb5 Eb6:1 | F6:3 -:1 | -:4 | -:2 C5:.5 D5 E5 G5', 'brass', 0.23, { gate: 0.85 });
    B.comp(0, f, [0, 2], 'organ', 0.09, { d: 1.6 }).low(0, f, [[0, 'r', 0.9], [1, '8', 0.4], [2, 'r', 0.9], [3, '5', 0.4]], 'bass', 0.4);
    B.mel(6, 'F5:.5 A5 C6 F6 C6 A5 F5 C5 | E5:.5 G5 Bb5 C6 -:2', 'glock', 0.14, { tr: 12 });
    B.mel(8, A_MEL, 'brass', 0.22, { gate: 0.8 }).mel(8, A_MEL, 'glock', 0.09, { tr: 12 }).mel(16, A2_MEL, 'brass', 0.22, { gate: 0.8 }).mel(16, A2_MEL, 'organ', 0.1, { tr: 12, gate: 0.8 }); [11, 19].forEach((b) => honks(B, b, 0.34));
    [A_CH, A2_CH].forEach((c, i) => B.low(8 + i * 8, c, [[0, 'r', 0.6], [1, '8', 0.4], [2, '5', 0.6], [3, '8', 0.4]], 'bass', 0.4).comp(8 + i * 8, c, [1, 3], 'organ', 0.08));
    B.beat(0, 6, { kick: ['x.x.', 0.48], snare: ['.x.x', 0.2], hat: ['xxxxxxxx', 0.05] }).beat(6, 2, { kick: ['xxxx', 0.45], snare: ['x.x.x.x.xxxxxxxx', 0.13] }).beat(8, 16, { kick: ['x.x.', 0.48], snare: ['.x.x', 0.22], hat: ['xxxxxxxx', 0.055] });
    [0, 5, 8, 16].forEach((b) => B.on(b * 4, (g, t) => DRUM.cym(g, t, 0.18))); return B;
  },
  // Sea wash and a few vibes notes, for rules and reading.
  quiet() {
    const B = new Bed({ bpm: 80, bars: 8 }), ch = 'F69 | Dm9 | Bbmaj7 | C7 | F69 | Dm9 | Gm7 | C7';
    B.mel(0, 'C5:1.5 F5:.5 A5:2 | -:4 | D5:1.5 F5:.5 A5:1 G5 | -:4 | C5:1.5 F5:.5 C6:2 | -:2 A5:1 F5 | D5:1.5 F5:.5 Bb5:2 | G5:2 -:2', 'chime', 0.2);
    B.comp(0, ch, [0], 'flute', 0.075, { d: 3.4 }).low(0, ch, [[0, 'r', 1.4], [2.5, '5', 1]], 'bass', 0.24);
    for (let i = 0; i < 4; i++) B.on(i * 8, (g, t) => g.noise(t, 4.2, { v: 0.09, a: 1.9, s: 0.7, r: 1.4, bp: [500, 1300, 1.9, 420, 2.3], q: 0.5, dry: 1, pri: 1 })); return B;
  },
};
// Loudness trims, dB. From tools/audio-check.mjs.
const TRIM = { lobby: -6.8, sting: -0.5, think: -5.5, buzzwait: -5.0, mini1: -5.9, mini2: -7.1, brawl: -6.5, painter: -6.5, stampeder: -6.2, wager: -9.2, finale: -3.9, scores: -3.3, winner: -2.4, quiet: -8.7 };
const made = {};
export const bed = (name) => made[name] || (made[name] = Object.assign(DEFS[name]().done(), { name, db: TRIM[name] }));
/** 'mini' takes mini1 and mini2 in turn; 'tense' is think with its last-seconds layer on. */
export const BED_NAMES = ['lobby', 'sting', 'think', 'tense', 'buzzwait', 'mini', 'mini1', 'mini2', 'brawl', 'painter', 'stampeder', 'wager', 'finale', 'scores', 'winner', 'quiet'];
