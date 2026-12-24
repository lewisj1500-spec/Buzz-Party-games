// Stills of a show, whatever is on: the wheel, the way to the jungle, a round. Draws a 3D frame only when a picture is taken and holds the show meanwhile.
// node tools/stills.mjs --dir out [--round a,b | --mode mix --length quick] [--bots 4] [--from ms] [--every ms] [--count n] [--res 0.5] [--gfx high|low] [--phone 1] [--ready 0: without the sign before every game] [--js "code run on the TV page before the start"] [--when "expression that must be true before counting starts"]
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import fs from 'node:fs';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const av = process.argv.slice(2), a = { bots: 4, from: 0, every: 1000, count: 8, res: 0.5, gfx: 'high', mode: 'mix', length: 'quick' }; for (let i = 0; i < av.length; i += 2) a[av[i].slice(2)] = av[i + 1]; fs.mkdirSync(a.dir, { recursive: true });
const port = 9100 + Math.floor(Math.random() * 700), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' }), errs = new Set();
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
try {
  await new Promise((r) => setTimeout(r, 700)); const c = await b.newContext({ viewport: { width: 1920, height: 1080 } }), code = 'QA' + Math.random().toString(36).slice(2, 5).toUpperCase().replace(/[01OIL]/g, 'X'), tv = await c.newPage(); tv.setDefaultTimeout(200000);
  tv.on('pageerror', (e) => errs.add(e.message)); tv.on('console', (m) => m.type() === 'error' && !/404|ERR_|WebSocket/.test(m.text()) && errs.add(m.text()));
  await tv.goto(`http://localhost:${port}/?net=bc&code=${code}${a.round ? '&round=' + a.round : ''}&gfx=${a.gfx}&res=${a.res}${a.ready === undefined ? '' : '&ready=' + a.ready}`); await tv.waitForFunction(() => window.game && game.tv.join);
  const ph = await c.newPage(); await ph.setViewportSize({ width: 390, height: 780 }); await ph.goto(`http://localhost:${port}/play.html?net=bc&p=0&auto=Ada#${code}`); await ph.waitForFunction(() => window.__ses && __ses.state === 'up', null, { timeout: 60000 });
  await tv.evaluate((o) => {
    for (let i = 0; i < o.bots; i++) game.addBot(); Object.assign(game.settings, { mode: o.mode, length: o.length }); const w = game.tv.world, draw = w.r.render.bind(w.r), loop = w._loop; let cap = false, dirty = false;
    w.r.render = (s, cam) => { const own = s === w.scene || (w.film && s === w.film.scene); if (cap || !own || dirty) draw(s, cam); dirty = !own; }; w._got = 0;
    w._loop = (now) => { cap = !!w._want; const held = game.clock.paused; loop(now); if (cap && !held) { w._want = 0; w._got++; game.clock.pause(); } cap = false; }; if (!o.human) { game.players[0].bot = true; game.players[0].skill = 0.6; }
  }, { bots: +a.bots, mode: a.mode, length: a.length, human: a.human });
  if (a.js) await tv.evaluate(a.js); await tv.evaluate(() => game.control('start')); if (a.when) await tv.waitForFunction(a.when, null, { polling: 30 });
  const wait = (ms) => tv.evaluate((m) => new Promise((r) => { const t = game.clock.t() + m, f = () => (game.clock.t() >= t ? r() : setTimeout(f, 10)); f(); }), ms); await wait(+a.from);
  for (let i = 0; i < +a.count; i++) {
    if (await tv.evaluate(() => game.phase === 'lobby')) break;
    await tv.evaluate(() => new Promise((r) => { const w = game.tv.world, n = w._got; w._want = 1; const f = () => (w._got > n ? r() : setTimeout(f, 10)); f(); })); await tv.screenshot({ path: `${a.dir}/${String(i).padStart(2, '0')}-tv.png` }); if (a.phone) await ph.screenshot({ path: `${a.dir}/${String(i).padStart(2, '0')}-ph.png` }); await tv.evaluate(() => game.clock.resume()); await wait(+a.every);
  }
  console.log([...errs, ...(await tv.evaluate(() => window.__errors || []))].join('\n') || 'no errors');
} finally { await b.close(); srv.kill(); }
