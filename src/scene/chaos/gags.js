// The small scenes in which it all goes wrong. When one of them is played is decided in host/gags.js; here is what happens in it.
// The rule for all of them: somebody tries hard to behave as if nothing were the matter; a moment in which nothing happens; then the reaction. The camera stands still, nobody waves about, and Sandra and Gary never say a word.
// Time comes from g.wait() and g.raf(), so that a pause stops everything. Whatever a scene has moved, hidden or put up is put back by clear(), however it ended.
import * as T from '../vendor/three.js';
import { reach } from '../clips.js';
import { card, portrait } from './screen.js';
import { newspaper } from './cards.js';
import { Bench } from './kit.js';
import * as D from './vessels.js';
import * as J from './junk.js';
import { beam } from './screen.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x) => Math.max(0, Math.min(1, x)), soft = (x) => x * x * (3 - 2 * x);
/** 0 … 1 while t goes from a to b */ const part = (t, a, b) => clamp((t - a) / (b - a));
/** through [t, value] points, soft at every one of them */ const curve = (t, P) => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t < P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * soft(part(t, P[i - 1][0], P[i][0])); return P[P.length - 1][1]; };

export function scenes({ world, set, it, gags, tv }) {
  const host = set.host, HOST = set.shots.host, lens = V(...HOST.pos), A = V(), B = V(), C = V(), F = V(); let each = [], cast = [], undo = [], now = 0, live = false;
  /** what changes hands: each stands with its bottom at 0, 0, 0 */
  const thing = (name, make) => { const b = new Bench(); make(b); const o = b.build(); o.visible = false; o.name = name; set.root.add(o); return o; }, things = { tumbler: thing('tumbler', (b) => D.tumbler(b)), mug: thing('mug', (b) => D.mug(b, '#e9dfca', D.INK.coffee, 1.05, '#24407a')), mop: thing('mop', (b) => J.mop(b)), bucket: thing('bucket', (b) => J.bucket(b)), chair: thing('chair', (b) => J.chair(b)), mug2: thing('mug2', (b) => D.mug(b, '#7a2430', D.INK.coffee, 1.05, '#e9dfca')), slip: thing('slip', (b) => J.slip(b)), watch: thing('watch', (b) => J.watch(b)) }, SIZE = { tumbler: { r: 0.050, h: 0.122, at: 0.036 }, mug: { r: 0.050, h: 0.116, at: 0.044 } }; SIZE.mug2 = SIZE.mug; /* a little larger than on the trolley: his hands are, too */ things.tumbler.scale.setScalar(1.28); things.mug.scale.setScalar(1.12); things.mug2.scale.setScalar(1.12); things.paper = newspaper(); set.root.add(things.paper);
  const C1 = it.crew, { OVER, TWO, MARK, people } = C1, head = (a) => a.body.joints.head.getWorldPosition(V());
  const clear = () => {
    C1.mute(false);    for (const c of cast) C1.clean(c.a); for (const f of undo) f(); each = []; cast = []; undo = []; live = false; it.eye = it.eyes = null; host.root.rotation.x = host.root.rotation.z = 0; host.root.rotation.order = 'XYZ'; host.body.grab = null; for (const k in things) things[k].visible = false; if (it.fall) it.fall.reset();
  };
  /** the clock of a scene: seconds, and it stands still in a pause */ const start = (g) => { clear(); live = true; if (g.own) C1.mute(true); /* the big screen says nothing meanwhile: they stand in front of it */ now = 0; host.root.rotation.order = 'YXZ'; g.raf((dt) => { now += dt; }); };
  /** what happens in every picture: f(seconds, dt), after everybody has moved, so that hands can still be put where they belong */ const run = (f) => { each.push(f); return f; };
  const face = (a, to) => { const p = a.root.position; a.root.rotation.y = Math.atan2(to[0] - p.x, to[1] - p.z); };
  /** one of the crew is there from the next picture on */
  /** free: without her clipboard */ const on = (name, pos, to, base = 'idle', free = false) => { const a = people[name]; C1.clean(a); a.root.position.set(...pos); face(a, to); a.root.visible = true; a.body.sign.out = free; C1.snap(a, base); const c = { a, see: null }; cast.push(c); return c; };
  /** he stands there and smiles; nothing of what he was doing is left when the picture changes */
  const poised = () => { host.play('idle', { fade: 0, restart: true }); if (host._over) host._over(); if (host.joiner) host.joiner.cut(0); };
  const sfx = (g, n, o) => g.c.sfx(n, o);
  const add = (d) => { const one = (more) => gags.add({ ...d, ...more, end(g) { clear(); if (d.end) d.end(g); }, async play(g) { start(g); await d.play(g); } }); one({}); /* some of them happen to anybody, also to somebody who has only had coffee: clean = in which stages, without a word */ if (d.clean) one({ name: d.name + '-clean', version: 'clean', stages: d.clean, bank: null }); };
  const free = () => !C1.busy;

  // ---- hands and glasses
  /** fingers round a glass: whatever else he is doing, that hand stays closed (cast/act.js works them out anew for every picture) */ const CUP = [0.42, 0.52, 0.34, 0.44, 0.22, 0.35];
  const fist = (body, L, R) => { const raw = body.raw; body.grab = { L, R }; if (!raw || raw.held4) return; const arms = raw.arms; raw.held4 = true; raw.arms = () => { arms(); const q = body.grab; if (q) for (const [S, i] of [['L', 0], ['R', 1]]) if (q[S]) for (let k = 0; k < 6; k++) raw.curl[i][k] = q[S][k]; }; };
  /** a point beside, above and in front of somebody (their own left, up, forward), in the room */ const near = (a, x, y, z, out = V()) => out.set(x, y, z).applyMatrix4(a.root.matrixWorld), way = (a, x, y, z, out = V()) => out.set(x, y, z).transformDirection(a.root.matrixWorld);
  /** a thing stands at `at` (its bottom), leaning by tip towards whoever a is; and that hand of theirs lies round it */
  const H1 = V(), up = V(), qa = new T.Quaternion(), qb = new T.Quaternion(), ax = V();
  function bear(a, side, k, at, tip = 0, w = 1, empty = false) {
    const o = things[k], z = SIZE[k], d = side === 'L' ? 1 : -1; way(a, 1, 0, 0, ax); a.root.getWorldQuaternion(qa); qb.setFromAxisAngle(ax, -tip).multiply(qa); up.set(0, 1, 0).applyQuaternion(qb); if (!empty) { o.visible = true; o.position.copy(at); o.quaternion.copy(qb); }
    grip(a.body, side, A.copy(at).addScaledVector(up, z.at), z.r, way(a, -0.5 * d, 0.02 + 0.5 * tip, 0.6, F), way(a, -0.8 * d, 0, 0.55, C), w);
  }
  /** his mouth */ const lips = (a, out = V()) => { const h = a.body.joints.head; h.updateWorldMatrix(true, false); return out.set(0, LIPS[0], LIPS[1]).applyMatrix4(h.matrixWorld); }, LIPS = [0.0, 0.135];
  /** from before his chest (0) to his lips (1), and tipped */ const L0 = V(), L1 = V(), toLips = (k, u, tip, side = 'L', from = [0.19, 1.17, 0.36]) => { const d = side === 'L' ? 1 : -1; near(host, d * from[0], from[1], from[2], L0); lips(host, L1); up.set(0, 1, 0); way(host, 0, Math.cos(tip), -Math.sin(tip), up); L1.addScaledVector(up, -SIZE[k].h).addScaledVector(way(host, 0, 0, 1), 0.012 + 0.03 * Math.sin(tip)); L0.lerp(L1, u); return L0; };

  // ---- She comes past, and when she has gone past, so has his drink. He finds out while he is drinking it
  add({ name: 'takeglass', places: ['scores', 'bridge'], stages: '23', ms: 4000, bank: 'gag_takeglass', can: free, async play(g) {
    poised(); g.shot(HOST, 0); it.eye = lens; const go = V(-0.894, 0, 0.447), mid = V(2.10, 0.246, -2.12), a = mid.clone().addScaledVector(go, -1.8), b = mid.clone().addScaledVector(go, 1.5); fist(host.body, CUP, null); let has = true, w = 1; const hand = V();
    run((t) => {
      const u = curve(t, [[0, 0.28], [0.3, 0.28], [0.65, 0.50], [0.95, 0.40], [2.35, 1], [3.05, 1], [3.45, 0.45]]), tip = curve(t, [[2.2, 0], [2.75, 1.0], [3.0, 1.0], [3.3, 0]]); host.body.joints.head.rotateX(-0.45 * curve(t, [[2.2, 0], [2.7, 1], [3.0, 1], [3.35, 0]])); host.root.updateMatrixWorld(true);
      if (t < 4.4) limp('R', 1 - soft(part(t, 4, 4.4))); if (t > 4.1) w = Math.max(0, w - 0.06); hand.copy(toLips('tumbler', u, tip)); if (w > 0) bear(host, 'L', 'tumbler', hand, tip, w, !has);
      if (!s) return; s.a.root.updateMatrixWorld(true); const k = curve(t, [[1.55, 0], [1.93, 1]]); if (has && t > 1.93) has = false; if (has) { grip(s.a.body, 'R', A.copy(hand).setY(hand.y + 0.05), 0.04, way(s.a, 0.4, 0.2, 0.9, F), way(s.a, 0.8, 0, 0.3, C), k); } else { const c = soft(part(t, 1.93, 2.25)); near(s.a, -0.16, 1.32, 0.46, L0); hand.lerp(L0, c); bear(s.a, 'R', 'tumbler', hand, 0, 1); }
    });
    let s = null; await g.wait(780); s = on('sandra', a.toArray(), [b.x, b.z], 'walk'); s.see = () => V(b.x + go.x * 3, 1.5, b.z + go.z * 3); s.a.go(b, 2350, { ease: 'linear' }); await g.wait(1180); sfx(g, 'clink', { vol: 0.35 }); await g.wait(1450); it.eyes = () => near(host, 0.12, 1.3, 0.4); await g.wait(420); host.face('shock'); await g.wait(420); host.face('idle'); it.eyes = () => V(0.4, 1.55, -1.1); await g.say(); it.eyes = null; await g.wait(250);
  } });

  // ---- She changes his drink without a word, and he doesn't notice until it is in his mouth
  const swap = { places: ['scores', 'bridge'], ms: 4000, can: free, async play(g) {
    poised(); g.shot(TWO, 0); it.eye = lens; const s = on('sandra', [2.28, 0, -2.90], [1.75, -2.45], 'idle', true); s.see = () => lips(host); fist(host.body, CUP, null); fist(s.a.body, CUP, CUP); const his = V(), mine = V(), hers = V(), H = V();
    run((t) => {
      const u = curve(t, [[0, 0.02], [2.0, 0.02], [2.65, 1], [3.15, 1], [3.6, 0.30]]), tip = curve(t, [[2.55, 0], [2.95, 0.95], [3.1, 0.95], [3.4, 0]]); host.body.joints.head.rotateX(-0.42 * curve(t, [[2.5, 0], [2.95, 1], [3.1, 1], [3.45, 0]])); host.root.updateMatrixWorld(true); s.a.root.updateMatrixWorld(true); if (t < 5) limp('R', 1 - soft(part(t, 4.6, 5)));
      his.copy(toLips(t < 1.45 ? 'tumbler' : 'mug', u, tip, 'L', [0.27, 1.12, 0.36])); near(s.a, -0.20, 1.02, 0.30, mine); near(s.a, 0.16, 0.98, 0.34, hers);
      // the glass: his, then hers
      if (t < 0.95) { bear(host, 'L', 'tumbler', his, tip); H.copy(his).y += 0.03; grip(s.a.body, 'R', H, 0.045, way(s.a, 0.25, 0.1, 0.95, F), way(s.a, 0.9, 0, 0.1, C), curve(t, [[0.4, 0], [0.9, 1]])); }
      else { const k = curve(t, [[0.95, 0], [1.45, 1]]); H.copy(his).lerp(mine, k); H.y += 0.10 * Math.sin(Math.PI * k); bear(s.a, 'R', 'tumbler', H); if (t < 1.5) bear(host, 'L', 'tumbler', his, 0, 1, true); }
      // the mug: hers, then his
      if (t < 1.5) { const k = curve(t, [[0.95, 0], [1.45, 1]]); H.copy(hers).lerp(his, k); bear(s.a, 'L', 'mug', H); } else { bear(host, 'L', 'mug', his, tip); H.copy(his).lerp(hers, curve(t, [[1.6, 0], [2.0, 1]])); if (t < 2.2) bear(s.a, 'L', 'mug', H, 0, 1 - part(t, 1.7, 2.2), true); }
    });
    await g.wait(950); sfx(g, 'clink', { vol: 0.3 }); await g.wait(2600); host.face('shock'); await g.wait(420); it.eyes = () => near(host, 0.2, 1.3, 0.4); await g.wait(450); host.face('idle'); it.eyes = () => head(s.a); await g.say(); await g.wait(200);
  } }; add({ ...swap, name: 'swap', stages: '23', bank: 'gag_coffee' }); add({ ...swap, name: 'tea', stages: '1', bank: 'drink' });

  // ---- He is just having one as we cut to him. She is there as well. What glass?
  add({ name: 'hide', places: ['scores', 'bridge'], stages: '1', ms: 4400, bank: 'gag_hide', can: free, async play(g) {
    poised(); g.shot(HOST, 0); it.eye = lens; fist(host.body, CUP, null); const G = V(), B0 = V(); let s = null;
    run((t) => {
      const u = curve(t, [[0, 1], [0.95, 1], [1.25, 0.45], [1.7, 0.45]]), tip = curve(t, [[0, 1], [0.8, 1], [1.05, 0]]), b = curve(t, [[1.7, 0], [2.2, 1]]); host.body.joints.head.rotateX(-0.42 * curve(t, [[0, 1], [0.8, 1], [1.1, 0]])); host.root.updateMatrixWorld(true); if (t < 5) limp('R', 1 - soft(part(t, 4.6, 5)));
      G.copy(toLips('tumbler', u, tip)); near(host, 0.40 - 0.30 * soft(part(t, 1.95, 2.3)), 1.02, 0.34 - 0.62 * soft(part(t, 1.8, 2.3)), B0); G.lerp(B0, b); if (b > 0) G.x += 0.10 * Math.sin(Math.PI * b); bear(host, 'L', 'tumbler', G, tip);
    });
    await g.wait(700); s = on('sandra', [3.72, 0.1, -3.55], [2.0, -2.6], 'walk'); s.see = () => head(host); s.a.go(V(2.98, 0.1, -3.45), 620, { ease: 'arrive' }); await g.wait(560); it.eyes = () => head(s.a); host.face('shock'); await g.wait(120); s.a.play('idle'); await g.wait(420); host.face('smug'); await g.wait(700); it.eyes = null; await g.wait(650); const said = g.say(); await g.wait(600); s.a.react('sigh'); await said; await g.wait(300);
  } });

  // ---- Gary takes the drinks away. The drinks come back
  add({ name: 'trolley', places: ['scores', 'bridge'], stages: '2', clean: '01', ms: 4800, can: () => free() && !!it.pile, async play(g) {
    poised(); g.shot(HOST, 0); const cart = it.pile.cart, H = it.HOME, q = on('gary', [3.75, 0, -5.05], [2.2, -4.7], 'walk'); q.see = () => V(1.9, 1.3, -4.5); undo.push(() => it.hold(null)); q.a.go(V(2.28, 0, -4.74), 950, { ease: 'arrive' }); const GO = 1.5; let roll = 0, was = 0;
    // along a bend out of the picture; the edge of his corner is two small bumps
    run((t) => {
      const out = part(t, GO, GO + 1.75), home = part(t, 3.45, 4.3), d = 3.1 * out * out * (1.7 - 0.7 * out) * (1 - (1 - Math.pow(1 - home, 2.2))), k = d / 3.1; cart.position.set(H.x + 2.95 * k, d < 0.05 ? H.y : d > 1 ? 0 : H.y * 0.5 * (2 - soft(part(d, 0.40, 0.48)) - soft(part(d, 0.62, 0.70))), H.z + 0.22 * k + 0.30 * k * k); cart.rotation.y = H.ry - 0.30 * soft(k); roll = d;
      for (const e of [0.44, 0.66]) if ((was - e) * (roll - e) < 0) { it.knock(0.09); sfx(g, 'rattle', { vol: 0.35 }); } was = roll; cart.updateMatrixWorld(true);
      if (t > GO - 0.35 && out < 1) { const v = soft(part(t, GO - 0.35, GO)); q.a.root.updateMatrixWorld(true); for (const [S, z] of [['R', 0.13], ['L', -0.13]]) { const w = S === 'L' ? v * (1 - soft(part(t, GO, GO + 0.4))) : v; if (w <= 0) continue; H1.set(0.56, 1.06, z).applyMatrix4(cart.matrixWorld); grip(q.a.body, S, H1, 0.01, way(q.a, 0, -0.2, out > 0 ? -1 : 1, F), way(q.a, 0, -1, 0, C), w); } }
    });
    await g.wait(920); q.a.play('idle'); { const p = q.a.root.position.clone(); q.a.go(p, 510, { ry: Math.atan2(5.4 - 2.28, -4.6 + 4.74) }); } /* on his feet, not on a turntable */ await g.wait(510); q.a.play('walk'); q.a.go(V(5.45, 0, -4.05), 1800, { ease: 'in' }); await g.wait(1870); sfx(g, 'rattle', { vol: 0.3 }); await g.wait(960); it.knock(0.07); sfx(g, 'rattle', { vol: 0.5 }); sfx(g, 'clink', { vol: 0.3, delay: 0.1 }); await g.wait(560);
  } });

  // ---- There is somebody on the crew's mark with lovely hair
  add({ name: 'mop', places: ['scores', 'bridge'], stages: '23', ms: 4800, bank: 'gag_mop', can: free, async play(g) {
    poised(); it.eye = lens; g.shot(TWO, 0); const m = things.mop, b = things.bucket, at = V(2.46, 0.02, -3.06), W = V(); if (it.fall) undo.push(() => { it.fall.wet.visible = it.fall.step >= 3; }); m.scale.setScalar(1.17); m.rotation.order = 'YXZ'; let from = 1e9; it.eyes = () => W;
    run((t) => { const k = part(t, from, from + 0.85), f = 0.50 * Math.pow(k, 2.4), rest = k >= 1 ? -0.05 * Math.exp(-5 * (t - from - 0.85)) * Math.sin(16 * (t - from - 0.85)) : 0; m.visible = b.visible = true; if (it.fall) it.fall.wet.visible = false; b.position.copy(at); b.rotation.y = 0.4; m.position.set(at.x, at.y + 0.03, at.z); m.rotation.set(0, 0, 0.05 + f + rest); m.rotation.y = 0.56; m.updateMatrixWorld(true); W.set(0, 1.42, 0).applyMatrix4(m.matrixWorld); });
    await g.wait(700); await g.say(); await g.wait(650); from = now; await g.wait(800); sfx(g, 'squeak', { vol: 0.35 }); await g.wait(350); it.eyes = null; host.face('smug'); await g.wait(700);
  } });

  // ---- The lamp that is looking for him, and he for the lamp
  add({ name: 'light', places: ['scores', 'bridge'], stages: '23', clean: '01', ms: 4800, bank: 'gag_light', can: free, async play(g) {
    poised(); g.shot(HOST, 0); it.eye = lens; const b = beam(tv); undo.push(() => b.off()); sfx(g, 'tock', { vol: 0.9 });
    // first the plant, then the ladder; then his ear. He leans into it, and it goes on
    const X = [[0.75, 1160], [1.45, 1160], [1.95, 1720], [2.15, 1720], [2.65, 700], [2.95, 700], [3.45, 250], [4.05, 250], [4.4, 470]], Yp = [[0.75, 900], [1.45, 900], [1.95, 640], [2.15, 640], [2.65, 420], [2.95, 420], [3.45, 470], [4.05, 470], [4.4, 440]];
    run((t) => { const x = curve(t, X), y = curve(t, Yp), k = t < 0.75 ? 0 : 1; b.move(x, y, 300 + 40 * k, k, curve(t, [[0.05, 0], [0.16, 0.93]])); host.root.rotation.z = curve(t, [[2.75, 0], [3.1, -0.24], [3.5, -0.24], [3.95, 0.10], [4.5, 0.02]]); host.root.updateMatrixWorld(true); });
    it.eyes = () => (now < 1.5 ? near(host, 1.6, 1.0, 0.4) : now < 2.5 ? near(host, 2.6, 1.7, 0.8) : now < 3.3 ? near(host, 1.2, 1.9, 1.4) : now < 4 ? near(host, -0.9, 1.9, 1.6) : lens);
    await g.wait(760); sfx(g, 'tock', { vol: 0.7, pitch: 1.3 }); await g.wait(1150); sfx(g, 'cough', { vol: 0.4 }); await g.wait(2700); await g.say(); await g.wait(150);
  } });

  // ---- He is listening with his eyes shut. Somebody has to ask
  add({ name: 'doze', places: ['scores', 'bridge'], stages: '23', ms: 4800, bank: 'gag_doze', can: free, async play(g) {
    poised(); g.shot(HOST, 0); it.eye = lens; host.face('sleep'); undo.push(() => { host.face('idle'); C1.crew({ on: false, own: false }); }); C1.crew({ on: true, own: false, alone: true, sign: 'IS HE BREATHING?', by: 'sandra', ms: 2300, place: 'host', here: 1.0 }); /* she has been standing back there for a while */
    run((t) => { const w = curve(t, [[0, 1], [3.72, 1], [3.86, 0]]), b = Math.min(t, 1.75) + 0.6 * soft(part(t, 1.75, 2.6)), nod = 0.20 + 0.09 * Math.sin(b * 2.1) + 0.12 * Math.pow(Math.max(0, Math.sin(b * 0.95 - 0.4)), 6); host.root.rotation.z = w * 0.05 * Math.sin(b * 1.05 + 0.6) + 0.09 * curve(t, [[3.72, 0], [3.86, 1], [4.3, 0]]); host.root.rotation.x = w * 0.05 * Math.sin(b * 0.8); host.body.joints.head.rotateX(w * nod - 0.22 * curve(t, [[3.72, 0], [3.88, 1], [4.4, 0]])); host.body.joints.head.rotateZ(w * 0.16); host.root.updateMatrixWorld(true); if (t < 4.12) limp('', 1 - soft(part(t, 3.74, 4.12))); });
    sfx(g, 'snore', { delay: 0.3, vol: 0.6 }); await g.wait(3580); /* not a sound any more, and nothing moves: the question is a fair one */ sfx(g, 'snore', { vol: 0.75, pitch: 1.5 }); await g.wait(140); host.face('shock'); await g.wait(330); C1.crew({ on: false, own: false }); await g.wait(250); host.face('idle'); await g.say(); await g.wait(200);
  } });

  /** a play of his own that this scene needs; whatever it is, it is over when the scene is */ const acts = (name, o) => { undo.push(poised); return host.react(name, o); };
  const RIGHT = V(0.848, 0, -0.530), SPOT = V(1.7, 0.246, -2.6), along = (q, y = 0) => [SPOT.x + RIGHT.x * q, y, SPOT.z + RIGHT.z * q], flat = (q) => { const p = along(q); return [p[0], p[2]]; }, TOLENS = Math.atan2(lens.x - SPOT.x, lens.z - SPOT.z), INWARD = Math.atan2(-RIGHT.x, -RIGHT.z); /* q: metres to the right of him in the picture TWO */
  /** the top of Gary's cap, from the joint of his head; a little in front, or the cap hides the hand from us */ const CAP = [0.03, 0.312, 0.07], /** the picture TWO, closer: him and Gary's face */ BOTH = { pos: TWO.pos, look: [...along(0.42, 1.66)], fov: 19.5 }, RIDE = { pos: TWO.pos, look: [2.08, 1.13, -2.84], fov: 36 };

  // ---- He leans on a desk that isn't there. The second time there is one, and it is called Gary
  add({ name: 'lean', places: ['scores', 'bridge'], stages: '23', clean: '1', ms: 4800, bank: 'gag_lean', can: free, async play(g) {
    poised(); g.shot(TWO, 0); it.eye = lens; acts('lean'); const top = V(), at = 0.76, BACK = V(-0.53, 0, -0.848).multiplyScalar(0.10); let q = null, from = 1e9;
    run((t) => {
      if (!q) return; const turn = soft(part(t, from, from + 0.4)), w = curve(t, [[2.42, 0], [2.70, 1]]), heavy = curve(t, [[2.85, 0], [3.1, 1.25], [3.3, 0.9], [3.5, 1]]), p = q.a.root.position; if (turn > 0) q.a.root.rotation.y = INWARD + (Math.atan2(lens.x - p.x, lens.z - p.z) - INWARD) * turn;
      p.y = -0.03 * heavy; host.root.rotation.z = -0.09 * heavy; host.body.joints.head.rotateZ(-0.10 * heavy); host.root.updateMatrixWorld(true); q.a.root.updateMatrixWorld(true); if (w <= 0) return; /* wherever the two of them are swaying to: his shoulder stays near enough to Gary's head for the hand to lie on top */ { const s = host.body.joints.armL.getWorldPosition(H1), c = head(q.a), k = w * Math.max(0, (c.x - s.x) * RIGHT.x + (c.z - s.z) * RIGHT.z - 0.42); host.root.position.x += RIGHT.x * k; host.root.position.z += RIGHT.z * k; host.root.updateMatrixWorld(true); }
      top.set(...CAP).applyMatrix4(q.a.body.joints.head.matrixWorld); top.y += 0.24 * (1 - soft(part(t, 2.62, 2.98))) + 0.045 * Math.max(0, Math.sin(12 * (t - 4.0))) * part(t, 4.0, 4.02) * (1 - part(t, 5.02, 5.05)); grip(host.body, 'L', top, 0.004, F.copy(RIGHT).multiplyScalar(0.92).addScaledVector(BACK, -1.2).setY(-0.30).normalize(), C.set(0, -1, 0), w);
    });
    await g.wait(1350); q = on('gary', along(2.7), flat(-9), 'walk'); q.see = () => head(host); q.a.go(V(...along(at)).add(BACK), 1050, { ease: 'arrive' }); await g.wait(1050); q.a.play('idle'); from = now; await g.wait(250); q.see = () => lens; await g.wait(480); g.shot(BOTH, 0); /* on his face, as he understands what he is */ await g.wait(750); await g.say(); await g.wait(200); q.a.react('sigh'); await g.wait(800);
  } });

  // ---- He can't be bothered to walk any more. The people greet him, he thinks, so he greets them back
  add({ name: 'chair', places: ['scores', 'bridge'], stages: '3', ms: 4800, bank: 'gag_chair', can: free, async play(g) {
    poised(); undo.push(poised); g.shot(RIDE, 0); it.eye = lens; host.play('sit', { y: 0.48, wave: true, fade: 0 }); let off = 1e9; const c = things.chair, IN = 0.45, TO = 2.4, s = on('sandra', along(-1.0), flat(9)), q = on('gary', along(3.4), flat(-9)); q.a.play('push', { y: 0.86, z: 0.42, fade: 0 }); s.see = () => head(host); q.see = () => head(host); const P = V();
    // up over the edge of his little stage, the front wheels first; and then nobody has told the chair to stop turning
    const up = (d) => 0.246 * soft(part(-d, -1.12, -0.86)), where = (t) => 2.95 * Math.pow(1 - part(t, IN, TO), 1.25);
    run((t) => {
      const d = where(t), yaw = curve(t, [[TO - 0.75, INWARD + 0.32], [TO + 0.45, TOLENS + 0.95], [TO + 0.62, TOLENS + 0.98], [TO + 1.05, TOLENS - 0.62], [TO + 1.2, TOLENS - 0.60], [TO + 1.7, TOLENS]]) + 2.1 * Math.pow(part(t, off, off + 1.7), 1.5), bump = d > 0.55 && d < 1.3 ? 0.10 * Math.sin(Math.PI * part(d, 0.55, 1.3)) : 0; host.root.position.set(...along(d, up(d))); host.root.rotation.y = yaw; host.root.rotation.x = -bump; host.root.updateMatrixWorld(true); c.visible = true; c.rotation.order = 'YXZ'; c.position.copy(host.root.position); c.rotation.set(-bump, yaw, 0);
      const e = Math.max(d + 0.74, 1.02), on2 = 1 - part(e - d, 0.80, 0.96); q.a.root.position.set(...along(e)); q.a.root.updateMatrixWorld(true); s.a.root.updateMatrixWorld(true); c.updateMatrixWorld(true); if (on2 > 0) for (const [S, x] of [['L', -0.16], ['R', 0.16]]) { H1.set(x, 1.075, -0.27).applyMatrix4(c.matrixWorld); grip(q.a.body, S, H1, 0.01, way(q.a, 0, -0.35, 0.9, F), way(q.a, 0, -1, 0.1, C), on2); }
      const a = curve(t, [[TO + 0.30, 0], [TO + 0.52, 1], [TO + 0.80, 1], [TO + 1.0, 0]]), b = curve(t, [[TO + 0.85, 0], [TO + 1.08, 1], [TO + 1.75, 1], [TO + 2.0, 0]]);
      if (a > 0) { host.body.joints.armL.getWorldPosition(H1).addScaledVector(way(host, 1, 0.3, 0.1, P), 0.10); grip(q.a.body, 'L', H1, 0, way(q.a, 0, 0.4, 0.9, F), way(q.a, 0, -0.5, 1, C), a); } if (b > 0) { host.body.joints.armR.getWorldPosition(H1).addScaledVector(way(host, -1, 0.3, 0.1, P), 0.10); grip(s.a.body, 'R', H1, 0, way(s.a, 0, 0.4, 0.9, F), way(s.a, 0, -0.5, 1, C), b); }
    });
    sfx(g, 'squeak', { vol: 0.3 }); await g.wait(200); const said = g.say(); await g.wait(1250); sfx(g, 'thump', { vol: 0.5 }); it.knock(0.05); await g.wait(1050); q.a.play('idle'); sfx(g, 'squeak', { vol: 0.25, pitch: 1.2 }); await g.wait(1900); await said; await g.wait(450); /* at last. And then the chair has another idea */ off = now; sfx(g, 'squeak', { vol: 0.3, pitch: 0.8 }); s.see = q.see = () => lens; await g.wait(1450);
  } });

  // ---- His cards are the wrong way up, so he turns himself round. She has seen it done differently
  add({ name: 'upside', places: ['scores', 'bridge'], stages: '123', ms: 4800, bank: 'gag_cards', can: free, async play(g) {
    poised(); g.shot(TWO, 0); it.eye = lens; acts('upside'); let s = null; const W = V();
    run((t) => {
      if (!s) return; host.root.updateMatrixWorld(true); s.a.root.updateMatrixWorld(true); const a = curve(t, [[2.35, 0], [2.65, 1], [3.05, 1], [3.3, 0]]), b = curve(t, [[3.15, 0], [3.42, 1], [4.0, 1], [4.3, 0]]);
      if (a > 0) { host.body.joints.armL.getWorldPosition(H1).addScaledVector(way(host, 1, 0.2, 0, W), 0.09); grip(s.a.body, 'L', H1, 0, way(s.a, 0, 0.5, 0.85, F), way(s.a, 0, -0.4, 1, C), a); }
      if (b > 0) { host.body.joints.handL.getWorldPosition(H1).addScaledVector(way(host, 0.5, 0.3, 0.8, W), 0.10); grip(s.a.body, 'R', H1, 0, way(s.a, 0.2, 0.2, 0.95, F), way(s.a, 0.7, -0.5, 0.2, C), b); }
    });
    await g.wait(1500); s = on('sandra', along(1.9), flat(-9), 'walk', true); s.see = () => head(host); s.a.go(V(...along(0.62)), 850, { ease: 'arrive' }); await g.wait(850); s.a.play('idle'); await g.wait(1950); s.see = () => lens; await g.say(); s.a.react('sigh'); await g.wait(500);
  } });

  // ---- Somebody has won something, the people clap. He is reading. She takes the paper down; he looks at us; it goes up again
  add({ name: 'paper', places: ['scores', 'bridge'], stages: '1', ms: 4800, bank: 'aside', can: free, async play(g) {
    poised(); g.shot(TWO, 0); it.eye = lens; const N = things.paper, M0 = V(), e = V(); if (!printed) { printed = true; try { N.print(portrait(world, host, 384)); } catch (x) { console.error('paper', x); } } fist(host.body, HOLDS, HOLDS); let s = null, up2 = 1e9; N.rotation.order = 'YXZ'; N.visible = true;
    run((t) => {
      const dn = curve(t, [[1.95, 0], [2.45, 1]]) * (1 - curve(t, [[up2, 0], [up2 + 0.45, 1]])), breath = 0.006 * Math.sin(t * 1.7), /* he holds it in front of his shoulders, wherever those are, so that both arms are long enough */ J = host.body.joints; J.head.quaternion.slerp(STRAIGHT, 0.8 * (1 - dn)); host.root.updateMatrixWorld(true); J.armL.getWorldPosition(H1); J.armR.getWorldPosition(e2); M0.copy(H1).add(e2).multiplyScalar(0.5); H1.sub(e2); const yaw = Math.atan2(-H1.z, H1.x), roll = Math.atan2(H1.y, Math.hypot(H1.x, H1.z)), z = 0.385 + 0.03 * dn; M0.x += Math.sin(yaw) * z; M0.z += Math.cos(yaw) * z; M0.y += 0.265 - 0.40 * dn + breath; N.visible = true; N.position.copy(M0); N.rotation.set(-0.10 - 0.55 * dn, yaw, 0.9 * roll + 0.012 * Math.sin(t * 1.1)); N.scale.set(0.9, 0.9, 1.44); N.updateMatrixWorld(true);
      for (const [S, d] of [['L', 1], ['R', -1]]) { /* the fingers lie on the outside, along the bend of the paper, the thumbs are on his side */ H1.set(d * 0.392, -0.19, -0.066).applyMatrix4(N.matrixWorld); grip(host.body, S, H1, 0, F.set(-d * 0.92, 0.18, 0.34).transformDirection(N.matrixWorld), C.set(-d * 0.5, 0, -0.54).transformDirection(N.matrixWorld)); }
      if (!s) return; s.a.root.updateMatrixWorld(true); const w = curve(t, [[1.55, 0], [1.92, 1], [2.75, 1], [3.05, 0]]); if (w > 0) { e.set(0.30, 0.245, 0.0).applyMatrix4(N.matrixWorld); grip(s.a.body, 'R', e, 0, way(s.a, 0.3, 0.1, 0.95, F), way(s.a, 0.1, -1, 0.1, C), w); }
    });
    sfx(g, 'applause', { vol: 0.5 }); await g.wait(500); s = on('sandra', [3.55, 0, -3.42], [2.32, -2.86], 'walk', true); s.see = () => head(host); s.a.go(V(2.34, 0, -2.86), 1000, { ease: 'arrive' }); await g.wait(1000); s.a.play('idle'); face(s.a, [SPOT.x, SPOT.z]); await g.wait(400); sfx(g, 'swoosh', { vol: 0.2, pitch: 1.6 }); host.face('idle'); it.eyes = () => lens; await g.wait(330); g.shot(HOST, 0); await g.wait(1020); await g.say(); await g.wait(250); up2 = now; sfx(g, 'swoosh', { vol: 0.2, pitch: 1.8 }); await g.wait(640);
    s.a.root.position.x += RIGHT.x * 0.09; s.a.root.position.z += RIGHT.z * 0.09; /* or his cuff lies over her eye */ /* and only now, from close by, what he has been reading all the time */ const a = F.set(0.15, 0.0, 0).applyMatrix4(N.matrixWorld).toArray(), n = C.set(0, 0.03, 1).transformDirection(N.matrixWorld); g.shot({ pos: [a[0] + n.x * 0.94, a[1] + n.y * 0.94, a[2] + n.z * 0.94], look: a, fov: 32 }, 0); await g.wait(1500);
  } });

  // ---- How long is this going to take? He has sold his watch. She hasn't
  add({ name: 'watch', places: ['scores', 'bridge'], stages: '1', ms: 4600, bank: 'gag_clock', can: free, async play(g) {
    poised(); g.shot(TWO, 0); it.eye = lens; const s = on('sandra', along(0.66), [lens.x, lens.z]), W = V(), up2 = V(), from = V(); s.see = () => lens; it.eyes = () => lens;
    run((t) => {
      host.root.updateMatrixWorld(true); s.a.root.updateMatrixWorld(true); const own = curve(t, [[0.45, 0], [0.85, 1], [1.6, 1], [1.85, 0]]), flip = curve(t, [[1.15, 0], [1.35, 1]]);
      if (own > 0) { near(host, 0.10, 1.30, 0.40, H1); grip(host.body, 'L', H1, 0, way(host, -0.95, 0.15, 0.1, F), way(host, 0, flip ? 0.9 * flip - 0.3 : -0.3, -0.8 + 1.3 * flip, C), own); }
      const take = curve(t, [[1.75, 0], [2.1, 1], [3.55, 1], [3.95, 0]]), k = curve(t, [[2.1, 0], [2.55, 1], [3.15, 1], [3.5, 0]]); if (t > 1.6 && take <= 0) things.watch.visible = false; if (take <= 0) return; near(s.a, -0.27, 0.86, 0.10, from); near(host, 0.17, 1.44, 0.36, up2); W.copy(from).lerp(up2, k); W.y += 0.03 * Math.sin(Math.PI * k);
      grip(s.a.body, 'R', W, 0, F.copy(way(s.a, -0.05, -1, 0.1)).lerp(way(host, -0.85, 0.35, 0.1, e2), k).normalize(), way(s.a, 0.7, 0, -0.5 - 0.5 * k, C), part(t, 1.9, 2.1) * (1 - part(t, 3.6, 3.95))); s.a.body.joints.foreR.updateWorldMatrix(true, true); s.a.body.joints.handR.getWorldPosition(H1); { const c = things.watch; s.a.body.joints.foreR.getWorldPosition(e2); X3.copy(e2).sub(H1).normalize(); c.visible = true; c.position.copy(H1).addScaledVector(X3, 0.035); lips(host, Z3).y += 0.1; Z3.sub(c.position).lerp(way(s.a, 0, 0, 1, W0), 1 - k).normalize(); Z3.addScaledVector(X3, -Z3.dot(X3)).normalize(); M1.makeBasis(Y2.crossVectors(X3, Z3), X3, Z3); c.quaternion.setFromRotationMatrix(M1); } grip(host.body, 'L', H1.lerp(e2, 0.34), 0.035, way(host, -0.35, 0.5, 0.75, F), way(host, 0.3, -0.2, 0.9, C), take);
    });
    sfx(g, 'applause', { vol: 0.5 }); await g.wait(480); it.eyes = () => near(host, 0.05, 1.32, 0.40, e2.clone()); await g.wait(1050); it.eyes = () => lens; await g.wait(320); it.eyes = () => s.a.body.joints.handR.getWorldPosition(V()); s.see = null; await g.wait(1350); it.eyes = () => lens; s.see = () => lens; await g.wait(300); await g.say(); await g.wait(350);
  } });
  /** the hands of somebody who reads the paper */ const STRAIGHT = new T.Quaternion(), HOLDS = [0.30, 0.15, 0.22, 0.12, 0.18, 0.10], e2 = V(), X3 = V(), Z3 = V(); let printed = false;

  // ==== the clean show: nobody has been drinking, he is like that
  // ---- He tells the wrong camera how glad he is. She turns him to the one that is on
  add({ name: 'camera', places: ['scores', 'bridge'], stages: '01', version: 'clean', ms: 4600, bank: 'gag_camera', can: free, async play(g) {
    poised(); g.shot(HOST, 0); const AWAY = 0.95, s = on('sandra', behind(0.62, AWAY), [SPOT.x, SPOT.z], 'idle', true); acts('wrongcamera', { stay: 1.5 }); s.a.root.visible = false; let t0 = 1e9; s.see = () => head(host);
    run((t) => {
      const u = curve(t, [[t0 + 0.55, 0], [t0 + 1.25, 1.06], [t0 + 1.5, 1]]), y = TOLENS + AWAY * (1 - u), w = curve(t, [[t0, 0], [t0 + 0.4, 1], [t0 + 1.6, 1], [t0 + 1.95, 0]]); host.root.rotation.y = y; host.root.updateMatrixWorld(true); if (!s.a.root.visible) return; s.a.root.position.set(...behind(0.62 + 1.1 * (1 - part(t, t0 - 0.25, t0 + 0.32)), y - TOLENS)); s.a.root.rotation.y = y; { /* and out from behind him: otherwise he has four arms */ const o = soft(part(t, t0 + 1.7, t0 + 2.3)), p = s.a.root.position; p.x += RIGHT.x * 0.52 * o; p.z += RIGHT.z * 0.52 * o; p.y += 0.02 * Math.abs(Math.sin(o * 6.28)); } s.a.root.updateMatrixWorld(true);
      if (w > 0) for (const [S, d] of [['L', 1], ['R', -1]]) { host.body.joints['arm' + S].getWorldPosition(H1).addScaledVector(way(host, d * 0.2, 1, 0, W0), 0.10); grip(s.a.body, S, H1, 0, way(host, 0, -0.25, 0.95, F), C.set(0, -1, 0), w); }
    });
    await g.wait(900); s.a.root.visible = true; s.a.play('walk'); t0 = now + 0.25; await g.wait(560); s.a.play('idle'); await g.wait(540); it.eye = lens; await g.wait(420); const said = g.say(); await g.wait(1500); s.a.react('sigh'); await said; await g.wait(300);
  } });

  // ---- One cup, and another one. She thinks two are enough
  add({ name: 'decaf', places: ['scores', 'bridge'], stages: '01', version: 'clean', ms: 4600, bank: 'gag_coffee', can: free, async play(g) {
    poised(); g.shot(HOST, 0); it.eye = lens; fist(host.body, CUP, CUP); const L = V(), R = V(), HOLD = [0.17, 1.20, 0.36], go = V(-0.894, 0, 0.447), mid = V(2.10, 0.246, -2.12), a = mid.clone().addScaledVector(go, -1.8), b = mid.clone().addScaledVector(go, 1.5); let s = null, w = 1;
    run((t) => {
      const l = curve(t, [[0, 1], [0.45, 1], [0.75, 0], [1.75, 0], [2.0, 1], [2.35, 1], [2.65, 0]]), r = curve(t, [[0.75, 0], [1.05, 1], [1.45, 1], [1.75, 0]]), tl = 0.9 * curve(t, [[0, 1], [0.4, 1], [0.6, 0], [1.9, 0], [2.1, 1], [2.3, 1], [2.5, 0]]), tr = 0.9 * curve(t, [[0.95, 0], [1.15, 1], [1.4, 1], [1.6, 0]]), jit = 0.006 * part(t, 1.9, 2.8);
      host.body.joints.head.rotateX(-0.38 * Math.max(tl, tr)); host.root.rotation.z = 0.5 * jit * Math.sin(t * 61); host.root.updateMatrixWorld(true); L.copy(toLips('mug', l, tl, 'L', HOLD)); L.y += jit * Math.sin(t * 67); R.copy(toLips('mug', r, tr, 'R', HOLD)); R.y += jit * Math.sin(t * 73 + 1); bear(host, 'R', 'mug2', R, tr);
      const k = curve(t, [[3.05, 0], [3.43, 1]]), has = t < 3.43; if (!has) w = Math.max(0, w - 0.06); if (w > 0) bear(host, 'L', 'mug', L, tl, w, !has); if (!s) return; s.a.root.updateMatrixWorld(true);
      if (has) grip(s.a.body, 'R', A.copy(L).setY(L.y + 0.05), 0.04, way(s.a, 0.4, 0.2, 0.9, F), way(s.a, 0.8, 0, 0.3, C), k); else { near(s.a, -0.16, 1.32, 0.46, L0); L.lerp(L0, soft(part(t, 3.43, 3.75))); bear(s.a, 'R', 'mug', L); }
    });
    await g.wait(2280); s = on('sandra', a.toArray(), [b.x, b.z], 'walk'); s.see = () => V(b.x + go.x * 3, 1.5, b.z + go.z * 3); s.a.go(b, 2350, { ease: 'linear' }); await g.wait(420); const said = g.say(); await g.wait(760); sfx(g, 'clink', { vol: 0.35 }); it.eyes = () => head(s.a); await g.wait(600); it.eyes = null; await said; await g.wait(300);
  } });

  // ---- His cards are gone, and caught again, all but one. She has been waiting for that down there
  add({ name: 'slip', places: ['scores', 'bridge'], stages: '01', version: 'clean', ms: 4600, bank: 'gag_cards', can: free, async play(g) {
    poised(); g.shot(TWO, 0); it.eye = lens; acts('cards'); const c = things.slip, P0 = V(), s = on('sandra', along(0.62, -1.3), [lens.x, lens.z], 'idle', true); s.see = () => lens; let got = 0;
    run((t) => {
      host.root.updateMatrixWorld(true); const y = -1.3 * (1 - curve(t, [[1.75, 0], [2.35, 1]])); s.a.root.position.y = y; s.a.root.updateMatrixWorld(true); c.visible = t > 0.95; const f = part(t, 0.95, 1.6);
      if (t < 1.7) { near(host, 0.20 + 0.14 * Math.sin(f * 7), 1.15 + 0.12 * f - 1.3 * f * f, 0.55, c.position); c.rotation.set(-1.0 + 0.6 * Math.sin(f * 9), 0.7 + f * 2, 0.4 * Math.cos(f * 8)); return; }
      const w = curve(t, [[1.7, 1], [4.4, 1], [4.7, 1]]); near(s.a, -0.16, 1.40, 0.42, P0); c.position.copy(P0); c.rotation.set(0.05, s.a.root.rotation.y, 0.04); grip(s.a.body, 'R', H1.copy(P0).add(way(s.a, 0, -0.06, -0.022, W0)), 0.0, way(s.a, 0.25, 0.9, 0.2, F), way(s.a, 0.1, 0, 1, C), w);
    });
    await g.wait(980); sfx(g, 'rattle', { vol: 0.2 }); await g.wait(1500); it.eyes = () => things.slip.position; host.face('shock'); await g.wait(450); host.face('idle'); await g.say(); it.eyes = null; await g.wait(350);
  } });
  /** a place behind him, d metres, when he is turned away from the lens by `turn` */ const behind = (d, turn) => [SPOT.x - Math.sin(TOLENS + turn) * d, SPOT.y, SPOT.z - Math.cos(TOLENS + turn) * d], W0 = V();

  // ---- He had gone. They bring him back to his mark, one pulls, one pushes, and he takes it for a walk
  add({ name: 'steer', places: ['scores', 'bridge'], stages: '3', ms: 4000, bank: 'gag_steer', can: free, async play(g) {
    poised(); g.shot(TWO, 0); it.eye = lens; const R = V(0.848, 0, -0.530), M = V(1.7, 0, -2.6), line = (q) => [M.x + R.x * q, 0, M.z + R.z * q], ry = Math.atan2(-R.x, -R.z), IN = 2.15, from = 2.75, s = on('sandra', line(from - 0.68), line(-9).filter((_, i) => i !== 1), 'walk', true), q = on('gary', line(from + 0.86), line(-9).filter((_, i) => i !== 1), 'walk'), yaw = Math.atan2(lens.x - M.x, lens.z - M.z) * 0.85; q.see = () => head(host); s.see = () => V(-3, 1.5, 0.2);
    s.a.go(V(...line(-0.68 - from * 0.55)), IN * 1550, { ease: 'linear' }); q.a.go(V(...line(0.80)), IN * 1000, { ease: 'linear' }); let let4 = 0;
    run((t) => {
      const k = Math.min(1, t / IN), stop = t - IN, y = host.root.position.y; host.root.position.set(M.x + R.x * from * (1 - k), y - 0.10 * (1 - part(t, IN - 0.25, IN + 0.1)), M.z + R.z * from * (1 - k)); host.root.rotation.y = ry + (yaw - ry) * soft(part(t, IN + 0.15, IN + 0.6)); host.root.rotation.x = curve(stop, [[-9, -0.24], [-0.05, -0.24], [0.25, 0.10], [0.55, -0.03], [0.8, 0]]) + 0.02 * Math.sin(t * 9) * (stop < 0 ? 1 : 0); host.root.rotation.z = curve(stop, [[1.05, 0], [1.75, -0.19], [2.1, -0.15]]); host.root.updateMatrixWorld(true);
      const w = 1 - part(t, IN - 0.10, IN + 0.15); if (w > 0) { near(host, 0.20, 1.12, 0.46, H1); grip(host.body, 'L', H1, 0, way(host, 0, -0.1, 1, F), way(host, 0, -1, 0, C), w); grip(s.a.body, 'L', H1.clone().add(V(0, 0.02, 0)), 0, way(host, 0, -0.3, -1, F), way(host, 0, -1, 0, C), w); }
      const p = curve(t, [[IN + 0.55, 1], [IN + 0.85, 0], [IN + 1.4, 0], [IN + 1.72, 1]]); if (p > 0) { const back = stop < 0.1 ? 1 : 0; for (const [S, d] of [['L', 1], ['R', -1]]) { if (!back && S === 'R' && stop > 1) continue; near(host, back ? d * 0.12 : 0.24, back ? 1.36 : S === 'L' ? 1.40 : 1.22, back ? -0.15 : -0.02, H1); grip(q.a.body, S, H1, 0, way(q.a, 0, 0.55, 0.8, F), way(q.a, 0, -0.5, 1, C), p); } }
    });
    await g.wait(850); const said = g.say(); await g.wait((IN - 0.85) * 1000); q.a.play('idle'); face(q.a, [M.x, M.z]); await g.wait(2300); await said;
  } });
  

  // ---- She taps her watch. He has seen it. She would like him to come to an end; he would like that too
  add({ name: 'clock', places: ['scores', 'bridge'], stages: '1', clean: '01', ms: 4000, bank: 'gag_clock', can: free, async play(g) {
    poised(); const s = on('sandra', MARK, OVER.face); s.see = () => head(host); it.eye = lens; it.eyes = () => head(s.a); g.shot(OVER, 0); s.a.react('watch'); await g.wait(1550); face(s.a, TWO.face); g.shot(TWO, 0); await g.wait(500); it.eyes = null; await g.wait(500);
    const said = g.say(); await g.wait(750); s.a.react('wrapup'); await said; it.eyes = () => head(s.a); await g.wait(250);
  } });

  // ---- He sways a little too far. When the picture comes back he stands perfectly straight, because two people see to that
  add({ name: 'standby', places: ['scores', 'bridge'], stages: '23', ms: 4800, bank: 'gag_steer', can: free, async play(g) {
    poised(); let face1 = null; try { face1 = portrait(world, host, 720); } catch (x) { console.error('stand by', x); } g.shot(HOST, 0); let held = 0; const tip = run((t) => { if (!held) { host.root.rotation.z = curve(t, [[0, 0], [0.42, 0.15], [0.86, -0.07], [1.02, -0.06]]) + 1.55 * Math.pow(part(t, 0.98, 1.7), 2.4); host.root.position.x -= 0.10 * part(t, 1.0, 1.6); } });
    await g.wait(1520); sfx(g, 'thump'); sfx(g, 'rattle', { delay: 0.12, vol: 0.7 }); await g.wait(130); const back = card(tv, face1); undo.push(back); sfx(g, 'testtone', { dur: 1.95, vol: 0.5 });
    await g.wait(60); held = 1; each.splice(each.indexOf(tip), 1); poised(); const R = V(0.752, 0, -0.659), at = V(1.7, 0, -2.6), p = (k, back4) => [at.x + R.x * k - 0.659 * back4, 0.246, at.z + R.z * k - 0.752 * back4]; const s = on('sandra', p(0.47, 0.12), [lens.x, lens.z]), q = on('gary', p(-0.52, 0.30), [lens.x, lens.z]); s.see = q.see = () => lens; q.a.root.position.y = 0.06; undo.push(() => { s.a.body.grab = q.a.body.grab = null; });
    run((t) => { const k = t - 3.65, lean = curve(k, [[0, 0.09], [0.55, 0.095], [1.15, -0.12], [1.3, -0.12], [1.6, 0.09], [1.9, 0.07]]); host.root.rotation.z = lean; host.body.joints.head.rotateZ(1.6 * lean); host.root.updateMatrixWorld(true); limp(); hold(s.a, 'R', 'armL'); hold(q.a, 'L', 'armR'); });
    await g.wait(1900); /* long enough to read both lines */ back(); g.shot({ pos: HOST.pos, look: [1.70, 1.60, -2.6], fov: 28 }, 0); await g.wait(1000); if (g.stage > 2) await g.say(); await g.wait(g.stage > 2 ? 350 : 700);
  } });
  /** a hand as it lies round something upright: its middle, how thick it is, which way the fingers and the palm point (all in the room) */
  const Y = V(0, 1, 0), M1 = new T.Matrix4(), M2 = new T.Matrix4(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), X1 = V(), X2 = V(), Y2 = V(), Z1 = V(), Z2 = V(), W1 = V();
  function grip(body, side, at, thick, fingers, palm, w = 1) {
    const d = side === 'L' ? 1 : -1, h = body.joints['hand' + side], n = body.palm; X1.set(n[0] * d, 0, n[2]).normalize(); Z1.crossVectors(X1, Y); M1.makeBasis(X1, Y, Z1).transpose(); Y2.copy(fingers).normalize().negate(); X2.copy(palm).addScaledVector(Y2, -palm.dot(Y2)).normalize(); Z2.crossVectors(X2, Y2); M2.makeBasis(X2, Y2, Z2).multiply(M1); Q2.setFromRotationMatrix(M2);
    W1.copy(at).addScaledVector(X2, -(thick + 0.02)).addScaledVector(Y2, 0.075); reach(body, side, W1, w); h.updateWorldMatrix(true, false); h.parent.getWorldQuaternion(Q1); h.quaternion.slerp(Q1.invert().multiply(Q2), w); h.scale.setScalar(h.scale.x + (1 - h.scale.x) * w); /* a hand in a pocket is tiny (cast/people.js), and this one has just come out */
  }
  /** his arms hang from him like somebody else's. w: and come back to him by and by */
  function limp(only, w = 1) { for (const [S, d] of [['L', 1], ['R', -1]]) { if (only && S !== only) continue; A.set(d * 0.30, 0.80, 0.07).applyMatrix4(host.root.matrixWorld); F.set(d * 0.1, -1, 0.05).transformDirection(host.root.matrixWorld); C.set(-d, 0, 0).transformDirection(host.root.matrixWorld); grip(host.body, S, A, 0, F, C, w); } }
  /** a hand round his upper arm, just above the elbow: the palm lies on it from behind and outside, the fingers come out in front. It goes wherever the arm goes */ const HELD = [0.55, 0.6, 0.42, 0.5, 0.25, 0.4];
  function hold(a, side, arm) {
    const J = host.body.joints, d = arm === 'armL' ? 1 : -1, M = host.root.matrixWorld; fist(a.body, side === 'L' ? HELD : null, side === 'R' ? HELD : null); J[arm].getWorldPosition(A); J[arm.replace('arm', 'fore')].getWorldPosition(B); W1.subVectors(B, A).normalize(); A.lerp(B, 0.85);
    F.set(-d * 0.62, 0.12, 0.78).transformDirection(M); F.addScaledVector(W1, -F.dot(W1)).normalize(); C.set(-d * 0.78, 0, -0.62).transformDirection(M); C.addScaledVector(W1, -C.dot(W1)).addScaledVector(F, -C.dot(F)).normalize(); grip(a.body, side, A, 0.05, F, C);
  }

  // ---- The dot of the big "!" has had enough. He hears it. He doesn't look
  add({ name: 'dot', places: ['scores', 'bridge'], stages: '23', ms: 4000, can: () => free() && !!it.fall && it.fall.step > 1, async play(g) {
    poised(); it.eye = lens; g.shot(TWO, 0); const f = it.fall, off = f.rolled, [x0, z0, r0, l0] = off ? [-3.62, -6.86, 0.62, -0.16] : [-5, -7.55, 0.34, 0], Z = off ? -6.32 : -6.4;
    run((t) => { const u = part(t, 0.7, 3.25), s = (4.4 - x0) * u * u * (1.55 - 0.55 * u), k = soft(clamp(s / 1.1)); f.dot(x0 + s, z0 + (Z - z0) * k + 0.35 * u, r0 + (-0.18 - r0) * k, (off ? 2.35 : 0) + s / 0.46, l0 * (1 - k) + (t < 0.75 ? 0.07 * part(t, 0.15, 0.7) * Math.sin(t * 13) : 0.05 * Math.sin(t * 7) * (1 - 0.5 * u))); });
    undo.push(() => f.done('dot')); await g.wait(150); sfx(g, 'clang', { vol: 0.55 }); await g.wait(420); it.eyes = () => V(2.3, 1.8, -0.6); await g.wait(2630); sfx(g, 'crash', { vol: 0.8 }); sfx(g, 'hubcap', { delay: 0.35, vol: 0.7 }); it.eyes = () => V(4.6, 1.5, -2.4); await g.wait(700); it.eyes = null;
  } });

  return { can: free, update(dt, t) { if (!live) return; for (const c of cast) { if (c.a.body.gaze) c.a.body.gaze(c.see ? c.see() : null); c.a.update(dt, t); } for (const f of each.slice()) f(now, dt); }, clear, get live() { return live; } };
}
