// The live side of the lighting: soft beams in the haze, a follow spot, what shiny things reflect, and gold paper for the finale.
import * as T from '../vendor/three.js';
import { dice } from './studio-geo.js';
const UP = new T.Vector3(0, 1, 0);
/** Cones of light in thin haze. list: [[from, to], ...] in metres; the last cone is the follow spot, which can be aimed. */
export function beams(list, U) {
  const n = list.length + 1, g = new T.CylinderGeometry(0.085, 1, 1, 28, 1, true); g.translate(0, -0.5, 0); g.userData.shared = true;
  const m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.FrontSide, blending: T.AdditiveBlending,
    vertexShader: 'varying float y; varying vec3 n, v, c; void main(){ y = -position.y; c = instanceColor; mat3 m = mat3(modelViewMatrix * instanceMatrix); vec3 s = vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)); n = m * (normal / s); vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.0); v = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float uBeam; varying float y; varying vec3 n, v, c; void main(){ float e = abs(dot(normalize(n), normalize(v))); e = smoothstep(0.0, 1.0, e); float a = e * e * e * (0.05 + 0.95 * pow(1.0 - y, 2.6)) * smoothstep(0.0, 0.03, y); gl_FragColor = vec4(c * a * uBeam, 1.0); }' }), n); m.frustumCulled = false; m.renderOrder = 6;
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), D = new T.Vector3(), C = new T.Color(), A = new T.Vector3(), B = new T.Vector3();
  const put = (i, a, b, w) => { D.copy(a).sub(b); const l = D.length(); Q.setFromUnitVectors(UP, D.normalize()); m.setMatrixAt(i, M.compose(a, Q, S.set(w, l, w))); };
  list.forEach(([a, b], i) => { put(i, A.set(...a), B.set(...b), 0.95); const side = Math.abs(a[0]) > 3; m.setColorAt(i, side ? C.setRGB(0.10, 0.15, 0.22) : C.setRGB(0.20, 0.16, 0.115)); });
  const from = new T.Vector3(...(list[list.length >> 1] || [[0, 5.2, -7.3]])[0]), at = new T.Vector3(0, 0, 0); let on = 0;
  return { root: m, /** aim the follow spot; k 0-1 */ follow(x, z, k, dt) { const e = Math.min(1, dt * 5); on += (k - on) * e; if (k > 0.01) { if (on < 0.1) at.set(x, 0, z); at.x += (x - at.x) * e; at.z += (z - at.z) * e; } put(n - 1, from, at, 0.7); m.setColorAt(n - 1, C.setRGB(0.5 * on, 0.42 * on, 0.32 * on)); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
}
/** what shiny things see: a dark room, two soft boxes in front, the warm wall and a cool lamp behind */
export function gloss(r) {
  const s = new T.Scene(), put = (w, h, x, y, z, hex, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: '#0c0f15', side: T.BackSide })));
  put(6, 3, -6, 9, 8, '#ffe7cc', 7); put(4, 2, 7, 8, 7, '#ffeedd', 3.5); for (let i = 0; i < 7; i++) for (const q of [-1, 1]) put(0.35, 6, q * (5.5 + i * 1.3), 1.5, -11 + i * 1.6, '#ff9a4a', 2.6); put(7, 4, 0, 3.5, -12, '#6f93c4', 0.55); put(1.6, 5, 13, 5, 1, '#8fb8ff', 3); put(1.6, 5, -13, 5, 1, '#ffb27a', 2); put(30, 30, 0, -9, 0, '#0a0c11', 1);
  const g = new T.PMREMGenerator(r), t = g.fromScene(s, 0.02).texture; g.dispose(); s.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); return t;
}
/** paper that is fired from cannons and flutters down, all in the vertex shader */
export function confetti(n, from) {
  const g = new T.PlaneGeometry(0.11, 0.17, 1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.035 * Math.cos(p.getY(i) * 18)); g.computeVertexNormals(); g.userData.shared = true;
  const rnd = dice(5), a = new Float32Array(n * 3), v = new Float32Array(n * 3), w = new Float32Array(n * 4), hex = ['#c9a25a', '#e6d3a8', '#8d6a34', '#f1ece0'], col = new T.Color(), u = { uAge: { value: 99 } };
  const m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: 'attribute vec3 aFrom, aVel; attribute vec4 aWay; uniform float uAge; varying vec3 c; varying vec3 n; mat3 ax(float a, float b){ float ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b); return mat3(cb, 0.0, -sb, sa*sb, ca, sa*cb, ca*sb, -sa, ca*cb); } void main(){ float t = max(0.0, uAge - aWay.w); float e = 1.0 - exp(-1.7 * t); vec3 p = aFrom + aVel * e / 1.7; p.y -= 1.05 * (t - e / 1.7); p.x += 0.28 * sin(t * 2.6 + aWay.x) * e; p.z += 0.2 * cos(t * 2.1 + aWay.y) * e; float down = step(p.y, 0.03); float live = down > 0.5 ? 9.0 : t; p.y = max(p.y, 0.03 + 0.01 * fract(aWay.x)); mat3 r = down > 0.5 ? ax(1.5708, aWay.x) : ax(live * aWay.z + aWay.x, live * aWay.z * 0.7 + aWay.y); n = normalize(normalMatrix * (r * normal)); c = instanceColor; float s = t <= 0.0 || uAge > 13.0 ? 0.0 : 1.0 - smoothstep(11.0, 13.0, uAge); gl_Position = projectionMatrix * modelViewMatrix * vec4(p + r * position * s, 1.0); }', fragmentShader: 'varying vec3 c; varying vec3 n; void main(){ vec3 q = normalize(n) * (gl_FrontFacing ? 1.0 : -1.0); float l = 0.62 + 0.4 * max(0.0, dot(q, normalize(vec3(0.3, 0.8, 0.6)))); float s = pow(max(0.0, dot(q, normalize(vec3(0.1, 0.5, 0.9)))), 18.0); gl_FragColor = vec4(c * l + s * 0.5, 1.0); }' }), n);
  for (let i = 0; i < n; i++) { const f = from[i % from.length], sp = 7 + rnd() * 9; a.set([f[0], f[1], f[2]], i * 3); v.set([f[3] * sp + (rnd() - 0.5) * 5, sp * 1.15 + 2, f[4] * sp + (rnd() - 0.5) * 5], i * 3); w.set([rnd() * 6.3, rnd() * 6.3, 3 + rnd() * 6, Math.floor(rnd() * 3) * 0.9 + rnd() * 0.12], i * 4); m.setColorAt(i, col.set(hex[i % hex.length]).convertLinearToSRGB()); }
  g.setAttribute('aFrom', new T.InstancedBufferAttribute(a, 3)); g.setAttribute('aVel', new T.InstancedBufferAttribute(v, 3)); g.setAttribute('aWay', new T.InstancedBufferAttribute(w, 4)); m.frustumCulled = false; m.visible = false;
  return { root: m, fire() { u.uAge.value = 0; m.visible = true; }, stop() { m.visible = false; u.uAge.value = 99; }, update(dt) { if (m.visible) { u.uAge.value += dt; if (u.uAge.value > 13) m.visible = false; } } };
}
