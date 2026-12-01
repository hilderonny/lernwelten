// Loads all worlds and lessons from src/content/worlds/<world>/.
// Lessons are lazy-loaded so each world becomes its own chunk.
import { World, Lesson } from './schema.js'

const worldFiles = import.meta.glob('./worlds/*/world.json', { eager: true, import: 'default' })
const lessonFiles = import.meta.glob('./worlds/*/lessons/*.json', { import: 'default' })

export const worlds = Object.values(worldFiles).map((w) => World.parse(w))

export function getWorld(id) {
  return worlds.find((w) => w.id === id)
}

export async function loadLesson(worldId, lessonId) {
  const loader = lessonFiles[`./worlds/${worldId}/lessons/${lessonId}.json`]
  if (!loader) throw new Error(`Lesson not found: ${worldId}/${lessonId}`)
  return Lesson.parse(await loader())
}
