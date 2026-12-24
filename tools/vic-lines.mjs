// Turns a finished draft { clean: { bank: { stages: [[text, to, performed?], …] } }, rude: { … } } into src/content/vic-clean.js and vic-dirty.js.   node tools/vic-lines.mjs both.json
// It replaces both files whole. Once somebody has edited them by hand, edit them, and leave this alone.
import fs from 'node:fs';
const draft = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), HEAD = {
  clean: `// What Vic Fanfare says in the clean version: far too much coffee, no swearing.
// CLEAN = { bank: { stages: [[text, to, performed?], …] } }. Stages are digits, '01' = the line does for both: 0 the first half of the show · 1 the second half, one cup too many. (How far the evening is: src/host/evening.js)`,
  dirty: `// What Vic Fanfare says in the dirty version: the lowest point of his career, and a drink after every round. For adults.
// DIRTY = { bank: { stages: [[text, to, performed?], …] } }. Stages are digits, '23' = the line does for both: 1 sober, bored, bitter · 2 drunk · 3 hammered (the last part of the show, the finale, the end). (How far the evening is: src/host/evening.js)`,
}, RULES = `// to: 'one' = a single player: opens with {colour}, never said without a player. The line is recorded once, without the colour; the colours are recordings of their own (colours.js), put in front · 'all' = the room · 'self' = about himself, to camera.
// performed: the same words with directions for the voice, [in brackets], only where the stage's own way (tools/delivery.mjs) isn't right.
// House rules: he is the joke, or how somebody played is. Never looks, body, origin, sex or illness, and never guessing whether a player is he or she. Reactions stay short.
// Every bank and stage has something without strong words (STRONG in lines.js). intro_*: the rule, said while the demonstration runs: the rule has to be in there. When a bank is used, and which line is picked: src/host/director.js.
// After a change: node --test tools/director.test.mjs. What has to be recorded: node tools/script.mjs --count.`;
const PART = { spin: 'the wheel, the way to the jungle and back, prizes', comeback: 'the scoreboard: what the evening has been like', grill: 'at the scoreboard, to one of them', noanswer: 'questions', byfriend: 'knockouts', intro_topfive: 'High Five', intro_obscure: 'Deep End', intro_hunted: 'Outfoxed', intro_bluff: 'Tall Tales', intro_dare: 'Big Talk', intro_paint: 'Paint Job', intro_shove: 'Off You Go', intro_hornets: 'Pass It On', intro_heist: 'Banana Bandits', intro_creep: 'Let It Lie', intro_vines: 'Look Out Below', intro_chase: 'Run For It', drink: 'about himself', join: 'for the everyday moments' };
const q = (t) => (t.includes("'") || !t.includes('"') ? JSON.stringify(t) : `'${t}'`);
for (const [name, from] of [['clean', 'clean'], ['dirty', draft.dirty ? 'dirty' : 'rude']]) {
  const now = (await import(`../src/content/vic-${name}.js`).catch(() => ({})))[name.toUpperCase()] || {}, kept = Object.keys(now).filter((k) => !(k in draft[from])); for (const k of kept) draft[from][k] = now[k]; if (kept.length) console.log(name, 'kept, not in the draft:', kept.join(' '));
  let o = `${HEAD[name]}\n${RULES}\nexport const ${name.toUpperCase()} = {\n`, n = 0;
  for (const [bank, st] of Object.entries(draft[from])) {
    if (PART[bank]) o += `  // ---- ${PART[bank]}\n`; const l = Object.entries(st).filter((x) => x[1].length); if (!l.length) { o += `  ${bank}: {},\n`; continue; } o += `  ${bank}: {\n`;
    for (const [stages, lines] of l) { n += lines.length; const row = lines.map(([t, to, say]) => `[${q(t)}, '${to}'${say ? `, ${q(say)}` : ''}]`); o += row.length === 1 ? `    '${stages}': [${row[0]}],\n` : `    '${stages}': [\n${row.map((r) => `      ${r},\n`).join('')}    ],\n`; }
    o += '  },\n';
  }
  fs.writeFileSync(new URL(`../src/content/vic-${name}.js`, import.meta.url), o + '};\n'); console.log(name, n, 'lines');
}
if (draft.crew) { // the crew: cards and what he says to them
  const beat = (b) => (typeof b === 'string' ? q(b) : Array.isArray(b) ? `[${b.map(q).join(', ')}]` : `{ sign: ${q(b.sign)}${b.by && b.by !== 'sandra' ? `, by: '${b.by}'` : ''} }`), table = (T, row) => ['clean', 'dirty'].map((v) => { const x = T[v] || T.rude; return `  ${v}: {\n${Object.keys(x).map((st) => `    '${st}': [\n${row(x[st])}    ],\n`).join('')}  },\n`; }).join('');
  fs.writeFileSync(new URL('../src/content/vic-crew.js', import.meta.url), `// Vic against his crew. Nobody ever hears the crew: Sandra (floor manager), Gary (stagehand), the camera operators ('camera') and the control room ('booth') answer with cue cards, hands and faces.
// CREW = { version: { stages: [exchange, …] } }, stages as in vic-clean.js and vic-dirty.js. An exchange is a list of beats in order: { sign: 'TEXT ON THE CARD', by? (Sandra if left out) }, or a line of Vic's: text or [text, performed]. Every line is a recording, a card is not.
// An exchange is played whole or not at all (src/host/crew.js), never twice in a show, nor within the next two.
export const CREW = {\n${table(draft.crew, (l) => l.map((x) => `      [${x.map(beat).join(', ')}],\n`).join(''))}};
/** cards that turn up alone, at the back of a picture or at its edge. Never while a question is open or a result is being read */
export const SIGNS = {\n${table(draft.signs, (l) => `      ${l.map(q).join(', ')},\n`)}};\n`); console.log('crew', Object.values(draft.crew).reduce((n, x) => n + Object.values(x).reduce((m, l) => m + l.length, 0), 0), 'exchanges');
}
