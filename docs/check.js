// Builds a clean copy of a raid before the page stores or shows it. Names in a log are typed by players, and a stored raid could have been changed,
// so nothing is trusted: numbers must be numbers, names are cut, and everything this list does not know is left out.
const CLASSES = ['Warrior', 'Paladin', 'Hunter', 'Rogue', 'Priest', 'Shaman', 'Mage', 'Warlock', 'Druid'];
const MAX = { fights: 3000, players: 400, sets: 500, uses: 20000, list: 1000, entries: 20000 };
const num = (v, low = -1e15, high = 1e15) => { if (typeof v !== 'number' || !Number.isFinite(v) || v < low || v > high) throw Error('number'); return v; };
const id = v => { if (!Number.isSafeInteger(v)) throw Error('id'); return v; };
// Control characters and the ones that turn text around are taken out.
const text = (v, max = 80) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').slice(0, max) : '';
const picture = v => typeof v === 'string' && /^[\w-]{1,80}$/.test(v) ? v : '';
const list = (v, max, fn) => { if (!Array.isArray(v)) throw Error('list'); return v.slice(0, max).map(fn); };
// Entries of an object whose keys are whole numbers. All others are dropped.
const byId = (v, fn) => { const out = {}; if (!v || typeof v !== 'object') throw Error('object'); for (const k of Object.keys(v).filter(k => /^\d{1,9}$/.test(k)).slice(0, MAX.entries)) { const x = fn(v[k], +k); if (x !== undefined) out[k] = x; } return out; };

function player(p, fights) {
  const known = f => fights.has(f), sets = list(p.sets, MAX.sets, s => list(s, 19, g => g ? [id(g[0]), id(g[1])] : 0));
  const out = { id: id(p.id), name: text(p.name, 40), cls: CLASSES.includes(p.cls) ? p.cls : 'Unknown',
    spec: byId(p.spec, s => typeof s === 'string' && /^[A-Za-z]{1,20}$/.test(s) ? s : undefined), sets,
    pull: byId(p.pull, (x, f) => !known(f) || !sets[x[0]] ? undefined : [id(x[0]), id(x[1]), id(x[2]), list(x[3], MAX.list, id), ...(x[4] ? [list(x[4], MAX.list, id)] : [])]),
    uses: list(p.uses, MAX.uses, u => known(u[1]) ? [id(u[0]), u[1], num(u[2]), u[3] ? 1 : 0, num(u[4]), num(u[5]), ...(u.length > 6 ? [u[6] === null ? null : num(u[6])] : [])] : 0).filter(Boolean) };
  if (p.flask) out.flask = list(p.flask, MAX.list, x => [id(x[0]), num(x[1]), num(x[2])]);
  if (p.quiet) out.quiet = list(p.quiet, MAX.list, x => known(x[1]) ? [id(x[0]), x[1]] : 0).filter(Boolean);
  if (p.blast) out.blast = list(p.blast, MAX.list, x => known(x[3]) ? [id(x[0]), num(x[1]), x[2] ? 1 : 0, x[3]] : 0).filter(Boolean);
  return out;
}

export function clean(r) {
  try {
    if (r?.v !== 1 || !/^[A-Za-z0-9]{16}$/.test(r.code)) throw Error('raid');
    const fights = list(r.fights, MAX.fights, f => [id(f[0]), id(f[1]), text(f[2]), num(f[3], -1, 1), num(f[4]), num(f[5])]), at = new Set(fights.map(f => f[0]));
    const out = { v: 1, code: r.code, date: num(r.date, 0, 8e15), zone: text(r.zone), fights, players: list(r.players, MAX.players, p => player(p, at)),
      ab: byId(r.ab, a => [text(a[0]), picture(a[1])]), items: byId(r.items, i => [text(i[0]), num(+i[1] || 0), num(+i[2] || 0), picture(i[3])]), ench: byId(r.ench, e => text(e)) };
    if (!out.players.length || !fights.length) throw Error('empty');
    if (r.how) out.how = id(r.how); // a log read before flasks were found by stamina has no `how`, and is read again when it is opened
    if (r.by) out.by = text(r.by, 40);
    // The guild it was uploaded for: [name, A or H]. 0 means there is none, nothing that it was not asked yet.
    if (r.guild === 0) out.guild = 0; else if (Array.isArray(r.guild) && text(r.guild[0], 40)) out.guild = [text(r.guild[0], 40), /^[AH]$/.test(r.guild[1]) ? r.guild[1] : ''];
    // Where each raider's own page is on WarcraftLogs: an ID, or region/server
    if (r.ids && typeof r.ids === 'object') out.ids = Object.fromEntries(Object.entries(r.ids).slice(0, MAX.players).filter(([, v]) => Number.isSafeInteger(v) && v > 0 || typeof v === 'string' && /^[a-z]{2}\/[\p{L}\p{N}-]{1,40}$/u.test(v)).map(([k, v]) => [text(k, 40), v]));
    return out;
  } catch { throw Error('This log has data the page cannot read.'); }
}
