// Guards the browser floor for old TVs, and that every file parses.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { stale } from './squeeze.mjs';
const root = new URL('..', import.meta.url).pathname; let bad = 0;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const js = [[/\?\.(?=[a-zA-Z_[(])/, '?.'], [/\?\?/, '??'], [/(\|\||&&)=/, '||='], [/(?<!\bvoice)\.at\(/, '.at('], [/\.replaceAll\(/, 'replaceAll'], [/structuredClone|randomUUID/, 'new API']];
const css = [[/:has\(|color-mix|@layer|@container|oklch/, 'new CSS']];
for (const f of [...walk(root + 'src'), ...walk(root + 'css')]) {
  if (/vendor/.test(f)) continue; const rel = path.relative(root, f), t = fs.readFileSync(f, 'utf8');
  if (f.endsWith('.js')) { try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { bad++; console.log(rel, String(e.stderr).split('\n').slice(0, 5).join('\n')); } }
  t.split('\n').forEach((l, i) => { const c = l.replace(/(^|\s)\/\/.*$/, '').replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, "''"); for (const [re, n] of f.endsWith('.js') ? js : f.endsWith('.css') ? css : []) if (re.test(c)) { bad++; console.log(`${rel}:${i + 1} uses ${n}`); } });
}
for (const f of stale()) { bad++; console.log(`assets/models/${f}.gz is missing or out of date: node tools/squeeze.mjs`); }
console.log(bad ? bad + ' problems' : 'lint ok'); process.exit(bad ? 1 : 0);
