// The host's performance: takes what director.js decides, waits for the right moment, shows the caption, plays the recording, and tells the picture whom he is talking to. There is no computer voice to fall back on: no recording, caption only.
import { PLAYER_LOOKS } from '../shared/brand.js';
import { LINES, toOf, moodOf } from '../content/lines.js';
import { CLIPS, clipUrl } from '../content/voicepack.js';
import { Director } from './director.js';
import { compose } from '../content/openings.js';

/** the recording of a line is named after its words */
export function clipId(text) { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193); return (h >>> 0).toString(16).padStart(8, '0'); }
const who = (p) => PLAYER_LOOKS[p.look % PLAYER_LOOKS.length].name, KEEP = 60, PATIENCE = 5000; // PATIENCE: how long a line that has to be said waits for a decisive moment to pass
/** the words for this player: a colour can be recorded, a typed name can not */
export const fill = (t, p) => (p ? t.replace(/\{(who|colour)\}/g, who(p)).replace(/\{name\}/g, p.name) : t);
/** the caption calls a player by their own name, whatever colour the recording says */
const named = (t, p) => (p ? t.replace(new RegExp(`\\b${who(p)}\\b`), () => p.name) : t);
const caption = (text) => Math.max(1400, 700 + text.length * 48);

export class Host {
  constructor(tv, audio) {
    this.tv = tv; this.audio = audio; this.enabled = true; this.n = 0; this.clips = new Map(); this.run = null; this.told = null;
    this.director = new Director({ lines: LINES, to: toOf, fill, t: () => this.t(), secs: (x) => (CLIPS[clipId(x)] || caption(x)) + 250, spoken: (t) => this.voiced && (CLIPS[clipId(t)] || (/\{/.test(t) && PLAYER_LOOKS.some((l) => CLIPS[clipId(t.replace(/\{(who|colour)\}/g, l.name))]))) });
  }
  get voiced() { return !!this.game && this.enabled && this.game.settings.voice && !this.game.speed; }
  /** show time in ms: stands still while paused */
  t() { return this.game ? this.game.clock.t() * (this.game.speed || 1) : 0; }
  get talking() { return !!this.told; }
  /** fetch a recording; it stays in memory while the last few dozen are kept */
  _clip(id) {
    let c = this.clips.get(id); if (c) { this.clips.delete(id); this.clips.set(id, c); return c; }
    c = { buf: null }; c.ready = this.audio.load(clipUrl(id)).then((b) => { c.buf = b; if (!b) this.clips.delete(id); return b; }); this.clips.set(id, c);
    if (this.clips.size > KEEP) this.clips.delete(this.clips.keys().next().value);
    return c;
  }
  /** have the next line of these banks ready, for everybody it could be about */
  ahead(keys) {
    if (!this.voiced) return; this._evening(); const live = this.game.players.filter((p) => !p.gone);
    for (const key of keys) { const t = this.director.plan(key, live); if (!t) continue; for (const x of /\{/.test(t) ? live.map((p) => fill(t, p)) : [t]) if (CLIPS[clipId(x)]) this._clip(clipId(x)); }
  }
  /** a show has its own log (see Game.run): a new one means a new evening */
  _evening() { const l = this.game && this.game.log; if (l && l !== this.run) { this.run = l; this.director.begin(); } }
  /** stop at once: somebody pressed to go on, or the moment is over */
  hush(ifTalking) { if (ifTalking && !this.told) return; this.n++; if (this.stop) this.stop(); this.stop = null; this.director.ended(); this.tv.say(''); this._mouth(false); this.audio.duck(false); this._address(null); if (this._done) this._done(); }
  /** the picture follows the voice: see director.js. Through the round that is on, or straight to the TV between rounds */
  _address(a) { if (!a && !this.told) return; this.told = a; const c = this.game && this.game.ctx, tv = this.tv; if (c && c.address) c.address(a); else if (tv.address) tv.address(a); }
  /** Say it and resolve when finished. o: { signal, wait: false = resolve at once, bare: no caption (the screen already says it), polite: skip it when he is still talking, to, p } */
  async say(text, o = {}) {
    const id = clipId(text), ms = CLIPS[id]; if (o.polite && this.told) return; if (o.to === 'one' && !o.p) return; // never a word to one player without knowing which
    const mine = ++this.n, clock = this.game.clock; let long = caption(text), talks = false, buf = null;
    if (ms && this.voiced) { const c = this._clip(id); if (!c.buf) await Promise.race([c.ready, new Promise((r) => setTimeout(r, 450))]); if (mine !== this.n) return; if (o.signal && o.signal.aborted) { this.hush(); return; } buf = c.buf; }
    if (this.stop) { this.stop(); this.stop = null; }
    if (buf && !clock.paused) { const stop = this.audio.speak(buf); if (stop) { this.stop = stop; talks = true; long = ms + 250; this.audio.duck(true); } }
    if (o.bare && !talks) { if (this.told) this.hush(); return; } // nothing to hear, and the screen says it anyway
    if (this._done) this._done(); const over = new Promise((r) => { this._done = r; }); this._over = over; if (o.began) o.began(long);
    this.tv.say(o.bare ? '' : named(text, o.p), o.mood); this._mouth(true, o); this._address({ to: o.to || 'all', p: o.p || null });
    const wait = (t) => (o.signal ? clock.wait(this.game.speed ? t / this.game.speed : t, o.signal) : new Promise((r) => clock.after(t, r)));
    const end = (async () => { try { await wait(long); } finally { if (mine === this.n) this.hush(); } })();
    if (o.wait === false) { end.catch(() => {}); return; }
    return end;
  }
  /** Suggest a line from a bank: the director decides whether, when and which → true if he takes it up (with wait: false at once, otherwise after the last word). vars: { p: the player it is about }. o: as say(), and { room: ms there are for it, sure: do not leave it to chance, must: it has to be said, beat: ms to wait first } */
  line(key, vars = {}, o = {}) {
    this._evening(); const d = this.director, c = d.cue(key, vars, o); if (!c) return Promise.resolve(false); if (o.bare && !(this.voiced && CLIPS[clipId(c.text)])) return Promise.resolve(false);
    const s = o.signal, turn = (this.turn = (this.turn || 0) + 1), go = async () => {
      const k = this.game.speed || 1, sleep = (ms) => (s ? this.game.clock.wait(ms / k, s) : new Promise((r) => this.game.clock.after(ms / k, r)));
      if (c.beat) await sleep(c.beat); for (let w = 0; d.held && c.rank > 2 && w < PATIENCE; w += 100) await sleep(100); if (turn !== this.turn || (d.held && c.rank < 3) || (s && s.aborted)) return; // somebody else was quicker, or the moment has gone
      await this.say(c.text, { ...o, to: c.to, p: c.p, mood: moodOf(c.line), key: c.key, began: (ms) => d.began(c, ms) }); if (c.key !== 'saga') this.ahead([key]);
    };
    const end = go().finally(() => { if (this.near === end) this.near = null; }); this.near = end; if (o.wait === false) { end.catch(() => {}); return Promise.resolve(true); } return end.then(() => true);
  }
  /**
   * The start of the show: the host's welcome, one beat after the other. Resolves after the last word.
   * c: the RoundCtx of the opening. o: { short: they have seen it, laugh(beat, i): the audience, called as a joke lands, gap: ms between jokes }
   */
  async monologue(c, o = {}) {
    this._evening(); const d = this.director, beats = compose(c.players, d.mem, { ...o, mode: this.game.settings.mode }); d._save(); if (this.voiced) beats.forEach((b) => { const id = clipId(fill(b.line, b.p)); if (CLIPS[id]) this._clip(id); });
    for (let i = 0; i < beats.length; i++) { const b = beats[i], text = fill(b.line, b.p); if (i) await c.wait(o.gap === undefined ? 450 : o.gap); await this.say(text, { signal: c.signal, to: b.to, p: b.p, mood: b.mood, key: 'open', began: (ms) => d.began({ key: 'open', line: b.line, text, to: b.to, p: b.p, rank: 3 }, ms) }); if (o.laugh && i < beats.length - 1) o.laugh(b, i); }
  }
  /** resolves when he has finished what he is saying (or is about to say), or after ms: a part of the show may give him that long to land the joke. If he is still at it then, he stops: the next thing has the screen */
  async finished(ms = 2500, keep = false) { const now = this.told ? this._over : this.near; if (!now) return; await Promise.race([now.catch(() => {}), new Promise((r) => this.game.clock.after(ms / (this.game.speed || 1), r))]); if (!keep && this.told) this.hush(); }
  /** the 3D host moves his mouth while he talks */
  /** the host on the stage has the word, or gives it up. o: as in say(); key: the bank the line comes from. His hands, face and eyes go with it (scene/cast/hosts.js manner) */
  _mouth(on, o = {}) { if (this.tv.world) this.tv.world.cue('talk', { on, ms: 9000, to: o.to || 'all', player: o.p || null, key: o.key || '', mood: o.mood || '' }); }
  joined(p) { if (this.game.phase === 'lobby' && !p.bot) { this.line('join', { p }, { wait: false, sure: true }); this.ahead(['open']); } }
}
