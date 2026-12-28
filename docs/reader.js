// Turns the events of a report into one raid: gear, buffs and item uses per raider.
// Item uses worth keeping, by name, icon or spell id.
const NAME = /Potion|Elixir|Flask|Dynamite|Grenade|\bBomb\b|Sapper|Holy Water|First Aid|Healthstone|Whipper|Night Dragon|Lily Root|(Demonic|Dark) Rune|(Mighty|Great) Rage|Replenish Mana|Restore (Mana|Energy)|Invulnerability|Free Action|Stoneshield|Anti-Venom|Juju|Zanza|Dreamless|SAF-T|EZ-Thro|Petrification|(Mana|Wizard|Shadow|Frost) Oil|Well Fed/i;
const ICON = /^(temp|inv_potion|inv_alchemy|inv_misc_potion|trade_alchemy)/;
const PROT = [7233, 7239, 7242, 7245, 7254, 17543, 17544, 17545, 17546, 17548, 17549];
const IDS = new Set([17627, 17628, 17629, ...PROT, 700, 2379, 6617, 11350, 11359, 11364, 17550, 25804, 26677, 10667, 10668, 10669, 10692, 10693]);
const FLASK = new Set([17626, 17627, 17628, 17629, 1293740, 1293741, 1293742, 1293743]);
const BLASTED = new Set([10667, 10668, 10669, 10692, 10693]);
const SKIP = /^(Conjure|Create|Improved|Noggenfogger)/;
const item = a => IDS.has(a.guid) || (!SKIP.test(a.name) && (NAME.test(a.name) || ICON.test(a.abilityIcon || '')));
// Short item buffs: how long they last, in seconds. Used to spot uses made before the fight.
const lasts = a => PROT.includes(a.guid) ? 120 : ({ 2379: 15, 11350: 15, 11359: 30, 11364: 180, 3169: 6, 4941: 90, 6615: 30, 11406: 300, 17528: 20, 17540: 120, 24364: 5, 1251931: 30, 1251932: 30, 1251940: 30, 1252559: 300 })[a.guid] ||
  (/(Frenzy|Spellblasting) Potion$/.test(a.name) ? 30 : /^(Mighty |Great )?Rage$/.test(a.name) ? 20 : /^Potion of .*(Slaying|Purging)$/.test(a.name) ? 300 :
    ({ Invulnerability: 6, 'Free Action': 30, 'Living Free Action': 5, 'Greater Stoneshield': 120, Stoneshield: 90, Petrification: 60 })[a.name]);
const BLAST = /Dynamite|Grenade|\bBomb\b|Sapper|Holy Water/i;
export const isItem = item;

// `get(url)` answers with the fights, or with the events of one fight. S counts how far it is.
export async function reader(code, get, S) {
  const rep = await get(`/reports/fights-and-participants/${code}/0`, true);
  const people = rep.friendlies.filter(p => p.type !== 'NPC' && p.type !== 'Pet' && p.type !== 'Unknown');
  const P = Object.fromEntries(people.map(p => [p.id, { id: p.id, name: p.name, cls: p.type, spec: {}, sets: [], pull: {}, uses: [] }]));
  const ab = {}, items = {}, ench = {}, combat = [], buff = {};
  const fights = rep.fights.filter(f => f.end_time - f.start_time >= 500);
  const bosses = fights.filter(f => f.boss > 0);
  S.of = (fights.length + bosses.length) / .9; S.step = 'events';

  for (const f of fights) {
    const { events } = await get(`/reports/replaysegment/${code}/${f.boss}/${f.start_time}/${f.end_time}`, true);
    const sec = t => Math.round((t - f.start_time) / 100) / 10;
    const seen = new Set();
    for (const e of events) {
      const p = P[e.sourceID];
      if (e.type === 'combatantinfo' && p && f.boss > 0) {
        const set = e.gear.map(g => g.id ? [g.id, g.permanentEnchant || 0] : 0), key = JSON.stringify(set);
        let i = p.sets.findIndex(s => JSON.stringify(s) === key);
        if (i < 0) i = p.sets.push(set) - 1;
        for (const g of e.gear) if (g.id) items[g.id] ??= ['', g.quality, g.itemLevel, (g.icon || '').replace('.jpg', '')];
        p.pull[f.id] = [i, e.gear[15]?.temporaryEnchant || 0, e.gear[16]?.temporaryEnchant || 0, [...new Set(e.auras.map(a => a.ability))]];
        for (const a of e.auras) ab[a.ability] ??= [a.name || '', (a.icon || '').replace('.jpg', '')];
        combat.push(e);
        // a short potion buff that is already up when the boss is pulled
        for (const x of e.auras) {
          const a = { guid: x.ability, name: ab[x.ability][0] }, d = lasts(a), k = p.id + ':' + a.guid;
          if (!d || seen.has(k)) continue;
          seen.add(k);
          if (buff[k] && f.start_time <= buff[k] + d * 1000 + 2000) continue;
          p.uses.push([a.guid, f.id, 0, 1, 0, 0, null]);
          buff[k] = f.start_time;
        }
        continue;
      }
      const a = e.ability;
      if (!a) continue;
      if (ab[a.guid] && !ab[a.guid][0]) ab[a.guid][0] = a.name;
      // buffs from item potions sit on the player who drank them
      const who = /buff$/.test(e.type) ? P[e.targetID] : p;
      if (!who || !item(a)) {
        if (p && e.type === 'damage' && !e.targetIsFriendly && a.guid === 11351) {
          const u = p.uses.findLast(u => u[0] === 11350 && u[1] === f.id);
          if (u) { u[4]++; u[5] += e.amount || 0; }
        }
        continue;
      }
      const d = lasts(a), k = who.id + ':' + a.guid;
      ab[a.guid] = [a.name, (a.abilityIcon || '').replace('.jpg', '')];
      if (d && /^(applybuff|refreshbuff|removebuff|absorbed)$/.test(e.type)) {
        const b = buff[k];
        if (!seen.has(k) && e.type !== 'applybuff') {
          const carried = b && e.timestamp <= b + d * 1000 + 2000;
          if (!carried) {
            // latest it can have been used is the pull; earliest is one full duration before now
            who.uses.push([a.guid, f.id, 0, 1, 0, 0, Math.max(0, Math.round((d * 1000 - (e.timestamp - f.start_time)) / 100) / 10)]);
            buff[k] = f.start_time;
          }
        }
        seen.add(k);
        if (e.type === 'applybuff' || e.type === 'refreshbuff') buff[k] = e.timestamp;
      }
      // A flask lasts 2 hours and stays through death. One that starts or runs out in any fight, trash too, tells when it was up.
      if (FLASK.has(a.guid) && /^(applybuff|refreshbuff|removebuff)$/.test(e.type)) {
        const t = e.timestamp, h = 7200000;
        (who.flask ??= []).push(e.type === 'removebuff' ? [a.guid, t - h, t] : [a.guid, t, t + h]);
      }
      // Blasted Lands buffs drop on death and are limited per raid, so every start (1) and end (0) is kept.
      if (BLASTED.has(a.guid) && /^(applybuff|refreshbuff|removebuff)$/.test(e.type)) (who.blast ??= []).push([a.guid, e.timestamp, e.type === 'removebuff' ? 0 : 1, f.id]);
      // Pull snapshots leave out some long buffs (Greater Mageblood, Flask of Natural Precision and others),
      // so a buff that is applied or wears off during a boss fight is kept as proof that it was up.
      if (!d && /^(applybuff|refreshbuff|removebuff)$/.test(e.type) && who.pull[f.id]) {
        const proof = who.pull[f.id][4] ??= [];
        if (!proof.includes(a.guid)) proof.push(a.guid);
      }
      if (e.type === 'cast') { who.uses.push([a.guid, f.id, sec(e.timestamp), 0, 0, 0]); continue; }
      if (!/^(damage|heal|absorbed|resourcechange)$/.test(e.type)) continue;
      const u = who.uses.findLast(u => u[0] === a.guid);
      if (!u) continue;
      const gain = e.type === 'resourcechange' ? e.resourceChange || 0 : e.amount || 0;
      if (e.type === 'damage') {
        if (!BLAST.test(a.name) || e.targetIsFriendly || u[1] !== f.id || sec(e.timestamp) - u[2] > 4) continue;
        if (gain + (e.absorbed || 0) > 0) { u[4]++; u[5] += gain; }
      } else u[5] += gain;
    }
    S.done++;
  }

  // The buff list of a pull sometimes leaves a Blasted Lands buff out, but the raider's stats still hold it: 25 agility (Scorpok) or strength (R.O.I.D.S.),
  // up to 32 for a hunter's agility. A pull counts when another one in the same gear, with the same buffs for that stat, is lower by exactly that.
  // An elixir that gives the same 25 has to be in the list, so it cannot be mistaken for it. Checked on six raids: it found two raiders, both right.
  const STAT = { 10669: ['agility', [17538, 11334]], 10667: ['strength', [16323, 11405]] }, BASE = ['strength', 'agility', 'stamina', 'intellect', 'spirit'], HR = 3600e3;
  for (const p of Object.values(P)) {
    p.quiet = [];
    const own = combat.filter(e => e.sourceID === p.id && p.pull[e.fight]).sort((a, b) => a.timestamp - b.timestamp);
    for (const b in STAT) {
      const [s, same] = STAT[b], max = p.cls === 'Hunter' && s === 'agility' ? 32 : 27;
      const l = own.map(e => {
        const on = new Set(e.auras.map(a => a.ability)), k = on.has(20217) || on.has(25898) ? 1.1 : 1; // Blessing of Kings: all stats +10%
        const other = same.filter(x => on.has(x)), food = e.auras.map(a => (a.name || '').replace(/ \(.*/, '')).filter(n => /of the Wild|Well Fed$/.test(n)).sort();
        return { f: e.fight, t: e.timestamp, n: e[s] / k, all: BASE.map(x => e[x] / k), up: on.has(+b), other: other.length, key: JSON.stringify([e.gear.map(g => [g.id, g.permanentEnchant || 0]), other, food]) };
      });
      // All stats higher at once is a blessing, not an item
      const above = (x, r) => x !== r && x.key === r.key && x.n - r.n >= 23.5 && x.n - r.n <= max && !x.all.every((v, i) => v > r.all[i] * 1.07);
      const got = l.filter(x => !x.up && x.other && l.some(r => !r.up && above(x, r))), low = l.filter(x => !x.up && x.other && l.some(y => above(y, x)));
      for (const x of got) x.up = true;
      // A pull in between that says nothing either way belongs to the same item
      const ends = (p.blast || []).filter(x => x[0] === +b && !x[2]).map(x => x[1]), up = l.filter(x => x.up);
      for (let i = 1; i < up.length; i++) {
        const [a, z] = [up[i - 1], up[i]], mid = l.slice(l.indexOf(a) + 1, l.indexOf(z));
        if (mid.length && z.t - a.t < HR && !mid.some(x => low.includes(x)) && !ends.some(t => t > a.t && t < z.t)) got.push(...mid);
      }
      for (const x of got) p.quiet.push([+b, x.f]);
    }
  }

  // Flask of Natural Precision is never in the buff list of a pull, but it gives 30 stamina, like the other Natural flasks (those are listed).
  // So the raider's stamina shows it: a pull counts when stamina is 30 higher than on another pull in the same gear with the same buffs,
  // or the same as on a pull where the flask is known to be up. It lasts 2 hours and stays through death.
  const NATURAL = 1293742, RUM = { 25804: 15, 25722: 10, 25037: 5, 20875: 10 };
  for (const p of Object.values(P)) {
    const l = combat.filter(e => e.sourceID === p.id && p.pull[e.fight]).sort((a, b) => a.timestamp - b.timestamp).map(e => {
      const on = e.auras.map(a => a.ability), k = on.includes(20217) || on.includes(25898) ? 1.1 : 1, rum = on.map(x => RUM[x] || 0).reduce((a, b) => a + b, 0);
      return { f: e.fight, t: e.timestamp, n: e.stamina / k - rum, flask: on.some(x => FLASK.has(x)), key: JSON.stringify([e.gear.map(g => [g.id, g.permanentEnchant || 0]), e.auras.filter(a => /Fortitude|of the Wild|Well Fed$|Blood Pact|Stamina|Zanza|Lung Juice/.test(a.name || '')).map(a => a.ability).sort()]) };
    }), near = (a, b) => Math.abs(a - b) < 1.2, free = l.filter(x => !x.flask), known = (p.flask || []).filter(x => x[0] === NATURAL);
    let high = free.filter(x => l.some(y => y.key === x.key && near(x.n - y.n, 30))).map(x => x.n);
    high = high.filter(n => high.filter(m => near(m, n)).length > 1); // one pull alone can be something else
    // The last pull while it was known to be up
    for (const [, from, to] of known) { const x = free.findLast(x => x.t > from && x.t < to); if (x) high.push(x.n); }
    const low = x => high.some(n => near(n - 30, x.n)), up = free.filter(x => high.some(n => near(n, x.n)) && !low(x)), got = new Set(up);
    for (let i = 1; i < up.length; i++) { const mid = l.slice(l.indexOf(up[i - 1]) + 1, l.indexOf(up[i])); if (up[i].t - up[i - 1].t < 7200000 && !mid.some(x => x.flask || low(x))) mid.forEach(x => got.add(x)); }
    for (const x of l) if (got.has(x)) p.quiet.push([NATURAL, x.f]);
    for (const x of known) for (const y of l) if (low(y) && y.t > x[1] && y.t < x[2]) x[1] = y.t + 1; // it was used later than it could have been
  }
  return { P, ab, items, ench, fights, bosses };
}
