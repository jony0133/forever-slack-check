// Reads one log from WarcraftLogs, or a list of logs, inside the browser. Used by web.js.
import { reader, isItem } from './reader.js';

// `ask(query, variables, wait)` sends one question to the V2 API. Who signs in, and how, is decided by whoever passes it in.
import { Q, FOREVER, guildPages } from './queries.js';
export { FOREVER };
export const fail = (m, status) => Object.assign(Error(m), { status });
const AS = typeof window === 'undefined' ? { headers: { 'user-agent': 'Mozilla/5.0' } } : {};
// What an answer of the V2 API means: the data, or an error in plain words.
export function answer(j) {
  if (j.data && !j.errors) return j.data;
  const m = j.errors?.[0]?.message || 'no data'; throw fail(/does not exist|not found|permission|private/i.test(m) ? 'WarcraftLogs could not find that, or it is private.' : 'WarcraftLogs says: ' + m.slice(0, 200));
}

// The pictures a log needs, by name. A download that fails is tried again, so no item is left with an empty box.
export const iconNames = r => [...new Set([...Object.values(r.items).map(i => i[3]), ...Object.values(r.ab).map(a => a[1]).filter(n => /^(inv|trade_alchemy)_/.test(n))])].filter(n => /^[\w-]+$/.test(n));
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
const slug = s => s.toLowerCase().replace(/ /g, '-');
async function findGuild(ask, [region, server, name]) {
  const r = await ask(Q.servers);
  const s = Object.values(r.worldData).filter(g => g?.slug.toLowerCase() === region).flatMap(g => g.servers?.data || []).find(s => slug(s.name) === server);
  for (let p = 1; s && p <= s.guilds.last_page; p += 8) {
    const d = (await ask(guildPages(+s.id, p, Math.min(8, s.guilds.last_page - p + 1)))).guildData;
    const g = Object.values(d).flatMap(x => x?.data || []).find(g => g.name?.toLowerCase() === name || slug(g.name || '') === name); if (g) return g.id;
  }
}
const side = f => ({ Alliance: 'A', Horde: 'H' }[f?.name] || '');
// What an answer says about where a log came from: its uploader, and its guild as [name, faction] or 0
export const originOf = r => ({ by: r?.owner?.name || '', ...(r && 'guild' in r ? { guild: r.guild?.name ? [r.guild.name, side(r.guild.faction)] : 0 } : {}) });
export const origin = (ask, code) => ask(Q.origin, { code }).catch(() => ask(Q.owner, { code })).then(x => originOf(x.reportData.report));
// Every guild on the Forever servers, as [id, name, server, region, faction], the faction as A, H or nothing. Unlike people, these can be listed in full.
export async function allGuilds(ask) {
  const r = await ask(Q.servers), jobs = [], out = new Map();
  for (const g of Object.values(r.worldData)) for (const s of g?.servers?.data || []) for (let p = 1, last = s.guilds?.last_page || 0; p <= last; p += 8) jobs.push([+s.id, p, Math.min(8, last - p + 1), s.name, g.slug]);
  await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift());) {
    const d = (await ask(guildPages(j[0], j[1], j[2])).catch(() => ask(guildPages(j[0], j[1], j[2], true)))).guildData; // names without a color are better than no names
    for (const g of Object.values(d).flatMap(x => x?.data || [])) if (g.name && !/^deleted?$/i.test(g.name)) out.set(g.id, [g.id, g.name, j[3], j[4], side(g.faction)]);
  } }));
  return [...out.values()];
}
// The guilds that fit what is typed, the best first
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
export function findGuilds(all, text) {
  const t = plain(text.slice(0, 60)), tight = t.replace(/ /g, ''); if (!t) return [];
  const rank = n => n === t ? 0 : n.startsWith(t) ? 1 : n.split(' ').some(w => w.startsWith(t)) ? 2 : n.includes(t) || n.replace(/ /g, '').includes(tight) ? 3 : 9;
  return all.map(g => [rank(plain(g[1])), g]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1][1].localeCompare(b[1][1], 'en')).slice(0, 12).map(([, g]) => ({ id: g[0], name: g[1], server: g[2], region: g[3], faction: g[4] || '' }));
}
export async function listLogs(ask, text, guilds = []) {
  const part = text.match(/\/guild\/(?!id\/)([a-z]{2})\/([^/?#]+)\/([^/?#]+)/i)?.slice(1).map(x => { try { return decodeURIComponent(x.replace(/\+/g, ' ')).toLowerCase(); } catch { return x.toLowerCase(); } });
  const id = part ? guilds.find(g => g.region.toLowerCase() === part[0] && slug(g.server) === part[1] && (g.name.toLowerCase() === part[2] || slug(g.name) === part[2]))?.id || await findGuild(ask, part) : text.match(/\/guild\/(?:[a-z-]+\/)?(\d+)/)?.[1];
  if (!id) throw fail('nobody');
  let rows = [], name;
  for (let page = 1, more = true; more && page <= 10; page++) {
    const r = await ask(Q.guild, { id: +id, page });
    if (!r.guildData.guild) throw fail('nobody'); name = r.guildData.guild.name; rows.push(...r.reportData.reports?.data || []); more = r.reportData.reports?.has_more_pages;
  }
  return { name, logs: rows.filter(r => r?.zone).map(r => ({ code: r.code, title: r.title || '', zone: r.zone.name, date: r.startTime, end: r.endTime })).sort((a, b) => b.date - a.date) };
}

export async function readLog(ask, code, say, stopped) {
  let calls = 0;
  const q = async (query, v) => { if (stopped()) throw fail('Stopped.'); calls++; return (await ask(query, { code, ...v }, () => say({ wait: 1 }))).reportData?.report; };
  const rep = await q(Q.report);
  if (!rep) throw fail('WarcraftLogs could not find that log, or it is private.');
  rep.fights = rep.fights.filter(f => f.encounterID < 10000 || f.encounterID === 251084); // 251084 is Onyxia. The other high numbers are whole dungeon runs that ended up in a raid log
  say({ part: .1 });
  const icon = s => (s || '').replace('.jpg', ''), known = new Map((rep.masterData?.abilities || []).map(a => [a.gameID, a]));
  const ids = [...known.values()].filter(a => a.name && isItem({ guid: a.gameID, name: a.name, abilityIcon: a.icon || '' })).map(a => a.gameID); if (known.has(11351)) ids.push(11351);
  const fightIDs = rep.fights.map(f => f.id), length = rep.endTime - rep.startTime, byFight = new Map(fightIDs.map(i => [i, []]));
  const parts = []; // how far each question is; they are asked at the same time
  const events = async (args, vars) => {
    const n = parts.push(0) - 1, out = [];
    for (let start = 0; start != null;) {
      const e = (await q(args, { fightIDs, start, end: length, ...vars })).events;
      for (const x of e?.data || []) out.push(x);
      start = e?.nextPageTimestamp > start ? e.nextPageTimestamp : null;
      parts[n] = start == null ? 1 : start / length; say({ part: .1 + .7 * parts.reduce((a, b) => a + b, 0) / parts.length });
    }
    return out;
  };
  // Only what is needed: the gear and buff list at each pull, and events of items.
  const jobs = [[Q.gear, {}]]; for (let i = 0; i < ids.length; i += 150) jobs.push([Q.uses, { filter: `ability.id IN (${ids.slice(i, i + 150).join(', ')})` }]);
  // Kept in the order of the questions, whichever answer comes first.
  for (const l of await Promise.all(jobs.map(j => events(...j)))) for (const x of l) byFight.get(x.fight)?.push(x);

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
  const d = await q(Q.details, { fightIDs: bosses.map(f => f.id) }).catch(e => { if (e.message === 'key') throw e; console.error(code + ': no player details, ' + e.message); return null; });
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
  const icons = pictures(iconNames({ items, ab })); icons.catch(() => {});
  await many(Object.keys(items).filter(id => !items[id][0]), async id => { items[id][0] = await name('item', id); });
  await many(Object.keys(ab).filter(id => !ab[id][0] && /^(inv_|trade_)/.test(ab[id][1])), async id => { ab[id][0] = await name('spell', id); });
  const list = Object.values(P).filter(p => Object.keys(p.pull).length || p.uses.length);
  if (!list.length) throw fail('This log has no raiders in it.');
  if (typeof window === 'undefined') ask(Q.points).then(x => x.rateLimitData).catch(() => null).then(l => console.log(`${code}: ${list.length} raiders, ${bosses.length} boss pulls, ${calls} requests${l ? `, ${Math.round(l.pointsSpentThisHour)} of ${l.limitPerHour} points used this hour` : ''}`));
  return { v: 1, how: 2, code, date: rep.startTime, zone: rep.zone?.name || rep.title || 'Raid', fights: fights.map(f => [f.id, f.boss, f.name, f.boss > 0 ? +!!f.kill : -1, f.start_time, f.end_time - f.start_time]), players: list, ab, items, ench, icons: await icons,
    ids: Object.fromEntries((rep.rankedCharacters || []).filter(c => c?.name).map(c => [c.name.toLowerCase(), c.id])) };
}
