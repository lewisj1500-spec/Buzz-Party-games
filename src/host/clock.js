// Game clock. Everything timed in the show runs on this so that Pause really pauses.
import { now } from '../shared/util.js';
export class AbortError extends Error { constructor() { super('aborted'); this.name = 'AbortError'; } }

export class Clock {
  constructor() { this.pausedAt = 0; this.lost = 0; this.timers = new Set(); this.rafs = new Set(); this._loop = this._loop.bind(this); this._id = 0; }
  get paused() { return !!this.pausedAt; }
  /** game time in ms; frozen while paused */
  t() { return (this.pausedAt || now()) - this.lost; }
  /** convert a wall time (shared by phones) to game time */
  toGame(wall) { return wall - this.lost; }
  pause() { if (this.pausedAt) return; this.pausedAt = now(); for (const x of this.timers) clearTimeout(x.h); }
  resume() {
    if (!this.pausedAt) return;
    this.lost += now() - this.pausedAt; this.pausedAt = 0;
    for (const x of this.timers) this._arm(x);
  }
  _arm(x) { clearTimeout(x.h); x.h = setTimeout(() => { if (this.t() < x.at - 1) return this._arm(x); this.timers.delete(x); x.fn(); }, Math.max(0, x.at - this.t())); }
  after(ms, fn) { const x = { at: this.t() + ms, fn }; this.timers.add(x); if (!this.paused) this._arm(x); return () => { clearTimeout(x.h); this.timers.delete(x); }; }
  wait(ms, signal) {
    return new Promise((res, rej) => {
      if (signal && signal.aborted) return rej(new AbortError());
      const stop = () => { off(); rej(new AbortError()); };
      const off = this.after(ms, () => { if (signal) signal.removeEventListener('abort', stop); res(); });
      if (signal) signal.addEventListener('abort', stop, { once: true });
    });
  }
  /** fn(dt seconds, t ms since start). Return false to stop. Returns a cancel function. */
  raf(fn, signal) {
    const x = { fn, last: this.t(), t0: this.t() };
    const off = () => this.rafs.delete(x);
    this.rafs.add(x);
    if (signal) signal.addEventListener('abort', off, { once: true });
    if (!this._id) this._id = requestAnimationFrame(this._loop);
    return off;
  }
  _loop() {
    const t = this.t();
    if (!this.paused) for (const x of [...this.rafs]) {
      const dt = Math.min(0.1, (t - x.last) / 1000); x.last = t;
      try { if (x.fn(dt, t - x.t0) === false) this.rafs.delete(x); } catch (e) { console.error(e); this.rafs.delete(x); }
    }
    this._id = this.rafs.size ? requestAnimationFrame(this._loop) : 0;
  }
}
