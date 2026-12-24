// How a show ends, after the winner and the honours (tv/scores.js finish()): Vic's last words, a goodbye that suits the evening, and then one picture that stays until somebody wants to play again: whoever won, whole, with crown and cup, and Vic beside them.
//   await farewell(tv, c, { list: best first, host, lead: () => the player whose phone starts the next show })      never comes back by itself: whoever ends c ends it
//   clean  the winners and him close, everybody waves on "Goodnight", the house from the back with "Goodnight!" on the big screen; then all of them from the front, and he is still talking
//   dirty  the same beginning, not meant. Then he stands at a contestant's lectern of his own, zero points, and nods off on the button. Sandra covers him up, smiles because she has to, and the lights go out one after the other. The winner is still there
// The words on the screen are the same in both: who came where, and on whose phone it goes on, both along the foot of the picture, where nobody's head can be. They can press from the first word on.
import * as T from '../scene/vendor/three.js';
import { el, fmt, fit } from './kit.js';
import { evening } from '../host/evening.js';
import { bigScreen } from '../scene/bigscreen.js';
import { blanket } from '../scene/blanket.js';
import { drift } from '../scene/travel.js';
import { STEP } from '../scene/sets/studio-podium.js';
import { strap } from './scores.js';
import { act } from './show.js';
import { helper } from './opening.js';

const WORD = 'Goodnight!', one = (l) => l[Math.floor(Math.random() * l.length)], smooth = (k) => k * k * (3 - 2 * k), mix = (a, b, e) => { const m = (p, q) => p.map((v, i) => v + (q[i] - v) * e); return { pos: m(a.pos, b.pos), look: m(a.look, b.look), fov: a.fov + (b.fov - a.fov) * e }; };
/** whole people from xa to xb (metres), their feet just above the plates; s: pixels to a metre at the winner, never so many that a crown is cut off */
const FEET = 262, front = (z, xa, xb, side = 0, k = 1) => { const s = Math.min(284, 1840 / (xb - xa)) * k, d = 8.6, x = (xa + xb) / 2; return { pos: [x + side, 1.5, z + d], look: [x, FEET / s, z], fov: 2 * Math.atan(540 / (s * d)) * 180 / Math.PI }; };
/** from the back of the house: the same people under the big word. Not from higher up, or the word leaves the picture at the top */
const house = (z, xa, xb, near = 0) => { const s = Math.min(205, 1840 / (xb - xa)), d = 10.6, x = (xa + xb) / 2 * 0.6; return { pos: [x, 2.4, z + d - near], look: [x, FEET / s, z], fov: 2 * Math.atan(540 / (s * d)) * 180 / Math.PI }; };

export async function farewell(tv, c, { list, host, lead }) {
  const w = tv.world, set = w.set, stage = tv.crowned, live = w.on && w.name === 'studio' && set.host && set.host.body.joints && stage && stage.place, big = live ? bigScreen(w) : null, dirty = evening.dirty, node = el('div.fill.bye'), top = list.filter((p) => p.score === list[0].score);
  c.music('credits'); tv.pods.hidden = true; if (!live) { tv.stage.append(node); offer(c, node, lead); await host.line('goodbye', {}, { signal: c.signal }); await c.wait(1e8); return; }
  const H = set.host, knows = (n) => !!((H.body.clips && H.body.clips[n]) || (H.body.moves && H.body.moves[n])), react = (names, o) => { const n = [].concat(names).find(knows); if (n) try { H.react(n, o); } catch (e) { console.error('move', n, e); } return !!n; }, E = { node, list, top, lead, H, big, react, knows, stage };
  c.signal.addEventListener('abort', () => { H.lookAt(null); });
  // ---- whoever won and he, close; all of them if they share it
  c.screen(node); tv.where('win'); set.cue('lights'); big.blank(); const b = H.root.getWorldPosition(new T.Vector3()), xs = [b.x, ...top.map((p) => w.actor(p).root.position.x)], xa = Math.min(...xs) - 0.62, xb = Math.max(...xs) + 0.62, W = Math.max(3.5, xb - xa), x = (xa + xb) / 2, y = stage.TOP + 2.42 - W * 0.281 + W * 0.068, /* his words stand along the top edge, above every crown */ near = { pos: [x - 0.3, y + 0.06, b.z + 0.3 + W / 0.82], look: [x, y - 0.02, b.z + 0.3], fov: 26 };
  drift(w, near, { ...near, pos: [x - 0.15, y + 0.04, b.z + W / 0.82] }, 6000); for (const p of top) act(tv, p, 'idle', 'happy'); w.cue('applause'); c.sfx('applause', { dur: 2.4, vol: 0.5 }); await c.wait(500); react(dirty ? ['trysmile', 'slump'] : ['goodnight', 'wave']);
  const said = host.line('goodbye', {}, { signal: c.signal }); if (!dirty) c.clock.after(900, () => { for (const p of top) act(tv, p, 'wave', 'happy'); }); await Promise.race([Promise.resolve(said).then(() => c.wait(250)), c.wait(9000)]); await c.wait(300);
  if (dirty) await asleep(tv, c, E); else await waving(tv, c, E);
}

/** who came where, best first, along the foot of the picture. The same plates as before, in one row */
function places(node, list, top) {
  const W = Math.min(330, Math.floor(1720 / list.length) - 16), step = W + 16; node.append(...list.map((p, i) => { const won = top.includes(p), n = el('div.final.still', { className: won ? 'final still won' : 'final still', style: { '--c': p.color, '--k': p.ink, '--w': W + 'px', left: Math.round(960 + (i - (list.length - 1) / 2) * step) + 'px', animationDelay: 120 + i * 90 + 'ms' } }, el('b', el('i', String(1 + list.filter((q) => q.score > p.score).length)), el('span', p.name)), el('em', fmt(p.score))); fit(n.firstChild.lastChild, W - 90, won ? 42 : 34); return n; }));
}
/** on whose phone it goes on; that phone may change hands */
function offer(c, node, lead) {
  let was = '', line = null; const see = () => { const p = lead(), key = p && p.up && !p.bot && !p.gone ? p.name : ''; if (line && key === was) return; was = key; const n = strap('Play again', key ? `on ${key}’s phone` : 'press Enter'); n.classList.add('again'); if (line) line.replaceWith(n); else node.append(n); line = n; }; see(); const t = setInterval(see, 500); c.signal.addEventListener('abort', () => clearInterval(t));
}
const title = (w, c, big) => { big.title(WORD); big.full(); if (big._live) return; big._live = true; const off = c.raf((dt) => big.update(dt)); c.signal.addEventListener('abort', () => { big._live = false; off(); big.blank(); }); };

// ---------- clean: everybody waves ----------
async function waving(tv, c, { node, list, top, lead, H, big, react, stage }) {
  const w = tv.world, z = stage.Z, X = stage.wide, all = () => { for (const p of list) act(tv, p, 'wave', 'happy'); react(['goodnight', 'wave']); }, back = house(z, -X, X);
  stage.all(); title(w, c, big); drift(w, house(z, -X, X, 0.8), back, 9000); w.cue('cheer'); c.sfx('cheer', { vol: 0.6 }); c.sfx('applausebig', { vol: 0.7 }); all(); c.wait(1700).then(all, () => {}); places(node, list, top); await c.wait(1500); offer(c, node, lead); await c.wait(6000);
  // ---- and from now on nothing in a hurry: all of them from the front, and he won't stop. Now and then once more from the back
  const his = w.actor(top[0]), chat = (ms) => { H.lookAt(Math.random() < 0.6 ? his : null); w.cue('talk', { on: true, ms }); react([one(['chat', 'goodnight', 'laugh', 'wave'])]); };
  for (let i = 0; ; i++) {
    const s = i % 2 ? 1 : -1, sign = i % 4 === 3; if (sign) { title(w, c, big); drift(w, back, house(z, -X, X, 0.8), 15000); } else { big.blank(); drift(w, front(z, -X, X, 0.5 * s), front(z, -X, X, -0.5 * s, 1), 15000); }
    for (let k = 0; k < 4; k++) { if (k !== 2) chat(2600); await c.wait(1900); const p = one(list); act(tv, p, one(top.includes(p) ? ['cheer', 'dance', 'wave'] : ['clap', 'wave', 'dance']), 'happy'); await c.wait(1850); }
  }
}

// ---------- dirty: lights out ----------
async function asleep(tv, c, { node, list, top, lead, H, big, react, knows, stage }) {
  const w = tv.world, set = w.set, z = stage.Z, X = stage.RS + 0.62, S = helper(set, c, 'sandra'), cloth = blanket(), hands = [new T.Vector3(), new T.Vector3()], held = () => { const J = S.body.joints, l = J.handL || J.wristL, r = J.handR || J.wristR; if (!l || !r) return false; l.getWorldPosition(hands[0]); r.getWorldPosition(hands[1]); return true; };
  // the others have gone home. Whoever won stands on the stage, and he on the floor beside it, at a lectern like theirs
  stage.alone(true); const desk = set.lectern({ name: 'Vic', score: 0 }, '#6a2f8f', X); if (desk) desk.root.position.set(0, -STEP, z); stage.place(X, 0, 0); { const r = H.root.position; set.pin({ at: [r.x, r.z], to: [r.x, 1.5, r.z + 9] }); }
  const xa = -stage.RS - 0.15, xb = X + 1.05, two = { pos: [X - 1.2, 2.1, z + 3.1], look: [X + 0.12, 0.84, z], fov: 31 }, last = (side, k) => front(z, xa, xb, side, k);
  c.signal.addEventListener('abort', () => { set.out(null); set.pin(null); if (desk) desk.gone(); set.root.remove(cloth.root); cloth.dispose(); H.play('idle', { fade: 0 }).face('idle'); if (H._over) H._over(); if (set.chaos && set.chaos.hold) set.chaos.hold(null); stage.alone(false); });
  H._claps = 1; /* glory.js has him clap after a while: not any more */ H.play('idle', { fade: 0 }).face('idle'); set.root.add(cloth.root); cloth.root.visible = false; c.raf((dt, t) => { if (cloth.root.visible) { if (S && !cloth.lying) held(); cloth.update(dt, t); } });
  title(w, c, big); set.cue('lights'); w.shot(house(z, xa, xb), 0); for (const p of top) act(tv, p, 'wave', 'happy'); places(node, list, top); c.sfx('clapper', { vol: 0.5 });
  // ---- one of theirs, for once. No points. He means to say something, and lands on the button
  react(['doze', 'slump'], { stay: 3 }); await c.wait(1500); if (knows('sleepdesk')) { H.play('sleepdesk', { fade: 0.35 }); H._over(); H.joiner.cut(0.35); } /* for ever */ await c.wait(430); if (desk) desk.hit(); c.sfx('buzz', { player: 1, vol: 0.4, pitch: 0.8 }); c.sfx('thump', { vol: 0.5 }); for (const p of top) { const a = w.actor(p); if (a) { a.play('idle').face('shock').lookAt(H); } } await c.wait(900); offer(c, node, lead);
  let breaths = 0; const snore = async () => { for (;;) { if (breaths++ < 9) c.sfx('snore', { vol: 0.32, pitch: 0.9 }); await c.wait(5200); } }; snore().catch(() => {}); await c.wait(700); for (const p of top) act(tv, p, 'idle', 'happy');
  // ---- Sandra, from the wings
  if (S) {
    const to = [X + 0.42, z - 0.3], from = [X + 3.9, z - 0.75], way = Math.atan2(to[0] - from[0], to[1] - from[1]), HOLD = { y: 1.16, z: 0.36 };
    S.root.visible = true; S.put(new T.Vector3(from[0], 0, from[1]), way).play('push', { ...HOLD, fade: 0 }); S.update(0.016, 0); if (held()) { cloth.hold(hands[0], hands[1]); cloth.root.visible = true; }
    const there = S.go(new T.Vector3(to[0], 0, to[1]), 2900, { ry: way, ease: 'arrive' }); await c.wait(2150); big.blank(); w.shot(two, 0); await there; S.play('idle'); S.go(S.root.position.clone(), 460, { ry: -0.95 });
    let fell = false; const lay = () => { if (fell || c.signal.aborted) return; fell = true; cloth.lay(H, 700); }; try { S.react('blanket', { mark: (n) => { if (n === 'drop') lay(); } }); } catch (e) { console.error('blanket', e); } await c.wait(2000); lay(); await c.wait(1300);
    // she sees the red light on the camera
    S.lookAt(null); { const r0 = S.root.rotation.y, r1 = Math.atan2(two.pos[0] - to[0], two.pos[2] - to[1]), stop = c.raf((dt, t) => { S.root.rotation.y = r0 + (r1 - r0) * smooth(Math.min(1, t / 350)); }); try { S.react('tightsmile'); } catch (e) { console.error('smile', e); } await c.wait(2100); stop(); }
    S.go(S.root.position.clone(), 460, { ry: Math.PI / 2 + 0.03 }).then(() => { S.play('walk'); return S.go(new T.Vector3(X + 5, 0, z - 0.75), 3000, { ry: Math.PI / 2 + 0.03, ease: 'walk' }); }).then(() => S._home && S._home(), () => {});
  } else { cloth.lay(H, 0); cloth.root.visible = true; await c.wait(1600); }
  // ---- the picture that stays. One lamp after the other; the last one is theirs
  const mid = X / 2, lamp = (dim) => set.cue('spot', { x: mid, z, ms: 1e8, dim }); big.blank(); drift(w, last(0.5, 0.97), last(-0.5, 1), 15000); lamp(0.85); for (const p of top) { const a = w.actor(p); if (a) a.play('idle').face('happy').lookAt(H); } await c.wait(900);
  const out = []; for (const [name, ms] of [['beams', 900], ['crowd', 850], ['cool', 850], ['screen', 800], ['walls', 1000], ['rims', 400], ['', 1200]]) { if (name) out.push(name); if (name !== 'rims') { c.sfx('thump', { vol: 0.3, pitch: 1.5 }); c.sfx('tock', { vol: 0.5, pitch: name === 'screen' ? 0.7 : 0.5 }); } set.out(out); if (!name) lamp(0.8); await c.wait(ms); }
  if (desk) desk.say('Zzz'); await c.wait(5000);
  // ---- his cheek slips on the button once more. The winner can't very well leave: looks at him, looks at us, waves
  if (desk) { desk.hit(); c.sfx('buzz', { player: 1, vol: 0.22, pitch: 0.7 }); }
  for (let i = 0; ; i++) {
    const s = i % 2 ? 1 : -1; if (i) drift(w, last(0.5 * s), last(-0.5 * s), 15000);
    for (let k = 0; k < 3; k++) { const p = one(top), a = w.actor(p); if (a) { a.lookAt(k === 1 ? H : null); act(tv, p, ['wave', 'idle', one(['dance', 'think', 'cheer'])][k], 'happy'); } await c.wait(2600); for (const q of top) act(tv, q, 'idle', 'happy'); await c.wait(2400); }
  }
}
