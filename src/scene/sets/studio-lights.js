// Moving beams, pools of light on the floor, paper confetti and the studio's own reflections.
import * as T from '../vendor/three.js';
import { part, melt, dice } from './studio-geo.js';
/** sweeping spotlights you can see in the air. list: [{x, y, z, tx, tz, hex, w (floor radius), amp, sp, ph}] */
export function beams(list, U) {
  const n = list.length, L = 1, g = new T.CylinderGeometry(0.16, 1, L, 20, 1, true); g.translate(0, -0.5, 0); g.userData.shared = true;
  const mat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.FrontSide, blending: T.AdditiveBlending, vertexShader: 'varying float y; varying vec3 n, v, c; void main(){ y = -position.y; c = instanceColor; mat3 m = mat3(modelViewMatrix * instanceMatrix); vec3 s = vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)); n = m * (normal / s); vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.0); v = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float uBeam; varying float y; varying vec3 n, v, c; void main(){ float e = abs(dot(normalize(n), normalize(v))); e = smoothstep(0.05, 0.95, e); float a = e * e * (0.16 + 0.84 * pow(1.0 - y, 1.4)) * uBeam; gl_FragColor = vec4(mix(c, vec3(1.0), 0.35 * pow(1.0 - y, 4.0)) * a, 1.0); }' });
  const cone = new T.InstancedMesh(g, mat, n); cone.frustumCulled = false;
  const pg = new T.CircleGeometry(1, 24); pg.rotateX(-Math.PI / 2); pg.userData.shared = true;
  const pool = new T.InstancedMesh(pg, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 p; varying vec3 c; void main(){ p = position.xz; c = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uBeam; varying vec2 p; varying vec3 c; void main(){ float d = length(p); float a = smoothstep(1.0, 0.55, d) * 0.55 * uBeam; gl_FragColor = vec4(c * a, 1.0); }' }), n); pool.frustumCulled = false; pool.renderOrder = 3; cone.renderOrder = 6;
  const root = new T.Group(); root.add(cone, pool); const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), UP = new T.Vector3(0, 1, 0), M = new T.Matrix4(), Q = new T.Quaternion(), I = new T.Quaternion(), S = new T.Vector3(), c = new T.Color(); list.forEach((b) => { b.cx = b.tx; b.cz = b.tz; b.col = new T.Color(b.hex).convertLinearToSRGB(); });
  return { root, list, update(dt, t, focus, fast) {
    list.forEach((b, i) => {
      const s = t * b.sp * fast + b.ph, tx = focus ? focus.x : b.tx + Math.sin(s) * b.amp, tz = focus ? focus.z : b.tz + Math.cos(s * 0.7) * b.amp * 0.35, k = Math.min(1, dt * (focus ? 5 : 3)); b.cx += (tx - b.cx) * k; b.cz += (tz - b.cz) * k;
      A.set(b.x, b.y, b.z); B.set(b.cx, 0.02, b.cz); D.copy(A).sub(B); const l = D.length(); Q.setFromUnitVectors(UP, D.normalize()); const w = focus ? 0.85 : b.w; M.compose(A, Q, S.set(w, l, w)); cone.setMatrixAt(i, M); M.compose(B, I, S.set(w * 1.15, 1, w * 1.15)); pool.setMatrixAt(i, M); c.copy(b.col); if (focus) c.lerp(S.set(1, 1, 1) && new T.Color(1, 0.95, 0.85), 0.7).multiplyScalar(0.5); cone.setColorAt(i, c); pool.setColorAt(i, c);
    }); for (const m of [cone, pool]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  } };
}
/** paper that is fired from cannons and flutters down, all in the vertex shader */
export function confetti(n, from) {
  const g = new T.PlaneGeometry(0.11, 0.17, 1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.035 * Math.cos(p.getY(i) * 18)); g.computeVertexNormals(); g.userData.shared = true;
  const rnd = dice(5), a = new Float32Array(n * 3), v = new Float32Array(n * 3), w = new Float32Array(n * 4), hex = ['#ff2c97', '#ffc21a', '#19d3ff', '#8b46ff', '#4be36a', '#fff6e4', '#ff5a2a'], col = new T.Color(), u = { uAge: { value: 99 } };
  const m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: 'attribute vec3 aFrom, aVel; attribute vec4 aWay; uniform float uAge; varying vec3 c; varying vec3 n; mat3 ax(float a, float b){ float ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b); return mat3(cb, 0.0, -sb, sa*sb, ca, sa*cb, ca*sb, -sa, ca*cb); } void main(){ float t = max(0.0, uAge - aWay.w); float e = 1.0 - exp(-1.7 * t); vec3 p = aFrom + aVel * e / 1.7; p.y -= 1.05 * (t - e / 1.7); p.x += 0.28 * sin(t * 2.6 + aWay.x) * e; p.z += 0.2 * cos(t * 2.1 + aWay.y) * e; float down = step(p.y, 0.03); float live = down > 0.5 ? 9.0 : t; p.y = max(p.y, 0.03 + 0.01 * fract(aWay.x)); mat3 r = down > 0.5 ? ax(1.5708, aWay.x) : ax(live * aWay.z + aWay.x, live * aWay.z * 0.7 + aWay.y); n = normalize(normalMatrix * (r * normal)); c = instanceColor; float s = t <= 0.0 || uAge > 13.0 ? 0.0 : 1.0 - smoothstep(11.0, 13.0, uAge); gl_Position = projectionMatrix * modelViewMatrix * vec4(p + r * position * s, 1.0); }', fragmentShader: 'varying vec3 c; varying vec3 n; void main(){ vec3 q = normalize(n) * (gl_FrontFacing ? 1.0 : -1.0); float l = 0.62 + 0.4 * max(0.0, dot(q, normalize(vec3(0.3, 0.8, 0.6)))); float s = pow(max(0.0, dot(q, normalize(vec3(0.1, 0.5, 0.9)))), 18.0); gl_FragColor = vec4(c * l + s * 0.5, 1.0); }' }), n);
  for (let i = 0; i < n; i++) { const f = from[i % from.length], sp = 7 + rnd() * 9; a.set([f[0], f[1], f[2]], i * 3); v.set([f[3] * sp + (rnd() - 0.5) * 5, sp * 1.15 + 2, f[4] * sp + (rnd() - 0.5) * 5], i * 3); w.set([rnd() * 6.3, rnd() * 6.3, 3 + rnd() * 6, Math.floor(rnd() * 3) * 0.9 + rnd() * 0.12], i * 4); m.setColorAt(i, col.set(hex[i % hex.length]).convertLinearToSRGB()); }
  g.setAttribute('aFrom', new T.InstancedBufferAttribute(a, 3)); g.setAttribute('aVel', new T.InstancedBufferAttribute(v, 3)); g.setAttribute('aWay', new T.InstancedBufferAttribute(w, 4)); m.frustumCulled = false; m.visible = false;
  return { root: m, fire() { u.uAge.value = 0; m.visible = true; }, stop() { m.visible = false; u.uAge.value = 99; }, update(dt) { if (m.visible) { u.uAge.value += dt; if (u.uAge.value > 13) m.visible = false; } } };
}
/** what shiny things see: a dark room with soft boxes and coloured strips */
export function gloss(r) {
  const s = new T.Scene(), put = (w, h, x, y, z, hex, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const room = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: '#2a1466', side: T.BackSide })); s.add(room);
  put(9, 3, -5, 9, 7, '#fff2dc', 7); put(7, 2.5, 7, 8, 6, '#ffe9ff', 5); put(3, 9, -13, 3, 1, '#ff2c97', 5); put(3, 9, 13, 3, 1, '#19b8ff', 5); put(18, 4, 0, 5, -13, '#a24bff', 3.5); put(12, 1.2, 0, 2, 13, '#ffd9a0', 2.5); put(30, 30, 0, -9, 0, '#2a0d6a', 1);
  const g = new T.PMREMGenerator(r), t = g.fromScene(s, 0.02).texture; g.dispose(); s.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); return t;
}
/** lattice girder from (x0) to (x1) with lamps hanging under it, all in one mesh */
export function truss(runs) {
  const L = [], bar = (a, b, r, c) => { const d = new T.Vector3().subVectors(b, a), l = d.length(), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())), m = a.clone().add(b).multiplyScalar(0.5); L.push(part(new T.CylinderGeometry(r, r, l, 5, 1, true), c, { p: m.toArray(), r: [q.x, q.y, q.z] })); };
  for (const { a, b, lamps } of runs) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), len = d.length(), u = d.clone().normalize(), up = Math.abs(u.y) > 0.8 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), sd = new T.Vector3().crossVectors(u, up).normalize(), h = 0.2, cor = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => up.clone().multiplyScalar(i * h).addScaledVector(sd, j * h));
    for (const c of cor) bar(A.clone().add(c), B.clone().add(c), 0.035, '#b9b4d8'); const n = Math.round(len / 0.55); for (let i = 0; i < n; i++) for (const [p, q] of [[0, 1], [2, 3]]) { const f = i % 2 ? [p, q] : [q, p]; bar(A.clone().addScaledVector(d, i / n).add(cor[f[0]]), A.clone().addScaledVector(d, (i + 1) / n).add(cor[f[1]]), 0.02, '#8f89b8'); }
    for (const x of lamps || []) { L.push(part(new T.CylinderGeometry(0.15, 0.2, 0.42, 10), '#17102c', { p: [x[0], x[1], x[2]], r: [x[3] || 0.5, 0, x[4] || 0] })); }
  }
  return new T.Mesh(melt(L), new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.7, roughness: 0.35 }));
}
