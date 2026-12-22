// Flag Rush: everybody has a flagpole. Lock in and you wave a flag; get it right and your colours go up a notch.
import { T } from '../world.js';
import { Stations, tint, gap } from './brass.js';

/** swallow-tailed cloth with a gold hem and a star, rippling in the vertex shader; the hoist is at x = 0 */
function cloth(w, h) {
  const g = new T.PlaneGeometry(w, h, 14, 4), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = p.getY(i) / h * 2; p.setX(i, w * u * (1 - 0.24 * (1 - Math.abs(v)) * u)); const hem = u > 0.92 || Math.abs(v) > 0.9; c.push(...(hem ? [1, 0.75, 0.2] : [1, 1, 1])); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g;
}
function star(r) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } return new T.ShapeGeometry(s); }
const ripple = (o, u, k = 1) => { const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.55, ...o }); m.onBeforeCompile = (s) => { s.uniforms.uWind = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <beginnormal_vertex>', `float fx = position.x; float ph = fx * 11.0 - uWind * 7.0; vec3 objectNormal = normalize(vec3(-cos(ph) * fx * ${(1.5 * k).toFixed(2)}, 0.0, 1.0));`).replace('#include <begin_vertex>', `vec3 transformed = position; transformed.z += sin(ph) * fx * ${(0.14 * k).toFixed(2)}; transformed.y -= fx * fx * 0.12;`); }; return m; };
export function poles(ctx, notches = 5) {
  const LOW = 0.95, HIGH = 1.98, wind = { value: 0 }, s = new Stations(ctx, () => ({ n: 0, y: LOW, pop: 0 })), at = (n) => LOW + (HIGH - LOW) * n / notches, gold = new T.MeshStandardMaterial({ color: 0xffc930, emissive: 0x9a5a00, emissiveIntensity: 0.5, roughness: 0.25, metalness: 0.5 });
  const pole = s.bunch(new T.CylinderGeometry(0.03, 0.035, 2.3, 8), new T.MeshStandardMaterial({ color: 0xf4f0ff, roughness: 0.25 }), 5), ball = s.bunch(new T.SphereGeometry(0.085, 14, 10), gold, 5), ring = s.bunch(new T.TorusGeometry(0.05, 0.016, 5, 10), gold, 30);
  const flag = s.bunch(cloth(0.72, 0.42), ripple({ vertexColors: true }, wind), 5), badge = s.bunch(star(0.1).translate(0.27, 0, -0.012), ripple({ color: 0xffe08a, emissive: 0x8a5a00, emissiveIntensity: 0.5 }, wind), 5); flag.m.castShadow = badge.m.castShadow = false;
  s.each((p, a, st, i, dt) => {
    // behind the shoulder, halfway to the neighbour, so it never crosses a face
    const m = gap(ctx), b = a.root.position, x = b.x - Math.min(0.62, 0.42 * m), z = b.z - 0.42; if (!i) wind.value = (wind.value + dt) % 600; if (!st.col) st.col = tint(p, 0); st.y += (at(st.n) - st.y) * Math.min(1, dt * 4); st.pop *= Math.exp(-2.5 * dt);
    pole.put(x, 1.13, z); ball.put(x, 2.33, z, { s: 1 + st.pop }); for (let j = 1; j <= notches; j++) ring.put(x, at(j), z, { rx: Math.PI / 2 }); const k = 1 + st.pop * 0.35, o = { s: k, ry: Math.PI - 0.25, c: st.col }; flag.put(x - 0.03, st.y, z, o); badge.put(x - 0.03, st.y, z, { s: k, ry: Math.PI - 0.25 });
  });
  const small = cloth(0.5, 0.3); small.userData.shared = true;
  const little = (p) => { const g = new T.Group(), stick = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.72, 6), gold), c = new T.Mesh(small, ripple({ vertexColors: true, color: tint(p, 0) }, wind)); stick.position.y = 0.2; c.position.set(0.01, 0.4, 0); g.add(stick, c); g.rotation.x = 0.5; return g; };
  return { hold(p, on) { const a = ctx.world.actor(p); if (a) a.hold(on ? little(p) : null, 'R'); }, up(p) { const st = s.of(p); st.n = Math.min(notches, st.n + 1); st.pop = 1; }, count: (p) => s.of(p).n };
}
