// Which recordings of the host can be heard. One line to change: VOICE_PACK.
//   null       no voice: captions only, with everything else (mouth, camera, timing) as if he spoke
//   'vic'      Vic Fanfare, once he has been recorded: python tools/pack-voice.py <recordings> vic   (see tools/voice.md)
//   'gloria'   the first host's old recordings and the old lines that go with them. Not for the show any more
import { VOICED } from './voiced.js';
import { VOICED as VIC } from './voiced-vic.js';

export const VOICE_PACK = null;
const PACKS = { vic: { dir: 'voice/vic/', clips: VIC }, gloria: { dir: 'voice/', clips: VOICED } }, pack = PACKS[VOICE_PACK] || { dir: '', clips: {} };
/** clipId → ms, of the pack in use */
export const CLIPS = pack.clips;
export const clipUrl = (id) => `${pack.dir}${id}.mp3`;
