// What of a picture counts and may never be covered by anybody of the crew: somebody's name plate, score or face, a question, an answer, words. Numbers only, so that tools/cards.test.mjs can try it with every picture of the studio.
import { WHEEL } from '../sets/studio-areas.js';
const W = 1920, H = 1080, EDGE = 8;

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
/** b, taken: rectangles [left, top, right, bottom] in px of 1920 x 1080 → b is whole on the picture and covers none of them */
export const free = (b, taken) => b[0] >= EDGE && b[1] >= EDGE && b[2] <= W - EDGE && b[3] <= H - EDGE && !taken.some((r) => b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]);

/** Where somebody with a card can be at the back of a picture: { x, z: the place, y: on a rung of the ladder that high, from: [x, z] where they come from, out of the picture }. In this order; tried in each picture (docs/STAGE.md) */
const byWheel = (x, o) => { const [cx, , cz] = WHEEL.center, c = Math.cos(WHEEL.ry), s = Math.sin(WHEEL.ry); return { x: cx + x * c + o * s, z: cz - x * s + o * c, y: 1.434 }; };
export const WINGS = {
  /* behind everybody, over their heads: Gary has been up there all along */ wheel: [byWheel(-2.72, -1.6), byWheel(2.9, -1.6)],
  arrive: [{ x: -2.85, z: -6.7, y: 0, from: [-5.2, -6.7] }, { x: 2.85, z: -6.7, y: 0, from: [5.2, -6.7] }],
  host: [{ x: 2.75, z: -6.3, y: 0, from: [5.6, -6.3] }],
};
/** what of somebody at the place q has to be seen by a camera at eye [x, z]: the card and the face over it → [left, top, right, bottom], or null: behind it */
export function card(q, eye, see) {
  const ry = Math.atan2(eye[0] - q.x, eye[1] - q.z), c = Math.cos(ry), s = Math.sin(ry); let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
  for (const i of [-0.37, 0.37]) for (const y of [0.8, 1.95]) { const p = see(q.x + i * c + 0.3 * s, q.y + y, q.z - i * s + 0.3 * c); if (!p) return null; a = Math.min(a, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[0]); d = Math.max(d, p[1]); }
  return [a, b, e, d];
}
