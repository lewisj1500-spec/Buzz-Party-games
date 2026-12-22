// One skeleton for everybody: contestants, the jungle tribe and the hosts. Units are metres, a player is about 1.6 tall, +Z faces the audience.
import * as T from './vendor/three.js';
/** Joint rest positions relative to the parent. Builders may change the numbers (long ears, short legs) but never the names. */
export const REST = {
  hips: [null, 0, 0.62, 0], spine: ['hips', 0, 0.12, 0], chest: ['spine', 0, 0.22, 0], neck: ['chest', 0, 0.2, 0], head: ['neck', 0, 0.08, 0],
  armL: ['chest', 0.24, 0.12, 0], foreL: ['armL', 0, -0.26, 0], handL: ['foreL', 0, -0.25, 0], armR: ['chest', -0.24, 0.12, 0], foreR: ['armR', 0, -0.26, 0], handR: ['foreR', 0, -0.25, 0],
  legL: ['hips', 0.12, -0.02, 0], shinL: ['legL', 0, -0.28, 0], footL: ['shinL', 0, -0.28, 0], legR: ['hips', -0.12, -0.02, 0], shinR: ['legR', 0, -0.28, 0], footR: ['shinR', 0, -0.28, 0],
  tail: ['hips', 0, 0.02, -0.14], tail2: ['tail', 0, 0, -0.3], tail3: ['tail2', 0, 0, -0.3], earL: ['head', 0.2, 0.3, 0], earR: ['head', -0.2, 0.3, 0],
};
/** make the joints: {root, joints:{name: Group}, rest:{name: Vector3}}. over = {joint:[x,y,z]} for different proportions */
export function makeRig(over = {}) {
  const joints = {}, rest = {}, root = new T.Group();
  for (const [n, [parent, ...p]] of Object.entries(REST)) { const g = new T.Group(); g.name = n; const v = over[n] || p; g.position.set(v[0], v[1], v[2]); g.rotation.order = 'XYZ'; rest[n] = g.position.clone(); joints[n] = g; (parent ? joints[parent] : root).add(g); }
  return { root, joints, rest };
}
