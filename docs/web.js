// The web version: it reads logs inside the browser, either through the site's own small server (server/worker.js), which needs no signing in, or signed in to WarcraftLogs as the visitor.
// Signing in is there for private logs, and for when the server has nothing left to give. The key of the server is never in the page.
// This is the PKCE sign-in from https://www.warcraftlogs.com/api/docs. The visitor types their password on WarcraftLogs only.
(() => {
const SITE = 'https://www.warcraftlogs.com', HOME = location.origin + location.pathname.replace(/index\.html$/, ''); // the redirect URL of the client must be exactly this
const K = 'slack-bot-client', T = 'slack-bot-token', P = 'slack-bot-signin', L = 'slack-bot-raids';
const get = (k, s = localStorage) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } }, put = (k, v, s = localStorage) => { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const isCode = c => /^[A-Za-z0-9]{16}$/.test(c || ''), sleep = ms => new Promise(r => setTimeout(r, ms)), out = Error('key');
// A client ID is public by design. A finished site has its own in WEB_CLIENT; until then it is typed in once and kept in this browser.
const SERVER = window.WEB_SERVER || '', can = () => !!token() || !!SERVER; // can read logs right now
const signNow = why => Object.assign(Error('key'), { why }); // why signing in is needed after all
const client = () => window.WEB_CLIENT || get(K) || '';
// WarcraftLogs gives out a key for a year. This page forgets it after 30 days, so an old browser does not keep it.
const MONTH = 30 * 864e5; { const t = get(T); if (t && !(t.until < Date.now() + MONTH)) put(T, { ...t, until: Date.now() + MONTH }); }
const token = () => { const t = get(T); return t && t.id === client() && t.until > Date.now() ? t.value : ''; };
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=+$/, '').replaceAll('+', '-').replaceAll('/', '_'), random = () => b64(crypto.getRandomValues(new Uint8Array(48)));
const checked = import('./check.js'), code = import('./read.js'), asks = import('./queries.js');

// Leaves for WarcraftLogs. `next` is the link to open after coming back.
async function signIn(next = '') {
  const v = random(), state = random(); if (!put(P, { v, state, next, at: Date.now() }, sessionStorage)) throw Error('The browser blocks storage for this page, so signing in cannot work.');
  location.assign(SITE + '/oauth/authorize?' + new URLSearchParams({ client_id: client(), code_challenge: b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))), code_challenge_method: 'S256', state, redirect_uri: HOME, response_type: 'code' }));
}
// Back from WarcraftLogs: the address holds a code that works once. It is taken out of the address at once.
const back = (async () => {
  const q = new URLSearchParams(location.search), was = get(P, sessionStorage);
  // Came back without signing in: the link is kept, so it can be started again.
  if (!q.has('state') || !q.has('code') && !q.has('error')) { put(P, null, sessionStorage); return was?.next && Date.now() - was.at < 36e5 ? { left: was.next } : {}; }
  history.replaceState(null, '', location.pathname + location.hash); put(P, null, sessionStorage);
  if (!was || was.state !== q.get('state')) return { error: 'That sign-in was not started here, or it is too old. Try again.' };
  if (q.has('error')) return { next: was.next, error: q.get('error') === 'access_denied' ? 'You did not allow it on WarcraftLogs, so the log was not read.' : 'WarcraftLogs could not sign you in (' + q.get('error').replace(/[^\w ]/g, '').slice(0, 40) + ').' };
  const r = await fetch(SITE + '/oauth/token', { method: 'POST', headers: { accept: 'application/json' }, body: new URLSearchParams({ client_id: client(), code_verifier: was.v, redirect_uri: HOME, grant_type: 'authorization_code', code: q.get('code') }), signal: AbortSignal.timeout(20000) }).catch(() => null);
  const j = await r?.json().catch(() => null);
  if (!r?.ok || !j?.access_token) return { next: was.next, error: r ? 'WarcraftLogs did not accept the sign-in. Check that the client is public and that its redirect URL is exactly ' + HOME : 'WarcraftLogs is not answering. Try again later.' };
  put(T, { id: client(), value: j.access_token, until: Date.now() + Math.min(MONTH, (j.expires_in || 3600) * 950) });
  return { next: was.next };
})();

async function viaServer(text, variables, wait, signal) {
  const { answer, fail } = await code;
  for (let k = 0; k < 5; k++) {
    if (signal?.aborted) throw fail('Stopped.');
    const r = await fetch(SERVER + '/ask', { method: 'POST', body: JSON.stringify({ query: text, variables }), signal: AbortSignal.any([AbortSignal.timeout(90000), ...(signal ? [signal] : [])]) }).catch(() => null);
    if (r?.ok) return answer(await r.json());
    const why = (await r?.json().catch(() => null))?.error;
    if (why === 'limit') throw signNow('Too many logs were read this hour. Sign in to go on with your own limit, or try again later.');
    if (r && r.status < 500 && why !== 'slow') break;
    wait(); await sleep(why === 'slow' ? 20000 : 2000);
  }
  throw signNow('Reading without signing in does not work right now. Sign in, or try again later.');
}
async function query(text, variables = {}, wait = () => {}, signal) {
  if (!token() && SERVER) return viaServer(text, variables, wait, signal);
  const { answer, fail } = await code;
  for (let k = 0; k < 6; k++) {
    if (signal?.aborted) throw fail('Stopped.'); if (!token()) throw out;
    const r = await fetch(SITE + '/api/v2/user', { method: 'POST', headers: { authorization: 'Bearer ' + token(), 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ query: text, variables }), signal: AbortSignal.any([AbortSignal.timeout(90000), ...(signal ? [signal] : [])]) }).catch(() => null);
    if (r?.status === 401) { put(T, null); if (SERVER) return viaServer(text, variables, wait, signal); throw out; }
    if (r?.ok) return answer(await r.json());
    if (r && r.status < 500 && r.status !== 429) throw fail('WarcraftLogs answered with error ' + r.status + '.');
    wait(); await sleep(r?.status === 429 ? 20000 : 3000);
  }
  throw fail('WarcraftLogs is not answering, or your hourly limit is used up. Try again later.');
}

// Raids read before stay in this browser, without their pictures. The oldest make room when it is full.
const kept = {}, pics = {};
const ready = checked.then(({ clean }) => { for (const [c, x] of Object.entries(get(L) || {})) try { const r = clean(x.r); if (r.code === c) kept[c] = { at: +x.at || 0, r }; } catch {} });
async function keep(raid, room) {
  await ready; const r = (await checked).clean(raid); Object.assign(pics, raid.icons); kept[r.code] = { at: Date.now(), r };
  if (room && !put(L, kept)) { delete kept[r.code]; put(L, kept); throw Error('full'); }
  while (!put(L, kept)) { const o = Object.keys(kept).filter(c => c !== r.code).sort((a, b) => kept[a].at - kept[b].at)[0]; if (!o) break; delete kept[o]; }
}
const row = ({ r }) => { const b = r.fights.filter(f => f[1] > 0), last = r.fights.at(-1); return { code: r.code, zone: r.zone, date: r.date, players: r.players.length, kills: new Set(b.filter(f => f[3] > 0).map(f => f[1])).size, bosses: [...new Set(b.map(f => f[1]))], names: r.players.map(p => p.name), by: r.by || '', guild: r.guild, old: !r.players[0].quiet && can(), done: Date.now() - (r.date + last[4] + last[5]) > 6 * 3600e3 }; };

// The names of all guilds, for the search. They are kept in this browser for a day; what is typed is never sent anywhere.
let guilds = null;
async function names() {
  const box = await window.caches?.open('slack-guilds').catch(() => null), had = await box?.match('guilds2').then(r => r?.json()).catch(() => null);
  if (had && Date.now() - had.at < 864e5) return had.list;
  const list = await (await code).allGuilds(SERVER ? (q, v) => viaServer(q, v, () => {}) : query).catch(e => { if (had) return null; throw e; }); if (!list) return had.list;
  box?.delete('guilds'); box?.put('guilds2', new Response(JSON.stringify({ at: Date.now(), list }))).catch(() => {}); return list;
}
const guildList = () => guilds ||= names().catch(e => { guilds = null; throw e; });

window.WEB = {
  back, signIn, home: HOME, client, fixed: !!window.WEB_CLIENT, server: !!SERVER, signedIn: () => !!token(),
  setClient: id => put(K, id), signOut: () => put(T, null),
  warm: () => { if (SERVER) guildList().catch(() => {}); }, // called at the first letter, so the names are there at the third
  // The questions the page would otherwise ask the program on your own computer
  async ask(u) {
    await ready;
    const f = u.match(/^raids\/([A-Za-z0-9]{16})(\.icons)?\.json$/);
    if (u === 'raids/index.json') return Object.values(kept).map(row).sort((a, b) => b.date - a.date);
    if (f && !kept[f[1]]) throw Error('This raid is no longer kept in this browser. Paste its link again.');
    if (f?.[2]) { const { iconNames, pictures } = await code, n = iconNames(kept[f[1]].r); Object.assign(pics, await pictures(n.filter(x => !pics[x]))); return Object.fromEntries(n.filter(x => pics[x]).map(x => [x, pics[x]])); }
    if (f) return kept[f[1]].r;
    if (u.startsWith('api/find?')) { if (!can()) throw out; const text = new URLSearchParams(u.slice(9)).get('text'); return { guilds: (await code).findGuilds(await guildList(), text) }; }
    if (u.startsWith('api/logs?')) { if (!can()) throw out; return (await code).listLogs(query, new URLSearchParams(u.slice(9)).get('text').slice(0, 300)); }
    throw Error('Not found');
  },
  async read(c, signal, say, room) {
    if (!isCode(c)) throw Error('That is not a log.'); if (!can()) throw out;
    const q = (t, v, w) => query(t, v, w, signal), m = await code;
    const [raid, from] = await Promise.all([m.readLog(q, c, say, () => signal.aborted), m.origin(q, c).catch(() => ({}))]).catch(e => { throw !room && !token() && /private/.test(e.message) ? signNow('This log is private, or it does not exist. If you can open it on WarcraftLogs, sign in to read it here.') : e; });
    if (!signal.aborted) await keep({ ...raid, ...from }, room);
  },
  // Raids read before their raiders' pages were kept get them when the roster is opened.
  ids: async c => {
    await ready; const x = kept[c]; if (!x || x.r.ids || !can()) return x?.r.ids || {};
    const l = (await query((await asks).Q.ranked, { code: c })).reportData.report?.rankedCharacters || [];
    x.r = (await checked).clean({ ...x.r, ids: Object.fromEntries(l.filter(a => a?.name).map(a => [a.name.toLowerCase(), a.id])) }); put(L, kept); return x.r.ids;
  },
  // Raids read before guilds were kept get theirs when the list is opened. `done` hears of each one.
  origins: async done => {
    await ready; if (!can()) return; const todo = Object.keys(kept).filter(c => kept[c].r.guild === undefined).slice(0, 60), m = await code, { clean } = await checked; let any = false;
    await Promise.all([0, 1, 2, 3].map(async () => { for (let c; (c = todo.shift());) try { const x = await m.origin(query, c); if (!('guild' in x) || !kept[c]) continue; kept[c].r = clean({ ...kept[c].r, by: x.by || kept[c].r.by, guild: x.guild }); any = true; done(c, kept[c].r); } catch {} }));
    if (any) put(L, kept);
  },
  remove: async c => { await ready; delete kept[c]; if (!put(L, kept)) throw Error('The browser did not delete it.'); },
  // The address of an opened raid is a link others can open.
  log: () => { const c = new URLSearchParams(location.search).get('log'); return isCode(c) ? c : ''; },
};
})();
