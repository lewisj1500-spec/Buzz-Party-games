// Sound sources. A Synth owns the shared bits (noise, wave tables, voice budget); a Group is one sound or one running bed.
import { hz } from './score.js';
import { crowd } from './crowd.js';

// Wave tables: one oscillator each, instead of a stack of them. Numbers are harmonic levels.
const WAVES = {
  organ: [1, 0.62, 0.4, 0.42, 0, 0.24, 0, 0.2],
  reed: [1, 0.08, 0.55, 0.06, 0.32, 0.04, 0.18, 0.02, 0.09],
  flute: [1, 0.22, 0.07, 0.02],
  pluck: [1, 0.45, 0.24, 0.14, 0.08, 0.05],
  tuba: [1, 0.7, 0.42, 0.22, 0.1, 0.05],
  chime: [1, 0, 0, 0.28, 0, 0, 0, 0.05],
};
const EPS = 0.0004;

export class Synth {
  constructor(ctx, lite) {
    this.ctx = ctx; this.lite = lite; this.max = lite ? 14 : 22; // leaves a little slack under the real budget of 16 and 24
    this.maxMusic = lite ? 10 : 15;
    this.live = []; this.groups = []; this.waves = {}; this.bufs = {}; this.dropped = 0;
    const n = Math.floor(ctx.sampleRate * 1.7), b = this.white = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let s = 1234567; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) % 2147483648; d[i] = s / 1073741824 - 1; }
  }
  wave(name) {
    if (this.waves[name]) return this.waves[name];
    const h = WAVES[name], re = new Float32Array(h.length + 1), im = new Float32Array(h.length + 1); h.forEach((v, i) => { im[i + 1] = v; });
    return (this.waves[name] = this.ctx.createPeriodicWave(re, im));
  }
  crowd(name) { return this.bufs[name] || (this.bufs[name] = crowd(this.ctx, name, this.lite)); }
  _at(t, music) { let n = 0; for (const v of this.live) if (v.t <= t + 0.002 && v.e > t + 0.002 && !v.x && !(music && !v.g.music)) n++; return n; }
  /** Most sources sounding together between t and t + dur, counting those already booked for later. */
  count(t, dur, music) { let n = this._at(t, music); for (const v of this.live) if (v.t > t + 0.002 && v.t < t + dur && !v.x) n = Math.max(n, this._at(v.t, music)); return n; }
  /** May group g start `n` more sources at t? pri 2 = the sound is wrong without it, 0 = garnish. */
  room(g, t, dur, n, pri) {
    if (g.music) { if (this.count(t, dur, true) + n <= this.maxMusic - (pri ? 0 : 3) && this.count(t, dur) + n <= this.max) return true; this.dropped++; return false; }
    if (this.count(t, dur) + n <= this.max - (pri ? 0 : 4)) return true;
    if (pri === 2) for (const o of this.groups) if (o !== g && !o.music && !o.dead && !o.keep && o.t < t - 0.12) { o.kill(t, 0.012); if (this.count(t, dur) + n <= this.max) return true; }
    this.dropped++; return false;
  }
  group(o) { const g = new Group(this, o); this.groups.push(g); return g; }
  /** Forget what has finished. */
  sweep(now) {
    this.live = this.live.filter((v) => v.e > now - 0.05);
    this.groups = this.groups.filter((g) => { if (g.running || g.end > now - 0.3) return true; g.free(); return false; });
  }
}

class Group {
  /** out/dry: destination nodes. dry skips the reverb. running: stays until killed (beds). */
  constructor(S, { out, dry, t, music = false, vol = 1, running = false, pump = false, keep = false }) {
    Object.assign(this, { S, t, music, running, keep, end: t, dead: false }); const c = S.ctx;
    this.a = c.createGain(); this.a.gain.value = vol; this.a.connect(out);
    this.b = c.createGain(); this.b.gain.value = vol; this.b.connect(dry || out);
    this.in = this.a; if (pump) { this.in = this.p = c.createGain(); this.p.connect(this.a); }
  }
  free() { this.dead = true; this.a.disconnect(); this.b.disconnect(); }
  /** Fade out (never cut) and stop everything. */
  kill(t, tau = 0.03) {
    if (this.dead) return; this.dead = true; this.running = false;
    this.a.gain.setTargetAtTime(0, t, tau); this.b.gain.setTargetAtTime(0, t, tau);
    const e = t + tau * 8; for (const v of this.S.live) if (v.g === this) { try { v.n.stop(e); } catch (x) { /* already over */ } v.e = Math.min(v.e, e); v.x = !this.music; } // x: fading, no longer counts
    this.end = e;
  }
  _on(n, t, e, off) { if (off === undefined) n.start(t); else n.start(t, off); n.stop(e); this.S.live.push({ g: this, n, t, e }); if (e > this.end) this.end = e; }
  /** Envelope. With s: attack, settle to s, hold until dur, release r. Without: a plucked decay lasting dur. */
  _env(t, dur, o) {
    const g = this.S.ctx.createGain(), p = g.gain, v = Math.max(EPS, o.v === undefined ? 0.3 : o.v), a = Math.min(o.a || 0.003, dur * 0.9); let e;
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + a);
    if (o.s !== undefined) { const s = Math.max(EPS, v * o.s), h = Math.max(t + a + 0.002, Math.min(t + a + 0.07, t + dur)), r = o.r || 0.05; p.exponentialRampToValueAtTime(s, h); p.setValueAtTime(s, Math.max(h, t + dur)); e = Math.max(h, t + dur) + r; p.exponentialRampToValueAtTime(Math.min(EPS, s), e); } else { e = t + Math.max(dur, a + 0.01); p.exponentialRampToValueAtTime(Math.min(EPS, v / 2), e); }
    p.linearRampToValueAtTime(0, e + 0.004); g.connect(o.dry ? this.b : this.in); return { g, e: e + 0.006 };
  }
  _sweep(p, t, list, end) { // list: number | [from, to, seconds] | [f0, f1, s1, f2, s2 …]
    if (typeof list === 'number') { p.setValueAtTime(list, t); return; }
    p.setValueAtTime(list[0], t); let at = t; for (let i = 1; i < list.length; i += 2) { at += list[i + 1] || end - t; p.exponentialRampToValueAtTime(Math.max(1, list[i]), at); }
  }
  _filter(t, o, e, to) {
    const k = o.lp ? 'lowpass' : o.bp ? 'bandpass' : o.hp ? 'highpass' : 0; if (!k) return to;
    const f = this.S.ctx.createBiquadFilter(); f.type = k; f.Q.value = o.q || 0.8; this._sweep(f.frequency, t, o.lp || o.bp || o.hp, e); f.connect(to); return f;
  }
  /** One oscillator. f: Hz or a sweep. o: {w: wave, v, a, s, r, lp|bp|hp, q, det, vib:[Hz, cents, delay], dry, pri} */
  osc(t, f, dur, o = {}) {
    const vib = o.vib && !this.S.lite, pri = o.pri === undefined ? 1 : o.pri; if (!this.S.room(this, t, dur, vib ? 2 : 1, pri)) return;
    const c = this.S.ctx, n = c.createOscillator(), { g, e } = this._env(t, dur, o), w = o.w || 'sine';
    if (WAVES[w]) n.setPeriodicWave(this.S.wave(w)); else n.type = w;
    this._sweep(n.frequency, t, f, t + dur); if (o.det) n.detune.value = o.det;
    if (vib) { const l = c.createOscillator(), d = c.createGain(); l.frequency.value = o.vib[0]; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(o.vib[1], t + (o.vib[2] || 0.01)); if (o.vib[3]) d.gain.linearRampToValueAtTime(0, t + dur); l.connect(d); d.connect(n.detune); this._on(l, t, e); }
    n.connect(this._filter(t, o, t + dur, g)); this._on(n, t, e);
  }
  noise(t, dur, o = {}) {
    if (!this.S.room(this, t, dur, o.am ? 2 : 1, o.pri === undefined ? 1 : o.pri)) return;
    const n = this.S.ctx.createBufferSource(), { g, e } = this._env(t, dur, o); n.buffer = this.S.white; n.loop = true; if (o.rate) n.playbackRate.value = o.rate;
    let to = this._filter(t, o, t + dur, g);
    if (o.am) to = this._am(t, e, o.am, to); // [Hz, or a sweep; shape]
    n.connect(to); this._on(n, t, e, Math.random() * 1.6);
  }
  _am(t, e, [f, shape], to) { const c = this.S.ctx, m = c.createGain(), l = c.createOscillator(), d = c.createGain(); m.gain.value = 0.5; d.gain.value = 0.5; l.type = shape || 'sine'; this._sweep(l.frequency, t, f, e); l.connect(d); d.connect(m.gain); m.connect(to); this._on(l, t, e); return m; }
  /** Two-operator FM: bells, gongs, piano. ix: [start, end, seconds] */
  fm(t, f, dur, o = {}) {
    if (!this.S.room(this, t, dur, 2, o.pri === undefined ? 1 : o.pri)) return;
    const c = this.S.ctx, n = c.createOscillator(), m = c.createOscillator(), d = c.createGain(), { g, e } = this._env(t, dur, o), mf = f * (o.ratio || 1), ix = o.ix || [1.4, 0.07, 0.35];
    n.frequency.value = f; m.frequency.value = mf; d.gain.setValueAtTime(ix[0] * mf, t); d.gain.exponentialRampToValueAtTime(Math.max(0.01, ix[1] * mf), t + ix[2]);
    m.connect(d); d.connect(n.frequency); n.connect(this._filter(t, o, t + dur, g)); this._on(m, t, e); this._on(n, t, e);
  }
  buf(t, b, o = {}) {
    if (!this.S.room(this, t, b.duration, 1, 2)) return;
    const n = this.S.ctx.createBufferSource(), g = this.S.ctx.createGain(), r = o.rate || 1; n.buffer = b; n.playbackRate.value = r; g.gain.value = o.v || 0.5; n.connect(g); g.connect(this.in); this._on(n, t, t + b.duration / r);
  }
}

// ---- Instruments: (group, time, midi, seconds, volume) ----
export const INST = {
  organ: (g, t, m, d, v) => g.osc(t, hz(m), d, { w: 'organ', v, a: 0.012, s: 0.85, r: 0.06, pri: 2, vib: d > 0.7 ? [6, 9, 0.3] : 0 }),
  reed: (g, t, m, d, v) => g.osc(t, hz(m), d, { w: 'reed', v, a: 0.016, s: 0.8, r: 0.06, pri: 2, vib: d > 0.7 ? [5.4, 13, 0.35] : 0 }),
  flute: (g, t, m, d, v) => g.osc(t, hz(m), d, { w: 'flute', v, a: 0.03, s: 0.85, r: 0.09, pri: 2, vib: d > 0.6 ? [5.2, 14, 0.4] : 0 }),
  strings: (g, t, m, d, v) => { g.osc(t, hz(m), d, { w: 'sawtooth', v, a: 0.045, s: 0.85, r: 0.12, lp: 2300, pri: 2, det: -6 }); g.osc(t, hz(m), d, { w: 'sawtooth', v: v * 0.7, a: 0.05, s: 0.85, r: 0.12, lp: 2100, pri: 0, det: 7 }); },
  brass: (g, t, m, d, v) => { const f = Math.min(1, d * 4); g.osc(t, hz(m), d, { w: 'sawtooth', v, a: 0.018, s: 0.7, r: 0.07, lp: [700, 1200 + 1600 * f, 0.09, 1500, 0.3], q: 1, pri: 2, det: -5 }); if (!g.S.lite) g.osc(t, hz(m), d, { w: 'sawtooth', v: v * 0.7, a: 0.018, s: 0.7, r: 0.07, lp: 1900, pri: 0, det: 7 }); },
  pluck: (g, t, m, d, v) => g.osc(t, hz(m), Math.max(0.22, Math.min(0.5, d * 1.6)), { w: 'pluck', v, a: 0.003, pri: 1 }),
  piano: (g, t, m, d, v) => g.fm(t, hz(m), Math.max(0.35, Math.min(1.6, d * 1.5 + 0.2)), { v, a: 0.003, ratio: 1, ix: [1.5, 0.08, 0.4], pri: 2 }),
  glock: (g, t, m, d, v) => g.fm(t, hz(m), Math.max(0.4, Math.min(1, d + 0.4)), { v, a: 0.002, ratio: 3.5, ix: [1.1, 0.05, 0.14], pri: 0 }),
  chime: (g, t, m, d, v) => g.osc(t, hz(m), Math.max(0.5, Math.min(1.4, d + 0.6)), { w: 'chime', v, a: 0.002, pri: 2 }),
  xylo: (g, t, m, d, v) => g.osc(t, hz(m), 0.2, { w: 'chime', v, a: 0.002, pri: 1 }),
  bass: (g, t, m, d, v) => { g.osc(t, hz(m), d, { w: 'tuba', v, a: 0.01, s: 0.6, r: 0.05, dry: 1, pri: 2 }); },
  sub: (g, t, m, d, v) => g.osc(t, hz(m), d, { w: 'triangle', v, a: 0.05, s: 0.9, r: 0.3, dry: 1, pri: 1 }),
  honk: (g, t, m, d, v) => g.osc(t, [hz(m) * 0.94, hz(m) * 1.02, 0.04, hz(m) * 0.95, Math.max(0.05, d)], Math.min(d, 0.2), { w: 'sawtooth', v, a: 0.008, s: 0.9, r: 0.05, bp: 950, q: 1.6, pri: 1 }),
};
export const DRUM = {
  kick(g, t, v = 0.6) { g.osc(t, [150, 50, 0.09], 0.26, { v, a: 0.002, dry: 1, pri: 1 }); if (g.p) { g.p.gain.setTargetAtTime(0.72, t, 0.005); g.p.gain.setTargetAtTime(1, t + 0.04, 0.07); } },
  snare(g, t, v = 0.3) { g.noise(t, 0.15, { v, a: 0.002, hp: 1400, dry: 1, pri: 1 }); if (!g.S.lite) g.osc(t, [220, 160, 0.06], 0.1, { w: 'triangle', v: v * 0.6, dry: 1, pri: 0 }); },
  brush(g, t, v = 0.14) { g.noise(t, 0.1, { v, a: 0.004, bp: 3200, q: 0.7, dry: 1, pri: 0 }); },
  hat(g, t, v = 0.09) { g.noise(t, 0.045, { v, a: 0.001, hp: 7000, dry: 1, pri: 0 }); },
  clap(g, t, v = 0.3) { g.noise(t, 0.14, { v, a: 0.012, bp: 1500, q: 1.2, dry: 1, pri: 0 }); },
  snap(g, t, v = 0.22) { g.noise(t, 0.06, { v, a: 0.001, bp: 2300, q: 3, pri: 0 }); },
  wood(g, t, v = 0.2, m = 84) { g.osc(t, [hz(m), hz(m) * 0.93, 0.04], 0.07, { w: 'triangle', v, a: 0.001, dry: 1, pri: 0 }); },
  tick(g, t, v = 0.12) { g.osc(t, [1900, 1500, 0.03], 0.04, { w: 'triangle', v, a: 0.001, dry: 1, pri: 1 }); },
  cym(g, t, v = 0.16) { g.noise(t, 1.1, { v, a: 0.002, hp: 5200, dry: 1, pri: 1 }); },
  tom(g, t, v = 0.4, m = 45) { g.osc(t, [hz(m) * 1.6, hz(m), 0.07], 0.22, { v, dry: 1, pri: 1 }); },
};
