// The host's performance: takes what director.js decides, waits for the right moment, shows the caption, plays the recording, and tells the picture whom he is talking to. There is no computer voice to fall back on: no recording, caption only.
// Words and recordings: content/lines.js. A line to one player is two recordings, their colour and the rest, played as one (in dirty Vic's evenings one, there is one for each colour): one caption (with their own name), one address(), one table for his mouth.
import { linesOf, coloursOf, beatOf, caption, night, takeOf, allOf, COLOUR } from '../content/lines.js';
import { GAPS } from '../content/colours.js';
import { CLIPS, clipUrl } from '../content/voicepack.js';
import { compose, tonight, firstBeat } from '../content/openings.js';
import { Director } from './director.js';
import { Crew } from './crew.js';
import { evening } from './evening.js';
import { untrue } from '../shared/pace.js';

const KEEP = 140, PATIENCE = 5000, CHAIN = 30000; // recordings kept in memory · how long a line that has to be said waits for a decisive moment to pass · the longest that one of tonight's lines may take with everything behind it
/** ms a caption stays: long enough to read; the more he has had, the longer he takes */
/** every recording of a line: one, or one for each colour */ const idsOf = (l) => l.ids || [l.id];
export const reading = (text, e = evening) => Math.max(1400, 700 + text.length * 48) * (e.dirty ? 0.97 + 0.04 * e.stage : 1);

export class Host {
  /** pack: { clips: { id: ms }, url(id) }, for the tests */
  constructor(tv, audio, pack = { clips: CLIPS, url: clipUrl }) {
    this.tv = tv; this.audio = audio; this.pack = pack; this.enabled = true; this.n = 0; this.clips = new Map(); this.ways = new Map(); this.way = -1; this.run = null; this.told = null; this.voice = null; this.endsAt = 0; this.beats = null; this.chain = this.coming = null;
    const some = Object.keys(pack.clips).length > 0; this.director = new Director({ lines: linesOf, now: () => evening, t: () => this.t(), secs: (l) => this.secs(l), spoken: (l) => this._has(l), hears: () => this.voiced && some, untrue: (l) => !!this.game && untrue(l.text, this.game.settings.time) });
    this.crew = new Crew(this); evening.on(() => { this._colours(); this._soon(); });
  }
  get voiced() { return !!this.game && this.enabled && this.game.settings.voice && !this.game.speed; }
  /** show time in ms: stands still while paused */
  t() { return this.game ? this.game.clock.t() * (this.game.speed || 1) : 0; }
  get talking() { return !!this.told; }
  /** ms a line lasts, with the colour in front of it */
  secs(l) { const ms = this._has(l) && Math.max(...idsOf(l).map((id) => this.pack.clips[id])); return ms ? ms + (!l.ids && l.text.startsWith(COLOUR) ? 800 : 0) + 250 : reading(l.text); }
  /** is it recorded, and can he be heard? */ _has(l) { return this.voiced && idsOf(l).every((id) => !!this.pack.clips[id]); }
  /** can it be performed as it is meant? As soon as he has a voice at all, a line without a recording is a hole */
  ready(l) { return !this.voiced || !Object.keys(this.pack.clips).length || this._has(l); }

  // ---- recordings
  /** fetch one; it stays in memory while the last few dozen are kept */
  _clip(id) {
    let c = this.clips.get(id); if (c) { this.clips.delete(id); this.clips.set(id, c); return c; }
    c = this._load(id, () => this.clips.delete(id)); this.clips.set(id, c); if (this.clips.size > KEEP) this.clips.delete(this.clips.keys().next().value); return c;
  }
  _load(id, lost) { const c = { id, buf: null }; c.ready = this.audio.load(this.pack.url(id)).then((b) => { c.buf = b; if (!b && lost) lost(); return b; }); return c; }
  fetch(lines) { if (this.voiced) for (const l of lines) { if (!l || !this._has(l)) continue; for (const id of l.ids ? [...new Set(this.game.players.filter((p) => !p.gone).map((p) => takeOf(l, p)))] : [l.id]) this._clip(id); if (l.more) this.fetch(l.more.map((m) => m.line)); } }
  /** how he calls the players who are here, at this stage: fetched when a stage begins, so that it is there at once */
  _colours() {
    if (!this.voiced) return; const key = `${evening.version}|${evening.stage}`; if (key !== this.waysFor) { this.waysFor = key; this.ways.clear(); }
    for (const p of this.game.players) if (!p.gone && !this.ways.has(p.look)) this.ways.set(p.look, coloursOf(evening.version, evening.stage, p.look).map((w, i) => (this.pack.clips[w.id] ? { i, c: this._load(w.id) } : null)).filter(Boolean));
  }
  /** Tonight's lines for the level that begins now: few, each with one place to be said, and nobody has asked for them before. In the final those of the end as well: who has won must not be a silent caption */
  _soon() {
    const e = evening, d = this.director, key = `${e.night}|${e.level}`; if (!this.voiced || !e.night || e.part === 'lobby' || key === this.soon) return; this.soon = key; this.fetch(allOf(e.night).filter((l) => (l.lv === e.level || (e.level === 6 && l.lv === 7)) && !d.used.has(l.id) && d.age(l) > 1));
  }
  /** one of the ways to call this player, not the one he used last → clip or null */
  _way(p) { const l = (this.ways.get(p.look) || []).filter((w) => w.c.buf), x = l.filter((w) => w.i !== this.way), from = x.length ? x : l; if (!from.length) return null; const w = from[Math.floor(Math.random() * from.length)]; this.way = w.i; return w.c; }
  /** have the next line of these banks ready. o: as it will be asked for: { room: ms there are for it, all: not to one player } */
  ahead(keys, o = {}) { if (!this.voiced) return; this._evening(); this._colours(); const live = this.game.players.filter((p) => !p.gone); this.fetch(keys.map((key) => this.director.plan(key, live, o)).concat(...keys.map((key) => this.director.tonight(key)))); }
  /** a show has its own log (see Game.run): a new one means a new evening */
  _evening() { const l = this.game && this.game.log; if (l && l !== this.run) { this.run = l; this.beats = null; this.director.begin(); } }

  // ---- saying something
  /** stop at once: somebody pressed to go on, or the moment is over */
  hush(ifTalking) { if (ifTalking && !this.told && !this.chain) return; this._unchain(); this._still(); }
  _unchain() { this.chain = null; this.director.chained = false; }
  _still() { this.n++; this._cut(); this.director.ended(); this.tv.say(''); this._mouth(false); this.audio.duck(false); this._address(null); if (this._done) this._done(); }
  _cut() { if (this.voice) this.voice.stop(); this.voice = null; }
  /** the picture follows the voice: see director.js. Through the round that is on, or straight to the TV between rounds */
  _address(a) { if (!a && !this.told) return; this.told = a; const c = this.game && this.game.ctx, tv = this.tv; if (c && c.address) c.address(a); else if (tv.address) tv.address(a); }
  /**
   * Say it and resolve when finished. line: an entry of content/lines.js, or plain words (caption only).
   * o: { p: the player it is about, signal, wait: false = resolve at once, chain: part of one of tonight's lines (_night), bare: no caption (the screen already says it), polite: skip it when he is still talking, by: whom of the crew he answers, began(ms, voice): as the first word comes }
   */
  async say(line, o = {}) {
    const l = typeof line === 'string' ? { id: '', text: line, to: o.to || 'all', key: '', mood: o.mood || '' } : line, near = /^(one|lead|last|more)$/.test(l.to), p = ((near || l.ids) && o.p) || null, to = near ? (p ? 'one' : 'all') : l.to; if (o.chain !== this.chain && this.chain) { if (o.polite) return; this._unchain(); } if (o.polite && this.told) return; if ((l.to === 'one' || l.ids) && !p) return; // never a word to one player without knowing which
    const mine = ++this.n, clock = this.game.clock, has = this._has(l), call = has && !l.ids && l.text.startsWith(COLOUR); let long = reading(l.text), voice = null, clip = null;
    if (has) { if (call) this._colours(); clip = this._clip(l.ids ? takeOf(l, p) : l.id); if (!clip.buf) await Promise.race([clip.ready, new Promise((r) => setTimeout(r, o.chain || o.by ? 1500 : 450)) /* where one word belongs to the next, rather a moment later than silent */]); if (mine !== this.n) return; if (o.signal && o.signal.aborted) { this.hush(); return; } }
    this._cut(); if (clip && clip.buf && !clock.paused) { const way = call && this._way(p), G = GAPS[evening.version][evening.stage] || [100, 100]; voice = this.audio.speak(way ? [{ clip: way.buf }, { clip: clip.buf, gap: (G[0] + Math.random() * (G[1] - G[0])) / 1000 }] : [{ clip: clip.buf }]); }
    if (o.bare && !voice) { if (this.told) this.hush(); return; } // nothing to hear, and the screen says it anyway
    if (voice) { this.voice = voice; long = voice.secs * 1000 + 250; this.audio.duck(true); }
    if (this._done) this._done(); const over = new Promise((r) => { this._done = r; }); this._over = over; this.endsAt = this.t() + long; if (o.began) o.began(long, voice);
    this.tv.say(o.bare ? '' : caption(l.text, p), l.mood); this._mouth(true, { ...o, l, p, long, voice }); this._address({ to: to || 'all', p, crew: o.by });
    const wait = (t) => { const ms = t / (this.game.speed || 1); return o.signal ? clock.wait(ms, o.signal) : new Promise((r) => clock.after(ms, r)); };
    const end = (async () => { try { await wait(long); } finally { if (mine === this.n) this._still(); } })();
    if (o.wait === false) { end.catch(() => {}); return; }
    return end;
  }
  /** Suggest a line from a bank: the director decides whether, when and which → true if he takes it up (with wait: false at once, otherwise after the last word). vars: { p: the player it is about }. o: as say(), and { room: ms there are for it, sure: do not leave it to chance, must: it has to be said, beat: ms to wait first } */
  line(key, vars = {}, o = {}) {
    this._evening(); const d = this.director, c = d.cue(key, vars, o); if (!c) return Promise.resolve(false); if (o.bare && !this._has(c.line)) return Promise.resolve(false); this.fetch([c.line]);
    const s = o.signal, turn = (this.turn = (this.turn || 0) + 1), go = async () => {
      const k = this.game.speed || 1, sleep = (ms) => (s ? this.game.clock.wait(ms / k, s) : new Promise((r) => this.game.clock.after(ms / k, r)));
      if (c.beat) await sleep(c.beat); for (let w = 0; d.held && c.rank > 2 && w < PATIENCE; w += 100) await sleep(100); if (turn !== this.turn || (d.held && c.rank < 3) || (s && s.aborted)) return; // somebody else was quicker, or the moment has gone
      const began = (ms, voice) => { d.began(c, ms); if (o.began) o.began(ms, voice); }; if (c.night) await this._night(c, o, began); else await this.say(c.line, { ...o, p: c.p, began }); if (c.key !== 'saga') this.ahead([key], { room: o.room, all: !vars.p });
    };
    const own = c.night ? (this.coming = {}) : null, end = go().finally(() => { if (this.near === end) this.near = null; if (this.coming === own) this.coming = null; }); this.near = end; if (o.wait === false) { end.catch(() => {}); return Promise.resolve(true); } return end.then(() => true);
  }
  /** One of tonight's lines (content/evenings.js), and what belongs behind it: more words, a silence after something sad, a card from the crew and his answer. It is over when all of that is: finished() waits for it, and nobody talks into it unless it has to be said */
  async _night(c, o, began) {
    const me = {}, s = o.signal, k = this.game.speed || 1, wait = (ms) => (s ? this.game.clock.wait(ms / k, s) : new Promise((r) => this.game.clock.after(ms / k, r))), one = { signal: s, chain: me }; this.chain = me; this.director.chained = true;
    try {
      if (c.more.some((m) => m.sign)) { const tv = this.tv; tv.staged = true; /* the camera belongs to the exchange */ if (tv.beside) tv.beside(); try { await this.crew.play({ id: c.line.id, beats: [{ ...c.line, p: c.p }, ...c.more.map((m) => (m.line ? { ...m.line, p: m.p } : m))] }, { signal: s, wait }, { place: o.place || 'scores', own: true, chain: me, began }); } finally { tv.staged = false; } return; }
      await this.say(c.line, { ...o, ...one, polite: false, wait: true, p: c.p, began }); for (const m of c.more) { if (this.chain !== me) return; if (m.wait) await wait(m.wait); else await this.say(m.line, { ...one, p: m.p }); }
    } finally { if (this.chain === me) this._unchain(); }
  }
  /** The winner, if tonight's evening has its own way to say it → { first(c): until everybody knows who, rest(c): the end of it, after the picture }, or null. c: the RoundCtx */
  crown(p) {
    this._evening(); const w = this.director.crown(p); if (!w) return null; this.fetch([w.first.line, ...w.first.more.map((m) => m.line), ...(w.rest ? [w.rest.line, ...w.rest.more.map((m) => m.line)] : [])]);
    const go = (x) => (c) => { if (!x) return Promise.resolve(); this.turn = (this.turn || 0) + 1; const end = this._night(x, { signal: c.signal, place: 'end' }, (ms) => this.director.began(x, ms)).finally(() => { if (this.near === end) this.near = null; }); this.near = end; return end; }; return { first: go(w.first), rest: go(w.rest) };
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
    const N = night(evening.night), its = N && [...N.open.filter((x) => x.id), ...N.roll], other = N && beatOf('dirty', firstBeat('dirty')); if (N && its.every((l) => this.ready(l)) && d.age(N.open[0]) >= d.age(other)) { this.beats = tonight(N, !!o.short).map((b) => ({ ...b, to: b.roll ? 'one' : b.line.to, mood: b.roll ? 'dry' : b.line.mood, p: null })); this.fetch(its); return this.beats; }
    this.beats = compose(evening.version, Math.max(1, Math.min(5, n)), beatOf, oldest, { short: !!o.short, mode: this.game.settings.mode, secs: (l) => this.secs(l) }).map((b) => ({ ...b, to: b.line.to, mood: b.line.mood, p: null })); this.fetch(this.beats.map((b) => b.line)); return this.beats;
  }
  /**
   * The host's welcome, one beat after the other. Resolves after the last word. c: the RoundCtx of the opening
   * o: { short, before(beat, i, beats): awaited in front of each beat · each(beat, p, n, ms, voice): in a beat with a word to everybody, as he turns to p; n: which of its lines · began(beat, i, ms, voice): as its first word comes · laugh(beat, i): the audience, called as a joke lands · gap: ms between two beats, 450, or 0 with before }
   */
  async monologue(c, o = {}) {
    const beats = this.prepare(o), d = this.director, gap = o.gap === undefined ? (o.before ? 0 : 450) : o.gap;
    for (let i = 0; i < beats.length; i++) {
      const b = beats[i]; if (i && gap) await c.wait(gap); if (o.before) { await o.before(b, i, beats); c.check(); }
      if (b.roll) { /* the first of the lines for the first, the last for the last, the others in between, however many there are */ const ps = this.game.players.filter((p) => !p.gone), n = ps.length, L = b.roll, z = L.length - 1; this.tv.staged = true;
        try { for (let k = 0; k < n; k++) { const at = k === n - 1 ? z : Math.min(k, z - 1), line = L[at], p = ps[k]; if (p.gone) continue; await this.say(line, { p, signal: c.signal, began: (ms, voice) => { d.began({ key: 'open', line, to: 'one', p, rank: 3 }, ms); if (o.each) o.each(b, p, at, ms, voice); } }); } } finally { this.tv.staged = false; } continue; }
      await this.say(b.line, { signal: c.signal, began: (ms, voice) => { d.began({ key: 'open', line: b.line, to: b.to, p: null, rank: 3 }, ms); if (o.began) o.began(b, i, ms, voice); } }); if (o.laugh && i < beats.length - 1) o.laugh(b, i);
    }
  }
  /** resolves when he has finished what he is saying (or is about to say), or after ms: a part of the show may give him that long to land the joke. A recording that is nearly over gets a little longer. If he is still at it then, he stops: the next thing has the screen */
  async finished(ms = 2500, keep = false) {
    const chain = this.chain || this.coming; if (chain && this.near) { await Promise.race([this.near.catch(() => {}), new Promise((r) => this.game.clock.after(CHAIN / (this.game.speed || 1), r))]); if (!keep && this.chain && (this.chain === chain || this.coming === chain)) this.hush(); return; }
    const k = this.game.speed || 1, t0 = this.t(), until = (p, t) => Promise.race([p.catch(() => {}), new Promise((r) => this.game.clock.after(Math.max(0, t) / k, r))]);
    if (!this.told) { if (!this.near) return; await until(this.near, ms); if (!this.told) return; ms -= this.t() - t0; } /* a line that nobody waits for is through here with its first word, not with its last */ const now = this._over, upTo = (t) => until(now, t);
    await upTo(ms); const left = this.voice && this.told ? this.endsAt - this.t() : 0; if (left > 0) await upTo(Math.min(left + 60, 2600)); if (!keep && this.told) this.hush();
  }
  /** the host on the stage has the word, or gives it up. key: the bank the line comes from. His hands, face and eyes go with it, the mouth with the recording: chaos/INTERFACE and docs/STAGE.md */
  _mouth(on, { l = {}, p = null, long = 0, voice = null, by } = {}) { if (this.tv.world) this.tv.world.cue('talk', { on, ms: long + 400, to: l.to || 'all', player: p, key: l.key || '', mood: l.mood || '', stage: evening.stage, merry: evening.merry, by, voice }); }
  joined(p) { if (this.game.phase === 'lobby' && !p.bot) { this.line('join', { p }, { wait: false, sure: true }); this._colours(); } }
}
