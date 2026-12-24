// The look around the checker: start page, bar at the bottom, your other imports, music and terms. index.html draws the raid itself.
// It runs in three places. BOT.web is the web version, where visitors sign in to WarcraftLogs. BOT.local is the program on your own computer, which can search. The shared page adds raids with a bookmark.
(() => {
const $ = s => document.querySelector(s), LOCAL = BOT.local, FIELD = BOT.field, WEB = BOT.web, quest = BOT.quest;
let hero3;
const el = (c, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; return d; };
const COPY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.700 9.300 9.300 6.700M7.500 4.700l1.300-1.300a2.700 2.700 0 0 1 3.800 3.800l-1.300 1.300M8.500 11.300l-1.300 1.300a2.700 2.700 0 0 1-3.800-3.800l1.300-1.300"/></svg>'; // two links of a chain
document.body.classList.add('b3'); document.title = 'Slack Checker';

// The emoji, (^^), with the proportions it has as typed text.
const emoji = '<svg class="bot" viewBox="12 2 96 58" role="img" aria-label="(^^)"><g class="neon"><path d="M31 8C17 20 17 42 31 54M89 8C103 20 103 42 89 54"/><g class="look"><path class="eyes" d="M37 24 45.5 11.5 54 24M66 24 74.5 11.5 83 24"/></g></g></svg>';

const win = $('.win'), tt = $('.tt'), h1 = tt.querySelector('h1'), sub = $('#sub'), act = tt.querySelector('.act'), tabs = $('.tabs'), port = $('#port');
h1.innerHTML = 'Slack Checker';
const X = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt() + ';');
// The raid is the headline. Another one is picked with "Other imports", the same window as on the start page.
const box = el('raids'), cards = el('cards'), sel = $('#raid'); box.append(cards, sel); sub.classList.add('sr'); tt.append(sub);
const PICS = { 'Onyxia\'s Lair': 'zone-1001', 'Barrow Deeps': 'zone-3003', 'Hyjal Summit': 'zone-3002' };
const day3 = r => new Date(r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
// The raid's picture, and the same one large and soft behind the header
const face4 = r => { const z = PICS[r.zones[0]], pic = c => `<img class="${c}" src="${UI_ICONS[z]}" alt="">`; return z ? `<span class="rf3${z === 'zone-3003' ? ' dim' : ''}">${pic('rw3')}${pic('rz3')}</span>` : ''; };
const names = r => r.zones.map(z => `<span>${X(z)}</span>`).join('<i> + </i>');
const cross = '<svg viewBox="0 0 32 32" preserveAspectRatio="none" aria-hidden="true"><path d="M-1-1 33 33M33-1-1 33"/></svg>';
// Every boss dead: two words say it. Otherwise the bosses, the dead ones crossed out.
const pips = r => r.bosses.length && r.bosses.every(b => b[1]) ? '<span class="fc3">Full clear</span>' : `<span class="pips">${r.bosses.map(([n, k, p, f, next]) => `<i class="${k ? 'k' : f ? 'f' : ''}${next ? ' nx' : ''}" role="img" aria-label="${X(n)}, ${k ? 'killed' : f ? 'not killed' : 'not fought'}" data-name="${X(n)}">${UI_ICONS[p] ? `<img src="${UI_ICONS[p]}" alt="">` : ''}${k ? cross : ''}</i>`).join('')}</span>`, kills = r => r.bosses.filter(b => b[1]).length;
// The link to the log: a small WarcraftLogs logo and grey words after the date
const WCL = 'data:image/png;base64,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', logA = $('#log'); logA.className = 'log3'; logA.innerHTML = `<img src="${WCL}" alt="" width="15" height="15"><span>Open log</span>`;
function draw() {
  const rs = BOT.raids; if (!rs) return; const many = rs.length > 1;
  box.classList.toggle('many', many);
  cards.innerHTML = rs.map(r => `<div class="rd">${face4(r)}<div class="what"><strong>${names(r)}<time>${day3(r)}</time></strong>${many ? `<small>${kills(r)} of ${r.bosses.length} bosses</small>` : `<span class="ln">${pips(r)}</span>`}</div></div>`).join(''); if (!many) cards.querySelector('strong').append(logA);
  // A log with more than one raid: switch between them
  const ps = rs[0].parts; if (!many && ps.length > 1) { cards.querySelector('strong').insertAdjacentHTML('beforeend', `<span class="pt3" role="group" aria-label="Raids in this log">${ps.map(z => `<button type="button" data-part="${X(z)}" aria-pressed="${z === rs[0].zones[0]}">${X(z)}</button>`).join('')}</span>`); }
}
addEventListener('raids', () => { draw(); cards.animate([{ opacity: 0 }, { opacity: 1 }], 250); });
port.hidden = true; port.style.display = 'none';
const title = tt.querySelector('div');
{
  const d = el('dock'), body3 = document.body; d.append(tabs); $('#app').append(d); title.replaceWith(box); tt.append(act);
  // "Copy link" sits at the right end of the row under the header, on both tabs. A phone has no room there, so it stays in the header.
  const row3 = el('sv3'), share3 = $('#link'), tight = matchMedia('(max-width:760px)'), put3 = () => tight.matches ? act.append(share3) : row3.append(share3);
  tt.after(row3); put3(); tight.addEventListener('change', put3);
  // Copies the link to a raid on the public page. The button says so for a moment. The spare way needs a field on the page, or in the open window.
  const copy3 = async (code, c, t, host = document.body) => { const u = (WEB ? WEB.home : 'https://jony0133.github.io/forever-slack-check/') + '?log=' + code, was = c.was3 ??= t.textContent, on = document.activeElement; let ok = true;
    try { await navigator.clipboard.writeText(u); } catch { const a = document.createElement('textarea'); a.value = u; a.style.cssText = 'position:fixed;opacity:0'; host.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); on?.focus({ preventScroll: true }); }
    t.textContent = ok ? 'Copied' : 'Failed'; c.classList.toggle('ok', ok); clearTimeout(c.t3); c.t3 = setTimeout(() => { t.textContent = was; c.classList.remove('ok'); }, 1500); };
  share3.innerHTML = COPY + '<span>Copy link</span>'; share3.onclick = () => copy3($('#raid').value, share3, share3.lastChild);
  const face = document.createElement('button'); face.type = 'button'; face.className = 'face3'; face.setAttribute('aria-hidden', 'true'); face.disabled = true; face.innerHTML = emoji;
  // Both tabs get the height of the taller one, so the tabs under the window stay under the pointer. It only grows until another raid opens.
  const secs = [$('#enchants'), $('#consumables')]; let tall = 0;
  const level = fresh => {
    if (body3.classList.contains('start')) return; if (fresh) tall = 0;
    const [on, off] = secs[0].hidden ? [secs[1], secs[0]] : secs, sc = on.querySelector('.scroll'), at = sc && [sc.scrollLeft, sc.scrollTop], h = () => { tall = Math.max(tall, win.getBoundingClientRect().height); };
    win.style.flexBasis = ''; h(); on.hidden = true; off.hidden = false; h(); on.hidden = false; off.hidden = true;
    win.style.flexBasis = tall + 'px'; if (at) sc.scrollTo(...at);
  };
  // Several reasons at once are one measurement, still before the page is painted.
  let due = false, anew = false; const soon = fresh => { anew ||= !!fresh; if (due) return; due = true; queueMicrotask(() => { const f = anew; due = anew = false; level(f); }); };
  let sized = 0; const resized = () => { sized ||= requestAnimationFrame(() => { sized = 0; soon(true); }); };
  for (const s of secs) new MutationObserver(() => soon()).observe(s, { childList: true });
  new MutationObserver(() => soon(true)).observe(body3, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', resized); addEventListener('raids', () => soon(true)); document.fonts?.ready.then(() => soon(true));
  const hero = el('hero'), find = $(FIELD ? '#find' : '#add') || el('none'), old = el('old'); hero3 = hero; body3.append(hero); const line = el('line3', 'did bro even flask..?'); const does = el('does3', 'Checks enchants and consumables for the whole raid'), peak = document.createElement('span'); peak.className = 'peak3'; peak.setAttribute('aria-hidden', 'true');
  peak.innerHTML = [RULES.icons.enchants, RULES.icons.consumables].map(i => `<img src="${UI_ICONS[i]}" alt="">`).join(''); find.append(peak);
  // The start page is one window: the name in its header, the link field below
  const one = el('one3'), hd = el('hd3'), nm = document.createElement('div'), bd = el('bd3'), ft = el('ft3'); nm.append(h1, line); hd.append(face, nm); ft.append(does, old); bd.append(find, ft); one.append(hd, bd); hero.append(one);
  // Below it, dimmed: what a checked raid looks like. In a shadow root, so its ids and buttons stay apart from the real ones.
  if (window.EXAMPLE && BOT.example) {
    const ex = el('ex3'), root = ex.attachShadow({ mode: 'open' }), r = { ...EXAMPLE, zones: [EXAMPLE.zone], bosses: [['', 1]] }; ex.inert = true; ex.setAttribute('aria-hidden', 'true');
    root.innerHTML = `<div class="b3 exb"><div id="app"><main class="win"><header class="tt"><div class="raids"><div class="cards"><div class="rd">${face4(r)}<div class="what"><strong>${names(r)}<time>${day3(r)}</time></strong><span class="ln">${pips(r)}</span></div></div></div></div></header><section id="enchants"></section></main></div></div>`;
    root.prepend(...[...document.querySelectorAll('#css, link[href$="bot.css"]')].map(e => e.cloneNode(true))); BOT.example(root.querySelector('#enchants')); hero.append(ex);
    // A copy the browser kept from showing the picture elsewhere is refused when it is asked for this way. Then it is shown the plain way.
    for (const i of root.querySelectorAll('img[crossorigin]')) i.onerror = () => { i.onerror = null; i.removeAttribute('crossorigin'); i.src = i.src; };
  } body3.classList.add('start');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, ease = 'cubic-bezier(.55,0,.15,1)';
  const show3 = (e, from, ms, delay) => !still && e.animate([from, {}], { duration: ms, delay, easing: ease, fill: 'backwards' });
  // Leaves the raid. It stays under your other imports.
  const back2 = document.createElement('button'); back2.type = 'button'; back2.className = 'btn home3'; back2.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3.500M7.500 4l-4 4 4 4"/></svg><span>Home</span>'; back2.setAttribute('aria-label', 'Home'); back2.onclick = () => home();
  let asked = false, first = true;
  function settle() {
    body3.classList.remove('start');
    tt.prepend(back2); body3.append($('.by3'));
    // Nothing travels. Everything fades in where it stays.
    for (const e of [$('.win'), ...tabs.children]) show3(e, { opacity: 0 }, 420, 60);
  }
  function home() {
    if (body3.classList.contains('start')) return;
    list3(); hero.append($('.by3')); body3.classList.add('start'); scrollTo(0, 0); show3(one, { opacity: 0 }, 420, 60); if (FIELD) $('#q').value = '';
    BOT.step(); (FIELD ? $('#q') : find).focus({ preventScroll: true });
  }
  BOT.home = home;
  // Raids that were opened before, newest first. The same raid uploaded twice is shown once.
  // One picture per raid in the log
  const raidPics = r => { const in3 = r.in.map(z => z.zone).filter(z => PICS[z]);
    return in3.length ? `<span class="zs3">${in3.map(z => `<img src="${UI_ICONS[PICS[z]]}" alt="${X(z)}"${in3.length > 1 ? ` data-tip="${X(X(z))}"` : ''}>`).join('')}</span>` : ''; };
  try { localStorage.removeItem('slack-bot-together'); } catch {} // from when several logs could be opened as one
  const when = d => `${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'short' })}`;
  // The start page has one button for everything opened before. It opens a window that can be searched.
  const flat = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  function every(all) {
    const once3 = []; for (const r of all) { const in3 = RULES.raidsIn(r.zone, r.bosses), what = in3.map(z => z.zone).sort().join(), x = once3.find(x => x.what === what && Math.abs(x.date - r.date) < 18e5); x ? x.codes.push(r.code) : once3.push({ ...r, in: in3, what, codes: [r.code] }); }
    return once3.map(r => { const d = new Date(r.date);
      return { ...r, at: d, meta: flat([...r.in.map(z => z.zone), r.by || '', r.guild?.[0] || '', r.code, d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })].join(' ')) }; });
  }
  // Where a log came from: the guild in the color of its faction, and who uploaded it
  const CREST = { A: ['ally', 'achievement_pvp_a_a', 'Alliance'], H: ['horde', 'achievement_pvp_h_h', 'Horde'] };
  const from3 = r => { const g = r.guild, c = CREST[g?.[1]], up = r.by ? `<small>Uploader${g ? ` <i>${X(r.by)}</i>` : ''}</small>${g ? '' : X(r.by)}` : ''; return (g ? `<b class="g3 ${c?.[0] || ''}">${c ? `<img src="${UI_ICONS[c[1]]}" alt="${c[2]}">` : ''}<span>${X(g[0])}</span></b>` : '') + up; };
  // Enchant warnings per log: the numbers of its raiders on the Enchants tab added up. Counted once, and again when the rules change.
  const WK = 'slack-bot-warnings', wv = [...JSON.stringify(RULES)].reduce((h, c) => (h * 31 + c.charCodeAt()) | 0, 7);
  let warns = {}; try { const w = JSON.parse(localStorage.getItem(WK)); if (w?.v === wv) warns = w.n; } catch {}
  async function count3(codes, done) {
    const todo = [...new Set(codes)].filter(c => !(c in warns));
    await Promise.all([0, 1, 2, 3].map(async () => { for (let c; (c = todo.shift());) try { warns[c] = BOT.countWarn(await BOT.raid(c)); done(); } catch {} }));
    try { localStorage.setItem(WK, JSON.stringify({ v: wv, n: warns })); } catch {}
  }
  const warn3 = code => { if (!(code in warns)) return ''; const n = warns[code]; return `<span class="warn${n ? '' : ' none'}" data-tip="${n} enchant ${n === 1 ? 'warning' : 'warnings'} in total" aria-label="${n} enchant warnings"><img src="${UI_ICONS[RULES.icons.enchants]}" alt="">${BOT.tri}<b>${n}</b></span>`; };
  const rosters = {};
  async function saved3() {
    const all = await BOT.imports(), rows = every(all); let shown = '';
    quest('Your other imports', '<div class="tl3"><input type="text" class="sq3" placeholder="Raid, date, guild, character or uploader" aria-label="Search your other imports" role="combobox" aria-expanded="true" aria-controls="sl3" autocomplete="off" spellcheck="false"><button type="button" class="btn go3">Delete</button><button type="button" class="btn no3" hidden>Cancel</button></div><div class="sl3" id="sl3" role="listbox" aria-label="Your other imports"></div>');
    const q = $('#pop .sq3'), box3 = $('#pop .sl3'), bars = () => [...box3.querySelectorAll('.bar3')]; let hits = [], on3 = -1, keys = 0, mouse3 = false, opened = false;
    // "Delete" puts a checkbox on every log. Then a click ticks a log instead of opening it, and the button deletes the ticked ones that are on screen.
    const go3 = $('#pop .go3'), no3 = $('#pop .no3'), ticks = new Set(); let picking = false, busy3 = false;
    const ticked = () => hits.filter(r => ticks.has(r.code) && !open3(r));
    const mark3 = fail => { const n = ticked().length; for (const b of bars()) { const on = picking && ticks.has(b.dataset.code); b.classList.toggle('ck', on); picking ? b.setAttribute('aria-checked', on) : b.removeAttribute('aria-checked'); }
      go3.textContent = fail ? 'Could not delete' : picking ? `Delete selected${n ? ` (${n})` : ''}` : 'Delete'; go3.disabled = busy3 || (picking && !n); go3.classList.toggle('rd3', picking); no3.hidden = !picking; go3.hidden = rows.every(open3); };
    const pick3 = on => { if (busy3) return; picking = on; ticks.clear(); roOff(); mnOff(); box3.classList.toggle('pick', on); $('#pop .tl3').classList.toggle('pick', on); mark3(); q.focus({ preventScroll: true }); };
    go3.onclick = async () => { if (!picking) return pick3(true); const l = ticked(); if (!l.length || busy3) return; busy3 = true; mark3(); const ok = await wipe3(l); busy3 = false; if (!q.isConnected) return; if (ok) pick3(false); else mark3(true); };
    no3.onclick = () => pick3(false); $('#pop').onkeydown = e => { if (e.key === 'Escape' && picking && q.isConnected) { e.preventDefault(); pick3(false); } }; $('#pop').addEventListener('close', () => { picking = false; }, { once: true });
    // The roster shows while the raider count or the roster itself is pointed at, so its names can be clicked. It closes at once, without a delay. It is read when a log is picked, so it is there at once.
    const ro = el('ro4'); ro.popover = 'manual'; $('#pop').append(ro); let roOf = null;
    const ros3 = b => { const c = b?.dataset.code; return c && (rosters[c] ||= BOT.roster(c).catch(() => { delete rosters[c]; return ''; })); };
    const roOff = () => { roOf?.classList.remove('up'); roOf = null; if (ro.matches(':popover-open')) ro.hidePopover(); }, roLeave = e => { const to = e.relatedTarget; if (roOf && e.pointerType !== 'touch' && !ro.contains(to) && !roOf.contains(to)) roOff(); };
    async function roOn(p) {
      if (roOf === p) return; roOff(); roOf = p; p.classList.add('up'); const b = p.closest('.bar3'), h = await ros3(b); if (roOf !== p || !h || !p.isConnected) return;
      ro.innerHTML = h; ro.style.left = '0'; ro.showPopover(); const at = p.getBoundingClientRect(), bar = b.getBoundingClientRect(), row = b.parentElement.getBoundingClientRect(), end = row.left - (innerWidth > 520 ? 24 : 14); // the bar may still be sliding
      const x = end + at.left - bar.left;
      if (innerWidth > 520) { // to the right of the count, so the bars below stay reachable. Fewer columns if there is less room.
        const l = x + at.width + 7, list = ro.firstChild, n = list.children.length; ro.style.left = l + 'px';
        for (let c = Math.ceil(n / list.style.getPropertyValue('--r')); c > 1 && l + ro.offsetWidth > innerWidth - 8;) list.style.setProperty('--r', Math.ceil(n / --c));
        ro.style.top = Math.max(8, Math.min(innerHeight - 8 - ro.offsetHeight, at.top - 9)) + 'px';
      } else {
        const w = ro.offsetWidth, hh = ro.offsetHeight, below = at.bottom + 7;
        ro.style.left = Math.max(8, Math.min(innerWidth - 8 - w, x + at.width / 2 - w / 2)) + 'px'; ro.style.top = (below + hh <= innerHeight - 8 ? below : at.top - 7 - hh >= 8 ? at.top - 7 - hh : Math.max(8, innerHeight - 8 - hh)) + 'px';
      }
      if (!still) ro.animate([{ opacity: 0 }, { opacity: 1 }], 140);
    }
    ro.onpointerleave = e => { roLeave(e); rest3(e); };
    $('#pop').addEventListener('close', roOff, { once: true });
    // Right click on a log, or hold it with a finger: a menu with Delete. The Delete key opens it too, then Enter deletes.
    const mn = el('mn3', '<button type="button">Delete</button>'), mb3 = mn.firstChild; mn.popover = 'manual'; $('#pop').append(mn); let mnOf = null, eat = false, hold = 0;
    const mnOff = () => { const was = mnOf; if (mn.matches(':popover-open')) mn.hidePopover(); mnOf = null; if (was) rest3(); };
    const mnOn = (b, x, y) => { if (b.disabled || picking) return; sel3(bars().indexOf(b)); roOff(); mnOf = b; mb3.disabled = false; mb3.textContent = 'Delete'; mn.showPopover(); const w = mn.offsetWidth, h = mn.offsetHeight;
      mn.style.left = Math.max(8, Math.min(innerWidth - 8 - w, x)) + 'px'; mn.style.top = (y + h > innerHeight - 8 ? y - h : y) + 'px'; if (!still) mn.animate([{ opacity: 0 }, { opacity: 1 }], 110); };
    mb3.onclick = () => del3(mnOf);
    // The raid that is open now is grey and cannot be picked again
    const open3 = r => !body3.classList.contains('start') && r.code === sel.value;
    const sel3 = n => { if (bars()[n]?.disabled) n = -1; on3 = n; bars().forEach((b, i) => { b.classList.toggle('on', i === n); b.setAttribute('aria-selected', i === n); }); if (n < 0) return q.removeAttribute('aria-activedescendant'); q.setAttribute('aria-activedescendant', 'im' + n); ros3(bars()[n]); };
    // The mouse only lights the bar it is on. Not while the bar's own menu or list of raiders is open.
    const rest3 = e => { if (mouse3 && e?.pointerType !== 'touch' && !mnOf && !roOf) sel3(bars().findIndex(b => b.parentNode.matches(':hover'))); };
    const draw = same => { const t = flat(q.value), w = t.split(/\s+/).filter(Boolean); let month = '', no = 0;
      const hit = rows.filter(r => { const n = (r.names || []).map(flat); return w.every(x => r.meta.includes(x) || n.some(y => y.includes(x))); });
      hits = hit; const html = hit.map(r => { const m = r.at.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), head = m === month ? '' : `<h3>${m}</h3>`; month = m;
        const all3 = Math.max(r.in.reduce((n, z) => n + z.of, 0), r.kills);
        return `${head}<div class="im3" role="presentation"><button type="button" class="bar3 ${PICS[r.in[0].zone] || ''}"${open3(r) ? ' disabled' : ''} role="option" tabindex="-1" id="im${no++}" data-code="${X(r.code)}"><span class="ck3"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.500 8.500 3 3 6-7"/></svg></span><span class="d3">${when(r.at)}</span><span class="n3">${r.in.map((z, i) => `<span>${i ? '+ ' : ''}${X(z.zone)}</span>`).join('')}<small class="s3">${all3 && r.kills >= all3 ? 'Full clear' : `${r.kills}/${all3} ${all3 === 1 ? 'boss' : 'bosses'}`}</small></span><span class="cp3">${COPY}<span>Copy</span></span><span class="ppl" aria-label="${r.players} raiders"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5" r="2.900"/><path d="M2.500 14c.3-3.300 2.500-5 5.500-5s5.200 1.700 5.500 5z"/></svg>${r.players}</span><span class="w3">${warn3(r.code)}</span><span class="u3">${from3(r)}</span>${raidPics(r)}</button></div>`; }).join('') || '<p>No import matches that.</p>';
      if (html !== shown) { roOff(); mnOff(); box3.innerHTML = shown = html; sel3(q.value.trim() ? bars().findIndex(b => !b.disabled) : -1); box3.scrollTop = 0; if (same === true); else if (opened) show3(box3, { opacity: .35 }, 200, 0); else [...box3.children].slice(0, 14).forEach((e, i) => show3(e, { opacity: 0, translate: '90px 0' }, 380, 60 + i * 28)); opened = true; } mark3(); };
    // A deleted log can be read again from its link.
    async function del3(b) {
      if (!b || mb3.disabled) return; const n = bars().indexOf(b); mb3.disabled = true;
      if (!await wipe3([hits[n]], mnOff)) { mb3.disabled = false; mb3.textContent = 'Could not delete'; return; }
      if (q.isConnected) { if (hits.length) sel3(Math.min(n, hits.length - 1)); q.focus(); }
    }
    // Deletes the logs of these rows. Rows that are gone fade and close up together. Answers false if one could not be deleted.
    async function wipe3(l, then) {
      const done = []; let ok = true; for (const r of l) try { await BOT.remove(r.codes); done.push(r); } catch { ok = false; }
      if (!done.length) return ok; then?.();
      if (!still) await Promise.race([new Promise(ok => setTimeout(ok, 500)), Promise.all(done.map(r => bars()[hits.indexOf(r)]?.closest('.im3')).filter(Boolean).map(im => { im.style.overflow = 'hidden'; return im.animate([{ height: im.offsetHeight + 'px', opacity: 1, translate: '0 0' }, { height: im.offsetHeight + 'px', opacity: 0, translate: '90px 0', offset: .55 }, { height: 0, opacity: 0, translate: '90px 0' }], { duration: 340, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {}); }))]);
      for (const r of done) rows.splice(rows.indexOf(r), 1); list3(); if (!rows.length) { $('#pop .x').click(); return ok; }
      if (q.isConnected) { const top = box3.scrollTop; draw(true); box3.scrollTop = top; }
      return ok;
    }
    q.oninput = draw; draw(); q.focus();
    WEB?.origins((code, x) => { const r = rows.find(r => r.codes.includes(code)); if (!r || r.guild) return; Object.assign(r, { by: x.by || r.by, guild: x.guild }); r.meta += ' ' + flat(`${x.guild?.[0] || ''} ${r.by || ''}`); const u = bars().find(b => b.dataset.code === r.code)?.querySelector('.u3'); if (u) { u.innerHTML = from3(r); show3(u, { opacity: 0 }, 300, 0); } }).catch(() => {});
    count3(rows.map(r => r.code), () => { for (const b of bars()) { const w = b.querySelector('.w3'); if (!w.firstChild && (w.innerHTML = warn3(b.dataset.code))) show3(w, { opacity: 0 }, 300, 0); } });
    // No bar is picked until the mouse or a key does it. The mouse and the arrow keys move it, a click or Enter opens it.
    q.onkeydown = e => { if (mnOf) { e.preventDefault(); return e.key === 'Enter' || e.key === 'Delete' ? del3(mnOf) : mnOff(); }
      const k = { ArrowDown: 1, ArrowUp: -1, PageDown: 6, PageUp: -6 }[e.key], b = bars(); if (k && b.length) { e.preventDefault(); let to = Math.abs(k) > 1 ? Math.max(0, Math.min(b.length - 1, Math.max(on3, 0) + k)) : on3 < 0 ? (k > 0 ? 0 : b.length - 1) : (on3 + k + b.length) % b.length; if (b[to].disabled) to = Math.abs(k) > 1 ? (to ? to - 1 : 1) : (to + k + b.length) % b.length; if (!b[to] || b[to].disabled) return; sel3(to); keys = Date.now(); mouse3 = false; box3.scrollTo({ top: b[to].offsetTop - (box3.clientHeight - b[to].offsetHeight) / 2, behavior: still ? 'auto' : 'smooth' }); } if (e.key === 'Enter') { e.preventDefault(); b[on3]?.click(); } if (e.key === 'Delete' && q.selectionStart === q.value.length && b[on3]) { e.preventDefault(); const a = b[on3].getBoundingClientRect(); mnOn(b[on3], a.left + 90, a.bottom - 8); } };
    box3.addEventListener('scroll', () => { roOff(); mnOff(); }); $('#pop').onpointerdown = e => { eat = false; if (mnOf && !e.target.closest('.mn3')) { mnOff(); eat = true; } if (!e.target.closest('.ro4,.ppl')) roOff(); };
    // A click that closes the menu does nothing else
    $('#pop').addEventListener('click', e => { if (eat && e.target.closest('.sl3')) { e.preventDefault(); e.stopPropagation(); } eat = false; }, true);
    box3.oncontextmenu = e => { const b = e.target.closest('.im3')?.firstChild; clearTimeout(hold); if (!b) return; e.preventDefault(); if (mnOf !== b) mnOn(b, e.clientX, e.clientY); };
    box3.addEventListener('pointerdown', e => { clearTimeout(hold); const b = e.target.closest('.im3')?.firstChild; if (b && e.pointerType === 'touch') hold = setTimeout(() => { if (picking) return; mnOn(b, e.clientX, e.clientY); eat = true; }, 550); });
    for (const t of ['pointerup', 'pointercancel']) box3.addEventListener(t, () => clearTimeout(hold));
    box3.onpointermove = e => { if (e.pointerType !== 'touch') { const p = e.target.closest('.ppl'); if (p) roOn(p); else if (roOf) roOff(); } const b = e.target.closest('.im3')?.firstChild; if (!mnOf && Date.now() - keys > 400) { mouse3 = true; if (b || !roOf) sel3(bars().indexOf(b)); } };
    box3.onpointerdown = e => { if (e.target.closest('button')) e.preventDefault(); };
    box3.onpointerleave = e => { roLeave(e); rest3(e); };
    box3.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (picking) { if (busy3) return; const c = b.dataset.code; ticks.delete(c) || ticks.add(c); return mark3(); } const c3 = e.target.closest('.cp3'); if (c3) return copy3(b.dataset.code, c3, c3.querySelector('span'), $('#pop')); if (e.target.closest('.ppl')) { sel3(bars().indexOf(b)); return roOn(e.target.closest('.ppl')); } const d = $('#pop'), code = b.dataset.code; if (body3.classList.contains('start') || code !== sel.value) d.addEventListener('close', () => { asked = true; BOT.open(code); }, { once: true }); d.querySelector('.x').click(); };
  }
  const oth3 = document.createElement('button'); oth3.type = 'button'; oth3.className = 'btn oth3'; oth3.textContent = 'Your other imports'; oth3.hidden = true; oth3.setAttribute('aria-haspopup', 'dialog'); oth3.onclick = saved3; act.prepend(oth3);
  async function list3() {
    const n = every(await BOT.imports()).length; oth3.hidden = n < 2;
    old.innerHTML = n ? `<button type="button" aria-haspopup="dialog"><span class="t3">Your other imports</span><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></button>` : '';
  }
  BOT.past = saved3; BOT.count = list3;
  old.onclick = e => { if (e.target.closest('button')) saved3(); };
  addEventListener('opening', () => asked = true); addEventListener('submit', () => asked = true, true); addEventListener('paste', () => asked = true, true); addEventListener('input', () => asked = true, true); addEventListener('click', e => { if (e.target.closest?.('#pop,#hits')) asked = true; }, true);
  addEventListener('raids', () => { if (asked && body3.classList.contains('start')) settle(); asked = false; setTimeout(list3, 400); });
  list3();
}
draw();
// The music switch: button, volume slider, fades and loop.
const M = { on: false, loading: false, ctx: null, gain: null, src: null, buf: null }, VOL = 'slackbot.musicVol', loud = t => .6 * (t / 100) ** 2;
let vol = 6; try { const t = localStorage.getItem(VOL); if (t != null) vol = Number(t); } catch {}
const ramp = (to, s) => { if (!M.ctx || !M.gain) return; const t = M.ctx.currentTime, g = M.gain.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + s); };
const SPK = '<path d="M2 6h2.5L8 3v10L4.5 10H2z" fill="currentColor"/>';
const mw = el('music-wrap', `<button type="button" class="music" aria-pressed="false" aria-label="Music" title="Play music"><svg viewBox="0 0 20 20" aria-hidden="true"><g transform="translate(-.9 .5)"><path d="M8 14.5V4.2l8-1.7v10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="5.8" cy="14.6" rx="2.4" ry="1.9" fill="currentColor"/><ellipse cx="13.8" cy="12.6" rx="2.4" ry="1.9" fill="currentColor"/></g><path class="slash" d="M2.75 2.75 17.25 17.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>`), mb = mw.firstChild;
const mark2 = () => { mb.classList.toggle('on', M.on); mb.setAttribute('aria-pressed', M.on); mb.title = M.on ? 'Turn the music off' : 'Play music'; };
mb.onclick = async () => {
  if (M.on) { M.on = false; try { ramp(0, .4); setTimeout(() => { M.on || M.ctx?.suspend(); }, 450); } catch {} }
  else { M.on = true; mark2();
    try {
      if (!M.ctx) { try { M.ctx = new AudioContext({ sampleRate: 48e3 }); } catch { M.ctx = new AudioContext(); } M.gain = M.ctx.createGain(); M.gain.gain.value = 0; M.gain.connect(M.ctx.destination); }
      await M.ctx.resume();
      if (!M.buf && !M.loading) { M.loading = true; M.buf = await M.ctx.decodeAudioData(await (await fetch('audio/loop.wav')).arrayBuffer()); M.loading = false; }
      if (!M.src && M.buf) { M.src = M.ctx.createBufferSource(); M.src.buffer = M.buf; M.src.loop = true; M.src.connect(M.gain); M.src.start(); }
      if (M.on) ramp(loud(vol), .6);
    } catch { M.on = false; M.loading = false; } }
  mark2();
};
let shutPop = 0, pop = null;
mw.onpointerenter = () => { clearTimeout(shutPop); if (pop) return;
  pop = el('music-pop', `<svg viewBox="0 0 16 16" aria-hidden="true">${SPK}</svg><input type="range" min="2" max="100" value="${vol}" aria-label="Volume"><svg viewBox="0 0 16 16" aria-hidden="true">${SPK}<path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6.5 6.5 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`);
  pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', 'Volume'); mw.append(pop);
  pop.querySelector('input').oninput = e => { vol = +e.target.value; try { localStorage.setItem(VOL, String(vol)); } catch {} if (M.on) ramp(loud(vol), .08); }; };
mw.onpointerleave = () => { clearTimeout(shutPop); shutPop = setTimeout(() => { pop?.remove(); pop = null; }, 250); };
mw.addEventListener('focusin', mw.onpointerenter); mw.addEventListener('focusout', mw.onpointerleave);

// Who made it and the small print, top right on every screen
{
  // Put the address of the donation page here. While it is empty, the link is left out.
  const DONATE = 'https://ko-fi.com/jony0133', donate = DONATE;
  document.body.classList.toggle('don', !!donate);
  const by = el('by3', '<div class="who3"><button type="button" class="nm3" aria-describedby="dc3">by jony0133 <span class="em3">(^^)/</span></button><div class="dc3" id="dc3"><button type="button" aria-label="Copy the Discord name jony_0133"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#5865f2"/><path transform="translate(6.200 6.300) scale(1.150)" fill="#fff" d="M20.317 4.370a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.445.865-.608 1.250-1.845-.276-3.680-.276-5.487 0-.164-.393-.406-.874-.618-1.250a.077.077 0 0 0-.079-.037 19.736 19.736 0 0 0-4.885 1.515.070.070 0 0 0-.032.028C.533 9.046-.319 13.580.099 18.058a.082.082 0 0 0 .031.056c2.053 1.508 4.041 2.423 5.993 3.029a.078.078 0 0 0 .084-.028c.462-.630.873-1.295 1.226-1.994a.076.076 0 0 0-.042-.106c-.653-.248-1.274-.550-1.872-.892a.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.011c3.928 1.793 8.180 1.793 12.061 0a.074.074 0 0 1 .079.010c.120.099.246.198.373.292a.077.077 0 0 1-.007.128 12.299 12.299 0 0 1-1.873.891.077.077 0 0 0-.041.107c.360.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029c1.961-.607 3.950-1.522 6.002-3.029a.077.077 0 0 0 .031-.055c.500-5.177-.838-9.674-3.549-13.660a.061.061 0 0 0-.031-.029zM8.020 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.419 0 1.333-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.419 0 1.333-.946 2.419-2.157 2.419z"/></svg><b>jony_0133</b><span role="status">Copy</span></button></div></div>' + (donate ? `<a class="dn3" href="${X(donate)}" target="_blank" rel="noopener noreferrer" title="Donate, opens in a new tab">Buy me a flask</a>` : '') + (WEB ? '<button title="Signed in with WarcraftLogs" type="button" class="so3"><img src="https://assets.rpglogs.com/img/warcraft/favicon.png" alt="" width="16" height="16">Sign out</button>' : '') + '<button type="button" class="tm3" aria-haspopup="dialog">Terms</button>');
  if (WEB) { const so = by.querySelector('.so3'), see = () => so.hidden = !WEB.signedIn(); see(); WEB.back.then(see); addEventListener('raids', see); so.onclick = () => { WEB.signOut(); see(); }; }
  by.prepend(mw); hero3.append(by);
  const cp = by.querySelector('.dc3 button'), cs = cp.querySelector('span'); let ct = 0;
  const copyTag = async () => {
    let ok = true; try { await navigator.clipboard.writeText('jony_0133'); } catch { const t = document.createElement('textarea'); t.value = 'jony_0133'; t.style.cssText = 'position:fixed;opacity:0'; by.append(t); t.select(); ok = document.execCommand('copy'); t.remove(); }
    if (!ok) getSelection().selectAllChildren(cp.querySelector('b'));
    cs.textContent = ok ? 'Copied' : 'Press Ctrl+C'; cp.classList.toggle('ok', ok); clearTimeout(ct); ct = setTimeout(() => { cs.textContent = 'Copy'; cp.classList.remove('ok'); }, 1600);
  };
  cp.onclick = copyTag; by.querySelector('.nm3').onclick = copyTag;
  by.querySelector('.tm3').onclick = () => quest('Terms of use', `<div class="tos"><p>Slack Checker is a free fan project made by jony0133. It reads a public raid log and shows who used consumables and enchants. By using it you accept the terms below. If you do not accept them, do not use it.${donate ? ' Donations are voluntary. They go to jony0133, not to Blizzard or WarcraftLogs, and they do not buy or unlock anything.' : ''}</p>
  <h3>1. Not affiliated with Blizzard</h3><p>Slack Checker is not made, endorsed, sponsored or approved by Blizzard Entertainment, Inc. or Microsoft, and is not connected to them in any way. World of Warcraft, Warcraft and Blizzard Entertainment are trademarks or registered trademarks of Blizzard Entertainment, Inc. in the U.S. and other countries. Game names, item names, icons and boss pictures belong to Blizzard Entertainment and are used only to identify what the log contains.</p>
  <h3>2. Not affiliated with anyone else either</h3><p>Slack Checker is not affiliated with or endorsed by WarcraftLogs, RPGLogs, Archon, Wowhead or Discord. It also has nothing to do with Slack Technologies, Salesforce, or the Slack app. “Slack” here means slacking in a raid. All other names and trademarks belong to their owners.</p>
  <h3>3. Where the data comes from</h3><p>Raid data comes from WarcraftLogs${WEB ? ', through its official API' + (WEB.server ? '' : ' and with your own WarcraftLogs sign-in') : LOCAL ? ', through its official API' : ', read from the report page in the browser of whoever scanned the log'}, and some item names come from Wowhead. Your use of their data is also covered by their own terms. Slack Checker does not change logs, and it cannot make a private log public. If a log is deleted or made private on WarcraftLogs, a copy opened earlier can still be saved where it was opened.</p>
  <h3>4. It can be wrong</h3><p>A log does not record everything. Something shown as missing was not seen in the log, which is not proof that it was not used. Counts, enchant ratings and “BIS” labels are opinions and estimates. Do not treat them as the only reason to remove, punish or publicly shame a player.</p>
  <h3>5. Your data</h3><p>There is no ${WEB ? 'Slack Checker account' : 'account'}, no advertising and no tracking. ${WEB ? (WEB.server ? 'Public logs are read through a small server of Slack Checker at Cloudflare. It gets the code of the log or guild, and keeps the answers of WarcraftLogs, with character names in them, for up to 3 days. Your IP address is used only to limit how much one visitor can read, and is not saved. If you sign in, for example for a private log, your browser reads the logs itself. ' : '') + 'You sign in on WarcraftLogs’ own site, so Slack Checker never sees your password. WarcraftLogs then gives this browser a key that can read logs, private ones you have access to included. The key and the raids you open stay in this browser. The key is sent to nobody but WarcraftLogs. It forgets the key after 30 days. The page is hosted by GitHub, item names come from Wowhead, pictures from WarcraftLogs’ image server and the font from Google. Like any website you visit, they can see your IP address. “Sign out” deletes the key. You can delete a raid by right-clicking it under “Your other imports”, or all of them by clearing this site’s data. You can also remove Slack Checker in your WarcraftLogs settings.' : LOCAL ? 'Logs you open are saved on the computer that runs Slack Checker, so they open faster next time. They contain character names, gear and what was used in the raid. If you enter a WarcraftLogs client ID and secret, they are saved on that computer and sent only to WarcraftLogs. You can delete a log by right-clicking it under “Your other imports”.' : 'Raids you add are kept in your own browser and are not sent to the author or to other visitors. They contain character names, gear and what was used in the raid. You can delete one by right-clicking it under “Your other imports”, or all of them by clearing this site’s data. The page is hosted on claude.ai, which has its own terms and privacy policy.'}</p>
  <h3>6. Fair use</h3><p>Do not use Slack Checker to harass anyone, to overload WarcraftLogs or get around its limits, to break Blizzard’s or WarcraftLogs’ rules, or to pass it off as an official product. Files you save and send to others are your responsibility.</p>
  <h3>7. No warranty</h3><p>Slack Checker is provided “as is” and “as available”, without warranties of any kind, express or implied, including accuracy, availability, merchantability, fitness for a particular purpose and non-infringement.</p>
  <h3>8. Limitation of liability</h3><p>As far as the law allows, the author is not liable for any direct, indirect, incidental or consequential loss that comes from using Slack Checker or from not being able to use it. That includes lost data, lost loot, lost raid spots and guild drama. Nothing here limits rights that cannot be limited by law.</p>
  <h3>9. Changes</h3><p>Slack Checker and these terms can change or disappear at any time without notice. If you keep using it after a change, the new terms apply. If one part of these terms turns out to be invalid, the rest still applies.</p>
  <p class="n">Last updated 23 December 2026</p></div>`);
}
document.documentElement.classList.remove('wait');
})();
