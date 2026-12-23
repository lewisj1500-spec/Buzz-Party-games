// The way between the studio and the jungle: leaves close in over the live picture, the camera flies down a dark passage of foliage for as long as the next place needs, and the end of it opens on that place.
// It is drawn over the show's own scene (world.film), so there is no cut, no black and no waiting picture. Light is worked out in the shader: no lamps, so nothing else has to be compiled again.
import * as T from './vendor/three.js';

const LONG = 24, TAN = Math.tan(25 * Math.PI / 180), OPEN = 2.15;
/** three ways through. bend: where the passage leads (x, y per metre squared), roll: how the camera turns, speed in metres a second, light: what is waiting at the end */
export const WAYS = [
  { name: 'low', bend: [0.005, 0.001], roll: 0.05, speed: 8.5, deep: '#07100c', leaf: '#24402a', light: '#f0dfae', sun: '#d9c07a' }, // straight in, late sun at the end
  { name: 'fall', bend: [-0.002, -0.008], roll: -0.16, speed: 10.5, deep: '#060d0e', leaf: '#1d3a34', light: '#cfe3da', sun: '#9fc4b4' }, // downhill, cool light through mist
  { name: 'climb', bend: [0.002, 0.007], roll: 0.12, speed: 9.5, deep: '#0c0f08', leaf: '#2f3d24', light: '#fbe9b8', sun: '#e2bd62' }, // up towards the crowns
];
const VERT = `attribute vec4 aPlace, aTurn; uniform float uFly, uGap, uTime; uniform vec2 uBend; varying vec2 vUv; varying vec3 vN, vP; varying float vZ, vTint;
mat3 basis(vec3 y, vec3 h) { vec3 x = normalize(cross(y, h)); return mat3(x, y, cross(x, y)); }
void main() {
  float z = mod(aPlace.z - uFly, ${LONG.toFixed(1)}) + 0.25, len = aPlace.w; vec2 dir = vec2(cos(aPlace.x), sin(aPlace.x));
  float r = max(aPlace.y, 0.45 + max(uGap, 0.17) * z * ${TAN.toFixed(4)} + len); // the hole in the middle pushes everything outwards
  vec3 along = normalize(vec3(-dir * 0.86, 0.45 + 0.55 * aTurn.y) + vec3(-dir.y, dir.x, 0.0) * aTurn.x), side = normalize(vec3(-dir.y, dir.x, 0.0) + vec3(0.0, 0.0, aTurn.z));
  mat3 b = basis(along, side); float sway = sin(uTime * 1.3 + aTurn.w * 30.0) * 0.05 + 0.35 * exp(-z * 0.8) * sin(uTime * 7.0 + aTurn.w * 50.0) * 0.12;
  vec3 p = position; p.z -= p.y * p.y * (0.32 + sway); vec3 n = normalize(vec3(normal.x, normal.y + 2.0 * position.y * 0.32, normal.z));
  vec3 at = vec3(dir * r, 0.0) + b * (p * len) + vec3(uBend * z * z, -z); vN = b * n; vP = at; vUv = uv; vZ = z; vTint = aTurn.w; gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}`;
const FRAG = `uniform vec3 uDeep, uLeaf, uLight, uSun; uniform float uGlow; varying vec2 vUv; varying vec3 vN, vP; varying float vZ, vTint;
void main() {
  vec3 n = normalize(vN), v = normalize(-vP); if (dot(n, v) < 0.0) n = -n; float x = vUv.x * 2.0 - 1.0, y = vUv.y;
  float rib = smoothstep(0.06, 0.0, abs(x)), vein = smoothstep(0.32, 0.0, abs(fract(y * 9.0 - abs(x) * 1.6) - 0.5)) * (1.0 - rib);
  vec3 leaf = mix(uLeaf * 0.75, uLeaf * 1.5, vTint) * (0.86 + 0.3 * vein + 0.5 * rib); leaf = mix(leaf, leaf * vec3(1.18, 1.05, 0.8), smoothstep(0.6, 1.0, vTint) * 0.6);
  float up = 0.5 + 0.5 * n.y, sheen = pow(max(0.0, dot(reflect(-v, n), normalize(vec3(0.25, 0.75, 0.45)))), 14.0), far = smoothstep(2.0, 20.0, vZ), through = pow(max(0.0, dot(n, vec3(0.0, 0.0, -1.0)) * -0.5 + 0.5), 2.0);
  vec3 c = leaf * (0.22 + 0.65 * up) + sheen * mix(uSun, vec3(0.8, 0.88, 0.9), 0.6) * 0.2; c += uSun * leaf * (0.5 + 2.6 * uGlow) * through * (0.25 + far);
  c *= smoothstep(0.35, 3.4, vZ); // what brushes past the lens is only a shadow
  vec3 haze = mix(uDeep, uLight, (0.12 + 0.62 * uGlow) * far); c = mix(c, haze, smoothstep(6.0, 24.0, vZ) * 0.92); gl_FragColor = vec4(c, 1.0);
}`;
const BACK = `uniform vec3 uDeep, uLight; uniform float uGap, uGlow; uniform vec2 uEnd; varying vec2 q; void main() { float r = length((q - uEnd * (1.0 - min(1.0, uGap))) * vec2(1.0, 1.05)), g = uGlow; vec3 c = mix(uDeep, uLight, g * exp(-r * r * mix(14.0, 2.2, g)) + 0.10 * exp(-r * 2.6)); gl_FragColor = vec4(c, uGap < 0.002 ? 1.0 : smoothstep(uGap * 0.8, uGap * 1.5 + 0.02, r)); }`;

/** one leaf: base at the origin, tip at y = 1, softly folded along the middle */
function leafGeo(width, tip, rows, cols) {
  const pos = [], uv = [], idx = []; for (let i = 0; i <= rows; i++) { const t = i / rows, w = width * Math.pow(Math.sin(Math.PI * Math.pow(t, tip)), 0.82) + 0.012 * (1 - t); for (let k = 0; k <= cols; k++) { const s = k / cols * 2 - 1; pos.push(s * w, t, Math.abs(s) * w * 0.34 + Math.sin(t * 9 + s * 2) * 0.012); uv.push(k / cols, t); if (i < rows && k < cols) { const a = i * (cols + 1) + k; idx.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const ease = (k) => k * k * (3 - 2 * k), c3 = (h) => { const c = new T.Color(); c.setHex(parseInt(h.slice(1), 16), T.LinearSRGBColorSpace); return new T.Vector3(c.r, c.g, c.b); }; // the shader writes the picture's own values

export class Passage {
  constructor(world) {
    this.w = world; this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(50, 16 / 9, 0.1, 60); this.time = 0; this.speed = 0; this.gap = OPEN; this.prime = 0; this.jobs = new Set();
    this.U = {}; for (const [k, v] of Object.entries({ uFly: 0, uGap: OPEN, uTime: 0, uGlow: 0, uBend: new T.Vector2(), uEnd: new T.Vector2(), uDeep: new T.Vector3(), uLeaf: new T.Vector3(), uLight: new T.Vector3(), uSun: new T.Vector3() })) this.U[k] = { value: v };
    let s = 7; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647), low = world.low, m = new T.ShaderMaterial({ uniforms: this.U, vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide, transparent: true }); // counted as see-through only so that it is drawn after the dark behind it
    for (const [g, n, size, near] of [[leafGeo(0.3, 0.8, 20, 6), low ? 230 : 460, [1.5, 2.7], 1.0], [leafGeo(0.085, 0.9, 16, 2), low ? 130 : 300, [1.6, 3.0], 1.1], [leafGeo(0.2, 1.15, 14, 4), low ? 90 : 220, [0.9, 1.6], 0.85]]) {
      const G = new T.InstancedBufferGeometry(); G.index = g.index; for (const k of ['position', 'normal', 'uv']) G.setAttribute(k, g.attributes[k]); G.instanceCount = n; const a = new Float32Array(n * 4), b = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { a.set([i * 2.39996 + R() * 0.5, near + 0.5 + R() * 1.7, (i + R()) / n * LONG, size[0] + R() * (size[1] - size[0])], i * 4); b.set([(R() - 0.5) * 1.5, (R() - 0.5) * 1.1, (R() - 0.5) * 1.3, R()], i * 4); }
      G.setAttribute('aPlace', new T.InstancedBufferAttribute(a, 4)); G.setAttribute('aTurn', new T.InstancedBufferAttribute(b, 4)); const mesh = new T.Mesh(G, m); mesh.frustumCulled = false; mesh.renderOrder = 1; this.scene.add(mesh);
    }
    const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.U, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q; void main() { q = position.xy * vec2(1.7778, 1.0); gl_Position = vec4(position.xy, 0.9999, 1.0); }', fragmentShader: BACK })); back.frustumCulled = false; back.renderOrder = -1; this.scene.add(back);
  }
  look(way) { const U = this.U; this.way = way; U.uBend.value.set(way.bend[0], way.bend[1]); const z = 13; U.uEnd.value.set(way.bend[0] * z / TAN, way.bend[1] * z / TAN); for (const [k, v] of [['uDeep', way.deep], ['uLeaf', way.leaf], ['uLight', way.light], ['uSun', way.sun]]) U[k].value.copy(c3(v)); }
  /** has the picture under it to be drawn too? */
  sees() { return this.gap > 0.002 || (this.prime > 0 && this.prime-- > 0); }
  update(dt) {
    this.time += dt; const U = this.U; for (const j of [...this.jobs]) { j.t += dt * 1000; const k = Math.min(1, j.t / j.ms); j.f(k); if (k >= 1) { this.jobs.delete(j); j.done(); } }
    U.uFly.value += this.speed * dt; U.uGap.value = this.gap; U.uTime.value = this.time; const r = this.way ? this.way.roll : 0; this.camera.rotation.set(Math.sin(this.time * 1.9) * 0.012, Math.sin(this.time * 1.3) * 0.016, r * Math.sin(this.time * 0.9) + Math.sin(this.time * 2.3) * 0.006);
  }
  draw(r) { const was = r.autoClear, seen = this.gap > 0.002; r.autoClear = false; if (seen) r.clearDepth(); else r.clear(); r.render(this.scene, this.camera); r.autoClear = was; }
  _run(ms, f) { return new Promise((done) => this.jobs.add({ t: 0, ms, f, done })); }
  /** leaves close over the picture */
  close(ms = 620) { this.gap = OPEN; this.U.uGlow.value = 0; return this._run(ms, (k) => { this.gap = k >= 1 ? 0 : OPEN * (1 - ease(k)); this.speed = this.way.speed * (0.25 + 0.75 * k); }); }
  /** light at the end, and out */
  open(ms = 1000) { return this._run(ms, (k) => { const g = Math.min(1, k / 0.45); this.U.uGlow.value = Math.max(this.U.uGlow.value, 0.25 + 0.75 * g); this.speed = this.way.speed * (1 + 0.5 * k); const q = Math.max(0, (k - 0.36) / 0.64); this.gap = q * q * OPEN; }); }
  glow(ms = 700) { return this._run(ms, (k) => { this.U.uGlow.value = Math.max(this.U.uGlow.value, 0.25 * k); }); }
}
let only = null;
/** the passage, made once. Shaders are compiled when first asked for: ask early */
export async function passage(world) { if (!world.on) return null; if (!only || only.w !== world) { only = new Passage(world); only.look(WAYS[0]); await world.ahead.warm(only.scene, only.scene); } return only; }

/** what is seen through the studio's gate before anybody has gone in: the mouth of the passage, painted once, standing in the hole behind the screen */
let front = null;
export function mouth(world) {
  if (!world.on) return null; if (front) return front; const W = 1280, H = 860, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), cx = W * 0.5, cy = H * 0.56; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = g.createRadialGradient(cx, cy, 10, cx, cy, H * 0.55); sky.addColorStop(0, '#f6e7b4'); sky.addColorStop(0.35, '#b9bf7c'); sky.addColorStop(0.75, '#3f5a35'); sky.addColorStop(1, '#0c1810'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const leaf = (x, y, a, l, w, fill, rib) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, -w, l * 0.7, -w * 0.8, l, 0); g.bezierCurveTo(l * 0.7, w * 0.8, l * 0.25, w, 0, 0); g.fillStyle = fill; g.fill(); g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.96, 0); for (let i = 1; i < 7; i++) { const q = l * i / 8, e = w * 0.62 * Math.sin(Math.PI * (i + 1) / 9); g.moveTo(q, 0); g.lineTo(q + l * 0.1, -e); g.moveTo(q, 0); g.lineTo(q + l * 0.1, e); } g.strokeStyle = rib; g.lineWidth = 2; g.stroke(); g.restore(); };
  for (let ring = 0; ring < 7; ring++) { const k = ring / 6, r = 235 + ring * 84, n = 26 + ring * 7, tone = (m) => `rgb(${Math.round((112 - 96 * k) * m)},${Math.round((134 - 98 * k) * m)},${Math.round((66 - 40 * k) * m)})`; for (let i = 0; i < n; i++) { const t = (i + rnd() * 0.8) / n * Math.PI * 2, d = r * (0.95 + rnd() * 0.25), m = 0.75 + rnd() * 0.5, l = 120 + ring * 26 + rnd() * 70; leaf(cx + Math.cos(t) * d * 1.25, cy + Math.sin(t) * d * 0.92, t + Math.PI + (rnd() - 0.5) * 1.3, l, l * (0.16 + rnd() * 0.14), tone(m), tone(m * 1.35)); } }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; front = new T.Mesh(new T.PlaneGeometry(8.6, 5.78), new T.MeshBasicMaterial({ map: tx, toneMapped: false, fog: false, transparent: true, opacity: 1 })); front.geometry.userData.shared = true; front.position.set(0, 3.45, -11); front.visible = false; return front;
}
