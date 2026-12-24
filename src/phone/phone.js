// Phone page. It draws whatever single "view" the TV asks for; widgets live one per file in ./widgets/.
import { el, store, cleanName, now } from '../shared/util.js';
import { ClientSession, clientId } from '../net/session.js';
import { connectPhone } from '../net/connect.js';
import { PLAYER_LOOKS } from '../shared/brand.js';
import { installPrint, favicon } from '../shared/print.js';
import { portrait } from './handset.js';
import { dress } from './skin.js';
import { buzz, blip, unlockAudio, moment, burn, snuff } from './feel.js';

const root = document.getElementById('phone');
installPrint(); favicon();
const top = el('header.top'), main = el('main.main'), hold = el('div.hold', { hidden: true }), cover = el('div.cover', { hidden: true });
let ses = null, cur = null, last = null, me = null, code = '', mounting = 0;
const loaded = {}, WIDGETS = ['ready', 'look', 'pad', 'spin', 'stick', 'pick', 'type', 'end', 'lobby']; let early = false;
/** all of them while there is time: then nobody waits for a page in the middle of a game, and a new version that goes online during a show cannot get between its parts (the TV does the same, tv/whole.js) */
async function whole() { if (early) return; early = true; for (const w of WIDGETS) { await new Promise((r) => setTimeout(r, 150)); if (!loaded[w]) await import(`./widgets/${w}.js`).then((m) => { loaded[w] = loaded[w] || m; }, () => {}); } }

export function parseCode() { const h = location.hash.slice(1).split('.'); return { code: (h[0] || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), key: h[1] || '' }; }

function joinScreen(msg) {
  root.dataset.stick = root.dataset.solo = '';
  const known = parseCode(); root.dataset.two = known.code ? '' : 1; const name = store.get('name', '');
  const nameIn = el('input.field', { id: 'name', value: name, maxLength: 12, placeholder: 'Your name', autocomplete: 'off', autocapitalize: 'words', enterKeyHint: 'go', spellcheck: false });
  const codeIn = known.code ? null : el('input.field.code', { id: 'code', maxLength: 6, placeholder: 'Code on the TV', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, value: store.get('code', '') });
  const err = el('p.err', { role: 'alert' }, msg || '');
  const go = (e) => {
    e.preventDefault(); const n = cleanName(nameIn.value); const c = known.code || codeIn.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!n) { err.textContent = 'Type your name first.'; nameIn.focus(); return; }
    if (c.length < 4) { err.textContent = 'The code is on the TV screen.'; codeIn && codeIn.focus(); return; }
    unlockAudio(); store.set('name', n); if (codeIn) store.set('code', c); start(c, known.key, n);
  };
  root.replaceChildren(el('form.join' + (codeIn ? '.two' : ''), { onsubmit: go }, el('h1.logo', 'Kerfuffle!'), codeIn && el('label', el('span', 'Room code'), codeIn), el('label', el('span', 'Your name'), nameIn), err, el('button.big', { type: 'submit' }, 'Join the game')));
}

function start(c, key, name) {
  code = c; root.replaceChildren(top, main, hold, cover); setCover('Finding the TV…');
  ses = new ClientSession(clientId(c), { name, look: store.get('look', null), who: store.get('who', null) }, {
    view: onView,
    patch: (m) => { if (cur && last && m.vid === last.vid && cur.patch) cur.patch(m.p); },
    fx: (m) => { if (m.k === 'face') { portrait(m.look, m.img); return; } if (m.k === 'fuse') burn(root, m.ms, m.from, m.to); else { snuff(); moment(root, m.k); } },
    status: (s) => { if (s === 'up') setCover(null); else setCover('Reconnecting…'); },
    refused: (why) => { ses.nets.forEach((n) => n.close()); ses = null; cur = last = null; joinScreen({ full: 'This game is full (5 players).', removed: 'You left the game. Join again any time.', version: 'The TV has a newer version. Refresh this page.' }[why] || 'Could not join.'); },
  });
  window.__ses = ses;
  connectPhone(ses, { code: c, key, status: (t) => { if (ses && ses.state !== 'up') setCover(t); } });
  keepAwake();
}
let lost = 0;
function setCover(t) {
  clearTimeout(lost); if (t) lost = setTimeout(() => { // never leave anybody staring at a dead end
    cover.hidden = false; cover.replaceChildren(el('div', me ? 'Lost the TV' : 'Can’t find that TV'), el('p', `Is the game still open on the TV? You are looking for ${code}, and a new TV page has a new code.`),
      el('button.big', { type: 'button', onclick: () => location.reload() }, 'Try again'), el('button.big.quiet', { type: 'button', onclick: () => { history.replaceState(null, '', location.pathname); location.reload(); } }, 'Type a different code'));
  }, 14000);
  cover.hidden = !t; if (!t) { cover.replaceChildren(); return; }
  cover.replaceChildren(el('div.searching', el('i')), el('div', t), el('p', me ? 'Your seat and score are safe.' : 'Keep the TV page open and stay on the same Wi-Fi if you can.'));
}
const ICON = { pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z" fill="currentColor"/></svg>', play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2l16 10L5 22z" fill="currentColor"/></svg>' };

async function onView(v) {
  me = v.me; root.style.setProperty('--me', PLAYER_LOOKS[me.look].color); root.style.setProperty('--me-ink', PLAYER_LOOKS[me.look].ink);
  top.hidden = false; top.replaceChildren(el('b', me.name), v.phase === 'lobby' ? '' : el('span.score', me.score.toLocaleString('en-GB')), v.vip && v.phase === 'show' ? el('button.menu', { type: 'button', onclick: menu, ariaLabel: 'Game controls', html: v.paused ? ICON.play : ICON.pause }) : '');
  root.dataset.paused = v.paused ? 1 : ''; root.dataset.wild = v.wild ? 1 : ''; /* in the jungle everybody is a monkey, whichever way up the phone is */
  hold.hidden = !(v.paused && v.phase === 'show'); if (!hold.hidden) hold.replaceChildren(el('b', 'Paused'), v.vip ? el('button.big', { type: 'button', onclick: () => ses.cmd('pause') }, 'Carry on') : el('p', 'The show is waiting. Look at the TV.'));
  dress(me);
  const same = last && last.w === v.w && last.vid === v.vid && cur; last = v;
  if (same && cur.update) { cur.update(v.p, v); return; }
  if (same && !cur.update && v.w !== 'look') return;
  const turn = ++mounting;
  let mod; try { mod = loaded[v.w] || (loaded[v.w] = await import(`./widgets/${v.w}.js`)); } catch (e) { console.error(e); delete loaded[v.w]; mod = await import('./widgets/look.js'); }
  if (turn !== mounting) return; // a newer view arrived while loading
  if (cur && cur.destroy) cur.destroy(); root.dataset.solo = root.dataset.lay = ''; // the layout belongs to the handset: whatever comes without it starts clean
  const box = el('div.widget.w-' + v.w); main.replaceChildren(box);
  setTimeout(whole, 1500); const vid = v.vid;
  cur = mod.mount(box, v.p, {
    /** send one reliable input: kind + data */
    send: (k, d) => { if (last.vid === vid && !last.paused) ses.input(vid, k, d); },
    /** send a lossy sample (at most ~25 a second) */
    fast: (d) => { const t = now(); if (last.vid === vid && t - (box._f || 0) > 38) { box._f = t; ses.fast(vid, d); } },
    cmd: (c, a) => ses.cmd(c, a), buzz, blip, get me() { return me; }, get view() { return last; }, hostNow: () => ses.hostNow(),
  }) || {};
}
/** the lead player's menu. One thing stands out, the pause; what ends something for everybody asks once more */
function menu() {
  const close = () => sheet.remove(), cmd = (c) => () => { ses.cmd(c); close(); }, twice = (t, sure, c) => { const n = el('button.big.quiet', { type: 'button', onclick: () => { if (n.dataset.sure) { cmd(c)(); return; } n.dataset.sure = 1; n.classList.remove('quiet'); n.textContent = sure; } }, t); return n; };
  const sheet = el('div.sheet', { onclick: (e) => e.target === sheet && close() }, el('div', el('button.big', { type: 'button', onclick: cmd('pause') }, last.paused ? 'Carry on' : 'Pause'), twice('Skip this round', 'Tap again to skip it', 'skip'), twice('End the game', 'Tap again: ends it for everybody', 'quit'), el('button.back', { type: 'button', onclick: close }, 'Back to the game')));
  root.append(sheet);
}
let lock; async function keepAwake() { try { lock = await navigator.wakeLock.request('screen'); } catch { /* needs https; the player just taps to wake */ } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ses) keepAwake(); });
addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
const auto = new URLSearchParams(location.search).get('auto');
dress(); if (auto && parseCode().code) start(parseCode().code, parseCode().key, auto); else joinScreen();
