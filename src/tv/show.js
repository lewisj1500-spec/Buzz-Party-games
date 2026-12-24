// The parts of the evening that are not rounds: the wheel, choosing a prize, the way to the jungle and back, and the few seconds before a round.
import * as T from '../scene/vendor/three.js';
import { el, fmt, token } from './kit.js';
import { icon } from './icons.js';
import { SHOW } from '../shared/brand.js';
import { share } from '../shared/fetch.js';
import { PRIZES } from '../host/prizes.js';
import { SFX_NAMES, BED_NAMES } from '../audio/audio.js';
import { roll, under, TURN } from '../host/spin.js';
import { gags } from '../host/gags.js';
import { travel, arrive, unseen, stand, shotOf, wheelSpot, HOME, drift, directed, closeOn, queue } from '../scene/travel.js';
import { passage, mouth, WAYS } from '../scene/passage.js';
import { bigScreen } from '../scene/bigscreen.js';
import { emblemOf, drawEmblem } from './emblems.js';
import { CATS } from '../content/index.js';
import { hall, waiting } from '../scene/hall.js';
import { sketch, again } from '../scene/games/_sketches.js';
import { scene } from './moods.js';
import { Wheel, paint } from '../scene/wheel.js';

export const line3 = (x, y) => (e) => ({ pos: x.pos.map((v, k) => v + (y.pos[k] - v) * e), look: x.look.map((v, k) => v + (y.look[k] - v) * e), fov: x.fov + (y.fov - x.fov) * e });
/** the first of these sounds that exists: the composer's new ones are taken up as soon as they are there */
export const sfx = (c, names, o) => { const n = names.find((x) => SFX_NAMES.includes(x)); if (n) c.sfx(n, o); };
export const music = (c, names, o) => { const n = names.find((x) => BED_NAMES.includes(x)); if (n) c.music(n, o); };
/** the show's name in type */
export const word = () => { const w = SHOW.name.replace('!', ''); return el('div.word', w, /!/.test(SHOW.name) ? el('i', '!') : null); };
export const card = (p, small) => el('div.who', token(p), el('div', el('small', small), el('b', p.name)));
const SORT = { jungle: 'Jungle game', game: 'Studio game', subject: 'Questions on', opener: 'Opening round', finale: 'The finale' };
export const sortName = (x) => SORT[x.sort] || (x.round && x.round.kind === 'mini' ? 'Jungle game' : 'Studio game');
/** one line for games that teach by showing and so carry no text */
const RULES = { vines: 'Hit the runner and take over. Longest on the log wins.', chase: 'Jump the logs, not the bees. Last one running wins.', paint: 'Walk to paint the floor. Least paint goes out.', shove: 'Push the others off the edge. Last one on wins.', hornets: 'Pass the nest on before it bursts. Last one left wins.', heist: 'Carry bananas home. The fullest nest wins.', creep: 'Fetch a fruit while the cat sleeps. Last one left wins.', stroll: 'Walk and look around.' };
const rule = (r) => (r.how && r.how[0]) || RULES[r.id] || (r.kind === 'mini' ? 'Last one standing wins.' : ''), V = (x, y, z) => new T.Vector3(x, y, z);
export const act = (tv, p, clip, mood, o) => { const a = tv.world.actor(p); if (a) { a.play(clip, o); if (mood) a.face(mood); } };

// ---------- the wheel ----------
const props = { wheel: null };
/** the wheel stands in the studio all evening. Made early, while nobody is waiting */
export async function wheelIn(world) {
  if (!world.on || !world.sets.studio) return null; if (!props.wheel) { try { await document.fonts.load('700 80px Archivo'); } catch { /* another font will do */ } const w = (props.wheel = new Wheel(world.low)), s = wheelSpot(); w.fields([{ name: SHOW.name.replace('!', ''), sort: 'game' }, { name: 'Jungle', sort: 'jungle' }, { name: 'Questions', sort: 'subject' }, { name: 'Studio', sort: 'game' }, { name: 'Jungle', sort: 'jungle' }, { name: 'Questions', sort: 'subject' }]); w.root.position.set(...s.center); w.root.rotation.y = s.ry; w.root.visible = !!world.sets.studio.areas; await world.ahead.warm(w.root, 'studio'); }
  const root = world.sets.studio.root; if (props.wheel.root.parent !== root) root.add(props.wheel.root); props.wheel.root.visible = true; return props.wheel;
}
/** straight in front of the wheel. x: metres to the viewer's left of its middle, d: metres away */
function facing(x, d, y, fov) { const s = wheelSpot(), f = [Math.sin(s.ry), Math.cos(s.ry)], r = [f[1], -f[0]], p = (o) => [s.center[0] + f[0] * o - r[0] * x, s.center[1] + y, s.center[2] + f[1] * o - r[1] * x]; return { pos: p(d), look: p(0), fov }; }
/** everybody at the wheel, whole, n of them · whoever spins and the wheel, both whole · the pointer: the field it stops on, and their face */
const AT_WHEEL = { all: (n) => facing(0.42, 7.6, 1.78, n > 3 ? 34.6 : n > 2 ? 31 : 28.6), spin: () => facing(0.62, 6.6, 1.68, 29), stop: () => facing(0.95, 5.2, 1.86, 28) };
/** ms. wait: from the cut to the wheel until the phone can throw · throw: then it gets a push · nudge: to think about one further · land: how long the result stands. The first wheel of an evening, and every other one */
const PACE = [{ wait: 900, throw: 9000, nudge: 2600, land: 2300 }, { wait: 350, throw: 5500, nudge: 2300, land: 1400 }];
/** p spins; returns the field it is decided on. All of it follows from the throw: see host/spin.js */
export async function spin(tv, c, fields, p, i, total) {
  const known = props.show === c.game.log, { wait: WAIT, throw: THROW, nudge: NUDGE, land: LAND } = PACE[known ? 1 : 0]; props.show = c.game.log || {}; // the log is a new one every evening
  const w = tv.world, n = fields.length, here = () => c.players.includes(p) && (p.up || p.bot); tv.clearMarks(); await w.busy; const W = w.on ? await wheelIn(w) : null; c.check(); if (W) { W.fields(fields); W.root.visible = true; }
  const small = el('small'), head = el('h2'), sub = el('p'), bar = el('div.bar', { hidden: true }, el('i')), now = el('div.now', { 'data-s': 'wait' }, small, head, sub, bar), root = el('div.spin', now); let disc = null, line1 = null; if (W) { root.classList.add('real'); now.hidden = true; } /* the wheel tells it by itself: a line at the top, and a plate when it has stopped */ const top = (t) => { if (!W) return; if (line1) line1.remove(); line1 = t ? el('div.strap', el('b', `Round ${i + 1} of ${total}`), el('p', t)) : null; if (line1) root.append(line1); };
  if (!W) { const cv = document.createElement('canvas'); cv.width = cv.height = 840; disc = paint(cv, fields); disc.className = 'disc'; root.append(disc, el('div.peg')); }
  const say = (s, h, t) => { small.textContent = s; if (head.textContent !== h) { head.textContent = h; head.className = h.length > 16 ? 'long' : ''; } sub.textContent = t || ''; };
  const why = c.game.inLine ? 'next in line' : c.game.spinner === 'last' ? 'from last place' : 'as the leader', own = here() && !p.bot; say(`Round ${i + 1} of ${total}`, `${p.name} spins`, `The wheel is theirs, ${why}`); top(own ? `${p.name}, flick the wheel on your phone` : `${p.name} spins, ${why}`);
  let card = false; tv.pods.hidden = true; c.screen(root); tv.where('wheel'); music(c, ['wheel', 'buzzwait']); stand(w, 'wheel', c.players, p); act(tv, p, 'spinready', 'happy'); if (W) { if (w.set.focus) w.set.focus('wheel'); arrive(w, AT_WHEEL.all(c.players.length), known ? 1700 : 2300); card = !gags.due('wheel') && unseen(w, () => gags.lone('wheel', c)); await c.wait(460); } c.look(`${p.name} spins the wheel`, c.players.filter((x) => x !== p));
  let a = -0.35, moving = 0.16, run = null, t0 = 0, last = -1; const turn = (x, dt) => { a = x; if (W) W.set(a, dt); else disc.style.transform = `rotate(${a}rad)`; };
  const off = c.raf((dt) => { if (run) { const q = c.t() - t0; while (run.k < run.pegs.length && run.pegs[run.k] <= q) { run.k++; const late = run.k / run.pegs.length; sfx(c, ['wheeltick', 'tick'], { vol: 0.35 + 0.5 * late, pitch: 1.25 - 0.4 * late }); } turn(run.angle(q), dt); } else turn(a + moving * dt, dt); const f = under(a, n); if (run && !W && f !== last) { last = f; say(sortName(fields[f]), fields[f].name, ''); } });
  try {
    if (gags.due('wheel')) gags.run('wheel', c).catch(() => {}); else if (!card && (W || !gags.lone('wheel', c))) c.line('spin', { p }, { wait: false, polite: true, room: known ? 3200 : undefined, not: c.game.inLine ? /last/ : null }); /* a card or a word, not both at once */ await c.wait(WAIT);
    // ---- the throw
    let power = null, got; const thrown = new Promise((r) => { got = r; }), view = (phase, more) => ({ phase, ...more }); let nudge = null;
    const h = c.open({ w: 'spin', to: [p], p: view('throw'), input: (_, k, d) => { if (k === 'throw' && power === null && d) { power = Math.max(0, Math.min(1, +d.power || 0)); got(); } else if (k === 'nudge' && nudge) nudge(); },
      bot: async (_, emit, wait) => { await wait(700 + Math.random() * 1100); emit('throw', { power: Math.random() }); await wait(roll(0, 1, n).ms + 7000); } });
    c.fx(p, 'turn'); say(`Round ${i + 1} of ${total}`, `${p.name} spins`, here() && !p.bot ? 'Flick the wheel on your phone' : ''); for (let t = 0; power === null && t < THROW && here(); t += 100) await Promise.race([thrown, c.wait(100)]); c.check();
    if (power === null) power = 0.2 + Math.random() * 0.6; /* nobody there: the wheel gets a push */ gags.stop(); // the throw has the picture
    act(tv, p, 'spinthrow', 'happy'); sfx(c, ['wheelspin', 'swoosh']); now.dataset.s = ''; const r = roll(a, power, n); r.k = 0; t0 = c.t(); run = r; h.set(p, view('run')); if (W) { /* the two of them alone: a cut on the throw, then one slow move towards the pointer until it stands */ top(); for (const x of c.players) if (x !== p) { const q = w.actor(x); if (q) q.root.visible = false; } w.shot(AT_WHEEL.spin(), 0); w.fly(line3(AT_WHEEL.spin(), AT_WHEEL.stop()), r.ms + 200, (k) => k * k * (3 - 2 * k)); }
    await c.wait(r.ms + 60); let at = r.index, x = fields[at]; run = null; moving = 0; turn(r.end, 0); if (r.held) { c.world.cue('gasp'); sfx(c, ['aww'], { vol: 0.5 }); } act(tv, p, fields[(at + n - 1) % n].key !== x.key && here() ? 'tempted' : 'idle', 'think'); now.hidden = false; if (W) say(sortName(x), x.name, '');
    if (r.held) c.line('wheel_held', {}, { wait: false }); // ---- the spinner's edge: once, one further
    const next = fields[(at + n - 1) % n];
    if (next.key !== x.key && here()) {
      let took = false; const chosen = new Promise((res) => { nudge = () => { if (!took) { took = true; res(); } }; }); say(sortName(x), x.name, p.bot ? `${p.name} is thinking about ${next.name}` : `${p.name}: press to move it on one, to ${next.name}`); bar.hidden = false; h.set(p, view('nudge', { next: next.name, name: x.name })); if (p.bot && Math.random() < 0.3) c.wait(900 + Math.random() * 900).then(() => nudge && nudge(), () => {});
      const line = bar.firstChild, q0 = c.t(), o2 = c.raf(() => { line.style.transform = `scaleX(${Math.max(0, 1 - (c.t() - q0) / NUDGE)})`; }); await Promise.race([chosen, c.wait(NUDGE)]); c.check(); o2(); nudge = null; bar.hidden = true;
      if (took) { const from = a, m0 = c.t(); sfx(c, ['wheeltick', 'tock']); act(tv, p, 'nudge', 'smug'); c.line('wheel_nudge', { p }, { wait: false }); const o3 = c.raf((dt) => { const k = Math.min(1, (c.t() - m0) / 520), e = k * k * (3 - 2 * k); turn(from + TURN / n * e, dt); }); await c.wait(560); o3(); at = (at + n - 1) % n; x = fields[at]; c.sfx('tick', { pitch: 0.8 }); }
    }
    // ---- decided
    h.set(p, view('done', { name: x.name })); say(sortName(x), x.name, rule(x.round)); now.dataset.s = 'set'; sfx(c, ['wheelland', 'gong'], { vol: 0.7, pitch: 1.5 }); c.world.cue('applause'); act(tv, p, 'cheer', 'happy'); c.look(x.name, c.players.filter((y) => y !== p)); w.next(x.round);
    if (W) { const l0 = c.t(), o4 = c.raf(() => { const k = Math.min(1, (c.t() - l0) / 350); W.lit(k, at); if (k >= 1) o4(); }); } c.line(x.sort === 'jungle' ? 'tojungle' : 'tostudio', { p }, { wait: false, polite: true, room: known ? 1900 : undefined }); await c.wait(LAND); await c.landed(known ? 700 : 4200); h.close(); return x;
  } finally { off(); tv.pods.hidden = false; for (const x of c.players) { const q = w.on && w.actor(x); if (q) q.root.visible = true; } }
}

// ---------- a prize ----------
const PRIZE = 7000; // ms to choose, from when it is on the TV
const choice = (ids) => ({ bars: [0, 1, 2, 3].map((i) => (ids[i] ? { text: PRIZES[ids[i]].name } : null)), note: 'Choose your prize' }), chose = (c, p, id) => c.view('look', { good: true, text: `${PRIZES[id].name}: ${PRIZES[id].text}` }, p);
/** the phone asks already on the way back from the jungle, the TV catches up in offer(). → { d: which, or null, done: a promise, close() } */
export function early(c, p, ids) {
  const o = { d: null }; let got; o.done = new Promise((r) => { got = r; }); const h = c.open({ w: 'pad', to: [p], p: choice(ids), input: (_, k, d) => { if (k !== 'a' || o.d !== null || !(d >= 0 && d < ids.length)) return; o.d = d; h.close(); chose(c, p, ids[d]); got(); }, bot: async (_, emit, wait) => { await wait(2500 + Math.random() * 4500); emit('a', Math.floor(Math.random() * ids.length)); } }); o.close = h.close; return o;
}
/** the winner of the round chooses one of three on the phone. first: what early() gave back */
export async function offer(tv, c, p, ids, first) {
  const w = tv.world, others = c.players.filter((x) => x !== p); tv.clearMarks(); const rows = ids.map((id) => el('div.offer', el('i', { html: icon(id) }), el('div', el('b', PRIZES[id].name), el('p', PRIZES[id].text)))), side = directed(w), head = el('h1', `${p.name} wins a prize`, el('small', 'For the next studio round')), board = el(side ? 'div.prizes' : 'div.board', head, el('div.offers', rows)); tv.pods.hidden = true; c.screen(el('div.fill', board)); tv.where('scores'); await w.busy;
  if (side) queue(w, [p, ...others], 9000); else onBoard(tv, c, board); /* the winner in front, large, the prizes beside them: the same picture as in High Five */ for (const x of others) act(tv, x, 'idle', 'idle'); act(tv, p, 'cheer', 'happy'); w.cue('applause'); c.sfx('chat'); c.look(`${p.name} chooses a prize`, others); if (!(first && first.d !== null) && await c.line('prize', { p }, { wait: false, polite: true })) await c.wait(500); // he starts, then the phone asks
  act(tv, p, side ? 'think' : 'choose', 'think');
  let d = null; if (first) { if (first.d !== null) await c.wait(800); /* chosen on the way: a look at the three, and there it is */ else { const bar = tv.timer(PRIZE / c.k, c.clock); try { await Promise.race([first.done, c.wait(p.gone || !(p.up || p.bot) ? 0 : PRIZE)]); c.check(); } finally { bar.stop(); first.close(); } } d = first.d; }
  else { const got = await c.ask({ w: 'pad', to: [p], ms: PRIZE, p: choice(ids), ok: (_, d) => d >= 0 && d < ids.length, bot: () => ({ after: 1200 + Math.random() * 1200, d: Math.floor(Math.random() * ids.length) }) }); if (got.has(p)) d = got.get(p).d; }
  if (d === null) d = Math.floor(Math.random() * ids.length);
  rows.forEach((r, i) => { r.dataset.s = i === d ? 'on' : 'off'; }); c.sfx('right', { vol: 0.7 }); chose(c, p, ids[d]); act(tv, p, side ? 'cheer' : 'chosen', 'happy', { row: d }); if (side) { tv.tell(p, PRIZES[ids[d]].name); if (w.set.mark) w.set.mark(w.actor(p), 'good'); } await c.wait(1500); return ids[d];
}

// ---------- there and back ----------
/** names over heads that follow them; returns off() */
export function nameTags(tv, c, players, shown) {
  const box = el('div.fill'), tags = players.map((p) => [p, el('div.nametag', { style: { '--c': p.color, '--k': p.ink } }, token(p), p.name)]); box.append(...tags.map((x) => x[1])); tv.stage.append(box); if (!tv.world.on) return () => box.remove();
  const off = c.raf((dt) => { const row = []; for (const [p, n] of tags) { const a = tv.world.actor(p); if (!a) continue; const q = a.peak(0.5); n._y = !(n._y > 130) || q.y < n._y ? q.y : n._y + (q.y - n._y) * (1 - Math.exp(-3 * (dt || 0.016))); q.y = n._y; /* up at once, down slowly */ n._w = n._w || n.offsetWidth; row.push({ n, x: q.x, y: Math.max(20, q.y - 60), far: a.root.position.distanceTo(tv.world.camera.position) }); n._on = q.y > 130 && a.root.visible && !(shown && !shown(p)); }
    // whoever stands in front covers more than half of the other name: then only the one in front is to be read
    for (const a of row) for (const b of row) if (b.far > a.far + 0.25 && a.n._on && Math.abs(a.y - b.y) < 56 && (a.n._w + b.n._w) / 2 - Math.abs(a.x - b.x) > Math.min(a.n._w, b.n._w) * 0.5) b.n._on = false; for (const o of row) o.n.classList.toggle('on', o.n._on);
    // side by side, never one over another
    const all = row.slice(); row.splice(0, row.length, ...all.filter((o) => o.n._on).sort((a, b) => a.x - b.x)); for (let k = 0; k < 6; k++) for (let i = 1; i < row.length; i++) { const a = row[i - 1], b = row[i], d = (a.n._w + b.n._w) / 2 + 8 - (b.x - a.x); if (d > 0 && Math.abs(a.y - b.y) < 62) { a.x -= d / 2; b.x += d / 2; } }
    for (const o of all) o.n.style.transform = `translate(${Math.round(o.x - o.n._w / 2)}px,${Math.round(o.y)}px)`; }); return () => { off(); box.remove(); };
}
/** what the air sounds like where a game is played */
const AIR = { hornets: 'hollow', heist: 'store', creep: 'night', shove: 'water', paint: 'day', chase: 'ravine', vines: 'water' };
let trip = Math.floor(Math.random() * 3);
/** the round's name and emblem on the studio's big screen. Returns it, or null */
export const onScreen = (w, c, o) => { const s = bigScreen(w); if (!s) return null; s.show(o); const off = c.raf((dt) => { s.update(dt); if (!s.root.visible) off(); }); return s; };
/** Words laid exactly over the big screen: a long lens from the back of the hall holds the whole screen, and everybody stands below it, uncovered. → a .board for the words; without a screen it simply sits on the left */
const HALL = { pos: [0, 3.05, 12], look: [0, 2.72, 0], fov: 16.6 };
export function onBoard(tv, c, node, view = HALL) {
  const w = tv.world, s = w.name === 'studio' ? bigScreen(w) : null; if (!s) return node; const b = s.b, d = view.pos[2] - b.center[2], f = 540 / Math.tan(view.fov * Math.PI / 360), tilt = Math.atan2(view.pos[1] - view.look[1], view.pos[2] - view.look[2]), y = (h) => 540 - f * Math.tan(Math.atan2(h - view.pos[1], d) + tilt), wide = b.width / d * f, top = y(b.center[1] + b.height / 2), end = y(b.center[1] - b.height / 2);
  w.shot(view, 0); s.blank(); const off = c.raf((dt) => { s.update(dt); if (!s.root.visible) off(); }); node.classList.add('screen'); Object.assign(node.style, { left: Math.round(960 - wide / 2 + 44) + 'px', width: Math.round(wide - 88) + 'px', top: Math.round(top) + 'px', height: Math.round(end - top) + 'px' }); return node;
}
/** words in one to three rows of about the same length, as large as the room allows: → [rows, px] */
function setIn(g, text, room, most) {
  const font = (px) => { g.font = `800 ${px}px Archivo`; if ('fontStretch' in g) g.fontStretch = 'expanded'; }, words = text.split(' '), had = {}; font(100); const wide = (l) => Math.max(...l.map((t) => had[t] || (had[t] = g.measureText(t).width))), cut = (from, n) => { if (n === 1) return [words.slice(from).join(' ')]; let best = null; for (let k = from + 1; k <= words.length - n + 1; k++) { const l = [words.slice(from, k).join(' '), ...cut(k, n - 1)]; if (!best || wide(l) < wide(best)) best = l; } return best; };
  let got = null; for (let n = 1; n <= Math.min(most.length, words.length); n++) { const rows = cut(0, n), px = Math.min(most[n - 1], Math.floor(room / wide(rows) * 100)); if (!got || px > got[1] * 1.12) got = [rows, px]; } font(got[1]); return got;
}
/**
 * The big screen beside the host while he reads something out. cat: whose emblem (a subject or a round); words: what it says, when it is not the subject's name: the answer, or a whole prompt; small: the line under it.
 * full: nothing hangs in front of the screen, so all of it is used; otherwise only the part that shows below a question. Without cat: the quiet picture again
 */
export function subject(w, cat, small, words, full) {
  const s = bigScreen(w); if (!s) return; if (!cat) { s.blank(); return; } s.show({ high: true }); const g = s.c.getContext('2d'), W = s.c.width, H = s.c.height, mid = full ? 0.615 : 0.775; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; drawEmblem(g, cat, W * 0.5, H * (full ? 0.315 : 0.555), 170);
  const [rows, px] = setIn(g, String(words || CATS[cat] || cat), W * (full ? 0.7 : 0.68), full ? [120, 104, 86] : [116, 80]), step = px * 1.06; let y = H * mid - (rows.length - 1) * step / 2 + px * 0.36; g.fillStyle = '#f4f0e8'; for (const t of rows) { g.fillText(t, W * 0.5, y); y += step; }
  if (small) { g.fillStyle = '#dcb978'; g.font = '600 46px Archivo'; if ('fontStretch' in g) g.fontStretch = 'normal'; g.fillText(small, W * 0.5, Math.max(y - step + 72, H * (full ? 0.84 : 0.895))); } s.tx.needsUpdate = true; s.full();
}
/** the question itself, all over the big screen, while the host reads it: the largest words in the picture. cat: its subject, small above it, with small behind (which question it is) */
export function posed(w, cat, q, small) {
  const s = bigScreen(w); if (!s) return; s.show({ high: true }); const g = s.c.getContext('2d'), W = s.c.width, H = s.c.height, X = W * 0.482, label = [CATS[cat] || '', small].filter(Boolean).join('  ·  '); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = '600 50px Archivo'; if ('fontStretch' in g) g.fontStretch = 'normal'; const half = g.measureText(label).width / 2, sign = cat ? 74 : 0; g.fillStyle = '#e3bf82'; if (label) g.fillText(label, X + sign / 2 + 8, H * 0.268); if (sign) drawEmblem(g, cat, X - half - 14, H * 0.248, 82);
  const [rows, px] = setIn(g, String(q), W * 0.735, [116, 106, 96, 82, 70]), step = px * 1.1; let y = H * 0.625 - (rows.length - 1) * step / 2 + px * 0.36; g.fillStyle = '#fbf7ee'; for (const t of rows) { g.fillText(t, X, y); y += step; } s.tx.needsUpdate = true; s.full();
}
const announce = (w, c, r, small) => onScreen(w, c, { name: r.name, emblem: emblemOf(r), small });
/** the host at the lens, the big screen beside them: the set knows where */
const atHost = (w) => { const s = w.set && w.set.host && w.set.shots.host; return s && { pos: s.pos.slice(), look: s.look.slice(), fov: s.fov }; };
/** the contestants, low and from the side; back: how far the move starts from it */
export const crew = (w, back = 0) => { const s = shotOf(w, 'podiums'), n = Math.min(5, w.actors.size || 5), k = Math.max(0.84, (n * 1.15 + 1.45) / 7.2) /* fewer people: nearer */, x = (5 - n) * 0.16; return { pos: [s.pos[0] + 1.1 * back + x, s.pos[1] - 0.12 * back, s.pos[2] - 0.5 * back], look: [s.look[0] - 0.2 * back + x, s.look[1], s.look[2]], fov: s.fov * k + 3 * back }; };
/** the gate's opening is dressed only while it is used */
const dress = (w, on) => { const set = w.sets.studio, m = set && set.gate && mouth(w); if (!m) return; if (m.parent !== set.root) set.root.add(m); m.visible = on; };
/** at the gate the camera stands low behind everybody, so the way out is large and nobody is cut off */
const GATE = { pos: [0, 1.75, 1.6], look: [0, 2.15, -9.6], fov: 38 };
const WHILE = 1500, READ = 1700, TOGETHER = 9000; // ms: the leaves have been shut for so long; so long the sign hangs at least; and what is fetched behind them may take so long altogether
/** leaves close over the picture, the other place is put up behind them, and the passage opens on it. ready(): everything is there, nothing is seen yet */
async function through(tv, c, set, way, ready, holdFor, build, id, sign) {
  const w = tv.world, P = w.on ? await passage(w) : null, veil = tv.doors, live = () => c.game.players.filter((p) => !p.gone), run = c.audio.flight(set); let moved = false; // what the way sounds like, held for as long as it takes
  const swap = async () => { if (moved) return; moved = true; tv.root.dataset.skin = set; tv.pods.classList.add('moving'); if (c.audio.place) c.audio.place(set === 'studio' ? 'studio' : AIR[id] || 'day'); if (id && c.audio.preload) c.audio.preload('cue-' + id); /* the music of the scene that opens the round */ tv.seats(live()); await w.use(set); tv.faces.want(set, live(), 60); tv._send(true); if (build) await build(); if (w.on) await w.ahead.warm(w.scene, w.scene, [], true); };
  let up = 0, board = null; const hang = () => { up = performance.now(); board = sign(); tv.overlay.replaceChildren(board); tv.overlay.hidden = false; tv.pods.hidden = false; }, down = () => { if (!board) return; const b = board; board = null; b.classList.add('off'); setTimeout(() => { if (b.parentNode === tv.overlay) { b.remove(); if (!tv.overlay.firstChild) tv.overlay.hidden = true; } }, 420); }; let soon = 0; // it takes a while: the sign of the game comes down in front of the leaves, with everybody's name under it
  try {
    if (P) { P.look(way); P.prime = 0; w.film = P; await P.close(640); } else { veil.hidden = false; void veil.offsetWidth; veil.classList.add('shut'); await c.wait(420); }
    c.check(); tv.stage.replaceChildren(); tv.overlay.hidden = true; const t0 = performance.now(), least = c.wait(P ? 850 : 200); least.catch(() => {}); if (sign) soon = setTimeout(hang, WHILE); share(TOGETHER); await swap(); if (holdFor) await Promise.race([holdFor, new Promise((r) => setTimeout(r, Math.max(0, t0 + TOGETHER - performance.now())))]); await least; clearTimeout(soon); if (up) await c.wait(Math.max(0, up + READ - performance.now())); /* nobody can read a sign that is gone at once */ c.check(); down(); w.way = Math.round(performance.now() - t0);
    ready(); run.open(); if (P) { P.prime = 3; await c.wait(120); await P.open(1050); } else { veil.classList.remove('shut'); await c.wait(300); }
  } finally { clearTimeout(soon); down(); run.stop(); await swap(); share(0); if (w.film === P) w.film = null; veil.classList.remove('shut'); setTimeout(() => { if (!veil.classList.contains('shut')) veil.hidden = true; }, 450); setTimeout(() => tv.pods.classList.remove('moving'), 700); }
}
/** Nobody starts a scene from the height of their score: it may follow the scores at once (before the finale there is no wheel), and once a scene has the people to itself they would stay up there while their desks go down */
const level = (w) => { const s = w.name === 'studio' && w.set; if (!s || !s.lifted) return; const up = [...w.actors.values()].filter((a) => s.lifted(a) > 0); if (!up.length) return; for (const a of up) s.raise(a, 0, 0); w.line(); };
/** From the studio into the jungle: the gate opens, everybody runs for it, the camera follows through the leaves, and out of the light drops everybody's monkey, in the same order, with the same name. */
export async function away(tv, c, x, i, n) {
  const w = tv.world, r = x.round, known = tv._seen.has(r.key || r.id), way = WAYS[trip++ % WAYS.length], ps = c.players; let skit = null; /* the scene that opens the game */ tv.clearMarks(); tv.stage.replaceChildren(); tv.where('way'); level(w); music(c, ['tojungle', 'sting']); c.look('Into the jungle');
  if (w.name !== 'jungle') {
    const set = w.set, placed = stand(w, 'gate', ps); if (w.on && set) {
      if (placed) { tv.pods.hidden = true; if (set.focus) set.focus('gate'); const big = announce(w, c, r, sortName(x)); if (big) c.sfx('reveal', { vol: 0.6 }); arrive(w, GATE, known ? 1300 : 1600, { back: 0.6, up: 0.25, side: 0 }); await c.wait(known ? 1000 : 1350); dress(w, true); if (set.gate) { const g0 = c.t(), o = c.raf(() => { const k = Math.min(1, (c.t() - g0) / 900); set.gate(k * k * (3 - 2 * k)); if (big) big.part(k * k * (3 - 2 * k)); if (k >= 1) o(); }); } sfx(c, ['gate', 'drumroll'], { dur: 0.8, vol: 0.5 }); await c.wait(420); } else { w.shot('wide', 500); await c.wait(300); }
      ps.forEach((p, k) => { const a = w.actor(p); if (!a) return; const q = a.root.position, to = placed ? V(q.x * 0.45, 0, -11.5) : V(q.x * 0.5, 0, q.z - 4.5); c.wait(k * 70).then(() => { a.play('run', { speed: 1.2 }).face('happy'); a.go(to, 1300, { ry: Math.PI, ease: 'in' }); }, () => {}); }); const g = shotOf(w, 'gate'); if (placed && g.through) w.fly(line3(GATE, { ...g.through, pos: [0, 2.6, -11.5] }), 2300, (k) => k * k); await c.wait(620);
    }
    await through(tv, c, 'jungle', way, () => {
      tv.pods.hidden = !!skit; dress(w, false); if (skit) { skit.set(); return; }
      if (!w.on) return; const s = (w.hall && w.hall.shot) || shotOf(w, 'wide'), side = way.roll < 0 ? -1 : 1; w.busyLine = true; // slow and wide over the place it is played in, the monkeys small in it
      w.shot({ pos: [s.pos[0] + side * 3.2, s.pos[1] + 1.8, s.pos[2] + 2.4], look: [s.look[0] + side * 0.8, s.look[1], s.look[2]], fov: s.fov }, 0); travel(w, { pos: s.pos, look: s.look, fov: s.fov }, { ms: 3900, style: 'dolly' });
      ps.forEach((p, k) => { const a = w.actor(p); if (!a) return; const to = waiting(k, ps.length); a.root.scale.setScalar(1.3); a.put(to.clone().add(V(side * 2.5, 9, -1)), 0).play('fall').face('happy'); c.wait(520 + k * 120).then(() => { a.go(to, 460, { ease: 'in' }).then(() => { a.play('idle'); c.sfx('step', { player: p.look, vol: 0.7 }); }); }, () => {}); });
    }, w.coming, () => hall(w, r.id).then(async () => { skit = await sketch(w, c, r.id, ps, { short: again(c, r.id) }); }), r.id, () => el('div.caption3', el('small', `${i === n - 1 ? 'Final round' : `Round ${i + 1} of ${n}`}  ·  ${sortName(x)}`), el('h1', { className: r.name.length > 15 ? 'long' : '' }, r.name), rule(r) ? el('p', rule(r)) : null));
  } else w.shot('wide', 0);
  const off = nameTags(tv, c, ps, skit && skit.named); try { if (skit) await Promise.race([skit.play(), c.wait(12000)]); c.line(`intro_${r.id}`, {}, { wait: false, bare: true }); /* the box says the rule, he says what he thinks of it, and is done before the sign with Ready comes */ await title(tv, c, x, i, n, skit ? 2000 : known ? 2200 : 3000); await c.landed(4200); } finally { off(); }
}
/** And back with the result: the winner's monkey goes first, and the same player's contestant comes out of the gate celebrating. on: called as the leaves close, if something follows that can begin on the way; then his words are not waited for either */
export async function home(tv, c, won, r, on) {
  const w = tv.world, way = WAYS[(trip + 1) % WAYS.length], p = won[0] || null; c.game.host.ahead(['fromjungle']); tv.where('way'); c.look('Back to the studio'); music(c, ['tostudio', 'sting']); if (w.on && w.name === 'jungle' && !(w.hall && w.hall.keep)) { if (p) { tv.close(p, 0); act(tv, p, 'cheer', 'happy'); tv.stage.replaceChildren(el('div.fill', card(p, won.length > 1 ? `Shared: ${r.name}` : `Winner: ${r.name}`))); c.sfx('cheer', { vol: 0.6 }); await c.wait(1300); const a = w.actor(p); a.play('run', { speed: 1.2 }); a.go(a.root.position.clone().add(V(1.2, 0, 4.5)), 900, { ry: 0.25, ease: 'in' }); await c.wait(420); } else { w.shot('wide', 0); await c.wait(500); } }
  if (on) on(); const mess0 = gags.due('arrive'), talks = !mess0 && (!!on || Math.random() > 0.4); // or a card says it (if there is time to read one), or something goes wrong
  await through(tv, c, 'studio', way, () => {
    if (talks) c.line('fromjungle', {}, { wait: false }); /* he is heard before he is seen: by the time they are through the gate he has said it */ if (!w.on) return; const ps = c.players.slice().sort((x, y) => won.includes(y) - won.includes(x)), order = [2, 1, 3, 0, 4], list = []; ps.forEach((x, k) => { list[order[k]] = x; }); const l = list.filter(Boolean), set = w.set, placed = stand(w, 'gate', l); if (set.gate) { set.gate(1); dress(w, true); }
    if (placed) { w.shot({ ...GATE, pos: [0.5, 1.6, 0.5] }, 0); w.fly(line3({ ...GATE, pos: [0.5, 1.6, 0.5] }, { pos: [-0.2, 1.55, -0.3], look: [0, 1.75, -9.6], fov: 38 }), 2600); l.forEach((x) => { const a = w.actor(x); if (!a) return; const q = a.root.position.clone(), first = won.includes(x); a.put(V(q.x * 0.5, 0, -10.5), 0).play('run').face('happy'); a.go(V(q.x, 0, first ? -5.6 : -6.6), first ? 1300 : 1700, { ry: 0, ease: 'out' }).then(() => a.play(first ? 'cheer' : l.indexOf(x) % 2 ? 'sad' : 'clap').face(first ? 'happy' : l.indexOf(x) % 2 ? 'sad' : 'idle')); }); } else { w.shot('wide', 0); for (const x of l) act(tv, x, won.includes(x) ? 'cheer' : 'idle', 'happy'); }
  });
  w.cue('cheer'); c.sfx('applause'); for (const x of won) c.fx(x, 'win'); const off = nameTags(tv, c, won.length ? won : []); const mess = mess0 ? gags.run('arrive', c) : null; if (mess) mess.catch(() => {}); else if (!talks && !gags.lone('arrive', c, 1)) c.line('fromjungle', {}, { wait: false }); try { await c.wait(1300); await mess; await c.landed(on ? 700 : undefined); } finally { off(); if (w.set && w.set.gate) w.set.gate(0); dress(w, false); }
}

// ---------- before a round ----------
/** name and one line of rules. The whole of it the first time, shorter once this room has seen it */
export async function title(tv, c, x, i, n, ms, known) {
  const r = x.round, seen = known === undefined ? tv.seen(r.key || r.id) : known; tv.where('title'); tv.overlay.hidden = false; tv.pods.hidden = false;
  tv.overlay.replaceChildren(el('div.scrim'), el('div.caption3', el('small', `${i === n - 1 ? 'Final round' : `Round ${i + 1} of ${n}`}  ·  ${sortName(x)}`), el('h1', { className: r.name.length > 15 ? 'long' : '' }, r.name), el('div.rule'), rule(r) ? el('p', rule(r)) : null, x.final ? el('p.extra-line', 'The last game counts double.') : r.how && r.how[1] ? el('p.extra-line', r.how[1]) : null));
  c.view('look', (p) => ({ text: r.name, skip: seen && c.game.vip === p })); sfx(c, ['roundin'], {}); try { await c.wait(ms || (seen ? 2600 : 3800)); } finally { tv.overlay.hidden = true; tv.where('free'); }
}
/** A studio round. The host at the camera with the round's name on the big screen behind, then the contestants from low down, then to where it is played */
export async function intro(tv, c, x, i, n) {
  const w = tv.world, r = x.round, spot = HOME[r.id] || 'podiums', seen = tv.seen(r.key || r.id); tv.clearMarks(); tv.stage.replaceChildren(); if (w.name !== 'studio') await through(tv, c, 'studio', WAYS[trip++ % 3], () => w.shot('wide', 0)); await w.busy; c.check(); level(w); if (await scene(tv, c, x, i, n, { crew, atHost, seen })) return; /* every round has a scene of its own: moods.js */ music(c, ['roundintro', 'sting'], { then: 'quiet' }); w.cue('applause');
  const host = w.on && atHost(w), line = () => c.line(r.id === 'subject' ? 'intro_subject' : `intro_${r.id}`, {}, { wait: false, bare: !!rule(r) }); /* the box says the rule already: his line is for the ear only */ if (!host) { line(); await title(tv, c, x, i, n, 0, seen); await c.landed(3600); return; }
  const small = i === n - 1 ? (n > 1 ? 'Final round' : '') : `Round ${i + 1} of ${n}`, big = announce(w, c, r, small), text = rule(r), H = w.set.host; tv.where('title'); tv.pods.hidden = true; if (w.set.focus) w.set.focus(); const from = { ...host, pos: [host.pos[0], host.pos[1], host.pos[2] + 0.35], look: [host.look[0], host.look[1], host.look[2] + 0.35] }; const stays = w.cam.pos.distanceTo(V(...host.pos)) < 0.3; /* he has just welcomed everybody: same picture, only the screen beside him changes */ if (!stays) { w.shot(from, 0); w.fly(line3(from, host), 2600); /* between the podiums and the host: travel() would go round them */ } H.play('idle').face('happy');
  tv.overlay.hidden = false; tv.overlay.replaceChildren(el('div.lower', /* the screen behind him says which round it is */ big ? null : el('small', small || sortName(x)), big ? null : el('b', r.name), text ? el('p', text) : null, r.how && r.how[1] ? el('p.more', r.how[1]) : null)); c.view('look', (p) => ({ text: r.name, skip: seen && c.game.vip === p })); sfx(c, ['roundin'], {}); line();
  try {
    await c.wait(seen ? 1500 : 3000); const mess = r.id === 'finale' ? 'finale' : 'intro'; if (gags.due(mess)) { await c.landed(2600); tv.overlay.hidden = true; await gags.run(mess, c); } tv.overlay.hidden = true; if (big && spot === 'podiums') big.blank(); /* no half words between the contestants' heads */ if (spot !== 'podiums') { stand(w, spot, c.players); const s = shotOf(w, spot); w.shot({ pos: [s.pos[0] - 1.8, s.pos[1] - 0.9, s.pos[2] + 0.6], look: s.look, fov: s.fov + 2 }, 0); } if (r.id === 'finale') w.cue('spot');
    if (spot !== 'podiums') travel(w, spot, { ms: 1600, style: 'dolly' }); else { if (w.set.focus) w.set.focus(spot); drift(w, crew(w, 1.3), crew(w), 2300); } await c.wait(seen ? 900 : 1500); await c.landed(3600); /* not a word of his under the sign with Ready */
  } finally { if (big) big.full(); H.play('idle'); tv.overlay.hidden = true; tv.pods.hidden = false; tv.where('free'); }
}

// ---------- who the host is talking to ----------
/**
 * o: { to: 'one' | 'all' | 'self' | 'crew', p, by: speaker's name } when a line starts, null when it ends. Safe at any time and in any place:
 * one = a soft light and a name tag on that player, their plate lifts, their phone glows, the caption carries their sign. In the studio, while nothing is being asked, the camera also cuts to them (not under a question board: his words and the board would lie over faces); in the jungle it never moves.
 * all, self, crew = the host at the camera, under the same conditions. While a question or a game input is open only the caption says who is meant.
 */
export function address(tv, c, o) {
  const w = tv.world, was = tv._address; tv._address = null; if (was) { was.off(); if (was.cam && !w.pan && w.name === 'studio' && w.cam.pos.distanceTo(was.there) < 0.05) w.shot(was.cam, 0); }
  const p = o && o.to === 'one' ? o.p : null; tv.spokenTo(p, o && o.by); if (!o || tv.staged /* a gag has the camera: host/gags.js */) return; const at = tv.root.dataset.at, asking = [...c.handles].some((h) => h.open), studio = tv.root.dataset.skin === 'studio', s = { off() {} }, board = !!tv.root.dataset.mode; /* a round with a prop of its own in front of the desks: the camera stays, the caption carries the name */ tv._address = s;
  if (asking || (o.to === 'one' && (!p || p.gone))) return;
  if (tv.root.dataset.shot === 'close') { /* the round cuts the picture itself (rounds/_quiz.js); only when he speaks to everybody it goes to him */ if (p) { c.fx(p, 'spoken'); if (tv.onto) tv.onto(p); /* the scores: whoever he speaks to is the picture */ } else { const h = w.on && studio && !w.busyLine /* people moved about on the floor: he isn't at his place */ && atHost(w); if (h) { const go = () => { if (tv._address !== s || tv.root.dataset.shot !== 'close' || w.busyLine) return; w.shot(h, 0); if (tv.beside) tv.beside(); tv.beside = null; }, more = 1200 - w.stood; if (more > 50 && more < 1200) c.wait(more).then(go, () => {}); /* the face before him has only just come: nobody sees a picture that is gone at once. He begins to speak meanwhile */ else go(); } } return; }
  if (p && board) { if (p.pod) p.pod.classList.add('spoken'); c.fx(p, 'spoken'); s.off = () => { if (p.pod) p.pod.classList.remove('spoken'); }; return; }
  if (p) {
    const glow = el('div.lit'), tag = el('div.nametag', { style: { '--c': p.color, '--k': p.ink } }, token(p), p.name), box = el('div.callout', glow, tag); tv.root.append(box); const lane = [...tv.stage.querySelectorAll('.lane')].find((n) => n._p === p), lifted = [p.pod, lane].filter(Boolean); lifted.forEach((n) => n.classList.add('spoken')); c.fx(p, 'spoken');
    let wide = 0, high; const off = w.on ? c.raf((dt) => { const a = w.actor(p); if (!a) return; if (s.cam && s.x !== a.root.position.x && s.until > c.t() && !w.pan) near(a); const q = a.top(0.35), f = w.project(a.root.position.clone()), h = Math.max(120, f.y - q.y); wide = wide || tag.offsetWidth; const y = a.peak(0.35).y; high = high === undefined || y < high ? y : high + (y - high) * (1 - Math.exp(-3 * (dt || 0.016))); tag.style.transform = `translate(${Math.round(q.x - wide / 2)}px,${Math.round(Math.max(130, high - 56))}px)`; tag.classList.add('on'); glow.style.transform = `translate(${Math.round(q.x - 300)}px,${Math.round(q.y + h * 0.5 - 300)}px) scale(${(h / 420).toFixed(3)})`; }) : () => {};
    s.off = () => { off(); box.remove(); lifted.forEach((n) => n.classList.remove('spoken')); };
  }
  if (!w.on || !studio || board || w.name !== 'studio' || w.busyLine || at !== 'free' || tv.root.dataset.ready /* the sign is up: the picture belongs to it, see tv/ready.js */) return; const host = p ? null : atHost(w); if (!p && !host) return;
  if (host && w.cam.pos.distanceTo(V(...host.pos)) < 0.3) return; /* it is his picture already */ const now = w.pan ? w.pan.b : w.cam, sign = p && bigScreen(w); s.cam = { pos: now.pos.toArray(), look: now.look.toArray(), fov: now.fov }; s.until = c.t() + 600; if (p) { if (sign && !sign.root.visible) { sign.blank(); /* no half words behind them */ const was = s.off; s.off = () => { was(); sign.off(); }; } near(w.actor(p)); } else { w.shot(host, 0); s.there = w.cam.pos.clone(); }
  /* whole people only, their names above his words */ function near(a) { if (directed(w)) closeOn(w, p, 0, 90, 480); else tv.close(p, 0); s.x = a && a.root.position.x; s.there = w.cam.pos.clone(); }
}
