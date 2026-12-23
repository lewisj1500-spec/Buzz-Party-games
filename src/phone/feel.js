// What a phone gives back to the hand: vibration, a small sound of its own, and movement. Every press and every big moment has one entry here.
// Android: navigator.vibrate, any pattern at any time.
// iPhone: Safari has no vibrate. The one thing it can feel is Apple's own switch (<input type=checkbox switch>, iOS 17.4 and later): a real finger on a
// <label> of that switch gives the tick of a system toggle, as the finger lifts. So on an iPhone every key IS such a label (see key()).
// Until iOS 26.5 a page could also press that label itself, so we try that too; from 26.5 it does nothing, and moments that no finger started are sound and movement only.
import { el, store } from '../shared/util.js';
let ac;
export const canVibrate = typeof navigator.vibrate === 'function';
export const canSwitch = !canVibrate && 'switch' in HTMLInputElement.prototype;

// on, off, on … in ms. A single touch is short; the longer it is, the worse the news.
const FEEL = {
  tap: [24], tick: [14], good: [40, 50, 90], bad: [170, 70, 170], turn: [110, 50, 110], win: [50, 40, 50, 40, 70, 40, 320],
  hit: [260, 40, 70, 40, 40], robbed: [40, 45, 40, 45, 40, 45, 220], boom: [600], fuse: [28],
};
export const KINDS = Object.keys(FEEL);
let sw = null, own = null;
if (canSwitch) {
  sw = el('input', { type: 'checkbox', id: 'feel', tabIndex: -1, ariaHidden: 'true', style: 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1' }); sw.setAttribute('switch', '');
  own = el('label', { htmlFor: 'feel', style: 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none' }); own.setAttribute('aria-hidden', 'true'); document.body.append(sw, own);
}
const knock = () => { try { own.click(); } catch { /* ignore */ } };
let due = [];
export function buzz(k) {
  const p = FEEL[k] || (typeof k === 'number' ? [k] : FEEL.tap);
  if (canVibrate) { try { navigator.vibrate(p); } catch { /* ignore */ } return; }
  if (!canSwitch) return;
  due.forEach(clearTimeout); due = []; let at = 0;
  p.forEach((ms, i) => { if (i % 2 === 0) for (let t = 0; t < Math.max(1, ms); t += 60) { if (at + t < 5) knock(); else due.push(setTimeout(knock, at + t)); } at += ms; }); // a long buzz is a run of ticks
}
/** A press-me element. On an iPhone it is a label of the hidden switch, so the finger gets a real tick; everywhere else it is a button. */
export function key(sel, props, ...kids) {
  const { disabled, onclick, ...rest } = props || {}, off = disabled ? 'true' : undefined, go = onclick && ((e) => { if (!disabled) onclick(e); });
  if (!canSwitch) { const b = el('button.key' + sel, { type: 'button', ...rest, disabled, onclick: go }, ...kids); if (off) b.setAttribute('aria-disabled', off); return b; }
  const n = el('label.key' + sel, { ...rest, htmlFor: disabled ? undefined : 'feel', tabIndex: 0, onclick: go }, ...kids);
  n.setAttribute('role', 'button'); if (off) n.setAttribute('aria-disabled', off);
  n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); n.click(); } });
  return n;
}

// The sound is what most iPhone players get instead of a buzz, so it plays even with the ring switch on silent. Each player can turn it off in the waiting room.
let loud = store.get('sound', true) !== false;
const session = () => { try { if (navigator.audioSession) navigator.audioSession.type = loud ? 'playback' : 'auto'; } catch { /* ignore */ } };
export const sound = { get on() { return loud; }, set(v) { loud = !!v; store.set('sound', loud); session(); if (loud) { unlockAudio(); blip('turn'); } } };
export function unlockAudio() { if (!loud) return; session(); try { ac = ac || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); ac.resume(); } catch { /* silent phone */ } }
for (const ev of ['pointerdown', 'pointerup', 'touchend']) addEventListener(ev, () => { if (!ac) unlockAudio(); else if (ac.state !== 'running') ac.resume().catch(() => {}); }, true); // a call or the lock screen stops it
// [from Hz, to Hz, start s, length s, loudness]; 0 Hz = a knock of noise
const TONES = {
  tap: [[0, 0, 0, 0.018, 0.5], [230, 85, 0, 0.09, 0.9]], tick: [[0, 0, 0, 0.012, 0.35], [320, 180, 0, 0.04, 0.4]],
  good: [[660, 660, 0, 0.08, 0.3], [990, 990, 0.08, 0.16, 0.3]], bad: [[190, 120, 0, 0.16, 0.6], [150, 80, 0.2, 0.22, 0.6]],
  turn: [[0, 0, 0, 0.02, 0.4], [740, 740, 0, 0.1, 0.35], [980, 980, 0.13, 0.14, 0.35]], win: [[523, 523, 0, 0.1, 0.3], [659, 659, 0.1, 0.1, 0.3], [784, 784, 0.2, 0.1, 0.3], [1047, 1047, 0.3, 0.3, 0.3]],
  hit: [[0, 0, 0, 0.12, 0.9], [200, 45, 0, 0.26, 1]], robbed: [[900, 700, 0, 0.06, 0.3], [700, 520, 0.09, 0.06, 0.3], [520, 180, 0.18, 0.3, 0.4]],
  boom: [[0, 0, 0, 0.4, 1], [150, 32, 0, 0.6, 1]], fuse: [[0, 0, 0, 0.014, 0.4], [1300, 900, 0, 0.025, 0.25]],
};
let hiss;
export function blip(k) {
  if (!loud || !ac || ac.state !== 'running') return;
  if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  for (const [a, b, at, len, vol] of TONES[k] || TONES.tap) {
    const t = ac.currentTime + at, g = ac.createGain(); let o;
    if (a) { o = ac.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); o.connect(g); } else { o = ac.createBufferSource(); o.buffer = hiss; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; o.connect(f).connect(g); }
    g.gain.setValueAtTime(vol * 0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); g.connect(ac.destination); o.start(t); o.stop(t + len + 0.02);
  }
}
/** a big moment, felt, heard and seen */
export function moment(root, k) { buzz(k); blip(k); root.dataset.fx = ''; void root.offsetWidth; root.dataset.fx = k; }
let fuse = 0;
/** a lit fuse for ms: ticks that close up. moment('boom') or another fuse ends it */
export function burn(root, ms, from = 420, to = 90) {
  const id = ++fuse, t0 = performance.now(); if (!ms) return;
  const next = () => { const u = (performance.now() - t0) / ms; if (id !== fuse || u >= 1) return; moment(root, 'fuse'); setTimeout(next, from + (to - from) * u); }; next();
}
export const snuff = () => { fuse++; };
