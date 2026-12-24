// The host's script as the show reads it: every line of vic-clean.js, vic-dirty.js, vic-crew.js, openings.js and colours.js as an entry with a name for its recording. Edit the words there, not here.
// An entry: { id, version, key: its bank, stages: '23', text: with {colour} in it, to: 'one' | 'all' | 'self' | 'crew', mood, say: directions for the voice or '' }
import { CLEAN } from './vic-clean.js';
import { DIRTY } from './vic-dirty.js';
import { CREW, SIGNS } from './vic-crew.js';
import { COLOURS } from './colours.js';
import { EVENINGS } from './evenings.js';
import { PLAYER_LOOKS } from '../shared/brand.js';

/** strong words. Nobody switches them off: whoever picks the dirty version has picked them */
export const STRONG = /\b(fuck\w*|shit\w*)\b/i;
const soft = (t) => t.toLowerCase().replace(/\{colour\},?/g, '').replace(new RegExp(STRONG.source, 'gi'), ' ').replace(/['\u2019]/g, ''), wordsOf = (t) => new Set(soft(t).split(/[^a-z0-9]+/).filter(Boolean)), partsOf = (t) => new Set(soft(t).split(/[.!?]/).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean));
const both = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n; };
/** the same joke twice, say with and without a strong word: most of the words are the same, or two whole sentences. Both may be recorded; one evening hears one of them (host/director.js) */
export function twins(a, b) { const A = wordsOf(a), B = wordsOf(b); return (Math.min(A.size, B.size) > 3 && 2 * both(A, B) / (A.size + B.size) >= 0.7) || both(partsOf(a), partsOf(b)) > 1; }
export const SCRIPTS = { clean: CLEAN, dirty: DIRTY }, COLOUR = '{colour}';
/** a recording is named after its words, and after whoever says them how: the same words in both versions are two recordings */
export function clipId(text) { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193); return (h >>> 0).toString(16).padStart(8, '0'); }

// What sort of line it is, for his face and hands (scene/cast/hosts.js). dry: a joke at somebody's cost or at his own
const POOR = /^(wrong|early|late|noanswer|robbed|leadlost|last|lastagain|grill.*|byfriend|selfout|out|outwho|silly|herd|allwrong|minibad|foxcaught|bl_fooled|bt_short|h5_miss|h5_out|deepbad|de_none|.+_out|.+_burst|.+_caught|.+_trip)$/, GLAD = /^(right|streak|lone|newleader|comeback|runaway|deepgood|h5_top|bl_liar|bt_kept|minigood|winner|allright|boardclear|.+_win)$/, OWN = /^(drink|aside|huh|rant|saga|crew|gag_.*)$/;
export const moodOf = (key, version) => (/^intro_/.test(key) ? 'rule' : key === 'open' ? 'launch' : POOR.test(key) || OWN.test(key) || (version === 'dirty' && !GLAD.test(key)) ? 'dry' : GLAD.test(key) ? 'glad' : 'plain');

const entry = (version, key, stages, [text, to, say]) => ({ id: clipId(version + '|' + text), version, key, stages, text, to, mood: moodOf(key, version), say: say || '' });
/** by the first stage something may come in: the story of his life is told in this order (keys that look like numbers come out of an object sorted by size: '12' after '3') */
const byStage = (a, b) => a[0] - b[0] || a.length - b.length, all = (T, f) => Object.keys(T).sort(byStage).reduce((l, s) => l.concat(T[s].map((x) => f(s, x))), []);
const BANKS = {}, SHOWDOWNS = {}, CARDS = {};
for (const v of Object.keys(SCRIPTS)) {
  BANKS[v] = {}; for (const key of Object.keys(SCRIPTS[v])) BANKS[v][key] = all(SCRIPTS[v][key], (s, x) => entry(v, key, s, x));
  SHOWDOWNS[v] = all(CREW[v], (s, x) => { const beats = x.map((b) => (typeof b === 'string' ? entry(v, 'crew', s, [b, 'crew']) : Array.isArray(b) ? entry(v, 'crew', s, [b[0], 'crew', b[1]]) : { sign: b.sign, by: b.by || 'sandra' })); return { id: clipId('crew|' + v + '|' + beats.map((b) => b.sign || b.text).join('|')), version: v, stages: s, beats }; });
  CARDS[v] = all(SIGNS[v], (s, text) => ({ id: clipId('sign|' + v + '|' + text), version: v, stages: s, sign: text, by: 'sandra' }));
}
// ---- dirty Vic's evenings (evenings.js): entries as above, with ev: whose evening, lv: the level it belongs to, more: what comes after it.
// ids: a line with {colour} in it is recorded whole for each of the five (index: look), so that a name in the middle sounds like one; without it: null
const whole = (l, look) => { const c = PLAYER_LOOKS[look].name; return { id: clipId(`dirty|${l.text.split(COLOUR).join(c)}`), text: l.text.split(COLOUR).join(c), say: l.say.split(COLOUR).join(c) }; };
const nightly = (ev, key, lv, b) => { const l = entry('dirty', key, STAGE_AT[lv], b); l.ev = ev; l.lv = +lv; l.ids = l.text.includes(COLOUR) ? PLAYER_LOOKS.map((_, i) => whole(l, i).id) : null; if (Array.isArray(b[3])) l.more = b[3].map((m) => (m.say ? { line: nightly(ev, key, lv, [m.say[0], 'more', m.say[1]]), who: m.who || '' } : m)); return l; };
/** the stage that sounds like a level, for his face and body */ const STAGE_AT = ['1', '1', '2', '2', '3', '3', '3', '3'];
const NIGHTS = {}; for (const ev of Object.keys(EVENINGS)) {
  const E = EVENINGS[ev], N = (NIGHTS[ev] = { banks: {}, crew: {}, open: E.open.map((b) => (b === 'ROLL' ? b : Object.assign(nightly(ev, 'open', '1', b.slice(0, 3)), { stage: b[3] || '', card: b[4] || '' }))), roll: E.roll.map(([t, say]) => nightly(ev, 'open', '1', [t, 'one', say])) });
  for (const lv of Object.keys(E.lines)) for (const key of Object.keys(E.lines[lv])) (N.banks[key] = N.banks[key] || []).push(...E.lines[lv][key].map((b) => nightly(ev, key, lv, b)));
  for (const lv of Object.keys(E.crew)) N.crew[lv] = E.crew[lv].map((x) => { const not = (x.find((b) => b.not) || {}).not || '', beats = x.filter((b) => !b.not).map((b) => (Array.isArray(b) ? nightly(ev, 'crew', lv, [b[0], 'crew', b[1]]) : b.sign ? { sign: b.sign, by: b.by || 'sandra' } : b)); return { id: clipId('crew|' + ev + '|' + beats.map((b) => b.sign || b.text || b.wait).join('|')), version: 'dirty', stages: '123', ev, not, beats }; });
}
export const NIGHT_NAMES = Object.keys(EVENINGS);
/** one evening: { banks: { key: [entries] }, crew: { level: [exchanges] }, open: [entries, or 'ROLL'], roll: [entries] } */ export const night = (ev) => NIGHTS[ev] || null;
/** the recordings behind a line of an evening: → [{ id, text, say }] */ export const takesOf = (l) => (l.ids ? PLAYER_LOOKS.map((_, i) => whole(l, i)) : [{ id: l.id, text: l.text, say: l.say }]);
/** which recording: that player's own, where the line has one for each */ export const takeOf = (l, p) => (l.ids ? l.ids[(p ? p.look : 0) % l.ids.length] : l.id);
/** every line of an evening, with whatever follows it */ export const allOf = (ev) => { const N = NIGHTS[ev], l = [], put = (x) => { l.push(x); for (const m of x.more || []) if (m.line) put(m.line); }; for (const x of [...N.open.filter((b) => b !== 'ROLL'), ...N.roll, ...Object.values(N.banks).flat(), ...Object.values(N.crew).flat().flatMap((x) => x.beats.filter((b) => b.text))]) put(x); return l; };

/** every line of a bank in one version, whatever the stage */
export const linesOf = (version, key) => BANKS[version][key] || [];
export const banksOf = (version) => Object.keys(BANKS[version]);
/** what goes on between him and the crew: [{ id, stages, beats: [{ sign, by } | entry] }], and the cards that turn up alone: [{ id, stages, sign, by }] */
export const crewOf = (version) => SHOWDOWNS[version];
export const signsOf = (version) => CARDS[version];
/** a beat of an opening as an entry */
export const beatOf = (version, b) => entry(version, 'open', version === 'dirty' ? '1' : '0', b);
/** the ways to call somebody by their colour now → [{ id, text, say }], look: 0 to 4 */
export const coloursOf = (version, stage, look) => ((COLOURS[version] || {})[stage] || []).map(([words, say]) => { const c = PLAYER_LOOKS[look % PLAYER_LOOKS.length].name; return { id: clipId(`${version}|${stage}|${say}|${c}`), text: words.split(COLOUR).join(c), say: say.split(COLOUR).join(c) }; });

/** the caption calls a player by their own name, whatever the recording says */
export const caption = (text, p) => (p ? text.split(COLOUR).join(p.name) : text);
/** what is recorded of a line: without the colour in front */
export const bare = (text) => text.replace(/^\{colour\}, /, '');
