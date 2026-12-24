// A clip of the game with its sound. The show clock is frozen between pictures and every call to the audio is written down with its show time;
// the sound is then made offline from that list, so it is exact however slow this machine is.
//   node tools/clip-sound.mjs round out.mp4 [--bots 4] [--skip 0] [--secs 20] [--fps 15] [--size 1280x720] [--gfx high] [--cond "js that becomes true"] [--from "js"] [--keep dir]
//   --names a,b,c: what the players are called · --play "js": start this instead of the round
//   --query "voice=vic&vic=dirty": more for the address · --until "js": the clip ends 0.8 s after this becomes true (or after --secs)
//   --steady 1: time itself stands still between two pictures, for the game, the 3D and the CSS alike, and chance follows --seed n: slower, but no hitch of this machine can be seen, and the same command always makes the same film (clip-steady.mjs)
//     with --keep dir the pictures stay there. If it breaks off, the same command goes on where it stopped; started twice or more at once, they share the work, and whoever has the last picture puts the film together
//     --every 8: only every eighth picture (of --fps), for a quick look at exactly the same film · --note "js": print what this gives whenever it changes, with the time in the film
//   --hold 1: the last picture stays for so many seconds and the sound goes on, fading at the end · --say 1: print what the page says
//   --cond: when the clip begins (default: the count-in of the round is over) · --skip: ms after that · --log file.json: keep the list of sounds
//   --wav file.json out.wav: only turn a list of sounds into a recording
import { createRequire } from 'node:module'; import { spawn, execSync, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { open, wav } from './audio-replay.mjs'; import { ears, film, heard } from './clip-steady.mjs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const sound = async (log, from, secs, out) => { const t = await open(); try { const r = await t.replay(log, from + secs); if (r.warns.length) console.log([...new Set(r.warns)].slice(0, 8).join('\n')); fs.writeFileSync(out, wav(r, from)); } finally { await t.close(); } };
if (argv[0] === '--wav') { const j = JSON.parse(fs.readFileSync(argv[1])); await sound(j.log, j.from, j.secs, argv[2]); process.exit(0); }

const [round, out] = argv, bots = +opt('bots', 4), skip = +opt('skip', 0), secs = +opt('secs', 20), fps = +opt('fps', 15), [W, H] = opt('size', '1280x720').split('x').map(Number), cond = opt('cond', ''), dir = opt('keep', fs.mkdtempSync(path.join(os.tmpdir(), 'clip-'))); fs.mkdirSync(dir, { recursive: true });
const hold = +opt('hold', 0), join = (files, fps, secs) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', files, '-i', `${dir}/sound.wav`, '-vf', `${hold ? `tpad=stop_mode=clone:stop_duration=${hold},` : ''}format=yuv420p`, ...(hold ? ['-af', `afade=t=out:st=${Math.max(0, secs + hold - 0.9).toFixed(2)}:d=0.9`] : []), '-c:v', 'libx264', '-crf', '21', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
if (+opt('steady', 0)) process.exit(await film({ round, out, dir, bots, skip, secs, fps, W, H, cond, opt, sound, join }));

const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), port = 9500 + Math.floor(Math.random() * 400), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' });
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] }); let got;
try {
  await new Promise((r) => setTimeout(r, 600)); const p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => console.log('ERR', e.message)); if (opt('say')) p.on('console', (m) => console.log(m.type() + ': ' + m.text()));
  await p.goto(`http://localhost:${port}/?net=bc&code=CLIPS&round=${round}&gfx=${opt('gfx', 'high')}&res=1&ready=0${opt('query') ? '&' + opt('query') : ''}`); await p.waitForFunction(() => window.game && game.tv.join);
  await p.evaluate(ears, { k: bots, names: opt('names', 'Lewis,Sam,Priya,Tom,Chloe').split(','), play: opt('play', '') });
  await p.waitForFunction(cond || (() => game.ctx && game.ctx.round.id !== 'open' && document.querySelector('.countin .go')), null, { polling: 30 }); const wait = (ms) => p.evaluate((ms) => new Promise((r) => { const t = game.clock.t() + ms, f = () => (game.clock.t() >= t ? r() : setTimeout(f, 3)); f(); }), ms); await wait(skip);
  // Every picture is taken when it is due on the show clock and says when it was really taken, so sound and picture cannot drift apart.
  const step = () => p.evaluate((ms) => new Promise((r) => { const to = game.clock.t() + ms; game.clock.resume(); const f = () => { if (game.clock.t() >= to) { game.clock.pause(); r(); } else setTimeout(f, 1); }; f(); }), 1000 / fps);
  await p.evaluate(() => { game.clock.pause(); });
  const shoot = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => { __raw(); r(game.clock.t() / 1000); })));
  // the first pictures cost far more than their time: roll until the scene says so, then start counting
  await p.evaluate(() => { window.__rolling = 0; }); for (let i = 0; i < 90 && !(await p.evaluate(() => window.__take)); i++) { await shoot(); await p.screenshot({ type: 'jpeg', quality: 50 }); if (i === 11) await p.evaluate(() => { window.__rolling = 1; }); await step(); }
  const t0 = await p.evaluate(() => game.clock.t() / 1000), n = Math.round(secs * fps), list = [], until = opt('until'); let last = t0, stop = Infinity;
  for (let i = 0; i < n; i++) {
    if (await p.evaluate(() => game.phase !== 'show')) break; last = await shoot(); const f = `${dir}/${String(i).padStart(4, '0')}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 90 }); list.push([f, last]); if (last - t0 >= secs || last >= stop) break; if (until && stop === Infinity && await p.evaluate(until)) stop = last + 0.8;
    await p.evaluate((to) => new Promise((r) => { game.clock.resume(); const f = () => { if (game.clock.t() >= to) { game.clock.pause(); r(); } else setTimeout(f, 1); }; f(); }), (t0 + (i + 1) / fps) * 1000);
  }
  got = { ...heard(await p.evaluate(() => __log), t0), secs: last - t0 + 1 / fps, list, t0 };
} finally { await b.close(); srv.kill(); }
if (opt('log')) fs.writeFileSync(opt('log'), JSON.stringify({ log: got.log, from: got.from, secs: got.secs }));
await sound(got.log, got.from, got.secs + hold, `${dir}/sound.wav`);
const off = got.list.map(([, t], i) => t - got.t0 - i / fps); console.log('late, ms: worst', Math.round(1000 * Math.max(...off)), 'over 20 ms:', off.map((x, i) => [i, Math.round(x * 1000)]).filter((x) => x[1] > 20).map((x) => x.join(':')).join(' '));
join(`${dir}/%04d.jpg`, fps, got.secs); console.log(`${out}: ${got.list.length} pictures, ${got.secs.toFixed(1)} s, ${got.log.filter((e) => e[0] >= got.from).length} sounds in it`); if (!opt('keep')) fs.rmSync(dir, { recursive: true, force: true });
