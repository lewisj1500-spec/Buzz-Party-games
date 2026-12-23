// Models and rooms made in Blender (sources in tools/blender/). Light is baked into their pictures, so they look lit by a film crew and cost a weak TV next to nothing.
import * as T from './vendor/three.js';
let loader = null; const files = {};
/** the parsed file, once. await glb('studio') → {scene, animations}; clone parts you want twice. Lives in assets/models/ */
export function glb(name) {
  return files[name] || (files[name] = import('./vendor/GLTFLoader.js').then(({ GLTFLoader }) => { loader = loader || new GLTFLoader(); return loader.loadAsync(`assets/models/${name}.glb`); }).then((g) => { g.scene.traverse((o) => { if (o.geometry) o.geometry.userData.shared = true; if (o.material) for (const k in o.material) if (o.material[k] && o.material[k].isTexture) o.material[k].userData.shared = true; }); return g; }).catch((e) => { delete files[name]; throw e; }));
}
/** a room with its light in the picture: every material becomes plain (unlit, already graded). names: objects that must stay real, lit materials */
export function baked(root, { lit = [] } = {}) {
  root.traverse((o) => { if (!o.isMesh || lit.includes(o.name)) return; const m = o.material, b = new T.MeshBasicMaterial({ map: m.map || m.emissiveMap, color: m.map || m.emissiveMap ? 0xffffff : m.color, transparent: m.transparent, alphaTest: m.alphaTest, side: m.side, toneMapped: false, fog: false }); if (b.map) { b.map.anisotropy = 4; b.map.colorSpace = T.SRGBColorSpace; } o.material = b; o.castShadow = o.receiveShadow = false; }); return root;
}
