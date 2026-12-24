import { el } from '../../shared/util.js';
import { questionCard } from '../handset.js';
// One big field to type an answer into. iPhones only open their keyboard for a finger, so until then the whole panel is one target: "Tap to type".
// p: { q: the prompt, n: number of this attempt (a new one empties the field), s: 'type' | 'sent', said?: what this phone sent, tag?: a word above the field, how?: 'wrong' | 'again' | 'right' about the attempt before, was?: that attempt, of, left: ms on the clock,
//    many: answers one after another against the clock, with list: [{ t, s: 'ok' | 'no' | 'wait' }], newest first }
// Sends 'a' with the text, and a lossy { n: letters so far } while typing. It never shows what anybody else wrote.
const vv = window.visualViewport, iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
const draft = { get: (k) => { try { return sessionStorage.getItem('typed:' + k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { sessionStorage.setItem('typed:' + k, v); } catch (e) { /* private window */ } } };

export function mount(box, p, api) {
  const root = document.getElementById('phone'), vid = api.view.vid; let props = p, n = null, sent = null;
  const card = questionCard(), tag = el('span.ty-tag'), told = el('span.ty-told'), hint = el('span.ty-hint'), echo = el('b.ty-echo'), list = el('div.ty-list');
  const input = el('input.ty-in', { id: 'answer', name: 'answer', type: 'text', maxLength: 40, autocomplete: 'off', spellcheck: false, enterKeyHint: 'go', inputMode: 'text' }); for (const [k, v] of [['autocorrect', 'off'], ['autocapitalize', 'off'], ['aria-label', 'Your answer'], ['data-1p-ignore', ''], ['data-lpignore', 'true']]) input.setAttribute(k, v);
  const go = el('button.ty-go', { type: 'submit' }, 'Send'), field = el('div.ty-field', { 'data-hit': '' }, input, hint, echo);
  const form = el('form.ty', { onsubmit: (e) => { e.preventDefault(); send(); } }, card.node, el('div.ty-row', told, tag), list, field, go); form.setAttribute('novalidate', ''); box.append(form);

  function send() {
    if (sent !== null || props.s === 'sent' || api.view.paused) return; const text = input.value.replace(/\s+/g, ' ').trim();
    if (!text) { form.classList.remove('nudge'); void form.offsetWidth; form.classList.add('nudge'); input.focus(); return; }
    if (props.many) { api.buzz('tap'); api.blip('tap'); api.send('a', text); props = { ...props, list: [{ t: text, s: 'wait' }, ...(props.list || [])] }; input.value = ''; typed(); paint(); return; }
    sent = text; api.buzz('tap'); api.blip('tap'); api.send('a', text); paint(); // seen at once, long before the TV has answered
  }
  const paint = () => {
    const mine = props.s === 'sent' ? props.said || sent || '' : sent, locked = mine !== null;
    form.dataset.s = locked ? 'sent' : 'type'; form.dataset.how = locked ? '' : props.how || ''; form.classList.toggle('has', !!input.value);
    card.set({ text: props.q, paused: api.view.paused }); tag.textContent = locked ? 'Sent. Now look at the TV' : props.tag || '';
    told.textContent = locked ? '' : props.how === 'wrong' ? `“${props.was}” is not up there` : props.how === 'again' ? `“${props.was}” has gone already` : '';
    echo.textContent = locked ? mine : ''; hint.textContent = document.activeElement === input ? 'Type your answer' : 'Tap to type';
    list.replaceChildren(...(props.list || []).slice(0, 8).map((x) => { const b = el('b', x.t); b.dataset.s = x.s; return b; }));
    if (props.s === 'sent' && document.activeElement === input) input.blur(); // nothing left to type: give the screen back
  };
  const sync = () => {
    if (props.n !== n) { const first = n === null; n = props.n; sent = null; input.value = first ? draft.get(vid + ':' + n) : ''; if (props.of) card.set({ text: props.q, t: { left: props.left, ms: props.of } }); }
    paint();
  };
  // the keyboard covers the page without telling it: keep everything inside the part that can still be seen. Never once this panel has gone: the keyboard is still sliding away then, and the phone would stay half as high for the rest of the show
  let live = true; const fit = () => { if (!vv || !live) return; const open = vv.height < innerHeight * 0.8 || (document.activeElement === input && vv.height < 560); root.style.height = Math.round(vv.height) + 'px'; root.style.transform = vv.offsetTop > 1 ? `translateY(${Math.round(vv.offsetTop)}px)` : ''; form.classList.toggle('open', open); };
  const typed = () => { if (sent !== null || props.s === 'sent') { input.value = ''; return; } draft.set(vid + ':' + n, input.value); form.classList.toggle('has', !!input.value); api.fast({ n: input.value.length }); };
  input.addEventListener('input', typed); input.addEventListener('focus', () => { paint(); setTimeout(fit, 60); }); input.addEventListener('blur', () => { paint(); setTimeout(fit, 60); });
  go.addEventListener('pointerdown', (e) => e.preventDefault()); go.addEventListener('mousedown', (e) => e.preventDefault()); // the keyboard stays up for a second try
  // anywhere on the panel opens the keyboard, and the finger that opens it is a real one
  const wake = (e) => { if (e.target.closest('.ty-go') || sent !== null || props.s === 'sent') return; if (e.target !== input) { e.preventDefault(); input.focus(); } }; form.addEventListener('click', wake);
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); } fit(); sync();
  if (!iphone && props.s !== 'sent') input.focus({ preventScroll: true });
  return {
    update: (q) => { props = q; sync(); }, patch: (q) => { props = { ...props, ...q }; sync(); },
    destroy() { live = false; if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); } input.blur(); root.style.height = root.style.transform = ''; },
  };
}
