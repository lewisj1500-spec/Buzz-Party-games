// GameAudio: everything you hear on the TV. Recorded beds and effects (assets/audio, built by src/audio/make) with the old synthesiser behind them
// for when a file cannot be had. Never throws, and stays quiet (but remembers the music) until unlock(). The catalogue is docs/SOUND.md.
//
//   audio.unlock()                       call on any key press or tap
//   audio.sfx(name, {player, pitch, vol, delay, n, dur, down})
//        player: seat look 0-11 or a player object · pitch: ratio, 1.5 = a fifth up · vol: 1 = normal · delay: seconds
//        n: how many blips (points) · dur: seconds (drumroll, applause) · down: slide and whistle fall
//   audio.music(bed, {key, tense, level, side, restart})     null stops
//        then: the bed that takes over by itself where a sting lands · go: carry on where this bed was left the last time, not from its first bar
//        level 0-3: layers · side -1 to 1 ('duel': 1 = the runners are ahead) · key: semitones up · tense: last-seconds layer of 'think'
//   audio.end('win' | 'lose') → seconds  the running bed's own ending, on its next beat · audio.hush(true|false)  sudden silence
//   audio.place('studio'|'day'|'dusk'|'night'|'water'|'ravine'|'hollow'|'store'|null, {vol})  what the room sounds like, very low
//   audio.loop('buzz', {vol, pitch}) → {set({vol, pitch}), stop()}   vol and pitch 0-1
//   audio.loop('nest', {vol, pitch, left, near, pan})   the nest that counts down: pitch 0-1 is the time gone, evenly; left the seconds still to go (knocks on every half second from 5, every quarter from 2)
//   audio.flight('jungle'|'studio') → {open(), stop()}   the run through the leaves, held until open() (flight.js) · audio.knows(name)  is there such a sound or loop
//   audio.cue('chase', {short}) → {hit('joke' | 'sign'), stop()}   the music of the scene that opens a jungle game (cue.js); music(bed) takes over from it on a beat. preload(['cue-chase']) has it ready
//   audio.touch(name, {player, vol, pan})   one monkey touches another: a sound of the paws or none, never a warning
//   audio.preload([beds]) · audio.speech(true|false)  the host starts, ends (duck() is the same)
//   audio.tune(notes, {bpm, voice, key, vol}) → {stop(), done, secs}     the bed is silent meanwhile; done also resolves when there is no sound
//   audio.load(url) → clip, with clip.lips (lips.js) · audio.speak(clip | [{ clip, gap }, …]) → voice     the host's recordings, voice/vic/*.mp3. speak() ducks by itself
//        voice: { secs, at(), lips, level(), stop() }   at(): seconds heard so far. pause() holds it and goes on where it was
//   audio.pause(true|false) · audio.setVolume(music, fx) 0-1 · audio.ready · audio.onstate = (ready) => …
import { parse } from './score.js';
import { Synth, INST } from './synth.js';
import { SFX, BUZZERS, SFX_NAMES as SYNTH_SFX } from './sfx.js';
import { bed, BED_NAMES as SYNTH_BEDS } from './beds.js';
import { CROWDS } from './crowd.js';
import { lipsOf, join, read } from './lips.js';
import { Library, Deck, Place, TRACKS, FX, PLACES as ROOMS, filesOf } from './deck.js';
import { JUNGLE } from './jungle.js';
import { TRAIL, NEARBY } from './trail.js';
import { MOUTHS } from './mouths.js';
import { Flight, TF } from './flight.js';
import { monkeyOf, whoOf } from '../shared/brand.js';
import { Cue, CUES, TUNE_TO } from './cue.js';
import { get } from '../shared/fetch.js';
/** other names for the same recording; the jungle's own names (jungle.js) fall back on these while their file is not there */
const ALIAS = { chat: 'select', slide: 'slideup', monkey: 'chatter', wheeltick: 'peg', wheelland: 'wheelstop',
  footstone: 'stepstone', footearth: 'step', footwood: 'stepstone', footwet: 'step', skid: 'slip', leap: 'swoosh', land: 'thump', lunge: 'swoosh', thwack: 'hit', clash: 'hit', bonk: 'hit', trip: 'thump', squash: 'splat', jab: 'stung',
  splish: 'bubble', plunge: 'splash', toss: 'swoosh', fling: 'swoosh', fruitland: 'splat', fruithit: 'splat', paintslap: 'splat', painthit: 'splat', grab: 'pickup', snatch: 'steal', spill: 'drop', stash: 'bank',
  flyby: 'stung', pass: 'hit', nestburst: 'burst', catstir: 'growl', catwake: 'growl', catpounce: 'roar', catsettle: 'snore', creak: 'twig', swing: 'whoosh', rustle: 'twig', rumble: 'crash', crumble: 'crash',
  count: 'tick', go: 'gong', phew: 'swoosh', fallin: 'swoosh', comeback: 'pop', dud: 'tock', out: 'gong', lasttwo: 'rollhit', lastlife: 'gong', caught: 'growl', victory: 'triumph',
  leavesin: 'whoosh', brush: 'swoosh', bough: 'whoosh', runstep: 'step', lift: 'whoosh', nestknock: 'tock', take: 'pickup', swipe: 'steal', tray: 'bank', tumble: 'drop', palms: 'tap', shh: 'swoosh', gulp: 'tap', snigger: 'chatter', boop: 'tap',
  quarrel: 'chatter', huff: 'sulk', titter: 'chatter', gasped: 'effort', squeal: 'ouch', grumble: 'sulk', ha: 'triumph', raspberry: 'effort', whistling: 'tap', snooze: 'snore', tailtug: 'swoosh', earflick: 'tap', slapfight: 'tap', shoving: 'step', scuffle: 'swoosh', bananagrab: 'pickup', leaftoss: 'swoosh', handstand: 'step', saluting: 'tap', pawtap: 'tap', pat: 'tap', plump: 'step' };
/** in the jungle these old names mean its own recording of the same thing */
const WILD = { step: 'footearth', stepstone: 'footstone', slip: 'skid', splash: 'plunge', pickup: 'grab', steal: 'snatch', bank: 'stash', drop: 'spill', stung: 'jab', burst: 'nestburst', growl: 'catstir', roar: 'catwake', hit: 'thwack', thump: 'land', splat: 'paintslap', buzz: 'swarm', fling: 'toss' };
/** and in these places a verb has a sound of its own */
const LOCAL = { store: { grab: 'take', snatch: 'swipe', stash: 'tray', spill: 'tumble' } };
/** what is heard there now and then: name, seconds between two, how loud */
const LIVE = { hollow: ['creak', 7, 18, 0.32] };
/** breath and bare feet: the big monkeys lower, the small ones higher. One number each, in the order of their files */
const SIZE = { lunge: 1, phew: 1, fallin: 1, leap: 1, palms: 1, shh: 1, gulp: 1, snigger: 1, quarrel: 1, chatter: 1, grumble: 1, huff: 1, titter: 1, gasped: 1, squeal: 1, ha: 1, raspberry: 1, snooze: 1, effort: 1, ouch: 1, triumph: 1, sulk: 1 }, BUILD = [0.97, 0.88, 1.14, 0.94, 0.91, 1.04, 1, 1.08, 0.85, 1.11, 0.9, 1.06], build = (p) => (p === undefined || p === null ? 1 : BUILD[monkeyOf(typeof p === 'object' ? whoOf(p) : whoOf(null, +p || 0))]);
const JF = 'sfx-jungle', MF = 'sfx-mouths', OWN = Object.assign({}, JUNGLE, TRAIL, MOUTHS), fileOf = (n) => (MOUTHS[n] ? MF : TRAIL[n] ? TF : JF), PLACES = Object.assign({}, ROOMS, NEARBY), CROWDED = 8, NOTES = { whistling: 1, grab: 1, snatch: 1, stash: 1, count: 1, go: 1, out: 1, lasttwo: 1, victory: 1 };
/** what a place answers: seconds, darkness (0 to 1), first echoes, how much */
const ECHO = { day: [0.55, 0.5, 2, 0.2], ravine: [1.3, 0.75, 4, 0.3], water: [0.7, 0.35, 1, 0.14], dusk: [0.4, 0.8, 0, 0.14], night: [0.9, 0.85, 2, 0.2], hollow: [0.8, 0.75, 2, 0.17], store: [0.35, 0.5, 1, 0.09] };
const strip = (n) => n.replace(/\d$/, ''), PER = {}; Object.keys(FX).forEach((n) => { if (/\d$/.test(n)) PER[strip(n)] = (PER[strip(n)] || 0) + 1; });
export const SFX_NAMES = [...new Set([...SYNTH_SFX, ...Object.keys(FX).map(strip), ...Object.keys(ALIAS)])].filter((n) => !/loop$/.test(n));
export const BED_NAMES = [...new Set([...SYNTH_BEDS, ...Object.keys(TRACKS).filter((n) => n.indexOf('-') < 0)])];
export const PLACE_NAMES = ['studio', ...Object.keys(PLACES).filter((n) => n !== 'murmur')];
/** what the synthesiser plays when a recording cannot be had */
const BACK = { hornets: 'mini1', heist: 'mini2', creep: 'quiet', sink: 'think', duel: 'finale', wheel: 'buzzwait', titles: 'sting', outro: 'sting', tojungle: 'sting', tostudio: 'sting', roundintro: 'sting', credits: 'scores' };
const FXBACK = { hit: 'step', pickup: 'pop', bank: 'points', slip: 'swoosh', growl: 'snore', roar: 'crash', burst: 'crash', stung: 'squeak', twig: 'tock', drop: 'step', thump: 'step', whoosh: 'swoosh', rise: 'swoosh', splash: 'splat', gasp: 'aww', ooh: 'aww', chuckle: 'laugh', applausebig: 'applause', applausesmall: 'applause', lockin: 'gong', roundin: 'reveal', wheelstop: 'gong', wheelspin: 'swoosh', passage: 'swoosh', gate: 'drumroll', chatter: 'squeak', triumph: 'squeak', ouch: 'squeak', effort: 'step', sulk: 'aww', slideup: 'slide', slidedown: 'slide' };
/** follow the key of the bed */
const TUNED = { right: 1, wrong: 1, reveal: 1, points: 1, winner: 1, lock: 1, timeup: 1 }, RISE = [0, 2, 4, 7, 9, 12, 14, 16];
/** small sounds that may come thick and fast get out of their own way */
const LEAD = 0.45;
export const TUNE_VOICES = ['piano', 'organ', 'brass', 'strings', 'flute', 'reed', 'chime', 'pluck'];
const TUNE_VOL = { piano: 0.4, organ: 0.36, brass: 0.34, strings: 0.32, flute: 0.5, reed: 0.4, chime: 0.5, pluck: 0.55 };

const G = typeof window === 'undefined' ? globalThis : window, warned = {};
const warn = (m) => { if (!warned[m]) { warned[m] = 1; console.warn('audio: ' + m); } };
const dB = (d) => Math.pow(10, d / 20), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
const TV = /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|Android TV|GoogleTV|VIDAA|NetCast/i;
const ride = (faders, v, t, tau) => faders.forEach((g) => g.gain.setTargetAtTime(v, t, tau));
const wall = () => (G.performance ? performance.now() : Date.now()) / 1000;

const VOICE = -17.5; // comes out at -16 LUFS
/** gated loudness of a recording, LUFS (BS.1770 with one filter instead of two; good to a decibel) */
function loudness(buf) {
  if (buf._lufs !== undefined) return buf._lufs; const x = buf.getChannelData(0), W = Math.floor(buf.sampleRate * 0.1), k = Math.exp(-2 * Math.PI * 700 / buf.sampleRate), p = []; let lo = 0;
  for (let i = 0; i + W <= x.length; i += W) { let e = 0; for (let j = i; j < i + W; j++) { const v = x[j]; lo = v + (lo - v) * k; const y = v + 0.45 * (v - lo); e += y * y; } p.push(e / W); }
  const m = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0), a = p.filter((v) => v > 1e-7), g = m(a) / 10; return (buf._lufs = -0.7 + 10 * Math.log10(m(a.filter((v) => v > g)) + 1e-9) + (buf.numberOfChannels > 1 ? 3 : 0));
}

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
    this.opts = opts; this.want = null; this.wantOpts = {}; this.seq = null; this._tune = null; this.key = 0; this.paused = false; this.ducked = false; this.vol = [1, 1]; this.recent = []; this._miniN = 0; this._last = 0; this._was = false; this.talk = 0; this.loops = []; this.here = null; this._leadT = 0; this.voices = []; this._had = {}; this._dipped = {}; this.way = null; this._soon = 0;
    const nav = G.navigator || {}; this.lite = opts.lite === undefined ? (nav.hardwareConcurrency || 4) <= 2 || TV.test(nav.userAgent || '') : !!opts.lite;
    this.lib = opts.lib || new Library(this.lite, opts.base);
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
      const trim = gain(0.73, c.destination), lim = c.createDynamicsCompressor(), B = this.bus = {};
      lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12; lim.connect(trim);
      B.master = gain(1, lim); B.fxVol = gain(1, B.master);
      B.dip = c.createBiquadFilter(); B.dip.type = 'peaking'; B.dip.frequency.value = 2000; B.dip.Q.value = 0.5; B.dip.gain.value = 0; B.dip.connect(B.master); B.musicVol = gain(1, B.dip); // the hole the voice sits in
      // Three faders in a row: host speech, big effects, tunes. Doubled so that the reverb (which the drums skip) dips too.
      B.sendM = gain(0.18); const wd = gain(1, B.sendM), ws = gain(1, wd), wh = gain(1, ws), md = gain(1, B.musicVol), ms = gain(1, md), mh = gain(1, ms);
      B.hit = gain(1, md); /* accents of a scene: they step back for the host, not for the bang they belong to */ B.duck = [md, wd]; B.side = [ms, ws]; B.hold = [mh, wh];
      B.hush = gain(1, mh); B.deck = gain(1, B.hush); const old = gain(0.77, B.hush), oldw = gain(0.77, wh); B.music = gain(1, old); B.music.connect(oldw); B.drums = gain(1, old);
      B.leads = gain(1, B.fxVol); B.under = gain(1, B.fxVol); B.small = gain(1, B.under); B.crowd = gain(1, B.under); B.place = gain(1, B.under); B.voice = gain(1, B.fxVol); B.sfx = gain(0.77, B.fxVol); B.sfxDry = gain(0.77, B.fxVol); B.tuneDuck = gain(0.77, B.fxVol); B.tune = gain(1, B.tuneDuck);
      if (!this.lite) { const rev = c.createConvolver(); rev.buffer = this._room(c); rev.connect(B.master); B.sendM.connect(rev); B.sendF = gain(0.18, rev); B.sfx.connect(B.sendF); B.tuneDuck.connect(B.sendF); }
      this.ctx = c; this.S = new Synth(c, this.lite); this.lib.on = !!c.decodeAudioData && this.lib.able && !this.opts.synth; this._levels(0);
      c.onstatechange = () => this._tick();
    } catch (e) { warn('no sound: ' + e.message); this.dead = true; this.ctx = null; return false; }
    if (this.ctx.state === 'running') this._tick();
    return true;
  }
  /** the air of an arena, one channel: a few first echoes off what stands there, then noise that gets darker */
  _air(name) {
    if (this.lite || this._airs === name) return; this._airs = name; const c = this.ctx, B = this.bus, e = ECHO[name]; if (B.air) { const old = B.air, out = B.airOut; B.air = B.airOut = null; setTimeout(() => { old.disconnect(); out.disconnect(); }, 2500); } if (!e) return;
    const [secs, dark, taps, vol] = e, n = Math.floor(c.sampleRate * secs), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), k = 0.75 - 0.6 * dark; let y = 0, sum = 0;
    for (let i = 0; i < n; i++) { const t = i / n; y += k * (1 - 0.7 * t) * (Math.random() * 2 - 1 - y); d[i] = y * Math.pow(10, -3 * t) * Math.min(1, i / (0.012 * c.sampleRate)); }
    for (let q = 0; q < taps; q++) { const at = Math.floor((0.031 + 0.043 * q + 0.011 * q * q) * c.sampleRate); for (let i = 0; i < 90 && at + i < n; i++) d[at + i] += Math.sin(i / 90 * Math.PI) * 0.35 * Math.pow(0.62, q); }
    for (let i = 0; i < n; i++) sum += d[i] * d[i]; const g = 1 / Math.sqrt(sum); for (let i = 0; i < n; i++) d[i] *= g;
    const v = c.createConvolver(); v.normalize = false; v.buffer = b; B.airOut = c.createGain(); B.airOut.gain.value = vol; v.connect(B.airOut); B.airOut.connect(B.under); B.air = v;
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
  /** The host starts or stops talking: music about 10 dB down and a dent where speech lives, quickly; back up slowly, after a breath. */
  speech(on) { this.ducked = !!on; this._duck(); }
  duck(on) { this.speech(on); }
  _duck() {
    const on = this.ducked || this.talk > 0; if (on === this._down) return; this._down = on; if (!this.ctx) return; const t = this.ctx.currentTime + (on ? 0 : 0.22), k = on ? 0.045 : 0.42, B = this.bus;
    const go = (p, v) => { p.cancelScheduledValues(this.ctx.currentTime); p.setTargetAtTime(v, t, k); };
    B.duck.forEach((g) => go(g.gain, on ? 0.36 : 1)); go(B.dip.gain, on ? -5 : 0); go(B.under.gain, on ? 0.5 : 1); go(B.leads.gain, on ? 0.7 : 1); go(B.tuneDuck.gain, on ? 0.35 : 0.77);
  }
  /** a silence with an edge: the cat stirs. Everything musical stops dead and comes back softly */
  hush(on) { on = !!on; if (on === !!this._hushed || !this._boot()) return; this._hushed = on; const g = this.bus.hush.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(on ? 0 : 1, t, on ? 0.03 : 0.5); }

  // ---- scheduler ----
  _look() { return this.opts.look || (G.document && document.hidden ? 2.6 : this.lite ? 0.3 : 0.13); } // hidden tabs only get one timer a second
  _tick() {
    const live = this.ready, w = wall(), dt = Math.min(5, w - (this._last || w)); this._last = w;
    if (live !== this._was) { this._was = live; if (live) this._warm(); if (this.onstate) try { this.onstate(live); } catch (e) { console.error(e); } }
    const seqs = [this.seq, this._tune].filter((s) => s && !s.over);
    if (live) {
      const now = this.ctx.currentTime;
      if (!this.paused) for (const s of seqs) { if (!s.rolling) { while (s.when(s.n) !== null && s.when(s.n) < s.pos) s.n++; s.roll(now); } s.run(now, this._look()); }
      this.S.sweep(now); if (!this.paused && this.here) { this.here.run(now); this._live(now); } if (this.way && !this.paused) this.way.run(now, this._look()); this._late(now); const c = this.seq; if (!this.paused && c && c.st && c.st.then && !c.over && c.rolling && !this._wait && c.place(now) > c.T.beat - 0.6) { const next = c.st.then; c.st.then = null; this.music(next, { go: true }); }
    } else if (this._tune && !this._tune.over && !this.paused) { // silent, but the round still gets its timing
      const s = this._tune; if (s.rolling) s.halt(this.ctx.currentTime, 0.03); s.pos += dt; if (s.pos >= s.secs) s.finish();
    }
    const busy = seqs.length || this.here || this.way || this._wait || (live && (this.S.groups.length || this.S.live.length));
    if (busy && !this._timer) this._timer = setInterval(() => this._tick(), this.lite ? 70 : 30);
    if (!busy && this._timer) { clearInterval(this._timer); this._timer = 0; this._last = 0; }
  }
  /** once there is sound: the effects first, then the bytes of all the beds, one after another */
  _warm() {
    if (this._warmed) return; this._warmed = true; if (!this.lib.on || this.opts.ctx) return; const no = () => {}, L = this.lib, c = this.ctx;
    const rest = Object.keys(TRACKS).reduce((a, n) => a.concat(filesOf(n)), []); let i = 0; const next = () => { if (i < rest.length) L.bytes(rest[i++], true).then(next, next); };
    L.bytes('sfx', true).then(() => L.load(c, ['sfx'])).then(() => L.bytes('crowd', true)).then(() => L.load(c, ['crowd'])).then(() => L.bytes(TF, true).then(() => L.load(c, [TF])).catch(no)).then(() => L.bytes(MF, true).then(() => L.load(c, [MF])).catch(no)).then(() => L.bytes(JF, true).catch(no)).then(() => { next(); next(); }, no);
  }
  /** have these beds ready to start at once */
  preload(names) { const f = [].concat(names || []).reduce((a, n) => a.concat(/^cue-/.test(n) && CUES[n.slice(4)] ? [n] : filesOf(n === 'tense' ? 'think' : n)), []); if (this.ctx && this.lib.on) this.lib.load(this.ctx, f).catch(() => {}); else if (this.lib.able) f.forEach((x) => this.lib.bytes(x).catch(() => {})); }

  // ---- music ----
  music(name, o = {}) {
    o = o || {}; if (name === undefined || name === false || name === '') name = null;
    if (name !== null && BED_NAMES.indexOf(name) < 0) { warn(`no music called "${name}"`); return; }
    if (this._ending && name === null && this.seq && !this.seq.over) return; this._ending = false; // an ending rings out
    if (name === 'tense') { name = 'think'; o = Object.assign({}, o, { tense: true, key: num(o.key, this.want === 'think' ? this.key : 0) }); }
    const cur = this.seq && !this.seq.over ? this.seq : null, st = cur && cur.st, key = clamp(Math.round(num(o.key, 0)), -11, 11);
    if (name === 'mini') { if (cur && /^mini/.test(this.want || '') && !o.restart) name = this.want; else name = 'mini' + (this._miniN++ % 2 + 1); }
    const lv = o.level === undefined && o.tense ? 3 : o.level;
    if (this._wait && this._wait.name === name && !o.restart) { Object.assign(this._wait.st, { key, tense: !!o.tense, side: num(o.side, 0) }, lv === undefined ? {} : { level: lv }); return; }
    if (cur && this.want === name && cur.b.loop && !o.restart && !(st.tense && !o.tense && !cur.recorded)) { this.key = st.key = key; if (cur.recorded && st.tense && !o.tense && lv === undefined) st.level = undefined; st.tense = !!o.tense; if (lv !== undefined) st.level = lv; if (o.side !== undefined) st.side = num(o.side, 0); return; }
    this.want = name; this.key = name ? key : 0; this.hush(false);
    this._wait = null; const on = this._boot(), T = name && TRACKS[name], s0 = { key, tense: !!o.tense, level: lv, side: num(o.side, 0), go: !!o.go, then: o.then || null }; if (o.then) this.preload(o.then);
    if (T && !this.ctx && this.lib.able) this.preload(name);
    if (T && on && this.lib.on && filesOf(name).every((f) => !(this.lib.bad[f] > 1))) {
      if (this.lib.has(filesOf(name))) this._swap(name, s0); else { this._wait = { name, st: s0, t: wall() }; this.lib.load(this.ctx, filesOf(name)).then(() => this._tick(), () => this._tick()); this._tick(); }
      return;
    }
    this._cut(name ? 0.12 : 0.22); if (!name || !on) return; this._synth(name, s0);
  }
  _cut(tau, t) { const c = this.seq; this.seq = null; if (!c || c.over) return; c.over = true; if (c.rolling) c.halt(this.ctx.currentTime, tau, t); if (c.recorded && c.b.loop) (this._left = this._left || {})[c.name] = c.pos; }
  /** From one bed to the next on a beat. A sting that is about to land hands over exactly where it lands */
  _swap(name, st, o = {}) {
    const now = this.ctx.currentTime, c = this.seq && !this.seq.over ? this.seq : null; let at = now + 0.03, tau = 0.12; if (c && c.over === false && c.rolling && c.recorded && !this.paused) {
      if (c.b.loop) { const b = c.beat(now + 0.03, 1); if (b - now < 0.75) at = b; tau = o.tau || 0.16; } else { const left = c.T.beat - c.place(now); if (left > 0.03 && left < 1.6) { at = now + left; tau = 0.5; } else if (left <= 0.03) tau = 0.5; } }
    this._cut(tau, at); const d = new Deck(this.lib, name, this.bus.deck, st); d.at = at; const was = st.go && d.b.loop && this._left && this._left[name]; if (was) { const bar = d.T.q * d.T.meter; d.pos = Math.ceil(was / bar - 0.25) * bar % d.T.len; } const pre = TRACKS[name + '-intro']; if (pre) { d.pre = new Deck(this.lib, name + '-intro', this.bus.deck, { key: st.key }); d.pre.at = at; d.pre.roll(now); d.at = at + pre.beat / d.pre.seg.r; }
    this.seq = d; this.lib.touch(name, [name]); this._tick();
    if (d.b.loop && TRACKS[name + '-win']) setTimeout(() => { if (this.seq === d) this.preload([name + '-win', name + '-lose']); }, this.opts.ctx ? 0 : 1200);
    return at;
  }
  /** a bed we are waiting for: here now, or too late and the synthesiser steps in. The old bed goes on until then */
  _late(now) {
    const w = this._wait; if (!w || this.paused) return; const f = filesOf(w.name);
    if (this.lib.has(f)) { this._wait = null; this._swap(w.name, w.st); } else if (f.some((x) => this.lib.bad[x]) || wall() - w.t > 4) { this._wait = null; this._cut(0.2); this._synth(w.name, w.st); }
  }
  /** the scene before a jungle game, from its first frame. Until the file is there the way-music goes on, and then it joins where the picture is */
  cue(id, o) {
    const none = { hit() {}, stop() {} }; if (!CUES[id]) { warn(`no cue called "${id}"`); return none; } if (!this._boot() || !this.lib.on) return none;
    const d = new Cue(this, id, o || {}), f = d.file, want = (this.want = f); this.key = 0; this._wait = null; this._ending = false; this.hush(false); if (CUES[id].bed === 'mini1') this._miniN += this._miniN % 2; // the bed after it is the one it was made for
    const go = () => { if (this.want !== want || d.over || (this.seq && this.seq === d)) return; this._cut(0.25); this.seq = d; this._tick(); }; if (this.lib.buf[f]) go(); else this.lib.load(this.ctx, [f]).then(go, () => {});
    return { hit: (w) => { try { d.hit(w); } catch (e) { warn('cue: ' + e.message); } }, stop: () => { if (d.over || this.want !== want) return; d.dead = true; this.want = null; if (this.seq === d) this._cut(0.12); else { d.over = true; this._cut(0.3); } } };
  }
  /** the bed that is playing, finished off in its own key. → seconds until the last chord has landed and rung */
  end(how) {
    const c = this.seq, name = this.want + '-' + (how === 'lose' ? 'lose' : 'win'); this._wait = null;
    if (!c || c.over || !c.recorded || !c.b.loop || !TRACKS[name] || !this.lib.has(filesOf(name)) || !this.ready) { this.music(null); return 0; }
    this.hush(false); const at = this._swap(name, { key: Math.round(12 * Math.log2(c.seg ? c.seg.r : 1)) }, { tau: 0.05 }); this.want = null; this._ending = true; return at - this.ctx.currentTime + TRACKS[name].len;
  }
  /** the old way: notes played live */
  _synth(name, s0) {
    if (SYNTH_BEDS.indexOf(name) < 0) name = BACK[name] || 'quiet'; if (name === 'mini') name = 'mini1';
    const o = s0, key = s0.key, b = bed(name), N = b.ev.length, s = { key, tense: !!o.tense, level: o.level, loop: 0 };
    this.seq = new Seq(this, { b, st: s, secs: b.len,
      when: (n) => (n < 0 || (!b.loop && n >= N) ? null : Math.floor(n / N) * b.len + b.ev[n % N].t),
      play: (g, t, n) => { const e = b.ev[n % N]; s.loop = Math.floor(n / N); if (!e.when || e.when(s)) e.f(g, t, s); },
      group: (t) => this.S.group({ out: this.bus.music, dry: this.bus.drums, t, music: true, vol: dB(b.db), running: true, pump: !this.lite }) });
    this._tick();
  }
  pause(on) {
    on = !!on; if (on === this.paused) return; this.paused = on;
    if (on && this.ready) { for (const s of [this.seq, this._tune]) if (s && !s.over) s.halt(this.ctx.currentTime, 0.04); if (this.here) this.here.halt(this.ctx.currentTime, 0.1); }
    if (this.said && this.ready) this.said.hold(on); this.loops.forEach((l) => l.set()); if (!on && this.seq && this.seq.recorded) this.seq.soft = this.seq.b.loop ? 0.25 : 0.05;
    this._last = 0; this._tick();
  }

  // ---- effects ----
  /** a jungle game is on: the ambience says so, and without one the bed */
  get wild() { return this.here ? this.here.name !== 'murmur' : !!(this.want && TRACKS[this.want + '-win'] && ['sink', 'duel'].indexOf(this.want) < 0); }
  touch(name, o) { const n = name === 'tap' ? 'pawtap' : name; if (OWN[n]) this.sfx(n, o); }
  sfx(name, o = {}) {
    if (name === 'monkey') name = 'chatter';
    if (name === 'roundin' && this.seq && this.seq.part === 'sign') return; // the cue of the scene has just hit on that, in its own key
    if (SFX_NAMES.indexOf(name) < 0) { warn(`no sound called "${name}"`); return; }
    if (!this._boot() || !this.ready) return; o = o || {};
    try {
      const at = this.here && this.here.name, w = OWN[name] ? name : this.wild ? (name === 'splat' && at === 'water' ? 'fruitland' : WILD[name]) : null;
      if (this.lib.on) for (const n of [LOCAL[at] && LOCAL[at][w], w]) if (OWN[n]) { if (this.lib.buf[fileOf(n)]) { this._wild(n, o); return; } this.lib.load(this.ctx, [fileOf(n)]).catch(() => {}); }
      const id = this._pick(name, o); if (id === '-') return; if (id) this._play(id, name, o); else this._old(name, o);
    } catch (e) { warn(name + ': ' + e.message); } // a sound must never end a round
  }
  /** which recording: this player's own, or the plain one. Null when it is not there (yet) */
  _pick(name, o) {
    if (!this.lib.on || !this.lib.buf.sfx) return null; let n = name === 'slide' && o.down ? 'slidedown' : name === 'whistle' && o.down ? 'swoosh' : ALIAS[name] || name; const pl = o.player && typeof o.player === 'object' ? o.player.look : o.player;
    if (PER[n]) n += (typeof pl === 'number' && pl >= 0 ? Math.floor(pl) : Math.floor(Math.random() * PER[n])) % PER[n];
    return FX[n] && this.lib.buf[FX[n][0]] ? n : null;
  }
  /** One of the jungle's own effects. Never the same take twice running, a little higher or lower and louder or softer every time; how far the music steps back goes with how big it is */
  _wild(n, o) {
    const c = this.ctx, B = this.bus, [duck, dip, pri, gap, takes] = OWN[n], t = c.currentTime + 0.004 + Math.max(0, num(o.delay, 0)), vol = clamp(num(o.vol, 1), 0, 2), was = this._had[n] || { t: [], k: -1 }, near = was.t.filter((x) => Math.abs(x - t) < 0.16).length;
    if (near >= 3 || was.t.some((x) => Math.abs(x - t) < gap)) return; let k = Math.floor(Math.random() * (takes.length - (was.k < 0 ? 0 : 1))); if (was.k >= 0 && k >= was.k) k++;
    const [at, len, g] = takes[k], loose = pri ? 0.05 : 0.11, p = clamp(num(o.pitch, 1), 0.25, 4) * (1 + (Math.random() - 0.5) * (NOTES[n] ? 0.008 : loose * 2)) * (SIZE[n] ? build(o.player) : 1) * (n === 'whistling' && this.seq && TUNE_TO[this.seq.id] !== undefined ? Math.pow(2, TUNE_TO[this.seq.id] / 12) : 1), v = dB(g + (Math.random() - 0.5) * (pri > 2 ? 1.6 : 3)) * vol / (1 + near * 0.35), pan = num(o.pan, 0);
    const s = this._shot(fileOf(n), t, at, len, p, v, pri > 2 ? B.leads : B.small, 0, 0, { pri: pri + vol * 0.5, pan, air: !OWN[n][5] }); if (!s) return;
    this._had[n] = { t: was.t.filter((x) => Math.abs(x - t) < 1).concat(t), k }; if (!duck || vol < 0.2) return; const f = Math.min(1, vol);
    this._lower('music', B.side, dB(dip * f), t, duck); if (pri > 2) this._lower('small', [B.small], dB(dip * 0.6 * f), t, duck);
  }
  /** as _dip, but a small one does not lift a deeper one that is still on */
  _lower(key, gs, v, t, secs) { const d = this._dipped[key]; if (d && d.end > t && d.v < v) return; this._dipped[key] = { v, end: t + secs }; this._dip(gs, v, t, secs); }
  /** room for one more? Eight at once are enough for any pair of ears: the least important goes, and of equals the oldest */
  _space(pri, t) {
    const V = this.voices = this.voices.filter((x) => x.end > t); if (V.length < CROWDED) return true; let low = V[0]; for (const x of V) if (x.pri - (t - x.t) < low.pri - (t - low.t)) low = x;
    if (low.pri - (t - low.t) > pri) return false; this.voices = V.filter((x) => x !== low); low.g.gain.cancelScheduledValues(t); low.g.gain.setTargetAtTime(0, t, 0.012); try { low.src.stop(t + 0.08); } catch (e) { /* over */ } return true;
  }
  _play(id, name, o) {
    const c = this.ctx, B = this.bus, [file, duck, takes] = FX[id], t = c.currentTime + 0.004 + Math.max(0, num(o.delay, 0)), pl = o.player && typeof o.player === 'object' ? o.player.look : o.player, i = typeof pl === 'number' && pl >= 0 ? Math.floor(pl) : undefined, crowd = file === 'crowd';
    // The same thing from five players at once is not five times as loud, and a sound that keeps coming sinks back.
    this.recent = this.recent.filter((r) => r.t > t - 1.6 && r.t < t + 30); const same = this.recent.filter((r) => r.name === name && Math.abs(r.t - t) < 0.16), lately = this.recent.filter((r) => r.name === name && r.t <= t).length;
    if (same.length >= 3 || same.some((r) => Math.abs(r.t - t) < 0.03 && (r.i === i || i === undefined))) return; this.recent.push({ name, t, i });
    let k = this._turn = ((this._turn || 0) + 1 + Math.floor(Math.random() * 2)) % 60; k %= takes.length; const [at, len, g] = takes[k], p = clamp(num(o.pitch, 1), 0.25, 4) * (TUNED[id] ? Math.pow(2, this.key / 12) : 1), v = dB(g) * clamp(num(o.vol, 1), 0, 2) / (1 + same.length * 0.35) * (duck ? 1 : Math.max(0.5, 1 - 0.07 * Math.max(0, lately - 2)));
    const loose = duck || crowd || TUNED[id] ? 1 : 1 + (Math.random() - 0.5) * 0.05, out = crowd ? B.crowd : duck ? B.leads : B.small, one = (when, rate, off, secs, gain, up, down) => this._shot(file, when, at + off, secs, rate, gain, out, up, down); let s, secs = len / p;
    if (id === 'points') { const n = Math.max(1, Math.min(8, Math.round(num(o.n, 6)))); for (let q = 0; q < n; q++) one(t + q * 0.062, p * Math.pow(2, RISE[q] / 12), 0, len, v * (q === n - 1 ? 1.1 : 0.7)); return; }
    if (id === 'lock' && i !== undefined) { one(t, p * Math.pow(2, [0, 2, 4, 7, 9][i % 5] / 12), 0, len, v); return; }
    if (id === 'drumroll') { const d = clamp(num(o.dur, 1.8), 0.3, 8), r = Math.min(p, 1) * Math.min(1, 4 / d); secs = d + 0.5; s = one(t, r, Math.max(0, len - d * r), d * r, v, 0.05); const q = FX.rollhit; this._shot(q[0], t + d, q[2][0][0], q[2][0][1], 1, dB(q[2][0][2]) * clamp(num(o.vol, 1), 0, 2), out); }
    else if (crowd && /^applause/.test(id)) { // it swells, holds and dies, each time from another place in the recording
      const d = clamp(num(o.dur, len * 0.62), 0.8, len), r = p * (0.96 + Math.random() * 0.08); secs = d; s = one(t, r, Math.random() * (len - d) * 0.7, d * r, v, 0.12, Math.min(2.4, d * 0.6));
    } else if (crowd) s = one(t, p * (0.97 + Math.random() * 0.06), 0, len, v);
    else { s = one(t, p * loose, 0, len, v); if (name === 'whistle' && o.down && s) { s.src.playbackRate.setValueAtTime(p * 1.15, t); s.src.playbackRate.linearRampToValueAtTime(p * 0.55, t + 0.5); } }
    if (name === 'join' && i !== undefined) { const q = FX['buzz' + i % 5]; this._shot(q[0], t + 0.24, q[2][0][0], q[2][0][1], 1, dB(q[2][0][2]) * 0.45, B.small); }
    if (duck && s) { // one leading sound at a time: the one before it steps back, small sounds and the music too
      const was = this._lead, hold = Math.min(num(id === 'drumroll' ? o.dur : 0, 0) || duck, secs); if (was && was.end > t && was.name !== name) was.g.gain.setTargetAtTime(was.v * 0.35, t, 0.04); this._lead = { name, g: s.g, v, end: t + Math.min(secs, hold + 0.3) }; this._dip([this.bus.small], LEAD, t, hold); this._dip(this.bus.side, 0.5, t, hold);
    }
  }
  _dip(gs, v, t, secs) { gs.forEach((g) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, 0.012); g.gain.setTargetAtTime(1, t + secs, 0.18); }); }
  /** one piece of a file of sounds. at, secs: in the recording */
  _shot(file, t, at, secs, rate, gain, out, up, down, w) {
    if (w && !this._space(w.pri, t)) return null; const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), end = t + secs / rate; s.buffer = this.lib.buf[file]; s.playbackRate.value = rate; if (up) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + up); } else g.gain.value = gain;
    if (down) { g.gain.setValueAtTime(gain, end - down); g.gain.setTargetAtTime(0, end - down, down / 4.5); } let last = g; s.connect(g);
    if (w && w.pan && c.createStereoPanner) { last = c.createStereoPanner(); const q = last.pan, side = clamp(w.pan, -1, 1) * (w.wide || 0.6); q.value = side; if (w.from !== undefined) { q.setValueAtTime(w.from, t); q.linearRampToValueAtTime(side, end); } g.connect(last); } last.connect(out); if (w && this.bus.air) last.connect(this.bus.air);
    s.start(t, Math.max(0, at + (this.lib.off[file] || 0)), secs); s.onended = () => { g.disconnect(); if (last !== g) last.disconnect(); }; if (w || (file === 'sfx' && this.wild)) this.voices.push({ src: s, g, pri: w ? w.pri : 4, t, end }); return { src: s, g };
  }
  _old(name, o) {
    if (!SFX[name]) name = ALIAS[name] || name; if (!SFX[name]) name = FXBACK[name] || 'pop'; const d = SFX[name];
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

  /** is there a sound, or a loop, of this name */
  knows(name) { return name === 'nest' || SFX_NAMES.indexOf(name) >= 0 || !!(FX[name + 'loop'] || OWN[name + 'loop']); }
  /** The run through the leaves, until open(). While its file is not there: the old rush of leaves, once */
  flight(to) {
    const none = { open() {}, stop() {} }; if (!this._boot() || !this.ready) return none; if (this.way) this.way.stop();
    try { if (!this.lib.on || !this.lib.buf[TF]) { if (this.lib.on) this.lib.load(this.ctx, [TF]).catch(() => {}); this.sfx('passage'); this.sfx('swoosh'); return none; } this.way = new Flight(this, to); this._tick(); return this.way; } catch (e) { warn('flight: ' + e.message); this.way = null; return none; }
  }
  /** a creak in the hollow tree: played live, so that it never comes round again */
  _live(now) { const l = LIVE[this.here.name]; if (!l) return; if (this._soon && now >= this._soon && this.lib.buf[fileOf(l[0])]) this._wild(l[0], { vol: l[3], pan: Math.random() * 2 - 1, pitch: 0.75 + Math.random() * 0.2 }); if (!this._soon || now >= this._soon) this._soon = now + l[1] + Math.random() * (l[2] - l[1]); }
  /** The nest that counts down. It climbs seven semitones and six decibels, evenly with `pitch` (the time gone, 0 to 1), so half way up is half the time. In the last two seconds the hum turns into a flutter close by, and what knocks inside the paper knocks twice as fast */
  _nest(o) {
    const st = { vol: 0.5, pitch: 0, near: 1, pan: 0 }; let old = null, L = null, left, mark = 99, was = 99, dead = false;
    const me = { set: (n) => {
      if (dead) return; if (n) { for (const k in st) st[k] = clamp(num(n[k], st[k]), k === 'pan' ? -1 : 0, 1); left = num(n.left, undefined); } if (!this.ready) return; const c = this.ctx, t = c.currentTime, u = st.pitch, B = this.lib.buf[TF];
      if (!L && !old && !B) { if (this.lib.on) this.lib.load(c, [TF]).catch(() => {}); old = GameAudio.prototype.loop.call(this, 'buzz', { vol: 0 }); } if (old) { old.set({ vol: 2 * st.vol * (0.22 + 0.6 * u * u), pitch: u * u, near: st.near }); return; }
      if (!L) {
        const out = c.createGain(), low = this.lite ? null : c.createBiquadFilter(), pan = this.lite || !c.createStereoPanner ? null : c.createStereoPanner(); if (low) { low.type = 'lowpass'; low.Q.value = 0.4; low.frequency.value = 2200; low.connect(out); } if (pan) { out.connect(pan); pan.connect(this.bus.small); } else out.connect(this.bus.small);
        const one = (k) => { const [at, len, g] = TRAIL[k][4][0], o0 = at + (this.lib.off[TF] || 0), s = c.createBufferSource(), v = c.createGain(); s.buffer = B; s.loop = true; s.loopStart = o0; s.loopEnd = o0 + len; v.gain.value = 0; s.connect(v); v.connect(low || out); s.start(t, o0 + Math.random() * len); return { s, v, g: dB(g) }; }; L = { calm: one('nestloop'), wild: one('nestwildloop'), out, low, pan };
      }
      const hot = left === undefined ? u > 0.88 : left <= 2, v = this.paused ? 0 : (this.lite ? 1.5 : 2) * st.vol * dB(6 * u - 3) * (0.35 + 0.65 * st.near), to = (p, x, k) => p.setTargetAtTime(x, t, k);
      for (const x of [L.calm, L.wild]) to(x.s.playbackRate, 0.95 * Math.pow(2, 7 * u / 12), 0.05); to(L.calm.v.gain, L.calm.g * v * (hot ? 0.4 : 1), 0.06); to(L.wild.v.gain, hot ? L.wild.g * v : 0, 0.05); if (L.low) to(L.low.frequency, (2200 + 4500 * u) * (0.35 + 0.65 * st.near), 0.08); if (L.pan) to(L.pan.pan, st.pan * 0.6, 0.08);
      if (left === undefined || !v) { mark = was = 99; return; } if (left > was + 0.2) mark = 99; was = left; // somebody was given a little more time: the knocks follow
      const q = left > 2.1 ? 0.5 : 0.25, m = Math.floor((left - 1e-4) / q) * q; if (left < 5.15 && m > 0 && m <= 5 && m < mark - 0.01 && left - m < 0.13) { mark = m; this._wild('nestknock', { delay: left - m, vol: st.vol * (m > 2 ? 1.1 + 0.1 * (5 - m) : 1.45) * (0.5 + 0.5 * st.near), pan: st.pan, pitch: 0.9 + 0.25 * u }); }
    }, stop: () => { if (dead) return; dead = true; this.loops = this.loops.filter((l) => l !== me); if (old) old.stop(); if (L) { const t = this.ctx.currentTime, x = L; x.out.gain.setTargetAtTime(0, t, 0.05); x.calm.s.stop(t + 0.4); x.wild.s.stop(t + 0.4); x.wild.s.onended = () => (x.pan || x.out).disconnect(); } } };
    this.loops.push(me); me.set(o); return me;
  }

  /** A sound that goes on until you stop it. vol 0-1; pitch 0-1 is how angry it is; near 0-1 how close (far away is duller). Safe to call before there is sound */
  loop(name, o = {}) {
    if (name === 'nest') return this._nest(o || {}); const f = FX[name + 'loop'], own = OWN[name + 'loop'] ? name : WILD[name]; if (!f && !own) { warn(`no loop called "${name}"`); return { set() {}, stop() {} }; } const st = { vol: num(o.vol, 0.5), pitch: num(o.pitch, 0), near: 1 }; let s = null, v = null, low = null, gain = 0, dead = false;
    const me = { set: (n) => {
      if (dead) return; if (n) for (const k in st) st[k] = clamp(num(n[k], st[k]), 0, 1); if (!this.ready) return; const c = this.ctx, t = c.currentTime;
      if (!s) {
        const F = own && fileOf(own + 'loop'), w = own && this.lib.buf[F] && (OWN[name + 'loop'] || this.wild) ? OWN[own + 'loop'][4] : null, file = w ? F : f && f[0]; if (own && !w && this.lib.on) this.lib.load(c, [F]).catch(() => {}); if (!file || !this.lib.buf[file]) return; const [at, len, g] = (w || f[2])[0], o0 = at + (this.lib.off[file] || 0); gain = dB(g);
        s = c.createBufferSource(); v = c.createGain(); v.gain.value = 0; s.buffer = this.lib.buf[file]; s.loop = true; s.loopStart = o0; s.loopEnd = o0 + len; if (!this.lite) { low = c.createBiquadFilter(); low.type = 'lowpass'; low.Q.value = 0.4; low.frequency.value = 16000; s.connect(low); low.connect(v); } else s.connect(v); v.connect(this.bus.small); s.start(t, o0 + Math.random() * len);
      }
      v.gain.setTargetAtTime(this.paused ? 0 : gain * st.vol * (1 + 0.4 * st.pitch) * (0.35 + 0.65 * st.near), t, 0.08); s.playbackRate.setTargetAtTime(0.82 + 0.6 * st.pitch, t, 0.1); if (low) low.frequency.setTargetAtTime(700 * Math.pow(23, st.near), t, 0.1);
    }, stop: () => { if (dead) return; dead = true; this.loops = this.loops.filter((l) => l !== me); if (s) { const t = this.ctx.currentTime, q = v; q.gain.cancelScheduledValues(t); q.gain.setTargetAtTime(0, t, 0.07); s.stop(t + 0.5); s.onended = () => q.disconnect(); } } };
    this.loops.push(me); me.set(o); return me;
  }
  /** What the room sounds like: the audience settling in the studio, or a piece of jungle. It never repeats. vol: 1 = normal (0.4 = holding their breath) */
  place(name, o = {}) {
    if (name && PLACE_NAMES.indexOf(name) < 0) { warn(`no place called "${name}"`); return; } if (!this._boot()) return; const f = name === 'studio' ? 'murmur' : name || null; this._air(f); this._soon = 0; if (f && f !== 'murmur') { if (this.lib.on) this.lib.load(this.ctx, [JF]).catch(() => {}); } else if (this.lite && f) delete this.lib.buf[JF]; const v = f ? dB(PLACES[f]) * clamp(num(o && o.vol, 1), 0, 2) : 0, t = this.ctx.currentTime;
    if (this.here && this.here.name === f) { this.here.volume(v, t); return; } if (this.here) { this.here.over = true; this.here.halt(t, 0.5); this.here = null; }
    if (!f || !this.lib.on) return; this.here = new Place(this.lib, f, this.bus.place); this.here.vol = v; this.lib.load(this.ctx, ['amb-' + f]).then(() => this._tick(), () => {}); this._tick();
  }

  // ---- the host's recordings ----
  /** → decoded clip, or null when it can't be had */
  load(url) {
    if (!this._boot() || !G.fetch) return Promise.resolve(null);
    return get(url).then((b) => new Promise((res, rej) => this.ctx.decodeAudioData(b, res, rej))).then((buf) => { buf.lips = lipsOf(buf); loudness(buf); return buf; }).catch((e) => { warn(url + ': ' + (e && e.message)); return null; });
  }
  /**
   * play loaded clips now, one after the other → what is being heard, or null when there is no sound. Every clip comes out equally loud, and the music makes room by itself.
   * parts: one clip, or [{ clip, gap: seconds of nothing in front of it, counted from the last sound before to the first sound in it }]
   */
  speak(parts) {
    if (!this._boot() || !this.ready || this.paused) return null; const c = this.ctx, list = Array.isArray(parts) ? parts : [{ clip: parts }], AIR = 0.05, KEEP = 0.12; let end = 0;
    const cut = list.map((p, i) => { const L = p.clip.lips || (p.clip.lips = lipsOf(p.clip)), from = Math.max(0, L.head - AIR), to = i < list.length - 1 ? Math.min(p.clip.duration, L.n / L.rate - L.tail + KEEP) : p.clip.duration, at = i ? Math.max(0, end + (p.gap || 0) - (L.head - from)) : 0; end = at + (to - from) - (i < list.length - 1 ? to - (L.n / L.rate - L.tail) : 0); return { clip: p.clip, lips: L, from, at, secs: to - from, gain: dB(clamp(VOICE - loudness(p.clip), -12, 12)) }; });
    const secs = Math.max(...cut.map((x) => x.at + x.secs)), lips = join(cut, secs), lag = () => num(c.outputLatency, 0) || num(c.baseLatency, 0); let on = false, over = false, t0 = 0, held = 0, live = [];
    const talks = (x) => { if (x !== on) { on = x; this.talk += x ? 1 : -1; this._duck(); } }, done = () => { if (over) return; over = true; held = secs; talks(false); if (this.said === voice) this.said = null; };
    const go = (from) => { t0 = c.currentTime + 0.01 - from; talks(true); live = cut.filter((x) => x.at + x.secs > from + 0.02).map((x) => { const g = c.createGain(), s = c.createBufferSource(), into = Math.max(0, from - x.at); s.buffer = x.clip; g.gain.value = x.gain; s.connect(g); g.connect(this.bus.voice); s.start(t0 + x.at + into, x.from + into, x.secs - into); return { s, g }; }); const mine = live, last = live[live.length - 1]; mine.forEach((o) => { o.s.onended = () => { o.g.disconnect(); if (o === last && live === mine && !over) done(); }; }); if (!last) done(); };
    const quiet = () => { const t = c.currentTime; for (const o of live) { o.g.gain.setTargetAtTime(0, t, 0.025); try { o.s.stop(t + 0.15); } catch (e) { /* already over */ } } live = []; };
    const voice = {
      secs, lips, at: () => (over ? secs : live.length ? Math.max(-0.05, Math.min(secs, c.currentTime - t0 - lag())) : held), level: () => read(lips.open, voice.at()),
      stop: () => { if (over) return; quiet(); done(); }, hold: (x) => { if (over) return; if (x) { held = Math.max(0, Math.min(secs, c.currentTime - t0)); quiet(); talks(false); } else go(held); },
    };
    if (this.said) this.said.stop(); this.said = voice; go(0); return voice;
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
