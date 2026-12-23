// Surfaces of the Ruckus: a coat of real strands (layers of skin drawn a little further out each time), wet eyes, and materials for hats.
// Shared by all: the face bends in the shader. Jaw, cheeks and brows push the skin about, and the mouth is a true hole with a mouth behind it.
import * as T from '../vendor/three.js';

let strands = null;
/** tileable map: r = how long the strand is here, g = its shade, b = clump */
function strandMap() {
  if (strands) return strands;
  const N = 256, h = new Float32Array(N * N), g = new Float32Array(N * N), d = new Uint8Array(N * N * 4); let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const lump = (x, y) => 0.5 + 0.25 * Math.sin((x * 3 + y * 2) * 0.0245437 + 2 * Math.sin(y * 0.0245437 * 2)) + 0.25 * Math.sin((y * 4 - x) * 0.0245437 + 1.5 * Math.sin(x * 0.0245437 * 3));
  for (let i = 0; i < 1250; i++) { const cx = rnd() * N, cy = rnd() * N, tall = (0.5 + 0.5 * rnd()) * (0.62 + 0.38 * lump(cx, cy)), shade = rnd(), R = 4.6 + rnd() * 2.4; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const px = Math.floor(cx) + x, py = Math.floor(cy) + y, q = Math.hypot(px - cx, py - cy) / R; if (q >= 1) continue; const at = ((py + N) % N) * N + ((px + N) % N), v = tall * (1 - Math.pow(q, 1.5)); if (v > h[at]) { h[at] = v; g[at] = shade; } } }
  for (let i = 0; i < N * N; i++) { d[i * 4] = Math.min(255, h[i] * 255); d[i * 4 + 1] = g[i] * 255; d[i * 4 + 2] = lump(i % N, (i / N) | 0) * 255; d[i * 4 + 3] = 255; }
  strands = new T.DataTexture(d, N, N); strands.wrapS = strands.wrapT = T.RepeatWrapping; strands.magFilter = T.LinearFilter; strands.minFilter = T.LinearMipmapLinearFilter; strands.generateMipmaps = true; strands.anisotropy = 4; strands.needsUpdate = true; return strands;
}
/** numbers that bend one face. Shared by every material of one animal */
// uThin: when fewer layers are drawn, how far they spread, how long the hair is, and 1 = there is hair at all
export const faceUniforms = () => ({ uHead: { value: new T.Vector4(0, 0, 0, 1) }, uM: { value: new T.Vector4(0.09, 0, 0.02, 0.1) }, uM2: { value: new T.Vector4(0, 0, 0, 0) }, uSway: { value: new T.Vector3() }, uLid: { value: new T.Vector4(-0.78, -0.78, 0.98, 0.98) }, uPupil: { value: 1 }, uIris: { value: new T.Color() }, uGaze: { value: new T.Vector2() }, uCoat: { value: new T.Vector4(3.7, 0, 0.3, 0.12) }, uThin: { value: new T.Vector3(1, 1, 1) } });
const U = 'uniform vec3 uThin; uniform vec4 uHead, uM, uM2; uniform vec3 uSway; varying vec3 vRest, vFace;\n';
// uM: half width, opening, corner lift, height; uM2: skew, cheeks, left brow, right brow. Keep in step with lips() in tribe-face.js
const MOUTH = 'float lineAt(float u){ return uM.w + uM.z*u*u + uM2.x*u; }\n';
const WARP = U + MOUTH + `vec3 warp(vec3 p){ vec3 l=(p-uHead.xyz)/uHead.w; if(l.y<-.16||l.y>.62||l.z<0.) return p;
 float f=smoothstep(.03,.15,l.z), u=l.x/uM.x, ln=lineAt(clamp(u,-1.2,1.2)), side=pow(max(0.,1.-u*u*.36),.7), below=smoothstep(ln+.002,ln-.016,l.y), fall=1.-.55*smoothstep(ln-.03,ln-.17,l.y);
 float J=uM.y*below*side*f*fall; vec3 q=l; q.y-=J; q.z-=J*.2;
 for(int i=0;i<2;i++){ float d=i==0?1.:-1.; vec3 c=l-vec3(.1*d,.15,.17); float k=.6*exp(-dot(c,c)/.005)*(uM2.y+uM2.x*d*4.); q+=k*vec3(.016*d,.026,.03); vec3 b=l-vec3(.08*d,.37,.17); q.y+=.5*exp(-dot(b,b)/.004)*(i==0?uM2.z:uM2.w)*.55; }
 return q*uHead.w+uHead.xyz; }
`;
const HOLE = `{ float u=vFace.x/uM.x; if(uM.y>.004 && vFace.z>.05 && abs(u)<1.){ float s=1.-u*u, ln=lineAt(u); if(vFace.y<ln+uM.y*.1*sqrt(s) && vFace.y>ln-uM.y*pow(s,.6)) discard; } }
`;
const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const put = (src, pairs) => { for (const [a, b] of pairs) src = src.replace(a, b); return src; };
const FACE = 'vFace=(transformed-uHead.xyz)/uHead.w;\n';

/** skin under the coat (and the whole animal on weak TVs) */
export function skinMat(F, low) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0 }); m.customProgramCacheKey = () => 'ruckus-skin' + low;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, F); s.vertexShader = put(s.vertexShader, [['#include <common>', '#include <common>\n' + WARP + 'attribute float aFur; varying float vFur;'], ['#include <begin_vertex>', 'vec3 transformed=warp(position); vRest=position; vFur=aFur;\n' + FACE + (low ? '' : 'transformed-=normal*min(aFur*.3,.004)*uThin.z;')]]);
    s.fragmentShader = put(s.fragmentShader, [['#include <common>', '#include <common>\nvarying float vFur;\n' + U + MOUTH + (low ? '' : NOISE)], ['#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + HOLE], ['#include <color_fragment>', '#include <color_fragment>\n' + (low ? '' : 'diffuseColor.rgb*=(.94+.1*n3(vRest*vec3(70.,50.,70.)))*(1.-.42*uThin.z*smoothstep(.006,.02,vFur));')],
      ['#include <opaque_fragment>', 'float rimK=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4); outgoingLight+=diffuseColor.rgb*.1-totalSpecular*.5; outgoingLight*=1.+rimK*(diffuseColor.r*.5+.3);\n#include <opaque_fragment>']]);
  }; return m;
}
/** the strands themselves */
export function coatMat(F) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, alphaToCoverage: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }); /* the odd blending keeps the picture itself opaque, or the page would shine through the fur */ m.customProgramCacheKey = () => 'ruckus-coat'; const map = { value: strandMap() };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, F, { uStrand: map });
    s.vertexShader = put(s.vertexShader, [['#include <common>', '#include <common>\n' + WARP + 'attribute float aFur, aShell; attribute vec3 aFlow; varying float vS, vLen; varying vec3 vN0;'],
      ['#include <begin_vertex>', 'float sh=min(1.,aShell*uThin.x), fl=aFur*uThin.y; vS=sh; vLen=fl; vRest=position; vN0=normal; vec3 transformed=warp(position); ' + FACE + 'transformed+=(normal*(1.-.28*sh)+aFlow*sh*.85)*fl*sh;'],
      ['#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed+=uSway*fl*sh*sh;']]);
    s.fragmentShader = put(s.fragmentShader, [['#include <common>', '#include <common>\n' + U + MOUTH + 'uniform sampler2D uStrand; uniform vec4 uCoat; varying float vS, vLen; varying vec3 vN0; float cover, tall, plush; float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float n2(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }'],
      ['#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + HOLE + `if(vLen<.0015) discard; vec3 aN=abs(vN0), dx=dFdx(vRest), dy=dFdy(vRest); vec2 st,sx,sy; if(aN.x>aN.y&&aN.x>aN.z){st=vRest.zy;sx=dx.zy;sy=dy.zy;}else if(aN.y>aN.z){st=vRest.xz;sx=dx.xz;sy=dy.xz;}else{st=vRest.xy;sx=dx.xy;sy=dy.xy;}
 float K=uCoat.x; float lp=n2(st*9.); if(uCoat.y>0.){ float an=vS*5.5+lp*6.28; st+=uCoat.y*vec2(cos(an),sin(an))*vS; } vec4 str=textureGrad(uStrand,st*K,sx*K*.6,sy*K*.6); tall=str.r; plush=.15+.85*smoothstep(.008,.022,vLen); float e=max(fwidth(str.r),.04); float gz=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))), lim=vS*(.9-.3*gz*gz)*mix(1.,.72+.75*n2(st*30.),uCoat.z); cover=smoothstep(lim-e,lim+e*.6,str.r+.03); if(cover<.12) discard;`],
      ['#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a=cover; diffuseColor.rgb*=mix(mix(.95,.58,plush),1.06,smoothstep(0.,.85,vS))*mix(1.,(.84+.32*str.g)*(.9+.2*str.b),plush);'],
      ['#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(vec3(str.g,str.r,.5)-.5)*.4*plush);'],
      ['#include <opaque_fragment>', 'float rimK=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.); outgoingLight+=diffuseColor.rgb*.1-totalSpecular*(1.-uCoat.w); outgoingLight*=1.+rimK*vS*.55; gl_FragColor=vec4(outgoingLight,cover);']]);
  }; return m;
}
/** hats, noses, claws: aSurf = (roughness, pattern). 1 bark and nut, 2 knit, 3 felt, 4 leaf and petal, 5 wet skin, 6 wicker */
export function shineMat(F, low) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0, side: T.DoubleSide }); m.customProgramCacheKey = () => 'ruckus-shine' + low;
  m.onBeforeCompile = (s) => {
    s.vertexShader = put(s.vertexShader, [['#include <common>', '#include <common>\nattribute vec2 aSurf; varying vec2 vSurf; varying vec3 vRest; uniform vec4 uHead;'], ['#include <begin_vertex>', '#include <begin_vertex>\nvSurf=aSurf; vRest=(position-uHead.xyz)/uHead.w;']]); s.uniforms.uHead = F.uHead;
    s.fragmentShader = put(s.fragmentShader, [['#include <common>', '#include <common>\nvarying vec2 vSurf; varying vec3 vRest;\n' + (low ? '' : NOISE + `float grain(vec3 p, float k){ if(k<.5) return 0.; if(k<1.5) return n3(vec3(atan(p.x,p.z)*26.,p.y*7.,1.))*.55+n3(p*vec3(110.,22.,110.))*.45; if(k<2.5){ float a=atan(p.x,p.z+.03)*11., r=p.y*40.; float o=abs(fract(a)-.5); return mix(smoothstep(.02,.3,.5-o)*(.6+.4*sin((r+o*2.4)*3.1416)),.5,smoothstep(.25,.8,2.*fwidth(p.y*40.))); }
 if(k<3.5) return n3(p*190.)*.35+n3(p*60.)*.3; if(k<4.5) return n3(p*vec3(42.,14.,42.))*.6+n3(p*150.)*.15; if(k<5.5) return n3(p*120.)*.35; return .5+.5*sin(p.y*150.+3.*sin(atan(p.x,p.z)*40.)); }`)],
      ['#include <roughnessmap_fragment>', 'float roughnessFactor=vSurf.x;'],
      ['#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (low ? '' : 'float gr=grain(vRest,vSurf.y); if(vSurf.y>.5){ float am=vSurf.y<1.5?.007:vSurf.y<2.5?.005:vSurf.y<3.5?.004:vSurf.y<4.5?.004:vSurf.y<5.5?.0025:.006; vec3 vp=-vViewPosition, sX=dFdx(vp), sY=dFdy(vp), r1=cross(sY,normal), r2=cross(normal,sX); float dt=dot(sX,r1); vec3 gd=sign(dt)*(dFdx(gr*am)*r1+dFdy(gr*am)*r2); normal=normalize(abs(dt)*normal-gd); }')],
      ['#include <opaque_fragment>', (low ? '' : 'if(vSurf.y>.5&&vSurf.y<4.5) outgoingLight*=.72+.42*gr; ') + '\n#include <opaque_fragment>']]);
  }; return m;
}
/** one wet eye: an iris with depth, a pupil that opens and closes, the shade of the lids and two lights that stay put */
export function eyeMat(F) {
  const m = new T.MeshStandardMaterial({ roughness: 0.12, metalness: 0 }); m.customProgramCacheKey = () => 'ruckus-eye';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, F); s.vertexShader = put(s.vertexShader, [['#include <common>', '#include <common>\nattribute vec4 aEye; varying vec4 vE;'], ['#include <begin_vertex>', '#include <begin_vertex>\nvE=aEye;']]);
    s.fragmentShader = put(s.fragmentShader, [['#include <common>', '#include <common>\nvarying vec4 vE; uniform vec4 uLid; uniform float uPupil; uniform vec3 uIris; uniform vec2 uGaze;\n' + NOISE],
      ['#include <color_fragment>', `vec3 e=normalize(vE.xyz); float an=acos(clamp(e.z,-1.,1.)), th=atan(e.y,e.x); const float R=.83; float P=.5*uPupil, aa=fwidth(an)*1.2+.004;
 float fib=n3(vec3(cos(th)*9.,sin(th)*9.,an*2.))*.6+n3(vec3(cos(th)*22.,sin(th)*22.,an*5.))*.4, dp=clamp((an-P)/(R-P),0.,1.), low=smoothstep(.45,-.6,e.y);
 vec3 ir=uIris*mix(1.25,.5,smoothstep(.35,1.,dp))*(.72+.6*fib)*(.62+.95*low); ir+=uIris*.45*smoothstep(.35,.0,dp)*(1.-smoothstep(.0,.12,abs(dp-.12))*.4); ir=mix(ir,vec3(.012,.006,.012),smoothstep(P+aa,P-aa,an)); ir*=mix(1.,.16,smoothstep(R-.12,R-.01,an));
 vec3 wh=vec3(.93,.92,.9)*mix(vec3(1.),vec3(1.,.82,.78),smoothstep(.95,1.5,an)); diffuseColor.rgb=mix(ir,wh,smoothstep(R-aa,R+aa,an));
 float el=atan(e.y,e.z)-uGaze.y; float up=vE.w>0.?uLid.x:uLid.y, lo=vE.w>0.?uLid.z:uLid.w; diffuseColor.rgb*=mix(.38,1.,smoothstep(-up+.02,-up-.36,el))*mix(.7,1.,smoothstep(-lo-.02,-lo+.2,el));`],
      ['#include <opaque_fragment>', `vec3 vn=normalize(vNormal), h1=normalize(vec3(-.34,.42,.84)), h2=normalize(vec3(.4,-.34,.85)); outgoingLight+=vec3(1.5)*smoothstep(.965,.978,dot(vn,h1))+vec3(.6)*smoothstep(.984,.998,dot(vn,h2));
#include <opaque_fragment>`]]);
  }; return m;
}
export function mouthMat() { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: T.DoubleSide }); return m; }
