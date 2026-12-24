// The step before every game: who holds it up and who doesn't. The same with real pages: node tools/ready.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { missing, enough, mayStart, CALL, ANY, Enough, soft } from '../src/host/ready-rules.js';
import { BRIEFS, briefOf } from '../src/content/briefs.js';
const P = (name, o = {}) => ({ name, up: true, bot: false, gone: false, ...o }), bot = (n) => P('Robot ' + n, { bot: true });

test('two phones and three robots: all five have to be ready', () => {
  const l = [P('Lewis'), P('Sam'), bot(1), bot(2), bot(3)], on = new Set(); assert.equal(enough(l, on), false); l.slice(1).forEach((p) => on.add(p)); assert.deepEqual(missing(l, on), [l[0]]); assert.equal(enough(l, on), false); on.add(l[0]); assert.equal(enough(l, on), true);
});
test('a phone that dropped out holds nobody up, and counts again when it is back', () => {
  const l = [P('Lewis'), P('Sam', { up: false }), bot(1)], on = new Set([l[0], l[2]]); assert.equal(enough(l, on), true); l[1].up = true; assert.equal(enough(l, on), false); on.add(l[1]); assert.equal(enough(l, on), true);
});
test('whoever left does not count, whoever comes late does', () => {
  const l = [P('Lewis'), P('Sam', { gone: true })], on = new Set([l[0]]); assert.equal(enough(l, on), true); l.push(P('Priya')); assert.equal(enough(l, on), false);
});
test('nobody has pressed: it waits, however long', () => { const l = [P('Lewis'), P('Sam')], on = new Set(); assert.equal(enough(l, on), false); assert.deepEqual(mayStart(l, on, l[0], 1e6), []); });
test('only robots have pressed: nobody may start without the people', () => { const l = [P('Lewis'), bot(1)], on = new Set([l[1]]); assert.equal(enough(l, on), false); assert.deepEqual(mayStart(l, on, l[0], ANY + 1), []); });
test('somebody never presses: first the starter may go on, later everybody who is ready', () => {
  const l = [P('Lewis'), P('Sam'), P('Priya')], on = new Set([l[0], l[2]]); assert.deepEqual(mayStart(l, on, l[0], CALL - 1), []); assert.deepEqual(mayStart(l, on, l[0], CALL), [l[0]]); assert.deepEqual(mayStart(l, on, l[0], ANY), [l[0], l[2]]);
  assert.deepEqual(mayStart(l, on, l[1], CALL), []); /* the starter is the one who is missing */ assert.deepEqual(mayStart(l, on, l[1], ANY), [l[0], l[2]]); on.add(l[1]); assert.deepEqual(mayStart(l, on, l[0], ANY), []);
});
test('every game says in three short lines what to do, how to score and how to lose', () => {
  const kinds = ['buzz', 'bars', 'order', 'buzzbars', 'barsbuzz', 'type', 'stick'];
  for (const [id, b] of Object.entries(BRIEFS)) { assert.ok(b.do.length >= 1 && b.do.length <= 2, id); for (const t of [...b.do, b.end]) { assert.ok(t.length <= (t === b.end || b.hands.k === 'stick' ? 28 : 23), `${id}: ${t}`); assert.ok(!/[.]$/.test(t), `${id}: ${t}`); } assert.ok(kinds.includes(b.hands.k), id); }
  assert.deepEqual(briefOf({ id: 'new', name: 'New', how: ['Do this.', 'Or that.'] }).do, ['Do this.']);
});
test('a demonstration that is cut short: who waits for it is told, where nobody waits nothing is heard, and real mistakes stay loud', async () => {
  const loud = [], on = (e) => loud.push(e); process.removeAllListeners('unhandledRejection'); process.on('unhandledRejection', on);
  try {
    const cut = () => soft(Promise.reject(new Enough())); cut(); /* c.go(1, 0, 0); and on */ cut().then(() => 1); cut().then(() => 1).then(() => 2); await assert.rejects(async () => { await cut(); }, Enough); await assert.rejects(Promise.all([cut(), soft(Promise.resolve(1))]), Enough); assert.equal(await soft(Promise.resolve(3)), 3);
    await new Promise((r) => setTimeout(r, 20)); assert.deepEqual(loud, []); soft(Promise.reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))); await new Promise((r) => setTimeout(r, 20)); assert.deepEqual(loud, []); soft(Promise.reject(new Error('a mistake'))); await new Promise((r) => setTimeout(r, 20)); assert.ok(loud.length >= 1 && loud[0].message === 'a mistake');
  } finally { process.removeListener('unhandledRejection', on); }
});
