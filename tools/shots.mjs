// node tools/shots.mjs round bots dir every(ms show time) from count [res] : light picture runner. Draws a 3D frame only when a picture is taken, with the show clock frozen meanwhile.
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import fs from 'node:fs';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [round, bots, dir, every, from, count, res = '0.5', js = ''] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const port = 9100 + Math.floor(Math.random() * 700), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' }), errs = new Set();
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  await new Promise((r) => setTimeout(r, 700)); const c = await b.newContext({ viewport: { width: 1920, height: 1080 } }), code = 'QA' + Math.random().toString(36).slice(2, 5).toUpperCase().replace(/[01OIL]/g, 'X'), tv = await c.newPage(); tv.setDefaultTimeout(120000);
  tv.on('pageerror', (e) => errs.add(e.message)); tv.on('console', (m) => m.type() === 'error' && errs.add(m.text()));
  await tv.goto(`http://localhost:${port}/?net=bc&code=${code}&round=${round}&gfx=high&res=${res}&ready=0`); await tv.waitForFunction(() => window.game && game.tv.join);
  const ph = await c.newPage(); await ph.setViewportSize({ width: 390, height: 780 }); await ph.goto(`http://localhost:${port}/play.html?net=bc&p=0&auto=Lewis#${code}`); await ph.waitForFunction(() => window.__ses && __ses.state === 'up', null, { timeout: 60000 });
  await tv.evaluate((k) => { for (let i = 0; i < k; i++) game.addBot(); const w = game.tv.world, r = w.r.render.bind(w.r); w.r.render = (s, cam) => { if (s !== w.scene) { r(s, cam); w.__dirty = 1; return; } if (w.__dirty && !w._want) { w.__dirty = 0; return r(s, cam); } if (w._want) { w._want = 0; r(s, cam); w._got = (w._got || 0) + 1; w.lastInfo = { calls: w.r.info.render.calls, tris: w.r.info.render.triangles }; game.clock.pause(); } }; w.__off = r; game.players[0].bot = true; game.players[0].skill = 0.6; }, +bots);
  if (js) await tv.evaluate(js); await tv.evaluate(() => game.control('start')); const wait = (ms) => tv.evaluate((m) => new Promise((r) => { const t = game.clock.t() + m, f = () => (game.clock.t() >= t ? r() : setTimeout(f, 15)); f(); }), ms);
  await wait(+from); let last;
  for (let i = 0; i < +count; i++) {
    if (await tv.evaluate(() => game.phase !== 'show')) break;
    await tv.evaluate(() => new Promise((r) => { const w = game.tv.world, n = w._got || 0; w._want = 1; const f = () => (w._got > n ? r() : setTimeout(f, 10)); f(); })); await tv.screenshot({ path: `${dir}/${String(i).padStart(2, '0')}-tv.png` }); last = await tv.evaluate(() => { game.clock.resume(); return game.tv.world.lastInfo; }); await wait(+every);
  }
  console.log(JSON.stringify(last), await tv.evaluate(() => JSON.stringify(window.__errors || []))); console.log([...errs].filter((e) => !/404/.test(e)).join('\n') || 'no errors');
} finally { await b.close(); srv.kill(); }
