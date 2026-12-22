// Renders every sound, bed and tune offline in Chromium and measures it. node tools/audio-check.mjs [--fit] [--wav dir]
// Checks: NaN, clipping, silence, loudness against targets, clicks at the end, source budget, render cost, pitch of every tune note,
// and (with a fake context, in Node) locked/missing audio, pause, sleeping tabs and a four-hour run. --fit prints new trims. Nobody's ears are involved.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import fs from 'node:fs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = createRequire((await import('node:child_process')).execSync('npm root -g').toString().trim() + '/')('playwright'); }
const fit = process.argv.includes('--fit'), wav = process.argv.includes('--wav') ? process.argv[process.argv.indexOf('--wav') + 1] : null, t0 = Date.now(), trims = {}; let bad = 0;
const fail = (m) => { bad++; console.log('  FAIL ' + m); };

// Loudness targets: K-weighted, with the bass a TV speaker cannot play removed. Loudest 200 ms for effects, average for beds.
const SFX_T = { tick: -25, tock: -25, step: -25, pop: -23, lock: -22, points: -22, squeak: -22, join: -20, chat: -21, snore: -22, sizzle: -23, bubble: -22, swoosh: -22, drumroll: -18, cymbal: -20, buzz: -17, reveal: -17, right: -17, wrong: -17, timeup: -17, winner: -17 }, SFX_D = -19;
const BED_T = { quiet: -32, buzzwait: -28, think: -27, wager: -26, lobby: -25, scores: -25, finale: -25, mini1: -25, mini2: -25, tense: -25, sting: -21, winner: -22 };
// First notes, typed in separately from src/audio/tunes.js so a slip has to be made twice.
const INCIPIT = { beethoven5: 'G G G Eb F F F D G G G Eb Ab Ab Ab G Eb Eb Eb C', hallelujah: 'D A B A D A B A D D D D D D D D D C# D C# D', elise: 'E D# E D# E B D C A C E A B E G# B C', ode: 'F# F# G A A G F# E D D E F# F# E E', nachtmusik: 'G D G D G D G B D C A C A C A F# A D', turca: 'B A G# A C D C B C E F E D# E B A G# A B A G# A C', tell: 'B B B B B B B B E F# G# B B B B B B E G# F# D# B', cancan: 'D E G F# E A A A B F# G E E E G F# E D D C# B A G F# E D', toreador: 'C D C A A A G A Bb A Bb G C A F D G C', bride: 'F Bb Bb Bb F C A Bb F Bb Eb Eb D C Bb A Bb C', valkyries: 'B F# B D B D B D F# D F# D F# A A D A D F#', danube: 'D D F# A A A A F# F# D D F# A A A A G G C# C# E B', sugarplum: 'G E G F# D# E D D D C# C# C# C C C B E C E B', mountainking: 'B C# D E F# D F# F C# F E C E B C# D E F# D F# B A F# D F# A', spring: 'E G# G# G# F# E B B A G# G# G# F# E B B A G# A B A G# F#', lullaby: 'G G Bb G G Bb G Bb Eb D C C Bb F G Ab F F G Ab', entertainer: 'D D# E C E C E C C D D# E C D E B D C', jingle: 'B B B B B B B D G A B C C C C C B B B B B A A B A D', twinkle: 'C C G G A A G F F E E D D C' };

const port = 9000 + Math.floor(Math.random() * 800), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' });
const b = await pw.chromium.launch();
try {
  await new Promise((r) => setTimeout(r, 400)); const page = await b.newPage(); page.on('console', (m) => /audio:/.test(m.text()) && fail(m.text())); page.on('pageerror', (e) => fail(e.message));
  await page.goto(`http://localhost:${port}/play.html`); // any page on this origin will do
  const run = (fn, arg) => page.evaluate(`(${fn})(${JSON.stringify(arg)})`);
  await page.evaluate(async () => {
    const A = await import('/src/audio/audio.js'), T = await import('/src/audio/tunes.js'), RATE = 44100; window.A = A; window.T = T;
    window.biq = (x, b0, b1, b2, a1, a2) => { const y = new Float32Array(x.length); let p = 0, q = 0, r = 0, s = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * p + b2 * q - a1 * r - a2 * s; q = p; p = x[i]; s = r; r = v; y[i] = v; } return y; };
    const shelf = (x) => { const w = 2 * Math.PI * 1500 / RATE, g = Math.pow(10, 4 / 40), c = Math.cos(w), al = Math.sin(w) / 2 * Math.SQRT2, k = 2 * Math.sqrt(g) * al, a0 = g + 1 - (g - 1) * c + k; return biq(x, g * (g + 1 + (g - 1) * c + k) / a0, -2 * g * (g - 1 + (g + 1) * c) / a0, g * (g + 1 + (g - 1) * c - k) / a0, 2 * (g - 1 - (g + 1) * c) / a0, (g + 1 - (g - 1) * c - k) / a0); };
    const hp = (x, f) => { const w = 2 * Math.PI * f / RATE, c = Math.cos(w), al = Math.sin(w) / Math.SQRT2, a0 = 1 + al; return biq(x, (1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, -2 * c / a0, (1 - al) / a0); };
    window.render = async (secs, act, { lite = false, raw = false } = {}) => {
      // Schedules half a second at a time, as the real thing does, so the render cost is honest.
      const c = new OfflineAudioContext(2, Math.ceil(secs * RATE), RATE), a = new A.GameAudio({ ctx: c, lite, look: 0.7 }), all = new Set(); a._timer = 1; a._boot(); a._timer = 1;
      const sweep = a.S.sweep, note = () => a.S.live.forEach((v) => all.add(v)); a.S.sweep = function (t) { note(); sweep.call(this, t); };
      for (let t = 0.5; t < secs; t += 0.5) c.suspend(t).then(() => { a._tick(); if (!a._timer) a._timer = 1; c.resume(); });
      await act(a, c); note(); const s0 = performance.now(), buf = await c.startRendering(), ms = performance.now() - s0; note();
      const ev = []; for (const v of all) ev.push([v.t, 1], [v.e, -1]); ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]); let n = 0, src = 0; for (const e of ev) { n += e[1]; src = Math.max(src, n); }
      const last = Math.max(0, ...Array.from(all, (v) => v.e)), L = buf.getChannelData(0), R = buf.getChannelData(1);
      const m = new Float32Array(L.length); let peak = 0, nan = 0; for (let i = 0; i < m.length; i++) { m[i] = (L[i] + R[i]) / 2; if (m[i] !== m[i]) nan++; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
      const k = hp(shelf(m), 150), W = RATE / 20, pw = []; for (let i = 0; i + W <= k.length; i += W) { let s = 0; for (let j = 0; j < W; j++) s += k[i + j] * k[i + j]; pw.push(s / W); }
      let top = 0; for (let i = 0; i + 4 <= pw.length; i++) top = Math.max(top, (pw[i] + pw[i + 1] + pw[i + 2] + pw[i + 3]) / 4);
      const loud = pw.filter((p) => p > 1e-7), avg = loud.length ? loud.reduce((x, y) => x + y, 0) / loud.length : 0, D = (p) => (p > 0 ? +(10 * Math.log10(p)).toFixed(1) : -99);
      let gap = 0, g0 = 0; pw.forEach((p) => { g0 = p < 3e-8 ? g0 + 0.05 : 0; gap = Math.max(gap, g0); });
      return { peak: +peak.toFixed(3), nan, top: D(top), avg: D(avg), gap: +gap.toFixed(2), src, dropped: a.S.dropped, last: +last.toFixed(2), ms: +(ms / secs).toFixed(2), tail: Math.abs(m[m.length - 1]), data: raw ? m : null, a };
    };
    window.slim = (r) => { delete r.a; delete r.data; return r; };
    window.wavOf = (m) => { const o = new Int16Array(m.length); for (let i = 0; i < m.length; i++) o[i] = Math.max(-1, Math.min(1, m[i])) * 32767; let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  });
  const save = (name, b64) => { if (!wav) return; fs.mkdirSync(wav, { recursive: true }); const d = Buffer.from(b64, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(`${wav}/${name}.wav`, Buffer.concat([h, d])); };
  const common = (n, r) => { if (r.nan) fail(`${n}: ${r.nan} NaN`); if (r.peak >= 0.99) fail(`${n}: clips, peak ${r.peak}`); if (r.top < -50) fail(`${n}: silent`); };
  const col = (...x) => console.log(x.map((v, i) => (i ? String(v).padStart(8) : String(v).padEnd(14))).join(''));

  console.log('\nEFFECTS'); col('', 'peak', 'loud', 'target', 'sources', 'secs', 'ms/s');
  const names = await run(() => A.SFX_NAMES);
  const jobs = [...names.filter((n) => n !== 'buzz').map((n) => [n, n, {}]), ...Array.from({ length: 12 }, (_, i) => ['buzz' + i, 'buzz', { player: i }])];
  for (const [id, name, o] of jobs) {
    const r = await run(async ([n, o, w]) => { const r = await render(4.2, (a) => a.sfx(n, Object.assign({ delay: 0.3 }, o)), { raw: w }); if (w) r.wav = wavOf(r.data); return slim(r); }, [name, o, !!wav]); if (wav) save('sfx-' + id, r.wav);
    const t = SFX_T[name] || SFX_D; common(id, r); col(id, r.peak, r.top, t, r.src, (r.last - 0.3).toFixed(2), r.ms); trims[id] = t - r.top; if (Math.abs(t - r.top) > 2.5) fail(`${id}: ${r.top} dB, wanted ${t}`); if (r.src > 24) fail(id + ': too many sources'); if (r.tail > 0.002) fail(id + ': still sounding after 4 s'); if (name === 'buzz') { if (r.last > 0.92) fail(id + ': too long'); }
  }
  // Are the twelve buzzers far enough apart? Compare coarse spectrograms.
  const near = await run(async () => {
    const fp = []; for (let i = 0; i < 12; i++) { const r = await render(1.4, (a) => a.sfx('buzz', { player: i, delay: 0.3 }), { raw: true }), v = []; for (let s = 0; s < 10; s++) for (let k = 0; k < 14; k++) { const f = 180 * Math.pow(1.32, k), w = 2 * Math.PI * f / 44100; let re = 0, im = 0; for (let j = 0; j < 2646; j++) { const x = r.data[13406 + s * 2646 + j] * (0.5 - 0.5 * Math.cos(j / 2646 * 6.283)); re += x * Math.cos(w * j); im += x * Math.sin(w * j); } v.push(Math.sqrt(Math.hypot(re, im))); } const n = Math.hypot(...v); fp.push(v.map((x) => x / n)); }
    let best = [0]; for (let i = 0; i < 12; i++) for (let j = 0; j < i; j++) { const c = fp[i].reduce((s, x, k) => s + x * fp[j][k], 0); if (c > best[0]) best = [+c.toFixed(3), j, i]; } return best;
  });
  console.log(`closest pair of buzzers: ${near[1]} and ${near[2]}, similarity ${near[0]} (1 = same)`); if (near[0] > 0.93) fail('two buzzers sound alike');

  console.log('\nBEDS'); col('', 'peak', 'avg', 'target', 'sources', 'dropped', 'gap s', 'ms/s', 'lite ms/s', 'lite src');
  const beds = [['lobby', 88], ['sting', 4.6], ['think', 32], ['tense', 16], ['buzzwait', 17], ['mini1', 24], ['mini2', 27], ['wager', 19], ['finale', 64], ['scores', 33], ['winner', 45], ['quiet', 24]];
  for (const [n, secs] of beds) {
    const r = await run(async ([n, secs, w]) => { const r = await render(secs, (a) => a.music(n), { raw: w }), l = await render(Math.min(secs, 24), (a) => a.music(n), { lite: true }); if (w) r.wav = wavOf(r.data); r.lite = l.ms; r.liteSrc = l.src; r.liteNan = l.nan; return slim(r); }, [n, secs, !!wav]); if (wav) save('bed-' + n, r.wav);
    common(n, r); col(n, r.peak, r.avg, BED_T[n], r.src, r.dropped, r.gap, r.ms, r.lite, r.liteSrc); trims[n] = BED_T[n] - r.avg; if (Math.abs(BED_T[n] - r.avg) > 1.5) fail(`${n}: ${r.avg} dB, wanted ${BED_T[n]}`); if (r.src > 24 || r.liteSrc > 16) fail(n + ': too many sources'); if (r.gap > (n === 'sting' ? 1 : 1.2)) fail(`${n}: ${r.gap} s of silence`); if (r.liteNan) fail(n + ': NaN in lite');
  }
  const pile = await run(async (lite) => { const r = await render(6, (a) => { a.music('winner'); for (const [n, d] of [['winner', 0.5], ['cheer', 0.5], ['applause', 0.6], ['crash', 0.9], ['gong', 1], ['buzz', 1.1], ['right', 1.2], ['points', 1.2], ['timeup', 1.3], ['drumroll', 1.5]]) a.sfx(n, { delay: d }); for (let i = 0; i < 12; i++) a.sfx('lock', { player: i, delay: 2 + i * 0.01 }); }, { lite }); return slim(r); }, false);
  common('everything', pile); console.log(`everything at once: peak ${pile.peak}, ${pile.src} sources, ${pile.dropped} garnish dropped`); if (pile.src > 24) fail('budget broken when busy');
  // Clicks: fade out, pause, switch. The biggest sample-to-sample step must not exceed what the music itself does.
  const click = await run(async () => { const out = []; for (const how of ['stop', 'pause', 'switch']) { const r = await render(4, (a, c) => { a.music('quiet'); c.suspend(2.01).then(() => { if (how === 'stop') a.music(null); else if (how === 'pause') a.pause(true); else a.music('wager'); if (!a._timer) a._timer = 1; c.resume(); }); }, { raw: true }); const d = (from, to) => { let m = 0; for (let i = from * 44100 | 0; i < to * 44100; i++) m = Math.max(m, Math.abs(r.data[i] - 2 * r.data[i - 1] + r.data[i - 2])); return m; }; out.push([how, +(d(1.99, 2.04) / d(0.5, 1.9)).toFixed(2)]); } return out; });
  console.log('step at a cut, against the music itself: ' + click.map((x) => x.join(' ')).join(', ')); click.forEach(([h, x]) => { if (x > 1.5) fail('click on ' + h); });

  console.log('\nTUNES'); col('', 'bars', 'secs', 'notes', 'pitch ok', 'peak', 'loud', 'voice');
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const tunes = await run(() => T.TUNES.map((t) => { const x = Object.assign({}, t); return x; }));
  for (const t of tunes) {
    const r = await run(async (id) => {
      const t = T.TUNES.find((x) => x.id === id), q = 60 / t.bpm, secs = t.notes.reduce((s, n) => s + n[1], 0) * q, r = await render(secs + 0.6, (a) => { a.tune(t.notes, { bpm: t.bpm, voice: t.voice }); }, { lite: true, raw: true }), x = r.data; let at = 0.05, ok = 0, n = 0; const miss = [];
      // YIN-style pitch on the second half of each note
      for (const [m, d] of t.notes) { const len = d * q; if (m) { n++; const e = Math.floor((at + Math.min(len * 0.93, 0.9)) * 44100), W = 1100, max = 700, s = Math.max(0, Math.min(e - W - max, Math.floor((at + len * 0.45) * 44100))); let sum = 0, f = 0; const D = [1]; for (let l = 1; l < max; l++) { let v = 0; for (let j = 0; j < W; j += 1) { const y = x[s + j] - x[s + j + l]; v += y * y; } sum += v; D[l] = v * l / (sum || 1); } for (let l = 12; l < max - 1; l++) if (D[l] < 0.16 && D[l] <= D[l + 1]) { const p = (D[l - 1] - D[l + 1]) / (2 * (D[l - 1] - 2 * D[l] + D[l + 1]) || 1); f = 44100 / (l + p); break; } if (!f) { let b = 12; for (let l = 12; l < max; l++) if (D[l] < D[b]) b = l; f = 44100 / b; } const got = 69 + 12 * Math.log2(f / 440); if (Math.abs(got - m) < 0.4) ok++; else miss.push([n, m, +got.toFixed(1)]); } at += len; }
      const o = slim(r); o.ok = ok; o.n = n; o.miss = miss; return o;
    }, t.id);
    common(t.id, r); col(t.id, t.bars.length, t.secs, r.n, r.ok, r.peak, r.top, t.voice); if (r.ok < r.n) fail(`${t.id}: wrong pitch [note, wanted, heard] ${JSON.stringify(r.miss.slice(0, 6))}`);
    const want = (INCIPIT[t.id] || '').split(' '), got = t.notes.filter((n) => n[0]).map((n) => n[0] % 12); want.forEach((w, i) => { const p = (PC[w[0]] + (w[1] === '#' ? 1 : w[1] === 'b' ? 11 : 0)) % 12; if (p !== got[i]) fail(`${t.id}: note ${i + 1} is not ${w}`); });
    t.bars.forEach((x, i) => { if (i && i < t.bars.length - 1 && Math.abs(x - t.meter) > 1e-6) fail(`${t.id}: bar ${i + 1} has ${x} beats`); });
    if (t.w.length !== 3 || t.w.indexOf(t.title) >= 0 || new Set(tunes.map((x) => x.id)).size !== tunes.length) fail(t.id + ': wrong answers');
  }
} finally { await b.close(); srv.kill(); }

// ---- behaviour, on a fake context with a clock we control ----
console.log('\nBEHAVIOUR');
{
  const { GameAudio, SFX_NAMES, BED_NAMES } = await import('../src/audio/audio.js'); const ok = (c, m) => { if (c) console.log('  ok   ' + m); else fail(m); };
  let a = new GameAudio(); a.unlock(); a.sfx('right'); a.music('lobby'); a.duck(true); a.pause(true); a.pause(false); a.setVolume(0.5, 0.5); let tt = a.tune([[60, 0.2], [62, 0.2]], { bpm: 120 }); const s0 = Date.now(); await tt.done; ok(!a.ready && Date.now() - s0 > 120 && Date.now() - s0 < 700, 'no AudioContext: everything is a no-op and tune() still takes its time');
  const starts = []; let clock = 0, state = 'suspended';
  const param = () => ({ value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ gain: param(), frequency: param(), detune: param(), Q: param(), playbackRate: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect() {}, disconnect() {}, setPeriodicWave() {}, start(t) { starts.push(t); }, stop() {} });
  globalThis.AudioContext = class { constructor() { this.sampleRate = 8000; this.destination = node(); } get state() { return state; } get currentTime() { return clock; } resume() { state = 'running'; return Promise.resolve(); } createBuffer(c, n, r) { const d = new Float32Array(n); return { duration: n / r, getChannelData: () => d }; } createPeriodicWave() { return {}; } };
  for (const k of ['Gain', 'Oscillator', 'BufferSource', 'BiquadFilter', 'Convolver', 'DynamicsCompressor']) AudioContext.prototype['create' + k] = node;
  const mk = () => { const a = new GameAudio({ lite: false }); a._tick = ((f) => function () { f.call(this); if (this._timer) { clearInterval(this._timer); this._timer = 1; } })(a._tick); return a; };
  const go = (a, secs, step = 0.03) => { for (let i = 0; i < secs / step; i++) { clock += step; a._tick(); } };
  a = mk(); a.music('lobby'); a.sfx('right'); go(a, 1); ok(starts.length === 0, 'locked: silent'); a.unlock(); await 0; await 0; go(a, 2); ok(starts.length > 10, 'unlock starts the bed that was asked for');
  a.pause(true); let n = starts.length; go(a, 5); ok(starts.length === n, 'pause stops scheduling'); const pos = a.seq.pos; a.pause(false); ok(Math.abs(clock + 0.05 - a.seq.t0 - pos) < 0.01, 'and picks up in the same place'); go(a, 1);
  n = starts.length; clock += 3600; a._tick(); ok(starts.length - n < 20 && starts.slice(n).every((t) => t >= clock), 'an hour asleep: no burst of old notes'); go(a, 1);
  n = starts.length; go(a, 4 * 3600, 0.05); const S = a.S, late = starts.slice(n).length, q = 60 / 112, b0 = a.seq; ok(S.groups.length < 5 && S.live.length < 60, `four more hours: ${late} notes, ${S.live.length} still held in memory`); ok(Math.abs(b0.when(b0.n) + b0.t0 - clock) < 1.2 && starts.slice(n).every((t, i, r) => t >= clock - 4 * 3600 - 1), 'and still on time');
  tt = a.tune([[60, 1], [62, 1], [64, 2]], { bpm: 120 }); let done = false; tt.done.then(() => { done = true; }); go(a, 1.2); a.pause(true); go(a, 5); await 0; const early = done; a.pause(false); go(a, 1.2); await new Promise((r) => setTimeout(r)); ok(!early && done, 'tune waits through a pause, then resolves');
  tt = a.tune('C4:4', { bpm: 60 }); tt.stop(); await tt.done; ok(true, 'tune.stop() resolves'); a.music('mini'); const m1 = a.want; a.music('mini'); const same = a.want; a.music(null); a.music('mini'); ok(m1 === same && a.want !== m1, 'mini alternates between games, not within one');
  a.music('think', { key: 3 }); const sq = a.seq; a.music('tense'); ok(a.seq === sq && sq.st.tense && sq.st.key === 3, 'tense adds to think without restarting it');
  const w = console.warn; let warns = 0; console.warn = () => warns++; a.sfx('nope'); a.sfx('nope'); a.music('nope'); console.warn = w; ok(warns === 2, 'unknown names warn once');
  n = a.S.groups.length; for (let i = 0; i < 12; i++) a.sfx('lock', { player: { look: i } }); ok(a.S.groups.length - n <= 3, 'twelve lock-ins at once make three sounds'); ok(SFX_NAMES.length > 30 && BED_NAMES.length > 10, `${SFX_NAMES.length} effects, ${BED_NAMES.length} beds`);
}
if (fit) console.log('\ntrim changes ' + JSON.stringify(Object.fromEntries(Object.entries(trims).map(([k, v]) => [k, Math.round(v * 10) / 10]))));
console.log(`\n${bad ? bad + ' problems' : 'audio ok'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(bad ? 1 : 0);
