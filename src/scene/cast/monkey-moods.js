// Faces of the monkeys: MOODS are the plain ones, FURRY what the monkeys make of them, with four more fields: tg tongue out 0-1 · puff cheeks full of air 0-1 · eye [x, y] where they look, + is their own left and up; without it they look about · merry: the eyes close in a bow.
// They are always up to something: at rest one corner of the mouth and one brow sit a little higher, and now and then they look out of the corner of an eye.
/** up/low: lid angles (-1 wide open … 0.45 shut), tilt: slope of the upper lid (+ sad, - cross), by/br: brow height and slant (+ worried, - cross), as: left brow and lid up, right ones down,
 * pu: pupil, ear: lift, fwd, tip droop, m: mouth [half width, opening, corners up, wobble, height, teeth (2 = clenched), tongue, skew], ck: cheeks, tl: tail lift and wag */
const MOODS = {
  idle: { up: -0.8, low: 0.95, tilt: 0, by: 0, br: 0, as: 0.02, pu: 1, ear: [0, 0, 0], m: [0.085, 0, 0.024, 0, 0.1, 1, 0.6, 0.004], ck: 0.25, tl: [1, 0.5] },
  happy: { up: -0.8, low: 0.6, tilt: 0.05, by: 0.035, br: 0.16, as: 0.03, pu: 1.15, ear: [-0.12, 0.12, 0], m: [0.122, 0.112, 0.041, 0, 0.108, 1, 1, 0.006], ck: 1, tl: [1.25, 1.6] },
  sad: { up: -0.6, low: 0.82, tilt: 0.36, by: 0.012, br: 0.62, as: 0.01, pu: 1.3, ear: [1.05, -0.35, 0.9], m: [0.068, 0.022, -0.046, 0.004, 0.088, 0.3, 0.5, 0], ck: -0.1, tl: [0.15, 0.15] },
  shock: { up: -1.25, low: 1.25, tilt: 0, by: 0.085, br: 0.2, as: 0.03, pu: 0.5, ear: [-0.28, 0.25, -0.25], m: [0.066, 0.15, 0.004, 0, 0.112, 0.7, 0.8, 0], ck: -0.35, tl: [1.5, 0.3] },
  think: { up: -0.5, low: 0.72, tilt: 0, by: 0.02, br: -0.05, as: 0.2, pu: 0.92, ear: [0.12, 0, 0.15], m: [0.05, 0, -0.008, 0, 0.1, 1, 0, 0.022], ck: 0.1, tl: [0.9, 0.3] },
  sleep: { up: 0.42, low: 0.46, tilt: 0, by: -0.01, br: 0.12, as: 0, pu: 1, ear: [0.75, -0.1, 0.75], m: [0.04, 0.045, 0, 0, 0.095, 0.4, 0.8, 0.012], ck: 0.2, tl: [0.1, 0.05] },
  angry: { up: -0.42, low: 0.6, tilt: -0.42, by: -0.04, br: -0.75, as: 0.02, pu: 0.68, ear: [0.55, -0.7, -0.1], m: [0.108, 0.07, -0.024, 0, 0.108, 2, 0, 0], ck: 0.45, tl: [1.4, 0.8] },
  dizzy: { up: -0.55, low: 0.85, tilt: 0.1, by: 0.03, br: 0.3, as: 0.22, pu: 0.6, ear: [0.5, 0, 0.5], m: [0.085, 0.055, 0, 0.01, 0.1, 0.8, 1.6, 0.014], ck: 0, tl: [0.6, 0.6] },
  smug: { up: -0.2, low: 0.55, tilt: -0.08, by: 0.02, br: -0.15, as: 0.24, pu: 1, ear: [0.2, 0, 0.1], m: [0.085, 0.012, 0.026, 0, 0.1, 1, 0, 0.03], ck: 0.7, tl: [1.1, 0.7] },
};
/** one flat list, so that moods can melt into each other. ear 7-9, mouth 10-17, tail 18-19 */
const nums = (d) => [d.up, d.low, d.tilt, d.by, d.br, d.as || 0, d.pu, ...d.ear, ...d.m, ...(d.m.length < 8 ? [0.6, 0] : []), ...d.tl, d.ck === undefined ? 0.2 : d.ck];
export const REST = { up: -0.46, low: 0.62, by: 0.008, br: 0.02, as: 0.1, m: [0.104, 0, 0.056, 0, 0.1, 1, 0.6, 0.034], ck: 0.65 };
export const FURRY = Object.assign({}, MOODS, {
  happy: { ...MOODS.happy, up: -0.5, low: 0.5, by: 0.036, br: 0.16, m: [0.122, 0.084, 0.07, 0, 0.108, 1, 1, 0.01], ck: 1.2, merry: 1 },
  laugh: { ...MOODS.happy, up: -0.3, low: 0.3, by: 0.03, br: 0.2, as: 0.02, m: [0.13, 0.125, 0.074, 0, 0.108, 1, 1, 0.006], ck: 1.4, merry: 1 },
  grin: { up: -0.34, low: 0.4, tilt: -0.14, by: 0.004, br: -0.3, as: 0.17, pu: 0.96, ear: [0.15, 0.1, 0], m: [0.13, 0.03, 0.08, 0, 0.1, 1, 0, 0.05], ck: 1.1, tl: [1.3, 1.1], eye: [0.5, -0.02] },
  smug: { ...MOODS.smug, up: -0.12, low: 0.44, tilt: -0.06, by: 0.012, br: -0.14, as: 0.2, m: [0.11, 0, 0.066, 0, 0.1, 1, 0, 0.055], ck: 1, eye: [0.36, 0.03] },
  innocent: { up: -0.74, low: 0.92, tilt: 0.2, by: 0.042, br: 0.42, as: 0.02, pu: 1.14, ear: [0.1, 0, 0.2], m: [0.062, 0, 0.04, 0, 0.1, 1, 0, 0.012], ck: 0.3, tl: [0.9, 0.9], eye: [0.3, 0.42] },
  tongue: { up: -0.4, low: 0.44, tilt: -0.05, by: 0.02, br: 0.05, as: 0.26, pu: 1, ear: [0.1, 0.2, 0], m: [0.118, 0.05, 0.064, 0, 0.1, 1, 1, 0.02], ck: 1.1, tl: [1.3, 1.4], tg: 1, eye: [0, 0] },
  gasp: { ...MOODS.shock, up: -1.05, low: 1.1, by: 0.075, br: 0.24, pu: 0.72, m: [0.05, 0.13, 0.03, 0, 0.112, 0.7, 0.8, 0], eye: [0, 0] },
  shock: { ...MOODS.shock, m: [0.066, 0.15, 0.02, 0, 0.112, 0.7, 0.8, 0], pu: 0.6 },
  cross: { up: -0.34, low: 0.52, tilt: -0.36, by: -0.036, br: -0.7, as: 0.03, pu: 0.86, ear: [0.5, -0.6, 0], m: [0.06, 0, 0.002, 0, 0.1, 1, 0, 0.006], ck: 0.2, tl: [1.3, 0.9], puff: 1, eye: [0, -0.04] },
  angry: { ...MOODS.angry, m: [0.112, 0.06, 0.004, 0, 0.108, 1, 0, 0], ck: 0.6, eye: [0, 0] },
  sulk: { up: -0.22, low: 0.62, tilt: 0.14, by: -0.014, br: -0.12, as: 0.05, pu: 1.05, ear: [0.9, -0.3, 0.7], m: [0.074, 0, -0.014, 0, 0.1, 1, 0, 0.012], ck: 0, tl: [0.3, 0.2], puff: 0.5, eye: [-0.5, -0.14] },
  sleep: { ...MOODS.sleep, up: 0.68, low: 0.25, m: [0.07, 0.02, 0.044, 0, 0.1, 1, 0.8, 0.012] },
  sad: { ...MOODS.sad, up: -0.3, low: 0.74, m: [0.074, 0, -0.026, 0, 0.09, 1, 0, 0], ck: -0.2 },
  think: { ...MOODS.think, m: [0.06, 0, 0.012, 0, 0.1, 1, 0, 0.04], eye: [0.4, 0.36] },
});
/** as one flat list for melting: 0-20 as nums(), 21 tongue, 22 cheeks */
export const furryNums = (d) => nums(d).concat([d.tg || 0, d.puff || 0]);
