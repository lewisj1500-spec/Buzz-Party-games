// A show that is running must not fetch code any more: tv/whole.js and phone/phone.js have it all while people join. Whoever adds an import() adds it there.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const root = new URL('../src/', import.meta.url).pathname, read = (f) => fs.readFileSync(f, 'utf8').replace(/^\s*(\/\/|\*|\/\*\*).*$/gm, ''), at = (from, x) => path.resolve(path.dirname(from), x);
const statics = (f) => [...read(f).matchAll(/(?:^|[\s;}])(?:import|export)\s[^'"()]*?from\s*'(\.[^']+)'|(?:^|[\s;])import\s*'(\.[^']+)'/g)].map((m) => at(f, m[1] || m[2]));
const closure = (starts) => { const seen = new Set(), go = (f) => { if (seen.has(f)) return; seen.add(f); statics(f).forEach(go); }; starts.forEach(go); return seen; };
/** every file that a module names in import('…') or hands to load('…') */
const lazy = (f) => [...read(f).matchAll(/(?:\bimport|\bload)\((?:kind === 'jungle' \? )?'(\.[^']+\.js)'(?: : '(\.[^']+\.js)')?\)/g)].flatMap((m) => [m[1], m[2]].filter(Boolean).map((x) => at(f, x)));

test('the TV has all its code before the show begins', async () => {
  const list = /FILES = \[([^\]]+)\]/.exec(fs.readFileSync(root + 'tv/whole.js', 'utf8'))[1].match(/'[^']+'/g).map((x) => at(root + 'tv/whole.js', x.slice(1, -1))); for (const f of list) assert.ok(fs.existsSync(f), f);
  const rounds = /IDS = \[([^\]]+)\]/.exec(fs.readFileSync(root + 'host/rounds/index.js', 'utf8'))[1].match(/\w+/g).map((id) => `${root}host/rounds/${id}.js`), boot = [root + 'tv/main.js', root + 'net/web.js', root + 'content/sample.js', ...rounds], all = closure([...boot, ...list]), missing = [];
  assert.ok(all.size > 100, String(all.size)); for (const f of all) for (const x of lazy(f)) if (!all.has(x)) missing.push(`${path.relative(root, x)} (${path.relative(root, f)})`); assert.deepEqual([...new Set(missing)], []);
  for (const n of ['studio', 'jungle']) assert.ok(all.has(`${root}scene/sets/${n}.js`)); for (const n of ['contestants', 'monkey']) assert.ok(all.has(`${root}scene/cast/${n}.js`), 'tv/faces.js');
});
test('a phone has all its widgets', () => {
  const list = /WIDGETS = \[([^\]]+)\]/.exec(fs.readFileSync(root + 'phone/phone.js', 'utf8'))[1].match(/\w+/g).sort(); assert.deepEqual(list, fs.readdirSync(root + 'phone/widgets').filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort());
});
