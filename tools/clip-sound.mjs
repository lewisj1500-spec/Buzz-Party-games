// A clip of the game with its sound. The show clock is frozen between pictures and every call to the audio is written down with its show time;
// the sound is then made offline from that list, so it is exact however slow this machine is.
//   node tools/clip-sound.mjs round out.mp4 [--bots 4] [--skip 0] [--secs 20] [--fps 15] [--size 1280x720] [--gfx high] [--cond "js that becomes true"] [--from "js"] [--keep dir]
//   --names a,b,c: what the players are called · --play "js": start this instead of the round
//   --query "voice=vic&vic=dirty": more for the address · --until "js": the clip ends 0.8 s after this becomes true (or after --secs)
//   --steady 1: time itself stands still between two pictures, for the game, the 3D and the CSS alike. Slower, but no hitch of this machine can be seen in the clip; without it a long one leaves a frozen picture
//   --hold 1: the last picture stays for so many seconds and the sound goes on, fading at the end · --say 1: print what the page says
//   --cond: when the clip begins (default: the count-in of the round is over) · --skip: ms after that · --log file.json: keep the list of sounds
//   --wav file.json out.wav: only turn a list of sounds into a recording
import { createRequire } from 'node:module'; import { spawn, execSync, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { open, wav } from './audio-replay.mjs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const sound = async (log, from, secs, out) => { const t = await open(); try { const r = await t.replay(log, from + secs); if (r.warns.length) console.log([...new Set(r.warns)].slice(0, 8).join('\n')); fs.writeFileSync(out, wav(r, from)); } finally { await t.close(); } };
if (argv[0] === '--wav') { const j = JSON.parse(fs.readFileSync(argv[1])); await sound(j.log, j.from, j.secs, argv[2]); process.exit(0); }

const [round, out] = argv, bots = +opt('bots', 4), skip = +opt('skip', 0), secs = +opt('secs', 20), fps = +opt('fps', 15), [W, H] = opt('size', '1280x720').split('x').map(Number), cond = opt('cond', ''), dir = opt('keep', fs.mkdtempSync(path.join(os.tmpdir(), 'clip-'))); fs.mkdirSync(dir, { recursive: true });
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), port = 9500 + Math.floor(Math.random() * 400), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' });
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] }); let got;
try {
  await new Promise((r) => setTimeout(r, 600)); const p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => console.log('ERR', e.message)); const steady = +opt('steady', 0); if (steady) { await p.addInitScript(() => { window.__raf = requestAnimationFrame.bind(window); }); await p.clock.install(); } if (opt('say')) p.on('console', (m) => console.log(m.type() + ': ' + m.text()));
  await p.goto(`http://localhost:${port}/?net=bc&code=CLIPS&round=${round}&gfx=${opt('gfx', 'high')}&res=1&ready=0${opt('query') ? '&' + opt('query') : ''}`); await p.waitForFunction(() => window.game && game.tv.join);
  await p.evaluate(({ k, names, play }) => {
    const a = game.audio, log = (window.__log = []), t = () => game.clock.t() / 1000, wrap = (m, f) => { const w = a[m].bind(a); a[m] = (...x) => { f(x); return w(...x); }; }, flat = (o) => (o && o.player && typeof o.player === 'object' ? { ...o, player: o.player.look } : o); let n = 0, inside = 0;
    for (const m of ['music', 'sfx', 'end', 'hush', 'place', 'speech', 'setVolume', 'tune']) if (a[m]) { const w = a[m].bind(a); a[m] = (...x) => { if (!inside) log.push([t(), m, ...x.map(flat)]); inside++; try { return w(...x); } finally { inside--; } }; }
    const beat = a._tick.bind(a); a._tick = () => { inside++; try { beat(); } finally { inside--; } }; /* what a bed does by itself (then) it does again in the replay */ a.duck = (on) => a.speech(on); const loop = a.loop.bind(a); a.loop = (name, o) => { const id = 'l' + n++, h = loop(name, o); log.push([t(), 'loop', id, name, { ...o }]); return { set: (q) => { log.push([t(), 'loopset', id, { ...q }]); h.set(q); }, stop: () => { log.push([t(), 'loopstop', id]); h.stop(); } }; };
    const fly = a.flight && a.flight.bind(a); if (fly) a.flight = (to) => { const id = 'f' + n++; inside++; const h = fly(to); inside--; log.push([t(), 'flight', id, to]); return { open: () => { log.push([t(), 'flightopen', id]); h.open(); }, stop: () => { log.push([t(), 'loopstop', id]); h.stop(); } }; };
    const cue = a.cue && a.cue.bind(a); if (cue) a.cue = (name, o) => { const id = 'c' + n++; inside++; const h = cue(name, o); inside--; log.push([t(), 'cue', id, name, o]); return { hit: (w) => { log.push([t(), 'cuehit', id, w]); h.hit(w); }, stop: () => { log.push([t(), 'loopstop', id]); h.stop(); } }; };
    const load = a.load.bind(a), speak = a.speak.bind(a); a.load = (u) => load(u).then((x) => { if (x) x.__url = u; return x; }); a.speak = (x) => { const v = speak(x); if (v) { const from = t(); v.at = () => Math.min(v.secs, t() - from); /* his mouth goes by the show's clock, like everything else in the picture */ log.push([t(), 'speak', [].concat(x).map((p) => [(p.clip || p).__url, p.gap || 0])]); const stop = v.stop; v.stop = () => { log.push([t(), 'hushhost']); stop(); }; } return v; };
    a.unlock(); a.music(a.want || 'lobby');
    for (let i = 0; i < k; i++) game.addBot(); game.players.forEach((q, i) => { q.skill = 0.6 + Math.random() * 0.3; if (names[i]) q.name = names[i]; }); game.tv.seats(game.players); const w = game.tv.world, r = w.r.render.bind(w.r); let on = false; window.__raw = () => { const F = w.film; on = true; try { if (!F || F.sees()) r(w.scene, w.camera); if (F) F.draw(w.r); } finally { on = false; } }; w.r.render = (s, c) => { if (on || game.clock.paused || (s !== w.scene && !(w.film && (s === w.film.scene || s === w.film.sheet)))) r(s, c); }; /* the show's own frames are not drawn, only the filmed ones */ if (play) (0, eval)(play); else game.run();
  }, { k: bots, names: opt('names', 'Lewis,Sam,Priya,Tom,Chloe').split(','), play: opt('play', '') });
  await p.waitForFunction(cond || (() => game.ctx && game.ctx.round.id !== 'open' && document.querySelector('.countin .go')), null, { polling: 30 }); const wait = (ms) => p.evaluate((ms) => new Promise((r) => { const t = game.clock.t() + ms, f = () => (game.clock.t() >= t ? r() : setTimeout(f, 3)); f(); }), ms); await wait(skip);
  // Every picture is taken when it is due on the show clock and says when it was really taken, so sound and picture cannot drift apart.
  let due = 0, done = 0; const step = async () => {
    if (!steady) return p.evaluate((ms) => new Promise((r) => { const to = game.clock.t() + ms; game.clock.resume(); const f = () => { if (game.clock.t() >= to) { game.clock.pause(); r(); } else setTimeout(f, 1); }; f(); }), 1000 / fps);
    due += 1000 / fps; const ms = Math.round(due) - done; done += ms; await p.clock.runFor(ms);
  };
  if (!steady) await p.evaluate(() => { game.clock.pause(); }); else {
    for (let ms = 500; ; ms *= 3) try { await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now()) + ms)); break; } catch (e) { if (ms > 20000) throw e; } // a busy machine is late for it
    await p.evaluate(() => { // CSS has a clock of its own: every animation is held and moved on by hand
      const mine = new WeakMap(); let last = performance.now(); const tick = () => { const t = performance.now(), dt = t - last; last = t; for (const a of document.getAnimations()) { if (!mine.has(a)) { if (a.playState === 'paused') continue; a.pause(); mine.set(a, 1); continue; } const now = (a.currentTime || 0) + dt, end = a.effect ? a.effect.getComputedTiming().endTime : 0; if (now >= end) a.finish(); else a.currentTime = now; } requestAnimationFrame(tick); }; tick();
    });
  }
  const shoot = () => p.evaluate(() => new Promise((r) => (window.__raf || requestAnimationFrame)(() => { __raw(); r(game.clock.t() / 1000); })));
  // the first pictures cost far more than their time: roll until the scene says so, then start counting
  await p.evaluate(() => { window.__rolling = 0; }); for (let i = 0; i < 90 && !(await p.evaluate(() => window.__take)); i++) { await shoot(); await p.screenshot({ type: 'jpeg', quality: 50 }); if (i === 11) await p.evaluate(() => { window.__rolling = 1; }); await step(); }
  const t0 = await p.evaluate(() => game.clock.t() / 1000), n = Math.round(secs * fps), list = [], until = opt('until'); let last = t0, stop = Infinity;
  for (let i = 0; i < n; i++) {
    if (await p.evaluate(() => game.phase !== 'show')) break; last = await shoot(); const f = `${dir}/${String(i).padStart(4, '0')}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 90 }); list.push([f, last]); if (last - t0 >= secs || last >= stop) break; if (until && stop === Infinity && await p.evaluate(until)) stop = last + 0.8;
    if (steady) await step(); else await p.evaluate((to) => new Promise((r) => { game.clock.resume(); const f = () => { if (game.clock.t() >= to) { game.clock.pause(); r(); } else setTimeout(f, 1); }; f(); }), (t0 + (i + 1) / fps) * 1000);
  }
  const log = await p.evaluate(() => __log), base = log.length ? Math.max(log[0][0], t0 - 30) : t0;
  // what was already going on when the recording starts: the last bed and place before it
  const before = log.filter((e) => e[0] < base), state = ['music', 'place'].map((m) => before.filter((e) => e[1] === m).pop()).filter(Boolean).map((e) => [0, ...e.slice(1)]); got = { log: [...state, ...log.filter((e) => e[0] >= base).map((e) => [e[0] - base, ...e.slice(1)])], from: t0 - base, secs: last - t0 + 1 / fps, list, t0 };
} finally { await b.close(); srv.kill(); }
if (opt('log')) fs.writeFileSync(opt('log'), JSON.stringify({ log: got.log, from: got.from, secs: got.secs }));
const hold = +opt('hold', 0); await sound(got.log, got.from, got.secs + hold, `${dir}/sound.wav`);
const off = got.list.map(([, t], i) => t - got.t0 - i / fps); console.log('late, ms: worst', Math.round(1000 * Math.max(...off)), 'over 20 ms:', off.map((x, i) => [i, Math.round(x * 1000)]).filter((x) => x[1] > 20).map((x) => x.join(':')).join(' '));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', `${dir}/%04d.jpg`, '-i', `${dir}/sound.wav`, '-vf', `${hold ? `tpad=stop_mode=clone:stop_duration=${hold},` : ''}format=yuv420p`, ...(hold ? ['-af', `afade=t=out:st=${Math.max(0, got.secs + hold - 0.9).toFixed(2)}:d=0.9`] : []), '-c:v', 'libx264', '-crf', '21', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
console.log(`${out}: ${got.list.length} pictures, ${got.secs.toFixed(1)} s, ${got.log.filter((e) => e[0] >= got.from).length} sounds in it`); if (!opt('keep')) fs.rmSync(dir, { recursive: true, force: true });
