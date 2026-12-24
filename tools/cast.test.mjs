// Whoever is on offer (CAST in src/shared/brand.js) needs all of their files: the person, the monkey, and both portraits in five colours and six moods.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { CAST, OFFER, PLAYER_LOOKS, whoOf, monkeyOf, faceFile } from '../src/shared/brand.js';
const at = (f) => new URL('../' + f, import.meta.url), there = (f) => assert.ok(fs.existsSync(at(f)), 'missing: ' + f), NAMES = fs.readFileSync(at('src/scene/cast/contestants.js'), 'utf8').match(/NAMES = \[(.*?)\]/)[1].replace(/['\s]/g, '').split(',');

test('everybody on offer has their files', () => {
  assert.ok(OFFER.length >= PLAYER_LOOKS.length); assert.equal(NAMES.length, CAST.length);
  for (const who of OFFER) { there(`assets/models/people-${NAMES[who]}.glb`); there(`assets/models/monkey-${monkeyOf(who)}.bin`); for (const kind of ['people', 'tribe']) PLAYER_LOOKS.forEach((_, look) => { for (const mood of ['idle', 'press', 'right', 'wrong', 'robbed', 'out']) there(faceFile(kind, who, look, mood)); }); }
});
test('a monkey belongs to one person', () => { const l = CAST.map((c) => c.monkey); assert.equal(new Set(l).size, l.length); });
test('who somebody is: their choice, or the one born with their colour', () => { assert.equal(whoOf({ who: 6, look: 2 }), 6); assert.equal(whoOf({ look: 3 }), 3); assert.equal(whoOf({ who: 99, look: 1 }), 1); assert.equal(whoOf(null, 4), 4); assert.equal(whoOf({ who: null, look: 0 }), 0); });
test('no two pictures share a file', () => { const l = CAST.map((_, who) => PLAYER_LOOKS.map((__, look) => faceFile('people', who, look))).flat(); assert.equal(new Set(l).size, l.length); });
