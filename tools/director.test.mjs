// node --test tools/director.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { Director, themeOf, cueOf, KEEP } from '../src/host/director.js'; import { linesOf, banksOf, beatOf, coloursOf, caption, bare, STRONG, SCRIPTS, twins } from '../src/content/lines.js'; import { OPENINGS, allBeats, compose } from '../src/content/openings.js'; import { STAGES } from '../src/host/evening.js';
const memory = () => { const m = {}; return { get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, m }; };
const make = (o = {}) => { const c = { now: 1e6 }, e = { version: 'clean', stage: 0 }, d = new Director({ lines: linesOf, now: () => e, t: () => c.now, keep: memory(), ...o }); d.begin(); d.at = c; d.e = e; return d; };
const P = (n) => ['Red', 'Blue', 'Yellow', 'Green', 'White'].slice(0, n).map((id) => ({ id, score: 0 })), speak = (d, c) => { const ms = d.secs(c.line); d.began(c, ms); d.at.now += ms; d.ended(); return c; };
const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const every = (f) => { for (const v of Object.keys(STAGES)) for (const s of STAGES[v]) f(v, s); };
/** banks a show cannot do without: somebody has to say it */ const NEEDED = ['winner', 'tie', 'beforefinale'], RULES = banksOf('clean').filter((k) => k.startsWith('intro_'));

test('every line says whom it is for, and nobody can take it the wrong way', () => {
  for (const v of Object.keys(SCRIPTS)) {
    const seen = new Set(), all = [...banksOf(v).flatMap((k) => linesOf(v, k)), ...allBeats(v).map((b) => beatOf(v, b))];
    for (const l of all) {
      assert.ok(['one', 'all', 'self'].includes(l.to), `no "to": ${l.text}`); assert.ok(l.mood, l.text); assert.match(l.stages, /^[0-3]+$/, l.text); assert.ok(!seen.has(l.id), `twice in ${v}: ${l.text}`); seen.add(l.id); assert.ok(!/\{name\}|\{who\}/.test(l.text), l.text);
      if (l.to !== 'one') assert.ok(!l.text.includes('{colour}'), l.text); assert.ok(l.text.lastIndexOf('{colour}') <= 0, 'the colour stands at the front or nowhere: ' + l.text); if (v === 'clean') assert.ok(!STRONG.test(l.text), 'in the clean version: ' + l.text);
    }
  }
});
test('every bank has something to say at every stage where the show may ask for it', () => {
  every((v, s) => { const d = make(); Object.assign(d.e, { version: v, stage: s }); for (const k of [...NEEDED, ...RULES]) assert.ok(d.of(k, true).length, `${v} ${s}: ${k}`); });
  assert.deepEqual(banksOf('clean').filter((k) => k.startsWith('intro_')).sort(), banksOf('dirty').filter((k) => k.startsWith('intro_')).sort());
});
test('only lines of the version and the stage; a line that has to be said comes from next door rather than not at all', () => {
  every((v, s) => { const d = make(), [p] = P(1); Object.assign(d.e, { version: v, stage: s }); for (let i = 0; i < 60; i++) for (const k of banksOf(v)) { d.at.now += 60000; d.used.clear(); d.mem.said = {}; d.theme = ''; d.lastP = null; const c = d.cue(k, { p }, { sure: true, must: false }); if (!c) continue; assert.equal(c.line.version, v); if (cueOf(k)[0] < 3 && k !== 'saga') assert.ok(c.line.stages.includes(String(s)), `${v} ${s}: ${c.line.stages} ${c.line.text}`); } });
  const L = (stages, text) => ({ id: text, version: 'dirty', key: 'winner', stages, text, to: 'all', mood: 'glad' }), only = { winner: [L('1', 'a'), L('2', 'b')], right: [L('1', 'c')] }, d = make({ lines: (v, k) => only[k] || [] }); Object.assign(d.e, { version: 'dirty', stage: 3 });
  assert.equal(d.cue('winner').line.text, 'b'); assert.equal(d.cue('right', {}, { sure: true }), null); d.e.stage = 1; assert.equal(d.cue('winner').line.text, 'a');
});
test('what must be said is always said, however often a show asks', () => {
  every((v, s) => { const d = make(), [p] = P(1); Object.assign(d.e, { version: v, stage: s }); for (let i = 0; i < 40; i++) { if (i % 4 === 3) d.begin(); for (const k of [...NEEDED, ...(s === STAGES[v][0] ? ['join'] : []), ...RULES]) { d.at.now += 60000; const c = d.cue(k, { p }, { sure: true }); assert.ok(c, `silent: ${v} ${s} ${k}`); speak(d, c); } } });
});
test('a line to one player never starts without a player', () => {
  for (const v of ['clean', 'dirty']) { const d = make({ rnd: () => 0 }); Object.assign(d.e, { version: v, stage: 1 }); for (let i = 0; i < 40; i++) for (const k of banksOf(v)) { d.at.now += 60000; d.mem.said = {}; d.used.clear(); d.theme = ''; const c = d.cue(k, {}, { sure: true }); if (c) assert.notEqual(c.to, 'one', c.line.text); } }
  const [p] = P(1), c = make().cue('spin', { p }, { sure: true }); if (c.to === 'one') assert.equal(c.p, p);
});
test('quiet while a question is read, while people answer and before a decision; what must be said waits', () => {
  const p = P(1)[0]; for (const why of ['read', 'answer', 'beat']) { const d = make(); d.hold(why, 5000); assert.equal(d.cue('right', { p }, { sure: true }), null); assert.ok(d.cue('winner', { p })); assert.ok(d.held); d.at.now += 5001; assert.ok(!d.held); assert.ok(d.cue('right', { p }, { sure: true })); }
  const d = make(); d.hold('read'); d.free('read'); assert.ok(d.cue('right', { p }, { sure: true }));
});
test('one sentence at a time, with air in between', () => {
  const p = P(1)[0], d = make(); d.began(d.cue('minibad', { p }, { sure: true }), 2000); assert.equal(d.cue('minigood', { p }, { sure: true }), null); assert.ok(d.cue('winner', { p })); d.at.now += 2100; d.ended(); assert.equal(d.cue('right', { p }, { sure: true }), null); d.at.now += 13000; d.lastP = null; assert.ok(d.cue('right', { p }, { sure: true }));
});
test('a knockout by a friend is about the friend', () => {
  const [p, by] = P(2), d = make(); d.blame(by, p); d.at.now += 450; assert.equal(d.cue('out', { p }, { sure: true }).key, 'byfriend'); d.blame(null, p); assert.equal(d.cue('outwho', { p }, { sure: true }).key, 'selfout'); assert.equal(d.hit, null);
});
test('the scoreboard: what happened comes first', () => {
  const p = P(4), play = (...rounds) => { const d = make(); for (const r of rounds) { p.forEach((x, i) => (x.score = r[i])); d.round(p); } return d.news().map((x) => x.key + (x.p ? ' ' + x.p.id : '')); };
  assert.deepEqual(play([900, 500, 300, 100]), []); assert.equal(play([900, 500, 300, 100], [900, 1500, 1200, 1000])[0], 'leadlost Red'); assert.equal(play([900, 500, 300, 100], [1000, 600, 400, 2000])[0], 'comeback Green'); assert.ok(play([900, 500, 300, 100], [2000, 900, 500, 200]).includes('lastagain Green')); assert.ok(play([900, 500, 300, 100], [1000, 980, 400, 390]).includes('photofinish'));
});
test('three dozen shows of each version: no line twice in a show or in the next two, no theme twice running, the story in order, and not a word too many', () => {
  for (const v of ['clean', 'dirty']) {
    const rnd = dice(+(process.env.SEED || 5)); // the same shows every time; SEED=… for others
    const keep = memory(), tale = [...linesOf(v, 'saga'), ...linesOf(v, 'saga2')]; let asked = 0, said = 0, dry = 0, story = 0, evenings = 0, one = 0; const before = [], told = [];
    for (let s = 0; s < 36; s++) {
      const d = make({ keep, rnd }), ps = P(2 + (s % 4)), show = new Set(), any = () => ps[Math.floor(rnd() * ps.length)]; let theme = '', prev = null; Object.assign(d.e, { version: v, rounds: 0, of: 6 }); const told0 = story, jokes = [];
      const go = (k, x) => {
        asked++; const c = d.cue(k, x); d.at.now += 1500; if (!c) return; said++; speak(d, c); const free = k === 'join' || cueOf(c.key)[0] === 3; if (!free) { assert.ok(!show.has(c.line.id), 'again in this show: ' + c.line.text); for (const b of before.slice(-KEEP)) assert.ok(!b.has(c.line.id), 'said lately: ' + c.line.text); const t = jokes.find((x) => x.key === c.line.key && twins(x.text, c.line.text)); if (cueOf(c.key)[0] < 4) assert.ok(!t, 'the same joke in other words: ' + (t && t.text) + ' / ' + c.line.text); jokes.push(c.line); } show.add(c.line.id);
        const th = themeOf(c.line); if (!free) assert.ok(!th || th !== theme, `${th} twice: ${c.line.text}`); theme = th; if (c.to === 'one') { one++; assert.ok(c.p); if (!free && !/out|by|min/.test(c.key)) assert.notEqual(c.p, prev, 'the same player twice: ' + c.line.text); } prev = c.p; if (c.key === 'saga') { assert.equal(c.line, tale[story % tale.length]); assert.ok(+c.line.stages[0] <= d.e.stage, 'too drunk too soon'); told.push(c.line.stages); story++; }
      };
      const rounds = ['warmup', 'paint', 'topfive', 'shove', 'hunted', 'finale']; for (const [r, id] of rounds.entries()) {
        const q = r / rounds.length; d.e.stage = v === 'dirty' ? (r === 5 || q >= 0.75 ? 3 : q >= 0.4 ? 2 : 1) : q >= 0.5 ? 1 : 0; if (r) go('spin', { p: any() }); go(r % 2 ? 'tojungle' : 'tostudio', {}); go('intro_' + id, {});
        for (let k = 0; k < 5; k++) { d.at.now += 7000; if (r % 2) go(k === 3 ? 'lasttwo' : 'out', { p: any() }); else go(['right', 'wrong', 'wrong', 'allwrong', 'silly'][Math.floor(rnd() * 5)], { p: any() }); }
        ps.forEach((p) => { p.score += Math.floor(rnd() * 1500); }); d.e.rounds = r + 1; d.round(ps); d.at.now += 5000; go('leader', { p: ps.slice().sort((a, b) => b.score - a.score)[0] }); d.at.now += 4000;
      }
      go('winner', { p: ps[0] }); before.push(show); dry += d.stats.dry; if (story > told0) evenings++;
    }
    const share = said / asked; console.log(`${v}: suggested ${asked}, said ${said} (${Math.round(share * 100)}%), ${one} to one player, nothing left ${dry} times, ${story} pieces of the story, in ${evenings} of 36 shows`); assert.ok(share > 0.2 && share < 0.6, 'share ' + share); assert.ok(!tale.length || evenings >= 24, 'the story hardly moves: in ' + evenings + ' shows'); assert.ok(dry < asked * 0.32, 'runs dry too often: ' + dry); // asked far more often here than in any real show
  }
});
test('the same joke in other words', () => {
  for (const [a, b, same] of [["{colour}, pick a prize. They're rubbish, but they're free.", "{colour}, pick a prize. They're all shit, but they're free.", true], ["It's close. I don't care. But it's close.", "It's close. I don't give a shit. But it's close.", true], ["{colour}, down you go. Stay down. It's nice.", "{colour}, arse over tit. Stay down. It's nice.", true], ['No.', 'No. No, no. No.', false], ["{colour}, you're out. I'm jealous.", "{colour}, you're out. You lucky, lucky shit.", false], ["{colour}, correct. Calm down.", "{colour}, correct. Somebody write that down.", false]]) assert.equal(twins(a, b), same, a + ' / ' + b);
  const d = make(); Object.assign(d.e, { version: 'dirty', stage: 2 }); d.rnd = () => 0; const p = P(1)[0], first = d.pick('prize', p), two = linesOf('dirty', 'prize').find((x) => x !== first && twins(x.text, first.text)); if (two) { d.began({ key: 'prize', line: first, p }, 100); assert.ok(!d.fresh(two)); }
});
test('while some takes of a bank can be heard, the others wait', () => { const x = linesOf('clean', 'wrong').find((l) => l.stages.includes('0')), d = make({ spoken: (l) => l === x }); for (let i = 0; i < 9; i++) { d.mem.said = {}; assert.equal(d.pick('wrong', P(1)[0]), x); } });
test('with a voice, a bank without any recording keeps quiet, unless it has to be said', () => {
  const d = make({ rnd: () => 0, spoken: (l) => l.key === 'wrong', hears: () => true }), ps = P(3); assert.equal(d.cue('right', { p: ps[0] }), null); assert.equal(d.saga(), null); assert.ok(d.cue('wrong', { p: ps[0] })); assert.ok(d.cue('winner', { p: ps[0] })); assert.ok(make({ rnd: () => 0 }).cue('right', { p: ps[0] }));
});
test('the opening: right number of people, a different one every evening, nobody picked on', () => {
  for (const v of ['clean', 'dirty']) {
    const age = new Map(); let now = 0; const oldest = (l) => l.slice().sort((a, b) => (age.get(a.id) || 0) - (age.get(b.id) || 0))[0], names = []; for (let i = 0; i < 24; i++) { const mode = ['mix', 'quiz', 'jungle'][i % 3], l = compose(v, 1 + (i % 5), beatOf, oldest, { mode }); now++; l.forEach((b) => age.set(b.line.id, now)); names.push(l[0].name); assert.ok(l.length >= 4 && l.length <= 9); assert.ok(l.every((b) => b.line.to !== 'one' && b.line.version === v)); assert.ok(new Set(l.map((b) => b.line.id)).size === l.length); }
    const n = Object.keys(OPENINGS[v].openings).length; assert.equal(new Set(names.slice(0, n)).size, n); if (n > 1) for (let i = 1; i < names.length; i++) assert.notEqual(names[i], names[i - 1]); assert.equal(compose(v, 5, beatOf, oldest, { short: true }).length, 2); const long = compose(v, 5, beatOf, (l) => l[0]), less = compose(v, 5, beatOf, (l) => l[0], { secs: () => 9000 }); assert.equal(less.length, long.length - 1); assert.deepEqual([less[0].line, less[less.length - 1].line], [long[0].line, long[long.length - 1].line]); // too long: without the kind of show
  }
});
test('colours: every way for every player, version and stage, each a recording of its own', () => {
  const ids = new Set(); every((v, s) => { for (let look = 0; look < 5; look++) { const l = coloursOf(v, s, look); assert.ok(l.length >= 3, `${v} ${s} ${look}`); for (const w of l) { assert.ok(!ids.has(w.id)); ids.add(w.id); assert.ok(!/\{/.test(w.text + w.say)); } } });
  const p = { name: 'Priya' }, l = linesOf('dirty', 'spin').concat(linesOf('clean', 'spin')).filter((x) => x.text.startsWith('{colour}')); assert.ok(l.length); for (const x of l) { assert.match(caption(x.text, p), /^Priya, /); assert.ok(!/colour/.test(bare(x.text))); }
});
