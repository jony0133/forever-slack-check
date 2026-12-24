{
const $ = s => document.querySelector(s), E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CLS = { Warrior: '#c69b6d', Paladin: '#f48cba', Hunter: '#aad372', Rogue: '#fff468', Priest: '#f0f0f0', Shaman: '#4a9bff', Mage: '#3fc7eb', Warlock: '#9a9bf0', Druid: '#ff8a2b' };
const SLOT = ['Head', 'Neck', 'Shoulders', 'Shirt', 'Chest', 'Waist', 'Legs', 'Feet', 'Wrists', 'Hands', 'Finger', 'Finger', 'Trinket', 'Trinket', 'Back', 'Main hand', 'Off hand', 'Ranged', 'Tabard'];
const KEY = { 0: 'head', 1: 'neck', 2: 'shoulder', 4: 'chest', 6: 'legs', 7: 'feet', 8: 'wrist', 9: 'hands', 14: 'back', 17: 'ranged' };
const SHOW = [0, 1, 2, 14, 4, 8, 9, 5, 6, 7, 10, 11, 12, 13, 15, 16, 17];
const unzip = a => { let p = 0; return new Set(a.map(v => p += v)); };
// A raider or an item can be called "constructor". Without this, looking that up would find something.
for (const o of [RULES, ...Object.values(RULES), GAME.ench, UI_ICONS]) if (o && Object.getPrototypeOf(o) === Object.prototype) Object.setPrototypeOf(o, null);
const TWO = unzip(GAME.two), SHIELD = unzip(GAME.shield), HELD = unzip(GAME.held);
const num = n => Math.round(n).toLocaleString('en-US'), clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const icon = (n, q = '') => window.EXAMPLE && R === EXAMPLE && UI_ICONS[n] ? `<img class="${q}" crossorigin="anonymous" src="${UI_ICONS[n]}" alt="">` : /^[A-Za-z0-9+/=]+$/.test(ICONS[n] || '') ? `<img class="${q}" src="data:image/jpeg;base64,${ICONS[n]}" alt="">` : '<span class="noi"></span>';
// Kept before anything is drawn, so "Save as HTML" can build a copy of this page with one raid inside.
const SHELL = { head: '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data: https://assets.rpglogs.com; base-uri \'none\'; form-action \'none\'"><meta name="viewport" content="width=device-width,initial-scale=1">' + [...document.querySelectorAll('link[href^="https://fonts.g"],link[rel=icon]')].map(e => e.outerHTML).join('') + '<style id="css">' + $('#css').textContent + '</style>', body: $('#app').outerHTML + [...document.querySelectorAll('#tip,#side,#pop')].map(e => e.outerHTML).join('') };
const SAVED = window.SAVED_RAID, WEB = SAVED ? null : window.WEB; // WEB is web.js: the visitor signs in to WarcraftLogs and the browser reads the log
// R is the raid being drawn. With several logs open, enchants use one of them (GEAR) and consumables all of them together (MIX).
let RAIDS = [], GEAR = null, MIX = null;
let R = null, ICONS = { ...UI_ICONS }, list = [], unused = false; const onTrash = new Set(); // groups that show trash instead of bosses

// ---------- enchants ----------
const keyOf = (i, item) => i === 15 ? (TWO.has(item) ? 'two' : 'one') : i === 16 ? (SHIELD.has(item) ? 'shield' : HELD.has(item) ? 'held' : 'offw') : KEY[i];
function enchName(id, key) {
  const g = GAME.ench[id];
  if (!g) return R.ench[id] ? R.ench[id] : 'Unknown enchant ' + id;
  const n = typeof g[1] === 'string' ? g[1] : g[1][{ two: 'weapon', one: 'weapon', offw: 'weapon', ranged: 'weapon' }[key] || key] || g[1]['*'] || Object.values(g[1])[0];
  const short = n.replace(/^Enchant .*? - /, '');
  return g[0].toLowerCase().includes(short.toLowerCase()) ? g[0] : `${short} (${g[0]})`;
}
// WarcraftLogs calls a feral druid "Guardian" on pulls as a bear. It is one spec, so it counts as one.
const specOf = (p, f) => RULES.player[p.name] || (p.spec[f] ? p.cls + '-' + (p.spec[f] === 'Guardian' ? 'Feral' : p.spec[f]) : '');
const specName = s => s.split('-')[1]?.replace(/([a-z])([A-Z])/g, '$1 $2') || '';
// ok = fine, bad = missing or not the best, opt = may stay empty, none = cannot be enchanted. also = every spec the raider played.
const fineFor = (spec, key, ench) => { const r = RULES.spec[spec]?.[key]; return !!r && (r[0].includes(ench) || r[1].includes(ench)); };
function judge(slotIndex, item, ench, spec, also = []) {
  const key = keyOf(slotIndex, item), rule = RULES.spec[spec];
  if (!key) return { st: 'none' };
  if (key === 'shoulder') return { st: ench ? 'ok' : 'opt', key, note: ench ? '' : RULES.shoulder };
  if (rule && !rule[key]) return { st: ench ? 'ok' : 'none', key };
  if (!rule) return ench ? { st: 'ok', key } : key === 'ranged' ? { st: 'none', key } : { st: 'bad', key, best: [] };
  const [best] = rule[key];
  if (ench && (key === 'head' || key === 'legs') && RULES.headLegsFine.includes(ench)) return { st: 'ok', key, best };
  if (key === 'feet' && RULES.feetFine.includes(ench)) return { st: 'ok', key, best };
  if (!ench) return best.length ? { st: 'bad', key, best } : { st: 'opt', key };
  if ([spec, ...also].some(s => fineFor(s, key, ench)) || RULES.alwaysFine.includes(ench) || !GAME.ench[ench]) return { st: 'ok', key, best };
  return { st: 'bad', key, best };
}
const played = p => [...new Set(Object.keys(p.pull).map(f => specOf(p, f)))];
function issues(p) {
  const m = new Map(), pulls = Object.entries(p.pull), also = played(p);
  for (const [f, [set]] of pulls) p.sets[set].forEach((g, i) => {
    if (!g) return;
    const spec = specOf(p, f), j = judge(i, g[0], g[1], spec, also);
    if (j.st !== 'bad') return;
    const k = [i, g[0], g[1], j.st].join('|');
    if (!m.has(k)) m.set(k, { i, item: g[0], ench: g[1], j, n: 0, spec: new Set() });
    const o = m.get(k); o.n++; o.spec.add(specName(spec));
  });
  return [...m.values()].map(o => ({ ...o, all: pulls.length })).sort((a, b) => SHOW.indexOf(a.i) - SHOW.indexOf(b.i));
}
const specs = p => { const c = {}; for (const f in p.pull) { const s = specName(specOf(p, f)); if (s) c[s] = (c[s] || 0) + 1; } return Object.entries(c).sort((a, b) => b[1] - a[1]).map(x => x[0]); };
const TRI = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 .8 15.8 15H.2zM7 5.6v4.6h2V5.6zm0 5.9v1.9h2v-1.9z" fill-rule="evenodd"/></svg>';
const specPic = (k, t = '') => { const n = E(t || k.replace(/^(\w+)-(.*)$/, (m, c) => specName(k) + ' ' + c)); return UI_ICONS[RULES.specIcons[k]] ? `<img class="si" src="${UI_ICONS[RULES.specIcons[k]]}" alt="${n}" title="${n}">` : '<span class="si"></span>'; };
const specIcon = p => { const c = {}; for (const f in p.pull) { const x = specOf(p, f); if (x) c[x] = (c[x] || 0) + 1; } return specPic(Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || '', `${specs(p).join(' / ')} ${p.cls}`.trim()); };
const mini = k => UI_ICONS[RULES.icons[k]] ? `<img class="mi" src="${UI_ICONS[RULES.icons[k]]}" alt="">` : '<span class="mi"></span>';
const who = p => `<span class="nm">${E(p.name)}</span>`;
const col = p => `--c:${CLS[p.cls] || '#ddd'}`;
const Q = it => 'q' + Math.max(0, Math.min(5, +it[1] || 0)), itemOf = id => R.items[id] || ['Item ' + id, 1, 0, ''];
const LOOK = o => o.j.st === 'bad' ? (o.ench ? 'low' : 'bad') : 'ok', RANK = { bad: 0, low: 1, ok: 2 };
const onPulls = (n, all) => `<u>on </u>${n}/${all}<u> pulls</u>`;
const pic = (html, look = '', q = '', over = '', tip = '') => `<span class="ib ${q} ${look}"${tip && ` data-tip="${tip}"`}>${html}${over}</span>`;
const short = s => s.replace(/ \((?:[^()]|\([^()]*\))*\)$/, '');
// Everything worn in each slot over all boss pulls, the item worn most first.
function wornBy(p) {
  const out = SLOT.map(() => new Map()), also = played(p);
  for (const f in p.pull) p.sets[p.pull[f][0]].forEach((g, i) => {
    if (!g || !out[i]) return;
    const spec = specOf(p, f), j = judge(i, g[0], g[1], spec, also), k = [g[0], g[1], j.st === 'bad' ? 'bad' : 'ok'].join('|');
    if (!out[i].has(k)) out[i].set(k, { i, item: g[0], ench: g[1], j, n: 0, spec: new Set(), note: new Set() });
    const o = out[i].get(k);
    o.n++; if (spec) o.spec.add(spec); if (j.note) o.note.add(j.note);
  });
  return out.map(m => [...m.values()].sort((a, b) => b.n - a.n || RANK[LOOK(a)] - RANK[LOOK(b)]));
}
const enchLine = o => o.ench ? enchName(o.ench, o.j.key) : ['bad', 'opt'].includes(o.j.st) ? 'No enchant' : '';
// What an enchant gives, amount first: "Stamina +8" is "8 Stamina". Crusader and the like keep their name.
const gives = id => (GAME.ench[id]?.[0] || 'Enchant ' + id).split(/\d.* and .*\d/.test(GAME.ench[id]?.[0]) ? /(, | and |\/)/ : /(, |\/)/).map(t => t.replace(/^\+(\d+%?) (.+)$/, '$1 $2').replace(/^(.+) \+(\d+%?)$/, '$2 $1')).join('').replace(/^[a-z]/, c => c.toUpperCase());
// The enchant to name next to a weaker one: the best one with the same stat, else the first of the best.
const aim = o => { const words = id => (GAME.ench[id]?.[0] || '').toLowerCase().match(/\b(?!armor|power|damage|attack|spells?\b)[a-z]{4,}/g) || [], has = words(o.ench), b = o.j.best || []; return b.find(x => words(x).some(w => has.includes(w))) || b[0]; };
const DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3H6c-.8 0-1.500.5-1.800 1.200l-3 7.100c-.1.200-.2.500-.2.700v2c0 1.100.9 2 2 2h6.300l-1 4.600v.3c0 .4.200.8.400 1.100L9.800 23l6.600-6.600c.4-.4.6-.9.6-1.400V5c0-1.100-.9-2-2-2zm4 0v12h4V3z"/></svg>';
const weaker = o => `<p class="o wk">${DOWN}<span>Is:</span> ${E(gives(o.ench))}</p>${aim(o) ? `<p class="o wk to"><span>Should be:</span> ${E(gives(aim(o)))}</p>` : ''}`;
// Tooltip for one slot. Items that share an enchant share the lines below their names.
function slotTip(list, i, all, many, extra = '') {
  const g = [];
  for (const o of list) { const k = [LOOK(o), enchLine(o), LOOK(o) === 'low' ? aim(o) : ''].join('|'), l = g.at(-1); l?.k === k ? l.a.push(o) : g.push({ k, a: [o] }); }
  return g.map(({ a }, n) => { const o = a[0], l = LOOK(o), e = enchLine(o);
    const seen = x => list.length > 1 || x.n < all ? `<span class="np">${many && x.n < all ? [...x.spec].map(s => specPic(s)).join('') : ''}${onPulls(x.n, all)}</span>` : '';
    const line = !e ? '' : l === 'bad' ? `<p class="o m r">${E(e)}</p>` : l === 'low' ? weaker(o) : `<p class="o ${o.ench ? 'g">BIS' : 'dim">' + E(e)}</p>`;
    return `<div class="grp">${a.map(x => { const it = itemOf(x.item); return `<p class="${Q(it)}"><b>${E(it[0] || 'Item ' + x.item)}</b>${seen(x)}</p>`; }).join('')}${line}${[...o.note].map(x => `<p class="o dim">${E(x)}</p>`).join('')}</div>`; }).join('') + extra;
}
// Missing enchants the same raider had in the other opened raids.
function elsewhere(p) {
  const l = RAIDS.filter(r => r !== R).map(r => { const q = r.players.find(x => x.name === p.name && x.cls === p.cls); return [r, q ? new Set(issues(q).filter(a => !a.ench).map(a => a.i)).size : 0]; }).filter(x => x[1]);
  return l.length ? `<span class="oth" data-tip="${E('<b>No enchant in other raids</b>' + l.map(([r, n]) => `<p class="o">${E(raidName(r))}: ${n}</p>`).join(''))}">+${l.length}<span class="sr"> other raids with missing enchants</span></span>` : '';
}
const raidName = r => `${r.zone.replace(/^The /, '')}, ${new Date(+r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
// Which raiders the list shows: everyone, or only those with a warning
let onlyWarn = true;
function drawEnchants(to = $('#enchants')) {
  const rows = R.players.filter(p => Object.keys(p.pull).length).map(p => { const a = issues(p); return { p, w: wornBy(p), nb: new Set(a.map(x => x.i)).size }; })
    .sort((a, b) => b.nb - a.nb || a.p.name.localeCompare(b.p.name));
  const cols = SHOW.filter(i => (KEY[i] && i !== 2) || i === 15 || i === 16);
  const cell = (r, i) => {
    const all = r.w[i], dot = i === 17 && r.p.cls !== 'Hunter'; if (!all.length && dot) return '<span class="sl"><span class="dot"></span></span>'; if (!all.length) return '<span class="sl"></span>';
    const hit = all.filter(o => o.j.st === 'bad').sort((a, b) => RANK[LOOK(a)] - RANK[LOOK(b)] || b.n - a.n).filter((o, k, a) => a.findIndex(x => x.item === o.item) === k);
    const total = Object.keys(r.p.pull).length, 
      // The hover lists only items with a warning. A slot without one shows just the item worn most, so BIS swaps stay out of it.
      bad = all.filter(o => o.j.st === 'bad'), tip = E(bad.length ? slotTip(bad, i, total, specs(r.p).length > 1) : slotTip(all.slice(0, 1), i, all[0].n, false)), one = (o, l, k) => pic(icon(itemOf(o.item)[3]), l, Q(itemOf(o.item)), k && k < total ? `<span class="ct">${k}/${total}</span>` : '');
    // Only items with a warning are shown, side by side if there are several. A slot with nothing wrong is a dot.
    const each = hit;
    if (each.length > 1 && !dot) return `<span class="sl many"><span class="im">${each.map(o => { const same = all.filter(x => x.item === o.item), warn = hit.includes(o), n = same.filter(x => !warn || x.j.st === 'bad').reduce((t, x) => t + x.n, 0);
      return pic(icon(itemOf(o.item)[3]), warn ? LOOK(o) : 'fine', Q(itemOf(o.item)), `<span class="ct">${n}<s>/${total}</s></span>`, E(slotTip(warn ? same.filter(x => x.j.st === 'bad') : same, i, total, specs(r.p).length > 1))); }).join('')}</span><span class="lb">${SLOT[i]}</span>${hit.length ? `<span class="sr">${SLOT[i]}: ${hit[0].ench ? 'not the best enchant' : 'no enchant'}. </span>` : ''}</span>`;
    if (!hit.length) return `<span class="sl" data-tip="${tip}"><span class="dot${all[0].ench ? " ok" : ""}"></span></span>`;
    return `<span class="sl" data-tip="${tip}"><span class="im">${hit.slice(0, 1).map(o => one(o, LOOK(o), all.filter(x => x.item === o.item && x.j.st === 'bad').reduce((s, x) => s + x.n, 0))).join('')}</span><span class="lb">${SLOT[i]}</span><span class="sr">${SLOT[i]}: ${hit[0].ench ? 'not the best enchant' : 'no enchant'}. </span></span>`;
  };
  // A column is as wide as its fullest slot needs.
  const wide = cols.map(i => Math.max(1, ...rows.map(r => i === 17 && r.p.cls !== 'Hunter' ? 1 : new Set(r.w[i].filter(o => o.j.st === 'bad').map(o => o.item)).size)));
  // The two tabs are there only if they would show different raiders.
  const split = rows.some(r => r.nb) && rows.some(r => !r.nb), shown = split && onlyWarn ? rows.filter(r => r.nb) : rows;
  const tabs = split ? `<span class="flt" role="group" aria-label="Show"><i class="thumb"></i><button data-only="1" aria-pressed="${onlyWarn}" aria-label="Only raiders with warnings">${TRI}</button><button data-only="" aria-pressed="${!onlyWarn}">All</button></span>` : '';
  const demo = l => pic(mini('enchants').replace('class="mi"', ''), l, 'q3');
  to.innerHTML = (RAIDS.length > 1 ? `<div class="bar"><div class="act"><div class="seg" role="group" aria-label="Raid">${RAIDS.map((r, i) => `<button data-gear="${i}" aria-pressed="${r === R}">${E(raidName(r))}</button>`).join('')}</div></div></div>` : '') + `<div class="scroll" style="--cols:${wide.map(n => `minmax(0,${n + .5}fr)`).join(' ')}"><div class="rh${split ? ' has' : ''}"><span class="r0"><span aria-hidden="true">Raider</span>${tabs}</span>${cols.map(i => `<span aria-hidden="true">${SLOT[i]}</span>`).join('')}</div>` +
    shown.map(r => `<button class="pl" data-p="${+r.p.id}" style="${col(r.p)}">${specIcon(r.p)}<span>${who(r.p)}</span>${r.nb ? `<span class="warn" aria-label="${r.nb} warnings">${TRI}${r.nb}${elsewhere(r.p)}</span>` : `<span class="good">BIS${elsewhere(r.p)}</span>`}<span class="cells">${cols.map(i => cell(r, i)).join('')}</span></button>`).join('') +
    `</div><div class="key"><span>${demo('bad')} No enchant</span><span>${demo('low')} Not the best enchant</span><span><i class="dot ok"></i> BIS</span><span>9/16 = worn on 9 of 16 boss pulls</span></div>`;
}
// All gear of one raider in one list: the item on the left, what its enchant gives on the right.
function openGear(p) {
  const w = wornBy(p), pulls = Object.keys(p.pull), all = pulls.length, nb = new Set(issues(p).map(x => x.i)).size;
  const count = n => n < all ? `<i>${n}/${all}</i>` : '';
  // The same ring or trinket can sit in either of two slots. It is listed once, under the item worn most.
  for (const [i, j] of [[10, 11], [12, 13]]) {
    const m = new Map(); for (const o of [...w[i], ...w[j]]) { const k = o.item + '|' + o.ench, x = m.get(k); x ? x.n += o.n : m.set(k, { ...o }); }
    const l = [...m.values()].sort((x, y) => y.n - x.n); if (l.length > 1 && l[0].n <= all) { w[i] = l.slice(0, 1); w[j] = l.slice(1); }
  }
  // Stones on a weapon
  const temp = (o, i) => { const c = new Map(); for (const f of pulls) { const g = p.sets[p.pull[f][0]][i], t = g && g[0] === o.item && (g[1] || 0) == (o.ench || 0) && p.pull[f][i - 14]; if (RULES.stones[t]) c.set(t, (c.get(t) || 0) + 1); }
    return [...c].map(([x, n]) => `<small>${E(RULES.stones[x][0])} ${count(n)}</small>`).join(''); };
  const row = (o, i, k) => { const it = itemOf(o.item), l = LOOK(o), best = l === 'low' && aim(o);
    return `<li class="${l}${k ? ' sub' : ''} ${Q(it)}">${pic(icon(it[3]), l, Q(it))}<span class="it"><b>${E(it[0] || 'Item ' + o.item)}</b>${count(o.n)}${i === 15 || i === 16 ? temp(o, i) : ''}</span><span class="ec">${o.ench ? E(gives(o.ench)) : l === 'bad' ? 'No enchant' : ''}${best ? `<small>Should be ${E(gives(best))}</small>` : ''}</span></li>`; };
  open($('#side'), win(`<div>${who(p)}</div>${nb ? `<span class="warn" aria-label="${nb} warnings">${TRI}${nb}</span>` : ''}`, specIcon(p),
    `<ul class="gear3">${SHOW.map(i => w[i].length ? w[i].map((o, k) => row(o, i, k)).join('') : `<li class="none">${pic('', 'void')}<span class="it">${SLOT[i]}, empty</span></li>`).join('')}</ul>`, `style="${col(p)}"`));
}

// ---------- consumables ----------
const isBoss = f => f[1] > 0, whereAt = id => { const b = R.fights.find(x => x[0] === id); return b ? b[2] + (isBoss(b) ? '' : ' (trash)') : 'Unknown fight'; };
function fightName(id) {
  const f = R.fights.find(f => f[0] == id); if (!f) return '';
  if (!isBoss(f)) return f[2] + ' (trash)';
  const same = R.fights.filter(x => x[1] === f[1]);
  return f[2] + (same.length > 1 ? `, pull ${same.indexOf(f) + 1}` : '') + (f[3] ? '' : ' (wipe)');
}
const useName = id => RULES.prots[id]?.[0] || RULES.useNames[id] || R.ab[id]?.[0] || 'Spell ' + id, buffName = id => RULES.flasks[id]?.[0] || RULES.elixirs[id]?.[0] || RULES.buffNames[id] || R.ab[id]?.[0] || 'Buff ' + id;
const buffRow = id => RULES.hidden.includes(+id) ? undefined : RULES.buffs.find(b => b[1].includes(+id) || b[2]?.test(R.ab[id]?.[0] || ''));
function rowOf(id) {
  id = +id; const n = R.ab[id]?.[0] || '';
  for (const g of RULES.groups) for (const r of g.rows) if (r[1].includes(id)) return r;
  if (RULES.blasted[id] || buffRow(id) || RULES.ignore.some(x => x.test(n))) return null;
  for (const g of RULES.groups) for (const r of g.rows) if (r[2]?.test(n)) return r;
  return 'other';
}
// A flask the pull list leaves out still counts when it later ran out: p.flask holds [id, from, to].
const upBuffs = (p, f) => {
  const s = new Set([...(p.pull[f][3] || []), ...(p.pull[f][4] || [])]), t = R.fights.find(x => x[0] == f)?.[4];
  if (p.flask && ![...s].some(id => RULES.flasks[id])) { const k = p.flask.find(k => t >= k[1] && t <= k[2]); if (k) s.add(k[0]); }
  return s;
};
const flasksOf = p => { const c = {}; for (const f in p.pull) for (const id of upBuffs(p, f)) if (RULES.flasks[id]) c[id] = (c[id] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); };
// Boss pulls an item was up on. The heading says how many pulls there were, so only a raider who missed some gets "/12".
// An elixir the log never lists at any raider's pull: how many pulls it was up on is unknown.
const noCount = id => RULES.elixirs[id] && !R.players.some(q => Object.values(q.pull).some(x => (x[3] || []).includes(+id)));
const bossPulls = () => R.fights.filter(isBoss).length;
const upHead = n => `Active out of ${n} ${n === 1 ? 'pull' : 'pulls'}`;
const upOn = (n, of) => { const all = of === bossPulls() || RAIDS.length > 1; return `<span class="ct${all ? '' : ' of'}${n === of ? ' full' : ''}">${all ? n : n + '/' + of}</span>`; };
// Every Blasted Lands item a raider used, in order: [buff id, fight, 'before' or 'during', boss pulls it was up on].
// A buff that is up at a pull without having started in a fight was taken before it. When it is gone, on death or after
// its hour, and then up again, that was another one. The same item cannot be used twice within an hour.
const HOUR = 3600e3;
// Up at this pull by the raider's stats, though the log's buff list leaves it out
const byStat = (p, f, id) => (p.quiet || []).some(x => x[0] === +id && x[1] === +f);
function blastedOf(p) {
  const at = new Map(R.fights.map(f => [f[0], f])), seen = [];
  for (const f in p.pull) for (const id in RULES.blasted) seen.push([+id, at.get(+f)[4], (p.pull[f][3] || []).includes(+id) || byStat(p, f, id) ? 'up' : 'not', +f]);
  for (const x of p.blast || []) seen.push([x[0], x[1], x[2] ? 'start' : 'end', x[3]]);
  // Raids read before starts and ends were kept only have the moment of use.
  if (!p.blast) for (const u of p.uses) if (RULES.blasted[u[0]]) seen.push([u[0], at.get(u[1])[4] + u[2] * 1000, 'start', u[1]]);
  const now = {}, last = {}, all = [];
  const add = (id, t, f, how) => { all.push(now[id] = { id, t, f, how, on: new Set() }); if (how === 'during') last[id] = t; };
  for (const [id, t, what, f] of seen.sort((a, b) => a[1] - b[1])) {
    const cur = now[id], boss = f in p.pull;
    if (what === 'start') { if (!(id in last) || t - last[id] > HOUR - 5000) add(id, t, f, 'during'); else if (!cur) now[id] = all.findLast(x => x.id === id); }
    else if (what !== 'not' && (!cur || t - cur.t > HOUR + 5000)) add(id, t, f, 'before');
    if (boss && now[id] && what !== 'not') now[id].on.add(f);
    if (what === 'end' || what === 'not') delete now[id];
  }
  return all;
}
function drawConsumables() {
  const P = [...R.players].sort((a, b) => a.cls.localeCompare(b.cls) || a.name.localeCompare(b.name));
  const boss = new Set(R.fights.filter(isBoss).map(f => f[0]));
  const data = new Map(), names = new Map(), single = new Map();
  // The row for one kind of bomb or juju. Kinds this page does not know yet keep the log's name and the general icon.
  const one = (r, id) => { const n = RULES.singles[id]?.[0] || useName(id); RULES.icons[n] ??= RULES.icons[r[0]]; if (!single.has(n)) single.set(n, { of: r, row: [n, [+id], null, { ...r[3], each: 0 }] }); return single.get(n).row; };
  // Only boss pulls count, except in a group that is switched to trash. `known` has the rows used in either, so switching never adds or removes a column.
  const known = new Set();
  for (const p of P) for (const u of p.uses) {
    let r = rowOf(u[0]); if (!r) continue;
    const g = r !== 'other' && RULES.groups.find(g => g.rows.includes(r)); if (!boss.has(u[1]) && !g?.swap) continue;
    if (r === 'other') r = names.get(u[0]) || names.set(u[0], [useName(u[0]), [u[0]], null]).get(u[0]);
    else if (r[3]?.each) r = one(r, u[0]);
    known.add(r); if (boss.has(u[1]) === (g && onTrash.has(g.name))) continue;
    if (!data.has(r)) data.set(r, new Map());
    const m = data.get(r); if (!m.has(p.id)) m.set(p.id, { n: 0, pre: 0, hits: 0, sum: 0, kinds: {} });
    const c = m.get(p.id); u[3] ? c.pre++ : c.n++; c.hits += u[4]; c.sum += u[5]; const kind = c.kinds[u[0]] ??= [0, 0]; kind[0]++; kind[1] += u[5]; (kind[2] ??= []).push([u[1], u[5]]);
  }
  const groups = [...RULES.groups, ...(names.size ? [{ name: 'Not sorted yet', color: '#9aa0b0', rows: [...names.values()] }] : [])];
  const pulls = p => Object.keys(p.pull), art = k => UI_ICONS[RULES.icons[k]] ? mini(k).replace('class="mi" ', '') : icon('');
  const tipOf = (n, p, l) => E(`<b>${E(n)}</b><p class="o" style="color:${CLS[p.cls] || '#ddd'}">${E(p.name)}</p>${l.map(x => `<p class="o">${x}</p>`).join('')}`);
  const none = (n, p, of) => `<span class="cell">${pic('', 'void')}<span class="sr">not seen</span></span>`;
  // Slaying potions: two small icons when a raider used both, else one normal one.
  const side = (r, p) => {
    const c = data.get(r)?.get(p.id); if (!c) return none(r[0], p);
    const ids = [...new Set([...Object.keys(RULES.slayers), ...Object.keys(c.kinds)])].filter(id => c.kinds[id]), name = id => RULES.slayers[id]?.[0] || useName(id);
    // Each potion lists the fights it was used in.
    const l = ids.flatMap(id => { const on = new Map(); for (const [f] of c.kinds[id][2]) on.set(whereAt(f), (on.get(whereAt(f)) || 0) + 1);
      return [...(ids.length > 1 ? [E(name(id))] : []), ...[...on].map(([b, n]) => `<span class="on">${E(b)}${n > 1 ? ' × ' + n : ''}</span>`)]; });
    return `<span class="cell${ids.length > 1 ? ' duo' : ''}" data-tip="${tipOf(ids.length > 1 ? r[0] : name(ids[0]), p, l)}">${ids.map(id => pic(RULES.slayers[id] ? uiPic(RULES.slayers[id]) : icon(R.ab[id]?.[1]), '', '', `<span class="ct">${c.kinds[id][0]}</span>`)).join('')}</span>`; };
  const use = (r, p) => { if (r[3]?.side) return side(r, p); const c = data.get(r)?.get(p.id), k = names.has(r[1][0]) && names.get(r[1][0]) === r ? 'Not sorted yet' : r[0]; if (!c) return none(r[0], p);
    const own = k === 'Not sorted yet' && R.ab[r[1][0]]?.[1];
    const l = [`${c.n + c.pre} used${c.pre ? `, ${c.pre} of them out of combat` : ''}`, ].filter(Boolean);
    // Protection potions share a column: the icon is the one used most, the tooltip says which boss each one absorbed damage on.
    const pots = r[3]?.sum && Object.entries(c.kinds).sort((a, b) => b[1][0] - a[1][0]);
    if (pots) {
      l.length = 0;
      for (const [id, [n, , at]] of pots) {
        if (pots.length > 1) l.push(`${n} × ${E(useName(id))}`);
        const on = new Map(); for (const [f, sum] of at) { const k = whereAt(f); on.set(k, (on.get(k) || 0) + sum); }
        for (const [b, sum] of on) l.push(`<span class="on">${E(b)}: ${sum ? num(sum) + ' absorbed' : 'nothing absorbed'}</span>`);
      }
    }
    return `<span class="cell" data-tip="${tipOf(pots ? (pots.length > 1 ? 'Protection pots' : useName(pots[0][0])) : r[0], p, l)}">${pic(pots ? uiPic(RULES.prots[pots[0][0]]) : own && ICONS[own] ? icon(own) : art(k), '', '', `<span class="ct">${c.n + c.pre}</span>`)}</span>`; };
  const flask = (p, n, of) => { const l = flasksOf(p); return !l.length ? cov('Flask', p, n, of) : `<span class="cell" data-tip="${tipOf(l.length > 1 ? 'Flasks' : buffName(l[0][0]), p, l.map(([id, k]) => `${l.length > 1 ? E(buffName(id)) + ': active' : 'Active'} on ${k} of ${of} boss pulls`))}">${pic(flaskPic(l[0][0]), '', '', upOn(n, of))}</span>`; };
  // The same elixir sits in the same spot for every raider. Elixirs nobody combines may share a spot, so the row is no longer than the raider with the most elixirs needs.
  let spotMap; const elixirSpots = () => {
    if (spotMap) return spotMap;
    const sets = P.map(p => new Set(pulls(p).flatMap(f => [...upBuffs(p, f)].filter(id => buffRow(id)?.[0] === 'Elixirs').map(String)))), uses = {};
    for (const q of sets) for (const id of q) uses[id] = (uses[id] || 0) + 1;
    const ids = Object.keys(uses).sort((a, b) => uses[b] - uses[a] || a - b), clash = new Map(ids.map(a => [a, ids.filter(b => b !== a && sets.some(q => q.has(a) && q.has(b)))]));
    for (let size = Math.max(0, ...sets.map(q => q.size)); ; size++) {
      const at = new Map(); let tries = 20000;
      const place = i => { if (i === ids.length) return true;
        for (let k = 0; k < size && tries-- > 0; k++) if (!clash.get(ids[i]).some(b => at.get(b) === k)) { at.set(ids[i], k); if (place(i + 1)) return true; at.delete(ids[i]); }
        return false; };
      if (place(0)) return spotMap = at;
    }
  };
  // Several different items can be up at once here, so the tooltip lists each one.
  const many = (b, p, n, of) => {
    const c = {}; for (const f of pulls(p)) for (const id of upBuffs(p, f)) if (buffRow(id) === b) c[id] = (c[id] || 0) + 1;
    const l = Object.entries(c).sort((x, y) => y[1] - x[1]); if (!l.length) return cov(b[0], p, n, of);
    if (b[0] === 'Elixirs') {
      // Every elixir is shown, each in its fixed spot. One the log never lists at a pull is only seen when it starts or ends in a fight, so it gets no number.
      const at = elixirSpots(), row = []; for (const id of Object.keys(c)) row[at.get(id)] = id;
      const spots = Array.from(row, id => id || null), top = spots.filter(Boolean);
      const img = id => RULES.elixirs[id] ? uiPic(RULES.elixirs[id]) : art(b[0]);
      return `<span class="cell duo row" data-tip="${tipOf(b[0], p, top.map(id => `${E(buffName(id))}: ${noCount(id) && c[id] < of ? 'used, but the log can’t show on how many pulls' : `${c[id]} of ${of} boss pulls`}`))}">${spots.map(id => id ? pic(img(id), '', '', noCount(id) && c[id] < of ? '' : upOn(c[id], of)) : '<span class="ib gap"></span>').join('')}</span>`;
    }
    const ct = upOn(n, of), ap = b[0] === 'Attack power' && RULES.ap.find(a => c[a[0]] || (a[0] === 17038 && l.some(([id]) => /Firewater$/.test(buffName(id)))));
    return `<span class="cell" data-tip="${tipOf(b[0], p, l.map(([id, k]) => `${E(buffName(id))}: ${k} of ${of} boss pulls`))}">${pic(ap ? uiPic([ap[1], ap[2]]) : art(b[0]), '', '', ct)}</span>`;
  };
  const cov = (label, p, n, of) => !of ? '' : n ? `<span class="cell" data-tip="${tipOf(label, p, [`Active on ${n} of ${of} boss pulls`])}">${pic(art(label), '', '', upOn(n, of))}</span>` : none(label, p, of);
  // One column per consumable: [label, icon key, cell for a raider, wide]
  const misc = r => RULES.misc.includes(r[0]) || [...single.values()].some(x => x.row === r) || names.get(r[1][0]) === r;
  // The misc view lists every misc item, used or not. The normal view has only what was used.
  const cats = groups.map(g => ({ name: g.name, color: g.color, swap: g.swap, cols: g.rows.flatMap(r => { const own = r[3]?.each ? [...single.values()].filter(x => x.of === r).map(x => x.row) : []; return own.length ? own : [r]; }).filter(r => misc(r) === unused && (unused || known.has(r))).map(r => [r[0], g.name === 'Not sorted yet' ? g.name : r[0], p => use(r, p)]) }));
  // Each juju that was up at a boss pull, as its own column
  const jujus = b => { const by = new Map(); for (const p of P) for (const f of pulls(p)) for (const id of upBuffs(p, f)) if (buffRow(id) === b) { const n = one(b, id)[0]; if (!by.has(n)) by.set(n, new Map()); by.get(n).set(p, (by.get(n).get(p) || new Set()).add(f)); }
    return by.size ? [...by].map(([n, m]) => [n, n, p => cov(n, p, m.get(p)?.size || 0, pulls(p).length)]) : [[b[0], b[0], p => none(b[0], p)]]; };
  const buffs = RULES.buffs.flatMap(b => { if (RULES.misc.includes(b[0]) !== unused) return []; if (b[3]?.each) return jujus(b); const m = new Map(P.map(p => [p, pulls(p).filter(f => [...upBuffs(p, f)].some(id => buffRow(id) === b)).length])); return [...m.values()].some(Boolean) ? [[b[0], b[0], p => (b[0] === 'Flask' ? flask(p, m.get(p), pulls(p).length) : many(b, p, m.get(p), pulls(p).length))]] : []; });
  const STONE = 'Weapon stone or oil';
  const stone = p => {
    const c = {}, hands = [[1, 15], [2, 16]], canHold = (f, i) => { const g = p.sets[p.pull[f][0]][i]; return g && (i === 15 || keyOf(16, g[0]) === 'offw'); };
    const of = pulls(p).filter(f => hands.some(([, i]) => canHold(f, i))), on = of.filter(f => hands.some(([k]) => RULES.stones[p.pull[f][k]]));
    // Per stone or oil: the pulls it was on, then the main hand's and the off hand's. The same one on both hands is one pull.
    for (const f of on) { for (const [k] of hands) { const id = p.pull[f][k]; if (RULES.stones[id]) (c[id] ??= [0, 0, 0])[k]++; } for (const id of new Set([p.pull[f][1], p.pull[f][2]])) if (c[id]) c[id][0]++; }
    const l = Object.entries(c).sort((a, b) => b[1][0] - a[1][0]); if (!l.length) return cov(STONE, p, 0, of.length);
    const have = k => pulls(p).filter(f => canHold(f, 14 + k)).length;
    return `<span class="cell${l.length > 1 ? ' duo' : ''}" data-tip="${tipOf(l.length > 1 ? 'Weapon stones and oils' : RULES.stones[l[0][0]][0], p, l.flatMap(([id, n]) => [1, 2].filter(k => n[k]).map(k => `${l.length > 1 ? E(RULES.stones[id][0]) + ', ' : ''}${k === 1 ? 'Main hand' : 'Off hand'}: ${n[k]} of ${have(k)} boss pulls`)))}">${l.length > 1 ? l.map(([id, n]) => pic(uiPic(RULES.stones[id]), '', '', `<span class="ct${n[0] === of.length ? ' full' : ''}">${n[0]}</span>`)).join('') : pic(uiPic(RULES.stones[l[0][0]]), '', '', upOn(on.length, of.length))}</span>`;
  };
  cats.push({ name: 'Active on boss pulls', up: 1, cols: [...buffs, ...(unused ? [] : [[STONE, STONE, stone]])] });
  // Every item has its own spot, two above three, the same for every raider and in the header. A number says it was used more than once.
  const peak = one => `<span class="peak">${RULES.blastedRows.map(r => `<span>${r.map(one).join('')}</span>`).join('')}</span>`;
  const used3 = new Map(P.map(p => [p, blastedOf(p)])), blasted = p => {
    const l = used3.get(p), kinds = new Map(); for (const x of l) kinds.set(x.id, (kinds.get(x.id) || 0) + 1);
    const lone = RAIDS.length < 2 && l.length <= RULES.blastedMax;
    const icons = peak(id => kinds.has(id) ? pic(uiPic(RULES.blasted[id]), '', '', kinds.get(id) > 1 ? `<span class="ct">${kinds.get(id)}</span>` : '') : pic('', 'void'));
    const tip = l.map(x => `${E(RULES.blasted[x.id][0])}<br><span class="on">${x.how === 'before' ? 'Used before' : 'Used on'} ${E(fightName(x.f))}${x.on.size ? `, up on ${x.on.size} boss pull${x.on.size > 1 ? 's' : ''}` : ''}</span>${[...x.on].some(f => byStat(p, f, x.id)) ? `<br><span class="on">Seen by their ${x.id === 10667 ? 'strength' : 'agility'}, the log’s buff list misses it</span>` : ''}`);
    return `<span class="cell"${l.length ? ` data-tip="${tipOf(lone ? `${l.length} of ${RULES.blastedMax} used` : `${l.length} used`, p, tip)}"` : ''}>${icons}${l.length ? '' : '<span class="sr">not seen</span>'}</span>`;
  };
  if (!unused && [...used3.values()].some(l => l.length)) cats.splice(cats.findIndex(c => c.up) < 0 ? cats.length : cats.findIndex(c => c.up), 0, { name: 'Blasted Lands', color: '#82c99a', cols: [['Blasted Lands', 'Blasted Lands', blasted]] });
  const shown = cats.filter(c => c.cols.length), flat = shown.flatMap(c => c.cols.map((x, i) => ({ x, st: (i ? '' : ' st') + (c.up ? ' up' : '') })));
  const HEAD2 = { 'Bane pots': Object.values(RULES.slayers) }; // columns with two icons in the header
  const at = $('#consumables .scroll'), pos = at ? [at.scrollLeft, at.scrollTop] : [0, 0];
  $('#consumables').innerHTML = `<div class="bar"><div class="act"><button class="btn" id="unused" role="switch" aria-checked="${unused}"><i></i>Show misc</button><button class="btn" id="about">What the log can’t show</button></div></div>
  <div class="scroll" tabindex="0" role="region" aria-label="Consumables per player"><table class="bag${unused ? ' few' : ''}"><thead><tr class="cat"><th class="corner" rowspan="2" scope="col">Raider</th>${shown.map(c => `<th scope="colgroup"${c.up ? ' class="up"' : ''} colspan="${c.cols.length}" style="--g:${c.up ? '#ffd100' : c.color}"><span>${c.up ? '' : mini(c.name)}<span><b>${c.up ? upHead(bossPulls()) : E(c.name)}</b>${c.swap ? swapButton(c.name) : ''}</span></span></th>`).join('')}</tr><tr class="cn">${flat.map(({ x, st }) => `<th scope="col" class="${st}${x[0] === 'Elixirs' ? ' ex' : x[0] === 'Blasted Lands' ? ' bl' : ''}" aria-label="${E(x[0])}"><span>${x[0] === 'Elixirs' ? '<b>Elixirs</b>' : `${!unused || RULES.short[x[0]] === "" ? "" : `<b>${E(RULES.short[x[0]] || x[0])}</b>`}${x[0] === 'Blasted Lands' ? peak(id => uiPic(RULES.blasted[id]).replace('<img ', '<img class="mi" ')) : HEAD2[x[0]] ? `<span class="duo">${HEAD2[x[0]].map(s => uiPic(s).replace('<img ', '<img class="mi" ')).join('')}</span>` : mini(x[1])}`}</span></th>`).join('')}</tr></thead><tbody>${P.map(p => `<tr style="${col(p)}"><th scope="row"><button data-c-p="${+p.id}">${specIcon(p)}<span>${who(p)}</span></button></th>${flat.map(({ x, st }) => `<td class="${st}${x[0] === 'Elixirs' ? ' ex' : ''}">${x[2](p)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (!flat.length) $('#consumables .scroll').innerHTML = `<div class="blank"><p>Nothing used here.</p></div>`;
  $('#consumables .scroll').scrollTo(...pos);
}
const swapButton = n => `<button class="swp" data-swap="${E(n)}" aria-label="${E(n)}: ${onTrash.has(n) ? 'trash, switch to bosses' : 'bosses, switch to trash'}">${onTrash.has(n) ? 'Trash' : 'Bosses'}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 5.5h10M9.5 2.5l3 3-3 3M13.5 10.5h-10M6.5 7.5l-3 3 3 3"/></svg></button>`;
function swapGroup(n) {
  onTrash.has(n) ? onTrash.delete(n) : onTrash.add(n); drawConsumables();
  const b = [...document.querySelectorAll('.swp')].find(x => x.dataset.swap === n); if (!b) return; b.focus({ preventScroll: true });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let from = 1; const th = b.closest('th'); for (const c of th.parentNode.cells) { if (c === th) break; if (!c.matches('.corner')) from += c.colSpan; }
  for (const tr of b.closest('table').tBodies[0].rows) for (let i = from; i < from + th.colSpan; i++) tr.cells[i].firstElementChild?.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
}
let hotTh = null;
function lightColumns(th) {
  if (th === hotTh) return; hotTh = th;
  for (const x of document.querySelectorAll('.bag .hot')) x.classList.remove('hot');
  if (!th) return;
  const [cats, cols] = th.closest('thead').rows; let from = [...cols.cells].indexOf(th), n = 1;
  if (from < 0) { from = 0; for (const c of cats.cells) { if (c === th) break; if (!c.matches('.corner')) from += c.colSpan; } n = th.colSpan; }
  th.classList.add('hot');
  for (let i = from; i < from + n; i++) { cols.cells[i].classList.add('hot'); for (const tr of th.closest('table').tBodies[0].rows) tr.cells[i + 1].classList.add('hot'); }
}
document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') lightColumns(e.target.closest?.('.bag thead th:not(.corner)') || null); });
document.documentElement.addEventListener('pointerleave', () => lightColumns(null));
function openAbout() {
  open($('#pop'), win('<div><h2>What the log can’t show</h2></div>', '', `<div class="db quest"><ul><li>Trash is not counted, except for Blasted Lands items, since they last into the bosses. Engi and Combat pots can be switched to show trash instead.</li><li>Mana potions, runes and other things used between fights are not in the log. They only show if they leave a buff that is still up when the next fight starts.</li></ul></div>`));
}
const uiPic = x => `<img src="${UI_ICONS[x[1]] || ''}" alt="${E(x[0])}">`, flaskPic = id => uiPic(RULES.flasks[id]);
const abIcon = (id, k) => RULES.blasted[id] ? uiPic(RULES.blasted[id]).replace('<img ', '<img class="mi" ') : RULES.singles[id] ? uiPic(RULES.singles[id]).replace('<img ', '<img class="mi" ') : RULES.prots[id] ? uiPic(RULES.prots[id]).replace('<img ', '<img class="mi" ') : RULES.flasks[id] ? flaskPic(id).replace('<img ', '<img class="mi" ') : /^inv_/.test(R.ab[id]?.[1]) && /^[A-Za-z0-9+/=]+$/.test(ICONS[R.ab[id][1]] || '') ? `<img class="mi" src="data:image/jpeg;base64,${ICONS[R.ab[id][1]]}" alt="">` : mini(k);
function openUses(p) {
  const by = new Map(), bosses = new Set(R.fights.filter(isBoss).map(f => f[0]));
  for (const u of p.uses) { if (!rowOf(u[0])) continue; if (!by.has(u[1])) by.set(u[1], []); by.get(u[1]).push(u); }
  const up = {}, n = Object.keys(p.pull).length; for (const f in p.pull) for (const id of new Set([...upBuffs(p, f), ...(p.quiet || []).filter(x => x[1] === +f).map(x => x[0])])) if (buffRow(id) || RULES.blasted[id]) up[id] = (up[id] || 0) + 1;
  const amount = (id, sum) => { const o = rowOf(id)?.[3] || {}; return !sum || /Rage/.test(useName(id)) ? '' : ` <i class="dim">${num(sum)}${o.hits && !o.tick ? ' damage' : o.sum ? ' absorbed' : ''}</i>`; };
  const line = (t, id, sum, cls = '') => `<p><span class="t${cls}">${t}</span>${abIcon(id, rowOf(id)?.[0])}<span>${E(useName(id))}${amount(id, sum)}</span></p>`;
  const lines = f => (by.get(f) || []).sort((a, b) => (b[3] - a[3]) || a[2] - b[2]).map(u => line(u[3] ? 'before' : clock(u[2]), u[0], u[5], u[3] ? ' pr' : '')).join('');
  const none = '<p class="dim">Nothing seen here.</p>';
  const trash = [...by.keys()].filter(f => !bosses.has(f)).sort((a, b) => a - b).map(f => `<div class="fl"><h3>${E(R.fights.find(x => x[0] === f)?.[2] || 'Unknown fight')}</h3>${lines(f)}</div>`).join('');
  // A boss with more than one pull shows the totals, and each pull when it is opened.
  const kinds = new Map(); for (const f of R.fights) if (isBoss(f) && (f[0] in p.pull || by.has(f[0]))) (kinds.get(f[1]) || kinds.set(f[1], []).get(f[1])).push(f);
  const onBoss = [...kinds.values()].filter(l => l.some(f => by.has(f[0]))).map(l => {
    if (l.length < 2) return `<div class="fl"><h3>${E(fightName(l[0][0]))}</h3>${lines(l[0][0])}</div>`;
    const sum = new Map(); for (const f of l) for (const u of by.get(f[0]) || []) { const x = sum.get(u[0]) || sum.set(u[0], [0, 0]).get(u[0]); x[0]++; x[1] += u[5]; }
    const all = R.fights.filter(x => x[1] === l[0][1]);
    return `<details class="fl"><summary><h3>${E(l[0][2])}</h3><span>${l.length} pulls<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5"/></svg></span></summary>${l.map(f => `<div class="pu"><h4>Pull ${all.indexOf(f) + 1}${f[3] ? '' : ' (wipe)'}</h4>${lines(f[0]) || none}</div>`).join('')}</details><div class="fl sum">${[...sum].sort((a, b) => b[1][0] - a[1][0]).map(([id, [n, x]]) => line(n + '×', id, x)).join('')}</div>`;
  }).join('');
  open($('#side'), win(`<div>${who(p)}</div>`, specIcon(p), `<div class="db uses">
  ${Object.keys(up).length ? `<h3>${upHead(n)}</h3><div class="buffs">${Object.entries(up).sort((a, b) => b[1] - a[1]).map(([id, k]) => `<p>${pic(abIcon(id, buffRow(id)?.[0]).replace('class="mi" ', ''), '', '', noCount(id) && k < n ? '' : `<span class="ct${k === n ? ' full' : ''}">${k}</span>`)}<span>${E(buffName(id))}</span></p>`).join('')}</div>` : ''}
  <div class="fs"><section><h3 class="sc">Bosses</h3>${onBoss || none}</section><section><h3 class="sc">Trash</h3>${trash || none}</section></div></div>`, `style="${col(p)}"`));
}

// ---------- panels ----------
function open(d, html) { d.classList.remove('bye'); hideTip(); d.innerHTML = html; if (!d.open) d.showModal(); }
function win(title, port, body, cls = '') { return `<div class="win${port ? '' : ' np'}">${port ? `<span class="port">${port}</span>` : ''}<div class="tt" ${cls}>${title}<button class="x" aria-label="Close"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2 12 12M12 2 2 12"/></svg></button></div>${body}</div>`; }
function shut(d) { hideTip(); if (!d.open || d.classList.contains('bye')) return; d.classList.add('bye'); setTimeout(() => { d.close(); d.classList.remove('bye'); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 210); }
for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('close', () => hideTip()); d.addEventListener('cancel', e => { e.preventDefault(); shut(d); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x')) shut(d); });
}
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') { const s = document.createElement('span'); s.className = 'noi ' + e.target.className; e.target.replaceWith(s); } }, true);

// ---------- raids ----------
const LS = 'raid-checker-local', mine = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } };
const GONE = 'slack-bot-deleted', gone = () => { try { return [].concat(JSON.parse(localStorage.getItem(GONE)) || []); } catch { return []; } };
const day = t => new Date(+t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
function valid(r) { return r?.v === 1 && /^[A-Za-z0-9]{16}$/.test(r.code) && Array.isArray(r.players) && r.players.length && Array.isArray(r.fights) && r.items && r.ab && r.ench && r.players.every(p => p.sets && p.pull && p.spec && Array.isArray(p.uses)); }
function picker() {
  const all = [...list, ...Object.values(mine()).filter(r => !list.some(l => l.code === r.code)).map(r => ({ code: r.code, zone: r.zone, date: r.date, local: 1 }))].sort((a, b) => b.date - a.date);
  const s = $('#raid'); s.innerHTML = all.map(r => `<option value="${E(r.code)}">${E(r.zone)}, ${day(r.date)}${r.local ? ' (this browser)' : ''}</option>`).join('');
  if (RAIDS.length > 1) s.insertAdjacentHTML('afterbegin', `<option value="">${RAIDS.length} raids together</option>`);
  s.hidden = all.length < 2; if (R) s.value = RAIDS.length > 1 ? '' : R.code; return all;
}
// Several logs as one: fights and raiders get new numbers, a raider who was in more than one log becomes one row.
function blend(rs) {
  const m = { v: 1, code: rs[0].code, date: rs[0].date, zone: rs.length + ' raids', fights: [], players: [], ab: {}, items: {}, ench: {} }, by = new Map();
  [...rs].sort((a, b) => a.date - b.date).forEach((r, k) => {
    const id = f => f + k * 10000, at = t => t + k * 1e9;
    for (const f of r.fights) m.fights.push([id(f[0]), f[1], f[2], f[3], at(f[4]), f[5]]);
    for (const x of ['items', 'ench']) for (const i in r[x]) if (!m[x][i]?.[0]) m[x][i] = r[x][i];
    for (const i in r.ab) if (!m.ab[i]?.[0]) m.ab[i] = r.ab[i];
    for (const p of r.players) {
      const key = p.name + '|' + p.cls; let o = by.get(key);
      if (!o) { by.set(key, o = { id: by.size + 1, name: p.name, cls: p.cls, spec: {}, sets: [], pull: {}, uses: [], flask: [], blast: [], quiet: [] }); m.players.push(o); }
      const n = o.sets.length; o.sets.push(...p.sets);
      for (const f in p.pull) { const [s, ...rest] = p.pull[f]; o.pull[id(+f)] = [s + n, ...rest]; }
      for (const f in p.spec) o.spec[id(+f)] = p.spec[f];
      for (const u of p.uses) o.uses.push([u[0], id(u[1]), ...u.slice(2)]);
      for (const x of p.quiet || []) o.quiet.push([x[0], id(x[1])]);
      for (const x of p.blast || p.uses.filter(u => RULES.blasted[u[0]]).map(u => [u[0], r.fights.find(f => f[0] === u[1])[4] + u[2] * 1000, 1, u[1]])) o.blast.push([x[0], at(x[1]), x[2], id(x[3])]);
      for (const x of p.flask || []) o.flask.push([x[0], at(x[1]), at(x[2])]);
    }
  });
  return m;
}
function show(r) {
  RAIDS = [].concat(r).sort((a, b) => b.date - a.date); GEAR = R = RAIDS[0]; MIX = RAIDS.length > 1 ? blend(RAIDS) : GEAR;
  const b = R.fights.filter(isBoss), ids = new Set(b.map(f => f[1])), k = new Set(b.filter(f => f[3]).map(f => f[1]));
  $('#sub').textContent = `${R.zone}, ${day(R.date)}. ${R.players.length} raiders, ${k.size} of ${Math.max(ids.size, RULES.bosses[R.zone] || 0)} bosses killed.`;
  if (RAIDS.length > 1) $('#sub').textContent = `${RAIDS.length} raids, ${MIX.players.length} raiders, ${MIX.fights.filter(isBoss).length} boss pulls.`;
  $('#log').href = 'https://forever.warcraftlogs.com/reports/' + encodeURIComponent(R.code); $('#log').hidden = RAIDS.length > 1; canSave().then(ok => $('#save').hidden = !ok);
  $('#raid').value = RAIDS.length > 1 ? '' : R.code; drawEnchants(); R = MIX; drawConsumables(); tab();
  // What the header needs: every boss of the raid, if it was killed and its picture.
  BOT.raids = RAIDS.map(r => {
    const b = r.fights.filter(isBoss), m = new Map(); for (const f of b) m.set(f[1], [f[2], !!(m.get(f[1])?.[1] || f[3] > 0), 'boss-' + (Object.values(RULES.bossList).flat().find(x => x[0] === f[1])?.[2] || f[1]), true]);
    const l = (RULES.bossList[r.zone.replace(/^The /, '')] || []).map(([i, n, p]) => { const x = m.get(i); m.delete(i); return [n, !!x?.[1], 'boss-' + (p || i), !!x]; }); l.push(...m.values());
    return { zone: r.zone.replace(/^The /, ''), date: r.date, n: r.players.length, bosses: l, pulls: b.length };
  }); BOT.raids.all = MIX.players.length; dispatchEvent(new Event('raids'));
}
async function load(code) {
  if (WEB) { try { const r = await WEB.ask(`raids/${code}.json`); addIcons({ icons: await WEB.ask(`raids/${code}.icons.json`).catch(() => ({})) }); show(r); } catch (e) { $('#sub').textContent = e.message; } return; }
  const l = mine()[code], pics = list.some(x => x.code === code) ? fetch(`raids/${code}.icons.json`).then(r => r.json()).catch(() => ({})) : null;
  try { const r = list.some(x => x.code === code) ? await (await fetch(`raids/${code}.json`)).json() : l; if (!valid(r)) throw 0; if (pics) ICONS = { ...ICONS, ...await pics }; addIcons(r); show(r); }
  catch { $('#sub').textContent = 'This raid could not be loaded. Reload the page to try again.'; }
}
function addIcons(r) { ICONS = { ...ICONS, ...(r.icons || {}) }; }
// ---------- save one raid as a single file ----------
let dl; const canSave = () => SAVED ? Promise.resolve(false) : dl ??= window.claude?.use ? window.claude.use('downloads').catch(() => null) : Promise.resolve({ save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'text/html' })); a.download = filename; a.click(); } });
async function savedPage() {
  const [game, rules, pics, app, bot, css] = await Promise.all(['gamedata.js', 'rules.js', 'icons.js', 'app.js', 'bot.js', 'bot.css'].map(async f => { const r = await fetch(f); if (!r.ok) throw Error(f); return r.text(); }));
  const icons = {}; for (const n of [...Object.values(MIX.items).map(i => i[3]), ...Object.values(MIX.ab).map(a => a[1])]) if (ICONS[n]) icons[n] = ICONS[n];
  const raid = JSON.stringify(RAIDS.map(({ v, code, date, zone, fights, players, ab, items, ench }, i) => ({ v, code, date, zone, fights, players, ab, items, ench, ...(i ? {} : { icons }) }))).replace(/</g, '\\u003c');
  const js = t => '<scr' + 'ipt>' + t.replace(/<\/(?=script)/gi, '<\\/') + '</scr' + 'ipt>';
  return '<!DOCTYPE html>\n<html lang="en" class="wait"><head>' + SHELL.head + '<style>' + css + '</style><title>' + E(MIX.zone) + ', ' + day(MIX.date) + '</title></head><body>' + SHELL.body + [game, rules, pics, 'window.SAVED_RAID = ' + raid + ';', app, bot].map(js).join('\n') + '</body></html>';
}
async function saveFile(b) {
  const say = t => { b.textContent = t; setTimeout(() => b.textContent = 'Save as HTML', 2500); };
  try { const d = new Date(+MIX.date), n = x => String(x).padStart(2, '0'); await (await canSave()).save({ filename: `${MIX.zone.replace(/[^A-Za-z0-9]+/g, '-')}-${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}.html`, data: await savedPage() }); say('Saved'); }
  // Closing the save question is a choice, not an error, so the button stays as it is.
  catch (e) { if (!['declined', 'rate_limited'].includes(e?.code)) say('Could not save'); }
}
function openAdd() {
  open($('#pop'), win('<div><h2>Import</h2></div>', '', `<div class="db quest">
  <h3>Once</h3><p>Drag this button to your bookmarks bar. Ctrl+Shift+B shows the bar.</p>
  <p class="bm"><a class="btn" id="bm" draggable="true" href="${E(bookmark)}">Scan with Slack Checker</a></p>
  <h3>For every log</h3>
  <ol><li>Open the log on WarcraftLogs and click the bookmark.</li><li>After two or three minutes, click “Copy and open Slack Checker”.</li><li>Click this page and press Ctrl+V. The raid opens.</li></ol>
  <p id="msg" role="status"></p>
  <details><summary>Dragging doesn’t work?</summary><p>Copy the bookmark address, add a bookmark for any page, then edit it and paste this as its address.</p><button class="btn" id="copy">Copy bookmark address</button></details>
  <p class="fine">Works on a computer. The raid is kept in this browser only. “Save as HTML” makes a copy to send.</p></div>`));
}
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  const player = id => R.players.find(p => p.id == id);
  if (t.dataset.p) openGear(player(t.dataset.p));
  else if (t.dataset.cP) openUses(player(t.dataset.cP));
  else if (t.dataset.only !== undefined) { const on = !!t.dataset.only; if (on === onlyWarn) return; onlyWarn = on; drawEnchants(); $(`#enchants [data-only="${on ? 1 : ''}"]`).focus({ preventScroll: true }); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) $('#enchants .thumb').animate([{ transform: `translateX(${on ? 100 : 0}%)` }, { transform: `translateX(${on ? 0 : 100}%)` }], { duration: 240, easing: 'cubic-bezier(.3,.7,.2,1)' }); for (const r of document.querySelectorAll('#enchants .pl')) r.animate?.([{ opacity: .3 }, { opacity: 1 }], { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 220, easing: 'ease-out' }); }
  else if (t.dataset.gear) { GEAR = R = RAIDS[t.dataset.gear]; drawEnchants(); fade('#enchants .scroll'); }
  else if (t.dataset.swap) swapGroup(t.dataset.swap);
  else if (t.id === 'unused') { unused = !unused; drawConsumables(); fade('#consumables .scroll'); const b = $('#unused'); b.focus({ preventScroll: true }); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) b.classList.add(unused ? 'go-on' : 'go-off'); }
  else if (t.id === 'add' || t.dataset.add) openAdd();
  else if (t.id === 'save') saveFile(t);
  else if (t.id === 'about') openAbout();
  else if (t.id === 't-enchants' || t.id === 't-consumables') { history.replaceState(null, '', '#' + t.id.slice(2)); tab(); }
  else if (t.id === 'copy') { try { await navigator.clipboard.writeText(bookmark); $('#msg').textContent = 'Bookmark address copied.'; } catch { $('#msg').textContent = 'The browser blocked copying.'; } }
});
// ---------- on your own computer: open logs by link or name ----------
const LOCAL = !!window.LOCAL && !SAVED, FIELD = LOCAL || !!WEB, quest = (t, h) => open($('#pop'), win(`<div><h2>${t}</h2></div>`, '', `<div class="db quest">${h}</div>`));
// What bot.js uses from here
const listing = r => { const b = r.fights.filter(isBoss); return { code: r.code, zone: r.zone, date: r.date, players: r.players.length, kills: new Set(b.filter(f => f[3] > 0).map(f => f[1])).size, bosses: [...new Set(b.map(f => f[1]))], names: r.players.map(p => p.name) }; };
const BOT = window.BOT = { local: LOCAL, field: FIELD, web: WEB, saved: !!SAVED, music: !SAVED, // a saved file has no sound file with it
  tri: TRI, quest,
  // Draws the example raid into `to`, with the same code as a real one
  example: to => { const was = [R, RAIDS, onlyWarn]; try { R = EXAMPLE; RAIDS = [R]; onlyWarn = true; drawEnchants(to); } finally { [R, RAIDS, onlyWarn] = was; } },
  countWarn: r => r.players.filter(p => Object.keys(p.pull).length).reduce((n, p) => n + new Set(issues(p).map(x => x.i)).size, 0),
  // The raiders of a log with their spec, in the colour of their class. A name opens the raider's own page on WarcraftLogs.
  roster: async code => {
    const r = await BOT.raid(code), ids = r.ids || (WEB && await WEB.ids(code).catch(() => 0)) || {}, l = [...r.players].sort((a, b) => a.cls.localeCompare(b.cls) || a.name.localeCompare(b.name));
    const to = p => { const k = p.name.toLowerCase(), x = Object.hasOwn(ids, k) ? ids[k] : 0; return typeof x === 'string' ? x + '/' + encodeURIComponent(k) : x ? 'id/' + +x : ''; };
    return `<div class="ro3" style="--r:${Math.ceil(l.length / (l.length > 26 ? 3 : l.length > 12 ? 2 : 1))}">${l.map(p => { const u = to(p), h = specIcon(p) + `<b>${E(p.name)}</b>`; return u ? `<a href="https://forever.warcraftlogs.com/character/${E(u)}" target="_blank" rel="noopener noreferrer" style="${col(p)}">${h}</a>` : `<span style="${col(p)}">${h}</span>`; }).join('')}</div>`; },
  raid: async code => WEB ? WEB.ask(`raids/${code}.json`) : list.some(x => x.code === code) || LOCAL ? (await fetch(`raids/${code}.json`)).json() : mine()[code],
  // Raids that came with the page cannot be deleted, so this browser hides them.
  remove: async codes => { for (const c of codes) { if (WEB) await WEB.remove(c); else if (LOCAL) await ask('api/remove?code=' + c, { method: 'POST' }); else { const m = mine(); delete m[c]; localStorage.setItem(LS, JSON.stringify(m)); localStorage.setItem(GONE, JSON.stringify([...gone(), c])); } list = list.filter(x => x.code !== c); } picker(); },
  imports: async () => { if (WEB) return WEB.ask('raids/index.json'); const l = await fetch('raids/index.json').then(r => r.json()).catch(() => []); return LOCAL ? l : [...l.filter(x => !gone().includes(x.code)), ...Object.values(mine()).filter(r => valid(r) && !l.some(x => x.code === r.code)).map(listing)].sort((a, b) => b.date - a.date); },
  open: async code => { if (FIELD) return readOne(code); await load(code); picker(); } };
const ask = async (u, o) => { if (WEB) return WEB.ask(u); const r = await fetch(u, o).catch(() => null); if (!r) throw Error('The Slack Checker program is not running. Start it again, then reload this page.'); const j = await r.json(); if (!r.ok) throw Error(j.error); return j; };
const TOP = [['Onyxia’s Lair', /onyxia/i, 'zone-1001'], ['Barrow Deeps', /barrow/i, 'zone-3003'], ['Hyjal', /hyjal/i, 'zone-3002']], tilePic = n => `<img class="zi" src="${UI_ICONS[n] || ''}" alt="">`;
let next = '', stop = null;
function openKey(msg = '') {
  if (WEB?.client()) {
    quest('Sign in to read logs', `${msg ? `<p id="msg" role="status">${E(msg)}</p>` : ''}<button type="button" class="btn go" id="signin">Continue with WarcraftLogs<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button><p class="fine">Your password stays with them.</p>${WEB.fixed ? '' : '<p class="fine">Did WarcraftLogs answer “invalid_client”? Then the client ID or its redirect URL is wrong. <button type="button" class="lnk" id="other">Use another client ID</button></p>'}`);
    if (!WEB.fixed) $('#other').onclick = () => { WEB.setClient(null); openKey(); };
    $('#signin').onclick = e => { const b = e.currentTarget; b.disabled = true; WEB.signIn(next).catch(x => { b.disabled = false; quest('That did not work', `<p>${E(x.message)}</p>`); }); }; return $('#signin').focus();
  }
  if (WEB) {
    quest('Set up signing in', `<p>Once, by the owner of this page. It has to be a new client: the one with a secret does not work here.</p><ol><li>Open <a href="https://www.warcraftlogs.com/api/clients/" target="_blank" rel="noopener">your V2 clients</a> and click “Create Client”.</li><li>Name it Slack Checker. Visitors see that name.</li><li>Use this redirect URL: <code>${E(WEB.home)}</code></li><li>Turn “Public Client” on, then click Create.</li><li>Paste the client ID here. There is no secret to paste.</li></ol><form id="webf"><label>Client ID<input class="in" id="k" type="text" autocomplete="off" spellcheck="false"></label><button class="btn">Save</button></form><p id="msg" role="status">${E(msg)}</p>`); return $('#k').focus();
  }
  quest('Connect to WarcraftLogs', `<ol><li>Open <a href="https://forever.warcraftlogs.com/api/clients/" target="_blank" rel="noopener">your V2 clients</a> and click “Create Client”.</li><li>Name it Slack Checker, use http://localhost as the redirect URL, and leave “Public Client” off.</li><li>Paste the client ID and secret here.</li></ol><form id="keyf"><label>Client ID<input class="in" id="k" type="text" autocomplete="off" spellcheck="false"></label><label>Client secret<input class="in" id="k2" type="password" autocomplete="off"></label><button class="btn">Save</button></form><p id="msg" role="status">${E(msg)}</p><p class="fine">They are saved on this computer only, and never in the page or in a file you save and send.</p>`); $('#k').focus();
}
async function find(text) {
  text = text.trim(); if (!text) return $('#q').focus();
  const codes = [...new Set([...text.matchAll(/reports\/(?:a:)?([A-Za-z0-9]{16})(?![A-Za-z0-9])/g)].map(m => m[1]))];
  if (!codes.length && /^[A-Za-z0-9]{16}$/.test(text) && /\d/.test(text)) codes.push(text);
  if (codes.length > 1) return quest('One log at a time', '<p>That is more than one log. Paste a single link.</p>');
  if (codes.length) return readOne(codes[0]);
  const link = /\/guild\//.test(text);
  if (!link && isLink(text)) return quest('That is not a log or guild link', '<p>A log link looks like forever.warcraftlogs.com/reports/ followed by 16 letters and numbers.</p><p>A guild link looks like forever.warcraftlogs.com/guild/id/ followed by a number.</p>');
  if (!link) { shut($('#pop')); $('#q').value = text; $('#q').focus(); return live(); }
  quest('Looking for logs', `<p>Asking WarcraftLogs…</p>`);
  try { const r = await ask('api/logs?' + new URLSearchParams({ text })); guildWin(r.name, r.logs, text); }
  catch (e) { e.message === 'nobody' ? quest('Guild not found', '<p>WarcraftLogs has no guild for that link. Check the link, or paste one of its logs.</p>') : trouble(e, text); }
}
function trouble(e, again) { if (e.message === 'key' || /accept the client/.test(e.message)) { next = again; openKey(e.message === 'key' ? e.why : e.message); } else quest('That did not work', `<p>${E(e.message)}</p>`); }
// Guilds by name while typing, on your own computer only. A link waits for the button or Enter.
const MIN = 3; let asking = 0, timer = 0, at = -1;
const letters = t => t.replace(/[^\p{L}\p{N}]/gu, '').length, isLink = t => /^https?:|warcraftlogs\.com|\//i.test(t);
addEventListener('pageshow', e => { if (e.persisted && $('#signin')) $('#signin').disabled = false; }); // back from WarcraftLogs without signing in
// Nothing opens before the button or Enter, also after pasting.
const isLog = t => isLink(t) || /^(?=\S*\d)[A-Za-z0-9]{16}$/.test(t);
function goBtn() { const g = $('#go'), on = isLog($('#q').value.trim()); if (on) g.textContent = /\/guild\//.test($('#q').value) ? 'Find raids' : 'Import'; if (g.hidden !== on) return; g.hidden = !on; if (on) fade('#go'); }
function hideHits() { asking++; clearTimeout(timer); at = -1; if ($('#hits')?.matches(':popover-open')) $('#hits').hidePopover(); $('#q').setAttribute('aria-expanded', false); $('#q').removeAttribute('aria-activedescendant'); }
function placeHits() {
  const h = $('#hits'), q = $('#q').getBoundingClientRect(), up = q.top > innerHeight / 2, w = Math.min(innerWidth - 16, Math.max(q.width, 400));
  h.classList.toggle('up', up);
  Object.assign(h.style, { width: w + 'px', left: Math.max(8, Math.min(q.left, innerWidth - w - 8)) + 'px', top: up ? 'auto' : q.bottom + 6 + 'px', bottom: up ? innerHeight - q.top + 6 + 'px' : 'auto', maxHeight: Math.min(460, (up ? q.top : innerHeight - q.bottom) - 14) + 'px' });
}
function showHits(html) { const h = $('#hits'); h.innerHTML = html; placeHits(); if (!h.matches(':popover-open')) h.showPopover(); $('#q').setAttribute('aria-expanded', true); mark(h.querySelector('button') ? 0 : -1); }
function mark(i) {
  const l = [...document.querySelectorAll('#hits button')]; at = l.length ? (i + l.length) % l.length : -1;
  l.forEach((b, k) => { b.classList.toggle('on', k === at); b.setAttribute('aria-selected', k === at); });
  if (at >= 0) { $('#q').setAttribute('aria-activedescendant', l[at].id); if (at) l[at].scrollIntoView({ block: 'nearest' }); else $('#hits div').scrollTop = 0; }
}
function live() {
  const text = $('#q').value.trim(), my = ++asking; clearTimeout(timer);
  if (letters(text) < MIN || isLink(text)) return hideHits();
  if (WEB) return showHits('<p>Paste a log or guild link from WarcraftLogs.</p>');
  const slow = setTimeout(() => my === asking && !$('#hits').matches(':popover-open') && showHits('<p>Searching…</p>'), 500);
  timer = setTimeout(async () => {
    let l; try { l = await ask('api/find?' + new URLSearchParams({ text })); } catch (e) { if (my === asking) { hideHits(); trouble(e, text); } return; } finally { clearTimeout(slow); }
    if (my !== asking || document.activeElement !== $('#q')) return;
    showHits(l.guilds.length ? `<div role="listbox" aria-label="Guilds"><section role="group" aria-label="Guilds"><h3>Guilds</h3>${l.guilds.map((x, n) => `<button type="button" role="option" tabindex="-1" id="hit${n}" data-guild="${+x.id}">${tilePic('inv_shirt_guildtabard_01')}<b>${E(x.name)}</b><span>${E(x.region + ' - ' + x.server)}</span></button>`).join('')}</section></div>` : '<p>No guild with that name.</p>');
  }, 140);
}
function choose(b) { hideHits(); find('https://forever.warcraftlogs.com/guild/id/' + b.dataset.guild); }
if (FIELD) {
  const q = $('#q'), h = $('#hits');
  $('#pop').addEventListener('close', goBtn);
  q.addEventListener('input', () => { const t = q.value; goBtn(); isLog(t.trim()) ? hideHits() : live(); });
  q.addEventListener('keydown', e => { const open = h.matches(':popover-open'); if (open && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); mark(at + (e.key === 'ArrowDown' ? 1 : -1)); } else if (open && e.key === 'Escape') { e.preventDefault(); hideHits(); } });
  q.addEventListener('focus', live); q.addEventListener('blur', hideHits);
  h.addEventListener('pointerdown', e => e.preventDefault()); h.addEventListener('mousedown', e => e.preventDefault());
  h.addEventListener('pointermove', e => { const b = e.target.closest('button'); if (b && !b.classList.contains('on')) { const l = [...h.querySelectorAll('button')]; l.forEach(x => x.classList.toggle('on', x === b)); at = l.indexOf(b); } });
  h.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b); });
  addEventListener('resize', () => h.matches(':popover-open') && placeHits());
}
// The raids of a guild since a date: one of them can be opened, or all of them imported. The same raid uploaded twice is one raid, the longest log of it.
const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), got = c => list.some(l => l.code === c && l.done !== false && !l.old);
let since = '';
function guildWin(name, logs, link) {
  const raids = []; for (const l of logs) { const t = TOP.find(([, x]) => x.test(l.zone)); if (!t) continue; const same = raids.find(r => r.zone === l.zone && Math.abs(r.date - l.date) < 18e5); if (!same) raids.push({ ...l, pic: t[2], codes: [l.code] }); else { same.codes.push(l.code); if (l.end - l.date > same.end - same.date) Object.assign(same, { code: l.code, title: l.title, date: l.date, end: l.end }); } }
  const now = new Date(), week = new Date(now - 7 * 864e5); since ||= iso(new Date(week.getFullYear(), week.getMonth(), 1));
  quest(E(name), `<div class="gd"><label for="since">Raids since</label><input class="in" type="date" id="since" value="${since}" max="${iso(now)}"><button type="button" class="btn go" id="all"></button></div><div class="logs"></div>`);
  const box = $('#pop .logs'), all = $('#all'), day1 = $('#since');
  const draw = () => {
    const from = +new Date(since + 'T00:00'), hit = raids.filter(r => r.date >= from), todo = hit.filter(r => !r.codes.some(got));
    box.innerHTML = hit.map(r => { const c = r.codes.find(got); return `<div><button type="button" class="one" data-code="${E(c || r.code)}">${tilePic(r.pic)}<b>${day(r.date)}</b><span>${E(r.zone)}</span><em>${c ? 'Imported' : ''}</em></button></div>`; }).join('') || `<p>${raids.length ? 'No raids since then.' : 'This guild has no raids on WarcraftLogs yet.'}</p>`;
    all.hidden = !hit.length; all.disabled = !todo.length; all.textContent = !todo.length ? 'All imported' : todo.length === 1 ? 'Import 1 raid' : `Import ${todo.length === hit.length ? 'all ' : ''}${todo.length} raids`; all.onclick = () => readAll(name, todo, link);
    for (const x of box.querySelectorAll('.one')) x.onclick = () => readOne(x.dataset.code);
  };
  // A date that is only half typed changes nothing yet
  day1.oninput = () => { if (!day1.value || day1.value < '2000') return; since = day1.value; draw(); fade('#pop .logs'); };
  draw(); (all.hidden || all.disabled ? day1 : all).focus({ focusVisible: false });
}
// Imports raids one after the other, the newest first. Closing the window stops it; what was read by then is kept.
async function readAll(name, raids, link) {
  stop?.abort(); const my = stop = new AbortController(), n = raids.length, bad = []; let done = 0, end = '';
  quest(`Importing ${n === 1 ? '1 raid' : n + ' raids'}`, `<p id="msg" role="status"></p><div class="track"><i></i></div><p class="fine">Close this window to stop. Raids that are done are kept.</p>`);
  const msg = $('#msg'), box = $('#pop .track i');
  for (const [i, r] of raids.entries()) {
    const line = `${E(r.zone)}, ${day(r.date)}<span class="of">${i + 1} of ${n}</span>`; msg.innerHTML = line;
    const bar = x => { if (box.isConnected) box.style.transform = `scaleX(${(i + x) / n})`; }; bar(0);
    try { await fetchLog(r.code, my.signal, j => { if (j.wait) msg.textContent = 'WarcraftLogs asked for a short break. It goes on by itself.'; if (j.part != null) { if (!msg.querySelector('.of')) msg.innerHTML = line; bar(j.part); } }, true); if (my.signal.aborted) break; done++; bar(1); }
    catch (e) {
      if (my.signal.aborted) break;
      if (e.message === 'key' || /accept the client/.test(e.message)) { list = await ask('raids/index.json').catch(() => list); BOT.count?.(); return trouble(e, link); }
      if (e.message === 'full') { end = 'This browser has no room for more raids. Delete some under Previous imports, then import the rest.'; break; }
      if (/hourly limit|not answering|not running/.test(e.message)) { end = e.message; break; }
      bad.push([r, e.message]);
    }
  }
  list = await ask('raids/index.json').catch(() => list); BOT.count?.(); if (my.signal.aborted) return;
  if (!bad.length && !end) return BOT.past();
  quest(`${done} of ${n} ${n === 1 ? 'raid' : 'raids'} imported`, `${end ? `<p>${E(end)}</p>` : ''}${bad.length ? `<ul>${bad.map(([r, m]) => `<li>${E(r.zone)}, ${day(r.date)}: ${E(m)}</li>`).join('')}</ul>` : ''}${list.length ? '<button type="button" class="btn go" id="seen">Previous imports</button>' : ''}`);
  if ($('#seen')) $('#seen').onclick = () => BOT.past();
}
// Reads a log and keeps it. `on` hears how far it is.
async function fetchLog(code, signal, on, room) {
  if (WEB) return WEB.read(code, signal, on, room);
  const r = await fetch('api/read?code=' + code, { method: 'POST', signal }).catch(e => { throw signal.aborted ? e : Error('The Slack Checker program is not running. Start it again, then reload this page.'); });
  if (!r.ok) throw Error((await r.json()).error);
  const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '', ok = false;
  for (let x; !(x = await rd.read()).done;) { const l = (buf += x.value).split('\n'); buf = l.pop(); for (const j of l.map(t => JSON.parse(t))) { if (j.error) throw Error(j.error); if (j.ready) ok = true; on(j); } }
  if (!ok) throw Error('The connection was cut before the log was read. Try again.');
}
// Reads a log that is not on this computer yet, then opens it.
const again = new Set();
async function readOne(code) {
  stop?.abort(); const my = stop = new AbortController(), old = list.find(l => l.code === code), have = old && old.done !== false && (!old.old || again.has(code)); again.add(code);
  if (!have) quest('Reading the log', `<p id="msg" role="status">Starting…</p><div class="track"><i></i></div><p class="fine">The log is kept ${WEB ? 'in this browser' : 'on this computer'}, so it opens at once next time.</p>`);
  const box = $('#pop .track i'), bar = x => { if (box?.isConnected) box.style.transform = `scaleX(${x})`; }, say = t => { if (box?.isConnected) $('#msg').textContent = t; };
  try {
    if (!have) { await fetchLog(code, my.signal, j => { if (j.wait) say('WarcraftLogs asked for a short break. It goes on by itself.'); if (j.part != null) { bar(j.part); say(`${Math.round(j.part * 100)}% read`); } }).catch(e => { if (!old?.old || my.signal.aborted) throw e; }); if (my.signal.aborted) return; list = await ask('raids/index.json'); }
    const [raid, icons] = await Promise.all([ask(`raids/${code}.json`), ask(`raids/${code}.icons.json`).catch(() => ({}))]);
    if (!valid(raid)) throw Error('This log has no raid the checker can read.');
    addIcons({ icons }); show(raid); picker(); WEB?.at(code); $('#q').value = ''; goBtn(); shut($('#pop')); fade('#' + (location.hash === '#consumables' ? 'consumables' : 'enchants'));
  } catch (e) { if (!my.signal.aborted) trouble(e, 'reports/' + code); }
}
$('#pop').addEventListener('close', () => { stop?.abort(); });
document.addEventListener('submit', async e => {
  if (e.target.id === 'find') { e.preventDefault(); const b = $('#hits button.on'); if (b && $('#hits').matches(':popover-open')) choose(b); else if (isLog($('#q').value.trim())) find($('#q').value); else live(); }
  if (e.target.id === 'webf') { e.preventDefault(); const id = $('#k').value.trim(); if (!/^[\w-]{8,80}$/.test(id)) return $('#msg').textContent = 'Paste the client ID exactly as WarcraftLogs shows it.'; WEB.setClient(id); openKey(); }
  if (e.target.id === 'keyf') { e.preventDefault(); $('#msg').textContent = 'Checking with WarcraftLogs…';
    try { await ask('api/key', { method: 'POST', body: JSON.stringify({ id: $('#k').value, secret: $('#k2').value }) }); const n = next; next = ''; n ? find(n) : shut($('#pop')); } catch (x) { $('#msg').textContent = x.message; } }
});
// Pasting copied raid data anywhere on the page opens that raid.
function addRaid(text) {
  let r; try { r = JSON.parse(text); } catch {}
  if (!valid(r)) { if (!$('#msg')) openAdd(); $('#msg').textContent = 'That is not raid data. Click “Copy and open Slack Checker” on the log first.'; return; }
  const keep = x => { localStorage.setItem(GONE, JSON.stringify(gone().filter(c => c !== r.code))); const m = mine(); m[r.code] = x; localStorage.setItem(LS, JSON.stringify(m)); };
  try { keep(r); } catch { try { keep({ ...r, icons: undefined }); } catch {} } // full storage: keep it without pictures
  addIcons(r); show(r); picker(); $('#raid').value = r.code; for (const d of document.querySelectorAll('dialog')) shut(d); fade('#' + (location.hash === '#consumables' ? 'consumables' : 'enchants'));
}
if (!SAVED) document.addEventListener('paste', e => { const t = e.clipboardData?.getData('text'); if (!t || e.target.closest?.('input')) return; e.preventDefault(); if (FIELD && (WEB || t.length < 5000)) { shut($('#pop')); BOT.home?.(); const q = $('#q'); q.value = t.trim().slice(0, 300); q.focus(); q.dispatchEvent(new Event('input', { bubbles: true })); } else addRaid(t); });
document.addEventListener('click', e => { if (e.target.closest('#bm')) { e.preventDefault(); $('#msg').textContent = 'Drag it to the bookmarks bar, then click it there on a log.'; } });
// One tooltip for the roster and the consumables. A mouse shows it on hover, a finger by tapping a consumable.
function hideTip() { if (!tipOn) return; $('#tip').classList.remove('on'); tipOn = null; }
// Always up and to the right of the pointer; it only flips to the other side where it would leave the screen.
function placeTip(x, y) {
  const d = $('#tip'), [w, h] = tipSize, fit = (v, max) => Math.max(6, Math.min(max - 6, v));
  const left = x + 14 + w > innerWidth - 6 ? x - 14 - w : x + 14, top = y - 12 - h < 6 ? y + 20 : y - 12 - h;
  d.style.transform = `translate(${fit(left, innerWidth - w)}px,${fit(top, innerHeight - h)}px)`;
}
let tipOn = null, tipSize = [0, 0], tipAt = null;
function showTip(t, e) { if (t !== tipOn) { const d = $('#tip'); if (d.matches(':popover-open')) d.hidePopover(); d.showPopover(); /* above an open window */ d.innerHTML = t.dataset.tip; tipOn = t; tipSize = [$('#tip').offsetWidth, $('#tip').offsetHeight]; }
  if (!tipAt) requestAnimationFrame(() => { placeTip(...tipAt); tipAt = null; }); tipAt = [e.clientX, e.clientY]; $('#tip').classList.add('on'); }
document.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const t = e.target.closest?.('[data-tip]'); t ? showTip(t, e) : hideTip(); });
document.addEventListener('click', e => { const t = e.target.closest('[data-tip]'); t && !t.closest('button') ? showTip(t, e) : hideTip(); });
document.addEventListener('scroll', hideTip, true);
// A list that is wider than the window can be dragged with the mouse. A thumb scrolls it by itself.
{
  let g = null, glide = 0; const eat = e => { e.preventDefault(); e.stopPropagation(); };
  const wide = t => { const l = t.closest?.('.scroll'); return l && l.scrollWidth > l.clientWidth + 1 ? l : null; };
  addEventListener('pointerover', e => { const l = e.target.closest?.('.scroll'); if (l && !g) l.classList.toggle('pan', !!wide(l) && e.pointerType === 'mouse'); }, true);
  addEventListener('pointerdown', e => { cancelAnimationFrame(glide); g = null; const l = e.pointerType === 'mouse' && e.button === 0 && wide(e.target); if (!l) return;
    const b = l.getBoundingClientRect(); if (e.clientX - b.left > l.clientWidth || e.clientY - b.top > l.clientHeight) return; // the scrollbars
    g = { l, x: e.clientX, y: e.clientY, left: l.scrollLeft, top: l.scrollTop, on: false, v: 0, px: e.clientX, t: e.timeStamp }; }, true);
  addEventListener('pointermove', e => { if (!g) return; if (!(e.buttons & 1)) { end(); return; }
    const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.on) { if (Math.hypot(dx, dy) < 6) return; g.on = true; g.l.setPointerCapture?.(e.pointerId); g.l.classList.add('drag'); hideTip(); }
    const dt = Math.max(1, e.timeStamp - g.t); g.v = .7 * (e.clientX - g.px) / dt + .3 * g.v; g.px = e.clientX; g.t = e.timeStamp;
    g.l.scrollLeft = g.left - dx; g.l.scrollTop = g.top - dy; eat(e); }, true);
  const end = e => { const d = g; g = null; if (!d?.on) return; d.l.classList.remove('drag');
    addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 0); // letting go is not a click on a raider
    if (!e || e.timeStamp - d.t > 60 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    let v = Math.max(-1.5, Math.min(1.5, d.v)), at = performance.now(), left = d.l.scrollLeft; const go = now => { const dt = now - at; at = now; d.l.scrollLeft = left -= v * dt; v *= .994 ** dt; if (Math.abs(v) > .03) glide = requestAnimationFrame(go); }; glide = requestAnimationFrame(go); };
  addEventListener('pointerup', end, true); addEventListener('pointercancel', () => end(), true); addEventListener('wheel', () => cancelAnimationFrame(glide), { capture: true, passive: true });
  addEventListener('dragstart', e => { if (wide(e.target)) e.preventDefault(); });
}
function fade(s) { $(s).animate?.([{ opacity: .35 }, { opacity: 1 }], { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 260, easing: 'ease-out' }); }
function tab() { const c = location.hash === '#consumables'; R = c ? MIX : GEAR; for (const [k, on] of [['enchants', !c], ['consumables', c]]) { $('#' + k).hidden = !on; $('#t-' + k).setAttribute('aria-selected', on); } $('#port').innerHTML = mini(c ? 'consumables' : 'enchants'); hideTip(); }
addEventListener('hashchange', tab); $('#raid').addEventListener('change', async e => { if (!e.target.value) return; await load(e.target.value); picker(); WEB?.at(e.target.value); });
// The bookmark holds the whole import script, without its comment lines.
let bookmark = ''; if (!SAVED && !WEB) fetch('import/collect.js').then(r => r.text()).then(t => bookmark = 'javascript:' + encodeURIComponent('void ' + t.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).join('\n'))).catch(() => {});
for (const k of ['enchants', 'consumables']) $('#t-' + k).insertAdjacentHTML('afterbegin', mini(k));
tab();
function blank() {
  $('#sub').textContent = 'No raid loaded.';
  for (const k of ['enchants', 'consumables']) $('#' + k).innerHTML = '<div class="blank"><h2>Check a raid</h2><p>Enchants and consumables for every raider, from one WarcraftLogs report.</p><button class="btn" data-add="1">Import</button></div>';
}
if (WEB) { $('#find').hidden = false; $('#add').hidden = true; }
else if (LOCAL) { $('#find').hidden = false; $('#add').hidden = true; ask('api/state').then(s => s.key || openKey()).catch(() => {}); } else $('#find').remove();
if (SAVED) { $('#add').remove(); const l = [].concat(SAVED); if (l.length && l.every(valid)) { l.forEach(addIcons); show(l); } else $('#sub').textContent = 'This file is damaged.'; }
else if (WEB) WEB.back.then(async b => {
  list = await ask('raids/index.json'); const go = b.next || (WEB.log() && 'reports/' + WEB.log()); picker(); const kept = b.next || b.left; if (kept) $('#q').value = /^reports\//.test(kept) ? 'https://forever.warcraftlogs.com/' + kept : kept; goBtn(); if (b.error) { next = b.next || ''; openKey(b.error); } else if (go) { if (document.readyState !== 'complete') await new Promise(ok => addEventListener('load', ok, { once: true })); dispatchEvent(new Event('opening')); return find(go); }
  list.length ? await load(list[0].code) : blank(); picker(); if (!WEB.client() && !WEB.server) openKey();
});
else fetch('raids/index.json').then(r => r.ok ? r.json() : []).catch(() => []).then(l => { list = l.filter(x => !gone().includes(x.code)); const all = picker(); if (all.length) load(all[0].code); else blank(); });
}
