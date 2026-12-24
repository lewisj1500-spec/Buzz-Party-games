// What lives in a jungle arena: shade right under everybody's feet, water that moves, mist, shafts of light, specks, fireflies, a leaf now and then, plants that stir, dark leaves close to the camera.
//   const B = air(world, name, { root, parts, shot, sun, inside, floor })   (arena.js does it)   B.splash(x, z, strength) rings on the water   B.ground(object, radius) shade under a thing of the game, until it leaves the scene   B.off()
//   splash(x, z, strength = 1): the same for whoever has no arena at hand. Harmless where there is no water. Whoever falls in, or sits in the water, makes rings without being asked.
// Three draw calls in all: the shade, everything that floats in the air (one mesh, one shader), the near leaves. Water and plants are the arena's own meshes with a few lines more in their shader.
// A weak TV (world.low) gets the shade only. A struggling one (world.strain) loses the near leaves, mist and light first, then the rest; the shade always stays.
// Colours of what is laid over the picture are plain screen colours: the picture underneath is graded already.
import * as T from '../vendor/three.js';
import { edges, pieces } from './arena-edge.js';

const sh = (s) => new T.Color(s).convertLinearToSRGB(), rgb = (hex) => { const c = sh(hex); return [c.r, c.g, c.b]; }, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), step = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/* Per arena. mist: [u, v, metres from the camera, width, height, colour, strength] in screen shares; bank: [x, foot, z, half width, half height, colour, strength] mist that stands upright in the arena, always behind the play area (its foot clear of the ground, or the ground would cut it); shaft: [u0, v0, u1, v1, width, metres, strength]; motes: [how many, u0, u1, v0, v1, near, far, strength]; leaves: [x, z, fall from, to] ;
   beam: [x at the top, x at the foot, z, half width, strength, height of the top] a shaft that stands upright behind the play area, for the arenas seen from above; foot: [y, y] mist and light are gone below the first and whole above the second, so that no plane is ever cut by the ground;
   water: {y, is: glsl for "this is water" 0..1 (p = world point), blue: open water is the blue in the picture, and the reflection stays this many dots (of 448) away from banks, logs and leaves, sky: colour of the reflection, k: its strength, glint: the sun's}; still: cards among the plants that are stone or wood; hang: [z, y] cards nearer and higher than this hang down; rack: [x, z] cards with fruit hanging from a beam: only the middle moves, below the beam;
   glow: [x, y, z, size, strength] what is lit from inside and breathes; pool: [x, z, half width, half depth, strength] its light on the ground; swarm: [x, y, z, radius] a hornet on its rounds; flies: [how many, x0, x1, y0, y1, z0, z1] fireflies in a box; tints: colours of the falling leaf;
   near: corners [x, y, size, turn, which leaf] in screen shares from the middle; cool: colour of the shade underfoot */
const PLACES = {
  courtyard: {
    cool: 0x0b1420, bank: [[-8, 0.5, -10, 9, 2.6, 0xc6cbae, 0.24], [9, 0.5, -10.6, 8, 2.3, 0xb7c4b0, 0.2]], beam: [[-14.5, -8.6, -10.2, 1.9, 0.12], [-10.6, -4.9, -10.4, 1.3, 0.09]], sunny: 0xffe9b8, motes: [22, 0.02, 0.6, 0.55, 0.9, 19, 25], leaves: [[-7.5, -8.4, 7], [8.8, -8, 7]],
    water: { y: -0.2, is: 'smoothstep(1.02, 0.9, length((p.xz - vec2(6.4, -10.4)) / vec2(3.6, 1.9)))', blue: 1.5, sky: 0x4f7480, k: 0.45, glint: 0.05 }, near: [[-1, -1, 0.28, 0, 0], [1, -1, 0.28, 0, 1]], leaf: 0x0a120c,
    still: '-2,-12.4 -14.9,-12.1 -11.1,-12.1 4.8,-11.9 8.9,-11.3 9.9,-10.2 -8.3,-9.2 -0.7,-9.2 3.3,-9 2.5,-8.5 16.6,-8.3 -11.8,-6.8 11.7,-6.8 14.5,-4.6 -14,-3.7 -12.5,-2.5 13,-0.7 13.9,1 -14.5,3.3 12.6,4.3 -12.7,5.7' },
  lagoon: {
    cool: 0x0a141c, bank: [[-7, 0.4, -10, 9, 2.4, 0x9db8ae, 0.22], [9, 0.4, -10.4, 8, 2.1, 0x8fb0a8, 0.18]], beam: [[-14, -8.4, -10, 1.9, 0.12], [-10, -4.6, -10.2, 1.3, 0.09]], sunny: 0xffe2ac, motes: [24, 0, 0.45, 0.45, 0.9, 19, 25], leaves: [[-8.6, -5.4, 7], [9, 2, 7]],
    water: { y: -0.45, is: 'smoothstep(1.04, 0.92, length(vec2(p.x / 11.9, (p.z + 0.3) / 9.2)) * (1.0 + 0.055 * sin(3.0 * atan(-p.z, p.x) + 2.0) + 0.045 * sin(5.0 * atan(-p.z, p.x) + 0.6)))', blue: 3, sky: 0x3f7486, k: 0.4, glint: 0.05 }, near: [[-1, -1, 0.28, 0, 0], [1, -1, 0.28, 0, 1]], leaf: 0x07100b,
    still: '-14.5,-11.1 -3.9,-9.8 -2.8,-9.6 5.2,-9.3 4.2,-9 15.3,-8.1 -7.9,-7.3 8.1,-6.9 11.1,-5.9 10.6,-5.3 -10.1,-5 14.4,-4.1 -12.9,-3.9 -11.8,-2.9 -14,0.4 13.2,0.7 12.1,1.7 -10.1,6.6 9.3,7.1' },
  camp: {
    cool: 0x070d1a, bank: [[-6, 0.5, -10.6, 11, 2.1, 0x3f6480, 0.18], [9, 0.5, -11.2, 9, 1.9, 0x3a5c78, 0.15]], shaft: [], sunny: 0xffd890, fire: 16, leaves: [[-6.4, -7.4, 6]], near: [], leaf: 0x050b10,
    lamps: [[-11.2, 2.15, -2], [11.3, 2.15, -2.4], [-5.1, 2.15, -7.6], [4.1, 2.15, -7.6], [-11.1, 2.15, 6.6], [11.2, 2.15, 6.5]],
    still: '-14.4,-11.1 15.8,-7.3 5.3,-8.8 -5.2,-8.6 11.4,-8.6 -11.1,-8.2 10.6,-7.9 -13.5,-1.8 -12.7,-1 12.7,0.2 13.6,1.8 -5.4,-7.1 4.5,-7.1 11.7,-1.9 -11.6,-1.5 11.4,7 -11.3,7.1 2.1,-6.2 -10.6,-5.2 10.4,-5.2 -10.5,3.8 10.5,3.8' },
  hollow: { // warm is only what shines out of the nests, everything of ours round them is blue
    cool: 0x040c1e, foot: [0, 0.55], bank: [[-7, -0.45, -7.9, 7.5, 1.1, 0x4d6f94, 0.21], [6.4, -0.45, -8.1, 8, 1.1, 0x456488, 0.2]], shaft: [], sunny: 0x9cc4ff, leaf: 0x050b10, near: [], leaves: [[-5.6, -8.2, 6], [6.6, -8, 6]], tints: [0x59603a, 0x6a5a34],
    glow: [[-0.76, 3.85, -8.95, 1.7, 0.26], [-1.58, 2.25, -9.2, 0.9, 0.18], [3.9, 4, -8.1, 1.45, 0.26], [5.65, 4.1, -8.35, 1.05, 0.22], [2.2, 4.3, -8.4, 1.0, 0.16], [-9.5, 4.15, -11.1, 1.05, 0.17], [10.5, 4.05, -10.7, 1.05, 0.17]], pool: [[-0.9, -7.9, 2.9, 1.7, 0.075], [4.4, -8, 2.6, 1.3, 0.045]],
    swarm: [[-0.8, 3.4, -8.3, 1.9], [-0.8, 3, -8.3, 1.3], [-1.2, 5, -8.6, 2.6], [3.9, 3.6, -7.9, 1.5], [4.6, 3.8, -8, 2.2], [5.6, 3.7, -7.9, 1.2], [2.6, 4.6, -8, 1.7]], flies: [18, -15, 15, 0.7, 3.4, -13.5, -9.6], hang: [-8.4, 1.5],
    still: '-4.1,-16.1 3.3,-15.8 -12,-14.9 11.3,-14.9 -7.5,-13.9 7.4,-13.4 -9.5,-11.2 10.5,-10.8 -5.8,-9.9 9.7,-9.8 -14.8,-9.5 -0.7,-9.3 -0.9,-9.3 14.3,-8.9 4.1,-8.6 4,-8.5 -17.5,-4.2 17.2,-3.6 -13.9,-2.7 14.4,-1.9 -13.1,-1.5 13.3,-0.4' },
  store: {
    cool: 0x1a0f06, foot: [0.1, 1.5], bank: [[-4, 0.4, -10.8, 13, 2.2, 0xd9b988, 0.05]], beam: [[-13.6, -9.8, -9.4, 0.9, 0.36, 6.2], [-9.7, -5.9, -9.7, 0.6, 0.27, 6.2], [-6.4, -2.7, -10, 1.05, 0.32, 6.2], [0.6, 4.1, -10.3, 0.75, 0.2, 6.2]], sunny: 0xffd08a, motes: [30, 0, 0.72, 0.8, 1, 25, 28.5, 0.7], leaves: [[-8.4, -8.6, 7], [7.4, -8.8, 7]], tints: [0x9a7f34, 0x7d8038], near: [], leaf: 0x0d0f08, rack: [[-4.56, -7.73], [4.56, -7.76]],
    still: '-9.3,-9.8 10.2,-9.4 -16.8,-9.2 17.4,-8.3 -1.7,-7.7 1.8,-7.7 -7.2,-7.4 7.3,-7.3 0,-6.7 -9,-6 8.9,-6 -14.8,-5.7 15.1,-5.1 -12.2,-1.9 12.3,-1.8 -12.2,-0.2 12.4,0 -13.6,0.4 13.8,0.6 -18.1,0.8 -12,1.3 12.1,1.5 -12.7,1.7 12.7,2.1 -14.9,4.2 14.6,4.4 -11.7,5 -9.2,5 11.7,5 9.3,5 -5.7,7.8 5.8,7.9 -5,8' },
  ravine: {
    cool: 0x0d1420, mist: [[0.36, 0.62, 24, 1.1, 0.28, 0xb9c1a0, 0.15], [0.75, 0.68, 26, 0.9, 0.3, 0xc6c9a4, 0.13]], shaft: [[0.18, 1.02, 0.62, 0.62, 0.12, 22, 0.1], [0.42, 1.02, 0.8, 0.66, 0.08, 22, 0.08]], sunny: 0xffe9b0, motes: [22, 0.15, 0.85, 0.5, 0.9, 16, 22], leaves: [[-3.6, -4.6, 6], [5, -4.4, 6]], near: [[-1, -1, 0.28, 0, 0], [1, -1, 0.28, 0, 1]], leaf: 0x080f0a, hang: [-7, 3.4],
    still: '5.6,-19 0.2,-11.8 10.4,-6 -9.1,-5.1 4.5,-4.9 11.1,-4.1 -11.6,-3 11.6,-1.2 -12.1,-0.7 11.5,1.4' },
  chase: {
    cool: 0x0d1420, mist: [[0.3, 0.6, 26, 1.2, 0.3, 0xd2b48c, 0.18], [0.85, 0.66, 27, 1, 0.34, 0xd8bc94, 0.15]], shaft: [[0.1, 1.02, 0.5, 0.6, 0.12, 25, 0.12], [0.5, 1.02, 0.9, 0.62, 0.1, 25, 0.1]], sunny: 0xffd89c, motes: [18, 0.1, 0.95, 0.5, 0.9, 16, 21], leaves: [[1, -2.8, 6], [7, -2.6, 6]], near: [[-1, -1, 0.28, 0, 0], [1, -1, 0.28, 0, 1]], leaf: 0x080f0a, order: -7.5 },
  crossing: {
    cool: 0x0a0c18, flat: 0.55, foot: [-1.3, 0.4], mist: [[0.5, 0.5, 28, 0.62, 0.22, 0xa89aa6, 0.24], [0.32, 0.52, 25, 0.8, 0.18, 0x8d8cab, 0.16]], shaft: [[0.3, 1, 0.62, 0.45, 0.13, 36, 0.12], [0.48, 1, 0.78, 0.5, 0.08, 36, 0.09]], sunny: 0xe0b8a4, motes: [20, 0.22, 0.78, 0.3, 0.85, 17, 22], leaves: [[-3.4, -3, 6.4], [3.6, -4, 6.4]], hang: [-5, 2],
    water: { y: -1.5, is: 'smoothstep(-1.4, -1.485, p.y)', sky: 0x8a84a6, k: 0.032, glint: 0.04 }, near: [], leaf: 0x070d09,
    still: '-4.9,-20 12.7,-18 12.8,-18 -9.4,-17 17,-13.9 17.1,-14 7,-13.4 -15.5,-13 -5.8,-11.5 10.4,-9.5 -9.8,-8.5 -9.4,-8.5 7.3,6.2 9.6,-8.3 6.6,0.4 7.8,-1 -7.7,-0.4 -3.9,-0.5 3.7,-9 -4,-7.8 5.2,-5.2 6.7,2 -6.7,2.2 7.9,3.6 -7.4,3.9' },
};

/** one small picture that repeats: red and green the slope of still water, blue clouds. Made once */
let NOISE = null;
function noise() {
  if (NOISE) return NOISE; const n = 128, d = new Uint8Array(n * n * 4), W = []; let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, PI2 = Math.PI * 2;
  for (let i = 0; i < 9; i++) W.push([Math.round((r() - 0.5) * 12) || 2, Math.round((r() - 0.5) * 12) || 3, r() * PI2]); const C = []; for (let i = 0; i < 7; i++) C.push([Math.round((r() - 0.5) * 6) || 1, Math.round((r() - 0.5) * 6) || 1, r() * PI2]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0, c = 0; for (const w of W) { const l = Math.hypot(w[0], w[1]), k = Math.cos((w[0] * x + w[1] * y) / n * PI2 + w[2]); a += k * w[0] / l; b += k * w[1] / l; } for (const w of C) c += Math.sin((w[0] * x + w[1] * y) / n * PI2 + w[2] + 1.3 * Math.sin((x * w[1] - y * w[0]) / n * PI2)); const q = (y * n + x) * 4; d[q] = clamp(127.5 + a * 26, 0, 255); d[q + 1] = clamp(127.5 + b * 26, 0, 255); d[q + 2] = clamp(127.5 + c * 26, 0, 255); d[q + 3] = 255; }
  NOISE = new T.DataTexture(d, n, n, T.RGBAFormat); NOISE.wrapS = NOISE.wrapT = T.RepeatWrapping; NOISE.magFilter = T.LinearFilter; NOISE.minFilter = T.LinearMipmapLinearFilter; NOISE.generateMipmaps = true; NOISE.needsUpdate = true; NOISE.userData.shared = true; return NOISE;
}
/** where the picture shows open water: red = nothing but water, green = the lake with the leaves that float on it. Both are a little smaller than the truth and soft, so that no bank, log or fern is ever touched */
function openWater(map, far) {
  const w = 448, h = 252, n = w * h, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); let d; try { g.drawImage(map.image, 0, 0, w, h); d = g.getImageData(0, 0, w, h).data; } catch (e) { return null; }
  const blur = (a, r) => { const t = new Float32Array(n), o = new Float32Array(n), k = 1 / (2 * r + 1); for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x < w + r; x++) { if (x + r < w) s += a[y * w + x + r]; if (x - r > 0) s -= a[y * w + x - r - 1]; if (x >= 0 && x < w) t[y * w + x] = s * k; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h + r; y++) { if (y + r < h) s += t[(y + r) * w + x]; if (y - r > 0) s -= t[(y - r - 1) * w + x]; if (y >= 0 && y < h) o[y * w + x] = s * k; } } return o; };
  const open = new Float32Array(n); for (let i = 0; i < n; i++) { const r = d[i * 4], q = d[i * 4 + 1], b = d[i * 4 + 2]; open[i] = b > r * 1.1 && b > q * 0.92 && b > 9 ? 1 : 0; }
  const e = Math.ceil(far), lake = blur(blur(open, e + 2).map((v) => (v > 0.4 ? 1 : 0)), e + 1), water = blur(open, e > 2 ? 2 : 1), out = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const l = step(0.72, 1, lake[i]); out[i * 4] = 255 * step(0.62, 1, water[i]) * l; out[i * 4 + 1] = 255 * l; out[i * 4 + 3] = 255; }
  const t = new T.DataTexture(out, w, h, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.flipY = false; t.needsUpdate = true; return t;
}
/** two clusters of leaves out of focus: drawn in dark tones and small, so that they come out soft */
let NEAR = null;
function nearLeaves() {
  if (NEAR) return NEAR; const n = 128, c = document.createElement('canvas'), d = document.createElement('canvas'); c.width = d.width = n * 2; c.height = d.height = n; const g = c.getContext('2d'), h = d.getContext('2d');
  const blade = (x, y, a, l, w, tone) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w, -l * 0.25, w * 1.05, -l * 0.7, 0, -l); g.bezierCurveTo(-w * 1.05, -l * 0.7, -w, -l * 0.25, 0, 0); const f = g.createLinearGradient(-w, 0, w, 0); f.addColorStop(0, `rgb(${tone * 0.5},${tone * 0.62},${tone * 0.5})`); f.addColorStop(0.47, `rgb(${tone * 0.8},${tone},${tone * 0.7})`); f.addColorStop(0.53, `rgb(${tone * 0.4},${tone * 0.5},${tone * 0.42})`); f.addColorStop(1, `rgb(${tone * 0.62},${tone * 0.78},${tone * 0.6})`); g.fillStyle = f; g.fill(); g.restore(); };
  for (const [k, list] of [[0, [[4, 1.36, 104, 17, 120], [2, -0.12, 78, 14, 120], [0, 0.98, 116, 19, 170], [0, 0.28, 112, 18, 200], [0, 0.62, 92, 17, 255]]], [1, [[2, -1.3, 108, 24, 130], [2, 0.02, 84, 21, 130], [0, -0.92, 104, 25, 190], [0, -0.42, 114, 25, 255]]]]) { g.save(); g.beginPath(); g.rect(k * n, 0, n, n); g.clip(); for (const [o, a, l, w, tone] of list) blade(k ? n * 2 - 1 - o : 1 + o, n - 1, a, l, w, tone); g.restore(); }
  for (let i = 0; i < 13; i++) { const q = i * 2.4, r = i ? 1.2 + (i % 3) * 1.3 : 0; h.globalAlpha = 1 / (i + 1); h.globalCompositeOperation = 'source-over'; h.drawImage(c, Math.cos(q) * r, Math.sin(q) * r); }
  NEAR = new T.CanvasTexture(d); NEAR.userData.shared = true; return NEAR;
}

const WATER = (o) => `
  vec3 p = vAir; float wet = ${o.is};
  if (wet > 0.004) {
    vec2 w1 = texture2D(uAirN, p.xz * 0.13 + uAirT * vec2(0.014, 0.009)).xy, w2 = texture2D(uAirN, p.zx * 0.31 - uAirT * vec2(0.019, 0.022)).xy, n = (w1 + w2 * 0.8 - 0.9) * 1.1; float ring = 0.0, torn = 0.45 + 1.1 * w1.x;
    for (int i = 0; i < 6; i++) { vec4 r = uAirR[i]; float age = uAirT - r.z; if (r.w > 0.0 && age < 3.6) { vec2 d = p.xz - r.xy; float l = length(d), x = l - 0.2 - age * 1.15, w = r.w * exp(-x * x * 6.5) * sin(x * 11.0) * smoothstep(3.6, 0.6, age) * smoothstep(0.0, 0.12, age); n += d / max(l, 0.05) * w * 0.45; ring += w * torn; } }
    ${o.seen ? 'vec2 see = texture2D(uAirW, vMapUv).xy; float lake = wet * see.y, open = wet * see.x;' : 'vec4 still = texture2D(map, vMapUv); float lake = wet, open = wet * smoothstep(0.08, 0.19, still.b / (still.g + 0.004));'} // leaves on the water drift as a whole and mirror nothing
    vec2 slow = (texture2D(uAirN, p.xz * 0.035 + uAirT * vec2(0.004, -0.003)).xy - 0.5) * vec2(0.012, 0.004) * lake; vec3 c = texture2D(map, vMapUv + slow + n * vec2(0.0024, 0.0009) * open).rgb;
    vec3 V = normalize(cameraPosition - p), Q = reflect(-V, normalize(vec3(n.x * 0.16, 1.0, n.y * 0.16))); vec2 u = p.xz + n * vec2(0.5, 0.22);
    float gap = smoothstep(0.5, 1.0, texture2D(uAirN, u * vec2(0.034, 0.15) + uAirT * vec2(0.0085, 0.003)).b * 0.62 + texture2D(uAirN, u * vec2(0.021, 0.083) - uAirT * vec2(0.006, 0.0022) + 0.37).b * 0.42), F = 0.1 + 0.9 * pow(1.0 - max(V.y, 0.0), 3.0); // long calm streaks of sky
    float g = pow(max(dot(Q, uAirG.xyz), 0.0), 40.0) * uAirG.w * (0.3 + 0.7 * gap);
    diffuseColor.rgb = mix(diffuseColor.rgb, c + (uAirSky * ((0.05 + gap) * F * ${o.k.toFixed(2)} * 3.0 + max(ring, 0.0) * 0.16 + min(ring, 0.0) * 0.03) + vec3(1.0, 0.86, 0.62) * g) * open, wet);
  }`;
/** water for the mesh that carries it */
function wetten(m, L, U) {
  const seen = L.blue && m.map && m.map.image ? openWater(m.map, L.blue) : null, o = Object.assign({ seen }, L); if (seen) U.uAirW.value = seen;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vAir;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAir = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = 'varying vec3 vAir; uniform sampler2D uAirN; uniform sampler2D uAirW; uniform float uAirT; uniform vec4 uAirR[6]; uniform vec3 uAirSky; uniform vec4 uAirG; uniform float uAirOn;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n if (uAirOn > 0.5) {${WATER(o)}\n }`);
  }; m.customProgramCacheKey = () => 'water ' + o.is + o.k + !!seen; m.needsUpdate = true;
}
/** plants that stir. Every card in the mesh is a piece of its own: standing ones move at the top, hanging ones at the bottom, stone and wood not at all */
const stones = (L) => (L.still || '').split(' ').filter(Boolean).map((s) => s.split(',').map(Number));
function weights(mesh, L) {
  const g = mesh.geometry; if (g.attributes.aStir) return; const P = g.attributes.position, n = P.count, w = new Float32Array(n), at = mesh.position, still = stones(L), { of, seen, box } = pieces(g);
  for (const b of box.values()) { b.x += at.x; b.z += at.z; b.k = still.some((s) => Math.abs(s[0] - b.x) < 0.13 && Math.abs(s[1] - b.z) < 0.13) || b.z < -26 ? 0 : clamp((b.hi - b.lo) / 1.3); b.hang = !!L.hang && b.z > L.hang[0] && b.lo > L.hang[1]; b.rack = !!L.rack && L.rack.some((s) => Math.abs(s[0] - b.x) < 0.3 && Math.abs(s[1] - b.z) < 0.3); }
  for (let i = 0; i < n; i++) if (seen[i]) { const b = box.get(of[i]), k = (P.getY(i) - b.lo) / Math.max(0.05, b.hi - b.lo); const x = P.getX(i); w[i] = b.rack ? 1.7 * step(0.5, 1.3, Math.min(x - b.x0, b.x1 - x)) * step(1, 0.5, k) * step(0.2, 0.45, k) : b.k * Math.pow(b.hang ? 1 - k : k, 1.4) * (b.hang ? 1.5 : 1); } g.setAttribute('aStir', new T.BufferAttribute(w, 1));
}
function stir(m, U) {
  m.onBeforeCompile = (s) => { s.uniforms.uAirT = U.uAirT; s.vertexShader = 'attribute float aStir; uniform float uAirT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 q = (modelMatrix * vec4(position, 1.0)).xyz; float a = uAirT * 0.8 + q.x * 0.35 + q.z * 0.5; transformed.x += aStir * (sin(a) * 0.05 + sin(a * 2.3 + q.x * 1.7 + q.y * 1.3) * 0.022); transformed.y += aStir * sin(a * 1.4 + q.x * 2.1) * 0.014; }`); };
  m.customProgramCacheKey = () => 'stir'; m.needsUpdate = true;
}
/** a cloth tied at its four corners (aStir: 0 there, 2 in the middle) fills with the breeze and sinks again, and the light on it goes with it */
function billow(m, U) {
  m.onBeforeCompile = (s) => { s.uniforms.uAirT = U.uAirT; s.vertexShader = 'attribute float aStir; uniform float uAirT; varying float vAirB;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 q = (modelMatrix * vec4(position, 1.0)).xyz; float a = uAirT * 1.15 + q.x * 1.1 + q.z * 0.7, b = uAirT * 0.47 + q.x * 0.21; float lift = 0.65 + 0.35 * sin(b); transformed.y += aStir * (0.055 * sin(b * 1.3) + 0.03 * lift * sin(a)); transformed.x += aStir * 0.014 * sin(b); vAirB = aStir * lift * cos(a) * 0.05; }`);
    s.fragmentShader = 'varying float vAirB;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 1.0 + vAirB;'); }; m.customProgramCacheKey = () => 'billow'; m.needsUpdate = true;
}
/** the endless path is made of long pictures: they bend in the shader. down: which side is loose */
function sway(m, U, down) {
  m.onBeforeCompile = (s) => { s.uniforms.uAirT = U.uAirT; s.fragmentShader = 'uniform float uAirT;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 q = vMapUv; float a = ${down ? '1.0 - q.y' : 'q.y'}; a *= a; q.x += a * (sin(uAirT * 0.8 + q.x * 90.0) * 0.0009 + sin(uAirT * 1.9 + q.x * 310.0 + q.y * 9.0) * 0.0004); diffuseColor *= texture2D(map, q);`); }; m.customProgramCacheKey = () => 'sway' + (down ? 1 : 0); m.needsUpdate = true;
}

/** everything that floats: flat pieces with two sides of their own (or turned to the camera), one shader */
class Float {
  constructor() { this.a = { position: [], aX: [], aY: [], aUv: [], aC: [], aK: [] }; this.n = 0; this.idx = []; }
  /** at: middle; X, Y: half sides (zero = turned to the camera, k[3] = size); c: [r, g, b, strength]; k: [kind, seed, extra, size] */
  put(at, X, Y, c, k) { const A = this.a; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { A.position.push(...at); A.aX.push(...X); A.aY.push(...Y); A.aUv.push(u, v); A.aC.push(...c); A.aK.push(...k); } const n = this.n; this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3); this.n += 4; }
  mesh(U) {
    const g = new T.BufferGeometry(), size = { aUv: 2, aC: 4, aK: 4 }; for (const k in this.a) g.setAttribute(k, new T.Float32BufferAttribute(this.a[k], size[k] || 3)); g.setIndex(this.idx);
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, toneMapped: false, fog: false, uniforms: U,
      vertexShader: `attribute vec3 aX; attribute vec3 aY; attribute vec2 aUv; attribute vec4 aC; attribute vec4 aK; uniform float uAirT; varying vec2 vQ; varying vec4 vC; varying vec3 vK; varying float vH;
        void main() { vQ = aUv; vC = aC; vK = aK.xyz; float s = aK.y, t = uAirT; vec3 c = position, X = aX, Y = aY; vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), W = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          if (aK.x > 1.5 && aK.w > 0.0) { X = R * aK.w; Y = W * aK.w; }
          if (aK.x > 1.5 && aK.x < 2.5) { c += vec3(sin(t * 0.11 + s * 40.0) * 0.9 + t * 0.0, sin(t * 0.09 + s * 70.0) * 0.6, sin(t * 0.07 + s * 23.0) * 0.6); vC.a *= 0.35 + 0.65 * smoothstep(-0.2, 0.9, sin(t * 0.33 + s * 90.0)); }
          else if (aK.x > 2.5 && aK.x < 3.5) { c += vec3(sin(t * 0.23 + s * 40.0) * 1.1 + sin(t * 0.61 + s * 9.0) * 0.3, sin(t * 0.31 + s * 70.0) * 0.35, sin(t * 0.19 + s * 23.0) * 0.8); float b = sin(t * (0.5 + s * 0.35) + s * 60.0); vC.a *= smoothstep(0.1, 0.95, b); }
          else if (aK.x > 3.5 && aK.x < 4.5) { float P = 17.0 + s * 6.0, f = fract(t / P + s) * P / 7.0; float a = f * 6.3 + s * 9.0, roll = sin(a * 1.1) * 1.1, turn = t * 0.5 + s * 20.0; c.y += aK.z * (1.0 - f) + 0.03; c.x += sin(a) * 0.45 + f * 0.8; c.z += cos(a * 0.7) * 0.3;
            X = vec3(cos(turn) * cos(roll), sin(roll), sin(turn) * cos(roll)) * aK.w; Y = vec3(-sin(turn), sin(a * 0.9) * 0.35, cos(turn)) * aK.w * 1.7; vC.a *= step(f, 1.0) * smoothstep(0.0, 0.05, f) * smoothstep(1.0, 0.97, f); vK.z = roll; }
          else if (aK.x > 5.5) { float a = t * (0.5 + s * 0.45) * (fract(s * 7.0) < 0.5 ? -1.0 : 1.0) + s * 50.0, q = aK.z * (0.75 + 0.25 * sin(t * 0.37 + s * 20.0)); c += vec3(cos(a) * q, sin(a * 1.7 + s * 9.0) * q * 0.3 + sin(t * 2.3 + s * 60.0) * 0.06, sin(a) * q * 0.55); float way = dot(vec3(-sin(a), 0.0, cos(a) * 0.55) * (fract(s * 7.0) < 0.5 ? -1.0 : 1.0), R); X = R * aK.w * (way < 0.0 ? -1.0 : 1.0); Y = W * aK.w; }
          else if (aK.x > 4.5 && aK.z > 0.0) vC.a *= 0.62 + 0.4 * sin(t * 0.85 + s * 6.0) * (0.75 + 0.25 * sin(t * 0.31 + s * 17.0));
          else if (aK.x > 4.5) { float fl = 0.86 + 0.07 * sin(t * 2.1 + s * 30.0) + 0.05 * sin(t * 5.3 + s * 50.0) * sin(t * 0.7 + s * 11.0) + 0.04 * sin(t * 0.43 + s * 80.0); vC.a *= fl; }
          vec3 P0 = c + X * aUv.x + Y * aUv.y; vH = P0.y; gl_Position = projectionMatrix * viewMatrix * vec4(P0, 1.0); if (vC.a < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `uniform sampler2D uAirN; uniform float uAirT; uniform vec2 uFoot; varying vec2 vQ; varying vec4 vC; varying vec3 vK; varying float vH;
        void main() { float a; float lay = 0.0; vec3 c = vC.rgb; vec2 q = vQ;
          if (vK.x < 0.5) { float e = 1.0 - smoothstep(0.35, 1.0, length(q * vec2(1.0, 1.05))); vec2 u = q * vec2(vK.z, 1.0) * 0.13 + vK.y; float n1 = texture2D(uAirN, u + uAirT * vec2(0.0042, 0.0006)).b, n2 = texture2D(uAirN, u * 2.3 - uAirT * vec2(0.0061, -0.001)).b; a = vC.a * e * smoothstep(0.24, 0.92, n1 * 0.62 + n2 * 0.38 + 0.08) * 1.25; lay = 1.0; }
          else if (vK.x < 1.5) { float n = texture2D(uAirN, vec2(q.x * 0.11 + vK.y + uAirT * 0.0019, vK.y + uAirT * 0.0012)).b; float e = 1.0 - q.x * q.x; a = vC.a * e * e * smoothstep(0.3, 0.75, n) * smoothstep(-1.0, 0.35, q.y) * smoothstep(1.0, 0.7, q.y) * 1.25; }
          else if (vK.x < 2.5) { float d = 1.0 - smoothstep(0.0, 1.0, length(q)); a = vC.a * d * d; }
          else if (vK.x < 3.5) { float d = length(q); a = vC.a * (smoothstep(0.2, 0.06, d) + 0.32 * pow(max(0.0, 1.0 - d), 2.5)); }
          else if (vK.x < 4.5) { float w = abs(q.x) - 0.8 * (1.0 - q.y * q.y) * (0.75 - 0.25 * q.y); a = vC.a * smoothstep(0.06, -0.06, w); lay = 1.0; c *= 0.72 + 0.4 * abs(vK.z) + 0.12 * step(0.0, q.x); }
          else if (vK.x < 5.5) { float d = max(0.0, 1.0 - length(q)); a = vC.a * d * d * (0.6 + 0.4 * d); }
          else { float body = length((q - vec2(0.0, -0.08)) * vec2(1.25, 3.2)), wing = length((q - vec2(-0.05, 0.42)) * vec2(1.9, 2.6)); a = smoothstep(1.0, 0.45, body); c *= 0.3 + 0.9 * smoothstep(0.35, 0.65, abs(fract(q.x * 1.9 + 0.2) - 0.5) * 2.0); c += vec3(0.10, 0.09, 0.08) * (1.0 - a); a = vC.a * max(a, 0.3 * smoothstep(1.0, 0.3, wing)); lay = 1.0; }
          if (vK.x < 1.5) a *= smoothstep(uFoot.x, uFoot.y, vH); gl_FragColor = vec4(c * a, a * lay); }` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; return o;
  }
}

let here = null;
/** rings on the water of the arena that is up */
export const splash = (x, z, strength = 1) => { if (here) here.splash(x, z, strength); };
const LOTS = 24;
export function air(world, name, { root, parts, shot, sun, inside, floor }) {
  const L = PLACES[name]; if (!L) return { splash() {}, ground() {}, off() {} };
  const low = world.low, t0 = world.time, now = { value: 0 }, rings = [], U = { uAirN: { value: low ? null : noise() }, uAirW: { value: null }, uFoot: { value: new T.Vector2(...(L.foot || [0.25, 1.9])) }, uAirT: now, uAirR: { value: rings }, uAirSky: { value: new T.Color(0) }, uAirG: { value: new T.Vector4(0, 1, 0, 0) }, uAirOn: { value: 1 } }; for (let i = 0; i < 6; i++) rings.push(new T.Vector4(0, 0, -99, 0));
  // ---- shade right under the feet. It is worked out just before it is drawn, when everybody already stands where this picture shows them
  const spots = []; for (let i = 0; i < LOTS; i++) spots.push(new T.Vector4(0, 0, 0, 0)); const g = new T.BufferGeometry(), at = [], id = [], ix = []; for (let i = 0; i < LOTS; i++) { for (const [x, z] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { at.push(x, 0, z); id.push(i); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('aI', new T.Float32BufferAttribute(id, 1)); g.setIndex(ix);
  const dark = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false, uniforms: { uS: { value: spots }, uC: { value: sh(L.cool) } }, vertexShader: `uniform vec4 uS[${LOTS}]; attribute float aI; varying vec3 vQ; void main() { vec4 s = uS[int(aI + 0.5)]; vQ = vec3(position.xz, s.w); gl_Position = s.w < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(s.x + position.x * s.z, 0.016, s.y + position.z * s.z * ${(L.flat || 0.8).toFixed(2)}, 1.0); }`, fragmentShader: 'uniform vec3 uC; varying vec3 vQ; void main() { float d = max(0.0, 1.0 - length(vQ.xy)); gl_FragColor = vec4(uC, vQ.z * d * d * (3.0 - 2.0 * d)); }' }));
  dark.name = 'air shade'; dark.frustumCulled = false; dark.renderOrder = 2; root.add(dark); const things = [], V = new T.Vector3(), W = new T.Vector3(); let n = 0;
  const spot = (x, z, r, a) => { if (n < LOTS && a > 0.01) spots[n++].set(x, z, r, a); }, over = inside || (() => true);
  const feet = (a) => { const r = a.root, J = a.body && a.body.joints; if (!r.visible || !r.parent || !J || !J.footL || !J.footR || !J.hips) return; const s = r.scale.y; J.hips.getWorldPosition(V); if (!over(V.x, V.z)) return; const hx = V.x, hz = V.z; J.footL.getWorldPosition(V); J.footR.getWorldPosition(W); const low2 = Math.min(V.y, W.y) / s - 0.06, up = 1 - step(0.02, 0.9, low2), mx = (hx * 2 + V.x + W.x) / 4, mz = (hz * 2 + V.z + W.z) / 4; if (up <= 0) return; spot(mx, mz, s * (0.62 + 0.2 * (1 - up)), 0.6 * up * up); spot(V.x, V.z + 0.05 * s, s * 0.34, 0.75 * (1 - step(0.09, 0.42, V.y / s))); spot(W.x, W.z + 0.05 * s, s * 0.34, 0.75 * (1 - step(0.09, 0.42, W.y / s))); };
  // ---- the rest
  let bits = null, big = 0, near = null;
  const cam = new T.PerspectiveCamera(shot.fov, 16 / 9, 0.1, 200); cam.position.set(...shot.pos); cam.lookAt(...shot.look); cam.updateMatrixWorld(); const R = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), Up = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), F = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).negate(), H = Math.tan(shot.fov * Math.PI / 360);
  const spotAt = (u, v, d) => new T.Vector3().copy(cam.position).addScaledVector(F, d).addScaledVector(R, (u - 0.5) * 2 * H * 16 / 9 * d).addScaledVector(Up, (v - 0.5) * 2 * H * d); let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (!low) {
    const Q = new Float(), sunny = rgb(L.sunny), side = (u) => (sun[0] > 0 ? 1 - u : u); // light falls from where the sun is painted
    for (const [u, v, d, w, h, c, a] of L.mist || []) { const s = H * d; Q.put(spotAt(u, v, d).toArray(), R.clone().multiplyScalar(w * s * 16 / 9).toArray(), Up.clone().multiplyScalar(h * s).toArray(), [...rgb(c), a], [0, rnd(), w * 16 / 9 / h, 0]); }
    for (const [x, y, z, w, h, c, a] of L.bank || []) Q.put([x, y + h, z], [w, 0, 0], [0, h, 0], [...rgb(c), a], [0, rnd(), w / h, 0]);
    for (const [u0, v0, u1, v1, w, d, a] of L.shaft || []) { const p = spotAt(side(u0), v0, d), q = spotAt(side(u1), v1, d), y = p.clone().sub(q).multiplyScalar(0.5), x = y.clone().normalize().cross(F).multiplyScalar(w * 2 * H * d); Q.put(p.add(q).multiplyScalar(0.5).toArray(), x.toArray(), y.toArray(), [...sunny, a], [1, rnd(), 0, 0]); }
    for (const [x0, x1, z, w, a, top = 9.6] of L.beam || []) { const s = sun[0] > 0 ? -1 : 1; Q.put([s * (x0 + x1) / 2, top / 2 + 0.1, z], [w, 0, 0], [s * (x0 - x1) / 2, top / 2 - 0.1, 0], [...sunny, a], [1, rnd(), 0, 0]); }
    for (const [x, y, z] of L.lamps || []) { const s = rnd(); Q.put([x, y, z], [0, 0, 0], [0, 0, 0], [1, 0.7, 0.34, 0.36], [5, s, 0, 1.15]); }
    for (const [x, y, z, k, a] of L.glow || []) Q.put([x, y, z], [0, 0, 0], [0, 0, 0], [1, 0.6, 0.26, a], [5, rnd(), 1, k]);
    for (const [x, z, w, d, a] of L.pool || []) Q.put([x, 0.05, z], [w, 0, 0], [0, 0, -d], [1, 0.62, 0.3, a], [5, 0.2, 1, 0]);
    big = Q.idx.length; const [m, u0, u1, v0, v1, d0, d1, lit = 0.42] = L.motes || [0]; for (let i = 0; i < m; i++) Q.put(spotAt(side(u0 + (u1 - u0) * rnd()), v0 + (v1 - v0) * rnd(), d0 + (d1 - d0) * rnd()).toArray(), [0, 0, 0], [0, 0, 0], [...sunny, lit], [2, rnd(), 0, (0.035 + 0.04 * rnd()) * d1 / 24]);
    for (let i = 0; i < (L.fire || 0); i++) { const k = i / L.fire * 6.283 + rnd() * 0.3, x = Math.cos(k) * (11.6 + rnd() * 1.6), z = Math.sin(k) * (7.2 + rnd()) - 0.6; Q.put([x, 0.9 + rnd() * 1.1, Math.min(z, 6.4)], [0, 0, 0], [0, 0, 0], [0.92, 1, 0.5, 0.85], [3, rnd(), 0, 0.3]); }
    if (L.flies) { const [k, x0, x1, y0, y1, z0, z1] = L.flies; for (let i = 0; i < k; i++) Q.put([x0 + (x1 - x0) * (i + rnd()) / k, y0 + (y1 - y0) * rnd(), z0 + (z1 - z0) * rnd()], [0, 0, 0], [0, 0, 0], [0.86, 1, 0.52, 0.75], [3, rnd(), 0, 0.26]); }
    for (const [x, y, z, k] of L.swarm || []) Q.put([x, y, z], [0, 0, 0], [0, 0, 0], [0.93, 0.62, 0.26, 0.9], [6, rnd(), k, 0.125]);
    for (const [x, z, h] of L.leaves || []) Q.put([x, 0, z], [0, 0, 0], [0, 0, 0], [...rgb((L.tints || [0x8a7a34, 0x6f7f35])[rnd() < 0.5 ? 0 : 1]), 1], [4, rnd(), h, 0.12]);
    bits = Q.mesh(U); bits.name = 'air'; bits.renderOrder = L.order === undefined ? 7 : L.order; root.add(bits);
    if (L.near && L.near.length) {
      const a = [], b = [], ixn = []; L.near.forEach(([x, y, s, turn, k], i) => { for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { a.push(x, y, s); b.push(x < 0 ? u : 1 - u, v, (k + (x < 0 ? u : 1 - u)) / 2, i); } void turn; ixn.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
      const gn = new T.BufferGeometry(); gn.setAttribute('position', new T.Float32BufferAttribute(a, 3)); gn.setAttribute('aB', new T.Float32BufferAttribute(b, 4)); gn.setIndex(ixn);
      near = new T.Mesh(gn, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, side: T.DoubleSide, uniforms: { map: { value: nearLeaves() }, uAirT: now, uC: { value: sh(L.leaf) }, uF: { value: new T.Vector2(1, 1) }, uZ: { value: 1 } }, vertexShader: `attribute vec4 aB; uniform float uAirT; uniform float uZ; uniform vec2 uF; varying vec3 vQ;
        void main() { float sx = -sign(position.x), a = sin(uAirT * 0.6 + aB.w * 2.0) * 0.022 + sin(uAirT * 0.27 + aB.w) * 0.02; vec2 q = vec2(abs(aB.x - step(0.0, position.x)) , aB.y); q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)) - vec2(0.5, 0.3); q *= position.z * 2.0; vQ = vec3(aB.z, aB.y, aB.w < 0.5 ? uF.x : uF.y); gl_Position = vec4(vec2(position.x + sx * q.x * 0.5625, position.y + q.y) * uZ, 0.0, 1.0); }`, fragmentShader: 'uniform sampler2D map; uniform vec3 uC; varying vec3 vQ; void main() { vec4 t = texture2D(map, vQ.xy); gl_FragColor = vec4(uC * (0.55 + 1.9 * t.g), smoothstep(0.1, 0.9, t.a) * 0.96 * vQ.z); }' })); near.name = 'air near'; near.frustumCulled = false; near.renderOrder = 20; root.add(near);
    }
    for (const k in parts) { const o = parts[k]; if (/^(plants|banner\d|bush\d)/.test(k) && o.isMesh && o.material.transparent) { weights(o, L); if (name === 'store' && k !== 'plants') billow(o.material, U); else stir(o.material, U); } } if (name === 'chase') { for (const [k, d] of [['canopy', true], ['bank', false], ['verge', false]]) if (parts[k]) sway(parts[k].material, U, d); }
    const w = L.water, o = w && (parts.water || parts.ground); if (o) { wetten(o.material, w, U); U.uAirSky.value.set(w.sky); const G = new T.Vector3(sun[0], 0, sun[2]).normalize().multiplyScalar(0.42).setY(0.9).normalize(); if (name === 'crossing') G.set(G.x * 0.6, 0.35, -0.9).normalize(); U.uAirG.value.set(G.x, G.y, G.z, w.glint); }
  }
  let nth = 0; const B = {
    shade: dark, bits, near,
    splash(x, z, k = 1, wait = 0) { rings[nth++ % 6].set(x, z, now.value + wait, clamp(k, 0.1, 1.6)); },
    ground(o, r = 0.4) { things.push({ o, r }); return o; },
    off() { stop(); if (here === B) here = null; if (U.uAirW.value) { U.uAirW.value.dispose(); U.uAirW.value = null; } },
  }; here = B;
  // ---- whoever falls into the water makes rings, and whoever sits in it a few small ones
  let wide = 0; const wasUp = new Map(), sat = new Map(), WY = L.water ? L.water.y : 0;
  const stop = world.tick((dt) => {
    now.value = world.time - t0; if (low || !L.water) return;
    const w = floor ? floor() : 0; if (w < wide - 0.1) for (let i = 0; i < 5; i++) { const q = i * 1.257 + 0.5 + Math.sin(i * 7) * 0.35; B.splash(Math.cos(q) * wide, Math.sin(q) * wide, 0.8 + 0.4 * Math.abs(Math.sin(i * 5)), 0.45 + (i * 0.37) % 0.5); } wide = w; // the rim of the platform goes under
    for (const a of world.actors.values()) { const r = a.root, y = r.position.y, was = wasUp.get(a); wasUp.set(a, y); if (!r.visible || was === undefined) continue; if (was > WY && y <= WY) B.splash(r.position.x, r.position.z, 1.3); else if (was < WY && y >= WY) B.splash(r.position.x, r.position.z, 0.7); else if (y < WY && y > WY - 1.1) { const s = (sat.get(a) || 0) + dt; if (s > 2.6) { sat.set(a, 0); B.splash(r.position.x, r.position.z, 0.45); } else sat.set(a, s); } }
  });
  let had = 0; dark.onBeforeRender = (r, scene, camera) => {
    now.value = world.time - t0; n = 0; for (const a of world.actors.values()) if (!a.body.ghost) feet(a); /* no shadow of somebody whose body is still being made */
    for (let i = things.length - 1; i >= 0; i--) { const q = things[i]; if (!q.o.parent) { things.splice(i, 1); continue; } if (!q.o.visible) continue; q.o.getWorldPosition(V); if (over(V.x, V.z)) spot(V.x, V.z, q.r * (1 + Math.max(0, V.y) * 0.25), 0.6 / (1 + Math.max(0, V.y - q.r) * 1.6)); }
    for (let i = n; i < had; i++) spots[i].w = 0; had = n;
    const s = world.strain || 0; if (s > 0) { if (near) near.visible = false; if (bits) { bits.geometry.setDrawRange(big, Infinity); if (s > 1) bits.visible = false; } if (s > 1) U.uAirOn.value = 0; }
    if (near && near.visible) { // never over anybody: they fade while somebody is close to that corner
      const f = near.material.uniforms.uF.value; let l = 1, q = 1; for (const a of world.actors.values()) { if (!a.root.visible) continue; V.copy(a.root.position); V.y += 0.7; V.project(camera); if (V.y > 0) continue; const y = Math.max(0, V.y + 1); l = Math.min(l, step(0.28, 0.5, Math.hypot(V.x + 1, y * 0.75))); q = Math.min(q, step(0.28, 0.5, Math.hypot(V.x - 1, y * 0.75))); } f.x += (l - f.x) * 0.06; f.y += (q - f.y) * 0.06; near.material.uniforms.uZ.value = clamp(1 + (shotFar - camera.position.distanceTo(W.set(...shot.look))) * 0.004, 1, 1.12); }
  }; const shotFar = Math.hypot(shot.pos[0] - shot.look[0], shot.pos[1] - shot.look[1], shot.pos[2] - shot.look[2]);
  edges(world, name, { root, parts, shot, still: stones(L).concat(L.rack || []) }); return B;
}
