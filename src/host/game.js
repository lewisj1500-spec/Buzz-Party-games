// The show runner: seats, lobby, running order, scoreboard, pause and recovery.
import { Clock, AbortError } from './clock.js';
import { RoundCtx } from './ctx.js';
import { HostSession } from '../net/session.js';
import { Running, roundOf, SPINNER } from './rounds/index.js';
import { carry } from '../scene/hall.js';
import { winner, due, LEVY } from './prizes.js';
import { sync, TYPICAL } from './sync.js';
import { whose } from './spin.js';
import { evening, VERSIONS } from './evening.js';
import { gags } from './gags.js';
import { ready } from './ready.js';
import { GO } from './ready-rules.js';
import { spin, offer, early, away, home, intro } from '../tv/show.js';
import { opening } from '../tv/opening.js';
import { farewell } from '../tv/farewell.js';
import { cleanName, pick, store } from '../shared/util.js';
import { paceOf } from '../shared/pace.js';
import { PLAYER_LOOKS, MAX_PLAYERS, OFFER, SHOW } from '../shared/brand.js';

const BOT_NAMES = [1, 2, 3, 4, 5].map((n) => 'Robot ' + n); // never something that could pass for a person's name

export class Game {
  constructor({ clock, tv, host, audio, questions, params }) {
    Object.assign(this, { tv, host, audio, questions, params });
    this.clock = clock || new Clock(); this.players = []; this.handles = new Map(); this.phase = 'lobby'; this.ctx = null; this.vip = null;
    this.lag = params.has('lag') ? +params.get('lag') || 0 : store.get('lag', TYPICAL); this.speed = +params.get('speed') || 0; // tests can run the show faster
    this.settings = { length: 'quick', level: 'mixed', mode: 'mix', voice: true, vic: 'clean', time: 'normal', ...store.get('settings', {}) }; this.settings.time = paceOf(this.settings.time); if (!VERSIONS.includes(this.settings.vic)) this.settings.vic = 'clean';
    this.net = new HostSession({
      hello: (cid, m) => this._hello(cid, m), input: (cid, m, t) => this._input(cid, m, t), fast: (cid, m) => this._fast(cid, m),
      cmd: (cid, c, a) => this._cmd(cid, c, a), link: (cid, up) => this._link(cid, up),
    });
    host.game = this; evening.choose(this.settings.vic); gags.attach({ host, tv, game: this }); this._wake = null; this.spinner = SPINNER;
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
      p = this._seat({ cid, name: this._uniqueName(cleanName(m.name) || PLAYER_LOOKS[want].name), look: want, who: OFFER.includes(m.who) ? m.who : this._spare(want) });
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
  /** a character nobody has yet: the one asked for if it is free, or else the next one on offer */
  _spare(first) { const used = this.players.filter((x) => !x.gone).map((x) => x.who), n = OFFER.length, at = Math.max(0, OFFER.indexOf(first)); for (let i = 0; i < n; i++) if (!used.includes(OFFER[(at + i) % n])) return OFFER[(at + i) % n]; return OFFER[at]; }
  _seat(o) {
    const look = PLAYER_LOOKS[o.look];
    const p = { id: 'p' + (this._pid = (this._pid || 0) + 1), score: 0, up: true, gone: false, bot: false, rtt: 0, color: look.color, ink: look.ink, avatar: o.look, stats: { right: 0, asked: 0, fastest: Infinity, streak: 0, best: 0 }, ...o };
    this.players.push(p); return p;
  }
  addBot() {
    const live = this.players.filter((p) => !p.gone); if (live.length >= MAX_PLAYERS) return;
    const used = new Set(live.map((p) => p.look)); const look = PLAYER_LOOKS.findIndex((_, i) => !used.has(i));
    const name = BOT_NAMES.find((n) => !live.some((p) => p.name === n)) || 'Robot';
    const p = this._seat({ bot: true, cid: 'bot' + Math.random(), name, look, who: this._spare(OFFER[Math.floor(Math.random() * OFFER.length)]), skill: 0.35 + Math.random() * 0.4 });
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
  setView(p, view) { view.at = this.clock.t(); p.view = view; this._send(p); }
  _send(p) {
    if (p.bot || p.gone) return;
    const rank = 1 + this.players.filter((x) => !x.gone && x.score > p.score).length;
    const v = p.view, old = v.at === undefined ? 0 : this.clock.t() - v.at, late = old > 0 && v.p && v.p.left > 0 ? { p: { ...v.p, left: Math.max(0, v.p.left - old) } } : null; // a phone that comes back while somebody types: their clock has gone on
    this.net.view(p.cid, { ...v, ...late, at: undefined, t: p.view.t ? { left: Math.max(0, Math.round(p.view.t.at - this.clock.t())), ms: Math.round(p.view.t.ms) } : undefined, me: { name: p.name, look: p.look, who: p.who, score: p.score, rank, of: this.players.filter((x) => !x.gone).length }, vip: this.vip === p, phase: this.phase, paused: this.clock.paused, wild: this.tv.root.dataset.skin === 'jungle' || undefined });
  }
  sendAll() { this.players.forEach((p) => this._send(p)); }
  /** a moment the player feels: 'good' 'bad' 'win' 'turn' 'hit' 'robbed' 'boom' 'tick', or 'fuse' with {ms, from, to} (gap between ticks) */
  fx(p, k, o) { if (!p.bot) this.net.fx(p.cid, { ...o, k }); }
  patch(p, vid, d) { if (!p.bot) this.net.patch(p.cid, { vid, p: d }); }
  _input(cid, m, arrived) { const p = this.byCid(cid), h = this.handles.get(m.vid); if (!p || !h) return; p.rtt = this.net.links.get(cid).rtt; h.input(p, String(m.k), m.d, +m.at || 0, arrived); }
  _fast(cid, m) { const p = this.byCid(cid), h = this.handles.get(m.vid); if (p && h) h.fast(p, m.d); }
  _lobbyView(p) { return { w: 'lobby', vid: 0, p: { lag: store.get('lag', null), count: this.players.length, bots: this.players.filter((x) => x.bot).length, settings: this.settings, vipName: this.vip ? this.vip.name : '', taken: this.players.filter((x) => !x.gone).map((x) => x.look), cast: this.players.filter((x) => !x.gone).map((x) => [x.who, x.name, x.look]), has: PLAYER_LOOKS.map((_, i) => { const x = this.players.find((q) => !q.gone && q.look === i); return x ? x.name : ''; }) } }; }
  _lobbyAll() { if (this.phase !== 'lobby') return; for (const p of this.players) { p.view = this._lobbyView(p); this._send(p); } this.tv.seats(this.players); this.tv.lobby(this); }

  /** Remote-control actions, from the lead phone or the TV keyboard/remote. */
  _cmd(cid, c, a) {
    const p = this.byCid(cid); if (!p) return;
    if (c === 'react') { if ((a === 'dome' || [0, 1, 2, 3].includes(a)) && !(p.lastReact > this.clock.t() - 400)) { p.lastReact = this.clock.t(); this.tv.react(p, a); } return; }
    if (c === 'look' && this.phase === 'lobby' && PLAYER_LOOKS[a] && !this.players.some((x) => !x.gone && x.look === a)) { const l = PLAYER_LOOKS[a]; Object.assign(p, { look: a, avatar: a, color: l.color, ink: l.ink }); this._lobbyAll(); return; }
    if (c === 'who' && this.phase === 'lobby') { if (OFFER.includes(a) && a !== p.who) { p.who = a; this._lobbyAll(); } return; }
    if (c === 'name' && this.phase === 'lobby') { p.name = this._uniqueName(cleanName(a) || p.name, p); this._lobbyAll(); return; }
    if (c === 'leave') return this.remove(p);
    if (p === this.vip || (c === 'skip' && a === 'soft' && this.ctx && this.ctx.anyskip)) this.control(c, a);
  }
  control(c, a) {
    if (c === 'start' && this.phase === 'lobby' && this.players.length) this.run();
    else if (c === 'bot' && this.phase === 'lobby') this.addBot();
    else if (c === 'unbot' && this.phase === 'lobby') this._removeBot();
    else if (c === 'set' && this.phase === 'lobby' && a && a.k in this.settings && (a.k !== 'vic' || VERSIONS.includes(a.v)) && (a.k !== 'time' || paceOf(a.v) === a.v)) { this.settings[a.k] = a.v; store.set('settings', this.settings); evening.choose(this.settings.vic); this.host.enabled = this.settings.voice; this._lobbyAll(); }
    else if (c === 'sync' && this.phase === 'lobby' && this.players.some((p) => p.up && !p.bot && !p.gone)) this._sync();
    else if (c === 'pause') this.clock.paused ? this.resume() : this.pause('Paused');
    else if (c === 'skip' && this.ctx && this.ctx.round.id !== 'bye' && (a !== 'soft' || this.ctx.round.soft)) { if (this.clock.paused) this.resume(); this.ctx.end(); }
    else if (c === 'again' && this.phase === 'end') this._again && this._again();
    else if (c === 'quit' && this.phase !== 'lobby') { this.quit = true; if (this.clock.paused) this.resume(); if (this.ctx) this.ctx.end(); this._again && this._again(); }
  }
  pause(why) { if (this.phase === 'lobby' || this.clock.paused) return; this.autoPaused = why !== 'Paused'; this.clock.pause(); /* what he is saying waits too, and goes on where it was: audio.pause() */ this.audio.pause(true); this.tv.paused(why); this.sendAll(); }
  resume() { if (!this.clock.paused) return; this.autoPaused = false; this.clock.resume(); this.audio.pause(false); this.tv.paused(null); this.sendAll(); }

  // ---------- show ----------
  scored(p, d, why) { this.tv.scored(p, d, why); }
  standings() { return this.players.filter((p) => !p.gone).sort((a, b) => b.score - a.score); }

  /** the check by itself, from the lobby */
  async _sync() { this.phase = 'show'; this.quit = false; this.tv.showtime(this.players); await this._segment({ id: 'sync', soft: true }, (c) => sync(c, this)); this.phase = 'lobby'; this.tv.toLobby(this); this._lobbyAll(); }

  async run() {
    if (this.phase !== 'lobby') return;
    if (!this.params.get('round') && this.settings.mode !== 'quiz' && this.players.filter((p) => !p.gone).length === 1) { this.addBot(); this.addBot(); } // nobody to push off a platform: two robots play along, and the button said so. Alone there would only be the oldest jungle games
    this.phase = 'show'; this.quit = false; this._again = null; evening.choose(this.settings.vic);
    for (const p of this.players) { p.score = 0; p.stats = { right: 0, asked: 0, fastest: Infinity, streak: 0, best: 0 }; } { const s = this.tv.world.sets.studio; if (s && s.fresh) s.fresh(); }
    try { if (navigator.wakeLock) this._wake = await navigator.wakeLock.request('screen'); } catch { /* not available */ }
    if (this.tv.world.missing().length) await this._segment({ id: 'ready', soft: true }, async (c) => { this.tv.hold('Starting as soon as everybody is here'); c.look('Starting as soon as everybody is here'); await Promise.race([this.tv.world.full(), c.wait(60000)]); await c.wait(900); }); /* started very quickly: the lobby stays until the last of them has come up */
    this.tv.showtime(this.players); this.tv.world.only(); for (const p of this.players) { p.prize = null; p.spun = 0; } this.log = new Map(); this._brief = false; gags.begin(); this._chaos();
    const only = this.params.get('round'), live = () => this.players.filter((p) => !p.gone), asked = only ? only.split(',').map(roundOf).filter(Boolean).map((round) => ({ key: round.key || round.id, sort: round.kind === 'mini' ? 'jungle' : 'game', name: round.name, round })) : null;
    const plan = asked ? null : new Running(this.settings, live().length), total = (this.total = asked ? asked.length : plan.total); evening.begin(total); let x = asked ? asked[0] : plan.next(0);
    if (x) { this.tv.world.next(x.round); this.host.ahead([`intro_${x.round.id}`]); }
    if (!asked && !this.quit) await this._segment({ id: 'open', soft: true }, async (c) => { this.host.ahead(['right', 'wrong', 'allright', 'allwrong', 'out', 'outwho', 'lasttwo', 'spare', 'minigood', 'minibad']); this.host.ahead(['allready'], { all: true, room: GO }); await opening(this.tv, c, live, this.host); });
    if (evening.night && x && x.round.kind !== 'mini' && x.round.id !== 'finale') gags.gap(['intro']); /* he has words with them before the first round, too */
    for (let i = 0; i < total && !this.quit; i++) {
      this.index = i; x = asked ? asked[i] : plan.next(i);
      if (!x) { // the wheel decides
        const fields = plan.fields(i), who = this._whoSpins(); if (!fields.length) break; let got = null; if (who) who.spun = i;
        if (who) await this._segment({ id: 'wheel' }, async (c) => { got = await spin(this.tv, c, fields, who, i, total); }); if (this.quit) break; x = got || fields[Math.floor(Math.random() * fields.length)];
      }
      if (plan) plan.take(x); if (live().length < (x.round.min || 1)) continue; const jungle = x.round.kind === 'mini', r = x.final ? { ...x.round, final: true, play: x.round.play } : x.round, last = i === total - 1; if (last && plan && total > 1) evening.finale();
      this.tv.world.next(r); this.host.ahead([`intro_${r.id}`, 'leader', 'last', last ? 'winner' : 'halfway']);
      await this._segment({ id: 'intro', soft: true }, (c) => (jungle ? away(this.tv, c, { ...x, round: r }, i, total) : intro(this.tv, c, x, i, total))); if (this.quit) break; if (this.tv.world.name !== (jungle ? 'jungle' : 'studio')) { this.tv.root.dataset.skin = jungle ? 'jungle' : 'studio'; await this.tv.world.use(jungle ? 'jungle' : 'studio'); }
      const done = await this._segment(r, async (c) => { if (jungle) carry(this.tv.world); await ready(c); await r.play(c); if (!jungle && !last && this.host.director.tonight('clap').length) { await c.landed(); if (await c.line('clap', {}, { wait: false })) { c.sfx('applause', { vol: 0.6 }); this.tv.world.cue('applause'); await c.wait(400); } } await c.landed(2600); }); if (this.quit) break;
      const top = Math.max(0, ...done.gains.values()), won = live().filter((p) => top > 0 && done.gains.get(p) === top); for (const p of won) { const l = this._of(p); if (jungle) l.jungle = (l.jungle || 0) + 1; } if (!r.final && r.id !== 'finale') for (const [p, pts] of done.gains) { /* the best round of the evening is a normal one: the pot and double points do not count */ const l = this._of(p); if (pts > 0 && (!l.best || pts > l.best.pts)) l.best = { name: x.name, pts }; }
      if (last) { evening.end(); if (jungle) await this._segment({ id: 'back', soft: true }, (c) => home(this.tv, c, won, r)); break; } evening.after(i + 1); const brief = (this._brief = jungle && i < total - 2 && !this._brief); /* straight from the jungle it goes on quickly, but not twice in a row */ gags.gap(this._ahead(jungle, i, total, asked ? asked[i + 1] : plan.next(i + 1)), { brief });
      if (!jungle) this._levy(done, x); const p = !asked && !this.quit && winner(done.gains, live()), d = p && due({ jungle, more: plan.junglesToCome, last: i === total - 2, solo: live().length < 2, only: plan.mode === 'mix' ? '' : plan.mode }); let id = Array.isArray(d) ? null : d, seen = false, first = null; const choose = async (c) => { seen = true; id = await offer(this.tv, c, p, d, first); };
      if (jungle) await this._segment({ id: 'back', soft: true }, async (c) => { await home(this.tv, c, won, r, p && !id ? () => { first = early(c, p, d); } : null); if (first) { /* the winner may choose on the way: no curtain in between, and what he is saying goes on */ this.tv.world.clear(); this.tv.world.line(); await choose(c); } });
      let prize = null; if (p && !this.quit) { if (!id && first && first.d !== null) id = d[first.d]; first = null; if (!id && !seen) await this._segment({ id: 'prize', soft: true }, choose); id = id || d[0]; p.prize = id; prize = { p, id, told: Array.isArray(d) }; }
      if (this.quit) break; this.tv.seats(this.players); if (i === total - 2 && !asked) for (const p of live()) if (p.prize) p.prize = 'head'; // whatever nobody used is worth a step in the finale
      await this._segment({ id: 'scores', soft: true }, async (c) => { await this.tv.scoreboard(c, this.standings(), { gains: done.gains, notes: done.notes, name: x.name, i, n: total, prize, brief, word: brief && !this.host.director.due ? null : () => this._gossip(c, total - i - 1, done.taken) }); await c.landed(); }); this.tv.seats(this.players);
    }
    if (!this.quit) { this.phase = 'end'; evening.end(); await this._segment({ id: 'podium' }, (c) => { const s = this.standings(), tie = s[1] && s[1].score === s[0].score, own = !tie && s.length && this.host.crown(s[0]); if (own) return this._crown(c, own, s); const end = this.tv.podium(c, s, this.log); /* first the picture, then the word */ c.line(tie ? 'tie' : 'winner', { p: s[0] }, { wait: false }); return end.then(() => gags.surely('end', c)); }); }
    if (!this.quit) { let go; const again = new Promise((r) => { go = r; }), s = this.standings(); this._again = () => { if (this.ctx) this.ctx.end(); go(); }; this.players.forEach((p) => { p.view = { w: 'end', vid: 0, p: { rank: 1 + s.findIndex((x) => x === p), name: p.name } }; this._send(p); }); await this._segment({ id: 'bye' }, (c) => farewell(this.tv, c, { list: s, host: this.host, lead: () => this.vip })); await again; }
    this._again = null; gags.begin(); evening.lobby(); this.phase = 'lobby'; this.players = this.players.filter((p) => !p.gone); this.handles.clear();
    if (this._wake) { this._wake.release().catch(() => {}); this._wake = null; }
    this.tv.world.clear(); this.tv.world.line(); this.audio.music('lobby'); this.tv.toLobby(this); this._lobbyAll();
  }
  /** tonight he has his own way to say who has won (host/voice.js, crown): first him, and nobody knows it yet; then the picture; then what he has to say to the winner, and the crew to him */
  async _crown(c, own, s) { this.tv.clearMarks(); this.tv.pods.hidden = true; this.tv.stage.replaceChildren(); this.tv.where('open'); c.look('And the winner is…'); c.music(null); c.sfx('drumroll', { dur: 2.4, vol: 0.6 }); await own.first(c); await this.tv.podium(c, s, this.log); await own.rest(c); await gags.surely('end', c); }
  /** the places between this round and the next where something can go wrong (gags.js), in order. x: the next round, null = the wheel decides */
  _ahead(jungle, i, total, x) { const last = i === total - 2; return [...(jungle ? ['arrive'] : []), ...(last ? [] : ['scores', 'bridge']) /* one round to go: he announces it, and that is enough */, ...(x ? [] : ['wheel']), ...(x && x.round.id === 'finale' ? ['finale'] : x && x.round.kind === 'mini' ? [] : ['intro'])]; }
  /** the studio's staff, the pile behind him and everything that comes loose: from the first show on, and the show doesn't wait for it */
  _chaos() { if (!this._mess) this._mess = import('../scene/chaos/index.js').then((m) => m.chaos({ tv: this.tv, world: this.tv.world, gags, evening })).catch((e) => console.error('chaos', e)); }
  _of(p) { let l = this.log.get(p); if (!l) this.log.set(p, (l = {})); return l; }
  /** who gets the wheel now, see whose() in spin.js */
  _whoSpins() { const x = whose(this.players.filter((p) => !p.gone && (p.up || p.bot)), this.spinner); this.inLine = x.inLine; return x.p; }
  /** the prize called Levy: at the end of a studio round its holder takes from whoever scored most in it */
  _levy(done, x) {
    for (const p of this.players) if (!p.gone && p.prize === 'levy' && x.round.id !== 'finale') {
      const v = this.players.filter((q) => q !== p && !q.gone && q.score > 0).sort((a, b) => (done.gains.get(b) || 0) - (done.gains.get(a) || 0) || b.score - a.score)[0]; if (!v) continue; const n = Math.min(LEVY, v.score);
      v.score -= n; p.score += n; done.gains.set(v, (done.gains.get(v) || 0) - n); done.gains.set(p, (done.gains.get(p) || 0) + n); done.spend(p, `Levy: ${n} from ${v.name}`); done.note(v, `Levy: ${n} to ${p.name}`); this.fx(v, 'robbed'); this.fx(p, 'good'); done.taken = v; this.tv.scored(p, n); this.tv.scored(v, -n);
    }
  }
  /** what he has to say about the scores: a robbery first, otherwise the director looks for news. taken: whoever has just been robbed (Levy). → is he going to say something? */
  async _gossip(c, left, taken) {
    const s = this.standings(), last = s[s.length - 1], o = { wait: false, signs: true, room: this.index ? 5200 : 7400 }; /* short ones between the rounds: the game goes on */ if (left === 1) return c.line('beforefinale', {}, { ...o, room: 7400 }); if (taken && await c.line(Math.random() < 0.65 ? 'robbed' : 'levy', { p: taken }, { ...o, sure: true })) return true;
    if (this.index + 1 === Math.round(this.total / 2) && Math.random() < 0.5) return c.line('halfway', {}, o); if (s.length > 2 && Math.random() < 0.35 && last.score < s[0].score) return c.line('last', { p: last }, o); return s[0].score ? c.line('leader', { p: s[0] }, o) : false;
  }
  /** Run one part of the show. A crash or a skip in one part never ends the evening. */
  async _segment(r, fn) {
    const c = (this.ctx = new RoundCtx(this, r));
    try { await fn(c); } catch (e) { if (!(e instanceof AbortError) && e.name !== 'AbortError') { console.error(`[${r.id}]`, e); (window.__errors = window.__errors || []).push(`${r.id}: ${e.stack || e}`); } }
    finally { c.end(); this.tv.world.film = null; this.tv.overlay.hidden = true; if (r.id !== 'podium' && r.id !== 'bye' && !(this.tv.world.hall && this.tv.world.hall.keep)) { this.tv.tell(); /* "+1,000" from a scoreboard that somebody skipped */ this.tv.world.clear(); this.tv.world.line(); } /* the winner keeps celebrating until the next show */ this.ctx = null; this.tv.clearTimer(); this.handles.clear(); }
    return c;
  }
}
