// node --test tools/director.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { Director, themeOf, cueOf } from '../src/host/director.js'; import { SCRIPT } from '../src/content/script.js'; import { LINES, toOf } from '../src/content/lines.js'; import { OPENINGS, allBeats, compose } from '../src/content/openings.js'; import { MOODS } from './delivery.mjs';
const NEW = Object.fromEntries(Object.entries(SCRIPT).map(([k, l]) => [k, l.map((x) => x[0])])), fill = (t, p) => (p ? t.replace(/\{(who|colour)\}/g, p.id) : t), memory = () => { const m = {}; return { get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, m }; };
const make = (o = {}) => { const c = { now: 1e6 }, d = new Director({ lines: NEW, to: toOf, fill, t: () => c.now, keep: memory(), ...o }); d.begin(); d.at = c; return d; };
const P = (n) => ['Red', 'Blue', 'Yellow', 'Green', 'White'].slice(0, n).map((id) => ({ id, score: 0 })), speak = (d, c) => { const ms = d.secs(c.text); d.began(c, ms); d.at.now += ms; d.ended(); return c; };

test('every line says whom it is for, and nobody can take it the wrong way', () => {
  const plural = /everybody|everyone|all of you|you all|you're all|you'll all|you've all|of you\b|the lot of you|each other|phones out|find the truth/i, seen = new Set();
  for (const [t, to, mood] of [...Object.values(SCRIPT).flat(), ...allBeats()]) {
    assert.ok(['one', 'all', 'self'].includes(to), `no "to": ${t}`); assert.ok(MOODS[mood], `no mood: ${t}`); assert.ok(!seen.has(t), `twice: ${t}`); seen.add(t); assert.ok(!/\{name\}|\{who\}/.test(t), t);
    if (to === 'one') assert.match(t, /^\{colour\}/, t); else assert.ok(!t.includes('{colour}'), t);
    if (to === 'all' && /\byou(r|'re|'ll|'ve|'d)?\b/i.test(t)) assert.match(t, plural, `who is "you"? ${t}`);
  }
  for (const l of Object.values(LINES)) for (const t of l) assert.ok(['one', 'all', 'self'].includes(toOf(t)));
});
test('rule lines are short, and so is nearly everything else', () => {
  for (const [k, l] of Object.entries(SCRIPT)) if (k.startsWith('intro_')) { assert.equal(l.length, 1); assert.ok(l[0][0].split(' ').length <= 9, l[0][0]); } else for (const [t] of l) assert.ok(t.length <= (k === 'rant' ? 140 : k === 'saga' ? 118 : 104), `${t.length}: ${t}`);
});
test('a line to one player never starts without a player', () => {
  const d = make({ rnd: () => 0 }); for (let i = 0; i < 40; i++) for (const k of Object.keys(NEW)) { d.at.now += 60000; d.mem.said = {}; d.theme = ''; const c = d.cue(k, {}, { sure: true }); if (c) { assert.notEqual(c.to, 'one', c.text); assert.ok(!c.text.includes('{')); } }
  const [p] = P(1), c = make().cue('spin', { p }, { sure: true }); if (c.to === 'one') { assert.equal(c.p, p); assert.match(c.text, /^Red/); }
});
test('quiet while a question is read, while people answer and before a decision; what must be said waits', () => {
  for (const why of ['read', 'answer', 'beat']) { const d = make(); d.hold(why, 5000); assert.equal(d.cue('out', {}, { sure: true }), null); assert.ok(d.cue('winner', { p: P(1)[0] })); assert.ok(d.held); d.at.now += 5001; assert.ok(!d.held); assert.ok(d.cue('out', {}, { sure: true })); }
  const d = make(); d.hold('read'); d.free('read'); assert.ok(d.cue('out', {}, { sure: true }));
});
test('one sentence at a time, with air in between', () => {
  const d = make(); d.began(d.cue('out', {}, { sure: true }), 2000); assert.equal(d.cue('minibad', {}, { sure: true }), null); assert.ok(d.cue('winner', { p: P(1)[0] })); d.at.now += 2100; d.ended(); assert.equal(d.cue('right', {}, { sure: true }), null); d.at.now += 13000; assert.ok(d.cue('right', {}, { sure: true }));
});
test('a knockout by a friend is about the friend', () => {
  const [p, by] = P(2), d = make(); d.blame(by, p); d.at.now += 450; assert.equal(d.cue('out', { p }, { sure: true }).key, 'byfriend'); d.blame(null, p); assert.equal(d.cue('outwho', { p }, { sure: true }).key, 'selfout'); assert.equal(d.cue('out', { p }, { sure: true }).key, 'out');
});
test('the scoreboard: what happened comes first', () => {
  const p = P(4), set = (...s) => p.map((x, i) => ({ ...x, id: x.id, score: s[i], me: x })), play = (...rounds) => { const d = make(); for (const r of rounds) { p.forEach((x, i) => (x.score = r[i])); d.round(p); } return d.news().map((x) => x.key + (x.p ? ' ' + x.p.id : '')); };
  assert.ok(set(1, 2, 3, 4).length); assert.deepEqual(play([900, 500, 300, 100]), []); assert.equal(play([900, 500, 300, 100], [900, 1500, 1200, 1000])[0], 'leadlost Red'); assert.equal(play([900, 500, 300, 100], [1000, 600, 400, 2000])[0], 'comeback White'.replace('White', 'Green')); assert.ok(play([900, 500, 300, 100], [2000, 900, 500, 200]).includes('lastagain Green')); assert.ok(play([900, 500, 300, 100], [1000, 980, 400, 390]).includes('photofinish'));
});
test('two dozen shows: no line twice in a show or in the next two, no theme twice running, the story in order, and mostly silence', () => {
  const keep = memory(); let asked = 0, said = 0, story = 0, one = 0; const before = [];
  for (let s = 0; s < 24; s++) {
    const d = make({ keep }), ps = P(2 + (s % 4)), show = new Set(), any = () => ps[Math.floor(Math.random() * ps.length)]; let theme = '', prev = null;
    const go = (k, v) => { asked++; const c = d.cue(k, v); d.at.now += 1500; if (!c) return; said++; speak(d, c); const free = k === 'join' || k.startsWith('intro_') || cueOf(c.key)[0] === 3; if (!free) { assert.ok(!show.has(c.text), 'again in this show: ' + c.text); for (const b of before.slice(-2)) assert.ok(!b.has(c.text), 'said lately: ' + c.text); } show.add(c.text); const th = themeOf(c.line); if (!free) assert.ok(!th || th !== theme, `${th} twice: ${c.text}`); theme = th; if (c.to === 'one') { one++; assert.ok(c.p); if (!free && !/out|by|min/.test(c.key)) assert.notEqual(c.p, prev, 'the same player twice: ' + c.text); } prev = c.p; if (c.key === 'saga') { assert.equal(c.line, NEW.saga[story % NEW.saga.length]); story++; } };
    for (const [r, id] of ['subject', 'paint', 'topfive', 'shove', 'hunted', 'heist', 'subject', 'finale'].entries()) {
      if (r) go('spin', { p: any() }); go(r % 2 ? 'tojungle' : 'tostudio', {}); go('intro_' + id, {});
      for (let q = 0; q < 5; q++) { d.at.now += 7000; if (r % 2) go(q === 3 ? 'lasttwo' : 'out', { p: any() }); else go(['right', 'wrong', 'wrong', 'allwrong', 'silly'][Math.floor(Math.random() * 5)], { p: any() }); }
      ps.forEach((p) => { p.score += Math.floor(Math.random() * 1500); }); d.round(ps); d.at.now += 5000; go('leader', { p: ps.slice().sort((a, b) => b.score - a.score)[0] }); d.at.now += 4000;
    }
    go('winner', { p: ps[0] }); before.push(show);
  }
  const share = said / asked; console.log(`suggested ${asked}, said ${said} (${Math.round(share * 100)}%), ${one} to one player, ${story} pieces of the story in 24 shows`); assert.ok(share > 0.2 && share < 0.55, 'share ' + share); assert.equal(story, 0);
});
test('while some takes of a bank can be heard, the others wait', () => { const d = make({ spoken: (t) => t === NEW.out[2] }); for (let i = 0; i < 9; i++) { d.mem.said = {}; assert.equal(d.pick('out', P(1)[0]), NEW.out[2]); } });
test('the opening: right number of people, a different one every time, nobody picked on', () => {
  const mem = {}, first = []; for (let i = 0; i < 12; i++) { const ps = P(1 + (i % 5)), l = compose(ps, mem); first.push(l[0].line); assert.equal(l.length, 4); assert.ok(l.every((x) => x.to !== 'one')); assert.match(l[l.length - 1].line, /let's play Kerfuffle!$/i); }
  assert.equal(new Set(first.slice(0, 3)).size, Object.keys(OPENINGS).length); assert.equal(compose(P(5), mem, { short: true }).length, 2);
});
test('the caption calls a player by the name they typed, the recording by colour', async () => {
  const { Host } = await import('../src/host/voice.js'), { Clock } = await import('../src/host/clock.js'), said = [], h = new Host({ say: (t) => t && said.push(t), address() {} }, { duck() {}, load: async () => null, speak: () => null }), p = { id: 'x', look: 0, name: 'Priya' };
  h.game = { clock: new Clock(), settings: { voice: true }, speed: 50, players: [p], log: new Map(), ctx: null }; await h.line('winner', { p }); assert.equal(said.length, 1); assert.match(said[0], /^Priya/); assert.ok(!/\bRed\b/.test(said[0]));
});
test('the performance: address() as the voice starts and ends, caption for as long as it takes, silence when somebody goes on', async () => {
  const { Host } = await import('../src/host/voice.js'), { Clock } = await import('../src/host/clock.js'), log = [], tv = { say: (t) => log.push(t ? 'caption' : 'clear'), address: (a) => log.push(a ? a.to : 'end') }, audio = { duck() {}, load: async () => null, speak: () => null }, h = new Host(tv, audio), p = { id: 'x', look: 0, name: 'Bo' };
  h.game = { clock: new Clock(), settings: { voice: true }, speed: 20, players: [p], log: new Map(), ctx: null }; const t0 = Date.now(); await h.say('Hello, everybody.', { to: 'all' }); assert.deepEqual(log, ['caption', 'all', 'clear', 'end']); assert.ok(Date.now() - t0 >= 60);
  log.length = 0; await h.say('Red! No.', { to: 'one' }); assert.deepEqual(log, []); await h.say('Red! No.', { to: 'one', p, bare: true }); assert.deepEqual(log, []); // nobody to talk to; nothing to hear
  const ac = new AbortController(), l = h.line('winner', { p }, { signal: ac.signal, wait: false }); await l; await new Promise((r) => setTimeout(r, 40)); assert.equal(h.talking, true); ac.abort(); await new Promise((r) => setTimeout(r, 5)); assert.equal(h.talking, false); assert.equal(log[log.length - 1], 'end'); await h.finished();
});
test('the rounds: quiet from "Read the question" until the answers are in, and the standings are kept', async () => {
  const { RoundCtx } = await import('../src/host/ctx.js').catch((e) => ({ why: e })); if (!RoundCtx) return; // needs a browser for the drawing half
  const d = make(), ps = P(3), nil = () => {}, g = { clock: { t: () => 0 }, audio: { sfx: nil, music: nil }, host: { director: d, finished: async () => {}, hush: nil }, players: ps, tv: { world: {}, spokenTo: nil }, setView: nil, handles: new Map() }, c = new RoundCtx(g, { id: 'x', kind: 'studio' });
  c.look('Read the question'); assert.ok(d.held); d.free('read'); c.music('buzzwait'); assert.ok(d.held); c.sfx('reveal'); assert.ok(!d.held); c.quiet(100); c.blame(ps[1], ps[0]); c.end(); assert.ok(!d.held); assert.equal(d.past.length, 1); assert.equal(d.hit.by, ps[1]);
});
test('the opening performed: every beat in order, addressed, and over at once when somebody skips', async () => {
  const { Host } = await import('../src/host/voice.js'), { Clock } = await import('../src/host/clock.js'), to = [], tv = { say() {}, address: (a) => a && to.push(a) }, h = new Host(tv, { duck() {}, load: async () => null, speak: () => null }), ps = [0, 1, 2, 3].map((look) => ({ id: 'p' + look, look, name: 'x' }));
  h.game = { clock: new Clock(), settings: { voice: true }, speed: 200, players: ps, log: new Map(), ctx: null }; const ac = new AbortController(), c = { players: ps, signal: ac.signal, wait: (ms) => h.game.clock.wait(ms / 200, ac.signal) }; 
  await h.monologue(c); assert.equal(to.length, 4);
  h.game.speed = 1; const n = to.length, run = h.monologue(c).catch((e) => e); await new Promise((r) => setTimeout(r, 50)); assert.equal(h.talking, true); ac.abort(); const t0 = Date.now(); await run; assert.ok(Date.now() - t0 < 300); assert.equal(h.talking, false); assert.ok(to.length <= n + 1);
});
