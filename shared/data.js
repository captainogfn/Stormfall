
export const SIZE = 400;

// Map locations
export const PLACES = [
  ['Comet Crater',0,0,0x9a7b55,3],
  ['Skyline City',-110,-40,0x9aa0a6,14],
  ['Market Mile',130,-20,0xb8a58c,8],
  ['Maple Green',-70,-130,0x6cc04a,7],
  ['Drive-In Dunes',60,-140,0xc9a866,2],
  ['Saltbox Square',45,65,0xd8d0bd,6],
  ['Mirror Lake',-60,45,0x3fa9e8,1],
  ['Harvest Acres',40,145,0xe0c14d,3],
  ['Murk Marsh',140,140,0x5d7a46,2],
  ['Driftwood Shores',-165,30,0xf0dca0,4]
];

// Weapons
export const WEAPONS = {
  pick: {name:'Pickaxe',dmg:20,range:3,cd:.5,clip:0},
  rifle: {name:'Rifle',dmg:24,range:80,cd:.25,clip:30},
  scatter: {name:'Scatter',dmg:70,range:14,cd:.9,clip:5}
};

// Cosmetic categories
export const COSMETIC_CATEGORIES = [
  'outfit',
  'backbling',
  'pickaxe',
  'glider',
  'emote',
  'loading',
  'banner',
  'wrap',
  'contrail',
  'spray',
  'music'
];

// Original Stormfall cosmetics
export const COSMETICS = {
  outfit: [
    ['Ranger','Common','#4f8a3c'],
    ['Astro Kid','Epic','#8b4dff'],
    ['Sun Marshal','Legendary','#ff9d1e']
  ],
  backbling: [
    ['Bedroll','Common','#a55'],
    ['Jet Jar','Rare','#4fd']
  ],
  pickaxe: [
    ['Camp Axe','Common','#999'],
    ['Star Mallet','Legendary','#fd3']
  ],
  glider: [
    ['Patchwork','Common','#c96'],
    ['Kite Ray','Epic','#e4f']
  ],
  emote: [
    ['Wave','Common','👋'],
    ['Boogie','Rare','🕺']
  ],
  loading: [
    ['Blue Sky','Common','#5ec8ff'],
    ['Meteor Night','Epic','#2a1a5e']
  ],
  banner: [
    ['Leaf','Common','🍃'],
    ['Crown','Legendary','👑']
  ],
  wrap: [],
  contrail: [],
  spray: [],
  music: []
};

// Catalog metadata
export const COSMETIC_TARGET = 4000;

export const COSMETIC_RARITIES = [
  'Common',
  'Uncommon',
  'Rare',
  'Epic',
  'Legendary',
  'Mythic',
  'Exotic'
];

// Add catalog entries while preserving existing cosmetics.
// Entries must have a unique ID.
export function addCosmetics(entries = []) {
  const catalog = Object.fromEntries(
    COSMETIC_CATEGORIES.map(category => [
      category,
      [...(COSMETICS[category] || [])]
    ])
  );

  for (const item of entries) {
    if (
      !item ||
      !COSMETIC_CATEGORIES.includes(item.category) ||
      typeof item.name !== 'string' ||
      !item.name.trim()
    ) continue;

    catalog[item.category].push([
      item.name,
      item.rarity || 'Common',
      item.color || '#999999',
      item.id || `${item.category}-${catalog[item.category].length}`
    ]);
  }

  return catalog;
}

// Validate equipped cosmetics
export const validLocker = locker =>
  Object.fromEntries(
    Object.entries(COSMETICS).map(([category, items]) => [
      category,
      Number.isInteger(locker?.[category]) &&
      items[locker[category]]
        ? locker[category]
        : 0
    ])
  );
