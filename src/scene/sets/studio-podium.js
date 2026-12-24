// The contestants' podiums on their raised step: a narrow walnut lectern with a brass foot and lip, a small name front let into it (name on the player's colour, score below), a red buzzer on top. Five share the same few draw calls.
import * as T from '../vendor/three.js';
import { PLAYER_LOOKS, PLAYER_SIGNS } from '../../shared/brand.js';
const LIP = '#ffcf86', MAX = 5, TW = 512, TH = 260, BAND = 122, PAID = 1500, RED = new T.Color('#d8160e');
/** the name front: middle (above the step), width, height, how far in front of the podium's own middle */
const FRONT = { y: 0.688, w: 0.63, h: 0.32, z: 0.119 };
/** the riser under a contestant while the scores are told: width, depth, its middle, height of the cap */
const RISE = { w: 0.98, d: 1.34, z: 0.1, cap: 0.075 };
export const STEP = 0.3; // the step they stand on
/** a lit material with light of its own: per-podium glow x colour */
function lit(o, key, glow) {
  const m = new T.MeshStandardMaterial(o);
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vG; varying vec3 vO, vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aGlow; vO = position; vC = instanceColor;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG; varying vec3 vO, vC;').replace('#include <emissivemap_fragment>', glow); };
  m.customProgramCacheKey = () => 'desk-' + key; return m;
}
/** walls round a rounded rectangle, from one height to the next. rows: [y, width, depth, colour], each pair its own band with its own hard edge; a last row with `lid` closes it. z: where its middle is */
function lectern(bands, z = -0.012, R = 0.045) {
  const P = [], N = [], U = [], C = [], I = [], K = 5, col = new T.Color();
  const ring = (w, d) => { const l = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= K; i++) { const a = (a0 + i / K) * Math.PI / 2; l.push([sx * (w / 2 - R) + Math.cos(a) * R, sz * (d / 2 - R) + Math.sin(a) * R, Math.cos(a), Math.sin(a)]); } l.push(l[0].slice()); return l; };
  const put = (y, w, d, c, slope) => { const at = P.length / 3; let u = 0, q = null; for (const [x, k, nx, nz] of ring(w, d)) { if (q) u += Math.hypot(x - q[0], k - q[1]); q = [x, k]; P.push(x, y, k + z); const n = Math.hypot(1, slope); N.push(nx / n, slope / n, nz / n); U.push(u / 0.62, y / 0.5); col.set(c); if (c === LIP) col.multiplyScalar(2.6); C.push(col.r, col.g, col.b); } return at; };
  for (const [a, b] of bands) { const M = 4 * (K + 1), s = (a[1] - b[1]) / 2 / Math.max(0.001, b[0] - a[0]), i = put(a[0], a[1], a[2], a[3], s), j = put(b[0], b[1], b[2], b[3], s); for (let k = 0; k < M; k++) I.push(i + k, j + k, j + k + 1, i + k, j + k + 1, i + k + 1); if (b[4]) { const t = put(b[0], b[1], b[2], b[3], 1e4); for (let k = 1; k < M - 1; k++) I.push(t, t + k + 1, t + k); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** several indexed shapes as one, positions and normals only */
function merge(list) { const P = [], N = [], I = []; for (const g of list) { const at = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + at); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); o.setIndex(I); return o; }
/** walnut veneer, painted once: long upright grain, a few darker figures in it */
let grain = null; export function veneer() { if (grain) return grain;
  const c = document.createElement('canvas'), g = c.getContext('2d'), N = 256; c.width = c.height = N; let k = 11; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647; g.fillStyle = '#4c2f1f'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 150; i++) { const x = rnd() * N, w = 0.5 + rnd() * rnd() * 7, a = rnd() * 6.28, m = 1 + rnd() * 5; g.strokeStyle = rnd() < 0.62 ? `rgba(26,13,7,${0.08 + rnd() * 0.24})` : `rgba(134,90,56,${0.06 + rnd() * 0.16})`; g.lineWidth = w; for (const o of [-N, 0, N]) { g.beginPath(); for (let y = -8; y <= N + 8; y += 16) { const q = x + o + Math.sin(y / N * 6.2832 + a) * m; if (y < 0) g.moveTo(q, y); else g.lineTo(q, y); } g.stroke(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.userData.shared = true; return (grain = t);
}
/** a rounded rectangle, lying in the picture plane */
function round(w, h, r, S = new T.Shape()) { const x = -w / 2, y = -h / 2; S.moveTo(x + r, y); S.lineTo(x + w - r, y); S.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); S.lineTo(x + w, y + h - r); S.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); S.lineTo(x + r, y + h); S.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); S.lineTo(x, y + r); S.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return S; }
/** a flat frame w x h with a rim of t, standing d proud */
function frame(w, h, r, t, d) { const S = round(w + t * 2, h + t * 2, r + t); S.holes.push(round(w, h, r, new T.Path())); const g = new T.ExtrudeGeometry(S, { depth: d, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 5 }); const n = g.attributes.position.count, I = new Array(n); for (let i = 0; i < n; i++) I[i] = i; g.setIndex(I); return g; }
/** the pictures on the five fronts. Only drawn again when something changes. When points come in the front says so itself for a moment, then shows the new total */
function panels() {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH * MAX; const g = c.getContext('2d'), map = new T.CanvasTexture(c), was = [], paid = new Map(); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; map.userData.shared = true;
  if (document.fonts && document.fonts.load) Promise.all(['800 40px Archivo', '900 40px Archivo'].map((f) => document.fonts.load(f))).then(() => { was.length = 0; }, () => {});
  const fit = (text, w, size, weight) => { do { g.font = `${weight} ${size}px Archivo, Arial, sans-serif`; size -= 3; } while (g.measureText(text).width > w && size > 20); };
  return { map, /** a new evening: everybody has nothing, and nobody has lost anything */ fresh() { paid.clear(); }, draw(i, p, color, state, now, note, photo) { const word = !p ? '' : !p.up && !p.bot ? 'Away' : { out: 'Out', hot: 'In danger', ready: 'Ready' }[state] || '';
    let up = 0; if (p) { const v = Math.round(p.score || 0), q = paid.get(p) || { v, d: 0, till: 0 }; if (q.v !== v) { q.d = v - q.v; q.v = v; q.till = now + PAID / 1000; } paid.set(p, q); up = now < q.till ? q.d : 0; }
    const num = (n) => Math.abs(n).toLocaleString('en-GB'), name = p ? String(p.name || '') : '', score = !p ? '' : up ? (up > 0 ? '+' : '−') + num(up) : note || word || num(Math.round(p.score || 0)), lit = state === 'good', held = state === 'in', key = [name, score, color, lit, held, !!photo].join('|'); if (was[i] === key) return; was[i] = key;
    const look = PLAYER_LOOKS.find((q) => q.color.toLowerCase() === String(color).toLowerCase()) || { ink: '#ffffff', sign: '' }, y = TH * i, G = g.createLinearGradient(0, y + BAND, 0, y + TH); G.addColorStop(0, lit ? '#fff3d6' : held ? '#33489a' : '#0a1222'); G.addColorStop(1, lit ? '#f3c476' : held ? '#22327a' : '#16264a'); g.fillStyle = G; g.fillRect(0, y, TW, TH); g.fillStyle = color; g.fillRect(0, y, TW, BAND); g.textBaseline = 'middle';
    // the symbol and the name as one line on the colour, the score below in lamp light
    const sign = PLAYER_SIGNS[look.sign] && window.Path2D, S = sign ? 74 : 0; fit(name, TW - 40 - S, 100, 800); const wide = g.measureText(name).width, x = (TW - wide - S) / 2; g.fillStyle = look.ink; g.textAlign = 'left'; g.fillText(name, x + S, y + BAND / 2 + 5); if (sign) { g.save(); g.globalAlpha = 0.85; g.translate(x - 4, y + BAND / 2 - 29); g.scale(2.4, 2.4); g.fill(new Path2D(PLAYER_SIGNS[look.sign])); g.restore(); }
    g.textAlign = 'center'; g.fillStyle = lit ? '#2b1a06' : up || /^[+−]\d/.test(score) ? '#ffd98f' : '#f4ead4'; const H = TH - BAND, W = photo ? H : 0; if (photo) g.drawImage(photo, photo.width * 0.2, photo.height * 0.03, photo.width * 0.6, photo.height * 0.6, 14, y + BAND, H, H); /* nobody behind this podium yet: who it is */ fit(score, TW - 60 - W, word && !note && !up ? 88 : 112, 800); g.fillText(score, (TW + W) / 2, y + (BAND + TH) / 2 + 6); map.needsUpdate = true;
  } };
}
export function podiums(U, low, part) {
  const root = new T.Group(), mirror = new T.Group(), M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(1, 1, 1), C = new T.Color(), W = new T.Color('#fff4e6'), list = [], all = [], pic = panels();
  const inst = (g, mat, o = {}) => { g.userData.shared = true; const m = new T.InstancedMesh(g, mat, MAX), q = new T.InstancedBufferAttribute(new Float32Array(MAX), 1); q.setUsage(T.DynamicDrawUsage); g.setAttribute('aGlow', q); m.count = 0; for (let i = 0; i < MAX; i++) m.setColorAt(i, W); m.frustumCulled = false; m.castShadow = !!o.shadow && !low; m.receiveShadow = !!o.shadow; m.renderOrder = o.order || 0; root.add(m); m.glow = q; all.push(m); if (o.twin && !low) { const c = new T.InstancedMesh(g, mat, MAX); c.instanceMatrix = m.instanceMatrix; c.instanceColor = m.instanceColor; c.frustumCulled = false; c.src = m; c.renderOrder = -1; mirror.add(c); } return m; };
  if (part) {
    // walnut up to a dark, polished top; a brass foot, a brass lip under the top, a brass seat for the buzzer and a thin brass frame round the name
    const w = '#ffffff', top = '#1c2233', wooden = new T.MeshStandardMaterial({ map: veneer(), vertexColors: true, roughness: 0.38, metalness: 0.05, envMapIntensity: 0.7 });
    inst(lectern([[[0.035, 0.57, 0.215, w], [0.862, 0.68, 0.244, w]], [[0.884, 0.716, 0.27, top], [0.912, 0.716, 0.27, top]], [[0.912, 0.716, 0.27, top], [0.92, 0.7, 0.254, top, 1]]]), wooden, { shadow: true, twin: true }).how = 'body';
    // whoever is short stands on a step that belongs to the lectern: the same walnut, a brass edge, as wide as the lectern, so that from the front it is not seen at all. One metre high here, as high as needed below
    inst(lectern([[[0, 0.6, 0.62, '#a89c98'], [0.8, 0.6, 0.62, '#a89c98']], [[0.8, 0.612, 0.632, LIP], [0.95, 0.612, 0.632, LIP]], [[0.95, 0.612, 0.632, LIP], [1, 0.6, 0.62, '#10131d', 1]]], 0.035, 0.03), Object.assign(wooden.clone(), { roughness: 0.82, envMapIntensity: 0.35 }) /* matt on top: seen from the side it must not shine up at them */, { shadow: true, twin: true }).how = 'step';
    const seat = new T.CylinderGeometry(0.104, 0.116, 0.026, 32); seat.translate(0, 0.928, 0); const rim = frame(FRONT.w, FRONT.h, 0.022, 0.011, 0.014); rim.translate(0, FRONT.y, FRONT.z - 0.012);
    inst(merge([lectern([[[0, 0.61, 0.25, w], [0.03, 0.61, 0.25, w]], [[0.03, 0.61, 0.25, w], [0.037, 0.58, 0.22, w, 1]], [[0.474, 0.633, 0.234, w], [0.484, 0.634, 0.235, w]], [[0.86, 0.684, 0.247, w], [0.868, 0.706, 0.262, w]], [[0.868, 0.706, 0.262, w], [0.884, 0.706, 0.262, w]]]), seat, rim]), new T.MeshStandardMaterial({ color: '#c9964e', roughness: 0.3, metalness: 1, envMapIntensity: 1 }), { shadow: true }).how = 'body';
    const glow = new T.ShaderMaterial({ vertexShader: 'attribute float aGlow; varying vec3 c; void main(){ c = instanceColor * aGlow; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 c; void main(){ vec3 q = 1.0 - exp(-c * 1.7); gl_FragColor = vec4(pow(q, vec3(0.4545)), 1.0); }' });
    // what comes up out of the step under everybody when the scores are told: a walnut block, as high as it is needed, and on it a brass cap over a line of the player's own light. Not drawn at any other time
    inst(lectern([[[0, RISE.w - 0.03, RISE.d - 0.03, '#b9a69a'], [1, RISE.w - 0.03, RISE.d - 0.03, '#ffffff']]], RISE.z, 0.05), wooden, { shadow: true, twin: true }).how = 'block';
    inst(lectern([[[0.03, RISE.w, RISE.d, '#ffffff'], [0.066, RISE.w, RISE.d, '#ffffff']], [[0.066, RISE.w, RISE.d, '#ffffff'], [RISE.cap, RISE.w - 0.02, RISE.d - 0.02, '#ffffff', 1]]], RISE.z, 0.055), new T.MeshStandardMaterial({ color: '#c9964e', roughness: 0.3, metalness: 1, envMapIntensity: 1 }), { shadow: true }).how = 'cap';
    inst(lectern([[[0, RISE.w - 0.025, RISE.d - 0.025, '#ffffff'], [0.032, RISE.w - 0.025, RISE.d - 0.025, '#ffffff']]], RISE.z, 0.055), glow, {}).how = 'edge';
    // the podium's own light: a hair line of the player's colour inside the frame
    inst(frame(FRONT.w - 0.012, FRONT.h - 0.012, 0.018, 0.006, 0.004).translate(0, FRONT.y, FRONT.z), glow, { twin: true }).how = 'line';
    inst(part.desk_dome, lit({ roughness: 0.12, metalness: 0, envMapIntensity: 0.9 }, 'dome', 'totalEmissiveRadiance += vC * vG;')).how = 'dome';
    const face = new T.PlaneGeometry(FRONT.w - 0.006, FRONT.h - 0.006), id = new Float32Array(MAX); face.translate(0, FRONT.y, FRONT.z + 0.001); for (let i = 0; i < MAX; i++) id[i] = i; face.setAttribute('aId', new T.InstancedBufferAttribute(id, 1));
    inst(face, new T.ShaderMaterial({ uniforms: { uMap: { value: pic.map } }, vertexShader: 'attribute float aGlow, aId; varying float g; varying vec2 v; void main(){ g = aGlow; v = vec2(uv.x, (uv.y + 4.0 - aId) / 5.0); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D uMap; varying float g; varying vec2 v; void main(){ vec3 c = texture2D(uMap, v).rgb * g; gl_FragColor = vec4(1.055 * pow(c, vec3(0.41667)) - 0.055, 1.0); }' })).how = 'face';
  }
  const flat = new T.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
  // a little of the desk's colour on the lacquer in front of it. The dark patches underneath: contacts() in studio-lights.js
  inst(flat, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float aGlow; varying float g; varying vec2 q; varying vec3 c; void main(){ q = position.xz * 2.0; g = aGlow; c = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float g; varying vec2 q; varying vec3 c; void main(){ float d = max(0.0, 1.0 - length(q)); gl_FragColor = vec4(pow(1.0 - exp(-c * d * d * g), vec3(0.4545)) * d, 1.0); }' }), { order: 2 }).how = 'pool';
  const api = {
    root, mirror, list,
    /** seats: [{actor, x, z, k, color}] */
    set(seats) { const old = new Map(list.map((s) => [s.actor, s])); list.length = 0; for (const s of seats) { const o = old.get(s.actor); list.push({ ...s, state: o ? o.state : '', note: o ? o.note : '', hit: 9, col: new T.Color(s.color), g: 1, lift: o ? o.lift : 0, r0: o ? o.r0 : 0, r1: o ? o.r1 : 0, rt: o ? o.rt : 0, rl: o ? o.rl : 0 }); /* somebody's phone comes back in the middle of the scores: everybody stays where they are */ } for (const m of all) m.count = list.length; for (const c of mirror.children) c.count = list.length; },
    find(a) { return list.find((s) => s.actor === a); }, hit(a) { const s = api.find(a); if (s) s.hit = 0; return s; }, mark(a, st) { const s = api.find(a); if (s) s.state = st || ''; },
    /** how high somebody's place stands above the step, metres. ms: how long it takes to get there */ raise(a, y, ms = 0) { const s = api.find(a); if (!s) return; s.r0 = ms ? s.lift : y; s.r1 = y; s.rt = 0; s.rl = ms / 1000; if (!ms) s.lift = y; },
    /** the round's own word or number on a front, in the place of the score: "2 votes", "4 of 9". Without an actor: gone from all */ tell(a, text) { for (const s of list) if (!a || s.actor === a) s.note = text || ''; },
    fresh: pic.fresh, show(v) { root.visible = v; mirror.visible = v && !low; },
    update(dt, t, dim) {
      list.forEach((s, i) => {
        if (s.rl) { s.rt = Math.min(s.rl, s.rt + dt); const k = s.rt / s.rl; s.lift = s.r0 + (s.r1 - s.r0) * k * k * (3 - 2 * k); if (k >= 1) s.rl = 0; } const H = STEP + s.lift, on = s.lift > 0.004;
        pic.draw(i, s.actor.p, s.color, s.win ? 'good' : s.state, t, s.note, s.actor.body.ghost && s.actor.photo);
        s.hit += dt; const st = s.state, press = s.hit < 0.07 ? s.hit / 0.07 : Math.exp(-(s.hit - 0.07) * 9), fl = Math.exp(-s.hit * 3.5);
        // how a desk speaks: brighter = in, brightest = right, low = wrong, breathing = in danger, dark = out, dim = somebody else is on
        const want = s.win ? 2.0 : st === 'good' ? 2.0 : st === 'in' ? 1.5 : st === 'hot' ? 1.0 + 0.75 * Math.sin(t * 7) : st === 'bad' ? 0.22 : st === 'out' ? 0.04 : st === 'dim' ? 0.3 : 0.85; s.g += (want - s.g) * Math.min(1, dt * 9); const g = (s.g + 1.3 * fl) * (0.45 + 0.55 * dim);
        for (const m of all) {
          const h = m.how; if (h === 'step') { const r = s.actor.root.position, up = Math.abs(r.z) < 0.05 && Math.abs(r.x - s.x) < 0.2 ? (on ? s.box || 0 : r.y - STEP) : 0, k = up > 0.02 ? 1 : 0.0001; M.compose(P.set(r.x, H, 0), Q, S.set(k, k * (up + 0.003), k)); } else if (h === 'block') M.compose(P.set(s.x, STEP, 0), Q, S.set(on ? 1 : 0.0001, Math.max(0.0001, s.lift - RISE.cap + 0.002), on ? 1 : 0.0001)); else if (h === 'cap' || h === 'edge') M.compose(P.set(s.x, H - RISE.cap, 0), Q, S.setScalar(on ? 1 : 0.0001)); else if (h === 'pool') M.compose(P.set(s.x, H + 0.008, s.z + 0.12), Q, S.set(on ? 0.0001 : 1.15, 1, 1.0)); else M.compose(P.set(s.x, H - (h === 'dome' ? 0.032 * press : 0), s.z), Q, S.set(1, 1, 1));
          m.setMatrixAt(i, M); m.glow.setX(i, h === 'line' || h === 'edge' ? g * 1.5 : h === 'face' ? 0.5 + 0.42 * Math.min(1.35, g) : h === 'dome' ? 0.05 + 0.42 * fl + (st === 'in' || st === 'good' || s.win ? 0.28 : 0.1) : h === 'pool' ? g * 0.26 : 0); if (h !== 'body' && h !== 'step' && h !== 'block' && h !== 'cap') m.setColorAt(i, h === 'line' || h === 'edge' ? C.copy(s.col).lerp(W, st === 'good' || st === 'in' || s.win ? 0.7 : 0.06 + 0.3 * fl) : h === 'dome' ? RED : s.col);
        }
      });
      const high = list.some((s) => s.lift > 0.004); for (const m of all) if (/block|cap|edge/.test(m.how)) m.visible = high; for (const c of mirror.children) if (c.src.how === 'block') c.visible = high;
      for (const m of all) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.glow.needsUpdate = true; }
    },
  };
  return api;
}
