// Any contestant in any player's colour. Their pictures keep each cloth in a field of its own, laid out by the tailors in tools/blender/base_*.py,
// so nothing has to be masked: the fields of the coloured garment are dyed and hair, skin, eyes and the quiet clothes cannot be touched.
// The weave, the folds and the darker trimmings stay, because every point keeps its brightness relative to the cloth.
import * as T from '../vendor/three.js';

const PATCH = [1575, 1492, 464, 548], cell = (i) => [1382 + (i % 10) * 66, 1354 + Math.floor(i / 10) * 66, 66, 66];
// in the order of NAMES in contestants.js (the first five are the colours to choose from as well): whose, the colour of the cloth, its fields in a picture of 2048
const CLOTH = [
  { rgb: [163, 22, 26], at: [PATCH, cell(0), cell(1)] }, // the suit and its lapels
  { rgb: [26, 51, 143], at: [[1244, 4, 800, 872], [4, 884, 2040, 64], [640, 1222, 352, 352], [1130, 956, 30, 30], [4, 1584, 1124, 460]] }, // the shirt, the cap, the shoes
  { rgb: [224, 158, 36], at: [PATCH, cell(0), cell(1), cell(4), cell(15)] }, // the suit, its lapels, the shoes
  { rgb: [11, 102, 61], at: [[1244, 4, 800, 872], [4, 884, 2040, 64], [1100, 956, 30, 30], [4, 1584, 1124, 460]] }, // the blazer, its lapels, the shoes
  { rgb: [219, 204, 176], at: [PATCH, cell(0)] }, // the suit
  { rgb: [189, 8, 9], at: [[1244, 4, 800, 872], [4, 884, 2040, 64], [1290, 956, 754, 1088], [4, 1584, 1124, 460]] }, // the wrap dress
  { rgb: [189, 8, 9], at: [[1244, 4, 800, 872], [4, 884, 2040, 64]] }, // the knitted tank top
  { rgb: [189, 8, 9], at: [[1244, 4, 800, 872], [4, 884, 2040, 64], [4, 1584, 1124, 460]] }, // the blouson
  { rgb: [189, 8, 9], at: [[1244, 4, 800, 872], [4, 884, 2040, 64], [4, 1584, 1124, 460]] }, // the work shirt; the braces stay as they are
  { rgb: [189, 8, 9], at: [[1244, 4, 800, 872], [4, 884, 2040, 64]] }, // the long sleeveless coat
  { rgb: [151, 7, 7], at: [[1244, 4, 800, 872], [4, 884, 2040, 64], [4, 1584, 1124, 460]] }, // the smoking jacket, its quilted collar, cuffs and cords; the scarf stays
  { rgb: [189, 8, 9], at: [[1244, 4, 800, 872], [4, 884, 2040, 64], [1290, 956, 754, 1088], [4, 1584, 1124, 460]] }, // the jumpsuit
];
const light = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b, made = {}, id = (who, look) => who + '|' + look;

function paint(map, who, look) {
  const im = map.image, W = im.width, k = W / 2048, c = document.createElement('canvas'), from = CLOTH[who], to = CLOTH[look].rgb, L = light(...from.rgb); c.width = W; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  for (const f of from.at) { const [x, y, w, h] = f.map((v) => Math.round(v * k)), d = g.getImageData(x, y, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const q = Math.min(1.12, Math.max(0.3, light(a[i], a[i + 1], a[i + 2]) / L)); a[i] = to[0] * q; a[i + 1] = to[1] * q; a[i + 2] = to[2] * q; } g.putImageData(d, x, y); }
  const t = new T.CanvasTexture(c); for (const n of ['flipY', 'colorSpace', 'anisotropy', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'generateMipmaps', 'channel']) t[n] = map[n]; t.userData.shared = true; return t;
}
/** the material of `who` in the colour of `look`. Give it back with undye() */
export function dye(mat, who, look, dress) {
  if (who === look || !mat.map || !CLOTH[who] || !CLOTH[look % 5]) return mat;
  const k = id(who, look), e = made[k] || (made[k] = { n: 0, mat: null }); if (!e.mat) { e.mat = dress ? dress(mat.clone()) : mat.clone(); e.mat.map = paint(mat.map, who, look); } e.n++; return e.mat;
}
export function undye(who, look) { const k = id(who, look), e = made[k]; if (!e || --e.n > 0) return; delete made[k]; e.mat.map.dispose(); e.mat.dispose(); }
