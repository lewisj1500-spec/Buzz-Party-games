// LAN transport: the bundled server.js relays JSON frames between one TV and its phones.
function dial(url, on) {
  let ws, dead = false, tries = 0, timer;
  const open = () => {
    ws = new WebSocket(url);
    ws.onopen = () => { tries = 0; on.up(); };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } on.frame(m); };
    ws.onclose = () => { if (dead) return; on.down(); timer = setTimeout(open, Math.min(4000, 300 * 2 ** tries++)); };
    ws.onerror = () => ws.close();
  };
  open();
  return {
    send: (m) => ws.readyState === 1 && ws.send(JSON.stringify(m)),
    kick: () => { if (!dead && ws.readyState > 1) { clearTimeout(timer); open(); } },
    close: () => { dead = true; clearTimeout(timer); ws.close(); },
  };
}
const base = () => (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
export function wsHost(code, secret, on) {
  const d = dial(`${base()}?role=host&room=${code}&key=${secret}`, { up: on.ready, down: on.lost, frame: (f) => f.cid && on.message(f.cid, f.m) });
  return { kind: 'lan', send: (cid, m) => d.send({ cid, m }), close: d.close };
}
export function wsClient(code, cid, on) {
  const d = dial(`${base()}?role=phone&room=${code}&cid=${cid}`, { up: on.up, down: on.down, frame: (f) => on.message(f.m) });
  return { kind: 'lan', send: (m) => d.send({ m }), kick: d.kick, close: d.close };
}
