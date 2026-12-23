// The handset: one dome and four answer bars, on screen for the whole show and never moving.
// There is a single DOM instance; the pad, look and end widgets all borrow it, so switching view only changes what is lit.
import { el } from '../shared/util.js';
import { ANSWERS } from '../shared/brand.js';
import { characterSvg } from '../shared/characters.js';

let H = null, pic = null, drawn = null;
/** the TV sends a photograph of your character as they look right now (your animal in the jungle); '' = back to the drawing */
export function portrait(look, img) { if (H) H.mugged = ''; pic = img && /^data:image\/jpeg;base64,/.test(img) ? { look, img } : null; if (H) { H.face = ''; if (drawn) drawn(); } }
function build() {
  const sign = el('div.sign', { role: 'status', ariaLive: 'polite' });
  const label = el('b.dome-label'), mug = el('span.dome-face'), cap = el('span.dome-cap', mug, label);
  const dome = el('button.key.dome', { type: 'button' }, el('span.dome-ring'), el('span.dome-side'), cap);
  const bars = ANSWERS.map((s, i) => { const text = el('span.bar-text'), tag = el('em.bar-tag'); const b = el('button.key.bar.b' + i, { type: 'button' }, el('i.shape.' + s), text, tag); b._text = text; b._tag = tag; return b; });
  const node = el('div.set', sign, el('div.dome-well', dome), el('div.bars', bars));
  const all = [...bars, dome], down = new Map();
  H = { mug, node, sign, dome, cap, label, bars, all, down, on: null };
  // Every finger is followed by itself, so two thumbs can drum. While only the buzzer counts, the WHOLE screen is the buzzer: nobody looks at a phone while the TV is running.
  const fingers = new Map(), part = (id) => (id === 'dome' ? dome : bars[id]), left = (id) => [...fingers.values()].some((x) => x === id);
  const hit = (e) => {
    const t = e.target; if (!node.isConnected || (t.closest && t.closest('.top button,.sheet,.cover'))) return;
    let i = all.findIndex((b) => b.contains(t)); const id = H.solo ? 'dome' : i < 0 ? null : i === 4 ? 'dome' : i; if (id === null) return; e.preventDefault();
    if (down.has(id) && H.on && H.on.hold) { fingers.set(e.pointerId, id); return; } // a second finger while holding changes nothing
    if (!H.on || !H.on.press(id, e)) return; fingers.set(e.pointerId, id); const b = part(id); down.set(id, performance.now()); b.classList.remove('is-down'); void b.offsetWidth; b.classList.add('is-down');
    if (H.node.animate) H.node.animate([{ transform: 'translateY(7px)' }, { transform: 'translateY(-2px)', offset: 0.6 }, { transform: 'none' }], { duration: 130, easing: 'ease-out' });
  };
  const lift = (e) => { const id = fingers.get(e.pointerId); if (id === undefined) return; fingers.delete(e.pointerId); if (left(id) || !down.has(id)) return; const ms = performance.now() - down.get(id); down.delete(id); part(id).classList.remove('is-down'); if (H.on && H.on.release) H.on.release(id, ms); };
  document.addEventListener('pointerdown', hit); document.addEventListener('pointerup', lift); document.addEventListener('pointercancel', lift); H.fingers = fingers;
  // no zooming, scrolling, long-press menus or text selection while playing: the browser gets no say over a finger on the handset
  document.addEventListener('touchstart', (e) => { if (node.isConnected && (H.solo || node.contains(e.target)) && !(e.target.closest && e.target.closest('.top button,.sheet,.cover'))) e.preventDefault(); }, { passive: false });
  all.forEach((b, i) => {
    const id = i === 4 ? 'dome' : i;
    // keyboard and screen-reader presses arrive as a click with no pointer behind them
    b.addEventListener('click', (e) => { if (e.detail === 0 && H.on && H.on.press(id, e) && H.on.release) H.on.release(id, 60); });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) for (const id of [...down.keys()]) { const b = id === 'dome' ? dome : bars[id]; const ms = performance.now() - down.get(id); down.delete(id); b.classList.remove('is-down'); if (H.on && H.on.release) H.on.release(id, ms); } });
}

/**
 * Borrow the handset. Returns draw(state) where state is
 * { sign: {text, big?, good?, pts?}, dome: {s, label}, bars: [{s, text, tag}] x4, look, press(id, event) -> accepted?, release(id, ms) }
 * s: 'lit' (press me) | 'toy' (soft glow: only moves your character) | 'dark' (not in use) | 'off' (shown but not available) | 'picked' | 'dim' (you chose another) | 'right'
 */
export function handset(box) {
  if (!H) build();
  box.append(H.node); H.on = null; H.down.clear(); H.fingers.clear(); for (const b of H.all) b.classList.remove('is-down'); // a finger-up that got lost must never leave a button dead
  let state = null; drawn = () => state && draw(state);
  function draw(st) {
    state = st;
    H.on = st.press ? st : null; H.solo = !!st.solo; H.node.classList.toggle('solo', H.solo); { const r = document.getElementById('phone'); if (r) r.dataset.solo = H.solo ? 1 : ''; } if (H.solo) { const own = pic && pic.look === st.look ? pic.img : '', f = (own ? 'p' : 'd') + st.look; if (H.mugged !== f) { H.mugged = f; H.mug.replaceChildren(own ? el('img', { src: own, alt: '' }) : el('i', { html: characterSvg(st.look, { mood: 'happy' }) })); } }
    if (!st.press) { for (const b of H.all) b.classList.remove('is-down'); H.down.clear(); }
    const s = st.sign || {}, big = s.big !== undefined && s.big !== '' ? String(s.big) : s.pts ? (s.pts > 0 ? '+' : '−') + Math.abs(Number(s.pts)).toLocaleString('en-GB') : '';
    H.sign.dataset.good = s.good === undefined ? '' : String(s.good); H.sign.classList.toggle('has-big', !!big);
    H.sign.replaceChildren(big ? el('strong', big) : '', el('p', { className: (s.text || '').length > (big ? 22 : 34) ? 'long' : '' }, s.text || ''));
    const d = st.dome || { s: 'dark' }, word = d.label || '';
    H.dome.dataset.s = d.s; if (word) { H.label.textContent = word; H.face = ''; } else { const own = pic && pic.look === st.look ? pic.img : '', f = own ? 'p' + st.look : st.look + (s.good === true ? 'happy' : s.good === false ? 'sad' : 'idle'); if (H.face !== f) { H.face = f; if (own) H.label.replaceChildren(el('img', { src: own, alt: '' })); else H.label.innerHTML = characterSvg(st.look, { mood: s.good === true ? 'happy' : s.good === false ? 'sad' : 'idle' }); } }
    H.label.className = 'dome-label' + (d.label ? (word.length > 9 ? ' long' : word.length > 5 ? ' mid' : '') : ' face' + (H.face[0] === 'p' ? ' photo' : ''));
    H.dome.setAttribute('aria-label', d.label || (d.s === 'toy' ? 'Buzzer. Makes your character move' : 'Buzzer, not in use')); H.dome.setAttribute('aria-disabled', String(d.s !== 'lit' && d.s !== 'toy'));
    H.bars.forEach((b, i) => {
      const x = (st.bars && st.bars[i]) || { s: 'dark' }, t = x.text || '', tag = x.tag === undefined || x.tag === '' ? (x.s === 'right' ? '✓' : '') : x.tag;
      b.dataset.s = x.s; b._text.textContent = t; b._text.className = 'bar-text' + (t.length > 26 ? ' xlong' : t.length > 16 ? ' long' : ''); b._tag.textContent = tag; b._tag.hidden = tag === '';
      b.setAttribute('aria-label', `${ANSWERS[i]}${t ? ': ' + t : x.s === 'toy' ? '. Makes your character move' : ', not in use'}`); b.setAttribute('aria-disabled', String(x.s !== 'lit' && x.s !== 'toy'));
    });
    return H;
  }
  return draw;
}
/** Quick lamp chase, so players see where everything is. */
export function lampTest() { if (!H) return; H.node.classList.remove('test'); void H.node.offsetWidth; H.node.classList.add('test'); setTimeout(() => H.node.classList.remove('test'), 1500); }
