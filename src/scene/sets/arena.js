// The six jungle arenas (made in Blender: tools/blender/arena_*.py). Light is in the pictures; the lamps here only light the monkeys and match the baked sun.
//   const A = await arena(ctx.world, 'courtyard' | 'lagoon' | 'camp' | 'ravine' | 'chase' | 'crossing');   A.root, A.floor (or null), A.parts.nest0 …, A.json (footprints), A.off()
//   The camera these are painted for: ctx.world.shot(A.shot, 0). Moves of a couple of metres and a slight zoom-in are safe.
//   Drawing order: ground, things that belong on the ground (yours: renderOrder 1 and transparent), shade of the monkeys (2), monkeys, plants in front (6).
//   'chase' is a path without end: A.roll(metres) moves it on. Its log, hives and rock wait in A.parts, unseen.
//   A.shadeOn(parent) hangs a second shadow catcher on something that moves; A.shade is the one on the play surface.
// It goes away by itself when the round ends (world.clear); off() does it earlier, and as often as you like.
import * as T from '../vendor/three.js';
import { glb, baked } from '../glb.js';
export const ARENA_SHOT = { pos: [0, 20.5, 15], look: [0, 0, 0.4], fov: 36 };
export const CHASE_SHOT = { pos: [-0.3, 6.3, 15], look: [-0.3, 1.55, -0.4], fov: 32 };
export const CROSSING_SHOT = { pos: [0, 5, 20], look: [0, 2.9, 0], fov: 32.5 };
export const RAVINE_SHOT = { pos: [0, 8.5, 17], look: [0, 1.2, -1.5], fov: 34 };
// what surrounds the picture, and the light on the monkeys. sun: [x, y, z, colour, strength] where Cycles had it; front: soft light from the camera, so that faces read
const LOOKS = {
  courtyard: { back: 0x1a2012, sky: 0xc9d6d4, earth: 0x6e6a4c, fill: 1.5, sun: [-13.2, 12.8, -8, 0xffdcae, 2.7], front: [0xdfe6e4, 0.9], shade: 0.5 },
  lagoon: { back: 0x0a120d, sky: 0xaec4bd, earth: 0x4a5238, fill: 1.2, sun: [-14.4, 10, -8.8, 0xffc88a, 3], front: [0xf0dcc0, 0.9], shade: 0.5 },
  camp: { back: 0x060d0c, sky: 0x8fb4ae, earth: 0x6a4e30, fill: 0.9, sun: [-7.7, 20, -8.2, 0xffd9a4, 3], front: [0xffe0b4, 1], shade: 0.55 },
  ravine: { back: 0x10150d, sky: 0xc8d2c0, earth: 0x6c6048, fill: 1.4, sun: [-13.2, 12.8, -8, 0xffdcae, 2.8], front: [0xe8e4d0, 1], shade: 0.5 },
  chase: { back: 0x10150d, sky: 0xc8d2c0, earth: 0x6c6048, fill: 1.4, sun: [-13.2, 12.8, -8, 0xffdcae, 2.8], front: [0xe8e4d0, 1], shade: 0.5 },
  crossing: { back: 0x0c1510, sky: 0xc2d4c8, earth: 0x566048, fill: 1.45, sun: [-12, 13.6, -8.4, 0xffe6c4, 2.8], front: [0xe4ecdc, 1.05], shade: 0.5 },
};
/** the monkeys' shade falls on this, nothing else is seen of it */
const catcher = (w, d, k, round) => { const m = new T.Mesh(round ? new T.CircleGeometry(round, 64) : new T.PlaneGeometry(w, d), new T.ShadowMaterial({ color: 0x120e08, opacity: k, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.receiveShadow = true; m.renderOrder = 2; return m; };
// the endless path: how far each depth goes before it repeats, and the order they are drawn in
const ENDLESS = { far: [64, -9], mid: [32, -8], wall: [32, -7], path: [32, -6], verge: [32, -5], canopy: [32, 4], bank: [32, 6] };
const SHOTS = { ravine: RAVINE_SHOT, chase: CHASE_SHOT, crossing: CROSSING_SHOT };
const json = {}, notes = (name) => json[name] || (json[name] = fetch(`assets/models/${name}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));

export async function arena(world, name) {
  const L = LOOKS[name] || LOOKS.courtyard, root = new T.Group(), parts = {}; root.name = 'arena ' + name;
  const [file, data] = await Promise.all([world.on ? glb(name).catch((e) => { console.warn('arena', name, e.message); return null; }) : null, name === 'courtyard' || name === 'chase' || name === 'crossing' ? {} : notes(name)]);
  if (file) {
    const scene = baked(file.scene.clone(true), { lit: ['rock'] }); root.add(scene);
    scene.traverse((o) => { if (!o.name || o === scene) return; parts[o.name] = o; if (!o.isMesh) return; if (/^shade\d/.test(o.name)) { o.renderOrder = 0; o.material.depthWrite = false; } if (/^(plants|banner|bush)/.test(o.name) && o.material.transparent) { o.renderOrder = o.name === 'plants' ? 6 : 5; o.material.depthWrite = false; } });
  }
  const roll = (d) => { for (const k in ENDLESS) if (parts[k]) { const m = parts[k].material.map; m.offset.x = (d / ENDLESS[k][0]) % 1; if (!m.matrixAutoUpdate) m.updateMatrix(); } };
  if (name === 'chase') {
    for (const k in ENDLESS) if (parts[k]) { const o = parts[k], m = o.material.map; if (m.wrapS !== T.RepeatWrapping) { m.wrapS = T.RepeatWrapping; m.needsUpdate = true; } o.renderOrder = ENDLESS[k][1]; o.frustumCulled = false; if (o.material.transparent) o.material.depthWrite = false; }
    if (parts.rock) { const m = parts.rock.material; m.normalMapType = T.ObjectSpaceNormalMap; m.normalScale.set(1, 1); m.metalness = 0; m.fog = false; } if (parts.hives) parts.hives.material.alphaTest = 0.25; for (const k of ['log', 'hives', 'rock']) if (parts[k]) parts[k].visible = false; roll(0);
  }
  // the same lamps as jungle.js (one sky light, two suns, the first with shadow), so that no shader has to be made again
  const sky = new T.HemisphereLight(L.sky, L.earth, L.fill), sun = new T.DirectionalLight(L.sun[3], L.sun[4]), front = new T.DirectionalLight(...L.front);
  sun.position.set(L.sun[0], L.sun[1], L.sun[2]); front.position.set(5, 12, 13); sun.castShadow = !world.low; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14.5, right: 14.5, top: 9.5, bottom: -9.5, near: 1, far: 42 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 4;
  root.add(sky, sun, sun.target, front, front.target);
  const shade = name === 'crossing' ? catcher(12.8, 0.9, L.shade) : catcher(name === 'courtyard' ? 22 : 24, name === 'ravine' ? 10 : name === 'chase' ? 6.4 : 14, L.shade, name === 'lagoon' ? 7 : 0); root.add(shade);

  // the usual jungle steps aside
  const set = world.set, was = { back: world.scene.background, fog: world.scene.fog, visible: set ? set.root.visible : true, exposure: world.r ? world.r.toneMappingExposure : 1 }; let on = true;
  if (set) set.root.visible = false; world.scene.background = new T.Color(L.back); if (was.fog) { const f = was.fog.clone(); f.near = 900; f.far = 1000; world.scene.fog = f; } if (world.r) world.r.toneMappingExposure = 1;
  const off = () => { if (!on) return; on = false; root.removeEventListener('removed', off); if (root.parent) world.remove(root); if (set) set.root.visible = was.visible; if (world.set === set) { world.scene.background = was.back; world.scene.fog = was.fog; if (world.r) world.r.toneMappingExposure = was.exposure; } sun.dispose(); };
  root.addEventListener('removed', off); world.add(root);
  return { root, shot: SHOTS[name] || ARENA_SHOT, floor: parts.floor || parts.core || parts.ground || null, parts, json: data, roll, shade, shadeOn(parent, w = 2, d = 2, r = 0) { const m = catcher(w, d, L.shade, r); parent.add(m); return m; }, off };
}
