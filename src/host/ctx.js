// The API every round is written against. See docs/ROUND-API.md.
import { AbortError } from './clock.js';
import { clamp, now, el, fmt } from '../shared/util.js';
import { address } from '../tv/show.js';
import { PRIZES, DOUBLE_MAX, TOP_UP } from './prizes.js';
import { timeFor, easeOf } from '../shared/pace.js';

let VID = 1;

export class RoundCtx {
  constructor(game, round, opts = {}) {
    this.game = game; this.round = round; this.opts = opts;
    this.clock = game.clock; this.audio = game.audio; this.questions = game.questions;
    this.ac = new AbortController(); this.signal = this.ac.signal;
    this.handles = new Set(); this.gains = new Map(); this.notes = new Map();
    this.side = !!round.side; // phones stay sideways for the whole round, see _walk.js
  }
  /** players taking part, live objects: {id,name,color,avatar,score,up,bot} */
  get players() { return this.game.players.filter((p) => !p.gone); }
  player(id) { return this.game.byId(id); }
  get stage() { return this.game.tv.stage; }
  get tv() { return this.game.tv; }
  /** the 3D stage, see docs/STAGE.md */
  get world() { return this.game.tv.world; }
  /** 'studio' | 'jungle' look for the flat layer */
  skin(s) { this.game.tv.root.dataset.skin = s; }
  /** test speed-up factor. Every ms a round sees (waits, press times, raf) is in show time, so rounds never need to know about it */
  get k() { return this.game.speed || 1; }
  t() { return this.clock.t() * this.k; }
  /** how far behind the picture on this TV is, in show time (sync.js). Press times already allow for it; whatever closes a window for presses waits this much longer */
  get lag() { return (this.game.lag || 0) * this.k; }
  /** how long people get tonight for something that takes ms at the normal setting. kind: 'pick' (default) 'think' 'type' 'said' 'patience', see shared/pace.js. Give it to everything that hangs on that time: ask, clock, robots, camera, words */
  time(ms, kind) { return timeFor(this.game.settings.time, ms, kind); }
  wait(ms) { return this.clock.wait(ms / this.k, this.signal); }
  raf(fn) { const k = this.k; return this.clock.raf((dt, t) => fn(dt * k, t * k), this.signal); }
  check() { if (this.signal.aborted) throw new AbortError(); }

  /** Replace the round area on the TV with a node (cross-fades). Returns the node. */
  screen(node) { this.check(); this.asking = node._ask || null; return this.game.tv.show(node); }
  /** the question on the TV has other words now (one more clue): the phones follow */
  retell(q) { if (!this.asking || this.asking.q === q) return; this.asking = { ...this.asking, q }; for (const p of this.players) if (p.view && p.view.q) this.game.setView(p, { ...p.view, q: this.asking }); }
  /** what every pad and every result carries along: the question on the TV, and until when it can be answered */
  _with(view, till) { if ((view.w === 'pad' || view.w === 'look') && this.asking) view.q = this.asking; if (till) view.t = till; return view; }
  canvas() { const c = el('canvas.fill', { width: 1920, height: 1080 }); this.screen(c); return c.getContext('2d'); }

  /** Show something on phones without expecting input. to: player | array | undefined = everyone */
  view(w, p, to) { if (this.side && w === 'look') { const q = p; w = 'stick'; p = (pl) => ({ ...(typeof q === 'function' ? q(pl) : q), off: true }); }
    for (const pl of this._to(to)) this.game.setView(pl, this._with({ w, p: typeof p === 'function' ? p(pl) : p || {}, vid: 0 })); }
  /** "Look at the TV" screen */
  look(text, to) { if (/^Read/.test(text || '')) { this.host.hold('read'); this.game.host.hush(true); } this.view('look', { text }, to); }
  fx(pl, k, o) { this.game.fx(pl, k, o); }

  _to(to) { return to === undefined ? this.players : Array.isArray(to) ? to : [to]; }

  /**
   * Open an interactive widget on phones and stream inputs.
   * o: {to, w, ms?: how long it stays open (the phones show it running out), p: props|fn(player), input(player, kind, data, ms), fast(player, data), bot(player, emit, wait)}
   * `ms` is when the press happened on the phone, in show time since open (already latency-compensated).
   */
  open(o) {
    this.check(); this.host.free('read'); if (o.w === 'type') this.game.host.hush(true); if (this.tv._address) this.address(null); // whatever is asked now comes first
    const vid = VID++, who = new Set(this._to(o.to)), t0 = this.clock.t(), k0 = this.k, till = o.ms && o.timer !== false ? { at: t0 + o.ms / k0, ms: o.ms / k0 } : null;
    const ac = new AbortController();
    const h = {
      vid, t0, open: true, who,
      input: (pl, k, d, wall, arrived) => {
        if (!h.open || !who.has(pl) || this.clock.paused) return;
        const a = this.clock.toGame(arrived);
        // trust the phone's own timestamp, but only within a sane window of when it reached us
        const at = wall ? clamp(this.clock.toGame(wall) - (pl.bot ? 0 : this.game.lag || 0), Math.max(t0, a - 1500), a) : a - Math.min(150, (pl.rtt || 0) / 2);
        if (k0 !== 1 && !pl.bot && d && d.held) d = { ...d, held: d.held * k0 };
        if (k !== 'release') this.world.pressed(pl, d, k); else this.world.pressed(pl, d && d.b, k);
        if (o.input) o.input(pl, k, d, Math.max(0, at - t0) * k0);
      },
      fast: (pl, d) => { if (h.open && who.has(pl) && !this.clock.paused && o.fast) o.fast(pl, d); },
      /** replace the props on one phone (keeps the same widget mounted) */
      set: (pl, p) => { if (h.open && who.has(pl) && (!this.front || this.front === vid) /* the sign before the game has the phones, see ready.js */) this.game.setView(pl, this._with({ w: o.w, p, vid }, till)); },
      /** cheap, lossy prop update: for live meters etc. */
      patch: (pl, p) => { if (h.open && who.has(pl)) this.game.patch(pl, vid, p); },
      drop: (pl) => who.delete(pl),
      close: () => { if (!h.open) return; h.open = false; ac.abort(); this.handles.delete(h); this.world.asks--; },
    };
    this.handles.add(h); this.game.handles.set(vid, h); this.world.asks = (this.world.asks || 0) + 1; // a question is open: the others keep still (sets/studio-notice.js)
    for (const pl of who) {
      this.game.setView(pl, this._with({ w: o.w, p: typeof o.p === 'function' ? o.p(pl) : o.p || {}, vid }, till));
      if (pl.bot && o.bot) {
        const emit = (k, d) => h.input(pl, k, d, 0, now());
        Promise.resolve(o.bot(pl, emit, (ms) => this.clock.wait(ms / k0, ac.signal), ac.signal)).catch((e) => { if (e.name !== 'AbortError') console.error('bot', e); });
      }
    }
    return h;
  }

  /**
   * Ask every player for ONE answer. Resolves to Map(player -> {d, ms}) in press order.
   * o: open() options plus {ms: time limit, grace, until: 'all'|'first'|fn(map)->bool, ok(player,d)->bool,
   *    onAnswer(player, ans, map), timer: true|false, bot(player) -> {after, d, grows?: `after` got longer with ms} | null}
   */
  async ask(o) {
    const got = new Map(), limit = o.ms || 15000, real = limit / this.k;
    let finish; const done = new Promise((r) => (finish = r));
    const enough = () => {
      if (typeof o.until === 'function') return o.until(got);
      if (o.until === 'first') return got.size > 0;
      return [...h.who].every((p) => got.has(p) || (!p.up && !p.bot) || p.gone);
    };
    /** with more time robots think longer too; but as soon as no person is still thinking they go on at the normal pace, so nobody waits for them longer than usual */
    const ease = easeOf(this.game.settings.time), think = async (ms, wait) => { if (ease === 1) return wait(ms); for (let left = ms, t = this.t(); left > 0;) { await wait(Math.min(100, left)); const n = this.t(); left -= (n - t) * ([...h.who].some((p) => !p.bot && !p.gone && p.up && !got.has(p)) ? 1 : ease); t = n; } };
    const bot = o.bot && (async (pl, emit, wait) => { const b = o.bot(pl); if (b) { await (b.grows ? think(b.after, wait) : wait(b.after)); emit('a', b.d); } });
    const h = this.open({
      ...o, ms: limit, bot,
      input: (pl, k, d, ms) => {
        if (k !== 'a' || got.has(pl) || ms > limit + 60 || (o.ok && !o.ok(pl, d))) return;
        const a = { d, ms }; got.set(pl, a);
        if (o.onAnswer) o.onAnswer(pl, a, got);
        // a late packet can hold an earlier press, so linger briefly before closing on the first one
        if (enough()) this.clock.after(o.until === 'first' ? (o.grace === undefined ? 180 : o.grace) : 120, finish);
      },
    });
    this.host.hold('answer', limit + 1000);
    const bar = o.timer === false ? null : this.game.tv.timer(real, this.clock);
    // people who leave mid-question must not hold everyone up
    const poll = setInterval(() => { if (h.who.size && enough() && got.size) finish(); }, 1000);
    try {
      await Promise.race([done, this.clock.wait(real + (this.game.lag || 0) + (o.grace === undefined ? 350 : o.grace), this.signal)]);
      this.check();
    } finally { this.host.free('answer'); clearInterval(poll); if (bar) bar.stop(); h.close(); }
    return new Map([...got].sort((a, b) => a[1].ms - b[1].ms));
  }

  /** Give (or take) points. Scores never go below zero. Returns the change actually applied. */
  award(pl, pts, why = '') {
    pts = Math.round(pts * (pts > 0 && this.round.final ? 2 : 1)); /* a jungle show ends on a game that counts double */
    if (pts >= 100 && this.prize(pl) === 'double') { const more = Math.min(pts, DOUBLE_MAX); pts += more; this.spend(pl, `Double +${fmt(more)}`); }
    const before = pl.score; pl.score = Math.max(0, pl.score + pts); const d = pl.score - before;
    this.gains.set(pl, (this.gains.get(pl) || 0) + d); this.game.scored(pl, d, why); return d;
  }
  /** Mini-game payout from best to worst. groups: array of arrays (ties share a place). */
  payout(groups, table = [2000, 1600, 1300, 1100, 950, 850, 750, 700, 650, 600, 550, 500]) {
    let i = 0; for (const g of groups) { const pts = table[Math.min(i, table.length - 1)]; for (const p of g) { const up = this.prize(p) === 'life'; if (up) this.spend(p, 'One place up'); this.award(p, up ? (i ? table[Math.min(i, table.length) - 1] : pts + TOP_UP) : pts); } i += g.length; }
  }
  /** the prize this player can use in this round, or null: 'double' 'second' 'levy' (studio rounds, not the finale), 'life' (jungle), 'head' (finale). See prizes.js */
  prize(pl) { const x = pl && pl.prize && PRIZES[pl.prize]; return x && x.kind === (this.round.id === 'finale' ? 'finale' : this.round.kind) ? pl.prize : null; }
  /** it has been used: a word on the panel, and a line on the scoreboard */
  spend(pl, text) { pl.prize = null; this.note(pl, text); this.tv.spent(pl, text); }
  /** a reason for points, for the scoreboard */
  note(pl, text) { const l = this.notes.get(pl); if (l) l.push(text); else this.notes.set(pl, [text]); }
  /** Points for a correct answer: 700 flat plus up to 300 for speed (full bonus inside the first sixth of the time: 2 s of 12). limit: the time they really had */
  speedPoints(ms, limit, max = 1000) { const free = limit / 6; return Math.round((max * 0.7 + max * 0.3 * clamp(1 - (ms - free) / (limit - free), 0, 1)) / 10) * 10; }

  say(text, o) { return this.game.host.say(text, { signal: this.signal, ...o }); }
  line(key, vars, o) { return this.game.host.line(key, vars, { signal: this.signal, ...o }); }
  /** who the host is talking to, while they talk: { to: 'one' | 'all' | 'self', p, by }, then null. See tv/show.js */
  address(o) { if (!o || !this.signal.aborted) address(this.tv, this, o || null); }
  sfx(name, o) { if (name === 'drumroll') this.quiet(4000); else if (name === 'reveal') this.host.free('beat'); this.audio.sfx(name, o); }
  /** null stops the music for a moment; in a studio round the low bed comes in by itself after `rest` ms (1100; 0 = it stays silent), so that nothing between an answer and the next question is dead air */
  music(bed, o) {
    if (bed === 'buzzwait') this.quiet(20000); else this.host.free('beat'); this.audio.music(bed, o); const mine = (this._bed = (this._bed || 0) + 1), r = this.round, rest = o && o.rest !== undefined ? o.rest : 1100;
    if (bed === null && rest && r.kind && r.kind !== 'mini' && r.id !== 'finale') this.wait(rest).then(() => { if (mine === this._bed) this.audio.music('quiet', { go: true }); }, () => {});
  }

  // ---------- the host's manners: see director.js. He also keeps quiet by himself after look('Read…'), during ask() and under a drumroll ----------
  /** decides when the host speaks */
  get host() { return this.game.host.director; }
  /** a decisive moment is coming: the host says nothing for so long, or until the reveal sound or other music */
  quiet(ms = 4000) { this.host.hold('beat', ms); }
  /** call just before a knockout: by = the rival who did it, or null for nobody but p. The host's next line about p being out fits */
  blame(by, p) { this.host.blame(by, p); }
  /** resolves when he has finished his sentence, after ms at the latest: before leaving a screen he is talking about. Not in the middle of a jungle game */
  async landed(ms = 4200) { await this.game.host.finished(ms); this.check(); }

  end() { if (this.round.kind && !this.told) { this.told = true; this.host.round(this.players); } this.host.free(); this.address(null); this.ac.abort(); for (const h of [...this.handles]) h.close(); }
}
