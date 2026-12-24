// How everything in the 3D picture moves, picture by picture: the camera, the host, the crew, the players. For finding jolts: tools/motion.py reads what comes out.
//   node tools/motion.mjs out.jsonl [--fps 60] [--secs 900] [--bots 4] [--seed 5] [--query "vic=dirty"] [--play file.js] [--cond js]
// Time stands still between two pictures (clip-steady.mjs), so nothing of this machine's own stutter is in the numbers. Nothing is drawn.
// One line per picture: { t, r: round, c: [camera x, y, z, look x, y, z, fov], p: number of the pan or 0, k: how the pan goes, a: { name: [base, shot, on screen, root x, y, z, ry, then x, y, z of head, hips, handL, handR, footL, footR] } }
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import fs from 'node:fs';
import { ears, before, frames, css } from './clip-steady.mjs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; }, out = argv[0], fps = +opt('fps', 60), secs = +opt('secs', 900), START = Date.UTC(2026, 0, 3, 20), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), port = 9500 + Math.floor(Math.random() * 400), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' });
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
/** in the page: one picture written down */
const eye = () => {
  const w = game.tv.world, T = [], V = w.cam.pos.clone(), pans = new Map(); let ids = 0; window.__raw = () => {}; const J = ['head', 'hips', 'handL', 'handR', 'footL', 'footR'], n3 = (x) => Math.round(x * 1e4) / 1e4;
  const one = (a) => { const j = a.body && a.body.joints; if (!j || !j.head || a.body.ghost) return null; const r = a.root.position, o = [a.base ? a.base.name : '', a.shot ? a.shot.name : '', 0, n3(r.x), n3(r.y), n3(r.z), n3(a.root.rotation.y)]; for (const n of J) { if (!j[n]) { o.push(0, 0, 0); continue; } j[n].getWorldPosition(V); o.push(n3(V.x), n3(V.y), n3(V.z)); if (n === 'head') { V.project(w.camera); o[2] = Math.abs(V.x) < 1.15 && Math.abs(V.y) < 1.3 && V.z < 1 ? 1 : 0; } } return o; };
  window.__note = () => {
    w.scene.updateMatrixWorld(); const p = w.pan; if (p && !pans.has(p)) pans.set(p, ++ids); const c = w.cam, A = {}, put = (n, a) => { if (!a || !a.root.visible || !a.root.parent) return; for (let q = a.root; q; q = q.parent) if (!q.visible) return; const o = one(a); if (o) A[n] = o; }; const s = w.set;
    if (s && s.host) put('vic', s.host); if (s && s.chaos && s.chaos.people) for (const n in s.chaos.people) put(n, s.chaos.people[n]); for (const [q, a] of w.actors) put('p' + q.look, a); let g = 0; for (const a of w.guests) put('g' + g++, a);
    T.push({ t: n3(game.clock.t() / 1000), r: (game.ctx && game.ctx.round.id) || game.phase, w: w.name, f: w.film ? 1 : 0, c: [c.pos.x, c.pos.y, c.pos.z, c.look.x, c.look.y, c.look.z, c.fov].map(n3), p: p ? pans.get(p) : 0, k: p ? n3(p.t / p.ms) : 0, ms: p ? p.ms : 0, s: n3(w.shake), a: A });
  };
  window.__take_ = () => T.splice(0).map((x) => JSON.stringify(x)).join('\n');
};
try {
  await sleep(600); const p = await b.newPage({ viewport: { width: 640, height: 360 } }), net = new Set(); p.setDefaultTimeout(240000); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /^(SEG|SAY|CARD)/.test(m.text()) && opt('say') && console.log(m.text()));
  p.on('request', (r) => net.add(r)); for (const e of ['requestfinished', 'requestfailed']) p.on(e, (r) => net.delete(r));
  const settled = async (n) => { for (let calm = 0, t = Date.now(); calm < 2;) { if (net.size || n || (n = await p.evaluate(() => __open()))) { calm = 0; n = 0; await sleep(4); if (Date.now() - t > 60000) { net.clear(); break; } } else calm++; } };
  await p.addInitScript(before, +opt('seed', 5)); await p.clock.install({ time: START }); await p.addInitScript(frames, START); await p.clock.pauseAt(START + 1000);
  const pass = async (ms) => { await p.clock.runFor(ms); await settled(await p.evaluate(() => { __frame(); if (window.__note) __note(); return __open(); })); }, till = async (js) => { for (let i = 0; !(await p.evaluate(js)); i++) { if (i > 20000) throw new Error('never true: ' + js); await pass(50); } };
  await p.goto(`http://localhost:${port}/?net=bc&code=CLIPS&gfx=${opt('gfx', 'low')}&res=0.1&ready=0&${opt('query', '')}`); await settled(1); await p.evaluate(css); await till('!!(window.game && game.tv.join)');
  await p.evaluate(ears, { k: +opt('bots', 4), names: ['Lewis', 'Sam', 'Priya', 'Tom', 'Chloe'], play: opt('play') ? fs.readFileSync(opt('play'), 'utf8') : '' }); await till(`!!(${opt('cond', "game.phase === 'show'")})`);
  await p.evaluate(() => { window.__from = Date.now(); window.__rolling = 1; }); await p.evaluate(eye); fs.writeFileSync(out, ''); const n = Math.round(secs * fps); let done = 0; const t0 = Date.now();
  for (let i = 0; i < n; i++) { const ms = Math.round((i + 1) * 1000 / fps) - done; done += ms; await pass(ms); if (i % 300 === 299) { fs.appendFileSync(out, (await p.evaluate(() => __take_())) + '\n'); if (i % 3000 === 2999) console.log(`${Math.round(done / 1000)} s of the show in ${Math.round((Date.now() - t0) / 1000)} s`); if (await p.evaluate(opt('until', "!!window.__done || (game.phase !== 'show' && game.phase !== 'end')"))) break; } }
  fs.appendFileSync(out, (await p.evaluate(() => __take_())) + '\n');
} finally { await b.close(); srv.kill(); }
