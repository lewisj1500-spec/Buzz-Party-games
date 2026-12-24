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
  push: [44], throw: [14, 26, 24], leap: [18, 34, 14], land: [70, 30, 36], dud: [9, 60, 9],
};
/** the word on the button says what it feels and sounds like */
const DOES = { Shove: 'push', Push: 'push', Tackle: 'push', Barge: 'push', Throw: 'throw', 'Wake cat': 'throw', Splat: 'throw', Drop: 'throw', Toss: 'throw', Pass: 'throw', Leap: 'leap', Jump: 'leap', Hop: 'leap' };
export const does = (verb) => DOES[verb] || 'tap';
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
// [from Hz, to Hz, start s, length s, loudness]; 0 Hz = a knock of noise, or air with [0, 0, start, length, loudness, from Hz, to Hz].
// Every kind has three takes and never plays the same one twice running; each time it is also a little higher or lower, louder or softer.
// A small speaker has nothing below 300 Hz: what is lower is there for its overtones.
const tune = (l, step, len) => l.map((f, i) => [f, f, i * step, i === l.length - 1 ? len : step + 0.02, 0.3]);
const TONES = {
  tap: [[[0, 0, 0, 0.018, 0.5], [230, 85, 0, 0.09, 0.9]], [[0, 0, 0, 0.014, 0.6], [255, 95, 0, 0.08, 0.85]], [[0, 0, 0, 0.022, 0.42], [212, 80, 0, 0.1, 0.95]]],
  tick: [[[0, 0, 0, 0.012, 0.35], [320, 180, 0, 0.04, 0.4]], [[0, 0, 0, 0.01, 0.4], [350, 200, 0, 0.036, 0.36]], [[0, 0, 0, 0.014, 0.3], [298, 165, 0, 0.045, 0.42]]],
  // the shoulder goes in: cloth, then weight
  push: [[[0, 0, 0, 0.13, 0.55, 700, 260], [300, 78, 0, 0.13, 1]], [[0, 0, 0, 0.15, 0.5, 820, 300], [275, 70, 0, 0.14, 1]], [[0, 0, 0, 0.12, 0.6, 620, 240], [325, 84, 0, 0.12, 0.95]]],
  // it leaves the hand: air going up, a light flick
  throw: [[[0, 0, 0, 0.016, 0.45], [0, 0, 0, 0.15, 1.7, 700, 3200], [420, 300, 0, 0.04, 0.5]], [[0, 0, 0, 0.013, 0.5], [0, 0, 0, 0.13, 1.8, 850, 3700], [460, 320, 0, 0.036, 0.48]], [[0, 0, 0, 0.02, 0.4], [0, 0, 0, 0.17, 1.6, 600, 2800], [385, 280, 0, 0.044, 0.52]]],
  // both feet off the ground: a knock and a short rise
  leap: [[[0, 0, 0, 0.02, 0.5], [210, 430, 0, 0.1, 0.8], [0, 0, 0.01, 0.12, 0.8, 500, 1900]], [[0, 0, 0, 0.016, 0.55], [235, 470, 0, 0.09, 0.78], [0, 0, 0.01, 0.11, 0.8, 600, 2200]], [[0, 0, 0, 0.024, 0.45], [190, 400, 0, 0.11, 0.82], [0, 0, 0.01, 0.13, 0.75, 450, 1700]]],
  // yours went home: somebody else took it
  land: [[[0, 0, 0, 0.05, 0.9], [340, 90, 0, 0.15, 1], [510, 505, 0.06, 0.1, 0.16]], [[0, 0, 0, 0.06, 0.85], [310, 82, 0, 0.17, 1], [470, 466, 0.06, 0.1, 0.16]], [[0, 0, 0, 0.045, 0.95], [365, 98, 0, 0.14, 0.95], [550, 545, 0.06, 0.1, 0.15]]],
  // nothing came of it: two dull knocks going down, no click, no ring
  dud: [[[330, 300, 0, 0.045, 0.52], [247, 225, 0.075, 0.06, 0.5]], [[312, 285, 0, 0.05, 0.52], [233, 212, 0.08, 0.065, 0.5]], [[349, 318, 0, 0.042, 0.5], [262, 238, 0.07, 0.055, 0.48]]],
  good: [tune([660, 990], 0.08, 0.16), tune([587, 880], 0.08, 0.17), tune([698, 1047], 0.075, 0.16)],
  bad: [[[190, 120, 0, 0.16, 0.6], [150, 80, 0.2, 0.22, 0.6]], [[205, 130, 0, 0.15, 0.6], [160, 84, 0.18, 0.24, 0.6]], [[178, 112, 0, 0.18, 0.6], [140, 76, 0.22, 0.22, 0.6]]],
  turn: [[[0, 0, 0, 0.02, 0.4], [740, 740, 0, 0.1, 0.35], [980, 980, 0.13, 0.14, 0.35]], [[0, 0, 0, 0.02, 0.4], [659, 659, 0, 0.1, 0.35], [988, 988, 0.13, 0.14, 0.33]], [[0, 0, 0, 0.02, 0.4], [784, 784, 0, 0.1, 0.33], [1047, 1047, 0.12, 0.15, 0.33]]],
  win: [tune([523, 659, 784, 1047], 0.1, 0.3), tune([587, 740, 880, 1175], 0.1, 0.3), tune([523, 784, 659, 1047], 0.095, 0.32)],
  hit: [[[0, 0, 0, 0.12, 0.9], [200, 45, 0, 0.26, 1]], [[0, 0, 0, 0.1, 1], [225, 50, 0, 0.24, 1]], [[0, 0, 0, 0.15, 0.8], [180, 42, 0, 0.28, 1], [0, 0, 0.05, 0.12, 0.25, 900, 300]]],
  robbed: [[[900, 700, 0, 0.06, 0.3], [700, 520, 0.09, 0.06, 0.3], [520, 180, 0.18, 0.3, 0.4]], [[840, 660, 0, 0.06, 0.3], [660, 490, 0.08, 0.06, 0.3], [490, 165, 0.17, 0.32, 0.4]], [[960, 740, 0, 0.055, 0.3], [740, 560, 0.085, 0.06, 0.3], [560, 195, 0.175, 0.28, 0.4]]],
  boom: [[[0, 0, 0, 0.4, 1], [150, 32, 0, 0.6, 1]], [[0, 0, 0, 0.34, 1], [170, 34, 0, 0.55, 1], [0, 0, 0.06, 0.3, 0.4, 1400, 300]], [[0, 0, 0, 0.46, 0.95], [138, 30, 0, 0.65, 1]]],
  fuse: [[[0, 0, 0, 0.014, 0.4], [1300, 900, 0, 0.025, 0.25]], [[0, 0, 0, 0.012, 0.44], [1400, 960, 0, 0.022, 0.24]], [[0, 0, 0, 0.016, 0.38], [1220, 850, 0, 0.028, 0.25]]],
};
const SUNG = { good: 1, turn: 1, win: 1 }, had = {}; // melodies stay in tune
let hiss;
export function blip(k) {
  if (!loud || !ac || ac.state !== 'running') return; if (!TONES[k]) k = 'tap';
  if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const l = TONES[k], n = had[k] === undefined ? Math.floor(Math.random() * l.length) : (had[k] + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length, p = 1 + (Math.random() - 0.5) * (SUNG[k] ? 0.01 : 0.09), v = 0.6 * (0.9 + Math.random() * 0.2); had[k] = n;
  for (const [a, b, at, len, vol, f0, f1] of l[n]) {
    const t = ac.currentTime + at, g = ac.createGain(); let o;
    if (a) { o = ac.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(a * p, t); o.frequency.exponentialRampToValueAtTime(b * p, t + len); o.connect(g); } else {
      o = ac.createBufferSource(); o.buffer = hiss; const f = ac.createBiquadFilter(); f.type = f0 ? 'bandpass' : 'lowpass'; f.frequency.value = 1800; if (f0) { f.Q.value = 1.1; f.frequency.setValueAtTime(f0 * p, t); f.frequency.exponentialRampToValueAtTime(f1 * p, t + len); } o.connect(f).connect(g);
    }
    if (f0) { g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.014); } else g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); g.connect(ac.destination); o.start(t, a ? 0 : Math.random() * 0.02); o.stop(t + len + 0.02);
  }
}
/** a big moment, felt, heard and seen */
export function moment(root, k) {
  buzz(k); blip(k); root.dataset.fx = ''; void root.offsetWidth; root.dataset.fx = k; const b = k === 'land' && root.querySelector('.st-btn');
  if (b && b.animate) b.animate([{ transform: 'none' }, { transform: 'scale(1.09)', offset: 0.3 }, { transform: 'none' }], { duration: 210, easing: 'ease-out' }); // it went home: the button swells for a moment
}
let fuse = 0;
/** a lit fuse for ms: ticks that close up. moment('boom') or another fuse ends it */
export function burn(root, ms, from = 420, to = 90) {
  const id = ++fuse, t0 = performance.now(); if (!ms) return;
  const next = () => { const u = (performance.now() - t0) / ms; if (id !== fuse || u >= 1) return; moment(root, 'fuse'); setTimeout(next, from + (to - from) * u); }; next();
}
export const snuff = () => { fuse++; };
