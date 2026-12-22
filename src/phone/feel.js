// Haptics and tiny phone-side sounds. iPhones have no vibration in the browser, so everything also has a visual.
let ac;
const VIB = { tap: 12, good: [30, 40, 60], bad: 180, win: [40, 40, 40, 40, 160], turn: [60, 50, 60], tick: 8 };
export const buzz = (k) => { try { navigator.vibrate && navigator.vibrate(VIB[k] || (typeof k === 'number' ? k : 12)); } catch { /* ignore */ } };
export function unlockAudio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* silent phone */ } }
const TONES = { tap: [[520, 0, 0.05]], good: [[660, 0, 0.08], [990, 0.08, 0.14]], bad: [[180, 0, 0.18]], turn: [[740, 0, 0.09], [740, 0.13, 0.09]], tick: [[900, 0, 0.02]], win: [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.25]] };
export function blip(k) {
  if (!ac || ac.state !== 'running') return;
  for (const [f, at, len] of TONES[k] || TONES.tap) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02);
  }
}
