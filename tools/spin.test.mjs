// node --test tools/spin.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { roll, under, whose, TURN, LIMIT } from '../src/host/spin.js'; import { pot, POT, LEAD } from '../src/host/prizes.js';
test('every field comes up, about as often as the others', () => {
  for (const n of [4, 6, 8]) { const c = new Array(n).fill(0), N = 24000; let long = 0, short = 1e9, held = 0; for (let i = 0; i < N; i++) { const r = roll(Math.random() * TURN, Math.random(), n); c[r.index]++; long = Math.max(long, r.ms); short = Math.min(short, r.ms); held += r.held ? 1 : 0; assert.equal(r.index, under(r.angle(1e9), n)); } console.log(n, c.map((x) => (x / N * 100).toFixed(1) + '%').join(' '), `${Math.round(short)} to ${Math.round(long)} ms, thrown back by the last peg ${(held / N * 100).toFixed(0)}%`); for (const x of c) assert.ok(Math.abs(x / N - 1 / n) < 0.02); assert.ok(long <= LIMIT + 1); }
});
test('the throw matters, and the same throw gives the same field', () => {
  const s = new Set(); for (let p = 0; p <= 1; p += 0.02) s.add(roll(0.3, p, 8).index); assert.ok(s.size >= 7); assert.equal(roll(0.3, 0.51, 8).index, roll(0.3, 0.51, 8).index);
});
test('the finale: whoever is last up wins the show, in round hundreds, and nobody else gets a point', () => {
  const s = [10820, 9940, 7300, 6120, 5360]; for (let i = 0; i < s.length; i++) { const v = pot(s[i], s.filter((_, k) => k !== i)), best = Math.max(...s.filter((_, k) => k !== i)); assert.ok(v >= POT && v % 100 === 0); assert.ok(s[i] + v >= best + LEAD, `${s[i]} + ${v}`); assert.ok(v === POT || s[i] + v < best + LEAD + 100); }
  assert.equal(pot(10820, [9940]), 1000); assert.equal(pot(5360, [10820, 9940]), 6000); assert.equal(pot(5355, [10820]), 6000); assert.equal(pot(4000, [4000]), 1000); assert.equal(pot(700, []), 1000); assert.equal(pot(0, [0, 0]), 1000);
});
test('the wheel goes to last place, never to the same player twice in a row, and to everybody in an evening', () => {
  for (const n of [2, 3, 4, 5]) { const l = Array.from({ length: n }, (_, i) => ({ name: i, score: 1000 * (i + 1), spun: 0 })), got = []; for (let i = 1; i <= 10; i++) { const { p, inLine } = whose(l); assert.equal(inLine, p !== l[0]); p.spun = i; got.push(p.name); } for (let i = 1; i < 10; i++) assert.notEqual(got[i], got[i - 1]); assert.equal(new Set(got).size, n); assert.equal(got.filter((x) => x === 0).length, 5); }
  const a = { score: 5, spun: 3 }, b = { score: 9, spun: 1 }; assert.equal(whose([a]).p, a); assert.equal(whose([]).p, null); assert.equal(whose([a, b]).p, b); assert.equal(whose([a, b], 'leader').p, b); assert.equal(whose([a, b], 'leader').inLine, false);
});
