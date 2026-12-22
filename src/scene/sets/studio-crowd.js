// The live audience: cartoon people in three draw calls. All movement happens in the vertex shader, driven by a handful of moods.
import * as T from '../vendor/three.js';
import { part, melt, dice, arc } from './studio-geo.js';
const sph = (r, a = 10, b = 7) => new T.SphereGeometry(r, a, b), W = '#ffffff';
// tag: 0 shirt, 1 skin, 2 hair, 3 painted as is, 4 mouth, 5 glow stick
function person(kind) {
  const L = [part(new T.LatheGeometry([[0.27, 0], [0.25, 0.3], [0.2, 0.55], [0.13, 0.64], [0.001, 0.66]].map(([x, y]) => new T.Vector2(x, y)), 8), W, { s: [1, 1, 0.8] }), part(sph(0.255, 9, 6), W, { p: [0, 0.87, 0], s: [1, 1.04, 0.95], tag: 1 })];
  for (const s of [1, -1]) {
    L.push(part(new T.CylinderGeometry(0.062, 0.052, 0.36, 6, 1, true), W, { p: [s * 0.23, 0.38, 0], side: s }), part(new T.OctahedronGeometry(0.095), W, { p: [s * 0.23, 0.16, 0], side: s, tag: 1 }));
    L.push(part(sph(0.078, 6, 4), W, { p: [s * 0.095, 0.92, 0.205], s: [1, 1.2, 0.6], tag: 3 }), part(sph(0.036, 5, 3), '#160a2c', { p: [s * 0.088, 0.915, 0.25], s: [1, 1.25, 0.5], tag: 3 }));
  }
  for (const s of [1, -1]) L.push(part(new T.PlaneGeometry(0.115, 0.028), W, { p: [s * 0.1, 1.035, 0.212], r: [-0.4, 0, 0], tag: 6, side: 0 }));
  { const m = new T.CircleGeometry(0.092, 8, Math.PI, Math.PI), q = m.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i) + 0.81; q.setZ(i, Math.sqrt(Math.max(0, 0.0655 - x * x - (y - 0.87) * (y - 0.87))) + 0.012); q.setY(i, y); } L.push(part(m, '#8a1238', { tag: 4 })); }
  if (kind === 0) L.push(part(new T.SphereGeometry(0.285, 9, 4, 0, 6.3, 0, 1.5), W, { p: [0, 0.92, -0.03], r: [-0.25, 0, 0], tag: 2 }), part(sph(0.13, 6, 5), W, { p: [0, 1.24, -0.03], tag: 2 }));
  if (kind === 1) { L.push(part(new T.SphereGeometry(0.29, 9, 4, 0, 6.3, 0, 1.45), W, { p: [0, 0.92, -0.03], r: [-0.2, 0, 0], tag: 2 })); for (const s of [1, -1]) L.push(part(sph(0.13, 6, 5), W, { p: [s * 0.29, 0.86, -0.05], s: [0.8, 1.5, 0.9], tag: 2 })); L.push(part(new T.CylinderGeometry(0.024, 0.024, 0.42, 6), W, { p: [0.23, 0, 0.05], side: 1, tag: 5 })); }
  if (kind === 2) { L.push(part(new T.SphereGeometry(0.275, 9, 3, 0, 6.3, 0, 1.15), W, { p: [0, 0.91, -0.03], r: [-0.2, 0, 0], tag: 2 })); for (let i = 0; i < 5; i++) L.push(part(new T.ConeGeometry(0.1, 0.24, 5), W, { p: [(i - 2) * 0.095, 1.17 - Math.abs(i - 2) * 0.045, -0.02], r: [0, 0, -(i - 2) * 0.38], tag: 2 })); }
  return melt(L);
}
/** the first rows are seen close up: lids that blink, noses, ears, cheeks, hair in locks, collars, proper hands */
function star(kind) {
  const S = (r, col, o, a = 10, b = 6) => part(sph(r, a, b), col, o), L = [part(new T.LatheGeometry([[0.285, 0], [0.275, 0.16], [0.25, 0.34], [0.225, 0.48], [0.17, 0.57], [0.09, 0.61], [0.075, 0.68]].map(([x, y]) => new T.Vector2(x, y)), 16), W, { s: [1, 1, 0.8] }), part(new T.TorusGeometry(0.1, 0.03, 4, 10), kind === 1 ? '#ffd35a' : W, { p: [0, 0.605, 0.005], r: [1.45, 0, 0], tag: 3 }), S(0.255, W, { p: [0, 0.87, 0], s: [1, 1.05, 0.95], tag: 1 }, 14, 10), S(0.13, W, { p: [0, 0.745, 0.075], s: [1.35, 0.85, 1.15], tag: 1 }), S(0.042, W, { p: [0, 0.845, 0.262], s: [1, 0.9, 1], tag: 8 }, 9, 7)];
  for (const s of [1, -1]) {
    L.push(part(new T.CapsuleGeometry(0.062, 0.27, 2, 7), W, { p: [s * 0.235, 0.385, 0], side: s }), S(0.068, W, { p: [s * 0.235, 0.165, 0], s: [1, 1.15, 0.7], side: s, tag: 1 }, 7, 5), part(new T.CapsuleGeometry(0.021, 0.05, 1, 5), W, { p: [s * 0.175, 0.15, 0.02], r: [0, 0, s * -0.7], side: s, tag: 1 })); for (let f = 0; f < 3; f++) L.push(part(new T.CapsuleGeometry(0.02, 0.05, 1, 4), W, { p: [s * 0.235 + (f - 1) * 0.036, 0.085, 0], side: s, tag: 1 }));
    L.push(S(0.05, W, { p: [s * 0.248, 0.85, 0], s: [0.55, 1.15, 0.9], tag: 1 }, 6, 5), S(0.045, W, { p: [s * 0.135, 0.8, 0.185], s: [1.1, 0.75, 0.5], tag: 8 }, 8, 6));
    L.push(S(0.08, '#ffffff', { p: [s * 0.095, 0.92, 0.195], s: [1, 1.2, 0.65], tag: 3 }, 9, 6), S(0.041, kind === 0 ? '#2f7fe0' : kind === 1 ? '#3aa04a' : '#8a4a1c', { p: [s * 0.09, 0.915, 0.234], s: [1, 1.2, 0.35], tag: 3 }, 8, 4), S(0.024, '#0c0618', { p: [s * 0.089, 0.915, 0.2465], s: [1, 1.2, 0.35], tag: 3 }, 7, 3), S(0.0095, '#ffffff', { p: [s * 0.089 + 0.013, 0.934, 0.255], tag: 3 }, 4, 3));
    L.push(part(new T.SphereGeometry(0.089, 12, 5, 0, 6.29, 0, 1.5), W, { p: [s * 0.095, 0.922, 0.19], s: [1.02, 1.2, 0.72], tag: 7, side: 0 }), part(new T.CapsuleGeometry(0.0145, 0.085, 1, 5), W, { p: [s * 0.1, 1.045, 0.213], r: [0.3, 0, Math.PI / 2 + s * 0.12], tag: 6 }));
  }
  { const m = new T.CircleGeometry(0.098, 14, Math.PI, Math.PI), q = m.attributes.position, z = (x, y) => Math.sqrt(Math.max(0, 0.0655 - x * x - (y - 0.87) * (y - 0.87))) + 0.022; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i) * 0.95 + 0.8; q.setZ(i, z(x, y)); q.setY(i, y); } L.push(part(m, '#6a0c2a', { tag: 4 })); L.push(part(new T.BoxGeometry(0.135, 0.02, 0.008), '#ffffff', { p: [0, 0.789, z(0, 0.789) + 0.004], tag: 4 }), S(0.04, '#ff6f86', { p: [0, 0.735, z(0, 0.735) - 0.004], s: [1.1, 0.5, 0.3], tag: 4 }, 8, 6)); }
  const hair = (r, x, y, z, sx = 1, sy = 1, sz = 1) => L.push(S(r, W, { p: [x, y, z], s: [sx, sy, sz], tag: 2 }, 7, 5)); L.push(part(new T.SphereGeometry(0.283, 13, 6, 0, 6.29, 0, 1.55), W, { p: [0, 0.905, -0.03], r: [-0.42, 0, 0], tag: 2 }));
  if (kind === 0) { hair(0.12, 0, 1.235, -0.06); hair(0.075, 0.07, 1.31, -0.05); hair(0.075, -0.06, 1.32, -0.07); for (let i = 0; i < 6; i++) hair(0.07, (i - 2.5) * 0.08, 1.105 - Math.abs(i - 2.5) * 0.03, 0.165 - Math.abs(i - 2.5) * 0.03, 1.1, 0.7, 0.7); }
  if (kind === 1) { for (const s of [1, -1]) for (let i = 0; i < 3; i++) hair(0.115 - i * 0.018, s * (0.29 + i * 0.03), 0.95 - i * 0.15, -0.06, 0.85, 1.1, 0.9); for (let i = 0; i < 5; i++) hair(0.075, (i - 2) * 0.09, 1.1 - Math.abs(i - 2) * 0.035, 0.17 - Math.abs(i - 2) * 0.03, 1.1, 0.6, 0.7); L.push(part(new T.CylinderGeometry(0.024, 0.024, 0.42, 8), W, { p: [0.235, 0, 0.05], side: 1, tag: 5 })); }
  if (kind === 2) { for (let i = 0; i < 7; i++) L.push(part(new T.ConeGeometry(0.075, 0.23, 7), W, { p: [(i - 3) * 0.075, 1.17 - Math.abs(i - 3) * 0.035, 0.04 - (i % 2) * 0.09], r: [0.15 - (i % 2) * 0.4, 0, -(i - 3) * 0.28], tag: 2 })); for (const s of [1, -1]) { L.push(part(new T.TorusGeometry(0.098, 0.014, 4, 14), '#1b1030', { p: [s * 0.105, 0.915, 0.262], tag: 3 })); } L.push(part(new T.BoxGeometry(0.04, 0.014, 0.014), '#1b1030', { p: [0, 0.925, 0.268], tag: 3 })); }
  return melt(L);
}
const VERT = `attribute vec3 aSkin; attribute vec3 aHair; attribute vec3 aWho; attribute float aTag; attribute float aSide;
uniform float uT, uUp, uClap, uJump, uGasp, uLaugh, uWave, uCrowd, uRich; varying vec3 vPaint; varying float vGlow;
void rot(inout vec2 v, float a){ float c = cos(a), s = sin(a); v = vec2(c*v.x - s*v.y, s*v.x + c*v.y); }`;
const MOVE = `vec3 transformed = position; { float ph = aWho.x * 6.283, keen = 0.55 + 0.45 * aWho.y;
 float front = uWave * 1.5 - 0.25, w = uWave > 0.0 ? smoothstep(0.17, 0.0, abs(aWho.z - front)) : 0.0;
 float now = smoothstep(0.93, 0.97, sin(uT * 0.45 + aWho.x * 40.0)); float up = clamp(max(uUp * step(1.0 - uUp * 1.05, fract(aWho.y * 7.3)), now * step(0.0, aSide)) + w, 0.0, 1.0), cl = uClap * (1.0 - up);
 if (aSide != 0.0) { vec3 q = transformed - vec3(aSide * 0.21, 0.54, 0.0);
  float a = 0.28 + 0.1 * sin(uT * 1.7 + ph) + up * (2.35 + 0.35 * sin(uT * 9.0 + ph)); a = mix(a, 0.12, cl); a = mix(a, 1.9, uGasp * (1.0 - up)); rot(q.xy, aSide * a);
  float f = cl * 1.45 + uGasp * 0.9 + uLaugh * 0.7; vec2 yz = q.yz; rot(yz, -f); q.yz = yz; vec2 xz = q.xz; rot(xz, aSide * cl * (0.5 + 0.34 * sin(uT * 17.0 + ph))); q.xz = xz; transformed = q + vec3(aSide * 0.21, 0.54, 0.0); }
 if (aTag == 4.0) { vec3 m = vec3(0.0, 0.81, 0.24); float o = 0.55 + 0.5 * fract(aWho.y * 3.3) + 0.6 * max(max(uUp, uLaugh), uGasp * 1.3); transformed = m + (transformed - m) * vec3(mix(0.85 + 0.3 * aWho.x, 0.7, uGasp), o, 1.0); }
 if (aTag > 5.5 && aTag < 6.5) { float sx = sign(position.x), tilt = (fract(aWho.x * 9.1) - 0.72) * 0.7 - uGasp * 0.5; vec2 k = transformed.xy - vec2(sx * 0.1, 1.035); rot(k, sx * tilt); transformed.xy = k + vec2(sx * 0.1, 1.035 + 0.035 * fract(aWho.y * 5.7) + 0.05 * max(uGasp, uUp)); }
 if (aTag > 2.5 && aTag < 3.5 && uRich < 0.5) { float lid = fract(aWho.x * 4.7); transformed.y = 0.92 + (transformed.y - 0.92) * mix(lid > 0.7 ? 0.62 : 1.0, 1.12, max(uGasp, uUp)); }
 if (aTag > 6.5 && aTag < 7.5) { float bl = smoothstep(0.985, 0.995, sin(uT * (0.9 + aWho.y) + ph * 3.0)), half1 = 0.75 - 0.4 * fract(aWho.x * 4.7); vec2 l = transformed.yz - vec2(0.92, 0.19); rot(l, mix(-half1 - 0.35 * max(uGasp, uUp), 0.95, bl)); transformed.yz = l + vec2(0.92, 0.19); }
 vec2 xy = transformed.xy; rot(xy, 0.07 * sin(uT * (1.5 + 0.6 * aWho.y) + ph) * (1.0 + uUp)); transformed.xy = xy;
 vec2 b = transformed.yz; rot(b, uGasp * -0.22 + uLaugh * (0.14 + 0.16 * sin(uT * 13.0 + ph))); transformed.yz = b;
 float hop = abs(sin(uT * (6.0 + aWho.y) + ph)); transformed.y += uJump * keen * hop * 0.34 + w * 0.34; }
 vPaint = aTag < 0.5 ? instanceColor : aTag < 1.5 ? aSkin : aTag < 2.5 ? aHair : aTag > 7.5 ? aSkin * vec3(1.12, 0.8, 0.78) : aTag > 6.5 ? aSkin * 0.86 : aTag > 5.5 ? aHair * 0.55 : aTag > 4.5 ? instanceColor.gbr * 1.6 : color; { vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float sd = smoothstep(-3.0, 3.0, wp.x), rowd = smoothstep(3.6, 0.2, wp.y), sweep = 0.75 + 0.35 * sin(wp.x * 0.7 + wp.y * 0.9 - uT * 1.1); vec3 wash = mix(vec3(1.0, 0.42, 0.86), vec3(0.42, 0.66, 1.0), sd); vPaint *= mix(wash, vec3(1.0, 0.94, 0.88), 0.25 + 0.4 * rowd) * (0.42 + 0.5 * rowd) * sweep * (1.0 + 0.55 * max(uUp, uWave > 0.0 ? 0.6 : 0.0)); } vPaint *= uCrowd; if (aTag > 0.5 && aTag < 1.5) vPaint = vPaint * (0.8 + 0.35 * smoothstep(0.65, 1.0, position.y)) + 0.035; vGlow = aTag > 4.5 && aTag < 5.5 ? 2.0 : 0.0;`;
/** returns {root, count} */
export function crowd(low, U) {
  const root = new T.Group(), rnd = dice(77), rows = low ? 4 : 6, cz = 1, R0 = 9.6, DR = 0.86, H0 = 0.4, DH = 0.62, A0 = 0.45, A1 = 1.08, seats = [], steps = [], strips = [];
  for (let i = 0; i < rows; i++) for (const s of [-1, 1]) {
    const r = R0 + i * DR, y = H0 + i * DH, a = s > 0 ? A0 : -A1, b = s > 0 ? A1 : -A0;
    steps.push(part(arc(r - 0.42, i ? y - DH : 0, r - 0.42, y, a, b, 18, cz), '#3a1290'), part(arc(r - 0.42, y, r + DR - 0.42, y, a, b, 18, cz), '#1c0850'));
    strips.push(part(arc(r - 0.44, y - 0.15, r - 0.44, y - 0.04, a, b, 18, cz), i % 2 ? '#ff2c97' : '#19d3ff', { tag: i }));
    const n = Math.floor(r * (A1 - A0) / (low ? 0.92 : 0.66)); for (let k = 0; k < n; k++) { const t = a + (b - a) * (k + 0.5 + (i % 2 ? 0.22 : -0.22)) / n; seats.push({ x: Math.sin(t) * r, y, z: cz - Math.cos(t) * r, ry: -t * 0.75, row: i, u: (t / A1 + 1) / 2 }); }
  }
  // inner ends of the stands
  for (const s of [-1, 1]) for (let i = 0; i < rows; i++) { const r = R0 + i * DR - 0.42 + DR / 2, y = H0 + i * DH; steps.push(part(new T.PlaneGeometry(DR, y), '#2a0d70', { p: [s * Math.sin(A0) * r, y / 2, cz - Math.cos(A0) * r], r: [0, s > 0 ? -Math.PI / 2 - A0 : Math.PI / 2 + A0, 0] })); }
  const step = new T.Mesh(melt(steps), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); root.add(step);
  root.add(new T.Mesh(melt(strips), new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: 'attribute float aTag; attribute vec3 color; varying vec3 c; varying float k; varying float x; void main(){ c = pow(color, vec3(0.4545)); k = aTag; x = position.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uT, uDim, uUp; varying vec3 c; varying float k; varying float x; void main(){ float p = 0.6 + 0.4 * sin(abs(x) * 2.2 - uT * (3.0 + 6.0 * uUp) + k); gl_FragColor = vec4(mix(c, vec3(1.0), 0.25 * p) * p * (0.15 + 0.85 * uDim), 1.0); }' })));
  const make = (rich) => { const mat = rich ? new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, envMapIntensity: 0.4 }) : new T.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, { uRich: { value: rich ? 1 : 0 } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', MOVE); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPaint; varying float vGlow;').replace('#include <color_fragment>', 'diffuseColor.rgb = vPaint;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vPaint * (vGlow + 0.04);'); }; mat.customProgramCacheKey = () => 'crowd' + rich; return mat; };
  const shirts = ['#ff3b6b', '#ffb000', '#19c7ff', '#7b3bff', '#2ee07a', '#ff7a1c', '#ff5fd0', '#2b6bff', '#fff0d0', '#f5e02a'], skins = ['#ffd2b0', '#f0b088', '#c98256', '#a0643e', '#7a4a30', '#ffc49a'], hairs = ['#2a1710', '#6b3518', '#d8902c', '#f3d06a', '#151018', '#b23a1c', '#ff4fb0', '#3fd0e8', '#8a8a98'];
  const by = [[], [], [], [], [], []]; seats.forEach((q) => by[Math.floor(rnd() * 3) + (!low && q.row < 2 && Math.abs(q.x) < 7.6 ? 3 : 0)].push(q)); const plain = make(false), rich = low ? plain : make(true); const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
  by.forEach((list, kind) => {
    if (!list.length) return; const n = list.length, g = kind > 2 ? star(kind - 3) : person(kind), m = new T.InstancedMesh(g, kind > 2 ? rich : plain, n), skin = new Float32Array(n * 3), hair = new Float32Array(n * 3), who = new Float32Array(n * 3), c = new T.Color(), pick = (a) => c.set(a[Math.floor(rnd() * a.length)]);
    list.forEach((q, i) => { const k = 0.98 + rnd() * 0.2; M.compose(new T.Vector3(q.x + (rnd() - 0.5) * 0.1, q.y, q.z), Q.setFromEuler(E.set(0, q.ry, 0)), new T.Vector3(k * (0.95 + rnd() * 0.2), k, k)); m.setMatrixAt(i, M); m.setColorAt(i, pick(shirts)); pick(skins).toArray(skin, i * 3); pick(hairs).toArray(hair, i * 3); who[i * 3] = rnd(); who[i * 3 + 1] = rnd(); who[i * 3 + 2] = q.u; });
    g.setAttribute('aSkin', new T.InstancedBufferAttribute(skin, 3)); g.setAttribute('aHair', new T.InstancedBufferAttribute(hair, 3)); g.setAttribute('aWho', new T.InstancedBufferAttribute(who, 3)); m.frustumCulled = false; root.add(m);
  });
  return { root, step, strip: root.children[1], count: seats.length };
}
