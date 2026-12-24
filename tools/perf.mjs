// How smooth is a show? Plays whole shows with bots in a headless browser and lists every long main-thread stall, what caused it, and new shader programs.
// node tools/perf.mjs [--mode mix|quiz|jungle] [--rounds a,b,c] [--shows 1] [--speed 2] [--res 0.15] [--bots 5] [--over 100] [--gfx high|low] [--keys 1] [--json out.json]
// There is no graphics card here, so triangles are not really drawn (--draw 1 does): building, uploading, compiling and linking shaders all are. Compare numbers from the same machine only.
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const av = process.argv.slice(2), a = { mode: 'mix', shows: 1, speed: 2, res: 0.15, bots: 5, over: 100, gfx: 'high' }; for (let i = 0; i < av.length; i += 2) a[av[i].slice(2)] = av[i + 1];
const port = 9800 + Math.floor(Math.random() * 190), srv = spawn(process.execPath, [root + '/server.js', String(port)], { stdio: 'ignore' }), errs = new Set();
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  await new Promise((r) => setTimeout(r, 700)); const tv = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); tv.setDefaultTimeout(1e6); tv.on('pageerror', (e) => errs.add(e.message)); tv.on('console', (m) => m.type() === 'error' && !/ERR_|WebSocket/.test(m.text()) && errs.add(m.text()));
  if (!a.draw) await tv.addInitScript(() => { for (const G of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (G) for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) if (G.prototype[k]) G.prototype[k] = function () {}; });
  await tv.addInitScript(() => {
    const P = (window.__perf = { spans: [], long: [], notes: [], frames: [] });
    P.span = (name, t, extra) => { const d = performance.now() - t; if (d > 8) P.spans.push({ name, t, d, ...extra }); };
    P.wrap = (o, k, name, sync) => { const f = o[k]; o[k] = function (...x) { const t = performance.now(), r = f.apply(this, x); P.span(typeof name === 'function' ? name(x) : name, t); if (!sync && r && r.then) r.then(() => P.span((typeof name === 'function' ? name(x) : name) + ' (to end)', t, { wait: true }), () => {}); return r; }; };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) P.long.push({ t: e.startTime, d: e.duration, at: P.where ? P.where() : 'loading' }); }).observe({ entryTypes: ['longtask'] });
  });
  await tv.goto(`http://localhost:${port}/?net=bc&code=PERF${Math.floor(Math.random() * 90 + 10)}&gfx=${a.gfx}&res=${a.res}&speed=${a.speed}${a.rounds ? '&round=' + a.rounds : ''}`);
  await tv.waitForFunction(() => window.game && game.tv.join);
  const out = await tv.evaluate(async (a) => {
    const P = __perf, w = game.tv.world, r = w.r, sleep = (ms) => new Promise((k) => setTimeout(k, ms)), info = () => ({ prog: r.info.programs.length, geo: r.info.memory.geometries, tex: r.info.memory.textures, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0 });
    let seg = 'lobby', since = performance.now(); P.where = () => seg + ' +' + ((performance.now() - since) / 1000).toFixed(1); const setSeg = (s) => { seg = s; since = performance.now(); };
    const draw = r.render.bind(r); r.render = (s, c) => { const t = performance.now(), n = r.info.programs.length; draw(s, c); const m = r.info.programs.length - n; if (m > 0) P.notes.push(`${P.where()}: ${m} new programs while drawing` + (a.keys ? r.info.programs.slice(n).map((p) => '\n      ' + p.type + ' ' + p.cacheKey.replace(/(,\d+)?,srgb.*?,(?=\d+,\d+,[^,]*$)/, (q) => ' ' + q)).join('').slice(0, 6000) : '')); P.span('draw' + (m > 0 ? ` with ${m} new programs` : ''), t); };
    P.wrap(r, 'compile', 'compile', true); P.wrap(w, '_build', (x) => 'build ' + x[0]); P.wrap(w, 'use', (x) => 'use ' + x[0]); P.wrap(w, 'people', 'people'); P.wrap(game.tv.faces, '_take', (x) => 'portrait ' + x[0]); if (game.tv.faces._photo) P.wrap(game.tv.faces, '_photo', 'photo', true); const mk = { studio: '/src/scene/cast/contestants.js', jungle: '/src/scene/cast/monkey.js' }; P.wrap(w, 'clear', 'clear'); P.wrap(game.tv, '_change', (x) => 'change to ' + x[1]);
    const dressed = new Set(), sets = () => { for (const k in w.sets) { const s = w.sets[k]; if (!dressed.has(s)) { dressed.add(s); if (s.dress) P.wrap(s, 'dress', (x) => 'dress ' + x[0], true); } } };
    const { ROUNDS } = await import('/src/host/rounds/index.js'); for (const x of ROUNDS) { const play = x.play; x.play = function (c) { setSeg(x.id + ' play'); sets(); const t = performance.now(), k = play.call(this, c); P.span('start of ' + x.id, t); return k; }; }
    const sg = game._segment.bind(game), log = []; game._segment = (x, f) => { setSeg(x.id === 'scores' || x.id === 'open' || x.id === 'podium' ? x.id : x.id + ' card'); return sg(x, f); };
    const { T } = await import('/src/scene/world.js'), alive = new Map(), al = T.BufferGeometry.prototype.addEventListener; T.BufferGeometry.prototype.addEventListener = function (k, f) { if (k === 'dispose') { alive.set(this, seg); al.call(this, 'dispose', () => alive.delete(this)); } return al.call(this, k, f); }; const kinds = () => { const n = {}; for (const [g, at] of alive) { const k = at + ': ' + g.type + ' ' + (g.attributes.position ? g.attributes.position.count : 0); n[k] = (n[k] || 0) + 1; } return n; }; let had = null; const grown = [];
    const mem = [info()]; Object.assign(game.settings, { mode: a.mode, length: 'quick' }); for (let i = 0; i < +a.bots; i++) { game.addBot(); await sleep(400); } await sleep(6000);
    let last = performance.now(); (function f() { const n = performance.now(); P.frames.push(Math.round(n - last)); last = n; requestAnimationFrame(f); })();
    for (let s = 0; s < +a.shows; s++) { game.control('start'); while (game.phase !== 'end' || !game._again) await sleep(200); await sleep(1500); mem.push(info()); { const k = kinds(); if (had) for (const x in k) if (k[x] > (had[x] || 0)) grown.push(x + ' +' + (k[x] - (had[x] || 0))); had = k; } if (s < +a.shows - 1) { game.control('again'); setSeg('lobby again'); await sleep(2500); } }
    return { long: P.long, spans: P.spans, notes: P.notes, mem, grown, frames: P.frames.length, slow: P.frames.filter((x) => x > 100).length, errors: window.__errors || [] };
  }, a);
  const inside = (l) => out.spans.filter((s) => !s.wait && s.t >= l.t - 2 && s.t + s.d <= l.t + l.d + 4).sort((x, y) => y.d - x.d).slice(0, 4).map((s) => `${s.name} ${Math.round(s.d)}`).join(', ');
  const L = out.long.filter((l) => l.d >= +a.over); for (const l of L) console.log(String(Math.round(l.d)).padStart(6) + ' ms  ' + l.at.padEnd(24) + inside(l));
  console.log(`\n${L.length} stalls over ${a.over} ms, together ${Math.round(L.reduce((n, l) => n + l.d, 0))} ms, longest ${Math.round(Math.max(0, ...L.map((l) => l.d)))} ms; ${out.slow} of ${out.frames} frames over 100 ms`);
  console.log('waits: ' + out.spans.filter((s) => s.wait && /change|use|build/.test(s.name)).map((s) => s.name.replace(' (to end)', '') + ' ' + Math.round(s.d)).join(', ')); console.log(out.notes.join('\n')); console.log('memory after each show: ' + out.mem.map((m) => JSON.stringify(m)).join('  ') + (out.grown.length ? '\nshapes left behind from one show to the next: ' + out.grown.join(', ') : '')); console.log([...errs, ...out.errors].join('\n') || 'no errors');
  if (a.json) fs.writeFileSync(a.json, JSON.stringify(out));
} finally { await b.close(); srv.kill(); }
