// Which recordings of the host can be heard. One line to change: VOICE_PACK.
//   null    no voice: captions only, with everything else (hands, camera, timing) as if he spoke
//   'vic'   Vic Fanfare, once every line has been recorded: python3 tools/pack-voice.py <recordings> vic   (see tools/voice.md)
// To listen before that: ?voice=vic in the TV's address. Lines without a recording are captions then.
import { VOICED } from './voiced-vic.js';

export const VOICE_PACK = 'vic';
const PACKS = { vic: { dir: 'voice/vic/', clips: VOICED } }, asked = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('voice'), pack = PACKS[asked] || PACKS[VOICE_PACK] || { dir: '', clips: {} };
/** id of a line → ms, of the pack in use */
export const CLIPS = pack.clips;
export const clipUrl = (id) => `${pack.dir}${id}.mp3`;
