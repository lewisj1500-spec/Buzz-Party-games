// The round stone platform in the lagoon for Off You Go, seen from high above. Its outer rings are made of loose slabs: they darken, crack open and tremble before they drop into the water, one by one.
import { T, K, V, Show } from './_craft.js';
import { Troop, Throws, closer } from './_troop.js';
import { arena } from '../sets/arena.js';
/** low and close, nearly from the water: this is a fight, not a map */
const SHOT = { pos: [0, 11.6, 15], look: [0, 0.2, -0.4], fov: 36 };
/** the platform, ring by ring. The model has one more outside, which would make everybody tiny: it stays away. The last stone is cut out of the middle */
export const SIZE = [5.8, 4.6, 3.4, 2.32];
const PI = Math.PI, /** metres of ground to be seen on every side of them */ AROUND = 1.9, WET = -0.95, WARN = 2.6, AFLOAT = -1.45, STONE = ['#d6cfbe', '#b4ab98'], BIG = 1.7, MODEL = 7;
/** whoever is out floats at the side, two left and two right, and comes along when the platform gets smaller */
const seat = (k, size = SIZE[0], end = false) => { const right = k % 2 ? 1 : -1, back = k > 2; if (end) { const r = size + (back ? 1.45 : 1.2), x = Math.min(r * 0.97, back ? 2.15 : 3.5); return { x: right * x, z: -Math.sqrt(r * r - x * x), y: AFLOAT + (size > 3 ? 0.32 : 0.08) }; } /* the winner's picture: in a bow behind the stone, everybody's face free */ return { x: right * (size + (back ? 1.5 : 2)), z: back ? -1.9 : 1.5, y: AFLOAT, ry: -right * (back ? 1.1 : 1.9) }; };

/** where the joints of the painted slabs run, ring by ring from the outside in (radians) */
const JOINTS = [[0.056, 0.353, 0.764, 1.073, 1.331, 1.724, 1.972, 2.391, 2.653, 3.094, 3.303, 3.761, 4.062, 4.355, 4.678, 4.97, 5.371, 5.716, 5.96], [0.026, 0.654, 0.999, 1.527, 2.138, 2.452, 3.081, 3.508, 3.975, 4.572, 4.896, 5.528, 5.829], [0.251, 0.795, 1.507, 2.126, 2.597, 3.198, 3.88, 4.308, 4.92, 5.515, 5.972]];
let CRACKS = null;
/** fine cracks that go on for ever in both directions. Red: how deep, green: when it opens */
const cracks = () => {
  if (CRACKS) return CRACKS; const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighten';
  const line = (x, y, a, l, w, when) => { const p = [[x, y]]; let q = a; for (let d = 0; d < l; d += 13) { q += (rnd() - 0.5) * 1.5; q += (a - q) * 0.35; x += Math.cos(q) * 13; y += Math.sin(q) * 13; p.push([x, y]); if (w > 2 && rnd() < 0.16) line(x, y, q + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.6), l * 0.4, w * 0.6, Math.min(1, when + 0.2)); } for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) for (let i = 1; i < p.length; i++) { g.strokeStyle = `rgb(255,${Math.round(Math.min(1, when + i / p.length * 0.3) * 255)},0)`; g.lineWidth = w * (1 - i / p.length * 0.7); g.beginPath(); g.moveTo(p[i - 1][0] + ox, p[i - 1][1] + oy); g.lineTo(p[i][0] + ox, p[i][1] + oy); g.stroke(); } };
  for (let i = 0; i < 15; i++) line(rnd() * n, rnd() * n, rnd() * 6.283, 110 + rnd() * 150, 3.4 + rnd() * 2, i / 22); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.userData.shared = true; return (CRACKS = t);
};
/** cuts a ring along its joints, so that every slab can move by itself: still one mesh and one draw. u.k: how close to falling (0 to 1), u.t: time, u.f: seconds since it let go */
function slabs(mesh, cuts, ro, ri) {
  const g = mesh.geometry, P = g.attributes.position, U = g.attributes.uv, I = g.index, n = cuts.length, TAU = PI * 2, STEP = TAU / 128, ang = (x, z) => (Math.atan2(z, x) + TAU) % TAU, pos = [], uv = [], piece = [], edge = [], snap = new Map(cuts.map((c) => [Math.round(c / STEP) % 128, c])), rnd = cuts.map((_, i) => (Math.sin(i * 91.7 + ro * 13) * 43758.5453 % 1 + 1) % 1), mid = cuts.map((c, i) => c + ((cuts[(i + 1) % n] - c + TAU) % TAU) / 2), of = (a) => { let k = n - 1; for (let i = 0; i < n; i++) if (a >= cuts[i]) k = i; return a < cuts[0] ? n - 1 : k; };
  const add = (x, y, z, u, v, i, e) => { pos.push(x, y, z); uv.push(u, v); piece.push(Math.cos(mid[i]), Math.sin(mid[i]), rnd[i]); edge.push(e); }; let top = null, low = null;
  for (let i = 0; i < I.count; i += 3) { const l = [0, 1, 2].map((j) => { const q = I.getX(i + j), x = P.getX(q), y = P.getY(q), z = P.getZ(q), r = Math.hypot(x, z), a0 = ang(x, z), s = snap.get(Math.round(a0 / STEP) % 128), a = s === undefined ? a0 : s, X = Math.cos(a) * r, Z = Math.sin(a) * r, flat = y > -0.001 && r < ro - 0.025; if (r > ro - 0.02 && y > -0.06 && y < -0.04) top = U.getY(q); if (r > ro - 0.02 && y < -1.2) low = U.getY(q); return [X, y, Z, flat ? 0.5 + X * 0.07094 : U.getX(q), flat ? 0.4378 + Z * 0.06216 : U.getY(q), s === undefined ? 0 : 1]; }), k = of(ang(l[0][0] + l[1][0] + l[2][0], l[0][2] + l[1][2] + l[2][2])); for (const v of l) add(v[0], v[1], v[2], v[3], v[4], k, v[5]); }
  cuts.forEach((c, i) => { const C = Math.cos(c), S = Math.sin(c), q = [[ri, 0], [ro, 0], [ro, -1.25], [ri, 0], [ro, -1.25], [ri, -1.25]]; for (const k of [i, (i + n - 1) % n]) for (const [r, y] of q) add(C * r, y, S * r, 0.2 + (r - ri) * 0.03, y ? low : top, k, 1); }); // the sides that show when they part
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setAttribute('aP', new T.Float32BufferAttribute(piece, 3)); G.setAttribute('aE', new T.Float32BufferAttribute(edge, 1));
  const from = mesh.material, u = { uK: { value: 0 }, uT: { value: 0 }, uF: { value: 0 }, uR: { value: new T.Vector2(ri, ro) }, uC: { value: cracks() } }, M = from.clone(); M.side = T.DoubleSide;
  M.onBeforeCompile = (sh, gl) => { from.onBeforeCompile(sh, gl); Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', 'attribute vec3 aP; attribute float aE; uniform float uK, uT, uF; uniform vec2 uR; varying vec3 vS; varying float vE;\n#include <common>').replace('#include <begin_vertex>', `#include <begin_vertex>
      vS = position; vE = aE; { float r = aP.z, r2 = fract(r * 7.31), f = max(0., uF - r2 * .24), up = uK * uK, sh = uK * (uF > 0. ? 0. : 1.); vec3 o = vec3(aP.x, 0., aP.y), s = vec3(-aP.y, 0., aP.x), c = o * mix(uR.x, uR.y, .5) - vec3(0., .4, 0.), d = transformed - c;
      float a = up * (.012 + .05 * r) + sin(uT * 37. + r * 40.) * .012 * sh + f * (.6 + 1.6 * r), b = (r2 - .5) * .07 * up + cos(uT * 31. + r2 * 50.) * .012 * sh + f * (r2 - .5) * 1.8;
      float dy = dot(d, o), ds = dot(d, s); vec2 q = vec2(dy * cos(a) + d.y * sin(a), d.y * cos(a) - dy * sin(a)); vec2 e = vec2(ds * cos(b) - q.y * sin(b), q.y * cos(b) + ds * sin(b));
      transformed = c + o * (q.x + (.02 + .05 * r2) * up + f * .5) + s * e.x + vec3(0., e.y - .08 * uK - .05 * r * up + abs(sin(uT * 19. + r * 30.)) * .02 * sh - 4.6 * f * f, 0.); /* always a little lower than before, never up through a ring or a shadow */ }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', 'uniform float uK; uniform vec2 uR; uniform sampler2D uC; varying vec3 vS; varying float vE;\n#include <common>').replace('#include <map_fragment>', `#include <map_fragment>
      if (uK > 0.) { float r = length(vS.xz), on = min(1., uK * 3.2), near = min(r - uR.x, uR.y - r), w = .025 + .075 * uK; vec4 c = texture2D(uC, vS.xz * .23); float fine = c.r * smoothstep(c.g, c.g + .12, uK * 1.25), rough = (texture2D(uC, vS.xz * .71).r - .4) * .03;
        float gap = max(1. - smoothstep(w * .4, w, near + rough), smoothstep(1. - w * 3.2, 1. - w * 1.1, vE + rough * 3.)); if (vS.y < -.03) { gap = 0.; fine = 0.; }
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.66, .40, .27), on * (.72 + .28 * uK)); diffuseColor.rgb *= 1. - .9 * max(gap * on, fine * .85); }`); };
  M.customProgramCacheKey = () => 'slabs' + (from.customProgramCacheKey ? from.customProgramCacheKey() : ''); mesh.geometry = G; mesh.material = M; return { u, cuts };
}

/** the middle stone in two pieces: what is left at the very end, and the ring round it. ro, ri: radius of the whole and of the inner piece */
function halve(core, ro, ri) {
  const g = core.geometry, P = g.attributes.position, U = g.attributes.uv, I = g.index, k = ri / ro, flat = (x, z) => [0.5 + x * 0.07094, 0.4378 + z * 0.06216], small = g.clone(), p = small.attributes.position, u = small.attributes.uv, pos = [], uv = [], put = (x, y, z, q) => { pos.push(x, y, z); uv.push(q[0], q[1]); };
  const top = new Array(P.count); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), f = flat(x, z); top[i] = P.getY(i) > -0.001 && Math.abs(U.getX(i) - f[0]) + Math.abs(U.getY(i) - f[1]) < 0.004; p.setXYZ(i, x * k, P.getY(i), z * k); if (top[i]) { const e = flat(x * k, z * k); u.setXY(i, e[0], e[1]); } }
  for (let i = 0; i < I.count; i += 3) { const t = [I.getX(i), I.getX(i + 1), I.getX(i + 2)], c = t.findIndex((q) => Math.hypot(P.getX(q), P.getZ(q)) < 0.01), at = (q, e = 1) => { const x = P.getX(q) * e, z = P.getZ(q) * e; put(x, P.getY(q), z, e < 1 || top[q] ? flat(x, z) : [U.getX(q), U.getY(q)]); }; if (c < 0) { t.forEach((q) => at(q)); continue; } const a = t[(c + 1) % 3], b = t[(c + 2) % 3], e = ri / Math.hypot(P.getX(a), P.getZ(a)); at(a, e); at(a); at(b); at(a, e); at(b); at(b, e); } // a slice of cake without its tip
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(pos.length ? [...Array(pos.length / 3).keys()] : []); const piece = (geo) => { const o = new T.Mesh(geo, core.material); o.renderOrder = core.renderOrder; o.visible = false; core.parent.add(o); return o; }; return { ring: piece(G), stone: piece(small) };
}

export async function lagoon(ctx, m) {
  const w = ctx.world, A = w.on ? await arena(w, 'lagoon') : null, s = new Show(ctx, m), root = w.add(new T.Group()), rings = [];
  const P = (A && A.parts) || {}, H = P.core && P.core.isMesh && P.core.geometry.index ? halve(P.core, SIZE[2], SIZE[3]) : null, show = (o, on) => { if (o) o.visible = on; }, shade = (k) => { if (A && A.shade) A.shade.scale.setScalar(SIZE[k] / MODEL); }, disc = (k) => K.mesh([K.cyl(SIZE[k], SIZE[k], 0.8, { c: 0x77736a, c2: 0x9a958a, at: [0, -0.4 - k * 0.002, 0], seg: 60 })]);
  for (let i = 0; i < 3; i++) { let g = i < 2 ? P['ring' + (i + 1)] : H && H.ring; if (!g) { g = disc(i); root.add(g); } rings.push({ g, y: g.position.y, shake: 0, fall: 0, v: 0, dust: 0, S: g.isMesh && g.geometry.index && A && P.core ? slabs(g, JOINTS[i], SIZE[i], SIZE[i + 1]) : null }); }
  if (!H) root.add(disc(3)); show(P.ring0, false); show(P.shade0, false); show(P.plants, false); /* the leaves in front would hide whoever stands at the near edge */ shade(0);
  const out = new Map(), troop = new Troop(s, m, { seat: (k) => seat(k, left), bob: 0.05, bench: { z: -3.7 }, ground: STONE, size: BIG }), nut = K.ball(0.2, { c: 0x4a2f1c, c2: 0x7a5636, seg: 16 }), nuts = new Throws(root, () => { const x = new T.Mesh(nut, K.mat(0xffffff, { vc: true })); x.castShadow = true; return x; }).from(troop); let left = SIZE[0], eye = left, ev = 0, over = false;
  const splash = (x, z, k = 1) => s.splash(x, WET, z, k, A, true);
  s.every((dt, t) => { rings.forEach((r, i) => {
    if (!r.shake && !r.fall) return; const u = r.S && r.S.u; if (u) u.uT.value = t;
    if (r.fall) { r.v += dt; if (u) u.uF.value = r.v; else r.g.position.y = r.y - 4.6 * r.v * r.v; if (r.v > 1.3) { r.g.visible = false; r.fall = r.shake = 0; } return; }
    r.shake = Math.min(1, r.shake + dt / WARN); if (u) u.uK.value = r.shake; else { r.g.position.x = Math.sin(t * 47) * 0.03; r.g.position.z = Math.cos(t * 39) * 0.03; }
    if ((r.dust -= dt) > 0) return; r.dust = w.low ? 0.3 : 0.13; const c = JOINTS[i], a = c[Math.floor(Math.random() * c.length)], x = Math.cos(a), z = Math.sin(a), q = SIZE[i]; // dust out of the joints, grit over the edge
    s.air.puff({ at: { x: x * (q - Math.random() * 1.1), y: 0, z: z * (q - Math.random() * 1.1) }, n: 1, v: [0, 0.7, 0], s: 0.4, size: 0.4 + 0.3 * r.shake, color: ['#a58d6c', '#8a7354'] }); s.sparks.burst({ at: V(x * q, -0.05, z * q), n: 3, v: [x * 1.1, 0.5, z * 1.1], s: 0.5, color: ['#6a5138', '#8a7250', '#4a3a28'], size: 0.05, life: 0.7 });
  }); });
  s.every((dt) => { const f = 1 - Math.exp(-dt / (over ? 0.55 : 1.1)); for (const [p, k] of out) { const q = troop.P.get(p), a = s.actor(p), g = seat(k, left, over); if (q.mode !== 'sit' || !a) continue; q.sx += (g.x - q.sx) * f; q.sz += (g.z - q.sz) * f; q.sy += (g.y - q.sy) * f; a.root.position.x = q.sx; a.root.position.z = q.sz; if (A && !w.low && (q.wave = (q.wave || 0) - dt) < 0) { q.wave = 1.3; A.splash(q.sx, q.sz, 0.4); } } }); // the water never stands still round them
  w.shot(SHOT, 0);
  return {
    troop, nuts, WET, /** the camera while the demonstration runs beside the sign */ near: closer(SHOT, 0.9, -0.2, 0.96), /** pushing off */ kick(x, z, dx, dz) { s.air.puff({ at: { x: x + dx * 0.3, y: 0, z: z + dz * 0.3 }, n: 4, v: [dx * 2.6, 0.5, dz * 2.6], s: 0.7, size: 0.5, color: STONE }); }, /** the camera stays with whoever is still in, the ground round them (so that everybody sees how near the edge is) and those who float and throw */
    watch(list) { s.every((dt) => { for (let h = Math.min(dt, 0.25); h > 0; h -= 0.02) { const d = Math.min(h, 0.02); ev += ((left - eye) * 1.7 - ev * 2.6) * d; eye += ev * d; } }); troop.follow(SHOT, () => { const o = [], R = Math.max(eye, left) + 0.7; for (const b of list()) { o.push(b); for (const [i, j] of [[AROUND, 0], [-AROUND, 0], [0, AROUND], [0, -AROUND]]) { const x = b.x + i, z = b.z + j, k = Math.min(1, R / (Math.hypot(x, z) || 1)); o.push({ x: x * k, z: z * k }); } } for (const p of out.keys()) { const q = troop.P.get(p); if (q.mode === 'sit') o.push({ x: q.sx, z: q.sz }, { x: q.sx, y: AFLOAT + troop.tall(p), z: q.sz }); } return o; }, { pad: 1.2, keep: (x, z) => { const k = Math.min(1, (Math.max(eye, left) + 0.3) / (Math.hypot(x, z) || 1)); return [x * k, z * k]; } }); },
    /** the outer ring gives notice, WARN seconds before it goes */
    shake(k) { rings[k].shake = 0.01; if (k === 2 && H) { show(P.core, false); show(H.ring, true); show(H.stone, true); } },
    crumble(k) { const r = rings[k]; r.fall = 1; r.v = 0; left = SIZE[k + 1]; if (k < 2) show(P['shade' + (k + 1)], false); else if (P.shade3) P.shade3.scale.set(SIZE[3] / SIZE[2], 1, SIZE[3] / SIZE[2]); shade(k + 1); w.bump(0.2); for (let j = 0; j < 9; j++) { const q = j * 0.7; s.later(400 + j * 30, () => splash(Math.cos(q) * SIZE[k], Math.sin(q) * SIZE[k], 0.7)); } },
    bang(a, b, x, z, dx, dz) { troop.squash(a.p, -0.2); troop.hit(b.p, a.p, { x, z, dx, dz, k: 1 }); },
    sink(p, b, then, end) { const l = Math.hypot(b.sx, b.sz) || 1, r = l + 1.7, x1 = b.sx / l * r, z1 = b.sz / l * r; troop.leap(p, { x0: b.sx, z0: b.sz, x1, z1, y1: WET - 1.6, s: 0.62, up: 1, spin: 0.5, fall: true, then: 'gone', end: () => { splash(x1, z1, 1.3); if (then) { troop.sit(p, then, { deep: 2.7, wait: 0.35, s: 0.9, out: () => { const q = troop.P.get(p); splash(q.sx, q.sz, 0.8); } }); out.set(p, then); } if (end) end(); } }); },
    /** the reason stands over the water where they go in, not over those who are still up here */
    why(p, b, text) { const l = Math.hypot(b.sx, b.sz) || 1, r = l + 1.5; troop.note(p, text, 1500, V(b.sx / l * r, 0.35, b.sz / l * r)); },
    /** back in: one leap out of the water over the nearest edge, never over the far one, where the plates hang */
    back(p, x, z, end) { const l = Math.hypot(x, z) || 1, R = left + 0.9, far = z / l < -0.35, x0 = far ? (x < 0 ? -0.94 : 0.94) * R : x / l * R, z0 = far ? -0.35 * R : z / l * R, d = Math.hypot(x - x0, z - z0), a = s.actor(p); troop.leap(p, { x0, z0, y0: -1.6, x1: x, z1: z, s: 0.46 + 0.025 * d, up: 1.9 + 0.25 * d, ry: Math.atan2(x - x0, z - z0), then: 'on', hard: 0.8, end }); troop.act(p, troop.P.get(p), 'jump', { fade: 0.05 }); if (a) a.face('happy'); splash(x0, z0, 0.9); ctx.sfx('plunge', { vol: 0.35, pitch: 1.35, player: p, pan: x0 / 10 }); },
    /** the winner stands on the stone. The others look on out of the water behind it; as long as nearly all of the platform is there they climb out and stand on it */
    win(l, b) {
      const all = left > 5; troop.o.hero = { x: [-left * 0.2, left * 0.2], z: all ? [1.4, 2.4] : [left * 0.1, left * 0.32] }; troop.o.disc = left - 0.5; const afloat = new Map(); over = !all;
      if (all) out.clear(); else for (const [p, k] of out) { const g = seat(k, left, true), q = troop.P.get(p); if (q.mode !== 'sit') continue; afloat.set(p, { x: g.x, y: g.y, z: g.z }); q.sr = Math.atan2(-g.x, 2.5 - g.z); }
      for (const p of l) { const q = troop.P.get(p), a = s.actor(p); if (q.mode === 'on' || !a) continue; /* still in the water: up and out */ const x = (a.root.position.x < 0 ? -1 : 1) * (left + 0.6); a.root.position.set(x, -1.5, 0.4); splash(x, 0.4, 1); }
      troop.win(l, b, { afloat });
    },
    /** nothing is put back: the platform is in the picture until the leaves close, and the next game gets its own */
    done() { troop.done(); },
  };
}
