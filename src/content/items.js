// Cosmetic avatar items (pixel sprites in src/pixel/sprites/avatar.js).
// Each item unlocks either by level (`minLevel`) or by an achievement
// (`achievement`: id in achievements.js), never both; no currency, no purchases.
// Skin tones and hair colours are palette swaps, not items.

export const SLOTS = ['hair', 'top', 'bottom', 'hat', 'accessory']
// Slots that can be left empty in the editor.
export const OPTIONAL_SLOTS = ['hair', 'hat', 'accessory']

export const items = [
  { id: 'hair-short', slot: 'hair', name: 'Kurz', minLevel: 1, sprite: 'avatar-hair-short' },
  { id: 'hair-long', slot: 'hair', name: 'Lang', minLevel: 1, sprite: 'avatar-hair-long' },
  { id: 'hair-curly', slot: 'hair', name: 'Lockig', minLevel: 1, sprite: 'avatar-hair-curly' },
  { id: 'tee-blue', slot: 'top', name: 'Blaues Shirt', minLevel: 1, sprite: 'avatar-top-tee-blue' },
  { id: 'tee-yellow', slot: 'top', name: 'Gelbes Shirt', minLevel: 1, sprite: 'avatar-top-tee-yellow' },
  { id: 'tee-green', slot: 'top', name: 'Grünes Shirt', minLevel: 2, sprite: 'avatar-top-tee-green' },
  { id: 'hoodie', slot: 'top', name: 'Kapuzenpulli', minLevel: 5, sprite: 'avatar-top-hoodie' },
  { id: 'toga', slot: 'top', name: 'Toga', minLevel: 7, sprite: 'avatar-top-toga' },
  { id: 'pants-blue', slot: 'bottom', name: 'Blaue Hose', minLevel: 1, sprite: 'avatar-bottom-pants-blue' },
  { id: 'skirt-red', slot: 'bottom', name: 'Roter Rock', minLevel: 1, sprite: 'avatar-bottom-skirt-red' },
  { id: 'shorts-brown', slot: 'bottom', name: 'Kurze Hose', minLevel: 3, sprite: 'avatar-bottom-shorts-brown' },
  { id: 'cap-red', slot: 'hat', name: 'Rote Kappe', minLevel: 2, sprite: 'avatar-hat-cap-red' },
  { id: 'explorer-hat', slot: 'hat', name: 'Forscherhut', minLevel: 3, sprite: 'avatar-hat-explorer' },
  { id: 'wizard-hat', slot: 'hat', name: 'Zauberhut', minLevel: 4, sprite: 'avatar-hat-wizard' },
  { id: 'crown', slot: 'hat', name: 'Krone', minLevel: 8, sprite: 'avatar-hat-crown' },
  { id: 'glasses', slot: 'accessory', name: 'Brille', minLevel: 3, sprite: 'avatar-acc-glasses' },
  { id: 'scarf', slot: 'accessory', name: 'Schal', minLevel: 5, sprite: 'avatar-acc-scarf' },
  { id: 'headphones', slot: 'accessory', name: 'Kopfhörer', minLevel: 6, sprite: 'avatar-acc-headphones' },
  { id: 'medal', slot: 'accessory', name: 'Medaille', minLevel: 10, sprite: 'avatar-acc-medal' },
  { id: 'star-shirt', slot: 'top', name: 'Sternenshirt', achievement: 'perfect-10', sprite: 'avatar-top-star-shirt' },
  { id: 'laurel', slot: 'hat', name: 'Lorbeerkranz', achievement: 'perfect-area', sprite: 'avatar-hat-laurel' },
  { id: 'backpack', slot: 'accessory', name: 'Rucksack', achievement: 'worlds-all', sprite: 'avatar-acc-backpack' },
]

// Swaps for the body sprite (a = base, A = shade).
export const skinTones = {
  light: { name: 'Hell', swap: { a: 'a', A: 'A' } },
  medium: { name: 'Mittel', swap: { a: 'A', A: 'e' } },
  tan: { name: 'Gebräunt', swap: { a: 'e', A: 'E' } },
  dark: { name: 'Dunkel', swap: { a: 'E', A: 'n' } },
}

// Swaps for hair sprites (N = base, n = shade).
export const hairColors = {
  brown: { name: 'Braun', swap: { N: 'N', n: 'n' } },
  black: { name: 'Schwarz', swap: { N: '1', n: '0' } },
  blond: { name: 'Blond', swap: { N: 'Y', n: 'y' } },
  red: { name: 'Rot', swap: { N: 'O', n: 'o' } },
}

export const defaultAvatar = () => ({
  skin: 'light',
  hairColor: 'brown',
  equipped: { hair: 'hair-short', top: 'tee-blue', bottom: 'pants-blue', hat: null, accessory: null },
})

export const itemById = (id) => items.find((i) => i.id === id)
