// The controller drawn on the test page itself: both frames live in one page, so they hand each other messages directly. ?net=page
const bus = () => parent.__bus || (parent.__bus = { host: null, phones: new Map() }), copy = (m) => JSON.parse(JSON.stringify(m));
export function pageHost(on) { const net = { kind: 'page', rank: 3, send: (cid, m) => { const f = bus().phones.get(cid); if (f) { const c = copy(m); setTimeout(() => f(c), 0); } }, close: () => { bus().host = null; } }; bus().host = (cid, m) => on.message(cid, m, net); return net; }
export function pageClient(cid, on) { bus().phones.set(cid, (m) => on.message(m)); setTimeout(() => on.up(), 0); return { kind: 'page', send: (m) => { const f = bus().host, c = copy(m); if (f) setTimeout(() => f(cid, c), 0); }, close: () => bus().phones.delete(cid) }; }
// Same-browser transport (BroadcastChannel) for development and automated tests: ?net=bc
export function bcHost(code, on) {
  const ch = new BroadcastChannel('pq-' + code);
  ch.onmessage = (e) => e.data.to === 'host' && on.message(e.data.cid, e.data.m);
  setTimeout(() => on.ready(), 0);
  return { kind: 'bc', send: (cid, m) => ch.postMessage({ to: cid, m }), close: () => ch.close() };
}
export function bcClient(code, cid, on) {
  const ch = new BroadcastChannel('pq-' + code);
  ch.onmessage = (e) => e.data.to === cid && on.message(e.data.m);
  setTimeout(() => on.up(), 0);
  return { kind: 'bc', send: (m) => ch.postMessage({ to: 'host', cid, m }), close: () => ch.close() };
}
