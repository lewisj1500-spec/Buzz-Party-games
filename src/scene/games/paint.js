// The old courtyard, painted. The paint is real: every footstep, bomb and bucket is stamped into one picture on the graphics card, which lies wet and shiny on the stone.
import { T, K, V, Show, ease } from './_craft.js';
import { Troop, Throws, mark } from './_troop.js';
import { el } from '../../tv/kit.js';
import { arena, ARENA_SHOT } from '../sets/arena.js';

export const W = 10.6, D = 6.2; const PI = Math.PI, RIM = 1.15;
function brush(kind) { // white shapes with a soft rim; the colour comes later
  const c = document.createElement('canvas'), n = 256; c.width = c.height = n; const g = c.getContext('2d'), r = K.rng(kind ? 11 : 3); g.fillStyle = '#fff'; g.translate(n / 2, n / 2);
  if (!kind) { const f = g.createRadialGradient(0, 0, 96, 0, 0, 127); f.addColorStop(0, '#fff'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(-n / 2, -n / 2, n, n); } else { const pts = []; for (let i = 0; i < 22; i++) { const q = i / 22 * PI * 2, l = i % 2 ? 78 + r() * 10 : 92 + r() * 30; pts.push([Math.cos(q) * l, Math.sin(q) * l]); } g.beginPath(); pts.forEach((p, i) => { const o = pts[(i + 1) % 22], mx = (p[0] + o[0]) / 2, my = (p[1] + o[1]) / 2; if (i) g.quadraticCurveTo(p[0], p[1], mx, my); else g.moveTo(mx, my); }); g.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2); g.fill(); for (let i = 0; i < 9; i++) { const q = r() * 7, l = 98 + r() * 18; g.beginPath(); g.arc(Math.cos(q) * l, Math.sin(q) * l, 4 + r() * 7, 0, 7); g.fill(); } }
  const t = new T.CanvasTexture(c); t.generateMipmaps = true; return t;
}
/** the picture: stamps go in, a texture comes out */
class Picture {
  constructor(r, low) {
    this.r = r; const k = low ? 60 : 84; this.t = new T.WebGLRenderTarget(Math.round(2 * W * k), Math.round(2 * D * k), { depthBuffer: false, generateMipmaps: false }); this.t.texture.anisotropy = 4; this.cam = new T.OrthographicCamera(-W, W, D, -D, 0, 10); this.cam.position.z = 5; this.scene = new T.Scene(); this.n = 200; this.dirty = true;
    this.b = [0, 1].map((kind) => { const m = new T.InstancedMesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: brush(kind), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }), this.n); m.frustumCulled = false; m.renderOrder = kind; m.count = 0; m.setColorAt(0, new T.Color(1, 1, 1)); this.scene.add(m); return m; });
    this.m4 = new T.Matrix4(); this.q = new T.Quaternion(); this.z = V(0, 0, 1); this.c = new T.Color();
  }
  stamp(kind, x, z, r, color, a = 0) { const b = this.b[kind]; if (b.count >= this.n) return; b.setMatrixAt(b.count, this.m4.compose(V(x, -z, 0), this.q.setFromAxisAngle(this.z, a), V(r, r, 1))); b.setColorAt(b.count++, this.c.set(color)); this.dirty = true; }
  wipe() { this.blank = true; this.dirty = true; for (const b of this.b) b.count = 0; }
  flush() {
    if (!this.dirty) return; this.dirty = false; const r = this.r, was = r.getRenderTarget(), auto = r.autoClear, col = new T.Color(), al = r.getClearAlpha(), sh = r.shadowMap.autoUpdate; r.getClearColor(col); r.autoClear = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.t);
    if (this.blank !== false) { r.setClearColor(0x000000, 0); r.clear(); r.setClearColor(col, al); this.blank = false; }
    for (const b of this.b) { b.visible = b.count > 0; b.instanceMatrix.needsUpdate = b.instanceColor.needsUpdate = true; } r.render(this.scene, this.cam); for (const b of this.b) b.count = 0; r.setRenderTarget(was); r.autoClear = auto; r.shadowMap.autoUpdate = sh;
  }
  free() { this.t.dispose(); for (const b of this.b) { b.material.map.dispose(); b.material.dispose(); b.geometry.dispose(); b.dispose(); } }
}
function wet(pic, low) { // only the paint is drawn, the stone underneath stays what it is
  const m = low ? new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, depthWrite: false }) : new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.34, envMapIntensity: 0.55, transparent: true, depthWrite: false }), px = { value: new T.Vector2(1.5 / pic.t.width, 1.5 / pic.t.height) };
  m.onBeforeCompile = (s) => {
    s.uniforms.uPaint = { value: pic.t.texture }; s.uniforms.uPx = px; s.vertexShader = 'varying vec2 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = uv;');
    let f = 'uniform sampler2D uPaint; uniform vec2 uPx; varying vec2 vP;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 pt = texture2D(uPaint, vP); vec2 q = vP * vec2(${(W * 2).toFixed(1)}, ${(D * 2).toFixed(1)}); if (pt.a < 0.02) discard;
      float hA = texture2D(uPaint, vP + vec2(uPx.x, 0.0)).a - texture2D(uPaint, vP - vec2(uPx.x, 0.0)).a, hB = texture2D(uPaint, vP + vec2(0.0, uPx.y)).a - texture2D(uPaint, vP - vec2(0.0, uPx.y)).a;
      float grain = 0.94 + 0.06 * sin(q.x * 2.3 + sin(q.y * 1.7) * 1.4) * sin(q.y * 2.9 - q.x * 0.6);
      diffuseColor.rgb = pt.rgb / max(pt.a, 0.01) * grain * (1.0 + 0.3 * (hA - hB)); diffuseColor.a = smoothstep(0.42, 0.62, pt.a) * (0.84 + 0.12 * (1.0 - smoothstep(0.6, 0.95, pt.a))); diffuseColor.rgb *= 0.78 + 0.22 * smoothstep(0.5, 0.92, pt.a);`);
    if (!low) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal - 0.7 * (viewMatrix * vec4(hA, 0.0, -hB, 0.0)).xyz + 0.03 * vec3(sin(q.x * 4.0 + q.y * 2.0), sin(q.y * 5.0 - q.x), 0.0));');
    s.fragmentShader = f;
  };
  m.defines = Object.assign(m.defines || {}, { USE_UV: '' }); m.customProgramCacheKey = () => 'wet' + (low ? 1 : 0); return m;
}
export async function yard(ctx, m) {
  const w = ctx.world, A = w.on ? await arena(w, 'courtyard') : null, s = new Show(ctx, m), root = w.add(new T.Group()), pic = w.on && w.r ? new Picture(w.r, w.low) : null;
  if (pic) { const f = new T.Mesh(new T.PlaneGeometry(2 * W, 2 * D), wet(pic, w.low)); f.rotation.x = -PI / 2; f.position.y = 0.006; f.renderOrder = 1; root.add(f); }
  const troop = new Troop(s, m, { seat: (k) => ({ x: (k % 2 ? -1 : 1) * (k < 3 ? 3.2 : 6.6), z: -D - RIM }) }), ball = K.ball(0.2, { c: 0xffffff, seg: 16 }), bombs = new Throws(root, (p) => { const x = new T.Mesh(ball, K.mat(new T.Color(p.color).getHex(), { glossy: true, glow: 0.12 })); x.castShadow = true; return x; });
  // how the floor is shared out, as one bar along the bottom
  const parts = m.ps.map((p) => el('i', { style: { display: 'block', height: '100%', width: '0', background: p.color, transition: 'width .25s linear' } })), bar = el('div', { style: { position: 'absolute', left: '510px', bottom: '30px', width: '900px', height: '18px', borderRadius: '9px', overflow: 'hidden', display: 'flex', background: 'rgba(12,14,18,.72)', boxShadow: '0 0 0 4px rgba(12,14,18,.72)' } }, ...parts); s.layer.append(bar);
  w.shot(ARENA_SHOT, 0); w.tick(() => pic && pic.flush());
  return {
    troop, bombs, wipe() { if (pic) pic.wipe(); }, share(l) { l.forEach((v, i) => { parts[i].style.width = v.toFixed(1) + '%'; }); },
    roll(p, x, z, r) { if (pic) pic.stamp(0, x, z, r * (0.97 + Math.random() * 0.1), p.color); },
    splat(p, x, z, r) { if (pic) pic.stamp(1, x, z, r * 1.2, p.color, Math.random() * 6.28); s.sparks.burst({ at: V(x, 0.15, z), n: w.low ? 8 : 18, v: [0, 3.6, 0], s: 2.6, color: p.color, size: 0.09, life: 0.5 }); },
    pot(q) { const g = (q.g = new T.Group()); g.add(K.mesh([K.cyl(0.36, 0.3, 0.55, { c: 0x8d9298, c2: 0xc4c8cb, at: [0, 0.28, 0], seg: 28 }), K.torus(0.36, 0.028, { c: 0x5f656b, rot: [PI / 2, 0, 0], at: [0, 0.55, 0], seg: 28, seg2: 8 })], { glossy: true }), K.mesh([K.cyl(0.33, 0.33, 0.04, { c: 0xf4efe4, at: [0, 0.53, 0], seg: 28 })], { glossy: true })); const r = mark('ring', 0xfaf6ee, 0.8); g.add(r); g.position.set(q.x, 0, q.z); root.add(g); q.j = s.tween(1e6, () => { const k = 1 + 0.12 * Math.sin(ctx.t() / 260); r.scale.set(k, 1, k); }, {}); s.tween(260, (k) => g.scale.setScalar(Math.max(0.01, k * 1.2)), { e: ease.out }); }, pop(q) { s.stop(q.j); root.remove(q.g); },
    done() { bar.remove(); troop.done(); if (A) A.off(); if (pic) setTimeout(() => pic.free(), 1500); },
  };
}
