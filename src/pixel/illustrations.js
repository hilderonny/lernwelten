// Learn card illustrations (64×48 sprites), one lazy module per world in
// sprites/illustrations/<worldId>.js, so the main bundle carries no art.
// The demo module is loaded on the dev server only (style guide, tests).
export { ILLUSTRATION_W, ILLUSTRATION_H } from './schema.js'

const modules = {
  ...import.meta.glob(['./sprites/illustrations/*.js', '!./sprites/illustrations/demo.js']),
  ...(import.meta.env.DEV ? import.meta.glob('./sprites/illustrations/demo.js') : {}),
}

const fileWorld = (path) => path.split('/').pop().slice(0, -3)

/** World id of an illustration id ("ill-<world>-<name>"), among the known module names. */
export function illustrationWorld(id, worldIds) {
  return worldIds.filter((w) => id.startsWith(`ill-${w}-`)).sort((a, b) => b.length - a.length)[0] ?? null
}

/** The illustration sprite with this id, or null when it does not exist. */
export async function loadIllustration(id) {
  const world = illustrationWorld(id, Object.keys(modules).map(fileWorld))
  if (!world) return null
  const mod = await modules[`./sprites/illustrations/${world}.js`]()
  return mod.illustrations.find((s) => s.id === id) ?? null
}

/** All illustrations of all loaded modules (style guide). */
export async function loadAllIllustrations() {
  const mods = await Promise.all(Object.values(modules).map((load) => load()))
  return mods.flatMap((m) => m.illustrations)
}
