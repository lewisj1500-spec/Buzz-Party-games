// Slow Reveal: everybody stands on five glowing blocks. Each new clue knocks one out from under whoever hasn't answered.
import { T } from '../world.js';
import { Stations, tint } from './brass.js';

export const BLOCK = 0.13;
export function towers(ctx, floor = 5) {
  const s = new Stations(ctx, () => ({ n: floor, y: floor * BLOCK, v: 0, lock: false, out: [], last: null, base: 0, gone: false }));
  const block = s.bunch(new T.CylinderGeometry(0.42, 0.42, BLOCK * 0.88, 28), new T.MeshStandardMaterial({ roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.12 }), 12 * 10), gold = new T.Color(0xffd23a), white = new T.Color(0xffffff);
  s.each((p, a, st, i, dt, t) => {
    const r = a.root.position; if (st.last === null || Math.abs(r.y - st.last) > 1e-4) st.base = r.y - (st.last === null ? 0 : 0); // the set moved them: take the new floor
    if (!st.col) st.col = tint(p, 0.1);
    const to = st.n * BLOCK; if (st.y > to) { st.v -= 12 * dt; st.y += st.v * dt; if (st.y <= to) { st.y = to; st.v = st.v < -0.6 ? -st.v * 0.3 : 0; } } else if (st.v > 0) { st.v -= 12 * dt; st.y += st.v * dt; if (st.y < to) st.y = to; } else st.y += (to - st.y) * Math.min(1, dt * 9);
    r.y = st.last = st.base + st.y;
    for (let j = 0; j < st.n; j++) { const c = st.lock ? (Math.floor(t * 6) % 6 === j ? white : gold) : j % 2 ? st.col : st.col2 || (st.col2 = tint(p, 0.55)); block.put(r.x, st.base + (j + 0.5) * BLOCK, r.z, { c }); }
    st.out = st.out.filter((o) => (o.t += dt) < 0.9); for (const o of st.out) block.put(r.x + o.dir * o.t * 3.2, st.base + BLOCK * (0.5 + o.j) + o.t * 1.1 - o.t * o.t * 4, r.z + 0.3 + o.t * 1.5, { c: st.col, rz: -o.dir * o.t * 7, s: 1 - o.t * 0.5 });
  });
  const knock = (st, all) => { const n = all ? st.n : Math.min(1, st.n); for (let j = 0; j < n; j++) st.out.push({ t: 0, j, dir: (j + (all ? 0 : st.n)) % 2 ? 1 : -1 }); st.n -= n; };
  return {
    reset() { for (const p of ctx.players) { const st = s.of(p); st.n = floor; st.lock = false; st.v = 0; } },
    lock(p) { s.of(p).lock = true; },
    /** next clue: one block goes. Returns who dropped */
    drop() { const list = ctx.players.filter((p) => !s.of(p).lock && s.of(p).n > 1); for (const p of list) { knock(s.of(p)); const a = ctx.world.actor(p); if (a) a.react('jump', { len: 0.4 }); } return list; },
    crash(p) { const st = s.of(p); st.lock = false; knock(st, true); }, win(p) { const st = s.of(p); st.v = 2.2; },
  };
}
