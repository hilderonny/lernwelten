// Cosmetic avatar items (pixel sprites in src/pixel/sprites/avatar.js).
// Each item unlocks by exactly one of: level (`minLevel`), achievement
// (`achievement`: id in achievements.js) or area badge (`area`: "world/area",
// one item per area); no currency, no purchases. Item ids are stored in saves.
// Skin tones and hair colours are palette swaps, not items.

export const SLOTS = ['hair', 'top', 'bottom', 'hat', 'accessory', 'pet', 'mount', 'background']
// Slots that can be left empty in the editor.
export const OPTIONAL_SLOTS = ['hair', 'hat', 'accessory', 'pet', 'mount', 'background']
export const SLOT_NAMES = {
  hair: 'Frisur', top: 'Oberteil', bottom: 'Unterteil', hat: 'Kopf', accessory: 'Accessoire',
  pet: 'Begleiter', mount: 'Fahrzeug', background: 'Hintergrund',
}
// Slots drawn outside the 32×32 figure (in the 64×48 scene, see pixel/avatar.js).
export const SCENE_SLOTS = ['pet', 'mount', 'background']
/** `PixelAvatar` view that shows an item of `slot`: the figure or the whole scene. */
export const previewView = (slot) => (SCENE_SLOTS.includes(slot) ? 'scene' : 'figure')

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
  // Levels 11–20 (M8): one item per level in the scene slots.
  { id: 'bg-night-sky', slot: 'background', name: 'Sternenhimmel', minLevel: 11, sprite: 'avatar-bg-night-sky' },
  { id: 'dog', slot: 'pet', name: 'Hund', minLevel: 12, sprite: 'avatar-pet-dog' },
  { id: 'skateboard', slot: 'mount', name: 'Skateboard', minLevel: 13, sprite: 'avatar-mount-skateboard' },
  { id: 'bg-beach', slot: 'background', name: 'Strand', minLevel: 14, sprite: 'avatar-bg-beach' },
  { id: 'parrot', slot: 'pet', name: 'Papagei', minLevel: 15, sprite: 'avatar-pet-parrot' },
  { id: 'cloud', slot: 'mount', name: 'Wolke', minLevel: 16, sprite: 'avatar-mount-cloud' },
  { id: 'bg-mountain', slot: 'background', name: 'Berggipfel', minLevel: 17, sprite: 'avatar-bg-mountain' },
  { id: 'baby-dragon', slot: 'pet', name: 'Babydrache', minLevel: 18, sprite: 'avatar-pet-baby-dragon' },
  { id: 'scooter', slot: 'mount', name: 'Tretroller', minLevel: 19, sprite: 'avatar-mount-scooter' },
  { id: 'bg-space', slot: 'background', name: 'Weltall', minLevel: 20, sprite: 'avatar-bg-space' },
  // Area items (M8): one per area, unlocked with the area badge; slots differ within a world.
  { id: 'deutsch-library', slot: 'background', name: 'Verhexte Bibliothek', area: 'deutsch/wortarten', sprite: 'avatar-bg-deutsch-library' },
  { id: 'deutsch-pocket-watch', slot: 'accessory', name: 'Zeitenuhr', area: 'deutsch/verben', sprite: 'avatar-acc-deutsch-pocket-watch' },
  { id: 'deutsch-star-hat', slot: 'hat', name: 'Sternenhut', area: 'deutsch/faelle', sprite: 'avatar-hat-deutsch-star-hat' },
  { id: 'deutsch-kasimir', slot: 'pet', name: 'Kasimir', area: 'deutsch/satzbau', sprite: 'avatar-pet-deutsch-kasimir' },
  { id: 'deutsch-cloak', slot: 'top', name: 'Zauberumhang', area: 'deutsch/satzzeichen', sprite: 'avatar-top-deutsch-cloak' },
  { id: 'deutsch-flying-book', slot: 'mount', name: 'Fliegendes Buch', area: 'deutsch/chat', sprite: 'avatar-mount-deutsch-flying-book' },
  { id: 'html-hard-hat', slot: 'hat', name: 'Bauhelm', area: 'html/first-page', sprite: 'avatar-hat-html-hard-hat' },
  { id: 'html-mouse', slot: 'pet', name: 'Computermaus', area: 'html/links-images', sprite: 'avatar-pet-html-mouse' },
  { id: 'html-smock', slot: 'top', name: 'Malerkittel', area: 'html/css-style', sprite: 'avatar-top-html-smock' },
  { id: 'html-blueprint', slot: 'background', name: 'Bauplan', area: 'html/site-plan', sprite: 'avatar-bg-html-blueprint' },
  { id: 'ki-robodog', slot: 'pet', name: 'Robo-Hund', area: 'ki/how-ai-learns', sprite: 'avatar-pet-ki-robodog' },
  { id: 'ki-visor', slot: 'accessory', name: 'Datenbrille', area: 'ki/language-models', sprite: 'avatar-acc-ki-visor' },
  { id: 'ki-hoverboard', slot: 'mount', name: 'Hoverboard', area: 'ki/working-with-ai', sprite: 'avatar-mount-ki-hoverboard' },
  { id: 'ki-data-city', slot: 'background', name: 'Datenstadt', area: 'ki/ai-society', sprite: 'avatar-bg-ki-data-city' },
  { id: 'latein-tunic', slot: 'top', name: 'Tunika', area: 'latein/salve', sprite: 'avatar-top-latein-tunic' },
  { id: 'latein-wax-tablet', slot: 'accessory', name: 'Wachstafel', area: 'latein/forum', sprite: 'avatar-acc-latein-wax-tablet' },
  { id: 'latein-baths', slot: 'background', name: 'Thermen', area: 'latein/thermae', sprite: 'avatar-bg-latein-baths' },
  { id: 'latein-winged-helmet', slot: 'hat', name: 'Flügelhelm', area: 'latein/fabulae', sprite: 'avatar-hat-latein-winged-helmet' },
  { id: 'rom-wolf-cub', slot: 'pet', name: 'Wölfchen', area: 'rom/origins', sprite: 'avatar-pet-rom-wolf-cub' },
  { id: 'rom-sandals', slot: 'bottom', name: 'Sandalen', area: 'rom/daily-life', sprite: 'avatar-bottom-rom-sandals' },
  { id: 'rom-scroll', slot: 'accessory', name: 'Schriftrolle', area: 'rom/republic', sprite: 'avatar-acc-rom-scroll' },
  { id: 'rom-legion-helmet', slot: 'hat', name: 'Legionärshelm', area: 'rom/empire', sprite: 'avatar-hat-rom-legion-helmet' },
  { id: 'rom-colosseum', slot: 'background', name: 'Kolosseum', area: 'rom/legacy', sprite: 'avatar-bg-rom-colosseum' },
  { id: 'rom-chariot', slot: 'mount', name: 'Streitwagen', area: 'rom/inscriptions', sprite: 'avatar-mount-rom-chariot' },
  { id: 'python-rocket-board', slot: 'mount', name: 'Raketenbrett', area: 'python/basics', sprite: 'avatar-mount-python-rocket-board' },
  { id: 'python-keyring', slot: 'accessory', name: 'Schlüsselbund', area: 'python/data-structures', sprite: 'avatar-acc-python-keyring' },
  { id: 'python-lab-coat', slot: 'top', name: 'Laborkittel', area: 'python/functions', sprite: 'avatar-top-python-lab-coat' },
  { id: 'python-snake', slot: 'pet', name: 'Python', area: 'python/algorithms', sprite: 'avatar-pet-python-snake' },
  { id: 'tierschutz-paw-shirt', slot: 'top', name: 'Pfotenshirt', area: 'tierschutz/basics', sprite: 'avatar-top-tierschutz-paw-shirt' },
  { id: 'tierschutz-hedgehog', slot: 'pet', name: 'Igel', area: 'tierschutz/everyday', sprite: 'avatar-pet-tierschutz-hedgehog' },
  { id: 'tierschutz-meadow', slot: 'background', name: 'Naturschutzgebiet', area: 'tierschutz/society', sprite: 'avatar-bg-tierschutz-meadow' },
  { id: 'europa-compass', slot: 'accessory', name: 'Kompass', area: 'europa/basics', sprite: 'avatar-acc-europa-compass' },
  { id: 'europa-flag-vest', slot: 'top', name: 'Flaggenweste', area: 'europa/countries', sprite: 'avatar-top-europa-flag-vest' },
  { id: 'europa-ibex', slot: 'pet', name: 'Steinbock', area: 'europa/landscapes', sprite: 'avatar-pet-europa-ibex' },
  { id: 'europa-sou-wester', slot: 'hat', name: 'Südwester', area: 'europa/climate', sprite: 'avatar-hat-europa-sou-wester' },
  { id: 'europa-map', slot: 'background', name: 'Europakarte', area: 'europa/people', sprite: 'avatar-bg-europa-map' },
  { id: 'europa-ferry', slot: 'mount', name: 'Fähre', area: 'europa/records', sprite: 'avatar-mount-europa-ferry' },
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
  equipped: { hair: 'hair-short', top: 'tee-blue', bottom: 'pants-blue', hat: null, accessory: null, pet: null, mount: null, background: null },
})

export const itemById = (id) => items.find((i) => i.id === id)
