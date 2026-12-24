// The coat of the furry monkeys (files with kit 2, made by tools/blender/monkey2_make.py): one mesh, one material, three small grey pictures.
//   height: locks of fur · shade: how buried a place is, and the light on the strands · coat: 0 fur, a half light fur, 1 bare. The lowest strip of all three keeps the small tufts that stand on the fur (kind 11).
// aKind: x, kind, z, w. Kind 0 the body: leather, -, inside of the mouth, how far a place goes with the corners of the mouth. 1 eye, 2 teeth, 3 tongue, 4 nose, 5 lids: nearness of the rim, -, upper or lower, side. 9 behind the eye. 11 a tuft: shade, -, light fur, tone
// The colours are mixed here, so one file serves any player colour.
import * as T from '../vendor/three.js';
const INSIDE = '\n#if __VERSION__ >= 300\n#define INSIDE centroid\n#else\n#define INSIDE\n#endif\nINSIDE varying vec4 vK; INSIDE varying vec3 vL; INSIDE varying vec3 vO; INSIDE varying vec2 vU;\n', NORMAL = 'INSIDE varying vec3 vNormal;\n';
const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k);
/** every tone of one of them, from the player's colour and its deep and bright neighbours */
export function furTones(base, deep, high, iris, pale, tone) {
  const s = tone || {}, own = (k, d) => new T.Color(s[k] || d); return { uFur: mix(base, high, pale ? 0 : 0.1), uFurDeep: new T.Color(deep), uFurHigh: new T.Color(high), uFurLight: mix(base, '#ffe3bd', pale ? 0.5 : 0.7), uSkin: mix(own('skin', '#f3cfa2'), base, 0.05), uSkinDeep: mix(own('skinDeep', '#a8623c'), deep, 0.25), uLeather: mix(own('leather', '#7d5546'), deep, 0.15), uLeatherDeep: mix(own('leatherDeep', '#2c1814'), deep, 0.12), uIris: new T.Color(iris), uPalm: own('palm', '#a87f66'), uMuz: mix(own('muzzle', '#ffffff'), base, 0.06), uMuzR: new T.Vector3(...(s.muzzle ? s.muz : [0, 0, 1])) }; // muz: half width, height of its middle, how far up it goes
}
/** The tail (bones 14 to 17) goes round its joints in an arc. Skinning alone leads the middle of it right into every joint: a corner. How far a place is from the joint is read back from its weights */
const TAIL = `#include <skinning_vertex>
      #ifdef USE_SKINNING
      if (abs(skinIndex.x - 14.0) + abs(skinIndex.w - 17.0) < 0.5) {
        vec3 far_ = clamp(vec3(skinWeight.y + skinWeight.z + skinWeight.w, skinWeight.z + skinWeight.w, skinWeight.w), 0.0, 1.0), at_ = -2.0 * sin(asin(1.0 - 2.0 * far_) / 3.0), in_ = 0.0935 * (0.25 * (1.0 + at_) * (1.0 + at_) - at_ * far_);
        transformed += (in_.x * (boneMatX[2] - boneMatY[2]) + in_.y * (boneMatY[2] - boneMatZ[2]) + in_.z * (boneMatZ[2] - boneMatW[2])).xyz; }
      #endif`;
/** u: the uniforms above, uPupil, uLift, uMouth (metres at the corner: up, -, skew; narrow and wide 0-1), uCheek, uPuff, uTongue, uEyeC, uEyeR, uTilt, uHead, uLip (half width of the mouth) and the three pictures; shared by the caller, so moods can change them */
export function furMat(u, LOW) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, alphaToCoverage: !LOW, side: T.DoubleSide, shadowSide: T.BackSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }); // how much of a pixel a hair covers goes to the samples, never into the picture's own alpha
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec4 aKind; varying vec2 vT; uniform vec4 uMouth; uniform vec2 uCheek; uniform vec3 uHead; uniform float uLip, uPuff, uTongue, uSize;' + INSIDE + s.vertexShader.replace('#include <normal_pars_vertex>', NORMAL).replace('#include <skinning_vertex>', TAIL).replace('#include <begin_vertex>', `#include <begin_vertex>
      vK = vec4(aKind.x / 255.0, aKind.y, aKind.z / 255.0, aKind.w / 255.0); vO = position * uSize; vT = vU = uv; int kd = int(aKind.y + 0.5); vL = kd == 1 || kd == 5 ? position : (position - uHead) * uSize; vec3 was = transformed;
      if (kd == 0 || kd == 2 || kd == 11) { // corners and width of the mouth, cheeks that push up under the eyes
        vec3 h = vL; float x = vO.x, ax = abs(x), sd = x < 0.0 ? -1.0 : 1.0, f = kd == 11 ? 0.0 : vK.w, q = x / uLip, lift = (uMouth.x * min(q * q, 1.5) + uMouth.z * clamp(q, -1.2, 1.2)) * f; if (lift < 0.0) lift *= smoothstep(1.42, 0.95, abs(q)); /* what droops stays inside the muzzle */
        transformed.y += lift; transformed.z -= max(0.0, lift) * 0.3 * min(1.0, abs(q)); transformed.x *= 1.0 + f * (0.14 * uMouth.w - 0.5 * uMouth.y); transformed.z += uMouth.y * 0.022 * f * exp(-q * q * 2.0);
        if (kd != 2 && h.z > 0.0) { vec3 c = (vec3(ax, h.yz) - vec3(0.135, 0.13, 0.16)) / vec3(0.062, 0.05, 0.09); transformed += vec3(sd * 0.005, 0.013, 0.012) * exp(-dot(c, c)) * (x > 0.0 ? uCheek.x : uCheek.y); c = (vec3(ax, h.yz) - vec3(0.15, 0.085, 0.13)) / vec3(0.075, 0.06, 0.09); transformed += vec3(sd * 0.034, 0.002, 0.016) * exp(-dot(c, c)) * uPuff; }
      } else if (kd == 3) { float o = smoothstep(0.1, 0.24, vL.z); transformed.z += uTongue * 0.085 * o; transformed.y += uTongue * (0.02 * o * (1.0 - o) * 4.0 - 0.034 * o * o); } // out it comes, over the lower lip
      transformed = was + (transformed - was) / uSize;
`);
    let f = `uniform vec3 uPalm, uMuz, uMuzR, uFur, uFurDeep, uFurHigh, uFurLight, uIris, uSkin, uSkinDeep, uLeather, uLeatherDeep; uniform float uPupil, uLift, uTilt; uniform vec3 uEyeC, uEyeR; uniform sampler2D height, shade, coat; varying vec2 vT; float gloss, bare, open_, hush = 0.0, cover = 1.0, furry = 0.0;${INSIDE}
      // how fine a picture has to be read is asked of vT: beside an edge the places inside the triangle jump, and one wrong pixel would show the whole picture's mean
      #if __VERSION__ >= 300
      float pic(sampler2D s) { return textureGrad(s, vU, dFdx(vT) * 0.62, dFdy(vT) * 0.62).r; }
      #else
      float pic(sampler2D s) { return texture2D(s, vU).r; }
      #endif
      // locks of fur: deep between them, plain on them, bright at the tips
      vec3 pelt(float o, float pale, float edge, float under) {
        vec3 a = mix(uFurDeep, uFur, smoothstep(0.08, 0.72, o)); a = mix(a, uFurHigh, smoothstep(0.75, 1.3, o) * 0.38); vec3 b = mix(mix(uFurDeep, uFurLight, 0.5), uFurLight, smoothstep(0.12, 0.8, o)); b = mix(b, vec3(1.0, 0.95, 0.86), smoothstep(0.85, 1.3, o) * 0.35);
        vec3 c = mix(a, b, pale); return mix(c, uFurDeep, 0.2 * edge + (0.4 - 0.2 * pale) * under * (1.0 - edge));
      }
` + s.fragmentShader.replace('#include <normal_pars_fragment>', NORMAL);
    f = f.replace('#include <map_fragment>', `
      int kind = int(vK.y + 0.5); vec3 c, tN = normalize(vNormal), tV = normalize(vViewPosition); float face_ = clamp(abs(dot(tN, tV)), 0.0, 1.0), edge = smoothstep(0.62, 0.05, face_), sky = dot(tN, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), under = smoothstep(0.25, -0.85, sky); gloss = 0.62; bare = 1.0; open_ = 1.0;
      if (kind != 1 && kind != 5 && kind != 9) open_ = pic(shade) * 1.25;
      if (kind == 0) {
        vec3 eq = vec3(abs(vO.x), vL.yz) - uEyeC; float ec = cos(uTilt), es = sin(uTilt), rim = length(vec3(eq.x * ec + eq.y * es, eq.y * ec - eq.x * es, eq.z) / uEyeR), ew = 0.6 * clamp(fwidth(rim), 0.004, 0.06); // a clean edge round the eyes, smooth where the picture has samples
        #ifdef SOFT_RIM
        if (rim < 1.05 - ew) discard; cover = smoothstep(1.05 - ew, 1.05 + ew, rim);
        #else
        if (rim < 1.05) discard;
        #endif
        vec2 dx_ = dFdx(vT), dy_ = dFdy(vT); float ct = pic(coat), w = max(fwidth(ct) * 0.7, 0.06); bare = smoothstep(0.75 - w, 0.75 + w, ct); furry = 1.0 - bare;
        float pale_ = 1.0 - smoothstep(0.1, 0.4, ct);
        #if __VERSION__ >= 300
        if (ct > 0.1 && ct < 0.85) { // between light fur (0) and bare skin (1) the picture runs through the plain coat (0.5): no line of it there
          vec2 sz = vec2(textureSize(coat, 0)), st = 1.3 * max(1.0, 0.62 * max(length(dx_ * sz), length(dy_ * sz))) / sz; float lod = log2(st.x * sz.x / 1.3), a_ = textureLod(coat, vU + vec2(st.x, 0.0), lod).r, b_ = textureLod(coat, vU - vec2(st.x, 0.0), lod).r, c_ = textureLod(coat, vU + vec2(0.0, st.y), lod).r, d_ = textureLod(coat, vU - vec2(0.0, st.y), lod).r;
          pale_ = max(pale_, (1.0 - smoothstep(0.12, 0.3, min(min(a_, b_), min(c_, d_)))) * smoothstep(0.7, 0.88, max(max(a_, b_), max(c_, d_)))); }
        #endif
        vec3 fur = pelt(open_, pale_, edge, under), flesh = mix(uSkinDeep, uSkin, smoothstep(0.12, 0.95, open_)); float pad_ = smoothstep(0.12, 0.4, vK.x), palm = smoothstep(0.5, 1.0, vK.x), muzzle = smoothstep(0.2, 0.05, length((vec3(vO.x, vL.yz) - vec3(0.0, 0.1, 0.24)) * vec3(0.8, 1.0, 0.7)));
        if (uMuzR.x > 0.0) { float e_ = length(vec2(vO.x / uMuzR.x, max(0.0, vL.y - uMuzR.y) / uMuzR.z)); flesh = mix(flesh, mix(uSkinDeep, uMuz, smoothstep(0.12, 0.95, open_)), smoothstep(1.16, 0.84, e_) * smoothstep(0.05, 0.12, vL.z)); } else flesh = mix(flesh, flesh * vec3(1.07, 1.09, 1.12) + 0.015, muzzle); // the muzzle is the lightest place, the eyes sit in a warmer shade, the ears are rosy inside
        flesh = mix(flesh, uSkinDeep, 0.42 * smoothstep(1.62, 1.06, rim)); flesh = mix(flesh, flesh * vec3(1.0, 0.45, 0.36), 0.8 * smoothstep(0.2, 0.24, abs(vO.x)) * step(-0.12, vL.y)); vec3 bl = (vec3(abs(vO.x), vL.yz) - vec3(0.15, 0.12, 0.16)) / vec3(0.045, 0.036, 0.08); flesh = mix(flesh, flesh * vec3(1.03, 0.66, 0.56), 0.55 * exp(-dot(bl, bl)));
        flesh *= mix(vec3(0.3, 0.15, 0.12), vec3(1.0), smoothstep(1.05, 1.13, rim)); flesh = mix(flesh, uSkinDeep, 0.34 * edge + 0.36 * under * (1.0 - edge));
        vec3 hide = mix(uLeather, uPalm, palm), pad = mix(uLeatherDeep, hide, smoothstep(0.1, 0.9, open_)); pad = mix(pad, hide * 1.35 + 0.02, smoothstep(0.98, 1.25, open_) * 0.4); pad = mix(pad, uLeatherDeep, 0.4 * edge + 0.35 * under * (1.0 - edge));
        c = mix(fur, mix(flesh, pad, pad_), bare); gloss = mix(0.92, mix(0.55, 0.5, pad_), bare);
        float ins = vK.z * 0.1 - 0.05, in_ = smoothstep(-0.001, 0.005, ins); c = mix(c, vec3(0.36, 0.1, 0.085), smoothstep(-0.0075, -0.001, ins) * 0.75 * smoothstep(0.06, 0.1, vL.z)); c = mix(c, mix(vec3(0.07, 0.008, 0.01), vec3(0.24, 0.028, 0.026), smoothstep(0.07, 0.19, vL.z)), in_); hush = in_;
      } else if (kind == 11) { // a tuft
        float a = pic(coat), w = max(fwidth(a), 0.02);
        #ifdef SOFT_RIM
        cover = clamp((a - 0.42) / w + 0.5, 0.0, 1.0); if (cover < 0.02) discard;
        #else
        if (a < 0.45) discard;
        #endif
        bare = 0.0; furry = 1.0; open_ *= (0.3 + 0.7 * vK.x) * (0.92 + 0.15 * vK.w); c = pelt(open_, smoothstep(0.3, 0.7, vK.z), edge, under); gloss = 0.92;
      } else if (kind == 1) {
        vec3 d = normalize(vL); float a = acos(clamp(d.z, -1.0, 1.0)), e = max(fwidth(a) * 0.6, 0.01), ir = 0.96, pu = 0.56 * uPupil; c = mix(vec3(0.6, 0.55, 0.5), vec3(0.96, 0.94, 0.9), smoothstep(1.35, 0.8, a)); c *= mix(vec3(0.42, 0.38, 0.38), vec3(1.0), smoothstep(1.0, 0.35, d.y));
        vec3 iris = mix(uIris * 1.35, uIris * 0.3, smoothstep(pu, ir, a)); float ray = atan(d.y, d.x); iris *= 0.9 + 0.1 * sin(ray * 23.0) * sin(ray * 9.0 + 1.0); iris *= 0.55 + 1.5 * smoothstep(0.25, -0.7, d.y); c = mix(c, iris, smoothstep(e, -e, a - ir)); c = mix(c, uIris * 0.05, smoothstep(e, -e, abs(a - ir) - 0.045) * smoothstep(0.12, 0.03, e)); c = mix(c, vec3(0.008, 0.005, 0.005), smoothstep(e + 0.03, -e - 0.03, a - pu)); gloss = 0.07 + min(e * 2.5, 0.35);
      } else if (kind == 2) { c = mix(vec3(0.5, 0.32, 0.25), vec3(0.93, 0.88, 0.78), smoothstep(0.1, 0.62, open_)); c *= mix(vec3(0.55, 0.4, 0.36), vec3(1.0), smoothstep(0.112, 0.06, abs(vL.x))); gloss = 0.7; } // one simple band
      else if (kind == 3) { c = mix(vec3(0.32, 0.03, 0.05), vec3(0.88, 0.3, 0.3), smoothstep(0.1, 0.9, open_)) * mix(0.4, 1.0, smoothstep(0.06, 0.16, vL.z)) * mix(0.78, 1.0, smoothstep(0.0, 0.012, abs(vL.x))); gloss = 0.5; }
      else if (kind == 4) { c = mix(uLeatherDeep * 0.5, mix(uLeather, uSkinDeep, 0.35) * 0.8, smoothstep(0.3, 1.0, open_)); c = mix(c, uLeatherDeep, 0.5 * edge); gloss = 0.45; }
      else if (kind == 5) { float r = vK.x * 1.2, up_ = step(0.5, vK.z); c = mix(uSkin, uSkinDeep, mix(0.3, 0.42, up_)); c = mix(c, uSkinDeep, 0.35 * edge); c = mix(c, uSkinDeep * 0.55, smoothstep(0.9, 0.99, r) * 0.7); c = mix(c, mix(uSkinDeep * 0.3, vec3(0.03, 0.013, 0.011), up_), smoothstep(0.985, 1.012, r)); gloss = 0.5; } // the upper one ends in a dark soft line
      else if (kind == 12) { // what they carry: leaf, acorn, coconut, petal, pollen, vine, gold, shell, banana skin, feather
        int n = int(vK.x * 255.0 / 16.0); vec3 a, b; gloss = 0.55;
        if (n == 0) { a = vec3(0.03, 0.12, 0.015); b = vec3(0.27, 0.55, 0.07); } else if (n == 1) { a = vec3(0.06, 0.025, 0.01); b = vec3(0.5, 0.24, 0.07); } else if (n == 2) { a = vec3(0.035, 0.016, 0.008); b = vec3(0.3, 0.135, 0.05); gloss = 0.75; } else if (n == 3) { a = vec3(0.5, 0.38, 0.42); b = vec3(1.0, 0.96, 0.9); } else if (n == 4) { a = vec3(0.45, 0.13, 0.01); b = vec3(1.0, 0.62, 0.06); }
        else if (n == 5) { a = vec3(0.05, 0.07, 0.015); b = vec3(0.3, 0.33, 0.08); } else if (n == 6) { a = vec3(0.25, 0.09, 0.01); b = vec3(1.0, 0.66, 0.16); gloss = 0.25; } else if (n == 7) { a = vec3(0.35, 0.16, 0.09); b = vec3(1.0, 0.8, 0.62); gloss = 0.35; } else if (n == 8) { a = vec3(0.3, 0.15, 0.01); b = vec3(1.0, 0.72, 0.07); } else { a = vec3(0.2, 0.26, 0.34); b = vec3(0.85, 0.93, 1.0); }
        c = mix(a, b, smoothstep(0.12, 1.0, open_)); c = mix(c, min(vec3(1.0), b * 1.25), smoothstep(0.98, 1.25, open_) * 0.5); c = mix(c, a, 0.3 * edge); }
      else { if (!gl_FrontFacing) discard; c = uSkinDeep * 0.25; gloss = 0.9; hush = 0.85; } // the socket behind the eye, seen from inside only
      diffuseColor.rgb = c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gloss;');
    f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (kind == 11) normal = tN; // a tuft is lit like the coat it stands on, from both sides
      ` + (LOW ? '' : `else if (kind != 1 && kind != 5 && kind != 9) { vec2 dx = dFdx(vT), dy = dFdy(vT); float h0 = texture2D(height, vU).r, k = mix(0.008, 0.005, bare); vec2 dh = vec2(texture2D(height, vU + dx).r - h0, texture2D(height, vU + dy).r - h0) * k;
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); dh *= smoothstep(0.08, 0.35, abs(dot(normalize(cross(px, py)), tV))); /* no relief on what is seen edge-on */ float de = dot(px, r1) * faceDirection; normal = normalize(abs(de) * normal - sign(de) * (dh.x * r1 + dh.y * r2)); }`));
    f = f.replace('#include <opaque_fragment>', `
      float lit = min(1.0, length(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * 2.0);
      outgoingLight -= hush * 0.95 * (reflectedLight.directSpecular + reflectedLight.indirectSpecular);
      { float nv = clamp(dot(tN, tV), 0.0, 1.0), up = smoothstep(-0.35, 0.8, sky), o_ = min(1.0, open_);
        if (kind == 0 || kind == 11) outgoingLight += mix(uFurHigh, uFurLight, 0.45) * furry * pow(1.0 - nv, 2.4) * (0.25 + 0.75 * up) * (0.35 + 0.65 * o_) * 0.5 * lit; // light caught in the ends of the fur, all along the outline
        if (kind == 12) outgoingLight += diffuseColor.rgb * pow(1.0 - nv, 2.6) * (0.3 + 0.7 * up) * 0.6 * lit; if (kind == 0 || kind == 5) outgoingLight += uSkin * (1.0 - furry) * (1.0 - hush) * pow(1.0 - nv, 3.2) * max(0.0, up) * o_ * 0.3 * lit;
        float sp = clamp(dot(normal, normalize(tV + vec3(-0.3, 0.62, 0.72))), 0.0, 1.0), sh_ = min(1.0, open_ * open_); // a soft shine from above the camera
        if (kind == 0) outgoingLight += (uSkin * 0.6 + 0.4) * 0.12 * pow(sp, 14.0) * (1.0 - furry) * sh_ * (1.0 - hush) * lit * (0.5 + uLift); else if (kind == 4) outgoingLight += (0.08 * pow(sp, 8.0) + 0.14 * pow(sp, 40.0)) * sh_; else if (kind == 3) outgoingLight += 0.08 * pow(sp, 24.0) * sh_;
        if (kind == 1) { vec3 d = normalize(vL); float h1 = length((d.xy - vec2(-0.25, 0.31)) * vec2(1.0, 0.86)), h2 = length(d.xy - vec2(0.27, -0.3)), e = max(fwidth(h1) * 0.6, 0.014), far = smoothstep(0.02, 0.1, e); outgoingLight = mix(outgoingLight, vec3(1.15), smoothstep(0.165 + e, 0.165 - e, h1) * (1.0 - 0.3 * far)); outgoingLight += vec3(0.42) * (1.0 - far) * smoothstep(0.07 + e, 0.07 - e, h2) + uIris * 0.45 * smoothstep(0.42, 0.0, length((d.xy - vec2(0.02, -0.45)) * vec2(0.62, 1.3))); } }
      outgoingLight += diffuseColor.rgb * (kind == 0 || kind > 4 ? (0.1 + uLift * pow(clamp(dot(normal, vec3(-0.25, 0.45, 0.857)), 0.0, 1.0), 1.5)) * (0.4 + 0.6 * min(1.0, open_)) * (1.0 - hush) : kind == 2 ? 0.3 + 0.35 * uLift : 0.12 + 0.3 * uLift); // a soft lamp that travels with the camera: the arenas are lit from behind
      #include <opaque_fragment>
      gl_FragColor.a = cover;`);
    s.fragmentShader = (m.alphaToCoverage ? '#define SOFT_RIM\n' : '') + f;
  };
  m.userData.depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); m.userData.depth.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec4 aKind;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n if (aKind.y > 10.5) transformed = vec3(0.0, 0.5, 0.0);').replace('#include <skinning_vertex>', TAIL); }; // the tufts throw no shadow of their own
  m.customProgramCacheKey = () => 'monkey-fur' + (LOW ? 'low' : ''); return m;
}
