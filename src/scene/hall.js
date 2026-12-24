// The place a jungle game is announced in: its own arena, put up while the leaves are closed. The same arena then stays for the game and until the leaves close again, so nobody ever sees the old clearing in between.
//   await hall(world, 'hornets')   builds it; world.hall = { shot, keep }     carry(world)   when the game itself starts: its own copy takes over in the same frame, and stays when the game lets go of it
//   world.clear() (every world.use does it) takes everything down. A game without an arena gets a dark, plain floor with a soft light on it.
import * as T from './vendor/three.js';

const ARENAS = { paint: 'courtyard', shove: 'lagoon', hornets: 'hollow', heist: 'store', creep: 'ravine', chase: 'chase', vines: 'crossing' }, SHOT = { pos: [0, 20.5, 15], look: [0, 0, 0.4], fov: 36 };
function floor() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), k = g.createRadialGradient(128, 128, 10, 128, 128, 126); k.addColorStop(0, 'rgba(104,98,70,1)'); k.addColorStop(0.45, 'rgba(62,66,46,1)'); k.addColorStop(1, 'rgba(10,18,13,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(34, 24), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.y = -0.01; return m;
}
/** lamps like the jungle's own (one sky, two suns), so that no shader is made again */
function plain(world) {
  const root = new T.Group(), sun = new T.DirectionalLight(0xffdcae, 2.7), front = new T.DirectionalLight(0xe8e4d0, 1); sun.position.set(-12, 14, -8); front.position.set(5, 12, 13); sun.castShadow = !world.low; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14.5, right: 14.5, top: 9.5, bottom: -9.5, near: 1, far: 42 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 4;
  root.add(new T.HemisphereLight(0xc3d0c8, 0x5a5a40, 1.3), sun, sun.target, front, front.target); world.set.root.visible = false; world.scene.background = new T.Color(0x0a120d); if (world.scene.fog) { const f = world.scene.fog.clone(); f.near = 900; f.far = 1000; world.scene.fog = f; } if (world.r) world.r.toneMappingExposure = 1; world.add(root); return { root, shot: SHOT };
}
/** where everybody waits, small, in the middle of it */
const ROW = [2.7, 1.4, 0.7], ROWS = { crossing: [2.5, 0, 0], hollow: [2.4, 1.4, -0.7], store: [2.4, 1.4, -0.7], lagoon: [2, 0.4, 0.7], ravine: [2.9, 0.4, 0, -0.3] }; // metres apart, how near, every second one nearer, moved sideways: on the trunk over the river, clear of the stumps and bushes, well on the platform
let row = ROW;
export const waiting = (k, n) => new T.Vector3((k - (n - 1) / 2) * row[0] + (row[3] || 0), 0, row[1] + (k % 2) * row[2]);
export async function hall(world, id) {
  if (!world.on || !world.set || world.name !== 'jungle') return null; const name = ARENAS[id]; let A = null; row = ROWS[name] || ROW;
  if (name) try { A = await (await import('./sets/arena.js')).arena(world, name); } catch (e) { console.warn('hall', name, e.message); } if (!A) A = plain(world);
  if (id === 'shove' && A.parts) { for (const k of ['ring0', 'shade0']) if (A.parts[k]) A.parts[k].visible = false; if (A.shade && A.shade.scale) A.shade.scale.setScalar(5.8 / 7); } // the platform as it is when the game begins
  if (!A.parts || !(A.floor || Object.keys(A.parts).length)) A.root.add(floor()); const h = (world.hall = { root: A.root, shot: A.shot || SHOT, keep: !!name, arena: name && A.parts ? A : null });
  // from the first frame on, also when the way here is skipped: its own camera, and the monkeys small in their places
  world.busyLine = true; world.shot(h.shot, 0); const ps = (world.players || []).filter((p) => world.actor(p)); ps.forEach((p, k) => { const a = world.actor(p); a.root.scale.setScalar(1.3); a.put(waiting(k, ps.length), 0).play('idle').face('happy'); });
  world.clear = () => { delete world.add; delete world.remove; delete world.clear; if (h.sketch) h.sketch.stop(); /* the scene in it: games/_sketches.js */ world.hall = null; world.clear(); }; return h;
}
export function carry(world) {
  const h = world.hall; if (h && h.sketch) h.sketch.stop(); if (!h || !h.keep) return;
  world.add = (o) => {
    if (o !== h.root && /^arena /.test(o.name)) { const s = world.scene, was = [s.background, s.fog, world.r && world.r.toneMappingExposure], old = h.root; h.root = o; delete world.add; world.scene.remove(old); world.extras.delete(old); s.background = was[0]; s.fog = was[1]; if (world.r) world.r.toneMappingExposure = was[2]; world.set.root.visible = false; }
    return Object.getPrototypeOf(world).add.call(world, o);
  };
  world.remove = (o) => { if (o !== h.root) Object.getPrototypeOf(world).remove.call(world, o); };
}
