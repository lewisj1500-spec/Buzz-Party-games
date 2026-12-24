// Before every game: the same three parts as on the TV (Aim, What to do, Scoring) and one big button. Once pressed it stays pressed.
// p: { name, aim, do, score, hands: what briefOf() in src/content/briefs.js gives, side: the game is played sideways (then this is laid out sideways already), s: 'ask' | 'on', miss: names still missing, go: '' | 'Start without Sam' }
// Sends 'press' 'ready', and 'press' 'go' for starting without the others.
import { el } from '../../shared/util.js';
import { hands, shrink } from '../../shared/hands.js';
import { parts } from '../../shared/brief.js';
import { key } from '../feel.js';

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.6l5.2 5.400L20 6.600" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', upright = matchMedia('(orientation: portrait)');
const list = (l) => (l.length < 2 ? l.join('') : l.length > 3 ? `${l.length} others` : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);

export function mount(box, p, api) {
  const root = document.getElementById('phone'); let props = p, live = true, mine = false, last = '';
  const lie = () => { if (live && p.side) { root.dataset.stick = '1'; root.dataset.turn = '1'; fit(true); } }; if (p.side) { root.dataset.stick = '1'; root.dataset.turn = '1'; setTimeout(lie, 20); } // the stick that was there before clears up after itself a moment later
  const H = hands(p.hands, { look: api.me.look }), name = el('h2.rp-name', p.name), part = parts(p), pic = el('div.rp-pic', H.node), top = el('div.rp-top', part.aim, pic, part.todo, part.score), turn = p.side ? el('div.rp-turn', el('i'), el('b', 'Turn your phone sideways')) : null;
  const note = el('p.rp-note', { role: 'status', ariaLive: 'polite' }), slot = el('div.rp-slot'), foot = el('div.rp-foot', slot, note), node = el('div.rp', name, top, foot); box.append(node); if (turn) root.append(turn);
  const press = () => { if (mine || props.s === 'on' || api.view.paused) return; mine = true; api.buzz('tap'); api.blip('turn'); api.send('press', 'ready'); paint(); }; // seen at once, long before the TV has answered
  const btn = key('.rp-btn', { onclick: press }, el('span', 'Ready')), done = el('div.rp-done', el('i', { html: TICK }), el('span', 'You’re ready')), go = key('.quiet.rp-go', { onclick: () => { api.buzz('tap'); api.send('press', 'go'); } }, el('span'));
  slot.append(btn, done); foot.append(go);
  function paint() {
    const on = mine || props.s === 'on'; node.dataset.s = on ? 'on' : 'ask'; btn.hidden = on; done.hidden = !on; go.hidden = !(on && props.go); if (props.go) go.firstChild.textContent = props.go;
    const l = props.miss || []; note.textContent = on && !props.go ? (l.length ? `Waiting for ${list(l)}` : 'Here we go') : ''; fit(true);
  }
  function fit(force) { const k = innerWidth + 'x' + innerHeight + (node.dataset.s || ''); if (!force && k === last) return; last = k; const flat = root.clientWidth > root.clientHeight || p.side; shrink(name, flat ? 30 : 40, 20);
    const row = part.score.querySelector('.br-cells'), aims = [...part.aim.querySelectorAll('p')], over = (z) => top.scrollHeight > top.clientHeight + 1 || (row && row.scrollWidth > row.clientWidth + 1) || (z > 17 && aims.some((n) => n.offsetHeight > z * 1.6)) /* the aim on one line each, as long as that can be read */, size = (max, min) => { let z = max; do top.style.fontSize = z + 'px'; while (over(z) && (z -= .5) >= min); return z >= min; };
    delete node.dataset.bare; if (!size(p.side ? 21 : 25, p.side ? 12 : 15.5) && !p.side) { node.dataset.bare = '1'; size(20, 12); } // one size for all three parts. If they get too small beside the picture, the words are worth more than the picture
    const inner = (n, t, max, min) => { let s = max; do t.style.fontSize = s + 'px'; while ((t.scrollWidth > n.clientWidth - 16 || t.offsetHeight > n.clientHeight - 4 || n.scrollWidth > n.clientWidth + 5) && --s > min); }; if (!go.hidden) inner(go, go.firstChild, 20, 15); if (!done.hidden) inner(done, done.lastChild, 31, 17); shrink(note, 18, 13); }
  /** held upright, and the game wants it sideways: a short word about it, over everything, until it is turned or read */
  let cue = 0; const hint = () => { if (!turn) return; clearTimeout(cue); turn.hidden = !upright.matches; if (!turn.hidden) cue = setTimeout(() => { turn.hidden = true; }, 2600); };
  const again = () => { hint(); fit(); }; addEventListener('resize', again); hint(); paint(); if (document.fonts && document.fonts.load) document.fonts.load('900 40px Gabarito').then(() => live && fit(true), () => 0);
  const keys = (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; if (e.target.closest && e.target.closest('button,label,input')) return; e.preventDefault(); if (!e.repeat) press(); }; addEventListener('keydown', keys);
  H.loop((ms) => new Promise((ok, no) => setTimeout(() => (live ? ok() : no(new Error('gone'))), ms))).catch(() => {});
  return { update: (q) => { props = q; paint(); }, destroy() { live = false; clearTimeout(cue); removeEventListener('resize', again); removeEventListener('keydown', keys); if (turn) turn.remove(); if (p.side) { root.dataset.stick = ''; root.dataset.turn = ''; } } };
}
