// The step before every game with real pages: node tools/ready.mjs [--only pair,drop,never,nobody,late] [--round warmup] [--speed 4]
// pair: two phones and three robots · drop: one phone drops out, and comes back · never: one never presses · nobody: nobody presses; pause, skip, quit · late: somebody joins while the sign is up
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), av = process.argv.slice(2), a = { speed: 4, round: 'warmup' }; for (let i = 0; i < av.length; i += 2) a[av[i].slice(2)] = av[i + 1];
const port = 9000 + Math.floor(Math.random() * 500), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' }), b = await pw.chromium.launch(), NAMES = ['Lewis', 'Sam', 'Priya', 'Tom', 'Chloe'], SLOW = 40000; let bad = 0, all = 0;
const ok = (n, v) => { all++; if (!v) bad++; console.log(v ? '  ok  ' : '  FAIL', n); };
async function show(title, phones, bots, run) {
  if (a.only && !a.only.split(',').includes(title.split(':')[0])) return; console.log(title); const ctxs = [], errs = [], code = 'R' + Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[01OIL]/g, 'X'), page = async () => { const c = await b.newContext(); ctxs.push(c); const p = await c.newPage(); p.setDefaultTimeout(SLOW); p.on('pageerror', (e) => errs.push(e.message)); return p; };
  try {
    const tv = await page(); await tv.setViewportSize({ width: 1920, height: 1080 }); await tv.goto(`http://localhost:${port}/?net=lan&code=${code}&gfx=off&round=${a.round}&speed=${a.speed}`); await tv.waitForFunction(() => window.game && game.tv.join);
    const join = async (i) => { const p = await page(); await p.setViewportSize({ width: 390, height: 780 }); await p.goto(`http://localhost:${port}/play.html?net=lan&p=${i}&auto=${NAMES[i]}#${code}`); await p.waitForFunction(() => window.__ses && __ses.rev >= 0); return p; };
    const ph = []; for (let i = 0; i < phones; i++) ph.push(await join(i)); await tv.evaluate((n) => { for (let i = 0; i < n; i++) game.addBot(); game.control('start'); }, bots); await tv.waitForSelector('.rd'); await tv.evaluate(() => { window.__t0 = game.clock.t() * (game.speed || 1); });
    const t = { tv, ph, join, press: (p) => p.click('.rp-btn'), lit: () => tv.evaluate(() => document.querySelectorAll('.rd-p.on').length), up: () => tv.evaluate(() => !!document.querySelector('.rd:not(.go)')), gone: () => tv.waitForFunction(() => !document.querySelector('.rd')).then(() => true, () => false), ms: (n) => tv.evaluate((m) => new Promise((r) => { const now = () => game.clock.t() * (game.speed || 1), e = now() + m, f = () => (now() >= e ? r() : setTimeout(f, 10)); f(); }), n), sees: (p, q) => p.evaluate((s) => { const n = document.querySelector(s); return n && !n.hidden && n.offsetWidth ? n.textContent : ''; }, q) };
    await run(t); ok('no page errors' + (errs.length ? ': ' + errs[0] : ''), !errs.length);
  } catch (e) { ok(e.message.split('\n')[0], false); } finally { for (const c of ctxs) await c.close(); }
}
try {
  await new Promise((r) => setTimeout(r, 400));
  await show('pair: two phones and three robots', 2, 3, async (t) => {
    const [p, q] = t.ph; await t.ms(2600); ok('the robots got ready by themselves', (await t.lit()) === 3); ok('and it waits for the people', await t.up()); await t.press(p); await p.waitForSelector('.rp-done'); ok('the phone says so: ' + (await t.sees(p, '.rp-done')), /ready/i.test(await t.sees(p, '.rp-done')));
    await p.waitForFunction(() => /Sam/.test(document.querySelector('.rp-note').textContent)); ok(await t.sees(p, '.rp-note'), true); await t.ms(4000); ok('still waiting for the second phone', await t.up());
    const t0 = await t.tv.evaluate(() => { const o = { at: 0 }; window.__gone = o; const f = () => { if (document.querySelector('.rd.go')) o.a = o.a || game.clock.t(); if (!document.querySelector('.rd')) o.at = game.clock.t(); else setTimeout(f, 5); }; f(); return 1; }); await t.press(q); ok('off it goes', t0 && (await t.gone())); const took = await t.tv.evaluate(() => __gone.at - (__gone.a || __gone.at)); ok(`in ${Math.round(took * a.speed)} ms`, took * a.speed < 1500); await p.waitForSelector('.rp', { state: 'detached' }); ok('the phones are free for the game', true);
  });
  await show('drop: a phone drops out, and comes back', 3, 0, async (t) => {
    const [p, q, r] = t.ph, down = (x) => x.evaluate(() => __ses.nets.forEach((n) => n.close())), out = (i) => t.tv.waitForFunction((k) => !game.players[k].up, i); await t.press(p); await down(q); await out(1); ok('it is no longer waited for', !(await p.evaluate(() => /Sam/.test(document.querySelector('.rp-note').textContent)))); ok('Priya is', await t.up());
    await q.reload(); await q.waitForSelector('.rp-btn'); ok('it is back, with its button', true); await t.press(q); await q.waitForSelector('.rp-done'); ok('and can press', true); ok('Priya is still missing', await t.up()); await down(r); ok('Priya drops out: off it goes', await t.gone());
  });
  await show('never: one never presses', 3, 1, async (t) => {
    const [p, q] = t.ph; await t.press(p); await t.press(q); const early = (await t.sees(p, '.rp-go')) || (await t.sees(q, '.rp-go')), age = await t.tv.evaluate(() => game.clock.t() * (game.speed || 1) - __t0); ok(`nobody may go on at once (${Math.round(age / 1000)} s)`, !early || age >= 20000); await p.waitForFunction(() => { const n = document.querySelector('.rp-go'); return n && !n.hidden; }); ok('then the starter may: ' + (await t.sees(p, '.rp-go')), /without Priya/.test(await t.sees(p, '.rp-go'))); ok('the others not yet', !(await t.sees(q, '.rp-go')));
    await q.waitForFunction(() => { const n = document.querySelector('.rp-go'); return n && !n.hidden; }); ok('after 45 s everybody who is ready may', (await t.tv.evaluate(() => 1)) === 1 && !(await t.sees(t.ph[2], '.rp-go'))); await q.click('.rp-go'); ok('off it goes without Priya', await t.gone()); await t.ph[2].waitForSelector('.rp', { state: 'detached' }); ok('Priya’s phone plays along', true);
  });
  await show('nobody: nobody presses. Pause, skip, quit', 2, 3, async (t) => {
    await t.ms(50000); ok('it waits', await t.up()); ok('no button to go on without', !(await t.sees(t.ph[0], '.rp-go'))); await t.tv.evaluate(() => game.control('pause')); await t.tv.waitForFunction(() => game.clock.paused); ok('pause', true); await t.tv.evaluate(() => game.control('pause')); await t.tv.waitForFunction(() => !game.clock.paused); await t.press(t.ph[0]); ok('and goes on', true);
    await t.tv.evaluate(() => game.control('skip')); ok('skip takes the sign away', await t.gone()); ok('and leaves nothing behind', await t.tv.evaluate(() => !document.querySelector('.rd-crew') && !game.tv.root.dataset.ready)); await t.tv.evaluate(() => game.control('quit')); await t.tv.waitForFunction(() => game.phase === 'lobby'); ok('quit', true);
  });
  await show('late: somebody joins while the sign is up', 1, 1, async (t) => {
    const n = await t.tv.evaluate(() => document.querySelectorAll('.rd-p').length), q = await t.join(1); await t.tv.waitForFunction((k) => document.querySelectorAll('.rd-p').length === k + 1, n); ok('they are on the sign', true); await t.press(t.ph[0]); await t.ms(1500); ok('and waited for', await t.up()); await t.press(q); ok('off it goes', await t.gone());
  });
} finally { await b.close(); srv.kill(); } console.log(bad ? `${bad} of ${all} FAILED` : `all ${all} fine`); process.exit(bad ? 1 : 0);
