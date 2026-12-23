// Reads one log from WarcraftLogs, or a list of logs, inside the browser. Used by web.js.
import { reader, isItem } from './reader.js';

// `ask(query, variables, wait)` sends one question to the V2 API. Who signs in, and how, is decided by whoever passes it in.
export const fail = (m, status) => Object.assign(Error(m), { status });
const AS = typeof window === 'undefined' ? { headers: { 'user-agent': 'Mozilla/5.0' } } : {};
// What an answer of the V2 API means: the data, or an error in plain words.
export function answer(j) {
  if (j.data && !j.errors) return j.data;
  const m = j.errors?.[0]?.message || 'no data'; throw fail(/does not exist|not found|permission|private/i.test(m) ? 'WarcraftLogs could not find that, or it is private.' : 'WarcraftLogs says: ' + m.slice(0, 200));
}

// The pictures a log needs, by name. A download that fails is tried again, so no item is left with an empty box.
export const iconNames = r => [...new Set([...Object.values(r.items).map(i => i[3]), ...Object.values(r.ab).map(a => a[1]).filter(n => /^inv_/.test(n))])].filter(n => /^[\w-]+$/.test(n));
export async function pictures(names, wait = 15000) {
  const out = {}, list = [...names];
  await Promise.all(Array.from({ length: AS.headers ? 6 : 24 }, async () => { for (let n; (n = list.pop());) for (let t = 0; t < 3 && !out[n]; t++) {
    if (t) await new Promise(r => setTimeout(r, 300 * t));
    try {
      const r = await fetch(`https://assets.rpglogs.com/img/warcraft/abilities/${n}.jpg`, { signal: AbortSignal.timeout(wait), ...(t ? { cache: 'reload' } : {}), ...AS }); // a copy the browser kept from showing the picture may not be read, so a second try skips it
      if (r.status === 404) break;
      const b = r.ok ? new Uint8Array(await r.arrayBuffer()) : [];
      if (b[0] === 0xff && b[1] === 0xd8 && b.length < 20000) out[n] = btoa(String.fromCharCode(...b));
    } catch {}
  } }));
  return out;
}

// The logs of a guild. V2 knows a guild by its ID only (checked 2026-12-23), so a link with a name is looked up in the list of its server.
// `guilds` is that list, for who has it already.
export const FOREVER = [16, 17, 18, 19, 20]; // the regions with Forever servers
const slug = s => s.toLowerCase().replace(/ /g, '-');
async function findGuild(ask, [region, server, name]) {
  const r = await ask(`{ worldData { ${FOREVER.map(n => `r${n}: region(id: ${n}) { slug servers(limit: 10) { data { id name guilds(limit: 100) { last_page } } } }`).join(' ')} } }`);
  const s = Object.values(r.worldData).filter(g => g?.slug.toLowerCase() === region).flatMap(g => g.servers?.data || []).find(s => slug(s.name) === server);
  for (let p = 1; s && p <= s.guilds.last_page; p += 8) {
    const d = (await ask(`{ guildData { ${Array.from({ length: Math.min(8, s.guilds.last_page - p + 1) }, (_, i) => `p${i}: guilds(serverID: ${+s.id}, limit: 100, page: ${p + i}) { data { id name } }`).join(' ')} } }`)).guildData;
    const g = Object.values(d).flatMap(x => x?.data || []).find(g => g.name?.toLowerCase() === name || slug(g.name || '') === name); if (g) return g.id;
  }
}
export async function listLogs(ask, text, guilds = []) {
  const part = text.match(/\/guild\/(?!id\/)([a-z]{2})\/([^/?#]+)\/([^/?#]+)/i)?.slice(1).map(x => { try { return decodeURIComponent(x.replace(/\+/g, ' ')).toLowerCase(); } catch { return x.toLowerCase(); } });
  const id = part ? guilds.find(g => g.region.toLowerCase() === part[0] && slug(g.server) === part[1] && (g.name.toLowerCase() === part[2] || slug(g.name) === part[2]))?.id || await findGuild(ask, part) : text.match(/\/guild\/(?:[a-z-]+\/)?(\d+)/)?.[1];
  if (!id) throw fail('nobody');
  let rows = [], name;
  for (let page = 1, more = true; more && page <= 10; page++) {
    const r = await ask('query($id: Int, $page: Int) { guildData { guild(id: $id) { name } } reportData { reports(guildID: $id, limit: 100, page: $page) { has_more_pages data { code title startTime endTime zone { name } } } } }', { id: +id, page });
    if (!r.guildData.guild) throw fail('nobody'); name = r.guildData.guild.name; rows.push(...r.reportData.reports?.data || []); more = r.reportData.reports?.has_more_pages;
  }
  return { name, logs: rows.filter(r => r?.zone).map(r => ({ code: r.code, title: r.title || '', zone: r.zone.name, date: r.startTime, end: r.endTime })).sort((a, b) => b.date - a.date) };
}

export async function readLog(ask, code, say, stopped) {
  let calls = 0;
  const q = async (query, v) => { if (stopped()) throw fail('Stopped.'); calls++; return (await ask(query, { code, ...v }, () => say({ wait: 1 }))).reportData?.report; };
  const rep = await q(`query($code: String) { reportData { report(code: $code) { title startTime endTime zone { name } rankedCharacters { id name }
    fights { id encounterID name kill startTime endTime friendlyPlayers friendlySpecs }
    masterData { abilities { gameID name icon } actors(type: "Player") { id name server subType } } } } }`);
  if (!rep) throw fail('WarcraftLogs could not find that log, or it is private.');
  rep.fights = rep.fights.filter(f => f.encounterID < 10000 || f.encounterID === 251084); // 251084 is Onyxia. The other high numbers are whole dungeon runs that ended up in a raid log
  say({ part: .1 });
  const icon = s => (s || '').replace('.jpg', ''), known = new Map((rep.masterData?.abilities || []).map(a => [a.gameID, a]));
  const ids = [...known.values()].filter(a => a.name && isItem({ guid: a.gameID, name: a.name, abilityIcon: a.icon || '' })).map(a => a.gameID); if (known.has(11351)) ids.push(11351);
  const fightIDs = rep.fights.map(f => f.id), length = rep.endTime - rep.startTime, byFight = new Map(fightIDs.map(i => [i, []]));
  const events = async (args, vars, from, to) => {
    for (let start = 0; start != null;) {
      const e = (await q(`query($code: String, $fightIDs: [Int], $start: Float, $end: Float${args.filter ? ', $filter: String' : ''}) { reportData { report(code: $code) { events(fightIDs: $fightIDs, startTime: $start, endTime: $end, limit: 10000, ${args.text}) { data nextPageTimestamp } } } }`, { fightIDs, start, end: length, ...vars })).events;
      for (const x of e?.data || []) byFight.get(x.fight)?.push(x);
      start = e?.nextPageTimestamp > start ? e.nextPageTimestamp : null;
      say({ part: from + (to - from) * (start == null ? 1 : start / length) });
    }
  };
  // Only what is needed: the gear and buff list at each pull, and events of items.
  await events({ text: 'dataType: CombatantInfo' }, {}, .1, .3);
  for (let i = 0; i < ids.length; i += 150) await events({ filter: 1, text: 'dataType: All, filterExpression: $filter' }, { filter: `ability.id IN (${ids.slice(i, i + 150).join(', ')})` }, .3 + .5 * i / ids.length, .3 + .5 * Math.min(1, (i + 150) / ids.length));

  // The shared reader expects events the way the site itself sends them.
  const players = new Set((rep.masterData?.actors || []).map(a => a.id));
  const shape = e => {
    const n = e.abilityGameID ?? e.ability?.guid, a = known.get(n);
    return { ...e, targetIsFriendly: e.targetIsFriendly ?? players.has(e.targetID), ...(n ? { ability: e.ability || { guid: n, name: a?.name || '', abilityIcon: a?.icon || '' } } : {}) };
  };
  const get = async url => {
    const m = url.match(/replaysegment\/\w+\/\d+\/(\d+)\/(\d+)$/);
    if (!m) return { friendlies: (rep.masterData?.actors || []).map(a => ({ id: a.id, name: a.name, type: a.subType })), fights: rep.fights.map(f => ({ id: f.id, boss: f.encounterID, name: f.name, kill: f.kill, start_time: f.startTime, end_time: f.endTime })) };
    const f = rep.fights.find(f => f.startTime === +m[1] && f.endTime === +m[2]);
    return { events: byFight.get(f.id).map(shape).sort((a, b) => (b.type === 'combatantinfo') - (a.type === 'combatantinfo') || a.timestamp - b.timestamp) };
  };
  const { P, ab, items, ench, fights, bosses } = await reader(code, get, { done: 0, of: 0 });
  for (const id in ab) { const a = known.get(+id); if (a) { ab[id][0] ||= a.name || ''; ab[id][1] ||= icon(a.icon); } }
  for (const f of bosses) { const v = rep.fights.find(x => x.id === f.id); v.friendlyPlayers?.forEach((id, i) => { const s = String(v.friendlySpecs?.[i] || '').split('-').pop(); if (P[id] && s && s !== P[id].cls) P[id].spec[f.id] = s; }); }

  // Item and enchant names, and any spec still missing, are in the player details.
  const d = await q('query($code: String, $fightIDs: [Int]) { reportData { report(code: $code) { playerDetails(fightIDs: $fightIDs, includeCombatantInfo: true) } } }', { fightIDs: bosses.map(f => f.id) }).catch(e => { console.error(code + ': no player details, ' + e.message); return null; });
  const details = d?.playerDetails?.data?.playerDetails || d?.playerDetails?.playerDetails || {};
  for (const e of Object.values(details).flat()) {
    const p = P[e?.id]; if (!p) continue;
    const s = e.specs?.[0]?.spec || e.specs?.[0]; if (typeof s === 'string') for (const f in p.pull) p.spec[f] ??= s;
    for (const g of e.combatantInfo?.gear || []) {
      if (items[g.id] && !items[g.id][0]) items[g.id][0] = g.name || '';
      if (g.permanentEnchant) ench[g.permanentEnchant] ||= g.permanentEnchantName || '';
      if (g.temporaryEnchant) ench[g.temporaryEnchant] ||= g.temporaryEnchantName || '';
    }
  }
  say({ part: .9 });
  const many = (list, fn) => Promise.all(Array.from({ length: 6 }, async () => { while (list.length) await fn(list.pop()).catch(() => {}); }));
  const name = async (kind, id) => { const r = await fetch(`https://nether.wowhead.com/forever/tooltip/${kind}/${id}`, { signal: AbortSignal.timeout(15000) }); return r.ok ? (await r.json()).name || '' : ''; };
  const used = new Set(Object.values(P).flatMap(p => [...p.uses.map(u => u[0]), ...Object.values(p.pull).flatMap(x => [...x[3], ...(x[4] || [])])]));
  for (const id in ab) if (!used.has(+id)) delete ab[id];
  await many(Object.keys(items).filter(id => !items[id][0]), async id => { items[id][0] = await name('item', id); });
  await many(Object.keys(ab).filter(id => !ab[id][0] && /^(inv_|trade_)/.test(ab[id][1])), async id => { ab[id][0] = await name('spell', id); });
  const icons = await pictures(iconNames({ items, ab }));
  const list = Object.values(P).filter(p => Object.keys(p.pull).length || p.uses.length);
  if (!list.length) throw fail('This log has no raiders in it.');
  const l = await ask('{ rateLimitData { limitPerHour pointsSpentThisHour } }').then(x => x.rateLimitData).catch(() => null);
  console.log(`${code}: ${list.length} raiders, ${bosses.length} boss pulls, ${calls} requests${l ? `, ${Math.round(l.pointsSpentThisHour)} of ${l.limitPerHour} points used this hour` : ''}`);
  return { v: 1, code, date: rep.startTime, zone: rep.zone?.name || rep.title || 'Raid', fights: fights.map(f => [f.id, f.boss, f.name, f.boss > 0 ? +!!f.kill : -1, f.start_time, f.end_time - f.start_time]), players: list, ab, items, ench, icons,
    ids: Object.fromEntries((rep.rankedCharacters || []).filter(c => c?.name).map(c => [c.name.toLowerCase(), c.id])) };
}
