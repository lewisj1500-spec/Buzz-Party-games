// GameAudio: everything you hear on the TV, synthesised live. Never throws, and stays quiet (but remembers the music) until unlock().
//
//   audio.unlock()                       call on any key press or tap
//   audio.sfx(name, {player, pitch, vol, delay, n, dur, down})
//        player: seat look 0-11 or a player object · pitch: ratio, 1.5 = a fifth up · vol: 1 = normal · delay: seconds
//        n: how many blips/syllables (points, chat) · dur: seconds (drumroll) · down: slide whistle falls
//   audio.music(bed, {key, tense, level, restart})     null stops
//        key: semitones up, stings follow it · tense: last-seconds layer of 'think' · level 0-3: 'finale' layers (default: one more every 16 s)
//   audio.tune(notes, {bpm, voice, key, vol}) → {stop(), done, secs}     the bed is silent meanwhile; done also resolves when there is no sound
//   audio.load(url) → clip · audio.speak(clip) → stop()     the host's recordings, voice/*.mp3
//   audio.duck(true|false) · audio.pause(true|false) · audio.setVolume(music, fx) 0-1 · audio.ready · audio.onstate = (ready) => …
import { parse } from './score.js';
import { Synth, INST } from './synth.js';
import { SFX, BUZZERS, SFX_NAMES } from './sfx.js';
import { bed, BED_NAMES } from './beds.js';
import { CROWDS } from './crowd.js';
export { SFX_NAMES, BED_NAMES };
export const TUNE_VOICES = ['piano', 'organ', 'brass', 'strings', 'flute', 'reed', 'chime', 'pluck'];
const TUNE_VOL = { piano: 0.4, organ: 0.36, brass: 0.34, strings: 0.32, flute: 0.5, reed: 0.4, chime: 0.5, pluck: 0.55 };

const G = typeof window === 'undefined' ? globalThis : window, warned = {};
const warn = (m) => { if (!warned[m]) { warned[m] = 1; console.warn('audio: ' + m); } };
const dB = (d) => Math.pow(10, d / 20), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
const TV = /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|Android TV|GoogleTV|VIDAA|NetCast/i;
const ride = (faders, v, t, tau) => faders.forEach((g) => g.gain.setTargetAtTime(v, t, tau));
const wall = () => (G.performance ? performance.now() : Date.now()) / 1000;

/** Plays a list of timed events through one group; can halt and pick up again where it was. */
class Seq {
  constructor(a, o) { Object.assign(this, { a, n: 0, pos: 0, rolling: false, over: false }, o); }
  roll(now) { this.g = this.group(now); this.t0 = now + 0.05 - this.pos; this.rolling = true; }
  halt(now, tau) {
    if (!this.rolling) return; this.rolling = false; this.pos = Math.max(0, now - this.t0); this.g.kill(now, tau);
    while (this.n > 0 && this.when(this.n - 1) + (this.tail ? this.tail(this.n - 1) - 0.08 : 0) >= this.pos) this.n--;
    if (this.tail && this.when(this.n) < this.pos) this.pos = this.when(this.n); // a tune takes the interrupted note again
  }
  /** Schedule everything due before `now + look`. */
  run(now, look) {
    for (let guard = 0; guard < 4000; guard++) {
      const x = this.when(this.n); if (x === null) { if (now - this.t0 >= this.secs) this.finish(); return; }
      const t = this.t0 + x; if (t > now + look) return;
      if (t < now - 0.25) { this.t0 = now + 0.02 - x; continue; } // we were held up (sleeping tab): carry on from here, never play catch-up
      this.play(this.g, Math.max(t, now + 0.003), this.n); this.n++;
    }
  }
  finish() { if (this.over) return; this.over = true; if (this.g) this.g.running = false; if (this.end) this.end(); }
}

export class GameAudio {
  /** opts.ctx: use this context (tests) · opts.lite: force lite mode on or off */
  constructor(opts = {}) {
    this.opts = opts; this.want = null; this.wantOpts = {}; this.seq = null; this._tune = null; this.key = 0; this.paused = false; this.ducked = false; this.vol = [1, 1]; this.recent = []; this._miniN = 0; this._last = 0; this._was = false;
    const nav = G.navigator || {}; this.lite = opts.lite === undefined ? (nav.hardwareConcurrency || 4) <= 2 || TV.test(nav.userAgent || '') : !!opts.lite;
    if (G.document && document.addEventListener) document.addEventListener('visibilitychange', () => { if (!this.ctx) return; if (!document.hidden) this._resume(); this._tick(); });
  }
  get ready() { return !!this.ctx && (this.ctx.state === 'running' || !!this.opts.ctx); }

  // ---- context and mixer ----
  _boot() {
    if (this.ctx || this.dead) return !!this.ctx;
    const C = G.AudioContext || G.webkitAudioContext; if (!C && !this.opts.ctx) { this.dead = true; return false; }
    try {
      let c = this.opts.ctx; if (!c) { try { c = new C({ latencyHint: this.lite ? 'balanced' : 'interactive' }); } catch (e) { c = new C(); } }
      const gain = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
      const trim = gain(0.7, c.destination), lim = c.createDynamicsCompressor(), B = this.bus = {};
      lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12; lim.connect(trim);
      B.master = gain(0.8, lim); B.fxVol = gain(1, B.master); B.musicVol = gain(1, B.master);
      // Three faders in a row: host speech, big effects, tunes. Doubled so that the reverb (which the drums skip) dips too.
      B.sendM = gain(0.18); const wd = gain(1, B.sendM), ws = gain(1, wd), wh = gain(1, ws), md = gain(1, B.musicVol), ms = gain(1, md), mh = gain(1, ms);
      B.duck = [md, wd]; B.side = [ms, ws]; B.hold = [mh, wh];
      B.music = gain(1, mh); B.music.connect(wh); B.drums = gain(1, mh); B.sfx = gain(1, B.fxVol); B.sfxDry = gain(1, B.fxVol); B.tuneDuck = gain(1, B.fxVol); B.tune = gain(1, B.tuneDuck);
      if (!this.lite) { const rev = c.createConvolver(); rev.buffer = this._room(c); rev.connect(B.master); B.sendM.connect(rev); B.sendF = gain(0.18, rev); B.sfx.connect(B.sendF); B.tuneDuck.connect(B.sendF); }
      this.ctx = c; this.S = new Synth(c, this.lite); this._levels(0);
      c.onstatechange = () => this._tick();
    } catch (e) { warn('no sound: ' + e.message); this.dead = true; this.ctx = null; return false; }
    if (this.ctx.state === 'running') this._tick();
    return true;
  }
  _room(c) { // 1.4 s of darkening noise
    const n = Math.floor(c.sampleRate * 1.4), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate; y += (0.75 * Math.exp(-2.2 * t) + 0.05) * (Math.random() * 2 - 1 - y); d[i] = y * Math.exp(-6.9 * t / 1.4) * Math.min(1, t / 0.01); } }
    return b;
  }
  _resume() { if (this.ctx && this.ctx.state !== 'running' && this.ctx.resume && !this.opts.ctx) { const p = this.ctx.resume(); if (p && p.then) p.then(() => this._tick(), () => {}); } }
  unlock() {
    if (!this._boot()) return; if (this.ready) return;
    try { const s = this.ctx.createBufferSource(); s.buffer = this.ctx.createBuffer(1, 1, 22050); s.connect(this.ctx.destination); s.start(0); } catch (e) { /* only a nudge for old iOS */ }
    this._resume();
  }
  _levels(tau = 0.03) {
    if (!this.ctx) return; const t = this.ctx.currentTime, B = this.bus, set = (g, v, k) => { if (k) g.gain.setTargetAtTime(v, t, k); else g.gain.value = v; };
    set(B.musicVol, this.vol[0] * this.vol[0], tau); set(B.fxVol, this.vol[1] * this.vol[1], tau);
    set(B.sendM, 0.18 * this.vol[0] * this.vol[0], tau); if (B.sendF) set(B.sendF, 0.18 * this.vol[1] * this.vol[1], tau);
  }
  setVolume(music, fx) { this.vol = [clamp(num(music, this.vol[0]), 0, 1), clamp(num(fx, this.vol[1]), 0, 1)]; this._levels(); }
  duck(on) {
    on = !!on; if (on === this.ducked) return; this.ducked = on; if (!this.ctx) return; const t = this.ctx.currentTime, k = on ? 0.06 : 0.35;
    ride(this.bus.duck, on ? 0.3 : 1, t, k); this.bus.tuneDuck.gain.setTargetAtTime(on ? 0.45 : 1, t, k);
  }

  // ---- scheduler ----
  _look() { return this.opts.look || (G.document && document.hidden ? 2.6 : this.lite ? 0.3 : 0.13); } // hidden tabs only get one timer a second
  _tick() {
    const live = this.ready, w = wall(), dt = Math.min(5, w - (this._last || w)); this._last = w;
    if (live !== this._was) { this._was = live; if (live) this._warm(); if (this.onstate) try { this.onstate(live); } catch (e) { console.error(e); } }
    const seqs = [this.seq, this._tune].filter((s) => s && !s.over);
    if (live) {
      const now = this.ctx.currentTime;
      if (!this.paused) for (const s of seqs) { if (!s.rolling) { while (s.when(s.n) !== null && s.when(s.n) < s.pos) s.n++; s.roll(now); } s.run(now, this._look()); }
      this.S.sweep(now);
    } else if (this._tune && !this._tune.over && !this.paused) { // silent, but the round still gets its timing
      const s = this._tune; if (s.rolling) s.halt(this.ctx.currentTime, 0.03); s.pos += dt; if (s.pos >= s.secs) s.finish();
    }
    const busy = seqs.length || (live && (this.S.groups.length || this.S.live.length));
    if (busy && !this._timer) this._timer = setInterval(() => this._tick(), this.lite ? 70 : 30);
    if (!busy && this._timer) { clearInterval(this._timer); this._timer = 0; this._last = 0; }
  }
  _warm() { // draw the crowd noises while nothing much is happening
    if (this._warmed || this.opts.ctx) return; this._warmed = true; let i = 0;
    const next = () => { if (i < CROWDS.length) { this.S.crowd(CROWDS[i++]); setTimeout(next, 700); } }; setTimeout(next, 1500);
  }

  // ---- music ----
  music(name, o = {}) {
    o = o || {}; if (name === undefined || name === false || name === '') name = null;
    if (name !== null && BED_NAMES.indexOf(name) < 0) { warn(`no music called "${name}"`); return; }
    if (name === 'tense') { name = 'think'; o = Object.assign({}, o, { tense: true, key: num(o.key, this.want === 'think' ? this.key : 0) }); }
    const cur = this.seq && !this.seq.over ? this.seq : null, st = cur && cur.st, key = clamp(Math.round(num(o.key, 0)), -11, 11);
    if (name === 'mini') { if (cur && /^mini/.test(this.want || '') && !o.restart) name = this.want; else name = 'mini' + (this._miniN++ % 2 + 1); }
    if (cur && this.want === name && cur.b.loop && !o.restart && !(st.tense && !o.tense)) { this.key = st.key = key; st.tense = !!o.tense; if (o.level !== undefined) st.level = o.level; return; }
    this.want = name; this.key = name ? key : 0;
    if (cur) { cur.over = true; if (cur.rolling) cur.halt(this.ctx.currentTime, name ? 0.12 : 0.22); }
    this.seq = null; if (!name || !this._boot()) return;
    const b = bed(name), N = b.ev.length, s = { key, tense: !!o.tense, level: o.level, loop: 0 };
    this.seq = new Seq(this, { b, st: s, secs: b.len,
      when: (n) => (n < 0 || (!b.loop && n >= N) ? null : Math.floor(n / N) * b.len + b.ev[n % N].t),
      play: (g, t, n) => { const e = b.ev[n % N]; s.loop = Math.floor(n / N); if (!e.when || e.when(s)) e.f(g, t, s); },
      group: (t) => this.S.group({ out: this.bus.music, dry: this.bus.drums, t, music: true, vol: dB(b.db), running: true, pump: !this.lite }) });
    this._tick();
  }
  pause(on) {
    on = !!on; if (on === this.paused) return; this.paused = on;
    if (on && this.ready) for (const s of [this.seq, this._tune]) if (s && !s.over) s.halt(this.ctx.currentTime, 0.04);
    this._last = 0; this._tick();
  }

  // ---- effects ----
  sfx(name, o = {}) {
    const d = SFX.hasOwnProperty(name) && SFX[name]; if (!d) { warn(`no sound called "${name}"`); return; }
    if (!this._boot() || !this.ready) return; o = o || {};
    const S = this.S, t = this.ctx.currentTime + 0.004 + Math.max(0, num(o.delay, 0)), pl = o.player && typeof o.player === 'object' ? o.player.look : o.player;
    const i = typeof pl === 'number' && pl >= 0 ? Math.floor(pl) % 12 : undefined;
    // Twelve phones locking in at once should not be twelve times as loud.
    this.recent = this.recent.filter((r) => r.t > t - 0.2 && r.t < t + 30); const same = this.recent.filter((r) => r.name === name && Math.abs(r.t - t) < 0.16);
    if (same.length >= 3 || same.some((r) => Math.abs(r.t - t) < 0.03 && (r.i === i || i === undefined))) return; this.recent.push({ name, t, i });
    const g = S.group({ out: this.bus.sfx, dry: this.bus.sfxDry, t, vol: dB(d[0]) * clamp(num(o.vol, 1), 0, 2) / (1 + same.length * 0.35), keep: !!d[1].keep });
    const p = clamp(num(o.pitch, 1), 0.25, 4), x = { p, k: Math.pow(2, this.key / 12), i, n: num(o.n, 0), dur: clamp(num(o.dur, 0), 0, 8), down: !!o.down };
    x.buzzer = (at, v) => { const b = BUZZERS[i === undefined ? 0 : i], q = S.group({ out: g.a, t: at, vol: dB(b[0]) * v }); b[1](q, at, p); g.end = Math.max(g.end, q.end); };
    try { d[2](g, t, x); } catch (e) { warn(name + ': ' + e.message); }
    if (d[1].duck) { const l = d[1].long && x.dur ? x.dur : d[1].duck; ride(this.bus.side, 0.42, t, 0.012); ride(this.bus.side, 1, t + l, 0.16); }
    this._tick();
  }

  // ---- the host's recordings ----
  /** → decoded clip, or null when it can't be had */
  load(url) {
    if (!this._boot() || !G.fetch) return Promise.resolve(null);
    return fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => new Promise((res, rej) => this.ctx.decodeAudioData(b, res, rej))).catch((e) => { warn(url + ': ' + (e && e.message)); return null; });
  }
  /** play a loaded clip now → a function that cuts it short, or null when there is no sound */
  speak(buf) {
    if (!this._boot() || !this.ready || this.paused) return null; const c = this.ctx, g = c.createGain(), s = c.createBufferSource(); s.buffer = buf; g.gain.value = 1.15; s.connect(g); g.connect(this.bus.fxVol);
    if (this.bus.sendF) { const w = c.createGain(); w.gain.value = 0.35; g.connect(w); w.connect(this.bus.sendF); } // a little of the room
    s.onended = () => g.disconnect(); s.start();
    return () => { const t = c.currentTime; g.gain.setTargetAtTime(0, t, 0.025); try { s.stop(t + 0.15); } catch (e) { /* already over */ } };
  }

  // ---- name that tune ----
  tune(notes, o = {}) {
    if (this._tune && !this._tune.over) this._stopTune(this._tune);
    if (typeof notes === 'string') { try { notes = parse(notes).notes; } catch (e) { warn(e.message); notes = []; } }
    const q = 60 / clamp(num(o.bpm, 120), 20, 400), voice = TUNE_VOICES.indexOf(o.voice) < 0 ? 'piano' : o.voice, key = num(o.key, 0), v = TUNE_VOL[voice]; let at = 0; const ev = [];
    for (const [m, beats] of notes || []) { if (m) ev.push([at, m + key, beats * q]); at += beats * q; }
    let done; const promise = new Promise((r) => { done = r; });
    const s = this._tune = new Seq(this, { secs: at, when: (n) => (n >= 0 && n < ev.length ? ev[n][0] : null), tail: (n) => ev[n][2], end: () => { this._holdBed(false); done(); },
      play: (g, t, n) => INST[voice](g, t, ev[n][1], Math.max(0.06, ev[n][2] * 0.93), v),
      group: (t) => this.S.group({ out: this.bus.tune, t, vol: clamp(num(o.vol, 1), 0, 2), running: true, keep: true }) });
    this._boot(); this._holdBed(true); this._last = 0; if (ev.length) this._tick(); else s.finish();
    return { stop: () => this._stopTune(s), done: promise, secs: at };
  }
  _stopTune(s) { if (s.over) return; if (s.rolling) s.halt(this.ctx.currentTime, 0.05); s.finish(); }
  _holdBed(on) { if (this.ctx) ride(this.bus.hold, on ? 0 : 1, this.ctx.currentTime, on ? 0.08 : 0.3); }
}
