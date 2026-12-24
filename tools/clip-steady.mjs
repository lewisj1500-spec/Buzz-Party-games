// The slow and exact way to film (clip-sound.mjs --steady 1). The page has no time of its own: it is given 1/fps of a second, everything it has asked for is waited for, the picture is taken, and so on.
// Chance is the same every time as well, so every run is the same evening: the same words, answers, cuts. That is why several processes can share one film: everybody lives through all of it and takes only the pictures that nobody else has.
// Only how somebody holds their head while they wait can differ a little, so the work is shared out from one cut of the camera to another, where nobody sees it.
// In the folder: 0007.jpg the picture · 3.lock who is at work on lot 3 (a process that has died doesn't count: its lot is filmed again) · 3.done · 3.at what the page looked like at its start, to see that it really is the same film · film.json how long it is and what is heard
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import fs from 'node:fs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** runs in the TV's page: the players take their seats, every sound is written down with its show time, and the show starts */
export const ears = ({ k, names, play }) => {
  const a = game.audio, log = (window.__log = []), t = () => game.clock.t() / 1000, flat = (o) => (o && o.player && typeof o.player === 'object' ? { ...o, player: o.player.look } : o); let n = 0, inside = 0;
  for (const m of ['music', 'sfx', 'end', 'hush', 'place', 'speech', 'setVolume', 'tune']) if (a[m]) { const w = a[m].bind(a); a[m] = (...x) => { if (!inside) log.push([t(), m, ...x.map(flat)]); inside++; try { return w(...x); } finally { inside--; } }; }
  const beat = a._tick.bind(a); a._tick = () => { inside++; try { beat(); } finally { inside--; } }; /* what a bed does by itself (then) it does again in the replay */ a.duck = (on) => a.speech(on); const loop = a.loop.bind(a); a.loop = (name, o) => { const id = 'l' + n++, h = loop(name, o); log.push([t(), 'loop', id, name, { ...o }]); return { set: (q) => { log.push([t(), 'loopset', id, { ...q }]); h.set(q); }, stop: () => { log.push([t(), 'loopstop', id]); h.stop(); } }; };
  const fly = a.flight && a.flight.bind(a); if (fly) a.flight = (to) => { const id = 'f' + n++; inside++; const h = fly(to); inside--; log.push([t(), 'flight', id, to]); return { open: () => { log.push([t(), 'flightopen', id]); h.open(); }, stop: () => { log.push([t(), 'loopstop', id]); h.stop(); } }; };
  const cue = a.cue && a.cue.bind(a); if (cue) a.cue = (name, o) => { const id = 'c' + n++; inside++; const h = cue(name, o); inside--; log.push([t(), 'cue', id, name, o]); return { hit: (w) => { log.push([t(), 'cuehit', id, w]); h.hit(w); }, stop: () => { log.push([t(), 'loopstop', id]); h.stop(); } }; };
  const load = a.load.bind(a), speak = a.speak.bind(a); a.load = (u) => load(u).then((x) => { if (x) x.__url = u; return x; }); a.speak = (x) => { const v = speak(x); if (v) { const from = t(); v.at = () => Math.min(v.secs, t() - from); /* his mouth goes by the show's clock, like everything else in the picture */ log.push([t(), 'speak', [].concat(x).map((p) => [(p.clip || p).__url, p.gap || 0])]); const stop = v.stop; v.stop = () => { log.push([t(), 'hushhost']); stop(); }; } return v; };
  a.unlock(); a.music(a.want || 'lobby');
  for (let i = 0; i < k; i++) game.addBot(); game.players.forEach((q, i) => { q.skill = 0.6 + Math.random() * 0.3; if (names[i]) q.name = names[i]; }); game.tv.seats(game.players); const w = game.tv.world, r = w.r.render.bind(w.r); let on = false; window.__raw = () => { const F = w.film; on = true; try { if (!F || F.sees()) r(w.scene, w.camera); if (F) F.draw(w.r); } finally { on = false; } }; w.r.render = (s, c) => { if (on || game.clock.paused || (s === w.scene && c !== w.camera) /* a photo for the newspaper */ || (s !== w.scene && !(w.film && (s === w.film.scene || s === w.film.sheet)))) r(s, c); }; /* the show's own frames are not drawn, only the filmed ones */ if (play) (0, eval)(play); else game.run();
};
/** what is heard from t0 to the end, and what was already going on by then: the last bed and place before it */
export function heard(log, t0) {
  const base = log.length ? Math.max(log[0][0], t0 - 30) : t0, before = log.filter((e) => e[0] < base), state = ['music', 'place'].map((m) => before.filter((e) => e[1] === m).pop()).filter(Boolean).map((e) => [0, ...e.slice(1)]);
  return { log: [...state, ...log.filter((e) => e[0] >= base).map((e) => [e[0] - base, ...e.slice(1)])], from: t0 - base };
}

/** runs before anything else in the page */
export function before(seed) {
  const raf = requestAnimationFrame.bind(window), later = setTimeout.bind(window), ids = new Map(), count = new Map(); let open = 0, ms = -1; window.__raf = raf; window.__from = 0;
  // Chance: one row of numbers for every place in the code that asks, and once the film runs a new one every millisecond. So one draw more or less somewhere changes nothing anywhere else.
  Math.random = () => {
    const deep = Error.stackTraceLimit; Error.stackTraceLimit = 5; const s = new Error().stack; Error.stackTraceLimit = deep; let id = ids.get(s); if (id === undefined) { const q = s.replace(/localhost:\d+/g, ''); id = seed | 0; for (let i = 0; i < q.length; i++) id = Math.imul(id ^ q.charCodeAt(i), 16777619); ids.set(s, id); }
    const m = window.__from ? Date.now() - window.__from : 0; if (m !== ms) { ms = m; count.clear(); } const n = (count.get(id) || 0) + 1; count.set(id, n);
    let t = (id + Math.imul(m + 1, 0x9e3779b1) + Math.imul(n, 0x6d2b79f5)) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // what is on its way: files, sounds and pictures being unpacked
  const hold = (p) => { open++; const off = () => later(() => { open--; }, 0); p.then(off, off); return p; }, wrap = (o, m) => { if (!o || !o[m]) return; const f = o[m]; o[m] = function (...a) { const p = f.apply(this, a); return p && p.then ? hold(p) : p; }; };
  wrap(window, 'fetch'); wrap(window, 'createImageBitmap'); for (const m of ['arrayBuffer', 'json', 'text', 'blob']) wrap(Response.prototype, m); wrap(ReadableStreamDefaultReader.prototype, 'read'); wrap(BaseAudioContext.prototype, 'decodeAudioData'); wrap(OfflineAudioContext.prototype, 'startRendering'); wrap(HTMLImageElement.prototype, 'decode');
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) { if (v) hold(new Promise((r) => { this.addEventListener('load', r, { once: true }); this.addEventListener('error', r, { once: true }); later(r, 8000); })); src.set.call(this, v); } });
  window.__open = () => open + (document.fonts && document.fonts.status === 'loading' ? 1 : 0);
  // shaders are asked for one after the other: how long the graphics card needs for them must not change the film
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (C) { const get = C.prototype.getExtension; C.prototype.getExtension = function (n) { return /parallel_shader/.test(n) ? null : get.call(this, n); }; }
}
/** the page draws once per picture and not sixty times a second: a TV that shows exactly this film. Runs after the clock has been put in */
export function frames(start) {
  performance.now = () => Date.now() - start; /* its own would begin with the few ms that loading has really taken */ let q = new Map(), id = 0; window.requestAnimationFrame = (f) => { q.set(++id, f); return id; }; window.cancelAnimationFrame = (i) => { q.delete(i); };
  window.__frame = () => { const now = q, t = performance.now(); q = new Map(); for (const [i, f] of now) { const cancel = window.cancelAnimationFrame; window.cancelAnimationFrame = (k) => { now.delete(k); cancel(k); }; try { f(t); } catch (e) { console.error(e); } window.cancelAnimationFrame = cancel; } };
}
/** CSS has a clock of its own: every animation is held and moved on by hand */
export function css() {
  const mine = new WeakSet(); let last = performance.now(); const tick = () => {
    const t = performance.now(), dt = t - last; last = t; for (const a of document.getAnimations()) { if (!mine.has(a)) { if (a.playState === 'paused') continue; a.pause(); a.currentTime = 0; mine.add(a); continue; } const now = (a.currentTime || 0) + dt, end = a.effect ? a.effect.getComputedTiming().endTime : 0; if (now >= end) a.finish(); else a.currentTime = now; } requestAnimationFrame(tick);
  }; tick();
}

const LOT = 1 /* seconds a lot has at least */, START = Date.UTC(2026, 0, 3, 20), LONG = 20 * 60e3;
export async function film({ round, out, dir, bots, skip, secs, fps, W, H, cond, opt, sound, join }) {
  const every = +opt('every', 1), has = (f) => fs.existsSync(`${dir}/${f}`), put = (f, x) => { fs.writeFileSync(`${dir}/${f}.${process.pid}`, x); fs.renameSync(`${dir}/${f}.${process.pid}`, `${dir}/${f}`); }, until = opt('until');
  const alive = (f) => { try { const pid = +fs.readFileSync(`${dir}/${f}`); return pid === process.pid || /clip-sound/.test(fs.readFileSync(`/proc/${pid}/cmdline`)) ? pid : 0; } catch (e) { return 0; } };
  const claim = (f) => { for (let i = 0; i < 3; i++) try { fs.writeFileSync(`${dir}/${f}`, String(process.pid), { flag: 'wx' }); return true; } catch (e) { const who = alive(f); if (who) return who === process.pid; fs.rmSync(`${dir}/${f}`, { force: true }); } return false; };
  const total = () => (has('film.json') ? JSON.parse(fs.readFileSync(`${dir}/film.json`)) : null), left = () => { const j = total(); if (!j) return null; const l = []; for (let k = 0; k < j.lots; k++) if (!has(k + '.done')) l.push(k); return l; };
  const finish = async () => { const j = total(); if (!claim('join.lock')) return; await sound(j.log, j.from, j.secs + +opt('hold', 0), `${dir}/sound.wav`); if (opt('log')) fs.writeFileSync(opt('log'), JSON.stringify(j)); join(`${dir}/%04d.jpg`, fps / every, j.secs); fs.rmSync(`${dir}/join.lock`); console.log(`${out}: ${j.n} pictures, ${j.secs.toFixed(1)} s, ${j.log.filter((e) => e[0] >= j.from).length} sounds in it`); if (!opt('keep')) fs.rmSync(dir, { recursive: true, force: true }); };

  const walk = async () => {
    const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), port = 9500 + Math.floor(Math.random() * 400), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' });
    const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] }), stop = () => { srv.kill(); b.close().finally(() => process.exit(1)); }; process.once('SIGTERM', stop); process.once('SIGINT', stop);
    try {
      await sleep(600); const p = await b.newPage({ viewport: { width: W, height: H } }), net = new Set(); p.setDefaultTimeout(240000); p.on('pageerror', (e) => console.log('ERR', e.message)); if (opt('say')) p.on('console', (m) => console.log(m.type() + ': ' + m.text()));
      p.on('request', (r) => net.add(r)); for (const e of ['requestfinished', 'requestfailed']) p.on(e, (r) => net.delete(r));
      const settled = async () => { for (let calm = 0, t = Date.now(); calm < 2;) { if (net.size || await p.evaluate(() => __open())) { calm = 0; await sleep(6); if (Date.now() - t > 60000) { console.log('still open after a minute:', [...net].map((r) => r.url()).join(' ') || 'something in the page'); net.clear(); break; } } else calm++; } };
      await p.addInitScript(before, +opt('seed', 5)); await p.clock.install({ time: START }); await p.addInitScript(frames, START); await p.clock.pauseAt(START + 1000); let spent = 0; const pass = async (ms) => { spent += ms; await p.clock.runFor(ms); await p.evaluate(() => __frame()); await settled(); }, till = async (js) => { while (!(await p.evaluate(js))) { if (spent > LONG) throw new Error('never true: ' + js); await pass(50); } };
      const started = Date.now(); await p.goto(`http://localhost:${port}/?net=bc&code=CLIPS&round=${round}&gfx=${opt('gfx', 'high')}&res=1&ready=0${opt('query') ? '&' + opt('query') : ''}`); await settled(); await p.evaluate(css); await till('!!(window.game && game.tv.join)');
      await p.evaluate(ears, { k: bots, names: opt('names', 'Lewis,Sam,Priya,Tom,Chloe').split(','), play: opt('play', '') }); await till(`!!(${cond || "game.ctx && game.ctx.round.id !== 'open' && document.querySelector('.countin .go')"})`); if (skip) await pass(skip);
      const shoot = () => p.evaluate(() => new Promise((r) => __raf(() => { __raw(); r(); })));
      await p.evaluate(() => { window.__from = Date.now(); }); await pass(400); await p.evaluate(() => { window.__rolling = 1; }); if (cond) await till('!!window.__take || !window.__ready'); // a scene of its own (evening-clip.mjs) waits for __rolling, and says __take when it begins
      console.log(`ready after ${Math.round((Date.now() - started) / 1000)} s, ${spent} ms of its own time`);
      const look = () => p.evaluate((until) => { const c = game.tv.world.camera, m = c.matrixWorld.elements; return { t: game.clock.t() / 1000, show: game.phase === 'show', stop: until ? !!(0, eval)(until) : false, at: [__log.length, document.body.innerText.length, c.fov, m[8], m[9], m[10], m[12], m[13], m[14]].map((x) => Math.round(x * 1e4) / 1e4).join(' ') }; }, until);
      let t0, last, end = Infinity, i = 0, n = 0, k = -1, since = 0, was = null, cut = false, mine = false, warm = false, took = 0, shot = 0; const note = opt('note'); let said = ''; const over = () => { if (mine) { put(k + '.done', ''); fs.rmSync(`${dir}/${k}.lock`, { force: true }); console.log(`lot ${k} (from ${(since / fps).toFixed(1)} s to ${(i / fps).toFixed(1)} s): ${shot} pictures${shot ? `, ${(took / shot / 1000).toFixed(2)} s each` : ''}`); } mine = false; took = shot = 0; };
      for (let done = 0; ; i++) {
        const s = await look(); if (!i) t0 = s.t; if (!s.show) break; last = s.t; if (note) { const x = String(await p.evaluate(note)); if (x !== said) console.log((last - t0).toFixed(2), said = x); }
        const cam = s.at.split(' ').slice(2).map(Number); cut = cut || !was || Math.hypot(cam[4] - was[4], cam[5] - was[5], cam[6] - was[6]) > 0.7 || cam[1] * was[1] + cam[2] * was[2] + cam[3] * was[3] < 0.95 || Math.abs(cam[0] - was[0]) > 6; was = cam;
        if (k < 0 || (cut && i - since >= LOT * fps && i % every === 0)) {
          cut = false; if (k >= 0) over(); k++; since = i; mine = !has(k + '.done') && claim(k + '.lock'); warm = false; const at = `${n} ${s.at}`;
          if (!has(k + '.at')) put(k + '.at', at); else { const old = String(fs.readFileSync(`${dir}/${k}.at`)); if (old !== at) console.log(`lot ${k} is not the same film: ${old} / ${at}`); }
        }
        if (i % every === 0) { if (mine) { if (!warm) { await shoot(); warm = true; } const a = Date.now(); await shoot(); const pic = await p.screenshot({ type: 'jpeg', quality: 90 }); put(`${String(n).padStart(4, '0')}.jpg`, pic); took += Date.now() - a; shot++; } n++; }
        if (last - t0 >= secs - 0.5 / fps || last >= end) break; if (s.stop && end === Infinity) end = last + 0.8; const ms = Math.round((i + 1) * 1000 / fps) - done; done += ms; await pass(ms);
      }
      over(); const h = heard(await p.evaluate(() => __log), t0), j = { ...h, n, lots: k + 1, secs: n * every / fps }; const old = total(); if (!old) put('film.json', JSON.stringify(j)); else if (old.n !== n || old.log.length !== j.log.length) console.log(`the film has another length or other sounds than before: ${old.n} ${old.log.length} / ${n} ${j.log.length}`);
    } finally { process.off('SIGTERM', stop); process.off('SIGINT', stop); await b.close(); srv.kill(); }
  };
  for (let lap = 0; lap < 4; lap++) { let l = left(); if (!l || l.some((k) => !alive(k + '.lock'))) await walk(); l = left(); if (l && !l.length) { await finish(); return 0; } if (l && l.every((k) => alive(k + '.lock'))) { console.log('the rest is being filmed by others: ' + l.join(' ')); return 0; } }
  console.log('not finished: ' + left()); return 1;
}
