import test from 'node:test';
import assert from 'node:assert/strict';
import { origin } from '../docs/read.js';
import { clean } from '../docs/check.js';
import { Q } from '../docs/queries.js';
import { known } from '../server/worker.js';

const code = 'AbCdEfGh12345678', log = r => async (q, v) => { assert.ok(known(q, v)); return { reportData: { report: r } }; };
test('the guild of a log and its faction', async () => {
  assert.deepEqual(await origin(log({ owner: { name: 'Al' }, guild: { name: 'los', faction: { name: 'Horde' } } }), code), { by: 'Al', guild: ['los', 'H'] });
  assert.deepEqual(await origin(log({ owner: { name: 'Al' }, guild: null }), code), { by: 'Al', guild: 0 });
  assert.deepEqual(await origin(async q => { if (q === Q.origin) throw Error('no'); return { reportData: { report: { owner: { name: 'Al' } } } }; }, code), { by: 'Al' });
});
test('a guild is cleaned before it is kept', () => {
  const raid = g => clean({ v: 1, code, date: 1, zone: 'Z', fights: [[1, 5, 'B', 1, 0, 9]], ab: {}, items: {}, ench: {}, players: [{ id: 1, name: 'A', cls: 'Mage', spec: {}, sets: [[]], pull: {}, uses: [] }], guild: g }).guild;
  assert.deepEqual([raid(['los', 'A']), raid(['x', '"><b>']), raid(0), raid(undefined), raid('no')], [['los', 'A'], ['x', ''], 0, undefined, undefined]);
});
