// Head Room: a row of greenhouses, one each, and everybody inside is standing on a big spring. Five steps of spring and you go through the glass.
// The picture is the one of the finale: the board with question and answers takes the left third (css/modes.css, mode 'lift'), the greenhouses everything to the right of it, whole people from the floor to above the roof.
// One draw call per piece. Metres; everything stands on the studio floor.
import { T, trail } from '../world.js';
import { Stations, tint, slabs } from './brass.js';
import { part, melt } from '../sets/studio-geo.js';

export const STEPS = 5;
const PI = Math.PI, B = 0.42, STEP = 0.23, EAVE = 3.5, RISE = 0.3, D = 0.6, GOLD = '#c8924a', SILL = 4.08, PX = 214, SEE = 1312, FOOT = -0.3; // B: feet height at the start; EAVE: where the glass begins; SILL: the chin of whoever is through it, above the ridge as the camera sees it: nobody's face is behind the gable; PX: pixels per metre in the race; SEE: the middle of the row on the screen, beside the board; FOOT: height at the lower edge of the picture
const mesh = (list) => { const g = melt(list); g.userData.shared = false; return g; }, box = (w, h, d) => new T.BoxGeometry(w, h, d);
class Coil extends T.Curve { getPoint(t, o = new T.Vector3()) { const a = t * PI * 2 * 5, r = 0.27 + 0.05 * Math.cos(t * PI * 2); return o.set(Math.cos(a) * r, t, Math.sin(a) * r); } }
/** gold bars of one roof, unit wide, eaves at 0 */
function bars() {
  const a = Math.atan2(RISE, 0.5), len = Math.hypot(0.5, RISE), L = []; for (const z of [-D, 0, D]) for (const q of [-1, 1]) L.push(part(box(len + 0.02, z ? 0.055 : 0.03, 0.055), GOLD, { p: [q * 0.25, RISE / 2, z], r: [0, 0, -q * a], em: 0.12 }));
  for (const [x, y] of [[-0.5, 0], [0.5, 0], [0, RISE]]) L.push(part(box(0.06, 0.06, D * 2 + 0.06), GOLD, { p: [x, y, 0], em: 0.12 })); L.push(part(new T.SphereGeometry(0.075, 10, 8), GOLD, { p: [0, RISE + 0.07, D], em: 0.2 })); return mesh(L);
}
/** glass of one roof: two slopes and the front gable */
function pane() { const g = new T.BufferGeometry(), h = RISE; g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, D, 0, h, D, 0, h, -D, -0.5, 0, D, 0, h, -D, -0.5, 0, -D, 0.5, 0, D, 0, h, -D, 0, h, D, 0.5, 0, D, 0.5, 0, -D, 0, h, -D, -0.5, 0, D, 0.5, 0, D, 0, h, D], 3)); g.computeVertexNormals(); return g; }
/** what is left in the frame afterwards */
function teeth() { const v = []; for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const at = (t) => [q * (0.5 - 0.5 * t), RISE * t], [x0, y0] = at(i / 5), [x1, y1] = at((i + 1) / 5), [mx, my] = at((i + 0.5) / 5), k = 0.09 + ((i * 7) % 3) * 0.04; v.push(x0, y0, D, x1, y1, D, mx - q * k * 0.8, my - k, D); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; }
/** the plate you stand on */
const plate = () => mesh([part(new T.CylinderGeometry(0.46, 0.4, 0.09, 26), '#ffffff', { p: [0, -0.05, 0], em: 0.1 }), part(new T.TorusGeometry(0.46, 0.035, 6, 28), GOLD, { p: [0, -0.02, 0], r: [PI / 2, 0, 0], em: 0.2 })]);
const pot = () => mesh([part(new T.CylinderGeometry(0.47, 0.4, 0.16, 26), '#ffffff', { p: [0, 0.08, 0], em: 0.1 }), part(new T.TorusGeometry(0.46, 0.035, 6, 28), GOLD, { p: [0, 0.16, 0], r: [PI / 2, 0, 0], em: 0.2 })]);

export function springs(ctx) {
  const w = ctx.world, set = w.set || {}, low = w.low, home = set.root; w.busyLine = true; if (set.seat) set.seat([]);
  const s = new Stations(ctx, () => ({ n: 0, y: B, v: 0, plat: B, pv: 0, out: false, hit: 0, hot: 0, hang: 0, x: 0, sq: 1, sv: 0 })), white = new T.Color(0xffffff), gold = new T.Color(0xffd23a), red = new T.Color(0xff2448), dim = new T.Color(0x4a2f86), ice = new T.Color(0xaef0ff), c = new T.Color(), AT = new T.Vector3();
  const gloss = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.08 }), gilt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.6 }), neon = (o) => new T.MeshBasicMaterial({ toneMapped: false, ...o });
  const coil = s.bunch(new T.TubeGeometry(new Coil(), low ? 60 : 110, 0.05, low ? 5 : 8), new T.MeshStandardMaterial({ roughness: 0.2, metalness: 0.25 }), 5), plates = s.bunch(plate(), gloss(), 5), pots = s.bunch(pot(), gloss(), 5), roof = s.bunch(bars(), gilt, 5), post = s.bunch(box(0.055, 1, 0.055), new T.MeshStandardMaterial({ color: 0xffb524, roughness: 0.24, metalness: 0.6 }), 14);
  const glass = s.bunch(pane(), neon({ transparent: true, opacity: 0.42, side: 2, depthWrite: false }), 5), jag = s.bunch(teeth(), neon({ transparent: true, opacity: 0.75, side: 2 }), 5), lamp = s.bunch(new T.SphereGeometry(0.055, 8, 6), neon({}), 25), shard = s.bunch(new T.ConeGeometry(0.11, 0.2, 3, 1), neon({ transparent: true, opacity: 0.8 }), 130);
  for (const b of [glass, jag, lamp, shard]) { b.m.castShadow = false; b.m.receiveShadow = false; }
  const names = slabs(ctx), bits = [], stand = new T.Group(), staff = [set.host, set.bongo].filter(Boolean); w.add(stand); for (const a of staff) stand.add(a.root); ctx.signal.addEventListener('abort', () => { if (home) for (const a of staff) home.add(a.root); }, { once: true });

  // ---- layout and camera ----
  let mode = 'race', who = [], snap = true, over = false; const wide = { x: -(SEE - 960) / PX, y: FOOT + 540 / PX, px: PX }, cam = { ...wide }, going = { x: 0, y: 0, px: 0 };
  const U = () => [0, 1.7, 1.6, 1.42, 1.2, 0.99][Math.min(5, ctx.players.length)], X = (i) => (i - (ctx.players.length - 1) / 2) * U();
  const aim = () => { const live = mode === 'race' ? [] : who.filter((p) => ctx.players.includes(p)); if (!live.length) return wide; const xs = live.map((p) => s.of(p).x), a = Math.min(...xs), b = Math.max(...xs), px = Math.min(345, 1160 / (b - a + 1.15)), y = live.reduce((q, p) => q + s.of(p).y, 0) / live.length; return { x: (a + b) / 2 - (SEE - 960) / px, y: Math.max(y + (live.some((p) => s.of(p).out) ? 1.12 : 0.98), FOOT + 540 / px), px }; };
  const bdX = (x) => 960 + (x - cam.x) * cam.px, bdY = (y) => 540 - (y - cam.y) * cam.px;
  w.tick((dt, t) => {
    const to = aim(), n = ctx.players.length, u = U(); if (snap) { Object.assign(cam, to); going.x = going.y = going.px = 0; } else trail(cam, going, to, dt); snap = false;
    const d = 11 * Math.pow(215 / cam.px, 0.6); w.pan = null; const cy = cam.y - (w._fr ? w._fr[1] : 0) / cam.px; w.cam.pos.set(cam.x, cy, d); w.cam.look.set(cam.x, cy, 0); w.cam.fov = 2 * Math.atan(540 / (cam.px * d)) * 180 / PI;
    if (set.host) { const r = set.host.root.position; stand.scale.setScalar(0.95); stand.position.set(cam.x + (376 - 960) / cam.px - r.x * 0.95, FOOT + 0.06 - r.y * 0.95, 0.3 - r.z * 0.95); } stand.visible = over; /* while they play he is only heard: his place in the picture belongs to the answers */
    for (let i = 0; i <= n; i++) { const x = X(0) + (i - 0.5) * u; post.put(x, EAVE / 2, -D, { sy: EAVE }); if (!i || i === n) post.put(x, EAVE / 2, D, { sy: EAVE }); }
    names.tidy(); for (const p of ctx.players) { const x = bdX(s.of(p).x); names.place(p, mode === 'focus' && x < 700 ? -999 : x, Math.min(1014, bdY(-0.12))); } /* close to one of them, the corner under the board belongs to what the host says */
    for (let i = bits.length - 1; i >= 0; i--) { const o = bits[i]; o.t += dt; if (o.t > o.len) { bits.splice(i, 1); continue; } shard.put(o.x + o.vx * o.t, Math.max(0.05, o.y + o.vy * o.t - 4.6 * o.t * o.t), o.z + o.vz * o.t, { s: o.s * Math.min(1, (o.len - o.t) * 3), rx: o.t * o.r, ry: o.r, rz: o.t * o.r * 0.7, c: o.c }); }
  });
  const burst = (x, y, col, n, big, z = 0.3) => { for (let i = 0; i < n && bits.length < 125; i++) bits.push({ t: 0, len: 0.9 + Math.random() * 0.7, x: x + (Math.random() - 0.5) * 0.7, y: y + Math.random() * 0.25, z: z + Math.random() * 0.4, vx: (Math.random() - 0.5) * 3.4, vy: 0.6 + Math.random() * 3.2, vz: z < 0 ? 0 : Math.random() * 1.6, r: 4 + Math.random() * 9, s: big * (0.6 + Math.random() * 0.8), c: i % 3 ? col : white }); };
  s.each((p, a, st, i, dt, t) => {
    if (!st.col) { st.col = tint(p, 0.02); st.lit = tint(p, 0.12); } const x = X(i), u = U(), low1 = !st.out && st.n >= STEPS - 1; st.x = x;
    // the spring: overshoots, wobbles, settles. Two short steps keep it steady on a slow TV
    if (st.out && !st.hang) { a.root.updateWorldMatrix(true, true); const j = a.body.joints && a.body.joints.head; st.hang = SILL - (j ? Math.max(1.05, Math.min(1.6, (j.getWorldPosition(AT).y - a.root.position.y) / a.root.scale.y)) : 1.42); }
    const goal = st.out ? st.hang + Math.sin(t * 3 + i) * 0.03 : B + st.n * STEP, floor = st.out ? B : goal; for (let q = 0, h = Math.min(0.05, dt) / 2; q < 2; q++) { st.v += ((goal - st.y) * 120 - st.v * (st.out ? 7 : 8)) * h; st.y += st.v * h; st.pv += ((floor - st.plat) * 120 - st.pv * 6) * h; st.plat += st.pv * h; } if (!st.out) { st.plat = st.y; st.pv = st.v; } st.plat = Math.max(0.24, st.plat);
    st.hot *= Math.exp(-3 * dt); const stretch = 1 + Math.max(-0.16, Math.min(0.14, st.v * 0.045)), shake = low1 ? Math.sin(t * 38) * 0.012 : 0; a.root.position.set(x + shake, st.y, 0); a.root.rotation.y = 0; a.root.scale.set(2 - stretch, stretch, 2 - stretch);
    pots.put(x, 0, 0, { c: st.col }); coil.put(x, 0.12, 0, { sy: Math.max(0.06, st.plat - 0.2), ry: i, c: st.hot > 0.3 ? white : st.lit }); plates.put(x, st.plat, 0, { c: st.col });
    const blink = low1 && Math.sin(t * 11) > -0.2; roof.put(x, EAVE, 0, { sx: u }); if (st.out) jag.put(x, EAVE, 0.01, { sx: u, c: ice }); else glass.put(x, EAVE, 0, { sx: u, c: blink ? red : low1 ? white : c.copy(ice).lerp(st.col, 0.35) });
    for (let k = 0; k < STEPS; k++) lamp.put(x + u / 2, 1.35 + k * 0.36, -D + 0.05, { s: k < st.n ? 1.25 : 0.9, c: k < st.n ? (st.n > 3 ? red : gold) : dim });
  });
  return {
    dom: names.dom, /** it is decided: the host comes to the foot of the stage */ end() { over = true; }, race() { mode = 'race'; snap = true; }, /** one or a few people large */ focus(ps, cut) { mode = 'focus'; who = ps; snap = !!cut; }, steps: (p) => s.of(p).n, out: (p) => s.of(p).out,
    press(p) { const st = s.of(p); if (!st.out) st.v -= 1.3; st.hot = 1; },
    /** someone who sits down late starts where the others are */ seat(p, n) { s.of(p).n = Math.min(STEPS - 1, n); },
    /** one step up. True if that was the roof */
    lift(p) { const st = s.of(p); if (st.out) return false; st.n++; st.hot = 1; st.v += 2.2; st.x = X(ctx.players.indexOf(p)); if (st.n < STEPS) { burst(st.x, st.plat, st.lit || white, 5, 0.5); return false; } st.out = true; st.v = 9; st.pv = 3; burst(st.x, EAVE, ice, 34, 1.2); w.bump(0.3); return true; },
    /** somebody up on the roof kicks and drops bits of glass */ heckle(p) { const st = s.of(p); if (!st.out) return; st.v += 2.4; burst(st.x, EAVE - 0.1, ice, 4, 0.6); },
    cheer(p) { const st = s.of(p); burst(st.x, st.y + 1.2, gold, 18, 0.7, -0.7); },
  };
}
