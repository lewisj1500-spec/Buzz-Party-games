// The clean opening: Vic Fanfare on four coffees. He is never where the camera looks, never still, and once much too near.
// One entry for every `stage` name in content/openings.js: before(x) is over when he may speak, words(x, m) is called with the first word; m[i]: when sentence i begins, m.end, ms (tv/opening.js moments()). All times hang on the words.
// Two cameras: x.mid stands in the middle of the stage under the lens of the crane and sees all of the back wall, x.cam at his place on the right (scene/operator.js). He runs whenever the picture changes: a cut hides where he starts.
import * as T from '../scene/vendor/three.js';
import { SHOW } from '../shared/brand.js';
import { PLACE } from '../scene/operator.js';
import { lamp } from '../scene/lamp.js';
import { stray } from '../scene/stray.js';
import { sfx, subject } from './show.js';

/** where he runs to and from, [x, z] in metres. NEAR: under half a metre too close. OFF: out of the picture */
const LEFT = [-0.95, -3.4], RIGHT = [1.5, -3.4], MID = [0.3, -2.75], NEAR = [0.24, -1.92], OFF = [3.1, -4.3], OFFLEFT = [-2.9, -4.1], GATE = [0, -7.4], LAMP = [3.16, 1.66, -2.74], BOTH = [2.5, 1.7, -2.55] /* he and the lamp */, FIRE = [2.15, 3.62, -5.2];
const V = (x, fov = 44, up = 0.3) => x.mid.on([x.mid.place[0], 3.52, -9.6], 0.5, up, fov) /* everything: the name above, him below */, at = (x, p, sx, sy, fov, h = 1.74) => x.mid.on([p[0], h, p[1]], sx, sy, fov);
const crash = (x, t, p, fov = 24, sx = 0.5, sy = 0.44) => x.when(t, () => x.mid.turn(at(x, p, sx, sy, fov), 280, 'crash'));
const clap = (x, vol = 0.6) => { x.w.cue('applause'); x.c.sfx('applausesmall', { vol }); };
/** the audience has understood */ export const laugh = (x, t, big) => x.when(t, () => { sfx(x.c, big ? ['laugh'] : ['chuckle', 'laugh'], { vol: 0.7 }); x.w.cue('laugh'); });

/** what a sentence talks about → what stands on the big screen */
const TOPIC = [[/question|answer/i, 'opener', 'Questions'], [/monkey/i, 'monkey', 'Monkeys'], [/jungle|mud|boulder|cat\b/i, 'leaf', 'Jungle']];
export function topics(x, m) { let was = ''; m.text.forEach((s, i) => { const t = TOPIC.find((q) => q[0].test(s)); if (!t || t[1] === was) return; was = t[1]; x.when(m[i] + 60, () => { subject(x.w, { opener: 'warmup', monkey: 'leaf', leaf: 'leaf' }[t[1]], '', t[2], true); x.big.update(1); sfx(x.c, ['roundin'], { vol: 0.35 }); if (t[1] === 'monkey') visit(x); }); }); }
export const somebody = (x) => x.stray || (x.stray = x.w.low ? Promise.resolve(null) : stray(x.w, x.ps[Math.floor(Math.random() * x.ps.length)]).catch((e) => { console.warn('stray', e.message); return null; }));
const V0 = new T.Vector3();
/** one of their monkeys comes up at the edge of the picture, much too near, waves at us and goes down again before he looks. In whichever picture is on */
export async function visit(x) {
  const m = await somebody(x); if (!m || x.visited) return; x.visited = true; const { c, w } = x, eye = w.cam.pos.toArray(), f = w.cam.look.clone().sub(V0.set(...eye)).setY(0).normalize(), k = Math.tan(w.cam.fov * Math.PI / 360) / Math.tan(16 * Math.PI / 180), d = 1.75 / Math.sqrt(k), out = 0.76 * Math.sqrt(k), p = [eye[0] + f.x * d - f.z * out, eye[2] + f.z * d + f.x * out], up = eye[1] + 0.13 - m.tall(), turn = Math.atan2(eye[0] - p[0], eye[2] - p[1]) + 0.1;
  const move = (from, to, ms) => { const t0 = c.t(); return new Promise((done) => { const off = c.raf(() => { const q = Math.min(1, (c.t() - t0) / ms), e = 1 - Math.pow(1 - q, 3); m.put(p[0], p[1], turn, from + (to - from) * e, true); if (q >= 1) { off(); done(); } }); }); };
  try { m.put(p[0], p[1], turn, up - 0.9); c.sfx('chatter', { player: 1, vol: 0.6 }); await move(up - 0.9, up, 420); m.act('wave', 'happy'); await c.wait(1300); m.act('laugh', 'happy'); await c.wait(700); await move(up, up - 1, 300); } catch (e) { if (e.name !== 'AbortError') console.error('visit', e); } finally { m.hide(); }
}

export const CLEAN = {
  /** any other sentence: he has come nearer, and tells us */
  any: { async before(x) { x.title(); x.stand(MID); x.mid.cut(at(x, MID, 0.36, 0.42, 34)); x.hype(0, 2000); await x.c.wait(120); }, words(x, m) { x.hype(0, m.end, m.map((t) => [t])); crash(x, m[m.length - 1], MID); } },
  /** light and camera wait for him on the left, he comes running from the right; and then he comes running at us */
  burst: {
    async before(x) {
      const { w, H, mid } = x; x.title(); x.stand(LEFT); H.root.visible = false; mid.cut(at(x, LEFT, 0.5, 0.56, 30, 1.3)); w.cue('spot', { x: LEFT[0], z: LEFT[1], ms: 9000, dim: 0.5 }); await x.till(8);
      H.root.visible = true; const T0 = x.dash(OFF, LEFT); x.c.sfx('whoosh', { vol: 0.4 }); await x.till(8.25); mid.follow(() => x.head(), at(x, LEFT, 0.3, 0.42, 38), T0 + 300, { sx: 0.46, sy: 0.4, fov: 34, rate: 12, lead: 0.16 }); w.cue('lights'); await x.till(10);
      x.there = T0 - 2 * 535; },
    words(x, m) {
      const { mid } = x, a = m[1] === undefined ? m.end * 0.45 : m[1], go = Math.max(x.there + 700, a - 620); clap(x); x.hype(Math.max(120, x.there + 260), go, [[Math.max(300, x.there + 420), 'wide'], [go - 620, 'woo']]);
      x.when(go, () => { mid.cut(V(x)); const t = x.dash(LEFT, NEAR); x.c.sfx('whoosh', { vol: 0.5 }); x.when(go + t - 240, () => x.w.bump(0.03)); x.hype(go + t + 120, m.end, [[Math.max(go + t + 160, m[2] || 0), 'one'], [m.end - 1150, 'palms'], [m.end - 420, 'wide']]); });
      x.when((m[2] || a + 1200) + 60, () => mid.turn(at(x, NEAR, 0.42, 0.4, 54), 260, 'whip')); laugh(x, m.end - 150);
    } },
  /** camera up to the lamps; one of them has caught fire; when it comes down again he is somewhere else, and it's fine */
  flicker: {
    async before(x) { x.title(); if (!x.mid.there()) { x.stand(NEAR); x.mid.cut(at(x, NEAR, 0.42, 0.4, 54)); } await x.c.wait(40); }, words(x, m) {
      const { c, mid } = x, l = (x.fire = x.prop(lamp({ hung: 0.9 }))), i = (k, d) => (m[k] === undefined ? m.end * d : m[k]), lights = i(1, 0.25), burn = i(2, 0.5), fine = i(3, 0.78), last = m[m.length - 1]; let sick = 0; l.root.position.set(...FIRE); l.aim([1.4, 0.6, -1.2]);
      x.hype(0, burn, [[40, 'up'], [lights - 40, 'woo']]); x.when(60, () => mid.turn(V(x, 60, 0.36), 420)); x.when(lights - 60, () => mid.turn(mid.on([0.9, 4.6, -9.6], 0.5, 0.4, 44), 480)); x.when(burn - 220, () => { sick = 1; l.smoke(true); c.sfx('sizzle', { vol: 0.5 }); mid.turn(mid.on([FIRE[0], FIRE[1] + 0.05, FIRE[2]], 0.5, 0.52, 17), 420); });
      x.bin(c.raf((dt, t) => { if (!sick) return; const f = (t / 340) % 3; l.glow(f < 0.32 ? 0.12 : f > 1.4 && f < 1.75 ? 0.45 : 1); })); /* about two dips a second, one lamp of the hundred */ x.when(burn + 200, () => x.stand([1.15, -2.3]));
      x.when(fine - 160, () => { mid.turn(at(x, [1.15, -2.3], 0.56, 0.42, 36), 330); x.hype(fine - 160, m.end, [[fine, 'palms'], [last, 'shrug']]); }); if (last > fine) crash(x, last, [1.15, -2.3], 19, 0.52); laugh(x, m.end - 60); x.hold(m.end + 250); }, after(x) { x.fire.root.visible = false; } },
  /** he runs on, welcomes a lamp, and is told so by nobody at all */
  wrongcamera: {
    async before(x) {
      const { w, H, cam } = x, l = (x.lamp = x.prop(lamp({ stand: LAMP[1] / 0.78 }))); x.title(); l.root.position.set(...LAMP); l.root.scale.setScalar(0.78); l.aim([PLACE[0], 1.75, PLACE[1]]); H.root.visible = false; cam.cut(cam.on(BOTH, 0.5, 0.42, 37)); w.cue('lights'); await x.till(7.6);
      H.root.visible = true; x.there = x.dash([-1.3, -3.7], PLACE, cam, { step: true, to: [LAMP[0], 1.7, LAMP[2] + 0.5] }) - 1.4 * 535; x.c.sfx('whoosh', { vol: 0.4 }); await x.till(9); },
    words(x, m) {
      const { cam, mid, w, c } = x, off = m.length > 1 ? m.of(/not on/) || m[1] : 1200, again = m[m.length - 1], from = Math.max(x.there + 200, 250); x.when(from, () => x.react('wrongcamera', { at: [new T.Vector3(...LAMP)], stay: Math.max(0.3, (off - from) / 1000 - 0.35) })); clap(x);
      x.when(off - 80, () => { x.lamp.glow(0); c.sfx('tock', { vol: 0.6 }); }); x.when(off + 200, () => { w.set.pin({ at: PLACE, step: true, turn: true }); }); x.when(off + 480, () => cam.turn(cam.on([PLACE[0], 1.98, PLACE[1]], 0.36, 0.42, 17), 280, 'crash')); laugh(x, off + 700);
      if (again <= off) return; const go = again - 420; x.when(go, () => { x.lamp.root.visible = false; mid.cut(V(x)); const t = x.dash([2.3, -3.9], NEAR); c.sfx('whoosh', { vol: 0.5 }); x.when(go + t - 240, () => w.bump(0.03)); x.hype(go + t + 100, m.end, [[go + t + 140, 'wide'], [m.end - 560, 'woo']]); }); x.when(m.end - 620, () => { mid.turn(at(x, NEAR, 0.42, 0.4, 54), 260, 'whip'); clap(x); });
    } },
  /** they slip, the camera goes down after them and comes back up late */
  cards: { async before(x) { const { cam, w } = x; x.title(); w.set.pin({ at: PLACE, step: true }); cam.cut(cam.on([PLACE[0], 1.98, PLACE[1]], 0.36, 0.4, 27)); x.hype(0, 1800, [[60, 'me']], true); await x.c.wait(100); }, words(x, m) {
    const { cam } = x, t = Math.max(300, (m[1] || m.end) - 1050), last = m[m.length - 1]; x.hype(0, t, [[60, 'me'], [t - 700, 'there']]); x.when(t, () => x.react('cards')); x.when(t + 850, () => cam.turn(cam.on([PLACE[0] + 0.05, 1.5, PLACE[1]], 0.38, 0.52, 20), 330)); x.when(t + 1750, () => cam.turn(cam.on([PLACE[0], 1.98, PLACE[1]], 0.36, 0.4, 24), 380));
    x.when(Math.max(t + 2300, last - 200), () => x.hype(Math.max(t + 2300, last - 200), m.end, [[last + 60, 'lens']])); x.when(last, () => cam.turn(cam.on([PLACE[0], 1.98, PLACE[1]], 0.4, 0.44, 17), 260, 'crash')); laugh(x, m.end); }, after(x) { if (x.lamp) x.lamp.root.visible = false; } },
  /** the wall opens too early: there he is, with his back to us, doing his tie. And then he has a long way to run */
  curtain: {
    async before(x) { const { c, w, H, set, mid } = x; x.title(); H.root.visible = true; set.pin({ at: [0, -11.1], to: [0, 1.6, -30] }); mid.cut(mid.on([0, 1.6, -11.1], 0.5, 0.42, 17)); w.cue('lights'); x.hype(0, 5000, [0.06, 1.1, 2.2, 3.3, 4.4].map((t) => [t * 1000, 'tie']), true); await x.till(7.8); c.sfx('gate', { vol: 0.6 }); const g0 = c.t(), off = c.raf(() => { const k = Math.min(1, (c.t() - g0) / 700); set.gate(k * 0.6); x.big.part(k * 0.6); if (k >= 1) off(); }); await x.till(9); },
    words(x, m) { const { c, w, set, mid } = x, turn = m.of(/Are we on/i) || m.end * 0.34, run = (m.of(/We're on/i) || turn + 700) - 120; x.when(turn - 160, () => { set.pin({ at: [0, -11.1], turn: true }); x.hype(turn - 160, run, [[turn, 'shrug']]); }); x.when(turn + 120, () => mid.turn(mid.on([0, 1.66, -11.1], 0.5, 0.42, 9), 260, 'crash'));
      x.when(run, () => { set.gate(1); x.big.part(1); mid.cut(V(x, 40, 0.24)); const t = x.dash(GATE, NEAR); clap(x, 0.8); c.sfx('whoosh', { vol: 0.5 }); x.when(run + 1300, () => { const g0 = c.t(), off = c.raf(() => { const k = Math.min(1, (c.t() - g0) / 600); set.gate(1 - k); x.big.part(1 - k); if (k >= 1) off(); }); }); x.when(run + t - 200, () => w.bump(0.03)); x.hype(run + t + 60, m.end + 500, [[run + t + 100, 'wide'], [m.end + 100, 'woo']]); x.hold(m.end + 450); }); } },
  /** his own name on the big screen. Every half sentence from somewhere else */
  hello: { async before(x) { x.title(SHOW.host, 'Your host tonight'); x.stand(NEAR); x.mid.cut(at(x, NEAR, 0.4, 0.42, 46)); x.hype(0, 1200, [[40, 'me']]); await x.c.wait(100); }, words(x, m) {
    const { mid } = x, a = m[1] || m.end * 0.2, b = m[m.length - 1] > a ? m[m.length - 1] : m.end, wrong = a + (b - a) * 0.28, home = a + (b - a) * 0.57; x.hype(0, a, [[80, 'me'], [a - 420, 'wide']]);
    x.when(a - 60, () => { x.stand(LEFT); mid.cut(at(x, LEFT, 0.34, 0.42, 34)); x.hype(a - 60, wrong, [[a, 'one']]); }); x.when(wrong - 60, () => { x.stand(NEAR); mid.cut(at(x, NEAR, 0.5, 0.42, 44)); x.hype(wrong - 60, home, [[wrong + 40, 'lens']]); });
    x.when(home - 60, () => { mid.cut(V(x)); const t = x.dash([-1.6, -3.9], RIGHT); x.hype(home - 60 + t + 60, b, [[home + t + 40, 'woo']]); }); if (b < m.end) { x.when(b - 80, () => { x.stand(NEAR); mid.cut(at(x, NEAR, 0.44, 0.44, 34)); x.hype(b - 80, m.end, [[b, 'secret']]); }); } laugh(x, m.end); } },
  /** from the shoes up, for the whole jacket */
  jacket: { async before(x) { const { mid } = x; x.title(SHOW.host, 'Same jacket'); x.stand(MID); mid.cut(at(x, MID, 0.38, 0.5, 20, 0.35)); x.hype(0, 1500, [[60, 'fists']]); await x.c.wait(120); mid.turn(at(x, MID, 0.38, 0.42, 30, 1.6), 1300, 'soft'); }, words(x, m) { const last = m[m.length - 1], a = m[1] || last; if (x.knows('jacket')) { x.hype(0, a, [[80, 'wide']]); x.when(a - 60, () => x.react('jacket')); x.when(last - 40, () => x.hype(last - 40, m.end, [[last + 40, 'secret']])); } else x.hype(0, m.end, [[80, 'wide'], [a, 'me'], [last, 'secret']]);
    crash(x, last, MID, 19, 0.44); laugh(x, m.end); } },
  /** four words, four places, and the camera at the one before */
  stillme: {
    async before(x) { const { w, mid, H } = x; x.title(); H.root.visible = true; x.stand([2.35, -3.3]); mid.cut(at(x, LEFT, 0.5, 0.56, 30, 1.3)); w.cue('spot', { x: LEFT[0], z: LEFT[1], ms: 9000, dim: 0.5 }); x.hype(0, 2500, [[100, 'woo']]); await x.till(8.4); },
    words(x, m) {
      const { mid, cam, w } = x, i = (k, d) => (m[k] === undefined ? m.end * d : m[k]), b = i(1, 0.12), d = i(2, 0.24), e = i(3, 0.32), f = i(4, 0.46), g = i(5, 0.7); x.hype(0, b, [[60, 'woo']]); x.when(80, () => mid.turn(at(x, [2.35, -3.3], 0.6, 0.42, 26), 300)); w.cue('applause');
      x.when(b - 40, () => { w.cue('lights'); x.stand([-0.75, -2.5]); mid.cut(at(x, [-0.75, -2.5], 0.3, 0.42, 34)); x.hype(b - 40, d, [[b + 60, 'wide']]); }); x.when(d - 40, () => { x.stand(RIGHT); mid.cut(at(x, RIGHT, 0.68, 0.42, 32)); x.hype(d - 40, e, [[d + 40, 'fists']]); });
      x.when(e - 60, () => { x.stand(NEAR); mid.cut(at(x, NEAR, 0.46, 0.42, 46)); x.hype(e - 60, f, [[e, 'me']]); }); x.when(f - 60, () => mid.turn(at(x, NEAR, 0.5, 0.44, 26), 260, 'crash')); x.when(f - 60, () => x.hype(f - 60, g, [[f + 60, 'lens']])); void cam;
      x.when(g - 420, () => { mid.cut(V(x)); const t = x.dash([-2.1, -4.0], MID); clap(x, 0.8); x.hype(g - 420 + t + 60, m.end, [[g - 420 + t + 100, 'wide'], [m.end - 420, 'woo']]); }); } },
  /** everybody by name: one arm out to them, and the camera is gone. The names: tv/opening.js everybody() */
  row: { async before(x) { const { cam, w } = x; w.set.pin({ at: PLACE, step: true }); cam.cut(cam.on([PLACE[0], 1.98, PLACE[1]], 0.4, 0.4, 28)); x.hype(0, 1000, [[60, 'here']]); await x.c.wait(100); }, words(x, m) { const wait = x.ps.length < 5 ? 520 : 420; x.hype(0, m.end, [[40, 'here'], [700, 'here']]); x.when(wait - 170, () => x.cam.turn(x.cam.on([PLACE[0] - 3.5, 1.7, PLACE[1]], 0.5, 0.4, 32), 420)); x.everybody(m.end, wait); } },
  /** what is on tonight, on the big screen; he runs from one end of it to the other, and somebody comes up in front */
  how: { async before(x) { const { mid } = x; somebody(x); x.big.blank(); x.stand(LEFT); mid.cut(V(x)); x.hype(0, 1200, [[60, 'up']]); await x.c.wait(140); }, words(x, m) {
    const { mid, cam } = x, a = m[1] || m.end * 0.25, last = m[m.length - 1]; topics(x, m); x.hype(0, a - 200, [[60, 'up']]); x.when(a - 180, () => { x.big.update(1); cam.cut(cam.on([PLACE[0] + 0.55, 1.98, PLACE[1]], 0.46, 0.4, 36)); const t = x.dash([-0.9, -3.8], PLACE, cam, { step: true }); x.c.sfx('whoosh', { vol: 0.35 }); x.hype(a - 180 + t + 60, last - 80, [[a - 180 + t + 100, 'up'], [Math.max(a + t + 500, m[2] || 0), 'sky']]); });
    if (last > a) x.when(last - 80, () => { x.big.blank(); /* no half words behind his head */ x.stand(NEAR); mid.cut(at(x, NEAR, 0.4, 0.42, 48)); x.hype(last - 80, m.end, [[last, 'shrug'], [m.end - 700, 'secret']]); }); laugh(x, m.end + 60); } },
  /** up with them, down with them, nearer, nearer; the rest is blast() */
  launch: { async before(x) { x.title(); x.stand(MID); x.mid.cut(at(x, MID, 0.42, 0.46, 40)); x.hype(0, 900, [[60, 'phone']]); await x.c.wait(80); }, words(x, m) { const last = m[m.length - 1], phones = m.of(/Phones up|Thumbs/i), down = m.of(/Drinks down/i), w1 = m.of(/wrong/i), hits = m.slice(0, -1).map((t) => [t + 40]); for (const h of hits) { if (phones !== null && Math.abs(h[0] - 40 - phones) < 5) h[1] = 'phone'; if (down !== null && Math.abs(h[0] - 40 - down) < 5) h[1] = 'down'; if (w1 !== null && Math.abs(h[0] - 40 - w1) < 5) h[1] = 'shrug'; }
    x.hype(0, m.end, hits.concat([[last, 'lens'], [m.end - 620, 'woo']])); for (const p of x.ps) x.c.fx(p, 'turn'); m.forEach((t, i) => { if (i) x.when(t - 40, () => x.mid.turn(at(x, MID, 0.44, 0.44, 40 - 7 * Math.min(3, i)), 260)); }); } },
  /** stop! no, don't. Every sentence from another side */
  hush: { async before(x) { x.title(); x.stand(RIGHT); x.mid.cut(at(x, RIGHT, 0.64, 0.42, 34)); x.hype(0, 1500, [[80, 'palms']]); x.w.cue('applause'); x.c.sfx('applause', { dur: 1.2 }); await x.c.wait(700); }, words(x, m) {
    const { mid, w, c } = x, i = (k, d) => (m[k] === undefined ? m.end * d : m[k]), dont = m.of(/don.t stop/i) || i(1, 0.2), who = i(2, 0.4), ready = i(3, 0.6), last = m[m.length - 1]; x.hype(0, dont, [[60, 'palms'], [700, 'palms']]);
    x.when(dont - 60, () => { x.stand([-0.75, -2.5]); mid.cut(at(x, [-0.75, -2.5], 0.32, 0.42, 34)); x.hype(dont - 60, who, [[dont + 60, 'shrug'], [dont + 700, 'woo']]); w.cue('cheer'); c.sfx('applausebig', { vol: 0.7 }); }); x.when(who - 60, () => { if (who - dont > 1250) { x.stand(NEAR); mid.cut(at(x, NEAR, 0.48, 0.42, 46)); } /* two cuts in under a second are a stumble */ x.hype(who - 60, ready - 300, [[who + 80, 'lens']]); });
    x.when(ready - 460, () => { mid.cut(V(x)); const t = x.dash(OFFLEFT, MID); x.hype(ready - 460 + t + 60, m.end, [[ready - 460 + t + 100, 'phone'], [last, 'lens'], [m.end - 560, 'woo']]); }); x.when(last - 40, () => mid.turn(at(x, MID, 0.44, 0.44, 30), 300)); } },
  /** chatter behind him; whenever he looks, nobody is there */
  monkeynoise: { async before(x) { const m = await somebody(x); x.c.check(); x.title(); x.stand(LEFT); x.mid.cut(at(x, LEFT, 0.32, 0.42, 38)); x.hype(0, 1200, [[260, 'palms']]); x.c.sfx('chatter', { player: 1, vol: 0.9 }); if (m) { m.put(0.9, -4.7, -0.15); m.act('laugh', 'happy'); } await x.c.wait(420); }, words(x, m) {
    const { mid } = x, a = m[1] || m.end * 0.35, last = m[m.length - 1]; x.hype(0, a, [[60, 'there'], [a - 500, 'shrug']]); if (x.knows('overshoulder')) x.when(200, () => x.react('overshoulder')); somebody(x).then((s) => { if (!s) return; x.when(700, () => s.hide()); x.when(a + 250, () => { s.put(1.1, -4.5, -0.2); s.act('wave', 'happy'); x.c.sfx('chatter', { player: 1, vol: 0.5 }); }); x.when(last - 200, () => s.hide()); });
    x.when(a - 40, () => { mid.turn(at(x, LEFT, 0.36, 0.42, 30), 260); x.hype(a - 40, last - 250, [[a, 'palms'], [last - 700, 'shrug']]); }); if (last > a) x.when(last - 260, () => { mid.cut(V(x)); const t = x.dash(OFF, MID); x.hype(last - 260 + t + 40, m.end, [[last - 260 + t + 80, 'lens'], [m.end - 420, 'woo']]); }); } },
};
