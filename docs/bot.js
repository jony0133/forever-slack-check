// The look around the checker: start page, bar at the bottom, previous imports, music and terms. index.html draws the raid itself.
// It runs in four places. BOT.web is the web version, where visitors sign in to WarcraftLogs. BOT.local is the program on your own computer, which can search. The shared page adds raids with a bookmark. BOT.saved is a file with one raid.
(() => {
const $ = s => document.querySelector(s), LOCAL = BOT.local, FIELD = BOT.field, WEB = BOT.web, SAVED = BOT.saved, quest = BOT.quest;
let hero3;
const el = (c, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; return d; };
document.body.classList.add('b3'); if (!SAVED) document.title = 'Forever Slackers';

// The emoji, (^^), with the proportions it has as typed text.
const emoji = '<svg class="bot" viewBox="12 2 96 58" role="img" aria-label="(^^)"><g class="neon"><path d="M31 8C17 20 17 42 31 54M89 8C103 20 103 42 89 54"/><g class="look"><path class="eyes" d="M37 24 45.5 11.5 54 24M66 24 74.5 11.5 83 24"/></g></g></svg>';

const win = $('.win'), tt = $('.tt'), h1 = tt.querySelector('h1'), sub = $('#sub'), act = tt.querySelector('.act'), tabs = $('.tabs'), port = $('#port');
h1.innerHTML = 'Forever Slackers';
const X = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt() + ';');
// The raid is the headline. It is also the button of the raid picker. The select behind it only holds the choice.
const box = el('raids'), cards = el('cards'), sel = $('#raid'), pk = document.createElement('button'); pk.type = 'button'; pk.className = 'pk3'; pk.setAttribute('aria-haspopup', 'menu'); pk.setAttribute('aria-expanded', 'false'); pk.setAttribute('aria-label', 'Choose another raid');
box.append(cards, sel, pk); sub.classList.add('sr'); tt.append(sub);
const PICS = { 'Onyxia\'s Lair': 'zone-1001', 'Barrow Deeps': 'zone-3003', 'Hyjal Summit': 'zone-3002' };
const day3 = r => new Date(r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
// The raid's picture, and the same one large and soft behind the header
const face4 = r => { const z = PICS[r.zone.replace(/^The /, '')], pic = c => `<img class="${c}" src="${UI_ICONS[z]}" alt="">`; return z ? `<span class="rf3${z === 'zone-3003' ? ' dim' : ''}">${pic('rw3')}${pic('rz3')}</span>` : ''; };
const cross = '<svg viewBox="0 0 32 32" preserveAspectRatio="none" aria-hidden="true"><path d="M-1-1 33 33M33-1-1 33"/></svg>';
const pips = r => `<span class="pips">${r.bosses.map(([n, k, p, f]) => `<i class="${k ? 'k' : f ? 'f' : ''}" role="img" aria-label="${X(n)}, ${k ? 'killed' : f ? 'not killed' : 'not fought'}" data-name="${X(n)}">${UI_ICONS[p] ? `<img src="${UI_ICONS[p]}" alt="">` : ''}${k ? cross : ''}</i>`).join('')}</span>`, kills = r => r.bosses.filter(b => b[1]).length;
function draw() {
  const rs = BOT.raids; if (!rs) return; const many = rs.length > 1;
  box.classList.toggle('many', many); box.classList.toggle('can', !sel.hidden);
  cards.innerHTML = rs.map(r => `<div class="rd">${face4(r)}<div class="what"><strong>${X(r.zone)}<time>${day3(r)}</time></strong>${many ? `<small>${kills(r)} of ${r.bosses.length} bosses</small>` : `<span class="ln">${pips(r)}</span>`}</div></div>`).join('');
}
addEventListener('raids', () => { draw(); cards.animate([{ opacity: 0 }, { opacity: 1 }], 250); });
port.hidden = true; port.style.display = 'none';
const title = tt.querySelector('div');
{
  const d = el('dock'), body3 = document.body; d.append(tabs); $('#app').append(d); title.replaceWith(box); tt.append(act);
  const face = document.createElement('button'); face.type = 'button'; face.className = 'face3'; face.setAttribute('aria-hidden', 'true'); face.disabled = true; face.innerHTML = emoji;
  const hero = el('hero'), find = $(FIELD ? '#find' : '#add') || el('none'), old = el('old'); hero3 = hero; body3.append(hero); const line = el('line3', 'did bro even flask..?'); const does = el('does3', 'Checks enchants and consumables for the whole raid'), peak = document.createElement('span'); peak.className = 'peak3'; peak.setAttribute('aria-hidden', 'true');
  peak.innerHTML = [RULES.icons.enchants, RULES.icons.consumables].map(i => `<img src="${UI_ICONS[i]}" alt="">`).join(''); find.append(peak); hero.append(face, h1, line, find, does, old); body3.classList.add('start');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, ease = 'cubic-bezier(.55,0,.15,1)';
  const show3 = (e, from, ms, delay) => !still && e.animate([from, {}], { duration: ms, delay, easing: ease, fill: 'backwards' });
  // Leaves the raid. It stays under previous imports.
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
    list3(); hero.append(face, h1, line, find, does, old, $('.by3')); body3.classList.add('start'); scrollTo(0, 0); show3(h1, { opacity: 0 }, 600, 120); show3(find, { opacity: 0, transform: 'translateY(16px)' }, 450, 200); if (FIELD) $('#q').value = '';
    show3(does, { opacity: 0, transform: 'translateY(16px)' }, 450, 300); show3(old, { opacity: 0, transform: 'translateY(16px)' }, 450, 350); show3(line, { opacity: 0 }, 450, 350); WEB?.at(''); (FIELD ? $('#q') : find).focus({ preventScroll: true });
  }
  if (!SAVED) BOT.home = home;
  // A saved file has no start page. It opens on its raid.
  BOT.settle = () => { body3.classList.remove('start'); body3.append($('.by3')); hero.remove(); };
  // Raids that were opened before, newest first. The same raid uploaded twice is shown once.
  // One picture per raid in the log, the raid the log is named after first
  const raidPics = r => { const own = r.zone.replace(/^The /, ''), in3 = Object.keys(PICS).filter(z => z === own || (r.bosses || []).some(b => RULES.bossList[z].some(x => x[0] === b))).sort((a, b) => (b === own) - (a === own));
    return in3.length ? `<span class="zs3">${in3.map(z => `<img src="${UI_ICONS[PICS[z]]}" alt="${X(z)}"${in3.length > 1 ? ` data-tip="${X(X(z))}"` : ''}>`).join('')}</span>` : ''; };
  try { localStorage.removeItem('slack-bot-together'); } catch {} // from when several logs could be opened as one
  const when = d => `${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'short' })}`;
  // The start page has one button for everything opened before. It opens a window that can be searched.
  const flat = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  function every(all) {
    const once3 = []; for (const r of all) { const x = once3.find(x => x.zone === r.zone && Math.abs(x.date - r.date) < 18e5); x ? x.codes.push(r.code) : once3.push({ ...r, codes: [r.code] }); }
    return once3.map(r => { const d = new Date(r.date), zone = r.zone.replace(/^The /, '');
      return { ...r, zone, at: d, meta: flat([zone, r.by || '', r.code, d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })].join(' ')) }; });
  }
  // The raid picker: a menu under the headline with the same raids as Previous imports. Arrow keys, Enter and Esc work.
  const pm = el('pm3'); pm.popover = 'auto'; pm.setAttribute('role', 'menu'); pm.setAttribute('aria-label', 'Raids'); box.append(pm); let shutAt = 0;
  pm.addEventListener('beforetoggle', e => { const o = e.newState === 'open'; pk.setAttribute('aria-expanded', o); box.classList.toggle('open', o); if (!o) shutAt = Date.now(); });
  pk.onclick = async () => {
    if (Date.now() - shutAt < 250) return; const has = [...sel.options].map(o => o.value), rows = every((await BOT.imports()).filter(r => has.includes(r.code)));
    pm.innerHTML = rows.map(r => { const z = PICS[r.zone] || '', on = r.codes.includes(sel.value), n = Math.max(RULES.bossList[r.zone]?.length || 0, (r.bosses || []).length, r.kills);
      return `<button type="button" role="menuitemradio" aria-checked="${on}" class="${z}" data-code="${X(r.code)}"><span class="pi3">${z ? `<img src="${UI_ICONS[z]}" alt="">` : ''}</span><span class="pn3"><b>${X(r.zone)}</b><small>${r.kills}/${n} ${n === 1 ? 'boss' : 'bosses'}</small></span><time>${when(r.at)}</time></button>`; }).join('');
    pm.showPopover(); const a = box.getBoundingClientRect(), w = Math.min(innerWidth - 20, Math.max(330, Math.min(a.width, 420))); pm.style.width = w + 'px'; pm.style.left = Math.max(10, Math.min(innerWidth - 10 - w, a.left)) + 'px'; pm.style.top = a.bottom + 8 + 'px'; pm.style.maxHeight = Math.max(160, innerHeight - a.bottom - 24) + 'px';
    if (!still) pm.animate([{ opacity: 0, translate: '0 -8px' }, { opacity: 1, translate: '0 0' }], { duration: 180, easing: 'ease-out' });
    (pm.querySelector('[aria-checked=true]') || pm.firstChild)?.focus({ preventScroll: true });
  };
  pm.onclick = e => { const b = e.target.closest('button'); if (!b) return; pm.hidePopover(); if (b.getAttribute('aria-checked') === 'true') return; sel.value = b.dataset.code; sel.dispatchEvent(new Event('change')); };
  pm.onkeydown = e => { const l = [...pm.children], k = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); l[(l.indexOf(document.activeElement) + k + l.length) % l.length].focus(); } if (e.key === 'Tab') pm.hidePopover(); };
  addEventListener('resize', () => { if (pm.matches(':popover-open')) pm.hidePopover(); });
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
    quest('Previous imports', '<input type="text" class="sq3" placeholder="Raid, date, character or uploader" aria-label="Search previous imports" role="combobox" aria-expanded="true" aria-controls="sl3" autocomplete="off" spellcheck="false"><div class="sl3" id="sl3" role="listbox" aria-label="Previous imports"></div>');
    const q = $('#pop .sq3'), box3 = $('#pop .sl3'), bars = () => [...box3.querySelectorAll('.bar3')]; let hits = [], on3 = 0, keys = 0, opened = false;
    // The roster hangs under the raider count and stays there, so its names can be clicked. It is read when a log is picked, so it is there at once.
    const ro = el('ro4'); ro.popover = 'manual'; $('#pop').append(ro); let roT = 0, roOf = null, left = false;
    const ros3 = b => { const c = b?.dataset.code; return c && (rosters[c] ||= BOT.roster(c).catch(() => { delete rosters[c]; return ''; })); };
    const roOff = () => { clearTimeout(roT); roOf?.classList.remove('up'); roOf = null; if (ro.matches(':popover-open')) ro.hidePopover(); }, roLate = () => { clearTimeout(roT); roT = setTimeout(roOff, 260); };
    async function roOn(p) {
      clearTimeout(roT); if (roOf === p) return; roOff(); roOf = p; p.classList.add('up'); const b = p.closest('.bar3'), h = await ros3(b); if (roOf !== p || !h || !p.isConnected) return;
      ro.innerHTML = h; ro.showPopover(); const at = p.getBoundingClientRect(), bar = b.getBoundingClientRect(), row = b.parentElement.getBoundingClientRect(), end = row.left - (innerWidth > 520 ? 24 : 14); // the bar may still be sliding
      const w = ro.offsetWidth, hh = ro.offsetHeight, x = end + at.left - bar.left + at.width / 2 - w / 2, below = at.bottom + 7;
      ro.style.left = Math.max(8, Math.min(innerWidth - 8 - w, x)) + 'px'; ro.style.top = (below + hh <= innerHeight - 8 ? below : at.top - 7 - hh >= 8 ? at.top - 7 - hh : Math.max(8, innerHeight - 8 - hh)) + 'px';
      if (!still) ro.animate([{ opacity: 0 }, { opacity: 1 }], 140);
    }
    ro.onpointerenter = () => clearTimeout(roT); ro.onpointerleave = e => { if (e.pointerType !== 'touch') roLate(); };
    $('#pop').addEventListener('close', roOff, { once: true });
    // Right click on a log, or hold it with a finger: a menu with Delete. The Delete key opens it too, then Enter deletes.
    const mn = el('mn3', '<button type="button">Delete</button>'), mb3 = mn.firstChild; mn.popover = 'manual'; $('#pop').append(mn); let mnOf = null, eat = false, hold = 0;
    const mnOff = () => { if (mn.matches(':popover-open')) mn.hidePopover(); mnOf = null; };
    const mnOn = (b, x, y) => { sel3(bars().indexOf(b)); roOff(); mnOf = b; mb3.disabled = false; mb3.textContent = 'Delete'; mn.showPopover(); const w = mn.offsetWidth, h = mn.offsetHeight;
      mn.style.left = Math.max(8, Math.min(innerWidth - 8 - w, x)) + 'px'; mn.style.top = (y + h > innerHeight - 8 ? y - h : y) + 'px'; if (!still) mn.animate([{ opacity: 0 }, { opacity: 1 }], 110); };
    mb3.onclick = () => del3(mnOf);
    const sel3 = n => { on3 = n; bars().forEach((b, i) => { b.classList.toggle('on', i === n); b.setAttribute('aria-selected', i === n); }); q.setAttribute('aria-activedescendant', 'im' + n); ros3(bars()[n]); };
    const draw = same => { const t = flat(q.value), w = t.split(/\s+/).filter(Boolean); let month = '', no = 0;
      const hit = rows.filter(r => { const n = (r.names || []).map(flat); return w.every(x => r.meta.includes(x) || n.some(y => y.includes(x))); });
      hits = hit; const html = hit.map(r => { const m = r.at.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), head = m === month ? '' : `<h3>${m}</h3>`; month = m;
        const all3 = Math.max(RULES.bossList[r.zone]?.length || 0, (r.bosses || []).length, r.kills);
        return `${head}<div class="im3" role="presentation"><button type="button" class="bar3 ${PICS[r.zone.replace(/^The /, '')] || ''}" role="option" tabindex="-1" id="im${no++}" data-code="${X(r.code)}"><span class="d3">${when(r.at)}</span><span class="n3">${X(r.zone)}<small class="s3">${r.kills}/${all3} ${all3 === 1 ? 'boss' : 'bosses'}</small></span><span class="ppl" aria-label="${r.players} raiders"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5" r="2.900"/><path d="M2.500 14c.3-3.300 2.500-5 5.500-5s5.200 1.700 5.500 5z"/></svg>${r.players}</span><span class="w3">${warn3(r.code)}</span>${r.by ? `<span class="u3"><small>Uploader</small>${X(r.by)}</span>` : ''}${raidPics(r)}</button></div>`; }).join('') || '<p>No import matches that.</p>';
      if (html !== shown) { roOff(); mnOff(); box3.innerHTML = shown = html; sel3(0); box3.scrollTop = 0; if (same === true); else if (opened) show3(box3, { opacity: .35 }, 200, 0); else [...box3.children].slice(0, 14).forEach((e, i) => show3(e, { opacity: 0, translate: '90px 0' }, 380, 60 + i * 28)); opened = true; } };
    // A deleted log can be read again from its link.
    async function del3(b) {
      if (!b || mb3.disabled) return; const im = b.closest('.im3'), n = bars().indexOf(b), r = hits[n]; mb3.disabled = true;
      try { await BOT.remove(r.codes); } catch (e) { mb3.disabled = false; mb3.textContent = 'Could not delete'; return; }
      mnOff();
      if (!still) { im.style.overflow = 'hidden'; await Promise.race([new Promise(ok => setTimeout(ok, 500)), im.animate([{ height: im.offsetHeight + 'px', opacity: 1, translate: '0 0' }, { height: im.offsetHeight + 'px', opacity: 0, translate: '90px 0', offset: .55 }, { height: 0, opacity: 0, translate: '90px 0' }], { duration: 340, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {})]); }
      rows.splice(rows.indexOf(r), 1); list3(); if (!rows.length) return $('#pop .x').click();
      const top = box3.scrollTop; draw(true); box3.scrollTop = top; if (hits.length) sel3(Math.min(n, hits.length - 1)); q.focus();
    }
    q.oninput = draw; draw(); q.focus();
    count3(rows.map(r => r.code), () => { for (const b of bars()) { const w = b.querySelector('.w3'); if (!w.firstChild && (w.innerHTML = warn3(b.dataset.code))) show3(w, { opacity: 0 }, 300, 0); } });
    // One bar is always picked. The mouse and the arrow keys move it, a click or Enter opens it.
    q.onkeydown = e => { if (mnOf) { e.preventDefault(); return e.key === 'Enter' || e.key === 'Delete' ? del3(mnOf) : mnOff(); }
      const k = { ArrowDown: 1, ArrowUp: -1, PageDown: 6, PageUp: -6 }[e.key], b = bars(); if (k && b.length) { e.preventDefault(); const to = Math.abs(k) > 1 ? Math.max(0, Math.min(b.length - 1, on3 + k)) : (on3 + k + b.length) % b.length; sel3(to); keys = Date.now(); box3.scrollTo({ top: b[to].offsetTop - (box3.clientHeight - b[to].offsetHeight) / 2, behavior: still ? 'auto' : 'smooth' }); } if (e.key === 'Enter') { e.preventDefault(); b[on3]?.click(); } if (e.key === 'Delete' && q.selectionStart === q.value.length && b[on3]) { e.preventDefault(); const a = b[on3].getBoundingClientRect(); mnOn(b[on3], a.left + 90, a.bottom - 8); } };
    box3.addEventListener('scroll', () => { roOff(); mnOff(); }); $('#pop').onpointerdown = e => { eat = false; if (mnOf && !e.target.closest('.mn3')) { mnOff(); eat = true; } if (!e.target.closest('.ro4,.ppl')) roOff(); };
    // A click that closes the menu does nothing else
    $('#pop').addEventListener('click', e => { if (eat && e.target.closest('.sl3')) { e.preventDefault(); e.stopPropagation(); } eat = false; }, true);
    box3.oncontextmenu = e => { const b = e.target.closest('.im3')?.firstChild; clearTimeout(hold); if (!b) return; e.preventDefault(); if (mnOf !== b) mnOn(b, e.clientX, e.clientY); };
    box3.addEventListener('pointerdown', e => { clearTimeout(hold); const b = e.target.closest('.im3')?.firstChild; if (b && e.pointerType === 'touch') hold = setTimeout(() => { mnOn(b, e.clientX, e.clientY); eat = true; }, 550); });
    for (const t of ['pointerup', 'pointercancel']) box3.addEventListener(t, () => clearTimeout(hold));
    box3.onpointermove = e => { if (e.pointerType !== 'touch') { const p = e.target.closest('.ppl'); if (p) { roOn(p); left = false; } else if (roOf && !left) { left = true; roLate(); } } const b = e.target.closest('.im3')?.firstChild; if (b && !mnOf && Date.now() - keys > 400) sel3(bars().indexOf(b)); };
    box3.onpointerdown = e => { if (e.target.closest('button')) e.preventDefault(); };
    box3.onpointerleave = () => { if (roOf) roLate(); };
    box3.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (e.target.closest('.ppl')) { sel3(bars().indexOf(b)); return roOn(e.target.closest('.ppl')); } const d = $('#pop'), code = b.dataset.code; d.addEventListener('close', () => { asked = true; BOT.open(code); }, { once: true }); d.querySelector('.x').click(); };
  }
  async function list3() {
    const n = every(await BOT.imports()).length;
    old.innerHTML = n ? `<button type="button" aria-haspopup="dialog"><span class="t3">${n === 1 ? 'Previous import' : `Previous ${n} imports`}</span><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></button>` : '';
  }
  old.onclick = e => { if (e.target.closest('button')) saved3(); };
  addEventListener('opening', () => asked = true); addEventListener('submit', () => asked = true, true); addEventListener('paste', () => asked = true, true); addEventListener('input', () => asked = true, true); addEventListener('click', e => { if (e.target.closest?.('#pop,#hits')) asked = true; }, true);
  addEventListener('raids', () => { if (asked && body3.classList.contains('start')) settle(); asked = false; });
  if (!SAVED) list3();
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
if (!BOT.music) { mw.classList.add('none'); document.body.classList.add('quiet'); }

// Who made it and the small print, top right on every screen
{
  // Put the address of the donation page here. While it is empty, the link is left out.
  const DONATE = '', donate = DONATE;
  document.body.classList.toggle('don', !!donate);
  const by = el('by3', '<div class="who3"><button type="button" class="nm3" aria-describedby="dc3">by jony0133 <span class="em3">(^^)/</span></button><div class="dc3" id="dc3"><button type="button" aria-label="Copy the Discord name jony_0133"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#5865f2"/><path transform="translate(6.200 6.300) scale(1.150)" fill="#fff" d="M20.317 4.370a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.445.865-.608 1.250-1.845-.276-3.680-.276-5.487 0-.164-.393-.406-.874-.618-1.250a.077.077 0 0 0-.079-.037 19.736 19.736 0 0 0-4.885 1.515.070.070 0 0 0-.032.028C.533 9.046-.319 13.580.099 18.058a.082.082 0 0 0 .031.056c2.053 1.508 4.041 2.423 5.993 3.029a.078.078 0 0 0 .084-.028c.462-.630.873-1.295 1.226-1.994a.076.076 0 0 0-.042-.106c-.653-.248-1.274-.550-1.872-.892a.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.011c3.928 1.793 8.180 1.793 12.061 0a.074.074 0 0 1 .079.010c.120.099.246.198.373.292a.077.077 0 0 1-.007.128 12.299 12.299 0 0 1-1.873.891.077.077 0 0 0-.041.107c.360.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029c1.961-.607 3.950-1.522 6.002-3.029a.077.077 0 0 0 .031-.055c.500-5.177-.838-9.674-3.549-13.660a.061.061 0 0 0-.031-.029zM8.020 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.419 0 1.333-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.419 0 1.333-.946 2.419-2.157 2.419z"/></svg><b>jony_0133</b><span role="status">Copy</span></button></div></div>' + (donate ? `<a class="dn3" href="${X(donate)}" target="_blank" rel="noopener noreferrer" title="Donate, opens in a new tab">Buy me a flask</a>` : '') + (WEB ? '<button title="Signed in with WarcraftLogs" type="button" class="so3"><img src="https://assets.rpglogs.com/img/warcraft/favicon.png" alt="" width="16" height="16">Sign out</button>' : '') + '<button type="button" class="tm3" aria-haspopup="dialog">Terms</button>');
  if (WEB) { const so = by.querySelector('.so3'), see = () => so.hidden = !WEB.signedIn(); see(); WEB.back.then(see); addEventListener('raids', see); so.onclick = () => { WEB.signOut(); see(); }; }
  by.append(mw); hero3.append(by);
  if (SAVED) BOT.settle();
  const cp = by.querySelector('.dc3 button'), cs = cp.querySelector('span'); let ct = 0;
  const copyTag = async () => {
    let ok = true; try { await navigator.clipboard.writeText('jony_0133'); } catch { const t = document.createElement('textarea'); t.value = 'jony_0133'; t.style.cssText = 'position:fixed;opacity:0'; by.append(t); t.select(); ok = document.execCommand('copy'); t.remove(); }
    if (!ok) getSelection().selectAllChildren(cp.querySelector('b'));
    cs.textContent = ok ? 'Copied' : 'Press Ctrl+C'; cp.classList.toggle('ok', ok); clearTimeout(ct); ct = setTimeout(() => { cs.textContent = 'Copy'; cp.classList.remove('ok'); }, 1600);
  };
  cp.onclick = copyTag; by.querySelector('.nm3').onclick = copyTag;
  by.querySelector('.tm3').onclick = () => quest('Terms of use', `<div class="tos"><p>Forever Slackers is a free fan project made by jony0133. It reads a public raid log and shows who used consumables and enchants. By using it you accept the terms below. If you do not accept them, do not use it.${donate ? ' Donations are voluntary. They go to jony0133, not to Blizzard or WarcraftLogs, and they do not buy or unlock anything.' : ''}</p>
  <h3>1. Not affiliated with Blizzard</h3><p>Forever Slackers is not made, endorsed, sponsored or approved by Blizzard Entertainment, Inc. or Microsoft, and is not connected to them in any way. World of Warcraft, Warcraft and Blizzard Entertainment are trademarks or registered trademarks of Blizzard Entertainment, Inc. in the U.S. and other countries. Game names, item names, icons and boss pictures belong to Blizzard Entertainment and are used only to identify what the log contains.</p>
  <h3>2. Not affiliated with anyone else either</h3><p>Forever Slackers is not affiliated with or endorsed by WarcraftLogs, RPGLogs, Archon, Wowhead or Discord. All other names and trademarks belong to their owners.</p>
  <h3>3. Where the data comes from</h3><p>Raid data comes from WarcraftLogs${WEB ? ', through its official API and with your own WarcraftLogs sign-in' : LOCAL ? ', through its official API' : ', read from the report page in the browser of whoever scanned the log'}, and some item names come from Wowhead. Your use of their data is also covered by their own terms. Forever Slackers does not change logs, and it cannot make a private log public. If a log is deleted or made private on WarcraftLogs, a copy opened earlier can still be saved where it was opened.</p>
  <h3>4. It can be wrong</h3><p>A log does not record everything. Something shown as missing was not seen in the log, which is not proof that it was not used. Counts, enchant ratings and “BIS” labels are opinions and estimates. Do not treat them as the only reason to remove, punish or publicly shame a player.</p>
  <h3>5. Your data</h3><p>There is no ${WEB ? 'Forever Slackers account' : 'account'}, no advertising and no tracking. ${WEB ? 'You sign in on WarcraftLogs’ own site, so Forever Slackers never sees your password. WarcraftLogs then gives this browser a key that can read logs, private ones you have access to included. The key and the raids you open stay in this browser and are sent to nobody but WarcraftLogs. It forgets the key after 30 days. The page is hosted by GitHub, item names come from Wowhead, pictures from WarcraftLogs’ image server and the font from Google. Like any website you visit, they can see your IP address. “Sign out” deletes the key. You can delete a raid by right-clicking it under “Previous imports”, or all of them by clearing this site’s data. You can also remove Forever Slackers in your WarcraftLogs settings.' : LOCAL ? 'Logs you open are saved on the computer that runs Forever Slackers, so they open faster next time. They contain character names, gear and what was used in the raid. If you enter a WarcraftLogs client ID and secret, they are saved on that computer and sent only to WarcraftLogs. You can delete a log by right-clicking it under “Previous imports”.' : 'Raids you add are kept in your own browser and are not sent to the author or to other visitors. They contain character names, gear and what was used in the raid. You can delete one by right-clicking it under “Previous imports”, or all of them by clearing this site’s data. The page is hosted on claude.ai, which has its own terms and privacy policy.'}</p>
  <h3>6. Fair use</h3><p>Do not use Forever Slackers to harass anyone, to overload WarcraftLogs or get around its limits, to break Blizzard’s or WarcraftLogs’ rules, or to pass it off as an official product. Files you save and send to others are your responsibility.</p>
  <h3>7. No warranty</h3><p>Forever Slackers is provided “as is” and “as available”, without warranties of any kind, express or implied, including accuracy, availability, merchantability, fitness for a particular purpose and non-infringement.</p>
  <h3>8. Limitation of liability</h3><p>As far as the law allows, the author is not liable for any direct, indirect, incidental or consequential loss that comes from using Forever Slackers or from not being able to use it. That includes lost data, lost loot, lost raid spots and guild drama. Nothing here limits rights that cannot be limited by law.</p>
  <h3>9. Changes</h3><p>Forever Slackers and these terms can change or disappear at any time without notice. If you keep using it after a change, the new terms apply. If one part of these terms turns out to be invalid, the rest still applies.</p>
  <p class="n">Last updated 23 December 2026</p></div>`);
}
document.documentElement.classList.remove('wait');
})();
