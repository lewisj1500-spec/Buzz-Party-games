// One evening in three clips with sound: how it starts, an early round, a late one. The same people, the same places, the same kind of moment, so that everything that has gone wrong in between can be seen side by side.
//   node tools/evening-clip.mjs opening|early|late out.mp4 [--vic clean|dirty] [--seed 5] [--draft 1] [--sign "WORDS ON THE FIRST CARD"] [--gag name] [--question id] [--round subject-food] [--opening camera] [any option of clip-sound.mjs]
//   opening: from the dark studio to the last word of his welcome (--vic clean unless told otherwise). --opening: which one, by its name in content/openings.js
//   early, late: the scores with a word to the crew, how the next round is announced, a question, who was right, the scores again, and something goes wrong. Early = rounds 1 and 2 of 12, late = rounds 10 and 11 of 12 (--vic dirty unless told otherwise)
//   --keep dir: the pictures stay there, the same command goes on where it stopped, and started twice at once it is twice as many hands (clip-sound.mjs)
//   --draft 1: small and jerky, the same film with every eighth picture, for checking words, timing and pictures. The same seed gives the same words, answers and pictures.
// It is filmed by clip-sound.mjs with the time standing still between two pictures: slow computers only take longer. What isn't recorded is a caption.
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const av = process.argv.slice(2), [part, out] = av, o = {}, rest = []; for (let i = 2; i < av.length; i += 2) { const k = av[i].slice(2); if (['vic', 'seed', 'draft', 'sign', 'gag', 'round', 'question', 'opening'].includes(k)) o[k] = av[i + 1]; else rest.push(av[i], av[i + 1]); }
if (!['opening', 'early', 'late'].includes(part) || !out) { console.log('node tools/evening-clip.mjs opening|early|late out.mp4 [options]'); process.exit(1); }
/** n: rounds that are over as it starts · was, gains: the last of them · right: who knows it (places) · second: another card, as the next round is announced: only the last stage has two in one gap · tidy: nothing has come loose yet */
const DAY = {
  early: { n: 1, of: 12, scores: [900, 400, 1300, 300, 600], gains: [900, 400, 1300, 300, 600], was: 'Warm-Up', sign: 'IS THAT WATER?', round: 'subject-animals', question: 'ani-018', right: [4], gag: 'clock', tidy: true },
  late: { n: 10, of: 12, scores: [7900, 5800, 9200, 4300, 7300], gains: [900, 0, 1700, 450, 1200], was: 'High Five', sign: 'STOP DRINKING!!!', round: 'subject-food', question: 'd1-047', right: [2], gag: 'standby', second: 'STAND UP' },
}, WHO = [8, 6, 11, 10, 9];

/** runs in the TV's page. o: { part, vic, seed, day, who } */
async function show(o) {
  const load = (p) => import(p), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), { store } = await load('/src/shared/util.js'), { evening } = await load('/src/host/evening.js'), { gags } = await load('/src/host/gags.js'), { crewOf } = await load('/src/content/lines.js'), g = game, h = g.host, w = g.tv.world, P = g.players;
  store.set('lag', 0); g.settings.vic = o.vic; g.settings.voice = h.enabled = true; P.forEach((p, i) => { p.who = o.who[i]; }); g.tv.seats(P); for (let i = 0; i < 200 && !g.audio.ready; i++) await sleep(100); await w.busy; await w.full(); await sleep(1200); // whoever has just got a body comes up from behind the desk
  // the camera's own rolling comes first (clip-sound.mjs): nothing happens before __take
  const rolled = async (c) => { window.__ready = 1; while (!window.__rolling) await c.wait(40); window.__take = 1; }, over = (c) => { window.__done = 1; return c.wait(1500); };
  if (o.part === 'opening') {
    if (o.opening) { const { OPENINGS } = await load('/src/content/openings.js'), O = OPENINGS[o.vic].openings[o.opening], ready = h.prepare.bind(h); if (!O) console.error('no opening ' + o.opening); else h.prepare = (a) => { for (let i = 0; i < 200 && !(h.beats && h.beats[0].line.text === O[0][0]); i++) { h.beats = null; ready(a); } return h.beats; }; }
    const seg = g._segment.bind(g); g._segment = (r, fn) => seg(r, r.id !== 'open' ? fn : async (c) => { w.shot('wide', 0); await rolled(c); await fn(c); await over(c); }); g.run(); return; }
  const D = o.day, { intro } = await load('/src/tv/show.js'), { ask, reveal } = await load('/src/host/rounds/_quiz.js'), { roundOf } = await load('/src/host/rounds/index.js'), { BANKS, loadBanks } = await load('/src/content/index.js'); if (!BANKS.length) await loadBanks(); const r = roundOf(D.round), q = BANKS.find((x) => x.id === D.question);
  g.phase = 'show'; g.log = new Map(); g.total = D.of; g.index = D.n - 1; evening.choose(o.vic); evening.begin(D.of); evening.after(D.n); P.forEach((p, i) => { p.score = D.scores[i]; p.prize = null; p.stats = { right: 2, asked: 3, fastest: 2500, streak: 0, best: 2 }; }); g.tv.showtime(P); g.tv.seats(P); await w.full(); gags.begin(); g._chaos(); await g._mess; for (let i = 0; i < 100 && !w.set.crew; i++) await sleep(100);
  const x = crewOf(o.vic).find((e) => e.beats.some((b) => b.sign === D.sign)), d = gags.list.find((e) => e.name === D.gag); if (!x) console.error('no exchange with ' + D.sign); if (!d) console.error('no gag ' + D.gag); if (!q) console.error('no question ' + D.question);
  P.forEach((p, i) => { p.score -= D.gains[i]; }); h.director.round(P); P.forEach((p, i) => { p.score = D.scores[i]; }); if (x) h.crew.ahead(x); w.next(r); h.ahead(['intro_subject', 'lone', 'right', 'wrong', 'leader', 'last', ...(d && d.bank ? [d.bank] : [])]); await sleep(2500);
  /** the scores after round i + 1, with a word to the crew or something that goes wrong */
  const board = (i, name, gains, notes, kind, first) => { g.index = i; gags.places = ['scores']; gags.slots = [{ place: 'scores', kind, at: 0 }]; gags.next = kind === 'crew' ? x : null; return g._segment({ id: 'scores', soft: true }, async (c) => { if (first) { w.shot('wide', 0); await rolled(c); } await g.tv.scoreboard(c, g.standings(), { gains, notes, name, i, n: D.of, prize: null, word: () => g._gossip(c, D.of - i - 1, null) }); if (!window.__done && !first) await over(c); else await c.landed(); }); };
  await board(D.n - 1, D.was, new Map(P.map((p, i) => [p, D.gains[i]])), new Map(), 'crew', true); g.tv.seats(P);
  gags.slots = []; g.index = D.n; h.director.round(P); const y = D.second && crewOf(o.vic).find((e) => e.beats.some((b) => b.sign === D.second)); if (y) { gags.places = ['intro']; gags.slots = [{ place: 'intro', kind: 'crew', at: 0 }]; gags.next = y; h.crew.ahead(y); } await g._segment({ id: 'intro', soft: true }, (c) => intro(g.tv, c, { round: r, name: r.name, key: r.key || r.id }, D.n, D.of));
  const done = await g._segment(r, async (c) => {
    const options = q.w.slice(); options.splice(1 + D.n % 3, 0, q.a); const right = options.indexOf(q.a), rank = [2, 4, 1, 3, 0], a = await ask(c, { q, options, right, bot: (p) => { const i = P.indexOf(p); return { after: 1500 + rank[i] * 800, d: D.right.includes(i) ? right : (right + 1 + i % 3) % 4 }; } });
    await reveal(c, a, { q, score: (p, e, ok) => (ok ? c.speedPoints(e.ms, 12000) : 0) }); await c.landed(2600);
  });
  if (!D.tidy) evening.after(D.n + 1); g.tv.seats(P); if (d) { const say = d.play; gags.pick = () => ({ ...d, ms: d.ms + 4500, play: async (k) => { await say(k); k.c.sfx('laugh'); window.__done = 1; await k.wait(1500); } }); } // the clip ends while everybody is still standing there
  await board(D.n, r.name, done.gains, done.notes, 'gag'); console.log(JSON.stringify(gags.log)); window.__done = 1;
}
const vic = o.vic || (part === 'opening' ? 'clean' : 'dirty'), day = DAY[part] && { ...DAY[part] }; if (day) for (const k of ['sign', 'gag', 'round', 'question']) if (o[k]) day[k] = o[k];
const code = `(${show})(${JSON.stringify({ part, vic, day, who: WHO, opening: o.opening })}).catch((e) => console.error('evening-clip', e.stack))`;
const base = ['--bots', '5', '--query', `voice=vic&vic=${vic}`, '--cond', 'window.__ready', '--until', 'window.__done', '--secs', '90', '--steady', '1', '--seed', o.seed || '5', '--hold', '2', '--play', code, ...(+o.draft ? ['--fps', '24', '--every', '8', '--size', '640x360', '--gfx', 'low'] : ['--fps', '24', '--size', '1280x720', '--gfx', 'high'])];
const own = (k) => { const i = rest.indexOf(k); return i >= 0; }, args = []; for (let i = 0; i < base.length; i += 2) if (!own(base[i])) args.push(base[i], base[i + 1]);
process.exit(spawnSync(process.execPath, [fileURLToPath(new URL('./clip-sound.mjs', import.meta.url)), '', out, ...args, ...rest], { stdio: 'inherit' }).status || 0);
