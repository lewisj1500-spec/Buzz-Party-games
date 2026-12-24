// Where the pictures of the jungle arenas end (arena-air.js calls this for all of them, on weak sets too).
// Each arena is painted for one camera, a third larger than what that camera sees. A camera low down in it, or one moved to the side, looks past that picture. So:
//   the ground goes on outside as its own mirror image, softer and softer, and sinks into the haze of the arena before the mesh ends; cards of leaves that the edge has cut fade out;
//   behind everything stands one wide curtain (one draw call, only drawn where nothing else is): haze, trunks and the arena's own back row of plants, out of focus, dark at the top;
//   Run For It has no single picture: its layers go on sideways without end, and upwards the trunks repeat and the leaves close.
// Within what the game's own camera sees nothing changes. No work per frame.
import * as T from '../vendor/three.js';

/* view: the camera of the picture, and how much larger the picture is; haze: what the distance looks like (never black); lit: the light in it, [from the middle -1..1, metres up, metres wide, colour, strength]; bark: [far trunks, near trunks]; tint: how much the far leaves are haze, and the near ones shade;
   mist: [from z, to z, colour] cards that far back are never darker than this; loose: cards with nothing on them but single leaves in the air, they look like dirt: left out;
   two arenas have a distance of their own in the picture: it is made larger, and there is no curtain */
const EDGE = {
  courtyard: { haze: 0x1c2c2a, lit: [-0.1, 4, 40, 0x5d7a68, 0.45], bark: [0x1a2927, 0x101a1a], tint: [0.84, 0.66] },
  lagoon: { haze: 0x10282d, lit: [0.12, 3.5, 42, 0x2f6a70, 0.48], bark: [0x112a2f, 0x0a191e], tint: [0.84, 0.66] },
  hollow: { haze: 0x0c1a2a, lit: [0, 4, 38, 0x27486a, 0.45], bark: [0x0d1b2b, 0x070f19], tint: [0.84, 0.66] },
  store: { haze: 0x4a4629, lit: [-0.12, 4, 42, 0xa08a4c, 0.5], bark: [0x453f25, 0x2a2816], tint: [0.84, 0.66] },
  ravine: { view: { over: 1.24 }, haze: 0x3a494c, mist: [-8.5, -18, 0x66736f],
    loose: '3.4,-38.9 2.8,-35.8 3.3,-32 8.4,-30 7.9,-25.1 8.8,-23.7 0.6,-19.7 -1.5,-20.5 5.4,-19 9.6,-18.1 -0.2,-17.7 -1.1,-15.9 11,-13.2 10.3,-11.1 -8.2,-8.5 8.3,-8.3 8.8,-6.2' },
  crossing: { view: { pos: [0, 5, 20], look: [0, 3.35, 0], fov: 30, over: 1.26 }, haze: 0x33354a, mist: [-10, -24, 0x46445c] },
};
const css = (hex) => '#' + new T.Color(hex).getHexString(), mixed = (a, b, k) => '#' + new T.Color(a).convertLinearToSRGB().lerp(new T.Color(b).convertLinearToSRGB(), k).convertSRGBToLinear().getHexString();

/** a mesh made of many cards: which piece every corner belongs to, and the box of each piece. {of: Int32Array, seen, box: Map(piece → {lo, hi, x0, x1, x, z, n, u0, u1, v0, v1})} */
export function pieces(g) {
  const P = g.attributes.position, Q = g.attributes.uv, I = g.index, n = P.count, of = new Int32Array(n), seen = new Uint8Array(n), box = new Map(); for (let i = 0; i < n; i++) of[i] = i;
  const top = (i) => { while (of[i] !== i) { of[i] = of[of[i]]; i = of[i]; } return i; }; for (let i = 0; i < I.count; i += 3) { const a = top(I.getX(i)), b = top(I.getX(i + 1)), c = top(I.getX(i + 2)), m = Math.min(a, b, c); of[a] = of[b] = of[c] = m; }
  for (let i = 0; i < I.count; i++) {
    const v = I.getX(i); if (seen[v]) continue; seen[v] = 1; const r = top(v), x = P.getX(v), y = P.getY(v), s = Q.getX(v), t = Q.getY(v); let b = box.get(r); if (!b) box.set(r, (b = { lo: 1e9, hi: -1e9, x0: 1e9, x1: -1e9, u0: 9, u1: -9, v0: 9, v1: -9, x: 0, z: 0, n: 0 }));
    b.lo = Math.min(b.lo, y); b.hi = Math.max(b.hi, y); b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.u0 = Math.min(b.u0, s); b.u1 = Math.max(b.u1, s); b.v0 = Math.min(b.v0, t); b.v1 = Math.max(b.v1, t); b.x += x; b.z += P.getZ(v); b.n++;
  }
  for (const b of box.values()) { b.x /= b.n; b.z /= b.n; } for (let i = 0; i < n; i++) if (seen[i]) of[i] = top(i); return { of, seen, box };
}

/** one more change to a material that others may have changed already */
function also(m, key, fn) { const was = m.onBeforeCompile, k = m.hasOwnProperty('customProgramCacheKey') ? m.customProgramCacheKey() : ''; m.onBeforeCompile = (s, r) => { was.call(m, s, r); fn(s); }; m.customProgramCacheKey = () => k + ' ' + key; m.needsUpdate = true; }

const VERT = (s) => { s.vertexShader = 'uniform mat4 uPaint; varying vec3 vEdge; varying vec3 vEdgeP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n { vec4 p = modelMatrix * vec4(transformed, 1.0); vEdgeP = p.xyz; vEdge = (uPaint * p).xyw; }'); };
/** the ground and whatever else shows the big picture itself */
function goesOn(m, U, flat) {
  also(m, 'goes on' + !!flat, (s) => {
    Object.assign(s.uniforms, U); VERT(s); s.fragmentShader = 'varying vec3 vEdge; varying vec3 vEdgeP; uniform vec3 uHaze; uniform vec4 uRim;\n' + s.fragmentShader.replace('#include <map_fragment>', `
    vec2 e = vEdge.xy / max(vEdge.z, 0.01), eq = vMapUv; float ew = max(abs(e.x), abs(e.y)); if (${flat ? 'true' : 'ew > 0.985'}) { eq = vec2(0.5 + 0.5 * e.x, 0.5 - 0.5 * e.y); eq = 1.0 - abs(1.0 - mod(eq, 2.0)); }
    diffuseColor *= texture2D(map, eq, 5.0 * smoothstep(0.96, 1.06, ew));`).replace('#include <alphatest_fragment>', `
    { float rim = max(smoothstep(uRim.x, uRim.y, abs(vEdgeP.x)), smoothstep(uRim.z, uRim.w, -vEdgeP.z)) * smoothstep(0.8, 0.97, ew); diffuseColor.rgb = mix(diffuseColor.rgb, uHaze, max(rim, 0.94 * smoothstep(0.9, 1.3, ew))); }
    #include <alphatest_fragment>`);
  });
}
/** cards that the edge of the picture has cut straight off */
function fadesOut(m, U, from, mist) {
  const c = mist && new T.Color(mist[2]), far = mist ? `diffuseColor.rgb = max(diffuseColor.rgb, vec3(${[c.r, c.g, c.b].map((k) => k.toFixed(4)).join(', ')}) * smoothstep(${(-mist[0]).toFixed(1)}, ${(-mist[1]).toFixed(1)}, -vEdgeP.z));` : '';
  also(m, 'fades ' + from + (mist || ''), (s) => { Object.assign(s.uniforms, U); VERT(s); s.fragmentShader = 'varying vec3 vEdge; varying vec3 vEdgeP;\n' + s.fragmentShader.replace('#include <alphatest_fragment>', `
    { vec2 e = abs(vEdge.xy) / max(vEdge.z, 0.01); diffuseColor.a *= (1.0 - smoothstep(${from.toFixed(2)}, 0.995, max(e.x, e.y))) * (1.0 - smoothstep(0.8, 0.97, vEdge.y / max(vEdge.z, 0.01))); ${far} }
    #include <alphatest_fragment>`); });
}
/** a layer of the endless path: three times as wide, and higher up it repeats (trunks) or closes (leaves) */
function endless(m, g, kind, haze) {
  const P = g.attributes.position, Q = g.attributes.uv; let a = 0, b = 0; for (let i = 0; i < P.count; i++) { if (P.getX(i) < P.getX(a)) a = i; if (P.getX(i) > P.getX(b)) b = i; } const per = (Q.getX(b) - Q.getX(a)) / (P.getX(b) - P.getX(a));
  also(m, `endless ${kind} ${per.toFixed(4)}`, (s) => {
    s.uniforms.uHaze = haze; s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv.x += position.x * ${(per * 2).toFixed(6)};`).replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x *= 3.0;');
    const band = kind === 'leaves' ? '0.09' : '0.27', f = s.fragmentShader; s.fragmentShader = `uniform vec3 uHaze;\n vec2 onUp(vec2 q) { return q.y < 0.0 ? vec2(q.x, ${band} - abs(${band} - mod(-q.y, 2.0 * ${band}))) : q; }\n` + f.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, onUp(vMapUv));').replace('texture2D(map, q)', 'texture2D(map, onUp(q))').replace('#include <alphatest_fragment>', `
    { float up = -vMapUv.y; ${kind === 'leaves' ? 'if (up > 0.0) diffuseColor = vec4(mix(diffuseColor.rgb, uHaze, smoothstep(0.0, 0.22, up)), 1.0);' : 'diffuseColor.rgb = mix(diffuseColor.rgb, uHaze, 0.85 * smoothstep(0.0, 1.0, up));'} }
    #include <alphatest_fragment>`);
  });
}

/** the curtain's picture, made once per arena: haze, two rows of trunks, two rows of the arena's own plants out of focus */
const DROPS = {};
function drop(name, L, plants, dark, tall, round, not) {
  if (DROPS[name]) return DROPS[name]; const w = 2048, h = 256, c = document.createElement('canvas'), d = document.createElement('canvas'); c.width = w; c.height = h; d.width = w / 2; d.height = h / 2; const g = c.getContext('2d'), q = d.getContext('2d'); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const M = h / tall, K = w / round / M, y = (m) => h - m * M, fill = (stops, y0, y1) => { const f = g.createLinearGradient(0, y0, 0, y1); for (const [k, col] of stops) f.addColorStop(k, col); g.fillStyle = f; g.fillRect(0, 0, w, h); }, hz = new T.Color(L.haze).convertLinearToSRGB(), hazy = (a) => `rgba(${hz.r * 255 | 0},${hz.g * 255 | 0},${hz.b * 255 | 0},${a})`;
  fill([[0, css(L.haze)], [0.35, mixed(L.haze, dark, 0.25)], [1, css(dark)]], h, 0);
  const [at, up, wide, col, k] = L.lit, lc = new T.Color(col).convertLinearToSRGB(), rgb = `${lc.r * 255 | 0},${lc.g * 255 | 0},${lc.b * 255 | 0}`; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(w / 2 + at * w / 4, y(up)); g.scale(K, 0.5); const lr = wide * M, rg = g.createRadialGradient(0, 0, 0, 0, 0, lr); for (const [t, a] of [[0, 1], [0.35, 0.62], [0.7, 0.18], [1, 0]]) rg.addColorStop(t, `rgba(${rgb},${a * k})`); g.fillStyle = rg; g.fillRect(-lr, -lr, lr * 2, lr * 2); g.restore();
  // a layer is drawn small, takes the colour of the haze and comes back soft
  const layer = (draw, tint, how, soft, alpha) => { q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, d.width, d.height); draw(); if (how) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = how; q.fillStyle = tint; q.fillRect(0, 0, d.width, d.height); } g.imageSmoothingEnabled = true; g.globalAlpha = alpha; g.filter = `blur(${soft}px)`; /* where a browser cannot do that, twice as large is soft enough */ g.drawImage(d, 0, 0, w, h); g.filter = 'none'; g.globalAlpha = 1; };
  const H2 = d.height, M2 = M / 2, trunks = (n, thick, col) => () => { q.fillStyle = col; for (let i = 0; i < n; i++) { const x = (i + 0.15 + r() * 0.7) / n * d.width, a = thick * M2 * K * (0.5 + r()), lean = (r() - 0.5) * (r() < 0.3 ? 6 : 2.4) * M2 * K, by = H2 - 0.4 * M2; q.beginPath(); q.moveTo(x - a * 1.7, H2); q.quadraticCurveTo(x - a * 0.6, by - 1.2 * M2, x - a * 0.5 + lean * 0.4, H2 / 2); q.lineTo(x - a * 0.42 + lean, 0); q.lineTo(x + a * 0.42 + lean, 0); q.lineTo(x + a * 0.5 + lean * 0.4, H2 / 2); q.quadraticCurveTo(x + a * 0.6, by - 1.2 * M2, x + a * 1.7, H2); q.fill(); } };
  const im = plants && plants.material.map && plants.material.map.image, all = []; if (im) for (const b of pieces(plants.geometry).box.values()) { const z = b.z + plants.position.z, lo = b.lo + plants.position.y, t = b.hi - b.lo, l = b.x1 - b.x0; if (z < -6 && lo < 1 && t > 0.7 && t < 5 && l > 0.8 && l < 5 && l < t * 2.4 && !not.some((n) => Math.abs(n[0] - b.x - plants.position.x) < 0.3 && Math.abs(n[1] - z) < 0.3)) all.push(b); }
  const row = (n, big) => () => { if (!all.length) return; for (let i = 0; i < n; i++) { const b = all[Math.floor(r() * all.length)], t = (b.hi - b.lo) * M2 * big * (0.8 + r() * 0.5), l = (b.x1 - b.x0) * M2 * K * big, x = (i + r()) / n * d.width, sx = b.u0 * im.width, sy = b.v0 * im.height; try { q.drawImage(im, sx, sy, Math.max(1, b.u1 * im.width - sx), Math.max(1, b.v1 * im.height - sy), x - l / 2, H2 - t - r() * 0.5 * M2, l, t); } catch (e) { return; } } };
  const mist = (a, m) => fill([[0, hazy(a)], [0.35, hazy(a * 0.8)], [1, hazy(0)]], h, y(m));
  layer(trunks(96, 0.55, css(L.bark[0])), 0, 0, 3.5, 0.75); layer(row(130, 1.6), css(L.haze), L.tint[0], 4.5, 0.85); mist(0.55, 4); layer(trunks(40, 1.0, css(L.bark[1])), 0, 0, 2.2, 0.9); layer(row(150, 1.15), css(L.bark[1]), L.tint[1], 2.5, 0.95); mist(1, 1.6);
  const top = new T.Color(dark).convertLinearToSRGB(), tc = `${top.r * 255 | 0},${top.g * 255 | 0},${top.b * 255 | 0}`; fill([[0, `rgba(${tc},1)`], [0.12, `rgba(${tc},0.9)`], [1, `rgba(${tc},0)`]], 0, h * 0.62);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.userData.shared = true; return (DROPS[name] = t);
}

export function edges(world, name, { root, parts, shot, still = [] }) {
  const dark = world.scene.background && world.scene.background.isColor ? world.scene.background.clone() : new T.Color(0x0a1214);
  if (name === 'chase') { const haze = { value: dark }; for (const k of ['far', 'mid', 'wall', 'path', 'verge', 'canopy', 'bank']) if (parts[k]) endless(parts[k].material, parts[k].geometry, k === 'canopy' ? 'leaves' : 'trunks', haze); return; }
  const L = EDGE[name], o = parts.ground; if (!L || !o) return; const v = Object.assign({ over: 1.3 }, shot, L.view), cam = new T.PerspectiveCamera(Math.atan(Math.tan(v.fov * Math.PI / 360) * v.over) * 360 / Math.PI, 16 / 9, 0.1, 200); cam.position.set(...v.pos); cam.lookAt(...v.look); cam.updateMatrixWorld();
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, x = Math.min(-b.min.x - o.position.x, b.max.x + o.position.x), z = -b.min.z - o.position.z, X = x + 0.6, Z = z + 0.4, F = 30, tall = 14, big = parts.far;
  const U = { uPaint: { value: new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse) }, uHaze: { value: new T.Color(L.haze) }, uRim: { value: big ? new T.Vector4(x - 3, x - 0.2, 900, 999) : new T.Vector4(x - 5, x - 0.3, z - 4.5, z - 0.3) } };
  for (const k of ['ground', 'water']) if (parts[k]) goesOn(parts[k].material, U); if (parts.plants) fadesOut(parts.plants.material, U, name === 'crossing' ? 0.9 : 0.86, L.mist);
  if (L.loose && parts.plants && !parts.plants.geometry.userData.thin) { const g = parts.plants.geometry, P = g.attributes.position, { of, seen, box } = pieces(g), out = L.loose.split(' ').map((s) => s.split(',').map(Number)); g.userData.thin = true; for (const b of box.values()) b.out = out.some((n) => Math.abs(n[0] - b.x - parts.plants.position.x) < 0.1 && Math.abs(n[1] - b.z - parts.plants.position.z) < 0.1); for (let i = 0; i < P.count; i++) if (seen[i] && of[i] !== i && box.get(of[i]).out) P.setXYZ(i, P.getX(of[i]), P.getY(of[i]), P.getZ(of[i])); P.needsUpdate = true; }
  // the ground ends just outside the picture: a plain apron, a little lower, goes on from there
  const end = big ? big.position.z + new T.Box3().setFromBufferAttribute(big.geometry.attributes.position).min.z + 0.5 : -Z, wide = big ? 75 : X, front = 13, a = new T.Mesh(new T.PlaneGeometry(wide * 2, front - end), new T.MeshBasicMaterial({ map: o.material.map, toneMapped: false, fog: false })); a.rotation.x = -Math.PI / 2; a.position.set(0, b.min.y + o.position.y - 0.06, (front + end) / 2); a.name = 'air apron'; a.frustumCulled = false; a.renderOrder = 0.4;
  goesOn(a.material, big ? Object.assign({}, U, { uRim: { value: new T.Vector4(28, 72, 24, -end) } }) : U, true); root.add(a);
  if (big) { const q = big.geometry; if (!q.boundingBox) q.computeBoundingBox(); big.scale.set(big.scale.x * 2.6, big.scale.y * 3, big.scale.z); big.position.y -= q.boundingBox.min.y * big.scale.y * 2 / 3; goesOn(big.material, Object.assign({}, U, { uRim: { value: new T.Vector4(900, 999, 900, 999) } }), true); return; } // the plane at the end of the picture grows: to both sides, and up from its lower edge
  // a room with round corners, its picture laid evenly along the wall
  const mid = (F - Z) / 2, rz = (F + Z) / 2, wall = (a) => [Math.sign(Math.sin(a)) * Math.sqrt(Math.abs(Math.sin(a))) * X, mid + Math.sign(Math.cos(a)) * Math.sqrt(Math.abs(Math.cos(a))) * rz], way = [0], N = 1440; for (let i = 1; i <= N; i++) { const p = wall((i - 1) / N * 6.28318531), q = wall(i / N * 6.28318531); way.push(way[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); }
  const g = new T.CylinderGeometry(1, 1, 1, 64, 1, true), P = g.attributes.position, round = way[N]; for (let i = 0, k = 0; i <= 64; i++) { while (k < N && way[k] < round * i / 64) k++; const [x, z] = wall(k / N * 6.28318531); for (const v of [i, i + 65]) P.setXYZ(v, x, (P.getY(v) + 0.5) * tall - 0.5, z); }
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: drop(name, L, parts.plants, dark, tall, round, still), side: T.BackSide, toneMapped: false, fog: false, depthWrite: false, dithering: true })); m.name = 'air curtain'; m.frustumCulled = false; m.renderOrder = 0.5; root.add(m);
}
