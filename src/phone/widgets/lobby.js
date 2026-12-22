import { el, store } from '../../shared/util.js';
import { PLAYER_LOOKS, MAX_PLAYERS } from '../../shared/brand.js';
import { characterSvg } from '../../shared/characters.js';
import { key, sound } from '../feel.js';
// Waiting room: pick your character. The lead player also sets the show up and starts it.
export function mount(box, p, api) {
  const draw = (p, v) => {
    v = v || api.view; const s = p.settings, old = box.querySelector('.waiting'), at = old ? old.scrollTop : 0, taken = p.taken || [];
    const seg = (k, label, opts) => el('fieldset.seg', el('legend', label), opts.map(([val, t]) => key('', { ariaPressed: String(s[k] === val), onclick: () => { api.buzz('tick'); api.cmd('set', { k, v: val }); } }, t)));
    const w = el('div.waiting', el('h2', 'Pick your character'),
      el('div.looks', PLAYER_LOOKS.map((l, i) => key('', { ariaLabel: l.name, title: l.name, disabled: i !== v.me.look && taken.includes(i), ariaPressed: String(i === v.me.look), style: { '--c': l.color, '--k': l.ink }, onclick: () => { api.buzz('tap'); api.blip('tap'); if (i === v.me.look) { api.cmd('react', 0); return; } store.set('look', i); api.cmd('look', i); } }, el('span.ball', { html: characterSvg(i, { mood: i === v.me.look ? 'happy' : 'idle' }) }), el('small', l.name), i === v.me.look ? el('em.on', '✓') : null))),
      el('div.vip', el('fieldset.seg', el('legend', 'Sounds on this phone'), [[true, 'On'], [false, 'Off']].map(([val, t]) => key('', { ariaPressed: String(sound.on === val), onclick: () => { api.buzz('tick'); sound.set(val); draw(p, v); } }, t)))),
      v.vip ? el('div.vip',
        seg('mode', 'Show type', [['mix', 'Full mix'], ['quiz', 'Quiz only'], ['jungle', 'Jungle party']]),
        seg('length', 'Show length', [['quick', 'Quick'], ['standard', 'Standard'], ['long', 'Long']]),
        seg('level', 'Questions', [['easy', 'Easy'], ['mixed', 'Pub quiz'], ['hard', 'Fiendish']]),
        seg('voice', 'Host voice', [[true, 'On'], [false, 'Off']]),
        el('div.row', taken.length < MAX_PLAYERS ? key('.quiet', { onclick: () => { api.buzz('tick'); api.cmd('bot'); } }, 'Add a robot') : null, p.bots ? key('.quiet', { onclick: () => { api.buzz('tick'); api.cmd('unbot'); } }, 'Remove one') : null),
        el('div.start', key('.big', { onclick: () => { api.buzz('tap'); api.blip('tap'); api.cmd('start'); } }, 'Start the show'))) : el('p.note', { style: { marginTop: '18px' } }, `${p.vipName || 'The first player'} starts the show when everyone’s in.`));
    box.replaceChildren(w); w.scrollTop = at;
  };
  draw(p); return { update: draw };
}
