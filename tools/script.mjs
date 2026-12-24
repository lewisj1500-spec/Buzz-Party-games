// Everything that has to be recorded, as JSON: [{ id, version, stages, bank, text: the bare words, perf: the same with directions of its own, or null: the stage's way will do (delivery.mjs), to, have: is it recorded? }]. "{colour}, …" lines without the colour; the colours by themselves, several ways each.
//   --version clean|dirty   --stage 2   --bank colour|open|crew|out…   --new   only what has no recording in the pack yet
//   --direct   also say (with directions in any case) and direct (how, in words)
//   --count   how much it is, by version and stage    --stale   recordings no line uses any more    --thin   banks that have few lines for a stage
import fs from 'node:fs';
import { SCRIPTS, banksOf, linesOf, crewOf, beatOf, coloursOf, bare, STRONG, NIGHT_NAMES, allOf, takesOf } from '../src/content/lines.js'; import { allBeats } from '../src/content/openings.js'; import { COLOURS } from '../src/content/colours.js'; import { PLAYER_LOOKS } from '../src/shared/brand.js'; import { STAGES } from '../src/host/evening.js'; import { VOICED } from '../src/content/voiced-vic.js'; import { spoken, direct } from './delivery.mjs';
/** every recording there has to be */
export function script() {
  const all = [], put = (l, bank = l.key, have = false) => all.push({ id: l.id, version: l.version, stages: l.stages, bank, text: bare(l.text), perf: l.say || null, to: l.to, have: have || !!VOICED[l.id] });
  for (const v of Object.keys(SCRIPTS)) {
    for (const b of allBeats(v)) put(beatOf(v, b), 'open', b[4] === 'sample'); for (const k of banksOf(v)) for (const l of linesOf(v, k)) put(l); for (const x of crewOf(v)) for (const b of x.beats) if (b.text) put(b);
    for (const st of Object.keys(COLOURS[v])) for (let look = 0; look < PLAYER_LOOKS.length; look++) for (const c of coloursOf(v, st, look)) put({ ...c, version: v, stages: st, to: 'one' }, 'colour');
  }
  const had = new Set(); for (const ev of NIGHT_NAMES) for (const l of allOf(ev)) for (const t of takesOf(l)) if (!had.has(t.id)) { had.add(t.id); all.push({ id: t.id, version: 'dirty', stages: l.stages, bank: `${ev} ${l.lv} ${l.key}`, night: ev, text: t.text, perf: t.say, to: l.to, have: !!VOICED[t.id] }); }
  return all;
}
if (process.argv[1] && process.argv[1].endsWith('script.mjs')) {
  const arg = (x) => { const i = process.argv.indexOf('--' + x); return i < 0 ? null : process.argv[i + 1] || true; }, has = (x) => process.argv.includes('--' + x); let all = script(); const ids = new Set(all.map((x) => x.id));
  if (arg('version')) all = all.filter((x) => x.version === arg('version')); if (arg('stage')) all = all.filter((x) => x.stages.includes(arg('stage'))); if (arg('bank')) all = all.filter((x) => x.bank === arg('bank')); if (has('new')) all = all.filter((x) => !x.have);
  if (has('stale')) { const d = 'voice/vic'; console.log(fs.existsSync(d) ? fs.readdirSync(d).filter((f) => !ids.has(f.replace('.mp3', ''))).join('\n') : ''); }
  else if (has('count')) { const rows = {}; for (const x of all) { const k = `${x.version} ${x.stages}`, r = (rows[k] = rows[k] || [0, 0, 0, 0]); r[0]++; r[1] += x.text.length; r[2] += (x.perf || x.text).length; r[3] += x.have ? 1 : 0; } for (const k of Object.keys(rows)) console.log(k.padEnd(10), String(rows[k][0]).padStart(4), 'recordings', String(rows[k][1]).padStart(6), 'characters,', rows[k][2], 'with directions,', rows[k][3], 'recorded'); console.log(all.length, 'recordings,', all.reduce((n, x) => n + x.text.length, 0), 'characters,', all.reduce((n, x) => n + (x.perf || x.text).length, 0), 'with directions,', all.filter((x) => STRONG.test(x.text)).length, 'with strong words'); }
  else if (has('thin')) for (const v of Object.keys(SCRIPTS)) for (const st of STAGES[v]) { const n = {}; for (const k of banksOf(v)) { const c = linesOf(v, k).filter((l) => l.stages.includes(String(st))).length; if (c < 3 && !/^(intro|gag)_/.test(k)) (n[c] = n[c] || []).push(k); } console.log(`${v} ${st}`); for (const c of Object.keys(n)) console.log(`   ${c}: ${n[c].join(' ')}`); }
  else console.log(JSON.stringify(has('direct') ? all.map((x) => ({ ...x, say: spoken(x.version, x.stages, x.text, x.perf), direct: direct(x.version, x.stages) })) : all));
}
