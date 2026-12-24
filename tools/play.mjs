// Drives a real TV page and real phone pages in Chromium.
// node tools/play.mjs [--round id,id] [--phones 2] [--bots 2] [--speed 1] [--net bc|lan] [--shots dir] [--every ms] [--secs 60] [--gfx off|low] [--res 0.5] [--mode mix|quiz|jungle] [--length quick|standard|long] [--vic clean|dirty] [--url "&rounds=5of6"] [--idle] [--say: print every caption]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import fs from 'node:fs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = createRequire((await import('node:child_process')).execSync('npm root -g').toString().trim() + '/')('playwright'); }
const a = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map((s) => { const [k, ...v] = s.trim().split(' '); return [k, v.join(' ') || true]; }));
const port = 8100 + Math.floor(Math.random() * 800), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' });
const shots = a.shots, code = 'T' + Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[01OIL]/g, 'X'); if (shots) fs.mkdirSync(shots, { recursive: true });
const errs = []; const watch = (p, who) => { p.on('pageerror', (e) => errs.push(`${who}: ${e.message}`)); p.on('console', (m) => m.type() === 'error' && errs.push(`${who}: ${m.text()}${/Failed to load/.test(m.text()) ? ' ' + m.location().url : ''}`)); };
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
try {
  await new Promise((r) => setTimeout(r, 400));
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } }); const net = a.net || 'bc', q = `net=${net}` + (a.relay ? '&relay=' + a.relay : '') + (a.rtc ? '&rtc=' + a.rtc : '');
  const tv = await ctx.newPage(); watch(tv, 'tv');
  await tv.goto(`http://localhost:${port}/?${q}&code=${code}${a.round ? '&round=' + a.round : ''}${a.speed ? '&speed=' + a.speed : ''}${a.gfx ? '&gfx=' + a.gfx : ''}${a.res ? '&res=' + a.res : ''}${a.url || ''}`); await tv.waitForFunction(() => window.game && game.tv.join);
  const phones = [], n = +(a.phones ?? 2), names = ['Lewis', 'Sam', 'Priya', 'Tom', 'Chloe'];
  for (let i = 0; i < n; i++) { const p = await ctx.newPage(); await p.setViewportSize(i % 2 ? { width: 360, height: 640 } : { width: 390, height: 780 }); watch(p, 'phone' + i); await p.goto(`http://localhost:${port}/play.html?${q}&p=${i}&auto=${names[i]}#${code}`); phones.push(p); await p.waitForFunction(() => window.__ses && __ses.state === 'up', null, { timeout: 30000 }); }
  await tv.evaluate((k) => { for (let i = 0; i < k; i++) game.addBot(); }, +(a.bots ?? 2));
  await tv.waitForTimeout(600);
  const shoot = (p, who) => p.screenshot({ path: `${shots}/${who}.png`, timeout: 90000 }).catch((e) => console.log(`no picture ${who}: ${e.message.split('\n')[0]}`)), /* a busy machine is no reason to stop the show */ snap = async (tag) => { if (!shots) return; await shoot(tv, `${tag}-tv`); for (let i = 0; i < Math.min(2, n); i++) await shoot(phones[i], `${tag}-ph${i}`); };
  await snap('00-lobby'); await tv.evaluate(() => { const say = game.tv.say; window.__said = []; game.tv.say = function (t, m) { if (t) __said.push(t); return say.call(this, t, m); }; }); await tv.evaluate((o) => { Object.assign(game.settings, o); let last = null, t0 = 0; window.__log = []; setInterval(() => { const id = (game.phase === 'show' && game.ctx && game.ctx.round.id) || game.phase; if (id !== last) { const now = performance.now(); if (last) __log.push(last + ' ' + Math.round((now - t0) / 1000 * (+new URLSearchParams(location.search).get('speed') || 1)) + 's'); last = id; t0 = now; } }, 50); game.control('start'); }, { ...(a.mode ? { mode: a.mode } : {}), ...(a.length ? { length: a.length } : {}), ...(a.vic ? { vic: a.vic } : {}) });
  // monkey player: presses random enabled things on the phone pages, mixing taps and drags
  const monkey = async (p) => { for (;;) { try { await p.waitForTimeout(500 + Math.random() * 900); if (p.isClosed()) return; const r = await p.evaluate(() => { const s = [...document.querySelectorAll('main button, main [data-hit], main canvas, main input[type=range]')].filter((x) => !x.disabled && x.offsetWidth); const x = s[Math.floor(Math.random() * s.length)]; if (!x) return null; const c = x.getBoundingClientRect(); return [c.x + c.width * Math.random(), c.y + c.height * Math.random()]; }); if (r) { await p.mouse.move(...r); await p.mouse.down(); if (Math.random() < 0.4) await p.mouse.move(r[0] + (Math.random() - 0.5) * 120, r[1] + (Math.random() - 0.5) * 120, { steps: 4 }); await p.waitForTimeout(Math.random() * 300); await p.mouse.up(); } } catch { return; } } };
  // before every game somebody has to press Ready, also when they do nothing else
  const finger = async (p) => { for (;;) try { await p.waitForTimeout(120); if (p.isClosed()) return; const r = await p.evaluate(() => { const b = document.querySelector('.rp-btn'); if (!b || b.hidden || !b.offsetWidth) return null; const c = b.getBoundingClientRect(); return [c.x + c.width / 2, c.y + c.height / 2]; }); if (r) { await p.waitForTimeout(80 + Math.random() * 200); await p.mouse.click(...r); } } catch { return; } };
  phones.forEach(finger); if (!a.idle) phones.forEach(monkey);
  const end = Date.now() + (+(a.secs || 60)) * 1000, every = +(a.every || 4000); let i = 1, phase;
  while (Date.now() < end) { await tv.waitForTimeout(every); await snap(String(i++).padStart(2, '0')); phase = await tv.evaluate(() => game.phase); if (phase === 'end' || phase === 'lobby') break; }
  if (phase === 'end') { await tv.waitForTimeout(500); await snap('zz-end'); }
  console.log(JSON.stringify(await tv.evaluate(() => ({ phase: game.phase, round: game.ctx && game.ctx.round.id, players: game.players.map((p) => [p.name, p.score, p.up]), errors: window.__errors || [], links: [...game.net.links.values()].map((l) => [l.via.kind, l.rtt]) })), null, 1));
  console.log('rounds (seconds at normal speed, roughly): ' + (await tv.evaluate(() => __log.join(', '))));
  if (a.say) console.log('what went wrong around him:\n' + (await tv.evaluate(async () => (await import(new URL('src/host/gags.js', location.href).href)).gags.log.map((x) => x.join(' · ')).join('\n'))));
  if (a.say) console.log('captions:\n' + (await tv.evaluate(() => __said.join('\n'))));
  console.log(errs.length ? 'ERRORS\n' + [...new Set(errs)].join('\n') : 'no page errors');
} finally { await b.close(); srv.kill(); }
process.exit(errs.length ? 1 : 0);
