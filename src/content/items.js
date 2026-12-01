// Cosmetic avatar items. `svg` is drawn inside a 100x100 viewBox on top
// of the base avatar. Unlocks are by level only (no purchases).

export const SLOTS = ['hat', 'shirt', 'accessory']

export const items = [
  { id: 'shirt-blue', slot: 'shirt', name: 'Blaues Shirt', minLevel: 1,
    svg: '<path d="M28 72 Q50 62 72 72 L76 100 H24 Z" fill="#3b82f6"/>' },
  { id: 'shirt-green', slot: 'shirt', name: 'Grünes Shirt', minLevel: 2,
    svg: '<path d="M28 72 Q50 62 72 72 L76 100 H24 Z" fill="#22c55e"/>' },
  { id: 'cap-red', slot: 'hat', name: 'Rote Kappe', minLevel: 2,
    svg: '<path d="M30 30 Q50 8 70 30 Z" fill="#ef4444"/><rect x="50" y="27" width="28" height="5" rx="2" fill="#b91c1c"/>' },
  { id: 'wizard-hat', slot: 'hat', name: 'Zauberhut', minLevel: 4,
    svg: '<path d="M30 30 L50 -4 L70 30 Z" fill="#7c3aed"/><circle cx="50" cy="12" r="3" fill="#fde047"/>' },
  { id: 'glasses', slot: 'accessory', name: 'Brille', minLevel: 3,
    svg: '<g fill="none" stroke="#111" stroke-width="2"><circle cx="41" cy="44" r="6"/><circle cx="59" cy="44" r="6"/><path d="M47 44 H53"/></g>' },
  { id: 'crown', slot: 'hat', name: 'Krone', minLevel: 8,
    svg: '<path d="M32 30 L36 14 L44 24 L50 10 L56 24 L64 14 L68 30 Z" fill="#facc15"/>' },
]

export const skinTones = ['#f5d0b0', '#e0a97f', '#b97a50', '#7a4a2a']
