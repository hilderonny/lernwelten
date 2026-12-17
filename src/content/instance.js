// Pure helpers for the instance config (src/instance.json), shared by the
// app, the validator and the tests.

/** Worlds shown by an instance: all (unchanged order) or the allowlist in its order. */
export function selectWorlds(all, instance) {
  if (instance.worlds === 'all') return all
  return instance.worlds.map((id) => all.find((w) => w.id === id)).filter(Boolean)
}

/**
 * Problems of an instance config against the existing world ids. `areas`
 * (optional): `[{ ref: "world/area", after: ["world/area"] }]` – an active
 * area must not wait for an area of a hidden world (it would never unlock).
 */
export function checkInstance(instance, worldIds, areas = []) {
  if (instance.worlds === 'all') return []
  const active = new Set(instance.worlds)
  const blocked = areas
    .filter((a) => active.has(a.ref.split('/')[0]))
    .flatMap((a) => a.after.filter((r) => !active.has(r.split('/')[0])).map((r) => `instance.json: area "${a.ref}" needs "${r}" of a hidden world`))
  const problems = instance.worlds.filter((id) => !worldIds.includes(id)).map((id) => `instance.json: unknown world "${id}"`)
  const dupes = instance.worlds.filter((id, i) => instance.worlds.indexOf(id) !== i)
  return [...problems, ...dupes.map((id) => `instance.json: world "${id}" listed twice`), ...blocked]
}
