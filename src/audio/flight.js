// The run through the leaves between the studio and the jungle games, for as long as it takes: leaves close in, somebody runs, and when open() says so the light comes and lets them out.
// Made live from small pieces (trail.js), so it can be held while a slow television is still loading. The picture to it is src/scene/passage.js.
//   const run = audio.flight('jungle' | 'studio') when the leaves begin to close · run.open() 0.1 s before they begin to part · run.stop() if it is broken off (nothing happens once it is open)
import { TRAIL } from './trail.js';
import { FX } from './tracks.js';
export const TF = 'sfx-trail';
const STEP = 0.365, LONG = 14, dB = (d) => Math.pow(10, d / 20), rnd = (a, b) => a + Math.random() * (b - a); // two steps to every rise and fall of the camera; nobody waits longer than LONG

export class Flight {
  constructor(a, to) {
    const c = a.ctx, t = c.currentTime + 0.01; Object.assign(this, { a, home: to === 'studio', t, step: t + 0.28, leaf: t + 0.42, n: 0, side: Math.random() < 0.5 ? 1 : -1, end: t + LONG, over: 0, had: {}, air: [] });
    this.one('leavesin', t, 1, -0.8); this.one('leavesin', t, 1, 0.8); a._lower('music', a.bus.side, dB(-3), t, 0.7);
    const [at, len, g] = TRAIL.airloop[4][0], o = at + (a.lib.off[TF] || 0);
    for (const pan of a.lite ? [0] : [-0.75, 0.75]) { // the air on both sides: the same piece, begun in two places
      const s = c.createBufferSource(), v = c.createGain(); v.gain.value = 0; s.buffer = a.lib.buf[TF]; s.loop = true; s.loopStart = o; s.loopEnd = o + len; let last = v; if (pan && c.createStereoPanner) { last = c.createStereoPanner(); last.pan.value = pan; v.connect(last); } s.connect(v); last.connect(a.bus.small);
      v.gain.setValueAtTime(0, t); v.gain.setTargetAtTime(dB(g) * (pan ? 0.75 : 1), t + 0.15, 0.25); s.playbackRate.value = 0.94; s.start(t, o + (pan > 0 ? 0.5 : 0.05) * len); s.onended = () => last.disconnect(); this.air.push({ s, v, g: dB(g) * (pan ? 0.75 : 1) });
    }
    if (this.home) this._crowd(t + 0.35);
  }
  /** one piece, never the same twice running. from: where it is when it begins; it goes past from there to `pan` */
  one(n, t, vol, pan, from) {
    const a = this.a, [, , pri, , takes] = TRAIL[n]; let k = Math.floor(Math.random() * takes.length); if (k === this.had[n]) k = (k + 1) % takes.length; this.had[n] = k; const [at, len, g] = takes[k];
    a._shot(TF, t, at, len, rnd(0.94, 1.07), dB(g + rnd(-1.2, 1.2)) * vol, a.bus.small, 0, 0, { pri: pri + 1, pan, from, wide: 0.95 });
  }
  /** on the way home there is a room full of people at the end of it: at first only their murmur through the leaves */
  _crowd(t) {
    const a = this.a, c = a.ctx, b = a.lib.buf.crowd, f = FX.applause; if (!b || !f) return; const [at, len, g] = f[2][0], o = at + (a.lib.off.crowd || 0), s = c.createBufferSource(), v = c.createGain(), low = a.lite ? null : c.createBiquadFilter();
    v.gain.value = 0; s.buffer = b; s.loop = true; s.loopStart = o + 1; s.loopEnd = o + len * 0.62; if (low) { low.type = 'lowpass'; low.Q.value = 0.3; low.frequency.setValueAtTime(260, t); s.connect(low); low.connect(v); } else s.connect(v); v.connect(a.bus.crowd);
    v.gain.setValueAtTime(0, t); v.gain.setTargetAtTime(dB(g) * (low ? 0.8 : 0.08), t, 0.5); s.start(t, o + 1); s.onended = () => v.disconnect(); this.people = { s, v, low, g: dB(g) };
  }
  /** called by the clock of audio.js: what comes next, up to `look` seconds ahead */
  run(now, look) {
    if (this.over && now > this.over) { this.a.way = null; return; } if (!this.out && now > this.end) this.stop();
    if (this.step < now - 0.25) this.step = now + 0.02; if (this.leaf < now - 0.25) this.leaf = now + 0.05;
    while (this.step < now + look && this.step < this.end) { const far = this.out ? 1 - 0.6 * (this.step - this.out) / 0.7 : 1; this.one('runstep', this.step + rnd(-0.008, 0.008), far, this.n % 2 ? 0.16 : -0.16); this.n++; if (!this.out) this.a._lower('music', this.a.bus.side, dB(-4), this.step, STEP + 0.3); this.step += STEP; }
    while (this.leaf < now + look && this.leaf < this.end) { // left, right, mostly in turn; now and then something larger
      const big = Math.random() < 0.22; if (Math.random() < 0.82) this.side = -this.side; this.one(big ? 'bough' : 'brush', this.leaf, rnd(0.55, 1.05), this.side * rnd(0.75, 1), this.side * rnd(0.1, 0.4)); this.leaf += (this.a.lite ? 1.5 : 1) * rnd(0.17, 0.36);
    }
  }
  /** the light: air and leaves rise for 0.85 s, then it is all behind them */
  open() {
    if (this.out || this.over) return; const a = this.a, t = a.ctx.currentTime + 0.01, k = this.home ? 0.62 : 0.8; this.out = t; this.end = t + 0.72; this.over = t + 2.4;
    this.one('lift', t, k, -0.7); this.one('lift', t, k, 0.7); a._lower('music', a.bus.side, dB(-3), t, 0.85);
    for (const x of this.air) { x.v.gain.cancelScheduledValues(t); x.v.gain.setTargetAtTime(x.g * 1.7, t, 0.3); x.v.gain.setTargetAtTime(0, t + 0.82, 0.16); x.s.playbackRate.setTargetAtTime(1.3, t, 0.4); x.s.stop(t + 2.2); }
    if (this.people) { const p = this.people, v = p.v.gain; if (p.low) { p.low.frequency.cancelScheduledValues(t); p.low.frequency.setValueAtTime(260, t + 0.1); p.low.frequency.exponentialRampToValueAtTime(9000, t + 1.05); } v.cancelScheduledValues(t); v.setTargetAtTime(p.g * 0.85, t + 0.2, 0.35); v.setTargetAtTime(0, t + 1.25, 0.45); p.s.stop(t + 3.6); }
    const h = a.here; if (h && h.g) { h.g.gain.setTargetAtTime(h.vol * 3, t + 0.35, 0.25); h.g.gain.setTargetAtTime(h.vol, t + 1.6, 1.2); } // the place itself is there with the light, and steps back again
  }
  stop() { if (this.out) return; const t = this.a.ctx.currentTime; this.out = this.end = t; this.over = t + 0.7; for (const x of this.air.concat(this.people || [])) { x.v.gain.cancelScheduledValues(t); x.v.gain.setTargetAtTime(0, t, 0.1); x.s.stop(t + 0.7); } }
}
