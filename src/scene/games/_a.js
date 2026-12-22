// Workshop for the nerve games (swan, nap, photo, baby): one-mesh sculpting with vertex colours, droplets, a speech slab.
import { T } from '../world.js';
import { mat, droplets as pool, placeDrop } from '../props.js';
import { el } from '../../shared/util.js';
export { T };
export const v3 = (x, y, z) => new T.Vector3(x, y, z);
export const mix = (a, b, k) => a + (b - a) * k;
export const ease = (k) => k * k * (3 - 2 * k);

/** Build one mesh out of many coloured shapes: sculpt().ball(r, colour, [x,y,z], [sx,sy,sz], [rx,ry,rz])….mesh({rough}) */
export function sculpt() {
  const list = [], M = new T.Matrix4(), q = new T.Quaternion(), s = {
    add(g, col, p = [0, 0, 0], sc = 1, r = [0, 0, 0]) { const k = Array.isArray(sc) ? sc : [sc, sc, sc]; g.applyMatrix4(M.compose(v3(p[0], p[1], p[2]), q.setFromEuler(new T.Euler(r[0], r[1], r[2])), v3(k[0], k[1], k[2]))); list.push([g, new T.Color(col)]); return s; },
    ball(r, col, p, sc, ro, w = r < 0.13 ? 8 : r < 0.3 ? 11 : 16) { return s.add(new T.SphereGeometry(r, w, Math.max(8, Math.round(w * 0.7))), col, p, sc, ro); },
    half(r, col, p, sc, ro) { return s.add(new T.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), col, p, sc, ro); },
    cyl(a, b, h, col, p, ro, w = Math.max(a, b) < 0.1 ? 6 : 14) { return s.add(new T.CylinderGeometry(a, b, h, w), col, p, 1, ro); },
    cone(r, h, col, p, ro, sc, w = r < 0.12 ? 6 : 12) { return s.add(new T.ConeGeometry(r, h, w), col, p, sc, ro); },
    box(x, y, z, col, p, ro) { return s.add(new T.BoxGeometry(x, y, z), col, p, 1, ro); },
    pill(r, l, col, p, ro, sc) { return s.add(new T.CapsuleGeometry(r, l, r < 0.1 ? 2 : r < 0.3 ? 3 : 6, r < 0.1 ? 6 : r < 0.3 ? 10 : 18), col, p, sc, ro); },
    ring(R, r, col, p, ro, sc, arc) { return s.add(new T.TorusGeometry(R, r, r < 0.05 ? 4 : r < 0.1 ? 6 : 9, Math.max(4, Math.round(24 * (arc || Math.PI * 2) / 6.283)), arc || Math.PI * 2), col, p, sc, ro); },
    tube(pts, r, col, seg = 24, w = 12) { return s.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((x) => v3(x[0], x[1], x[2]))), seg, r, w), col); },
    geo() {
      let n = 0, m = 0; for (const [g] of list) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), I = new Uint32Array(m); let a = 0, b = 0;
      for (const [g, c] of list) { const k = g.attributes.position.count; P.set(g.attributes.position.array, a * 3); N.set(g.attributes.normal.array, a * 3); for (let i = 0; i < k; i++) { C[(a + i) * 3] = c.r; C[(a + i) * 3 + 1] = c.g; C[(a + i) * 3 + 2] = c.b; } const L = g.index ? g.index.count : k; for (let i = 0; i < L; i++) I[b + i] = a + (g.index ? g.index.array[i] : i); a += k; b += L; g.dispose(); }
      const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(P, 3)); o.setAttribute('normal', new T.BufferAttribute(N, 3)); o.setAttribute('color', new T.BufferAttribute(C, 3)); o.setIndex(new T.BufferAttribute(I, 1)); return o;
    },
    mesh(o = {}) { const x = new T.Mesh(s.geo(), paint(o)); x.castShadow = o.shadow !== false; x.receiveShadow = true; return x; },
  };
  return s;
}
/** the jungle's own material (rim light, painted mottling), so these games match the set. own = a private copy that may be recoloured */
export function paint(o = {}) { const r = o.rough === undefined ? 0.6 : o.rough, q = { vc: true, double: !!o.double, glossy: r < 0.35, matte: r > 0.68 }; if (o.glow) q.glow = o.glow; const m = mat(0xffffff, q); if (!o.own) return m; const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; }
export const group = (...kids) => { const g = new T.Group(); kids.forEach((k) => g.add(k)); return g; };

/** Shared pool of flying blobs: splashes, slime, juice, feathers. fx.burst(pos, colour, n, {up, wide, size, floor}) */
export function droplets(world, max = 260) {
  const m = pool(max, { glossy: true, glow: 0.15 }), c = new T.Color(), ps = []; let at = 0;
  m.frustumCulled = false; for (let i = 0; i < max; i++) { ps.push({ on: false }); m.setColorAt(i, c); } world.add(m);
  const api = {
    one(p, v, col, size, o = {}) { const i = at++ % max, x = ps[i]; x.on = true; x.p = p.clone(); x.v = v; x.s = size; x.t = 0; x.life = o.life || 1.6; x.g = o.g === undefined ? 9 : o.g; x.floor = o.floor === undefined ? -0.3 : o.floor; x.stick = o.stick; x.c = col; },
    burst(p, col, n = 20, o = {}) { const cs = Array.isArray(col) ? col : [col], up = o.up || 4, w = o.wide || 2.2; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = Math.random() * w; api.one(p, v3(Math.cos(a) * k, up * (0.45 + Math.random() * 0.55), Math.sin(a) * k * 0.7), cs[i % cs.length], (o.size || 0.09) * (0.5 + Math.random()), o); } },
  };
  m.count = 0; world.tick((dt) => { let n = 0; for (const x of ps) { if (!x.on) continue; x.t += dt; if (x.t > x.life) { x.on = false; continue; } x.v.y -= x.g * dt; x.p.addScaledVector(x.v, dt); if (x.p.y < x.floor) { x.p.y = x.floor; x.v.set(0, 0, 0); if (!x.stick) x.t += dt * 6; } placeDrop(m, n, x.p, x.s * Math.min(1, (x.life - x.t) * 4), x.v, 0.6); m.setColorAt(n, c.set(x.c)); n++; } if (n || m.count) { m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } });
  return api;
}

/** how far this body really reaches above its head joint, in its own metres: {hat: straight above the crown, all: ears included, k: scale of the head joint} */
export function headTop(a) {
  const b = a.body; if (b._top) return b._top; let hat = 0.5, all = 0.5; const J = b.joints.head; let y = 0, k = J.scale.y; for (let j = J; j && j !== b.root; j = j.parent) y += (b.rest[j.name] || j.position).y;
  b.root.traverse((m) => { const P = m.isMesh && m.geometry.attributes.position; if (!P || !(m.isSkinnedMesh)) return; for (let i = 0; i < P.count; i += 2) { const h = P.getY(i) - y; if (h > all) all = h; if (h > hat && Math.abs(P.getX(i)) < 0.14 && P.getZ(i) > -0.25) hat = h; } });
  return (b._top = { hat: Math.min(1.3, hat), all: Math.min(1.3, all), k });
}

/** one flat speech slab pinned to a point of the scene. say(text) shows it, say('') hides it */
export function speech(ctx, host, at) {
  const b = el('b', { style: { position: 'relative' } }), bg = el('i', { style: { position: 'absolute', left: '0', right: '0', top: '0', bottom: '0', background: '#fff', transform: 'skewX(-9deg)', borderRadius: '6px' } }), n = el('div', { hidden: true, style: { position: 'absolute', left: '0', top: '0', zIndex: 3, padding: '4px 34px 8px', color: '#17142e', font: '800 46px/60px Gabarito,"Trebuchet MS",sans-serif', whiteSpace: 'nowrap' } }, bg, b); host.append(n);
  const place = () => { const q = ctx.world.project(at()); n.style.transform = `translate(${Math.round(q.x)}px,${Math.round(q.y)}px)`; }; ctx.world.tick(() => { if (!n.hidden) place(); });
  return (t) => { b.textContent = t || ''; n.hidden = !t; if (t) place(); };
}
