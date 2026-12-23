#!/usr/bin/env node
// Optional home server: plays with no internet at all. `node server.js`, open the printed address on the TV.
// Serves the static files and relays messages between a TV and its phones. No dependencies.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url)), PORT = +(process.env.PORT || process.argv[2] || 8080);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const PUBLIC = /^\/(index\.html|play\.html|test\.html|feel\.html|manifest\.webmanifest|(css|src|assets|voice)\/[\w./-]+)$/;
function lanIp() {
  const all = Object.entries(os.networkInterfaces()).flatMap(([n, a]) => (a || []).filter((x) => x.family === 'IPv4' && !x.internal).map((x) => ({ n, ip: x.address })));
  const rank = (x) => (/^(docker|veth|br-|vmnet|vEthernet|utun|tun|tap|wsl)/i.test(x.n) ? 9 : 0) + (/^192\.168\./.test(x.ip) ? 0 : /^10\./.test(x.ip) ? 1 : 2);
  return (all.sort((a, b) => rank(a) - rank(b))[0] || { ip: '127.0.0.1' }).ip;
}
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/pq-lan') { if (u.search === '?info') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify({ ip: lanIp(), port: PORT })); } return res.end('pq-lan 1'); }
  let p; try { p = decodeURIComponent(u.pathname); } catch { res.writeHead(400); return res.end(); }
  if (p === '/') p = '/index.html'; if (p === '/play') p = '/play.html';
  if (!PUBLIC.test(p) || p.includes('..')) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(path.join(ROOT, p), (e, buf) => { if (e) { res.writeHead(404); return res.end('Not found'); } res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(buf); });
});

// --- minimal WebSocket server (text frames only) ---
const rooms = new Map(); // code -> {key, host, phones: Map(cid -> peer)}
const MAX = 64 * 1024;
server.on('upgrade', (req, sock) => {
  const u = new URL(req.url, 'http://x'), k = req.headers['sec-websocket-key'], q = u.searchParams;
  const code = (q.get('room') || '').slice(0, 8), role = q.get('role'), cid = (q.get('cid') || '').slice(0, 24);
  if (u.pathname !== '/ws' || !k || !code || (role === 'phone' && !cid)) return sock.destroy();
  let room = rooms.get(code); if (!room) { if (rooms.size > 200) return sock.destroy(); rooms.set(code, (room = { key: null, host: null, phones: new Map() })); }
  if (role === 'host') { const key = q.get('key'); if (room.host && room.key !== key) return sock.destroy(); room.key = key; }
  else if (role !== 'phone' || room.phones.size > 40) return sock.destroy();
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(k + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  sock.setNoDelay(true);
  const peer = { sock, alive: true, send: (s) => { if (sock.writable && sock.writableLength < 1e6) sock.write(frame(1, Buffer.from(s))); } };
  if (role === 'host') { if (room.host) room.host.sock.destroy(); room.host = peer; } else { const old = room.phones.get(cid); if (old) old.sock.destroy(); room.phones.set(cid, peer); }
  const onText = (s) => {
    let m; try { m = JSON.parse(s); } catch { return; }
    if (role === 'host') { const p = room.phones.get(m.cid); if (p) p.send(JSON.stringify({ m: m.m })); } else if (room.host) room.host.send(JSON.stringify({ cid, m: m.m }));
  };
  let buf = Buffer.alloc(0), parts = [];
  sock.on('data', (d) => {
    buf = buf.length ? Buffer.concat([buf, d]) : d; peer.alive = true;
    while (buf.length >= 2) {
      const fin = buf[0] & 128, op = buf[0] & 15; let len = buf[1] & 127, o = 2;
      if (!(buf[1] & 128)) return sock.destroy(); // clients must mask
      if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); o = 4; } else if (len === 127) return sock.destroy();
      if (len > MAX) return sock.destroy(); if (buf.length < o + 4 + len) return;
      const mask = buf.subarray(o, o + 4), body = Buffer.from(buf.subarray(o + 4, o + 4 + len)); for (let i = 0; i < len; i++) body[i] ^= mask[i & 3];
      buf = buf.subarray(o + 4 + len);
      if (op === 8) { sock.end(frame(8, Buffer.alloc(0))); return; } if (op === 9) { sock.write(frame(10, body)); continue; } if (op === 10) continue;
      parts.push(body); if (parts.reduce((a, b) => a + b.length, 0) > MAX) return sock.destroy();
      if (fin) { const s = Buffer.concat(parts).toString('utf8'); parts = []; onText(s); }
    }
  });
  const beat = setInterval(() => { if (!peer.alive) return sock.destroy(); peer.alive = false; if (sock.writable) sock.write(frame(9, Buffer.alloc(0))); }, 10000);
  sock.on('error', () => sock.destroy());
  sock.on('close', () => { clearInterval(beat); if (room.host === peer) room.host = null; if (room.phones.get(cid) === peer) room.phones.delete(cid); if (!room.host && !room.phones.size) rooms.delete(code); });
});
function frame(op, body) {
  const n = body.length, h = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : (() => { const b = Buffer.alloc(10); b[0] = 128 | op; b[1] = 127; b.writeBigUInt64BE(BigInt(n), 2); return b; })();
  return Buffer.concat([h, body]);
}
server.listen(PORT, '0.0.0.0', () => console.log(`\n  On the TV (or the laptop plugged into it) open:\n\n    http://${lanIp()}:${PORT}/\n\n  Phones on the same Wi-Fi scan the QR code it shows. Ctrl+C stops the server.\n`));
