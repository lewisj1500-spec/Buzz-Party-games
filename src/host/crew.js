// Vic against his crew: which exchange, and its rhythm. Nobody ever hears the crew: they answer with cards, hands and faces, so there is no recording of them anywhere. Words: content/vic-crew.js.
// Every beat is handed to the studio in one call, set.crew({ sign, by, on, ms, … }) (docs/STAGE.md, "The evening"): the camera swings round to them, or they stand at the back of the picture. Cards are small there and never in front of anything. Only without the 3D a flat one slides in at the edge of the screen; with it, what the studio has no room for doesn't happen.
// An exchange is played whole or not at all: never twice in a show nor within the next two, and not with a hole in it where a recording is missing. When there is one is decided by gags.js.
import { crewOf, signsOf, night } from '../content/lines.js';
import { evening } from './evening.js';
import { cueCard } from '../tv/marker.js';
import { el } from '../shared/util.js';

const words = (t) => t.split(/\s+/).length;
/** ms a card has to be seen whole */ export const readable = (sign) => 1600 + 250 * words(sign);
/** card up → his eyes find it → he answers */ const LOOK = 400, lookAt = (sign) => LOOK + 110 * Math.max(0, words(sign) - 2);
/** in the studio the camera goes to them and back: he notices it and it swings round, first · it swings round again · the card is there to be read · his face, before he says a word (scene/chaos/crew.js has the same numbers) */
const FIRST = 810, AGAIN = 360, FACE = 350, read = (sign) => 1650 + 170 * Math.max(0, words(sign) - 3); /** and at the very end: what they think of his answer; or he has read the last word, and looks at us */ const AFTER = 1700, LOOKS = 1000;
/** ms the card that is up needs to go away before the next one stands there */ const CHANGE = 400;
/** ms in which nothing happens after his line: that is where the laugh is. Longer when he is slow */ const STILL = { clean: [600, 700], dirty: [0, 700, 850, 1000] };
/** ms for one of tonight's exchanges */ const TONIGHT = { scores: 15000, bridge: 15000, intro: 12000, finale: 24000, end: 15000 };
const still = () => STILL[evening.version][evening.stage] || 700;

/** The card at the edge of the screen. One at a time; the next one comes out from behind it */
export class FlatCard {
  constructor(tv) { this.tv = tv; this.node = null; }
  up(sign, by, small) {
    const old = this.node, at = this.tv.root.dataset.at || '', n = (this.node = el('div.cuecard' + (small ? '.small' : ''), { 'data-by': by }, cueCard(sign, { by }))); if (old) this._away(old, true); if (at === 'win') n.classList.add('left');
    this.tv.root.append(n); void n.offsetWidth; n.classList.add('on');
  }
  down() { const n = this.node; this.node = null; if (n) this._away(n); }
  _away(n, under) { n.classList.add(under ? 'under' : 'off'); n.classList.remove('on'); setTimeout(() => n.remove(), 420); }
}

export class Crew {
  constructor(host) { this.host = host; this.flat = null; this.busy = false; }
  get dir() { return this.host.director; }
  _set() { const w = this.host.tv.world; return w && w.on && w.set ? w.set : null; }
  /** one call to the stage → does it show this itself? */
  _tell(o) { const set = this._set(); if (!set || !set.crew) return false; try { return set.crew(o) === true; } catch (e) { console.error('crew', e); return false; } }
  /** is there a studio, with or without them? */ _studio() { return !!this._set(); }
  /** → who shows it: 'stage', 'edge' (the flat one, where there is no 3D) or '' */
  _card(o) { if (this._tell(o)) { if (!o.own) { const s = this._set(); if (s && s.react) s.react('card', { after: 1.4 }); } if (this.flat) this.flat.down(); return 'stage'; } if (this._studio()) return ''; if (!this.flat) this.flat = new FlatCard(this.host.tv); if (!o.alone) this.host.tv.root.dataset.crew = '1'; /* his words at the top: this card is below */ this.flat.up(o.sign, o.by, o.alone); return 'edge'; }
  _off(o) { this._tell({ on: false, ...o }); if (this.flat) this.flat.down(); }

  // ---- which
  _now(l, lax = 0) { const s = String(evening.stage); return this.dir.rested(l.filter((x) => x.stages.includes(s)), lax); }
  /** does the studio show the cards itself, and with pictures of its own? own: this place would allow it */ large(own) { const set = own && this._set(); return !!(set && set.crew); }
  /** ms from one card to the next beat. large: the studio's own pictures */
  _up(B, i, large) { const b = B[i], next = B[i + 1], again = B.slice(0, i).some((q) => q.sign); if (!large) return next && !next.sign ? lookAt(b.sign) : readable(b.sign) + (again ? CHANGE : 0); return (i ? (B[i - 1].sign ? CHANGE + 500 : AGAIN) : FIRST) + (next && !next.sign ? read(b.sign) + FACE : readable(b.sign) + (next ? 0 : LOOKS)); }
  /** ms it takes, as things stand. own: at a place where the camera may move */
  secs(x, own = false) { const B = x.beats, h = this.host, large = this.large(own); return B.reduce((t, b, i) => t + (b.wait ? b.wait : b.sign ? this._up(B, i, large) : h.secs(b) + (large && i === B.length - 1 ? AFTER : still())), 0) + 300; }
  /** an exchange for this stage that fits into the time and can be heard whole → or null */
  pick(room = 1e9, own = false, lax = 0) { if (this._studio() && !this.large(true)) return null; /* they aren't in the building yet */ const l = this._now(crewOf(evening.version).filter((x) => x.beats.every((b) => b.sign || b.wait || this.host.ready(b)) && this.secs(x, own) <= room), lax); return l.length ? l[Math.floor(this.dir.rnd() * l.length)] : null; }
  /** One of tonight's own (content/evenings.js) for this place: they come before all others, and may take longer (TONIGHT). What a level had left over may still come one level later → exchange or null */
  special(place, own = false) {
    const e = evening, N = e.night && night(e.night); if (!N || !TONIGHT[place] || (this._studio() && !this.large(true))) return null; const lv = /^(scores|bridge)$/.test(place) ? e.back : e.level;
    for (const v of lv > 5 ? [lv] : [lv, lv - 1]) { const l = (N.crew[v] || []).filter((x) => x.not !== place && !this.dir.used.has(x.id) && this.dir.age(x) > 1 && x.beats.every((b) => b.sign || b.wait || this.host.ready(b)) && this.secs(x, own) <= TONIGHT[place]); if (l.length) return l[Math.floor(this.dir.rnd() * l.length)]; } return null;
  }
  /** is there room for one at the back of this picture? */ room(place) { const s = this._set(); return !s || (!!s.crewRoom && s.crewRoom(place)); }
  /** a card that turns up by itself, at the back of a picture: a few words, or nobody can read it from the sofa */
  lone() { const l = this._now(signsOf(evening.version).filter((x) => words(x.sign) <= 4)); return l.length ? l[Math.floor(this.dir.rnd() * l.length)] : null; }
  /** have the recordings of an exchange ready */ ahead(x) { if (x) this.host.fetch(x.beats.filter((b) => b.text)); }

  // ---- how
  /** Play it. c: { wait(ms), signal } of a round or a gag. o: { place, own: the camera may move, began(ms, voice): his first word, chain: it is one of tonight's lines (voice.js) }. Resolves after the last still moment; throws when it is skipped, with everything put away */
  async play(x, c, o = {}) {
    const B = x.beats, h = this.host, t = () => h.t(), base = { own: !!o.own, place: o.place || '', exchange: x.id }; this.dir.use(x); this.ahead(x); this.busy = true; let seen = 0; // seen: until when the card that is up has to stay
    try {
      for (let i = 0; i < B.length; i++) {
        const b = B[i], next = B[i + 1], first = i === 0, last = i === B.length - 1; if (o.chain && h.chain !== o.chain) return; if (b.wait) { await c.wait(b.wait); continue; }
        if (b.sign) { const up = this._up(B, i, this.large(base.own)), ms = base.own ? up - (last ? LOOKS : 0) : readable(b.sign) + (first || !B.slice(0, i).some((q) => q.sign) ? 0 : CHANGE), by = this._card({ on: true, sign: b.sign, by: b.by, ms, next: next && !next.sign ? up : 0, first, last, ...base }); if (!by) { if (o.chain) continue; /* what he has begun he finishes */ return; } seen = by === 'stage' && base.own ? 0 : t() + ms; await c.wait(this._up(B, i, by === 'stage' && base.own)); continue; }
        const to = [...B.slice(0, i).reverse(), ...B.slice(i)].find((q) => q.sign), by = to ? to.by : 'sandra';
        await h.say(b, { signal: c.signal, by, p: b.p || null, chain: o.chain, began: (ms, voice) => { if (first && o.began) o.began(ms, voice); else this.dir.began({ key: 'crew', line: b, to: 'crew', p: null, rank: 2 }, ms); this._tell({ on: true, sign: null, by, line: { ms, voice }, first, last, ...base }); } });
        await c.wait(next && next.wait ? 0 : last && this.large(base.own) ? AFTER : last ? Math.max(still(), seen - t()) : Math.max(still(), next.sign ? seen - t() : 0));
      }
    } finally { this.busy = false; delete h.tv.root.dataset.crew; this._off({ ...base }); }
  }
  /** One card that nobody answers. b: { sign, by, id?, ms? }. → true when it is down again, false if there was no room for it; o: { place } */
  async card(c, b, o = {}) {
    if (this.busy) return false; const place = b.place || o.place || '', ms = b.ms || readable(b.sign), base = { alone: true, own: false, place }; this.busy = true;
    try { if (!this._card({ on: true, sign: b.sign, by: b.by || 'sandra', ms, first: true, last: true, ...base })) return false; if (b.id) this.dir.use(b); await c.wait(ms); return true; } finally { this.busy = false; this._off(base); }
  }
}
