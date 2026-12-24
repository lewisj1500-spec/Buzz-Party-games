// Several small disasters of one evening in one film with sound, each at its own time of the evening: what Vic and his crew get up to between the rounds.
//   node tools/gag-reel.mjs out.mp4 "gag:paper@2,gag:lean@6,crew:STOP DRINKING@7,lone:STAND UP/arrive@8" [--vic dirty|clean] [--seed 5] [--draft 1] [--first intro] [any option of clip-sound.mjs]
//   name@n: after n of 12 rounds. gag: one from scene/chaos/gags.js · crew: the exchange that begins with this card · crew:…/intro: at another place of the show · lone: a card that nobody answers
//   gag:lean=wasn't there@6: he says the line with these words in it
// Between two of them everybody is seen for a moment, and in that time it gets later. Filmed by clip-sound.mjs --steady, like evening-clip.mjs.
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const av = process.argv.slice(2), [out, list] = av, o = {}, rest = []; for (let i = 2; i < av.length; i += 2) { const k = av[i].slice(2); if (['vic', 'seed', 'draft'].includes(k)) o[k] = av[i + 1]; else rest.push(av[i], av[i + 1]); }
if (!out || !list) { console.log('node tools/gag-reel.mjs out.mp4 "gag:paper@2,crew:STOP DRINKING@7" [options]'); process.exit(1); }
const items = list.split(',').map((s) => { const m = /^(gag|crew|lone):(.+?)(?:\/(\w+))?(?:=(.+))?@(\d+)$/.exec(s.trim()); if (!m) throw new Error('what is ' + s); return { kind: m[1], name: m[2], place: m[3] || 'scores', says: m[4] || '', n: +m[5] }; }), WHO = [8, 6, 11, 10, 9];

/** runs in the TV's page */
async function show(o) {
  const load = (p) => import(p), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), { store } = await load('/src/shared/util.js'), { evening } = await load('/src/host/evening.js'), { gags } = await load('/src/host/gags.js'), { crewOf, signsOf, linesOf } = await load('/src/content/lines.js'), g = game, h = g.host, w = g.tv.world, P = g.players;
  store.set('lag', 0); g.settings.vic = o.vic; g.settings.voice = h.enabled = true; P.forEach((p, i) => { p.who = o.who[i]; }); g.tv.seats(P); for (let i = 0; i < 200 && !g.audio.ready; i++) await sleep(100); await w.busy; await w.full(); await sleep(1200);
  g.phase = 'show'; g.log = new Map(); g.total = 12; g.index = o.items[0].n; evening.choose(o.vic); evening.begin(12); evening.after(o.items[0].n); P.forEach((p, i) => { p.score = [900, 400, 1300, 300, 600][i] * o.items[0].n; p.prize = null; p.stats = { right: 2, asked: 3, fastest: 2500, streak: 0, best: 2 }; });
  g.tv.showtime(P); g.tv.seats(P); await w.full(); gags.begin(); g._chaos(); await g._mess; for (let i = 0; i < 200 && !w.set.crew; i++) await sleep(100);
  const find = (x) => (x.kind === 'gag' ? gags.list.find((e) => e.name === x.name) : x.kind === 'crew' ? crewOf(o.vic).find((e) => e.beats.some((b) => (b.sign || b.text) === x.name)) : signsOf(o.vic).find((e) => e.sign === x.name)); for (const x of o.items) { x.d = find(x); if (!x.d) console.error('no ' + x.kind + ' ' + x.name); else if (x.kind === 'crew') h.crew.ahead(x.d); else if (x.d.bank) h.ahead([x.d.bank]); } await sleep(2500);
  await g._segment({ id: 'scores', soft: true }, async (c) => {
    c.screen(document.createElement('div')); g.tv.where('free'); g.tv.pods.hidden = true; w.shot('wide', 0); window.__ready = 1; while (!window.__rolling) await c.wait(40); window.__take = 1; c.music('scores'); w.cue('applause'); c.sfx('applause', { vol: 0.5 }); let i = 0;
    for (const x of o.items) {
      if (!x.d) continue; if (i++) { w.shot('wide', 0); w.cue('laugh'); c.sfx('laugh', { vol: 0.7 }); } evening.after(x.n); await c.wait(1050); gags.cuts = 0; gags.rnd = () => 0; const pick = h.director.pick; if (x.says) h.director.pick = function (k, p, q) { const l = linesOf(o.vic, k).find((e) => e.text.includes(x.says)); if (!l) console.error('no line with ' + x.says); return l || pick.call(this, k, p, q); }; const S = w.set.shots.host, his = { pos: S.pos.slice(), look: S.look.slice(), fov: S.fov }; if (x.kind !== 'lone') { w.shot(his, 0); await c.wait(450); }
      try { if (x.kind === 'lone') { h.crew.card({ signal: c.signal, wait: (ms) => c.wait(ms) }, x.d, { place: x.place }); await c.wait(3600); } else { await gags._play(x.kind === 'gag' ? { kind: 'gag', d: { ...x.d, ms: x.d.ms + 4500 } } : { kind: 'crew', x: x.d }, x.place, c); } } catch (e) { if (c.signal.aborted) throw e; console.error('reel', e.stack); } delete h.director.pick;
    }
    window.__done = 1; await c.wait(1500);
  });
}
const vic = o.vic || 'dirty', code = `(${show})(${JSON.stringify({ vic, items, who: WHO })}).catch((e) => console.error('gag-reel', e.stack))`;
const base = ['--bots', '5', '--query', `voice=vic&vic=${vic}`, '--cond', 'window.__ready', '--until', 'window.__done', '--secs', '120', '--steady', '1', '--seed', o.seed || '5', '--hold', '1', '--play', code, ...(+o.draft ? ['--fps', '24', '--every', '8', '--size', '640x360', '--gfx', 'low'] : ['--fps', '24', '--size', '1280x720', '--gfx', 'high'])];
const own = (k) => rest.indexOf(k) >= 0, args = []; for (let i = 0; i < base.length; i += 2) if (!own(base[i])) args.push(base[i], base[i + 1]);
process.exit(spawnSync(process.execPath, [fileURLToPath(new URL('./clip-sound.mjs', import.meta.url)), '', out, ...args, ...rest], { stdio: 'inherit' }).status || 0);
