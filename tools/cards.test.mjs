// node --test tools/cards.test.mjs : somebody of the crew with a card at the back of a picture never covers a name plate, a face, the wheel or words, and nobody covers them
import test from 'node:test'; import assert from 'node:assert/strict';
import { free, people, card, WINGS } from '../src/scene/chaos/spot.js'; import { PLACES, WHEEL } from '../src/scene/sets/studio-areas.js';
const W = 1920, H = 1080, HOST = [1.7, -2.6];
/** a pinhole */
const eye = ({ pos: p, look: l, fov }) => { const n = (v) => { const k = Math.hypot(...v); return v.map((x) => x / k); }, x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], z = n(p.map((v, i) => v - l[i])), x = n(x3([0, 1, 0], z)), y = x3(z, x), f = 540 / Math.tan(fov * Math.PI / 360); return (...q) => { const d = q.map((v, i) => v - p[i]), dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], k = -dot(z); return k < 0.2 ? null : [960 + f * dot(x) / k, 540 - f * dot(y) / k]; }; };
const box = (l) => { const x = l.map((q) => q[0]), y = l.map((q) => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
/** the first free place in this picture, as chaos/crew.js looks for it → [place, box] or null */
const find = (place, pic, taken) => { const see = eye(pic); for (const q of WINGS[place]) { const b = card(q, [pic.pos[0], pic.pos[2]], see); if (b && free(b, taken)) return [q, b]; } return null; };
const whole = (b) => b[0] >= 0 && b[1] >= 0 && b[2] <= W && b[3] <= H, apart = (b, R) => R.every((r) => b[0] >= r[2] || b[2] <= r[0] || b[1] >= r[3] || b[3] <= r[1]);

test('at the wheel: behind everybody on the ladder, off the wheel, off all faces and off the line at the top, also a long one', () => {
  const c = WHEEL.center, f = [Math.sin(WHEEL.ry), Math.cos(WHEEL.ry)], r = [f[1], -f[0]], P = (d) => [c[0] + f[0] * d - r[0] * 0.42, 1.78, c[2] + f[1] * d - r[1] * 0.42];
  for (const n of [5, 4, 3, 2]) for (const strap of [[606, 45, 1311, 112], [430, 45, 1490, 112]]) {
    const pic = { pos: P(7.6), look: P(0), fov: n > 3 ? 34.6 : n > 2 ? 31 : 28.6 }, see = eye(pic), rim = []; for (const i of [-1, 1]) for (const j of [0, 2]) rim.push(see(c[0] + i * 1.41 * Math.cos(WHEEL.ry), c[1] + j * 1.41, c[2] - i * 1.41 * Math.sin(WHEEL.ry)));
    const all = PLACES.wheel.players.slice(0, n).map((q) => ({ x: q.pos[0], y: q.pos[1], z: q.pos[2], top: 1.95, plate: false })), taken = [...people(all, see), box(rim), [strap[0] - 24, strap[1] - 18, strap[2] + 24, strap[3] + 18]], e = find('wheel', pic, taken);
    assert.ok(e, `${n} players: room`); assert.ok(whole(e[1]) && apart(e[1], taken), `${n} players`); const w = (e[1][2] - e[1][0]) / W; assert.ok(w > 0.06 && w < 0.12, `${n} players: ${w.toFixed(3)} wide, small and still to be read`);
    const far = (q) => (q.x - pic.pos[0]) * -f[0] + (q.z - pic.pos[2]) * -f[1]; assert.ok(all.every((q) => far(e[0]) > far(q) + 0.5), `${n} players: behind them`);
  }
});
test('through the gate: at the edge, beside everybody who arrives, or not at all', () => {
  const pic = { pos: [-0.2, 1.55, -0.3], look: [0, 1.75, -9.6], fov: 38 }; for (let n = 1; n <= 5; n++) {
    const o = Math.floor((5 - n) / 2), taken = people(PLACES.gate.players.slice(o, o + n).map((q) => ({ x: q.pos[0], y: 0, z: q.pos[2], top: 1.95, plate: false })), eye(pic)), e = find('arrive', pic, taken); if (n < 3) assert.ok(e, `${n} players: room`); if (e) assert.ok(whole(e[1]) && apart(e[1], taken), `${n} players`);
  }
});
test('while he talks alone: far behind him on the right, clear of him and of his words', () => {
  const p = [HOST[0] + 1.62, 1.666, HOST[1] + 1.85], pic = { pos: p, look: [p[0] - 0.5, p[1] + 0.07, p[2] - 1], fov: 32 }, taken = [...people([{ x: HOST[0], y: 0.246, z: HOST[1], top: 2.3, plate: false }], eye(pic)), [560, 940, 1360, 1060]], e = find('host', pic, taken); assert.ok(e, 'room'); assert.ok(whole(e[1]) && apart(e[1], taken)); assert.ok((e[1][2] - e[1][0]) / W < 0.2, 'at the back');
});
test('a picture that is full: nobody comes', () => { const pic = { pos: [-0.2, 1.55, -0.3], look: [0, 1.75, -9.6], fov: 38 }; assert.equal(find('arrive', pic, [[0, 0, W, H]]), null); assert.equal(find('host', { pos: [0, 1.6, -12], look: [0, 1.6, -20], fov: 38 }, []), null, 'and nobody behind the camera'); });
test('plates and faces of a row at the lectern count, also those that are partly out of the picture', () => { const see = eye({ pos: [0, 1.5, 9.5], look: [0, 1.5, 0], fov: 24 }), R = people([-2, -1, 0, 1, 2].map((i) => ({ x: i * 1.15, y: 0.3, z: 0, top: 2.35 })), see); assert.equal(R.length, 10); assert.ok(!free([900, 300, 1000, 400], R)); assert.ok(!free([-20, 300, 60, 400], []), 'whole on the picture'); assert.ok(free([20, 20, 200, 120], R)); });
