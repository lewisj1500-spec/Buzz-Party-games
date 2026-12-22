// The back wall: a giant lit fan, blades opening around a half-moon video screen, with chasing bulbs and lamp banks. "Fanfare" is the motif of the whole set.
import * as T from '../vendor/three.js';
import { part, melt } from './studio-geo.js';
const PI = Math.PI;
export const WALL = { z: -10.6, y: 0.35, R: 4.3, R2: 8.6 };
const SCREEN = `uniform float uWin, uT, uDim, uHit, uFrom, uTo, uMix, uCalm; uniform vec3 uHitC; varying vec2 vP;
const vec3 PK = vec3(1.0,0.13,0.56), GD = vec3(1.0,0.74,0.08), CY = vec3(0.06,0.8,1.0), VI = vec3(0.36,0.1,0.92), DK = vec3(0.12,0.02,0.36), WH = vec3(1.0,0.97,0.9);
float aa(float d, float w){ return smoothstep(-w, w, d); }
vec3 pat(float k, vec2 p, float t){
  float r = length(p), a = atan(p.x, p.y + 0.0001);
  if (k < 0.5) { float s = sin(a * 14.0 + t * 0.9 + 0.5 * sin(r * 5.0 - t * 2.0)); vec3 c = mix(VI, PK, aa(s, 0.12)); float ring = sin(r * 16.0 - t * 4.0); c = mix(c, GD, aa(ring - 0.82, 0.06) * 0.9); return mix(c, WH, smoothstep(0.32, 0.05, r)); }
  if (k < 1.5) { vec2 g = p * vec2(5.0, 6.5); g.y -= t * 0.6; float row = floor(g.y); g.x += mod(row, 2.0) * 0.5; vec2 f = vec2(fract(g.x) - 0.5, fract(g.y)); float d = length(f), b = mod(floor(d * 5.0) + row, 3.0); vec3 c = b < 0.5 ? CY : b < 1.5 ? VI : PK; c = mix(c, WH, aa(0.1 - d, 0.03)); return mix(DK, c, aa(0.62 - d, 0.02)); }
  if (k < 2.5) { float z = p.y * 7.0 + abs(fract(p.x * 3.0) - 0.5) * 2.4 - t * 1.4, s = fract(z / 4.0) * 4.0; vec3 c = s < 1.0 ? GD : s < 2.0 ? PK : s < 3.0 ? VI : CY; return mix(c * 0.55, c, aa(fract(z) - 0.12, 0.06)); }
  float col = floor(p.x * 12.0 + 0.5), h = 0.42 + 0.28 * sin(t * 3.0 + col * 1.3) + 0.22 * sin(t * 5.3 + col * 2.1), x = abs(fract(p.x * 12.0 + 0.5) - 0.5), on = aa(0.4 - x, 0.03) * aa(h - p.y, 0.01) * aa(fract(p.y * 16.0) - 0.2, 0.08); vec3 c = mix(CY, PK, clamp(p.y * 1.5, 0.0, 1.0)); c = mix(c, GD, smoothstep(0.55, 0.8, p.y)); return mix(DK + VI * 0.25 * (1.0 - r), c, on);
}
void main(){ vec2 p = vP; float r = length(p); vec3 c = mix(pat(uFrom, p, uT), pat(uTo, p, uT), smoothstep(-0.06, 0.06, uMix * 1.2 - r));
 float ring = smoothstep(0.16, 0.0, abs(r - (1.0 - uHit) * 1.3)); c = mix(c, uHitC, clamp(uHit * 0.55 + ring * step(0.01, uHit), 0.0, 1.0));
 { float sb = aa(sin(atan(p.x, p.y + 0.0001) * 12.0 + uT * 1.4), 0.1); vec3 gd = mix(vec3(1.0, 0.5, 0.04), vec3(1.0, 0.86, 0.32), sb); gd = mix(gd, WH, smoothstep(0.5, 0.0, r) + 0.5 * aa(sin(r * 14.0 - uT * 7.0) - 0.8, 0.08)); c = mix(c, gd, uWin); }
 vec2 g = fract(p * 64.0) - 0.5; c *= 0.8 + 0.32 * smoothstep(0.52, 0.2, length(g)); c *= smoothstep(1.02, 0.96, r) * 0.35 + 0.65;
 float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(c, mix(DK, VI, l * 0.8), uCalm * 0.72); gl_FragColor = vec4(c * uDim, 1.0); }`;
const BLADE = `uniform float uWin, uTwin, uT, uDim, uUp, uHit, uCalm; uniform vec3 uHitC; varying vec3 c; varying float k, em; varying vec2 q; varying vec3 n; void main(){
 float w = 0.5 + 0.5 * sin(k * 0.55 - uT * (1.6 + 4.0 * uUp)), run = smoothstep(0.35, 0.0, abs(fract(q.y - uT * (0.35 + 0.6 * uUp) + abs(k) * 0.07) - 0.5));
 vec3 o = c * (em > 0.5 ? (0.45 + 0.45 * w + 0.7 * run) : 0.6 + 0.5 * n.z); if (em > 0.5) { float mid = smoothstep(0.5, 0.0, abs(q.x - 0.5)); o *= 0.62 + 0.6 * mid; o += vec3(1.0, 0.9, 0.8) * run * mid * 0.45; }
 o = mix(o, vec3(1.0, 0.66, 0.12) * (0.45 + 0.4 * sin(k * 3.14159 + uT * 9.0) + 0.75 * run), uWin * em * 0.85); o = mix(o, uHitC, uHit * 0.5 * em); o = mix(o, vec3(0.2, 0.05, 0.5) * dot(o, vec3(0.4)), uCalm * 0.62); if (uTwin > 0.5) o *= (1.0 - q.y) * (1.0 - q.y) * em; gl_FragColor = vec4(o * uDim, 1.0); }`;
export function wall(low, U, twin) {
  const g = new T.Group(); g.position.set(0, WALL.y, WALL.z); const { R, R2 } = WALL;
  const sg = new T.CircleGeometry(R, 64, 0, PI); sg.userData.shared = true;
  g.add(new T.Mesh(sg, new T.ShaderMaterial({ uniforms: U, vertexShader: `varying vec2 vP; void main(){ vP = position.xy / ${R.toFixed(2)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: SCREEN })));
  // blades: tapered light panels, like a paper fan
  const P = [], N = [], C = [], K = [], Q = [], E = [], I = [], n = 23, cols = ['#ff2c97', '#5b1fe0', '#ffae14', '#5b1fe0', '#12b9f2', '#5b1fe0'].map((x) => new T.Color(x).convertLinearToSRGB());
  const quad = (pts, nor, col, k, em) => { const b = P.length / 3; pts.forEach((p, i) => { P.push(...p); N.push(...nor); C.push(col.r, col.g, col.b); K.push(k); Q.push(i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0); E.push(em); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const at = (r, a, z) => [Math.sin(a) * r, Math.cos(a) * r, z], gold = new T.Color(1, 0.72, 0.22), m = (n - 1) / 2, w = PI / n;
  for (let i = 0; i < n; i++) {
    const a0 = -PI / 2 + w * i, a1 = a0 + w, r1 = R + 0.62, r2 = R2 + (i % 2 ? 0 : -0.7), z = i % 2 ? -0.5 : -0.15, c = cols[Math.round(Math.abs(i - m)) % cols.length], pad = 0.02;
    quad([at(r1, a1 - pad, z), at(r1, a0 + pad, z), at(r2, a0 + pad, z - 0.35), at(r2, a1 - pad, z - 0.35)], [0, 0, 1], c, i - m, 1);
    quad([at(r2, a1 - pad, z - 0.3), at(r2, a0 + pad, z - 0.3), at(r2 + 0.16, a0 + pad, z - 0.3), at(r2 + 0.16, a1 - pad, z - 0.3)], [0, 0, 1], gold, i, 0); quad([at(r1, a1 + 0.012, z + 0.02), at(r1, a1 - 0.012, z + 0.02), at(r2, a1 - 0.012, z - 0.3), at(r2, a1 + 0.012, z - 0.3)], [0, 0, 0.6], gold, i, 0);
  }
  const bg = new T.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aK', K, 1], ['aQ', Q, 2], ['aE', E, 1]].forEach(([k, a, s]) => bg.setAttribute(k, new T.Float32BufferAttribute(a, s))); bg.setIndex(I); bg.userData.shared = true;
  g.add(new T.Mesh(bg, new T.ShaderMaterial({ uniforms: Object.assign({ uTwin: { value: twin ? 1 : 0 } }, U), side: T.DoubleSide, vertexShader: 'attribute vec3 color; attribute float aK, aE; attribute vec2 aQ; varying vec3 c, n; varying float k, em; varying vec2 q; void main(){ c = color; k = aK; em = aE; q = aQ; n = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: BLADE })));
  // glossy arches round the screen
  g.add(new T.Mesh(melt([part(new T.TorusGeometry(R + 0.16, 0.2, 10, 56, PI), '#ffb629'), part(new T.TorusGeometry(R + 0.5, 0.15, 8, 56, PI), '#6a1fe6')]), new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.22 })));
  return g;
}
/** little lamps with a soft halo: one draw for all of them. list: [x, y, z, size, hex, phase, speed] */
export function bulbs(list, U) {
  const g = new T.BufferGeometry(), p = [], c = [], a = [], k = new T.Color(); for (const b of list) { p.push(b[0], b[1], b[2]); k.set(b[4]).convertLinearToSRGB(); c.push(k.r, k.g, k.b); a.push(b[3], b[5] || 0, b[6] || 0); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(a, 3)); g.userData.shared = true;
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 color, aB; uniform float uT, uUp, uDim, uCalm, uPx; varying vec3 c; varying float l; void main(){ c = color; float s = aB.z == 0.0 ? 0.85 + 0.15 * sin(uT * 2.0 + aB.y) : smoothstep(0.1, 0.9, 0.5 + 0.5 * sin(aB.y - uT * aB.z * (1.0 + 1.5 * uUp))); l = (0.18 + 0.82 * s) * (0.05 + 0.95 * uDim) * (1.0 - 0.5 * uCalm); vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = uPx * projectionMatrix[1][1] * aB.x * (0.75 + 0.35 * s) / -v.z; }', fragmentShader: 'varying vec3 c; varying float l; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float core = smoothstep(0.34, 0.24, d), halo = pow(max(0.0, 1.0 - d), 2.2) * 0.75; gl_FragColor = vec4((mix(c, vec3(1.0), 0.75) * core + c * halo) * l, 1.0); }' }));
  m.frustumCulled = false; return m;
}
