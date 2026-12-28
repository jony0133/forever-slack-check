// The one place to edit what counts as "best". Changing this file never needs a new import.
//
// Enchants, per role and slot:  slot: [[best ids], [also fine ids]]
//   first list    fine, and named as "Best" next to a warning
//   second list   fine too, just not named
//   anything else that is a known enchant   -> warning, not the best
//   no enchant at all                       -> warning, missing
//   an id the game data does not know       -> fine, never a warning
// A raider who played two specs passes with an enchant that is fine for either of them.
// Weapons: two = two-hander, one = one-hander, offw = off-hand weapon, shield, held = off-hand frill.
// The number is the enchant id from the log (Wowhead: &ench=...). Names come from gamedata.js.
//
// Sources, December 2026: mmonerds.com per-spec lists (15 Dec), timesaver.gg per-spec table (2 Dec),
// and what the raiders of two Hyjal logs wear.
// Lesser Arcanum of Voracity with Stamina or Intellect (1507, 1509) counts as not the best.
// Warden's Signets (head) are in the game data, but no source for them is confirmed: see alwaysFine.
{
const caster = {
  head: [[2544], []], neck: [[8218], []], back: [[1888, 2621], [1889, 2622]],
  chest: [[8492], [1891, 1893]], wrist: [[7665], [1901]], hands: [[8492, 931], []],
  legs: [[2544], [8492]], feet: [[8492, 8737], [929, 851]],
  two: [[7662], [8211]], one: [[2504, 8217], [2568]], held: [[7661, 7659], [7660]], shield: [[7663, 1890], [1886]],
};
// The best chest enchant for a mage is 10 Intellect. The armor kit with spell power and All Stats +4 are also fine.
const mage = { ...caster, chest: [[1893], [8492, 1891]] };
const healer = {
  head: [[2544], []], neck: [[8219], []], back: [[1888], [2621, 1889, 2622]],
  chest: [[1891, 1893], [8492]], wrist: [[2566], [2565]], hands: [[931, 2617], [8492, 7646]],
  legs: [[2544], [8492]], feet: [[851, 8737], [8492, 929]],
  two: [[8212], [8216, 8217]], one: [[8216, 2505], [8217, 2567, 2568]], held: [[7661], [7660, 7659]], shield: [[7663, 1890], [1886]],
};
const strength = {
  head: [[2543], [1506, 1508]], neck: [[856], [904]], back: [[7667], []],
  chest: [[1891], [8491]], wrist: [[1885], []], hands: [[8207], [2563, 931]],
  legs: [[2543], [1506, 1508, 8491]], feet: [[1887, 8737], [8491]],
  two: [[1900], [1896, 2646, 8215]], one: [[1900], [2563, 2564]], offw: [[1900], [2563, 2564]], shield: [[7663], [1886, 1704]],
};
const agility = {
  head: [[1508, 2543], []], neck: [[904], [856]], back: [[7667], []],
  chest: [[1891], [8491]], wrist: [[7656], []], hands: [[8206], [2564, 931]],
  legs: [[1508, 2543], [8491]], feet: [[1887, 8737], []],
  two: [[1900], [1896, 2646]], one: [[1900], [1897, 2564]], offw: [[1900, 2564], [1897]],
};
const tank = {
  head: [[1503], [1506, 1508, 2543, 2544, 2545]], neck: [[925], [856, 904, 8218]], back: [[7667, 1889], [1888, 2622]],
  chest: [[8719, 1892], [1891, 8490, 8492, 8491]], wrist: [[1886, 8214], [1885, 7656, 7665]],
  hands: [[8207, 8719], [8490, 2563, 8206, 2613, 931, 7646]],
  legs: [[1503, 8719], [1506, 1508, 2543, 2544, 8490]], feet: [[1887, 8737], [8719, 929, 8490, 8491, 8492]],
  two: [[1900, 2646], [8721, 1896]], one: [[1900, 2564], [8721, 2563, 803, 36, 2504]], shield: [[7663], [1886, 1704, 463, 863]],
};
const mix = (a, b) => ({ ...a, ...b });
const hunter = mix(agility, { hands: [[8206, 931], [2564]], two: [[2646], [1900]], one: [[2564], [1900]], offw: [[2564], [1900]], ranged: [[8720], [664, 7657, 7944, 8057, 2523]] });
const feral = mix(agility, { neck: [[904], [856, 925]], chest: [[1891], [8491, 8719, 8490, 1892]], wrist: [[7656], [1885, 8214, 1886]], hands: [[8206], [2564, 2563, 8207, 931, 8719, 8490]], legs: [[1508, 2543], [1506, 8491, 8490, 8719]], head: [[1508, 2543], [1506, 1503]], feet: [[1887, 8737], [8491, 8490, 8719]], two: [[1900], [1896, 2646, 8721]], one: [[1900], [2564, 8721]], held: [[], [7661, 7659, 7660]] });

window.RULES = {
  updated: '2026-12-27',
  spec: {
    'Mage-Arcane': mix(mage, { hands: [[8492, 931, 7647], []] }),
    'Mage-Fire': mix(mage, { hands: [[8492, 931, 2616], []] }),
    'Mage-Frost': mix(mage, { hands: [[8492, 931, 2615], []] }),
    'Warlock-Affliction': mix(caster, { hands: [[8492, 931, 2614], []] }),
    'Warlock-Demonology': mix(caster, { hands: [[8492, 931, 2614], []] }),
    'Warlock-Destruction': mix(caster, { hands: [[8492, 931, 2614, 2616], []] }),
    'Priest-Shadow': mix(caster, { hands: [[8492, 931, 2614], []] }),
    'Druid-Balance': mix(caster, { hands: [[7647, 8213], [8492, 931]] }),
    'Shaman-Elemental': mix(caster, { hands: [[8213], [8492, 931]] }),
    'Priest-Holy': healer, 'Priest-Discipline': healer, 'Shaman-Restoration': healer,
    'Paladin-Holy': mix(healer, { one: [[8216, 8217, 2505], [2567, 2568]] }),
    'Druid-Restoration': mix(healer, { held: [[7660, 7661], [7659]] }),
    'Warrior-Fury': strength, 'Warrior-Arms': strength,
    'Shaman-Enhancement': mix(strength, { neck: [[856, 8218], [904]], wrist: [[1885], [7665]], hands: [[8207, 931], [2563]], two: [[1900], [7662, 1896]] }),
    'Paladin-Retribution': mix(strength, { head: [[2543], [2544, 1506]], legs: [[2543], [2544, 1506]], neck: [[8218], [856]], wrist: [[7665], [1885]], hands: [[8207, 7646], [2563, 931]], feet: [[1887, 8737], [8492]], two: [[1900], [7662]] }),
    'Rogue-Combat': agility, 'Rogue-Assassination': mix(agility, { one: [[1900, 1897], [2564]] }), 'Rogue-Subtlety': mix(agility, { one: [[1900, 1897], [2564]] }),
    'Hunter-Marksmanship': hunter, 'Hunter-Survival': hunter, 'Hunter-BeastMastery': hunter,
    'Druid-Feral': feral, 'Druid-Guardian': feral,
    'Warrior-Protection': tank, 'Paladin-Protection': tank,
  },
  // Fix a player whose spec WarcraftLogs reads wrong: 'Name': 'Warrior-Protection'
  player: {},
  // Always fine on head and legs, for every spec: 1% haste, +8 Strength, +8 Agility, +100 or more health.
  headLegsFine: [2543, 1506, 1508, 1503, 1510],
  // Always fine on boots, for every spec: +7 Agility and both speed enchants.
  feetFine: [1887, 8737, 911],
  // Never a warning when worn, never asked for: Warden's Signets.
  alwaysFine: [8691, 8692, 8693, 8694],
  shoulder: 'Only resistance enchants are confirmed for shoulders, so an empty slot is not a warning.',

  // Consumables. Every row matches by spell id or by exact name. Row: [label, ids, name pattern, options]
  // hits = show average targets hit, sum = show the amount absorbed.
  groups: [
    { name: 'Engi', color: '#e0935c', rows: [
      ['Goblin Sapper Charge', [13241], null, { hits: 1 }],
      ['Dense Dynamite', [23063], null, { hits: 1 }],
      ['Thorium Grenade', [19769, 1266929], null, { hits: 1 }],
      ['Iron Grenade', [4068], null, { hits: 1 }],
      ['Other bombs and dynamite', [12562], /Dynamite|Grenade|\bBomb\b/i, { hits: 1, each: 1 }],
      ['Stratholme Holy Water', [17291], null, { hits: 1 }],
      ['Oil of Immolation', [11350], null, { hits: 1, tick: 1 }],
    ] },
    { name: 'Protection pots', color: '#b59be0', rows: [
      ['Prot pots', [17546, 7254, 17549, 17543, 7233, 17548, 7242, 17544, 7239, 17545, 7245], null, { sum: 1 }],
      ['Magic Resistance', [11364], null],
    ] },
    { name: 'Combat pots', color: '#e58080', rows: [
      ['Frenzy Potion', [1251940], /Frenzy Potion$/], ['Spellblasting Potion', [1251932, 1251931], /Spellblasting Potion$/],
      ['Mighty Rage Potion', [17528], /^(Mighty |Great )?Rage( Potion)?$/],
      ['Bane pots', [11406, 1252559], /^Potion of .*(Slaying|Purging)$/, { side: 1 }],
      ['Stoneshield', [17540, 4941], /Stoneshield/], ['Limited Invulnerability', [3169], null],
      ['Living / Free Action', [6615, 24364], null], ['Restorative Potion', [11359], null], ['Swiftness Potion', [2379], null],
    ] },
    { name: 'Resource pots', color: '#7fb4ea', rows: [
      ['Mana Potion', [17531, 17530, 11903], /^Restore Mana$|Mana Potion$/], ['Healing Potion', [17534], /Healing Potion$/],
      ['Rejuvenation Potion', [22729], /Rejuvenation Potion/],
      ['Demonic / Dark Rune', [16666, 27869], null], ['Healthstone', [11732], /Healthstone$/],
      ['Whipper Root Tuber', [15700], null], ["Night Dragon's Breath", [15701], null], ['Lily Root', [18832], null],
      ['Thistle Tea', [9512], null], ['Dreamless Sleep', [24360, 15822], /Dreamless Sleep/],
    ] },
    { name: 'First aid', color: '#82c99a', rows: [
      ['Purification Potion', [17550], null], ['Elixir of Poison Resistance', [26677], null],
      ['Anti-Venom', [], /Anti-Venom$/], ['Magic Dust', [700], null], ['Flask of Petrification', [17624], null],
    ] },
  ],
  // The raid a boss belongs to
  raidOf(id, own) { return Object.keys(this.bossList).find(z => this.bossList[z].some(b => b[0] === id)) || own; },
  // One raid of a log that holds more: its own pulls and only the raiders who were in them. Trash goes with the boss pull closest in time.
  part(r, zone) {
    const own = String(r.zone).replace(/^The /, ''), bosses = r.fights.filter(f => f[1] > 0), away = (a, b) => Math.max(b[4] - a[4] - a[5], a[4] - b[4] - b[5], 0);
    const fights = r.fights.filter(f => this.raidOf((f[1] > 0 ? f : bosses.reduce((x, b) => away(b, f) < away(x, f) ? b : x))[1], own) === zone), ids = new Set(fights.map(f => f[0]));
    const only = o => Object.fromEntries(Object.entries(o || {}).filter(([f]) => ids.has(+f)));
    const players = r.players.map(p => ({ ...p, pull: only(p.pull), spec: only(p.spec), uses: p.uses.filter(u => ids.has(u[1])), ...(p.blast ? { blast: p.blast.filter(b => ids.has(b[3])) } : {}), ...(p.quiet ? { quiet: p.quiet.filter(q => ids.has(q[1])) } : {}) })).filter(p => Object.keys(p.pull).length);
    return { ...r, zone, fights, players };
  },
  // The raids in one log. WarcraftLogs names a log after one raid only, also when it holds pulls from more, so the bosses decide.
  // `ids` are the bosses pulled. The raid with the most of them comes first. A boss no list knows belongs to the raid the log is named after.
  raidsIn(name, ids = []) {
    const own = String(name).replace(/^The /, ''), by = new Map();
    for (const id of new Set(ids)) { const z = this.raidOf(id, own); by.set(z, (by.get(z) || 0) + 1); }
    if (!by.size) by.set(own, 0);
    return [...by].map(([zone, n]) => ({ zone, of: Math.max(n, this.bossList[zone]?.length || 0), n })).sort((a, b) => b.n - a.n || (b.zone === own) - (a.zone === own));
  },
  // Bosses in each raid, hidden ones included (Barrow Deeps: 8 and Umbrinoth), in the order WarcraftLogs shows them: number, name,
  // picture if its number differs. A raid not listed here shows the bosses in its log.
  bossList: {
    'Barrow Deeps': [[3491, 'Chillhowl'], [3486, 'Elder Tangleclaw'], [3489, 'Khalith the Dreadspinner'], [3483, 'Well of Sorrow'], [3484, 'Amethrax'], [3487, 'Del\'lynar Songwood'], [3485, 'Ravus and Darlissa'], [3490, 'Sonya Darkhallow'], [3488, 'Umbrinoth']],
    'Hyjal Summit': [[3337, 'Bandalar, Summit Guardian'], [3338, 'Old Gloomlurker'], [3345, 'Gharalis the Abyssal'], [3346, 'Kathris the Haunted'], [3344, 'Ancient of Decay'], [3339, 'Time-Lost Battalion'], [3340, 'Sylvestris Dusksong'], [3341, 'Anara Chillwind'], [3342, 'Elder Minderel'], [3343, 'Tracker Stillwind'], [3347, 'Council of Thorns'], [3348, 'Nythus the Dreambound'], [3349, 'The Wild King']],
    'Onyxia\'s Lair': [[251084, 'Onyxia', 1084]],
  },
  // Every raid flask in WoW Forever (Wowhead, December 2026), by buff id: [name, icon]. All last 2 hours and stay through death.
  // They share one column, which shows the flask each raider used.
  flasks: {
    17626: ['Flask of the Titans', 'inv_potion_62'], 17627: ['Flask of Distilled Wisdom', 'inv_potion_97'],
    17628: ['Flask of Supreme Power', 'inv_potion_41'], 17629: ['Flask of Chromatic Resistance', 'inv_potion_48'],
    1293740: ['Flask of Natural Accuracy (hit)', 'inv_potionc_5'], 1293741: ['Flask of Natural Aggression (crit)', 'inv_potionc_1'],
    1293742: ['Flask of Natural Precision (dodge and parry)', 'inv_potionc_3'], 1293743: ['Flask of Natural Swiftness (haste)', 'inv_potionc_4'],
  },
  // Icons in the AP column. Firewater (+35) and Juju Might (+40) are attack power and replace each other.
  ap: [[17038, 'Winterfall Firewater', 'inv_potion_92'], [16329, 'Juju Might', 'inv_misc_monsterscales_07']],
  // Blasted Lands items, by the buff id in the log: [name, icon]. They have a section of their own that counts uses.
  // At most 3 per raid, 2 of them the same: each is unique and lasts an hour, with an hour of cooldown on the item, and drops on death.
  blasted: {
    10667: ['R.O.I.D.S.', 'inv_stone_15'], 10669: ['Ground Scorpok Assay', 'inv_misc_dust_02'], 10668: ['Lung Juice Cocktail', 'inv_drink_12'],
    10692: ['Cerebral Cortex Compound', 'inv_potion_32'], 10693: ['Gizzard Gum', 'inv_misc_food_30'],
  },
  blastedRow: [10667, 10669, 10668, 10692, 10693], // every item has its own spot, in this order
  // Elixirs by buff id: [name, icon]. They share one column. One that is not here shows the icon from the log.
  elixirs: {
    17538: ['Elixir of the Mongoose', 'inv_potion_32'], 11405: ['Elixir of Greater Strength', 'inv_potion_59'], 16323: ['Juju Power', 'inv_misc_monsterscales_11'],
    11474: ['Elixir of Shadow Power', 'inv_potion_48'], 26276: ['Elixir of Greater Firepower', 'inv_potion_62'], 7844: ['Elixir of Fire Power', 'inv_potion_55'],
    21920: ['Elixir of Frost Power', 'inv_potion_76'], 1310077: ['Elixir of Holy Power', 'inv_potion_62'],
    17539: ['Greater Arcane Elixir', 'inv_potion_109'], 11390: ['Arcane Elixir', 'inv_potion_30'],
    1250926: ["Greater Cleric's Elixir", 'inv_potion_150'], 1250948: ['Greater Mageblood Elixir', 'inv_potion_168'], 1250944: ['Lesser Mageblood Elixir', 'inv_potion_126'],
    1250920: ['Elixir of the Phalanx', 'trade_alchemy_dpotion_a25'], 1250931: ['Elixir of Greater Fortitude', 'inv_potion_45'],
    1250940: ['Elixir of the Owl', 'inv_potion_164'], 1250986: ['Elixir of the Grizzly', 'inv_potion_160'], 1250981: ['Elixir of the Whale', 'inv_potion_163'],
    1250972: ['Elixir of Nature Power', 'inv_potion_97'], 1250971: ['Lesser Arcane Elixir', 'inv_potion_107'], 1250925: ["Cleric's Elixir", 'inv_potion_139'],
    1250928: ['Elixir of Fortitude', 'inv_potion_44'], 3593: ['Elixir of Lesser Fortitude', 'inv_potion_43'], 17537: ['Elixir of Brute Force', 'inv_potion_40'],
    11334: ['Elixir of Greater Agility', 'inv_potion_94'], 11348: ['Elixir of Greater Defense', 'inv_potion_66'], 11396: ['Elixir of Greater Intellect', 'inv_potion_10'],
    24361: ["Major Troll's Blood Elixir", 'inv_potion_82'], 3223: ["Troll's Blood Elixir", 'inv_potion_80'], 11371: ['Gift of Arthas', 'inv_potion_28'],
  },
  // These share one spot among the elixirs, also when a raider used both: Juju Power and Elixir of Greater Strength.
  sameSpot: { 11405: 16323 },
  // Slaying potions: shown side by side in one column. Another one (Elemental Purging) is added only when used.
  slayers: { 11406: ['Potion of Demon Slaying', 'inv_potion_27'], 1252559: ['Potion of Beast Slaying', 'inv_alchemy_80_potion02yellow'] },
  // Protection potions, by the buff id in the log: [name, icon]. They share the "Prot pots" column.
  prots: {
    17546: ['Greater Nature Protection Potion', 'inv_potion_22'], 7254: ['Nature Protection Potion', 'inv_potion_06'],
    17549: ['Greater Arcane Protection Potion', 'inv_potion_83'],
    17543: ['Greater Fire Protection Potion', 'inv_potion_24'], 7233: ['Fire Protection Potion', 'inv_potion_16'],
    17548: ['Greater Shadow Protection Potion', 'inv_potion_23'], 7242: ['Shadow Protection Potion', 'inv_potion_44'],
    17544: ['Greater Frost Protection Potion', 'inv_potion_20'], 7239: ['Frost Protection Potion', 'inv_potion_13'],
    17545: ['Greater Holy Protection Potion', 'inv_potion_09'], 7245: ['Holy Protection Potion', 'inv_potion_09'],
  },
  // Weapon stones and oils, by the enchant id in the log: [name, icon]. Main hand and off hand share one column.
  // Only what is listed here is shown, so rogue poisons, shaman weapon spells and fishing lures never are.
  stones: {
    13: ['Coarse Sharpening Stone','inv_stone_sharpeningstone_02'],
    14: ['Heavy Sharpening Stone','inv_stone_sharpeningstone_03'],
    19: ['Rough Weightstone','inv_stone_weightstone_01'],
    20: ['Coarse Weightstone','inv_stone_weightstone_02'],
    21: ['Heavy Weightstone','inv_stone_weightstone_03'],
    25: ['Shadow Oil','inv_potion_23'],
    26: ['Frost Oil','inv_potion_20'],
    40: ['Rough Sharpening Stone','inv_stone_sharpeningstone_01'],
    483: ['Solid Sharpening Stone','inv_stone_sharpeningstone_04'],
    484: ['Solid Weightstone','inv_stone_weightstone_04'],
    1643: ['Dense Sharpening Stone','inv_stone_sharpeningstone_05'],
    1703: ['Dense Weightstone','inv_stone_weightstone_05'],
    2506: ['Elemental Sharpening Stone','inv_stone_02'],
    2623: ['Minor Wizard Oil','inv_poison_mindnumbing'],
    2624: ['Minor Mana Oil','inv_potion_98'],
    2625: ['Lesser Mana Oil','inv_potion_99'],
    2626: ['Lesser Wizard Oil','inv_potion_103'],
    2627: ['Wizard Oil','inv_potion_104'],
    2628: ['Brilliant Wizard Oil','inv_potion_105'],
    2629: ['Brilliant Mana Oil','inv_potion_100'],
    2684: ['Consecrated Sharpening Stone','inv_stone_sharpeningstone_02'],
    2685: ['Blessed Wizard Oil','inv_potion_26'],
  },
  // Never shown: Elixir of Minor Force (+1 melee damage).
  hidden: [1245249],
  // Long buffs, read at every boss pull. First match wins.
  buffs: [
    ['Flask', [17626, 17627, 17628, 17629, 1293740, 1293741, 1293742, 1293743], /^Flask of (?!Petrification)/],
    ['Attack power', [17038, 16329], /Firewater$/],
    // Juju that gives no attack power. The column only shows when someone had one.
    ['Other Juju', [16321, 16322, 16325, 16326, 16327], /^Juju (?!Power)/, { each: 1 }],
    ['Elixirs', [16323, 3223, 7844, 11405, 11371, 11474, 17539, 21920, 26276, 11390, 1310077, 3593, 11334, 11348, 11396, 24361], /^(?!Nogg).*Elixir/],
    ['Stam', [25804, 25722, 25037, 20875], null],
  ],
  // Columns behind "Show misc". Everything else, and only that, is in the normal view.
  misc: ['Thorium Grenade', 'Iron Grenade', 'Other bombs and dynamite', 'Stratholme Holy Water', 'Oil of Immolation', 'Living / Free Action', 'Restorative Potion', 'Swiftness Potion', 'Rejuvenation Potion',
    'Whipper Root Tuber', "Night Dragon's Breath", 'Lily Root', 'Thistle Tea', 'Dreamless Sleep', 'Purification Potion', 'Elixir of Poison Resistance', 'Anti-Venom', 'Magic Dust', 'Flask of Petrification', 'Other Juju'],
  // Bombs and jujus: each one that was used gets a column of its own. [name, icon, column head]
  singles: {
    4054: ['Rough Dynamite', 'inv_misc_bomb_06', 'Rough Dyna.'], 4061: ['Coarse Dynamite', 'inv_misc_bomb_06', 'Coarse Dyna.'], 4062: ['Heavy Dynamite', 'inv_misc_bomb_06', 'Heavy Dyna.'], 12419: ['Solid Dynamite', 'inv_misc_bomb_06', 'Solid Dyna.'],
    8331: ['Ez-Thro Dynamite', 'inv_misc_bomb_06', 'Ez-Thro'], 23000: ['Ez-Thro Dynamite II', 'inv_misc_bomb_03', 'Ez-Thro II'],
    4064: ['Rough Copper Bomb', 'inv_misc_bomb_09', 'Rough Copper'], 4065: ['Large Copper Bomb', 'inv_misc_bomb_01', 'Large Copper'], 4066: ['Small Bronze Bomb', 'inv_misc_bomb_09', 'Small Bronze'], 4067: ['Big Bronze Bomb', 'inv_misc_bomb_05', 'Big Bronze'],
    4069: ['Big Iron Bomb', 'inv_misc_bomb_01', 'Big Iron'], 12421: ['Mithril Frag Bomb', 'inv_misc_bomb_02', 'Mithril Frag'], 12543: ['Hi-Explosive Bomb', 'inv_misc_bomb_07', 'Hi-Explosive'], 12562: ['The Big One', 'inv_misc_bomb_04', 'The Big One'],
    19784: ['Dark Iron Bomb', 'inv_misc_bomb_05', 'Dark Iron'], 1269282: ['SAF-T Clever Dynamite', 'inv_misc_bomb_06', 'SAF-T'], 19821: ['Arcane Bomb', 'spell_shadow_mindbomb', 'Arcane Bomb'], 13808: ['M73 Frag Grenade', 'inv_misc_bomb_08', 'M73 Frag'],
    16321: ['Juju Escape', 'inv_misc_monsterscales_17', 'Juju Escape'], 16322: ['Juju Flurry', 'inv_misc_monsterscales_17', 'Juju Flurry'], 16325: ['Juju Chill', 'inv_misc_monsterscales_09', 'Juju Chill'],
    16326: ['Juju Ember', 'inv_misc_monsterscales_15', 'Juju Ember'], 16327: ['Juju Guile', 'inv_misc_monsterscales_13', 'Juju Guile'],
  },
  // Short column heads. The full name shows on hover. A row that is not here shows its full name.
  short: {
    'Goblin Sapper Charge': 'Sapper', 'Dense Dynamite': 'Dense', 'Other bombs and dynamite': 'Other bombs', 'Stratholme Holy Water': 'Holy Water', 'Oil of Immolation': 'Immo. Oil',
    'Prot pots': 'Prot Pots', 'Magic Resistance': 'Magic Resist',
    'Frenzy Potion': 'Frenzy', 'Spellblasting Potion': 'Spell Blast', 'Mighty Rage Potion': 'MRP', 'Bane pots': 'Bane', 'Stoneshield': 'Stone Shield', 'Limited Invulnerability': 'LIP',
    'Living / Free Action': 'Free Action', 'Restorative Potion': 'Restor\u00ADative', 'Swiftness Potion': 'Swift\u00ADness',
    'Mana Potion': 'Mana', 'Healing Potion': 'Healing', 'Rejuvenation Potion': 'Rejuv', 'Demonic / Dark Rune': 'Rune', 'Healthstone': 'Health Stone', 'Mana gem': 'Mana Gem',
    'Whipper Root Tuber': 'Whipper Root', "Night Dragon's Breath": 'Night Dragon', 'Dreamless Sleep': 'Dream\u00ADless',
    'Purification Potion': 'Purify', 'Elixir of Poison Resistance': 'Poison Resist', 'Flask of Petrification': 'Petrify',
    'Attack power': 'AP', 'Blasted Lands': '', 'Weapon stone or oil': 'Stone / Oil',
  },
  // WoW icon per row, category and tab. After a change run: node import/icons.mjs
  icons: {
    "Goblin Sapper Charge": 'spell_fire_selfdestruct',
    "Dense Dynamite": 'inv_misc_bomb_06',
    "Thorium Grenade": 'inv_misc_bomb_08',
    "Iron Grenade": 'inv_misc_bomb_08',
    "Other bombs and dynamite": 'inv_misc_bomb_07',
    "Stratholme Holy Water": 'inv_potion_75',
    "Oil of Immolation": 'inv_potion_11',
    "Prot pots": 'inv_potion_24',
    "Magic Resistance": 'inv_potion_120',
    "Frenzy Potion": 'inv_potione_6',
    "Spellblasting Potion": 'inv_potione_4',
    "Mighty Rage Potion": 'inv_potion_41',
    "Bane pots": 'inv_alchemy_80_potion02yellow',
    "Stoneshield": 'inv_potion_69',
    "Limited Invulnerability": 'inv_potion_62',
    "Living / Free Action": 'inv_potion_07',
    "Restorative Potion": 'inv_potion_01',
    "Swiftness Potion": 'inv_potion_95',
    "Mana Potion": 'inv_potion_76',
    "Healing Potion": 'inv_potion_54',
    "Rejuvenation Potion": 'inv_potion_47',
    "Mana gem": 'inv_misc_gem_ruby_01',
    "Demonic / Dark Rune": 'spell_shadow_sealofkings',
    "Healthstone": 'inv_stone_04',
    "Whipper Root Tuber": 'inv_misc_food_55',
    "Night Dragon's Breath": 'inv_misc_food_45',
    "Lily Root": 'inv_misc_root_01',
    "Thistle Tea": 'inv_drink_milk_05',
    "Dreamless Sleep": 'inv_potion_83',
    "Purification Potion": 'inv_potion_31',
    "Elixir of Poison Resistance": 'inv_potion_12',
    "Anti-Venom": 'inv_drink_14',
    "Magic Dust": 'inv_misc_dust_02',
    "Flask of Petrification": 'inv_potion_26',
    "Flask": 'inv_potionc_1',
    "Attack power": 'inv_misc_monsterscales_07',
    "Other Juju": 'inv_misc_monsterscales_15',
    "Blasted Lands": 'inv_stone_15',
    "Elixirs": 'inv_potion_32',
    "Stam": 'inv_drink_04',
    "Weapon stone or oil": 'inv_stone_sharpeningstone_05',
    "Engi": 'trade_engineering',
    "Protection pots": 'inv_shield_05',
    "Combat pots": 'inv_potion_69',
    "Resource pots": 'inv_potion_76',
    "First aid": 'spell_holy_greaterheal',
    "Active on boss pulls": 'inv_misc_pocketwatch_01',
    "Not sorted yet": 'inv_misc_questionmark',
    "enchants": 'trade_engraving',
    "consumables": 'inv_potion_62',
  },
  specIcons: {
    'Warrior-Arms': 'ability_rogue_eviscerate',
    'Warrior-Fury': 'ability_warrior_innerrage',
    'Warrior-Protection': 'inv_shield_06',
    'Paladin-Holy': 'spell_holy_holybolt',
    'Paladin-Protection': 'spell_holy_devotionaura',
    'Paladin-Retribution': 'spell_holy_auraoflight',
    'Hunter-BeastMastery': 'ability_hunter_beasttaming',
    'Hunter-Marksmanship': 'ability_marksmanship',
    'Hunter-Survival': 'ability_hunter_swiftstrike',
    'Rogue-Assassination': 'ability_rogue_eviscerate',
    'Rogue-Combat': 'ability_backstab',
    'Rogue-Subtlety': 'ability_stealth',
    'Priest-Discipline': 'spell_holy_wordfortitude',
    'Priest-Holy': 'spell_holy_guardianspirit',
    'Priest-Shadow': 'spell_shadow_shadowwordpain',
    'Shaman-Elemental': 'spell_nature_lightning',
    'Shaman-Enhancement': 'spell_nature_lightningshield',
    'Shaman-Restoration': 'spell_nature_magicimmunity',
    'Mage-Arcane': 'spell_holy_magicalsentry',
    'Mage-Fire': 'spell_fire_firebolt02',
    'Mage-Frost': 'spell_frost_frostbolt02',
    'Warlock-Affliction': 'spell_shadow_deathcoil',
    'Warlock-Demonology': 'spell_shadow_metamorphosis',
    'Warlock-Destruction': 'spell_shadow_rainoffire',
    'Druid-Balance': 'spell_nature_starfall',
    'Druid-Feral': 'ability_racial_bearform',
    'Druid-Guardian': 'ability_racial_bearform',
    'Druid-Restoration': 'spell_nature_healingtouch',
  },
  buffNames: { 16323: 'Juju Power', 16329: 'Juju Might', 
    7844: 'Elixir of Fire Power', 11405: 'Elixir of Greater Strength', 11474: 'Elixir of Shadow Power', 1310077: 'Elixir of Holy Power', 10669: 'Ground Scorpok Assay', 10667: 'R.O.I.D.S.', 10668: 'Lung Juice Cocktail', 10692: 'Cerebral Cortex Compound', 10693: 'Gizzard Gum' },
  useNames: { 9512: 'Thistle Tea', 11350: 'Oil of Immolation', 17531: 'Major Mana Potion', 17530: 'Superior Mana Potion', 11903: 'Greater Mana Potion', 17534: 'Major Healing Potion', 10058: 'Mana Ruby', 10057: 'Mana Citrine', 17528: 'Mighty Rage Potion', 3169: 'Limited Invulnerability Potion', 11364: 'Magic Resistance Potion', 7254: 'Nature Protection Potion', 18610: 'Heavy Runecloth Bandage' },
  // Icons in a raider's window for uses whose own icon the log leaves out or has wrong. The table shows one icon per column.
  useIcons: { 17530: 'inv_potion_74', 11903: 'inv_potion_73', 27869: 'spell_shadow_sealofkings', 6615: 'inv_potion_04', 24364: 'inv_potion_07', 4941: 'inv_potion_67' },
  // Seen in logs, on purpose not counted as a consumable: weapon oils being applied, toys, class spells, food.
  ignore: [/^Replenish Mana$/, /^Elixir of Minor Force$/, / Oil$/, /Noggenfogger/, /^Well Fed/, /^First Aid$/, / of Zanza$/],
};
}
for (const [name, icon, head] of Object.values(window.RULES.singles)) { window.RULES.icons[name] = icon; window.RULES.short[name] = head; }
