// Reliable session on top of any lossy transport.
//  host -> phone : one absolute "view" (what to draw) with a revision; re-sent until the phone confirms it.
//  phone -> host : numbered inputs, re-sent until acked; plus "fast" lossy samples (joysticks).
//  pings carry both acks and NTP-style clock sync, so presses are timed on the phone, not on arrival.
import { now, uid, store } from '../shared/util.js';

export const PROTO = 1;
const DEAD_MS = 6500;

export class HostSession {
  /** on: {hello(cid, info) -> false|reason to refuse, input(cid, msg), fast(cid,msg), cmd(cid,cmd,arg), link(cid, up)} */
  constructor(on) {
    this.on = on; this.links = new Map(); this.nets = [];
    this.timer = setInterval(() => this._tick(), 500);
  }
  addNet(net) { this.nets.push(net); }
  _link(cid) { return this.links.get(cid); }
  // `via` is the transport the message came in on; replies go back the same way (the freshest path wins).
  receive(cid, m, via) {
    if (!m || typeof m !== 'object' || typeof cid !== 'string' || cid.length > 24) return;
    const t = now();
    let L = this.links.get(cid);
    if (m.t === 'hello') {
      const isNew = !L;
      if (L && L.boot !== m.boot) { L.seen = new Set(); L.lastN = 0; L.gotRev = -1; }
      if (isNew) L = { cid, seen: new Set(), lastN: 0, rev: 0, gotRev: -1, view: null, up: false, via, rtt: 0, last: t, sentAt: 0 };
      L.boot = m.boot; L.via = via; L.last = t;
      const no = m.v !== PROTO ? 'version' : this.on.hello(cid, m);
      if (no) { via.send(cid, { t: 'no', why: no }); return; }
      this.links.set(cid, L);
      if (!L.up) { L.up = true; this.on.link(cid, true); }
      this._push(L, true);
      return;
    }
    if (!L) { if (m.t === 'ping') via.send(cid, { t: 'who' }); return; } // host restarted: ask the phone to say hello
    L.last = t; if (!L.via || via.rank >= (L.via.rank || 0) || t - (L.viaAt || 0) > 2500) { L.via = via; L.viaAt = t; } else if (L.via === via) L.viaAt = t;
    if (!L.up) { L.up = true; this.on.link(cid, true); }
    switch (m.t) {
      case 'ping':
        L.gotRev = m.rev; if (m.rtt) L.rtt = m.rtt;
        via.send(cid, { t: 'pong', c: m.c, h: now(), n: L.lastN });
        if (m.rev !== L.rev && t - L.sentAt > 350) this._push(L, true);
        break;
      case 'in': {
        if (typeof m.n !== 'number') return;
        // in-order delivery: a gap means a frame was lost and will be re-sent together with this one
        if (m.n === L.lastN + 1) { L.lastN = m.n; this.on.input(cid, m, t); }
        via.send(cid, { t: 'ack', n: L.lastN });
        break;
      }
      case 'fast': if (!(m.s <= L.fastS && L.fastV === m.vid)) { L.fastS = m.s; L.fastV = m.vid; this.on.fast(cid, m); } break;
      case 'cmd': if (m.id !== L.cmdId) { L.cmdId = m.id; this.on.cmd(cid, m.c, m.a); } break;
      case 'bye': this._drop(L); break;
    }
  }
  /** set the full screen state for one phone */
  view(cid, state) { const L = this.links.get(cid); if (!L) return; L.view = state; L.rev++; this._push(L); }
  fx(cid, m) { const L = this.links.get(cid); if (L && L.up) L.via.send(cid, { t: 'fx', ...m }); }
  patch(cid, m) { const L = this.links.get(cid); if (L && L.up) L.via.send(cid, { t: 'patch', ...m }); }
  _push(L, force) { if (!L.view || (!L.up && !force)) return; L.sentAt = now(); L.via.send(L.cid, { t: 'view', rev: L.rev, s: L.view }); }
  _drop(L) { if (L.up) { L.up = false; this.on.link(L.cid, false); } }
  forget(cid, why) { const L = this.links.get(cid); if (L) { L.via.send(cid, { t: 'no', why }); this.links.delete(cid); } }
  _tick() { const t = now(); for (const L of this.links.values()) if (L.up && t - L.last > DEAD_MS) this._drop(L); }
  close() { clearInterval(this.timer); this.nets.forEach((n) => n.close()); }
}

export class ClientSession {
  /** on: {view(state), patch(m), fx(m), status('up'|'down'|'lost'), refused(why)} */
  constructor(cid, info, on) {
    this.cid = cid; this.info = info; this.on = on; this.nets = []; this.boot = uid(6);
    this.n = 0; this.q = []; this.rev = -1; this.lastRx = 0; this.offset = 0; this.synced = false; this.samples = []; this.fastS = 0;
    this.state = 'down'; this.stopped = false;
    this.timer = setInterval(() => this._tick(), 80); this.lastPing = 0;
    const wake = () => { if (document.visibilityState === 'visible') { this.nets.forEach((n) => n.kick && n.kick()); this.hello(); } };
    document.addEventListener('visibilitychange', wake); addEventListener('pageshow', wake); addEventListener('online', wake);
  }
  addNet(net) { this.nets.push(net); }
  get best() { return this.nets.filter((n) => n.ok !== false).sort((a, b) => (b.rank || 0) - (a.rank || 0))[0]; }
  // Important messages go down every open path; the host de-duplicates by number.
  _all(m) { for (const n of this.nets) if (n.ok !== false) n.send(m); }
  hello() { if (!this.stopped) this._all({ t: 'hello', v: PROTO, boot: this.boot, ...this.info }); }
  hostNow() { return now() + this.offset; }
  input(vid, k, d) { const m = { t: 'in', n: ++this.n, vid, k, d, at: this.synced ? Math.round(this.hostNow()) : 0 }; for (const x of this.q) { x.at = now(); this._all(x.m); } /* anything still unconfirmed goes again first, so a lost press never holds up the next */ this.q.push({ m, at: now() }); this._all(m); }
  fast(vid, d) {
    const b = this.best; if (!b) return; const gap = (b.slow || 0) - (now() - (this.fastAt || 0));
    this.fastNext = { t: 'fast', vid, d };
    const go = () => { this.fastT = 0; const n = this.best; if (!n || !this.fastNext) return; this.fastAt = now(); n.send({ ...this.fastNext, s: ++this.fastS }); this.fastNext = null; };
    if (gap <= 0) go(); else if (!this.fastT) this.fastT = setTimeout(go, gap); // slow path: thin out, but always deliver the final position
  }
  cmd(c, a) { const m = { t: 'cmd', id: uid(6), c, a }; this._all(m); }
  receive(m) {
    if (this.stopped || !m) return;
    this.lastRx = now();
    if (this.state !== 'up') { this.state = 'up'; this.on.status('up'); }
    switch (m.t) {
      case 'who': this.n = 0; this.q = []; this.rev = -1; this.boot = uid(6); this.hello(); break;
      case 'no': this.stopped = m.why !== 'busy'; this.on.refused(m.why); break;
      case 'view': if (m.rev !== this.rev && !(m.rev < this.rev)) { this.rev = m.rev; this.on.view(m.s); } break;
      case 'patch': this.on.patch(m); break;
      case 'fx': this.on.fx(m); break;
      case 'ack': this._acked(m.n); break;
      case 'pong': {
        this._acked(m.n);
        const t = now(), rtt = t - m.c;
        if (rtt < 0 || rtt > 4000) break;
        this.samples.push({ rtt, off: m.h - (m.c + rtt / 2) }); if (this.samples.length > 12) this.samples.shift();
        const b = this.samples.reduce((a, x) => (x.rtt < a.rtt ? x : a)); // the fastest round trip has the least error
        this.offset = b.off; this.rtt = b.rtt; this.synced = this.samples.length >= 3;
        break;
      }
    }
  }
  _acked(n) { this.q = this.q.filter((x) => x.m.n > n); }
  _tick() {
    if (this.stopped) return;
    const t = now(), every = this.samples.length < 6 ? 300 : 1500;
    if (t - this.lastPing > every && this.nets.length) {
      this.lastPing = t;
      if (this.rev < 0) this.hello();
      this._all({ t: 'ping', c: t, rev: this.rev, rtt: Math.round(this.rtt || 0) });
    }
    const again = Math.min(500, Math.max(110, (this.rtt || 0) * 1.5 + 50)); for (const x of this.q) if (t - x.at > again) { x.at = t; this._all(x.m); }
    if (this.state === 'up' && t - this.lastRx > 5000) { this.state = 'down'; this.on.status('down'); this.nets.forEach((n) => n.kick && n.kick()); }
  }
  leave() { this._all({ t: 'bye' }); this.stopped = true; }
}

export function clientId(code) {
  // One seat per phone per room. ?p=2 lets tests open several seats in one browser.
  const k = 'cid' + (new URLSearchParams(location.search).get('p') || ''); let c = store.get(k); if (!c) store.set(k, (c = uid(12))); return c;
}
