// node --test tools/cards.test.mjs : a card the crew holds up from below never covers a name plate, a score, a face or words, in no picture of the studio
import test from 'node:test'; import assert from 'node:assert/strict';
import { spot, cover, hits, people, SIZES } from '../src/scene/chaos/spot.js'; import { AREAS, PLACES, WHEEL } from '../src/scene/sets/studio-areas.js';
const STEP = 0.3, GAP = 1.15, QD = 9.5, W = 1920, H = 1080;
/** the pictures of sets/studio.js: straight ones by their numbers (distance, height, px per metre), the others by place */
const lens = (d, s) => 2 * Math.atan(540 / (s * d)) * 180 / Math.PI, flat = (d, h, y, s, x = 0) => { const pitch = Math.atan2(h - STEP, d) - Math.atan((y - 540) / (s * d)); return { pos: [x, h, d], look: [x, h - Math.tan(pitch) * d, 0], fov: lens(d, s) }; };
const near = (x, h, y, d, fov, at = 0.7725) => { const off = (at * 2 - 1) * d * Math.tan(fov * Math.PI / 360) * 16 / 9; return { pos: [x - off, h + 0.15, d], look: [x - off, y + 0.2, 0], fov }; };
const PX = 350 / GAP, PQ = 272, S = { wide: { pos: [-4.2, 0.92, 6.9], look: [0.34, 1.36, 0], fov: 25 }, front: flat(9, 1.7, 905, PX), quiz: flat(QD, 1.5, 1088, PQ, 0.45), low: flat(QD, 1.5, 1030, 182), lobby: flat(QD, 1.5, 1052, 250 / 0.74 / GAP), title: { pos: [-5, 1.5, 7.6], look: [0.5, 2.6, -3], fov: 40 }, podiums: AREAS.podiums, wheel: AREAS.wheel, board: AREAS.board };
for (const x of [-2.3, -1.15, 0, 1.15, 2.3]) { S[`buzz ${x}`] = near(x, 1.45, 1.3, 3.9, 33); S[`right ${x}`] = near(x, 1.4, 1.3, 4.1, 34); S[`winner ${x}`] = near(x, 1.25, 1.5, 5.6, 30, 0.25); }
/** a pinhole */
const eye = ({ pos: p, look: l, fov }) => { const n = (v) => { const k = Math.hypot(...v); return v.map((x) => x / k); }, x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], z = n(p.map((v, i) => v - l[i])), x = n(x3([0, 1, 0], z)), y = x3(z, x), f = 540 / Math.tan(fov * Math.PI / 360); return (...q) => { const d = q.map((v, i) => v - p[i]), dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], k = -dot(z); return k < 0.2 ? null : [960 + f * dot(x) / k, 540 - f * dot(y) / k]; }; };
const row = (n, host) => [...Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * GAP, y: STEP, z: 0, top: STEP + 2.05 })), ...(host ? [{ x: (n - 1) / 2 * GAP + 1.12, y: STEP, z: -0.15, top: STEP + 2.1, plate: false }] : [])];
/** what hangs in front of a question picture: question and answers, down to y 380 */
const BOARD = [[270, 20, 1660, 215], [270, 225, 1660, 385]], BUBBLE = [[700, 960, 1220, 1050]];

test('no plate, no face and no word is ever covered', () => {
  let shown = 0, left = 0, right = 0;
  for (const [name, s] of Object.entries(S)) for (let n = 1; n <= 5; n++) for (const host of [true, false]) for (const words of [[], BOARD, BUBBLE]) for (const wish of [0.12, 0.45, 0.88]) {
    const taken = [...people(name === 'wheel' ? PLACES.wheel.players.slice(0, n).map((q) => ({ x: q.pos[0], y: q.pos[1], z: q.pos[2], top: 1.95, plate: false })) : row(n, host), eye(s)), ...words], e = spot(taken, wish); if (!e) continue; shown++; if (e.x < 0.5) left++; else right++;
    assert.ok(!hits(e, taken), `${name}, ${n} players`); const c = cover(e); assert.ok(c[0] >= 0 && c[2] <= W && e.y * H + e.w * W / 2.8 <= H, `${name}: whole on the picture`); assert.ok(SIZES.includes(e.w));
  } assert.ok(shown > 400, `room in ${shown}`); assert.ok(left > shown * 0.2 && right > shown * 0.2, `both sides: ${left} ${right}`);
});
test('five plates in a row under a question: no room, so no card', () => { for (const wish of [0.1, 0.5, 0.9]) assert.equal(spot([...people(row(5, true), eye(S.quiz)), ...BOARD], wish), null); });
test('close to one of them, and in the wide picture, there is room', () => { for (const n of ['buzz -2.3', 'right -1.15', 'winner 1.15', 'wide', 'wheel', 'title']) assert.ok(spot(n === 'wheel' ? [] : people(row(5, true), eye(S[n])), 0.12), n); });
test('at the wheel it is let down from above: off the wheel, off everybody, and off the line at the top, also a long one', () => {
  const lens3 = [34.6, 34.6, 31, 28.6]; for (const n of [5, 4, 3, 2]) for (const strap of [[606, 45, 1311, 112], [430, 45, 1490, 112]]) {
    const c = WHEEL.center, f = [Math.sin(WHEEL.ry), Math.cos(WHEEL.ry)], r = [f[1], -f[0]], P = (d) => [c[0] + f[0] * d - r[0] * 0.42, c[1] + 1.78, c[2] + f[1] * d - r[1] * 0.42], see = eye({ pos: P(7.6), look: P(0), fov: lens3[5 - n] }), rim = [];
    for (const i of [-1, 1]) for (const j of [0, 2]) rim.push(see(c[0] + i * 1.5 * Math.cos(WHEEL.ry), c[1] + j * 1.5, c[2] - i * 1.5 * Math.sin(WHEEL.ry))); const xs = rim.map((q) => q[0]), ys = rim.map((q) => q[1]);
    const taken = [...people(PLACES.wheel.players.slice(0, n).map((q) => ({ x: q.pos[0], y: q.pos[1], z: q.pos[2], top: 1.95, plate: false })), see), [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], [strap[0] - 24, strap[1] - 18, strap[2] + 24, strap[3] + 18]], e = spot(taken, 0.14, true); assert.ok(e, `${n} players: room`); assert.ok(!hits(e, taken)); assert.ok(cover(e)[1] >= 0 && e.x < 0.35);
  }
});
