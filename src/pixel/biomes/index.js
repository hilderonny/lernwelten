// Biome tilesets by id. Every id in BIOMES (content/schema.js) needs one here.
import jungle from './jungle.js'
import roman from './roman.js'
import desert from './desert.js'
import tech from './tech.js'
import library from './library.js'
import reiseland from './reiseland.js'

export const biomes = { jungle, roman, desert, tech, library, reiseland }

/** All sprites of a biome (for the registry and the tests). */
export function biomeSprites(b) {
  const t = b.tiles
  return [...t.ground, t.path, t.water, ...t.decorations, t.landmark, t.node.open, t.node.done, t.node.locked]
}
