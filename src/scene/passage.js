// The way between the studio and the jungle: boughs close in over the live picture, the camera runs down a track through the undergrowth for as long as the next place needs, and the end of it opens on that place.
// It is drawn over the show's own scene (world.film), so there is no cut, no black and no waiting picture. No lamps, so nothing else has to be compiled again.
// Every plant is a picture of a modelled one (tools/blender/passage_make.py), taken twice: in soft light from the front, and with only the sun behind it. The shader mixes the two, so the light at the end shines through the leaves.
// Plants keep their place in the world: ferns stand on the ground, boughs come from the sides, vines hang. All of it is one draw call, sorted from the back to the front.
import * as T from './vendor/three.js';
import { patient } from '../shared/fetch.js';

const LONG = 24, TAN = Math.tan(25 * Math.PI / 180), OPEN = 2.15, EYE = 1.22, SIZE = 28;
/** three ways through. bend: where the track leads (x, y per metre squared), roll: how the camera turns, speed in metres a second; deep: the dark between the leaves, light: what is waiting at the end, sun: what shines through the leaves, sky: the light from above,
 *  warm: how much of the sky's light is sun, mist: how thick the air is, grow: how many of each plant stand along the track */
export const WAYS = [
  { name: 'low', bend: [0.005, 0.001], roll: 0.05, speed: 8.5, deep: '#050b08', light: '#f6e3b0', sun: '#ffe08a', sky: '#8fae9c', warm: 0.8, mist: 0.75, grow: { fern: 34, split: 16, grass: 22, bush: 22, banana: 10, trunk: 14, bough: 30, fan: 12, vine: 10, curtain: 14 } }, // straight in, late sun at the end
  { name: 'fall', bend: [-0.002, -0.008], roll: -0.16, speed: 10.5, deep: '#040a0c', light: '#d6ebe4', sun: '#d8f0c4', sky: '#7fa7ac', warm: 0.35, mist: 1.1, grow: { fern: 30, split: 26, grass: 8, bush: 18, banana: 24, trunk: 12, bough: 16, fan: 28, vine: 20, curtain: 10 } }, // downhill, cool light through mist
  { name: 'climb', bend: [0.002, 0.007], roll: 0.12, speed: 9.5, deep: '#090b05', light: '#ffeab4', sun: '#ffd766', sky: '#a3aa86', warm: 1, mist: 0.6, grow: { fern: 22, split: 10, grass: 34, bush: 24, banana: 8, trunk: 18, bough: 38, fan: 8, vine: 14, curtain: 22 } }, // up towards the crowns
];
/** what is where in the picture: which way it grows, its left, right, foot and top in metres, and its corners in the picture. Written by passage_make.py pack */
const CELLS = {
  bough: ['side', -0.05, 2.35, -1.05, 0.75, 0.00293, 0.60059, 0.26514, 0.99414],
  vine: ['down', -0.42, 0.42, -2.35, 0.05, 0.27002, 0.6123, 0.33691, 0.99414],
  curtain: ['down', -0.75, 0.75, -2.05, 0.05, 0.3418, 0.61816, 0.47607, 0.99414],
  fan: ['side', -0.05, 2.05, -1.0, 0.85, 0.48096, 0.62695, 0.68945, 0.99414],
  trunk: ['up', -0.95, 0.95, -0.05, 3.2, 0.69434, 0.63281, 0.80029, 0.99414],
  banana: ['up', -1.25, 1.25, -0.04, 2.02, 0.00293, 0.23828, 0.2168, 0.59082],
  split: ['up', -1.05, 1.05, -0.04, 1.42, 0.22168, 0.30078, 0.43018, 0.59082],
  fern: ['up', -1.15, 1.15, -0.06, 1.24, 0.43506, 0.33203, 0.66357, 0.59082],
  bush: ['up', -1.2, 1.2, -0.06, 1.3, 0.66846, 0.34766, 0.8833, 0.59082],
  grass: ['up', -0.7, 0.7, -0.04, 1.16, 0.00293, 0.01367, 0.12842, 0.22852],
};
const VERT = `attribute vec4 aAt, aTurn, aBox, aCell, aOut; uniform float uFly, uGap, uTime, uSpeed; uniform vec2 uBend; varying vec2 vUv, vRun; varying vec4 vCell, vLook; varying vec3 vP; varying float vRoot;
void main() {
  float z = mod(aAt.z - uFly, ${LONG.toFixed(1)}) + 0.2, size = aAt.w; vec2 q = mix(aBox.xy, aBox.zw, position.xy), out2 = aOut.xy;
  float near = exp(-z * 1.1), sway = sin(uTime * 1.4 + aTurn.w * 40.0) * 0.03 + near * (0.25 + 0.12 * sin(uTime * 8.0 + aTurn.w * 60.0)); // the air of whoever runs past
  float bow = dot(q, q) * 0.09 * (sway * 4.0 + aTurn.z), c = cos(aTurn.x), s = sin(aTurn.x); // the free end moves, the root stays
  vec2 p2 = vec2(q.x * c - q.y * s, q.x * s + q.y * c); p2.x *= aTurn.y < 0.0 ? -1.0 : 1.0; float yaw = (abs(aTurn.y) - 1.0) * sign(aTurn.y);
  vec3 p = vec3(p2.x * cos(yaw), p2.y, -p2.x * sin(yaw)) * size; p.z += bow * size; p.xy += out2 * sway * length(q) * 0.5 * size;
  float need = 0.35 + max(uGap, 0.0) * z * ${TAN.toFixed(4)} * 1.12, push = max(0.0, need - aOut.z) + near * 0.55 * aOut.w; // the hole in the middle pushes everything outwards
  vec3 at = vec3(aAt.xy + out2 * push, 0.0) + p; at.xy += uBend * z * z; at.z -= z; vP = at; vUv = mix(aCell.xy, aCell.zw, position.xy); vCell = aCell; vRoot = min(aBox.x > -0.1 ? position.x : aBox.y < -1.5 ? 1.0 - position.y : aBox.w > 3.0 ? min(position.y, 0.6 - 0.6 * position.y) : position.y, 0.06 + 3.0 * min(position.x, 1.0 - position.x)); vLook = vec4(z, aTurn.w, fract(aTurn.w * 7.31), size);
  // how far it moves over the picture while the shutter is open
  vec2 rush = at.xy * uSpeed * 0.02 / max(z, 0.5); vec2 l = vec2(rush.x * (aTurn.y < 0.0 ? -1.0 : 1.0) / max(0.5, cos(yaw)), rush.y); l = vec2(l.x * c + l.y * s, l.y * c - l.x * s) / size; vRun = l / (aBox.zw - aBox.xy) * (aCell.zw - aCell.xy);
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}`;
const FRAG = `uniform sampler2D uFront, uBack; uniform vec3 uDeep, uLight, uSun, uSky; uniform vec2 uEnd; uniform float uGlow, uWarm, uMist, uFly; varying vec2 vUv, vRun; varying vec4 vCell, vLook; varying vec3 vP; varying float vRoot;
void main() {
  float z = vLook.x, soft = 2.6 * smoothstep(2.6, 0.6, z) + 0.6 * smoothstep(12.0, 22.0, z); vec4 c = vec4(0.0); vec2 lo = vCell.xy + 0.002, hi = vCell.zw - 0.002;
  #if TAPS > 1
  if (dot(vRun, vRun) > 0.000009) { float grain = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))); for (int i = 0; i < TAPS; i++) { vec2 w = vUv + vRun * ((float(i) + grain) / float(TAPS) - 0.5), e = step(lo, w) * step(w, hi); vec4 t = texture2D(uFront, clamp(w, lo, hi), soft); t.a *= e.x * e.y; c += vec4(t.rgb * t.a, t.a); } c.rgb /= max(c.a, 0.001); c.a /= float(TAPS); } else
  #endif
  c = texture2D(uFront, vUv, soft);
  float a = c.a * smoothstep(0.0, 0.16, vRoot) * smoothstep(0.35, 1.1, z) * smoothstep(${LONG.toFixed(1)}, ${(LONG - 2.5).toFixed(1)}, z); if (a < 0.012) discard;
  vec3 leaf = c.rgb * c.rgb, back = texture2D(uBack, vUv, soft).rgb; back *= back; leaf = mix(leaf, leaf * vec3(1.25, 1.02, 0.62), vLook.z * 0.5) * (0.8 + 0.4 * vLook.y);
  vec2 q = vP.xy / max(0.2, -vP.z) / ${TAN.toFixed(4)}; float r = length(q - uEnd), end = exp(-r * r * 1.7), along = vP.z - uFly; // patches of sun lie on the track and stay where they are while we run through them
  float spot = smoothstep(0.35, 0.95, sin(along * 0.9 + vP.x * 0.8) * 0.5 + 0.5 + 0.35 * sin(along * 2.3 - vP.y * 1.7)), high = smoothstep(-1.4, 2.2, vP.y);
  vec3 l = leaf * uSky * (0.42 + 1.0 * high) + leaf * uSun * uWarm * spot * (0.6 + 0.9 * high) * 2.2 + back * uSun * (0.24 + 0.7 * spot + (0.5 + 2.4 * uGlow) * end);
  l *= 0.12 + 0.88 * smoothstep(0.5, 3.6, z); // what brushes past the lens is only a shadow
  float far = 1.0 - exp(-max(0.0, z - 2.5) * 0.085 * uMist); vec3 haze = uDeep * 1.6 + uLight * mix(uSky * 1.5, vec3(1.0), uGlow) * (0.12 + 1.25 * uGlow) * (0.16 + 0.84 * end); l = mix(l, haze, far);
  gl_FragColor = vec4(sqrt(l / (1.0 + 0.35 * l)) * a, a);
}`;
const BACK = `uniform sampler2D uFront; uniform vec3 uDeep, uLight, uSun, uSky; uniform float uGap, uGlow, uTime, uFly, uWarm, uMist; uniform vec2 uEnd; varying vec2 q;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
vec3 leaves(vec2 p) { p = abs(fract(p) * 2.0 - 1.0) * 0.8 + 0.1; vec4 t = texture2D(uFront, mix(vec2(0.6685, 0.3477), vec2(0.8833, 0.5), p), 5.0); return t.rgb * t.rgb * t.a; }
void main() {
  vec2 d = q - uEnd * (1.0 - min(1.0, uGap)); float r = length(d), t = atan(d.y, d.x), ray = 0.5 + 0.28 * sin(t * 7.0 + uTime * 0.21) + 0.22 * sin(t * 17.0 - uTime * 0.33), g = uGlow, end = exp(-r * r * 1.7);
  vec3 far = (leaves(q * vec2(0.42, 0.6) + 0.2) * 0.7 + leaves(q.yx * vec2(0.7, 0.5) + vec2(0.4, 0.7)) * 0.5) * uSky * (0.25 + 0.75 * smoothstep(0.2, 1.2, r)) * 0.5; // the thicket: no gaps to look out through
  float y = uEnd.y - 0.06 - q.y; if (y > 0.0) { float z = ${EYE.toFixed(2)} / (y * ${TAN.toFixed(4)}); vec2 w = vec2((q.x - uEnd.x) * ${TAN.toFixed(4)} * z, z + uFly); float m = n(w * vec2(1.3, 0.9)), f = n(w * vec2(9.0, 5.0)) * 0.5 + n(w * vec2(23.0, 9.0)) * 0.5, spot = smoothstep(0.35, 0.95, sin(-w.y * 0.9 + w.x * 0.8) * 0.5 + 0.5 + 0.35 * sin(-w.y * 2.3));
    vec3 e = mix(vec3(0.055, 0.032, 0.016), vec3(0.035, 0.055, 0.014), smoothstep(0.4, 0.75, m + abs(w.x) * 0.2)) * (0.45 + 1.1 * f); e = e * uSky * 1.6 + e * uSun * spot * 5.0 * uWarm; e = mix(e * smoothstep(0.6, 3.0, z), uDeep * 1.6 + uLight * mix(uSky * 1.5, vec3(1.0), g) * (0.12 + 1.1 * g) * (0.2 + 0.8 * end), 1.0 - exp(-max(0.0, z - 2.5) * 0.085 * uMist)); far = mix(far, e, smoothstep(0.0, 0.2, y) * smoothstep(4.5, 1.8, abs(w.x))); }
  vec3 c = uDeep * 1.4 + far; c = mix(c, uLight * mix(uSky * 1.5, vec3(1.0), g) * 1.7, (0.12 + 0.88 * g) * exp(-r * r * mix(9.0, 2.0, g))) + uLight * (0.04 + 0.2 * g) * mix(1.0, ray, smoothstep(0.05, 0.5, r)) * exp(-r * 1.9);
  float a = uGap < 0.002 ? 1.0 : max(smoothstep(uGap * 0.8, uGap * 1.5 + 0.02, r), 1.0 - smoothstep(0.02, 0.12, uGap)); /* the last of the hole fades: no dark dot is left in the light, however few pictures a second there are */ gl_FragColor = vec4(sqrt(c / (1.0 + 0.35 * c)) * a, a);
}`;
// shafts of sun across the track, and specks that stream past: light only, laid over the rest
const AIRV = `attribute vec4 aAt, aTurn; uniform float uFly, uGap, uSpeed; uniform vec2 uBend; varying vec3 vA; varying vec2 vQ;
void main() {
  float z = mod(aAt.z - uFly * (aTurn.w > 0.5 ? 1.0 : 1.06), ${LONG.toFixed(1)}) + 0.3; vec2 q = position.xy * 2.0 - 1.0; vec3 at;
  if (aTurn.w > 0.5) { vec2 y = vec2(sin(aTurn.x), cos(aTurn.x)); at = vec3(aAt.xy + y * q.y * aTurn.z + vec2(y.y, -y.x) * q.x * aTurn.y, 0.0); vA = vec3(smoothstep(2.0, 5.0, z) * smoothstep(20.0, 12.0, z) * aAt.w, 1.0, 0.0); }
  else { vec2 c = aAt.xy, d = normalize(c); float run = 0.012 + length(c) * uSpeed * 0.018 / z; at = vec3(c + d * q.y * run + vec2(-d.y, d.x) * q.x * 0.012, 0.0); vA = vec3(smoothstep(0.6, 2.0, z) * smoothstep(16.0, 7.0, z) * aAt.w, 0.0, 0.0); }
  vA.x *= smoothstep(0.5, 0.0, uGap); at.xy += uBend * z * z; at.z -= z; vQ = q; gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}`;
const AIRF = `uniform vec3 uSun; uniform float uGlow; varying vec3 vA; varying vec2 vQ; void main() { float w = 1.0 - vQ.x * vQ.x, h = 1.0 - vQ.y * vQ.y; float a = vA.y > 0.5 ? w * w * smoothstep(-1.0, 0.6, vQ.y) * smoothstep(1.0, 0.7, vQ.y) : w * h; gl_FragColor = vec4(uSun * a * vA.x * (0.6 + 0.6 * uGlow), 0.0); }`;

const ease = (k) => k * k * (3 - 2 * k), c3 = (h) => { const c = new T.Color(); c.setHex(parseInt(h.slice(1), 16), T.LinearSRGBColorSpace); return new T.Vector3(c.r * c.r, c.g * c.g, c.b * c.b); }; // light is added up in squares; the shader takes the root at the end and writes the picture's own values
const dice = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

/** the plants along one of the ways, from the back to the front: where, how large, how they lean, and which way they give when somebody comes through */
function plant(way, thin, seed) {
  const R = dice(seed), rr = (a, b) => a + R() * (b - a), list = [];
  for (const kind of Object.keys(way.grow)) {
    const n = Math.max(3, Math.round(way.grow[kind] * thin)), [how, x0, x1, y0, y1, u0, v0, u1, v1] = CELLS[kind];
    for (let i = 0; i < n; i++) {
      const z = (i + R() * 0.9) / n * LONG, sd = (i + (R() < 0.2 ? 1 : 0)) % 2 ? 1 : -1, far = R(); let x, y, size, lean = 0, yaw = rr(-0.45, 0.45), out, clear, give = 1;
      if (kind === 'trunk') { x = sd * rr(2.1, 3.6); y = -EYE - 0.15; size = rr(1.25, 1.7); yaw *= 0.3; out = [sd, 0]; clear = Math.abs(x) - 0.75 * size; give = 0; lean = rr(-0.05, 0.05); }
      else if (how === 'up') {
        const middle = (kind === 'fern' || kind === 'grass') && R() < 0.3; x = middle ? rr(-0.9, 0.9) : sd * (0.95 + far * far * 2.4 + (kind === 'banana' ? 0.7 : 0)); size = middle ? rr(0.45, 0.65) : rr(0.95, 1.45) * (kind === 'grass' ? 1.1 : 1); y = -EYE - (middle ? rr(0.15, 0.3) : rr(0, 0.12)); lean = -sd * rr(-0.05, 0.16);
        const top = y + y1 * size * 0.8, side = Math.abs(x) - x1 * size * 0.55; out = middle ? [x * 0.3, -1] : [sd, -0.55]; clear = middle ? Math.max(0.35, -top) : Math.max(0.35, top < 0 ? Math.hypot(Math.max(0, side), top) : side);
      } else if (how === 'side') { const roof = i % 3 === 0; x = sd * (roof ? rr(1.6, 3.6) : rr(1.9, 3.0)); y = roof ? rr(2.6, 4.2) : kind === 'fan' ? rr(-0.2, 1.5) : rr(0.55, 2.3); size = roof ? rr(1.6, 2.1) : rr(0.95, 1.4); lean = rr(-0.22, 0.2); yaw = rr(0.05, 0.65); out = [sd, 0.45]; clear = Math.max(0.35, Math.abs(x) - x1 * size * 0.86); }
      else { x = rr(-2.3, 2.3) * (i % 3 ? 1 : 1.6); y = rr(2.0, 2.9) + (i % 3 ? 0 : 1.3); size = rr(0.8, 1.25) * (kind === 'vine' ? 1.1 : 1); out = [x * 0.5, 1]; clear = Math.max(0.35, Math.abs(x) > 0.9 ? Math.abs(x) - 0.5 : y + y0 * size); lean = rr(-0.07, 0.07); }
      if (how === 'side' ? sd > 0 : R() < 0.5) { yaw = -(1 + Math.abs(yaw)); } else yaw = 1 + Math.abs(yaw); // the sign says which way round the picture is
      const l = Math.hypot(out[0], out[1]) || 1; list.push([x, y, z, size, lean, yaw, rr(-1, 1), R(), x0, y0, x1, y1, u0, v0, u1, v1, out[0] / l, out[1] / l, clear, give, 0, 0, 0, 0, 0, 0, 0, 0]);
    }
  }
  list.sort((a, b) => b[2] - a[2]); const all = new Float32Array(list.length * SIZE); list.forEach((v, i) => all.set(v, i * SIZE)); return { all, n: list.length, z: list.map((v) => v[2]) };
}

export class Passage {
  constructor(world, front, back) {
    this.w = world; this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(50, 16 / 9, 0.1, 60); this.time = 0; this.speed = 0; this.gap = OPEN; this.prime = 0; this.jobs = new Set(); this.low = !!world.low;
    this.U = {}; for (const [k, v] of Object.entries({ uFly: 0, uGap: OPEN, uTime: 0, uGlow: 0, uSpeed: 0, uWarm: 1, uMist: 1, uBend: new T.Vector2(), uEnd: new T.Vector2(), uDeep: new T.Vector3(), uLight: new T.Vector3(), uSun: new T.Vector3(), uSky: new T.Vector3(), uFront: front, uBack: back })) this.U[k] = { value: v };
    const U = this.U, low = this.low, quad = new T.PlaneGeometry(1, 1, low ? 1 : 4, low ? 1 : 4); quad.translate(0.5, 0.5, 0);
    this.sets = WAYS.map((w, i) => plant(w, low ? 0.6 : 1, 11 + i * 7)); const most = Math.max(...this.sets.map((s) => s.n)), G = (this.geo = new T.InstancedBufferGeometry()); G.index = quad.index; G.setAttribute('position', quad.attributes.position);
    this.buf = new T.InstancedInterleavedBuffer(new Float32Array(most * SIZE), SIZE, 1); this.buf.setUsage(T.DynamicDrawUsage); ['aAt', 'aTurn', 'aBox', 'aCell', 'aOut'].forEach((k, i) => G.setAttribute(k, new T.InterleavedBufferAttribute(this.buf, 4, i * 4)));
    const m = new T.Mesh(G, new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, defines: { TAPS: low ? 1 : 6 }, side: T.DoubleSide, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 1; this.scene.add(m);
    if (!low) {
      const g = new T.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); const R = dice(5), n = 6 + 60, a = new Float32Array(n * 4), b = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { if (i < 6) { a.set([-1.6 + R() * 2.6, 1.1 + R() * 0.8, (i + R() * 0.6) / 6 * LONG, 0.1 + R() * 0.08], i * 4); b.set([-0.55 - R() * 0.12, 0.28 + R() * 0.4, 3.2, 1], i * 4); } else { const t = R() * 6.283, r = 0.35 + R() * 1.7; a.set([Math.cos(t) * r, Math.sin(t) * r, R() * LONG, 0.25 + R() * 0.45], i * 4); b.set([0, 0, 0, 0], i * 4); } }
      g.setAttribute('aAt', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('aTurn', new T.InstancedBufferAttribute(b, 4)); const air = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, vertexShader: AIRV, fragmentShader: AIRF, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); air.frustumCulled = false; air.renderOrder = 2; this.scene.add(air);
    }
    const dark = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q; void main() { q = position.xy * vec2(1.7778, 1.0); gl_Position = vec4(position.xy, 0.9999, 1.0); }', fragmentShader: BACK })); dark.frustumCulled = false; dark.renderOrder = -1; this.scene.add(dark); this.look(WAYS[0]);
    // drawn smaller and laid over the picture: it is all in motion, so nobody sees it, and it costs half
    this.film = new T.WebGLRenderTarget(16, 9, { depthBuffer: false, generateMipmaps: false }); this.size = new T.Vector2(); this.ink = new T.Color(); this.sheet = new T.Scene(); this.eye = new T.Camera();
    const over = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { uPic: { value: this.film.texture } }, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D uPic; varying vec2 q; void main() { gl_FragColor = texture2D(uPic, q); }' })); over.frustumCulled = false; this.sheet.add(over);
  }
  look(way) {
    const U = this.U, z = 13; this.way = way; this.set = this.sets[WAYS.indexOf(way)] || this.sets[0]; this.geo.instanceCount = this.set.n; U.uBend.value.set(way.bend[0], way.bend[1]); U.uEnd.value.set(way.bend[0] * z / TAN, way.bend[1] * z / TAN); U.uWarm.value = way.warm; U.uMist.value = way.mist;
    for (const [k, v] of [['uDeep', way.deep], ['uLight', way.light], ['uSun', way.sun], ['uSky', way.sky]]) U[k].value.copy(c3(v)); this._sort();
  }
  /** everything moves at the same speed, so the order only turns round: whoever has gone past the camera starts again at the far end */
  _sort() { const f = this.U.uFly.value % LONG, s = this.set, a = this.buf.array; let i = 0; while (i < s.n && s.z[i] >= f) i++; a.set(s.all.subarray(i * SIZE), 0); a.set(s.all.subarray(0, i * SIZE), (s.n - i) * SIZE); this.buf.needsUpdate = true; }
  /** has the picture under it to be drawn too? */
  sees() { return this.gap > 0.002 || (this.prime > 0 && this.prime-- > 0); }
  update(dt) {
    this.time += dt; const U = this.U, t = this.time; for (const j of [...this.jobs]) { j.t += dt * 1000; const k = Math.min(1, j.t / j.ms); j.f(k); if (k >= 1) { this.jobs.delete(j); j.done(); } }
    U.uFly.value = (U.uFly.value + this.speed * dt) % (LONG * 50); U.uSpeed.value = this.speed; U.uGap.value = this.gap; U.uTime.value = t; this._sort();
    // whoever carries the camera is running: it rises and falls with every step and leans into the turns
    const r = this.way ? this.way.roll : 0, s = t * 8.6, k = Math.min(1, this.speed / 6) * Math.max(0, 1 - this.gap); this.camera.position.set(Math.sin(s * 0.5) * 0.05 * k + Math.sin(t * 0.8) * 0.12 * k, -Math.abs(Math.sin(s * 0.5)) * 0.06 * k, 0); this.camera.rotation.set(Math.sin(s) * 0.004 * k + Math.sin(t * 1.9) * 0.008, Math.sin(t * 1.3) * 0.02, r * Math.sin(t * 0.9) + Math.sin(s * 0.5) * 0.008 * k);
  }
  draw(r) {
    const z = r.getDrawingBufferSize(this.size), k = this.low || this.w.strain ? 0.5 : 0.7, w = Math.round(z.x * k), h = Math.round(z.y * k), auto = r.autoClear, to = r.getRenderTarget(), al = r.getClearAlpha(); r.getClearColor(this.ink); if (this.film.width !== w || this.film.height !== h) this.film.setSize(w, h);
    r.autoClear = false; r.setRenderTarget(this.film); r.setClearColor(0x000000, 0); r.clear(); r.render(this.scene, this.camera); r.setRenderTarget(to); r.setClearColor(this.ink, al); if (this.gap <= 0.002) r.clear(); r.render(this.sheet, this.eye); r.autoClear = auto;
  }
  _run(ms, f) { return new Promise((done) => this.jobs.add({ t: 0, ms, f, done })); }
  /** leaves close over the picture */
  close(ms = 620) { this.gap = OPEN; return this._run(ms, (k) => { this.U.uGlow.value = 0.22 * k; this.gap = k >= 1 ? 0 : OPEN * (1 - ease(k)); this.speed = this.way.speed * (0.25 + 0.75 * k); }); }
  /** light at the end, and out */
  open(ms = 1000) { return this._run(ms, (k) => { const g = Math.min(1, k / 0.45); this.U.uGlow.value = Math.max(this.U.uGlow.value, 0.25 + 0.75 * g); this.speed = this.way.speed * (1 + 0.5 * k); const q = Math.max(0, (k - 0.36) / 0.64); this.gap = q * q * OPEN; }); }
  glow(ms = 700) { return this._run(ms, (k) => { this.U.uGlow.value = Math.max(this.U.uGlow.value, 0.25 * k); }); }
}
const picture = (file) => patient(() => new T.TextureLoader().loadAsync(new URL(`../../assets/tv/${file}`, import.meta.url).href));
let only = null, making = null;
/** the passage, made once; null where there is none (no 3D, or its pictures did not arrive): the show then uses its doors. Ask early: pictures are fetched and shaders compiled when first asked for */
export async function passage(world) {
  if (!world.on) return null; if (only && only.w === world) return only;
  if (!making) making = (async () => { const [a, b] = await Promise.all([picture('passage.webp'), picture('passage-sun.webp')]); for (const t of [a, b]) { t.colorSpace = T.NoColorSpace; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 2; } const p = new Passage(world, a, b); if (world.r && world.r.initTexture) { world.r.initTexture(a); world.r.initTexture(b); } await world.ahead.warm(p.scene, p.scene); await world.ahead.warm(p.sheet, p.sheet); only = p; return p; })().catch(() => { making = null; return null; });
  return making;
}
/** what is seen through the studio's gate before anybody has gone in: the first steps of that track (one picture of the passage itself), standing in the hole behind the screen */
let front = null;
export function mouth(world) {
  if (!world.on) return null; if (front) return front; const m = new T.MeshBasicMaterial({ color: 0x1a2614, toneMapped: false, fog: false }); picture('passage-gate.webp').then((t) => { t.colorSpace = T.SRGBColorSpace; m.map = t; m.color.set(0xffffff); m.needsUpdate = true; }, () => {});
  front = new T.Mesh(new T.PlaneGeometry(8.6, 5.78), m); front.geometry.userData.shared = true; front.position.set(0, 3.45, -11); front.visible = false; return front;
}
