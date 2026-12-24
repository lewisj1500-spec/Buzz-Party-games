// Phone refresh, lost relay, phone away and back, TV refresh. Needs a local MQTT broker pair: node tools/resilience.mjs ws://a,ws://b <broker control url>
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const mode = process.argv[2] || 'lan', relay = process.argv[3], port = 9000 + Math.floor(Math.random() * 500), srv = spawn(process.execPath, ['server.js', String(port)], { stdio: 'ignore' });
const code = 'R' + Math.random().toString(36).slice(2, 6).toUpperCase(), q = `net=${mode}` + (relay ? `&relay=${relay}&rtc=${process.argv[4] || 0}` : '');
const b = await pw.chromium.launch(); let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n); };
try {
  await new Promise((r) => setTimeout(r, 300)); const ctx = await b.newContext(); const tv = await ctx.newPage(); await tv.goto(`http://localhost:${port}/?${q}&code=${code}&round=warmup`);
  const open = async (i, n) => { const p = await (await b.newContext()).newPage(); await p.goto(`http://localhost:${port}/play.html?${q}&p=${i}&auto=${n}#${code}`); await p.waitForFunction(() => window.__ses && __ses.rev >= 0, null, { timeout: 9000 }); return p; };
  const p1 = await open(1, 'Ann'), p2 = await open(2, 'Ben'); ok('two joined', await tv.evaluate(() => game.players.length === 2));
  await tv.evaluate(() => game.control('start')); for (const p of [p1, p2]) await p.click('.rp-btn', { timeout: 40000 }); await p1.waitForSelector('.w-pad', { timeout: 40000 });
  await p1.reload(); await p1.waitForSelector('.w-pad, .w-look', { timeout: 9000 }); ok('refresh keeps the seat', await tv.evaluate(() => game.players.length === 2 && game.players[0].up));
  await p2.context().setOffline(true); if (mode === 'lan') await p2.evaluate(() => __ses.nets.forEach((n) => n.close())); else await p2.evaluate(() => { __ses.nets.forEach((n) => { n._s = n.send; n.send = () => {}; }); });
  await tv.waitForFunction(() => !game.players[1].up, null, { timeout: 9000 }); ok('missing phone noticed', true);
  await p2.context().setOffline(false); if (mode === 'lan') await p2.reload(); else await p2.evaluate(() => __ses.nets.forEach((n) => { n.send = n._s; }));
  await tv.waitForFunction(() => game.players[1].up, null, { timeout: 9000 }); ok('comes back to the same seat', await tv.evaluate(() => game.players.length === 2));
  await tv.reload(); await tv.waitForFunction(() => window.game && game.players.filter((p) => p.up).length === 2, null, { timeout: 15000 }); ok('TV refresh: phones rejoin by themselves', true);
  await p1.waitForSelector('.w-lobby', { timeout: 5000 }); ok('phone is back in the lobby', true);
} catch (e) { bad++; console.log('FAIL', e.message.split('\n')[0]); } finally { await b.close(); srv.kill(); } process.exit(bad ? 1 : 0);
