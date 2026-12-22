// The API every round is written against. See docs/ROUND-API.md.
import { AbortError } from './clock.js';
import { clamp, now, el } from '../shared/util.js';

let VID = 1;

export class RoundCtx {
  constructor(game, round, opts = {}) {
    this.game = game; this.round = round; this.opts = opts;
    this.clock = game.clock; this.audio = game.audio; this.questions = game.questions;
    this.ac = new AbortController(); this.signal = this.ac.signal;
    this.handles = new Set(); this.gains = new Map();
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
  wait(ms) { return this.clock.wait(ms / this.k, this.signal); }
  raf(fn) { const k = this.k; return this.clock.raf((dt, t) => fn(dt * k, t * k), this.signal); }
  check() { if (this.signal.aborted) throw new AbortError(); }

  /** Replace the round area on the TV with a node (cross-fades). Returns the node. */
  screen(node) { this.check(); return this.game.tv.show(node); }
  canvas() { const c = el('canvas.fill', { width: 1920, height: 1080 }); this.screen(c); return c.getContext('2d'); }

  /** Show something on phones without expecting input. to: player | array | undefined = everyone */
  view(w, p, to) { for (const pl of this._to(to)) this.game.setView(pl, { w, p: typeof p === 'function' ? p(pl) : p || {}, vid: 0 }); }
  /** "Look at the TV" screen */
  look(text, to) { this.view('look', { text }, to); }
  fx(pl, k, o) { this.game.fx(pl, k, o); }

  _to(to) { return to === undefined ? this.players : Array.isArray(to) ? to : [to]; }

  /**
   * Open an interactive widget on phones and stream inputs.
   * o: {to, w, p: props|fn(player), input(player, kind, data, ms), fast(player, data), bot(player, emit, wait)}
   * `ms` is when the press happened on the phone, in show time since open (already latency-compensated).
   */
  open(o) {
    this.check();
    const vid = VID++, who = new Set(this._to(o.to)), t0 = this.clock.t(), k0 = this.k;
    const ac = new AbortController();
    const h = {
      vid, t0, open: true, who,
      input: (pl, k, d, wall, arrived) => {
        if (!h.open || !who.has(pl) || this.clock.paused) return;
        const a = this.clock.toGame(arrived);
        // trust the phone's own timestamp, but only within a sane window of when it reached us
        const at = wall ? clamp(this.clock.toGame(wall), Math.max(t0, a - 1500), a) : a - Math.min(150, (pl.rtt || 0) / 2);
        if (k0 !== 1 && !pl.bot && d && d.held) d = { ...d, held: d.held * k0 };
        if (k !== 'release') this.world.pressed(pl, d, k); else this.world.pressed(pl, d && d.b, k);
        if (o.input) o.input(pl, k, d, Math.max(0, at - t0) * k0);
      },
      fast: (pl, d) => { if (h.open && who.has(pl) && !this.clock.paused && o.fast) o.fast(pl, d); },
      /** replace the props on one phone (keeps the same widget mounted) */
      set: (pl, p) => { if (h.open && who.has(pl)) this.game.setView(pl, { w: o.w, p, vid }); },
      /** cheap, lossy prop update: for live meters etc. */
      patch: (pl, p) => { if (h.open && who.has(pl)) this.game.patch(pl, vid, p); },
      drop: (pl) => who.delete(pl),
      close: () => { if (!h.open) return; h.open = false; ac.abort(); this.handles.delete(h); },
    };
    this.handles.add(h); this.game.handles.set(vid, h);
    for (const pl of who) {
      this.game.setView(pl, { w: o.w, p: typeof o.p === 'function' ? o.p(pl) : o.p || {}, vid });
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
   *    onAnswer(player, ans, map), timer: true|false, bot(player) -> {after, d} | null}
   */
  async ask(o) {
    const got = new Map(), limit = o.ms || 15000, real = limit / this.k;
    let finish; const done = new Promise((r) => (finish = r));
    const enough = () => {
      if (typeof o.until === 'function') return o.until(got);
      if (o.until === 'first') return got.size > 0;
      return [...h.who].every((p) => got.has(p) || (!p.up && !p.bot) || p.gone);
    };
    const bot = o.bot && (async (pl, emit, wait) => { const b = o.bot(pl); if (b) { await wait(b.after); emit('a', b.d); } });
    const h = this.open({
      ...o, bot,
      input: (pl, k, d, ms) => {
        if (k !== 'a' || got.has(pl) || ms > limit + 60 || (o.ok && !o.ok(pl, d))) return;
        const a = { d, ms }; got.set(pl, a);
        if (o.onAnswer) o.onAnswer(pl, a, got);
        // a late packet can hold an earlier press, so linger briefly before closing on the first one
        if (enough()) this.clock.after(o.until === 'first' ? (o.grace === undefined ? 180 : o.grace) : 120, finish);
      },
    });
    const bar = o.timer === false ? null : this.game.tv.timer(real, this.clock);
    // people who leave mid-question must not hold everyone up
    const poll = setInterval(() => { if (h.who.size && enough() && got.size) finish(); }, 1000);
    try {
      await Promise.race([done, this.clock.wait(real + (o.grace === undefined ? 350 : o.grace), this.signal)]);
      this.check();
    } finally { clearInterval(poll); if (bar) bar.stop(); h.close(); }
    return new Map([...got].sort((a, b) => a[1].ms - b[1].ms));
  }

  /** Give (or take) points. Scores never go below zero. Returns the change actually applied. */
  award(pl, pts, why = '') {
    pts = Math.round(pts); const before = pl.score; pl.score = Math.max(0, pl.score + pts); const d = pl.score - before;
    this.gains.set(pl, (this.gains.get(pl) || 0) + d); this.game.scored(pl, d, why); return d;
  }
  /** Mini-game payout from best to worst. groups: array of arrays (ties share a place). */
  payout(groups, table = [2000, 1600, 1300, 1100, 950, 850, 750, 700, 650, 600, 550, 500]) {
    let i = 0; for (const g of groups) { const pts = table[Math.min(i, table.length - 1)]; for (const p of g) this.award(p, pts); i += g.length; }
  }
  /** Points for a correct answer: 700 flat plus up to 300 for speed (full bonus inside the first 2 s). */
  speedPoints(ms, limit, max = 1000) { return Math.round((max * 0.7 + max * 0.3 * clamp(1 - (ms - 2000) / (limit - 2000), 0, 1)) / 10) * 10; }

  say(text, o) { return this.game.host.say(text, { signal: this.signal, ...o }); }
  line(key, vars, o) { return this.game.host.line(key, vars, { signal: this.signal, ...o }); }
  sfx(name, o) { this.audio.sfx(name, o); }
  music(bed, o) { this.audio.music(bed, o); }

  end() { this.ac.abort(); for (const h of [...this.handles]) h.close(); }
}
