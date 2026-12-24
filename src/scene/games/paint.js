// The old courtyard, painted. The paint is real: every footstep, bomb and bucket is stamped into one picture on the graphics card, which lies wet and shiny on the stone.
import { T, K, V, Show, ease } from './_craft.js';
import { Troop, Throws, mark, closer } from './_troop.js';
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
/** Only the paint is drawn, the stone underneath stays what it is. The paint takes its light and its joints from the picture of the stone, so it lies in the same sun and shade as the place.
 *  It is a good deal quieter than the monkeys: nobody disappears on their own colour. stone: that picture and its size in metres */
function wet(pic, stone, low) {
  const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false, fog: false }), size = stone ? stone.size : [1, 1], none = !stone || !stone.map;
  m.onBeforeCompile = (s) => {
    s.uniforms.uPaint = { value: pic.t.texture }; s.uniforms.uPx = { value: new T.Vector2(5 / pic.t.width, 5 / pic.t.height) }; s.uniforms.uStone = { value: none ? null : stone.map };
    s.vertexShader = 'varying vec2 vP; varying vec3 vPw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = uv; vPw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = 'uniform sampler2D uPaint; uniform sampler2D uStone; uniform vec2 uPx; varying vec2 vP; varying vec3 vPw;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 st = vec2(0.5 + vPw.x / ${size[0].toFixed(2)}, 0.5 - vPw.z / ${size[1].toFixed(2)});
      vec3 rock = ${none ? 'vec3(0.24)' : 'texture2D(uStone, st).rgb'}; float L = dot(rock, vec3(0.3, 0.59, 0.11)), wide = ${none ? '0.24' : 'dot(texture2D(uStone, st, 4.5).rgb, vec3(0.3, 0.59, 0.11))'}, rel = L / max(wide, 0.02), dip = smoothstep(0.86, 0.45, rel); // dip: joints and cracks
      vec2 w = vec2(sin(vPw.z * 5.1 + sin(vPw.x * 3.3) * 1.6), sin(vPw.x * 4.7 + sin(vPw.z * 3.9) * 1.7)) * uPx * 0.36; vec4 pt = texture2D(uPaint, vP + w); vec2 rm = vec2(${W.toFixed(1)}, ${D.toFixed(1)}) - abs(vPw.xz); float brink = min(rm.x, rm.y) + 0.07 * sin((vPw.x + vPw.z) * 3.1) + 0.05 * sin((vPw.x - vPw.z) * 7.3), h = pt.a - dip * 0.16 + (rel - 1.0) * 0.1 - 0.7 * smoothstep(0.24, 0.02, brink), a = smoothstep(0.4, 0.54, h); // it thins out towards the rim of the yard instead of ending in a straight line
      if (a < 0.01) discard;
      vec2 e = vec2(texture2D(uPaint, vP + w + vec2(uPx.x, 0.0)).a - texture2D(uPaint, vP + w - vec2(uPx.x, 0.0)).a, texture2D(uPaint, vP + w + vec2(0.0, uPx.y)).a - texture2D(uPaint, vP + w - vec2(0.0, uPx.y)).a);
      vec3 c = pt.rgb / max(pt.a, 0.01); float g = dot(c, vec3(0.25, 0.62, 0.13)); c = mix(c, vec3(g), 0.2) * mix(0.62, 0.45, smoothstep(0.1, 0.9, g)); // calmer than the fur, white most of all
      float lit = clamp(wide / 0.24, 0.35, 1.5), rim = smoothstep(0.86, 0.5, h); c *= lit * mix(1.0, 0.34, dip) * (0.55 + 0.45 * clamp(rel, 0.4, 1.35)) * (1.0 - 0.3 * rim);
      ${low ? '' : `vec3 V = normalize(cameraPosition - vPw), N = normalize(vec3(-e.x * 0.35 + 0.035 * sin(vPw.x * 2.1 + vPw.z * 1.3) + 0.02 * sin(vPw.z * 6.0 + vPw.x * 4.0) + 0.1 * (rel - 1.0), 1.0, e.y * 0.35 + 0.035 * sin(vPw.z * 2.7 - vPw.x * 0.9) + 0.02 * sin(vPw.x * 7.0))), R = reflect(-V, N);
      float gap = smoothstep(0.1, 0.75, sin(R.x * 7.0 + 1.0 + sin(R.z * 5.0) * 1.3) * sin(R.z * 6.0 + 2.2 + sin(R.x * 4.0))), side = dot(e, vec2(-0.76, 0.6)), slope = ${none ? '0.0' : '(dot(texture2D(uStone, st + vec2(-0.0021, -0.0024)).rgb, vec3(0.3, 0.59, 0.11)) - L) / max(wide, 0.02)'};
      // wet: the open sky between the leaves lies on it, broken by the joints; edges and the lips of the stones catch the sun on one side and are dark on the other
      c *= 1.0 - 0.4 * smoothstep(0.1, 0.8, side); c += lit * (vec3(0.8, 0.92, 1.0) * (0.006 + 0.026 * gap) * (1.0 - dip) + vec3(1.0, 0.93, 0.8) * (0.3 * smoothstep(0.25, 0.95, -side) + 0.14 * smoothstep(0.18, 0.6, slope) * (1.0 - dip)));`}
      diffuseColor.rgb = c; diffuseColor.a = a * mix(0.95, 0.72, dip);`);
  };
  m.defines = Object.assign(m.defines || {}, { USE_UV: '' }); m.customProgramCacheKey = () => 'wet' + (low ? 1 : 0) + (none ? 0 : 1); return m;
}
export async function yard(ctx, m) {
  const w = ctx.world, A = w.on ? await arena(w, 'courtyard') : null, s = new Show(ctx, m), root = w.add(new T.Group()), pic = w.on && w.r ? new Picture(w.r, w.low) : null;
  if (pic) { const f = new T.Mesh(new T.PlaneGeometry(2 * W, 2 * D), wet(pic, A && A.floor && { map: A.floor.material.map, size: [22, 13] }, w.low)); f.rotation.x = -PI / 2; f.position.y = 0.006; f.renderOrder = 1; root.add(f); }
  const troop = new Troop(s, m, { rocks: [], seat: (k) => ({ x: (k % 2 ? -1 : 1) * (k < 3 ? 3.2 : 6.6), z: -D - RIM }) }), ball = K.ball(0.2, { c: 0xffffff, seg: 16 }), bombs = new Throws(root, (p) => { const x = new T.Mesh(ball, K.mat(new T.Color(p.color).getHex(), { glossy: true, glow: 0.12 })); x.castShadow = true; if (A) A.ground(x, 0.34); return x; });
  // how the floor is shared out, as one bar along the bottom
  const parts = m.ps.map((p) => el('i', { style: { display: 'block', height: '100%', width: '0', background: p.color, transition: 'width .25s linear' } })), bar = el('div', { style: { position: 'absolute', left: '510px', bottom: '30px', width: '900px', height: '18px', borderRadius: '9px', overflow: 'hidden', display: 'flex', background: 'rgba(12,14,18,.72)', boxShadow: '0 0 0 4px rgba(12,14,18,.72)' } }, ...parts); s.layer.append(bar);
  w.shot(ARENA_SHOT, 0); w.tick(() => pic && pic.flush()); { let ends = 0; s.every((dt) => { if (troop.over && ends < 9 && (ends += dt) > 1.9) { ends = 9; bar.style.transition = 'opacity .3s'; bar.style.opacity = '0'; } }); } // the bar has said how it came out: from then on the picture belongs to the winner
  return {
    troop, bombs, /** the camera while the demonstration runs beside the sign */ near: closer(ARENA_SHOT, 0, -0.6, 0.85), wipe() { if (pic) pic.wipe(); }, share(l) { l.forEach((v, i) => { parts[i].style.width = v.toFixed(1) + '%'; }); },
    roll(p, x, z, r) { if (pic) pic.stamp(0, x, z, r * (0.97 + Math.random() * 0.1), p.color); },
    splat(p, x, z, r) { if (pic) pic.stamp(1, x, z, r * 1.2, p.color, Math.random() * 6.28); s.sparks.burst({ at: V(x, 0.15, z), n: w.low ? 8 : 18, v: [0, 3.6, 0], s: 2.6, color: p.color, size: 0.09, life: 0.5 }); },
    pot(q) { const g = (q.g = new T.Group()); g.add(K.mesh([K.cyl(0.36, 0.3, 0.55, { c: 0x8d9298, c2: 0xc4c8cb, at: [0, 0.28, 0], seg: 28 }), K.torus(0.36, 0.028, { c: 0x5f656b, rot: [PI / 2, 0, 0], at: [0, 0.55, 0], seg: 28, seg2: 8 })], { glossy: true }), K.mesh([K.cyl(0.33, 0.33, 0.04, { c: 0xf4efe4, at: [0, 0.53, 0], seg: 28 })], { glossy: true })); const r = mark('ring', 0xfaf6ee, 0.8); g.add(r); g.position.set(q.x, 0, q.z); root.add(g); troop.o.rocks.push((q.r = { x: q.x, z: q.z, r: 0.45 })); if (A) A.ground(g, 0.62); q.j = s.tween(1e6, () => { const k = 1 + 0.12 * Math.sin(ctx.t() / 260); r.scale.set(k, 1, k); }, {}); s.tween(260, (k) => g.scale.setScalar(Math.max(0.01, k * 1.2)), { e: ease.out }); }, pop(q) { s.stop(q.j); root.remove(q.g); troop.o.rocks = troop.o.rocks.filter((r) => r !== q.r); },
    done() { troop.done(); if (pic) { let gone = false; const free = () => { if (gone) return; gone = true; setTimeout(() => pic.free(), 300); }; if (root.parent) root.addEventListener('removed', free); else free(); } }, // the floor stays painted as long as the winner stands on it
  };
}
/** the same wet paint on the same stones, for the scene before the game (_sketches.js): stamp(0, x, z, radius, colour), flush() once a picture, free() */
export function floorPaint(w, A) { const pic = new Picture(w.r, w.low), f = (pic.mesh = new T.Mesh(new T.PlaneGeometry(2 * W, 2 * D), wet(pic, A && A.floor && { map: A.floor.material.map, size: [22, 13] }, w.low))); f.rotation.x = -PI / 2; f.position.y = 0.006; f.renderOrder = 1; return pic; }
