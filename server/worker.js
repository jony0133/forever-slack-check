// The small server behind the page, a Cloudflare Worker. It asks WarcraftLogs with the site's own key, so visitors do not have to sign in.
// The key is a secret of the Worker and never leaves it. Only the questions in docs/queries.js are passed on, and only public logs can be read.
import { Q, guildPages } from '../docs/queries.js';

const WCL = 'https://www.warcraftlogs.com', MINUTE = 60, DAY = 86400;
// How long an answer is kept, so a link that is sent around is read from WarcraftLogs once. The question about a log itself is kept
// only shortly: that is how a log that grew, was deleted or was made private is noticed.
const KEEP = { report: 2 * MINUTE, gear: 3 * DAY, uses: 3 * DAY, details: 3 * DAY, owner: DAY, origin: DAY, ranked: DAY, guild: 5 * MINUTE, servers: DAY, pages: DAY, points: 0 };

const int = (n, max = 1e9) => Number.isInteger(n) && n >= 0 && n <= max, time = n => typeof n === 'number' && n >= 0 && n < 1e10;
const CHECK = {
  code: v => typeof v === 'string' && /^[A-Za-z0-9]{16}$/.test(v), fightIDs: v => Array.isArray(v) && v.length <= 2000 && v.every(n => int(n, 1e6)), start: time, end: time,
  filter: v => typeof v === 'string' && v.length < 4000 && /^ability\.id IN \(\d+(, \d+)*\)$/.test(v), id: v => int(v), page: v => int(v, 100),
};
const NEEDS = { report: ['code'], gear: ['code', 'fightIDs', 'start', 'end'], uses: ['code', 'fightIDs', 'start', 'end', 'filter'], details: ['code', 'fightIDs'], owner: ['code'], origin: ['code'], ranked: ['code'], guild: ['id', 'page'], servers: [], pages: [], points: [] };

// The name of a question and its cleaned values, or null when it is not one of ours.
export function known(query, variables) {
  if (typeof query !== 'string') return null;
  let name = Object.keys(Q).find(k => Q[k] === query);
  if (!name) { const s = query.match(/serverID: (\d{1,7}), limit: 100, page: (\d{1,4})\)/), n = query.split('p').length > 1 && (query.match(/guilds\(/g) || []).length; if (s && n >= 1 && n <= 8 && [0, 1].some(old => guildPages(+s[1], +s[2], n, old) === query)) name = 'pages'; }
  if (!name) return null;
  const v = {}; for (const k of NEEDS[name]) { if (!CHECK[k](variables?.[k])) return null; v[k] = variables[k]; }
  return { name, v };
}

let token = null; // kept as long as this copy of the Worker lives
async function login(env, now) {
  if (token && token.id === env.WCL_ID && token.until > now) return token.value;
  const r = await fetch((env.WCL_SITE || WCL) + '/oauth/token', { method: 'POST', headers: { authorization: 'Basic ' + btoa(env.WCL_ID.trim() + ':' + env.WCL_SECRET.trim()), 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' }, body: 'grant_type=client_credentials' });
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.access_token) throw Error('login ' + r.status);
  token = { id: env.WCL_ID, value: j.access_token, until: now + Math.min(j.expires_in || 3600, DAY) * 900 };
  return token.value;
}
// One address counts as one visitor. For IPv6 that is the whole network of a home.
const who = r => { const ip = r.headers.get('cf-connecting-ip') || ''; return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip; };
const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
// An answer with an error in it, or without the log, is not kept. Looking at both ends is enough, and quick.
const good = b => { const d = new TextDecoder(), ends = d.decode(b.slice(0, 400)) + d.decode(b.slice(-4000)); return !/"errors":\s*\[/.test(ends) && !/"(report|guild)":\s*null/.test(ends); };

// What somebody sees who opens the address of the server itself
const FACE = '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>(^^)/</title><body style="margin:0;height:100vh;display:grid;place-items:center;background:#0d1012;color:#c9ced1;font:600 72px system-ui,sans-serif">(^^)/</body></html>';

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('origin') || '', ours = env.SITES.split(' ').includes(origin);
    const head = { 'cache-control': 'no-store', vary: 'origin', 'x-content-type-options': 'nosniff', ...(ours ? { 'access-control-allow-origin': origin } : {}) };
    const no = (status, error) => Response.json({ error }, { status, headers: head }), yes = body => new Response(body, { headers: { ...head, 'content-type': 'application/json' } });
    const path = new URL(request.url).pathname;
    if (path === '/' && request.method === 'GET') return new Response(FACE, { headers: { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'", 'x-robots-tag': 'noindex' } });
    if (path !== '/ask') return no(404, 'not found');
    if (!ours) return no(403, 'not allowed');
    if (request.method !== 'POST') return no(405, 'not allowed');
    if (!env.WCL_ID || !env.WCL_SECRET) return no(503, 'no key');
    if (env.VISITOR && !(await env.VISITOR.limit({ key: who(request) })).success) return no(429, 'slow');
    const text = await request.text(); if (text.length > 30000) return no(413, 'too long');
    let q; try { const j = JSON.parse(text); q = known(j.query, j.variables); } catch {} if (!q) return no(400, 'unknown question');

    const key = env.KEPT && KEEP[q.name] ? await hash(q.name + (q.name === 'pages' ? JSON.parse(text).query : '') + JSON.stringify(q.v)) : '';
    if (key) { const b = await env.KEPT.get(key, 'stream').catch(() => null); if (b) return yes(b); }
    try {
      for (let k = 0; k < 2; k++) {
        const r = await fetch((env.WCL_SITE || WCL) + '/api/v2/client', { method: 'POST', headers: { authorization: 'Bearer ' + await login(env, Date.now()), 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ query: q.name === 'pages' ? JSON.parse(text).query : Q[q.name], variables: q.v }) });
        if (r.status === 401) { token = null; continue; }
        if (r.status === 429) return no(429, 'limit');
        if (!r.ok) return no(502, 'WarcraftLogs ' + r.status);
        if (!key) return yes(r.body);
        const b = await r.arrayBuffer();
        if (good(b)) ctx.waitUntil(env.KEPT.put(key, b, { expirationTtl: KEEP[q.name] }).catch(() => {})); // full for today? Then it is just not kept
        return yes(b);
      }
    } catch {}
    return no(502, 'WarcraftLogs did not answer');
  },
};
