// Before every game: the same as on the TV in short, and one big button. Once pressed it stays pressed.
// p: { name, do: [lines], end, hands, side: the game is played sideways (then this is laid out sideways already), s: 'ask' | 'on', miss: names still missing, go: '' | 'Start without Sam' }
// Sends 'press' 'ready', and 'press' 'go' for starting without the others.
import { el } from '../../shared/util.js';
import { hands, shrink } from '../../shared/hands.js';
import { key } from '../feel.js';

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.6l5.2 5.400L20 6.600" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', upright = matchMedia('(orientation: portrait)');
const list = (l) => (l.length < 2 ? l.join('') : l.length > 3 ? `${l.length} others` : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);

export function mount(box, p, api) {
  const root = document.getElementById('phone'); let props = p, live = true, mine = false, size = '';
  const lie = () => { if (live && p.side) { root.dataset.stick = '1'; root.dataset.turn = '1'; fit(true); } }; if (p.side) { root.dataset.stick = '1'; root.dataset.turn = '1'; setTimeout(lie, 20); } // the stick that was there before clears up after itself a moment later
  const H = hands(p.hands, { look: api.me.look }), name = el('h2.rp-name', p.name), say = el('div.rp-do', p.do.map((t) => el('p', t)), p.end ? el('p.rp-end', p.end) : null), pic = el('div.rp-pic', H.node), turn = p.side ? el('div.rp-turn', el('i'), el('b', 'Turn your phone sideways')) : null;
  const note = el('p.rp-note', { role: 'status', ariaLive: 'polite' }), slot = el('div.rp-slot'), foot = el('div.rp-foot', slot, note), node = el('div.rp', name, el('div.rp-top', pic, say), foot); box.append(node); if (turn) root.append(turn);
  const press = () => { if (mine || props.s === 'on' || api.view.paused) return; mine = true; api.buzz('tap'); api.blip('turn'); api.send('press', 'ready'); paint(); }; // seen at once, long before the TV has answered
  const btn = key('.rp-btn', { onclick: press }, el('span', 'Ready')), done = el('div.rp-done', el('i', { html: TICK }), el('span', 'You’re ready')), go = key('.quiet.rp-go', { onclick: () => { api.buzz('tap'); api.send('press', 'go'); } }, el('span'));
  slot.append(btn, done); foot.append(go);
  function paint() {
    const on = mine || props.s === 'on'; node.dataset.s = on ? 'on' : 'ask'; btn.hidden = on; done.hidden = !on; go.hidden = !(on && props.go); if (props.go) go.firstChild.textContent = props.go;
    const l = props.miss || []; note.textContent = on && !props.go ? (l.length ? `Waiting for ${list(l)}` : 'Here we go') : ''; fit(true);
  }
  function fit(force) { const k = innerWidth + 'x' + innerHeight + (node.dataset.s || ''); if (!force && k === size) return; size = k; const flat = root.clientWidth > root.clientHeight || p.side; shrink(name, flat ? 30 : 40, 20);
    if (getComputedStyle(say.parentNode).flexDirection === 'column') { H.node.style.fontSize = '4px'; let z = 29; const lines = [...say.children]; do say.style.fontSize = z + 'px'; while (lines.some((n) => n.offsetHeight > z * 1.6) && --z > 21); /* every idea on one line */ shrink(say, z, 17); H.node.style.fontSize = Math.max(4, Math.min(9.6, (say.parentNode.clientHeight - say.offsetHeight - 26) / 38.6)) + 'px'; } else { H.node.style.fontSize = ''; shrink(say, flat ? (Math.min(root.clientWidth, root.clientHeight) > 356 ? 33 : 27) : 28, 15); }
    const inner = (n, t, max, min) => { let s = max; do t.style.fontSize = s + 'px'; while ((t.scrollWidth > n.clientWidth - 16 || t.offsetHeight > n.clientHeight - 4 || n.scrollWidth > n.clientWidth + 5) && --s > min); }; if (!go.hidden) inner(go, go.firstChild, 20, 12); if (!done.hidden) inner(done, done.lastChild, 31, 17); shrink(note, 18, 12); }
  /** held upright, and the game wants it sideways: a short word about it, over everything, until it is turned or read */
  let cue = 0; const hint = () => { if (!turn) return; clearTimeout(cue); turn.hidden = !upright.matches; if (!turn.hidden) cue = setTimeout(() => { turn.hidden = true; }, 2600); };
  const again = () => { hint(); fit(); }; addEventListener('resize', again); hint(); paint(); if (document.fonts && document.fonts.load) document.fonts.load('900 40px Gabarito').then(() => live && fit(true), () => 0);
  const keys = (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; if (e.target.closest && e.target.closest('button,label,input')) return; e.preventDefault(); if (!e.repeat) press(); }; addEventListener('keydown', keys);
  H.loop((ms) => new Promise((ok, no) => setTimeout(() => (live ? ok() : no(new Error('gone'))), ms))).catch(() => {});
  return { update: (q) => { props = q; paint(); }, destroy() { live = false; clearTimeout(cue); removeEventListener('resize', again); removeEventListener('keydown', keys); if (turn) turn.remove(); if (p.side) { root.dataset.stick = ''; root.dataset.turn = ''; } } };
}
