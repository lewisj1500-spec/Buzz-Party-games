// The drinks trolley behind the host, his corner with the plant, and what gathers there in the course of an evening. One thing more after every round, always in the same order, each of them a little less sensible than the one before.
import { Bench, lathe, smooth, pipe, tube, box, ball, V } from './kit.js';
import * as D from './vessels.js';

const INK = D.INK, PI = Math.PI;
/** height of the trolley's upper board, its size */
export const TOP = 1.07, WIDE = 0.86, DEEP = 0.46;
/** arrivals: 0 is what stands there when the show begins, LAST is there at the end of it, however many rounds it has */
export const LAST = 15;
/** height of the corner's upper step */
export const FLOOR = 0.24;
/** how far the pile has got: rounds finished of so many. Never less than one more thing a round */
export const arrivals = (rounds, of) => (rounds <= 0 ? 0 : Math.min(LAST, of > LAST ? rounds : Math.round(rounds * LAST / Math.max(1, of))));

function trolley(b) {
  const W = WIDE / 2, d = DEEP / 2, brass = '#c9964e', wood = '#5a3522', dark = '#2e1a10', low = 0.40;
  for (const s of [-1, 1]) b.solid(pipe([[s * W, 0.085, -d + 0.02], [s * W, TOP + 0.075, -d + 0.02], [s * W, TOP + 0.075, d - 0.02], [s * W, 0.085, d - 0.02]], 0.0125, 0.06, 10), brass, 'brass'); // two hoops of bent tube carry everything
  b.solid(pipe([[W, TOP - 0.10, -d + 0.02], [W + 0.115, TOP - 0.02, -d + 0.02], [W + 0.115, TOP - 0.02, d - 0.02], [W, TOP - 0.10, d - 0.02]], 0.0125, 0.05, 10), brass, 'brass');
  for (const y of [low, TOP]) {
    b.solid(box(WIDE - 0.035, 0.030, DEEP, 0.010, 3), wood, 'walnut', [0, y - 0.015, 0]); b.solid(box(WIDE - 0.10, 0.004, DEEP - 0.07, 0.0019), y > 1 ? '#0e1526' : dark, 'lacquer', [0, y + 0.0005, 0]); // smoked glass let into the wood
    b.solid(pipe([[-W, y + 0.045, -d + 0.01], [W, y + 0.045, -d + 0.01]], 0.0065, 0.01, 8), brass, 'brass'); if (y < 1) b.solid(pipe([[-W, y + 0.045, d - 0.01], [W, y + 0.045, d - 0.01]], 0.0065, 0.01, 8), brass, 'brass');
    b.solid(box(WIDE - 0.03, 0.006, DEEP + 0.006, 0.0025), brass, 'brass', [0, y - 0.028, 0]);
  }
  for (const x of [-W, W]) for (const z of [-d + 0.02, d - 0.02]) { b.solid(lathe(smooth([[0.036, -0.012], [0.043, -0.012], [0.043, 0.012], [0.036, 0.012]], 0.005), 22), '#17181c', 'rubber', [x, 0.043, z], [0, 0.35 * Math.sign(z) + 0.2, PI / 2]); b.solid(lathe(smooth([[0.0005, -0.009], [0.034, -0.007], [0.036, 0], [0.034, 0.007], [0.0005, 0.009]], 0.003), 20), brass, 'brass', [x, 0.043, z], [0, 0.35 * Math.sign(z) + 0.2, PI / 2]); b.solid(box(0.030, 0.012, 0.052, 0.004), brass, 'brass', [x, 0.092, z]); }
  // a folded cloth over the rail, as it should be
  b.solid(box(0.15, 0.17, 0.006, 0.0025), '#e9e2d2', 'cloth', [-0.27, TOP - 0.075, d + 0.008], [0.03, 0, 0]); b.solid(box(0.15, 0.012, 0.0065, 0.002), '#24407a', 'cloth', [-0.27, TOP - 0.135, d + 0.011], [0.03, 0, 0]);
}
/** a large serving tray with two handles, laid across the glasses */
function server(b, w, d) { b.solid(box(w, 0.012, d, 0.005), '#bfc2c8', 'steel', [0, 0.006, 0]); for (const s of [-1, 1]) { b.solid(box(w, 0.022, 0.008, 0.0035), '#bfc2c8', 'steel', [0, 0.016, s * (d / 2 - 0.003)]); b.solid(box(0.008, 0.022, d, 0.0035), '#bfc2c8', 'steel', [s * (w / 2 - 0.003), 0.016, 0]); b.solid(pipe([[s * (w / 2), 0.020, -0.055], [s * (w / 2 + 0.032), 0.032, -0.055], [s * (w / 2 + 0.032), 0.032, 0.055], [s * (w / 2), 0.020, 0.055]], 0.006, 0.02, 8), '#c9964e', 'brass'); } }

function drinks(b) {
  const at = (k, x, y, z, turn, make, size = 1) => { b.step(k); b.push([x, TOP + 0.003 + y, z], turn, size); make(); b.pop(); }, T1 = 0.236, S1 = T1 + 0.014, T2 = S1 + 0.224, S2 = T2 + 0.018; b.foot = TOP; b.sway = 1;
  at(0, -0.075, 0, 0.125, 0.3, () => D.tumbler(b)); at(0, -0.345, 0, -0.075, 0.2, () => D.bottle(b, { h: 0.37, r: 0.050, glass: '#c99a5a', dye: 0.30, ink: INK.whisky, full: 0.86, label: '#e8dcb8', band: '#24407a', shape: 'square' }));
  at(1, 0.150, 0, -0.055, 0, () => D.wine(b, INK.red, 0.55)); // it was a good year
  at(2, -0.215, 0, -0.060, 0, () => D.pint(b));
  at(3, 0.185, 0, 0.130, 0.4, () => D.martini(b));
  at(4, -0.205, 0, 0.130, 0.35, () => D.flask(b));
  at(5, -0.030, 0, -0.075, 0.55, () => D.teapot(b)); at(5, 0.045, 0, 0.125, -0.6, () => D.teacup(b)); // it isn't tea
  at(6, 0.320, 0, -0.085, 0.3, () => D.cooler(b));
  at(7, 0.330, 0, 0.115, -0.5, () => D.coconut(b));
  b.step(8); b.push([-0.02, TOP + T1, -0.070], 0.05); server(b, 0.56, 0.27); b.pop(); at(8, -0.075, S1, 0.012, 0.09, () => D.plank(b, 0.34));
  at(9, -0.215, S1, -0.115, 0.5, () => D.stein(b));
  at(10, 0.185, S1, -0.010, -0.35, () => D.gravy(b));
  at(11, 0.165, S1, -0.125, 0.4, () => D.vase(b), 0.95);
  b.step(12); b.push([-0.030, TOP + T2 - 0.012, -0.115], 0.2); D.tray(b, 0.165, '#7a2a26'); b.pop(); for (const [i, c] of [INK.fizz, INK.rose, INK.fizz].entries()) { const a = i * 2.094 + 0.35; at(12, -0.030 + Math.sin(a) * 0.072, S2 - 0.012, -0.115 + Math.cos(a) * 0.072, i, () => D.coupe(b, c)); }
  b.step(13); b.push([-0.345, TOP + 0.387, -0.075], 0.4); D.shot(b, INK.blue); b.pop(); // on the bottle's own cap
  b.step(14); b.push([-0.17, 0.40 + 0.004, 0.02], 0.5, 1.15); D.wateringcan(b); b.pop(); at(14, 0.020, S1, -0.150, 0, () => D.bottle(b, { h: 0.21, r: 0.032, glass: '#7a1c22', dye: 0.75, label: null, cap: '#c9ccd0', shape: 'fat' }));
  at(15, -0.030, S2 + 0.122, -0.115, 0.3, () => D.goldfish(b));
}
/** the clean evening: only coffee, and all of it in perfect order */
function coffee(b) {
  const at = (k, x, y, z, turn, make, size = 1) => { b.step(k); b.push([x, TOP + 0.003 + y, z], turn, size); make(); b.pop(); }, S = ['#7a4a2a', '#24407a', '#7a2420', '#2f5a48', '#7a4a2a']; b.foot = TOP; b.sway = 0.25; const cup = 0.142, row = (k, n, level) => { for (let i = 0; i < n; i++) at(k, -0.02 + (i - (n - 1) / 2) * 0.100, level * cup, -0.110, 0, () => D.papercup(b, 2, S[(i + level) % 4])); };
  at(0, -0.060, 0, 0.125, 0.5, () => D.mug(b)); at(0, -0.330, 0, -0.080, 0.4, () => D.jug(b, 0.85));
  at(1, 0.080, 0, 0.130, -0.3, () => D.mug(b, '#e9dfca', INK.coffee, 0.62)); // one small one
  at(2, 0.200, 0, 0.120, 0, () => D.papercup(b, 1, S[0]));
  at(3, 0.330, 0, -0.080, 2.7, () => D.press(b));
  at(4, -0.210, 0, 0.130, 0.8, () => D.mug(b, '#7a2420', INK.milk, 1.15, '#e9dfca'));
  row(5, 4, 0); at(6, 0.330, 0, 0.110, 0.4, () => D.moka(b), 0.92);
  at(7, -0.345, 0, 0.110, 0, () => D.thermos(b)); row(8, 3, 1); at(9, 0.285, 0, 0.170, -0.4, () => D.papercup(b, 0, S[3]));
  row(10, 2, 2); at(11, -0.140, 0, 0.060, 0.3, () => D.mug(b, '#2f5a48', INK.coffee, 0.9)); row(12, 1, 3); b.step(13); b.push([0.17, 0.404, 0.0], 0.3); D.sack(b); b.pop(); at(13, 0.020, 0, 0.050, 0.2, () => D.mug(b, '#c9964e', INK.milk, 0.8));
  at(14, 0.140, 0, 0.055, -0.5, () => D.papercup(b, 0, S[2])); at(15, -0.02, 4 * cup, -0.110, 0.5, () => D.mug(b, '#e9dfca', INK.coffee, 1.0, '#7a2420'));
}

/** His corner: a low round step with a brass line, and a fern on a stand. "That is a plant." bottles: what the plant has to put up with from arrival 9 on */
function corner(b, dirty) {
  b.solid(lathe(smooth([[1.02, 0], [1.02, 0.108], [1.008, 0.118], [0.86, 0.120], [0.86, 0.228], [0.848, 0.238], [0.0005, 0.240]], 0.010), 64), '#0a1222', 'lacquer'); for (const [r, y] of [[1.0215, 0.092], [0.8615, 0.212]]) b.solid(lathe([[r, y], [r, y + 0.008]], 64), '#ffb572', 'glow');
  b.push([0.63, FLOOR, -0.18]); b.solid(lathe(smooth([[0.0005, 0], [0.13, 0], [0.135, 0.012], [0.10, 0.020], [0.030, 0.050], [0.018, 0.12], [0.018, 0.62], [0.05, 0.66], [0.14, 0.675], [0.14, 0.695], [0.0005, 0.695]], 0.008), 32), '#5a3522', 'walnut'); b.push([0, 0.695, 0]);
  b.solid(lathe(smooth([[0.0005, 0.002], [0.080, 0], [0.095, 0.02], [0.135, 0.165], [0.147, 0.185], [0.140, 0.195], [0.125, 0.175], [0.0005, 0.168]], 0.010), 36), '#c9964e', 'brass', null, 0, 1, 0.03); b.solid(lathe([[0.0005, 0.176], [0.128, 0.172]], 22), '#1c120c', 'cloth');
  let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 34; i++) { const ring = i < 9 ? 0 : i < 21 ? 1 : 2, a = i * 2.39996 + rnd() * 0.5, up = [1.36, 1.02, 0.62][ring] + rnd() * 0.16, L = [0.42, 0.46, 0.44][ring] * (0.86 + rnd() * 0.3); frond(b, a, up, L, ring, rnd); }
  b.pop();
  if (dirty) { // what sticks out of the pot is there to be found
    b.step(6); b.push([0.060, 0.87, 0.085], [0.30, 0.4, -0.24]); D.bottle(b, { h: 0.36, r: 0.043, glass: '#24501e', dye: 0.8, label: '#d8c89a', band: '#24407a' }); b.pop(); b.step(10); b.push([-0.090, 0.87, 0.080], [0.34, -0.5, 0.34]); D.bottle(b, { h: 0.33, r: 0.044, glass: '#c8d6dc', dye: 0.12, label: '#7a2420', band: '#e8dcb8', cap: '#c9ccd0' }); b.pop();
    b.step(13); b.push([0.110, 0.88, 0.0], [0.10, 0.1, -0.52]); D.bottle(b, { h: 0.35, r: 0.044, glass: '#5a2c12', dye: 0.8, label: '#e8dcb8', band: '#2f5a48' }); b.pop();
  } b.pop();
  if (dirty) { const lie = (k, x, z, turn, o) => { b.step(k); b.push([x, FLOOR + (o.r || 0.045), z], [0, turn, 0]); b.push([0, 0, 0], [PI / 2, 0, 0]); D.bottle(b, o); b.pop(); b.pop(); }; lie(7, -0.60, 0.05, 1.1, { h: 0.34, r: 0.045, glass: '#24501e', dye: 0.8 }); b.step(9); b.push([0.42, FLOOR, 0.42]); D.bottle(b, { h: 0.33, r: 0.044, glass: '#5a2c12', dye: 0.8, band: '#24407a' }); b.pop(); lie(11, 0.10, 0.52, -0.6, { h: 0.34, r: 0.045, glass: '#c8d6dc', dye: 0.12, label: '#24407a', band: '#e8dcb8' }); b.step(12); b.push([-0.55, FLOOR, 0.38]); D.bottle(b, { h: 0.35, r: 0.045, glass: '#24501e', dye: 0.8 }); b.pop(); b.step(14); b.push([0.27, FLOOR, 0.55]); D.pint(b, INK.beer, 0.2, false); b.pop(); }
}
/** one frond of the fern: a thin arching rib and leaflets on both sides, folded a little */
function frond(b, a, up, L, ring, rnd) {
  const n = 13, pos = [], nor = [], idx = [], col = [], s = Math.sin(a), c = Math.cos(a), side = V(c, 0, -s), p = V(s * 0.02, 0.17, c * 0.02), d = V(), N = V(); let e = up; const pts = [], droop = 1.55 + ring * 0.25 + rnd() * 0.3;
  for (let i = 0; i <= n; i++) { d.set(s * Math.cos(e), Math.sin(e), c * Math.cos(e)); pts.push([p.clone(), d.clone(), i / n]); p.addScaledVector(d, L / n); e -= droop / n * (0.35 + 1.3 * i / n); }
  for (const [q, dir, t] of pts) { if (t < 0.10) continue; const w = 0.098 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)), 0.8), half = L / n * 0.46; N.crossVectors(dir, side).normalize(); if (N.y < 0) N.negate();
    for (const k of [-1, 1]) { const at = pos.length / 3, tip = q.clone().addScaledVector(side, k * w).addScaledVector(dir, w * 0.55).addScaledVector(N, -w * 0.30), mid = q.clone().addScaledVector(side, k * w * 0.45).addScaledVector(dir, w * 0.16).addScaledVector(N, w * 0.05); for (const v of [q.clone().addScaledVector(dir, -half * 0.8), q.clone().addScaledVector(dir, half * 0.8), mid.clone().addScaledVector(dir, -half), mid.clone().addScaledVector(dir, half), tip]) { pos.push(v.x, v.y, v.z); const m = N.clone().addScaledVector(side, k * 0.35).normalize(); nor.push(m.x, m.y, m.z); } idx.push(at, at + 2, at + 1, at + 1, at + 2, at + 3, at + 2, at + 4, at + 3); } }
  const g = lathe([[0, 0], [0.001, 0.001]], 3); g.setAttribute('position', new g.attributes.position.constructor(new Float32Array(pos), 3)); g.setAttribute('normal', new g.attributes.normal.constructor(new Float32Array(nor), 3)); g.setIndex(idx); const f = 0.72 + rnd() * 0.5;
  b.solid(g, '#ffffff', 'leaf').paint((u, v, q) => { const r = Math.hypot(q.x, q.z) / 0.4, k = f * (0.35 + 0.75 * Math.min(1, r)); return `rgb(${Math.round(34 * k + 14 * r)},${Math.round(78 * k + 22 * r)},${Math.round(38 * k)})`; }); b.solid(tube(pts.map((q) => q[0].toArray()), 0.0028, 9, 4), '#3a4a20', 'leaf');
}

/** → { cart, corner }: two objects with upto(k) */
export function pile(dirty) { const a = new Bench(), b = new Bench(); trolley(a); (dirty ? drinks : coffee)(a); corner(b, dirty); b.step(LAST); return { cart: a.build(), corner: b.build() }; }
