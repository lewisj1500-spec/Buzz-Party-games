// All In: everyone's stake waits under a silver dome, then the domes fly off and the gold is there for all to see.
// Also home of `Stations`, the small helper that keeps one set of props beside each contestant for all five of these rounds.
import { T } from '../world.js';

const M4 = new T.Matrix4(), Q = new T.Quaternion(), E3 = new T.Euler(), V = new T.Vector3(), S = new T.Vector3();
/** Props that follow the contestants. each(fn(p, actor, state, i, dt, t)) runs every frame for whoever is still playing. Other ticks may put() too: whatever is there when this one ends gets drawn. */
export class Stations {
  constructor(ctx, init) { this.ctx = ctx; this.w = ctx.world; this.init = init; this.st = new Map(); this.bunches = []; this.root = new T.Group(); this.w.add(this.root); }
  /** state of one player, made on first use so late joiners just work */
  of(p) { let s = this.st.get(p); if (!s) this.st.set(p, (s = this.init(p))); return s; }
  each(fn) { this.w.tick((dt, t) => { this.ctx.players.forEach((p, i) => { const a = this.w.actor(p); if (a) fn(p, a, this.of(p), i, dt, t); }); for (const b of this.bunches) { b.done(); b.n = 0; } }); }
  /** many copies of one shape in a single draw call. put(x, y, z, o) adds a copy for this frame */
  bunch(geo, mat, max) {
    const m = new T.InstancedMesh(geo, mat, max); m.frustumCulled = false; m.castShadow = !mat.transparent; m.count = 0; this.root.add(m);
    const b = { m, n: 0, put(x, y, z, o = {}) { if (b.n >= max) return; M4.compose(V.set(x, y, z), Q.setFromEuler(E3.set(o.rx || 0, o.ry || 0, o.rz || 0)), S.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1)); m.setMatrixAt(b.n, M4); if (o.c) m.setColorAt(b.n, o.c); b.n++; },
      done() { m.count = b.n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
    this.bunches.push(b); return b;
  }
}
/** the question view, whatever its zoom: m = metres of floor per contestant, k = shrink factor for props in a full house, x(i) = where contestant i stands */
export function lane(ctx) { const w = ctx.world, n = ctx.players.length, a = w.point(960, 880, 0).x, x = (i) => w.point(w.slotX(i, n), 880, 0).x, m = n > 1 ? x(1) - x(0) : w.point(1210, 880, 0).x - a; return { m, k: Math.min(1, m / 1.05), x }; }
/** a player's colour, a little lifted so dark ones still glow */
export function tint(p, k = 0.15) { return new T.Color(p.color).lerp(new T.Color(0xffffff), k); }
export const bounce = (k) => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; };

/** chips for a stake: enough to see the difference from the sofa */
const COINS = { 100: 1, 250: 3, 500: 6, 1000: 12 }, TH = 0.088;
export function table(ctx) {
  const s = new Stations(ctx, () => ({ lid: 0, lidTo: 0, coins: 0, mode: 'none', t: 0 }));
  const gold = new T.MeshStandardMaterial({ color: 0xffc21f, emissive: 0x9a5a00, emissiveIntensity: 0.9, roughness: 0.28, metalness: 0.35 });
  const silver = new T.MeshStandardMaterial({ color: 0xe6edf7, emissive: 0x3a4660, emissiveIntensity: 0.5, roughness: 0.18, metalness: 0.45 });
  const pts = [[0.36, 0], [0.38, 0.02], [0.345, 0.05], [0.33, 0.16], [0.27, 0.28], [0.16, 0.36], [0.05, 0.39], [0.04, 0.42], [0.075, 0.45], [0.07, 0.5], [0, 0.52]].map(([x, y]) => new T.Vector2(x, y));
  const coin = s.bunch(new T.CylinderGeometry(0.2, 0.2, TH * 0.8, 20), gold, 12 * 24), lid = s.bunch(new T.LatheGeometry(pts, 24), silver, 12);
  s.each((p, a, st, i, dt) => {
    // everything stands on the top of the podium, right in front of its owner
    const { m, k } = lane(ctx), b = a.root.position, x = b.x * 0.945, z = 0.36 + 0.26 * k, y = 0.71 * Math.max(0.8, Math.min(1, m / 1.02));
    st.t += dt; st.lid += (st.lidTo - st.lid) * Math.min(1, dt * (st.lidTo === 1 ? 14 : 3));
    // lid: 0 waiting up in the lights, 1 on the podium, 2 flying off over their head
    if (st.lid > 0.02 && st.lid < 1.95) { const up = st.lidTo === 2 ? (st.lid - 1) * 4 : (1 - st.lid) * 1.6; lid.put(x + (st.lidTo === 2 ? up * 0.12 : 0), y + up, z - (st.lidTo === 2 ? up * 0.6 : 0), { rz: st.lidTo === 2 ? -up * 1.3 : 0, s: k * (st.lidTo === 2 ? Math.max(0.01, 1 - up * 0.2) : 1) }); }
    if (st.mode === 'none') return;
    const n = st.mode === 'win' ? st.coins * 2 : st.coins, cols = Math.ceil(n / 6);
    for (let j = 0; j < n; j++) {
      const old = j < st.coins, jx = x + (Math.floor(j / 6) - (cols - 1) / 2) * 0.31 * k + Math.sin(j * 5) * 0.012, jy = y + TH * k * (j % 6 + 0.5), jz = z + (Math.floor(j / 6) % 2) * 0.1 * k;
      if (st.mode === 'lose') { const e = Math.max(0, st.t - (n - j) * 0.05), h = e * e * 9; if (h < 5) coin.put(jx + Math.sin(e * 14 + j) * 0.3 * Math.min(1, e * 3), jy + h, jz, { rx: e * 9, rz: e * 7, s: k }); continue; }
      const e = (old && st.mode === 'win') ? 1 : Math.min(1, Math.max(0, st.t - (j - (st.mode === 'win' ? st.coins : 0)) * 0.05) / 0.45);
      if (e > 0) coin.put(jx, jy + (1 - bounce(e)) * 1.4, jz, { ry: j, s: k });
    }
  });
  return {
    clear() { for (const st of s.st.values()) { st.mode = 'none'; st.lidTo = st.lid = 0; } },
    cover(p) { const st = s.of(p); st.lid = 0; st.lidTo = 1; },
    show(p, stake) { const st = s.of(p); st.lid = Math.max(st.lid, 1); st.lidTo = 2; st.coins = COINS[stake]; st.mode = 'in'; st.t = 0; },
    settle(p, good) { const st = s.of(p); if (!st.coins) return; st.mode = good ? 'win' : 'lose'; st.t = 0; },
  };
}
