// Any contestant in any player's colour. Their pictures keep each cloth in a field of its own, laid out by the tailors in tools/blender/base_*.py,
// so nothing has to be masked: the fields of the coloured garment are dyed and hair, skin, eyes and the quiet clothes cannot be touched.
// The weave, the folds and the darker trimmings stay, because every point keeps its brightness relative to the cloth.
import * as T from '../vendor/three.js';

const PATCH = [1575, 1492, 464, 548], cell = (i) => [1382 + (i % 10) * 66, 1354 + Math.floor(i / 10) * 66, 66, 66], cap = (i) => [18 + (i % 5) * 66, 1678 + Math.floor(i / 5) * 66, 64, 64];
// in the order of PLAYER_LOOKS: whose, the colour of the cloth, its fields in a picture of 2048
const CLOTH = [
  { rgb: [189, 8, 9], at: [PATCH, cell(0), cell(1)] }, // the suit and its lapels
  { rgb: [8, 41, 158], at: [[8, 1886, 340, 156], cap(0), cap(7), cap(11)] }, // the shirt, the cap, the shoes
  { rgb: [245, 168, 8], at: [PATCH, cell(0), cell(1), cell(4), cell(15)] }, // the suit, its lapels, the shoes
  { rgb: [5, 107, 43], at: [PATCH, cell(0), cell(1), cell(5), cell(9)] }, // the blazer, its lapels, the shoes, the lining
  { rgb: [230, 214, 179], at: [PATCH, cell(0)] }, // the suit
];
const light = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b, made = {}, id = (who, look) => who + '|' + look;

function paint(map, who, look) {
  const im = map.image, W = im.width, k = W / 2048, c = document.createElement('canvas'), from = CLOTH[who], to = CLOTH[look].rgb, L = light(...from.rgb); c.width = W; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  for (const f of from.at) { const [x, y, w, h] = f.map((v) => Math.round(v * k)), d = g.getImageData(x, y, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const q = Math.min(1.12, Math.max(0.3, light(a[i], a[i + 1], a[i + 2]) / L)); a[i] = to[0] * q; a[i + 1] = to[1] * q; a[i + 2] = to[2] * q; } g.putImageData(d, x, y); }
  const t = new T.CanvasTexture(c); for (const n of ['flipY', 'colorSpace', 'anisotropy', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'generateMipmaps', 'channel']) t[n] = map[n]; t.userData.shared = true; return t;
}
/** the material of `who` in the colour of `look`. Give it back with undye() */
export function dye(mat, who, look) {
  if (who === look || !mat.map || !CLOTH[who] || !CLOTH[look]) return mat;
  const k = id(who, look), e = made[k] || (made[k] = { n: 0, mat: null }); if (!e.mat) { e.mat = mat.clone(); e.mat.map = paint(mat.map, who, look); } e.n++; return e.mat;
}
export function undye(who, look) { const k = id(who, look), e = made[k]; if (!e || --e.n > 0) return; delete made[k]; e.mat.map.dispose(); e.mat.dispose(); }
