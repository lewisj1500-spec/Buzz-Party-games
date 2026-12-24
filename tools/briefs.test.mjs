// The sign before every game (src/content/briefs.js): every game has all three parts, nothing is longer than its place, every button and every number is the one in the game.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { BRIEFS, PLACES, ROOM, briefOf } from '../src/content/briefs.js';
const src = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), round = (id) => src(`host/rounds/${id}.js`), bare = (t) => t.replace(/[[\]]/g, ''), num = (t) => +String(t).replace(/[^\d]/g, '');
const IDS = [...src('host/rounds/index.js').match(/const IDS = \[([^\]]+)\]/)[1].matchAll(/'([\w-]+)'/g)].map((m) => m[1]), KINDS = ['buzz', 'bars', 'order', 'buzzbars', 'barsbuzz', 'type', 'stick'];
/** every sign there is: [who, sign], for five, for two and for one */
const all = Object.entries(BRIEFS).flatMap(([id]) => [5, 2, 1].map((n) => [`${id} for ${n}`, briefOf({ id, name: id, kind: '' }, n), id]));
/** a number the game itself counts with */
const has = (id, re) => { const m = round(id).match(re); assert.ok(m, `${id}: ${re} is not in the game any more, look at its sign`); return m.slice(1).join(',').split(',').map(Number); };
const cells = (id, n = 5) => briefOf({ id, name: id }, n).score.cells.map(([v]) => v), places = (id) => cells(id).map(num);

test('every game that can come up has its aim, what to do and what scores', () => {
  assert.ok(IDS.length > 20); for (const id of [...IDS, 'subject']) assert.ok(BRIEFS[id], `${id} has no sign`);
  for (const [who, b] of all) { assert.equal(b.aim.length, 2, `${who}: how to win and how to go out`); assert.ok(b.do.length >= 2 && b.do.length <= 3, `${who}: two or three things to do`); assert.ok(b.score.cells.length >= 1, `${who}: no scoring`); assert.ok(b.score.places ? b.score.cells.length <= 5 : b.score.cells.length <= 3, `${who}: too many numbers`); assert.ok(KINDS.includes(b.hands.k), who); }
});
test('no line is longer than its place, and none ends in a full stop', () => {
  for (const [who, b] of all) {
    const fits = (t, most, what) => { assert.ok(bare(t).length <= most, `${who}, ${what}: ${bare(t).length} of ${most}: ${t}`); assert.ok(!/[.]$/.test(t), `${who}: ${t}`); assert.ok(!/ {2}|\bmonkey\b|\bhe\b|\bshe\b|\bhis\b|\bher\b/i.test(t), `${who}: ${t}`); };
    for (const t of b.aim) fits(t, ROOM.AIM, 'aim'); for (const t of b.do) fits(t, b.hands.k === 'stick' ? ROOM.SIDE : ROOM.STEP, 'do'); for (const [, t] of b.score.cells) fits(t, ROOM.CELL, 'score'); fits(b.score.note, ROOM.NOTE, 'note');
  }
});
test('every button on a sign is a button in that game', () => {
  const always = ['Send']; // the one beside every field to type in: src/phone/widgets/type.js
  for (const [who, b, id] of all) for (const t of [...b.do.flatMap((l) => [...l.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1])), ...(b.hands.label ? [b.hands.label] : [])]) assert.ok(always.includes(t) ? b.hands.k === 'type' : new RegExp(`(label|verb):[^,}]*'${t.replace(/[!?]/g, '\\$&')}'|text: \`\\$\\{p\\.name\\} ${t}\``).test(round(id)), `${who}: there is no button "${t}"`);
});
test('the numbers on the signs are the numbers in the games', () => {
  assert.deepEqual(PLACES, src('host/ctx.js').match(/payout\(groups, table = \[([\d, ]+)\]/)[1].split(',').slice(0, 5).map(Number));
  const last = src('host/rounds/_floor.js').match(/PAY = \[([\d, ]+)\]/)[1].split(',').map(Number); for (const id of ['stampede', 'pudding']) assert.deepEqual(places(id), last);
  for (const [id, re] of [['heights', /PAY = \[([\d, ]+)\]/], ['nearenough', /PAY = \[([\d, ]+)\]/], ['pies', /PRIZES = \[([\d, ]+)\]/]]) assert.deepEqual(places(id), has(id, re), id);
  const [exact] = has('nearenough', /EXACT = (\d+)/), [small] = has('pies', /SMALL = (\d+)/); assert.match(BRIEFS.nearenough.score.note, new RegExp(`\\b${exact} more`)); assert.match(BRIEFS.pies.score.note, new RegExp(`^${small} for each`));
  assert.deepEqual(cells('dibs'), [`${has('dibs', /BASE = (\d+)/)[0]}–1,000`, `−${has('dibs', /FINE = (\d+)/)[0]}`]); assert.equal(has('dibs', /BASE = (\d+)/)[0] + has('dibs', /EARLY = (\d+)/)[0], 1000);
  assert.equal(num(cells('fingers')[0]), has('fingers', /LOOT = (\d+)/)[0]); const [each, bonus] = has('inline', /EACH = (\d+), ALL = (\d+)/); assert.deepEqual(places('inline'), [each, 4 * each + bonus]);
  const tune = has('tune', /WORTH = \[([\d, ]+)\]/); assert.deepEqual(cells('tune'), [`${Math.min(...tune)}–1,000`, `−${has('tune', /FINE = (\d+)/)[0]}`]); assert.equal(Math.max(...tune), 1000);
  const top = has('topfive', /value: \[([\d, ]+)\]/); assert.equal(cells('topfive')[0], `${Math.min(...top)}–${Math.max(...top)}`); assert.equal(num(cells('topfive')[2]), has('topfive', /call: (\d+)/)[0]); assert.equal(cells('topfive')[1], '×2 ×3 ×4'); assert.equal(has('topfive', /most: (\d+)/)[0], 4);
  const [per] = has('obscure', /per: (\d+)/), [best] = has('obscure', /best: (\d+)/), [least] = has('obscure', /least: (\d+)/); assert.deepEqual(cells('obscure').slice(0, 2), [`${least}–${100 * per}`, `+${best}`]);
  const h = (k) => has('hunted', new RegExp(`${k}: (\\d+)`))[0]; assert.deepEqual(places('hunted'), [h('away'), h('packGets'), h('right')]); for (const n of [5, 2]) { const s = briefOf({ id: 'hunted', name: '' }, n).score.cells.map((x) => x[1]); assert.match(s[0], new RegExp(`lose[s]? ${h('packPays')}\\b`)); assert.match(s[1], new RegExp(`loses ${h('caught')}\\b`)); }
  assert.deepEqual(places('bluff'), [has('bluff', /truth: (\d+)/)[0], has('bluff', /fooled: (\d+)/)[0]]); const bets = has('brass', /STAKES = \[([\d, ]+)\]/), [rounds] = has('brass', /ROUNDS = (\d+)/); assert.equal(BRIEFS.brass.score.note, `Bets: ${bets[0]} to 1,000, later up to ${rounds},000`); assert.equal(Math.max(...bets), 1000);
});
test('the last game of a jungle show pays double, and only as many places as there are players', () => {
  const b = briefOf({ id: 'shove', name: 'Off You Go', kind: 'mini', final: true }, 3); assert.deepEqual(b.score.cells, [['4,000', '1st'], ['3,200', '2nd'], ['2,600', '3rd']]); assert.match(b.score.note, /double/); assert.equal(briefOf({ id: 'shove', name: '', kind: 'mini' }, 2).score.cells.length, 2);
});
test('a game without a sign of its own gets one from its rules', () => { const b = briefOf({ id: 'new', name: 'New', kind: 'mini', how: ['Do this', 'Or that'] }, 4); assert.deepEqual(b.do, ['Do this', 'Or that']); assert.equal(b.score.cells.length, 4); assert.ok(b.aim.length); assert.ok(briefOf({ id: 'new', name: 'New', kind: 'quiz' }).do.length); });
