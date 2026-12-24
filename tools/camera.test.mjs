// The camera of src/scene/world.js without a picture: node --test tools/camera.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { World, T, glide, run, sweep, trail } from '../src/scene/world.js';
const V = (...a) => new T.Vector3(...a), at = (x, y, z, fov = 30) => ({ pos: [x, y, z], look: [x, y, 0], fov });
/** a world with nothing but a camera */
const eye = (d = at(0, 1.5, 9)) => { const w = Object.create(World.prototype); Object.assign(w, { on: true, speed: 1, time: 0, shake: 0, pan: null, _fr: null, camera: new T.PerspectiveCamera(30, 16 / 9, 0.1, 200) }); w.shot(d, 0); return w; };
/** lets time pass in pictures of these lengths (s) → how fast the picture went by in each, in picture heights a second */
const go = (w, dts) => dts.map((dt) => { const a = w._view(); w.time += dt; if (w.pan) w._pan(dt); else w.going = null; return sweep(a, w.cam) / dt; });
const even = (s, fps = 60) => Array(Math.round(s * fps)).fill(1 / fps), jolt = (v) => Math.max(v[0], v[v.length - 1], ...v.slice(1).map((x, i) => Math.abs(x - v[i])));

test('glide: from 0 to 1, without a jump in speed or push', () => {
  for (const [a, b] of [[0.38, 0.38], [0.2, 0.5], [0.5, 0.5], [0.05, 0.9]]) { let was = 0, speed = 0, push = 0; const N = 2000; for (let i = 1; i <= N; i++) { const x = glide(i / N, a, b), v = (x - was) * N, p = (v - speed) * N; assert.ok(v >= -1e-9); assert.ok(Math.abs(v - speed) < 0.12); assert.ok(Math.abs(p - push) < 3, `${a} ${b} at ${i / N}: ${p - push}`); was = x; speed = v; push = p; } assert.ok(Math.abs(was - 1) < 1e-9); assert.ok(speed < 0.01); }
  assert.equal(glide(0), 0); assert.equal(glide(1), 1); assert.ok(glide(0.001, 0, 0.5) > 0.001, 'up 0: already on its way');
});
test('a move sets off and stops softly', () => { const w = eye(); w.shot(at(1.5, 1.7, 8), 1200); const v = go(w, even(1.4)); assert.ok(jolt(v) < 0.06, 'jolt ' + jolt(v)); assert.equal(w.pan, null); assert.ok(w.cam.pos.distanceTo(V(1.5, 1.7, 8)) < 1e-6); });
test('no whips: what would have to rush is a cut, a short way takes a little longer', () => {
  const w = eye(); w.shot({ pos: [6, 1.5, 3], look: [0, 1.5, 0], fov: 30 }, 350); assert.equal(w.pan, null); assert.ok(w.cam.pos.distanceTo(V(6, 1.5, 3)) < 1e-9);
  const q = eye(); q.shot(at(0, 1.5, 7.4), 160); assert.ok(q.pan && q.pan.ms > 160 && q.pan.ms <= 600); assert.ok(Math.max(...go(q, even(0.7))) < 1.75);
});
test('a new move takes up the speed of the one before it', () => { const w = eye(); w.shot(at(3, 1.5, 9), 2500); const a = go(w, even(1.2)); w.shot(at(3, 2.5, 8), 1800); const b = go(w, even(2)); assert.ok(Math.abs(b[0] - a[a.length - 1]) < 0.06, `${a[a.length - 1]} → ${b[0]}`); assert.ok(jolt([0, ...a, ...b, 0]) < 0.08); assert.ok(w.cam.pos.distanceTo(V(3, 2.5, 8)) < 1e-6); });
test('a late picture does not make the camera leap, and it arrives in time all the same', () => {
  const w = eye(); w.shot(at(2, 1.5, 9), 1500); go(w, even(0.6)); const x = w.cam.pos.x; go(w, [0.1]); const leap = w.cam.pos.x - x, u = eye(); u.shot(at(2, 1.5, 9), 1500); go(u, even(0.6)); const y = u.cam.pos.x; go(u, [1 / 60]); assert.ok(leap < (u.cam.pos.x - y) * 3.4); go(w, even(0.95)); assert.equal(w.pan, null);
  const slow = eye(); slow.shot(at(2, 1.5, 9), 1500); go(slow, Array(17).fill(0.1)); assert.equal(slow.pan, null, 'a machine that is always slow is not made to wait');
});
test('running after something: soft off the mark, never past it, the same on a slow machine', () => {
  const x = { a: 0 }, v = {}; let was = 0, speed = 0; for (let i = 0; i < 90; i++) { trail(x, v, { a: 1 }, 1 / 60); const s = (x.a - was) * 60; assert.ok(s >= 0 && Math.abs(s - speed) < 1.3); was = x.a; speed = s; } assert.ok(x.a <= 1 && x.a > 0.999);
  const slow = { a: 0 }, sv = {}; for (let i = 0; i < 5; i++) trail(slow, sv, { a: 1 }, 0.1); const quick = { a: 0 }, qv = {}; for (let i = 0; i < 30; i++) trail(quick, qv, { a: 1 }, 1 / 60); assert.ok(Math.abs(slow.a - quick.a) < 1e-9);
});
