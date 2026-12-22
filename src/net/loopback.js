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
