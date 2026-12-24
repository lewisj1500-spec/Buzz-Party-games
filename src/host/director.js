// When the host speaks, and which line. No sound and no screen in here: voice.js performs what this decides, and tools/director.test.mjs tries it out.
//
// How to behave: silent more often than not · never over a question being read, people answering or a decisive moment · no line twice in a show or within the last KEEP shows · never two jokes on one theme in a row
// · a line to one player only when it is known which · what just happened comes before small talk · the story of the host's life in order, a piece at a time, carried on in the next show
// · always in the voice of the version and the stage the evening has reached (evening.js). If he has nothing left to say there, he says nothing, except what has to be said: that comes from a neighbouring stage, or once more.
//
// · dirty Vic plays one of his evenings (content/evenings.js): what it has for a bank at this level comes first, once, with whatever belongs behind it (tonight()). The rest of vic-dirty.js fills in around that.
//
// line(bank, { p }) from a round is a suggestion, not an order. What comes back says whom it is for, and the picture follows: ctx.address({ to, p, quick }) as the voice starts, ctx.address(null) as it ends.
//   'one'  p is spoken to: the host turns to that player, a light and a name tag in their colour, their phone lights up. In the studio the camera has them in shot; `quick` (a jungle game is running) = light and tag only, never the camera
//   'all'  to camera, wide · 'self' about the host: to camera, close · 'crew' to somebody behind the camera (crew.js)
import { store } from '../shared/util.js';
import { twins, night } from '../content/lines.js';

export const KEEP = 2, REST = { 1: 12000, 2: 4500, 3: 0 }; // ms of silence after a line before the next one of that rank
const MUST = 3, NEWS = 2, TALK = 1;
/** bank → [rank, how often it is taken up, ms to wait first: a joke needs a gap in front of it] */
const CUES = {
  open: [MUST, 1, 0], winner: [MUST, 1, 0], tie: [MUST, 1, 0], beforefinale: [MUST, 1, 300], goodbye: [NEWS, 1, 300], join: [TALK, 1, 0], intro: [MUST, 1, 250],
  spin: [TALK, 0.8, 300], wheel_held: [NEWS, 0.8, 350], wheel_nudge: [TALK, 0.6, 300], tojungle: [NEWS, 0.7, 350], tostudio: [TALK, 0.6, 350], fromjungle: [TALK, 0.6, 500], prize: [TALK, 0.7, 300], levy: [NEWS, 0.9, 500], robbed: [NEWS, 0.9, 500], newleader: [NEWS, 1, 500],
  right: [TALK, 0.6, 250], wrong: [TALK, 0.7, 450], allright: [NEWS, 0.9, 350], allwrong: [NEWS, 1, 650], streak: [NEWS, 0.9, 350], early: [NEWS, 0.8, 500], late: [NEWS, 0.8, 500], herd: [NEWS, 1, 700], lone: [NEWS, 0.8, 500], silly: [NEWS, 0.9, 700], noanswer: [NEWS, 0.9, 700],
  out: [NEWS, 0.6, 0], outwho: [NEWS, 0.6, 0], byfriend: [NEWS, 1, 0], selfout: [NEWS, 1, 100], lasttwo: [NEWS, 0.9, 0], spare: [NEWS, 1, 300], minigood: [NEWS, 0.9, 350], minibad: [NEWS, 0.9, 600], sinking: [TALK, 1, 0],
  leader: [TALK, 1, 700], last: [TALK, 1, 700], halfway: [TALK, 1, 700], saga: [TALK, 1, 800], drink: [TALK, 1, 700], aside: [TALK, 0.6, 700], huh: [TALK, 0.5, 300], rant: [TALK, 1, 800],
  question: [NEWS, 1, 0], clap: [NEWS, 1, 300], copied: [NEWS, 1, 500], // only in his evenings
  waiting: [NEWS, 1, 0], allready: [NEWS, 0.9, 0], // everybody presses Ready before a round
}, OTHER = [NEWS, 0.8, 400], SCORES = ['leader', 'last', 'halfway'], WIN = /_win$|^h5_top$|^deepgood$/;
/** ms of silence before a line of tonight's evening: there are few of them, and each has one level to come in */ const EVENLY = 1500;
/** said about the round that is over, when he has already had the next drink */ const ABOUT = /^(scores|leader|last|halfway|grill|beforefinale|robbed|levy|fromjungle|prize)$/; export const levelFor = (key, e) => (ABOUT.test(key) ? e.back : e.level);
export const cueOf = (key) => CUES[key] || (key.startsWith('intro_') ? CUES.intro : WIN.test(key) ? [NEWS, 0.9, 350] : OTHER);
/** jokes with one of these in them are of a kind */
const THEMES = { divorce: /wife|wives|wedding|marriage|married|divorce|altar|honeymoon|she got|alimony/i, legal: /legal|lawyer|court|solicitor/i, money: /afford|cash|voucher|paid/i, coffee: /coffee|kettle|\bcup\b|\bmugs?\b/i, drink: /\bwine|drink|\bdrunk|\bbar\b|bottle|\bglass\b|whisky|\bgin\b|sober/i };
/** from here on drink is all he talks about, so it no longer counts as a theme */ const SOAKED = 2;
export const themeOf = (l) => { const t = l.text || l, k = Object.keys(THEMES).find((x) => THEMES[x].test(t)) || ''; return k === 'drink' && l.version === 'dirty' && +l.stages[l.stages.length - 1] >= SOAKED ? '' : k; };

export class Director {
  /** o: { lines(version, bank) → all its lines (entries, see content/lines.js), now() → { version, stage, rounds, of }, t(): ms of show time, secs(line): ms it lasts, spoken(line): is there a recording that can be heard now, hears(): can he be heard at all, untrue(line): would it be wrong tonight, as it is set up } */
  constructor(o) {
    Object.assign(this, { keep: store, rnd: Math.random, now: () => ({ version: 'clean', stage: 0 }), spoken: () => false, hears: () => false, untrue: () => false, night, secs: (l) => Math.max(1400, 700 + l.text.length * 48) }, o);
    this.mem = { show: 0, said: {}, saga: {}, last: {}, ...this.keep.get('host', {}) }; if (typeof this.mem.saga !== 'object') this.mem.saga = {}; this.holds = new Map(); this.plans = {}; this.past = []; this.begin(false);
  }
  /** a new evening */
  begin(count = true) {
    if (count) { this.mem.show++; const s = this.mem.said; for (const k of Object.keys(s)) if (s[k] < this.mem.show - 6) delete s[k]; this._save(); }
    this.chained = false; this.past = []; this.plans = {}; this.used = new Set(); this.holds.clear(); this.theme = ''; this.saying = null; this.until = -1e9; this.since = 9; this.told = 0; this.lastP = null; this.kind = ''; this.hit = null; this.stats = { asked: 0, said: 0, dry: 0 };
  }
  _save() { this.keep.set('host', this.mem); }

  // ---- when not to speak
  /** why: 'read' a question is being read · 'answer' people are answering · 'beat' a decisive moment. ms: at the latest until then */
  hold(why, ms = 20000) { this.holds.set(why, this.t() + ms); }
  free(why) { if (why) this.holds.delete(why); else this.holds.clear(); }
  get held() { const t = this.t(); for (const x of this.holds.values()) if (x > t) return true; return false; }

  // ---- what the evening has been like
  /** after every round. players: [{ id, score }] */
  round(players) { this.past.push(players.slice().sort((a, b) => b.score - a.score).map((p) => ({ p, score: p.score }))); }
  /** a rival (or nobody) is to blame for a knockout: call it just before the knockout itself */
  blame(by, victim) { this.hit = { by: by || null, victim, t: this.t() }; }
  /** what there is to say at the scoreboard → [{ key, p }], best first */
  news() {
    const n = this.past.length, b = this.past[n - 1], a = this.past[n - 2]; if (!b || b.length < 2 || !b[0].score) return []; const l = [], top = b[0], last = b[b.length - 1], at = (h, p) => h.findIndex((x) => x.p === p), low = (h) => h[h.length - 1];
    if (a && a.length > 1 && a[0].score > 0) {
      const rise = b.find((x, i) => i <= Math.max(0, Math.floor(b.length / 2) - 1) && b.length > 2 && low(a).p === x.p && low(a).score < a[0].score); if (rise) l.push({ key: 'comeback', p: rise.p });
      if (a[0].p !== top.p && a[0].score > a[1].score && at(b, a[0].p) > 0 && top.score > b[at(b, a[0].p)].score) l.push({ key: 'leadlost', p: a[0].p }); if (a[0].p !== top.p && top.score > b[1].score) l.push({ key: 'newleader', p: top.p });
      if (b.length > 2 && low(a).p === last.p && last.score < b[b.length - 2].score && low(a).score < a[a.length - 2].score) l.push({ key: 'lastagain', p: last.p });
      if (top.score - b[1].score <= top.score * 0.04) l.push({ key: 'photofinish' }); if (n > 2 && top.score > b[1].score * 1.6) l.push({ key: 'runaway', p: top.p });
    }
    return l;
  }
  // ---- tonight's evening
  /** what it has left for this bank now, all of it recorded (as long as he can be heard at all), and nothing they heard in the last show: as long as there is only one evening, every other show is made of what is in vic-dirty.js */
  tonight(key) { const e = this.now(), N = e.night && this.night(e.night), lv = levelFor(key, e); return ((N && N.banks[key]) || []).filter((l) => l.lv === lv && !this.used.has(l.id) && this.age(l) > 1 && this.whole(l) && !this.untrue(l)); }
  whole(l) { return !this.hears() || (this.spoken(l) && (l.more || []).every((m) => !m.line || this.spoken(m.line))); }
  /** 'lead': whoever is in front, alone in front if only: true · 'last': whoever is behind · from the last scores → player or null */
  role(who, only) { const b = (this.past[this.past.length - 1] || []).filter((x) => !x.p.gone), n = b.length; if (!n || !b[0].score) return null; if (who === 'lead') return only && n > 1 && b[1].score === b[0].score ? null : b[0].p; return n > 1 && b[n - 1].score < b[0].score && (n < 3 || b[n - 2].score > b[n - 1].score) ? b[n - 1].p : null; }
  /** one of them as a cue: whom it is for, and what comes after it: [{ line, p } | { sign, by } | { wait }]. null: it doesn't fit whoever is here */
  _nightly(key, l, p, o = {}) {
    const to = l.to === 'lead' || l.to === 'last' ? this.role(l.to, true) : p; if ((l.to !== 'all' && l.to !== 'self' || l.ids) && !to) return null; const more = [];
    for (const m of l.more || []) { if (!m.line) { more.push(m.sign ? { by: 'sandra', ...m, sign: m.sign.replace('{NAME}', to ? to.name.toUpperCase() : '') } : m); continue; } const q = m.who ? this.role(m.who) : to; if (m.line.ids && !q) continue; more.push({ line: m.line, p: m.line.ids ? q : null }); }
    while (more.length && more[more.length - 1].wait) more.pop(); const c = cueOf(key), one = !!l.ids || l.to === 'one'; return { key, line: l, to: one ? 'one' : l.to, p: one ? to : null, rank: Math.max(NEWS, o.rank || c[0]), beat: o.beat === undefined ? c[2] : o.beat, more, night: true };
  }
  /** → a cue out of tonight's evening, or null. The same player twice in a row only where it is about something they did */
  _tonight(key, p, o = {}) { for (const l of this._mix(this.tonight(key))) { if ((o.not && o.not.test(l.text)) || (!o.signs && (l.more || []).some((m) => m.sign))) continue; const c = this._nightly(key, l, p, o); if (c && !(c.p && c.p === this.lastP && /^(right|wrong|grill)$/.test(key))) return c; } return null; }
  /** the winner, his way: { first: until he has said who it is, rest: what he says to them afterwards, or null }, or null: he has nothing special tonight */
  crown(p) { const l = this.tonight('winner')[0], c = l && this._nightly('winner', l, p); if (!c) return null; const i = c.more.findIndex((m) => m.line && m.line.ids), r = c.more.slice(i + 1); return i < 0 ? null : { first: { ...c, ...(c.line.ids ? {} : { line: { ...c.line, to: 'all' }, p: null, to: 'all' }) /* nobody's name on it yet, in the caption or the light */, more: c.more.slice(0, i + 1) }, rest: r.length && r[0].line ? { ...c, line: r[0].line, p: r[0].p, to: r[0].p ? 'one' : 'all', beat: 0, more: r.slice(1) } : null }; }
  _mix(l) { return l.map((x) => [this.rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); }
  /** is there a word about the scores that must not be missed tonight? */ get due() { return this.tonight('scores').some((l) => this._nightly('scores', l, null)); }

  /** the scoreboard: news if there is any, otherwise a piece of his life, a player to grill, a drink, or whatever goes through his head */
  _scores(key, vars, o) {
    for (const k of ['scores', 'last', 'grill']) { const b0 = this.past[this.past.length - 1], who = k === 'last' ? this.role('last') : k === 'grill' && b0 && b0.length ? b0[Math.floor(this.rnd() * b0.length)].p : null, c = this._tonight(k, who, o); if (c) { this.kind = k; return c; } }
    const b = this.past[this.past.length - 1], l = this.news().filter((x) => x.key !== this.kind), i = l.findIndex((x) => x.key === 'newleader'); if (i > 0 && this.rnd() < 0.5) l.unshift(l.splice(i, 1)[0]); if (key !== 'halfway' && b) {
      const small = this._shuffle({ ...(this._tale().length ? { saga: this._due() ? 6 : 3 } : {}), grill: 3, drink: 2, aside: 2, huh: 1, rant: 1 });
      for (const k of small) if (k !== 'grill') l.push({ key: k }); else { const who = b.filter((x) => x.p !== this.lastP), x = who[Math.floor(this.rnd() * who.length)]; if (x) l.push({ key: x === b[0] && x.score > (b[1] ? b[1].score : 0) ? 'grill_lead' : x === b[b.length - 1] && b.length > 2 ? 'grill_last' : 'grill', p: x.p }, { key: 'grill', p: x.p }); }
      const e = this.now(); if (!this.told && this._next() && (e.rounds * 2 >= e.of || this._due() && this.rnd() < 0.6)) l.unshift({ key: 'saga' }); // one piece an evening, if it can be while he is in the state for it; in the second half in any case
    }
    l.push({ key, p: vars.p }); const heard = this._heard(key);
    for (const x of l) { if (heard && !this._heard(x.key)) continue; const c = this._make(x.key, x.p, o); if (c) { this.kind = x.key; return c; } } return null;
  }
  /** names in a random order, the heavier ones sooner */
  _shuffle(o) { return Object.keys(o).map((k) => [Math.pow(this.rnd(), 1 / o[k]), k]).sort((a, b) => b[0] - a[0]).map((x) => x[1]); }
  /** is any line of this bank recorded, so that it can be heard? */
  _heard(key) { return this.of(key).some((l) => this.spoken(l)); }

  // ---- what there is to say now
  /** the lines of a bank in this version at this stage. near: rather one from the stage next to it than none, the soberer one first */
  of(key, near) {
    const { version, stage } = this.now(), all = this.lines(version, key).filter((l) => !this.untrue(l)), at = (s) => all.filter((l) => l.stages.includes(String(s))); let l = at(stage); if (l.length || !near) return l;
    for (let d = 1; d < 4; d++) { l = at(stage - d); if (!l.length) l = at(stage + d); if (l.length) return l; } return l;
  }

  // ---- what to say
  /** → { key, line, to, p, rank, beat } or null: better to say nothing. o: { room: ms there are for it, not: words that would be wrong now, must: whatever happened before } */
  cue(key, vars = {}, o = {}) {
    this.stats.asked++; const h = this.hit; if ((key === 'out' || key === 'outwho') && h && h.victim === vars.p && this.t() - h.t < 1600) { key = h.by ? 'byfriend' : 'selfout'; this.hit = null; }
    const c = cueOf(key), rank = o.must ? MUST : c[0], t = this.t(); if (rank < MUST && (this.held || this.chained)) return null;
    if (!SCORES.includes(key) && (rank === MUST || key === 'goodbye' || t >= this.until + EVENLY)) { const x = this._tonight(key, vars.p, { ...o, rank }); if (x) return x; } /* tonight's own, whatever the odds */
    if (this.saying && t < this.until && (rank <= this.saying.rank && rank < MUST || o.polite)) return null; // one sentence at a time
    if (rank < MUST && t - this.until < (SCORES.includes(key) ? (this.due ? EVENLY : REST[NEWS]) : REST[rank])) return null; /* the scoreboard is his spot */ if (rank < MUST && !o.sure && this.rnd() > c[1]) return null;
    if (rank < MUST && key !== 'saga' && !SCORES.includes(key) && this.hears() && !this._heard(key)) return null; // he has a voice tonight: better nothing than a line that only stands there
    return SCORES.includes(key) ? this._scores(key, vars, o) : this._make(key, vars.p, { ...o, rank });
  }
  _make(key, p, o = {}) {
    if (key === 'saga') return this.saga(o); const line = this.pick(key, p, o); if (!line) { this.stats.dry++; return null; } const c = cueOf(key); return { key, line, to: line.to, p: line.to === 'one' ? p : null, rank: o.rank || c[0], beat: o.beat === undefined ? c[2] : o.beat };
  }
  /** can this line be said now? */
  _fits(l, key, p, o) { const th = themeOf(l); return !(l.to === 'one' && !p) && !(/^out/.test(key) && l.text.length < 21 && !this.spoken(l)) /* the panel shows who is out: written down, the bare word is no news */ && !(o.room && this.secs(l) > o.room) && !(o.not && o.not.test(l.text)) && !(th && th === this.theme); }
  /** how many shows ago this was said, to whomever */
  age(l) { const s = this.mem.said[l.id]; return s === undefined ? 1e9 : this.mem.show - s; }
  /** neither in this show nor in the last few */
  fresh(l) { return !this.used.has(l.id) && this.age(l) > KEEP; }
  /** for a gap that must not stay empty (gags.js, crew.js): of these, lax 0: what hasn't been seen for KEEP evenings · 1: not last evening either · 2: what was seen longest ago. Never the same twice in a show */
  rested(list, lax = 0) { const l = list.filter((x) => !this.used.has(x.id)), a = l.filter((x) => this.age(x) > (lax ? 1 : KEEP)); if (lax < 2 || a.length) return a; const m = Math.max(...l.map((x) => this.age(x))); return l.filter((x) => this.age(x) === m); }
  pick(key, p, o = {}) {
    const must = (o.rank || cueOf(key)[0]) === MUST; let all = this.of(key, must); if (this._heard(key)) all = all.filter((l) => this.spoken(l)); // while some takes of a bank can be heard, the others wait for their recording
    let l = all.filter((x) => this._fits(x, key, p, o)); if (must && !l.length) l = all.filter((x) => p || x.to !== 'one'); if (!l.length) return null; const oldest = (a) => { const m = Math.max(...a.map((x) => this.age(x))); return a.filter((x) => this.age(x) === m); };
    if (key === 'join') l = oldest(l); // everybody gets a welcome
    else { const f = l.filter((x) => this.fresh(x)); if (f.length) l = f; else if (must) l = oldest(l.some((x) => !this.used.has(x.id)) ? l.filter((x) => !this.used.has(x.id)) : l); else return null; } // one joke once a show, whoever it is told to; what has to be said is said again if there is nothing else
    if (!must && p && p === this.lastP) { const x = l.filter((t) => t.to !== 'one'); if (x.length) l = x; else if (!/^(out|byfriend|selfout|minigood)/.test(key)) return null; } // nobody is picked on twice in a row
    const q = this.plans[key]; return l.includes(q) ? q : l[Math.floor(this.rnd() * l.length)];
  }
  /** the line this bank would give next, so that its recording can be fetched */
  plan(key, players = [], o = {}) { const n = this.tonight(key)[0]; if (n) return n; if (key === 'saga') return this._next(); const t = this.pick(key, o.all ? null : players[0], o); if (t) this.plans[key] = t; return t; }

  // ---- the story of his life: in order, never skipping ahead, and never drunker than he is. What was told soberly last week goes on tonight
  _tale() { const v = this.now().version; return [...this.lines(v, 'saga'), ...this.lines(v, 'saga2')]; }
  /** the next piece, if he has had enough for it. A short show hardly has a word to spare once he is hammered, so a piece that had to wait for a whole show comes one stage sooner */
  _next() { const v = this.now(), l = this._tale(), x = l.length ? l[(this.mem.saga[v.version] || 0) % l.length] : null, waited = this.mem.show - (this.mem.last[v.version] || this.mem.show) > 1; return x && +x.stages[0] <= v.stage + (waited ? 1 : 0) && this.fresh(x) ? x : null; }
  /** is there a piece for exactly this stage? Then it is told soon, before he is past it */
  _due() { const x = this._next(), s = this.now().stage; return !!x && (x.stages.includes(String(s)) || +x.stages[0] > s); }
  /** the next piece. At most one in four lines, four in a show */
  saga(o = {}) { if (this.since < 3 || this.told >= 4) return null; const line = this._next(); return line && (this.spoken(line) || !this.hears()) && this._fits(line, 'saga', null, o) ? { key: 'saga', line, to: line.to, p: null, rank: TALK, beat: CUES.saga[2] } : null; }

  /** it is being said: now it counts. ms: how long it takes */
  began(c, ms) {
    const l = c.line; this.stats.said++; this.used.add(l.id); if (l.version) for (const x of this.lines(l.version, l.key)) if (x !== l && twins(l.text, x.text)) this.used.add(x.id); /* nor the same joke in other words */ this.saying = c; this.until = this.t() + ms; this.theme = themeOf(l); this.lastP = c.p || null; delete this.plans[c.key]; this.mem.said[l.id] = this.mem.show; if (c.key === 'saga') { this.mem.saga[l.version] = (this.mem.saga[l.version] || 0) + 1; this.mem.last[l.version] = this.mem.show; this.told++; this.since = 0; } else this.since++; this._save();
  }
  /** something of his that isn't a line (an exchange with the crew, a gag, a card) has been used: not again tonight, nor soon */
  use(x) { this.used.add(x.id); this.mem.said[x.id] = this.mem.show; this._save(); }
  ended() { if (this.saying) { this.until = Math.min(this.until, this.t()); this.saying = null; } }
}
