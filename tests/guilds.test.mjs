import test from 'node:test';
import assert from 'node:assert/strict';
import { allGuilds, findGuilds } from '../docs/read.js';
import { Q } from '../docs/queries.js';
import { known } from '../server/worker.js';

test('all guilds are read with questions the server passes on', async () => {
  const seen = [], l = await allGuilds(async (q, v) => {
    assert.ok(known(q, v)); seen.push(q);
    if (q === Q.servers) return { worldData: { r16: { slug: 'EU', servers: { data: [{ id: 7, name: 'PvP', guilds: { last_page: 10 } }] } }, r17: null } };
    return { guildData: Object.fromEntries([...q.matchAll(/(p\d+): guilds\(serverID: 7, limit: 100, page: (\d+)/g)].map(m => [m[1], { data: [{ id: +m[2], name: m[2] === '3' ? 'Deleted' : 'Guild ' + m[2] }] }])) };
  });
  assert.equal(seen.length, 3); assert.equal(l.length, 9); assert.deepEqual(l.find(g => g[0] === 10), [10, 'Guild 10', 'PvP', 'EU']);
});
test('the best fitting guild comes first', () => {
  const l = [[1, 'The Losers'], [2, 'Loser'], [3, 'los'], [4, 'Ålos'], [5, 'Other'], [6, 'Closed']].map(g => [...g, 'PvP', 'EU']);
  assert.deepEqual(findGuilds(l, 'LOS').map(g => g.id), [3, 2, 1, 4, 6]); assert.deepEqual(findGuilds(l, 'alos').map(g => g.id), [4]); assert.deepEqual(findGuilds(l, ' '), []);
});
