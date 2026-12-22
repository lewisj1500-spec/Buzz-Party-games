import { el, store } from '../../shared/util.js';
import { PLAYER_LOOKS } from '../../shared/brand.js';
// Waiting room, plus the lead player's show settings.
export function mount(box, p, api) {
  const draw = (p, v) => {
    v = v || api.view; const s = p.settings;
    const seg = (k, label, opts) => el('fieldset.seg', el('legend', label), opts.map(([val, t]) => el('button', { type: 'button', ariaPressed: String(s[k] === val), onclick: () => api.cmd('set', { k, v: val }) }, t)));
    box.replaceChildren(el('div.waiting', el('h2', 'You’re in!'),
      el('div.looks', PLAYER_LOOKS.map((l, i) => el('button', { type: 'button', ariaLabel: l.name, ariaPressed: String(i === v.me.look), style: { '--c': l.color }, onclick: () => { store.set('look', i); api.cmd('look', i); } }))),
      v.vip ? el('div.vip', seg('length', 'Show length', [['quick', 'Quick'], ['standard', 'Standard'], ['long', 'Long']]), seg('level', 'Questions', [['easy', 'Family'], ['mixed', 'Mixed'], ['hard', 'Tricky']]), seg('mode', 'Show type', [['mix', 'Full mix'], ['quiz', 'Quiz only'], ['jungle', 'Jungle party']]), seg('voice', 'Host voice', [[true, 'On'], [false, 'Off']]),
        el('div.row', el('button.quiet', { type: 'button', onclick: () => api.cmd('bot') }, 'Add a robot'), p.bots ? el('button.quiet', { type: 'button', onclick: () => api.cmd('unbot') }, 'Remove one') : null),
        el('button.big', { type: 'button', onclick: () => api.cmd('start') }, 'Start the show')) : el('p', `${p.vipName || 'The first player'} starts the show when everyone’s in.`)));
  };
  draw(p); return { update: draw };
}
