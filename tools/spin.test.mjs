// node --test tools/spin.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { roll, under, TURN, LIMIT } from '../src/host/spin.js';
test('every field comes up, about as often as the others', () => {
  for (const n of [4, 6, 8]) { const c = new Array(n).fill(0), N = 24000; let long = 0, short = 1e9, held = 0; for (let i = 0; i < N; i++) { const r = roll(Math.random() * TURN, Math.random(), n); c[r.index]++; long = Math.max(long, r.ms); short = Math.min(short, r.ms); held += r.held ? 1 : 0; assert.equal(r.index, under(r.angle(1e9), n)); } console.log(n, c.map((x) => (x / N * 100).toFixed(1) + '%').join(' '), `${Math.round(short)} to ${Math.round(long)} ms, thrown back by the last peg ${(held / N * 100).toFixed(0)}%`); for (const x of c) assert.ok(Math.abs(x / N - 1 / n) < 0.02); assert.ok(long <= LIMIT + 1); }
});
test('the throw matters, and the same throw gives the same field', () => {
  const s = new Set(); for (let p = 0; p <= 1; p += 0.02) s.add(roll(0.3, p, 8).index); assert.ok(s.size >= 7); assert.equal(roll(0.3, 0.51, 8).index, roll(0.3, 0.51, 8).index);
});
