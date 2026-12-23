// When the host speaks, and which line. No sound and no screen in here: voice.js performs what this decides, and tools/director.test.mjs tries it out.
//
// How to behave: silent more often than not · never over a question being read, people answering or a decisive moment · no line twice in a show or within the last KEEP shows · never two jokes on one theme in a row
// · a line to one player only when it is known which · what just happened comes before small talk · the story of the host's life in order, a piece at a time, carried on in the next show.
//
// line(bank, { p }) from a round is a suggestion, not an order. What comes back says whom it is for, and the picture follows: ctx.address({ to, p, quick }) as the voice starts, ctx.address(null) as it ends.
//   'one'  p is spoken to: the host turns to that player, a light and a name tag in their colour, their phone lights up. In the studio the camera has them in shot; `quick` (a jungle game is running) = light and tag only, never the camera
//   'all'  to camera, wide · 'self' about the host: to camera, close
import { store } from '../shared/util.js';

export const KEEP = 2, REST = { 1: 12000, 2: 4500, 3: 0 }; // ms of silence after a line before the next one of that rank
const MUST = 3, NEWS = 2, TALK = 1;
/** bank → [rank, how often it is taken up, ms to wait first: a joke needs a gap in front of it] */
const CUES = {
  open: [MUST, 1, 0], winner: [MUST, 1, 0], tie: [MUST, 1, 0], beforefinale: [MUST, 1, 300], goodbye: [NEWS, 1, 300], join: [TALK, 1, 0], intro: [MUST, 1, 250],
  spin: [TALK, 0.8, 300], wheel_held: [NEWS, 0.8, 350], wheel_nudge: [TALK, 0.6, 300], tojungle: [NEWS, 0.7, 350], tostudio: [TALK, 0.6, 350], fromjungle: [TALK, 0.6, 500], prize: [TALK, 0.7, 300], levy: [NEWS, 0.9, 500], robbed: [NEWS, 0.9, 500], newleader: [NEWS, 1, 500],
  right: [TALK, 0.6, 250], wrong: [TALK, 0.7, 450], allright: [NEWS, 0.9, 350], allwrong: [NEWS, 1, 650], streak: [NEWS, 0.9, 350], early: [NEWS, 0.8, 500], late: [NEWS, 0.8, 500], herd: [NEWS, 1, 700], lone: [NEWS, 0.8, 500], silly: [NEWS, 0.9, 700], noanswer: [NEWS, 0.9, 700],
  out: [NEWS, 0.6, 0], outwho: [NEWS, 0.6, 0], byfriend: [NEWS, 1, 0], selfout: [NEWS, 1, 100], lasttwo: [NEWS, 0.9, 0], spare: [NEWS, 1, 300], minigood: [NEWS, 0.9, 350], minibad: [NEWS, 0.9, 600], sinking: [TALK, 1, 0],
  leader: [TALK, 1, 700], last: [TALK, 1, 700], halfway: [TALK, 1, 700], saga: [TALK, 1, 800], drink: [TALK, 1, 700], aside: [TALK, 0.6, 700], huh: [TALK, 0.5, 300], rant: [TALK, 1, 800],
}, OTHER = [NEWS, 0.8, 400], SCORES = ['leader', 'last', 'halfway'], WIN = /_win$|^h5_top$|^deepgood$/;
export const cueOf = (key) => CUES[key] || (key.startsWith('intro_') ? CUES.intro : WIN.test(key) ? [NEWS, 0.9, 350] : OTHER);
/** jokes with one of these in them are of a kind */
const THEMES = { divorce: /wife|wedding|marriage|married|divorce|altar|pilot|I do once|honeymoon|she got|there was a cake/i, drink: /\bwine|drink|\bbar is|coping strategy|water break|dry january/i, legal: /legal|lawyer|court/i, money: /afford|cash|exposure/i };
export const themeOf = (t) => Object.keys(THEMES).find((k) => THEMES[k].test(t)) || '';
const key32 = (t) => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };

export class Director {
  /** o: { lines: bank → texts, to(text), t(): ms of show time, secs(text): ms it lasts, spoken(text): is there a recording that can be heard now, fill(text, p) } */
  constructor(o) {
    Object.assign(this, { keep: store, rnd: Math.random, spoken: () => false, secs: (t) => Math.max(1400, 700 + t.length * 48), fill: (t) => t }, o);
    this.mem = { show: 0, said: {}, saga: 0, ...this.keep.get('host', {}) }; this.holds = new Map(); this.plans = {}; this.past = []; this.begin(false);
  }
  /** a new evening */
  begin(count = true) {
    if (count) { this.mem.show++; const s = this.mem.said; for (const k of Object.keys(s)) if (s[k] < this.mem.show - 6) delete s[k]; this._save(); }
    this.past = []; this.plans = {}; this.used = new Set(); this.holds.clear(); this.theme = ''; this.now = null; this.until = -1e9; this.since = 9; this.told = 0; this.lastP = null; this.kind = ''; this.hit = null; this.stats = { asked: 0, said: 0 };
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
  /** the scoreboard: news if there is any, otherwise a piece of his life, a player to grill, or a drink */
  _scores(key, vars, o) {
    const b = this.past[this.past.length - 1], l = this.news().filter((x) => x.key !== this.kind), i = l.findIndex((x) => x.key === 'newleader'); if (i > 0 && this.rnd() < 0.5) l.unshift(l.splice(i, 1)[0]); if (key !== 'halfway' && b) {
      const small = this.rnd() < 0.5 ? ['saga', 'grill'] : ['grill', 'saga']; if (this.rnd() < 0.3) small.unshift('drink');
      for (const k of small) if (k !== 'grill') l.push({ key: k }); else { const who = b.filter((x) => x.p !== this.lastP), x = who[Math.floor(this.rnd() * who.length)]; if (x) l.push({ key: x === b[0] && x.score > (b[1] ? b[1].score : 0) ? 'grill_lead' : x === b[b.length - 1] && b.length > 2 ? 'grill_last' : 'grill', p: x.p }, { key: 'grill', p: x.p }); }
    }
    l.push({ key, p: vars.p }); const heard = this._heard(key);
    for (const x of l) { if (heard && !this._heard(x.key)) continue; const c = this._make(x.key, x.p, o); if (c) { this.kind = x.key; return c; } } return null;
  }
  /** is any line of this bank recorded, so that it can be heard? */
  _heard(key) { return (this.lines[key] || []).some((t) => this.spoken(t)); }

  // ---- what to say
  /** → { key, text, line, to, p, rank, beat } or null: better to say nothing. o: { room: ms there are for it, must: whatever happened before } */
  cue(key, vars = {}, o = {}) {
    this.stats.asked++; const h = this.hit; if ((key === 'out' || key === 'outwho') && h && h.victim === vars.p && this.t() - h.t < 1600) { key = h.by ? 'byfriend' : 'selfout'; this.hit = null; }
    const c = cueOf(key), rank = o.must ? MUST : c[0], t = this.t(); if (rank < MUST && this.held) return null;
    if (this.now && t < this.until && (rank <= this.now.rank && rank < MUST || o.polite)) return null; // one sentence at a time
    if (rank < MUST && t - this.until < REST[SCORES.includes(key) ? NEWS : rank]) return null; /* the scoreboard is his spot */ if (rank < MUST && !o.sure && this.rnd() > c[1]) return null;
    return SCORES.includes(key) ? this._scores(key, vars, o) : this._make(key, vars.p, { ...o, rank });
  }
  _make(key, p, o = {}) {
    if (key === 'saga') return this.saga(o); const line = this.pick(key, p, o); if (!line) return null; const c = cueOf(key); return { key, line, text: this.fill(line, p), to: this.to(line), p: this.to(line) === 'one' ? p : null, rank: o.rank || c[0], beat: o.beat === undefined ? c[2] : o.beat };
  }
  /** can this line be said now? */
  _fits(t, key, p, o) { return !(this.to(t) === 'one' && !p) && !(/^out/.test(key) && t.length < 21 && !this.spoken(this.fill(t, p))) /* the panel shows who is out: written down, the bare word is no news */ && !(o.room && this.secs(this.fill(t, p)) > o.room) && !(this.theme && themeOf(t) === this.theme); }
  _age(t, p) { const s = this.mem.said[key32(this.fill(t, p))]; return s === undefined ? 1e9 : this.mem.show - s; }
  pick(key, p, o = {}) {
    let all = this.lines[key] || []; const must = (o.rank || cueOf(key)[0]) === MUST; if (this._heard(key)) all = all.filter((t) => this.spoken(t)); // while some takes of a bank can be heard, the others wait for their recording
    let l = all.filter((t) => this._fits(t, key, p, o)); if (must && !l.length) l = all.filter((t) => p || this.to(t) !== 'one'); if (!l.length) return null;
    if (key === 'join' || /^intro_/.test(key)) { const m = Math.max(...l.map((t) => this._age(t, p))); l = l.filter((t) => this._age(t, p) === m); } // a rule has to be said every time
    else { const fresh = l.filter((t) => !this.used.has(t) && this._age(t, p) > KEEP); /* one joke once a show, whoever it is told to */ if (fresh.length) l = fresh; else if (must) { const m = Math.max(...l.map((t) => this._age(t, p))); l = l.filter((t) => this._age(t, p) === m); } else return null; }
    if (!must && p && p === this.lastP) { const x = l.filter((t) => this.to(t) !== 'one'); if (x.length) l = x; else if (!/^(out|byfriend|selfout|minigood)/.test(key)) return null; } // nobody is picked on twice in a row
    const q = this.plans[key]; return l.includes(q) ? q : l[Math.floor(this.rnd() * l.length)];
  }
  /** the line this bank would give next, so that its recording can be fetched */
  plan(key, players = []) { if (key === 'saga') return this.lines.saga ? this.lines.saga[this.mem.saga % this.lines.saga.length] : null; const p = players[0], t = this.pick(key, p, {}); if (t) this.plans[key] = t; return t; }
  /** the next piece of the story. At most one in four lines, four in a show, and never skipping ahead */
  saga(o = {}) { const l = this.lines.saga || []; if (!l.length || this.since < 3 || this.told >= 4) return null; const line = l[this.mem.saga % l.length]; return this._fits(line, 'saga', null, o) ? { key: 'saga', line, text: line, to: this.to(line), p: null, rank: TALK, beat: CUES.saga[2] } : null; }
  /** it is being said: now it counts. ms: how long it takes */
  began(c, ms) {
    this.stats.said++; this.used.add(c.line); this.now = c; this.until = this.t() + ms; this.theme = themeOf(c.line); this.lastP = c.p || null; delete this.plans[c.key]; this.mem.said[key32(c.text)] = this.mem.show; if (c.key === 'saga') { this.mem.saga++; this.told++; this.since = 0; } else this.since++; this._save();
  }
  ended() { if (this.now) { this.until = Math.min(this.until, this.t()); this.now = null; } }
}
