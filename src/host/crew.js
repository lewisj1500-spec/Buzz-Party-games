// Vic against his crew: which exchange, and its rhythm. Nobody ever hears the crew: they answer with cards, hands and faces, so there is no recording of them anywhere. Words: content/vic-crew.js.
// Every beat is handed to the studio in one call, set.crew({ sign, by, on, ms, … }) (docs/STAGE.md, "The evening"). If it doesn't show the card (no 3D, no crew yet, somebody in the way), a flat one slides in at the edge of the screen: it always works.
// An exchange is played whole or not at all: never twice in a show nor within the next two, and not with a hole in it where a recording is missing. When there is one is decided by gags.js.
import { crewOf, signsOf } from '../content/lines.js';
import { evening } from './evening.js';
import { cueCard } from '../tv/marker.js';
import { el } from '../shared/util.js';

/** pictures without a free edge: names, faces or the wheel would be covered, so a card comes only if the studio can show it itself */ const CRAMPED = ['wheel', 'reveal'];
const words = (t) => t.split(/\s+/).length;
/** ms a card has to be seen whole */ export const readable = (sign) => 1600 + 250 * words(sign);
/** card up → his eyes find it → he answers */ const LOOK = 400, lookAt = (sign) => LOOK + 110 * Math.max(0, words(sign) - 2);
/** where the studio has a picture of its own for it: the card large, still and whole before anybody moves, and he is only seen again as he answers */ const largeFor = (sign) => 1600 + 150 * Math.max(0, words(sign) - 3);
/** ms the card that is up needs to go away before the next one stands there */ const CHANGE = 400;
/** ms in which nothing happens after his line: that is where the laugh is. Longer when he is slow */ const STILL = { clean: [600, 700], dirty: [0, 700, 850, 1000] };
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
  /** → who shows it: 'stage', 'edge' (the flat one) or '' */
  _card(o) { if (!o.own) { const s = this._set(); if (s && s.react) s.react('card', { after: 0.5 }); } if (this._tell(o)) { if (this.flat) this.flat.down(); return 'stage'; } if (CRAMPED.includes(o.place)) return ''; if (!this.flat) this.flat = new FlatCard(this.host.tv); this.flat.up(o.sign, o.by, o.alone); return 'edge'; }
  _off(o) { this._tell({ on: false, ...o }); if (this.flat) this.flat.down(); }

  /** the winners' picture: a card comes in at the top left there, above everybody's head. With five winners at once the first of them stands in that corner, crown and all → false */
  clear() {
    const { world: w, root } = this.host.tv; if (!w || !w.on || !w.actors || !w.project || root.dataset.at !== 'win') return true;
    for (const a of w.actors.values()) { const h = a.root.visible && a.body && a.body.joints && a.body.joints.head; if (!h) continue; const v = h.getWorldPosition(a.root.position.clone()); v.y += h.userData && h.userData.held ? 0.6 : 0.3; const p = w.project(v); if (p.x < 570 && p.y < 390) return false; } return true;
  }

  // ---- which
  _now(l, lax = 0) { const s = String(evening.stage); return this.dir.rested(l.filter((x) => x.stages.includes(s)), lax); }
  /** does the studio show the cards itself, and with pictures of its own? own: this place would allow it */ _large(own) { const set = own && this._set(); return !!(set && set.crew); }
  /** ms a card is up before the next beat. larger: the studio's own picture */
  _up(B, i, large) { const b = B[i], next = B[i + 1]; return next && !next.sign ? (large ? largeFor : lookAt)(b.sign) : readable(b.sign) + (B.slice(0, i).some((q) => q.sign) ? CHANGE : 0); }
  /** ms it takes, as things stand. own: at a place where the camera may move */
  secs(x, own = false) { const B = x.beats, h = this.host, large = this._large(own); return B.reduce((t, b, i) => t + (b.sign ? this._up(B, i, large) : h.secs(b) + still()), 0) + 300; }
  /** an exchange for this stage that fits into the time and can be heard whole → or null */
  pick(room = 1e9, own = false, lax = 0) { const l = this._now(crewOf(evening.version).filter((x) => x.beats.every((b) => b.sign || this.host.ready(b)) && this.secs(x, own) <= room), lax); return l.length ? l[Math.floor(this.dir.rnd() * l.length)] : null; }
  /** a card that turns up by itself */
  lone() { const l = this._now(signsOf(evening.version)); return l.length ? l[Math.floor(this.dir.rnd() * l.length)] : null; }
  /** have the recordings of an exchange ready */ ahead(x) { if (x) this.host.fetch(x.beats.filter((b) => !b.sign)); }

  // ---- how
  /** Play it. c: { wait(ms), signal } of a round or a gag. o: { place, own: the camera may move }. Resolves after the last still moment; throws when it is skipped, with everything put away */
  async play(x, c, o = {}) {
    const B = x.beats, h = this.host, t = () => h.t(), base = { own: !!o.own, place: o.place || '', exchange: x.id }; this.dir.use(x); this.ahead(x); this.busy = true; h.tv.root.dataset.crew = '1'; /* his words at the top: the cards are below */ let seen = 0; // seen: until when the card that is up has to stay
    try {
      for (let i = 0; i < B.length; i++) {
        const b = B[i], next = B[i + 1], first = i === 0, last = i === B.length - 1;
        if (b.sign) { const ms = readable(b.sign) + (first || !B.slice(0, i).some((q) => q.sign) ? 0 : CHANGE), own = this._card({ on: true, sign: b.sign, by: b.by, ms, first, last, ...base }) === 'stage' && base.own; seen = t() + ms; await c.wait(this._up(B, i, own)); continue; }
        const to = [...B.slice(0, i).reverse(), ...B.slice(i)].find((q) => q.sign), by = to ? to.by : 'sandra';
        await h.say(b, { signal: c.signal, by, began: (ms, voice) => { this.dir.began({ key: 'crew', line: b, to: 'crew', p: null, rank: 2 }, ms); this._tell({ on: true, sign: null, by, line: { ms, voice }, first, last, ...base }); } });
        await c.wait(last ? Math.max(still(), seen - t()) : Math.max(still(), next.sign ? seen - t() : 0));
      }
    } finally { this.busy = false; delete h.tv.root.dataset.crew; this._off({ ...base }); }
  }
  /** One card that nobody answers. b: { sign, by, id?, ms? }. → true when it is down again, false if there was no room for it; o: { place } */
  async card(c, b, o = {}) {
    if (this.busy) return false; const place = b.place || o.place || '', ms = b.ms || readable(b.sign), base = { alone: true, own: false, place }; this.busy = true;
    try { if (!this._card({ on: true, sign: b.sign, by: b.by || 'sandra', ms, first: true, last: true, ...base })) return false; if (b.id) this.dir.use(b); await c.wait(ms); return true; } finally { this.busy = false; this._off(base); }
  }
}
