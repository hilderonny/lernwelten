// Dev-only: outlines are not part of the app. Imported only by ReviewView,
// which is registered only on the dev server.
import { Outline } from './schema.js'

const files = import.meta.glob('./worlds/*/areas/*/outline.json', { eager: true, import: 'default' })

// "world/area" -> safeParse result
export const outlines = Object.fromEntries(
  Object.entries(files).map(([path, data]) => {
    const [, , worldId, , areaId] = path.split('/')
    return [`${worldId}/${areaId}`, Outline.safeParse(data)]
  }),
)
