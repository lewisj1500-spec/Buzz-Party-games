// All In: everyone's stake waits under a silver dome, then the domes fly off and the gold is there for all to see.
// Also home of `Stations`, the small helper that keeps one set of props beside each contestant for all five of these rounds.
import { T } from '../world.js';
import { STEP } from '../sets/studio-podium.js';
import { squeeze } from '../../tv/kit.js';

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
/** a world point under board pixel (x, y) of the question view, whatever the camera is doing now */
export function qpoint(w, x, y, z = 0) { const d = (w.set && w.set.shots && w.set.shots.question) || { pos: [0, 1.9, 13], look: [0, 1.7, 0], fov: 28 }, c = new T.PerspectiveCamera(d.fov, 1920 / 1080, 0.1, 200), o = new T.Vector3(...d.pos); c.position.copy(o); c.lookAt(...d.look); c.updateMatrixWorld(); const v = new T.Vector3(x / 960 - 1, 1 - y / 540, 0.5).unproject(c).sub(o); return o.addScaledVector(v, (z - o.z) / v.z); }
/** places in the question view: m = metres per contestant, x(i) = where contestant i stands, right above their plate */
export function lane(ctx) { const w = ctx.world, n = ctx.players.length, a = qpoint(w, 960, 880).x, u = qpoint(w, 1310, 880).x - a, x = (i) => a + (w.slotX(i, n) - 960) / 350 * u; return { m: n > 1 ? x(1) - x(0) : u, x }; }
/** metres between contestants as they stand right now (the studio moves them apart for the question view) */
export function gap(ctx) { const p = ctx.players, a = p[0] && ctx.world.actor(p[0]), b = p[1] && ctx.world.actor(p[1]); return a && b ? Math.max(0.8, Math.abs(b.root.position.x - a.root.position.x)) : 1.3; }
/** a name slab per player at any screen point, in place of the plates (which come back at the end of the round). place(p, x, y, text) every frame; show(false) brings the plates back early */
export function slabs(ctx) {
  const dom = document.createElement('div'), tags = new Map(), plates = ctx.tv.pods, div = (css, ...kids) => { const d = document.createElement('div'); d.style.cssText = css; d.append(...kids); return d; }; dom.style.cssText = 'position:absolute;left:0;top:0'; plates.style.visibility = 'hidden'; ctx.signal.addEventListener('abort', () => { plates.style.visibility = ''; }, { once: true });
  const make = (p) => { const text = div('', p.name), size = Math.floor(34 * squeeze(p.name, 134, 34)), root = div('position:absolute;left:-200px;top:0;width:400px;text-align:center;white-space:nowrap', div(`display:inline-block;height:56px;line-height:53px;padding:0 17px;font-weight:800;font-size:${size}px;color:${p.ink};background:${p.color};border:1px solid transparent;border-radius:15px;border-image:url(assets/tv/rim.webp) 45/20px stretch;filter:drop-shadow(0 6px 8px rgba(1,5,14,.5))`, text)); dom.append(root); const o = { root, text }; tags.set(p, o); return o; };
  return { dom, place(p, x, y, t) { const o = tags.get(p) || make(p); o.root.style.visibility = x > 30 && x < 1890 && y < 1070 ? '' : 'hidden'; o.root.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; if (t && o.text.textContent !== t) o.text.textContent = t; }, tidy() { for (const [p, o] of tags) if (!ctx.players.includes(p)) { o.root.remove(); tags.delete(p); } }, show(on) { dom.style.visibility = on ? '' : 'hidden'; plates.style.visibility = on ? 'hidden' : ''; for (const o of tags.values()) if (!on) o.root.style.visibility = 'hidden'; } };
}
/** a player's colour, a little lifted so dark ones still glow */
export function tint(p, k = 0.15) { return new T.Color(p.color).lerp(new T.Color(0xffffff), k); }
export const bounce = (k) => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; };

const TH = 0.088;
export function table(ctx) {
  const s = new Stations(ctx, () => ({ lid: 0, lidTo: 0, coins: 0, mode: 'none', t: 0 }));
  const gold = new T.MeshStandardMaterial({ color: 0xe0a83e, emissive: 0x6b3f08, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.7 });
  const silver = new T.MeshStandardMaterial({ color: 0xaeb8c8, emissive: 0x151b2c, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.88 });
  const pts = [[0.36, 0], [0.38, 0.02], [0.345, 0.05], [0.33, 0.16], [0.27, 0.28], [0.16, 0.36], [0.05, 0.39], [0.04, 0.42], [0.075, 0.45], [0.07, 0.5], [0, 0.52]].map(([x, y]) => new T.Vector2(x, y));
  const coin = s.bunch(new T.CylinderGeometry(0.2, 0.2, TH * 0.8, 16), gold, 5 * 24), lid = s.bunch(new T.LatheGeometry(pts, 24), silver, 5), tray = s.bunch(new T.CylinderGeometry(0.34, 0.3, 0.025, 40), silver, 5); // a waiter's tray on each slim podium
  coin.m.castShadow = false;
  s.each((p, a, st, i, dt) => {
    // everything stands on the top of the podium: the coins in little piles round the front of the buzzer, well under the owner's face
    const b = a.root.position, k = 0.44, x = b.x * 0.948, z = b.z + 0.5, y = 0.945 + STEP; // some contestants stand on a box, their podium doesn't
    st.t += dt; st.lid += (st.lidTo - st.lid) * Math.min(1, dt * (st.lidTo === 1 ? 14 : 3));
    // lid: 0 waiting up in the lights, 1 on the podium, 2 flying off over their head
    if (st.lid > 0.02 && st.lid < 1.95) { const up = st.lidTo === 2 ? (st.lid - 1) * 4 : (1 - st.lid) * 1.6; lid.put(x + (st.lidTo === 2 ? up * 0.12 : 0), y + up, z - (st.lidTo === 2 ? up * 0.6 : 0), { rz: st.lidTo === 2 ? -up * 1.3 : 0, s: 0.86 * (st.lidTo === 2 ? Math.max(0.01, 1 - up * 0.2) : 1) }); }
    if (st.mode !== 'none' || (st.lid > 0.6 && st.lid < 1.95)) tray.put(x, y - 0.014, z, {});
    if (st.mode === 'none') return;
    const n = st.mode === 'win' ? Math.min(16, st.coins * 2) : st.coins, cols = Math.ceil(n / 4);
    for (let j = 0; j < n; j++) {
      const old = j < st.coins, c = Math.floor(j / 4), an = (c - (cols - 1) / 2) * 0.62, jx = x + Math.sin(an) * 0.25, jy = y + TH * k * (j % 4 + 0.5), jz = z + Math.cos(an) * 0.22;
      if (st.mode === 'lose') { const e = Math.max(0, st.t - (n - j) * 0.05), h = e * e * 9; if (h < 5) coin.put(jx + Math.sin(e * 14 + j) * 0.3 * Math.min(1, e * 3), jy + h, jz, { rx: e * 9, rz: e * 7, s: k }); continue; }
      const e = (old && st.mode === 'win') ? 1 : Math.min(1, Math.max(0, st.t - (j - (st.mode === 'win' ? st.coins : 0)) * 0.05) / 0.45);
      if (e > 0) coin.put(jx, jy + (1 - bounce(e)) * 1.4, jz, { ry: j, s: k });
    }
  });
  return {
    clear() { for (const st of s.st.values()) { st.mode = 'none'; st.lidTo = st.lid = 0; } },
    cover(p) { const st = s.of(p); st.lid = 0; st.lidTo = 1; },
    /** n coins, 1-12: enough to see the difference from the sofa */
    show(p, n) { const st = s.of(p); st.lid = Math.max(st.lid, 1); st.lidTo = 2; st.coins = n; st.mode = 'in'; st.t = 0; },
    settle(p, good) { const st = s.of(p); if (!st.coins) return; st.mode = good ? 'win' : 'lose'; st.t = 0; },
  };
}
