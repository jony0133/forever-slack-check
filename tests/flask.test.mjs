import test from 'node:test';
import assert from 'node:assert/strict';
import { readLog } from '../docs/read.js';
import { Q } from '../docs/queries.js';

// Six pulls of one raider in the same gear. `stamina` is what the log says at each pull, `more` the buffs in its list.
const PULL = 12e5, read = (stamina, more = [], events = []) => {
  const fights = stamina.map((_, i) => ({ id: i + 1, encounterID: 3491, name: 'B', kill: false, startTime: i * PULL, endTime: i * PULL + 6e4, friendlyPlayers: [1], friendlySpecs: [] }));
  const gear = Array.from({ length: 19 }, (_, i) => ({ id: 100 + i, icon: 'x.jpg', itemLevel: 60, quality: 4 }));
  const info = stamina.map((n, i) => ({ type: 'combatantinfo', timestamp: i * PULL, fight: i + 1, sourceID: 1, gear, auras: (more[i] || []).map(a => ({ ability: a, name: 'Buff ' + a })), stamina: n, strength: 1, agility: 1, intellect: 1, spirit: 1 }));
  const ask = async q => { const report = q === Q.report ? { title: 'T', startTime: 1, endTime: 9e6, zone: { name: 'Z' }, fights, masterData: { abilities: [{ gameID: 1293742, name: 'Flask of Natural Precision', icon: 'inv_potionc_3.jpg' }], actors: [{ id: 1, name: 'A', subType: 'Warrior' }] } }
    : q === Q.gear ? { events: { data: info } } : q === Q.uses ? { events: { data: events } } : {}; return { reportData: { report }, rateLimitData: null }; };
  globalThis.fetch = async () => ({ ok: false });
  return readLog(ask, 'AbCdEfGh12345678', () => {}, () => false).then(r => (r.players[0].quiet || []).filter(x => x[0] === 1293742).map(x => x[1]));
};
test('30 more stamina is the flask the log leaves out', async () => {
  assert.deepEqual(await read([330, 330, 330, 300, 300, 330]), [1, 2, 3, 6]);
  assert.deepEqual(await read([363, 363, 330, 330], [[20217], [20217], [20217], [20217]]), [1, 2]); // with Blessing of Kings
  assert.deepEqual(await read([345, 330, 300], [[25804], [], []]), [1, 2]); // Rumsey Rum gives 15
});
test('other changes in stamina are not the flask', async () => {
  assert.deepEqual(await read([300, 300, 300]), []);
  assert.deepEqual(await read([325, 325, 300]), []);
  assert.deepEqual(await read([330, 300, 300]), []); // one pull alone
  assert.deepEqual(await read([330, 330, 300], [[1293741], [1293741], []]), []); // a flask the log does list
});
test('one trace of the flask is enough when stamina never changes', async () => {
  assert.deepEqual(await read([330, 330, 330], [], [{ type: 'applybuff', timestamp: PULL + 5e3, fight: 2, sourceID: 1, targetID: 1, abilityGameID: 1293742 }]), [1, 2, 3]);
});
