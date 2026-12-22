// Podiums: fluted trumpet bells in the player's colour, gold lip, a ring of light and a big buzzer dome. All players share the same few draw calls.
import * as T from '../vendor/three.js';
import { part, melt } from './studio-geo.js';
export const LIFT = 0.13; const YA = new T.Vector3(0, 1, 0), TQ = new T.Quaternion(), MAX = 12, V2 = (x, y) => new T.Vector2(x, y);
function bell() {
  const g = new T.LatheGeometry([[0.4, 0], [0.4, 0.05], [0.33, 0.09], [0.24, 0.18], [0.215, 0.29], [0.24, 0.42], [0.33, 0.55], [0.45, 0.63], [0.47, 0.65]].map(([x, y]) => V2(x, y)), 36), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > 0.06 && y < 0.63) { const k = 1 - 0.07 * (0.5 - 0.5 * Math.cos(Math.atan2(z, x) * 12)); p.setX(i, x * k); p.setZ(i, z * k); } }
  g.computeVertexNormals(); return g;
}
/** standard material + per-podium own light: glow attribute × colour */
function lit(o, U) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; attribute float aEm; varying float vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aGlow * aEm;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor * vG;'); };
  return m;
}
/** how far hair or hat reaches above the head joint */
function hatOf(body) { let top = 0; body.root.traverse((o) => { if (o.isSkinnedMesh && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); top = Math.max(top, o.geometry.boundingBox.max.y); } }); let y = 0; for (const k of ['hips', 'spine', 'chest', 'neck', 'head']) y += body.rest[k].y; return top > y ? Math.min(1.3, top - y) : 0.6; }
export function podiums(U, low) {
  const root = new T.Group(), mirror = new T.Group(), M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), C = new T.Color(), W = new T.Color('#ffffff'), GOLD = new T.Color('#ff9d08'), RED = new T.Color('#ff0818'), GREEN = new T.Color('#08e028');
  const inst = (g, mat, shadow) => { const m = new T.InstancedMesh(g, mat, MAX), q = new T.InstancedBufferAttribute(new Float32Array(MAX), 1); q.setUsage(T.DynamicDrawUsage); g.setAttribute('aGlow', q); g.userData.shared = true; m.count = 0; for (let i = 0; i < MAX; i++) m.setColorAt(i, W); m.frustumCulled = false; m.castShadow = !!shadow; m.receiveShadow = !!shadow; root.add(m); m.glow = q; return m; };
  const body = inst(melt([part(bell(), '#ffffff', { em: 0.12 })]), lit({ roughness: 0.16, metalness: 0.08 }, U), true);
  const trim = inst(melt([part(new T.TorusGeometry(0.47, 0.038, 6, 32), '#ffb21e', { p: [0, 0.66, 0], r: [Math.PI / 2, 0, 0] }), part(new T.CircleGeometry(0.455, 32), '#1a0a3a', { p: [0, 0.692, 0], r: [-Math.PI / 2, 0, 0] }), part(new T.TorusGeometry(0.4, 0.03, 5, 24), '#ffb21e', { p: [0, 0.04, 0], r: [Math.PI / 2, 0, 0] }), part(new T.TorusGeometry(0.225, 0.03, 5, 20), '#ffb21e', { p: [0, 0.29, 0], r: [Math.PI / 2, 0, 0] }), part(new T.CylinderGeometry(0.215, 0.25, 0.045, 32), '#f4ecff', { p: [0, 0.7, 0] })]), lit({ roughness: 0.2, metalness: 0.6 }, U));
  const ring = inst(melt([part(new T.TorusGeometry(0.35, 0.03, 4, 32), '#ffffff', { p: [0, 0.697, 0], r: [Math.PI / 2, 0, 0], em: 1 }), part(new T.TorusGeometry(0.44, 0.02, 4, 28), '#ffffff', { p: [0, 0.075, 0], r: [Math.PI / 2, 0, 0], em: 1 })]), lit({ roughness: 0.4 }, U));
  const cap = new T.LatheGeometry([[0.186, 0], [0.188, 0.035], [0.168, 0.085], [0.12, 0.118], [0.06, 0.134], [0.001, 0.138]].map(([x, y]) => V2(x, y)), 24), dome = inst(melt([part(cap, '#ffffff', { em: 1 })]), lit({ roughness: 0.08, metalness: 0 }, U));
  // whoever is in front stands on a gold step, in gold light, under a turning crown
  const cr = [part(new T.CylinderGeometry(0.2, 0.17, 0.1, 20, 1, true), '#ffb21e', { em: 1 }), part(new T.TorusGeometry(0.2, 0.022, 5, 20), '#ffe08a', { p: [0, 0.05, 0], r: [Math.PI / 2, 0, 0], em: 1 }), part(new T.TorusGeometry(0.172, 0.022, 5, 20), '#ffe08a', { p: [0, -0.05, 0], r: [Math.PI / 2, 0, 0], em: 1 })]; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.sin(a), z = Math.cos(a); cr.push(part(new T.ConeGeometry(0.075, 0.2, 4), '#ffb21e', { p: [x * 0.2, 0.15, z * 0.2], em: 1 }), part(new T.OctahedronGeometry(0.042), i % 2 ? '#ff2c97' : '#19d3ff', { p: [x * 0.215, 0.27, z * 0.215], em: 2.5 })); }
  const crownMat = lit({ roughness: 0.18, metalness: 0.5 }, U); crownMat.side = T.DoubleSide; const crown = inst(melt(cr), crownMat);
  const step = inst(melt([part(new T.CylinderGeometry(0.62, 0.66, 1, 32, 1, true), '#ffb21e', { p: [0, 0.5, 0], em: 0.5 }), part(new T.CircleGeometry(0.62, 32), '#ffd36a', { p: [0, 1, 0], r: [-Math.PI / 2, 0, 0], em: 0.25 })]), lit({ roughness: 0.2, metalness: 0.4 }, U));
  // soft light behind each player
  const halo = inst(melt([part(new T.PlaneGeometry(1, 1), '#ffffff', { p: [0, 0.5, 0] })]), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float aGlow; varying float g; varying vec2 v; varying vec3 c; void main(){ g = aGlow; v = vec2(position.x, position.y); c = pow(instanceColor, vec3(0.4545)); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float g; varying vec2 v; varying vec3 c; void main(){ float x = 1.0 - smoothstep(0.0, 0.5, abs(v.x) * (1.25 - 0.3 * v.y)); float a = x * x * (1.0 - v.y) * smoothstep(0.0, 0.05, v.y) * g; gl_FragColor = vec4(mix(c, vec3(1.0), 0.15) * a, 1.0); }' }));
  // soft dark patches where people and podiums meet the floor
  const blob = inst(melt([part(new T.PlaneGeometry(1.1, 0.75), '#000000', { p: [0, 0, -0.62], r: [-Math.PI / 2, 0, 0], tag: 1 }), part(new T.PlaneGeometry(1.35, 1.25), '#000000', { r: [-Math.PI / 2, 0, 0], tag: 2 })]), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'attribute float aTag; varying vec2 q; void main(){ q = aTag < 1.5 ? vec2(position.x / 0.55, (position.z + 0.62) / 0.375) : vec2(position.x / 0.675, position.z / 0.625); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 q; void main(){ float d = 1.0 - smoothstep(0.15, 1.0, length(q)); gl_FragColor = vec4(0.03, 0.0, 0.1, 0.8 * d); }' })); blob.renderOrder = 2;
  // upside-down twins seen through the polished floor
  for (const m of [body, ring]) { const c = new T.InstancedMesh(m.geometry, m.material, MAX); c.instanceMatrix = m.instanceMatrix; c.instanceColor = m.instanceColor; c.frustumCulled = false; c.src = m; mirror.add(c); }
  mirror.scale.y = -1; const all = [body, trim, ring, dome, halo, blob, crown, step], list = [];
  const api = {
    root, mirror, list,
    /** seats: [{actor, x, z, k, color}] */
    set(seats) { const old = new Map(list.map((s) => [s.actor, s])); list.length = 0; for (const s of seats) { const o = old.get(s.actor); list.push({ ...s, state: o ? o.state : '', hit: 9, col: new T.Color(s.color), up: 0, lead: false, lift: o ? o.lift : 0 }); } for (const m of all) m.count = list.length; for (const c of mirror.children) c.count = list.length; },
    find(a) { return list.find((s) => s.actor === a); },
    hit(a) { const s = api.find(a); if (s) s.hit = 0; return s; }, mark(a, st) { const s = api.find(a); if (s) { s.state = st || ''; } },
    show(v) { root.visible = mirror.visible = v && !low; },
    update(dt, t, dim, clear) {
      let front = 0; list.forEach((s, i) => {
        s.hit += dt; s.lift += ((s.win ? 2.8 : s.lead ? 1 : 0) - s.lift) * Math.min(1, dt * 5); const base = s.lift * LIFT; const st = s.state, press = s.hit < 0.09 ? s.hit / 0.09 : Math.exp(-(s.hit - 0.09) * 7) * Math.cos((s.hit - 0.09) * 22), sq = 1 - 0.55 * press, fl = Math.exp(-s.hit * 4);
        const blink = st === 'hot' ? (Math.sin(t * 16) > 0 ? 1 : 0.12) : st === 'good' ? 0.65 + 0.35 * Math.sin(t * 9 + i) : 1, off = st === 'out' ? 0.12 : st === 'bad' ? 0.45 : 1, pop = 1 + 0.05 * fl;
        const c2 = st === 'good' ? GREEN : st === 'bad' || st === 'hot' ? RED : st === 'in' ? W : GOLD, d = 0.35 + 0.65 * dim;
        const put = (m, y, sx, sy, col, g) => { M.compose(P.set(s.x, base + y * s.kh, s.z), Q, S.set(sx, sy, sx)); m.setMatrixAt(i, M); m.setColorAt(i, col); m.glow.setX(i, g); };
        put(body, 0, s.k * pop, s.kh * (1 - 0.03 * fl), C.copy(s.col).multiplyScalar(off < 0.3 ? 0.35 : 1), (0.2 + 4 * fl + (st === 'good' ? 1.5 * blink : 0)) * off); put(trim, 0, s.k * pop, s.kh, W, 0);
        put(ring, 0, s.k * pop, s.kh, C.copy(c2), (st ? 1.25 : 0.62 + 0.15 * Math.sin(t * 2 + i)) * blink * (st === 'out' ? 0.05 : 1) + 2 * fl);
        put(dome, 0.72, s.k * (1 + 0.16 * press), s.kh * sq, C.copy(s.col).multiplyScalar(st ? 1 : 0.8).lerp(W, 0.35 * fl), ((st === 'in' ? 1.1 : st === 'good' || st === 'hot' ? 1.2 * blink : 0.12 + 0.05 * Math.sin(t * 2.4 + i)) + 2.2 * fl) * off);
        put(blob, 0.016, s.k, 1, W, 0);
        const big = st === 'good' ? 1.25 : st === 'hot' ? 1.2 * blink : st === 'in' ? 0.6 : st === 'bad' ? 0.55 : st === 'out' ? 0 : s.lead ? 0.85 : 0.3; s.up += (big - s.up) * Math.min(1, dt * 10);
        const px = s.actor.root.position.x, ch = s.actor.body.joints.head; M.compose(P.set(s.x, 0.02, s.z - 1.05), Q, S.set(s.k * 2.1 * (1 + 0.25 * Math.min(1, s.lift)), 3 + 0.5 * fl + s.lift, 1)); halo.setMatrixAt(i, M); halo.setColorAt(i, C.copy(st === 'bad' || st === 'hot' ? RED : st === 'good' ? GREEN : s.lead ? GOLD : s.col).lerp(W, 0.05)); halo.glow.setX(i, (s.up + 0.75 * fl) * d);
        if (s.hatOf !== s.actor.body) { s.hatOf = s.actor.body; s.hat = hatOf(s.actor.body); }
        ch.getWorldPosition(P); s.head = s.head ? s.head + (P.y - s.head) * Math.min(1, dt * 12) : P.y; const cs = clear ? 0 : Math.min(1, s.lift) * s.kh; if (cs > 0.02) { const i = front++; M.compose(P.set(P.x, s.head + s.hat * s.kh + 0.2 + 0.03 * Math.sin(t * 2.6), P.z), TQ.setFromAxisAngle(YA, t * 1.3), S.set(cs, cs, cs)); crown.setMatrixAt(i, M); crown.setColorAt(i, W); crown.glow.setX(i, 0.28 + 0.12 * Math.sin(t * 5));
        M.compose(P.set(px * 0.5 + s.x * 0.5, 0, s.z * 0.45), Q, S.set(s.k * 1.25, base, s.k * 1.25)); step.setMatrixAt(i, M); step.setColorAt(i, W); step.glow.setX(i, 0.5); }
      });
      crown.count = step.count = front;
      for (const m of all) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.glow.needsUpdate = true; }
    },
  };
  return api;
}
