// Measures all the sound. node tools/audio-check.mjs [part] [names…] [--fit] [--wav dir]
//   beds [names]  the recorded beds: loudness, true peak, layers, the seam of the loop, balance      sfx  every recorded effect
//   mix           transitions, endings, ducking under the voice, hush, pause, a pile-up               behaviour  on a fake clock, in Node
//   old           the synthesiser behind it all and every tune (slow)                                 no part: everything. Exit code 1 = something is wrong
// The rest of this comment is about `old` and `behaviour`.
// Checks: NaN, clipping, silence, loudness against targets, clicks at the end, source budget, render cost, pitch of every tune note,
// and (with a fake context, in Node) locked/missing audio, pause, sleeping tabs and a four-hour run. --fit prints new trims. Nobody's ears are involved.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import fs from 'node:fs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = createRequire((await import('node:child_process')).execSync('npm root -g').toString().trim() + '/')('playwright'); }
const fit = process.argv.includes('--fit'), wav = process.argv.includes('--wav') ? process.argv[process.argv.indexOf('--wav') + 1] : null, t0 = Date.now(); let bad = 0; const trims = {};
const fail = (m) => { bad++; console.log('  FAIL ' + m); };
const words = process.argv.slice(2).filter((x, i, a) => !/^--/.test(x) && a[i - 1] !== '--wav'), PARTS = ['beds', 'sfx', 'mix', 'behaviour', 'old'], part = PARTS.includes(words[0]) ? words.shift() : null, doing = (p) => !part || part === p;
if (doing('beds') || doing('sfx') || doing('mix')) await recorded();

// Loudness targets: K-weighted, with the bass a TV speaker cannot play removed. Loudest 200 ms for effects, average for beds.
const SFX_T = { tick: -25, tock: -25, step: -25, pop: -23, lock: -22, points: -22, squeak: -22, join: -20, chat: -21, snore: -22, sizzle: -23, bubble: -22, swoosh: -22, tickle: -22, drumroll: -18, cymbal: -20, buzz: -17, reveal: -17, right: -17, wrong: -17, timeup: -17, winner: -17 }, SFX_D = -19;
const BED_T = { quiet: -32, buzzwait: -28, think: -27, wager: -26, lobby: -25, scores: -25, finale: -25, mini1: -25, mini2: -25, tense: -25, sting: -21, winner: -22 };
// First notes, typed in separately from src/audio/tunes.js so a slip has to be made twice.
const INCIPIT = { beethoven5: 'G G G Eb F F F D G G G Eb Ab Ab Ab G Eb Eb Eb C', hallelujah: 'D A B A D A B A D D D D D D D D D C# D C# D', elise: 'E D# E D# E B D C A C E A B E G# B C', ode: 'F# F# G A A G F# E D D E F# F# E E', nachtmusik: 'G D G D G D G B D C A C A C A F# A D', turca: 'B A G# A C D C B C E F E D# E B A G# A B A G# A C', tell: 'B B B B B B B B E F# G# B B B B B B E G# F# D# B', cancan: 'D E G F# E A A A B F# G E E E G F# E D D C# B A G F# E D', toreador: 'C D C A A A G A Bb A Bb G C A F D G C', bride: 'F Bb Bb Bb F C A Bb F Bb Eb Eb D C Bb A Bb C', valkyries: 'B F# B D B D B D F# D F# D F# A A D A D F#', danube: 'D D F# A A A A F# F# D D F# A A A A G G C# C# E B', sugarplum: 'G E G F# D# E D D D C# C# C# C C C B E C E B', mountainking: 'B C# D E F# D F# F C# F E C E B C# D E F# D F# B A F# D F# A', spring: 'E G# G# G# F# E B B A G# G# G# F# E B B A G# A B A G# F#', lullaby: 'G G Bb G G Bb G Bb Eb D C C Bb F G Ab F F G Ab', entertainer: 'D D# E C E C E C C D D# E C D E B D C', jingle: 'B B B B B B B D G A B C C C C C B B B B B A A B A D', twinkle: 'C C G G A A G F F E E D D C' };

if (doing('old')) await old();
async function old() {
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
      const c = new OfflineAudioContext(2, Math.ceil(secs * RATE), RATE), a = new A.GameAudio({ ctx: c, lite, look: secs, synth: true }); await act(a, c); clearInterval(a._timer); a._timer = 1;
      const ev = []; for (const v of a.S.live) ev.push([v.t, 1], [v.e, -1]); ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]); let n = 0, src = 0; for (const e of ev) { n += e[1]; src = Math.max(src, n); }
      const last = Math.max(0, ...a.S.live.map((v) => v.e)), s0 = performance.now(), buf = await c.startRendering(), ms = performance.now() - s0, L = buf.getChannelData(0), R = buf.getChannelData(1);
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
  const names = await page.evaluate(() => import('/src/audio/sfx.js').then((m) => m.SFX_NAMES));
  const jobs = [...names.filter((n) => n !== 'buzz').map((n) => [n, n, {}]), ...Array.from({ length: 12 }, (_, i) => ['buzz' + i, 'buzz', { player: i }])], buzz = [];
  for (const [id, name, o] of jobs) {
    const r = await run(async ([n, o, w]) => { const r = await render(4.2, (a) => a.sfx(n, o), { raw: w }); if (w) r.wav = wavOf(r.data); return slim(r); }, [name, o, !!wav]); if (wav) save('sfx-' + id, r.wav);
    const t = SFX_T[name] || SFX_D; common(id, r); col(id, r.peak, r.top, t, r.src, r.last, r.ms); trims[id] = t - r.top; if (Math.abs(t - r.top) > 2) fail(`${id}: ${r.top} dB, wanted ${t}`); if (r.src > 24) fail(id + ': too many sources'); if (r.tail > 0.002) fail(id + ': still sounding after 4 s'); if (name === 'buzz') { buzz.push(r.last); if (r.last > 0.62) fail(id + ': too long'); }
  }
  // Are the twelve buzzers far enough apart? Compare coarse spectrograms.
  const near = await run(async () => {
    const fp = []; for (let i = 0; i < 12; i++) { const r = await render(0.6, (a) => a.sfx('buzz', { player: i }), { raw: true }), v = []; for (let s = 0; s < 10; s++) for (let k = 0; k < 14; k++) { const f = 180 * Math.pow(1.32, k), w = 2 * Math.PI * f / 44100; let re = 0, im = 0; for (let j = 0; j < 2646; j++) { const x = r.data[s * 2646 + j] * (0.5 - 0.5 * Math.cos(j / 2646 * 6.283)); re += x * Math.cos(w * j); im += x * Math.sin(w * j); } v.push(Math.sqrt(Math.hypot(re, im))); } const n = Math.hypot(...v); fp.push(v.map((x) => x / n)); }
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
  common('everything', pile); console.log(`everything at once: peak ${pile.peak}, ${pile.src} sources, ${pile.dropped} garnish dropped`); /* essential (pri 2) sounds may run slightly over the 24 */ if (pile.src > 26) fail('budget broken when busy');
  // Clicks: fade out, pause, switch. The biggest sample-to-sample step must not exceed what the music itself does.
  const click = await run(async () => { const out = []; for (const how of ['stop', 'pause', 'switch']) { const r = await render(4, (a, c) => { a.music('quiet'); c.suspend(2).then(() => { if (how === 'stop') a.music(null); else if (how === 'pause') a.pause(true); else a.music('wager'); clearInterval(a._timer); a._timer = 1; c.resume(); }); }, { raw: true }); const d = (from, to) => { let m = 0; for (let i = from * 44100 | 0; i < to * 44100; i++) m = Math.max(m, Math.abs(r.data[i] - 2 * r.data[i - 1] + r.data[i - 2])); return m; }; out.push([how, +(d(1.98, 2.02) / d(0.5, 1.9)).toFixed(2)]); } return out; });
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
}

// ---- the recordings, through the real mixer ----
async function recorded() {
  const { open, wav: toWav } = await import('./audio-replay.mjs'), os = await import('node:os'), cp = await import('node:child_process'), D = await import('../src/audio/deck.js'), A = await import('../src/audio/audio.js'), tmp = fs.mkdtempSync(os.tmpdir() + '/audio-'); let n = 0;
  const col = (...x) => console.log(x.map((v, i) => (i ? String(v).padStart(9) : String(v).padEnd(15))).join(''));
  /** EBU R128 from ffmpeg: loudness, loudest 0.4 s, true peak */
  const meter = (r, a, b) => { const f = `${tmp}/${n++}.wav`; fs.writeFileSync(f, toWav(r, a, b)); const e = cp.spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr; fs.unlinkSync(f); const m = [...e.matchAll(/M:\s*(-?[\d.]+)/g)].map((x) => +x[1]), end = e.slice(e.lastIndexOf('Summary')); return { I: +(end.match(/I:\s*(-?[\d.]+)/) || [0, -99])[1], M: Math.max(-99, ...m), tp: +(end.match(/Peak:\s*(-?[\d.]+)/) || [0, -99])[1] }; };
  const mono = (r, a, b) => { const o = new Float32Array(Math.floor((b - a) * r.rate)); const s = Math.floor(a * r.rate); for (let i = 0; i < o.length; i++) o[i] = (r.L[s + i] + r.R[s + i]) / 2; return o; }, rms = (x, i = 0, l = x.length) => { let s = 0; for (let j = i; j < i + l; j++) s += x[j] * x[j]; return 10 * Math.log10(s / l + 1e-12); };
  const band = (x, rate, f) => { const w = 2 * Math.PI * f / rate, c = Math.cos(w), al = Math.sin(w) / 1.4, a0 = 1 + al; let p = 0, q = 0, r = 0, s = 0, e = 0; for (const v of x) { const y = (al * v - al * q + 2 * c * r - (1 - al) * s) / a0; q = p; p = v; s = r; r = y; e += y * y; } return 10 * Math.log10(e / x.length + 1e-12); };
  /** the sharpest corner in a stretch: a click is a corner the music does not have anywhere else */
  const corner = (r, a, b) => { let m = 0; for (const x of [r.L, r.R]) for (let i = Math.max(2, Math.floor(a * r.rate)); i < Math.min(x.length, b * r.rate); i++) m = Math.max(m, Math.abs(x[i] - 3 * x[i - 1] + 3 * x[i - 2] - (x[i - 3] || 0))); return m; };
  const say = (r, name) => { [...new Set(r.warns)].forEach((w) => fail(name + ': ' + w)); for (const v of [r.L, r.R]) if (v.some((x) => x !== x)) fail(name + ': NaN'); }, keep = (r, name, a, b) => { if (wav) { fs.mkdirSync(wav, { recursive: true }); fs.writeFileSync(`${wav}/${name}.wav`, toWav(r, a, b)); } };
  // how loud each should be when all of it plays, LUFS. The host speaks at -16
  const T = { titles: -19.5, sting: -20, outro: -20, tojungle: -20, tostudio: -20, roundintro: -22, winner: -20.5, credits: -22, finale: -22.5, quiet: -28, buzzwait: -26, creep: -28, sink: -25, duel: -24.5, wheel: -23 };
  const t = await open(); try {
    if (doing('beds')) {
      console.log('\nRECORDED BEDS   LUFS with all layers, by level 0-3 (loudest 0.4 s), true peak, corner at the seam against the rest, balance dB (below 150, 150-600, 600-2.4k, above 2.4k)'); col('', 'LUFS', 'target', 'lv 0', 'lv 1', 'lv 2', 'lv 3', 'peak dB', 'seam', 'balance');
      const names = Object.keys(D.TRACKS).filter((x) => x.indexOf('-') < 0 && (!words.length || words.includes(x)));
      for (const name of names) {
        const K = D.TRACKS[name], loop = !!K.beats, len = K.len, want = T[name] || -24, secs = loop ? len * 2 + 0.6 : len + 0.3, r = await t.replay([[0, 'music', name, loop ? { level: 3 } : {}]], secs), m = meter(r, 0.03, secs), lv = []; say(r, name); keep(r, name);
        if (loop && Object.keys(K.s).length > 1 && !K.laps) for (const l of [0, 1, 2, 3]) lv.push(l === 3 ? m.I : meter(await t.replay([[0, 'music', name, { level: l }]], Math.min(len, 20)), 0.03, Math.min(len, 20)).I); else lv.push('', '', '', '');
        let seam = ''; if (loop) { const s = 0.03 + len; seam = +(corner(r, s - 0.012, s + 0.012) / Math.max(corner(r, 1, s - 0.3), 1e-6)).toFixed(2); if (seam > 1.1) fail(`${name}: click where the loop closes`); const x = mono(r, s - 0.06, s + 0.06), y = mono(r, 0.5, s - 0.5); let low = 0; const W = Math.floor(r.rate * 0.02), q = []; for (let i = 0; i + W < y.length; i += W) q.push(rms(y, i, W)); q.sort((a, b) => a - b); for (let i = 0; i + W < x.length; i += W / 2) low = Math.min(low, rms(x, i, W)); if (low < q[0] - 6) fail(`${name}: a hole where the loop closes`); }
        const x = mono(r, 0.1, Math.min(secs, len)), all = rms(x), bal = [80, 300, 1200, 4800].map((f) => Math.round(band(x, r.rate, f) - all)); col(name, m.I, want, ...lv, m.tp, seam, '   ' + bal.join(' ')); if (Math.abs(m.I - want) > 1.5) fail(`${name}: ${m.I} LUFS, wanted ${want}`); if (m.tp > -1.5) fail(`${name}: true peak ${m.tp}`); if (bal[0] > Math.max(bal[1], bal[2]) + 9) fail(name + ': nearly all of it is bass');
        for (const w of ['win', 'lose']) if (D.TRACKS[`${name}-${w}`]) { const at = 4.3, e = D.TRACKS[`${name}-${w}`].len, r = await t.replay([[0, 'music', name, { level: 2 }], [at, 'end', w]], at + e + 1), m = meter(r, at, at + e + 0.7), q = corner(r, at - 0.01, at + 0.8) / Math.max(corner(r, 0.5, at - 0.1), corner(r, at + 0.8, at + e)); say(r, name); keep(r, `${name}-${w}`, 1); col('  ' + w, m.I, '', '', '', '', '', m.tp, +q.toFixed(2)); if (m.tp > -1.5) fail(`${name}-${w}: true peak ${m.tp}`); if (rms(mono(r, at + e + 0.8, at + e + 1)) > -55) fail(`${name}-${w}: does not end`); if (!r.out.length || !r.out[0][1]) fail(`${name}-${w}: did not play`); }
      }
    }
    if (doing('sfx')) {
      console.log('\nRECORDED EFFECTS   loudest 0.4 s in LUFS, true peak'); const list = []; for (const x of A.SFX_NAMES) { const own = Object.keys(D.FX).filter((f) => f.replace(/\d$/, '') === x && /\d$/.test(f)); if (own.length) own.forEach((f, i) => list.push([x + i, x, { player: i }])); else list.push([x, x, {}]); }
      for (let k = 0; k < list.length; k += 40) { const l = list.slice(k, k + 40).filter((x) => !words.length || words.includes(x[1])); if (!l.length) continue; const r = await t.replay(l.map(([, x, o], i) => [0.2 + i * 7.5, 'sfx', x, o]), l.length * 7.5 + 0.3); say(r, 'sfx'); l.forEach(([id], i) => { const a = 0.2 + i * 7.5, m = meter(r, a, a + 7.3), x = mono(r, a, a + 7.3); let e = x.length - 1; while (e > 0 && Math.abs(x[e]) < 0.003) e--; col(id, m.M, m.tp, (e / r.rate).toFixed(2) + ' s'); keep(r, 'sfx-' + id, a, a + 7.3); if (m.tp > -1.5) fail(`${id}: true peak ${m.tp}`); if (m.M < -45) fail(id + ': too quiet to hear'); if (m.M > -13) fail(id + ': too loud'); if (e / r.rate > 7) fail(id + ': goes on'); }); }
      const fp = []; const r = await t.replay([0, 1, 2, 3, 4].map((i) => [0.2 + i * 2, 'sfx', 'buzz', { player: i }]), 10.4); for (let i = 0; i < 5; i++) { const v = []; for (let s = 0; s < 8; s++) for (let k = 0; k < 14; k++) { const x = mono(r, 0.2 + i * 2 + s * 0.06, 0.26 + i * 2 + s * 0.06), w = 2 * Math.PI * 180 * Math.pow(1.32, k) / r.rate; let re = 0, im = 0; for (let j = 0; j < x.length; j++) { const y = x[j] * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / x.length)); re += y * Math.cos(w * j); im += y * Math.sin(w * j); } v.push(Math.sqrt(Math.hypot(re, im))); } const q = Math.hypot(...v); fp.push(v.map((x) => x / q)); } let top = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < i; j++) top = Math.max(top, fp[i].reduce((s, x, k) => s + x * fp[j][k], 0)); console.log('closest two of the five buzzers: ' + top.toFixed(3) + ' (1 = the same)'); if (top > 0.93) fail('two buzzers sound alike');
    }
    if (doing('mix')) {
      console.log('\nMIX'); const V = fs.readdirSync(new URL('../voice/', import.meta.url)).filter((f) => /mp3$/.test(f)).slice(0, 6).map((f) => '/voice/' + f); let r;
      for (const f of V) { r = await t.replay([[0.1, 'speak', f]], 6); const m = meter(r, 0, 6); console.log(`  voice ${f} ${m.I} LUFS, true peak ${m.tp}`); if (Math.abs(m.I + 16) > 2) fail('the voice is not at -16'); }
      for (const bed of ['painter', 'lobby', 'think']) { r = await t.replay([[0, 'music', bed, { level: 3 }], [8, 'speech', true], [13, 'speech', false]], 17); const x = (a, b) => meter(r, a, b).I, b = x(3, 8), d = x(8.3, 13), a = x(14.5, 17), hole = band(mono(r, 8.3, 13), r.rate, 2000) - band(mono(r, 3, 8), r.rate, 2000); console.log(`  ${bed} under speech: ${(d - b).toFixed(1)} dB (at 2 kHz ${hole.toFixed(1)}), back to ${(a - b).toFixed(1)} after 1.5 s`); if (d - b > -8 || d - b < -14) fail('ducking should be 9 to 12 dB'); }
      r = await t.replay([[0, 'music', 'sting'], [3.3, 'music', 'think'], [12, 'music', 'painter', { level: 0 }], [15, 'music', 'painter', { level: 1 }], [18, 'music', 'painter', { level: 3 }], [22, 'music', 'hornets', { level: 0 }], [25, 'music', 'hornets', { level: 3 }], [30, 'pause', true], [31, 'pause', false], [34, 'hush', true], [35, 'hush', false], [38, 'end', 'win'], [38.1, 'music', null]], 46); say(r, 'mix'); keep(r, 'mix');
      const seg = []; for (let i = 0; i < 46; i += 0.25) seg.push(Math.round(rms(mono(r, i, i + 0.25)))); console.log('  loudness every quarter second: ' + seg.join(' ')); const cuts = [3.3, 4, 12.3, 15.6, 18.6, 22.4, 25.4, 30, 31, 34, 35, 38.4], ref = corner(r, 5, 11.5); let worst = 0; for (const c of [30, 34]) { const q = corner(r, c - 0.002, c + 0.1) / Math.max(ref, corner(r, c - 1.5, c - 0.05)); worst = Math.max(worst, q); } console.log(`  corner at pause and hush against the music itself: ${worst.toFixed(2)}`); if (worst > 1.4) fail('a click at pause or hush'); if (seg.slice(2, 40).some((v) => v < -60)) fail('a hole between sting and question'); if (Math.max(...seg.slice(4 * 30 + 2, 4 * 31)) > -60) fail('pause does not silence'); if (Math.max(...seg.slice(4 * 34 + 1, 4 * 35 - 1)) > -45) fail('hush does not silence');
      const pile = [[0, 'music', 'finale', { level: 3 }], [0, 'place', 'studio'], [1.5, 'speak', V[0]]]; [['winner', 1], ['cheer', 1], ['applausebig', 1.1], ['crash', 1.4], ['gong', 1.5], ['buzz', 1.6], ['right', 1.7], ['points', 1.7], ['timeup', 1.8], ['roar', 2], ['drumroll', 2]].forEach(([n, d]) => pile.push([d, 'sfx', n, {}])); for (let i = 0; i < 5; i++) { pile.push([2.5 + i * 0.01, 'sfx', 'lock', { player: i }]); for (let k = 0; k < 12; k++) pile.push([3 + k * 0.17 + i * 0.03, 'sfx', k % 2 ? 'hit' : 'step', { player: i }]); }
      r = await t.replay(pile, 7); say(r, 'pile'); keep(r, 'pile'); let m = meter(r, 0, 7); console.log(`  everything at once: ${m.I} LUFS, true peak ${m.tp}`); if (m.tp > -1.5) fail('clips when busy');
      for (const p of A.PLACE_NAMES) { r = await t.replay([[0, 'place', p]], 24); say(r, p); m = meter(r, 4, 24); console.log(`  ${p.padEnd(8)} ${m.I} LUFS, true peak ${m.tp}, corner ${corner(r, 4, 24).toFixed(3)}`); keep(r, 'place-' + p); if (m.I > -33 || m.I < -48) fail(p + ' should be very low'); }
      r = await t.replay([[0, 'loop', 'a', 'buzz', { vol: 0.4 }], [6, 'loopset', 'a', { vol: 1, pitch: 1 }], [9, 'loopstop', 'a']], 10.5); say(r, 'loop'); console.log(`  buzz ${meter(r, 1, 6).I} LUFS calm, ${meter(r, 6.6, 9).I} angry, ${rms(mono(r, 10, 10.5)).toFixed(0)} dB after stop`); if (rms(mono(r, 10, 10.5)) > -70) fail('the loop goes on');
    }
    const ms = (await t.replay([[0, 'music', 'finale', { level: 3 }], [0, 'place', 'studio']], 60)).ms / 60; console.log(`\nbusy music costs ${ms.toFixed(2)} ms of processor per second of sound on this machine`);
  } finally { await t.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
}

if (doing('behaviour')) await behaviour();
async function behaviour() {
// ---- behaviour, on a fake context with a clock we control ----
console.log('\nBEHAVIOUR');
{
  const { GameAudio, SFX_NAMES, BED_NAMES } = await import('../src/audio/audio.js'); const ok = (c, m) => { if (c) console.log('  ok   ' + m); else fail(m); };
  let a = new GameAudio(); a.unlock(); a.sfx('right'); a.music('lobby'); a.duck(true); a.pause(true); a.pause(false); a.setVolume(0.5, 0.5); let tt = a.tune([[60, 0.2], [62, 0.2]], { bpm: 120 }); const s0 = Date.now(); await tt.done; ok(!a.ready && Date.now() - s0 > 120 && Date.now() - s0 < 700, 'no AudioContext: everything is a no-op and tune() still takes its time');
  const starts = []; let clock = 0, state = 'suspended';
  const param = () => ({ value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {}, setValueCurveAtTime() {} });
  const node = () => ({ gain: param(), frequency: param(), detune: param(), Q: param(), playbackRate: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect() {}, disconnect() {}, setPeriodicWave() {}, start(t) { starts.push(t); }, stop() {} });
  globalThis.AudioContext = class { constructor() { this.sampleRate = 8000; this.destination = node(); } get state() { return state; } get currentTime() { return clock; } resume() { state = 'running'; return Promise.resolve(); } createBuffer(c, n, r) { const d = new Float32Array(n); return { duration: n / r, getChannelData: () => d }; } createPeriodicWave() { return {}; } };
  for (const k of ['Gain', 'Oscillator', 'BufferSource', 'BiquadFilter', 'Convolver', 'DynamicsCompressor']) AudioContext.prototype['create' + k] = function () { return Object.assign(node(), { context: this, type: '' }); };
  const mk = (o) => { const a = new GameAudio({ lite: false, ...o }); a._tick = ((f) => function () { f.call(this); if (this._timer) { clearInterval(this._timer); this._timer = 1; } })(a._tick); return a; };
  const go = (a, secs, step = 0.03) => { for (let i = 0; i < secs / step; i++) { clock += step; a._tick(); } };
  a = mk(); a.music('lobby'); a.sfx('right'); go(a, 1); ok(starts.length === 0, 'locked: silent'); a.unlock(); await 0; await 0; go(a, 2); ok(starts.length > 10, 'unlock starts the bed that was asked for');
  a.pause(true); let n = starts.length; go(a, 5); ok(starts.length === n, 'pause stops scheduling'); const pos = a.seq.pos; a.pause(false); ok(Math.abs(clock + 0.05 - a.seq.t0 - pos) < 0.01, 'and picks up in the same place'); go(a, 1);
  n = starts.length; clock += 3600; a._tick(); ok(starts.length - n < 20 && starts.slice(n).every((t) => t >= clock), 'an hour asleep: no burst of old notes'); go(a, 1);
  n = starts.length; go(a, 4 * 3600, 0.05); const S = a.S, late = starts.slice(n).length, q = 60 / 112, b0 = a.seq; ok(S.groups.length < 5 && S.live.length < 60, `four more hours: ${late} notes, ${S.live.length} still held in memory`); ok(Math.abs(b0.when(b0.n) + b0.t0 - clock) < 1.2 && starts.slice(n).every((t, i, r) => t >= clock - 4 * 3600 - 1), 'and still on time');
  tt = a.tune([[60, 1], [62, 1], [64, 2]], { bpm: 120 }); let done = false; tt.done.then(() => { done = true; }); go(a, 1.2); a.pause(true); go(a, 5); await 0; const early = done; a.pause(false); go(a, 1.2); await new Promise((r) => setTimeout(r)); ok(!early && done, 'tune waits through a pause, then resolves');
  tt = a.tune('C4:4', { bpm: 60 }); tt.stop(); await tt.done; ok(true, 'tune.stop() resolves'); a.music('mini'); const m1 = a.want; a.music('mini'); const same = a.want; a.music(null); a.music('mini'); ok(m1 === same && a.want !== m1, 'mini alternates between games, not within one');
  a.music('think', { key: 3 }); const sq = a.seq; a.music('tense'); ok(a.seq === sq && sq.st.tense && sq.st.key === 3, 'tense adds to think without restarting it');
  const w = console.warn; let warns = 0; console.warn = () => warns++; a.sfx('nope'); a.sfx('nope'); a.music('nope'); console.warn = w; ok(warns === 2, 'unknown names warn once');
  { // the recorded side, on the same fake clock, with files that are always there
    const { Library, TRACKS, PAD } = await import('../src/audio/deck.js'), lib = new Library(false); Object.defineProperty(lib, 'able', { value: true }); AudioContext.prototype.decodeAudioData = () => {}; const buf = (f, d) => ({ duration: d, sampleRate: 8000, numberOfChannels: 2, getChannelData: () => new Float32Array(800), f }); lib.load = async (c, fs) => { await 0; fs.forEach((f) => { lib.buf[f] = lib.buf[f] || buf(f, 200); }); }; lib.bytes = () => Promise.resolve();
    const b = mk({ lib }); b.unlock(); await 0; b._tick();
    b.music('painter', { level: 0 }); ok(b._wait && b._wait.name === 'painter', 'a bed that is not loaded yet is waited for'); for (let i = 0; i < 6; i++) await 0; b._tick(); ok(b.seq && b.seq.recorded && !b._wait, 'and starts as soon as it is there'); const on = (k) => b.seq.set[k] > 0; go(b, 3); ok(on('a') && !on('c') && !on('d'), 'level 0: the ground layer only'); const d = b.seq; b.music('painter', { level: 3 }); go(b, 2); ok(b.seq === d && on('b') && on('c') && on('d'), 'level 3: all of it, in the same bed');
    const pos = d.place(clock); b.pause(true); go(b, 9); b.pause(false); go(b, 0.1); ok(Math.abs(b.seq.place(clock) - pos - 0.1) < 0.12, 'a pause keeps the place'); b.music('hornets', { level: 0 }); for (let i = 0; i < 6; i++) await 0; go(b, 2); b.preload('hornets-win'); for (let i = 0; i < 6; i++) await 0; const h = b.seq; b.music('hornets', { level: 3 }); go(b, 2); ok(h.seg.r > 1.15, 'hornets get faster with the level');
    const s = b.end('win'); ok(s > 3 && s < 9 && b.seq.name === 'hornets-win', `end('win') plays the ending (${s.toFixed(1)} s)`); b.music(null); ok(!b.seq.over, 'music(null) lets it ring'); go(b, 9); ok(b.seq.over, 'and it ends by itself'); ok(b.end('win') === 0, 'end() with nothing playing is harmless');
    b.music('sting'); for (let i = 0; i < 6; i++) await 0; b._tick(); go(b, 2.4); b.music('think'); for (let i = 0; i < 6; i++) await 0; b._tick(); const at = b.seq.at || b.seq.seg.t; ok(b.seq.name === 'think', 'a sting hands over to the question'); ok(at > clock - 0.1, 'on its landing'); go(b, 40); ok(b.seq.lap === 0 && b.seq.set.b > 0 && b.seq.set.c > 0 && !b.seq.set.d, 'think climbs by itself, but never into the last-seconds layer'); b.music('tense'); go(b, 2); ok(b.seq.set.d > 0, 'tense does that');
    { // the jungle's own effects
      const { JUNGLE } = await import('../src/audio/jungle.js'), rest = async () => { for (let i = 0; i < 6; i++) await 0; }; b.music(null); b.place('water'); await rest(); go(b, 3); ok(b.wild && lib.buf['sfx-jungle'], 'an arena brings the jungle effects with it'); b.sfx('hit'); ok(b._had.thwack && b.voices.length === 1, 'an old name means the new sound there'); { const w = console.warn, said = []; console.warn = (m) => said.push(m); SFX_NAMES.forEach((x) => { go(b, 0.3, 0.1); b.sfx(x, { player: 1 }); }); console.warn = w; ok(!said.length, `all ${SFX_NAMES.length} names play there ${said.slice(0, 3)}`); }
      let same = 0, last = -1; const seen = new Set(); for (let i = 0; i < 80; i++) { go(b, 0.12); b.sfx('footstone', { player: i % 5 }); const k = b._had.footstone.k; same += k === last; last = k; seen.add(k); } ok(!same && seen.size === JUNGLE.footstone[4].length, 'every take gets its turn, never twice running');
      const names = Object.keys(JUNGLE).filter((x) => !/loop$/.test(x)); let most = 0; for (let i = 0; i < 300; i++) { go(b, 0.03, 0.03); b.sfx(names[(i * 7) % names.length], { player: i % 5 }); most = Math.max(most, b.voices.filter((v) => v.end > clock).length); } ok(most === 8, `a pile-up: ${most} at once and no more`); go(b, 1); b.sfx('thwack'); ok(clock - b._had.thwack.t.slice(-1)[0] < 0.1 && b.voices.some((v) => v.pri > 3), 'and a blow always gets in');
      n = starts.length; const keep = lib.buf['sfx-jungle'], load = lib.load; lib.load = () => Promise.reject(new Error('gone')); delete lib.buf['sfx-jungle']; go(b, 2); names.forEach((x) => { go(b, 0.5); b.sfx(x); }); ok(starts.length - n >= names.length, 'without its file every one of them still makes a sound'); lib.load = load; lib.buf['sfx-jungle'] = keep; const sw = b.loop('buzz', { vol: 0.5, near: 0.2 }); sw.set({ near: 1 }); sw.stop(); b.loop('boulder', { vol: 1 }).stop(); b.place('studio'); await rest(); ok(!b.wild, 'back in the studio the old names are what they were');
    }
    b.speech(true); b.speech(true); ok(b._down, 'speech down'); b.speech(false); ok(!b._down, 'speech up'); const l = b.loop('buzz', { vol: 0.3 }); l.set({ pitch: 1 }); l.stop(); l.stop(); l.set({ vol: 1 }); ok(b.loops.length === 0, 'a loop can be stopped twice'); lib.bad['duel-a'] = 2; b.music('duel'); ok(b.seq && !b.seq.recorded, 'a file that will not come: the synthesiser plays instead'); b.music(null); a = mk(); a.unlock(); await 0; a._tick();
  }
  n = a.S.groups.length; for (let i = 0; i < 12; i++) a.sfx('lock', { player: { look: i } }); ok(a.S.groups.length - n <= 3, 'twelve lock-ins at once make three sounds'); n = 0; ok(SFX_NAMES.length > 30 && BED_NAMES.length > 10, `${SFX_NAMES.length} effects, ${BED_NAMES.length} beds`);
}
}
if (fit) console.log('\ntrim changes ' + JSON.stringify(Object.fromEntries(Object.entries(trims).map(([k, v]) => [k, Math.round(v * 10) / 10]))));
console.log(`\n${bad ? bad + ' problems' : 'audio ok'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(bad ? 1 : 0);
