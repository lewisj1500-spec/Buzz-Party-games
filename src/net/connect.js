// Picks transports. ?net=bc (tests) | LAN server | internet (relay + WebRTC)
import { bcHost, bcClient, pageHost, pageClient } from './loopback.js';
import { wsHost, wsClient } from './ws.js';
const mode = async (host) => {
  const f = new URLSearchParams(location.search).get('net'); if (f && !(f === 'page' && host)) return f;
  try { const r = await fetch('/pq-lan', { cache: 'no-store' }); if (r.ok && (await r.text()).startsWith('pq-lan')) return 'lan'; } catch { /* static hosting */ }
  return 'web';
};
export async function connectHost(ses, { code, key, status }) {
  const m = await mode(true); let net;
  const on = { ready: () => status('ready'), lost: () => status('lost'), message: (cid, msg, via) => ses.receive(cid, msg, via || net) };
  if (new URLSearchParams(location.search).get('net') === 'page') ses.addNet(pageHost(on)); // the test page: its own controller, and real phones as in the real game
  if (m === 'bc') net = bcHost(code, on); else if (m === 'lan') net = wsHost(code, key, on);
  else net = (await import('./web.js')).webHost(code, key, on, status);
  net.rank = net.rank || 1; ses.addNet(net); return m;
}
export async function connectPhone(ses, { code, key, status }) {
  const m = await mode(); let net;
  const on = { up: () => { net.ok = true; ses.hello(); }, down: () => { net.ok = false; status('Reconnecting…'); }, message: (msg) => ses.receive(msg) };
  if (m === 'page') net = pageClient(ses.cid, on); else if (m === 'bc') net = bcClient(code, ses.cid, on); else if (m === 'lan') net = wsClient(code, ses.cid, on);
  else net = (await import('./web.js')).webClient(code, key, ses, on, status);
  net.rank = net.rank || 1; net.ok = net.ok || false; ses.addNet(net); if (ses.stopped) net.close();
}
