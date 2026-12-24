// The recorded side of the sound: files are fetched and decoded when they are wanted, and beds are layers that start together and are faded one by one.
import { TRACKS, FX, PLACES } from './tracks.js';
import { get, later } from '../shared/fetch.js';
export const PAD = 0.1; // loops carry this much of themselves before and after, so a decoder's few extra milliseconds never show
const G = typeof window === 'undefined' ? globalThis : window, dB = (d) => Math.pow(10, d / 20);
const BASE = new URL('../../assets/audio/', import.meta.url).href;
export const filesOf = (name) => (TRACKS[name] ? Object.keys(TRACKS[name].s).map((k) => TRACKS[name].s[k][0]).concat(filesOf(name + '-intro')) : []);

const LOOPS = {}; Object.keys(TRACKS).forEach((n) => { if (TRACKS[n].beats) Object.keys(TRACKS[n].s).forEach((k) => { LOOPS[TRACKS[n].s[k][0]] = TRACKS[n].s[k][1]; }); });
/** Coding noise differs a little between the end of a loop and what comes before its start: bend the last 12 ms into the latter, so the circle closes exactly */
function close(b, len) { const sr = b.sampleRate, a = Math.round(PAD * sr), e = Math.round((PAD + len) * sr), n = Math.floor(0.012 * sr); if (e > b.length) return; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 1; i <= n; i++) { const w = 1 - i / n; d[e - i] = d[e - i] * (1 - w) + d[a - i] * w; if (i < 8) d[e + i - 1] = d[a + i - 1]; } } }

/** Fetches and decodes. Keeps the bytes of everything, and the decoded sound of the last few beds only. */
export class Library {
  constructor(lite, base) { this.lite = lite; this.base = base || BASE; this.raw = {}; this.buf = {}; this.off = {}; this.busy = {}; this.bad = {}; this.used = []; this.budget = lite ? 150 : 300; }
  get able() { return !!G.fetch && !(typeof process !== 'undefined' && !G.document); }
  /** idle: it has time, everything else goes first */
  bytes(f, idle) {
    if (!this.raw[f]) this.raw[f] = (idle ? later : get)(this.base + f + '.mp3').catch((e) => { delete this.raw[f]; this.bad[f] = (this.bad[f] || 0) + 1; throw e; });
    return this.raw[f];
  }
  /** decode at the file's own rate, or a lower one on a weak television: half the memory */
  _decode(c, b, f) {
    const O = G.OfflineAudioContext || G.webkitOfflineAudioContext, want = this.lite ? 24000 : 0; let d = c; if (want && want < c.sampleRate && O) try { d = new O(1, 1, want); } catch (e) { d = c; }
    return new Promise((res, rej) => { const p = d.decodeAudioData(b.slice(0), res, rej); if (p && p.catch) p.catch(rej); });
  }
  has(files) { return files.every((f) => this.buf[f]); }
  load(c, files) {
    return Promise.all(files.map((f) => {
      if (this.buf[f]) return this.buf[f]; if (this.busy[f]) return this.busy[f];
      return (this.busy[f] = this.bytes(f).then((b) => this._decode(c, b, f)).then((b) => { if (LOOPS[f]) close(b, LOOPS[f]); this.buf[f] = b; delete this.busy[f]; if (/^(sfx|crowd|cue)/.test(f)) this._mark(f, b); return b; }, (e) => { delete this.busy[f]; this.bad[f] = (this.bad[f] || 0) + 1; throw e; }));
    }));
  }
  /** the files of effects begin with a tick at 0.02 s: where it lands says how far this decoder is out */
  _mark(f, b) { const d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * 0.09)); let m = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[m])) m = i; this.off[f] = Math.abs(d[m]) > 0.05 ? m / b.sampleRate - 0.02 : 0; }
  /** a bed was used: forget the ones longest ago when there is too much in memory */
  touch(name, keep) {
    this.used = this.used.filter((n) => n !== name); this.used.push(name); const secs = (n) => filesOf(n).reduce((s, f) => s + (this.buf[f] ? this.buf[f].duration : 0), 0); let sum = this.used.reduce((s, n) => s + secs(n), 0);
    for (const n of this.used.slice(0, -2)) { if (sum <= this.budget) break; if (keep.indexOf(n) >= 0) continue; sum -= secs(n); filesOf(n).forEach((f) => delete this.buf[f]); this.used = this.used.filter((x) => x !== n); }
  }
}

const STEPS = [['a', 'm', 'x', 'y'], ['b'], ['c'], ['d']], layer = (k) => STEPS.findIndex((s) => s.indexOf(k) >= 0);
/** beds that climb by themselves when no level is given: one step each time round, up to this */
const CLIMB = { think: 2, finale: 3, sink: 2 };
/** and beds that also get faster */
const PACE = { hornets: [1, 1.05, 1.11, 1.18], stampeder: [1, 1.02, 1.04, 1.07] };
/** how loud each layer is, before the bed's own trim. creep: level 0 is a breath and nothing else */
function weight(name, k, st, lap, T) {
  if (k === 'x' || k === 'y') return dB(1 - 24 * Math.pow(0.5 - 0.5 * Math.max(-1, Math.min(1, (st.side || 0) * (k === 'x' ? 1 : -1))), 1.5));
  if (T.laps && st.level === undefined) return T.laps[lap % T.laps.length][k] || 0;
  const lv = st.level === undefined ? (CLIMB[name] === undefined ? 3 : Math.min(CLIMB[name], lap)) : Math.max(0, Math.min(3, st.level)), n = layer(k);
  if (name === 'creep' && lv < 1 && k === 'a') return 0.55; return n <= Math.floor(lv) ? 1 : 0;
}

/** One bed or sting, playing. Same face as Seq in audio.js: roll, run, halt, over, st. */
export class Deck {
  constructor(lib, name, out, st) { const T = TRACKS[name]; Object.assign(this, { lib, name, out, st, T, n: 0, pos: 0, rolling: false, over: false, at: 0, secs: T.len, b: { loop: !!T.beats }, recorded: true }); this.key = Object.keys(T.s); }
  when() { return null; }
  get rate() { const p = PACE[this.name]; return Math.pow(2, (this.st.key || 0) / 12) * (p ? p[Math.max(0, Math.min(3, Math.floor(this.st.level || 0)))] : 1); }
  place(t) { const s = this.next && t >= this.next.t ? this.next : this.seg; return s.p + (t - s.t) * s.r; }
  /** when the music next reaches a multiple of `beats` */
  beat(now, beats) { const s = this.next || this.seg, t = Math.max(now, s.t), p = s.p + (t - s.t) * s.r, u = this.T.q * beats; return t + (Math.ceil(p / u - 1e-4) * u - p) / s.r; }
  roll(now) {
    const c = this.out.context, t = Math.max(now + 0.03, this.at), T = this.T; this.at = 0; this.rolling = true; this.seg = { t, p: this.pos, r: this.rate }; this.next = null; this.lap = Math.floor(this.pos / T.len); this.set = {};
    this.fade = c.createGain(); this.fade.connect(this.out); const cold = this.pos === 0; this.fade.gain.value = cold && !this.soft ? 1 : 0; if (!cold || this.soft) { this.fade.gain.setValueAtTime(0, t); this.fade.gain.linearRampToValueAtTime(1, t + (this.soft || 0.06)); }
    this.v = this.key.map((k) => {
      const [f, len] = T.s[k], s = c.createBufferSource(), g = c.createGain(), w = weight(this.name, k, this.st, this.lap, T) * dB(T.g); s.buffer = this.lib.buf[f]; s.playbackRate.value = this.seg.r; g.gain.value = w; this.set[k] = w; s.connect(g); g.connect(this.fade);
      if (this.b.loop) { s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + len; s.start(t, PAD + (this.pos % len)); } else s.start(t, this.pos);
      return { k, s, g };
    });
  }
  /** follow the level, the side and the laps; changes land on the next half bar and take a beat */
  run(now, look) {
    const T = this.T; if (this.next && now >= this.next.t) { this.seg = this.next; this.next = null; }
    if (this.pre && this.place(now) > 3) this.pre = null; if (!this.b.loop) { if (this.place(now) >= T.len) this.finish(); return; }
    const half = T.meter / 2, at = this.beat(now + 0.02, this.st.now ? 1 : half), lap = Math.max(0, Math.floor((this.place(at) + 0.01) / T.len)); if (at > now + Math.max(0.15, look)) return;
    for (const v of this.v) { const w = weight(this.name, v.k, this.st, lap, T) * dB(T.g); if (Math.abs(w - this.set[v.k]) < 1e-4) continue; const up = w > this.set[v.k]; this.set[v.k] = w; v.g.gain.setTargetAtTime(w, Math.max(now, at - (up ? 0.04 : 0)), up ? 0.05 : 0.22); }
    const r = this.rate; if (!this.next && Math.abs(r - this.seg.r) > 1e-4) { this.next = { t: at, p: this.place(at), r }; for (const v of this.v) v.s.playbackRate.setValueAtTime(r, at); }
  }
  /** t: from when the fade starts (now, or a beat to come) */
  halt(now, tau, t = now) {
    if (this.pre) { this.pre.halt(now, tau, t); this.pre = null; } if (!this.rolling) return; this.rolling = false; this.pos = Math.max(0, this.place(now)); if (this.b.loop && this.T.laps) this.pos %= this.T.len * this.T.laps.length; const f = this.fade, vs = this.v; this.v = [];
    f.gain.cancelScheduledValues(t); f.gain.setTargetAtTime(0, t, tau); for (const v of vs) { try { v.s.stop(t + tau * 7); } catch (e) { /* never started */ } } vs[0].s.onended = () => f.disconnect();
  }
  finish() { if (this.over) return; this.over = true; if (this.fade) { const f = this.fade; setTimeout(() => f.disconnect(), 200); } if (this.end) this.end(); }
}

/** A place you can hear: random stretches of a recording, laid over one another, so that it never comes round again. */
export class Place {
  constructor(lib, name, out) { Object.assign(this, { lib, name, out, over: false, next: 0, live: [] }); this.up = new Float32Array(24).map((_, i) => Math.sin(i / 23 * Math.PI / 2)); this.down = this.up.slice().reverse(); }
  run(now) {
    const f = 'amb-' + this.name; if (!this.lib.buf[f] || this.over) return; if (!this.g) { this.g = this.out.context.createGain(); this.g.gain.value = 0; this.g.gain.setTargetAtTime(this.vol, now, 1.2); this.g.connect(this.out); }
    if (this.next > now + 1) return; const c = this.out.context, b = this.lib.buf[f], first = !this.next, t = Math.max(now + 0.02, this.next), x = 1.6, len = Math.min(b.duration - 0.3, 5 + Math.random() * 3), s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; g.gain.value = 0; g.gain.setValueCurveAtTime(this.up, t, first ? 0.4 : x); g.gain.setValueCurveAtTime(this.down, t + len - x, x - 0.02); s.connect(g); g.connect(this.g); s.start(t, 0.1 + Math.random() * (b.duration - 0.2 - len), len); s.onended = () => { g.disconnect(); this.live = this.live.filter((y) => y !== s); }; this.live.push(s); this.next = t + len - x;
  }
  volume(v, now) { this.vol = v; if (this.g) this.g.gain.setTargetAtTime(v, now, 0.4); }
  halt(now, tau) { this.next = 0; const g = this.g; if (!g) return; this.g = null; g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0, now, tau); this.live.forEach((s) => { try { s.stop(now + tau * 6); } catch (e) { /* over */ } }); this.live = []; setTimeout(() => g.disconnect(), tau * 7000 + 200); }
}
export { TRACKS, FX, PLACES };
