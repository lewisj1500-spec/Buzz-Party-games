// What the studio people are made of: one material for everybody. Cloth, knit, leather, sequins, hair and skin come from small tiles drawn in code
// (relief, shade and roughness) and laid on by position, so nothing needs unwrapping. Details are toy-sized: a stitch has to survive a sofa's distance.
import * as T from '../vendor/three.js';
// weak TVs (?gfx=low, or a smart TV's own browser) keep shape, face and colours and drop the fine detail; same test as tribe.js
const q0 = typeof location === 'undefined' ? '' : location.search, gfx = (/[?&]gfx=(\w+)/.exec(q0) || [])[1], tv = typeof navigator !== 'undefined' && /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast|Android|iPhone|iPad/i.test(navigator.userAgent);
export const LOW = gfx === 'low' || (gfx !== 'high' && tv);

const N = 256, fr = (x) => x - Math.floor(x), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const rnd = (i, j, s = 0) => fr(Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453);
/** smooth noise that repeats after p cells */
const noise = (u, v, p, s = 0, pv = p) => { const x = u * p, y = v * pv, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b), g = (m, n) => rnd(((m % p) + p) % p, ((n % pv) + pv) % pv, s); return (g(i, j) * (1 - A) + g(i + 1, j) * A) * (1 - B) + (g(i, j + 1) * (1 - A) + g(i + 1, j + 1) * A) * B; };
/** nearest points: [distance, second distance, cell number], in cells */
const cells = (u, v, p, s, jit = 0.8) => { const x = u * p, y = v * p, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0; for (let m = -1; m < 2; m++) for (let n = -1; n < 2; n++) { const c = ((i + m) % p + p) % p, d = ((j + n) % p + p) % p, dx = i + m + 0.5 + (rnd(c, d, s) - 0.5) * jit - x, dy = j + n + 0.5 + (rnd(c, d, s + 9) - 0.5) * jit - y, q = Math.hypot(dx, dy); if (q < a) { b = a; a = q; id = c * p + d; } else if (q < b) b = q; } return [a, b, id]; };
// each tile: h(u, v) relief, k how steep, a(u, v, h) shade around 1, r(u, v, h) roughness added, t(u, v) an extra tilt
const TILES = {
  cotton: { k: 1.1, h: (u, v) => { const a = Math.sin((u * 14 + v * 14) * 6.2832), n = noise(u, v, 40, 3); return a * 0.1 + n * 0.5; }, a: (u, v, h) => 0.94 + 0.12 * noise(u, v, 5, 1) + 0.02 * h, r: () => 0 },
  knit: { k: 5, h: (u, v) => { const x = u * 8, c = fr(x), s = c < 0.5 ? c * 2 : 2 - c * 2, y = fr(v * 9 + s * 0.85), e = Math.abs(s - 0.52) / 0.5, w = Math.abs(y - 0.5) / 0.5; return Math.sqrt(Math.max(0, 1 - e * e * 0.92)) * Math.sqrt(Math.max(0, 1 - w * w * 0.9)) + 0.12 * noise(u, v, 64, 5); }, a: (u, v, h) => 0.62 + 0.46 * h, r: () => 0 },
  leather: { k: 3, h: (u, v) => { const [a, b] = cells(u, v, 13, 2); return sm(0, 0.3, b - a) * (0.75 + 0.25 * noise(u, v, 13, 8)) + 0.12 * noise(u, v, 50, 4); }, a: (u, v, h) => 0.82 + 0.2 * h, r: (u, v, h) => 0.2 * (1 - h) },
  sequin: { k: 2.2, h: (u, v) => disc(u, v)[0], a: (u, v) => { const [h, id] = disc(u, v); return (0.72 + 0.5 * rnd(id, 3)) * (0.55 + 0.5 * sm(0.02, 0.3, h)); }, r: () => 0, t: (u, v) => { const id = disc(u, v)[1]; return [(rnd(id, 1) - 0.5) * 1.5, (rnd(id, 2) - 0.4) * 1.5]; } },
  felt: { k: 1.6, h: (u, v) => 0.5 * noise(u, v, 30, 1) + 0.35 * noise(u, v, 60, 2) + 0.3 * noise(u, v, 9, 3), a: (u, v, h) => 0.86 + 0.24 * h, r: () => 0 },
  hair: { k: 2.6, h: (u, v) => { const w = u + 0.012 * Math.sin(v * 6.2832); return 0.6 * noise(w, v, 12, 1, 2) + 0.4 * noise(w, v, 34, 2, 3) + 0.25 * noise(w, v, 70, 3, 4); }, a: (u, v, h) => 0.62 + 0.62 * h, r: (u, v, h) => 0.12 * (0.6 - h) },
  curl: { k: 2.4, h: (u, v) => { let h = 0; for (let s = 0; s < 4; s++) { const a = s * 0.785 + 0.3, p = s % 2 ? 1 : -1, n = noise(u, v, 7, 30 + s), w = Math.sin(((u * (s < 2 ? 9 : 5) + v * p * (s < 2 ? 5 : 9)) + 1.5 * n) * 6.2832 + a), m = noise(u, v, 9, 40 + s); h = Math.max(h, (0.5 + 0.5 * w) * m * 1.5); } return h + 0.2 * noise(u, v, 60, 3); }, a: (u, v, h) => 0.42 + 0.75 * h, r: () => 0 },
  coil: { k: 1.6, h: (u, v) => coil(u, v), a: (u, v, h) => 2 * h, r: () => 0 },
  fold: { k: 13, h: (u, v) => { const w = v + 0.05 * Math.sin((u * 2 + 0.1) * 6.2832) + 0.07 * noise(u, v, 4, 2), a = Math.pow(0.5 + 0.5 * Math.sin((w * 4) * 6.2832), 1.6), g = sm(0.25, 0.75, noise(u, v, 3, 7, 4)), b = Math.pow(0.5 + 0.5 * Math.sin((v * 5 - u * 3 + 0.12 * Math.sin(u * 6.2832)) * 6.2832), 2); return a * g + b * (1 - g) * 0.7; }, a: (u, v, h) => 0.8 + 0.34 * h, r: () => 0 },
  skin: { k: 0.5, h: (u, v) => 0.5 * noise(u, v, 60, 1) + 0.1 * noise(u, v, 12, 5), a: (u, v) => 0.98 + 0.04 * noise(u, v, 6, 2), r: (u, v) => 0.02 * (noise(u, v, 40, 3) - 0.5) },
  satin: { k: 0.35, h: (u, v) => noise(u, v, 4, 1, 60), a: (u, v) => 0.95 + 0.1 * noise(u, v, 3, 4, 70), r: (u, v) => 0.08 * noise(u, v, 4, 6, 50) },
  cord: { k: 4, h: (u, v) => Math.pow(Math.abs(Math.sin(u * 9 * Math.PI)), 0.7) + 0.12 * noise(u, v, 50, 3), a: (u, v, h) => 0.66 + 0.4 * h, r: () => 0 },
  straw: { k: 3, h: (u, v) => { const x = u * 9, y = v * 9, o = (Math.floor(x) + Math.floor(y)) % 2, a = fr(o ? x : y); return Math.sqrt(Math.max(0, 1 - Math.pow(a * 2 - 1, 2))) * 0.9 + 0.2 * noise(u, v, 60, 2); }, a: (u, v, h) => 0.7 + 0.4 * h, r: () => 0 },
};
/** small springs of hair standing close together: each a spiral that rises to its middle */
function coil(u, v) { let h = 0; for (let s = 0; s < 2; s++) { const p = 9, x = u * p + s * 0.5, y = v * p + s * 0.5; for (let m = -1; m < 2; m++) for (let n = -1; n < 2; n++) { const i = Math.floor(x) + m, j = Math.floor(y) + n, c = ((i % p) + p) % p, d = ((j % p) + p) % p, dx = i + 0.5 + (rnd(c, d, s) - 0.5) * 0.7 - x, dy = j + 0.5 + (rnd(c, d, s + 4) - 0.5) * 0.7 - y, q = Math.hypot(dx, dy) / 0.62; if (q >= 1) continue; const tall = 0.62 + 0.38 * rnd(c, d, s + 7), w = 0.5 + 0.5 * Math.cos(q * 15 - Math.atan2(dy, dx) * (rnd(c, d, 3) > 0.5 ? 1 : -1) + rnd(c, d, 5) * 6); h = Math.max(h, tall * (1 - q * q) * (0.62 + 0.38 * w)); } } return h; }
/** overlapping discs, like fish scales: [height, number] */
function disc(u, v) { const p = 9, x = u * p, y = v * p * 1.0, R = 0.68; let best = -1, id = 0; const j0 = Math.floor(y); for (let j = j0 + 1; j >= j0 - 1; j--) { const o = ((j % 2) + 2) % 2 ? 0.5 : 0, i0 = Math.round(x - o); for (let i = i0 - 1; i <= i0 + 1; i++) { const d = Math.hypot(x - o - i, y - j - 0.2); if (d < R) { best = 0.25 * (1 - Math.pow(d / R, 6)) + 0.1 * (1 - d); return [best, (((i % p) + p) % p) * 16 + (((j % p) + p) % p)]; } } } return [0, id]; }
const NAMES = Object.keys(TILES); export const LAYER = {}; NAMES.forEach((n, i) => { LAYER[n] = i + 1; });
let TEX = null;
function tiles() { if (!TEX) for (const step of paint()) void step; return TEX; }
/** draws the tiles a little at a time, so that the picture never waits for them. Without it they are drawn at first use */
export async function readyTiles(breathe) { if (LOW || TEX) return; for (const step of paint()) { void step; await breathe(); if (TEX) return; } }
function* paint() {
  const D = new Uint8Array(N * N * 4 * NAMES.length), H = new Float32Array(N * N); let o = 0;
  for (const n of NAMES) {
    const t = TILES[n]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { H[j * N + i] = t.h(i / N, j / N); if (i === N - 1 && j % 32 === 31) yield; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (!i && j % 32 === 31) yield;
      const u = i / N, v = j / N, g = (a, b) => H[((j + b + N) % N) * N + ((i + a + N) % N)], c = t.t ? t.t(u, v) : [0, 0], x = (g(-1, 0) - g(1, 0)) * t.k + c[0], y = (g(0, -1) - g(0, 1)) * t.k + c[1], h = H[j * N + i];
      D[o++] = cl(128 + 64 * x, 0, 255); D[o++] = cl(128 + 64 * y, 0, 255); D[o++] = cl(128 * t.a(u, v, h), 0, 255); D[o++] = cl(128 + 255 * t.r(u, v, h), 0, 255);
    }
  }
  TEX = new T.DataArrayTexture(D, N, N, NAMES.length); TEX.wrapS = TEX.wrapT = T.RepeatWrapping; TEX.magFilter = T.LinearFilter; TEX.minFilter = T.LinearMipmapLinearFilter; TEX.generateMipmaps = true; TEX.anisotropy = 4; TEX.needsUpdate = true;
}

let MAT = null;
/** vertex data beyond the usual: surf = roughness, metalness, glow. col2 + pat.x = second colour with a sharp edge. pat.y = distance to a stitched seam. pat.z = 0 tile by position, 1 tile by uv (hair), 2 eyeball.
    stuff = tile number, tiles per metre, relief, creases */
export function peopleMaterial() {
  if (MAT) return MAT; const m = (MAT = new T.MeshStandardMaterial({ vertexColors: true })); m.userData.shared = true; m.defines = LOW ? {} : { FINE: 1 };
  const V = 'varying vec3 vSurf; varying vec3 vCol2; varying vec3 vPat; varying vec3 vBind; varying vec4 vStuff; varying vec2 vTile;\n#ifdef FINE\nvarying vec3 vBN; varying mat3 vAx;\n#endif\n';
  m.onBeforeCompile = (s) => {
    if (!LOW) s.uniforms.uTiles = { value: tiles() };
    s.vertexShader = 'attribute vec3 surf; attribute vec3 col2; attribute vec3 pat; attribute vec4 stuff;\n' + V + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = surf; vCol2 = col2; vPat = pat; vBind = position; vStuff = stuff; vTile = uv;\n#ifdef FINE\nvBN = normal; vAx = normalMatrix * mat3(skinMatrix); vAx = mat3(normalize(vAx[0]), normalize(vAx[1]), normalize(vAx[2]));\n#endif');
    s.fragmentShader = V + `#ifdef FINE
uniform sampler2DArray uTiles;
#endif
vec3 dN = vec3(0.); vec3 vT = vec3(0.); float dR = 0.; vec2 eyeUv = vec2(9.);
float h1(float x){ return fract(sin(x * 91.7) * 4375.5); }
float n1(float x, float p){ float i = floor(x), f = fract(x); return mix(h1(mod(i, p)), h1(mod(i + 1., p)), f * f * (3. - 2. * f)); }
mat3 frame(vec3 n, vec3 p, vec2 uv){ vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(uv), d = dFdy(uv); vec3 q = cross(b, n), r = cross(n, a); vec3 t = q * c.x + r * d.x, u = q * c.y + r * d.y; float l = max(dot(t, t), dot(u, u)); float k = l > 0. ? inversesqrt(l) : 0.; return mat3(t * k, u * k, n); }
` + s.fragmentShader
      .replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace(/float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);\s*vec3 irradiance = dotNL \* directLight\.color;/, `float raw = dot( geometryNormal, directLight.direction ), dotNL = saturate( raw );
	vec3 irradiance = dotNL * directLight.color; if (vSurf.z < 0.) { vec3 wr = vec3(.42, .16, .09); irradiance = pow(saturate((raw + wr) / (1. + wr)), vec3(1.25)) * directLight.color; }`).replace('reflectedLight.directSpecular += irradiance *', 'reflectedLight.directSpecular += dotNL * directLight.color *'))
      .replace('#include <color_fragment>', `#include <color_fragment>
if (vSurf.z < 0.) diffuseColor.rgb *= mix(vec3(1.), diffuseColor.rgb * vec3(.98, .98, .9) + .05, .6 * smoothstep(.12, .6, diffuseColor.g));
{ float w = max(fwidth(vPat.x), .0005); diffuseColor.rgb = mix(diffuseColor.rgb, vCol2, vPat.z > 1.5 ? 0. : smoothstep(-w, w, vPat.x)); }
#ifdef FINE
{ float L = floor(vStuff.x + .5) - 1.; vec3 P = vBind * vStuff.y, w = pow(abs(normalize(vBN)), vec3(5.)); w /= w.x + w.y + w.z; vec4 c;
  if (vPat.z > 2.5) { vec4 a = texture(uTiles, vec3(P.zy, L)), b = texture(uTiles, vec3(P.xz, L)); c = texture(uTiles, vec3(P.xy, L)); float h = a.z * w.x + b.z * w.y + c.z * w.z; if (h < vStuff.w) discard; a = a * 2. - 1.; b = b * 2. - 1.; c = c * 2. - 1.; dN = (vec3(0., a.y, a.x) * w.x + vec3(b.x, 0., b.y) * w.y + vec3(c.xy, 0.) * w.z) * vStuff.z; diffuseColor.rgb = mix(diffuseColor.rgb * mix(.5, .85, dot(diffuseColor.rgb, vec3(.333))), vCol2, vStuff.w * .75) * (.55 + .75 * h); }
  else if (vPat.z > .5 && vPat.z < 1.5) { c = texture(uTiles, vec3(vTile, max(L, 0.))) * 2. - 1.; vT = c.xyz; if (L >= 0.) { diffuseColor.rgb *= 1. + c.z; dR = c.w; } }
  else if (vPat.z < .5) { vec4 a = texture(uTiles, vec3(P.zy, max(L, 0.))) * 2. - 1., b = texture(uTiles, vec3(P.xz, max(L, 0.))) * 2. - 1.; c = texture(uTiles, vec3(P.xy, max(L, 0.))) * 2. - 1.;
    if (L >= 0.) { dN = (vec3(0., a.y, a.x) * w.x + vec3(b.x, 0., b.y) * w.y + vec3(c.xy, 0.) * w.z) * vStuff.z; vec4 q = a * w.x + b * w.y + c * w.z; diffuseColor.rgb *= 1. + q.z * min(1., vStuff.z); dR = q.w; }
    if (vStuff.w > .002) { P = vBind * 2.6; const float FO = ${LAYER.fold - 1}.; vec4 e = texture(uTiles, vec3(P.zy, FO)) * 2. - 1., g = texture(uTiles, vec3(P.xy + .37, FO)) * 2. - 1.; float t = w.x / (w.x + w.z + .001); dN += (vec3(0., e.y, e.x) * t + vec3(g.xy, 0.) * (1. - t)) * vStuff.w * (1. - w.y * .8); diffuseColor.rgb *= 1. + mix(g.z, e.z, t) * vStuff.w * .7; } }
  float sd = abs(vPat.y); if (sd < .03) { float px = fwidth(vPat.y), g = 1. - smoothstep(.0025, .0025 + px + .002, sd); diffuseColor.rgb *= 1. - .5 * g; float al = fract(dot(vBind, vec3(31., 43., 37.))), st = (1. - smoothstep(.0022, .0022 + px, abs(sd - .012))) * smoothstep(.2, .3, al) * (1. - smoothstep(.78, .88, al)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.35 + .14, st * .85); } }
#endif`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nif (vPat.z > .1 && vPat.z < .4 && vPat.x > 0.) { material.specularColor = vec3(0.); material.specularF90 = 0.; }\nif (vPat.z > 1.5 && vPat.z < 2.5) { material.specularColor *= .3; material.specularF90 = .3; }')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vSurf.x + dR, .03, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 hairT = vec3(0.);
if (vPat.z > .5 && vPat.z < 2.5) { mat3 F = frame(normal, -vViewPosition, vTile);
  if (vPat.z > 1.5) { // an eye: the iris sits behind the clear front, so it shifts as you look round it
    vec3 vd = normalize(vViewPosition); vec2 e = vTile; float r0 = length(e); e -= vec2(dot(vd, F[0]), dot(vd, F[1])) / max(.35, dot(vd, normal)) * .16 * (1. - smoothstep(.7, 1.15, r0)); float r = length(e), px = fwidth(r0) + .01, an = atan(e.y, e.x) / 6.2832 + .5;
    vec3 ir = diffuseColor.rgb, wh = vCol2 * mix(vec3(1.), vec3(.93, .74, .74), smoothstep(1.3, 2.5, r0)); float fib = n1(an * 46., 46.) * .6 + n1(an * 90. + r * 2., 90.) * .4;
    ir *= mix(.55, 1.45, smoothstep(.3, .75, r) * fib + .15); ir += ir * 1.5 * smoothstep(.25, -.75, e.y) * smoothstep(.35, .7, r); ir *= 1. - .78 * smoothstep(.72, 1., r); ir = mix(ir, vec3(.012, .006, .02), 1. - smoothstep(vStuff.w - px, vStuff.w + px + .03, r));
    diffuseColor.rgb = mix(ir, wh, smoothstep(1. - px, 1. + px, r0)); diffuseColor.rgb *= 1. - .3 * smoothstep(.15, .85, normal.y); }
  else { hairT = F[0]; normal = normalize(normal + (F[0] * vT.x + F[1] * vT.y) * vStuff.z); } }
#ifdef FINE
else normal = normalize(normal + vAx * dN * faceDirection);
#endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 vd = normalize(vViewPosition); float g = max(vSurf.z, 0.), cloth = smoothstep(.85, .93, vSurf.x); const vec3 KEY = vec3(-.38, .62, .69);
  if (vPat.z > 1.5 && vPat.z < 2.5) { vec3 rf = reflect(-vd, normal); float a = smoothstep(.965, .975, dot(rf, normalize(vec3(-.42, .62, .66)))), b = smoothstep(.988, .993, dot(rf, normalize(vec3(.4, -.3, .87)))); totalEmissiveRadiance += diffuseColor.rgb * .16 + vec3(1.) * a * 1.1 + vec3(.8, .9, 1.) * b * .5; g = 0.; }
  else if (g > 1.5) { float a = pow(max(dot(normal, normalize(vec3(-.25, .6, .75))), 0.), 24.), b = pow(max(dot(normal, normalize(vec3(.6, .35, .7))), 0.), 40.); totalEmissiveRadiance += diffuseColor.rgb * (a + b * .6) * .7 + vec3(1., .95, .85) * (pow(a, 4.) + pow(b, 3.)) * .7; g = 0.; }
  else if (vPat.z > .5 && vPat.z < 2.5) { vec3 h = normalize(vd + KEY); float d = dot(hairT, h) + vT.x * .1; totalEmissiveRadiance += (diffuseColor.rgb * .9 + .05) * pow(max(0., 1. - d * d), 26.) * max(0., dot(normal, h)) * .55; }
  float rim = (1. - .45 * cloth) * pow(1. - clamp(dot(normal, vd), 0., 1.), 3.) * (.35 + .65 * clamp(normal.y * .7 + .5, 0., 1.));
  vec3 rc = vSurf.z < 0. ? diffuseColor.rgb * vec3(.95, .5, .4) + .03 : diffuseColor.rgb * .55 + .05;
  if (vPat.z > .1 && vPat.z < .4 && vPat.x > 0.) rim = 0.;
  totalEmissiveRadiance += diffuseColor.rgb * g + rc * rim; if (vSurf.z < 0.) totalEmissiveRadiance += diffuseColor.rgb * diffuseColor.rgb * vec3(.1, .045, .035); }`);
  };
  return m;
}
