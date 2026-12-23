// Small lamps with a soft halo, all in one draw call. The hotel of the finale is hung with them.
import * as T from '../vendor/three.js';
/** little lamps with a soft halo: one draw for all of them. list: [x, y, z, size, hex, phase, speed] */
export function bulbs(list, U) {
  const g = new T.BufferGeometry(), p = [], c = [], a = [], k = new T.Color(); for (const b of list) { p.push(b[0], b[1], b[2]); k.set(b[4]).convertLinearToSRGB(); c.push(k.r, k.g, k.b); a.push(b[3], b[5] || 0, b[6] || 0); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(a, 3)); g.userData.shared = true;
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 color, aB; uniform float uT, uUp, uDim, uCalm, uPx; varying vec3 c; varying float l; void main(){ c = color; float s = aB.z == 0.0 ? 0.85 + 0.15 * sin(uT * 2.0 + aB.y) : smoothstep(0.1, 0.9, 0.5 + 0.5 * sin(aB.y - uT * aB.z * (1.0 + 1.5 * uUp))); l = (0.18 + 0.82 * s) * (0.05 + 0.95 * uDim) * (1.0 - 0.5 * uCalm); vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = uPx * projectionMatrix[1][1] * aB.x * (0.75 + 0.35 * s) / -v.z; }', fragmentShader: 'varying vec3 c; varying float l; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float core = smoothstep(0.34, 0.24, d), halo = pow(max(0.0, 1.0 - d), 2.2) * 0.75; gl_FragColor = vec4((mix(c, vec3(1.0), 0.75) * core + c * halo) * l, 1.0); }' }));
  m.frustumCulled = false; return m;
}
