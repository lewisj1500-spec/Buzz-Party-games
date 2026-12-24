// The test page: the real TV page and the real phone page side by side in one browser, started on whichever single round you pick.
import { el, store } from '../shared/util.js';
import { PLAYER_LOOKS } from '../shared/brand.js';
import { characterSvg } from '../shared/characters.js';
import { SCRIPTS, banksOf, linesOf, crewOf, beatOf, bare } from '../content/lines.js';
import { OPENINGS } from '../content/openings.js';
import { VOICED } from '../content/voiced-vic.js';
import { PACES, secondsOf, paceOf } from '../shared/pace.js';

const $ = (id) => document.getElementById(id), tv = $('tv'), ph = $('ph'), list = $('list'), over = $('over');
const NEW = [['paint', 'Paint Job', 'Everywhere you walk turns your colour. Throw paint bombs. Least floor goes out.'], ['shove', 'Off You Go', 'Walk up to somebody and shove them in the water. The floor gets smaller.'], ['hornets', 'Pass It On', 'Touch somebody to give them the hornets\u2019 nest before it bursts.'], ['heist', 'Banana Bandits', 'Carry bananas home, tackle the others, rob their nests.'], ['creep', 'Let It Lie', 'Creep past the cat for the fruit. It wakes up: stand still.'], ['chase', 'Run For It', 'Sprint from the boulder. Buzzer jumps the logs. Leave the beehives alone.']];
const PRACTICE = [['stroll', 'A Stroll', 'Try the sideways phone: thumb on the left to walk, the button to shove. Not a game yet.']];
const OLD = [['vines', 'Look Out Below', 'Hit the runner on the log with your fruit and take over. Longest on the log wins.'], ['bridge', 'Wobbly Bridges', 'Jump off before the fullest bridge snaps.'], ['timber', 'Topple', 'Knock out the bottom block that matches.'], ['summit', 'Summit Scramble', 'Climb with your colours, hold on in the wind.'], ['swan', 'Abandon Raft', 'Jump last without sinking.'], ['yak', 'Yak Spa', 'Scrub, and freeze when the yak looks.'], ['photo', 'Say Cheese', 'Dance, and hold still for the flash.'], ['quickdraw', 'Pardon Me', 'Buzz when the Duchess burps.'], ['baby', 'Hold the Baby', 'Throw it on before it pops.'], ['sandwich', 'Feed the Flytrap', 'Copy the order.'], ['butler', 'High Tea', 'Press the corner where the toucan lands.'], ['zap', 'Bad Hair Day', 'Buzz first, pick a victim.'], ['windows', 'Something Moved', 'Spot what changed.']];
const QUIZ = [['topfive', 'High Five', 'Take turns to type one of the five answers on the board.'], ['obscure', 'Deep End', 'Type an answer that nobody else would think of.'], ['hunted', 'Outfoxed', 'One player runs, the others hunt together.'], ['bluff', 'Tall Tales', 'Type a lie, then spot the truth.'], ['dare', 'Big Talk', 'Promise how many you can name, then do it.'], ['warmup', 'Warm-Up', 'Everybody answers, faster is worth more.'], ['dibs', 'Dibs!', 'First to buzz gets the question.'], ['stampede', 'Stampede', 'Wrong or slowest gets flattened.'], ['fingers', 'Sticky Fingers', 'Buzz right, then rob somebody.'], ['pies', 'Just Desserts', 'First right answer throws a pie.'], ['pudding', 'Hot Pudding', 'Wrong or slowest gets the pudding.'], ['inline', 'In Order', 'Put four things in order.'], ['nearenough', 'Near Enough', 'Stop the pointer at your number.'], ['heights', 'Head Room', 'Right answers bounce the others up.'], ['tune', 'Tune In', 'Name that tune.'], ['brass', 'All In', 'Stake points in secret.'], ['finale', 'The Last Lift', 'Everyone sinks, right answers lift you.']];
const opt = { bots: 3, skill: 'mid', level: 'mixed', time: 'normal', ...store.get('testopts', {}) }, SKILL = { low: 0.2, mid: 0.5, high: 0.85 }; let now = null, turn = 0, look = store.get('look', 0) || 0, tab = 'new';
let kept = ''; try { kept = sessionStorage.getItem('testcode') || ''; } catch { /* private window */ } const q0 = new URLSearchParams(location.search), extra = q0.get('relay') ? '&relay=' + encodeURIComponent(q0.get('relay')) : '', slow = ['gfx', 'res'].map((k) => (q0.get(k) ? `&${k}=${encodeURIComponent(q0.get(k))}` : '')).join('');
const code = kept || 'T' + Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join(''), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T = () => tv.contentWindow, G = () => T().game, until = async (f, ms = 60000) => { for (const end = Date.now() + ms; Date.now() < end;) { let v = false; try { v = f(); } catch { /* still loading */ } if (v) return v; await sleep(60); } throw new Error('took too long'); };

try { sessionStorage.setItem('testcode', code); } catch { /* fine */ } // a refresh keeps the room, so a real phone slides straight back in
let mineCid = null; const guest = () => { try { return G().players.find((p) => !p.bot && p.up && p.cid !== mineCid); } catch { return null; } };

// ---------- the two frames ----------
const ready = (async () => {
  tv.src = `index.html?net=page&tv&code=${code}${extra}${slow}`; await until(() => G() && G().tv.join && T().rounds.length);
  T().rounds.push(toy('toy-studio', 'Studio', 'quiz'), toy('toy-jungle', 'Jungle', 'mini')); G().settings.voice = true; G().settings.mode = 'mix';
  await here(); if (document.body.dataset.view === 'menu') G().audio.pause(true);
  ph.addEventListener('load', () => { wire(ph.contentWindow); sideways(); }); sideways(); for (const w of [window, T(), ph.contentWindow]) wire(w); drawJoin();
})(); ready.catch((e) => console.error(e));
function wire(w) {
  w.addEventListener('keydown', (e) => keys(e, 'pointerdown'), true); w.addEventListener('keyup', (e) => keys(e, 'pointerup'), true);
  for (const ev of ['pointerup', 'touchend', 'click']) w.addEventListener(ev, () => { if (document.body.dataset.view === 'play') G().audio.unlock(); }, true); // sound needs a real press, and the TV itself is never pressed here
}
async function here() { ph.src = 'about:blank'; await sleep(30); ph.src = `play.html?net=page&p=test&auto=You#${code}`; const me = await until(() => G().players.find((p) => p.name.startsWith('You') && !p.bot && p.up)); mineCid = me.cid; remote(); }
/** a real phone joined: it takes over, and the drawn controller steps aside */
let was; function remote() { const g = guest(), k = g ? g.name : ''; if (k === was) return; was = k; document.body.classList.toggle('remote', !!g); if (g) { const me = G().byCid(mineCid); if (me && !me.gone) G().remove(me); } drawJoin(); }
setInterval(() => { try { if (mineCid) remote(); } catch { /* loading */ } }, 500);
function drawJoin() { const box = $('join'), j = G() && G().tv.join; if (!box || !j) return; const g = guest(); box.replaceChildren(el('div.qr', { html: j.qr }), el('div', el('h2', g ? `${g.name} is connected` : 'Use your real phone'), el('p', g ? 'Pick a game below. It starts on this screen and your phone is the controller.' : 'Point the camera at this square, or open ' + j.url + ' on the phone and type'), g ? el('button.go.alt', { type: 'button', onclick: () => { G().remove(g); mineCid = null; was = undefined; here(); } }, 'Use the controller on this page') : el('strong', code))); }
/** no game at all: every button makes your character do its thing */
function toy(id, name, kind) { return { id, name, kind, min: 1, secs: 60, shown: true, toy: true, how: [], async play(c) { const act = ['Wave', 'Jump', 'Dance', 'Laugh']; c.world.shot('wide', 0); const h = c.open({ w: 'pad', p: { multi: true, dome: { label: 'Press!' }, bars: act.map((text) => ({ text })) }, input: (p, k, d) => k === 'press' && setTimeout(() => c.world.toy(p, d), 0), bot: async (p, emit, wait) => { for (;;) { await wait(1500 + Math.random() * 5000); emit('press', Math.floor(Math.random() * 4)); } } }); try { for (;;) await c.wait(1000); } finally { h.close(); } } }; }
/** walking games: the controller on this page lies on its side. On a phone that is itself on its side it becomes see-through and lies over the TV picture */
const stickOn = () => { try { const n = ph.contentDocument.getElementById('phone'); return !!n && n.dataset.stick === '1'; } catch { return false; } }, wide = matchMedia('(orientation: landscape) and (max-height: 500px)');
let watch = null; function sideways() { const doc = ph.contentDocument, n = doc && doc.getElementById('phone'); if (watch) watch.disconnect(); if (!n) return; watch = new MutationObserver(glass); watch.observe(n, { attributes: true, attributeFilter: ['data-stick'] }); glass(); }
function glass() { const on = stickOn() && wide.matches; document.body.classList.toggle('glass', on); try { ph.contentDocument.documentElement.classList.toggle('glass', on); } catch { /* not loaded */ } if (stickOn()) document.body.classList.add('side'); $('keys').textContent = document.body.classList.contains('side') ? 'On a computer: arrow keys or W A S D to walk, Space for the button.' : 'On a computer: Space is the buzzer, 1 to 4 are the coloured bars.'; }
function side(id) { const r = T() && T().rounds && T().rounds.find((x) => x.id === id); document.body.classList.toggle('side', !!(r && r.side)); glass(); }
if (wide.addEventListener) wide.addEventListener('change', glass);
function keys(e, type) {
  if (document.body.dataset.view !== 'play' || e.target.tagName === 'INPUT') return; // somebody is typing an answer
  const go = ph.contentDocument.querySelector('.rp-btn:not([hidden])'); if (go && (e.key === ' ' || e.key === 'Enter') && !(e.key === 'Enter' && e.target.tagName === 'BUTTON')) { e.preventDefault(); e.stopPropagation(); if (type === 'pointerdown' && !e.repeat) go.click(); return; } // before every game: ready
  if (stickOn()) { const w = ph.contentWindow; if (e.view === w || e.key === 'Enter' || (e.key === ' ' && e.target.tagName === 'BUTTON' && type === 'pointerdown' && e.target.id !== 'again')) return; if (/^(Arrow|[wasd ]$)/i.test(e.key)) { e.preventDefault(); w.document.dispatchEvent(new w.KeyboardEvent(e.type, { key: e.key, bubbles: true, repeat: e.repeat, view: w })); } return; }
  const id = e.key === ' ' || e.key === 'Enter' ? 'dome' : '1234'.indexOf(e.key) >= 0 ? +e.key - 1 : null; if (id === null) return; if (e.key === 'Enter' && e.target.tagName === 'BUTTON') return;
  e.preventDefault(); e.stopPropagation(); if (e.repeat) return; const w = ph.contentWindow, b = w.document.querySelector(id === 'dome' ? '.dome' : '.bar.b' + id); if (b) b.dispatchEvent(new w.PointerEvent(type, { bubbles: true, pointerId: 77 }));
}
async function toLobby() { const g = G(); if (g.phase !== 'lobby') { g.control('quit'); await until(() => g.phase === 'lobby', 15000); } return g; }
async function start(id, name) {
  const mine = ++turn; now = { id, name }; document.body.dataset.view = 'play'; $('play').removeAttribute('aria-hidden'); $('now').textContent = name; side(id); $('pause').textContent = 'Pause'; stopLine(); show('Getting ready…');
  try { G().audio.unlock(); G().audio.pause(false); } catch { /* sound comes with the next press */ }
  try {
    await ready; side(id); const g = await toLobby(); if (mine !== turn) return; g.audio.unlock(); g.audio.pause(false);
    const me = g.byCid(mineCid); if (me && !me.gone && me.look !== look) { const thief = g.players.find((p) => p.bot && p.look === look); if (thief) g.remove(thief); g._cmd(me.cid, 'look', look); }
    const need = Math.max(opt.bots, (T().rounds.find((r) => r.id === id).min || 1) - 1), bots = () => g.players.filter((p) => p.bot); while (bots().length > need) g._removeBot(); while (bots().length < need) g.addBot(); for (const b of bots()) b.skill = Math.min(0.95, SKILL[opt.skill] + Math.random() * 0.12);
    g.settings.level = opt.level; g.settings.time = paceOf(opt.time); g.params.set('round', id); await sleep(80); if (mine !== turn) return; g.control('start'); show('');
    await until(() => mine !== turn || g.phase === 'end' || (g.ctx && g.ctx.round.id === 'podium'), 1e9); if (mine === turn && !id.startsWith('toy')) finished();
  } catch (e) { if (mine === turn) { console.error(e); show('That did not start. Press Start again.'); } }
}
function show(t) { over.hidden = !t; over.replaceChildren(el('p', t || '')); }
function finished() { const all = [...NEW, ...PRACTICE, ...OLD, ...QUIZ], i = all.findIndex((x) => x[0] === now.id), nx = all[(i + 1) % all.length]; over.hidden = false; over.replaceChildren(el('button', { type: 'button', onclick: () => start(now.id, now.name) }, 'Play it again'), el('button', { type: 'button', onclick: () => start(nx[0], nx[1]) }, 'Next: ' + nx[1])); }
async function menu() { turn++; document.body.dataset.view = 'menu'; $('play').setAttribute('aria-hidden', 'true'); show(''); try { G().audio.pause(true); const t = turn; await toLobby(); if (t === turn) G().audio.pause(true); } catch { /* not loaded yet */ } }
$('back').onclick = menu; $('again').onclick = () => now && start(now.id, now.name); $('pause').onclick = () => { const g = G(); if (g.phase !== 'show') return; g.control('pause'); $('pause').textContent = g.clock.paused ? 'Carry on' : 'Pause'; };

// ---------- the menu ----------
let voice = null, lit = null; function stopLine() { if (voice) voice.pause(); voice = null; if (lit) lit.classList.remove('on'); lit = null; }
function say(src, b) { const same = lit === b; stopLine(); if (same) return; voice = new Audio(src); lit = b; b.classList.add('on'); voice.onended = stopLine; voice.play().catch(() => stopLine()); }
const line = (text, src) => { const b = el('button.line', { type: 'button', disabled: !src, onclick: () => say(src, b) }, el('i'), el('b', text)); return b; };
const card = ([id, name, text], fresh) => el('button.game' + (fresh ? '.new' : ''), { type: 'button', onclick: () => start(id, name) }, el('i.pic', { style: { backgroundImage: `url(assets/test/${id}.jpg)` } }), el('b', name), el('span', text));
const choose = (label, k, l) => { const s = el('select', { onchange: () => { opt[k] = k === 'bots' ? +s.value : s.value; store.set('testopts', opt); } }, l.map(([v, t]) => el('option', { value: v, selected: String(opt[k]) === String(v) }, t))); return el('label', label, s); };
const WHEN = { open: 'Opening the show', join: 'Somebody joins', right: 'Right answer', wrong: 'Wrong answer', allright: 'Everybody right', allwrong: 'Everybody wrong', streak: 'On a streak', leader: 'Who is leading', last: 'Who is last', halfway: 'Half way', beforefinale: 'Before the finale', tie: 'A tie', winner: 'The winner', goodbye: 'Goodbye', minigood: 'Well played', minibad: 'Badly played', out: 'Knocked out', outwho: 'Knocked out, by name', lasttwo: 'Last two', sinking: 'Sinking', spare: 'Nobody goes out' };
const TABS = {
  new: ['Jungle games', () => { list.append(el('h2', 'The three new ones'), el('div.grid', NEW.map((g) => card(g, true))), el('h2', 'Practice'), el('div.grid', PRACTICE.map((g) => card(g))), el('h2', 'The earlier ones'), el('p.sub', 'These are waiting to be replaced or rebuilt, once you are happy with the three above.'), el('div.grid', OLD.map((g) => card(g)))); }],
  quiz: ['Quiz rounds', () => list.append(el('h2', 'Quiz rounds'), el('div.grid', QUIZ.map((g) => card(g))))],
  voice: ['Host’s voice', () => {
    const all = el('div'), of = (l, text) => line(text || bare(l.text), VOICED[l.id] ? `voice/vic/${l.id}.mp3` : ''), when = (v, st) => (v === 'clean' ? { 0: 'first half', 1: 'second half', '01': 'any time' } : { 1: 'sober', 2: 'drunk', 3: 'hammered', 12: 'sober or drunk', 23: 'drunk or hammered', 123: 'any time' })[st] || st;
    const show = (v) => { stopLine(); all.replaceChildren(el('div.pickvic', Object.keys(SCRIPTS).map((x) => el('button.go' + (x === v ? '' : '.alt'), { type: 'button', ariaPressed: String(x === v), onclick: () => show(x) }, x === 'clean' ? 'Clean Vic' : 'Dirty Vic'))), el('h2', 'The start of the show'), ...Object.entries(OPENINGS[v].openings).map(([, o]) => el('div.lines', o.filter((x) => typeof x !== 'string').map((b) => of(beatOf(v, b))))),
      el('h2', 'With the crew. Nobody hears them: they hold up cards'), el('div.lines', crewOf(v).flatMap((x) => x.beats.filter((b) => !b.sign).map((b) => { const i = x.beats.indexOf(b), c = x.beats[i - 1], d = x.beats[i + 1]; return of(b, `${c && c.sign ? '[' + c.sign + '] ' : ''}${b.text}${d && d.sign ? ' [' + d.sign + ']' : ''}`); }))),
      ...banksOf(v).flatMap((k) => { const g = [...NEW, ...OLD, ...QUIZ].find((x) => 'intro_' + x[0] === k); return [el('h2', WHEN[k] || (g ? 'Introducing ' + g[1] : k.replace(/_/g, ' '))), el('div.lines', linesOf(v, k).map((l) => of(l, `${bare(l.text)}  (${when(v, l.stages)})`)))]; })); };
    list.append(el('h2', 'Everything Vic says'), el('p.sub', 'Lines you can’t press are not recorded yet: the show has them as captions. In the show a player’s colour comes first.'), all); show('clean');
  }],
  cast: ['Characters and phone', () => {
    list.append(el('h2', 'Pick a character, then try the phone'), el('p.sub', 'No game, just the controller. The buzzer and the four bars each make your character do something different.'));
    const faces = el('div.faces'), draw = () => faces.replaceChildren(...PLAYER_LOOKS.map((l, i) => el('button', { type: 'button', ariaPressed: String(i === look), onclick: () => { look = i; store.set('look', i); draw(); } }, el('span.ball', { html: characterSvg(i, { mood: i === look ? 'happy' : 'idle' }) }), l.name))); draw();
    list.append(faces, el('button.go', { type: 'button', onclick: () => start('toy-jungle', 'Jungle') }, 'Try it in the jungle'), el('button.go.alt', { type: 'button', onclick: () => start('toy-studio', 'Studio') }, 'Try it in the studio'));
  }],
};
function open(k) {
  stopLine(); tab = k; list.replaceChildren(); $('tabs').replaceChildren(...Object.keys(TABS).map((x) => el('button', { type: 'button', role: 'tab', ariaSelected: String(x === k), onclick: () => open(x) }, TABS[x][0])));
  $('opts').hidden = k === 'voice'; $('opts').replaceChildren(choose('Robots', 'bots', [[0, 'None'], [1, '1'], [2, '2'], [3, '3'], [4, '4']]), choose('How good are they', 'skill', [['low', 'Hopeless'], ['mid', 'Decent'], ['high', 'Very good']]), k === 'quiz' ? choose('Questions', 'level', [['easy', 'Easy'], ['mixed', 'Pub quiz'], ['hard', 'Fiendish']]) : '', k === 'quiz' ? choose('Time to answer', 'time', Object.keys(PACES).map((id) => [id, `${PACES[id].name} (${secondsOf(id)} s)`])) : ''); TABS[k][1]();
}
open('new'); const want = new URLSearchParams(location.search).get('play'); if (want) { const g = [...NEW, ...PRACTICE, ...OLD, ...QUIZ].find((x) => x[0] === want); if (g) start(g[0], g[1]); }
window.__test = { start, menu, G, get now() { return now; } };
