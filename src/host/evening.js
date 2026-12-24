// How far the evening is, and in what state Vic is by now. The only place that works it out; everybody else reads it: director, voice, the set, his body, the opening, the gags.
//   import { evening } from '../host/evening.js'      one object for the page. Nothing in here needs a browser or three.js
//   version  'clean' (coffee) | 'dirty' (drink), chosen by the starter
//   stage    clean 0 | 1 (one cup too many) · dirty 1 (sober, bitter) | 2 (drunk) | 3 (hammered, always in the finale and at the end). The same digits as in content/vic-clean.js and vic-dirty.js
//   merry    0 to 1: a little more after every round, so that each one is worse than the last
//   rounds, of   rounds finished, rounds in the show · part  'lobby' | 'open' | 'show' | 'finale' | 'end'
//   night    whose evening it is, dirty version only (content/evenings.js): another one than last time, or '' · level  1 to 5 through the rounds, 6 in the finale, 7 at the end: which of its lines are due · back  the level of the round that is just over, for what is said about it
//   worn     0 to 12: how much of him has come apart (docs/STAGE.md, "The evening"); 12 only from the finale on. Clean: 0
//   on(fn)   fn(evening) at once and at every change → off(). It changes between two rounds, never in one
// To try something out: ?vic=dirty | clean, and ?rounds=4of6 or ?stage=2&merry=0.6 in the TV's address hold it there for the whole show.
import { NIGHT_NAMES } from '../content/lines.js';
import { store } from '../shared/util.js';

export const VERSIONS = ['clean', 'dirty'], STAGES = { clean: [0, 1], dirty: [1, 2, 3] };
const KEYS = ['version', 'stage', 'merry', 'rounds', 'of', 'part', 'worn', 'night', 'level', 'back'];

/** 0 to 4: from the first round to the last one before the finale, however many there are */
const far = (r, n) => { const m = Math.max(1, n - 1); return m < 2 ? (r ? 4 : 0) : (4 * Math.min(r, m - 1)) / (m - 1); };
/** the numbers for a version after r of n rounds. A stage lasts as long in a short show as in a long one */
export function state(version, r, n, part = 'show') {
  const dirty = version === 'dirty', late = part === 'finale' || part === 'end', quiet = part === 'lobby' || part === 'open', q = quiet ? 0 : r / Math.max(1, n), merry = late ? 1 : quiet ? 0 : Math.min(1, r / Math.max(1, n - 1));
  const x = far(r, n), level = late ? (part === 'end' ? 7 : 6) : quiet ? 1 : 1 + Math.round(x), back = part === 'end' ? 6 : quiet ? 1 : 1 + Math.round(far(Math.max(0, r - 1), n));
  return { merry, level, back, stage: dirty ? (late ? 3 : quiet || x < 0.75 ? 1 : x < 2.6 ? 2 : 3) : late || q >= 0.5 ? 1 : 0, worn: dirty ? (late ? 12 : Math.round(merry * 11)) : 0 };
}

export class Evening {
  constructor(params) { this.subs = new Set(); this.pin = {}; this.version = 'clean'; this.rounds = 0; this.of = 6; this.part = 'lobby'; this.night = ''; if (params) this._pin(params); this._set({}); }
  get dirty() { return this.version === 'dirty'; }
  _pin(q) {
    const v = q.get('vic'), m = /^(\d+)of(\d+)$/.exec(q.get('rounds') || ''), P = this.pin; if (VERSIONS.includes(v)) P.version = v; if (q.get('night')) P.night = q.get('night'); if (m) { P.rounds = +m[1]; P.of = Math.max(1, +m[2]); }
    if (q.get('stage') !== null && q.get('stage') !== '') P.stage = +q.get('stage'); if (q.get('merry') !== null && q.get('merry') !== '') P.merry = Math.max(0, Math.min(1, +q.get('merry')));
  }
  _set(o) {
    const P = this.pin, was = KEYS.map((k) => this[k]).join(); Object.assign(this, o); if (P.version) this.version = P.version; if (P.of) { this.rounds = P.rounds; this.of = P.of; } const all = STAGES[this.version];
    Object.assign(this, state(this.version, this.rounds, this.of, P.of && this.part !== 'finale' && this.part !== 'end' ? 'show' : this.part)); if (P.merry !== undefined) { this.merry = P.merry; if (this.dirty) this.worn = Math.round(P.merry * 12); } if (P.stage !== undefined) this.stage = Math.max(all[0], Math.min(all[all.length - 1], P.stage));
    if (KEYS.map((k) => this[k]).join() !== was) for (const f of [...this.subs]) this._tell(f); return this;
  }
  _tell(f) { try { f(this); } catch (e) { console.error('evening', e); } }
  on(f) { this.subs.add(f); this._tell(f); return () => this.subs.delete(f); }

  // ---- told by the show (host/game.js)
  /** clean or dirty; before the show */ choose(version) { return VERSIONS.includes(version) ? this._set({ version }) : this; }
  /** it starts: n rounds */ begin(n) { return this._set({ part: 'open', rounds: 0, of: Math.max(1, n), night: this.dirty ? this._night() : '' }); }
  /** the evening that was not played for longest */
  _night() { const P = this.pin.night; if (P && NIGHT_NAMES.includes(P)) return P; const m = store.get('nights', {}) || {}, l = NIGHT_NAMES, old = Math.min(...l.map((n) => m[n] || 0)), c = l.filter((n) => (m[n] || 0) === old), n = c[Math.floor(Math.random() * c.length)] || ''; if (n) { m[n] = 1 + Math.max(0, ...l.map((k) => m[k] || 0)); store.set('nights', m); } return n; }
  /** so many rounds are over */ after(r) { return this._set({ part: 'show', rounds: r }); }
  finale() { return this._set({ part: 'finale' }); }
  end() { return this._set({ part: 'end', rounds: this.of }); }
  lobby() { return this._set({ part: 'lobby', rounds: 0 }); }
}
export const evening = new Evening(typeof location === 'undefined' ? null : new URLSearchParams(location.search));
