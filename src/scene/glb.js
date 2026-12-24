// Models and rooms made in Blender (sources in tools/blender/). Light is baked into their pictures, so they look lit by a film crew and cost a weak TV next to nothing.
import * as T from './vendor/three.js';
import { get, thin, hold, able, SQUEEZED } from '../shared/fetch.js';
const SMALL = /[?&]gfx=low/.test(location.search) || (!/[?&]gfx=high/.test(location.search) && /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast|Android|iPhone|iPad/i.test(navigator.userAgent));
let loader = null; const files = {}, slots = ['map', 'emissiveMap', 'normalMap', 'aoMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'bumpMap', 'lightMap'];
/** the pictures of a file, each once */
const pictures = (g) => { const all = new Set(); g.scene.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) for (const k of slots) if (m[k] && m[k].isTexture) all.add(m[k]); }); return all; };
/** on a television with little memory the large pictures are halved: it draws fewer points than that anyway, and a quarter of the memory is what lets a whole evening fit in */
export async function halve(t, over = 1.2e6) {
  const i = t.image, w = i && (i.naturalWidth || i.width), h = i && (i.naturalHeight || i.height); if (!SMALL || !w || w * h <= over || typeof createImageBitmap === 'undefined') return t;
  try { const small = await createImageBitmap(i, { resizeWidth: Math.round(w / 2), resizeHeight: Math.round(h / 2), resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (small.width < w) { t.image = small; t.needsUpdate = true; if (i.close) i.close(); } } catch (e) { /* then it stays large */ } return t;
}
/** the parsed file, once. await glb('studio') → {scene, animations}; clone parts you want twice. Lives in assets/models/ */
export function glb(name) {
  return files[name] || (files[name] = import('./vendor/GLTFLoader.js').then(({ GLTFLoader }) => { loader = loader || new GLTFLoader(); return (SQUEEZED.test(name) ? thin : get)(`assets/models/${name}.glb`).then((b) => loader.parseAsync(b, 'assets/models/')); }).then(async (g) => { const each = new Map([...pictures(g)].map((t) => [t.source, t])); for (const t of each.values()) await halve(t); g.scene.traverse((o) => { if (o.geometry) o.geometry.userData.shared = true; if (o.material) for (const k in o.material) if (o.material[k] && o.material[k].isTexture) o.material[k].userData.shared = true; }); return g; }).catch((e) => { delete files[name]; throw e; }));
}
/** fetched while the line is free, and kept until glb() asks for it */
export const early = (name) => hold(`assets/models/${name}.glb${able && SQUEEZED.test(name) ? '.gz' : ''}`);
/** nobody needs this one for a while: its pictures and shapes leave the memory. Asking for it again fetches it again, mostly out of the browser's own store. Whatever is still being shown is simply sent to the graphics card once more */
export function forget(name, each = () => {}) { const f = files[name]; if (!f) return; delete files[name]; f.then((g) => { g.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const t of pictures(g)) { each(t); t.dispose(); } }, () => {}); }
/** a room with its light in the picture: every material becomes plain (unlit, already graded). names: objects that must stay real, lit materials */
export function baked(root, { lit = [] } = {}) {
  root.traverse((o) => { if (!o.isMesh || lit.includes(o.name)) return; const m = o.material, b = new T.MeshBasicMaterial({ map: m.map || m.emissiveMap, color: m.map || m.emissiveMap ? 0xffffff : m.color, transparent: m.transparent, alphaTest: m.alphaTest, side: m.side, toneMapped: false, fog: false }); if (b.map) { b.map.anisotropy = 4; b.map.colorSpace = T.SRGBColorSpace; } o.material = b; o.castShadow = o.receiveShadow = false; }); return root;
}
