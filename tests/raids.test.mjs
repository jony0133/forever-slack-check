import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const window = {}; new Function('window', fs.readFileSync(new URL('../docs/rules.js', import.meta.url), 'utf8') + ';window.R = window.RULES ?? RULES')(window); const RULES = window.R;
const names = (...a) => RULES.raidsIn(...a).map(z => `${z.zone} ${z.n}/${z.of}`);

test('a log with one raid', () => assert.deepEqual(names('Hyjal Summit', [3337, 3338, 3337]), ['Hyjal Summit 2/13']));
test('a log with two raids names both, the larger part first', () => assert.deepEqual(names('Onyxia\'s Lair', [251084, 3337, 3338]), ['Hyjal Summit 2/13', 'Onyxia\'s Lair 1/1']));
test('the name of a raid without pulls is not used', () => assert.deepEqual(names('Onyxia\'s Lair', [3491]), ['Barrow Deeps 1/9']));
test('unknown bosses and raids keep the name of the log', () => { assert.deepEqual(names('Molten Core', [1, 2]), ['Molten Core 2/2']); assert.deepEqual(names('The Barrow Deeps'), ['Barrow Deeps 0/9']); });
test('each raid of a log has its own raiders and pulls', () => {
  const man = (id, fs, uses) => ({ id, name: 'P' + id, pull: Object.fromEntries(fs.map(f => [f, [0, 0, 0, []]])), spec: {}, uses });
  const r = { zone: 'Onyxia\'s Lair', fights: [[1, 251084, 'Onyxia', 1, 0, 100], [2, 0, 'Owl', -1, 150, 10], [3, 3337, 'Bandalar', 1, 900, 100]], players: [man(1, [1, 3], [[5, 1, 0], [5, 3, 0]]), man(2, [1], [[5, 1, 0], [5, 2, 0]])] };
  const a = RULES.part(r, 'Hyjal Summit'), b = RULES.part(r, 'Onyxia\'s Lair');
  assert.deepEqual([a.fights.map(f => f[0]), a.players.map(p => [p.id, Object.keys(p.pull), p.uses.length])], [[3], [[1, ['3'], 1]]]);
  assert.deepEqual([b.fights.map(f => f[0]), b.players.map(p => [p.id, Object.keys(p.pull), p.uses.length])], [[1, 2], [[1, ['1'], 1], [2, ['1'], 2]]]);
});
