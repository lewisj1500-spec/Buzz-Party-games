// The host's sentences and the show that waits for them (src/host/voice.js): a show clock fifty times as fast, no picture, no sound.
import test from 'node:test'; import assert from 'node:assert/strict';
const { Host } = await import('../src/host/voice.js'), { linesOf } = await import('../src/content/lines.js'), { evening } = await import('../src/host/evening.js');
const FAST = 50, wait = (ms) => new Promise((r) => setTimeout(r, ms / FAST)), LONG = 3000;
function stage(slow = 0) {
  const heard = [], clock = { paused: false, t: () => performance.now() * FAST, after: (ms, f) => setTimeout(f, ms / FAST), wait: (ms) => wait(ms) }, clips = new Proxy({}, { get: () => LONG, has: () => true, ownKeys: () => ['x'], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
  const audio = { load: () => wait(slow).then(() => ({})), speak: () => { const v = { secs: LONG / 1000, from: clock.t(), stop: () => { v.till = v.till || clock.t(); } }; heard.push(v); return v; }, duck() {} }, tv = { say() {}, address() {} }, h = new Host(tv, audio, { clips, url: (id) => id });
  h.game = { clock, speed: 0, settings: { voice: true }, players: [], log: new Map(), ctx: null }; evening.begin(6); return { h, heard, clock };
}
test('a sentence that nobody waits for is not cut off by the next thing that lets him finish', async () => {
  for (const slow of [0, 200]) { const { h, heard, clock } = stage(slow); assert.ok(linesOf(evening.version, 'sinking').length); evening.finale(); let said = false; for (let i = 0; i < 20 && !said; i++) { said = await h.line('sinking', {}, { wait: false, bare: true }); } assert.ok(said); await h.finished(4200); assert.equal(heard.length, 1); const ms = (heard[0].till || clock.t()) - heard[0].from; assert.ok(ms > LONG * 0.9, `heard for ${Math.round(ms)} ms of ${LONG}`); }
});
test('when his time is up he stops, and the show goes on', async () => {
  const { h, heard } = stage(); await h.finished(4200); /* nothing to wait for */ const l = linesOf(evening.version, 'sinking')[0]; h.audio.speak = () => { const v = { secs: 60, stop: () => { v.till = 1; } }; heard.push(v); return v; }; h.say(l, { wait: false }); while (!h.talking) await wait(50); await h.finished(300); assert.equal(h.talking, false); assert.ok(heard[0].till);
});
