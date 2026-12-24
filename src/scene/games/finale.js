// The Last Lift, in our own studio: brass and glass tubes grow out of the stage beside the big screen, one for each contestant, and the house lights go down until only they are lit.
// The picture: the board with question and answers takes the left third (x 56-696, css/modes.css), the tubes everything to the right of it, whole people from the cream to the lid.
// 'open' the tubes grow and the camera rises with them into that picture · 'race' everybody at their real height · 'focus' whoever is out, or the last one up, large and alone in the light: the neighbours would only be bodies without heads. Two who do not stand side by side: everybody, as in the race · the win: the winner's glass sinks away. The crown and the paper wait for the end of the show (glory.js).
// Everything is built from a few repeated pieces, one draw call each. Metres.
import { T, trail } from '../world.js';
import { Stations, tint, slabs } from './brass.js';
import { part, melt, dice } from '../sets/studio-geo.js';
import { bulbs } from '../sets/studio-wall.js';
import { bigScreen } from '../bigscreen.js';

const BASE = 0.44, DIP = 0.5, TOP = 4.66, HEAD = 2.02, RAD = 0.47, TUB = 0.76, FAR = 12, PX = 229, MID = 0, SEE = 1312; // BASE: top of the plinth; DIP: feet above it when the lift touches the cream; TOP: end of the glass; TUB: the basins beside one another; FAR: camera distance; PX: pixels per metre in the race; MID: middle of the row; SEE: where that is on the screen, beside the board
const BRASS = '#c8924a', PALE = '#f0c67c', WOOD = '#4a2c18', NAVY = '#14264a', V2 = (a) => a.map(([x, y]) => new T.Vector2(x, y)), PI = Math.PI;
const mesh = (list) => { const g = melt(list); g.userData.shared = false; return g; }, box = (w, h, d) => new T.BoxGeometry(w, h, d);
/** glossy painted surface; the aEm attribute lets parts glow a little by themselves */
function paint(o) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEm; varying float vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aEm;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vG;'); };
  return m;
}
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
/** how high above the head joint the hair of a ends, right now. skip: something being worn that doesn't count */
export function topOf(a, skip) {
  const head = a.body.joints.head; try { a.root.updateMatrixWorld(true); const o = head.getWorldPosition(new T.Vector3()), k = head.getWorldScale(new T.Vector3()).y || 1, l = [0, 0.09, -0.09].map((x) => new T.Raycaster(new T.Vector3(o.x + x, o.y + 1.2, o.z), new T.Vector3(0, -1, 0), 0, 1.2).intersectObject(a.root, true).filter((h) => h.object.visible && !(skip && skip.getObjectById(h.object.id)))[0]).filter(Boolean); if (l.length) return Math.max(0.2, Math.min(0.62, (Math.max(...l.map((h) => h.point.y)) - o.y) / k + 0.015)); } catch (e) { /* most heads end here */ } return 0.5;
}
/** the crown comes down on somebody's hair, however high that is. wait: seconds before it shows */
export function crownOn(w, a, wait = 0) {
  const c = crownMesh(); let q = -wait * 1.1, sit = 9, next = 0; a.hold(c, 'head'); c.visible = false;
  w.tick((dt) => { q = Math.min(1, q + dt * 1.1); const k = Math.max(0, q); if (q > next && next < 1) { next += 0.3; sit = Math.min(sit, topOf(a, c) - 0.04); /* felt for more than once: a hand may be in the way */ } c.visible = q > 0; c.position.y = sit + (1 - k) * (1 - k) * 2.6; c.rotation.y = (1 - k) * 9; }); return c;
}
/** a real one: a band with a rope of beads, five points that swing up out of it, a ball on each, red velvet inside */
export function crownMesh() {
  const GOLD = '#e3a93a', N = 5, g = new T.CylinderGeometry(1, 1, 1, 100, 6, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), t = Math.pow(0.5 + 0.5 * Math.cos(a * N), 1.7), r = 0.232 + 0.034 * v * v + 0.016 * v * t; p.setXYZ(i, Math.cos(a) * r, v * (0.1 + 0.16 * t), Math.sin(a) * r); } g.computeVertexNormals();
  const L = [part(g, GOLD), part(new T.TorusGeometry(0.236, 0.017, 10, 64), GOLD, { r: [Math.PI / 2, 0, 0], p: [0, 0.004, 0] }), part(new T.TorusGeometry(0.241, 0.009, 8, 64), GOLD, { r: [Math.PI / 2, 0, 0], p: [0, 0.074, 0] }), part(new T.SphereGeometry(0.222, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#8e1620', { s: [1, 0.72, 1], p: [0, 0.01, 0] })];
  for (let i = 0; i < N * 2; i++) { const a = i / N * Math.PI, tip = i % 2 === 0; if (tip) L.push(part(new T.SphereGeometry(0.031, 16, 12), GOLD, { p: [Math.cos(a) * 0.284, 0.285, Math.sin(a) * 0.284] })); L.push(part(new T.SphereGeometry(0.021, 14, 10), tip ? '#d3202c' : '#2f62c9', { p: [Math.cos(a) * 0.24, 0.04, Math.sin(a) * 0.24], s: [1, 1.15, 1] })); }
  const all = mesh(L); all.scale(0.82, 0.82, 0.82); return new T.Mesh(all, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.78, emissive: 0x6a4210, emissiveIntensity: 0.3, envMapIntensity: 1.4, side: T.DoubleSide }));
}

function cream() { const L = [], R = dice(3); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = i < 6 ? 0.4 : 0.18; L.push(part(new T.SphereGeometry(0.2 + R() * 0.06, 18, 12), '#fbf7f0', { p: [Math.sin(a) * r, 0.4 + (i < 6 ? 0 : 0.07), Math.cos(a) * r], s: [1.15, 0.72, 1.15], em: 0.12 })); } return mesh(L); }
/** what you wear after a dip: a swirl of cream with a cherry */
function meringue() { const L = []; for (let i = 0; i < 4; i++) L.push(part(new T.TorusGeometry(0.25 - i * 0.06, 0.09 - i * 0.012, 12, 28), '#fbf7f0', { p: [0, i * 0.11, 0], r: [PI / 2, 0, 0], em: 0.12 })); L.push(part(new T.SphereGeometry(0.08, 16, 12), '#de375a', { p: [0, 0.47, 0], em: 0.2 })); return new T.Mesh(mesh(L), paint({ roughness: 0.5 })); }

// ---- pieces ----
const ring = (r, y, h, q = 0.03) => part(new T.LatheGeometry(V2([[r, y - h], [r + q, y - h * 0.6], [r + q, y + h * 0.6], [r, y + h]]), 40), BRASS, { em: 0.05 });
/** the basin a tube stands in: walnut staves between brass hoops. The enamel band in the player's colour is a piece of its own */
function basin() {
  const L = [part(new T.CylinderGeometry(0.66, 0.6, 0.4, 40, 1, true), WOOD, { p: [0, 0.2, 0], em: 0.05 })]; for (let i = 0; i < 20; i++) { const a = i * PI / 10; L.push(part(box(0.012, 0.38, 0.012), '#241309', { p: [Math.sin(a) * 0.632, 0.2, Math.cos(a) * 0.632], r: [0, a, 0] })); }
  L.push(ring(0.6, 0.03, 0.03), ring(0.655, 0.4, 0.035, 0.035)); return mesh(L);
}
const band = () => mesh([part(new T.CylinderGeometry(0.652, 0.64, 0.13, 40, 1, true), '#ffffff', { p: [0, 0.24, 0], em: 0.35 })]);
/** what holds the glass: two rails and a half hoop every 0.6 m, all at the back: nothing runs across a face */
const rails = () => mesh([-0.75, 0.75].map((a) => part(new T.CylinderGeometry(0.022, 0.022, 1, 10, 1, true), BRASS, { p: [Math.sin(a + PI) * RAD, 0.5, Math.cos(a + PI) * RAD], em: 0.05 })));
const hoop = () => mesh([part(new T.LatheGeometry(V2([[RAD, -0.022], [RAD + 0.022, -0.013], [RAD + 0.022, 0.013], [RAD, 0.022]]), 28, PI / 2, PI), BRASS, { em: 0.05 })]);
/** the lid: a brass dome with a glass lantern on it */
const lid = () => mesh([ring(RAD, 0.02, 0.05, 0.05), part(new T.LatheGeometry(V2([[RAD + 0.03, 0.06], [RAD - 0.02, 0.15], [0.34, 0.24], [0.16, 0.29], [0.1, 0.33], [0.1, 0.36], [0.001, 0.36]]), 40), BRASS, { em: 0.06 })]);
/** what you stand on: a thick brass plate with a lit edge, on a piston */
const plate = () => mesh([part(new T.LatheGeometry(V2([[0.001, 0], [0.41, 0], [0.44, -0.02], [0.44, -0.07], [0.4, -0.1], [0.2, -0.15], [0.12, -0.24], [0.001, -0.24]]), 40), BRASS, { em: 0.06 }), part(new T.CircleGeometry(0.37, 40), NAVY, { p: [0, 0.004, 0], r: [-PI / 2, 0, 0], em: 0.3 })]);
/** what falls on you for a wrong answer: a one-ton weight in dark iron */
const weight = () => mesh([part(new T.LatheGeometry(V2([[0.001, 0], [0.36, 0], [0.4, 0.05], [0.3, 0.5], [0.24, 0.56], [0.001, 0.56]]), 28), '#2a303c', { em: 0.12 }), part(new T.TorusGeometry(0.13, 0.04, 8, 20), BRASS, { p: [0, 0.66, 0], em: 0.12 }), part(new T.TorusGeometry(0.385, 0.025, 6, 32), BRASS, { p: [0, 0.08, 0], r: [PI / 2, 0, 0], em: 0.12 }), part(new T.CircleGeometry(0.11, 24), PALE, { p: [0, 0.29, 0.352], r: [-0.21, 0, 0], em: 0.3 })]);
/** light standing in the tube behind its passenger, so that faces and shoulders read when the hall is dark */
function shaft() { const t = canvas(64, 256, (g) => { const v = g.createLinearGradient(0, 256, 0, 0); v.addColorStop(0, 'rgba(255,255,255,.95)'); v.addColorStop(0.35, 'rgba(255,255,255,.42)'); v.addColorStop(1, 'rgba(255,255,255,.12)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256); g.globalCompositeOperation = 'destination-in'; const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,.25)'); h.addColorStop(0.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = h; g.fillRect(0, 0, 64, 256); }); return new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.34, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }); }
/** the shine on the glass: two soft vertical streaks */
function shine() { const t = canvas(128, 8, (g) => { for (const [x, w, a] of [[14, 9, 0.9], [27, 3, 0.4], [110, 12, 0.55], [122, 4, 0.9], [4, 4, 0.8]]) { const v = g.createLinearGradient(x - w, 0, x + w, 0); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(0.5, `rgba(255,255,255,${a})`); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(x - w, 0, w * 2, 8); } }); return new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }); }

export function lifts(ctx) {
  const w = ctx.world, set = w.set || {}, home = set.root, low = w.low, MAX = 5; w.busyLine = true; if (set.seat) set.seat([]);
  const s = new Stations(ctx, () => ({ goal: 0.5, y: 0.5, glow: 0, shake: 0, sq: 1, sv: 0, out: false, low: false, wt: -1, x: 0, at: 0, open: 0 })), hall = new T.Group(); w.add(hall);
  const brass = paint({ roughness: 0.24, metalness: 0.85, envMapIntensity: 1.3 }), wood = paint({ roughness: 0.42, metalness: 0.35 }), neon = (o) => new T.MeshBasicMaterial({ toneMapped: false, ...o }), soft = (b) => { b.m.castShadow = b.m.receiveShadow = false; return b; };
  const tubs = s.bunch(basin(), wood, MAX), bands = s.bunch(band(), paint({ roughness: 0.2, metalness: 0.1 }), MAX), swirl = s.bunch(cream(), paint({ roughness: 0.5 }), MAX), bars = soft(s.bunch(rails(), brass, MAX)), hoops = soft(s.bunch(hoop(), brass, MAX * 9)), lids = s.bunch(lid(), brass, MAX), plates = s.bunch(plate(), brass, MAX), ton = s.bunch(weight(), wood, MAX);
  const lamp = soft(s.bunch(new T.SphereGeometry(0.1, 16, 12), neon({}), MAX)), edge = soft(s.bunch(new T.TorusGeometry(0.442, 0.018, 6, 40), neon({}), MAX * 2)), piston = soft(s.bunch(new T.CylinderGeometry(0.07, 0.07, 1, 16, 1, true), neon({}), MAX)), light = soft(s.bunch(new T.PlaneGeometry(1, 1), shaft(), MAX));
  const glass = soft(s.bunch(new T.CylinderGeometry(RAD, RAD, 1, 40, 1, true), new T.MeshStandardMaterial({ color: '#a9c8f0', transparent: true, opacity: 0.1, roughness: 0.03, metalness: 0.2, envMapIntensity: 1.6, depthWrite: false }), MAX)), gleam = soft(s.bunch(new T.PlaneGeometry(RAD * 2, 1), shine(), MAX)); glass.m.renderOrder = 3; gleam.m.renderOrder = 4; light.m.renderOrder = 1;
  const spark = soft(s.bunch(new T.SphereGeometry(0.04, 12, 8), neon({}), 300)), bits = [], C = (h) => new T.Color(h), gold = C('#ffd790'), hot = C('#ff5a3c'), white = C('#fff4dc'), dark = C('#3a2c1c'), col = new T.Color();
  const names = slabs(ctx), stand = new T.Group(); hall.add(stand);
  const UN = {}; for (const k of ['uT', 'uUp', 'uCalm']) UN[k] = { value: 0 }; UN.uDim = { value: 1 }; UN.uPx = { value: 540 };

  // ---- layout, redone when somebody leaves ----
  let plan = 0, dressed = null, U = 1.02; const X = (i) => MID + (i - (ctx.players.length - 1) / 2) * U;
  const draw = (n) => { // the plinth under them: navy lacquer, brass lip, a row of bulbs
    plan = n; U = n > 4 ? 1.02 : n > 3 ? 1.3 : 1.6; if (dressed) { hall.remove(dressed); dressed.traverse((o) => o.geometry && o.geometry.dispose()); } dressed = new T.Group(); hall.add(dressed); const W = Math.max(2.6, (n - 1) * U + 1.7), slab = (x, h, y, d, c, e) => part(box(x, h, d), c, { p: [MID, y, 0], em: e });
    const m = new T.Mesh(mesh([slab(W, 0.36, 0.2, 1.7, NAVY, 0.18), slab(W + 0.1, 0.05, 0.41, 1.8, BRASS, 0.05), slab(W, 0.04, 0.425, 1.7, NAVY, 0.1), slab(W + 0.1, 0.05, 0.03, 1.8, BRASS, 0.05)]), wood); m.receiveShadow = true; dressed.add(m);
    const B = [], k = Math.round(W / 0.24); for (let i = 0; i <= k; i++) B.push([MID - W / 2 + 0.08 + (W - 0.16) * i / k, 0.22, 0.88, 0.32, '#ffd9a0', i * 0.7, 4]); dressed.add(bulbs(B, UN));
    const H = []; for (let i = 0; i < n; i++) for (let j = 0; j < 9; j++) { const a = (j / 8 - 0.5) * PI; H.push([X(i) + Math.sin(a) * (RAD + 0.05), 0.04, Math.cos(a) * (RAD + 0.05), 0.22, '#ffd9a0', i * 1.3 + j * 0.7, 5]); } const top = bulbs(H, UN); dressed.add(top); dressed.userData.top = top;
  };
  const host = set.host; if (host) stand.add(host.root); ctx.signal.addEventListener('abort', () => { if (host && home) home.add(host.root); const b = bigScreen(w); if (b) b.off(); }, { once: true });

  // ---- camera ----
  let mode = 'race', stage = 1, who = [], snap = true, won = null, free = false, grown = 1, burst = 0; const home1 = { x: MID - (SEE - 960) / PX, y: BASE - 0.07 + 540 / PX, px: PX }, cam = { ...home1 }, going = { x: 0, y: 0, px: 0 };
  const ROOM = TOP - HEAD - BASE - DIP, rise = (k) => k * k * (3 - 2 * k);
  /** close on people who stand side by side, and on nobody else */
  const alone = () => { if (mode !== 'focus' || free || won) return false; const at = who.map((p) => ctx.players.indexOf(p)).filter((i) => i >= 0); return at.length > 0 && Math.max(...at) - Math.min(...at) === at.length - 1; };
  const aim = () => {
    if (alone()) { const live = who.filter((p) => ctx.players.includes(p)), xs = live.map((p) => s.of(p).x), a = Math.min(...xs), b = Math.max(...xs), px = Math.min(450 /* chest to cherry */, 1180 / (b - a + 1.1)), y = live.reduce((q, p) => q + s.of(p).at, 0) / live.length; return { x: (a + b) / 2 - (SEE - 960) / px, y: Math.max(y + 1.02 - 20 / px, BASE - 0.07 + 540 / px), px }; }
    return home1;
  };
  /** the lead moves the picture down under a question; the tubes need the full height, so that is taken back */
  const shoot = () => { const y = cam.y - (w._fr ? w._fr[1] : 0) / cam.px; w.pan = null; w.cam.pos.set(cam.x, y, FAR); w.cam.look.set(cam.x, y, 0); w.cam.fov = 2 * Math.atan(540 / (cam.px * FAR)) * 180 / PI; };
  const bdX = (x) => 960 + (x - cam.x) * cam.px, bdY = (y) => 540 - (y - cam.y) * cam.px; // on the screen
  const lineTo = (a, b) => (e) => ({ pos: a.pos.map((v, k) => v + (b.pos[k] - v) * e), look: a.look.map((v, k) => v + (b.look[k] - v) * e), fov: a.fov + (b.fov - a.fov) * e });
  /** the race, seen from where it is run; the last look: the same from lower down and further back */
  const RACE = { pos: [home1.x, home1.y, FAR], look: [home1.x, home1.y, 0], fov: 2 * Math.atan(540 / (PX * FAR)) * 180 / PI }, WIDE = { pos: [-0.9, 1.25, 11.6], look: [-0.9, 2.55, 0], fov: 27 };

  w.tick((dt, t) => {
    const n = ctx.players.length; if (!n) return; if (plan !== n) draw(n);
    UN.uT.value = t % 3600; UN.uPx.value = 540 * (w.scale || 1); UN.uUp.value = won ? 1 : Math.min(1, stage * 0.25); if (grown < 1) grown = Math.min(1, grown + dt / 2.1);
    if (set.cue && !won) set.cue('spot', { x: MID, z: 0, ms: 1500 }); // the house lights stay down until somebody has won
    if (!free) { const to = aim(); if (snap) { Object.assign(cam, to); going.x = going.y = going.px = 0; } else trail(cam, going, to, dt); snap = false; shoot(); } const b = bigScreen(w); if (b) b.update(dt);
    dressed.userData.top.position.y = lidY() + 0.02;
    // the host comes to the foot of the stage when it is over
    if (host) { const r = host.root.position; stand.scale.setScalar(0.95); stand.position.set(-4.1 - r.x * 0.95, 0.3 - r.y * 0.95, 0.3 - r.z * 0.95); stand.visible = !!won; /* while they play he is only heard: his place in the picture belongs to the answers */ }
    const single = alone(); names.tidy(); if (!free) for (const p of ctx.players) names.place(p, single && !who.includes(p) ? -400 : bdX(s.of(p).x), Math.min(1014, bdY(BASE + 0.34)));
    if (burst > 0) { burst -= dt; for (const x of [MID - plan * U / 2 - 0.35, MID + plan * U / 2 + 0.35]) for (let i = 0; i < (low ? 2 : 4) && bits.length < 290; i++) bits.push({ t: 0, len: 0.8 + Math.random() * 0.6, x, y: BASE, z: 0.5, s: 0.5 + Math.random() * 0.6, vx: (Math.random() - 0.5) * 1.5, vy: 6 + Math.random() * 3.4, c: i % 2 ? gold : white }); }
    for (let i = bits.length - 1; i >= 0; i--) { const o = bits[i]; o.t += dt; if (o.t > o.len) { bits.splice(i, 1); continue; } spark.put(o.x + o.vx * o.t, o.y + o.vy * o.t - 4 * o.t * o.t, o.z, { s: (1 - o.t / o.len) * o.s, rx: o.t * 9, ry: o.t * 7, c: o.c }); }
  });
  const tall = () => BASE + 0.4 + (TOP - BASE - 0.4) * rise(grown), lidY = () => TOP + (1 - rise(grown)) * 3.2; // the glass grows up out of the basins, the lids come down from above: neither passes a face
  const pop = (st, c, n = 12, up = 0, big = 0.55) => { for (let i = 0; i < n && bits.length < 280; i++) { const a = Math.random() * 6.3; bits.push({ t: 0, len: 0.6 + Math.random() * 0.5, x: st.x, y: st.at + up, z: 0.6, s: big * (0.7 + Math.random() * 0.6), vx: Math.cos(a) * (0.8 + Math.random() * 1.3), vy: 1.2 + Math.random() * 2.4, c }); } };
  s.each((p, a, st, i, dt, t) => {
    if (!st.col) { st.col = tint(p, 0); st.lit = tint(p, 0.3); } const x = X(i), end = tall(), first = won && won.includes(p); st.x = x; const hide = alone() && !who.includes(p); if (hide !== !!st.hid) { st.hid = hide; a.root.visible = !hide; } st.open += ((first ? 1 : 0) - st.open) * Math.min(1, dt * 2.6);
    if (!first) a.body.tight = 2; /* glass all round */ const pale = won && !first ? 0.25 : 1; // the others step back into the dark
    // the tube. The winner's glass sinks into the basin. In a close-up of somebody else only the tubes of those who are in the cream anyway are left, empty in the dark
    const y0 = BASE + 0.4, len = Math.max(0.02, (end - y0) * (1 - st.open)), up = lidY() + st.open * 1.1; if (!hide || st.out) {
      tubs.put(x, BASE, 0, { sx: TUB, sz: TUB }); bands.put(x, BASE, 0, { sx: TUB, sz: TUB, c: col.copy(st.col).multiplyScalar(pale) }); swirl.put(x, BASE + 0.02, 0, { sx: TUB, sz: TUB });
      glass.put(x, y0 + len / 2, 0, { sy: len }); gleam.put(x, y0 + len / 2, RAD * 0.8, { sy: len }); if (st.open < 0.5) bars.put(x, y0, 0, { sy: end - y0 }); for (let k = 1; k < 8; k++) { const y = y0 + k * 0.6; if (y < y0 + len - 0.1) hoops.put(x, y, 0); } if (st.open < 0.6) { lids.put(x, up, 0, { s: 1 - st.open }); lamp.put(x, up + 0.42, 0, { s: 1 - st.open, c: st.out ? dark : st.lit }); }
    }
    if (st.wt < 0 || st.wt > 0.3) st.y += (st.goal - st.y) * Math.min(1, dt * (st.goal > st.y ? 3.2 : 7));
    if (st.hit > 0) { /* the weight pushes the head down with it */ st.hit -= dt; st.sq += (0.62 - st.sq) * Math.min(1, dt / 0.024); st.sv = 0; }
    st.shake *= Math.exp(-4 * dt); st.glow *= Math.exp(-2.5 * dt); for (let n = Math.ceil(dt / 0.04), h = dt / n; n > 0; n--) { st.sv += ((1 - st.sq) * 160 - st.sv * 9) * h; st.sq = Math.max(0.45, Math.min(1.3, st.sq + st.sv * h)); } /* in small steps: on a slow TV they stayed flat */
    if (st.out) { // up to the chest in it, bobbing
      st.t = (st.t || 0) + dt; const leap = 0.5 * Math.max(0, Math.sin(Math.min(1, st.t * 1.6) * PI)); st.leap = st.leap === undefined || leap < st.leap ? leap : st.leap + (leap - st.leap) * (1 - Math.exp(-dt * 26)); /* pressed: up at once, but not there at once */ st.at = BASE + 0.5 * Math.max(0, 1 - st.t * 4) - 0.42 + Math.sin(t * 2.2 + i) * 0.03 + st.leap; a.root.position.set(x, st.at, 0); a.root.rotation.y = 0; a.root.scale.setScalar(1); return;
    }
    const danger = st.low && Math.sin(t * 13) > 0, jx = Math.sin(t * 60) * st.shake * 0.05 + (st.low ? Math.sin(t * 34) * 0.01 : 0), y = BASE + DIP + st.y * rise(grown), rising = st.goal - st.y > 0.05; st.at = y;
    a.root.position.set(x + jx, y, 0); a.root.rotation.y = first ? a.root.rotation.y * 0.9 : 0; a.root.scale.set(2 - st.sq, st.sq, 2 - st.sq);
    if (st.wt >= 0) { const was = st.wt; st.wt += dt; const e = st.wt; if (was < 0.3 && e >= 0.3) { st.hit = 0.05; st.shake = 1; pop(st, gold, 12, HEAD); w.bump(0.2); } if (e > 1.1) st.wt = -1; else if (!hide) ton.put(x, y + 1.85 * st.sq + (e < 0.3 ? (1 - e / 0.3) * Math.max(0.2, end - y - 2) : 0) + Math.max(0, e - 0.75) * 6, 0, { s: 0.9, ry: e }); }
    if (hide) return; const c = danger ? hot : rising || st.glow > 0.15 ? white : st.lit; plates.put(x + jx, y, 0); edge.put(x + jx, y - 0.045, 0, { rx: PI / 2, c }); piston.put(x, (y0 + y - 0.24) / 2, 0, { sy: Math.max(0.01, y - 0.24 - y0), sx: rising ? 1.5 : 1, sz: rising ? 1.5 : 1, c: danger ? hot : st.lit });
    light.put(x, y0 + (end - y0) / 2, -RAD * 0.75, { sx: RAD * 1.9, sy: end - y0, c: col.copy(danger ? hot : st.lit).lerp(white, 0.35 + 0.4 * Math.min(1, st.glow)).multiplyScalar(pale) });
    if (rising && Math.random() < dt * 18) pop(st, st.lit, 1, -0.3);
  });
  return {
    dom: names.dom,
    /** the tubes grow out of the stage and carry everybody up with them */
    open(ms) { const wh = home && home.getObjectByName('wheel'); if (wh) wh.visible = false; /* its work is done, and it stands in the way of the last tubes */ mode = 'open'; free = true; grown = 0; ctx.tv.pods.hidden = true; names.show(false); if (set.cue) set.cue('blackout'); const a = { pos: [-3.5, 0.75, 7.6], look: [-1.62, 1.35, 0], fov: 33 }; w.shot(a, 0); w.fly(lineTo(a, RACE), ms || 2600, (k) => k * k * (3 - 2 * k)); },
    race() { if (free) { free = false; grown = 1; names.show(true); ctx.tv.pods.hidden = false; const b = bigScreen(w); if (b) b.blank(); /* the tubes stand in front of the words */ } mode = 'race'; snap = true; }, /** push in on one or a few people */ focus(ps, cut) { free = false; mode = 'focus'; who = ps; snap = !!cut; }, stage(k) { stage = k; },
    /** h: 0 in the cream, 1 as high as it goes. low: about to get wet */
    height(p, h, low2) { const st = s.of(p); if (!st.set) { st.set = true; st.y = h * ROOM; } st.goal = h * ROOM; st.low = !!low2; },
    up(p) { const st = s.of(p); st.glow = 1; pop(st, st.lit || white, 10, 0.2); }, press(p) { const st = s.of(p); st.glow = 1; st.sv = -1.2; }, // the plate lights up; nothing flies in front of a face
    /** a one-ton weight lands on somebody */
    squash(p) { s.of(p).wt = 0; },
    /** somebody in the cream flicks some of it about */
    heckle(p) { const st = s.of(p); if (!st.out || won) return; st.t = 0.3; pop(st, white, 6, 0.7, 2); },
    /** into the cream, and up again wearing some */
    splash(p) { const st = s.of(p); if (st.out) return; st.out = true; st.t = 0; const a = w.actor(p); pop(st, white, 34, 0.3, 3); w.bump(0.25); if (a) { const c = meringue(); c.position.y = Math.min(0.46, topOf(a) - 0.05); a.hold(c, 'head'); } },
    /** dark, one light, one person; then the glass sinks and the hall goes up around them. The board says the name; nothing on the screen behind their legs */
    win(ps) {
      won = ps; ctx.tv.pods.hidden = true; names.show(false); stage = 4; const one = s.of(ps[0]), x = one.x || MID, y = one.at || 3; if (set.cue) set.cue('win', { player: ps[0], players: ps });
      free = true; const near = { pos: [x - 1.9, y + 0.35, 6.2], look: [x - 0.95, y + 1.05, 0], fov: 28 }; w.shot(near, 0); w.fly(lineTo(near, WIDE), 3000, (k) => { const q = Math.max(0, (k - 0.35) / 0.65); return q * q * (3 - 2 * q); });
      for (const p of ps) { const a = w.actor(p); if (a) a.root.scale.setScalar(1); }
      let q = 0; w.tick((dt) => { const was = q; q += dt; if (was < 0.5 && q >= 0.5) burst = 1.8; });
    },
  };
}
