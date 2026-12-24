// The sign before every game and what the phones show with it, for every game, without playing: node tools/ready-sheet.mjs <dir> [--only id,id] [--tv 0] [--phones 0] [--sizes 320x568,844x390]
// Says which words leave their box or got too small. One picture per game for the TV, one per phone size and state.
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import fs from 'node:fs';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), av = process.argv.slice(2), dir = av[0] || '/tmp/ready', a = {}; for (let i = 1; i < av.length; i += 2) a[av[i].slice(2)] = av[i + 1]; fs.mkdirSync(dir, { recursive: true });
const port = 9100 + Math.floor(Math.random() * 700), srv = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname, String(port)], { stdio: 'ignore' }), b = await pw.chromium.launch(), bad = [], say = (t) => { bad.push(t); console.log('OUT ', t); };
const NAMES = ['Lewis', 'Sam', 'Priya', 'Tom', 'Chloe'], SIZES = a.sizes ? a.sizes.split(',').map((s) => s.split('x').map(Number)) : [[320, 568], [360, 740], [390, 844], [430, 932], [390, 664], [568, 320], [667, 375], [844, 390], [932, 430]];
try {
  await new Promise((r) => setTimeout(r, 500)); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', (e) => say('page error ' + e.message)); await p.goto(`http://localhost:${port}/play.html?skin=none`);
  const games = await p.evaluate(async () => { const { BRIEFS } = await import('/src/content/briefs.js'), { loadRounds, ROUNDS } = await import('/src/host/rounds/index.js'); await loadRounds(); return Object.keys(BRIEFS).map((id) => { const r = ROUNDS.find((x) => x.id === id) || { name: 'Food and drink' }; return { id, name: r.name, side: !!r.side, jungle: r.kind === 'mini' }; }); }), list = games.filter((g) => !a.only || a.only.split(',').includes(g.id));
  if (a.tv !== '0') {
    await p.route('**/sheet', (r) => r.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="css/tv.css"><link rel="stylesheet" href="css/ready.css"><style>#tv{background:#4d6657}#tv[data-skin=studio]{background:#1d2540}</style></head><body><div id="tv" data-skin="studio"></div></body></html>' })); await p.goto(`http://localhost:${port}/sheet`);
    for (const g of list) {
      const r = await p.evaluate(async ([g, names]) => {
        (await import('/src/shared/print.js')).installPrint(); const { board } = await import('/src/tv/ready.js'), { PLAYER_LOOKS } = await import('/src/shared/brand.js'), root = document.getElementById('tv'); root.replaceChildren(); root.dataset.skin = g.jungle ? 'jungle' : 'studio'; const { briefOf } = await import('/src/content/briefs.js'); await document.fonts.ready;
        const ps = names.map((name, i) => ({ id: 'p' + i, name, look: i, who: i, color: PLAYER_LOOKS[i].color, ink: PLAYER_LOOKS[i].ink, up: true })), pods = document.createElement('div'), c = { tv: { root, pods }, world: { on: false }, players: ps, t: () => 0, raf: () => () => {} };
        const s = board(c, briefOf({ id: g.id, name: g.name })); s.crew(ps, new Set([ps[1], ps[2]])); s.hands.word(s.hands.node.classList.contains('wide') ? 'Walk' : ''); const out = [];
        for (const n of root.querySelectorAll('.rd-do p,.rd-end span,.rd-name b,.rd-p b')) { const q = n.getBoundingClientRect(), box = n.closest('.rd-p,.rd-name,.rd-say').getBoundingClientRect(), px = parseFloat(getComputedStyle(n).fontSize); if (q.right > box.right + 1 || q.left < box.left - 1 || q.bottom > box.bottom + 2 || q.top < box.top - 2) out.push(`leaves its box: ${n.textContent}`); if (px < (n.closest('.rd-do') ? 37 : 28)) out.push(`only ${px}px: ${n.textContent}`); } return out;
      }, [g, NAMES]);
      r.forEach((t) => say(`tv ${g.id}: ${t}`)); await p.waitForTimeout(900); await p.screenshot({ path: `${dir}/tv-${g.id}.png` });
    }
  }
  if (a.phones !== '0') for (const [w, h] of SIZES) {
    const side = w > h, q = await b.newPage({ viewport: { width: w, height: h } }); q.on('pageerror', (e) => say('page error ' + e.message)); await q.goto(`http://localhost:${port}/play.html`); let k = 0;
    for (const g of list) for (const s of ['ask', 'on', 'go']) {
      if (g.side ? !side && w !== 390 : side && g.id !== 'warmup' && g.id !== 'fingers') continue; if (s === 'go' && k > 5) continue; k++;
      const r = await q.evaluate(async ([g, s, look]) => {
        const { PLAYER_LOOKS } = await import('/src/shared/brand.js'), { dress } = await import('/src/phone/skin.js'), { mount } = await import('/src/phone/widgets/ready.js'), { briefOf } = await import('/src/content/briefs.js'), root = document.getElementById('phone'), el = (t, c) => { const n = document.createElement(t); n.className = c; return n; };
        if (window.__w) window.__w.destroy(); const top = el('header', 'top'), main = el('main', 'main'), box = el('div', 'widget w-ready'), nm = document.createElement('b'); nm.textContent = 'Lewis'; top.append(nm); main.append(box); root.replaceChildren(top, main); const me = { name: 'Lewis', look, who: 0, score: 0 }; root.style.setProperty('--me', PLAYER_LOOKS[look].color); root.style.setProperty('--me-ink', PLAYER_LOOKS[look].ink); dress(me);
        window.__w = mount(box, { ...briefOf({ id: g.id, name: g.name }), side: g.side, s: s === 'ask' ? 'ask' : 'on', miss: ['Christopher', 'Maximilian'], go: s === 'go' ? 'Start without Christopher' : '' }, { me, view: {}, buzz() {}, blip() {}, send() {} }); await document.fonts.ready; await new Promise((r) => setTimeout(r, 260)); const turn = document.querySelector('.rp-turn'); if (turn && s !== 'ask') turn.hidden = true;
        const out = []; for (const n of root.querySelectorAll('.rp-name,.rp-do,.rp-btn,.rp-done,.rp-go,.rp-note')) { if (n.hidden || !n.offsetWidth) continue; const r = n.getBoundingClientRect(), t = n.querySelector('span'), q = t && t.getBoundingClientRect(); if (t ? q.left < r.left || q.right > r.right + 1 || q.top < r.top - 1 || q.bottom > r.bottom + 1 : n.scrollWidth > n.clientWidth + 2 || n.scrollHeight > n.clientHeight + 2) out.push(`${n.className} too full`); if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1) out.push(`${n.className} leaves the phone`); } const px = parseFloat(getComputedStyle(root.querySelector('.rp-do')).fontSize); if (px < 17) out.push(`words only ${px}px`); return out;
      }, [g, s, k % 5]); r.forEach((t) => say(`${w}x${h} ${g.id} ${s}: ${t}`)); await q.screenshot({ path: `${dir}/${w}x${h}-${String(k).padStart(2, '0')}-${g.id}-${s}.png` });
    } await q.close();
  }
  console.log(bad.length ? `${bad.length} to look at` : `${list.length} games, every word in its box`);
} finally { await b.close(); srv.kill(); } process.exit(bad.length ? 1 : 0);
