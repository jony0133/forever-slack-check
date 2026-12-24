// Every question that is asked at WarcraftLogs to read a log or a guild. The server (server/worker.js) passes on these and nothing else,
// so after a change here it has to be put online again.
export const FOREVER = [16, 17, 18, 19, 20]; // the regions with Forever servers
const events = (more, args) => `query($code: String, $fightIDs: [Int], $start: Float, $end: Float${more}) { reportData { report(code: $code) { events(fightIDs: $fightIDs, startTime: $start, endTime: $end, limit: 10000, ${args}) { data nextPageTimestamp } } } }`;
export const Q = {
  report: `query($code: String) { reportData { report(code: $code) { title startTime endTime zone { name } rankedCharacters { id name }
    fights { id encounterID name kill startTime endTime friendlyPlayers friendlySpecs }
    masterData { abilities { gameID name icon } actors(type: "Player") { id name server subType } } } } }`,
  gear: events('', 'dataType: CombatantInfo'),
  uses: events(', $filter: String', 'dataType: All, filterExpression: $filter'),
  details: 'query($code: String, $fightIDs: [Int]) { reportData { report(code: $code) { playerDetails(fightIDs: $fightIDs, includeCombatantInfo: true) } } }',
  owner: 'query($code: String) { reportData { report(code: $code) { owner { name } } } }',
  // Who uploaded a log and for which guild. `owner` is the same without the guild, for when that fails.
  origin: 'query($code: String) { reportData { report(code: $code) { owner { name } guild { name faction { name } } } } }',
  ranked: 'query($code: String) { reportData { report(code: $code) { rankedCharacters { id name } } } }',
  guild: 'query($id: Int, $page: Int) { guildData { guild(id: $id) { name } } reportData { reports(guildID: $id, limit: 100, page: $page) { has_more_pages data { code title startTime endTime zone { name } } } } }',
  servers: `{ worldData { ${FOREVER.map(n => `r${n}: region(id: ${n}) { slug servers(limit: 10) { data { id name guilds(limit: 100) { last_page } } } }`).join(' ')} } }`,
  points: '{ rateLimitData { limitPerHour pointsSpentThisHour } }',
};
// Up to 8 pages of the guilds of one server. `old` is the question without factions, which a page that was open before still asks.
export const guildPages = (server, from, n, old) => `{ guildData { ${Array.from({ length: n }, (_, i) => `p${i}: guilds(serverID: ${server}, limit: 100, page: ${from + i}) { data { id name${old ? '' : ' faction { name }'} } }`).join(' ')} } }`;
