// Registry of every sprite (icons, avatar layers, scene gear, biome tiles) by id.
import { icons, achievementIcons, achievementIconsGrey } from './icons.js'
import { avatarSprites } from './avatar.js'
import { gearSprites } from './gear.js'
import { biomes, biomeSprites } from '../biomes/index.js'
import { badgeSprites } from './badges.js'
import { areaIcons } from './area-icons.js'
import { appQr } from './qr.js'

export const allSprites = [...icons, ...achievementIcons, ...achievementIconsGrey, ...avatarSprites, ...gearSprites, ...badgeSprites, ...areaIcons, appQr, ...Object.values(biomes).flatMap(biomeSprites)]
const byId = new Map(allSprites.map((s) => [s.id, s]))

export function getSprite(id) {
  return byId.get(id)
}
