// The seven jungle arenas (made in Blender: tools/blender/arena_*.py). Light is in the pictures; the lamps here only light the monkeys and match the baked sun.
//   const A = await arena(ctx.world, 'courtyard' | 'lagoon' | 'hollow' | 'store' | 'ravine' | 'chase' | 'crossing');   A.root, A.floor (or null), A.parts.nest0 …, A.json (footprints), A.off()
//   The camera these are painted for: ctx.world.shot(A.shot, 0). Moves of a couple of metres and a slight zoom-in are safe.
//   Drawing order: ground, things that belong on the ground (yours: renderOrder 1 and transparent), shade of the monkeys (2), monkeys, plants in front (6).
//   'chase' is a path without end: A.roll(metres) moves it on. Its log (three kinds, dealt out by turns), hives and rock wait in A.parts, unseen.
//   'store' has five homes: A.dress(place, player) gives the one next to that place the player's colour and shape, on both its cloths. Gives back the cloth in it, or null.
//   A.front(false) takes away what grows this side of the clearing, for a low camera in it; A.front(true) brings it back.
//   A.shadeOn(parent) hangs a second shadow catcher on something that moves; A.shade is the one on the play surface.
// It goes away by itself when the round ends (world.clear); off() does it earlier, and as often as you like.
import * as T from '../vendor/three.js';
import { glb, baked } from '../glb.js';
import { get, within } from '../../shared/fetch.js';
import { air } from './arena-air.js';
import { PLAYER_LOOKS, PLAYER_SIGNS } from '../../shared/brand.js';
export const ARENA_SHOT = { pos: [0, 20.5, 15], look: [0, 0, 0.4], fov: 36 };
export const CHASE_SHOT = { pos: [-0.3, 6.3, 15], look: [-0.3, 1.55, -0.4], fov: 32 };
export const CROSSING_SHOT = { pos: [0, 5, 20], look: [0, 2.9, 0], fov: 32.5 };
export const HOLLOW_SHOT = { pos: [0, 16, 20], look: [0, 1.3, -1], fov: 35 }; // lower than the others: the hollow tree stands up behind the clearing
export const STORE_SHOT = { pos: [0, 19, 17.5], look: [0, 0, -0.6], fov: 37 };
export const RAVINE_SHOT = { pos: [0, 8.5, 17], look: [0, 1.2, -1.5], fov: 34 };
// what surrounds the picture, and the light on the monkeys. sun: [x, y, z, colour, strength] where Cycles had it; soft: the light of the sky, a little from the front, so that faces read; rim: from behind, on the other side of the sun, so that everybody stands out from the ground
const LOOKS = {
  courtyard: { back: 0x0e1a1c, sky: 0xc8d6df, earth: 0x7a6a50, soft: 1.69, sun: [-15.1, 11.2, -6.9, 0xffe0b0, 3.1], rim: [14, 8, -9, 0xa8c8f0, 0.9], shade: [0x0a1420, 0.5] },
  lagoon: { back: 0x07141a, sky: 0xbdc8c0, earth: 0x54452f, soft: 1.52, sun: [14.2, 10.8, -9, 0xffbe7c, 3.1], rim: [-14, 8, -9, 0x7cc4d8, 1.35], shade: [0x06141c, 0.5] },
  hollow: { back: 0x050a12, sky: 0xc4cedc, earth: 0x4a4a4c, soft: 1.85, sun: [-7.6, 15.6, -10, 0xe4ecff, 2.6], rim: [-2, 5, -13, 0xffa75c, 3.4], shade: [0x04070e, 0.55] },
  store: { back: 0x4f4b2c, sky: 0xccd6e2, earth: 0x8c7048, soft: 1.5, sun: [-15.6, 12, 4.8, 0xffdcaa, 2.9], rim: [12, 9, -11, 0xffe2b4, 1.8], shade: [0x1a1420, 0.5] },
  ravine: { back: 0x0c161a, sky: 0xccd9dc, earth: 0x75654a, soft: 1.67, sun: [-6.8, 18.1, -5.2, 0xffedcc, 3.1], rim: [12, 8, -10, 0x9cc0dc, 0.9], shade: [0x0a141c, 0.5] },
  chase: { back: 0x17140c, sky: 0xd6cec4, earth: 0x7a5a36, soft: 1.6, sun: [-13.2, 12.8, -8, 0xffc27c, 3.3], rim: [12, 7, -9, 0xffb870, 0.9], shade: [0x141020, 0.5] },
  crossing: { back: 0x141722, sky: 0xd0ccd7, earth: 0x5c5046, soft: 2.04, sun: [5.2, 9.4, -16.8, 0xffd2a4, 2.9], rim: [-12, 8, -10, 0xffc89c, 1.2], shade: [0x0c0e1c, 0.45] },
};
/** the monkeys' shade falls on this, nothing else is seen of it */
const catcher = (w, d, [c, k], round) => { const m = new T.Mesh(round ? new T.CircleGeometry(round, 64) : new T.PlaneGeometry(w, d), new T.ShadowMaterial({ color: c, opacity: k, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.receiveShadow = true; m.renderOrder = 2; return m; };
// the endless path: how far each depth goes before it repeats, and the order they are drawn in
const ENDLESS = { far: [64, -9], mid: [32, -8], wall: [32, -7], path: [32, -6], verge: [32, -5], canopy: [32, 4], bank: [32, 6] };
// the lamps stand behind the boulder, so its near side would be flat: a low light of its own from the front left, only in its own shader, shows the cracks and the moss. It rolls under that light, the light stays where it is
const GRAZE = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  { vec3 k = normalize((viewMatrix * vec4(-0.60, 0.66, 0.45, 0.0)).xyz); float u = max(dot(normal, k), 0.0); reflectedLight.indirectDiffuse *= 0.72; reflectedLight.directDiffuse += BRDF_Lambert(diffuseColor.rgb) * u * vec3(2.35, 1.75, 1.12); }`); };
// The cloths of the store. The file has the light that lies on white cloth (columns: homes; above the one in the home, below the one tied over it); here it is dyed: colour, a woven edge of our own, and the player's shape
const LEAF = 'M12 1.5C17.5 5 19.5 10 18 15.5C16.8 19 14.6 21 12.7 22.5V9H11.3V22.5C9.4 21 7.2 19 6 15.5C4.5 10 6.5 5 12 1.5z';
function dyed(light, i, color, ink, sign) {
  const n = 256, c = document.createElement('canvas'), d = document.createElement('canvas'); c.width = d.width = n; c.height = n * 2; d.height = n; const g = c.getContext('2d'), h = d.getContext('2d'), im = light && light.image, w = im ? im.width / 5 : 0;
  h.fillStyle = color; h.fillRect(0, 0, n, n); h.strokeStyle = h.fillStyle = ink; h.globalAlpha = 0.34; h.lineWidth = 5; h.strokeRect(20, 20, n - 40, n - 40); for (let k = 1; k < 23; k += 2) for (const [x, y, u, v] of [[1, 0, 0, 30], [1, 0, 0, n - 36], [0, 1, 30, 0], [0, 1, n - 36, 0]]) h.fillRect(u + x * (30 + k * 8.7), v + y * (30 + k * 8.7), 6, 6); // steps, thread by thread
  h.globalAlpha = 0.05; for (let k = 0; k < n; k += 4) { h.fillRect(k, 0, 1.5, n); h.fillRect(0, k, n, 1.5); } h.globalAlpha = 0.94; h.translate(n / 2, n / 2); h.scale(5.4, 5.4); h.translate(-12, -12); h.fill(new Path2D(sign));
  if (im) { g.drawImage(im, i * w, 0, w, im.height, 0, 0, n, n * 2); g.globalCompositeOperation = 'multiply'; } g.drawImage(d, 0, 0); g.drawImage(d, 0, n); if (im) { g.globalCompositeOperation = 'destination-in'; g.drawImage(im, i * w, 0, w, im.height, 0, 0, n, n * 2); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; t.repeat.set(5, 1); t.offset.set(-i, 0); return t;
}
const SHOTS = { ravine: RAVINE_SHOT, hollow: HOLLOW_SHOT, store: STORE_SHOT, chase: CHASE_SHOT, crossing: CROSSING_SHOT };
const json = {}, notes = (name) => json[name] || (json[name] = !/^(hollow|store|ravine)$/.test(name) ? Promise.resolve({}) : get(`assets/models/${name}.json`).then((b) => JSON.parse(new TextDecoder().decode(b))).catch(() => ({})));

export async function arena(world, name) {
  const L = LOOKS[name] || LOOKS.courtyard, root = new T.Group(), parts = {}; root.name = 'arena ' + name;
  const [file, data] = await Promise.all([world.on ? within(10000, glb(name)) : null, name === 'courtyard' || name === 'chase' || name === 'crossing' ? {} : within(6000, notes(name)).then((d) => d || {})]);
  if (file) {
    const scene = baked(file.scene.clone(true), { lit: ['rock'] }); root.add(scene);
    scene.traverse((o) => { if (!o.name || o === scene) return; parts[o.name] = o; if (!o.isMesh) return; if (/^shade\d/.test(o.name)) { o.renderOrder = 0; o.material.depthWrite = false; } if (/^(plants|banner|bush)/.test(o.name) && o.material.transparent) { o.renderOrder = o.name === 'plants' ? 6 : 5; o.material.depthWrite = false; } });
  }
  const trunks = [], lying = []; let next = Math.floor(Math.random() * 3); // the fallen trunks of the path: a copy shows another one every time it is brought out
  const roll = (d) => { for (const o of lying) { const on = !!(o.parent && o.parent.visible); if (on && !o.userData.on) o.geometry = trunks[next++ % trunks.length]; o.userData.on = on; } for (const k in ENDLESS) if (parts[k]) { const m = parts[k].material.map; m.offset.x = (d / ENDLESS[k][0]) % 1; if (!m.matrixAutoUpdate) m.updateMatrix(); } };
  // the ten cloths of the store: natural linen with a leaf until somebody moves in
  const dyes = [], paint = (i, color, ink, sign) => { const o = parts['banner' + i], c = parts['cloth' + i]; if (!o || !c) return null; const map = dyed(o.userData.light, i, color, ink, sign); dyes.push(map); for (const m of [o, c]) { const was = m.material, q = was.clone(); q.onBeforeCompile = was.onBeforeCompile; q.customProgramCacheKey = was.customProgramCacheKey; q.map = map; m.material = q; } return c; };
  if (name === 'store') for (let i = 0; i < 5; i++) { // tied at the corners, loose in the middle (arena-air.js moves them by this weight)
    const o = parts['banner' + i], c = parts['cloth' + i]; if (parts['nest' + i]) parts['nest' + i].material.depthWrite = false; if (!o || !c) continue; o.userData.light = o.material.map; c.renderOrder = 1; c.material.depthWrite = false; o.material.alphaTest = 0.5; o.material.depthWrite = true; o.renderOrder = 6.5; /* a whole cloth: no leaf cuts into a player's shape */ const g = o.geometry; if (!g.attributes.aStir) { const q = g.attributes.uv, w = new Float32Array(q.count); for (let v = 0; v < w.length; v++) w[v] = 2 * Math.max(0, Math.sin(Math.PI * (q.getX(v) * 5 - i)) * Math.sin(Math.PI * (q.getY(v) * 2 - 1))); g.setAttribute('aStir', new T.BufferAttribute(w, 1)); }
  }
  if (name === 'chase') {
    for (const k in ENDLESS) if (parts[k]) { const o = parts[k], m = o.material.map; if (m.wrapS !== T.RepeatWrapping) { m.wrapS = T.RepeatWrapping; m.needsUpdate = true; } o.renderOrder = ENDLESS[k][1]; o.frustumCulled = false; if (o.material.transparent) o.material.depthWrite = false; }
    if (parts.rock) { const m = parts.rock.material; m.normalMapType = T.ObjectSpaceNormalMap; m.normalScale.set(1, 1); m.metalness = 0; m.fog = false; m.onBeforeCompile = GRAZE; m.customProgramCacheKey = () => 'boulder'; } if (parts.hives) parts.hives.material.alphaTest = 0.25; for (const k of ['log', 'log1', 'log2', 'hives', 'rock']) if (parts[k]) { parts[k].visible = false; if (/^log/.test(k)) trunks.push(parts[k].geometry); } roll(0);
    if (trunks.length > 1) parts.log.clone = () => { const o = new T.Mesh(parts.log.geometry, parts.log.material); lying.push(o); return o; };
  }
  // the same lamps as jungle.js (one sky light, two suns, the first with shadow), so that no shader has to be made again
  const sky = new T.HemisphereLight(L.sky, L.earth, L.soft), sun = new T.DirectionalLight(L.sun[3], L.sun[4]), rim = new T.DirectionalLight(L.rim[3], L.rim[4]);
  sun.position.set(L.sun[0], L.sun[1], L.sun[2]); rim.position.set(L.rim[0], L.rim[1], L.rim[2]); sky.position.set(0, 0.75, 0.66); sun.castShadow = !world.low; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14.5, right: 14.5, top: 9.5, bottom: -9.5, near: 1, far: 42 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 4;
  root.add(sky, sun, sun.target, rim, rim.target);
  const shade = name === 'crossing' ? catcher(12.8, 0.9, L.shade) : catcher(name === 'courtyard' ? 22 : 24, name === 'ravine' ? 10 : name === 'chase' ? 6.4 : 14, L.shade, name === 'lagoon' ? 7 : 0); root.add(shade);

  // the usual jungle steps aside
  const set = world.set, was = { back: world.scene.background, fog: world.scene.fog, visible: set ? set.root.visible : true, exposure: world.r ? world.r.toneMappingExposure : 1 }; let on = true;
  if (set) set.root.visible = false; world.scene.background = new T.Color(L.back); if (was.fog) { const f = was.fog.clone(); f.near = 900; f.far = 1000; world.scene.fog = f; } if (world.r) world.r.toneMappingExposure = 1;
  const off = () => { if (!on) return; on = false; A.off(); dyes.forEach((d) => d.dispose()); root.removeEventListener('removed', off); if (root.parent) world.remove(root); if (set) set.root.visible = was.visible; if (world.set === set) { world.scene.background = was.back; world.scene.fog = was.fog; if (world.r) world.r.toneMappingExposure = was.exposure; } sun.dispose(); };
  // what moves: water, mist, leaves, the shade underfoot (arena-air.js). It stops where the floor stops
  const inside = { lagoon: (x, z) => Math.hypot(x, z) < 7 * shade.scale.x, crossing: (x, z) => Math.abs(x) < 8 && Math.abs(z) < 0.9, chase: (x, z) => Math.abs(z) < 3.4, ravine: (x, z) => Math.abs(z) < 5 }[name], A = air(world, name, { root, parts, shot: SHOTS[name] || ARENA_SHOT, sun: L.sun, inside, floor: name === 'lagoon' ? () => 7 * shade.scale.x : null });
  root.addEventListener('removed', off); world.add(root);
  let lived = false; const dress = (q, p) => { // the home next to that place gets the player's colour and shape
    let i = -1, d = 9; for (let k = 0; k < 5; k++) { const o = parts['cloth' + k]; if (!o) return null; if (!lived) o.visible = false; const l = Math.hypot(o.position.x - q.x, o.position.z - q.z); if (l < d) { d = l; i = k; } } lived = true; if (i < 0) return null; const c = paint(i, p.color, p.ink, PLAYER_SIGNS[PLAYER_LOOKS[p.look % 5].sign]); if (c) c.visible = true; return c; };
  // for a camera low down in the clearing (the scenes before a game): the leaves this side of it go, or they stand in front of the lens. front(true) brings them back
  const front = (show) => { const o = parts.plants; if (!o || !o.geometry.index || show === !o.userData.all) return; if (show) { o.geometry.dispose(); o.geometry = o.userData.all; o.userData.all = null; return; } const g = o.geometry.clone(), z = g.attributes.position, ix = g.index.array, l = []; for (let k = 0; k < ix.length; k += 3) if (Math.min(z.getZ(ix[k]), z.getZ(ix[k + 1]), z.getZ(ix[k + 2])) + o.position.z < 5) l.push(ix[k], ix[k + 1], ix[k + 2]); g.setIndex(l); o.userData.all = o.geometry; o.geometry = g; };
  if (name === 'store') for (let i = 0; i < 5; i++) paint(i, '#dcbf88', '#5a4630', LEAF);
  return { root, air: A, splash: A.splash, ground: A.ground, shot: SHOTS[name] || ARENA_SHOT, floor: parts.floor || parts.core || parts.ground || null, parts, json: data, dress, roll, front, shade, shadeOn(parent, w = 2, d = 2, r = 0) { const m = catcher(w, d, L.shade, r); parent.add(m); return m; }, off };
}
