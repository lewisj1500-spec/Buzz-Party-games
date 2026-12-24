// Where things are in the studio. One room, five places the camera can travel between; the numbers match tools/blender/studio_set.py.
const W = [6.13, 6.14], RY = -1.913, F = [-0.942, -0.336];
const at = (c, f, side, out, y = 0) => [c[0] + f[1] * side + f[0] * out, y, c[1] - f[0] * side + f[1] * out]; // side: metres to the viewer's right, out: towards the camera
/** the big screen: a flat 16:9 wall. It splits in the middle and slides apart when the gate opens */
export const BOARD = { center: [0, 3.525, -9.6], width: 7.2, height: 4.05 };
/** the wheel's plinth: 3 m wide, 1.2 m deep, its top 0.18 m up. ry turns something that faces +Z towards the camera of this area */
export const WHEEL = { center: [W[0], 0.18, W[1]], width: 3, ry: RY };
export const AREAS = {
  podiums: { pos: [-4.5, 0.92, 6.75], look: [0.14, 1.36, 0], fov: 24.5 },
  wheel: { pos: [-1, 1.8, 3.6], look: [6.13, 1.42, 6.0], fov: 28, center: [W[0], 0, W[1]] },
  board: { pos: [0, 2.2, -0.4], look: [0, 2.6, -9.6], fov: 42, center: [0, 0, -7] },
  chase: { pos: [1, 1.7, 3.6], look: [-6.13, 1.2, 6.0], fov: 29, center: [-W[0], 0, W[1]] },
  gate: { pos: [0, 2.5, -1.5], look: [0, 3.35, -9.6], fov: 40, center: [0, 0, -8], through: { pos: [0, 3.2, -15], look: [0, 3.2, -22], fov: 48 } },
};
const spot = (pos, ry) => ({ pos, ry }), L = [-W[0], W[1]], FL = [0.942, -0.336];
/** places for up to five contestants and the host: {players: [{pos, ry}], host: {pos, ry}} */
export const PLACES = {
  podiums: { players: [-2, -1, 0, 1, 2].map((i) => spot([i * 1.15, 0.3, 0], 0)), host: spot([3.55, 0.3, -0.15], -0.5) },
  // whoever spins stands on the left where the pointer is, the others on both sides, a step behind, turned towards the wheel
  wheel: { players: [[-2.3, 0.55, 0.5], [-3.15, -0.4, 0.45], [2.25, -0.35, -0.45], [-3.95, -0.7, 0.5], [3.35, -0.6, -0.5]].map(([x, o, t]) => spot(at(W, F, x, o), RY + t)), host: spot(at(W, F, 2.25, 0.5), RY - 0.35) },
  board: { players: [-2, -1, 0, 1, 2].map((i) => spot([i * 1.25, 0, -7.3], 0)), host: spot([4.0, 0, -6.4], -0.4) },
  // the first two face each other across the strip of light, the rest wait behind the first; the host stands in the middle, behind the strip
  chase: { players: [spot(at(L, FL, -2.6, 0), -RY + 1.35), spot(at(L, FL, 2.6, 0), -RY - 1.35), ...[0, 1, 2].map((i) => spot(at(L, FL, -3.3 - i * 0.45, -0.9 - i * 0.35), -RY + 0.9))], host: spot(at(L, FL, 0, -1.5), -RY) },
  gate: { players: [-2, -1, 0, 1, 2].map((i) => spot([i * 1.3, 0, -6.2], Math.PI)), host: spot([4.0, 0, -5.8], -2.6) },
};
