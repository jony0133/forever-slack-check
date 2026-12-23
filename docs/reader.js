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
  return { P, ab, items, ench, fights, bosses };
}
