// The closing picture of a jungle game: the winner stands in front, and this is what the others get up to behind that broad back. Pairs on one side quarrel about whose fault it was, whoever is alone sulks, mocks the winner or pulls a face.
// _troop.js calls antics.fn once a round, about four seconds before the leaves close (what is in o is written there). They stay in their places, on their feet, and nothing they do is in front of the winner.
import * as troop from './_troop.js';
import { PRANKS, SOLOS, gap } from '../cast/monkey-mischief.js';

const any = (l) => l[Math.floor(Math.random() * l.length)], mixed = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** [act, face, seconds]: a mood, and then what comes of it */
const ALONE = [[['huff', 'cross', 1.7], ['nyah', 'tongue', 1.7]], [['stamp', 'cross', 1.4], ['huff', 'sulk', 2]], [['sulk', 'sulk', 1.7], ['sly', 'grin', 1.8]], [['jeer', 'smug', 1.7], ['snigger', 'laugh', 1.9]], [['corner', 'sulk', 1.9], ['bum', 'tongue', 2.2]], [['oops', 'innocent', 1.6], ['jeer', 'cross', 1.7]]];
const PAIRS = ['scold', 'shove', 'noses', 'slaps', 'ear', 'tap'];

export function closing(o) {
  const { show, K } = o, S = (k) => k.root.scale.x || 1; let on = true; const end = o.ms / 1000 - 0.25, at = (s, f) => show.later(Math.max(1, s * 1000), () => { if (on) f(); }), left = new Set(o.losers), acts = mixed(ALONE), win = o.winners[0] && o.winners[0].a;
  // two next to each other, on the same side: they have something to say to each other
  const two = []; for (let i = 0; i + 1 < o.losers.length; i++) { const a = o.losers[i], b = o.losers[i + 1]; if (a.side === b.side && !a.afloat && !b.afloat && left.has(a) && left.has(b) && a.a.body.marks && b.a.body.marks) { left.delete(a); left.delete(b); two.push(Math.random() < 0.5 ? [a, b] : [b, a]); } }
  const names = mixed(PAIRS); two.forEach(([a, b], i) => {
    const n = names[i % names.length], P = PRANKS[n], d = Math.hypot(b.x - a.x, b.z - a.z) || 1, g = gap(n, a.a, b.a), step = Math.max(-0.4 * K, Math.min(0.4 * K, (d - g) / 2)), ux = (b.x - a.x) / d, uz = (b.z - a.z) / d, V3 = a.a.root.position.constructor, t0 = 0.15 + i * 0.35;
    at(t0, () => { a.a.face('cross').lookAt(b.a); b.a.face('cross').lookAt(a.a); o.act(a.p, 'huff'); o.act(b.p, 'huff'); });
    at(t0 + 0.55, () => { for (const [x, s] of [[a, 1], [b, -1]]) { x.a.lookAt(null); o.act(x.p, 'walk'); x.a.go(new V3(x.x + ux * step * s, x.y, x.z + uz * step * s), 380, { ry: x.yaw }); } });
    at(t0 + 0.95, () => { o.act(a.p, P.a, { restart: true, mate: b.a, apart: (d - 2 * step) / S(a.a) }); o.act(b.p, P.b, { restart: true, mate: a.a, apart: (d - 2 * step) / S(b.a), late: true }); });
    if (!P.loop && t0 + 0.95 + P.len < end) at(t0 + 0.95 + P.len, () => { o.act(a.p, 'snigger', { at: b.a }); o.act(b.p, 'huff'); });
  });
  let i = 0; for (const e of left) {
    if (e.afloat) { const f = any(['tongue', 'sulk', 'cross']); at(0.4 + i * 0.4, () => { e.a.lookAt(win).face(f); }); i++; continue; }
    const l = acts[i % acts.length], t0 = 0.1 + i * 0.4; i++; at(t0, () => { e.a.lookAt(null).face(l[0][1]); o.act(e.p, l[0][0], { side: -e.side }); }); at(t0 + Math.min(l[0][2], (SOLOS[l[0][0]] || {}).loop ? 9 : l[0][2]), () => { e.a.face(l[1][1]); o.act(e.p, l[1][0], { side: -e.side, at: win && l[1][0] !== 'bum' ? win : undefined }); });
  }
  return () => { on = false; for (const e of o.losers) e.a.lookAt(null); };
}
if (troop.antics) troop.antics.fn = closing;
