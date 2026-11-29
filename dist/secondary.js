/* Secondary professions (Fishing, Cooking, First Aid) for Horde in WoW Forever.
   Leveling brackets follow the Classic/Forever baseline; Forever-specific perks
   (Cooking XP buff & Camping, Fishing camp objects, First Aid healing potions/remedies)
   are labeled for in-game trainer verification. */

const fishingRoutes = [
  {
    lo: 1, hi: 75,
    zone: 'Durotar / Tirisfal Glades / Mulgore',
    alt: 'Any Horde starter water · zero getaways with Shiny Baubles',
    catches: ['Raw Brilliant Smallfish', 'Raw Slitherskin Mackerel'],
    synergy: 'Feeds Cooking 1–50 (Brilliant Smallfish).',
    notes: 'Buy a Fishing Pole and Shiny Baubles from a Fishing Supplies vendor. Train Journeyman at 50 (req. lvl 10).'
  },
  {
    lo: 75, hi: 150,
    zone: 'Orgrimmar / Undercity / The Barrens',
    alt: 'Also: Silverpine Forest · coast for Oily Blackmouth',
    catches: ['Raw Longjaw Mud Snapper', 'Raw Bristle Whisker Catfish', 'Oily Blackmouth'],
    synergy: 'Feeds Cooking 50–125 and Alchemy (Blackmouth Oil).',
    notes: 'Safe fishing right inside capital cities. At skill 125 (lvl 20), buy Expert Fishing - The Bass and You from Old Man Heming in Booty Bay.'
  },
  {
    lo: 150, hi: 225,
    zone: 'Dustwallow Marsh / Stranglethorn Vale',
    alt: 'Also: Desolace / Arathi Highlands · use Bright Baubles',
    catches: ['Raw Mithril Head Trout', 'Firefin Snapper', 'Raw Sagefish', 'Oily Blackmouth'],
    synergy: 'Feeds Cooking 125–225 and Alchemy (Fire Oil / Fire Power).',
    notes: 'Fish that get away grant no skill-up — keep lures active. At 225 (lvl 35), start Nat Pagle, Angler Extreme in Dustwallow Marsh.'
  },
  {
    lo: 225, hi: 300,
    zone: 'Feralas / Tanaris / The Hinterlands',
    alt: 'Also: Azshara · avoid high-level inland lakes without lures',
    catches: ['Raw Nightfin Snapper', 'Raw Sunscale Salmon', 'Stonescale Eel', 'Raw Glossy Mightfish'],
    synergy: 'Feeds Cooking 250–300 (Nightfin Soup, Sunscale Salmon) and Alchemy (Stonescale Oil).',
    notes: 'Classic baseline waters. High-value catches plus open-water trunks; check Forever camp perks (Fish Bowl, Fishing Rack) in game.'
  }
];

const cookingRoutes = [
  {
    lo: 1, hi: 50,
    name: 'Spiced Wolf Meat / Brilliant Smallfish',
    source: 'Trainer / Fishing Supplies recipe',
    mats: [['Stringy Wolf Meat or Brilliant Smallfish', 1], ['Mild Spices', 1]],
    notes: 'Carry Flint and Tinder + Simple Wood for Basic Campfire. Train Journeyman at 50 (req. lvl 10).'
  },
  {
    lo: 50, hi: 100,
    name: 'Longjaw Mud Snapper',
    source: 'Fishing vendor recipe · alt: Boiled Clams or Coyote Steak',
    mats: [['Raw Longjaw Mud Snapper', 1]],
    notes: 'Cheapest path if leveling alongside Fishing. Verify any extra water/spice requirement on Forever.'
  },
  {
    lo: 100, hi: 125,
    name: 'Bristle Whisker Catfish',
    source: 'Fishing vendor recipe · alt: Lean Wolf Steak',
    mats: [['Raw Bristle Whisker Catfish', 1]],
    notes: 'At skill 125, buy Expert Cookbook from Wulan in Shadowprey Village (Desolace) for Horde.'
  },
  {
    lo: 125, hi: 175,
    name: 'Curiously Tasty Omelet / Mithril Head Trout',
    source: 'Keena (Hammerfall) or Fishing vendor',
    mats: [['Raptor Egg + Hot Spices', 1], ['or Raw Mithril Head Trout', 1]],
    notes: 'Raptor Eggs drop across the Barrens and Arathi; trout lets you stay fishing-only.'
  },
  {
    lo: 175, hi: 225,
    name: 'Roast Raptor / Spotted Yellowtail',
    source: 'Hammon Karwn (Arathi) / Booty Bay vendor',
    mats: [['Raptor Flesh + Hot Spices', 1], ['or Raw Spotted Yellowtail', 1]],
    notes: 'At 225 (lvl 35), complete Clamlette Surprise from Dirge Quikcleave in Gadgetzan (Tanaris) for Artisan.'
  },
  {
    lo: 225, hi: 250,
    name: 'Monster Omelet / Tender Wolf Steak',
    source: 'Himmik / Dirge Quikcleave (Tanaris & Feralas)',
    mats: [['Giant Egg or Tender Wolf Meat', 1], ['Soothing Spices', 1]],
    notes: 'Bridges 225–250 cleanly before endgame fish recipes turn orange.'
  },
  {
    lo: 250, hi: 300,
    name: 'Nightfin Soup / Poached Sunscale Salmon',
    source: 'Gikkix (Steamwheedle Port, Tanaris)',
    mats: [['Raw Nightfin Snapper or Sunscale Salmon', 1], ['Refreshing Spring Water', 1]],
    notes: 'Endgame raid and leveling buff foods with steady AH demand; pairs directly with Fishing 225–300.'
  }
];

const firstAidRoutes = [
  {
    lo: 1, hi: 40,
    name: 'Linen Bandage',
    source: 'Learned with First Aid (Rawrk in Razor Hill / capitals)',
    mats: [['Linen Cloth', 1]],
    notes: 'Quick opening craft (~40–50 bandages). Also check your Forever trainer for early healing potion recipes.'
  },
  {
    lo: 40, hi: 75,
    name: 'Heavy Linen Bandage',
    source: 'First Aid trainer',
    mats: [['Linen Cloth', 2]],
    notes: 'Train Journeyman First Aid at 50 before hitting the 75 cap.'
  },
  {
    lo: 75, hi: 90,
    name: 'Wool Bandage',
    source: 'First Aid trainer',
    mats: [['Wool Cloth', 1]],
    notes: 'Short bridge to Heavy Wool.'
  },
  {
    lo: 90, hi: 125,
    name: 'Heavy Wool Bandage',
    source: 'First Aid trainer',
    mats: [['Wool Cloth', 2]],
    notes: 'At skill 125, buy Expert First Aid - Under Wraps from Balai Lok’Wein in Brackenwall Village (Dustwallow Marsh).'
  },
  {
    lo: 125, hi: 150,
    name: 'Silk Bandage',
    source: 'Learned from Expert First Aid - Under Wraps',
    mats: [['Silk Cloth', 1]],
    notes: 'Pick up the Heavy Silk and Mageweave manuals from Balai Lok’Wein on the same trip.'
  },
  {
    lo: 150, hi: 180,
    name: 'Heavy Silk Bandage',
    source: 'Manual: Heavy Silk Bandage (Balai Lok’Wein, Brackenwall)',
    mats: [['Silk Cloth', 2]],
    notes: 'Stock up while running Scarlet Monastery or mid-level humanoid camps.'
  },
  {
    lo: 180, hi: 210,
    name: 'Mageweave Bandage',
    source: 'Manual: Mageweave Bandage (Balai Lok’Wein, Brackenwall)',
    mats: [['Mageweave Cloth', 1]],
    notes: 'Smooth leveling through Tanaris, Feralas, and Zul’Farrak cloth drops.'
  },
  {
    lo: 210, hi: 225,
    name: 'Heavy Mageweave Bandage',
    source: 'First Aid trainer',
    mats: [['Mageweave Cloth', 2]],
    notes: 'At 225 (lvl 35), complete Triage from Doctor Gregory Victor in Hammerfall (Arathi Highlands) to unlock Artisan.'
  },
  {
    lo: 225, hi: 260,
    name: 'Runecloth Bandage',
    source: 'Doctor Gregory Victor (Hammerfall) after Triage',
    mats: [['Runecloth', 1]],
    notes: 'In the Triage quest, prioritize Critically Injured patients first (save 15 before 6 die).'
  },
  {
    lo: 260, hi: 300,
    name: 'Heavy Runecloth Bandage',
    source: 'Doctor Gregory Victor (Hammerfall)',
    mats: [['Runecloth', 2]],
    notes: 'Standard endgame bandage finish (~50–60 crafts); check Forever trainer for Major Healing Potion & remedy recipes.'
  }
];

const secondaryRankUnlocks = [
  {
    key: 'fishing',
    name: 'Fishing',
    expert: 'Buy Expert Fishing - The Bass and You from Old Man Heming (Booty Bay, STV)',
    artisan: 'Quest: Nat Pagle, Angler Extreme in Dustwallow Marsh (lvl 35+ · 4 rare fish)'
  },
  {
    key: 'cooking',
    name: 'Cooking',
    expert: 'Buy Expert Cookbook from Wulan (Shadowprey Village, Desolace)',
    artisan: 'Quest: Clamlette Surprise from Dirge Quikcleave (Gadgetzan, Tanaris · lvl 35+)'
  },
  {
    key: 'firstAid',
    name: 'First Aid',
    expert: 'Buy Expert First Aid - Under Wraps from Balai Lok’Wein (Brackenwall Village, Dustwallow)',
    artisan: 'Quest: Triage from Doctor Gregory Victor (Hammerfall, Arathi Highlands · lvl 35+)'
  }
];

function secondaryBracket(list, skill) {
  if (!skill || skill <= 1) return list[0];
  return list.find(r => skill >= r.lo && (skill < r.hi || r.hi === 300)) || list[list.length - 1];
}

function matchesSecondaryRow(r, q) {
  if (!q) return true;
  const parts = [
    `${r.lo}-${r.hi}`,
    `${r.lo}–${r.hi}`,
    r.zone || '',
    r.alt || '',
    r.name || '',
    r.source || '',
    r.synergy || '',
    r.notes || '',
    ...(r.catches || []),
    ...(r.mats ? r.mats.map(([name]) => name) : [])
  ];
  return parts.join(' ').toLowerCase().includes(q);
}

function renderSecondaryGuide(kind) {
  const q = $('#search').value.trim().toLowerCase();
  const currentOnly = $('#currentOnly').checked;

  if (kind === 'fishing') {
    const skill = state.fishing;
    const current = secondaryBracket(fishingRoutes, skill);
    const rows = fishingRoutes.filter(r => (!currentOnly || r === current) && matchesSecondaryRow(r, q));
    const headline = skill === 0
      ? 'Fishing not learned yet — visit a trainer'
      : skill === 300
        ? 'Fishing mastered'
        : `Next fishing waters: ${current.zone}`;
    const detail = skill === 0
      ? 'Learn Apprentice Fishing in any Horde capital, grab a Fishing Pole + Shiny Baubles, and start in Durotar, Tirisfal, or Mulgore.'
      : skill === 300
        ? 'Farm Nightfin Snapper, Sunscale Salmon, and Stonescale Eels for Cooking and Alchemy.'
        : `Fishing ${skill} · Bracket ${current.lo}–${current.hi}. ${current.notes}`;
    $('#chart').innerHTML = `<div class="alchemy-intro"><h3>${headline}</h3><p>${detail}</p><p>Core rule: if a fish gets away you earn no skill-up — stay in level-appropriate waters or apply lures. WoW Forever also introduces Fishing camp objects (Fish Bowl, Fishing Rack); verify unlock sources in game.</p></div>
    ${rows.length ? `<div class="table-scroll"><table class="secondary-table"><thead><tr><th>FISHING SKILL</th><th>WHERE TO FISH (HORDE)</th><th>KEY CATCHES</th><th>SYNERGY &amp; RANK UNLOCKS</th></tr></thead><tbody>${rows.map(r => `<tr class="${skill > 0 && r === current ? 'current' : ''}"><td><span class="skill">${r.lo}–${r.hi}</span><span class="row-label">${skill === 0 ? (r === current ? 'START HERE' : 'UPCOMING') : r === current ? '◆ YOUR BRACKET' : skill >= r.hi ? 'PAST BRACKET' : 'UPCOMING'}</span></td><td class="zone">${r.zone}<small>${r.alt}</small></td><td><div class="herbs">${r.catches.map(c => `<span class="herb-chip">${c}</span>`).join('')}</div></td><td class="alchemy-market"><strong>${r.synergy}</strong><br>${r.notes}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No matching fishing brackets. Try another zone or fish, or turn off the current-bracket filter.</div>'}
    <div class="alchemy-sources"><a href="https://www.wow-professions.com/classic/fishing-leveling-guide-classic-wow" target="_blank" rel="noopener">Classic Fishing baseline ↗</a><p>Classic-based water brackets and rank quests (Expert book in Booty Bay at 125; Nat Pagle quest at 225 / lvl 35). Verify Forever camp perks and loot tables in game.</p></div>`;
    return;
  }

  if (kind === 'cooking') {
    const skill = state.cooking;
    const current = secondaryBracket(cookingRoutes, skill);
    const rows = cookingRoutes.filter(r => (!currentOnly || r === current) && matchesSecondaryRow(r, q));
    const headline = skill === 0
      ? 'Cooking not learned yet — visit a trainer'
      : skill === 300
        ? 'Cooking mastered'
        : `Your next dish: ${current.name}`;
    const detail = skill === 0
      ? 'Learn Apprentice Cooking in any Horde starter town or capital. Pairs naturally with Fishing for cheap ingredients.'
      : skill === 300
        ? 'Craft endgame raid foods like Nightfin Soup, Poached Sunscale Salmon, and Mightfish Steak.'
        : `Cooking ${skill} · Bracket ${current.lo}–${current.hi}. ${current.notes}`;
    $('#chart').innerHTML = `<div class="alchemy-intro"><h3>${headline}</h3><p>${detail}</p><p>Forever perk: cooked meals grant both combat stats and a bonus kill XP buff, and Cooking anchors the Camping system via Basic Campfire (keep Simple Wood and Flint &amp; Tinder in your bags). Verify Forever recipe tweaks at your trainer.</p></div>
    ${rows.length ? `<div class="table-scroll"><table class="secondary-table"><thead><tr><th>COOKING SKILL</th><th>RECOMMENDED RECIPES</th><th>MATERIALS</th><th>NOTES &amp; RANK UNLOCKS</th></tr></thead><tbody>${rows.map(r => `<tr class="${skill > 0 && r === current ? 'current' : ''}"><td><span class="skill">${r.lo}–${r.hi}</span><span class="row-label">${skill === 0 ? (r === current ? 'START HERE' : 'UPCOMING') : r === current ? '◆ YOUR BRACKET' : skill >= r.hi ? 'PAST BRACKET' : 'UPCOMING'}</span></td><td class="zone">${r.name}<small>${r.source}</small></td><td><div class="herbs">${r.mats.map(([name, n]) => `<span class="herb-chip">${name}<b>×${n}</b></span>`).join('')}</div></td><td class="alchemy-market">${r.notes}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No matching cooking recipes. Try another dish or ingredient, or turn off the current-bracket filter.</div>'}
    <div class="alchemy-sources"><a href="https://www.wow-professions.com/classic/cooking-leveling-guide-classic-wow" target="_blank" rel="noopener">Classic Cooking baseline ↗</a><p>Classic/Forever fishing-friendly leveling route (Expert Cookbook from Wulan in Shadowprey Village at 125; Clamlette Surprise in Gadgetzan at 225 / lvl 35). Confirm exact Forever recipe materials in game.</p></div>`;
    return;
  }

  // First Aid
  const skill = state.firstAid;
  const current = secondaryBracket(firstAidRoutes, skill);
  const rows = firstAidRoutes.filter(r => (!currentOnly || r === current) && matchesSecondaryRow(r, q));
  const headline = skill === 0
    ? 'First Aid not learned yet — visit a trainer'
    : skill === 300
      ? 'First Aid mastered'
      : `Your next craft: ${current.name}`;
  const detail = skill === 0
    ? 'Learn Apprentice First Aid from Rawrk in Razor Hill or any Horde capital trainer — saves cloth drops into instant healing.'
    : skill === 300
      ? 'Craft Heavy Runecloth Bandages and check your Forever trainer for endgame healing potions and status remedies.'
      : `First Aid ${skill} · Bracket ${current.lo}–${current.hi}. ${current.notes}`;
  $('#chart').innerHTML = `<div class="alchemy-intro"><h3>${headline}</h3><p>${detail}</p><p>Forever change: standard healing potions (Minor through Major) and status remedies are integrated into First Aid rather than Alchemy. The cloth bandage route below is the Classic 1–300 baseline — check your Forever trainer for potion/remedy crafts that may also level your skill.</p></div>
  ${rows.length ? `<div class="table-scroll"><table class="secondary-table"><thead><tr><th>FIRST AID SKILL</th><th>BANDAGE CRAFT</th><th>CLOTH PER CRAFT</th><th>RANK UNLOCKS &amp; NOTES</th></tr></thead><tbody>${rows.map(r => `<tr class="${skill > 0 && r === current ? 'current' : ''}"><td><span class="skill">${r.lo}–${r.hi}</span><span class="row-label">${skill === 0 ? (r === current ? 'START HERE' : 'UPCOMING') : r === current ? '◆ YOUR BRACKET' : skill >= r.hi ? 'PAST BRACKET' : 'UPCOMING'}</span></td><td class="zone">${r.name}<small>${r.source}</small></td><td><div class="herbs">${r.mats.map(([name, n]) => `<span class="herb-chip">${name}<b>×${n}</b></span>`).join('')}</div></td><td class="alchemy-market">${r.notes}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No matching First Aid crafts. Try a cloth or bandage name, or turn off the current-bracket filter.</div>'}
  <div class="shopping-list"><strong>Estimated cloth shopping list (Classic bandage route):</strong> ~60 Linen · ~90 Wool · ~90 Silk · ~90 Mageweave · ~130–150 Runecloth. Exact counts vary on yellow/green skill-ups.</div>
  <div class="alchemy-sources"><a href="https://www.wow-professions.com/classic/first-aid-leveling-guide-classic-wow" target="_blank" rel="noopener">Classic First Aid baseline ↗</a><p>Classic bandage baseline plus Forever notes (Expert book from Balai Lok’Wein in Brackenwall Village at 125; Triage quest from Doctor Gregory Victor in Hammerfall at 225 / lvl 35). Confirm Forever healing potion recipes at your trainer.</p></div>`;
}
