// The smallest MQTT 3.1.1 client that does the job: QoS 0 publish/subscribe over secure WebSocket.
import { uid, now } from '../shared/util.js';
const enc = new TextEncoder(), dec = new TextDecoder();
const str = (s) => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function packet(head, ...chunks) {
  let n = 0; for (const c of chunks) n += c.length;
  const len = []; let x = n; do { let b = x % 128; x = Math.floor(x / 128); if (x) b |= 128; len.push(b); } while (x);
  const out = new Uint8Array(1 + len.length + n); out[0] = head; out.set(len, 1); let o = 1 + len.length;
  for (const c of chunks) { out.set(c, o); o += c.length; } return out;
}
export class Mqtt {
  /** on: {up(), down(), message(topic, Uint8Array)} */
  constructor({ url, user, pass }, topics, on) {
    Object.assign(this, { url, user, pass, topics, on, ok: false, dead: false, tries: 0, rx: 0 });
    this.beat = setInterval(() => this._beat(), 5000); this._open();
  }
  _open() {
    if (this.dead) return; clearTimeout(this.retry); clearTimeout(this.giveUp); let ws;
    try { ws = this.ws = new WebSocket(this.url, 'mqtt'); } catch { return this._again(); }
    ws.binaryType = 'arraybuffer'; let buf = new Uint8Array(0);
    this.giveUp = setTimeout(() => { if (ws === this.ws && !this.ok) this._lost(ws); }, 7000);
    ws.onopen = () => ws.send(packet(0x10, str('MQTT'), [4, 2 | (this.user ? 0xc0 : 0), 0, 30], str('k' + uid(18)), this.user ? str(this.user) : [], this.user ? str(this.pass) : []));
    ws.onclose = ws.onerror = () => this._lost(ws);
    ws.onmessage = (e) => {
      if (ws !== this.ws) return; this.rx = now();
      const add = new Uint8Array(e.data), j = new Uint8Array(buf.length + add.length); j.set(buf); j.set(add, buf.length); buf = j;
      for (;;) { // packets may be split or merged across frames
        let len = 0, mul = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; len += (b & 127) * mul; mul *= 128; } while (b & 128 && i < 5);
        if (len > 262144) return this._lost(ws); if (buf.length < i + len) return;
        const type = buf[0] >> 4, qos = (buf[0] >> 1) & 3, body = buf.slice(i, i + len); buf = buf.slice(i + len);
        if (type === 2) { if (body[1] !== 0) return this._lost(ws); ws.send(packet(0x82, [0, 1], ...this.topics.map((t) => [...str(t), 0]))); }
        else if (type === 9) { clearTimeout(this.giveUp); this.ok = true; this.tries = 0; this.on.up(); }
        else if (type === 3) { const tl = body[0] * 256 + body[1]; this.on.message(dec.decode(body.subarray(2, 2 + tl)), body.slice(2 + tl + (qos ? 2 : 0))); }
      }
    };
  }
  _lost(ws) { if (ws !== this.ws) return; this.ws = null; clearTimeout(this.giveUp); try { ws.close(); } catch { /* already gone */ } if (this.ok) { this.ok = false; this.on.down(); } this._again(); }
  _again() { if (this.dead) return; clearTimeout(this.retry); this.retry = setTimeout(() => this._open(), Math.min(30000, 800 * 2 ** this.tries++) * (0.7 + Math.random() * 0.6)); }
  _beat() { if (!this.ok) return; const quiet = now() - this.rx; if (quiet > 40000) return this._lost(this.ws); if (quiet > 14000 || now() - (this.pinged || 0) > 20000) this._ping(); }
  _ping() { this.pinged = now(); try { this.ws.send(new Uint8Array([0xc0, 0])); } catch { /* closing */ } }
  publish(topic, bytes) { if (this.ok && this.ws.readyState === 1 && this.ws.bufferedAmount < 2e5) this.ws.send(packet(0x30, str(topic), bytes)); }
  /** Back from a locked phone: sockets often look open but are dead. Prove it quickly or start again. */
  kick() { if (!this.ok) { this.tries = 0; if (!this.ws) this._open(); return; } const ws = this.ws, t = this.rx; this._ping(); setTimeout(() => { if (ws === this.ws && this.rx === t) { this.tries = 0; this._lost(ws); } }, 1800); }
  close() { this.dead = true; clearInterval(this.beat); clearTimeout(this.retry); clearTimeout(this.giveUp); if (this.ws) { const w = this.ws; this.ws = null; w.close(); } }
}
