// What the monkeys are made of: one mesh (tools/blender/monkey_make.py), one material, three small grey pictures in the same file:
//   height: strands of fur, creases of skin · shade: how buried a place is · coat: where fur ends and skin begins, in pointed locks.
// The colours are mixed here, so one picture serves any player colour: every tone has a deep, a plain and a bright one of its own hue, never just black.
import * as T from '../vendor/three.js';
const DATA = {}, wait = {}, LOW = /[?&]gfx=low/.test(location.search) || (!/[?&]gfx=high/.test(location.search) && /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast|Android|iPhone|iPad/i.test(navigator.userAgent));
/** the file of one of them, 0 to CAST_SIZE - 1 */
export function fetchMonkey(k = 0) {
  return wait[k] || (wait[k] = fetch('assets/models/monkey-' + k + '.bin').then((r) => { if (!r.ok) throw new Error('monkey.bin ' + r.status); return r.arrayBuffer(); }).then(unpack).then((d) => (DATA[k] = d), (e) => { wait[k] = null; throw e; }));
}
export const monkeyData = (k) => DATA[k];
async function unpack(buf) {
  const hl = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), n = h.n, g = new T.BufferGeometry(), pic = {}; let o = 4 + hl;
  const take = (C, k) => { const a = new C(buf, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a; }, put = (name, a, k, norm) => g.setAttribute(name, new T.BufferAttribute(a, k, norm));
  const p = take(Int16Array, n * 3), uv = take(Uint16Array, n * 2), ix = take(Uint16Array, h.t * 3), nn = take(Int8Array, n * 3), a = take(Uint8Array, n * 4), j = take(Uint8Array, n * 4), w = take(Uint8Array, n * 4), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = p[i] / 20000;
  put('position', P, 3); put('uv', uv, 2, true); put('normal', new Float32Array(nn).map((x) => x / 127), 3); put('aKind', a, 4); put('skinIndex', new Uint16Array(j), 4); put('skinWeight', new Float32Array(w).map((x) => x / 255), 4); g.setIndex(new T.BufferAttribute(ix, 1));
  for (const [name, size] of h.pics) {
    const img = await createImageBitmap(new Blob([take(Uint8Array, size)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = new T.Texture(img); t.format = T.RedFormat; t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = LOW ? 1 : 4; t.needsUpdate = true; t.userData.shared = true; pic[name] = { value: t };
  }
  return { h, g, pic };
}
/** u: { uFur, uFurDeep, uFurHigh, uSkin, uSkinDeep, uIris (Color), uPupil, uLift, uMouth, uCheek, uBrow, uHead … } shared by the caller, so moods can change them */
// What the corners hand to a pixel is taken inside the triangle, not at the middle of the pixel: beside a very thin triangle the middle lies far outside it, and what is read there leaves a dark speck.
const INSIDE = '\n#if __VERSION__ >= 300\n#define INSIDE centroid\n#else\n#define INSIDE\n#endif\nINSIDE varying vec4 vK; INSIDE varying vec3 vL; INSIDE varying vec3 vO; INSIDE varying vec2 vU;\n', NORMAL = 'INSIDE varying vec3 vNormal;\n';
export function monkeyMat(u) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0, alphaToCoverage: !LOW });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec4 aKind; varying vec2 vT; uniform vec4 uMouth, uBrow; uniform vec2 uCheek; uniform vec3 uHead;' + INSIDE + s.vertexShader.replace('#include <normal_pars_vertex>', NORMAL).replace('#include <begin_vertex>', `#include <begin_vertex>
      vK = vec4(aKind.x / 255.0, aKind.y, aKind.z / 255.0, aKind.w / 127.5 - 1.0); vO = position; vT = vU = uv; int kd = int(aKind.y + 0.5); vL = kd == 1 || kd == 5 ? position : position - uHead;
      if (kd == 0 || kd == 2 || kd == 9) { // the whole face moves: corners and width of the mouth, cheeks that push up under the eyes, the skin over the brow bones
        vec3 h = vL; float x = position.x, ax = abs(x), sd = x < 0.0 ? -1.0 : 1.0, up2 = 4.2 * min(x * x, 0.011), l = 0.07 + up2, q = (h.y - l) / (h.y > l ? 0.055 : 0.075), f = exp(-q * q) * smoothstep(-0.03, 0.06, h.z); if (kd == 0 && (h.y < -0.13 || ax > 0.21)) f = 0.0;
        transformed.y += (uMouth.x * up2 * 1.15 * (uMouth.x < 0.0 ? smoothstep(0.185, 0.095, ax) : smoothstep(0.21, 0.17, ax)) + uMouth.z * x) * f; /* corners that droop leave the jowls where they are */ transformed.x *= 1.0 - uMouth.y * f * smoothstep(0.205, 0.13, ax); transformed.z += uMouth.y * 0.05 * f * smoothstep(0.12, 0.0, ax);
        if (kd != 2 && h.z > 0.0) {
          vec3 c = (vec3(ax, h.yz) - vec3(0.095, 0.18, 0.14)) / vec3(0.07, 0.056, 0.1); float ck = exp(-dot(c, c)) * (x > 0.0 ? uCheek.x : uCheek.y); transformed += vec3(sd * 0.002, 0.015, 0.01) * ck; vec3 e = (vec3(ax, h.yz) - vec3(0.125, 0.085, 0.09)) / vec3(0.05, 0.062, 0.085); float ek = exp(-dot(e, e)); transformed += vec3(sd * 0.02, 0.0, 0.008) * ek;
          vec3 b = (vec3(ax, h.yz) - vec3(0.08, 0.41, 0.13)) / vec3(0.075, 0.034, 0.09); float br = exp(-dot(b, b)); transformed.y += br * ((x > 0.0 ? uBrow.x : uBrow.y) + uBrow.z * (ax - 0.075) * 5.0); transformed.z += br * uBrow.w; } }`);
    let f = `uniform vec3 uFur, uFurDeep, uFurHigh, uIris, uSkin, uSkinDeep; uniform float uPupil, uLift, uTilt; uniform vec3 uEyeC, uEyeR; uniform sampler2D height, shade, coat; varying vec2 vT; float gloss, bare, open_, hush = 0.0, sheen = 0.0, cover = 1.0;${INSIDE}` + s.fragmentShader.replace('#include <normal_pars_fragment>', NORMAL);
    f = f.replace('#include <map_fragment>', `
      int kind = int(vK.y + 0.5); vec3 c, tN = normalize(vNormal), tV = normalize(vViewPosition); float face_ = clamp(dot(tN, tV), 0.0, 1.0), edge = smoothstep(0.68, 0.06, face_), sky = dot(tN, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), under = smoothstep(0.25, -0.85, sky); gloss = 0.62; bare = 1.0; open_ = 1.0;
      if (kind != 1 && kind != 5 && kind != 9) open_ = texture2D(shade, vU, -0.6).r * 1.25;
      if (kind == 0) { vec2 q = (vec2(abs(vO.x), vL.y) - vec2(0.12, 0.13)) / vec2(0.065, 0.12); open_ = mix(open_, max(open_, 0.96), 0.75 * exp(-dot(q, q)) * smoothstep(0.0, 0.05, vL.z)); } // round cheeks: no hollows painted under them
      vec3 hi = min(vec3(1.0), uSkin * 1.12 + vec3(0.05, 0.035, 0.03)), flesh = mix(uSkinDeep, uSkin, smoothstep(0.1, 0.97, open_)); flesh = mix(flesh, hi, smoothstep(1.0, 1.25, open_) * 0.6);
      flesh = mix(flesh, flesh * vec3(1.08, 0.6, 0.55), vK.x * 0.95); flesh = mix(flesh, uSkinDeep, 0.72 * edge + 0.42 * under * (1.0 - edge));
      if (kind == 0 || kind == 6) {
        if (kind == 0) { vec3 eq = vec3(abs(vO.x), vL.yz) - uEyeC; float ec = cos(uTilt), es = sin(uTilt), rim = length(vec3(eq.x * ec + eq.y * es, eq.y * ec - eq.x * es, eq.z) / uEyeR); float ew = 0.6 * clamp(fwidth(rim), 0.004, 0.06); // a clean edge round the eyes, smooth where the picture has samples
          #ifdef SOFT_RIM
          if (rim < 1.05 - ew) discard; cover = smoothstep(1.05 - ew, 1.05 + ew, rim);
          #else
          if (rim < 1.05) discard;
          #endif
          flesh *= mix(vec3(0.34, 0.18, 0.15), vec3(1.0), smoothstep(1.05, 1.17, rim)); flesh = mix(flesh, uSkinDeep, 0.35 * smoothstep(1.5, 1.1, rim) * smoothstep(0.3, 0.38, vL.y)); }
        float ct = kind == 6 ? 0.0 : texture2D(coat, vU).r, w = max(fwidth(ct) * 0.8, 0.05); bare = smoothstep(0.5 - w, 0.5 + w, ct);
        vec3 fur = mix(uFurDeep, uFur, smoothstep(0.1, 0.92, open_)); fur = mix(fur, uFurHigh, smoothstep(0.98, 1.3, open_) * 0.55); fur = mix(fur, uFurDeep, 0.62 * edge + 0.42 * under * (1.0 - edge)); if (kind == 6) fur = mix(fur, uFurDeep, 0.45);
        c = mix(fur, flesh, bare); gloss = mix(0.66, 0.52 - 0.14 * vK.x, bare); sheen = 1.0;
        if (kind == 0) { float ins = vK.z * 0.1 - 0.05, in_ = smoothstep(-0.002, 0.005, ins); c = mix(c, vec3(0.5, 0.13, 0.11), smoothstep(-0.008, 0.0, ins) * 0.4 * smoothstep(0.02, 0.06, vL.z)); c = mix(c, vec3(0.15, 0.012, 0.02), in_); hush = in_; }
      } else if (kind == 1) {
        vec3 d = normalize(vL); float a = acos(clamp(d.z, -1.0, 1.0)), e = max(fwidth(a) * 0.6, 0.01), ir = 0.74, pu = 0.47 * uPupil; c = mix(vec3(0.62, 0.7, 0.68), vec3(0.95, 0.955, 0.93), smoothstep(1.25, 0.7, a)); c *= mix(vec3(0.5, 0.52, 0.56), vec3(1.0), smoothstep(0.98, 0.3, d.y)) * mix(0.75, 1.0, smoothstep(-1.0, -0.6, d.y));
        vec3 iris = mix(uIris * 1.5, uIris * 0.32, smoothstep(pu, ir, a)); float ray = atan(d.y, d.x); iris *= 0.88 + 0.12 * sin(ray * 23.0) * sin(ray * 9.0 + 1.0); iris *= 0.7 + 1.1 * smoothstep(0.1, -0.7, d.y); c = mix(c, iris, smoothstep(e, -e, a - ir)); c = mix(c, uIris * 0.08, smoothstep(e, -e, abs(a - ir) - 0.035) * smoothstep(0.12, 0.03, e)); c = mix(c, vec3(0.006), smoothstep(e, -e, a - pu)); gloss = 0.07 + min(e * 2.5, 0.35);
      } else if (kind == 2) { c = mix(vec3(0.5, 0.3, 0.2), vec3(0.96, 0.93, 0.85), smoothstep(0.1, 0.62, open_)); gloss = 0.2;
        if (vL.z > 0.03) { // teeth, not a gumshield: a fine line between two of them, round shoulders, shade under the lip and in the corners
          float ax = abs(vL.x), up_ = step(0.0, vL.y), tw = mix(0.026, 0.034, up_), q = (0.5 - abs(fract(vL.x / tw + 0.5 * up_ + 0.5) - 0.5)) * tw, w = max(fwidth(vL.x), 0.0009); c *= 1.0 - 0.5 * exp(-(q * q) / (w * w * 1.4)) * clamp(0.0022 / w, 0.0, 1.0); c *= mix(0.86, 1.0, smoothstep(0.0, 0.007, q));
          c *= mix(vec3(0.5, 0.36, 0.33), vec3(1.0), smoothstep(-0.004, 0.02, up_ > 0.5 ? 0.068 + 4.2 * vL.x * vL.x - vL.y : 1.0)) * mix(vec3(0.55, 0.42, 0.4), vec3(1.0), smoothstep(0.1, 0.045, ax)); } }
      else if (kind == 3) { c = mix(vec3(0.3, 0.03, 0.05), vec3(0.86, 0.25, 0.27), smoothstep(0.1, 0.9, open_)) * mix(0.35, 1.0, smoothstep(0.0, 0.12, vL.z)) * mix(0.72, 1.0, smoothstep(0.0, 0.012, abs(vL.x))); gloss = 0.24; }
      else if (kind == 4) { vec3 n1 = uSkinDeep * 0.62 + vec3(0.02, 0.0, 0.0); c = mix(n1 * 0.22, n1, smoothstep(0.15, 0.85, open_)); c = mix(c, c * 0.6, edge); gloss = 0.27; }
      else if (kind == 5) { float r = vK.z * 1.2; c = mix(uSkin, uSkinDeep, 0.1 + 0.25 * smoothstep(0.5, 0.0, r)); c = mix(c, hi, smoothstep(0.72, 0.93, r) * 0.55); c = mix(c, uSkinDeep * 0.5, smoothstep(1.0, 1.03, r)); c = mix(c, uSkinDeep, 0.3 * edge) * mix(1.1, 0.97, step(0.0, vL.y)); gloss = 0.42; c = mix(c, vec3(0.018, 0.009, 0.008), smoothstep(1.045, 1.13, r)); /* lashes and their line */ }
      else if (kind == 9) { c = uSkinDeep * 0.4; gloss = 0.9; hush = 0.8; } // the socket behind the eye
      else if (kind == 8) { c = mix(vec3(0.012, 0.007, 0.006), vec3(0.085, 0.045, 0.032), smoothstep(0.15, 1.0, open_)); gloss = 0.36; } // what they wear: dark leather, quiet beside any colour
      else { float r = vK.z; c = mix(uSkin * vec3(1.0, 0.88, 0.86), vec3(1.0, 0.9, 0.82), 0.24 + 0.45 * smoothstep(0.5, 0.85, vK.w)); c = mix(c, c * vec3(1.0, 0.82, 0.78), smoothstep(-0.2, -0.75, vK.w) * 0.6); c = mix(c, uSkinDeep * 0.55, smoothstep(0.8, 0.98, r)); c = mix(c, uSkinDeep, 0.4 * edge); gloss = 0.2; }
      diffuseColor.rgb = c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gloss;');
    if (!LOW) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (kind != 1 && kind != 5 && kind != 9) { vec2 dx = dFdx(vT), dy = dFdy(vT); float h0 = texture2D(height, vU).r, k = kind == 0 ? mix(0.0062, 0.0075, bare) : 0.006; vec2 dh = vec2(texture2D(height, vU + dx).r - h0, texture2D(height, vU + dy).r - h0) * k;
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); dh *= smoothstep(0.08, 0.35, abs(dot(normalize(cross(px, py)), tV))); /* no relief on what is seen edge-on */ float de = dot(px, r1) * faceDirection; normal = normalize(abs(de) * normal - sign(de) * (dh.x * r1 + dh.y * r2)); }`);
    f = f.replace('#include <opaque_fragment>', `
      float lit = min(1.0, length(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * 2.0);
      { float fr = pow(1.0 - clamp(dot(normal, tV), 0.0, 1.0), 3.2), up = smoothstep(0.0, 0.9, sky); // light that catches the upper rim only
        if (kind == 0 || kind == 5 || kind == 6) outgoingLight += mix(uFurHigh, uSkin, bare) * (1.0 - hush) * fr * up * min(1.0, open_) * 0.42 * lit;
        float sp = clamp(dot(normal, normalize(tV + vec3(-0.3, 0.62, 0.72))), 0.0, 1.0), sh_ = min(1.0, open_ * open_); // a satin shine from above the camera
        if (sheen > 0.0) outgoingLight += (mix(uFurHigh * 0.34 * pow(sp, 9.0), (uSkin * 0.6 + 0.4) * 0.2 * pow(sp, 16.0), bare) + 0.09 * vK.x * bare * pow(sp, 60.0)) * sh_ * (1.0 - hush) * lit * (0.5 + uLift); else if (kind == 4 || kind == 3) outgoingLight += 0.3 * pow(sp, 40.0) * sh_; else if (kind == 2 || kind == 7) outgoingLight += 0.13 * pow(sp, 30.0) * sh_;
        if (kind == 1) { vec3 d = normalize(vL); float h1 = length((d.xy - vec2(-0.21, 0.27)) * vec2(1.0, 0.86)), h2 = length(d.xy - vec2(0.2, -0.27)), e = max(fwidth(h1) * 0.6, 0.012), far = smoothstep(0.02, 0.1, e); outgoingLight = mix(outgoingLight, vec3(1.15), smoothstep(0.145 + e, 0.145 - e, h1) * (1.0 - 0.3 * far)); outgoingLight += vec3(0.4) * (1.0 - far) * smoothstep(0.06 + e, 0.06 - e, h2) + uIris * 0.25 * smoothstep(0.32, 0.0, length((d.xy - vec2(0.02, -0.4)) * vec2(0.7, 1.4))); } }
      outgoingLight += diffuseColor.rgb * (kind == 0 || kind > 4 ? (0.1 + uLift * pow(clamp(dot(normal, vec3(-0.25, 0.45, 0.857)), 0.0, 1.0), 1.5)) * (0.4 + 0.6 * min(1.0, open_)) * (1.0 - hush) : 0.12 + 0.3 * uLift) + (kind == 5 ? diffuseColor.rgb * (vL.y < 0.0 ? 0.1 : 0.04) * lit : vec3(0.0)); // a soft lamp that travels with the camera: the arenas are lit from behind
      #include <opaque_fragment>
      gl_FragColor.a = cover;`);
    s.fragmentShader = (m.alphaToCoverage ? '#define SOFT_RIM\n' : '') + f;
  };
  m.customProgramCacheKey = () => 'monkey' + (LOW ? 'low' : ''); return m;
}
