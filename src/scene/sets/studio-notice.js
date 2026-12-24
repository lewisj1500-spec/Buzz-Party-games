// The contestants stand beside this man all evening, and they are not blind. Whenever something happens to him, one or two of them show what they make of it: a look at him, a look at each other, and a small face (cast/face.js ASIDE). Never all, never the same one twice running, never two the same at once.
//   set.react(kind, { after = 0.25, at, sure, one }) → { who: [actors], secs, shot } or null
// kind: 'rude' (he says something he shouldn't) 'joke' 'slur' 'doze' 'spill' 'fall' 'row' (he and the crew) 'card' (one goes up) 'odd' (anything else). after: seconds until there is something to react to; at: an actor it is aimed at (this one takes it personally) or a point to look at instead of him;
// sure: it must not be left out because there has just been one; one: only one of them; flat: whoever stands higher than the others (the scores) comes down for the picture. shot: a picture of the two, for whoever has the camera to himself.
// While a question is open nobody reacts, and whoever is in the middle of something stops: nobody may look as if it were their turn.
import * as T from '../vendor/three.js';

/** what the evening does to them. Clean: they like him, on the whole. Dirty: first polite, then appalled, in the end the best evening in years */
const TONE = { c0: [['amused', 'polite', 'brow'], ['amused', 'see', 'holding']], c1: [['amused', 'holding', 'brow', 'delight'], ['see', 'amused', 'holding']], d1: [['polite', 'brow', 'bite'], ['see', 'cringe', 'brow']], d2: [['appalled', 'cringe', 'bite', 'holding'], ['see', 'holding', 'appalled', 'cringe']], d3: [['delight', 'holding', 'amused'], ['delight', 'holding', 'cringe', 'see']] };
/** some things have a face of their own, whatever the hour */
const OWN = { doze: [['brow', 'see', 'holding'], ['see', 'holding', 'amused']], card: [['holding', 'see', 'amused'], ['amused', 'holding', 'brow']], row: [['bite', 'see', 'brow'], ['cringe', 'holding', 'see']], slur: [['brow', 'see', 'bite'], ['see', 'holding', 'brow']], spill: [['appalled', 'cringe', 'see'], ['holding', 'cringe', 'bite']], fall: [['appalled', 'cringe', 'see'], ['appalled', 'holding', 'bite']] };
/** who tends to what (kinds of people as in face.js) */
const LIKES = { 0: 'brow polite', 1: 'delight amused', 2: 'cringe bite', 3: 'amused brow', 4: 'brow appalled', 6: 'delight holding', 7: 'bite cringe', 8: 'holding see', 9: 'amused holding', 10: 'brow see', 11: 'appalled brow', 12: 'delight amused' };
/** the scenes of host/gags.js by name; every other name is something 'odd' */
const SCENE = { doze: 'doze', steer: 'slur', standby: 'fall', clock: 'row', takeglass: 'slur', hide: 'row' };
const rnd = (a, b) => a + Math.random() * (b - a), REST = 4.5; // seconds after which something new may be noticed

/** o: { pods, host, evening, world, step } */
export function noticing({ pods, host, evening, world }) {
  const P = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), last = new Map(); let runs = [], quiet = 0, n = 0;
  const free = (s, after = 0) => { const a = s.actor, b = a.body; return !!(b && b.feel && a.root.visible && !a.mv && !a.shot && (a.base.name === 'idle' || (/^(cheer|sad)$/.test(a.base.name) && a.base.t + after > 2.6)) /* over their own answer by then */ && !/hot|dim|out/.test(s.state || '')); }, open = () => world.asks > 0;
  const choose = (list, a, not) => { const me = last.get(a) || {}, kind = LIKES[a.body.kind] || '', l = list.filter((x) => x !== not && x !== me.face), from = l.length ? l : list, w = from.map((x) => (kind.includes(x) ? 3 : 1)); let r = Math.random() * w.reduce((x, y) => x + y, 0); for (let i = 0; i < from.length; i++) if ((r -= w[i]) < 0) return from[i]; return from[0]; };
  const age = (a) => { const l = last.get(a); return n - (l ? l.n : -3) + Math.random() * 0.9; }, book = (a, face) => last.set(a, { n, face });
  /** the two of them, chest up, from a little beside */
  const picture = (who, flat) => {
    const h = who.map((a) => { const v = a.body.joints.head.getWorldPosition(new T.Vector3()), s = flat && pods.list.find((q) => q.actor === a); if (s) v.y -= s.lift || 0; return v; }), x = h.reduce((q, v) => q + v.x, 0) / h.length, y = h.reduce((q, v) => q + v.y, 0) / h.length, wide = Math.max(1.5, (h.length > 1 ? Math.abs(h[0].x - h[1].x) : 0) + 1.25), side = x > 0 ? -0.55 : 0.55, d = 4.4; const tall = Math.max(wide * 9 / 16, Math.abs(h[0].y - h[h.length - 1].y) + 0.95);
    return { pos: [x + side, y + 0.02, d], look: [x, y - tall * 0.04, 0] /* the name plates stay whole or out of it: here out of it */, fov: 2 * Math.atan(tall / 2 / d) * 180 / Math.PI };
  };
  function react(what = 'odd', o = {}) {
    const kind = SCENE[what] || (OWN[what] || /^(rude|joke)$/.test(what) ? what : 'odd');
    const after = o.after === undefined ? 0.25 : o.after; if (open() || (quiet > 0 && !o.sure) || !host) return null;
    const list = pods.list, can = list.filter((s) => free(s, after)); if (!can.length) return null; n++; stop();
    const tone = TONE[(evening.dirty ? 'd' : 'c') + evening.stage] || TONE[evening.dirty ? 'd1' : 'c0'], own = OWN[kind], F = own && (kind === 'fall' || kind === 'spill' || Math.random() < 0.6) ? own : tone, him = o.at && o.at.isVector3 ? o.at : host, hit = o.at && o.at.body ? list.find((s) => s.actor === o.at) : null;
    const near = (s) => { const i = list.indexOf(s); return [list[i - 1], list[i + 1]].filter((q) => q && can.includes(q)); }, oldest = (l) => l.slice().sort((p, q) => age(q.actor) - age(p.actor))[0];
    // whoever it was aimed at takes it like a man; the one beside them has the better evening
    const one = hit && can.includes(hit) ? hit : oldest(can), two = o.one ? null : oldest(near(one).length ? near(one) : can.filter((s) => s !== one)) || null, f1 = one === hit ? 'mine' : choose(F[0], one.actor), f2 = two ? choose(F[1], two.actor, f1) : '', meet = !!two && Math.abs(list.indexOf(one) - list.indexOf(two)) === 1;
    const t1 = after + rnd(0.1, 0.3), t2 = after + rnd(0.45, 0.8), look = rnd(0.55, 0.85), a = one.actor, b = two && two.actor;
    runs.push({ a, t: 0, i: 0, to: null, steps: [[Math.max(0, t1 - 0.3), him], [t1, null, f1], ...(meet ? [[t1 + look, b], [t1 + look + rnd(0.8, 1.1), him === host && Math.random() < 0.5 ? him : 0]] : [[t1 + look + 0.6, 0]]), [t1 + look + 2, 0, '', true]] }); book(a, f1);
    if (b) { runs.push({ a: b, t: 0, i: 0, to: null, steps: [[Math.max(0, t2 - 0.3), him], [t2 + 0.12, null, f2], [t1 + look + rnd(0.15, 0.35), meet ? a : him], [t1 + look + rnd(1.2, 1.6), 0], [t1 + look + 2.2, 0, '', true]] }); book(b, f2); }
    // applause, the way one claps when one has no idea what else to do
    if ((kind === 'joke' || kind === 'odd' || kind === 'card') && tone !== TONE.d2 && Math.random() < 0.3) { const c = oldest(can.filter((s) => s !== one && s !== two)); if (c && c.actor.body.clips && c.actor.body.clips.glad) { runs.push({ a: c.actor, t: 0, i: 0, to: null, steps: [[after + rnd(0.7, 1), him], [after + rnd(1, 1.2), null, 'polite', false, 'glad'], [after + 3.4, 0, '', true]] }); book(c.actor, 'polite'); } }
    quiet = after + REST; const who = b ? [a, b] : [a]; return { who, faces: [f1, f2], secs: t1 + look + 1.4, get shot() { const p = picture(who, o.flat); if (o.flat && pods.raise) for (const s of list) pods.raise(s.actor, 0, 0); return p; } };
  }
  function stop(faces) { for (const r of runs) if (faces && r.a.body.feel) r.a.body.feel(''); runs = []; }
  return {
    react, stop, /** seconds nobody has reacted to anything, for whoever tries things out */ get busy() { return runs.length; },
    update(dt) {
      quiet -= dt; if (!runs.length) return; if (open()) { stop(true); return; }
      for (const r of runs.slice()) { r.t += dt; if (r.a.mv || !r.a.body.feel) { runs.splice(runs.indexOf(r), 1); continue; } while (r.i < r.steps.length && r.t >= r.steps[r.i][0]) { const [, to, face, end, clip] = r.steps[r.i++]; if (to !== null) r.to = to; if (face && !r.a.shot) r.a.body.feel(face); if (clip && !r.a.shot && r.a.base.name === 'idle') r.a.react(clip, { len: rnd(1.9, 2.5), fade: 0.35 }); if (end) runs.splice(runs.indexOf(r), 1); } }
    },
    /** where this one's eyes are while it lasts: a point, or null (wherever they like) */
    eyes(a) { const r = runs.find((x) => x.a === a), q = r && r.to; if (!q) return null; if (q.isVector3) return P.copy(q); return q.body.joints.head.getWorldPosition(A); },
  };
}
