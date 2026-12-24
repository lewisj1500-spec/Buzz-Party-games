// Plays a list of timed calls to GameAudio through an offline context, faster than life. Used by audio-check.mjs and clip-sound.mjs.
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');

/** runs in the page. log: [[seconds, method, ...args]]; speak takes a url, loops are [t,'loop',id,name,o] [t,'loopset',id,o] [t,'loopstop',id], a run through the leaves [t,'flight',id,to] [t,'flightopen',id] [t,'loopstop',id], the music of a scene [t,'cue',id,name,o] [t,'cuehit',id,what] [t,'loopstop',id] */
async function inPage({ log, secs, lite, synth, rate }) {
  const A = await import('/src/audio/audio.js'), D = await import('/src/audio/deck.js'), R = rate || 44100, c = new OfflineAudioContext(2, Math.ceil(secs * R), R), a = new A.GameAudio({ ctx: c, lite: !!lite, synth: !!synth, look: 0.25 }), warns = [], w = console.warn; console.warn = (m) => { warns.push(String(m)); };
  const off = (f) => { if (a._timer) { clearInterval(a._timer); a._timer = 1; } return f; }; a._boot(); const beds = [...new Set(log.filter((e) => e[1] === 'music' && e[2]).map((e) => (e[2] === 'tense' ? 'think' : e[2])))].reduce((l, n) => l.concat(n === 'mini' ? ['mini1', 'mini2'] : [n]), []);
  if (!synth) { a.lib.budget = 1e9; const f = ['sfx', 'crowd', 'sfx-jungle', 'sfx-trail', 'sfx-mouths', ...log.filter((e) => e[1] === 'cue').map((e) => 'cue-' + e[3]), ...beds.reduce((l, n) => l.concat(D.filesOf(n), D.filesOf(n + '-win'), D.filesOf(n + '-lose')), []), ...log.filter((e) => e[1] === 'place' && e[2]).map((e) => 'amb-' + (e[2] === 'studio' ? 'murmur' : e[2]))]; for (const x of new Set(f)) await a.lib.load(c, [x]).catch((e) => warns.push(x + ': ' + e.message)); }
  const clips = {}; for (const u of new Set(log.filter((e) => e[1] === 'speak').map((e) => e[2]))) clips[u] = await a.load(u);
  const Q = 128 / R, at = new Map(), put = (t, f) => { const q = Math.max(0, Math.round(t / Q)); if (q * Q >= secs - 0.01) return; if (!at.has(q)) at.set(q, []); at.get(q).push(f); }, loops = {}; let talk = null; const out = [];
  for (const [t, m, ...x] of log) put(t, () => { let r; if (m === 'speak') { if (clips[x[0]]) talk = a.speak(clips[x[0]]); } else if (m === 'hushhost') { if (talk) talk(); talk = null; } else if (m === 'loop') loops[x[0]] = a.loop(x[1], x[2]); else if (m === 'flight') loops[x[0]] = a.flight(x[1]); else if (m === 'flightopen') loops[x[0]].open(); else if (m === 'cue') loops[x[0]] = a.cue(x[1], x[2]); else if (m === 'cuehit') loops[x[0]].hit(x[1]); else if (m === 'loopset') loops[x[0]].set(x[1]); else if (m === 'loopstop') loops[x[0]].stop(); else r = a[m](...x); if (typeof r === 'number') out.push([m, r]); });
  for (let t = 0; t < secs; t += 0.05) put(t, () => { a._tick(); });
  for (const [q, fs] of at) { const go = () => { fs.forEach((f) => { try { f(); } catch (e) { warns.push(e.stack); } }); a._tick(); off(); }; if (q === 0) go(); else c.suspend(q * Q).then(() => { go(); c.resume(); }); }
  const t0 = performance.now(), b = await c.startRendering(), ms = performance.now() - t0; console.warn = w; const L = b.getChannelData(0), r = b.getChannelData(1), o = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { o[2 * i] = L[i]; o[2 * i + 1] = r[i]; }
  const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { data: btoa(s), warns, out, ms, rate: R };
}
/** a page on this server, ready to replay. → { replay(log, secs, o) → {L, R, rate, warns, ms}, page, close } */
export async function open() {
  const port = 9000 + Math.floor(Math.random() * 900), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' }), b = await pw.chromium.launch(); await new Promise((r) => setTimeout(r, 500));
  const page = await b.newPage(); page.setDefaultTimeout(300000); await page.goto(`http://localhost:${port}/play.html`);
  return { page, close: async () => { await b.close(); srv.kill(); }, replay: async (log, secs, o = {}) => { const r = await page.evaluate(`(${inPage})(${JSON.stringify({ log, secs, ...o })})`), d = Buffer.from(r.data, 'base64'), f = new Float32Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.length)), n = f.length / 2, L = new Float32Array(n), R = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; } return { L, R, rate: r.rate, warns: r.warns, ms: r.ms, out: r.out }; } };
}
export function wav({ L, R, rate }, from = 0, to = L.length / rate) {
  const a = Math.floor(from * rate), n = Math.min(L.length, Math.floor(to * rate)) - a, h = Buffer.alloc(44 + n * 4); h.write('RIFF', 0); h.writeUInt32LE(36 + n * 4, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(n * 4, 40);
  const q = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767))); for (let i = 0; i < n; i++) { h.writeInt16LE(q(L[a + i]), 44 + i * 4); h.writeInt16LE(q(R[a + i]), 46 + i * 4); } return h;
}
