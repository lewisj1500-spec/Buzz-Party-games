import { handset } from '../handset.js';
// The one control in the show: a dome and four bars. See "The handset" in docs/ROUND-API.md.
// p: {dome: false|{label}, bars: [null|{text, off?, tag?}, x4], note?, big?, picked?: [0-3|'dome'], multi?, hold?, locked?}
// Sends 'a' (0-3 or 'dome') once; with multi: 'press' every time; with hold: also 'release' {b, held}.
export function mount(box, p, api) {
  const draw = handset(box); let mine = null, props = p;
  const bar = (i) => (props.bars || [])[i], usable = (id) => (id === 'dome' ? !!props.dome : !!bar(id) && !bar(id).off);
  const press = (id) => {
    if (props.locked || !usable(id) || (!props.multi && (mine !== null || (props.picked && props.picked.length)))) { if (!props.multi) api.cmd('react', 'dome'); return false; }
    api.buzz('tap'); api.blip('tap'); api.send(props.multi ? 'press' : 'a', id);
    if (!props.multi) { mine = id; paint(); }
    return true;
  };
  const release = (id, ms) => { if (props.hold) { api.buzz('tick'); api.send('release', { b: id, held: Math.round(ms) }); } };
  const paint = () => {
    const picked = mine !== null ? [mine] : props.picked || [], one = !!props.locked && picked.length === 1, locked = (!props.multi && picked.length > 0) || one; // chosen, and that is all it says: never a tick before the answer is out
    const state = (id) => (picked.includes(id) ? 'picked' : !usable(id) ? (id !== 'dome' && bar(id) ? (locked ? 'dim' : 'off') : 'dark') : locked ? 'dim' : props.locked ? 'off' : 'lit');
    draw({
      look: api.me.look, q: api.view.q, t: api.view.t, paused: api.view.paused, press, release, hold: !!props.hold, solo: !!props.dome && ![0, 1, 2, 3].some((i) => bar(i)),
      sign: { text: props.note || (locked ? 'Locked in' : ''), big: props.big },
      dome: { s: state('dome'), label: props.dome ? props.dome.label || 'Buzz' : '' },
      bars: [0, 1, 2, 3].map((i) => { const b = bar(i), at = picked.indexOf(i); return { s: state(i), text: b ? b.text : '', tag: b && b.tag !== undefined ? b.tag : props.multi && !one && at >= 0 ? at + 1 : undefined }; }),
    });
  };
  paint();
  return {
    update: (q) => { props = q; if (q.picked || q.reset) mine = null; paint(); },
    patch: (q) => { props = { ...props, ...q }; if (q.picked || q.reset) mine = null; paint(); },
  };
}
