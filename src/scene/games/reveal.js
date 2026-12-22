// Slow Reveal: everybody rides a glowing hoist. Each new clue drops whoever hasn't answered a notch lower, until only their eyes are left.
import { T } from '../world.js';
import { Stations, tint, lane, qpoint } from './brass.js';

const NOTCH = 0.17;
export function hoists(ctx, notches = 5) {
  const w = ctx.world; w.busyLine = true; if (w.set && w.set.seat) w.set.seat([]);
  const s = new Stations(ctx, () => ({ n: 0, y: 0, v: 0, lock: false, flash: 0, hide: 0 })), white = new T.Color(0xffffff), gold = new T.Color(0xffd23a), hot = new T.Color(0xff3fa4);
  const glow = (o) => new T.MeshBasicMaterial({ toneMapped: false, ...o }), rim = s.bunch(new T.TorusGeometry(0.5, 0.055, 8, 32), new T.MeshStandardMaterial({ roughness: 0.25 }), 5), hoop = s.bunch(new T.TorusGeometry(0.43, 0.03, 6, 32), glow({ color: 0xffffff }), 5);
  const wall = s.bunch(new T.CylinderGeometry(0.5, 0.42, 0.7, 32), new T.MeshStandardMaterial({ roughness: 0.3 }), 5), rail = s.bunch(new T.BoxGeometry(0.035, 1.05, 0.035), new T.MeshStandardMaterial({ color: 0xd9ccff, roughness: 0.3 }), 10), lamp = s.bunch(new T.OctahedronGeometry(0.05, 1), glow({ color: 0xffffff }), 5 * 5 * 2), dim = new T.Color(0x3a2470);
  const puff = s.bunch(new T.OctahedronGeometry(0.06), glow({ color: 0xffffff }), 120), bits = [];
  w.tick((dt) => { for (let i = bits.length - 1; i >= 0; i--) { const o = bits[i]; o.t += dt; if (o.t > 0.8) bits.splice(i, 1); else puff.put(o.x + o.vx * o.t, 0.62 + o.vy * o.t - 4 * o.t * o.t, 0.5, { c: o.c, s: 1.5 * (1 - o.t / 0.8), rz: o.t * 8 }); } });
  const pop = (x, c, n) => { for (let i = 0; i < n && bits.length < 115; i++) bits.push({ t: 0, x, vx: (Math.random() - 0.5) * 2.4, vy: 1.5 + Math.random() * 2, c }); };
  s.each((p, a, st, i, dt, t) => {
    const { x: at } = lane(ctx), k = 1.2, x = at(i), r = a.root; if (!st.col) { st.col = tint(p, 0.08); st.lit = tint(p, 0.5); st.x = x; }
    st.x += (x - st.x) * Math.min(1, dt * 8); r.position.x = st.x; r.position.z = 0; r.rotation.y = 0; r.scale.setScalar(1); st.flash *= Math.exp(-4 * dt);
    const to = -st.n * NOTCH; if (st.v || st.y > to + 0.002) { st.v -= 11 * dt; st.y += st.v * dt; if (st.y <= to) { st.y = to; st.v = st.v < -0.7 ? -st.v * 0.35 : 0; } } else st.y += (to - st.y) * Math.min(1, dt * 7);
    r.position.y = st.y; const top = qpoint(w, 960, 866, 0.4).y, hc = st.lock ? (Math.sin(t * 9 + i) > 0 ? gold : white) : st.flash > 0.2 ? hot : st.lit;
    wall.put(st.x, top - 0.36, 0.05, { c: st.col, sx: k, sz: k }); rim.put(st.x, top, 0.05, { c: st.col, rx: Math.PI / 2, s: k }); hoop.put(st.x, top + 0.045, 0.05, { c: hc, rx: Math.PI / 2, s: k });
    for (const q of [-1, 1]) { const rx = st.x + q * 0.52 * k; rail.put(rx, top + 0.5, -0.12); for (let j = 0; j < notches; j++) lamp.put(rx, top + 0.12 + j * 0.2, -0.08, { c: j < notches - st.n ? (st.lock ? gold : st.lit) : dim }); }
  });
  const act = (p, clip, mood) => { const a = w.actor(p); if (a) a.play(clip).face(mood || 'idle'); };
  return {
    act, reset() { w.shot('question'); for (const p of ctx.players) { const st = s.of(p); st.n = 0; st.lock = false; st.v = 0; act(p, 'idle'); } },
    lock(p) { const st = s.of(p); st.lock = true; st.flash = 0; pop(st.x || 0, gold, 8); act(p, 'think', 'smug'); },
    /** next clue: everybody still thinking drops a notch. Returns who dropped */
    drop() { const list = ctx.players.filter((p) => !s.of(p).lock); for (const p of list) { const st = s.of(p); st.n = Math.min(notches - 1, st.n + 1); st.flash = 1; const a = w.actor(p); if (a) a.face('shock').react('jump', { len: 0.45 }); } return list; },
    /** a rival leans over and gives them a push */
    shove(p, r) { const st = s.of(r); st.n = Math.min(notches - 1, st.n + 1); st.v = -3; st.flash = 1.6; pop(st.x || 0, hot, 14); w.bump(0.12); const a = w.actor(p), b = w.actor(r); if (a) { a.react('throw'); a.face('smug'); } if (b) b.face('shock').react('panic', { len: 1.1 }); },
    front() { w.shot('question'); }, /** out of the hole for a close-up */ close(p) { const st = s.of(p); st.n = 0; st.v = 2; },
    /** wrong: down the hole and out of sight, then a sorry face comes back up */
    crash(p) { const st = s.of(p); st.lock = false; st.n = 8; st.flash = 1; act(p, 'panic', 'shock'); ctx.wait(1300).then(() => { st.n = 3; act(p, 'sad', 'sad'); }).catch(() => {}); },
    win(p) { const st = s.of(p); st.n = 0; st.v = 2.6; pop(st.x || 0, gold, 14); act(p, 'cheer', 'happy'); },
  };
}
