// The handset: one dome and four answer bars, on screen for the whole show and never moving.
// There is a single DOM instance; the pad, look and end widgets all borrow it, so switching view only changes what is lit.
import { el } from '../shared/util.js';
import { ANSWERS } from '../shared/brand.js';
import { characterSvg } from '../shared/characters.js';

let H = null, pic = null, drawn = null;
/** The card with the question and the row of twelve lamps that goes out as the time does; the same one on every screen that asks something.
 *  set({ text, small?, t?: {left, ms} the time (null = no time left to show, left out = whatever is running goes on), keep?: its row stays without a time, so nothing jumps, paused? }) */
export function questionCard() {
  const small = el('small'), p = el('p'), lamps = Array.from({ length: 12 }, () => el('i')), clock = el('div.clock', { hidden: true }, lamps), node = el('div.ask', { hidden: true }, small, p, clock); let end = 0;
  return { node, set(o) {
    node.hidden = !o.text; if (!o.text) return; p.textContent = o.text; p.className = o.text.length > 130 ? 'xl' : o.text.length > 92 ? 'l' : ''; small.textContent = o.small || ''; clock.classList.toggle('stop', !!o.paused); if (o.t === undefined) return;
    clock.hidden = !o.t && !o.keep; clock.style.visibility = o.t ? '' : 'hidden'; if (!o.t) { end = 0; return; } const at = performance.now() + o.t.left; if (Math.abs(at - end) < 300 && !o.paused) return; end = at;
    lamps.forEach((x, i) => { const gone = o.t.ms * (1 - i / 12); x.style.animation = 'none'; void x.offsetWidth; x.style.animation = `lamp-out .25s linear ${Math.round(gone - (o.t.ms - o.t.left) - 250)}ms both`; });
  } };
}
/** the TV sends a photograph of your character as they look right now (your animal in the jungle); '' = back to the drawing */
export function portrait(look, img) { if (H) H.mugged = ''; pic = img && /^data:image\/jpeg;base64,/.test(img) ? { look, img } : null; if (H) { H.face = ''; if (drawn) drawn(); } }
function build() {
  const card = questionCard();
  const sign = el('div.sign', { role: 'status', ariaLive: 'polite' });
  const label = el('b.dome-label'), mug = el('span.dome-face'), cap = el('span.dome-cap', mug, label);
  const dome = el('button.key.dome', { type: 'button' }, el('span.dome-ring'), el('span.dome-side'), cap);
  const bars = ANSWERS.map((s, i) => { const text = el('span.bar-text'), tag = el('em.bar-tag'); const b = el('button.key.bar.b' + i, { type: 'button' }, el('i.shape.' + s), text, tag); b._text = text; b._tag = tag; return b; });
  const node = el('div.set', card.node, sign, el('div.dome-well', dome), el('div.bars', bars));
  const all = [...bars, dome], down = new Map();
  H = { card, mug, node, sign, dome, cap, label, bars, all, down, on: null };
  // Every finger is followed by itself, so two thumbs can drum. While only the buzzer counts, the WHOLE screen is the buzzer: nobody looks at a phone while the TV is running.
  const fingers = new Map(), part = (id) => (id === 'dome' ? dome : bars[id]), left = (id) => [...fingers.values()].some((x) => x === id);
  const hit = (e) => {
    const t = e.target; if (!node.isConnected || (t.closest && t.closest('.top button,.sheet,.cover'))) return;
    let i = all.findIndex((b) => b.contains(t)); const id = H.solo ? 'dome' : i < 0 ? null : i === 4 ? 'dome' : i; if (id === null) return; e.preventDefault();
    if (down.has(id) && H.on && H.on.hold) { fingers.set(e.pointerId, id); return; } // a second finger while holding changes nothing
    if (!H.on || !H.on.press(id, e)) return; fingers.set(e.pointerId, id); const b = part(id); down.set(id, performance.now()); b.classList.remove('is-down'); void b.offsetWidth; b.classList.add('is-down');
    if (H.node.animate) H.node.animate([{ transform: 'translateY(4px)' }, { transform: 'none' }], { duration: 130, easing: 'ease-out' });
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
 * q: {q, n, of, art} the question on the TV · t: {left, ms} how long it can still be answered
 * s: 'told' (an answer that was wrong, after the reveal) | 'wrong' (the same, and it was yours) | 'lit' (press me) | 'toy' (soft glow: only moves your character) | 'dark' (not in use) | 'off' (shown but not available) | 'picked' | 'dim' (you chose another) | 'right'
 */
export function handset(box) {
  if (!H) build();
  box.append(H.node); H.on = null; H.down.clear(); H.fingers.clear(); for (const b of H.all) b.classList.remove('is-down'); // a finger-up that got lost must never leave a button dead
  let state = null; drawn = () => state && draw(state);
  function draw(st) {
    state = st;
    H.on = st.press ? st : null; H.solo = !!st.solo; H.node.classList.toggle('solo', H.solo); { const r = document.getElementById('phone'); if (r) r.dataset.solo = H.solo ? 1 : ''; } if (H.solo) { const own = pic && pic.look === st.look ? pic.img : '', f = (own ? 'p' : 'd') + st.look; if (H.mugged !== f) { H.mugged = f; H.mug.replaceChildren(own ? el('img', { src: own, alt: '' }) : el('i', { html: characterSvg(st.look, { mood: 'happy' }) })); } }
    ask(st); if (!st.press) { for (const b of H.all) b.classList.remove('is-down'); H.down.clear(); }
    const any = (st.bars || []).some((x) => x && x.text), r0 = document.getElementById('phone'); if (r0) r0.dataset.lay = H.solo ? (st.q ? 'asksolo' : 'solo') : any ? (st.q ? 'ask' : 'bars') : st.q ? 'read' : 'calm'; if (r0) r0.dataset.pair = any && ![2, 3].some((i) => st.bars[i] && st.bars[i].text) ? 1 : ''; /* only two to choose from: they go down to where the thumb is */
    const s = st.sign || {}, loud = s.big === true, /* a line to be said out loud, no figure */ big = !loud && s.big !== undefined && s.big !== false && s.big !== '' ? String(s.big) : s.pts ? (s.pts > 0 ? '+' : '−') + Math.abs(Number(s.pts)).toLocaleString('en-GB') : '';
    H.sign.dataset.good = s.good === undefined ? '' : String(s.good); H.sign.classList.toggle('has-big', !!big); H.sign.classList.toggle('loud', loud); H.sign.classList.toggle('many', (big + (s.text || '')).length > 22);
    H.sign.replaceChildren(big ? el('strong', big) : '', el('p', { className: (s.text || '').length > (big ? 22 : 34) ? 'long' : '' }, s.text || ''));
    const d = st.dome || { s: 'dark' }, word = d.label || '';
    H.dome.dataset.s = d.s; if (word) { H.label.textContent = word; H.face = ''; } else { const own = pic && pic.look === st.look ? pic.img : '', f = own ? 'p' + st.look : st.look + (s.good === true ? 'happy' : s.good === false ? 'sad' : 'idle'); if (H.face !== f) { H.face = f; if (own) H.label.replaceChildren(el('img', { src: own, alt: '' })); else H.label.innerHTML = characterSvg(st.look, { mood: s.good === true ? 'happy' : s.good === false ? 'sad' : 'idle' }); } }
    H.label.className = 'dome-label' + (d.label ? (word.length > 9 ? ' long' : word.length > 5 ? ' mid' : '') : ' face' + (H.face[0] === 'p' ? ' photo' : ''));
    H.dome.setAttribute('aria-label', d.label || (d.s === 'toy' ? 'Buzzer. Makes your character move' : 'Buzzer, not in use')); H.dome.setAttribute('aria-disabled', String(d.s !== 'lit' && d.s !== 'toy'));
    H.bars.forEach((b, i) => {
      const x = (st.bars && st.bars[i]) || { s: 'dark' }, t = x.text || '', tag = x.tag === undefined || x.tag === '' ? (x.s === 'right' ? '✓' : x.s === 'wrong' ? '✕' : '') : x.tag;
      b.dataset.s = x.s; b._text.textContent = t; b._tag.textContent = tag; b._tag.hidden = tag === ''; fit(b._text, t);
      b.setAttribute('aria-label', `${ANSWERS[i]}${t ? ': ' + t : x.s === 'toy' ? '. Makes your character move' : ', not in use'}`); b.setAttribute('aria-disabled', String(x.s !== 'lit' && x.s !== 'toy'));
    });
    return H;
  }
  return draw;
}
/** one line if it goes in, smaller if it must, two lines as the last resort: never out of its box */
function fit(n, t) {
  const w = n.clientWidth, key = t + '|' + w; if (n._fit === key) return; n._fit = key; n.style.fontSize = ''; n.classList.remove('two'); if (!t || !w) { n._fit = ''; return; }
  for (const k of [1, 0.92, 0.84]) { n.style.fontSize = k === 1 ? '' : k + 'em'; if (n.scrollWidth <= n.clientWidth + 1) return; } n.classList.add('two');
}
function ask(st) { const q = st.q; H.card.set({ text: q ? q.q : '', small: q ? [q.of ? `Question ${q.n} of ${q.of}` : '', q.art ? 'The picture is on the TV' : ''].filter(Boolean).join('. ') : '', t: st.t || null, keep: true, paused: st.paused }); }
const refit = () => { if (H) for (const b of H.bars) { b._text._fit = ''; fit(b._text, b._text.textContent); } }; addEventListener('resize', refit); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', refit);
/** Quick lamp chase, so players see where everything is. */
export function lampTest() { if (!H) return; H.node.classList.remove('test'); void H.node.offsetWidth; H.node.classList.add('test'); setTimeout(() => H.node.classList.remove('test'), 1500); }
