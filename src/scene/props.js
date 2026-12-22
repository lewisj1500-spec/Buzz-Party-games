// Jungle prop box: build 3D mini-game props from these. Nothing is downloaded, everything is geometry + vertex colours. Signatures are stable.
//
//  import * as K from '../props.js';   (T is re-exported as K.T)
//
// 1. MAKE A MESH.  Geo helpers return geometry that already carries its colour and place; K.mesh() welds a list into ONE mesh (one draw call).
//      const boat = K.mesh([ K.box(2, .3, 1, { c: 0x8a5a2b }), K.ball(.2, { at: [1, .4, 0], c: 0xffcc33 }) ]);   world.add(boat);
//    Every geo helper ends with o = { c: colour, c2: colour at its top (gradient), at: [x,y,z], rot: [rx,ry,rz], scale: n | [x,y,z] }.
//      ball(r)  box(w,h,d,{round})  cyl(rTop,rBottom,h)  cone(r,h)  dome(r)  torus(r,thick)  tube([[x,y,z]...], r | [r...])  blob(r,{bump,seed,flat})
//      lathe([[r,y]...])  slab([[x,y]...], depth)  leaf(len,width,{bend})  star(r,depth)      all are centred, except leaf (starts at 0, grows along +z)
//    K.mesh(list, { double, glossy, matte, glow, wind, alpha, shadow:false, rim })    K.many(list, places, opts) = instanced copies, place = {at,rot,scale,c?}
//    K.merge(list) only welds the geometry.  K.mat(colour, opts) = cached material for your own geometry (shared: clone() it before changing it).
//    One moving part = one mesh. Things that move together belong in one mesh.
// 2. READY PROPS, all THREE objects standing on y = 0 unless noted:
//      rock(size,{c,moss,seed})  bush(size,{c,seed,flowers})  palm(height,{lean,seed,nuts})  bigLeaf(len,{c,wide,bend})  fern(size)  log(len,r,{c})  stump(r,h)  lily(r,{flower})  mushroom(h,{c})
//      vine(a,b,{sag,r,leaves,c})   rope(a,b,{sag,r,c})   a, b = Vector3 or [x,y,z] in world space
//      crate(size)  barrel(h)  sign(w,h,{c,post}) wooden board, put DOM text over it  flag(h,{c})  torch(h)
//      centred on 0:  coconut(r)  fruit('banana'|'mango'|'melon'|'pineapple'|'berry'|'fig',size)  ring(r,{c,c2}) swim ring  gem(r,{c})
//      water({w,d,c,deep,foam,wave,flow,edge}) lies flat, animates itself; waveAt(mesh,x,z) = height of its surface there, for floating things
//      parts.rock(...), parts.bush(...) etc = the same as geometry lists, for K.many or for welding into something bigger
// 3. EFFECTS, fire and forget, safe with ?gfx=off:  pos = Vector3 or [x,y,z]
//      splash(world,pos,{size,c})  puff(world,pos,colour,{size,n})  stars(world,pos,{n,size,c})  confetti(world,pos,{n,colors,power})  chips(world,pos,{c,n}) debris
//      hearts(world,pos)  ripple(world,pos,{size,c})  floaters(world,pos,geometry,{n,c,size}) things that drift up
//      Your own swarm of round drops (goo, foam, dust), perfectly smooth at 2 triangles each:  const m = droplets(count, { c, glossy, matte, glow, rim });  world.add(m);
//      placeDrop(m, i, pos, size, velocity?, stretch?) every frame: pulled out along its flight (stretch 0.5 = watery, 1 = goo); size 0 hides it. m.setColorAt(i, colour) tints.
//      const b = bubbles(world,pos,{rate,w,d,h});  b.rate = 0;  b.pos.set(...);  b.stop()
// 4. CREATURES.  beast(o) = a body for world.guest(): const yak = world.guest(K.beast({ kind: 'yak' })); yak.put(...); yak.play('dance'); yak.face('smug')
//      kinds: goose yak toucan tortoise hippo croc frog moth parrot elephant.  Overrides: size, color, belly, accent, four (stands on all fours), hat: Object3D.  All clips and moods work.
//      body.talk = 1 flaps the mouth, body.jaw is the lower jaw.
//      Your own creature: rig = makeRig({joint:[x,y,z]...}); hang K.mesh([...]) on rig.joints.chest etc (origin = the joint, +z = towards the audience, L = +x);
//      const e = K.eyes({ r, gap, lid }); e.group.position.set(...); rig.joints.head.add(e.group); return { ...rig, face: e.face, update: e.update }.
import * as T from './vendor/three.js';
export { T };
import { thrift } from './sets/jungle-beast.js';
export { beast, eyes } from './sets/jungle-beast.js';

const PI = Math.PI, V = (p) => (p.isVector3 ? p.clone() : new T.Vector3(p[0], p[1], p[2]));
/** repeatable random numbers 0..1 */
export function rng(seed = 1) { let a = (seed * 2654435761) >>> 0 || 7; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** blend two colours */
export const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k).getHex();
/** the jungle palette */
export const COL = { leaf: 0x3fae3a, leafDark: 0x14703f, leafLight: 0xa6dc3c, teal: 0x0f8a74, bark: 0x8a5733, barkDark: 0x5a3524, wood: 0xc98a48, woodLight: 0xeebc73, rope: 0xe3bf7c, stone: 0x8d93a0, moss: 0x78b83a, sand: 0xf3d592, coral: 0xff6b57, pink: 0xff6fae, gold: 0xffc42e, violet: 0x8f5bd8, sky: 0x54c8f5, cream: 0xfff3d6, ink: 0x2a1c30 };

// ---------------------------------------------------------------- materials
export const clock = { value: 0 }; let low = false; const mats = new Map();
/** weak TV: cheap shading. The jungle set calls this. */
export function setLow(v) { low = v; thrift.v = !!v; }
/** cached material. o: glossy, matte, glow (0-1 self-lit), wind (sway, metres at y=1), double, flat, alpha, vc (use vertex colours), rim (edge light 0-1), paint (0-1 brushy mottling) */
export function mat(color = 0xffffff, o = {}) {
  const k = JSON.stringify([color, o, low]); if (mats.has(k)) return mats.get(k);
  const p = { color, vertexColors: !!o.vc, side: o.double ? T.DoubleSide : T.FrontSide, flatShading: !!o.flat }; if (o.alpha !== undefined) { p.transparent = true; p.opacity = o.alpha; p.depthWrite = false; }
  const m = low ? new T.MeshLambertMaterial(p) : new T.MeshStandardMaterial(Object.assign(p, { roughness: o.glossy ? 0.22 : o.matte ? 0.9 : 0.52, metalness: o.metal || 0, envMapIntensity: o.glossy ? 0.9 : 0.4 }));
  const rim = o.rim === undefined ? (o.matte ? 0.18 : 0.4) : o.rim, wind = o.wind || 0, glow = o.glow || 0, drop = !!o.drop, paint = low ? 0 : o.paint === undefined ? (o.matte ? 0.3 : o.glossy ? 0 : 0.1) : o.paint;
  const K4 = { value: new T.Vector4(rim, wind, glow, paint) }; // amounts are numbers handed to one shared shader: a shader per amount meant dozens to compile in the middle of the show
  if (drop) m.alphaToCoverage = !low && o.alpha === undefined;
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = clock; s.uniforms.uK = K4; s.vertexShader = 'uniform float uTime; uniform vec4 uK; varying vec3 vObj;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vObj = position; ${wind ? `{ float ph = position.x * 0.6 + position.z * 0.4;
      #ifdef USE_INSTANCING
        ph += instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 1.1;
      #endif
      float w = uK.y * max(0.0, position.y); transformed.x += w * (sin(uTime * 1.3 + ph) + 0.4 * sin(uTime * 2.9 + ph * 2.0)); transformed.z += w * 0.5 * cos(uTime * 1.1 + ph); }` : ''}`);
    s.fragmentShader = `uniform vec4 uK; varying vec3 vObj; float pH(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float pN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(pH(i),pH(i+vec3(1,0,0)),f.x),mix(pH(i+vec3(0,1,0)),pH(i+vec3(1,1,0)),f.x),f.y),mix(mix(pH(i+vec3(0,0,1)),pH(i+vec3(1,0,1)),f.x),mix(pH(i+vec3(0,1,1)),pH(i+vec3(1,1,1)),f.x),f.y),f.z); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      ${low ? '' : `if (uK.w > 0.0) { float a = pN(vObj * vec3(5.0, 3.0, 5.0)), b = pN(vObj * vec3(22.0, 9.0, 22.0) + a * 2.0); diffuseColor.rgb *= 1.0 + uK.w * ((a - 0.5) * 1.1 + (b - 0.5) * 0.9); }`}`)
      .replace('#include <opaque_fragment>', `float rimK = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0); outgoingLight += uK.x * rimK * rimK * rimK * (diffuseColor.rgb * 0.9 + 0.12) + diffuseColor.rgb * uK.z;\n#include <opaque_fragment>`);
    // drops: a flat card turned to the camera, shaded per pixel as a ball. The instance's x axis is the long one.
    if (drop) {
      s.vertexShader = 'varying vec2 vDrop; varying vec2 vLong;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0); { vec3 ax = (modelViewMatrix * vec4(instanceMatrix[0].xyz, 0.0)).xyz; float wide = length(instanceMatrix[1].xyz), side = length(ax.xy), L = max(wide, side); vLong = side > 1e-5 ? ax.xy / side : vec2(1.0, 0.0); vDrop = position.xy; mvPosition.xy += vLong * position.x * L + vec2(-vLong.y, vLong.x) * position.y * wide; } gl_Position = projectionMatrix * mvPosition;`);
      s.fragmentShader = 'varying vec2 vDrop; varying vec2 vLong;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n float dr = length(vDrop); ${low ? 'if (dr > 0.97) discard;' : 'float da = 1.0 - smoothstep(0.97 - fwidth(dr) * 1.5, 0.97, dr); if (da < 0.02) discard; diffuseColor.a *= da;'}`).replace('#include <normal_fragment_maps>', `normal = normalize(vec3(vLong * vDrop.x + vec2(-vLong.y, vLong.x) * vDrop.y, sqrt(max(0.0, 1.0 - dr * dr))));`);
    }
  };
  m.customProgramCacheKey = () => `prop${!!wind}|${drop}|${low}`; mats.set(k, m); return m;
}

// ---------------------------------------------------------------- geometry
const E = new T.Euler(), M4 = new T.Matrix4(), QT = new T.Quaternion(), S3 = (s) => (typeof s === 'number' ? new T.Vector3(s, s, s) : V(s));
/** place + colour a geometry of your own so that it can go into mesh() */
export function geo(g, o = {}) {
  if (!g.index) { const n = g.attributes.position.count, ix = n > 65535 ? new Uint32Array(n) : new Uint16Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new T.BufferAttribute(ix, 1)); }
  const P = g.attributes.position;
  if (!g.attributes.color || o.c !== undefined) { const c = new T.Color(o.c === undefined ? 0xffffff : o.c), c2 = o.c2 === undefined ? c : new T.Color(o.c2); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = Math.max(1e-6, g.boundingBox.max.y - y0), a = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const k = (P.getY(i) - y0) / h; a[i * 3] = c.r + (c2.r - c.r) * k; a[i * 3 + 1] = c.g + (c2.g - c.g) * k; a[i * 3 + 2] = c.b + (c2.b - c.b) * k; } g.setAttribute('color', new T.BufferAttribute(a, 3)); }
  if (o.at || o.rot || o.scale !== undefined) { const r = o.rot || [0, 0, 0]; M4.compose(V(o.at || [0, 0, 0]), QT.setFromEuler(E.set(r[0], r[1], r[2])), S3(o.scale === undefined ? 1 : o.scale)); g.applyMatrix4(M4); if (M4.determinant() < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } } }
  return g;
}
const cut = (n) => (low && n > 7 ? Math.max(6, Math.ceil(n * 0.68)) : n); // weaker TVs: coarser rounds, everywhere at once
const seg = (r, s) => { if (s !== undefined) r *= typeof s === 'number' ? s : Math.max(s[0], s[1], s[2]); return r > 0.5 ? 24 : r > 0.25 ? 18 : r > 0.12 ? 13 : r > 0.06 ? 10 : 7; };
export const ball = (r = 0.5, o = {}) => geo(new T.SphereGeometry(r, cut(o.seg || seg(r, o.scale)), Math.ceil((cut(o.seg || seg(r, o.scale))) * 0.7)), o);
export const dome = (r = 0.5, o = {}) => geo(new T.SphereGeometry(r, cut(o.seg || seg(r, o.scale)), Math.ceil((cut(o.seg || seg(r, o.scale))) / 2), 0, PI * 2, 0, PI / 2), o);
export const cyl = (rt = 0.5, rb = 0.5, h = 1, o = {}) => geo(new T.CylinderGeometry(rt, rb, h, cut(o.seg || seg(Math.max(rt, rb))), o.rows || 1, !!o.open), o);
export const cone = (r = 0.5, h = 1, o = {}) => geo(new T.ConeGeometry(r, h, cut(o.seg || seg(r))), o);
export const torus = (r = 0.5, thick = 0.15, o = {}) => geo(new T.TorusGeometry(r, thick, cut(o.seg2 || 10), cut(o.seg || 28), o.arc || PI * 2), o);
export const lathe = (pts, o = {}) => geo(new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), cut(o.seg || 20)), o);
/** box with soft edges (round = radius; 0 = sharp) */
export function box(w = 1, h = 1, d = 1, o = {}) {
  const r = Math.min(o.round === undefined ? Math.min(w, h, d) * 0.18 : o.round, w / 2, h / 2, d / 2); if (r <= 0) return geo(new T.BoxGeometry(w, h, d), o);
  const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), P = g.attributes.position, N = g.attributes.normal, n = new T.Vector3(), W = [w / 2 - r, h / 2 - r, d / 2 - r], out = (v) => (Math.abs(v) > 0.4 ? Math.sign(v) : 0);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); n.set(out(x), out(y), out(z)).normalize(); P.setXYZ(i, Math.sign(x) * W[0] + n.x * r, Math.sign(y) * W[1] + n.y * r, Math.sign(z) * W[2] + n.z * r); N.setXYZ(i, n.x, n.y, n.z); }
  return geo(g, o);
}
/** tube along points; r = one radius or one per point */
export function tube(pts, r = 0.1, o = {}) {
  const curve = new T.CatmullRomCurve3(pts.map(V), !!o.closed), n = cut(o.rows || Math.max(6, pts.length * 5)), sg = cut(o.seg || 8), g = new T.TubeGeometry(curve, n, 1, sg, !!o.closed), P = g.attributes.position, N = g.attributes.normal, c = new T.Vector3(), rs = Array.isArray(r) ? r : [r, r], w = sg + 1;
  for (let i = 0; i <= n; i++) { curve.getPointAt(o.closed ? (i / n) % 1 : i / n, c); const x = (i / n) * (rs.length - 1), j = Math.min(rs.length - 2, Math.floor(x)), R = rs[j] + (rs[j + 1] - rs[j]) * (x - j); for (let k = 0; k < w; k++) { const m = i * w + k; P.setXYZ(m, c.x + N.getX(m) * R, c.y + N.getY(m) * R, c.z + N.getZ(m) * R); } }
  if (o.closed || o.caps === false) return geo(g, o);
  const q = [geo(g, { c: o.c, c2: o.c2 })], A = V(pts[0]), B = V(pts[pts.length - 1]), R1 = rs[rs.length - 1], topB = B.y >= A.y; if (rs[0] > 0.004) q.push(ball(rs[0] * 0.995, { at: A, c: topB || o.c2 === undefined ? o.c : o.c2, seg: sg })); if (R1 > 0.004) q.push(ball(R1 * 0.995, { at: B, c: topB && o.c2 !== undefined ? o.c2 : o.c, seg: sg }));
  return geo(merge(q), { at: o.at, rot: o.rot, scale: o.scale });
}
/** lumpy ball: rocks, clouds of leaves, dough. bump 0-1, flat = squash the underside */
export function blob(r = 0.5, o = {}) {
  const X = o.seg || 14, Y = o.rows || 10, g = new T.SphereGeometry(r, X, Y), P = g.attributes.position, R = rng(o.seed || 1), k = o.bump === undefined ? 0.18 : o.bump, w = [0, 1, 2, 3, 4].map(() => [R() * 5 - 2.5, R() * 5 - 2.5, R() * 5 - 2.5, R() * 6]), v = new T.Vector3(), u = new T.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).divideScalar(r); let h = 0; for (const a of w) h += Math.sin(v.x * a[0] + v.y * a[1] + v.z * a[2] + a[3]); v.multiplyScalar(r * (1 + h * k * 0.4)); if (o.flat && v.y < 0) v.y *= 1 - o.flat; P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const N = g.attributes.normal; for (let y = 0; y <= Y; y++) { const a = y * (X + 1), b = a + X; v.fromBufferAttribute(N, a).add(u.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
  return geo(g, o);
}
/** flat outline with thickness */
export function slab(pts, depth = 0.1, o = {}) { const s = new T.Shape(pts.map((p) => new T.Vector2(p[0], p[1]))), b = o.bevel === undefined ? depth * 0.3 : o.bevel, g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -depth / 2); return geo(g, o); }
export const star = (r = 0.3, depth = 0.1, o = {}) => slab(Array.from({ length: 10 }, (_, i) => { const a = (i * PI) / 5 + PI / 2, q = i % 2 ? r * 0.52 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), depth, o);
/** one leaf blade from 0 along +z, arching. lift = slope at the stalk, bend > 0 droops the tip, notch 0-1 = ragged edge. c = blade, c2 = midrib. Needs {double:true} in mesh() */
export function leaf(len = 1, wide = 0.35, o = {}) {
  const n = o.rows || 7, bend = o.bend === undefined ? 0.5 : o.bend, lift = o.lift === undefined ? 0.35 : o.lift, fold = o.fold === undefined ? 0.35 : o.fold, notch = o.notch || 0, p = [], c = [], ix = [], A = new T.Color(o.c === undefined ? COL.leaf : o.c), B = new T.Color(o.c2 === undefined ? COL.leafLight : o.c2), sl = 1 / Math.sqrt(1 + lift * lift * 0.5);
  for (let i = 0; i <= n; i++) { const t = i / n, w = wide * Math.pow(Math.sin(PI * Math.pow(t * 0.97 + 0.015, o.belly || 0.75)), 0.8) * (notch && i % 2 && i < n ? 1 - notch : 1), z = len * sl * (t - 0.12 * bend * t * t), y = len * sl * (lift * t - bend * t * t * 0.9);
    for (let k = -2; k <= 2; k++) { const s = k / 2, q = 1 - Math.abs(s), e = q === 1 ? 1 : q * 0.3, d = (0.72 + 0.28 * t) * (i % 2 && q < 1 ? 0.9 : 1); p.push(s * w, y + Math.abs(s) * w * fold, z); c.push((A.r + (B.r - A.r) * e) * d, (A.g + (B.g - A.g) * e) * d, (A.b + (B.b - A.b) * e) * d); } }
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k; ix.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return geo(g, { at: o.at, rot: o.rot, scale: o.scale });
}
/** weld a (nested) list of coloured geometries */
export function merge(list) {
  const gs = [].concat(list).flat(4).filter(Boolean); if (gs.length === 1) return gs[0];
  let n = 0, m = 0; for (const g of gs) { if (!g.attributes.color || !g.index) geo(g); n += g.attributes.position.count; m += g.index.count; }
  const p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n * 3), ix = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let a = 0, b = 0;
  for (const g of gs) { p.set(g.attributes.position.array, a * 3); q.set(g.attributes.normal.array, a * 3); c.set(g.attributes.color.array, a * 3); const I = g.index.array; for (let i = 0; i < I.length; i++) ix[b + i] = I[i] + a; a += g.attributes.position.count; b += I.length; }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(p, 3)); o.setAttribute('normal', new T.BufferAttribute(q, 3)); o.setAttribute('color', new T.BufferAttribute(c, 3)); o.setIndex(new T.BufferAttribute(ix, 1)); return o;
}
const skin = (o) => { const q = { vc: true }; for (const k of ['glossy', 'matte', 'glow', 'wind', 'double', 'alpha', 'flat', 'rim', 'metal', 'paint']) if (o[k] !== undefined) q[k] = o[k]; return mat(o.c === undefined ? 0xffffff : o.c, q); };
/** geometry list → one shadowed mesh */
export function mesh(list, o = {}) { const m = new T.Mesh(merge(list), skin(o)); m.castShadow = o.shadow !== false; m.receiveShadow = o.receive !== false; return m; }
/** many copies in one draw call. places: [{at, rot, scale, c}] (c tints). Move copy i later with place(m, i, {at,rot,scale}); pass cull:false if they travel far */
export function many(list, places, o = {}) { const m = new T.InstancedMesh(merge(list), skin(o), places.length); places.forEach((p, i) => { place(m, i, p); if (p.c !== undefined) m.setColorAt(i, new T.Color(p.c)); }); m.castShadow = !!o.shadow; m.receiveShadow = o.receive !== false; if (o.cull === false) m.frustumCulled = false; return m; }
export function place(m, i, p) { const r = p.rot || [0, 0, 0]; M4.compose(V(p.at || [0, 0, 0]), QT.setFromEuler(E.set(r[0], r[1], r[2])), S3(p.scale === undefined ? 1 : p.scale)); m.setMatrixAt(i, M4); m.instanceMatrix.needsUpdate = true; }

// ---------------------------------------------------------------- props
/** the same props as plain geometry lists, for merging many into one mesh or instancing them */
export const parts = {
  rock(size = 1, o = {}) { const s = o.seed || 1, c = o.c === undefined ? COL.stone : o.c, R = rng(s), dk = mix(c, 0x2b3560, 0.5), lt = mix(c, 0xfff0d0, 0.25), a = [blob(size * 0.5, { seed: s, bump: 0.32, flat: 0.55, c: dk, c2: lt, at: [0, size * 0.2, 0], scale: [1.15, 0.85, 0.95], seg: 14, rows: 10 }), blob(size * 0.28, { seed: s + 4, bump: 0.3, flat: 0.5, c: dk, c2: lt, at: [size * (R() > 0.5 ? 0.45 : -0.45), size * 0.1, size * 0.18], seg: 10, rows: 7 })]; if (o.moss !== false) a.push(blob(size * 0.4, { seed: s, bump: 0.32, c: 0x2f7d35, c2: 0xa9d94a, at: [-size * 0.03, size * 0.5, 0], scale: [1.12, 0.48, 0.95], seg: 12, rows: 7 })); return a; },
  bush(size = 1, o = {}) { const R = rng(o.seed || 1), c = o.c === undefined ? COL.leaf : o.c, a = [], dk = mix(c, 0x053a3a, 0.6), lt = mix(c, 0xf6f06a, 0.5), n = o.n || 18; for (let i = 0; i < n; i++) { const ring = i < n * 0.6 ? 0 : 1, an = i * 2.4 + R() * 0.5; a.push(leaf(size * (ring ? 0.66 : 0.72) * (0.85 + R() * 0.3), size * 0.18, { c: ring ? c : dk, c2: lt, bend: 0.75 - ring * 0.2, lift: ring ? 1.7 : 0.75 + R() * 0.4, rot: [0, an, 0], at: [Math.sin(an) * size * 0.05, size * (0.03 + 0.08 * i / n), Math.cos(an) * size * 0.05], rows: o.rows || 6 })); } a.push(ball(size * 0.24, { c: dk, at: [0, size * 0.14, 0], scale: [1.2, 0.8, 1.2], seg: 8 })); if (o.flowers) for (let i = 0; i < 4; i++) { const an = R() * 6.3; a.push(parts.flower(size * 0.12, { c: o.flowers, at: [Math.sin(an) * size * 0.3, size * (0.5 + R() * 0.2), Math.cos(an) * size * 0.3], rot: [0.9, an, 0] })); } return a; },
  flower(r = 0.1, o = {}) { const c = o.c === undefined ? COL.pink : o.c, a = []; for (let i = 0; i < 5; i++) a.push(ball(r * 0.55, { c, scale: [0.75, 0.3, 1.15], at: [Math.sin(i * 1.2566) * r * 0.62, 0, Math.cos(i * 1.2566) * r * 0.62], rot: [-0.25, i * 1.2566, 0], seg: 7 })); a.push(ball(r * 0.36, { c: 0xffe066, at: [0, r * 0.12, 0], seg: 7 })); return geo(merge(a), { at: o.at, rot: o.rot }); },
  fern(size = 1, o = {}) { const R = rng(o.seed || 1), a = []; for (let i = 0; i < 9; i++) a.push(leaf(size * (0.8 + R() * 0.35), size * 0.13, { c: o.c === undefined ? COL.leafDark : o.c, c2: o.c2 === undefined ? 0x7fd050 : o.c2, bend: 1.15, lift: 1.25, notch: 0.5, rows: 12, rot: [0, i * 0.698 + R() * 0.3, 0] })); return a; },
  palm(h = 4, o = {}) { const R = rng(o.seed || 1), L = o.lean === undefined ? 0.6 : o.lean, a = [], n = 11, X = (t) => L * t * t, top = [X(1), h, 0]; a.push(tube([[0, -0.1, 0], [X(0.33), h * 0.33, 0], [X(0.66), h * 0.66, 0], top], [h * 0.055, h * 0.04, h * 0.032, h * 0.03], { c: COL.barkDark, c2: 0xc58b52, seg: 10, rows: 14 })); for (let i = 1; i < n; i++) { const t = i / n; a.push(cyl(h * (0.056 - 0.017 * t), h * (0.044 - 0.016 * t), h * 0.035, { c: 0x7a4a2c, c2: 0xc08a55, rot: [0, 0, -2 * L * t / h], at: [X(t), h * t, 0], seg: 10 })); } for (let i = 0; i < 14; i++) { const up = i % 2; a.push(leaf(h * (0.46 + R() * 0.1), h * 0.085, { c: up ? COL.leaf : COL.leafDark, c2: COL.leafLight, bend: up ? 1.2 : 1.35, lift: up ? 1.0 : 0.4, notch: 0.4, rows: 12, at: top, rot: [0, i * 0.449 + R() * 0.2, 0] })); } if (o.nuts !== false) for (let i = 0; i < 3; i++) a.push(ball(h * 0.035, { c: 0x5b3a22, c2: 0xa46a3a, at: [top[0] + Math.sin(i * 2.1) * h * 0.045, h * 0.965, Math.cos(i * 2.1) * h * 0.045], seg: 10 })); return a; },
  coconut(r = 0.2) { const a = [blob(r, { c: 0x5a351f, c2: 0x9c6538, bump: 0.05, seg: 16, rows: 12 })]; for (const p of [[-0.32, 0.28], [0.32, 0.28], [0, -0.18]]) a.push(ball(r * 0.15, { c: 0x2a170e, at: [p[0] * r, p[1] * r, r * 0.89], scale: [1, 1, 0.5], seg: 8 })); for (let i = 0; i < 9; i++) a.push(cone(r * 0.09, r * 0.4, { c: 0xc58c50, at: [Math.sin(i * 2) * r * 0.15, r * 1.05, Math.cos(i * 2) * r * 0.15], rot: [Math.cos(i * 2) * 0.7, 0, -Math.sin(i * 2) * 0.7], seg: 5 })); return a; },
  mushroom(h = 0.5, o = {}) { const c = o.c === undefined ? COL.coral : o.c, a = [lathe([[h * 0.2, 0], [h * 0.13, h * 0.2], [h * 0.12, h * 0.62], [0, h * 0.62]], { c: 0xe9c9a0, c2: COL.cream, seg: 12 }), dome(h * 0.42, { c: mix(c, 0x3a0a40, 0.25), c2: c, at: [0, h * 0.55, 0], seg: 18 }), cyl(h * 0.42, h * 0.3, h * 0.07, { c: 0xffe2b8, at: [0, h * 0.52, 0], seg: 18 })]; for (let i = 0; i < 6; i++) { const t = i ? 0.95 : 0, an = i * 1.257, y = Math.cos(t), s = Math.sin(t); a.push(ball(h * 0.075, { c: COL.cream, at: [Math.sin(an) * s * h * 0.41, h * 0.55 + y * h * 0.41, Math.cos(an) * s * h * 0.41], scale: [1, 0.6, 1], seg: 7 })); } return a; },
  log(len = 2, r = 0.25, o = {}) { const c = o.c === undefined ? COL.bark : o.c, a = [cyl(r, r, len, { c, rot: [0, 0, PI / 2], at: [0, r, 0], seg: 14 })]; for (let i = 0; i < 11; i++) { const an = i * 0.571; a.push(box(len * (0.9 + (i % 3) * 0.04), r * 0.16, r * 0.3, { c: [mix(c, 0x2a1420, 0.4), mix(c, 0xffc98a, 0.2), c][i % 3], at: [0, r + Math.cos(an) * r * 0.96, Math.sin(an) * r * 0.96], rot: [an, 0, 0], round: r * 0.07 })); } for (const s of [-1, 1]) [[1.02, 0xe9b873], [0.72, 0xc98a48], [0.62, 0xf0c98c], [0.36, 0xc98a48], [0.27, 0xf0c98c]].forEach((q, i) => a.push(cyl(r * q[0], r * q[0], 0.02, { c: q[1], rot: [0, 0, PI / 2], at: [s * (len / 2 + 0.008 * i), r, 0], seg: 16 }))); a.push(blob(r * 0.8, { seed: 3, c: 0x2f7d35, c2: 0xa9d94a, at: [-len * 0.2, r * 1.9, 0], scale: [1.6, 0.35, 0.9], seg: 10, rows: 6 })); return a; },
  crate(s = 0.8) { const a = [box(s * 0.9, s * 0.9, s * 0.9, { c: 0x8f5626, at: [0, s / 2, 0], round: 0.01 })], t = s * 0.14, e = (s - t) / 2; for (const x of [-1, 1]) for (const z of [-1, 1]) { a.push(box(t, s, t, { c: COL.wood, c2: COL.woodLight, at: [x * e, s / 2, z * e] })); a.push(box(s, t, t, { c: COL.woodLight, at: [0, s / 2 + x * e, z * e] })); a.push(box(t, t, s, { c: COL.woodLight, at: [x * e, s / 2 + z * e, 0] })); } for (const k of [0, 1, 2, 3]) a.push(geo(box(s * 1.05, t * 0.8, t * 0.5, { c: COL.wood, rot: [0, 0, 0.75], at: [0, s / 2, e] }), { rot: [0, k * PI / 2, 0] })); return a; },
};
const single = (k, o = {}) => (...a) => mesh(parts[k](...a), o);
export const rock = single('rock', { matte: true }), bush = single('bush', { double: true, wind: 0.05 }), fern = single('fern', { double: true, wind: 0.05 }), palm = single('palm', { double: true, wind: 0.012 }), coconut = single('coconut'), mushroom = single('mushroom', { glossy: true }), log = single('log', { matte: true }), crate = single('crate', { paint: 0.35 });
export const bigLeaf = (len = 1.5, o = {}) => mesh(leaf(len, o.wide || len * 0.3, { c: o.c, c2: o.c2, bend: o.bend === undefined ? 0.35 : o.bend, lift: o.lift === undefined ? 0.2 : o.lift, rows: 14 }), { double: true });
export function stump(r = 0.4, h = 0.6, o = {}) { const a = [lathe([[r * 1.5, 0], [r * 1.15, h * 0.18], [r, h * 0.5], [r * 1.03, h * 0.96], [r * 0.95, h], [0, h]], { c: COL.barkDark, c2: o.c || COL.bark, seg: 14 })]; for (let i = 0; i < 6; i++) { const q = i * 1.05, S = Math.sin, C = Math.cos; a.push(tube([[S(q) * r * 0.75, h * 0.6, C(q) * r * 0.75], [S(q) * r * 1.2, h * 0.16, C(q) * r * 1.2], [S(q + 0.2) * r * 2, -0.02, C(q + 0.2) * r * 2]], [r * 0.3, r * 0.26, r * 0.07], { c: COL.barkDark, c2: COL.bark })); } [[0.93, 0xf0c98c], [0.68, 0xd39a57], [0.6, 0xf0c98c], [0.36, 0xd39a57], [0.28, 0xf0c98c]].forEach((q, i) => a.push(cyl(r * q[0], r * q[0], 0.012, { c: q[1], at: [0, h + 0.006 * (i + 1), 0], seg: 18 }))); return mesh(a, { matte: true }); }
export function lily(r = 0.6, o = {}) { const n = 22, p = [[0, 0]]; for (let i = 0; i <= n; i++) { const a = 0.22 + (i / n) * (PI * 2 - 0.44) - PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); } const a = [slab(p, 0.05, { c: 0x4fb94a, bevel: 0.02 })]; geo(a[0], { rot: [-PI / 2, 0, 0], at: [0, 0.03, 0] }); a.push(torus(r * 0.96, 0.03, { c: 0x1f8a48, rot: [PI / 2, 0, 0], at: [0, 0.06, 0], arc: PI * 2 - 0.44, seg: 24, seg2: 5 })); geo(a[1], { rot: [0, -PI / 2 - 0.22 + PI, 0] }); for (let i = 0; i < 7; i++) { const an = PI + 0.5 + i * 0.88; a.push(box(0.025, 0.012, r * 0.8, { c: 0xb6e86a, at: [Math.sin(an) * r * 0.45, 0.08, Math.cos(an) * r * 0.45], rot: [0, an, 0], round: 0 })); } if (o.flower) { const c = o.flower === true ? COL.pink : o.flower; for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) a.push(leaf(r * (0.45 - k * 0.08), r * 0.12, { c, c2: 0xffffff, lift: 0.8 + k, bend: -0.1, at: [0, 0.08, 0], rot: [0, i * 0.9 + k * 0.4, 0], rows: 4 })); a.push(ball(r * 0.1, { c: COL.gold, at: [0, 0.16, 0] })); } return mesh(a, { double: true }); }
function strand(a, b, o) { a = V(a); b = V(b); const s = o.sag === undefined ? 0.3 : o.sag, n = 8; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * PI) * s; return p; }); }
export function rope(a, b, o = {}) { const pts = strand(a, b, o), r = o.r || 0.04, c = o.c === undefined ? COL.rope : o.c, L = pts[0].distanceTo(pts[8]), turns = Math.max(1, Math.min(50, L / (r * 6))), curve = new T.CatmullRomCurve3(pts), sp = [], n = Math.ceil(turns * 5); for (let i = 0; i <= n; i++) { const t = i / n, p = curve.getPointAt(t), q = t * turns * 6.283; sp.push([p.x + Math.cos(q) * r * 0.62, p.y + Math.sin(q) * r * 0.62, p.z + Math.cos(q + 1) * r * 0.62]); } return mesh([tube(pts, r, { c, rows: 18, seg: 7 }), tube(sp, r * 0.5, { c: mix(c, 0x5a2a10, 0.45), rows: n * 2, seg: 4, caps: false })], { matte: true }); }
export function vine(a, b, o = {}) { const pts = strand(a, b, o), r = o.r || 0.05, c = o.c === undefined ? 0x4f8f2f : o.c, curve = new T.CatmullRomCurve3(pts), g = [tube(pts, r, { c: 0x2f6b2c, c2: c, rows: 20, seg: 7 })]; if (o.leaves !== false) { const n = o.leaves || Math.max(3, Math.round(pts[0].distanceTo(pts[8]) * 2.2)); for (let i = 0; i < n; i++) g.push(leaf(r * 6, r * 2, { c: COL.leaf, c2: COL.leafLight, at: curve.getPointAt((i + 0.5) / n), rot: [i % 2 ? 0.8 : 0.3, i * 2.1, 0], rows: 4 })); } return mesh(g, { double: true }); }
export function barrel(h = 0.9) { const r = h * 0.36, a = [lathe([[r * 0.82, 0], [r, h * 0.3], [r * 1.05, h * 0.5], [r, h * 0.7], [r * 0.82, h], [r * 0.74, h], [r * 0.74, h * 0.95], [0, h * 0.95]], { c: 0x9b5f2c, c2: 0xe0a35a, seg: 18 })]; for (const y of [0.14, 0.36, 0.64, 0.86]) a.push(cyl(r * (y < 0.2 || y > 0.8 ? 0.95 : 1.045), r * (y < 0.2 || y > 0.8 ? 0.95 : 1.045), h * 0.07, { c: 0x4f5870, c2: 0x8d98b5, at: [0, h * y, 0], seg: 20, open: true })); return mesh(a, { paint: 0.3 }); }
/** wooden board, w x h metres, centre of the board at y = post + h/2 (post = 0: hangs on 0) */
export function sign(w = 2, h = 0.9, o = {}) { const post = o.post === undefined ? 0.6 : o.post, R = rng(o.seed || 3), a = [], c = o.c === undefined ? COL.wood : o.c, n = Math.max(2, Math.round(h / 0.32)), ph = h / n; for (let i = 0; i < n; i++) a.push(box(w * (0.96 + R() * 0.06), ph * 0.95, 0.12, { c: new T.Color(c).multiplyScalar(0.9 + R() * 0.2).getHex(), at: [(R() - 0.5) * w * 0.02, post + ph * (i + 0.5), 0], rot: [0, 0, (R() - 0.5) * 0.03], round: 0.045 })); for (const s of [-1, 1]) { if (post) a.push(cyl(0.07, 0.09, post + h * 1.12, { c: COL.barkDark, c2: COL.bark, at: [s * w * 0.36, (post + h * 1.12) / 2, -0.1], seg: 10 })); for (let i = 0; i < n; i++) a.push(ball(0.035, { c: 0x6d5a55, at: [s * w * 0.42, post + ph * (i + 0.5), 0.065], seg: 7 })); } a.push(leaf(h * 0.55, h * 0.13, { c: COL.leaf, at: [w * 0.45, post + h, 0], rot: [0, 0.9, 0] }), leaf(h * 0.45, h * 0.12, { c: COL.leafDark, at: [w * 0.45, post + h, 0], rot: [0, 2.6, 0] })); return mesh(a, { double: true, paint: 0.35 }); }
export function flag(h = 1.6, o = {}) { const w = h * 0.45; return mesh([cyl(h * 0.018, h * 0.024, h, { c: COL.bark, c2: COL.woodLight, at: [0, h / 2, 0], seg: 8 }), ball(h * 0.035, { c: COL.gold, at: [0, h, 0] }), slab([[0, 0], [w, h * 0.13], [0, h * 0.27]], 0.02, { c: o.c === undefined ? COL.coral : o.c, at: [h * 0.02, h * 0.69, 0], bevel: 0 })], { double: true }); }
export function torch(h = 1.4) { const g = new T.Group(), f = mesh([ball(h * 0.1, { c: 0xff7a1c, scale: [1, 1.5, 1], at: [0, h * 0.1, 0] }), cone(h * 0.075, h * 0.22, { c: 0xff7a1c, c2: 0xffd23c, at: [0, h * 0.27, 0] }), ball(h * 0.06, { c: 0xfff3a0, at: [0, h * 0.08, h * 0.055], scale: [1, 1.5, 1] })], { glow: 1, shadow: false }); f.position.y = h * 0.97; f.onBeforeRender = () => { const t = performance.now() / 90; f.scale.set(1 + 0.08 * Math.sin(t), 1 + 0.18 * Math.sin(t * 1.7), 1); f.rotation.z = 0.1 * Math.sin(t * 0.8); }; g.add(mesh([cyl(h * 0.045, h * 0.03, h, { c: COL.barkDark, c2: COL.bark, at: [0, h / 2, 0], seg: 9 }), lathe([[h * 0.03, 0], [h * 0.1, h * 0.12], [h * 0.09, h * 0.13], [0, h * 0.1]], { c: COL.rope, at: [0, h * 0.88, 0], seg: 12 })]), f); return g; }
export function gem(r = 0.2, o = {}) { const c = o.c === undefined ? COL.sky : o.c; return mesh([geo(new T.CylinderGeometry(r * 0.55, r, r * 0.45, 8), { c, c2: 0xffffff, at: [0, r * 0.22, 0] }), geo(new T.ConeGeometry(r, r, 8), { c, rot: [PI, 0, 0], at: [0, -r * 0.5, 0] })], { glossy: true, flat: true, glow: 0.15 }); }
export function ring(r = 0.5, o = {}) { const a = o.c === undefined ? COL.coral : o.c, b = o.c2 === undefined ? COL.cream : o.c2, q = []; for (let i = 0; i < 8; i++) q.push(torus(r, r * 0.3, { arc: PI / 4, seg: 5, seg2: 12, c: i % 2 ? b : a, rot: [0, 0, i * PI / 4] })); return mesh(geo(merge(q), { rot: [PI / 2, 0, 0] }), { glossy: true }); }
export function fruit(kind = 'mango', s = 0.3) {
  const a = [], stalk = (y, h = 0.2) => a.push(tube([[0, y, 0], [s * 0.03, y + s * h * 0.6, 0], [s * 0.1, y + s * h, 0]], s * 0.04, { c: 0x6b4a22, seg: 6 }));
  if (kind === 'banana') a.push(tube([[-s * 0.55, s * 0.3, 0], [-s * 0.32, -s * 0.05, 0], [0, -s * 0.18, 0], [s * 0.34, -s * 0.05, 0], [s * 0.55, s * 0.25, 0]], [s * 0.05, s * 0.17, s * 0.2, s * 0.17, s * 0.06], { c: 0xffc31a, c2: 0xfff06a, seg: 9 }), ball(s * 0.07, { c: 0x5a4020, at: [-s * 0.57, s * 0.33, 0] }), ball(s * 0.06, { c: 0x5a4020, at: [s * 0.57, s * 0.29, 0] }));
  else if (kind === 'melon') { a.push(ball(s * 0.6, { c: 0x2e9d3e, c2: 0x5dc94c, scale: [1, 0.92, 1] })); for (let i = 0; i < 8; i++) a.push(torus(s * 0.585, s * 0.04, { arc: PI, c: 0x146b34, rot: [0, 0, -PI / 2], seg: 14, seg2: 5 })), geo(a[a.length - 1], { rot: [0, i * PI / 4, 0], scale: [1, 0.92, 1] }); stalk(s * 0.52); }
  else if (kind === 'pineapple') { a.push(ball(s * 0.45, { c: 0xe08a1e, c2: 0xffc73a, scale: [0.9, 1.25, 0.9] })); for (let y = 0; y < 6; y++) for (let i = 0; i < 9; i++) { const v = (y - 2.5) / 3.1, r = Math.sqrt(1 - v * v), an = (i + (y % 2) / 2) * 0.698; a.push(geo(cone(s * 0.08, s * 0.1, { c: 0xffdb5e, rot: [PI / 2, 0, 0], seg: 4 }), { rot: [0, an, 0], at: [Math.sin(an) * r * s * 0.41, v * s * 0.56, Math.cos(an) * r * s * 0.41] })); } for (let i = 0; i < 12; i++) a.push(leaf(s * (i < 7 ? 0.5 : 0.62), s * 0.08, { c: COL.leafDark, c2: 0x8fd84e, lift: i < 7 ? 1 : 2.2, bend: i < 7 ? 0.4 : 0.1, at: [0, s * 0.5, 0], rot: [0, i * 0.9, 0], rows: 4 })); }
  else if (kind === 'berry') { for (let i = 0; i < 9; i++) { const y = i < 4 ? 0 : i < 8 ? 1 : 2, an = i * 1.57 + y * 0.8, q = y < 2 ? s * 0.23 : 0; a.push(ball(s * 0.24, { c: 0xc31f5c, c2: 0xff5f8e, at: [Math.sin(an) * q, s * (0.2 - y * 0.27), Math.cos(an) * q], seg: 10 })); } a.push(leaf(s * 0.4, s * 0.13, { at: [0, s * 0.38, 0], rot: [0, 0.6, 0] }), leaf(s * 0.4, s * 0.13, { at: [0, s * 0.38, 0], rot: [0, 3.4, 0] })); stalk(s * 0.36); }
  else if (kind === 'fig') { a.push(lathe([[0, -s * 0.4], [s * 0.3, -s * 0.32], [s * 0.4, -s * 0.05], [s * 0.26, s * 0.2], [s * 0.08, s * 0.42], [0, s * 0.45]], { c: 0x6a2a8c, c2: 0x9e6bd0, seg: 14 })); stalk(s * 0.4, 0.15); }
  else { a.push(ball(s * 0.45, { c: 0xff6a2e, c2: 0xffcf3a, scale: [0.95, 1.12, 0.9] })); stalk(s * 0.46); a.push(leaf(s * 0.5, s * 0.15, { at: [s * 0.03, s * 0.56, 0], rot: [0, 1, 0] })); }
  return mesh(a, { glossy: true, double: true });
}

// ---------------------------------------------------------------- water
const now = () => performance.now() / 1000;
/** water surface material on its own: c shallow, deep, foam amount 0-1, wave height, flow [x,z] m/s, edge = metres of foam round the rim of a w x d plane, alpha */
export function waterMat(o = {}) {
  const u = T.UniformsUtils.merge([T.UniformsLib.fog, { uTime: { value: 0 }, cA: { value: new T.Color(o.c === undefined ? 0x36d6d0 : o.c) }, cB: { value: new T.Color(o.deep === undefined ? 0x0a78a8 : o.deep) }, foam: { value: o.foam === undefined ? 0.5 : o.foam }, wave: { value: o.wave === undefined ? 0.05 : o.wave }, flow: { value: new T.Vector2(...(o.flow || [0.12, 0.2])) }, halfSize: { value: new T.Vector2((o.w || 1e4) / 2, (o.d || 1e4) / 2) }, edge: { value: o.edge || 0 }, alpha: { value: o.alpha === undefined ? 1 : o.alpha } }]);
  return new T.ShaderMaterial({ uniforms: u, fog: true, transparent: o.alpha !== undefined, vertexShader: `uniform float uTime, wave; varying vec3 vW; varying vec2 vL;
#include <fog_pars_vertex>
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vL = position.xz; w.y += wave * (sin(w.x*0.9 + uTime*1.5)*0.5 + sin(w.z*1.3 - uTime*1.1 + w.x*0.4)*0.5); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform float uTime, foam, edge, alpha; uniform vec3 cA, cB; uniform vec2 flow, halfSize; varying vec3 vW; varying vec2 vL;
#include <common>
#include <fog_pars_fragment>
vec2 h2(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3)))) * 43758.5); }
float cell(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 8.0, b = 8.0; for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec2 g = vec2(float(x),float(y)); vec2 o = h2(i+g); o = 0.5 + 0.42*sin(uTime*0.9 + 6.28*o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
void main(){ vec2 p = vW.xz - flow * uTime; p += 0.12*vec2(sin(p.y*3.0+uTime), cos(p.x*2.6-uTime*0.8)); vec3 V = normalize(cameraPosition - vW); float d = cell(p * vec2(0.75, 1.15)), d2 = cell(p * vec2(1.7, 2.6) + 7.3); float far = clamp(length(cameraPosition - vW) / 34.0, 0.0, 1.0);
 float brk = smoothstep(-0.35, 0.75, sin(p.x*1.1 + sin(p.y*0.9)*2.0) * sin(p.y*1.3 + sin(p.x*0.6)*2.0 + uTime*0.3)); float line = (1.0 - smoothstep(0.02, 0.05 + brk*0.09 + far*0.1, d)) * foam * (0.12 + 0.88*brk), glint = (1.0 - smoothstep(0.02, 0.09, d2)) * foam * 0.3; float big = 0.5 + 0.5*sin(p.x*0.35 + sin(p.y*0.5)*1.4 + uTime*0.2);
 float fres = pow(1.0 - max(0.0, V.y), 3.0); vec3 col = mix(cB, cA, clamp(0.2 + big*0.35 + fres*0.6 + smoothstep(0.0,0.6,d)*0.12, 0.0, 1.0)); col = mix(col, vec3(0.80, 1.0, 0.95), clamp(line*0.6 + glint, 0.0, 0.9) * (1.0 - far*0.5));
 float sp = sin(p.x*7.0 + sin(p.y*5.0 + uTime)*2.0) * sin(p.y*11.0 - uTime*2.0 + sin(p.x*3.0)); col += vec3(1.0, 0.97, 0.8) * smoothstep(0.93, 1.0, sp) * 0.8 * foam;
 if (edge > 0.0) { vec2 q = halfSize - abs(vL); float e = min(q.x, q.y) + 0.18*sin(vW.x*2.0 + uTime) + 0.12*sin(vW.z*3.1 - uTime*1.3); col = mix(col, vec3(0.93, 1.0, 0.98), 1.0 - smoothstep(edge*0.5, edge, e)); }
 gl_FragColor = vec4(col, alpha);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
}
export function water(o = {}) { const w = o.w || 20, d = o.d || 10, g = new T.PlaneGeometry(w, d, low ? 12 : Math.min(60, Math.ceil(w * 1.5)), low ? 8 : Math.min(40, Math.ceil(d * 1.5))); g.rotateX(-PI / 2); const m = new T.Mesh(g, waterMat(Object.assign({}, o, { w, d }))); m.userData.wave = o.wave === undefined ? 0.05 : o.wave; m.onBeforeRender = () => { m.material.uniforms.uTime.value = now(); }; return m; }
export function waveAt(m, x, z) { const t = now(); return m.position.y + m.userData.wave * (Math.sin(x * 0.9 + t * 1.5) * 0.5 + Math.sin(z * 1.3 - t * 1.1 + x * 0.4) * 0.5); }

// ---------------------------------------------------------------- effects
const shared = {}, once = (k, f) => { if (!shared[k]) { shared[k] = f(); shared[k].userData.shared = true; } return shared[k]; };
const G = { star: () => once('star', () => star(1, 0.35)), paper: () => once('paper', () => geo(new T.BoxGeometry(1, 0.62, 0.06))), chip: () => once('chip', () => blob(1, { seg: 6, rows: 4, bump: 0.5 })), heart: () => once('heart', () => { const p = []; for (let i = 0; i < 26; i++) { const t = (i / 26) * PI * 2; p.push([Math.pow(Math.sin(t), 3), (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]); } return slab(p, 0.3); }), ring: () => once('ring', () => geo(new T.RingGeometry(0.8, 1, 32), { rot: [-PI / 2, 0, 0] })) };
const card = () => once('card', () => geo(new T.PlaneGeometry(2, 2))), AX = new T.Vector3(1, 0, 0), U1 = new T.Vector3(), QD = new T.Quaternion(), SD = new T.Vector3();
/** n smooth round drops in one draw call, 2 triangles each; start hidden. o: c, glossy, matte, glow, rim, alpha. Place them with placeDrop */
export function droplets(n, o = {}) { const m = new T.InstancedMesh(card(), dropMat(o), n); m.frustumCulled = false; for (let i = 0; i < n; i++) placeDrop(m, i, SD.set(0, 0, 0), 0); return m; }
const dropMat = (o) => { const q = { drop: true, paint: 0 }; for (const k of ['glossy', 'matte', 'glow', 'rim', 'alpha']) if (o[k] !== undefined) q[k] = o[k]; return mat(o.c === undefined ? 0xffffff : o.c, q); };
/** drop i at pos with radius size, pulled out along velocity vel (Vector3, optional) by stretch (0 none, 0.5 water, 1 goo) */
export function placeDrop(m, i, pos, size, vel, stretch = 0.5) { const v = vel ? vel.length() : 0, k = Math.min(1.6, v * 0.16 * stretch); if (v > 1e-4) QD.setFromUnitVectors(AX, U1.copy(vel).divideScalar(v)); else QD.identity(); const w = size / Math.sqrt(1 + k); M4.compose(pos, QD, SD.set(size * (1 + k), w, w)); m.setMatrixAt(i, M4); m.instanceMatrix.needsUpdate = true; }
/** generic particles: make(i, rnd) → {p, v, s, c, g gravity, life, spin, drag, grow}. mark g.userData.shared = true if you reuse the geometry */
export function burst(world, g, material, n, make) {
  if (!world.on) return null; if (world.low) n = Math.ceil(n / 2); const m = new T.InstancedMesh(g, material, n), q = []; for (let i = 0; i < n; i++) { const a = Object.assign({ g: 9, life: 0.8, spin: 0, drag: 0, grow: 0, r: [Math.random() * 6, Math.random() * 6, Math.random() * 6] }, make(i, Math.random)); q.push(a); if (a.c !== undefined) m.setColorAt(i, new T.Color(a.c)); } m.frustumCulled = false; world.add(m); let t = 0; const o = {};
  const draw = (dt) => { let live = false; for (let i = 0; i < n; i++) { const a = q[i], k = t / a.life; if (k < 1) { live = true; a.v.y -= a.g * dt; if (a.drag) a.v.multiplyScalar(Math.exp(-a.drag * dt)); a.p.addScaledVector(a.v, dt); if (a.sway) a.p.x += Math.sin(t * 5 + i) * a.sway * dt; } o.at = a.p; o.rot = a.face ? [0, 0, a.r[2] + t * a.spin] : [a.r[0] + t * a.spin, a.r[1] + t * a.spin * 0.7, a.r[2]]; o.scale = k >= 1 ? 0 : a.grow ? a.s * (1 + a.grow * k) * Math.min(1, (1 - k) * 2.2) : a.s * Math.min(1, k * 12 + 0.3) * Math.min(1, (1 - k) * 3); if (g === shared.card) placeDrop(m, i, a.p, o.scale, a.v, a.pull || 0); else place(m, i, o); } return live; };
  draw(0); const stop = world.tick((dt) => { t += dt; if (!draw(dt)) { stop(); world.remove(m); m.dispose(); } }); return m;
}
const dir = (R, up, out) => { const a = R() * PI * 2, o = out * (0.5 + R() * 0.5); return new T.Vector3(Math.sin(a) * o, up * (0.6 + R() * 0.4), Math.cos(a) * o); };
export function puff(world, pos, color = 0xf2dfb4, o = {}) { const s = o.size || 1; return burst(world, card(), dropMat({ matte: true, rim: 0.1, glow: 0.12 }), o.n || 9, (i, R) => { const v = dir(R, 1.1 * s, 1.9 * s); return { p: V(pos).add(new T.Vector3(v.x * 0.06, 0.06, v.z * 0.06)), v, s: s * (0.09 + R() * 0.09), c: new T.Color(color).multiplyScalar(0.88 + R() * 0.12), g: -0.3, drag: 3.5, grow: 1.1, life: 0.45 + R() * 0.3 }; }); }
export function ripple(world, pos, o = {}) { if (!world.on) return null; const m = new T.Mesh(G.ring(), new T.MeshBasicMaterial({ color: o.c === undefined ? 0xf0fffb : o.c, transparent: true, depthWrite: false })); m.position.copy(V(pos)); m.position.y += 0.03; m.scale.setScalar(0.01); world.add(m); let t = 0; const life = o.life || 0.8, stop = world.tick((dt) => { t += dt; const k = Math.min(1, t / life); m.scale.setScalar((o.size || 1) * (0.25 + 1.1 * Math.sqrt(k))); m.material.opacity = 0.9 * (1 - k); if (k >= 1) { stop(); world.remove(m); m.material.dispose(); } }); return m; }
export function splash(world, pos, o = {}) { const s = o.size || 1, q = Math.sqrt(s); ripple(world, pos, { size: s * 0.9 }); return burst(world, card(), dropMat({ glossy: true, glow: 0.2 }), o.n || 24, (i, R) => ({ pull: 0.6, p: V(pos), v: dir(R, (3.4 + 1.8 * R()) * q, (i % 3 ? 1.5 : 0.5) * q), s: s * (0.05 + R() * 0.09), c: i % 3 ? (o.c === undefined ? 0x8feaf2 : o.c) : 0xffffff, g: 10, life: 0.65 + R() * 0.35 })); }
export function stars(world, pos, o = {}) { const s = o.size || 1, n = o.n || 10; return burst(world, G.star(), mat(0xffffff, { glossy: true, glow: 0.45 }), n, (i, R) => { const a = (i / n) * PI * 2; return { p: V(pos), v: new T.Vector3(Math.cos(a) * 2.6, Math.sin(a) * 2.6 + 1, 0.8 * R()).multiplyScalar(s * (0.7 + R() * 0.5)), s: s * (0.1 + R() * 0.07), c: o.c === undefined ? [0xffd12e, 0xfff0a0, 0xffa51e][i % 3] : o.c, g: 3, drag: 2, spin: 4, face: true, life: 0.7 + R() * 0.3 }; }); }
export function floaters(world, pos, g, o = {}) { g.userData.shared = true; return burst(world, g, mat(0xffffff, { glossy: true, glow: 0.3 }), o.n || 6, (i, R) => ({ p: V(pos).add(new T.Vector3((R() - 0.5) * 0.7, R() * 0.2, 0.1)), v: new T.Vector3((R() - 0.5) * 0.5, 0.9 + R() * 0.6, 0), s: (o.size || 0.12) * (0.7 + R() * 0.5), c: o.c, g: -0.2, r: [0, 0, 0], face: true, sway: 0.6, life: 0.9 + R() * 0.6 })); }
export function hearts(world, pos, o = {}) { return floaters(world, pos, G.heart(), { n: o.n || 6, c: o.c === undefined ? 0xff5f8e : o.c, size: (o.size || 1) * 0.11 }); }
export function chips(world, pos, o = {}) { const s = o.size || 1; return burst(world, G.chip(), mat(0xffffff, { matte: true }), o.n || 14, (i, R) => ({ p: V(pos), v: dir(R, 4 * s, 2 * s), s: s * (0.04 + R() * 0.06), c: new T.Color(o.c === undefined ? COL.bark : o.c).multiplyScalar(0.75 + R() * 0.5), g: 11, spin: 9, life: 0.7 + R() * 0.3 })); }
export function confetti(world, pos, o = {}) { const cs = o.colors || [0xff5f6d, 0xffd12e, 0x3fd1ff, 0x6fdc4b, 0xb06bff, 0xffffff], k = o.power || 1; return burst(world, G.paper(), mat(0xffffff, { double: true, glow: 0.25 }), o.n || 70, (i, R) => ({ p: V(pos), v: dir(R, 6.5 * k, 2.6 * k), s: 0.07 + R() * 0.06, c: cs[i % cs.length], g: 3.4, drag: 1.5, spin: 5 + R() * 6, sway: 0.7, life: 2 + R() * 1.2 })); }
/** steady stream of bubbles from a w x d patch, rising h metres. rate per second, can be changed at any time */
export function bubbles(world, pos, o = {}) {
  const e = { pos: V(pos), rate: o.rate === undefined ? 8 : o.rate, stop() {} }; if (!world.on) return e; const n = 40, m = new T.InstancedMesh(card(), dropMat({ c: o.c === undefined ? 0xd8fbff : o.c, glossy: true, alpha: 0.6, rim: 1.4, glow: 0.1 }), n), q = Array.from({ length: n }, () => ({ k: 9 })), h = o.h || 1.4, z = { at: new T.Vector3(), scale: 0 }; m.frustumCulled = false; for (let i = 0; i < n; i++) place(m, i, z); world.add(m); let due = 0;
  const st = world.tick((dt, t) => { due = Math.min(4, due + dt * e.rate); for (let i = 0; i < n; i++) { const a = q[i]; if (a.k > 1 && due >= 1) { due--; a.k = 0; a.p = e.pos.clone().add(new T.Vector3((Math.random() - 0.5) * (o.w || 0.5), 0, (Math.random() - 0.5) * (o.d || 0.3))); a.s = (o.size || 1) * (0.04 + Math.random() * 0.08); a.l = 0.8 + Math.random() * 0.8; } if (a.k <= 1) { a.k += dt / a.l; z.at.copy(a.p); z.at.y += a.k * h; z.at.x += Math.sin(t * 4 + i) * 0.05; z.scale = a.k > 1 ? 0 : a.s * Math.min(1, a.k * 5) * (a.k > 0.93 ? 1.35 : 1); } else z.scale = 0; place(m, i, z); } });
  e.stop = () => { st(); world.remove(m); m.dispose(); }; return e;
}
