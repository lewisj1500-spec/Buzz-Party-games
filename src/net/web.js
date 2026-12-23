// Internet transport, no backend of our own. Free public MQTT relays carry the whole game (end-to-end encrypted with
// a key derived from the room code); WebRTC is then tried in the background to make it snappier.
import { Mqtt } from './mqtt.js';
import { uid, now } from '../shared/util.js';

const RELAYS = [
  { url: 'wss://broker.emqx.io:8084/mqtt' }, { url: 'wss://broker.hivemq.com:8884/mqtt' },
  { url: 'wss://public.cloud.shiftr.io', user: 'public', pass: 'public' }, { url: 'wss://test.mosquitto.org:8081/mqtt' },
];
const STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const q = new URLSearchParams(location.search);
const relays = () => (q.get('relay') ? q.get('relay').split(',').map((url) => ({ url })) : RELAYS);
const RTC_ON = q.get('rtc') !== '0' && typeof RTCPeerConnection !== 'undefined';

async function room(code) {
  if (!crypto.subtle) throw new Error('This page needs https.');
  const te = new TextEncoder(), k = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('kerfuffle/v1'), iterations: 100000 }, k, 512));
  const id = Array.from(bits.slice(0, 10), (b) => b.toString(16).padStart(2, '0')).join('');
  const key = await crypto.subtle.importKey('raw', bits.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  return {
    base: `krf1/${id}/`,
    async seal(o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(o)))); const out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return out; },
    async unseal(b) { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)))); },
  };
}
/** Several brokers used as one: copies are dropped by message id, order is kept. */
class Relay {
  constructor(code, topics, on) {
    this.on = on; this.seen = new Set(); this.old = new Set(); this.out = Promise.resolve(); this.in = Promise.resolve(); this.conns = []; this.closed = false;
    this.ready = room(code).then((r) => { this.room = r; if (!this.closed) this.conns = relays().map((x) => { const c = new Mqtt(x, topics.map((t) => r.base + t), { up: () => on.up(c), down: () => on.down(c), message: (_, b) => this._rx(b, c) }); return c; }); });
    this.ready.catch((e) => on.fail(e.message));
  }
  get up() { return this.conns.filter((c) => c.ok); }
  _rx(b, c) {
    if (b.length > 40000) return;
    const p = this.room.unseal(b).catch(() => null); // strangers' noise simply fails to decrypt
    this.in = this.in.then(() => p).then((o) => {
      if (!o || typeof o.i !== 'string' || this.seen.has(o.i) || this.old.has(o.i)) return;
      c.wins = (c.wins || 0) + 1; this.seen.add(o.i); if (this.seen.size > 3000) { this.old = this.seen; this.seen = new Set(); }
      this.on.message(o, c);
    }).catch((e) => console.error(e));
  }
  send(topic, o, conns) { if (!this.room) return; o.i = uid(10); this.out = this.out.then(() => this.room.seal(o)).then((b) => { for (const c of conns || this.up) c.publish(this.room.base + topic, b); }).catch((e) => console.error(e)); }
  kick() { this.conns.forEach((c) => c.kick()); }
  close() { this.closed = true; this.conns.forEach((c) => c.close()); }
}

const channels = (pc) => [pc.createDataChannel('g', { negotiated: true, id: 0 }), pc.createDataChannel('f', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 })];
const gathered = (pc) => new Promise((r) => { const t = setTimeout(r, 1500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
const listen = (ch, fn) => { ch.onmessage = (e) => { if (e.data.length > 40000) return; let m; try { m = JSON.parse(e.data); } catch { return; } fn(m); }; };

export function webHost(code, key, on, status) {
  const heard = new Map(), peers = new Map(); // cid -> brokers it was heard on | {pc, ch}
  const best = (cid) => { const h = heard.get(cid), t = now(); if (!h) return undefined; const l = [...h].filter(([c, at]) => c.ok && t - at < 12000).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c]) => c); return l.length ? l : undefined; };
  const relay = new Relay(code, ['h'], {
    up: () => on.ready(), down: () => { if (!relay.up.length) on.lost(); }, fail: (m) => status('error', m),
    message: (o, c) => {
      if (typeof o.f !== 'string') return; let h = heard.get(o.f); if (!h) { if (heard.size > 60) return; heard.set(o.f, (h = new Map())); } h.set(c, now());
      if (o.sdp) answer(o.f, o); else on.message(o.f, o.m);
    },
  });
  const net = { kind: 'web', rank: 1, send: (cid, m) => relay.send('p/' + cid, { m }, best(cid)), close: () => { relay.close(); peers.forEach((p) => p.pc.close()); } };
  const direct = { kind: 'rtc', rank: 2, send: (cid, m) => { const p = peers.get(cid); if (p && p.ch[0].readyState === 'open') p.ch[0].send(JSON.stringify(m)); else net.send(cid, m); } };
  async function answer(cid, o) {
    if (!RTC_ON) return; const was = peers.get(cid); if (was) was.pc.close();
    try {
      const pc = new RTCPeerConnection({ iceServers: STUN }), ch = channels(pc); peers.set(cid, { pc, ch });
      ch.forEach((c) => listen(c, (m) => on.message(cid, m, direct)));
      pc.onconnectionstatechange = () => { if (/failed|closed/.test(pc.connectionState) && peers.get(cid) && peers.get(cid).pc === pc) { pc.close(); peers.delete(cid); } };
      await pc.setRemoteDescription({ type: 'offer', sdp: o.sdp }); const a = await pc.createAnswer(); await pc.setLocalDescription(a); await gathered(pc);
      relay.send('p/' + cid, { ans: pc.localDescription.sdp, k: o.k }, best(cid));
    } catch (e) { console.warn('direct link not possible', e.message); }
  }
  return net;
}

export function webClient(code, key, ses, on, status) {
  let pc = null, ch = null, attempt = '', tries = 0, next = 0, announced = false;
  const relay = new Relay(code, ['p/' + ses.cid], {
    up: () => { if (!announced) { announced = true; status('Connected. Looking for the TV…'); } on.up(); setTimeout(trim, 6000); }, down: () => { if (!relay.up.length) on.down(); }, fail: status,
    message: (o) => { if (o.ans) { if (pc && o.k === attempt) pc.setRemoteDescription({ type: 'answer', sdp: o.ans }).catch(() => {}); return; } on.message(o.m); if (!pc && RTC_ON && now() > next) offer(); },
  });
  // Two relays are plenty once we know which ones work; keep the two that bring the news first.
  const trim = () => { const up = relay.up.sort((a, b) => (b.wins || 0) - (a.wins || 0)); if (up.length > 2 && ses.state === 'up') { up.slice(2).forEach((c) => c.close()); relay.conns = relay.conns.filter((c) => !up.slice(2).includes(c)); } };
  const direct = { kind: 'rtc', rank: 2, ok: false, send: (m) => { const c = ch && (m.t === 'fast' ? ch[1] : ch[0]); if (c && c.readyState === 'open') c.send(JSON.stringify(m)); }, close: () => pc && pc.close() };
  ses.addNet(direct);
  async function offer() {
    next = now() + 9500 + Math.min(60000, 1500 * 2 ** tries++); // the straight road is twice as quick as the relays, so it is worth asking again
    attempt = uid(8); const k = attempt, me = (pc = new RTCPeerConnection({ iceServers: STUN }));
    let away = 0; const gone = () => { clearTimeout(away); if (pc !== me) return; direct.ok = false; me.close(); pc = ch = null; };
    try {
      ch = channels(me); ch[0].onopen = () => { if (pc === me) { direct.ok = true; tries = 0; ses.linked && ses.linked(); } }; ch[0].onclose = gone;
      ch.forEach((c) => listen(c, on.message));
      me.onconnectionstatechange = () => { const st = me.connectionState; clearTimeout(away); if (/failed|closed/.test(st)) gone();
        else if (st === 'disconnected') { direct.ok = false; away = setTimeout(gone, 7000); } /* often back by itself after a hiccup */ else if (st === 'connected' && pc === me && ch && ch[0].readyState === 'open') direct.ok = true; };
      const o = await me.createOffer(); await me.setLocalDescription(o); await gathered(me);
      relay.send('h', { f: ses.cid, sdp: me.localDescription.sdp, k });
      setTimeout(() => { if (attempt === k && !direct.ok) { me.onconnectionstatechange = null; if (pc === me) { me.close(); pc = ch = null; } } }, 9000); // stay on the relay, which works fine
    } catch { gone(); }
  }
  return {
    kind: 'web', rank: 1, slow: 66, send: (m) => relay.send('h', { f: ses.cid, m }),
    kick: () => { relay.kick(); if (!direct.ok) { tries = next = 0; if (pc) { pc.close(); pc = null; } } },
    close: () => { relay.close(); direct.close(); },
  };
}
