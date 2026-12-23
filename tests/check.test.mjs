import test from 'node:test';
import assert from 'node:assert/strict';
import { clean } from '../docs/check.js';

// A made-up raid with one raider and one boss pull
const raid = () => ({ v: 1, code: 'AAAABBBBCCCC1234', date: 1790000000000, zone: 'Hyjal Summit', fights: [[1, 3337, 'Bandalar', 1, 0, 90000]],
  players: [{ id: 5, name: 'Testy', cls: 'Mage', spec: { 1: 'Frost' }, sets: [[[100, 2544], 0]], pull: { 1: [0, 0, 0, [17628]] }, uses: [[17531, 1, 12.5, 0, 0, 1800]] }],
  ab: { 17628: ['Supreme Power', 'inv_potion_41'] }, items: { 100: ['Hat', 3, 60, 'inv_helmet_01'] }, ench: { 2544: '+8 Healing' } });

test('a good raid stays the same', () => assert.deepEqual(clean(raid()), raid()));
test('numbers must be numbers', () => {
  for (const f of [r => r.players[0].id = '5" onclick="x', r => r.players[0].uses[0][4] = '<b>', r => r.fights[0][0] = '1', r => r.date = 'now', r => r.players[0].sets[0][0][0] = {}]) { const r = raid(); f(r); assert.throws(() => clean(r)); }
});
test('unknown fields, classes and picture names are dropped', () => {
  const r = raid(); r.extra = 1; r.players[0].onclick = 'x'; r.players[0].cls = 'constructor'; r.items[100][3] = '../x"'; r.items.__proto__x = 1;
  const c = clean(r); assert.equal(c.extra, undefined); assert.equal(c.players[0].onclick, undefined); assert.equal(c.players[0].cls, 'Unknown'); assert.equal(c.items[100][3], ''); assert.deepEqual(Object.keys(c.items), ['100']);
});
test('names are cut and lose control characters', () => { const r = raid(); r.players[0].name = 'a\u202eb\u0000' + 'x'.repeat(500); const n = clean(r).players[0].name; assert.ok(n.startsWith('abx') && n.length === 40); });
test('uses and pulls of fights that do not exist are dropped', () => { const r = raid(); r.players[0].uses.push([1, 77, 0, 0, 0, 0]); r.players[0].pull[77] = [0, 0, 0, []]; const p = clean(r).players[0]; assert.equal(p.uses.length, 1); assert.deepEqual(Object.keys(p.pull), ['1']); });
test('rubbish is refused', () => { for (const x of [null, 1, {}, [], { v: 1 }]) assert.throws(() => clean(x)); });
test('only safe addresses of raiders are kept', () => {
  const r = raid(); r.ids = { testy: 114343979, 'two words': 'eu/pvp', a: 'javascript:1', b: 'eu/../x', c: 'eu/x"><b>', d: -1, e: {}, f: 'eu/x/y' };
  assert.deepEqual(clean(r).ids, { testy: 114343979, 'two words': 'eu/pvp' });
});
