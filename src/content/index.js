// Loads worlds, areas and lessons from src/content/worlds/<world>/areas/<area>/.
// Lessons are lazy-loaded (code splitting per lesson file).
import { World, Area, Lesson, Instance } from './schema.js'
import instanceFile from '../instance.json'
import { selectWorlds } from './instance.js'

const worldFiles = import.meta.glob('./worlds/*/world.json', { eager: true, import: 'default' })
const areaFiles = import.meta.glob('./worlds/*/areas/*/area.json', { eager: true, import: 'default' })
const lessonFiles = import.meta.glob('./worlds/*/areas/*/lessons/*.json', { import: 'default' })
// Only the titles are bundled eagerly (for the map); the lessons stay lazy.
const lessonTitles = import.meta.glob('./worlds/*/areas/*/lessons/*.json', { eager: true, import: 'title', query: '?title' })

export const instance = Instance.parse(instanceFile)
/** All world folders (also hidden ones; used by the review page only via `worlds`). */
const allWorlds = Object.values(worldFiles).map((w) => World.parse(w))
/** Worlds of this instance (src/instance.json), in display order. */
export const worlds = selectWorlds(allWorlds, instance)
const activeWorldIds = new Set(worlds.map((w) => w.id))
/** True if the area ref "world/area" belongs to an active world. */
export const isActiveRef = (ref) => activeWorldIds.has(ref.split('/')[0])

// "world/area" -> Area
const areas = Object.fromEntries(
  Object.entries(areaFiles).map(([path, data]) => {
    const [, , worldId, , areaId] = path.split('/')
    return [`${worldId}/${areaId}`, Area.parse(data)]
  }),
)

export function getWorld(id) {
  return worlds.find((w) => w.id === id)
}

export function getArea(worldId, areaId) {
  return areas[`${worldId}/${areaId}`]
}

/** Areas of a world in display order. */
export function areasOf(world) {
  return world.areas.map((id) => getArea(world.id, id)).filter(Boolean)
}

/** World theme with the area's overrides applied field by field. */
export function areaTheme(world, area) {
  return { ...world.theme, ...area?.theme }
}

/** Props for `PixelBadge` of an area: theme, tier (1-based position in the world) and symbol. */
export function badgeOf(world, area) {
  return { theme: areaTheme(world, area), tier: world.areas.indexOf(area.id) + 1, icon: area.badgeIcon ?? null }
}

const lessonPath = (worldId, areaId, lessonId) => `./worlds/${worldId}/areas/${areaId}/lessons/${lessonId}.json`

export function hasLesson(worldId, areaId, lessonId) {
  return lessonPath(worldId, areaId, lessonId) in lessonFiles
}

// Ids of all lesson files of an area (listed in area.json or not).
export function lessonFileIds(worldId, areaId) {
  const prefix = `./worlds/${worldId}/areas/${areaId}/lessons/`
  return Object.keys(lessonFiles).filter((p) => p.startsWith(prefix)).map((p) => p.slice(prefix.length, -5))
}

export function lessonTitle(worldId, areaId, lessonId) {
  return lessonTitles[lessonPath(worldId, areaId, lessonId)] ?? lessonId
}

export async function loadLesson(worldId, areaId, lessonId) {
  const loader = lessonFiles[lessonPath(worldId, areaId, lessonId)]
  if (!loader) throw new Error(`Lesson not found: ${worldId}/${areaId}/${lessonId}`)
  return Lesson.parse(await loader())
}

/** Display name of an area reference "world/area", e.g. "Python · Einsteiger". */
export function areaLabel(ref) {
  const [worldId, areaId] = ref.split('/')
  return `${getWorld(worldId)?.title ?? worldId} · ${getArea(worldId, areaId)?.title ?? areaId}`
}

/** Refs ("world/area") of all areas of all worlds, in display order. */
export function allAreaRefs() {
  return worlds.flatMap((w) => areasOf(w).map((a) => `${w.id}/${a.id}`))
}
