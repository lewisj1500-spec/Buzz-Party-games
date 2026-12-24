// Pranks and quarrels among the monkeys, and who gets up to something while everybody waits. What it looks like is in monkey-tricks.js.
//
//   a.play('sly')                       one monkey alone. Names and lengths: SOLOS. Those that don't loop end by themselves and the monkey stands about again
//     o: side: 1 | -1 (whatever it is about is on its own left | right), at: actor (the same, looked up), lean: x, y · poke: y, z (metres of a monkey)
//   await prank(world, 'tap', a, b, o)  a does it to b. Names, lengths, distances: PRANKS. a goes over to b first and back afterwards
//     o: stay: true (both stand where they should, nobody walks) · back: false (a stays there afterwards) · prop: Object3D (steal: what b has in the hand, tug: what they pull at; without it they bring a banana of their own) · secs: how long, for those that loop · grudge: false (nobody minds)
//     Comes back with { done: true }, or false when it was cut short. The promise has .cut() ends it now · .let(a) tug: a lets go
//     Anything else that is told to a or b while it runs (play, go, a new scene) ends it at once; it never fights with the game about somebody
//     'help' is for somebody who sits there after a fall (play('sitdown')): a gives b a hand
//   gap('tap', a, b)                    how far apart the two stand for it, in metres of the world (their sizes are in there); spot(world, 'tap', a, b) where a stands
//   pass(world, actors, prop, o)        a thing goes from the first to the last behind everybody's back. Shoulder to shoulder: gap('pass', a, b)
//   ready(a)                            attention! with a salute, or a strut (everybody has a way of their own)
//   mischief(world, actors, o)          whoever waits is up to something; returns { stop(), hush(on), on }
// Everything runs on the time of the world (a pause pauses it) and waits for nobody when nothing is drawn.
import * as T from '../vendor/three.js';
import { SOLOS, bit } from './monkey-tricks.js';
export { SOLOS };

const near = (a) => Math.atan2(Math.sin(a), Math.cos(a)), smooth = (u) => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }, V = (x, y, z) => new T.Vector3(x, y, z), size = (a) => a.root.scale.x || 1, isMonkey = (a) => !!(a && a.body && a.body.pup && a.body.marks);
/** half as wide as somebody stands there; any other of the marks, in the world */
const half = (a) => a.body.marks.half * size(a), mark = (a, n) => a.body.marks[n] * size(a);
/** name: [seconds, act of a, act of b, how far apart, special]. apart(a, b, k): metres, k: the mean of their sizes. back: a stands so much further from the audience */
const side = (more = 0.04) => (a, b, k) => half(a) + half(b) + more * k, arms = (more) => (a, b, k) => mark(a, 'arm') + mark(b, 'arm') + more * k;
export const PRANKS = {
  tap: { len: 3.8, a: 'tapA', b: 'tapB', apart: side(0.09), back: 0.12 }, tail: { len: 3, a: 'tailA', b: 'tailB', apart: side(0.24), back: 0.3 }, ear: { len: 2.6, a: 'flickA', b: 'flickB', apart: side(0.13), back: 0.05 }, bunny: { len: 3.6, a: 'bunnyA', b: 'bunnyB', apart: (a, b, k) => 0.34 * k + 0.6 * Math.max(0, mark(a, 'wide') + mark(b, 'wide') - 0.39 * k), back: 0.54 },
  bump: { len: 2.2, a: 'bumpA', b: 'bumpB', apart: side(-0.02), slide: (t) => [0, 0.42 * smooth((t - 0.76) / 0.26)] }, shake: { len: 3.2, a: 'shakeA', b: 'shakeB', apart: side(0.42) }, steal: { len: 3.6, a: 'stealA', b: 'stealB', apart: side(0.06), back: 0.06 }, blow: { len: 2.8, a: 'blowA', b: 'blowB', apart: side(0.12), back: 0.2 },
  pat: { len: 1.9, a: 'patA', b: 'patB', apart: side(0.03), back: 0.06, slide: (t) => [0, 0.3 * smooth((t - 0.54) / 0.24)] },
  slaps: { len: 3, loop: true, a: 'slaps', b: 'slaps', apart: arms(-0.28) }, holdoff: { len: 4, loop: true, a: 'holdA', b: 'holdB', apart: (a, b, k) => mark(a, 'arm') + b.body.marks.brow[1] * size(b) + 0.14 * k, slide: (t) => [0, -0.03 * Math.abs(Math.sin(t * 9))] }, tug: { len: 4.5, loop: true, a: 'tug', b: 'tug', apart: arms(0.12), slide: (t) => { const u = 0.13 * Math.sin(t * Math.PI * 2 / 1.5); return [u, u]; } },
  shove: { len: 3.3, loop: true, a: 'jostle', b: 'jostle', apart: side(-0.03), slide: (t) => { const f = (t / 1.1) % 1, u = f < 0.5 ? smooth((f - 0.2) / 0.2) : 1 - smooth((f - 0.7) / 0.2); return [0.12 * u - 0.06, 0.12 * u - 0.06]; } }, chase: { len: 3.6, a: 'chase', b: 'flee', apart: (a, b, k) => 1.3 * k, ring: true }, noses: { len: 3.6, a: 'noseA', b: 'noseB', apart: (a, b, k) => mark(a, 'nose') + mark(b, 'nose') + 0.105 * k }, scold: { len: 3.4, loop: true, a: 'scoldA', b: 'scoldB', apart: side(0.3) }, wrestle: { len: 2.6, a: 'ball', b: 'ball', apart: (a, b) => 0.76 * (mark(a, 'nose') + mark(b, 'nose')), roll: true },
  help: { len: 2.2, a: 'helpA', b: 'helpB', apart: side(0.3) }, pass: { len: 0.45, a: 'passGive', b: 'passTake', apart: side(0.03) },
};
/** which way is right in the picture, on the ground */
const across = (world) => { const m = world.camera && world.camera.matrixWorld.elements, l = m ? Math.hypot(m[0], m[2]) || 1 : 1; return m ? V(m[0] / l, 0, m[2] / l) : V(1, 0, 0); };
export function gap(name, a, b) { const p = PRANKS[name]; return isMonkey(a) && isMonkey(b) ? p.apart(a, b, (size(a) + size(b)) / 2) : 1; }
/** where a stands for it: beside b, on the side it comes from */
export function spot(world, name, a, b) { const x = across(world), p = PRANKS[name], k = (size(a) + size(b)) / 2, d = a.root.position.clone().sub(b.root.position), s = d.dot(x) < 0 ? -1 : 1, g = gap(name, a, b); return b.root.position.clone().addScaledVector(x, s * g).add(V(x.z, 0, -x.x).multiplyScalar((p.back || 0) * k)); }

const CUT = {};
/** one piece of business between two (or one alone going somewhere): waits, walks and plays on the world's clock, and lets go of everybody the moment somebody else wants them */
class Job {
  constructor(world, l) { this.world = world; this.l = l; this.mine = new Map(); this.waits = []; this.runs = new Set(); this.beat = 0; this.over = false; for (const a of l) { if (a.body.job) a.body.job.cut(); this.mine.set(a, a.base); a.body.job = this; a.body.pup.job = { seen: () => this.seen() }; } this.off = world.tick((dt) => this.tick(dt)); }
  /** each body says so in every picture: when the clock of the round is gone, so are we */
  seen() { if (this.over) return; if (this.beat === this.last) { if (++this.lost > 3 * this.l.length) this.cut(); } else { this.last = this.beat; this.lost = 0; } }
  tick(dt) {
    this.beat++; for (const a of this.l) if (a.base !== this.mine.get(a) || a.mv || !isMonkey(a) || a.body.job !== this) return this.cut(a);
    for (const f of [...this.runs]) if (!this.over && f(dt) === false) this.runs.delete(f); for (const w of [...this.waits]) if ((w.t -= dt) <= 0) { this.waits.splice(this.waits.indexOf(w), 1); w.ok(); }
  }
  wait(s) { return this.over ? Promise.reject(CUT) : new Promise((ok, no) => this.waits.push({ t: s, ok, no })); }
  play(a, name, o = {}) { if (this.over) return; a.play(name, { restart: true, ...o }); this.mine.set(a, a.base); }
  every(f) { this.runs.add(f); return () => this.runs.delete(f); }
  /** on foot to a point: turns there, walks, stops. A short way is done sideways, with the face to whoever is watching */
  async walk(a, to, { how = 'walk', speed = 1.5, ry } = {}) {
    const r = a.root, v = speed * size(a) / 1.2, d0 = Math.hypot(to.x - r.position.x, to.z - r.position.z); if (d0 < 0.04) return; this.play(a, how, { speed: how === 'walk' ? v / 1.7 : how === 'run' ? v / 4.2 : 1 }); let u = 0; const from = r.position.clone(), T1 = d0 / v + 0.25, y0 = r.rotation.y, h0 = near(Math.atan2(to.x - from.x, to.z - from.z) - y0), h = y0 + (d0 < 1.5 * size(a) ? Math.max(-0.95, Math.min(0.95, h0)) : h0);
    await new Promise((ok, no) => { const w = { t: 1e9, ok, no }; this.waits.push(w); this.every((dt) => { u += dt; const back = u > T1 - 0.22 && ry !== undefined, turn = near((back ? ry : h) - r.rotation.y); r.position.lerpVectors(from, to, smooth(u / T1)); r.rotation.y += Math.max(-7.5, Math.min(7.5, turn * 10)) * dt; if (u < T1 || (back && Math.abs(turn) > 0.12 && u < T1 + 0.5)) return true; this.waits.splice(this.waits.indexOf(w), 1); ok(); return false; }); });
  }
  /** let go. by: the one who was called away; everybody else goes back to standing about */
  cut(by) { if (this.over) return; this.end(); for (const a of this.l) if (a !== by && a.base === this.mine.get(a)) a.play('idle'); for (const w of this.waits) w.no(CUT); this.waits = []; }
  end() { this.over = true; this.off(); this.runs.clear(); if (this.away) this.away(); for (const a of this.l) if (a.body && a.body.job === this) { a.body.job = null; if (a.body.pup) a.body.pup.job = null; } if (this.leave) this.leave(); }
}
const run = (world, l, f) => {
  const fine = { done: false }, no = Object.assign(Promise.resolve(fine), { cut() {}, let() {} }); if (!world.on || !l.every((a) => isMonkey(a) && a.root.parent)) return no; const J = new Job(world, l), p = f(J).then(() => { if (!J.over) J.end(); return { done: true }; }, (e) => { if (e !== CUT) console.error(e); if (!J.over) J.cut(); return { done: false }; });
  return Object.assign(p, { cut() { J.cut(); }, let(a) { if (J.letgo) J.letgo(a); } });
};
const W = new T.Vector3(), Q = new T.Quaternion();

export function prank(world, name, a, b, o = {}) {
  const p = PRANKS[name]; if (!p) { console.warn('no prank ' + name); return run({ on: false }, [], null); }
  return run(world, [a, b], async (J) => {
    const home = a.root.position.clone(), ryA = a.root.rotation.y, ryB = b.root.rotation.y, bHome = b.root.position.clone(), how = /shake|pat|scold|noses|slaps|holdoff|tug/.test(name) ? 'walk' : 'sneak';
    if (/steal|tug/.test(name) && !o.prop) { const x = bit('banana'); o = { ...o, prop: x, mine: true }; if (name === 'steal') b.hold(x, handTo(world, b, a)); else { x.scale.setScalar(1.7); a.hold(x, handTo(world, a, b)); /* a big one, brought along */ } J.away = () => { for (const y of [a, b]) for (const h of ['L', 'R']) { const j = y.body.joints['hand' + h]; if (j.userData.held === x) j.userData.held = null; } if (x.parent) x.parent.remove(x); }; }
    if (!o.stay) { const to = spot(world, name, a, b); if (to.distanceTo(home) > 0.06) await J.walk(a, to, { how, speed: how === 'sneak' ? 1.25 : 1.5, ry: ryA }); }
    const k = (size(a) + size(b)) / 2, len = p.loop && o.secs ? o.secs : p.len, line = b.root.position.clone().sub(a.root.position).setY(0), apart = line.length() || 1; line.divideScalar(apart); const A0 = a.root.position.clone(), B0 = b.root.position.clone(); let t = 0; const oa = { mate: b, apart: apart / size(a) }, ob = { mate: a, apart: apart / size(b), late: true };
    if (p.slide) J.every((dt) => { if (J.stood) return false; t += dt; const m = p.slide(t); a.root.position.copy(A0).addScaledVector(line, m[0] * k); b.root.position.copy(B0).addScaledVector(line, m[1] * k); return true; });
    if (name === 'tug') await tug(J, a, b, o, oa, ob, line, k, len); else if (p.ring) await ring(J, a, b, k, len); else if (p.roll) await roll(J, a, b, line, k, len, oa, ob);
    else {
      J.play(a, p.a, oa); J.play(b, p.b, ob);
      if (name === 'steal' && o.prop) J.wait(1.07).then(() => give(b, a, o.prop, handTo(world, a, b))).catch(() => {});
      await J.wait(len);
    }
    for (const x of [a, b]) J.play(x, 'idle'); J.runs.clear();
    if (o.grudge !== false && b.body.pup.grudge) { b.body.pup.grudge(a, 6 + 3 * Math.random()); if (p.loop || p.roll) a.body.pup.grudge(b, 6 + 3 * Math.random()); }
    if (o.back !== false) { await J.wait(0.25); await Promise.all([J.walk(a, home, { ry: ryA }), J.walk(b, bHome, { ry: ryB })]); for (const x of [a, b]) J.play(x, 'idle'); }
    if (o.mine && name === 'steal') { /* and there it goes */ J.play(a, 'munch'); await J.wait(2.6); J.play(a, 'idle'); }
  });
}
/** a thing changes hands */
const give = (from, to, prop, h) => { for (const k of ['L', 'R']) { const j = from.body.joints['hand' + k]; if (j.userData.held === prop) { j.userData.held = null; j.remove(prop); } } to.hold(prop, h); };
/** the hand that is nearer to the other one */
const handTo = (world, a, b) => (b && W.copy(b.root.position).sub(a.root.position).dot(across(world)) > 0 ? 'L' : 'R');
/** two and one thing. Whoever is let down sits down */
async function tug(J, a, b, o, oa, ob, line, k, len) {
  const prop = o.prop || null, at = V(0, 0, 0), mid = () => at.copy(a.root.position).add(b.root.position).multiplyScalar(0.5).setY(a.root.position.y + 0.53 * k), grip = (s) => (i, v) => { const m = mid(); return v.copy(m).addScaledVector(line, s * ((o.grip === undefined ? 0.1 : o.grip) + (i ? 0.1 : 0)) * k); }; let who = null; const over = new Promise((ok) => { J.letgo = (x) => { who = x || a; ok(); }; });
  let P0 = null, Q0 = null, u = 1; if (prop && o.mine) { /* out of the hand and in between them */ for (const h of ['L', 'R']) { const j = a.body.joints['hand' + h]; if (j.userData.held === prop) j.userData.held = null; } a.root.parent.attach(prop); P0 = prop.position.clone(); Q0 = prop.quaternion.clone(); u = 0; }
  if (prop) J.every((dt) => { if (who) return false; const w = smooth((u += dt * 4.5)); prop.position.copy(mid()); if (o.turn !== false) prop.rotation.set(0, Math.atan2(-line.z, line.x), 0); if (w < 1) { prop.position.lerp(P0, 1 - w); prop.quaternion.slerp(Q0, 1 - w); } prop.visible = true; return true; });
  J.play(a, 'tug', { ...oa, grip: grip(-1) }); J.play(b, 'tug', { ...ob, grip: grip(1) }); await Promise.race([J.wait(len), over]); if (J.over) throw CUT; if (!who) who = Math.random() < 0.5 ? a : b; const sits = who === a ? b : a; J.stood = true; if (o.onlet) o.onlet(sits, who); if (prop) { if (prop.parent) prop.parent.remove(prop); if (o.mine) prop.scale.setScalar(1); prop.position.set(0, -0.12, 0.05); sits.hold(prop, 'R'); }
  J.play(who, 'jeer', { at: sits }); J.play(sits, 'sitdown', { mate: who }); await J.wait(1.7); J.play(who, 'idle'); await J.wait(0.3); if (o.help !== false) { await help(J, who, sits); }
}
/** and up again */
async function help(J, a, b) { const to = spot(J.world, 'help', a, b), ry = a.root.rotation.y; if (to.distanceTo(a.root.position) > 0.06) await J.walk(a, to, { ry }); const m = b.root.position.distanceTo(a.root.position); J.play(a, 'helpA', { mate: b, apart: m / size(a) }); J.play(b, 'helpB', { mate: a, apart: m / size(b) }); await J.wait(PRANKS.help.len); }
/** round and round */
async function ring(J, a, b, k, len) {
  const c = a.root.position.clone().add(b.root.position).multiplyScalar(0.5), r = 0.62 * k, from = [a, b].map((x) => x.root.position.clone()), a0 = Math.atan2(from[0].x - c.x, from[0].z - c.z), b0 = Math.atan2(from[1].x - c.x, from[1].z - c.z); let t = 0, way = 0; J.play(b, 'flee', { mate: a }); J.play(a, 'chase', { mate: b });
  J.every((dt) => { t += dt; const v = 2.9 * smooth(t / 0.4) * smooth((len - t) / 0.4) / r * k; way += v * dt; [a, b].forEach((x, i) => { const g = (i ? b0 : a0) + way, on = smooth(t / 0.5), X = c.x + Math.sin(g) * r, Z = c.z + Math.cos(g) * r; x.root.position.set(from[i].x + (X - from[i].x) * on, from[i].y, from[i].z + (Z - from[i].z) * on); x.root.rotation.y += Math.max(-9, Math.min(9, near(g + Math.PI / 2 - x.root.rotation.y) * 12)) * dt; }); return t < len; });
  await J.wait(len);
}
/** a hug that isn't one, and over they go: once round, sideways, like a ball */
async function roll(J, a, b, line, k, len, oa, ob) {
  const A0 = a.root.position.clone(), B0 = b.root.position.clone(), c = A0.clone().add(B0).multiplyScalar(0.5), lift = 0.5 * k, ax = V(line.z, 0, -line.x).normalize(), ra = a.root.quaternion.clone(), rb = b.root.quaternion.clone(); let t = 0; J.play(a, 'ball', oa); J.play(b, 'ball', ob); J.leave = () => { a.root.quaternion.copy(ra); b.root.quaternion.copy(rb); a.root.position.y = A0.y; b.root.position.y = B0.y; };
  J.every((dt) => { t += dt; const u = smooth((t - 0.45) / 1.05), far = u * 0.9 * k; Q.setFromAxisAngle(ax, u * Math.PI * 2); [[a, A0, ra], [b, B0, rb]].forEach(([x, p0, r0]) => { W.copy(p0).sub(c); W.y -= lift; W.applyQuaternion(Q); x.root.position.copy(c).addScaledVector(line, far).add(W); x.root.position.y += lift; x.root.quaternion.copy(Q).multiply(r0); }); return t < 1.52; });
  await J.wait(1.55); J.leave(); J.leave = null; J.play(a, 'dizzy'); J.play(b, 'dizzy'); await J.wait(Math.max(0.3, len - 1.55));
}
/** a thing goes along the row behind everybody's back. o: secs a hand (0.45), each(i, actor): called when it reaches somebody */
export function pass(world, actors, prop, o = {}) {
  const l = actors.slice(), s = o.secs || 0.45; return run(world, l, async (J) => {
    for (const x of l) J.play(x, 'whistle'); if (prop) l[0].hold(prop, handTo(world, l[0], l[1]));
    for (let i = 0; i + 1 < l.length; i++) { const a = l[i], b = l[i + 1]; J.play(a, 'passGive', { mate: b }); J.play(b, 'passTake', { mate: a }); await J.wait(s * 0.6); if (prop) give(a, b, prop, l[i + 2] ? handTo(world, b, l[i + 2]) : handTo(world, b, a)); if (o.each) o.each(i + 1, b); J.play(a, 'whistle'); await J.wait(s * 0.4); }
    J.play(l[l.length - 1], 'whistle'); });
}

/** attention! Everybody has a way of their own */
const READY = ['salute', 'strut', 'salute', 'strut', 'salute', 'strut', 'salute', 'strut', 'salute', 'strut', 'strut', 'salute'], nr = (a) => (a.body.pup.who || 0) % 12;
export function ready(a) { if (!isMonkey(a)) return ''; if (a.body.job) a.body.job.cut(a); if (a.body.pup.grudge) a.body.pup.grudge(null, 0); const n = READY[nr(a)]; a.play(n, { restart: true }); return n; }

/** whoever waits is up to something: one piece of business at a time, every 3 to 6 seconds, everybody as often the joker as the victim. actors: a list, or a function that gives one. o: calm: only solos, and fewer · pairs: false · first: seconds until the first one · not(actor): true = leave this one alone · quiet: true = also those whose buttons are off (a.quiet) */
export function mischief(world, actors, o = {}) {
  let wait = o.first === undefined ? 1.5 : o.first, last = ''; const did = new Map(), M = { on: true, job: null, still: false, stop() { M.on = false; off(); if (M.job) M.job.cut(); }, /** something important is said or shown: not now */ hush(x) { M.still = !!x; if (x && M.job) M.job.cut(); } };
  const count = (a) => { let c = did.get(a); if (!c) did.set(a, (c = { joker: Math.random() * 0.5, victim: Math.random() * 0.5 })); return c; }, free = (a) => isMonkey(a) && a.root.visible && a.root.parent && !a.mv && !a.shot && !a.body.job && a.base.name === 'idle' && (o.quiet || !a.quiet) && !(o.not && o.not(a));
  const go = () => {
    const l = (typeof actors === 'function' ? actors() : actors).filter(free); if (!l.length) return; l.sort((a, b) => count(a).joker - count(b).joker); const a = l[0], pool = WAYS[nr(a)], pick = (x) => { const y = x.filter((n) => n !== last); return (last = y[Math.floor(Math.random() * y.length)]); };
    const all = (typeof actors === 'function' ? actors() : actors).filter((x) => x && x !== a && x.root.visible), foe = a.body.pup.sore && a.body.pup.sore(), others = l.slice(1).filter((b) => b.root.position.distanceTo(a.root.position) < 5 * size(a) && !all.some((c) => c !== b && between(a.root.position, b.root.position, c.root.position, 0.5 * size(c)))).sort((x, y) => count(x).victim - count(y).victim || x.root.position.distanceTo(a.root.position) - y.root.position.distanceTo(a.root.position)); count(a).joker++;
    if (others.length && !o.calm && o.pairs !== false && Math.random() < 0.6) { const b = (foe && Math.random() < 0.7 && others.find((x) => x.body === foe)) || others[0], room = !all.some((c) => c !== b && c.root.position.distanceTo(b.root.position) < 2 * size(b)); count(b).victim++; M.job = prank(world, pick(pool.duo.filter((n) => room || !WIDE.test(n))), a, b, {}); } else { const n = pick(pool.solo); M.job = run(world, [a], async (J) => { J.play(a, n); await J.wait(SOLOS[n].loop ? Math.max(2, SOLOS[n].len) : SOLOS[n].len); J.play(a, 'idle'); }); }
    M.job.then(() => { M.job = null; });
  };
  const off = world.tick((dt) => { if (M.still || M.job || (wait -= dt) > 0) return; wait = (o.calm ? 4.5 : 2.2) + 2.6 * Math.random(); go(); }); return M;
}
/** is c in the way from a to b */
const between = (a, b, c, r) => { const x = b.x - a.x, z = b.z - a.z, l = x * x + z * z || 1, u = ((c.x - a.x) * x + (c.z - a.z) * z) / l; return u > 0 && u < 1 && Math.hypot(a.x + x * u - c.x, a.z + z * u - c.z) < r; };
/** these need the place around b */
const WIDE = /chase|wrestle|tug/;
/** what each of them likes best */
const WAYS = [
  { solo: ['sly', 'plot', 'nyah', 'bum', 'whistle'], duo: ['tap', 'steal', 'ear', 'bump'] }, { solo: ['sniff', 'strut', 'boxer', 'sly'], duo: ['bump', 'holdoff', 'noses', 'shake'] }, { solo: ['nyah', 'handstand', 'boxer', 'snigger'], duo: ['tail', 'ear', 'slaps', 'chase'] }, { solo: ['scratch', 'sniff', 'bum', 'whistle'], duo: ['bump', 'bunny', 'pat', 'shove'] },
  { solo: ['whistle', 'scratch', 'huff', 'idea'], duo: ['tap', 'scold', 'shake', 'ear'] }, { solo: ['snigger', 'nyah', 'bum', 'handstand'], duo: ['bunny', 'blow', 'tail', 'wrestle'] }, { solo: ['idea', 'plot', 'huffhair', 'shush'], duo: ['blow', 'tap', 'scold', 'steal'] }, { solo: ['huffhair', 'sly', 'strut', 'plot'], duo: ['shake', 'bunny', 'noses', 'pat'] },
  { solo: ['scratch', 'whistle', 'sniff', 'sly'], duo: ['steal', 'pat', 'tap', 'shove'] }, { solo: ['huffhair', 'strut', 'whistle', 'nyah'], duo: ['blow', 'scold', 'tail', 'pat'] }, { solo: ['boxer', 'strut', 'nyah', 'handstand'], duo: ['noses', 'bump', 'holdoff', 'bunny'] }, { solo: ['whistle', 'snigger', 'idea', 'handstand'], duo: ['ear', 'slaps', 'chase', 'blow'] },
];
