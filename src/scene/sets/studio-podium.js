// The contestants' podiums on their raised step: a post, a broad panel with name and score (BROAD: how much wider than it was modelled), a red buzzer on top, all outlined in the player's colour. Five share the same few draw calls.
import * as T from '../vendor/three.js';
import { PLAYER_LOOKS, PLAYER_SIGNS } from '../../shared/brand.js';
const MAX = 5, TW = 512, TH = 256, BAND = 104, BROAD = 1.28,  RED = new T.Color('#d8160e'), LEAN = 0.16, X = new T.Vector3(1, 0, 0);
export const STEP = 0.3; // the step they stand on
/** a lit material with light of its own: per-podium glow x colour */
function lit(o, key, glow) {
  const m = new T.MeshStandardMaterial(o);
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vG; varying vec3 vO, vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aGlow; vO = position; vC = instanceColor;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG; varying vec3 vO, vC;').replace('#include <emissivemap_fragment>', glow); };
  m.customProgramCacheKey = () => 'desk-' + key; return m;
}
/** the pictures on the five panels: name on the player's colour, score below. Only drawn again when something changes */
function panels() {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH * MAX; const g = c.getContext('2d'), map = new T.CanvasTexture(c), was = []; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; map.userData.shared = true;
  if (document.fonts && document.fonts.load) Promise.all(['800 40px Archivo', '900 40px Archivo'].map((f) => document.fonts.load(f))).then(() => { was.length = 0; }, () => {});
  const fit = (text, w, size, weight) => { do { g.font = `${weight} ${size}px Archivo, Arial, sans-serif`; size -= 3; } while (g.measureText(text).width > w && size > 20); };
  return { map, draw(i, p, color) {
    const name = p ? String(p.name || '') : '', score = p ? String(Math.round(p.score || 0).toLocaleString('en-GB')) : '', key = name + '|' + score + '|' + color; if (was[i] === key) return; was[i] = key;
    const look = PLAYER_LOOKS.find((q) => q.color.toLowerCase() === String(color).toLowerCase()) || { ink: '#ffffff', sign: '' }, y = TH * i, G = g.createLinearGradient(0, y + BAND, 0, y + TH); G.addColorStop(0, '#0a1222'); G.addColorStop(1, '#14233f'); g.fillStyle = G; g.fillRect(0, y, TW, TH); g.fillStyle = color; g.fillRect(0, y, TW, BAND); g.textBaseline = 'middle';
    // the name as large as it goes, the symbol beside the score
    g.fillStyle = look.ink; g.textAlign = 'center'; fit(name, TW - 36, 92, 800); g.fillText(name, TW / 2, y + BAND / 2 + 4);
    g.fillStyle = '#' + new T.Color(color).lerp(new T.Color('#ffffff'), 0.4).getHexString(); if (PLAYER_SIGNS[look.sign] && window.Path2D) { g.save(); g.translate(24, y + BAND + 46); g.scale(2.6, 2.6); g.fill(new Path2D(PLAYER_SIGNS[look.sign])); g.restore(); }
    fit(score, TW - 140, 136, 900); g.fillText(score, TW / 2 + 40, y + (BAND + TH) / 2 + 8); map.needsUpdate = true;
  } };
}
export function podiums(U, low, part) {
  const root = new T.Group(), mirror = new T.Group(), M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), C = new T.Color(), W = new T.Color('#fff4e6'), list = [], all = [], pic = panels();
  const inst = (g, mat, o = {}) => { g.userData.shared = true; const m = new T.InstancedMesh(g, mat, MAX), q = new T.InstancedBufferAttribute(new Float32Array(MAX), 1); q.setUsage(T.DynamicDrawUsage); g.setAttribute('aGlow', q); m.count = 0; for (let i = 0; i < MAX; i++) m.setColorAt(i, W); m.frustumCulled = false; m.castShadow = !!o.shadow && !low; m.receiveShadow = !!o.shadow; m.renderOrder = o.order || 0; root.add(m); m.glow = q; all.push(m); if (o.twin && !low) { const c = new T.InstancedMesh(g, mat, MAX); c.instanceMatrix = m.instanceMatrix; c.instanceColor = m.instanceColor; c.frustumCulled = false; c.src = m; c.renderOrder = -1; mirror.add(c); } return m; };
  if (part) {
    inst(part.desk_body, new T.MeshStandardMaterial({ color: '#111c33', roughness: 0.32, metalness: 0.3, envMapIntensity: 0.8 }), { shadow: true, twin: true }).how = 'body';
    inst(part.desk_metal, new T.MeshStandardMaterial({ color: '#c9964e', roughness: 0.28, metalness: 1, envMapIntensity: 1 }), { shadow: true }).how = 'body';
    inst(part.desk_line, new T.ShaderMaterial({ vertexShader: 'attribute float aGlow; varying vec3 c; void main(){ c = instanceColor * aGlow; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 c; void main(){ vec3 q = 1.0 - exp(-c * 1.7); gl_FragColor = vec4(pow(q, vec3(0.4545)), 1.0); }' }), { twin: true }).how = 'line';
    inst(part.desk_dome, lit({ roughness: 0.12, metalness: 0, envMapIntensity: 0.9 }, 'dome', 'totalEmissiveRadiance += vC * vG;')).how = 'dome';
    const face = new T.PlaneGeometry(0.60, 0.40), id = new Float32Array(MAX); face.translate(0, 0, 0.0455); face.rotateX(-LEAN); face.translate(0, 0.68, 0); for (let i = 0; i < MAX; i++) id[i] = i; face.setAttribute('aId', new T.InstancedBufferAttribute(id, 1));
    inst(face, new T.ShaderMaterial({ uniforms: { uMap: { value: pic.map } }, vertexShader: 'attribute float aGlow, aId; varying float g; varying vec2 v; void main(){ g = aGlow; v = vec2(uv.x, (uv.y + 4.0 - aId) / 5.0); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D uMap; varying float g; varying vec2 v; void main(){ vec3 c = texture2D(uMap, v).rgb * g; gl_FragColor = vec4(1.055 * pow(c, vec3(0.41667)) - 0.055, 1.0); }' })).how = 'face';
  }
  const flat = new T.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
  // where desk and people meet the floor: a soft dark patch, and a little of the desk's colour on the polish in front of it
  inst(flat.clone(), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xz * 2.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 q; void main(){ float d = 1.0 - smoothstep(0.1, 1.0, length(q)); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.8 * d * d); }' }), { order: 2 }).how = 'dark';
  inst(flat, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float aGlow; varying float g; varying vec2 q; varying vec3 c; void main(){ q = position.xz * 2.0; g = aGlow; c = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float g; varying vec2 q; varying vec3 c; void main(){ float d = max(0.0, 1.0 - length(q)); gl_FragColor = vec4(pow(1.0 - exp(-c * d * d * g), vec3(0.4545)) * d, 1.0); }' }), { order: 2 }).how = 'pool';
  const api = {
    root, mirror, list,
    /** seats: [{actor, x, z, k, color}] */
    set(seats) { const old = new Map(list.map((s) => [s.actor, s])); list.length = 0; for (const s of seats) { const o = old.get(s.actor); list.push({ ...s, state: o ? o.state : '', hit: 9, col: new T.Color(s.color), g: 1 }); } for (const m of all) m.count = list.length; for (const c of mirror.children) c.count = list.length; },
    find(a) { return list.find((s) => s.actor === a); }, hit(a) { const s = api.find(a); if (s) s.hit = 0; return s; }, mark(a, st) { const s = api.find(a); if (s) s.state = st || ''; },
    show(v) { root.visible = v; mirror.visible = v && !low; },
    update(dt, t, dim) {
      list.forEach((s, i) => {
        pic.draw(i, s.actor.p, s.color);
        s.hit += dt; const st = s.state, press = s.hit < 0.07 ? s.hit / 0.07 : Math.exp(-(s.hit - 0.07) * 9), fl = Math.exp(-s.hit * 3.5);
        // how a desk speaks: brighter = in, brightest = right, low = wrong, breathing = in danger, dark = out
        const want = s.win ? 2.0 : st === 'good' ? 2.0 : st === 'in' ? 1.5 : st === 'hot' ? 1.0 + 0.75 * Math.sin(t * 7) : st === 'bad' ? 0.22 : st === 'out' ? 0.04 : 0.85; s.g += (want - s.g) * Math.min(1, dt * 9); const g = (s.g + 1.3 * fl) * (0.45 + 0.55 * dim);
        for (const m of all) {
          const h = m.how; if (h === 'dark') M.compose(P.set(s.x, STEP + 0.006, s.z - 0.2), Q, S.set(0.95, 1, 1.35)); else if (h === 'pool') M.compose(P.set(s.x, STEP + 0.008, s.z + 0.12), Q, S.set(1.15, 1, 1.0)); else M.compose(P.set(s.x, STEP - (h === 'dome' ? 0.032 * press : 0), s.z), Q, S.set(h === 'dome' ? 1 : BROAD, 1, 1));
          m.setMatrixAt(i, M); m.glow.setX(i, h === 'line' ? g * 1.5 : h === 'face' ? 0.42 + 0.5 * Math.min(1.35, g) : h === 'dome' ? 0.05 + 0.42 * fl + (st === 'in' || st === 'good' || s.win ? 0.28 : 0.1) : h === 'pool' ? g * 0.26 : 0); if (h !== 'body' && h !== 'dark') m.setColorAt(i, h === 'line' ? C.copy(s.col).lerp(W, st === 'good' || s.win ? 0.35 : 0.06 + 0.3 * fl) : h === 'dome' ? RED : s.col);
        }
      });
      for (const m of all) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.glow.needsUpdate = true; }
    },
  };
  return api;
}
