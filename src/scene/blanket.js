// A tartan blanket that somebody lays over a man who has fallen asleep standing up.
//   const b = blanket(); parent.add(b.root); b.hold(left, right)  hangs from two points · b.lay(actor, ms)  comes down on his back · b.update(dt, t) · b.dispose()
import * as T from './vendor/three.js';

const NX = 26, NY = 20, WIDE = 1.12, LONG = 0.98; // squares, metres
function tartan() {
  const c = document.createElement('canvas'), N = 256, g = c.getContext('2d'); c.width = c.height = N; g.fillStyle = '#7c1f22'; g.fillRect(0, 0, N, N);
  const bands = [[0, 58, '#16324a', 0.62], [58, 6, '#e6b45a', 0.75], [104, 40, '#0f2b22', 0.6], [170, 4, '#f3e6c8', 0.7], [178, 4, '#f3e6c8', 0.7], [212, 26, '#16324a', 0.5]]; for (const [a, w, col, k] of bands) { g.globalAlpha = k; g.fillStyle = col; g.fillRect(a, 0, w, N); g.fillRect(0, a, N, w); }
  /* the twill */ g.globalAlpha = 0.13; g.strokeStyle = '#000'; for (let i = -N; i < N; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + N, N); g.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}
export function blanket() {
  const map = tartan(), geo = new T.PlaneGeometry(WIDE, LONG, NX, NY), at = geo.attributes.position, mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ map, roughness: 0.96, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.4 })), n = at.count, hung = new Float32Array(n * 3), laid = new Float32Array(n * 3); map.repeat.set(3.4, 3); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const A = new T.Vector3(), B = new T.Vector3(), P = [0, 1, 2, 3].map(() => new T.Vector3()); let man = null, k = 0, T0 = 1, hands = null;
  /** between two hands: the top edge sags a little, the rest hangs straight, in folds */
  const hang = (l, r) => { for (let j = 0, i = 0; j <= NY; j++) for (let q = 0; q <= NX; q++, i++) { const u = q / NX, v = j / NY, fold = Math.sin(u * 21 + v * 1.5) * 0.028 * (0.3 + v); hung[i * 3] = l.x + (r.x - l.x) * u; hung[i * 3 + 1] = l.y + (r.y - l.y) * u - 0.07 * Math.sin(u * Math.PI) * (1 - v) - v * LONG * 0.96; hung[i * 3 + 2] = l.z + (r.z - l.z) * u + fold; } };
  /** over him: along his back from the neck to behind his seat, and down on both sides. His own bones say where that is */
  const drape = () => {
    const J = man.body.joints, get = (name, v) => { const j = J[name]; if (j) j.getWorldPosition(v); return !!j; }, ry = man.root.rotation.y, sx = Math.cos(ry), sz = -Math.sin(ry), fx = Math.sin(ry), fz = Math.cos(ry), o = man.root.getWorldPosition(new T.Vector3()); get('chest', A); if (!get('head', B)) B.copy(A).setY(A.y + 0.3);
    if (!get('hips', P[2])) P[2].copy(o).setY(o.y + 0.9); /* side view: s = forward, y */ const S = (v) => (v.x - o.x) * fx + (v.z - o.z) * fz, neck = [S(A) + (S(B) - S(A)) * 0.62, A.y + (B.y - A.y) * 0.62], chest = [S(A), A.y], hip = [S(P[2]), P[2].y], dx = neck[0] - hip[0], dy = neck[1] - hip[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, up = nx > 0 && ny < 0 ? -1 : 1, off = 0.165;
    const line = [[neck[0] + nx * up * (off - 0.05), neck[1] + ny * up * (off - 0.05)], [chest[0] + nx * up * (off + 0.035), chest[1] + ny * up * (off + 0.035)], [hip[0] + nx * up * (off + 0.02), hip[1] + ny * up * (off + 0.02)], [hip[0] - 0.2, hip[1] - 0.16], [hip[0] - 0.22, hip[1] - 0.42]], len = [0]; for (let i = 1; i < line.length; i++) len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const along = (d) => { let i = 1; while (i < line.length - 1 && len[i] < d) i++; const f = Math.min(1.4, (d - len[i - 1]) / Math.max(1e-3, len[i] - len[i - 1])); return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * f, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * f]; };
    for (let j = 0, i = 0; j <= NY; j++) { const v = j / NY, c = along(v * LONG), shoulder = 0.27 - 0.05 * Math.max(0, v - 0.35); for (let q = 0; q <= NX; q++, i++) { const w = (q / NX - 0.5) * WIDE, a = Math.abs(w), over = Math.max(0, a - shoulder), x = Math.sign(w) * (Math.min(a, shoulder) + 0.035 * (1 - Math.exp(-over * 9)) + Math.sin(v * 17 + (w > 0 ? 1 : 0)) * 0.022 * Math.min(1, over * 6)), y = c[1] - 0.05 * Math.pow(Math.min(1, a / shoulder), 3) - over * 0.97 + 0.006 * Math.sin(w * 14 + v * 9); laid[i * 3] = o.x + sx * x + fx * c[0]; laid[i * 3 + 1] = y; laid[i * 3 + 2] = o.z + sz * x + fz * c[0]; } }
  };
  const put = (t) => { const e = k >= 1 ? 1 : k; for (let j = 0, i = 0; j <= NY; j++) for (let q = 0; q <= NX; q++, i++) { /* the middle arrives first, the edges follow; and air under it on the way down */ const late = 0.35 * Math.abs(q / NX - 0.5) * 2, f = Math.max(0, Math.min(1, (e * 1.35 - late) / 1)), s = f * f * (3 - 2 * f), air = 0.16 * Math.sin(Math.PI * s) * (1 - Math.abs(q / NX - 0.5)); at.setXYZ(i, hung[i * 3] + (laid[i * 3] - hung[i * 3]) * s, hung[i * 3 + 1] + (laid[i * 3 + 1] - hung[i * 3 + 1]) * s + air, hung[i * 3 + 2] + (laid[i * 3 + 2] - hung[i * 3 + 2]) * s); } at.needsUpdate = true; geo.computeVertexNormals(); };
  return { root: mesh, get lying() { return k >= 1; },
    hold(l, r) { hands = [l, r]; man = null; k = 0; hang(l, r); put(0); }, lay(actor, ms = 900) { man = actor; T0 = Math.max(0.001, ms / 1000); if (!hands) k = 1; drape(); if (!hands) hung.set(laid); put(0); },
    /** while it hangs it follows the hands, once it lies it breathes with him */ update(dt, t) { if (man) { k = Math.min(1, k + dt / T0); drape(); put(t); } else if (hands) { hang(...hands); put(t); } }, dispose() { geo.dispose(); mesh.material.dispose(); map.dispose(); } };
}
