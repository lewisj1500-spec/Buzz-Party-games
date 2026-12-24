// What stands about in a studio and isn't meant to be in the picture: the big camera on its pedestal.
import * as T from '../vendor/three.js';
import { Bench, lathe, smooth, tube, box, ball } from './kit.js';

const COAL = '#23252c', COAL2 = '#2f323b', PALE = '#8f96a6', NAVY = '#1d2f66';
/** Looks towards +z, the lens 1.62 m up. Whoever drives it stands behind it, face at the finder, and can reach round the column. Its foot is at 0, 0, 0 */
export function camera() {
  const b = new Bench(), H = 1.62;
  // skirt, wheels under it, the column in three draws
  b.solid(lathe(smooth([[0, 0.17], [0.2, 0.17], [0.34, 0.135], [0.38, 0.1], [0.38, 0.035], [0.35, 0.03]], 0.02, 3), 30), [COAL, COAL2], 'plastic', [0, 0, -0.12]);
  b.solid(new T.TorusGeometry(0.382, 0.008, 6, 48).rotateX(Math.PI / 2), PALE, 'steel', [0, 0.098, -0.12]);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; b.solid(new T.CylinderGeometry(0.045, 0.045, 0.05, 14).rotateZ(Math.PI / 2), '#101114', 'rubber', [0.27 * Math.sin(a), 0.045, -0.12 + 0.27 * Math.cos(a)], a); }
  b.solid(lathe([[0.1, 0.16], [0.1, 0.62], [0.1, 0.62], [0.105, 0.63], [0.105, 0.665], [0.08, 0.67], [0.08, 0.67], [0.074, 0.68], [0.074, 1.0], [0.074, 1.0], [0.08, 1.005], [0.08, 1.03], [0.056, 1.035], [0.056, 1.035], [0.052, 1.04], [0.052, 1.34]], 22), [COAL2, PALE], 'tin', [0, 0, -0.12]);
  b.solid(new T.TorusGeometry(0.16, 0.012, 8, 40).rotateX(Math.PI / 2), COAL, 'rubber', [0, 0.7, -0.12]); for (let i = 0; i < 3; i++) { const a = i * 2.094; b.solid(box(0.012, 0.012, 0.14, 0.004), PALE, 'steel', [0.1 * Math.sin(a), 0.7, -0.12 + 0.1 * Math.cos(a)], a); }
  // the head it tips on
  b.solid(box(0.17, 0.05, 0.24, 0.014), COAL, 'plastic', [0, 1.355, -0.1]); for (const x of [-1, 1]) b.solid(new T.CylinderGeometry(0.055, 0.055, 0.03, 22).rotateZ(Math.PI / 2), PALE, 'tin', [x * 0.1, 1.4, -0.1]);
  b.solid(box(0.15, 0.06, 0.3, 0.012), COAL2, 'plastic', [0, 1.42, -0.08]);
  // the body, a plate in our blue, a handle, the finder
  b.solid(box(0.27, 0.27, 0.46, 0.026), [COAL, COAL2], 'rubber', [0, H - 0.015, -0.1]); for (const x of [-1, 1]) { b.solid(box(0.008, 0.13, 0.3, 0.003), NAVY, 'lacquer', [x * 0.137, H, -0.1]); b.solid(box(0.006, 0.012, 0.3, 0.002), '#c99b45', 'brass', [x * 0.14, H - 0.075, -0.1]); }
  b.solid(tube([[0, H + 0.11, 0.06], [0, H + 0.185, 0.03], [0, H + 0.19, -0.1], [0, H + 0.185, -0.22], [0, H + 0.11, -0.25]], 0.012, 20, 8), COAL, 'rubber');
  b.solid(box(0.23, 0.15, 0.05, 0.012), COAL, 'plastic', [0, H + 0.02, -0.355]);
  // the lens: a long barrel with ribbed rings, a shade in front of it, glass deep inside
  b.solid(lathe([[0.05, 0], [0.092, 0], [0.092, 0], [0.092, 0.05], [0.092, 0.05], [0.101, 0.055], [0.101, 0.095], [0.092, 0.1], [0.092, 0.1], [0.092, 0.14], [0.092, 0.14], [0.104, 0.145], [0.104, 0.2], [0.104, 0.2], [0.09, 0.2], [0.084, 0.13]], 34).rotateX(Math.PI / 2), COAL, 'plastic', [0, H, 0.12]);
  b.solid(new T.TorusGeometry(0.1, 0.004, 6, 40), '#c99b45', 'brass', [0, H, 0.245]);
  b.solid(ball(0.082, 26, 12).scale(1, 1, 0.34), ['#05070f', '#14224a'], 'lacquer', [0, H, 0.246]);
  for (const [x, y, w, h, r] of [[0, 0.128, 0.34, 0.01, [0.2, 0, 0]], [0, -0.128, 0.34, 0.01, [-0.2, 0, 0]], [-0.17, 0, 0.01, 0.26, [0, 0.2, 0]], [0.17, 0, 0.01, 0.26, [0, -0.2, 0]]]) b.solid(box(w, h, 0.13, 0.004), '#15161a', 'cloth', [x, H + y, 0.37], r);
  // the light that says: this one is on
  b.solid(box(0.075, 0.03, 0.035, 0.008), COAL, 'plastic', [0, H + 0.145, 0.1]); b.solid(box(0.06, 0.02, 0.01, 0.004), '#ff2a1c', 'glow', [0, H + 0.146, 0.119]);
  b.solid(tube([[0.09, H - 0.08, -0.33], [0.2, 1.3, -0.46], [0.16, 0.8, -0.42], [0.24, 0.3, -0.5], [0.34, 0.03, -0.62], [0.75, 0.014, -0.9], [1.3, 0.014, -0.8]], 0.011, 40, 6), '#17181c', 'rubber');
  return b.build();
}
