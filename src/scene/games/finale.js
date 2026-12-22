// The Last Lift: the Grand Fanfare Hotel by night, five floors up to a roof terrace with the trophy. Up to five glass lifts, one camera that knows four ways to look:
// 'close' questions, everybody side by side · 'tower' the climb, zoomed to fit whoever is highest and lowest · 'focus' one or two people large · 'roof' the win.
// Everything is built from a few repeated pieces, one draw call each. Metres; a floor is 1 m, feet on floor f are at BASE + f.
import { T } from '../world.js';
import { Stations, tint } from './brass.js';
import { part, melt, dice } from '../sets/studio-geo.js';
import { bulbs } from '../sets/studio-wall.js';
import { confetti } from '../sets/studio-lights.js';

export const FLOORS = 5;
const BASE = 0.3, ROOF = BASE + FLOORS, PX = 215, U = 350 / PX, K = 1.2, WALL = -1.35, CAR = 2.36; // PX: board pixels per metre in the question view, where each lift hangs right above its name plate; U: metres between lifts
const GOLD = '#ffb524', PINK = '#ff2f98', V2 = (a) => a.map(([x, y]) => new T.Vector2(x, y)), PI = Math.PI;
const mesh = (list) => { const g = melt(list); g.userData.shared = false; return g; }, box = (w, h, d) => new T.BoxGeometry(w, h, d);
/** glossy painted surface; the aEm attribute lets parts glow a little by themselves */
function paint(o) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEm; varying float vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aEm;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vG;'); };
  return m;
}
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

// ---- pieces of the hotel ----
/** one window with its awning and bowed balcony; origin on the balcony floor, against the wall */
function bay() {
  const L = [], half = (r0, r1, h, y, col, em) => L.push(part(new T.CylinderGeometry(r0, r1, h, 12, 1, true, -PI / 2, PI), col, { p: [0, y, 0], s: [1, 1, 0.92], em }));
  half(0.4, 0.4, 0.24, 0.13, '#e0187e', 0.16); half(0.4, 0.1, 0.17, -0.085, '#7a1fd0', 0.12); L.push(part(new T.CircleGeometry(0.4, 12, 0, PI), '#3a1290', { p: [0, 0.015, 0], r: [-PI / 2, 0, PI], s: [1, 0.92, 1] }));
  for (let i = 0; i < 6; i++) L.push(part(new T.PlaneGeometry(0.12, 0.3), i % 2 ? '#fff4e2' : PINK, { p: [(i - 2.5) * 0.12, 0.86, 0.13], r: [-0.95, 0, 0], em: 0.14 }), part(new T.CircleGeometry(0.06, 5, PI, PI), i % 2 ? '#fff4e2' : PINK, { p: [(i - 2.5) * 0.12, 0.772, 0.252], em: 0.14 }));
  return mesh(L);
}
function bayGold() {
  const L = [], g = (w, h, d, x, y, z) => L.push(part(box(w, h, d), GOLD, { p: [x, y, z], em: 0.1 })), band = (r, y, h) => L.push(part(new T.CylinderGeometry(r, r, h, 12, 1, true, -PI / 2, PI), GOLD, { p: [0, y, 0], s: [1, 1, 0.92], em: 0.16 }));
  band(0.42, 0.262, 0.045); band(0.415, 0.02, 0.04); for (const s of [-1, 1]) g(0.045, 0.62, 0.07, s * 0.26, 0.4, 0.03); g(0.02, 0.6, 0.03, 0, 0.42, 0.02); g(0.5, 0.02, 0.03, 0, 0.5, 0.02); g(0.6, 0.04, 0.05, 0, 0.725, 0.025);
  // little fan on the front of the bowl
  for (const a of [-0.7, 0, 0.7]) L.push(part(new T.PlaneGeometry(0.035, 0.17), '#ffe08a', { p: [Math.sin(a) * 0.08, 0.12 + Math.cos(a) * 0.02, 0.385], r: [0, 0, -a], em: 0.3 })); return mesh(L);
}
const pane = () => new T.PlaneGeometry(0.5, 0.62);
/** top of a column of windows: stepped cornice */
const cornice = () => mesh([part(box(1, 0.1, 0.62), GOLD, { p: [0, 0.05, 0.05], em: 0.12 }), part(box(1, 0.16, 0.5), '#8a2be2', { p: [0, 0.18, 0], em: 0.12 }), part(box(0.72, 0.16, 0.42), '#c81f8e', { p: [0, 0.34, 0], em: 0.12 }), part(box(0.76, 0.045, 0.46), GOLD, { p: [0, 0.44, 0], em: 0.16 }), part(new T.OctahedronGeometry(0.13, 1), '#ffe08a', { p: [0, 0.6, 0], em: 0.5 })]);
/** one metre of lift track */
const track = () => mesh([part(box(0.05, 1, 0.07), GOLD, { p: [-0.2, 0.5, 0], em: 0.08 }), part(box(0.05, 1, 0.07), GOLD, { p: [0.2, 0.5, 0], em: 0.08 }), part(box(0.38, 0.035, 0.03), '#c9a0ff', { p: [0, 0.25, -0.02] }), part(box(0.38, 0.035, 0.03), '#c9a0ff', { p: [0, 0.75, -0.02] })]);
// ---- a lift car, half a metre in radius, feet at 0 ----
const carBody = (S) => mesh([part(new T.LatheGeometry(V2([[0.3, -0.2], [0.48, -0.17], [0.53, -0.09], [0.5, -0.02], [0.001, -0.015]]), S), '#ffffff', { em: 0.12 }), part(new T.LatheGeometry(V2([[0.55, CAR], [0.54, CAR + 0.07], [0.42, CAR + 0.17], [0.2, CAR + 0.23], [0.001, CAR + 0.24]]), S), '#ffffff', { em: 0.16 })]);
const carGold = (S) => { const ring = (r, y, h) => part(new T.LatheGeometry(V2([[r, y - h], [r + 0.022, y], [r, y + h]]), S), GOLD, { em: 0.12 }), L = [ring(0.525, -0.02, 0.028), ring(0.55, CAR, 0.035), part(new T.LatheGeometry(V2([[0.001, -0.42], [0.06, -0.38], [0.12, -0.27], [0.3, -0.2]]), S), GOLD, { em: 0.08 }), part(new T.OctahedronGeometry(0.075, 1), GOLD, { p: [0, CAR + 0.29, 0], em: 0.2 })]; for (const a of [0.95, 2.2, -0.95, -2.2]) L.push(part(new T.CylinderGeometry(0.018, 0.018, CAR, 5, 1, true), GOLD, { p: [Math.sin(a) * 0.5, CAR / 2, Math.cos(a) * 0.5], em: 0.1 })); return mesh(L); };
function trophy() {
  const L = [part(box(1.15, 0.22, 1.15), '#5b1fe0', { p: [0, 0.11, 0], em: 0.15 }), part(box(0.92, 0.5, 0.92), '#d21f8c', { p: [0, 0.47, 0], em: 0.15 }), part(box(1, 0.06, 1), GOLD, { p: [0, 0.75, 0], em: 0.2 }), part(box(1.2, 0.04, 1.2), GOLD, { p: [0, 0.23, 0], em: 0.2 })];
  L.push(part(new T.LatheGeometry(V2([[0.3, 0.78], [0.3, 0.86], [0.13, 0.95], [0.08, 1.12], [0.13, 1.2], [0.36, 1.38], [0.5, 1.7], [0.52, 2.06], [0.56, 2.1], [0.5, 2.1], [0.42, 1.75], [0.001, 1.5]]), 22), '#ffc52e', { em: 0.2 }));
  for (const s of [-1, 1]) L.push(part(new T.TorusGeometry(0.24, 0.045, 6, 12, PI * 1.25), '#ffc52e', { p: [s * 0.52, 1.72, 0], r: [0, 0, s > 0 ? -PI * 0.62 : PI * 0.37], em: 0.2 }));
  const star = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.1 : 0.23, a = i * PI / 5; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } L.push(part(new T.ExtrudeGeometry(star, { depth: 0.07, bevelEnabled: false }), '#fff3b0', { p: [0, 1.76, 0.5], em: 0.7 })); return mesh(L);
}
/** the great fan on the roof, in the studio's own colours */
function fan() {
  const L = [], col = [PINK, '#7a2bff', '#ffb31a', '#18bfff']; for (let i = 0; i < 17; i++) { const a = (i - 8) * PI / 17, r = i % 2 ? 3.7 : 3.2, g = new T.CylinderGeometry(0.34 * r / 3.2, 0.12, r - 1.1, 4, 1, false); L.push(part(g, col[(i + 1) % 4], { p: [Math.sin(a) * (r + 1.1) / 2, Math.cos(a) * (r + 1.1) / 2, 0], r: [0, 0, -a], s: [1, 1, 0.35], em: 0.38 }), part(box(0.5 * r / 3.2, 0.07, 0.2), GOLD, { p: [Math.sin(a) * r, Math.cos(a) * r, 0.02], r: [0, 0, -a], em: 0.3 })); }
  L.push(part(new T.TorusGeometry(1.2, 0.09, 6, 24, PI), GOLD, { p: [0, 0, 0.1], em: 0.25 }), part(new T.CircleGeometry(1.2, 24, 0, PI), '#5a16c0', { p: [0, 0, 0.08], em: 0.4 })); return mesh(L);
}
/** Gloria's window-cleaning cradle */
function cradle() {
  const L = [part(new T.CylinderGeometry(0.8, 0.62, 0.42, 20, 1, true), '#7a2bff', { p: [0, 0.16, 0], em: 0.16 }), part(new T.CircleGeometry(0.8, 20), '#3a1290', { p: [0, 0, 0], r: [-PI / 2, 0, 0] })];
  for (const [r, y, h] of [[0.83, 0.38, 0.07], [0.65, -0.06, 0.06]]) L.push(part(new T.CylinderGeometry(r, r, h, 20, 1, true), GOLD, { p: [0, y, 0], em: 0.2 }));
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; L.push(part(new T.ConeGeometry(0.11, 0.22, 3), i % 2 ? '#ffd23a' : PINK, { p: [Math.sin(a) * 0.79, 0.2, Math.cos(a) * 0.79], r: [PI, a, 0], s: [1, 1, 0.25], em: 0.25 })); }
  for (const s of [-1, 1]) L.push(part(new T.CylinderGeometry(0.02, 0.02, 9, 5, 1, true), '#ffe08a', { p: [s * 0.8, 4.8, 0], em: 0.2 })); return mesh(L);
}
/** rockets over the roof, all in the vertex shader */
function fireworks(n) {
  const rnd = dice(41), p = [], d = [], c = [], w = [], col = ['#ffd23a', '#ff3fa4', '#35d8ff', '#8cff6a', '#ff7a2a', '#d08bff'].map((h) => new T.Color(h).convertLinearToSRGB()), at = [[-4.9, 2.5], [4.6, 2.7], [-3.4, 3.6], [3.2, 3.7], [-6.2, 1.4], [6.4, 1.6], [0.4, 4.1]];
  at.forEach(([x, y], b) => { for (let i = 0; i < n; i++) { const z = rnd() * 2 - 1, a = rnd() * 6.283, r = Math.sqrt(1 - z * z), k = i % 3 ? 1 : 0.6, q = col[(b + (i % 3 ? 0 : 1)) % 6]; p.push(x, y, -7 - (b % 3)); d.push(Math.cos(a) * r * k, z * k, Math.sin(a) * r * k); c.push(q.r, q.g, q.b); w.push(b * 0.37 % 1, 0.7 + rnd() * 0.5); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aDir', new T.Float32BufferAttribute(d, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('aW', new T.Float32BufferAttribute(w, 2));
  const u = { uT: { value: 0 }, uPx: { value: 540 } }, m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 aDir, color; attribute vec2 aW; uniform float uT, uPx; varying vec4 c; void main(){ float q = uT * 0.62 - aW.x, a = fract(q); float e = 1.0 - exp(-4.5 * a); vec3 p = position + aDir * 2.1 * e; p.y -= 0.9 * a * a; float f = q < 0.0 ? 0.0 : (1.0 - a * a); c = vec4(mix(vec3(1.0), color, smoothstep(0.0, 0.25, a)), f * (0.75 + 0.25 * sin(a * 60.0 + aW.y * 40.0))); vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = uPx * projectionMatrix[1][1] * 0.42 * aW.y * (0.6 + 0.6 * f) / -v.z; }', fragmentShader: 'varying vec4 c; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float k = smoothstep(1.0, 0.0, d); gl_FragColor = vec4(c.rgb * c.a * (k * k * 1.3), 1.0); }' }));
  m.frustumCulled = false; m.visible = false; return { m, u };
}
function sky(s) {
  const R = dice(9), dome = new T.Mesh(new T.PlaneGeometry(92, 52), new T.MeshBasicMaterial({ toneMapped: false, fog: false, depthWrite: false, map: canvas(1024, 580, (g) => {
    const v = g.createLinearGradient(0, 0, 0, 580); v.addColorStop(0, '#12063f'); v.addColorStop(0.42, '#3b1392'); v.addColorStop(0.7, '#a32a9c'); v.addColorStop(0.86, '#ff6f91'); v.addColorStop(1, '#ffb36a'); g.fillStyle = v; g.fillRect(0, 0, 1024, 580);
    for (let i = 0; i < 240; i++) { g.globalAlpha = 0.3 + R() * 0.7; g.fillStyle = '#fff6e0'; const q = 0.6 + R() * 1.3; g.beginPath(); g.arc(R() * 1024, R() * 330, q, 0, 7); g.fill(); } g.globalAlpha = 1;
    const m = g.createRadialGradient(690, 150, 20, 690, 150, 130); m.addColorStop(0, 'rgba(255,240,200,.75)'); m.addColorStop(1, 'rgba(255,200,240,0)'); g.fillStyle = m; g.fillRect(540, 0, 300, 300); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(690, 150, 40, 0, 7); g.fill(); g.fillStyle = 'rgba(240,200,170,.55)'; for (const [x, y, r] of [[676, 140, 9], [704, 160, 6], [694, 128, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  }) })); dome.position.z = -34; dome.renderOrder = -10;
  const win = canvas(64, 128, (g) => { g.fillStyle = '#6a55a8'; g.fillRect(0, 0, 64, 128); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const q = R(); g.fillStyle = q > 0.62 ? '#ffe09a' : q > 0.52 ? '#8ff0ff' : '#33206e'; g.fillRect(4 + x * 10, 3 + y * 8, 6, 5); } });
  const city = new T.InstancedMesh(box(1, 1, 1), new T.MeshBasicMaterial({ map: win }), 46), M = new T.Matrix4(), c = new T.Color(); for (let i = 0; i < 46; i++) { const back = i % 2, w = 1.6 + R() * 1.8, h = (back ? 8 : 5) + R() * 5.5, x = (i - 23) * 0.98 + R(); M.makeScale(w, h, 1.5).setPosition(x, h / 2 - 1, back ? -18 : -12.5); city.setMatrixAt(i, M); city.setColorAt(i, c.set(back ? '#8a5ad8' : '#6b46c8')); } city.frustumCulled = false;
  const puff = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: '#ffc4ea', emissive: '#7a3ac0', emissiveIntensity: 0.55, roughness: 1 }), 40), P = new T.Vector3(), I = new T.Quaternion(), S = new T.Vector3(), list = []; for (let i = 0; i < 10; i++) { const x = (i - 4.5) * 2.7 + R() * 1.4, y = 2.5 + (i * 3.7) % 9.4, z = -7.5 - R() * 3; for (let j = 0; j < 4; j++) list.push([x + (j - 1.5) * 0.62, y + (j % 2) * 0.24, z + R() * 0.3, 0.5 + (j === 1 || j === 2 ? 0.28 : 0) + R() * 0.1]); } puff.frustumCulled = false;
  s.add(dome, city, puff);
  return (t, cy) => { dome.position.y = cy * 0.8 + 3.5; list.forEach((q, i) => { M.compose(P.set(q[0] + Math.sin(t * 0.13 + Math.floor(i / 4)) * 0.6, q[1], q[2]), I, S.set(q[3] * 1.25, q[3] * 0.72, q[3])); puff.setMatrixAt(i, M); }); puff.instanceMatrix.needsUpdate = true; };
}
export function crownMesh() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xa86400, emissiveIntensity: 0.4, roughness: 0.25, metalness: 0.3, side: T.DoubleSide }), L = [part(new T.CylinderGeometry(0.25, 0.23, 0.12, 16, 1, true), '#ffc81f')];
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; L.push(part(new T.ConeGeometry(0.075, 0.2, 5), '#ffc81f', { p: [Math.cos(a) * 0.23, 0.14, Math.sin(a) * 0.23] }), part(new T.OctahedronGeometry(0.045), '#ff3f7a', { p: [Math.cos(a) * 0.23, 0.26, Math.sin(a) * 0.23] })); } return new T.Mesh(mesh(L), m);
}

/** what falls on you when a rival pulls the lever: a one-ton pudding weight */
function weight() {
  const L = [part(new T.LatheGeometry(V2([[0.001, 0], [0.5, 0], [0.54, 0.06], [0.4, 0.62], [0.32, 0.7], [0.001, 0.7]]), 20), '#3b2a6e', { em: 0.12 }), part(new T.TorusGeometry(0.17, 0.05, 6, 14), GOLD, { p: [0, 0.82, 0], em: 0.2 })];
  for (const [r, y] of [[0.53, 0.09], [0.42, 0.6]]) L.push(part(new T.TorusGeometry(r, 0.035, 5, 22), GOLD, { p: [0, y, 0], r: [PI / 2, 0, 0], em: 0.2 })); for (const x of [-0.14, 0.14]) L.push(part(new T.SphereGeometry(0.07, 8, 6), '#ffffff', { p: [x, 0.4, 0.44], em: 0.5 }), part(new T.SphereGeometry(0.035, 6, 5), '#12032c', { p: [x, 0.38, 0.505] })); L.push(part(new T.TorusGeometry(0.1, 0.022, 5, 8, PI), PINK, { p: [0, 0.2, 0.5], r: [-0.2, 0, PI], em: 0.4 })); return mesh(L);
}

export function lifts(ctx) {
  const w = ctx.world, set = w.set || {}, home = set.root, low = w.low, SEG = low ? 12 : 20, MAX = 5; w.busyLine = true; if (set.seat) set.seat([]);
  const s = new Stations(ctx, () => ({ step: 0, y: 0, glow: 0, shake: 0, sq: 1, sv: 0, double: false, free: false, wt: -1, x: 0, at: 0 })), hotel = new T.Group(); w.add(hotel);
  const front = []; /* the hotel steps back into the shade when people should stand out */ const still = (g, m, n) => { if (!front.includes(m)) front.push(m); const b = s.bunch(g, m, n); b.m.castShadow = false; b.m.receiveShadow = !low && !m.transparent && !m.isMeshBasicMaterial; return b; }, neon = (o) => new T.MeshBasicMaterial({ toneMapped: false, ...o });
  const gloss = paint({ roughness: 0.22, metalness: 0.08 }), gilt = paint({ roughness: 0.24, metalness: 0.62 }), far = paint({ roughness: 0.3, metalness: 0.08 }), farGilt = paint({ roughness: 0.28, metalness: 0.6 });
  // the front of the building
  const wall = still(box(1, 1, 0.7), new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.05, emissive: '#2a0a66', emissiveIntensity: 0.55 }), 90), bays = still(bay(), far, 90), trims = still(bayGold(), farGilt, 90), panes = still(pane(), neon({}), 90), bands = still(box(1, 0.06, 0.12), new T.MeshStandardMaterial({ color: GOLD, emissive: '#8a4a00', emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.6 }), 100), tops = still(cornice(), farGilt, 14), rails = still(track(), farGilt, 40);
  // lift cars
  const body = s.bunch(carBody(SEG), gloss, MAX), trim = s.bunch(carGold(SEG), gilt, MAX), glass = s.bunch(new T.CylinderGeometry(0.5, 0.5, 1, 20, 1, true, PI * 0.3, PI * 1.4), new T.MeshStandardMaterial({ color: '#bfeaff', transparent: true, opacity: 0.17, roughness: 0.04, metalness: 0.1, side: T.DoubleSide, depthWrite: false }), MAX), ring = s.bunch(new T.TorusGeometry(0.5, 0.028, 5, 28), neon({}), MAX * 4), tube = s.bunch(box(1, 1, 1), neon({}), MAX * 2), ton = s.bunch(weight(), gilt, MAX); body.m.castShadow = trim.m.castShadow = false;
  const spark = s.bunch(new T.OctahedronGeometry(0.07), neon({}), 170), bits = [], C = (h) => new T.Color(h), gold = C('#ffc52a'), hot = C('#ff3fa4'), white = C('#ffffff'), GLOW = ['#ffcf6a', '#ffcf6a', '#ffb04a', '#6fe6ff', '#ff8ad0', '#33186e', '#4a2290'].map(C), STONE = ['#5a22b8', '#4a1a9e'].map(C);
  const air = w.on ? sky(hotel) : null, dome = hotel.children[0], NIGHT = [C('#ffffff'), C('#6fa8ff'), C('#ff8a5a'), C('#5a5a9a')], street = new T.Mesh(new T.PlaneGeometry(40, 12), new T.MeshStandardMaterial({ color: '#3a1290', roughness: 0.2, metalness: 0.3 })); street.rotation.x = -PI / 2; hotel.add(street);
  const roof = new T.Group(); roof.position.y = ROOF; hotel.add(roof); const slab = new T.Mesh(mesh([part(box(9, 0.3, 5.4), '#4a1a9e', { p: [0, -0.16, -4] }), part(new T.CircleGeometry(2.1, 28), '#e0187e', { p: [0, 0.004, -2.9], r: [-PI / 2, 0, 0], em: 0.12 }), part(new T.RingGeometry(2.1, 2.28, 28), GOLD, { p: [0, 0.006, -2.9], r: [-PI / 2, 0, 0], em: 0.3 }), part(new T.RingGeometry(1.1, 1.2, 24), GOLD, { p: [0, 0.008, -2.9], r: [-PI / 2, 0, 0], em: 0.3 })]), gloss), cup = new T.Mesh(trophy(), gilt), rays = new T.Mesh(fan(), gloss); slab.receiveShadow = true; cup.position.set(0, 0, -3.7); rays.position.set(0, 0.15, -6.1); roof.add(slab, cup, rays);
  const UN = {}; for (const k of ['uT', 'uUp', 'uCalm']) UN[k] = { value: 0 }; UN.uDim = { value: 1 }; UN.uPx = { value: 540 }; { const B = []; for (let i = 0; i <= 26; i++) { const a = -PI / 2 + PI * i / 26; B.push([Math.sin(a) * 1.2, 0.15 + Math.cos(a) * 1.2, -5.88, 0.3, '#ffe2a0', i * 0.9, 5]); } for (let i = 0; i < 17; i++) { const a = (i - 8) * PI / 17, r = i % 2 ? 3.85 : 3.35; B.push([Math.sin(a) * r, 0.15 + Math.cos(a) * r, -5.9, 0.5, i % 2 ? '#ff9ad2' : '#ffd060', i * 0.7, 4]); } roof.add(bulbs(B, UN)); }
  const rockets = fireworks(low ? 34 : 90); roof.add(rockets.m); const paper = confetti(low ? 120 : 520, [[-3.6, 0.2, -2, 0.28, -0.05], [3.6, 0.2, -2, -0.28, -0.05]]); roof.add(paper.root);
  const basket = new T.Mesh(cradle(), gloss), stand = new T.Group(); hotel.add(basket, stand); let aside = 1, bx = 4;
  // hotel guests: the studio audience on their night off, one to a balcony, borrowed with their own wardrobe
  const folk = []; if (home) home.traverse((o) => { if (!o.isInstancedMesh || !o.geometry.attributes.aWho || folk.length > 2) return; const m = new T.InstancedMesh(o.geometry, o.material, Math.min(20, o.instanceMatrix.count)), c = new T.Color(); if (o.instanceColor) for (let i = 0; i < m.instanceMatrix.count; i++) { o.getColorAt(i, c); m.setColorAt(i, c); } m.frustumCulled = false; m.count = 0; folk.push(m); }); for (const m of folk) hotel.add(m);

  // ---- layout, redone when somebody leaves or joins ----
  let plan = null, lights = null; const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), X = (i) => (i - (ctx.players.length - 1) / 2) * U;
  const draw = (n) => {
    // windows between the lifts, narrower ones where no lift runs
    const cols = [], R = dice(23 + n), c0 = -n / 2 * U; for (let h = -14; h <= 24; h++) { const x = c0 + h * U / 2, lane = h % 2 !== 0; if (Math.abs(x) > 6.2) continue; const shaft = lane && h > 0 && h < n * 2, d = Math.abs(x); cols.push({ x, top: FLOORS - (d > 5.4 ? 2 : d > 4.3 ? 1 : 0), k: shaft ? 0 : lane ? 0.92 : 1.12 }); }
    const cells = []; for (const c of cols) for (let f = 0; f < c.top; f++) cells.push({ x: c.x, f, k: c.k, y: BASE + f - 0.02, g: Math.floor(R() * GLOW.length), r: R() });
    if (lights) { hotel.remove(lights); lights.geometry.dispose(); } const B = []; for (const c of cols) { for (let f = 1; f <= c.top; f++) for (const q of [-0.25, 0.25]) B.push([c.x + q * U / 2, BASE + f - 0.03, WALL + 0.44, 0.2, f % 2 ? '#ffe2a0' : '#ffd0f0', (c.x + q) * 2.4 + f, 4]); if (c.top < FLOORS) B.push([c.x, BASE + c.top + 0.58, WALL + 0.35, 0.7, '#ffd060', c.x, 2]); } lights = bulbs(B, UN); hotel.add(lights);
    // who watches from where; the roof has the best seats
    const seats = cells.filter((c) => c.k && c.f && c.r > 0.55).map((c) => [c.x, c.y, WALL + 0.5, 0.7]); for (let i = 0; i < 12; i++) { const k = Math.floor(i / 2), q = i % 2 ? 1 : -1; seats.unshift([q * (2.25 + k % 3 * 0.72 + (k > 2 ? 0.3 : 0)), ROOF, k > 2 ? -5.5 : -4.9, 0.86]); }
    const count = folk.map(() => 0); seats.forEach((q, i) => { const k = i % 3, m = folk[k]; if (!m || count[k] >= m.instanceMatrix.count) return; m.setMatrixAt(count[k]++, M.compose(P.set(q[0], q[1] - 11, q[2]), Q, S.setScalar(q[3]))); }); folk.forEach((m, k) => { m.position.y = 11; m.count = count[k]; m.instanceMatrix.needsUpdate = true; }); // their shader brightens whoever sits low, so tell it they do
    plan = { n, cols, cells };
  };

  // ---- the studio steps out while we are at the hotel ----
  const hidden = [], lamps = home ? home.children.filter((o) => o.isLight && !o.isHemisphereLight) : [], lampY = lamps.map((o) => [o.position.y, o.target ? o.target.position.y : 0]), staff = [set.host, set.bongo].filter(Boolean);
  const away = (on) => {
    if (!home || on === !!hidden.length) return;
    if (on) { for (const a of staff) stand.add(a.root); for (const o of home.children) if (o.visible && !o.isLight && !lamps.some((l) => l.target === o)) { o.visible = false; hidden.push(o); } }
    else { for (const o of hidden) o.visible = true; hidden.length = 0; for (const a of staff) home.add(a.root); lamps.forEach((l, i) => { l.position.y = lampY[i][0]; if (l.target) l.target.position.y = lampY[i][1]; }); }
  };
  away(true); ctx.signal.addEventListener('abort', () => away(false), { once: true });

  // ---- camera ----
  let mode = 'tower', stage = 1, flash = 0, next = 3, level = 0, who = [], ox = 960, snap = true, won = null; let shade = 1; const cam = { x: 0, y: 2.6, px: PX };
  const aim = () => {
    if (mode === 'close') return { x: 0, y: BASE + level + 410 / PX, px: PX };
    if (mode === 'focus' && who.length) { const xs = who.map((p) => s.of(p).x), a = Math.min(...xs), b = Math.max(...xs), px = Math.min(330, 1500 / (b - a + 1.6)), y = who.reduce((q, p) => q + s.of(p).y, 0) / who.length; return { x: (a + b) / 2 - (ox - 960) / px, y: BASE + y + 0.93 - 80 / px, px }; }
    let hi = 0, lo = 99; for (const p of ctx.players) { const st = s.of(p); hi = Math.max(hi, st.y, st.step); lo = Math.min(lo, st.y, st.step); } if (lo > hi) lo = hi; const px = Math.max(118, Math.min(PX, 725 / (hi - lo + 2.45))); return { x: 0, y: Math.max(BASE + lo + 310 / px, BASE + hi + 2.4 - 390 / px), px };
  };
  const shoot = () => { const d = 11 * Math.pow(PX / cam.px, 0.6); w.pan = null; w.cam.pos.set(cam.x, cam.y, d); w.cam.look.set(cam.x, cam.y, 0); w.cam.fov = 2 * Math.atan(540 / (cam.px * d)) * 180 / PI; };
  const bdX = (x) => 960 + (x - cam.x) * cam.px, bdY = (y) => 540 + (w._fr ? w._fr[1] : 0) - (y - cam.y) * cam.px; // on the screen, wherever the lead has moved the picture

  // ---- DOM: a name and a floor under every lift; in the question view, where the plates have the names, only the floor ----
  const dom = document.createElement('div'), tags = new Map(), plates = ctx.tv.pods, div = (css, ...kids) => { const d = document.createElement('div'); d.style.cssText = css; d.append(...kids); return d; }; dom.style.cssText = 'position:absolute;left:0;top:0';
  const tag = (p) => { const num = div('position:relative;display:inline-block;font-weight:900;font-size:46px;margin-left:14px'), name = div('position:relative;display:inline-block;font-size:36px', p.name), slab = div(`position:absolute;left:0;right:0;top:0;bottom:0;background:${p.color};border-radius:10px;transform:skewX(-9deg);box-shadow:0 7px 0 rgba(20,4,40,.42)`), inner = div(`position:relative;display:inline-block;height:58px;line-height:56px;padding:0 24px;color:${p.ink}`, slab, name, num), root = div('position:absolute;left:-200px;top:0;width:400px;text-align:center;white-space:nowrap', inner); dom.append(root); const o = { root, num, name }; tags.set(p, o); return o; };
  ctx.signal.addEventListener('abort', () => { plates.style.visibility = ''; }, { once: true });

  w.tick((dt, t) => {
    const n = ctx.players.length; if (!n) return; if (!plan || plan.n !== n) draw(n); const { cols, cells } = plan;
    UN.uT.value = t % 3600; UN.uPx.value = 540 * (w.scale || 1); UN.uUp.value = Math.min(1, stage * 0.3);
    if (!won) { const to = aim(), k = snap ? 1 : Math.min(1, dt * (mode === 'focus' ? 5 : 3.4)); snap = false; for (const q in cam) cam[q] += (to[q] - cam[q]) * k; shoot(); }
    { const to = mode === 'close' ? 0.34 : mode === 'focus' ? 0.5 : 0.78; shade = mode === 'close' ? to : shade + (to - shade) * Math.min(1, dt * 5); for (const m of front) { m.color.set(m.userData.hex || (m.userData.hex = '#' + m.color.getHexString())).multiplyScalar(shade); if (m.emissive) { if (m.userData.em === undefined) m.userData.em = m.emissiveIntensity; m.emissiveIntensity = m.userData.em * shade; } } }
    lamps.forEach((l, i) => { const up = (won ? ROOF + 0.6 : cam.y) - 1.5; l.position.y = lampY[i][0] + up; if (l.target) l.target.position.y = lampY[i][1] + up; }); if (air) air(t, cam.y);
    // the weather turns with the game: clear night, thunder, red alert
    if (stage === 2) { next -= dt; if (next < 0) { next = 2.5 + Math.random() * 4; flash = 1; } } flash *= Math.exp(-7 * dt); if (dome && dome.material) { dome.material.color.lerp(NIGHT[stage - 1], Math.min(1, dt * 2)); if (flash > 0.05) dome.material.color.lerp(white, flash * 0.6); }
    const half = 560 / (won ? 125 : cam.px), see = won ? [ROOF - 2.2, ROOF + 1] : [cam.y - half, cam.y + half];
    for (const c of cells) { if (c.y + 1 < see[0] || c.y > see[1]) continue; wall.put(c.x, c.y + 0.5, WALL - 0.35, { sx: U / 2, c: STONE[c.f % 2] }); bands.put(c.x, c.y - 0.01, WALL + 0.04, { sx: U / 2 }); if (!c.k) continue; const o = { sx: c.k, sz: 1 }; bays.put(c.x, c.y, WALL, o); trims.put(c.x, c.y, WALL, o); const blink = stage === 3 ? Math.sin(t * 5 + c.f * 1.3 + c.x) > 0 : c.r > 0.9 && Math.sin(t * 3 + c.r * 90) > 0; panes.put(c.x, c.y + 0.41, WALL + 0.012, { sx: c.k, c: stage === 3 ? (blink ? gold : hot) : flash > 0.4 ? white : GLOW[blink ? 0 : stage === 2 && c.g < 3 ? 3 : c.g] }); }
    for (const c of cols) if (BASE + c.top > see[0]) { bands.put(c.x, BASE + c.top - 0.03, WALL + 0.04, { sx: U / 2 }); if (c.top < FLOORS) tops.put(c.x, BASE + c.top, WALL - 0.28, { sx: U / 2 }); }
    for (let i = 0; i < n; i++) for (let f = Math.max(0, Math.floor(see[0])); f < Math.min(FLOORS, see[1]); f++) rails.put(X(i), BASE + f - 0.3, -0.62);
    // Gloria hangs in the free corner; in the tower view on the side with the slower lifts
    const g = set.host; if (won) { basket.visible = false; stand.scale.setScalar(0.92); } else {
      const L = ctx.players.length > 1 ? s.of(ctx.players[0]).y : 0, R = s.of(ctx.players[n - 1]).y; if (mode === 'close') aside = 1; else if (n > 3) aside = L < R ? -1 : 1; const hw = 960 / cam.px;
      const to = cam.x + aside * (hw - 0.66); bx = mode === 'close' || Math.abs(to - bx) > 6 ? to : bx + (to - bx) * Math.min(1, dt * 4); basket.visible = true; basket.position.set(bx, cam.y + (mode === 'close' ? 60 / cam.px : 170 / cam.px) + Math.sin(t * 1.3) * 0.05, 0.35); basket.rotation.z = Math.sin(t * 0.9) * 0.025; stand.scale.setScalar(0.62); basket.scale.setScalar(0.85);
    }
    if (g) { const k = stand.scale.x, r = g.root.position; stand.position.set((won ? 2.55 : basket.position.x) - r.x * k + (won ? 0 : 0.12), (won ? ROOF : basket.position.y + 0.17) - r.y * k, (won ? -2.7 : basket.position.z) - r.z * k); }
    plates.style.visibility = mode === 'close' || won ? '' : 'hidden';
    for (const [p, d] of tags) if (!ctx.players.includes(p)) { d.root.remove(); tags.delete(p); }
    ctx.players.forEach((p) => { const d = tags.get(p) || tag(p), st = s.of(p), close = mode === 'close', x = bdX(st.x) - (close ? 118 : 0), y = close ? 900 : bdY(st.at - 0.2), show = !won && x > 40 && x < 1880 && y < 1090; d.root.style.visibility = show ? '' : 'hidden'; if (!show) return; d.name.style.display = close ? 'none' : 'inline-block'; d.num.style.marginLeft = close ? '0' : '14px'; d.root.style.transform = `translate(${Math.round(x)}px,${Math.round(Math.min(1010, y))}px)`; if (d.num.textContent !== String(st.step)) d.num.textContent = st.step; });
    if (rockets.m.visible) { rockets.u.uT.value += dt; rockets.u.uPx.value = UN.uPx.value; } paper.update(dt);
    for (let i = bits.length - 1; i >= 0; i--) { const o = bits[i]; o.t += dt; if (o.t > o.len) { bits.splice(i, 1); continue; } spark.put(o.x + o.vx * o.t, o.y + o.vy * o.t - 4 * o.t * o.t, o.z, { s: (1 - o.t / o.len) * 1.5, rx: o.t * 9, ry: o.t * 7, c: o.c }); }
  });
  const pop = (st, col, n = 12, up = 0) => { for (let i = 0; i < n && bits.length < 160; i++) { const a = Math.random() * 6.3; bits.push({ t: 0, len: 0.6 + Math.random() * 0.5, x: st.x, y: st.at + up, z: 0.7, vx: Math.cos(a) * (0.8 + Math.random() * 1.3), vy: 1.2 + Math.random() * 2.4, c: col }); } };
  s.each((p, a, st, i, dt, t) => {
    if (!st.col) { st.col = tint(p, 0); st.lit = tint(p, 0.12); st.neon = tint(p, 0.05); }
    // rising is steady, falling is a real drop with a bounce at the end
    if (st.step >= st.y - 0.001 && !st.v) st.y = Math.min(st.step, st.y + dt * (st.fast ? 5 : 1.35)); else if (st.wt < 0 || st.wt > 0.32) { st.v = (st.v || 0) - 14 * dt; st.y += st.v * dt; if (st.y <= st.step) { st.y = st.step; if (st.v < -1.2) { st.sv = -3; pop(st, white, 8, 0); } st.v = st.v < -1.2 ? -st.v * 0.35 : 0; } }
    st.shake *= Math.exp(-4 * dt); st.glow *= Math.exp(-2.5 * dt); st.sv += ((1 - st.sq) * 160 - st.sv * 9) * dt; st.sq = Math.max(0.45, Math.min(1.3, st.sq + st.sv * dt));
    const rising = st.step - st.y > 0.02, jx = Math.sin(t * 60) * st.shake * 0.07, x = X(i), y = BASE + (mode === 'close' ? level : st.y); st.x = x; st.at = y;
    if (!st.free && !won) { a.root.position.set(x + jx, y, 0); a.root.rotation.y = 0; a.root.scale.set(2 - st.sq, st.sq, 2 - st.sq); } if (won) return;
    if (st.wt >= 0) { const was = st.wt; st.wt += dt; const e = st.wt; if (was < 0.3 && e >= 0.3) { st.sq = 0.6; st.shake = 1; pop(st, gold, 14, CAR); w.bump(0.3); } if (e > 2.1) st.wt = -1; else { const off = Math.max(0, e - 1.5); ton.put(x + off * off * 5, y + CAR + 0.2 + (e < 0.3 ? (1 - e / 0.3) * 4 : 0) - off * off * 12 + off * 2.4, 0.1, { rz: -off * 5 }); } }
    const rc = st.double ? (Math.sin(t * 14) > 0 ? gold : white) : rising || st.glow > 0.15 ? white : st.lit, k = K;
    body.put(x + jx, y, 0, { c: st.col, sx: k, sz: k, sy: 1 }); trim.put(x + jx, y, 0, { sx: k, sz: k, sy: 1 }); glass.put(x + jx, y + CAR / 2, 0, { sx: k, sz: k, sy: CAR }); ring.put(x + jx, y + CAR - 0.06, 0, { rx: PI / 2, sx: k * 0.94, sy: k * 0.94, c: rc }); ring.put(x + jx, y - 0.1, 0, { rx: PI / 2, sx: k * 1.08, sy: k * 1.08, c: rc }); if (st.double) ring.put(x + jx, y + 0.2 + (t * 1.4 % 1) * 1.8, 0, { rx: PI / 2, sx: k * 1.02, sy: k * 1.02, c: gold });
    if (y - 0.3 > 0) tube.put(x, (y - 0.3) / 2, -0.6, { sx: rising ? 0.14 : 0.1, sy: y - 0.3, sz: 0.05, c: st.neon }); if (ROOF - y - CAR - 0.3 > 0) tube.put(x, (ROOF + y + CAR + 0.3) / 2, -0.3, { sx: 0.022, sy: ROOF - y - CAR - 0.3, sz: 0.02, c: gold });
    if (rising && Math.random() < dt * 16) pop(st, st.double ? gold : st.lit, 1, -0.3);
  });
  return {
    dom,
    /** 'close' (at which floor the row of lifts hangs) or 'tower'; an instant cut unless soft */
    view(m, at, soft) { mode = m; if (at !== undefined) level = at; if (!soft) snap = true; },
    /** push in on one or a few people; board x where they should stand */
    focus(ps, x = 960) { mode = 'focus'; who = ps; ox = x; }, stage(k) { stage = k; flash = 1; },
    set(p, n) { const st = s.of(p); st.step = st.y = n; }, go(p, n, fast) { const st = s.of(p); st.fast = !!fast; if (n > st.step) { st.glow = 1; pop(st, st.lit || white, 8, 0.2); } st.step = n; },
    press(p) { const st = s.of(p); st.glow = 1; st.sv = -1.6; pop(st, st.lit || white, 6, 1.1); }, double(p, on) { const st = s.of(p); st.double = on; if (on) pop(st, gold, 14, 1.1); }, jam(p) { const st = s.of(p); st.shake = 1; pop(st, hot, 6, 1.1); },
    /** a one-ton weight lands on somebody's lift */
    squash(p, n) { const st = s.of(p); st.wt = 0; st.step = n; },
    /** the roof: winners hop out to the trophy, the others come up to clap, and the sky goes off */
    win(ps) {
      won = ps; stage = 4; const k = ps.length, gap = Math.min(1.25, 4.6 / k), rest = ctx.players.filter((p) => !ps.includes(p)), spots = [-1.95, -2.65, 3.35, -3.3]; cup.position.x = k === 1 ? 0.95 : 0; if (k > 1) { cup.position.z = -4.1; cup.position.y = 0.3; }
      w.shot({ pos: [0.35, ROOF + 2.1, 6.2], look: [0.35, ROOF + 1.3, -2.4], fov: 40 }, 0); if (k === 1) w.shot({ pos: [0.2, ROOF + 1.5, 3.1], look: [0.25, ROOF + 0.95, -2.4], fov: 40 }, 4200);
      rest.forEach((p, i) => { const a = w.actor(p), x = k > 1 && i < 2 ? (i ? 3.6 : -3.6) : spots[i % 4]; if (a) { a.root.scale.setScalar(0.95); a.put(new T.Vector3(x, ROOF, -3.5 - (i % 2) * 0.3), x < 0 ? 0.45 : -0.45); } });
      ps.forEach((p, i) => { const a = w.actor(p), st = s.of(p); st.free = true; if (!a) return; const x = k === 1 ? -0.75 : (i - (k - 1) / 2) * gap; a.root.scale.setScalar(1); a.put(new T.Vector3(x + (x < 0 ? -1.2 : 1.2), ROOF + 0.6, 0.2), 0); a.go(new T.Vector3(x, ROOF, k === 1 ? -2.3 : -2.1), 800, { arc: 0.9 }); const c = crownMesh(); a.hold(c, 'head'); let q = 0; w.tick((dt) => { q = Math.min(1, q + dt * 1.1); c.position.y = 0.62 + (1 - q) * (1 - q) * 2.6; c.rotation.y = (1 - q) * 9; }); });
      rockets.u.uT.value = 0; rockets.m.visible = true; paper.fire();
    },
  };
}
