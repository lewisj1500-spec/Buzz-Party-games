// The music of the scene that opens a jungle game: the opening runs with the picture from its first frame, two hits come exactly when they are told to, and what is left goes round quietly until the bed of the game takes over on a beat.
//   const cue = audio.cue('chase', {short}) at the first frame of the scene · cue.hit('joke') · cue.hit('sign') when the board drops · cue.stop() if the scene is cut off before that
// The pieces are assets/audio/cue-*.mp3 (cues.js, written by make/cues.py). audio.js plays a Cue in the place of a bed, so it has the face of a Deck (deck.js).
import { CUES } from './cues.js';
export { CUES };
/** how fast the opening goes at the joke, seconds: the cat opens an eye and there is nothing any more */
const CUT = { creep: 0.018, shove: 0.012, heist: 0.02, chase: 0.1, paint: 0.05, vines: 0.05, hornets: 0.06 };
/** whistling is written in E; this many semitones on it is in the key of the scene (over a minor one, in the major that goes with it) */
export const TUNE_TO = { chase: 3, creep: 1, shove: 1, vines: -4, paint: 3, hornets: 3, heist: -1 };
const PAD = 0.1, dB = (d) => Math.pow(10, d / 20), wall = () => (typeof performance === 'undefined' ? Date.now() : performance.now()) / 1000;

export class Cue {
  constructor(a, id, o) { const C = CUES[id]; Object.assign(this, { a, id, C, file: 'cue-' + id, n: 0, pos: 0, secs: 1e9, rolling: false, over: false, recorded: true, st: { key: 0 }, b: { loop: true }, T: { len: 1e9, beat: 0, q: C.q, meter: 4 }, part: 'open', off: o.short ? C.short : 0, born: wall(), on: {}, hits: [] }); }
  when() { return null; }
  get seg() { return { r: 1 }; }
  /** a piece of the file, from `skip` seconds in. up: how long it takes to be there */
  _one(name, t, skip, out, up) {
    const c = this.a.ctx, b = this.a.lib.buf[this.file], [at, len, g] = this.C[name], o = at + (this.a.lib.off[this.file] || 0), s = c.createBufferSource(), v = c.createGain(), k = dB(g); v.gain.value = 0; v.gain.setValueAtTime(up ? 0 : k, t); if (up) v.gain.linearRampToValueAtTime(k, t + up); s.buffer = b; s.connect(v); v.connect(out); s.onended = () => v.disconnect();
    if (name === 'hold') { if (!b._round) { b._round = true; this._close(b, o, len); } s.loop = true; s.loopStart = o; s.loopEnd = o + len; s.start(t, o + skip); } else s.start(t, o + skip, Math.max(0.05, len - skip)); return { s, v, t, end: t + len - skip };
  }
  /** as in deck.js: coding noise differs a little where the circle closes, so the last 12 ms lean over to what came before the start */
  _close(b, at, len) { const sr = b.sampleRate, a = Math.round(at * sr), e = a + Math.round(len * sr), n = Math.floor(0.012 * sr); if (a < n || e > b.length) return; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 1; i <= n; i++) { const w = 1 - i / n; d[e - i] = d[e - i] * (1 - w) + d[a - i] * w; } } }
  _off(x, tau, t) { if (!x) return; const g = x.v.gain, q = Math.max(t, this.a.ctx.currentTime); g.cancelScheduledValues(q); g.setTargetAtTime(0, q, tau); try { x.s.stop(q + tau * 7 + 0.02); } catch (e) { /* over */ } }
  /** it begins, or goes on after a pause. A file that came late joins where the picture is by now */
  roll(now) {
    this.rolling = true; const t = now + 0.01; if (this.part === 'open') { const p = this.off + (this.had ? this.pos : Math.max(0, wall() - this.born)); if (p < this.C.open[1] - 0.6) { this.on.open = this._one('open', t, p, this.a.bus.deck, p > 0.05 ? 0.06 : 0); this.t0 = t - p; this.had = true; return; } }
    this.had = true; this.part = 'hold'; this._hold(t, 0.4);
  }
  _hold(t, up) { this._off(this.on.hold, 0.05, t); this.on.hold = this._one('hold', t, 0, this.a.bus.deck, up); }
  /** nobody said anything: then it goes round all the same */
  run(now) {
    if (this.part === 'open' && this.on.open && now > this.on.open.end - 0.5) { this.part = 'hold'; this._hold(now + 0.02, 0.5); }
    else if (this.part === 'joke' && now > this.tj + 4) { this.part = 'hold'; this._hold(now + 0.02, 1); }
  }
  hit(what) {
    if (this.over || !this.C) return; const live = this.rolling && this.a.ready && !this.a.paused, t = live ? this.a.ctx.currentTime + 0.004 : 0;
    if (what === 'joke') { if (this.part !== 'open') return; this.part = 'joke'; this.tj = t; if (live) { this._off(this.on.open, CUT[this.id] || 0.05, t); this.on.open = null; if (this.C.joke) this.hits.push(this._one('joke', t, 0, this.a.bus.hit, 0)); } else this.tj = -9; }
    if (what === 'sign') { if (this.part === 'sign') return; this.part = 'sign'; if (!live) return; this._off(this.on.open, 0.05, t); this.on.open = null; for (const h of this.hits) this._off(h, 0.05, t); this.hits = [this._one('sign', t, 0, this.a.bus.hit, 0)]; this._hold(t, 0.25); }
  }
  /** when the next beat is: where the bed of the game may come in */
  beat(now, beats) { const h = this.on.hold, u = this.C.q * beats; return h ? h.t + Math.ceil((now - h.t) / u - 1e-4) * u : now; }
  place() { return 0; }
  /** for good (over is set before) or for a pause. What has just been hit rings on when the next music comes in */
  halt(now, tau, t = now) {
    if (this.part === 'open' && this.t0 !== undefined) this.pos = Math.max(0, now - this.t0 - this.off); this.rolling = false; this._off(this.on.open, tau, t); this._off(this.on.hold, tau, t); this.on = {}; if (this.a.paused || this.dead) { for (const h of this.hits) this._off(h, tau, t); this.hits = []; }
    if (this.over) { const L = this.a.lib, f = this.file; setTimeout(() => { const s = this.a.seq; if (!s || s.file !== f) delete L.buf[f]; }, 6000); }
  }
}
