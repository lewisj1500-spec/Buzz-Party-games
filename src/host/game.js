// The show runner: seats, lobby, running order, scoreboard, pause and recovery.
import { Clock, AbortError } from './clock.js';
import { RoundCtx } from './ctx.js';
import { HostSession } from '../net/session.js';
import { ROUNDS, buildShow } from './rounds/index.js';
import { cleanName, shuffle, pick, store, clamp } from '../shared/util.js';
import { PLAYER_LOOKS, MAX_PLAYERS, SHOW } from '../shared/brand.js';

const BOT_NAMES = ['Biscuit', 'Turnip', 'Wellington', 'Pickle', 'Gravy', 'Noodle', 'Crumpet', 'Sprocket', 'Marmot', 'Trifle', 'Bobbin', 'Kipper'];

export class Game {
  constructor({ clock, tv, host, audio, questions, params }) {
    Object.assign(this, { tv, host, audio, questions, params });
    this.clock = clock || new Clock(); this.players = []; this.handles = new Map(); this.phase = 'lobby'; this.ctx = null; this.vip = null;
    this.speed = +params.get('speed') || 0; // tests can run the show faster
    this.settings = { length: 'quick', level: 'mixed', mode: 'mix', voice: true, ...store.get('settings', {}) };
    this.net = new HostSession({
      hello: (cid, m) => this._hello(cid, m), input: (cid, m, t) => this._input(cid, m, t), fast: (cid, m) => this._fast(cid, m),
      cmd: (cid, c, a) => this._cmd(cid, c, a), link: (cid, up) => this._link(cid, up),
    });
    host.game = this; this._wake = null;
  }
  byId(id) { return this.players.find((p) => p.id === id); }
  byCid(cid) { return this.players.find((p) => p.cid === cid); }

  // ---------- seats ----------
  _hello(cid, m) {
    let p = this.byCid(cid);
    if (p && p.gone) { p.gone = false; }
    if (!p) {
      if (this.players.filter((x) => !x.bot && !x.gone).length >= MAX_PLAYERS) return 'full';
      if (this.players.filter((x) => !x.gone).length >= MAX_PLAYERS) this._removeBot();
      const used = new Set(this.players.filter((x) => !x.gone).map((x) => x.look));
      const want = Number.isInteger(m.look) && m.look >= 0 && m.look < PLAYER_LOOKS.length && !used.has(m.look) ? m.look : PLAYER_LOOKS.findIndex((_, i) => !used.has(i));
      p = this._seat({ cid, name: this._uniqueName(cleanName(m.name) || PLAYER_LOOKS[want].name), look: want });
      // someone joining mid-show starts level with last place, not from nothing
      if (this.phase !== 'lobby') p.score = Math.min(...this.players.filter((x) => x !== p && !x.gone).map((x) => x.score), Infinity) % Infinity || 0;
      this.tv.joined(p); this.audio.sfx('join', { player: p.look }); this.host.joined(p);
    } else if (this.phase === 'lobby' && m.name && cleanName(m.name) !== p.name) { p.name = this._uniqueName(cleanName(m.name), p); this.tv.seats(this.players); }
    if (!this.vip || this.vip.gone || !this.vip.up) this.vip = p;
    p.up = true;
    if (!p.view) p.view = this.phase === 'lobby' ? this._lobbyView(p) : { w: 'look', p: { text: 'You’re in! You join at the next question.' }, vid: 0 };
    queueMicrotask(() => { this._send(p); if (this.phase === 'lobby') this._lobbyAll(); });
    return false;
  }
  _uniqueName(n, self) { let out = n, i = 2; while (this.players.some((p) => p !== self && !p.gone && p.name.toLowerCase() === out.toLowerCase())) out = `${n.slice(0, 10)} ${i++}`; return out; }
  _seat(o) {
    const look = PLAYER_LOOKS[o.look];
    const p = { id: 'p' + (this._pid = (this._pid || 0) + 1), score: 0, up: true, gone: false, bot: false, rtt: 0, color: look.color, ink: look.ink, avatar: o.look, stats: { right: 0, asked: 0, fastest: Infinity, streak: 0, best: 0 }, ...o };
    this.players.push(p); return p;
  }
  addBot() {
    const live = this.players.filter((p) => !p.gone); if (live.length >= MAX_PLAYERS) return;
    const used = new Set(live.map((p) => p.look)); const look = PLAYER_LOOKS.findIndex((_, i) => !used.has(i));
    const name = pick(BOT_NAMES.filter((n) => !live.some((p) => p.name === n)));
    const p = this._seat({ bot: true, cid: 'bot' + Math.random(), name, look, skill: 0.35 + Math.random() * 0.4 });
    this.tv.joined(p); this.audio.sfx('join', { player: p.look }); this._lobbyAll();
  }
  _removeBot() { const b = [...this.players].reverse().find((p) => p.bot && !p.gone); if (b) this.remove(b); }
  remove(p) {
    p.gone = true; if (!p.bot) this.net.forget(p.cid, 'removed');
    if (this.vip === p) this.vip = this.players.find((x) => x.up && !x.bot && !x.gone) || null;
    if (this.phase === 'lobby') this.players = this.players.filter((x) => x !== p);
    this.tv.seats(this.players); this._lobbyAll();
  }
  _link(cid, up) {
    const p = this.byCid(cid); if (!p) return; p.up = up; this.tv.seats(this.players);
    if (!up && this.vip === p) { const n = this.players.find((x) => x.up && !x.bot && !x.gone); if (n) { this.vip = n; this._send(n); } }
    // everybody vanished (Wi-Fi blip): hold the show until someone is back
    const humans = this.players.filter((x) => !x.bot && !x.gone);
    if (this.phase !== 'lobby' && humans.length && humans.every((x) => !x.up)) this.pause('Waiting for phones to reconnect');
    else if (up && this.autoPaused) this.resume();
  }

  // ---------- phones ----------
  setView(p, view) { p.view = view; this._send(p); }
  _send(p) {
    if (p.bot || p.gone) return;
    const rank = 1 + this.players.filter((x) => !x.gone && x.score > p.score).length;
    this.net.view(p.cid, { ...p.view, me: { name: p.name, look: p.look, score: p.score, rank, of: this.players.filter((x) => !x.gone).length }, vip: this.vip === p, phase: this.phase, paused: this.clock.paused });
  }
  sendAll() { this.players.forEach((p) => this._send(p)); }
  /** a moment the player feels: 'good' 'bad' 'win' 'turn' 'hit' 'robbed' 'boom' 'tick', or 'fuse' with {ms, from, to} (gap between ticks) */
  fx(p, k, o) { if (!p.bot) this.net.fx(p.cid, { ...o, k }); }
  patch(p, vid, d) { if (!p.bot) this.net.patch(p.cid, { vid, p: d }); }
  _input(cid, m, arrived) { const p = this.byCid(cid), h = this.handles.get(m.vid); if (!p || !h) return; p.rtt = this.net.links.get(cid).rtt; h.input(p, String(m.k), m.d, +m.at || 0, arrived); }
  _fast(cid, m) { const p = this.byCid(cid), h = this.handles.get(m.vid); if (p && h) h.fast(p, m.d); }
  _lobbyView(p) { return { w: 'lobby', vid: 0, p: { count: this.players.length, bots: this.players.filter((x) => x.bot).length, settings: this.settings, vipName: this.vip ? this.vip.name : '', taken: this.players.filter((x) => !x.gone).map((x) => x.look) } }; }
  _lobbyAll() { if (this.phase !== 'lobby') return; for (const p of this.players) { p.view = this._lobbyView(p); this._send(p); } this.tv.seats(this.players); this.tv.lobby(this); }

  /** Remote-control actions, from the lead phone or the TV keyboard/remote. */
  _cmd(cid, c, a) {
    const p = this.byCid(cid); if (!p) return;
    if (c === 'react') { if ((a === 'dome' || [0, 1, 2, 3].includes(a)) && !(p.lastReact > this.clock.t() - 400)) { p.lastReact = this.clock.t(); this.tv.react(p, a); } return; }
    if (c === 'look' && this.phase === 'lobby' && PLAYER_LOOKS[a] && !this.players.some((x) => !x.gone && x.look === a)) { const l = PLAYER_LOOKS[a]; Object.assign(p, { look: a, avatar: a, color: l.color, ink: l.ink }); this._lobbyAll(); return; }
    if (c === 'name' && this.phase === 'lobby') { p.name = this._uniqueName(cleanName(a) || p.name, p); this._lobbyAll(); return; }
    if (c === 'leave') return this.remove(p);
    if (p === this.vip) this.control(c, a);
  }
  control(c, a) {
    if (c === 'start' && this.phase === 'lobby' && this.players.length) this.run();
    else if (c === 'bot' && this.phase === 'lobby') this.addBot();
    else if (c === 'unbot' && this.phase === 'lobby') this._removeBot();
    else if (c === 'set' && this.phase === 'lobby' && a && a.k in this.settings) { this.settings[a.k] = a.v; store.set('settings', this.settings); this.host.enabled = this.settings.voice; this._lobbyAll(); }
    else if (c === 'pause') this.clock.paused ? this.resume() : this.pause('Paused');
    else if (c === 'skip' && this.ctx) { if (this.clock.paused) this.resume(); this.ctx.end(); }
    else if (c === 'again' && this.phase === 'end') this._again && this._again();
    else if (c === 'quit' && this.phase !== 'lobby') { this.quit = true; if (this.clock.paused) this.resume(); if (this.ctx) this.ctx.end(); this._again && this._again(); }
  }
  pause(why) { if (this.phase === 'lobby' || this.clock.paused) return; this.autoPaused = why !== 'Paused'; if (this.host.stop) this.host.stop(); this.clock.pause(); this.audio.pause(true); this.tv.paused(why); this.sendAll(); }
  resume() { if (!this.clock.paused) return; this.autoPaused = false; this.clock.resume(); this.audio.pause(false); this.tv.paused(null); this.sendAll(); }

  // ---------- show ----------
  scored(p, d, why) { this.tv.scored(p, d, why); }
  standings() { return this.players.filter((p) => !p.gone).sort((a, b) => b.score - a.score); }

  async run() {
    if (this.phase !== 'lobby') return;
    this.phase = 'show'; this.quit = false; this._again = null;
    for (const p of this.players) { p.score = 0; p.stats = { right: 0, asked: 0, fastest: Infinity, streak: 0, best: 0 }; }
    try { if (navigator.wakeLock) this._wake = await navigator.wakeLock.request('screen'); } catch { /* not available */ }
    this.tv.showtime(this.players);
    const only = this.params.get('round');
    const show = only ? only.split(',').map((id) => ROUNDS.find((r) => r.id === id)).filter(Boolean) : buildShow(this.settings, this.players.length);
    this.tv.world.next(show[0]); this.host.ahead([`intro_${show[0].id}`]);
    if (!only) await this._segment({ id: 'open' }, (c) => this.host.opening(c));
    for (let i = 0; i < show.length && !this.quit; i++) {
      const r = show[i]; if (this.players.filter((p) => !p.gone).length < (r.min || 1)) continue;
      this.index = i; this.total = show.length;
      const done = await this._segment(r, async (c) => {
        c.music('sting'); c.look(r.name); c.line(`intro_${r.id}`, {}, { wait: false });
        await this.tv.titleCard(c, r, i, show.length);
        await r.play(c);
      });
      if (this.quit) break;
      this.tv.world.next(show[i + 1]); this.host.ahead(show[i + 1] ? [`intro_${show[i + 1].id}`, 'leader', 'last', i === show.length - 2 ? 'beforefinale' : 'halfway'] : ['winner', 'tie', 'goodbye']);
      if (i < show.length - 1) await this._segment({ id: 'scores' }, (c) => { this._gossip(c, show.length - i - 1); return this.tv.scoreboard(c, this.standings(), done && done.gains, show.length - i - 1); });
    }
    if (!this.quit) { this.phase = 'end'; await this._segment({ id: 'podium' }, (c) => { const s = this.standings(), tie = s[1] && s[1].score === s[0].score; c.line(tie ? 'tie' : 'winner', { p: s[0] }, { wait: false }); return this.tv.podium(c, s); }); }
    if (!this.quit) this.host.line('goodbye', {}, { wait: false, polite: true });
    if (!this.quit) await new Promise((r) => { this._again = r; this.players.forEach((p) => { p.view = { w: 'end', vid: 0, p: { rank: 1 + this.standings().findIndex((x) => x === p), name: p.name } }; this._send(p); }); });
    this._again = null; this.phase = 'lobby'; this.players = this.players.filter((p) => !p.gone); this.handles.clear();
    if (this._wake) { this._wake.release().catch(() => {}); this._wake = null; }
    this.tv.world.clear(); this.tv.world.line(); this.audio.music('lobby'); this.tv.toLobby(this); this._lobbyAll();
  }
  _gossip(c, left) { const s = this.standings(), last = s[s.length - 1], r = Math.random(); if (left === 1) c.line('beforefinale', {}, { wait: false }); else if (s.length > 2 && r < 0.3 && last.score < s[0].score) c.line('last', { p: last }, { wait: false }); else if (r < 0.75 && s[0].score) c.line('leader', { p: s[0] }, { wait: false }); else if (this.index === Math.floor(this.total / 2)) c.line('halfway', {}, { wait: false }); }
  /** Run one part of the show. A crash or a skip in one part never ends the evening. */
  async _segment(r, fn) {
    const c = (this.ctx = new RoundCtx(this, r));
    try { await fn(c); } catch (e) { if (!(e instanceof AbortError) && e.name !== 'AbortError') { console.error(`[${r.id}]`, e); (window.__errors = window.__errors || []).push(`${r.id}: ${e.stack || e}`); } }
    finally { c.end(); if (r.id !== 'podium') { this.tv.world.clear(); this.tv.world.line(); } /* the winner keeps celebrating until the next show */ this.ctx = null; this.tv.clearTimer(); this.handles.clear(); }
    return c;
  }
}
