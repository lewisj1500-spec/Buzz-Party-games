// node --test tools/match.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { matcher, norm, words, tidy, same } from '../src/host/match.js';
const L = (...a) => a.map((s) => { const [name, ...also] = s.split('='); return { name, also }; });
const hit = (m, l, t) => { const r = m.find(t); return r ? l[r.i].name : null; };
test('case, accents, punctuation, articles, plurals, numbers', () => {
  assert.equal(norm('The CRÈME   brûlée!!'), 'creme brulee'); assert.equal(norm("Fishermen's Friends"), norm('fishermens friend')); assert.equal(norm('twenty-one'), '21'); assert.equal(norm('Seven Up'), norm('7 up'));
  assert.equal(norm('one hundred and one'), norm('100 1')); assert.equal(norm('U.S.A.'), 'usa'); assert.equal(norm('fish & chips'), norm('fish and chip')); assert.deepEqual(words(''), []); assert.equal(norm('cherries'), 'cherry');
});
const africa = L('Niger', 'Nigeria', 'Mali', 'Malawi', 'Guinea', 'Guinea-Bissau', 'Equatorial Guinea', 'Gambia=The Gambia', 'Zambia', 'Ivory Coast=Côte d’Ivoire', 'Chad', 'Mauritius', 'Mauritania', 'Zimbabwe', 'Mozambique', 'Democratic Republic of the Congo=DR Congo=DRC', 'Republic of the Congo=Congo-Brazzaville');
test('different real answers stay different', () => {
  const m = matcher(africa); for (const x of africa) assert.equal(hit(m, africa, x.name), x.name);
  const w = L('Iran', 'Austria', 'Slovakia', 'Georgia'), k = matcher(w); for (const t of ['Iraq', 'Australia', 'Slovenia', 'Oman']) assert.equal(k.find(t), null, t);
  assert.equal(hit(matcher(L('Nigeria')), L('Nigeria'), 'niger'), null); assert.equal(hit(matcher(L('Niger')), L('Niger'), 'nigeria'), null);
});
test('spelling mistakes', () => {
  const m = matcher(africa), t = { zimbabway: 'Zimbabwe', mozambeque: 'Mozambique', mozambiqe: 'Mozambique', nigera: null, nigerria: 'Nigeria', 'ivery coast': 'Ivory Coast', 'cote divoire': 'Ivory Coast', 'the gambia': 'Gambia', 'guinea bissau': 'Guinea-Bissau', 'bissau guinea': 'Guinea-Bissau', 'dr congo': 'Democratic Republic of the Congo', mauritus: 'Mauritius' };
  for (const [g, want] of Object.entries(t)) { const got = hit(m, africa, g); if (want) assert.equal(got, want, g); }
});
test('short words are strict, longer ones forgiving', () => {
  const l = L('Boots', 'Tea', 'Milk', 'Toothbrush', 'Trousers=Pants', 'Bread', 'Sandwich', 'Broccoli', 'Socks'), m = matcher(l);
  for (const [g, w] of [['boat', null], ['pea', null], ['sea', null], ['milc', 'Milk'], ['mikl', 'Milk'], ['tooth brush', 'Toothbrush'], ['toothbrushes', 'Toothbrush'], ['toothbursh', 'Toothbrush'], ['trowsers', 'Trousers'], ['pant', 'Trousers'], ['paint', null], ['beard', null], ['board', null], ['sandwhich', 'Sandwich'], ['brocolli', 'Broccoli'], ['a pair of socks', 'Socks'], ['rocks', null], ['cup of tea', 'Tea'], ['tea towel', null], ['', null], ['?!', null], ['putting on my trousers', 'Trousers']]) assert.equal(hit(m, l, g), w, g);
});
test('names: the surname is enough when only one has it', () => {
  const l = L('Sean Connery', 'Roger Moore', 'Daniel Craig', 'Demi Moore', 'Pierce Brosnan'), m = matcher(l, { last: true });
  assert.equal(hit(m, l, 'connery'), 'Sean Connery'); assert.equal(hit(m, l, 'conery'), 'Sean Connery'); assert.equal(hit(m, l, 'moore'), null); assert.equal(hit(m, l, 'Connery, Sean'), 'Sean Connery'); assert.equal(hit(m, l, 'daniel crag'), 'Daniel Craig'); assert.equal(hit(m, l, 'pearce brosnan'), 'Pierce Brosnan');
});
test('numbers never bend', () => { const l = L('Apollo 11', 'Ocean’s Eleven', '101 Dalmatians=One Hundred and One Dalmatians'), m = matcher(l); assert.equal(hit(m, l, 'apollo 13'), null); assert.equal(hit(m, l, 'apollo eleven'), 'Apollo 11'); assert.equal(hit(m, l, 'oceans 11'), 'Ocean’s Eleven'); assert.equal(hit(m, l, 'one hundred and one dalmations'), '101 Dalmatians'); });
test('tidy and same', () => { assert.equal(tidy('  a\n b\u202e  c '), 'a b c'); assert.equal(tidy('x'.repeat(99)).length, 40); assert.ok(same('Hippopotamus', 'hippopotomus')); assert.ok(!same('goat', 'boat')); assert.ok(!same('', '')); });
