import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { known } from '../server/worker.js';
import { readLog, listLogs } from '../docs/read.js';
import { answer } from '../docs/read.js';
import { clean } from '../docs/check.js';
import { Q } from '../docs/queries.js';

const CODE = 'AAAABBBBCCCC1234', SITE = 'https://jony0133.github.io', real = globalThis.fetch;
// A made-up WarcraftLogs with one raider, one boss pull and one flask
const data = (query, v) => {
  const rep = r => ({ data: { reportData: { report: v.code === CODE ? r : null } } });
  if (query === Q.report) return rep({ title: 'T', startTime: 1790000000000, endTime: 1790000090000, zone: { name: 'Hyjal Summit' }, rankedCharacters: [{ id: 9, name: 'Testy' }], fights: [{ id: 1, encounterID: 3337, name: 'Bandalar', kill: true, startTime: 0, endTime: 90000, friendlyPlayers: [5], friendlySpecs: ['Mage-Frost'] }], masterData: { abilities: [{ gameID: 17628, name: 'Supreme Power', icon: 'inv_potion_41.jpg' }], actors: [{ id: 5, name: 'Testy', server: 'S', subType: 'Mage' }] } });
  if (query === Q.gear) return rep({ events: { data: [{ timestamp: 1, type: 'combatantinfo', fight: 1, sourceID: 5, gear: [{ id: 100, quality: 3, itemLevel: 60, icon: 'inv_helmet_01.jpg', permanentEnchant: 2544 }], auras: [{ source: 5, ability: 17628, stacks: 1, icon: 'inv_potion_41.jpg', name: 'Supreme Power' }] }], nextPageTimestamp: null } });
  if (query === Q.uses) return rep({ events: { data: [], nextPageTimestamp: null } });
  if (query === Q.details) return rep({ playerDetails: { data: { playerDetails: { dps: [{ id: 5, name: 'Testy', specs: ['Frost'], combatantInfo: { gear: [{ id: 100, name: 'Hat', permanentEnchant: 2544, permanentEnchantName: '+8 Healing' }] } }] } } } });
  if (query === Q.servers) return { data: { worldData: { r16: { slug: 'eu', servers: { data: [{ id: 7, name: 'Some Server', guilds: { last_page: 10 } }] } } } } };
  if (/guilds\(/.test(query)) return { data: { guildData: { p0: { data: [{ id: 42, name: 'Slackers' }] } } } };
  if (query === Q.guild) return { data: { guildData: { guild: { name: 'Slackers' } }, reportData: { reports: { has_more_pages: false, data: [{ code: CODE, title: 'T', startTime: 1, endTime: 2, zone: { name: 'Hyjal Summit' } }] } } } };
  return { data: { rateLimitData: { limitPerHour: 1000, pointsSpentThisHour: 1 } } };
};
let asked = [], state = 200;
const kept = new Map(), KEPT = { get: async k => kept.has(k) ? new Blob([kept.get(k)]).stream() : null, put: async (k, b) => { kept.set(k, b); } };
const env = { SITES: SITE, WCL_ID: 'id', WCL_SECRET: 'very-secret', KEPT }, waiting = [];
const send = (body, { origin = SITE, method = 'POST', path = '/ask', e = env } = {}) => worker.fetch(new Request('https://x.workers.dev' + path, { method, headers: { origin }, ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}) }), e, { waitUntil: p => waiting.push(p) });
const ask = async (query, variables) => { const r = await send({ query, variables }); if (!r.ok) throw Error((await r.json()).error); const j = await r.json(); await Promise.all(waiting); return answer(j); };
test.beforeEach(() => { asked = []; state = 200; kept.clear();
  globalThis.fetch = async (u, o = {}) => { u = String(u);
    if (u.endsWith('/oauth/token')) return Response.json({ access_token: 'token', expires_in: 3600 });
    if (u.endsWith('/api/v2/client')) { const j = JSON.parse(o.body); asked.push(j); assert.equal(o.headers.authorization, 'Bearer token'); return state === 200 ? Response.json(data(j.query, j.variables)) : new Response('no', { status: state }); }
    return new Response('', { status: 404 }); }; });
test.after(() => { globalThis.fetch = real; });

test('a whole log is read through the server, and the second visitor costs nothing', async () => {
  const one = clean(await readLog(ask, CODE, () => {}, () => false)); assert.equal(one.players[0].name, 'Testy'); assert.equal(one.items[100][0], 'Hat');
  const first = asked.filter(a => a.query !== Q.points).length; assert.ok(first >= 4); asked = [];
  assert.deepEqual(clean(await readLog(ask, CODE, () => {}, () => false)), one); assert.equal(asked.filter(a => a.query !== Q.points).length, 0);
});
test('a guild is found by name through the server', async () => { const l = await listLogs(ask, 'https://forever.warcraftlogs.com/guild/eu/some-server/slackers'); assert.equal(l.name, 'Slackers'); assert.equal(l.logs[0].code, CODE); });
test('only our own questions are passed on', async () => {
  for (const [q, v] of [['{ userData { currentUser { name } } }', {}], [Q.report + ' ', { code: CODE }], [Q.report, { code: '"' }], [Q.report, {}], [Q.uses, { code: CODE, fightIDs: [1], start: 0, end: 1, filter: 'type = "death"' }], [Q.gear, { code: CODE, fightIDs: ['1'], start: 0, end: 1 }], [`{ guildData { p0: guilds(serverID: 7, limit: 100, page: 1) { data { id name members { total } } } } }`, {}]]) { assert.equal(known(q, v), null); assert.equal((await send({ query: q, variables: v })).status, 400); }
  assert.equal((await send('rubbish')).status, 400); assert.equal((await send('x'.repeat(40000))).status, 413); assert.equal(asked.length, 0);
});
test('extra values are dropped', () => assert.deepEqual(known(Q.report, { code: CODE, more: 1 }).v, { code: CODE }));
test('only our own page may ask', async () => { const r = await send({ query: Q.report, variables: { code: CODE } }, { origin: 'https://other.example' }); assert.equal(r.status, 403); assert.equal(r.headers.get('access-control-allow-origin'), null); assert.equal((await send('', { method: 'GET' })).status, 405); assert.equal((await send({}, { path: '/' })).status, 404); });
test('the address itself shows a face', async () => { const r = await send('', { method: 'GET', path: '/' }); assert.equal(r.status, 200); assert.match(await r.text(), /\(\^\^\)\//); });
test('private or missing logs are not kept', async () => { const v = { code: 'ZZZZBBBBCCCC1234' }; for (let i = 0; i < 2; i++) assert.equal((await ask(Q.report, v)).reportData.report, null); assert.equal(asked.length, 2); });
test('a used-up limit and a busy visitor are told apart', async () => {
  state = 429; let r = await send({ query: Q.report, variables: { code: CODE } }); assert.equal(r.status, 429); assert.equal((await r.json()).error, 'limit');
  r = await send({ query: Q.report, variables: { code: CODE } }, { e: { ...env, VISITOR: { limit: async () => ({ success: false }) } } }); assert.equal((await r.json()).error, 'slow');
});
test('the secret is never in an answer', async () => { for (const s of [200, 401, 403, 429, 500]) { state = s; const r = await send({ query: Q.owner, variables: { code: CODE } }), t = await r.text() + JSON.stringify([...r.headers]); assert.ok(!/very-secret|Bearer|"token"/.test(t)); } });
