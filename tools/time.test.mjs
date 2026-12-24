// The time to answer (src/shared/pace.js): 'normal' changes nothing, nobody gets less than they need, and the order stays.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} };
const { PACES, LEAST, MOST, timeFor, secondsOf, paceOf, easeOf, untrue, ONLY } = await import('../src/shared/pace.js');
const { linesOf, banksOf, NIGHT_NAMES, allOf } = await import('../src/content/lines.js'); const { Director } = await import('../src/host/director.js');
const IDS = Object.keys(PACES), KINDS = ['pick', 'think', 'type', 'said', 'patience'], dir = new URL('../src/host/rounds/', import.meta.url).pathname, code = (id) => fs.readFileSync(`${dir}${id}.js`, 'utf8');
/** what every studio round gives at the normal setting, in the order it comes: [round, what for, kind, ms…]. As it was before there was a choice */
const TODAY = [
  ['warmup', 'question', 'pick', 12000], ['subject', 'question', 'pick', 12000], ['_quiz', 'second chance', 'pick', 5000], ['brass', 'stake', 'pick', 6000], ['brass', 'question', 'pick', 8000],
  ['finale', 'question', 'pick', ...Array.from({ length: 12 }, (_, i) => Math.max(3000, 5600 - i * 300))], ['heights', 'question', 'pick', ...Array.from({ length: 10 }, (_, i) => Math.max(2800, 5400 - i * 350))],
  ['stampede', 'question', 'pick', ...Array.from({ length: 14 }, (_, i) => Math.max(2100, 4600 * 0.87 ** i))], ['pudding', 'question', 'pick', ...Array.from({ length: 16 }, (_, i) => Math.max(2200, 4800 * 0.9 ** i))], ['pies', 'question', 'pick', ...Array.from({ length: 6 }, (_, i) => Math.max(3000, 5000 * 0.92 ** i))],
  ['dibs', 'after the last word', 'pick', 4000], ['dibs', 'which answer', 'pick', 4000], ['tune', 'which tune', 'pick', 5000], ['fingers', 'each answer', 'pick', 1400, 1300, 1200, 1100, 1000], ['fingers', 'rob whom', 'pick', 3200],
  ['inline', 'order', 'think', 13000, 12000, 11000], ['nearenough', 'pointer up', 'pick', 6500, 5800, 5000], ['hunted', 'who runs', 'pick', 10000], ['hunted', 'question', 'pick', 9000],
  ['topfive', 'first try', 'type', 12000], ['topfive', 'second try', 'type', 8000], ['obscure', 'answer', 'type', 25000], ['obscure', 'does it count', 'pick', 9000], ['bluff', 'write', 'type', 32000], ['bluff', 'which is true', 'think', 16000],
  ['dare', 'promise', 'think', 13000], ['dare', 'will they', 'pick', 9000], ['dare', 'name them', 'said', 30000], ['dare', 'do they count', 'pick', 8000],
];

test('normal is exactly what it was, and so is a setting nobody knows', () => {
  for (const id of ['normal', undefined, null, '', 'constructor', 'fast']) for (const kind of KINDS) for (const ms of [1, 1000.5, 2100, 4600 * 0.87 ** 3, 12000, 32000, 90000]) assert.equal(timeFor(id, ms, kind), ms, `${id} ${kind} ${ms}`);
  for (const [, , kind, ...l] of TODAY) for (const ms of l) assert.equal(timeFor('normal', ms, kind), ms); assert.equal(paceOf('no such'), 'normal'); assert.equal(easeOf('normal'), 1);
});
test('the four settings, on an ordinary question', () => { assert.deepEqual(IDS.map((id) => [PACES[id].name, secondsOf(id)]), [['Quick', 8], ['Normal', 12], ['Relaxed', 18], ['No rush', 30]]); });
test('at every setting everybody can read, think and type', () => {
  for (const [round, what, kind, ...l] of TODAY) for (const ms of l) for (const id of IDS) { const t = timeFor(id, ms, kind), least = LEAST[kind === 'said' ? 'type' : kind]; assert.ok(t >= Math.min(ms, least), `${round}, ${what}: ${t} at ${id}`); assert.ok(t <= MOST); if (id === 'quick') assert.ok(t <= ms && t >= ms * 0.6); if (PACES[id].more) assert.ok(t >= ms * 1.2, `${round}, ${what}: hardly longer at ${id}`); }
  assert.ok(LEAST.type >= 15000); for (const id of IDS) assert.equal(timeFor(id, 30000, 'said') % 5000, 0);
});
test('the order stays: longer settings are longer, longer questions too, and what gets faster still does', () => {
  for (const kind of KINDS) { for (let ms = 500; ms <= 60000; ms += 250) { const l = IDS.map((id) => timeFor(id, ms, kind)); for (let i = 1; i < l.length; i++) assert.ok(l[i] >= l[i - 1], `${kind} ${ms}: ${l}`); if (kind !== 'patience' && ms < 24000) assert.ok(l[3] > l[2] && l[2] > l[1] || kind === 'said'); }
    for (const id of IDS) { let was = 0; for (let ms = 500; ms <= 60000; ms += 100) { const t = timeFor(id, ms, kind); assert.ok(t >= was, `${id} ${kind} ${ms}`); was = t; } } }
  for (const [round, what, kind, ...l] of TODAY) for (const id of IDS) for (let i = 1; i < l.length; i++) if (l[i] < l[i - 1] - 50) assert.ok(timeFor(id, l[i], kind) < timeFor(id, l[i - 1], kind), `${round}, ${what} at ${id}, question ${i + 1}`);
});
test('a round never gives up sooner because people have more time', () => { for (const ms of [45000, 60000, 70000, 115000]) { assert.equal(timeFor('quick', ms, 'patience'), ms); assert.equal(timeFor('long', ms, 'patience'), ms * 2.5); } });
test('speed is worth the same share of the time, and at the normal setting exactly what it was', async () => {
  const src = fs.readFileSync(new URL('../src/host/ctx.js', import.meta.url), 'utf8'), body = /speedPoints\(ms, limit, max = 1000\) \{(.*)\}\n/.exec(src)[1], clamp = (x, a, b) => Math.min(b, Math.max(a, x)), now = new Function('clamp', 'ms', 'limit', 'max', body).bind(null, clamp), was = (ms, limit, max) => Math.round((max * 0.7 + max * 0.3 * clamp(1 - (ms - 2000) / (limit - 2000), 0, 1)) / 10) * 10;
  for (let ms = 0; ms <= 12060; ms += 7) { assert.equal(now(ms, 12000, 1000), was(ms, 12000, 1000)); for (const id of ['quick', 'relaxed', 'long']) { const T = timeFor(id, 12000); assert.ok(Math.abs(now(ms / 12000 * T, T, 1000) - was(ms, 12000, 1000)) <= 10); } } assert.equal(now(60000, 30000, 1000), 700);
});
test('no studio round has a time for answering of its own: all of them ask ctx.time()', () => {
  const rounds = fs.readdirSync(dir).filter((f) => /kind: 'quiz'/.test(fs.readFileSync(dir + f, 'utf8'))).map((f) => f.slice(0, -3)); assert.ok(rounds.length >= 17, String(rounds.length));
  for (const id of [...rounds, '_quiz', '_floor']) { const s = code(id); if (/\b(ask|quiz)\(ctx, \{/.test(s) && !/ctx\.time\(/.test(s)) { assert.ok(['warmup', 'subject', 'heights', 'pies', 'finale'].includes(id), `${id}: neither`); continue; } // _quiz.js and _floor.js do it for those
    for (const m of s.matchAll(/\b(ctx\.ask|poll|typeAll|gather)\((?:ctx, )?\{[^}]*?\bms: ([\w.]+)/g)) assert.ok(/^(ctx\.time|limit|LIMIT|write|vote|call|choose|ms|total|at)$/.test(m[2]), `${id}: ${m[0].slice(-60)}`); }
});
test('lines that name a time are said only where they are true', () => {
  const said = [...['clean', 'dirty'].flatMap((v) => banksOf(v).flatMap((k) => linesOf(v, k))), ...NIGHT_NAMES.flatMap(allOf)].map((l) => l.text); for (const [words] of ONLY) assert.ok(said.some((t) => words.test(t)), `nobody says ${words} any more`);
  for (const t of said) assert.ok(!untrue(t, 'normal'), t); assert.ok(untrue('You\'ve got ten seconds. I\'m not counting them.', 'long')); assert.ok(untrue('You\'ve got ten seconds. I\'m not counting them.', 'quick'));
  const night = NIGHT_NAMES[0], at = (pace) => { let t = 0; const d = new Director({ lines: linesOf, keep: { get: (k, x) => x, set() {} }, t: () => (t += 60000), now: () => ({ version: 'dirty', stage: 2, level: 3, back: 3, night, rounds: 2, of: 6 }), untrue: (l) => untrue(l.text, pace) }); d.begin(); return d; };
  assert.ok(at('normal').tonight('question').some((l) => /ten seconds/.test(l.text))); for (const id of ['quick', 'relaxed', 'long']) { const l = at(id).tonight('question'); assert.ok(l.length && !l.some((x) => /ten seconds/.test(x.text)), id); }
  for (const v of ['clean', 'dirty']) for (const k of banksOf(v)) for (const id of IDS) assert.ok(linesOf(v, k).some((l) => !untrue(l.text, id)), `${v} ${k}: nothing left at ${id}`);
});
