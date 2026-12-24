// node --test tools/notice.test.mjs : the contestants and what they make of him (src/scene/sets/studio-notice.js), with people of cardboard
import test from 'node:test';
import assert from 'node:assert/strict';
import { noticing } from '../src/scene/sets/studio-notice.js';

const person = (kind, x, log) => { const a = { name: kind, base: { name: 'idle', t: 9 }, shot: null, mv: null, root: { visible: true, position: { x } }, body: { kind, joints: { head: { getWorldPosition: (v) => v.set(x, 1.6, 0) } }, clips: { glad: {} }, feel: (n) => log.push([a, n]) }, react(n) { log.push([a, n]); } }; return a; };
const stage = (n = 5, o = {}) => { const log = [], host = person(5, 3.5, []), list = [0, 7, 2, 8, 10].slice(0, n).map((k, i) => ({ actor: person(k, (i - (n - 1) / 2) * 1.15, log), state: '' })), world = { asks: 0 }, evening = { dirty: true, stage: 2, ...o }; return { log, list, world, evening, host, N: noticing({ pods: { list }, host, evening, world }) }; };
const run = (s, secs) => { for (let i = 0; i < secs * 30; i++) s.N.update(1 / 30); };

test('two of them, next to each other, never the same face, and it is over again', () => {
  for (let i = 0; i < 200; i++) { const s = stage(), r = s.N.react('rude'); assert.ok(r && r.who.length === 2); const at = r.who.map((a) => s.list.findIndex((q) => q.actor === a)); assert.equal(Math.abs(at[0] - at[1]), 1); assert.notEqual(r.faces[0], r.faces[1]); run(s, 6); assert.equal(s.N.busy, 0); assert.ok(s.log.length >= 2 && s.log.length <= 4); for (const a of s.list) assert.equal(s.N.eyes(a.actor), null); }
});
test('everybody gets a turn', () => { const s = stage(), seen = new Set(); for (let i = 0; i < 6; i++) { const r = s.N.react('slur', { sure: true }); r.who.forEach((a) => seen.add(a)); run(s, 6); } assert.equal(seen.size, 5); });
test('nobody while a question is open, and whoever was at it stops', () => { const s = stage(); s.world.asks = 1; assert.equal(s.N.react('rude', { sure: true }), null); s.world.asks = 0; assert.ok(s.N.react('rude', { sure: true })); run(s, 1); s.world.asks = 1; run(s, 0.1); assert.equal(s.N.busy, 0); });
test('not again at once, unless it matters', () => { const s = stage(); assert.ok(s.N.react('rude')); run(s, 1); assert.equal(s.N.react('rude'), null); assert.ok(s.N.react('fall', { sure: true })); });
test('a joke at somebody: they take it, and one beside them reacts', () => { const s = stage(), a = s.list[1].actor, r = s.N.react('rude', { at: a }); assert.equal(r.who[0], a); assert.equal(r.faces[0], 'mine'); });
test('alone, busy or out: whoever cannot, does not', () => { const s = stage(1); const r = s.N.react('doze'); assert.equal(r.who.length, 1); run(s, 6); const t = stage(3); t.list[0].state = 'hot'; t.list[1].actor.base.name = 'press'; t.list[2].actor.mv = {}; assert.equal(t.N.react('rude'), null); });
test('every kind, every hour', () => { for (const [dirty, stage4] of [[false, 0], [false, 1], [true, 1], [true, 2], [true, 3], [true, undefined]]) for (const k of ['rude', 'joke', 'slur', 'doze', 'spill', 'fall', 'row', 'card', 'odd', 'mop', undefined]) { const s = stage(5, { dirty, stage: stage4 }), r = s.N.react(k); assert.ok(r); const p = r.shot; assert.ok(p.pos.concat(p.look, p.fov).every(Number.isFinite)); run(s, 6); assert.equal(s.N.busy, 0); } });
test('a cut to their faces: twice an evening at most, once in the first half', async () => {
  const { Gags } = await import('../src/host/gags.js'); let shots = 0; const c = { clock: { wait: async () => {} }, signal: null }, set = { react: () => ({ shot: {} }) }, evening = { merry: 0.2 }, g = new Gags({ rnd: () => 0, evening }); g.attach({ tv: { world: { on: true, set, shot: () => shots++ } } });
  for (let i = 0; i < 5; i++) await g._faces('doze', c); assert.equal(shots, 1); evening.merry = 0.7; for (let i = 0; i < 5; i++) await g._faces('doze', c); assert.equal(shots, 2); g.begin(); evening.merry = 0; await g._faces('doze', c); assert.equal(shots, 3);
});
