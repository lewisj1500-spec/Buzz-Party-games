// What goes wrong around Vic, and when. The gags themselves are staged elsewhere (src/scene/chaos/) and only register here: name, places, stages, how long, and what to do. This picks, keeps the time, and puts everything back.
//   import { gags } from '../host/gags.js';   gags.add({ name, places: ['bridge'], stages: '23', ms: 3200, bank?, version? = 'dirty' | 'clean' | 'both', can?(g), async play(g), end?(g) })
// g = { place, stage, merry, room, own, tv, world, set, host, c, players, signal, wait(ms), raf(fn(dt, t)), say(o), shot(shot, ms) }. Time only through wait() and raf(): they stand still in a pause, and wait() throws when somebody skips or the gag has overrun.
//
// How many: one thing between two rounds, two in the last stage of the dirty version and after a gap that had to be short, either a gag or a few words with the crew (crew.js), at a place that is still to come. Never the same twice in a show, nor within the next KEEP shows as long as there is anything else; then not two evenings running, then what was seen longest ago: a gap doesn't stay empty.
// The show asks: gap([places to come]) as a round is over, due(place) to know whether something is planned, run(place, c) to have it now. aside(c) is the small extra one behind the reveal of an answer, lone(place, c) a card that nobody answers: about one a round.
import { AbortError } from './clock.js';
import { evening } from './evening.js';
import { KEEP } from './director.js';

/** room: ms for a gag · crew: ms for an exchange (0 = none there) · own: the camera may move · look: it may, but only round to the crew and back (an exchange) · weight: how gladly it is used */
export const PLACES = {
  arrive: { room: 2600, crew: 0, own: false, weight: 2 }, scores: { room: 4800, crew: 12500, own: true, weight: 4 }, bridge: { room: 4800, crew: 10500, own: true, weight: 3 }, wheel: { room: 2400, crew: 0, own: false, weight: 2 },
  intro: { room: 2400, crew: 8000, own: false, look: true, weight: 1 }, reveal: { room: 1800, crew: 0, own: false, weight: 0 }, finale: { room: 3000, crew: 9500, own: false, look: true, weight: 3 }, end: { room: 4000, crew: 12000, own: false, look: true, weight: 3 },
};
/** may the camera go round to the crew there? */ const looks = (p) => PLACES[p].own || !!PLACES[p].look;
/** what happens there goes on while something else does: it costs no time */ const ALONG = ['arrive', 'wheel'];
/** ms a gag may take longer than it said */ const OVER = 700; /** ms of the contestants' faces after a scene that had the picture to itself, how often, and how often in one evening at most */ const FACES = 1500, OFTEN = 0.55, MOST = 2; const idOf = (d) => 'gag|' + d.name;

export class Gags {
  constructor(o = {}) { this.list = []; this.rnd = Math.random; this.show = null; this.evening = evening; this.over = OVER; Object.assign(this, o); this.begin(); }
  /** a new show: nothing planned, nothing running */ begin() { this.stop(); this.slots = []; this.owed = 0; this.aways = {}; this.cards = 0; this.cuts = 0; this.log = []; }
  add(d) {
    if (!d || !d.name || typeof d.play !== 'function' || !(d.places || []).length || d.places.some((p) => !PLACES[p]) || !/^\d+$/.test(d.stages || '')) { console.error('gag', d && d.name, 'needs name, places, stages and play()'); return this; }
    this.list = this.list.filter((x) => x.name !== d.name).concat({ version: 'dirty', ms: 2500, ...d }); return this;
  }
  /** o: { host, tv, game } */ attach(o) { this.show = o; return this; }
  get dir() { return this.show.host.director; }

  // ---- what could happen
  _ctx(d, place, c, ac) {
    const { host, tv } = this.show, P = PLACES[place], k = c.k || 1, w = tv.world, check = () => { if (ac.signal.aborted) throw new AbortError(); };
    return { place, stage: this.evening.stage, merry: this.evening.merry, room: P.room, own: P.own, tv, world: w, set: w && w.set, host, c, players: c.players || [], signal: ac.signal,
      wait: (ms) => c.clock.wait(ms / k, ac.signal), raf: (fn) => c.clock.raf((dt, t) => fn(dt * k, t * k), ac.signal), say: (o = {}) => (ac.signal.aborted || !d.bank ? Promise.resolve(false) : host.quip(d.bank, { signal: ac.signal, ...o, began: (ms, voice) => { ac.until(ms + 2200); /* and what comes after his line belongs to it: that is where the joke is */ if (o.began) o.began(ms, voice); } })), shot: (s, ms = 0) => { check(); if (P.own && w && w.on) w.shot(s, ms); } };
  }
  _can(d, place, room) {
    const e = this.evening, g = this.show; if (!d.places.includes(place) || !d.stages.includes(String(e.stage)) || (d.version !== 'both' && d.version !== e.version) || d.ms > room) return false;
    const w = g.tv.world; if (!w || !w.on) return false; if (d.can) try { return !!d.can({ place, stage: e.stage, merry: e.merry, tv: g.tv, world: w, set: w.set, host: g.host }); } catch (err) { console.error('gag', d.name, err); return false; } return true;
  }
  /** lax: director.js, rested() */
  pick(place, room = PLACES[place].room, lax = 0) { const l = this.dir.rested(this.list.filter((d) => this._can(d, place, room)).map((d) => ({ id: idOf(d), d })), lax); return l.length ? l[Math.floor(this.rnd() * l.length)].d : null; }

  // ---- when
  /** between two rounds: places = the ones that are still to come, in order. brief: the way back from the jungle was long enough, so only what costs no time, and the next gap may have two things. Which kind comes first there is left to the same rule as ever: in a mixed show nearly every such gap follows a jungle game, and always the crew first left no room for the gags */
  gap(places, { brief } = {}) {
    if (brief) places = places.filter((p) => ALONG.includes(p)); this.slots = []; const owed = this.owed, n = brief ? 1 : Math.min(2, (this.evening.dirty && this.evening.stage >= 3 ? 2 : 1) + owed), left = places.filter((p) => PLACES[p] && PLACES[p].weight), e = this.evening, had = this.log.filter((x) => x[1] === 'gag').length, all = this.list.filter((d) => d.version === 'both' || d.version === e.version).length, /* what there is has to last for KEEP more evenings, and a long one doesn't use it all up at the beginning */ enough = had >= Math.max(1, Math.ceil(all / (KEEP + 1) * e.merry)), own = !brief && this.show && places.some((p) => PLACES[p] && PLACES[p].crew && this.show.host.crew.special(p, looks(p))), /* tonight's own come first */ kinds = !brief && (own || enough || this.rnd() < 0.35) ? ['crew', 'gag'] : ['gag', 'crew'], big = ['scores', 'bridge']; this.owed = brief ? 1 : 0;
    for (let i = 0; i < n && left.length; i++) {
      let kind = kinds[i % 2]; const h = this.show && this.show.host, fits = (k, lax) => left.filter((p) => (!h ? true : k === 'gag' ? this.pick(p, PLACES[p].room, lax) : PLACES[p].crew && (h.crew.special(p, looks(p)) || h.crew.pick(PLACES[p].crew, looks(p), lax)))); let can = []; /* only where there is something for it; and rather something of the other kind than something they have seen not long ago */ for (let lax = 0; lax < 3 && !can.length; lax++) for (const k of [kind, kind === 'gag' ? 'crew' : 'gag']) if (!can.length && (can = fits(k, lax)).length) kind = k; if (!can.length) break; let x = this.rnd() * can.reduce((s, p) => s + PLACES[p].weight, 0), place = can[can.length - 1]; for (const p of can) { x -= PLACES[p].weight; if (x <= 0) { place = p; break; } }
      this.slots.push({ place, kind, at: places.indexOf(place) }); for (const p of big.includes(place) ? big : [place]) if (left.includes(p)) left.splice(left.indexOf(p), 1); // never two that take the whole picture
    }
    this.places = places; this.slots.sort((a, b) => a.at - b.at); const h = this.show && this.show.host; if (h && this.slots.some((s) => s.kind === 'crew')) h.crew.ahead((this.next = h.crew.pick(10500, true))); else this.next = null; return this.slots;
  }
  _slot(place) { const i = (this.places || []).indexOf(place), s = this.slots.find((x) => x.place === place) || this.slots.find((x) => i >= 0 && x.at < i); return s || null; } // what found nothing at its own place is tried again at the next
  _find(place, kind, lax = 0) { const h = this.show.host, P = PLACES[place]; if (kind === 'gag') { const d = this.pick(place, P.room, lax); return d ? { kind, d } : null; } if (!P.crew) return null; const own = h.crew.special(place, looks(place)); if (own) return { kind, x: own }; const n = this.next, x = n && this.dir.fresh(n) && n.stages.includes(String(this.evening.stage)) && n.version === this.evening.version && h.crew.secs(n, looks(place)) <= P.crew ? n : h.crew.pick(P.crew, looks(place), lax); return x ? { kind, x } : null; }
  /** is something going to happen here? → 'gag', 'crew' or '' */
  due(place) { const s = this.show && !this.show.quiet && this._slot(place); if (!s) return ''; let f = null; for (let lax = 0; lax < 3 && !f; lax++) f = this._find(place, s.kind, lax) || this._find(place, s.kind === 'gag' ? 'crew' : 'gag', lax); this.found = f; return f ? f.kind : ''; }
  /** have it now → what it was ('' = nothing), as it is over. Only a skip of the whole part throws */
  async run(place, c) { const s = this._slot(place); if (!this.due(place)) return ''; const f = this.found; this.slots.splice(this.slots.indexOf(s), 1); return (await this._play(f, place, c)) ? f.kind : ''; }
  /** the finale and the end: something always happens there if there is anything at all, planned or not */
  async surely(place, c) { if (!this.show || this.show.quiet) return ''; this.places = [place]; this.slots = [{ place, kind: this.show.host.crew.special(place, looks(place)) || this.rnd() < 0.5 ? 'crew' : 'gag', at: 0 }]; return this.run(place, c); }
  /** behind the reveal of an answer: one a show in every stage. Doesn't hold anything up */
  aside(c) { const k = `${this.evening.version}${this.evening.stage}`; if (!this.show || this.show.quiet || this.now || this.aways[k] || this.rnd() > 0.35) return false; const d = this.pick('reveal'); if (!d) return false; this.aways[k] = 1; this._play({ kind: 'gag', d }, 'reveal', c).catch(() => {}); return true; }
  /** a card that nobody answers, at the back of a picture that has room for it, about one a round. Doesn't hold anything up. false: there was none, somebody else may say something */
  lone(place, c, chance = 0.45) { if (!this.show || this.show.quiet || this.now || this.show.host.crew.busy || this.rnd() > chance) return false; if (!this.show.host.crew.room(place)) return false; const x = this.show.host.crew.lone(); if (!x) return false; this.log.push([place, 'card', x.sign]); const ac = this._link(c); this.now = ac; this.show.host.crew.card(this._time(c, ac), x, { place }).catch(() => {}).then(() => this._over(ac)); return true; }
  /** whatever is running is over now, and everything back in its place */
  stop() { if (this.now) this.now.abort(); this.now = null; }

  // ---- how
  /** what the contestants make of it (scene/sets/studio-notice.js): behind him while it happens, or, after a scene of its own, a cut to two of them */
  _seen(kind, o) { const w = this.show.tv.world, s = w && w.on ? w.set : null; try { return (s && s.react && s.react(kind, o)) || null; } catch (e) { console.error('react', e); return null; } }
  async _faces(kind, c, often = OFTEN) { if (this.cuts >= (this.evening.merry < 0.5 ? 1 : MOST) || this.rnd() > often) return; /* one of them in the first half */ const r = this._seen(kind, { after: -0.15, sure: true, flat: true }); if (!r) return; this.cuts++; this.show.tv.world.shot(r.shot, 0); await c.clock.wait(FACES / (c.k || 1), c.signal); }
  _link(c) { const ac = new AbortController(); if (c.signal.aborted) ac.abort(); else c.signal.addEventListener('abort', (ac.un = () => ac.abort()), { once: true }); ac.from = c.signal; return ac; }
  _over(ac) { if (ac.un) ac.from.removeEventListener('abort', ac.un); if (this.now === ac) this.now = null; }
  _time(c, ac) { const k = c.k || 1; return { signal: ac.signal, wait: (ms) => c.clock.wait(ms / k, ac.signal) }; }
  async _play(f, place, c) {
    if (this.now) this.stop(); const ac = this._link(c), { tv } = this.show, P = PLACES[place]; this.now = ac; this.log.push([place, f.kind, f.kind === 'gag' ? f.d.name : f.x.beats.map((b) => b.sign || b.text).join(' / ')]); if (P.own || (f.kind === 'crew' && looks(place))) tv.staged = true; /* his words don't move the camera now */ const w = tv.world, was = P.own && w && w.on ? w.pan ? w.pan.b : w.cam : null, back = was && { pos: was.pos.toArray(), look: was.look.toArray(), fov: was.fov };
    try {
      if (f.kind === 'crew') { await this.show.host.crew.play(f.x, this._time(c, ac), { place, own: looks(place) }); if (P.own) await this._faces('row', c, OFTEN * 0.7); return true; }
      const d = f.d, g = this._ctx(d, place, c, ac), k = c.k || 1, t0 = c.clock.t(); let end = 0, late = () => {}; /* as long as he is still talking it may go on */ ac.until = (ms) => { const now = c.clock.t(), to = Math.min(now + ms / k, t0 + (d.ms + 6000) / k); if (to <= end) return; end = to; late(); late = c.clock.after(to - now, () => { console.warn(`gag ${d.name}: longer than its ${d.ms} ms`); ac.abort(); }); }; ac.until(d.ms + this.over); this.dir.use({ id: idOf(d) }); if (!P.own) this._seen(d.name, { after: d.ms * 0.0005, sure: true });
      try { await Promise.race([Promise.resolve(d.play(g)), new Promise((_, no) => { const stop = () => no(new AbortError()); if (ac.signal.aborted) stop(); else ac.signal.addEventListener('abort', stop, { once: true }); })]); } finally { late(); ac.until = () => {}; ac.abort(); /* nothing of it goes on afterwards */ if (d.end) try { d.end(g); } catch (e) { console.error('gag', d.name, e); } }
      if (P.own) await this._faces(d.name, c); return true;
    } catch (e) { if (c.signal.aborted) throw e; if (e.name !== 'AbortError') console.error('gag', f.kind === 'gag' ? f.d.name : 'crew', e); return true; } // a gag that fails never stops the show
    finally { tv.staged = false; if (P.own) { if (back && !c.signal.aborted) w.shot(back, 0); } this._over(ac); }
  }
}
export const gags = new Gags();
