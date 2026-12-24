// Who has to be ready, who is being waited for, and who may go on without them. No screen in here, so that tools/ready.test.mjs can try it out. Used by ready.js.
/** ms after the sign went up: the host calls whoever is missing, and the starter's phone may go on without them · everybody who is ready may · how long the sign takes to leave · ms until somebody is called again · how long a robot takes, from and to */
export const CALL = 20000, ANY = 45000, OFF = 600, AGAIN = 25000, /** ms there are for his word as they set off */ GO = 2600, ROBOT = [400, 1500];
/** who is still missing. pressed: Set of players. Robots take a moment too; a phone that has dropped out holds nobody up */
export const missing = (players, pressed) => players.filter((p) => !p.gone && !pressed.has(p) && (p.bot || p.up));
/** is everybody ready? Not when nobody at all has pressed: then it waits */
export const enough = (players, pressed) => players.some((p) => !p.gone && pressed.has(p)) && !missing(players, pressed).length;
/** who may go on without the missing people, ms after the sign went up. vip: the phone that started the show */
export function mayStart(players, pressed, vip, ms) {
  const here = players.filter((p) => !p.gone && !p.bot && p.up && pressed.has(p)); if (ms < CALL || !here.length || !missing(players, pressed).some((p) => !p.bot)) return [];
  return ms >= ANY ? here : here.filter((p) => p === vip);
}

/** everybody is ready: what ends a demonstration in the middle */
export class Enough extends Error { constructor() { super('everybody is ready'); this.name = 'Enough'; } }
const calm = (e) => { if (!(e instanceof Enough) && !(e && e.name === 'AbortError') /* skipped, or the show is over */) throw e; };
class Soft extends Promise { then(a, b) { const q = super.then(a, b); super.then.call(q, undefined, calm); return q; } }
/** What a demonstration waits for: c.wait, c.go, c.press. Whoever awaits it is told that it was cut short; where nobody does ("walk on, while I say something") it ends without a word. Every other error stays as loud as it was */
export const soft = (p) => { const s = new Soft((r) => r(p)); Promise.prototype.then.call(s, undefined, calm); return s; };
