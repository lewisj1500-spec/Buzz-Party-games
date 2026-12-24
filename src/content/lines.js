// The host's script as the show reads it: every line of vic-clean.js, vic-dirty.js, vic-crew.js, openings.js and colours.js as an entry with a name for its recording. Edit the words there, not here.
// An entry: { id, version, key: its bank, stages: '23', text: with {colour} in it, to: 'one' | 'all' | 'self' | 'crew', mood, say: directions for the voice or '' }
import { CLEAN } from './vic-clean.js';
import { DIRTY } from './vic-dirty.js';
import { CREW, SIGNS } from './vic-crew.js';
import { COLOURS } from './colours.js';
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
