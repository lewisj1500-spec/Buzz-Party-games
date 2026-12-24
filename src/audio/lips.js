// What a mouth and a head need to know about a recording, worked out once when it has been fetched (host/voice.js), so that nothing has to listen while it plays.
//   lipsOf(buffer) → { rate: 100, n, open, round, hiss, beat, head, tail }   Float32Arrays, 0 to 1, a value every 10 ms
//     open   how loud: half against the whole line, half against what is around it, so that a mumble opens the mouth too
//     round  hardly anything above 1000 Hz: o, u, m · hiss   mostly above 4800 Hz: s, f, t · beat   he leans on this word
//     head, tail   s of silence in front of the first sound and after the last one
//   join(parts, secs) one table out of several, parts: [{ lips, from: s cut off its front, at: s in the whole, secs }]
const HOP = 0.01, RATE = 1 / HOP, FLOOR = 34, clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const table = (n) => ({ rate: RATE, n, open: new Float32Array(n), round: new Float32Array(n), hiss: new Float32Array(n), beat: new Float32Array(n) });

export function lipsOf(buf) {
  if (buf._lips) return buf._lips; const x = buf.getChannelData(0), step = buf.sampleRate > 30000 ? 2 : 1, sr = buf.sampleRate / step, W = Math.round(sr * HOP), n = Math.max(1, Math.floor(x.length / step / W)), L = table(n), db = new Float32Array(n), a = 1 - Math.exp(-2 * Math.PI * 1000 / sr), b = 1 - Math.exp(-2 * Math.PI * 4800 / sr), up = Math.pow((2 - b) / (2 - 2 * b), 4); // up: what the high filter takes away from the highest tones
  let l1 = 0, l2 = 0, h1 = 0, h2 = 0, i = 0, top = -90; const lowE = new Float32Array(n), highE = new Float32Array(n);
  for (let k = 0; k < n; k++) { // two gentle filters twice over: steep enough to tell a vowel from an s
    let e = 1e-10, lo = 0, hi = 0; for (let j = 0; j < W; j++, i += step) { const v = x[i]; l1 += a * (v - l1); l2 += a * (l1 - l2); h1 += b * (v - h1); const u = v - h1; h2 += b * (u - h2); const w = u - h2; e += v * v; lo += l2 * l2; hi += w * w; }
    db[k] = 10 * Math.log10(e / W); lowE[k] = lo / e; highE[k] = Math.min(1, hi * up / e);
  }
  const sorted = db.slice().sort(); top = sorted[Math.min(n - 1, Math.floor(n * 0.95))]; const quiet = Math.max(-62, top - FLOOR); let first = -1, last = 0; for (let k = 0; k < n; k++) if (db[k] > quiet) { if (first < 0) first = k; last = k; } if (first < 0) first = 0;
  let q = 0, slow = 0; for (let k = 0; k < n; k++) {
    let near = -90; for (let j = Math.max(0, k - 22); j <= Math.min(n - 1, k + 22); j++) if (db[j] > near) near = db[j]; const on = db[k] > quiet && near > top - 26 ? 1 : 0; /* breath and room are no words */
    const s = highE[k] > 0.22 ? clamp((highE[k] - 0.22) * 2.4) : 0, o = on * clamp((db[k] - top + 24) / 24) * 0.5 + on * clamp((db[k] - near + 13) / 13) * 0.5; L.hiss[k] = on * s; L.open[k] = o * (1 - 0.75 * s); L.round[k] = on * clamp((lowE[k] - 0.42) * 2.6) * (1 - s);
    const loud = on * Math.pow(10, (db[k] - top) / 20); q += (loud - q) * 0.28; slow += (loud - slow) * 0.022; L.beat[k] = clamp((q - slow * 1.25) * 1.9);
  }
  smooth(L.open, 2); smooth(L.round, 4); smooth(L.hiss, 2); L.head = first * HOP; L.tail = (n - 1 - last) * HOP; return (buf._lips = L);
}
/** the mean over r values on both sides: a jaw has weight */
function smooth(a, r) { const c = a.slice(), n = a.length; for (let i = 0; i < n; i++) { let s = 0, m = 0; for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) { const w = r + 1 - Math.abs(i - j); s += c[j] * w; m += w; } a[i] = s / m; } }

export function join(parts, secs) {
  const n = Math.max(1, Math.ceil(secs * RATE)), L = table(n);
  for (const p of parts) for (const k of ['open', 'round', 'hiss', 'beat']) { const from = Math.round(p.from * RATE), len = Math.min(Math.round(p.secs * RATE), p.lips.n - from, n - Math.round(p.at * RATE)); if (len > 0) L[k].set(p.lips[k].subarray(from, from + len), Math.round(p.at * RATE)); }
  return L;
}
/** a value of a table at t seconds, between two entries */
export const read = (a, t) => { const x = t * RATE, i = Math.floor(x), k = x - i; return i < 0 || i >= a.length ? 0 : a[i] + ((i + 1 < a.length ? a[i + 1] : 0) - a[i]) * k; };
