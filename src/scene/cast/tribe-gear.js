// What the monkeys are made to: proportions, ears, coat. All five are the same size and shape, only the colour differs, so nobody has a better or worse one.
// Head space: eyes at y 0.29, crown at y 0.51, ears leave at x ±0.215 y 0.27.
import { limb } from './tribe-sculpt.js';

/** a round, saucer-like ear */
const wide = (len, w) => (u) => w * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.47) / 0.53, 2))) + 0.028 * Math.max(0, 1 - u * 3);
/** lean: how far the ears lie outwards, fwd: turned to the front, droop: tip */
export const EAR = { len: 0.165, w: wide(0.165, 0.09), lean: 1.36, fwd: 0.12, droop: 0, cup: 0.5 };
/** leg length of one segment, tor torso length, bel/che belly and chest size, arm segment, thick limbs, head, hand and foot size, size overall */
export const BUILD = { leg: 0.215, tor: 1.08, bel: [1.05, 1, 1.06], che: 1.0, arm: 0.31, thick: 0.86, head: 0.94, hand: 0.76, foot: 0.8, size: 1 };
/** fur: [strands per metre, curl, tufts, gloss], coat: length of it */
export const STYLE = { idle: { m: [0.075, 0, 0.018, 0, 0.112, 1], up: -0.72 }, fur: [4.4, 0, 0.25, 0.12], coat: 0.9, iris: '#6b3d1c', skin: '#bd9071', pad: '#7d5644', paw: '#6f4a39' };
/** the little crest on top */
export const crest = () => [[0, 0.03, 0.02, 0.1], [0.028, 0.0, 0.05, 0.075], [-0.03, 0.0, -0.045, 0.08], [0.0, -0.05, 0.01, 0.07]].map(([x, z, dx, h]) => limb('head', [x, 0.47, z], [x + dx, 0.5 + h * 0.75, z + 0.03], 0.045, 0.008, { k: 0.04 }));
/** how a body this size carries itself on the move: [heavy, lanky, fizzy] 0-1 */
export const GAIT = [0.1, 0.3, 0.1];
