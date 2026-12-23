// Prints every line that needs a recording as JSON: [{ id, bank, text, to, mood }]. A line about a player is there once per colour.
//   --new     the new script as it will be when its host is chosen, whatever NEW_HOST says    --direct  also `say` (with the pauses) and `direct` (how), for perform.py
//   --stale   recordings no line uses any more    --count   only how much it is
import fs from 'node:fs';
import { LINES, toOf, moodOf } from '../src/content/lines.js'; import { SCRIPT } from '../src/content/script.js'; import { allBeats } from '../src/content/openings.js'; import { PLAYER_LOOKS } from '../src/shared/brand.js'; import { clipId } from '../src/host/voice.js'; import { spoken, direct } from './delivery.mjs';
const has = (x) => process.argv.includes(x), all = [], banks = has('--new') ? Object.entries(SCRIPT).map(([b, l]) => [b, l.map((x) => x[0])]) : Object.entries(LINES), SLOT = /\{(who|colour)\}/g;
const how = new Map(allBeats().map((x) => [x[0], x])); banks.push(['opening', [...how.keys()]]);
for (const [bank, l] of banks) for (const t of l) { const x = how.get(t), mood = x ? x[2] : moodOf(t) || 'dry'; for (const text of t.search(SLOT) < 0 ? [t] : PLAYER_LOOKS.map((p) => t.replace(SLOT, p.name))) all.push({ id: clipId(text), bank, text, to: x ? x[1] : toOf(t), mood, ...(has('--direct') ? { say: spoken(text, mood), direct: direct(mood) } : {}) }); }
const ids = new Set(all.map((x) => x.id)); if (has('--stale')) console.log(fs.readdirSync('voice').filter((f) => !ids.has(f.replace('.mp3', ''))).join('\n')); else if (has('--count')) console.log(all.length, 'recordings,', all.reduce((n, x) => n + x.text.length, 0), 'characters'); else console.log(JSON.stringify(all));
