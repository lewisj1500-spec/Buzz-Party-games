// The studio wheel: a tall disc of dark lacquer in a bronze rim on a pair of walnut-and-bronze legs, brass pegs, and a sprung pointer on the left where the names read level.
// Own light in the shader (soft boxes overhead, warm floor), so it looks the same in any studio and adds no lamps.
import * as T from './vendor/three.js';
import { TURN, near } from '../host/spin.js';

export const R = 1.34, FONT = 'Archivo, Arial, sans-serif', TONE = { jungle: ['#123c2b', '#1f6a4a', '#fff0d2'], game: ['#10264f', '#23509c', '#fff0d2'], subject: ['#d9b878', '#f3dfb4', '#14233f'] }, N = 2048;
/** the painted face: fields with their names from the rim towards the middle. c: canvas of n x n. Field 0 lies on the left, the others follow clockwise */
export function paint(c, fields) {
  const n = c.width, g = c.getContext('2d'), h = n / 2, w = TURN / fields.length, k = n / 2048; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.translate(h, h);
  fields.forEach((f, i) => {
    const m = Math.PI + i * w, t = TONE[f.sort] || TONE.game, grad = g.createRadialGradient(0, 0, h * 0.2, 0, 0, h); grad.addColorStop(0, t[0]); grad.addColorStop(1, t[1]); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, h, m - w / 2, m + w / 2); g.closePath(); g.fillStyle = grad; g.fill(); if (i % 2) { g.fillStyle = 'rgba(0,6,20,.2)'; g.fill(); }
    g.save(); g.rotate(m - Math.PI); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = (TONE[f.sort] || TONE.game)[2]; const words = f.name.split(' '), room = h * 0.62, tall = Math.min(330 * k, w * h * 0.62); let lines = [f.name];
    if (words.length > 1 && f.name.length > 10) { let best = null; for (let q = 1; q < words.length; q++) { const l = [words.slice(0, q).join(' '), words.slice(q).join(' ')], m2 = Math.max(l[0].length, l[1].length); if (!best || m2 < best.m) best = { l, m: m2 }; } lines = best.l; }
    let px = Math.min(148 * k, tall / lines.length / 1.02); g.font = `700 ${px}px ${FONT}`; const wide = Math.max(...lines.map((l) => g.measureText(l).width)); if (wide > room) { px *= room / wide; g.font = `700 ${px}px ${FONT}`; }
    lines.forEach((l, q) => g.fillText(l, -h * 0.9, (q - (lines.length - 1) / 2) * px * 1.02)); g.restore();
  });
  g.strokeStyle = 'rgba(236,200,132,.95)'; g.lineWidth = 7 * k; for (let i = 0; i < fields.length; i++) { const a = Math.PI + (i + 0.5) * w; g.beginPath(); g.moveTo(Math.cos(a) * h * 0.2, Math.sin(a) * h * 0.2); g.lineTo(Math.cos(a) * h, Math.sin(a) * h); g.stroke(); }
  g.beginPath(); g.arc(0, 0, h * 0.955, 0, TURN); g.lineWidth = 4 * k; g.stroke(); return c;
}

const VERT = 'attribute vec3 color; attribute float aGloss; varying vec3 vC, vN, vP; varying vec2 vUv; varying float vG; void main() { vC = color; vG = aGloss; vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }';
const FRAG = `uniform sampler2D map; uniform float uMap, uLight, uGlow, uLit, uField, uPick; varying vec3 vC, vN, vP; varying vec2 vUv; varying float vG;
float box(vec2 p, vec2 b, float s) { vec2 d = smoothstep(b + s, b - s, abs(p)); return d.x * d.y; }
vec3 room(vec3 r, float s) { vec3 c = mix(vec3(0.030, 0.026, 0.022), vec3(0.055, 0.060, 0.070), smoothstep(-0.4, 0.8, r.y)); vec2 q = r.xz / max(0.18, r.y + 0.25); float up = smoothstep(0.0, 0.25, r.y);
  c += up * (box(q - vec2(-0.9, 0.7), vec2(0.55, 0.28), s) * vec3(1.9, 1.75, 1.5) + box(q - vec2(1.1, 0.2), vec2(0.18, 0.9), s) * vec3(1.2, 1.25, 1.35)); c += smoothstep(0.35, 0.0, abs(r.y + 0.12)) * vec3(0.16, 0.115, 0.07); return c; }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vP), a = vC; float metal = step(0.5, vG), rough = metal > 0.5 ? 0.16 : 0.34;
  if (uMap > 0.5) { a = pow(texture2D(map, vUv).rgb, vec3(2.2)); if (uLit > 0.0) { float t = atan(vUv.y - 0.5, vUv.x - 0.5) - uPick, d = abs(mod(t + 3.14159, 6.28318) - 3.14159); a *= mix(1.0, d < uField ? 1.55 : 0.42, uLit); } }
  vec3 r = reflect(-v, n), l = normalize(vec3(-0.3, 0.8, 0.55)); float d = 0.42 + 0.58 * max(0.0, dot(n, l)), f = pow(1.0 - max(0.0, dot(n, v)), 5.0); vec3 s = room(r, rough);
  vec3 c = metal > 0.5 ? a * (s * 1.5 + 0.38 * d) : a * (uMap > 0.5 ? 0.62 + 0.5 * d : d * 1.12) + s * (0.045 + 0.4 * f); c *= uLight; c = c / (1.0 + 0.18 * c); gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(0.4545)), 1.0);
}`;
/** colour (as you see it) and gloss (1 = metal) for a whole shape */
function skin(g, hex, gloss = 0, at, rot, scale) {
  if (scale) g.scale(...scale); if (rot) { g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]); } if (at) g.translate(...at); if (!g.index) { const n = g.attributes.position.count; g.setIndex(Array.from({ length: n }, (_, i) => i)); }
  const n = g.attributes.position.count, c = new T.Color(hex), col = new Float32Array(n * 3), gl = new Float32Array(n).fill(gloss); for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aGloss', new T.BufferAttribute(gl, 1)); return g;
}
function join(list) { const out = {}, idx = []; let base = 0; for (const k of ['position', 'normal', 'uv', 'color', 'aGloss']) out[k] = []; for (const g of list) { for (const k in out) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) out[k].push(a[i]); } const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + base); base += g.attributes.position.count; g.dispose(); } const G = new T.BufferGeometry(); for (const k in out) G.setAttribute(k, new T.Float32BufferAttribute(out[k], k === 'uv' ? 2 : k === 'aGloss' ? 1 : 3)); G.setIndex(idx); return G; }
/** a leg: an outline with soft edges, pushed out to a thickness */
function plank(pts, deep, soft) { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 4, curveSegments: 12 }); g.translate(0, 0, -deep / 2); return g; }

export class Wheel {
  /** stands on its own foot: put root on the floor or the plinth, turn it with root.rotation.y */
  constructor(low) {
    this.root = new T.Group(); this.root.name = 'wheel'; this.disc = new T.Group(); this.y = R + 0.34; this.disc.position.set(0, this.y, 0); this.angle = 0; this.n = 8;
    const U = (this.U = { map: { value: null }, uMap: { value: 0 }, uLight: { value: 1 }, uGlow: { value: 0 }, uLit: { value: 0 }, uField: { value: 0.4 }, uPick: { value: 0 } }), mat = (map) => new T.ShaderMaterial({ uniforms: map ? { ...U, uMap: { value: 1 } } : U, vertexShader: VERT, fragmentShader: FRAG }), seg = low ? 72 : 144;
    this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = low ? 1024 : N; this.map = U.map.value = new T.CanvasTexture(this.canvas); this.map.anisotropy = 8; this.map.userData.shared = true;
    this.face = new T.Mesh(skin(new T.CircleGeometry(R, seg), '#ffffff', 0, [0, 0, 0.056]), mat(true));
    const rim = [[R - 0.012, 0.05], [R - 0.012, 0.074], [R + 0.004, 0.088], [R + 0.05, 0.09], [R + 0.072, 0.074], [R + 0.08, 0.04], [R + 0.08, -0.04], [R + 0.066, -0.07], [R + 0.03, -0.085], [0, -0.085]].reverse().map(([x, y]) => new T.Vector2(x, y)), hub = [[0, 0.175], [0.07, 0.172], [0.125, 0.155], [0.158, 0.125], [0.17, 0.095], [0.215, 0.09], [0.232, 0.08], [0.236, 0.05]].reverse().map(([x, y]) => new T.Vector2(x, y));
    this.metal = new T.Mesh(join([skin(new T.LatheGeometry(rim, seg), '#b98442', 1, null, [Math.PI / 2, 0, 0]), skin(new T.LatheGeometry(hub, 64), '#d3a55f', 1, null, [Math.PI / 2, 0, 0])]), mat());
    this.pegs = new T.InstancedMesh(skin(new T.CapsuleGeometry(0.021, 0.075, 6, 16), '#d9b26c', 1, [0, 0, 0.12], [Math.PI / 2, 0, 0]), null, 8); this.pegs.material = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT.replace('modelMatrix * vec4', 'modelMatrix * instanceMatrix * vec4').replace('mat3(modelMatrix)', 'mat3(modelMatrix * instanceMatrix)'), fragmentShader: FRAG }); this.pegs.frustumCulled = false;
    // warm bulbs in the rim: they turn with it, so its speed can be seen from the sofa
    this.bulbs = new T.InstancedMesh(new T.SphereGeometry(0.02, 12, 8), new T.MeshBasicMaterial({ color: 0xffe9bd, toneMapped: false, fog: false }), 32); this.bulbs.frustumCulled = false; for (let i = 0, m = new T.Matrix4(); i < 32; i++) { const a = i * TURN / 32; this.bulbs.setMatrixAt(i, m.makeTranslation(Math.cos(a) * (R + 0.036), Math.sin(a) * (R + 0.036), 0.094)); }
    this.disc.add(this.face, this.metal, this.pegs, this.bulbs);
    const Y = this.y, S = R + 0.27, st = []; // two legs behind the disc, a foot, a boss for the axle, and the post that carries the pointer
    for (const s of [-1, 1]) { st.push(skin(plank([[s * 0.10, Y + 0.12], [s * 0.94, 0.05], [s * 0.76, 0.05], [-s * 0.02, Y - 0.24]], 0.07, 0.016), '#3a2618', 0, [0, 0, -0.2])); st.push(skin(new T.CapsuleGeometry(0.052, 0.72, 8, 24), '#5f4a2d', 1, [s * 0.85, 0.052, -0.12], [Math.PI / 2, 0, 0])); }
    st.push(skin(new T.CylinderGeometry(0.2, 0.22, 0.12, 48), '#5f4a2d', 1, [0, Y, -0.16], [Math.PI / 2, 0, 0]), skin(new T.CapsuleGeometry(0.03, 1.7, 8, 20), '#5f4a2d', 1, [0, 0.42, -0.2], [0, 0, Math.PI / 2]));
    const arm = new T.CatmullRomCurve3([[-0.42, 0.42, -0.2], [-1.05, 0.42, -0.2], [-S + 0.06, 0.62, -0.17], [-S, 1.05, -0.08], [-S, Y, 0.02]].map((p) => new T.Vector3(...p))); st.push(skin(new T.TubeGeometry(arm, 60, 0.032, 16), '#5f4a2d', 1), skin(new T.CylinderGeometry(0.06, 0.06, 0.11, 32), '#b08a4e', 1, [-S, Y, 0.075], [Math.PI / 2, 0, 0]));
    this.stand = new T.Mesh(join(st), mat()); this.arrow = new T.Mesh(skin(plank([[-0.03, 0.055], [0.12, 0.045], [0.31, 0.006], [0.31, -0.006], [0.12, -0.045], [-0.03, -0.055]], 0.018, 0.008), '#e6c27c', 1), mat()); this.arrow.position.set(-S, Y, 0.135);
    this.root.add(this.disc, this.stand, this.arrow); this.flap = 0;
  }
  fields(list) {
    this.n = list.length; this.U.uField.value = Math.PI / this.n; this.U.uLit.value = 0; paint(this.canvas, list); this.map.needsUpdate = true; const m = new T.Matrix4(); this.pegs.count = this.n; for (let i = 0; i < this.n; i++) { const a = Math.PI - (i + 0.5) * TURN / this.n; m.makeTranslation(Math.cos(a) * (R - 0.055), Math.sin(a) * (R - 0.055), 0); this.pegs.setMatrixAt(i, m); } this.pegs.instanceMatrix.needsUpdate = true; this.set(0, 0);
  }
  /** a: how far it has turned, clockwise. dt lets the pointer spring back */
  set(a, dt, back) {
    this.angle = a; this.disc.rotation.z = -a; const q = near(a, this.n), push = Math.max(0, (q - 0.86) / 0.14); this.flap = Math.max(push * 0.34, this.flap * Math.exp(-dt * 26)); this.arrow.rotation.z = this.flap; if (back) this.arrow.rotation.z *= 0.6;
  }
  /** the field at the pointer stays lit, the others step back. k 0 to 1. */
  lit(k, i = 0) { this.U.uLit.value = k; this.U.uPick.value = Math.PI - i * TURN / this.n; }
  dispose() { for (const m of [this.face, this.metal, this.pegs, this.bulbs, this.stand, this.arrow]) { m.geometry.dispose(); m.material.dispose(); } this.map.dispose(); }
}
