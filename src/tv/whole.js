// Whatever this page would otherwise fetch as code in the middle of a show, fetched while people join. From then on a show that is running is complete in itself:
// a new version of the game that goes online meanwhile cannot get between its parts, and the first jungle game doesn't have to wait for its code.
// Phones do the same with their widgets (phone/phone.js). tools/whole.test.mjs sees to it that nothing is missing here.
import { bring } from '../shared/fetch.js';

export const FILES = ['../host/judge.js', '../scene/chaos/index.js', '../scene/chaos/kit.js', '../scene/chaos/vessels.js', '../scene/cast/crew.js', '../scene/cast/contestants.js', '../scene/cast/hosts.js', '../scene/cast/monkey.js', '../scene/cast/monkey-mischief.js',
  '../scene/sets/studio.js', '../scene/sets/studio-areas.js', '../scene/sets/jungle.js', '../scene/sets/arena.js', '../scene/games/glory.js', '../scene/games/paint.js', '../scene/games/_props.js', '../scene/glb.js', '../scene/vendor/GLTFLoader.js', '../scene/props.js', './marker.js'];
/** one after the other, with a breath in between: the lobby is moving */
export async function whole(files = FILES, ms = 120) { for (const f of files) { await bring(() => import(f)).catch((e) => console.warn(f, e.message)); await new Promise((r) => setTimeout(r, ms)); } }
