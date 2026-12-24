// The names of the movements. Whoever writes a new one for a certain cast (plays*.js) must not take a name that everybody else already uses for something else: a game that asks for 'throw' wants a pie thrown, not the big moment at the wheel, and a movement that is waited for returns a promise, not the actor.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
globalThis.location = globalThis.location || { search: '' };
const { CLIPS } = await import('../src/scene/clips.js'); await import('../src/scene/cast/act.js');
const { OPENING } = await import('../src/scene/cast/plays.js'), { BITS, JOBS } = await import('../src/scene/cast/plays-bits.js'), { TOCREW, CREWED } = await import('../src/scene/cast/plays-crew.js'), { BIG } = await import('../src/scene/cast/plays-big.js'), { TOYS } = await import('../src/scene/cast/plays-toys.js'), { TRICKS } = await import('../src/scene/cast/monkey-tricks.js');
/** the movements that everybody has: written in clips.js (the first of several names for the same one; the others only stand in until somebody's own version is there), or recorded for the whole cast (mocap.js) */
const ALL = Object.keys(CLIPS), FIRST = ALL.filter((n, i) => ALL.findIndex((m) => CLIPS[m] === CLIPS[n]) === i), RECORDED = ['idle', 'think', 'cheer', 'sad', 'clap', 'glad', 'panic', 'stop', 'laugh', 'point', 'tada', 'wave', 'press', 'ask', 'run', 'walk'], TAKEN = new Set(FIRST.concat(RECORDED));
/** who gets which list, and the names in it that stand for the same thing as everybody's, only better played */
const CAST = {
  'the players': [{ BIG: Object.keys(BIG), TOYS: Object.keys(TOYS) }, ['wave', 'jump', 'dance', 'dizzy', 'splash', 'tada']],
  'the presenter': [{ OPENING, TOCREW, BITS }, ['lean', 'bow', 'sit']],
  'the crew': [{ JOBS, CREWED: Object.keys(CREWED) }, ['push']],
  'the monkeys': [{ TRICKS: Object.keys(TRICKS) }, ['lean', 'bow']],
};
/** movements that react() turns into a promise: for the players, and for the others */
const PLAYERS = Object.keys(BIG).filter((n) => (BIG[n].keeps || 2) === 2), OTHERS = [].concat(OPENING, TOCREW, BITS, JOBS, Object.keys(CREWED));
const root = new URL('../', import.meta.url).pathname, files = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(d + '/' + f.name) : f.name.endsWith('.js') ? [d + '/' + f.name] : [])), read = (f) => fs.readFileSync(path.join(root, f), 'utf8'), names = (s) => (s.match(/'([a-zA-Z]+)'/g) || []).map((q) => q.slice(1, -1)), line = (s, i) => s.slice(0, i).split('\n').length;
const ARGS = '\\(((?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))*)\\)', GAMES = files('src/scene/games').concat(files('src/host/rounds'));

test('a new movement does not take a name that is already taken', () => {
  for (const who in CAST) { const [lists, same] = CAST[who], from = {}; for (const l in lists) for (const n of lists[l]) { assert.ok(!from[n], `${who}: '${n}' is in ${from[n]} and in ${l}`); from[n] = l; assert.ok(!TAKEN.has(n) || same.includes(n), `${who}: ${l} has taken '${n}', which the games already use for something else. Give the new one a name of its own`); } }
});
test('nobody who asks for a movement that is waited for goes on as if it were the actor', () => {
  const wrong = []; for (const [list, waited] of [[GAMES.concat(files('src/tv'), ['src/scene/world.js', 'src/scene/sets/studio.js']), PLAYERS], [files('src/scene/chaos').concat(files('src/tv'), files('src/scene/cast')), OTHERS]]) for (const f of list) { const s = read(f); for (const m of s.matchAll(new RegExp('\\.react' + ARGS + '\\.(?!then\\b)\\w+', 'g'))) for (const n of names(m[1].split(/,\s*\{/)[0])) if (waited.includes(n)) wrong.push(`${f}:${line(s, m.index)} ${n}`); }
  assert.deepEqual(wrong, []);
});
test('every movement that a game asks for exists', () => {
  const wrong = [], known = new Set(ALL.concat(RECORDED, Object.keys(TRICKS))); for (const f of GAMES) { const s = read(f); for (const m of s.matchAll(new RegExp('(?<!\\beel)\\.(?:react|play)\\(\\s*(\'\\w+\'|[^,()\']*\\? *\'\\w+\' *: *\'\\w+\')|pressClip = ([^;,)]+)', 'g'))) for (const n of names(m[1] || m[2])) if (!known.has(n)) wrong.push(`${f}:${line(s, m.index)} ${n}`); }
  assert.deepEqual(wrong, []);
});
