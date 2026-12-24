// The host's performance: takes what director.js decides, waits for the right moment, shows the caption, plays the recording, and tells the picture whom he is talking to. There is no computer voice to fall back on: no recording, caption only.
// Words and recordings: content/lines.js. A line to one player is two recordings, their colour and the rest, played as one: one caption (with their own name), one address(), one table for his mouth.
import { linesOf, coloursOf, beatOf, caption, COLOUR } from '../content/lines.js';
import { GAPS } from '../content/colours.js';
import { CLIPS, clipUrl } from '../content/voicepack.js';
import { compose } from '../content/openings.js';
import { Director } from './director.js';
import { Crew } from './crew.js';
import { evening } from './evening.js';

const KEEP = 48, PATIENCE = 5000; // recordings kept in memory · how long a line that has to be said waits for a decisive moment to pass
/** ms a caption stays: long enough to read; the more he has had, the longer he takes */
export const reading = (text, e = evening) => Math.max(1400, 700 + text.length * 48) * (e.dirty ? 0.97 + 0.04 * e.stage : 1);

export class Host {
  /** pack: { clips: { id: ms }, url(id) }, for the tests */
  constructor(tv, audio, pack = { clips: CLIPS, url: clipUrl }) {
    this.tv = tv; this.audio = audio; this.pack = pack; this.enabled = true; this.n = 0; this.clips = new Map(); this.ways = new Map(); this.way = -1; this.run = null; this.told = null; this.voice = null; this.endsAt = 0; this.beats = null;
    const some = Object.keys(pack.clips).length > 0; this.director = new Director({ lines: linesOf, now: () => evening, t: () => this.t(), secs: (l) => this.secs(l), spoken: (l) => this.voiced && !!this.pack.clips[l.id], hears: () => this.voiced && some });
    this.crew = new Crew(this); evening.on(() => this._colours());
  }
  get voiced() { return !!this.game && this.enabled && this.game.settings.voice && !this.game.speed; }
  /** show time in ms: stands still while paused */
  t() { return this.game ? this.game.clock.t() * (this.game.speed || 1) : 0; }
  get talking() { return !!this.told; }
  /** ms a line lasts, with the colour in front of it */
  secs(l) { const ms = this.voiced && this.pack.clips[l.id]; return ms ? ms + (l.text.startsWith(COLOUR) ? 800 : 0) + 250 : reading(l.text); }
  /** can it be performed as it is meant? As soon as he has a voice at all, a line without a recording is a hole */
  ready(l) { return !this.voiced || !Object.keys(this.pack.clips).length || !!this.pack.clips[l.id]; }

  // ---- recordings
  /** fetch one; it stays in memory while the last few dozen are kept */
  _clip(id) {
    let c = this.clips.get(id); if (c) { this.clips.delete(id); this.clips.set(id, c); return c; }
    c = this._load(id, () => this.clips.delete(id)); this.clips.set(id, c); if (this.clips.size > KEEP) this.clips.delete(this.clips.keys().next().value); return c;
  }
  _load(id, lost) { const c = { id, buf: null }; c.ready = this.audio.load(this.pack.url(id)).then((b) => { c.buf = b; if (!b && lost) lost(); return b; }); return c; }
  fetch(lines) { if (this.voiced) for (const l of lines) if (l && this.pack.clips[l.id]) this._clip(l.id); }
  /** how he calls the players who are here, at this stage: fetched when a stage begins, so that it is there at once */
  _colours() {
    if (!this.voiced) return; const key = `${evening.version}|${evening.stage}`; if (key !== this.waysFor) { this.waysFor = key; this.ways.clear(); }
    for (const p of this.game.players) if (!p.gone && !this.ways.has(p.look)) this.ways.set(p.look, coloursOf(evening.version, evening.stage, p.look).map((w, i) => (this.pack.clips[w.id] ? { i, c: this._load(w.id) } : null)).filter(Boolean));
  }
  /** one of the ways to call this player, not the one he used last → clip or null */
  _way(p) { const l = (this.ways.get(p.look) || []).filter((w) => w.c.buf), x = l.filter((w) => w.i !== this.way), from = x.length ? x : l; if (!from.length) return null; const w = from[Math.floor(Math.random() * from.length)]; this.way = w.i; return w.c; }
  /** have the next line of these banks ready */
  ahead(keys) { if (!this.voiced) return; this._evening(); this._colours(); const live = this.game.players.filter((p) => !p.gone); this.fetch(keys.map((key) => this.director.plan(key, live))); }
  /** a show has its own log (see Game.run): a new one means a new evening */
  _evening() { const l = this.game && this.game.log; if (l && l !== this.run) { this.run = l; this.beats = null; this.director.begin(); } }

  // ---- saying something
  /** stop at once: somebody pressed to go on, or the moment is over */
  hush(ifTalking) { if (ifTalking && !this.told) return; this.n++; this._cut(); this.director.ended(); this.tv.say(''); this._mouth(false); this.audio.duck(false); this._address(null); if (this._done) this._done(); }
  _cut() { if (this.voice) this.voice.stop(); this.voice = null; }
  /** the picture follows the voice: see director.js. Through the round that is on, or straight to the TV between rounds */
  _address(a) { if (!a && !this.told) return; this.told = a; const c = this.game && this.game.ctx, tv = this.tv; if (c && c.address) c.address(a); else if (tv.address) tv.address(a); }
  /**
   * Say it and resolve when finished. line: an entry of content/lines.js, or plain words (caption only).
   * o: { p: the player it is about, signal, wait: false = resolve at once, bare: no caption (the screen already says it), polite: skip it when he is still talking, by: whom of the crew he answers, began(ms, voice): as the first word comes }
   */
  async say(line, o = {}) {
    const l = typeof line === 'string' ? { id: '', text: line, to: o.to || 'all', key: '', mood: o.mood || '' } : line, p = (l.to === 'one' && o.p) || null; if (o.polite && this.told) return; if (l.to === 'one' && !p) return; // never a word to one player without knowing which
    const mine = ++this.n, clock = this.game.clock, has = this.voiced && !!this.pack.clips[l.id], call = has && l.text.startsWith(COLOUR); let long = reading(l.text), voice = null, clip = null;
    if (has) { if (call) this._colours(); clip = this._clip(l.id); if (!clip.buf) await Promise.race([clip.ready, new Promise((r) => setTimeout(r, 450))]); if (mine !== this.n) return; if (o.signal && o.signal.aborted) { this.hush(); return; } }
    this._cut(); if (clip && clip.buf && !clock.paused) { const way = call && this._way(p), G = GAPS[evening.version][evening.stage] || [100, 100]; voice = this.audio.speak(way ? [{ clip: way.buf }, { clip: clip.buf, gap: (G[0] + Math.random() * (G[1] - G[0])) / 1000 }] : [{ clip: clip.buf }]); }
    if (o.bare && !voice) { if (this.told) this.hush(); return; } // nothing to hear, and the screen says it anyway
    if (voice) { this.voice = voice; long = voice.secs * 1000 + 250; this.audio.duck(true); }
    if (this._done) this._done(); const over = new Promise((r) => { this._done = r; }); this._over = over; this.endsAt = this.t() + long; if (o.began) o.began(long, voice);
    this.tv.say(o.bare ? '' : caption(l.text, p), l.mood); this._mouth(true, { ...o, l, p, long, voice }); this._address({ to: l.to || 'all', p, crew: o.by });
    const wait = (t) => (o.signal ? clock.wait(this.game.speed ? t / this.game.speed : t, o.signal) : new Promise((r) => clock.after(t, r)));
    const end = (async () => { try { await wait(long); } finally { if (mine === this.n) this.hush(); } })();
    if (o.wait === false) { end.catch(() => {}); return; }
    return end;
  }
  /** Suggest a line from a bank: the director decides whether, when and which → true if he takes it up (with wait: false at once, otherwise after the last word). vars: { p: the player it is about }. o: as say(), and { room: ms there are for it, sure: do not leave it to chance, must: it has to be said, beat: ms to wait first } */
  line(key, vars = {}, o = {}) {
    this._evening(); const d = this.director, c = d.cue(key, vars, o); if (!c) return Promise.resolve(false); if (o.bare && !(this.voiced && this.pack.clips[c.line.id])) return Promise.resolve(false); this.fetch([c.line]);
    const s = o.signal, turn = (this.turn = (this.turn || 0) + 1), go = async () => {
      const k = this.game.speed || 1, sleep = (ms) => (s ? this.game.clock.wait(ms / k, s) : new Promise((r) => this.game.clock.after(ms / k, r)));
      if (c.beat) await sleep(c.beat); for (let w = 0; d.held && c.rank > 2 && w < PATIENCE; w += 100) await sleep(100); if (turn !== this.turn || (d.held && c.rank < 3) || (s && s.aborted)) return; // somebody else was quicker, or the moment has gone
      await this.say(c.line, { ...o, p: c.p, began: (ms, voice) => { d.began(c, ms); if (o.began) o.began(ms, voice); } }); if (c.key !== 'saga') this.ahead([key]);
    };
    const end = go().finally(() => { if (this.near === end) this.near = null; }); this.near = end; if (o.wait === false) { end.catch(() => {}); return Promise.resolve(true); } return end.then(() => true);
  }
  /** One line of a bank now, whatever he said a moment ago: the staging of a gag asks for it (gags.js), and it had better be there. → true after the last word (wait: false at once), false if there is nothing to say */
  quip(key, o = {}) {
    this._evening(); const l = this.director.pick(key, o.p || null, { rank: 2, room: o.room }); if (!l) return Promise.resolve(false); this.turn = (this.turn || 0) + 1;
    const end = this.say(l, { ...o, wait: true, began: (ms, voice) => { this.director.began({ key, line: l, to: l.to, p: o.p || null, rank: 2 }, ms); if (o.began) o.began(ms, voice); } }); if (o.wait === false) { end.catch(() => {}); return Promise.resolve(true); } return end.then(() => true);
  }

  // ---- the start of the show
  /** tonight's opening: chosen once an evening, another one every time. o.short: they have seen one. → beats: [{ line, to, mood, stage, name, p }] */
  prepare(o = {}) {
    this._evening(); if (this.beats) return this.beats; const d = this.director, n = this.game.players.filter((p) => !p.gone).length, oldest = (l) => { const ready = l.filter((x) => this.ready(x)), from = ready.length ? ready : l, m = Math.max(...from.map((x) => d.age(x))), c = from.filter((x) => d.age(x) === m); return c[Math.floor(Math.random() * c.length)]; };
    this.beats = compose(evening.version, Math.max(1, Math.min(5, n)), beatOf, oldest, { short: !!o.short, mode: this.game.settings.mode, secs: (l) => this.secs(l) }).map((b) => ({ ...b, to: b.line.to, mood: b.line.mood, p: null })); this.fetch(this.beats.map((b) => b.line)); return this.beats;
  }
  /**
   * The host's welcome, one beat after the other. Resolves after the last word. c: the RoundCtx of the opening
   * o: { short, before(beat, i, beats): awaited in front of each beat · began(beat, i, ms, voice): as its first word comes · laugh(beat, i): the audience, called as a joke lands · gap: ms between two beats, 450, or 0 with before }
   */
  async monologue(c, o = {}) {
    const beats = this.prepare(o), d = this.director, gap = o.gap === undefined ? (o.before ? 0 : 450) : o.gap;
    for (let i = 0; i < beats.length; i++) {
      const b = beats[i]; if (i && gap) await c.wait(gap); if (o.before) { await o.before(b, i, beats); c.check(); }
      await this.say(b.line, { signal: c.signal, began: (ms, voice) => { d.began({ key: 'open', line: b.line, to: b.to, p: null, rank: 3 }, ms); if (o.began) o.began(b, i, ms, voice); } }); if (o.laugh && i < beats.length - 1) o.laugh(b, i);
    }
  }
  /** resolves when he has finished what he is saying (or is about to say), or after ms: a part of the show may give him that long to land the joke. A recording that is nearly over gets a little longer. If he is still at it then, he stops: the next thing has the screen */
  async finished(ms = 2500, keep = false) {
    const k = this.game.speed || 1, t0 = this.t(), until = (p, t) => Promise.race([p.catch(() => {}), new Promise((r) => this.game.clock.after(Math.max(0, t) / k, r))]);
    if (!this.told) { if (!this.near) return; await until(this.near, ms); if (!this.told) return; ms -= this.t() - t0; } /* a line that nobody waits for is through here with its first word, not with its last */ const now = this._over, upTo = (t) => until(now, t);
    await upTo(ms); const left = this.voice && this.told ? this.endsAt - this.t() : 0; if (left > 0) await upTo(Math.min(left + 60, 2600)); if (!keep && this.told) this.hush();
  }
  /** the host on the stage has the word, or gives it up. key: the bank the line comes from. His hands, face and eyes go with it, the mouth with the recording: chaos/INTERFACE and docs/STAGE.md */
  _mouth(on, { l = {}, p = null, long = 0, voice = null, by } = {}) { if (this.tv.world) this.tv.world.cue('talk', { on, ms: long + 400, to: l.to || 'all', player: p, key: l.key || '', mood: l.mood || '', stage: evening.stage, merry: evening.merry, by, voice }); }
  joined(p) { if (this.game.phase === 'lobby' && !p.bot) { this.line('join', { p }, { wait: false, sure: true }); this._colours(); } }
}
