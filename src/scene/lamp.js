// A studio lamp of our own: on a stand for the wrong camera, on a pipe for the one that may be on fire. Black painted metal, a ribbed glass, four flaps, a yoke. Two draw calls, a third for the smoke.
//   const l = lamp({ stand: 1.75 | hung: 0.8 }); l.aim(point); l.glow(0..1); l.smoke(true); l.update(dt); l.dispose()      its glass is at the origin of l.root and looks along z
import * as T from './vendor/three.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';

const place = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1))); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); return q; };
const turned = (pts, n = 40) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), n), rod = (r, l, n = 14) => new T.CylinderGeometry(r, r, l, n);
/** one flap, a trapezium with a folded edge, hinged at the rim */
function flap(w1, w2, h) { const s = new T.Shape([new T.Vector2(-w1, 0), new T.Vector2(w1, 0), new T.Vector2(w2, h), new T.Vector2(-w2, h)]); return new T.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }); }
function head() {
  const L = [], R = 0.17; // the body lies along z, its glass at 0
  L.push(place(turned([[0.0001, -0.32], [0.09, -0.315], [0.125, -0.29], [0.14, -0.25], [0.14, -0.1], [0.165, -0.06], [R + 0.012, -0.045], [R + 0.02, -0.03], [R + 0.02, 0.012], [R + 0.004, 0.02], [R - 0.004, 0.012], [R - 0.006, -0.02]]), 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 7; i++) L.push(place(new T.BoxGeometry(0.2 - Math.abs(i - 3) * 0.012, 0.03, 0.006), 0, 0.142, -0.12 - i * 0.022)); L.push(place(new T.BoxGeometry(0.15, 0.024, 0.17), 0, 0.165, -0.185)); // cooling ribs under a little roof
  for (let i = 0; i < 4; i++) { const g = flap(0.135, 0.17, 0.17), a = i * Math.PI / 2; g.rotateX(i % 2 ? 0.62 : 0.42); g.translate(0, R + 0.012, 0.012); L.push(place(g, 0, 0, 0, 0, 0, a)); }
  return L;
}
export function lamp({ stand = 0, hung = 0 } = {}) {
  const root = new T.Group(), tilt = new T.Group(), swing = new T.Group(); root.add(swing); swing.add(tilt);
  const metal = new T.MeshStandardMaterial({ color: '#1b1d23', roughness: 0.42, metalness: 0.75, side: T.DoubleSide, envMapIntensity: 1.6 }), H = mergeGeometries(head()), A = [];
  // the yoke: a U that holds it at both sides
  const y = hung ? 1 : -1, pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push(new T.Vector3(Math.cos(a) * 0.215, y * (0.05 + Math.sin(a) * 0.2), -0.14)); } A.push(place(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0.215, -y * 0.02, -0.14), ...pts, new T.Vector3(-0.215, -y * 0.02, -0.14)]), 40, 0.011, 8), 0, 0, 0));
  for (const s of [-1, 1]) A.push(place(rod(0.024, 0.05, 18), s * 0.2, 0, -0.14, 0, 0, Math.PI / 2));
  if (hung) { A.push(place(rod(0.017, hung), 0, 0.25 + hung / 2, -0.14)); A.push(place(new T.BoxGeometry(0.075, 0.1, 0.06), 0, 0.25 + hung, -0.14)); A.push(place(rod(0.032, 2.4, 18), 0, 0.31 + hung, -0.14, 0, 0, Math.PI / 2)); }
  if (stand) { const p = stand - 0.25; A.push(place(rod(0.016, p * 0.5), 0, -0.25 - p * 0.25, -0.14)); A.push(place(rod(0.023, p * 0.55), 0, -0.25 - p * 0.72, -0.14)); A.push(place(rod(0.034, 0.06), 0, -0.25 - p * 0.47, -0.14)); A.push(place(new T.SphereGeometry(0.02, 12, 8), 0.05, -0.25 - p * 0.47, -0.14));
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + 0.5, x = Math.sin(a), z = Math.cos(a), leg = new T.TubeGeometry(new T.LineCurve3(new T.Vector3(x * 0.03, -stand + 0.42, z * 0.03 - 0.14), new T.Vector3(x * 0.46, -stand + 0.014, z * 0.46 - 0.14)), 2, 0.013, 8); A.push(place(leg)); A.push(place(new T.SphereGeometry(0.022, 10, 8), x * 0.46, -stand + 0.02, z * 0.46 - 0.14)); } }
  const body = new T.Mesh(H, metal), arms = new T.Mesh(mergeGeometries(A), metal); body.castShadow = arms.castShadow = true; tilt.add(body); swing.add(arms);
  // the glass: rings of a stepped lens, white hot in the middle, amber at the edge
  const glass = new T.ShaderMaterial({ uniforms: { uK: { value: 1 } }, vertexShader: 'varying vec2 vP; void main() { vP = position.xy / 0.166; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uK; varying vec2 vP; void main() { float r = length(vP), rib = 0.82 + 0.18 * sin(r * 44.0), a = exp(-r * r * 2.6); vec3 cold = vec3(0.05, 0.055, 0.075) + 0.10 * pow(max(0.0, 1.0 - length(vP - vec2(-0.35, 0.45))), 3.0); vec3 hot = mix(vec3(1.0, 0.52, 0.17), vec3(1.0, 0.95, 0.82), a) * (0.55 + 0.9 * a); gl_FragColor = vec4(mix(cold * rib, hot * (0.7 + 0.3 * rib), uK), 1.0); }' });
  const lens = new T.Mesh(new T.CircleGeometry(0.166, 40), glass); lens.position.z = -0.004; tilt.add(lens);
  // the light around it, and the smoke
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), rg = g.createRadialGradient(32, 32, 1, 32, 32, 32); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.35, 'rgba(255,255,255,.42)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); const soft = new T.CanvasTexture(c);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: soft, color: '#ffb765', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); halo.scale.setScalar(1.1); halo.position.z = 0.09; tilt.add(halo);
  const N = 22, P = new Float32Array(N * 3), C = new Float32Array(N * 3), puffs = Array.from({ length: N }, () => ({ t: 9, l: 1, x: 0, z: 0, d: 0 })), cloud = new T.BufferGeometry(); cloud.setAttribute('position', new T.BufferAttribute(P, 3)); cloud.setAttribute('color', new T.BufferAttribute(C, 3));
  const smoke = new T.Points(cloud, new T.PointsMaterial({ map: soft, size: 0.34, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); smoke.frustumCulled = false; smoke.visible = false; root.add(smoke);
  let on = false, next = 0, time = 0, shine = 1; const at = new T.Vector3();
  const o = { root, head: tilt,
    /** turns to a point of the room */ aim(p) { root.updateMatrixWorld(true); const q = root.worldToLocal(at.set(p[0], p[1], p[2])); swing.rotation.y = Math.atan2(q.x, q.z); tilt.rotation.x = -Math.atan2(q.y, Math.hypot(q.x, q.z)); return o; },
    glow(k) { shine = k; glass.uniforms.uK.value = k; halo.material.opacity = 0.5 * k; halo.visible = k > 0.02; return o; }, smoke(b) { on = b; if (b) smoke.visible = true; return o; },
    update(dt) { time += dt; if (!smoke.visible) return; next -= dt; let live = false; for (let i = 0; i < N; i++) { const p = puffs[i]; if (p.t > p.l && on && next <= 0) { next = 0.11; p.t = 0; p.l = 1.5 + Math.random() * 0.9; p.x = (Math.random() - 0.5) * 0.12; p.z = (Math.random() - 0.5) * 0.12 - 0.1; p.d = (Math.random() - 0.3) * 0.16; } if (p.t <= p.l) { p.t += dt; live = true; } const k = p.t / p.l, a = k >= 1 ? 0 : Math.min(1, k * 6) * (1 - k) * 0.24; P[i * 3] = p.x + p.d * k + 0.05 * Math.sin(k * 7 + i); P[i * 3 + 1] = 0.14 + k * 0.95; P[i * 3 + 2] = p.z; C[i * 3] = a; C[i * 3 + 1] = a * 0.94; C[i * 3 + 2] = a * 0.88; } cloud.attributes.position.needsUpdate = cloud.attributes.color.needsUpdate = true; if (!live && !on) smoke.visible = false; },
    dispose() { for (const m of [body, arms, lens, smoke]) m.geometry.dispose(); for (const m of [metal, glass, halo.material, smoke.material]) m.dispose(); soft.dispose(); } };
  return o.glow(1);
}
