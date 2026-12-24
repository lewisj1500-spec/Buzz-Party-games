// The files of the monkeys (tools/blender/monkey2_make.py): one mesh and three small grey pictures each. What they mean and how the colours are mixed from them: monkey-fur.js.
import * as T from '../vendor/three.js';
import { get } from '../../shared/fetch.js';
const DATA = {}, wait = {};
export const LOW = /[?&]gfx=low/.test(location.search) || (!/[?&]gfx=high/.test(location.search) && /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast|Android|iPhone|iPad/i.test(navigator.userAgent));
/** the file of one of them; whose it is: monkeyOf() in brand.js */
export function fetchMonkey(k = 0) {
  return wait[k] || (wait[k] = get('assets/models/monkey-' + k + '.bin').then(unpack).then((d) => (DATA[k] = d), (e) => { wait[k] = null; throw e; }));
}
export const monkeyData = (k) => DATA[k];
/** nobody plays this one any more: out of the memory */
export function forgetMonkey(k, each) { const d = DATA[k]; if (!d) return; delete DATA[k]; wait[k] = null; d.g.dispose(); for (const n in d.pic) { each(d.pic[n].value); d.pic[n].value.dispose(); } }
async function unpack(buf) {
  const hl = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), n = h.n, g = new T.BufferGeometry(), pic = {}; let o = 4 + hl;
  const take = (C, k) => { const a = new C(buf, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a; }, put = (name, a, k, norm) => g.setAttribute(name, new T.BufferAttribute(a, k, norm));
  const p = take(Int16Array, n * 3), uv = take(Uint16Array, n * 2), ix = take(Uint16Array, h.t * 3), nn = take(Int8Array, n * 3), a = take(Uint8Array, n * 4), j = take(Uint8Array, n * 4), w = take(Uint8Array, n * 4), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = p[i] / 20000;
  put('position', P, 3); put('uv', uv, 2, true); put('normal', new Float32Array(nn).map((x) => x / 127), 3); put('aKind', a, 4); put('skinIndex', new Uint16Array(j), 4); put('skinWeight', new Float32Array(w).map((x) => x / 255), 4); g.setIndex(new T.BufferAttribute(ix, 1));
  for (const [name, size] of h.pics) {
    const img = await createImageBitmap(new Blob([take(Uint8Array, size)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = new T.Texture(img); t.format = T.RedFormat; t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = LOW ? 1 : 4; t.needsUpdate = true; t.userData.shared = true; pic[name] = { value: t };
  }
  if (h.tufts) tufts(h, g, take);
  return { h, g, pic };
}
/** the small tufts that stand on the fur: a line each in the file, four corners each here. On a small device every second one, and wider */
function tufts(h, g, take) {
  const all = h.tufts, p = take(Int16Array, all * 3), d = take(Int8Array, all * 6), b = take(Uint8Array, all * 15), n = LOW ? all >> 1 : all, o = h.n, N = o + n * 4, A = {}, ix = new Uint16Array(h.t * 3 + n * 6), v = [0, 0, 0];
  for (const [k, s] of [['position', 3], ['uv', 2], ['normal', 3], ['aKind', 4], ['skinIndex', 4], ['skinWeight', 4]]) { const was = g.attributes[k], a = new was.array.constructor(N * s); a.set(was.array); A[k] = a; g.setAttribute(k, new T.BufferAttribute(a, s, was.normalized)); }
  ix.set(g.index.array); for (let i = 0; i < n; i++) {
    const e = d.subarray(i * 6, i * 6 + 6), q = b.subarray(i * 15, i * 15 + 15), le = q[0] / 2550, wd = (q[1] / 4250) * (LOW ? 1.35 : 1), li = q[2] / 255, s = [(e[1] * e[5] - e[2] * e[4]) / 16129, (e[2] * e[3] - e[0] * e[5]) / 16129, (e[0] * e[4] - e[1] * e[3]) / 16129];
    for (let c = 0; c < 4; c++) { const j = o + i * 4 + c, end = c > 1 ? 1 : 0, sd = c % 2 ? 0.5 : -0.5, along = end ? le * Math.cos(li) : -0.08 * le, out = end ? le * Math.sin(li) : -0.0015;
      for (let x = 0; x < 3; x++) { v[x] = p[i * 3 + x] / 20000 + (e[3 + x] / 127) * along + (e[x] / 127) * out + s[x] * wd * sd; A.position[j * 3 + x] = v[x]; A.normal[j * 3 + x] = e[x] / 127; }
      A.uv[j * 2] = ((q[3] + 0.5 + sd * 0.94) / 8) * 65535; A.uv[j * 2 + 1] = h.band[end] * 65535; A.aKind[j * 4] = q[4]; A.aKind[j * 4 + 1] = 11; A.aKind[j * 4 + 2] = q[5]; A.aKind[j * 4 + 3] = q[6]; for (let x = 0; x < 4; x++) { A.skinIndex[j * 4 + x] = q[7 + x]; A.skinWeight[j * 4 + x] = q[11 + x] / 255; } }
    const a = o + i * 4; ix.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], h.t * 3 + i * 6); }
  g.setIndex(new T.BufferAttribute(ix, 1)); h.solid = h.t * 3; h.t += n * 2; h.n = N;
}
