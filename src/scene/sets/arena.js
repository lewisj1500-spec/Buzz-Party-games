// The seven jungle arenas (made in Blender: tools/blender/arena_*.py). Light is in the pictures; the lamps here only light the monkeys and match the baked sun.
//   const A = await arena(ctx.world, 'courtyard' | 'lagoon' | 'hollow' | 'store' | 'ravine' | 'chase' | 'crossing');   A.root, A.floor (or null), A.parts.nest0 …, A.json (footprints), A.off()
//   The camera these are painted for: ctx.world.shot(A.shot, 0). Moves of a couple of metres and a slight zoom-in are safe.
//   Drawing order: ground, things that belong on the ground (yours: renderOrder 1 and transparent), shade of the monkeys (2), monkeys, plants in front (6).
//   'chase' is a path without end: A.roll(metres) moves it on. Its log (three kinds, dealt out by turns), hives and rock wait in A.parts, unseen.
//   'store' has five homes: A.dress(place, player) gives the one next to that place the player's colour and shape. Gives back the cloth in it, or null.
//   A.shadeOn(parent) hangs a second shadow catcher on something that moves; A.shade is the one on the play surface.
// It goes away by itself when the round ends (world.clear); off() does it earlier, and as often as you like.
import * as T from '../vendor/three.js';
import { glb, baked } from '../glb.js';
import { air } from './arena-air.js';
export const ARENA_SHOT = { pos: [0, 20.5, 15], look: [0, 0, 0.4], fov: 36 };
export const CHASE_SHOT = { pos: [-0.3, 6.3, 15], look: [-0.3, 1.55, -0.4], fov: 32 };
export const CROSSING_SHOT = { pos: [0, 5, 20], look: [0, 2.9, 0], fov: 32.5 };
export const HOLLOW_SHOT = { pos: [0, 16, 20], look: [0, 0.7, -1], fov: 35 }; // lower than the others: the hollow tree stands up behind the clearing
export const RAVINE_SHOT = { pos: [0, 8.5, 17], look: [0, 1.2, -1.5], fov: 34 };
// what surrounds the picture, and the light on the monkeys. sun: [x, y, z, colour, strength] where Cycles had it; soft: the light of the sky, a little from the front, so that faces read; rim: from behind, on the other side of the sun, so that everybody stands out from the ground
const LOOKS = {
  courtyard: { back: 0x0e1a1c, sky: 0xc8d6df, earth: 0x7a6a50, soft: 1.69, sun: [-15.1, 11.2, -6.9, 0xffe0b0, 3.1], rim: [14, 8, -9, 0xa8c8f0, 0.9], shade: [0x0a1420, 0.5] },
  lagoon: { back: 0x07141a, sky: 0xbdc8c0, earth: 0x54452f, soft: 1.52, sun: [14.2, 10.8, -9, 0xffbe7c, 3.1], rim: [-14, 8, -9, 0x7cc4d8, 1.35], shade: [0x06141c, 0.5] },
  hollow: { back: 0x050b14, sky: 0xc9ccd2, earth: 0x5a4632, soft: 1.9, sun: [-8.4, 14.8, -10.4, 0xffd6a4, 3], rim: [13, 7, -9, 0x9cc4ff, 3.4], shade: [0x060c18, 0.55] },
  store: { back: 0x050b14, sky: 0xc9ccd2, earth: 0x5a4632, soft: 1.9, sun: [-8.4, 14.8, -10.4, 0xffd6a4, 3], rim: [13, 7, -9, 0x9cc4ff, 3.4], shade: [0x060c18, 0.55] },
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
const SHOTS = { ravine: RAVINE_SHOT, hollow: ARENA_SHOT, chase: CHASE_SHOT, crossing: CROSSING_SHOT };
const FILE = { hollow: 'camp', store: 'camp' }; // until the two new places are painted
const json = {}, notes = (name) => json[name] || (json[name] = !/^(hollow|store|ravine)$/.test(name) ? Promise.resolve({}) : fetch(`assets/models/${FILE[name] || name}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));

export async function arena(world, name) {
  const L = LOOKS[name] || LOOKS.courtyard, root = new T.Group(), parts = {}; root.name = 'arena ' + name;
  const [file, data] = await Promise.all([world.on ? glb(FILE[name] || name).catch((e) => { console.warn('arena', name, e.message); return null; }) : null, name === 'courtyard' || name === 'chase' || name === 'crossing' ? {} : notes(name)]);
  if (file) {
    const scene = baked(file.scene.clone(true), { lit: ['rock'] }); root.add(scene);
    scene.traverse((o) => { if (!o.name || o === scene) return; parts[o.name] = o; if (!o.isMesh) return; if (/^shade\d/.test(o.name)) { o.renderOrder = 0; o.material.depthWrite = false; } if (/^(plants|banner|bush)/.test(o.name) && o.material.transparent) { o.renderOrder = o.name === 'plants' ? 6 : 5; o.material.depthWrite = false; } });
  }
  const trunks = [], lying = []; let next = Math.floor(Math.random() * 3); // the fallen trunks of the path: a copy shows another one every time it is brought out
  const roll = (d) => { for (const o of lying) { const on = !!(o.parent && o.parent.visible); if (on && !o.userData.on) o.geometry = trunks[next++ % trunks.length]; o.userData.on = on; } for (const k in ENDLESS) if (parts[k]) { const m = parts[k].material.map; m.offset.x = (d / ENDLESS[k][0]) % 1; if (!m.matrixAutoUpdate) m.updateMatrix(); } };
  if (name === 'store') for (let i = 0; i < 5; i++) { // the flags hang from their arm: loose below, tied above (arena-air.js moves them by this weight)
    const g = parts['banner' + i] && parts['banner' + i].geometry; if (!g || g.attributes.aStir || g.attributes.position.count < 50) continue; g.computeBoundingBox(); const P = g.attributes.position, b = g.boundingBox, w = new Float32Array(P.count); for (let v = 0; v < w.length; v++) w[v] = 1.5 * Math.pow((b.max.y - P.getY(v)) / (b.max.y - b.min.y), 1.5); g.setAttribute('aStir', new T.BufferAttribute(w, 1));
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
  const off = () => { if (!on) return; on = false; A.off(); root.removeEventListener('removed', off); if (root.parent) world.remove(root); if (set) set.root.visible = was.visible; if (world.set === set) { world.scene.background = was.back; world.scene.fog = was.fog; if (world.r) world.r.toneMappingExposure = was.exposure; } sun.dispose(); };
  // what moves: water, mist, leaves, the shade underfoot (arena-air.js). It stops where the floor stops
  const inside = { lagoon: (x, z) => Math.hypot(x, z) < 7 * shade.scale.x, crossing: (x, z) => Math.abs(x) < 8 && Math.abs(z) < 0.9, chase: (x, z) => Math.abs(z) < 3.4, ravine: (x, z) => Math.abs(z) < 5 }[name], A = air(world, FILE[name] || name, { root, parts, shot: SHOTS[name] || ARENA_SHOT, sun: L.sun, inside, floor: name === 'lagoon' ? () => 7 * shade.scale.x : null });
  root.addEventListener('removed', off); world.add(root);
  const dress = (q, p) => { const l = [0, 1, 2, 3, 4].map((i) => parts['banner' + i]).filter(Boolean).sort((a, b) => Math.hypot(a.position.x - q.x, a.position.z - q.z) - Math.hypot(b.position.x - q.x, b.position.z - q.z)), o = l[0]; if (o && o.material) { const was = o.material, m = was.clone(); m.onBeforeCompile = was.onBeforeCompile; m.customProgramCacheKey = was.customProgramCacheKey; m.color.set(p.color).multiplyScalar(1.7); o.material = m; } return null; };
  return { root, air: A, splash: A.splash, ground: A.ground, shot: SHOTS[name] || ARENA_SHOT, floor: parts.floor || parts.core || parts.ground || null, parts, json: data, dress, roll, shade, shadeOn(parent, w = 2, d = 2, r = 0) { const m = catcher(w, d, L.shade, r); parent.add(m); return m; }, off };
}
