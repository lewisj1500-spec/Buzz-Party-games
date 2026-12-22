// Prints every line of the host's script that needs a recording, as JSON: [{id, bank, text}]. With --stale: recordings no line uses any more.
import fs from 'node:fs';
import { LINES } from '../src/content/lines.js'; import { PLAYER_LOOKS } from '../src/shared/brand.js'; import { clipId } from '../src/host/voice.js';
const all = Object.entries(LINES).flatMap(([bank, l]) => l.flatMap((t) => (/\{who\}/.test(t) ? PLAYER_LOOKS.map((p) => t.replace(/\{who\}/g, p.name)) : [t]).map((text) => ({ id: clipId(text), bank, text }))));
const ids = new Set(all.map((x) => x.id)); if (process.argv.includes('--stale')) console.log(fs.readdirSync('voice').filter((f) => !ids.has(f.replace('.mp3', ''))).join('\n')); else console.log(JSON.stringify(all));
