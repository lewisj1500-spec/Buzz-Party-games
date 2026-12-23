// What the monkeys are made of: one mesh (tools/blender/monkey_make.py), one material. Where bare skin ends and fur begins is a distance on every corner of the mesh,
// so the line between them stays sharp at any size and any player colour, without a single picture.
import * as T from '../vendor/three.js';
const DATA = {}, wait = {};
/** the file of one of the five */
export function fetchMonkey(k = 0) {
  return wait[k] || (wait[k] = fetch('assets/models/monkey-' + k + '.bin').then((r) => { if (!r.ok) throw new Error('monkey.bin ' + r.status); return r.arrayBuffer(); }).then((b) => (DATA[k] = unpack(b)), (e) => { wait[k] = null; throw e; }));
}
export const monkeyData = (k) => DATA[k];
function unpack(buf) {
  const hl = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), n = h.n, g = new T.BufferGeometry(); let o = 4 + hl;
  const take = (C, k) => { const a = new C(buf, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a; };
  const p = take(Int16Array, n * 3), l = take(Int16Array, n * 3), ix = take(Uint16Array, h.t * 3), nn = take(Int8Array, n * 3), a = take(Uint8Array, n * 3), j = take(Uint8Array, n * 4), w = take(Uint8Array, n * 4), P = new Float32Array(n * 3), Lo = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { P[i] = p[i] / 20000; Lo[i] = l[i] / 20000; }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aLocal', new T.BufferAttribute(Lo, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nn).map((x) => x / 127), 3)); g.setAttribute('aKind', new T.BufferAttribute(new Float32Array(a), 3)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(j), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Float32Array(w).map((x) => x / 255), 4)); g.setIndex(new T.BufferAttribute(ix, 1));
  return { h, g };
}
/** u: { uFur, uIris (Color), uPupil } shared by the caller, so moods can change them */
export function monkeyMat(u) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec3 aKind; attribute vec3 aLocal; varying vec3 vK; varying vec3 vL; varying vec3 vO; uniform vec4 uMouth;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 vK = vec3(aKind.x / 2550.0 - 0.05, aKind.y / 255.0, aKind.z); vL = aLocal; vO = position;
      { int kd = int(aKind.z + 0.5); if (kd == 0 || kd == 2) { vec2 h = kd == 0 ? aLocal.yz : aLocal.yz; float x = position.x, l = 0.07 + 3.0 * min(x * x, 0.02), q = (h.x - l) / (h.x > l ? 0.055 : 0.075), f = exp(-q * q) * smoothstep(-0.03, 0.06, h.y); if (kd == 0 && (h.x < -0.13 || abs(x) > 0.21)) f = 0.0;
        transformed.y += (uMouth.x * 3.0 * min(x * x, 0.02) + uMouth.z * x) * f; transformed.x *= 1.0 - uMouth.y * f; transformed.z += uMouth.y * 0.05 * f * smoothstep(0.12, 0.0, abs(x)); } }`);
    let f = `uniform vec3 uFur, uIris, uSkin; uniform float uPupil, uLift; varying vec3 vK; varying vec3 vL; varying vec3 vO; float gloss, bare, hush = 0.0;
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float strokes(vec3 p) { float s = sign(p.x), a = smoothstep(0.1, 0.2, abs(p.x)) * step(0.45, p.y) * step(p.y, 0.86) * 1.12; vec2 q = mat2(cos(a), s * sin(a), -s * sin(a), cos(a)) * p.xy; return vn(vec3(q.x * 95.0, q.y * 15.0, p.z * 95.0)) * 0.6 + vn(vec3(q.x * 38.0, q.y * 7.0, p.z * 38.0)) * 0.4; }
` + s.fragmentShader;
    f = f.replace('#include <map_fragment>', `
      int kind = int(vK.z + 0.5); float ao = vK.y, w = max(fwidth(vK.x), 0.0012), k = smoothstep(-w, w, vK.x); vec3 skin = uSkin, c; gloss = 0.62; bare = k;
      if (kind == 0) {
        float rim = length((vec3(abs(vO.x), vL.y, vL.z) - vec3(0.0835, 0.302, 0.118)) / vec3(0.077, 0.096, 0.07)); if (rim < 1.05) discard; // a clean edge round the eyes
        vec3 fur = uFur; float dn = clamp(ao, 0.0, 1.0); fur = mix(fur * fur * 0.55 + fur * 0.12, fur, smoothstep(0.15, 0.95, dn)); fur *= mix(0.62, 1.0, smoothstep(0.0, 0.016, -vK.x));
        vec3 sk = skin * mix(vec3(0.7, 0.52, 0.47), vec3(1.0), smoothstep(0.0, 0.75, dn)); sk *= mix(vec3(0.84, 0.7, 0.66), vec3(1.0), smoothstep(0.0, 0.018, vK.x));
        { vec3 q = vO - vec3(sign(vO.x) * 0.118, 0.0, 0.0); float head = step(-0.13, vL.y) * step(0.03, vL.z), rosy = head * exp(-(q.x * q.x + (vL.y - 0.165) * (vL.y - 0.165)) / 0.0016); sk = mix(sk, sk * vec3(1.02, 0.6, 0.58), rosy * 0.7); sk *= 1.0 + 0.1 * head * smoothstep(0.1, 0.2, vL.z); }
        sk *= mix(vec3(0.42, 0.24, 0.2), vec3(1.0), smoothstep(1.05, 1.13, rim)); { vec2 nv = vO.xy - vec2(0.0, 0.53); sk *= mix(vec3(0.45, 0.32, 0.28), vec3(1.0), max(step(vO.z, 0.05), smoothstep(0.005, 0.011, length(nv * vec2(1.25, 1.0))))); }
        fur *= 0.86 + 0.3 * strokes(vO) ; c = mix(fur, sk, k); gloss = mix(0.74, 0.58, k); float in_ = smoothstep(-0.002, 0.005, vL.x); c = mix(c, vec3(0.62, 0.16, 0.13), smoothstep(-0.008, 0.0, vL.x) * 0.35 * smoothstep(0.02, 0.06, vL.z)); c = mix(c, vec3(0.16, 0.012, 0.02), in_); hush = in_;
      } else if (kind == 1) {
        vec3 d = normalize(vL); float a = acos(clamp(d.z, -1.0, 1.0)), e = max(fwidth(a), 0.01), ir = 0.62, pu = 0.37 * uPupil; c = vec3(0.93, 0.93, 0.9) * mix(0.55, 1.0, smoothstep(1.7, 0.9, a));
        vec3 iris = mix(uIris * 1.5, uIris * 0.32, smoothstep(pu, ir, a)); iris *= 0.75 + 0.75 * smoothstep(0.1, -0.7, d.y); c = mix(c, iris, smoothstep(e, -e, a - ir)); c = mix(c, uIris * 0.08, smoothstep(e, -e, abs(a - ir) - 0.035)); c = mix(c, vec3(0.006), smoothstep(e, -e, a - pu)); gloss = 0.09;
      } else if (kind == 2) { c = vec3(0.92, 0.89, 0.8); gloss = 0.22; float t = abs(fract(vL.x / 0.034) - 0.5) ; c *= mix(0.8, 1.0, smoothstep(0.5, 0.44, t)); c *= mix(0.65, 1.0, smoothstep(0.1, 0.17, vL.z)); }
      else if (kind == 3) { c = vec3(0.8, 0.19, 0.2) * mix(0.35, 1.0, smoothstep(0.0, 0.12, vL.z)) * mix(0.7, 1.0, smoothstep(0.0, 0.012, abs(vL.x))); gloss = 0.28; }
      else if (kind == 4) { c = vec3(0.3, 0.115, 0.075); gloss = 0.3; }
      else if (kind == 5) { c = skin * mix(0.86, 1.02, smoothstep(0.55, 0.0, vL.x)); c *= mix(1.0, 0.45, smoothstep(0.93, 0.995, vL.x)); gloss = 0.46; }
      else { c = uFur * uFur * 0.5 + uFur * 0.16; gloss = 0.6; }
      diffuseColor.rgb = c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gloss;');
    f = f.replace('#include <opaque_fragment>', `
      { float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6), up = 0.5 + 0.5 * (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).y * normal.y; if (kind == 0 || kind == 5 || kind == 6) outgoingLight += mix(uFur * 0.75 + 0.05, vec3(0.75, 0.42, 0.28), kind == 0 ? bare : kind == 5 ? 1.0 : 0.0) * (1.0 - hush) * fr * up * (0.25 + 0.75 * ao) * 0.55 * min(1.0, length(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * 2.0);
        if (kind == 1) { vec3 d = normalize(vL); float e = 0.03, h1 = length((d.xy - vec2(-0.2, 0.27)) * vec2(1.0, 0.9)), h2 = length(d.xy - vec2(0.2, -0.26)); outgoingLight = mix(outgoingLight, vec3(1.0), smoothstep(0.135 + e, 0.135 - e, h1)); outgoingLight += vec3(0.32) * smoothstep(0.07 + e, 0.07 - e, h2); } }
      outgoingLight += diffuseColor.rgb * (kind == 0 || kind > 4 ? (0.1 + uLift * pow(clamp(dot(normal, vec3(-0.25, 0.45, 0.857)), 0.0, 1.0), 1.5)) * (0.4 + 0.6 * ao) * (1.0 - hush) : 0.12 + 0.3 * uLift); // a soft lamp that travels with the camera: the arenas are lit from behind
      #include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'monkey'; return m;
}
