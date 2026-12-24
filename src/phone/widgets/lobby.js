import { el, store } from '../../shared/util.js';
import { PLAYER_LOOKS, MAX_PLAYERS, OFFER, faceFile } from '../../shared/brand.js';
import { key, sound } from '../feel.js';
// The waiting room (css/phone-lobby.css). First page: who you are and your colour. Second: you wait; the lead player sets the show up and starts it.
// Two people may be the same character (a face somebody has already wears their name), a colour belongs to one person only.
let step = store.get('who', null) === null || store.get('look', null) === null ? 0 : 1; // whoever has played before is ready at once
const root = document.getElementById('phone'), pic = (kind, who, look) => el('img', { className: 'lb-' + kind, src: faceFile(kind, who, look), alt: '', decoding: 'sync', draggable: false });
/** the two hosts to choose from, and what that means */
const VIC = [['clean', 'Clean', 'Too much coffee, no swearing'], ['dirty', 'Dirty', 'Rude, bored, and drunker every round']], vicOf = (s) => VIC.find((x) => x[0] === s.vic) || VIC[0];
const pair = (who, look) => [pic('people', who, look), pic('tribe', who, look)];

export function mount(box, p, api) {
  let mine = null, was = ''; // mine: what was just tapped, shown until the TV confirms it
  const draw = (p, v) => {
    v = v || api.view; const s = p.settings, taken = p.taken || [], me = Object.assign({ who: v.me.who, look: v.me.look }, mine), again = () => draw(p, v);
    const now = JSON.stringify([p, me, v.vip, step, sound.on]); if (now === was && box.firstChild) return; was = now; // nothing new: leave the page alone, a finger may be on it
    const tap = (f) => () => { api.buzz('tap'); api.blip('tap'); f(); }, tick = (f) => () => { api.buzz('tick'); f(); }, go = (n) => tap(() => { step = n; again(); });
    const old = box.querySelector('.lb'), at = old && old._step === step ? old.scrollTop : 0;
    let w; root.dataset.room = step ? 'wait' : 'pick';
    if (!step) {
      const row = (i) => tap(() => { store.set('who', i); if (i === me.who) return; mine = Object.assign({}, mine, { who: i }); api.cmd('who', i); again(); }), hue = (i) => tap(() => { store.set('look', i); if (i === me.look) return; mine = Object.assign({}, mine, { look: i }); api.cmd('look', i); again(); });
      const has = (p.cast || []).filter((x) => x[2] !== v.me.look), face = (i, n) => { const by = has.filter((x) => x[0] === i), l = by.length && PLAYER_LOOKS[by[0][2]]; // by: who else is this one
        return key('.lb-face' + (l ? '.had' : ''), { ariaLabel: `Character ${n + 1}` + (l ? ', also ' + by.map((x) => x[1]).join(' and ') : ''), ariaPressed: String(i === me.who), onclick: row(i), style: l ? { '--c': l.color, '--k': l.ink } : {} }, el('i', pic('people', i, me.look)), l ? el('small', el('b', by[0][1]), by.length > 1 ? '+' + (by.length - 1) : null) : null); };
      w = el('div.lb.pick' + (OFFER.length > 8 ? '.many' : ''), { style: { '--mine': PLAYER_LOOKS[me.look].color, '--ink': PLAYER_LOOKS[me.look].ink } }, el('h2', 'Who are you tonight?'), el('div.lb-stage', ...pair(me.who, me.look)), el('div.lb-plate', 'In the studio, and in the jungle'),
        el('h3', 'Character'), el('div.lb-row.lb-cast', OFFER.map(face)),
        el('h3', 'Colour'), el('div.lb-row', PLAYER_LOOKS.map((l, i) => { const gone = i !== me.look && taken.includes(i), by = gone ? (p.has || [])[i] || 'Taken' : l.name; return key('.lb-hue', { ariaLabel: gone ? `${l.name}, taken by ${by}` : l.name, disabled: gone, ariaPressed: String(i === me.look), style: { '--c': l.color }, onclick: hue(i) }, el('i'), el('small' + (by.length > 8 ? '.long' : ''), by)); })),
        key('.big', { onclick: tap(() => { store.set('who', me.who); store.set('look', me.look); step = 1; again(); }) }, 'Ready'));
    } else {
      const seg = (label, on, opts, set) => el('div.lb-set', { role: 'group', ariaLabel: label }, el('span', label), opts.map(([val, t]) => key('.lb-opt', { ariaPressed: String(on === val), onclick: tick(() => set(val)) }, t))), show = (k, label, opts) => seg(label, s[k], opts, (val) => api.cmd('set', { k, v: val }));
      const ears = seg('Phone sounds', sound.on, [[true, 'On'], [false, 'Off']], (val) => { sound.set(val); again(); }), full = taken.length >= MAX_PLAYERS;
      const you = el('div.lb-you', key('.lb-card', { ariaLabel: 'Wave on the TV', onclick: tap(() => api.cmd('react', 0)) }, ...pair(me.who, me.look)), key('.lb-btn', { onclick: go(0) }, 'Change character or colour'));
      const vic = seg('Vic', vicOf(s)[0], VIC, (val) => api.cmd('set', { k: 'vic', v: val })); vic.classList.add('lb-vic'); vic.append(el('small', vicOf(s)[2]));
      w = v.vip ? el('div.lb.lead', you,
        show('mode', 'Show', [['mix', 'Full mix'], ['quiz', 'Quiz'], ['jungle', 'Jungle']]), vic, show('length', 'Length', [['quick', 'Quick'], ['standard', 'Standard'], ['long', 'Long']]), show('level', 'Questions', [['easy', 'Easy'], ['mixed', 'Pub quiz'], ['hard', 'Fiendish']]),
        el('div.lb-two', show('voice', 'Host voice', [[true, 'On'], [false, 'Off']]), ears),
        el('div.lb-two', el('div.lb-set', { role: 'group', ariaLabel: 'Robots' }, el('span', 'Robots'), key('.lb-opt.lb-pm', { ariaLabel: 'One robot fewer', disabled: !p.bots, onclick: tick(() => api.cmd('unbot')) }, '−'), el('b', String(p.bots || 0)), key('.lb-opt.lb-pm', { ariaLabel: 'Add a robot', disabled: full, onclick: tick(() => api.cmd('bot')) }, '+')),
          key('.lb-btn.lb-lag', { onclick: tick(() => api.cmd('sync')) }, 'TV timing', el('small', typeof p.lag === 'number' ? 'Checked' : '14-second check'))),
        key('.big', { onclick: tap(() => api.cmd('start')) }, 'Start the show'))
        : el('div.lb.wait', el('h2', 'You’re in'), you, ears, el('p.note', `${p.vipName || 'The first player'} starts the show when everyone’s in.${s.vic === 'dirty' ? ' Tonight’s Vic is the dirty one: rude, bored, and drunker every round.' : ''}`));
    }
    w._step = step; box.replaceChildren(w); w.scrollTop = at;
  };
  draw(p); return { update: (p, v) => { mine = null; draw(p, v); }, destroy() { root.dataset.room = ''; } };
}
