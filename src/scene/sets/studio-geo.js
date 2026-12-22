// Small geometry helpers for the studio: paint parts with vertex colours and melt them into one mesh, so big things stay one draw call.
import * as T from '../vendor/three.js';
/** one part: geometry + colour + place. o: {p, r, s, tag, side, em} → tag, side and em (own light) end up in the aTag / aSide / aEm attributes */
export function part(geo, color, o = {}) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]))), new T.Vector3(...(o.s || [1, 1, 1]))));
  return { geo, color: new T.Color(color), tag: o.tag || 0, side: o.side || 0, em: o.em || 0 };
}
export function melt(parts) {
  let n = 0, k = 0; for (const p of parts) { n += p.geo.attributes.position.count; k += p.geo.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), tag = new Float32Array(n), side = new Float32Array(n), em = new Float32Array(n), idx = new Uint32Array(k); let v = 0, i = 0;
  for (const p of parts) {
    const c = p.geo.attributes.position.count; pos.set(p.geo.attributes.position.array, v * 3); nor.set(p.geo.attributes.normal.array, v * 3);
    for (let j = 0; j < c; j++) { p.color.toArray(col, (v + j) * 3); tag[v + j] = p.tag; side[v + j] = p.side; em[v + j] = p.em; }
    const a = p.geo.index.array; for (let j = 0; j < a.length; j++) idx[i++] = a[j] + v; v += c; p.geo.dispose();
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.setAttribute('aTag', new T.BufferAttribute(tag, 1)); g.setAttribute('aSide', new T.BufferAttribute(side, 1)); g.setAttribute('aEm', new T.BufferAttribute(em, 1)); g.setIndex(new T.BufferAttribute(idx, 1)); g.userData.shared = true; return g;
}
/** steady random numbers, so the studio looks the same every time */
export const dice = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
/** a strip between two arcs: from (r0,y0) to (r1,y1) over angles a0..a1, measured from straight back (-z), about (0, cz) */
export function arc(r0, y0, r1, y1, a0, a1, seg, cz) {
  const g = new T.BufferGeometry(), p = [], n = [], ix = [], l = Math.hypot(r1 - r0, y1 - y0), nr = -(y1 - y0) / l, ny = (r1 - r0) / l;
  for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg, s = Math.sin(a), c = -Math.cos(a); p.push(s * r0, y0, cz + c * r0, s * r1, y1, cz + c * r1); n.push(s * nr, ny, c * nr, s * nr, ny, c * nr); if (i < seg) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
}
