// node tools/clip.mjs round bots dir skip(ms after the game proper begins) secs [fps 15] [cond js]: a moving clip as pictures, the show clock frozen between frames.
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import fs from 'node:fs';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), [round, bots, dir, skip, secs, fps = 15, cond = ''] = process.argv.slice(2); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const port = 9500 + Math.floor(Math.random() * 400), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' });
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  await new Promise((r) => setTimeout(r, 600)); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.setDefaultTimeout(180000); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://localhost:${port}/?net=bc&code=CLIPX&round=${round}&gfx=high&res=1&ready=0`); await p.waitForFunction(() => window.game && game.tv.join);
  await p.evaluate((k) => { for (let i = 0; i < k; i++) game.addBot(); game.players.forEach((q) => (q.skill = 0.6 + Math.random() * 0.3)); const w = game.tv.world, r = w.r.render.bind(w.r); window.__raw = () => r(w.scene, w.camera); w.r.render = (s, c) => { if (s !== w.scene) r(s, c); }; game.run(); }, +bots);
  await p.waitForFunction(cond || (() => game.ctx && game.ctx.round.id !== 'open' && document.querySelector('.countin .go')), null, { polling: 30 }); await p.evaluate((ms) => new Promise((r) => { const t = game.clock.t() + ms, f = () => (game.clock.t() >= t ? r() : setTimeout(f, 10)); f(); }), +skip);
  const n = secs * fps; for (let i = 0; i < n; i++) {
    if (await p.evaluate(() => game.phase !== 'show')) break;
    await p.evaluate(() => new Promise((r) => { game.clock.pause(); requestAnimationFrame(() => { __raw(); r(); }); }));
    await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 });
    await p.evaluate((ms) => new Promise((r) => { game.clock.resume(); const t = game.clock.t() + ms, f = () => (game.clock.t() >= t ? r() : setTimeout(f, 2)); f(); }), 1000 / fps);
  }
} finally { await b.close(); srv.kill(); }
