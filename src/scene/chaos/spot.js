// Where a card may come up from below without covering anything that counts: nobody's name plate, score or face, no question, no answer, no words. Numbers only, so that tools/cards.test.mjs can try it with every picture of the studio.
/** width of a card : its height */ export const RATIO = 1.4;
/** how wide it is on the picture, best first; smaller than the last one nobody can read it from the sofa */ export const SIZES = [0.27, 0.245, 0.22, 0.195];
const W = 1920, H = 1080, FOOT = 10, /* px it stands above the lower edge, or hangs below the upper one */ UNDER = 132; // or below the line at the top

/** the name plate on a podium, in metres from where its owner stands: half its width, height of its middle over the step, half its height, how far in front */
export const PLATE = { w: 0.345, y: 0.688, h: 0.185, z: 0.58 };
/** what has to stay free of everybody: list of { x, y, z, top }: where they stand (y: the step), top: how high their head goes. see(x, y, z) → [px, py], or null behind the camera */
export function people(list, see) {
  const R = [], add = (pts) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of pts) { const q = see(...p); if (!q) return; a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } if (c > 0 && a < W && d > 0 && b < H) R.push([a, b, c, d]); };
  for (const s of list) {
    if (s.plate !== false) { const { w, y, h, z } = PLATE, P = []; for (const i of [-1, 1]) for (const j of [-1, 1]) P.push([s.x + i * w, s.y + y + j * h, s.z + z]); add(P); }
    const P = []; for (const i of [-1, 1]) for (const k of [-0.2, 0.2]) for (const y of [s.y + (s.plate === false ? 0.75 : 0.98), s.top]) P.push([s.x + i * 0.27, y, s.z + k]); add(P);
  } return R;
}
/** the rectangle of a card at this spot, a little more than it takes: it hangs askew */
export const cover = (e) => { const w = e.w * W, h = w / RATIO; return [e.x * W - w * 0.54, e.y * H - h * 0.56, e.x * W + w * 0.54, e.y * H + h * 0.56]; };
export const hits = (e, taken) => { const c = cover(e); return taken.some((r) => c[0] < r[2] && c[2] > r[0] && c[1] < r[3] && c[3] > r[1]); };
/** taken: rectangles [left, top, right, bottom] in px of 1920 x 1080. wish: where one would like to have it, 0…1 across. → { x, y, w } (middle and width, 0…1), or null: no room. high: let down from above instead */
export function spot(taken, wish = 0.5, high = false) {
  for (const w of SIZES) for (const top of high ? [FOOT, UNDER] : [0]) {
    const h = w * W / RATIO, y = high ? (top + h * 0.56) / H : (H - FOOT - h / 2) / H, half = w * 0.55; let best = null, near = 9;
    for (let x = half; x <= 1 - half + 1e-6; x += 0.0125) { const e = { x, y, w }, d = Math.abs(x - wish); if (d < near && !hits(e, taken)) { best = e; near = d; } } if (best) return best;
  } return null;
}
